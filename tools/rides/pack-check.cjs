// R-54: a timetable that came with the app never moves a leave-by later (Rule #2: never cause a traveler to miss their
// ship). The app ships timetables looked up ahead of time for long rides (tools/rides/pack.cjs); the page marks each
// such ride (pack) until a live answer replaces it. This check gives the planner a made-up shipped train, quicker than
// the road and running every half hour, for the long rides of every saved trip and of the odd trips, and reads the
// finished plans:
//  0 THE PACK       what is shipped at all (tools/rides/pack.cjs, on a made-up look-up): a kind of day only when its
//                   answer is complete, never a boat, and a ride only when the ride looked up the other way round
//                   between the same two places is complete too (out and back from the same knowledge).
//  1 THE SAME RIDE  a ride with a shipped way carries the ride worked out with none (noPack): it must be, to the letter,
//                   the ride the planner makes for the same two places with no timetable answer at all.
//  2 LEAVE-BY       shipped trains on the last ride back only: wherever the day still ends from the same place, the
//                   time to leave is never later than on the day planned with no answer at all.
//  3 THE DAY        shipped trains on every long ride: on a day with a time to be back, only the ride out from where
//                   the day starts and the last ride back may be on one, or offer one; a boat ride's land parts never.
//                   And again the leave-by, wherever the day still ends from the same place.
//  4 PLANTED        copies of the engine with the rule broken must fail the same reading.
// A reading that met nothing to read is NOT TESTED, never a pass.
// Usage: node tools/rides/pack-check.cjs [--n 120 (odd trips)] [--only trip,trip]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..'), DIR = path.join(ROOT, 'tools', 'beta2', 'corpus');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 120), ONLY = String(arg('only', '')).split(',').filter(Boolean), FAR = 12, AT = '2026-12-10';
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const log = s => console.log(s);
const LEAVE = path.join(__dirname, 'pack-leave.cjs'), { lastBack, table } = require(LEAVE);
const PLANTS = [
  ['a shipped train back fitted to its own latest departure, not capped at the leave time of the ride with no answer', '90-timeline.js', 'const capOf = o => packCap !== undefined && E.packOnly(o) ? packCap : undefined;', 'const capOf = o => undefined;'],
  ['a shipped train with no departure by the leave time of the ride with no answer still taken', '90-timeline.js', 'if (E.packOnly(leg) && !(f0 && (leg.mine || !tx0 || E.publicWins(win.endBy - f0.leave, tx0.min)))) {', 'if (false) {'],
  ['a shipped timetable on a ride in the middle of a day with a time to be back', '90-timeline.js', 'if (!deadlineRide) { if (!win.head.includes(prev)) leg = twin; }', 'if (!deadlineRide) { }'],
  ['the ride with no shipped timetable worked out with it', '10-travel.js', 'if (E.packOnly(v) || (v.options || []).some(E.packOnly)) { noPack = true; try {', 'if (E.packOnly(v) || (v.options || []).some(E.packOnly)) { noPack = false; try {'],
];
// 2-3: the leave-by reading itself (tools/rides/pack-leave.cjs), broken: its made-up days must show it.
const READER = [
  ["the way back read from the day's start, not from its farthest stop", "if ((x.t === 'stop' || x.t === 'meal') && E.fin(x.lat) && E.fin(x.lng)) {", 'if (false) {'],
  ["the last ride back held to the leave-by of the day with no answer, not to its own way back", 'cap = own(la) + Math.max(0, E.slackFor(base) - has - sl);', 'cap = la.min;'],
  ['every way back taken as the same', 'const sameWay = wb.length === wa.length && wb.every((x, k) => same(x.from, wa[k].from) && same(x.to, wa[k].to));', 'const sameWay = true;'],
  ["a boat ride's walk to its pier left out of the way back", "const rideMin = x => (x.mode === 'walk' && !x.pierName ? 0 : x.min || 0);", "const rideMin = x => (x.mode === 'walk' ? 0 : x.min || 0);"],
];
// 0: the builder's own rules, on a made-up look-up. P: tools/rides/pack.cjs, or a copy with a rule broken.
const BUILDER = [
  ['one way shipped while the other way has hours missing (out by taxi, back by bus)', 'if (other.some(x2 => !whole(x2, kd))) continue;', ''],
  ['an answer with hours missing shipped', 'if (!x || x.partial || !Array.isArray(x.o)) continue;', 'if (!x || !Array.isArray(x.o)) continue;'],
  ['a boat shipped', "String(o.mode || o.kind || '').toLowerCase() !== 'ferry'", "String(o.mode || o.kind || '').toLowerCase() !== 'no boat'"],
];
function builder(P) { const fails = [], at = AT, way = mode => ({ mode, kind: mode, label: mode + ' 1', min: 60, deps: [{ t: 600, lead: 5, dur: 50 }] });
  const A = { lat: 41.9, lng: 12.5 }, A2 = { lat: 41.905, lng: 12.48 }, B = { lat: 42.09, lng: 11.79 }, C = { lat: 40, lng: 3 }, D = { lat: 40.5, lng: 3.5 };
  const ans = (modes, partial) => Object.assign({ o: modes.map(way) }, partial ? { partial: true } : {}), ok = ans(['train']), part = ans(['train'], true);
  const ride = (a, b, wk, sa, su) => ({ a, b, at, wk, sa, su });
  const kinds = (rides, a, b) => { const r = P.pack({ rides }).find(x => x[0] === a.lat && x[1] === a.lng && x[2] === b.lat && x[3] === b.lng); return r ? P.KINDS.filter(k => r[5][k]).join(' ') : ''; };
  const modes = (rides, a, b) => { const r = P.pack({ rides }).find(x => x[0] === a.lat && x[2] === b.lat), y = r && (typeof r[5].wk === 'object' ? r[5].wk : r[5][r[5].wk]); return y ? y.o.map(o => o.mode).join(' ') : ''; };
  const rows = [
    ['out and back both complete: the way out', kinds({ x: ride(A, B, ok, ok, ok), y: ride(B, A2, ok, ok, ok) }, A, B), 'wk sa su'],
    ['out and back both complete: the way back (it ends 1.7 km from where the way out starts)', kinds({ x: ride(A, B, ok, ok, ok), y: ride(B, A2, ok, ok, ok) }, B, A2), 'wk sa su'],
    ['the way back with hours missing on Saturdays: the way out', kinds({ x: ride(A, B, ok, ok, ok), y: ride(B, A2, ok, part, ok) }, A, B), 'wk su'],
    ['the way back with hours missing on Saturdays: the way back', kinds({ x: ride(A, B, ok, ok, ok), y: ride(B, A2, ok, part, ok) }, B, A2), 'wk su'],
    ['the way back with hours missing every day: the way out', kinds({ x: ride(A, B, ok, ok, ok), y: ride(B, A2, part, part, part) }, A, B), ''],
    ['no ride looked up the other way', kinds({ x: ride(A, B, ok, ok, ok) }, A, B), 'wk sa su'],
    ['a ride between two other places with hours missing', kinds({ x: ride(A, B, ok, ok, ok), y: ride(C, D, part, part, part), z: ride(D, C, part, part, part) }, A, B), 'wk sa su'],
    ['its own answer with hours missing on Sundays', kinds({ x: ride(A, B, ok, ok, part) }, A, B), 'wk sa'],
    ['only a boat', kinds({ x: ride(A, B, ans(['ferry']), ans(['ferry']), ans(['ferry'])) }, A, B), ''],
    ['a boat and a train: the ways shipped', modes({ x: ride(A, B, ans(['ferry', 'train']), ans(['ferry', 'train']), ans(['ferry', 'train'])) }, A, B), 'train'],
  ];
  for (const [what, got, want] of rows) if (got !== want) fails.push(`the pack: ${what}: shipped for "${got || 'no day'}", not "${want || 'no day'}"`);
  return { fails, rows: rows.length }; }
