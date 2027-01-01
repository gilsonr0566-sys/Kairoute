// What a press says back, its progress or why it couldn't, is where the traveler can see it, and a second try that
// fails as the first did says so (R-42; Jan 1 2027, E221). Found by the every-button walk pressing from a port day: on a
// phone the Trip page draws its progress and error lines above the day form, below the whole trip list, so the day
// form's Build the guide ran the page to its top and the traveler saw nothing of the build or of why it failed; a second
// press put back the very same words (nothing said it had tried again), and those words said "Try again again".
// Drives the built Beta 2 app with the example trip, no internet (a stand-in helper that answers only that it is there;
// for the press measured, every lookup is answered, with a failure, only 2 s later, so the progress line can be read),
// on a phone, a tablet and an upright tablet. Each on a freshly opened app:
//   A  the day form's Build the guide, for a port typed in that has no guide (Lisbon)
//   B  the same Build the guide pressed again, once it has failed
//   C  the day form's button with the port's name cleared ("Type a city first.")
//   D  the trip's own Build the guide for Lisbon, high on the Trip page, once the day form's has failed
//   E  a hotel's Find it on the day form, for a hotel typed in
// 0.15 s after the tap and once the answer is in (the app no longer busy), every line the press put on the screen that was not there
// before it (the progress line, the error line, a field's own answer) must be in sight: the finger's screen, not under
// a bar or above the top of its panel. The first line of each must be readable (its top on the screen). B's line must
// not be word for word the line before it. No line says a word twice in a row ("again again"). E is pressed by a field,
// so what it says, its progress as well as its answer, comes by the button: within 150 px of it, not in a line far away
// the page must run to and back from.
// It proves itself every run on copies of the built app, each with one planted bug: the line left where it is drawn,
// the answer that ends the work not kept in sight, a repeat failure saying the same words, "again" said twice, and a
// hotel's Find it showing its progress above the form. Each must be caught.
// Usage: node tools/ui/said-seen-check.cjs [beta2-site/index.html]. Exit 1 on any failure. No internet, no AI.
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
const WAIT = 2000; // for the press measured, lookups answer (a failure) only after this long, so the progress line can be read

// The app opened on the example trip's Trip page, with the day of the given kind open in the day form.
async function app(browser, url, size, kind) {
  const ctx = await browser.newContext({ viewport: SIZES[size], isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
  await ctx.addInitScript(SEED);
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, gate = { slow: false };
  await ctx.route(u => !/^http:\/\/localhost/.test(String(u)) || /\/ai\.json$/.test(String(u)), async r => { const u = new URL(r.request().url());
    if (/\/ai\.json$/.test(u.pathname)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ url: HELPER }) });
    if (u.origin === HELPER && r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
    if (u.origin === HELPER && u.pathname === '/status') return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: '{"ok":true,"on":false,"left":0,"budget":0}' });
    if (gate.slow) await sleep(WAIT);
    if (u.origin === HELPER) return r.fulfill({ status: 503, contentType: 'application/json', headers: cors, body: '{"error":"off in this test"}' }).catch(() => {});
    return r.fulfill({ status: 503, body: '' }).catch(() => {}); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.goto(url); await p.waitForTimeout(2500);
  const s = p.locator('[data-act="loadsample"]').first(); if (await s.isVisible().catch(() => false)) await s.click(); await p.waitForTimeout(5000);
  for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
  const i = await p.evaluate(kind => { const d = window.__kairouteDays().find(x => kind === 'port' ? /port/.test(x.type) : x.type === 'land'); return d ? d.i : -1; }, kind);
  if (i < 0) return { ctx, p, errs, gate, none: `the example trip has no ${kind} day` };
  await p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); window.scrollTo(0, 0); }, i); await sleep(1200);
  await p.locator('#tab-trip').tap(); await sleep(1500);
  return { ctx, p, errs, gate };
}
// Every line on the screen the press may have put there, with what it says and whether the traveler can see it: the
// point a reader's eye starts at (its first line) is on the screen and nothing lies over it (a bar, the top of its
// panel).
const LINES = () => { const norm = s => String(s || '').replace(/\s+/g, ' ').trim();
  const seen = e => { const r = e.getBoundingClientRect(); if (!r.height || r.top < 0 || r.top >= innerHeight) return false;
    const at = document.elementFromPoint(Math.min(Math.max(r.left + Math.min(r.width / 2, 40), 1), innerWidth - 2), Math.min(r.top + Math.min(r.height / 2, 12), innerHeight - 2)); return !!at && (at === e || e.contains(at)); };
  return [...document.querySelectorAll('#view .banner, #view .hint[role=status]')].filter(e => e.getClientRects().length).map(e => ({ t: norm(e.innerText), seen: seen(e), top: Math.round(e.getBoundingClientRect().top) })); };
