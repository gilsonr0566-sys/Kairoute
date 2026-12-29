// Beta 2 engine, part 1: the rides between two places. ONE layer (Nov 18 night, Richard: "we are making layers again";
// the ride code had grown a patch for each bug: guide-text rides, stitched routes, relabelled choices). Every ride is
// built here and only here, the same way everywhere:
//  - A short list of real ways to go, at most one of each kind: walk, metro, tram, train, bus, ferry, taxi. Each comes
//    from data: the walking distance, the timetable answers the app has (the same answers the demo used), the lines
//    mapped on OpenStreetMap, the mapped ferry piers, the road. Never from a guess or a route stitched together.
//  - Each way has one label that names what it is (its kind sets its icon and how the map draws it) and its steps.
//  - The guide's own words about getting there are a note beside the ride, never a ride of their own. Where the guide
//    names a train or bus the data doesn't have, the note says so plainly ("A local train may run: check at the station").
//  - The traveler's choice for a ride always holds; when it can't (that way isn't known for this ride), the ride says why.
//  - Time for the ship (or a train or plane) is added in one place, the same for every way.
// Two kinds of answer stay apart on purpose (lesson 1: plans drifted as ride answers arrived): the plan's shape is
// decided with these times, and live times only set the clock in the timeline (part 9).
(function (E) {
  E.PIER_MIN = 15; // at the pier: buying a ticket, boarding, and the wait for the next sailing
  E.BOAT = /\b(boat|boats|ferry|ferries|hydrofoil|catamaran|water ?bus|vaporetto)\b/i;
  // Reached only by water: the note names a boat and no way by land (a note offering a train, bus, car or walk too is a
  // place on the mainland). "Water taxi" is a boat, not a taxi.
  const LAND = /\b(train|rail|metro|tram|bus|coach|car|road|drive|taxi|cab|walk|hike|bridge|causeway)\b/i;
  // Seen only from the water (an islet, a sea cave): its access or tickets say so.
  E.waterOnly = s => !!s && /\b(viewed|seen|viewable|visible) from (the )?(water|sea|a boat|boat)|\bonly (by|from) (boat|sea)\b|\bboat tours? only\b/i.test(String(s.access || ""));
  E.byBoat = note => { const n = String(note || "").replace(/water ?taxi/gi, "boat"); return E.BOAT.test(n) && !LAND.test(n); };
  // The kinds of public transport a guide's note names ("by train and shuttle bus" -> train, bus). Read only to say
  // when the data has no such ride; the note never makes a ride itself.
  E.noteKinds = note => { const n = String(note || "").replace(/cable ?cars?|funiculars?|rack railway/gi, ""), out = [];
    if (/\b(train|trains|rail|railway)\b/i.test(n)) out.push("train"); if (/\b(metro|subway|underground)\b/i.test(n)) out.push("metro");
    if (/\b(tram|trams)\b/i.test(n)) out.push("tram"); if (/\b(bus|buses|coach|shuttle)\b/i.test(n)) out.push("bus"); if (E.BOAT.test(n.replace(/water ?taxi/gi, "boat"))) out.push("ferry"); return out; };
  // Every way a start place's note names (a port's "Sea bus to the old harbor every 20 to 30 minutes, about 10 minutes";
  // "A port shuttle bus runs to the main square"), one per kind, with its name as the guide gives it, its ride time if
  // said, and how often it runs if said (Nov 20 UI review: the note named a ride the plan offered no button for).
  E.noteWays = note => { const out = []; if (E.unconfirmedNote(note)) return out;
    for (const part of String(note || "").split(/(?<=[.;!?])\s+|\n/)) {
      // Only a sentence that offers the ride: it gives a time or how often it runs, says it runs or goes, or starts with it
      // ("Right by the ferries to the islands" only says where the port is).
      if (!/\b(every|min|mins|minutes?|hours?|runs?|goes|go|leaves?|departs?|takes?|connects?|links?)\b/i.test(part) && !/^\s*(?:a|an|the|take a|take the|by)?\s*(?:[a-z]+\s+){0,2}?(?:sea ?bus|water ?bus|water ?taxi|shuttle|bus|ferry|boat|tram|metro|train)/i.test(part)) continue;
      const m = part.match(/\b((?:[a-z]+\s+){0,2}?(?:sea ?bus|water ?bus|water ?taxi|shuttle(?: bus(?:es)?)?|bus(?:es)?|ferry|ferries|boats?|tram|metro|train))\b/i); if (!m) continue;
      const kind = /sea ?bus|water|ferr|boat/i.test(m[1]) ? "ferry" : /tram/i.test(m[1]) ? "tram" : /metro/i.test(m[1]) ? "metro" : /train/i.test(m[1]) ? "train" : "bus";
      if (out.some(w => w.kind === kind)) continue;
      const ev = part.match(/every\s+(\d+)(?:\s*(?:-|–|to)\s*(\d+))?\s*(?:minutes?|mins?\b|min\b)/i), every = ev ? +(ev[2] || ev[1]) : 0;
      const ride = saidMin(part.replace(/every\s+\d+(?:\s*(?:-|–|to)\s*\d+)?\s*(?:minutes?|mins?\b|min\b)/ig, ""));
      const name = m[1].replace(/^(?:a|an|the|by|take|takes)\s+/i, "").replace(/buses$/i, "bus").replace(/ferries$/i, "ferry").replace(/boats$/i, "boat").trim();
      out.push({ kind, how: name.charAt(0).toUpperCase() + name.slice(1), ride, every, text: part.trim() }); }
    return out; };
  const WALK_LIMIT = { low: 0.8, medium: 1.7, high: 3.2 }, WALK_EITHER = 4;
  // By road (taxi or car) for d km as the crow flies: town streets, regional roads, then highway.
  // The average speed rises smoothly with the length of the ride (Nov 20 review: one speed for the whole ride, chosen by
  // its length, made a 53 km ride quicker than a 37 km one on the same road). A longer ride is never quicker.
  E.roadSpeed = d => d <= 6 ? 22 : d <= 15 ? 22 + (d - 6) * 8 / 9 : d <= 40 ? 30 + (d - 15) * 1.2 : d <= 70 ? 60 + (d - 40) * 2 / 3 : Math.min(85, 80 + (d - 70) * 0.1);
  // The road is longer than the straight line: about 1.3 times in town, 1.2 on the open road.
  E.roadTime = d => { const k = 1.3 - 0.1 * Math.min(1, Math.max(0, (d - 15) / 25)), add = 10 + 5 * Math.min(1, d / 40); return { km: d * k, min: Math.round(add + d * k / E.roadSpeed(d) * 60) }; };
  const road = d => E.roadTime(d);
  // The longest time a guide's note names ("1 hour on the train", "60-75 min"), 10 to 300 minutes, else 0.
  // Words no source confirms (an earlier AI guide's "Not confirmed: ..." travel words, R-30) may say THAT a boat is needed,
  // never how long it takes or when it sails (R-05, Nov 24): their times are not read. The crossing is then worked out from
  // the distance and marked as an estimate, and on a ship day the app never picks that boat on its own.
  E.unconfirmedNote = note => /^\s*not confirmed\b/i.test(String(note || ""));
  function saidMin(note) {
    if (E.unconfirmedNote(note)) return 0;
    const low = String(note || "").toLowerCase(); if (!low) return 0; let m = 0;
    for (const x of low.matchAll(/(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)\s*(hours?|hrs?|h\b|minutes?|mins?\b|min\b)/g)) m = Math.max(m, +x[2] * (/^h/.test(x[3]) ? 60 : 1));
    for (const x of low.matchAll(/(\d+(?:\.\d+)?|an|one|half an)\s*(hours?|hrs?|h\b|minutes?|mins?\b|min\b)/g)) { const n = x[1] === "an" || x[1] === "one" ? 1 : x[1] === "half an" ? 0.5 : +x[1]; m = Math.max(m, n * (/^h/.test(x[2]) ? 60 : 1)); }
    for (const x of low.matchAll(/(\d+)\s*h(?:ours?|rs?)?\s*(\d+)\s*m/g)) m = Math.max(m, +x[1] * 60 + +x[2]);
    return m >= 10 && m <= 300 ? Math.round(m) : 0;
  }
  // The public way wins unless a taxi saves a great deal: over 40 minutes and over 40% of the ride (Nov 18, Richard:
  // a local train of 1 h 13 lost to a 46-minute taxi; he wants the trains).
  E.publicWins = (pub, roadMin) => !(roadMin < pub - 40 && roadMin < pub * 0.6);
  // A public way whose taxi parts take as long as its ride on the line is a taxi ride with a short hop on the line, not a
  // public way (Dec 9 AI review: "Metro · 28 min: walk 7 min to the station, 3 min ride, then taxi 11 min" planned over a
  // 23 min taxi straight there). Such an answer is never offered; the taxi itself is.
  E.taxiHop = o => { const t = x => x && x.how === "taxi" && E.fin(x.min) ? +x.min : 0, tx = o ? t(o.access) + t(o.egress) : 0;
    return tx > 0 && E.fin(o.ride) && tx >= +o.ride; };
  // Every pier a boat may leave from: the ferry piers mapped for each place, and the port of a day the ship docks or sails
  // (a ship's port is on the water). [{ name, lat, lng }]
  E.piersOf = bucket => Object.assign(E.piersOnly(bucket), { links: (bucket.ferryLinks || []).slice() });
  E.piersOnly = bucket => (bucket.piers || []).filter(p => p && E.fin(p.lat) && E.fin(p.lng)).concat((bucket.days || [])
    .filter(d => d && d.point && E.fin(d.point.lat) && !d.point.unknown && (d.type === "port" || d.type === "embark" || ((d.type === "arrival" || d.type === "departure") && (d.mode === "ship" || d.mode === "ferry"))))
    .map(d => ({ name: d.point.name || "the port", lat: d.point.lat, lng: d.point.lng })));
  // A pier's name or a note in plain words, every word for a harbor read as "port" (harbour, porto, puerto, hafen, limani).
  E.pierWords = t => String(t || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ")
    .replace(/\b(harbou?r|porto|puerto|porte?|hafen|limani|haven)\b/g, "port").trim();
  E.BAGS_WALK = 10; // longest walk planned with luggage
  E.PIER_BACK = 60; // at the pier for a boat back with no sailing times known: a gap between sailings
  // The first sailing a guide's note gives ("boats leave from about 9:00", "first boat at 9.30 am"), in minutes, else null.
  E.firstSailing = note => { if (E.unconfirmedNote(note)) return null; const m = String(note || "").match(/\b(?:from|after|first (?:boat|ferry|sailing|departure)s?(?: \w+){0,2}?)\s+(?:about |around |approx(?:imately|\.)? )?(\d{1,2})[:.](\d{2})\s*(am|pm)?/i);
    if (!m) return null; let h = +m[1]; if (m[3] && /pm/i.test(m[3]) && h < 12) h += 12; if (m[3] && /am/i.test(m[3]) && h === 12) h = 0; return h < 24 && +m[2] < 60 ? h * 60 + +m[2] : null; };
  E.PIER_AT = 0.3;  // within this of a pier is at the water already
  E.PIER_KM = 40;   // farthest a pier may be from where the traveler is to take a boat from it
  E.PIER_ISLAND = 5; // farthest the pier of a place reached by boat may be from it (on the same island)
  // How each kind of ride is made, drawn and shown: mode is what the timeline and the map read (walk, ride = by road,
  // transit = on rails or a bus, boat), and every kind has its own icon in the app.
  E.RIDE_KINDS = Object.freeze(["walk", "metro", "tram", "train", "bus", "ferry", "taxi"]);
  E.hasPos = p => !!p && (typeof p.lat === "number" && typeof p.lng === "number" ? E.fin(p.lat) && E.fin(p.lng) : p.lat != null && p.lng != null && p.lat !== "" && p.lng !== "" && E.fin(p.lat) && E.fin(p.lng));
  E.SLOWER_THAN_WALK = 10; // most a way may be slower than a walk of up to twice the traveler's walking limit
  E.SPARE_RUN = 60; // minutes kept for a missed change on the way to the ship, a train or a plane (one train or bus later)
  // A line with no timetable, only how often it runs (or the usual for its kind): the helper plans the worst case, a
  // full gap between departures plus boarding. Measured against real timetables (Nov 23 ride check) that made train
  // rides about 28 min longer than they really are. The rule a way a port's note names already follows: half the gap
  // (plus boarding) is planned as the wait, and the full gap is kept, said on screen as "up to", on a ride to a time to
  // be back (the ship, a train, a plane). waitMax/minMax keep the worst case with the answer. Never shorter than the
  // helper's own wait; an answer with real departures (deps) is untouched (its wait is the real next departure).
  // The rides that keep the full gap: to the ship, a train or a plane, and to any of the day's own fixed steps (collect
  // the bags, the bag storage, the cable car down, a check-in). On a day with a time to be back those steps are the
  // chain after the last visit, so its leave-by rests on the full gap (testing thread review, Nov 23: the ride from the
  // last stop to "Collect bags" and to the cable car top were halved, leave-by up to half a gap late). A fixed step at
  // the start of a day keeps the full gap too: the cautious side.
  E.toFixedEnd = b => !!(b && (b.backToShip || b.deadline || b.fixed));
  E.expectWait = (o, toDeadline) => {
    if (!o || !o.noTimetable || toDeadline || (Array.isArray(o.deps) && o.deps.length) || !(+o.every > 0) || !E.fin(o.wait)) return o;
    const w = Math.round(Math.min(+o.every, 60) / 2) + (o.mode === "ferry" ? 10 : 3);
    return w < +o.wait ? Object.assign({}, o, { wait: w, min: o.min - (+o.wait - w), waitMax: +o.wait, minMax: o.min }) : o; };
  E.JUDGED_EXTRA = 15; // most minutes a guide-judged ride may take over the way the rules would pick (see estimate)
  E.UNKNOWN_RIDE = 45; // minutes for a ride to or from a place not on the map: a guess, said as one
  E.modeOfKind = k => k === "walk" ? "walk" : k === "taxi" ? "ride" : k === "ferry" ? "boat" : "transit";
  // A choice saved before the kinds were named (the app kept "transit", "boat", "ride" or a timetable row's own id).
  const OLD_CHOICE = { ride: "taxi", boat: "ferry" };
  // How many changes a timetable answer has, from its steps or its label ("M3 + 1 change").
  const changesOf = o => Array.isArray(o.steps) && o.steps.length ? o.steps.length - 1 : +((/\+\s*(\d+)\s+change/.exec(o.label || "") || [0, 0])[1]);
  // The guide's note on how to get out to a place is read only for a ride between the place and where the day is based
  // (a ride from one trip out to another is planned from the map, never from either note).
  const noteFor = (a, b) => a.travelNote && !b.travelNote ? a.travelNote : b.travelNote && !a.travelNote ? b.travelNote : "";
  // R-60: what a ride reads of the place it starts from and of the place it goes to, besides where they are (see estimate
  // below; tools/beta2/ride-memo-check.cjs fails on any other property a ride reads, and on any of these the memo misses).
  E.RIDE_READS = Object.freeze({ from: Object.freeze(["ele", "travelNote", "access", "acrossWater", "startNote", "roadGap"]),
    to: Object.freeze(["ele", "travelNote", "access", "acrossWater", "startNote", "roadGap", "bags", "backToShip", "deadline"]) });
  // A travel calculator for one trip's preferences. Pure and memoised per pair (the same pair always gives the same answer,
  // whichever asks first: R-60).
  // legs: pinned network times from the places database, keyed by pairKey (walking, road and ferry times).
  // lines: public transport lines from the places files (part 1b).
  // answers(a, b): the app's own timetable answers for a ride ([{ id, min, label, mode, steps, access, egress, ... }]),
  // or null. piers: every pier a boat may use.
  // "Close enough" to a ride already known, ONE rule for every answer borrowed from a ride next door (Nov 19 fold: the
  // traveler's ride choice, a road time from the map and a timetable answer each had their own distance, 1.5 km, 2 km
  // and 600 m): each end within a tenth of the ride of the known ride's ends (600 m at least, 5 km at most); the nearest
  // one wins. A borrowed TIME adds the time to reach the known ride's ends, the same way the ride goes (by road for a
  // road time; on foot, or by taxi beyond a walk, for public transport), so it is never shorter than going to those ends
  // and riding from there: safe by construction, however far within the limit the ends are.
  E.nearTol = d => Math.max(0.6, Math.min(5, d / 10));
  E.gapMin = (km, byRoad) => !(km >= 0.02) ? 0 : byRoad ? Math.round(km * 1.3 / 25 * 60) : km <= 0.8 ? Math.ceil(km * 1.3 / 4 * 60) : Math.round(5 + km * 1.3 / 25 * 60);
  // list: the known rides; endsOf(x) -> [A, B]. Returns { x, A, B, off } for the nearest known ride the same way round,
  // or null. off: the farther end's distance.
  E.nearRide = (a, b, list, endsOf) => { if (!list || !list.length || !E.hasPos(a) || !E.hasPos(b)) return null; const tol = E.nearTol(E.hav(a, b)); let best = null;
    // (a ride whose start is farther north or south of a than tol can't be near: the distance is never less than that; not measured)
    const kmLat = 6371 * Math.PI / 180;
    // A list sorted by its starts' latitude (list.byLat, the street routes known) is searched only where the start can be
    // near: with every measured route shipped with the app (R-50) the whole list was read for each ride, doubling a plan's time.
    let from = 0, to = list.length; if (list.byLat) { const lo = a.lat - (tol + 1e-6) / kmLat, hi = a.lat + (tol + 1e-6) / kmLat, at = v => { let l = 0, h = list.length; while (l < h) { const m = (l + h) >> 1; if (list[m].a.lat < v) l = m + 1; else h = m; } return l; }; from = at(lo); to = at(hi + 1e-9); }
    // (east-west too, with 2% to spare for the earth's curve over a few hundred metres: a start or end farther east or west
    // than tol can't be near either; the full distance is measured only for the few left. Planning time, Dec 11.)
    const kmLngA = kmLat * Math.cos(a.lat * Math.PI / 180) * 0.98, kmLngB = kmLat * Math.cos(b.lat * Math.PI / 180) * 0.98;
    // (across the 180th meridian two places a street apart are 360 degrees apart in numbers: the shorter way round)
    const dLng = (x, y) => { const d = Math.abs(x - y) % 360; return d > 180 ? 360 - d : d; };
    for (let i = from; i < to; i++) { const x = list[i], e = endsOf(x); if (!e || !e[0] || !e[1]) continue; if (Math.abs(e[0].lat - a.lat) * kmLat > tol + 1e-6 || Math.abs(e[1].lat - b.lat) * kmLat > tol + 1e-6) continue;
      if (dLng(e[0].lng, a.lng) * kmLngA > tol + 1e-6 || dLng(e[1].lng, b.lng) * kmLngB > tol + 1e-6) continue; const off = Math.max(E.hav(e[0], a), E.hav(e[1], b)); if (off <= tol && (!best || off < best.off)) best = { x, A: e[0], B: e[1], off }; }
    return best; };
  // R-33, E48: the minutes a hill adds to a walk. A street route gives a walk's length, never its slope, and a walk's
  // time came from the length alone: 21 walks up to hilltop ruins, castle hills and cliff towns were planned 5
  // to 12 min short (real-world check, Nov 24). Walkers' rule of thumb (Naismith, 1892, still the standard): 1 minute
  // more for every 10 m climbed. Coming down costs nothing on a gentle street, and 1 minute for every 30 m dropped
  // beyond a steep 8% (steps and steep lanes: Langmuir's correction). A slow walker (3.6 km/h) climbs slower in the
  // same proportion. up, down in metres (from the helper's height reading along the route), km the route's length;
  // no height known: 0, never a guessed climb.
  E.climbMin = (up, down, km, speed) => { const u = E.fin(up) && up > 0 ? up : 0, dn = E.fin(down) && down > 0 ? Math.max(0, down - 80 * (km > 0 ? km : 0)) : 0; return Math.round((u / 10 + dn / 30) * 4.5 / (speed > 0 ? speed : 4.5)); };
  E.nearGap = (a, b, n, byRoad) => n ? E.gapMin(E.hav(a, n.A), byRoad) + E.gapMin(E.hav(b, n.B), byRoad) : 0;
  const roadMemos = new Map(), nearMemo = new WeakMap();
  E.makeTravel = (prefs, legModes, legs, lines, answers, piers, routes) => {
    const walk = (prefs && prefs.walk) || "medium", lim = WALK_LIMIT[walk] || WALK_LIMIT.medium, speed = walk === "low" ? 3.6 : 4.5, modes = legModes || {}, memo = new Map(), memoEnd = new Map(), memoBags = new Map(), memoFixed = new Map();
    const walkMinOf = km => Math.max(1, Math.round(km * 1.3 / speed * 60));
    // The street routes known so far, both ways round, for rides near them (see calc): asked of the app once per travel.
    // (The list made from the same known routes is shared by every travel: with every measured route shipped with the
    // app (R-50, about 11,000 both ways) a list made and sorted for each day's travel slowed the "ways to fit it in" box.)
    let nearList = null; const knownNear = () => { if (nearList) return nearList.length ? nearList : null;
      const all = typeof routes === "function" && typeof routes.known === "function" ? routes.known() || [] : [];
      if (Array.isArray(all) && nearMemo.has(all)) { nearList = nearMemo.get(all); return nearList.length ? nearList : null; }
      nearList = []; if (Array.isArray(all)) nearMemo.set(all, nearList);
      for (const r of all) if (r && E.hasPos(r.a) && E.hasPos(r.b) && (r.car || r.foot)) { nearList.push(r); nearList.push({ a: r.b, b: r.a, car: r.car, foot: r.foot ? Object.assign({}, r.foot, { up: r.foot.down, down: r.foot.up }) : null }); } // the way back climbs what the way out drops
      nearList.sort((x, y) => x.a.lat - y.a.lat); nearList.byLat = true; // (for E.nearRide: only the starts that can be near are read)
      return nearList.length ? nearList : null; };
    // The traveler's ride choice belongs to the two places, whichever way the day goes between them (Nov 18: the train
    // picked between two trips out was lost when the day ran them the other way round). A choice also holds for a ride close
    // enough to it (E.nearRide); one made the same way round wins, then the closest.
    const chosenPairs = Object.keys(modes).map(k => { const v = k.split(",").map(Number); return v.length === 4 && v.every(isFinite) ? { a: { lat: v[0], lng: v[1] }, b: { lat: v[2], lng: v[3] }, m: modes[k] } : null; }).filter(Boolean);
    const modeOf = (a, b) => { const k = modes[E.pairKey(a, b)]; if (k != null) return k; const r = modes[E.pairKey(b, a)]; if (r != null) return r;
      const best = E.nearRide(a, b, chosenPairs, p => [p.a, p.b]) || E.nearRide(a, b, chosenPairs, p => [p.b, p.a]);
      return best ? { near: best.x.m } : undefined; };
    // A road time from the map (the places files) holds for a ride close enough to it, the gaps added by road (E.nearRide).
    const roadLegs = legs ? Object.values(legs).filter(l => l && l.road && l.a && l.b) : [];
    // The answer depends only on the road times and the two points, so it is kept across plans for the same road times
    // (the Sights list plans the day again for every sight it checks: measuring every ride against every road time each
    // time made a tick on a day of day trips take seconds on a phone, Nov 20 sweep).
    const roadSig = roadLegs.map(l => l.a.lat + "," + l.a.lng + ">" + l.b.lat + "," + l.b.lng + "=" + l.min).join("|");
    let roadMemo = roadMemos.get(roadSig); if (!roadMemo) { if (roadMemos.size > 20) roadMemos.clear(); roadMemos.set(roadSig, roadMemo = new Map()); }
    const roadNear = (a, b) => { const key = a.lat + "," + a.lng + ">" + b.lat + "," + b.lng; if (roadMemo.has(key)) { const r = roadMemo.get(key); return r && Object.assign({}, r); }
      const n = E.nearRide(a, b, roadLegs, l => [l.a, l.b]), r = n && Object.assign({}, n.x, { min: n.x.min + E.nearGap(a, b, n, true) });
      if (roadMemo.size > 200000) roadMemo.clear(); roadMemo.set(key, r && Object.freeze(Object.assign({}, r))); return r; };
    // R-54: a timetable that came with the app (a ride marked pack, see E.packOnly) is read or left out as a whole here: a
    // ride with such a way also carries the same ride worked out with none of them (noPack), which is the ride the day
    // would have with no shipped timetable at all. A boat never comes from the pack, and the land parts of a boat ride
    // never read it.
    let noPack = false;
    // R-60: a ride is remembered for everything it is worked out from, never for its two spots alone. Besides where its
    // two places are, a ride reads of each their height (the climb of a walk), their notes (a place reached by boat, the
    // pier a guide names, a port's own sea bus or shuttle), whether they are seen only from the water or lie across it,
    // and how far the place is from the nearest road; of the place it goes to also bags in hand and a time to be back
    // for a ship, a train or a plane. Two places on the same spot that differ in any of these never share a ride, and a
    // place whose height isn't known is its own case, never given another's (Dec 22, the take-over check: a hotel with no
    // height of its own on a square's spot, 25 m up, took the square's 16 min taxi to a basilica 63 m up, or the square
    // took the hotel's 28 min walk, whichever asked first, so the same day planned another way round).
    // (The properties of E.RIDE_READS, each read here by its name: read one by one through the list, the saved test trips
    // took about half as long again to plan, Dec 22. A number not known, a height missing, is its own case too.)
    const readsOf = (a, b) => [a.ele, a.travelNote, a.access, a.acrossWater, a.startNote, a.roadGap, b.ele, b.travelNote, b.access, b.acrossWater, b.startNote, b.roadGap, b.bags, b.backToShip, b.deadline];
    const same = (x, y) => x === y || (x !== x && y !== y);
    const sameReads = (r, a, b) => same(r[0], a.ele) && same(r[1], a.travelNote) && same(r[2], a.access) && same(r[3], a.acrossWater) && same(r[4], a.startNote) && same(r[5], a.roadGap)
      && same(r[6], b.ele) && same(r[7], b.travelNote) && same(r[8], b.access) && same(r[9], b.acrossWater) && same(r[10], b.startNote) && same(r[11], b.roadGap)
      && same(r[12], b.bags) && same(r[13], b.backToShip) && same(r[14], b.deadline);
    const keptFor = (list, a, b) => { if (list) for (const e of list) if (sameReads(e.r, a, b)) return e.v; return null; };
    function estimate(a, b) {
      // Already worked out for these two places (only ever kept for two places on the map, neither a cable car's end): the same answer.
      if (a && b && !a.viaLift && !b.viaLift) { let m = b.bags ? memoBags : (b.backToShip || b.deadline) ? memoEnd : b.fixed ? memoFixed : memo;
        m = m.get(a.lat); if (m) m = m.get(a.lng); if (m) m = m.get(b.lat); if (m) { const got = keptFor(m.get(b.lng), a, b); if (got) return noPack ? got.noPack || got : got; } }
      // A place with no position on the map is never a ride of no time (a 0-minute walk made a day look as if it fit): the
      // ride is a taxi of E.UNKNOWN_RIDE minutes, said to be a guess (Nov 19 review).
      if (!E.hasPos(a) || !E.hasPos(b)) return { mode: "ride", kind: "taxi", how: "Taxi or car", km: null, min: E.UNKNOWN_RIDE, unknown: true, guess: true,
        note: "One end of this ride isn't on the map, so its time is a guess: check how to get there before you go." };
      // The cable car (or funicular) between a landing and the town above: its own fixed step holds the time.
      const lift = (p, q) => p.viaLift && E.hav(q, p.viaLift) < 0.05;
      if (lift(a, b) || lift(b, a)) return { mode: "lift", kind: "train", how: (a.viaLift || b.viaLift).name || "Cable car", km: 0, min: 0 };
      // Remembered by the four coordinates (numbers make fast keys), apart for legs that end at a deadline, and under them
      // by what else the ride reads of its two places (R-60, above).
      let m = b.bags ? memoBags : (b.backToShip || b.deadline) ? memoEnd : b.fixed ? memoFixed : memo;
      for (const x of [a.lat, a.lng, b.lat]) { let n = m.get(x); if (!n) { n = new Map(); m.set(x, n); } m = n; }
      let list = m.get(b.lng); const got = keptFor(list, a, b); if (got) return noPack ? got.noPack || got : got;
      // (a ride asked for while another is worked out with no shipped timetable, a boat's land part, is that kind of ride
      // too, and is never remembered as the ride between its two places)
      if (noPack) return Object.freeze(calc(a, b));
      const v = calc(a, b);
      if (E.packOnly(v) || (v.options || []).some(E.packOnly)) { noPack = true; try { v.noPack = Object.freeze(calc(a, b)); } finally { noPack = false; } }
      Object.freeze(v); if (!list) m.set(b.lng, list = []); list.push({ r: readsOf(a, b), v }); return v;
    }
    // The timetable answers for a ride, one per kind: the quickest, or one with fewer changes at most 10 minutes slower,
    // or the very row the traveler chose (Nov 18, an airport ride: three rows of the same metro ride).
    function answered(a, b, d, want) {
      if (!answers || d < 1.5) return [];
      const got = (answers(a, b) || []).filter(o => o && E.fin(o.min) && !(o.pack && (noPack || E.lineKind(String(o.mode || o.kind || "train")) === "ferry")) && (!E.taxiHop(o) || (want != null && (String(o.id) === String(want) || E.lineKind(String(o.mode || o.kind || "train")) === String(want))))).map(o => E.expectWait(o, E.toFixedEnd(b))).slice().sort((x, y) => x.min - y.min || String(x.label).localeCompare(String(y.label)));
      const by = new Map();
      for (const o of got) { const k = E.lineKind(String(o.mode || o.kind || "train")), r = by.get(k);
        if (!r) { by.set(k, o); continue; } if (want != null && String(r.id) === String(want)) continue;
        if ((want != null && String(o.id) === String(want)) || (changesOf(o) < changesOf(r) && o.min <= r.min + 10)) by.set(k, o); }
      // When to leave for each known departure of ANY answer of the kind (a train known by its own number shows once in
      // the sample; together the kind's answers say when a train runs at all): its departure less the walk to the stop.
      // The helper sends every departure of the kind with each answer (kindDeps); older answers have their own only.
      const leaveOf = k => [...new Set(got.filter(o => E.lineKind(String(o.mode || o.kind || "train")) === k).flatMap(o => Array.isArray(o.kindDeps) && o.kindDeps.length ? o.kindDeps.map(q => q && E.fin(q.t) ? q.t - (+q.a || 0) : null) : (Array.isArray(o.deps) ? o.deps : []).map(q => q && E.fin(q.t) ? q.t - ((o.access && o.access.min) || 0) : null)).filter(x => x != null))].sort((x, y) => x - y);
      return [...by.entries()].map(([kind, o]) => ({ id: kind, kind, how: E.say(o.label, kind[0].toUpperCase() + kind.slice(1)), min: Math.round(o.min), ans: o, leaveTimes: leaveOf(kind), steps: Array.isArray(o.steps) ? o.steps.map(x => E.say(x)) : [] }));
    }
    // A boat leaves from a pier and lands at one (Nov 18, Richard's map: the ferry to an island left from a cathedral and
    // ran across the streets). The boat runs from the mapped pier nearest the land end (or the pier the guide's note
    // names) to the pier nearest the boat's place, and the way to or from each pier is a ride of its own. Returns
    // { parts, min, from, to } or null when both ends are at the water already or no pier is known near them.
    const pierList = (piers || []).filter(p => p && E.fin(p.lat)).map(p => Object.assign({}, p, { name: String(p.name || "the pier").split(/\s[-–]\s|,/)[0].trim() })); // its own name, not the stops listed after it
    // The ferry routes the map draws, each by its two ends ({ a, b, name }): which pier sails to which.
    const links = ((piers && piers.links) || []).filter(l => l && l.a && l.b && E.fin(l.a.lat) && E.fin(l.b.lat));
    const nearestPier = (p, km) => { let best = null, bd = Infinity; for (const q of pierList) { const d = E.hav(p, q); if (d < bd || (d === bd && best && String(q.name) < String(best.name))) { best = q; bd = d; } } return best && bd <= km ? { q: best, d: bd } : null; };
    const plainPt = p => ({ lat: p.lat, lng: p.lng });
    const groundOf = (g, pierName, toPier, to) => Object.assign({ mode: g.mode, kind: g.kind, how: g.how + (toPier ? " to the ferry at " : " from the ferry at ") + pierName, min: g.min, km: g.km || 0, pierName, steps: g.steps || [] },
      g.transitMode ? { transitMode: g.transitMode } : {}, g.slack ? { slack: g.slack } : {}, g.ans ? { ans: g.ans } : {}, g.source ? { source: g.source } : {}, to ? { to } : {}); // (R-50: where its time comes from goes with it)
    function pierLeg(a, b, boatEnd) {
      const land = boatEnd === b ? a : b; if (!pierList.length || !land || land.viaLift || boatEnd.viaLift) return null;
      // The pier the guide names, matched on its own words with the words for a harbor taken as one ("the old harbor" is the
      // map's "Old port"; Nov 20 review: the boat to an island left from the ship's dock, 2 km from the harbor the guide named).
      const said = E.pierWords(boatEnd.travelNote), base = n => E.pierWords(String(n || "").replace(/\s*\(.*?\)\s*/g, " ").split(/\s[-–,]\s|,/)[0]);
      const named = pierList.filter(q => base(q.name).length >= 5 && (" " + said + " ").includes(" " + base(q.name) + " ") && E.hav(land, q) <= E.PIER_KM).sort((x, y) => E.hav(land, x) - E.hav(land, y))[0];
      const bp = nearestPier(boatEnd, E.PIER_ISLAND);
      // The boats that sail to the place, as the map draws them (OpenStreetMap's ferry routes): the boat leaves from
      // where a route to it starts on this side, the one nearest the traveler, never from whatever pier is nearest
      // (Nov 22 outside test: the boat to an island off an old town left from the cruise pier 4 km away; its boats sail
      // only from the old harbor).
      const isleAt = p => E.hav(p, boatEnd) <= 1 || (bp && E.hav(p, bp.q) <= 0.5);
      const routeEnd = named ? null : links.flatMap(l => [[l.a, l.b], [l.b, l.a]]).filter(([i, o]) => isleAt(i) && !isleAt(o) && E.hav(o, land) <= E.PIER_KM)
        .map(([, o]) => o).sort((x, y) => E.hav(land, x) - E.hav(land, y) || x.lat - y.lat)[0];
      const routed = routeEnd ? (() => { const n = nearestPier(routeEnd, 0.3), q = n ? n.q : { name: routeEnd.name || "the ferry pier", lat: routeEnd.lat, lng: routeEnd.lng }; return { q, d: E.hav(land, q) }; })() : null;
      const lp = named ? { q: named, d: E.hav(land, named) } : routed || nearestPier(land, E.PIER_KM);
      const useL = lp && lp.d >= E.PIER_AT, useB = bp && bp.d >= E.PIER_AT && (!lp || E.hav(lp.q, bp.q) > 1);
      if (!useL && !useB) return null;
      const out = boatEnd === b, L = useL ? { lat: lp.q.lat, lng: lp.q.lng } : null;
      // On the way back to a time that can't move, the ride to the island's pier must make a sailing back too: it keeps the
      // straight-line floor (E142 review), as the ride on to the end does. On the way out to a fixed end, the ride to this side's pier and the island ride on keep it too.
      const B = useB ? { lat: bp.q.lat, lng: bp.q.lng } : null, Bend = B && !out && E.toFixedEnd(b) ? Object.assign({ fixed: true }, B) : B;
      // The ride on land to (or from) the pier is planned as any ride (walk, its lines, a taxi); on the island the pier
      // and the place are on the same land, so it is a walk or a ride, never another boat.
      const land0 = (x, y) => { const g = estimate(x, y); return g.noPack || g; }; // R-54: never on a timetable that came with the app
      const gL = useL ? (out ? land0(a, E.toFixedEnd(b) ? Object.assign({ fixed: true }, L) : L) : land0(L, b)) : null, gB = useB ? (out ? land0(B, E.toFixedEnd(b) ? Object.assign({ fixed: true }, plainPt(b)) : plainPt(b)) : land0(plainPt(a), Bend)) : null;
      const from = out ? (lp && lp.q.name) : (bp && bp.q.name), at = out ? (bp && bp.q.name) : (lp && lp.q.name);
      const boat = { boat: true, from: out ? (useL ? lp.q.name : null) : (useB ? bp.q.name : null), at: out ? (useB ? bp.q.name : null) : (useL ? lp.q.name : null) };
      const parts = out ? [gL && groundOf(gL, lp.q.name, true, L), Object.assign(boat, useB ? { to: B } : {}), gB && groundOf(gB, bp.q.name, false)]
        : [gB && groundOf(gB, bp.q.name, true, B), Object.assign(boat, useL ? { to: L } : {}), gL && groundOf(gL, lp.q.name, false)];
      return { parts: parts.filter(Boolean), min: (gL ? gL.min : 0) + (gB ? gB.min : 0), from, to: at };
    }
    // Every way to make the ride, then the one taken.
    function calc(a, b) {
      const d = E.hav(a, b);
      if (d < 0.02) return { mode: "walk", kind: "walk", how: "Walk", km: 0, min: 0 };
      // A choice made for this very ride, or one made for a ride next door (the same trip out from another hotel or stop
      // nearby): that one is used only when this ride offers the same way, and never reported as lost (Nov 19, Richard's
      // Jul 2: the train he picked for the ride home was carried to the ride out, which has no known train, and the app
      // said "no train").
      const got = modeOf(a, b), nearOnly = got && typeof got === "object", wantRaw = nearOnly ? got.near : got;
      const pin = (legs && legs[E.pairKey(a, b)]) || roadNear(a, b), pinned = pin && E.fin(pin.min) ? pin : null;
      // R-33: the real route between the two points, from a street router (routes(a, b): { foot: { km, up, down }, car: { km, min } },
      // either may be missing), wherever the places files have no time for it. The straight line times 1.3 is only a
      // guess: up a hill, round a harbour or over a mountain road it is far short (real-world check, Nov 24: a taxi over a
      // mountain road planned 23 min, 42-50 by road; a walk to an island planned 18 min straight over the water, 55 over the
      // bridge). A known route is never made shorter than the guess, which stays the floor.
      let rt = !pinned && typeof routes === "function" ? routes(a, b) || null : null;
      // No route asked for these two points yet, but one known for a ride with both ends close by (the lunch place next
      // door to one already timed, the same hill from another hotel): that one, with the walk or drive between the ends,
      // never the straight-line guess. Else a place not yet asked always looks nearer than one the map has timed, and the
      // plan keeps choosing the untimed one (live check, Nov 25, Kotor: lunch moved from a timed restaurant to the one
      // next door, and the ride down the mountain went back to the 27 min guess, about an hour by road).
      if (!pinned && !rt && knownNear()) { const n = E.nearRide(a, b, knownNear(), r => [r.a, r.b]);
        if (n) { const add = (E.hav(a, n.A) + E.hav(b, n.B)) * 1.3, x = n.x;
          rt = { near: true, car: x.car ? { km: x.car.km + add, min: x.car.min + E.nearGap(a, b, n, true) } : null, foot: x.foot ? { km: x.foot.km + add, up: x.foot.up, down: x.foot.down } : null }; } } // (the neighbour's measured climb, never a guessed one: E48)
      // A router answer far beyond any real road (more than 10 times the straight line and 20 km) is a wrong snap across a
      // harbour or onto another road, never a route: it is left out and the guess stands.
      const sane = r => r.km <= d * 10 + 20;
      const rFoot = rt && rt.foot && E.fin(rt.foot.km) && rt.foot.km > 0 && sane(rt.foot) ? rt.foot : null, rCar = rt && rt.car && E.fin(rt.car.km) && E.fin(rt.car.min) && rt.car.km > 0 && sane(rt.car) ? rt.car : null;
      // How far the walk really is, in the straight-line terms the walking limits are set in: a street route longer than
      // the guess makes the walk as far as it really is, so a long way round is not taken on foot when a ride is quicker.
      // The hill's minutes (E.climbMin), and the hill as extra distance: a climb that adds 10 min is as far as another
      // 750 m, so a steep way up is not taken on foot when a ride is quicker, and the walking limits see it.
      // No street route: the climb between the walk's two ends from the places file's ground heights (at least that much;
      // a hill on the way between is not seen), never a guessed one (E48, Nov 26: Lycabettus planned 16 min, 38 real).
      const ends = !rFoot && E.fin(a.ele) && E.fin(b.ele) && d > 0.15 ? { up: Math.max(0, b.ele - a.ele), down: Math.max(0, a.ele - b.ele), km: d * 1.3, ends: true } : null, climb = rFoot || ends;
      const hill = climb ? E.climbMin(climb.up, climb.down, climb.km, speed) : 0;
      const dw = rFoot ? Math.max(d, (rFoot.km + hill * speed / 60) / 1.3) : d + hill * speed / 60 / 1.3;
      const isle = p => E.byBoat(p.travelNote) || E.waterOnly(p) || !!p.acrossWater, note = noteFor(a, b);
      // The traveler's choice, as a kind (a row of a timetable answer picked earlier counts as its kind).
      const want = wantRaw == null ? null : OLD_CHOICE[wantRaw] || (/^note\|/.test(String(wantRaw)) ? String(wantRaw).slice(5) : wantRaw); // a note's way is its kind
      const opts = []; let offMap = null;
      // Two stops on two different islands, each across the water from the start, are a boat apart too; a stop the map
      // puts across the water is a boat away however close it looks (Round 1: an island off an old town planned as "Walk 6 min").
      const across = p => p.acrossWater ? String(p.acrossWater) : "", apart = isle(a) !== isle(b) || (across(a) && across(b) && across(a) !== across(b));
      if (apart && (d > 1 || across(a) || across(b))) {
        // Across water: a place reached only by boat is reached by boat, never a taxi or a walk. The boat's time is the
        // timetable's when the app has it, else the crossing the guide names (or one worked out from the distance),
        // plus the time at the pier for the next sailing.
        const holder = isle(a) ? a : b, ferryAns = answered(a, b, d, wantRaw).find(o => o.kind === "ferry");
        // A timetable's boat is still a boat from pier to pier: the way to (or from) the pier is its own ride, and the
        // boat keeps the rest of the timetable's time, never less than the time at the pier (Nov 19: a sailing borrowed
        // from the ride next door hid the walk to the ferry).
        if (ferryAns) { const pl = pierLeg(a, b, holder);
          opts.push(Object.assign(ferryAns, { km: d, isle: holder === a ? "back" : "out" }, pl ? { parts: pl.parts, min: Math.max(ferryAns.min, pl.min + E.PIER_MIN) } : {})); }
        else {
          const hn = holder.travelNote || "", cross = saidMin(hn) || Math.round(d / 25 * 60) + 10, pl = pierLeg(a, b, holder);
          const word = /high.?speed|fast ferry|hydrofoil|catamaran/i.test(hn) ? "Fast ferry" : /ferry/i.test(hn) ? "Ferry" : "Boat";
          const fromTo = pl && pl.parts.find(x => x.boat), how = word + (fromTo && fromTo.from ? " from " + fromTo.from : "") + (fromTo && fromTo.at ? " to " + fromTo.at : "");
          // With no sailing times known, the boat back waits as long as a gap between sailings (Nov 20 review: boats to an
          // island sail a few times a day; 15 minutes at the pier planned the ship day on a boat that may not come). The boat
          // out never sails before the first time the guide gives ("boats leave from about 9:00").
          const back = holder === a, pier = back ? E.PIER_BACK : E.PIER_MIN, first = back ? null : E.firstSailing(hn);
          const gIsle = pl && pl.parts.length && !pl.parts[pl.parts.length - 1].boat ? pl.parts[pl.parts.length - 1].min : 0;
          opts.push(Object.assign({ id: "ferry", kind: "ferry", how, min: cross + pier + (pl ? pl.min : 0), km: d, cross, pier, isle: back ? "back" : "out", source: saidMin(hn) ? "guide" : "estimate",
            steps: [word + (fromTo && fromTo.from ? " from " + fromTo.from : "") + ", about " + cross + " min crossing" + (first != null ? ", first boat about " + E.clock(first) : ""),
              back ? "No sailing times are known here: up to " + pier + " min at the pier is allowed for the next boat back. Check the timetable at the pier when you land"
                : "Allow " + pier + " min at the pier for the ticket and the next sailing", ...(back ? [] : ["No sailing times are known here: check the timetable at the pier"])] }, pl ? { parts: pl.parts } : {}, first != null ? { first: { at: first, after: cross + gIsle } } : {}));
        }
      } else {
        // On foot: any ride up to 4 km may be walked.
        const onFoot = pinned && pinned.mode === "walk" ? Math.round(pinned.min) : Math.max(2, Math.round(Math.max(d * 1.3, rFoot ? rFoot.km : 0) / speed * 60) + hill);
        // The walk as an option: with its climb said, when the hill adds 3 min or more.
        // R-50: timed on a street route (asked, measured and shipped, or the places file's own) or only from the distance.
        const walkOpt = () => Object.assign({ id: "walk", kind: "walk", how: "Walk", source: rFoot || (pinned && pinned.mode === "walk") ? "map" : "estimate", min: onFoot, km: rFoot ? Math.max(d * 1.3, rFoot.km) : d * 1.3, steps: hill >= 3 && !(pinned && pinned.mode === "walk") ? [(climb && climb.up >= 10 ? "Uphill: " + (climb.ends ? "at least " : "about ") + Math.round(climb.up / 10) * 10 + " m of climb" : "A steep way down") + ", " + hill + " min more than a flat walk"] : [] }, hill ? { hill } : {});
        if (dw <= WALK_EITHER || (pinned && pinned.mode === "walk")) opts.push(walkOpt());
        // Public transport: the timetable's answers, one per kind; a line mapped on OpenStreetMap for a kind they don't
        // have (a stop within a short walk of each end). On a walk short enough, only when it is quicker than walking.
        const pub = answered(a, b, d, wantRaw);
        if (d >= 0.6 && lines && lines.length) { const t = E.transitOption(a, b, lines, walkMinOf, d >= 20 ? { taxiMin: k => road(k).min } : undefined);
          if (t && !pub.some(o => o.kind === t.kind)) pub.push({ id: t.kind, kind: t.kind, how: t.how, min: t.min, steps: t.steps.slice(), mapped: true, transitMode: t.mode }); }
        // Never a way much slower than a walk this traveler would take (Nov 19, Richard: a river boat of 1 h 40 min offered
        // for a 1.6-mile hop beside a 34-minute walk, "sticks out like a sore thumb"). Within the traveler's walking limit a
        // way is offered only when quicker than the walk; up to twice the limit, at most E.SLOWER_THAN_WALK minutes slower
        // (a bus that spares a longish walk); beyond that any way that spares the walk is offered, unless it is far slower
        // than both the taxi and the walk (below).
        // A way the start place's note names (a port's sea bus or shuttle) that the data doesn't have: a choice of its own,
        // on the guide's ride time (else the road's) with the wait for it (half its interval going out, all of it back to a
        // ship, train or plane, 15 min if not said) and 10 min from where it stops. Never taken on its own: the traveler picks it.
        const sNote = a.startNote || b.startNote || "";
        if (sNote && d >= 0.6) for (const w of E.noteWays(sNote)) if (!pub.some(o => o.kind === w.kind)) {
          const wait = w.every ? ((b.backToShip || b.deadline) ? w.every : Math.ceil(w.every / 2)) : 15;
          pub.push({ id: "note|" + w.kind, kind: w.kind, how: w.how, min: (w.ride || road(d).min) + wait + 10, steps: [w.text], said: true, source: w.ride ? "guide" : "estimate" }); }
        const slowOk = o => o.min < onFoot || (d > lim && (d > 2 * lim || o.min <= onFoot + E.SLOWER_THAN_WALK));
        for (const o of pub) if (slowOk(o)) opts.push(Object.assign({ km: d * 1.3 }, o));
        // By road: a taxi or car, on the road network's time when the places database has it, else the road estimate.
        // The guide's own time for the ride (a winding road it knows) is the floor, never the label.
        if (d >= 0.6 || !opts.length) {
          // A known road route is timed on the router (x1.15 + 10 min). On a ride to a time that can't move (the way back to
          // a ship, train or plane, or a fixed booking) the straight-line guess stays the floor. On any other ride the route
          // stands (real-world check, Dec 25: the floor planned town taxis at 2.5 to 4 times their measured time).
          const r = pinned && pinned.mode !== "walk" && pinned.mode !== "boat" ? { km: pinned.km || d * 1.3, min: Math.round(pinned.min) } : rCar ? ((g, c) => E.toFixedEnd(b) && g.min > c.min ? g : c)(road(d), { km: rCar.km, min: Math.round(rCar.min * 1.15 + 10), routed: true }) : road(d);
          // A guide's ride time far beyond the road to the map point (over twice it, and 30 min more) is about another spot
          // than the one on the map (real-world check, Nov 24: a ranch "about 1 hour 30 minutes" from the city, mapped 10 km
          // out, a 13 min drive): not used, and said. On the way to a ship, train or plane the longer time is kept (the place
          // may really be that far), and said too.
          // A time the guide gives for another way on land (a bus, a train: its waits and stops in it) is not the taxi's time:
          // it never sets the taxi's floor, except on a ride to a time that can't move (a boat named keeps it: the water may be in
          // the way) (E143: "Bus ..., about 50 min" planned
          // a 17 min taxi at 50).
          const hardEnd = !!(b.backToShip || b.deadline || (prefs && prefs.keepGuideTime));
          const kindsSaid = note ? E.noteKinds(note) : [], byOther = kindsSaid.length > 0 && !kindsSaid.includes("ferry") && !/\b(cars?|drive|driving|taxis?|roads?)\b/i.test(note);
          const said0 = d > 5 && !(byOther && !hardEnd && !E.toFixedEnd(b)) ? saidMin(note) : 0;
          if (said0 > 2 * r.min && said0 - r.min >= 30) offMap = { said: said0, road: r.min, km: d, kept: hardEnd };
          const said = offMap && !hardEnd ? 0 : said0;
          // A stop far from any road a car can drive (a car-free old town on the water, Round 1: taxis between the
          // sights): the taxi starts or ends at the nearest road, and the walk to it is part of the ride. Between two such
          // stops within a walk, no taxi at all.
          const gap = p => Math.max(0, +p.roadGap || 0) / 1000, ga = gap(a), gb = gap(b);
          if (!(ga && gb && d <= WALK_EITHER)) {
            const gw = k => k ? Math.max(2, Math.round(k * 1.3 / speed * 60)) : 0, walkTo = gw(ga) + gw(gb);
            opts.push(Object.assign({ id: "taxi", kind: "taxi", how: walkTo ? E.roadTaxiHow(gw(ga), gw(gb)) : "Taxi or car", min: Math.max(r.min, said) + walkTo, km: r.km, steps: walkTo ? [(ga ? "Walk about " + gw(ga) + " min to the nearest road a car can reach" : "") + (ga && gb ? "; " : "") + (gb ? "the taxi stops about " + gw(gb) + " min walk away" : "")] : [], source: said > r.min ? "guide" : (pinned && pinned.road) || r.routed ? "roads" : "estimate" }, walkTo ? { roadWalk: walkTo } : {}));
          }
        }
        // Nothing else reaches it (two stops far from any road, farther apart than a walk): the walk is offered, on its time.
        if (!opts.length) opts.push(walkOpt());
        // Never a way far slower than the road (Round 1, Nov 20: a ferry to another island offered for a ride across the
        // city, a coach with 6 changes taking 13 h): over twice the taxi's time and 20 min more, it isn't offered, unless it is
        // the traveler's own choice.
        const taxiO = opts.find(o => o.kind === "taxi");
        if (taxiO) for (let k = opts.length - 1; k >= 0; k--) { const o = opts[k]; if (o.kind === "taxi" || o.kind === "walk") continue;
          const mine = wantRaw != null && (String(o.id) === String(wantRaw) || (o.ans && String(o.ans.id) === String(wantRaw)) || o.kind === wantRaw);
          // A way the start place's own note names (a port's sea bus) stays: the traveler picks it knowing what it is.
          if (!mine && !o.said && o.min > 2 * taxiO.min + 20 && o.min > onFoot) opts.splice(k, 1); }
      }
      // Time for the ship, a train or a plane, in one place for every way: a ride of half an hour or more to it gets 30%
      // more, at least 15 minutes (a late train, traffic, a slow boat queue).
      // A timetabled train or bus of half an hour or more with a change gets a spare one: a missed change waits for the next,
      // so the time kept is at least one interval (its own, else E.SPARE_RUN) (Round 2: a change 2 min before back-by).
      if (b.backToShip || b.deadline) for (const o of opts) { if (o.kind === "walk") continue;
        if (o.min < 30) continue;
        const spare = o.ans && o.kind !== "ferry" && changesOf(o.ans) >= 1 ? Math.max(15, +o.ans.every || E.SPARE_RUN) : 0;
        o.slack = Math.max(15, Math.round(o.min * 0.3 / 5) * 5, spare); o.min += o.slack; }
      // The way taken: the traveler's own choice when it is offered; else a walk when it is short enough; else the
      // quickest public way unless a taxi saves a great deal; else the taxi.
      const byKind = k => opts.find(o => o.kind === k);
      const pubs = opts.filter(o => o.kind !== "walk" && o.kind !== "taxi").sort((x, y) => x.min - y.min || x.kind.localeCompare(y.kind));
      const ansPick = wantRaw != null ? opts.find(o => o.ans && String(o.ans.id) === String(wantRaw)) : null;
      let pick = ansPick || (want === "transit" ? pubs.find(o => o.kind !== "ferry") : want != null ? byKind(want) : null), lost = null;
      const yours = !!pick && !nearOnly; // the way the traveler chose for this very ride
      if (want != null && !pick && !nearOnly) lost = want;
      // On the way to a ship, train or plane the app takes a line on its own only when a timetable answers for it, or it is a
      // metro or tram (they run every few minutes); a train or bus known only from the map stays a choice, said (Nov 20
      // review: the ride back to the ship was planned on a long-distance train no timetable confirmed).
      const auto = ((b.backToShip || b.deadline) ? pubs.filter(o => !o.mapped || o.kind === "metro" || o.kind === "tram") : pubs).filter(o => !o.said);
      if (!pick) { const w = byKind("walk"), t = byKind("taxi");
        // With luggage (to the hotel on arrival, to the station, airport or ship from it) a walk is taken only when it is 10
        // minutes or less (Nov 20 review: 29 minutes on foot with suitcases).
        // A bus or metro slower than walking the same way is never taken on its own: it stays a choice, and the taxi (or,
        // with none, the walk) is the way (odd-trips stress test, Nov 22: "walks little" got a 28 min bus for a 16 min walk).
        const quick = auto.filter(o => !w || o.min < w.min);
        pick = w && dw <= lim && !(b.bags && w.min > E.BAGS_WALK) ? w : quick.length && (!t || E.publicWins(quick[0].min, t.min)) ? quick[0] : t || quick[0] || (w && !(b.bags && w.min > E.BAGS_WALK) ? w : null) || auto[0] || pubs[0] || w || opts[0]; }
      // A build-time guide judgment for this way (E.judgedWay, set by the app from its judged data; absent in Node) picks
      // among the ways found, never a new one: only one the app may take on its own here (on the way to a ship, train or
      // plane, from the same list as above), a boat only on a timetable, and never more than E.JUDGED_EXTRA min slower
      // than the way it replaces, and never slower than walking. The traveler's own choice always wins.
      let judged = null;
      if (want == null && !ansPick && pick && typeof E.judgedWay === "function") { const j = E.judgedWay(a, b);
        if (j && j.way && j.way !== "walk") { const c = j.way === "taxi" ? byKind("taxi") : auto.find(o => o.kind === j.way && (o.kind !== "ferry" || o.ans));
          const wk = byKind("walk"); // never a ride slower than walking the same way (the Nov 22 rule above, as quick)
          if (c && (c === pick || ((!wk || c.min < wk.min) && c.min <= pick.min + E.JUDGED_EXTRA))) { pick = c; judged = j; } } }
      // A way the guide names that the data doesn't have: said plainly, never planned as if it were known.
      const missing = d > 5 && note ? E.noteKinds(note).filter(k => !opts.some(o => o.kind === k || (k === "train" && (o.kind === "metro" || o.kind === "tram")))) : [];
      // Where each way's time comes from (Nov 19 review: an estimate must never read as a timetable): the timetable, a line
      // on the map (no timetable), the map's roads, the guide's words, or an estimate from the distance.
      for (const o of opts) if (!o.source) o.source = o.ans ? "timetable" : o.mapped ? "map" : "estimate";
      const notes = [];
      if (judged && judged.why) notes.push("Your guide's pick: " + String(judged.why).trim());
      if (note && d > 5) notes.push(E.unconfirmedNote(note) ? "An earlier AI guide said (not confirmed, not a timetable): " + note.trim().replace(/^\s*not confirmed:?\s*/i, "").replace(/\s+/g, " ") : "The guide says: " + note.trim().replace(/\s+/g, " "));
      // The guide's own words so far, kept apart on the ride (guideNote): the page says them once a day, as the ride out and
      // the ride back carry the same ones; every sentence after them is about this ride itself, said on it every time (E188).
      const guideN = notes.length;
      if (offMap) notes.push("The guide gives about " + offMap.said + " min for this ride, but the map puts the place only " + Math.round(offMap.km) + " km away (about " + offMap.road + " min by road), so the guide may mean another spot: check where you are going." + (offMap.kept ? " The guide's longer time is kept today, a day with a time to be back." : ""));
      if (missing.length) notes.push("The guide names " + missing.map(k => k === "ferry" ? "a ferry" : "a " + k).join(" and ") + ", but no timetable for it is known here, so this ride is planned " + (pick.kind === "taxi" ? "by taxi" : "as " + pick.how) + ": check at the " + (missing.includes("ferry") && missing.length === 1 ? "pier" : "station") + " or with your hotel.");
      // The ride back to a ship, train or plane on a time no timetable confirms: said, with the extra time already in it.
      if ((b.backToShip || b.deadline) && pick.kind !== "walk" && pick.source !== "timetable" && pick.min >= 30)
        notes.push("No timetable or live traffic confirms this ride's time: it is an estimate with " + (pick.slack || 0) + " min extra for the " + (b.backToShip ? "ship" : "connection") + ". Leave by the time shown, never later.");
      // A way that takes over three times the quickest and at least 2 h more is no real choice (outside sweep, Nov 22: a metro
      // "25 h 27 min" and a bus "26 h 1 min", next day's departures, offered beside a 1 h taxi): not offered, unless chosen.
      const best = Math.min(...opts.map(o => o.min)), real = o => o === pick || !(o.min > best * 3 && o.min - best >= 120);
      const options = opts.filter(real).map(o => Object.assign({ id: o.id, kind: o.kind, mode: E.modeOfKind(o.kind), how: o.how, min: o.min, steps: o.steps || [], source: o.source },
        o.ans ? { ans: o.ans } : {}, o.parts ? { parts: o.parts, cross: o.cross } : {}, o.slack ? { slack: o.slack } : {}, o.transitMode ? { transitMode: o.transitMode } : {}, o.isle ? { isle: o.isle } : {}));
      const leg = Object.assign({ mode: E.modeOfKind(pick.kind), kind: pick.kind, how: pick.how, km: pick.km || d, min: pick.min, steps: pick.steps || [], choice: pick.id, options },
        pick.kind !== "walk" && pick.kind !== "taxi" && pick.kind !== "ferry" ? { transitMode: pick.transitMode || (pick.ans && pick.ans.mode) || pick.kind } : {},
        pick.kind === "ferry" ? { cross: pick.cross, pier: pick.pier || E.PIER_MIN, timetable: pick.source === "timetable" } : {}, pick.isle ? { isle: pick.isle } : {}, { source: pick.source },
        pick.parts ? { parts: pick.parts } : {}, pick.first ? { first: pick.first } : {}, pick.ans ? { ans: pick.ans } : {}, pick.leaveTimes && pick.leaveTimes.length ? { leaveTimes: pick.leaveTimes } : {}, pick.slack ? { slack: pick.slack } : {}, pinned ? { pinned: true } : {},
        notes.length ? { note: notes.join(" ") } : {}, guideN ? { guideNote: notes.slice(0, guideN).join(" ") } : {}, lost ? { lost } : {}, yours ? { mine: true } : {});
      if (options.length < 2) delete leg.options;
      return leg;
    }
    const min = (a, b) => (a && b ? estimate(a, b).min : 0);
    // The same calculator without the traveler's ride choices: the day's order is decided with it, so a ride choice changes
    // the clock, never which place comes first (Nov 18: picking the train made the day run another way round and the
    // choice was refused; Nov 19, Richard's Jul 2: picking the train home sent the day back and forth across a town).
    let plain = null;
    const plainTr = () => { if (!Object.keys(modes).length) return null; if (!plain) plain = E.makeTravel(prefs, null, legs, lines, answers, piers, routes); return plain; };
    const orderMin = (a, b) => { const p = plainTr(); return p ? p.min(a, b) : min(a, b); };
    return { estimate, min, orderMin, plainTr, road: d => Object.assign({ mode: "ride", kind: "taxi", how: "Taxi or car" }, road(d)), saidMin, chosen: (a, b) => modeOf(a, b) != null };
  };
  // The ride as the plan lists it: every fact the screens need, from the one ride record. A walk is just "Walk", except
  // the walk to or from a ferry, which says so ("Walk to the ferry at ..."): the traveler sees where the boat leaves.
  // A timetabled ride is taken only when it runs near the time it is needed. The departures known are a sample: the
  // trips found by five searches of the day (from about 6:00, every three hours to 18:00, on the trip's date or the same kind of
  // day), so they are read for the kind of ride as a whole (every train answer between the two places), not one line.
  //  - On the way to a ship, train or plane (deadline): only a known departure within E.DEP_GAP minutes (or two of the
  //    line's intervals) of leaving; else another way (Round 2 re-check 5: a train back whose only known departure was
  //    3 hours after the planned one). Never rest the way back on a departure that isn't known.
  //  - Otherwise, dropped only on strong evidence: nothing near the time, and nothing known from the first search's
  //    hour until two hours past it or until two hours before it is needed (re-check 3: a rest-day bus whose first
  //    departure was 5:18 pm). A sample never proves there is no later departure, so that alone never drops a ride.
  E.DEP_GAP = 60; E.DEP_FROM = 6 * 60;
  const leaveTimesOf = leg => { const a = leg && leg.ans; if (Array.isArray(leg && leg.leaveTimes) && leg.leaveTimes.length) return leg.leaveTimes;
    return a && Array.isArray(a.deps) ? a.deps.map(d => d && +d.t - ((a.access && a.access.min) || 0)).filter(isFinite).sort((x, y) => x - y) : []; };
  E.runsAt = (leg, at, deadline) => { const a = leg && leg.ans; if (!a || !Array.isArray(a.deps) || !a.deps.length || !E.fin(at)) return true;
    const ts = leaveTimesOf(leg), nx = ts.find(t => t >= at);
    if (nx != null && nx - at <= Math.max(E.DEP_GAP, 2 * (+a.every || 0))) return true;
    if (deadline) return false;
    if (nx == null) return true;
    const S = E.DEP_FROM, emptyFromS = !ts.some(t => t >= S && t < at);
    return !(nx - Math.max(at, S) >= 120 || (emptyFromS && at - S >= 120)); };
  // A boat on a day with a time to be back (a ship, a train or a plane) is the way back itself: nothing else crosses the
  // water. It is planned only on a sailing a timetable confirms for the day (Nov 21 outside review, ship safety: a boat known
  // only from the guide's words or the distance, with an hour allowed at the pier, was planned as the way back to the ship
  // and the final check let it through). Confirmed: a timetable answer with real departures, running in the trip's month
  // (a summer line in November is no line), with one near the time it is needed (E.runsAt's rule for the way back).
  // Returns null when it is confirmed, else why not, in words for the traveler.
  // A boat whose answer has no sailing times at all (no timetable, or one that gives none for the day): nothing says it
  // doesn't sail, nothing says when it does (R-06, E65). A month it doesn't run, or real times with none near, are facts.
  E.boatNoTimes = (leg, date) => { const a = leg && leg.ans; if (!a) return true;
    const m = Array.isArray(a.months) && a.months.length && date ? new Date(Date.parse(String(date) + "T12:00:00Z")).getUTCMonth() + 1 : 0;
    return !(m && !a.months.includes(m)) && (leg.source !== "timetable" || !leaveTimesOf(leg).length); };
  E.boatUnsure = (leg, at, date) => { const a = leg && leg.ans;
    if (!a || leg.source !== "timetable") return "no sailing times are known for this boat";
    const m = Array.isArray(a.months) && a.months.length && date ? new Date(Date.parse(String(date) + "T12:00:00Z")).getUTCMonth() + 1 : 0;
    if (m && !a.months.includes(m)) return "this boat doesn't run in " + ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][m - 1];
    if (!leaveTimesOf(leg).length) return "the timetable found gives no sailing times for this day";
    if (!E.runsAt(leg, at, true)) { const nx = E.nextDepAfter(leg, at); return nx == null ? "the timetable shows no sailing after " + E.clock(at) : "the timetable shows no sailing near " + E.clock(at) + " (the next is about " + E.clock(nx) + ")"; }
    return null; };
  // A hole in the times found for a line that otherwise runs often: missing data, not missing trains (Nov 22, Richard's
  // ship day: a local line that runs about every half hour all afternoon showed nothing between 3:20 and 4:35 pm, said as
  // "no departure"). { from, to, every } when the departures around `at` are much farther apart than the line's usual
  // gap (its stated interval, else the middle of its known gaps), on a line that runs at least every 40 minutes.
  E.depGap = (leg, at) => { const ts = leaveTimesOf(leg); if (ts.length < 4 || !E.fin(at)) return null;
    const pv = ts.filter(t => t <= at).pop(), nx = ts.find(t => t >= at); if (pv == null || nx == null) return null;
    const gaps = ts.slice(1).map((t, k) => t - ts[k]).filter(g => g > 0).sort((x, y) => x - y), a = leg.ans || {};
    const every = +a.every > 0 ? +a.every : gaps.length ? gaps[Math.floor(gaps.length / 2)] : null;
    return every && every <= 40 && nx - pv >= Math.max(2.5 * every, every + 45) ? { from: pv, to: nx, every: Math.round(every / 5) * 5 || every } : null; };
  // R-49 (Dec 7, real timetables for Richard's trip days, run 47901801742): on the way back to a ship, train or plane a
  // timetabled ride is timed by a real departure, not by an average wait. The helper's time for a line is its typical ride
  // plus half its interval (at most 15 min) plus 3, so a train that runs every 30 min read 18 min slower than it is, then
  // got the ship's extra on top, and lost to a taxi it beats (a ruins-to-pier train: 1 h 44 shown against a real 53-59 min;
  // a port's city train 94 against 78-86; an airport train 45 against 35). Here the latest known departure is found whose whole
  // trip (from the walk to the stop to arriving, as the timetable search gave it) plus the ride's extra time still arrives
  // by the time to be back, leaving no earlier than `from`. Only a departure the timetable lists is used, so a missing one
  // is only a missed chance, never a train that isn't there. Returns { leave, dep, ride } or null.
  // R-54: latest, when given, is the latest time the traveler may leave for it. A timetable that came with the app and
  // that no live answer has confirmed (E.packOnly: the ride's answer is marked pack) is fitted with the leave time the
  // ride would have with no shipped timetable at all, so it can name an earlier train and never a later leave-by.
  E.packOnly = o => !!(o && o.ans && o.ans.pack);
  E.depFit = (o, from, endBy, latest) => { const a = o && o.ans; if (!a || !E.fin(from) || !E.fin(endBy)) return null;
    const list = Array.isArray(a.kindDeps) && a.kindDeps.length ? a.kindDeps : Array.isArray(a.deps) ? a.deps : [];
    let best = null;
    for (const d of list) { if (!d || !E.fin(d.t) || !E.fin(d.dur) || +d.dur <= 0) continue;
      const lead = E.fin(d.lead) ? +d.lead : E.fin(d.a) ? +d.a : (a.access && +a.access.min) || 0, leave = +d.t - lead;
      const slack = Math.max(+o.slack || 0, 15, Math.round(+d.dur * 0.3 / 5) * 5); // the ship rule's spare (30%, at least 15 min), always
        if (leave < from || leave + +d.dur + slack > endBy || (E.fin(latest) && leave > latest)) continue;
      if (!best || leave > best.leave) best = { leave, dep: +d.t, ride: +d.dur }; }
    return best; };
  E.lastLeave = leg => { const ts = leaveTimesOf(leg); return ts.length ? ts[ts.length - 1] : null; };
  E.nextLeave = (leg, at) => { const nx = leaveTimesOf(leg).find(t => t >= at); return nx == null ? null : nx; };
  E.nextDepAfter = (leg, at) => { const a = leg && leg.ans, nx = leaveTimesOf(leg).find(t => t >= at); return nx == null ? null : nx + ((a && a.access && a.access.min) || 0); };
  // R-48: why a timetabled ride isn't planned at the time it is needed, in one short sentence (at most 20 words) the
  // traveler can act on. True in every case (a gap in the times found, hours the search couldn't read, times that stop
  // earlier in the day, or a timetable with nothing near): no departure is confirmed near that time. A next departure
  // is named only when the timetable shows one (nx). Never the search's own state ("found so far", "aren't known yet").
  const LINE_WORD = { train: "train", metro: "metro", tram: "tram", bus: "bus", ferry: "boat", funicular: "funicular" };
  E.noConfirmWhy = (leg, at, taxi, nx) => { const w = LINE_WORD[leg && leg.kind] || "departure", near = "no " + w + " is confirmed near " + E.clock(at);
    return taxi ? "Planned by taxi: " + near + (nx != null ? " (the next one known leaves about " + E.clock(nx) + ")" : "") + "."
      : near[0].toUpperCase() + near.slice(1) + ": check at the station before you go."; };
  // R-55: why the taxi, when a timetabled way has departures that arrive in time, all of them before the day's stops
  // end. One sentence, with the real departure it names (the last one listed that lands with the spare).
  // (checked: the day a timetable that came with the app was checked, in the page's words, for a departure read from one)
  E.backMissWhy = (m, checked) => "Planned by taxi: today's stops end too late for the last " + (LINE_WORD[m && m.kind] || "departure") + " known to arrive in time (" + E.clock(m.dep) + (checked ? ", timetable checked " + checked : "") + ").";
  // R-48: a taxi that can't reach the door is named as a taxi first, with the walk where it really is (Dec 7, Richard's
  // ship day: "Walk to the road, then taxi" on the ride back to the ship read as walking back).
  E.roadTaxiHow = (wa, wb) => wa && wb ? "Taxi, with a walk of about " + wa + " min to the road and " + wb + " min at the end"
    : wa ? "Taxi, after a " + wa + "-min walk to the road" : "Taxi, then a " + wb + "-min walk";
  // The "no timetable confirms" sentence of a ride: taken off when a timetabled way replaces the estimate (R-49).
  E.noTimeNote = /\s*No timetable or live traffic confirms this ride's time:[^]*?never later\./;
  E.legAs = (leg, o, why) => { const out = Object.assign({}, leg, { mode: E.modeOfKind(o.kind), kind: o.kind, how: o.how, min: o.min, steps: o.steps || [], choice: o.id, source: o.source },
      why ? { note: (leg.note ? leg.note + " " : "") + why, swapWhy: why } : {});
    ["ans", "leaveTimes", "transitMode", "parts", "first", "pinned", "slack", "cross", "timetable", "isle"].forEach(k => delete out[k]); if (o.slack) out.slack = o.slack; if (o.ans) out.ans = o.ans; return out; };
  // The ride as the timeline shows it: only the facts the leg has, in one fixed order (built in place; planning time, Nov 23).
  E.rideItem = (leg, extra) => { const o = { t: "ride", mode: leg.mode, kind: leg.kind || (leg.mode === "walk" ? "walk" : "taxi"), min: leg.min, km: Math.round((leg.km || 0) * 100) / 100 };
    if (leg.how && (leg.mode !== "walk" || leg.pierName)) o.how = leg.how; if (leg.options) o.options = leg.options; if (leg.transitMode) o.transitMode = leg.transitMode;
    if (leg.choice) o.choice = leg.choice; if (leg.steps && leg.steps.length) o.steps = leg.steps; if (leg.ans) o.ans = leg.ans; if (leg.note) o.note = leg.note;
    if (leg.guideNote) o.guideNote = leg.guideNote; if (leg.lost) o.lost = leg.lost; if (leg.noConfirm) o.noConfirm = leg.noConfirm; if (leg.backMiss) o.backMiss = leg.backMiss; if (leg.source) o.source = leg.source; if (leg.guess) o.guess = true; if (leg.slack) o.slack = leg.slack; if (leg.pierName) o.pierName = leg.pierName;
    if (leg.isle) o.isle = leg.isle; if (leg.unsure) o.unsure = leg.unsure; if (leg.mine) o.mine = true; if (leg.ownBoat) o.ownBoat = leg.ownBoat; if (leg.kind === "ferry" && leg.pier) o.pier = leg.pier;
    return extra ? Object.assign(o, extra) : o; };
})(KEngine);
