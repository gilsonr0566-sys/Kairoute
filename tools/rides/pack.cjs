// R-54: the timetables looked up ahead of time for the long rides a day cannot do without (tools/rides/measure.mjs,
// kept in tools/rides/cache.json), shipped with the app as data, so a day that starts at a pier an hour from its city
// is planned on the real train from the first second, and with no signal, instead of a taxi while the helper's 12
// seconds run out. Only complete answers are shipped (every hour of the day answered, the map too). The app uses one
// for its own kind of day only, says the date it was checked, asks the helper for the live answer at once and lets a
// full live answer replace it, never keeps it past 45 days, and on the way back to a ship, train or plane never lets it
// move a leave-by later than the day would have with no timetable at all (src/main.js packSeed, KEngine.depFit).
// Out and back from the same knowledge: a ride's timetable for a kind of day is shipped only when every ride looked up
// the other way round between the same two places is complete for that kind of day too (Dec 15, the first look-up: the
// bus back from Montserrat was complete and the way out had hours missing, so the example trip's day went out by taxi
// and came back by bus for two hours; Rome went out by train and back by taxi).
// Output: one JS line, var RIDEPACK = [[lat1, lng1, lat2, lng2, "date checked", { wk, sa, su }], ...]; each kind of day
// is { o: [the rides, slimmed], K: { kind: every departure of that kind } }, or the name of a kind it equals.
// Usage: node tools/rides/pack.cjs  (prints it; build-beta2.sh calls it)   node tools/rides/pack.cjs --stats
'use strict';
const path = require('path'), fs = require('fs');
const KINDS = ['wk', 'sa', 'su'], PATH_PTS = 24;
const thinPts = (pts, n) => { if (!Array.isArray(pts) || pts.length <= n) return pts; const step = (pts.length - 1) / (n - 1); return Array.from({ length: n }, (_, i) => pts[Math.round(i * step)]); };
// A list of departures as plain numbers in a row, only when nothing is lost by it: every entry has exactly these keys
// and whole-number values. Anything else stays as it came.
const flat = (list, keys) => Array.isArray(list) && list.length && list.every(d => d && typeof d === 'object' && Object.keys(d).length === keys.length && keys.every(k => Number.isInteger(d[k]))) ? list.flatMap(d => keys.map(k => d[k])) : null;
const unflat = (row, keys) => { const out = []; for (let i = 0; i + keys.length <= row.length; i += keys.length) { const d = {}; keys.forEach((k, j) => { d[k] = row[i + j]; }); out.push(d); } return out; };
const DEP = ['t', 'lead', 'dur'], KDEP = ['t', 'lead', 'dur', 'a'];
// One answer (the rides between two places on one kind of day) made small: each ride's own departures in a row (d),
// every departure of its kind kept once for the answer (K), the drawn path thinned to 24 points.
function slim(opts) {
  const K = {}, same = new Map();
  for (const o of opts || []) { const f = flat(o.kindDeps, KDEP); if (!f) continue; const s = JSON.stringify(f); if (!(o.kind in K)) { K[o.kind] = f; same.set(o.kind, s); } else if (same.get(o.kind) !== s) same.set(o.kind, null); }
  for (const [k, s] of same) if (s === null) delete K[k]; // two rides of a kind that disagree: each keeps its own
  const o = (opts || []).map(x => { const c = Object.assign({}, x); const d = flat(x.deps, DEP); if (d) { c.d = d; delete c.deps; }
    if (K[x.kind] && flat(x.kindDeps, KDEP)) delete c.kindDeps; if (Array.isArray(x.path)) c.path = thinPts(x.path, PATH_PTS); return c; });
  return Object.keys(K).length ? { o, K } : { o };
}
// The rides as the app keeps them: the opposite of slim (the page does the same in packSeed).
function full(ans) { return (ans.o || []).map(c => { const o = Object.assign({}, c); if (Array.isArray(c.d)) { o.deps = unflat(c.d, DEP); delete o.d; } if (ans.K && ans.K[c.kind] && !o.kindDeps) o.kindDeps = unflat(ans.K[c.kind], KDEP); return o; }); }
// "The same two places", as the app's one rule for a ride close by (src/engine/10-travel.js E.nearTol): each end within
// a tenth of the ride of the other ride's end, 600 m at least and 5 km at most.
const hav = (p, q) => { const R = 6371, r = x => x * Math.PI / 180, dLat = r(q.lat - p.lat), dLng = r(q.lng - p.lng), h = Math.sin(dLat / 2) ** 2 + Math.cos(r(p.lat)) * Math.cos(r(q.lat)) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const nearTol = km => Math.max(0.6, Math.min(5, km / 10));
const whole = (c, kd) => !!(c && c[kd] && !c[kd].partial && Array.isArray(c[kd].o));
function pack(opt) {
  let rides = (opt && opt.rides) || null; if (!rides) try { rides = JSON.parse(fs.readFileSync(path.join(__dirname, 'cache.json'), 'utf8')).rides || {}; } catch (e) { rides = {}; }
  const out = [], r5 = n => Math.round(+n * 1e5) / 1e5, ok = c => c && c.a && c.b && /^\d{4}-\d{2}-\d{2}$/.test(c.at || ''), all = Object.values(rides).filter(ok);
  // The rides looked up the other way round between the same two places.
  const back = c => { const tol = nearTol(hav(c.a, c.b)); return all.filter(x => x !== c && hav(x.a, c.b) <= tol && hav(x.b, c.a) <= tol); };
  for (const k of Object.keys(rides).sort()) { const c = rides[k]; if (!ok(c)) continue; const other = back(c);
    const kinds = {}; for (const kd of KINDS) { const x = c[kd]; if (!x || x.partial || !Array.isArray(x.o)) continue; // an answer with hours missing is no timetable to plan a day on
      if (other.some(x2 => !whole(x2, kd))) continue; // out and back from the same knowledge
      // Never a boat: sailings change with the season, and a boat on a ship day has its own rules (R-06).
      const land = x.o.filter(o => o && String(o.mode || o.kind || '').toLowerCase() !== 'ferry'); if (!land.length) continue;
      const K = x.K ? Object.fromEntries(Object.entries(x.K).filter(([k]) => land.some(o => o.kind === k))) : null;
      const y = Object.assign({ o: land }, K && Object.keys(K).length ? { K } : {}), s = JSON.stringify(y), twin = KINDS.find(q => q !== kd && kinds[q] && typeof kinds[q] === 'object' && JSON.stringify(kinds[q]) === s);
      kinds[kd] = twin || y; }
    if (Object.keys(kinds).length) out.push([r5(c.a.lat), r5(c.a.lng), r5(c.b.lat), r5(c.b.lng), c.at, kinds]); }
  return out;
}
module.exports = { pack, slim, full, flat, unflat, thinPts, KINDS, nearTol };
if (require.main === module) { const p = pack();
  if (process.argv.includes('--stats')) { const js = JSON.stringify(p), n = p.reduce((a, r) => a + Object.values(r[5]).filter(x => typeof x === 'object').length, 0), o = p.reduce((a, r) => a + Object.values(r[5]).filter(x => typeof x === 'object').reduce((b, x) => b + x.o.length, 0), 0);
    console.log(`${p.length} rides, ${n} answers kept apart, ${o} ways to go, ${(js.length / 1024).toFixed(0)} KB; checked ${[...new Set(p.map(r => r[4]))].sort().join(', ') || 'never'}`); }
  else process.stdout.write('var RIDEPACK = ' + JSON.stringify(p) + ';\n'); }
