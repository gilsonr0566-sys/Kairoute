// R-54 (Dec 15 2026): the timetables that came with the app. A ride of 15 km or more from a pier, a station, an airport
// or the place to stay takes the free timetable servers 20 to 33 seconds to answer, and the helper gives a traveler's
// phone 12, so on a ship day an hour from its city the timetable never came in for the first plan: the day went back to
// the ship by taxi, and out by taxi too where the map shows no line. The same lookup, given all the time it needs, is
// made ahead of time for the long rides the saved test trips ask for (tools/rides/measure.mjs on GitHub), and the
// complete answers ship with the app (tools/rides/pack.cjs, RIDEPACK). Here is the one place they are read, and the
// rules that keep one from ever being more than it is:
//  - It is used only while no live answer for the ride has lines (a full live answer replaces it; one the helper could
//    give only in part keeps the shipped rides of the kinds it lacks). It is never saved on the phone and changes
//    nothing about what is asked: the live lookup is asked as if it were not there.
//  - Only for its own kind of day (weekday, Saturday, Sunday). The planner reads one answer for a ride whatever the
//    day, so the kind is decided from the trip itself: the days that start or end at both of the ride's ends, else at
//    either. All of one kind (or the shipped answers for their kinds are the same answer), or it is not used.
//  - Never older than 45 days, and only for the timetable season it was checked in (packUse).
//  - Never a boat: sailings change with the season, and a boat on a ship day has its own rules (R-06).
//  - Each ride says the date it was checked (the rides carry it, as every timetable answer does).
//  - On a day with a time to be back it never moves a leave-by later (KEngine.packOnly: part 1 and the timeline).
const PACK_DAYS = 45, packList = [];
let packGen = 0, packSig = "", packDays = [], packMinKm = Infinity; const packNear = new Map();
const packRows = (row, keys) => { const out = []; for (let i = 0; i + keys.length <= row.length; i += keys.length) { const q = {}; keys.forEach((k, j) => { q[k] = row[i + j]; }); out.push(q); } return out; };
// The rides as the app keeps them (tools/rides/pack.cjs ships each ride's departures as a row of numbers).
const packFull = ans => (ans.o || []).map(c => { const o = Object.assign({}, c); if (Array.isArray(c.d)) { o.deps = packRows(c.d, ["t", "lead", "dur"]); delete o.d; }
  if (ans.K && Array.isArray(ans.K[c.kind]) && !o.kindDeps) o.kindDeps = packRows(ans.K[c.kind], ["t", "lead", "dur", "a"]); return o; });
