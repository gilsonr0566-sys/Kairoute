
// ======================================================================================================
// Live trip features: things that need an app that runs all day, knows where you are and remembers the trip.
//  1. Opening hours and tickets: each sight's real hours for the plan's date shape the route (arrive after it
//     opens, finish before it closes), closed days move the sight to a day it's open, "book ahead" warnings.
//  2. Weather: the Open-Meteo forecast moves outdoor stops out of rain and midday heat, and offers indoor swaps.
//  3. Crowds: the guide's "best time to go" tips and Kairoute travelers' own reports keep stops out of their rush.
//  4. Running late: on the day itself the plan re-plans from where you are, keeping must-sees and the way back.
//  5. Back-to-the-ship alarm: a live countdown from your GPS position to the ship, station or airport.
//  6. Traveler feedback: star ratings and "how busy was it" for stops, shared by every Kairoute traveler.
//  7. "What am I looking at?": a photo plus GPS, matched only against real places near you.
// Nothing here invents data: a rule that has no source says so and changes nothing.
// ======================================================================================================

// ---------- 1. Opening hours ----------
// Open air: the one rule of the hours reader (KEngine.isOpenAir, engine/22-ohours.js, R-14): its kind or name says an
// open place (a square in any language, a park, a street, a harbor, a village...) and nothing in it says a door. The
// app's own copy of the words was the planner's no longer (E132, Dec 24 2026).
const isOpenAir = s => KEngine.isOpenAir(s);
// ONE reading of hours (Nov 22 2026, "make opening hours and closed days reliable"): the engine's reader (part 2b:
// the map's hours, written hours, closed-days notes, seasons, sunset) and its calendar rules (part 2c: public
// holidays, the Sabbath, prayer times, Sunday services), with the place's own country, holidays and clock. The list,
// the pop-up, the old planner and the new one all read this; nothing here reads hours on its own any more.
const DAY_STEMS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"]; // crowd tips that name a day
const hoursMemo = new Map(), siteCityMemo = new WeakMap();
function siteCity(s) {
  if (!s || typeof s !== "object") return null; if (siteCityMemo.has(s)) return siteCityMemo.get(s);
  let c = null; try { for (const d of (trip && trip.days) || []) { const x = cityFor(d); if (x && (allSites(x).includes(s) || (x.restaurants || []).includes(s))) { c = x; break; } } } catch (e) {}
  siteCityMemo.set(s, c); return c;
}
// The calendar facts of one place on one date: its country (and region), the holiday, the clock's offset from UTC.
function hoursCtx(city, iso) {
  const k = (city ? keyOf(city.city) : "") + "|" + iso; let c = hoursMemo.get("ctx:" + k); if (c) return c;
  const d = city && trip ? trip.days.find(x => cityFor(x) === city) : null;
  const place = city ? KEngine.countryOf([city.country, d && d.destination, city.city]) : null;
  const hol = place ? KEngine.holidayOn(place, iso) : undefined, prev = place ? KEngine.holidayOn(place, KEngine.isoAdd(iso, -1)) : undefined;
  let offset; try { const z = d ? dayZone(d) : null; if (z && z.known) offset = zoneOffset(z.tz, iso); } catch (e) {}
  c = { place, country: place ? place.cc : null, hol: hol, holiday: hol === undefined ? undefined : !!(hol && hol.name), prevHoliday: prev === undefined ? undefined : !!(prev && prev.name), offset };
  hoursMemo.set("ctx:" + k, c); return c;
}
// A place's hours for one date: { known, closed, spans, last, src, why, notes, holidayUnsure, ... } (engine part 2b+2c).
function dayHours(s, iso, city) {
  if (!s || !iso) return { known: false }; city = city || siteCity(s);
  const k = (city ? keyOf(city.city) : "") + "|" + iso + "|" + (s.id || keyOf(s.name || "")) + "|" + (s.hours || "") + "|" + (s.closed || ""); let r = hoursMemo.get(k); if (r) return r;
  if (hoursMemo.size > 20000) hoursMemo.clear();
  const c = hoursCtx(city, iso), ctx = { holiday: c.holiday, prevHoliday: c.prevHoliday, offset: c.offset, openAir: isOpenAir(s), lat: +s.lat, lng: +s.lng, city: city ? city.city : "" };
  r = KEngine.readPlaceHours(s, iso, ctx);
  r = KEngine.applyDayRules(s, r, iso, Object.assign({}, ctx, { holiday: c.hol || null, country: c.country }));
  if (r.known && !r.allDay && r.src) r.text = String(s.hours || s.closed || "");
  hoursMemo.set(k, r); return r;
}
// Open and closing times for one date ({ spans, src, text, last }, spans empty when closed), or null when there's
// nothing clear to go on, for open-air places and for places open round the clock: the plan never pretends to know.
function siteWindow(s, iso, city) {
  if (!s || !iso || isOpenAir(s)) return null;
  const r = dayHours(s, iso, city); if (!r.known || r.allDay) return null;
  return { spans: r.closed ? [] : r.spans, src: r.src === "guide" || r.src === "rule" ? r.src : r.src || "OpenStreetMap", text: r.text || "", last: r.last != null ? r.last : null };
}
if (typeof window !== "undefined") window.__kairouteHours = (h, iso) => siteWindow({ name: "Test ruins", category: "Ruins", hours: h }, iso || "2027-07-13");
// Closed on the plan's date (its hours, its closed days, a holiday it closes on, the Sabbath for a Jewish site).
function siteClosed(s, iso, city) { if (!s || !iso) return false; const r = dayHours(s, iso, city); return !!(r.known && r.closed); }
// Closed for a day's visit: closed that date, or open only at hours outside the day's time here (a port day's time
// ashore, a hotel day's sightseeing hours), with less than half an hour of overlap. Every way a sight gets onto a
// day checks this, so the app never plans or picks a sight for a day it can't be visited.
// One rule (Nov 19 fold): the engine's E.closedForDay decides, from the same facts the engine plans with (closed that
// date; the open spans), so the list, the pop-up and the plan never disagree on whether a sight can be visited.
function closedForDay(s, d, w) {
  if (!s || !d || !d.date) return false;
  const c = cityFor(d), f = { closed: siteClosed(s, d.date, c), oh: siteWindow(s, d.date, c) }, win = w && !w.error ? w : null;
  if (typeof KEngine !== "undefined" && KEngine.closedForDay) return KEngine.closedForDay(f, win, s.minutes);
  if (f.closed) return true;
  const sw = f.oh; if (!sw || !sw.spans || !sw.spans.length || !win || !(win.endBy > win.start)) return false;
  const need = Math.min(30, s.minutes || 30);
  return !sw.spans.some(([a, b]) => Math.min(b, win.endBy) - Math.max(a, win.start) >= need);
}
function closedForDayWhy(s, d, w) {
  if (siteClosed(s, d.date, cityFor(d))) return closedWhy(s, d.date);
  const sw = siteWindow(s, d.date, cityFor(d)); return sw && sw.spans.length ? `open only ${sw.spans.map(([a, b]) => fmt(a) + "–" + fmt(b)).join(", ")}, outside your time here` : "";
}
const closedWhy = (s, iso) => { const r = dayHours(s, iso); if (r.why && r.src === "rule") return r.why; const c = String(s.closed || "").trim(); return c && r.why === c ? c : `Closed on ${fmtDow(iso)}s (${r.src === "OpenStreetMap" ? "OpenStreetMap hours" : "listed hours"})`; };
// How a visit fits the hours: minutes to wait for opening, and minutes past the latest sensible arrival
// (the listed last entry, or 45 minutes before closing, less for a short visit).
function ohFit(w, t, len) {
  if (!w || !w.spans || !w.spans.length) return { wait: 0, late: 0 };
  for (const [a, b] of w.spans) {
    const dead = w.last != null && w.last <= b ? w.last : b - Math.min(Math.max(15, len || 0), 45);
    if (t <= dead) { const wait = Math.max(0, a - t); return t + wait <= dead ? { wait, late: 0, open: a, close: b } : { wait: 0, late: t + wait - dead, open: a, close: b }; }
  }
  const [a, b] = w.spans[w.spans.length - 1]; return { wait: 0, late: t - (w.last != null ? w.last : b - 30), open: a, close: b };
}
// Timed tickets that sell out: from the guide's ticket notes and the map's fee tag.
const BOOK_RE = /book (?:ahead|in advance|online|early|well)|advance (?:booking|tickets|reservation)|reserv(?:e|ation)s? (?:required|essential|recommended|ahead)|timed[- ](?:entry|ticket|slot)|sells? out|sold out|pre-?book|must be booked|only by reservation|online only|skip[- ]the[- ]line/i;
const bookAhead = s => !!s && BOOK_RE.test(String(s.tickets || "") + " " + String(s.priceNote || ""));

