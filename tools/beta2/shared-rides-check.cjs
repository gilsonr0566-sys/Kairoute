// Plans weighed one sight at a time share one ride calculator, and plan exactly what each plans with a calculator of its
// own (rule R-25; Dec 23 2026, the release check: Choose sights of a test trip's stay day took 2.6 s to settle on the
// check's machine, past its 2.5 s, and the live app was as slow there; its 39 checks each planned the day alone, and each
// worked out every ride of the day again). The planner (src/engine/95-plan.js travelFor) gives a day planned alone the
// calculator the app keeps for such plans (bucket.travelKeep) only while everything it was made from is the same (the
// prefs, chosen ways, road times, lines and piers, the very same list of street routes known) and every ride answer and
// street route it read, read again, is the same; such plans are never kept with the planner's other plans (a kept plan
// is checked against what it read itself, and a shared calculator reads each ride once for all of them); one that has
// read more than E.SHARED_READS_MAX answers and routes is made again (each reuse reads them all again).
// The rule, read on finished plans:
//   1 SAME PLANS  every saved trip and the odd trips (tools/beta2/odd-trips.cjs, seed 1): each day is weighed as the Sights
//                 list weighs its cards (planned alone, no optional stops: the day's own stops, then with each of a few
//                 other sights of its place), with an app that hands out a timetable for every longer ride and a street
//                 route for some, and one timetable changing halfway through the day's checks (an answer arriving).
//                 Each plan is made twice, with the shared calculator and with one of its own: the same plan every time.
//   2 LESS WORK   the shared plans make fewer calculators (the sharing is in use, not dead code).
//   3 TABLE       a made-up day planned twice, with something a ride is worked out from changed in between: a ride
//                 answer, a street route (the app keeping the same list), a street route known near a ride (in a new
//                 list), the traveler's walking, a chosen way, a road time, a line; an answer only the first plan read
//                 itself (a later plan's ride came from what the calculator kept); nothing at all; a calculator that has
//                 read more than the most a reuse reads again; and a day not planned alone. The second plan must be the plan made with a calculator of its own, the change must move it
//                 (else the row proves nothing), and a new calculator must be made exactly where something changed.
//   4 PLANTED     copies of the planner with a sharing that isn't exact: the check must fail on each (else it is blind).
// Usage: node tools/beta2/shared-rides-check.cjs [--trips odd-trips.json] [--n 60] [--k 4] [--only name,name] [--plants k,k]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 60), K = +arg('k', 4), TRIPS = arg('trips', ''), ONLY = (arg('only', '') || '').split(',').filter(Boolean), JUST = (arg('plants', '') || '').split(',').filter(Boolean).map(Number);
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const log = s => console.log(s);
const PLAN = path.join('engine', '95-plan.js');
// Planted copies: [name, [[text in the planner, what it becomes], ...]]. Each must make the check fail.
const PLANTS = [
  ['a kept calculator used without reading its ride answers again', [['\n      && keep.asked.every(([a, b, was]) => textOf(a, b, T ? undefined : A(a, b)) === was)', '']]],
  ['a kept calculator used without reading its street routes again', [['\n      && keep.routesAsked.every(([a, b, was]) => JSON.stringify(R(a, b) || null) === was)', '']]],
  ['a new list of street routes known not looked at', [[' && keep.known === known', '']]],
  ['the traveler\'s walking left out of what a kept calculator was made from', [['JSON.stringify([prefs, bucket.legModes || null', 'JSON.stringify([bucket.legModes || null']]],
  ['the road times left out of what a kept calculator was made from', [['bucket.legs || null, bucket.transit || null', 'bucket.transit || null']]],
  ['the lines left out of what a kept calculator was made from', [['bucket.transit || null, E.piersOf(bucket)]', 'E.piersOf(bucket)]']]],
  ['no bound on what a reuse reads again', [['\n      && keep.asked.length + keep.routesAsked.length <= E.SHARED_READS_MAX', '']]],
];
// An engine loaded from a copy of src/ with some texts of the planner replaced (none: the planner as it is).
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('./engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
const copies = [];
function copyWith(swaps) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'shared-rides-src-')); copies.push(tmp); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
  const f = path.join(tmp, 'src', PLAN); let txt = fs.readFileSync(f, 'utf8'), missing = 0;
  for (const [from, to] of swaps) { if (txt.split(from).length !== 2) { missing++; continue; } txt = txt.replace(from, () => to); }
  fs.writeFileSync(f, txt); return { src: path.join(tmp, 'src'), missing }; }
