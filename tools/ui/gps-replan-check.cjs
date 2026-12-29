// The re-plan the app makes by itself, by the phone's position (R-42; Dec 29 2026, E184). With GPS on, the app used to
// re-plan the day by itself whenever the phone was away from every stop 20 minutes after the last stop began: a traveler
// on time, walking from one stop to the next, was told "You're running about 1 h 23 min behind" (the whole of the visit
// just finished), that visit was planned again and a must-see could be left out (Barcelona's Casa Batllo, Vienna's
// Kunsthistorisches Museum). A phone first seen at a stop partway through its visit was taken as just arrived, and one
// walking past a stop it had been at as late there. No check ever gave the app a position.
// Drives the built Beta 2 app on the first shore day of the example trip and of every saved test trip that has two planned
// stops 300 m or more apart, with time between them, at phone size: the phone's clock is set inside that day and its
// position by the check, one moment at a time, and the app is ticked as it is on a phone.
//   1. ON TIME, SEEN AT THE STOP: the phone stays at a stop through its visit, then is a third of the way to the next
//      stop (200 m or more from every stop), a third of the way through the time between them: no re-plan by itself,
//      nothing said of being behind.
//   2. ON TIME, OPENED ON THE WAY: the same moment with the app opened only there: no re-plan by itself.
//   3. ASKED FOR ON THE WAY: there, the traveler's own "Re-plan from now": the visit the plan has finished is not
//      planned again, and the re-plan is made.
//   4. OPENED PARTWAY THROUGH A VISIT: first seen at a stop 16 minutes into a visit of 25 minutes or more: no re-plan.
//   5. WALKING PAST A STOP STAYED AT BEFORE: stayed at the first stop, then at the next, then at the first one's place
//      again after the next one's visit: no re-plan by itself; and asked for there, neither stop is planned again.
//   6. STAYED PAST THE PLAN (the control): at the stop from its start until 20 minutes past the plan's time to leave it:
//      the app re-plans by itself from that stop, says "You're running about 20 min behind", starts the day there and
//      then, and keeps the time to be back.
// It proves itself every run on a copy of the built app with one planted bug at a time (each must be caught by its own
// part): the re-plan away from every stop as it was, a phone first seen at a stop taken as just arrived, the stop the
// phone is at taken as the first planned stop near it (in the plan's order, stays or not), no re-plan for a traveler
// who stays late, and a re-plan asked for between stops planning the finished visit again.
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
const res = []; let daysRead = 0, moments = 0; const parts = {};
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
// One moment of the day: the phone's position, then its clock, then a fresh position as a phone gives it, then a tick
// with the day's plan on the page (drawn again until it is, up to about 20 s). False, with why, when either never came.
async function moment(o, d, T, m, pos, D) {
  await o.ctx.setGeolocation({ latitude: pos.lat, longitude: pos.lng, accuracy: 10 }); await o.p.clock.setFixedTime(new Date(T(m))); moments++;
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
// What one shore day gives the check: its planned stops with their places, a pair to walk between, and the day's clock.
async function dayOf(o, d) {
  const noon = Date.parse(d.date + 'T12:00:00Z'); await o.p.clock.setFixedTime(new Date(noon));
  const now0 = await o.p.evaluate(i => { window.__kairouteGo('day', i); const a = window.__kairouteLiveTest.alarm(i); return a ? a.now : null; }, d.i); if (!Number.isFinite(now0)) return null;
  const T = m => noon + (m - now0) * 60e3;
  await o.p.clock.setFixedTime(new Date(T(9 * 60))); await o.p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); }, d.i); await settle(o.p);
  const pl = await o.p.evaluate(i => window.__kairouteLiveTest.plan(i), d.i); if (!pl || pl.stops.length < 2) return null;
  const B = await o.p.evaluate(() => window.__kairouteBucket(false)), ll = new Map(); for (const c of Object.values(B.cities || {})) for (const s of [].concat(c.sites || [], c.farther || [])) if (s && s.id != null && Number.isFinite(s.lat)) ll.set(String(s.id), { lat: s.lat, lng: s.lng });
  const st = pl.stops.map(s => Object.assign({}, s, ll.get(String(s.id)) || {}));
  for (let k = 0; k + 1 < st.length; k++) { const X = st[k], Y = st[k + 1]; if (!(X.lat && Y.lat) || X.bonus || Y.bonus || X.len < 12 || Y.len < 12) continue;
    const gap = Y.t - (X.t + X.len), q = { lat: X.lat + (Y.lat - X.lat) / 3, lng: X.lng + (Y.lng - X.lng) / 3 };
    if (gap < 8 || hav(X, Y) < 0.3 || Math.min(...st.filter(s => s.lat).map(s => hav(q, s))) < 0.2) continue;
    return { st, X, Y, q, gap, T, endBy: pl.endBy }; }
  return null; }