// ---------- 3. Crowds: when each place is busy, from real sources ----------
// The guide's "Crowds" tip ("go early, cruise groups arrive 10-14", "quieter after 4 pm") read into busy hours,
// plus what Kairoute travelers reported ("How busy was it?") once at least 3 have reported for an hour.
function crowdWindows(s, iso) {
  const out = [], t = String((s && s.crowds) || "").toLowerCase();
  if (t) {
    const hm = (H, M, ap) => { let x = +H; if (/p/.test(ap || "") && x < 12) x += 12; if (!ap && x < 7) x += 12; return x * 60 + (+M || 0); };
    const rng = /(?:busiest|crowded|busy|packed|peak|groups?|avoid)[^.]{0,40}?(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?\s*(?:-|–|to|and)\s*(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm)?/.exec(t);
    if (rng) { const a = hm(rng[1], rng[2], rng[3] || (rng[6] && +rng[1] > +rng[4] ? "am" : "")), b = hm(rng[4], rng[5], rng[6]); if (b > a) out.push([a, b]); }
    else if (/midday|middle of the day|late morning|cruise (?:ship|passenger|group|crowd)|tour (?:bus|group)|mid-?morning/.test(t)) out.push([10 * 60 + 30, 14 * 60]);
    if (!out.length && /\b(go early|come early|arrive early|get there early|early morning|first thing|at opening|right when it opens|opening time|first (?:slot|entry)|before (?:9|10|11)\b)/.test(t)) {
      const b = /before (\d{1,2})(?:[:.](\d{2}))?\s*(am)?/.exec(t); out.push([b ? hm(b[1], b[2], "am") : 10 * 60, 15 * 60]); }
    if (!out.length && /(late afternoon|after (\d{1,2})\s*(pm|:00)?|evening|before closing|last hour|toward closing)/.test(t)) {
      const a = /after (\d{1,2})(?:[:.](\d{2}))?\s*(pm)?/.exec(t); out.push([10 * 60, a ? hm(a[1], a[2], "pm") : 16 * 60]); }
  }
  // A tip about one day ("Sunday at 11:00 is packed", "very busy at weekends") only counts on that day.
  const dayTip = /\b(sun|mon|tue|wed|thu|fri|sat)[a-z]*days?\b|weekend/.exec(t);
  if (dayTip && iso) { const dw = new Date(iso + "T12:00:00Z").getUTCDay(), on = dayTip[0].startsWith("weekend") ? dw === 0 || dw === 6 : DAY_STEMS.indexOf(dayTip[1]) === dw;
    out.length = 0; if (on) { const at = /at (\d{1,2})[:.](\d{2})/.exec(t); out.push(at ? [+at[1] * 60 + +at[2] - 30, +at[1] * 60 + +at[2] + 45] : [10 * 60, 17 * 60]); } }
  const tr = travelerBusy(s);
  return out.length || tr.length ? { busy: out.concat(tr), src: [out.length ? "guide tip" : "", tr.length ? "Kairoute travelers" : ""].filter(Boolean).join(" and ") } : null;
}
let busyCache = {}; // city key -> { place key -> { hour -> [sum, n] } } from the worker
function travelerBusy(s) {
  const c = s && s._city && busyCache[s._city], h = c && c[keyOf(s.name)]; if (!h) return [];
  const out = []; Object.keys(h).forEach(k => { const [sum, n] = h[k]; if (n >= 3 && sum / n >= 2) out.push([+k * 60, +k * 60 + 60]); });
  return out;
}
const overlap = (a, b, c, d) => Math.max(0, Math.min(b, d) - Math.max(a, c));

// ---------- 2. Weather (Open-Meteo, free and keyless, through the worker so a city is fetched once for everyone) ----------
let wxCache = {}, wxAsked = {};
const WX_DAYS = 16;
function wxKey(city) { const p = city && ((city.sites || [])[0] || {}); return KEngine.fin(p.lat) ? (+p.lat).toFixed(1) + "," + (+p.lng).toFixed(1) : null; }
function daysAhead(iso) { const t = todayISO(); return Math.round((new Date(iso + "T12:00:00Z") - new Date(t + "T12:00:00Z")) / 864e5); }
function wxFetch(city) {
  const k = wxKey(city); if (!k || wxAsked[k]) return;
  // The last forecast is used until a newer one arrives (and with no internet), so the plan never changes just because the signal went.
  try { const c = JSON.parse(localStorage.getItem("kairoute.wx." + k) || "null"); if (c && c.days) { wxCache[k] = c; if (Date.now() - c.at < 3 * 3600e3) { wxAsked[k] = 1; return; } } } catch (e) {}
  if (!freeAI || navigator.onLine === false) return; wxAsked[k] = 1;
  const [lat, lng] = k.split(",");
  fetch(`${freeAI.url}/weather?lat=${lat}&lng=${lng}`).then(r => r.ok ? r.json() : null).then(j => {
    if (!j || !j.days) return; j.at = Date.now(); wxCache[k] = j; try { localStorage.setItem("kairoute.wx." + k, JSON.stringify(j)); } catch (e) {}
    if (view === "plan" || view === "tour") dataRender();
  }).catch(() => {});
}
// The forecast for one day, read into plain facts: wet hours (rain 50%+ and at least 0.3 mm), hot hours (33 °C+).
function wxFor(d, city) {
  if (!d || !d.date || noShore(d)) return null; const k = wxKey(city); if (!k) return null;
  const ahead = daysAhead(d.date); if (ahead < 0 || ahead >= WX_DAYS) return null;
  wxFetch(city); const f = wxCache[k], day0 = f && f.days && f.days[d.date]; if (!day0) return null;
  const wet = [], hot = []; let maxP = 0;
  (day0.hours || []).forEach(([hr, temp, prob, mm]) => { if (hr < 7 || hr > 21) return; maxP = Math.max(maxP, prob || 0);
    if ((prob || 0) >= 50 && (mm || 0) >= 0.3) wet.push([hr * 60, hr * 60 + 60]); if ((temp || 0) >= 33) hot.push([hr * 60, hr * 60 + 60]); });
  const merge = l => l.reduce((a, x) => { const t = a[a.length - 1]; if (t && t[1] >= x[0]) t[1] = x[1]; else a.push(x.slice()); return a; }, []);
  return { wet: merge(wet), hot: merge(hot), tmax: day0.tmax, tmin: day0.tmin, prob: day0.prob, mm: day0.mm, code: day0.code, src: "Open-Meteo" };
}
const tempTxt = c => useMiles() ? Math.round(c * 9 / 5 + 32) + "°F" : Math.round(c) + "°C";
const spanTxt = l => l.map(([a, b]) => fmt(a) + "–" + fmt(b)).join(", ");
let planWx = null; // the weather for the day being planned, read by simDay

// What a visit costs beyond its minutes: out in the rain or the midday heat (outdoor places only), or in its rush hour.
function visitPenalty(p, t, len) {
  let c = 0; const end = t + (len || 0);
  if (planWx && !p.indoor && !p.mealOf) { planWx.wet.forEach(([a, b]) => { c += overlap(t, end, a, b) * 2; }); planWx.hot.forEach(([a, b]) => { c += overlap(t, end, a, b) * 1.2; }); }
  if (p.cw) p.cw.busy.forEach(([a, b]) => { c += overlap(t, end, a, b) * 0.35; });
  return c;
}

// Closed today: say why, and move it to a day here when it's open, in one tap.
function closedBanner(d, plan) {
  const l = plan.closedToday || []; if (!l.length) return "";
  return l.map(s => `<div class="banner warn" role="alert"><span><b>${esc(s.name)}</b> is closed on ${esc(fmtDow(d.date))}${s.why ? " (" + esc(s.why.replace(/\.$/, "")) + ")" : ""}, so it's not in today's plan.${s.openOn ? ` It's open on ${esc(fmtDate(s.openOn.date))}, when you're here too.` : " It isn't open on any other day you're here."}</span>${s.openOn ? `<button class="btn small" data-act="closedmove" data-id="${esc(s.id)}" data-to="${trip.days.indexOf(s.openOn)}">Move it to ${esc(fmtDate(s.openOn.date))}</button>` : ""}${(() => { const a = closedAlt(d, s); return a ? `<button class="btn small ghost" data-act="closedswap" data-id="${esc(s.id)}" data-alt="${esc(a.id)}">Swap for ${esc(a.name)} (open today)</button>` : ""; })()}</div>`).join("");
}
// The best sight open today that fits in place of a closed pick: same kind when there is one, famous first, close by.
function closedAlt(d, s) {
  const city = cityFor(d); if (!city || typeof fitsAll !== "function") return null;
  const taken = new Set(trip.days.filter(o => cityFor(o) === city).flatMap(o => o.selected || [])), sel = (d.selected || []).filter(i => i !== s.id);
  let w = null; try { w = dayWindow(d, city); } catch (e) {}
  const c = allSites(city).filter(x => !x.quick && x.id !== s.id && !taken.has(x.id) && religiousOk(x) && !closedForDay(x, d, w));
  const rank = x => (x.kind && x.kind === s.kind ? 2 : 0) + (fameW(x) || 1) - hav(x, s) / 5;
  return c.sort((a, b) => rank(b) - rank(a)).slice(0, 8).find(x => fitsAll(fitTrial(d, [...sel, x.id]))) || null;
}
function swapClosed(id, alt) { const d = day(); d.selected = (d.selected || []).filter(x => x !== id); if (!d.selected.includes(alt)) d.selected = d.selected.concat(alt); d.anchor = alt; markMine(d, alt, true); save(); render(); }
function moveClosed(id, to) {
  const d = day(), o = trip.days[to]; if (!o) return;
  d.selected = (d.selected || []).filter(x => x !== id);
  if (!o.selected) { const c = cityFor(o); o.selected = c ? defaultSelection(c, trip.style, o) : []; }
  if (!o.selected.includes(id)) o.selected = o.selected.concat(id); markMine(o, id, true);
  save(); render();
}

// Under each stop on the Day plan: one compact line with today's hours, the rush hours and the
// traveler rating, then the ticket row for a book-ahead stop. A stop you'd reach too late gets its own warning line.
// Beta 2: the stop's hours as the plan used them (it.hours, from the engine): the open hours and their source, or
// "not confirmed" with the hours the plan assumed, and what a holiday, the Sabbath or prayer times do to them.
const HOURS_SRC = { OpenStreetMap: "OpenStreetMap", guide: "travel guide", rule: "calendar rule", official: "official website" };
function stopHoursLine(it) {
  const h = it.hours; if (!h || (!h.need && !h.spans && !h.notes && !h.holiday && !h.daylight)) return "";
  const bits = [];
  if (h.spans && h.spans.length) bits.push(`Open ${esc(spanTxt(h.spans))}${h.last != null ? `, last entry ${fmt(h.last)}` : ""}${it.wait ? " (you start at opening)" : ""}${h.seasonChange ? " (the shorter of its seasonal hours)" : ""} <small>${esc(HOURS_SRC[h.src] || h.src || "listed hours")}</small>`);
  // A place out in nature is seen in daylight (R-58): the sun's times that day where it stands, never "open".
  else if (h.daylight) bits.push(`In daylight: sunrise ${fmt(h.daylight[0])}, sunset ${fmt(h.daylight[1])}${it.wait ? " (you start at sunrise)" : ""}`);
  else if (h.unknown) bits.push(`<span class="hoursunk">Hours not confirmed</span>: planned ${fmt(h.planned[0])}–${fmt(h.planned[1])}, check before you go`);
  else if (h.allDay) bits.push("Open all day");
  if (h.holiday) bits.push(`${esc(h.holiday)} (public holiday): hours not confirmed`);
  (h.notes || []).filter(n => !/public holiday/.test(n)).forEach(n => bits.push(esc(n[0].toUpperCase() + n.slice(1))));
  return bits.length ? `<div class="sub liveinfo hoursline">${bits.join(" · ")}</div>` : "";
}
function stopLiveNotes(it, d) {
  const s = it.place, out = [], bits = [];
  const closes = it.closes != null ? it.closes : it.hours && it.hours.spans ? (it.hours.spans.find(([a, b]) => it.time < b) || it.hours.spans[it.hours.spans.length - 1])[1] : null;
  if (it.ohLate) out.push(`<div class="sub livewarn">⚠ ${closes != null ? `Closes at ${fmt(closes)}` : "Closes soon after you'd arrive"}${it.hours && it.hours.last != null ? ` (last entry ${fmt(it.hours.last)})` : s.oh && s.oh.last != null ? ` (last entry ${fmt(s.oh.last)})` : ""}: you'd get there too late to see it properly. Move it earlier with Choose sights, or start the day earlier.</div>`);
  if (it.hours) out.push(stopHoursLine(it));
  else if (!it.ohLate && s.oh && s.oh.spans.length) bits.push(`Open ${esc(spanTxt(s.oh.spans))}${s.oh.last != null ? `, last entry ${fmt(s.oh.last)}` : ""}${it.wait ? ` (you start at opening)` : ""} <small>${esc(s.oh.src === "OpenStreetMap" ? "OpenStreetMap" : "guide")}</small>`);
  if (s.cw && s.cw.busy.length) {
    const end = it.time + (s.minutes || 0), hit = s.cw.busy.filter(([a, b]) => overlap(it.time, end, a, b) > 10);
    bits.push(hit.length ? `<span class="livebusy">Usually busy ${esc(spanTxt(hit))}, expect a line</span>` : `Busiest ${esc(spanTxt(s.cw.busy))}, you miss the rush`);
  }
  const r = siteRating(s); if (r) bits.push(`★ ${r.avg.toFixed(1)} from ${r.n} Kairoute travelers`);
  if (bits.length) out.push(`<div class="sub liveinfo">${bits.join(" · ")}</div>`);
  out.push(tixRow(it, d));   // Book ahead: the ticket button and Booked tick (tickets.js)
  out.push(rateRow(it, d));
  return out.join("");
}
function liveChecks(d, plan, add) {
  const st = plan.items.filter(i => i.type === "stop" && !i.place.along);
  const known = st.filter(i => i.hours ? i.hours.spans && i.hours.spans.length : i.place.oh && i.place.oh.spans.length), late = st.filter(i => i.ohLate);
  if (late.length) add("warn", `Would arrive after the last entry: ${esc(late.map(i => i.place.name + (i.closes != null ? " (closes " + fmt(i.closes) + ")" : "")).join(", "))}.`);
  else if (known.length) add("ok", `Open when you get there: ${known.length} of ${st.length} stops checked against today's opening hours.`);
  tixCheck(d, st, add);
  const cw = st.filter(i => i.place.cw && i.place.cw.busy.length);
  if (cw.length) { const busy = cw.filter(i => i.place.cw.busy.some(([a, b]) => overlap(i.time, i.time + (i.place.minutes || 0), a, b) > 10));
    add(busy.length ? "warn" : "ok", busy.length ? `In the usual rush at ${esc(busy.map(i => i.place.name).join(", "))}; the plan couldn't fit them at a quieter time.` : `Planned outside the usual rush at all ${cw.length} stops with crowd information.`); }
  const wx = wxFor(d, plan.city);
  if (wx) add(wx.wet.length || wx.hot.length ? "warn" : "ok", `Forecast (Open-Meteo): ${tempTxt(wx.tmax)}, ${wx.prob || 0}% chance of rain${wx.wet.length ? `, wet ${spanTxt(wx.wet)}` : ""}${wx.hot.length ? `, very hot ${spanTxt(wx.hot)}` : ""}.${wx.wet.length || wx.hot.length ? " Outdoor stops are planned around it." : ""}`);
}
// ---------- 6. Traveler feedback, shared by every Kairoute traveler ----------
// Ratings and busy reports come back from the worker with the city's restaurant ratings. A stop with at least
// CROWD_MIN ratings gets a ranking weight: loved places (4.5+) are kept longer and suggested sooner, poorly rated
// ones (under 2.5) are suggested less. The traveler's own picks are never removed because of it.
function markSites(city, j) {
  const k = keyOf(city.city), m = j.ratings || {}; busyCache[k] = j.busy || {};
  allSites(city).forEach(s => { const r = m[keyOf(s.name)]; s.trav = r && r.n >= CROWD_MIN ? r : null; });
  bonusMemo = new Map(); keptMemo = new Map();
}
const siteRating = s => s && s.trav ? s.trav : null;
const travW = s => { const r = siteRating(s); return !r ? 1 : r.avg >= 4.5 ? 1.3 : r.avg >= 4 ? 1.1 : r.avg < 2.5 ? 0.6 : 1; };
function rateSite(s, stars) {
  const d = day(), city = cityFor(d); if (!city || !s) return;
  jUpdate(s.id, j => { j.rating = stars; }); postSiteRating(s, stars);
}
function postSiteRating(s, stars) {
  const city = cityFor(day()); if (!city || !s) return;
  if (freeAI && stars) fetch(`${freeAI.url}/rate`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ city: keyOf(city.city), place: keyOf(s.name), stars, dev: devId() }) })
    .then(r => r.ok ? r.json() : null).then(j2 => { if (j2 && j2.ok && j2.n >= CROWD_MIN) { const o = allSites(city).find(x => x.id === s.id); if (o) o.trav = { avg: j2.avg, n: j2.n }; } }).catch(() => {});
}
let busySent = {};
function reportBusy(s, level) {
  const d = day(), city = cityFor(d); if (!city || !s) return; const k = d.id + "|" + s.id; busySent[k] = level;
  try { localStorage.setItem("kairoute.busy." + k, String(level)); } catch (e) {}
  if (freeAI) fetch(`${freeAI.url}/rate`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ city: keyOf(city.city), place: keyOf(s.name), busy: level, hour: Math.floor((nowMin(d) % 1440) / 60), /* the place's own hour */ dev: devId() }) }).catch(() => {});
  render();
}
const busyMine = (d, s) => { const k = d.id + "|" + s.id; if (busySent[k] == null) { try { busySent[k] = +localStorage.getItem("kairoute.busy." + k) || 0; } catch (e) { busySent[k] = 0; } } return busySent[k]; };
// On the Day plan, once a stop's visit time has passed (today, or a past day): rate it, and on the day say how busy it was.
function rateRow(it, d) {
  const s = it.place; if (!d.date || d.date > todayISO(d)) return "";
  const today = isToday(d); if (today && nowMin(d) < it.time + Math.min(20, s.minutes || 0)) return "";
  const mine = ((trip.journal || {})[(cityKeyFor(d) || "x") + "/" + s.id] || {}).rating || 0, b = today ? busyMine(d, s) : 0;
  return `<div class="livecard"><div class="rate"><span class="sub">${mine ? "Your rating" : "Been here? Rate it"}</span>${[1, 2, 3, 4, 5].map(n => `<button class="star ${mine >= n ? "on" : ""}" data-act="raterow" data-sid="${esc(s.id)}" data-n="${n}" aria-label="${n} star${n > 1 ? "s" : ""}">★</button>`).join("")}
    ${today ? `<span class="sub">How busy?</span>${[[1, "Quiet"], [2, "Busy"], [3, "Packed"]].map(([n, l]) => `<button class="busy" data-act="busyrow" data-sid="${esc(s.id)}" data-n="${n}" aria-pressed="${b === n}">${l}</button>`).join("")}` : ""}</div></div>`;
}
function liveAct(act, t) {
  if (gtAct(act, t)) return true;
  const d = day();
  if (act === "wxswap") { d.rain = t.dataset.why === "heat" ? "heat" : true; d.wxKeep = false; save(); render(); return true; }
  if (act === "wxkeep") { d.wxKeep = true; save(); render(); return true; }
  if (act === "livereplan") { replanNow(d); liveShow(); return true; }
  if (act === "liveundo") { d.live = d.live && d.live.undo || null; liveFail = null; liveHold = Date.now() + 30 * 60e3; save(); render(); return true; }
  if (act === "livegps") { geoPerm = "unknown"; liveGeoStart(); render(); return true; }
  if (act === "livealerts") { try { Notification.requestPermission().then(() => render()); } catch (e) {} return true; }
  if (act === "alarmopen") { view = "plan"; render(); toTop(); return true; }
  if (act === "raterow" || act === "busyrow") { const city = cityFor(d), s = city && allSites(city).find(x => x.id === t.dataset.sid); if (!s) return true;
    if (act === "raterow") { rateSite(s, +t.dataset.n); render(); } else reportBusy(s, +t.dataset.n); return true; }
  if (act === "camopen") { const f = document.getElementById("camFile"); if (f) { f.value = ""; f.click(); } return true; }
  if (act === "camclose") { cam = null; camSheet(); return true; }
  if (act === "campick") { const x = cam && cam.cands[+t.dataset.k]; if (x) { cam.pick = x; cam.sure = "chosen"; camSheet(); } return true; }
  if (act === "camplay") { const city = cityFor(d), s = city && allSites(city).find(x => x.id === t.dataset.sid); if (s) speakSite(s); return true; }
  if (act === "wxundo") { d.rain = false; d.wxKeep = true; save(); render(); return true; }
  return false;
}
if (typeof window !== "undefined") window.__kairouteLive = { siteWindow, siteClosed, dayHours, crowdWindows, bookAhead, ohFit, isOpenAir,
  allSites: () => { ensureBuiltins(); const out = []; Object.values(cities).forEach(c => allSites(c).forEach(s => out.push({ city: c.city, name: s.name, hours: s.hours || "", closed: s.closed || "", crowds: s.crowds || "", tickets: s.tickets || "", category: s.category || "", indoor: !!s.indoor }))); return out; } };

