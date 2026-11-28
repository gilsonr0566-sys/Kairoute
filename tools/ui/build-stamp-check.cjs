// R-45 class check: the build Home says the traveler is on is the build that is running, never a stale or typed one.
// Richard, Nov 28: "Would you notate the version number at the top of home". The stamp is the commit part of the one
// value build.sh writes into the page (KAIROUTE_BUILD and the update checker's B) and into version.txt.
//
// Built page:  node tools/ui/build-stamp-check.cjs beta2-site/index.html
//   At phone, phone sideways and tablet size, the first screen of a fresh install AND Home reached with a trip open:
//   the stamp is at the top of Home, on screen, not cut, readable as written (not upper-cased), and equal to the page's
//   own update stamp B, to version.txt beside the page and (when git is there) to the commit it was built from.
//   Plants on every run, each must be caught: a stamp typed by hand that no longer matches the build (stale), the stamp
//   missing, the stamp shown upper-cased, and version.txt from another build.
// Live site:   node tools/ui/build-stamp-check.cjs --live https://gilsonr0566-sys.github.io/Kairoute-Beta2/
//   Home's stamp on the live site equals the live version.txt (what a release says it published).
'use strict';
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const { chromium } = require('playwright');
const SIZES = { phone: { width: 390, height: 844 }, sideways: { width: 860, height: 412 }, tablet: { width: 1280, height: 800 } };
const shaOf = v => (/^([0-9a-f]{7,12})-\d+$/.exec(String(v || '').trim()) || [])[1] || '';

async function homeStamp(page) {
  return page.evaluate(() => {
    const el = document.querySelector('.lobby .herobar .buildstamp');
    if (!el) return { found: false };
    const b = el.querySelector('b'), r = el.getBoundingClientRect(), shown = (b ? b.innerText : el.innerText).trim();
    const m = /var B="([^"]+)"/.exec(document.documentElement.innerHTML);
    return { found: true, shown, raw: b ? b.textContent.trim() : '', B: m ? m[1] : '', onScreen: r.top >= 0 && r.left >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight && r.width > 0,
      cut: el.scrollWidth > el.clientWidth + 1, top: r.top, bodyWide: document.documentElement.scrollWidth > innerWidth + 1 };
  });
}

// One page checked against what it should show. Returns the list of problems (empty = right).
async function checkPage(browser, url, want, label) {
  const bad = [];
  for (const [size, vp] of Object.entries(SIZES)) {
    const ctx = await browser.newContext({ viewport: vp, hasTouch: size !== 'tablet', serviceWorkers: 'block' });
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(String(e)));
    await page.goto(url, { waitUntil: 'load' });
    await page.waitForTimeout(400);
    for (const when of ['first open', 'Home with a trip open']) {
      if (when !== 'first open') {
        // Open the example trip, then come back to Home from it, as a traveler does.
        for (let k = 0; k < 5; k++) { const sk = page.locator('[data-act=coachskip]').first(); if (await sk.isVisible().catch(() => false)) { await sk.click(); await page.waitForTimeout(200); } else break; }
        const ex = page.locator('[data-act="loadsample"], [data-act="continue"]').first();
        if (await ex.count()) { await ex.click({ timeout: 5000 }); await page.waitForTimeout(700); }
        for (let k = 0; k < 5; k++) { const sk = page.locator('[data-act=coachskip]').first(); if (await sk.isVisible().catch(() => false)) { await sk.click(); await page.waitForTimeout(200); } else break; }
        const home = page.locator('[data-act="lobby"]:visible, .homebtn:visible').first();
        if (await home.count()) { await home.click({ timeout: 5000 }).catch(e => bad.push(`${label} ${size}: Home button could not be pressed (${String(e).split('\n')[0].slice(0, 90)})`)); await page.waitForTimeout(500); }
      }
      if (!(await page.$('.lobby'))) { bad.push(`${label} ${size} ${when}: Home did not open`); continue; }
      const s = await homeStamp(page);
      if (!s.found) { bad.push(`${label} ${size} ${when}: no build stamp at the top of Home`); continue; }
      if (s.shown !== want) bad.push(`${label} ${size} ${when}: Home shows build "${s.shown}" but the build running is "${want}"`);
      if (shaOf(s.B) !== s.raw) bad.push(`${label} ${size} ${when}: Home's stamp "${s.raw}" is not the page's own update stamp "${s.B}"`);
      if (!s.onScreen) bad.push(`${label} ${size} ${when}: the stamp is not on the first screen`);
      if (s.top > 120) bad.push(`${label} ${size} ${when}: the stamp is not at the top of Home (${Math.round(s.top)} px down)`);
      if (s.cut) bad.push(`${label} ${size} ${when}: the stamp is cut off`);
      if (s.bodyWide) bad.push(`${label} ${size} ${when}: Home is wider than the screen`);
    }
    if (errs.length) bad.push(`${label} ${size}: page error ${errs[0].slice(0, 120)}`);
    await ctx.close();
  }
  return bad;
}

