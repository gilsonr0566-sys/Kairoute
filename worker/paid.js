// FREE-ONLY LOCK FOR PAID DATA (Richard, Dec 2 2026: "I want an iron clad lock down while we are not making money
// off this that we don't go into the paid part. I don't mind paying for those when money is coming in but not right now.")
//
// Google gives each kind of lookup a free amount every month, then charges. This file is the ONLY place in the helper
// allowed to call Google (tools/paid-lock-check.cjs fails the publish if any other file names googleapis.com).
// Every call first takes one unit from PaidMeter, a single Durable Object that counts each kind of lookup per day and
// per month and refuses the call once either count is reached. One object serves every request one at a time, so two
// travelers asking at the same moment can never both slip past the limit. If the meter can't be reached the call is
// refused too (fail closed): the app then says "not confirmed" / "not rated yet", never makes something up.
//
// The limits below sit under Google's free amounts with room to spare, and the daily limit times 31 days stays under
// the monthly one, so even a month of the busiest days can't reach a charge. Months and days are counted on US
// Pacific time (UTC-8), as Google's free amounts reset at midnight Pacific on the 1st.
//
// Raising any number here means paying Google. Only with Richard's yes, once money is coming in.
// The second lock is on Google's side: per-day quotas in the Google Cloud console (docs/paid-data-lock.md).

export const LIMITS = {
  // One Google place search with Enterprise fields: restaurants' ratings (/grating) and sights' opening hours (/gplace)
  // share it. Google: "Text Search Enterprise", 1,000 free a month. Only this one Places method is used, so the
  // Google-side daily quota on it (32) is a second lock that can't block anything else.
  "places-text-ent":    { free: 1000,  month: 900,  day: 29,  what: "Restaurant ratings and sight hours (Text Search Enterprise)" },
  // Public transport directions. Google's pages don't say which price level transit falls in, so this counts it as
  // the dearer "Compute Routes Pro" (5,000 free) until a Google bill shows it as Essentials (10,000 free).
  "routes":             { free: 5000,  month: 4500, day: 145, what: "Public transport directions (Compute Routes, counted as Pro)" }
};

// Day and month on US Pacific standard time, the clock Google's free amounts reset on.
const pac = () => new Date(Date.now() - 8 * 3600e3).toISOString();
export const pacDay = () => pac().slice(0, 10), pacMonth = () => pac().slice(0, 7);

// The meter's rule, kept apart from storage so tools/paid-lock-check.cjs can test it directly.
export function decide(lim, dayUsed, monthUsed, n) {
  if (!lim) return { ok: false, why: "unknown" };
  if (!(n >= 1) || n > 50) return { ok: false, why: "bad count" };
  if (dayUsed + n > lim.day) return { ok: false, why: "daily free limit" };
  if (monthUsed + n > lim.month) return { ok: false, why: "monthly free limit" };
  return { ok: true };
}

export class PaidMeter {
  constructor(state) { this.state = state; }
  async fetch(req) {
    let b; try { b = await req.json(); } catch (e) { return Response.json({ ok: false, why: "bad request" }, { status: 400 }); }
    const st = this.state.storage, day = String(b.day || ""), mon = String(b.month || "");
    if (b.op === "peek") {
      const out = {};
      for (const [sku, lim] of Object.entries(LIMITS)) { const m = await st.get(["d:" + sku + ":" + day, "m:" + sku + ":" + mon]);
        out[sku] = { what: lim.what, today: m.get("d:" + sku + ":" + day) || 0, dayLimit: lim.day, month: m.get("m:" + sku + ":" + mon) || 0, monthLimit: lim.month, googleFree: isFinite(lim.free) ? lim.free : "no charge" }; }
      return Response.json(out);
    }
    const sku = String(b.sku || ""), n = Math.floor(+b.n || 1), lim = LIMITS[sku], dk = "d:" + sku + ":" + day, mk = "m:" + sku + ":" + mon;
    const m = await st.get([dk, mk]), d = m.get(dk) || 0, mo = m.get(mk) || 0, r = decide(lim, d, mo, n);
    if (r.ok) await st.put({ [dk]: d + n, [mk]: mo + n });
    // Old days are dropped now and then, so the object never grows (a few keys a day).
    if (r.ok && Math.random() < 0.01) { const all = await st.list({ prefix: "d:" }); const old = [...all.keys()].filter(k => k.slice(-10) < day && Date.parse(day) - Date.parse(k.slice(-10)) > 40 * 86400e3); if (old.length) await st.delete(old.slice(0, 128)); }
    return Response.json({ ...r, today: r.ok ? d + n : d, month: r.ok ? mo + n : mo });
  }
}

