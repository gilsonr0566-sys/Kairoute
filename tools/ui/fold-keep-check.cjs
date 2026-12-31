// A fold the traveler tapped open stays open through every redraw, whatever its title comes to say and however busy the
// page is when it is tapped (R-28; Dec 31 2026, E215). The release check's every button pressed (part 12, run
// 53027231912) tapped the Journal's trip cost ("Estimated cost: adding up your days…") on a slow test machine and saw
// nothing happen, twice: a tap on a fold was kept for redraws only when the browser's word that it toggled came within
// 1.5 s of the tap, which a busy page delays; and a fold was known by its title, so the trip cost, whose title fills in
// with the sum, was shut by the first redraw after it changed ("adding up your days…" to "€2,174").
// Drives the built Beta 2 app on a phone with the example trip, no internet (a stand-in helper that answers only that it
// is there):
//   1 BUSY    on the Journal, the trip cost tapped open while the page is busy for 1.8 s between the tap and the
//             browser's word that it toggled; then the screen is redrawn: it must still be open.
//   2 FILLS   on a freshly opened app, the trip cost tapped open while it still says "adding up your days…"; once its
//             title has filled in, the screen is redrawn: it must still be open.
//   3 EVERY   on the Trip page, Guide, Journal, three Day plans and Choose sights, each fold shown (up to 6 a screen,
//             menus aside) is tapped open; then the screen is redrawn: each must still be open.
// It proves itself every run on copies of the built app, each with one planted bug: the tap kept only through the
// browser's word within 1.5 s, a fold known only by its title, and a redraw drawing every fold shut. Each must be caught.
// Usage: node tools/ui/fold-keep-check.cjs [beta2-site/index.html]. Exit 1 on any failure. No internet, no AI.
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
const BUDGET = '#view details.tripbudget';
// A fold as the check knows it across a redraw: its name if it has one, else its title without numbers.
const SIG = el => { const f = [...el.classList].find(c => c.startsWith('fold-')); return f ? 'fold:' + f.slice(5) : ((el.querySelector('summary') || {}).textContent || '').replace(/\d+/g, '').replace(/\s+/g, ' ').trim(); };

async function app(browser, url) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
  await ctx.addInitScript(SEED);
  const cors = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' };
  await ctx.route(u => !/^http:\/\/localhost/.test(String(u)) || /\/ai\.json$/.test(String(u)), r => { const u = new URL(r.request().url());
    if (/\/ai\.json$/.test(u.pathname)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ url: HELPER }) });
    if (u.origin === HELPER) { if (r.request().method() === 'OPTIONS') return r.fulfill({ status: 204, headers: cors });
      if (u.pathname === '/status') return r.fulfill({ status: 200, contentType: 'application/json', headers: cors, body: '{"ok":true,"on":false,"left":0,"budget":0}' });
      return r.fulfill({ status: 503, contentType: 'application/json', headers: cors, body: '{"error":"off in this test"}' }); }
    return r.fulfill({ status: 503, body: '' }); });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 160)));
  await p.goto(url); await p.waitForTimeout(2500);
  const s = p.locator('[data-act="loadsample"]').first(); if (await s.isVisible().catch(() => false)) await s.click(); await p.waitForTimeout(5000);
  for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
  return { ctx, p, errs };
}
const show = (p, v, day) => p.evaluate(([v, day]) => { const T = window.__kairouteGrpT; if (typeof day === 'number') window.__kairouteGo('day', day); T.view = v; T.render(); window.scrollTo(0, 0); }, [v, day]);
const redraw = p => p.evaluate(() => { try { window.__kairouteGrpT.render(); return ''; } catch (e) { return String(e).split('\n')[0].slice(0, 140); } });
// A real touch on a fold's title, scrolled into view first.
async function tapFold(p, sel) {
  const at = await p.evaluate(sel => { const d = document.querySelector(sel), s = d && d.querySelector('summary'); if (!s) return null; s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect(); return { x: r.left + Math.min(r.width / 2, 60), y: r.top + r.height / 2 }; }, sel);
  if (!at) return false; await p.touchscreen.tap(at.x, at.y); return true;
}
const openOf = (p, sel) => p.evaluate(sel => { const d = document.querySelector(sel); return d ? { open: d.open, title: (d.querySelector('summary') || {}).innerText.replace(/\s+/g, ' ').trim().slice(0, 80) } : null; }, sel);

