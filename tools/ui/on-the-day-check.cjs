// The day itself (R-03, R-25; Dec 27 2026, E165 and E166). Every other screen check reads a trip before it starts, so
// what the app shows only on the day was never read: the "Leave in" countdown, the ship's clock question, the live
// controls. Two faults lived there for weeks: on a phone the ship's clock question was laid over the lower half of the
// Day plan and its buttons on every port day until answered (E165), and the app's own safety guard read only "LEAVE BY",
// so on the day itself it told every traveler "These times don't all agree" at the top of every ship, train or flight
// day (E166). Its first run on every saved test trip found one more, before the trip too: on the Juneau port day, whose
// lunch is next door to the ship, the guard read the walk to lunch as the way back and warned (E169, R-48).
// Drives the built Beta 2 app over every ship, train and flight day of the example trip and of every saved test trip
// with one, with the phone's clock set inside that day at four moments: just after the first stop is reached, the middle
// of the day, 20 minutes before the plan's own leave-by and 10 minutes after it (running late). At each moment:
//   1. the app's own guard ran for that day and is quiet (no "These times don't all agree"), as the times agree;
//   2. the countdown shows the time to leave ("Leave in 4h 47m", "Leave in 20 min", "Leave" over "Go now");
//   3. the day's screen passes every ship, train and flight rule (the app's own screen rules), read against the plan's own leave-by;
//   4. the ship's clock question shows only on a port or boarding day, and (example trip) an answer to it is saved on its
//      own port day, never on the next day the traveler opened;
//   5. nothing the app lays over the screen covers a button of the Day plan: top to bottom, every button, link and field
//      whose middle is in view is what a finger there meets (the browser's own hit test), unless it has only slid under
//      the pinned band at the top or the bar at the bottom.
// Then, on the middle of each day, a stop's leave time is made later than the plan's own leave-by on screen only (as a
// wrong plan would look): the guard must warn and name the LEAVE BY time, on the day too.
// And on the middle of each trip's first such day, every other screen the traveler can open (Trip, Choose sights, Guide,
// Journal, Settings, Tour) is read top to bottom, with the back-to-the-ship countdown bar pinned at the top as it is on
// the day (R-32; Dec 27 2026, E174: the bar's own rule moved every tab bar under it, so on a phone the bottom tab bar
// stretched from the bar to the foot of the screen over the Trip, Guide, Journal and Choose sights screens, blank and
// every tap a tab; an upright tablet's bar went to the top of the page; and the pinned day strip and countdown chip
// slid under the bar. Every screen check before read the trip before it starts, where the bar never shows):
//   6. nothing covers a button (the cover test of 5); the tab bar is a bar, along the bottom edge or a rail on the left
//      edge, never wider or taller than one; and nothing pinned lies under the countdown bar.
// The other screens are also read at the sizes the day itself is not read at (upright tablet, phone held sideways),
// on the example trip.
// It proves itself every run on a copy of the built app with one planted bug at a time: the guard blind to the
// countdown, the ship's clock question laid over the plan, the countdown never filled in, the guard not reading the
// day's rows against the plan's own leave-by, the ship's clock question following the traveler to a day with no ship
// (E167: once asked on a port day it showed on every day opened after it, and an answer there was saved on that day),
// the free time row's leave time taken from wherever the countdown counts from on the day (E168), and on the other
// screens (E174): the countdown bar's rule moving every tab bar under it (a phone's bottom bar stretched over the screen),
// the pinned day strip under the countdown bar, and a tablet's side rail under it. Each must be caught by its own rule.
// Usage: node tools/ui/on-the-day-check.cjs [beta2-site/index.html]   SIZES=phone,tablet   TRIPS=sample,fixed (default:
//   the example trip and every saved test trip with a ship, train or flight day) | comma list. NO_PROOF=1 skips the proofs.
// Exit 1 on any failure, or when no day was read. No internet, no AI.
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
const R = require('../beta2/screen-rules.cjs');
const FILE = path.resolve(process.argv[2] || 'beta2-site/index.html');
const SIZES = { phone: { width: 412, height: 915, isMobile: true, hasTouch: true }, tablet: { width: 1280, height: 800, hasTouch: true }, upright: { width: 800, height: 1280, hasTouch: true }, sideways: { width: 915, height: 412, isMobile: true, hasTouch: true } };
const PICK = (process.env.SIZES || 'phone,tablet').split(','), SCREEN_SIZES = (process.env.SCREEN_SIZES || 'upright,sideways').split(',').filter(Boolean);
const CORPUS = path.join(__dirname, '..', 'beta2', 'corpus');
const FIXED = /^(port|embark|departure)$/;
const corpusAll = () => fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, ''));
const hasFixed = n => { try { return (JSON.parse(fs.readFileSync(path.join(CORPUS, n + '.json'), 'utf8')).days || []).some(d => FIXED.test(d.type)); } catch (e) { return false; } };
const TRIPS = (process.env.TRIPS || 'sample,fixed').split(',').flatMap(t => t === 'fixed' ? corpusAll().filter(hasFixed) : [t]).filter((t, i, a) => a.indexOf(t) === i && (t === 'sample' || corpusAll().includes(t)));
const hm = m => m == null ? null : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const clockOf = m => { m = Math.round(m); const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
// A saved test trip as the app keeps it (as the steady-screens check loads every saved trip): every field of each day as
// saved (its pier, airport or station, its hotel, its picks), clock times where the test trips keep minutes.
function corpusTrip(name) { const c = JSON.parse(fs.readFileSync(path.join(CORPUS, name + '.json'), 'utf8'));
  const days = c.days.map(d => { const x = Object.assign({}, d); delete x.i; delete x.sites; delete x.wx; delete x.missing; delete x.order;
    for (const k of ['portArrive', 'allAboard', 'boardAt']) if (typeof x[k] === 'number') x[k] = String(Math.floor(x[k] / 60)).padStart(2, '0') + ':' + String(x[k] % 60).padStart(2, '0'); else if (x[k] == null) delete x[k];
    // The test trip's pier, airport or station, as the traveler gives it in the app: a pier they named, a gate they named.
    const kind = /^(port|embark)$/.test(x.type) ? 'cruise' : ({ flight: 'airport', train: 'station', ship: 'cruise', ferry: 'cruise' })[x.mode];
    if (x.point && Number.isFinite(x.point.lat) && Number.isFinite(x.point.lng) && !x.point.unknown) { const at = { name: x.point.name, lat: x.point.lat, lng: x.point.lng };
      if (kind === 'cruise') x.pier = at; else if (kind === 'airport' || kind === 'station') x.gate = Object.assign(at, { kind }); }
    delete x.point;
    x.cityKey = d.city; x.destination = d.city && c.cities[d.city] ? c.cities[d.city].name : d.typed || d.destination || ''; return x; });
  return { trip: JSON.stringify({ id: 'day-' + name, name: c.name || name, style: c.style || 'mix', active: 0, days, lodging: {}, journal: {}, prefs: c.prefs || {}, legModes: c.legModes || {} }), cities: JSON.stringify(c.cities) }; }
// Runs in the page before the app, once per test: the trip as saved, and no first-time tips.
const SEED = seed => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  if (seed) { ls.setItem('b2:wayside.trip2', seed.trip); ls.setItem('b2:wayside.cities', seed.cities); }
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const res = []; let moments = 0, screensRead = 0;
const check = (name, ok, why) => { res.push({ name, ok }); if (!ok || process.env.VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };

// In the page: what the screen shows at this moment (the guard's last reading, the countdown, the text).
const READ = () => { const g = window.__kairouteGuard || {}, lbl = document.getElementById('cdLbl'), big = document.getElementById('cdBig');
  return { gDay: g.day, found: g.found || null, info: g.info || null, note: (document.querySelector('.guardnote') || {}).innerText || '',
    lbl: lbl ? lbl.textContent.trim() : null, big: big ? big.textContent.trim() : null, text: (document.getElementById('view') || {}).innerText || '',
    ship: ((document.querySelector('.shipsheet h2') || {}).textContent || '').trim() }; };
// In the page: every button, link and field of the Day plan whose middle is in the open part of the screen (below
// everything pinned at the top, above the bar at the bottom) and that a finger there would not meet. What has slid under
// the pinned band at the top or the bar at the bottom is not counted, nor what has scrolled out of its own pane (the
// tablet's two panes scroll on their own, and the frame around them reaches 16 px below them: Dec 27, gate run
// 52131288932, a tablet's button whose middle had slid below its pane's edge was read as under that frame, though
// nothing lay over it); anything else laid over the plan is.
const COVERED = bare => {
  const H = innerHeight, W = innerWidth, out = [];
  const OUT_OF_PANE = (el, x, y) => { for (let a = el.parentElement; a && a !== document.body && a !== document.documentElement; a = a.parentElement) {
    const c = getComputedStyle(a); if (!/auto|scroll|hidden|clip/.test(c.overflowX + ' ' + c.overflowY)) continue;
    const r = a.getBoundingClientRect(); if (x < r.left || x >= r.right || y < r.top || y >= r.bottom) return true; } return false; };
  const pinned = [...document.querySelectorAll('body *')].filter(e => { const c = getComputedStyle(e); if (c.position !== 'fixed' && c.position !== 'sticky') return false; if (c.visibility === 'hidden' || c.display === 'none' || c.pointerEvents === 'none') return false; const r = e.getBoundingClientRect(); return r.height > 0 && r.width > 0 && r.bottom > 0 && r.top < H; });
  let top = Math.max(0, ...pinned.map(e => e.getBoundingClientRect()).filter(r => r.bottom <= H * 0.4).map(r => r.bottom));
  // A bar that sticks right below the pinned band is part of it (R-32: bars that stick sit below the band): on a phone held
  // sideways, on the day, the countdown bar, the day strip, the countdown and Choose sights' bar reach past 40% of the screen.
  for (const r of pinned.map(e => e.getBoundingClientRect()).filter(r => r.width >= W * 0.5 && r.height <= H * 0.25).sort((a, b) => a.top - b.top)) if (r.top >= top - 8 && r.top <= top + 8 && r.bottom > top) top = r.bottom;
  const bottom = Math.min(H, ...pinned.map(e => e.getBoundingClientRect()).filter(r => r.top >= H * 0.7).map(r => r.top));
  const name = e => (e.getAttribute('aria-label') || e.innerText || e.value || e.getAttribute('data-act') || e.tagName).trim().replace(/\s+/g, ' ').slice(0, 40);
  const who = e => { let p = e; for (let x = e; x && x !== document.body; x = x.parentElement) { const c = getComputedStyle(x); if (c.position === 'fixed' || c.position === 'sticky') { p = x; break; } }
    return `${p.tagName.toLowerCase()}${typeof p.className === 'string' && p.className.trim() ? '.' + p.className.trim().split(/\s+/).slice(0, 2).join('.') : ''}`; };
  for (const el of document.querySelectorAll('#view button, #view a[href], #view [data-act], #view summary, #view input, #view select')) {
    const r = el.getBoundingClientRect(); if (r.width < 4 || r.height < 4) continue; const s = getComputedStyle(el); if (s.visibility === 'hidden' || s.display === 'none') continue;
    const x = r.left + Math.min(r.width / 2, 20), y = r.top + r.height / 2; if (y <= top + 2 || y >= bottom - 2 || x < 2 || x > W - 2) continue;
    if (el.closest('details:not([open]) > :not(summary)')) continue;
    if (!bare && OUT_OF_PANE(el, x, y)) continue; // scrolled out of its own pane: under nothing (bare: the kept proof's own case)
    const hit = document.elementFromPoint(x, y); if (!hit || hit === el || el.contains(hit)) continue;
    if (hit === document.documentElement || hit === document.body) continue; // clipped at the edge of the pinned area, under nothing
    const a = hit.closest('button, a[href], [data-act], summary, label'); if (a && (a.contains(el) || a === el)) continue;
    out.push(`"${name(el)}" at y ${Math.round(y)} is under ${who(hit)} ("${name(hit)}")`); }
  return out; };
const SCROLL = f => { const se = document.scrollingElement; window.scrollTo(0, Math.round((se.scrollHeight - innerHeight) * f)); window.dispatchEvent(new Event('scroll')); return se.scrollHeight > innerHeight + 40; };
// In the page: the tab bar is a bar (along the bottom edge, the full width and no taller than a bar; or a rail on the left
// edge reaching the foot of the screen, no wider than a rail), and nothing pinned (fixed, or sticky and stuck; shown, not in
// a closed section) lies under the countdown bar. Returns what is wrong, and whether the countdown bar shows.
const BARS = () => { const H = innerHeight, W = innerWidth, out = [], f = Math.round, box = e => e.getBoundingClientRect();
  const shown = e => { if (!e || e.hidden) return false; const c = getComputedStyle(e), r = box(e); return c.display !== 'none' && c.visibility !== 'hidden' && r.width > 0 && r.height > 0 && !e.closest('details:not([open]) > :not(summary)'); };
  const what = e => e.id ? '#' + e.id : e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className.trim() ? '.' + e.className.trim().split(/\s+/).slice(0, 2).join('.') : '');
  // Stuck: held at its own top edge, away from where the page itself would put it. A sticky thing that only passes that
  // edge as the page scrolls is not stuck: it goes under the bar as everything else does (Dec 27: a short Guide page
  // scrolled 39 px put the header's top at 1 px, its own place).
  const stuck = (e, r, c) => { if (!(Math.abs(r.top - parseFloat(c.top)) < 2)) return false;
    const p0 = e.style.getPropertyValue('position'), pr = e.style.getPropertyPriority('position'); e.style.setProperty('position', 'static', 'important');
    const t0 = box(e).top; if (p0) e.style.setProperty('position', p0, pr); else e.style.removeProperty('position'); return Math.abs(t0 - r.top) >= 1; };
  const tabs = document.querySelector('header.top .tabs'), cd = document.getElementById('alarmBar'), on = shown(cd);
  if (shown(tabs) && getComputedStyle(tabs).position === 'fixed') { const r = box(tabs);
    const bottomBar = r.bottom >= H - 1 && r.left <= 1 && r.right >= W - 1 && r.height <= Math.max(100, H * 0.15), rail = r.left <= 1 && r.bottom >= H - 1 && r.width <= Math.max(100, W * 0.15);
    if (!bottomBar && !rail) out.push(`the tab bar is no bar: it reaches ${f(r.left)}-${f(r.right)} across and ${f(r.top)}-${f(r.bottom)} down a ${W} x ${H} screen`); }
  if (on) { const b = box(cd);
    for (const e of document.querySelectorAll('body *')) { if (e === cd || cd.contains(e) || !shown(e)) continue; const c = getComputedStyle(e); if (c.position !== 'fixed' && c.position !== 'sticky') continue;
      const r = box(e); if (c.position === 'sticky' && !stuck(e, r, c)) continue; /* a sticky thing not stuck scrolls with the page */ if (r.top < b.bottom - 1 && r.bottom > b.top + 1 && r.left < b.right - 1 && r.right > b.left + 1) out.push(`${what(e)} (${f(r.top)}-${f(r.bottom)} down) lies under the countdown bar (${f(b.top)}-${f(b.bottom)})`); } }
  return { out, on }; };
// The day's other screens (6), opened at minute m of day d.
const OTHER = ['trip', 'sites', 'guide', 'journal', 'settings', 'tour'];
async function screens(p, d) { const bad = []; let on = 0;
  for (const v of OTHER) {
    await p.evaluate(([i, v]) => { window.__kairouteGo('day', i); window.__kairouteGo(v); window.scrollTo(0, 0); }, [d.i, v]); await settle(p);
    const cov = new Set(), bars = new Set(); let seen = false;
    for (const f of [0, .25, .5, .75, 1]) { const can = await p.evaluate(SCROLL, f); await p.waitForTimeout(120);
      (await p.evaluate(COVERED)).forEach(x => cov.add(x)); const b = await p.evaluate(BARS); b.out.forEach(x => bars.add(x)); seen = seen || b.on; if (!can) break; }
    await p.evaluate(() => window.scrollTo(0, 0)); if (seen) on++;
    if (bars.size) bad.push(`screens: ${v}: ${[...bars].slice(0, 2).join('; ')}${bars.size > 2 ? ` (+${bars.size - 2} more)` : ''}`);
    if (cov.size) bad.push(`screens: ${v}: covered: ${[...cov].slice(0, 2).join('; ')}${cov.size > 2 ? ` (+${cov.size - 2} more)` : ''}`); }
  await p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); window.scrollTo(0, 0); }, d.i); await settle(p);
  if (!on) bad.push('screens: NOT TESTED: the countdown bar showed on none of the other screens');
  return { bad, on }; }