// ---------- Weather on the Day plan ----------
// With a forecast (up to 16 days ahead): a small forecast chip, and when rain or strong heat is coming, one tap
// swaps outdoor stops for indoor ones nearby (must-sees stay). Further ahead: the manual "Rainy day" switch.
const WX_ICON = c => c == null ? "" : c >= 95 ? "⛈" : c >= 51 ? "🌧" : c >= 45 ? "🌫" : c >= 3 ? "⛅" : c >= 1 ? "🌤" : "☀";
function weatherTool(d, plan) {
  const wx = wxFor(d, plan.city);
  if (!wx) return `<label class="btn ghost small toggle"><input type="checkbox" id="f-rain" ${d.rain ? "checked" : ""}><span>Rainy day</span></label>`;
  return `<span class="wxchip" title="Forecast from Open-Meteo">${WX_ICON(wx.code)} ${tempTxt(wx.tmax)} · ${wx.prob || 0}% rain</span>`;
}
function weatherBanner(d, plan) {
  const wx = wxFor(d, plan.city), why = wx && wx.wet.length ? "rain" : wx && wx.hot.length ? "heat" : "";
  if (plan.swaps.length) return `<div class="banner"><span>${d.rain === "heat" || why === "heat" && d.rain !== true ? "Because of the heat" : "Because of rain"}: ${plan.swaps.map(([a, b]) => esc(a.name) + " → " + esc(b.name)).join(", ")}.</span>${wx ? `<button class="btn ghost small" data-act="wxundo">Back to my picks</button>` : ""}</div>`;
  if (!wx || !why || d.rain || d.wxKeep) return wx && why && !d.rain ? `<p class="lede small">${why === "rain" ? `Rain likely ${spanTxt(wx.wet)}` : `Very hot ${spanTxt(wx.hot)}`}: outdoor stops are planned outside those hours where they fit.</p>` : "";
  const outdoor = plan.stops.filter(i => !i.place.indoor && !i.place.mustSee && !i.place.along && !i.place.bonus);
  const msg = why === "rain" ? `Rain is likely ${spanTxt(wx.wet)} (${wx.prob}% chance, Open-Meteo).` : `It will be very hot, up to ${tempTxt(wx.tmax)} (${spanTxt(wx.hot)}, Open-Meteo).`;
  return `<div class="banner warn" role="alert"><span>${msg} ${outdoor.length ? `Swap ${outdoor.length} outdoor stop${outdoor.length > 1 ? "s" : ""} for indoor sights nearby? Must-sees stay.` : "Your outdoor stops are moved outside those hours where they fit."}</span>${outdoor.length ? `<button class="btn small" data-act="wxswap" data-why="${why}">Swap to indoor</button><button class="btn ghost small" data-act="wxkeep">Keep my plan</button>` : ""}</div>`;
}

// Styles for the live features, kept with them (squared corners, the app's colors).
if (typeof document !== "undefined") document.head.insertAdjacentHTML("beforeend", `<style id="live-css">
.tl .sub.liveinfo { color: var(--muted); font-size: .86rem; margin-top: 2px; }
.tl .sub.liveinfo small { font-size: .85em; }
.tl .sub.livewarn { color: var(--warn); font-weight: 700; font-size: .86rem; margin-top: 2px; }
.badge.book { color: var(--must); background: var(--must-soft); margin-right: 4px; }
.wxchip { display: inline-flex; align-items: center; gap: 4px; padding: 4px 10px; border: 1px solid var(--line); border-radius: 6px; font-size: .86rem; font-weight: 700; color: var(--ink); background: var(--card); white-space: nowrap; }
.banner .btn + .btn { margin-left: 6px; }
#alarmBar { position: fixed; left: 0; right: 0; top: 0; z-index: 60; display: flex; align-items: center; gap: 10px; padding: 6px 14px; background: var(--ink); color: var(--paper); font-weight: 700; font-size: .92rem; box-shadow: 0 2px 8px rgba(0,0,0,.25); }
#alarmBar[hidden] { display: none; }
#alarmBar .ab-time { font-family: var(--font-display); font-size: 1.15rem; letter-spacing: .02em; }
#alarmBar .ab-txt { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: 600; }
#alarmBar.soon { background: var(--meal); } #alarmBar.go { background: var(--warn); }
#alarmBar button { background: transparent; color: inherit; border: 1px solid currentColor; border-radius: 6px; padding: 3px 10px; font: inherit; font-size: .85rem; cursor: pointer; }
/* The countdown bar's height, for what is pinned to the top edge: the page starts below it, and so does the side rail of
   tablets and phones held sideways (shell.html). A tab bar along the bottom edge stays there (Dec 27 2026, E174: the
   rail's rule written for every tab bar stretched the phone's bottom bar from the countdown to the foot of the screen,
   over the Trip, Guide, Journal and Choose sights screens, and lifted an upright tablet's bar over the top of the page). */
html.alarmon { --topbar: 40px; }
html.alarmon body { padding-top: var(--topbar); }
.countdown .cdsrc { font-size: .8rem; color: var(--muted); }
.livecard .rate { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 6px 0 2px; }
.livecard .rate .star { font-size: 1.3rem; background: none; border: 0; color: var(--line); cursor: pointer; padding: 0 2px; }
.livecard .rate .star.on { color: #f2b33d; }
.livecard .rate .busy { border: 1px solid var(--line); background: var(--card); color: var(--ink); border-radius: 6px; padding: 3px 9px; font-size: .82rem; cursor: pointer; }
.livecard .rate .busy[aria-pressed="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.livecard .rrow { padding: 8px 0; border-top: 1px solid var(--line); } .livecard .rrow:first-of-type { border-top: 0; }
.donebox { color: var(--muted); font-size: .9rem; }
.camrow { margin: 6px 0 10px; } .camrow .btn { width: 100%; justify-content: center; }
#camSheet { position: fixed; inset: 0; z-index: 80; background: rgba(0,0,0,.45); display: flex; align-items: flex-end; justify-content: center; }
#camSheet .sheet { background: var(--card); color: var(--ink); width: min(640px, 100%); max-height: 88vh; overflow: auto; padding: 18px; border-radius: 10px 10px 0 0; }
#camSheet img.shot { width: 100%; max-height: 240px; object-fit: cover; border-radius: 8px; }
</style>`);

