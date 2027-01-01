// Shortcuts for planning time plan exactly what the planner plans without them (rule R-25; Dec 23 2026, the release
// check: one odd trip took 5.1 s to plan where 5 s is the most, after the week's day-fit rules made it weigh more orders
// of a day's stops; every trip of that check planned in under 3 s on its usual machine, and that run's machine was about
// twice as slow). The day fit (src/engine/70-day.js) and its neighbour test (src/engine/60-route.js) take these
// shortcuts, each giving the same answer in less time:
//   A  an order tried in the move-by-move repair is timed on from where it first differs from the order it is tried
//      against: the walk up to there is that order's own. Never on a day with a time to be back and a place across the
//      water or reached by boat in it (E.sharesWalk): there the timeline marks a stop after it was timed (a boat back that
//      may not sail marks the stop it leaves from), and a walk timed on would carry another order's mark;
//   B  the walk an order was just timed with is the walk its lunch is worked out from (not timed a second time);
//   C  a day's meal sums are made in one pass over its items;
//   D  on a day that keeps two neighbours side by side, an order the repair tries that splits them is passed over before
//      it is timed (it is known from the order alone), not once it is timed with its lunch (Jan 1 2027, E208);
//   E  the neighbour test reads which places can be neighbours once for an order, not again for every pair, and passes
//      over two places farther apart north to south than neighbours can be without working out the distance between
//      them (Jan 1 2027, E208);
//   F  the places to eat tried in a gap between two stops are worked out once a day for the same two stops and the same
//      places to eat, the quick search and the full one apart (Jan 1 2027, E208);
//   G  a day whose visits alone run more than an hour past its end is not ordered and mended move by move before its
//      first stop is given up: it is timed the quick way, and the minutes that stop's reason names are read at the end
//      from the day in full, only when that reason is still the one said (Jan 1 2027, E208);
//   H  the stop to give up is chosen from the day just timed the quick way, when the loop has that day (not timed
//      twice; Jan 1 2027, E208).
// (Not taken: an order whose cost with no lunch already reaches the order it has to beat is still given its lunch. Lunch
// does not only add time: on the test trips 986 of 35,586 lunches tried ended the day earlier than the same order with no
// lunch, by up to 43 min, most of them inside a long visit, so such a bound would change plans; Dec 23.)
// (Not taken either, Jan 1 2027: in the try back, passing over the full timing of a stop given up when no order of the
// day with it fits with no lunch. On the test trips that passes over 514 of the 649 full timings, and 7 of those stops do
// fit and come back into their day.)
// The rule, read on finished plans:
//   1 SAME PLANS  every saved trip and every odd trip (tools/beta2/odd-trips.cjs, 300 trips, seed 1) plans every day the
//                 same, everything the plan holds, with the planner as it is and with a copy that has the shortcuts taken
//                 out (each written below as the text that takes it out).
//   1b TRY BACK OFF  the same, with the try back turned off in both (the step that tries each stop given up back in and
//                 tells its reason again, R-62). Every stop given up then stays out with its first reason, so a stop
//                 given up for nothing, which the try back would bring back, shows; and a reason first said on a day
//                 timed the quick way (G) is read at the end, from the day in full, where with the try back on no test
//                 trip reads one (each is told again). Every day the same both ways, and at least one reason read so.
//   2 LESS WORK   the copy without them times more stops (a stop counts once for each walk that times it) and works out
//                 more distances: the shortcuts are in use, not dead code.
//   3 THE GUARD   TABLE rows of days made up here: where the walk may be timed on and where not (E.sharesWalk); and the
//                 reason, on the timeline itself: a walk timed on from another order's walk still carries that order's
//                 boat mark on a stop across the water, where a walk of its own has none.
//   3b MADE-UP ORDERS  the neighbour test gives the same answer with the shortcut and without it on made-up orders (seeded),
//                 anywhere on earth, with places far off, places with no position or a position past a pole, a place
//                 written from the far side of a pole (the same place as another), a latitude given as text, a longitude
//                 given past the date line, and with a guide judgment putting sights on one walk.
//   4 PLANTED     copies of the planner with a shortcut that isn't exact: the check must fail on each (else it is blind).
//                 One that plans every trip the same is read again with the try back turned off (1b): the try back
//                 brings back a stop given up for nothing when it fits, which hides the stop given up.
// Usage: node tools/beta2/shortcut-check.cjs [--trips odd-trips.json] [--n 300] [--only name,name]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 300), TRIPS = arg('trips', ''), ONLY = (arg('only', '') || '').split(',').filter(Boolean), JUST = (arg('plants', '') || '').split(',').filter(Boolean).map(Number);
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const log = s => console.log(s);
const DAY = path.join('engine', '70-day.js'), ROUTE = path.join('engine', '60-route.js');
// The neighbour test with its shortcut (E), and as it was without it.
const SPLIT = ['  const split = seq => { const n = seq.length, lim = Math.max(E.NEIGHBOUR_KM, typeof E.judgedTogether === "function" ? E.TOGETHER_KM : 0) / 111;',
  '    const can = new Array(n), real = new Array(n);',
  '    for (let k = 0; k < n; k++) { const x = seq[k]; can[k] = !x.far && E.fin(x.lat); real[k] = can[k] && E.fin(x.lng) && Math.abs(x.lat) <= 90; }',
  '    for (let i = 0; i < n; i++) { if (!can[i]) continue; const a = seq[i];',
  '      for (let j = i + 2; j < n; j++) { if (!can[j]) continue; const b = seq[j];',
  '        if (real[i] && real[j] && Math.abs(a.lat - b.lat) > lim) continue;',
  '        if (E.hav(a, b) > E.NEIGHBOUR_KM && !together(a, b)) continue;',
  '        if (seq.slice(i + 1, j).some(x => E.fin(x.lat) && E.hav(x, a) > E.DETOUR_KM && E.hav(x, b) > E.DETOUR_KM)) return [i, j]; } }',
  '    return null; };'].join('\n');