async function openTrip(ctx, url, tripName) {
  await ctx.addInitScript(SEED, tripName === 'sample' ? null : corpusTrip(tripName));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  await p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); // before every test trip: the plan's own times
  await p.goto(url); await p.waitForTimeout(2500);
  if (tripName === 'sample') { const s = p.locator('[data-act="loadsample"]').first(); if (await s.isVisible().catch(() => false)) await s.click(); await p.waitForTimeout(4000); }
  for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
  return { p, errs };
}
const settle = async p => { for (let w = 0; w < 80 && await p.evaluate(() => window.__kairouteFitPending && window.__kairouteFitPending()); w++) await p.waitForTimeout(100); await p.waitForTimeout(300); };
// The ship, train and flight days with stops, and their own times before the trip: when the first stop is reached, the
// plan's own leave-by, and where the day's clock stands at noon UTC on its date (its offset from UTC).
async function fixedDays(p) {
  const days = await p.evaluate(() => window.__kairouteDays()); const out = [];
  for (const d of days) { if (!/^(port|embark|departure)$/.test(d.type || '')) continue;
    const r = await p.evaluate(i => { const L = window.__kairouteLiveTest, a = L.alarm(i), pl = L.plan(i); return a && pl ? { leaveBy: a.leaveBy, nothing: a.leaveBy === a.backBy, stops: (pl.stops || []).map(s => s.t) } : null; }, d.i);
    if (!r || !Number.isFinite(r.leaveBy) || !r.stops.length || r.nothing) continue;
    out.push(Object.assign({}, d, r)); }
  return out; }
