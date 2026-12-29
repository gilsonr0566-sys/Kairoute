// The re-plan the app makes by itself, by the phone's position (R-42; Dec 29 2026, E184). With GPS on, the app used to
// re-plan the day by itself whenever the phone was away from every stop 20 minutes after the last stop began: a traveler
// on time, walking from one stop to the next, was told "You're running about 1 h 23 min behind" (the whole of the visit
// just finished), that visit was planned again and a must-see could be left out (Barcelona's Casa Batllo, Vienna's
// Kunsthistorisches Museum). A phone first seen at a stop partway through its visit was taken as just arrived, and one
// walking past a stop it had been at as late there. No check ever gave the app a position.
// Drives the built Beta 2 app on the first shore day of the example trip and of every saved test trip that has two planned
// stops 300 m or more apart, with time between them (part 8: the first day with two stops 45 to 120 m apart), at phone size: the phone's clock is set inside that day and its
// position by the check, one moment at a time, and the app is ticked as it is on a phone.
//   1. ON TIME, SEEN AT THE STOP: the phone stays at a stop through its visit, then is a third of the way to the next
//      stop (200 m or more from every planned stop and meal), a third of the way through the time between them: no re-plan by itself,
//      nothing said of being behind.
//   2. ON TIME, OPENED ON THE WAY: the same moment with the app opened only there: no re-plan by itself.
//   3. ASKED FOR ON THE WAY: there, the traveler's own "Re-plan from now": the visit the plan has finished is not
//      planned again, and the re-plan is made.
//   4. OPENED PARTWAY THROUGH A VISIT: first seen at a stop 16 minutes into a visit of 25 minutes or more, its first
//      position rough (as a phone's first fix often is): no re-plan.
//   5. WALKING PAST A STOP STAYED AT BEFORE: stayed at the first stop, then at the next, then at the first one's place
//      again after the next one's visit: no re-plan by itself; and asked for there, neither stop is planned again.
//   6. STAYED PAST THE PLAN (the control): at the stop from its start until 20 minutes past the plan's time to leave it:
//      the app re-plans by itself from that stop, says "You're running about 20 min behind", starts the day there and
//      then, and keeps the time to be back.
//   7. ROUGH POSITIONS DURING A STAY (E186): at the stop past the plan's time to leave it, with 12 minutes of positions
//      at an accuracy of 110 m (as indoors) centred on a planned stop or meal 130 to 220 m away where the day has one,
//      else 200 m off, then one there at 10 m (a stray one): the stay goes on, and back at the stop 17 minutes past
//      that time the app re-plans by itself, said as about 17 min behind.
//   8. TWO STOPS CLOSE TOGETHER (E186; on the trip's first day with two planned stops 45 to 120 m apart, as in an old
//      town): at the first at its start, then at positions nearer the second at an accuracy that can't tell them apart,
//      during the first one's visit; then the traveler's own "Re-plan from now": it starts at the first, and keeps the
//      second or names it as left out.
//   9. BACK AT A STOP, THEN SEEN ARRIVING LATE (E186): at the first stop for its visit, 13 minutes away, 6 minutes back
//      there: no re-plan said as more behind than the time past the plan's time to leave it; then on the way, and
//      arriving at the next stop 30 minutes after the plan's time for it: after 6 minutes there, a re-plan by itself,
//      said as about 30 min behind, with the time to be back kept.
// It proves itself every run on a copy of the built app with one planted bug at a time, each caught by its own part:
// the re-plan away from every stop as it was, a phone first seen at a stop taken as just arrived, the stop the phone is
// at taken as the first planned stop near it (in the plan's order, stays or not), no re-plan for a traveler who stays
// late, a re-plan asked for between stops planning the finished visit again, rough positions or one stray position
// ending a stay, a rough position putting the phone at the stop nearest it, a moment at another stop ending a stay, a
// stay at one stop counted at every stop within 120 m, the nearest stop taken where the position can't tell two apart,
// a late arrival the phone saw read as if the app had just been opened there, an arrival seen where the position
// before could have been at the stop, and a stay back at a stop already visited read as an arrival.
// Usage: node tools/ui/gps-replan-check.cjs [beta2-site/index.html]   TRIPS=sample,g02-vienna (default: the example trip
//   and every saved test trip)   NO_PROOF=1 skips the proofs.   Exit 1 on any failure, or when no day was read. No internet, no AI.
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
const FILE = path.resolve(process.argv[2] || 'beta2-site/index.html');
const CORPUS = path.join(__dirname, '..', 'beta2', 'corpus'); const { savedTrip } = require('../client/saved-trip.cjs');
const PHONE = { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' };
const corpusAll = () => fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')).sort();
const TRIPS = (process.env.TRIPS || 'sample,saved').split(',').flatMap(t => t === 'saved' ? corpusAll() : [t]).filter((t, i, a) => a.indexOf(t) === i && (t === 'sample' || corpusAll().includes(t)));
const clockOf = m => { m = Math.round(m); const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const hav = (a, b) => { const R = 6371, t = x => x * Math.PI / 180, dl = t(b.lat - a.lat), dg = t(b.lng - a.lng), h = Math.sin(dl / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
// A saved test trip as the app itself keeps it: the one loader every screen check shares (tools/client/saved-trip.cjs, E181).
function corpusTrip(name) { const t = savedTrip(name, { id: 'gps-' + name }); return { trip: JSON.stringify(t.trip), cities: JSON.stringify(t.cities) }; }
const SEED = seed => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  if (seed) { ls.setItem('b2:wayside.trip2', seed.trip); ls.setItem('b2:wayside.cities', seed.cities); }
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const res = []; let daysRead = 0, closeRead = 0, moments = 0; const parts = {}, notRun = [];
const check = (name, ok, why) => { res.push({ name, ok }); if (!ok || process.env.VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };
const settle = async p => { for (let w = 0; w < 80 && await p.evaluate(() => window.__kairouteFitPending && window.__kairouteFitPending()).catch(() => false); w++) await p.waitForTimeout(100); await p.waitForTimeout(250); };
const ready = async p => { for (let w = 0; w < 60; w++) { if (await p.evaluate(() => !!(window.__kairouteDays && window.__kairouteDays().length && window.__kairouteLiveTest)).catch(() => false)) return true; await p.waitForTimeout(100); } return false; };
async function openTrip(browser, url, name, gps) {
  const ctx = await browser.newContext(Object.assign({}, PHONE, gps ? { permissions: ['geolocation'] } : {}));
  await ctx.addInitScript(SEED, name === 'sample' ? null : corpusTrip(name));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  await p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); // before every test trip
  await p.goto(url); await ready(p); await p.waitForTimeout(600);
  if (name === 'sample') { const s = p.locator('[data-act="loadsample"]').first(); if (await s.isVisible().catch(() => false)) { await s.click(); await p.waitForTimeout(3000); } }
  for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
  return { ctx, p, errs };
}
// The app open again from the start (what it keeps only in memory, such as where the phone has been, is gone), with any
// re-plan of the part before taken back with its own Undo first, so each part starts from the day's own plan.
async function reopen(o, d) { if (d) for (let k = 0; k < 6; k++) { const live = await o.p.evaluate(i => { const pl = window.__kairouteLiveTest.plan(i); if (!pl || !pl.live) return false; window.__kairouteGo('day', i); window.__kairouteGo('plan'); const u = document.querySelector('#liveNote [data-act="liveundo"]'); if (u) u.click(); return true; }, d.i); if (!live) break; await o.p.waitForTimeout(200); }
  await o.p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); await o.p.reload(); await ready(o.p); await o.p.waitForTimeout(400); }
// The day's own plan as the check read it (its two stops at their times), or a re-plan of it. The app draws a day's own
// picks a moment after the day is opened, and on a loaded machine seconds later: until then the plan has no stops, and a
// phone walked past them proves nothing (Dec 29: on the Split day a whole part ran on a plan with no stops and passed).
const hasPair = (pl, D) => !!pl && (pl.live || [D.X, D.Y].every(s => pl.stops.some(x => x.name === s.name && x.t === s.t)));
const planSaid = pl => !pl ? 'no plan' : pl.stops.map(x => `${x.name} ${clockOf(x.t)}`).join(', ') || 'no stops';
// The day opened, and its plan waited for (up to 30 s): before each part, so its first moment is on the plan.
async function shown(o, d, D) { let pl = null;
  for (let w = 0; w < 150; w++) { pl = await o.p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); return window.__kairouteLiveTest.plan(i); }, d.i).catch(() => null); if (hasPair(pl, D)) return true; await o.p.waitForTimeout(200); }
  o.why = `the day's plan never showed "${D.X.name}" and "${D.Y.name}" at ${clockOf(D.X.t)} and ${clockOf(D.Y.t)} (it showed: ${planSaid(pl).slice(0, 160)})`; return false; }