const SPLIT_WAS = ['  const split = seq => { for (let i = 0; i < seq.length; i++) for (let j = i + 2; j < seq.length; j++) {',
  '    const a = seq[i], b = seq[j]; if (a.far || b.far || !E.fin(a.lat) || !E.fin(b.lat) || (E.hav(a, b) > E.NEIGHBOUR_KM && !together(a, b))) continue;',
  '    if (seq.slice(i + 1, j).some(x => E.fin(x.lat) && E.hav(x, a) > E.DETOUR_KM && E.hav(x, b) > E.DETOUR_KM)) return [i, j]; } return null; };'].join('\n');
// Each shortcut taken out: [shortcut, its text, the text without it, its file (the day fit when none)]. Made in this order.
const OUT = [
  ['A the repair times each order whole', 'const base = sharesWalk(order, win, ctx) ? walk(order, win, ctx) : null,', 'const base = null,'],
  ['B the lunch search times the order again', 'const c = withLunch(o, win, ctx, false, bare), p = cost(c);', 'const c = withLunch(o, win, ctx), p = cost(c);'],
  ['C each meal sum in a pass of its own', 'r.lateMeal = lateMeal; r.mealPen = mealPen; r.lunchLate = lunchLate; r.lunchShort = lunchShort; r.visitCut = visitCut;',
    'r.lateMeal = r.items.reduce((a, x) => a + (x.lateMeal || 0), 0); r.mealPen = r.items.reduce((a, x) => a + (x.lateMeal || 0) * (x.pinned ? 10 : 1), 0);'
    + ' r.lunchLate = r.items.reduce((a, x) => a + (x.t === "meal" && x.meal === "Lunch" && !x.pinned && E.fin(x.at) ? Math.max(0, x.at - E.LUNCH_BY) : 0), 0);'
    + ' r.lunchShort = r.items.reduce((a, x) => a + (x.t === "meal" && x.meal === "Lunch" && !x.booked && !x.chosen && !x.packed && x.min > 0 ? Math.max(0, E.MEALS[0].len - x.min) : 0), 0);'
    + ' r.visitCut = seq.reduce((a, x) => a + (x && x.lunchCut ? x.lunchCut : 0), 0);'],
  ['D the repair times an order that splits neighbours, lunch and all, before passing it over (its early test taken away)', 'if (together && E.splitNeighbours(o)) continue;', ''],
  ['D (and the same test put back where it was, after the order is timed with its lunch)', 'if (ci >= nMoves && c.r.rideMin > cur.r.rideMin + 1) continue;', 'if (ci >= nMoves && c.r.rideMin > cur.r.rideMin + 1) continue; if (together && E.splitNeighbours(o)) continue;'],
  ['E the neighbour test as it was: every place read again for each pair, every distance worked out', SPLIT, SPLIT_WAS, ROUTE],
  ['F the places to eat in a gap worked out again each time', 'cands = my.pick ? [my.pick] : cb[ck] || (cb[ck] = [...new Map(', 'cands = my.pick ? [my.pick] : ([...new Map('],
  ['G a day far over ordered and mended in full before its first stop is given up', 'const quickFirst = (() => {', 'const quickFirst = null && (() => {'],
  ['H the stop to give up chosen from a day timed the quick way again', 'win, ctx, why, cur.roughly || cur === quickFirst ? cur : null)', 'win, ctx, why, null)'],
];
// 1b: the try back turned off (in both), and the reasons read at the end counted (in the planner as it is).
const TRY_BACK_OFF = ['the try back', 'for (let pass = 0; pass < 3; pass++) {', 'for (let pass = 0; pass < 0; pass++) {'];
const COUNT_LATER = ['the reasons read at the end', 'open.forEach(({ x, needsOf }) => { x.needs = needsOf(full); });', 'open.forEach(({ x, needsOf }) => { x.needs = needsOf(full); }); E.__readLater = (E.__readLater || 0) + open.length;'];
// Planted copies: [name, text, what it becomes, its file (the day fit when none)]. Each must make the check fail.
const PLANTS = [
  ['an order timed on from one stop after where it first differs', '{ r: base, k: from0(o) }', '{ r: base, k: from0(o) + 1 }'],
  ['the guard blind to a place to eat reached by boat', 'w = eats.some(r => wetPlace(r));', 'w = false;'],
  ['the walk of the order it is tried against handed to the lunch search', 'const c = withLunch(o, win, ctx, false, bare), p = cost(c);', 'const c = withLunch(o, win, ctx, false, base || bare), p = cost(c);'],
  ['the guard taken away: every day times its orders on from another\'s walk', 'if (!win.hard) return true;', 'return true;'],
  ['the one pass keeping only the last item\'s late minutes for a meal, not their sum', 'lateMeal += lm;', 'lateMeal = lm;'],
  ['the repair passing over an order that splits neighbours on a day that does not keep them side by side too', 'if (together && E.splitNeighbours(o)) continue;', 'if (E.splitNeighbours(o)) continue;'],
  ['the neighbour test passing over places within neighbour distance (its north-south bound three times too small)', 'E.TOGETHER_KM : 0) / 111;', 'E.TOGETHER_KM : 0) / 333;', ROUTE],
  ['the neighbour test reading a latitude past a pole as a real one (the same place, written from the far side of the pole)', 'real[k] = can[k] && E.fin(x.lng) && Math.abs(x.lat) <= 90;', 'real[k] = can[k] && E.fin(x.lng);', ROUTE],
  ['the quick search and the full one sharing the places to eat they try in a gap', 'const ck = quick ? "q" : "f"', 'const ck = "f"'],
  ['the places to eat tried after a stop kept for that stop whatever stop comes next', 'let cb = ca.get(b || null); if (!cb) ca.set(b || null, cb = {});', 'let cb = ca.get(null); if (!cb) ca.set(null, cb = {});'],
  ['a day over by any time timed the quick way first', 'if (!(win.start + visits - toLunch - win.endBy > 66)) return null;\n      const q = arrange(keep, win, ctx, true); return q.r.over > 66 ? q : null; })();', 'const q = arrange(keep, win, ctx, true); return q.r.over > 0 ? q : null; })();'],
  ['the reason of the first stop given up read at once from the day timed the quick way', 'needs: shut ? null : withIt === quickFirst ? LATER : needsOf(withIt) });', 'needs: shut ? null : needsOf(withIt) });'],
  ['that reason read at the end from the day as it ends, not from the day in full as it began', 'const full = arrange(keep0, win, ctx);', 'const full = arrange(keep, win, ctx);'],
  ['the stop to give up chosen from whatever day the loop has, timed in full or not', 'win, ctx, why, cur.roughly || cur === quickFirst ? cur : null)', 'win, ctx, why, cur)'],
];
// An engine loaded from a copy of src/ with some texts replaced (none: the planner as it is).
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('./engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
const copies = [];
function copyWith(swaps) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shortcut-src-')); copies.push(tmp); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
  const texts = new Map(), missing = [];
  for (const [name, from, to, file] of swaps) { const f = path.join(tmp, 'src', file || DAY); if (!texts.has(f)) texts.set(f, fs.readFileSync(f, 'utf8')); const txt = texts.get(f);
    if (txt.split(from).length !== 2) { missing.push(name); continue; } texts.set(f, txt.replace(from, () => to)); }
  for (const [f, txt] of texts) fs.writeFileSync(f, txt); return { src: path.join(tmp, 'src'), missing }; }
