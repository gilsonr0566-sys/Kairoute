// R-16 widened (E115, Dec 17 2026): one place is one place, whether it is a sight or a place to eat. The example trip's
// Madrid days on the built page: the Chocolatería San Ginés, which the guide lists as a sight and as a place to eat, was a
// stop on the arrival evening and the next day's lunch (and, in the saved trips, the next day's suggested dinner).
// Every saved test trip and the odd trips are planned, and each place a day stops at is read against every meal and
// suggested dinner of the trip:
//   1 TWICE  a place (the same name, within 200 m when both have a position) is a stop on one day and lunch, dinner or
//            the suggested dinner on another day, or a stop and that day's suggested dinner. (Lunch at a stop the same
//            day is not read here: at a market it is the visit.)
//   2 MEALS  (Dec 25) a place to eat is lunch, dinner or the suggested dinner on one day of the trip only (a meal the
//            traveler booked aside): the planner holds each place to eat for the day that has it. The stay's last look
//            (R-56) plans a day again once every day is planned, the next days' places to eat free so the day is planned
//            as in date order, and keeps it only where it eats where it ate: kept otherwise, a day lunched where a later
//            day dines.
// Then planted copies of the engine (95-plan.js) must each fail the reading.
// A reading that met nothing to read (no stop that is also a place to eat) is NOT TESTED, never a pass.
// Usage: node tools/beta2/same-place-check.cjs [--n 120 (odd trips)]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, N = +arg('n', 120);
const log = s => console.log(s);
const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f), 'utf8')); places[p.key] = p; }
// The example trip as the live site gave it to the planner (Dec 18, tools/beta2/live-cases): its Madrid stay is where the
// rule was found, with the live site's own places to eat.
const LIVE = path.join(ROOT, 'tools', 'beta2', 'live-cases', 'example-trip-2026-12-18.json.gz');
// [name, [[the rule's own text in 95-plan.js, what it becomes]]]
const PLANTS = [
  ['a stop at a place to eat is not held as that place', [['.concat(fit.kept.filter(s => eatAt.has(String(s.id))).map(s => eatAt.get(String(s.id))));\n', ';\n']]],
  ['a place to eat the traveler picked is not held for its day', [['if (sel[i].some(id => { const s = findSite(city, id); return s && E.eatKey(s.name) === k', 'if (false && sel[i].some(id => { const s = findSite(city, id); return s && E.eatKey(s.name) === k']]],
  ['dinner suggested where the day already stopped', [['.concat(fit.kept.filter(s => eatAt.has(String(s.id))).map(s => eatAt.get(String(s.id)))))); // (never dinner', ')); // (never dinner']]],
  // (Dec 25: the stay's last look keeps a day it plans again whatever it then eats)
  ["the stay's last look keeps a day that now eats where a later day does", [['const keep = ok && (sameEats || movedFree);', 'const keep = ok;']]],
];
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { const K = require('./engine.cjs'); return K.E || K; } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
// Odd trips past the first ones read, kept for a reading none of those shows (each must still be made): odd170, where a
// day the stay's last look plans again would lunch where a later day dines if kept whatever it then eats (2, Dec 25).
const WITNESS = ['odd170-multicity'];
function oddTrips() { if (!(N > 0)) return []; const f = path.join(os.tmpdir(), `same-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(Math.max(N, 300)), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return t.filter((x, k) => k < N || WITNESS.includes(x.name)); }
const fin = x => typeof x === 'number' && isFinite(x);
// The checker's own name key (not the planner's): Latin letters, no accents, words only.
const key = n => String(n || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const km = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(b.lat - a.lat), dg = r(b.lng - a.lng); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const near = (a, b) => !(fin(a.lat) && fin(a.lng) && fin(b.lat) && fin(b.lng)) || km(a, b) <= 0.2;
function read(E, trips) {
  const fails = [], seen = { trips: 0, stops: 0, eatStops: 0, meals: 0 };
  for (const t of trips) {
    let b, plans; try { b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); plans = E.planTrip(b); } catch (e) { continue; }
    seen.trips++;
    const stops = [], meals = [];
    plans.forEach((p, i) => { if (!p || !p.items) return; p.items.forEach(x => {
      if (x.t === 'stop') stops.push({ i, x });
      else if ((x.t === 'meal' || x.t === 'evening') && x.name && !x.packed && !x.onBoard) meals.push({ i, x }); }); });
    const eatNames = new Set(meals.map(m => key(m.x.name)));
    for (const s of stops) { seen.stops++;
      // (a stop that is a place to eat somewhere in the trip's guides: read whether or not a meal goes there)
      const city = (b.cities || {})[(b.days[s.i] || {}).city] || {};
      if (eatNames.has(key(s.x.name)) || (city.restaurants || []).some(r => key(r.name) === key(s.x.name) && near(r, s.x))) seen.eatStops++;
      for (const m of meals) { if (key(m.x.name) !== key(s.x.name) || !near(m.x, s.x)) continue;
        if (m.i === s.i && m.x.t !== 'evening') continue; // (a stop and lunch at it the same day is one visit: read elsewhere)
        fails.push(`${t.name} day ${s.i + 1}: ${s.x.name} is a stop, and ${m.i === s.i ? 'that day\'s' : 'day ' + (m.i + 1) + '\'s'} ${m.x.t === 'evening' ? 'suggested dinner' : String(m.x.meal || 'meal').toLowerCase()}`); } }
    // 2 MEALS
    const what = m => m.x.t === 'evening' ? 'suggested dinner' : String(m.x.meal || 'meal').toLowerCase(), mine = meals.filter(m => !m.x.booked);
    seen.meals += mine.length;
    for (let a = 0; a < mine.length; a++) for (let c = a + 1; c < mine.length; c++) { const A = mine[a], C = mine[c];
      if (A.i !== C.i && key(A.x.name) === key(C.x.name) && near(A.x, C.x)) fails.push(`${t.name} day ${A.i + 1}: ${A.x.name} is that day's ${what(A)} and day ${C.i + 1}'s ${what(C)}`); } }
  return { fails, seen };
}
(async () => {
  const saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => { const j = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); return { name: f.replace(/\.json$/, ''), bucket: j.bucket || j }; });
  const odd = oddTrips(); if (odd === null) { log('NOT TESTED: the odd trips could not be made'); process.exit(1); }
  const lost = WITNESS.filter(w => !odd.some(t => t.name === w)); if (N > 0 && lost.length) { log(`NOT TESTED: the odd trips no longer hold ${lost.join(', ')} (update this check)`); process.exit(1); }
  const trips = saved.concat(odd.map((t, k) => ({ name: t.name || 'odd' + k, bucket: t.bucket })), [{ name: 'live-example', bucket: Object.assign(JSON.parse(zlib.gunzipSync(fs.readFileSync(LIVE)).toString('utf8')), { keptFacts: true }) }]); let bad = 0;
  const r = read(engine(null), trips);
  log(`places of ${r.seen.trips} trips (${saved.length} saved, ${odd.length} odd): ${r.seen.stops} stops, ${r.seen.eatStops} of them at a place to eat; ${r.seen.meals} meals and suggested dinners`);
  if (r.fails.length) { bad += r.fails.length; log(`FAIL ${r.fails.length}:`); r.fails.slice(0, 15).forEach(f => log('       ' + f)); }
  else if (!r.seen.eatStops || !r.seen.meals) { bad++; log('NOT TESTED: no stop at a place to eat, or no meal, to read'); }
  else log('ok   no place is a stop on one day and a meal or the suggested dinner on another, nor a stop and its own day\'s suggested dinner, nor a meal on two days');
  for (const [name, swaps] of PLANTS) {
    const src = fs.readFileSync(path.join(ROOT, 'src', 'engine', '95-plan.js'), 'utf8');
    if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in 95-plan.js once (update this check)`); continue; }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'same-src-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'engine', '95-plan.js'), swaps.reduce((h, [a, b2]) => h.replace(a, () => b2), src));
    const m = read(engine(dir), trips).fails; fs.rmSync(dir, { recursive: true, force: true });
    if (m.length) log(`planted caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)})`);
    else { bad++; log(`planted MISSED: ${name}: the check found nothing`); } }
  log(`same-place-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