// ---------- 4. Running late: the day re-plans itself from where you are ----------
// d.live = { at, lat, lng, name, gps, finish, done: [sight ids], ate: [meal labels], stamp, preview }.
// The planner starts the day "now" at that spot, leaves out what's done, keeps the return time (ship, train,
// flight, hotel) and, when the rest no longer fits, gives up the lower-priority stops first (must-sees last).
// "Now" on the day's own clock (the device may still be on home time).
const nowMin = d => { if (d) return zoneNow(dayZone(d).tz).min; const n = new Date(); return n.getHours() * 60 + n.getMinutes() + n.getSeconds() / 60; };
function liveNow(d) { return d && isToday(d) ? nowMin(d) : cdPreview; }
function liveOn(d) { return !!(d && d.live && (d.live.preview ? cdPreview != null : d.live.stamp === todayISO(d) && isToday(d))); }
const liveDone = (d, id) => liveOn(d) && (d.live.done || []).includes(id);
const liveAte = (d, label) => liveOn(d) && (d.live.ate || []).includes(label);
function liveWindow(d, w) {
  if (!liveOn(d)) return; const L = d.live;
  const here = { id: "live-here", name: L.name || "Where you are", lat: L.lat, lng: L.lng, minutes: 0 };
  w.start = Math.round(L.at); w.head = L.finish > 0 ? [here, fixedStop(here, "Finish your visit to " + L.name, Math.round(L.finish))] : [here];
  w.startLabel = L.finish > 0 ? "Now" : L.gps && !L.atStop ? "Now: where you are" : "Now: leaving " + L.name; w.notes = [];
}
const geoFresh = () => !!(geoPos && geoPos.at && Date.now() - geoPos.at < 3 * 60e3 && (geoPos.acc || 0) < 150);
let liveFail = null, liveLastAuto = {}, liveHold = 0; // liveLastAuto: last automatic re-plan, per day
// A re-plan's note and its Undo are kept with the re-plan, on its own day and saved with the trip: d.live.msg says what it
// left out, d.live.undo is the day as it was before it (the last few re-plans of the day, each with its own note).
// Dec 27 (E177): both were kept once for the whole app. A re-plan on another day put its note on this one, reopening the
// app or pressing Undo turned "left out" into "everything left still fits", and after a re-plan that could not be made
// Undo put back the very plan it was pressed on.
const liveUndoOf = (L, n) => L && n > 0 ? Object.assign({}, L, { undo: liveUndoOf(L.undo, n - 1) }) : null;
// Lunch back on board is on the ship, after the ride back: never a place ashore to leave from, count from or be late at
// (Nov 22 odd-trips screen check: "LEAVE BY 12:06 pm but Lunch: Back on board is planned to leave at 1:32 pm").
const onShip = i => i.type === "meal" && !!(i.place && i.place.onBoard), ashoreMeal = i => i.type === "meal" && !onShip(i);
const durOf = i => i.type === "meal" ? i.meal.len : i.place.minutes || 0;
function replanNow(d, o) {
  o = o || {}; const now = liveNow(d); if (now == null) return false;
  const plan = buildPlan(d); if (!plan || plan.error) return false;
  const items = plan.items.filter(i => (i.type === "stop" && !i.place.along) || ashoreMeal(i));
  let k = -1, from = null, atStop = true, byHand = false;
  const same = (a, b) => a && b && a.type === b.type && a.place.name === b.place.name;
  const chosen = !o.at && !geoFresh() ? chosenIn(d, plan.items.filter(i => i.type === "stop" || ashoreMeal(i))) : null;
  if (o.at) k = items.findIndex(i => same(i, o.at));
  else if (geoFresh()) { const near = stopAt(d, items, now, 0.15); if (near) k = items.indexOf(near); else { atStop = false; from = { name: "Where you are", lat: geoPos.lat, lng: geoPos.lng }; k = items.filter(i => i.time <= now).length - 1;
      // Between stops, the stop the plan had begun is done once its visit has ended in the plan, or once the phone stayed
      // there (Dec 29, E184: it was planned again, so a traveler on the way from it was sent back to it).
      if (k >= 0 && (items[k].time + durOf(items[k]) <= now || beenAt(d, items[k]))) k++; } }
  else if (chosen) { k = items.indexOf(chosen);
    // A stop along the way (the card lists it, the re-plan's list doesn't): the re-plan starts there, between the stops.
    if (k < 0) { atStop = false; byHand = true; from = { name: chosen.place.name, lat: chosen.place.lat, lng: chosen.place.lng }; k = items.filter(i => i.time <= chosen.time).length; } }
  else k = items.filter(i => i.time <= now).length - 1;
  const doneItems = items.slice(0, atStop ? k + 1 : Math.max(0, k)), cur = atStop ? items[k] : null;
  if (!from) from = cur ? cur.place : plan.w.head[plan.w.head.length - 1];
  const before = plan.stops.filter(i => !i.place.along && !i.place.bonus && !doneItems.some(x => x.place === i.place)).map(i => i.place);
  const was = d.live, wasOn = liveOn(d), prevDone = wasOn ? d.live.done || [] : [], prevAte = wasOn ? d.live.ate || [] : [];
  d.live = { at: Math.round(now), lat: from.lat, lng: from.lng, name: from.name, gps: (!atStop && !byHand) || geoFresh(), atStop: !!cur, finish: Math.max(0, Math.round(o.finish || 0)),
    done: [...new Set(prevDone.concat(doneItems.filter(i => i.type === "stop").map(i => i.place.id)))], ate: [...new Set(prevAte.concat(doneItems.filter(i => i.type === "meal").map(i => i.meal.label)))],
    stamp: todayISO(d), preview: !isToday(d), undo: wasOn ? liveUndoOf(was, 5) : null };
  // A re-plan that can't be made leaves the day as it was, the re-plan before it with its note and Undo included, and says
  // so above that note (Dec 27, E175: it used to leave nothing to see, as if the button had not been pressed). Only a plan
  // that starts here and now is a re-plan (E178: the planner ignored it, and the note said "Everything left still fits").
  const after = buildPlan(d), made = !!after && !after.error && Math.round(after.start) === Math.round(now);
  if (!made) { d.live = was; liveFail = { day: d.id, live: was, at: Math.round(now), auto: !!o.auto, behind: o.behind || 0, from: from.name || "where you are", why: after && after.error || "" }; save(); render();
    // Behind, and no re-plan: said as it is, never "everything still fits".
    if (o.auto && isToday(d)) liveAlert("You're running late", `You're about ${dur(Math.round(o.behind || 0))} behind, and I couldn't re-plan the rest of your day. Follow the countdown for when to leave.`, true);
    return false; }
  const kept = new Set(after.stops.map(i => i.place.id)), lost = before.filter(s => !kept.has(s.id));
  const back = d.type === "port" ? "the ship" : d.type === "departure" ? "your " + MODES[d.mode].label.toLowerCase() : d.type === "embark" ? "boarding" : "the end of your day";
  const over = after.over ? Math.max(1, Math.round(after.end - after.endBy)) : 0; // minutes past the time to be back, even so
  d.live.msg = { auto: !!o.auto, behind: o.behind || 0, lost: lost.map(s => s.name), mustLost: lost.filter(s => s.mustSee).map(s => s.name), back, over };
  liveFail = null; save(); render();
  const say = over ? `I've re-planned the rest of your day, but it still runs ${dur(over)} past the time to be back: follow the countdown.` : lost.length ? `I've re-planned the rest of your day. To keep you on time for ${back}, I've left out ${listWords(lost.map(s => s.name), "and")}.` : "I've re-planned the rest of your day. Everything still fits.";
  if (!d.live.preview) liveAlert(o.auto ? "You're running late" : "Day re-planned", say, true);
  return true;
}
function liveBanner(d, plan) {
  // A re-plan that could not be made is said while the day is still as it left it, above the earlier re-plan's note.
  const f = liveFail && liveFail.day === d.id && liveFail.live === d.live && liveNow(d) != null ? liveFail : null;
  const fail = f ? `<div class="banner warn" role="status"><span><b>${f.auto ? `You're running about ${dur(Math.round(f.behind))} behind, but I couldn't re-plan` : "Couldn't re-plan"} from ${esc(f.from)} at ${fmt(f.at)}.</b>
    ${f.why ? esc(f.why) + " " : ""}Your plan and the countdown were left as they were.</span></div>` : "";
  let note = "";
  if (liveOn(d)) {
    // A re-plan saved before its note was kept with it says only when and where it was made, nothing about what fits.
    const L = d.live, m = L.msg, names = id => { const s = allSites(plan.city).find(x => x.id === id); return s ? s.name : null; };
    const done = (L.done || []).map(names).filter(Boolean);
    note = `<div class="banner ${m && m.lost.length ? "warn" : "ok"}" role="status"><span><b>${m && m.auto ? `You're running about ${dur(Math.round(m.behind))} behind, so I re-planned` : "Re-planned"} at ${fmt(L.at)}</b> from ${esc(L.name)}${L.preview ? " (preview)" : ""}.
    ${m ? (m.lost.length ? `${m.over ? " Left out:" : ` Left out to get you to ${esc(m.back)} on time:`} <b>${m.lost.map(esc).join(", ")}</b>.${m.mustLost.length ? " That includes a must-see: there was no way to fit it." : ""}` : "")
      + (m.over ? ` Even so, this plan runs ${dur(m.over)} past the time to be back: follow the countdown.` : m.lost.length ? "" : " Everything left still fits.") : ""}
    ${done.length ? `<span class="donebox"> Done: ${done.map(esc).join(", ")}.</span>` : ""}</span>
    <button class="btn ghost small" data-act="liveundo">Undo</button></div>`;
  }
  return fail || note ? `<div id="liveNote">${fail}${note}</div>` : "";
}
// A re-plan the traveler asked for is shown where they look: the countdown's panel closes and the Day plan's note (what
// was left out, or that it could not be done) comes to the middle of the screen, clear of the day strip and countdown
// that pin at its top once the page has moved, from any screen the countdown shows on (Dec 27, E175: from Guide, Choose
// sights or the Tour it showed nothing, and on a Day plan read further down its note opened out of sight at the top).
function liveShow() {
  const cd = document.getElementById("cdCard"); if (cd) cd.open = false;
  if (view !== "plan") { view = "plan"; render(); }
  const n = document.getElementById("liveNote"); if (!n) return;
  holdOff = renderNo; n.scrollIntoView({ block: "center" });
}

// ---------- 5. Back to the ship, train or plane: a live countdown from where you are ----------
const FIXED = { port: "Back to the ship", embark: "Getting to the ship", departure: null };
const fixedTitle = d => d.type === "departure" ? `Getting to your ${MODES[d.mode].label.toLowerCase()}` : FIXED[d.type] || "";
const realLegs = {}, legAsked = {};
// The plans' own ride layer from any place to any place on a day (zz-engine2.js sets it: the same walks, lines,
// timetables, piers and island outlines the plans use). Null in a build without the new planner, whose plans are timed
// with travel() itself.
let planRide = null;
// The time from here to a place on the way back: the plans' own ride from here, with the extra time the plan gives a way
// back to a ship, train or plane (KEngine.wayBackNeed) when it goes to the day's end (bare: none, the ride's own only);
// a real street route when the router answers, when it is slower (walk under 2.5 km, otherwise drive plus 10 minutes to
// find a taxi, with the same extra time), so the countdown never promises more time than the plan. Dec 29 (E189): it was
// the app's older estimate (travel()), which the plans no longer use since the new planner plans every day: other times
// for the same ride, and no extra time on a ride back under 15 km, so on the day the countdown at the plan's own last
// stop said to leave up to 39 minutes later than the plan (the example trip's Rome day: from the Colosseum by taxi in
// 1 h 30 min, leave by 6:15 pm, where the plan's ride back is 1 h 54 min and its leave-by 5:51 pm).
function legTo(from, to, d, bare) {
  const back = !bare && !!(to && (to.backToShip || to.deadline)), more = r => back ? KEngine.wayBackNeed([r]) : 0;
  const pr = planRide && d ? planRide(d, from, to) : null;
  let est;
  if (pr && KEngine.fin(pr.min)) { const n = more(pr), x = n + (+pr.slack || 0);
    est = { min: pr.min + n, mode: pr.mode || (pr.kind === "walk" ? "walk" : "ride"), slack: x, how: pr.how || (pr.kind === "walk" ? "Walk" : "Taxi or car"), named: pr.kind !== "walk" && pr.kind !== "taxi", src: "the plan's own ride times" + (x ? ", with " + x + " min extra for delays" : "") }; }
  else { const t = travel(from, to); est = { min: t.min, mode: t.mode === "walk" ? "walk" : "ride", slack: 0, how: t.how, transit: t.transit, src: "estimate" }; }
  const foot = hav(from, to) < 2.5, k = [from.lat, from.lng, to.lat, to.lng].map(x => (+x).toFixed(3)).join(",") + (foot ? "f" : "c"), r = realLegs[k];
  if (r) { const m0 = foot ? r.min : r.min + 10, n = more({ mode: foot ? "walk" : "ride", min: m0 }), m = m0 + n, plus = n ? ", with " + n + " min extra for delays" : "";
    if (m >= est.min) return foot ? { min: m, mode: "walk", slack: n, how: "Walk", src: "street route" + plus } : { min: m, mode: "ride", slack: n, how: "Taxi", src: "street route + 10 min to find a taxi" + plus };
    return Object.assign({}, est, { src: est.src + " (more cautious than the street route)" }); }
  if (freeAI && !legAsked[k]) { legAsked[k] = 1;
    fetch(freeAI.url + "/route", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ legs: [{ m: foot ? "foot" : "car", a: [+from.lng, +from.lat], b: [+to.lng, +to.lat] }] }) })
      .then(x => x.ok ? x.json() : null).then(j => { const rt = j && j.routes && j.routes[0]; if (rt && KEngine.fin(rt.min)) { realLegs[k] = rt; alarmTick(); } }).catch(() => {}); }
  return est;
}
// The way back from a place through the day's last steps (T: the bags to collect, or the cable car down, then the end):
// each ride on the plans' own ride times with its own extra minutes, the minutes of each step on the way, and the extra
// time the whole way back needs (KEngine.wayBackNeed, the plans' one rule), which the plans put on the last ride into the
// end (Dec 29, E189). after: the minutes from reaching the first step to the end.
function wayBackFrom(from, d, T) {
  let p = from, fixed = 0; const legs = T.map((q, k) => { const L = legTo(p, q, d, true); if (q.fixed && k < T.length - 1) fixed += q.minutes || 0; p = q; return L; });
  const need = KEngine.wayBackNeed(legs.map(L => ({ mode: L.mode || "ride", min: L.min, slack: L.slack || 0 })));
  return { legs, need, after: legs.slice(1).reduce((a, L) => a + L.min, 0) + fixed + need };
}
let alarmFired = {};
// Where the phone has stayed today (Dec 29, E184): for each planned stop, the first and the last fresh position at it
// since the phone came there, per day, while the app is open. A stay of 5 minutes or more was a visit (walking past
// takes less). The phone is at one stop at a time, the one stopAt names: two stops of an old town can stand 50 m apart,
// and a stay at one is no visit to the other (Dec 29, E186: a stay at one counted every stop within 120 m as visited,
// so a re-plan asked for there started from a later stop and could count one never visited as done). A position too
// rough to place the phone (more than 100 m either way) puts it at no stop: indoors at one sight, rough positions
// centred on the planned lunch place near it had the phone gone to lunch. A stay goes on while positions could still
// be at that stop (within 120 m and their own accuracy), and through moments at another stop until a visit there (one
// stray position at a nearby stop ended a visit). It ends after a visit at another stop, or after 10 minutes with no
// position that could be at it (E186). A first stay at a stop the phone was seen arriving at (a position within the 5
// minutes before that could not have been there) is read from the arrival (E186); a stay back at a stop already
// visited is no arrival.
let liveSeen = {}, livePrev = {};
function noteSeen(d, items, now) { const seen = liveSeen[d.id] = liveSeen[d.id] || {}, prev = livePrev[d.id];
  const acc = Math.min(0.15, Math.max(0, +((geoPos && geoPos.acc) || 0)) / 1000), at = acc > 0.1 ? null : stopAt(d, items, now, 0.12);
  livePrev[d.id] = { at: now, lat: geoPos.lat, lng: geoPos.lng, acc };
  if (at) { const s = seen[at.place.name];
    if (!s || s.out || now < s.last) seen[at.place.name] = { first: now, last: now, near: now, out: false, been: !!(s && s.been), came: !(s && s.been) && !!prev && now >= prev.at && now - prev.at <= 5 && hav(prev, at.place) > 0.12 + prev.acc };
    else { s.last = s.near = now; if (now - s.first >= 5) s.been = true; } }
  const visit = !!at && beenAt(d, at);
  for (const i of items) { const s = seen[i.place.name]; if (i === at || !s || s.out) continue;
    if (visit) s.out = true;
    else if (hav(geoPos, i.place) <= 0.12 + acc) { s.near = Math.max(s.near, now); if (!at && now - s.first >= 5) s.been = true; }
    else if (now - s.near > 10) s.out = true; } }
const seenOf = (d, i) => (liveSeen[d.id] || {})[i.place.name] || null;
const beenAt = (d, i) => { const s = seenOf(d, i); return !!s && (s.been || s.last - s.first >= 5); };
// The stop the phone is at: the nearest one within km that is not behind the traveler in the plan's order (a stop they
// stayed at before staying at a later one is walked past, not visited again). Stops the position can't tell apart
// (within its accuracy, or 40 m, of the nearest: a sight and the café beside it) are told apart by the plan's clock:
// the last of them the plan has begun by now, else the first.
function stopAt(d, items, now, km) { let been = -1; items.forEach((i, k) => { if (beenAt(d, i)) been = k; });
  const c = items.map((i, k) => ({ i, k, m: hav(geoPos, i.place) })).filter(x => x.k >= been && x.m <= km).sort((a, b) => a.m - b.m); if (!c.length) return null;
  const tell = Math.max(0.04, Math.min(0.15, +((geoPos && geoPos.acc) || 0) / 1000)), peers = c.filter(x => hav(x.i.place, c[0].i.place) <= tell).sort((a, b) => a.k - b.k);
  return (peers.filter(x => x.i.time <= now).pop() || peers[0]).i; }
// The spot the traveler chose on a day's countdown card ("Count from another spot") is the place itself, on the day it
// was chosen on (Dec 31, E209). It was kept as its number in the card's list, for the whole app: the phone's Back button,
// the Voyage page or a group's leader taking the traveler to another day left it chosen there, and that day counted down
// from the place at the same number in its own list; and after "Re-plan from now" the day's shorter list had a place
// further on at that number, so the card counted from a place the traveler was not at. The re-plan's own list leaves out
// the stops along the way, so the same number could also start the re-plan from another spot than the card's.
// A spot that is no longer in the day's plan (done in a re-plan, or the plan changed) is chosen no more: the day counts
// from its plan, and the picker says so.
const spotKey = i => i.type + "|" + (i.type === "meal" ? i.meal.label + "|" : "") + i.place.name;
const whereOn = d => cdWhere != null && cdWhere !== "auto" && cdWhereDay === d ? String(cdWhere) : null;
const chosenIn = (d, items) => { const w = whereOn(d); return w == null ? null : items.find(i => spotKey(i) === w) || null; };
function alarmState(d, plan, opt) {
  // opt.before: the before-the-day reading (the one leave-by time), whatever the clock says (calendar reminders).
  const now = opt && opt.before ? null : liveNow(d), items = plan.items.filter(i => i.type === "stop" || ashoreMeal(i));
  let from = null, src = "", at = null; const chosen = opt && opt.before ? null : chosenIn(d, items);
  if (geoFresh() && now != null && isToday(d)) { from = { name: "where you are", lat: geoPos.lat, lng: geoPos.lng }; src = "GPS"; }
  else if (chosen) { from = chosen.place; src = "chosen"; }
  else if (now != null) { at = items.filter(i => i.time <= now).pop() || null; from = at ? at.place : plan.w.head[0]; src = "plan"; }
  // Before the day: from the day's last stop (below). Optional stops don't move it (Richard, Nov 13: the same day showed
  // 15:57, then 18:16 a minute later, when optional stops came and went).
  else { from = plan.w.head[0]; src = "plan"; }
  const T = plan.w.tail, point = T[T.length - 1];
  // A stop on the way that the traveler can't skip (collecting bags at the hotel before the ship, train or flight):
  // the countdown is to that stop, early enough to finish there and still reach the end in time.
  const via = T.length > 1 && T[0].fixed ? T[0] : null;
  // (the rides on from it on the plans' own ride times, the last one into the end with the plan's extra time for the way back)
  let viaMin = 0; if (via) T.forEach((p, k) => { viaMin += (p.fixed ? p.minutes || 0 : 0) + (T[k + 1] ? legTo(p, T[k + 1], d, k + 2 < T.length).min : 0); });
  const target = via || point;
  // The place the plan really leaves last (its last stop or meal ashore; with none, the start, or the top of a cable car
  // ridden up), and the plan's own ride back from it (the same ride, time and spare minutes the plan uses). The countdown
  // counts from there before the day, and on the day while the plan's clock has the traveler there or after it, while the
  // traveler has chosen it, or while the phone is within 150 m of it: the leave-by time and the plan are then one and the
  // same, no stop on the plan runs past it, by construction (Richard's Naples screen, Nov 18: "Leave by 15:20" while
  // Pompeii ran to 16:01, because the time was taken from the farthest pick of the day, Sorrento, which the plan had
  // already left). A street route measured later that is slower than the plan's ride makes it earlier, never later.
  // Dec 29 (E189): on the day the countdown took the app's older estimate from there instead, and said to leave the
  // plan's last stop up to 39 minutes later than the plan.
  // No stop at all (straight from the airport to the ship): from the start (or the top of a cable car ridden up), on the
  // plan's own ride with its extra time (Nov 21, Bahamas test trip: "leave by 1:43" from a 47-min estimate while the plan's ride was 1 h with the extra).
  // From the bags left in storage (no stop after them): the place is named, never the step ("From Leave your bags in ...").
  const its = plan.items, j = target ? lastAshoreIdx(plan) : -1, lastAt = j >= 0 && its[j].place && KEngine.fin(its[j].place.lat) ? its[j] : null;
  // (On the day with no stop or meal reached yet, the plan has the traveler at its start: that is its last place when the
  // day has no stop or meal at all.)
  const atLast = !!lastAt && (src === "plan" ? now == null || (at ? at === lastAt : !(lastAt.type === "stop" || ashoreMeal(lastAt))) : src === "chosen" ? chosen === lastAt : src === "GPS" && hav(from, lastAt.place) <= 0.15);
  let leg = null, own = false, worst = null, wb = null;
  if (atLast) {
    if (src === "plan") from = lastAt.type === "fixed" && lastAt.head && /bags/i.test(lastAt.place.name || "") ? Object.assign({}, lastAt.place, { name: "the luggage storage" }) : lastAt.place;
    let m = 0, how = "", line = null, getsIn = null; // (line: the timetabled ride the words name, so its own name is said as written)
    for (let k = j + 1; k < its.length; k++) { const it = its[k]; if (it.type === "travel") { m += it.leg.min || 0; if (!how && it.leg.how) { how = it.leg.how; line = it.leg.transit || null; } if (its[k + 1] && its[k + 1].type === "end") getsIn = rideGetsIn(it.leg); }
      else if (it.type === "fixed" && !/bags/i.test((it.place && it.place.name) || "")) m += (it.place && it.place.minutes) || 0; else if (it.type === "fixed" || it.type === "end") break; }
    const lt = legTo(from, target, d);
    own = !(lt.min > m && /street route/.test(lt.src || ""));
    leg = own ? { min: m, how: how || lt.how, transit: line || lt.transit, named: !how && !!lt.named, src: "the day plan's own ride back", getsIn } : lt;
  } else if (via) { wb = wayBackFrom(from, d, T); leg = wb.legs[0]; }
  else if (target) leg = legTo(from, target, d);
  // One return time, the same before and on the day: the latest safe time back (the plan's cushion before all aboard),
  // never the plan's own finish, which moves whenever stops are added or removed. On the day it counts down from
  // wherever the traveler really is. With bags to collect on the way (or a cable car down), the plan's own time to be at
  // them, and from anywhere but the plan's own last place, earlier still when the whole way back from there needs more
  // extra time than the plan's own way back carries (Dec 29, E189).
  const LA = plan.engine2 && plan.engine2.leaveAt, backBy = plan.endBy, laBags = via && LA && Number.isFinite(LA.bags) ? LA.bags : null;
  const goBy = wb ? Math.min(laBags != null ? laBags : Infinity, backBy - wb.after) : laBags != null ? laBags : backBy - viaMin;
  const st = { now, from, src, point, via, goBy, leg, backBy, latest: plan.endBy, leaveBy: leg ? goBy - Math.max(leg.min, worst ? worst.min : 0) : null, early: !!(leg && worst && worst.min > leg.min) };
  // From the plan's own last place on its own ride back, every leave-by time is the plan's own, before the day and on it
  // (Nov 20 tester: three different times on one leaving day; Dec 29, E189: the free time row said the plan's time on
  // the day, the countdown another).
  if (LA && atLast && own && Number.isFinite(LA.out)) {
    const sameSpot = !via || (from && hav(from, via) < 0.05);
    st.leaveBy = sameSpot || !Number.isFinite(LA.last) ? LA.out : LA.last; st.early = false; st.sameSpot = !!(sameSpot && via);
  }
  // Nothing planned away from the start (an evening call whose picks are all shut): no leave-by from "here" with a 0 min
  // walk; the time is the back-by, and on the day it counts down from where the traveler really is (Nov 23 recheck).
  // The same rule as noWayBack (day-facts.js): a leave-by that is the back-by itself is never said (Nov 24 gate).
  if (src === "plan" && now == null && plan.items && (((plan.items[lastAshoreIdx(plan)] || {}).type === "start" && !(leg && leg.min > 0)) || (st.leaveBy != null && st.leaveBy >= backBy))) { st.nothingAway = true; st.leaveBy = backBy; }
  st.ride = point && !via ? rideBack(d, plan, st) : null;
  // On the day, leave-by is for the train or ferry you can still catch.
  if (st.ride && now != null) st.leaveBy = st.ride.leaveBy;
  return st;
}
// The train or ferry back (to the ship, or to the station or airport on a travel day). From where the traveler is:
// the next departure they can still catch that gets them back in time, the last one that does, and when to leave
// for it. When none is left, the fastest way back by road. Uses the timetable saved with the plan, so it works
// with no signal. Null when the way back isn't a timetabled ride, or the traveler is already past it.
function rideBack(d, plan, st) {
  // The last timetabled train or ferry of the day that ends near the ship (or station): often the ride back itself,
  // sometimes followed by a short walk or a meal near the port.
  // (R-54: never one whose timetable only came with the app, unless the plan fitted it to a departure: its safe
  // departures then stop at that one, see safeDeps.)
  const end = plan.items.findIndex(i => i.type === "end"); if (end < 2) return null;
  let ri = -1; for (let k = end - 1; k > 0; k--) { const it = plan.items[k]; if (it.type === "travel" && it.leg.transit && depsOf(it.leg.transit).length && !(it.leg.transit.pack && !KEngine.fin(it.leg.transit.lastLeave))) { ri = k; break; } if (it.type === "travel" && it.leg.mode !== "walk" && it.leg.min > 25) break; }
  if (ri < 1) return null;
  const ti = plan.items[ri], o = ti.leg.transit, at = plan.items[ri - 1], origin = at && at.place, land = plan.items[ri + 1] && plan.items[ri + 1].place;
  if (!origin || !KEngine.fin(origin.lat)) return null;
  // After the ride: the walk from where it arrives to the ship (a meal there can be skipped in a pinch).
  const after = land && KEngine.fin(land.lat) && hav(land, st.point) > 0.05 ? legTo(land, st.point, d, true).min : 0;
  const here = st.from, toPoint = hav(here, st.point), toOrigin = hav(here, origin), span = hav(origin, st.point);
  if (toPoint < 2 || toOrigin > toPoint) return null; // already near the ship, or closer to it than to the ride
  // (R-49: the departures the plan itself is timed on, every one of the kind: see depsOf.)
  const all = depsOf(o), slack = ti.leg.slack || 0, safe = safeDeps(o, st.backBy - after, slack, all);
  // Getting from here to where the planned ride starts (nothing when you're there already).
  const extra = toOrigin <= 0.3 ? 0 : legTo(here, origin, d, true).min;
  // GPS between the ride's start and the ship, away from the start: you're on your way back.
  if (st.src === "GPS" && toOrigin > 1.5 && toOrigin + toPoint <= span * 1.25) return null;
  const leaveFor = x => x.t - x.lead - extra, now = st.now;
  const kind0 = String(o.kind || "Train"), kind = kind0.charAt(0).toUpperCase() + kind0.slice(1), word = kind.toLowerCase(), where0 = o.from || "the " + (o.mode === "ferry" ? "pier" : "station"); // (the kind opens a sentence)
  // R-49: a departure is the named line's own only when that line lists it. An answer that carries every departure of the
  // kind holds other lines too, and those may leave from another stop: the line's stop is named only for its own.
  const hasKind = Array.isArray(o.kindDeps) && o.kindDeps.length > 0, ownT = (Array.isArray(o.deps) ? o.deps : []).filter(x => x && KEngine.fin(x.t)).map(x => +x.t), isOwn = x => !!x && (!hasKind || ownT.some(t => Math.abs(t - x.t) < 1));
  // The departure the plan is timed on, when it is timed on one (two departures a minute apart are two trains).
  const fitted = KEngine.fin(ti.leg.fitDep) ? all.filter(x => Math.abs(x.t - ti.leg.fitDep) < 1).sort((x, y) => Math.abs(x.t - x.lead - ti.leg.fitLeave) - Math.abs(y.t - y.lead - ti.leg.fitLeave))[0] : null;
  const planned = fitted || all.find(x => x.t - x.lead >= ti.time) || null;
  const next = now == null ? (planned && safe.includes(planned) ? planned : safe[safe.length - 1]) : safe.find(x => leaveFor(x) >= now);
  const last = safe[safe.length - 1] || null;
  // No safe departure left, on the day: the next one the timetable lists that can still be caught, never safe and said so,
  // with when it gets there (Dec 30, the E191 review: after the last safe boat from an island the card gave no taxi, and
  // nothing else to do). Only a departure the timetable lists.
  const laterDep = now != null && !next ? all.find(x => leaveFor(x) >= now) || null : null;
  const other = next ? !isOwn(next) : hasKind, where = other ? "" : where0, lastOther = !other && !!last && last !== next && !isOwn(last);
  // By road from here, as taxiBack works it out (none from across the water).
  const tb = taxiBack(d, here, st.point), km = toPoint, taxiMin = tb.min;
  const sym = (plan.city && plan.city.basics && plan.city.basics.symbol) || "", fare = !tb.noRoad && /^[€£$]$/.test(sym) ? [Math.round((5 + km * 1.3 * 1.6) / 5) * 5, Math.round((8 + km * 1.3 * 2.6) / 5) * 5] : null;
  // Missed: the planned departure (or, failing that, a safe one in the last half hour) has gone while you're still here.
  const gone = now == null ? null : planned && safe.includes(planned) && leaveFor(planned) < now ? planned : safe.filter(x => leaveFor(x) < now && leaveFor(x) >= now - 30).pop() || null;
  const r = { kind, word, where, other, lastOther, to: other ? "" : o.to || "", next, last, planned: gone || planned, extra, taxiMin, noRoad: tb.noRoad, fare, sym, origin: origin.name, missed: !!gone, after, slack, where0,
    later: laterDep ? { t: laterDep.t, leave: leaveFor(laterDep), arr: laterDep.t - laterDep.lead + laterDep.dur + after, own: isOwn(laterDep), pack: !!o.pack } : null };
  // With no road to take, the time to have left was the last safe departure's own: it has gone.
  r.leaveBy = next ? leaveFor(next) : tb.noRoad ? (last ? leaveFor(last) : st.backBy) : st.backBy - taxiMin;
  r.lastLeave = last ? leaveFor(last) : null;
  r.none = !next;
  return r;
}
// The way back by road from a place, after the last safe train or ferry: the plans' own taxi from there (zz-engine2.js
// planRide), with the extra time the plan gives a way back (Dec 29, E189: the app's older estimate, with no extra time
// under half an hour). From across the water (an island, the far side of a bay) the plans' only way is the boat: no
// taxi and no road time is given there (Dec 30, E191: after the last safe boat from an island the card said "Take a taxi
// now: about N min by road", a road guess across the sea).
function taxiBack(d, here, point) {
  const pr = planRide ? planRide(d, here, point) : null, tx0 = pr && (pr.kind === "taxi" ? pr : (pr.options || []).find(o => o.kind === "taxi")), tx = tx0 && KEngine.fin(tx0.min) ? tx0 : null;
  if (!tx && pr && (pr.kind === "ferry" || pr.mode === "boat")) return { noRoad: true, min: null, base: null };
  const base = tx ? tx.min : roadGuess(hav(here, point)).min;
  return { noRoad: false, base, min: base + KEngine.wayBackNeed([tx || { mode: "ride", min: base }]) };
}
// With no safe departure left and no road known from here (Dec 30, the E191 review): the next departure the timetable
// lists that can still be caught, said as not safe, with when it gets there and whether that is after all aboard or the
// departure itself; or that the timetable lists none, so a later one is not confirmed. Only the timetable's own times.
function laterSays(R, d, st, dest, fromTxt) {
  const L = R.later;
  if (!L) return `No later ${R.word} is listed in the timetable we have, so a later one is not confirmed.`;
  const by = fmt(st.backBy), hard = (d.type === "port" || d.type === "embark") && d.allAboard ? shipToPort(d, d.allAboard) : d.type === "departure" && d.time ? toMin(d.time) : null;
  const head = `The next ${R.word}${L.own && R.where0 ? " from " + R.where0 : ""} leaves at ${fmt(L.t)}${R.extra ? ` (leave ${fromTxt} by ${fmt(L.leave)})` : ""}`;
  // Not safe because it gets there too late, or with too little time for delays; else only because its timetable came
  // with the app and no live answer confirms it (R-54).
  const why = L.arr > st.backBy ? `after the ${by} you need to be there by` : L.arr + (R.slack || 0) > st.backBy ? `with too little time for delays before the ${by} you need to be there by` : "";
  return (why ? `${head} and gets you to ${dest} at about ${fmt(L.arr)}, ${why}: it isn't safe.` : `${head} and would get you to ${dest} at about ${fmt(L.arr)}, but its time comes from a timetable kept with the app and isn't confirmed for today.`)
    + (hard != null && L.arr > hard ? ` That is after ${d.type === "departure" ? `your ${MODES[d.mode] ? MODES[d.mode].label.toLowerCase() : "departure"} at ${fmt(hard)}` : `all aboard (${fmt(hard)})`}.` : "")
    + (why && L.pack ? " Its time comes from a timetable kept with the app and isn't confirmed for today." : "");
}
// Whom to call when the way back may not make it in time (Dec 30, the E191 review): on every day with a time to be back,
// not only on a port day with the port agent's phone saved. Never a phone number the traveler didn't give.
function strandedCall(d) {
  if (d.type === "port") return d.portAgent ? `If you can't make all aboard, call the port agent now: ${d.portAgent}.` : "If you can't make all aboard, call the port agent now: the number is usually in your cruise documents for each port.";
  if (d.type === "embark" || d.mode === "ship") return "If you can't make all aboard, call your cruise line now.";
  return { flight: "If you can't make your flight, call your airline now.", train: "If you can't make your train, contact the train company now.", ferry: "If you can't make your ferry, contact the ferry company now." }[d.mode] || "If you can't make it in time, contact the company you're travelling with now.";
}
function alarmCard(d, plan) {
  if (noShore(d)) return "";
  const fixed = !!fixedTitle(d) && plan.w.tail.length, live = liveNow(d) != null, items = plan.items.filter(i => i.type === "stop" || ashoreMeal(i));
  if (!fixed && !live) return "";
  const today = isToday(d), gpsOn = geoFresh();
  // On the day, the countdown follows the device's GPS by itself: no button to press, no place to pick.
  if (today && (fixed || live)) setTimeout(liveGeoAuto, 0);
  // A compact countdown in the Day plan's top row, always on screen; tap it for the details.
  const title = fixed ? fixedTitle(d) : "Your day, live";
  return `<details class="moremenu planmore cdchip livecard" id="cdCard"><summary aria-label="${esc(title)}: details">
      <span class="cdday" aria-hidden="true">${esc(dayPinText(d))}</span><span class="cdico" aria-hidden="true">${fixed ? (d.type === "departure" ? ({ flight: "✈️", train: "🚆", ferry: "⛴️", ship: "🚢", car: "🚌" }[d.mode] || "🧭") : "🚢"): "📍"}</span><span class="cdwords"><span class="cdlbl" id="cdLbl">${fixed ? (today ? "Leave in" : "Leave by") : "Live"}</span><span class="cdto">${fixed ? esc((d.type === "port" || d.type === "embark") && d.allAboard ? "all aboard " + fmt(shipToPort(d, d.allAboard)) : d.type === "port" ? "back to ship" : d.type === "embark" ? "to the ship" : "to your " + MODES[d.mode].label.toLowerCase()) : "re-plan"}</span>${fixed ? `<span class="cdbasis" id="cdBasis" hidden></span>` : ""}</span><b class="cdbig" id="cdBig">${fixed ? "--:--" : (today ? "On" : "Preview")}</b>
    </summary><div class="menupanel cdpanel" role="dialog" aria-label="${esc(title)}">
    <div><span class="eyebrow">${esc(title)}${!today && live ? " · preview" : ""}</span></div>
    ${fixed ? `<p class="cdbasisline" id="cdBasisLine" hidden></p><div class="cdsub" id="cdSub"></div><div class="cdsrc" id="cdSrc"></div>
    <div class="banner" id="cdMsg" hidden></div>
    ${d.type === "port" ? `<p class="cdagent" id="cdAgent" ${d.portAgent ? "" : "hidden"}>${d.portAgent ? `Can't make all aboard? Call the port agent: <a href="tel:${esc(String(d.portAgent).replace(/[^\d+]/g, ""))}">${esc(d.portAgent)}</a>` : ""}</p>
    <details class="cdwhere cdagentfold"><summary>${d.portAgent ? "Port agent's phone" : "Add the port agent's phone"}</summary><div class="field"><label for="cdAgentIn">Port agent's phone (it's usually in your cruise documents for each port)</label><input id="cdAgentIn" type="tel" inputmode="tel" value="${esc(d.portAgent || "")}" placeholder="+39 081 ..."></div></details>` : ""}
      ${gpsOn ? "" : `<details class="cdwhere" ${chosenIn(d, items) ? "open" : ""}><summary>${today ? "GPS off? Pick your spot" : "Count from another spot"}</summary><div class="field"><label for="cdWhere">Where are you?</label>
      <select id="cdWhere"><option value="auto">Wherever the plan says</option>${items.map(i => `<option value="${esc(spotKey(i))}" ${spotKey(i) === whereOn(d) ? "selected" : ""}>${esc(i.place.name)}</option>`).join("")}</select></div></details>`}` : ""}
    <div class="actions">
      ${today && !gpsOn && geoPerm === "denied" ? `<button class="btn ghost small" data-act="livegps">Try my location again</button>` : ""}
      ${live ? `<button class="btn small" data-act="livereplan">Running late? Re-plan from now</button>` : ""}
      ${today && typeof Notification !== "undefined" && Notification.permission === "default" ? `<button class="btn ghost small" data-act="livealerts">Turn on alerts</button>` : ""}
      ${!today && cdPreview != null ? `<button class="btn ghost small" data-act="cdpreview">Stop preview</button>` : ""}
      ${today && (d.type === "port" || d.type === "embark") ? `<button class="btn ghost small" data-act="shipcheck">${d.shipChecked ? "Check the ship's clock again" : "Check the ship's clock"}</button>` : ""}
    </div>
    ${zoneNote(d)}
    ${today ? `<p class="lede small">${fixed ? "Alerts 30, 15 and 5 minutes before you need to leave, by sound, vibration and notification. " : ""}${gpsOn ? "Using your GPS. If you fall behind at a stop, the day re-plans itself." : geoPerm === "denied" || !navigator.geolocation ? "Location is off for Kairoute, so this counts from where the plan has you. Turn location on in your browser or phone settings for a live count from where you really are." : "Finding your location…"}</p>` : ""}
  </div></details>`;
}
function alarmTick() {
  const d = day(), bar = alarmBarEl();
  if (d && geoPos && !geoFresh() && isToday(d)) geoRefresh();
  // Dec 31 (E207): on a day that isn't today, with no preview and no countdown card on screen, there is nothing to count
  // down, say, alert or notice (the top bar shows only today or in a preview), so nothing is planned for it. This tick runs
  // after every screen and every 20 seconds, and it planned the whole trip on the Home screen months before the trip:
  // the example trip, after a traveler's taps, took 41 s at a phone's speed before the app finished opening.
  if (!(d && isToday(d)) && cdPreview == null && !document.getElementById("cdCard")) { if (bar) bar.hidden = true; document.documentElement.classList.remove("alarmon"); return; }
  const city = d && cityFor(d), plan = city && !noShore(d) ? buildPlan(d) : null;
  if (!plan || plan.error) { if (bar) bar.hidden = true; document.documentElement.classList.remove("alarmon"); return; }
  const fixed = !!fixedTitle(d) && plan.w.tail.length, st = fixed ? alarmState(d, plan) : null, live = isToday(d) || cdPreview != null;
  // Running late, noticed by GPS (Dec 29, E184): only when the phone has stayed 15 minutes or more at the stop it is at,
  // and is still there 15 minutes past the time the plan leaves it. One position away from every stop can't tell a
  // traveler on time between two stops from one running late (the app called an on-time traveler "behind" by the whole
  // of the visit just finished, and planned that visit again); a phone opened partway through a visit, or walking past a
  // stop it stayed at before, isn't late there either. A stop the phone was seen arriving at late (E186) is read from the
  // arrival: its whole visit from then, after a stay of 5 minutes (walking past takes less). At most once every 10
  // minutes, and never right after an Undo.
  if (isToday(d) && geoFresh()) {
    const now = nowMin(d), items = plan.items.filter(i => (i.type === "stop" && !i.place.along) || ashoreMeal(i));
    noteSeen(d, items, now);
    const near = stopAt(d, items, now, 0.12), quiet = Math.abs(Date.now() - (liveLastAuto[d.id] || 0)) > 10 * 60e3 && Date.now() > liveHold;
    if (near && quiet) { const s = seenOf(d, near), end = near.time + durOf(near), stay = s ? now - s.first : 0;
      const seenCome = !!s && s.came;
      const behind = seenCome ? Math.max(now, s.first + durOf(near)) - end : now - end;
      if (s && behind > 15 && stay >= (seenCome ? 5 : 15) && !(liveOn(d) && d.live.atStop && d.live.name === near.place.name)) { liveLastAuto[d.id] = Date.now(); replanNow(d, { auto: true, at: near, behind, finish: seenCome ? Math.max(5, s.first + durOf(near) - now) : 5 }); return; } }
  }
  if (fixed) {
    // R-28: each tick writes the countdown's words once, already in the traveler's clock (12 or 24 hours), and only
    // where they changed: writing "15:18" for the clock to turn into "3:18 pm" changed the screen twice on every tick,
    // so a page holding the countdown never settled (Choose sights, steady-screens check, 2.8 s).
    const kept = new Map(), T = e => e && { get textContent() { return kept.has(e) ? kept.get(e) : e.textContent; }, set textContent(v) { kept.set(e, String(v)); }, get hidden() { return e.hidden; }, set hidden(v) { if (e.hidden !== !!v) e.hidden = !!v; }, set className(v) { if (e.className !== v) e.className = v; } }, cls = (e, c, on) => { if (e && e.classList.contains(c) !== !!on) e.classList.toggle(c, !!on); };
    const el = T(document.getElementById("cdBig")), sub = T(document.getElementById("cdSub")), msg = T(document.getElementById("cdMsg")), srcEl = T(document.getElementById("cdSrc"));
    const fromTxt = st.src === "GPS" ? "where you are" : st.from.name, legTxt = cardRide(st);
    const word = d.type === "port" ? `Be back at the ship by ${fmt(st.backBy)} at the latest, ${dur(shipToPort(d, d.allAboard) - st.backBy)} before all aboard (${d.allAboard}).` : d.type === "embark" ? `${boardAt(d) != null ? `Boarding time ${fmt(boardAt(d))}, all aboard` : "All aboard"} ${d.allAboard}. Be at the terminal by ${fmt(st.backBy)}.` : `${MODES[d.mode].label} at ${d.time}. Be at ${st.point.name} by ${fmt(st.backBy)}.`;
    const R = st.ride, dest = d.type === "departure" ? st.point.name : "the ship";
    // R-48: before the day, the sentence before the departure already says "so leave by" this time: the departure is not
    // given a second leave-by (Rome ship day, Dec 22: "so leave by 4:47 pm. Train leaves at 5:07 pm: leave for the
    // station by 4:47 pm").
    const sameLeave = !!(R && st.now == null && R.leaveBy === st.leaveBy);
    const rideTxt = !R ? "" : R.none ? `No ${R.word}${R.where ? " from " + R.where : ""} gets you to ${dest} in time any more${R.noRoad ? ", and we know of no road from here." : `. Take a taxi now: about ${dur(R.taxiMin)} by road${R.fare ? `, roughly ${R.sym}${R.fare[0]}–${R.fare[1]} (agree the fare first)` : ""}.`}`
      : `${R.missed ? `You've missed the ${fmt(R.planned.t)} ${R.word}. ` : ""}${R.kind} ${R.to ? "to " + R.to + " " : ""}leaves ${R.where ? R.where + " " : ""}at ${fmt(R.next.t)}${sameLeave ? "" : `: leave ${R.extra ? fromTxt : "for the " + (R.word === "ferry" ? "pier" : "station")} by ${fmt(R.leaveBy)}`}.${R.other ? " Check its station and platform before you go." : ""}${R.last && R.last !== R.next ? ` Last safe ${R.word}: ${fmt(R.last.t)}${R.lastOther ? " (check its station and platform before you go)" : ""}.` : ` This is the last ${R.word} that gets you back in time.`} If you miss it, a taxi takes about ${dur(R.taxiMin)}.`;
    const viaTxt = st.via ? ` ${st.via.name} by ${fmt(st.goBy)}: ${dur(st.via.minutes || 0)} there, then the trip on takes the rest.` : "";
    // Already where the bags are (the hotel, the luggage storage): collect them, then leave; never "From the hotel: walk 0
    // min, so leave by" a time after the one given for the bags (Nov 23).
    if (sub && st.nothingAway && st.now == null && !R) sub.textContent = `${word} Nothing is planned away from ${st.from && st.from.name ? st.from.name : "here"}, so leave in time from wherever you go.`;
    else if (sub && st.sameSpot && st.now == null && !R) sub.textContent = `${word} ${st.via.name} by ${fmt(st.goBy)} (${dur(st.via.minutes || 0)}), then leave by ${fmt(st.leaveBy)}.`;
    else if (sub) sub.textContent = R && st.now != null ? `${word} ${rideTxt}` : `${word}${viaTxt} From ${fromTxt}: ${legTxt}, so leave by ${fmt(st.leaveBy)}${st.early ? " (early enough from any of today's stops)" : ""}.${R ? " " + rideTxt : ""}`;
    const agent = T(document.getElementById("cdAgent")); if (agent) agent.hidden = !(R && (R.none || R.missed) && d.portAgent);
    if (srcEl) srcEl.textContent = `Travel time: ${st.leg.src}${st.src === "GPS" ? ", from your GPS position" : st.src === "plan" ? ", from where the plan has you now" : ""}.`;
    // How sure the way back is, from the plan itself (the engine's leaveAt.basis: the weakest ride on it), said by the
    // leave-by time (Nov 21 outside review: a guessed way back must never read as sure as a timetabled one).
    // Said on the card itself, next to the time (Nov 21 outside check: it was only in the small print, so the card read
    // as sure on a guess as on a timetable): a word under the time, and the sentence first in the details.
    const basis = plan.engine2 && plan.engine2.leaveAt && plan.engine2.leaveAt.basis, bEl = T(document.getElementById("cdBasis")), bLine = T(document.getElementById("cdBasisLine"));
    // Counted from a place whose spot isn't sure (the plan's place, or one the traveler chose; the phone's own position is
    // never such a place): the time can be wrong by as much as the spot is, so the card says so first and its word is
    // "not sure" (E188).
    const unsure = st.from && st.from.posDoubt && typeof unsureSpot === "function" ? unsureSpot(st.from) : "";
    const bWord = unsure ? "not sure" : { timetable: "by timetable", roads: "by road map", estimate: "estimate", walk: "walk back" }[basis] || "";
    const bSay = (unsure ? unsure + " " : "") + (basis === "timetable" ? "This time rests on a timetable: the way back is a ride with real departures, with extra time for delays."
      : basis === "roads" ? "This time rests on the road map, with no live traffic: extra time for delays is in it."
      : basis === "walk" ? "This time rests on the walk back, timed on the street map."
      : basis === "estimate" ? "This time is an estimate: no timetable or road map confirms the way back, so extra time for delays is in it. Check the ride before you set out." : "");
    if (bEl) { bEl.textContent = bWord; bEl.hidden = !bWord; }
    if (bLine) { bLine.textContent = bSay; bLine.hidden = !bSay; }
    if (srcEl && (d.type === "port" || d.type === "embark")) srcEl.textContent += " Being on board on time is your responsibility: confirm the all-aboard time with your cruise line on the day. Ships don't wait.";
    const chip = document.getElementById("cdCard"), lbl = T(document.getElementById("cdLbl"));
    if (st.now == null) { if (lbl) lbl.textContent = st.nothingAway ? "Back by" : "Leave by"; ["amber", "soon", "go"].forEach(c => cls(chip, c, false)); if (el) el.textContent = fmt(st.leaveBy); if (msg) msg.hidden = true; if (srcEl) srcEl.textContent += ` On ${fmtDate(d.date)} it counts down live from your GPS position, with alerts.`; }
    else {
      const left = st.leaveBy - st.now;
      const big = left > 0 ? (left >= 60 ? Math.floor(left / 60) + "h " + String(Math.floor(left % 60)).padStart(2, "0") + "m" : Math.ceil(left) + " min") : "Go now";
      if (el) el.textContent = big;
      const level = left <= 0 ? "go" : left <= 15 || (R && R.none) ? "soon" : "";
      if (lbl) lbl.textContent = left > 0 ? "Leave in" : "Leave";
      const to = T(chip && chip.querySelector(".cdto")); if (to && R) to.textContent = R.none ? (R.noRoad ? `no safe ${R.word} left` : "taxi back now") : `for the ${fmt(R.next.t)} ${R.word}`;
      cls(chip, "amber", left > 15 && left <= 30); cls(chip, "soon", level === "soon"); cls(chip, "go", level === "go");
      let text = left <= 0 ? `Head back now: you're ${dur(Math.ceil(-left))} past your leave-by time.` : left <= 30 ? `Start heading back in ${Math.ceil(left)} minutes.` : `You have time. Leave ${fromTxt} by ${fmt(st.leaveBy)}.`;
      // With no road known, a next step on every kind of day: the next departure listed, or that none is, and whom to call.
      if (R && R.none) text = R.noRoad ? `Missed the last safe ${R.word}, and we know of no road to ${dest} from here. ${laterSays(R, d, st, dest, fromTxt)} ${strandedCall(d)}`
        : `Missed the last safe ${R.word}. Take a taxi to ${dest} now (about ${dur(R.taxiMin)}).` + (d.portAgent && d.type === "port" ? " If you can't make all aboard, call the port agent: " + d.portAgent + "." : "");
      else if (R && left > 0) text = (R.missed ? `Missed the ${fmt(R.planned.t)} ${R.word}: the next safe one is ${fmt(R.next.t)}. ` : "") + (R.next === R.last && left <= 30 ? `Last safe ${R.word} back: leave in ${Math.ceil(left)} minutes.` : left <= 30 ? `Leave in ${Math.ceil(left)} minutes for the ${fmt(R.next.t)} ${R.word}.` : `You have time. Leave by ${fmt(st.leaveBy)} for the ${fmt(R.next.t)} ${R.word}.`);
      if (msg) { msg.hidden = false; msg.className = "banner" + (level ? " warn" : ""); msg.textContent = text; }
      // Alerts at 30, 15 and 5 minutes before leaving, and at leave-by, each once (real days only).
      if (isToday(d)) for (const th of [30, 15, 5, 0]) { const k = d.id + "|" + th; if (left <= th && left > th - 10 && !alarmFired[k]) { alarmFired[k] = 1;
        liveAlert(fixedTitle(d), th ? `Leave in ${th} minutes to be at ${d.type === "departure" ? st.point.name : "the ship"} by ${fmt(st.backBy)} (${legTxt} from ${fromTxt}).` : `Time to go. Leave now to be at ${d.type === "departure" ? st.point.name : "the ship"} by ${fmt(st.backBy)}.`, th <= 15); } }
      if (isToday(d) && R) {
        const once = (k, title, body) => { k = d.id + "|" + k; if (!alarmFired[k]) { alarmFired[k] = 1; liveAlert(title, body, true); } };
        if (R.none) once("taxi", R.noRoad ? `No safe ${R.word} left` : "Take a taxi now", text);
        else if (R.missed) once("missed|" + R.next.t, `Missed the ${R.word}`, `The ${fmt(R.planned.t)} ${R.word} has gone. Next safe one: ${fmt(R.next.t)} from ${R.where}. Leave by ${fmt(R.leaveBy)}.`);
        // Warn early: about 30 minutes before you must leave for the last safe departure.
        if (!R.none && R.lastLeave != null && R.lastLeave - st.now <= 30 && R.lastLeave - st.now > 0) once("lastsafe", `Last safe ${R.word} soon`, `The last ${R.word} that gets you to ${dest} in time leaves ${R.where} at ${fmt(R.last.t)}. Leave by ${fmt(R.lastLeave)}.`);
      }
      if (bar) { if (bar.className !== level) bar.className = level; const html = `<span class="ab-time">${esc(big)}</span><span class="ab-txt">${esc(fixedTitle(d))}: leave by ${fmt(st.leaveBy)} · ${esc(legTxt)}${st.from && st.from.posDoubt ? ` · where ${esc(st.from.name)} is isn't sure` : ""}${(d.type === "port" || d.type === "embark") && d.allAboard ? ` · official all aboard ${fmt(shipToPort(d, d.allAboard))}` : ""}</span><button data-act="alarmopen">Open</button>`; if (bar.dataset.was !== html) { bar.dataset.was = html; bar.innerHTML = html; } }
    }
    for (const [e, v] of kept) { const w = typeof clockText === "function" && window.__kairoutePlant !== "clockflip" ? clockText(v) : v; /* plant: the Dec 11 tick that wrote 24-hour times for the clock to rewrite */ if (e.textContent !== w) e.textContent = w; }
  }
  const show = !!(bar && fixed && live && st && st.now != null && view !== "plan" && !FULL_VIEWS[view]);
  if (bar) bar.hidden = !show; document.documentElement.classList.toggle("alarmon", show);
}
function alarmBarEl() {
  if (typeof document === "undefined") return null; let b = document.getElementById("alarmBar");
  if (!b) { b = document.createElement("div"); b.id = "alarmBar"; b.hidden = true; b.setAttribute("role", "timer"); document.body.appendChild(b); }
  return b;
}
// One alert, every way the device allows: voice, vibration, and a notification (shown even when the screen is off).
let liveAlertLog = [];
function liveAlert(title, body, loud) {
  liveAlertLog.push({ t: title, b: body }); if (liveAlertLog.length > 50) liveAlertLog.shift();
  try { if (navigator.vibrate) navigator.vibrate(loud ? [400, 200, 400, 200, 400] : [300]); } catch (e) {}
  try { if (tts && P().voice !== "off") tts.speak(body, { voice: P().voice }).catch(() => {}); } catch (e) {}
  try { if (typeof Notification !== "undefined" && Notification.permission === "granted") {
    const opt = { body, icon: "icons/web-192.png", tag: "kairoute-live", renotify: true, requireInteraction: !!loud };
    if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(r => r.showNotification(title, opt)).catch(() => { try { new Notification(title, opt); } catch (e) {} });
    else new Notification(title, opt); } } catch (e) {}
}
// Location for the live day (shares the tour's position when the tour is following you).
let liveGeo = null, liveGeoPoll = null, geoPerm = "unknown";
// Start following the device's position without being asked, unless the person has said no to location.
function liveGeoAuto() {
  if (liveGeo != null || !navigator.geolocation || geoPerm === "denied") return;
  const was = geoPerm;
  if (navigator.permissions && navigator.permissions.query) navigator.permissions.query({ name: "geolocation" }).then(p => {
    geoPerm = p.state; if (p.state !== "denied") liveGeoStart(); else if (was !== "denied") render();
    p.onchange = () => { geoPerm = p.state; if (p.state !== "denied") liveGeoStart(); render(); };
  }).catch(() => liveGeoStart());
  else liveGeoStart();
}
function liveGeoStart() {
  if (liveGeo != null || !navigator.geolocation) return;
  try { liveGeo = navigator.geolocation.watchPosition(pos => { const first = !geoFresh(); if (geoWatch == null) geoPos = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy, at: Date.now() }; geoPerm = "granted"; if (first && view === "plan") render(); else alarmTick(); },
    err => { if (err && err.code === 1) { geoPerm = "denied"; try { navigator.geolocation.clearWatch(liveGeo); } catch (e) {} liveGeo = null; clearInterval(liveGeoPoll); render(); } }, { enableHighAccuracy: true, maximumAge: 15000, timeout: 30000 });
    // Standing still, some phones stop reporting: ask once a minute so the countdown always uses a fresh position.
    liveGeoPoll = setInterval(() => { if (liveGeo != null && geoWatch == null) navigator.geolocation.getCurrentPosition(pos => { geoPos = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy, at: Date.now() }; alarmTick(); /* standing still at a stop: the fresh position re-checks running late at once */ }, () => {}, { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 }); }, 60000);
  } catch (e) { liveGeo = null; }
}
// A position that has gone stale (the phone slept, or the poll hasn't come round yet): ask for a fresh one at once
// rather than counting down from where the plan guesses you are for up to a minute.
let geoAsking = false, geoAskAt = 0;
function geoRefresh() {
  // A request that never answered (some phones drop one) never blocks the next: after 30 seconds, ask again.
  if ((geoAsking && Math.abs(Date.now() - geoAskAt) < 30000) || liveGeo == null || geoWatch != null || !navigator.geolocation) return; geoAsking = true; geoAskAt = Date.now();
  // A fix the phone took in the last 30 seconds is good enough and comes back at once; otherwise it takes a new one.
  navigator.geolocation.getCurrentPosition(pos => { geoAsking = false; geoPos = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy, at: Date.now() }; alarmTick(); },
    () => { geoAsking = false; }, { enableHighAccuracy: true, maximumAge: 30000, timeout: 20000 });
}
if (typeof document !== "undefined") document.addEventListener("visibilitychange", () => { if (!document.hidden && geoPos && !geoFresh()) geoRefresh(); });
if (typeof window !== "undefined") setInterval(() => { try { alarmTick(); } catch (e) { console.warn("live", e); } }, 20000);
if (typeof window !== "undefined") window.__kairouteLiveProbe = () => { const d = day(), plan = buildPlan(d); const it = plan.items.filter(i => i.type === "stop" && !i.place.along);
  const f = it[0]; return { first: { name: f.place.name, lat: f.place.lat, lng: f.place.lng }, planned: fmt(f.time), lateAt: fmt(Math.round(f.time + f.place.minutes + 40)), endBy: fmt(plan.endBy), live: d.live || null }; };