// Calculators made, counted on the engine's own maker.
function counting(E) { const mk = E.makeTravel, n = { made: 0 }; E.makeTravel = function () { n.made++; return mk.apply(this, arguments); }; return n; }
// The plans as text (a part met twice is written once, as in the plan ledger's own reading).
const shown = plans => JSON.stringify((plans || []).map(p => { const seen = new WeakSet(); return JSON.stringify(p == null ? null : p, (k, x) => { if (x && typeof x === 'object') { if (seen.has(x)) return '[seen]'; seen.add(x); } if (typeof x === 'number' && !isFinite(x)) return String(x); return x; }); }));
const key = (a, b) => a.lat + ',' + a.lng + '>' + b.lat + ',' + b.lng;
const numOf = k => { let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 9973; return h % 89 + 1; };
// A timetable answer as the helper gives one: a train every half hour all day (ride: minutes on the train).
function train(ride, n) { const dur = ride + 10, deps = [], kd = [];
  for (let t = 5 * 60 + 7 + (n % 5) * 3; t <= 23 * 60 + 30; t += 30) { deps.push({ t, lead: 5, dur }); kd.push({ t, lead: 5, dur, a: 5 }); }
  return [{ mode: 'train', label: 'Train R' + n, from: 'Station A' + n, to: 'Station B' + n, changes: 0, ride, wait: 8, every: 30, everySrc: 'timetable', everyN: 5,
    access: { how: 'walk', min: 5, km: 0.4 }, egress: { how: 'walk', min: 5, km: 0.4 }, min: dur + 8, km: 0, stops: 3, steps: ['Train R' + n + ': Station A' + n + ' to Station B' + n + ', ' + ride + ' min'], deps, kindDeps: kd }]; }
