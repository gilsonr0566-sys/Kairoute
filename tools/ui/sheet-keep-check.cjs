// The open card's details panel on Choose sights keeps its place through every redraw (R-28; Jan 1 2027, E227), and a
// card whose panel was put away shows it again when tapped again (R-42; Jan 1 2027, E228). The
// release check's every button pressed (part 12, run 53205291538) ticked a part in a card's panel scrolled to its end, on
// a phone, and that part, with every line near it, moved 68 px down under the finger: each redraw of the screen drew the
// panel new, scrolled to its top.
// Drives the built Beta 2 app on a phone, a tablet and an upright tablet with the example trip, no internet (a stand-in
// helper that answers only that it is there). On each, the first card on Choose sights (first day first) that has
// parts to tick and a Pick box not yet ticked is opened with a tap on its name; when its panel has less than 60 px to
// scroll, its words are made longer first, as a fuller guide arriving makes them, and it is opened again. Then:
//   1 REDRAW the panel scrolled half way, the screen redrawn (as an answer arriving does): each line in view in the panel
//            stays within 2 px, at once and 0.75 s later.
//   2 TICK   the panel scrolled to its end, the lowest part in view ticked off with a real tap, then ticked on again:
//            that part and each line in view stay within 2 px, 0.15 s and 1.5 s after each tap.
//   3 ABOVE  what the panel holds above the lines in view changes, as a fuller guide arriving changes it: the card's
//            words made longer with the panel at its end, then made short with the panel scrolled so that its words end
//            150 px below its top (they lose more than the panel can scroll back), each followed by a redraw: each line
//            in view stays within 2 px.
//   4 END    the panel drawn fresh and scrolled to its end, then the card's own Pick box tapped (the room kept in the
//            panel for "Ways to fit it in" goes, at its end): each line in view stays within 2 px, 0.15 s and 1.5 s after.
//   5 OTHER  the panel closed and another card opened: its panel opens at its own top and as tall as it is, and the
//            first card, opened again, opens at its top too (nothing of a panel is carried to the next one).
//   6 SHORT  a card whose panel has nothing to scroll (its words made short when they are long), its Pick box tapped:
//            each line in the panel stays within 2 px, 0.15 s and 1.5 s after; then a line below the ones in view made
//            longer (its last part's name, as a fuller guide's words make it): each other line stays within 2 px (the
//            panel keeps its height, and what it gains scrolls in it).
//   7 AGAIN  a card's panel put away by its Close, by a tap on the card again, and by another card opened: each time the
//            card, tapped again, shows its panel with its details (writing this check found that it showed nothing
//            until the screen was next redrawn: the details were thrown away with the panel, E228).
// In each of parts 1-4 and 6 the panel's own top edge must stay within 2 px too: a panel that grows or shrinks moves its
// edge over the list. Each part must be tested on the phone and at 2 of the 3 sizes at least; what it passes over is
// named.
// It proves itself every run on copies of the built app, each with one planted bug: the panel drawn again at its top
// (as before E227), the panel's scroll put back but not the line in view, no room at the end of the panel's list, no
// room at its top, the panel's height not kept, the panel's lines let stretch to fill its kept height, and the panel
// put away with the card's details in it (as before E228). Each must be caught.
// Usage: node tools/ui/sheet-keep-check.cjs [beta2-site/index.html]. Exit 1 on any failure. No internet, no AI.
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