async function walk(browser, url) {
  const bad = [], read = { busy: false, fills: false, every: [] }; let errs = [];
  // 1 BUSY
  { const A = await app(browser, url), p = A.p;
    try { await show(p, 'journal'); await p.waitForTimeout(3000);
      const ok = await p.evaluate(sel => { const s = document.querySelector(sel + ' summary'); if (!s) return false;
        s.addEventListener('click', () => { const t = performance.now(); while (performance.now() - t < 1800); }, { once: true }); return true; }, BUDGET); // the page busy between the tap and the browser's word
      if (!ok) bad.push('1 BUSY: the Journal shows no trip cost');
      else { const was = await openOf(p, BUDGET); await tapFold(p, BUDGET); await p.waitForTimeout(2500); const now = await openOf(p, BUDGET);
        if (was.open || !now || !now.open) bad.push(`1 BUSY: tapping the trip cost did not open it (before: ${JSON.stringify(was)}, after: ${JSON.stringify(now)})`);
        else { const thrown = await redraw(p); await p.waitForTimeout(300); const after = await openOf(p, BUDGET); read.busy = true;
          if (thrown) bad.push('1 BUSY: a redraw fails in the app: ' + thrown);
          if (!after || !after.open) bad.push(`1 BUSY: the trip cost, tapped open while the page was busy, is shut by the next redraw ("${after ? after.title : 'gone'}")`); } }
    } finally { errs = errs.concat(A.errs); await A.ctx.close(); } }
  // 2 FILLS
  { const A = await app(browser, url), p = A.p;
    try { await p.reload(); await p.waitForTimeout(3500);
      // (the traveler's hand on the screen holds the sum back a moment, as it holds every redraw: time to tap it while it is worked out)
      const at = await p.evaluate(sel => { window.dispatchEvent(new Event('wheel')); const T = window.__kairouteGrpT; T.view = 'journal'; T.render(); window.scrollTo(0, 0);
        const d = document.querySelector(sel), s = d && d.querySelector('summary'); if (!s) return null; s.scrollIntoView({ block: 'center' }); const r = s.getBoundingClientRect();
        return { x: r.left + Math.min(r.width / 2, 60), y: r.top + r.height / 2, title: s.innerText.replace(/\s+/g, ' ').trim() }; }, BUDGET);
      if (!at) bad.push('2 FILLS: the Journal shows no trip cost');
      else { await p.touchscreen.tap(at.x, at.y); await p.waitForTimeout(300); const t0 = await openOf(p, BUDGET);
        if (!/adding up your days/.test(at.title)) bad.push(`2 FILLS: NOT TESTED, the trip cost already said "${at.title}" when tapped (update this check)`);
        else if (!t0 || !t0.open) bad.push(`2 FILLS: tapping the trip cost did not open it ("${t0 ? t0.title : 'gone'}")`);
        else { let t1 = t0; for (let k = 0; k < 40 && t1 && t1.title === at.title; k++) { await p.waitForTimeout(500); t1 = await openOf(p, BUDGET); }
          if (!t1 || t1.title === at.title) bad.push(`2 FILLS: NOT TESTED, the trip cost's title did not fill in within 20 s ("${t1 ? t1.title : 'gone'}")`);
          else { await p.waitForTimeout(1500); const thrown = await redraw(p); await p.waitForTimeout(300); const after = await openOf(p, BUDGET); read.fills = true;
            if (thrown) bad.push('2 FILLS: a redraw fails in the app: ' + thrown);
            if (!after || !after.open) bad.push(`2 FILLS: the trip cost, tapped open while it said "${at.title.slice(0, 50)}", is shut by a redraw once it says "${after ? after.title : t1.title}"`); } } }
    } finally { errs = errs.concat(A.errs); await A.ctx.close(); } }
  // 3 EVERY
  { const A = await app(browser, url), p = A.p;
    try { const days = await p.evaluate(() => (window.__kairouteDays ? window.__kairouteDays() : []).map(d => d.type));
      const plans = [days.indexOf('arrival'), days.indexOf('port'), days.indexOf('land') >= 0 ? days.indexOf('land') : days.indexOf('departure')].filter(i => i >= 0);
      for (const [v, day] of [['trip'], ['guide'], ['journal'], ...plans.map(i => ['plan', i]), ['sites', plans[1]]]) {
        await show(p, v, day); await p.waitForTimeout(1200); const where = v + (typeof day === 'number' ? ' day ' + (day + 1) : '');
        const n = await p.evaluate(() => { let k = 0; document.querySelectorAll('#view details:not(.moremenu):not(.planmore)').forEach(d => { d.removeAttribute('data-fkc'); const s = d.querySelector(':scope > summary'), r = s && s.getBoundingClientRect();
          if (!d.open && s && r.width > 0 && r.height > 0 && !d.parentElement.closest('details:not([open])') && k < 6) d.setAttribute('data-fkc', String(k++)); }); return k; });
        const opened = [];
        for (let k = 0; k < n; k++) { const sel = `#view details[data-fkc="${k}"]`; if (!(await tapFold(p, sel))) continue; await p.waitForTimeout(350);
          const o = await p.evaluate(sel => { const d = document.querySelector(sel); return d && d.open ? true : false; }, sel);
          const sig = await p.evaluate(([sel, SIG]) => { const d = document.querySelector(sel); return d ? (0, eval)(SIG)(d) : null; }, [sel, SIG.toString()]);
          if (o && sig) opened.push(sig); }
        if (!opened.length) continue;
        const thrown = await redraw(p); await p.waitForTimeout(400); if (thrown) bad.push(`3 EVERY, ${where}: a redraw fails in the app: ${thrown}`);
        const shut = await p.evaluate(([opened, SIG]) => { const sig = (0, eval)(SIG), now = [...document.querySelectorAll('#view details')].map(d => [sig(d), d.open]);
          return opened.filter(s => !now.some(([k, o]) => k === s && o)); }, [opened, SIG.toString()]);
        read.every.push(where + ': ' + opened.length);
        shut.forEach(s => bad.push(`3 EVERY, ${where}: the fold "${s.slice(0, 60)}", tapped open, is shut by the next redraw`)); }
    } finally { errs = errs.concat(A.errs); await A.ctx.close(); } }
  return { bad, errs, read };
}

