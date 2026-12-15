// The long rides the planner asks a timetable for while it plans the saved test trips: 15 km or more in a straight
// line, with one end at a point where a day starts or ends (a pier, a station, an airport, the place to stay). These
// are the rides a day cannot do without, and the ones a traveler's phone waits longest for: the helper gives a lookup
// 12 seconds and the free timetable and map servers take 20 to 33 for a ride this long, so the first plan has no timetable for it.
// One ride is listed for each group the app would borrow a nearby answer over (each end within a tenth of the ride,
// KEngine.nearTol), the most asked first. The same trips give the same list.
// Usage: node tools/rides/asks.cjs           the list as JSON on stdout
//        node tools/rides/asks.cjs --show    a table to read, with the counts
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib'), ROOT = path.join(__dirname, '..', '..');
const E = require(path.join(ROOT, 'tools', 'beta2', 'engine.cjs')), DIR = path.join(ROOT, 'tools', 'beta2', 'corpus');
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const MIN_KM = 15, HUB_KM = 0.4, k3 = p => (+p.lat).toFixed(3) + ',' + (+p.lng).toFixed(3);
function collect() {
  const seen = new Map(); let all = 0;
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort()) {
    let b; try { b = E.applyPlaces(JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')), places); } catch (e) { continue; }
    if (!b || !Array.isArray(b.days) || !b.cities) continue;
    const hubs = []; for (const d of b.days) for (const p of [d.point, d.lodging, d.thru && d.thru.point]) if (p && E.fin(p.lat) && E.fin(p.lng) && !p.unknown) hubs.push(p);
    const hub = p => hubs.some(h => E.hav(h, p) <= HUB_KM);
    b.answers = (a, z) => { try { if (!a || !z || !E.fin(a.lat) || !E.fin(z.lat)) return; const km = E.hav(a, z); if (km < MIN_KM) return; all++; if (!hub(a) && !hub(z)) return;
      const k = k3(a) + '>' + k3(z), r = seen.get(k) || { a: { lat: +(+a.lat).toFixed(5), lng: +(+a.lng).toFixed(5), name: a.name || '' }, b: { lat: +(+z.lat).toFixed(5), lng: +(+z.lng).toFixed(5), name: z.name || '' }, km: +km.toFixed(1), n: 0, trips: new Set() };
      r.n++; r.trips.add(f.replace(/\.json$/, '')); seen.set(k, r); } catch (e) {} };
    try { E.planTrip(b); } catch (e) {}
  }
  const rows = [...seen.entries()].sort((x, y) => y[1].n - x[1].n || (x[0] < y[0] ? -1 : 1)).map(x => x[1]), groups = [];
  const tol = km => E.nearTol ? E.nearTol(km) : Math.max(0.6, km / 10);
  for (const r of rows) { const g = groups.find(g => E.hav(g.a, r.a) <= tol(g.km) && E.hav(g.b, r.b) <= tol(g.km));
    if (g) { g.n += r.n; g.rides++; r.trips.forEach(t => g.trips.add(t)); } else groups.push(Object.assign({}, r, { rides: 1, trips: new Set(r.trips) })); }
  return { all, asked: rows.length, list: groups.map(g => ({ a: g.a, b: g.b, km: g.km, n: g.n, rides: g.rides, trips: [...g.trips].sort() })) };
}
module.exports = { collect, k3 };
if (require.main === module) { const r = collect();
  if (process.argv.includes('--show')) { console.log(`${r.all} asks of ${MIN_KM} km or more; ${r.asked} rides with an end where a day starts or ends; ${r.list.length} after grouping near ones`);
    r.list.forEach(g => console.log(`${String(g.n).padStart(5)} asks ${String(g.rides).padStart(3)} rides ${String(g.km).padStart(6)} km  ${(g.a.name || k3(g.a)).slice(0, 34)} -> ${(g.b.name || k3(g.b)).slice(0, 34)}  [${g.trips.slice(0, 3).join(', ')}${g.trips.length > 3 ? ', ...' : ''}]`)); }
  else process.stdout.write(JSON.stringify(r.list, null, 1) + '\n'); }