function packSeed(pack) {
  packList.length = 0; packMinKm = Infinity; packNear.clear();
  for (const r of Array.isArray(pack) ? pack : []) { if (!Array.isArray(r) || r.length < 6 || !r[5]) continue; const [la, lo, lb, lg, at, kinds] = r;
    if (![la, lo, lb, lg].every(KEngine.fin) || !/^\d{4}-\d{2}-\d{2}$/.test(String(at))) continue;
    const A = { lat: +la, lng: +lo }, B = { lat: +lb, lng: +lg }, made = {}, when = Date.parse(at + "T12:00:00Z");
    for (const kd of ["wk", "sa", "su"]) { const x = kinds[kd]; if (typeof x === "string") { made[kd] = made[x] || null; continue; } // the same answer as another kind of day: the very same rides
      const rs = x && Array.isArray(x.o) ? packFull(x).filter(o => o && KEngine.fin(o.min) && String(o.mode || o.kind || "").toLowerCase() !== "ferry").map(o => Object.assign(o, { pack: at, at: when })) : [];
      made[kd] = rs.length ? rs : null; }
    if (made.wk || made.sa || made.su) { const km = hav(A, B); packList.push({ A, B, km, at, kinds: made }); packMinKm = Math.min(packMinKm, km); } }
  packGen++;
}
if (typeof RIDEPACK !== "undefined") packSeed(RIDEPACK);
// The days Europe's railways change their timetables: the second Sunday of December and of June.
const packChangeDays = y => [5, 11].map(m => Date.UTC(y, m, 1 + ((7 - new Date(Date.UTC(y, m, 1)).getUTCDay()) % 7) + 7, 12));
// May a timetable checked on `at` stand in for the live lookup on a trip day (a date, or none)? Never when it is older
// than 45 days. A day the helper would not look up on its own date (over 120 days ahead, past, or not dated: it answers
// those with the next day of the same kind, which is what the shipped answer is): yes. A day it would look up on its own
// date: only when no timetable change lies between the days the shipped answer was looked up for (the nine after the
// check) and the day; else the day's own timetable may differ, and the live lookup decides.
function packUse(at, day, now) {
  now = now == null ? Date.now() : now; const t = Date.parse(String(at) + "T12:00:00Z"); if (!KEngine.fin(t) || now - t > PACK_DAYS * 86400e3 || t - now > 2 * 86400e3) return false;
  const d = day ? Date.parse(String(day) + "T12:00:00Z") : NaN;
  if (!KEngine.fin(d) || d <= now - 86400e3 || d >= now + 120 * 86400e3) return true;
  const lo = Math.min(t, d), hi = Math.max(t + 9 * 86400e3, d);
  for (let y = new Date(lo).getUTCFullYear(); y <= new Date(hi).getUTCFullYear(); y++) for (const c of packChangeDays(y)) if (c > lo && c <= hi) return false;
  return true;
}
// The trip's days as the planner has them (the engine's bucket): each day's date and where it starts and ends.
function packTrip(bucket) {
  if (!packList.length) return;
  const days = ((bucket && bucket.days) || []).map(d => ({ date: (d && d.date) || "", pts: [d && d.point, d && d.lodging, d && d.thru && d.thru.point].filter(p => p && KEngine.fin(p.lat) && KEngine.fin(p.lng)).map(p => [+p.lat, +p.lng]) }));
  const sig = JSON.stringify(days) + "|" + new Date().toISOString().slice(0, 10);
  if (sig !== packSig) { packSig = sig; packDays = days; packGen++; }
}
// What the timetables of several kinds of day agree on: each line they all have (the same line by name and kind), on
// the longest of their times and waits, how often it runs only when every one says so (the longest gap), no departures.
function packCommon(e, kinds) {
  const k = kinds.join("+"); e.mixed = e.mixed || {}; if (k in e.mixed) return e.mixed[k];
  const lists = kinds.map(kd => e.kinds[kd]), same = (x, y) => x.mode === y.mode && String(x.label || "") === String(y.label || ""); let out = null;
  if (lists.every(Boolean)) { out = [];
    for (const r of lists[0]) { const all = lists.map(l => l.find(x => same(x, r))); if (!all.every(Boolean)) continue; const mx = f => Math.max(...all.map(x => +x[f] || 0));
      const o = Object.assign({}, r, { min: mx("min"), ride: mx("ride"), wait: mx("wait"), packMixed: true }, all.every(x => x.every > 0) ? { every: mx("every") } : { every: 0, everySrc: "none", everyN: 0 });
      delete o.deps; delete o.kindDeps; out.push(o); }
    if (!out.length) out = null; }
  return (e.mixed[k] = out);
}
// The shipped rides for the ride from a to b on this trip, or null with the reason (why: for the checks).
function packFor(a, b) {
  if (!packList.length || !a || !b || !KEngine.fin(a.lat) || !KEngine.fin(b.lat)) return { rides: null, why: "no pack" };
  const d = hav(a, b); if (d < packMinKm * 0.8) return { rides: null, why: "short" };
  // (R-25: the shipped ride nearest a pair is looked for once while the shipped list stands, not for every ride on every look)
  const nk = a.lat + "," + a.lng + ">" + b.lat + "," + b.lng; let n = packNear.get(nk);
  if (n === undefined) { n = KEngine.nearRide(a, b, packList, x => [x.A, x.B]) || null; if (packNear.size > 50000) packNear.clear(); packNear.set(nk, n); }
  if (!n) return { rides: null, why: "not shipped" };
  const e = n.x, tol = nearTolKm(d), at = (p, dd) => dd.pts.some(q => hav(p, { lat: q[0], lng: q[1] }) <= tol);
  const D1 = packDays.filter(dd => at(a, dd)), D2 = packDays.filter(dd => at(b, dd)), both = D1.filter(dd => D2.includes(dd)), on = both.length ? both : D1.concat(D2.filter(dd => !D1.includes(dd)));
  if (!on.length) return { rides: null, why: "no day of the trip starts or ends here" };
  const kinds = [...new Set(on.map(dd => { const t = dd.date ? Date.parse(dd.date + "T12:00:00Z") : NaN; return KEngine.fin(t) ? dayKind(new Date(t).getUTCDay()) : "wk"; }))].sort();
  let rides = e.kinds[kinds[0]]; if (!rides) return { rides: null, why: "not shipped for that kind of day (" + kinds[0] + ")" };
  // Days of different kinds (a stay over a weekend): only the lines every one of those days has, on the slowest day's
  // time, and with no departure times at all, so nothing is ever fitted to a time that may be another day's.
  if (kinds.some(k => e.kinds[k] !== rides)) { rides = packCommon(e, kinds); if (!rides) return { rides: null, why: "the days it could be on are different kinds of day (" + kinds.join(", ") + "), with no line in common" }; }
  if (!on.every(dd => packUse(e.at, dd.date))) return { rides: null, why: "too old, or checked in another timetable season" };
  nearFrom.set(e, { A: n.A, B: n.B });
  return { rides: borrowGap(a, b, e, null, rides.map(tidyRide)), why: "", at: e.at, kind: kinds[0] };
}
// What the planner is given for a ride: the live answer r as it is when it is complete and has lines; else the shipped
// rides, with a partial live answer's own rides first (a shipped ride of a kind the live answer has is left out).
function withPack(r, a, b) {
  if (!packList.length || (r && r.length && !r[0].partial)) return r;
  const p = packFor(a, b).rides; if (!p || !p.length) return r;
  return r && r.length ? r.concat(p.filter(o => !r.some(x => x.mode === o.mode))) : p;
}
if (typeof window !== "undefined") {
  // For the checks: the rule's own answers, a pack put in by hand, and what a ride of the trip on screen is given.
  window.__kairoutePackUse = (at, day, now) => packUse(at, day, now);
  window.__kairoutePackSet = pack => { packSeed(pack); packSig = ""; nearGen++; return packList.length; };
  window.__kairoutePackFor = (a, b) => { const r = packFor(a, b); return { why: r.why, at: r.at || null, kind: r.kind || null, rides: r.rides ? r.rides.map(o => ({ mode: o.mode, label: o.label, min: o.min, pack: o.pack, deps: (o.deps || []).length })) : null }; };
  window.__kairoutePackN = () => packList.length;
}
