#!/usr/bin/env node
// Rule R-03 screen check, the countdown on the day itself (Dec 29, E189): on a day with a time to be back (a ship, a
// train or a plane), the countdown's leave-by, from wherever the traveler is, is never later than the plan's own way
// back allows, and the countdown card says the time it gives. On the built Beta 2, phone size, no internet, on every
// such day of the example trip and of every saved test trip:
//   A. at the day's last place ashore, by the plan's clock and with no position (a day with no stop or meal: at its
//      start), the leave-by is the day plan's own (the countdown before the day), or earlier when the way back is
//      timed on a listed departure;
//   B. at each other place of the day (its time + 5 min, no position), never later than the plans' own ride from there
//      (the app's ride hook, the ride layer the plans use) with the extra time the whole way back needs (the plans' rule,
//      written again here); with bags to collect or a cable car down on the way, never later than the plan's own time to
//      be at them either, less the ride; a way back timed on a listed departure is not judged here (counted);
//   C. the same with the phone's own position: beside the last place (within 150 m) the plan's own leave-by; at the
//      day's first place, the ride from the phone's own point;
//   D. the same with the spot chosen by hand on the card: the last place, and the first place;
//   E. the ride hook from the day's last place to its end is the plan's own ride back (on foot or not, and its minutes
//      less the plan's extra time for the whole way back), where that way back is one ride with no timetable;
//   F. after the last safe departure of a way back timed on a listed departure (a Naples ship day with a train back from
//      Pompeii on a stand-in timetable), the taxi back is the plans' own taxi with the extra time the whole way back
//      needs, and the card says that taxi time; with the phone on an island, where no road is known, the card gives a
//      next step on every kind of day with a time to be back (a ship day, a boarding day, a day leaving by ferry): the
//      next departure the timetable lists that can still be caught, said as not safe, with when it gets there by the
//      timetable's own times and whether that is after all aboard or the departure itself (or, with none listed, that a
//      later one is not confirmed), and whom to call (with no port agent's phone saved, where its number usually is:
//      never as a fact the trip doesn't hold, Dec 30, E196);
//   and on every moment the card says the leave-by the countdown gives (or, with no safe departure left, the taxi).
// Dec 29 (E189): on the day the countdown took the app's older estimate (no timetables, no island outlines, no extra
// time under half an hour) where the plans use their own ride layer, so at the day's last place it said to leave later
// than the plan on 78 of the 87 such places of the test trips: from Delos (Mykonos test trip) by taxi in 37 min, 3 h 41
// min later than the plan's boat back; from the Colosseum (example trip) 24 min later. On two test trips whose ship's pier
// stands on a mapped island, the ride layer took every ride back to the pier for a boat.
// Its own proofs: copies of the built app with one planted bug each (the older estimate; the plan's own leave-by at the
// last place only before the day; no extra time for the way back; the phone beside the last place, or the spot chosen
// there, counted as anywhere else; bags on the way without the whole way back's extra time; the pier on a mapped island
// read as across the water; the taxi after the last safe departure on the older road guess; the card saying another
// time; and with no road known after the last safe departure, Dec 30: no later departure named, whom to call only on a
// port day with the port agent's phone saved, a later departure's arrival without its ride, a later departure not said
// to be unsafe, nothing said when none is listed, where the port agent's number is said as a fact) must each fail it.
// Dec 30 (E194): a ship's day whose only listed pier is one nothing says ships tie up at, or one that is no pier by its
// name, is not planned on screen (the day asks where the ship docks), so it has no time to leave by to read; two of the
// planted bugs went blind that way (the AI rides thread's review). Such a day is read again on a copy of the trip where
// that pier is vouched for at the same point (a pier by the map's kind; a road, shop or office renamed as the town's
// cruise pier), and the planted bugs run on that copy: the pier keeps its point, so the day's rides start and end where
// they did.
// Usage: node tools/ui/day-leave-check.cjs [beta2-site/index.html]   TRIPS=sample,g10-dubrovnik (default: the example
//   trip and every saved test trip)   NO_PROOF=1 skips the proofs.   Exit 1 on any failure, or when a part ran on no day.
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
const FILE = path.resolve(process.argv[2] || 'beta2-site/index.html');
const CORPUS = path.join(__dirname, '..', 'beta2', 'corpus'); const { savedTrip } = require('../client/saved-trip.cjs');
const PHONE = { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' };
const corpusAll = () => fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')).sort();
const TRIPS = (process.env.TRIPS || 'sample,saved').split(',').flatMap(t => t === 'saved' ? corpusAll() : [t]).filter((t, i, a) => a.indexOf(t) === i && (t === 'sample' || corpusAll().includes(t)));
// The plans' rule for the extra time a way back to a ship, train or plane needs, written again here so that a change on
// either side shows (90-timeline.js E.slackFor, E.wayBackNeed): for the minutes ridden (walking counts for none), less
// the extra the rides already carry: under 10 none; under 30 half, in 5s, at most 15; from 30 on 30 %, in 5s, at least 15.
const slackFor = t => t < 10 ? 0 : t < 30 ? Math.min(15, Math.ceil(t / 2 / 5) * 5) : Math.max(15, Math.round(t * 0.3 / 5) * 5);
const wayNeed = rides => { const has = rides.reduce((a, x) => a + (+x.slack || 0), 0), base = rides.reduce((a, x) => a + (x.mode === 'walk' ? 0 : +x.min || 0), 0) - has; return Math.max(0, slackFor(base) - has); };
const hm = m => m == null || !Number.isFinite(m) ? String(m) : String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(Math.round(m % 60)).padStart(2, '0');
// A clock time as the page may write it ("16:32" or "4:32 pm", the traveler's way), and a length ("1 h 5 min").
const clocks = m => { m = Math.round(m); const h = ((Math.floor(m / 60) % 24) + 24) % 24, mm = String(((m % 60) + 60) % 60).padStart(2, '0'); return [String(h).padStart(2, '0') + ':' + mm, `${h % 12 || 12}:${mm} ${h < 12 ? 'am' : 'pm'}`]; };
const durTxt = m => { m = Math.round(m); if (m < 60) return m + ' min'; const h = Math.floor(m / 60), r = m % 60; return h + ' h' + (r ? ' ' + r + ' min' : ''); };
const SEED = seed => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  if (seed) { ls.setItem('b2:wayside.trip2', seed.trip); ls.setItem('b2:wayside.cities', seed.cities); }
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
// A trip's listed piers the app plans nothing from (E194: one nothing says ships tie up at, or no pier by its name), by
// trip: the days, and each pier vouched for on a copy at the same point: a pier's map kind, or in place of a road, shop or
// office, a stand-in named as a cruise pier (the countdown is what this check reads, wherever the pier is vouched for).
const VOUCH = {};
const vouch = V => t => { for (const c of Object.values(t.cities || {})) if (c && c.starts && Array.isArray(c.starts.cruise))
  c.starts.cruise = c.starts.cruise.map(x => { const v = x && V.piers.find(y => y.name === x.name); if (!v) return x;
    return Object.assign({}, x, { kind: 'pier' }, v.np ? { name: `${String(c.city || c.name || 'The port').split(/[,(]/)[0].trim()} cruise pier` } : {}); }); };
const res = [], NT = [], NOPLAN = new Set(); const RAN = { A: 0, B: 0, C: 0, D: 0, D2: 0, D3: 0, E: 0, F: 0, card: 0, Fnext: 0, Flater: 0, Fnone: 0 }; const D2AT = []; const SAME = { A: 0, B: 0 }, VIA = { n: 0, own: 0, at: [] }; let days0 = 0, timedSkip = 0, fromStart = 0;
const check = (name, ok, why) => { res.push({ name, ok }); if (!ok || process.env.VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };
const ready = async p => { for (let w = 0; w < 60; w++) { if (await p.evaluate(() => !!(window.__kairouteDays && window.__kairouteDays().length && window.__kairouteLiveTest && window.__kairouteLiveTest.leaveFacts)).catch(() => false)) return true; await p.waitForTimeout(100); } return false; };
// A trip as the app keeps it (the shared loader, E181), with the phone's position allowed or not.
async function openTrip(browser, url, name, gps, edit) {
  const ctx = await browser.newContext(Object.assign({}, PHONE, gps ? { permissions: ['geolocation'] } : {}));
  const t = name === 'sample' ? null : savedTrip(name, { id: 'dayleave-' + name }); if (t && edit) edit(t);
  await ctx.addInitScript(SEED, t ? { trip: JSON.stringify(t.trip), cities: JSON.stringify(t.cities) } : null);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  await p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); // before every test trip
  await p.goto(url); const ok = await ready(p); await p.waitForTimeout(600);
  if (name === 'sample') { const s = p.locator('[data-act="loadsample"]').first(); if (await s.isVisible().catch(() => false)) { await s.click(); await p.waitForTimeout(3000); } }
  for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
  return { ctx, p, errs, ok };
}
// The countdown at one moment: the hook's reading, and the card as the page shows it (its words after the tick).
const readAt = (p, i) => p.evaluate(k => { const L = window.__kairouteLiveTest, a = L.alarm(k), r = L.ride(k), tx = id => { const e = document.getElementById(id); return e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; };
  return { a, r: r && r.ride, sub: tx('cdSub'), msg: tx('cdMsg'), big: tx('cdBig') }; }, i);
const goDay = (p, i) => p.evaluate(k => { window.__kairouteGo('day', k); }, i).then(() => p.waitForTimeout(150));
// The card's spot picker as a traveler uses it: the card opened, "Count from another spot" opened, and the spot picked by
// its line in the list (0 is "Wherever the plan says", n the day's nth place). True, or why it could not be done.
const pickSpot = (p, n) => (async () => { if (!(await p.evaluate(() => { const c = document.getElementById('cdCard'); return !!(c && c.open); }))) await p.locator('#cdCard > summary').first().click({ timeout: 3000 });
  if (!(await p.locator('#cdWhere').first().isVisible().catch(() => false))) await p.locator('#cdCard details.cdwhere:has(#cdWhere) > summary').first().click({ timeout: 3000 });
  await p.selectOption('#cdWhere', { index: n }, { timeout: 3000 }); return true; })().catch(e => String(e.message || e).slice(0, 120));
// Back to "Wherever the plan says", and made sure of (Dec 31, E209: a reset that failed without a word left the spot
// chosen, and the countdown counted from it on the next day read). True, or why it could not be done.
async function unpick(p, i) { let why = 'the countdown still counts from the spot chosen';
  for (let n = 0; n < 2; n++) { const r = await pickSpot(p, 0); if (r !== true) why = r; await p.waitForTimeout(150);
    if (await p.evaluate(k => { const x = window.__kairouteLiveTest.alarm(k); return !x || x.src !== 'chosen'; }, i).catch(() => false)) { await p.evaluate(() => { const c = document.getElementById('cdCard'); if (c) c.open = false; }); return true; } }
  return why; }
// A day as a step in the phone's history: the app records a screen once the work after drawing it is done (seconds after
// a day is first shown, here), and redraws in a row before that are one step, so the next day is shown only once this one
// is recorded (else Back skips it).
const stepIs = (p, i) => p.waitForFunction(k => !!(history.state && history.state.a === k), i, { timeout: 30000, polling: 100 }).then(() => true, () => false);
const cardDay = p => p.evaluate(() => { const e = document.querySelector('#cdCard .cdday'); return e ? e.textContent.trim() : ''; });
// D2 and D3 (Dec 31, E209): the spot chosen on a day's card is that place, on that day. It was kept as its number in the
// card's list for the whole app.
// D2: a spot chosen on one day, then the phone's Back button to the day before: that day counts from its own plan, and
// its picker says "Wherever the plan says". The pair is two days with the same place on both lists where the trip has
// one (that place chosen on the other day), else the first two days read.
// D3: "Running late? Re-plan from now" with the day's first place chosen while the plan has the traveler two places on:
// the re-plan starts from the spot chosen, and the countdown after it counts from there (the list is shorter after a
// re-plan, so the same number was a place further on).
async function chosenStays(p, todo, out) {
  const key = x => x.type + '|' + x.name; let A = null, B = null, s = null;
  for (const a of todo) { for (const b of todo) if (!s && a !== b) { const x = a.F.places.find(y => b.F.places.some(z => key(z) === key(y))); if (x) { A = a; B = b; s = x; } } if (s) break; }
  const same = !!s; if (!s && todo.length >= 2) { A = todo[1]; B = todo[0]; s = A.F.places[Math.min(1, A.F.places.length - 1)] || null; }
  if (A && B && s) { const w = `D2 ${A.where}, the spot "${s.name}" chosen, then the phone's Back button to day ${B.i + 1}${same ? ', which has the same place on its list' : ''}`;
    await p.clock.setFixedTime(A.T(s.t + 5)); await goDay(p, B.i); const okB = await stepIs(p, B.i), dayB = await cardDay(p); await goDay(p, A.i); const okA = await stepIs(p, A.i);
    const r = okA && okB ? await pickSpot(p, A.F.places.indexOf(s) + 1) : `the phone's history never recorded day ${okB ? A.i + 1 : B.i + 1}: its last step is ${await p.evaluate(() => JSON.stringify(history.state) + ' of ' + history.length)}`; await p.waitForTimeout(150);
    const a = r === true ? await p.evaluate(k => window.__kairouteLiveTest.alarm(k), A.i) : null;
    if (r !== true || !a || a.src !== 'chosen' || a.from !== s.name) NT.push(`${w}: the spot could not be chosen (${r !== true ? r : a ? `the countdown counts from "${a.from}" (${a.src})` : 'no countdown'})`);
    else { await p.evaluate(() => { const c = document.getElementById('cdCard'); if (c) c.open = false; }); await p.goBack().catch(() => {}); await p.waitForTimeout(500);
      const now = await cardDay(p), st = await p.evaluate(k => { const x = window.__kairouteLiveTest.alarm(k), e = document.getElementById('cdWhere'); return { src: x ? x.src : null, from: x ? x.from : null, pick: e && e.selectedIndex >= 0 ? e.options[e.selectedIndex].text : null }; }, B.i);
      if (!dayB || now !== dayB) NT.push(`${w}: Back did not show day ${B.i + 1} (the card says "${now}", day ${B.i + 1}'s says "${dayB}")`);
      else { RAN.D2++; if (same) D2AT.push(`${A.where} ("${s.name}", then day ${B.i + 1})`);
        if (st.src === 'chosen') out.push(`${w}: day ${B.i + 1} counts from "${st.from}" (chosen), a spot nobody chose on it`);
        if (st.pick !== 'Wherever the plan says') out.push(`${w}: day ${B.i + 1}'s picker shows "${st.pick}", not "Wherever the plan says"`); }
      await goDay(p, A.i); const u = await unpick(p, A.i); if (u !== true) out.push(`${w}: the spot chosen could not be set back to "Wherever the plan says" (${u})`); } }
  const D = todo.find(x => x.F.places.length >= 3) || todo.find(x => x.F.places.length >= 2); if (!D) return;
  const s3 = D.F.places[0], on = D.F.places[Math.min(2, D.F.places.length - 1)], w = `D3 ${D.where}, "Running late? Re-plan from now" at ${hm(on.t + 5)} with the spot "${s3.name}" chosen (the plan has the traveler at ${on.name})`;
  await p.clock.setFixedTime(D.T(on.t + 5)); await goDay(p, D.i); const r = await pickSpot(p, 1); await p.waitForTimeout(150);
  const a = r === true ? await p.evaluate(k => window.__kairouteLiveTest.alarm(k), D.i) : null;
  if (r !== true || !a || a.src !== 'chosen' || a.from !== s3.name) { NT.push(`${w}: the spot could not be chosen (${r !== true ? r : a ? `the countdown counts from "${a.from}" (${a.src})` : 'no countdown'})`); return; }
  const btn = p.locator('#cdCard [data-act="livereplan"]').first(); if (!(await btn.isVisible().catch(() => false))) await p.locator('#cdCard > summary').first().click({ timeout: 3000 }).catch(() => {});
  const c = await btn.click({ timeout: 3000 }).then(() => true, e => String(e.message || e).slice(0, 120)); await p.waitForTimeout(400);
  if (c !== true) { NT.push(`${w}: the re-plan button could not be pressed (${c})`); return; }
  const R = await readAt(p, D.i), made = await p.evaluate(k => { const x = window.__kairouteLiveTest.plan(k); return !!(x && x.live); }, D.i); RAN.D3++;
  if (R.a.from !== s3.name) out.push(`${w}: after the re-plan${made ? '' : ' (it could not be made)'} the countdown counts from "${R.a.from}" (${R.a.src}), not from the spot chosen`); else cardSays(R, w, out);
  await unpick(p, D.i); }
const rideNow = (p, i, a, b) => p.evaluate(([k, a, b]) => { const r = window.__kairouteRideNow(k, a, b); if (!r) return null;
  const tx = r.kind === 'taxi' ? r : (r.options || []).find(o => o.kind === 'taxi');
  return { min: r.min, slack: r.slack || 0, mode: r.mode, kind: r.kind, how: r.how, taxi: tx && Number.isFinite(tx.min) ? { min: tx.min, slack: tx.slack || 0 } : null }; }, [i, a, b]);
// The latest the countdown may say from a place (B, C, D): the plans' own rides from there through the day's last steps,
// with the extra time the whole way back needs; with bags or a cable car on the way, never later than the plan's own
// time to be at them either.
async function bound(p, i, F, at, laBags) {
  const T = F.tail, via = T.length > 1 && T[0].fixed;
  if (!via) { const R = await rideNow(p, i, at, T[T.length - 1]); if (!R || !Number.isFinite(R.min)) return null;
    return { by: F.endBy - (R.min + wayNeed([R])), says: `${R.how} ${R.min} min + ${wayNeed([R])} min extra` }; }
  const R1 = await rideNow(p, i, at, T[0]); if (!R1 || !Number.isFinite(R1.min)) return null;
  const R2 = []; for (let k = 0; k + 1 < T.length; k++) { const r = await rideNow(p, i, T[k], T[k + 1]); if (!r || !Number.isFinite(r.min)) return null; R2.push(r); }
  const steps = T.slice(0, -1).reduce((a, q) => a + (q.fixed ? q.minutes || 0 : 0), 0), nd = wayNeed([R1, ...R2]), after = steps + R2.reduce((a, r) => a + r.min, 0) + nd;
  const goBy = Math.min(Number.isFinite(laBags) ? laBags : Infinity, F.endBy - after); VIA.n++; if (F.endBy - after < (Number.isFinite(laBags) ? laBags : Infinity)) { VIA.own++; VIA.at.push(`${at.name} to ${T[0].name}`); }
  return { by: goBy - R1.min, says: `${R1.how} ${R1.min} min to ${T[0].name}, then ${after} min on with ${nd} min extra${Number.isFinite(laBags) ? `, the plan's own time there ${hm(laBags)}` : ''}` };
}
// The card says the leave-by the countdown gives (or, with no safe departure left, the taxi time).
function cardSays(R, where, out) {
  if (R.a.leaveBy == null) return; RAN.card++;
  const text = (R.sub + ' ' + R.msg).toLowerCase();
  if (R.r && R.r.none) { if (!text.includes(durTxt(R.r.taxiMin))) out.push(`${where}: the card does not say the taxi time back the countdown counts on (${durTxt(R.r.taxiMin)}): "${R.sub.slice(0, 160)}"`); return; }
  const has = t => clocks(R.a.leaveBy).some(c => t.toLowerCase().includes(c));
  if (!has(R.sub)) out.push(`${where}: the card does not say the countdown's leave-by ${hm(R.a.leaveBy)}: "${R.sub.slice(0, 200)}"`);
  // (the banner on the day: "You have time. Leave X by 4:32 pm." says the same time when it gives one)
  const m = /\bLeave\b[^.]*\bby (\d{1,2}:\d{2}(?: ?[ap]m)?)/i.exec(R.msg); if (m && !has(m[1])) out.push(`${where}: the card's banner says leave by ${m[1]}, the countdown ${hm(R.a.leaveBy)}: "${R.msg.slice(0, 160)}"`);
}
// F: a way back timed on listed departures, after its last safe departure. No saved test trip has a listed departure
// without the helper, so ship days in Naples with a train back whose departures come from a stand-in helper (as
// tools/ways/next-departure-check.cjs does: the check's own timetable, never shown as real): from Pompeii (a long day,
// the taxi back with its own extra time) and from Pozzuoli (a morning call). On them: the taxi back the card says at the
// day's last place (F1); the way back by road from other places as the countdown works it out (F2: from a street in town,
// a short taxi with the extra time a short way back needs; from an island, no taxi and no road time, E191); and the
// phone on an island after the last safe train (F3: the card gives no taxi by road, E191, and a next step: Dec 30, the
// E191 review). The morning call's train back is also given on a boarding day (its timetable ending with the last safe
// train) and on a day leaving Naples by ferry, from the same pier.
const NAPLES = { id: 't-day-leave', name: 'Day leave check', active: 1, style: 'mix', prefs: { pace: 'moderate', walk: 'medium', interests: [], party: 2, lang: 'English' }, lodging: {},
  days: [{ id: 'n0', date: '2027-07-11', destination: 'At sea', type: 'sea', selected: null },
    { id: 'n1', date: '2027-07-12', destination: 'Naples', destOrig: 'Naples, Italy', cityKey: 'naples', type: 'port', portArrive: '07:00', allAboard: '18:30', tender: false, startTime: '07:30', selected: [] },
    { id: 'n2', date: '2027-07-13', destination: 'At sea', type: 'sea', selected: null }] };
const PIER = [40.8386, 14.2555], LEAD = 6, DUR = 40;
// (a street in town about 3 km from the pier, and a point on Procida, an island the places file maps with no way on foot)
const TOWN = { name: 'Capodimonte (a street in town)', lat: 40.8670, lng: 14.2507 }, ISLE = { name: 'Procida (an island)', lat: 40.7620, lng: 14.0240 };
const SCEN = {
  'naples-train': { where: 'F Naples (a train back from Pompeii on a stand-in timetable)', sight: 'pompeii-far', aboard: '18:30', a: [40.75, 14.487], first: 365, every: 30, lead: LEAD, dur: DUR,
    from: 'Pompei Scavi Villa dei Misteri', mainTo: 'Napoli Garibaldi', km: 27, points: true },
  'naples-morning': { where: 'F Naples (a morning call, a train back from Pozzuoli on a stand-in timetable)', sight: 'pozzuoli-far', aboard: '12:30', a: [40.823, 14.121], first: 420, every: 15, lead: 5, dur: 25,
    from: 'Pozzuoli', mainTo: 'Napoli Garibaldi', km: 14, isle: true },
  'naples-embark': { where: 'F Naples (a boarding day, a train back from Pozzuoli on a stand-in timetable ending with the last safe train)', sight: 'pozzuoli-far', aboard: '13:30', day: { type: 'embark', noBags: true },
    a: [40.823, 14.121], first: 420, every: 15, end: 705, lead: 5, dur: 25, from: 'Pozzuoli', mainTo: 'Napoli Garibaldi', km: 14, isle: true },
  'naples-ferry': { where: 'F Naples (a day leaving by ferry from the pier, a train back from Pozzuoli on a stand-in timetable)', sight: 'pozzuoli-far', day: { type: 'departure', mode: 'ferry', time: '12:30', noBags: true },
    a: [40.823, 14.121], first: 420, every: 15, lead: 5, dur: 25, from: 'Pozzuoli', mainTo: 'Napoli Garibaldi', km: 14, isle: true } };
const trainOpt = (S, a, b) => { const deps = standIn(S);
  return { mode: 'train', kind: 'Train', label: 'Train 1 + 1 change', operator: '', from: S.from, to: 'Municipio', mainFrom: S.from, mainTo: S.mainTo, changes: 1,
    ride: S.dur - S.lead - 4, wait: 18, every: S.every, everySrc: 'timetable', everyN: deps.length, access: { how: 'walk', min: S.lead, km: 0.45 }, egress: { how: 'walk', min: 4, km: 0.3 },
    min: S.dur + 18, km: S.km, stops: 20, hours: '', fare: '', steps: ['Train: ' + S.from + ' to ' + S.mainTo + ', ' + (S.dur - S.lead - 10) + ' min', 'Metro 1: Garibaldi to Municipio, 6 min'], deps, kindDeps: deps, checked: '2026-12-07',
    path: [[a[1], a[0]], [b[1], b[0]]], fromPt: [a[1], a[0]], toPt: [b[1], b[0]], src: 'Transitous timetables (test)' }; };
// The stand-in timetable's departures (from 7:00 until 20:00, or until the scenario's last one).
function standIn(S) { const deps = []; for (let t = S.first; t <= (S.end || 1200); t += S.every) deps.push({ t, lead: S.lead, dur: S.dur }); return deps; }
const toM = s => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(s || '')); return m ? +m[1] * 60 + +m[2] : NaN; };
// F3's next step (Dec 30, the E191 review): with no safe departure left and no road known from here, the card names the
// next departure the timetable lists that the traveler can still catch from here (the plans' own ride to where it leaves
// from), said as not safe, with when it gets there by the timetable's own times (and the plan's own steps after it), and
// says whether that is after all aboard or the departure itself; with none listed, it says a later one is not confirmed;
// and on every kind of day it says whom to call.
const CALL = { port: /call the port agent now/i, embark: /call your cruise line now/i, flight: /call your airline now/i, train: /contact the train company now/i, ferry: /contact the ferry company now/i };
async function nextStep(p, S, day, G, tq, at, F, w, out) {
  const said = G.sub + ' ' + G.msg, says = m => clocks(m).some(c => said.toLowerCase().includes(c)), kind = day.type === 'departure' ? day.mode : day.type; RAN.Fnext++;
  if (!CALL[kind] || !CALL[kind].test(G.msg)) out.push(`${w}: the card gives no one to call (a ${kind} day): "${G.msg.slice(0, 220)}"`);
  // With no port agent's phone saved, where its number is is said as likely, never as a fact the trip doesn't hold (R-18, E196).
  else if (kind === 'port' && !day.portAgent && (!/usually in your cruise documents/i.test(G.msg) || /\bthe number is in your cruise documents/i.test(G.msg))) out.push(`${w}: with no port agent's phone saved, the card says where the number is as a fact: "${G.msg.slice(0, 220)}"`);
  const X0 = await rideNow(p, 1, { name: 'where you are', lat: ISLE.lat, lng: ISLE.lng }, at), extra = X0 && Number.isFinite(X0.min) ? X0.min : null;
  if (extra == null) { NT.push(`${w}: the ride hook gives no ride from the phone to ${at.name}, so the next departure is not tested`); return; }
  if (Math.abs((G.r.extra || 0) - extra) > 0.5) out.push(`${w}: the countdown takes ${G.r.extra} min from here to ${at.name}, where the plans' own ride is ${extra} min`);
  const want = standIn(S).find(x => x.t - x.lead - extra >= tq) || null, L = G.r.later;
  if (!want) { RAN.Fnone++;
    if (L) out.push(`${w}: the card names a later departure at ${hm(L.t)}, where the timetable lists none that can still be caught`);
    else if (!/no later \w+ is listed/i.test(said) || !/not confirmed/i.test(said)) out.push(`${w}: the timetable lists no later departure, and the card says nothing about one: "${said.slice(0, 220)}"`);
    return; }
  RAN.Flater++;
  const ti = F.back.findIndex(x => x.timed), after = ti < 0 ? 0 : F.back.slice(ti + 1).reduce((a, x) => a + x.min - (x.wayBack || 0), 0), arr = want.t - want.lead + want.dur + after;
  if (!L || Math.abs(L.t - want.t) > 0.5) { out.push(`${w}: the card names no later departure, where the timetable lists the ${hm(want.t)} one that can still be caught${L ? ` (it names ${hm(L.t)})` : ''}: "${said.slice(0, 220)}"`); return; }
  if (Math.abs(L.arr - arr) > 0.5) out.push(`${w}: the ${hm(want.t)} departure gets there at ${hm(L.arr)} by the countdown, where its own timetable gets there at ${hm(arr)}`);
  if (!says(want.t) || !says(arr)) out.push(`${w}: the card does not say when the ${hm(want.t)} departure leaves and gets there (${hm(arr)}): "${said.slice(0, 220)}"`);
  if (!/isn't safe|isn't confirmed/i.test(said)) out.push(`${w}: the card does not say the later departure isn't safe: "${said.slice(0, 220)}"`);
  const hard = kind === 'port' || kind === 'embark' ? toM(day.allAboard) : toM(day.time);
  if (Number.isFinite(hard) && arr > hard && !/after all aboard|after your/i.test(said)) out.push(`${w}: the ${hm(want.t)} departure gets there at ${hm(arr)}, after ${kind === 'port' || kind === 'embark' ? 'all aboard' : 'the departure'} at ${hm(hard)}, and the card does not say so: "${said.slice(0, 220)}"`);
}
// (the card's words on a taxi by road: "Take a taxi now: about 1 h by road", "Take a taxi to the ship now (about 1 h)")
const TAXI_SAID = /\btaxi\b[^.]*\babout\b|\bby road\b/i;
async function partF(browser, url, out, key) {
  const S = SCEN[key], trip = JSON.parse(JSON.stringify(NAPLES)); trip.days[1].allAboard = S.aboard; if (S.day) Object.assign(trip.days[1], S.day);
  const ctx = await browser.newContext(Object.assign({}, PHONE, { permissions: ['geolocation'] })), p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await ctx.addInitScript(t => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1'); ls.setItem('b2:wayside.trip2', t);
    ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} }, JSON.stringify(trip));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), async r => { const u = new URL(r.request().url()), H = { 'access-control-allow-origin': '*' };
    if (u.hostname === 'mock.test' && u.pathname === '/transit') { const body = JSON.parse(r.request().postData() || '{}');
      const results = (body.pairs || []).map(q => Math.abs(q.a[0] - S.a[0]) < 0.02 && Math.abs(q.a[1] - S.a[1]) < 0.03 && Math.abs(q.b[0] - PIER[0]) < 0.02 && Math.abs(q.b[1] - PIER[1]) < 0.02 ? { opts: [trainOpt(S, q.a, q.b)], partial: false } : { opts: [], partial: false });
      return r.fulfill({ contentType: 'application/json', headers: H, body: JSON.stringify({ results }) }); }
    if (u.hostname === 'mock.test' && u.pathname === '/status') return r.fulfill({ contentType: 'application/json', headers: H, body: '{"ok":true,"on":false,"left":0,"budget":0}' });
    return r.fulfill({ status: 503, headers: H, body: '{}' }); });
  await p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); await p.goto(url); await ready(p); await p.waitForTimeout(600);
  await p.evaluate(() => window.__kairouteMockHelper('https://mock.test', null, true));
  await p.evaluate(s => window.__kairouteEdit(1, { selected: [s], autoEmpty: false }), S.sight);
  await goDay(p, 1); const where = S.where;
  let F = null; for (let w = 0; w < 120; w++) { F = await p.evaluate(() => window.__kairouteLiveTest.leaveFacts(1)); if (F && F.back.some(x => x.timed)) break; await p.waitForTimeout(250); }
  if (!F || !F.back.some(x => x.timed)) { NT.push(`${where}: the plan never took the train back (${F ? F.back.map(x => x.how).join(', ') : 'no plan'})`); await ctx.close(); return; }
  const last = F.last && F.places.find(x => x.t === F.last.t && x.name === F.last.name);
  if (!last) { NT.push(`${where}: no last place to count from`); await ctx.close(); return; }
  const noon = Date.parse(trip.days[1].date + 'T12:00:00Z'); await p.clock.setFixedTime(new Date(noon));
  const now0 = await p.evaluate(() => (window.__kairouteLiveTest.alarm(1) || {}).now); if (!Number.isFinite(now0)) { NT.push(`${where}: the app gives no clock on the day`); await ctx.close(); return; }
  const T = m => new Date(noon + (m - now0) * 60e3), at = Object.assign({ name: last.name, lat: last.lat, lng: last.lng }, last.id != null ? { id: last.id } : {}), tgt = F.tail[F.tail.length - 1];
  await p.clock.setFixedTime(T(last.t + 5)); await goDay(p, 1); const R0 = await readAt(p, 1);
  if (!R0.r || !Number.isFinite(R0.r.lastLeave)) { NT.push(`${where}: at ${last.name} on the day the countdown is timed on no departure (${R0.a ? R0.a.ride : 'no countdown'})`); await ctx.close(); return; }
  const tq = Math.max(last.t + 5, R0.r.lastLeave + 5); await p.clock.setFixedTime(T(tq)); await goDay(p, 1); const R = await readAt(p, 1), w = `${where}, at ${last.name} at ${hm(tq)}, after the last safe departure`;
  // F1: at the day's last place, the taxi back the card says is the plans' own with their extra time.
  if (!R.r || !R.r.none) NT.push(`${w}: the way back still has a departure (${R.r ? 'next ' + hm(R.r.next) : 'none timed'}), so the taxi is not tested`);
  else { const X = await rideNow(p, 1, at, tgt);
    if (!X || !X.taxi) NT.push(`${w}: the ride hook has no taxi back, so the taxi is not tested`);
    else { RAN.F++; cardSays(R, w, out); const nd = wayNeed([{ mode: 'ride', min: X.taxi.min, slack: X.taxi.slack }]), by = F.endBy - (X.taxi.min + nd);
      if (R.a.leaveBy > by + 0.5 || Math.abs(R.r.taxiMin - (X.taxi.min + nd)) > 0.5) out.push(`${w}: the taxi back is said to take ${durTxt(R.r.taxiMin)} (leave by ${hm(R.a.leaveBy)}), where the plans' own taxi is ${X.taxi.min} min with ${nd} min extra (leave by ${hm(by)})`);
      if (R.r.noRoad || !TAXI_SAID.test(R.sub + ' ' + R.msg)) out.push(`${w}: on land the card gives no taxi by road: "${(R.sub + ' ' + R.msg).slice(0, 200)}"`); } }
  // F2: the way back by road from other places, as the countdown works it out after the last safe departure.
  if (S.points) for (const [pt, water] of [[TOWN, false], [ISLE, true]]) {
    const T2 = await p.evaluate(([k, h]) => window.__kairouteLiveTest.taxiBack(k, h), [1, pt]), w2 = `${where}: the way back by road from ${pt.name}`; RAN.F++;
    if (!T2) { out.push(`${w2}: the countdown gives none`); continue; }
    if (water) { if (!T2.noRoad || T2.min != null) out.push(`${w2}: across the water, the countdown gives a taxi by road of ${T2.min} min`); continue; }
    const X2 = await rideNow(p, 1, pt, tgt);
    if (T2.noRoad || !X2 || !X2.taxi) { out.push(`${w2}: ${T2.noRoad ? 'no road is said, where the plans ride a taxi' : 'the ride hook has no taxi'}`); continue; }
    const nd2 = wayNeed([{ mode: 'ride', min: X2.taxi.min, slack: X2.taxi.slack }]);
    if (Math.abs(T2.min - (X2.taxi.min + nd2)) > 0.5) out.push(`${w2}: the taxi back is ${T2.min} min, where the plans' own taxi is ${X2.taxi.min} min with ${nd2} min extra for the way back`);
    if (!nd2) NT.push(`${w2}: the plans' taxi from there is ${X2.taxi.min} min with its own extra time, so the extra time on a short taxi is not tested`); }
  // F3: the phone on an island after the last safe departure: the card gives no taxi by road and says why.
  if (S.isle) { await ctx.setGeolocation({ latitude: ISLE.lat, longitude: ISLE.lng, accuracy: 10 });
    await p.evaluate(() => { window.__kairouteGo('day', 1); document.dispatchEvent(new Event('visibilitychange')); });
    let fresh = false; for (let k = 0; k < 40 && !fresh; k++) { fresh = await p.evaluate(() => { const x = window.__kairouteLiveTest.geo(); return !!(x && x.fresh); }); if (!fresh) await p.waitForTimeout(100); }
    await goDay(p, 1); const G = await readAt(p, 1), w3 = `${where}: the phone on ${ISLE.name} at ${hm(tq)}, after the last safe departure`;
    if (!fresh || !G.a || G.a.src !== 'GPS') NT.push(`${w3}: ${fresh ? `the countdown counts from "${G.a ? G.a.from : '?'}" (${G.a ? G.a.src : 'no countdown'})` : 'the position never reached the app'}`);
    else if (!G.r || !G.r.none) NT.push(`${w3}: the countdown finds a departure still to catch (${G.r ? 'next ' + hm(G.r.next) : 'none timed'})`);
    else { RAN.F++; const said = G.sub + ' ' + G.msg;
      if (!G.r.noRoad || G.r.taxiMin != null || TAXI_SAID.test(said)) out.push(`${w3}: the card gives a taxi by road from across the water: "${said.slice(0, 220)}"`);
      else if (!/no road/i.test(said)) out.push(`${w3}: the card does not say that no road is known from here: "${said.slice(0, 220)}"`);
      else await nextStep(p, S, trip.days[1], G, tq, at, F, w3, out); } }
  if (errs.length) out.push(`${where}: errors in the app: ${errs.slice(0, 2).join(' | ')}`); await ctx.close(); }