const TWICE = /\b(again|the|a|an|to|and|of|in|is|your|for|on|at|it|you|with|from|or|by)\s+\1\b/i;
// The control tapped as a finger taps it, at its middle, once it is on the screen; the lines read before, 0.15 s after
// and once the answer is in.
async function tapSaid(p, sel) {
  const loc = p.locator(sel).first(); if (!(await loc.count())) return { untested: `the control (${sel}) is not on the page` };
  await loc.scrollIntoViewIfNeeded().catch(() => {}); await sleep(400);
  const at = await p.evaluate(sel => { const el = [...document.querySelectorAll(sel)].find(o => o.getClientRects().length); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, on: r.top >= 0 && r.bottom <= innerHeight, label: el.innerText.trim().slice(0, 40) }; }, sel);
  if (!at || !at.on) return { untested: `the control (${sel}) is not on the screen` };
  const before = await p.evaluate(LINES), top = () => p.evaluate(sel => { const el = [...document.querySelectorAll(sel)].find(o => o.getClientRects().length); return el ? Math.round(el.getBoundingClientRect().top) : null; }, sel);
  await p.touchscreen.tap(at.x, at.y); await sleep(150); const t1 = await p.evaluate(LINES), top1 = await top();
  // Once the answer is in: the app no longer busy (it says so to the every-button walk too), then a moment to settle.
  const t0 = Date.now(); await sleep(WAIT); while (Date.now() - t0 < 25000 && await p.evaluate(() => { try { return !!window.__kairouteState().busy; } catch (e) { return false; } })) await sleep(250);
  if (await p.evaluate(() => { try { return !!window.__kairouteState().busy; } catch (e) { return false; } })) return { untested: 'the app was still busy 25 s after the tap' };
  await sleep(600); const t2 = await p.evaluate(LINES), top2 = await top();
  return { label: at.label, before, reads: [t1, t2], at: [top1, top2] };
}
// [name, day kind, setting up (returns a reason it could not be set up, or ''), the control tapped, B: must differ, E: said by the button]
const typeCity = async (p, v) => { const f = p.locator('#f-dest'); if (!(await f.count())) return 'the day form has no port field'; await f.scrollIntoViewIfNeeded(); await f.fill(v); await f.press('Tab').catch(() => {}); await sleep(600); return ''; };
const SUBMIT = '#dayForm button[type="submit"]';
const CASES = [
  ['A the day form\'s Build the guide', 'port', p => typeCity(p, 'Lisbon'), SUBMIT],
  ['B Build the guide pressed again', 'port', async p => { const w = await typeCity(p, 'Lisbon'); if (w) return w; const r = await tapSaid(p, SUBMIT); if (r.untested) return r.untested; await sleep(500); return ''; }, SUBMIT, true],
  ['C the day form\'s button with no port', 'port', p => typeCity(p, ''), SUBMIT],
  ['D the trip\'s own Build the guide', 'port', async p => { const w = await typeCity(p, 'Lisbon'); if (w) return w; const r = await tapSaid(p, SUBMIT); if (r.untested) return r.untested; await sleep(500);
    return (await p.locator('[data-act="genall"]').count()) ? '' : 'the Trip page shows no Build the guide for Lisbon'; }, '[data-act="genall"]'],
  ['E a hotel\'s Find it', 'land', async p => { const s = p.locator('#f-lodging'); if (!(await s.count())) return 'the day form has no hotel field'; await s.scrollIntoViewIfNeeded(); await s.selectOption('custom'); await sleep(900);
    const n = p.locator('#f-lname'); if (!(await n.count())) return 'no field for the hotel\'s name'; await n.fill('Hotel Grande Bretagne'); await sleep(300); return ''; }, '[data-act="geo"]', false, true]];