// Every stop a walk times, counted on the engine's own walk (a walk timed on from another counts only what it times), and
// every distance worked out.
function counting(E) { const w = E.walkDay, h = E.hav, n = { stops: 0, walks: 0, hav: 0 };
  E.walkDay = function (seq, win, ride, siteDay, from) { n.walks++; const st = from && from.r && from.r.states && from.r.states[from.k]; n.stops += (seq || []).length - (st ? from.k : 0); return w.call(this, seq, win, ride, siteDay, from); };
  E.hav = function (a, b) { n.hav++; return h.call(this, a, b); };
  return n; }
// The plans as text, day by day (a part met twice is written once, as in the plan ledger's own reading).
const shown = plans => (plans || []).map(p => { const seen = new WeakSet(); return JSON.stringify(p == null ? null : p, (k, x) => { if (x && typeof x === 'object') { if (seen.has(x)) return '[seen]'; seen.add(x); } if (typeof x === 'number' && !isFinite(x)) return String(x); return x; }); });
function planned(E, t) { try { return shown(E.planTrip(E.applyPlaces(JSON.parse(JSON.stringify(t.b)), places))); } catch (e) { return ['does not plan: ' + String(e && e.message).slice(0, 160)]; } }
function trips() {
  const out = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => { const j = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); return { name: f.replace(/\.json$/, ''), b: j.bucket || j }; });
  let odd = null;
  if (TRIPS && fs.existsSync(TRIPS)) odd = JSON.parse(fs.readFileSync(TRIPS, 'utf8'));
  else { const f = path.join(os.tmpdir(), `shortcut-odd-${process.pid}.json`);
    const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'beta2', 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 64 << 20 });
    if (r.status === 0 && fs.existsSync(f)) { odd = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); } }
  if (odd) for (const t of odd.slice(0, N)) out.push({ name: t.name, b: t.bucket });
  return { list: out.filter(t => t.b && Array.isArray(t.b.days) && (!ONLY.length || ONLY.some(o => t.name.includes(o)))), odd: odd ? Math.min(N, odd.length) : 0 };
}
// Two engines over the same trips: the days that differ (stops at the first trip that differs when first is set). The
// plans of the copy without shortcuts are kept, so each planted copy is read against them without planning them again.
const kept = new Map(), kept1b = new Map();
function compare(A, B, list, first, store) { const diff = [], keep = store || kept; let days = 0;
  for (const t of list) { const a = planned(A, t), b = keep.get(t.name) || planned(B, t); if (!keep.has(t.name)) keep.set(t.name, b);
    for (let i = 0; i < Math.max(a.length, b.length); i++) { days++; if (a[i] !== b[i]) diff.push(`${t.name} day ${i + 1}`); }
    if (first && diff.length) break; }
  return { diff, days }; }