async function at(p, d, m) { // set the phone's clock to minute m of the day's own clock, on its date
  const noon = Date.parse(d.date + 'T12:00:00Z'); await p.clock.setFixedTime(new Date(noon));
  const now0 = await p.evaluate(i => { window.__kairouteGo('day', i); const a = window.__kairouteLiveTest.alarm(i); return a ? a.now : null; }, d.i);
  if (!Number.isFinite(now0)) return false;
  await p.clock.setFixedTime(new Date(noon + (m - now0) * 60e3));
  await p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); window.scrollTo(0, 0); }, d.i); await settle(p); return true; }
// Everything read at one moment; returns the failures (empty when the moment passes).
async function look(p, d, m) {
  const s = await p.evaluate(READ), bad = [];
  if (s.gDay !== d.i) bad.push(`guard: the app's own guard did not run for this day (it last read day ${s.gDay == null ? 'none' : s.gDay + 1})`);
  else if (s.note || (s.found || []).some(f => f.sev === 'S1')) bad.push(`guard: says "${(s.note || '').replace(/\s+/g, ' ').slice(0, 160)}" (${(s.found || []).filter(f => f.sev === 'S1').map(f => f.rule).join(', ')})`);
  if (!(/^Leave( in)?$/i.test(s.lbl || '') && /^(?:\d+h \d\dm|\d+ min|Go now)$/.test(s.big || ''))) bad.push(`countdown: shows "${s.lbl} ${s.big}", not the time to leave`);
  if (s.ship && !/^(port|embark)$/.test(d.type)) bad.push(`ship's clock: the question "${s.ship}" shows on a ${d.type} day, which has no ship`);
  const own = s.info && Number.isFinite(s.info.leaveBy) ? s.info.leaveBy : d.leaveBy;
  const f1 = R.rules(s.text, { type: d.type, date: d.date, leaveBy: own }).filter(f => f.sev === 'S1');
  if (f1.length) bad.push(`rules: ${f1.map(f => f.rule + ': ' + f.msg).slice(0, 2).join(' | ')}`);
  const cov = new Set(); for (const f of [0, .2, .4, .6, .8, 1]) { const can = await p.evaluate(SCROLL, f); await p.waitForTimeout(120); (await p.evaluate(COVERED)).forEach(x => cov.add(x)); if (!can) break; }
  await p.evaluate(() => window.scrollTo(0, 0));
  if (cov.size) bad.push(`covered: ${[...cov].slice(0, 3).join('; ')}${cov.size > 3 ? ` (+${cov.size - 3} more)` : ''}`);
  return bad; }
