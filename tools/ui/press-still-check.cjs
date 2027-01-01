// After a tap, what is just above the finger stays where it was, also when the thing tapped goes away and the only
// things next to it that have a name of their own are below it (R-28; Jan 1 2027, E220). The release check's every
// button pressed (part 12, run 53056250882) pressed the Journal's "Memory video" once on an app where the storybook had
// been asked for and its book maker could not load: the page ran 152 px up under the finger at once. With the
// storybook's "Try again" on the page, the head's "Make my storybook" is one of two alike, so nothing named above the
// finger was the only one of its kind; the app held still a card below the finger, and the memory video's own card,
// opening above that card, pushed the page up by its height.
// Drives the built Beta 2 app with the example trip, no internet (a stand-in helper that answers only that it is there),
// on a phone, a tablet and an upright tablet. On the Journal, each of these taps, each on a freshly opened app:
//   A  fresh       Memory video
//   B  fresh       Make my storybook (its book maker cannot load)
//   C  failed      Memory video, once the storybook's card says its book maker could not load (with Try again)
//   D  failed      the storybook card's Try again
//   E  loading     Memory video, while the storybook's book maker is still loading (held back 8 s)
//   F  making      Make my storybook, while the memory video is being made
// What is just above the finger (found as the traveler sees it, the way the every-button walk finds it: the first thing
// on screen above the tap, no part of the control, that is the only one of its kind by what it says) must stay where it
// was, within 4 px, 0.15 s and 1.5 s after the tap.
// It proves itself every run on copies of the built app, each with one planted bug: the hold as it was before E220,
// the box the finger is in not held (only the things next to the finger), and room put at the top to hold a thing
// down never taken back. Each must be caught.
// Usage: node tools/ui/press-still-check.cjs [beta2-site/index.html]. Exit 1 on any failure. No internet, no AI.
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
const FILE = path.resolve(process.argv[2] || 'beta2-site/index.html');
const res = []; const check = (name, ok, why) => { res.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };
const HELPER = 'https://helper.test';
const SIZES = { phone: { width: 412, height: 915 }, tablet: { width: 1280, height: 800 }, upright: { width: 800, height: 1280 } };
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const SEED = () => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// The app opened on the example trip's Journal. slowBook: the storybook's book maker held back 8 s before it fails.
async function app(browser, url, size, slowBook) {
  const ctx = await browser.newContext({ viewport: SIZES[size], isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
  await ctx.addInitScript(SEED);
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await ctx.route(u => !/^http:\/\/localhost/.test(String(u)) || /\/ai\.json$/.test(String(u)), async r => { const u = new URL(r.request().url());
    if (/\/ai\.json$/.test(u.pathname)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ url: HELPER }) });
    if (u.origin === HELPER) { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (u.pathname === '/status') return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: '{"ok":true,"on":false,"left":0,"budget":0}' });
      return r.fulfill({ status: 503, contentType: 'application/json', headers: cors, body: '{"error":"off in this test"}' }); }
    if (slowBook && /jspdf/i.test(u.pathname)) await sleep(8000);
    return r.fulfill({ status: 503, body: '' }).catch(() => {}); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.goto(url); await p.waitForTimeout(2500);
  const s = p.locator('[data-act="loadsample"]').first(); if (await s.isVisible().catch(() => false)) await s.click(); await p.waitForTimeout(5000);
  for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
  await p.evaluate(() => { const T = window.__kairouteGrpT; T.view = 'journal'; T.render(); window.scrollTo(0, 0); }); await p.waitForTimeout(1200);
  return { ctx, p, errs };
}
// What the traveler looks at just above the finger, as the every-button walk finds it (tools/client/press-all.cjs,
// P.anchor): the first thing on screen above the tap that scrolls with the page, is no part of the control, and is the
// only one of its kind by what it says (climbing to the box around it while it is not). With nothing above the finger
// on screen (a head right under the top bar, as on a tablet), the box the finger is in: the control's outermost box on
// the page, the only one of its kind by its look.
const ANCHOR = ([x, y]) => { const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  const e = document.elementFromPoint(x, y), ctl = (e && e.closest('button, a, input, select, textarea, summary, label, [data-act], [role=button]')) || e; if (!ctl) return null;
  const pinned = n => { for (let a = n; a && a !== document.body; a = a.parentElement) { const q = getComputedStyle(a).position; if (q === 'fixed' || q === 'sticky') return true; } return false; };
  const keyOf = o => o.tagName + '|' + norm(o.textContent).slice(0, 80), only = o => { const k = keyOf(o); let c = 0; for (const q of document.querySelectorAll(o.tagName)) if (keyOf(q) === k && ++c > 1) return false; return true; };
  const ctlAt = { sel: null, text: norm(ctl.textContent).slice(0, 80), top: ctl.getBoundingClientRect().top };
  for (const dy of [28, 60, 100, 150, 220]) for (const xx of [x, innerWidth / 2, innerWidth / 4]) { const yy = y - dy; if (yy < 4) continue;
    const h = document.elementFromPoint(xx, yy); if (!h || h === document.body || h === document.documentElement || h.id === 'view' || ctl.contains(h) || h.contains(ctl) || pinned(h) || h.getBoundingClientRect().height > innerHeight * 0.6) continue;
    let u = h; while (!only(u) && u.parentElement && u.parentElement.id !== 'view' && u.parentElement !== document.body && !u.parentElement.contains(ctl) && u.parentElement.getBoundingClientRect().height <= innerHeight * 0.6) u = u.parentElement;
    if (!only(u)) continue; return { ctl: ctlAt, key: keyOf(u), cls: String(u.className || ''), top: u.getBoundingClientRect().top, what: norm(u.textContent).slice(0, 40) }; }
  const v = document.getElementById('view'); let b = ctl; while (b.parentElement && b.parentElement !== v && v.contains(b.parentElement)) b = b.parentElement;
  const look = b.tagName.toLowerCase() + [...b.classList].map(c => '.' + CSS.escape(c)).join('');
  if (b !== ctl && b.classList.length && document.querySelectorAll('#view ' + look).length === 1) return { ctl: ctlAt, look, top: b.getBoundingClientRect().top, what: 'the box the finger is in (' + look + ')' };
  return { ctl: ctlAt, none: true };
};
// Where the reference is now: the control itself when it is still there saying what it said, else the thing above the
// finger (found again by what it says; of several alike, the one that looks as it did), else the box the finger is in.
const NOW = ([sel, a]) => { const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  const c = [...document.querySelectorAll(sel)].filter(o => o.getClientRects().length && norm(o.textContent).slice(0, 80) === a.ctl.text);
  if (c.length === 1) return { by: 'the control itself', moved: c[0].getBoundingClientRect().top - a.ctl.top };
  if (a.key) { let same = [...document.querySelectorAll(a.key.split('|')[0])].filter(o => o.tagName + '|' + norm(o.textContent).slice(0, 80) === a.key);
    if (same.length > 1) same = same.filter(o => String(o.className || '') === a.cls);
    return same.length === 1 ? { by: '"' + a.what + '"', moved: same[0].getBoundingClientRect().top - a.top } : { by: '"' + a.what + '"', gone: true }; }
  if (a.look) { const b = document.querySelectorAll('#view ' + a.look); return b.length === 1 ? { by: a.what, moved: b[0].getBoundingClientRect().top - a.top } : { by: a.what, gone: true }; }
  return { gone: true };
};
// The control tapped as a finger taps it, at its middle; where the reference is read before, 0.15 s and 1.5 s after.
async function tapStill(p, sel) {
  const at = await p.evaluate(sel => { const el = [...document.querySelectorAll(sel)].find(o => o.getClientRects().length); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, on: r.top >= 0 && r.bottom <= innerHeight }; }, sel);
  if (!at || !at.on) return { untested: `the control (${sel}) is not on the screen` };
  const a = await p.evaluate(ANCHOR, [at.x, at.y]); if (!a || a.none) return { untested: 'nothing above the finger, nor the box the finger is in, is the only one of its kind' };
  await p.touchscreen.tap(at.x, at.y); await sleep(150); const t1 = await p.evaluate(NOW, [sel, a]); await sleep(1350); const t2 = await p.evaluate(NOW, [sel, a]);
  return { reads: [t1, t2] };
}
const TAPS = [
  // [name, state to make first, the tap]
  ['A fresh, Memory video', null, '[data-act="memmake"]'],
  ['B fresh, Make my storybook', null, '.dayhead [data-gx-book]'],
  ['C storybook could not load, Memory video', 'failed', '[data-act="memmake"]'],
  ['D storybook could not load, Try again', 'failed', '.card [data-gx-book]'],
  ['E storybook loading, Memory video', 'loading', '[data-act="memmake"]'],
  ['F memory video being made, Make my storybook', 'making', '.dayhead [data-gx-book]']];