// ---------- 7. "What am I looking at?" ----------
// Take a photo; with your GPS position the app lists the real places around you (the guide's stops within
// 700 m, then OpenStreetMap's named sights within 300 m) and the AI only picks which of those the photo shows.
let cam = null; // { img, busy, msg, cands, pick, sure, seen }
const camBtnHTML = () => `<button class="btn ghost small" data-act="camopen" aria-label="What am I looking at? Take a photo">📷 What's this?</button>`;
function camButton() {
  if (typeof document === "undefined" || document.getElementById("camFile")) return;
  document.body.insertAdjacentHTML("beforeend", `<input type="file" id="camFile" accept="image/*" capture="environment" hidden>`);
}
function camPosition() {
  if (geoFresh()) return Promise.resolve(geoPos);
  return new Promise(res => { if (!navigator.geolocation) return res(null);
    navigator.geolocation.getCurrentPosition(p => { geoPos = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy, at: Date.now() }; res(geoPos); }, () => res(null), { enableHighAccuracy: true, maximumAge: 20000, timeout: 9000 }); });
}
async function camLookup(file) {
  const d = day(), city = cityFor(d); if (!city || !file) return;
  cam = { busy: true, msg: "Finding where you are…" }; camSheet();
  try { cam.img = await shrinkImage(file, 640); } catch (e) { cam = { msg: "I couldn't read that photo. Try again." }; camSheet(); return; }
  camSheet();
  const pos = await camPosition(), plan = buildPlan(d), todays = plan && !plan.error ? plan.stops.map(i => i.place) : [];
  let cands = [];
  if (pos) {
    cands = allSites(city).filter(s => KEngine.fin(s.lat)).map(s => ({ name: s.name, kind: s.category || "", m: Math.round(hav(pos, s) * 1000), site: s })).filter(c => c.m <= 700).sort((a, b) => a.m - b.m).slice(0, 12);
    cam.msg = "Looking at what's around you…"; camSheet();
    if (freeAI) try { const r = await fetch(`${freeAI.url}/nearsights?lat=${pos.lat.toFixed(4)}&lng=${pos.lng.toFixed(4)}&r=300`); const j = r.ok ? await r.json() : null;
      ((j && j.sights) || []).forEach(x => { if (cands.length >= 20 || cands.some(c => nameMatch(c.name, x.name) || nameMatch(x.name, c.name))) return; const m = Math.round(hav(pos, x) * 1000); if (m <= 400) cands.push({ name: x.name, kind: String(x.kind || "").replace(/_/g, " "), m, osm: x }); }); } catch (e) {}
    cands.sort((a, b) => a.m - b.m);
  } else cands = todays.filter(s => !s.fixed).map(s => ({ name: s.name, kind: s.category || "", m: 0, site: allSites(city).find(x => x.id === s.id) || s }));
  cam.cands = cands; cam.noGps = !pos;
  if (!cands.length) { cam.busy = false; cam.msg = pos ? "I don't know any sights within a few hundred meters of you, so I can't say what this is." : "I need your location to see what's around you. Turn on location and try again."; camSheet(); return; }
  if (!freeAI) { cam.busy = false; cam.msg = navigator.onLine === false ? "Photo look-up needs the internet. Here's what's nearest to you:" : "Photo look-up isn't available just now. Here's what's nearest to you:"; camSheet(); return; }
  // Photo matching switched off on the helper (minimal AI, or AI off): said plainly, never sent to be refused as "busy".
  if (!aiCan("photoIdentify")) { cam.busy = false; cam.msg = "Matching a photo isn't part of this version yet. Here's what's nearest to you:"; camSheet(); return; }
  cam.msg = "Matching your photo…"; camSheet();
  try {
    const r = await fetch(`${freeAI.url}/identify`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ image: cam.img, lat: pos && pos.lat, lng: pos && pos.lng, cands: cands.map(c => ({ name: c.name, kind: c.kind, m: c.m })), dev: devId() }) });
    const j = await r.json().catch(() => null);
    if (!r.ok || !j) { cam.msg = j && j.disabled ? "Matching a photo isn't part of this version yet. Here's what's nearest to you:" : (j && j.error) || "The photo service is busy. Here's what's nearest to you:"; }
    else { cam.pick = j.n ? cands[j.n - 1] : null; cam.sure = j.sure; cam.seen = j.seen; cam.msg = ""; }
  } catch (e) { cam.msg = "No connection right now. Here's what's nearest to you:"; }
  cam.busy = false; camSheet();
  if (cam.pick && cam.pick.site && cam.sure !== "low") speakSite(cam.pick.site);
}
function camSheet() {
  let el = document.getElementById("camSheet"); if (!cam) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement("div"); el.id = "camSheet"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "What am I looking at?"); document.body.appendChild(el); }
  const c = cam, p = c.pick, s = p && p.site, near = (c.cands || []).slice(0, 4);
  const siteBox = x => `<p class="lede">${esc(unitText(x.summary || ""))}</p>${x.lookFor && x.lookFor.length ? `<span class="eyebrow">What to look for</span><ol class="lookfor">${x.lookFor.slice(0, 4).map(t => `<li><span>${esc(t)}</span></li>`).join("")}</ol>` : ""}
    <div class="actions"><button class="btn" data-act="camplay" data-sid="${esc(x.id)}">▶ Play the story</button></div>`;
  el.innerHTML = `<div class="sheet"><div class="actions" style="justify-content:space-between;align-items:center"><span class="eyebrow">What am I looking at?</span><button class="btn ghost small" data-act="camclose">Close</button></div>
    ${c.img ? `<img class="shot" src="${c.img}" alt="Your photo">` : ""}
    ${c.busy ? `<p class="banner" role="status"><span class="spinner"></span> ${esc(c.msg || "")}</p>` : ""}
    ${!c.busy && p ? `<h3>${c.sure === "low" ? "Maybe: " : ""}${esc(p.name)}</h3><p class="sub">${[p.kind, p.m ? p.m + " m from you" : "", c.sure === "high" ? "Confident match" : c.sure === "medium" ? "Likely match" : c.sure === "chosen" ? "You picked it" : "Not sure: check the sign"].filter(Boolean).map(esc).join(" · ")}</p>
      ${s ? siteBox(s) : `<p class="lede">${esc((p.osm && p.osm.desc) || "A named place on OpenStreetMap. It isn't one of the guide's stops yet.")}</p><div class="actions"><a class="btn ghost small" target="_blank" rel="noopener" href="https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(p.name + " " + cityFor(day()).city)}">Read about it</a></div>`}` : ""}
    ${!c.busy && !p ? `<p class="lede">${esc(c.msg || (c.cands && c.cands.length ? "I couldn't match your photo to one of the places around you." : ""))}</p>` : ""}
    ${!c.busy && near.length && (!p || c.sure === "low") ? `<span class="eyebrow">${c.noGps ? "Today's stops" : "Nearest known places"}</span><div class="bookres">${near.filter(x => x !== p).map(x => `<button class="btn ghost" data-act="campick" data-k="${c.cands.indexOf(x)}"><b>${esc(x.name)}</b><small>${[x.kind, x.m ? x.m + " m" : ""].filter(Boolean).map(esc).join(" · ")}</small></button>`).join("")}</div>` : ""}
    <p class="ai-note">Matched only against real places near you (the guide and OpenStreetMap). Nothing is made up.</p></div>`;
}
if (typeof document !== "undefined") document.addEventListener("change", e => { if (e.target && e.target.id === "camFile" && e.target.files && e.target.files[0]) camLookup(e.target.files[0]); });
function liveAfterRender() { try { camButton(); alarmTick(); shipMount(); if (gt && !document.getElementById("gtSheet")) gtSheet(); } catch (e) { console.warn("live", e); } }
// The countdown's ride, in words: its kind and minutes. A ride back timed on a departure says its own minutes from the
// leave-by to the time it gets there, never the time to the back-by its spare runs to (R-49, E111).
function cardRide(st) { const L = st.leg, own = KEngine.fin(L.getsIn) && st.leaveBy != null && L.getsIn >= st.leaveBy ? L.getsIn - st.leaveBy : L.min;
  return `${L.transit || L.named ? L.how : L.how.toLowerCase()} ${dur(own)}`; }
