// Beta 2 engine, the whole trip: bucket in, plans out. Days are built hearted (locked) days first, then in date order,
// sharing one ledger, so a sight or a place to eat is used once in the whole trip. Each day: window (step 4), picks
// (step 5: the traveler's wishes, else the best area around the day's best free sight), fit (step 6), timeline
// (step 7), final guard (step 8: a day that breaks a safety rule becomes a safe day, never a broken plan), and the
// explanations (step 9). Pure: the same bucket always gives the same plans.
(function (E) {
  const AREA_KM = 2.5;
  const lunchWanted = win => E.lunchWanted(win);
  // The best area around the day's best free sight, up to about three quarters of the free time (fit trims, fill adds).
  // On a day with a time to be back, the app never picks on its own a place across the water (a boat is the way back,
  // and is taken only by the traveler's choice), nor one the map's water check hasn't answered for yet (Nov 21 outside
  // check: an island off the old town was picked and planned by taxi before the check came back).
  const wetOrUnknown = s => !!(s.acrossWater || s.waterPending || E.byBoat(s.travelNote) || E.waterOnly(s));
  // The words for sights the map is still being asked about (waterPending), on a day with a time to be back (E112).
  const waterWaitWords = names => (names && names.length ? E.listWords(names, "and") + (names.length > 1 ? " aren't" : " isn't") + " planned yet" : "No sight is planned here yet")
    + ": the map is still being asked which sights here need a boat, and on a day with a time to be back none is picked until it answers. This plan fills in by itself.";
  function autoPicks(pool, win, ctx) {
    // (ctx.seed: picks of the traveler's moved to this day off the day they were picked for; the day is built around them,
    // E138, planDay)
    const seed = ctx.seed || [], seedIds = new Set(seed.map(s => String(s.id)));
    const free = pool.filter(s => !seedIds.has(String(s.id)) && !s.far && !s.quick && ctx.mayAdd(s.id) && !(win.hard && wetOrUnknown(s)));
    if (!free.length) return seed.slice();
    // A skipped lunch gives its time to sightseeing.
    const lunch = lunchWanted(win) && !(ctx.mealPrefs && ctx.mealPrefs.Lunch && ctx.mealPrefs.Lunch.skip);
    // R-56, the door rule (Dec 18): on a short day of a stay (an arrival evening, a leaving morning) the app's own sights
    // are each worth their walk. The first is the best one whose way there and back, walked, takes no longer than its
    // visit and that fits the day on its own; each other one adds a way, walked, of at most half its visit, and the day
    // still fits with it and the ones before it (else a museum reached after its last entry behind the first sight was
    // picked, given up by the fit, and an arrival afternoon kept one stop and three hours free while a church and a square
    // at its door were planned on no day: odd trips, Dec 18). When none is worth its walk, the day is picked as any other. Before, a short day took the best sight of its area however far,
    // and then every sight within 2.5 km of it while time allowed, in any direction: the example trip's arrival evening in
    // a capital rode 75 minutes of metro between a square in the north, a chapel in the west and a cafe by the hotel.
    const from = win.head[win.head.length - 1], to = win.tail.length ? win.tail[0] : from;
    const door = !!(ctx.short && from && E.fin(from.lat) && to && E.fin(to.lat));
    const fits = seq => { const r = E.walkDay(E.bestOrder(seq, from, win.tail.length ? win.tail[0] : null, ctx.tr.min), win, ctx.tr.estimate, ctx.siteDay); return !r.over && !r.late; };
    const worthWalk = s => E.walkedMin(E.hav(from, s) + E.hav(s, to)) <= (s.minutes || 30) && fits(seed.concat([s]));
    // R-59: the day's first sight is one it can see (Dec 22, odd trips: an afternoon tried the island fortress, the best
    // sight left, reached it 25 min after its last entry and planned nothing else, the cathedral of its own area among
    // the sights left; an arrival afternoon tried the ancient city, which needs about 4 h with its rides where 3 h 30 min
    // were left, and planned nothing while a basilica and a temple fit): the best of the eight best free sights that fits
    // the day on its own, else the best as before (the fit then says why it didn't fit). On a day of a stay, a day started
    // from a sight other than the best is built around it: it goes first, and each other sight joins only while the day
    // still fits with it and the ones before, none after the first kept an hour at its door (R-52), so the fit never gives
    // up the sight the day was started from. (Else a morning started from a cemetery that opens at 8, took a square before
    // it, and the fit gave the cemetery up for the wait; a later day planned it, and the first day's plan then depended on
    // whether the later day was the traveler's own: R-21, the take-over check, Dec 22.)
    const keeps = seq => { const r = E.walkDay(E.bestOrder(seq, from, win.tail.length ? win.tail[0] : null, ctx.tr.min), win, ctx.tr.estimate, ctx.siteDay);
      return !r.over && !r.late && !r.items.some((x, k) => x.t === "stop" && (x.wait || 0) >= E.IDLE_MAX && r.items.slice(0, k).some(y => y.t === "stop")); };
    // E138: a day given picks of the traveler's moved off the day they were picked for is built around them, as a day
    // started from a sight other than the best: they go first, and each sight of the app's joins only while the day still
    // fits with them and the ones before (keeps), so the app's sights never make a moved pick late or the day over.
    const atDoor = door ? free.find(worthWalk) : null, best = atDoor ? null : free.slice(0, 8).find(s => fits(seed.concat([s]))), anchor = atDoor || best || free[0];
    const held = (!atDoor && !!best && best !== free[0] && !ctx.single) || (!atDoor && seed.length > 0), budget = (win.endBy - (win.sightFrom || win.start) - (lunch ? E.MEALS[0].len : 0)) * 0.75;
    // The last full day of a stay plans the must-see sights no day before it planned, wherever they are in the place (R-56):
    // its own part of town and what the days before it left over are all it may take, and no later day of the stay can
    // plan them. Its must-sees come before its lesser sights, a must-see beyond the 2.5 km around the day's first sight too, and
    // counts the ride to it and back from the nearest sight picked so far in the day's time, so the day keeps its free
    // quarter. (Dec 25, odd trips: on 300 trips, 50 must-sees were planned on no day while a day of the stay said they
    // would fit: a palace at the edge of town, or a fortress on an island, started the day, and the old centre 4 to 6 km
    // off, its cathedral and its great museums with it, was never planned; the day ended hours early. Reaching out on
    // every full day moved main sights a later day plans anyway onto earlier days, a long ride from their first sight; and
    // with any sight that has its own tour, a departure day rode two and a half hours more between four of them.) A short
    // day keeps the door rule above.
    const mustOf = s => !!(s.mustSee || E.has(s, "must-see")), farOf = s => E.hav(anchor, s) > AREA_KM;
    const wide = !!ctx.last && !ctx.single && !ctx.short && !atDoor, reach = s => wide && farOf(s) && mustOf(s);
    const nearOf = w => free.filter(s => !farOf(s) || (w && reach(s))).map(s => ({ s, v: (s.worth || 0) - 20 * E.hav(anchor, s) }))
      .sort((a, b) => (w ? ((b.s === anchor) - (a.s === anchor)) || mustOf(b.s) - mustOf(a.s) : 0) || b.v - a.v || E.byId(a.s, b.s));
    const out = seed.slice(); let used = seed.reduce((t, s) => t + (s.minutes || 30) + 12, 0);
    // A place seen on one day only: every sight with its own finished guide or a must-see starts in the day, wherever it
    // is in the place; the fit then gives way in order (app additions, shorter visits, lunch on the go, and last a sight).
    if (ctx.single) for (const s of free.filter(s => E.ownStop(s)).sort(E.byId)) { out.push(s); used += (s.minutes || 30) + 12; }
    // (the way a sight adds: the least of setting it between two neighbours of the day's way so far)
    const addsKm = (got, s) => { const r = [from].concat(got, [to]); let k = Infinity; for (let j = 0; j + 1 < r.length; j++) k = Math.min(k, E.hav(r[j], s) + E.hav(s, r[j + 1]) - E.hav(r[j], r[j + 1])); return Math.max(0, k); };
    if ((atDoor || held) && (!seed.length || (atDoor ? fits(out.concat([anchor])) : keeps(out.concat([anchor]))))) { out.push(anchor); used += (anchor.minutes || 30) + 12; }
    const worthOn = (got, s) => atDoor ? E.walkedMin(addsKm(got, s)) <= (s.minutes || 30) / 2 && fits(got.concat([s])) : !held || keeps(got.concat([s]));
    const take = w => { const got = out.slice(); let u = used;
      const rideOf = s => reach(s) ? 2 * Math.min(...[from].concat(got).filter(p => p && E.fin(p.lat)).map(p => ctx.tr.min(p, s))) : 0;
      for (const { s } of nearOf(w)) if (!got.includes(s)) { const cost = (s.minutes || 30) + 12 + rideOf(s); if (got.length && (u + cost > budget || !worthOn(got, s))) continue; got.push(s); u += cost; }
      return got; };
    // (the day picked with every one reached for that fits; then the same with each given up again, the last added first,
    // and last the day picked as it would be with none: the day is planned with the first of them that holds its sights
    // as planned and keeps its free time, planDay)
    const all = take(wide), far = all.filter(s => reach(s) && !seedIds.has(String(s.id)));
    ctx.quarter = budget / 3;
    ctx.fewer = far.length ? far.slice(1).map((_, k) => all.filter(s => !far.slice(far.length - 1 - k).includes(s))).concat([take(false)]) : null;
    return all;
  }
  // How tight a planned day is (R-56, what the stay's last full day reaches for, planDay): a visit shortened, lunch packed,
  // quicker, later or none, a stop given up, a stop late or the day over.
  const cutMin = f => f.kept.reduce((t, s) => t + (s && s.trimmed ? Math.max(0, s.trimmed - (s.minutes || 0)) : 0), 0);
  const packedLunch = f => f.r.items.some(x => x.t === "meal" && x.meal === "Lunch" && x.packed);
  const tightOf = f => !!f.noLunch || packedLunch(f) || f.r.over > 0 || f.r.late > 0 || (f.r.lunchShort || 0) > 0 || (f.r.lunchLate || 0) > 0 || (f.r.visitCut || 0) > 0 || cutMin(f) > 0 || f.dropped.length > 0;
  const tighter = (a, b) => (a.r.over || 0) > (b.r.over || 0) || (a.r.late || 0) > (b.r.late || 0) || (!!a.noLunch && !b.noLunch) || (packedLunch(a) && !packedLunch(b))
    || (a.r.lunchShort || 0) > (b.r.lunchShort || 0) || (a.r.lunchLate || 0) > (b.r.lunchLate || 0) || (a.r.visitCut || 0) > (b.r.visitCut || 0) || cutMin(a) > cutMin(b) || a.dropped.length > b.dropped.length;
  const dur = m => m >= 60 ? Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : "") : m + " min";
  const point = p => p && E.fin(p.lat) ? { lat: p.lat, lng: p.lng } : {};
  // The plan in the short form the scorer and the screens read (the same shape as the old engine's, for side by side).
  // own: a day of the traveler's own list, where everything the app adds is optional.
  function shortForm(i, win, fit, autoIds, dinner, own) {
    const byId = new Map(fit.seq.map(s => [String(s.id), s])), items = [];
    // Where each item is: a stop or meal of the day, the day's first or last point, or a fixed step at either end.
    const fixedAt = id => win.head.concat(win.tail).find(p => p.fixed && p.id === id);
    const whereIs = x => x.t === "fixed" ? fixedAt(x.id) : x.id != null ? byId.get(String(x.id)) : x.t === "start" ? win.head[0] : x.t === "end" ? win.tail[win.tail.length - 1] : null;
    for (const x of fit.r.items) {
      if (x.t === "ride") {
        const { parts, ...one } = x, ride = Object.assign({}, one);
        if (!x.parts) { items.push(ride); continue; }
        // A boat between piers: the way to the pier and from it are rides of their own, around the boat. The traveler's
        // choice of ways stays on the boat, for the whole ride between the two places.
        const ground = x.parts.filter(g => !g.boat).reduce((t, g) => t + g.min, 0);
        x.parts.forEach(g => { const r = g.boat ? Object.assign(ride, { min: x.min - ground, whole: true }, g.from ? { pierName: g.from } : {})
            : E.rideItem(g);
          if (g.to) r.to = { lat: g.to.lat, lng: g.to.lng }; items.push(r); });
        continue;
      }
      // Each ride knows where it starts and ends (the map draws each one apart, out and back side by side). Two rides in
      // a row (to the pier, then the boat) meet at the pier; the ride with the traveler's choices keeps the whole ride's
      // two ends for that choice.
      const here = point(whereIs(x));
      let k = items.length; while (k > 0 && items[k - 1].t === "ride") k--;
      const a = items[k - 1], run = items.slice(k);
      if (run.length && a && E.fin(a.lat) && E.fin(here.lat)) {
        const A = { lat: a.lat, lng: a.lng };
        run.forEach((r, j) => { r.from = j === 0 ? A : run[j - 1].to; if (!r.to || j === run.length - 1) r.to = j === run.length - 1 ? here : r.to;
          if (r.whole) { r.whole = undefined; delete r.whole; if (run.length > 1) Object.assign(r, { pairFrom: A, pairTo: here }); } });
      }
      const src = x.id != null ? byId.get(String(x.id)) : null;
      // Every stop on a plan is a pick: the traveler's, or the app's starting picks on a day they haven't touched (shown
      // ticked). Nothing is optional (Nov 18, Richard).
      const it = { t: x.t, id: x.t === "meal" ? null : x.id, name: x.name, at: x.at, min: x.min, bonus: false, along: false, meal: x.meal || null, late: x.late || 0 };
      // A visit the fit shortened keeps, for a lock (R-43), its fitted length and the length it had before.
      if (x.t === "stop") { const k = byId.get(String(x.id)); if (k && k.trimmed && E.fin(k.minutes)) { it.fitMin = k.minutes; it.trimmedFrom = k.trimmed; } }
      if (x.wait) it.wait = x.wait; if (x.freeBefore) it.freeBefore = x.freeBefore; if (x.early) it.early = x.early; if (x.chosen) it.chosen = true; if (x.pinned) it.pinned = true; if (x.booked) it.booked = true;
      // A fixed step of the day's start that takes the traveler somewhere (the cable car up from a tender landing): with no
      // stop after it, the free time is spent there and the way back starts there.
      // Every fixed step of the day's start is marked as such (head): leaving the bags in storage, checking in. With no stop
      // after it, the traveler is there when the free time begins, never back at the start before it (Nov 23: free time
      // was shown at the airport before the ride to the hotel, and before the bags were left).
      if (x.t === "fixed" && win.head.some(p => p.fixed && p.id === x.id)) { it.head = true; if (!/bags/i.test(x.name || "")) it.up = true; }
      if (x.packed) it.packed = true; if (x.during != null) it.during = x.during; if (src && src.lunchCut) it.lunchCut = src.lunchCut; // lunch is inside this visit: the visit gave it these minutes
      // What is known about a place to eat travels with it to the screen: found only on the map (no guide or review behind
      // it), and whether its hours that day are known (Nov 22: never say more than the data says).
      if (x.t === "meal" || x.t === "evening") { if (x.fromMap) it.fromMap = true; const fx = (fit.eatFacts || {})[E.eatKey(x.name || "")]; if (fx && (fx.closed || (fx.oh && fx.oh.spans && fx.oh.spans.length))) it.hoursKnown = true;
        // ...and its opening hours that day, shown on its card so the time beside them can be checked on the screen (class rule
        // "no meal while the place is shut", Nov 23).
        if (fx && fx.oh && fx.oh.spans && fx.oh.spans.length && !fx.closed) it.openSpans = fx.oh.spans.map(s => s.slice(0, 2)); }
      Object.assign(it, point(whereIs(x)));
      // What a ride from this place is worked out with (its height, the water it is across, a boat-only note): a re-plan on
      // the day starts where the traveler is, and its first ride must be the one a ride from this place would be (Dec 29,
      // T12: re-planned at a church on an island, the day walked the traveler across the water to the next stop).
      const wi = whereIs(x); if (wi) { const rf = {}; for (const k of E.RIDE_READS.from) if (wi[k] != null && wi[k] !== "") rf[k] = wi[k]; if (Object.keys(rf).length) it.rideFrom = rf; }
      items.push(it);
    }
    // A lunch brought along in the middle of a long visit (lunchFor times the visit in two parts around it): one visit on the
    // plan, lunch inside it (lunchIn: when and how long), and the lunch kept right after it, marked as eaten during it.
    for (let k = 0; k < items.length; k++) { const m = items[k]; if (m.t !== "meal" || m.during == null) continue;
      let a = k - 1; while (a >= 0 && items[a].t === "ride") a--; let b = k + 1; while (b < items.length && items[b].t === "ride") b++;
      const A = items[a], B = items[b];
      if (!A || !B || A.t !== "stop" || B.t !== "stop" || String(A.id) !== String(m.during) || String(B.id) !== String(m.during)) { delete m.during; continue; }
      A.min = B.at + (B.min || 0) - A.at; A.lunchIn = { at: m.at, min: m.min }; if (B.late) A.late = Math.max(A.late || 0, B.late);
      m.during = A.id; items.splice(a + 1, b - a, m); k = a + 1; }
    if (fit.onBoard) { const sp = win.tail[win.tail.length - 1]; items.push({ t: "meal", id: null, name: "Back on board", at: fit.onBoard.at, min: fit.onBoard.min, bonus: false, along: false, meal: "Lunch", late: 0, onBoard: true, lat: sp.lat, lng: sp.lng }); }
    if (dinner) items.push({ t: "evening", id: null, name: dinner.name, at: dinner.at, min: dinner.min, lat: dinner.lat, lng: dinner.lng, bonus: false, along: false, meal: "Dinner", late: 0, booked: !!dinner.booked, chosen: !!dinner.chosen });
    return { i, start: win.start, endBy: win.endBy, end: fit.r.end, over: fit.r.over > 0, straight: !!win.straight,
      head: win.head.map(x => ({ name: x.name, fixed: !!x.fixed, minutes: x.fixed ? x.minutes : 0 })), tail: win.tail.map(x => ({ name: x.name, fixed: !!x.fixed, minutes: x.fixed ? x.minutes : 0 })), items,
      suggest: (fit.suggest || []).slice(), noLunch: fit.noLunch || null, orderExtra: fit.orderExtra || 0 };
  }
  // Step 8: the final guard. Any broken safety rule turns the day into a safe day that says why.
  // (siteDay: the day's facts of its sights, so a stop reached too late is said with the limit it misses: R-61.)
  function guard(plan, win, siteDay) {
    const why = [];
    if (win.hard && plan.end > win.endBy) why.push("would end " + (plan.end - win.endBy) + " min after the time to be back");
    plan.items.forEach(x => { if (x.t === "stop" && x.late) why.push(x.name + " reached " + E.lateSaid(siteDay ? E.lateLimit(siteDay(x.id), x.at, x.min) : null)); if (win.hard && x.t === "stop" && x.at + (x.min || 0) > win.endBy) why.push(x.name + " runs past the time to be back"); });
    // Checked from the plan itself, not the planner's word (Nov 19 review): every ride between two places apart takes time;
    // on a ship, train or plane day no ride is a guess (a place not on the map), and the ride back of half an hour or
    // more carries its extra time.
    plan.items.forEach((x, k) => { if (x.t !== "ride" || x.mode === "lift") return; const a = plan.items[k - 1], b = plan.items[k + 1];
      if (x.from && x.to && E.hasPos(x.from) && E.hasPos(x.to) && E.hav(x.from, x.to) > 0.05 && !(x.min > 0)) why.push("a ride with no time between " + ((a && a.name) || "two places") + " and " + ((b && b.name) || "the next"));
      if (win.hard && x.guess) why.push("a ride to or from a place not on the map, on a day with a time to be back");
      // Where each boat's time comes from, not only how long it is (Nov 21 outside review): on such a day every boat rests
      // on a sailing a timetable confirms, or is the traveler's own choice of boat, said, with the hour at the pier for the
      // boat back (Richard, Nov 21).
      if (win.hard && x.kind === "ferry" && (x.noRun || x.unsure || (x.source !== "timetable" && !(x.ownBoat && (x.isle !== "back" || (x.pier || 0) >= E.PIER_BACK))))) why.push("a boat with no sailing a timetable confirms, on a day with a time to be back");
    });
    // The way back from the day's farthest place carries its extra time, however many stops lie on it (Nov 20 review).
    const end = plan.items[plan.items.length - 1];
    if (win.hard && end && end.t === "end") {
      let far = 0, fd = -1; if (E.hasPos(end)) plan.items.forEach((x, k) => { if ((x.t === "stop" || x.t === "meal") && E.hasPos(x) && E.hav(end, x) > fd) { fd = E.hav(end, x); far = k; } });
      const back = plan.items.slice(far).filter(x => x.t === "ride"), has = back.reduce((a, x) => a + (x.slack || 0), 0), base = back.reduce((a, x) => a + (x.mode === "walk" ? 0 : x.min || 0), 0) - has;
      if (has < E.slackFor(base)) why.push("the way back has no extra time for traffic or delays");
    }
    return why;
  }
  E.guardPlan = (plan, win, siteDay) => guard(plan, win, siteDay);
  function safeDay(i, win, tr, why) {
    const r = E.walkDay([], win, tr.estimate, null);
    return Object.assign(shortForm(i, win, { seq: [], r }, new Set(), null), { safe: true, explain: ["Kept to the safe minimum: " + why.join("; ") + "."] });
  }
  // A sight inside a group (a church on a square) is folded into the group's visit, unless it is worth a stop of its
  // own: a finished guide or audio tour, a must-see, or the traveler's pick. Then it is always its own stop.
  E.ownStop = (s, picked) => !!(s && (s.hasGuide || s.mustSee || E.has(s, "must-see") || (picked && picked.has(String(s.id)))));
  // ONE rule for "has a door and hours" (Nov 20 review: two word lists disagreed, and a fortress named for its harbor or a
  // "Castel" was on neither): read from the sight's tags, which the app sets once per sight. Anything not open-air needs
  // hours; a trip out of town is its own place.
  E.needsHours = s => !!s && !s.far && !E.has(s, "open-air");
  const ACT = /didn't fit|would arrive after|too late to see before|before dark|is closed on|Boats keep their own timetable|^Bring lunch|where you put it|when you locked the day|lunch is back on board|no room for lunch|take a boat back|Not planned on your other days/i, FREE = /^Free time|^Time left for|^Nothing left to plan|^The day is yours/;
  // What is known of each place to eat that day: the day's own facts first, else the hours the place has on the map, read
  // for that date (Nov 23 real-map check: 10 of 140 lunches were planned at places shut at that hour, Sorbillo at 11:45 when
  // it opens at noon, because the map hours never reached the planner). Hours this reader can't fully read stay unknown.
  // Minutes open in both lists of open spans ([[from, to], ...]).
  E.spansAnd = (a, b) => { const out = []; for (const [p, q] of a || []) for (const [x, y] of b || []) { const lo = Math.max(p, x), hi = Math.min(q, y); if (hi > lo) out.push([lo, hi]); } return out.sort((m, n) => m[0] - n[0]); };
  E.eatFactsFor = (d, eats) => {
    const out = Object.assign({}, (d && d.eats) || {}); if (!d || !d.date) return out;
    for (const r of eats || []) {
      if (!r || !r.hours || !r.name) continue; const k = E.eatKey(r.name), f = out[k] || out[r.name.toLowerCase()];
      if (f && f.closed) continue;
      const oh = E.ohSpans(r.hours, d.date); if (!oh) continue;
      // The day's facts and the place's own map hours both hold: a meal is planned only when both say open (Nov 24, the
      // testing thread: a trip's saved facts said Tangs was open from midnight to 4 pm, its map hours say noon to 2 pm, and
      // lunch was planned at 11:50). Class rule R-13: a meal never starts before its place opens, whatever the source.
      const day = f && f.oh && f.oh.spans && f.oh.spans.length ? f.oh.spans : null;
      const spans = day ? E.spansAnd(day, oh.spans) : oh.spans;
      out[k] = Object.assign({}, f || {}, spans.length ? { oh: Object.assign({}, day ? f.oh : oh, { spans }), mapHours: r.hours } : { closed: true, oh: null, mapHours: r.hours });
    }
    return out;
  };
  // A town's real places to eat: listed as a place to eat (not a café for a treat, a bar, a school or an embassy the guide
  // lists elsewhere), named, readable, on the map within 3 km of the town (any distance when the town has no point).
  E.townEats = (t, any) => (t && t.foodDrink || []).filter(x => x && x.kind === "eat" && x.name && !E.genericEat(x.name) && E.mealPlace({ name: x.name, cuisine: x.note || "" })
    && (any ? true : E.fin(x.lat) && E.fin(x.lng) && (!E.fin(t.lat) || E.hav(x, t) <= 3)));
  // A place to eat named only as a kind of place ("Harbor-front tavernas", "Seafood restaurants on the quay") is a tip, never
  // a timed lunch at a real place (Fable review #13; Richard's lunch rule: a real place).
  E.genericEat = n => { const t = String(n || "").trim(); return !t || (/\b(tavernas|restaurants|cafes|cafés|bars|eateries|stalls|kiosks|trattorias|trattorie|osterie|ristoranti|bistros|pubs|food trucks|places to eat|spots|joints|street food|lokantas|tascas|tabernas|ouzeries|izakayas|chiringuitos|snack bars|beach bars|food stalls|food court|hawker)\b/i.test(t) && !/^[A-Z][\w'’.-]*\s*['’]s\b/.test(t) && !/\b(&|and)\b.*\b(bar|cafe|restaurant)\b$/i.test(t)); };
  E.explainKind = t => FREE.test(t) ? "free" : ACT.test(t) ? "act" : "info";
  E.ASSUME_OPEN = 9 * 60; E.ASSUME_CLOSE = 17 * 60; // hours assumed for a sight that needs them when none are known
  // Richard, Nov 20: a sight inside a bigger visit the traveler picked (a house in an excavation site, a chapel in a museum
  // complex, a tower in a castle), or a small open-air sight right beside it (a fountain on its square), is seen on that
  // visit: it adds only a small extra time, never a whole stop of its own with walks to and from it ("a false sense of not
  // enough time in the day"). Folds into a gated visit (one with hours: the time inside covers what is inside), or an
  // open-air sight into any visit; a museum inside an open old town stays a stop of its own (the walk doesn't cover it).
  // picks: the day's picks; groups: E.makeGroups. Returns { picks, folded: holder id -> [{ id, name, extra, beside }] }.
  E.FOLD_NEAR = 0.2; // km: right beside the bigger visit
  E.foldExtra = s => Math.min(20, Math.max(5, Math.round((s.minutes || 30) * 0.25 / 5) * 5));
  // gated(h): the bigger visit has its own opening hours this day (a gate: an excavation town, a castle).
  // walkOk(h, s): a sight on h's story walk may be seen on it this day (its own hours leave the walk's time open); a sight
  // shut then is never "seen on the walk" (Nov 24 review of the one-story-one-stop fix).
  // The time of a visit that other stops stand inside (an area walk, a town): its own time less the time of its sights
  // planned as stops of their own, never under half an hour; a town keeps the walk between them (townWalk), however
  // many they are. Plus what is folded into it (a sight its story stops at keeps its own time inside the walk: at least
  // half an hour around it). ONE rule (R-21, Dec 13): the fold, and the second try after a stop inside it was given up,
  // each had its own sum, so a town planned with fewer of its sights got LESS time for the walk between them (Portsmouth
  // 30 min as the app's picks, 60 as the traveler's own with the same stops). s: the pick (fullMinutes, folded, townCut);
  // own: the stops planned inside it.
  E.walkMinutes = (s, own) => {
    const full = s.fullMinutes || s.minutes || 60, f = s.folded || [];
    const left = !own.length ? full : s.townCut ? Math.min(full, s.townWalk || full) : Math.min(full, Math.max(30, Math.round((full - own.reduce((a, x) => a + (x.minutes || 30), 0)) / 5) * 5));
    const onW = f.filter(x => x.walk).reduce((a, x) => a + (x.own || 0), 0), body = onW ? Math.max(left, Math.ceil((30 + onW) / 5) * 5) : left;
    return body + f.reduce((a, x) => a + (x.extra || 0), 0);
  };
  E.foldPicks = (picks, groups, gated, walkOk) => {
    const ids = new Map(picks.map(s => [String(s.id), s])), into = new Map();
    const onWalk = (h, s) => (s.onWalk || []).map(String).includes(String(h.id)) && (!walkOk || walkOk(h, s));
    const covers = (h, s) => onWalk(h, s) || !!(gated && gated(h)) || (!s.far && !E.needsHours(s)) || (s.minutes || 30) <= 15 || (!h.far && E.needsHours(h) && !E.isOpenArea(h));
    for (const s of picks) {
      let k = String(s.id), seen = new Set([k]), h = null;
      if (s.town != null && ids.has(String(s.town))) h = ids.get(String(s.town));
      else while (groups && groups.groupOf.has(k)) { k = String(groups.groupOf.get(k)); if (seen.has(k)) break; seen.add(k); if (ids.has(k)) { h = ids.get(k); break; } }
      if (h && covers(h, s)) { into.set(String(s.id), { h, beside: false, walk: onWalk(h, s) }); continue; }
      // Beside: only one small thing (a fountain, a statue), never an area or a street (a historic centre is never part of a chapel).
      if (s.far || E.needsHours(s) || E.isAreaKind(s) || E.isOpenArea(s) || /\b(street|road|avenue|boulevard|lane|rua|calle|strasse|straße)\b/i.test(s.name) || !E.fin(s.lat)) continue;
      const near = picks.filter(x => x !== s && !x.far && E.fin(x.lat) && (x.fullMinutes || x.minutes || 30) > (s.minutes || 30) && E.hav(x, s) <= E.FOLD_NEAR)
        .sort((a, b) => E.hav(a, s) - E.hav(b, s) || E.byId(a, b))[0];
      if (near) into.set(String(s.id), { h: near, beside: true }); }
    // Through a chain (a fountain beside a chapel folded into a museum) to the visit that stays a stop.
    const root = id => { let k = id, n = 0; while (into.has(k) && n++ < 20) k = String(into.get(k).h.id); return k; };
    const folded = {};
    for (const [id, f] of into) { const r = root(id); if (r === id) continue; const s = ids.get(id);
      (folded[r] = folded[r] || []).push({ id: s.id, name: s.name, extra: f.walk && r === String(f.h.id) ? 0 : E.foldExtra(s), beside: f.beside && r === String(f.h.id), ...(f.walk && r === String(f.h.id) ? { walk: true, own: s.minutes || 30 } : {}) }); }
    if (!Object.keys(folded).length) return { picks, folded };
    const out0 = picks.filter(s => !(into.has(String(s.id)) && root(String(s.id)) !== String(s.id)));
    const out = out0.map(s => { const f = folded[String(s.id)]; if (!f) return s;
      const gone = new Set(f.map(x => x.name)), walkOf = (s.walkOf || []).filter(n => !gone.has(n));
      // Its own time back, less only what its remaining own stops take (E.walkMinutes). A sight the walk's story stops at
      // (onWalk) keeps its own time inside the walk, as when it was a stop of its own beside the walk (the day's time is
      // the same, told as one visit).
      const t = Object.assign({}, s, { folded: f }); t.minutes = E.walkMinutes(t, out0.filter(x => walkOf.includes(x.name)));
      if (walkOf.length) t.walkOf = walkOf; else { delete t.walkOf; delete t.fullMinutes; delete t.townCut; }
      return t; });
    return { picks: out, folded };
  };
  // A walk's hours with the sights folded into it: open only while every one of them is (spans intersected); shut if
  // any is shut that day; hours assumed if any are assumed. own: the walk's own facts (often none: open-air).
  E.walkHours = (own, members) => { if (!members.length) return own;
    const lists = [own].concat(members).filter(sd => sd && (sd.closed || (sd.oh && sd.oh.spans && sd.oh.spans.length)));
    if (!lists.length) return own; if (lists.some(sd => sd.closed)) return Object.assign({}, own, { closed: true });
    let sp = [[0, 1440 + 360]]; for (const sd of lists) sp = sp.flatMap(([a, b]) => sd.oh.spans.map(([c, d]) => [Math.max(a, c), Math.min(b, d)]).filter(([u, v]) => v > u));
    const last = Math.min(...lists.map(sd => sd.oh.last != null ? sd.oh.last : Infinity));
    return Object.assign({}, own, { closed: !sp.length, oh: { spans: E.mergeSpans(sp), last: E.fin(last) ? last : null }, ...(lists.some(sd => sd.assumed) ? { assumed: true } : {}) }); };
  E.listWords = (xs, joiner) => xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " " + (joiner || "or") + " " + xs[xs.length - 1];
  // Which list a sight came in on (a guide's sights or its trips out) doesn't decide how it's planned; where it is does.
  // A sight more than FAR_KM from the heart of the place's sights (their median point) is a trip out, with its own ride,
  // planned as a day trip or named as one, never mixed into a day in town. Pure: returns new guides.
  E.FAR_KM = 20;
  E.sortFar = guides => {
    const out = {};
    for (const [k, g] of Object.entries(guides)) {
      const pts = (g.sites || []).filter(s => E.fin(s.lat) && E.fin(s.lng));
      if (pts.length < 4) { out[k] = g; continue; }
      const med = a => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; };
      const heart = { lat: med(pts.map(s => s.lat)), lng: med(pts.map(s => s.lng)) };
      const away = (g.sites || []).filter(s => E.fin(s.lat) && E.hav(heart, s) > E.FAR_KM);
      if (!away.length) { out[k] = g; continue; }
      const ids = new Set(away.map(s => String(s.id)));
      out[k] = Object.assign({}, g, { sites: g.sites.filter(s => !ids.has(String(s.id))), farther: (g.farther || []).concat(away.map(s => Object.assign({}, s, { far: true }))) });
    }
    return out;
  };
  // R-25: plans made only to weigh one sight at a time (Choose sights plans its day again for each sight it marks, about
  // 40 times as it opens; the won't-fit box tries each way) work out the same rides, one plan after another. A day
  // planned alone is given one ride calculator to share with the plans before it (bucket.travelKeep, an object the app
  // keeps for them; planTrip hands it on only to a day planned alone), and only while everything the calculator was made
  // from is still the same: the prefs, chosen ways, road times, lines and piers, the very same list of street routes known
  // (the app makes a new list whenever a route comes in), and every ride answer and street route the calculator has read,
  // read again and found the same (as a kept plan is checked, R-33). Anything else gets a calculator of its own. A ride
  // is then the same answer either way: the calculator works only from what it is made from and what it reads, and keeps
  // each ride, frozen, for what it reads of its two places (R-60). The reads go to the plan of the moment's own answers and
  // routes. (Dec 23: Choose sights of a test trip's stay day took 2.6 s to settle on the release check's machine, past its
  // 2.5 s; each of its 39 plans worked out every ride of the day again.)
  // Each reuse reads again everything the calculator has read, so one that has read more than E.SHARED_READS_MAX answers
  // and routes is made again: on a long visit to one place nothing else would end the list, and a check would come to
  // cost more than the rides it saves (that day's 39 checks read 3,179; a review note, Dec 23).
  E.SHARED_READS_MAX = 4000;
  const travelFor = (bucket, prefs) => {
    const make = (p, ans, rts) => E.makeTravel(p, bucket.legModes, bucket.legs, bucket.transit, ans, E.piersOf(bucket), rts), hardPrefs = () => Object.assign({}, prefs, { keepGuideTime: true });
    const keep = bucket.travelKeep;
    if (!keep || typeof keep !== "object" || !(bucket.days || []).some(d => d && d.alone)) return { tr: make(prefs, bucket.answers, bucket.routes), hard: () => make(hardPrefs(), bucket.answers, bucket.routes) };
    const A = typeof bucket.answers === "function" ? bucket.answers : null, R = typeof bucket.routes === "function" ? bucket.routes : null;
    const T = A && typeof A.text === "function" ? A.text : null, textOf = (a, b, r) => T ? T(a, b) : JSON.stringify(r === undefined ? null : r);
    const known = R && typeof R.known === "function" ? R.known() : null;
    const sig = JSON.stringify([prefs, bucket.legModes || null, bucket.legs || null, bucket.transit || null, E.piersOf(bucket)]);
    keep.cur = { A, R };
    const still = () => keep.tr && keep.sig === sig && keep.known === known && keep.hasA === !!A && keep.hasR === !!R
      && keep.asked.length + keep.routesAsked.length <= E.SHARED_READS_MAX
      && keep.asked.every(([a, b, was]) => textOf(a, b, T ? undefined : A(a, b)) === was)
      && keep.routesAsked.every(([a, b, was]) => JSON.stringify(R(a, b) || null) === was);
    if (!still()) {
      const asked = [], routesAsked = [];
      const ans = A ? (a, b) => { const r = keep.cur.A(a, b); asked.push([a, b, textOf(a, b, r)]); return r; } : null;
      const rts = R ? (a, b) => { const r = keep.cur.R(a, b) || null; routesAsked.push([a, b, JSON.stringify(r)]); return r; } : null;
      if (rts && typeof R.known === "function") rts.known = () => keep.cur.R.known();
      Object.assign(keep, { sig, known, hasA: !!A, hasR: !!R, asked, routesAsked, ans, rts, hard: null, made: (keep.made || 0) + 1 });
      keep.tr = make(prefs, ans, rts);
    }
    return { tr: keep.tr, hard: () => keep.hard || (keep.hard = make(hardPrefs(), keep.ans, keep.rts)) };
  };
  E.travelFor = travelFor; // read by tools/beta2/shared-rides-check.cjs
  const planAllRaw = bucket => {
    const prefs = bucket.prefs || {}, style = bucket.style || "mix", travel = travelFor(bucket, prefs), tr = travel.tr, ledger = E.makeLedger();
    // On a day with a time to be back (a ship, a train or a plane), a guide's ride time that may be about another spot than
    // the map's is kept on every ride to or from that place, not only the ride back (R-12; Nov 24 review of the rule: if the
    // guide is right, the day runs up to an hour behind before the ride back).
    const trAll = tr; let trH = null;
    const trHard = () => trH || (trH = travel.hard());
    // R-58: each place out in nature with no hours of its own is seen in daylight that day (E.withDaylight).
    const guides = E.sortFar(bucket.cities || {}), days = (bucket.days || []).map(d => E.withDaylight(d, guides[d.city])), out = new Array(days.length).fill(null);
    // Each day knows where its place's own sights are, so a gate far from all of them is caught (part 3).
    const spots = key => ((guides[key] || {}).sites || []).filter(s => E.fin(s.lat)).map(s => ({ lat: s.lat, lng: s.lng }));
    const wins = days.map(d => (d.noShore || d.type === "sea") ? null : E.dayWindow(Object.assign({}, d, { siteSpots: spots(d.city), placeName: d.city + " " + ((guides[d.city] || {}).name || "") + " " + (d.typed || "") }), tr));
    // A pick closed on its own day moves to another day in the same place when it's open then (never onto or off a
    // day the traveler locked, nor onto a day they made their own: a list they set, or emptied, stays theirs), and the
    // plan says so.
    // R-43 (Nov 28, Richard's Jun 30: he tapped the heart and the app took a church off the day): a day the traveler
    // locked (the heart) is planned from exactly what it showed when locked: its stops in their order (with the sights
    // folded into them) and nothing added. Locking changes no plan, this day's or any other's: the days are still planned
    // in date order, as before the tap, and a sight that moved onto the locked day before the tap still moves there. Its
    // stops are kept for it, so no other day takes them later. Only safety can still take a stop off (closed that date, or
    // the day would run past its time to be back), and the plan says why (dropWhy). A time change unlocks it (the app
    // sends no lock then, and the screen says what changed).
    // A locked day with no stops is locked too: it stays empty (Dec 4 gate: an arrival day locked empty took a chapel
    // when new guide data made it fit).
    const pinOf = d => d && d.locked && Array.isArray(d.locked.picks) ? d.locked : null;
    const pins = days.map(pinOf), pinHas = (k, id) => !!(pins[k] && pins[k].picks.map(String).includes(String(id)));
    const pinned = days.map((d, i) => { const p = pins[i]; if (!p) return d; const order = (p.order || []).map(String);
      // (Its picks keep what they were: the traveler's own stay theirs, the app's stay the app's, so each is fitted as before.)
      // (Lunch keeps its place among the stops, as if the traveler had put it there, unless they did: R-43.)
      const mealAt = p.lunchAt != null && !(d.mealAt && d.mealAt.Lunch != null) ? Object.assign({}, d.mealAt || {}, { Lunch: String(p.lunchAt), lunchFromLock: true }) : d.mealAt;
      return Object.assign({}, d, { only: p.picks.slice(), order: order.length > 1 ? order : null, pinned: true }, mealAt ? { mealAt } : {}); });
    // R-56: a day's area holds sights it can see in its own time: open then (its hours that date, or the hours assumed
    // for a place with a door when none are known), and not shut that day; an open place any time the day has room.
    // Room is the visit and half an hour more to get there and on: with the visit alone, a leaving morning was given
    // a palace it could just see between opening and its bags, planned only a square before it, and the palace was
    // planned on no day of the stay (the example trip on the built page, Dec 17).
    const canSee = (i, s) => { const w = wins[i], from = w.sightFrom || w.start, to = E.fin(w.sightTo) ? w.sightTo : w.endBy, need = (s.minutes || 30) + 30;
      // (a place out in nature only in daylight: R-58)
      const f = (days[i].sites || {})[s.id]; if (!E.fin(from) || !E.fin(to)) return true; if (!E.needsHours(s) && !(f && f.daylight)) return to - from >= need;
      if (f && f.closed) return false;
      const known = !!(f && !f.allDay && f.oh && f.oh.spans && f.oh.spans.length), last = known && E.fin(f.oh.last) ? f.oh.last : null;
      const spans = f && f.allDay ? [[0, 1440]] : known ? f.oh.spans : [[f && f.hours && f.hours.sundayAfternoon ? 13 * 60 : E.ASSUME_OPEN, E.ASSUME_CLOSE]];
      // (entered by its last entry when one is listed, as every stop is: E.hoursFit)
      return spans.some(([a, b]) => Math.min(b, last != null && last <= b ? last + need : b, to) - Math.max(a, from) >= need); };
    // (keptOff: picks a day can't see that stay with another day picked for them, said as moves: one for each day, E147)
    const sel = days.map(d => (d.selected || []).slice()), movedTo = new Map(), keptOff = [];
    const findSite = (city, id) => city && ((city.sites || []).find(s => String(s.id) === String(id)) || (city.farther || []).find(s => String(s.id) === String(id)));
    const openOn = (s, j) => wins[j] && !wins[j].error && E.allowed(s, prefs, (days[j].sites || {})[s.id] || null, wins[j]);
    // E147: a day the traveler picked sights for has room for them all when the visits it can see, each with half an hour
    // to get there and on (as canSee reads a day's room), fit in its time for sights, lunch aside. Only such a day keeps
    // a pick it shares with another day for itself: a day picked fuller than its time gives some of them up anyway, and
    // another day of the stay may plan them. (Dec 25, odd trips: a castle kept for a full day of a stay picked with sixteen
    // sights left the morning before it with nothing planned and four hours free, and two sights on no day.)
    // (gone: the picks another day already planned, once days are being planned; before, none)
    const roomy = new Map(), hasRoom = (j, gone) => { if (!gone && roomy.has(j)) return roomy.get(j); const w = wins[j], c = guides[days[j].city]; let r = false;
      if (w && !w.error && !w.straight && c) { const from = w.sightFrom || w.start, to = E.fin(w.sightTo) ? w.sightTo : w.endBy;
        const need = (days[j].selected || []).filter(id => !(gone && gone(id))).map(id => findSite(c, id)).filter(s => s && openOn(s, j) && canSee(j, s)).reduce((a, s) => a + (s.minutes || 30) + 30, 0);
        r = E.fin(from) && E.fin(to) && need <= to - from - (lunchWanted(w) ? E.MEALS[0].len : 0); }
      if (!gone) roomy.set(j, r); return r; };
    // Why a pick can't be seen on the day it was picked for, as the one real reason (R-18; Dec 22, odd trips: a museum moved
    // off a leaving morning that ends at 6:30 am was said to be "closed on Friday" when it is open from 10 that day, and a
    // park, seen only in daylight (R-58), was said closed before sunrise): closed that date; open only outside the day's
    // time; or, for a place out in nature, daylight only outside it. Said as data (kind) and in words (moveWhy).
    const offWhy = (s, i) => { const f = (days[i].sites || {})[s.id] || null, w = wins[i], sp = f && !f.closed && f.oh && f.oh.spans && f.oh.spans.length ? f.oh.spans : null;
      return sp && w && E.fin(w.start) && E.fin(w.endBy) ? { kind: f.daylight ? "dark" : "hours", spans: sp, time: [w.start, w.endBy] } : { kind: "closed" }; };
    // (A locked day gives up no stop of its own and takes only the ones it showed: R-43.)
    days.forEach((d, i) => { if (!wins[i] || wins[i].error) return; const city = guides[d.city];
      for (const id of (d.selected || []).slice().sort()) { if (pinHas(i, id)) continue; const s = findSite(city, id); if (!s || openOn(s, i)) continue;
        // (picked for another day too, which can see it and has room for its picks: it stays the traveler's there, never
        // moved to a day of the app's, and this day says where it is planned, as of a move: E147)
        const kept = days.findIndex((e, k) => k !== i && e.city === d.city && (!pins[k] || pinHas(k, id)) && (e.selected || []).map(String).includes(String(id)) && openOn(s, k) && canSee(k, s) && hasRoom(k));
        if (kept >= 0) { sel[i] = sel[i].filter(x => String(x) !== String(id)); keptOff.push(Object.assign({ id: String(id), from: i, to: kept, name: s.name }, offWhy(s, i))); continue; }
        const j = days.findIndex((e, k) => k !== i && e.city === d.city && (pins[k] ? pinHas(k, id) : !e.own) && openOn(s, k) && !sel[k].map(String).includes(String(id)));
        if (j < 0) continue; sel[i] = sel[i].filter(x => String(x) !== String(id)); sel[j].push(id); movedTo.set(String(id), Object.assign({ from: i, to: j, name: s.name }, offWhy(s, i))); } });
    // A pick that stands inside an area picked for another day (a temple on a hilltop site) moves to that day: one
    // walk, not two trips. Never onto or off a locked day; the plan says so.
    days.forEach((d, i) => { if (!wins[i] || wins[i].error) return; const city = guides[d.city]; if (!city) return;
      const g = E.makeGroups((city.sites || []).concat((city.farther || []).map(x => Object.assign({}, x, { far: true }))));
      for (const id of sel[i].slice().sort()) { if (pinHas(i, id)) continue; const h = g.groupOf.get(String(id)); if (h == null || sel[i].map(String).includes(String(h))) continue;
        const j = days.findIndex((e, k) => k !== i && e.city === d.city && (!pins[k] || pinHas(k, id)) && sel[k].map(String).includes(String(h)) && wins[k] && !wins[k].error);
        if (j < 0) continue;
        const s = findSite(city, id), hs = findSite(city, h); if (!s || !hs || !openOn(s, j)) continue;
        sel[i] = sel[i].filter(x => String(x) !== String(id)); if (!sel[j].map(String).includes(String(id))) sel[j].push(id);
        movedTo.set(String(id), { from: i, to: j, name: s.name, inside: hs.name, head: String(h) }); } });
    const WEEKDAY = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const dayWord = j => { const t = Date.parse(String(days[j].date || "") + "T12:00:00Z"); return E.fin(t) ? WEEKDAY[new Date(t).getUTCDay()] : "another day"; };
    // (the words of offWhy: "is closed on Friday", "is open only 10:00 am to 8:00 pm on Friday, outside that day's time
    // (5:08 am to 6:30 am)", "is seen in daylight, 7:58 am to 8:39 pm on Friday, outside that day's time (...)")
    const moveWhy = m => { const on = dayWord(m.from), sp = (m.spans || []).map(([a, b]) => E.clock(a) + " to " + E.clock(b)).join(" and "), t = m.time ? " (" + E.clock(m.time[0]) + " to " + E.clock(m.time[1]) + ")" : "";
      return m.kind === "dark" ? "is seen in daylight, " + sp + " on " + on + ", not long enough inside that day's time" + t : m.kind === "hours" ? "is open only " + sp + " on " + on + ", not long enough inside that day's time" + t : "is closed on " + on; };
    const openWord = m => m.kind === "dark" ? "a day with daylight for it" : "one of the days it's open";
    // Days are planned in date order, locked or not (R-43: a lock never changes the order, so it changes no other day).
    const order = days.map((d, i) => i);
    // A sight the traveler picked for a day is kept for that day: no other day adds it on its own.
    const wishDay = new Map();
    for (const i of order) for (const id of sel[i]) if (!wishDay.has(String(id))) wishDay.set(String(id), i);
    // (and every day it was picked for: a sight picked for several days is kept for each of them that can see it, E147, below)
    const wishDays = new Map(); for (const i of order) for (const id of sel[i]) { const k = String(id); if (!wishDays.has(k)) wishDays.set(k, []); if (!wishDays.get(k).includes(i)) wishDays.get(k).push(i); }
    // Step 6a: a stay of several days in one place is split into areas, one per day.
    const areaDay = new Map(), dayTrip = new Map(), dayTripAlso = new Map(), shortDay = new Set(), dayOutSaid = new Map();
    const byCity = new Map();
    days.forEach((d, i) => { const w = wins[i]; if (!w || w.error || w.straight || !guides[d.city]) return; if (!byCity.has(d.city)) byCity.set(d.city, []); byCity.get(d.city).push(i); });
    for (const [key, idx] of [...byCity].sort((a, b) => String(a[0]).localeCompare(String(b[0])))) {
      if (idx.length < 2) continue;
      const city = guides[key], ranked = E.rank((city.sites || []).map((s, k) => Object.assign({}, s, { rank: k })), prefs, style);
      const picked = new Set(idx.flatMap(i => sel[i].map(String)));
      // The place's sights as they stand with nothing picked: the stay's areas and its day out are shared out from these, so
      // they are the same whatever the traveler ticks (R-21: one tick on one day re-plans no other day).
      const groups = E.makeGroups(ranked), sights = ranked.filter(s => !s.far && E.allowed(s, prefs, null, null) && (!groups.groupOf.has(String(s.id)) || E.ownStop(s)));
      const byId = new Map(ranked.map(s => [String(s.id), s]));
      const farRanked = E.rank((city.farther || []).map(s => Object.assign({}, s, { far: true })), prefs, style).filter(s => E.allowed(s, prefs, null, null));
      const allById = new Map(E.rank((city.farther || []).map(s => Object.assign({}, s, { far: true })), prefs, style).concat(ranked).map(s => [String(s.id), s]));
      const stay = idx.map(i => {
        const own = sel[i].filter(id => wishDay.get(String(id)) === i).map(id => allById.get(String(id))).filter(s => s && E.fin(s.lat));
        return { i, free: (E.fin(wins[i].sightTo) ? wins[i].sightTo : wins[i].endBy) - (wins[i].sightFrom || wins[i].start), wishes: own.filter(s => !s.far), picked: own.length };
      });
      const home = wins[idx[0]].head[wins[idx[0]].head.length - 1];
      // The stay's shape, its day out of town and the area of each day in town, is worked out with nothing picked, so it
      // is the same whatever the traveler ticks: a pick changes its own day, and another day only by the sight it takes
      // from it (R-21, Dec 13). The day out used to go to the longest day WITHOUT picks, weighed against the picks of the
      // rest: taking over the app's own list on a long arrival day moved the trade to a short day, where a day out now
      // won, and two other days were planned again (odd trips, a four-day stay in a capital). Nor is it dropped because the
      // traveler picked another trip out of town: it was on the plan they saw when they picked theirs, and its day says so.
      // Never a day trip that is only offered (a classic day trip the sources added, rule R-37): the traveler picks those.
      const outing = E.pickDayTrip(stay.map(x => ({ i: x.i, free: x.free, wishes: [] })), sights, farRanked.filter(s => !s.offerOnly), s => tr.min(home, s), AREA_KM);
      if (outing) {
        outing.ids.forEach(id => areaDay.set(key + "|" + id, outing.day));
        // The app plans it on its day while none of its sights is picked for another day (that day is the trip there then).
        if (!outing.ids.some(id => wishDay.has(id) && wishDay.get(id) !== outing.day)) { dayTrip.set(outing.day, outing.ids);
          const also = idx.find(i => i !== outing.day && sel[i].some(id => { const s = allById.get(String(id)); return s && s.far && wishDay.get(String(id)) === i; }));
          if (also != null) dayTripAlso.set(outing.day, also); }
      }
      const splitDays = stay.filter(x => !outing || x.i !== outing.day), split = E.splitAreas(splitDays, sights, canSee, home);
      // (its short days: the arrival evening, the leaving morning; the door rule in autoPicks)
      if (split.size) E.shortDays(splitDays).forEach(j => shortDay.add(j));
      split.forEach((v, k) => areaDay.set(key + "|" + k, v));
      // A sight with its own tour inside an area goes on the day that area is walked: one walk, not two trips.
      // The area's day is the day it was picked for, or the day its area walk falls on.
      for (const [m, g] of groups.groupOf) { const gd = wishDay.has(String(g)) ? wishDay.get(String(g)) : areaDay.get(key + "|" + g);
        if (gd != null && !wishDay.has(String(m)) && E.ownStop(byId.get(String(m)), picked)) areaDay.set(key + "|" + m, gd); }
    }
    // A locked day's stops are its own (R-43), set only now: the stay's areas above are shared out from the picks as they
    // were before the lock, so locking one day moves no area onto or off another. No other day takes them or its places to eat.
    pins.forEach((p, i) => { if (!p) return; p.picks.forEach(id => ledger.claimSight(id, i, "locked")); Object.values(p.meals || {}).forEach(ns => (ns || []).forEach(n => ledger.claimEat(E.eatKey(n), i, "locked"))); });
    // A sight the traveler picked for a day that is also a place to eat (the same name within 200 m: a chocolate shop a
    // guide lists) is that day's place: no other day eats there or is sent there for dinner (R-16, E115).
    days.forEach((d, i) => { const city = guides[d.city]; if (!city || !wins[i] || wins[i].error || !sel[i].length) return;
      const keys = new Set(sel[i].map(id => findSite(city, id)).filter(s => s && E.fin(s.lat) && E.fin(s.lng)).map(s => E.eatKey(s.name)));
      (city.restaurants || []).forEach(r => { const k = E.eatKey(r.name); if (!keys.has(k) || !E.fin(r.lat) || !E.fin(r.lng)) return;
        if (sel[i].some(id => { const s = findSite(city, id); return s && E.eatKey(s.name) === k && E.fin(s.lat) && E.hav(r, s) <= 0.2; })) ledger.claimEat(k, i, "picked"); }); });
    // Plan one day. again: the day's stops from the first pass, now free to fill from any sight still unused.
    const planDay = (i, again) => {
      const d = pinned[i];
      if (d.noShore || d.type === "sea") return { plan: { i, error: "At sea or staying aboard: no time ashore." } };
      const win = wins[i], tr = win && win.hard ? trHard() : trAll;
      if (win.error) return { plan: Object.assign({ i, error: win.error }, win.askNight ? { askNight: true, depAt: win.depAt } : {}, win.askArrive ? { askArrive: true } : {}, win.askLeaveTime ? { askLeaveTime: true } : {}) };
      const city = guides[d.city];
      if (!city) return { plan: { i, error: "no guide" } };
      const listed = (city.sites || []).map((s, k) => Object.assign({}, s, { rank: k })).concat((city.farther || []).map(s => Object.assign({}, s, { far: true })));
      // A sight that needs hours and has none known for the date is never planned as open at dawn or late (Nov 20 review: a
      // fortress at 7:39 am): it is planned inside 9 to 5 and marked for checking.
      // A sight inside a place whose gates keep hours (a town listed with opening hours is a walled site, like an excavation)
      // keeps those hours when it has none of its own (Fable review #12: a house inside the excavations planned before it opened).
      const townOf = new Map(listed.filter(s => s.town).map(s => [String(s.id), String(s.town)]));
      const ownDay = id => (d.sites || {})[id] || null, gated = sd => !!(sd && (sd.closed || (sd.oh && sd.oh.spans && sd.oh.spans.length)));
      const rawDay = id => { const sd = ownDay(id), t = townOf.get(String(id)); return !gated(sd) && t && gated(ownDay(t)) ? Object.assign({}, sd, ownDay(t), { fromTown: true }) : sd; }, needById = new Map(listed.map(s => [String(s.id), E.needsHours(s)]));
      const hoursKnown = id => { const sd = rawDay(id); return !!(sd && (sd.closed || sd.allDay || (sd.oh && sd.oh.spans && sd.oh.spans.length))); };
      // (A church on a Sunday with no hours of its own is planned for the afternoon, after the morning services.)
      const assumeFor = sd => [[sd && sd.hours && sd.hours.sundayAfternoon ? 13 * 60 : E.ASSUME_OPEN, E.ASSUME_CLOSE]];
      const siteDay = id => { const sd = rawDay(id); return needById.get(String(id)) && !hoursKnown(id) ? Object.assign({}, sd, { oh: { spans: assumeFor(sd), last: null }, assumed: true }) : sd; };
      const ranked = E.rank(listed, prefs, style);
      // A town a day away whose travel guide names places to eat gets a lunch stop in its centre (the plan names the
      // guide's suggestions); it is never a dinner idea.
      // Its places to eat that are on the map are planned by name, where they are (Nov 18, Richard's day on an island: "Lunch in
      // <town>", with no place named); a town whose guide gives none a spot keeps a lunch stop in its centre.
      // Only a real place to eat counts (Nov 22 lunch audit: a guide's listings of universities, language schools and
      // embassies made "Lunch in Tel Aviv" a lunch stop, and a lone tea house "Lunch in Uji"): with none, no made-up "Lunch in
      // <town>" stop; the day takes a place to eat on the map there, or a lunch the traveler brings, said plainly.
      const townLunch = (city.farther || []).filter(t => !t.town && E.townEats(t).length && E.fin(t.lat)).flatMap(t => {
        const real = E.townEats(t);
        // The town's note is how to get there from where the day starts: a town beside it (a few minutes away) gives its
        // places to eat no note, or a ride to one from a far sight would read the near town's "5 minutes by taxi" and lose
        // the far sight's own time (Nov 19: back from a lagoon 1 h 30 min away, timed as a 55 min taxi to lunch by the port).
        const o = win.head[win.head.length - 1], tn = o && E.fin(o.lat) && E.hav(o, t) <= 5 ? "" : t.travelNote || "";
        return real.map(x => ({ name: x.name, lat: x.lat, lng: x.lng, kind: "restaurant", amenity: "restaurant", cuisine: x.note || "", fromMap: !!x.fromMap, inTown: t.id, travelNote: tn, ...(x.hours ? { hours: x.hours } : {}) })); });
      // Opening hours of every place lunch can go to, a nearby town's too (Nov 23 gate: Komokieras in Sitges).
      const dayEats = (city.restaurants || []).concat(townLunch).filter(r => !E.genericEat(r.name)).sort((a, b) => E.eatKey(a.name).localeCompare(E.eatKey(b.name)));
      // (the stay's last full day, not its day out: where a main sight no day before it planned is still planned, autoPicks)
      const fullDays = (byCity.get(d.city) || [i]).filter(j => !shortDay.has(j) && !dayTrip.has(j));
      const ctx = { single: (byCity.get(d.city) || [i]).length === 1, short: shortDay.has(i), last: fullDays.length > 0 && fullDays[fullDays.length - 1] === i, tr, ledger, dayIdx: i, siteDay, eats: dayEats, eatFacts: E.eatFactsFor(d, dayEats), mealPrefs: E.mealInput(d) };
      if (d.pinned && d.locked.meals) { ctx.eatHeld = {}; for (const m of ["Lunch", "Dinner"]) ctx.eatHeld[m] = new Set((d.locked.meals[m] || []).map(n => E.eatKey(n))); }
      // One place is one place (R-16, E115): a sight that is also one of the places to eat (the same name within 200 m: a
      // chocolate shop or a market a guide lists as a sight) is that place to eat while it is a stop, so no other day
      // eats there or is sent there for dinner; and a day adds it on its own only when no other day eats there.
      const eatAt = new Map(); { const byKey = new Map(); dayEats.forEach(r => { if (!E.fin(r.lat) || !E.fin(r.lng)) return; const k = E.eatKey(r.name); if (!byKey.has(k)) byKey.set(k, []); byKey.get(k).push(r); });
        ranked.forEach(s => { const k = E.eatKey(s.name), rs = byKey.get(k); if (rs && E.fin(s.lat) && E.fin(s.lng) && rs.some(r => E.hav(r, s) <= 0.2)) eatAt.set(String(s.id), k); }); }
      // May this day add a sight on its own? Not one used on another day, picked for another day, or in another
      // day's area, unless that day is already planned and left it over. Picked for several days, nor while another of them
      // that can see it in its own time is still to be planned (E147, Dec 25, odd trips: a stay's arrival afternoon had no
      // time for two of the six sights the traveler picked for it and for a later day; the day between them, the app's own,
      // planned the two, and the later day planned nothing, saying of a museum picked for it that it was planned on
      // another day and that none of its picks could be visited in its time).
      const doneDay = j => j == null || j === i || out[j] != null;
      const sightOf = new Map(ranked.map(x => [String(x.id), x]));
      // (a later day's room, less the picks of it the days planned so far took: the ledger holds still while this day is planned)
      const roomAt = new Map(), roomNow = j => { if (!roomAt.has(j)) roomAt.set(j, hasRoom(j, id => { const on = ledger.sightDay(id); return on != null && on !== j; })); return roomAt.get(j); };
      const laterWish = id => { const j0 = wishDay.get(String(id)), x = sightOf.get(String(id)); return (wishDays.get(String(id)) || []).some(j => j !== j0 && !doneDay(j) && (!x || (wins[j] && !wins[j].error && !wins[j].straight && canSee(j, x))) && roomNow(j)); };
      ctx.mayAdd = id => ledger.sightFree(id, i) && (!eatAt.has(String(id)) || ledger.eatFree(eatAt.get(String(id)), i)) && doneDay(wishDay.get(String(id))) && !laterWish(id) && doneDay(areaDay.get(d.city + "|" + id));
      const picked = new Set(sel[i].map(String));
      const groups = E.makeGroups(ranked), folded = s => groups.groupOf.get(String(s.id)) != null && !E.ownStop(s, picked);
      // An area walk whose sights with their own tour are stops of their own: the walk keeps only the time between them
      // (its own time less theirs, never under half an hour), and its time goes to more sights.
      const byIdR = new Map(ranked.map(s => [String(s.id), s]));
      const own = g => (groups.members.get(String(g.id)) || []).map(m => byIdR.get(String(m))).filter(m => m && E.ownStop(m, picked) && E.allowed(m, prefs, siteDay(m.id), win)); // a member shut today is no stop of its own (never "the walk to X, a stop of its own" for a closed X)
      // A sight seen only from the water is never a stop the app adds on a ship, train or plane day (a boat tour is the
      // traveler's own pick); picked, it is reached by boat.
      // An optional stop the traveler said "Skip it" to is never added to this day again (Nov 18: the button did nothing).
      const skipped = new Set((d.skipBonus || []).map(String));
      const pool = ranked.filter(s => E.allowed(s, prefs, siteDay(s.id), win) && !folded(s) && !(win.hard && E.waterOnly(s) && !picked.has(String(s.id))) && !(skipped.has(String(s.id)) && !picked.has(String(s.id))))
        .map(s => { const inTown = s.townWalk ? [...picked].map(id => byIdR.get(id)).filter(m => m && String(m.town) === String(s.id)) : [];
          if (inTown.length && s.townWalk < (s.minutes || 60)) return Object.assign({}, s, { minutes: s.townWalk, walkOf: inTown.map(m => m.name), fullMinutes: s.minutes || 60, townCut: true });
          const o = own(s); if (!o.length) return s; const left = Math.max(30, Math.round(((s.minutes || 60) - o.reduce((a, m) => a + (m.minutes || 30), 0)) / 5) * 5);
          return left < (s.minutes || 60) ? Object.assign({}, s, { minutes: left, walkOf: o.map(m => m.name), fullMinutes: s.minutes || 60 }) : s; });
      const explain = [], wishes = []; let unknownPicks = 0;
      let picks = null, autoIds, aroundMoved = false;
      if (again) {
        picks = again.kept.slice(); autoIds = new Set(again.autoIds); explain.push(...(again.notes || again.explain));
        const extra = again.extra && pool.find(s => String(s.id) === String(again.extra));
        if (extra && !picks.some(k => String(k.id) === String(extra.id))) { picks.push(extra); autoIds.add(String(extra.id)); explain.push("With time to spare, a trip out to " + extra.name + "."); }
        // (a must-see no day of the stay planned, given to this day once every day is planned: R-56, below)
        (again.add || []).forEach(id => { const x = pool.find(s => String(s.id) === String(id)); if (x && !picks.some(k => String(k.id) === String(x.id))) { picks.push(x); autoIds.add(String(x.id)); } });
      }
      else {
        (bucket.placeNotes || []).filter(n => n.day === (d.i != null ? d.i : i)).forEach(n => explain.push(n.note));
        if (win.borderNeed) explain.push("Your train crosses a border: be at the station " + win.borderNeed + " min before it leaves" + (win.borderNeed >= E.BORDER_NEED.passport ? ", for passport and security checks." : ", for ID checks.") + " The plan ends in time for that.");
        if (win.borderUnknown) explain.push("This plan has you at the station " + E.BORDER_NEED.open + " min before your train, enough for ID checks at a border. Where passports and bags are checked (to or from Britain, for one), be there " + E.BORDER_NEED.passport + " min before: leave the last stop earlier.");
        // Before midnight: the evening before, said so (a flight early this morning, Nov 23).
        if (win.liftNoTime) { const L = win.liftNoTime; explain.push("There isn't time to ride the " + L.name.toLowerCase() + " up" + (L.top !== "the top" ? " to " + L.top : "") + " and back down today: up, and the queue down, take about " + L.need + " min, and you are ashore from " + E.clock(win.start) + " to be back by " + E.clock(win.endBy) + ". The plan stays by the landing."); }
        if (win.leaveEarly && win.start < 0) explain.push("Your " + (E.MODES[d.mode] || E.MODES.flight).label.toLowerCase() + " leaves early this morning, so you set out the evening before, at " + E.clock(win.start) + ", to be there by " + E.clock(win.endBy) + ". Plan the evening before to end in time.");
        else if (win.leaveEarly) explain.push("The day starts at " + E.clock(win.start) + ", " + win.leaveEarly + " min before your planned start of " + E.clock(win.plannedStart) + ", to be " + (d.type === "embark" ? "at the cruise terminal" : "there") + " by " + E.clock(win.endBy) + ".");
        for (const [id, m] of [...movedTo].concat(keptOff.map(m => [m.id, m]))) if (m.from === i) explain.push(m.inside ? m.name + " is inside " + m.inside + ", so it's planned with it on " + dayWord(m.to) + "." : m.name + " " + moveWhy(m) + ", so it's planned on " + dayWord(m.to) + ".");
        for (const id of sel[i]) {
          // A pick this place's guide doesn't have (a guide replaced, a saved list from another guide) is never dropped in
          // silence: it is counted, and the day says so (Nov 27, a ship day: "the reasons are above" with no reason above).
          const s = pool.find(x => String(x.id) === String(id)) || ranked.find(x => String(x.id) === String(id)); if (!s) { unknownPicks++; continue; }
          const on = ledger.sightDay(s.id);
          if (on != null && on !== i) { explain.push(s.name + " is planned on another day."); continue; }
          if (!E.allowed(s, prefs, siteDay(s.id), win)) { explain.push(s.name + " " + (E.notAllowedWhy(s, prefs, siteDay(s.id), win) || "can't be visited this day") + "."); continue; }
          // A list that is only the guide's suggestions (the traveler ticked nothing: wantsOnly) is planned first all the
          // same, but its sights are never the traveler's choice: an unconfirmed boat to one is not "planned because you
          // chose it" (first-timer walk, Nov 22: a Château d'If boat nobody picked).
          // A pick the app moved here from the day it was ticked on (closed that day, or inside an area planned here) is still
          // the traveler's sight, but this day is the app's choice: a boat with no sailing times to it on a day with a time
          // to be back is never "planned because you chose it" (nightly Nov 27, a leaving day: an island church moved from a
          // Monday it was closed, reached by an unconfirmed boat; R-06).
          const mv = movedTo.get(String(s.id)), moved = !!(mv && mv.to === i && mv.from !== i);
          wishes.push(Object.assign({}, s, { wish: true }, d.wantsOnly && !d.own ? { guideWish: true } : {}, moved ? { moved: true } : {}));
        }
        // A day the traveler has made their own (they ticked or unticked its sights) is planned from their list only:
        // the app never picks in their place there, and a list they emptied is a free day. Spare time may still take an
        // optional stop (marked optional, never in the way of a pick), unless they cleared the day.
        // Picks that all can't be visited (shut in an evening port call, Nov 23 recheck) are not "nothing picked": the notes
        // above say why for each, and this says what to do.
        if (unknownPicks) explain.push(unknownPicks === 1 ? "One of your picks isn't in this place's sights list any more, so it isn't planned: pick it again from the list." : unknownPicks + " of your picks aren't in this place's sights list any more, so they aren't planned: pick them again from the list.");
        if (d.own) { picks = wishes; if (!wishes.length) explain.push(d.cleared ? "You cleared this day: nothing is planned. Pick any sight to plan it." : (sel[i] || []).length ? "None of your picks can be visited in today's time (the reasons are above), so nothing is planned. Pick another sight to plan it." : "Pick the sights you want and they're planned here."); }
        const tripIds = !d.own && !wishes.length && dayTrip.get(i);
        if (tripIds) {
          picks = tripIds.map(id => pool.find(s => String(s.id) === id)).filter(Boolean);
          const place = picks.find(s => !s.town) || picks[0];
          // (With a trip out of town the traveler picked on another day of the stay, the other days hold less of the
          // town: no promise that its main sights fit there, and the way to take this day back, said plainly.)
          const town = String(city.name || "this place").split(",")[0], also = dayTripAlso.get(i);
          // (what it says of the other days is read against their plans once every day is planned: R-56, below)
          const outSay = picks.length ? "A day trip to " + (place.townName || place.name) + ": the main sights of " + town + " fit on your other days." : "";
          if (picks.length && also == null) dayOutSaid.set(i, { key: d.city, place: place.townName || place.name, town, say: outSay });
          if (picks.length) explain.push(also != null ? "A day trip to " + (place.townName || place.name) + ". You picked a trip out of town on " + dayWord(also) + " too: untick " + (place.townName || place.name) + " on this day if you'd rather spend it in " + town + "." : outSay);
        }
        // E138 (R-21): a day the app plans on its own, given picks of the traveler's moved off the day they were picked for
        // (closed there, or open only outside that day's time), plans them with sights of its own around them, as any day
        // the app plans (autoPicks builds the day around them). (Dec 24, odd trips: a Saturday the app planned, given a
        // harbor fortress off a Tuesday it is closed, planned that alone, dropped the city's archaeological museum and two
        // more sights, and said "Free time: about 104 min before lunch". On 300 odd trips, three such days ended hours early
        // beside must-sees they suggested: a day in port planned two forts moved off a night call and kept 5 h 47 min
        // free, its zoo, art gallery and beach on no day.)
        if (!d.own && (!picks || !picks.length) && wishes.length && wishes.every(s => s.moved) && !Array.isArray(d.only)) {
          ctx.seed = wishes; picks = autoPicks(pool, win, ctx); ctx.seed = null; aroundMoved = true; }
        if (!d.own && (!picks || !picks.length)) picks = wishes.length ? wishes : autoPicks(pool, win, ctx);
        // A day with a set list of stops (a group day: the stops the group's owner has, d.only, in their order, d.order) is
        // planned from that list only. Each phone knows different ride times, so a day picked again here could take more or
        // fewer sights than the owner's (Nov 23 outside test): every member must see the owner's stops. A stop that can't
        // be visited safely here still drops, as on any day; nothing is added.
        if (Array.isArray(d.only)) { const w = new Map(wishes.map(s => [String(s.id), s]));
          picks = d.only.map(id => w.get(String(id)) || pool.find(s => String(s.id) === String(id))).filter(Boolean);
          // A locked day keeps each visit's length as it showed (a town visit shortened to fit, a long one given the spare time).
          const mins = d.pinned && d.locked && d.locked.mins; if (mins) picks = picks.map(s => { const m = mins[s.id]; return Array.isArray(m) && E.fin(m[0]) && m[0] > 0 && m[0] < (s.minutes || 0) ? Object.assign({}, s, { minutes: m[0], trimmed: E.fin(m[1]) ? m[1] : s.minutes }) : s; }); }
        autoIds = new Set(aroundMoved ? picks.filter(s => !s.wish).map(s => String(s.id)) : wishes.length ? [] : picks.map(s => String(s.id)));
      }
      // Straight from the plane to the ship (under 3 h left with a safe margin): no sightseeing at all, the app's or the
      // traveler's (Round 1, Nov 20: the day said "no time for sightseeing" and then planned three sights with luggage).
      if (win.straight) { if (!again && wishes.length) explain.push("Not planned today: " + E.listWords(wishes.map(s => s.name), "and") + ". You fly in the day the ship sails, with too little time for sightseeing with a safe margin."); picks = []; }
      // A sight on a story walk (R-16, one story one stop) is folded in only when its own hours leave the whole walk open
      // that day; the walk is then planned inside those hours (its hours are the sight's), so it is never "seen on the
      // walk" while shut. Otherwise it stays a stop of its own, planned or said closed by its own hours (R-14).
      const walkMin = (h, s) => Math.max(h.fullMinutes || h.minutes || 60, Math.ceil((30 + (s.minutes || 30)) / 5) * 5);
      const walkOk = (h, s) => { const sd = siteDay(s.id); if (!sd) return true; if (sd.closed) return false; const sp = sd.oh && sd.oh.spans;
        return !sp || !sp.length || sp.some(([a, b]) => Math.min(b, win.endBy) - Math.max(a, win.start) >= walkMin(h, s)); };
      // (a list of picks as the day plans it; a list with fewer reached-for sights is planned the same way, below)
      const shapeOf = list => {
        // A day-trip town planned with its own sights (the guide's day trip there, or picks of any kind) is the walk between
        // them, not its whole visit again beside them (Nov 23 outside test: Sintra 3 h between four of its palaces, planned
        // as a day trip nobody ticked: only the traveler's own picks shortened it).
        const pk = list.map(s => { if (!s.townWalk || s.walkOf || !(s.townWalk < (s.minutes || 60))) return s;
          const inTown = list.filter(m => m !== s && m.town != null && String(m.town) === String(s.id));
          return inTown.length ? Object.assign({}, s, { minutes: s.townWalk, walkOf: inTown.map(m => m.name), fullMinutes: s.minutes || 60, townCut: true }) : s; });
        // Picks inside or right beside a bigger picked visit are part of it (E.foldPicks); never added again as fillers.
        const fp = E.foldPicks(pk, groups, h => gated(ownDay(h.id)), walkOk), folded = new Set();
        Object.values(fp.folded).forEach(f => f.forEach(x => folded.add(String(x.id))));
        return { picks: fp.picks, folded };
      };
      const site0 = ctx.siteDay, walksOf = list => { const walks = new Map();
        list.forEach(p => { const w = (p.folded || []).filter(x => x.walk).map(x => String(x.id)); if (w.length) walks.set(String(p.id), w); });
        return walks.size ? id => E.walkHours(site0(id), (walks.get(String(id)) || []).map(m => site0(m))) : site0; };
      let foldedIds = new Set();
      if (!again) { const sh = shapeOf(picks); picks = sh.picks; foldedIds = sh.folded; }
      else again.kept.forEach(k => (k.folded || []).forEach(x => foldedIds.add(String(x.id))));
      ctx.siteDay = walksOf(picks);
      // A locked day adds no sight (R-43): nothing to add from but its own stops.
      const fitPool = d.pinned ? pool.filter(s => d.only.map(String).includes(String(s.id))) : pool;
      const fitWith = (pk, folded) => E.fitDay(d.cleared ? Object.assign({}, d, { fillTime: false }) : d, win, pk, folded.size ? fitPool.filter(s => !folded.has(String(s.id))) : fitPool, ctx);
      const fitOf = pk => fitWith(pk, foldedIds);
      // (what the day says before its fit is its own; a later look at the day keeps it, and what it says of the stops it
      // gave up, and works out the rest again from its own fit: never a leave-by or a free time of the day as it was)
      const noteHead = explain.length;
      let fit = fitOf(picks);
      // R-56: a must-see the stay's last full day reached for (autoPicks) joins only when the day holds it as planned: the
      // day planned with it is no tighter than with none reached for (no visit shorter, no lunch packed, quicker, later or
      // none, no stop given up, nothing late or over), and keeps the free time that day keeps, up to a quarter of the
      // day. Else they are given up again, the last added first, until the day is. (Dec 25, odd trips: a day in port
      // packed its lunch into its ancient city to add a basilica 3 km off, where the day without it sat down to lunch
      // beside the temple; a leaving day cut a museum by 15 minutes to add a district; another walked 51 minutes to a
      // museum and was out until it had to leave for the station, where the day without it had an hour to spare.)
      const freeOf = f => win.endBy - f.r.end;
      if (!again && ctx.fewer && !Array.isArray(d.only) && !win.straight && (tightOf(fit) || freeOf(fit) < ctx.quarter)) {
        const planOf = list => { const sh = shapeOf(list), sd = walksOf(sh.picks), was = ctx.siteDay; ctx.siteDay = sd; const f = fitWith(sh.picks, sh.folded); ctx.siteDay = was; return { list, sh, sd, f }; };
        const none = planOf(ctx.fewer[ctx.fewer.length - 1]), room = Math.min(freeOf(none.f), ctx.quarter), worse = f => tighter(f, none.f) || freeOf(f) < room;
        if (worse(fit)) {
          let got = none;
          for (const list of ctx.fewer.slice(0, -1)) { const c = planOf(list); if (!worse(c.f)) { got = c; break; } }
          picks = got.sh.picks; foldedIds = got.sh.folded; ctx.siteDay = got.sd; fit = got.f; autoIds = new Set(got.list.filter(s => !s.wish).map(s => String(s.id)));
        }
      }
      // A walk shortened for sights inside it that are stops of their own gets its time back when those stops don't make the
      // day (Nov 24 review: "La Rambla gets 30 min, the walk between Plaça de Catalunya and Plaça Reial, which are stops of
      // their own" on a day with neither planned). Planned once more with the walk's time put back; never untrue words.
      // The second try is the stops the first kept and nothing else: the sights given up inside a walk that stays are seen
      // on that walk, and a stop given up for time has no more room beside a longer walk. It stands only when it keeps every
      // stop the first kept. (R-21, Dec 13: with every pick put in again, the try kept one stop of three on a short morning
      // in port and was thrown away, so the walk stayed 15 minutes short beside a 19-minute wait at the next door; on
      // another day it stood with a castle swapped for the clock the walk passes, the walk at its full time beside it. The
      // same picks as the traveler's own list planned a different day each time.) A town's walk between its sights is the
      // same however many of them are stops, so only a town left with none is tried.
      const walkGone = f => f.kept.some(s => s.walkOf && (s.townCut ? !s.walkOf.some(n => f.kept.some(k => k.name === n)) : s.walkOf.some(n => !f.kept.some(k => k.name === n))));
      for (let tries = 0, from = picks, carried = []; tries < 2 && walkGone(fit); tries++) {
        const kept = n => fit.kept.some(k => k.name === n), keptIds = new Set(fit.kept.map(x => String(x.id))), walkKept = s => s.walkOf && keptIds.has(String(s.id));
        const gone = new Map(); from.filter(s => walkKept(s) && !s.townCut).forEach(s => s.walkOf.filter(n => !kept(n)).forEach(n => gone.set(n, s.name)));
        const back = from.filter(s => keptIds.has(String(s.id))).map(s => { if (!s.walkOf) return s;
          const walkOf = s.walkOf.filter(kept), t = Object.assign({}, s); t.minutes = E.walkMinutes(s, fit.kept.filter(x => walkOf.includes(x.name)));
          if (walkOf.length) t.walkOf = walkOf; else { delete t.walkOf; delete t.fullMinutes; delete t.townCut; } return t; });
        const again2 = fitOf(back), has = new Set(again2.kept.map(x => String(x.id)));
        if (!fit.kept.filter(x => !x.filled).every(x => has.has(String(x.id)))) break;
        // Every stop given up is still said. One given up for time: its reason with this plan's own minutes, when the plan is
        // the same with it asked for again; else, and for a sight the walk now passes, what it needs beside the stops of
        // this plan (E.needsBeside): never the first try's minutes, which were counted beside the shorter walk, and never
        // a reason with no numbers (reason-numbers-check, Dec 13: 27 days said a bare "didn't fit in the time"). One
        // that fits beside this plan after all is said to fit, and offered.
        const left = from.filter(s => !keptIds.has(String(s.id)) && !gone.has(s.name)), isLeft = x => left.some(s => String(s.id) === String(x.id));
        const same = (f, g) => f.kept.map(x => x.id + ":" + x.minutes).join() === g.kept.map(x => x.id + ":" + x.minutes).join();
        const again3 = left.length ? fitOf(back.concat(left)) : null;
        const mine = x => !!x.wish && !(x.stop && x.stop.guideWish); // the traveler's own pick
        const beside = x => { if (x.why !== "didn't fit in the time") return Object.assign({}, x, { needs: null, fitsNow: false });
          const b = E.needsBeside(win, again2.kept, x.stop, ctx); return Object.assign({}, x, { needs: b.say + (b.fits ? ": add it if you'd like" : ""), fitsNow: !!b.fits }); };
        const said = (again3 && same(again3, again2) ? again3.dropped.filter(isLeft) : fit.dropped.filter(isLeft).map(beside))
          .concat(fit.dropped.filter(x => gone.has(x.name)).map(beside), carried.map(beside));
        // A pick of the traveler's that would fit beside this plan is never told to be added: the plan before it stands,
        // where its reason is counted. (Only their own picks: the app's own choice of stops must not depend on what it
        // left out, or the same stops as the traveler's list would plan another day, R-21.)
        if (said.some(x => x.fitsNow && mine(x) && !has.has(String(x.id)))) break;
        again2.dropped = again2.dropped.concat(said.filter((x, k) => !has.has(String(x.id)) && !again2.dropped.some(y => String(y.id) === String(x.id)) && said.findIndex(y => String(y.id) === String(x.id)) === k));
        carried = again2.dropped.filter(x => gone.has(x.name));
        fit = again2; from = back.concat(left);
        gone.forEach((w, n) => { if (fit.kept.some(k => k.name === n) || !fit.kept.some(k => k.name === w)) return; const line = n + " is part of the " + w + " walk: seen on that visit, not a stop of its own today.";
          if (!explain.includes(line)) explain.push(line); });
      }
      fit.kept.forEach(s => { if (s.filled) autoIds.add(String(s.id)); });
      // A place shortened because its own sights are stops of their own says so (Fable review #12: never shortened silently).
      const mine = names => names.every(n => wishes.some(w => w.name === n && !w.guideWish));
      fit.kept.filter(s => s.walkOf && s.fullMinutes > s.minutes && s.walkOf.every(n => fit.kept.some(k => k.name === n))).forEach(s => { const line = s.name + " gets " + s.minutes + " min, the walk " + (s.walkOf.length > 1 ? "between " + E.listWords(s.walkOf, "and") + (mine(s.walkOf) ? ", which you picked as stops of their own" : ", which are stops of their own") : "to " + s.walkOf[0] + (mine(s.walkOf) ? ", which you picked as a stop of its own" : ", which is a stop of its own")) + " (on its own it gets " + s.fullMinutes + " min).";
        if (!explain.some(t => t.startsWith(s.name + " gets "))) explain.push(line); });
      fit.kept.forEach(s => (s.folded || []).forEach(x => { const line = x.walk ? x.name + " is on the " + s.name + " walk: seen on that visit, not a stop of its own." : x.name + (x.beside ? " is right beside " : " is inside ") + s.name + ": seen on that visit (" + x.extra + " min more), not a stop of its own.";
        if (!explain.includes(line)) explain.push(line); }));
      // Lunch back on board (Nov 20, decided for Richard's lunch rule: every day over lunchtime has a timed lunch): a port day
      // whose picks fill the time ashore, back at the ship in time for lunch, has lunch on board. It never shortens a pick
      // and never touches the time to be back: it comes after the return.
      { const L = E.MEALS[0], ship = win.tail.length && win.tail[win.tail.length - 1].backToShip;
        if (fit.noLunch === "time" && ship && fit.kept.length && fit.r.end <= L.to - E.TO_GO) {
          // Time left ashore after the last stop is the traveler's until the time to be back, so lunch on board is then, and the
          // note says the real reason (Nov 22 odd-trips run: back at 9:47 with 2 h 28 min free, the plan said "your picks fill
          // the time ashore" and put lunch on board at 11:45, before its own "leave for the ship by 11:58").
          const free = win.endBy - fit.r.end >= 20, at = Math.max(free ? win.endBy : fit.r.end, L.from);
          if (at <= L.to - E.TO_GO) { fit.onBoard = { at, min: E.TO_GO + 10 }; fit.noLunch = null;
            explain.push(free ? "Lunchtime is too close to the time to be back at the ship (" + E.clock(win.endBy) + ") to sit down ashore, so lunch is back on board at " + E.clock(at) + "."
              : "Your picks fill the time ashore, so lunch is back on board at " + E.clock(at) + "."); } } }
      { const pk = (fit.r.items || []).find(x => x.packed), at = pk && fit.r.items.filter(x => x.t === "stop" && x.at <= pk.at).pop();
        if (pk) explain.push("Bring lunch for " + E.clock(pk.at) + (at ? " at " + at.name : "") + ": places to eat there aren't in the guide yet."); }
      // A wanted stop the day had to give up (a pick, a finished guide, a must-see) comes with the ways to fit it back in.
      const ways = {};
      // Ways to fit one back in are worked out for the first 5 (each is the day planned again many times over); the rest say why.
      let waysN = 0;
      const dropFrom = explain.length;
      if (!again) fit.dropped.forEach(x => {
        // R-52: a sight the app left out so the traveler doesn't wait at its door is said, whoever picked it (never a silent choice).
        if (x.idle && !x.wish && !x.wanted) { explain.push(x.name + " " + x.why + "."); return; }
        if (!x.wish && !x.wanted) return;
        const w = x.why === "didn't fit in the time" && !x.fitsNow && waysN++ < 5 ? E.waysToFit(win, fit.kept, x.stop, ctx) : [];
        if (w.length) ways[x.id] = w;
        explain.push((d.wantsOnly ? "Not planned today: " : "") + x.name + " " + (x.needs && x.why === "didn't fit in the time" ? x.needs : x.why) + (w.length ? ". To fit it in: " + E.listWords(w.map(o => o.say), "or") : "") + "."); });
      // (what the day says of the stops it gave up: a later look at the day doesn't weigh them again, so it keeps these words)
      const dropNotes = explain.slice(dropFrom);
      fit.kept.forEach(s => { if (!s.trimmed) return; const line = "A shorter visit to " + s.name + " (" + dur(s.minutes) + " instead of " + dur(s.trimmed) + ") so the rest of the day fits."; if (!explain.includes(line)) explain.push(line); });
      const last = fit.seq.length ? fit.seq[fit.seq.length - 1] : win.head[0];
      const dinner = E.dinnerAfter(win, win.tail.length ? win.tail[win.tail.length - 1] : last, fit.r.end, ctx, new Set(fit.seq.filter(s => s.eatKey).map(s => s.eatKey).concat(fit.kept.filter(s => eatAt.has(String(s.id))).map(s => eatAt.get(String(s.id)))))); // (never dinner where the day already stopped: R-16)
      // Out of town: the town itself (a sight inside it names its town), and what its travel guide lists to eat and drink,
      // tastings and local specialties first.
      const outStop = fit.kept.find(k => k.far), townNear = s => (city.farther || []).filter(t => t !== s && !t.town && E.townEats(t).length && E.fin(t.lat) && E.fin(s.lat) && E.hav(t, s) <= 3).sort((x, y) => E.hav(x, s) - E.hav(y, s) || E.byId(x, y))[0];
      // A sight out of town is eaten near in its own town: the one it names, else the nearest town (3 km at most) whose
      // travel guide lists places to eat (an excavation site and the town beside it).
      const outTown = outStop && (outStop.town ? (city.farther || []).find(t => String(t.id) === String(outStop.town)) || { name: outStop.townName } : E.townEats(outStop).length ? outStop : townNear(outStop) || outStop);
      const eatList = outTown ? E.townEats(outTown, true).slice().sort((a, b) => (a.fromMap ? 1 : 0) - (b.fromMap ? 1 : 0) || (b.special ? 1 : 0) - (a.special ? 1 : 0)).slice(0, 3) : [];
      const eatThere = eatList.map(x => x.name), fromMap = eatList.length && eatList.every(x => x.fromMap);
      // Who names them: the travel guide, or the map (places to eat beside the sight, with no review behind them).
      const suggests = fromMap ? "places to eat on the map beside it: " : "the travel guide suggests ";
      if (outTown && eatThere.length && !fit.noLunch) explain.push("In " + outTown.name + ", " + suggests + E.listWords(eatThere) + (fromMap ? " (check reviews before you go)." : "."));
      const longVisit = fit.kept.filter(k => (k.minutes || 0) >= 60 && !(k.far && E.has(k, "day-trip"))).sort((a, b) => b.minutes - a.minutes || E.byId(a, b))[0];
      // A lunch place the traveler chose that doesn't serve lunch that day: said, with where lunch went instead.
      // Lunch after 2:30 pm to fit the traveler's picks is said, with the one pick that would bring it on time (E83).
      if (fit.lateLunch) explain.push("Lunch is at " + E.clock(fit.lateLunch.at) + ", later than usual, to fit in the sights before it." + (fit.lateLunch.without ? " Leaving out " + fit.lateLunch.without + " would let lunch start by " + E.clock(E.LUNCH_LATEST) + "." : ""));
      { const lp = E.mealPlan(ctx, "Lunch"); if (lp.pickShut) explain.push(lp.pickShut + " doesn't serve lunch on this day (its listed hours), so lunch is planned at another place nearby."); }
      const lunchNote = !fit.kept.length ? null : fit.noLunch && outTown ? (fit.noLunch === "time" ? "No time for a sit-down lunch on this plan: grab lunch on the go in " : "Have lunch in ") + outTown.name + (eatThere.length ? ": " + suggests + E.listWords(eatThere) + (fromMap ? " (check reviews before you go)." : ".") : ": its places to eat aren't in the guide yet.") : fit.noLunch ? (fit.noLunch === "time" ? (win.hard ? (fit.kept.some(k => k.wish) ? "Your picks fill" : "Today's stops fill") + " the time ashore, so there's no room for lunch and still a safe margin to get back. Grab lunch on the go between stops" + (longVisit ? ", or spend less time at " + String(longVisit.name).split(",")[0] + " to make room." : ".") : "No time for a sit-down lunch on this plan: grab lunch on the go between stops.") : "No place to eat along the way at lunchtime: bring food or eat at a stop's own café.") : null;
      // Never quietly sure: where the map gives hours for this place's sights but not for some of today's stops, say so.
      { const m = (fit.seq || []).find(x => x.mealOf && x.fromMap); if (m) explain.push("Lunch at " + m.name + " is a place to eat on the map beside your stops (the guide names none on your way): check reviews before you go."); }
      fit.eatFacts = ctx.eatFacts;
      const plan = shortForm(i, win, fit, autoIds, dinner, !!d.own);
      // The first stop not open yet: the day starts later and says so, instead of a wait at a locked door (Nov 20 review: 68
      // minutes at a chapel's door after leaving the ship at 7:30). Only when nothing fixed comes before it.
      { const k = plan.items.findIndex(x => x.t === "stop"), st = plan.items[0];
        if (k > 0 && st && st.t === "start" && plan.items.slice(1, k).every(x => x.t === "ride") && plan.items[k].wait > 20) {
          const w = plan.items[k].wait; st.at += w; plan.items[k].wait = 0; plan.lateStart = w;
          explain.push(String(plan.items[k].name).split(",")[0] + " " + E.opensSaid(siteDay(plan.items[k].id), plan.items[k].at) + ", so the day starts at " + E.clock(st.at) + (d.type === "port" ? ": leave the ship then" : "") + "."); } }
      // ...and when stops come before that door, they end as it opens (R-52, E.slideDay): the day starts later all the
      // same, and says so the same way.
      if (fit.r.slid && !plan.lateStart) { const st = plan.items[0], door = plan.items.find(x => x.t === "stop" && String(x.id) === String(fit.r.slid.id));
        if (st && st.t === "start" && door) { plan.lateStart = fit.r.slid.by;
          explain.push(String(door.name).split(",")[0] + " " + E.opensSaid(siteDay(door.id), door.at) + ", so the day starts at " + E.clock(st.at) + (d.type === "port" ? ": leave the ship then" : "") + "."); } }
      // ONE leave-by time on a leaving or boarding day, read off the plan itself (Nov 20 tester: a leaving day showed
      // 8:15 on the badge, 8:29 in the note and 8:44 on the timeline). out: the ride to the station, airport or ship starts;
      // bags: the bags are collected (when that's a stop of its own); last: the last stop or meal is left.
      // A port day too (Nov 20 tester: the badge said leave by 15:26 while the plan was already back at 15:21).
      // The end is found by its kind, not as the last row: lunch back on board comes after it (Round 1, Nov 20: a port day's
      // badge said leave by 12:15, the time to be back, because that lunch hid the 38 min ride back).
      const endI = plan.items.findIndex(x => x.t === "end");
      if ((d.type === "departure" || d.type === "embark" || (d.type === "port" && win.hard)) && endI > 0 && (win.straight || plan.items.slice(0, endI).some(x => x.t === "stop" || (x.t === "meal" && !x.onBoard) || x.t === "fixed"))) { // straight there: leave-by from the start, on the plan's own ride
        const its = plan.items.slice(0, endI + 1), endAt = its[endI].at; let k = endI, t = endAt;
        // The way back is every ride and fixed step after the last stop or meal (a cable car's queue down is part of it,
        // Nov 20 sweep: a tender day's leave-by left out the 50-minute queue); bags kept somewhere are counted apart.
        // A fixed step of the day's start (the cable car UP from a tender landing) is not on the way back: with no stop after it,
        // the free time is at the top and the leave-by is the time to start down (Nov 22 odd-trips screen check, a 7:00-11:00
        // tender call: "leave for the ship by 8:35", counted from the landing with the ride up, and the free time shown after the ride down).
        const upStep = x => x.t === "fixed" && !!x.up;
        while (k > 0 && (its[k - 1].t === "ride" || (its[k - 1].t === "fixed" && !/bags/i.test(its[k - 1].name || "") && !upStep(its[k - 1])))) { k--; t -= (its[k].min || 0) + (its[k].wait || 0); }
        const ridesBack = endAt - t;
        // The latest safe time to leave: the time to be back less the rides there. Time left before it is free time, so the
        // badge, the free time row and the notes all say this one time (Round 1).
        // A boat or a timetabled line back keeps the plan's own time (its sailings don't move to suit the traveler).
        // R-49: a timetabled line timed from a real departure (fitLeave) is already the time from leaving to back-by.
        const backRides = its.slice(k, endI), fixedTimes = backRides.some(x => x.mode === "boat" || x.kind === "ferry" || (x.ans && Array.isArray(x.ans.deps) && x.ans.deps.length && !E.fin(x.fitLeave)));
        if (!fixedTimes && E.fin(win.endBy) && win.endBy - ridesBack > t) t = win.endBy - ridesBack;
        // Never later than the back-by time less the rides back, whatever the plan's own end row says (a boat's wait at
        // the pier counted in its row): one leave-by for the badge, the countdown and the notes.
        if (E.fin(win.endBy)) t = Math.min(t, win.endBy - ridesBack);
        // The bags COLLECTED on the way back, never the bags left in storage at the start of the day (Nov 23: off the ship and
        // flying out, the drop-off was read as the pick-up, so "leave Casa Batlló by" gave the time to leave for the airport,
        // 41 min too late). The traveler is last at a stop, a meal, the start, or a fixed step of the start (the bags left).
        const bagsK = its.findIndex(x => x.t === "fixed" && /bags/i.test(x.name || "") && !x.head), lastK = its.reduce((a, x, j) => x.t === "stop" || x.t === "meal" || x.t === "start" || upStep(x) || (x.t === "fixed" && x.head) ? j : a, -1);
        // How sure the way back is (Nov 21 outside review): a plan whose way back rests on a guessed ride time never reads
        // as sure as one a timetable or the road map confirms. "timetable": every ride on it has its timetable; "roads": the
        // road map's time (no live traffic); "estimate": at least one ride is timed from the distance or the guide's words; "walk": on foot.
        const rank = { timetable: 0, roads: 1, map: 2, guide: 2, estimate: 2 }, onWheels = backRides.filter(x => x.t === "ride" && x.mode !== "walk" && x.mode !== "lift");
        const basis = onWheels.length ? ["timetable", "roads", "estimate"][onWheels.reduce((a, x) => Math.max(a, rank[x.source] != null ? rank[x.source] : 2), 0)] : "walk";
        // With bags on the way, each time is the LATEST safe one, worked back from the leave-for-the-end time: at the bags by
        // that time less their minutes, out of the last stop by that less the rides to them (screen check, Nov 22: "leave
        // here by 2:59", the plan's own time, printed after bags collected at 3:19 when the latest was about 4:36).
        const span = (a, b) => its.slice(a, b + 1).reduce((m, x) => m + (x.min || 0) + (x.wait || 0), 0);
        plan.leaveAt = { out: t, bags: bagsK >= 0 ? t - (its[bagsK].min || 0) : null, last: bagsK < 0 ? t : lastK >= 0 && lastK < bagsK ? t - span(lastK + 1, bagsK) : null, basis };
        const word = d.type === "embark" ? "the cruise terminal" : d.type === "port" ? "the ship" : "the " + ((E.MODES[d.mode] || E.MODES.flight).word);
        // The short form only when the day's last place is the hotel itself: from a stop or a lunch 2 min away, the leave-by on the
        // banner is when to leave THAT place, so the note names it too (Nov 22 odd-trips screen check: banner 4:19 from a tavern,
        // note "leave for the cruise terminal by 4:36").
        const atHotel = bagsK >= 0 && plan.leaveAt.last != null && (lastK < 0 || its[lastK].t === "start") && Math.abs(plan.leaveAt.bags - plan.leaveAt.last) <= 2;
        explain.push(plan.leaveAt.bags != null && !atHotel && plan.leaveAt.last != null
          ? "Leave " + String(its[lastK].name || "your last stop").split(",")[0] + " by " + E.clock(plan.leaveAt.last) + ", collect your bags at " + E.clock(plan.leaveAt.bags) + ", and leave for " + word + " by " + E.clock(t) + "."
          : (plan.leaveAt.bags != null ? "Collect your bags at " + E.clock(plan.leaveAt.bags) + " and leave" : "Leave") + " for " + word + " by " + E.clock(t) + "."); }
      // Twenty minutes or more of nothing before a meal is named as free time, never a silent jump in the clock (Fable review #10).
      plan.items.filter(x => x.t === "meal" && x.freeBefore >= E.IDLE_MIN).forEach(x => explain.push("Free time: about " + x.freeBefore + " min before " + String(x.meal || "lunch").toLowerCase() + " at " + E.clock(x.at) + ". Linger where you are or look around nearby."));
      // ...and before a stop that isn't open yet (R-52, never a silent gap: Dec 12 guide read, a day that jumped from 1:57 pm
      // to a museum opening at 4:00 pm with nothing said). The first stop's wait is a later start, said above.
      plan.items.forEach((x, k) => { if (x.t !== "stop" || !(x.wait >= E.IDLE_MIN) || !plan.items.slice(0, k).some(y => y.t === "stop" || y.t === "meal" || y.t === "fixed")) return;
        // (Hours not known said as the hour it is planned from, not confirmed; a place out in nature, the sun: R-61, R-58.)
        const sd = siteDay(x.id), nm = String(x.name).split(",")[0];
        explain.push("Free time: about " + dur(x.wait) + " before " + (sd && sd.daylight ? "sunrise at " + E.clock(sd.daylight.rise) + ", to see " + nm + " in daylight" : sd && sd.assumed ? E.clock(x.at) + ", the hour " + nm + " is planned from (its opening hours are not confirmed)" : nm + " opens at " + E.clock(x.at)) + ". Linger where you are or look around nearby."); });
      // Lunch the traveler put after a stop that isn't there: said, never moved without a word (Nov 20: the extra time for
      // the way back can leave no room where it was put).
      { const at = d.mealAt && d.mealAt.Lunch != null ? String(d.mealAt.Lunch) : null, li = plan.items.findIndex(x => x.t === "meal" && x.meal === "Lunch");
        if (at && at !== "^" && li > 0 && !plan.items[li].inside) { const prev = plan.items.slice(0, li).reverse().find(x => x.t !== "ride"), st = plan.items.find(x => x.t === "stop" && String(x.id) === at);
          if (st && !(prev && String(prev.id) === at)) explain.push("Lunch is after " + String(prev && prev.name || "another stop").split(",")[0] + ", not after " + String(st.name).split(",")[0] + (d.mealAt.lunchFromLock ? " where it was when you locked the day" : " where you put it") + ": there it doesn't fit the day" + (win.hard ? " with a safe margin before the time to be back" : "") + "."); } }
      // A boat on its own timetable: the plan names the latest boat back that keeps the day as planned.
      // The stop before it and the next timed item are found past the walks to and from the piers (Nov 20 review: since the
      // way to the pier became its own ride, the line was never written).
      plan.items.forEach((x, k) => { if (x.t !== "ride" || x.mode !== "boat" || x.source === "timetable") return;
        let j = k - 1; while (j >= 0 && plan.items[j].t === "ride") j--; let n = k + 1; while (n < plan.items.length && plan.items[n].t === "ride") n++;
        const from = plan.items[j], next = plan.items[n]; if (!from || from.t !== "stop" || !next || !E.fin(next.at)) return;
        const lands = next.at - plan.items.slice(k + 1, n).reduce((a, r) => a + (r.min || 0), 0);
        explain.push("Boats keep their own timetable: take one back from " + from.name + " that lands you by " + E.clock(lands) + (win.hard ? ", well before the time to be back at the ship (" + E.clock(win.endBy) + ")" : "") + "."); });
      plan.explain = explain.slice();
      // A stop inside an area walked today says so: one walk, not separate trips.
      const keptIds = new Set(fit.kept.map(k => String(k.id)));
      // A group's visit names what it includes (the sights folded into it), so nothing is hidden.
      // R-57: only what the visit's planned time covers is named, and held for the day (E.seenInVisit).
      const rankAt = new Map(ranked.map((s, n) => [String(s.id), n])), seenBy = new Map();
      plan.items.forEach(x => { if (x.t !== "stop") return; const k = fit.kept.find(s => String(s.id) === String(x.id)), f = (k && k.folded) || [];
        const inc = E.seenInVisit(byIdR.get(String(x.id)), (groups.members.get(String(x.id)) || []).map(m => byIdR.get(String(m))).filter(m => m && !E.ownStop(m, picked)).sort((a, b) => rankAt.get(String(a.id)) - rankAt.get(String(b.id))), x.min, f.reduce((a, m) => a + (m.walk ? m.own || 0 : m.extra || 0), 0));
        seenBy.set(String(x.id), new Set(inc.map(m => String(m.id))));
        if (inc.length || f.length) { x.includes = inc.map(m => m.name).concat(f.map(m => m.name)); x.includesIds = inc.map(m => m.id).concat(f.map(m => m.id)); } });
      plan.items.forEach(x => { if (x.t !== "stop") return; const g = groups.groupOf.get(String(x.id)); if (g != null && keptIds.has(String(g))) x.within = (byIdR.get(String(g)) || {}).name; });
      const bad = guard(plan, win, siteDay);
      if (bad.length) return { plan: safeDay(i, win, tr, bad) };
      const sightIds = [];
      const byIdHere = new Map(ranked.map(s => [String(s.id), s]));
      fit.kept.forEach(s => { sightIds.push(String(s.id)); (s.folded || []).forEach(x => sightIds.push(String(x.id))); (groups.members.get(String(s.id)) || []).filter(m => !E.ownStop(byIdHere.get(String(m)), picked) && (!seenBy.has(String(s.id)) || seenBy.get(String(s.id)).has(String(m)))).forEach(m => sightIds.push(String(m))); });
      const eatIds = fit.seq.filter(s => s.eatKey).map(s => s.eatKey).concat(dinner ? [dinner.eatKey] : []).concat(fit.kept.filter(s => eatAt.has(String(s.id))).map(s => eatAt.get(String(s.id))));
      plan.items.forEach(x => { if (x.t === "stop" && eatAt.has(String(x.id))) x.eatPlace = true; }); // (a day planned alone holds it too: zz-engine2.js)
      sightIds.forEach(id => ledger.claimSight(id, i)); eatIds.forEach(k => ledger.claimEat(k, i));
      // Unknown opening hours are never read as open (Nov 19 review), by the one rule above: every planned stop that needs hours
      // and has none known for the date is marked, and the plan says to check.
      const noHours = plan.items.filter(x => x.t === "stop" && needById.get(String(x.id)) && !hoursKnown(x.id));
      noHours.forEach(x => { x.hoursUnknown = true; });
      // Every stop carries its hours for the date as the plan used them, so the screen shows them (or "not confirmed")
      // beside the stop: the open spans and where they come from, the last entry, and what the calendar does to them.
      // (A place out in nature seen in daylight carries the sun's times as daylight, never as opening hours: R-58.)
      plan.items.forEach(x => { if (x.t !== "stop") return; const sd = rawDay(x.id) || {}, h = sd.hours || {}, dl = sd.daylight;
        const own = !dl && !x.hoursUnknown && sd.oh && sd.oh.spans && sd.oh.spans.length ? { spans: sd.oh.spans, last: sd.oh.last != null ? sd.oh.last : null, src: h.src || sd.hoursFrom || "" } : null;
        x.hours = Object.assign({ need: !!needById.get(String(x.id)) }, own || {}, dl ? { daylight: [dl.rise, dl.set] } : {}, x.hoursUnknown ? { unknown: true, planned: assumeFor(sd)[0], why: h.why || "" } : {}, sd.allDay ? { allDay: true } : {},
          h.notes && h.notes.length ? { notes: h.notes.slice() } : {}, h.holidayUnsure ? { holiday: h.holidayUnsure } : {}, h.restUnsure ? { rest: true } : {}, h.seasonChange ? { seasonChange: true } : {}, sd.fromTown ? { fromTown: true } : {}); });
      if (noHours.length) { const sun = noHours.filter(x => x.hours.planned[0] !== E.ASSUME_OPEN), rest = noHours.filter(x => !sun.includes(x)), nm = l => E.listWords(l.slice(0, 3).map(x => String(x.name).split(",")[0]), "and") + (l.length > 3 ? " and " + (l.length - 3) + " more" : "");
        if (rest.length) explain.push("Opening hours not confirmed for " + nm(rest) + " on this date: planned between " + E.clock(E.ASSUME_OPEN) + " and " + E.clock(E.ASSUME_CLOSE) + ". Check before you go.");
        if (sun.length) explain.push("Sunday hours not confirmed for " + nm(sun) + ": churches hold services in the morning, so planned between " + E.clock(13 * 60) + " and " + E.clock(E.ASSUME_CLOSE) + ". Check before you go."); }
      // The calendar: a public holiday, or the eve of one, said once for the day, with the stops whose hours don't say.
      if (d.holiday && d.holiday.name) { const unsure = plan.items.filter(x => x.t === "stop" && x.hours && x.hours.holiday);
        explain.push(d.holiday.name + " is a public holiday" + (d.holiday.moon ? " (expected: the date can move by a day with the moon)" : "") + ". " + (E.BIG_CLOSURE.test(d.holiday.name) ? "Most museums and sights close or keep short hours today" : "Some sights and shops keep holiday hours") + (unsure.length ? ": hours not confirmed for " + E.listWords(unsure.slice(0, 3).map(x => String(x.name).split(",")[0]), "and") + (unsure.length > 3 ? " and " + (unsure.length - 3) + " more" : "") + ". Check before you go." : ".")); }
      else if (d.holiday && d.holiday.eveOf) explain.push("The eve of " + d.holiday.eveOf + (d.holiday.from != null ? ": from about " + E.clock(d.holiday.from) + " some sights and shops close" : ": some sights and shops close early") + ". Hours not confirmed. Check before you go.");
      // Only the traveler's own picks are "didn't fit" (Nov 20 tester: a leaving day with no picks said "Didn't fit today:
      // an abbey. Your picks are over today's time.").
      plan.folded = [].concat(...fit.kept.map(s => (s.folded || []).map(x => x.id)));
      // A visit that didn't fit takes what was folded into it along (never dropped silently).
      // Each sight the day gave up, with the one reason the planner knows (closed, opens too late, the numbers of the time).
      plan.dropWhy = {}; if (!d.wantsOnly || d.pinned) fit.dropped.forEach(x => { plan.dropWhy[x.id] = x.needs && x.why === "didn't fit in the time" ? x.needs : x.why; });
      plan.dropped = d.wantsOnly && !d.pinned ? [] : [].concat(...fit.dropped.map(x => [x.id].concat(((picks.find(p => String(p.id) === String(x.id)) || {}).folded || []).map(f => f.id)))); if (Object.keys(ways).length) plan.waysToFit = ways; plan.explain = explain.concat(lunchNote ? [lunchNote] : []);
      // A day out over lunchtime with no lunch on it says so on the timeline too, on the visit lunchtime falls in (or the
      // first one after it), not only in the day's notes (Nov 23: a day trip to a town with no time for lunch).
      if (lunchNote && !(plan.items || []).some(x => x.t === "meal" && /lunch/i.test(String(x.label || x.meal || x.name || "")))) { const st = (plan.items || []).filter(x => x.t === "stop" && E.fin(x.at));
        const on = st.find(x => x.at + (x.min || 0) >= 12 * 60 + 30) || null; if (on) on.lunchSay = lunchNote; }
      return { plan, sightIds, eatIds, kept: fit.kept, autoIds: [...autoIds], explain, notes: explain.slice(0, noteHead).concat(dropNotes), spare: win.endBy - fit.r.end, win, fit,
        // (a sight this day may plan at all, open, allowed and not folded, and may add on its own: not used on another day, nor
        // another day's place to eat, R-16)
        canAdd: id => pool.some(s => String(s.id) === String(id)) && ctx.mayAdd(id) };
    };
    const done = new Array(days.length).fill(null);
    // A day marked alone (the Sights list asking whether one sight fits) is the only day planned: the other days still
    // count for which picks move where, but their plans are not made.
    const only = days.findIndex(d => d.alone), skip = i => only >= 0 && i !== only;
    // The places to eat the days not planned hold on their plans as shown (heldEats) stay theirs, as when every day is planned.
    if (only >= 0) days.forEach((d, i) => { if (i !== only) (d.heldEats || []).forEach(n => ledger.claimEat(E.eatKey(n), i, "held")); });
    for (const i of order) { if (skip(i)) { done[i] = { plan: null, sightIds: [], eatIds: [], kept: [] }; continue; } done[i] = planDay(i, null); out[i] = done[i].plan; }
    // Second pass: a day with spare time takes sights no day used (an area's leftovers, a later day's surplus).
    for (const i of order) {
      const was = done[i], d = pinned[i];
      if (skip(i) || pins[i] || !was.kept || was.win.straight || d.fillTime === false || d.cleared) continue;
      was.sightIds.forEach(id => ledger.release(id, i)); was.eatIds.forEach(k => ledger.releaseEat(k, i));
      const keepsAll = r => r.kept && was.kept.every(s => r.kept.some(k => String(k.id) === String(s.id)));
      const undo = r => { if (r.sightIds) { r.sightIds.forEach(id => ledger.release(id, i)); r.eatIds.forEach(k => ledger.releaseEat(k, i)); } };
      // Only worth replanning when there is time left and an unused sight in this place.
      const cityNow = guides[d.city] || {};
      const unused = (cityNow.sites || []).some(s => ledger.sightFree(s.id, i) && !was.kept.some(k => String(k.id) === String(s.id)));
      let now = null;
      if (was.spare >= 30 && unused && !Array.isArray(d.only)) { // a day with a set list of stops takes no more
        now = planDay(i, was);
        if (!(keepsAll(now) && now.kept.length > was.kept.length)) { undo(now); if (was.plan && was.plan.suggest && now.plan && now.plan.suggest) now.plan.suggest.forEach(x => { if (!was.plan.suggest.some(y => String(y.id) === String(x.id))) was.plan.suggest.push(x); }); now = null; } // what would fit, seen with the other days planned
      }
      // A trip out to the best farther sight nobody has used, when it gives more than the sights it replaces (the
      // traveler's own picks always stay). On a ship, train or plane day only by road, an hour at most each way, and only
      // when the day still ends 45 minutes before the time to be back: the app adds no boat there on its own (boats keep
      // their own timetable), it names it instead.
      // How far a trip out is: from the nearest of the day's start and the stops it already has (a city's sights from the
      // city's own landmark, not from the ship two hours away).
      const from0 = was.win.head[was.win.head.length - 1], near = [from0].concat(was.kept.filter(k => E.fin(k.lat)));
      const away = s => Math.min(...near.map(a => tr.min(a, s)));
      const shortRoad = s => away(s) <= 60 && !E.byBoat(s.travelNote || "");
      // A boat trip the guide times (its crossing), kept only when the day still ends an hour before the time to be back.
      const boatOk = s => E.byBoat(s.travelNote || "") && tr.saidMin(s.travelNote) > 0 && tr.saidMin(s.travelNote) <= 90;
      // Trips out already planned on the stay's other days.
      const otherDayFar = (s, here) => (byCity.get(d.city) || []).some(j => j !== here && done[j] && done[j].kept.some(k => k.far && E.fin(k.lat) && E.hav(k, s) <= 15));
      const worthOf = r => r.kept.reduce((a, k) => a + (k.worth || 0), 0);
      const city = guides[d.city] || {}, far = E.rank((city.farther || []).map(s => Object.assign({}, s, { far: true })), prefs, style)
        .filter(s => !s.town && ledger.sightFree(s.id, i) && !wishDay.has(String(s.id)) && !was.kept.some(k => String(k.id) === String(s.id)) && (!(now || was).kept.some(k => k.far) || (now || was).kept.some(k => k.far && E.fin(k.lat) && E.hav(k, s) <= 15)))
        // a quick look first: there and back plus the visit must fit in the day at all
        .filter(s => 2 * away(s) + (s.minutes || 60) <= (was.win.sightTo || was.win.endBy) - (was.win.sightFrom || was.win.start))
        // A city day is padded only with a short trip out (45 minutes or less each way, like a metro ride to a basilica
        // across town). A longer one is a day trip: it gets a day of its own or is named as free time, never tacked
        // onto a full day in town. Nor a sight beside a trip out planned on another day (it belongs to that day).
        .filter(s => away(s) <= E.PAD_MAX && !otherDayFar(s, i))
        .filter(s => !was.win.hard || shortRoad(s) || boatOk(s)).slice(0, 3);
      // Spare time is the traveler's: a trip out that would fit is named for them to add, never added on its own
      // (Nov 18, Richard: "Just let them select to fill the spots").
      if (was.plan && was.plan.suggest && was.plan.noLunch !== "time") for (const f of far) if (was.spare >= 2 * away(f) + (f.minutes || 60) + (was.win.hard ? 45 : 0) && !was.plan.suggest.some(x => String(x.id) === String(f.id)))
        was.plan.suggest.push({ id: f.id, name: f.name, minutes: f.minutes || 60, far: true, rideMin: Math.round(away(f)), must: !!(f.mustSee || E.has(f, "must-see")), voiced: !!f.hasGuide });
      // must-sees and voiced tours first, each marked (a stable sort keeps the rest in the order found)
      if (was.plan && was.plan.suggest) was.plan.suggest.sort((a, b) => (b.must || b.voiced ? 1 : 0) - (a.must || a.voiced ? 1 : 0));
      if (now) { done[i] = now; out[i] = now.plan; continue; }
      // Time left on a ship day and a trip out by boat the guide names: say so, with the time to be back on shore.
      if (was.win.hard && d.type === "port" && was.plan && was.plan.items) {
        const boat = E.rank((city.farther || []).map(s => Object.assign({}, s, { far: true })), prefs, style)
          .find(s => !s.town && E.byBoat(s.travelNote || "") && ledger.sightFree(s.id, i) && !was.kept.some(k => String(k.id) === String(s.id)) && 2 * (tr.saidMin(s.travelNote) || 60) + (s.minutes || 60) + 60 <= was.spare);
        if (boat) was.plan.explain = (was.plan.explain || []).concat(["Time left for " + boat.name + (boat.travelNote ? " (" + String(boat.travelNote).replace(/[.\s]+$/, "") + ")" : "") + ": not added on its own, since boats keep their own timetable. If you go, take a boat back that lands you by " + E.clock(was.win.endBy - 30) + "."]);
      }
      was.sightIds.forEach(id => ledger.claimSight(id, i)); was.eatIds.forEach(k => ledger.claimEat(k, i));
    }
    // R-56: once every day is planned, a must-see of a stay that no day planned goes to a day of the stay the app planned
    // on its own (nothing picked there, not a short day, not its day out, no stop given up: what a day says of a stop it
    // gave up was worked out with the day as it was) that holds it as planned: every stop kept, no visit shorter, no lunch
    // packed, quicker, later or none, nothing late or over, and the free time it kept, up to an eighth of the day (about an
    // hour of a full day: half the quarter the last full day keeps when it reaches for them, autoPicks, since a must-see
    // no day plans is worth more than the day's last free hour). The day with the most time to spare first.
    // A must-see the traveler picked for a day stays theirs. (Dec 25, odd trips: with only the last full day reaching for
    // them, 121 must-sees on 71 stays were planned on no day while a day of the stay ended hours early: a leaving day with
    // ten hours before its flight planned none of the four it suggested, and an arrival afternoon kept five hours free
    // with a gallery planned on no day. Dec 25 evening: a three-day stay in a capital gave its one full day to a town an
    // hour away, and its leaving day kept 2 h 45 min free while a cathedral and a palace a few minutes from its stops
    // were planned on no day: the look kept a quarter of the day free, and gave a day a must-see only while it still ate
    // where it did.)
    const lunchBudget = j => { const w = done[j].win, mp = E.mealInput(pinned[j]), lunch = lunchWanted(w) && !(mp && mp.Lunch && mp.Lunch.skip);
      return (w.endBy - (w.sightFrom || w.start) - (lunch ? E.MEALS[0].len : 0)) * 0.75; };
    const freeLeft = r => r.win.endBy - r.fit.r.end;
    const appDay = j => { const d = pinned[j], was = done[j];
      return !!(was && was.plan && was.kept && was.fit && !pins[j] && !d.own && !Array.isArray(d.only) && !d.cleared && d.fillTime !== false && !was.win.straight && !shortDay.has(j) && !dayTrip.has(j)
        && was.kept.every(k => (was.autoIds || []).includes(String(k.id))) && !was.fit.dropped.length); };
    if (only < 0) for (const [key, idx] of [...byCity].sort((a, b) => String(a[0]).localeCompare(String(b[0])))) { if (idx.length < 2) continue;
      const seen = new Set(); idx.forEach(j => { const p = out[j]; if (!p || !p.items) return;
        p.items.forEach(x => { if (x.t === "stop" && x.id != null) { seen.add(String(x.id)); (x.includesIds || []).forEach(y => seen.add(String(y))); } });
        (p.folded || []).forEach(y => seen.add(String(y && y.id != null ? y.id : y))); });
      const left = E.rank(((guides[key] || {}).sites || []).filter(s => (s.mustSee || E.has(s, "must-see")) && !s.far && E.fin(s.lat) && E.allowed(s, prefs, null, null) && !seen.has(String(s.id)) && !wishDay.has(String(s.id))), prefs, style);
      for (const s of left) {
        // (only where the app may pick it on its own, as autoPicks: never a sight passed on the way, and on a day with a
        // time to be back never one across water, by boat or still waiting for the map's answer: E112)
        if (s.quick) continue;
        // (and only on a day it could join by its free time alone: the visit leaves an eighth of the day free there, so a
        // day whose time can't hold it is never planned again for nothing)
        const tryDays = idx.filter(j => appDay(j) && done[j].canAdd(s.id) && done[j].spare >= (s.minutes || 30) + 30 && done[j].spare - (s.minutes || 30) >= lunchBudget(j) / 6
          && ledger.sightFree(s.id, j) && !(done[j].win.hard && wetOrUnknown(s)))
          .sort((a, b) => done[b].spare - done[a].spare || a - b).slice(0, 3);
        for (const j of tryDays) { const was = done[j];
          // (planned again as in date order, the places to eat of the days after it free, and only as it eats already: so the
          // trip is the one it would be with the sight the day's own pick, and taking the day over changes no other day, R-21.
          // Dec 25, the take-over check: a day given a must-see here lunched where the next day dines, and taken over with
          // it, it lunched there first and the next day dined elsewhere.)
          const after = done.map((r, k) => k > j && r && r.eatIds && r.eatIds.length ? k : -1).filter(k => k >= 0);
          after.forEach(k => done[k].eatIds.forEach(e => ledger.releaseEat(e, k)));
          was.sightIds.forEach(id => ledger.release(id, j)); was.eatIds.forEach(k => ledger.releaseEat(k, j));
          const now = planDay(j, Object.assign({}, was, { add: [s.id], extra: null }));
          const sameEats = !!(now && now.eatIds) && now.eatIds.length === was.eatIds.length && now.eatIds.every(e => was.eatIds.includes(e));
          const ok = !!(now && now.kept && now.fit) && now.kept.some(k => String(k.id) === String(s.id)) && was.kept.every(k => now.kept.some(x => String(x.id) === String(k.id)))
            && !tighter(now.fit, was.fit) && freeLeft(now) >= Math.min(freeLeft(was), lunchBudget(j) / 6);
          // (A day whose places to eat change keeps them only when no day after it eats there and no day after it could
          // have taken a place it gave up: no later day in the same place, and none whose place lists one of the same name.
          // Planned as in date order with the sight its own pick, every day after it then plans as it does. Only "no day
          // after it eats there" is not enough: taken over, the day eats at the new place, and the place it gave up is free
          // for a later day of the stay planned after it.)
          const listsEat = (k, e) => (((guides[days[k].city] || {}).restaurants) || []).some(r => E.eatKey(r.name) === e);
          const movedFree = !!(now && now.eatIds) && !now.eatIds.some(e => after.some(k => done[k].eatIds.includes(e)))
            && done.every((r, k) => k <= j || !r || (days[k].city !== days[j].city && !was.eatIds.some(e => listsEat(k, e))));
          const keep = ok && (sameEats || movedFree);
          if (!keep && now && now.sightIds) { now.sightIds.forEach(id => ledger.release(id, j)); now.eatIds.forEach(k => ledger.releaseEat(k, j)); }
          after.forEach(k => done[k].eatIds.forEach(e => ledger.claimEat(e, k)));
          if (keep) { done[j] = now; out[j] = now.plan; break; }
          was.sightIds.forEach(id => ledger.claimSight(id, j)); was.eatIds.forEach(k => ledger.claimEat(k, j)); } } }
    // Never a silent gap: on a place seen one day only, the sights with their own finished tour or a must-see that no day
    // could fit are named, so the traveler knows they were weighed, not missed.
    const plannedIds = new Set(); out.forEach(p => p && p.items && p.items.forEach(x => { if (x.t === "stop") plannedIds.add(String(x.id)); }));
    const waterSaid = new Set(); // days whose sights waiting for the map are already said as waiting (E112)
    out.forEach((p, i) => { if (!p || !p.items || p.safe) return; const d = days[i], city = guides[d.city]; if (!city || (byCity.get(d.city) || []).length !== 1) return;
      const said = (p.explain || []).join(" "), left = (city.sites || []).filter(s => E.ownStop(s) && !plannedIds.has(String(s.id)) && !said.includes(s.name));
      if (!left.length) return; p.leftOut = left.map(s => s.id);
      // A sight shut that date is said shut, never "not in today's time" (R-18: the one real reason).
      const shut = left.filter(s => ((d.sites || {})[s.id] || {}).closed); if (shut.length) p.explain = (p.explain || []).concat([E.listWords(shut.map(s => s.name), "and") + (shut.length > 1 ? " are" : " is") + " closed on this date."]);
      // Nor is a sight the map is still being asked about (does it need a boat from here?) "not in today's time": on a day
      // with a time to be back the app never picks it on its own until the answer is in (autoPicks), and says that
      // (E112: a ship day of eight hours and three quarters said its palace a short ride away was not in today's time).
      const wait = wins[i] && wins[i].hard && !d.own ? left.filter(s => !shut.includes(s) && s.waterPending) : [];
      if (wait.length) { waterSaid.add(i); p.explain = (p.explain || []).concat([waterWaitWords(wait.map(s => s.name))]); }
      const open = left.filter(s => !shut.includes(s) && !wait.includes(s)); if (!open.length) return;
      const names = open.slice(0, 4).map(s => s.name).concat(open.length > 4 ? [(open.length - 4) + " more"] : []);
      p.explain = (p.explain || []).concat([(d.own ? "Also worth seeing here, not on your list: " : "Also worth seeing here, but not in today's time: ") + E.listWords(names, "and") + "."]); });
    // Never a silent gap of time either: an hour or more left at the end of a day are named as free time,
    // with the nearest trip out nobody took and why it wasn't added (it doesn't fit, or not with a safe margin).
    const hm = m => { const h = Math.floor(m / 60), r = Math.round(m % 60); return (h ? h + " h" : "") + (h && r ? " " : "") + (r ? r + " min" : ""); };
    out.forEach((p, i) => { if (!p || !p.items || p.safe || !E.fin(p.end) || !E.fin(p.endBy)) return;
      const free = p.endBy - p.end, win = wins[i]; if (free < 60 || !win) return;
      const said = (p.explain || []).join(" "); if (/free time|time left/i.test(said)) return;
      // Straight to the ship, train or plane (no sightseeing: a fly-in boarding day): the minutes to spare are the margin
      // for a late arrival or slow bags, never free time at the airport (Nov 21, Bahamas test trip: "Free time: 50 min"
      // at the airport before the ride to the ship).
      if (win.straight) { p.explain = (p.explain || []).concat([`Go straight there: the about ${hm(free)} to spare before ${E.clock(p.endBy)} are your margin for a late arrival, slow bags or traffic.`]); return; }
      const d = days[i], city = guides[d.city] || {}, from = win.head[win.head.length - 1];
      const stops = p.items.filter(x => x.t === "stop" && E.fin(x.lat)), near = [from].concat(stops);
      const away = s => Math.min(...near.map(a => tr.min(a, s)));
      const fars = (city.farther || []).filter(s => !s.town && E.fin(s.lat) && !plannedIds.has(String(s.id)) && !said.includes(s.name))
        .map(s => ({ s, need: 2 * away(s) + (s.minutes || 60) })).sort((a, b) => a.need - b.need), far = fars[0];
      // Nothing planned and no trip out to name: say why only as it is (E112, R-18), and until when the time is free (R-47).
      // "Every sight is on your other day" only when every sight of the guide here is planned on another day of the stay;
      // sights the map is still being asked about are said as waiting (above, or here on a stay of several days).
      // The free time ends when the traveler must set off (collect the bags, leave the last place, leave for the ship or
      // the airport), never at the time to be there already: on a day with a time to be back and no leave-by worked out,
      // the time is said as what it is, the time to be back.
      if (!stops.length && !far) {
        const others = (byCity.get(d.city) || []).filter(j => j !== i), rest = (city.sites || []).filter(s => !s.far && !s.quick && E.fin(s.lat) && !plannedIds.has(String(s.id)));
        // (The free-time words are a "free" note, which the Day plan leaves to its free-time row; why nothing is planned is
        // its own note, shown.)
        const words = [], L = p.leaveAt, setOff = L ? [L.last, L.bags, L.out].filter(E.fin).reduce((a, b) => Math.min(a, b), Infinity) : Infinity;
        if (!rest.length && others.length) words.push(`Nothing left to plan here: every sight in the guide for ${city.name || "this place"} is planned on your other day${others.length > 1 ? "s" : ""}.`);
        else if (win.hard && !d.own && !waterSaid.has(i) && rest.length && rest.every(s => s.waterPending)) p.explain = (p.explain || []).concat([waterWaitWords(null)]);
        const there = d.type === "embark" ? "the cruise terminal" : d.type === "port" ? "the ship" : "the " + ((E.MODES[d.mode] || E.MODES.flight).word);
        words.push(E.fin(setOff) && setOff < p.endBy ? `The day is yours until ${E.clock(setOff)}.` : win.hard ? `The day is yours: be back at ${there} by ${E.clock(p.endBy)}.` : `The day is yours until ${E.clock(p.endBy)}.`);
        p.explain = (p.explain || []).concat([words.join(" ")]); return; }
      let why = "";
      // On a day the traveler made their own, the free time is theirs: no reasons why the app didn't add a trip out.
      if (far && !d.own) why = far.need > free ? ` ${far.s.name} needs about ${hm(far.need)} there and back with the visit, more than the time left.`
        // The real reason, never a stand-in (Fable review #13: "to keep a safe margin" with over two hours free): too tight
        // to leave a safe margin, or it fits and is the traveler's to pick (the app never adds sights on its own).
        : win.hard && free - far.need < E.FILL_MARGIN ? ` ${far.s.name} needs about ${hm(far.need)} there and back with the visit, which would leave under ${E.FILL_MARGIN} min before the time to be back: too tight.`
        : win.hard ? ` ${far.s.name} (about ${hm(far.need)} there and back with the visit) fits in the time left: pick it to plan it.`
        : ` ${far.s.name} (about ${hm(far.need)} there and back with the visit) is a trip of its own: pick it for a day to plan it.`;
      if (fars[1] && !d.own) why += ` Also a trip of its own: ${fars[1].s.name}, about ${hm(fars[1].need)}.`;
      p.explain = (p.explain || []).concat([`Free time: about ${hm(free)} left after the last stop, before ${win.hard ? "the time to be back" : "the day ends"} (${E.clock(p.endBy)}). Linger where you like.${why}`]); });
    // A pick moved to another day says so only when that day really has it (Nov 22: "closed on Tuesday, so it's planned
    // on Monday" while Monday had no room for it): otherwise the day it was picked for says it didn't fit there either.
    for (const [id, m] of [...movedTo].concat(keptOff.map(m => [m.id, m]))) { const p = out[m.from], q = out[m.to]; if (!p || !p.explain) continue;
      const holds = o => !!(o && o.items && (o.items.some(x => x.t === "stop" && (String(x.id) === id || (x.includesIds || []).map(String).includes(id))) || (o.folded || []).map(String).includes(id)));
      const k = p.explain.findIndex(t => t.startsWith(m.name + (m.inside ? " is inside " : " " + moveWhy(m) + ",")));
      // The same as data, on the plan of the day the pick was moved off (movedOut: where it went, the area it stands in,
      // whether that day's plan has it, and the sentence said of it): the sights list reads it, so a sight the planner
      // keeps with its area on another day is never shown as one the day has no time for (R-21; Dec 14, the sample
      // trip: a church inside a walk planned the day before said "Needs 25 min", and its box "doesn't fit today yet"
      // above "It fits now, with 2 h 14 min to spare").
      // (to: the day's number in the trip, which is what the screens count by; here the days are the stay's own.)
      const tripDay = j => days[j] && days[j].i != null ? days[j].i : j;
      // (kind: why the day it was picked for can't have it, when it isn't kept with an area: closed, hours or dark)
      const mo = { id, to: tripDay(m.to), inside: m.inside || null, head: m.head || null, held: skip(m.to) ? null : holds(q), say: null, kind: m.inside ? null : m.kind || "closed" }; (p.movedOut = p.movedOut || []).push(mo);
      const said = () => { mo.say = k >= 0 ? p.explain[k] : null; };
      // (A day planned on its own, for the sights list's trials, has no plan of the other day to ask: the move stands as
      // said, never "it didn't fit that day" of a day that was not planned.)
      if (skip(m.to) || holds(q)) { said(); continue; }
      // Picked on another day of the stay too, and planned there: that day is named, never "it didn't fit" (Nov 23 odd-screen:
      // every sight ticked on a leaving day said two sights "didn't fit on Friday" while Thursday's plan had both).
      const other = out.findIndex((o, j) => j !== m.from && j !== m.to && holds(o));
      if (k >= 0 && other >= 0) { p.explain[k] = m.inside ? m.name + " is inside " + m.inside + ": seen on " + dayWord(other) + "." : m.name + " " + moveWhy(m) + ", and it's planned on " + dayWord(other) + "."; mo.to = tripDay(other); mo.held = true; said(); continue; }
      // With the numbers the other day's planner gave (what it needs and what was left there), never a bare "didn't fit",
      // and said of that day: the reason is the other day's own ("today's other stops", "today's plan runs"), and on this
      // day's screen "today" is this day (R-62; Dec 23, 342 trips: 48 of 51 such sentences said "today's other stops"
      // of the day they name).
      const thatDay = w => String(w).replace(/\btoday's\b/g, "that day's").replace(/\btoday\b/g, "that day");
      const qw = q && q.dropWhy && q.dropWhy[id], num = qw && /\d/.test(qw) ? " (it " + thatDay(qw) + ")" : "";
      if (k >= 0) p.explain[k] = m.inside ? m.name + " is inside " + m.inside + ", planned on " + dayWord(m.to) + ", but it didn't fit that day" + num + "." : m.name + " " + moveWhy(m) + ", and it didn't fit on " + dayWord(m.to) + ", " + openWord(m) + num + "."; said(); }
    // Every tick is answered on its own day (R-21): a sight ticked on two days and taken by the other one is named here
    // with that day, never left unsaid (odd trips, Nov 25: two churches ticked on Friday and Sunday were explained
    // only on Sunday, and Friday's screen said nothing of them).
    out.forEach((p, i) => { if (!p || !p.items || p.safe || !days[i]) return; const d = days[i], c = guides[d.city] || {}, all = [].concat(c.sites || [], c.farther || []);
      const here = new Set(); p.items.forEach(x => { if (x.t === "stop") { here.add(String(x.id)); (x.includesIds || []).forEach(y => here.add(String(y))); } });
      (p.dropped || []).concat(p.folded || []).forEach(x => here.add(String(x && x.id != null ? x.id : x)));
      for (const id of (d.selected || []).map(String)) { if (here.has(id)) continue; const sx = all.find(y => String(y.id) === id); if (!sx || !sx.name) continue;
        const nm = String(sx.name).toLowerCase(); if ((p.explain || []).some(t => String(t).toLowerCase().includes(nm))) continue;
        const holds = o => !!(o && o.items && o.items.some(x => x.t === "stop" && (String(x.id) === id || (x.includesIds || []).map(String).includes(id))));
        const on = out.findIndex((o, j) => j !== i && holds(o)), says = (o, j) => j !== i && o && (o.explain || []).some(t => String(t).toLowerCase().startsWith(nm));
        const tk = out.findIndex((o, j) => says(o, j) && (days[j].selected || []).map(String).includes(id)), told = on >= 0 ? -1 : tk >= 0 ? tk : out.findIndex(says);
        const ticked = j => (days[j].selected || []).map(String).includes(id);
        p.explain = (p.explain || []).concat([on >= 0 ? (ticked(on) ? `${sx.name} is ticked on ${dayWord(on)} too, and planned that day.` : `${sx.name} is planned on ${dayWord(on)}.`) : told >= 0 ? (ticked(told) ? `${sx.name} is ticked on ${dayWord(told)} too: see that day for why it isn't planned.` : `${sx.name}: see ${dayWord(told)} for why it isn't planned.`) : `${sx.name} is ticked but isn't planned today.`]); } });
    // R-56: a day out the app chose says the place's main sights fit on the stay's other days only when they do: every
    // must-see sight of the place that the traveler's preferences allow is planned on a day of the stay, as a stop or seen
    // inside one. Otherwise the day names the ones planned on no day, and how to take the day back. (Dec 25, 300 odd trips:
    // 9 of the 16 days out said so while a must-see was planned on no day; a three-day stay in a capital gave its one full
    // day to a day out and left its cathedral, its palace, its opera and two great museums on no day.) A day planned alone
    // for the quick checks has no other day planned to read: its words stay as they are, and it is never the day shown.
    if (only < 0) dayOutSaid.forEach((o, i) => { const p = out[i]; if (!p || !p.explain) return; const k = p.explain.indexOf(o.say); if (k < 0) return;
      const seen = new Set(); (byCity.get(o.key) || []).forEach(j => { const q = out[j]; if (!q || !q.items) return;
        q.items.forEach(x => { if (x.t === "stop" && x.id != null) { seen.add(String(x.id)); (x.includesIds || []).forEach(y => seen.add(String(y))); } });
        (q.folded || []).forEach(y => seen.add(String(y && y.id != null ? y.id : y))); });
      const miss = ((guides[o.key] || {}).sites || []).filter(s => s.mustSee && !s.far && E.allowed(s, prefs, null, null) && !seen.has(String(s.id)));
      if (miss.length) p.explain[k] = "A day trip to " + o.place + ". Not planned on your other days in " + o.town + ": " + E.listWords(miss.map(s => s.name), "and") + ". Pick " + (miss.length > 1 ? "them" : "it") + " for this day if you'd rather spend it in " + o.town + "."; });
    // A sight offered for free time is never one planned on any day.
    out.forEach(p => { if (p && p.suggest) p.suggest = p.suggest.filter(x => !plannedIds.has(String(x.id))); });
    // Each thing said once.
    out.forEach(p => { if (p && p.explain) p.explain = p.explain.filter((t, k, a) => a.indexOf(t) === k); });
    // Each line's kind, for the screens: "act" when the traveler has something to decide or do, "free" for the time left,
    // "info" for the rest. Read from the planner's own sentences, in one place.
    out.forEach(p => { if (p && p.explain) p.explainKind = p.explain.map(E.explainKind); });
    return out;
  };
  // R-43: locking a day (the heart) changes no plan. The trip is first planned as if nothing were locked: a locked day
  // whose plan is still what it showed when locked (the same stops in the same order, the same places to eat) is that
  // plan, so the tap itself can never change a day. Only a locked day whose plan has drifted (new guide data, ride times,
  // another day's change) is planned again from its lock (planAllRaw's pins), and then again for any locked day that pin
  // moved, a few rounds at most. Each locked day's plan says whether it was kept as locked (lockKept) or held by its pins.
  const lockSame = (p, L) => { if (!p || p.error || !p.items) return false;
    const st = p.items.filter(x => x.t === "stop").map(x => String(x.id)), want = (L.order || []).map(String);
    if (st.length !== want.length || st.some((x, k) => x !== want[k])) return false;
    const eat = m => p.items.filter(x => (m === "Lunch" ? x.t === "meal" && x.meal === "Lunch" : x.t === "evening" || (x.t === "meal" && x.meal === "Dinner")) && !x.packed && !x.onBoard).map(x => E.eatKey(x.name || "")).sort().join("|");
    const had = m => ((L.meals || {})[m] || []).map(n => E.eatKey(n)).sort().join("|");
    // Lunch in the same place among the stops (the stop it follows, "^" before the first), when the lock says where.
    const lunchAt = () => { const its = p.items, k = its.findIndex(x => x.t === "meal" && x.meal === "Lunch" && !x.packed && !x.onBoard && x.name); if (k < 0) return null; const prev = its.slice(0, k).filter(x => x.t === "stop" && x.id != null).pop(); return prev ? String(prev.id) : "^"; };
    if (L.lunchAt != null && lunchAt() !== String(L.lunchAt)) return false;
    return !L.meals || (eat("Lunch") === had("Lunch") && eat("Dinner") === had("Dinner")); };
  const planAll = bucket => {
    const days = bucket.days || [], lockOf = d => d && d.locked && Array.isArray(d.locked.picks) ? d.locked : null;
    if (!days.some(lockOf)) return planAllRaw(bucket);
    const held = new Set(), run = () => planAllRaw(Object.assign({}, bucket, { days: days.map((d, i) => held.has(i) || !d.locked ? d : Object.assign({}, d, { locked: null })) }));
    let out = run();
    for (let round = 0; round < 4; round++) {
      const drift = days.map((d, i) => i).filter(i => lockOf(days[i]) && !held.has(i) && !lockSame(out[i], days[i].locked));
      if (!drift.length) break; drift.forEach(i => held.add(i)); out = run();
    }
    out.forEach((p, i) => { if (p && lockOf(days[i])) { p.lockKept = !held.has(i); p.lockHeld = held.has(i); } });
    return out;
  };
  // The whole trip, place by place. Days in different places share nothing (a sight, a place to eat and a day trip
  // belong to one place; places that share a sight, like two ports with the same day trip, are planned together), so
  // each place's days are planned on their own and kept: a change on one day replans only the days of its place, and
  // checking whether a sight fits (the Sights list asks for every sight after every tick) replans one place, not the
  // whole trip. Kept plans are reused only when everything they were made from is the same, ride answers included.
  // A day planned alone keeps its plans apart, so the Sights list's many quick checks never push out the whole plans.
  const kept = new Map(), keptAlone = new Map(), KEEP = 30;
  // The guides one day is planned from: its own place's and those of places sharing a sight with it (planned together).
  // A day planned alone needs no other guide, so the app copies no other.
  E.citiesFor = (bucket, i) => {
    const all = bucket.cities || {}, own = ((bucket.days || [])[i] || {}).city; if (own == null || !all[own]) return all;
    const idsOf = c => [].concat(c.sites || [], c.farther || []).map(x => String(x.id)), mine = new Set(idsOf(all[own])), keep = { [own]: all[own] };
    for (let grew = true; grew;) { grew = false;
      for (const [k, c] of Object.entries(all)) if (!keep[k] && idsOf(c).some(id => mine.has(id))) { keep[k] = c; idsOf(c).forEach(id => mine.add(id)); grew = true; } }
    return keep;
  };
  // The ride choices that can touch a group of places: a choice holds for a ride between its two spots, or one close enough
  // to it (E.nearRide, at most 5 km off at each end), and every ride the group plans is between places its own facts
  // name. So a choice with an end more than 6 km from every spot in the group can't change its plans, and a ride chosen in
  // one city no longer re-plans every other city of the trip (tap speed, Nov 23: a tick in one port re-planned all 21 days).
  // When the trip has choices but none here, one that matches no ride is kept, so the group is planned the same two-step
  // way (plain rides first) as before.
  const groupModes = (modes, sub) => {
    const keys = Object.keys(modes); if (!keys.length) return modes;
    const pts = []; const seen = new Set(), dig = (x, depth) => { if (!x || typeof x !== "object" || depth > 12 || seen.has(x)) return; seen.add(x);
      if (Array.isArray(x)) { for (const y of x) dig(y, depth + 1); return; }
      if (x.lat != null && x.lng != null && E.fin(x.lat) && E.fin(x.lng)) pts.push({ lat: +x.lat, lng: +x.lng });
      for (const k in x) if (typeof x[k] === "object") dig(x[k], depth + 1); };
    // (the trip-wide lists of road times, piers and ferry links name every city's spots: a ride from one of them starts at a
    // place of the group's own, so only the group's own facts are read)
    for (const k in sub) if (!["legModes", "legs", "piers", "ferryLinks", "transit", "old", "answers"].includes(k)) dig(sub[k], 1);
    const kmLat = 6371 * Math.PI / 180, near = q => pts.some(p => Math.abs(p.lat - q.lat) * kmLat <= 6.5 && E.hav(p, q) <= 6);
    const out = {}; let n = 0;
    for (const k of keys) { const v = k.split(",").map(Number);
      // (a key that isn't four numbers is matched only exactly: kept as it is)
      if (!(v.length === 4 && v.every(isFinite)) || (near({ lat: v[0], lng: v[1] }) && near({ lat: v[2], lng: v[3] }))) { out[k] = modes[k]; n++; } }
    if (!n) out["-"] = "-";
    return out;
  };
  E.planTrip = bucket => {
    const days = bucket.days || [], cities = bucket.cities || {}, out = new Array(days.length).fill(null);
    const ids = key => { const c = cities[key] || {}; return (c.sites || []).concat(c.farther || []).map(x => String(x.id)); };
    // Places joined when they share a sight.
    const keys = [...new Set(days.map(d => d.city))], root = new Map(keys.map(k => [k, k])), owner = new Map();
    const top = k => { while (root.get(k) !== k) k = root.get(k); return k; };
    keys.sort((a, b) => String(a).localeCompare(String(b))).forEach(k => ids(k).forEach(id => { const o = owner.get(id); if (o == null) owner.set(id, k); else { const a = top(o), b = top(k); if (a !== b) root.set(b, a); } }));
    const groups = new Map(); days.forEach((d, i) => { const g = top(d.city); if (!groups.has(g)) groups.set(g, []); groups.get(g).push(i); });
    const lines = bucket.transit && bucket.transit.length ? E.linesKey(bucket.transit) : "";
    for (const idx of groups.values()) {
      if (days.some(d => d.alone) && !idx.some(i => days[i].alone)) continue;
      const gk = [...new Set(idx.map(i => days[i].city))], sub = {};
      for (const k in bucket) if (k !== "days" && k !== "cities" && k !== "answers" && k !== "transit" && k !== "placeNotes" && k !== "travelKeep") sub[k] = bucket[k];
      sub.days = idx.map(i => days[i].i != null ? days[i] : Object.assign({}, days[i], { i }));
      sub.cities = {}; gk.forEach(k => { if (cities[k]) sub.cities[k] = cities[k]; });
      sub.placeNotes = (bucket.placeNotes || []).filter(n => idx.some(i => n.day === (days[i].i != null ? days[i].i : i)));
      if (bucket.legModes) sub.legModes = groupModes(bucket.legModes, sub);
      // R-25: a day planned alone with the ride calculator the app keeps for such plans (travelFor). A plan kept here is
      // checked again before it is used against every answer and route it read, and a shared calculator reads each one
      // once for every plan it serves (a later plan's rides come from what it kept, unread): so such a plan is neither
      // kept here nor taken from here. The app keeps its own, for as long as nothing they were made from has changed.
      if (bucket.travelKeep && typeof bucket.travelKeep === "object" && idx.some(i => days[i].alone)) {
        if (bucket.answers) sub.answers = bucket.answers; if (bucket.transit) sub.transit = bucket.transit; sub.travelKeep = bucket.travelKeep;
        const plans = planAll(sub); idx.forEach((i, k) => { const p = plans[k]; if (p) p.i = i; out[i] = p; }); continue;
      }
      const sig = JSON.stringify(sub) + "|" + lines;
      const store = idx.some(i => days[i].alone) ? keptAlone : kept;
      let got = store.get(sig);
      // R-33: a street route arriving changes the plans that read it, as a ride answer does (the street routes are a
      // function, so the signature above can't see them: live check, Nov 25, Kotor: the app held the 48 min road up the
      // mountain, and the kept plans still showed the 31 min guess). The routes read, and every route known when one near
      // was looked for, are checked again before kept plans are used.
      const R = typeof bucket.routes === "function" ? bucket.routes : null, knownSig = k => k.reduce((n, r) => n + (r && r.car ? 1 : 0) + (r && r.foot ? 1 : 0), 0), knownNow = () => R && typeof R.known === "function" ? knownSig(R.known() || []) : 0; // (routes are only ever added: their count tells)
      const routesSame = g => g.routesAsked.every(([a, b, was]) => JSON.stringify(R ? R(a, b) || null : null) === was) && (g.known == null || knownNow() === g.known);
      // R-25: a ride answer is told from a changed one by its text, and a timetable answer is long (every departure of its
      // kind with every way to go: 15 to 60 KB), written out again on every look and every ride weighed (Dec 15, the
      // release check: ticking a sight took a third longer once timetables came with the app). An app that keeps each
      // answer's text gives it instead: answers.text(a, b) is the text JSON.stringify writes for answers(a, b), kept by
      // the app while that answer stands, and asking for it counts as reading the answer. With E.textCheck set (the
      // checks), every text given is compared with the answer written out, and the ones that differ are counted.
      const T = bucket.answers && typeof bucket.answers.text === "function" ? bucket.answers.text : null, V = T && E.textCheck ? E.textCheck : null;
      const told = (a, b, r) => { if (!T) return JSON.stringify(r); const t = T(a, b); if (V) { V.n++; if (t !== JSON.stringify(r)) V.bad++; } return t; };
      const textNow = (a, b) => T && !V ? T(a, b) : told(a, b, bucket.answers ? bucket.answers(a, b) : null);
      if (got && got.asked.every(([a, b, was]) => textNow(a, b) === was) && routesSame(got)) { store.delete(sig); store.set(sig, got); }
      else {
        const asked = [], routesAsked = []; let known = null;
        if (bucket.answers) sub.answers = (a, b) => { const r = bucket.answers(a, b); asked.push([a, b, told(a, b, r)]); return r; };
        if (R) { sub.routes = (a, b) => { const r = R(a, b) || null; routesAsked.push([a, b, JSON.stringify(r)]); return r; };
          if (typeof R.known === "function") sub.routes.known = () => { const k = R.known() || []; known = knownSig(k); return k; }; }
        if (bucket.transit) sub.transit = bucket.transit;
        const plans = planAll(sub); plans.forEach((p, k) => { if (p) p.i = idx[k]; });
        got = { plans, asked, routesAsked, known }; store.set(sig, got); if (store.size > KEEP) store.delete(store.keys().next().value);
      }
      idx.forEach((i, k) => { out[i] = got.plans[k]; });
    }
    return out.map(shownWords);
  };
  // One last layer every shown word goes through, whatever source it came from (rule R-11, Nov 23: "the app is presented
  // in the language that is selected"): Greek, Cyrillic and kana put into Latin letters; a name still in another script
  // gives way to a plain word ("a local restaurant", "the stop"), never local script on screen.
  const PLAIN = { meal: "a local restaurant", stop: "the sight", travel: "the stop" };
  const WORDS = ["how", "label", "note", "why", "title", "travelNote", "where", "line", "say", "needs", "lunchNote"];
  const NAMES = ["from", "to", "townName", "station", "at"];
  const shownWords = p => {
    if (!p || typeof p !== "object") return p;
    const one = x => { if (!x || typeof x !== "object") return;
      if (typeof x.name === "string") x.name = E.say(x.name, PLAIN[x.t] || "the stop");
      if (typeof x.meal === "string") x.meal = E.say(x.meal, "Lunch");
      WORDS.forEach(f => { if (typeof x[f] === "string") x[f] = E.say(x[f]); });
      NAMES.forEach(f => { if (typeof x[f] === "string") x[f] = E.say(x[f], "the stop"); });
      if (Array.isArray(x.steps)) x.steps = x.steps.map(t => typeof t === "string" ? E.say(t) : (one(t), t));
      ["leg", "ride", "back"].forEach(f => one(x[f])); };
    (p.items || []).forEach(one);
    ["explain", "notes"].forEach(f => { if (Array.isArray(p[f])) p[f] = p[f].map(t => typeof t === "string" ? E.say(t) : t); });
    // A pick planned on another day is also told as data (movedOut: the sentence said of it, and the area it stands in),
    // which the sights list shows: the same words through the same layer, so the sentence there is word for word the one
    // on the Day plan and no area's name reaches a card in its local script (R-11; Dec 15, review of E98).
    (p.movedOut || []).forEach(m => { if (typeof m.say === "string") m.say = E.say(m.say); if (typeof m.inside === "string") m.inside = E.say(m.inside, "the sight"); });
    if (Array.isArray(p.lunchOptions)) p.lunchOptions.forEach(one);
    return p; };
})(KEngine);