// On screen only, a stop's leave time made 5 minutes later than the plan's own leave-by (the first numbered stop when
// there are two or more, so it is the leave-by rule that must see it, not the ride back): the guard must warn, naming it.
async function lateStop(p) {
  return p.evaluate(() => { const own = window.__kairouteGuard && window.__kairouteGuard.info && window.__kairouteGuard.info.leaveBy; if (!Number.isFinite(own)) return { why: 'the guard knows no leave-by for the day' };
    const rows = [...document.querySelectorAll('#view .tl')].filter(r => /^\d+$/.test(((r.querySelector('.dot') || {}).textContent || '').trim()) && r.querySelector('.tt.lv'));
    const row = rows.length > 1 ? rows[0] : rows[rows.length - 1]; if (!row) return { why: 'no numbered stop with a leave time on the page' };
    const m = own + 5, h = Math.floor(m / 60) % 24, late = `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`;
    row.querySelector('.tt.lv').textContent = late; // and the free time after it, if any: the stop is left when that ends
    for (let r = row.nextElementSibling; r && !/^\d+$/.test(((r.querySelector('.dot') || {}).textContent || '').trim()); r = r.nextElementSibling) if (r.matches('.tl.freetime') && r.querySelector('.tt')) r.querySelector('.tt').textContent = late;
    const r = window.__kairouteGuardCheck(), note = document.querySelector('.guardnote');
    return { warned: !!note, txt: note ? note.innerText.replace(/\s+/g, ' ') : '', rules: (r.found || []).map(f => f.rule) }; }); }