// An app as the page is to the planner: ride answers handed out as copies with their text kept (a changed answer is a
// new list, never one changed in place), street routes, and the list of routes known (a new list when the app makes one).
function appOf(E, o) { o = o || {};
  const store = new Map(), texts = new WeakMap(), read = [], rt = new Map(); let known = o.known || [];
  const kept = (a, b) => { const k = key(a, b); if (!store.has(k)) { const d = E.hav(a, b); store.set(k, d < 1.5 || !o.trains ? null : train(Math.max(8, Math.round(d * 1.3)), numOf(k))); } return store.get(k); };
  const given = r => r && r.map(x => Object.assign({}, x, { id: x.mode + '|' + x.label, kind: 'train' }));
  const answers = (a, b) => { read.push([a, b]); return given(kept(a, b)); };
  answers.text = (a, b) => { const r = kept(a, b); if (!r) return JSON.stringify(given(r)); let t = texts.get(r); if (t === undefined) { t = JSON.stringify(given(r)); texts.set(r, t); } return t; };
  const routes = (a, b) => { const k = key(a, b); if (o.routeAll && !rt.has(k)) { const d = E.hav(a, b); rt.set(k, numOf(k) % 3 ? null : { foot: d < 4 ? { km: +(d * 1.45).toFixed(2), up: 12, down: 4 } : null, car: { km: +(d * 1.5).toFixed(2), min: Math.round(d * 2.4 + 4) } }); } return rt.get(k) || null; };
  routes.known = () => known;
  return { answers, routes, store, read, rt, setKnown: l => { known = l; },
    setAnswer: (a, b, ride) => { for (const [x, y] of [[a, b], [b, a]]) store.set(key(x, y), ride == null ? null : train(ride, numOf(key(x, y)))); },
    moveOne: k => { const r = store.get(k); if (r) store.set(k, r.map(x => Object.assign({}, x, { ride: x.ride + 7, min: x.min + 7, deps: x.deps.map(d => Object.assign({}, d, { dur: d.dur + 7 })) }))); } };
}
// The day as the Sights list weighs a card: planned alone, the traveler's own list, no optional stops.
function weighed(E, b0, i, sel, app, keep) {
  const b = Object.assign({}, b0); b.cities = E.citiesFor(b0, i);
  b.days = b0.days.map((x, j) => j === i ? Object.assign({}, x, { alone: true, wantsOnly: false, selected: sel.slice(), mine: [...new Set((x.mine || []).map(String).concat(sel))], fillTime: false }) : x);
  b.answers = app.answers; b.routes = app.routes; if (keep) b.travelKeep = keep;
  try { return shown(E.planTrip(b)); } catch (e) { return 'does not plan: ' + String(e && e.message).slice(0, 160); }
}
function trips() {
  const out = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => { const j = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); return { name: f.replace(/\.json$/, ''), b: j.bucket || j }; });
  let odd = null;
  if (TRIPS && fs.existsSync(TRIPS)) odd = JSON.parse(fs.readFileSync(TRIPS, 'utf8'));
  else if (N > 0) { const f = path.join(os.tmpdir(), `shared-rides-odd-${process.pid}.json`);
    const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'beta2', 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 64 << 20 });
    if (r.status === 0 && fs.existsSync(f)) { odd = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); } }
  if (odd) for (const t of odd.slice(0, N)) out.push({ name: t.name, b: t.bucket });
  return { list: out.filter(t => t.b && Array.isArray(t.b.days) && (!ONLY.length || ONLY.some(o => t.name.includes(o)))), odd: odd ? Math.min(N, odd.length) : 0 };
}
// 1 and 2: every day of every trip weighed as the Sights list does, trial by trial: shared, and on its own with the
// planner loaded apart (R).
function same(E, n, R, nR, list) { const diff = [], st = { days: 0, plans: 0, shared: 0, own: 0, moved: 0 };
  for (const t of list) { const app = appOf(E, { routeAll: true, trains: true }); let b0, full;
    try { b0 = E.applyPlaces(JSON.parse(JSON.stringify(t.b)), places); b0.answers = app.answers; b0.routes = app.routes; full = E.planTrip(b0); } catch (e) { diff.push(`${t.name}: does not plan`); continue; }
    b0.days.forEach((d, i) => { const p = full[i]; if (!p || p.error || !Array.isArray(p.items) || !d.city || !b0.cities[d.city]) return;
      const sel0 = [...new Set(p.items.filter(x => x.t === 'stop' && x.id != null).map(x => String(x.id)))];
      const cand = ((b0.cities[d.city] || {}).sites || []).map(s => String(s.id)).filter(id => !sel0.includes(id)).slice(0, K);
      if (!sel0.length && !cand.length) return; st.days++;
      const keep = {}, tries = [sel0].concat(cand.map(id => sel0.concat([id]))), mid = Math.floor(tries.length / 2);
      tries.forEach((sel, j) => {
        // an answer arriving halfway: one ride the day's checks read gets a new timetable, 7 minutes slower
        if (j === mid && j > 0) { const r = app.read.find(([a, b]) => app.store.get(key(a, b))); if (r) { app.moveOne(key(r[0], r[1])); st.moved++; } }
        const m0 = n.made, r0 = nR.made, s = weighed(E, b0, i, sel, app, keep), f = weighed(R, b0, i, sel, app, null); st.shared += n.made - m0; st.own += nR.made - r0; st.plans++;
        if (s !== f) diff.push(`${t.name} day ${i + 1} with ${sel.length} sights (check ${j + 1})`); }); }); }
  return { diff, st }; }