// One moment of the day: the phone's new place first given at an accuracy the app does not use (150 m or more), then
// its clock, then the place at its own accuracy, then a fresh position as a phone gives it, then a tick with the day's
// plan on the page (drawn again until it is, up to about 20 s). False, with why, when either never came. The place and
// the clock change together, as on a phone: the app takes a new position at once, so a position given before the
// clock was taken at the moment before (Dec 29: a phone arriving at a stop at 10:30 was seen there from 10:27), and
// one the browser hands on late after the clock changed was the moment before's place at the new time (an app opened
// at a stop was seen arriving there from the last part's place).
async function moment(o, d, T, m, pos, D) {
  await o.ctx.setGeolocation({ latitude: pos.lat, longitude: pos.lng, accuracy: 9999 }); await o.p.clock.setFixedTime(new Date(T(m)));
  await o.ctx.setGeolocation({ latitude: pos.lat, longitude: pos.lng, accuracy: pos.acc || 10 }); moments++;
  await o.p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); document.dispatchEvent(new Event('visibilitychange')); }, d.i);
  // (a build from before the position was in the hook is read by freshness alone)
  const there = g => g && g.fresh && (g.lat == null || (Math.abs(g.lat - pos.lat) < 1e-6 && Math.abs(g.lng - pos.lng) < 1e-6));
  let g = null; for (let w = 0; w < 40; w++) { g = await o.p.evaluate(() => window.__kairouteLiveTest.geo()); if (there(g)) break; await o.p.waitForTimeout(100); }
  if (!there(g)) { o.why = `the phone's position never reached the app at ${clockOf(m)}`; return false; }
  let pl = null; for (let w = 0; w < 45; w++) { await o.p.evaluate(() => window.__kairouteGo('plan')); await settle(o.p); pl = await o.p.evaluate(i => window.__kairouteLiveTest.plan(i), d.i); if (!D || hasPair(pl, D)) break; await o.p.waitForTimeout(200); }
  if (D && !hasPair(pl, D)) { o.why = `the day's plan was not on the page at ${clockOf(m)} (it showed: ${planSaid(pl).slice(0, 160)})`; return false; }
  return true; }