// 1b: every trip planned with the try back turned off, both ways; the reasons read at the end counted, and where.
function readLater(E1, R1, list) { const at = [], diff = []; let days = 0, reads = 0;
  for (const t of list) { const was = E1.__readLater || 0, a = planned(E1, t), n = (E1.__readLater || 0) - was; if (n) { reads += n; at.push(t); }
    const b = planned(R1, t); kept1b.set(t.name, b);
    for (let i = 0; i < Math.max(a.length, b.length); i++) { days++; if (a[i] !== b[i]) diff.push(`${t.name} day ${i + 1}`); } }
  return { at, diff, days, reads }; }
// 3: where the walk may be timed on (a made-up day: head, tail, stops, places to eat, the traveler's own lunch place).
function table(E) { const fails = [], here = { lat: 41.38, lng: 2.17 }, at = (dlat, x) => Object.assign({ lat: here.lat + dlat, lng: here.lng }, x || {});
  const ship = at(0, { name: 'Ship', fixed: true }), stop = (id, x) => at(0.004 * id, Object.assign({ id: 's' + id, name: 'Sight ' + id, minutes: 60 }, x || {}));
  const day = (hard, o) => Object.assign({ hard, start: 9 * 60, endBy: 17 * 60, head: [ship], tail: [ship] }, o || {});
  const eats = [{ name: 'A place to eat', lat: here.lat, lng: here.lng + 0.002 }], boatEat = [{ name: 'A place to eat on the island', lat: here.lat + 0.1, lng: here.lng, travelNote: 'Reached by boat from the harbour' }];
  const rows = [
    ['a day with no time to be back, a stop across the water', day(false), [stop(1), stop(2, { acrossWater: 'The island' })], { eats }, true],
    ['a day with a time to be back, nothing across the water', day(true), [stop(1), stop(2)], { eats }, true],
    ['a day with a time to be back, a stop across the water', day(true), [stop(1), stop(2, { acrossWater: 'The island' })], { eats }, false],
    ['a day with a time to be back, a stop reached by boat', day(true), [stop(1, { travelNote: 'Reached by boat from the harbour' }), stop(2)], { eats }, false],
    ['a day with a time to be back, a stop seen only from the water', day(true), [stop(1, { access: 'Seen from the water only' }), stop(2)], { eats }, false],
    ['a day with a time to be back, its start reached by boat', day(true, { head: [at(0, { name: 'Tender landing', fixed: true, travelNote: 'Reached by boat from the ship' })] }), [stop(1), stop(2)], { eats }, false],
    ['a day with a time to be back, its end across the water', day(true, { tail: [at(0, { name: 'Ship', fixed: true, acrossWater: 'The anchorage' })] }), [stop(1), stop(2)], { eats }, false],
    ['a day with a time to be back, a place to eat reached by boat', day(true), [stop(1), stop(2)], { eats: eats.concat(boatEat) }, false],
    ['a day with a time to be back, the traveler\'s lunch place reached by boat', day(true), [stop(1), stop(2)], { eats, mealPrefs: { Lunch: { pick: boatEat[0] } } }, false],
  ];
  for (const [name, win, order, ctx, want] of rows) { const got = E.sharesWalk(order, win, Object.assign({ eats: [] }, ctx)); if (got !== want) fails.push(`3 TABLE ${name}: ${got ? 'timed on from another order\'s walk' : 'timed whole'}, where it must be ${want ? 'timed on' : 'timed whole'}`); }
  // Why: on such a day the timeline marks the stop a boat back leaves from after that stop was timed.
  let why = null;
  { const isle = id => at(0.05 + 0.002 * id, { id: 'i' + id, name: 'Island sight ' + id, minutes: 60, acrossWater: 'The island' }), I1 = isle(1), I2 = isle(2), main = stop(1);
    // (the day starts on the island, so the stops there are reached on foot: only the boat back marks one)
    const wet = p => !!(p && p.acrossWater), win = day(true, { date: '2027-07-01', head: [at(0.05, { name: 'Landing', fixed: true, acrossWater: 'The island' })] });
    const ride = (a, b) => wet(a) !== wet(b) ? { mode: 'ferry', kind: 'ferry', how: 'Boat', min: 40, km: 5, isle: wet(a) ? 'back' : 'out' } : { mode: 'walk', kind: 'walk', how: 'Walk', min: 8, km: 0.6 };
    try { const base = E.walkDay([I1, main], win, ride, () => null), mine = E.walkDay([I1, I2], win, ride, () => null), on = E.walkDay([I1, I2], win, ride, () => null, { r: base, k: 1 });
      const mark = r => { const x = r.items.find(y => y.t === 'stop' && y.id === 'i1'); return x ? x.noBoat || null : 'no stop'; };
      why = { base: mark(base), mine: mark(mine), on: mark(on) }; } catch (e) { fails.push('3 WHY the made-up island day did not walk: ' + String(e && e.message).slice(0, 120)); } }
  return { fails, rows: rows.length, why };
}
// 3b: the neighbour test of two engines on the same made-up orders (the same seed each time).
function orders(A, B) { const fails = []; let seed = 7, tried = 0, splits = 0;
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  const one = seq => { tried++; let a, b; try { a = JSON.stringify(A.splitNeighbours(seq)); } catch (e) { a = 'error ' + e.message; } try { b = JSON.stringify(B.splitNeighbours(seq)); } catch (e) { b = 'error ' + e.message; }
    if (a !== 'null') splits++; if (a !== b && fails.length < 3) fails.push(`3b MADE-UP ORDERS the neighbour test says ${a} where it says ${b} without the shortcut, for ${JSON.stringify(seq).slice(0, 160)}`); };
  const made = (len, c, spread, odd) => { const seq = []; for (let k = 0; k < len; k++) { const p = { id: 'p' + k, lat: c.lat + (rnd() - 0.5) * spread, lng: c.lng + (rnd() - 0.5) * spread * 1.5 };
      const e = odd ? rnd() : 1; if (e < 0.03) p.far = true; else if (e < 0.05) p.lat = String(p.lat); else if (e < 0.06) delete p.lng; else if (e < 0.065) p.lat = 90 + rnd() * 10; else if (e < 0.07) p.lat = NaN; else if (e < 0.075) p.lng = 'x'; else if (e < 0.08) p.lat = null; else if (e < 0.085) p.lng += 360;
      // (a place written from the far side of a pole, the same place as one before it in the order: 180 degrees less
      // its latitude, half way round in longitude, one E.hav puts at no distance from it)
      else if (e < 0.1 && k > 1) { const q = seq[Math.floor(rnd() * k)]; if (typeof q.lat === 'number' && typeof q.lng === 'number') { p.lat = 180 - q.lat; p.lng = q.lng + 180; } }
      seq.push(p); } return seq; };
  for (let t = 0; t < 40000; t++) one(made(3 + Math.floor(rnd() * 14), { lat: -89.9 + rnd() * 179.8, lng: -180 + rnd() * 360 }, [0.002, 0.005, 0.01, 0.03, 0.1][Math.floor(rnd() * 5)], true));
  // (with a guide judgment putting some sights on the same walk, as the app sets it from its judged data)
  const was = [A.judgedTogether, B.judgedTogether], judged = (x, y) => (x.id.charCodeAt(1) + y.id.charCodeAt(1)) % 3 === 0;
  A.judgedTogether = B.judgedTogether = judged;
  try { for (let t = 0; t < 15000; t++) one(made(3 + Math.floor(rnd() * 10), { lat: -89.9 + rnd() * 179.8, lng: -180 + rnd() * 360 }, [0.01, 0.02, 0.04][Math.floor(rnd() * 3)], rnd() < 0.3)); }
  finally { [A, B].forEach((X, k) => { if (was[k] === undefined) delete X.judgedTogether; else X.judgedTogether = was[k]; }); }
  return { fails, tried, splits }; }