async function walk(browser, url, only) {
  const bad = [], errs = [], read = [];
  for (const size of Object.keys(SIZES)) for (const [name, state, sel] of TAPS) { if (only && !only.includes(name[0])) continue;
    const A = await app(browser, url, size, state === 'loading'), p = A.p, where = `${name} (${size})`;
    try {
      if (state === 'failed' || state === 'loading') { await p.locator('.dayhead [data-gx-book]').first().tap(); await sleep(state === 'failed' ? 2000 : 600);
        const said = await p.evaluate(() => [...document.querySelectorAll('#view .card')].map(c => c.innerText).join(' | '));
        if (state === 'failed' && !/couldn.t load/i.test(said)) { bad.push(`${where}: NOT TESTED, the storybook's card does not say its book maker could not load`); continue; }
        if (state === 'loading' && !/Loading the book maker/i.test(said)) { bad.push(`${where}: NOT TESTED, the storybook's card does not say its book maker is loading`); continue; } }
      if (state === 'making') { await p.locator('[data-act="memmake"]').first().tap(); await sleep(600);
        if (!(await p.evaluate(() => !!document.querySelector('#view .memcard')))) { bad.push(`${where}: NOT TESTED, the memory video is not being made`); continue; } }
      await p.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
      const r = await tapStill(p, sel);
      if (r.untested) { bad.push(`${where}: NOT TESTED, ${r.untested}`); continue; }
      const say = t => t.gone ? (t.by || 'the reference') + ' not found' : t.by + ' moved ' + Math.round(t.moved) + ' px';
      read.push(`${where}: 0.15 s ${say(r.reads[0])}; 1.5 s ${say(r.reads[1])}`);
      if (r.reads.some(t => t.gone)) bad.push(`${where}: NOT TESTED, after the tap neither the control nor what was next to the finger could be found again (${r.reads.map(say).join('; ')})`);
      else if (r.reads.some(t => Math.abs(t.moved) > 4)) bad.push(`${where}: JUMP, ${r.reads.map(say).join(', then ')} after the tap`);
    } finally { errs.push(...A.errs); await A.ctx.close(); } }
  return { bad, errs, read };
}