function engine(src) { const k = require.resolve('../beta2/engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('../beta2/engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { if (!(N > 0)) return []; const f = path.join(os.tmpdir(), `pack-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'beta2', 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return (Array.isArray(t) ? t : t.trips || []).map((b, i) => ({ name: 'odd-' + (b.name || b.id || i), b: b.bucket || b })); }
const hm = m => { m = Math.round(m); const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const key = (a, b) => a.lat + ',' + a.lng + '>' + b.lat + ',' + b.lng, same = (p, q) => p && q && p.lat === q.lat && p.lng === q.lng;
// A shipped train as the page would hand it over: quicker than the road, every half hour all day, marked pack.
function train(a, b, roadMin, n) { const ride = Math.max(10, Math.round(roadMin * 0.5)), dur = ride + 10, deps = [], kd = [];
  for (let t = 5 * 60 + 7; t <= 23 * 60 + 30; t += 30) { deps.push({ t, lead: 5, dur }); kd.push({ t, lead: 5, dur, a: 5 }); }
  return [{ id: 'train|Train R' + n, mode: 'train', kind: 'train', label: 'Train R' + n, from: 'Station A' + n, to: 'Station B' + n, changes: 0, ride, wait: 8, every: 30, everySrc: 'timetable', everyN: 5,
    access: { how: 'walk', min: 5, km: 0.4 }, egress: { how: 'walk', min: 5, km: 0.4 }, min: dur + 8, km: 0, stops: 3, steps: ['Train R' + n + ': Station A' + n + ' to Station B' + n + ', ' + ride + ' min'], deps, kindDeps: kd, checked: AT, pack: AT }]; }
const rides = ep => (ep && ep.items || []).map((x, k) => ({ x, k })).filter(r => r.x.t === 'ride');
const lastRide = ep => { const r = rides(ep); return r.length ? r[r.length - 1].x : null; };
const packed = x => !!(x && ((x.ans && x.ans.pack) || (x.options || []).some(o => o.ans && o.ans.pack)));
const partsPacked = x => (x && x.parts || []).some(p => p && p.ans && p.ans.pack);
function read(E, trips) {
  const out = { fails: [], twins: 0, days: 0, lastSame: 0, lastTrain: 0, lastWay: 0, lastOther: 0, lastMoved: 0, mid: 0, outs: 0, far: 0 };
  for (const { name, b: raw } of trips) {
    const mk = () => E.applyPlaces(JSON.parse(JSON.stringify(raw)), places);
    // (no answer at all is an answer function that knows nothing: the planner keeps a made plan for a bucket, and checks it
    // against the answers it asked for, so a bucket with no answer function at all would hand its plan to the next one)
    let b0, A; try { b0 = mk(); b0.answers = () => null; A = E.planTrip(b0); } catch (e) { continue; }
    const far = [], lasts = []; // the long rides of the trip with no answer: [day, ride, is the last ride of a day with a time to be back]
    for (let i = 0; i < (b0.days || []).length; i++) { const ep = A[i], d = b0.days[i]; if (!ep || !ep.items || !d) continue; const hard = !!E.hardEnd(d.type), lr = lastRide(ep);
      for (const { x } of rides(ep)) if (x.from && x.to && x.km >= FAR && x.mode !== 'boat' && x.kind !== 'ferry') { far.push({ i, x, hard }); if (hard && x === lr) lasts.push({ i, x }); } }
    if (!far.length) continue; out.far += far.length;
    const answersOf = list => { const m = new Map(); list.forEach((r, n) => { if (!m.has(key(r.x.from, r.x.to))) m.set(key(r.x.from, r.x.to), train(r.x.from, r.x.to, r.x.min, n + 1)); }); return (a, z) => m.get(key(a, z)) || null; };
    // 1: the ride with none of the shipped ways is the ride with no answer at all, for the trip's own places.
    { const ans = answersOf(far), tr = (b, a) => E.makeTravel(b.prefs || {}, b.legModes, b.legs, b.transit, a, E.piersOf(b), b.routes), bP = mk(), bN = mk(), tP = tr(bP, ans), tN = tr(bN, null);
      for (const r of far) { let w = null; try { w = E.dayWindow(Object.assign({}, bN.days[r.i]), tN); } catch (e) {}
        for (const end of [null].concat(((w && w.tail) || []).filter(p => p && (p.backToShip || p.deadline)))) {
        const a = Object.assign({}, r.x.from), z = end && same(end, r.x.to) ? end : end ? null : Object.assign({}, r.x.to); if (!z) continue;
        const lp = tP.estimate(a, z), ln = tN.estimate(Object.assign({}, a), end ? end : Object.assign({}, z));
        if (!packed(lp)) { out.fails.push(`${name} day ${r.i + 1}: the planner did not read the shipped train for a ${Math.round(r.x.km)} km ride (the check gave it one)`); continue; }
        out.twins++;
        if (!lp.noPack) out.fails.push(`${name} day ${r.i + 1}: a ride with a shipped way carries no ride worked out without it`);
        else if (JSON.stringify(lp.noPack) !== JSON.stringify(ln)) out.fails.push(`${name} day ${r.i + 1}: the ride worked out without the shipped train (${lp.noPack.how}, ${lp.noPack.min} min) is not the ride with no answer at all (${ln.how}, ${ln.min} min)`);
        else if (packed(lp.noPack) || partsPacked(lp.noPack)) out.fails.push(`${name} day ${r.i + 1}: the ride worked out without the shipped train still has one`); } } }
    // 2 and 3: the trip planned with shipped trains on the last rides back only, then on every long ride.
    for (const [what, list] of [['last', lasts], ['all', far]]) { if (!list.length) continue;
      const b = mk(); b.answers = answersOf(list); let B; try { B = E.planTrip(b); } catch (e) { out.fails.push(`${name}: planning with shipped trains threw (${String(e && e.message).slice(0, 80)})`); continue; }
      for (let i = 0; i < (b.days || []).length; i++) { const ep = B[i], ea = A[i], d = b.days[i]; if (!ep || !ep.items || !ea || !E.hardEnd(d.type)) continue;
        const rs = rides(ep), lr = lastRide(ep), la = lastRide(ea); if (!rs.some(r => packed(r.x)) && !(la && list.some(r => r.i === i))) continue; out.days++;
        // The rides out: those before the day's first stop or meal. The last ride back: the last ride of the day.
        const k1 = ep.items.findIndex(x => x.t === 'stop' || x.t === 'meal');
        for (const { x, k } of rs) { if (partsPacked(x)) out.fails.push(`${name} day ${i + 1}: a boat ride's land part is on a shipped timetable`);
          if (!packed(x)) continue;
          const first = k1 < 0 || k < k1, last = x === lr;
          if (first && !last) out.outs++; if (!first && !last) { out.mid++; out.fails.push(`${name} day ${i + 1} (${what}): a ride in the middle of a day with a time to be back is on, or offers, a shipped timetable (${x.how}, ${x.min} min)`); } }
        // The time to leave for the last ride: the time to be back less the ride (the screens' own leave-by).
        if (lr && la && E.fin(ep.endBy) && ep.endBy === ea.endBy) {
          if (!same(lr.from, la.from) || !same(lr.to, la.to)) { if (packed(lr)) out.lastMoved++; }
          else lastBack(E, `${name} day ${i + 1} (${what})`, ep, ea, out); } } }
  }
  return out;
}
(function main() {
  const E = engine(null); let bad = 0;
  const saved = fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort().map(f => ({ name: f.replace(/\.json$/, ''), b: JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')) })).filter(t => !ONLY.length || ONLY.includes(t.name));
  const odd = ONLY.length ? [] : oddTrips(); if (odd === null) { log('NOT TESTED the odd trips could not be made'); bad++; }
  const trips = saved.concat(odd || []);
  { const file = path.join(__dirname, 'pack.cjs'), t = builder(require(file)), txt = fs.readFileSync(file, 'utf8'); log(`0 THE PACK ${t.rows} rows of what is shipped`);
    if (t.fails.length) { bad += t.fails.length; log(`FAIL ${t.fails.length}:`); t.fails.forEach(x => log('       ' + x)); }
    for (const [name, from, to] of BUILDER) { if (txt.split(from).length !== 2) { log(`NOT TESTED 4 planted (${name}): the rule's text is not in the pack builder once (update this check)`); bad++; continue; }
      const tmp = path.join(os.tmpdir(), `pack-builder-${process.pid}-${BUILDER.findIndex(b => b[0] === name)}.cjs`); fs.writeFileSync(tmp, txt.replace(from, to)); let m = []; try { m = builder(require(tmp)).fails; } catch (e) { m = ['the copy threw: ' + String(e && e.message).slice(0, 80)]; } fs.rmSync(tmp, { force: true });
      if (m.length) log(`4 PLANTED   caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)}...)`); else { bad++; log(`4 PLANTED   MISSED: ${name}: the check found nothing`); } } }
  { const t = table(E), txt = fs.readFileSync(LEAVE, 'utf8'); log(`2-3 TABLE ${t.rows} made-up days read by the leave-by reading, each as it should`); if (t.fails.length) { bad += t.fails.length; log(`FAIL ${t.fails.length}:`); t.fails.forEach(x => log('       ' + x)); }
    READER.forEach(([name, from, to], k) => { if (txt.split(from).length !== 2) { log(`NOT TESTED 4 planted (${name}): the reading's text is not in ${path.basename(LEAVE)} once (update this check)`); bad++; return; }
      const tmp = path.join(os.tmpdir(), `pack-leave-${process.pid}-${k}.cjs`); fs.writeFileSync(tmp, txt.replace(from, to)); let m = []; try { m = require(tmp).table(E).fails; } catch (e) { m = ['the copy threw: ' + String(e && e.message).slice(0, 80)]; } fs.rmSync(tmp, { force: true });
      if (m.length) log(`4 PLANTED   caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)}...)`); else { bad++; log(`4 PLANTED   MISSED: ${name}: the check found nothing`); } }); }
  const r = read(E, trips);
  log(`1 THE SAME RIDE ${r.twins} rides with a made-up shipped train (the ${r.far} long rides of ${saved.length} saved and ${(odd || []).length} odd trips, as rides of the day and as the ride back to a ship, train or plane)`);
  log(`2-3 THE DAY ${r.days} days with a time to be back planned with shipped trains: ${r.outs} rides out on one, ${r.lastSame} last rides back from the same place as with no answer (${r.lastTrain} of them on the shipped train; ${r.lastWay} by the same way back, ${r.lastOther} by another, read on their own way back), ${r.lastMoved} from another place (not compared), ${r.mid} rides in the middle of a day on one`);
  if (r.fails.length) { bad += r.fails.length; log(`FAIL ${r.fails.length}:`); r.fails.slice(0, 15).forEach(f => log('       ' + f)); }
  else if (!r.twins || !r.lastSame || !r.lastTrain || !r.outs) { bad++; log(`NOT TESTED nothing to read: ${r.twins} rides with a shipped train, ${r.lastSame} last rides to compare, ${r.lastTrain} on the shipped train, ${r.outs} rides out`); }
  else log('ok   the ride without the shipped train is the ride with no answer at all; no leave-by is later with a shipped train than with none on the same way back; only the ride out and the last ride back are ever on one');
  if (!ONLY.length) for (const [name, file, from, to] of PLANTS) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pack-src-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
    const f = path.join(tmp, 'src', 'engine', file), txt = fs.readFileSync(f, 'utf8');
    if (txt.split(from).length !== 2) { log(`NOT TESTED 4 planted (${name}): the rule's text is not in the engine once (update this check)`); bad++; fs.rmSync(tmp, { recursive: true, force: true }); continue; }
    fs.writeFileSync(f, txt.replace(from, to)); const m = read(engine(path.join(tmp, 'src')), trips).fails; fs.rmSync(tmp, { recursive: true, force: true });
    if (m.length) log(`4 PLANTED   caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)}...)`);
    else { bad++; log(`4 PLANTED   MISSED: ${name}: the check found nothing`); } }
  engine(null);
  log(`pack-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
