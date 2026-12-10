// R-50: the street routes measured at build time (tools/truth/real-world-cache.json: BRouter on foot with its climb, and
// by road), shipped with the app as data, so a walk or taxi the plan takes before the helper answers, or while it is out
// of reach (offline, at sea, the helper busy), is timed from its real route, never from the straight line times 1.3
// (E88, real-world check Dec 9: 14 walks planned too fast that way, Paradise Island 17 min for 55 over the bridge).
// With them, the walks between every two stops of each place (tools/routes/pairs-cache.json, measure-pairs.mjs).
// Output: one JS line, var ROUTEPACK = [[m, lat1, lng1, lat2, lng2, km, x], ...] where m is "f" (on foot, x = metres
// up, or null) or "c" (by road, x = minutes). Usage: node tools/routes/pack.cjs  (prints it; build-beta2.sh calls it)
'use strict';
const path = require('path'), fs = require('fs');
function pack() {
  const rides = (JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'truth', 'real-world-cache.json'), 'utf8')).rides || []);
  const out = [], seen = new Set(), r4 = n => Math.round(+n * 1e4) / 1e4;
  for (const r of rides) {
    if (!/^(walk|taxi)$/.test(r.kind) || !(r.realKm > 0) || !r.from || !r.to) continue;
    const m = r.kind === 'walk' ? 'f' : 'c', x = m === 'f' ? (Number.isFinite(r.up) ? r.up : null) : r.real;
    if (m === 'c' && !(x > 0)) continue;
    const row = [m, r4(r.from.lat), r4(r.from.lng), r4(r.to.lat), r4(r.to.lng), Math.round(r.realKm * 100) / 100, x], k = row.slice(0, 5).join(',');
    if (seen.has(k)) continue; seen.add(k); out.push(row);
  }
  // The walks between every two stops of a place (tools/routes/measure-pairs.mjs): the routes a plan the test trips don't
  // take today may walk. A ride the real-world check measured wins (it came first).
  let pairs = []; try { pairs = JSON.parse(fs.readFileSync(path.join(__dirname, 'pairs-cache.json'), 'utf8')).walks || []; } catch (e) { }
  for (const w of pairs) {
    if (!(w.km > 0) || !w.from || !w.to) continue;
    const row = ['f', r4(w.from.lat), r4(w.from.lng), r4(w.to.lat), r4(w.to.lng), Math.round(w.km * 100) / 100, Number.isFinite(w.up) ? w.up : null], k = row.slice(0, 5).join(','), rk = [row[0], row[3], row[4], row[1], row[2]].join(',');
    if (seen.has(k) || seen.has(rk)) continue; seen.add(k); out.push(row);
  }
  return out;
}
if (require.main === module) process.stdout.write('var ROUTEPACK = ' + JSON.stringify(pack()) + ';\n');
module.exports = { pack };