const NOTE = () => { const n = document.getElementById('liveNote'); return n ? [...n.querySelectorAll('.banner')].map(b => b.innerText.replace(/\s+/g, ' ').trim()).join(' / ') : ''; };
const state = async (o, d) => ({ pl: await o.p.evaluate(i => window.__kairouteLiveTest.plan(i), d.i), note: await o.p.evaluate(NOTE) });
// One shore day as the app plans it: its planned stops with their places (from the trip's own guides, read once) and
// the day's clock.
async function readDay(o, d, ll) {
  const noon = Date.parse(d.date + 'T12:00:00Z'); await o.p.clock.setFixedTime(new Date(noon));
  const now0 = await o.p.evaluate(i => { window.__kairouteGo('day', i); const a = window.__kairouteLiveTest.alarm(i); return a ? a.now : null; }, d.i); if (!Number.isFinite(now0)) return null;
  const T = m => noon + (m - now0) * 60e3;
  await o.p.clock.setFixedTime(new Date(T(9 * 60))); await o.p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); }, d.i); await settle(o.p);
  const pl = await o.p.evaluate(i => window.__kairouteLiveTest.plan(i), d.i); if (!pl || pl.stops.length < 2) return null;
  if (!ll.size) { const B = await o.p.evaluate(() => window.__kairouteBucket(false)); for (const c of Object.values(B.cities || {})) for (const s of [].concat(c.sites || [], c.farther || [])) if (s && s.id != null && Number.isFinite(s.lat)) ll.set(String(s.id), { lat: s.lat, lng: s.lng }); }
  return { st: pl.stops.map(s => Object.assign({}, s, ll.get(String(s.id)) || {})), eats: (pl.eats || []).filter(e => Number.isFinite(e.lat)), T, endBy: pl.endBy }; }
// The pair to walk between: two planned stops in a row 300 m or more apart, each planned for 12 minutes or more, with 8
// minutes or more between them, and the point a third of the way from the first 200 m or more from every planned stop
// and meal (Dec 29: a point beside the lunch place is the lunch place to the app).
function pairOf(R) { const { st } = R, all = [...st, ...R.eats];
  for (let k = 0; k + 1 < st.length; k++) { const X = st[k], Y = st[k + 1]; if (!(X.lat && Y.lat) || X.bonus || Y.bonus || X.len < 12 || Y.len < 12) continue;
    const gap = Y.t - (X.t + X.len), q = { lat: X.lat + (Y.lat - X.lat) / 3, lng: X.lng + (Y.lng - X.lng) / 3 };
    if (gap < 8 || hav(X, Y) < 0.3 || Math.min(...all.filter(s => s.lat).map(s => hav(q, s))) < 0.2) continue;
    return Object.assign({}, R, { X, Y, q, gap }); }
  return null; }
