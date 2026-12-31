// What a traveler has typed and not yet sent stays through a redraw they did not cause, with the keyboard where it was
// (R-28; Dec 31 2026, E213). Answers arriving redraw the screen (the map's answers for each place, sync, a group's
// news): once the app opened sooner (E207) they came in its first seconds, while a traveler could already type, and each
// redraw of Settings emptied the group code being typed and took the keyboard away (the release check's group trip part
// failed on it: "joining by code opens the group trip", run 53005531034).
// Drives the built Beta 2 app on a phone with the example trip, no internet (a stand-in helper that answers only that it
// is there, so the group and sync fields show): on the Trip page, Guide, Journal, Day plan, Choose sights and every
// Settings section, in each text field shown (up to 6 a screen), the traveler taps and types; then the screen is redrawn
// the way an answer arriving redraws it. What was typed must still be there, in the field the keyboard is in.
// It proves itself every run on copies of the built app, each with one planted bug: the keeping taken out, and a redraw
// asked for while one is being drawn drawn inside it. Each must be caught.
// Usage: node tools/ui/typed-keep-check.cjs [beta2-site/index.html]. Exit 1 on any failure. No internet, no AI.
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
const FILE = path.resolve(process.argv[2] || 'beta2-site/index.html');
const res = []; const check = (name, ok, why) => { res.push(ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };
const HELPER = 'https://helper.test';
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const SEED = () => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
const SCREENS = [['trip'], ['guide'], ['journal'], ['plan'], ['sites'], ...['display', 'voice', 'prefs', 'sync', 'group', 'ai', 'offline', 'data', 'about'].map(s => ['settings', s])];
const TEXT = 'input[id]:not([type]), input[id][type="text"], input[id][type="search"], input[id][type="email"], input[id][type="tel"], input[id][type="url"], input[id][type="number"], textarea[id]';

// Types in every text field shown on each screen, redraws, and reads it; returns the fields read and what went wrong.
async function walk(browser, url) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
  await ctx.addInitScript(SEED);
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await ctx.route(u => !/^http:\/\/localhost/.test(String(u)) || /\/ai\.json$/.test(String(u)), r => { const u = new URL(r.request().url());
    if (/\/ai\.json$/.test(u.pathname)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ url: HELPER }) });
    if (u.origin === HELPER) { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (u.pathname === '/status') return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: '{"ok":true,"on":false,"left":0,"budget":0}' });
      return r.fulfill({ status: 503, contentType: 'application/json', headers: cors, body: '{"error":"off in this test"}' }); }
    return r.fulfill({ status: 503, body: '' }); });
  const p = await ctx.newPage(), errs = [], bad = [], read = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  try {
    await p.goto(url); await p.waitForTimeout(2500);
    const s = p.locator('[data-act="loadsample"]').first(); if (await s.isVisible().catch(() => false)) await s.click(); await p.waitForTimeout(5000);
    for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
    for (const [v, sec] of SCREENS) {
      await p.evaluate(([v, sec]) => { const T = window.__kairouteGrpT; T.view = v; if (sec) T.setSec = sec; T.render(); window.scrollTo(0, 0); }, [v, sec || null]); await p.waitForTimeout(700);
      const where = sec ? `Settings, ${sec}` : v;
      const ids = await p.evaluate(sel => [...document.querySelectorAll('#view ' + sel.split(', ').join(', #view '))].filter(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && !e.disabled && !e.readOnly && getComputedStyle(e).visibility !== 'hidden'; }).map(e => e.id).filter((x, i, a) => a.indexOf(x) === i).slice(0, 6), TEXT);
      for (const id of ids) {
        const f = p.locator('#' + CSS_ID(id)).first(); if (!(await f.isVisible().catch(() => false))) continue;
        const num = await f.evaluate(e => e.type === 'number'), add = num ? '7' : 'Kq7';
        if (await f.tap({ timeout: 5000 }).then(() => false, () => true)) { bad.push(`${where}: the field "${id}" cannot be tapped`); continue; }
        await p.keyboard.press('End'); await p.keyboard.type(add, { delay: 30 });
        const before = await f.evaluate(e => ({ v: e.value, focus: document.activeElement === e }));
        if (!before.focus || !before.v.endsWith(add)) { bad.push(`${where}: typing in "${id}" did not reach it ("${before.v.slice(-20)}")`); continue; }
        // A redraw the traveler did not cause, as an answer arriving makes one.
        const thrown = await p.evaluate(() => { try { window.__kairouteGrpT.render(); return ''; } catch (e) { return String(e).split('\n')[0].slice(0, 140); } }); await p.waitForTimeout(150);
        if (thrown) bad.push(`${where}: a redraw while "${id}" is typed in fails in the app: ${thrown}`);
        const after = await p.evaluate(id => { const e = document.getElementById(id); return e ? { v: e.value, focus: document.activeElement === e, on: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : 'nothing' } : null; }, id);
        read.push(`${where}/${id}`);
        if (!after) bad.push(`${where}: the field "${id}" is gone after a redraw`);
        else { if (after.v !== before.v) bad.push(`${where}: what was typed in "${id}" is lost in a redraw ("${before.v.slice(-24)}" became "${after.v.slice(-24)}")`);
          if (!after.focus) bad.push(`${where}: a redraw took the keyboard away from "${id}" (now on ${after.on})`); }
        // Put back as it was: what was added is taken out, and the keyboard put away.
        const g = p.locator('#' + CSS_ID(id)).first(); await g.focus().catch(() => {}); await p.keyboard.press('End');
        for (let k = 0; k < add.length; k++) await p.keyboard.press('Backspace');
        await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.waitForTimeout(100); } }
  } finally { await ctx.close(); }
  return { bad, errs, read };
}
const CSS_ID = id => id.replace(/([^\w-])/g, '\\$1');

