// R-60: a ride is the same whichever place asks first. The travel calculator (E.makeTravel) remembers each ride it works
// out. The answer is kept for everything the ride reads of its two places (E.RIDE_READS: besides where they are, their
// heights, their notes, a place seen only from the water or across it, the road gap, and at the far end bags in hand and
// a time to be back), so two places on the same spot that differ in any of these never share a ride. Until Dec 22 the
// answer was kept for the two spots alone: a hotel with no height of its own on a square's spot took the square's taxi
// up to a basilica, or the square took the hotel's walk, whichever asked first, and the same day was planned another way
// round when the traveler took it over (R-21, the take-over check, odd125 day 2 and odd126 day 9). Made-up places only:
//   1 TABLE  for each thing a ride reads, two places on the same spot that differ only in it, each asked for its ride on
//            one calculator, one first and then the other, and the other way round: each answer is the one a calculator
//            of its own gives that place alone (minutes, way, options and notes). A row whose two places get the same
//            ride alone proves nothing and fails.
//   2 READS  every property of a place that the rides of the table read (a walk up a hill, a taxi, a boat to an island, a
//            ride back to a ship with the port's own shuttle, bags in hand) is one the memo keeps the ride for: a ride
//            that comes to read another one fails here until the memo keeps it too.
//   3 PLANTED copies of the engine, each with the memo kept for less (the two spots only; not the heights; not the far
//            end's time to be back), must fail.
// Usage: node tools/beta2/ride-memo-check.cjs
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const SRC = path.join(__dirname, '..', '..', 'src');
function run(E) {
  const bad = [], t = (c, m) => { if (!c) bad.push(m); };
  if (!E.RIDE_READS || !Array.isArray(E.RIDE_READS.from) || !Array.isArray(E.RIDE_READS.to)) return ['the engine does not say what a ride reads of its places (E.RIDE_READS)'];
  // Reads of each place, by side, while the table runs (2 READS).
  const reads = { from: new Set(), to: new Set() }, seen = (p, side) => new Proxy(p, {
    get: (o, k) => { if (typeof k === 'string') reads[side].add(k); return o[k]; },
    has: (o, k) => { if (typeof k === 'string') reads[side].add(k); return k in o; },
    ownKeys: o => { reads[side].add('(every property)'); return Reflect.ownKeys(o); } });
  const travel = () => E.makeTravel({ walk: 'medium' }, {}, null, null, null, null);
  const text = r => JSON.stringify(r);
  // A spot in an old town, a church 1.6 km west and 38 m up, a square 1 km north on the flat, a sight 6 km out, a port 15 km out.
  const P = { lat: 41.8986, lng: 12.4769 }, C = { lat: 41.9022, lng: 12.4539 }, N = { lat: 41.9076, lng: 12.4769 }, F = { lat: 41.8500, lng: 12.5300 }, S = { lat: 41.8000, lng: 12.6200 };
  const at = (p, extra) => Object.assign({}, p, extra);
  // What each listed property is set to on one of the two places (the other has none), the spot they share and the other
  // end of the ride, for either end (a height is read on the way up: the spot low for the start, high for the far end).
  const SET = {
    ele: { from: [25, P, at(C, { ele: 63 })], to: [63, C, at(P, { ele: 25 })] }, travelNote: ['Boat from the old harbour, about 20 min', C, P], access: ['Seen from the water only', C, P],
    acrossWater: ['isle-1', C, P], startNote: ['A shuttle bus runs every 20 minutes from the port to the centre.', C, P], roadGap: [3000, F, P],
    bags: [true, N, P], backToShip: [true, S, P], deadline: [true, S, P],
  };
  const ROWS = [];
  for (const side of ['from', 'to']) for (const k of E.RIDE_READS[side]) { const set = SET[k] && (Array.isArray(SET[k]) ? SET[k] : SET[k][side]);
    if (!set) { bad.push(`1 no row for "${k}" (${side === 'from' ? 'the place a ride starts from' : 'the place it goes to'}): add one to this check`); continue; }
    const [v, spot, other] = set; ROWS.push([k + (side === 'to' ? ' (far end)' : ''), at(spot, { [k]: v }), at(spot, {}), other, side]); }
  // And a ship and a train to be back for, on one spot: the ride back says which it is for.
  ROWS.push(['a ship, not a train, to be back for', at(S, { backToShip: true }), at(S, { deadline: true }), P, 'to']);
  let rows = 0;
  for (const [what, x1, x2, other, side] of ROWS) {
    const ask = (tr, x) => side === 'from' ? tr.estimate(seen(x, 'from'), seen(other, 'to')) : tr.estimate(seen(other, 'from'), seen(x, 'to'));
    const alone1 = text(ask(travel(), x1)), alone2 = text(ask(travel(), x2));
    if (alone1 === alone2) { bad.push(`1 ${what}: the two places on the same spot get the same ride alone, so this row proves nothing (change the row)`); continue; }
    rows++;
    for (const [first, second, f, s] of [[x1, x2, alone1, alone2], [x2, x1, alone2, alone1]]) {
      const tr = travel(), r1 = text(ask(tr, first)), r2 = text(ask(tr, second));
      t(r1 === f, `1 ${what}: asked first, the ride is not the one the place gets alone`);
      t(r2 === s, `1 ${what}: asked second, after the other place on the same spot, the ride is the other place's or another (${r2.slice(0, 140)}), not the one it gets alone (${s.slice(0, 140)})`);
    }
  }
  t(rows === ROWS.length && rows > 0, `1 only ${rows} of ${ROWS.length} rows could be read`);
  // 2 READS: every property read is one the ride is kept for (or where the place is, a cable car's end, and the memo's own
  // split by a fixed time, which keeps rides apart already).
  const own = { from: new Set(['lat', 'lng', 'viaLift'].concat(E.RIDE_READS.from)), to: new Set(['lat', 'lng', 'viaLift', 'fixed'].concat(E.RIDE_READS.to)) };
  for (const side of ['from', 'to']) for (const k of reads[side]) t(own[side].has(k), `2 a ride reads "${k}" of the place it ${side === 'from' ? 'starts from' : 'goes to'}, but the memo doesn't keep the ride for it (add it to E.RIDE_READS)`);
  t(reads.from.size > 3 && reads.to.size > 3, '2 the table read too little of its places to say anything');
  return bad;
}
const real = run(require('./engine.cjs'));
for (const m of real) console.log('FAIL ' + m);
if (!real.length) console.log('ok   every ride is the same whichever place on the same spot asks first, and every property a ride reads is one its memo keeps');
// Planted, one at a time: each must be seen.
const PLANTS = [
  ['the memo kept for the two spots only', '10-travel.js', 'const sameReads = (r, a, b) => same(r[0], a.ele) &&', 'const sameReads = (r, a, b) => true || same(r[0], a.ele) &&'],
  ['the memo blind to a height not known', '10-travel.js', 'const same = (x, y) => x === y || (x !== x && y !== y);', 'const same = (x, y) => x === y || x == null || y == null || (x !== x && y !== y);'],
  ['the memo blind to the heights', '10-travel.js', 'same(r[0], a.ele) && same(r[1], a.travelNote)', 'same(r[1], a.travelNote)'],
  ['the ride back to a ship kept for a train\'s too', '10-travel.js', ' && same(r[13], b.backToShip) && same(r[14], b.deadline)', ''],
  ['a ride that reads more than the memo keeps', '10-travel.js', 'const sNote = a.startNote || b.startNote || "";', 'const sNote = a.startNote || b.startNote || a.harbourNote || "";'],
];
let blind = 0;
for (const [name, file, want, to] of PLANTS) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'memo-plant-')); fs.cpSync(SRC, tmp, { recursive: true });
  const f = path.join(tmp, 'engine', file), s = fs.readFileSync(f, 'utf8');
  if (s.split(want).length !== 2) { console.log(`FAIL the planted copy "${name}" could not be made: the engine text it changes is not there once (update this check)`); process.exit(1); }
  fs.writeFileSync(f, s.replace(want, () => to));
  const out = cp.spawnSync(process.execPath, ['-e', `const E=require(${JSON.stringify(path.join(__dirname, 'engine.cjs'))});process.stdout.write(JSON.stringify((${run.toString()})(E)))`], { cwd: __dirname, env: Object.assign({}, process.env, { ENGINE_SRC: tmp }), encoding: 'utf8' });
  let planted = []; try { planted = JSON.parse(out.stdout); } catch (e) { console.log('FAIL planted run broke: ' + (out.stderr || '').slice(0, 300)); process.exit(1); }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`planted (${name}): ${planted.length} finding(s)${planted.length ? ' (' + planted[0].slice(0, 150) + ')' : ' - BLIND'}`); if (!planted.length) blind++;
}
console.log(`ride-memo-check: ${real.length ? real.length + ' failed' : 'all passed'}${blind ? ', but ' + blind + ' planted copies went unseen' : `; planted ${PLANTS.length} of ${PLANTS.length} caught`}`);
process.exit(real.length || blind ? 1 : 0);
