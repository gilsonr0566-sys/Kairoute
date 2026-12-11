// R-50 in the release gate: every test trip planned as the app plans it while the street-route helper is out of reach
// (offline, at sea, the helper busy or not yet answered): only the routes shipped with the app (ROUTEPACK,
// tools/routes/pack.cjs) are known. Every ride is then compared with the real-world least times (real-world-gate's
// comparison, tools/truth/real-world-cache.json); a ride planned too fast fails (E88: 14 walks and 3 taxis were, with
// the straight line times 1.3). Then a copy of the app with no routes shipped is planted, and this check must fail on it.
// Usage: node tools/routes/no-route-check.cjs
'use strict';
const path = require('path'), ROOT = path.join(__dirname, '..', '..');
const { compare } = require(path.join(ROOT, 'tools', 'truth', 'real-world-gate.cjs')), { pack } = require('./pack.cjs');
const ENGINE = path.join(ROOT, 'tools', 'beta2', 'engine.cjs');
// The app's own route memory (src/main.js rtMem, routeTimeOf, routeKnown) filled from the pack alone.
function appRoutes(rows) {
  const k = (m, a, b) => m + ':' + (+a.lat).toFixed(4) + ',' + (+a.lng).toFixed(4) + '>' + (+b.lat).toFixed(4) + ',' + (+b.lng).toFixed(4), mem = new Map();
  for (const [m, la, lo, lb, lg, km, x] of rows) { const a = { lat: la, lng: lo }, b = { lat: lb, lng: lg };
    if (m === 'f') { mem.set(k('foot', a, b), { km, up: x, down: null }); if (!mem.has(k('foot', b, a))) mem.set(k('foot', b, a), { km, up: null, down: x }); }
    else { mem.set(k('car', a, b), { km, min: x }); if (!mem.has(k('car', b, a))) mem.set(k('car', b, a), { km, min: x }); } }
  const routes = (a, b) => { if (!a || !b || !isFinite(a.lat) || !isFinite(b.lat)) return null; const f = mem.get(k('foot', a, b)), c = mem.get(k('car', a, b)); return f || c ? { foot: f || null, car: c || null } : null; };
  routes.known = () => { const by = new Map(); for (const [key, v] of mem) { const m = /^(foot|car):(-?[\d.]+),(-?[\d.]+)>(-?[\d.]+),(-?[\d.]+)$/.exec(key); const pk = m.slice(2).join(',');
    const r = by.get(pk) || { a: { lat: +m[2], lng: +m[3] }, b: { lat: +m[4], lng: +m[5] }, car: null, foot: null }; r[m[1]] = v; by.set(pk, r); } return [...by.values()]; };
  return routes;
}
function run(rows) {
  const E = require(ENGINE), plan = E.planTrip, routes = appRoutes(rows);
  E.planTrip = b => { b.routes = routes; return plan(b); };
  try { return compare(ENGINE); } finally { E.planTrip = plan; }
}
// Said as an estimate: every walk on the no-route plans carries where its time comes from, "map" (a street route) or
// "estimate" (the distance only), and the app says so on the Day plan while no street route can come in.
function walkWords() {
  const E = require(ENGINE), plan0 = E.planTrip, R = appRoutes(pack()); let walks = 0, unsaid = 0, wrong = 0;
  E.planTrip = b => { b.routes = R; const out = plan0(b); for (const p of out || []) for (const x of (p && p.items) || []) if (x.t === 'ride' && x.mode === 'walk' && x.min >= 5) { walks++;
    const has = R(x.from, x.to) || R(x.to, x.from); if (!x.source) unsaid++; else if (x.source === 'estimate' && has && has.foot) wrong++; } return out; };
  try { compare(ENGINE); } finally { E.planTrip = plan0; }
  return { walks, unsaid, wrong };
}
if (require.main === module) {
  // The app really ships them and reads them (a pack built but never loaded plans as the planted copy does).
  const fs = require('fs'), main = fs.readFileSync(path.join(ROOT, 'src', 'main.js'), 'utf8'), build = fs.readFileSync(path.join(ROOT, 'build-beta2.sh'), 'utf8');
  const wired = /node tools\/routes\/pack\.cjs/.test(build) && /for \(const \[m, la, lo, lb, lg, km, x\] of ROUTEPACK\)[^\n]*\n[^\n]*(?:rtMem\.set|rtSet)\(rtKey\("foot"/.test(main);
  if (!wired) console.log('FAIL the app does not ship or read the measured routes (build-beta2.sh tools/routes/pack.cjs, src/main.js ROUTEPACK into rtMem)');
  const { walks, unsaid, wrong } = walkWords();
  // Planted: the walk's source left off (every walk then reads as an estimate, those on a street route too).
  const os = require('os'), cp = require('child_process'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'nr-plant-')); fs.cpSync(path.join(ROOT, 'src'), tmp, { recursive: true });
  const tf = path.join(tmp, 'engine', '10-travel.js'), want = 'source: rFoot || (pinned && pinned.mode === "walk") ? "map" : "estimate", ', src = fs.readFileSync(tf, 'utf8');
  let caught = false; if (!src.includes(want)) console.log('FAIL the planted copy could not be made: the walk source text is gone');
  else { fs.writeFileSync(tf, src.replace(want, '')); const o = cp.spawnSync(process.execPath, ['-e', `process.stdout.write(JSON.stringify(require(${JSON.stringify(__filename)}).walkWords()))`], { env: Object.assign({}, process.env, { ENGINE_SRC: tmp }), encoding: 'utf8', maxBuffer: 1 << 26 });
    try { const w = JSON.parse(o.stdout); caught = w.wrong > 0 || w.unsaid > 0; console.log(`planted (the walk's source left off): ${caught ? w.wrong + ' walks on a street route said as an estimate, caught' : 'NOT caught - BLIND'}`); } catch (e) { console.log('FAIL planted run broke: ' + (o.stderr || '').slice(0, 200)); } }
  fs.rmSync(tmp, { recursive: true, force: true });
  if (unsaid || wrong) console.log(`FAIL walks with no word on where their time comes from: ${unsaid}; walks with a street route said as an estimate: ${wrong}`);
  const sayIt = /leg\.walkEst = true/.test(fs.readFileSync(path.join(ROOT, 'src', 'features', 'zz-engine2.js'), 'utf8')) && /leg\.walkEst \? rideOnce\(/.test(main);
  if (!sayIt) console.log('FAIL the Day plan does not say a walk is timed from the distance while no street route can come in (zz-engine2 walkEst, main.js rideExtra)');
  // The walks measured between every two stops of a place (measure-pairs.mjs): each sensible one shipped, and none that
  // isn't a street route (pack.cjs sensible: shorter than the straight line, or the router's wrong shore). Planted: one
  // route made half as long with the sense test off, and the pairs left out.
  const { pairsOf, sensible } = require('./pack.cjs');
  const pairCheck = (pw, rows) => { const k = (a, b) => [(+a.lat).toFixed(4), (+a.lng).toFixed(4), (+b.lat).toFixed(4), (+b.lng).toFixed(4)].join(','), have = new Map();
    for (const r of rows) if (r[0] === 'f') { have.set(k({ lat: r[1], lng: r[2] }, { lat: r[3], lng: r[4] }), r[5]); have.set(k({ lat: r[3], lng: r[4] }, { lat: r[1], lng: r[2] }), r[5]); }
    let missing = 0, odd = 0, kept = 0; for (const w of pw) { const km = have.get(k(w.from, w.to)); if (sensible(w)) { if (km == null) missing++; else kept++; } if (km != null && !sensible({ from: w.from, to: w.to, km })) odd++; } return { missing, odd, kept }; };
  const pw = pairsOf(), pc = pairCheck(pw, pack());
  if (pc.missing || pc.odd) console.log(`FAIL walks between stops: ${pc.missing} measured but not shipped; ${pc.odd} shipped that are no street route`);
  let pairPlants = 0; if (pw.length) {
    const half = pw.map((w, i) => i ? w : Object.assign({}, w, { km: +(w.km / 2).toFixed(2) })), h = pairCheck(half, pack({ pairs: half, noSense: true })), lost = pairCheck(pw, pack({ pairs: [{ km: 0 }] }));
    console.log(`planted (a walk between stops half as long, sense test off): ${h.odd ? 'caught' : 'NOT caught - BLIND'}; planted (walks between stops left out of the app): ${lost.missing ? lost.missing + ' missing, caught' : 'NOT caught - BLIND'}`);
    pairPlants = (h.odd ? 1 : 0) + (lost.missing ? 1 : 0); }
  const pairsOk = !pc.missing && !pc.odd && (!pw.length || pairPlants === 2);
  console.log(`walks between stops: ${pw.length} measured, ${pc.kept} shipped, ${pw.length - pc.kept} no street route (left as estimates)`);
  const rows = pack(), real = run(rows);
  real.bad.slice(0, 30).forEach(m => console.log('FAIL ' + m));
  const pl = run([]);
  console.log(`planted (no routes shipped with the app): ${pl.bad.length ? pl.bad.length + ' rides too fast, caught' : 'NOT caught - BLIND'}`);
  console.log(`no-route-check: ${rows.length} routes shipped; ${real.compared} rides compared with real-world times while the helper is out of reach; ${real.bad.length} planned too fast`);
  console.log(`walks of 5 min or more on the no-route plans: ${walks}, each says where its time comes from`);
  process.exit(real.bad.length || !pl.bad.length || !wired || unsaid || wrong || !sayIt || !caught || !pairsOk ? 1 : 0);
}
module.exports = { run, appRoutes, walkWords };
