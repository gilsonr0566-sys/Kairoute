// A Try again really tries again, and shows that it did (R-42; Dec 31 2026, E212). The app takes one script from the
// internet as it opens: the book maker for the trip storybook. When it did not come, the Journal's "Make my storybook"
// said the book maker couldn't load and offered Try again, but Try again only looked again for the copy that never came:
// it could never work until the app was opened again, and it showed the same words as before. The every-button walk met
// it only on the day the script's server did not answer it (gate run 53005531034: "Try again": nothing happened).
// Drives the built Beta 2 app on a phone, on the example trip's Journal, with the book maker's address not answering:
//   1. Make my storybook says the book maker couldn't load, and offers Try again;
//   2. Try again asks the address again (one more request), says so while it waits, and its answer shows: new words,
//      counting the tries;
//   3. with the address answering again (a stand-in book maker that writes a small file), Try again makes the book: a
//      file is saved and the warning goes.
// Every script the built app takes from the internet must be one this check can stand in for, else NOT TESTED.
// It proves itself every run on copies of the built app, each with one planted bug: Try again looking only for the copy
// that never came (E212), nothing said while the book maker is fetched again, and a failed try said in the same words as
// the one before. Each must be caught.
// Usage: node tools/ui/try-again-check.cjs [beta2-site/index.html]. Exit 1 on any failure. No internet, no AI.
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
const FILE = path.resolve(process.argv[2] || 'beta2-site/index.html');
const res = []; const check = (name, ok, why) => { res.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };
// The scripts this check can stand in for, by a word of their address: each stand-in does what the app asks of it.
const STAND_IN = {
  jspdf: `window.jspdf = { jsPDF: function () { const me = this; ['setFillColor', 'rect', 'addImage', 'setTextColor', 'setFont', 'setFontSize', 'text', 'addPage', 'setDrawColor', 'setLineWidth', 'line'].forEach(k => { me[k] = () => me; });
    me.splitTextToSize = t => String(t).split('\\n'); me.output = () => new Blob(['%PDF-1.4 stand-in'], { type: 'application/pdf' }); } };`,
};
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const SEED = () => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
const WARN = () => { const w = [...document.querySelectorAll('#view .card .banner.warn')].find(e => /book maker|storybook/i.test(e.innerText)); return w ? w.innerText.replace(/\s+/g, ' ').trim() : ''; };
const BUSY = () => { const c = [...document.querySelectorAll('#view .card')].find(e => /Trip storybook/i.test(e.innerText)); const s = c && c.querySelector('.spinner'); return s ? c.innerText.replace(/\s+/g, ' ').trim() : ''; };

// One walk through the three steps; returns what went wrong, each with its step's number.
async function walk(browser, url) {
  const bad = [], ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block', acceptDownloads: true });
  await ctx.addInitScript(SEED);
  const net = { answer: false, hold: 0, asked: 0 };
  await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), async r => { const u = r.request().url();
    if (/jspdf/i.test(u)) { net.asked++; if (net.hold) await new Promise(k => setTimeout(k, net.hold));
      return net.answer ? r.fulfill({ status: 200, contentType: 'application/javascript', body: STAND_IN.jspdf }) : r.abort('internetdisconnected'); }
    return r.fulfill({ status: 503, body: '' }); });
  const p = await ctx.newPage(), errs = [], saved = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160))); p.on('download', d => saved.push(d.suggestedFilename()));
  try {
    await p.goto(url); await p.waitForTimeout(2500);
    const s = p.locator('[data-act="loadsample"]').first(); if (await s.isVisible().catch(() => false)) await s.click(); await p.waitForTimeout(4000);
    for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
    await p.evaluate(() => window.__kairouteGo('journal')); await p.waitForTimeout(1500);
    const make = p.locator('#view [data-gx-book]', { hasText: /Make my storybook/i }).first();
    if (!(await make.count())) { bad.push('1: NOT TESTED: no Make my storybook button on the Journal'); return { bad, errs }; }
    // 1. The book maker's address does not answer.
    let n0 = net.asked; await make.tap({ timeout: 8000 });
    let a = ''; for (let w = 0; w < 30 && !a; w++) { await p.waitForTimeout(500); a = await p.evaluate(WARN); }
    const again = p.locator('#view .card [data-gx-book]', { hasText: /Try again/i }).first();
    if (!a) { bad.push(`1: Make my storybook said nothing about the book maker (${await p.evaluate(BUSY) || 'no storybook card'})`); return { bad, errs }; }
    if (!/couldn't load/i.test(a)) bad.push(`1: it says "${a.slice(0, 120)}", not that the book maker couldn't load`);
    if (!(await again.count())) { bad.push('1: no Try again beside the warning'); return { bad, errs }; }
    // 2. Try again, the address still not answering, slowly: it must ask again, say so while it waits, and answer anew.
    net.hold = 1500; n0 = net.asked; await again.tap({ timeout: 8000 }); await p.waitForTimeout(500);
    const busy = await p.evaluate(BUSY);
    if (!/book maker/i.test(busy)) bad.push(`2: nothing says the book maker is being fetched again while it is (${busy ? `"${busy.slice(0, 80)}"` : 'the screen shows only the old warning'})`);
    let b = ''; for (let w = 0; w < 30; w++) { await p.waitForTimeout(500); if (!(await p.evaluate(BUSY))) { b = await p.evaluate(WARN); break; } }
    if (net.asked !== n0 + 1) bad.push(`2: Try again asked the book maker's address ${net.asked - n0} times, not once: it did not try again`);
    if (!b) bad.push('2: after Try again, no answer about the book maker shows');
    else if (b === a) bad.push(`2: after Try again it says the same words as before ("${a.slice(0, 90)}"): nothing shows it tried`);
    net.hold = 0;
    // 3. The address answers again: Try again makes the book.
    net.answer = true; const t = p.locator('#view .card [data-gx-book]', { hasText: /Try again/i }).first();
    if (!(await t.count())) { bad.push('3: NOT TESTED: no Try again to press with the book maker answering'); return { bad, errs }; }
    await t.tap({ timeout: 8000 });
    for (let w = 0; w < 240 && !saved.length; w++) await p.waitForTimeout(500);
    const left = await p.evaluate(WARN);
    if (!saved.length) bad.push(`3: with the book maker answering, Try again saved no book in 120 s${left ? ` (it says "${left.slice(0, 90)}")` : ''}`);
    else if (!/storybook\.pdf$/i.test(saved[0])) bad.push(`3: it saved "${saved[0]}", not the trip's storybook`);
    if (saved.length && left) bad.push(`3: the warning stays after the book was made: "${left.slice(0, 90)}"`);
    return { bad, errs, made: saved[0] || '' };
  } finally { await ctx.close(); } }