// Two planned stops 45 to 120 m apart (as in an old town), the first planned for 12 minutes or more (E186), and part 8's
// point two thirds of the way from the first to the second, at an accuracy that can't tell them apart (a planned meal
// nearer that point is no other answer: the first stop is within that accuracy of whatever is nearest it).
function closeOf(R) { const { st } = R;
  for (let a = 0; a < st.length; a++) for (let b = a + 1; b < st.length; b++) { const A = st[a], B = st[b];
    if (!(A.lat && B.lat && !A.bonus && !B.bonus && A.len >= 12 && hav(A, B) <= 0.12 && hav(A, B) > 0.045)) continue;
    const blur = { lat: A.lat + (B.lat - A.lat) * 2 / 3, lng: A.lng + (B.lng - A.lng) * 2 / 3, acc: Math.min(140, Math.round(hav(A, B) * 1000) + 30) };
    return Object.assign({}, R, { X: A, Y: B, A, B, blur }); }
  return null; }
const behindIn = note => { const m = /running about ((\d+) h(?: (\d+) min)?|(\d+) min) behind/.exec(note); return m ? (m[2] ? +m[2] * 60 + +(m[3] || 0) : +m[4]) : null; };
const names = pl => (pl && pl.stops || []).map(s => s.name);
const fromStop = (note, n) => note.includes(`from ${n}.`) || note.includes(`from ${n} (preview).`);
// Every part on one trip; returns what it found (one line per fault). Each part starts on its day's own plan (shown) and
// every moment of it is on that plan; a part that could not run on a day the check read is said there as NOT TESTED.
// opt.parts: only those parts (the proofs run the part that must catch each planted bug).
async function runDay(browser, url, name, opt = {}) {
  const want = (...ks) => !opt.parts || ks.some(k => opt.parts.includes(k)), main = want(1, 2, 3, 4, 5, 6, 7, 9);
  const out = [], o = await openTrip(browser, url, name, false), days = await o.p.evaluate(() => window.__kairouteDays()), ll = new Map();
  let day = null, D = null, cday = null, C = null;
  for (const d of days) { if (d.type === 'sea') continue; if ((day || !main) && (C || !want(8))) break; const R = await readDay(o, d, ll); if (!R) continue;
    if (!day && main) { const P = pairOf(R); if (P) { day = d; D = P; } }
    if (!C && want(8)) { const P = closeOf(R); if (P) { cday = d; C = P; } } }
  await o.ctx.close(); if (!day && !cday) return { day: null, out };
  const ran = new Set(), why = {}, done = k => { ran.add(k); parts[k] = (parts[k] || 0) + 1; };
  const sayOn = dd => (part, what) => out.push(`${part}: ${name} day ${dd.i + 1}: ${what}`);
  const quietOn = say => (part, s) => { if (s.pl && s.pl.live) say(part, `re-planned by itself (${s.note.slice(0, 160)})`); else if (/behind/.test(s.note)) say(part, `says "${s.note.slice(0, 120)}"`); };
  let Z = null, r7 = null;
  if (day) { daysRead++; const { X, Y, q, gap, T } = D, on = X.t + X.len + Math.round(gap / 3); Z = [X, Y].find(s => s.len >= 25) || null;
    if (!Z && want(4)) notRun.push(`part 4 on ${name} day ${day.i + 1}: no visit of 25 minutes or more at "${X.name}" or "${Y.name}"`);
    const say = sayOn(day), quiet = quietOn(say), at = (o2, m, pos) => moment(o2, day, T, m, pos, D);
    if (want(1, 2, 3, 4, 5)) { const g = await openTrip(browser, url, name, true);
      // 1. on time, seen at the stop, then on the way to the next
      if (want(1)) { if (await shown(g, day, D) && await at(g, X.t + 2, X) && await at(g, X.t + Math.min(10, X.len - 2), X)) { const s1 = await state(g, day); quiet('during the visit', s1);
          if (await at(g, on, q)) { quiet('on time between stops, seen at the stop', await state(g, day)); done(1); } }
        if (!ran.has(1)) why[1] = g.why; }
      // 4. opened partway through a visit
      // (its first position rough, as a phone's first fix often is: the stop is where it could be, so no arrival was seen)
      if (Z && want(4)) { await reopen(g, day); if (await shown(g, day, D) && await at(g, Z.t + 15, Object.assign({}, Z, { acc: 120 })) && await at(g, Z.t + 16, Z) && await at(g, Z.t + 22, Z)) { quiet(`opened 16 min into a ${Z.len} min visit`, await state(g, day)); done(4); } else why[4] = g.why; }
      // 5. walking past a stop stayed at before
      if (want(5)) { await reopen(g, day);
        if (await shown(g, day, D) && await at(g, X.t + 2, X) && await at(g, X.t + 9, X) && await at(g, Y.t + 2, Y) && await at(g, Y.t + 9, Y) && await at(g, Y.t + Y.len + 3, X)) {
          const s5 = await state(g, day); quiet(`walking past "${X.name}" after "${Y.name}"`, s5); done(5);
          if (!(s5.pl && s5.pl.live)) { const made = await g.p.evaluate(i => window.__kairouteLiveTest.replan(i, {}), day.i); await settle(g.p); const s5b = await state(g, day);
            const again = [X, Y].filter(s => names(s5b.pl).includes(s.name)).map(s => s.name);
            if (!made || !s5b.pl.live) say('asked for walking past a stop stayed at before', `the re-plan was not made (${s5b.note.slice(0, 120)})`);
            else if (again.length) say('asked for walking past a stop stayed at before', `${again.map(n => `"${n}"`).join(' and ')}, stayed at, planned again`); } }
        else why[5] = g.why; }
      // 2 and 3. on time, the app opened only on the way; then the traveler's own re-plan there
      if (want(2, 3)) { await reopen(g, day);
        if (await shown(g, day, D) && await at(g, on, q)) { const s2 = await state(g, day); quiet('on time between stops, opened on the way', s2); done(2);
          if (!(s2.pl && s2.pl.live)) { const made = await g.p.evaluate(i => window.__kairouteLiveTest.replan(i, {}), day.i); await settle(g.p); const s3 = await state(g, day); done(3);
            if (!made || !s3.pl.live) say('asked for on the way', `the re-plan was not made (${s3.note.slice(0, 120)})`);
            else if (names(s3.pl).includes(X.name)) say('asked for on the way', `"${X.name}", whose visit the plan finished at ${clockOf(X.t + X.len)}, is planned again at ${clockOf(s3.pl.stops.find(s => s.name === X.name).t)} (asked at ${clockOf(on)})`); }
          else why[3] = 'the app had already re-planned by itself on the way (part 2, above)'; }
        else why[2] = why[3] = g.why; }
      if (g.errs.length) say('errors', g.errs.slice(0, 2).join(' | ')); await g.ctx.close(); }
    // Part 7's place for the rough positions: a planned stop or meal 130 to 220 m from the first stop (the phone indoors
    // at one sight, its rough positions centred on the place beside it), else the point 200 m toward the next stop, if
    // it is 150 m or more from every planned stop and meal.
    r7 = (() => { const all = [...D.st, ...D.eats].filter(s => s.lat && s.name !== X.name), n = all.find(s => hav(s, X) > 0.13 && hav(s, X) <= 0.22);
      if (n) return { lat: n.lat, lng: n.lng, by: n.name, off: Math.round(hav(n, X) * 1000) };
      const k = 0.2 / hav(X, q); if (!(k > 0 && k <= 1)) return null; const r = { lat: X.lat + (q.lat - X.lat) * k, lng: X.lng + (q.lng - X.lng) * k, off: 200 };
      return all.every(s => hav(r, s) > 0.15) ? r : null; })();
    if (!r7 && want(7)) notRun.push(`part 7 on ${name} day ${day.i + 1}: no planned stop or meal 130 to 220 m from "${X.name}", and the point 200 m toward the walk is within 150 m of a planned place`);
    if (want(6, 7, 9)) { const c = await openTrip(browser, url, name, true);
      // 6. stayed past the plan: the control
      if (want(6)) { let fired = null;
        if (!(await shown(c, day, D))) fired = { fail: c.why };
        else for (const m of [X.t + 2, X.t + 9, X.t + X.len - 1, X.t + X.len + 10, X.t + X.len + 20]) { if (!(await at(c, m, X))) { fired = { fail: c.why }; break; } const s6 = await state(c, day);
          if (s6.pl && s6.pl.live) { fired = { m, s6 }; break; } }
        if (!fired || !fired.fail) done(6); else why[6] = fired.fail;
        if (!fired) say('stayed past the plan', `no re-plan by itself at "${X.name}" 20 min past the plan's ${clockOf(X.t + X.len)} to leave it`);
        else if (!fired.fail) { const b = behindIn(fired.s6.note);
          if (fired.m !== X.t + X.len + 20) say('stayed past the plan', `re-planned by itself at ${clockOf(fired.m)}, before staying 15 min past the plan's time to leave (${fired.s6.note.slice(0, 120)})`);
          else if (b == null || Math.abs(b - 20) > 1) say('stayed past the plan', `the note says "${fired.s6.note.slice(0, 140)}", not about 20 min behind`);
          if (fired.s6.pl.endBy !== D.endBy) say('stayed past the plan', `the time to be back moved from ${clockOf(D.endBy)} to ${clockOf(fired.s6.pl.endBy)}`); } }
      // 7. rough positions during a stay past the plan, then one stray position (E186): the stay goes on.
      if (r7 && want(7)) { await reopen(c, day); let f7 = null; const E = X.t + X.len, rough = { lat: r7.lat, lng: r7.lng, acc: 110 }, stray = { lat: r7.lat, lng: r7.lng, acc: 10 }, where = r7.by ? `at "${r7.by}", ${r7.off} m away,` : `${r7.off} m off`;
        if (!(await shown(c, day, D))) why[7] = c.why;
        else { for (const [m, pos] of [[X.t + 2, X], [E + 3, X], [E + 4, rough], [E + 10, rough], [E + 15, rough], [E + 16, stray], [E + 17, X]]) {
            if (!(await at(c, m, pos))) { why[7] = c.why; f7 = 'fail'; break; } const s7 = await state(c, day); if (s7.pl && s7.pl.live) { f7 = { m, s7 }; break; } }
          if (f7 !== 'fail') { done(7); if (r7.by) done('7n'); const b = f7 && behindIn(f7.s7.note);
            if (!f7) say('rough positions during a stay', `no re-plan by itself back at "${X.name}" 17 min past the plan's ${clockOf(E)} to leave it, after 12 minutes of positions ${where} at an accuracy of 110 m and one there at 10 m`);
            else if (f7.m !== E + 17) say('rough positions during a stay', `re-planned by itself at ${clockOf(f7.m)} (${f7.s7.note.slice(0, 120)})`);
            else { if (b == null || Math.abs(b - 17) > 1) say('rough positions during a stay', `the note says "${f7.s7.note.slice(0, 140)}", not about 17 min behind`);
              if (f7.s7.pl.endBy !== D.endBy) say('rough positions during a stay', `the time to be back moved from ${clockOf(D.endBy)} to ${clockOf(f7.s7.pl.endBy)}`); } } } }
      // 9. back at a stop already visited, then seen arriving late at the next (E186)
      if (want(9)) { await reopen(c, day); let f9 = null; const E = X.t + X.len;
        if (!(await shown(c, day, D))) why[9] = c.why;
        else { for (const [m, pos] of [[X.t + 2, X], [X.t + 9, X], [E + 1, q], [E + 12, q], [E + 14, X], [E + 20, X], [Y.t + 27, q], [Y.t + 30, Y], [Y.t + 36, Y]]) {
            if (!(await at(c, m, pos))) { why[9] = c.why; f9 = 'fail'; break; } const s9 = await state(c, day); if (s9.pl && s9.pl.live) { f9 = { m, s9 }; break; } }
          if (f9 !== 'fail') { done(9); const b = f9 && behindIn(f9.s9.note);
            if (f9 && f9.m <= E + 20) { if (b == null || Math.abs(b - (f9.m - E)) > 2) say('back at a stop visited', `back at "${X.name}" for ${f9.m - E - 14} min after 13 min away, ${f9.m - E} min past the plan's ${clockOf(E)} to leave it: re-planned by itself saying "${f9.s9.note.slice(0, 140)}"`);
              else say('seen arriving late', `NOT TESTED: the app re-planned by itself back at "${X.name}" at ${clockOf(f9.m)}, so the late arrival at "${Y.name}" was not reached`); }
            else if (!f9) say('seen arriving late', `no re-plan by itself 6 min after arriving at "${Y.name}" 30 min after the plan's ${clockOf(Y.t)}`);
            else { if (f9.m !== Y.t + 36) say('seen arriving late', `re-planned by itself at ${clockOf(f9.m)}, before a stay of 5 minutes at "${Y.name}" (${f9.s9.note.slice(0, 120)})`);
              else if (b == null || Math.abs(b - 30) > 2) say('seen arriving late', `the note says "${f9.s9.note.slice(0, 140)}", not about 30 min behind`);
              if (f9.s9.pl.endBy !== D.endBy) say('seen arriving late', `the time to be back moved from ${clockOf(D.endBy)} to ${clockOf(f9.s9.pl.endBy)}`); } } } }
      if (c.errs.length) say('errors', c.errs.slice(0, 2).join(' | ')); await c.ctx.close(); } }
  // 8. two planned stops close together (E186): a stay at the first is no visit to the second, and positions that can't
  // tell them apart are told apart by the plan's clock.
  if (cday && want(8)) { closeRead++; const { A, B, T: T8 } = C, apart = Math.round(hav(A, B) * 1000), say = sayOn(cday), quiet = quietOn(say), at = (o2, m, pos) => moment(o2, cday, T8, m, pos, C);
    const blur = C.blur, k8 = await openTrip(browser, url, name, true);
    if (!(await shown(k8, cday, C)) || !(await at(k8, A.t + 2, A)) || !(await at(k8, A.t + 4, blur)) || !(await at(k8, A.t + 9, blur))) why[8] = k8.why;
    else { const s8a = await state(k8, cday); quiet(`at the first of two stops ${apart} m apart`, s8a);
      if (!(s8a.pl && s8a.pl.live)) { const made = await k8.p.evaluate(i => window.__kairouteLiveTest.replan(i, {}), cday.i); await settle(k8.p); const s8 = await state(k8, cday); done(8);
        if (!made || !s8.pl || !s8.pl.live) say('asked for at the first of two stops', `the re-plan was not made (${s8.note.slice(0, 120)})`);
        else { if (!fromStop(s8.note, A.name)) say('asked for at the first of two stops', `at "${A.name}" for 7 minutes (the last 5 at positions nearer "${B.name}", ${apart} m away, at an accuracy of ${blur.acc} m): the re-plan does not start there (${s8.note.slice(0, 140)})`);
          if (!names(s8.pl).includes(B.name) && !s8.note.includes(B.name)) say('asked for at the first of two stops', `"${B.name}", ${apart} m from "${A.name}" and never stayed at, is left out without a word (${s8.note.slice(0, 140)})`); } }
      else why[8] = 'the app re-planned by itself there (said above)'; }
    if (k8.errs.length) say('errors', k8.errs.slice(0, 2).join(' | ')); await k8.ctx.close(); }
  // Every part ran, or is said as not tested; a day with no visit of 25 minutes or more (part 4) or no place for the
  // rough positions (part 7) is named on the line after the summary, and part 8 runs only on a day with two stops close.
  for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9]) { const dd = k === 8 ? cday : day; if (want(k) && dd && !ran.has(k) && (k !== 4 || Z) && (k !== 7 || r7)) sayOn(dd)(`part ${k}`, `NOT TESTED: ${why[k] || 'it did not run'}`); }
  return { day: day || cday, out, X: D ? D.X : C.A, Y: D ? D.Y : C.B, cday, C };
}
(async () => {
  if (!fs.existsSync(FILE)) { console.log(`FAIL no built app at ${FILE}`); process.exit(1); }
  const browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE)), url = srv.base + path.basename(FILE); const t0 = Date.now(), skipped = [];
  for (const name of TRIPS) { const r = await runDay(browser, url, name).catch(e => ({ day: null, out: [`error: ${name}: ${String(e.message || e).slice(0, 160)}`] }));
    if (!r.day && !r.out.length) { skipped.push(name); continue; }
    check(`${name}${r.day ? ` day ${r.day.i + 1} (${r.X.name} to ${r.Y.name})` : ''}${r.cday ? `, day ${r.cday.i + 1} (${r.C.A.name} and ${r.C.B.name}, ${Math.round(hav(r.C.A, r.C.B) * 1000)} m apart)` : ''}: no re-plan or "behind" for a traveler on time; a re-plan, said as it is, for one who stays late`, !r.out.length, r.out.join('\n      ')); }
  console.log(`read ${daysRead} days (${skipped.length} trips with no two stops 300 m apart with time between: ${skipped.join(', ') || 'none'}); ${closeRead} days with two stops 45 to 120 m apart; parts run: ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `${k}: ${parts[k] || 0}`).join(', ')} (7 beside another planned place: ${parts['7n'] || 0}); ${moments} moments`);
  if (notRun.length) console.log(`parts a day could not run, so not tested there: ${notRun.join('; ')}`);
  if (!daysRead) check('days read', false, 'NOT TESTED: no day had two stops far enough apart');
  for (const k of [1, 2, 3, 4, 5, 6, 7, 8, 9]) if (daysRead && !parts[k]) check(`part ${k} ran`, false, 'NOT TESTED: no day could run it');
  if (daysRead && parts[7] && !parts['7n']) check('part 7 ran beside another planned place', false, 'NOT TESTED: no day had a planned stop or meal 130 to 220 m from its first stop');
  // Its own proofs: a copy of the built app with one planted bug at a time, each on the part that must catch it, on the
  // example trip and two saved trips (or three with two stops close together).
  const days0 = daysRead, moments0 = moments; let planted = 0, caught = 0;
  if (!process.env.NO_PROOF) {
    const html = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gps-replan-'));
    const PLANTS = [
      ['the re-plan by itself away from every stop, as it was live (E184)', 'if (near && quiet) {', 'if (!near && quiet) { const due = items.filter(i => i.time + 20 < now && !(d.live && (d.live.done || []).includes(i.place.id))).pop(); if (due && !(liveOn(d) && d.live.at > due.time)) { liveLastAuto[d.id] = Date.now(); replanNow(d, { auto: true, behind: now - due.time }); return; } } if (near && quiet) {', /^on time between stops/, [1, 2]],
      ['a phone first seen at a stop taken as just arrived there (E184)', 'const seenCome = !!s && s.came;', 'const seenCome = !!s;', /^opened \d+ min into/, [4]],
      ['the stop the phone is at taken as the first planned stop near it, stays or not (E184)', '.filter(x => x.k >= been && x.m <= km).sort((a, b) => a.m - b.m); if (!c.length) return null;', '.filter(x => x.m <= km); if (!c.length) return null;', /^(asked for )?walking past/, [5]],
      ['no re-plan by itself for a traveler who stays late', 'if (s && behind > 15 && stay >= (seenCome ? 5 : 15) &&', 'if (s && behind > 1e9 && stay >= (seenCome ? 5 : 15) &&', /^stayed past the plan: no re-plan/, [6]],
      ['a re-plan asked for between stops planning the finished visit again (E184)', 'if (k >= 0 && (items[k].time + durOf(items[k]) <= now || beenAt(d, items[k]))) k++;', '', /^asked for on the way: .* is planned again/, [2, 3]],
      ['rough positions during a stay ending it (E186)', 'else if (hav(geoPos, i.place) <= 0.12 + acc) {', 'else if (hav(geoPos, i.place) <= 0.12) {', /^rough positions during a stay: no re-plan/, [7]],
      ['one stray position ending a stay (E186)', 'else if (now - s.near > 10) s.out = true;', 'else s.out = true;', /^rough positions during a stay: no re-plan/, [7]],
      ['a stay at one stop counted at every stop within 120 m (E186)', 'if (at) { const s = seen[at.place.name];', 'for (const at of items.filter(i => hav(geoPos, i.place) <= 0.12)) { const s = seen[at.place.name];', /^asked for at the first of two stops/, [8], 'g10-dubrovnik,g19-venice,noai-prague'],
      ['a rough position putting the phone at the stop nearest it (E186)', 'at = acc > 0.1 ? null : stopAt(d, items, now, 0.12);', 'at = stopAt(d, items, now, 0.12);', /^rough positions during a stay: no re-plan/, [7], 'g05-edinburgh,sample,g04-barcelona'],
      ['a moment at another stop ending a stay (E186)', 'if (visit) s.out = true;', 'if (at) s.out = true;', /^rough positions during a stay: no re-plan/, [7], 'g05-edinburgh,sample,g04-barcelona'],
      ['an arrival seen where the position before could have been at the stop (E186)', 'now - prev.at <= 5 && hav(prev, at.place) > 0.12 + prev.acc', 'now - prev.at <= 5', /^opened \d+ min into/, [4]],
      ['the nearest stop taken where the position can\'t tell two apart (E186)', 'return (peers.filter(x => x.i.time <= now).pop() || peers[0]).i;', 'return c[0].i;', /^asked for at the first of two stops/, [8], 'g10-dubrovnik,g19-venice,noai-prague'],
      ['a late arrival the phone saw read as if the app had just been opened there (E186)', 'const seenCome = !!s && s.came;', 'const seenCome = false;', /^seen arriving late: no re-plan/, [9]],
      ['a stay back at a stop already visited read as an arrival (E186)', 'came: !(s && s.been) && !!prev', 'came: !!prev', /^back at a stop visited/, [9]],
    ];
    const only = process.env.PLANTS ? new RegExp(process.env.PLANTS, 'i') : null; if (only) check(`proofs: only the planted bugs matching "${process.env.PLANTS}" were run`, false, 'NOT TESTED: a partial run');
    for (const [what, from, to, want, ps, trips] of PLANTS) { if (only && !only.test(what)) continue; planted++;
      const n = html.split(from).length - 1; if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle "${from.slice(0, 50)}" is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html'); let found = [], read = 0;
      for (const name of (trips || process.env.PROOF_TRIPS || 'sample,g04-barcelona,g02-vienna').split(',')) { const r = await runDay(browser, s2.base + 'index.html', name, { parts: ps }).catch(e => ({ day: null, out: [] })); if (r.day) read++; found = found.concat(r.out.map(b => b.replace(/^([^:]+): [^:]+: /, '$1: '))); if (found.some(b => want.test(b))) break; }
      s2.close(); const hit = found.filter(b => want.test(b)); if (hit.length) caught++;
      check(`proof: the planted bug "${what}" is caught`, hit.length > 0, read ? `the check did not see it (${found.length ? found[0].slice(0, 140) : 'nothing found'}): it is blind` : 'NOT TESTED: no day read');
      if (hit.length && process.env.VERBOSE) console.log(`   caught: ${hit[0].slice(0, 180)}`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close(); srv.close();
  const f = res.filter(r => !r.ok).length;
  const proofs = process.env.NO_PROOF ? 'planted bugs NOT TESTED (NO_PROOF set)' : `${caught} of ${planted} planted bugs caught (on ${daysRead - days0} more days of the planted copies)`;
  console.log(`\nRe-plan by the phone's position (${TRIPS.length} trip(s), phone): ${res.length - f} passed, ${f} failed; ${days0} days read, ${moments0} moments; ${proofs}; ${Math.round((Date.now() - t0) / 1000)} s`);
  process.exitCode = f ? 1 : 0;
})().catch(e => { console.error('FAIL gps re-plan check crashed:', e); process.exitCode = 2; });
