// Beta 2 engine, part 9: the timed day. Walks a finished order through the clock: rides, waits for opening, time at
// each stop, meals inside their hours, the fixed steps at both ends. It decides nothing: it only reports what the
// order gives, including any stop reached after its last entry and whether the day ends in time. Used both to check a
// candidate order (with stable estimates) and to write the shown plan (with live ride times when given).
(function (E) {
  // Extra time on the way back to a ship, train or plane for t minutes of riding: none under 10, then half of it up to 15,
  // then 30% (at least 15). It only grows with the riding.
  E.slackFor = t => t < 10 ? 0 : t < 30 ? Math.min(15, Math.ceil(t / 2 / 5) * 5) : Math.max(15, Math.round(t * 0.3 / 5) * 5);
  // The extra time a way back to a ship, train or plane needs on top of what its rides already carry (rides: { mode, min,
  // slack }): E.slackFor of its riding that isn't on foot, less the extra already in it. One rule for the day's end (walkDay,
  // below) and for the countdown on the day, from wherever the traveler is (Dec 29, E189).
  E.wayBackNeed = rides => { const has = rides.reduce((a, x) => a + (+x.slack || 0), 0), base = rides.reduce((a, x) => a + (x.mode === "walk" ? 0 : +x.min || 0), 0) - has;
    return Math.max(0, E.slackFor(base) - has); };
  E.MEAL_SEATED = 15; // minutes early at a place to eat that are no idle wait
  // seq: stops and meals in order. win: the day's window. ride(a, b) -> leg { min, mode }. siteDay(id) -> today's hours facts.
  // from: { r, k } resumes from an earlier walk r of the same day whose first k stops match seq (lunch tried in each
  // gap re-walks only from that gap on); the answer is the same as walking seq from the start.
  const farMemo = new WeakMap();
  E.walkDay = (seq, win, ride, siteDay, from) => {
    const O = win.head[0], Z = win.tail.length ? win.tail[win.tail.length - 1] : null, st = from && from.r && from.r.states && from.r.states[from.k];
    const items = st ? from.r.items.slice(0, st.n) : [], states = [];
    let clock = win.start, prev = O, late = 0, waits = 0, rideMin = 0;
    if (st) ({ clock, prev, late, waits, rideMin } = st); else items.push({ t: "start", name: O && O.name, at: clock });
    // Where the way back begins in the day's items: after its farthest place from the end (the spare for the ship, train
    // or plane counts every ride from there, below; R-54 reads it for the last ride). Null on a day with no such end.
    const backFrom = () => { if (!(win.hard && Z && E.hasPos(Z))) return null;
      // Each spot's distance from the end is kept between walks of the same day (planning time, Nov 23).
      let far = -1, fd = -1, zm = farMemo.get(Z); if (!zm || zm.lat !== Z.lat || zm.lng !== Z.lng) farMemo.set(Z, zm = { lat: Z.lat, lng: Z.lng, m: new Map() });
      seq.forEach((p, i) => { if (!E.hasPos(p)) return; let n = zm.m.get(p.lat); if (!n) zm.m.set(p.lat, n = new Map());
        let dd = n.get(p.lng); if (dd === undefined) n.set(p.lng, dd = E.hav(Z, p)); if (dd > fd) { fd = dd; far = i; } });
      return states[far + 1].n; };
    const go = (p, type) => {
      let leg = ride(prev, p);
      // A timetabled line with no departure near this time (E.runsAt) is never planned on: the taxi instead, said.
      const deadlineRide = !!(p && (p.backToShip || p.deadline));
      // R-48 (Dec 7, review of Richard's ship day): the way back to a ship, train or plane is checked at the time the traveler
      // is told to leave too, not only when the plan's last stop ends. The screens fill the time between with free time and
      // say "leave by" the latest time (back-by less the ride), so a line known only to run early in the afternoon was
      // checked at 1:14 pm and shown as "leave by 4:45 pm". It must run near both; the reason names the time that fails.
      // R-49 (Dec 7): on the way back, every timetabled way is timed by a real departure (E.depFit): its time becomes from
      // the walk to that departure's stop until the time to be back, so its leave-by is that walk's start. A timetabled way
      // the traveler didn't pass over is taken instead of the taxi when it now wins by the usual rule (E.publicWins); one
      // planned with no departure that arrives in time goes to the taxi below, said.
      // R-54 (Dec 15): a timetable that came with the app (E.packOnly), which no live answer has confirmed, on a day with a
      // time to be back. It may time the ride out from where the day starts, and the last ride back, and that one only
      // on a departure that leaves no later than the ride would with no shipped timetable at all (leg.noPack: the same
      // ride worked out without it, part 1). Every other ride of such a day is that ride, and so is the last one when the
      // shipped train has no departure by then, or a live timetable already answers for the ride. So a shipped timetable
      // can name an earlier train back and never a later leave-by, and no ride towards the ship rests on it alone.
      // (the ride with no shipped timetable as the day would end with it: the spare for the whole way back, worked out at
      // the day's end for every ride after its farthest place, sits on the last ride and is part of its leave-by)
      const twinEnd = twin => { const n = backFrom(); if (n == null) return twin.min; const sl = +twin.slack || 0, others = items.slice(n).filter(x => x.t === "ride"), has = others.reduce((a, x) => a + (x.slack || 0), 0);
        const base = others.reduce((a, x) => a + (x.mode === "walk" ? 0 : x.min || 0), 0) - has + (twin.mode === "walk" ? 0 : twin.min) - sl; return twin.min + Math.max(0, E.slackFor(base) - has - sl); };
      // R-55 (Dec 15): the way back first. A day was filled up to the time its taxi back must leave, and a train or bus back
      // needs to leave sooner (it is slower, and it goes when it goes): so with a timetable in hand the full day still
      // went back by taxi, "no train is confirmed near 5:37 pm (the next one known leaves about 5:42 pm)", after going out
      // by train. early(): the last listed departure of a timetabled way that is back in time, when it leaves before the
      // day's stops end and the way wins over the taxi at that departure by the usual rule (E.publicWins: never a
      // departure hours early, the times known are a sample). On the first planning the ride is the taxi as before, and
      // carries that departure (backMiss); the day is then planned once more with win.backFirst (E.fitDay, part 7), where
      // such a way is timed by that departure all the same, so the day reads as running over by the minutes its stops
      // end too late, and the stops give way as on any day that runs over. Nothing here moves a leave-by later: the
      // departure is a listed one that lands with the ship rule's spare (E.depFit), under R-54's cap when it came with
      // the app.
      const early = (o, cap, tx) => { if (!tx || !E.fin(tx.min) || !E.fin(win.endBy)) return null; const L = E.depFit(o, 0, win.endBy, cap); return L && L.leave < clock && E.publicWins(win.endBy - L.leave, tx.min) ? L : null; };
      const depFor = (o, cap, tx) => E.depFit(o, clock, win.endBy, cap) || (win.backFirst ? early(o, cap, tx) : null);
      let miss = null; const missed = (o, L) => { if (L && !win.backFirst && (!miss || L.leave > miss.leave)) miss = Object.assign({ kind: o.kind, leave: L.leave, dep: L.dep }, E.packOnly(o) ? { pack: o.ans.pack } : {}); };
      let packCap;
      if (win.hard && leg.noPack) {
        const twin = leg.noPack, live = o => !!(o && o.ans && !o.ans.pack && o.source === "timetable" && o.kind !== "ferry" && o.kind !== "walk" && o.kind !== "taxi");
        if (!deadlineRide) { if (!win.head.includes(prev)) leg = twin; }
        else if (!E.fin(win.endBy) || !E.fin(twin.min) || live(twin) || (twin.options || []).some(live)) leg = twin;
        else { const cap = win.endBy - twinEnd(twin), tx0 = (leg.options || []).find(o => o.kind === "taxi"), capFit = o => depFor(o, cap, tx0), f0 = E.packOnly(leg) ? capFit(leg) : null;
          if (E.packOnly(leg) && !(f0 && (leg.mine || !tx0 || E.publicWins(win.endBy - f0.leave, tx0.min)))) { if (!f0) missed(leg, early(leg, cap, tx0)); leg = twin; }
          else { packCap = cap; if (leg.options) { const keep = leg.options.filter(o => !E.packOnly(o) || capFit(o));
            if (leg.kind === "taxi" && !leg.mine && !keep.some(E.packOnly)) leg.options.forEach(o => { if (E.packOnly(o)) missed(o, early(o, cap, tx0)); });
            leg = Object.assign({}, leg, { options: keep }); if (keep.length < 2) delete leg.options; } } }
      }
      let fit = null, noFit = false;
      if (deadlineRide && win.hard && E.fin(win.endBy)) {
        const timed = o => o && o.ans && o.kind !== "ferry" && o.kind !== "walk" && o.kind !== "taxi" && o.source === "timetable";
        const capOf = o => packCap !== undefined && E.packOnly(o) ? packCap : undefined; // R-54 (above)
        const tx = (leg.options || []).find(o => o.kind === "taxi");
        const opts = (leg.options || []).map(o => { if (!timed(o)) return o; const f = depFor(o, capOf(o), tx); return f ? Object.assign({}, o, { min: win.endBy - f.leave, slack: win.endBy - f.leave - f.ride, fit: f }) : o; });
        if (leg.options) leg = Object.assign({}, leg, { options: opts });
        const mineO = opts.find(o => o.id === leg.choice);
        if (timed(Object.assign({ ans: leg.ans, kind: leg.kind, source: leg.source }))) {
          const f = mineO && mineO.fit || depFor(leg, capOf(leg), tx);
          // A real departure that only fits hours early (the listed times are a sample, R-48) loses to the taxi by the usual
          // rule, unless the traveler chose this way: then it is the R-48 case below, said.
          if (f && (leg.mine || !tx || E.publicWins(win.endBy - f.leave, tx.min))) { fit = f; leg = Object.assign({}, leg, { min: win.endBy - f.leave, slack: win.endBy - f.leave - f.ride, depAt: f.dep, leaveAt: f.leave }); }
          else { noFit = true; if (!f) missed(leg, early(leg, capOf(leg), tx)); }
        } else if (leg.kind === "taxi" && !leg.mine && tx) {
          const best = opts.filter(o => o.fit).sort((x, y) => x.min - y.min)[0];
          if (!best) opts.forEach(o => { if (timed(o)) missed(o, early(o, capOf(o), tx)); }); // R-55
          if (best && E.publicWins(best.min, tx.min)) { fit = best.fit; leg = Object.assign(E.legAs(leg, best), { options: opts, depAt: best.fit.dep, leaveAt: best.fit.leave, transitMode: (best.ans && best.ans.mode) || best.kind }); delete leg.fit; if (leg.note) { leg.note = leg.note.replace(E.noTimeNote, "").trim(); if (!leg.note) delete leg.note; } }
        }
      }
      const lateAt = deadlineRide && win.hard && E.fin(win.endBy) && E.fin(leg.min) ? win.endBy - leg.min : null;
      const atNow = fit ? true : E.runsAt(leg, clock, deadlineRide), atLate = fit ? true : noFit ? false : lateAt == null || lateAt <= clock || E.runsAt(leg, lateAt, true);
      if (!atNow || !atLate) { const clk = clock; clock = !atLate && lateAt != null ? Math.max(lateAt, clock) : clock; try {
        const t = (leg.options || []).find(o => o.kind === "taxi"), nx = E.nextDepAfter(leg, clock);
        // Times known only up to well before it is needed: the search didn't reach that hour, which is not the same as no
        // train (Nov 22 live probe: trains known until 9:53 am, said as "no departure near 3:59 pm"). Said as not known.
        // The same when the helper said its answer is incomplete (hours of the day it couldn't read): a missing hour is
        // not a missing train.
        const last = E.lastLeave(leg), part = !!(leg.ans && leg.ans.partial), short = nx == null && last != null && last < clock - E.DEP_GAP;
        const hole = !part && !short ? E.depGap(leg, clock) : null;
        // R-48 (Dec 7, Richard's ship day: "Omg, really"): the reason is one short sentence the traveler can act on.
        // Which hours the search answered is the app's business, not the traveler's: "the times found so far only reach
        // 9:50 am; the times near 4:18 pm aren't known yet, so this ride is planned by taxi until they are" said the same
        // thing in 30 words and read as the app giving up. Every case here is the same true fact: no departure is
        // confirmed near the time. The case is kept on the ride (noConfirm) for the checks.
        // R-55: a way with a listed departure that is back in time, only too early for today's stops, says that: its trains
        // are confirmed, and "no train is confirmed near" the hour was untrue of it. (Not of a timetable that came with
        // the app: that ride stays word for word the ride with no shipped timetable, R-54.)
        const tooLate = miss && t && !miss.pack && miss.kind === leg.kind ? E.backMissWhy(miss) : null;
        const why = tooLate || E.noConfirmWhy(leg, clock, !!t, hole || part || short ? null : nx);
        leg = t ? E.legAs(leg, t, why) : Object.assign({}, leg, { note: (leg.note ? leg.note + " " : "") + why, noRun: true });
        leg.noConfirm = tooLate ? "early" : hole ? "gap" : part ? "partial" : short ? "short" : "none"; if (tooLate) leg.backMiss = miss; } finally { clock = clk; } }
      // (the taxi planned from the start, beside a way that would be back in time: the same reason, once. Beside a
      // timetable that came with the app the ride stays, word for word, the ride with no shipped timetable (R-54): it is
      // only marked, for the second planning and for the page, which says the reason with the day the timetable was
      // checked.)
      if (miss && leg.kind === "taxi" && !leg.backMiss && !leg.noRun) { const why = miss.pack ? null : E.backMissWhy(miss);
        leg = Object.assign({}, leg, { backMiss: miss }, why ? { note: (leg.note ? leg.note + " " : "") + why } : {}); }
      // On a day with a time to be back, a boat is planned only on a sailing a timetable confirms (E.boatUnsure): else a
      // taxi when the road reaches, else the place across the water isn't planned today, with the reason (never an hour
      // allowed at the pier for a boat that may not come).
      let unsure = null;
      // The traveler's own choice of the boat (the ride's choice, or a place across the water they picked) is planned all
      // the same, said plainly, with an hour at the pier for the boat back (Richard, Nov 21: "Yes, your pick, with a
      // warning"); the app never takes such a boat on its own. Lunch inside that visit is part of it: the boat back from
      // the island's lunch place is the same boat (Nov 21 live check: Capri alone "could never fit" a 9 h 45 min day).
      const isleStop = leg.isle === "back" ? prev : p, ownBoat = !!(leg.mine || (leg.isle && isleStop && !isleStop.guideWish && !isleStop.moved && (isleStop.wish || isleStop.insideWish))); // a picked place counts as choosing its boat only when a boat is the only way there (across the water); a town the road reaches too keeps the boat a choice (live check Nov 27, a coast town: the app took the boat itself and said "you chose it")
      // R-06 (E65, Nov 27, Richard: his own ferry to a town along the coast refused again): a boat the traveler chose is refused only
      // when real sailing times say it can't work (it doesn't run that month, or no sailing near the time needed). A boat
      // whose answer has no sailing times at all (a ferry known from the map, its answer carrying no departures) is the
      // accepted rule's case (Richard, Nov 26): planned, said as not confirmed, with up to an hour at the pier for the boat
      // back to the ship. Before, only the words "no sailing times are known" counted, and a map ferry from the helper read
      // "the timetable found gives no sailing times", so the traveler's own boat went back to a taxi.
      if (win.hard && leg.kind === "ferry" && (unsure = E.boatUnsure(leg, clock, win.date))) {
        if (ownBoat && E.boatNoTimes(leg, win.date)) {
          const backBoat = leg.isle === "back" || deadlineRide, wait0 = +((leg.ans || {}).wait) || 0, add = backBoat && leg.isle !== "back" ? Math.max(0, E.PIER_BACK - wait0) : 0;
          if (add) leg = Object.assign({}, leg, { min: leg.min + add, pierBack: add });
          const why = "No sailing times are confirmed for this boat (" + unsure + "): it is planned because you chose it. " + (backBoat ? "Up to an hour at the pier is allowed for the boat back; ask at the pier for the last boat back when you land, and leave for the ship by the time shown." : "Check the sailings at the pier, and the last boat back, before you go.");
          // The boat back with a road home too: a fallback said on the ride, timed from the taxi's own leave-by, so a last
          // boat that leaves earlier than planned never costs the ship (review of E65, Nov 27).
          const tx = backBoat ? (leg.options || []).find(o => o.kind === "taxi") : null, txBy = tx && E.fin(win.endBy) ? win.endBy - tx.min : null;
          const fb = txBy == null ? "" : txBy >= clock ? " If there is no boat by " + E.clock(txBy) + ", take a taxi no later than " + E.clock(txBy) + " (about " + tx.min + " min, back in time)."
            : " A taxi back takes longer than the boat (about " + tx.min + " min), so if there is no boat you would be late: ask for the last boat back before you set out, and take the taxi early if it is uncertain.";
          leg = Object.assign({}, leg, { note: (leg.note ? leg.note + " " : "") + why + fb, ownBoat: unsure }, txBy != null ? { taxiBy: txBy } : {}); unsure = null;
        } else { const t = (leg.options || []).find(o => o.kind === "taxi");
          // Refused, said truly: a boat the traveler chose is never told "pick the boat yourself" (they did).
          leg = t ? E.legAs(leg, t, ownBoat ? "You chose the boat, but " + unsure + ", so this ride is planned by taxi to be back in time." : "The boat isn't planned on its own on a day with a time to be back: " + unsure + ", so this ride is planned by taxi. Pick the boat yourself to take it anyway.") : Object.assign({}, leg, { unsure, noRun: true }); if (t) unsure = null; } }
      // A stop whose spot isn't sure (its sources don't agree on where it is and nothing told which is right: the travel
      // guide and the encyclopedia put it in different places, its point is far from the bigger place it is part of, or the
      // map's own element for it is far from its one written point; tools/places/where.cjs and the helper's placeOf): the
      // ride's time is said as not sure, never shown as a fact (Nov 22 outside test: a ride of 17 minutes by taxi between
      // two places a 2-minute walk apart). Dec 29 (E188): the reason is said in words true of each of those; it named the
      // travel guide and the encyclopedia for a sight whose one point lay 1.9 km from the old town it is part of.
      const dz = [prev, p].find(x => x && x.posDoubt);
      if (dz) leg = Object.assign({}, leg, { note: (leg.note ? leg.note + " " : "") + "Where " + dz.name + " is isn't sure (its sources don't agree on where it is), so this ride's time may be wrong: check the spot on a map before you set off.", posDoubt: dz.name });
      const ri = E.rideItem(leg, leg.parts ? { parts: leg.parts } : null); if (fit) { ri.fitLeave = fit.leave; ri.fitDep = fit.dep; } items.push(ri); clock += leg.min; rideMin += leg.min;
      if (leg.noRun) { late++; ri.noRun = true; }
      // The way back on a timetable (to a ship, a train or a plane, or a boat on such a day) waits for its real departure:
      // the ride's own time holds only the usual wait, so any longer wait until the next known departure is added (Nov 21:
      // a sailing 55 minutes off was planned as if it left at once, eating the extra time kept for delays).
      if (!fit && !leg.noRun && leg.ans && (deadlineRide || (win.hard && leg.kind === "ferry"))) {
        // (a fitted ride, R-49, already waits for its own departure)
        const nx = E.nextLeave(leg, clock - leg.min);
        const extra = nx == null ? 0 : Math.max(0, nx - (clock - leg.min) - (+leg.ans.wait || 0));
        if (extra > 0) { clock += extra; waits += extra; ri.wait = (ri.wait || 0) + extra; ri.depWait = extra; } }
      // The place across the water is the stop the boat serves: the one it leaves from on the way back, else the one it reaches.
      if (unsure && leg.isle === "back") { const s = items.slice().reverse().find(x => x.t === "stop"); if (s) s.noBoat = unsure; }
      // A boat that doesn't sail before a set time (the guide's first boat): the wait at the pier is part of the day.
      if (leg.first && clock < leg.first.at + leg.first.after) { const w = leg.first.at + leg.first.after - clock; clock += w; waits += w; ri.wait = w; ri.firstBoat = leg.first.at; }
      const it = { t: type, id: p.id || null, name: p.name, min: p.minutes || 0 };
      if (unsure && leg.isle !== "back" && type === "stop") it.noBoat = unsure;
      if (type === "stop") { const sd = siteDay ? siteDay(p.id) : null, f = E.hoursFit(sd && sd.oh, clock, p.minutes);
        if (f.wait) { clock += f.wait; waits += f.wait; it.wait = f.wait; } if (f.late > 0) { late++; it.late = f.late; }
        if (p.bonus) it.bonus = true; if (p.along) it.along = true; }
      // Early at a place to eat: seated with a drink and the menu, the first quarter hour is no idle wait (Nov 19: lunch
      // 1.7 km out of the way, to save five minutes before the kitchen opened). Longer is still a wait.
      // Twenty minutes or more before lunch starts is free time, named on the meal (Nov 20 review: the day jumped to lunch with
      // nothing said).
      if (type === "meal") { const m = p.mealOf; if (clock < m.from) { it.early = m.from - clock; if (m.from - clock >= E.IDLE_MIN) it.freeBefore = m.from - clock; waits += Math.max(0, m.from - clock - E.MEAL_SEATED); clock = m.from; }
        // The place's own hours that day, read and checked exactly as a sight's (E.hoursFit): wait for it to open (the first
        // quarter hour seated is no idle wait), and a meal that can't finish before closing is late by the minutes it runs
        // over (Nov 19 review: lunch was planned when the restaurant was shut).
        // A wait for the place to open counts with the wait for lunchtime: twenty minutes or more of it is free time, named
        // (Nov 21, Bahamas test trip: 1.5 h before a lunch place opened, with nothing said).
        if (p.oh) { const len = p.len || m.len, f = E.hoursFit(p.oh, clock, len);
          if (f.wait) { it.early = (it.early || 0) + f.wait; waits += Math.max(0, f.wait - E.MEAL_SEATED); clock += f.wait; const idle = (it.freeBefore || 0) + f.wait; if (idle >= E.IDLE_MIN) it.freeBefore = idle; } if (f.late > 0) { it.shut = true; it.lateMeal = (it.lateMeal || 0) + f.late; } } it.meal = m.label; it.min = p.len || m.len; if (m.booked) it.booked = true; if (m.pinned) it.pinned = true; if (p.chosen) it.chosen = true; if (p.toGo) it.toGo = true; if (p.fromMap) it.fromMap = true; if (p.packed) it.packed = true; if (p.during != null) it.during = p.during; if (clock > m.to) it.lateMeal = (it.lateMeal || 0) + clock - m.to; }
      it.at = clock; items.push(it); clock += it.min; prev = p;
    };
    const keep = () => states.push({ clock, prev, late, waits, rideMin, n: items.length });
    if (st) { for (let i = 0; i <= from.k; i++) states.push(from.r.states[i]); }
    else { win.head.slice(1).forEach(p => go(p, "fixed")); keep(); }
    // from.cap: the caller only wants a day that runs no more than cap minutes past its time (a lunch tried where the day is
    // already full, an order tried in a repair). Once the clock plus the visits still to come is past that, the rest of the walk
    // can't change the answer: it stops there and says the day is over (planning time, Nov 23). The same for more stops late
    // than from.lateCap, more than 45 minutes of waiting over from.waitFrom, more minutes riding than from.rideCap, or (from.noShut) a
    // meal at a place that is shut: each only grows as the day goes on.
    const cap = from && from.cap != null ? Math.max(from.cap, win.hard || win.strict ? 0 : 5) : null;
    let rest = 0; if (cap != null) { for (const p of seq) rest += Math.max(0, p.mealOf ? p.len || p.mealOf.len || 0 : p.minutes || 0); for (const p of win.tail) rest += Math.max(0, p.fixed ? p.minutes || 0 : 0); }
    for (let i = 0; i < seq.length; i++) { const p = seq[i];
      if (cap != null) rest -= Math.max(0, p.mealOf ? p.len || p.mealOf.len || 0 : p.minutes || 0);
      if (st && i < from.k) continue; go(p, p.mealOf ? "meal" : "stop"); keep();
      if ((cap != null && clock + rest - win.endBy > cap) || (from && ((from.lateCap != null && late > from.lateCap) || (from.waitFrom != null && waits - from.waitFrom > 45)
        || (from.rideCap != null && rideMin > from.rideCap) || (from.noShut && items[items.length - 1].shut)))) return { items, end: Infinity, late, waits, rideMin, over: Infinity, states, cut: true }; }
    win.tail.forEach((p, i) => go(Object.assign({}, p, { minutes: p.fixed ? p.minutes : 0 }), i === win.tail.length - 1 ? "end" : "fixed"));
    // The extra time for the ship, train or plane belongs to the whole way back (Nov 20 review: a stop beside the ship
    // took the extra off the long taxi back from a far site). Every ride after the day's farthest place counts, and the
    // extra slides with their time (E.slackFor), never less than what the rides already carry.
    if (win.hard && Z && E.hasPos(Z)) {
      const back = items.slice(backFrom()).filter(x => x.t === "ride"), need = E.wayBackNeed(back);
      // It sits on the last ride, into the ship: the time to leave the last stop comes that much earlier.
      const last = back[back.length - 1];
      if (need > 0 && last) { last.min += need; last.slack = (last.slack || 0) + need; last.wayBack = need; rideMin += need; clock += need; const e = items[items.length - 1]; if (e.t === "end") e.at += need; }
    }
    if (!Z) items.push({ t: "end", name: "Day done", at: clock });
    const end = clock, over = end - win.endBy;
    return { items, end, late, waits, rideMin, over: over > (win.hard || win.strict ? 0 : 5) ? over : 0, states };
  };
  // R-52, no dead time (Dec 24 2026): a day never waits at a door it could simply start later for. Its first wait of
  // E.IDLE_MIN minutes or more at a stop's door, when only stops and the plain rides between them come before it (no
  // meal, no fixed step, no boat, no ride on a timetable): { k: the door's place in the day's items, by: the minutes the
  // day can start later (that wait and any shorter one before it), id: the door's }. Null when there is none. (Dec 24,
  // test trips: a square open at any hour planned at 7:02 am, and the cathedral after it, which opens at 9:30 am, given
  // up for its 1 h 40 min wait; a park walked at sunrise, and then 2 h 11 min at a cathedral's door.)
  const plainRide = x => !x.wait && !x.parts && !x.noRun && !x.noConfirm && x.depAt == null && x.fitLeave == null && !x.firstBoat && !x.unsure;
  E.slideOf = r => { if (!r || r.cut || !r.items) return null; const its = r.items; let w = 0, n = 0;
    for (let k = 1; k < its.length; k++) { const x = its[k];
      if (x.t === "ride") { if (!plainRide(x)) return null; continue; }
      if (x.t !== "stop" || x.late || x.noBoat) return null;
      if (n && (x.wait || 0) >= E.IDLE_MIN) return { k, by: w + x.wait, id: x.id };
      w += x.wait || 0; n++; }
    return null; };
  // The day r started that much later: walkFrom(win) walks the same order in the window given. Taken only when it is the
  // same day without the wait: the same stops and rides at the same lengths, none late or shut, the door no longer
  // waited at, and every time from the door on as it was (so the way back, lunch and every leave-by are unchanged). It
  // weighs as the wait it takes away (E.dayCost), so an order is never chosen for a later start it allows. Null: it can't.
  E.slideDay = (r, win, walkFrom) => { const s = E.slideOf(r); if (!s || !E.fin(win.start)) return null;
    const b = walkFrom(Object.assign({}, win, { start: win.start + s.by }));
    const same = !!b && !b.cut && b.late <= r.late && b.over <= r.over && b.end === r.end && b.rideMin === r.rideMin && b.items.length === r.items.length
      && !!b.items[s.k] && (b.items[s.k].wait || 0) < E.IDLE_MIN && r.items.every((x, i) => { const y = b.items[i];
        return x.t === y.t && String(x.id) === String(y.id) && x.min === y.min && !y.late === !x.late && !y.shut === !x.shut && !y.noRun === !x.noRun
          && (x.t !== "ride" || (x.mode === y.mode && x.kind === y.kind && x.note === y.note)) && (i < s.k || x.at === y.at); });
    if (!same) return null; b.waits = r.waits; b.slid = { by: s.by, id: s.id }; return b; };
})(KEngine);