async function runTrip(browser, url, name, opt = {}) {
  if (SCEN[name]) { const out = []; await partF(browser, url, out, name); return { out, n: 1 }; }
  const out = [], o = await openTrip(browser, url, name, false, opt.edit), p = o.p;
  if (!o.ok) { await o.ctx.close(); return { out: [`${name}: the app never got ready`], n: 0 }; }
  const days = await p.evaluate(() => window.__kairouteDays()), todo = [];
  for (let i = 0; i < days.length; i++) { const d = days[i]; if (!/^(port|embark|departure)$/.test(d.type) || (opt.days && !opt.days.includes(i))) continue;
    const where = `${name} day ${i + 1}${opt.edit ? ' (its pier vouched for)' : ''}`;
    await p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); await goDay(p, i);
    const pre = await p.evaluate(k => ({ a: window.__kairouteLiveTest.alarm(k), F: window.__kairouteLiveTest.leaveFacts(k) }), i).catch(e => ({ err: String(e).slice(0, 120) }));
    // A day the app plans nothing on (offline its pier can't be found, or the place has no guide yet): nothing to count
    // from, so the day gives no time to leave by (one with no plan behind it would be made up).
    if (pre && !pre.err && !pre.a) { const said = await p.evaluate(() => { const v = document.getElementById('view'), c = document.getElementById('cdCard'); return { text: v ? v.innerText.replace(/\s+/g, ' ').trim() : '', card: !!(c && c.offsetParent) }; }).catch(() => ({ text: '', card: false }));
      NOPLAN.add(where); if (said.card || /\bleave\b[^.]{0,60}\bby\b/i.test(said.text)) out.push(`${where}: the app plans nothing on the day, yet the day gives a time to leave by: "${said.text.slice(0, 160)}"`);
      // Its piers as the app reads them: one nothing says ships tie up at, or no pier by its name (and none across the
      // water), is vouched for on a copy, so the countdown on that day is read too (E194).
      if (!opt.edit && !opt.only) { const L = await p.evaluate(k => window.__kairoutePierAcross ? window.__kairoutePierAcross(k) : [], i).catch(() => []), v = (L || []).filter(x => x && (x.noBerth || x.notPier));
        if (v.length && (L || []).every(x => !x.across)) { const V = VOUCH[name] = VOUCH[name] || { days: [], piers: [] }; V.days.push(i); for (const x of v) if (!V.piers.some(y => y.name === x.name)) V.piers.push({ name: x.name, np: !!x.notPier }); } }
      continue; }
    if (!pre || pre.err || !pre.a || !pre.F || pre.a.leaveBy == null || !pre.F.tail.length) { const said = await p.evaluate(() => { const v = document.getElementById('view'); return v ? v.innerText.replace(/\s+/g, ' ').trim().slice(0, 140) : ''; }).catch(() => '');
      NT.push(`${where}: no countdown before the day (${pre && pre.err ? pre.err : !pre || !pre.a ? 'no plan' : 'no leave-by'}; the day's page says: "${said}")`); continue; }
    const noon = Date.parse(d.date + 'T12:00:00Z'); await p.clock.setFixedTime(new Date(noon));
    const now0 = await p.evaluate(k => { const a = window.__kairouteLiveTest.alarm(k); return a ? a.now : null; }, i);
    if (!Number.isFinite(now0)) { NT.push(`${where}: the app gives no clock on the day itself`); continue; }
    const T = m => new Date(noon + (m - now0) * 60e3), F = pre.F, before = pre.a.leaveBy, laBags = pre.a.via != null && F.leaveAt && Number.isFinite(F.leaveAt.bags) ? F.leaveAt.bags : null;
    const last = F.last && (F.last.type === 'stop' || F.last.type === 'meal') ? F.places.find(x => x.t === F.last.t && x.name === F.last.name) || null : null;
    const moments = F.places.length ? F.places : F.start != null ? [{ start: true, name: 'the start', t: F.start }] : [];
    if (!moments.length) { NT.push(`${where}: no place and no start time to count from`); continue; }
    days0++; todo.push({ i, where, d, T, F, before, laBags, last, first: F.places[0] || null });
    const tgt = F.tail[F.tail.length - 1], at = x => x.start ? null : Object.assign({ name: x.name, lat: x.lat, lng: x.lng }, x.id != null ? { id: x.id } : {});
    for (const x of moments) { if (opt.only && !opt.only.includes('AB')) break;
      await p.clock.setFixedTime(T(x.t + 5)); await goDay(p, i); const R = await readAt(p, i), w = `${where} at ${x.name} (${hm(x.t)}${x === last || x.start ? ', the last place' : ''})`;
      if (R.a.src !== 'plan') { out.push(`${w}: the countdown counts from "${R.a.from}" (${R.a.src}), not from the plan's place, with no position and no spot chosen`); continue; }
      cardSays(R, w, out);
      if (x === last || x.start) { RAN.A++; if (x.start) fromStart++; if (R.a.leaveBy > before) out.push(`A ${w}: on the day the countdown says leave by ${hm(R.a.leaveBy)} (${R.a.ride}), later than the day plan's own ${hm(before)} (${pre.a.ride})`); else if (R.a.leaveBy === before) SAME.A++; continue; }
      if (R.a.timed) { timedSkip++; continue; }
      const B = await bound(p, i, F, at(x), laBags); if (!B) { NT.push(`${w}: the ride hook gives no ride from there`); continue; }
      RAN.B++; if (R.a.leaveBy > B.by + 0.5) out.push(`B ${w}: the countdown says leave by ${hm(R.a.leaveBy)} (${R.a.ride}; ${R.a.legSrc}), later than ${hm(B.by)} from the plans' own ride back (${B.says})`); else if (Math.abs(R.a.leaveBy - B.by) <= 0.5) SAME.B++; }
    // D: the spot chosen by hand on the card (the picker shows while there is no position).
    if (!opt.only || opt.only.includes('D')) for (const [pick, clock, isLast] of [[last, F.places[0], true], [F.places[0], last, false]]) {
      if (!pick || !clock || (!isLast && pick === last)) continue;
      const k = F.places.indexOf(pick); await p.clock.setFixedTime(T(clock.t + 5)); await goDay(p, i);
      const w = `D ${where}, the spot "${pick.name}" chosen at ${hm(clock.t + 5)}`;
      const opened = await pickSpot(p, k + 1);
      if (opened !== true) { out.push(`${w}: the spot could not be chosen on the card (${opened})`); continue; }
      await p.waitForTimeout(150); const R = await readAt(p, i);
      if (R.a.src !== 'chosen' || R.a.from !== pick.name) out.push(`${w}: the countdown counts from "${R.a.from}" (${R.a.src}), not from the spot chosen`);
      else { cardSays(R, w, out); RAN.D++;
        if (isLast) { if (R.a.leaveBy > before) out.push(`${w}: leave by ${hm(R.a.leaveBy)} (${R.a.ride}), later than the day plan's own ${hm(before)} from there`); }
        else if (!R.a.timed) { const B = await bound(p, i, F, at(pick), laBags); if (B && R.a.leaveBy > B.by + 0.5) out.push(`${w}: leave by ${hm(R.a.leaveBy)} (${R.a.ride}), later than ${hm(B.by)} from the plans' own ride back (${B.says})`); } }
      const u = await unpick(p, i); if (u !== true) out.push(`${w}: the spot chosen could not be set back to "Wherever the plan says" (${u})`); }
    // E: the ride layer from the last place to the end is the plan's own ride back.
    if ((!opt.only || opt.only.includes('E')) && last && F.tail.length === 1 && F.back.length === 1 && !F.back[0].timed) {
      const P0 = F.back[0], R = await rideNow(p, i, at(last), tgt);
      if (!R) NT.push(`E ${where}: the ride hook gives no ride from ${last.name}`);
      else { RAN.E++; const want = P0.min - (P0.wayBack || 0), walkP = P0.mode === 'walk', walkR = R.mode === 'walk';
        if (walkP !== walkR || Math.abs(R.min - want) > 0.5) out.push(`E ${where}: the ride layer gives ${R.how} ${R.min} min from ${last.name} back to ${tgt.name}, where the plan's own ride back is ${P0.how} ${want} min (${P0.min} with ${P0.wayBack || 0} min extra for the way back)`); } } }
  if ((!opt.only || opt.only.includes('D')) && todo.length) await chosenStays(p, todo, out);
  if (o.errs.length) out.push(`${name}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close();
  // C: the phone's own position, beside the last place and at the first place.
  if ((!opt.only || opt.only.includes('C')) && todo.length) { const g = await openTrip(browser, url, name, true, opt.edit), q = g.p;
    for (const D of todo) for (const [x, isLast] of [[D.last, true], [D.first, false]]) {
      if (!x || (!isLast && x === D.last)) continue; const pos = { lat: x.lat + 0.0003, lng: x.lng }; // about 33 m north
      await q.clock.setFixedTime(D.T(x.t + 5)); await g.ctx.setGeolocation({ latitude: pos.lat, longitude: pos.lng, accuracy: 10 });
      await q.evaluate(k => { window.__kairouteGo('day', k); document.dispatchEvent(new Event('visibilitychange')); }, D.i);
      let fresh = false; for (let w = 0; w < 40 && !fresh; w++) { fresh = await q.evaluate(() => { const x = window.__kairouteLiveTest.geo(); return !!(x && x.fresh); }); if (!fresh) await q.waitForTimeout(100); }
      await goDay(q, D.i); const R = await readAt(q, D.i), w = `C ${D.where}, the phone ${isLast ? 'beside the last place' : 'at the first place'} ${x.name} at ${hm(x.t + 5)}`;
      if (!fresh || R.a.src !== 'GPS') { NT.push(`${w}: ${fresh ? `the countdown counts from "${R.a.from}" (${R.a.src})` : 'the position never reached the app'}`); continue; }
      RAN.C++; cardSays(R, w, out);
      if (isLast) { if (R.a.leaveBy > D.before) out.push(`${w}: leave by ${hm(R.a.leaveBy)} (${R.a.ride}), later than the day plan's own ${hm(D.before)}`); }
      else if (!R.a.timed) { const B = await bound(q, D.i, D.F, { name: 'where you are', lat: pos.lat, lng: pos.lng }, D.laBags); if (B && R.a.leaveBy > B.by + 0.5) out.push(`${w}: leave by ${hm(R.a.leaveBy)} (${R.a.ride}), later than ${hm(B.by)} from the plans' own ride back from the phone's point (${B.says})`); } }
    if (g.errs.length) out.push(`${name}: errors in the app with a position: ${g.errs.slice(0, 2).join(' | ')}`); await g.ctx.close(); }
  return { out, n: todo.length };
}
(async () => {
  if (!fs.existsSync(FILE)) { console.log(`FAIL no built app at ${FILE}`); process.exit(1); }
  const browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE)), url = srv.base + path.basename(FILE); const t0 = Date.now(), none = [];
  for (const name of TRIPS) { const r = await runTrip(browser, url, name).catch(e => ({ out: [`error: ${name}: ${String(e.message || e).slice(0, 200)}`], n: 0 }));
    if (!r.n) none.push(name);
    check(`${name}: on the day, the countdown never says to leave later than the plan's own way back allows`, !r.out.length, r.out.slice(0, 8).join('\n      ')); }
  // The days the app plans nothing on for their pier (E194), on a copy where that pier is vouched for at the same point.
  for (const [name, V] of Object.entries(VOUCH)) { const r = await runTrip(browser, url, name, { edit: vouch(V), days: V.days }).catch(e => ({ out: [`error: ${name}: ${String(e.message || e).slice(0, 200)}`], n: 0 }));
    if (r.n) { const k = none.indexOf(name); if (k >= 0) none.splice(k, 1); }
    if (r.n < V.days.length) NT.push(`${name}: with its pier vouched for, ${V.days.length - r.n} of its days ${V.days.map(i => i + 1).join(', ')} still give no countdown to read`);
    check(`${name}, its pier vouched for (day ${V.days.map(i => i + 1).join(', ')}): on the day, the countdown never says to leave later than the plan's own way back allows`, !r.out.length, r.out.slice(0, 8).join('\n      ')); }
  for (const k of Object.keys(SCEN)) { const r = await runTrip(browser, url, k).catch(e => ({ out: [`error: ${SCEN[k].where}: ${String(e.message || e).slice(0, 200)}`] }));
    check(`${SCEN[k].where}: after its last safe departure, the taxi back with the plans' own extra time, and none by road from across the water, where the card gives a next step`, !r.out.length, r.out.slice(0, 4).join('\n      ')); }
  const real = { days: days0, ran: Object.assign({}, RAN), same: Object.assign({}, SAME), timed: timedSkip, nt: NT.length, via: Object.assign({}, VIA), start: fromStart, noPlan: [...NOPLAN] };
  console.log(`${real.noPlan.length} days the app plans nothing on here, each giving no time to leave by${real.noPlan.length ? ': ' + real.noPlan.join(', ') : ''}`);
  const vd = Object.values(VOUCH).reduce((a, V) => a + V.days.length, 0);
  console.log(`${vd} of them read again on a copy where the pier is vouched for at the same point (E194)${vd ? ': ' + Object.entries(VOUCH).map(([n, V]) => `${n} day ${V.days.map(i => i + 1).join(', ')} (${V.piers.map(x => x.name + (x.np ? ', a stand-in for it' : ', a pier by its map kind')).join('; ')})`).join('; ') : ''}`);
  console.log(`read ${real.days} days with a time to be back (none on ${none.length} trips${none.length ? ': ' + none.join(', ') : ''})`);
  console.log(`ran: A last place ${RAN.A} (${SAME.A} the plan's own), B other places ${RAN.B} (${SAME.B} at the latest the rule allows; ${timedSkip} timed on a listed departure, not judged), C phone ${RAN.C}, D chosen ${RAN.D}, D2 Back button ${RAN.D2} (${D2AT.length} with the same place chosen on another day's list${D2AT.length ? ': ' + D2AT.slice(0, 4).join('; ') : ''}), D3 re-plan from the spot chosen ${RAN.D3}, E ride layer ${RAN.E}, F taxi after the last departure ${RAN.F} (a next step with no road known ${RAN.Fnext}: a later departure named ${RAN.Flater}, none listed ${RAN.Fnone}), card ${RAN.card}`);
  console.log(`with bags or a cable car on the way: ${VIA.n} moments, ${VIA.own} where the whole way back from there needs more than the plan's own${VIA.own ? ' (' + VIA.at.slice(0, 4).join('; ') + ')' : ''}; ${fromStart} days with no stop or meal, counted from their start`);
  for (const x of NT) console.log('NOT TESTED ' + x);
  for (const [k, n] of Object.entries(RAN)) if (!n) check(`part ${k} ran`, false, 'NOT TESTED on any day');
  // Its own proofs: one planted bug at a time on a copy of the built app.
  let planted = 0, caught = 0;
  if (!process.env.NO_PROOF) {
    const html = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'day-leave-'));
    const S = ['sample', 'g14-mykonos'];
    const PLANTS = [ // [what, the app's code, the planted copy, what the check must say, trips, parts]
      ["the countdown on the app's older estimate (as before E189)", 'const pr = planRide && d ? planRide(d, from, to) : null;', 'const pr = null;', '^B ', S, ['AB']],
      ["the plan's own leave-by at the day's last place only before the day (as before E189)", 'src === "plan" ? now == null || (at ? at === lastAt : !(lastAt.type === "stop" || ashoreMeal(lastAt)))', 'src === "plan" ? now == null', '^A ', S, ['AB']],
      ['no extra time for the way back', 'more = r => back ? KEngine.wayBackNeed([r]) : 0', 'more = r => 0', '^B ', ['sample'], ['AB']],
      ['the phone beside the last place counted as anywhere else', 'src === "GPS" && hav(from, lastAt.place) <= 0.15', 'src === "GPS" && false', '^C .*beside the last place', S, ['C']],
      ['the spot chosen at the last place counted as anywhere else', 'src === "chosen" ? chosen === lastAt', 'src === "chosen" ? false', '^D .*chosen', S, ['D']],
      ['the spot chosen kept as its number in the list, for the whole app (as before E209)', [[' && cdWhereDay === d ? String(cdWhere) : null', ' ? String(cdWhere) : null'], ['items.find(i => spotKey(i) === w) || null', 'items[+w] || null'],
        ['${items.map(i => `<option value="${esc(spotKey(i))}" ${spotKey(i) === whereOn(d) ? "selected" : ""}>', '${items.map((i, k) => `<option value="${k}" ${String(whereOn(d)) === String(k) ? "selected" : ""}>']], null, '^D2 .*nobody chose', ['sample'], ['D']],
      ['the spot chosen kept as its number in the day\'s list', [['items.find(i => spotKey(i) === w) || null', 'items[+w] || null'],
        ['${items.map(i => `<option value="${esc(spotKey(i))}" ${spotKey(i) === whereOn(d) ? "selected" : ""}>', '${items.map((i, k) => `<option value="${k}" ${String(whereOn(d)) === String(k) ? "selected" : ""}>']], null, '^D3 .*not from the spot chosen', ['sample'], ['D']],
      ['the re-plan from the spot chosen started where the plan has the traveler', 'else if (chosen) { k = items.indexOf(chosen);', 'else if (false) { k = items.indexOf(chosen);', '^D3 .*not from the spot chosen', ['sample'], ['D']],
      ["bags on the way without the whole way back's extra time", '} else if (via) { wb = wayBackFrom(from, d, T); leg = wb.legs[0]; }', '} else if (via) { leg = legTo(from, target, d); }', '^B ', ['g08-southampton'], ['AB']],
      ["the ship's pier on a mapped island read as across the water", '!ownPts.some(o => E.hav(o, q) < 0.05)', 'true', '^E ', ['g10-dubrovnik', 'noai-island'], ['E']],
      ['a lunch on an island read as on the mainland (the start of a ride read without what the plan knows of it)', '!x && start && !endStep(p) ? E.liveFacts(p, planItems) : {}', '{}', '^E ', ['f03-seattle-bainbridge'], ['E']],
      ['the taxi after the last safe departure on the older road guess (as before E189)', 'const pr = planRide ? planRide(d, here, point) : null', 'const pr = null', '^F ', ['naples-train'], ['F']],
      ['no extra time on a short taxi after the last safe departure (as before E189)', 'min: base + KEngine.wayBackNeed([tx || { mode: "ride", min: base }]) };', 'min: base + (base >= 30 ? KEngine.wayBackNeed([tx || { mode: "ride", min: base }]) : 0) };', '^F .*Capodimonte', ['naples-train'], ['F']],
      ['a taxi by road from across the water after the last safe departure (as before E191)', 'if (!tx && pr && (pr.kind === "ferry" || pr.mode === "boat")) return { noRoad: true, min: null, base: null };', '', '^F .*across the water', ['naples-train', 'naples-morning'], ['F']],
      ['the card saying another leave-by', 'From ${fromTxt}: ${legTxt}, so leave by ${fmt(st.leaveBy)}', 'From ${fromTxt}: ${legTxt}, so leave by ${fmt(st.leaveBy + 10)}', 'the card does not say', ['sample'], ['AB']],
      ['no later departure named after the last safe one, with no road known (as in the first E191 fix)', 'const laterDep = now != null && !next ? all.find(x => leaveFor(x) >= now) || null : null;', 'const laterDep = null;', '^F .*names no later', ['naples-morning'], ['F']],
      ["whom to call only on a port day with the port agent's phone saved (as before)", '${laterSays(R, d, st, dest, fromTxt)} ${strandedCall(d)}`', '${laterSays(R, d, st, dest, fromTxt)}` + (d.portAgent && d.type === "port" ? " If you can\'t make all aboard, call the port agent: " + d.portAgent + "." : "")', '^F .*no one to call', ['naples-embark'], ['F']],
      ["a later departure's arrival without its ride", 'arr: laterDep.t - laterDep.lead + laterDep.dur + after', 'arr: laterDep.t', '^F .*gets there', ['naples-morning'], ['F']],
      ['a later departure not said to be unsafe', "${why}: it isn't safe.`", '${why}.`', "^F .*isn't safe", ['naples-morning'], ['F']],
      ['nothing said when no later departure is listed', 'if (!L) return `No later ${R.word} is listed in the timetable we have, so a later one is not confirmed.`;', 'if (!L) return "";', '^F .*says nothing', ['naples-embark'], ['F']],
      ["where the port agent's number is said as a fact (as before the E191 review's note, E196)", 'the number is usually in your cruise documents for each port.', 'the number is in your cruise documents for each port.', '^F .*as a fact', ['naples-morning'], ['F']]];
    for (const [what, from, to, want, trips, only] of PLANTS) { planted++;
      const pairs = Array.isArray(from) ? from : [[from, to]], miss = pairs.find(([f]) => html.split(f).length - 1 !== 1); // a bug planted in one place or in several
      if (miss) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle "${miss[0].slice(0, 50)}" is found ${html.split(miss[0]).length - 1} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), pairs.reduce((h, [f, t]) => h.replace(f, () => t), html)); const s2 = await serve(tmp, 'index.html'); const found = [];
      for (const name of trips) { const r = await runTrip(browser, s2.base + 'index.html', name, Object.assign({ only }, VOUCH[name] ? { edit: vouch(VOUCH[name]) } : {})).catch(e => ({ out: [`error: ${String(e.message || e).slice(0, 120)}`] })); found.push(...r.out); }
      s2.close(); const re = new RegExp(want), hit = found.filter(x => re.test(x)); if (hit.length) caught++;
      check(`proof: the planted bug "${what}" is caught`, hit.length > 0, `the check did not see it (${found.length ? found[0].slice(0, 160) : 'nothing found'}): it is blind`);
      if (hit.length && process.env.VERBOSE) for (const h of hit.slice(0, 3)) console.log(`   caught: ${h.slice(0, 240)}`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close(); srv.close();
  const f = res.filter(r => !r.ok).length, proofs = process.env.NO_PROOF ? 'planted bugs NOT TESTED (NO_PROOF set)' : `${caught} of ${planted} planted bugs caught`;
  console.log(`\nThe day's own countdown (${TRIPS.length} trip(s), phone): ${res.length - f} passed, ${f} failed; ${real.days} days, A ${real.ran.A}, B ${real.ran.B}, C ${real.ran.C}, D ${real.ran.D}, D2 ${real.ran.D2}, D3 ${real.ran.D3}, E ${real.ran.E}, F ${real.ran.F}, card ${real.ran.card}; ${real.noPlan.length} days with no plan (no leave-by given); ${real.nt} parts NOT TESTED${real.nt ? ' (listed)' : ''}; ${proofs}; ${Math.round((Date.now() - t0) / 1000)} s`);
  process.exitCode = f || !real.days ? 1 : 0;
})().catch(e => { console.error('FAIL day-leave check crashed:', e); process.exitCode = 2; });