(async () => {
  const html = fs.readFileSync(FILE, 'utf8'), browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE));
  const r = await walk(browser, srv.base + path.basename(FILE)); srv.close();
  const group = r.read.some(x => x === 'Settings, group/grp-code');
  check(`What is typed and not yet sent stays through a redraw the traveler did not cause, with the keyboard there (${r.read.length} fields on ${new Set(r.read.map(x => x.split('/')[0])).size} screens)`, r.read.length > 0 && !r.bad.length, r.read.length ? r.bad.slice(0, 4).join(' || ') + (r.bad.length > 4 ? ` (+${r.bad.length - 4} more)` : '') : 'NOT TESTED: no text field was found');
  check('The group code (Settings, Group trip) was among them', group, 'NOT TESTED: the group code field did not show');
  check('No errors in the app', !r.errs.length, r.errs.slice(0, 2).join(' | '));
  // Its own proofs: copies of the built app, one planted bug each.
  if (!process.env.NO_PROOF) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'typed-keep-'));
    const PLANTS = [
      ['a redraw drawing every field afresh, as before E213', 'if (typed.length && paneMemo.same) typed.forEach(', 'if (false) typed.forEach(', /^Settings, group: what was typed in "grp-code" is lost/],
      ['a redraw asked for while one is being drawn, drawn inside it (E213)', 'if (renderDepth) { renderAgain = true; return; }', 'if (false) { renderAgain = true; return; }', /fails in the app/],
    ];
    for (const [what, from, to, want] of PLANTS) { const n = html.split(from).length - 1;
      if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html');
      const q = await walk(browser, s2.base + 'index.html'); s2.close();
      check(`proof: the planted bug "${what}" is caught`, q.bad.some(b => want.test(b)), `the check did not see it (${q.bad[0] || 'nothing found'}): it is blind`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close();
  const f = res.filter(x => !x).length; console.log(`\nTyped-keep check: ${res.length - f} passed, ${f} failed`); process.exit(f ? 1 : 0);
})();