(async () => {
  const args = process.argv.slice(2), live = args[0] === '--live';
  const browser = await chromium.launch();
  let fails = 0;
  const report = (bad, okText) => { if (bad.length) { fails += bad.length; bad.forEach(b => console.log('FAIL ' + b)); } else console.log('ok   ' + okText); };

  if (live) {
    const base = (args[1] || 'https://gilsonr0566-sys.github.io/Kairoute-Beta2/').replace(/\/?$/, '/');
    const v = (await (await fetch(base + 'version.txt?' + Date.now(), { cache: 'no-store' })).text()).trim();
    const want = shaOf(v);
    console.log(`live version.txt ${v}`);
    if (!want) { console.log('FAIL live version.txt is not a build stamp'); process.exit(1); }
    report(await checkPage(browser, base + '?v=' + encodeURIComponent(v), want, 'live'), `live Home shows build ${want}, the published build, at phone, sideways and tablet size`);
    await browser.close();
    console.log(`build-stamp-check (live): ${fails} problem(s)`); process.exit(fails ? 1 : 0);
  }

  const file = path.resolve(args[0] || 'beta2-site/index.html'), dir = path.dirname(file);
  const html = fs.readFileSync(file, 'utf8');
  const B = (/var B="([^"]+)"/.exec(html) || [])[1], K = (/var KAIROUTE_BUILD = "([^"]+)"/.exec(html) || [])[1];
  const want = shaOf(B);
  if (!want) { console.log('FAIL the built page has no update stamp B to compare with'); process.exit(1); }
  if (K !== B) { console.log(`FAIL the page carries two stamps: KAIROUTE_BUILD "${K}" and B "${B}"`); fails++; }
  const vtxtBad = d => { const f = path.join(d, 'version.txt'); if (!fs.existsSync(f)) return null; const v = fs.readFileSync(f, 'utf8').trim(); return v === B ? '' : `version.txt beside the page is "${v}", the page is "${B}"`; };
  { const r = vtxtBad(dir); if (r === null) console.log('NOT TESTED version.txt: none beside the page'); else if (r) { console.log('FAIL ' + r); fails++; } else console.log('ok   version.txt beside the page is the same build'); }
  try { const head = execSync('git rev-parse HEAD', { cwd: path.join(__dirname, '..', '..'), stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); if (!head.startsWith(want)) { console.log(`FAIL the page says build ${want}, the commit checked out is ${head.slice(0, 8)}`); fails++; } else console.log(`ok   build ${want} is the commit checked out`); }
  catch (e) { console.log('NOT TESTED commit: no git here'); }

  report(await checkPage(browser, 'file://' + file, want, 'built'), `Home shows build ${want} at the top, at phone, sideways and tablet size, on first open and with a trip open`);

  // Planted bugs: each must be caught, or this check is blind.
  const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'stamp-'));
  const plants = [
    ['a stamp typed by hand that is stale', h => h.replace(/var KAIROUTE_BUILD = "[^"]+"/, 'var KAIROUTE_BUILD = "0badc0de-1700000000"')],
    ['the stamp missing from Home', h => h.replace('class="buildstamp"', 'class="buildstamp-gone"')],
    ['the stamp shown upper-cased', h => h + '<style>.herobar .buildstamp b{text-transform:uppercase!important}</style>'],
  ];
  for (const [name, edit] of plants) {
    const h2 = edit(html);
    if (h2 === html) { console.log(`FAIL planted "${name}": could not be planted (the page changed shape); this check needs updating`); fails++; continue; }
    const f2 = path.join(tmp, 'index.html'); fs.writeFileSync(f2, h2);
    const bad = await checkPage(browser, 'file://' + f2, want, 'planted');
    if (bad.length) console.log(`ok   planted "${name}" caught: ${bad[0]}`); else { console.log(`FAIL planted "${name}" NOT caught: build-stamp-check is BLIND`); fails++; }
  }
  // version.txt from another build next to an otherwise right page.
  { fs.writeFileSync(path.join(tmp, 'version.txt'), '0badc0de-1700000000\n'); const r = vtxtBad(tmp); if (r) console.log(`ok   planted "version.txt from another build" caught: ${r}`); else { console.log('FAIL planted "version.txt from another build" NOT caught: build-stamp-check is BLIND'); fails++; } }
  await browser.close();
  console.log(`build-stamp-check: ${fails} problem(s)`); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL build-stamp-check crashed: ' + (e && e.stack || e)); process.exit(1); });
