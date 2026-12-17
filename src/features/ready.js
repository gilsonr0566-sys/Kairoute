// ---------- Day ready: the heart (Richard, Nov 14) ----------
// One tap on the heart says "this day is planned the way I want it". The heart shows on that day in the day list,
// and the app stops reshuffling the day on its own: its picks and optional stops stay as they were. A change the
// traveler didn't make (a sight now closed, a ride that no longer fits, a later re-plan on the day) still goes in,
// because safety comes first; the heart then turns to an outline with a note saying what changed, until they
// confirm the day again. Saved with the trip, so it works offline and syncs to their other devices.
// When every day is hearted, a short celebration: "Your trip is ready".
// What the heart vouches for: the traveler's own sights on the day (order and times may shift with fresh ride times).
// Optional stops are kept as they were where they still fit, but coming or going doesn't count as a change.
const readyStops = plan => plan && !plan.error ? plan.stops.filter(s => !s.place.along && !s.place.bonus).map(s => s.place) : [];
const readySig = plan => readyStops(plan).map(p => p.id || p.name).sort().join("|");
// Days that can be hearted: any day with a plan of its own (a day at sea or on board counts once it has a plan).
const readyDays = () => trip.days.filter(d => !throughTo(d) && (noShore(d) || cityFor(d)));
const selSig = d => selKey(d);
function selKey(d) { return (Array.isArray(d.selected) ? d.selected.slice().sort() : []).join("|"); }
// A change the app makes to a hearted day's sights (a pick that no longer fits once the ship leaves earlier, a sight
// now closed, a guide merging two copies of a sight) is not the traveler's change: the heart must turn to an outline
// with a note, not go quietly off. Every place the app edits d.selected on its own calls this with the key from before.
// The same goes for the "these are still the app's own picks" mark (seedSig): a pick the app took off doesn't make the
// list the traveler's, so a famous day trip found later can still lead the day (Pompeii on Naples, Nov 14).
function readyKeep(d, was) { if (!d) return; if (d.ready && d.ready.sel != null && d.ready.sel === was) d.ready.sel = selKey(d); if (typeof d.seedSig === "string" && d.seedSig === was) d.seedSig = selKey(d); }
function readyState(d) {
  if (!d || !d.ready) return "";
  if (d.ready.lock) try { aliasRepair(d); } catch (e) {} // a day the old fold bug left with a stale id (taken-off.js)
  // The traveler changed the day's sights themselves: it's theirs to mark ready again (no warning needed).
  if (d.ready.sel != null && d.ready.sel !== selSig(d)) return "";
  if (noShore(d) || !cityFor(d)) return "ok";
  let plan = null; try { plan = buildPlan(d); } catch (e) { return "ok"; }
  if (plan && !plan.error && plan.lockBroken) return "changed"; // a time change (or safety) made the app change the day
  // A heart from before the lock: the plan it vouches for is locked now, the first time it's seen unchanged.
  if (plan && !plan.error && !d.ready.lock && plan.lock && readySig(plan) === d.ready.sig) { d.ready.lock = plan.lock; readyLater(); }
  return !plan || plan.error || readySig(plan) === d.ready.sig ? "ok" : "changed";
}
let readySaveT = 0;
function readyLater() { if (readySaveT || typeof setTimeout === "undefined") return; readySaveT = setTimeout(() => { readySaveT = 0; save(); }, 0); }
function readyMark(d) {
  let plan = null; if (!noShore(d) && cityFor(d)) { try { plan = buildPlan(d); } catch (e) {} }
  d.ready = { at: Date.now(), sel: selSig(d), sig: readySig(plan), names: readyStops(plan).map(p => p.name), bonus: plan && !plan.error ? (plan.bonus || []).map(x => x.id) : [] };
  if (plan && !plan.error && plan.lock) d.ready.lock = plan.lock; // the whole plan, kept as it is: order, optional stops, places to eat
  d.ready.pulse = 0;
}
// What changed since the heart was tapped, in a few words.
function readyChange(d) {
  if (readyState(d) !== "changed") return null;
  const now = readyStops(buildPlan(d)).map(p => p.name), was = d.ready.names || [];
  const added = now.filter(n => !was.includes(n)), gone = was.filter(n => !now.includes(n));
  const p = buildPlan(d); return { added, gone, why: p && !p.error ? p.lockBroken || "" : "" };
}
// Counted in calendar days, as the trip's length is (tripFacts): a day that moves from one city to another is one day,
// ready when both its parts are.
const readyCount = () => { const by = new Map(); readyDays().forEach(d => { const k = d.date || d.id; by.set(k, (by.has(k) ? by.get(k) : true) && readyState(d) === "ok"); }); return { done: [...by.values()].filter(Boolean).length, of: by.size }; };
const heartSVG = on => `<svg class="heartico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7.5-4.6-10-9.3C.4 8.6 2.3 4.5 6.2 4.5c2.3 0 3.8 1.3 4.6 2.6h2.4c.8-1.3 2.3-2.6 4.6-2.6 3.9 0 5.8 4.1 4.2 7.2C19.5 16.4 12 21 12 21z" ${on ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2"'}/></svg>`;
// The heart in the day's head, next to Rename.
function heartBtn(d) {
  const s = readyState(d), label = s === "ok" ? "Day locked" : s === "changed" ? "Changed: tap to lock" : "Lock this day";
  // A brief pulse the first time the heart is shown changed, so the traveler notices; not on every redraw.
  let pulse = ""; if (s === "changed" && !d.ready.pulse) { d.ready.pulse = Date.now(); readyLater(); pulse = " pulse"; } else if (s === "changed" && Date.now() - d.ready.pulse < 2500) pulse = " pulse";
  return `<button class="linkbtn heartbtn ${s || "off"}${pulse}" data-act="dayready" aria-pressed="${s === "ok"}" title="${s === "ok" ? "Tap to unmark this day" : "Tap when this day is planned the way you want it"}">${heartSVG(s === "ok")}<span>${label}</span></button>`;
}
// The small heart on a day in the day list (top strip and Trip screen).
const heartDot = d => { const s = readyState(d); return s ? `<span class="dheart ${s}" aria-label="${s === "ok" ? "Day ready" : "Changed since you marked it ready"}">${heartSVG(s === "ok")}</span>` : ""; };
function readyBanner(d) {
  const c = readyChange(d); if (!c) return "";
  const bits = [c.added.length ? `added ${c.added.map(esc).join(", ")}` : "", c.gone.length ? `took off ${c.gone.map(esc).join(", ")}` : ""].filter(Boolean).join(" and ");
  // Each sight taken off with the one reason known (it closed that day, or the numbers of the time), never an either/or.
  // (Beta 2: the planner's own reason for each stop it gave up, R-43; never a guess.)
  const pl = (() => { try { return buildPlan(d); } catch (e) { return null; } })(), dw = pl && !pl.error ? pl.dropWhy || {} : {};
  const dropWhyOf = n => { const p = ((pl && pl.dropped) || []).find(x => x && x.name === n); return p && dw[p.id] ? String(dw[p.id]) : ""; };
  const whys = c.gone.map(n => { const b = (d.bumped || []).find(x => x.name === n), w = b ? bumpWhy(d, b) : dropWhyOf(n); return w ? `${esc(n)} ${esc(w)}` : ""; }).filter(Boolean);
  const txt = c.why ? `Your locked day changed because ${esc(c.why)}${bits ? `: Kairoute ${bits}` : ", so Kairoute re-planned it"}.` : `You marked this day ready, then Kairoute ${bits || "changed it"}.${whys.length ? " " + whys.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(". ") + "." : ""}`;
  return `<div class="banner warn readychg" role="status"><span>${txt} Check the plan and tap the heart to lock it again.</span><button class="btn small" data-act="dayready">${heartSVG(true)} Lock again</button></div>`;
}
// ---- Your trip is ready ----
let celebrateOpen = false;
function celebrateHTML() {
  const ds = trip.days, nDays = new Set(ds.map(x => x.date).filter(Boolean)).size || ds.length, cities = new Set(ds.filter(x => !noShore(x) && x.destination).map(x => keyOf(mainPlace(x) || x.destination))).size;
  let sights = 0; ds.forEach(d => { if (noShore(d) || !cityFor(d)) return; try { sights += readyStops(buildPlan(d)).length; } catch (e) {} });
  const off = typeof offFresh === "function" ? offFresh() : null, offOk = !!(off && off.ready);
  return `<div class="celebrate" id="celebrate" role="dialog" aria-modal="true" aria-labelledby="celTitle">
    <div class="celcard">
      <svg class="celroute" viewBox="0 0 240 120" aria-hidden="true">
        <path class="celpath" d="M20 96 C 60 96, 70 40, 120 52 S 190 92, 222 30" fill="none" stroke="var(--route)" stroke-width="6" stroke-linecap="round"/>
        <circle class="celsun" cx="222" cy="30" r="13" fill="#F28C38"/>
        <g class="celrays" stroke="#F28C38" stroke-width="3" stroke-linecap="round"><path d="M222 6v6M222 48v6M198 30h6M240 30h-6M205 13l4 4M239 13l-4 4"/></g>
        <circle cx="20" cy="96" r="7" fill="var(--route)"/>
      </svg>
      <h2 id="celTitle">Your trip is ready</h2>
      <p class="lede">Every day is planned the way you want it.</p>
      <div class="celstats"><div><b>${nDays}</b><span>day${nDays === 1 ? "" : "s"}</span></div><div><b>${cities}</b><span>${cities === 1 ? "place" : "places"}</span></div><div><b>${sights}</b><span>sights</span></div></div>
      ${offOk ? `<p class="celoff ok">✓ Saved for offline: no internet needed on the trip.</p>` : `<button class="btn" data-act="celoffdl">Download for offline</button>`}
      <button class="btn ghost" data-act="celclose">${offOk ? "Done" : "Later"}</button>
    </div></div>`;
}
function celebrate() {
  if (celebrateOpen) return; celebrateOpen = true;
  const el = document.createElement("div"); el.innerHTML = celebrateHTML(); document.body.appendChild(el.firstElementChild);
  const c = document.getElementById("celebrate"); requestAnimationFrame(() => c && c.classList.add("on"));
  const b = c && c.querySelector("[data-act=celoffdl], [data-act=celclose]"); if (b) b.focus();
}
function celebrateClose() { const c = document.getElementById("celebrate"); if (c) c.remove(); celebrateOpen = false; }
// After a heart is tapped: the moment the last day is hearted, celebrate (once per trip; replay from the Trip screen).
function readyCheckAll() {
  const c = readyCount();
  if (c.of && c.done === c.of && !trip.celebrated) { trip.celebrated = Date.now(); save(); setTimeout(celebrate, 350); }
  if (c.done < c.of && trip.celebrated) { delete trip.celebrated; save(); }
}
function readyTripLine() {
  const c = readyCount(); if (!c.of) return "";
  return `<div class="readyline"><span class="dheart ${c.done === c.of ? "ok" : ""}">${heartSVG(c.done === c.of)}</span><span><b>${c.done} of ${c.of}</b> days ready</span>${c.done === c.of ? `<button class="linkbtn" data-act="celebrate">See your trip summary</button>` : ""}</div>`;
}
if (typeof document !== "undefined") document.addEventListener("click", e => {
  const t = e.target.closest && e.target.closest("[data-act]"); if (!t) return;
  const act = t.dataset.act;
  if (act === "dayready") { const d = day(); if (!d) return; if (readyState(d) === "ok") delete d.ready; else readyMark(d); save(); render(); readyCheckAll(); }
  else if (act === "celebrate") celebrate();
  else if (act === "celclose") celebrateClose();
  else if (act === "celoffdl") { celebrateClose(); view = "trip"; render(); setTimeout(() => { const b = document.querySelector('[data-act="offdl"]'); if (b && !b.disabled) b.click(); }, 50); }
});
if (typeof document !== "undefined") document.addEventListener("keydown", e => { if (e.key === "Escape" && celebrateOpen) celebrateClose(); });
if (typeof window !== "undefined") window.__kairouteReady = { state: i => readyState(trip.days[i]), mark: i => { readyMark(trip.days[i]); save(); readyCheckAll(); }, clear: i => { delete trip.days[i].ready; save(); }, count: readyCount, change: i => readyChange(trip.days[i]), days: () => readyDays().map(d => trip.days.indexOf(d)),
  // For the checks: the day's plan in short (stops and meals, in order), and new outside data the planner would use.
  shape: i => { const pl = buildPlan(trip.days[i]); return pl && !pl.error ? pl.items.filter(x => x.type === "stop" || x.type === "meal").map(x => (x.type === "meal" ? x.meal.label + ": " : "") + x.place.name).join(" > ") : "no plan"; },
  // R-43 checks: the day's plan in full (every stop and meal with its time and length, and the notes), as the planner gives it.
  full: i => { const d = trip.days[i]; if (!d || noShore(d) || !cityFor(d)) return ""; let pl; try { pl = buildPlan(d); } catch (e) { return "error " + e.message; } if (!pl || pl.error) return "no plan: " + ((pl && pl.error) || "");
    return pl.items.filter(x => x.type === "stop" || x.type === "meal" || x.type === "evening").map(x => fmt(x.time) + " " + (x.type === "stop" ? "" : (x.meal && x.meal.label || x.type) + ": ") + (x.place && x.place.name) + " " + (x.type === "stop" ? x.place.minutes : x.meal ? x.meal.len : "") + "m").join(" > ") + " || " + ((pl.engine2 && pl.engine2.explain) || []).join(" / "); },
  // R-43 checks (tools/ui/heart-check.cjs): new guide data on the locked days' places, a heart as an older build saved it,
  // the traveler's change of a day's start, and every day's plan with one day's heart off for a moment.
  // A day locked with no stops (the Dec 4 class) gets an open place beside where it starts, which it would take at any hour
  // if its lock were not held.
  drift: ix => { const done = new Set(); ix.forEach((i, k) => { const d = trip.days[i], c = cityFor(d); if (!c) return; const pl = buildPlan(d); if (!pl || pl.error) return;
      if (!pl.stops.length) { const w = dayWindowSafe(d, c), O = w && w.head && w.head[w.head.length - 1], t = allSites(c).find(s => s && !s.far && !s.classic && s.town == null && !s.acrossWater && KEngine.fin(s.lat));
        if (O && KEngine.fin(O.lat) && t) c.sites.unshift(Object.assign({}, t, { id: "heart-test-mustsee-" + k, name: "Heart Test Must-See Square " + (k + 1), category: "square", kind: "", mustSee: true, minutes: 20, quick: false, indoor: false, lat: +O.lat + 0.0005, lng: +O.lng + 0.0005, oh: null, hours: null, closed: null, alias: [], onWalk: undefined, guide: undefined, srcOnly: false, posDoubt: false, roadGap: 0, show: null, travel: undefined, access: undefined, tickets: undefined, howToSee: undefined })); }
      else { const f = pl.stops[0].place; c.sites.unshift(Object.assign({}, f, { id: "heart-test-mustsee-" + k, name: "Heart Test Must-See " + (k + 1), mustSee: true, minutes: 20, quick: false, lat: +f.lat + 0.0005, lng: +f.lng + 0.0005, oh: null, hours: null, closed: null, alias: [] })); }
      const r0 = (c.restaurants || []).find(r => r && !r.generic && KEngine.fin(r.lat)); if (r0) pl.stops.forEach((s, n) => c.restaurants.unshift(Object.assign({}, r0, { name: "Heart Test Taverna " + (k + 1) + "-" + (n + 1), lat: +s.place.lat + 0.0002, lng: +s.place.lng + 0.0002 })));
      if (!done.has(c)) { done.add(c); (c.restaurants || []).forEach(r => { r.top = !r.top; r.recommended = !r.recommended; }); } });
    dataGen++; planGen++; render(); },
  oldHeart: i => { const d = trip.days[i], pl = buildPlan(d); if (!pl || pl.error) return null; const ids = pl.stops.map(s => s.place.id); if (ids.length < 2) return null;
    d.ready = { at: Date.now(), sel: selKey(d), sig: readySig(pl), names: readyStops(pl).map(p => p.name), bonus: [], lock: { t: null, seq: ids, late: 0, quick: false, eve: "" } }; save();
    const c = cityFor(d), f = pl.stops[0].place; c.sites.unshift(Object.assign({}, f, { id: "heart-test-old", name: "Heart Test Old Must-See", mustSee: true, minutes: 20, quick: false, lat: +f.lat - 0.0005, lng: +f.lng - 0.0005, oh: null, hours: null, closed: null, alias: [] }));
    dataGen++; planGen++; render(); return ids.map(String); },
  ids: i => { const pl = buildPlan(trip.days[i]); return pl && !pl.error ? pl.stops.map(s => String(s.place.id)) : []; },
  // The day's own times as the planner reads them (minutes after midnight): the heart check makes a day with no stops.
  win: i => { const d = trip.days[i], c = d && cityFor(d), w = c && dayWindowSafe(d, c); return w && !w.error ? { start: w.start, endBy: w.endBy, straight: !!w.straight } : null; },
  setStart: (i, t) => { const was = trip.days[i].startTime; trip.days[i].startTime = t; save(); dataGen++; render(); return was; },
  // Only a look (trying: R-28, E97): with the heart off, the day would otherwise be ticked from the plan made meanwhile,
  // and keep those ticks once its heart is back (Dec 17: the heart check's next part then saw a changed day).
  without: i => { const d = trip.days[i], keep = d.ready; delete d.ready; dataGen++; let s = ""; try { s = trying(() => readyDays().map(x => window.__kairouteReady.shape(trip.days.indexOf(x))).join(" | ")); } finally { d.ready = keep; dataGen++; } render(); return s; },
  plan: i => { const pl = buildPlan(trip.days[i]); return pl && !pl.error ? { over: !!pl.over, locked: !!pl.locked, why: pl.lockBroken || "", lock: trip.days[i].ready && trip.days[i].ready.lock ? trip.days[i].ready.lock.t : null } : null; },
  newData: i => { const d = trip.days[i], c = cityFor(d), pl = buildPlan(d), first = pl.stops[0].place;
    c.sites.push(Object.assign({}, first, { id: "lock-test-mustsee", name: "Lock Test Must-See", mustSee: true, minutes: 15, quick: false, oh: null, hours: null, closed: null, bonus: false, lat: +first.lat + 0.0006, lng: +first.lng + 0.0006 }));
    (c.restaurants || []).reverse().forEach(r => { r.top = false; r.crowdTop = false; r.recommended = !r.recommended; });
    planGen++; dataGen++;
    const copy = JSON.parse(JSON.stringify(d)); delete copy.ready; const ix = trip.days.length; trip.days.push(copy);
    try { const p2 = buildPlan(copy); return !!(p2 && !p2.error && p2.items.some(x => x.place && x.place.id === "lock-test-mustsee")); } finally { trip.days.splice(ix, 1); planGen++; } } };
