// ---------- "Won't fit" box: picks can never go over the day's time ----------
// Ticking a sight that doesn't fit leaves it unticked and opens a box with the live timing and every way
// to make it fit: untick other picks (each says how much time it frees; "Suggested" only when one pick
// that isn't a must-see is enough), change today's times (start earlier or finish later, on hotel days
// only), or put the sight on another day in the same city where it fits. A day whose picks are already
// over its time (hours changed, an older plan) gets a "Make it fit" button that opens the same box.
// When the day is tied to a ship, train or flight, its times are fixed: the box says so and offers only
// unticking or another day (the ship's 45-minute safety margin is never touched). Every check uses the real
// day plan (route, meals, opening hours), the same one the time meter and the Day plan show.
let fitState = null;
// How long the last won't-fit box took to work out its ways after it opened, and how many plans that took (full: the
// whole trip planned; quick: the day planned once on its own). Read by the checks: the page times its own work, so the
// measure never depends on when a test happens to look.
let fitTook = null;
if (typeof window !== "undefined") window.__kairouteFitTook = () => fitTook && fitTook.ms != null ? { ms: Math.round(fitTook.ms), full: fitTook.full, quick: fitTook.quick } : null;
function fitTrial(d, sel, t, fast, meterOnly) {
  if (fitTook && fitTook.on) fitTook[fast ? "quick" : "full"]++;
  // meterOnly: only the time meter is read (how much time a pick frees), so the day is planned once, without the
  // optional stops that fill spare time: the plan the meter itself measures (meterCalc), never a second plan.
  // fast (the Sights list's marks): measured without the optional stops that fill spare time (the time meter never
  // counts them), so a check plans the day once instead of twice. The won't-fit box and its fixes plan in full.
  const keep = { selected: d.selected, hours: d.hours, startTime: d.startTime, fillTime: d.fillTime, mine: d.mine, ownList: d.ownList };
  // A day still on the app's own picks is tried as the traveler's own list with the same picks: what it becomes with their
  // first tick. Every trial that adds or drops a sight is planned that way already (the changed list is theirs), so the
  // day each one is weighed against must be too. Planned as the app's own choice, the quick check's day (planned on its
  // own, the other days not planned) could hold other sights than the day on screen, and "+20 min" or "fits only if X
  // gets shorter" compared two different days (R-21, Dec 13: 25 of 69 app-picked test days).
  const asOwn = appSeeded(d) && !d.ownList;
  // A sight tried here is the traveler's own choice, as it will be once added (a boat they choose is planned with its
  // warning): Nov 21 outside check, Capri's box said it could never fit a 9 h 45 min day it fits in 6 h 44 min.
  const added = (sel || []).filter(id => !(keep.selected || []).includes(id)); if (added.length) d.mine = [...new Set((d.mine || []).concat(added))];
  d.selected = sel; if (asOwn) d.ownList = true; if (fast || meterOnly) d.fillTime = false; if (t && t.hours != null) d.hours = t.hours; if (t && t.startTime) d.startTime = t.startTime; forget0(d);
  try { if (meterOnly) { const p = trying(() => buildPlan(d)); return { p, m: meterCalc(p, d) }; }
    const p = fast && window.__kairouteAlone ? window.__kairouteAlone(d, () => buildPlanRaw(d)) : trying(() => buildPlan(d)), m = meterCalc(p, d); return { p, m }; }
  finally { Object.assign(d, keep); if (keep.fillTime === undefined) delete d.fillTime; if (keep.mine === undefined) delete d.mine; if (keep.ownList === undefined) delete d.ownList; forget0(d); }
}
// The same test as the planner's (E.roomFor): a day left with no time for lunch has no room for this sight either.
const fitsAll = r => !!(r && r.m && !r.m.over && !r.m.dropped.length && !((r.p && r.p.closedToday) || []).length && !(r.p && r.p.noLunch === "time")); // a pick the day can't visit (closed) never "fits"
// Only a hotel day's times are the traveler's to change; arrival, departure, boarding and port days are set
// by the flight, train or ship.
const timesFixed = d => d.type !== "land";
function fixedWhy(d, newSight) {
  const m = MODES[d.mode] || {}, what = (m.label || "ride").toLowerCase().replace("car or bus", "ride");
  const why = d.type === "port" ? `To make sure you're back on board on time (all aboard ${esc(d.allAboard || "")}, with a 45-minute safety margin)`
    : d.type === "embark" ? `To make sure you board your ship on time (all aboard ${esc(d.allAboard || "")})`
    : d.type === "departure" ? `To make sure you catch your ${what}${d.time ? " at " + esc(d.time) : ""}`
    : d.type === "arrival" ? `Today starts when your ${what} gets in${d.time ? " at " + esc(d.time) : ""}, so`
    : "Today's times are fixed, so";
  const sep = d.type === "arrival" || !/^(port|embark|departure)$/.test(d.type) ? " " : ", ";
  return newSight ? `${why}${sep}there's no room for this today. Swap it for one of your sights, or see it on another day.`
    : `${why}${sep}there's no room for all of these sights today. Untick one, or move it to another day.`;
}
// The smallest change to today's times that fits everything: start earlier (same finish), or finish later.
// Each new time is asked the quick way first (the list's own measure: the day planned once, on its own); only a time the
// quick way finds room at is planned in full, and it is offered when the full plan fits too. Asked in full one by one,
// a day no later finish could help planned the whole trip twenty times while the box said "Working out the ways".
// (fits: the box's own test of a plan, which also asks that the sight it weighs is on it.)
function timeOptions(d, sel, fits) {
  if (timesFixed(d) || !KEngine.fin(d.hours) || !d.startTime) return [];
  const out = [], st = toMin(d.startTime), h0 = +d.hours, ok = fits || fitsAll;
  for (let x = 30; x <= 240 && st - x >= 6 * 60; x += 30) { const t = { startTime: fmt(st - x), hours: h0 + x / 60 }; if (!ok(fitTrial(d, sel, t, true))) continue; const r = fitTrial(d, sel, t); if (ok(r)) { out.push(Object.assign({ kind: "earlier", end: r.m.endBy }, t)); break; } }
  for (let h = h0 + 0.5; h <= h0 + 6; h += 0.5) { const q = fitTrial(d, sel, { hours: h }, true); if (!q.m || q.m.endBy > 23 * 60) break; if (!ok(q)) continue; const r = fitTrial(d, sel, { hours: h }); if (!r.m || r.m.endBy > 23 * 60) break; if (ok(r)) { out.push({ kind: "later", hours: h, end: r.m.endBy }); break; } }
  return out;
}
// The one gate every way of adding a stop goes through (ticking, the guide's optional stops, finding a
// place by name, a must-see found later, a day's starting picks): a stop is added only if the day, with it,
// still fits. With ask, a stop that doesn't fit opens the box; without, it is simply not added.
function fitAsk(d, id) { return fitOpen(d, id); }
// Fits as the day stands: nothing already on the day gets shorter to make room (a visit cut, lunch made quick), Nov 19:
// Philopappos showed "+1 h 3 min" on the Corinth day, and adding it took 37 minutes from Ancient Corinth and half of lunch.
// Shorter visits and a quicker lunch are offered by name under "Ways to fit it in", never done quietly.
const visitLen = z => (z.place.minutes || 0) + (z.place.lunchCut || 0); // a visit with lunch inside counts with that lunch
function keepsDay(p, base) {
  if (!p || !base || p.error || base.error) return true;
  const stopsOf = x => x.items.filter(i => i.type === "stop"), mealsOf = x => x.items.filter(i => i.type === "meal");
  const own = visitLen;
  return stopsOf(base).every(x => { const y = stopsOf(p).find(z => z.place.id === x.place.id); return !y || own(y) >= own(x); })
    && mealsOf(base).every(x => { const y = mealsOf(p).find(z => z.meal.label === x.meal.label); return y && y.meal.len >= x.meal.len; });
}
// What the planner would shorten to fit a sight in, said by name: [{ name, from, to }] for each visit or meal made shorter.
function shortened(p, base) {
  if (!p || !base || p.error || base.error) return [];
  const out = [];
  // Measured as keepsDay measures it (one rule): a visit that had lunch inside it and no longer does is shorter by what
  // the plan itself says ("2 h 15 min instead of 2 h 30 min"). Read by its minutes alone it looked longer, the box found
  // nothing to name, and said "doesn't fit today yet" above "It fits now" (Dec 14, the sample trip: Sitges with Montserrat).
  base.items.filter(i => i.type === "stop").forEach(x => { const y = p.items.find(z => z.type === "stop" && z.place.id === x.place.id); if (y && visitLen(y) < visitLen(x)) out.push({ name: x.place.name, from: visitLen(x), to: visitLen(y) }); });
  base.items.filter(i => i.type === "meal").forEach(x => { const y = p.items.find(z => z.type === "meal" && z.meal.label === x.meal.label); if (!y) out.push({ name: x.meal.label.toLowerCase(), from: x.meal.len, to: 0 }); else if (y.meal.len < x.meal.len) out.push({ name: x.meal.label.toLowerCase(), from: x.meal.len, to: y.meal.len }); });
  return out;
}
// And the sight is planned on this day (not moved by the planner to the day its area is walked, or left out).
const onPlan = (p, id) => !!(p && !p.error && (p.items.some(x => x.type === "stop" && (x.place.id === id || (x.place.includes || []).some(k => (k.id || k) === id) || x.place.within === id)) || (p.folded || []).some(k => String(k) === String(id))));
// The planner plans a pick on another day than the one it was picked for in two cases: it stands inside an area walked
// on that day (one walk, not two trips: inside is that area's name), or it can't be visited on the day picked (closed,
// or open only outside the day's time: inside is null). The plan of the day it was tried on says so as data (movedOut,
// 95-plan). The list and the tap then say what the planner says, never "Needs 25 min" or "doesn't fit today" of a day
// that has the time for it (R-21, Dec 14).
const movedBy = (p, id) => { const m = p && !p.error && p.engine2 && (p.engine2.movedOut || []).find(x => String(x.id) === String(id)), o = m && trip.days[m.to]; return o ? { inside: m.inside, head: m.head, day: o, held: m.held, say: m.say, kind: m.kind || null } : null; };
// Planned the same way as the list's marks (fitRefine), so a sight with a tick is never refused when tapped.
// A day that can't be planned until the traveler answers a question (which pier, when the flight lands) can't be measured:
// the pick is kept and the day plan asks its question (Nov 20 sweep: a tick on such a day did nothing and said nothing).
// Whether a one-tap offer to add a sight to another day will be carried out. The tap's own test (addPick without asking:
// the quick way finds room, and the day's plan has the sight), made on the trip as the tap will have it, the sight off
// the day that has it now; and the day planned in full must have it too, so the offer is true of the Day plan the
// traveler lands on. An offer made on the full plan alone, with the sight still ticked on its other day, found "room"
// on a day that never planned it (the earlier day kept it): the tap then did nothing, or took the sight off its day and
// added it nowhere (Dec 15, the sample trip: Montserrat lost from a Barcelona day by "Add it to Sunday instead").
function tapAdds(o, x) {
  const from = plannedElsewhere(o)[x.id], fromSel = from && from.selected; if (from) from.selected = fromSel.filter(i => i !== x.id);
  // (the sight off its day is a state the traveler has not chosen: every plan made in it is a trial, R-28)
  try { const sel = [...new Set([...(o.selected || []), x.id])], has = r => fitsAll(r) && onPlan(r.p, x.id); return trying(() => has(fitTrial(o, sel, null, true)) && has(fitTrial(o, sel))); }
  finally { if (from) from.selected = fromSel; }
}
function fitsWith(d, ids, base) { const r = fitTrial(d, [...new Set([...(d.selected || []), ...ids])], null, true); if (r.p && r.p.error && !r.m) return true; return fitsAll(r) && keepsDay(r.p, base) && ids.every(id => onPlan(r.p, id)); }
// Closed for the day's visit by the page's hours, or by the hours the planner itself plans with (its own test on its
// own facts, where the plans shown have them): what the planner will not visit that day is never offered as a pick.
const plannerShut = (d, x, w) => { try { const f = typeof window !== "undefined" && window.__kairouteSiteDay ? window.__kairouteSiteDay(d, x.id) : null; return !!(f && typeof KEngine !== "undefined" && KEngine.closedForDay && KEngine.closedForDay(f, w && !w.error ? w : null, x.minutes)); } catch (e) { return false; } };
const shutOn = (d, x) => { const c = cityFor(d); let w = null; try { w = c ? dayWindow(d, c) : null; } catch (e) {} return closedForDay(x, d, w) || plannerShut(d, x, w); };
// The one true reason a sight can't be visited on a day, in the planner's own words (95-plan.js offWhy, R-18): "is closed
// on Thu Jul 15" only when it is closed that whole date; open that date, but not long enough inside the day's time here,
// it says its hours that day; a place out in nature seen only in daylight is never called closed (R-58). (Dec 31, E214:
// a Barcelona arrival day ashore from 6:40 am to about 10 am said the cathedral, open 9:30 am to 6:30 pm that Thursday,
// was "closed on Thu Jul 15".) The facts are the ones that said it can't be visited: the planner's, else the page's hours. (The day's
// time is not quoted: it is measured here as the page measures it, which can end a few minutes before the planner's.)
// Returns { say, closed } ("" and false when it can be visited that day).
function shutSay(d, x) {
  const no = { say: "", closed: false }, c = d && x ? cityFor(d) : null; if (!c || !d.date) return no;
  let w = null; try { w = dayWindow(d, c); } catch (e) {} if (w && w.error) w = null;
  const byPlan = plannerShut(d, x, w), byPage = !byPlan && closedForDay(x, d, w); if (!byPlan && !byPage) return no; // shutOn's own two tests
  let f = null; try { f = window.__kairouteSiteDay(d, x.id); } catch (e) {}
  const sw = byPage ? siteWindow(x, d.date, c) : null, spans = byPlan ? (f && !f.closed && f.oh && f.oh.spans) || [] : (sw && sw.spans) || [];
  const on = fmtDow(d.date) + " " + fmtDate(d.date);
  if (!spans.length) return { say: "is closed on " + on, closed: true };
  const sp = spans.map(([a, b]) => KEngine.clock(a) + " to " + KEngine.clock(b)).join(" and ");
  return { say: (byPlan && f && f.daylight ? "is seen in daylight, " : "is open only ") + sp + " on " + on + ", not long enough inside that day's time", closed: false };
}
// The same one reason as a Choose sights card's word, for a sight that can't be visited today, as its box says it: the
// planner's own reason when it moved the sight (nt: its move), else the day's own test (shutSay). "Closed Thu" only of a
// sight closed that whole date (E214: every such card said "Closed Thu", one open that day only outside its time too).
function shutWord(d, s, nt) {
  const k = nt && nt.kind, sh = k ? null : shutSay(d, s);
  if (k === "closed" || (sh && sh.closed)) return "Closed " + fmtDow(d.date);
  if (k === "dark" || (sh && /^is seen in daylight/.test(sh.say))) return "Needs daylight";
  return k === "hours" || (sh && sh.say) ? "Hours don't fit" : "Can't visit today";
}
function addPick(d, id, ask) {
  const city = cityFor(d); if (!city) return false;
  d.selected = d.selected || []; if (d.selected.includes(id)) return true;
  // Closed that day (or open only outside the day's time here): never added; the box offers a day it's open.
  const sx = allSites(city).find(x => x.id === id); if (sx && shutOn(d, sx)) { if (ask) closedOpen(d, sx); return false; }
  // A sight is on one day only. When the traveler picks one planned on another day here, it moves here (and comes
  // off the other day), so it is seen today rather than ticked twice and planned once.
  const from = ask ? plannedElsewhere(d)[id] : null, back = from && { sel: from.selected.slice(), hadMine: Array.isArray(from.mine), mine: (from.mine || []).slice(), anchor: from.anchor };
  if (from) { from.selected = from.selected.filter(x => x !== id); markMine(from, id, false); if (from.anchor === id) from.anchor = null; fitEpoch++; }
  // Put back exactly as it was (no empty list of its own picks left behind on a day that had none): a sight weighed and
  // not added leaves the saved trip as it was, to the letter, so the plans made for the screen still stand.
  const putBack = () => { if (!from) return; from.selected = back.sel; if (back.hadMine) from.mine = back.mine; else delete from.mine; from.anchor = back.anchor; };
  // The won't-fit box measures the day as if the sight came here (before it goes back to its own day), and exactly
  // as the day will be once it is added: the traveler's own picks weigh more in the plan, so the trial counts this
  // one as theirs too. Otherwise the trial and the real plan can disagree, and a pick that "fit" is taken off again.
  // The day as it stands, to see that nothing on it gets shorter (planned on a copy of the picks: planning the live day
  // here can bump picks off it).
  // From here until the sight is added or put back, the trip is in a state the traveler has not chosen (the sight is off
  // its other day, to see what coming here would do). Every plan made meanwhile is a trial (trying): never taken for the
  // trip's own plan, and never written to the ticks of the days still on the app's own picks (R-28, Dec 13, the release
  // gate's finger test: the box's "how long it needs" planned that state as the trip's own, the app's picks for today
  // then held the sight, and it was ticked on today's list behind the open box, which offered "Leave it out today" where
  // "Keep my day as is" belongs and said it fits now under a title saying it doesn't).
  const hadMine = Array.isArray(d.mine), mine0 = (d.mine || []).slice(), mineBack = () => { if (hadMine) d.mine = mine0; else delete d.mine; };
  // One answer to "does it fit": the quick check (without the stops that fill spare time) can say no where the full
  // plan says yes. When the traveler asked, the full plan decides: the box opens, or the sight is added; never a tap
  // that does neither (Nov 28 press check: "Needs 1 h 32 min" tapped, no box and no pick).
  // The box weighs the day as it is on screen (the traveler's own picks as they were), so its first plans are the ones
  // already made for the screen, not made again (press check, Nov 28: the tap took 2.5 s on a busy runner).
  const fits = trying(() => { const base0 = ask ? fitTrial(d, (d.selected || []).slice(), null, true).p : null; if (ask) markMine(d, id, true);
    if (fitsWith(d, [id], base0)) return true; mineBack(); return !!(ask && fitOpen(d, id, from)); });
  if (!fits) { putBack(); return false; }
  if (ask) markMine(d, id, true);
  const was = selKey(d); d.selected = [...d.selected, id]; if (!ask && typeof d.seedSig === "string" && d.seedSig === was) d.seedSig = selKey(d); // a sight the app adds keeps the list the app's (a hearted day's mark is left alone)
  delete d.autoEmpty; delete d.cleared; if (d.bumped) d.bumped = d.bumped.filter(b => b.id !== id); rememberPick(d, sx);
  if (from) { movedNote = (sx ? sx.name : "That sight") + " moved here from " + fmtDow(from.date) + " " + fmtDate(from.date) + "."; d.movedIn = { ...(d.movedIn || {}), [id]: from.date }; } // remembered so it can go back if it stops fitting here
  return true;
}
// The traveler's own picks (ticked, added by name, moved or swapped in with a tap): these always stay, even when
// an interest is turned off later. Picks the app chose (starting picks, the day's fill) are not on this list.
function markMine(d, id, on) { if (!d || !id) return; const m = new Set(d.mine || []); if (on) m.add(id); else m.delete(id); d.mine = [...m]; }
// Starting picks the app chose (never the traveler's own): trimmed, least important first, until the day fits.
function fitTrim(d, keep) {
  const city = cityFor(d); if (!city || !Array.isArray(d.selected) || !d.selected.length) return;
  const value = x => (x.mustSee ? 100 : 0) + (x.unesco ? 20 : 0) + (fameW(x) || 1) * 5;
  const was = selKey(d);
  d.selected = d.selected.filter(id => { const x = allSites(city).find(y => y.id === id); return !x || (keep || []).includes(id) || !shutOn(d, x); }); // closed that day: never one of the app's picks
  for (let g = 0; g < 12 && d.selected.length; g++) {
    const t = fitTrial(d, d.selected); if (fitsAll(t)) break;
    // What the plan itself left out goes first (it weighed route, hours and worth), then the least important.
    const out = new Set(((t.m && t.m.dropped) || []).map(x => x.id));
    const cand = allSites(city).filter(x => d.selected.includes(x.id) && !(keep || []).includes(x.id)).sort((a, b) => (out.has(b.id) ? 1 : 0) - (out.has(a.id) ? 1 : 0) || value(a) - value(b))[0];
    if (!cand) break; d.selected = d.selected.filter(i => i !== cand.id);
  }
  readyKeep(d, was);
}
function fitOpen(d, id, from) { // from: the day the sight was on until this tap took it off to weigh it here (addPick)
  const city = cityFor(d); if (!city) return true;
  const s = id ? allSites(city).find(x => x.id === id) : null; if (id && !s) return true;
  // A pick already on the list that didn't fit (the Day plan's "Didn't fit today" banner) is weighed the same way as a
  // new sight: the day without it, then what it takes to fit it in (outside review, Nov 20: the box offered to leave
  // out other sights without ever naming the one the banner said didn't fit).
  const sel0 = (d.selected || []).filter(x => x !== id), target = id ? [...sel0, id] : sel0;
  const base = fitTrial(d, sel0); if (!base.m) return true;
  const full = fitTrial(d, target); if (!full.m || (fitsAll(full) && keepsDay(full.p, base.p) && (!id || onPlan(full.p, id)))) return true;
  // The planner plans it on another day (the whole trip planned with the sight picked here says so): with the area it
  // stands in, said in the planner's words, or because it can't be visited today, said by the closed box. The won't-fit
  // box is all about time, and here time is not the reason.
  { const kw = id && s && !onPlan(full.p, id) ? movedBy(full.p, id) : null; if (kw && kw.inside) { keptOpen(d, s, kw, from); return false; } if (kw) { closedOpen(d, s, from, kw); return false; } }
  let need = 0;
  // The same number the sight's card in the list shows ("Needs ..."), from the day as planned (Nov 22 live check: the
  // box said 4 h 5 min beside a card saying 5 h 45 min).
  if (s) { try { need = fitCostOf(buildPlan(d), s).min; } catch (e) {} if (!(need > 0)) try { need = stopCost(base.p, s).min; } catch (e) {} if (!(need > 0)) need = Math.max(5, full.m.used - base.m.used); }
  // The box opens at once with what is known (the meter, why it doesn't fit); the ways to fit it are worked out next,
  // each a full plan of the day, and fill in a moment later (Nov 20 sweep: a day trip's box took 3.7 s on a phone).
  const memo = new Map([[boxTrialKey(d, sel0), base], [boxTrialKey(d, target), full]]);
  // What gets shorter when the sight goes in is known from the two plans just made: the box says it from its first
  // moment, never "doesn't fit today yet" above "It fits now" for the second or two its ways take to work out.
  const cut0 = s && fitsAll(full) && onPlan(full.p, id) ? shortened(full.p, base.p) : [];
  const prov = { fixes: [], d, id, s, need, never: false, others: [], moves: [], dayFirst: false, canRoom: false, base: base.m, rows: [], sugg: [], drop: new Set(), times: [], loading: true, memo, cut0, from: from || null };
  fitState = prov; fitShow();
  const took = fitTook = { at: performance.now(), ms: null, full: 0, quick: 0, on: false };
  setTimeout(() => { if (fitState !== prov || day() !== d) { if (fitTook === took) fitTook = null; return; } took.on = true; try { fitFinish(d, id, s, sel0, target, base, full, need, prov); } finally { took.on = false; took.ms = performance.now() - took.at; } }, 30);
  return false;
}
// While a box is open its day doesn't change, so the same set of picks is never planned twice: the ways to fit it, and
// each redraw of the box (opening, the ways filling in, a pick ticked off in it), reuse what was already measured.
const boxTrialKey = (o, sel, t, fast, mo) => trip.days.indexOf(o) + "|" + sel.join(",") + "|" + (t ? JSON.stringify(t) : "") + "|" + (fast ? 1 : 0) + (mo ? "m" : "");
function fitCached(memo, o, sel, t, fast, mo) { if (!memo) return fitTrial(o, sel, t, fast, mo); const k = boxTrialKey(o, sel, t, fast, mo); if (!memo.has(k)) memo.set(k, fitTrial(o, sel, t, fast, mo)); return memo.get(k); }
// While a box weighs a sight another day has, every plan it makes is of the trip as its tap will have it: the sight off
// that day, as it was when the tap's first plans were made (addPick), and as it will be once a way is taken (fitApply).
// Left on that day, a plan of this day with fewer picks "fits" without the sight, because the earlier day keeps it: a
// swap was offered that never made room for it, with a finish time of a day that did not have the sight. That state is
// not one the traveler chose, so every plan made in it is a trial (trying, R-28), and it is put back to the letter.
function fitOff(F, fn) {
  const from = F && F.from, id = F && F.id; if (!from || !id || !(from.selected || []).includes(id)) return fn();
  const sel = from.selected, hadMine = Array.isArray(from.mine), mine = from.mine, anchor = from.anchor;
  from.selected = sel.filter(x => x !== id); markMine(from, id, false); if (anchor === id) from.anchor = null;
  try { return trying(fn); } finally { from.selected = sel; if (hadMine) from.mine = mine; else delete from.mine; from.anchor = anchor; }
}
function fitFinish(d, id, s, sel0, target, base, full, need0, prov) {
  const city = cityFor(d); if (!city) return;
  // The other days of this place get their starting picks first, on the trip as it is.
  let seeded = false; trip.days.forEach(o => { if (o !== d && !o.selected && !noShore(o) && cityFor(o) === city) { seedPicks(o, city); seeded = true; } });
  if (seeded) prov.memo.clear(); // other days' picks can change how this day plans: nothing measured before is reused
  return fitOff(prov, () => fitWays(d, id, s, sel0, target, base, full, need0, prov, city));
}
function fitWays(d, id, s, sel0, target, base, full, need0, prov, city) {
  let need = need0;
  const picks = allSites(city).filter(x => sel0.includes(x.id));
  // Each way to fit it is a full plan of the day; the same set of picks is never planned twice while the box is worked
  // out (a swap re-planned exactly the day its row had just measured, and the box took over 2.5 s to fill on a phone).
  const memo = prov.memo, trial = (o, sel, t, fast, mo) => fitCached(memo, o, sel, t, fast, mo);
  // "It fits" is said of a plan that has the sight on it (fitHTML): a way is offered on the same test.
  const fitsS = r => fitsAll(r) && (!s || onPlan(r.p, id));
  const fitsWithout = ids => fitsS(trial(d, target.filter(i => !ids.includes(i))));
  // The box plans the trip in full only for what it goes on to offer (Dec 15: sixteen full plans to fill one box, 8.8 s
  // on a phone-speed test and the page frozen meanwhile). Every question is asked the quick way first, the list's own
  // measure (the day planned once, on its own), and a way the quick measure finds is planned in full before it is
  // offered, so nothing is offered that the full plan didn't make. What each pick frees is read the quick way, against
  // the day as it is measured the same way. Whether the sight fits without a pick is asked pick by pick, least valued
  // first, only until the box has its two swaps.
  const quick0 = trial(d, sel0, null, true), used0 = quick0.m ? quick0.m.used : null;
  const rows = picks.map(x => { const r = used0 != null ? trial(d, sel0.filter(i => i !== x.id), null, true) : null; return { x, frees: r && r.m ? Math.max(0, used0 - r.m.used) : 0 }; });
  const aloneOf = r => r.alone !== undefined ? r.alone : (r.alone = fitsS(trial(d, target.filter(i => i !== r.x.id), null, true)) && fitsWithout([r.x.id]));
  const value = x => (x.mustSee ? 100 : 0) + (x.unesco ? 20 : 0) + (fameW(x) || 1) * 5;
  const one = rows.filter(r => !r.x.mustSee).sort((a, b) => value(a.x) - value(b.x) || a.frees - b.frees).find(aloneOf);
  let sugg = one ? [one.x.id] : [];
  let roomV; const canRoom = () => roomV !== undefined ? roomV : (roomV = picks.length > 0 && fitsWithout(picks.map(x => x.id)));
  // Another day with room: a day where the tap that adds it there will do so (tapAdds). Never the day that has the
  // sight now (it is off that day only while it is weighed here: "Add it to Wednesday instead" of Wednesday's own pick).
  const roomOn = (x, o) => o !== d && !(x === s && o === prov.from) && cityFor(o) === city && !(o.selected || []).includes(x.id) && !shutOn(o, x) && tapAdds(o, x);
  // A new sight: other days where it fits. An over day: other days where each pick that doesn't fit would.
  const firstTwo = x => { const out = []; for (const o of trip.days) { if (roomOn(x, o)) out.push(o); if (out.length >= 2) break; } return out; }; // the first two days with room: later days are never planned
  const others = s ? firstTwo(s) : [];
  const moves = s ? [] : (full.m.dropped || []).slice(0, 3).flatMap(x => { const px = picks.find(p => p.id === x.id); return px ? firstTwo(px).map(o => ({ x: px, o })) : []; });
  const times = timeOptions(d, target, fitsS);
  const dayFirst = !!s && others.length > 0 && !sugg.length;
  if (dayFirst) sugg = [];
  rows.sort((a, b) => (sugg.includes(b.x.id) - sugg.includes(a.x.id)) || b.frees - a.frees);
  // Ready-made fixes the traveler accepts with one tap: the app does the arithmetic.
  const endOf = r => r && r.p && !r.p.error ? r.p.end : null;
  const fixes = [];
  const swapSet = ids => { const r = trial(d, target.filter(i => !ids.includes(i))); return fitsS(r) ? { kind: "swap", drop: ids, end: endOf(r) } : null; };
  const byVal = rows.slice().sort((a, b) => value(a.x) - value(b.x) || a.frees - b.frees);
  for (const r of byVal) { if (!aloneOf(r)) continue; const f = swapSet([r.x.id]); if (f) { f.must = r.x.mustSee; fixes.push(f); } if (fixes.length >= 2) break; }
  // Two picks at most: a bigger swap rebuilds the day, and another day or new times serve better.
  if (!fixes.length && canRoom()) { const ids = []; for (const r of byVal.slice(0, 2)) { ids.push(r.x.id); const f = swapSet(ids); if (f) { f.must = ids.some(i => (picks.find(x => x.id === i) || {}).mustSee); fixes.push(f); break; } } }
  // A big sight (a day trip, an island) can need more of the day than two picks free: the fewest picks, least important
  // first and must-sees last, that make room, offered all the same (Nov 21 live re-check: Capri's box said "Even with
  // nothing else picked, it can't fit this day" with 7 sights on a 9 h 45 min day it fits alone).
  if (!fixes.length && canRoom() && s) { const ids = [];
    // Measured the quick way (no optional fill) while growing the set; only the set found is planned in full.
    for (const r of byVal.slice().sort((a, b) => a.x.mustSee - b.x.mustSee)) { ids.push(r.x.id); if (!fitsS(trial(d, target.filter(i => !ids.includes(i)), null, true))) continue;
      const f = swapSet(ids); if (f) { f.must = ids.some(i => (picks.find(x => x.id === i) || {}).mustSee); fixes.push(f); } break; } }
  // The planner's own way: the sight goes in and a visit or lunch gets shorter, each change named (never done quietly).
  if (s && fitsAll(full) && onPlan(full.p, id)) { const cut = shortened(full.p, base.p); if (cut.length) fixes.push({ kind: "shorter", cut, end: endOf(full) }); }
  times.forEach(t => fixes.push(Object.assign({}, t, { how: t.kind, kind: "time" })));
  others.forEach(o => fixes.push({ kind: "day", o }));
  moves.forEach(v => fixes.push({ kind: "move", x: v.x, o: v.o }));
  // A swap that costs a must-see comes after other ways (a new time or another day), never first.
  const rank = f => f.kind === "shorter" ? -1 : f.kind === "swap" ? (f.must ? 3 : 0) : f.kind === "time" ? 1 : 2;
  fixes.sort((a, b) => rank(a) - rank(b));
  // "Even with nothing else picked, it can't fit this day" is said only of a box with no way to offer: asked only then.
  const never = !!s && !fixes.length && !fitsAll(trial(d, [id]));
  if (fitState !== prov) return; // closed, or another box opened, while the ways were worked out
  fitState = { fixes, d, id, s, need, never, others, moves, dayFirst, canRoom: roomV === true, base: base.m, rows, sugg, drop: prov.drop, times, memo, from: prov.from };
  fitShow();
}
// A sight closed on the day the traveler tried to add it to: say why, and offer, in one tap, a day of the trip here
// when it's open and fits, or the best sight that is open today and fits instead.
function closedOpen(d, s, from, planner) { // from: the day it was on until this tap; planner: the planner's own move (movedBy), when it and not the page's hours says so
  const city = cityFor(d); if (!city) return;
  trip.days.forEach(o => { if (o !== d && !o.selected && !noShore(o) && cityFor(o) === city) seedPicks(o, city); });
  // (Only the first two days where the tap will add it are asked: later days are never planned.)
  const others = []; for (const o of trip.days) { if (o !== d && o !== from && cityFor(o) === city && !noShore(o) && !(o.selected || []).includes(s.id) && !shutOn(o, s) && tapAdds(o, s)) others.push(o); if (others.length >= 2) break; }
  const taken = new Set(trip.days.filter(o => cityFor(o) === city).flatMap(o => o.selected || []));
  const alt = allSites(city).filter(x => !x.quick && x.id !== s.id && !taken.has(x.id) && religiousOk(x) && !shutOn(d, x) && (s.kind ? x.kind === s.kind : true))
    .sort((a, b) => (fameW(b) || 1) - (fameW(a) || 1) || hav(a, s) - hav(b, s)).find(x => fitsWith(d, [x.id]));
  let w = null; try { w = dayWindow(d, city); } catch (e) {}
  // (The page's hours give the reason only when they are what says it is closed; the planner's verdict stands without one.)
  // (The planner's move says its one real reason in its own sentence (R-18): closed that date, open only outside the day's
  // time, or a place out in nature with daylight only outside it (R-58). A place in the dark is never called closed.)
  // (open that day, only not long enough inside the day's time, or seen only in daylight: never called closed in the
  // title either, as its card says it (shutWord); "closed" only of a sight closed that whole date, E214)
  const sh = planner ? null : shutSay(d, s);
  const dark = planner ? planner.kind === "dark" : /^is seen in daylight/.test(sh.say), said = planner && planner.kind && planner.kind !== "closed" && planner.say ? String(planner.say).replace(/, (so it's|and it's|and it didn't) .*$/, "") : "";
  closedState = { d, s, others, alt, why: said || (planner || !closedForDay(s, d, w) ? "" : closedForDayWhy(s, d, w)), open: planner ? planner.kind === "hours" : !sh.closed };
  const old = document.querySelector(".fitbox"); if (old) old.remove();
  document.body.insertAdjacentHTML("beforeend", `<div class="fitbox" data-day="${trip.active}" data-view="${view}" role="dialog" aria-modal="true" aria-labelledby="fitTitle"><div class="sheet" id="fitSheet">
    <h3 id="fitTitle">${esc(s.name)} ${dark ? "is seen in daylight" : closedState.open ? "can't be visited in this day's time" : "is closed on " + esc(fmtDow(d.date))}</h3>
    <p>${closedState.why ? esc(closedState.why.replace(/\.$/, "")) + ". " : ""}Kairoute never plans a sight for a day it can't be visited.</p>
    ${others.length || alt ? `<div class="fitfixes"><p class="lbl">One tap</p>${others.map((o, k) => `<button type="button" class="btn ${k ? "ghost " : ""}fixbtn" data-act="closedday" data-to="${trip.days.indexOf(o)}">Add it to ${esc(fmtDow(o.date))} ${esc(fmtDate(o.date))}${dark ? ", in daylight" : ", when it's open"}</button>`).join("")}${alt ? `<button type="button" class="btn ${others.length ? "ghost " : ""}fixbtn" data-act="closedalt">Add ${esc(alt.name)} today instead (open today)</button>` : ""}</div>` : `<p class="mparts"><b>It isn't open on any day you're here.</b></p>`}
    <div class="row"><button type="button" class="btn ghost" data-act="fitcancel">Keep my day as is</button></div></div></div>`);
  const b = document.querySelector('.fitbox [data-act="closedday"], .fitbox [data-act="closedalt"], .fitbox [data-act="fitcancel"]'); if (b) b.focus({ preventScroll: true });
}
// A sight the planner keeps with the area it stands in, on the day that area is walked: the tap says so in the planner's
// own sentence, with the way to see it here (pick the area for this day) and, when no day has it yet, one tap that adds
// it to the area's day. The same kind of box as a sight closed today (closedState): it can't come to this day as it is.
function keptOpen(d, s, kw, from) {
  const city = cityFor(d), o = kw.day, to = trip.days.indexOf(o), hs = city && kw.head != null ? allSites(city).find(x => String(x.id) === String(kw.head)) : null;
  const nm = (typeof showName === "function" && showName(s)) || s.name, area = (hs && ((typeof showName === "function" && showName(hs)) || hs.name)) || kw.inside;
  // Only when it is on no other day yet, and the area's day has it on its plan once it is added there.
  const add = to >= 0 && kw.held === true && !from && !plannedElsewhere(d)[s.id];
  closedState = { d, s, others: [], alt: null, why: "", kept: kw };
  const old = document.querySelector(".fitbox"); if (old) old.remove();
  document.body.insertAdjacentHTML("beforeend", `<div class="fitbox" data-day="${trip.active}" data-view="${view}" role="dialog" aria-modal="true" aria-labelledby="fitTitle"><div class="sheet" id="fitSheet">
    <h3 id="fitTitle">${esc(nm)} goes with ${esc(area)}</h3>
    <p class="keptsay">${esc(kw.say || `${nm} is inside ${area}.`)} Kairoute plans a sight inside a bigger one with it, so you go there once.</p>
    <p class="mparts">To see it today, pick ${esc(area)} for today.</p>
    ${add ? `<div class="fitfixes"><p class="lbl">One tap</p><button type="button" class="btn fixbtn" data-act="closedday" data-to="${to}">Add it to ${esc(fmtDow(o.date))} ${esc(fmtDate(o.date))}, with ${esc(area)}</button></div>` : ""}
    <div class="row"><button type="button" class="btn ghost" data-act="fitcancel">Keep my day as is</button></div></div></div>`);
  const b = document.querySelector('.fitbox [data-act="closedday"], .fitbox [data-act="fitcancel"]'); if (b) b.focus({ preventScroll: true });
}
let closedState = null;
function closedGo(kind, to) {
  const C = closedState; closedState = null; const old = document.querySelector(".fitbox"); if (old) old.remove(); if (!C) return;
  if (kind === "day") { const o = trip.days[to]; if (o) addToDay(o, C.s.id); }
  else if (kind === "alt" && C.alt && addPick(C.d, C.alt.id, false)) { C.d.anchor = C.alt.id; markMine(C.d, C.alt.id, true); }
  save(); render(); if (typeof jumpToAnchor === "function") jumpToAnchor();
}
function fitShow() {
  const old = document.querySelector(".fitbox"); if (old) old.remove();
  if (!fitState) return;
  document.body.insertAdjacentHTML("beforeend", `<div class="fitbox" data-day="${trip.active}" data-view="${view}" role="dialog" aria-modal="true" aria-labelledby="fitTitle"><div class="sheet" id="fitSheet">${fitHTML()}</div></div>`);
  const b = document.querySelector('.fitbox [data-fitdrop], .fitbox [data-act="fitcancel"]'); if (b) b.focus({ preventScroll: true });
}
function fitHTML() {
  const F = fitState, d = F.d, sel = [...d.selected.filter(i => !F.drop.has(i) && i !== F.id), ...(F.id ? [F.id] : [])];
  // "It fits" is said of the plan made with the sight only when that plan has the sight on it (one the planner left off
  // for another reason than time is not on it, and the day then "fits" without it).
  const r = fitOff(F, () => fitCached(F.memo, d, sel)), m = r.m, ok = fitsAll(r) && (!F.id || !F.s || onPlan(r.p, F.id));
  const freed = F.rows.filter(x => F.drop.has(x.x.id)).reduce((a, x) => a + x.frees, 0);
  // Until it fits, a new sight is counted as the day as planned without it plus its visit and detour.
  let used = m ? m.used : 0;
  if (!ok && F.s) { const wo = fitOff(F, () => fitCached(F.memo, d, sel.filter(i => i !== F.id))); let nd = F.need; try { if (wo.p && !wo.p.error) nd = stopCost(wo.p, F.s).min; } catch (e) {} if (wo.m) used = wo.m.used + nd; }
  const avail = m ? m.avail : F.base.avail, over = Math.max(0, used - avail), pct = Math.min(100, Math.round(used / avail * 100));
  const when = d.type === "port" ? "your time ashore" : "today";
  // It fits only if something on the day gets shorter: said as such, with each change named (Nov 19, Richard).
  const cutFix = F.s && ok && !F.drop.size ? F.fixes.find(f => f.kind === "shorter") || (F.loading && F.cut0 && F.cut0.length ? { kind: "shorter", cut: F.cut0 } : null) : null;
  const cutWords = cutFix ? cutFix.cut.map(c => c.to ? `${esc(c.name)} is ${dur(c.to)} instead of ${dur(c.from)}` : `there's no ${esc(c.name.toLowerCase())}`).join(" and ") : "";
  const title = cutFix ? `${esc(F.s.name)} fits only if something gets shorter` : F.s ? `${esc(F.s.name)} doesn't fit ${when} yet` : `Your sights don't all fit ${when}`;
  return `<h3 id="fitTitle">${title}</h3>
    <div class="meter ${ok ? "" : "full"}" role="status" aria-live="polite">
      <div class="mrow"><b>${dur(Math.min(used, 24 * 60))} of ${dur(avail)}</b><span>${fmt(m ? m.start : F.base.start)} to ${fmt(m ? m.endBy : F.base.endBy)}</span></div>
      <div class="mbar"><i style="width:${pct}%"></i></div>
      ${F.s ? `<p class="mparts">${esc(F.s.name)} needs about ${dur(F.need)} with getting there and back on your route.${freed ? ` Unticked so far frees about ${dur(freed)}.` : ""}</p>` : freed ? `<p class="mparts">Unticked so far frees about ${dur(freed)}.</p>` : ""}
      <p>${cutFix ? `<b>It fits if ${cutWords}.</b> Pick a way below, or keep your day as is.` : ok ? `<b>It fits now</b>${avail - used >= 5 ? `, with ${dur(avail - used)} to spare` : ""}.` : `<b>${over ? dur(over) + " over" : "Doesn't fit the route and opening hours"}.</b> ${fitNext(F)}`}</p>
    </div>
    ${timesFixed(d) && !cutFix ? `<p class="fitwhy">${fixedWhy(d, !!F.s)}</p>` : ""}
    ${F.fixes.length ? `<div class="fitfixes"><p class="lbl">${F.s ? "Ways to fit it in, one tap" : "Ways to make it fit, one tap"}</p>${F.fixes.map((f, k) => `<button type="button" class="btn ${k ? "ghost " : ""}fixbtn" data-act="fitfixgo" data-k="${k}">${fixLabel(F, f)}</button>`).join("")}</div>`
      : F.loading ? `<p class="mparts">Working out the ways to fit it in…</p>` : `<p class="mparts"><b>${F.s ? (F.never ? "There's no way to fit it into this day." : "Untick some of your sights below to make room for it.") : "Untick sights below until it fits."}</b></p>`}
    ${F.rows.length ? `<details class="fitown"${F.drop.size ? " open" : ""}><summary>Or choose what to untick yourself</summary><div class="fitlist">${F.rows.map(x => `<label class="fitrow"><input type="checkbox" data-fitdrop="${esc(x.x.id)}" ${F.drop.has(x.x.id) ? "" : "checked"}><span class="nm">${esc(x.x.name)}</span><span class="tags">${x.x.mustSee ? `<span class="tag must">Must-see</span>` : ""}<span class="tag">Frees ${x.frees >= 5 ? "about " + dur(x.frees) : "little time"}</span></span></label>`).join("")}</div></details>` : ""}
    <div class="row">${F.s && (d.selected || []).includes(F.id) ? `<button type="button" class="btn ghost" data-act="fitleave">Leave ${esc(F.s.name)} out today</button>` : `<button type="button" class="btn ghost" data-act="fitcancel">${F.s ? "Keep my day as is" : "Not now"}</button>`}<button type="button" class="btn" data-act="fitadd" ${ok ? "" : "disabled"}>${F.s ? "Add " + esc(F.s.name) : "Done"}</button></div>`;
}
function endWord(d) { return d.type === "port" || d.type === "embark" ? "back on board" : d.type === "departure" ? "at the " + ((MODES[d.mode] || {}).word || "station") : "finish"; }
function fixLabel(F, f) {
  const d = F.d, nm = id => esc((allSites(cityFor(d)).find(x => x.id === id) || {}).name || "");
  const at = f.end != null ? ` · ${endWord(d)} ${fmt(f.end)}` : "";
  const names = ids => { const n = ids.map(nm); return n.length > 2 ? n.slice(0, -1).join(", ") + " and " + n[n.length - 1] : n.join(" and "); };
  if (f.kind === "swap") return F.s ? `Swap ${names(f.drop)} for ${esc(F.s.name)}${at}` : `Leave out ${names(f.drop)}${at}`;
  if (f.kind === "time") return `${f.how === "earlier" ? `Start at ${esc(f.startTime)} instead of ${esc(d.startTime)}` : `Finish at ${fmt(f.end)} instead of ${fmt(F.base.endBy)}`}${F.s ? ", and add it" : ", and keep every pick"}`;
  if (f.kind === "shorter") return `Add it, with ${f.cut.map(c => c.to ? `${esc(c.name)} ${dur(c.to)} instead of ${dur(c.from)}` : `no ${esc(c.name.toLowerCase())}`).join(" and ")}${at}`;
  if (f.kind === "day") return `Add it to ${esc(fmtDow(f.o.date))} ${esc(fmtDate(f.o.date))} instead`;
  if (f.kind === "move") return `Move ${esc(f.x.name)} to ${esc(fmtDow(f.o.date))} ${esc(fmtDate(f.o.date))}`;
  return "";
}
function fitNext(F) {
  if (F.fixes.length) return "Pick one of the ways below and Kairoute rearranges your day.";
  return F.s ? (F.never ? "Even with nothing else picked, it can't fit this day." : "It fits only with fewer of your other sights: untick some below.") : "Untick sights below until it fits.";
}
function otherDays(label) {
  const F = fitState; if (!F.others.length) return "";
  return `<div class="fitmore"><p class="lbl">${esc(label)}</p><div class="actions">${F.others.map(o => `<button type="button" class="btn ${F.dayFirst ? "" : "ghost "}small" data-act="fitday" data-fitday="${trip.days.indexOf(o)}">Add it to ${esc(fmtDow(o.date))} ${esc(fmtDate(o.date))}</button>`).join("")}</div></div>`;
}
// One sight, one day: a sight that comes onto this day through the won't-fit box (a swap, a new time, another day)
// comes off the day it was planned on, as a plain tick does (addPick). Left on both, a fresh page plans it on
// whichever day it reaches first, so the same trip showed different stops on a second screen (Nov 18 gate).
function takeFromOtherDay(d, id) {
  const from = id && plannedElsewhere(d)[id]; if (!from) return;
  from.selected = from.selected.filter(x => x !== id); markMine(from, id, false); if (from.anchor === id) from.anchor = null; fitEpoch++;
  const c = cityFor(d), sx = c && allSites(c).find(x => x.id === id);
  movedNote = (sx ? sx.name : "That sight") + " moved here from " + fmtDow(from.date) + " " + fmtDate(from.date) + "."; d.movedIn = { ...(d.movedIn || {}), [id]: from.date };
}
function fitApply(t) {
  const F = fitState; if (!F) return;
  const d = F.d; if (F.id) takeFromOtherDay(d, F.id); d.selected = [...d.selected.filter(i => !F.drop.has(i) && i !== F.id), ...(F.id ? [F.id] : [])];
  if (F.id || F.drop.size) { d.ownList = true; delete d.autoEmpty; delete d.cleared; } // a swap is the traveler's own change, as a tick is
  if (t) { if (t.hours != null) d.hours = t.hours; if (t.startTime) d.startTime = t.startTime; }
  if (F.s) { d.anchor = F.id; rememberPick(d, F.s); markMine(d, F.id, true); }
  fitState = null; fitShow(); save(); render(); if (F.s) jumpToAnchor();
}
// A one-tap way that puts a sight on another day (the won't-fit box's "Add it to Friday instead", the closed box's "Add
// it to Friday, when it's open"): one sight, one day, so it comes off the day that has it, and only if it is added here.
// Put back exactly as it was otherwise, so a tap never leaves a pick on no day; and never left on both (Dec 15, the
// sample trip: the closed box added La Rambla to Friday while Thursday kept it, ticked twice and planned on Thursday).
// Returns "added", "back" (nothing changed in the end) or "" (not added, and no day had it).
function addToDay(o, id) {
  const c = cityFor(o); if (!o.selected && c) seedPicks(o, c);
  const from = (o.selected || []).includes(id) ? null : plannedElsewhere(o)[id], back = from && { sel: from.selected.slice(), hadMine: Array.isArray(from.mine), mine: (from.mine || []).slice(), anchor: from.anchor }, note0 = movedNote, hadIn = "movedIn" in o, in0 = o.movedIn;
  if (from) takeFromOtherDay(o, id);
  if (addPick(o, id, false)) { o.anchor = id; markMine(o, id, true); trip.active = trip.days.indexOf(o); return "added"; }
  if (!from) return "";
  from.selected = back.sel; if (back.hadMine) from.mine = back.mine; else delete from.mine; from.anchor = back.anchor; movedNote = note0; if (hadIn) o.movedIn = in0; else delete o.movedIn; fitEpoch++; return "back";
}
function fitDay(o) {
  const id = fitState && fitState.id; fitState = null; fitShow(); if (!o || !id) return;
  const r = addToDay(o, id); if (r) { save(); render(); } if (r === "added") jumpToAnchor();
}
function fitMove(v) {
  if (!v || !fitState) return; const d = fitState.d;
  if (!addPick(v.o, v.x.id, false)) return; if ((d.mine || []).includes(v.x.id)) markMine(v.o, v.x.id, true);
  d.selected = d.selected.filter(i => i !== v.x.id); if (d.anchor === v.x.id) d.anchor = null;
  fitState = null; save(); fitOpen(d, null); fitShow(); render();
}
document.addEventListener("change", e => {
  const t = e.target; if (!t.dataset || !t.dataset.fitdrop || !fitState) return;
  if (t.checked) fitState.drop.delete(t.dataset.fitdrop); else fitState.drop.add(t.dataset.fitdrop);
  const sh = document.getElementById("fitSheet"); if (sh) { const y = sh.scrollTop; sh.innerHTML = fitHTML(); sh.scrollTop = y; const again = sh.querySelector(`[data-fitdrop="${t.dataset.fitdrop}"]`); if (again) again.focus({ preventScroll: true }); }
});
document.addEventListener("click", e => {
  const t0 = e.target.closest && e.target.closest("button");
  // "Make it fit" on a day with a pick that didn't fit opens the box for that sight, so the box finishes the banner's
  // sentence ("To fit the Vatican Museum, leave out one of these", move it to another day, or leave it out).
  if (t0 && t0.dataset.act === "fitfix") { const d = day(), p = buildPlan(d), out = p && !p.error ? (p.dropped || []).find(x => (d.selected || []).includes(x.id)) : null; if (fitOpen(d, out ? out.id : null)) render(); return; }
  // The badge answers the tap at once ("Checking…"), then the day is planned with and without the sight (up to ~1 s on
  // a phone), so the traveler never taps a button that seems to do nothing (client feel test, Nov 23 2026: 0.55-0.8 s
  // before anything showed). A second tap while it is checking is ignored.
  if (t0 && t0.dataset.act === "fitask") { const d = day(), id = t0.dataset.id; if (t0.dataset.checking) return;
    const was = t0.textContent; t0.dataset.checking = "1"; t0.textContent = "Checking…";
    requestAnimationFrame(() => setTimeout(() => { try { if (day() === d && addPick(d, id, true)) { save(); render(); } }
      finally { if (t0.isConnected) { delete t0.dataset.checking; t0.textContent = was; } } }, 0)); return; }
  if (t0 && t0.dataset.act === "bumpok") { const d = day(); d.bumped = []; save(); render(); return; }
  if (closedState) { if (t0 && t0.dataset.act === "closedday") { closedGo("day", +t0.dataset.to); return; } if (t0 && t0.dataset.act === "closedalt") { closedGo("alt"); return; }
    if ((t0 && t0.dataset.act === "fitcancel") || (e.target.classList && e.target.classList.contains("fitbox"))) { closedState = null; const old = document.querySelector(".fitbox"); if (old) old.remove(); return; } }
  if (fitState && e.target.classList && e.target.classList.contains("fitbox")) { fitState = null; fitShow(); return; }
  const t = t0; if (!t || !fitState) return;
  if (t.dataset.act === "fitcancel") { fitState = null; fitShow(); }
  else if (t.dataset.act === "fitleave") { const F = fitState, d = F.d; d.selected = d.selected.filter(i => i !== F.id); d.ownList = true; fitState = null; fitShow(); save(); render(); }
  else if (t.dataset.act === "fitadd" && !t.disabled) fitApply();
  else if (t.dataset.act === "fitfixgo") { const f = fitState.fixes[+t.dataset.k]; if (!f) return;
    if (f.kind === "swap") { fitState.drop = new Set(f.drop); fitApply(); }
    else if (f.kind === "shorter") fitApply();
    else if (f.kind === "time") fitApply(f);
    else if (f.kind === "day") { t.dataset.act = "fitday"; t.dataset.fitday = trip.days.indexOf(f.o); fitDay(f.o); }
    else if (f.kind === "move") fitMove(f); }
  else if (t.dataset.act === "fittime") { const o = fitState.times[+t.dataset.k]; if (o) fitApply(o); }
  else if (t.dataset.act === "fitday") fitDay(trip.days[+t.dataset.fitday]);
  else if (t.dataset.act === "fitmove") fitMove(fitState.moves[+t.dataset.k]);
});
document.addEventListener("keydown", e => { if (e.key === "Escape" && fitState) { fitState = null; fitShow(); } });

// ---------- What still fits, on the sights list ----------
// Every sight not yet picked is checked against the real plan: would the day, with it added, still fit
// (route, travel, meals, opening hours)? The answers are kept until anything about the day changes, so the
// list recalculates after every tick or untick. A sight clearly too long for the time left is known at once;
// the rest are checked in small batches right after the list draws, and their cards update in place.
// A sight moved off another day changes what fits everywhere (one sight, one day): every mark is checked again.
let fitEpoch = 0;
let sitesCtx = null, fitMemo = { key: "", res: new Map(), add: new Map(), opens: new Map(), kept: new Map(), shut: new Map(), boat: new Set(), boatDone: new Set() }, fitQueue = [], fitTimer = 0;
const fitKey = d => { try { return JSON.stringify([trip.days.indexOf(d), d, trip.lodging, trip.prefs, trip.style, fitEpoch]); } catch (e) { return String(Math.random()); } };
function fitCostOf(plan, s) { if (fitMemo.add.has(s.id)) return { min: fitMemo.add.get(s.id), spare: 0, exact: true }; try { const c = stopCost(plan, s); return { min: c.min, spare: Math.max(0, c.spare) }; } catch (e) { return { min: s.minutes || 45, spare: 0 }; } }
function timeLeft(plan, d) { const m = meterCalc(plan, d); return m ? { left: Math.max(0, m.avail - m.used), m } : null; }
const fitWet = s => !!s && (!!s.acrossWater || (typeof KEngine !== "undefined" && typeof KEngine.byBoat === "function" && (KEngine.byBoat(s.travelNote || s.travel || "") || KEngine.waterOnly(s))));
// A stop reached by boat gets its own check, whatever the fit: does a timetable confirm its boat (fitRefine)? Asked by
// every card drawn for a sight not picked (the list's own fit marks may come from elsewhere, so not from siteFits).
function boatAsk(d, s) {
  const k = fitKey(d); if (fitMemo.key !== k) { fitMemo = { key: k, res: new Map(), add: new Map(), opens: new Map(), kept: new Map(), shut: new Map(), boat: new Set(), boatDone: new Set() }; fitQueue = []; }
  if (fitWet(s) && !fitMemo.boatDone.has(s.id) && !fitQueue.includes("b:" + s.id)) { fitQueue.unshift("b:" + s.id); clearTimeout(fitTimer); fitTimer = setTimeout(fitRefine, 30); }
  return fitMemo.boat.has(s.id);
}
// Closed for this day's visit, as the tap's own box says (closedOpen): the card says so too, never a time it "needs".
// (The day's window is worked out once for the list, not once a card.)
function shutToday(d, s) { const k = fitKey(d); if (fitMemo.key !== k) return shutOn(d, s);
  if (!fitMemo.shut.has(s.id)) { if (!fitMemo.shutWin) { const c = cityFor(d); let w = null; try { w = c ? dayWindow(d, c) : null; } catch (e) {} fitMemo.shutWin = { w }; }
    const w = fitMemo.shutWin.w; fitMemo.shut.set(s.id, closedForDay(s, d, w) || plannerShut(d, s, w)); }
  return fitMemo.shut.get(s.id); }
function siteFits(d, s, plan) {
  const k = fitKey(d); if (fitMemo.key !== k) { fitMemo = { key: k, res: new Map(), add: new Map(), opens: new Map(), kept: new Map(), shut: new Map(), boat: new Set(), boatDone: new Set() }; fitQueue = []; }
  if (fitMemo.res.has(s.id)) return fitMemo.res.get(s.id);
  const m = meterCalc(plan, d); if (m && (m.over || m.dropped.length || (plan && plan.noLunch === "time"))) { fitMemo.res.set(s.id, false); return false; } // already full (or no time for lunch): nothing more fits
  if (!fitQueue.includes(s.id)) fitQueue.push(s.id);
  clearTimeout(fitTimer); fitTimer = setTimeout(fitRefine, 30);
  return undefined;
}
// Speed: each "does it fit" check plans the whole day again (up to 2 s on a phone for a big port day with real data,
// once for every sight in the list after every tick). A sight whose own visit is longer than all the time the day
// could possibly free up can't fit, so it is marked without planning: the time left, plus every long visit cut to
// its shortest (70%, never under 1 h 30), plus every meal made quick. Anything closer is still planned in full.
function fitNever(plan, d, s) {
  if (trip.days.some(o => o !== d && (o.selected || []).includes(s.id))) return false; // ticked on another day: the plan decides where it goes
  const m = meterCalc(plan, d); if (!m || !plan || plan.error) return false;
  const short = x => (x || 0) >= 120 ? Math.max(90, Math.round(x * 0.7 / 5) * 5) : (x || 0);
  const slack = plan.items.filter(x => x.type === "stop").reduce((a, x) => a + (x.place.minutes || 0) - short(x.place.minutes), 0)
    + plan.items.filter(x => x.type === "meal" && !x.meal.quick).reduce((a, x) => a + Math.max(0, x.meal.len - (QUICK_MEAL[x.meal.label] || x.meal.len)), 0);
  return short(s.minutes || 0) > (m.avail - m.used) + slack + 10;
}
function fitRefine() {
  const ctx = sitesCtx; if (!ctx || view !== "sites" || fitState) return;
  const d = ctx.d; if (d !== day() || fitMemo.key !== fitKey(d)) return;
  const city = cityFor(d); if (!city) return;
  // Speed: these checks run between taps, never in their way. Each round does at most about 10 ms of checks (always
  // at least one), stops early when the traveler is touching the screen, then lets the browser respond first.
  const t0 = performance.now(), pend = () => { try { return !!(navigator.scheduling && navigator.scheduling.isInputPending && navigator.scheduling.isInputPending()); } catch (e) { return false; } };
  const back = viewSpot(); // cards redrawn above keep what's on screen in place
  // Each card is weighed against the day planned the same quick way (the day on its own), so only the sight makes the difference.
  let base1 = null; const baseNow = () => base1 || (base1 = (fitTrial(d, (d.selected || []).slice(), null, true).p) || ctx.plan);
  try { while (fitQueue.length) {
    if (performance.now() - t0 > 10 || (performance.now() > t0 && pend())) break;
    const id = fitQueue.shift();
    // A stop reached only by a boat no timetable confirms, on a day with a time to be back (R-06, Nov 24: a Greek island
    // offered from a Turkish port as "Needs 6 h 51 min"): the card says so, never a plain fit or a bare time. The traveler
    // may still pick it and it is planned with its warning (Richard, Nov 21); it never looks like an ordinary day trip.
    if (String(id).startsWith("b:")) { const bid = id.slice(2), bs = allSites(city).find(x => x.id === bid); fitMemo.boatDone.add(bid);
      if (!bs || (d.selected || []).includes(bid)) continue;
      const own = p => ((p && p.items) || []).some(x => x.type === "travel" && x.leg && x.leg.ownBoat);
      let r = null; try { r = fitTrial(d, [...d.selected, bid], null, true); } catch (e) {}
      if (r && own(r.p) && !own(baseNow())) { fitMemo.boat.add(bid); const el = document.querySelector(`#view [data-card="${CSS.escape(bid)}"]`); if (el) el.outerHTML = siteCard(bs, d, ctx.plan, ctx.near); }
      continue; }
    if (fitMemo.res.has(id)) continue;
    const s = allSites(city).find(x => x.id === id);
    // The same full-day plan decides both the mark and its number: "+24 min" is how much later the day really ends.
    let ok = false; if (s && !fitNever(ctx.plan, d, s)) {
      // A sight planned on another day is tried as a pick moves it: off that day, onto this one (as addPick does).
      const from = plannedElsewhere(d)[id], fromSel = from && from.selected; if (from) from.selected = fromSel.filter(x => x !== id);
      let r; try { r = fitTrial(d, [...d.selected, id], null, true); } finally { if (from) from.selected = fromSel; } const b1 = baseNow(); ok = fitsAll(r) && keepsDay(r.p, b1) && onPlan(r.p, id); if (ok && r.p && b1 && !b1.error) fitMemo.add.set(id, Math.max(0, Math.round(r.p.end - b1.end)));
      // Not planned today because the planner plans it on another day (with its area, or closed today): the card says
      // that, not a time.
      if (!ok && r && r.p) { const kw = movedBy(r.p, id); if (kw) fitMemo.kept.set(id, kw); }
      // The day would wait at this sight's door (it opens later than the day gets there): the card says when it opens (R-52).
      if (ok && r.p && !r.p.error) { const k = r.p.items.findIndex(x => x.type === "stop" && x.place && x.place.id === id), it = r.p.items[k];
        if (it && it.wait >= MEAL_FREE && r.p.items.slice(0, k).some(x => x.type === "stop" || x.type === "meal" || x.type === "fixed")) fitMemo.opens.set(id, it.time); } }
    fitMemo.res.set(id, ok);
    const el = document.querySelector(`#view [data-card="${CSS.escape(id)}"]`);
    if (el && s && !d.selected.includes(id)) el.outerHTML = siteCard(s, d, ctx.plan, ctx.near);
  } } finally { back(); }
  // The next round at once, unless a finger is on the screen (then a frame is left for it). A fixed 16 ms rest after
  // every round was a third of the time a long list took to fill in: 39 checks of 34 ms each took 2.0 s on a phone, and
  // 2.6 s on the release gate's machine, past the 2.5 s a screen has to settle in (R-28; Dec 13, a Hamburg day).
  if (fitQueue.length) { fitTimer = setTimeout(fitRefine, pend() ? 16 : 0); return; }
  // All checked. The first time on this visit, the list is sorted into its sections and shown (Richard, Nov 19: "it
  // automatically organizes it"). After that a sight found not to fit only dims where it is: the list never moves
  // under the traveler (Richard, Nov 23: "unusable. It's jumping around"); "Sort again" or the next visit re-sorts.
  if (pickFrozen && !pickFrozen.settled) { redrawStill(true); }
}
if (typeof window !== "undefined") window.__kairouteFitPending = () => fitQueue.length + (view === "sites" && pickFrozen && !pickFrozen.settled ? 1 : 0); // the list not yet sorted counts as pending
if (typeof window !== "undefined") window.__kairouteFitExact = id => { const d = day(); return fitsAll(fitTrial(d, [...d.selected, id], null, true)); };
if (typeof window !== "undefined") window.__kairouteTimesFixed = () => timesFixed(day());
if (typeof window !== "undefined") window.__kairouteTryAdd = id => addPick(day(), id, true);
if (typeof window !== "undefined") window.__kairouteShortened = (p, base) => shortened(p, base); // the rule itself, for the checks' table
// Safety net: day i's stops reached after their last sensible entry (the "you'd get there too late" warning).
if (typeof window !== "undefined") window.__kairouteLateStops = i => { const d = trip.days[i], pl = cityFor(d) && !noShore(d) ? buildPlan(d) : null; return pl && !pl.error ? { n: pl.items.filter(x => x.type === "stop" && !x.place.along).length, late: pl.items.filter(x => x.type === "stop" && x.ohLate).map(x => `${x.place.name} at ${fmt(x.time)} (closes ${fmt(x.closes)})`) } : null; };
// Why a sight would or wouldn't tick on a day (checks): each part of fitsWith, measured as the tap measures it.
if (typeof window !== "undefined") window.__kairouteFitWhy = (i, id) => { const d = trip.days[i], base0 = fitTrial(d, (d.selected || []).slice(), null, true).p, r = fitTrial(d, [...new Set([...(d.selected || []), id])], null, true);
  return { err: r.p && r.p.error, fits: fitsAll(r), over: r.m && r.m.over, dropped: r.m && r.m.dropped.map(x => x.id || x.name), closed: ((r.p && r.p.closedToday) || []).map(x => x.id), noLunch: r.p && r.p.noLunch, keeps: keepsDay(r.p, base0), on: onPlan(r.p, id), cut: shortened(r.p, base0),
    stops: r.p && r.p.items ? r.p.items.filter(x => x.type === "stop").map(x => x.place.id + (x.place.within ? "<" + x.place.within : "")) : null, folded: r.p && r.p.folded }; };
// Checks (tools/ui/sights-plan-check.cjs): day i as it is shown, and the same picks planned as the traveler's own list
// (their first tick or untick makes the list theirs): in full, as a tick plans it, and the quick way the cards are
// weighed (the day on its own, no optional stops). All three must be the same day.
if (typeof window !== "undefined") window.__kairouteTakeOver = i => { const d = trip.days[i]; if (!d || !Array.isArray(d.selected)) return null;
  const shape = p => p && !p.error && p.items ? { stops: p.items.filter(x => x.type === "stop").map(x => ({ id: String(x.place.id), name: x.place.name, min: x.place.minutes, bonus: !!x.place.bonus, inc: (x.place.includesIds || []).map(String) })), folded: (p.folded || []).map(String), meals: p.items.filter(x => x.type === "meal").map(x => x.meal.label + " " + x.meal.len), end: p.end,
    line: p.items.filter(x => x.type === "stop" || x.type === "meal").map(x => (x.type === "meal" ? x.meal.label + ": " + ((x.place || {}).name || "") : x.place.name) + " " + fmt(x.time)).join(" > ") } : { error: String((p && p.error) || "no plan") };
  // others: the other days of the same place, as shown and once this day's list is the traveler's (no day of theirs changes).
  const city = cityFor(d), near = trip.days.filter(o => o !== d && city && cityFor(o) === city && !noShore(o)), stopsOf = o => { let p = null; try { p = buildPlan(o); } catch (e) {} return p && !p.error && p.items ? p.items.filter(x => x.type === "stop").map(x => x.place.name + " " + (x.place.minutes || 0)).join(" > ") : "none"; };
  const seeded = appSeeded(d) && !d.ownList, sel = d.selected.slice(), shown = buildPlan(d), was = d.ownList, others0 = near.map(stopsOf); let full, quick, others1 = [];
  d.ownList = true; forget0(d); try { full = fitTrial(d, sel).p; quick = fitTrial(d, sel, null, true).p; near.forEach(forget0); others1 = trying(() => near.map(stopsOf)); } finally { if (was === undefined) delete d.ownList; else d.ownList = was; forget0(d); near.forEach(forget0); }
  return { seeded, picks: sel.map(String), shown: shape(shown), full: shape(full), quick: shape(quick), others: near.map((o, k) => ({ day: trip.days.indexOf(o), shown: others0[k], own: others1[k] })).filter(x => x.shown !== x.own) }; };
// Test hook: the full trial the won't-fit box makes for a set of picks on the open day.
if (typeof window !== "undefined") window.__kairouteFitTrial = sel => { const d = day(), r = fitTrial(d, sel), p = r.p || {};
  return { fits: fitsAll(r), error: p.error || null, over: !!(r.m && r.m.over), dropped: ((r.m && r.m.dropped) || []).map(x => x.name || String(x)), closed: (p.closedToday || []).map(x => x.name || x.id), noLunch: p.noLunch || null,
    items: (p.items || []).map(x => x.type + ":" + (x.place ? x.place.name : "") + (x.leg ? " (" + x.leg.how + " " + x.leg.min + ")" : "")) }; };
