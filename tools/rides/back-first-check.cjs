// R-55: the way back first (Dec 15). On a day with a time to be back (a ship, a train, a plane) the planner filled the
// day up to the time its taxi back must leave. A train back is slower and goes when it goes, so its last departure in
// time had already left when the day's stops ended: with the timetable in hand, a full day went out by train and
// came back by taxi, saying "no train is confirmed near 5:37 pm (the next one known leaves about 5:42 pm)".
// The rule: the way back is chosen first. When a timetabled train, metro, tram or bus has a listed departure that
// arrives in time and wins over the taxi by the usual rule, the day's stops end in time for it. What the traveler asked
// for is never given up for it: then the day goes back by taxi, and the ride says why, naming that real departure.
//
// This check gives the planner a made-up train, slower door to door than the taxi and running every half hour, on the
// long rides of every saved trip and of the odd trips (as a live answer, and as a timetable that came with the app,
// R-54), and reads the finished plans:
//  0 THE TEST ITSELF  the planner's own test of the second plan (E.backFirstOk), row by row: taken only when it is in
//                     time on the train with every stop the traveler asked for, at no less time, lunch not lost and no
//                     later; on a group's day no stop at all given up; on a locked day no visit shorter.
//  1 THE TRAIN BACK   every last ride on the train: it leaves for a departure the timetable lists, that departure
//                     arrives with the ship rule's spare, the day's stops are done before it is time to leave, and the
//                     day is not over. With a shipped timetable: never a later leave-by than the same ride with no
//                     answer at all.
//  2 NO TAXI PAST IT  a day still going back by taxi past such a train: planned again with only the stops the
//                     traveler wants on it, it must not go back by train with all of them kept. If it does, the taxi
//                     was the planner's own doing.
//  3 THE SAME DAY     the stops of each such day of the app's own picks, as the traveler's own list, plan the same
//                     day: the same stops, the same way back, the same time to leave (R-21: taking a day over
//                     changes nothing).
//  4 THEIR OWN PICKS  the stops of the day planned with no timetable, as the traveler's own list, with the train on
//                     the way back: every one of them is still planned. A day then going back by taxi says why in
//                     one sentence that names a real departure: the last one listed that arrives in time, and it does
//                     leave before the day's stops end.
//  5 A GROUP'S DAY    each such day as the others of a group get it (the owner's stops in the owner's order, d.only):
//                     the same stops, the same way back, the same time to leave, or the group would go back two ways
//                     (days on which every pick of the owner's is planned: the group gets the planned stops only).
//                     And the stops of the day planned with no timetable, as a group's day with the train on the way
//                     back: every one still planned, none shorter (a set list gives up nothing for the train).
//  6 A LOCKED DAY     each such day locked as the heart locks it (tools/truth/lock-check.cjs lockOf): the same day,
//                     to the minute of every stop and lunch, the same way back and time to leave (R-43: locking
//                     changes no plan). And the day planned with no timetable, locked, then given the train on the way
//                     back: every stop still planned at the length it showed, in its order.
//  7 PLANTED          copies of the engine with the rule broken must fail the same readings.
// A reading that met nothing to read is NOT TESTED, never a pass. Pure Node: no browser, no internet, no AI.
// Usage: node tools/rides/back-first-check.cjs [--n 60 (odd trips)] [--only trip,trip] [--say (each day read)]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..'), DIR = path.join(ROOT, 'tools', 'beta2', 'corpus');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 60), ONLY = String(arg('only', '')).split(',').filter(Boolean), SAY = process.argv.includes('--say'), FAR = 12, NEAR = 9, AT = '2026-12-10', LEAD = 8;
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const log = s => console.log(s);
const PLANTS = [
  ['the day never planned again to the train back', '70-day.js', 'if (win.backFirst || !win.hard || !backMissOf(a)) return a;', 'if (true) return a;'],
  ['the second plan taken whatever it gives up', '70-day.js', 'return E.backFirstOk(b, a, d) ? b : a;', 'return b.r.over ? a : b;'],
  ['the second plan judged by the first plan\'s lunch (the same stops then plan another day)', '70-day.js', 'return !(b.noLunch && !a.noLunch) &&', 'return (b.r.lunchShort || 0) <= (a.r.lunchShort || 0) && !(b.noLunch && !a.noLunch) &&'],
  ['a day with a set list never planned to the train back (the heart, or a group, changes the way back)', '70-day.js', 'if (win.backFirst || !win.hard || !backMissOf(a)) return a;', 'if (win.backFirst || !win.hard || Array.isArray(d.only) || !backMissOf(a)) return a;'],
  ['a stop of a set list given up for the train', '70-day.js', 'if (!set && !wanted(s)) continue;', 'if (!wanted(s)) continue;'],
  ['a locked day\'s visit cut short for the train', '70-day.js', 'town = s => !(d && d.pinned) && !!(s.far', 'town = s => !!(s.far'],
  ['a departure that leaves before the stops end taken on the first planning', '90-timeline.js', '|| (win.backFirst ? early(o, cap, tx) : null);', '|| early(o, cap, tx);'],
  ['the train left for when the stops end, after it has gone', '90-timeline.js', 'return L && L.leave < clock && E.publicWins(win.endBy - L.leave, tx.min) ? L : null; };', 'return L && L.leave < clock && E.publicWins(win.endBy - L.leave, tx.min) ? Object.assign({}, L, { leave: clock }) : null; };'],
  ['the reason names a time that is no departure', '10-travel.js', 'known to arrive in time (" + E.clock(m.dep) + (checked', 'known to arrive in time (" + E.clock(m.leave) + (checked'],
];
function engine(src) { const k = require.resolve('../beta2/engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('../beta2/engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { if (!(N > 0)) return []; const f = path.join(os.tmpdir(), `backfirst-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'beta2', 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return (Array.isArray(t) ? t : t.trips || []).map((b, i) => ({ name: 'odd-' + (b.name || b.id || i), b: b.bucket || b })); }
const hm = m => { m = Math.round(m); const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const same = (p, q) => p && q && p.lat === q.lat && p.lng === q.lng;
// A train as a timetable answer gives it: slower door to door than the taxi, every half hour all day.
function train(roadMin, n, pack) { const ride = Math.max(10, Math.round(roadMin * 0.85)), dur = ride + 2 * LEAD, deps = [], kd = [];
  for (let t = 5 * 60 + 7; t <= 23 * 60 + 30; t += 30) { deps.push({ t, lead: LEAD, dur }); kd.push({ t, lead: LEAD, dur, a: LEAD }); }
  return [Object.assign({ id: 'train|Train R' + n, mode: 'train', kind: 'train', label: 'Train R' + n, from: 'Station A' + n, to: 'Station B' + n, changes: 0, ride, wait: 15, every: 30, everySrc: 'timetable', everyN: 5,
    access: { how: 'walk', min: LEAD, km: 0.6 }, egress: { how: 'walk', min: LEAD, km: 0.6 }, min: dur + 15, km: 0, stops: 3, steps: ['Train R' + n + ': Station A' + n + ' to Station B' + n + ', ' + ride + ' min'], deps, kindDeps: kd, checked: AT }, pack ? { pack: AT } : {})]; }
const spare = dur => Math.max(15, Math.round(dur * 0.3 / 5) * 5);
const rides = ep => (ep && ep.items || []).map((x, k) => ({ x, k })).filter(r => r.x.t === 'ride');
const lastRide = ep => { const r = rides(ep); return r.length ? r[r.length - 1] : null; };
const stopsOf = ep => (ep && ep.items || []).filter(x => x.t === 'stop');
const ids = ep => stopsOf(ep).map(x => String(x.id));
// When the ride at k starts: the end of what comes before it.
const startOf = (ep, k) => { const p = ep.items[k - 1]; return p ? (p.at || 0) + (p.t === 'start' ? 0 : p.min || 0) : ep.start; };
const taken = (b, i, list, extra) => { const d = b.days[i]; d.wantsOnly = false; d.own = true; d.cleared = false; d.selected = [...new Set(list.map(String))]; d.mine = d.selected.slice(); delete d.order; delete d.only; delete d.locked; if (extra) Object.assign(d, extra); return b; };
// What the app keeps when the heart is tapped (zz-engine2.js lockOfPlan) and sends back (ready.js lockForEngine): as tools/truth/lock-check.cjs.
const lockOf = ep => { const st = ep.items.filter(x => x.t === 'stop' && x.id != null), real = x => !x.packed && !x.onBoard && x.name; const mins = {}; st.forEach(x => { if (x.fitMin) mins[x.id] = [x.fitMin, x.trimmedFrom]; });
  return { picks: [...new Set(st.map(x => x.id).concat(ep.folded || []))], order: st.map(x => x.id), mins,
    meals: { Lunch: ep.items.filter(x => x.t === 'meal' && x.meal === 'Lunch' && real(x)).map(x => x.name), Dinner: ep.items.filter(x => (x.t === 'evening' || (x.t === 'meal' && x.meal === 'Dinner')) && real(x)).map(x => x.name) },
    lunchAt: (() => { const k = ep.items.findIndex(x => x.t === 'meal' && x.meal === 'Lunch' && real(x)); if (k < 0) return null; const pr = ep.items.slice(0, k).filter(x => x.t === 'stop' && x.id != null).pop(); return pr ? String(pr.id) : '^'; })() }; };
// What a follower's phone plans a group's day with (guide-group.js grpStopsFor, grpOrderFor): the owner's stops, in the owner's order.
const asGroup = (b, i, ep) => { const l = ids(ep), d = b.days[i]; delete d.locked; d.only = l.concat((ep.folded || []).map(String)); d.order = l.length > 1 ? l.slice() : null; };
// A day, stop by stop: every stop and meal with its minutes, in order.
const dayLine = ep => (ep.items || []).filter(x => x.t === 'stop' || x.t === 'meal' || x.t === 'evening').map(x => (x.t === 'stop' ? '' : x.t + ':') + (x.name || x.id) + '+' + x.min).join(' > ');
const sentence = /^Planned by taxi: today's stops end too late for the last (train|metro|tram|bus|funicular|departure) known to arrive in time \((\d+:\d\d [ap]m)\)\.$/;

// 0: the test itself, row by row. a: the first plan (by taxi past a train); b: the day planned again to that train.
function table(E) { const fails = [];
  const stop = (id, minutes, o) => Object.assign({ id, name: id, minutes }, o), train = { t: 'ride', kind: 'train', fitLeave: 900 }, taxi = { t: 'ride', kind: 'taxi', backMiss: { kind: 'train', leave: 900, dep: 910 } }, lunch = at => ({ t: 'meal', meal: 'Lunch', at, min: 45 });
  const fit = (kept, r, top) => Object.assign({ kept, noLunch: null, r: Object.assign({ over: 0, late: 0, mealPen: 0, items: [lunch(780), train] }, r) }, top);
  const pick = stop('pick', 60, { wish: true }), must = stop('must', 60, { mustSee: true }), app = stop('app', 30), town = stop('town', 180, { far: true, tags: ['day-trip'], wish: true });
  const all = [pick, must, app, town], short = (s, m) => Object.assign({}, s, { minutes: m }), only = all.map(x => x.id), a = fit(all, { items: [lunch(780), taxi] });
  const rows = [
    ['every stop kept, in time on the train', fit(all), {}, true],
    ['the day running over', fit(all, { over: 5 }), {}, false],
    ['later for a booked time', fit(all, { late: 5 }), {}, false],
    ['still by taxi past the train', fit(all, { items: [lunch(780), taxi] }), {}, false],
    ['a pick given up', fit([must, app, town]), {}, false],
    ['a must-see given up', fit([pick, app, town]), {}, false],
    ['one of the app\'s own stops given up', fit([pick, must, town]), {}, true],
    ['a pick cut short', fit([short(pick, 45), must, app, town]), {}, false],
    ['a town visited for the day a little shorter', fit([pick, must, app, short(town, 150)]), {}, true],
    ['lunch lost', fit(all, null, { noLunch: 'time' }), {}, false],
    ['lunch past its latest time', fit(all, { items: [lunch(E.LUNCH_LATEST + 20), train] }), {}, false],
    ['a meal further out of its hours', fit(all, { mealPen: 10 }), {}, false],
    ['a group\'s day: one of the app\'s own stops given up', fit([pick, must, town]), { only }, false],
    ['a group\'s day: the town a little shorter', fit([pick, must, app, short(town, 150)]), { only }, true],
    ['a locked day: the town a little shorter', fit([pick, must, app, short(town, 150)]), { only, pinned: true }, false],
    ['a locked day: every stop kept', fit(all), { only, pinned: true }, true],
  ];
  for (const [what, b, d, want] of rows) { let got; try { got = !!E.backFirstOk(b, a, d); } catch (e) { got = 'threw ' + String(e && e.message).slice(0, 60); }
    if (got !== want) fails.push(`the test itself: ${what}: the second plan is ${got === true ? 'taken' : got === false ? 'refused' : got}`); }
  return { fails, rows: rows.length }; }

function read(E, trips, pack) {
  const out = { fails: [], far: 0, days: 0, trains: 0, taxis: 0, again: 0, same: 0, own: 0, ownTaxi: 0, said: 0, group: 0, groupKept: 0, lock: 0, lockKept: 0, wit: new Set() };
  const fail = (name, s) => { out.fails.push(s); out.wit.add(name); };
  for (const { name, b: raw } of trips) {
    const mk = () => E.applyPlaces(JSON.parse(JSON.stringify(raw)), places);
    // (no answer at all is an answer function that knows nothing: the planner keeps a made plan for a bucket, and checks it
    // against the answers it asked for)
    let b0, A; try { b0 = mk(); b0.answers = () => null; A = E.planTrip(b0); } catch (e) { continue; }
    // The long last rides back of the trip's days with a time to be back, planned with no answer.
    const lasts = [];
    for (let i = 0; i < (b0.days || []).length; i++) { const ep = A[i], d = b0.days[i]; if (!ep || !ep.items || !d || !E.hardEnd(d.type) || d.pinned || Array.isArray(d.only)) continue;
      const lr = lastRide(ep), x = lr && lr.x; if (x && x.from && x.to && x.km >= FAR && x.mode !== 'boat' && x.kind !== 'ferry' && x.kind === 'taxi' && stopsOf(ep).length) lasts.push({ i, x }); }
    if (!lasts.length) continue; out.far += lasts.length;
    // The train answers for a ride between the two areas of one of them, in either direction (back: only towards the day's end).
    const trainFor = (a, z, backOnly) => { if (!a || !z || !(E.hav(a, z) >= FAR)) return null;
      for (let n = 0; n < lasts.length; n++) { const r = lasts[n].x; if (backOnly ? same(z, r.to) && E.hav(r.from, a) < NEAR : (E.hav(r.from, a) < NEAR && E.hav(r.to, z) < NEAR) || (E.hav(r.to, a) < NEAR && E.hav(r.from, z) < NEAR)) return train(r.min, n + 1, pack); }
      return null; };
    const plan = (b, backOnly) => { b.answers = (a, z) => trainFor(a, z, backOnly); try { return E.planTrip(b); } catch (e) { fail(name, `${name}: planning with the train threw (${String(e && e.message).slice(0, 80)})`); return null; } };
    const tN = (() => { const bN = mk(); return { b: bN, tr: E.makeTravel(bN.prefs || {}, bN.legModes, bN.legs, bN.transit, null, E.piersOf(bN), bN.routes) }; })();
    const endOf = i => { let w = null; try { w = E.dayWindow(Object.assign({}, tN.b.days[i]), tN.tr); } catch (e) {} return ((w && w.tail) || []).filter(p => p && (p.backToShip || p.deadline)).pop() || null; };
    // 1: the trip as saved, with the train on every long ride.
    const b1 = mk(), B = plan(b1, false); if (!B) continue;
    const want = (b, d, id) => { const c = (b.cities || {})[d.city] || {}, s = (c.sites || []).concat(c.farther || []).find(x => String(x.id) === String(id)); return !!(s && E.ownStop(s)); };
    const readTrain = (ep, i, tag) => { const lr = lastRide(ep), x = lr.x, a = x.ans || {}, list = Array.isArray(a.kindDeps) && a.kindDeps.length ? a.kindDeps : a.deps || [], dep = list.find(d => d.t === x.fitDep), st = startOf(ep, lr.k);
      const where = `${name} day ${i + 1} (${tag})`;
      if (!dep) { fail(name, `${where}: the train back leaves at ${hm(x.fitDep)}, which the timetable does not list`); return; }
      if (Math.abs(x.fitLeave - (dep.t - dep.lead)) > 0.5) fail(name, `${where}: told to leave at ${hm(x.fitLeave)} for the ${hm(dep.t)} train, ${dep.lead} min from the stop (it would have gone)`);
      if (dep.t - dep.lead + dep.dur + spare(dep.dur) > ep.endBy + 0.5) fail(name, `${where}: the ${hm(dep.t)} train arrives at ${hm(dep.t - dep.lead + dep.dur)}, without the spare before ${hm(ep.endBy)}`);
      if (st > x.fitLeave + 0.5) fail(name, `${where}: the day's stops end at ${hm(st)}, after the time to leave for the train (${hm(x.fitLeave)})`);
      if (ep.over || ep.end > ep.endBy + 0.5) fail(name, `${where}: the day runs past ${hm(ep.endBy)} (ends ${hm(ep.end)})`);
      // (the ride's own time may hold more: the spare of the whole way back sits on the last ride, so its leave-by can be
      // earlier than the time to leave for the train, never later)
      if (ep.endBy - x.min > x.fitLeave + 0.5) fail(name, `${where}: the ride's own time gives a leave-by of ${hm(ep.endBy - x.min)}, later than the ${hm(x.fitLeave)} of its train`);
      if (st > ep.endBy - x.min + 0.5) fail(name, `${where}: the day's stops end at ${hm(st)}, after the ride's own leave-by (${hm(ep.endBy - x.min)})`);
      if (pack) { const end = endOf(i), tw = end && x.from ? tN.tr.estimate(Object.assign({}, x.from), end) : null;
        if (!tw) fail(name, `${where}: the ride with no answer at all could not be worked out (nothing to compare the shipped train with)`);
        else if (x.fitLeave > ep.endBy - tw.min + 0.5) fail(name, `${where}: with a shipped train the time to leave is ${hm(x.fitLeave)}, later than ${hm(ep.endBy - tw.min)} for the same ride with no answer at all`); } };
    const hard = []; // [day, kind]: 'train' the last ride is on the train; 'taxi' a taxi past a train that arrives in time
    for (const { i } of lasts) { const ep = B[i]; if (!ep || !ep.items) continue; const lr = lastRide(ep); if (!lr) continue; out.days++;
      if (E.fin(lr.x.fitLeave) && lr.x.kind !== 'taxi') { out.trains++; hard.push([i, 'train']); readTrain(ep, i, 'as saved'); if (SAY) log(`     ${name} day ${i + 1}: train back, leave ${hm(lr.x.fitLeave)} (no answer: taxi, leave ${hm(A[i].endBy - lastRide(A[i]).x.min)}); stops ${ids(A[i]).length} -> ${ids(ep).length}`); }
      else if (lr.x.kind === 'taxi' && lr.x.backMiss) { out.taxis++; hard.push([i, 'taxi']); if (SAY) log(`     ${name} day ${i + 1}: taxi back past the ${hm(lr.x.backMiss.dep)} train; stops ${ids(ep).length}`); } }
    // 2: a taxi past the train, planned again with only the stops the traveler wants.
    { const list = hard.filter(h => h[1] === 'taxi'); if (list.length) { const b = mk(); list.forEach(([i]) => taken(b, i, ids(B[i]).filter(id => b1.days[i].own || (b1.days[i].selected || []).map(String).includes(id) || want(b1, b1.days[i], id)))); const W = plan(b, false);
      if (W) for (const [i] of list) { const ep = W[i], lr = ep && lastRide(ep), keep = new Set(ids(ep)), asked = (b.days[i].selected || []); if (!lr) continue; out.again++;
        if (E.fin(lr.x.fitLeave) && lr.x.kind !== 'taxi' && asked.length && asked.every(id => keep.has(String(id)))) fail(name, `${name} day ${i + 1}: goes back by taxi past the ${hm(lastRide(B[i]).x.backMiss.dep)} train, yet with only its ${asked.length} wanted stop(s) the day goes back by train with all of them planned`); } } }
    // 3: the stops of each of those days as the traveler's own list plan the same day. (Days of the app's own picks: a
    // day that is the traveler's list already has nothing to take over.)
    const apps = hard.filter(([i]) => { const d = b1.days[i]; return !(d.own || d.cleared || (d.selected || []).length); });
    if (apps.length) { const b = mk(); apps.forEach(([i]) => taken(b, i, ids(B[i]).concat((B[i].folded || []).map(String)))); const C = plan(b, false);
      if (C) for (const [i, kind] of apps) { const e1 = B[i], e2 = C[i]; if (!e2 || !e2.items) continue; const r1 = lastRide(e1).x, r2 = (lastRide(e2) || {}).x || {}; out.same++;
        const s1 = ids(e1).slice().sort().join(), s2 = ids(e2).slice().sort().join();
        if (s1 !== s2) fail(name, `${name} day ${i + 1}: the same stops as the traveler's own list plan other stops (${ids(e1).length} -> ${ids(e2).length})`);
        else if (r1.kind !== r2.kind) fail(name, `${name} day ${i + 1}: the same stops as the traveler's own list go back by ${r2.kind}, not by ${r1.kind}`);
        else if (Math.abs(r1.min - r2.min) > 2) fail(name, `${name} day ${i + 1}: the same stops as the traveler's own list leave at ${hm(e2.endBy - r2.min)}, not ${hm(e1.endBy - r1.min)}`);
        if (kind === 'train' && E.fin(r2.fitLeave) && r2.kind !== 'taxi') readTrain(e2, i, 'as the traveler\'s own list'); } }
    // 4: the stops of the day with no timetable, as the traveler's own list, with the train on the way back only.
    { const b = mk(); lasts.forEach(({ i }) => taken(b, i, ids(A[i]).concat((A[i].folded || []).map(String)))); const D = plan(b, true);
      // (the same list with no answer at all: what the day keeps of it anyway)
      const bn = mk(); lasts.forEach(({ i }) => taken(bn, i, ids(A[i]).concat((A[i].folded || []).map(String)))); bn.answers = () => null; let Dn = null; try { Dn = E.planTrip(bn); } catch (e) {}
      if (D && Dn) for (const { i } of lasts) { const ep = D[i], en = Dn[i]; if (!ep || !ep.items || !en || !en.items) continue; const lr = lastRide(ep); if (!lr) continue; out.own++;
        const have = new Set(ids(ep)), lost = stopsOf(en).filter(x => !have.has(String(x.id)));
        if (lost.length) fail(name, `${name} day ${i + 1}: with a train back, ${lost.length} of the traveler's own stops are no longer planned (${lost.map(x => x.name).slice(0, 2).join(', ')})`);
        for (const x of stopsOf(en)) { const y = stopsOf(ep).find(z => String(z.id) === String(x.id)); if (y && (y.min || 0) < (x.min || 0) - 30) fail(name, `${name} day ${i + 1}: with a train back, the traveler's own stop ${x.name} gets ${y.min} min, not ${x.min}`); }
        if (E.fin(lr.x.fitLeave) && lr.x.kind !== 'taxi') readTrain(ep, i, 'the traveler\'s list of the day with no timetable');
        else if (lr.x.kind === 'taxi' && lr.x.backMiss) { out.ownTaxi++; const note = String(lr.x.note || ''), list = (trainFor(lr.x.from, lr.x.to, true) || [{}])[0].deps || [], st = startOf(ep, lr.k);
          const inTime = list.filter(d => d.t - d.lead + d.dur + spare(d.dur) <= ep.endBy), lastIn = inTime.length ? inTime[inTime.length - 1] : null;
          if (pack) { const nn = String(((lastRide(en) || {}).x || {}).note || ''); if (note !== nn) fail(name, `${name} day ${i + 1}: a taxi back beside a shipped train is not, to the word, the ride with no answer at all ("${note.slice(0, 90)}")`); continue; }
          const m = sentence.exec(note.split(/(?<=[.!?])\s+(?=[A-Z])/).find(s => /^Planned by taxi/.test(s)) || '');
          if (!m) { fail(name, `${name} day ${i + 1}: a taxi back past a train that arrives in time does not say why in the one sentence ("${note.slice(0, 120)}")`); continue; }
          out.said++;
          if (note.split(/\s+/).filter(Boolean).length > 22 && note === m[0]) fail(name, `${name} day ${i + 1}: the reason is ${note.split(/\s+/).length} words`);
          if (!lastIn) fail(name, `${name} day ${i + 1}: the reason names the ${m[2]} train, and no listed train arrives in time`);
          else { if (m[2] !== hm(lastIn.t)) fail(name, `${name} day ${i + 1}: the reason names ${m[2]}; the last listed train that arrives in time leaves at ${hm(lastIn.t)}`);
            if (!(lastIn.t - lastIn.lead < st)) fail(name, `${name} day ${i + 1}: the reason says the stops end too late for the ${hm(lastIn.t)} train, and they end at ${hm(st)}, in time to leave for it at ${hm(lastIn.t - lastIn.lead)}`); } } } }
    // The same way back and time to leave, and (to the minute, for a locked day) the same stops.
    const sameAs = (i, e1, e2, what, whole) => { const r1 = lastRide(e1).x, r2 = (lastRide(e2) || {}).x || {};
      if (ids(e1).join() !== ids(e2).join()) fail(name, `${name} day ${i + 1}: ${what} plans other stops (${ids(e1).length} -> ${ids(e2).length}: ${stopsOf(e2).map(x => String(x.name).slice(0, 14)).join(', ').slice(0, 110)})`);
      else if (r1.kind !== r2.kind) fail(name, `${name} day ${i + 1}: ${what} goes back by ${r2.kind}, not by ${r1.kind}`);
      else if (Math.abs(r1.min - r2.min) > 2) fail(name, `${name} day ${i + 1}: ${what} leaves at ${hm(e2.endBy - r2.min)}, not ${hm(e1.endBy - r1.min)}`);
      else if (whole && dayLine(e1) !== dayLine(e2)) fail(name, `${name} day ${i + 1}: ${what} is another day ("${dayLine(e1).slice(0, 150)}" became "${dayLine(e2).slice(0, 150)}")`); };
    // Nothing given up: every stop of the same day with no answer at all is still planned, none shorter (by: minutes a
    // town visited for the day may give).
    const keptAll = (i, en, ep, what, by) => { const have = new Set(ids(ep)), lost = stopsOf(en).filter(x => !have.has(String(x.id)));
      if (lost.length) fail(name, `${name} day ${i + 1}: ${what} with a train back no longer plans ${lost.length} of its stops (${lost.map(x => x.name).slice(0, 2).join(', ')})`);
      for (const x of stopsOf(en)) { const y = stopsOf(ep).find(z => String(z.id) === String(x.id)); if (y && (y.min || 0) < (x.min || 0) - by) fail(name, `${name} day ${i + 1}: ${what} with a train back gives ${x.name} ${y.min} min, not ${x.min}`); } };
    // 5: a group's day. Each day read above as the others of the group get it; and the no-timetable day's stops as a group's day.
    // (A day whose own list has a pick the day could not plan is left out: the group gets the planned stops only, another
    // list than the owner's, and a town visited for the day is then given another length with or without this rule.)
    const whole = hard.filter(([i]) => { const on = new Set(ids(B[i]).concat((B[i].folded || []).map(String))); return (b1.days[i].selected || []).every(id => on.has(String(id))); });
    if (whole.length) { const b = mk(); whole.forEach(([i]) => asGroup(b, i, B[i])); const G = plan(b, false);
      if (G) for (const [i, kind] of whole) { const e2 = G[i]; if (!e2 || !e2.items) continue; out.group++; sameAs(i, B[i], e2, 'the same day as a group\'s day (the owner\'s stops in their order)', false);
        if (kind === 'train' && E.fin(((lastRide(e2) || {}).x || {}).fitLeave) && lastRide(e2).x.kind !== 'taxi') readTrain(e2, i, 'as a group\'s day'); } }
    { const b = mk(); lasts.forEach(({ i }) => asGroup(b, i, A[i])); const G = plan(b, true);
      const bn = mk(); lasts.forEach(({ i }) => asGroup(bn, i, A[i])); bn.answers = () => null; let Gn = null; try { Gn = E.planTrip(bn); } catch (e) {}
      if (G && Gn) for (const { i } of lasts) { const ep = G[i], en = Gn[i]; if (!ep || !ep.items || !en || !en.items) continue; out.groupKept++; keptAll(i, en, ep, 'a group\'s day', 30); } }
    // 6: a locked day. Each day read above, locked as it shows; and the no-timetable day locked, then given the train.
    if (hard.length) { const b = mk(); hard.forEach(([i]) => { b.days[i].locked = lockOf(B[i]); }); const L = plan(b, false);
      if (L) for (const [i, kind] of hard) { const e2 = L[i]; if (!e2 || !e2.items) continue; out.lock++; sameAs(i, B[i], e2, 'the same day locked as it shows', true);
        if (kind === 'train' && E.fin(((lastRide(e2) || {}).x || {}).fitLeave) && lastRide(e2).x.kind !== 'taxi') readTrain(e2, i, 'locked'); } }
    { const b = mk(); lasts.forEach(({ i }) => { b.days[i].locked = lockOf(A[i]); }); const L = plan(b, true);
      const bn = mk(); lasts.forEach(({ i }) => { bn.days[i].locked = lockOf(A[i]); }); bn.answers = () => null; let Ln = null; try { Ln = E.planTrip(bn); } catch (e) {}
      if (L && Ln) for (const { i } of lasts) { const ep = L[i], en = Ln[i]; if (!ep || !ep.items || !en || !en.items) continue; out.lockKept++; keptAll(i, en, ep, 'a locked day', 0.5);
        if (ids(en).join() !== ids(ep).filter(id => ids(en).includes(id)).join()) fail(name, `${name} day ${i + 1}: a locked day with a train back has its stops in another order`); } }
    if (hard.length) out.wit.add(name);
  }
  return out;
}
(function main() {
  const E = engine(null); let bad = 0;
  const saved = fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort().map(f => ({ name: f.replace(/\.json$/, ''), b: JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')) })).filter(t => !ONLY.length || ONLY.includes(t.name));
  const odd = ONLY.length ? [] : oddTrips(); if (odd === null) { log('NOT TESTED the odd trips could not be made'); bad++; }
  const trips = saved.concat(odd || []), wit = new Set();
  { const t = table(E); log(`0 the test itself: ${t.rows} rows`); if (t.fails.length) { bad += t.fails.length; log(`   FAIL ${t.fails.length}:`); t.fails.forEach(x => log('        ' + x)); } }
  for (const pack of [false, true]) { const r = read(E, trips, pack), tag = pack ? 'a timetable that came with the app' : 'a live timetable'; r.wit.forEach(n => wit.add(n));
    log(`${tag.toUpperCase()}: ${r.far} long last rides back on ${saved.length} saved and ${(odd || []).length} odd trips, given a train slower than the taxi`);
    log(`   1 the train back: ${r.trains} of ${r.days} days go back by train (${r.taxis} by taxi past a train that arrives in time)`);
    log(`   2 no taxi past it: ${r.again} such days planned again with only their wanted stops`);
    log(`   3 the same day: ${r.same} days planned again as the traveler's own list`);
    log(`   4 their own picks: ${r.own} days with the no-timetable day's stops as the traveler's list (${r.ownTaxi} by taxi past the train${pack ? '' : ', ' + r.said + ' reasons read'})`);
    log(`   5 a group's day: ${r.group} days as the group gets them, ${r.groupKept} no-timetable days as a group's day`);
    log(`   6 a locked day: ${r.lock} days locked as they show, ${r.lockKept} no-timetable days locked`);
    if (r.fails.length) { bad += r.fails.length; log(`   FAIL ${r.fails.length}:`); r.fails.slice(0, 12).forEach(f => log('        ' + f)); }
    else if (!r.trains || !r.same || !r.own || !r.ownTaxi || !r.group || !r.groupKept || !r.lock || !r.lockKept || (!pack && !r.said)) { bad++; log(`   NOT TESTED nothing to read: ${r.trains} train days, ${r.same} same-day readings, ${r.own} own lists, ${r.ownTaxi} by taxi, ${r.said} reasons, ${r.group}/${r.groupKept} group days, ${r.lock}/${r.lockKept} locked days`); }
    else log('   ok   the train back is a listed departure in time with the stops done before it; nothing the traveler asked for is given up for it; a taxi past it says why; a locked day and a group\'s day plan the same day'); }
  // 7: the planted copies, read on the trips that had something to read.
  const few = trips.filter(t => wit.has(t.name));
  if (!ONLY.length || process.argv.includes('--plants')) for (const [name, file, from, to] of PLANTS) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'backfirst-src-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
    const f = path.join(tmp, 'src', 'engine', file), txt = fs.readFileSync(f, 'utf8');
    if (txt.split(from).length !== 2) { log(`NOT TESTED 7 planted (${name}): the rule's text is not in the engine once (update this check)`); bad++; fs.rmSync(tmp, { recursive: true, force: true }); continue; }
    fs.writeFileSync(f, txt.replace(from, to)); const Ep = engine(path.join(tmp, 'src')), m = table(Ep).fails.concat(read(Ep, few, false).fails, read(Ep, few, true).fails); fs.rmSync(tmp, { recursive: true, force: true });
    if (m.length) log(`7 PLANTED   caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 170)}...)`);
    else { bad++; log(`7 PLANTED   MISSED: ${name}: the check found nothing`); } }
  engine(null);
  log(`back-first-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
