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
//   4 PIECE   a piece of a screen drawn again on its own, outside a redraw of the screen (Dec 31, E216): the trip steps'
//             "Your days", tapped open, then the nights changed (the app draws "Your days" again from its template);
//             the won't-fit box's "Or choose what to untick yourself", tapped open, then a sight in it unticked and
//             ticked back (the box is drawn again each time, the second time shut by its template); and each fold of
//             part 3 drawn again on its own from its template, as such a piece is: each must be open.
//   5 SAME    folds that share a title on one screen (Day plans, Choose sights, Guide of each day: the first three
//             screens that have such folds; Dec 31, E217): one tapped open, then the screen redrawn: that one must be
//             open and every other one as it was before the tap (none opened by itself).
// It proves itself every run on copies of the built app, each with one planted bug: the tap kept only through the
// browser's word within 1.5 s, a fold known only by its title, a redraw drawing every fold shut, a piece drawn again
// on its own drawing its folds shut, and folds that share a title kept as one. Each must be caught.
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

async function walk(browser, url, parts = [1, 2, 3, 4, 5]) {
  const bad = [], read = { busy: false, fills: false, every: [], steps: false, box: false, pieces: 0, same: [] }; let errs = [];
  // 1 BUSY
  if (parts.includes(1)) { const A = await app(browser, url), p = A.p;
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
  if (parts.includes(2)) { const A = await app(browser, url), p = A.p;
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
  // 3 EVERY (and 4 PIECE on the same folds)
  if (parts.includes(3)) { const A = await app(browser, url), p = A.p;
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
        shut.forEach(s => bad.push(`3 EVERY, ${where}: the fold "${s.slice(0, 60)}", tapped open, is shut by the next redraw`));
        // 4 PIECE: each of them drawn again on its own, from its template (so without "open"), as a piece of a screen is
        const back = await p.evaluate(async ([opened, SIG]) => { const sig = (0, eval)(SIG), tried = [];
          for (const s of opened) { const d = [...document.querySelectorAll('#view details')].find(x => sig(x) === s && x.open); if (!d) continue;
            d.outerHTML = d.outerHTML.replace(/^<details\b([^>]*?)\sopen(="[^"]*")?(?=[\s>])/, '<details$1'); tried.push(s); }
          await new Promise(r => requestAnimationFrame(() => setTimeout(r, 50)));
          const now = [...document.querySelectorAll('#view details')].map(d => [sig(d), d.open]);
          return { tried: tried.length, shut: tried.filter(s => !now.some(([k, o]) => k === s && o)) }; }, [opened, SIG.toString()]);
        read.pieces += back.tried;
        back.shut.forEach(s => bad.push(`4 PIECE, ${where}: the fold "${s.slice(0, 60)}", tapped open, is shut once it is drawn again on its own`)); }
    } finally { errs = errs.concat(A.errs); await A.ctx.close(); } }
  // 4 PIECE: the trip steps' "Your days", drawn again on its own when the nights of a stay are changed
  if (parts.includes(4)) { const A = await app(browser, url), p = A.p, PREV = '#tsPrev details';
    try { await show(p, 'lobby'); await p.waitForTimeout(800);
      const nt = p.locator('[data-act="newtrip"]').first();
      if (!(await nt.isVisible().catch(() => false))) bad.push('4 PIECE: NOT TESTED, the lobby shows no "Plan a new trip"');
      else { await nt.tap(); await p.waitForTimeout(1200);
        for (const [id, v] of [['ts-0-place', 'Rome'], ['ts-0-date', '2027-07-10'], ['ts-0-nights', '3']]) { const f = p.locator('#' + id); if (await f.count()) { await f.fill(v); await f.dispatchEvent('change'); } }
        await p.waitForTimeout(600);
        if (!(await p.locator(PREV).count())) bad.push('4 PIECE: NOT TESTED, the trip steps show no "Your days" once a stay is filled in');
        else { await tapFold(p, PREV); await p.waitForTimeout(400); const was = await openOf(p, PREV);
          if (!was || !was.open) bad.push(`4 PIECE: tapping the trip steps' "Your days" did not open it (${JSON.stringify(was)})`);
          else { const f = p.locator('#ts-0-nights'); await f.fill('4'); await f.dispatchEvent('change'); await p.waitForTimeout(600); const now = await openOf(p, PREV);
            if (!now) bad.push('4 PIECE: the trip steps\' "Your days" is gone once the nights are changed');
            else if (now.title === was.title) bad.push(`4 PIECE: NOT TESTED, "Your days" still says "${now.title}" once the nights are changed (not drawn again)`);
            else { read.steps = true; if (!now.open) bad.push(`4 PIECE: the trip steps' "Your days", tapped open, is shut once the nights are changed ("${was.title}" to "${now.title}")`); } } } }
    } finally { errs = errs.concat(A.errs); await A.ctx.close(); } }
  // 4 PIECE: the won't-fit box's own list, drawn again as a sight in it is unticked and ticked back
  if (parts.includes(4)) { const A = await app(browser, url), p = A.p, OWN = '#fitSheet details.fitown';
    try { const days = await p.evaluate(() => (window.__kairouteDays ? window.__kairouteDays() : []).map(d => d.type));
      let found = false;
      for (const i of [days.indexOf('port'), days.indexOf('arrival'), days.indexOf('land')].filter(i => i >= 0)) {
        await show(p, 'sites', i); await p.waitForTimeout(1200);
        await p.evaluate(async () => { for (let k = 0; k < 60 && window.__kairouteFitPending && window.__kairouteFitPending() > 0; k++) await new Promise(r => setTimeout(r, 200)); });
        const n = await p.evaluate(() => { let k = 0; document.querySelectorAll('#view [data-card] button.fitbadge[data-act="fitask"]:not(.shutbadge)').forEach(b => { b.removeAttribute('data-fkb'); if (/^Needs /.test(b.textContent.trim()) && k < 4) b.setAttribute('data-fkb', String(k++)); }); return k; });
        for (let k = 0; k < n && !found; k++) { const sel = `#view button[data-fkb="${k}"]`;
          const at = await p.evaluate(sel => { const b = document.querySelector(sel); if (!b) return null; b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
          if (!at) continue; await p.touchscreen.tap(at.x, at.y);
          for (let t = 0; t < 30 && !(await p.locator(OWN).count()); t++) await p.waitForTimeout(300);
          if (await p.locator(OWN).count()) { found = true; break; }
          await p.evaluate(() => { const c = document.querySelector('[data-act="fitcancel"]'); if (c) c.click(); }); await p.waitForTimeout(400); }
        if (found) break; }
      if (!found) bad.push('4 PIECE: NOT TESTED, no won\'t-fit box with its own list was opened');
      else { await tapFold(p, OWN); await p.waitForTimeout(400); const was = await openOf(p, OWN);
        if (!was || !was.open) bad.push(`4 PIECE: tapping the won't-fit box's "Or choose what to untick yourself" did not open it (${JSON.stringify(was)})`);
        else { const box = async () => p.evaluate(() => { const c = document.querySelector('#fitSheet details.fitown input[data-fitdrop]'); if (!c) return null; c.scrollIntoView({ block: 'center' }); const r = c.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, on: c.checked }; });
          const c1 = await box(); if (c1) { await p.touchscreen.tap(c1.x, c1.y); await p.waitForTimeout(500); }
          const c2 = await box(); if (c2 && c1 && c2.on !== c1.on) { await p.touchscreen.tap(c2.x, c2.y); await p.waitForTimeout(500); }
          const c3 = await box(), now = await openOf(p, OWN);
          if (!c1 || !c2 || !c3 || c2.on === c1.on || c3.on !== c1.on) bad.push(`4 PIECE: NOT TESTED, the sight in the won't-fit box's list could not be unticked and ticked back (${JSON.stringify([c1 && c1.on, c2 && c2.on, c3 && c3.on])})`);
          else { read.box = true; if (!now || !now.open) bad.push(`4 PIECE: the won't-fit box's "Or choose what to untick yourself", tapped open, is shut once a sight in it is ticked back`); } } }
    } finally { errs = errs.concat(A.errs); await A.ctx.close(); } }
  // 5 SAME: folds that share a title on one screen: one tapped open, then a redraw
  if (parts.includes(5)) { const A = await app(browser, url), p = A.p;
    try { const n = await p.evaluate(() => (window.__kairouteDays ? window.__kairouteDays() : []).length);
      const T = d => d.querySelector(':scope > summary').textContent.replace(/\(\d+\)|\d+/g, '').replace(/\s+/g, ' ').trim();
      const states = (t, TS) => p.evaluate(([t, TS]) => { const T = (0, eval)(TS); return [...document.querySelectorAll('#view details')].filter(d => d.querySelector(':scope > summary') && T(d) === t).map(d => d.open); }, [t, TS]);
      for (const v of ['plan', 'sites', 'guide']) for (let i = 0; i < n && read.same.length < 3; i++) {
        await show(p, v, i); await p.waitForTimeout(500); const where = v + ' day ' + (i + 1);
        const g = await p.evaluate(TS => { const T = (0, eval)(TS), by = {}; document.querySelectorAll('#view details:not(.moremenu):not(.planmore)').forEach(d => { d.removeAttribute('data-fks'); const s = d.querySelector(':scope > summary'), r = s && s.getBoundingClientRect();
            if (!s || d.open || !r.width || !r.height || d.parentElement.closest('details:not([open])')) return; (by[T(d)] = by[T(d)] || []).push(d); });
          const t = Object.keys(by).find(k => by[k].length > 1); if (!t) return null; by[t][0].setAttribute('data-fks', '0');
          const all = [...document.querySelectorAll('#view details')].filter(d => d.querySelector(':scope > summary') && T(d) === t); return { t, n: by[t].length, idx: all.indexOf(by[t][0]) }; }, T.toString());
        if (!g) continue;
        const before = await states(g.t, T.toString()); if (!(await tapFold(p, '#view details[data-fks="0"]'))) continue; await p.waitForTimeout(400);
        const tapped = await states(g.t, T.toString()); if (!tapped[g.idx]) { bad.push(`5 SAME, ${where}: tapping one "${g.t.slice(0, 50)}" did not open it`); continue; }
        const thrown = await redraw(p); await p.waitForTimeout(400); if (thrown) bad.push(`5 SAME, ${where}: a redraw fails in the app: ${thrown}`);
        const after = await states(g.t, T.toString()); read.same.push(`${where}: ${g.t.slice(0, 40)} x${before.length}`);
        if (after.length !== before.length) { bad.push(`5 SAME, ${where}: NOT TESTED, "${g.t.slice(0, 50)}" is ${after.length} folds after the redraw, ${before.length} before`); continue; }
        if (!after[g.idx]) bad.push(`5 SAME, ${where}: the "${g.t.slice(0, 50)}" tapped open is shut by the next redraw`);
        const self = after.filter((o, j) => j !== g.idx && o && !before[j]).length;
        if (self) bad.push(`5 SAME, ${where}: one of ${before.length} folds "${g.t.slice(0, 50)}" tapped open, and ${self} more opened by themselves at the next redraw`); }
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
  check(`4 PIECE: a fold tapped open stays open when its piece of the screen is drawn again on its own (the trip steps' "Your days" as the nights change; the won't-fit box's own list as a sight in it is ticked back; ${r.read.pieces} folds of part 3 drawn again from their template)`, r.read.steps && r.read.box && r.read.pieces >= 10 && !r.bad.some(b => /^4 /.test(b)), r.bad.filter(b => /^4 /.test(b)).slice(0, 4).join(' || ') || `NOT TESTED: ${r.read.steps ? '' : 'the trip steps were not read; '}${r.read.box ? '' : 'the won\'t-fit box was not read; '}${r.read.pieces} folds drawn again`);
  check(`5 SAME: of folds that share a title, only the one tapped open is open after a redraw (${r.read.same.length ? r.read.same.join('; ') : 'none found'})`, r.read.same.length >= 1 && !r.bad.some(b => /^5 /.test(b)), r.bad.filter(b => /^5 /.test(b)).slice(0, 4).join(' || ') || 'NOT TESTED: no screen showed two folds with one title');
  check('No errors in the app', !r.errs.length, r.errs.slice(0, 2).join(' | '));
  // Its own proofs: copies of the built app, one planted bug each.
  if (!process.env.NO_PROOF) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fold-keep-'));
    const PLANTS = [
      ['a fold tap kept only through the browser\'s word that it toggled, within 1.5 s (as before E215)', 'const k = foldKey(sm), open = !el.open; if (open) openFolds.add(k); else openFolds.delete(k);', 'return; const k = foldKey(sm), open = !el.open; if (open) openFolds.add(k); else openFolds.delete(k);', /^1 BUSY: the trip cost, tapped open while the page was busy, is shut/, [1]],
      ['a fold known only by its title (as before E215)', 'return view + "|" + (f ? "fold:" + f.slice(5) : sm.textContent', 'return view + "|" + (false ? "fold:" + f.slice(5) : sm.textContent', /^2 FILLS: the trip cost, tapped open while it said/, [2]],
      ['a redraw drawing every fold shut', 'if (openFolds.size) document.querySelectorAll("#view details").forEach(', 'if (false) document.querySelectorAll("#view details").forEach(', /^3 EVERY, .*is shut by the next redraw/, [3]],
      ['folds that share a title kept as one (as before E217)', '+ foldOwn(el)); };', '+ ""); };', /^5 SAME, .*more opened by themselves/, [5]],
      ['a piece of a screen drawn again on its own drawing its folds shut (as before E216)', 'if (foldObs) foldObs.observe(document.body, { childList: true, subtree: true });', 'if (false) foldObs.observe(document.body, { childList: true, subtree: true });', /^4 PIECE(, .*is shut once it is drawn again on its own|: the trip steps' "Your days", tapped open, is shut|: the won't-fit box's .*is shut)/, [4]],
    ];
    // (each planted copy is walked through the part that reads its bug only: the whole walk five times over took 14 min)
    for (const [what, from, to, want, only] of PLANTS) { const n = html.split(from).length - 1;
      if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html');
      const q = await walk(browser, s2.base + 'index.html', only); s2.close();
      check(`proof: the planted bug "${what}" is caught`, q.bad.some(b => want.test(b)), `the check did not see it (${q.bad[0] || 'nothing found'}): it is blind`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close();
  const f = res.filter(x => !x).length; console.log(`\nFold-keep check: ${res.length - f} passed, ${f} failed`); process.exit(f ? 1 : 0);
})();