// 3: a made-up town; each row plans a day, changes one thing, plans it again (shared, and on its own with the planner as
// it is, loaded apart: a plan kept by the planner read can't stand in for the plan made on its own).
function table(E, n, R) { const fails = [], C = { lat: 45.0, lng: 10.0 }, at = (dlat, dlng, x) => Object.assign({ lat: +(C.lat + dlat).toFixed(5), lng: +(C.lng + dlng).toFixed(5) }, x || {});
  const site = (id, dlat, dlng, min) => at(dlat, dlng, { id, name: 'Sight ' + id, minutes: min, mustSee: false, quick: false, far: false, indoor: true, kind: 'touristy', category: 'Museum', fame: 1, tags: [], in: [] });
  const S = [site('s1', 0, 0, 60), site('s2', 0.018, 0, 60), site('s3', 0.036, 0, 60), site('s4', 0.018, 0.025, 45)];
  const eats = [at(0.0185, 0.0006, { id: 'r1', name: 'A place to eat', kind: 'touristy', cuisine: 'Local' }), at(0.0003, 0.0006, { id: 'r2', name: 'Another place to eat', kind: 'touristy', cuisine: 'Local' })];
  const base = () => ({ v: 1, complete: true, today: '2027-04-01', prefs: { pace: 'moderate', walk: 'medium', interests: [], party: 2, lang: 'English' }, style: 'mix', legModes: {}, legs: null, transit: null,
    cities: { tv: { key: 'tv', name: 'A made-up town', sites: S.map(s => Object.assign({}, s)), farther: [], restaurants: eats.map(r => Object.assign({}, r)) } },
    days: [{ i: 0, id: 'd1', date: '2027-05-04', type: 'land', mode: 'walk', city: 'tv', startTime: '09:00', hours: 9, returnToStart: true, lodging: at(-0.009, 0, { id: null, name: 'The hotel', unknown: false }),
      wantsOnly: false, selected: ['s1', 's2', 's3'], mine: ['s1', 's2', 's3'], fillTime: false, alongWay: true, skipBonus: [], booked: [], mealPrefs: null, locked: null }] });
  const T1 = ['s1', 's2', 's3'], T2 = ['s1', 's2', 's3', 's4'], s1 = S[0], s2 = S[1], s3 = S[2];
  const plan = (P, b, app, sel, keep, alone) => { const x = Object.assign({}, b, { days: b.days.map(d => Object.assign({}, d, { selected: sel.slice(), mine: sel.slice() }, alone === false ? {} : { alone: true })) });
    x.answers = app.answers; x.routes = app.routes; if (keep) x.travelKeep = keep; try { return shown(P.planTrip(x)); } catch (e) { return 'does not plan: ' + String(e && e.message).slice(0, 120); } };
  // [row, what changes (on the app or the day), the first plan's sights, the second's, a new calculator expected, alone,
  //  the app before the first plan, the most a reuse reads again during the row]
  const fast = app => app.setAnswer(s1, s2, 2), slow = app => app.setAnswer(s1, s2, 45);
  const rows = [
    ['nothing changes', null, T1, T2, false],
    ['a ride answer the plans read changes (the train between two sights 43 min slower)', (b, app) => slow(app), T1, T2, true, true, fast],
    ['a street route changes, the app keeping the same list of routes known', (b, app) => { app.rt.set(key(s1, s2), { foot: { km: 4.9, up: 40, down: 0 }, car: { km: 6.8, min: 31 } }); app.rt.set(key(s2, s1), { foot: { km: 4.9, up: 0, down: 40 }, car: { km: 6.8, min: 31 } }); }, T1, T2, true],
    ['a street route known near a ride, in a new list', (b, app) => { app.setKnown([{ a: at(0.0182, 0.0003), b: at(0.0358, 0.0003), foot: { km: 5.2, up: 60, down: 0 }, car: { km: 7.5, min: 34 } }]); }, T1, T2, true],
    ['the traveler walks less', b => { b.prefs = Object.assign({}, b.prefs, { walk: 'low' }); }, T1, T2, true],
    ['a way chosen for a ride (a taxi)', b => { b.legModes = { [E.pairKey(s1, s2)]: 'taxi', [E.pairKey(s2, s1)]: 'taxi' }; }, T1, T2, true],
    ['a road time given for a ride', b => { b.legs = { [E.pairKey(s1, s2)]: { road: true, a: { lat: s1.lat, lng: s1.lng }, b: { lat: s2.lat, lng: s2.lng }, min: 48 }, [E.pairKey(s2, s1)]: { road: true, a: { lat: s2.lat, lng: s2.lng }, b: { lat: s1.lat, lng: s1.lng }, min: 48 } }; }, T1, T2, true],
    ['a metro line between the sights', b => { b.transit = [{ mode: 'subway', ref: '1', name: 'Line 1', stops: [at(0.0004, 0.0004, { name: 'One' }), at(0.018, 0.0005, { name: 'Two' }), at(0.0357, 0.0004, { name: 'Three' })] }]; }, T1, T2, true],
    ['an answer only the first plan read itself changes, then the second plan is weighed again', 'again', T1, T2, true, true, fast],
    ['a calculator that has read more than the most a reuse reads again (here 3)', null, T1, T2, true, true, null, 3],
    ['a day not planned alone, given the app\'s calculator', null, T1, T2, false, false],
  ];
  let moved = 0;
  const max0 = E.SHARED_READS_MAX;
  for (const [name, change, sa, sb, renew, alone, before, cap] of rows) {
    const b = base(), app = appOf(E), keep = {}; if (before) before(app); E.SHARED_READS_MAX = cap || max0;
    plan(E, b, app, sa, keep, alone);
    let shared, own, was;
    if (change === 'again') { plan(E, b, app, sb, keep, alone); const k2 = appOf(E); if (before) before(k2); was = plan(R, b, k2, sb, null, alone); slow(app); shared = plan(E, b, app, sb, keep, alone); own = plan(R, b, app, sb, null, alone); }
    else { const k2 = appOf(E); if (before) before(k2); was = plan(R, base(), k2, sb, null, alone); if (change) change(b, app); shared = plan(E, b, app, sb, keep, alone); own = plan(R, b, app, sb, null, alone); }
    if (/^does not plan/.test(shared) || /^does not plan/.test(own)) { fails.push(`3 TABLE ${name}: ${shared.slice(0, 120)}`); continue; }
    if (shared !== own) fails.push(`3 TABLE ${name}: the plan made with the shared calculator is not the plan made with one of its own`);
    if (change && was === own) fails.push(`3 TABLE ${name}: NOT TESTED, the change moved nothing on the made-up day (update this check)`); else if (change) moved++;
    const made = keep.made || 0;
    if (alone === false) { if (made) fails.push(`3 TABLE ${name}: the app's calculator was used for a day not planned alone`); }
    else if (made !== (renew ? 2 : 1)) fails.push(`3 TABLE ${name}: ${made} calculator(s) kept where ${renew ? 2 : 1} must be (${renew ? 'a new one once something changed' : 'one, shared'})`); }
  E.SHARED_READS_MAX = max0;
  if (!(max0 > 0)) fails.push('3 TABLE the planner keeps no bound on what a reuse reads again (E.SHARED_READS_MAX)');
  return { fails, rows: rows.length, moved };
}
(() => {
  let bad = 0; const t0 = Date.now();
  const E = engine(null), n = counting(E);
  if (typeof E.travelFor !== 'function') { log('NOT TESTED: the planner has no shared ride calculator (E.travelFor)'); process.exit(1); }
  if (JUST.length) bad++, log('NOT TESTED 1-2: only planted copies ' + JUST.join(', ') + ' read (--plants)');
  else { const { list, odd } = trips();
    if (!list.length) { log('NOT TESTED: no trip to plan'); process.exit(1); }
    if (!ONLY.length && N > 0 && !odd) { bad++; log('NOT TESTED: the odd trips could not be made (tools/beta2/odd-trips.cjs)'); }
    const R1 = engine(null), nR1 = counting(R1), ta = Date.now(), one = same(E, n, R1, nR1, list), st = one.st;
    log(`1 SAME PLANS ${list.length} trips (${list.length - odd} saved, ${odd} odd), ${st.days} days, ${st.plans} checks each made shared and on its own (${((Date.now() - ta) / 1000).toFixed(0)} s), an answer changing halfway on ${st.moved} days: ${one.diff.length} differ`);
    if (one.diff.length) { bad++; log('FAIL 1 the shared calculator changes what is planned: ' + one.diff.slice(0, 10).join(', ') + (one.diff.length > 10 ? ' ...' : '')); }
    else if (!st.plans) { bad++; log('NOT TESTED 1: no day had a check to make'); }
    else log('ok   1 every check planned the same with the shared calculator and with its own');
    if (!st.moved) { bad++; log('NOT TESTED 1: no answer changed halfway on any day'); }
    log(`2 LESS WORK calculators made: ${st.shared} shared, ${st.own} on their own`);
    if (!(st.shared < st.own)) { bad++; log('FAIL 2 the shared plans made no fewer calculators: the sharing is not in use'); } else log('ok   2 the sharing is in use'); }
  const R = engine(null), g = table(E, n, R);
  if (g.fails.length) { bad += g.fails.length; g.fails.forEach(f => log('FAIL ' + f)); } else log(`ok   3 TABLE ${g.rows} rows on a made-up day (${g.moved} changes, each moving the plan): the shared calculator plans each the same, and is made again exactly where something changed or it has read more than a reuse reads again`);
  for (const [name, swaps] of PLANTS.filter((x, k) => !JUST.length || JUST.includes(k + 1))) { const c = copyWith(swaps);
    if (c.missing) { bad++; log(`NOT TESTED 4 planted (${name}): its text is not in the planner once (update this check)`); continue; }
    const P = engine(c.src), np = counting(P), gt = table(P, np, R).fails.filter(f => !/NOT TESTED/.test(f));
    if (gt.length) log(`4 PLANTED   caught: ${name}: ${gt[0].slice(0, 150)}`); else { bad++; log(`4 PLANTED   MISSED: ${name}: the check found nothing`); } }
  engine(null); for (const d of copies) fs.rmSync(d, { recursive: true, force: true });
  log(`shared-rides-check: ${bad ? bad + ' failed' : 'passed'} (${Math.round((Date.now() - t0) / 1000)} s)`);
  process.exit(bad ? 1 : 0);
})();