(() => {
  let bad = 0; const t0 = Date.now(), { list, odd } = trips();
  if (!list.length) { log('NOT TESTED: no trip to plan'); process.exit(1); }
  if (!ONLY.length && !odd) { bad++; log('NOT TESTED: the odd trips could not be made (tools/beta2/odd-trips.cjs)'); }
  const E = engine(null), nE = counting(E), ref = copyWith(OUT);
  if (ref.missing.length) { bad++; log(`NOT TESTED: the shortcut's text is not in the planner once, for ${ref.missing.join('; ')} (update this check)`); }
  const R = engine(ref.src), nR = counting(R);
  // 1 and 2 (--plants k,k reads only those planted copies: for working on this check, never in the gate).
  if (JUST.length) bad++, log('NOT TESTED 1-3: only planted copies ' + JUST.join(', ') + ' read (--plants)');
  const ta = Date.now(); const one = JUST.length ? { diff: [], days: 0 } : compare(E, R, list, false), secs = ((Date.now() - ta) / 1000).toFixed(0);
  log(`1 SAME PLANS ${list.length} trips (${list.length - odd} saved, ${odd} odd), ${one.days} days, planned with the shortcuts and without them (${secs} s for both): ${one.diff.length} day(s) differ`);
  if (one.diff.length) { bad++; log('FAIL 1 the shortcuts change what is planned: ' + one.diff.slice(0, 12).join(', ') + (one.diff.length > 12 ? ' ...' : '')); }
  else log('ok   1 every day planned the same with the shortcuts and without them');
  // 1b.
  const e1 = copyWith([TRY_BACK_OFF, COUNT_LATER]), r1 = copyWith(OUT.concat([TRY_BACK_OFF])), miss1 = e1.missing.concat(r1.missing);
  if (miss1.length) { bad++; log(`NOT TESTED 1b: the text is not in the planner once, for ${[...new Set(miss1)].join('; ')} (update this check)`); }
  const E1 = engine(e1.src), R1 = engine(r1.src), tb = Date.now(), lb = JUST.length ? { at: [], diff: [], days: 0, reads: 0 } : readLater(E1, R1, list);
  if (!JUST.length) {
    log(`1b TRY BACK OFF ${list.length} trips, ${lb.days} days, planned with the shortcuts and without them, the try back turned off in both (${((Date.now() - tb) / 1000).toFixed(0)} s for both): ${lb.diff.length} day(s) differ; ${lb.reads} reason(s) first said on a day timed the quick way read at the end from the day in full, on ${lb.at.length} trip(s)`);
    if (!lb.reads) { bad++; log('NOT TESTED 1b: no trip reads a reason at the end, so that reading is not proven (read 70-day.js: is a day far over still timed the quick way first?)'); }
    if (lb.diff.length) { bad++; log('FAIL 1b with the try back turned off, the shortcuts change what is planned: ' + lb.diff.slice(0, 12).join(', ') + (lb.diff.length > 12 ? ' ...' : '')); }
    else log('ok   1b every day planned the same with the try back turned off, every reason read at the end the one read at once without the shortcuts');
  }
  log(`2 LESS WORK stops timed: ${nE.stops} with the shortcuts, ${nR.stops} without (${nR.stops ? Math.round(100 - 100 * nE.stops / nR.stops) : 0}% fewer); walks: ${nE.walks} and ${nR.walks}; distances worked out: ${nE.hav} and ${nR.hav} (${nR.hav ? Math.round(100 - 100 * nE.hav / nR.hav) : 0}% fewer)`);
  if (!JUST.length && !(nE.stops < nR.stops && nE.hav < nR.hav)) { bad++; log('FAIL 2 the shortcuts time no fewer stops, or work out no fewer distances, than the planner without them: they are not in use'); } else log('ok   2 the shortcuts are in use');
  // 3 and 3b.
  const g = table(E);
  if (g.fails.length) { bad += g.fails.length; g.fails.forEach(f => log('FAIL ' + f)); } else log(`ok   3 TABLE ${g.rows} made-up days: timed on only where no stop is marked after it was timed`);
  if (g.why) { const shows = !!g.why.base && !g.why.mine && !!g.why.on;
    log(`${shows ? 'ok  ' : 'note'} 3 WHY on a day with a time to be back, the island stop before a boat back that may not sail is marked "${g.why.base}"; timed with another island stop next, its own walk marks it ${g.why.mine ? '"' + g.why.mine + '"' : 'not at all'}, a walk timed on from the first order's ${g.why.on ? 'still says "' + g.why.on + '"' : 'not at all'}` + (shows ? '' : ' (the timeline no longer marks a stop after it was timed: the guard may be needless; read 90-timeline.js)')); }
  const so = orders(E, R);
  if (so.fails.length) { bad++; so.fails.forEach(f => log('FAIL ' + f)); } else log(`ok   3b MADE-UP ORDERS ${so.tried} orders, ${so.splits} with two neighbours split: the same answer with the shortcut and without it`);
  if (!so.splits) { bad++; log('NOT TESTED 3b: no made-up order splits two neighbours (update this check)'); }
  // 4: each planted copy must fail (read on the trips until the first that differs; one that plans every trip the same is
  // read again with the try back turned off, the same way).
  for (const [name, from, to, file] of PLANTS.filter((x, k) => !JUST.length || JUST.includes(k + 1))) { const c = copyWith([[name, from, to, file]]);
    if (c.missing.length) { bad++; log(`NOT TESTED 4 planted (${name}): its text is not in the planner once (update this check)`); continue; }
    const P = engine(c.src), gt = table(P).fails, ot = file === ROUTE ? orders(P, R).fails : [];
    let m = gt.length || ot.length ? { diff: [] } : compare(P, R, list, true), also = '';
    if (!gt.length && !ot.length && !m.diff.length) { const c1 = copyWith([[name, from, to, file], TRY_BACK_OFF]);
      if (c1.missing.length) { bad++; log(`NOT TESTED 4 planted (${name}): the try back's text is not in the planner once (update this check)`); continue; }
      m = compare(engine(c1.src), R1, list, true, kept1b); also = ' with the try back turned off'; }
    const caught = m.diff.length || gt.length || ot.length;
    if (caught) log(`4 PLANTED   caught: ${name}: ${m.diff.length ? 'planned differently' + also + ' (' + m.diff[0] + ')' : (gt[0] || ot[0]).slice(0, 140)}`);
    else { bad++; log(`4 PLANTED   MISSED: ${name}: the check found nothing`); } }
  engine(null); for (const d of copies) fs.rmSync(d, { recursive: true, force: true });
  log(`shortcut-check: ${bad ? bad + ' failed' : 'passed'} (${Math.round((Date.now() - t0) / 1000)} s)`);
  process.exit(bad ? 1 : 0);
})();