(async () => {
  const html = fs.readFileSync(FILE, 'utf8'), browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE));
  const r = await walk(browser, srv.base + path.basename(FILE)); srv.close();
  for (const l of r.read) console.log('   ' + l);
  for (const [name] of TAPS) { const mine = r.bad.filter(b => b.startsWith(name + ' ('));
    check(`${name}: what is just above the finger stays within 4 px (phone, tablet, upright)`, !mine.length && r.read.filter(l => l.startsWith(name + ' (')).length === Object.keys(SIZES).length, mine.join(' || ') || 'NOT TESTED'); }
  check('No errors in the app', !r.errs.length, r.errs.slice(0, 2).join(' | '));
  // Its own proofs: copies of the built app, one planted bug each, walked through the taps that read it only.
  if (!process.env.NO_PROOF) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'press-still-'));
    const BOX = ['if (!pin && r.height && r.height <= innerHeight * 0.4 && holdAll(key).length === 1) chain.push([key, 0]); }', 'if (false) chain.push([key, 0]); }'];
    const BACK = ['const back = left > 0 ? Math.min(holdRoom.top, Math.round(left)) : 0;', 'const back = 0;'];
    const PLANTS = [
      ['the hold as it was before E220', [BOX, BACK], /^C storybook could not load, Memory video \(phone\): JUMP/, 'C'],
      ['the box the finger is in not held, only the things next to the finger', [BOX], /^[CF] .*\((phone|tablet)\): JUMP/, 'CF'],
      ['room put at the top to hold a thing down never taken back', [BACK], /^D storybook could not load, Try again \(upright\): JUMP/, 'D']];
    for (const [what, swaps, want, only] of PLANTS) { let h = html, miss = '';
      for (const [from, to] of swaps) { const n = h.split(from).length - 1; if (n !== 1) { miss = `its needle "${from.slice(0, 40)}" is found ${n} times in the built app, not once`; break; } h = h.replace(from, () => to); }
      if (miss) { check(`proof: the planted bug "${what}" is caught`, false, 'NOT TESTED: ' + miss); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), h); const s2 = await serve(tmp, 'index.html');
      const q = await walk(browser, s2.base + 'index.html', only); s2.close();
      check(`proof: the planted bug "${what}" is caught`, q.bad.some(b => want.test(b)), `the check did not see it (${q.bad[0] || 'nothing found'}): it is blind`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close();
  const f = res.filter(x => !x).length; console.log(`\nPress-still check: ${res.length - f} passed, ${f} failed`); process.exit(f ? 1 : 0);
})();