// The ship's clock answered on its own day (R-01: a time the traveler types is read as the day it was meant for). On a
// port day, with the question showing, the traveler opens the next day, then comes back: wherever the question shows,
// they answer that the ship's clock is an hour ahead. Only that port day's back-by moves (an hour earlier on the port's
// clock); the next day's stays. Dec 27 (E167): the question followed the traveler to the next day and was saved there.
async function shipAnswer(p, days) {
  const A = days.find(d => d.type === 'port'); if (!A) return null;
  if (!await at(p, A, A.stops[0] + 10)) return { why: 'the port day cannot be set as today' };
  const all = await p.evaluate(() => window.__kairouteDays().length), B = A.i + 1 < all ? A.i + 1 : null; if (B == null) return null;
  const asked = await p.evaluate(() => !!document.querySelector('.shipsheet [data-act="shiptype"]')); if (!asked) return { why: `no ship's clock question on ${A.dest}'s port day on the day` };
  const back = () => p.evaluate(([a, b]) => [window.__kairouteLiveTest.alarm(a), window.__kairouteLiveTest.alarm(b)].map(x => x ? x.backBy : null), [A.i, B]);
  const [a0, b0] = await back(), answer = async () => { if (!await p.evaluate(() => !!document.querySelector('.shipsheet [data-act="shiptype"]'))) return false;
    await p.click('.shipsheet [data-act="shiptype"]'); await p.waitForTimeout(150); const v = await p.inputValue('#shipTime'); const [h, m] = v.split(':').map(Number), t = (h * 60 + m + 60) % 1440;
    await p.fill('#shipTime', String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')); await p.click('.shipsheet [data-act="shipset"]'); await settle(p); return true; };
  await p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); }, B); await settle(p); const onB = await answer();
  await p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); }, A.i); await settle(p); if (!onB) await answer();
  const [a1, b1] = await back();
  return { tag: `${A.dest} day ${A.i + 1}, then day ${B + 1}`, ok: a1 === a0 - 60 && b1 === b0, said: `${onB ? 'the question showed on the next day and was answered there; ' : ''}the port day's back-by ${a0} -> ${a1} (should be ${a0 - 60}), the next day's ${b0} -> ${b1} (should stay)` }; }

// The countdown's panel on every screen it shows on (R-42): pressed from the panel, "Check the ship's clock" and "Running
// late? Re-plan from now" show their answer where the traveler looks: on the Day plan, the question or the re-plan's note
// in view and not under anything pinned, the panel closed. Each screen is read part way down, as a traveler reads it.
// Dec 27 (E175): from Guide, Choose sights or the Tour both showed nothing, and on a Day plan read further down the
// answer opened out of sight at its top; a re-plan that could not be made said nothing at all.
const PANEL_VIEWS = ['plan', 'guide', 'sites', 'tour'];
async function panel(p, d, m) { const bad = []; let pressed = 0;
  if (!await at(p, d, m)) return { bad: ['panel: NOT TESTED: the day cannot be set as today'], pressed };
  for (const v of PANEL_VIEWS) for (const [act, sel, said] of [['shipcheck', '.shipsheet', "Check the ship's clock"], ['livereplan', '#liveNote', 'Running late? Re-plan from now']]) {
    if (act === 'shipcheck' && !/^(port|embark)$/.test(d.type)) continue;
    await p.evaluate(([i, v]) => { window.__kairouteGo('day', i); window.__kairouteGo(v); }, [d.i, v]); await settle(p); await p.evaluate(SCROLL, .5); await p.waitForTimeout(150);
    const sum = p.locator('#cdCard > summary').first(); if (!(await sum.count()) || !(await sum.isVisible())) { bad.push(`panel: ${v}: no countdown to open`); continue; }
    const tapped = await sum.tap({ timeout: 8000 }).then(() => '', e => String(e.message).split('\n')[0].slice(0, 90)); if (tapped) { bad.push(`panel: ${v}: the countdown cannot be opened: ${tapped}`); continue; } await p.waitForTimeout(250);
    const btn = p.locator(`#cdCard [data-act="${act}"]`).first(); if (!(await btn.count()) || !(await btn.isVisible())) { bad.push(`panel: ${v}: ${said}: not in the countdown's panel`); continue; }
    // A finger reaches it, scrolling the panel if it must (E176: a menu taller than the room left snapped back to its top).
    const fail = await btn.tap({ timeout: 8000 }).then(() => '', e => String(e.message).split('\n')[0].slice(0, 90)); if (fail) { bad.push(`panel: ${v}: ${said}: cannot be pressed: ${fail}`); await p.keyboard.press('Escape').catch(() => {}); continue; }
    await settle(p); pressed++;
    const r = await p.evaluate(sel => { const e = document.querySelector(sel), cd = document.getElementById('cdCard'); if (!e) return 'nothing to see: it is not on the page';
      const b = e.getBoundingClientRect(); if (b.bottom <= 0 || b.top >= innerHeight) return `out of sight (${Math.round(b.top)}-${Math.round(b.bottom)} down a ${innerHeight} screen)`;
      const hit = document.elementFromPoint(b.left + Math.min(b.width / 2, 60), Math.max(0, b.top) + Math.min(b.height / 2, 20));
      if (!hit || !e.contains(hit)) return `under ${hit ? hit.tagName.toLowerCase() + (hit.id ? '#' + hit.id : typeof hit.className === 'string' && hit.className ? '.' + hit.className.split(' ')[0] : '') : 'nothing'} at its top`;
      return cd && cd.open ? 'the countdown\'s panel is still open over it' : ''; }, sel);
    if (r) bad.push(`panel: ${v}: ${said}: ${r}`);
    // Put back as before the press: the re-plan undone, the question put away.
    await p.evaluate(() => { const u = document.querySelector('#liveNote [data-act="liveundo"]'); if (u) u.click(); const l = document.querySelector('.shipsheet [data-act="shiplater"]'); if (l) l.click(); }); await settle(p); }
  return { bad, pressed }; }