// Test hooks for the safety net (tools/live-check.cjs): point the app at a stand-in server, load a forecast,
// read what each day's plan did with hours, weather and crowds, and count the alerts raised.
if (typeof window !== "undefined") window.__kairouteLiveTest = {
  setAI: u => { freeAI = u ? { url: u } : null; wxAsked = {}; },
  setWx: (city, days) => { const c = cities[city] || Object.values(cities).find(x => keyOf(x.city) === city); const k = wxKey(c); wxCache[k] = { at: Date.now(), days }; wxAsked[k] = 1; },
  clearWx: () => { wxCache = {}; },
  alerts: () => liveAlertLog.slice(),
  marks: (city, j) => { const c = Object.values(cities).find(x => keyOf(x.city) === city); markSites(c, j); return allSites(c).filter(s => s.trav).map(s => ({ id: s.id, w: travW(s), fame: fameW(s) })); },
  plan: i => { const d = trip.days[i], p = buildPlan(d); if (!p || p.error) return null;
    return { endBy: p.endBy, end: p.end, over: p.over, live: !!liveOn(d), closed: (p.closedToday || []).map(s => ({ id: s.id, openOn: s.openOn ? trip.days.indexOf(s.openOn) : -1 })), swaps: p.swaps.map(([a, b]) => [a.id, b.id, !!b.indoor]),
      eats: p.items.filter(x => ashoreMeal(x)).map(x => ({ name: x.place.name, t: x.time, len: x.meal.len, lat: x.place.lat, lng: x.place.lng })),
      stops: p.items.filter(x => x.type === "stop" && !x.place.along).map(x => ({ id: x.place.id, name: x.place.name, t: x.time, len: x.place.minutes || 0, indoor: !!x.place.indoor, must: !!x.place.mustSee, oh: x.place.oh ? { spans: x.place.oh.spans, last: x.place.oh.last } : null, late: x.ohLate || 0, busy: x.place.cw ? x.place.cw.busy : [], bonus: !!x.place.bonus })), wx: planWx || wxFor(d, p.city) }; },
  replan: (i, o) => { trip.active = i; return replanNow(trip.days[i], o || {}); },
  seen: i => JSON.parse(JSON.stringify(liveSeen[trip.days[i].id] || {})),
  render: () => render(),
  wxFor: i => { const d = trip.days[i]; return wxFor(d, cityFor(d)); },
  alarm: i => { const d = trip.days[i], p = buildPlan(d); if (!p || !p.items) return null; const st = alarmState(d, p); return { now: st.now, leaveBy: st.leaveBy, backBy: st.backBy, live: liveOn(d), src: st.src, from: st.from.name, alerts: liveAlertLog.length, ride: st.leg ? cardRide(st) : null,
    goBy: st.goBy, via: st.via ? st.via.name || "" : null, legMin: st.leg ? st.leg.min : null, legSrc: st.leg ? st.leg.src || "" : null, timed: !!st.ride }; },
  siteIdByName: (i, re) => { const s = allSites(cityFor(trip.days[i])).find(x => new RegExp(re).test(x.name)); return s ? s.id : null; },
  bookCount: i => { const p = buildPlan(trip.days[i]); return p && !p.error ? p.items.filter(x => x.type === "stop" && !x.place.along && !x.place.bonus && bookAhead(x.place)).length : 0; },
  // The ride back: where the plan's last leg starts and ends, a timetable to put on it, and the countdown's view of it.
  lastLeg: i => { const p = buildPlan(trip.days[i]), e = p.items.findIndex(x => x.type === "end"); let k = e - 1; while (k > 0 && !(p.items[k].type === "travel" && hav(p.items[k - 1].place, p.items[k + 1].place) >= 4)) k--;
    const o = p.items[k - 1].place, b = p.items[k + 1].place; return { from: { name: o.name, lat: o.lat, lng: o.lng }, to: { name: b.name, lat: b.lat, lng: b.lng }, key: pairKey(o, b) + "|" + dayKind(new Date(trip.days[i].date + "T12:00:00Z").getUTCDay()), leg: p.items[k].leg.how, endBy: p.endBy, legAt: p.items[k].time }; },
  // Every ride leg of the day (not walks), with its timetable key and how the screen draws it.
  rideLegs: i => { const p = buildPlan(trip.days[i]), wd = dayKind(new Date(trip.days[i].date + "T12:00:00Z").getUTCDay());
    return p.items.map((it, k) => it.type === "travel" && it.leg.mode !== "walk" ? { k, from: p.items[k - 1].place.name, to: p.items[k + 1].place.name, key: pairKey(p.items[k - 1].place, p.items[k + 1].place) + "|" + wd, how: it.leg.how, kind: legKind(it.leg), far: hav(p.items[k - 1].place, p.items[k + 1].place) >= 4 } : null).filter(Boolean); },
  geo: () => ({ fresh: geoFresh(), age: geoPos && Date.now() - geoPos.at, acc: geoPos && geoPos.acc, lat: geoPos && geoPos.lat, lng: geoPos && geoPos.lng, watching: liveGeo != null, guideWatch: geoWatch != null, asking: geoAsking, perm: geoPerm }),
  addTransit: (k, opts) => { transitMem[k] = { opts, t: Date.now(), v: TRANSIT_V }; nearGen++; },
  ride: i => { const d = trip.days[i], p = buildPlan(d); if (!p || !p.items) return null; const st = alarmState(d, p), r = st.ride; return { leaveBy: st.leaveBy, src: st.src, ride: r && { next: r.next && r.next.t, last: r.last && r.last.t, lastLeave: r.lastLeave, planned: r.planned && r.planned.t, arrives: r.planned ? r.planned.t - r.planned.lead + r.planned.dur : null, missed: r.missed, none: r.none, other: !!r.other, where: r.where, extra: r.extra, taxiMin: r.taxiMin, noRoad: !!r.noRoad, fare: r.fare, later: r.later || null, after: r.after, slack: r.slack } }; },
  // The way back by road from a place after the last safe departure, as the countdown gives it (the day-leave check, E191).
  taxiBack: (i, here) => { const d = trip.days[i], p = buildPlan(d); if (!p || !p.items) return null; const st = alarmState(d, p); return st.point ? taxiBack(d, here, st.point) : null; },
  // The day's own facts the countdown works from (the day-leave check, E189): its places in order (the stops and meals
  // ashore it can count from), its last place, the steps at its end, the plan's own leave-by times, and its rides on from
  // the last place.
  leaveFacts: i => { const d = trip.days[i], p = buildPlan(d); if (!p || !p.items) return null; const its = p.items, j = lastAshoreIdx(p), LA = p.engine2 && p.engine2.leaveAt;
    const pl = x => x && x.place ? { name: x.place.name, lat: x.place.lat, lng: x.place.lng } : {};
    return { endBy: p.endBy, start: its[0] ? its[0].time : null, places: its.filter(x => x.type === "stop" || ashoreMeal(x)).map(x => Object.assign(pl(x), { type: x.type, id: x.type === "stop" && x.place.id != null ? x.place.id : null, t: x.time })),
      last: j >= 0 ? Object.assign(pl(its[j]), { type: its[j].type, t: its[j].time }) : null,
      tail: p.w.tail.map(q => ({ name: q.name, lat: q.lat, lng: q.lng, fixed: !!q.fixed, minutes: q.minutes || 0, backToShip: !!q.backToShip, deadline: !!q.deadline, viaLift: q.viaLift || null })),
      leaveAt: LA ? { out: LA.out, bags: LA.bags, last: LA.last } : null,
      back: j >= 0 ? its.slice(j + 1).filter(x => x.type === "travel").map(x => ({ mode: x.leg.mode, kind: x.leg.kind || "", how: x.leg.how, min: x.leg.min, slack: x.leg.slack || 0, wayBack: x.leg.wayBack || 0, timed: !!x.leg.transit })) : [] }; },
  siteLL: i => { const p = buildPlan(trip.days[i]), s = p.items.find(x => x.type === "stop" && !x.place.along).place; return { name: s.name, lat: s.lat, lng: s.lng }; }
};