const behindIn = note => { const m = /running about ((\d+) h(?: (\d+) min)?|(\d+) min) behind/.exec(note); return m ? (m[2] ? +m[2] * 60 + +(m[3] || 0) : +m[4]) : null; };
const names = pl => (pl && pl.stops || []).map(s => s.name);
// Every part on one day; returns what it found (one line per fault). Each part starts on the day's own plan (shown) and
// every moment of it is on that plan; a part that could not run on a day the check read is said there as NOT TESTED.
async function runDay(browser, url, name, opt = {}) {
  const out = [], o = await openTrip(browser, url, name, false), days = await o.p.evaluate(() => window.__kairouteDays());
  let day = null, D = null;
  for (const d of days) { if (d.type === 'sea') continue; D = await dayOf(o, d); if (D) { day = d; break; } }
  await o.ctx.close(); if (!day) return { day: null, out };
  daysRead++; const { X, Y, q, gap, T } = D, tag = `${name} day ${day.i + 1}`, on = X.t + X.len + Math.round(gap / 3), Z = [X, Y].find(s => s.len >= 25);
  const say = (part, what) => out.push(`${part}: ${tag}: ${what}`), ran = new Set(), why = {}, done = k => { ran.add(k); parts[k] = (parts[k] || 0) + 1; };
  const quiet = (part, s) => { if (s.pl && s.pl.live) say(part, `re-planned by itself (${s.note.slice(0, 160)})`); else if (/behind/.test(s.note)) say(part, `says "${s.note.slice(0, 120)}"`); };
  const at = (o2, m, pos) => moment(o2, day, T, m, pos, D);
  const g = await openTrip(browser, url, name, true);
  // 1. on time, seen at the stop, then on the way to the next
  if (await shown(g, day, D) && await at(g, X.t + 2, X) && await at(g, X.t + Math.min(10, X.len - 2), X)) { const s1 = await state(g, day); quiet('during the visit', s1);
    if (await at(g, on, q)) { quiet('on time between stops, seen at the stop', await state(g, day)); done(1); } }
  if (!ran.has(1)) why[1] = g.why;
  // 4. opened partway through a visit
  if (Z) { await reopen(g, day); if (await shown(g, day, D) && await at(g, Z.t + 16, Z) && await at(g, Z.t + 18, Z)) { quiet(`opened 16 min into a ${Z.len} min visit`, await state(g, day)); done(4); } else why[4] = g.why; }
  // 5. walking past a stop stayed at before
  await reopen(g, day);
  if (await shown(g, day, D) && await at(g, X.t + 2, X) && await at(g, X.t + 9, X) && await at(g, Y.t + 2, Y) && await at(g, Y.t + 9, Y) && await at(g, Y.t + Y.len + 3, X)) {
    const s5 = await state(g, day); quiet(`walking past "${X.name}" after "${Y.name}"`, s5); done(5);
    if (!(s5.pl && s5.pl.live)) { const made = await g.p.evaluate(i => window.__kairouteLiveTest.replan(i, {}), day.i); await settle(g.p); const s5b = await state(g, day);
      const again = [X, Y].filter(s => names(s5b.pl).includes(s.name)).map(s => s.name);
      if (!made || !s5b.pl.live) say('asked for walking past a stop stayed at before', `the re-plan was not made (${s5b.note.slice(0, 120)})`);
      else if (again.length) say('asked for walking past a stop stayed at before', `${again.map(n => `"${n}"`).join(' and ')}, stayed at, planned again`); } }
  else why[5] = g.why;
  // 2 and 3. on time, the app opened only on the way; then the traveler's own re-plan there
  await reopen(g, day);
  if (await shown(g, day, D) && await at(g, on, q)) { const s2 = await state(g, day); quiet('on time between stops, opened on the way', s2); done(2);
    if (!(s2.pl && s2.pl.live)) { const made = await g.p.evaluate(i => window.__kairouteLiveTest.replan(i, {}), day.i); await settle(g.p); const s3 = await state(g, day); done(3);
      if (!made || !s3.pl.live) say('asked for on the way', `the re-plan was not made (${s3.note.slice(0, 120)})`);
      else if (names(s3.pl).includes(X.name)) say('asked for on the way', `"${X.name}", whose visit the plan finished at ${clockOf(X.t + X.len)}, is planned again at ${clockOf(s3.pl.stops.find(s => s.name === X.name).t)} (asked at ${clockOf(on)})`); }
    else why[3] = 'the app had already re-planned by itself on the way (part 2, above)'; }
  else why[2] = why[3] = g.why;
  if (g.errs.length) say('errors', g.errs.slice(0, 2).join(' | ')); await g.ctx.close();
  // 6. stayed past the plan: the control
  const c = await openTrip(browser, url, name, true); let fired = null;
  if (!(await shown(c, day, D))) fired = { fail: c.why };
  else for (const m of [X.t + 2, X.t + 9, X.t + X.len - 1, X.t + X.len + 10, X.t + X.len + 20]) { if (!(await at(c, m, X))) { fired = { fail: c.why }; break; } const s6 = await state(c, day);
    if (s6.pl && s6.pl.live) { fired = { m, s6 }; break; } }
  if (!fired || !fired.fail) done(6); else why[6] = fired.fail;
  if (!fired) say('stayed past the plan', `no re-plan by itself at "${X.name}" 20 min past the plan's ${clockOf(X.t + X.len)} to leave it`);
  else if (!fired.fail) { const b = behindIn(fired.s6.note);
    if (fired.m !== X.t + X.len + 20) say('stayed past the plan', `re-planned by itself at ${clockOf(fired.m)}, before staying 15 min past the plan's time to leave (${fired.s6.note.slice(0, 120)})`);
    else if (b == null || Math.abs(b - 20) > 1) say('stayed past the plan', `the note says "${fired.s6.note.slice(0, 140)}", not about 20 min behind`);
    if (fired.s6.pl.endBy !== D.endBy) say('stayed past the plan', `the time to be back moved from ${clockOf(D.endBy)} to ${clockOf(fired.s6.pl.endBy)}`); }
  if (c.errs.length) say('errors', c.errs.slice(0, 2).join(' | ')); await c.ctx.close();
  // Every part on this day ran, or is said as not tested here (part 4 needs a visit of 25 minutes or more).
  for (const k of [1, 2, 3, 4, 5, 6]) if (!ran.has(k) && (k !== 4 || Z)) say(`part ${k}`, `NOT TESTED: ${why[k] || 'it did not run'}`);
  return { day, out, X, Y };
}
(async () => {
  if (!fs.existsSync(FILE)) { console.log(`FAIL no built app at ${FILE}`); process.exit(1); }
  const browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE)), url = srv.base + path.basename(FILE); const t0 = Date.now(), skipped = [];
  for (const name of TRIPS) { const r = await runDay(browser, url, name).catch(e => ({ day: null, out: [`error: ${name}: ${String(e.message || e).slice(0, 160)}`] }));
    if (!r.day && !r.out.length) { skipped.push(name); continue; }
    check(`${name}${r.day ? ` day ${r.day.i + 1} (${r.X.name} to ${r.Y.name})` : ''}: no re-plan or "behind" for a traveler on time; a re-plan, said as it is, for one who stays late`, !r.out.length, r.out.join('\n      ')); }
  console.log(`read ${daysRead} days (${skipped.length} trips with no two stops 300 m apart with time between: ${skipped.join(', ') || 'none'}); parts run: ${[1, 2, 3, 4, 5, 6].map(k => `${k}: ${parts[k] || 0}`).join(', ')}; ${moments} moments`);
  if (!daysRead) check('days read', false, 'NOT TESTED: no day had two stops far enough apart');
  for (const k of [1, 2, 3, 4, 5, 6]) if (daysRead && !parts[k]) check(`part ${k} ran`, false, 'NOT TESTED: no day could run it');
  // Its own proofs: a copy of the built app with one planted bug at a time, on the example trip and two saved trips.
  const days0 = daysRead, moments0 = moments; let planted = 0, caught = 0;
  if (!process.env.NO_PROOF) {
    const html = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'gps-replan-'));
    const PLANTS = [
      ['the re-plan by itself away from every stop, as it was live (E184)', 'if (near && quiet) {', 'if (!near && quiet) { const due = items.filter(i => i.time + 20 < now && !(d.live && (d.live.done || []).includes(i.place.id))).pop(); if (due && !(liveOn(d) && d.live.at > due.time)) { liveLastAuto[d.id] = Date.now(); replanNow(d, { auto: true, behind: now - due.time }); return; } } if (near && quiet) {', /^on time between stops/],
      ['a phone first seen at a stop taken as just arrived there (E184)', 'const stay = now - seenOf(d, near).first, behind = now - (near.time + durOf(near));', 'const stay = 99, behind = Math.max(now, seenOf(d, near).first + durOf(near)) - (near.time + durOf(near));', /^opened \d+ min into/],
      ['the stop the phone is at taken as the first planned stop near it, stays or not (E184)', 'return items.filter((i, k) => k >= been && hav(geoPos, i.place) <= km).sort((a, b) => hav(geoPos, a.place) - hav(geoPos, b.place))[0] || null;', 'return items.find(i => hav(geoPos, i.place) <= km) || null;', /^(asked for )?walking past/],
      ['no re-plan by itself for a traveler who stays late', 'if (behind > 15 && stay >= 15 &&', 'if (behind > 1e9 && stay >= 15 &&', /^stayed past the plan: no re-plan/],
      ['a re-plan asked for between stops planning the finished visit again (E184)', 'if (k >= 0 && (items[k].time + durOf(items[k]) <= now || beenAt(d, items[k]))) k++;', '', /^asked for on the way: .* is planned again/],
    ];
    const only = process.env.PLANTS ? new RegExp(process.env.PLANTS, 'i') : null; if (only) check(`proofs: only the planted bugs matching "${process.env.PLANTS}" were run`, false, 'NOT TESTED: a partial run');
    for (const [what, from, to, want] of PLANTS) { if (only && !only.test(what)) continue; planted++;
      const n = html.split(from).length - 1; if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle "${from.slice(0, 50)}" is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html'); let found = [], read = 0;
      for (const name of (process.env.PROOF_TRIPS || 'sample,g04-barcelona,g02-vienna').split(',')) { const r = await runDay(browser, s2.base + 'index.html', name).catch(e => ({ day: null, out: [] })); if (r.day) read++; found = found.concat(r.out.map(b => b.replace(/^([^:]+): [^:]+: /, '$1: '))); if (found.some(b => want.test(b))) break; }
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