// Takes n units of one kind of lookup. true: go ahead. false: limit reached or meter unreachable (fail closed).
export async function take(env, sku, n = 1) {
  if (!LIMITS[sku] || !env.PAIDMETER) return false;
  try {
    const stub = env.PAIDMETER.get(env.PAIDMETER.idFromName("google"));
    const r = await stub.fetch("https://meter/take", { method: "POST", body: JSON.stringify({ sku, n, day: pacDay(), month: pacMonth() }) });
    if (!r.ok) return false; const j = await r.json(); return j.ok === true;
  } catch (e) { return false; }
}
export async function meterStatus(env) {
  if (!env.PAIDMETER) return { error: "meter missing" };
  const stub = env.PAIDMETER.get(env.PAIDMETER.idFromName("google"));
  const r = await stub.fetch("https://meter/peek", { method: "POST", body: JSON.stringify({ op: "peek", day: pacDay(), month: pacMonth() }) });
  return { day: pacDay(), month: pacMonth(), counts: await r.json() };
}

// THE ONLY WAY TO GOOGLE. Takes from the meter first; no unit, no call. Returns parsed JSON, or { state } when the
// lookup did not happen: "nokey" (no Google key), "later" (free limit reached or meter down), "error" (Google refused).
const GHOST = /^https:\/\/(places|routes)\.googleapis\.com\//;
export async function google(env, sku, url, fieldMask, body) {
  if (!env.GPLACES_KEY) return { state: "nokey" };
  if (!GHOST.test(url)) return { state: "error" };
  if (env.PAID_TEST) return { state: "later" }; // test traffic (lab header, ?auto=1, headless browser, localhost)
  if (!(await take(env, sku))) return { state: "later" };
  try {
    const r = await fetch(url, { method: body == null ? "GET" : "POST", signal: AbortSignal.timeout(9000), body: body == null ? undefined : JSON.stringify(body),
      headers: { "content-type": "application/json", "X-Goog-Api-Key": env.GPLACES_KEY, "X-Goog-FieldMask": fieldMask } });
    if (!r.ok) return { state: "error", status: r.status };
    return { state: "ok", json: await r.json() };
  } catch (e) { return { state: "error" }; }
}

// ---------- What the app asks for ----------

// Words for matching a name to Google's name of the same place.
export const norm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9Ͱ-ϿЀ-ӿ]+/g, " ").trim();
export const sameName = (a, b) => { const n = norm(a), g = norm(b); return !!(g && n && (g === n || g.includes(n) || n.includes(g) || g.split(" ").filter(w => w.length > 3 && n.split(" ").includes(w)).length)); };
const metres = (a, c) => Math.hypot((a.lat - c.latitude) * 111000, (a.lng - c.longitude) * 111000 * Math.cos(a.lat * Math.PI / 180));

// One place's checked details from Google: opening hours (regular, and this week's with holiday changes), website,
// whether it is open for business, and the bigger place it sits inside (Google's "containingPlaces": a chapel inside a
// palace), which feeds "these sights are one visit". One search near the point; a Google place more than 250 m away
// or with a different name is not taken as the same place.
export const PLACE_MASK = "places.id,places.displayName,places.location,places.businessStatus,places.regularOpeningHours,places.currentOpeningHours,places.websiteUri,places.googleMapsUri,places.containingPlaces,places.utcOffsetMinutes";
export function slimPlace(p, j) {
  const x = (j.places || []).filter(q => q.location && metres(p, q.location) <= 250).find(q => sameName(p.name, (q.displayName || {}).text));
  if (!x) return { state: "notfound" };
  const hours = h => h && Array.isArray(h.weekdayDescriptions) ? { text: h.weekdayDescriptions, periods: h.periods || [] } : null;
  return { state: "ok", src: "google", checked: new Date().toISOString(), id: x.id, name: (x.displayName || {}).text || "", status: x.businessStatus || "", hours: hours(x.regularOpeningHours), thisWeek: hours(x.currentOpeningHours),
    web: x.websiteUri || "", url: x.googleMapsUri || "", inside: (x.containingPlaces || []).map(c => c.id).filter(Boolean), utcOffset: x.utcOffsetMinutes ?? null };
}
export async function placeDetails(env, p, lang) {
  const s = await google(env, "places-text-ent", "https://places.googleapis.com/v1/places:searchText", PLACE_MASK,
    { textQuery: String(p.name), maxResultCount: 3, languageCode: lang, locationBias: { circle: { center: { latitude: +p.lat, longitude: +p.lng }, radius: 250 } } });
  return s.state === "ok" ? slimPlace(p, s.json) : { state: s.state };
}

