// Beta 2 engine, part 6c and 6d: fit one day. Takes the day's chosen stops, finds the best order, puts lunch where it
// falls (at a real place to eat, never one used on another day), repairs the order for opening hours, drops the least
// worth until the day fits its window, then fills spare time with the best unclaimed sights nearby. Every check is one
// walk through the clock (walkDay) with stable estimates, so the same inputs always give the same day.
(function (E) {
  const L = E.MEALS[0], D = E.MEALS[1];
  E.FILL_MARGIN = 15; // a sight the app adds on its own never brings a ship, train or plane day closer than this to its deadline
  E.IDLE_MIN = 20; // R-52: this many minutes of waiting (a door not open yet, an early lunch) and the day looks for an order with less
  E.IDLE_MAX = 60; // R-52: a sight the traveler didn't pick never keeps them waiting this long at its door: it gives way
  E.IDLE_RIDE = 15; // R-52: an order taken to fill a wait rides at most this many minutes more (a pause over a coffee beats a long ride)
  // R-52: every minute of a timed day (c: { seq, r }) spent waiting: at a stop's door, before a meal's hour, for a boat.
  // Never the wait at the day's first stop when only the way there comes before it: the day then starts later (95-plan.js,
  // "opens at 9:00 am, so the day starts at 8:50 am"), and a later start is no dead time (Dec 13: counted as a wait, it
  // sent a ship day out an hour sooner to walk an old-town street at 7:56 am, apart from the chapel inside it).
  const lateStartAt = its => { const k = its.findIndex(x => x.t !== "start" && x.t !== "ride"); return k >= 0 && its[k].t === "stop" ? k : -1; };
  E.idleSum = c => { const its = c.r.items, ls = lateStartAt(its); return its.reduce((a, x, k) => a + (k === ls ? 0 : x.t === "stop" || x.t === "ride" ? x.wait || 0 : x.t === "meal" ? x.early || 0 : 0), 0); };
  // R-52: the waits of E.IDLE_MIN minutes or more in the middle of a timed day, each one a stretch of free time on the
  // screen: at a stop's door, or before lunch. Each: { w: its minutes, stop: it is at a stop's door (else before lunch),
  // before: the id of the stop it comes before (the stop waited for, or the first stop after lunch; null: none) }.
  E.idleList = c => { const its = c.r.items, ls = lateStartAt(its), out = [];
    its.forEach((x, k) => { const w = k === ls ? 0 : x.t === "stop" ? x.wait || 0 : x.t === "meal" ? x.early || 0 : 0; if (w < E.IDLE_MIN || !E.fin(x.at)) return;
      const nx = x.t === "stop" ? x : its.slice(k + 1).find(z => z.t === "stop" && z.id != null); out.push({ w, stop: x.t === "stop", before: nx ? nx.id : null }); });
    return out; };
  // R-52: how many such stretches a day has. Waiting that can't be planned away is better spent in one stretch than in
  // two (Dec 13: a pick that opens at 4:00 pm left 1 h 14 min free before lunch and 2 h before its door; with the
  // morning's stops all before lunch it is one free afternoon, long enough for a swim).
  E.idleBlocks = c => E.idleList(c).length;
  // R-52: what a day with less waiting (c) must keep, beside the day it would replace (cur, the same stops), to be taken
  // for the wait alone: nobody late, the day ending in time and no later, lunch kept at its length and no later past its
  // latest hour, a booked table or a meal time the traveler set reached no later (its few minutes of grace are for the
  // street, never for one more sight), no visit cut for it, no two neighbours newly split (R-44), at most E.IDLE_RIDE
  // minutes more riding, and E.IDLE_MIN minutes or more of the waiting gone, or the waiting left in fewer stretches
  // (E.idleBlocks). Never the cost's own trade of riding against waiting: a traveler would rather linger over a coffee
  // than ride half an hour more to skip the pause.
  const pinnedAt = c => c.r.items.reduce((a, x) => a + (x.t === "meal" && x.pinned && E.fin(x.at) ? x.at : 0), 0), stopsOf = c => c.seq.filter(x => !x.mealOf);
  E.fillsWait = (c, cur) => !(c.r.late > cur.r.late) && !(c.r.over > cur.r.over) && !(c.noLunch && !cur.noLunch) && (c.r.lunchShort || 0) <= (cur.r.lunchShort || 0) && (c.r.mealPen || 0) <= (cur.r.mealPen || 0) && (c.r.visitCut || 0) <= (cur.r.visitCut || 0)
    && E.lunchLateBy(c) <= E.lunchLateBy(cur) && pinnedAt(c) <= pinnedAt(cur) && c.r.end <= cur.r.end && c.r.rideMin <= cur.r.rideMin + E.IDLE_RIDE && (E.idleSum(cur) - E.idleSum(c) >= E.IDLE_MIN || E.idleBlocks(c) < E.idleBlocks(cur)) && !(E.splitNeighbours && E.splitNeighbours(stopsOf(c)) && !E.splitNeighbours(stopsOf(cur)));
  const eatKeys = new Map(); // the same names are keyed again and again while a day is planned
  // A place to eat's filing key, from its name: never empty for a named place (R-11, Nov 25). A name in Greek, Cyrillic
  // or kana is read in Latin letters first; one in any other script files under the name as written. Before this, every
  // such name gave the same empty key: 131 of the map's places to eat in the saved places files shared one id and one
  // set of opening hours, and the trip's "used once" list let only one of them ever be a lunch.
  E.eatKey = name => { const n = String(name || ""); let k = eatKeys.get(n); if (k === undefined) { if (eatKeys.size > 50000) eatKeys.clear(); k = E.latin(n).toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim(); if (!k) k = n.trim().toLowerCase(); eatKeys.set(n, k); } return k; };
  // Penalty of a timed day: running past the end is worst, then stops reached after their last entry, then a late lunch.
  // A minute riding weighs like a minute waiting (Nov 19, Richard's day trip crossed the same stretch three times: at a tenth
  // of a wait, a long crossing was "cheaper" than a few minutes waiting for a gate to open).
  // Lunch late in the afternoon is a cost of its own (Round 1 part 3: with eight picks lunch slid to 2:10 and 2:50 pm while
  // another order of the same picks had it before 1:30): each minute lunch starts after E.LUNCH_BY weighs a little less than a
  // minute riding, so the order and the gap for lunch keep it near midday unless that costs a lot of travel.
  E.LUNCH_BY = 14 * 60;
  // Lunch never starts after 2:30 pm because of a stop the traveler didn't add themselves (Dec 3 2026, E83: with a museum's
  // real opening time, a Dubai day kept all seven ticked sights and moved lunch to 3:10 pm). Past this, a stop gives way
  // (the same order as for a day with no room for lunch) when giving it up brings lunch earlier; a late lunch stays only when
  // nothing the app may move would help (a ship in at 1 pm, a day of the traveler's own picks).
  E.LUNCH_LATEST = 14 * 60 + 30;
  E.lunchLateBy = c => { const m = c && c.r && c.r.items.find(x => x.t === "meal" && x.meal === "Lunch" && !x.pinned && !x.chosen && E.fin(x.at)); return m ? Math.max(0, m.at - E.LUNCH_LATEST) : 0; };
  // A minute waited weighs less than a minute on the move (R-52, Dec 13). At the same weight, a day with time to spare
  // (a pick that opens at 4:00 pm, a short list done before lunch) cost the same however its stops were ordered, each
  // minute walked being a minute not waited: a day went old town, museum at the far end, back to the windmills, lunch,
  // back to the church, 1 h 41 min on foot where the loop takes 1 h 11. Now the shorter way wins, and a wait is worth
  // riding more to avoid only up to about two thirds of its length (the same measure as E.IDLE_RIDE for E.IDLE_MIN).
  E.WAIT_COST = 0.35;
  const penalty = E.dayCost = r => r.over * 1000 + r.late * 500 + (r.mealPen || 0) * 4 + r.waits * E.WAIT_COST + r.end * 0.01 + r.rideMin * 0.5 + (r.lunchLate || 0) * 0.4 + (r.lunchShort || 0) * 0.45 + (r.visitCut || 0);
  function walk(seq, win, ctx, from) {
    // A sight's hours for the day are read once and kept for the day's other tries (the timeline only reads them; planning time, Nov 23).
    if (ctx.siteDay && ctx.sdFor !== ctx.siteDay) { const f = ctx.siteDay, m = new Map(); ctx.sdFor = f; ctx.sdKept = id => { if (m.has(id)) return m.get(id); const v = f(id); m.set(id, v); return v; }; }
    const r = E.walkDay(seq, win, ctx.tr.estimate, ctx.siteDay && ctx.sdKept, from);
    // The day's meal sums in one pass over its items (each the same sum, in the same order, as a pass of its own).
    let lateMeal = 0, mealPen = 0, lunchLate = 0, lunchShort = 0, visitCut = 0;
    for (const x of r.items) {
      const lm = x.lateMeal || 0; lateMeal += lm;
      // A meal at a time the traveler set is held like a booked table: being late for it costs ten times as much.
      mealPen += lm * (x.pinned ? 10 : 1);
      if (x.t !== "meal" || x.meal !== "Lunch") continue;
      if (!x.pinned && E.fin(x.at)) lunchLate += Math.max(0, x.at - E.LUNCH_BY);
      // A lunch made shorter than a sit-down lunch is a real loss, not a few minutes saved (Nov 23: with an hour to spare at the
      // end of the day, the order that squeezed lunch to 35 min to fit one more square won over the order that kept a full lunch
      // and ended later, and a day with a short lunch and the time to spare now looks for an order that gives it back): each minute lunch loses weighs about as much as a minute riding.
      if (!x.booked && !x.chosen && !x.packed && x.min > 0) lunchShort += Math.max(0, E.MEALS[0].len - x.min);
    }
    // ...and never at a visit's cost: minutes a visit gives up for lunch weigh more than minutes of lunch (a visit cut in half
    // to keep a full lunch is worse than a quick lunch).
    for (const x of seq) if (x && x.lunchCut) visitCut += x.lunchCut;
    r.lateMeal = lateMeal; r.mealPen = mealPen; r.lunchLate = lunchLate; r.lunchShort = lunchShort; r.visitCut = visitCut;
    return r;
  }
  // Lunch belongs in a day whose sightseeing runs at least four hours and through the middle of the day.
  // A day wants lunch when it is out over lunchtime: at least two hours of sightseeing, with room in the lunch hours for at
  // least a short lunch (Nov 19, Richard: a day landing at the airport and out from 13:40 still gets lunch).
  const lunchWanted = E.lunchWanted = win => { const from = win.sightFrom || win.start, to = E.fin(win.sightTo) ? win.sightTo : win.endBy, L = E.MEALS[0];
    return to - from >= 120 && Math.min(to, L.to) - Math.max(from, L.from) >= E.TO_GO + 10; };
  // ONE hours rule for places to eat and sights alike (Nov 19 fold: lunch had its own "shut" flags and its own lunch-hour
  // spans beside the sights' hours). A place's facts for the date are { closed, oh } read the same way as a sight's; it
  // is shut for a meal when E.closedForDay says so over the meal's hours, and its timing uses E.hoursFit (part 2).
  E.eatShut = (f, label) => { const m = E.MEALS.find(x => x.label === label) || E.MEALS[0]; return E.closedForDay(f, { start: m.from, endBy: m.to }, m.quick); };
  // The nearest few real places to eat around a point that are open for this meal today and not used on another day.
  function eatsNear(p, ctx, meal, n) {
    // Within one day the list of places to eat and the ledger don't change, so each point is worked out once.
    if (!ctx.eatMemo) {
      ctx.eatMemo = new Map();
      ctx.eatList = ctx.eats.filter(r => E.fin(r.lat) && E.fin(r.lng) && !r.drop && E.mealPlace(r) && E.readable(E.latin(r.name))).map(r => { // only a name the traveler can read
        const k = E.eatKey(r.name), f = ctx.eatFacts[k] || ctx.eatFacts[r.name && r.name.toLowerCase()] || {};
        return { r, k, f };
      });
    }
    const key = meal + n + "@" + p.lat + "," + p.lng, got = ctx.eatMemo.get(key); if (got) return got;
    // Which places are open for this meal and free today doesn't depend on the point either: worked out once per meal
    // (speed, Nov 24: this scan ran for every point of every trial plan on Choose sights).
    if (!ctx.eatOpen) ctx.eatOpen = new Map();
    let open = ctx.eatOpen.get(meal);
    // A locked day (R-43) eats where it showed when locked: only those places are weighed for that meal (none: a lunch brought).
    const held = ctx.eatHeld ? ctx.eatHeld[meal] || new Set() : null;
    if (!open) { open = ctx.eatList.filter(x => !(E.eatShut(x.f, meal) || (meal !== "Lunch" && (x.r.townLunch || x.r.inTown))) && ctx.ledger.eatFree(x.k, ctx.dayIdx) && (!held || held.has(x.k)))
      .map(x => ({ x, add: (x.r.fromMap ? 0.4 : 0) + (E.cafeName(x.r) ? 0.6 : 0) })); ctx.eatOpen.set(meal, open); }
    const out = [];
    const bLat = 1.5 / 110, bLng = 1.5 / (110 * Math.max(0.05, Math.cos(p.lat * Math.PI / 180))); // only places within 1.5 km are kept
    for (const { x, add } of open) { if (Math.abs(x.r.lat - p.lat) > bLat || Math.abs(x.r.lng - p.lng) > bLng) continue; out.push({ r: x.r, k: x.k, d: E.hav(p, x.r) + add }); } // a guide place to eat first, a map one when it is nearer the way
    out.sort((a, b) => a.d - b.d || a.k.localeCompare(b.k));
    const res = out.slice(0, n).filter(x => x.d <= 1.5);
    ctx.eatMemo.set(key, res); return res;
  }
  // The traveler's own say on a meal (d.mealPrefs.Lunch / .Dinner): skip it, a time to hold ("13:30"), or the place.
  // A set time becomes a ten-minute window from that time; a chosen place is the only one tried, and when the guide
  // lists a place of the same name within 200 m, the guide's entry (with its facts) is the one used.
  // ONE meal input from the day: the traveler's say on each meal (d.mealPrefs: place, time, skip) with any table they booked
  // (d.booked: its place at its time) taking that meal's place and time.
  E.mealInput = d => { const out = Object.assign({}, (d && d.mealPrefs) || {});
    ((d && d.booked) || []).forEach(b => { if (!b || !b.label || !E.fin(b.from) || !b.place || !E.hasPos(b.place)) return;
      out[b.label] = { pick: { name: b.place.name || "Your table", lat: b.place.lat, lng: b.place.lng }, at: String(Math.floor(b.from / 60)).padStart(2, "0") + ":" + String(b.from % 60).padStart(2, "0"), booked: true }; });
    return out; };
  E.mealPlan = (ctx, label) => {
    const p = (ctx.mealPrefs || {})[label] || {}, base = label === "Lunch" ? L : D, at = E.toMin(p.at);
    // A booked table is held at its own time and place, whatever its listed hours (the booking is the proof it serves then).
    const meal = E.fin(at) ? Object.freeze(Object.assign({ label, from: at, to: at + 10, len: base.len, quick: base.quick, pinned: true }, p.booked ? { booked: true } : {})) : base;
    let pick = null;
    if (p.pick && E.fin(p.pick.lat) && E.fin(p.pick.lng)) {
      const k = E.eatKey(p.pick.name), guide = (ctx.eats || []).find(r => E.eatKey(r.name) === k && E.hav(r, p.pick) <= 0.2);
      // A place the traveler chose that doesn't serve this meal that day (its listed hours): not planned there, and the plan
      // says why (Nov 19 review: a chosen restaurant skipped every check).
      const f = (ctx.eatFacts || {})[k] || {};
      if (!p.booked && E.eatShut(f, label)) return { skip: !!p.skip, meal, pick: null, pickShut: p.pick.name || "The place you chose" };
      pick = { r: guide || p.pick, k, d: 0 };
    }
    return { skip: !!p.skip, meal, pick };
  };
  // A walk timed on from another's (from: { r, k }) shares that walk's items up to there. The timeline changes one of
  // them afterwards only for a boat back that may not sail, on a day with a time to be back: it marks the stop the boat
  // leaves from (90-timeline.js). A boat back is only ever from a place across the water or reached by boat. So on such a
  // day with such a place in it (a stop, the day's start or end, or a place to eat), each order tried is timed whole.
  const wetPlace = p => !!p && (E.byBoat(p.travelNote) || E.waterOnly(p) || !!p.acrossWater), wetEats = new WeakMap();
  function sharesWalk(order, win, ctx) {
    if (!win.hard) return true;
    if (win.head.some(wetPlace) || win.tail.some(wetPlace) || order.some(wetPlace)) return false;
    const pick = ((ctx.mealPrefs || {}).Lunch || {}).pick; if (pick && wetPlace(pick)) return false;
    const eats = ctx.eats || []; let w = wetEats.get(eats); if (w === undefined) { w = eats.some(r => wetPlace(r)); wetEats.set(eats, w); }
    return !w;
  }
  E.sharesWalk = sharesWalk; // read by tools/beta2/shortcut-check.cjs
  // Best place for lunch in an ordered day: each gap, each of the nearest places to eat; the lowest penalty wins.
  // quick: a rough check while trying a candidate stop (the nearest place to eat only); the chosen day gets the full search.
  // The same order in the same day window always gets the same lunch, so each is worked out once per day (the
  // move-by-move repair and the fill try many orders more than once).
  // plain: the order's own walk with no lunch, when the caller has just timed it (the same walk: not timed twice).
  function withLunch(order, win, ctx, quick, plain) {
    if (!ctx.lunchMemo) ctx.lunchMemo = new WeakMap(); let wm = ctx.lunchMemo.get(win); if (!wm) ctx.lunchMemo.set(win, wm = new Map());
    const key = (quick ? "q" : "f") + order.map(p => p.id + ":" + p.minutes + ":" + p.lat + ":" + p.lng + ":" + (p.far ? 1 : 0) + (p.bonus ? "b" : "") + (p.along ? "a" : "")).join("|");
    let got = wm.get(key); if (!got) { if (wm.size > 20000) wm.clear(); wm.set(key, got = Object.assign(lunchFor(order, win, ctx, quick, plain), { orderIn: order })); }
    // The answer carries this call's own stops (the same places, perhaps as other objects).
    if (got.orderIn === order) return got;
    return Object.assign({}, got, { seq: got.seq.map(x => { const j = got.orderIn.indexOf(x); return j >= 0 ? order[j] : x; }) });
  }
  // ONE lunch rule (Nov 19 fold; it replaces a gap search, a separate inside-a-visit search and two acceptance tests).
  // Lunch is part of the day: a sit-down lunch (full or quick), else a timed short lunch at a real place, never only a note.
  // Every way to fit it goes into one list and passes one test:
  //   - between two stops (or before the first, or on the way back), at a place near or along the way; or
  //   - inside a long visit over lunchtime (a town, an island, a big site), the visit shortened by the lunch AND the walk
  //     to the place and back, so the day doesn't get longer (Nov 18 island day; Nov 19: a town visit refused for 13 min of walk).
  // A lunch is kept when the place is serving when you arrive, lunch starts in good time, no stop is reached late,
  // the day runs no later past its time to be back, waits stay short, and on a ship, train or plane day the safety margin
  // is untouched. The lowest cost wins: the time a visit loses weighs most, then a shorter lunch, then the detour.
  function lunchFor(order, win, ctx, quick, plain0) {
    const plain = plain0 || walk(order, win, ctx), my = E.mealPlan(ctx, "Lunch"), L = my.meal;
    // A day emptied of stops plans no lunch of its own (Nov 22 lunch audit: an emptied port day walked 25 minutes each way
    // from the ship for lunch): its free time is the traveler's, unless they chose or booked a place for lunch.
    if (my.skip || !lunchWanted(win) || (!ctx.eats.length && !my.pick) || (!order.length && !my.pick)) return { seq: order, r: plain };
    const pts = [win.head[win.head.length - 1]].concat(order), lens = [L.len, L.quick, E.TO_GO];
    // A place to eat on an island the day visits is on that island: nearer that island stop than to anything else on the
    // day's land (the start, the end, the other stops), it takes the island's facts, so the way on from it is the boat,
    // never a taxi over the sea (Nov 21 live check: lunch at an island's far end, then "Taxi or car, 24 mi" to the ship).
    const wet = p => !!p && (E.byBoat(p.travelNote) || E.waterOnly(p) || !!p.acrossWater);
    const isles = order.filter(s => wet(s) && !s.mealOf && E.fin(s.lat)), land = win.head.concat(win.tail, order.filter(s => !wet(s) && !s.mealOf)).filter(p => p && E.fin(p.lat));
    const isleOf = r => { if (!isles.length || !E.fin(r.lat)) return null; let best = null, bd = Infinity; for (const s of isles) { const d = E.hav(s, r); if (d < bd) { bd = d; best = s; } }
      return land.every(p => E.hav(p, r) > bd) ? best : null; };
    const isleFacts = r => { const s = isleOf(r); return !s ? {} : Object.assign({ travelNote: r.travelNote || s.travelNote || "", onIsle: s.id }, s.wish && !s.guideWish ? { insideWish: true } : {}, s.acrossWater ? { acrossWater: s.acrossWater } : {}, E.waterOnly(s) ? { access: s.access } : {}); };
    const mealAt = (e, len, extra) => Object.assign({ id: "eat:" + e.k, eatKey: e.k, name: E.say(e.r.name), lat: e.r.lat, lng: e.r.lng, mealOf: L, len, quick: len < L.len, toGo: len === E.TO_GO, chosen: !!my.pick, fromMap: !!e.r.fromMap, packed: !!e.r.packed, travelNote: e.r.travelNote || "",
      // A lunch to go is still bought at that place, so it waits for it to open too (Nov 23 audit: a lunch to go at 11:56
      // at a place that opens at noon).
      oh: ((ctx.eatFacts || {})[e.k] || {}).oh || null }, isleFacts(e.r), extra || {});
    // On time first (Nov 22 lunch audit: lunch at 2:40 to 3:30 pm back in town after a day out, while the town out there had
    // places to eat, or a lunch brought along would have been at 1 pm): a lunch that starts by the kitchen's last orders, at a
    // place to eat or one the traveler brings, beats any later one. Only when none is on time does a late lunch (up to an hour
    // past) count, and the day says it is late.
    // A lunch at a time the traveler set is kept like a booked table: at most 10 minutes late (Nov 23: a longer castle
    // visit pushed a 1:30 pm lunch to 1:54; the day now orders its stops around it).
    let strict = true;
    const ok = c => (L.pinned ? c.r.lateMeal <= 10 : strict ? !c.r.lateMeal : c.r.lateMeal <= E.MEAL_LATE) && !c.r.items.some(x => x.shut) && c.r.late <= plain.late && c.r.over <= plain.over
      && (c.k === order.length || c.r.waits - plain.waits <= 45)
      && !(win.hard && !c.r.over && c.r.end > plain.end && win.endBy - c.r.end < E.FILL_MARGIN);
    let best = null, tried = 0, grp = null, packedPass = false;
    // Every lunch tried is kept with where it was tried: when none is on time, the late pass weighs the same tries again
    // instead of timing the whole day for each one a second time (the same answers; planning time, Nov 23).
    const log = [];
    const offer = (seq, k, len, off, fromMap, cut) => {
      // k: where lunch goes in the day; the timing is reused from the plain day up to the first stop that changed.
      // A lunch that runs the day later past its time than the day without it is never kept, so its walk stops once it does.
      const r = walk(seq, win, ctx, Object.assign({ r: plain, k: cut ? k - 1 : k, cap: plain.over, lateCap: plain.late, noShut: true }, k === order.length ? {} : { waitFrom: plain.waits })), c = { seq, r, k, cut };
      c.pen = penalty(r) + (cut || 0) + (len === E.TO_GO ? 60 : len < L.len ? 20 : 0) + off * 1.5 + (fromMap ? 0.5 : 0);
      tried++; if (ok(c) && (!best || c.pen < best.pen - 1e-9)) best = c;
      log.push({ c, grp, full: len === L.len, packed: packedPass });
      return c;
    };
    // The late pass over the kept tries, in the same order and with the same rule as the first: once the full lunch fits
    // at a place, its shorter lunches there are not weighed; lunches brought along only when nothing else fits.
    const replay = () => { const skip = new Set();
      const run = list => list.forEach(x => { if (x.grp && skip.has(x.grp)) return; const c = x.c; if (ok(c) && (!best || c.pen < best.pen - 1e-9)) best = c;
        if (x.grp && x.full && ok(c) && !c.r.over && !c.r.late) skip.add(x.grp); });
      run(log.filter(x => !x.packed)); if (!best && !quick) run(log.filter(x => x.packed)); };
    // Between stops: the gaps near lunchtime (left from an hour and a quarter before the kitchen opens to its last orders,
    // plus the last gap before and the first after), or where the traveler put lunch on the Day plan.
    const stops = plain.items.filter(x => x.t === "stop"), dep = [win.sightFrom || win.start].concat(stops.map(x => x.at + (x.min || 0)));
    const gaps = [];
    for (let k = 0; k <= order.length; k++) if (dep[k] >= L.from - 75 && dep[k] <= L.to) gaps.push(k);
    const before = dep.map((t, k) => t < L.from - 75 ? k : -1).filter(k => k >= 0).pop(), after = dep.findIndex(t => t > L.to);
    if (before != null) gaps.push(before); if (after >= 0) gaps.push(after);
    if (ctx.lunchAt != null && !my.pick) { const k = ctx.lunchAt === "^" ? 0 : order.findIndex(s => String(s.id) === ctx.lunchAt) + 1; if (k >= 0 && (ctx.lunchAt === "^" || k > 0)) gaps.splice(0, gaps.length, k); }
    const between = () => { for (const k of [...new Set(gaps)].sort((a, b) => a - b)) {
      // Places near the stop before, near the stop after and halfway: each costs what it takes them out of their way
      // (Nov 18, a city across a bay: not back over the bridge for lunch). After the last stop: near where the day ends.
      const a = pts[k], b = order[k] || (k === order.length && win.tail.length ? win.tail[0] : null);
      const mid = b && E.fin(b.lat) ? { lat: (a.lat + b.lat) / 2, lng: (a.lng + b.lng) / 2 } : null;
      // Worked out once a place (the sort asks for each place many times; planning time, Nov 23).
      // (kept for the day's other tries too, by the two stops and the place: planning time, Nov 23)
      const om = ctx.offMemo || (ctx.offMemo = new WeakMap()); let oa = om.get(a); if (!oa) om.set(a, oa = new Map()); let offs = oa.get(b || null); if (!offs) oa.set(b || null, offs = new WeakMap());
      const offOf = e => { let v = offs.get(e.r); if (v === undefined) { v = b && E.fin(b.lat) ? E.hav(a, e.r) + E.hav(e.r, b) - E.hav(a, b) : E.hav(a, e.r); offs.set(e.r, v); } return v; };
      // The places tried in a gap are the same each time for the same two stops and the same places to eat (for the
      // quick search and the full one apart): worked out once a day (planning time, Jan 1 2027, E208).
      const cm = ctx.candMemo || (ctx.candMemo = new WeakMap()), ek = ctx.eats && typeof ctx.eats === "object" ? ctx.eats : cm; let ce = cm.get(ek); if (!ce) cm.set(ek, ce = new WeakMap());
      let ca = ce.get(a); if (!ca) ce.set(a, ca = new Map()); let cb = ca.get(b || null); if (!cb) ca.set(b || null, cb = {});
      const ck = quick ? "q" : "f", cands = my.pick ? [my.pick] : cb[ck] || (cb[ck] = [...new Map((quick ? [a] : [a, b, mid]).filter(q => q && E.fin(q.lat)).flatMap(q => eatsNear(q, ctx, "Lunch", 3)).map(e => [e.k, e])).values()]
        .sort((x, y) => offOf(x) + (x.r.fromMap ? 0.3 : 0) - offOf(y) - (y.r.fromMap ? 0.3 : 0) || x.k.localeCompare(y.k)).slice(0, quick ? 1 : 3));
      for (const e of cands) for (const len of lens) {
        grp = k + "|" + e.k;
        const c = offer(order.slice(0, k).concat([mealAt(e, len)], order.slice(k)), k, len, my.pick ? 0 : offOf(e), e.r.fromMap); grp = null;
        if (len === L.len && ok(c) && !c.r.over && !c.r.late) break; // the full lunch fits: a shorter one only costs more
      }
    } };
    // Inside a long visit over lunchtime: the visit gives up the lunch and the walk there and back. A visit keeps at least
    // 45 minutes of its own.
    // A lunch inside a visit across the water is on that island however far from the visit's own point it is: the way on
    // from it is the boat, never a taxi over the sea (Nov 21 live check: lunch at the far end of an island, then "Taxi or
    // car, 24 mi" back to the ship).
    // Last of all, only when no place to eat fits anywhere on the day: inside a long visit with no place to eat known
    // within reach (a beach park, a ranch), lunch is still a timed stop, one the traveler brings, said plainly (Nov 20,
    // the lunch goal: every day out over lunchtime has a timed lunch).
    const inside = packed => plain.items.filter(x => x.t === "stop" || x.t === "meal").forEach((st, k) => {
      const s = order[k]; if (!s || s.mealOf || st.t !== "stop" || !E.fin(s.lat)) return;
      const over = Math.min(st.at + (st.min || 0), L.to) - Math.max(st.at, L.from);
      const near = my.pick ? [my.pick] : eatsNear(s, ctx, "Lunch", quick ? 1 : 3);
      const cands = !packed ? near : near.length || my.pick || (s.minutes || 0) < 120 ? [] : [{ k: "own:" + s.id, r: { name: "A lunch you bring", lat: s.lat, lng: s.lng, packed: true } }];
      for (const len of lens) {
        if (over < len) continue;
        for (const e of cands) {
          // The lunch goes after the visit, or first thing on arriving when the visit starts near lunchtime (Nov 22 lunch
          // audit: a visit starting at 1 pm had its lunch put after it, at 3:13 pm).
          const build = (cut, first, part1) => { const v = Object.assign({}, s, { minutes: s.minutes - cut, lunchIn: len, lunchCut: cut }),
            m = mealAt(e, len, Object.assign({ inside: s.id, ...(part1 != null ? { during: s.id } : {}), insideWish: !!(s.wish && !s.guideWish), travelNote: e.r.travelNote || (E.byBoat(s.travelNote) || E.waterOnly(s) || s.acrossWater ? s.travelNote || "" : "") },
            s.acrossWater ? { acrossWater: s.acrossWater } : {}, E.waterOnly(s) && !E.byBoat(s.travelNote) ? { access: s.access } : {}));
            // In the middle of the visit: its first part, lunch, then the rest of it (one visit on the screens, see shortForm).
            if (part1 != null) return order.slice(0, k).concat([Object.assign({}, v, { minutes: part1, part: 1 }), m, Object.assign({}, v, { minutes: v.minutes - part1, part: 2 })], order.slice(k + 1));
            return order.slice(0, k).concat(first ? [m, v] : [v, m], order.slice(k + 1)); };
          if ((s.minutes || 0) - len < 45) continue;
          for (const first of st.at >= L.from - 30 ? [false, true] : [false]) {
            // First try: the visit loses the lunch itself; the walk shows as how much later the day ends. Then it loses that too.
            const r0 = walk(build(len, first), win, ctx, { r: plain, k }), cut = len + Math.max(0, Math.ceil(r0.end - plain.end));
            if ((s.minutes || 0) - cut < 45) continue;
            offer(build(cut, first), first ? k : k + 1, len, E.hav(s, e.r), e.r.fromMap, cut);
          }
          // A lunch brought along is eaten in the visit around midday, when the visit runs on past lunchtime (Nov 23 lunch
          // audit: a 5 h ranch visit from 10:30 am had its brought lunch after it, at 3:30 pm). The visit is timed in two
          // parts around it, at least 30 min each, and lunch starts by the kitchen-hours end every other lunch keeps to.
          if (e.r.packed) { const t = Math.max(st.at + 45, L.from + 30), a = Math.round((t - st.at) / 5) * 5;
            if (a >= 30 && (s.minutes || 0) - len - a >= 30 && st.at + a + len <= L.to && st.at + (s.minutes || 0) - len > L.to) offer(build(len, false, a), k + 1, len, 0, false, len); }
        }
      }
    });
    between(); inside(false); if (!best && !quick) { packedPass = true; inside(true); packedPass = false; }
    if (!best) { strict = false; replay(); }
    // R-52: the cheapest lunch can leave the day waiting where another lunch tried does not, or leave the waiting in two
    // stretches where another leaves it in one (Dec 13, a pick that opens at 4:00 pm: lunch before the last morning stop
    // left 1 h 14 min free before lunch and 2 h before the door, because the first quarter hour early for lunch weighs
    // nothing). Of the lunches that pass the same test, one with E.IDLE_MIN minutes less waiting, or the waiting in fewer
    // stretches, and nothing else worse (E.fillsWait) is taken. Never where the traveler put lunch themselves, and not
    // on the quick tries.
    if (best && !quick && ctx.lunchAt == null && E.idleBlocks(best) > 0) { let alt = null;
      for (const x of log) { const c = x.c; if (c === best || x.packed || !ok(c) || !E.fillsWait(c, best)) continue; if (!alt || c.pen < alt.pen - 1e-9) alt = c; }
      if (alt) best = alt; }
    if (best) return Object.assign({ seq: best.seq, r: best.r }, best.cut ? { lunchIn: true } : {});
    // No lunch: on a day with room it's for want of a place; otherwise the stops fill the day.
    return { seq: order, r: plain, noLunch: tried ? "time" : "place" };
  }
  // ONE test of "this fits the day", for the planner's offers, the free time and the app's site list alike (Nov 19, Richard:
  // "It doesnt have time to give me lunch but when you go into the selector, it gives me a bunch of stuff I can add"):
  // nothing past the time to be back, no stop late, the margin kept on a ship, train or plane day, and lunch still in.
  E.roomFor = (c, win) => !c.r.over && !c.r.late && (!win.hard || win.endBy - c.r.end >= E.FILL_MARGIN) && c.noLunch !== "time";
  // And an added sight fits only as the day stands: nothing on it gets shorter to make room (a visit cut, lunch made quick).
  // (Lunch may move to another place or time; it keeps its length. A visit with lunch inside it counts with that lunch.)
  E.keepsDay = (c, base) => base.seq.every(x => { const y = x.mealOf ? c.seq.find(z => z.mealOf === x.mealOf) : c.seq.find(z => !z.mealOf && String(z.id) === String(x.id));
    const own = z => (z.minutes || 0) + (z.lunchCut || 0); return x.mealOf ? !!y && y.len >= x.len : !y || own(y) >= own(x); });
  // A day that could have lunch but lost it to the stops counts as worse than a slightly later end.
  const cost = c => penalty(c.r) + (c.noLunch === "time" ? 300 : 0);
  // Order the stops for travel, then try every single move for a better timed day (opening hours, lunch).
  // The out-of-town stops sit together at the start or the end of the day.
  const blockAtEnd = o => { const f = o.map(s => !!s.far), n = f.filter(Boolean).length; return f.slice(0, n).every(Boolean) || f.slice(o.length - n).every(Boolean); };
  // quick: skip the move-by-move repair (used to test a candidate; the day is repaired once it is chosen).
  // The order of the stops is decided with the usual ride times (no ride choices), then timed with the traveler's choices.
  // The traveler's own order (dragged on the Day plan) holds as they set it (Nov 19, Richard: "drag to reorder is not
  // allowing you to drop it where you want it": the app kept planning its own order). A stop not in their list (added
  // since) goes where it adds the least riding. If their order doesn't fit, a stop drops, never the time back.
  function ownOrder(stops, win, ctx) {
    const ids = ctx.ownOrder, at = id => ids.indexOf(String(id)), from = win.head[win.head.length - 1], to = win.tail.length ? win.tail[0] : null;
    const order = stops.filter(s => at(s.id) >= 0).sort((a, b) => at(a.id) - at(b.id));
    for (const s of stops.filter(s => at(s.id) < 0).sort(E.byId)) { let bk = order.length, bc = Infinity;
      for (let k = 0; k <= order.length; k++) { const p = k ? order[k - 1] : from, q = order[k] || to; const c = ctx.tr.min(p, s) + (q ? ctx.tr.min(s, q) - ctx.tr.min(p, q) : 0); if (c < bc - 1e-9) { bc = c; bk = k; } }
      order.splice(bk, 0, s); }
    return withLunch(order, win, ctx);
  }
  function arrange(stops, win, ctx, quick, start, asIs) {
    if (ctx.ownOrder) return ownOrder(stops, win, ctx);
    const pt = ctx.tr.plainTr && ctx.tr.plainTr();
    if (!pt) return arrangeBy(stops, win, ctx, quick, start, asIs);
    // Its own lunch memo: a day timed by the plain rides is never reused as the day timed by the traveler's choices (Nov 19:
    // the train picked for a day trip was planned as a taxi, with no word why, when the plain day was worked out first).
    const pctx = Object.assign({}, ctx, { tr: pt, lunchMemo: ctx.plainLunchMemo || (ctx.plainLunchMemo = new WeakMap()) }), got = arrangeBy(stops, win, pctx, quick, start, asIs);
    const byId = new Map(stops.map(s => [String(s.id), s])), order = got.seq.filter(x => !x.mealOf).map(x => byId.get(String(x.id)) || x);
    // The lunch place too is the plain day's, while it still fits with the rides picked: a ride the traveler picks changes the
    // clock, never where lunch is, so the ride (and the choice on it) stays where it was (Nov 20 sweep: picking the light rail
    // back from an excavation site moved lunch next door, and the picked ride, now from another place, was quietly lost).
    const pm = got.seq.find(x => x.mealOf && x.eatKey), own = (ctx.mealPrefs || {}).Lunch;
    if (pm && !(own && (own.pick || own.skip || own.at))) { const only = (ctx.eats || []).filter(r => E.eatKey(r.name) === pm.eatKey);
      if (only.length) { const c = withLunch(order, win, Object.assign({}, ctx, { eats: only, lunchMemo: ctx.hintMemo || (ctx.hintMemo = new WeakMap()) }), quick); if (!c.noLunch && !c.r.over && !c.r.late) return c; } }
    return withLunch(order, win, ctx, quick);
  }
  // The orders the planner starts from (the best order for travel; with a trip out of town, that trip first and last), and
  // whether any of them, or any single move or reversed run of one (up to 3 places), has no stop late and the day not over,
  // timed with no lunch.
  function firstOrders(stops, win, ctx) {
    const from = win.head[win.head.length - 1], to = win.tail.length ? win.tail[0] : null, om = ctx.tr.orderMin || ctx.tr.min, out = [E.bestOrder(stops, from, to, om)];
    const far = stops.filter(s => s.far), near = stops.filter(s => !s.far);
    if (far.length && near.length) { const f = E.bestOrder(far, from, null, om), n = E.bestOrder(near, from, null, om);
      out.push(f.concat(E.bestOrder(near, f[f.length - 1], to, om)), n.concat(E.bestOrder(far, n[n.length - 1], to, om))); }
    return out;
  }
  function someOrderFits(stops, win, ctx) {
    const tol = (win.hard || win.strict ? 0 : 5) + 10, reach = 3;
    const fits = o => { const r = walk(o, win, ctx, { cap: tol }); return r.end - win.endBy <= tol && r.items.every(x => x.t === "ride" ? !x.noRun : !x.late || (x.t === "stop" && x.min >= 45 + E.TO_GO)); };
    for (const order of firstOrders(stops, win, ctx)) {
      if (fits(order)) return true;
      for (let i = 0; i < order.length; i++) for (let j = 0; j < order.length; j++) {
        if (i === j || j === i - 1 || Math.abs(i - j) > reach) continue;
        const o = order.slice(); const [x] = o.splice(i, 1); o.splice(j, 0, x); if (fits(o)) return true; }
      for (let i = 0; i < order.length - 2; i++) for (let j = i + 2; j < order.length && j - i <= reach; j++) if (fits(order.slice(0, i).concat(order.slice(i, j + 1).reverse(), order.slice(j + 1)))) return true;
    }
    return false;
  }
  function arrangeBy(stops, win, ctx, quick, start, asIs) {
    const from = win.head[win.head.length - 1], to = win.tail.length ? win.tail[0] : null;
    const om = ctx.tr.orderMin || ctx.tr.min; let order = E.bestOrder(stops, from, to, om);
    // A trip out of town is one block, first or last in the day, never wedged between sights in town.
    const far = stops.filter(s => s.far), near = stops.filter(s => !s.far);
    if (far.length && near.length) {
      const farFirst = E.bestOrder(far, from, null, om), a = farFirst.concat(E.bestOrder(near, farFirst[farFirst.length - 1], to, om));
      const nearFirst = E.bestOrder(near, from, null, om), b = nearFirst.concat(E.bestOrder(far, nearFirst[nearFirst.length - 1], to, om));
      const ca = withLunch(a, win, ctx, quick), cb = withLunch(b, win, ctx, quick);
      order = cost(ca) <= cost(cb) ? a : b;
    }
    // start: an order to start from in place of these (E163: the day's own order with one more stop in its best place);
    // everything below is done to it the same way, but for asIs: then it is not mended move by move (below).
    if (start) order = start;
    // The move-by-move repair (skipped when quick): run when the order is late, over, short of lunch or lunch time, or
    // (R-52, no dead time; only when asked for, ctx.fillWaits: the day-fit asks once, for the day as it ends up, so the
    // many trial fits on the way cost nothing more) leaves the traveler waiting: E.IDLE_MIN minutes or more at a door not
    // open yet or before lunch, while another order of the same stops may fill that time (Dec 12 guide read of Richard's
    // own trip: two silent hours at a museum's door on an arrival day with a market and a palace still to come; 1 h 23 min
    // of "free time" before an 11:45 lunch with the old town planned after it. The cheapest route was never questioned:
    // a wait made no repair run). The wait at the day's first stop is a later start and never counts (E.idleList).
    // asIs: the order given is not mended move by move (R-25, Dec 27 2026: the day's own order, mended when that day was
    // made, with one more stop in its best place; the day ordered again from the cheapest route, mended in full, is
    // weighed beside it, inOwn below).
    const needs = c => !quick && !asIs && (c.r.late || c.r.over || c.noLunch === "time" || (c.r.lunchShort > 0 && win.endBy - c.r.end >= c.r.lunchShort) || (!!ctx.fillWaits && E.idleBlocks(c) > 0));
    // idle (R-52): the repair was called only for a wait. Then only the moves that touch the wait are tried: a later stop
    // (or the run of neighbours it stands in) brought forward to just before it, or the stop waited for pushed back
    // behind a later one (a day of ten stops has ninety single moves, each a day planned again with its lunch; the few
    // that touch the wait are the ones that help). One is taken by the rule (E.fillsWait), never by the cost.
    function repair(order, cur, together, idle) { let pen = cost(cur);
      // Each pass tries every single move from the same order and takes the best one (Nov 19: the first move that fixed a
      // late museum was taken, a sight beside the first stop sent across town and back, when swapping two museums was better).
      // A day of more than 10 stops tries each stop up to 3 places either way, in one pass (Nov 22 odd-trips run: a leaving day
      // with 18 picks tried a thousand lunches per repair and took seconds; a move across a long day is never the fix).
      const many = order.length > 10, reach = many ? 3 : Infinity;
      for (let pass = 0; pass < (many ? 1 : 3); pass++) {
        let best = null;
        // Each single move of one stop, and each reversed run of stops (a loop walked the other way round fixes a late
        // museum without sending a sight across town and back: phone trip check, Nov 23, a full port day zig-zagged).
        const cands = [], at = idle ? E.idleList(cur) : null;
        if (idle && !at.length) break; // no wait left to fill
        if (at) { const seen = new Set([order.map(s => s.id).join("|")]), add = o => { const k = o.map(s => s.id).join("|"); if (!seen.has(k)) { seen.add(k); cands.push(o); } };
          // One stop moves, or the run of neighbours it stands in moves as one (R-44: two sights a short walk apart are
          // never split to fill a wait, so they go together; a day whose first door opens late with two old-town sights
          // side by side at the end takes both first).
          const side = (p, q) => E.hasPos(p) && E.hasPos(q) && E.hav(p, q) <= E.NEIGHBOUR_KM;
          const run = (k, lo) => { let a = k, b = k; while (a > lo && side(order[a - 1], order[a])) a--; while (b < order.length - 1 && side(order[b], order[b + 1])) b++; return [a, b]; };
          const move = (a, b, to) => { const o = order.slice(), g = o.splice(a, b - a + 1); o.splice(to > a ? to - g.length : to, 0, ...g); return o; }; // the stops a..b placed before the stop now at `to`
          for (const x of at) { const w = order.findIndex(s => String(s.id) === String(x.before)), from = w < 0 ? order.length : w, first = from + (x.stop ? 1 : 0);
            for (let i = first; i < order.length; i++) { add(move(i, i, from)); const [a, b] = run(i, first); if (b > a) add(move(a, b, from)); }
            if (x.stop && w >= 0) { const [a, b] = run(w, 0); for (let j = w + 2; j <= order.length; j++) add(move(w, w, j)); if (b > a) for (let j = b + 2; j <= order.length; j++) add(move(a, b, j)); } } }
        else for (let i = 0; i < order.length; i++) for (let j = 0; j < order.length; j++) {
          if (i === j || j === i - 1 || Math.abs(i - j) > reach) continue; // moving to just before the previous is the same as moving that one after
          const o = order.slice(); const [x] = o.splice(i, 1); o.splice(j, 0, x); cands.push(o); }
        const nMoves = cands.length;
        // Each order tried is timed on from where it first differs from the order it is tried against: the walk up to there
        // is that order's own (planning time, Dec 23: the same answers, the first stops of each order not timed again).
        const base = sharesWalk(order, win, ctx) ? walk(order, win, ctx) : null, from0 = o => { let d = 0; while (d < o.length && o[d] === order[d]) d++; return d; };
        if (!at) for (let i = 0; i < order.length - 2; i++) for (let j = i + 2; j < order.length && j - i <= reach; j++) cands.push(order.slice(0, i).concat(order.slice(i, j + 1).reverse(), order.slice(j + 1)));
        for (const [ci, o] of cands.entries()) {
          if (far.length && near.length && !blockAtEnd(o)) continue;
          // Neighbours side by side (R-44): an order made to keep two picks a short walk apart together is repaired
          // only by moves that keep them together (the day then weighs it against the cheapest order, below). That is
          // known from the order alone, so such an order is passed over before it is timed (planning time, Jan 1 2027, E208).
          if (together && E.splitNeighbours(o)) continue;
          // Lunch only adds time, so an order already later or later at a last entry without lunch can't win.
          const bare = walk(o, win, ctx, Object.assign(base ? { r: base, k: from0(o) } : {}, { cap: cur.r.over, lateCap: cur.r.late }, ci >= nMoves ? { rideCap: cur.r.rideMin + 1 } : {})); if (bare.over > cur.r.over || bare.late > cur.r.late || (ci >= nMoves && bare.rideMin > cur.r.rideMin + 1)) continue;
          // (the walk just timed, cut short by none of its limits, is this order's walk with no lunch: lunch is worked out from it)
          const c = withLunch(o, win, ctx, false, bare), p = cost(c);
          // A reversed run is taken only when it rides no more than the order it replaces (it is there to undo a zig-zag).
          if (ci >= nMoves && c.r.rideMin > cur.r.rideMin + 1) continue;
          // R-52: an order tried for a wait alone is taken by the rule, never by the cost's own trade of riding against waiting.
          if (at) { if (E.fillsWait(c, cur) && (!best || p < best.p - 1e-6)) best = { o, c, p }; continue; }
          if (p < pen - 1e-6 && (!best || p < best.p - 1e-6)) best = { o, c, p };
        }
        if (!best) break;
        order = best.o; cur = best.c; pen = best.p;
      }
      return { order, cur }; }
    let cur = withLunch(order, win, ctx, quick);
    const hard = c => !!(c.r.late || c.r.over || c.noLunch === "time" || (c.r.lunchShort > 0 && win.endBy - c.r.end >= c.r.lunchShort));
    const wasHard = hard(cur);
    if (needs(cur)) ({ order, cur } = repair(order, cur, false, !wasHard));
    // ...and a day repaired for a late stop or a full clock may still wait at a door: one more look, for the wait alone.
    if (wasHard && needs(cur) && !hard(cur)) ({ order, cur } = repair(order, cur, false, true));
    // Neighbours side by side (R-44): when the day still splits two picks a short walk apart by a stop well away from both,
    // each order that keeps them together (60-route.js) is fitted and repaired the same way, and the best is taken when
    // timing allows: nobody later, no lunch lost or shortened, ending in time wherever the chosen order does, riding at most
    // E.SIDE_ALLOW_MIN more and ending at most E.SIDE_END_MIN later. Otherwise the order chosen above stands.
    // A quick try (deciding which stops fit) allows only E.SIDE_QUICK_MIN more riding: a joined order weighed there with the
    // full allowance made fewer picks fit (odd-trips run, Nov 28: a city day of 18 picks planned 3 fewer across the trip).
    const worse = (a, b) => a.r.over > b.r.over || a.r.late > b.r.late || (!!a.noLunch && !b.noLunch) || (a.r.lunchShort || 0) > (b.r.lunchShort || 0) || (a.r.end > win.endBy && b.r.end <= win.endBy);
    if (!(far.length && near.length) && E.sideOrders && E.splitNeighbours(order)) { const allow = quick ? E.SIDE_QUICK_MIN : E.SIDE_ALLOW_MIN;
      let pick = null;
      for (const o0 of E.sideOrders(order, from, to, om)) { let o = o0, c = withLunch(o, win, ctx, quick); if (needs(c)) ({ order: o, cur: c } = repair(o, c, true, !hard(c)));
        if (E.splitNeighbours(o) || worse(c, cur) || c.r.rideMin > cur.r.rideMin + allow || c.r.end > cur.r.end + E.SIDE_END_MIN) continue;
        // Of joining orders that fit about as well (within E.SIDE_FIRST_COST, about 10 minutes of riding), the one that still
        // starts where the cheapest order starts is taken (Nov 28: the big morning visit first and its neighbour next, not
        // the far stop first and the big visit after lunch). A start that costs more than that, a long wait for a door to
        // open, is not held.
        const k = cost(c) - (String(o[0].id) === String(order[0].id) ? E.SIDE_FIRST_COST : 0);
        if (!pick || k < pick.k) pick = { o, c, k }; }
      if (pick) { order = pick.o; cur = pick.c; } }
    // THE RIGHT HOUR (rule R-51, Dec 15 2026, a guide's read of the sample trip: a capital's hilltop ruin at 11:25 am
    // after the smaller site below it, with lunch at 2:05 pm; an ancient city, the reason for the port call, last at
    // 2:19 pm on a ship day; a city's great basilica at 3:00 pm). A day's stops are a loop from where it starts back to
    // there, and a loop rides the same either way round: which way the day went was left to the tie-break of the route
    // search. Now the day's main sight (E.mainStop) comes first, or as early as the day allows, when that costs nothing.
    // Tried (E.mainTurns): the whole loop the other way; the loop the other way with its first one or two stops, or its
    // last one, left where they are (a stop beside the pier stays first when its door shuts before the loop would come
    // back to it); and the main sight alone moved to the front or to second place. One is taken when the main sight,
    // now starting after E.MAIN_BY, starts at least E.MAIN_GAIN minutes earlier, and nothing is paid for it: nobody is
    // later at a door, the day is no more over, lunch is not lost or shortened, nor later than it was past E.MAIN_LUNCH, no visit loses
    // time that lunch does not get, no wait is added, the day rides no more (E.MAIN_RIDE) and ends no later
    // (E.SIDE_END_MIN; E.MAIN_RIDE on a day with a time to be back, where the last stop is also no farther from the way
    // back, and the day does not then go back by taxi past a train it would have caught: R-55), and neighbours stay side by side. Of several, the one that sees the main sight first; the fuller turn on a tie.
    if (!quick && E.MAIN_BY != null && order.length > 1 && !(far.length && near.length)) { const main = E.mainStop(order), startOf = r => { const x = main && r.items.find(x => x.t === "stop" && String(x.id) === String(main.id)); return x && E.fin(x.at) ? x.at : null; }, now = startOf(cur.r);
      if (now != null && now >= E.MAIN_BY && String(order[0].id) !== String(main.id)) { const back = k => (to && k.length ? om(k[k.length - 1], to) : 0), split0 = !!(E.splitNeighbours && E.splitNeighbours(order));
        const eaten = c => c.r.items.filter(x => x.t === "meal").reduce((a, x) => a + (x.min || 0), 0), lunchAt = c => { const m = c.r.items.find(x => x.t === "meal" && x.meal === "Lunch" && E.fin(x.at)); return m ? m.at : null; };
        let best = null;
        for (let o of E.mainTurns(order, main)) {
          if ((!split0 && E.splitNeighbours && E.splitNeighbours(o)) || (win.hard && back(o) > back(order) + E.MAIN_RIDE)) continue;
          // Lunch only adds time: an order already more over, later at a door or with the main sight no earlier can't win.
          // (Riding is weighed with lunch in: the ride on from the table can be shorter than the ride between two sights.)
          const bare = walk(o, win, ctx, { cap: cur.r.over, lateCap: cur.r.late }), b0 = startOf(bare);
          if (bare.over > cur.r.over || bare.late > cur.r.late || (b0 != null && b0 > now - E.MAIN_GAIN)) continue;
          let c = withLunch(o, win, ctx, quick); if (needs(c)) ({ order: o, cur: c } = repair(o, c, false, true));
          const then = startOf(c.r), l0 = lunchAt(cur), l1 = lunchAt(c);
          // "No more over" is also read on the clock: a turn that ends the day further past its time to be back than the day
          // already ended is paid for, even inside the walk's own allowance for being over (r.over 0 both ways; Dec 24 gate).
          if (then == null || then > now - E.MAIN_GAIN || worse(c, cur) || (c.r.end > win.endBy && c.r.end > Math.max(cur.r.end, win.endBy)) || c.r.rideMin > cur.r.rideMin + E.MAIN_RIDE || c.r.end > cur.r.end + (win.hard ? E.MAIN_RIDE : E.SIDE_END_MIN)) continue;
          if ((l0 != null && l1 != null && l1 > Math.max(l0 + E.SIDE_END_MIN, E.MAIN_LUNCH)) || (c.r.lunchLate || 0) > (cur.r.lunchLate || 0) || (c.r.visitCut || 0) - (cur.r.visitCut || 0) > Math.max(0, eaten(c) - eaten(cur)) || E.idleBlocks(c) > E.idleBlocks(cur) || (!split0 && E.splitNeighbours && E.splitNeighbours(o)) || (win.hard && back(o) > back(order) + E.MAIN_RIDE) || (win.hard && backMissOf(c) && !backMissOf(cur))) continue;
          if (!best || then < best.then - 1e-9) best = { o, c, then }; }
        if (best) { order = best.o; cur = best.c; } } }
    return cur;
  }
  // The day's main sight: the must-see stop in town worth the most (a day with no must-see has none).
  E.MAIN_BY = 11 * 60; E.MAIN_GAIN = 60; E.MAIN_RIDE = 5; E.MAIN_LUNCH = 13 * 60 + 30;
  E.mainStop = stops => stops.filter(s => !s.far && E.fin(s.worth) && (s.mustSee || E.has(s, "must-see"))).sort((a, b) => (b.worth || 0) - (a.worth || 0) || (b.minutes || 0) - (a.minutes || 0) || E.byId(a, b))[0] || null;
  // The other ways round a day's loop that may see its main sight earlier (R-51), the fullest turn first.
  E.mainTurns = (order, main) => { const n = order.length, out = [order.slice().reverse()], seen = new Set([order.map(s => s.id).join("|")]);
    for (const i of [1, 2]) if (n - i >= 2) out.push(order.slice(0, i).concat(order.slice(i).reverse()));
    if (n >= 3) out.push(order.slice(0, n - 1).reverse().concat(order.slice(n - 1)));
    const rest = order.filter(s => s !== main), mi = order.indexOf(main); for (const i of [0, 1]) if (i < mi) out.push(rest.slice(0, i).concat([main], rest.slice(i)));
    return out.filter(o => { const k = o.map(s => s.id).join("|"); if (seen.has(k)) return false; seen.add(k); return true; }); };
  // What gives way first: the app's own additions, then the traveler's picks in town, and last a day out of town the
  // traveler picked (a trip out is the day's purpose; the sights in town can move to another day).
  // A sight with its own finished guide or a must-see counts as wanted, like a pick.
  const wanted = s => !!(s.wish || (E.ownStop && E.ownStop(s)));
  const keepRank = s => (wanted(s) ? 1 : 0) + (s.wish && s.far ? 1 : 0);
  E.wantedStop = wanted;
  // Ways to make room that cost no sight, tried before a wanted one goes: a shorter visit to a long stop the traveler
  // didn't ask for by name (up to a third of it, never under 25 minutes, in 5-minute steps). Lunch on the go is already
  // tried inside each arrangement. The time to be back (and the margin around it) is never touched.
  const SHORT_MIN = 25;
  const cut = s => Math.max(0, Math.min(Math.floor((s.trimmed || s.minutes || 0) / 3 / 5) * 5, (s.minutes || 0) - SHORT_MIN));
  const trimmable = s => !wanted(s) && !(s.far && E.has(s, "day-trip")) && cut(s) >= 10;
  function trimToFit(keep, win, ctx) {
    let k = keep.slice(), c = null;
    const order = keep.filter(trimmable).sort((a, b) => (a.worth || 0) - (b.worth || 0) || E.byId(a, b));
    for (const s of order) {
      const by = cut(s), t = Object.assign({}, s, { minutes: s.minutes - by, trimmed: s.trimmed || s.minutes });
      k = k.map(x => x === s ? t : x); c = arrange(k, win, ctx);
      if (!c.r.over && !c.r.late) return { keep: k, cur: c };
    }
    return null;
  }
  // Lunch is part of the day (Richard, Nov 19: "Even if its a short 20 30 minute lunch, it needs to be notated"): a day
  // whose stops leave no time for lunch gives one visit the few minutes a lunch on the go needs, the longest visit first,
  // never below half its time or SHORT_MIN, as a visit is shortened to fit the day (and said so), before anything is dropped.
  function trimForLunch(keep, win, ctx, end0) {
    const ok = c => !c.r.over && !c.r.late && c.noLunch !== "time" && !(win.hard && c.r.end > end0 && win.endBy - c.r.end < E.FILL_MARGIN);
    // One visit at a time, longest first, then the next as well: at most 45 minutes in all, so a short lunch is planned.
    let k = keep.slice(), given = 0;
    const cands = keep.filter(s => (s.minutes || 0) >= 40 && !s.mealOf).sort((a, b) => (b.minutes || 0) - (a.minutes || 0) || E.byId(a, b));
    for (const s0 of cands) {
      for (const by of [10, 15, 20, 25, 30]) {
        const s = k.find(x => String(x.id) === String(s0.id)), was = s0.trimmed || s0.minutes, to = s0.minutes - by;
        if (to < Math.max(SHORT_MIN, Math.ceil(was / 2)) || given + by > 45) break;
        const t = k.map(x => x === s ? Object.assign({}, s0, { minutes: to, trimmed: was }) : x), c = arrange(t, win, ctx);
        if (ok(c)) return { keep: t, cur: c };
        if (by === 15 || to - 5 < Math.max(SHORT_MIN, Math.ceil(was / 2))) { k = t; given += by; break; } // keep this much and try the next visit too
      }
    }
    return null;
  }
  const lowestFirst = (a, b) => keepRank(a) - keepRank(b) || (a.worth || 0) - (b.worth || 0) || E.byId(b, a);
  // A day with a stop reached after its hours (late: the ids of the late ones, lates: how many of the day's stops are
  // late): the stop worth least whose loss alone makes the day fit, among the late stops and the stops walked before
  // the first of them, tried from the least worth up until every late stop has been tried (fitDayOnce). null: none.
  function lateFix(keep, cur, late, lates, win, ctx) {
    const order = cur.r.items.filter(x => x.t === "stop").map(x => String(x.id)), k = order.findIndex(id => late.has(id)), before = new Set(order.slice(0, Math.max(0, k)));
    let left = lates;
    for (const s of keep.filter(s => late.has(String(s.id)) || before.has(String(s.id))).sort(lowestFirst)) {
      if (left <= 0) break;
      const r = arrange(keep.filter(x => x !== s), win, ctx, true).r; if (!r.over && !r.late) return s;
      if (late.has(String(s.id))) left--;
    }
    return null;
  }
  // stops: the day's chosen sights (each with worth; wish = the traveler picked it). pool: other sights it may add.
  // Which stop to give up: among those whose loss makes the day fit, the one worth least; if no single loss is enough,
  // the one that gives back the most time for its worth (a far stop on its own goes before a cluster of near ones).
  // b0: the day of these stops timed the quick way, when the caller has just timed it (the same day: not timed twice).
  function toDrop(keep, from, win, ctx, why, b0Given) {
    // Each loss is judged on the day as it would really be planned (the same arrange as the final day, lunch included, in its
    // quick form), never on a simpler schedule that could pick a different stop to give up (Nov 19 review).
    const quick = seq => arrange(seq, win, ctx, true).r;
    const b0 = b0Given || arrange(keep, win, ctx, true), base = b0.r.end;
    // Many to choose from (a day with every sight ticked): each is first weighed by what leaving it out of today's route
    // saves (its visit and its detour), and only the 6 that look best by the same order below are planned in full
    // (Nov 22 odd-trips run: 46 picks planned the day 1,000 times over to give up 36 of them). 12 or fewer: all of them.
    if (from.length > 12) { const seq = b0.seq.filter(x => !x.mealOf), at = new Map(seq.map((x, k) => [String(x.id), k])), head = win.head[win.head.length - 1], tail = win.tail.length ? win.tail[0] : null;
      const gain = s => { const k = at.get(String(s.id)); if (k == null) return s.minutes || 0; const p = k ? seq[k - 1] : head, q = seq[k + 1] || tail;
        return (s.minutes || 0) + ctx.tr.min(p, s) + (q ? ctx.tr.min(s, q) - ctx.tr.min(p, q) : 0); };
      from = from.map(s => ({ s, g: Math.max(1, gain(s)) })).sort((a, b) => keepRank(a.s) - keepRank(b.s) || (a.s.worth || 1) / a.g - (b.s.worth || 1) / b.g || E.byId(a.s, b.s)).slice(0, 6).map(x => x.s); }
    const scored = from.map(s => { const r = quick(keep.filter(k => k !== s)); return { s, fits: !r.over && !r.late, saved: Math.max(1, base - r.end) }; });
    const fixing = scored.filter(x => x.fits);
    // Over the time: the stop giving back the most time for its worth goes first (two lesser stops before one great
    // one), wanted stops last; one that fixes the day alone wins a tie.
    const list = why === "lunch" || why === "over" || !fixing.length ? scored.sort((a, b) => keepRank(a.s) - keepRank(b.s) || (a.s.worth || 1) / a.saved - (b.s.worth || 1) / b.saved || E.byId(a.s, b.s))
      : fixing.sort((a, b) => lowestFirst(a.s, b.s));
    if (why === "over") list.sort((a, b) => keepRank(a.s) - keepRank(b.s) || (a.s.worth || 1) / a.saved - (b.s.worth || 1) / b.saved || (b.fits ? 1 : 0) - (a.fits ? 1 : 0) || E.byId(a.s, b.s));
    return list[0].s;
  }
  // Ways to fit in a stop that doesn't fit (the traveler adding one, or a wanted one the day had to give up), each one
  // checked on the timed day with the time to be back untouched, best first: lunch on the go, a shorter visit to a long
  // stop (the fewest minutes that do it, in 5-minute steps, up to a third of the visit and never under 25 minutes), and
  // only then giving up another stop. [] when nothing makes it fit.
  // What a stop given up for time needs and what the day has left, in numbers: one wording, wherever it is said. What
  // it needs rounds up and what is left rounds down (to 5 minutes), so the two never read the same; when they would,
  // the exact minutes are said.
  const hmBy = (m, f) => { m = Math.max(0, f(m)); return m >= 60 ? Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : "") : m + " min"; };
  const up5 = m => Math.ceil(m / 5) * 5, atLeast = m => m < 5 ? Math.max(1, Math.floor(m)) : Math.floor(m / 5) * 5;
  // A stop reached too late, said with the limit it misses as the day's facts have it (R-61, E.lateLimit): its last entry
  // only when one is listed, else its closing, hours not known as not confirmed, and for a place out in nature seen in
  // daylight, too late to see it before dark (R-58: a park has no last entry; Dec 22, odd trips: a botanic garden "only
  // after its last entry"). by: how late, in minutes.
  const lateWords = (L, ctx, by) => E.lateSaid(E.lateLimit(L && ctx && ctx.siteDay ? ctx.siteDay(L.id) : null, L.at, L.min), null, by + " min");
  // A sight that fits in the day's free time only with a stop reached too late is said with every stop the day would then
  // reach too late, in the order they are reached, the sight itself first when it is one of them (said "whatever the
  // order": R-62, E163). c: the day timed with the sight in it; null when no stop in it is late. (E171, Dec 27 2026: the
  // reason named the first stop late only. On the saved and 300 odd test trips, 71 of 268 such reasons had 2 to 4 stops
  // late: "fits in today's free time only if <a church> is reached too late ... (83 min late)" of a day that would
  // reach a mosque 313 min late too, and a museum said to fit only if the parliament house is reached 21 min late, with
  // the museum itself then 115 min late, not said at all.)
  const lateSay = (c, add, ctx) => { const Ls = c && c.r && c.r.late ? c.r.items.filter(y => y.t === "stop" && y.late > 0) : []; if (!Ls.length) return null;
    const by = L => Math.max(1, Math.round(L.late)), me = Ls.find(L => String(L.id) === String(add.id)) || null;
    // (a list with a limit that holds a comma of its own, hours not confirmed, is kept apart by semicolons)
    const them = Ls.filter(L => L !== me).map(L => String(L.name).split(",")[0] + " is reached " + lateWords(L, ctx, by(L))), sep = them.some(x => x.includes(",")) ? ["; ", "; and "] : [", ", " and "];
    const list = them.length > 1 ? them.slice(0, -1).join(sep[0]) + sep[1] + them[them.length - 1] : them[0] || "";
    return "fits in today's free time only " + (me ? lateWords(me, ctx, by(me)) + ", whatever the order" + (list ? ", and only if " + list : "") : "if " + list); };
  // A stop its hours keep out of the day wherever it goes (R-62, the mirror of a sight that opens too late for the day's
  // end, fitDayOnce): reached first, as the day's only stop after its fixed steps (a flight in, a check-in), with the
  // shortest visit the day could give it (a sight the app chose, cut a third at a time to SHORT_MIN; a town out for the
  // day, to half its time), it would still be reached after the last moment its hours allow, its last entry or its
  // closing less the visit. It is said by those hours as the day's facts have them (R-61: its last entry, its closing,
  // the hours assumed for it as not confirmed, the sun), never as a matter of the day's other stops, which don't keep it
  // out (Dec 26 2026: on a day from 5:00 pm, a cemetery that closes at 5:30 pm "needs about 1 h 5 min (the visit and the
  // rides to it and on), and today's other stops already fill the time until 7:30 pm"; on the saved and 300 odd test
  // trips, 111 reasons on 41 days: 25 said as a matter of time, 43 as fitting "only too late ..., whatever the order",
  // and 43 "would arrive ..." with the minutes of a draft of the day, 21 of them more than the first stop's, "5 h 30 min
  // too late" of a museum reached 15 min too late). The words, or null when its hours allow it as the day's first stop.
  const shortest = s => { const base = s.trimmed || s.minutes || 0;
    if (s.far && E.has(s, "day-trip")) return base >= 90 ? Math.min(s.minutes || 0, Math.round(base / 2 / 15) * 15) : s.minutes || 0;
    let t = s; for (let k = 0; k < 8 && trimmable(t); k++) t = Object.assign({}, t, { minutes: t.minutes - cut(t), trimmed: base }); return t.minutes || 0; };
  const shutOut = (s, win, ctx) => { const sd = ctx.siteDay ? ctx.siteDay(s.id) : null, oh = sd && sd.oh;
    if (!oh || !oh.spans || !oh.spans.length || !E.fin(win.start)) return null;
    // (reached as the day's only stop: after the day's fixed steps, a flight in and a check-in, and the ride from them)
    const len = shortest(s), need = Math.max(15, len), r = walk([Object.assign({}, s, { minutes: len })], win, ctx), k = r.items.findIndex(x => x.t === "stop" && String(x.id) === String(s.id)), it = k >= 0 ? r.items[k] : null;
    const t = it && E.fin(it.at) ? it.at - (it.wait || 0) : null;
    if (!E.fin(t)) return null;
    if (oh.spans.every(([, b]) => t > Math.min(oh.last != null && oh.last <= b ? oh.last : Infinity, b - need))) {
      const f = E.hoursFit(oh, t, len); return f.late > 0 ? "can't be seen today, even as the day's first stop: it is reached " + E.lateSaid(E.lateLimit(sd, t, len), hmBy(f.late, up5)) : null; }
    // ...nor one that opens too late for the day's end: from the hour it opens (after the day's start, or the end of its
    // fixed steps before any stop), its shortest visit and the day's own steps after it, timed alone, end past the day's
    // end, whatever the ride to it (E162, Dec 26 2026: on a leaving day from 7:00 am with the airport to reach by
    // 10:00 am, a palace planned from 9:00 am, its hours not confirmed, "needs about 3 h 10 min (the visit and the rides
    // to it and on)", 1 h 53 min of them the wait until 9:00 am; on 300 odd test trips 121 reasons on 33 days now say
    // the hour it opens). The day's own steps after it: its fixed steps after the last stop (bags to collect, a car to
    // return) and the rides between them and to the day's end.
    const from = r.items.slice(0, k).reduce((a, y) => y.t === "fixed" && E.fin(y.at) ? Math.max(a, y.at + (y.min || 0)) : a, win.start);
    const open = oh.spans.map(([a, b]) => [Math.max(from, a), Math.min(oh.last != null && oh.last <= b ? oh.last : Infinity, b - need)]).filter(([a, b]) => a <= b).map(([a]) => a);
    const f0 = r.items.findIndex((y, j) => j > k && y.t === "fixed"), after = f0 > 0 ? r.items.slice(f0).reduce((a, y) => a + (y.t === "fixed" || y.t === "ride" ? y.min || 0 : 0), 0) : 0;
    const o = open.length ? Math.min(...open) : null, by = E.fin(o) ? o + len + after - win.endBy : null;
    if (!E.fin(o) || !(o > from) || !(by > (win.hard || win.strict ? 0 : 5))) return null;
    // (how far past: the day timed with it alone, its rides too, never less than that; an hour after a break "reopens")
    const past = Math.max(by, E.fin(r.end) ? r.end - win.endBy : by), again = !sd.daylight && !sd.assumed && oh.spans.some(([a]) => a < o);
    return "can't be seen today, even as the day's first stop: it " + (again ? "reopens at " + E.clock(o) : E.opensSaid(sd, o)) + ", and with it today's plan runs at least " + hmBy(past, atLeast) + " past " + E.clock(win.endBy); };
  // The day's other stops are named only on a day that has some (others: a stop or a meal besides the sight): on a day of
  // rides and fixed steps alone the time left is said plainly (R-62, Dec 24 2026: a night arrival, a taxi and a check-in,
  // said that "today's other stops already fill the time"; 221 notes on 79 test days said it of a day with no stop).
  const hasOthers = r => !!(r && r.items && r.items.some(x => x.t === "stop" || x.t === "meal"));
  // What a stop adds to a day is its visit and the rides to it and on, and any more waiting the day then holds: at its
  // own door until it opens (or for daylight), or at the day's other doors, for a boat, before a meal's hour. That
  // waiting is said when it is 5 min or more (E162, Dec 26 2026: "needs about X (the visit and the rides to it and on)"
  // was said of a day that would wait 5 min or more longer with the sight; on 300 odd test trips 56 reasons on 21 days
  // now name that waiting). waitIn:
  // every minute a timed day waits, its first door too (where the day would start later instead, the time is the same).
  // Its own door when most of that waiting is there; else said in minutes, and only when they fit what it needs beside
  // its visit (a day ordered again around it can ride less than it did).
  const waitIn = c => c.r.items.reduce((a, y) => a + (y.t === "stop" || y.t === "ride" ? y.wait || 0 : y.t === "meal" ? y.early || 0 : 0), 0);
  const waited = (c0, c1, add, ctx) => { const more = waitIn(c1) - waitIn(c0); if (!(more >= 5)) return "";
    const it = c1.r.items.find(y => y.t === "stop" && String(y.id) === String(add.id)), own = it ? it.wait || 0 : 0;
    if (own >= 5 && own >= more - 5 && E.fin(it.at)) { const sd = ctx.siteDay ? ctx.siteDay(add.id) : null;
      return sd && sd.daylight ? ", and waiting for daylight, until " + E.clock(it.at) : sd && sd.assumed ? ", and waiting until " + E.clock(it.at) + ", the hour it is planned from, its opening hours not confirmed" : ", and waiting until it opens at " + E.clock(it.at); }
    return c1.r.end - c0.r.end >= (add.minutes || 0) + more ? ", and " + hmBy(more, up5) + " more waiting in the day" : ""; };
  const timeNeeds = (win, endWith, endWithout, others, wait) => { const down = m => Math.floor(m / 5) * 5, exact = m => Math.round(m);
    const addMin = endWith - endWithout, leftMin = win.endBy - endWithout, close = up5(addMin) <= down(leftMin) || up5(addMin) - down(leftMin) < 5;
    return E.fin(addMin) && E.fin(leftMin) && addMin > leftMin && addMin > 0 ? "needs about " + hmBy(addMin, close ? exact : up5) + " (the visit and the rides to it and on" + (wait || "") + "), and " + (Math.max(0, close ? exact(leftMin) : down(leftMin)) > 0 ? (others ? "with today's other stops only " : "only ") + hmBy(leftMin, close ? exact : down) + " is left before " : others ? "today's other stops already fill the time until " : "no time is left before ") + E.clock(win.endBy) : null; };
  // The reason for a stop given up on a day that was then planned again without it (95-plan.js: a walk given its time
  // back), counted beside the day as it now stands and never carried from the plan that was thrown away. In the order
  // the fitter itself gives a stop up: the time it adds, the day's end, a last entry missed, lunch lost or late, the
  // margin before a time to be back. A stop that fits beside these stops by every one of them is said to fit, with what
  // it adds and what is left (fits: true): never a reason that isn't so.
  // sayBeside: the same reason from the day as it stands (c0) and that day with the stop added (c1), both timed in full;
  // kind says which: hours (its hours keep it out wherever it goes, shutOut), time, over, late, lunch, margin or fits.
  // A stop that fills some of the day's waiting adds less than its own visit: that day is said by how far past its end
  // it would run, never as what the stop needs (R-62; Dec 23, 342 trips: 89 reasons said "needs about 10 min (the visit
  // and the rides to it and on)" of a 45-minute visit). Each reason reads after the sight's name and after "it" ("Muo
  // would run today's plan 10 min past 3:45 pm"; Dec 23: "Muo with it, today's plan runs ..." in the day's notes, "(it
  // with it, ...)" of a sight moved to another day).
  const sayBeside = (win, c0, c1, add, ctx) => {
    { const sh = shutOut(add, win, ctx); if (sh) return { kind: "hours", say: sh }; }
    const t = timeNeeds(win, c1.r.end, c0.r.end, hasOthers(c0.r), waited(c0, c1, add, ctx));
    if (t && c1.r.end - c0.r.end < (add.minutes || 0)) return { kind: "over", say: "would run today's plan " + hmBy(c1.r.end - win.endBy, up5) + " past " + E.clock(win.endBy) };
    if (t) return { kind: "time", say: t };
    if (c1.r.over > 0) return { kind: "over", say: "would run today's plan " + hmBy(c1.r.over, up5) + " past " + E.clock(win.endBy) };
    const late = lateSay(c1, add, ctx); if (late) return { kind: "late", say: late };
    if (c1.noLunch === "time" && c0.noLunch !== "time") return { kind: "lunch", say: "would leave today no room for lunch (even a quick lunch takes " + E.MEALS[0].quick + " min)" };
    const l1 = c1.noLunch ? 0 : E.lunchLateBy(c1), l0 = c0.noLunch ? 0 : E.lunchLateBy(c0);
    if (l1 > 0 && l1 > l0) return { kind: "lunch", say: "would make lunch start at " + E.clock(E.LUNCH_LATEST + l1) + ", after " + E.clock(E.LUNCH_LATEST) };
    const spare = win.endBy - c1.r.end, exact = m => Math.round(m);
    if (win.hard && E.fin(spare) && spare < E.FILL_MARGIN) return { kind: "margin", say: "would leave only " + hmBy(spare, Math.floor) + " before " + E.clock(win.endBy) + ", under the " + E.FILL_MARGIN + " min kept free before a time to be back" };
    const adds = Math.max(0, exact(c1.r.end - c0.r.end)), toGo = m => !!(m && m.toGo), quick = toGo(c1.seq.find(x => x.mealOf)) && !toGo(c0.seq.find(x => x.mealOf));
    return { kind: "fits", fits: true, say: "would still fit beside today's stops" + (quick ? " with a quick lunch on the go" : "") + " (it adds " + (adds > 0 ? "about " + hmBy(adds, exact) : "no time") + " to the day, and " + hmBy(win.endBy - c0.r.end, exact) + " is left before " + E.clock(win.endBy) + ")" }; };
  // A day ordered again around one more stop can be worse than the day as it was with that stop put in the right place
  // (E163, Dec 26 2026: ordered again with a 10-minute bridge, a leaving day started at a church planned from 9:00 am,
  // waited there 1 h 53 min and ran 1 h 36 min over, and the bridge "needs about 2 h 5 min (the visit and the rides to
  // it and on, and 1 h 55 min more waiting in the day)"; in the day's own order it ends the day 16 min later, and what
  // keeps it out is that church, then reached 15 min too late to see it by 5:00 pm, the end of the hours it is planned
  // in). inOwn: c's own order with the stop add in the place in it that costs the day least (a trip out of town kept a
  // block at the day's start or end, neighbours side by side kept together), made a day as arrange makes any (neighbours
  // side by side, the main sight's right hour, lunch by the plain rides when a ride is picked) but not mended move by
  // move again: c's order was mended when c was made, and the day ordered again from the cheapest route, mended in
  // full, is weighed beside it (R-25, Dec 27 2026: mended a second time, the five slowest of the 300 odd test trips
  // timed 27% to 92% more day walks, and a 12-day trip of many picks planned in 5.8 s on the release check's machine,
  // over its 5 s; a phone is about 4 times slower, and the app plans the whole trip while the screen waits);
  // null when the traveler orders the day themselves (arrange keeps their order then) or c's stops are not the others. orBetter: that day when it costs less than the one ordered again from the cheapest
  // route, and says no worse of the stop: no lunch lost where the other has one, nor a day that would take the stop
  // back with no time for the lunch the day as it was, c0, has time for (a traveler's own pick comes back even if lunch
  // then has no time: never by this way of timing it), the stop itself no later in it than in the other when the other
  // is not over (a sight said to fit in today's free time only too late "whatever the order" is late in each order
  // found that keeps to that time, and by no less), and, with as many stops late and the day as far over in both, no
  // more minutes late at doors (a day's cost counts the stops late, not by how much).
  const inOwn = (stops, win, ctx, c, add) => {
    if (ctx.ownOrder || !c || !add) return null;
    const byId = new Map(stops.map(s => [String(s.id), s])), base = c.r.items.filter(y => y.t === "stop").map(y => byId.get(String(y.id))).filter(Boolean);
    if (base.length !== stops.length - 1 || base.includes(add)) return null;
    const mixed = stops.some(s => s.far) && stops.some(s => !s.far), split = !!(E.splitNeighbours && E.splitNeighbours(base)); let best = null;
    for (let k = 0; k <= base.length; k++) { const o = base.slice(0, k).concat([add], base.slice(k));
      if ((mixed && !blockAtEnd(o)) || (!split && E.splitNeighbours && E.splitNeighbours(o))) continue;
      const bare = walk(o, win, ctx, best ? { cap: best.c.r.over, lateCap: best.c.r.late } : undefined);
      if (best && (bare.over > best.c.r.over || bare.late > best.c.r.late)) continue;
      const cc = withLunch(o, win, ctx, false, bare), p = cost(cc); if (!best || p < best.p - 1e-6) best = { o, c: cc, p }; }
    return best ? arrange(stops, win, ctx, false, best.o, true) : null; };
  const lateBy = (c, s) => { const y = c.r.items.find(y => y.t === "stop" && String(y.id) === String(s.id)); return y && y.late > 0 ? y.late : 0; };
  const lateMin = c => c.r.items.reduce((a, y) => a + (y.t === "stop" && y.late > 0 ? y.late : 0), 0);
  const orBetter = (c, o, add, c0, win) => o && cost(o) < cost(c) - 1e-6 && !(o.noLunch && !c.noLunch) && !(o.noLunch === "time" && c0 && c0.noLunch !== "time" && !o.r.over && !o.r.late && !(win.hard && win.endBy - o.r.end < E.FILL_MARGIN)) && !(lateBy(o, add) > lateBy(c, add) && !c.r.over) && !(o.r.over === c.r.over && o.r.late === c.r.late && lateMin(o) > lateMin(c)) ? o : c;
  E.needsBeside = (win, kept, add, ctx) => { const c0 = arrange(kept, win, ctx), next = kept.concat([add]); return sayBeside(win, c0, orBetter(arrange(next, win, ctx), inOwn(next, win, ctx, c0, add), add, c0, win), add, ctx); };
  E.waysToFit = (win, kept, add, ctx) => {
    const fits = c => !c.r.over && !c.r.late && !(win.hard && win.endBy - c.r.end < E.FILL_MARGIN);
    const out = [], all = kept.concat([add]);
    const c0 = arrange(all, win, ctx);
    if (fits(c0)) { const m = c0.seq.find(x => x.mealOf); return m && m.toGo || c0.noLunch ? [{ kind: "lunchToGo", say: "have lunch on the go between stops instead of sitting down" }] : []; }
    // With a quick lunch on the go in every try below, so a shorter visit is only as short as it needs to be.
    for (const s of kept.filter(s => (s.minutes || 0) >= 45 && !(s.far && E.has(s, "day-trip"))).sort((a, b) => (a.worth || 0) - (b.worth || 0) || E.byId(a, b))) {
      const most = Math.min(Math.floor(s.minutes / 3 / 5) * 5, s.minutes - 25);
      for (let by = 5; by <= most; by += 5) {
        const t = Object.assign({}, s, { minutes: s.minutes - by }), c = arrange(all.map(x => x === s ? t : x), win, ctx, true);
        if (fits(c)) { const m = c.seq.find(x => x.mealOf); out.push({ kind: "shorten", id: s.id, name: s.name, by, to: s.minutes - by, toGo: !!(m && m.toGo), say: "spend " + by + " minutes less at " + String(s.name).split(",")[0] + (m && m.toGo ? " and have lunch on the go" : "") }); break; }
      }
    }
    out.sort((a, b) => a.by - b.by || E.byId(a, b));
    const drops = [];
    // Only a stop worth less than the one to fit in is offered to skip.
    for (const s of kept.slice().sort(lowestFirst)) { if (keepRank(s) > keepRank(add) || (s.worth || 0) >= (add.worth || 0)) continue;
      const c = arrange(kept.filter(x => x !== s).concat([add]), win, ctx, true);
      if (fits(c)) drops.push({ kind: "drop", id: s.id, name: s.name, wanted: wanted(s), say: "skip " + String(s.name).split(",")[0] });
      if (drops.length >= 2) break;
    }
    return out.slice(0, 3).concat(drops);
  };
  // stops: the day's chosen sights (each with worth; wish = the traveler picked it). pool: other sights it may add.
  // A ride the traveler picked changes the clock, never the order (Nov 19, Richard's Jul 2): the day is first planned with
  // the plain rides, and that order is then timed with the rides picked, as if it were the traveler's own order. A visit
  // shortened to fit the slower ride no longer flips the order and loses the ride picked.
  // R-55 (Dec 15), the way back first: on a day with a time to be back, the way back is chosen before the day is filled.
  // The day is planned as always. When it then goes back by taxi while a timetabled train, metro, tram or bus has a
  // listed departure that arrives in time and wins over the taxi by the usual rule, only too early for the stops as
  // planned (the ride carries backMiss, part 9), the day is planned once more to that departure (win.backFirst): its
  // stops end in time for it, and the day gives way as any day that runs over does (the app's own stops first, a
  // shorter lunch before a sight). That plan is taken when it goes back by that way, in time, and keeps what the
  // traveler asked for (E.backFirstOk): every stop they want that the first plan had (a pick, a must-see, a sight with
  // its own guide) is still there at no less time (a town visited for the day has no set length and may give a little),
  // lunch is not lost, and no later. Otherwise the first plan stands, by taxi, and its ride says why.
  // A day with a set list of stops (a locked day, a group's day: d.only) is planned to that departure too, or the heart
  // would change a day that shows the train back, and a group would go back two ways. It gives up nothing for it: every
  // stop the first plan kept counts as asked for, and a locked day's visits keep the lengths they showed.
  // The test reads the second plan and the stops the first one kept, never how well the first one did by its lunch: so
  // the stops of the second plan, as the traveler's own list, plan the same day (R-21). They end in time for that
  // departure, which either planning then takes.
  const backMissOf = f => ((f && f.r && f.r.items) || []).find(x => x.t === "ride" && x.backMiss) || null;
  E.backFirstOk = (b, a, d) => {
    if (!b || !b.r || b.r.over || b.r.late > a.r.late || backMissOf(b) || !b.r.items.some(x => x.t === "ride" && E.fin(x.fitLeave) && x.kind !== "taxi")) return false;
    const set = !!(d && Array.isArray(d.only)), town = s => !(d && d.pinned) && !!(s.far && E.has(s, "day-trip"));
    for (const s of a.kept) { if (!set && !wanted(s)) continue; const t = b.kept.find(x => String(x.id) === String(s.id)); if (!t || (!town(s) && (t.minutes || 0) < (s.minutes || 0))) return false; }
    return !(b.noLunch && !a.noLunch) && (b.r.mealPen || 0) <= (a.r.mealPen || 0) && E.lunchLateBy(b) <= E.lunchLateBy(a);
  };
  E.fitDay = (d, win, stops, pool, ctx) => {
    const a = fitDayAs(d, win, stops, pool, ctx);
    if (win.backFirst || !win.hard || !backMissOf(a)) return a;
    const b = fitDayAs(d, Object.assign({}, win, { backFirst: true }), stops, pool, ctx);
    return E.backFirstOk(b, a, d) ? b : a;
  };
  function fitDayAs(d, win, stops, pool, ctx) {
    const pt = !(Array.isArray(d.order) && d.order.length > 1) && ctx.tr.plainTr && ctx.tr.plainTr();
    if (!pt) return fitDayOnce(d, win, stops, pool, ctx);
    const plain = fitDayOnce(d, win, stops, pool, Object.assign({}, ctx, { tr: pt, lunchMemo: ctx.plainLunchMemo || (ctx.plainLunchMemo = new WeakMap()) }));
    const ids = plain.seq.filter(x => !x.mealOf).map(x => String(x.id));
    const got = fitDayOnce(Object.assign({}, d, { order: ids.length > 1 ? ids : null }), win, stops, pool, ctx);
    got.orderExtra = 0; return got;
  }
  const idsOf = list => list.map(s => String(s.id)).join("|");
  function fitDayOnce(d, win, stops, pool, ctx) {
    ctx.ownOrder = Array.isArray(d.order) && d.order.length > 1 ? d.order.map(String) : null;
    ctx.lunchAt = d.mealAt && d.mealAt.Lunch != null ? String(d.mealAt.Lunch) : null;
    let keep = stops.slice(), dropped = [];
    // A day whose visits alone run more than an hour past its end, even with the most time lunch can take from a visit
    // given back, is not ordered and mended move by move before its first stop is given up: whichever way it is ordered
    // it is over by more than an hour, so the stop given up (toDrop, from the same stops) and the day timed the quick
    // way after it (as any day still over by more than an hour, below) come out the same from the quick order. Only the
    // minutes the reason of that stop names are read from the day ordered in full, and only if that reason is still the
    // one said once the day is done (planning time, Jan 1 2027, E208: a day handed every sight ticked for a city, 39,
    // was ordered and mended with all of them first). Not on a day with a time to be back (a boat there may not be
    // confirmed, and that is read from the day in full), on a day in the traveler's own order, nor with a town visited
    // for the day (its time there is cut by how far the day runs over).
    const keep0 = keep, later = [], LATER = {};
    const quickFirst = (() => { if (ctx.ownOrder || win.hard || !E.fin(win.start) || !E.fin(win.endBy)) return null;
      if (keep.some(s => s.far && E.has(s, "day-trip") && (s.trimmed || s.minutes || 0) >= 90)) return null;
      const visits = keep.reduce((a, s) => a + (s.minutes || 0), 0), toLunch = keep.reduce((a, s) => Math.max(a, (s.minutes || 0) - 45), 0);
      if (!(win.start + visits - toLunch - win.endBy > 66)) return null;
      const q = arrange(keep, win, ctx, true); return q.r.over > 66 ? q : null; })();
    let cur = quickFirst || arrange(keep, win, ctx), guard = 0;
    // For a late lunch, a stop the guide only suggested (the traveler ticked nothing) gives way too: it is not their choice.
    const appStop = s => !s.wish || !!s.guideWish;
    // (lunch late with such a stop on the day: it gives way, in the loop below and once visits are shortened for a quick lunch)
    const lateForApp = () => !cur.noLunch && E.lunchLateBy(cur) > 0 && keep.some(appStop);
    const needsLunchRoom = () => (cur.noLunch === "time" && keep.some(s => !s.wish)) || lateForApp();
    while ((cur.r.over || cur.r.late || needsLunchRoom()) && keep.length && guard++ < 40) {
      const why = cur.r.over ? "over" : cur.r.late ? "late" : "lunch";
      // A town visited for the day has no fixed length: before giving up a pick, its time there shrinks (to half at most).
      const least = s => Math.round((s.trimmed || s.minutes || 0) / 2 / 15) * 15;
      // The longest one first, whatever order the picks are listed in: the same picks give the same day whether the app
      // chose them or the traveler took its list over (R-21, Dec 13: two towns on one day shared the time one way as the
      // app's picks and another as the traveler's, 3 h 25 min against 2 h for the same town).
      const flex = why === "over" && keep.filter(s => s.far && E.has(s, "day-trip") && (s.trimmed || s.minutes || 0) >= 90 && s.minutes > least(s)).sort((a, b) => (b.trimmed || b.minutes || 0) - (a.trimmed || a.minutes || 0) || E.byId(a, b))[0];
      if (flex) {
        const was = flex.trimmed || flex.minutes, to = Math.max(least(flex), Math.ceil((flex.minutes - cur.r.over) / 15) * 15);
        const t = Object.assign({}, flex, { minutes: Math.min(to, flex.minutes - 15), trimmed: was });
        keep = keep.map(s => s === flex ? t : s); cur = arrange(keep, win, ctx); continue;
      }
      const lateIds = new Set(cur.r.items.filter(x => x.late || x.noBoat).map(x => String(x.id))), noBoat = new Map(cur.r.items.filter(x => x.noBoat).map(x => [String(x.id), x.noBoat]));
      const pickFrom = why === "over" ? keep : why === "late" ? keep.filter(s => lateIds.has(String(s.id))) : keep.filter(s => !s.wish);
      const lateLunch = why === "lunch" && cur.noLunch !== "time", lateWas0 = lateLunch ? E.lunchLateBy(cur) : 0;
      // Lunch too late: the stop given up is the one whose loss brings lunch on time (or earliest), the least worth first.
      const out = lateLunch ? (() => { const tries = keep.filter(appStop).map(s => { const c = arrange(keep.filter(k => k !== s), win, ctx, true); return { s, late: c.noLunch === "time" ? Infinity : E.lunchLateBy(c) }; })
        .filter(t => t.late < lateWas0).sort((a, b) => (a.late > 0) - (b.late > 0) || (a.s.worth || 0) - (b.s.worth || 0) || a.late - b.late || E.byId(a.s, b.s));
        return tries.length ? tries[0].s : null; })()
        // A stop reached after its hours: the stop given up is the one worth least whose loss alone makes the day fit,
        // whichever stop is the late one: a late stop, or one walked before the first late stop (its loss brings that
        // one sooner), tried from the least worth up and never past the last late one, so no stop goes to save one worth
        // less. Only when no such loss alone does it, one of the late stops (toDrop). (Dec 24, odd trips: a short
        // afternoon of two sights, the second reached after its last hour, gave up its best sight when the other came
        // first in the walk, and the other when it came second, so the day was planned one way or the other by which
        // second sight was still free: taking over a later day changed it, R-21.) A day of more than 12 stops, as toDrop
        // does, is not tried stop by stop. A stop given up that was not itself late is said not to fit in the time, and
        // told again beside the day it ends up (R-62: "fits in today's free time only if ... is reached ... late").
        : (why === "late" && keep.length <= 12 && lateFix(keep, cur, lateIds, pickFrom.length, win, ctx))
        || toDrop(keep, pickFrom.length ? pickFrom : keep, win, ctx, why, cur.roughly || cur === quickFirst ? cur : null);
      if (!out) break; // nothing the app may give up brings lunch earlier: the late lunch stays, and the day says so
      if (why === "over" && wanted(out)) {
        const t = trimToFit(keep, win, ctx); if (t) { keep = t.keep; cur = t.cur; continue; }
      }
      // Still over by more than an hour, the day is timed the quick way (no reordering to repair it: no move fixes an hour);
      // the day as kept is timed in full once the loop ends.
      const lateIt = cur.r.items.find(x => x.t === "stop" && String(x.id) === String(out.id)) || null, lateWas = (lateIt || {}).late || 0;
      const far = why === "over" && cur.r.over > 60, next = keep.filter(s => s !== out), c = Object.assign(arrange(next, win, ctx, far), far ? { roughly: true } : {});
      if (why === "lunch" && c.noLunch === "time") break; // giving it up wouldn't make room for lunch: keep it
      if (lateLunch && (c.noLunch === "time" || E.lunchLateBy(c) >= lateWas0 || c.r.over || c.r.late)) break; // no earlier lunch without it: keep it
      const withIt = cur; keep = next; cur = c;
      // The time it needs and the time there is, in numbers (Nov 22, Richard asked how a day trip was "closed" when the note said
      // "closed, or no longer fits the time safely"): with today's other stops, what it adds to the day, and what is left.
      // What it needs rounds up and what is left rounds down (to 5 minutes), so the two never read the same; when they
      // would, the exact minutes are said.
      const hm = hmBy, up = up5;
      const needsOf = w => timeNeeds(win, w.r.end, c.r.end, hasOthers(c.r), waited(c, w, out, ctx)) || (why === "over" && w.r.over > 0 ? "would run today's plan " + hm(w.r.over, up) + " past " + E.clock(win.endBy) : null);
      // The real reason (Fable review #13: a museum "didn't fit" when it simply opens too late for the day): a sight that
      // opens too late to be seen before the day's end says so.
      // A place out in nature is seen in daylight (R-58): said as the sun, never as opening hours.
      const sd = ctx.siteDay ? ctx.siteDay(out.id) : null, dl = sd && sd.daylight, opens = sd && sd.oh && sd.oh.spans && sd.oh.spans.length ? sd.oh.spans[0][0] : null;
      // Given up to make room for lunch: said so, with the numbers of the shortest lunch the day would plan.
      const LM = E.MEALS[0], lunchWhy = lateLunch ? "would make lunch start at " + E.clock(E.LUNCH_LATEST + lateWas0) + ", after " + E.clock(E.LUNCH_LATEST) : "would leave today no room for lunch (even a quick lunch takes " + LM.quick + " min)";
      const tooLate = opens != null && E.fin(win.endBy) && opens + Math.min(out.minutes || 60, 60) > win.endBy;
      // ...and one its hours keep out of the day wherever it goes, even reached first: said by those hours (shutOut)
      const shut = noBoat.has(String(out.id)) || tooLate ? null : shutOut(out, win, ctx);
      dropped.push({ id: out.id, name: out.name, wish: !!out.wish, wanted: wanted(out), stop: out, shut: !!shut, why: noBoat.has(String(out.id)) ? "is reached only by boat, and " + noBoat.get(String(out.id)) + ": on a day with a time to be back, the way back is planned only on a sailing a timetable confirms" : tooLate ? (dl ? "is seen in daylight, and the sun rises at " + E.clock(opens) : E.opensSaid(sd, opens)) + ", too late to see before " + E.clock(win.endBy) : shut || (why === "late" && lateWas > 0 ? dl ? "would arrive too late to see it before dark (sunset " + E.clock(dl.set) + ")" : "would arrive " + E.lateSaid(lateWas > 0 && lateIt ? E.lateLimit(sd, lateIt.at, lateIt.min) : null, lateWas > 0 ? hm(lateWas, up) : null) : why === "lunch" ? lunchWhy : "didn't fit in the time"), needs: shut ? null : withIt === quickFirst ? LATER : needsOf(withIt) });
      if (dropped[dropped.length - 1].needs === LATER) later.push({ x: dropped[dropped.length - 1], needsOf });
    }
    if (cur.roughly) cur = arrange(keep, win, ctx);
    // Room left after the drops: a stop given up earlier comes back when it now fits (wanted ones first, best first).
    for (const x of dropped.slice().sort((a, b) => keepRank(b.stop) - keepRank(a.stop) || (b.stop.worth || 0) - (a.stop.worth || 0) || E.byId(a.stop, b.stop))) {
      // A stop whose visit is longer than all the time left (with a lunch shortened to the quickest), or that runs the day
      // over even in the best order with no lunch at all, can't come back: not tried (each try plans the day with its lunch,
      // seconds on a phone for a day of many picks; Nov 22 odd-trips run).
      // The shortest way round is not always the order that fits: a stop that opens later fits after the day's other stops,
      // not first (odd-trips roomleft, Nov 26: a library opening at 9 was put first on a 7:30 to 10:00 day, waited, ran the
      // day over, and was never tried back). It is tried after and before the stops as kept too.
      // Nor one its hours keep out of the day wherever it goes (shutOut): no order brings it back.
      if (x.shut) continue;
      const quickOver = order => E.walkDay(order, win, ctx.tr.estimate, ctx.siteDay).over > 0, kept = cur.r.items.filter(y => y.t === "stop").map(y => keep.find(k => String(k.id) === String(y.id))).filter(Boolean);
      if ((x.stop.minutes || 0) > win.endBy - cur.r.end + 30 || (quickOver(E.bestOrder(keep.concat([x.stop]), win.head[win.head.length - 1], win.tail.length ? win.tail[0] : null, ctx.tr.min)) && quickOver(kept.concat([x.stop])) && quickOver([x.stop].concat(kept)))) continue;
      // Nor, on a day of more than 10 stops (one pass of single moves and reversed runs repairs it), one that runs the day over
      // or leaves a stop late in every order that pass can reach, timed with no lunch at all: lunch only adds time. A late stop
      // long enough to have lunch inside it (which shortens the visit) still counts as able to fit (Nov 23 odd-trips run: 35
      // stops tried back on a full Vienna day, each a full repair of the day with its lunches, 3 of the 6 seconds it took).
      if (!ctx.ownOrder && keep.length + 1 > 10 && !someOrderFits(keep.concat([x.stop]), win, ctx)) continue;
      const next = keep.concat([x.stop]), c = arrange(next, win, ctx); x.tried = { ids: idsOf(next), c };
      if (!c.r.over && !c.r.late && !(win.hard && win.endBy - c.r.end < E.FILL_MARGIN) && (c.noLunch !== "time" || cur.noLunch === "time" || wanted(x.stop)) && (!appStop(x.stop) || E.lunchLateBy(c) <= E.lunchLateBy(cur))) { keep = next; cur = c; dropped = dropped.filter(y => y !== x); }
      // Not back only because a stop would then be reached after its last entry, with the day not over: that is the reason
      // said, never "the other stops fill the time" (odd-trips roomleft, Nov 24: a museum given up "for time" on a day with
      // 2 h 12 min free at its end; with it in any order a cathedral was reached 2 min after its last entry).
      else if (c.r.late && !c.r.over && x.why === "didn't fit in the time") { const say = lateSay(c, x.stop, ctx); if (say) { x.why = say; x.needs = null; x.timeTold = true; } }
    }
    if (cur.noLunch === "time" && lunchWanted(win)) { const before = keep, t = trimForLunch(keep, win, ctx, cur.r.end); if (t) { keep = t.keep; cur = t.cur; }
      // The quick lunch that shortened visits make room for can still start after 2:30 pm. Then, as in the loop above, a stop
      // the traveler didn't choose gives way: the least worth of those whose loss brings lunch on time, the other visits as
      // long as before they were shortened when the day fits so, and only when the day without it, timed in full, has lunch
      // on time and runs neither over nor late; it is said given up for lunch (Jan 2 2027, odd trips, E232: two afternoon
      // port calls planned from the guide's suggestions, the traveler ticking none, had lunch at 2:31 pm and 2:52 pm and
      // asked the traveler to leave out a sight the app had chosen itself).
      if (t && lateForApp()) {
        const was = E.lunchLateBy(cur), onTime = c => !c.noLunch && !c.r.over && !c.r.late && E.lunchLateBy(c) === 0;
        const outs = keep.filter(s => appStop(s) && (!s.far || !E.has(s, "day-trip"))).sort((a, b) => (a.worth || 0) - (b.worth || 0) || E.byId(a, b));
        for (const s of outs) { let hit = null;
          for (const next of [before.filter(k => String(k.id) !== String(s.id)), keep.filter(k => k !== s)]) {
            if (!onTime(arrange(next, win, ctx, true))) continue; const c = arrange(next, win, ctx); if (onTime(c)) { hit = { next, c }; break; } }
          if (!hit) continue;
          keep = hit.next; cur = hit.c; const s0 = before.find(k => String(k.id) === String(s.id)) || s;
          dropped.push({ id: s.id, name: s.name, wish: !!s.wish, wanted: wanted(s), stop: s0, shut: false, why: "would make lunch start at " + E.clock(E.LUNCH_LATEST + was) + ", after " + E.clock(E.LUNCH_LATEST), needs: null });
          break;
        }
      }
    }
    // R-52, no dead time: a stop the traveler didn't pick never holds the day up at its door. When the best order still
    // has them wait E.IDLE_MAX minutes or more for a sight the app chose itself to open (a museum that opens at 4 pm, two
    // hours after the day's other stops end), that sight gives way and is offered with what fits the free time; the wait
    // is the traveler's to choose. Their own pick and a must-see stay, and the wait is named as free time (95-plan.js).
    // Never the first thing of the day (the day then simply starts later), never on a locked or a group day, nor on a
    // day the traveler put in their own order.
    // Only a wait that is the sight's own: the sights given up take away E.IDLE_MAX minutes of the day's waiting each
    // (E.idleSum: at doors, for boats, before lunch). A wait for the hour of the day is no sight's. After an early arrival
    // with a temple open from 6 am planned first, every sight after it opened at 9: each given up in turn only moved the
    // wait to the next door and at last to lunch (Dec 24, odd trips: four sights given up, a morning of one stop and 4 h
    // 9 min free before lunch; and the day planned another way whenever a later day was the traveler's own, R-21). Two
    // sights that open at the same late hour still give way together: the wait goes with the second.
    const waits = c => E.idleBlocks(c) > 0;
    const filled = stops => { ctx.fillWaits = true; try { return arrange(stops, win, ctx); } finally { ctx.fillWaits = false; } };
    const mine = !d.pinned && !Array.isArray(d.only) && !ctx.ownOrder; // the order is the app's to choose
    // The sights that give way in the day c of the stops ks: one after the other, each the first stop after a stop or a
    // meal that waits E.IDLE_MAX minutes or more, while the day without them still fits (at most 4); of those, as many
    // as take away the most waiting beyond E.IDLE_MAX minutes each (on a tie, the more). { n, keep, cur, run }
    const giveWay = (ks, c) => { const base = E.idleSum(c), run = []; let best = { n: 0, keep: ks, cur: c, v: 0 };
      for (let n = 0, k0 = ks, c0 = c; n < 4; n++) {
        const its = c0.r.items, k = its.findIndex((x, i) => x.t === "stop" && (x.wait || 0) >= E.IDLE_MAX && its.slice(0, i).some(y => y.t === "stop" || y.t === "meal"));
        const s = k < 0 ? null : k0.find(p => String(p.id) === String(its[k].id)); if (!s || !appStop(s) || s.mustSee || E.has(s, "must-see")) break;
        // ...and never for a wait the day can start later for (the stops before it then end as its door opens,
        // E.slideDay): that wait is the hour's, as at the day's first stop (Dec 24 2026)
        { const sl = E.slideOf(c0.r); if (sl && sl.k === k && E.slideDay(c0.r, win, w => walk(c0.seq, w, ctx))) break; }
        const next = k0.filter(p => p !== s), c1 = filled(next); if (c1.r.over || c1.r.late || (c1.noLunch === "time" && c0.noLunch !== "time")) break;
        run.push({ s, wait: its[k].wait, at: its[k].at }); k0 = next; c0 = c1;
        const v = base - E.idleSum(c1) - E.IDLE_MAX * run.length; if (v >= best.v) best = { n: run.length, keep: next, cur: c1, v };
      }
      best.run = run.slice(0, best.n); return best; };
    // ...and first, the day as it now stands is looked at once for its waits: the same stops in an order with less
    // waiting, taken only when nothing else gets worse (E.fillsWait).
    if (mine && waits(cur)) { const c = filled(keep); if (E.fillsWait(c, cur)) cur = c; }
    if (mine) { const g = giveWay(keep, cur), hm = m => m >= 60 ? Math.floor(m / 60) + " h" + (m % 60 ? " " + (m % 60) + " min" : "") : m + " min";
      g.run.forEach(({ s, wait, at }) => dropped.push({ id: s.id, name: s.name, wish: !!s.wish, wanted: wanted(s), stop: s, idle: wait, why: E.opensSaid(ctx.siteDay ? ctx.siteDay(s.id) : null, at) + ", and the day would wait about " + hm(Math.round(wait / 5) * 5) + " for it: left out so you aren't kept waiting. Add it if you'd like to wait for it" }));
      keep = g.keep; cur = g.cur; }
    // R-62: every stop given up for time is said beside the day as it ends up, never beside a draft of it. Each was given
    // up from a day that still held other stops (the longest first, then the next, the try back, a sight left out for its
    // wait), so the minutes it needs and the time left were counted with stops that are no longer there (Dec 22, 342
    // trips: 1,237 of 1,492 such reasons gave other numbers than the day shown, "today's other stops already fill the time
    // until 12:30 pm" on a day done at 12:12 pm, "runs 29 h 5 min past 7:00 pm" on a day 25 min short). Each is told again
    // with the day's own stops, in E.needsBeside's order when it is timed in full (below). One that fits after all comes
    // back, as the try back takes one (that try times most of its tries the quick way, in three orders, and can miss the
    // order that fits: a cathedral left out of a morning that fits it with the park first, at sunrise), and the others are
    // told again beside the day it makes. A stop the try back timed beside these same stops is not timed again (the same
    // stops make the same day).
    // The day with one more stop is the day ordered again with it (arrange) or the day as it ends up with the stop in its
    // best place in the day's own order, whichever costs the day less (E163, below).
    const timed = (next, x) => { const ids = idsOf(next); let c = x.tried && x.tried.ids === ids ? x.tried.c : arrange(next, win, ctx); c = orBetter(c, inOwn(next, win, ctx, cur, x.stop), x.stop, cur, win); if (!mine || !waits(c)) return c; const f = filled(next); return E.fillsWait(f, c) ? f : c; };
    const keptBy = c => !c.r.over && !c.r.late && !(win.hard && win.endBy - c.r.end < E.FILL_MARGIN);
    const waitsOut = (ks, c) => mine && giveWay(ks, c).n > 0; // a sight in the day c of the stops ks would give way for its wait
    const toldForTime = x => x.why === "didn't fit in the time" || (x.timeTold && /^fits in today's free time only /.test(x.why));
    // Most of them are far from fitting. Such a stop is told by what its visit and rides add at its best place in the
    // day's own order (the visit and the rides to it and on, as the reason says, and never less than the visit: the rides
    // there and on can be quicker than the ride they replace) and the time left after the day's last stop. It is timed in
    // full only when that, less all the time the day could give it (its waits, the wait at its first door, its lunch) and
    // 15 minutes more, is still within the time left (Dec 23, 342 trips: timing every one in full made planning 10%
    // slower, with the same stops left in and out as this way). One near fitting is always timed in full: telling it from
    // fewer orders (the try back's quick test of the orders near the day's best one, timed with no lunch) said three sights
    // didn't fit that the day fits with them (Dec 23, 342 trips).
    const roomIn = c => E.idleSum(c) + ((c.r.items.find(y => y.t === "stop") || {}).wait || 0) + ((c.r.items.find(y => y.t === "meal" && y.meal === "Lunch") || {}).min || 0);
    const tell = (x, b) => { if (b.kind === "hours") { x.why = b.say; x.needs = null; x.shut = true; x.fitsNow = false; }
      else if (b.kind === "late") { x.why = b.say; x.needs = null; x.timeTold = true; }
      else { x.why = "didn't fit in the time"; x.needs = b.fits ? b.say + ": add it if you'd like" : b.say; x.fitsNow = !!b.fits; } };
    for (let pass = 0; pass < 3; pass++) {
      let back = null;
      const pts = [win.head[win.head.length - 1]].concat(cur.r.items.filter(y => y.t === "stop").map(y => keep.find(k => String(k.id) === String(y.id))).filter(Boolean)), endP = win.tail.length ? win.tail[0] : null, room = roomIn(cur), left = win.endBy - cur.r.end;
      const rideIn = add => { let best = Infinity; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = i + 1 < pts.length ? pts[i + 1] : endP, c = ctx.tr.min(a, add) + (add.minutes || 0) + (b ? ctx.tr.min(add, b) - ctx.tr.min(a, b) : 0); if (c < best) best = c; } return Math.round(best); };
      for (const x of dropped) {
        if (!toldForTime(x)) continue;
        const next = keep.concat([x.stop]);
        if (!(x.tried && x.tried.ids === idsOf(next))) { const xr = rideIn(x.stop), say = E.fin(xr) && E.fin(left) && xr - left > room + 15 ? timeNeeds(win, cur.r.end + Math.max(xr, x.stop.minutes || 0), cur.r.end, hasOthers(cur.r)) : null;
          if (say) { x.why = "didn't fit in the time"; x.needs = say; x.fitsNow = false; continue; } }
        const c1 = timed(next, x);
        if (keptBy(c1) && (c1.noLunch !== "time" || cur.noLunch === "time" || wanted(x.stop)) && (!appStop(x.stop) || E.lunchLateBy(c1) <= E.lunchLateBy(cur)) && !(waitsOut(next, c1) && !waitsOut(keep, cur))) { back = { x, next, c1 }; break; }
        tell(x, sayBeside(win, cur, c1, x.stop, ctx));
      }
      if (!back) break;
      keep = back.next; cur = back.c1; dropped = dropped.filter(y => y !== back.x);
    }
    dropped.forEach(x => { delete x.tried; delete x.timeTold; delete x.shut; });
    // Spare time is the traveler's (Nov 18, Richard: "I wouldn't do the suggested options. Just let them select to fill
    // the spots."): the app never adds a sight on its own. It names the best unused sights nearby that would still fit,
    // each checked with the day as it is, for the traveler to add if they like. The day itself is only their picks.
    const suggest = [];
    if (d.fillTime !== false && !win.straight) {
      const start = win.head[win.head.length - 1];
      const detour = s => 2 * Math.min(ctx.tr.min(start, s), ...keep.map(k => ctx.tr.min(k, s)));
      const farOk = s => keep.some(k => k.far && E.hav(k, s) <= 2.5); // the rest of a day-trip town, never a day in the city
      // A listing within a few steps of a stop already planned is the same place under another name, or part of it.
      const cands = pool.filter(s => !keep.some(k => String(k.id) === String(s.id) || (E.hav(k, s) < 0.08 && !wanted(s))) && (!s.far || farOk(s)) && (ctx.mayAdd ? ctx.mayAdd(s.id) : ctx.ledger.sightFree(s.id, ctx.dayIdx)))
        .map(s => { const dt = detour(s), near = wanted(s) && dt <= 10; return { s, near, v: near ? Math.max(1, s.worth || 0) : (s.worth || 0) - 0.25 * dt }; })
        // a must-see or a finished voiced tour a few steps off the day's walk is offered first
        // (any that would fit is worth naming: the traveler decides, so a lesser one is offered when nothing better fits)
        // Must-sees first of all (Nov 18: Richard missed the Little Metropolis and Monastiraki; within his rule that the
        // app adds nothing on its own, a must-see that fits is the first thing offered, marked as one).
        .map(x => Object.assign(x, { must: x.s.mustSee || E.has(x.s, "must-see") || x.s.hasGuide ? 1 : 0 }))
        .sort((a, b) => (b.must - a.must) || (b.near - a.near) || b.v - a.v || E.byId(a.s, b.s));
      const room = win.hard ? E.FILL_MARGIN : 0;
      let tries = 0;
      if (cur.noLunch === "time") cands.length = 0; // a day without time for lunch has no room for more
      for (const { s } of cands) {
        if (tries >= 12 || suggest.length >= 4) break;
        const next = keep.concat([s]);
        const rough = E.walkDay(E.bestOrder(next, start, win.tail.length ? win.tail[0] : null, ctx.tr.min), win, ctx.tr.estimate, ctx.siteDay);
        if (rough.over || rough.late || win.endBy - rough.end < room) continue;
        tries++;
        const fitsDay = x => E.roomFor(x, win) && E.keepsDay(x, cur) && E.lunchLateBy(x) <= E.lunchLateBy(cur);
        let c = arrange(next, win, ctx, true);
        if (!fitsDay(c) && tries <= 4) c = arrange(next, win, ctx); // the first few also get the full repair
        if (fitsDay(c)) suggest.push({ id: s.id, name: s.name, minutes: s.minutes || 0, far: !!s.far, must: !!(s.mustSee || E.has(s, "must-see")), voiced: !!s.hasGuide });
      }
    }
    // The traveler's own order is kept, and when the app's order would ride much less (the same stops, lunch, nothing late,
    // back no later) the day says how much more riding theirs costs, beside the one tap back to the app's order (Nov 19).
    let orderExtra = 0;
    if (ctx.ownOrder && keep.length >= 2) {
      const own = ctx.ownOrder; ctx.ownOrder = null;
      try { const b = arrange(keep, win, ctx), extra = Math.round(cur.r.rideMin - b.r.rideMin);
        if (extra >= Math.max(15, cur.r.rideMin / 10) && !b.r.over && !b.r.late && b.r.end <= cur.r.end + 1 && !(b.noLunch && !cur.noLunch)) orderExtra = extra;
      } finally { ctx.ownOrder = own; }
    }
    // Lunch still after 2:30 pm with the traveler's own picks kept: never silent (the lunch rule, Nov 19; E83). The day says
    // when lunch is and which one pick, left out, would bring it on time (the least worth of those that would), as the
    // picker does for a tick that doesn't fit.
    let lateLunch = null;
    // Only when a sight comes before it: a day that starts at 2 pm has its lunch late for no sight's sake, and says nothing.
    const lunchIx = cur.r.items.findIndex(x => x.t === "meal" && x.meal === "Lunch");
    if (lunchWanted(win) && !cur.noLunch && E.lunchLateBy(cur) > 0 && cur.r.items.slice(0, lunchIx).some(x => x.t === "stop")) {
      const at = E.LUNCH_LATEST + E.lunchLateBy(cur), meal = cur.r.items[lunchIx];
      const tries = keep.filter(s => !s.far || !E.has(s, "day-trip")).map(s => { const c = arrange(keep.filter(k => k !== s), win, ctx, true); const m = c.r.items.find(x => x.t === "meal" && x.meal === "Lunch");
        return { s, ok: !c.noLunch && !c.r.over && !c.r.late && m && E.fin(m.at) && E.lunchLateBy(c) === 0, at: m && m.at }; }).filter(t => t.ok)
        .sort((a, b) => (a.s.worth || 0) - (b.s.worth || 0) || a.at - b.at || E.byId(a.s, b.s));
      lateLunch = { at, place: meal ? meal.name : null, without: tries.length ? tries[0].s.name : null, then: tries.length ? tries[0].at : null };
    }
    // R-52: the day starts later when stops come before its first wait (E.slideDay): the same day, without the wait.
    { const b = E.slideDay(cur.r, win, w => walk(cur.seq, w, ctx)); if (b) cur = Object.assign({}, cur, { r: b }); }
    // (the reason of the first stop given up from a day timed the quick way, when it is still as first said: its minutes,
    // from the day ordered in full)
    { const open = later.filter(({ x }) => x.needs === LATER && dropped.includes(x)); if (open.length) { const full = arrange(keep0, win, ctx); open.forEach(({ x, needsOf }) => { x.needs = needsOf(full); }); }
      later.forEach(({ x }) => { if (x.needs === LATER) x.needs = null; }); }
    return { seq: cur.seq, r: cur.r, kept: keep, dropped, suggest, noLunch: lunchWanted(win) ? cur.noLunch || null : null, orderExtra, lateLunch };
  }
  // A dinner suggestion after a land day: the nearest open place to eat not used on another day.
  // The traveler's dinner choice wins: skipped means none; a chosen place is used at its set time (or 6:30 pm), never
  // before the day's end plus the ride there.
  E.DINNER_LAST = 21 * 60 + 30;
  E.dinnerAfter = (win, lastPoint, end, ctx, usedToday) => {
    const my = E.mealPlan(ctx, "Dinner");
    if (win.hard || !lastPoint || my.skip) return null;
    const e = my.pick || eatsNear(lastPoint, ctx, "Dinner", 4).find(x => !(usedToday && usedToday.has(x.k))); if (!e) return null;
    const ride = my.pick ? ctx.tr.min(lastPoint, e.r) : 30, from = my.meal.pinned ? my.meal.from : D.from, at = Math.max(end + ride, from);
    // A day that ends late (an arrival at 10 pm) gets no dinner the app picked at 11:30 pm or past midnight, when most
    // kitchens are closed (outside test round 5, Nov 22); the traveler's own pick or booking stays.
    if (!my.pick && !my.meal.booked && !my.meal.pinned && at > E.DINNER_LAST) return null;
    return Object.assign({ t: "evening", id: "eat:" + e.k, eatKey: e.k, name: E.say(e.r.name), at: Math.max(end + ride, from), min: D.len, lat: e.r.lat, lng: e.r.lng }, my.pick ? { chosen: true } : {}, my.meal.booked ? { booked: true } : {});
  };
})(KEngine);
