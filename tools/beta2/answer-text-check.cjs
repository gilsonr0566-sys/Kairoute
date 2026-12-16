// The text of a ride answer (rule R-25; Dec 15 2026, the release check: ticking a sight on the phone took a third longer
// once timetables came with the app). The planner keeps a day's plan for as long as everything it read stands, and it
// tells a changed ride answer from an unchanged one by its text. It wrote every answer out as text on every look and for
// every ride weighed, and a timetable answer carries every departure of its kind (15 to 60 KB each).
// An app that keeps each answer's text now gives it (answers.text). The rule, read on finished plans:
//   1 SAME PLANS  every saved trip, planned with a timetable on every longer ride, gives the same plans whether the
//                 answers come with their text or without it (the text only saves the writing).
//   2 KEPT RIGHT  planned again with nothing changed: the same plans, no answer asked for in full again (with the text),
//                 and every ride the kept plans read is read again (so the app knows what the plans depend on).
//                 After ONE departure of ONE timetable the plans read moved by 7 minutes: that ride is read in full
//                 again, and the plans are the ones a planner that kept nothing makes. After every train got 40
//                 minutes slower: again the plans of a planner that kept nothing, and they differ from the earlier ones
//                 (so the reading is not empty).
//   3 THE TEXT    in the checks' mode (E.textCheck) every text given is compared with the answer written out. An honest
//                 app: none differs. An app whose texts go stale (it keeps the first text of each ride for good): counted.
//   4 PLANTED     the same on five copies of the engine. The check must fail on each (else it is blind).
// The page keeps its texts with the kept answers themselves (src/features/zz-engine2.js answerText); the page's own
// reading is in tools/rides/pack-page-check.cjs (the checks' mode switched on while timetables come and go).
// Usage: node tools/beta2/answer-text-check.cjs [--only trip,trip] [--list]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ONLY = arg('only', ''), LIST = process.argv.includes('--list');
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const log = s => console.log(s);
// The planted copies: [name, the rule's own text in the engine (src/engine/95-plan.js), what it becomes].
const PLANTS = [
  ['a kept day plan used without reading its rides again', 'if (got && got.asked.every(([a, b, was]) => textNow(a, b) === was) && routesSame(got))', 'if (got && routesSame(got))'],
  ['only the first ride a kept plan read is looked at again', 'got.asked.every(([a, b, was]) => textNow(a, b) === was)', 'got.asked.slice(0, 1).every(([a, b, was]) => textNow(a, b) === was)'],
  ['every answer written out in full again on each look, though the app gives its text', 'const textNow = (a, b) => T && !V ? T(a, b) : told(a, b, bucket.answers ? bucket.answers(a, b) : null);', 'const textNow = (a, b) => JSON.stringify(bucket.answers ? bucket.answers(a, b) : null);'],
  ['a text never compared with its answer in the checks\' mode', 'if (V) { V.n++; if (t !== JSON.stringify(r)) V.bad++; }', 'if (V) { V.n++; }'],
  ['the text of the ride the other way round taken for a ride', 'const t = T(a, b); if (V)', 'const t = T(b, a); if (V)'],
];
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('./engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
const key = (a, b) => a.lat + ',' + a.lng + '>' + b.lat + ',' + b.lng, FAR_KM = 8;
// A ride's own train number, from where it runs (the same whichever ride is asked for first).
const numOf = k => { let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) % 9973; return h % 89 + 1; };
// A timetable answer as the helper gives one: a train every half hour all day, each way to go with its own departures
// and every departure of its kind beside it.
function train(km, n) { const ride = Math.max(8, Math.round(km * 1.3 / 60 * 60)), dur = ride + 10, deps = [], kd = [];
  for (let t = 5 * 60 + 7 + (n % 5) * 3; t <= 23 * 60 + 30; t += 30) { deps.push({ t, lead: 5, dur }); kd.push({ t, lead: 5, dur, a: 5 }); }
  return [{ mode: 'train', label: 'Train R' + n, from: 'Station A' + n, to: 'Station B' + n, changes: 0, ride, wait: 8, every: 30, everySrc: 'timetable', everyN: 5,
    access: { how: 'walk', min: 5, km: 0.4 }, egress: { how: 'walk', min: 5, km: 0.4 }, min: dur + 8, km: 0, stops: 3, steps: ['Train R' + n + ': Station A' + n + ' to Station B' + n + ', ' + ride + ' min'], deps, kindDeps: kd }]; }
