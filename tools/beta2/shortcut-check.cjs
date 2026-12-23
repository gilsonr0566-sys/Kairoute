// Shortcuts for planning time plan exactly what the planner plans without them (rule R-25; Dec 23 2026, the release
// check: one odd trip took 5.1 s to plan where 5 s is the most, after the week's day-fit rules made it weigh more orders
// of a day's stops; every trip of that check planned in under 3 s on its usual machine, and that run's machine was about
// twice as slow). The day fit (src/engine/70-day.js) takes these shortcuts, each giving the same answer in less time:
//   A  an order tried in the move-by-move repair is timed on from where it first differs from the order it is tried
//      against: the walk up to there is that order's own. Never on a day with a time to be back and a place across the
//      water or reached by boat in it (E.sharesWalk): there the timeline marks a stop after it was timed (a boat back that
//      may not sail marks the stop it leaves from), and a walk timed on would carry another order's mark;
//   B  the walk an order was just timed with is the walk its lunch is worked out from (not timed a second time);
//   C  a day's meal sums are made in one pass over its items.
// (Not taken: an order whose cost with no lunch already reaches the order it has to beat is still given its lunch. Lunch
// does not only add time: on the test trips 986 of 35,586 lunches tried ended the day earlier than the same order with no
// lunch, by up to 43 min, most of them inside a long visit, so such a bound would change plans; Dec 23.)
// The rule, read on finished plans:
//   1 SAME PLANS  every saved trip and every odd trip (tools/beta2/odd-trips.cjs, 300 trips, seed 1) plans every day the
//                 same, everything the plan holds, with the planner as it is and with a copy that has the shortcuts taken
//                 out (each written below as the text that takes it out).
//   2 LESS WORK   the copy without them times more stops (a stop counts once for each walk that times it): the shortcuts
//                 are in use, not dead code.
//   3 THE GUARD   TABLE rows of days made up here: where the walk may be timed on and where not (E.sharesWalk); and the
//                 reason, on the timeline itself: a walk timed on from another order's walk still carries that order's
//                 boat mark on a stop across the water, where a walk of its own has none.
//   4 PLANTED     copies of the planner with a shortcut that isn't exact: the check must fail on each (else it is blind).
// Usage: node tools/beta2/shortcut-check.cjs [--trips odd-trips.json] [--n 300] [--only name,name]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 300), TRIPS = arg('trips', ''), ONLY = (arg('only', '') || '').split(',').filter(Boolean), JUST = (arg('plants', '') || '').split(',').filter(Boolean).map(Number);
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const log = s => console.log(s);
const DAY = path.join('engine', '70-day.js');
// Each shortcut taken out: [shortcut, its text in the day fit, the text without it].
const OUT = [
  ['A the repair times each order whole', 'const base = sharesWalk(order, win, ctx) ? walk(order, win, ctx) : null,', 'const base = null,'],
  ['B the lunch search times the order again', 'const c = withLunch(o, win, ctx, false, bare), p = cost(c);', 'const c = withLunch(o, win, ctx), p = cost(c);'],
  ['C each meal sum in a pass of its own', 'r.lateMeal = lateMeal; r.mealPen = mealPen; r.lunchLate = lunchLate; r.lunchShort = lunchShort; r.visitCut = visitCut;',
    'r.lateMeal = r.items.reduce((a, x) => a + (x.lateMeal || 0), 0); r.mealPen = r.items.reduce((a, x) => a + (x.lateMeal || 0) * (x.pinned ? 10 : 1), 0);'
    + ' r.lunchLate = r.items.reduce((a, x) => a + (x.t === "meal" && x.meal === "Lunch" && !x.pinned && E.fin(x.at) ? Math.max(0, x.at - E.LUNCH_BY) : 0), 0);'
    + ' r.lunchShort = r.items.reduce((a, x) => a + (x.t === "meal" && x.meal === "Lunch" && !x.booked && !x.chosen && !x.packed && x.min > 0 ? Math.max(0, E.MEALS[0].len - x.min) : 0), 0);'
    + ' r.visitCut = seq.reduce((a, x) => a + (x && x.lunchCut ? x.lunchCut : 0), 0);'],
];
// Planted copies: [name, text in the day fit, what it becomes]. Each must make the check fail.
const PLANTS = [
  ['an order timed on from one stop after where it first differs', '{ r: base, k: from0(o) }', '{ r: base, k: from0(o) + 1 }'],
  ['the guard blind to a place to eat reached by boat', 'w = eats.some(r => wetPlace(r));', 'w = false;'],
  ['the walk of the order it is tried against handed to the lunch search', 'const c = withLunch(o, win, ctx, false, bare), p = cost(c);', 'const c = withLunch(o, win, ctx, false, base || bare), p = cost(c);'],
  ['the guard taken away: every day times its orders on from another\'s walk', 'if (!win.hard) return true;', 'return true;'],
  ['the one pass keeping only the last item\'s late minutes for a meal, not their sum', 'lateMeal += lm;', 'lateMeal = lm;'],
];
// An engine loaded from a copy of src/ with some texts of the day fit replaced (none: the planner as it is).
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('./engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
const copies = [];
function copyWith(swaps) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shortcut-src-')); copies.push(tmp); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
  const f = path.join(tmp, 'src', DAY); let txt = fs.readFileSync(f, 'utf8'); const missing = [];
  for (const [name, from, to] of swaps) { if (txt.split(from).length !== 2) { missing.push(name); continue; } txt = txt.replace(from, () => to); }
  fs.writeFileSync(f, txt); return { src: path.join(tmp, 'src'), missing }; }