(async () => {
  const html = fs.readFileSync(FILE, 'utf8'), browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE));
  const r = await walk(browser, srv.base + path.basename(FILE)); srv.close();
  const folds = r.read.every.reduce((a, x) => a + +x.split(': ')[1], 0);
  check('1 BUSY: the trip cost, tapped open while the page is busy, stays open through a redraw', r.read.busy && !r.bad.some(b => /^1 /.test(b)), r.bad.filter(b => /^1 /.test(b)).join(' || ') || 'NOT TESTED');
  check('2 FILLS: the trip cost, tapped open while it is worked out, stays open once its title fills in', r.read.fills && !r.bad.some(b => /^2 /.test(b)), r.bad.filter(b => /^2 /.test(b)).join(' || ') || 'NOT TESTED');
  check(`3 EVERY: each fold tapped open stays open through a redraw (${folds} folds on ${r.read.every.length} screens: ${r.read.every.join(', ')})`, folds >= 10 && !r.bad.some(b => /^3 /.test(b)), r.bad.filter(b => /^3 /.test(b)).slice(0, 4).join(' || ') || `NOT TESTED: only ${folds} folds were opened`);
  check('No errors in the app', !r.errs.length, r.errs.slice(0, 2).join(' | '));
  // Its own proofs: copies of the built app, one planted bug each.
  if (!process.env.NO_PROOF) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fold-keep-'));
    const PLANTS = [
      ['a fold tap kept only through the browser\'s word that it toggled, within 1.5 s (as before E215)', 'const k = foldKey(sm), open = !el.open; if (open) openFolds.add(k); else openFolds.delete(k);', 'return; const k = foldKey(sm), open = !el.open; if (open) openFolds.add(k); else openFolds.delete(k);', /^1 BUSY: the trip cost, tapped open while the page was busy, is shut/],
      ['a fold known only by its title (as before E215)', 'return view + "|" + (f ? "fold:" + f.slice(5) : sm.textContent', 'return view + "|" + (false ? "fold:" + f.slice(5) : sm.textContent', /^2 FILLS: the trip cost, tapped open while it said/],
      ['a redraw drawing every fold shut', 'if (openFolds.size) document.querySelectorAll("#view details").forEach(', 'if (false) document.querySelectorAll("#view details").forEach(', /^3 EVERY, .*is shut by the next redraw/],
    ];
    for (const [what, from, to, want] of PLANTS) { const n = html.split(from).length - 1;
      if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html');
      const q = await walk(browser, s2.base + 'index.html'); s2.close();
      check(`proof: the planted bug "${what}" is caught`, q.bad.some(b => want.test(b)), `the check did not see it (${q.bad[0] || 'nothing found'}): it is blind`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close();
  const f = res.filter(x => !x).length; console.log(`\nFold-keep check: ${res.length - f} passed, ${f} failed`); process.exit(f ? 1 : 0);
})();
