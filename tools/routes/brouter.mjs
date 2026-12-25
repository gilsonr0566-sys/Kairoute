// BRouter (brouter.de), the free public router the real-world check (tools/truth/real-world.mjs) and the street routes
// measured between sights (tools/routes/measure-pairs.mjs, R-50) both ask: one copy of the asking, the waiting when the
// server is busy and the moving of an end the router can't join to a street. Free public service: callers keep to one
// request every 2.5 s.
const UA = { 'User-Agent': 'kairoute-test (free route check; github.com/gilsonr0566-sys/kairoute)' };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const hav = (a, b) => { const R = 6371, r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
export async function brouter(r, profile) { // the public server asks for patience when busy: wait and ask again, 3 times
  for (let t = 0; ; t++) { try { return await brouter1(r, profile); } catch (e) { if (t >= 3 || !/retry later|fetch failed|watchdog|timeout/i.test(e.message)) throw e; await sleep(8000 * (t + 1)); } } }
// A pier, quay or ship berth is often a short path the router can't join to the streets ("target island detected",
// "no track found"), and those are exactly the rides back to a ship (Nov 25: 27 rides, 10 of them rides back, had no real
// time for this alone). Then the stuck end is moved along the straight line towards the other end, 150 m and then 400 m,
// until the router joins it to a street, and the metres moved are added back (on foot at 4.5 km/h, by car at 20 km/h, a
// port road's pace), so the real time is the router's plus that last bit, never less.
// The server's time guard ("operation killed by thread-priority-watchdog") ends the same way: the router searches the
// whole map for an end it can't join (Dec 24: the taxis to Barcelona's cruise pier, Dubrovnik's port and Istanbul's
// airport, rides back on ship and flight days, had no real time on two runs for this alone), so it is tried the same way.
export async function brouterNear(r, profile) {
  try { return await brouter(r, profile); } catch (e) { if (!/island|no track found|watchdog/i.test(e.message)) throw e;
    const mv = (p, q, m) => { const d = hav(p, q) * 1000; if (d < m * 2) return null; const f = m / d; return { lat: p.lat + (q.lat - p.lat) * f, lng: p.lng + (q.lng - p.lng) * f }; };
    for (const m of [150, 400]) for (const ends of /target island/i.test(e.message) ? [['to'], ['from', 'to']] : [['to'], ['from'], ['from', 'to']]) {
      const a = ends.includes('from') ? mv(r.from, r.to, m) : r.from, z = ends.includes('to') ? mv(r.to, r.from, m) : r.to; if (!a || !z) continue;
      await sleep(2500); try { const b = await brouter({ from: a, to: z }, profile); if (b.km > 3 * hav(r.from, r.to) + 2) continue; /* a moved end joined to the wrong shore (Nov 25, Dubrovnik: 16 km for 2.9 km straight): not a measure */ return { up: b.up, km: b.km + ends.length * m / 1000, sec: b.sec + ends.length * m / 1000 / (/car/.test(profile) ? 20 : 4.5) * 3600, moved: ends.length * m }; } catch (e2) { if (!/island|no track found/i.test(e2.message)) throw e2; } }
    throw e; } }
async function brouter1(r, profile) {
  const u = `https://brouter.de/brouter?lonlats=${r.from.lng},${r.from.lat}|${r.to.lng},${r.to.lat}&profile=${profile}&alternativeidx=0&format=geojson`;
  const res = await fetch(u, { headers: UA }); if (!res.ok) throw new Error('brouter ' + res.status + ' ' + (await res.text()).slice(0, 80));
  const j = await res.json(), p = j.features && j.features[0] && j.features[0].properties; if (!p) throw new Error('brouter: no route');
  return { km: +p['track-length'] / 1000, sec: +p['total-time'], up: isFinite(+p['filtered ascend']) ? +p['filtered ascend'] : null };
}