// ---------- The heart's lock (Richard, Nov 16: "The heart locks things down barring a time change") ----------
// When a day is hearted, its plan is kept as it was: every stop in its order (the traveler's picks, optional stops and
// quick sights on the way), each stop's time there, and the places to eat. Nothing the app does in the background
// (a re-plan when a guide or ride time arrives, a meal swap, a better loop, the day fill) changes it. What can:
//  - a change to the day's times or setup (ship arrival or all aboard, boarding, flight or train time, start time,
//    hours to sightsee, hotel, a table booked): the day is planned again for the new times;
//  - the hearted plan no longer being safe: a stop now closed that day, or rides slow enough that the day would run
//    past its hard end (the ship never waits: Rule #2).
// Then the plan says what forced it (plan.lockBroken), the heart turns to an outline with a short pulse, and one tap
// locks the new plan.
function lockTimes(d, city, w) {
  const thru = throughFrom(d), L = lodgingFor(d, city);
  return { type: d.type || "", mode: d.mode || "", start: d.startTime || "", hours: d.hours == null ? "" : String(d.hours), time: d.time || "",
    arrive: d.portArrive || "", aboard: d.allAboard || "", tender: !!d.tender, board: d.boardTime || "", thru: (thru && thru.time) || "",
    back: !!d.returnToStart, bags: !!d.noBags, stay: (L && L.name) || "", lodge: JSON.stringify(trip.lodging[cityKeyFor(d) || keyOf(d.destination)] || {}), book: JSON.stringify(d.booked || {}), meals: JSON.stringify(d.mealPrefs || {}),
    set: [!!d.rain, !!d.alongWay, d.fillTime !== false, trip.style || "mix", (trip.prefs && trip.prefs.pace) || "moderate"].join("|"),
    endBy: d.type === "arrival" ? null : Math.round(w.endBy) }; // an arrival day's end depends on the ride in, which isn't a time the traveler set
}
// ---------- R-43 (Nov 28, Richard's Jun 30: "I went to lock it and it took a site off") ----------
// The Beta 2 planner plans the whole trip at once. A heart tap must change no plan, this day's or any other's: the
// heart keeps the plan exactly as shown (plan.lock: its stops in order, the sights folded into them, a visit the fit
// shortened, and where each meal is eaten), and the planner is sent that, only while it still holds: not when the
// traveler changed the day's sights (theirs to lock again) or a time the day depends on (the screen then says which).
// lockTimes' endBy is left out: in Beta 2 it comes from ride answers, not from a time the traveler set.
function lockTimesNow(d, city) { const t = lockTimes(d, city, { endBy: 0 }); t.endBy = null; return t; }
function lockForEngine(d, city) {
  const R = d && d.ready, L = R && R.lock; if (!L || !city) return null;
  if (R.sel != null && R.sel !== selKey(d)) return null;
  if (L.t && lockTimeWhy(L.t, lockTimesNow(d, city), d)) return null;
  // A heart from before Nov 28 kept only the stops' ids (seq): held as those stops, its places to eat not held.
  const picks = Array.isArray(L.picks) ? L.picks : Array.isArray(L.seq) ? L.seq.filter(x => x != null && typeof x !== "object") : [];
  // A day locked with no stops (an arrival day) is held empty too: new guide data never adds a stop to it (Dec 4 gate).
  return { picks: picks.slice(), order: (Array.isArray(L.order) ? L.order : picks).slice(), mins: L.mins || null, meals: L.meals || null, lunchAt: L.lunchAt != null ? L.lunchAt : null };
}
// Why a locked day can't be held (a time it depends on changed), in plain words; "" while it holds.
function lockWhyNow(d, city) { const R = d && d.ready, L = R && R.lock; if (!L || !L.t || !city || (R.sel != null && R.sel !== selKey(d))) return ""; return lockTimeWhy(L.t, lockTimesNow(d, city), d) || ""; }
// The day's plan as it can be stored: stops by id with their minutes and what they are, meals with their place.
function lockSeqOut(seq) {
  return seq.map(x => {
    if (x.mealOf) { const n = Object.assign({}, x); delete n.mealOf; delete n.alts; return { meal: x.mealOf.label, q: x.mealOf.quick ? 1 : 0, bk: x.mealOf.booked ? 1 : 0, node: n }; }
    return Object.assign({ id: x.id, n: x.name, la: KEngine.fin(x.lat) ? +(+x.lat).toFixed(5) : undefined, lo: KEngine.fin(x.lng) ? +(+x.lng).toFixed(5) : undefined, min: x.minutes || 0, sf: x.shortFrom || 0, b: x.bonus ? 1 : 0, a: x.along ? 1 : 0 }, x.foldOf ? { inc: x.foldOf.map(y => y.id), incn: x.foldOf.map(y => y.name), incp: x.foldOf.map(y => KEngine.fin(y.lat) ? [+(+y.lat).toFixed(5), +(+y.lng).toFixed(5)] : null) } : {});
  });
}
// What changed in the day's times, in a few plain words.
function lockTimeWhy(a, b, d) {
  const word = (MODES[d.mode] || {}).label || "travel";
  if (a.aboard !== b.aboard) return `all aboard is now ${b.aboard || "not set"}`;
  if (a.arrive !== b.arrive) return `the ship now docks at ${b.arrive || "a time not set"}`;
  if (a.tender !== b.tender) return b.tender ? "this is now a tender port" : "the ship now docks at the pier";
  if (a.board !== b.board) return `your boarding time is now ${b.board || "not set"}`;
  if (a.time !== b.time) return `your ${word.toLowerCase()} time is now ${b.time || "not set"}`;
  if (a.thru !== b.thru) return `your arrival time is now ${b.thru || "not set"}`;
  if (a.start !== b.start) return `the day now starts at ${b.start || "a time not set"}`;
  if (a.hours !== b.hours) return "you changed the day's hours";
  // The hotel the traveler chose (lodge). The place it names can move when the guide's list of hotel areas is fetched
  // again; that is not the traveler's change, and the plan's rides start from wherever it is now. Plans kept before
  // this was recorded compare the hotel's name.
  if (a.lodge != null && b.lodge != null ? a.lodge !== b.lodge : a.stay !== b.stay) return "your hotel changed";
  if (a.book !== b.book) return "your table booking changed";
  if ((a.meals || "{}") !== (b.meals || "{}")) return "you changed a meal"; // lunch or dinner moved, skipped or swapped (meal-change.js)
  if (a.type !== b.type || a.mode !== b.mode) return "the day's travel changed";
  if (a.endBy !== b.endBy) return `the time to be back is now ${fmt(b.endBy)}`;
  if (a.back !== b.back || a.bags !== b.bags || a.set !== b.set) return "you changed this day's settings";
  return "";
}
// Replays a hearted day's plan. Returns { seq, dropped, bonus, along, quick, eve } when it still holds, { why } when a
// time change or safety forces a new plan, or null for a day without a lock (not hearted, or hearted before locks).
function lockReplay(d, city, w, lockT, w0start, k) {
  const R = d && d.ready, L = R && R.lock;
  if (!R || !L || !Array.isArray(L.seq) || !L.t) return null;
  if (R.sel != null && R.sel !== selKey(d)) return null; // the traveler changed the day's sights: theirs to heart again
  const tw = lockTimeWhy(L.t, lockT, d); if (tw) return { why: tw };
  const by = new Map(); (city.sites || []).concat(city.farther || []).forEach(s => { if (s && s.id != null && !by.has(s.id)) by.set(s.id, s); });
  // A sight folded into another (two names for one place, or a part of a bigger place) is found under the one that
  // stayed: its old id is kept among that sight's aliases. The Acropolis left a hearted Athens day this way (Nov 17).
  (city.sites || []).concat(city.farther || []).forEach(s => { for (const a of (s && s.alias) || []) if (a != null && !by.has(a)) by.set(a, s); });
  // A guide fetched again can give the same sight a new id with no merge behind it (a fresh guide or sources): the
  // sight is then found by its name, when exactly one sight in the guide has that name.
  const byName = new Map(), twice = new Set(); (city.sites || []).concat(city.farther || []).forEach(s => { if (!s || !s.name) return; const nk = keyOf(s.name); if (byName.has(nk) && byName.get(nk) !== s) twice.add(nk); else byName.set(nk, s); });
  // Last, the same place under another name (another source's spelling or language): the app's own test of one place.
  const all = (city.sites || []).concat(city.farther || []);
  const find = (id, n, ll) => by.get(id) || (n && !twice.has(keyOf(n)) ? byName.get(keyOf(n)) : null) || (n ? all.find(s => s && samePlace({ name: n, lat: ll ? ll[0] : NaN, lng: ll ? ll[1] : NaN }, s)) || null : null);
  const seq = [], bonus = [], along = [], skipped = []; let quick = false;
  for (const x of L.seq) {
    if (x.meal) {
      if (k.liveAte && k.liveAte(d, x.meal)) continue;
      const m0 = MEALS.find(m => m.label === x.meal); if (!m0) return { why: "a meal could no longer be placed" };
      let m = x.q ? Object.assign({}, m0, { len: QUICK_MEAL[m0.label] || m0.len, quick: true }) : m0, node = x.node;
      if (x.bk) { const b = k.inDay.find(b => b.label === x.meal); if (!b) return { why: "your table booking changed" }; m = b; node = b.node; }
      if (x.q) quick = true;
      const cur = !x.bk && node && !node.generic ? (city.restaurants || []).find(r => keyOf(r.name) === keyOf(node.name)) : null;
      // A shown plan's place to eat that another day now has (or a sight picked on another day): planned again, so no
      // place is planned twice.
      if (k.soft && !x.bk && node && !node.generic && k.avoid && k.avoid.has(keyOf(node.name))) return { why: `${node.name} is now planned on another day` };
      seq.push(Object.assign({}, cur || node, { mealOf: m }));
      continue;
    }
    // An area visit (area-visit.js): the same visit again, from the same picks, at the hearted length.
    if (x.inc) { const inc = [...new Set(x.inc.map((i, j) => (find(i, (x.incn || [])[j], (x.incp || [])[j]) || {}).id || i))];
      const v = (k.chosen || []).find(c => c.foldOf && c.foldOf.length === inc.length && c.foldOf.every(y => inc.includes(y.id)));
      if (!v) return { why: `${x.n || "a visit"} has changed` };
      const n = Object.assign({}, v, { minutes: x.min || v.minutes }); if (x.sf) n.shortFrom = x.sf; seq.push(n); continue; }
    const s = find(x.id, x.n, x.la != null ? [x.la, x.lo] : null); if (liveDone(d, x.id) || (s && liveDone(d, s.id))) continue;
    // A shown plan (soft): an optional stop that is gone or now planned on another day is left out; a pick never is.
    if (k.soft && (x.b || x.a) && (!s || (k.seenOn && k.seenOn[s.id]) || (k.otherDays && k.otherDays[s.id]) || (x.a && k.alongBefore && k.alongBefore.has(s.id)) || closedForDay(s, d, w))) { const why = !s ? "not in the guide" : k.seenOn && k.seenOn[s.id] ? (keyOf(s.name) === keyOf(x.n || "") ? "planned on another day" : "now part of " + s.name + " on another day") : k.otherDays && k.otherDays[s.id] ? "picked on another day" : closedForDay(s, d, w) ? "closed that day" : "already on the way another day"; skipped.push({ n: x.n, why }); if (typeof seenBreakLog === "function") seenBreakLog(d, `optional ${x.n} left out: ${why}`); continue; }
    if (!s) return { why: `${x.n || "a stop"} is no longer in the guide` };
    if (closedForDay(s, d, w)) return { why: `${s.name} is closed that day` };
    if (k.seenOn && k.seenOn[s.id]) return { why: `${s.name} is now planned on ${dayName(k.seenOn[s.id]) || "an earlier day"}` };
    const n = Object.assign({}, s, { minutes: x.min || s.minutes }, k.live(s));
    if (x.sf) n.shortFrom = x.sf; if (x.b) { n.bonus = true; bonus.push(n); } if (x.a) { n.along = true; along.push(s); }
    seq.push(n);
  }
  // Safety: the same limits the planner keeps. A ship, train or plane never waits.
  const r = simDay(seq, k.t0, k.O, k.ZZ, k.style), lim = w.endBy - k.tailCost(), behind = w.start !== w0start;
  if (r.end > lim + (hardEnd(d) ? 0 : 5)) return { why: behind ? "you're running behind, and the day as hearted would run past " + fmt(lim) : `rides now take longer, and the day as hearted would run past ${fmt(lim)}` };
  if (r.late > (L.late || 0)) { let who = ""; for (let i = 1; i <= seq.length && !who; i++) if (simDay(seq.slice(0, i), k.t0, k.O, k.ZZ, k.style).late > (L.late || 0)) who = seq[i - 1].name;
    return { why: `you'd now reach ${who || "a stop"} after it closes` }; }
  const inSeq = new Set(seq.filter(x => !x.mealOf).flatMap(x => x.foldOf ? [x.id].concat(x.foldOf.map(y => y.id)) : [x.id]));
  return { seq, dropped: k.chosen.filter(s => !inSeq.has(s.id)), bonus, along, quick, eve: L.eve || "", skipped };
}