async function app(browser, url, vp) {
  const ctx = await browser.newContext({ viewport: vp || { width: 412, height: 915 }, isMobile: !vp || vp.width < 800, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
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


const SIZES = [['phone', null], ['tablet', { width: 1280, height: 800 }], ['upright', { width: 800, height: 1280 }]];
const FILL = ' (Test words standing in for a fuller guide: ' + 'more about the place, its past and what to look for. '.repeat(16) + ')';
const MORE = ' ' + 'A few more test words about it. '.repeat(8);
const SHORT = 'Short test words.';

// In the page: the open panel and each line fully in view in it (a part, a note, a row of tags), known by its words.
const LINES = () => { const sh = document.getElementById('cardSheet'); if (!sh) return null;
  const r = sh.getBoundingClientRect(), hd = sh.querySelector('.cshead'), t0 = hd ? hd.getBoundingClientRect().bottom : r.top, n = {}, lines = [];
  for (const el of sh.querySelectorAll('.cdet label.partchk, .cdet > *:not(.partpick), .cdet .partpick > .eyebrow')) {
    const b = el.getBoundingClientRect(); if (!b.height || b.top < t0 - 1 || b.bottom > r.bottom + 1) continue;
    const t = (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60); if (!t) continue; n[t] = (n[t] || 0) + 1; lines.push({ k: t + '#' + n[t], top: b.top }); }
  return { st: sh.scrollTop, room: sh.scrollHeight - sh.clientHeight, top: r.top, h: r.height, inlineH: sh.style.height, lines }; };
const lines = p => p.evaluate(LINES);
// Which lines moved more than 2 px from one look to the next (a line whose words changed is not compared), and the
// panel's own top edge (a panel that grows or shrinks moves its edge over the list, and what it shows with it).
function moved(a, b) { if (!a || !b) return { n: 0, out: ['the panel is gone'] };
  const m = new Map(b.lines.map(x => [x.k, x.top])), out = []; let n = 0;
  { const d = Math.round(b.top - a.top); if (Math.abs(d) > 2) out.push(`the panel's top edge ${d > 0 ? '+' : ''}${d} px`); }
  for (const x of a.lines) { if (!m.has(x.k)) continue; n++; const d = Math.round(m.get(x.k) - x.top); if (Math.abs(d) > 2) out.push(`"${x.k.replace(/#1$/, '')}" ${d > 0 ? '+' : ''}${d} px`); }
  return { n, out }; }
const scrollSheet = async (p, to) => { await p.evaluate(to => { const sh = document.getElementById('cardSheet'); if (sh) sh.scrollTop = to === 'end' ? sh.scrollHeight : to === 'half' ? (sh.scrollHeight - sh.clientHeight) / 2 : to; }, to); await p.waitForTimeout(300); };
// The card's words, as the app holds them (a stand-in for a fuller guide arriving); '' puts back what they were.
const words = (p, id, how) => p.evaluate(([id, how]) => { const T = window.__kairouteGrpT, s = T.allSites(T.cityFor(T.day())).find(x => x.id === id);
  if (!s || typeof s.summary !== 'string') return false; if (s.__was == null) s.__was = s.summary;
  s.summary = how.kind === 'add' ? s.summary + how.t : how.kind === 'set' ? how.t : s.__was; T.render(); return true; }, [id, how]);
// A real tap on what a selector finds, near its top left (first scrolled into view in the list when asked, and again
// when the list has moved on by the time of the tap, as it does while the cards' answers come in).
async function tapAt(p, sel, into) { let pt = null;
  for (let k = 0; k < (into ? 4 : 1); k++) {
    const at = await p.evaluate(([sel, into]) => { const el = document.querySelector(sel); if (!el) return null; if (into) el.scrollIntoView({ block: 'center' }); return true; }, [sel, into]);
    if (!at) return null; if (into) await p.waitForTimeout(400);
    pt = await p.evaluate(sel => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(), x = b.left + Math.min(b.width / 2, 20), y = b.top + Math.min(b.height / 2, 12);
      const hit = y > 0 && y < innerHeight ? document.elementFromPoint(x, y) : null; return { x, y, ok: !!hit && (hit === el || el.contains(hit) || (hit.closest && hit.closest('label') === el.closest('label'))) }; }, sel);
    if (!pt) return null; if (pt.ok) break; }
  if (!pt.ok) return { covered: true }; await p.touchscreen.tap(pt.x, pt.y); return pt; }
const cardSel = id => `#view .sitesmain .site[data-card="${id.replace(/["\\]/g, '\\$&')}"]`;
const openIt = async (p, id) => { const t = await tapAt(p, cardSel(id) + ' .name', true); await p.waitForTimeout(700); return !!(t && !t.covered) && !!(await lines(p)); };
const closeIt = async p => { const t = await tapAt(p, '#cardSheet [data-act="cardclose"]'); await p.waitForTimeout(500); return !!t; };
// Cards with parts to tick and a Pick box not ticked yet, on the day shown, in the order of the list.
const cands = p => p.evaluate(() => [...document.querySelectorAll('#view .sitesmain .site[data-card]')].filter(c => { const d = c.querySelector('.cdet'), pk = c.querySelector(':scope > input[aria-label^="Pick "]');
  return d && pk && !pk.checked && d.querySelector('.fitslot') && d.querySelectorAll('input[data-part]:checked').length >= 3; }).map(c => c.dataset.card));
// Each look after a tap or a redraw, judged against the look before it.
async function judge(p, bad, what, before, after, tapped) {
  for (const [ms, tag] of after) { if (ms) await p.waitForTimeout(ms); const a = await lines(p), m = moved(before, a);
    if (!m.n) { bad.push(`${what}: no line of the panel left to compare ${tag}`); return false; }
    if (tapped) { const t = before.lines.find(x => x.k === tapped), u = a && a.lines.find(x => x.k === tapped); if (t && u && Math.abs(u.top - t.top) > 2) m.out.unshift(`the part tapped "${tapped.replace(/#1$/, '')}" ${Math.round(u.top - t.top)} px`); }
    if (m.out.length) { bad.push(`${what}, ${tag}: ${[...new Set(m.out)].slice(0, 4).join(', ')} (panel at ${Math.round(before.st)} of ${Math.round(before.st + before.room)} px before, ${Math.round(a ? a.st : 0)} after)`); return false; } }
  return true; }

async function walk(browser, url, sizes = SIZES.map(s => s[0]), parts = [1, 2, 3, 4, 5, 6, 7]) {
  const bad = [], read = { tested: {}, over: [] }; let errs = [];
  for (const [size, vp] of SIZES.filter(s => sizes.includes(s[0]))) { const A = await app(browser, url, vp), p = A.p, did = read.tested[size] = [];
    const over = why => read.over.push(`${size}: ${why}`);
    try {
      const n = await p.evaluate(() => window.__kairouteGrpT.trip.days.length); let day = -1, id = null, others = [];
      for (let i = 0; i < n && !id; i++) { await show(p, 'sites', i); await p.waitForTimeout(700); const c = await cands(p); if (c.length) { day = i; id = c[0]; others = c.slice(1); } }
      if (!id) { over('no card on Choose sights has parts to tick and a Pick box not ticked'); continue; }
      await p.waitForTimeout(2000); // (the cards' own answers come in first)
      const where = `${size}, day ${day + 1}, ${id}`;
      // 7 AGAIN: first, on its own (the other parts open a card again after its panel is put away)
      if (parts.includes(7)) { const ids = await p.evaluate(() => [...document.querySelectorAll('#view .sitesmain .site[data-card]')].filter(c => c.querySelector('.cdet')).map(c => c.dataset.card).slice(0, 2));
        const nmOf = id => p.evaluate(sel => ((document.querySelector(sel + ' .name') || {}).textContent || ''), cardSel(id));
        const shown = async id => { const s = await p.evaluate(() => { const sh = document.getElementById('cardSheet'); return sh ? { nm: sh.getAttribute('aria-label') || '', n: sh.querySelectorAll(':scope > .cdet > *').length } : null; }); return !!s && s.nm === (await nmOf(id)) && s.n > 0; };
        if (ids.length < 2) over(`${where}: fewer than 2 cards with details on the day`);
        else { const [x, y] = ids;
          if (!(await openIt(p, x)) || !(await shown(x))) over(`${where}: the first card's panel (${x}) did not open`);
          else { for (const [how, put] of [['its Close', () => closeIt(p)], ['a tap on the card again', async () => { await tapAt(p, cardSel(x) + ' .name', true); await p.waitForTimeout(600); }], ['another card opened', () => openIt(p, y)]]) {
              await put(); await tapAt(p, cardSel(x) + ' .name', true); await p.waitForTimeout(700);
              if (!(await shown(x))) bad.push(`7 AGAIN, ${size}, day ${day + 1}, ${x}: its panel put away by ${how}, the card tapped again shows nothing`); }
            did.push(7); }
          if (await lines(p)) await closeIt(p); } }
      if (!parts.some(k => k < 7)) continue;
      if (!(await openIt(p, id))) { over(`${where}: its panel did not open`); continue; }
      let L = await lines(p);
      for (let k = 0; k < 4 && L && L.room < 60; k++) { await words(p, id, { kind: 'add', t: FILL }); await closeIt(p); await openIt(p, id); L = await lines(p); }
      if (!L || L.room < 60) { over(`${where}: its panel has ${L ? Math.round(L.room) : 0} px to scroll, with its words made longer`); continue; }
      L.sum = await p.evaluate(id => { const T = window.__kairouteGrpT, s = T.allSites(T.cityFor(T.day())).find(x => x.id === id); return s ? s.summary : ''; }, id); // (its words as the later parts start)
      // 1 REDRAW
      if (parts.includes(1)) { await scrollSheet(p, 'half'); const b = await lines(p); await redraw(p);
        const a0 = await p.evaluate(() => new Promise(r => requestAnimationFrame(() => r(true)))); if (a0) { if (await judge(p, bad, `1 REDRAW, ${where}`, b, [[0, 'at once'], [750, '0.75 s later']])) {} did.push(1); } }
      // 2 TICK: the lowest part wholly in view, off then on
      if (parts.includes(2)) { await scrollSheet(p, 'end'); let ok = true;
        for (const k of [0, 1]) { const b = await lines(p), lab = await p.evaluate(() => { const sh = document.getElementById('cardSheet'), r = sh.getBoundingClientRect(), hd = sh.querySelector('.cshead'), t0 = hd.getBoundingClientRect().bottom;
            const ls = [...sh.querySelectorAll('.cdet label.partchk')].filter(l => { const b = l.getBoundingClientRect(); return b.top >= t0 && b.bottom <= r.bottom - 4; }); const l = ls[ls.length - 1]; if (!l) return null;
            document.querySelectorAll('[data-skc]').forEach(x => x.removeAttribute('data-skc')); l.setAttribute('data-skc', '1'); return (l.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60); });
          if (!lab) { over(`${where}: no part wholly in view in its panel at its end`); ok = false; break; }
          const n0 = b.lines.filter(x => x.k.startsWith(lab + '#')).length, key = lab + '#' + Math.max(1, n0);
          const t = await tapAt(p, '#cardSheet label.partchk[data-skc="1"]'); if (!t || t.covered) { over(`${where}: the part "${lab}" could not be tapped`); ok = false; break; }
          await judge(p, bad, `2 TICK, ${where}, "${lab}" ticked ${k ? 'on again' : 'off'}`, b, [[150, '0.15 s after the tap'], [1350, '1.5 s after the tap']], key); }
        if (ok) did.push(2); }
      // 3 ABOVE: longer with the panel at its end; short with it 6 px from its top
      if (parts.includes(3)) { await scrollSheet(p, 'end'); let b = await lines(p);
        if (await words(p, id, { kind: 'add', t: MORE })) { await p.waitForTimeout(100); await judge(p, bad, `3 ABOVE, ${where}, its words made longer`, b, [[0, 'at once'], [600, '0.6 s later']]);
          await p.evaluate(() => { const sh = document.getElementById('cardSheet'), sum = sh.querySelector('.cdet > .sum'), hd = sh.querySelector('.cshead'); if (!sum || !hd) return;
            sh.scrollTop = Math.max(0, sh.scrollTop + sum.getBoundingClientRect().bottom - hd.getBoundingClientRect().bottom - 150); }); await p.waitForTimeout(300);
          b = await lines(p); await words(p, id, { kind: 'set', t: SHORT }); await p.waitForTimeout(100);
          await judge(p, bad, `3 ABOVE, ${where}, its words made short, the panel scrolled to 150 px above their end`, b, [[0, 'at once'], [600, '0.6 s later']]); did.push(3); }
        else over(`${where}: its words are not plain text`);
        await words(p, id, { kind: 'set', t: L.sum }); await p.waitForTimeout(300); }
      // 4 END: drawn fresh, at its end, the card's own Pick box tapped
      if (parts.includes(4)) { await closeIt(p); await openIt(p, id); await scrollSheet(p, 'end'); const b = await lines(p);
        const pk = await p.evaluate(sel => { const c = document.querySelector(sel); return !!(c && c.querySelector(':scope > input[aria-label^="Pick "]')); }, cardSel(id));
        const t = pk ? await tapAt(p, cardSel(id) + ' > input[aria-label^="Pick "]') : null;
        if (!t || t.covered) over(`${where}: the card's Pick box ${t && t.covered ? 'is under its panel' : 'is not there'}`);
        else { await judge(p, bad, `4 END, ${where}, the card's Pick box tapped`, b, [[150, '0.15 s after the tap'], [1350, '1.5 s after the tap']]); did.push(4); } }
      // 5 OTHER: another card opens at its top, as tall as it is; the first one again at its top
      if (parts.includes(5)) { await closeIt(p); const other = await p.evaluate(([id, sel]) => { const c = [...document.querySelectorAll('#view .sitesmain .site[data-card]')].find(c => c.dataset.card !== id && c.querySelector('.cdet')); return c ? c.dataset.card : null; }, [id, cardSel(id)]);
        if (!other || !(await openIt(p, other))) over(`${where}: no other card's panel opened`);
        else { const o = await lines(p); if (o.st > 0 || o.inlineH) bad.push(`5 OTHER, ${where}: another card's panel (${other}) opened ${Math.round(o.st)} px down${o.inlineH ? ', kept at ' + o.inlineH + ' tall' : ''}`);
          await closeIt(p); await openIt(p, id); const f = await lines(p); if (!f || f.st > 0 || f.inlineH) bad.push(`5 OTHER, ${where}: the first card's panel, opened again, opened ${f ? Math.round(f.st) : '?'} px down${f && f.inlineH ? ', kept at ' + f.inlineH + ' tall' : ''}`); did.push(5); } }
      // 6 SHORT: a panel with nothing to scroll, its card's Pick box tapped
      if (parts.includes(6)) { await closeIt(p); let done = false;
        for (const o of (await cands(p)).filter(x => x !== id).slice(0, 6)) {
          if (!(await openIt(p, o))) continue; let s = await lines(p);
          if (s.room > 0) { await words(p, o, { kind: 'set', t: SHORT }); await closeIt(p); await openIt(p, o); s = await lines(p); }
          if (!s || s.room > 0) { await closeIt(p); continue; }
          const t = await tapAt(p, cardSel(o) + ' > input[aria-label^="Pick "]'); if (!t || t.covered) { await closeIt(p); continue; }
          await judge(p, bad, `6 SHORT, ${size}, day ${day + 1}, ${o}, the card's Pick box tapped`, s, [[150, '0.15 s after the tap'], [1350, '1.5 s after the tap']]);
          const b2 = await lines(p), grew = await p.evaluate(o => { const sh = document.getElementById('cardSheet'), ins = sh ? [...sh.querySelectorAll('input[data-part]')] : [];
            const T = window.__kairouteGrpT, st = T.allSites(T.cityFor(T.day())).find(x => x.id === o), k = ins.length ? +ins[ins.length - 1].dataset.part.split(':')[1] : -1, pt = st && st.parts && st.parts[k];
            if (!pt || typeof pt.name !== 'string') return null; const h0 = sh.scrollHeight; pt.name += ' (test words: ' + 'a longer name from a fuller guide, '.repeat(14) + 'the end)'; T.render();
            const n2 = document.getElementById('cardSheet'); return n2 ? n2.scrollHeight - h0 : null; }, o);
          if (grew == null || grew < 20) over(`${size}, day ${day + 1}, ${o}: its last part's name made longer grew its panel by ${grew == null ? 'nothing' : Math.round(grew) + ' px'}`);
          else { await p.waitForTimeout(100); await judge(p, bad, `6 SHORT, ${size}, day ${day + 1}, ${o}, a line below the ones in view made ${Math.round(grew)} px longer`, b2, [[0, 'at once'], [600, '0.6 s later']]); did.push(6); }
          done = true; break; }
        if (!done) over(`${where}: no other card with a Pick box not ticked has a panel with nothing to scroll, or its Pick box can be tapped`); }
    } finally { errs = errs.concat(A.errs); await A.ctx.close(); } }
  return { bad, errs, read };
}

(async () => {
  const html = fs.readFileSync(FILE, 'utf8'), browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE));
  const r = await walk(browser, srv.base + path.basename(FILE)); srv.close();
  const NAMES = { 1: '1 REDRAW: each line in view in the open panel stays where it was through a redraw', 2: '2 TICK: a part ticked off and on in the open panel, scrolled to its end, stays under the finger',
    3: '3 ABOVE: the lines in view stay when what the panel holds above them grows or shrinks', 4: '4 END: the lines in view stay when what the panel holds at its end goes (the card picked)',
    5: '5 OTHER: another card\'s panel, and the same card\'s opened again, open at their own top', 6: '6 SHORT: a panel with nothing to scroll keeps its lines where they were when its card is picked',
    7: '7 AGAIN: a card whose panel was put away (Close, the card tapped again, another card opened) shows it again when tapped' };
  const at = k => Object.keys(r.read.tested).filter(s => r.read.tested[s].includes(k));
  for (const k of [1, 2, 3, 4, 5, 6, 7]) { const s = at(k), mine = r.bad.filter(b => b.startsWith(k + ' '));
    check(`${NAMES[k]} (tested on: ${s.join(', ') || 'none'})`, s.includes('phone') && s.length >= 2 && !mine.length, mine.slice(0, 3).join(' || ') || `NOT TESTED: only on ${s.join(', ') || 'no size'} (${r.read.over.join('; ') || 'nothing named'})`); }
  if (r.read.over.length) console.log('Passed over: ' + r.read.over.join('; '));
  check('No errors in the app', !r.errs.length, r.errs.slice(0, 2).join(' | '));
  // Its own proofs: copies of the built app, one planted bug each, walked through the parts that read it, at the first size where they ran.
  if (!process.env.NO_PROOF) {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-keep-'));
    const PLANTS = [
      ['the panel drawn again at its top (as before E227)', '  if (sheet) { sheet(); requestAnimationFrame(() => sheet(true)); }', '  if (false) { sheet(); requestAnimationFrame(() => sheet(true)); }', /^(1 REDRAW|2 TICK)/, [1, 2]],
      ['the panel\'s scroll put back but not the line in view', 'const o = key ? [...nw.querySelectorAll(tag)].filter(x => holdKeyOf(x) === key)[nth] : null; if (!o) return;', 'const o = null; if (!o) return;', /^3 ABOVE/, [3]],
      ['no room at the end of the panel\'s list', 'if (want > most) nw.style.paddingBottom', 'if (false) nw.style.paddingBottom', /^4 END/, [4]],
      ['no room at the top of the panel\'s list', 'if (want < 0) { det.style.marginTop = -want + "px"; nw.scrollTop = 0; }', 'if (false) { det.style.marginTop = -want + "px"; nw.scrollTop = 0; }', /^3 ABOVE, .*made short/, [3]],
      ['the panel\'s height not kept', 'mine = nw; nw.style.height = h + "px";', 'mine = nw;', /^6 SHORT/, [6]],
      ['the panel\'s lines let stretch to fill its kept height', 'gap: 8px; align-content: start; }', 'gap: 8px; }', /^6 SHORT/, [6]],
      ['the panel put away with the card\'s details in it (as before E228)', '{ d.style.marginTop = ""; c0.appendChild(d); }', '{}', /^7 AGAIN/, [7]],
    ];
    for (const [what, from, to, want, only] of PLANTS) { const n = html.split(from).length - 1;
      if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle is found ${n} times in the built app, not once`); continue; }
      const size = SIZES.map(s => s[0]).find(s => only.every(k => (r.read.tested[s] || []).includes(k)));
      if (!size) { check(`proof: the planted bug "${what}" is caught`, false, 'NOT TESTED: the parts that read it ran at no size'); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html');
      const q = await walk(browser, s2.base + 'index.html', [size], only); s2.close();
      check(`proof: the planted bug "${what}" is caught (${size})`, q.bad.some(b => want.test(b)), `the check did not see it (${q.bad[0] || 'nothing found'}${q.read.over.length ? '; passed over: ' + q.read.over.join('; ') : ''}): it is blind`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close();
  const f = res.filter(x => !x).length; console.log(`\nSheet-keep check: ${res.length - f} passed, ${f} failed`); process.exit(f ? 1 : 0);
})();