async function runTrip(browser, url, size, tripName, opt = {}) {
  const vp = SIZES[size]; const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, deviceScaleFactor: 1, serviceWorkers: 'block' });
  const { p, errs } = await openTrip(ctx, url, tripName); const days = (await fixedDays(p)).filter(d => !opt.days || opt.days(d)); const found = [];
  for (const d of days) {
    const first = d.stops[0] + 10, late = d.leaveBy - 20, list = (opt.moments || ['first', 'middle', 'late', 'past']).map(k => [k, k === 'first' ? first : k === 'middle' ? Math.round((first + late) / 2) : k === 'late' ? late : d.leaveBy + 10])
      .filter(([k, m], j, a) => m < 1435 && m >= 0 && (k === 'first' || k === 'past' || (m > first && m < d.leaveBy)));
    for (const [k, m] of list) { if (opt.screensOnly) break;
      if (!await at(p, d, m)) { if (!opt.proof) check(`${size} ${tripName} day ${d.i + 1} ${d.dest}: the phone's clock can be set inside the day`, false, 'the app does not take the day as today at noon UTC'); continue; }
      moments++; const bad = await look(p, d, m), tag = `${size} ${tripName} day ${d.i + 1} ${d.dest} (${d.type}) at ${clockOf(m)} (${k})`;
      found.push(...bad.map(b => ({ tag, b })));
      if (!opt.proof) check(`${tag}: the guard is quiet, the countdown shows the time to leave, the rules pass, nothing covers the plan`, !bad.length, bad.join(' || '));
      if (k === 'middle' && !opt.skipLate) { const r = await lateStop(p), ok = r.warned && /LEAVE BY/.test(r.txt);
        found.push(...(ok ? [] : [{ tag, b: 'late stop: ' + (r.why || 'the guard did not warn: ' + (r.txt || r.rules.join(', ') || 'nothing')) }]));
        if (!opt.proof) check(`${tag}: a stop shown leaving after the plan's own leave-by makes the guard warn on the day`, ok, r.why || `it said "${r.txt || 'nothing'}" (${r.rules.join(', ')})`);
        await p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); }, d.i); await settle(p); } }
    if (d === days[0] && opt.screens !== false) { const mid = Math.round((first + late) / 2), m = mid > first && mid < d.leaveBy ? mid : first;
      const tag = `${size} ${tripName} day ${d.i + 1} ${d.dest} (${d.type}) at ${clockOf(m)}, every other screen`;
      if (!await at(p, d, m)) { found.push({ tag, b: 'screens: NOT TESTED: the day cannot be set as today' }); if (!opt.proof) check(`${tag}: nothing covers a button, the tab bar stays a bar, nothing lies under the countdown bar`, false, 'NOT TESTED: the app does not take the day as today'); }
      else { const r = await screens(p, d); screensRead++; found.push(...r.bad.map(b => ({ tag, b })));
        if (!opt.proof) check(`${tag}: nothing covers a button, the tab bar stays a bar, nothing lies under the countdown bar (${r.on} screens with the bar)`, !r.bad.length, r.bad.join(' || ')); } } }
  if (opt.ship !== false && !opt.screensOnly && (tripName === 'sample' || opt.proof)) { const r = await shipAnswer(p, days);
    if (r && (r.why || !r.ok)) found.push({ tag: `${size} ${tripName} ${r.tag || ''}`, b: `ship's clock answer: ${r.why || r.said}` });
    if (!opt.proof && r) check(`${size} ${tripName} ${r.tag || ''}: the ship's clock answer is saved on its own port day only`, !r.why && r.ok, r.why ? 'NOT TESTED: ' + r.why : r.said); }
  if (days.length && (opt.panel || (!opt.proof && !opt.screensOnly && tripName === 'sample'))) { const d = days[0], first = d.stops[0] + 10, late = d.leaveBy - 20, mid = Math.round((first + late) / 2), m = mid > first && mid < d.leaveBy ? mid : first;
    const tag = `${size} ${tripName} day ${d.i + 1} ${d.dest} (${d.type}) at ${clockOf(m)}, the countdown's panel`, r = await panel(p, d, m); found.push(...r.bad.map(b => ({ tag, b })));
    if (!opt.proof) check(`${tag}: Check the ship's clock and Running late? Re-plan from now show their answer in view, from every screen the countdown shows on (${r.pressed} presses)`, !r.bad.length && r.pressed > 0, r.pressed ? r.bad.join(' || ') : 'NOT TESTED: nothing was pressed'); }
  if (!opt.proof) check(`${size} ${tripName}: no errors in the app`, !errs.length, errs.slice(0, 2).join(' | '));
  await ctx.close(); return { days: opt.screensOnly ? 0 : days.length, found };
}