(async () => {
  const html = fs.readFileSync(FILE, 'utf8'), browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE));
  // Every script the app takes from the internet is one this check can stand in for.
  const outside = [...html.matchAll(/<script[^>]+src="(https?:\/\/[^"]+)"/g)].map(m => m[1]), unknown = outside.filter(u => !Object.keys(STAND_IN).some(k => u.toLowerCase().includes(k)));
  check(`Every script the app takes from the internet has a stand-in here (${outside.length}: ${outside.map(u => u.split('/').pop()).join(', ') || 'none'})`, !unknown.length, `NOT TESTED: no stand-in for ${unknown.join(', ')}`);
  const r = await walk(browser, srv.base + path.basename(FILE)); srv.close();
  check('Journal, phone, the book maker not answering: Make my storybook says it couldn\'t load and offers Try again', !r.bad.some(b => b.startsWith('1:')), r.bad.filter(b => b.startsWith('1:')).join(' || '));
  check('Try again asks for the book maker again, says so while it waits, and its answer shows in new words', !r.bad.some(b => b.startsWith('2:')), r.bad.filter(b => b.startsWith('2:')).join(' || '));
  check(`With the book maker answering again, Try again makes the book (${r.made || 'nothing saved'})`, !r.bad.some(b => b.startsWith('3:')), r.bad.filter(b => b.startsWith('3:')).join(' || '));
  check('No errors in the app', !r.errs.length, r.errs.slice(0, 2).join(' | '));
  // Its own proofs: copies of the built app, one planted bug each.
  if (!process.env.NO_PROOF) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'try-again-'));
    const PLANTS = [
      ['Try again looking only for the copy of the book maker that never came (E212)', 'J = await gxLoadLib(); }', 'J = window.jspdf && window.jspdf.jsPDF; }', /^2: Try again asked/],
      ['nothing said while the book maker is fetched again', 'gxBook = { busy: true, msg: "Loading the book maker…", err: "" }; render(); J = await gxLoadLib();', 'J = await gxLoadLib();', /^2: nothing says/],
      ['a failed try said in the same words as the one before', '${gxLibTries > 1 ? ` (${gxLibTries} tries)` : ""}', '', /^2: after Try again it says the same words/],
    ];
    for (const [what, from, to, want] of PLANTS) { const n = html.split(from).length - 1;
      if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle "${from.slice(0, 50)}" is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html');
      const q = await walk(browser, s2.base + 'index.html'); s2.close();
      check(`proof: the planted bug "${what}" is caught`, q.bad.some(b => want.test(b)), `the check did not see it (${q.bad[0] || 'nothing found'}): it is blind`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close();
  const f = res.filter(x => !x).length; console.log(`\nTry-again check: ${res.length - f} passed, ${f} failed`); process.exit(f ? 1 : 0);
})();