// Public transport between two points leaving (or arriving) at a time, from Google: each way with its rides (line,
// kind, stops it boards and leaves at, departure and arrival times, headsign, operator) and its walks.
// Only plain public-transport requests: no traffic, no waypoints, nothing that moves the call to a dearer price level.
export function rideBody(a, b, at, arrive, lang) {
  const body = { origin: { location: { latLng: { latitude: a[0], longitude: a[1] } } }, destination: { location: { latLng: { latitude: b[0], longitude: b[1] } } },
    travelMode: "TRANSIT", computeAlternativeRoutes: true, languageCode: lang, units: "METRIC" };
  body[arrive ? "arrivalTime" : "departureTime"] = at;
  return body;
}
export const RIDE_MASK = "routes.duration,routes.distanceMeters,routes.legs.steps.travelMode,routes.legs.steps.staticDuration,routes.legs.steps.distanceMeters,routes.legs.steps.transitDetails";
const VEH = { BUS: "bus", INTERCITY_BUS: "bus", TROLLEYBUS: "trolleybus", SUBWAY: "subway", METRO_RAIL: "subway", TRAM: "tram", LIGHT_RAIL: "light_rail", MONORAIL: "monorail", RAIL: "train", HEAVY_RAIL: "train", COMMUTER_TRAIN: "train", HIGH_SPEED_TRAIN: "train", LONG_DISTANCE_TRAIN: "train", FERRY: "ferry", CABLE_CAR: "cable_car", GONDOLA_LIFT: "cable_car", FUNICULAR: "funicular", SHARE_TAXI: "share_taxi" };
const secs = s => { const m = /^(\d+(?:\.\d+)?)s$/.exec(String(s || "")); return m ? Math.round(+m[1] / 60) : null; };
export function slimRoutes(j) {
  return (j.routes || []).map(r => {
    const steps = []; let walk = 0;
    for (const leg of r.legs || []) for (const s of leg.steps || []) {
      if (s.travelMode === "TRANSIT" && s.transitDetails) { const t = s.transitDetails, l = t.transitLine || {}, sd = t.stopDetails || {};
        steps.push({ mode: VEH[(l.vehicle || {}).type] || "other", line: l.nameShort || l.name || "", lineName: l.name || "", agency: ((l.agencies || [])[0] || {}).name || "", headsign: t.headsign || "",
          from: (sd.departureStop || {}).name || "", to: (sd.arrivalStop || {}).name || "", dep: sd.departureTime || null, arr: sd.arrivalTime || null, stops: t.stopCount || 0, min: secs(s.staticDuration) });
      } else walk += secs(s.staticDuration) || 0;
    }
    return { min: secs(r.duration), km: r.distanceMeters ? +(r.distanceMeters / 1000).toFixed(1) : null, walkMin: walk, steps };
  }).filter(r => r.min != null && r.steps.length);
}
export async function transitRide(env, a, b, at, arrive, lang) {
  const g = await google(env, "routes", "https://routes.googleapis.com/directions/v2:computeRoutes", RIDE_MASK, rideBody(a, b, at, arrive, lang));
  if (g.state !== "ok") return { state: g.state };
  const routes = slimRoutes(g.json);
  return routes.length ? { state: "ok", src: "google", checked: new Date().toISOString(), routes } : { state: "none" };
}

export { metres as _metres };