(async () => {
  const browser = await chromium.launch(); const dir = path.dirname(FILE), srv = await serve(dir, path.basename(FILE)); let daysRead = 0;
  for (const size of PICK) { if (!SIZES[size]) continue;
    for (const t of TRIPS) { const r = await runTrip(browser, srv.base + path.basename(FILE), size, t); daysRead += r.days; } }
  // The other screens at the sizes the day itself is not read at (6): the example trip's first ship day.
  for (const size of SCREEN_SIZES) if (SIZES[size] && !PICK.includes(size) && TRIPS.includes('sample')) await runTrip(browser, srv.base + path.basename(FILE), size, 'sample', { screensOnly: true, days: d => /port/.test(d.type) });
  // Its own reading, kept honest the other way (Dec 27, gate run 52131288932): on the tablet, a Day plan button scrolled
  // to sit just below its own pane's edge, inside the frame around the panes, is under nothing and is never read as
  // covered (a layer laid over the plan still is: the planted ship's clock question below). Both ways, every run: the
  // cover test without its pane test reads that button as covered (else the case is not made: NOT TESTED), with it not.
  if (!process.env.NO_PROOF) {
    const ctx = await browser.newContext({ viewport: { width: SIZES.tablet.width, height: SIZES.tablet.height }, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' });
    const { p } = await openTrip(ctx, srv.base + path.basename(FILE), 'sample');
    const i = (await p.evaluate(() => window.__kairouteDays())).findIndex(d => d.type === 'departure'); await p.evaluate(k => window.__kairouteGo('plan', k), i); await p.waitForTimeout(1500);
    const put = await p.evaluate(() => {
      const paneOf = e => { for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const c = getComputedStyle(a); if (/auto|scroll/.test(c.overflowY) && a.scrollHeight > a.clientHeight + 40) return a; } return null; };
      // A button the cover test reads (shown, not folded away in a closed section) lying below its pane's edge (only such a
      // one can be scrolled up to sit just below it), scrolled there, where a finger meets the frame around the panes and
      // not the button: the case itself. The first one that can be put there.
      let tried = 0;
      for (const el of document.querySelectorAll('#view button, #view [data-act]')) {
        const r0 = el.getBoundingClientRect(), st = getComputedStyle(el);
        if (r0.height <= 8 || r0.width < 4 || st.visibility === 'hidden' || st.display === 'none' || el.closest('details:not([open]) > :not(summary)')) continue;
        const pane = paneOf(el); if (!pane) continue; const pr = pane.getBoundingClientRect(); if (r0.top + r0.height / 2 < pr.bottom + 6) continue;
        const was = pane.scrollTop; pane.scrollTop += (r0.top + r0.height / 2) - (pr.bottom + 6); tried++;
        const r = el.getBoundingClientRect(), x = r.left + Math.min(r.width / 2, 20), y = r.top + r.height / 2, hit = document.elementFromPoint(x, y);
        if (y > pr.bottom && y < innerHeight - 2 && hit && hit !== el && !el.contains(hit))
          return { name: (el.getAttribute('aria-label') || el.innerText || el.value || el.getAttribute('data-act') || el.tagName).trim().replace(/\s+/g, ' ').slice(0, 40), y, edge: pr.bottom };
        pane.scrollTop = was; }
      return { tried }; });
    // The case is made only if the cover test without its pane test reads that button as covered, as it did in the gate.
    const is = c => c.startsWith(`"${put.name}"`), made = !!put.name && (await p.evaluate(COVERED, true)).some(is), cov = made ? await p.evaluate(COVERED) : [];
    check('proof kept: a button scrolled out of its own pane (tablet) is not read as covered', made && !cov.some(is),
      made ? `it was: ${cov.find(is)}` : `NOT TESTED: ${put.name ? `"${put.name}", put just below its pane's edge, is not read as covered even without the pane test` : `no button could be put just below its pane's edge (${put.tried} tried)`}`);
    await ctx.close(); }
  srv.close();
  check(`Ship, train and flight days read on the day itself (${daysRead} days, ${moments} moments)`, daysRead > 0 && moments > 0, 'NOT TESTED: no ship, train or flight day with stops was read');
  check(`Every other screen read on the day itself (${screensRead} trip and screen size pairs)`, screensRead > 0, 'NOT TESTED: no trip\'s other screens were read on the day');
  // Its own proofs: a copy of the built app with one planted bug at a time, on the example trip's days, phone size.
  if (!process.env.NO_PROOF) {
    const html = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'on-the-day-'));
    const PLANTS = [
      ['the guard reads only "LEAVE BY", blind to the countdown on the day', "li = all.findIndex((l, k) => (head < 0 || k < head) && (l === 'LEAVE IN' || l === 'LEAVE'));", 'li = -1;', /^guard:/],
      ['the ship\'s clock question laid over the Day plan on the phone', 'body > .shipsheet {', '.shipsheet:not(.plantop *) {', /^covered:/],
      ['the countdown never filled in on the day', 'if (el) el.textContent = big;', '', /^countdown:/],
      ['the guard not reading the day\'s rows against the plan\'s own leave-by', 'if (P.leaveIn != null && opt && Number.isFinite(opt.leaveBy)) P.leaveBy = opt.leaveBy;', '', /^late stop:/],
      ['the ship\'s clock question following the traveler to another day, and its answer saved there', 'if (shipChk && shipChk.of !== d) shipChk = null;', '', /^ship's clock/, d => /port|departure/.test(d.type)],
      ['the countdown bar\'s rule moving every tab bar under it: on a phone the bottom tab bar stretched over every screen but the Day plan (E174)', 'html.alarmon { --topbar: 40px; }', 'html.alarmon { --topbar: 40px; } html.alarmon.railnav header.top .tabs { top: 40px; }', /^screens: \w+: (the tab bar is no bar|covered)/, null, { screens: true }],
      ['the pinned day strip under the countdown bar (E174)', '.dayrow.pinned { position: fixed; z-index: 41; top: var(--topbar, 0px);', '.dayrow.pinned { position: fixed; z-index: 41; top: 0;', /^screens: \w+: #dayRow .*under the countdown bar/, null, { screens: true }],
      ['Choose sights\' bar sticking at the top edge, under the countdown bar', '.pickbar { position: sticky; top: var(--pinh, var(--toph, 0px));', '.pickbar { position: sticky; top: 0;', /^screens: sites: .*\bdiv\.pickbar\b.* under the countdown bar/, null, { screens: true }],
      ['the side rail of a tablet held sideways under the countdown bar (E174)', 'left: 0; top: var(--topbar, 0px); bottom: 0; width: calc(84px', 'left: 0; top: 0; bottom: 0; width: calc(84px', /^screens: \w+: .*under the countdown bar/, null, { screens: true, size: 'tablet' }],
      ['"Check the ship\'s clock" in the countdown\'s panel showing its question only on a Day plan, where it was (E175)', 'if (act === "shipcheck") { shipChk = { step: "ask", of: now }; shipShow(); return true; }', 'if (act === "shipcheck") { shipChk = { step: "ask", of: now }; shipMount(); return true; }', /^panel: \w+: Check the ship's clock: (nothing to see|out of sight)/, null, { panel: true }],
      ['"Running late? Re-plan from now" leaving its note wherever the Day plan has it (E175)', 'if (act === "livereplan") { replanNow(d); liveShow(); return true; }', 'if (act === "livereplan") { replanNow(d); return true; }', /^panel: \w+: Running late\? Re-plan from now: (nothing to see|out of sight)/, null, { panel: true }],
      ['a re-plan that cannot be made saying nothing (E175)', 'const after = buildPlan(d); if (!after || after.error) { d.live = liveUndo; liveMsg = {', 'const after = { error: "planted" }; if (!after || after.error) { d.live = liveUndo; return false; liveMsg = {', /^panel: \w+: Running late\? Re-plan from now: nothing to see/, null, { panel: true }],
      ['an open menu put back at its top whenever it is scrolled, so the countdown\'s last button stays below a tablet\'s edge (E176)', 'document.addEventListener("scroll", e => { const t = e.target; if (t && t.closest && t.closest(".menupanel")) return; replaceMenus(); }, true);', 'document.addEventListener("scroll", replaceMenus, true);', /^panel: \w+: Check the ship's clock: cannot be pressed/, null, { panel: true, size: 'tablet' }],
      ['the free time row\'s leave time taken from wherever the countdown counts from on the day', 'const st = alarmState(d, plan, { before: true }); if (st && KEngine.fin(st.leaveBy)) leaveBy = Math.min(leaveBy, st.leaveBy);', 'const st = alarmState(d, plan); if (st && KEngine.fin(st.leaveBy)) leaveBy = Math.min(leaveBy, st.leaveBy);', /^guard:.*free time/]];
    for (const [what, from, to, want, days, o = {}] of PLANTS) {
      const n = html.split(from).length - 1;
      if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html');
      const r = await runTrip(browser, s2.base + 'index.html', o.size || 'phone', 'sample', { proof: true, moments: o.panel ? [] : ['middle'], days: days || (d => /port/.test(d.type)), ship: !o.panel && want.source.includes("ship's clock"), screens: o.panel ? false : !!o.screens, screensOnly: !!o.screens, panel: !!o.panel }); s2.close();
      const hit = r.found.filter(x => want.test(x.b));
      check(`proof: the planted bug "${what}" is caught`, hit.length > 0, r.days ? `the check did not see it (${r.found.length ? r.found[0].b.slice(0, 120) : 'nothing found'}): it is blind` : 'NOT TESTED: no port day read');
      if (hit.length && process.env.VERBOSE) console.log(`   caught on ${hit[0].tag}: ${hit[0].b.slice(0, 160)}`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close();
  const f = res.filter(r => !r.ok).length;
  console.log(`\nOn-the-day check (${TRIPS.length} trip(s), ${PICK.join('/')}): ${res.length - f} passed, ${f} failed, ${daysRead} ship, train or flight days, ${moments} moments`);
  process.exitCode = f ? 1 : 0;
})().catch(e => { console.error('FAIL on-the-day check crashed:', e); process.exitCode = 2; });