async function walk(browser, url, only) {
  const bad = [], errs = [], read = [];
  for (const size of Object.keys(SIZES)) for (const [name, kind, setup, sel, differ, near] of CASES) { if (only && !only.includes(name[0])) continue;
    const A = await app(browser, url, size, kind), p = A.p, where = `${name} (${size})`;
    try {
      if (A.none) { bad.push(`${where}: NOT TESTED, ${A.none}`); continue; }
      const why = await setup(p); if (why) { bad.push(`${where}: NOT TESTED, ${why}`); continue; }
      A.gate.slow = true; const r = await tapSaid(p, sel); if (r.untested) { bad.push(`${where}: NOT TESTED, ${r.untested}`); continue; }
      const was = new Set(r.before.map(l => l.t)), fresh = r.reads.map(t => t.filter(l => !was.has(l.t)));
      read.push(`${where}: "${r.label}": 0.15 s ${fresh[0].map(l => `"${l.t.slice(0, 50)}" ${l.seen ? 'in sight' : 'OUT OF SIGHT (top ' + l.top + ')'}`).join(', ') || 'nothing new'}; settled ${fresh[1].map(l => `"${l.t.slice(0, 60)}" ${l.seen ? 'in sight' : 'OUT OF SIGHT (top ' + l.top + ')'}`).join(', ') || 'nothing new'}`);
      if (!fresh[1].length) bad.push(`${where}: SAME, the press put nothing new on the screen${differ ? ' (the same words as before it: nothing says it tried again)' : ''}`);
      for (const [k, t] of [['0.15 s after the tap', fresh[0]], ['once the answer is in', fresh[1]]]) for (const l of t) if (!l.seen) bad.push(`${where}: UNSEEN ${k}, "${l.t.slice(0, 70)}" is out of sight (its top at ${l.top} px)`);
      for (const l of [...fresh[0], ...fresh[1]]) if (TWICE.test(l.t)) { bad.push(`${where}: TWICE, "${l.t.match(TWICE)[0]}" in "${l.t.slice(0, 90)}"`); break; }
      if (near) for (const [k, t, b] of [['0.15 s after the tap', fresh[0], r.at[0]], ['once the answer is in', fresh[1], r.at[1]]]) { if (b == null) { bad.push(`${where}: NOT TESTED, the button could not be found again ${k}`); continue; }
        for (const l of t) if (Math.abs(l.top - b) > 150) bad.push(`${where}: FAR ${k}, "${l.t.slice(0, 60)}" is ${Math.abs(l.top - b)} px from the button pressed beside its field`); }
    } finally { errs.push(...A.errs); await A.ctx.close(); } }
  return { bad, errs, read };
}

(async () => {
  const html = fs.readFileSync(FILE, 'utf8'), browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE));
  const r = await walk(browser, srv.base + path.basename(FILE)); srv.close();
  for (const l of r.read) console.log('   ' + l);
  for (const [name] of CASES) { const mine = r.bad.filter(b => b.startsWith(name + ' ('));
    check(`${name}: what it says back is in sight, says a retry, says no word twice (phone, tablet, upright)`, !mine.length && r.read.filter(l => l.startsWith(name + ' (')).length === Object.keys(SIZES).length, mine.join(' || ') || 'NOT TESTED'); }
  check('No errors in the app', !r.errs.length, r.errs.slice(0, 2).join(' | '));
  // Its own proofs: copies of the built app, one planted bug each, walked through the cases that read it only.
  if (!process.env.NO_PROOF) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'said-seen-'));
    const PLANTS = [
      ['what a press says back left where it is drawn', [['const keepSaidNow = () => { if (renderNo !== no || !el.isConnected || saidSeen(el)) return;', 'const keepSaidNow = () => { if (true) return;']], /^[ACD] .*\(phone\): UNSEEN/, 'ACD'],
      ['the answer that ends the work not kept in sight', [['mine = saidOwn || !!(saidTask && lastTouch <= saidTask.t);', 'mine = saidOwn;']], /^A .*\(tablet\): UNSEEN/, 'A'],
      ['a try that fails as the one before says the very same words', [['${errSaid.n > 1 ? ` (${errSaid.n} tries so far)` : ""}', '${""}']], /^B .*: SAME/, 'B'],
      ['"again" said twice', [['const act = String(again).replace(/\\s+again$/i, "");', 'const act = String(again);']], /^A .*: TWICE/, 'A'],
      ['a hotel\'s Find it showing its progress above the form', [['${busy && busy.stay === lk ? `', '${false ? `'], ['if (!busy || (busy.stay && view === "trip")) return "";', 'if (!busy) return "";']], /^E .*\(phone\): FAR/, 'E']];
    for (const [what, swaps, want, only] of PLANTS) { let h = html, miss = '';
      for (const [from, to] of swaps) { const n = h.split(from).length - 1; if (n !== 1) { miss = `its needle "${from.slice(0, 40)}" is found ${n} times in the built app, not once`; break; } h = h.replace(from, () => to); }
      if (miss) { check(`proof: the planted bug "${what}" is caught`, false, 'NOT TESTED: ' + miss); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), h); const s2 = await serve(tmp, 'index.html');
      const q = await walk(browser, s2.base + 'index.html', only); s2.close();
      check(`proof: the planted bug "${what}" is caught`, q.bad.some(b => want.test(b)), `the check did not see it (${q.bad[0] || 'nothing found'}): it is blind`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close();
  const f = res.filter(x => !x).length; console.log(`\nSaid-seen check: ${res.length - f} passed, ${f} failed`); process.exit(f ? 1 : 0);
})();
