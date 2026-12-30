// ---------- Beta 2 app: the new engine plans every day ----------
// Only in the Beta 2 build (build-beta2.sh sets ENGINE2 and adds src/engine/ and the places files). The app gathers
// its trip bucket (zz-engine-bucket.js), the new engine plans the whole trip from it at once (KEngine.planTrip), and
// each day's plan is handed to the screens in the shape they already read, so every screen shows the new engine's
// plan. In the normal build none of this runs.
if (typeof window !== "undefined" && window.ENGINE2 && window.KEngine) (function () {
  const E = window.KEngine;
  let memo = { k: "", plans: null, bucket: null };
  function keyNow() {
    let t; const a = trip.active, sp = trip.spent; try { trip.active = 0; trip.spent = undefined; t = JSON.stringify(trip); } finally { trip.active = a; trip.spent = sp; }
    // An answer arriving for a ride (a timetable search) replans, as it does in the app.
    return strHash(t) + "|" + dataGen + "|" + (typeof nearGen !== "undefined" ? nearGen : 0) + "|" + citiesSig() + "|" + todayISO();
  }
  // The engine weighs many possible rides: it reads the answers known so far without asking for each one. The rides
  // it keeps are asked for when their day is shown (below), as the app does for its plans; an answer that arrives for
  // one of them changes what the plans used, so they are made again with it.
  // The timetable answers as they are: the engine keeps one per kind of ride (part 1) and carries the chosen one's
  // steps, departures and line on the ride itself.
  // The whole trip is planned at once, so the answers read never depend on which day happens to be on screen (Nov 19,
  // Richard's Jul 2: the Athens to Corinth train was kept under Friday's timetable and read under another day's, so it
  // vanished, and the train he then picked "wasn't known"). Each ride reads the answer kept for the trip's own dates,
  // in date order, the first one found (a Friday ride on a Friday's timetable when the trip has one).
  // One date for each kind of timetable day (weekday, Saturday, Sunday) in the trip, earliest first: three looks at most.
  const tripDates = () => { const seen = new Map(); for (const dt of (trip.days || []).map(d => d.date).filter(Boolean).sort()) { const t = Date.parse(dt + "T12:00:00Z"); if (!KEngine.fin(t)) continue; const k = dayKind(new Date(t).getUTCDay()); if (!seen.has(k)) seen.set(k, dt); } return [...seen.values()]; };
  // Asked for thousands of rides on every replan: each pair's answer is kept until an answer arrives (nearGen) or the
  // trip's dates change.
  // (R-25: what keys the kept answers is compared part by part, and each place's part of a pair's key is written once and
  // kept with the place while its position stays the same; the trip's dates are read once for all the answers kept)
  let peekMemo = new Map(), peekDates = null, pgN, pgP, pgL, pgD; const peekLast = new Map(), peekAt = new WeakMap();
  const peekPos = p => { const c = p && typeof p === "object" ? peekAt.get(p) : null; if (c && c.lat === p.lat && c.lng === p.lng) return c.s;
    const s = p.lat + "," + p.lng; if (p && typeof p === "object") peekAt.set(p, { lat: p.lat, lng: p.lng, s }); return s; };
  const peek = (a, b) => { const ds = trip.days || [], d0 = String((ds[0] || {}).date), n = String(nearGen), pk = String(packGen);
    if (n !== pgN || pk !== pgP || ds.length !== pgL || d0 !== pgD) { pgN = n; pgP = pk; pgL = ds.length; pgD = d0; peekMemo = new Map(); peekDates = null; }
    const k = peekPos(a) + ">" + peekPos(b); if (peekMemo.has(k)) return peekMemo.get(k);
    const was = planDate; let r = null; transitPeek = true;
    try { for (const dt of (peekDates || (peekDates = tripDates())).concat([null])) { planDate = dt; r = transitFor(a, b); if (r && r.length) break; } } finally { transitPeek = false; planDate = was; }
    r = withPack(r, a, b); // R-54: the timetable that came with the app, while no live answer has lines (ride-pack.js)
    // R-25: read again after a change elsewhere and found to be the very same rides (each kept ride is one object, so the
    // same ride is the same object), the list handed out before stands, and with it the text written for it (answerText).
    // Every plan is followed by a change count with nothing new in it (askRouteTimes), so without this each tick wrote
    // every timetable out again.
    { const last = peekLast.get(k); if (last && r && last.length === r.length && r.every((o, i) => o === last[i])) r = last; else { if (peekLast.size > 50000) peekLast.clear(); peekLast.set(k, r); } }
    if (peekMemo.size > 50000) peekMemo.clear(); peekMemo.set(k, r); return r; };
  // No answer at all yet for this ride on any of the trip's dates (an answer with no lines counts as an answer).
  const noAnswer = (a, b) => { const was = planDate; let r = null; transitPeek = true;
    try { for (const dt of tripDates().concat([null])) { planDate = dt; r = transitFor(a, b); if (r) break; } } finally { transitPeek = false; planDate = was; } return !r; };
  const given = r => r && r.map(o => Object.assign({}, o, { id: rideId(o), kind: rideKind(o) }));
  const answerOf = (a, b) => given(peek(a, b));
  // R-25: the text of an answer as the planner is given it, kept with the kept answer itself. The engine tells a changed
  // answer by its text; a timetable that came with the app is 15 to 60 KB of it, and it was written out on every look
  // (Dec 15: ticking a sight took a third longer with the shipped timetables). The text is written once for each kept
  // answer: an answer that arrives, a pack that changes or other dates make a new list (peek), whose text is written anew.
  const textMemo = new WeakMap();
  const answerText = (a, b) => { const r = peek(a, b); if (!r || typeof r !== "object") return JSON.stringify(given(r)); let t = textMemo.get(r); if (t === undefined) { t = JSON.stringify(given(r)); textMemo.set(r, t); } return t; };
  const askRides = ep => { (ep && ep.items || []).forEach(x => { if (x.t === "ride" && x.from && x.to && x.mode !== "walk" && x.mode !== "boat" && x.mode !== "lift") { try { transitFor(x.from, x.to); } catch (e) {} } }); };
  // R-33: every walk and taxi the plans take is asked for its real route once (see askRouteTimes in main.js).
  const askRoutes = plans => { const pairs = [];
    (plans || []).forEach(ep => (ep && ep.items || []).forEach(x => { if (x.t !== "ride" || !x.from || !x.to || !KEngine.fin(x.from.lat) || !KEngine.fin(x.to.lat)) return; const d = hav(x.from, x.to); if (d < 0.15) return;
      if (x.mode === "walk" || d <= 3) pairs.push(["foot", x.from, x.to]); if (x.mode !== "walk" && x.mode !== "boat" && x.mode !== "lift" && d > 0.5) pairs.push(["car", x.from, x.to]); }));
    if (pairs.length && typeof askRouteTimes === "function") setTimeout(() => askRouteTimes(pairs), 0); };
  const routeSig = (a, b) => JSON.stringify(typeof routeTimeOf === "function" ? routeTimeOf(a, b) : null);
  // (R-25: written once for each kept answer, like its text: it is asked for every ride on every look at the kept plans)
  const sigMemo = new WeakMap();
  const answerSig = (a, b) => { const r = peek(a, b); if (!r || typeof r !== "object") return "[]"; let t = sigMemo.get(r); if (t === undefined) { t = JSON.stringify(r.map(o => [rideId(o), o.min, o.label])); sigMemo.set(r, t); } return t; };
  // R-06 in every city: a place with no island outlines of its own (no place file, or one built while the map server was
  // busy) gets them from the helper (/islands, the same answer a place file holds), kept on the device. Until they come,
  // the place is planned as before; when they come, the plans are made again with them (Nov 24: islands kept coming back
  // because the across-the-water check only ever ran in the cities with a place file).
  const islesMem = {}, islesTries = {}; let islesGen = 0;
  async function askIsles(key, c) {
    if ((islesTries[key] || 0) >= 6 || islesTries[key + "|busy"]) return; islesTries[key] = (islesTries[key] || 0) + 1; islesTries[key + "|busy"] = true;
    try { const kept = await kv.get("isl:" + key).catch(() => null);
      if (kept && Array.isArray(kept.shapes) && !kept.open) { islesMem[key] = kept; islesGen++; nearGen++; transitShow(); return; }
      if (!freeAI || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
      const r = await fetch(freeAI.url + "/islands?lat=" + (+c.lat).toFixed(3) + "&lng=" + (+c.lng).toFixed(3)); if (!r.ok) return;
      const j = await r.json(); if (!j || !Array.isArray(j.shapes)) return;
      islesMem[key] = j; kv.set("isl:" + key, j); islesGen++; nearGen++; transitShow();
      if (j.open) setTimeout(() => askIsles(key, c), 60000);   // islands not asked yet: the helper goes on from where it stopped
    } catch (e) {} finally { delete islesTries[key + "|busy"]; } }
  function placesWithIsles(bucket) {
    const P2 = window.PLACES2 || {}; let out = null;
    for (const key of Object.keys(bucket.cities || {})) { const P = P2[key], own = P && P.islands && Array.isArray(P.islands.shapes) ? P.islands : null;
      // A place file's island with no answer ("not known": its build couldn't tell) takes the helper's answer for the same
      // island (Nov 24: the build's walk test left Lokrum and 152 of Venice's 155 islands not known).
      if (own && !own.shapes.some(x => x.walk == null && x.id !== own.centreShape)) continue;
      const got = islesMem[key];
      if (got && own) { const by = new Map((got.shapes || []).map(x => [x.id, x]));
        const shapes = own.shapes.map(x => { const h = x.walk == null && by.get(x.id); return h && h.walk != null ? Object.assign({}, x, { walk: h.walk }) : x; });
        out = out || Object.assign({}, P2); out[key] = Object.assign({}, P, { islands: Object.assign({}, own, { shapes }) }); continue; }
      if (got) { out = out || Object.assign({}, P2); out[key] = Object.assign({ key }, P || {}, { islands: got }); continue; }
      const d = (bucket.days || []).find(x => x && x.city === key && ((x.point && KEngine.fin(x.point.lat)) || (x.lodging && KEngine.fin(x.lodging.lat))));
      const c = d && (d.point && KEngine.fin(d.point.lat) ? d.point : d.lodging); if (c) setTimeout(() => askIsles(key, c), 0); }
    return out || P2; }
  if (typeof window !== "undefined") { window.__kairouteIsles = () => ({ gen: islesGen, keys: Object.keys(islesMem), set: (k, v) => { islesMem[k] = v; islesGen++; nearGen++; } }); window.__kairoutePlacesWithIsles = b => placesWithIsles(b); }
  // The whole trip planned once per change (the traveler's trip, an answer arriving, the guides, the date).
  const recent = new Map(), recentAlone = new Map(); // the quick checks' plans kept apart (see alonePlans)
  const aloneTravel = {}; // the ride calculator those plans share (R-25, see alonePlans)
  const stat = { calls: 0, keyMs: 0, bucketMs: 0, checkMs: 0, used: 0, planned: 0 };
  window.__kairouteEngine2Stat = () => Object.assign({}, stat, { used: memo.used ? memo.used.size : 0 });
  // Every sight the engine may plan is one the traveler can see and tick: the sights the places files add (the travel
  // guide's own listings, a day-trip town's sights) join the app's guide once, as the engine sees them (Nov 18: Naples
  // gained 30 sights the engine planned while the list never showed them, so an emptied day could not be emptied).
  function guideFromPlaces(bucket) {
    const seenC = new Set();
    trip.days.forEach(d => { const city = cityFor(d); if (!city || seenC.has(city)) return; seenC.add(city);
      const bc = bucket.cities && bucket.cities[keyOf(city.city)]; if (!bc) return;
      const have = new Set(allSites(city).map(x => String(x.id)));
      const app = (s, far) => Object.assign({ id: s.id, name: s.name, lat: s.lat, lng: s.lng, minutes: s.minutes || 30, category: s.category || "Sight", summary: s.blurb || "",
        mustSee: false, quick: false, unesco: !!s.unesco, fromPlaces: true }, far ? { far: true, town: s.town, townName: s.townName, travel: s.travelNote || "" } : {}, s.web ? { web: s.web } : {});
      const addS = (bc.sites || []).filter(s => !have.has(String(s.id)) && KEngine.fin(s.lat)), addF = (bc.farther || []).filter(s => !have.has(String(s.id)) && KEngine.fin(s.lat));
      if (addS.length) city.sites = (city.sites || []).concat(addS.map(s => app(s, false)));
      if (addF.length) city.farther = (city.farther || []).concat(addF.map(s => app(s, true))); });
  }
  // A quick "does it fit?" check from the Sights list plans the day being checked on its own (the other days of its place
  // still decide which picks move where, but are not planned): planning every other day of the place again for each card made the list keep
  // a phone busy for half a minute after a tick (Nov 20 sweep, Madrid). Only for the list's marks; a tick plans in full.
  let alone = null, shownMemo = null; // shownMemo: the plans last made for the trip as it is (never for a trial)
  let aloneOver = null; // what a day planned alone is planned with instead of its own facts (a re-plan on the day: livePlan)
  window.__kairouteAlone = (d, fn) => { const was = alone; alone = d; try { return fn(); } finally { alone = was; } };
  // What the planner knows of a sight's opening on a day of the trip as shown: the mapped and checked hours it plans
  // with, which the guide's own words may not have. The sights list asks, so a card never says "Needs 47 min" of a
  // sight the planner won't visit that day because it is closed (R-21, Dec 14: a market shut on Sundays).
  window.__kairouteSiteDay = (d, id) => { const i = trip.days.indexOf(d), dd = shownMemo && shownMemo.bucket && shownMemo.bucket.days && shownMemo.bucket.days[i]; return (dd && dd.sites && dd.sites[id]) || null; };
  function alonePlans() {
    const ai = trip.days.indexOf(alone);
    // The places to eat the other days have on their plans stay theirs, as they do when every day is planned: left free,
    // the day planned alone took a restaurant another day holds, and the day each card is weighed against ended at another
    // time than the day on screen (R-21, Dec 13: lunch at another place, "+9 min" on a sight that adds 19).
    // (Not a place this day eats at itself: where two days share one, the whole trip's plan let them, and held for the
    // other it was taken from this day, which then ate elsewhere and ended a few minutes off: takeover-check, 8 odd days.)
    // Only the days before this one hold theirs: the trip is planned in date order, so when this day is planned the days
    // after it have claimed nothing yet, and a place one of them eats at is this day's to take (the later day then finds
    // another). Held for the later day too, a day tried with other sights could not eat where the trip's plan would have
    // it eat, and the quick way dropped a sight the full plan fits (Dec 15, the sample trip: the Byzantine Museum in
    // place of the cathedral on the arrival day, lunch beside it at a place a later day had).
    // (a stop that is also a place to eat is held as one: R-16, E115)
    const eatsOf = j => (((shownMemo.plans[j] || {}).items) || []).filter(x => (x.t === "meal" || x.t === "evening" || (x.t === "stop" && x.eatPlace)) && x.name && !x.packed && !x.onBoard).map(x => x.name);
    const own = shownMemo && shownMemo.plans ? new Set(eatsOf(ai)) : null;
    const held = own ? trip.days.map((o, j) => j >= ai ? [] : eatsOf(j).filter(n => !own.has(n))) : null;
    const k = keyNow() + "|alone:" + ai + (held ? "|" + strHash(JSON.stringify(held)) : "") + (aloneOver ? "|over:" + strHash(JSON.stringify(aloneOver)) : ""), m = recentAlone.get(k); if (m) { recentAlone.delete(k); recentAlone.set(k, m); return m; }
    let bucket = engineBucket(false); packTrip(bucket);
    // Only the guides of the day's own place (and places sharing a sight with it) are needed: the trip's other places
    // aren't planned, so they aren't copied either.
    bucket.cities = E.citiesFor(bucket, ai);
    if (window.PLACES2) { bucket = E.applyPlaces(bucket, placesWithIsles(bucket)); guideFromPlaces(bucket); }
    bucket.days = bucket.days.map((x, i) => i === ai ? Object.assign({}, x, { alone: true }, aloneOver || {}) : held && held[i] && held[i].length ? Object.assign({}, x, { heldEats: held[i] }) : x);
    bucket.answers = (a, b) => answerOf(a, b); bucket.answers.text = answerText;
    bucket.routes = (a, b) => typeof routeTimeOf === "function" ? routeTimeOf(a, b) : null;
    if (typeof routeKnown === "function") bucket.routes.known = routeKnown;
    // R-25: these plans, made one sight at a time, share one ride calculator while everything it was made from and
    // everything it read is still the same (the planner checks that: 95-plan.js travelFor).
    bucket.travelKeep = aloneTravel;
    let plans; try { plans = E.planTrip(bucket); } catch (e) { console.warn("Beta 2 engine", e); plans = []; }
    const mm = { k, plans, bucket, used: new Map() }; recentAlone.set(k, mm); if (recentAlone.size > 40) recentAlone.delete(recentAlone.keys().next().value); return mm;
  }
  function tripPlans() {
    if (alone && trip.days.includes(alone)) return alonePlans();
    stat.calls++; let t0 = performance.now();
    const k = keyNow(); stat.keyMs += performance.now() - t0;
    if (memo.k === k && memo.plans) return syncSeeded(memo);
    // The last few states are kept too: the Sights list tries a sight (a different selection), then the day as it is
    // again, then the next sight; going back to a state planned a moment ago is a lookup, not a new bucket and plan.
    { const m = recent.get(k); if (m && m.plans) { recent.delete(k); recent.set(k, m); memo = m; stat.recent = (stat.recent || 0) + 1; return syncSeeded(memo); } }
    // The plans depend only on what the engine is given (the bucket) and the ride answers known so far. Most changes
    // to the trip or answers arriving (weather, a photo, the day being looked at) leave both as they were: then the
    // plans stand and nothing is planned again. Only a real change of the engine's inputs replans.
    t0 = performance.now(); let bucket = engineBucket(false); packTrip(bucket);
    const ik = strHash(JSON.stringify(bucket)) + "|" + todayISO() + "|" + islesGen; // the places files never change while the app runs; island outlines from the helper may arrive
    // A ride answer arriving replans only when it is an answer the plans used and it changed (answers for rides the
    // plans never take, arriving all the time while the traveler looks around, change nothing).
    stat.bucketMs += performance.now() - t0; t0 = performance.now();
    const same = memo.ik === ik && memo.plans && [...memo.used.values()].every(u => (u.route ? routeSig(u.a, u.b) : answerSig(u.a, u.b)) === u.sig); stat.checkMs += performance.now() - t0;
    // The trip changed but nothing the engine is given did: the plans stand, and the ticks of days still on the app's own
    // picks are set from them again. The starting picks the page writes for a day (seedPicks) can land after the plans
    // were first shown; left alone, such a day's ticks stayed the page's own guess (none) beside a plan with a stop on it
    // (R-21, Dec 13: a second day in one city, "0 sights chosen" over a Day plan with one stop).
    if (same) { memo.k = k; memo.unsynced = true; return syncSeeded(memo); }
    stat.planned++;
    if (window.PLACES2) { bucket = E.applyPlaces(bucket, placesWithIsles(bucket)); guideFromPlaces(bucket); }
    // The app's own public transport answers for each ride (asked for any ride not known yet, as in the app).
    const used = new Map();
    const usedAns = (a, b) => used.set(a.lat + "," + a.lng + ">" + b.lat + "," + b.lng, { a, b, sig: answerSig(a, b) });
    bucket.answers = (a, b) => { const r = answerOf(a, b); usedAns(a, b); return r; };
    bucket.answers.text = (a, b) => { usedAns(a, b); return answerText(a, b); }; // a kept day plan that still stands read this answer too
    // Real routes known so far: a route arriving replans only when the plans asked for that pair (see answers above).
    bucket.routes = (a, b) => { const r = typeof routeTimeOf === "function" ? routeTimeOf(a, b) : null; used.set("r|" + a.lat + "," + a.lng + ">" + b.lat + "," + b.lng, { a, b, route: true, sig: JSON.stringify(r) }); return r; };
    if (typeof routeKnown === "function") bucket.routes.known = routeKnown;
    let plans; try { plans = E.planTrip(bucket); } catch (e) { console.warn("Beta 2 engine", e); plans = []; }
    askRoutes(plans);
    // The bucket is the same after the sync (a seeded day sends only the traveler's own picks), so the plans stand.
    memo = { k, ik, used, plans, bucket, unsynced: true }; recent.set(k, memo); if (recent.size > 8) recent.delete(recent.keys().next().value); return syncSeeded(memo);
  }
  // A day still on the app's own seeding (the traveler hasn't ticked or unticked anything there) shows what the
  // engine planned: its ticks become the engine's stops, so the picker, the counts and the plan always agree.
  // R-28: never from a plan made only to try something (tryDepth): such plans are kept marked unsynced, and the
  // first real look at the same state writes them.
  function syncSeeded(m) {
    if (m && m.plans && !(typeof tryDepth === "number" && tryDepth > 0)) shownMemo = m;
    if (!m || !m.unsynced || (typeof tryDepth === "number" && tryDepth > 0)) return m;
    m.unsynced = false; const plans = m.plans; let synced = false;
    trip.days.forEach((d, i) => {
      const ep = plans[i], fresh = !Array.isArray(d.selected);
      // An empty list with no seeding mark is the app's too (nothing of the traveler's to lose); a non-empty one without
      // the mark (an older trip's picks) is left as it is.
      if (!ep || ep.error || !Array.isArray(ep.items) || d.ready || listIsOwn(d) || (!fresh && !appSeeded(d) && d.selected.length)) return;
      // A sight seen inside another visit (ep.folded: the stop says "Includes ...") is on the day as much as the stops are,
      // so it is ticked with them (R-21, Dec 13: Little Venice was named on the Day plan's lanes visit and shown unticked
      // in Choose sights, and the first tick of any other sight then took it off the day and made that visit shorter).
      const ids = [...new Set(ep.items.filter(x => x.t === "stop" && x.id != null).map(x => x.id).concat(ep.folded || []))];
      // A day not seeded yet is seeded here, from the engine's plan (the old planner's background seeding then has
      // nothing left to do): the sights the traveler named become theirs, as seeding does.
      if (fresh) { const c = cityFor(d); if (!c) return; const w = (typeof wantIds === "function" ? wantIds(d, c) : []); d.selected = []; w.forEach(id => markMine(d, id, true)); }
      else if (ids.map(String).sort().join("|") === d.selected.map(String).sort().join("|")) return;
      d.selected = ids; d.seedSig = seedSigOf(d); d.autoEmpty = !ids.length; synced = true;
    });
    if (synced) { const k2 = keyNow(); if (k2 !== m.k) { recent.delete(m.k); m.k = k2; recent.set(k2, m); } }
    return m;
  }
  window.__kairouteEngine2 = () => JSON.parse(JSON.stringify(tripPlans().plans));
  // The ways from any point to any point on a day, from the plans' own ride layer: the same walks (street routes, climbs),
  // lines, timetables, piers and island outlines the plans use, with no ride choice of the traveler's (a choice belongs to
  // a planned ride). A place on an island the map's paths don't reach is across the water, as in the plans (R-06); a guide
  // sight is read as the plans read it (its travel note, its island). Read by Get there (R-40, the hook below) and by the
  // countdown on the day, from wherever the traveler is (live.js legTo, E189).
  planRide = (d, a, b) => {
    if (!d || !a || !b || !E.hasPos(a) || !E.hasPos(b)) return null;
    const bucket = tripPlans().bucket || {}, city = cityFor(d), key = city ? keyOf(city.city) : "", bc = (bucket.cities || {})[key] || {};
    const P = (placesWithIsles(bucket) || {})[key], I = P && P.islands, homes = E.homeIsles(P, bucket, key);
    // A guide sight as the plans read it (the plans already marked the water it is across); the day's own places (the
    // ship's pier, the station, the hotel) as the plans read them too, never across the water from the day; any other
    // point (the phone's, a place not in the guide) by the plans' own island rule, so never across the water on an island
    // every day of the place starts from (Dec 29, E189: on two test trips whose ship's pier stands on a mapped island, every
    // way back to the pier from the day's own sights was a boat, where the plan walks or takes a taxi).
    const di = trip.days.indexOf(d), bd = (bucket.days || []).find(x => x && x.i === di) || {}, ownPts = [bd.point, bd.lodging].filter(o => o && E.hasPos(o));
    // Where a ride starts that is no guide sight and no step of the day's end (a place to eat, the phone's position): what
    // the plan knows of that place for a ride from it, as a re-plan from there reads it (E.liveFacts: at a stop or meal of
    // the plan all of it, anywhere else the side of the water of the plan's nearest place; Dec 29, E189: from a lunch on an
    // island, a taxi by road where the plan's way back is the ferry).
    let ep = (tripPlans().plans || [])[di]; if (ep && !ep.error && typeof liveOn === "function" && liveOn(d)) ep = livePlan(d, di, ep);
    const planItems = ep && Array.isArray(ep.items) ? ep.items : [], endStep = p => !!(p.fixed || p.backToShip || p.deadline || p.viaLift) || ownPts.some(o => E.hav(o, p) < 0.05);
    const asPlanned = (p, start) => { const x = p.id != null ? (bc.sites || []).concat(bc.farther || []).find(s => String(s.id) === String(p.id)) : null;
      const q = Object.assign({}, x || {}, !x && start && !endStep(p) ? E.liveFacts(p, planItems) : {}, { lat: +p.lat, lng: +p.lng, name: p.name }, p.backToShip ? { backToShip: true } : {}, p.deadline ? { deadline: true } : {}, p.viaLift ? { viaLift: p.viaLift } : {});
      if (!x && !q.acrossWater && I && Array.isArray(I.shapes) && !ownPts.some(o => E.hav(o, q) < 0.05)) { const sh = E.islandAt(I.shapes, q); if (sh && sh.id !== I.centreShape && !homes.has(sh.id) && sh.walk === false) q.acrossWater = sh.name || true; }
      return q; };
    const answers = (x, y) => { const was = planDate; planDate = d.date || null; try { const r = withPack(transitFor(x, y), x, y); return r && r.map(o => Object.assign({}, o, { id: rideId(o), kind: rideKind(o) })); } finally { planDate = was; } };
    const routes = (x, y) => typeof routeTimeOf === "function" ? routeTimeOf(x, y) : null; if (typeof routeKnown === "function") routes.known = routeKnown;
    const tr = E.makeTravel(bucket.prefs || {}, null, bucket.legs, bucket.transit, answers, E.piersOf(bucket), routes);
    // R-54: from wherever the traveler stands on a day with a time to be back, never on a timetable that only came with the app.
    const leg = tr.estimate(asPlanned(a, true), asPlanned(b)); return leg.noPack && KEngine.hardEnd(d.type) ? leg.noPack : leg;
  };
  window.__kairouteRideNow = (i, a, b) => planRide(trip.days[i], a, b);
  // A ship's pier across the water from its place (main.js dayPoint, R-06, E190): by the place's island outlines, with
  // the helper's answers for the islands its file left not known, as the plans read them.
  pierAcross = (d, city, p) => {
    if (!city || !p || !E.hasPos(p)) return "";
    const key = keyOf(city.city), P = (placesWithIsles({ cities: { [key]: 1 } }) || {})[key];
    const mid = () => { const ss = (city.sites || []).filter(x => E.hasPos(x)); return ss.length ? { lat: ss.map(x => +x.lat).sort((a, b) => a - b)[ss.length >> 1], lng: ss.map(x => +x.lng).sort((a, b) => a - b)[ss.length >> 1] } : null; };
    return (P && E.pierAcross(P, p, mid)) || ""; };
  // Whether something says ships tie up at a listed pier (main.js dayPoint, R-07, E194): its name or map kind, or a ship
  // pier the place's file maps within 150 m of it (the file's own reading: one for cruise ships).
  pierBerth = (d, city, p) => { if (!p || !E.hasPos(p)) return false; if (E.berthSaid(p)) return true;
    const P = city && (window.PLACES2 || {})[keyOf(city.city)];
    return !!P && [].concat(P.ports || [], P.piers || []).some(x => x && x.cruise === true && E.hasPos(x) && !E.notShipPlace(x) && E.hav(x, p) <= 0.15); };
  window.__kairoutePierAcross = i => { const d = trip.days[i], c = d && cityFor(d); if (!c) return null; const k = d.type === "port" || d.type === "embark" ? "cruise" : (MODES[d.mode] || {}).list;
    return k === "cruise" ? placedList(c, "cruise").map(x => ({ name: x.name, across: pierAcross(d, c, x) || "", notPier: E.notShipKind(x) || "", noBerth: !x.unknown && !E.notShipKind(x) && !berthOf(d, c, x) })) : []; };
  window.__kairoutePackedBuy = packedBuy; window.__kairoutePackedWords = r => packedWords(r);
  // For the phone test: every pier a boat may leave from, and whether a place is reached only by boat.
  window.__kairoutePiers = () => E.piersOf(tripPlans().bucket || {});
  window.__kairouteBoatPlace = id => { const b = tripPlans().bucket || {}; for (const c of Object.values(b.cities || {})) { const x = [...(c.sites || []), ...(c.farther || [])].find(y => String(y.id) === String(id)); if (x) return E.byBoat(x.travelNote) || E.waterOnly(x); } return false; };
  const MODE = { walk: "walk", ride: "ride", transit: "ride", boat: "ferry", lift: "ride" };
  const UIKIND = { walk: "walk", taxi: "car", ferry: "ferry", bus: "bus", metro: "train", tram: "train", train: "train" };
  const byName = (list, name) => (list || []).find(r => r && r.name === name);
  // A lunch the traveler brings (no place to eat is known in or near the visit it falls in): where to get it on the way.
  // The place to eat nearest the stop before (or the start), a short walk from it, named so the traveler can pick up
  // something to take along; none known, the card says to bring it from the ship or hotel (Richard, Nov 22, Pompeii:
  // "If there is no restaurants in this area, we need to suggest bringing a meal or grabbing something at the previous stop").
  function packedBuy(items, city) {
    const pts = items.filter(it => (it.type === "stop" || it.type === "start") && it.place && KEngine.fin(it.place.lat));
    const visit = pts.length && pts[pts.length - 1].type === "stop" ? pts[pts.length - 1].place : null, prev = pts.length > 1 ? pts[pts.length - 2] : null;
    const out = { inVisit: visit ? visit.name || "" : "" };
    if (!prev || !prev.place) return out;
    const P = prev.place, eat = ((city || {}).restaurants || []).filter(r => r && !r.generic && !r.crowdDrop && KEngine.fin(r.lat) && E.mealPlace(r) && hav(P, r) <= 0.6 && (!visit || hav(visit, r) > 0.6))
      .sort((a, b) => hav(P, a) - hav(P, b) || String(a.name).localeCompare(String(b.name)))[0];
    out.buyNear = prev.type === "start" ? (P.name || String(prev.label || "").replace(/^Leave\s+/i, "") || "your start") : P.name || ""; // the place, never the step's label ("Leave Hotel in Plaka")
    if (eat) out.buy = { name: eat.name, lat: +eat.lat, lng: +eat.lng };
    return out;
  }
  // R-43: what a heart tapped now keeps (ready.js readyMark stores plan.lock): the plan exactly as shown. Stops in order,
  // the sights folded into them, a visit the fit shortened (its length then and before), the places to eat by meal, and
  // the day's times, so a later time change re-plans it and says why.
  function lockOfPlan(d, city, ep, stops) {
    const its = ep.items || [], st = its.filter(x => x.t === "stop" && x.id != null), real = x => !x.packed && !x.onBoard && x.name;
    const mins = {}; st.forEach(x => { if (x.fitMin) mins[x.id] = [x.fitMin, x.trimmedFrom]; });
    return { t: typeof lockTimesNow === "function" ? lockTimesNow(d, city) : null, seq: stops.map(s => s.place.id),
      picks: [...new Set(st.map(x => x.id).concat(ep.folded || []))], order: st.map(x => x.id), mins,
      meals: { Lunch: its.filter(x => x.t === "meal" && x.meal === "Lunch" && real(x)).map(x => x.name), Dinner: its.filter(x => (x.t === "evening" || (x.t === "meal" && x.meal === "Dinner")) && real(x)).map(x => x.name) },
      // Where lunch sits among the stops (the stop it follows, "^" before the first): R-43, a locked day's lunch keeps its
      // place when ride times or guide data change (Dec 11 gate: new street routes moved a locked Athens lunch past the Acropolis).
      lunchAt: (() => { const k = its.findIndex(x => x.t === "meal" && x.meal === "Lunch" && real(x)); if (k < 0) return null; const prev = its.slice(0, k).filter(x => x.t === "stop" && x.id != null).pop(); return prev ? String(prev.id) : "^"; })(),
      late: 0, quick: false, eve: "" };
  }
  function toApp(d, city, ep) {
    const w = dayWindow(d, city); if (w.error) return w;
    if (ep && ep.live) liveWindow(d, w); // a re-plan on the day: its start, from where the traveler is (livePlan)
    if (!ep) return { error: "The new engine has no plan for this day." };
    if (ep.error) return Object.assign({ error: ep.error }, ep.askNight ? { askNight: true } : {}, ep.askArrive ? { askArrive: true } : {}, ep.askLeaveTime ? { askLeaveTime: true } : {});
    const sites = (city.sites || []).concat(city.farther || []), byId = new Map(sites.map(s => [String(s.id), s]));
    const items = [], stops = [], meals = [], evening = [];
    const at = (x, name, extra) => Object.assign({ name: name || x.name || "", lat: x.lat, lng: x.lng }, extra || {});
    ep.items.forEach((x, k) => {
      if (x.t === "ride") {
        // One ride record from the engine (part 1): its kind sets the icon and the line on the map, its label names what
        // it is, its steps say how to make it, the guide's words are a note beside it.
        const leg = { mode: MODE[x.mode] || "ride", kind: UIKIND[x.kind] || (x.mode === "walk" ? "walk" : "car"), how: x.how || (x.mode === "walk" ? "Walk" : "Taxi or car"), km: x.km || 0, min: x.min || 0 };
        // R-50: a walk timed only from the distance while no street route can come (no signal, the helper out of reach) says so.
        if (x.mode === "walk" && x.source === "estimate" && x.min >= 5 && typeof routesUnreachable === "function" && routesUnreachable()) leg.walkEst = true;
        if (x.pierName) leg.pier = x.pierName; if (x.from) leg.from = x.from; if (x.to) leg.to = x.to; if (x.options) leg.options = x.options;
        if (x.ans) leg.transit = x.ans.pack && KEngine.fin(x.fitLeave) ? Object.assign({}, x.ans, { lastLeave: x.fitLeave }) : x.ans; if (x.steps) leg.steps = x.steps; if (x.note) leg.note = x.note; if (x.guideNote) leg.guideNote = x.guideNote; if (x.lost) leg.lost = x.lost; if (x.slack) leg.slack = x.slack; if (x.wayBack) leg.wayBack = x.wayBack; if (x.swapWhy) leg.swapWhy = x.swapWhy; if (x.ownBoat) leg.ownBoat = x.ownBoat;
        // R-49 (E108): a ride is named after a line of the timetable only when the timetable lists that line at the ride's
        // own time. An answer names the quickest way of its kind found in the day (a train known by its own number runs
        // once) and carries every departure of the kind beside it: a ride timed on another of those is named by its kind,
        // and its steps are said as those of the departure they belong to (Dec 15, real timetables: the 5:07 pm train
        // back to the ship read "Train FR 8606", a train that leaves once, at 6:49 am).
        const startAt = KEngine.fin(x.fitLeave) ? x.fitLeave : items.length ? items[items.length - 1].time + (items[items.length - 1].dur || 0) : ep.start;
        const otherOf = (o, fit) => { const A = o && o.ans; if (!A || o.kind === "ferry" || o.mode === "boat" || !Array.isArray(A.kindDeps) || !A.kindDeps.length) return null;
          const own = (Array.isArray(A.deps) ? A.deps : []).filter(q => q && KEngine.fin(q.t)), lv = q => q.t - (KEngine.fin(q.lead) ? +q.lead : (A.access && +A.access.min) || 0), at = fit && KEngine.fin(fit.dep) ? fit.dep : null;
          if (at != null ? own.some(q => Math.abs(q.t - at) <= 1) : KEngine.fin(startAt) && own.some(q => lv(q) >= startAt - 10 && lv(q) <= startAt + 60)) return null;
          const ref = at != null ? at : KEngine.fin(startAt) ? startAt : 0, near = own.slice().sort((p, q) => Math.abs(p.t - ref) - Math.abs(q.t - ref))[0];
          return { own: near ? near.t : null, dep: at }; };
        const kindWord = o => { const w = String(o.kind || "ride"); return w[0].toUpperCase() + w.slice(1); };
        const oth = otherOf(x, KEngine.fin(x.fitDep) ? { dep: x.fitDep } : null);
        if (oth) { leg.otherDep = oth; leg.how = kindWord(x); }
        if (KEngine.fin(x.fitDep) && KEngine.fin(x.fitLeave)) { leg.fitDep = x.fitDep; leg.fitLeave = x.fitLeave; } // the departure the ride is timed on (R-49)
        // R-55: a taxi back past a train of a timetable that came with the app (the day's stops end too late for its last
        // departure in time) says why, with the day that timetable was checked. The engine leaves that ride word for word
        // the ride with no shipped timetable (R-54) and only marks it.
        if (x.backMiss && x.backMiss.pack && x.kind === "taxi") leg.note = KEngine.backMissWhy(x.backMiss, fmtDate(x.backMiss.pack)) + (leg.note ? " " + leg.note : "");
        // R-18: a ride by road because no lines have come in yet (the lookup not answered, the helper busy, no signal) says so.
        // A ride that offers only the map's own lines (a train line from the places file) with no timetable answer yet says
        // so too: more ways, a boat among them, may come (Nov 28 live check: Naples to Sorrento showed the train and taxi,
        // no ferry, and said nothing while the helper answered "too many requests").
        // A timetable that came with the app is no live answer (R-54): its ride says so while the lookup is still out, as a
        // boat, which is never shipped, may be among the ways still to come (Dec 15, the release check: a metro and a train
        // from shipped timetables stood on the day with the lookup refused and said nothing).
        const live = o => !!(o && o.ans && !o.ans.pack), packed = [x].concat(x.options || []).map(o => o && o.ans && o.ans.pack).find(Boolean);
        if (x.mode !== "walk" && x.mode !== "boat" && x.mode !== "lift" && x.from && x.to && !live(x) && (x.options || []).every(o => !live(o))) { const s = transitAsking(x.from, x.to);
          if (s && noAnswer(x.from, x.to)) { leg.asking = s; if (packed) leg.askingPack = packed; if (leg.kind !== "car" || (x.options || []).some(o => !["car", "walk"].includes(UIKIND[o.kind] || "car"))) leg.askingLines = true; } }
        // Every way for this ride is a choice on the plan (the ride chips): a tap saves it as the traveler's own choice for
        // this ride, and the engine plans with it.
        if (x.from && x.to && x.options && x.options.length > 1) {
          leg.key = E.pairKey(x.pairFrom || x.from, x.pairTo || x.to); leg.choice = x.choice;
          // On the way back to the ship, train or plane, a way that would arrive after the time to be back is not offered
          // (stop-card review, Nov 22: slower ways to the ship were still offered beside the one planned).
          // R-48: the page's own day window has no "hard" flag (only the engine's has), so this check never ran and a ride
          // that would land after the time to be back stayed on offer (Dec 7, Naples: a 1 h 53 min train beside a 1 h 7 min
          // taxi, tapped, then refused). The day's type says it, as in the engine.
          const hardDay = !!(w.hard || KEngine.hardEnd(d.type));
          const nx = ep.items[k + 1], leave = nx && nx.t === "end" && KEngine.fin(nx.at) ? nx.at - (x.min || 0) : null;
          const inTime = o => !(hardDay && leave != null && KEngine.fin(ep.endBy) && o.id !== x.choice && leave + o.min > ep.endBy);
          // R-48 (Dec 7, AI read of Richard's trips: a 2 h 30 min train listed under "leave by 5:56 pm", which was the taxi's
          // time): on the way back, a slower way still on offer says its own leave-by, so no time on the card is one it can't keep.
          // Said on the planned way too when it is not the quickest, so a chip reads the same before and after a tap (R-28).
          const quick = Math.min(...x.options.filter(inTime).map(o => o.min).filter(KEngine.fin));
          const fitOf = o => o && o.fit && KEngine.fin(o.fit.leave) && KEngine.fin(o.fit.ride) ? o.fit : null;
          const ownBy = o => hardDay && fitOf(o) ? { leaveBy: fitOf(o).leave } : hardDay && leave != null && KEngine.fin(ep.endBy) && KEngine.fin(quick) && o.min > quick ? { leaveBy: ep.endBy - o.min } : {};
          // R-49 (Dec 9): a way timed from a real departure shows its own ride, door to door (the train's 1 h 8 min), never the
          // time from leaving to the back-by (1 h 46 min with the spare), beside the leave-by for that departure.
          leg.choices = x.options.filter(inTime).map(o => Object.assign({ id: o.id, label: otherOf(o, o.id === x.choice && KEngine.fin(x.fitDep) ? { dep: x.fitDep } : fitOf(o)) ? kindWord(o) : o.how, min: fitOf(o) ? fitOf(o).ride : o.min, kind: UIKIND[o.kind] || "car" }, o.kind !== "walk" && o.source !== "timetable" ? { est: true } : {}, ownBy(o))); // est: no timetable confirms its time
        }
        items.push({ type: "travel", leg, time: (items.length ? items[items.length - 1].time + (items[items.length - 1].dur || 0) : ep.start) }); return;
      }
      if (x.t === "start") { items.push({ type: "start", place: Object.assign({}, w.head[0] || at(x)), time: x.at, label: w.startLabel }); return; }
      if (x.t === "end") { items.push({ type: "end", place: Object.assign({}, w.tail[w.tail.length - 1] || at(x)), time: x.at, label: w.endLabel || "Day done" }); return; }
      if (x.t === "fixed") { items.push(Object.assign({ type: "fixed", place: at(x, x.name, { minutes: x.min, fixed: true }), time: x.at }, x.up ? { up: true } : {}, x.head ? { head: true } : {})); return; }
      if (x.t === "stop") {
        const s = byId.get(String(x.id)); const p = Object.assign({}, s || at(x), { minutes: x.min });
        p.bonus = !!x.bonus; // the engine's own word: a stop it planned is part of the day, whatever the guide's listing says
        if (x.lunchCut) p.lunchCut = x.lunchCut; // lunch is inside this visit
        if (x.lunchIn) p.lunchIn = Object.assign({}, x.lunchIn); // a brought lunch eaten during this visit, at this time
        if (x.lunchSay) p.lunchSay = x.lunchSay; // no lunch fits today: said on the visit lunchtime falls in
        if (x.within) p.within = x.within; if (x.includes) p.includes = x.includes; if (x.includesIds) p.includesIds = x.includesIds.slice();
        const it = Object.assign({ type: "stop", place: p, time: x.at }, x.wait ? { wait: x.wait } : {}, x.late ? { ohLate: x.late } : {}, x.hours ? { hours: x.hours } : {});
        items.push(it); stops.push(it); return;
      }
      if (x.t === "meal" || x.t === "evening") {
        // A lunch brought along and eaten during the visit just before it: a line on that visit, not a row of its own (its
        // time is inside the visit's).
        if (x.during != null) { const st = stops[stops.length - 1]; if (st && String(st.place.id) === String(x.during)) { st.place.lunchIn = Object.assign({ at: x.at, min: x.min }, st.place.lunchIn || {}, { packed: !!x.packed }, x.packed ? packedBuy(items, city) : {}); return; } }
        const label = x.meal || "Lunch", m = MEALS.find(z => z.label === label) || MEALS[0];
        const r = x.onBoard ? { name: "Back on board", onBoard: true, generic: true, lat: x.lat, lng: x.lng, alts: [] } : x.packed ? Object.assign({ name: "Bring your own", packed: true, generic: true, lat: x.lat, lng: x.lng, alts: [] }, packedBuy(items, city)) : Object.assign({}, byName(city.restaurants, x.name) || at(x), { alts: [] });
        if (x.booked) Object.assign(r, { booked: true, why: "Your reservation at " + fmt(x.at) + "." }); // a table the traveler booked shows as theirs
        if (!r.generic) { if (x.fromMap) r.fromMap = true; r.hoursKnown = !!x.hoursKnown; if (x.openSpans) r.openSpans = x.openSpans; } // what is known about it, said on its card
        const it = { type: x.t === "evening" ? "evening" : "meal", meal: Object.assign({}, m, { len: x.min || m.len }), place: r, time: x.at };
        if (x.early > 0 && x.t === "meal") it.early = x.early; // here before lunch starts: the card shows the real arrival and the time to spare
        items.push(it); (x.t === "evening" ? evening : meals).push(x.t === "evening" ? it : r);
      }
    });
    // The rides' clock: each starts where the item before it ends.
    items.forEach((it, k) => { if (it.type !== "travel") return; const p = items[k - 1]; if (p) it.time = p.time + (p.type === "travel" ? p.leg.min : p.type === "meal" ? p.meal.len : p.place && p.place.minutes || 0); });
    const dropped = (ep.dropped || []).map(id => byId.get(String(id))).filter(Boolean);
    const walkKm = items.filter(i => i.type === "travel" && i.leg.mode === "walk").reduce((a, i) => a + (i.leg.km || 0), 0);
    return { city, w: Object.assign({}, w, { start: ep.start, endBy: ep.endBy }), items, stops, dropped, dropWhy: Object.assign({}, ep.dropWhy || {}), folded: (ep.folded || []).slice(), elsewhere: [], quickMeals: false, along: [], bonus: stops.filter(s => s.place.bonus).map(s => s.place), fill: [], noLunch: ep.noLunch || null, orderExtra: ep.orderExtra || 0, suggest: (ep.suggest || []).map(x => { const p = byId.get(String(x.id)); return p ? { place: p, minutes: x.minutes, far: x.far, rideMin: x.rideMin, must: !!x.must, voiced: !!x.voiced } : null; }).filter(Boolean),
      meals, evening, swaps: [], closedToday: [], lock: lockOfPlan(d, city, ep, stops), locked: !!(ep.lockKept || ep.lockHeld), seen: false, seenBroke: false, seenSkipped: [],
      lockBroken: (typeof lockWhyNow === "function" && lockWhyNow(d, city)) || false, routeX: null, start: ep.start, endBy: ep.endBy, end: ep.end, walkKm, over: !!ep.over,
      engine2: { leaveAt: ep.leaveAt || null, explain: ep.explain || [], explainKind: (ep.explain || []).map(E.explainKind), movedOut: ep.movedOut || [], waysToFit: ep.waysToFit || null, leftOut: ep.leftOut || [], safe: !!ep.safe } };
  }
  // Running late on the day (live.js: "Running late? Re-plan from now", or by itself when the traveler falls behind): the
  // rest of the day planned again from where the traveler is, at the time of the re-plan, with the stops the day's plan
  // has that are not done yet, the meals already eaten left out, and the day's end, its ride back and its time to leave
  // by as they were. Planned alone, so no other day of the trip changes. A day that can't
  // be planned that way says so: never the plan as it was in its place (Dec 27, E178: this planner never read the re-plan,
  // so the day stayed as it was, at its morning times, under "Re-planned at 2:18 pm ... Everything left still fits").
  function livePlan(d, i, ep) {
    if (!ep || ep.error || !Array.isArray(ep.items)) return ep;
    const over = E.liveOver(d.live, ep, mealPrefsFor(d)); // (the engine's one copy: the check of every re-plan plans with it too)
    const was = aloneOver, wasAlone = alone; aloneOver = over; alone = d; let lp;
    try { lp = (tripPlans().plans || [])[i]; } finally { aloneOver = was; alone = wasAlone; }
    if (!lp || lp.error) return { error: (lp && lp.error) || "The rest of the day couldn't be planned from here." };
    return Object.assign({}, lp, { live: true });
  }
  // The engine chooses each untouched day's stops, so the old planner's late hand-out of a day trip stays off.
  if (typeof leadLate === "function") leadLate = function () {};
  const oldDay = buildPlanForDay;
  buildPlanForDay = function (d) {
    // A day saved with a kind of day, or a way of travel, this version doesn't know: nothing planned on a guess (E170).
    const lost = lostWhy(d); if (lost) return { error: lost };
    const city = cityFor(d); if (!city) return null;
    const i = trip.days.indexOf(d); if (i < 0) return oldDay(d); // a day outside the trip (a preview): the old planner
    // A day the new planner can't plan says so plainly and shows nothing else (Nov 20 review: it quietly showed the old
    // planner's day, with its looser safety rules, and nobody could tell which planner made it).
    try { if (window.__kairouteFailDay === i) throw new Error("phone check: a forced error"); let ep = tripPlans().plans[i]; if (liveOn(d)) ep = livePlan(d, i, ep); askRides(ep); return toApp(d, city, ep); } catch (e) { console.warn("Beta 2 day", e); window.__kairouteDayErrors = (window.__kairouteDayErrors || 0) + 1; return { error: "This day couldn't be planned. Nothing is shown rather than a plan we can't stand behind: change a pick or reload, and tell us if it stays." }; }
  };
})();