// An app's kept answers. Each ride of FAR_KM or more has a timetable; an answer is handed out as a copy (as the app does),
// with the id and kind the planner reads. mode: 'plain' (no text), 'text' (the text kept with the kept answer, written
// anew when the answer is replaced), 'stale' (the first text of each ride kept for good: an app that would lie).
function app(E, mode) {
  const store = new Map(), texts = new WeakMap(), first = new Map(), read = { full: 0, text: 0, pairs: new Set(), textPairs: new Set() };
  const kept = (a, b) => { const k = key(a, b); if (!store.has(k)) { const d = E.hav(a, b); store.set(k, d < FAR_KM ? null : train(d, numOf(k))); } return store.get(k); };
  const given = r => r && r.map(o => Object.assign({}, o, { id: o.mode + '|' + o.label, kind: 'train' }));
  const answers = (a, b) => { read.full++; read.pairs.add(key(a, b)); return given(kept(a, b)); };
  if (mode !== 'plain') answers.text = (a, b) => { read.text++; read.textPairs.add(key(a, b)); const r = kept(a, b), k = key(a, b);
    if (mode === 'stale') { if (!first.has(k)) first.set(k, JSON.stringify(given(r))); return first.get(k); }
    if (!r) return JSON.stringify(given(r)); let t = texts.get(r); if (t === undefined) { t = JSON.stringify(given(r)); texts.set(r, t); } return t; };
  const reset = () => { read.full = 0; read.text = 0; read.pairs = new Set(); read.textPairs = new Set(); };
  // A kept answer is replaced by a new list, never changed in place (as when an answer arrives).
  const moveOne = k => { const r = store.get(k), mv = l => l.map((d, j) => j === 9 ? Object.assign({}, d, { t: d.t + 7 }) : d); store.set(k, r.map(o => Object.assign({}, o, { deps: mv(o.deps), kindDeps: mv(o.kindDeps) }))); };
  const slowAll = () => { for (const [k, r] of store) if (r) { const sl = l => l.map(d => Object.assign({}, d, { dur: d.dur + 40 })); store.set(k, r.map(o => Object.assign({}, o, { ride: o.ride + 40, min: o.min + 40, deps: sl(o.deps), kindDeps: sl(o.kindDeps), steps: o.steps.map(s => s.replace(/, (\d+) min$/, (m, n) => ', ' + (+n + 40) + ' min')) }))); } };
  return { answers, read, reset, moveOne, slowAll, store };
}
const trips = () => fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => ({ name: f.replace(/\.json$/, ''), b: JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')) })).filter(t => !ONLY || ONLY.split(',').some(o => t.name.includes(o)));
// The plans as text, to compare two plannings of a trip day by day.
const shown = plans => (plans || []).map(p => JSON.stringify(p == null ? null : p));
const differ = (x, y) => { const out = []; for (let i = 0; i < Math.max(x.length, y.length); i++) if (x[i] !== y[i]) out.push(i + 1); return out; };
// One trip read through with one engine. fresh(): an engine that has kept nothing. Returns the failures and what was read.
function read(E, fresh, t, full) {
  const fails = [], f = m => fails.push(`${t.name}: ${m}`), stat = { trains: 0, moved: 0, slowed: 0, compared: 0, bad: 0 };
  const bucketFor = A => { const b = E.applyPlaces(JSON.parse(JSON.stringify(t.b)), places); b.answers = A.answers; return b; };
  const planWith = (M, A) => { const b = M.applyPlaces(JSON.parse(JSON.stringify(t.b)), places); b.answers = A.answers; return shown(M.planTrip(b)); };
  // 1: with the text and without it.
  const T = app(E, 'text'), P = app(E, 'plain'), bT = bucketFor(T), t1 = shown(E.planTrip(bT)), usedFull = new Set(T.read.pairs);
  if (full) { const p1 = planWith(fresh(), P), d = differ(t1, p1); if (d.length) f(`1 the plans differ with the answers' text given (day ${d.join(', ')})`); }
  stat.trains = [...usedFull].filter(k => T.store.get(k)).length;
  // 2: nothing changed.
  T.reset(); const t2 = shown(E.planTrip(bT));
  { const d = differ(t1, t2); if (d.length) f(`2 planned again with nothing changed, the plans differ (day ${d.join(', ')})`); }
  if (T.read.full) f(`2 planned again with nothing changed, ${T.read.full} answer(s) were asked for in full again (the kept text was to be read)`);
  { const miss = [...usedFull].filter(k => !T.read.textPairs.has(k)); if (miss.length) f(`2 planned again with nothing changed, ${miss.length} of the ${usedFull.size} rides the kept plans read were not read again (the app would not know the plans depend on them)`); }
  // One departure of one timetable the plans read moves.
  const one = [...usedFull].find(k => T.store.get(k));
  if (one) { T.moveOne(one); T.reset(); const t3 = shown(E.planTrip(bT)), M = fresh(), F = app(M, 'plain'); for (const [k, r] of T.store) F.store.set(k, r);
    if (!T.read.pairs.has(one)) f('2 one departure of a timetable the plans read moved by 7 min, and the ride was not read in full again (the kept plan was used)');
    const d = differ(t3, planWith(M, F)); if (d.length) f(`2 after one departure moved, the plans are not the ones a planner that kept nothing makes (day ${d.join(', ')})`); stat.moved = 1;
    // Every train 40 minutes slower.
    T.slowAll(); T.reset(); const t4 = shown(E.planTrip(bT)), M2 = fresh(), F2 = app(M2, 'plain'); for (const [k, r] of T.store) F2.store.set(k, r);
    const d2 = differ(t4, planWith(M2, F2)); if (d2.length) f(`2 after every train got 40 min slower, the plans are not the ones a planner that kept nothing makes (day ${d2.join(', ')})`);
    stat.slowed = differ(t3, t4).length; }
  // 3: the checks' mode. An honest app, then one whose texts go stale.
  if (full || one) { const M = fresh(); M.textCheck = { n: 0, bad: 0 }; const H = app(M, 'text'), bH = M.applyPlaces(JSON.parse(JSON.stringify(t.b)), places); bH.answers = H.answers; M.planTrip(bH); M.planTrip(bH);
    const oneH = [...H.read.pairs].find(k => H.store.get(k)); if (oneH) { H.slowAll(); M.planTrip(bH); }
    stat.compared = M.textCheck.n; if (M.textCheck.bad) f(`3 an honest app's text differed from its answer written out ${M.textCheck.bad} time(s) of ${M.textCheck.n}`);
    if (oneH) { const M3 = fresh(); M3.textCheck = { n: 0, bad: 0 }; const S = app(M3, 'stale'), bS = M3.applyPlaces(JSON.parse(JSON.stringify(t.b)), places); bS.answers = S.answers; M3.planTrip(bS); S.slowAll(); M3.planTrip(bS);
      stat.bad = M3.textCheck.bad; if (!M3.textCheck.bad) f(`3 an app whose texts went stale (every train 40 min slower, the first texts kept) was not counted: ${M3.textCheck.n} texts compared, none found to differ`); } }
  return { fails, stat };
}
function run(E, fresh, list, full, first) { const fails = [], tot = { trips: 0, withTrain: 0, trains: 0, slowed: 0, compared: 0, bad: 0, moving: [] };
  for (const t of list) { if (first && fails.length) break; const r = read(E, fresh, t, full); fails.push(...r.fails); tot.trips++; if (r.stat.trains) tot.withTrain++; if (r.stat.slowed && r.stat.bad) tot.moving.push(t); tot.trains += r.stat.trains; tot.slowed += r.stat.slowed; tot.compared += r.stat.compared; tot.bad += r.stat.bad;
    if (LIST) log(`     ${t.name}: ${r.stat.trains} timetables read, ${r.stat.slowed} day(s) changed with slower trains, ${r.stat.compared} texts compared, ${r.stat.bad} stale counted${r.fails.length ? ' FAIL' : ''}`); }
  return { fails, tot }; }
(() => {
  let bad = 0; const all = trips(), E = engine(null), fresh = () => engine(null);
  if (!all.length) { log('NOT TESTED: no saved trip to read'); process.exit(1); }
  const r = run(E, fresh, all, true), s = r.tot;
  log(`1-3 ${s.trips} saved trips, ${s.withTrain} with a timetable read (${s.trains} timetables); ${s.slowed} day(s) planned differently once every train was 40 min slower; ${s.compared} texts compared with their answers in the checks' mode; ${s.bad} stale texts counted for the app that keeps its first texts`);
  if (!s.withTrain || !s.slowed || !s.compared || !s.bad) { bad++; log('NOT TESTED: the reading is empty (no timetable read, no day changed by slower trains, no text compared, or no stale text counted)'); }
  if (r.fails.length) { bad += r.fails.length; log(`FAIL ${r.fails.length}:`); r.fails.slice(0, 12).forEach(f => log('       ' + f)); }
  else log('ok   the same plans with the text and without; kept plans read every ride again and ask for none in full; a changed timetable is planned as by a planner that kept nothing; an honest text never differs, a stale one is counted');
  // 4: each planted copy of the engine must fail the same reading (on the first trips whose plans the slower trains changed; a copy is read until its first trip that fails).
  const some = s.moving.slice(0, 6);
  for (const [name, from, to] of PLANTS) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anstext-src-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
    const f = path.join(tmp, 'src', 'engine', '95-plan.js'), txt = fs.readFileSync(f, 'utf8');
    if (txt.split(from).length !== 2) { log(`NOT TESTED 4 planted (${name}): the rule's text is not in the engine once (update this check)`); bad++; fs.rmSync(tmp, { recursive: true, force: true }); continue; }
    fs.writeFileSync(f, txt.replace(from, () => to)); const src = path.join(tmp, 'src'), m = run(engine(src), () => engine(src), some, true, true).fails; fs.rmSync(tmp, { recursive: true, force: true });
    if (m.length) log(`4 PLANTED   caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)}...)`);
    else { bad++; log(`4 PLANTED   MISSED: ${name}: the check found nothing`); } }
  engine(null);
  log(`answer-text-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