// Every stop a walk times, counted on the engine's own walk (a walk timed on from another counts only what it times).
function counting(E) { const w = E.walkDay, n = { stops: 0, walks: 0 };
  E.walkDay = function (seq, win, ride, siteDay, from) { n.walks++; const st = from && from.r && from.r.states && from.r.states[from.k]; n.stops += (seq || []).length - (st ? from.k : 0); return w.call(this, seq, win, ride, siteDay, from); };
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
const kept = new Map();
function compare(A, B, list, first) { const diff = []; let days = 0;
  for (const t of list) { const a = planned(A, t), b = kept.get(t.name) || planned(B, t); if (!kept.has(t.name)) kept.set(t.name, b);
    for (let i = 0; i < Math.max(a.length, b.length); i++) { days++; if (a[i] !== b[i]) diff.push(`${t.name} day ${i + 1}`); }
    if (first && diff.length) break; }
  return { diff, days }; }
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
(() => {
  let bad = 0; const t0 = Date.now(), { list, odd } = trips();
  if (!list.length) { log('NOT TESTED: no trip to plan'); process.exit(1); }
  if (!ONLY.length && !odd) { bad++; log('NOT TESTED: the odd trips could not be made (tools/beta2/odd-trips.cjs)'); }
  const E = engine(null), nE = counting(E), ref = copyWith(OUT);
  if (ref.missing.length) { bad++; log(`NOT TESTED: the shortcut's text is not in the day fit once, for ${ref.missing.join('; ')} (update this check)`); }
  const R = engine(ref.src), nR = counting(R);
  // 1 and 2 (--plants k,k reads only those planted copies: for working on this check, never in the gate).
  if (JUST.length) bad++, log('NOT TESTED 1-3: only planted copies ' + JUST.join(', ') + ' read (--plants)');
  const ta = Date.now(); const one = JUST.length ? { diff: [], days: 0 } : compare(E, R, list, false), secs = ((Date.now() - ta) / 1000).toFixed(0);
  log(`1 SAME PLANS ${list.length} trips (${list.length - odd} saved, ${odd} odd), ${one.days} days, planned with the shortcuts and without them (${secs} s for both): ${one.diff.length} day(s) differ`);
  if (one.diff.length) { bad++; log('FAIL 1 the shortcuts change what is planned: ' + one.diff.slice(0, 12).join(', ') + (one.diff.length > 12 ? ' ...' : '')); }
  else log('ok   1 every day planned the same with the shortcuts and without them');
  log(`2 LESS WORK stops timed: ${nE.stops} with the shortcuts, ${nR.stops} without (${nR.stops ? Math.round(100 - 100 * nE.stops / nR.stops) : 0}% fewer); walks: ${nE.walks} and ${nR.walks}`);
  if (!JUST.length && !(nE.stops < nR.stops)) { bad++; log('FAIL 2 the shortcuts time no fewer stops than the planner without them: they are not in use'); } else log('ok   2 the shortcuts are in use');
  // 3.
  const g = table(E);
  if (g.fails.length) { bad += g.fails.length; g.fails.forEach(f => log('FAIL ' + f)); } else log(`ok   3 TABLE ${g.rows} made-up days: timed on only where no stop is marked after it was timed`);
  if (g.why) { const shows = !!g.why.base && !g.why.mine && !!g.why.on;
    log(`${shows ? 'ok  ' : 'note'} 3 WHY on a day with a time to be back, the island stop before a boat back that may not sail is marked "${g.why.base}"; timed with another island stop next, its own walk marks it ${g.why.mine ? '"' + g.why.mine + '"' : 'not at all'}, a walk timed on from the first order's ${g.why.on ? 'still says "' + g.why.on + '"' : 'not at all'}` + (shows ? '' : ' (the timeline no longer marks a stop after it was timed: the guard may be needless; read 90-timeline.js)')); }
  // 4: each planted copy must fail (read on the trips until the first that differs).
  for (const [name, from, to] of PLANTS.filter((x, k) => !JUST.length || JUST.includes(k + 1))) { const c = copyWith([[name, from, to]]);
    if (c.missing.length) { bad++; log(`NOT TESTED 4 planted (${name}): its text is not in the day fit once (update this check)`); continue; }
    const P = engine(c.src), gt = table(P).fails, m = gt.length ? { diff: [] } : compare(P, R, list, true), caught = m.diff.length || gt.length;
    if (caught) log(`4 PLANTED   caught: ${name}: ${m.diff.length ? 'planned differently (' + m.diff[0] + ')' : gt[0].slice(0, 140)}`);
    else { bad++; log(`4 PLANTED   MISSED: ${name}: the check found nothing`); } }
  engine(null); for (const d of copies) fs.rmSync(d, { recursive: true, force: true });
  log(`shortcut-check: ${bad ? bad + ' failed' : 'passed'} (${Math.round((Date.now() - t0) / 1000)} s)`);
  process.exit(bad ? 1 : 0);
})();
