import { extras, Group } from "./extras.js";
import { allOptions, ferriesNear, keptFerries, ferryKey, topRides } from "./transit.js";
import { departures } from "./departures.js";
import { islandsData, landingData, roadWay } from "./islands.js";
import { climbOf, along, upDown } from "./climb.js";
export { Group };
// Kairoute AI helper. The website sends a prompt (and optional photos); this Worker asks Workers AI
// and answers. Usage is counted from real token counts.
const MODEL = "@cf/google/gemma-4-26b-a4b-it";
// Gemma 4 26B costs about 9,091 neurons per million input tokens and 27,273 per million output tokens.
// SPEND RULE (Richard, Nov 17 2026): Kairoute's AI stays inside Cloudflare's free 10,000 neurons a day; nothing
// is paid. Everything that runs AI (travelers, the recorder, the voice drip, tests) shares one hard daily total,
// KAI_DAILY, counted here per call. Cloudflare's own count (sent in every hour by the "AI spend check" workflow,
// /realuse) is a second guard: once the account's real total for the day reaches REAL_STOP, no new AI runs until
// the reset (midnight UTC = 6 pm Central in winter). Paid extras only if MONTH_EXTRA_NEURONS is set above 0
// in wrangler.toml, and then never past it in a month. Before Nov 17 the 8,500 was only the free share and the
// Worker let each day spend up to 3x its share of a ~$5 monthly extra, plus a 30,000 a day test pool: that is
// how days of 18,000 to 98,000 happened.
const KAI_DAILY = 9000; // of the account-wide 10,000; the rest is for Richard's other apps (Life Lattice: 2-12 a day)
const REAL_STOP = 9700;
// Tests (x-kairoute-lab header, or ?auto=1 on the address for test tools) get a
// small share of the same total, so a busy day of test runs can never use the travelers' allowance.
const TEST_DAILY = 1500;
const FREE_DAILY = KAI_DAILY, LAB_DAILY = TEST_DAILY;
// MINIMAL AI (Richard, Nov 17 2026: "The AI wrap needs the minimal amount needed. We will use all the fancy stuff
// when the app is ready"). Unless AI_MODE = "full" in wrangler.toml, the AI does only the jobs nothing else can do:
//   trip  - read a traveler's own words or booking photo into days (no fixed format to read it any other way);
//   guide - write a city's stop narration from the real places and facts the app found (made once per city, kept).
// Everything else (walk-throughs, extras, Q&A, translation, photo "what am I looking at", lookups, ranking, voice,
// recorder, drip, tests) is refused before the AI is reached. One hard total of MIN_DAILY a day, well under the free
// 10,000, and every answer is kept (sp1:) so the same ask is never paid for twice.
const MIN_DAILY = 3000, MIN_JOBS = new Set(["trip", "guide"]);
// USAGE SAFEGUARDS FOR THE LIVE FALLBACK (Richard, Dec 2 2026: "putting AI back in place with safeguards that we don't
// go crazy with usage"). The app's guide judgments are made ahead of time and shipped as data (src/features/judged.js),
// so live AI is only a fallback for places not covered yet, and stays off (AI_ON) until Richard has its cost. When on:
// one traveler (one network address) gets at most TRAVELER_DAILY new AI answers a day (kept answers are free and not
// counted), and the month's AI stops at MONTH_CAP neurons whatever the daily totals (both settable in wrangler.toml).
const TRAVELER_DAILY = 12, MONTH_CAP = 60000;
const minimal = env => env.AI_MODE !== "full";
const IN_RATE = 9091 / 1e6, OUT_RATE = 27273 / 1e6;
const ALLOWED = [/^https:\/\/gilsonr0566-sys\.github\.io$/, /^https?:\/\/localhost(:\d+)?$/, /^capacitor:\/\/localhost$/, /^https?:\/\/127\.0\.0\.1(:\d+)?$/, /\.claudeusercontent\.com$/, /^https:\/\/claude\.ai$/];
// Natural guide voice (Deepgram Aura 1): about 1,364 neurons per 1,000 characters. Each stop's audio
// is made once and kept, so replaying it, or any traveler hearing the same stop, costs nothing.
const VOICE_MODEL = "@cf/deepgram/aura-1", VOICE_RATE = 1363.64 / 1000, FREE_VOICE = 3500;
const SPEAKERS = { buttery: "hera", airy: "luna", glassy: "asteria", rounded: "orion" };
const AURA1 = "angus asteria arcas orion orpheus athena luna zeus perseus helios hera stella".split(" ");
const AURA2 = "amalthea andromeda apollo arcas aries asteria athena atlas aurora callista cora cordelia delia draco electra harmonia helena hera hermes hyperion iris janus juno jupiter luna mars minerva neptune odysseus ophelia orion orpheus pandora phoebe pluto saturn thalia theia vesta zeus".split(" ");
const VOICE_MODELS = { "aura-1": { id: "@cf/deepgram/aura-1", rate: 1363.64 / 1000, speakers: AURA1 }, "aura-2": { id: "@cf/deepgram/aura-2-en", rate: 2727.27 / 1000, speakers: AURA2 } };
function voiceChoice(b) { const m = VOICE_MODELS[b.model] ? b.model : "aura-1", vm = VOICE_MODELS[m]; const sp = vm.speakers.includes(b.speaker) ? b.speaker : (SPEAKERS[b.voice] || "hera"); return { m, vm, sp: vm.speakers.includes(sp) ? sp : vm.speakers[0] }; }
// A cached answer is keyed by the code that made it (Nov 23 class rule: "a helper answer made before a rule change is
// never served"; the live Bastille kept its old facts until a key was bumped by hand). codeKey(prefix, parts) is the prefix
// plus a short hash of the source of the functions and tables that build that answer, so any change to them reads
// past every older answer. Stored records that are not worked out (ratings, crowd counts, paid voice and AI answers)
// keep plain keys; tools/worker-cache-check.mjs fails on a hand-numbered key for a worked-out answer.
const verMemo = new Map();
async function codeKey(prefix, parts) { let v = verMemo.get(prefix); if (!v) { v = (await sha(parts.map(p => typeof p === "function" ? p.toString() : JSON.stringify(p)).join("\n"))).slice(0, 10); verMemo.set(prefix, v); } return prefix + "." + v + ":"; }
async function sha(t) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
const MAX_OUT = { quick: 1200, part: 8000, default: 14000, complex: 16000 };

function cors(origin) {
  const ok = origin && ALLOWED.some(r => r.test(origin));
  return { "Access-Control-Allow-Origin": ok ? origin : "https://gilsonr0566-sys.github.io", "Access-Control-Allow-Methods": "POST, GET, OPTIONS", "Access-Control-Allow-Headers": "content-type", "Vary": "Origin" };
}
const today = () => new Date().toISOString().slice(0, 10);
// Today's use: our own count, or Cloudflare's real count for the account when that is higher.
async function used(env) { const [n, r] = await Promise.all([env.USAGE.get("n:" + today()), env.USAGE.get("r:" + today())]); return Math.max(+n || 0, +r ? +r + KAI_DAILY - REAL_STOP : 0); }
const month = () => new Date().toISOString().slice(0, 7);
async function addUse(env, n, test) {
  // Running totals for the owner's Usage & cost page: everything this month, and each day (kept 40 days).
  const tm = "nm:" + month(), td = "nd:" + today(); const [a, b2] = await Promise.all([env.USAGE.get(tm), env.USAGE.get(td)]);
  await Promise.all([env.USAGE.put(tm, String(+((+a || 0) + n).toFixed(1)), { expirationTtl: 40 * 86400 }), env.USAGE.put(td, String(+((+b2 || 0) + n).toFixed(1)), { expirationTtl: 40 * 86400 })]);
  // Every call counts in today's one total, tests included; tests also in their own share.
  const k = "n:" + today(); const cur = +(await env.USAGE.get(k)) || 0, nxt = cur + n;
  await env.USAGE.put(k, String(+nxt.toFixed(3)), { expirationTtl: 3 * 86400 });
  if (test) { const tk = "t:" + today(); const t = +(await env.USAGE.get(tk)) || 0; await env.USAGE.put(tk, String(+(t + n).toFixed(1)), { expirationTtl: 3 * 86400 }); }
  const extra = Math.max(0, nxt - KAI_DAILY) - Math.max(0, cur - KAI_DAILY);
  if (extra > 0) { const mk = "x:" + month(); const m = +(await env.USAGE.get(mk)) || 0; await env.USAGE.put(mk, String(+(m + extra).toFixed(1)), { expirationTtl: 40 * 86400 }); }
}
// The day's hard total for this request. Paid extras (only when MONTH_EXTRA_NEURONS > 0) are spread evenly over the
// month's remaining days. A test request's total is cut to what is left of the test share.
async function limits(env, test) {
  const cap = Math.max(0, +env.MONTH_EXTRA_NEURONS || 0), u = await used(env);
  if (!aiOn(env)) return { DAILY_NEURONS: 0, MONTH_EXTRA: 0 };
  let daily = minimal(env) ? MIN_DAILY : KAI_DAILY;
  if (minimal(env)) return { DAILY_NEURONS: test ? 0 : daily, MONTH_EXTRA: 0 };
  if (cap) { const left = Math.max(0, cap - (+(await env.USAGE.get("x:" + month())) || 0)), d = new Date(), dim = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    daily += Math.max(0, Math.min(left, (left + Math.max(0, u - KAI_DAILY)) / (dim - d.getUTCDate() + 1))); }
  if (test) { const t = +(await env.USAGE.get("t:" + today())) || 0; daily = Math.min(daily, u + Math.max(0, TEST_DAILY - t)); }
  return { DAILY_NEURONS: daily, MONTH_EXTRA: cap };
}
// Live voice for travelers (Richard, Nov 17: no paid voice for now): off unless VOICE_LIVE = "1". Saved recordings
// still play for everyone; a line not yet recorded is read by the phone's own voice. Only the recorder key (the
// "Record stop scripts" workflow and the slow voice drip) makes new recordings, inside the same daily total.
const voiceLive = env => aiOn(env) && !minimal(env) && env.VOICE_LIVE === "1";
// MASTER SWITCH (Richard, Nov 17 2026: "Turn it totally off and do not use any without my consent."): no Workers AI
// call of any kind (text, voice, photos, tests, recorder, drip) unless AI_ON = "1" in wrangler.toml, which is set
// only with Richard's own go-ahead. While off, cached guides, cached scripts and saved recordings still answer, and the
// app falls back to its own guides and the phone's voice.
const aiOn = env => env.AI_ON === "1";
// THE ONE AI GATE (Nov 21 review): every Workers AI call in the helper goes through this, wherever it is made, so a
// route can't skip a rule by making its own call. A call runs only when all three hold, checked at the moment of the
// call: 1) the master switch is on (AI_ON = "1"); 2) in minimal mode, the route is /sample and the job it named is
// one of MIN_JOBS (photos, extras, scripts, voice, the recorder, the drip and scheduled work are refused); 3) today's
// count is under today's hard total (the routes' own checks stay too). Refusals throw, and are counted (g:) so the
// owner's page can show what was turned away.
const AI_REFUSED = "AI refused by the gate";
// What the helper can do right now, said plainly so the app's buttons and words match (Nov 21 review: settings said
// photos could be read and questions answered while minimal mode refused both). Saved answers and recordings work
// whatever the switch says.
function aiCaps(env) { const on = aiOn(env), full = on && !minimal(env);
  return { tripImport: on, cityGuide: on, askQuestions: full, photoIdentify: full, extras: full, stopScripts: full, liveVoice: voiceLive(env), savedVoice: true, savedGuides: true }; }
// A refusal by the gate (switched off, not allowed in this mode, allowance used up) is a plain "not available"
// answer, never "busy": the app says the feature is off instead of asking the traveler to try again.
const gateOff = (e, h) => e && e.gate ? Response.json({ error: e.gate === "today's AI allowance is used up" ? "The AI allowance for today is used up." : "This feature is switched off for now.", disabled: true, why: e.gate }, { status: e.gate === "today's AI allowance is used up" ? 429 : 403, headers: h }) : null;
function aiGate(env, path, lim) {
  const real = env.AI, gate = { job: "", calls: 0 };
  const refuse = why => { const e = new Error(AI_REFUSED + ": " + why); e.gate = why; return e; };
  gate.run = async (...a) => {
    if (!aiOn(env)) throw refuse("switched off");
    if (!path || !lim) throw refuse("no AI for this work");
    if (minimal(env) && !(path === "/sample" && MIN_JOBS.has(gate.job))) throw refuse("not in minimal AI");
    const L = await lim(); if (!(L && L.DAILY_NEURONS > 0) || (await used(env)) >= L.DAILY_NEURONS) throw refuse("today's AI allowance is used up");
    if (!real || typeof real.run !== "function") throw refuse("no AI binding");
    gate.calls++; return real.run(...a);
  };
  return gate;
}
// Memory of kept answers (see the fetch handler). Only these content prefixes; everything else reads the store.
const MEMO_KEYS = /^(tr6|fp1|rt1|ns1|ns2|fx2|bz1|g|fm6|fm8|sr8|gr5|gq1|ev1|dp1|p2|kh4|gc2|nv1|fq|sp1|wd|xw1|xn1|xf1|wx1|wv1|bk1|s3|p2|gc|gr|ev|gq|fp|wx|wv|dp|bk|tr|ns|nv|fx|fm|sr|leg|xn|kh|xf|vy|sx|is|ld|rw)(\.[0-9a-f]{10})?:/, MEMO_MS = 600000, MEMO = new Map();
let memoChars = 0; // kept under ~30 MB of the Worker's 128 MB memory
function memoStore(kv) {
  if (!kv || kv.__memo) return kv;
  return { __memo: true,
    get: async (k, t) => {
      // Kept as text and read afresh each time, so a caller changing an answer never changes the remembered copy.
      const type = typeof t === "string" ? t : t && t.type;
      if (!MEMO_KEYS.test(k) || (type && type !== "text" && type !== "json")) return kv.get(k, t);
      const m = MEMO.get(k); let s = m && Date.now() - m.at < MEMO_MS ? m.v : undefined;
      if (s === undefined) { s = await kv.get(k); if (s != null && s.length < 200000) { if (MEMO.size > 3000 || memoChars > 15e6) { MEMO.clear(); memoChars = 0; } memoChars += s.length; MEMO.set(k, { v: s, at: Date.now() }); } }
      if (s == null) return null;
      return type === "json" ? JSON.parse(s) : s;
    },
    put: (k, v, o) => { MEMO.delete(k); return kv.put(k, v, o); },
    delete: k => { MEMO.delete(k); return kv.delete(k); },
    list: o => kv.list(o), getWithMetadata: (k, t) => kv.getWithMetadata(k, t) };
}

// Places whose ferries couldn't be looked up while every free map server was busy (fq: keys, see ferriesNear in
// transit.js) are asked again on the helper's schedule, a few at a time with long waits, so a ferry is never hidden
// for long. A place still unanswered stays listed (for 14 days) and is tried again next time.
async function fillFerries(env) {
  const store = { get: k => env.USAGE.get(k, "json"), put: (k, v, ttl) => env.USAGE.put(k, JSON.stringify(v), { expirationTtl: ttl }) };
  const l = await env.USAGE.list({ prefix: "fq:", limit: 60 }), keys = l.keys.map(k => k.name), t0 = Date.now(), run = { t: new Date().toISOString(), listed: keys.length, filled: [], failed: [] };
  // Four at a time, and none started after 12 minutes (a scheduled run may last 15): the rest wait for the next run.
  await Promise.all([0, 1, 2, 3].map(async () => { while (keys.length && Date.now() - t0 < 12 * 60000) { const name = keys.shift();
    const [lat, lng] = name.slice(3).split(",").map(Number); if (!isFinite(lat) || !isFinite(lng)) { await env.USAGE.delete(name); continue; }
    try { await ferriesNear({ lat, lng }, store, 45000); await env.USAGE.delete(name); run.filled.push(name.slice(3)); } catch (e) { run.failed.push(name.slice(3) + ": " + ((e.why || []).join("; ") || e.message).slice(0, 200)); } } }));
  run.ms = Date.now() - t0; await env.USAGE.put("fqrun", JSON.stringify(run), { expirationTtl: 7 * 86400 }); // the last run, for the live check
}

const HANDLER = {
  // Scheduled work never needs the AI: it gets the gate with no route, which refuses every call.
  async scheduled(ev, env, ctx) { ctx.waitUntil(fillFerries({ ...env, AI: aiGate(env, "", null) })); },
  async fetch(req, env, ctx) {
    const origin = req.headers.get("Origin") || "", h = cors(origin);
    if (req.method === "OPTIONS") return new Response(null, { headers: h });
    const url = new URL(req.url);
    // Limits are read only by the calls that run AI (a KV read on every ride or map request added up to millions a day).
    // Test traffic: the lab header, ?auto=1, a test browser on this computer (localhost; the phone app is capacitor://),
    // or any headless browser (Playwright, the demo flow on the live site). Real travelers are never any of these.
    const lab = req.headers.get("x-kairoute-lab") === "1", test = lab || url.searchParams.get("auto") === "1" || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin || "") || /Headless/i.test(req.headers.get("user-agent") || "");
    let lp = null; const lim = () => lp || (lp = limits(env, test));
    // ONE GATE for every AI call (master switch, allowed jobs, today's cap): see aiGate. No other code may hold the
    // real AI binding. /sample names its job with gate.job once it has read the request.
    const gate = aiGate(env, url.pathname, () => lim());
    env = { ...env, AI: gate };
    // Kept answers (rides, ferries, routes, guides, places) are remembered in this Worker's own memory for 10 minutes,
    // so the same page asking again (test runs ask the same trip many times) costs no storage read. Counters and
    // travelers' own data are never remembered here.
    env = { ...env, USAGE: memoStore(env.USAGE) };
    // Guide extras (viewpoints, restrooms, local know-how, kids' stories, city primers, theme links, film locations, group tours): see extras.js.
    if (url.pathname.startsWith("/x/")) return extras(req, env, ctx, url, h, { origin, ALLOWED, MODEL, IN_RATE, OUT_RATE, DAILY_NEURONS: (await lim()).DAILY_NEURONS, used, addUse: (e, n) => addUse(e, n, test), sha, codeKey });
    // /usage: the numbers behind the owner's "Usage & cost" page. Counts only, nothing about travelers.
    if (url.pathname === "/usage") {
      const g = k => env.USAGE.get(k).then(v => +v || 0), d0 = new Date(), days = [];
      for (let i = 13; i >= 0; i--) { const x = new Date(d0.getTime() - i * 86400000).toISOString().slice(0, 10); days.push(x); }
      const [aiToday, aiMonth, extraMonth, labToday, voiceToday, gDay, gMonth, ...hist] = await Promise.all([used(env), g("nm:" + month()), g("x:" + month()), g("t:" + today()), g("v:" + today()), g("gqd:" + today()), g("gqm:" + month()), ...days.map(x => g("nd:" + x))]);
      return Response.json({ at: new Date().toISOString(), month: month(), paid: env.PAID === "1",
        ai: { today: Math.round(aiToday), freeShare: FREE_DAILY, limitToday: Math.round((await lim()).DAILY_NEURONS), month: Math.round(aiMonth), extraMonth: Math.round(extraMonth), extraCap: (await lim()).MONTH_EXTRA, usdPer1000: 0.011, on: aiOn(env), real: Math.round(+(await env.USAGE.get("r:" + today())) || 0) },
        voice: { today: Math.round(voiceToday), freeDaily: 0, paidOn: voiceLive(env) }, lab: { today: Math.round(labToday), daily: LAB_DAILY },
        google: { today: gDay, month: gMonth, cap: 900, free: 1000, usdEach: 0.035, keyOn: !!env.GPLACES_KEY },
        history: days.map((x, i) => ({ date: x, neurons: Math.round(hist[i]) })) }, { headers: { ...h, "cache-control": "no-store" } });
    }
    // /realuse: Cloudflare's real neuron count for the account today (from the hourly "AI spend check" workflow,
    // recorder key only). used() takes the higher of it and our own count.
    if (url.pathname === "/realuse" && req.method === "POST") {
      if (!env.REC_KEY || req.headers.get("x-kairoute-rec") !== env.REC_KEY) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      if (b.date !== today() || !(+b.neurons >= 0)) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const prev = +(await env.USAGE.get("r:" + today())) || 0;
      await env.USAGE.put("r:" + today(), String(Math.round(+b.neurons)), { expirationTtl: 3 * 86400 });
      return Response.json({ ok: true, prev, on: aiOn(env), used: Math.round(await used(env)) }, { headers: h });
    }
    if (url.pathname === "/status") { const u = await used(env), { DAILY_NEURONS } = await lim(), t = +(await env.USAGE.get("t:" + today())) || 0, left = Math.max(0, Math.floor(DAILY_NEURONS - u)); return Response.json({ ok: true, caps: aiCaps(env), on: aiOn(env), mode: aiOn(env) ? (minimal(env) ? "minimal" : "full") : "off", jobs: aiOn(env) && minimal(env) ? [...MIN_JOBS] : undefined, model: MODEL, usedToday: Math.round(u), budget: Math.round(DAILY_NEURONS), left, voiceLeft: voiceLive(env) ? left : 0, labLeft: aiOn(env) && !minimal(env) ? Math.max(0, Math.floor(TEST_DAILY - t)) : 0, monthExtraUsed: Math.round(+(await env.USAGE.get("x:" + month())) || 0), monthExtraCap: (await lim()).MONTH_EXTRA, labToday: Math.round(t) }, { headers: h }); }
    // Real places from OpenStreetMap, so the app never sends anyone to a place the AI made up.
    // /places: restaurants and cafés around given points. /verify: finds each named sight on the map.
    if (url.pathname === "/places" && req.method === "POST") {
      if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const pts = (Array.isArray(b.pts) ? b.pts : []).map(p => [+(+p.lat).toFixed(3), +(+p.lng).toFixed(3)]).filter(p => isFinite(p[0]) && isFinite(p[1])).slice(0, 16);
      const r = Math.min(1500, Math.max(200, +b.r || 700));
      if (!pts.length) return Response.json({ places: [] }, { headers: h });
      const key = (await codeKey("p2", HCODE())) + r + ":" + (await sha(JSON.stringify(pts)));
      const hit = await env.USAGE.get(key); if (hit) return new Response(hit, { headers: { ...h, "content-type": "application/json" } });
      const q = `[out:json][timeout:25];(${pts.map(([la, ln]) => `nwr["amenity"~"^(restaurant|cafe|fast_food|pub|bar|food_court)$"]["name"](around:${r},${la},${ln});`).join("")});out center tags 600;`;
      // First choice: Photon (map search near each point), which answers quickly. Then Overpass as a backup.
      const UA = { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)" };
      const ph = [];
      // Three at a time, each with a time limit, so a slow map server can't hold up the guide for minutes.
      const jobs = pts.slice(0, 10).flatMap(([la, ln]) => ["amenity:restaurant", "amenity:cafe"].map(tag => [la, ln, tag])); let nx = 0;
      await Promise.all(Array.from({ length: 3 }, async () => {
        while (nx < jobs.length) { const [la, ln, tag] = jobs[nx++];
          try { const rr = await fetch(`https://photon.komoot.io/reverse?lat=${la}&lon=${ln}&radius=${(r / 1000).toFixed(2)}&limit=30&lang=en&osm_tag=${tag}`, { headers: UA, signal: AbortSignal.timeout(8000) }); if (rr.ok) { const j = await rr.json(); (j.features || []).forEach(f => { const p = f.properties || {}; ph.push({ name: p.name, lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], amenity: tag.split(":")[1], cuisine: "", hours: "", web: "", tourism: false, tags: Object.keys(p).length }); }); } } catch (e) {}
        }
      }));
      if (ph.length >= 5) { const out = JSON.stringify({ places: ph.filter(p => p.name), src: "photon" }); ctx.waitUntil(env.USAGE.put(key, out, { expirationTtl: 30 * 86400 })); return new Response(out, { headers: { ...h, "content-type": "application/json" } }); }
      let data = null; const tried = [];
      for (const ep of ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]) {
        try { const rr = await fetch(ep, { method: "POST", signal: AbortSignal.timeout(16000), body: "data=" + encodeURIComponent(q), headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json", "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)" } }); tried.push(ep.split("/")[2] + " " + rr.status); if (rr.ok) { data = await rr.json(); break; } } catch (e) { tried.push(ep.split("/")[2] + " " + e.message); }
      }
      // Last resort: Nominatim (OpenStreetMap's own search), one point a second as its rules ask.
      if (!data) {
        const nm = [];
        for (const [la, ln] of pts.slice(0, 6)) {
          const d = r / 111000, e = d / Math.cos(la * Math.PI / 180);
          try { const rr = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&amenity=restaurant&bounded=1&limit=40&extratags=1&viewbox=${ln - e},${la + d},${ln + e},${la - d}`, { headers: { ...UA, "accept-language": "en" }, signal: AbortSignal.timeout(9000) }); tried.push("nominatim " + rr.status);
            if (rr.ok) (await rr.json()).forEach(f => { const t = f.extratags || {}; if (f.name) nm.push({ name: f.name, lat: +f.lat, lng: +f.lon, amenity: f.type || "restaurant", cuisine: t.cuisine || "", hours: t.opening_hours || "", web: t.website || "", tourism: false, tags: Object.keys(t).length + 2 }); }); } catch (e2) { tried.push("nominatim " + e2.message); }
          await new Promise(res => setTimeout(res, 1100));
        }
        if (nm.length >= 3) { const out = JSON.stringify({ places: nm, src: "nominatim" }); ctx.waitUntil(env.USAGE.put(key, out, { expirationTtl: 30 * 86400 })); return new Response(out, { headers: { ...h, "content-type": "application/json" } }); }
        return Response.json({ error: "map busy", tried }, { status: 502, headers: h });
      }
      const places = (data.elements || []).map(e => { const t = e.tags || {}; return { name: t.name, lat: e.lat ?? (e.center && e.center.lat), lng: e.lon ?? (e.center && e.center.lon), amenity: t.amenity, cuisine: t.cuisine || "", hours: t.opening_hours || "", web: t.website || t["contact:website"] || "", tourism: !!(t.tourism || t["name:en"] && t.name !== t["name:en"]), tags: Object.keys(t).length }; }).filter(p => p.name && isFinite(p.lat) && isFinite(p.lng));
      const out = JSON.stringify({ places });
      ctx.waitUntil(env.USAGE.put(key, out, { expirationTtl: 30 * 86400 }));
      return new Response(out, { headers: { ...h, "content-type": "application/json" } });
    }
    // /ground: for each named place, its Wikipedia article (summary and location) and matches on the map
    // (Photon, built on OpenStreetMap). The app keeps only places that really exist and writes their stories
    // from the article's facts.
    if (url.pathname === "/ground" && req.method === "POST") {
      if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const city = String(b.city || "").slice(0, 120), names = (Array.isArray(b.names) ? b.names : []).map(n => String(n || "").slice(0, 160)).slice(0, 40);
      // "Naples (Capri, Sorrento)" or "Kusadasi (Ephesus)": searches use the city itself; the places in brackets are day trips.
      const cityQ = city.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim() || city;
      const farNames = new Set((Array.isArray(b.far) ? b.far : []).map(n => String(n || "").slice(0, 160)));
      const UA = { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)" };
      // Each fetch is tried up to 3 times; a "slow down" answer (429) waits longer before the next try.
      const get = async u => { for (let t = 0; t < 3; t++) { let wait = 700 * (t + 1); try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(8000) }); if (r.ok) return await r.json(); if (r.status === 429 || r.status >= 500) wait = 1500 * (t + 1); else return null; } catch (e) {} if (t < 2) await new Promise(ok => setTimeout(ok, wait)); } return null; };
      // The city's own location, so map searches favour places in this city over same-named places
      // elsewhere in the world, and the app measures "in this city" from the real centre.
      // The app may send the place's centre it already knows (a guide built from its sources): a private island or
      // small port that the travel guide and the map can't place by name (Nov 18: "Perfect Day at CocoCay") still gets
      // its searches kept to its own area. Used only when the place can't be found by name, so other cities' answers stay as they were.
      const given = b.center && isFinite(+b.center.lat) && isFinite(+b.center.lng) && Math.abs(+b.center.lat) <= 90 && Math.abs(+b.center.lng) <= 180 ? { lat: +b.center.lat, lng: +b.center.lng, from: "app" } : null;
      let center = null; const ck = (await codeKey("gc", HCODE())) + (await sha(cityQ.toLowerCase()));
      if (city) { center = await env.USAGE.get(ck, "json");
        // The travel guide's own page for the city (Wikivoyage) knows which Corpus Christi or Kotor is meant.
        if (!center) for (const t of [cityQ, cityQ.split(",")[0].trim()]) {
          const j = await get("https://en.wikivoyage.org/w/api.php?action=query&format=json&prop=coordinates&redirects=1&titles=" + encodeURIComponent(t));
          const pg = j && Object.values((j.query && j.query.pages) || {})[0], co = pg && pg.coordinates && pg.coordinates[0];
          if (co) { center = { lat: co.lat, lng: co.lon, from: "wikivoyage" }; ctx.waitUntil(env.USAGE.put(ck, JSON.stringify(center), { expirationTtl: 365 * 86400 })); break; }
        }
        if (!center) { const j = await get("https://photon.komoot.io/api/?limit=3&lang=en&osm_tag=place&q=" + encodeURIComponent(cityQ));
          const f = j && (j.features || []).find(f => /city|town|village|municipality|suburb|borough|island/.test((f.properties || {}).osm_value || "")) || (j && (j.features || [])[0]);
          if (f) { center = { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] }; ctx.waitUntil(env.USAGE.put(ck, JSON.stringify(center), { expirationTtl: 365 * 86400 })); } } }
      const usedGiven = !center && !!given; if (usedGiven) center = given; // only when the place couldn't be found by name
      // OpenStreetMap's own search allows about one request a second: calls in this request wait their turn.
      let photonFails = 0, nomiNext = 0;
      const nomi = async u => { const wait = Math.max(0, nomiNext - Date.now()); nomiNext = Math.max(Date.now(), nomiNext) + 1100; if (wait) await new Promise(ok => setTimeout(ok, wait)); return get(u); };
      const bias = center ? "&lat=" + center.lat + "&lon=" + center.lng + "&location_bias_scale=0.2&zoom=12" : "";
      const one = async name => {
        if (!name) return null;
        const k = (await codeKey("gr", HCODE())) + (await sha(name + "|" + cityQ + (farNames.has(name) ? "|far" : "") + (usedGiven ? "|c" + given.lat.toFixed(2) + "," + given.lng.toFixed(2) : ""))), hit = await env.USAGE.get(k, "json"); if (hit) return hit;
        const plain = name.replace(/\s*\(.*?\)\s*/g, " ").trim(), q = plain + " " + cityQ;
        let wiki = null, map = null;
        {
          const j = await get("https://en.wikipedia.org/w/api.php?action=query&format=json&generator=search&gsrlimit=5&prop=extracts|coordinates&exintro=1&explaintext=1&exchars=1400&redirects=1&gsrsearch=" + encodeURIComponent(q));
          if (j) { wiki = Object.values((j.query && j.query.pages) || {}).sort((a, b) => (a.index || 0) - (b.index || 0)).map(p => ({ title: p.title, extract: p.extract || "", lat: p.coordinates && p.coordinates[0] && p.coordinates[0].lat, lng: p.coordinates && p.coordinates[0] && p.coordinates[0].lon })); }
        }
        {
          // Inside the city's area first (a hard box about 60 km across), then anywhere as a fallback.
          // Photon (the free OpenStreetMap search) is tried first; once it has failed twice in this request
          // it is skipped, and OpenStreetMap's own search (Nominatim) answers instead, so a busy map
          // server no longer stops a whole city guide from being checked.
          if (photonFails < 2) {
            const box = center && !farNames.has(name) ? await get("https://photon.komoot.io/api/?limit=5&lang=en&bbox=" + [center.lng - 0.35, center.lat - 0.3, center.lng + 0.35, center.lat + 0.3].map(v => v.toFixed(4)).join(",") + "&q=" + encodeURIComponent(plain)) : null;
            // Only search worldwide when nothing came back inside the city's area (keeps the free map server happy).
            const wide = box && (box.features || []).length ? null : await get("https://photon.komoot.io/api/?limit=4&lang=en" + bias + "&q=" + encodeURIComponent(q));
            const j = (box || wide) ? { features: [...((box && box.features) || []), ...((wide && wide.features) || [])] } : null;
            if (j) { map = (j.features || []).map(f => ({ name: (f.properties || {}).name || "", lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], kind: (f.properties || {}).osm_value || "", city: (f.properties || {}).city || "", osm: ((f.properties || {}).osm_type || "") + ((f.properties || {}).osm_id || "") })); }
            else photonFails++;
          }
          if (!map) {
            const nm = list => (list || []).map(f => ({ name: f.name || String(f.display_name || "").split(",")[0], lat: +f.lat, lng: +f.lon, kind: f.type || "", city: "", osm: (f.osm_type || "") + (f.osm_id || "") }));
            const vb = center && !farNames.has(name) ? "&bounded=1&viewbox=" + [center.lng - 0.35, center.lat + 0.3, center.lng + 0.35, center.lat - 0.3].map(v => v.toFixed(4)).join(",") : "";
            const inBox = vb ? await nomi("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=en" + vb + "&q=" + encodeURIComponent(plain)) : null;
            const wide = inBox && inBox.length ? null : await nomi("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=4&accept-language=en&q=" + encodeURIComponent(q));
            if (inBox || wide) map = [...nm(inBox), ...nm(wide)];
          }
        }
        const res = { wiki: wiki || [], map: map || [], answered: !!(wiki && map) };
        if (res.answered) ctx.waitUntil(env.USAGE.put(k, JSON.stringify(res), { expirationTtl: 90 * 86400 }));
        return res;
      };
      const out = new Array(names.length); let next = 0;
      await Promise.all(Array.from({ length: 3 }, async () => { while (next < names.length) { const i = next++; out[i] = await one(names[i]); } }));
      return Response.json({ results: out, center }, { headers: h });
    }
    // /events?lat=&lng=&from=YYYY-MM-DD&to=YYYY-MM-DD: real, dated events near a place (games, concerts,
    // theatre, festivals) from Ticketmaster's Discovery API. Nothing is written by AI. Cached for 6 hours.
    if (url.pathname === "/events") {
      const lat = +url.searchParams.get("lat"), lng = +url.searchParams.get("lng"), from = String(url.searchParams.get("from") || ""), to = String(url.searchParams.get("to") || from);
      if (!isFinite(lat) || !isFinite(lng) || !/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to)) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      if (!env.TM_KEY) return Response.json({ events: [], source: "none" }, { headers: h });
      const key = (await codeKey("ev", HCODE())) + lat.toFixed(2) + "," + lng.toFixed(2) + ":" + from + ":" + to;
      const hit = await env.USAGE.get(key); if (hit) return new Response(hit, { headers: { ...h, "content-type": "application/json" } });
      let events = [];
      try {
        const q = "https://app.ticketmaster.com/discovery/v2/events.json?apikey=" + encodeURIComponent(env.TM_KEY) + "&latlong=" + lat.toFixed(4) + "," + lng.toFixed(4) + "&radius=25&unit=miles&size=60&sort=date,asc&startDateTime=" + from + "T00:00:00Z&endDateTime=" + to + "T23:59:59Z";
        const r = await fetch(q, { signal: AbortSignal.timeout(10000) });
        if (r.ok) { const j = await r.json(); events = ((j._embedded && j._embedded.events) || []).map(e => { const v = (e._embedded && e._embedded.venues && e._embedded.venues[0]) || {}, c = (e.classifications && e.classifications[0]) || {};
          return { name: e.name, date: e.dates && e.dates.start && e.dates.start.localDate, time: e.dates && e.dates.start && e.dates.start.localTime || "", venue: v.name || "", lat: v.location ? +v.location.latitude : null, lng: v.location ? +v.location.longitude : null, url: e.url || "", kind: (c.segment && c.segment.name) || "", genre: (c.genre && c.genre.name) || "", src: "Ticketmaster" }; })
          .filter(e => e.name && e.date && e.date >= from && e.date <= to); }
      } catch (e) {}
      const out = JSON.stringify({ events, source: "ticketmaster" });
      ctx.waitUntil(env.USAGE.put(key, out, { expirationTtl: 6 * 3600 }));
      return new Response(out, { headers: { ...h, "content-type": "application/json" } });
    }
    // Traveler ratings of restaurants, shared by everyone. /ratings?city=<key> returns
    // { place: { avg, n } } for one city. POST /rate { city, place, stars, dev } records one traveler's 1-5 stars.
    // Guards: one rating per device and place (a second rating replaces the first), at most 30 ratings per
    // network address a day, and keys must look like Kairoute's own (lower-case words, short).
    // /grating (POST {places:[{name,lat,lng}]}): each restaurant's Google Maps rating, matched by name within 150 m.
    // Answers are kept 30 days and shared by every traveler; a daily cap keeps the cost inside Google's free allowance.
    // Without a key it says so ("nokey"), and the app shows places as not yet rated rather than vetted.
    if (url.pathname === "/grating" && req.method === "POST") {
      if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const list = (Array.isArray(b.places) ? b.places : []).slice(0, 40).filter(x => x && x.name && isFinite(x.lat) && isFinite(x.lng));
      const out = {}, todo = [];
      for (const x of list) { const k = (await codeKey("gq", HCODE())) + (await sha(String(x.name).toLowerCase() + "|" + (+x.lat).toFixed(3) + "|" + (+x.lng).toFixed(3))); const hit = await env.USAGE.get(k, "json"); if (hit) out[x.name] = hit; else todo.push([x, k]); }
      if (!env.GPLACES_KEY) { todo.forEach(([x]) => out[x.name] = { state: "nokey" }); return Response.json({ ratings: out }, { headers: h }); }
      // Rating lookups use Google's "Enterprise" Text Search, which is free for 1,000 calls a month: stay under
      // that with 900 a month (up to 150 in one day, so a whole new trip can be rated at once). Every answer is kept 30 days, so each restaurant is looked up about once a month.
      const dk = "gqd:" + today(), mk = "gqm:" + month(); let usedToday = +(await env.USAGE.get(dk)) || 0, usedMonth = +(await env.USAGE.get(mk)) || 0; const used0 = usedToday, CAP = 150, MCAP = 900;
      const norm = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9Ͱ-ϿЀ-ӿ]+/g, " ").trim();
      const near = (a, c) => Math.hypot((a.lat - c.latitude) * 111000, (a.lng - c.longitude) * 111000 * Math.cos(a.lat * Math.PI / 180));
      for (const [x, k] of todo) {
        if (usedToday >= CAP || usedMonth >= MCAP) { out[x.name] = { state: "later" }; continue; }
        usedToday++; usedMonth++;
        let res = null;
        try {
          const r = await fetch("https://places.googleapis.com/v1/places:searchText", { method: "POST", signal: AbortSignal.timeout(9000),
            headers: { "content-type": "application/json", "X-Goog-Api-Key": env.GPLACES_KEY, "X-Goog-FieldMask": "places.id,places.displayName,places.location,places.rating,places.userRatingCount,places.googleMapsUri,places.businessStatus" },
            body: JSON.stringify({ textQuery: String(x.name), maxResultCount: 5, locationBias: { circle: { center: { latitude: +x.lat, longitude: +x.lng }, radius: 200 } } }) });
          if (r.ok) { const j = await r.json(); const n = norm(x.name);
            const m = (j.places || []).filter(p => p.location && near(x, p.location) <= 150).find(p => { const g = norm(p.displayName && p.displayName.text); return g && (g === n || g.includes(n) || n.includes(g) || g.split(" ").filter(w => w.length > 3 && n.split(" ").includes(w)).length); });
            res = m ? { state: "ok", rating: m.rating || null, count: m.userRatingCount || 0, url: m.googleMapsUri || "", closed: m.businessStatus === "CLOSED_PERMANENTLY" } : { state: "notfound" }; }
        } catch (e) {}
        if (res) { out[x.name] = res; ctx.waitUntil(env.USAGE.put(k, JSON.stringify(res), { expirationTtl: 30 * 86400 })); } else out[x.name] = { state: "later" };
      }
      // The two counters are written only when this request looked something up (they were 2 writes on every call).
      if (usedToday !== used0) { ctx.waitUntil(env.USAGE.put(dk, String(usedToday), { expirationTtl: 3 * 86400 })); ctx.waitUntil(env.USAGE.put(mk, String(usedMonth), { expirationTtl: 40 * 86400 })); }
      return Response.json({ ratings: out }, { headers: h });
    }
    // /famous?city=: the best-known places in and around a city, ranked by how many Wikipedia languages write
    // about them (Wikidata "sitelinks"), an outside measure of fame that no AI can make up. "main" are within the
    // city, "far" are day trips within about 80 km. For a cruise port named like "Civitavecchia (Rome)", when the
    // place in brackets is far better known than the port town, the guide is about that place ("area").
    if (url.pathname === "/famous") {
      const label = String(url.searchParams.get("city") || "").slice(0, 120).trim(); if (!label) return Response.json({ error: "Empty" }, { status: 400, headers: h });
      const fd = await famousData(label, env, ctx); if (fd.error) return Response.json({ error: fd.error }, { status: fd.status || 500, headers: h });
      return Response.json(fd, { headers: h });
    }
    // /islands?lat=&lng=: the island outlines around a place with no place file, each with whether it can be walked to
    // (islands.js, rule R-06), so a stop across the water is a boat away in every city.
    if (url.pathname === "/islands") {
      const lat = +url.searchParams.get("lat"), lng = +url.searchParams.get("lng"); if (!isFinite(lat) || !isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const r = await islandsData({ lat, lng }, env, codeKey, sha); if (r.error) return Response.json({ error: r.error }, { status: r.status || 500, headers: h });
      return Response.json(r, { headers: h });
    }
    // /landing?wd=Q…: the mapped ferry terminals on an island or island group a day out of a city (islands.js, rule
    // R-37), so the boat to an island day trip is looked for at its piers, not at the middle of the island.
    if (url.pathname === "/landing") {
      const r = await landingData(String(url.searchParams.get("wd") || ""), env, codeKey); if (r.error) return Response.json({ error: r.error }, { status: r.status || 500, headers: h });
      return Response.json(r, { headers: h });
    }
    // /roadway?a=lat,lng&b=lat,lng: the drive to a place a day out, and whether it takes a boat (islands.js, rule R-37).
    if (url.pathname === "/roadway") {
      const pt = v => { const m = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(String(v || "")); return m && Math.abs(+m[1]) <= 90 && Math.abs(+m[2]) <= 180 ? { lat: +m[1], lng: +m[2] } : null; };
      const a = pt(url.searchParams.get("a")), b = pt(url.searchParams.get("b")); if (!a || !b) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const r = await roadWay(a, b, env, codeKey); if (r.error) return Response.json({ error: r.error }, { status: r.status || 500, headers: h });
      return Response.json(r, { headers: h });
    }
    // /sources?city=: every source Kairoute uses for a city, gathered and cross-checked (see sourcesData).
    if (url.pathname === "/sources") {
      const label = String(url.searchParams.get("city") || "").slice(0, 120).trim(); if (!label) return Response.json({ error: "Empty" }, { status: 400, headers: h });
      const sd = await sourcesData(label, env, ctx); if (sd.error) return Response.json({ error: sd.error }, { status: sd.status || 500, headers: h });
      return Response.json(sd, { headers: h });
    }
    // /findplace?city=&q=: a place the traveler booked (a restaurant, their hotel or rental), looked up on OpenStreetMap
    // in that city, with every name the map knows it by (local script, English, Latin letters) and its street address.
    // R-38: a street address is a place too. It is asked as typed, then without the flat or floor part ("/12", "2º Esq",
    // "Apartment 4", "#3"), which the map never has; then Photon (the free map search that forgives typos) when
    // OpenStreetMap's own search finds nothing. Each answer says what it is: the house number the map has, the street,
    // and how long a street is (spanM), so the app can say "the street, not the number" and never guess a door.
    if (url.pathname === "/findplace") {
      const city = String(url.searchParams.get("city") || "").slice(0, 120).replace(/\s*\(.*?\)\s*/g, " ").trim(), q = String(url.searchParams.get("q") || "").slice(0, 160).trim();
      if (!city || q.length < 2) return Response.json({ error: "Empty" }, { status: 400, headers: h });
      const key = (await codeKey("fp", HCODE())) + (await sha(city.toLowerCase() + "|" + q.toLowerCase())), hit = await env.USAGE.get(key); if (hit) return new Response(hit, { headers: { ...h, "content-type": "application/json" } });
      const UA = { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)", "accept-language": "en" };
      const tried = [];
      let lastNom = 0; // OpenStreetMap's search asks for one request a second: every call waits its turn
      const nom = async u => { const w = lastNom + 1100 - Date.now(); if (w > 0) await new Promise(ok => setTimeout(ok, w)); lastNom = Date.now();
        try { const r = await fetch(u, { headers: UA, signal: AbortSignal.timeout(9000) }); tried.push("nominatim " + r.status); return r.ok ? await r.json() : null; } catch (e) { tried.push("nominatim " + e.name); return null; } };
      const GR = { α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th", ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t", υ: "y", φ: "f", χ: "ch", ψ: "ps", ω: "o", ά: "a", έ: "e", ή: "i", ί: "i", ό: "o", ύ: "y", ώ: "o", ϊ: "i", ϋ: "y", ΐ: "i", ΰ: "y" };
      const latin = t => String(t || "").toLowerCase().replace(/ου/g, "ou").replace(/αι/g, "e").replace(/ει|οι/g, "i").replace(/μπ/g, "b").replace(/ντ/g, "d").replace(/[Ͱ-Ͽἀ-῿]/g, c => GR[c] || GR[c.normalize("NFD")[0]] || "");
      const spanM = b => { if (!b || b.length < 4 || b.some(v => !isFinite(v))) return 0; const [s, n, w, e] = b, la = (s + n) / 2 * Math.PI / 180;
        return Math.round(Math.hypot((n - s) * 111320, (e - w) * 111320 * Math.cos(la))); };
      // The city's own box, so a "Platanos" elsewhere in the world never answers.
      const cj = await nom("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=" + encodeURIComponent(city));
      const bb = cj && cj[0] && cj[0].boundingbox ? cj[0].boundingbox.map(Number) : null; // [south, north, west, east]
      const pad = 0.15, vb = bb ? "&bounded=1&viewbox=" + [bb[2] - pad, bb[1] + pad, bb[3] + pad, bb[0] - pad].join(",") : "";
      const generic = q.replace(/\b(taverna|tavern|restaurant|ristorante|trattoria|osteria|cafe|café|bistro|bar|the|mezedopolio|ouzeri|estiatorio)\b/gi, " ").replace(/\s+/g, " ").trim();
      // The flat, floor or door part of an address is dropped; the street and house number stay.
      const UNIT = /\b(?:apt|apartment|apartamento|appartamento|appartement|wohnung|flat|unit|suite|ste|room|piso|planta|andar|etage|étage|stiege|stg|stock|tür|door|top|floor|fl)\b\.?\s*[\w\-º°ª]*/gi;
      const unitless = t => { let segs = String(t).replace(/#\s*\w+/g, " ").replace(UNIT, " ").replace(/(\d+[a-z]?)\s*\/\s*\d+[a-z]?\b/gi, "$1").split(","), num = false;
        segs = segs.map(s => s.replace(/\s+/g, " ").trim()).filter(s => { if (!s) return false; const unitOnly = /^(\d{1,3}\s*[º°ª]?\s*[a-z]{0,4}\.?|[a-z]{1,4}\.?\s*\d{1,3}[a-z]?|[º°ª]?\s*[a-z]{1,4}\.?)$/i.test(s) && !/^\d{4,}/.test(s);
          if (num && unitOnly) return false; if (/\d/.test(s)) num = true; return true; });
        return segs.join(", ").trim(); };
      const terms = [...new Set([q, unitless(q), generic].filter(t => t && t.length > 1))];
      const wantsDoor = /\d/.test(unitless(q)), enough = () => wantsDoor ? out.some(p => p.house) : out.length > 0;
      const out = [], seen = new Set(), add = p => { if (seen.has(p.osm)) return; seen.add(p.osm); out.push(p); };
      for (const term of terms) {
        const j = await nom("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&namedetails=1&addressdetails=1" + vb + "&q=" + encodeURIComponent(term));
        (j || []).forEach(f => { const nd = f.namedetails || {}, ad = f.address || {};
          const names = [...new Set([nd.name, nd["name:en"], nd["name:latin"], nd.int_name, nd.alt_name, nd.old_name, f.name].filter(Boolean))];
          const road = ad.road || ad.pedestrian || ad.footway || ad.square || "";
          add({ name: nd["name:en"] || nd.name || f.name || "", names: names.concat(names.map(latin).filter(x => /[a-z]/.test(x))), lat: +f.lat, lng: +f.lon, kind: f.type || "", cat: f.category || "", osm: f.osm_type + f.osm_id,
            road, house: ad.house_number || "", spanM: spanM((f.boundingbox || []).map(Number)), src: "osm",
            addr: [road && (road + (ad.house_number ? " " + ad.house_number : "")), ad.suburb || ad.neighbourhood || ad.quarter].filter(Boolean).join(", ") }); });
        if (enough()) break;
      }
      // Nothing from OpenStreetMap's own search (a typo, an unusual spelling), or a number typed and no house with a
      // number found (Nov 27 live: "Mariahilfer Straße 47/12" answered only by the district boundaries named after the
      // street): Photon, inside the same city box.
      if (!enough()) for (const term of [...new Set([unitless(q), q])]) {
        try { const box = bb ? "&bbox=" + [bb[2] - pad, bb[0] - pad, bb[3] + pad, bb[1] + pad].join(",") : "";
          const r = await fetch("https://photon.komoot.io/api/?limit=6&lang=en" + box + "&q=" + encodeURIComponent(term), { headers: UA, signal: AbortSignal.timeout(8000) }); tried.push("photon " + r.status);
          if (r.ok) ((await r.json()).features || []).forEach(f => { const p = f.properties || {}, c = (f.geometry || {}).coordinates || [], ex = p.extent; if (!isFinite(c[1])) return;
            const road = p.street || (p.osm_key === "highway" ? p.name : "") || "";
            add({ name: p.osm_key === "highway" ? "" : p.name || "", names: [p.name].filter(Boolean), lat: +c[1], lng: +c[0], kind: p.osm_value || p.type || "", cat: p.osm_key || "", osm: (p.osm_type || "") + (p.osm_id || ""),
              road, house: p.housenumber || "", spanM: ex ? spanM([ex[3], ex[1], ex[0], ex[2]]) : 0, src: "photon",
              addr: [road && (road + (p.housenumber ? " " + p.housenumber : "")), p.district || p.locality].filter(Boolean).join(", ") }); });
        } catch (e) { tried.push("photon " + e.name); }
        if (enough()) break;
      }
      // Houses at a number first, then named places, then streets, then boundaries and districts: eight boundaries named
      // after the street must never push the house found by the second search off the list (Nov 28 live check).
      const rank = p => p.house ? 0 : p.cat === "boundary" || /^(administrative|suburb|neighbourhood|quarter|city_block)$/.test(p.kind) ? 3 : p.cat === "highway" ? 2 : 1;
      const body = JSON.stringify({ places: out.map((p, i) => [rank(p), i, p]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]).slice(0, 8), box: bb, tried });
      if (out.length) ctx.waitUntil(env.USAGE.put(key, body, { expirationTtl: 30 * 86400 }));
      return new Response(body, { headers: { ...h, "content-type": "application/json" } });
    }
    // /sync (POST): the same trips on every device. A short sync code is the only key: "new" makes one from the
    // device's trips, "rev" says whether anything changed (cheap), "get" fetches, "put" saves when nothing newer
    // came in since (otherwise it answers 409 with the newer copy, so the device can merge and try again).
    if (url.pathname === "/sync" && req.method === "POST") {
      if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      const len = +(req.headers.get("content-length") || 0); if (len > 15e6) return Response.json({ error: "Too big" }, { status: 413, headers: h });
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const ip = req.headers.get("cf-connecting-ip") || "x", ALPHA = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
      const code = String(b.code || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
      const ttl = { expirationTtl: 400 * 86400 };
      const limit = async (k, max) => { const n = +(await env.USAGE.get(k)) || 0; if (n >= max) return false; ctx.waitUntil(env.USAGE.put(k, String(n + 1), { expirationTtl: 2 * 86400 })); return true; };
      if (b.op === "new") {
        if (!b.data || typeof b.data !== "object") return Response.json({ error: "Bad request" }, { status: 400, headers: h });
        if (!(await limit("syn:" + ip + ":" + today(), 20))) return Response.json({ error: "Too many" }, { status: 429, headers: h });
        let c = ""; for (let t = 0; t < 5; t++) { c = Array.from(crypto.getRandomValues(new Uint8Array(8)), x => ALPHA[x % ALPHA.length]).join(""); if (!(await env.USAGE.get("sm:" + c))) break; }
        const meta = { rev: 1, at: Date.now() };
        await env.USAGE.put("sd:" + c, JSON.stringify(b.data), ttl); await env.USAGE.put("sm:" + c, JSON.stringify(meta), ttl);
        return Response.json({ code: c, rev: 1, at: meta.at }, { headers: h });
      }
      if (!/^[A-Z0-9]{8}$/.test(code)) return Response.json({ error: "Bad code" }, { status: 400, headers: h });
      // Guessing codes: after 40 wrong codes in a day, a device is refused until tomorrow.
      if ((+(await env.USAGE.get("sym:" + ip + ":" + today())) || 0) >= 40) return Response.json({ error: "Too many" }, { status: 429, headers: h });
      const meta = await env.USAGE.get("sm:" + code, "json");
      if (!meta) { await limit("sym:" + ip + ":" + today(), 40); return Response.json({ error: "Unknown code" }, { status: 404, headers: h }); }
      if (b.op === "rev") return Response.json(meta, { headers: h });
      if (b.op === "get") { const data = await env.USAGE.get("sd:" + code, "json"); return Response.json({ rev: meta.rev, at: meta.at, data }, { headers: h }); }
      if (b.op === "put") {
        if (!b.data || typeof b.data !== "object") return Response.json({ error: "Bad request" }, { status: 400, headers: h });
        if (+b.base !== meta.rev) { const data = await env.USAGE.get("sd:" + code, "json"); return Response.json({ rev: meta.rev, at: meta.at, data }, { status: 409, headers: h }); }
        if (!(await limit("syw:" + code + ":" + today(), 800))) return Response.json({ error: "Too many" }, { status: 429, headers: h });
        const nm = { rev: meta.rev + 1, at: Date.now() };
        await env.USAGE.put("sd:" + code, JSON.stringify(b.data), ttl); await env.USAGE.put("sm:" + code, JSON.stringify(nm), ttl);
        return Response.json(nm, { headers: h });
      }
      return Response.json({ error: "Bad request" }, { status: 400, headers: h });
    }
    // /weather?lat=&lng=: the Open-Meteo forecast (free, no key) for 16 days, read into what the planner needs:
    // per day the high and low, the chance of rain, rain total and weather code, and per hour (7:00 to 21:00)
    // temperature, chance of rain and rain amount. Kept 3 hours per 0.1 degree, so a city is fetched once for everyone.
    if (url.pathname === "/weather") {
      // Another website's page never gets free work from the helper (Nov 21 review).
      if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      const la = +(+url.searchParams.get("lat")).toFixed(1), ln = +(+url.searchParams.get("lng")).toFixed(1);
      if (!isFinite(la) || !isFinite(ln) || Math.abs(la) > 90 || Math.abs(ln) > 180) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const key = (await codeKey("wx", HCODE())) + la + "," + ln, hit = await env.USAGE.get(key); if (hit) return new Response(hit, { headers: { ...h, "content-type": "application/json" } });
      try {
        const q = `https://api.open-meteo.com/v1/forecast?latitude=${la}&longitude=${ln}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,weather_code&hourly=temperature_2m,precipitation_probability,precipitation&timezone=auto&forecast_days=16`;
        const r = await fetch(q, { signal: AbortSignal.timeout(15000) }); if (!r.ok) return Response.json({ error: "forecast busy" }, { status: 502, headers: h });
        const j = await r.json(), D = j.daily || {}, H = j.hourly || {}, days = {};
        (D.time || []).forEach((t, i) => { days[t] = { tmax: D.temperature_2m_max[i], tmin: D.temperature_2m_min[i], prob: D.precipitation_probability_max ? D.precipitation_probability_max[i] : null, mm: D.precipitation_sum[i], code: D.weather_code[i], hours: [] }; });
        (H.time || []).forEach((t, i) => { const dd = days[t.slice(0, 10)], hr = +t.slice(11, 13); if (dd && hr >= 7 && hr <= 21) dd.hours.push([hr, H.temperature_2m[i], H.precipitation_probability ? H.precipitation_probability[i] : null, H.precipitation[i]]); });
        const out = JSON.stringify({ tz: j.timezone || "", days, src: "Open-Meteo" });
        ctx.waitUntil(env.USAGE.put(key, out, { expirationTtl: 3 * 3600 }));
        return new Response(out, { headers: { ...h, "content-type": "application/json" } });
      } catch (e) { return Response.json({ error: "forecast busy" }, { status: 502, headers: h }); }
    }
    if (url.pathname === "/ratings") {
      const city = String(url.searchParams.get("city") || "");
      if (!/^[a-z0-9 ,'-]{1,80}$/.test(city)) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const [raw, bz] = await Promise.all([env.USAGE.get("rt1:" + city), env.USAGE.get("bz1:" + city)]), out = {};
      for (const [k, v] of Object.entries(JSON.parse(raw || "{}"))) if (v.n) out[k] = { avg: +(v.s / v.n).toFixed(2), n: v.n };
      // busy: { place: { hour: [sum of 1 quiet / 2 busy / 3 packed, reports] } }, from travelers who were there.
      return Response.json({ ratings: out, busy: JSON.parse(bz || "{}") }, { headers: { ...h, "cache-control": "public, max-age=120" } });
    }
    if (url.pathname === "/rate" && req.method === "POST") {
      let b; try { b = await req.json(); } catch (e) { b = {}; }
      const city = String(b.city || ""), place = String(b.place || ""), stars = Math.round(+b.stars), dev = String(b.dev || ""), busy = Math.round(+b.busy), hour = Math.round(+b.hour);
      const hasBusy = busy >= 1 && busy <= 3 && hour >= 0 && hour <= 23;
      if (!/^[a-z0-9 ,'-]{1,80}$/.test(city) || !/^[a-z0-9 ,'&.-]{1,80}$/.test(place) || !((stars >= 1 && stars <= 5) || hasBusy) || !/^[a-f0-9]{16,40}$/.test(dev)) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const ip = req.headers.get("cf-connecting-ip") || "x", ik = "ri:" + ip + ":" + today(), used = +(await env.USAGE.get(ik)) || 0;
      if (used >= 60) return Response.json({ error: "Thanks! That's the limit for today." }, { status: 429, headers: h });
      // "How busy was it?": one report per traveler, place and day, counted for the hour they were there.
      if (hasBusy && !(stars >= 1 && stars <= 5)) {
        const bk = "bd:" + dev + ":" + city + ":" + place + ":" + today(); if (await env.USAGE.get(bk)) return Response.json({ ok: true, dup: true }, { headers: h });
        const ck = "bz1:" + city, all = JSON.parse((await env.USAGE.get(ck)) || "{}"), v = all[place] || (all[place] = {}), c = v[hour] || [0, 0];
        v[hour] = [c[0] + busy, c[1] + 1];
        await Promise.all([env.USAGE.put(ck, JSON.stringify(all)), env.USAGE.put(bk, "1", { expirationTtl: 2 * 86400 }), env.USAGE.put(ik, String(used + 1), { expirationTtl: 2 * 86400 })]);
        return Response.json({ ok: true, busy: v }, { headers: h });
      }
      const dk = "rd:" + dev + ":" + city + ":" + place, before = +(await env.USAGE.get(dk)) || 0;
      const ck = "rt1:" + city, all = JSON.parse((await env.USAGE.get(ck)) || "{}"), v = all[place] || { s: 0, n: 0 };
      if (before) v.s += stars - before; else { v.s += stars; v.n += 1; }
      all[place] = v;
      await Promise.all([env.USAGE.put(ck, JSON.stringify(all)), env.USAGE.put(dk, String(stars), { expirationTtl: 400 * 86400 }), env.USAGE.put(ik, String(used + 1), { expirationTtl: 2 * 86400 })]);
      return Response.json({ ok: true, avg: +(v.s / v.n).toFixed(2), n: v.n }, { headers: h });
    }
    // /voyage?city=: the city's Wikivoyage page (written by travelers): its listings (see, do, eat, drink)
    // with descriptions, hours, prices and locations, and the practical sections.
    if (url.pathname === "/voyage") {
      const city = String(url.searchParams.get("city") || "").slice(0, 120); if (!city) return Response.json({ error: "Empty" }, { status: 400, headers: h });
      const cityQ = city.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim() || city;
      const key = (await codeKey("wv", HCODE())) + (await sha(city.toLowerCase()));
      const hit = await env.USAGE.get(key); if (hit) return new Response(hit, { headers: { ...h, "content-type": "application/json" } });
      const UA = { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)" };
      let wt = "", title = "";
      for (const t of [cityQ, cityQ.split(",")[0].trim()]) {
        try { const r = await fetch("https://en.wikivoyage.org/w/api.php?action=parse&prop=wikitext&format=json&formatversion=2&redirects=1&page=" + encodeURIComponent(t), { headers: UA }); if (r.ok) { const j = await r.json(); if (j.parse && j.parse.wikitext) { wt = j.parse.wikitext; title = j.parse.title; break; } } } catch (e) {}
      }
      const clean = t => String(t || "").replace(/\{\{[^{}]*\}\}/g, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[https?:\/\/\S+\s([^\]]*)\]/g, "$1").replace(/'{2,}/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
      const listings = [];
      const re = /\{\{\s*(see|do|eat|drink|buy|listing|sleep)\s*\|/gi; let m;
      while ((m = re.exec(wt))) {
        let i = m.index + 2, depth = 1, j = i; while (j < wt.length && depth) { if (wt.startsWith("{{", j)) { depth++; j += 2; } else if (wt.startsWith("}}", j)) { depth--; j += 2; } else j++; }
        const body = wt.slice(i, j - 2); const f = {}; let d2 = 0, cur = "", parts = [];
        for (let k = 0; k < body.length; k++) { const c = body[k]; if (body.startsWith("{{", k) || body.startsWith("[[", k)) d2++; if (body.startsWith("}}", k) || body.startsWith("]]", k)) d2--; if (c === "|" && d2 <= 0) { parts.push(cur); cur = ""; } else cur += c; }
        parts.push(cur); parts.slice(1).forEach(x => { const e = x.indexOf("="); if (e > 0) f[x.slice(0, e).trim().toLowerCase()] = x.slice(e + 1).trim(); });
        const type = m[1].toLowerCase() === "listing" ? (f.type || "listing") : m[1].toLowerCase();
        if (f.name) listings.push({ type, name: clean(f.name), content: clean(f.content || f.description || "").slice(0, 700), hours: clean(f.hours), price: clean(f.price), url: f.url || "", lat: parseFloat(f.lat), lng: parseFloat(f.long || f.lng), wikipedia: clean(f.wikipedia), wikidata: f.wikidata || "" });
        re.lastIndex = j;
      }
      const section = name => { const mm = wt.match(new RegExp("==\\s*" + name + "\\s*==([\\s\\S]*?)(\\n==[^=]|$)", "i")); return mm ? clean(mm[1].replace(/\{\{\s*(see|do|eat|drink|buy|listing|sleep)[\s\S]*?\}\}/gi, "")).slice(0, 1500) : ""; };
      const out = JSON.stringify({ title, listings: listings.slice(0, 300), getAround: section("Get around"), staySafe: section("Stay safe"), understand: section("Understand").slice(0, 1200) });
      ctx.waitUntil(env.USAGE.put(key, out, { expirationTtl: 30 * 86400 }));
      return new Response(out, { headers: { ...h, "content-type": "application/json" } });
    }
    // /osm: opening hours, fees, wheelchair access and websites for map places, by their map ids.
    // /route: real street routes for the day map (walking on foot paths, rides on roads). Each leg is computed
    // once and kept for 90 days, so every traveler on the same streets shares it. Sources: the OpenStreetMap
    // routers run by FOSSGIS (OSRM first, Valhalla if OSRM is busy). Both are free and need no key.
    if (url.pathname === "/route" && req.method === "POST") {
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const ok = v => Array.isArray(v) && v.length === 2 && v.every(n => typeof n === "number" && isFinite(n)) && Math.abs(v[0]) <= 180 && Math.abs(v[1]) <= 90;
      const legs = (Array.isArray(b.legs) ? b.legs : []).slice(0, 40).map(l => l && ok(l.a) && ok(l.b) ? { m: l.m === "car" ? "car" : "foot", a: l.a, b: l.b } : null);
      // The free routers turn away bursts, so ask for at most 3 legs at a time (saved legs come straight from storage).
      const out = new Array(legs.length).fill(null); let next = 0;
      await Promise.all([0, 1, 2].map(async () => { while (next < legs.length) { const i = next++; if (legs[i]) out[i] = await routeLeg(legs[i], env, ctx).catch(() => null); } }));
      return Response.json({ routes: out }, { headers: h });
    }
    // /transit (POST {pairs:[{a:[lat,lng], b:[lat,lng]}]}): the mapped train, metro, tram, bus and ferry lines
    // between each pair of points, with stops, the real path and a cautious time (see transit.js). Each pair is
    // looked up once and kept (see keep below), so every traveler on the same trip shares it. Keys are tr6: (tr5 answers had no train whose stations are a taxi away, Athens to Corinth); tr5 before that (tr4 answers had frequencies measured across searches hours apart, and could leave out the airport bus); before that tr4: since ferries come from their own
    // long-kept lookup at each end (answers from before that are not reused).
    // /ferries?lat=&lng=: what the helper keeps about ferries near a point (for the live checks): kept or still
    // waiting for the schedule, and the ferry courses' names.
    if (url.pathname === "/ferries") {
      const p = { lat: +url.searchParams.get("lat"), lng: +url.searchParams.get("lng") }; if (!isFinite(p.lat) || !isFinite(p.lng)) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const k = ferryKey(p), kept = await env.USAGE.get("fp1:" + k, "json"), listed = !!(await env.USAGE.get("fq:" + k));
      return Response.json({ key: k, kept: !!kept, listed, schedule: await env.USAGE.get("fqrun", "json"), courses: kept ? [...new Set(kept.ways.map(w => w.tags.name || w.tags.ref || "").filter(Boolean))] : [], routes: kept ? kept.rels.length : 0 }, { headers: h });
    }
    // /departures?a=lat,lng&b=lat,lng&date=YYYY-MM-DD&mode=train|ferry: every train (or ferry) between two stations
    // that day, from the published timetables (departures.js), for the "Book train" card. Kept 3 days per route and
    // date (a busy or empty answer 6 hours), shared by every traveler.
    if (url.pathname === "/departures") {
      const pt = v => { const n = String(v || "").split(",").map(Number); return n.length === 2 && n.every(isFinite) && Math.abs(n[0]) <= 90 && Math.abs(n[1]) <= 180 ? { lat: n[0], lng: n[1] } : null; };
      const a = pt(url.searchParams.get("a")), b = pt(url.searchParams.get("b")), date = url.searchParams.get("date") || "", mode = url.searchParams.get("mode") === "ferry" ? "ferry" : "train";
      if (!a || !b || (date && !/^\d{4}-\d{2}-\d{2}$/.test(date))) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const key = (await codeKey("dp", HCODE())) + mode + ":" + [a.lat, a.lng, b.lat, b.lng].map(n => n.toFixed(3)).join(",") + ":" + date;
      const hit = await env.USAGE.get(key, "json"); if (hit) return Response.json(hit, { headers: h });
      try { const r = await departures(a, b, date, mode); ctx.waitUntil(env.USAGE.put(key, JSON.stringify(r), { expirationTtl: r.deps.length ? 3 * 86400 : 6 * 3600 }).catch(() => {})); return Response.json(r, { headers: h }); }
      catch (e) { return Response.json({ error: "busy" }, { status: 503, headers: h }); }
    }
    // /bookcheck?from=<town slug>&to=<town slug>: does Trainline have a page for this route? "ok" (it opens),
    // "missing" (no such page: the card then opens a site that covers every route) or "unknown" (couldn't tell).
    // Kept 30 days per route.
    if (url.pathname === "/bookcheck") {
      const sl = v => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v || "") && v.length <= 60 ? v : null, f = sl(url.searchParams.get("from")), t = sl(url.searchParams.get("to"));
      if (!f || !t) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const key = (await codeKey("bk", HCODE())) + f + ":" + t, hit = await env.USAGE.get(key); if (hit) return Response.json({ trainline: hit }, { headers: h });
      let st = "unknown";
      try { const r = await fetch(`https://www.thetrainline.com/en/train-times/${f}-to-${t}`, { headers: { "user-agent": "Mozilla/5.0 (compatible; Kairoute/1.0; travel guide)", accept: "text/html", "accept-language": "en" }, redirect: "follow", signal: AbortSignal.timeout(12000) });
        st = r.status === 200 ? "ok" : r.status === 404 || r.status === 410 ? "missing" : "unknown"; } catch (e) {}
      if (st !== "unknown") ctx.waitUntil(env.USAGE.put(key, st, { expirationTtl: 30 * 86400 }).catch(() => {}));
      return Response.json({ trainline: st }, { headers: h });
    }
    if (url.pathname === "/transit" && req.method === "POST") {
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const ok = v => Array.isArray(v) && v.length === 2 && v.every(n => typeof n === "number" && isFinite(n)) && Math.abs(v[0]) <= 90 && Math.abs(v[1]) <= 180;
      // Pairs are looked up side by side, so a page asking for several still gets its answer in well under a minute.
      const pairs = (Array.isArray(b.pairs) ? b.pairs : []).slice(0, 12);
      // At most 8 pairs a request are looked up afresh (each is five timetable searches and the map): the rest answer
      // "busy" and the page asks again shortly, so one request stays within the helper's limit on outside calls.
      let fresh = 0;
      const out = await Promise.all(pairs.map(async pr => {
        if (!pr || !ok(pr.a) || !ok(pr.b)) return { error: "bad" };
        const dow = Number.isInteger(pr.dow) && pr.dow >= 0 && pr.dow <= 6 ? pr.dow : 3, kind = dow === 0 ? "su" : dow === 6 ? "sa" : "wk";
        // The trip's date (when the page gives it) picks the timetable; answers are kept per month, since a summer
        // ferry runs in July and not in November.
        const date = typeof pr.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(pr.date) ? pr.date : null;
        const key = (await codeKey("tr", HCODE())) + kind + ":" + [...pr.a, ...pr.b].map(n => n.toFixed(3)).join(",") + (date ? ":m" + +date.slice(5, 7) : "");
        // A full answer is kept 14 days (timetables change); one where a source was busy only 1 day. When the map answered
        // after the reply went out, its full answer replaces the partial one. A partial answer met again after 2 minutes
        // is looked up afresh in the background (once per 2 minutes), so a busy map server never hides a ferry for a day.
        const keep = x => env.USAGE.put(key, JSON.stringify({ opts: x.opts, partial: !!x.partial, ttMissed: x.ttMissed == null ? null : x.ttMissed, t: Date.now() }), { expirationTtl: (x.partial ? 1 : x.opts.length ? 14 : 7) * 86400 });
        // A fresh look replaces a kept partial answer when it knows more of the day: more hours of the timetable answered,
        // or more departures (Nov 21: an answer kept with 3 of 15 hours was never replaced, as both looked "partial").
        const deps = x => Math.max(0, ...((x && x.opts) || []).map(o => (o.kindDeps || o.deps || []).length));
        const better = (r, was) => !r.partial || r.opts.length > (was.opts || []).length || deps(r) > deps(was) || (r.ttMissed != null && (was.ttMissed == null || r.ttMissed < was.ttMissed));
        const store = { get: k => env.USAGE.get(k, "json"), put: (k, v, ttl) => env.USAGE.put(k, JSON.stringify(v), { expirationTtl: ttl }) };
        const look = () => allOptions({ lat: pr.a[0], lng: pr.a[1] }, { lat: pr.b[0], lng: pr.b[1] }, dow, 12000, store, date);
        // A saved answer with no ferry gets the ferries kept for both ends (filled in later by the schedule when the
        // map servers were busy), so a ferry shows up as soon as it is known, without waiting for the answer to expire.
        const withFerries = async x => { if ((x.opts || []).some(o => o.mode === "ferry")) return x;
          const kf = await keptFerries({ lat: pr.a[0], lng: pr.a[1] }, { lat: pr.b[0], lng: pr.b[1] }, store).catch(() => null);
          // An end whose ferries aren't known yet (waiting for the schedule) makes the answer partial, so the page asks
          // again in 10 minutes instead of keeping a ferry-less answer for good.
          if (kf === null) return { opts: x.opts, partial: true };
          return kf.length ? { opts: topRides((x.opts || []).concat(kf), 6), partial: x.partial } : x; };
        const hit = await env.USAGE.get(key, "json");
        // fresh: the page re-checks a ride the day before and the morning of the day it is taken (timetables change).
        // A kept answer over 6 hours old is looked up again now (one live look per ride per 6 hours, shared by every
        // traveler); a busy source keeps the kept answer.
        if (hit && pr.fresh && Date.now() - (hit.t || 0) > 6 * 3600e3 && fresh < 8 && !(await env.USAGE.get("lf:" + key))) { fresh++;
          await env.USAGE.put("lf:" + key, "1", { expirationTtl: 6 * 3600 }).catch(() => {});
          try { const r = await look(); if (!r.partial && r.opts.length) { ctx.waitUntil(keep(r).catch(() => {})); return withFerries({ opts: r.opts, partial: false }); } } catch (e) {}
        }
        if (hit) {
          // Every 2 minutes, not 10 (Nov 22 live probe: a way back to the ship known only until 9:53 am stayed a taxi
          // while the page waited; the page now asks again after 2 minutes, so the fresh look must be there by then).
          if (hit.partial && Date.now() - (hit.t || 0) > 120000 && !(await env.USAGE.get("lk:" + key))) {
            ctx.waitUntil(env.USAGE.put("lk:" + key, "1", { expirationTtl: 120 }).then(look).then(r => better(r, hit) ? keep(r).then(() => r.late ? r.late.then(f => f && keep(f)) : null) : (r.late ? r.late.then(f => f && keep(f)) : null)).catch(() => {}));
          }
          return withFerries({ opts: hit.opts, partial: !!hit.partial });
        }
        if (++fresh > 8) return { opts: [], partial: true };
        try { const r = await look(), res = await withFerries({ opts: r.opts, partial: !!r.partial });
          ctx.waitUntil(keep(r).then(() => r.late ? r.late.then(f => f && keep(f)) : null).catch(() => {}));
          return res;
        } catch (e) { return { error: "map busy" }; }
      }));
      return Response.json({ results: out }, { headers: h });
    }
    // /nearsights?lat=&lng=&r=: the named sights OpenStreetMap knows within r metres of a point (monuments, churches,
    // artworks, viewpoints, museums, historic buildings, fountains). These are the real points a guide stops at
    // when walking someone through a square, an old town or a castle; nothing here is invented.
    if (url.pathname === "/nearsights") {
      // Another website's page never gets free work from the helper (Nov 21 review).
      if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      const la = +(+url.searchParams.get("lat")).toFixed(4), ln = +(+url.searchParams.get("lng")).toFixed(4), r = Math.min(600, Math.max(60, +url.searchParams.get("r") || 250));
      if (!isFinite(la) || !isFinite(ln)) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const key = (await codeKey("ns", HCODE())) + r + ":" + la + "," + ln, hit = await env.USAGE.get(key); if (hit) return new Response(hit, { headers: { ...h, "content-type": "application/json" } });
      const A = `(around:${r},${la},${ln})`;
      const q = `[out:json][timeout:15];(node["tourism"~"^(attraction|artwork|viewpoint|museum|gallery)$"]["name"]${A};way["tourism"~"^(attraction|museum|gallery)$"]["name"]${A};node["historic"]["name"]${A};way["historic"]["name"]${A};node["amenity"~"^(place_of_worship|fountain|clock|theatre)$"]["name"]${A};way["amenity"~"^(place_of_worship|theatre)$"]["name"]${A};);out center tags 150;`; // node and way only: light enough for the map servers' busy limits
      const UA = { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)" };
      let data = null;
      const why = [];
      for (const ep of ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"]) {
        try { const rr = await fetch(ep, { method: "POST", signal: AbortSignal.timeout(16000), body: "data=" + encodeURIComponent(q), headers: { "content-type": "application/x-www-form-urlencoded", accept: "application/json", ...UA } }); if (rr.ok) { const d = await rr.json(); if ((d.elements || []).length || !d.remark) { data = d; if ((d.elements || []).length) break; } else why.push(ep.split("/")[2] + ": empty, " + String(d.remark).slice(0, 60)); } else why.push(ep.split("/")[2] + ": " + rr.status); } catch (e) { why.push(ep.split("/")[2] + ": " + String(e && e.name || e).slice(0, 40)); } // a timed-out answer comes back empty with a remark: try the next server
      }
      if (!data) { const old = await env.USAGE.get("ns1:" + r + ":" + la + "," + ln); if (old) return new Response(old, { headers: { ...h, "content-type": "application/json" } });
        return Response.json({ error: "map busy", why }, { status: 502, headers: h }); }
      const seen = new Set(), sights = [];
      for (const e of data.elements || []) { const t = e.tags || {}, lat = e.lat ?? (e.center && e.center.lat), lng = e.lon ?? (e.center && e.center.lon); const name = t["name:en"] || t.name;
        if (!name || !isFinite(lat) || seen.has(name.toLowerCase())) continue; seen.add(name.toLowerCase());
        if (/^(memorial|boundary_stone|milestone|wayside_cross|wayside_shrine|tomb|grave)$/.test(t.historic || "") && !t.wikidata && !t.wikipedia) continue;
        sights.push({ name, local: t.name && t.name !== name ? t.name : undefined, lat: +(+lat).toFixed(5), lng: +(+lng).toFixed(5), kind: t.tourism || t.historic || t.amenity || t.man_made || "", wd: t.wikidata || undefined, wiki: !!(t.wikipedia || t.wikidata), desc: (t.description || t.inscription || "").slice(0, 200) || undefined }); }
      const out = JSON.stringify({ sights: sights.slice(0, 60) });
      if (sights.length) ctx.waitUntil(env.USAGE.put(key, out, { expirationTtl: 60 * 86400 })); // an empty answer isn't kept, so a busy map server never leaves a stop without points
      return new Response(out, { headers: { ...h, "content-type": "application/json" } });
    }
    // /facts (POST {ids:[Wikidata ids], lang}): what each place is (Wikidata's one-line description and type) and the
    // opening of its Wikipedia article, so the walk-through guide tells real facts about each point instead of guessing.
    if (url.pathname === "/facts" && req.method === "POST") {
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const ids = [...new Set((Array.isArray(b.ids) ? b.ids : []).map(String).filter(x => /^Q\d+$/.test(x)))].slice(0, 20);
      const UA = { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)" }, facts = {}, todo = [];
      for (const id of ids) { const hit = await env.USAGE.get((await codeKey("fx", HCODE())) + id, "json"); if (hit) facts[id] = hit; else todo.push(id); }
      if (todo.length) try {
        const w = await (await fetch("https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=sitelinks|descriptions|claims&languages=en&sitefilter=enwiki&ids=" + todo.join("|"), { headers: UA, signal: AbortSignal.timeout(10000) })).json();
        const titles = {};
        for (const id of todo) { const e = (w.entities || {})[id]; if (!e || e.missing !== undefined) continue;
          const types = ((e.claims || {}).P31 || []).map(c => c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value && c.mainsnak.datavalue.value.id).filter(Boolean).slice(0, 6);
          // What it's part of (P361) and where it stands (P276): the Sistine Chapel in the Vatican Museums, a clock in its cathedral.
          const ref = p => ((e.claims || {})[p] || []).map(c => c.mainsnak && c.mainsnak.datavalue && c.mainsnak.datavalue.value && c.mainsnak.datavalue.value.id).filter(Boolean).slice(0, 6);
          facts[id] = { what: ((e.descriptions || {}).en || {}).value || "", types, text: "", partOf: ref("P361"), at: ref("P276") };
          const sl = e.sitelinks || {}; if (sl.enwiki) titles[sl.enwiki.title] = id; }
        const tl = Object.keys(titles);
        if (tl.length) { const x = await (await fetch("https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro=1&explaintext=1&exchars=700&exlimit=20&redirects=1&titles=" + encodeURIComponent(tl.join("|")), { headers: UA, signal: AbortSignal.timeout(10000) })).json();
          const back = {}; for (const r of ((x.query || {}).normalized || []).concat((x.query || {}).redirects || [])) back[r.to] = back[r.from] || r.from;
          for (const pg of Object.values((x.query || {}).pages || {})) { const id = titles[pg.title] || titles[back[pg.title]]; if (id && facts[id]) facts[id].text = (pg.extract || "").replace(/\s+/g, " ").trim(); } }
        for (const id of todo) if (facts[id]) ctx.waitUntil(env.USAGE.put((await codeKey("fx", HCODE())) + id, JSON.stringify(facts[id]), { expirationTtl: 90 * 86400 }));
      } catch (e) {}
      return Response.json({ facts }, { headers: h });
    }
    if (url.pathname === "/osm" && req.method === "POST") {
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const ids = (Array.isArray(b.ids) ? b.ids : []).map(String).filter(x => /^[NWR]\d+$/.test(x)).slice(0, 50);
      if (!ids.length) return Response.json({ places: {} }, { headers: h });
      try {
        const r = await fetch("https://nominatim.openstreetmap.org/lookup?format=jsonv2&extratags=1&osm_ids=" + ids.join(","), { headers: { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)" } });
        if (!r.ok) return Response.json({ error: "map busy" }, { status: 502, headers: h });
        const j = await r.json(), places = {};
        for (const p of j) { const t = p.extratags || {}; places[p.osm_type[0].toUpperCase() + p.osm_id] = { hours: t.opening_hours || "", fee: t.fee || t.charge || "", wheelchair: t.wheelchair || "", web: t.website || t["contact:website"] || t.url || "", wikidata: t.wikidata || "" }; }
        return Response.json({ places }, { headers: h });
      } catch (e) { return Response.json({ error: "map busy" }, { status: 502, headers: h }); }
    }
    if (url.pathname === "/verify" && req.method === "POST") {
      if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const city = String(b.city || "").slice(0, 120), items = (Array.isArray(b.items) ? b.items : []).slice(0, 40);
      const out = [];
      for (const it of items) {
        const name = String(it.name || "").slice(0, 160); if (!name) { out.push(null); continue; }
        const k = (await codeKey("nv", HCODE())) + (await sha(name + "|" + city));
        let res = await env.USAGE.get(k, "json");
        if (!res) {
          const tries = [name + ", " + city, name.replace(/\s*\(.*?\)\s*/g, " ").trim() + ", " + city];
          for (const t of tries) {
            try {
              const rr = await fetch("https://nominatim.openstreetmap.org/search?format=jsonv2&limit=3&q=" + encodeURIComponent(t), { headers: { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)", "accept-language": "en" } });
              if (rr.ok) { const j = await rr.json(); res = { found: j.map(x => ({ lat: +x.lat, lng: +x.lon, name: x.name || x.display_name, type: x.type, cls: x.category || x.class })) }; if (j.length) break; }
            } catch (e) {}
            await new Promise(r => setTimeout(r, 1100)); // the map service asks for at most one search a second
          }
          if (res) ctx.waitUntil(env.USAGE.put(k, JSON.stringify(res), { expirationTtl: 90 * 86400 }));
        }
        out.push(res);
      }
      return Response.json({ results: out }, { headers: h });
    }
    // Shared guide store: a finished city guide is kept so the same city is never written twice.
    if (url.pathname === "/guide") {
      if (req.method === "GET") {
        const k = String(url.searchParams.get("k") || "").slice(0, 400);
        const g = k ? await env.USAGE.get("g:" + k) : null;
        return g ? new Response(g, { headers: { ...h, "content-type": "application/json", "cache-control": "no-store" } }) : Response.json({ none: true }, { status: 404, headers: h });
      }
      if (req.method === "POST") {
        if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
        const raw = await req.text();
        if (raw.length > 1500000) return Response.json({ error: "Too big" }, { status: 413, headers: h });
        let b; try { b = JSON.parse(raw); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
        const k = String(b.k || "").slice(0, 400), g = b.guide;
        if (!k || !g || !Array.isArray(g.sites) || g.sites.length < 8) return Response.json({ error: "Incomplete guide" }, { status: 400, headers: h });
        // Safeguard: only guides whose every place was confirmed on the map or Wikipedia can be shared.
        const unchecked = [...g.sites, ...(g.farther || [])].filter(x => !x || x.onMap !== true).map(x => x && x.name);
        if (!g.grounded || !g.startsOk || unchecked.length || (g.restaurants || []).some(r => !r || r.onMap !== true)) return Response.json({ error: "Unchecked places", unchecked: unchecked.slice(0, 10) }, { status: 422, headers: h });
        await env.USAGE.put("g:" + k, JSON.stringify(g), { expirationTtl: 180 * 86400 });
        return Response.json({ ok: true }, { headers: h });
      }
    }
    // Turns a written stop story into a spoken guide's script: short lines, natural pauses, the odd
    // question or "look up", same facts. Made once per story and kept. Costs only a few neurons.
    if (url.pathname === "/script" && req.method === "POST") {
      if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const text = String(b.text || "").slice(0, 2400).trim(); if (!text) return Response.json({ error: "Empty" }, { status: 400, headers: h });
      const key = "s3:" + (await sha(text)), hit = await env.USAGE.get(key);
      if (hit) return new Response(hit, { headers: { ...h, "content-type": "application/json" } });
      // The spoken script only feeds the natural voice: with live voice off, only saved scripts are given.
      if (!voiceLive(env) || (await used(env)) + 60 > (await lim()).DAILY_NEURONS) return Response.json({ error: "allowance used up" }, { status: 429, headers: h });
      const prompt = `You are a warm, lively professional tour guide speaking to your small group as you stand at the place. Rewrite the written text below into what you would actually SAY out loud.
Rules:
- Keep every fact, name, date and number exactly; add no new facts.
- Sound like a person THINKING while speaking, not reading: vary sentence length, start some lines with "Now," "So," "Okay," "Look up," "Here's the thing," ask the group the odd question and answer it, react to what you're telling them ("which is incredible, really"), add a brief aside, and once or twice let a thought form mid-sentence with "..." or rephrase yourself ("it's a church, well, really a fortress"). Never change or blur a fact, date or number. Speak in the present, pointing at what's in front of them. Keep it tasteful: at most two "..." hesitations per part, no "um".
- Contractions, no lists, no parentheses, no abbreviations.
- About the same length as the original, not longer.
- Split it into "parts": each part is one breath of speech, one to three sentences. Mark where a guide would pause longer by starting that part with "~".
Reply with JSON only: {"parts":["...","~..."]}

Written text:
"""${text}"""`;
      let out; try { out = await env.AI.run(MODEL, { messages: [{ role: "user", content: prompt }], max_tokens: 1500, temperature: 0.5, chat_template_kwargs: { enable_thinking: false } }); }
      catch (e) { return gateOff(e, h) || Response.json({ error: "busy" }, { status: 502, headers: h }); }
      const ch = out && out.choices && out.choices[0];
      const raw = typeof (out && out.response) === "string" ? out.response : (ch && ch.message && ch.message.content) || "";
      let parts = []; try { const j = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1)); parts = (j.parts || []).map(String).map(x => x.trim()).filter(Boolean).slice(0, 200); } catch (e) {}
      const u2 = (out && out.usage) || {}; ctx.waitUntil(addUse(env, (+u2.prompt_tokens || prompt.length / 4) * IN_RATE + (+u2.completion_tokens || raw.length / 3) * OUT_RATE, test));
      const total = parts.join(" ").length;
      if (parts.length < 2 || total < text.length * 0.5 || total > text.length * 1.6) return Response.json({ error: "No script" }, { status: 502, headers: h });
      const body = JSON.stringify({ parts });
      ctx.waitUntil(env.USAGE.put(key, body, { expirationTtl: 365 * 86400 }));
      return new Response(body, { headers: { ...h, "content-type": "application/json" } });
    }
    // Before a stop starts: can the natural voice say all of it? (Lines already made are free.) This keeps
    // one voice for the whole stop instead of switching halfway when the day's allowance runs out.
    if (url.pathname === "/voiceplan" && req.method === "POST") {
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const { m, vm, sp: speaker } = voiceChoice(b), texts = (Array.isArray(b.texts) ? b.texts : []).map(t => String(t || "").slice(0, 2000).trim()).filter(Boolean).slice(0, 200);
      let cost = 0;
      for (const t of texts) { const k = "a:" + (m === "aura-1" ? "" : m + ":") + speaker + ":" + (await sha(t)); const l = await env.USAGE.list({ prefix: k, limit: 1 }); if (!l.keys.length) cost += t.length * vm.rate; }
      // Every line already recorded: the natural voice reads the stop. Otherwise, with live voice off, the phone's voice does.
      const ok = cost === 0 || (voiceLive(env) && (await used(env)) + cost <= (await lim()).DAILY_NEURONS);
      return Response.json({ ok, cost: Math.round(cost) }, { headers: h });
    }
    if (url.pathname === "/speak" && req.method === "POST") {
      if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const text = String(b.text || "").slice(0, 2000).trim(), { m, vm, sp: speaker } = voiceChoice(b);
      if (!text) return Response.json({ error: "Empty" }, { status: 400, headers: h });
      const key = "a:" + (m === "aura-1" ? "" : m + ":") + speaker + ":" + (await sha(text));
      const hit = await env.USAGE.get(key, "arrayBuffer");
      if (hit) return new Response(hit, { headers: { ...h, "content-type": "audio/mpeg", "x-cached": "1", "cache-control": "public, max-age=31536000" } });
      const cost = text.length * vm.rate, vk = "v:" + today();
      // New recordings: only the recorder key (hand-written, locked stop scripts) or, when Richard turns it on, live
      // voice for travelers. Both inside the one daily total; nothing past it.
      const rec = !!env.REC_KEY && req.headers.get("x-kairoute-rec") === env.REC_KEY;
      if (!(rec ? aiOn(env) && !minimal(env) : voiceLive(env) && !test) || (await used(env)) + cost > (await lim()).DAILY_NEURONS) return Response.json({ error: "voice allowance used up" }, { status: 429, headers: h });
      const vUsed = +(await env.USAGE.get(vk)) || 0;
      let audio;
      try { const r = await env.AI.run(vm.id, { text, speaker, encoding: "mp3" }, { returnRawResponse: true }); if (!r.ok) throw new Error("tts " + r.status); audio = await r.arrayBuffer(); }
      catch (e) { return gateOff(e, h) || Response.json({ error: "The voice service is busy." }, { status: 502, headers: h }); }
      if (!audio || audio.byteLength < 1000) return Response.json({ error: "No audio" }, { status: 502, headers: h });
      ctx.waitUntil(Promise.all([addUse(env, cost, test), rec ? null : env.USAGE.put(vk, String(+(vUsed + cost).toFixed(1)), { expirationTtl: 3 * 86400 }), env.USAGE.put(key, audio, { expirationTtl: 365 * 86400 })]));
      return new Response(audio, { headers: { ...h, "content-type": "audio/mpeg", "cache-control": "public, max-age=31536000" } });
    }
    // /identify: "What am I looking at?" A photo plus the real places around the traveler (the guide's stops and
    // OpenStreetMap's named sights near their GPS position, numbered by the app). The AI only picks one of those
    // numbers, or 0 when none matches; it never names a place of its own. About 1,500 input tokens per photo
    // (roughly 15 neurons), capped at 40 a day per traveler.
    if (url.pathname === "/identify" && req.method === "POST") {
      if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });
      if (!aiCaps(env).photoIdentify) return Response.json({ error: "Photo look-up is switched off for now.", disabled: true }, { status: 403, headers: h });
      let b; try { b = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
      const img = typeof b.image === "string" && /^data:image\/(jpeg|png|webp);base64,(\/9j\/|iVBOR|UklGR)/.test(b.image) && b.image.length < 400000 ? b.image : null;
      const cands = (Array.isArray(b.cands) ? b.cands : []).slice(0, 25).map((c, i) => ({ n: i + 1, name: String((c && c.name) || "").slice(0, 90), kind: String((c && c.kind) || "").slice(0, 40), m: Math.round(+(c && c.m) || 0) })).filter(c => c.name);
      const dev = String(b.dev || ""); if (!img || !cands.length || !/^[a-f0-9]{16,40}$/.test(dev)) return Response.json({ error: "Bad request" }, { status: 400, headers: h });
      const ik = "id:" + dev + ":" + today(), n = +(await env.USAGE.get(ik)) || 0;
      if (n >= 40 && !lab) return Response.json({ error: "That's the limit for photo look-ups today." }, { status: 429, headers: h });
      const u = await used(env); if (u + 60 > (await lim()).DAILY_NEURONS) return Response.json({ error: "The AI allowance for today is used up." }, { status: 429, headers: h });
      const prompt = `A traveler took this photo standing where they are now. These are the only real places near them, with how far away each is:\n${cands.map(c => `${c.n}. ${c.name}${c.kind ? " (" + c.kind + ")" : ""}, ${c.m} m away`).join("\n")}\n\nWhich numbered place is the main subject of the photo? Use what you see (architecture, shape, signs, statues, columns, domes) and prefer nearer places when it's unclear. If none of them is clearly what the photo shows, answer 0. Reply only with JSON: {"n": number, "sure": "high"|"medium"|"low", "seen": "a few words on what is in the photo"}`;
      let out;
      try { out = await env.AI.run(MODEL, { messages: [{ role: "user", content: [{ type: "image_url", image_url: { url: img } }, { type: "text", text: prompt }] }], max_tokens: 120, temperature: 0.1, chat_template_kwargs: { enable_thinking: false } }); }
      catch (e) { return gateOff(e, h) || Response.json({ error: "The AI service is busy. Try again in a minute." }, { status: 502, headers: h }); }
      const ch = out && out.choices && out.choices[0], text = typeof (out && out.response) === "string" ? out.response : (ch && ch.message && ch.message.content) || "";
      const u2 = (out && out.usage) || {}, pin = +u2.prompt_tokens || 1500, pout = +u2.completion_tokens || 40;
      ctx.waitUntil(Promise.all([addUse(env, pin * IN_RATE + pout * OUT_RATE, test), env.USAGE.put(ik, String(n + 1), { expirationTtl: 2 * 86400 })]));
      let j = null; try { j = JSON.parse((/\{[\s\S]*\}/.exec(text) || ["{}"])[0]); } catch (e) {}
      const pick = j && Number.isInteger(+j.n) && +j.n >= 1 && +j.n <= cands.length ? +j.n : 0;
      return Response.json({ n: pick, sure: j && /^(high|medium|low)$/.test(j.sure) ? j.sure : "low", seen: j && typeof j.seen === "string" ? j.seen.slice(0, 160) : "" }, { headers: { ...h, "cache-control": "no-store" } });
    }
    if (url.pathname !== "/sample" || req.method !== "POST") return new Response("Kairoute AI helper", { headers: h });
    if (origin && !ALLOWED.some(r => r.test(origin))) return Response.json({ error: "Not allowed" }, { status: 403, headers: h });

    let body; try { body = await req.json(); } catch (e) { return Response.json({ error: "Bad request" }, { status: 400, headers: h }); }
    const prompt = String(body.prompt || "").slice(0, 60000), tier = MAX_OUT[body.tier] ? body.tier : "default";
    const images = (Array.isArray(body.images) ? body.images : []).filter(x => typeof x === "string" && x.startsWith("data:image/")).slice(0, 4);
    if (!prompt) return Response.json({ error: "Empty prompt" }, { status: 400, headers: h });

    // Kept answers: the same ask (same job, size, prompt and photos) is answered from the store, never paid twice.
    const job = String(body.purpose || ""); gate.job = job; const ck = "sp1:" + (await sha(JSON.stringify([job, tier, prompt, images])));
    const kept = await env.USAGE.get(ck);
    if (kept) { try { const k = JSON.parse(kept); return Response.json({ ...k, kept: true }, { headers: { ...h, "cache-control": "no-store" } }); } catch (e) {} }
    if (aiOn(env) && minimal(env) && !MIN_JOBS.has(job)) return Response.json({ error: "Kairoute is saving its AI for building trips and guides for now.", minimal: true }, { status: 403, headers: h });
    // One traveler's share of the day, and the month's hard total (see TRAVELER_DAILY, MONTH_CAP).
    const pk = "pt:" + today() + ":" + (await sha(req.headers.get("cf-connecting-ip") || "x")).slice(0, 16), mine = aiOn(env) ? +(await env.USAGE.get(pk)) || 0 : 0;
    if (aiOn(env) && mine >= (+env.TRAVELER_DAILY || TRAVELER_DAILY)) return Response.json({ error: "You've used today's AI answers on this connection. Saved guides still work, and it resets at 6 pm Central time (7 pm in summer).", disabled: true, why: "traveler's daily share used" }, { status: 429, headers: h });
    if (aiOn(env) && (+(await env.USAGE.get("nm:" + month())) || 0) >= (+env.MONTH_CAP || MONTH_CAP)) return Response.json({ error: "The AI allowance for this month is used up.", disabled: true, why: "month's AI allowance used up" }, { status: 429, headers: h });
    const inTok = Math.ceil(prompt.length / 4) + images.length * 1200;
    const u = await used(env);
    if (u + inTok * IN_RATE + 500 > (await lim()).DAILY_NEURONS) return Response.json({ error: aiOn(env) ? "The AI allowance for today is used up. It resets at 6 pm Central time (7 pm in summer)." : "The AI guide writer is switched off for now." }, { status: 429, headers: h });

    const content = images.length ? [...images.map(d => ({ type: "image_url", image_url: { url: d } })), { type: "text", text: prompt }] : prompt;
    // No streaming: the free plan allows only a few milliseconds of Worker CPU per request, and
    // passing a long stream through used that up and cut answers short. Waiting costs no CPU.
    let out;
    try {
      out = await env.AI.run(MODEL, { messages: [{ role: "user", content }], max_tokens: MAX_OUT[tier], temperature: 0.4, chat_template_kwargs: { enable_thinking: false } });
    } catch (e) {
      return gateOff(e, h) || Response.json({ error: "The AI service is busy. Try again in a minute." }, { status: 502, headers: h });
    }
    const ch = out && out.choices && out.choices[0];
    const text = typeof (out && out.response) === "string" ? out.response : (ch && ch.message && ch.message.content) || "";
    const finish = (ch && ch.finish_reason) || null;
    const u2 = (out && out.usage) || {};
    const pin = +u2.prompt_tokens || inTok, pout = +u2.completion_tokens || Math.ceil(text.length / 3);
    ctx.waitUntil(Promise.all([addUse(env, pin * IN_RATE + pout * OUT_RATE, test), env.USAGE.put(pk, String(mine + 1), { expirationTtl: 2 * 86400 }), text.trim() && finish !== "length" ? env.USAGE.put(ck, JSON.stringify({ text, finish }), { expirationTtl: 60 * 86400 }) : null]));
    return Response.json({ text, finish, usage: { in: pin, out: pout } }, { headers: { ...h, "cache-control": "no-store" } });
  }
};
export default HANDLER;
// What the handler's own worked-out answers are built from (the handler and the modules it reads).
const HCODE = () => [HANDLER.fetch, allOptions, ferriesNear, keptFerries, ferryKey, topRides, departures, extras];

// Travel destinations a day out of a city (rule R-37): the rows of the encyclopedia's answer, one per place (a place with
// two travel-guide pages keeps the first), and how they join the fame list: a place on both lists is marked as having
// its own travel-guide page (voy), one only the travel guide knows is added after the fame list's own.
const DEST_KM = 100, DEST_MAX = 40;
export function destRows(bindings) { const seen = new Set(), out = [];
  for (const b of bindings || []) { const id = b.item.value.split("/").pop(); if (seen.has(id)) continue; seen.add(id);
    const m = /Point\(([-\d.]+) ([-\d.]+)\)/.exec(b.loc.value), name = b.itemLabel && b.itemLabel.value; if (!m || !name || /^Q\d+$/.test(name)) continue;
    out.push({ name, wd: id, sl: +b.sl.value, lat: +(+m[2]).toFixed(5), lng: +(+m[1]).toFixed(5), km: +(+b.dist.value).toFixed(1), voy: String(b.title.value).slice(0, 80) }); }
  return out; }
export function mergeDests(far, dest) { const byId = new Map(far.map(x => [x.wd, x])), out = far.slice(); let n = 0;
  for (const d of dest || []) { const f = byId.get(d.wd); if (f) { f.voy = d.voy; continue; } if (n++ < DEST_MAX) out.push(d); }
  return out; }
export function farSaid(far, enV) { const links = (enV && enV.links) || {}, title = String((enV && enV.title) || "");
  for (const f of far || []) { if (!f || !f.voy) continue; const t = f.voy.charAt(0).toUpperCase() + f.voy.slice(1);
    f.said = links[t] || 0; if (title && t.startsWith(title + "/")) f.part = true; }
  return far; }
// A region the city's guide sends its readers to ("Stockholm archipelago", "Blue Mountains") is no one spot to go to: it
// is visited at a place in it. The places that region's own guide page links to are marked as lying in it (inVoy), so
// the app can offer the region at one of them (rule R-37; live check, Nov 27: Vaxholm missing from Stockholm, whose
// guide sends readers to the archipelago and never names the town).
export function farWithin(far, regions) {
  for (const f of far || []) { if (!f || !f.voy || f.vt === "region") continue; const t = f.voy.charAt(0).toUpperCase() + f.voy.slice(1);
    const r = (regions || []).find(r => r && r.links && r.title !== t && r.links[t]); if (r) f.inVoy = r.title; }
  return far; }
// A rural area's page is read like a region's: the guide files an island group or a stretch of countryside either way
// (live helper, Nov 27: "Stockholm archipelago" is a rural area, so its page, the one naming Vaxholm, was never read).
// The regions read are the ones the city's page links most, "Go next" ones first among equals; four at most (live
// helper, Nov 27: with every "Go next" region counted alike, Stockholm's first three left out the archipelago, the
// one its page links six times).
export function regionsOf(far, next) { const seen = new Set(), saidOf = x => Math.max(x.said || 0, ...(far || []).filter(f => f && f.voy === x.voy).map(f => f.said || 0));
  return (next || []).map(x => Object.assign({}, x, { go: 1 })).concat((far || []).filter(x => x && x.said > 0)).filter(x => x && x.voy && (x.vt === "region" || x.vt === "rural") && !seen.has(x.voy) && seen.add(x.voy))
    .map(x => ({ voy: x.voy, said: saidOf(x), go: x.go || 0 })).sort((a, b) => b.said - a.said || b.go - a.go).slice(0, 4).map(x => x.voy); }
async function voyRegions(titles, UA) { let missed = false;
  const out = await Promise.all(titles.map(async t => { try { const r = await fetch("https://en.wikivoyage.org/w/api.php?action=parse&prop=wikitext&format=json&formatversion=2&redirects=1&page=" + encodeURIComponent(t), { headers: UA, signal: AbortSignal.timeout(9000) });
    if (r.ok) { const j = await r.json(); if (j.parse && j.parse.wikitext) return { title: t, links: voyageLinks(j.parse.wikitext) }; if (j.error) return null; } } catch (e) {} missed = true; return null; }));
  return { regions: out.filter(Boolean), missed }; }
// What kind of page the travel guide itself files a place under (rule R-37): every Wikivoyage article sits in a status
// category of its kind ("Usable cities", "Guide districts", "Outline regions", "Usable parks", "Outline countries",
// "Usable airports", "Outline rural areas", "Usable itineraries") or "<Kind> articles". A country, an airport or an
// itinerary is no day out; a city, a district, a park or a rural area is a place to go.
// A place's facts are complete only when its own batch was answered and so was the batch of every kind it has: a kind
// not looked up must never read as "not that kind" (an island not known to be an island is asked about at its middle).
export const factsReady = (id, okIds, direct, okClass) => okIds.has(id) && [...(direct.get(id) || [])].every(c => okClass.has(c));
export function voyKind(cats) {
  const K = [[/^countr|^continent/, "country"], [/^airport/, "airport"], [/^itinerar/, "itinerary"], [/^(huge |big )?cit(y|ies)$/, "city"], [/^districts?$/, "district"], [/^parks?$/, "park"], [/^rural areas?$/, "rural"], [/^(regions?|states?|extra-?hierarchical regions?)$/, "region"], [/^(topics?|phrasebooks?|dive guides?|events?)$/, "topic"]];
  for (const c of cats || []) { const m = /^(?:Category:)?(?:(?:Outline|Usable|Guide|Star|Stub) (.+)|(.+) articles)$/i.exec(String(c)); if (!m) continue;
    const w = (m[1] || m[2]).toLowerCase().trim(); for (const [re, k] of K) if (re.test(w)) return k; }
  return ""; }
async function voyTypes(list, UA) {
  const titles = [...new Set((list || []).map(x => x && x.voy).filter(Boolean))], kind = new Map();
  const parts = []; for (let i = 0; i < titles.length && i < 100; i += 25) parts.push(titles.slice(i, i + 25));
  await Promise.all(parts.map(async part => { let j = null;
    try { const r = await fetch("https://en.wikivoyage.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=categories&cllimit=500&titles=" + encodeURIComponent(part.join("|")), { headers: UA, signal: AbortSignal.timeout(9000) }); if (r.ok) j = await r.json(); } catch (e) {}
    const q = (j && j.query) || {}, to = new Map((q.normalized || []).concat(q.redirects || []).map(x => [x.to, x.from]));
    for (const pg of q.pages || []) { const k = voyKind((pg.categories || []).map(c => c.title)); if (!k) continue; kind.set(pg.title, k); let t = pg.title; for (let n = 0; n < 2 && to.has(t); n++) { t = to.get(t); kind.set(t, k); } } }));
  for (const x of list || []) { if (!x || !x.voy) continue; const k = kind.get(x.voy) || kind.get(x.voy.charAt(0).toUpperCase() + x.voy.slice(1)) || kind.get(x.voy.replace(/_/g, " ")); if (k) x.vt = k; }
  return list; }
// The best-known places in and around a city (see /famous).
async function famousData(label, env, ctx) {
  const key = (await codeKey("fm", [famousData, destRows, mergeDests, DEST_KM, DEST_MAX, sameName, LANG_NAME])) + (await sha(label.toLowerCase())), hit = await env.USAGE.get(key); if (hit) return JSON.parse(hit);
  const UA = { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)" };
  // Each outside read kept as soon as it comes back, so a stopped ask loses nothing (R-34, see sourcesData).
  const sxKey = await codeKey("sx", []);
  const t0 = Date.now();
  // refused: how many outside lookups never answered. A place not found while any lookup was refused is not known to
  // be missing from the guides and maps: the helper says they were not reached (503), and the app says so, never that
  // they list nothing (R-18, E79).
  let refused = 0;
  const getJ = async (u, ms, tries) => { const k = sxKey + (await sha(u + "|")), hit = await env.USAGE.get(k); if (hit) return JSON.parse(hit);
    for (let t = 0; t < (tries || 2); t++) { try { const r = await fetch(u, { headers: { ...UA, accept: "application/sparql-results+json" }, signal: AbortSignal.timeout(ms || 25000) }); if (r.ok) { const j = await r.json(); await env.USAGE.put(k, JSON.stringify(j), { expirationTtl: 30 * 86400 }).catch(() => {}); return j; } } catch (e) {} } refused++; return null; };
  const centerOf = async name => {
    for (const t of [name, name.split(",")[0].trim()]) { const j = await getJ("https://en.wikivoyage.org/w/api.php?action=query&format=json&prop=coordinates&redirects=1&titles=" + encodeURIComponent(t), 9000);
      const pg = j && Object.values((j.query && j.query.pages) || {})[0], co = pg && pg.coordinates && pg.coordinates[0]; if (co) return { lat: co.lat, lng: co.lon }; }
    const j = await getJ("https://photon.komoot.io/api/?limit=1&lang=en&osm_tag=place&q=" + encodeURIComponent(name), 9000); const f = j && (j.features || [])[0];
    if (f) return { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] };
    // Small or private islands and resort ports (a cruise line's island) are often no town on the map: the
    // encyclopedia's best match for the name, when its title or opening words name the place, gives the spot.
    const w = await getJ("https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&generator=search&gsrlimit=3&prop=coordinates|extracts|pageprops&ppprop=wikibase_item&exintro=1&explaintext=1&exlimit=3&exchars=600&gsrsearch=" + encodeURIComponent(name), 9000);
    const words = t => fold(t).split(" ").filter(x => x.length >= 4 && !STOPW.has(x)), want = words(name.split(",")[0]);
    const pages = Object.values((w && w.query && w.query.pages) || {}).sort((a, b) => a.index - b.index);
    for (const pg of pages) { const co = pg.coordinates && pg.coordinates[0]; if (!co) continue;
      const tw = words(pg.title), ex = fold(pg.extract || "");
      if (want.some(x => tw.includes(x)) || (want.length && want.every(x => ex.includes(x)))) return { lat: co.lat, lng: co.lon, wd: (pg.pageprops && pg.pageprops.wikibase_item) || undefined }; }
    return null;
  };
  // Not sights: cities and municipalities, stations, airports, schools, hospitals, regions, seas, government bodies.
  const NOT_SIGHT = "wd:Q515 wd:Q1549591 wd:Q5119 wd:Q1637706 wd:Q200250 wd:Q2074737 wd:Q747074 wd:Q1093829 wd:Q15284 wd:Q3957 wd:Q928830 wd:Q55488 wd:Q1248784 wd:Q644371 wd:Q3918 wd:Q3914 wd:Q16917 wd:Q4022 wd:Q165 wd:Q39594 wd:Q10864048 wd:Q13220204 wd:Q13221722 wd:Q1620908 wd:Q1194951 wd:Q476028 wd:Q34770 wd:Q33742 wd:Q1288568 wd:Q5503 wd:Q15079663";
  const NOT_TOWN = "wd:Q928830 wd:Q55488 wd:Q1248784 wd:Q644371 wd:Q3918 wd:Q3914 wd:Q16917 wd:Q4022 wd:Q165 wd:Q39594 wd:Q10864048 wd:Q13220204 wd:Q13221722 wd:Q1620908 wd:Q34770 wd:Q33742 wd:Q1288568 wd:Q5503";
  const famous = async (c, r, min, bad, lim, maxPop, ms, tries) => {
    const q = `SELECT ?item ?itemLabel ?sl ?loc ?dist WHERE { SERVICE wikibase:around { ?item wdt:P625 ?loc . bd:serviceParam wikibase:center "Point(${c.lng} ${c.lat})"^^geo:wktLiteral . bd:serviceParam wikibase:radius "${r}" . bd:serviceParam wikibase:distance ?dist . }
      ?item wikibase:sitelinks ?sl . FILTER(?sl >= ${min}) FILTER NOT EXISTS { ?item wdt:P31 ?bad . VALUES ?bad { ${bad} } } FILTER NOT EXISTS { ?item wdt:P576 ?gone } FILTER NOT EXISTS { ?item wdt:P585 ?when } FILTER NOT EXISTS { ?item wdt:P580 ?from }
      FILTER NOT EXISTS { ?item wdt:P1082 ?pop FILTER(?pop > ${maxPop}) }
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul,el,it,es,tr,fr,de" . } } ORDER BY DESC(?sl) LIMIT ${lim}`;
    const j = await getJ("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q), ms || 40000, tries);
    if (!j) return null; const seen = new Set(), out = [];
    for (const b of (j.results && j.results.bindings) || []) { const id = b.item.value.split("/").pop(); if (seen.has(id)) continue; seen.add(id);
      const m = /Point\(([-\d.]+) ([-\d.]+)\)/.exec(b.loc.value); const name = b.itemLabel && b.itemLabel.value; if (!m || !name || /^Q\d+$/.test(name)) continue;
      out.push({ name, wd: id, sl: +b.sl.value, lat: +(+m[2]).toFixed(5), lng: +(+m[1]).toFixed(5), km: +(+b.dist.value).toFixed(1) }); }
    return out;
  };
  const port = label.replace(/\s*\(.*?\)\s*/g, " ").trim(), inBr = ((/\(([^)]*)\)/.exec(label) || [])[1] || "").split(",").map(x => x.trim()).filter(Boolean);
  let area = port, center = await centerOf(port);
  if (!center) return refused ? { error: "Guides and maps not reached", status: 503 } : { error: "Unknown place", status: 404 };
  // The place itself (the island the encyclopedia found for the name) is where the day is spent, not a sight in it.
  const selfId = center.wd; center = { lat: center.lat, lng: center.lng };
  let main = await famous(center, 6, 8, NOT_SIGHT, 60, 20000);
  if (!main) return { error: "Busy", status: 503 };
  const fame = list => (list || []).slice(0, 5).reduce((a, x) => a + x.sl, 0);
  // The place in brackets, when it is a bigger draw than the port town itself, is where the day is spent.
  if (inBr.length) { const c2 = await centerOf(inBr[0]); if (c2) { const d = Math.hypot((c2.lat - center.lat) * 111, (c2.lng - center.lng) * 111 * Math.cos(center.lat * Math.PI / 180));
    if (d > 5) { const m2 = await famous(c2, 6, 8, NOT_SIGHT, 60, 20000); if (m2 && fame(m2) > fame(main) * 2.5) { area = inBr[0]; center = c2; main = m2; } } } }
  // The day trips out (80 km round) are the slowest question here (Bath, Nov 24: 81 s with its retry), longer than the app
  // waits for one ask: it gets what is left of 40 s of this ask, one try (R-34). When it doesn't answer in time the fame
  // list is kept a day only, so a later ask fills the trips in (the answer itself is kept the moment it comes back).
  // The places a day out that travelers go to (rule R-37, Nov 25: Hvar, the Princes' Islands, Lantau and Manly were in
  // no guide): every place within 100 km that the travel guide (English Wikivoyage) has a page of its own for, with how
  // well known it is. The fame list above is cut at its 25 best known, and around a big city those are stadiums, bridges
  // and suburbs; this list is asked for apart, so a classic day trip is never crowded out. Asked at the same time as the
  // fame list, in the same budget; when it doesn't answer, the answer is kept a day only (as for the fame list).
  const dests = async (c, ms) => {
    const q = `SELECT ?item ?itemLabel ?sl ?loc ?dist ?title WHERE { SERVICE wikibase:around { ?item wdt:P625 ?loc . bd:serviceParam wikibase:center "Point(${c.lng} ${c.lat})"^^geo:wktLiteral . bd:serviceParam wikibase:radius "${DEST_KM}" . bd:serviceParam wikibase:distance ?dist . }
      ?voy schema:about ?item ; schema:isPartOf <https://en.wikivoyage.org/> ; schema:name ?title . ?item wikibase:sitelinks ?sl .
      SERVICE wikibase:label { bd:serviceParam wikibase:language "en,mul" . } } ORDER BY DESC(?sl) LIMIT 80`;
    const j = await getJ("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q), ms, 1);
    return j ? destRows((j.results && j.results.bindings) || []) : null;
  };
  const farLeft = 40000 - (Date.now() - t0);
  const [farGot, destGot] = farLeft >= 5000 ? await Promise.all([famous(center, 80, 25, NOT_TOWN, 120, 200000, farLeft, 1), dests(center, farLeft)]) : [null, null];
  const farRaw = farGot || [], farMissed = !farGot || !destGot;
  const mainIds = new Set(main.map(x => x.wd)), lc = s => s.toLowerCase();
  const farOk = x => x.km > 6 && !mainIds.has(x.wd) && lc(x.name) !== lc(area) && lc(x.name) !== lc(port) && !(selfId && x.wd === selfId);
  const far = mergeDests(farRaw.filter(farOk).slice(0, 25), (destGot || []).filter(farOk));
  main = main.filter(x => lc(x.name) !== lc(area) && lc(x.name) !== lc(port) && !(selfId && x.wd === selfId)).slice(0, 45);
  // Heritage status (UNESCO World Heritage, or a national heritage register) for every place found.
  const hids = [...main, ...far].map(x => x.wd);
  if (hids.length) { const hj = await getJ("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(`SELECT ?item (MAX(IF(?h = wd:Q9259, 1, 0)) AS ?un) WHERE { VALUES ?item { ${hids.map(x => "wd:" + x).join(" ")} } ?item wdt:P1435 ?h } GROUP BY ?item`), 25000);
    const hm = new Map(((hj && hj.results && hj.results.bindings) || []).map(b => [b.item.value.split("/").pop(), +b.un.value]));
    [...main, ...far].forEach(x => { if (hm.has(x.wd)) { x.heritage = true; x.unesco = hm.get(x.wd) === 1; } }); }
  const res = Object.assign({ area, port, center, main, far }, farMissed ? { farMissed: true } : {});
  await env.USAGE.put(key, JSON.stringify(res), { expirationTtl: farMissed ? 3 * 3600 : 30 * 86400 }); // kept before the next stage starts (see voyageKept)
  return res;
}

// ---------- Per-city sources: step one of every guide ----------
// Several independent sources, global and local, gathered for one city and cross-checked by Wikidata id
// (or by name where a source has no id), so a place is trusted because many sources name it, not because
// one AI said so. Sources: Wikidata fame, Wikipedia in the local language, English Wikivoyage and the local
// language's Wikivoyage (including district pages), OpenStreetMap's tourist and historic places, and the
// national heritage registers and UNESCO list (Wikidata P1435), with each place's official website (P856).
const LANG_NAME = { en: "English", it: "Italian", es: "Spanish", ca: "Catalan", el: "Greek", tr: "Turkish", fr: "French", de: "German", pt: "Portuguese", nl: "Dutch", hr: "Croatian", mt: "Maltese", ar: "Arabic", he: "Hebrew", ja: "Japanese", zh: "Chinese", ru: "Russian", pl: "Polish", sv: "Swedish", da: "Danish", nb: "Norwegian", fi: "Finnish", cs: "Czech", hu: "Hungarian", ro: "Romanian", bg: "Bulgarian", sl: "Slovenian", sr: "Serbian", uk: "Ukrainian", ko: "Korean", vi: "Vietnamese", th: "Thai", id: "Indonesian", is: "Icelandic", ga: "Irish", et: "Estonian", lv: "Latvian", lt: "Lithuanian", sq: "Albanian", eu: "Basque", gl: "Galician" };
const fold = t => String(t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9Ͱ-ϿЀ-ӿ ]+/g, " ").replace(/\s+/g, " ").trim();
const STOPW = new Set("the of and a an de la el le les du del della di da dei degli des los las lo il st saint san santa sant santo church museum".split(" "));
function sameName(a, b) {
  const ta = fold(a).split(" ").filter(t => t.length > 1 && !STOPW.has(t)), tb = new Set(fold(b).split(" "));
  if (!ta.length) return fold(a) === fold(b);
  return ta.filter(t => tb.has(t) || [...tb].some(x => x.length > 4 && t.length > 4 && x.slice(0, 5) === t.slice(0, 5))).length / ta.length >= 0.75;
}
const SEC_SEE = /^(see|sights|vedere|cosa vedere|da vedere|ver|que ver|lugares de interes|voir|a voir|sehenswurdigkeiten|sehenswertes|δειτε|αξιοθεατα|gormek|gorulecek yerler|zien|bezienswaardigheden|veja|o que ver)/;
const SEC_EAT = /^(eat|mangiare|dove mangiare|comer|donde comer|manger|ou manger|essen|kuche|restaurants|φατε|φαγητο|yemek|eten|onde comer)/;
const SEC_DRINK = /^(drink|bere|beber|donde beber|sortir|boire|ausgehen|nachtleben|ποτο|ποτα|icmek|uitgaan)/;
function parseListings(wt) {
  const out = [], heads = []; const hr = /^==\s*([^=].*?)\s*==\s*$/gm; let hm;
  while ((hm = hr.exec(wt))) heads.push({ at: hm.index, name: fold(hm[1]) });
  const secAt = i => { let n = ""; for (const x of heads) { if (x.at > i) break; n = x.name; } return n; };
  const clean = t => String(t || "").replace(/\{\{[^{}]*\}\}/g, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[https?:\/\/\S+\s([^\]]*)\]/g, "$1").replace(/'{2,}/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  let i = 0;
  while ((i = wt.indexOf("{{", i)) >= 0) {
    let j = i + 2, depth = 1; while (j < wt.length && depth) { if (wt.startsWith("{{", j)) { depth++; j += 2; } else if (wt.startsWith("}}", j)) { depth--; j += 2; } else j++; }
    const body = wt.slice(i + 2, j - 2); let d2 = 0, cur = ""; const parts = [];
    for (let k = 0; k < body.length; k++) { const c = body[k]; if (body.startsWith("{{", k) || body.startsWith("[[", k)) d2++; if (body.startsWith("}}", k) || body.startsWith("]]", k)) d2--; if (c === "|" && d2 <= 0) { parts.push(cur); cur = ""; } else cur += c; }
    parts.push(cur); const tname = fold(parts[0]); const f = {};
    parts.slice(1).forEach(x => { const e = x.indexOf("="); if (e > 0) f[fold(x.slice(0, e))] = x.slice(e + 1).trim(); });
    const name = clean(f.name || f.nome || f.nombre || f.nom || f["ονομα"] || f.isim || f.naam || "");
    if (name && name.length < 90 && (f.wikidata || f.lat || f.content || f.descrizione || f.descripcion || f.description || f["περιγραφη"] || f.beschreibung || f.alt)) {
      const typ = fold(f.type || f.tipo || f.typ || ""), sec = secAt(i);
      const kind = /^(see|vedere|ver|voir|sehen|do)$/.test(tname) && tname !== "do" ? "see" : /^(eat|mangiare|comer|manger|essen)$/.test(tname) ? "eat" : /^(drink|bere|beber|boire|trinken)$/.test(tname) ? "drink"
        : /^(see|sight|monument|museum|church|vedere|ver|voir)/.test(typ) ? "see" : /^(eat|restaurant|mangiare|comer|manger)/.test(typ) ? "eat" : /^(drink|bar)/.test(typ) ? "drink"
        : SEC_SEE.test(sec) ? "see" : SEC_EAT.test(sec) ? "eat" : SEC_DRINK.test(sec) ? "drink" : "";
      const lat = parseFloat(f.lat), lng = parseFloat(f.long || f.lng || f.lon);
      if (kind) out.push({ kind, name, wd: /^Q\d+$/.test(f.wikidata || "") ? f.wikidata : "", lat: isFinite(lat) ? lat : null, lng: isFinite(lng) ? lng : null,
        content: clean(f.content || f.descrizione || f.descripcion || f.description || f["περιγραφη"] || f.beschreibung || "").slice(0, 400), url: f.url || f.sito || f.web || "" });
    }
    i = j;
  }
  return out;
}
// A city's sources are gathered in stages (fame list, English Wikivoyage, local Wikivoyage): a cold city takes about 100 s,
// and the helper is sometimes stopped part way (Lisbon, Nov 24: dropped at 64 s with nothing kept, and asked again it
// started from scratch). Each Wikivoyage stage is kept as soon as it is read, before the next starts, so asking again
// picks up where the last ask stopped (R-29: kept answers carry the code's fingerprint like every other answer).
async function voyageKept(host, title, UA, env) {
  const key = (await codeKey("vy", [voyagePages, parseListings, voyageNext, voyageLinks])) + (await sha(host + "|" + String(title).toLowerCase())), hit = await env.USAGE.get(key);
  if (hit) return JSON.parse(hit);
  const v = await voyagePages(host, title, UA); if (v && v.pages) await env.USAGE.put(key, JSON.stringify(v), { expirationTtl: 30 * 86400 });
  return v;
}
async function voyagePages(host, title, UA) {
  const get = async t => { try { const r = await fetch(`https://${host}/w/api.php?action=parse&prop=wikitext&format=json&formatversion=2&redirects=1&page=` + encodeURIComponent(t), { headers: UA, signal: AbortSignal.timeout(12000) }); if (r.ok) { const j = await r.json(); if (j.parse && j.parse.wikitext) return { title: j.parse.title, wt: j.parse.wikitext }; } } catch (e) {} return null; };
  const top = await get(title); if (!top) return { pages: 0, listings: [] };
  // Big cities keep their sights on district pages (Rome/Vatican, Barcelona/Eixample): read those too.
  const esc = top.title.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), subs = [...new Set([...top.wt.matchAll(new RegExp("\\[\\[" + esc + "/([^|\\]#]+)", "g"))].map(m => top.title + "/" + m[1].trim()))].slice(0, 14);
  const more = (await Promise.all(subs.map(get))).filter(Boolean);
  const listings = [top, ...more].flatMap(p => parseListings(p.wt));
  return { pages: 1 + more.length, title: top.title, listings, next: voyageNext(top.wt), links: voyageLinks(top.wt) };
}
// How often a city's own travel-guide page links to each other page ("[[Capri]]", "[[Sydney/Manly|Manly]]"): what the
// guide to this city itself sends its readers to (rule R-37). Page title -> count, the 300 most linked.
export function voyageLinks(wt) {
  const n = new Map();
  for (const m of String(wt || "").matchAll(/\[\[\s*:?([^|\]#{}<>]+?)\s*(?:#[^|\]]*)?(?:\|[^\]]*)?\]\]/g)) { let t = m[1].replace(/_/g, " ").replace(/\s+/g, " ").trim(); if (!t || /^(file|image|category|wikipedia|w|wikt|commons|special|template|wikivoyage|[a-z]{2,3}):/i.test(t)) continue;
    t = t.charAt(0).toUpperCase() + t.slice(1); n.set(t, (n.get(t) || 0) + 1); }
  return Object.fromEntries([...n].sort((a, b) => b[1] - a[1]).slice(0, 300));
}
// The places travelers suggest for a day out: the links in a Wikivoyage page's "Go next" and "Day trips" sections,
// each with the traveler's own line about it ("Toledo: the old capital, 30 min by high-speed train").
function voyageNext(wt) {
  const out = [], seen = new Set(), hr = /^(=+)\s*([^=].*?)\s*\1\s*$/gm, heads = []; let m;
  while ((m = hr.exec(wt))) heads.push({ at: m.index, end: m.index + m[0].length, lvl: m[1].length, name: m[2] });
  const clean = t => String(t || "").replace(/\{\{[^{}]*\}\}/g, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[https?:\/\/\S+\s([^\]]*)\]/g, "$1").replace(/'{2,}/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  heads.forEach((h, i) => {
    if (!/go next|day trips?|excursions|nearby/i.test(h.name)) return;
    let stop = wt.length; for (let k = i + 1; k < heads.length; k++) if (heads[k].lvl <= h.lvl) { stop = heads[k].at; break; }
    for (const line of wt.slice(h.end, stop).split("\n")) {
      if (!/^[*#]/.test(line.trim())) continue;
      // The first link on a bullet is the place it is about; one marked with a {{marker}} is read the same way.
      const lk = /\[\[([^|\]#]+)(?:\|[^\]]*)?\]\]/.exec(line), mk = /\{\{\s*marker[^}]*\|\s*name\s*=\s*\[\[([^|\]#]+)/i.exec(line);
      const t = ((mk && mk[1]) || (lk && lk[1]) || "").trim();
      if (!t || t.includes("/") || /^(file|image|category|wikipedia|w|wikt|commons):/i.test(t) || seen.has(t.toLowerCase())) continue;
      const said = line.replace(/\{\{\s*marker[^{}]*?\|\s*name\s*=\s*(\[\[[^\]]*\]\]|[^|}]*)[^{}]*\}\}/gi, "$1").replace(/^[*#:\s]+/, "");
      seen.add(t.toLowerCase()); out.push({ title: t, note: clean(said).slice(0, 260) });
      if (out.length >= 30) return;
    }
  });
  return out;
}
// Where each suggested day out is (its Wikivoyage page's own position) and its Wikidata id.
async function voyageNextPlaces(next, center, UA) {
  if (!next || !next.length) return [];
  const kmOf = (a, b) => Math.hypot((a.lat - b.lat) * 111, (a.lng - b.lng) * 111 * Math.cos(b.lat * Math.PI / 180));
  let j = null;
  try { const r = await fetch("https://en.wikivoyage.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=coordinates|pageprops&ppprop=wikibase_item&titles=" + encodeURIComponent(next.map(x => x.title).slice(0, 30).join("|")), { headers: UA, signal: AbortSignal.timeout(12000) }); if (r.ok) j = await r.json(); } catch (e) {}
  const pages = (j && j.query && j.query.pages) || [], redir = new Map(((j && j.query && j.query.redirects) || []).map(x => [x.from, x.to])), norm = new Map(((j && j.query && j.query.normalized) || []).map(x => [x.from, x.to]));
  const out = [];
  next.forEach((x, i) => {
    const t0 = norm.get(x.title) || x.title, t = redir.get(t0) || t0, p = pages.find(q => q.title === t);
    const c = p && p.coordinates && p.coordinates[0]; if (!c || p.missing) return;
    out.push({ name: t.replace(/\s*\(.*?\)\s*$/, ""), voy: t, wd: (p.pageprops && p.pageprops.wikibase_item) || undefined, lat: +(+c.lat).toFixed(5), lng: +(+c.lon).toFixed(5), km: +kmOf({ lat: c.lat, lng: c.lon }, center).toFixed(1), rank: i, note: x.note });
  });
  return out;
}
// Named tourist places from OpenStreetMap within 3 km. Three map services, each with a short time limit, because
// any one of them is often busy: Photon's map search, then Overpass, then Nominatim (one ask a second, as its rules say).
const MAP_SIGHT = { tourism: /^(attraction|viewpoint|museum|theme_park|zoo|aquarium|gallery)$/, leisure: /^(water_park|beach_resort|nature_reserve)$/, natural: /^(beach|bay)$/, man_made: /^lighthouse$/, historic: /./ };
async function mapSights(c, UA) {
  const out = [], put = (name, lat, lng, k, v, t) => { if (!name || !isFinite(lat) || !isFinite(lng) || out.some(x => sameName(x.name, name))) return;
    // A bay counts only as a lagoon to swim in; a grave, memorial or roadside stone only when the encyclopedia knows it.
    if (k === "natural" && v === "bay" && !/lagoon/i.test(name)) return;
    if ((k === "historic" && /^(memorial|tomb|grave|boundary_stone|milestone|wayside_cross|wayside_shrine)$/.test(v || "") || /grave|tomb|cemetery/i.test(name)) && !(t && t.wikidata)) return; out.push({ name, en: !!(t && t["name:en"]), lat: +(+lat).toFixed(5), lng: +(+lng).toFixed(5), kind: k + ":" + v, historic: k === "historic", web: (t && (t.website || t["contact:website"])) || undefined }); };
  await Promise.all(["tourism", "natural:beach", "leisure:water_park", "leisure:beach_resort", "man_made:lighthouse", "historic"].map(async tag => {
    try { const r = await fetch(`https://photon.komoot.io/reverse?lat=${c.lat}&lon=${c.lng}&radius=3&limit=20&lang=en&osm_tag=${tag}`, { headers: UA, signal: AbortSignal.timeout(6000) });
      if (r.ok) for (const f of (await r.json()).features || []) { const p = f.properties || {}, k = p.osm_key, v = p.osm_value; if (k && MAP_SIGHT[k] && MAP_SIGHT[k].test(v || "")) put(p.name, f.geometry.coordinates[1], f.geometry.coordinates[0], k, v); } } catch (e) {}
  }));
  if (out.length >= 3) return out.slice(0, 30);
  const A = `(around:3000,${c.lat},${c.lng})["name"]`;
  const q = `[out:json][timeout:10];(nwr${A}["tourism"~"^(attraction|viewpoint|museum|theme_park|zoo|aquarium|gallery)$"];nwr${A}["leisure"~"^(water_park|beach_resort|nature_reserve)$"];nwr${A}["natural"="beach"];nwr${A}["man_made"="lighthouse"];nwr${A}["historic"];);out center tags 80;`;
  for (const ep of ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"]) {
    try { const r = await fetch(ep, { method: "POST", signal: AbortSignal.timeout(9000), body: "data=" + encodeURIComponent(q), headers: { ...UA, "content-type": "application/x-www-form-urlencoded", accept: "application/json" } });
      if (!r.ok) continue; const j = await r.json();
      for (const e of j.elements || []) { const t = e.tags || {}, k = Object.keys(MAP_SIGHT).find(k => t[k] && MAP_SIGHT[k].test(t[k])); if (k) put(t["name:en"] || t.name, e.lat ?? (e.center && e.center.lat), e.lon ?? (e.center && e.center.lon), k, t[k], t); }
      if (out.length >= 3) return out.slice(0, 30); break;
    } catch (e) {}
  }
  const d = 3 / 111, e = d / Math.cos(c.lat * Math.PI / 180), box = `${c.lng - e},${c.lat + d},${c.lng + e},${c.lat - d}`;
  for (const w of ["beach", "attraction", "water park", "lagoon", "viewpoint", "lighthouse", "museum"]) {
    try { const r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&bounded=1&limit=20&extratags=1&viewbox=${box}&q=${encodeURIComponent(w)}`, { headers: { ...UA, "accept-language": "en" }, signal: AbortSignal.timeout(7000) });
      if (r.ok) for (const f of await r.json()) { const k = f.category, v = f.type; if (f.name && MAP_SIGHT[k] && MAP_SIGHT[k].test(v || "")) put(f.name, +f.lat, +f.lon, k, v, f.extratags); } } catch (e2) {}
    await new Promise(res => setTimeout(res, 1100));
  }
  return out.slice(0, 30);
}
// The kinds of place the app reads (see the kinds lookup in sourcesData): Wikidata class -> one plain word. A place is
// told by what it is, never by the words in its name.
const SIGHT_KINDS = { Q811979: "structure", Q618123: "feature", Q41176: "building", Q839954: "archaeological", Q15661340: "ancient-city", Q54831: "amphitheatre", Q162875: "mausoleum",
  Q22698: "park", Q1107656: "garden", Q35145263: "natural", Q40080: "beach", Q8502: "mountain", Q23442: "island", Q33837: "island", Q1402592: "island", Q46169: "park", Q34038: "waterfall", Q39614: "cemetery", Q6017969: "viewpoint",
  Q33506: "museum", Q207694: "art-museum", Q16970: "church", Q2977: "cathedral", Q32815: "mosque", Q34627: "synagogue", Q44539: "temple", Q108325: "chapel", Q44613: "monastery",
  Q23413: "castle", Q57821: "fortification", Q16560: "palace", Q174782: "square", Q12280: "bridge", Q4989906: "monument", Q179700: "statue", Q483453: "fountain", Q12518: "tower", Q11303: "skyscraper", Q2105463: "observation-deck",
  Q24354: "theatre", Q153562: "opera-house", Q1060829: "concert-hall", Q483110: "stadium", Q641226: "arena", Q1076486: "sports-venue", Q37654: "market", Q43501: "zoo", Q2281788: "aquarium", Q194195: "amusement-park",
  Q43229: "organization", Q1656682: "event", Q1190554: "occurrence", Q34770: "language", Q17537576: "creative-work", Q82794: "region", Q1620908: "region", Q3024240: "region", Q6256: "region", Q34763: "region", Q1969448: "term", Q19860854: "destroyed", Q676050: "old-town", Q15243209: "old-town", Q5107: "continent", Q56061: "admin-area", Q486972: "settlement",
  Q3918: "university", Q3914: "school", Q16917: "hospital", Q55488: "station", Q1248784: "airport", Q27686: "hotel", Q79007: "street", Q34442: "road", Q1021645: "office-building", Q4830453: "business",
  // Dec 4 (codes read from Wikidata on a GitHub run, labels checked): a school or university as a body or as a building
  // (the Sorbonne is "higher education institution" and "school building"), and a railway line, train service or
  // transport network (Marmaray), told apart from a funicular one rides for itself.
  Q2385804: "school", Q1244442: "school", Q728937: "transport-line", Q2516436: "transport-line", Q2806437: "transport-line", Q142031: "funicular" };
// A sight that is a home now (Dec 4, thread "Drop former sights that are homes now"): Netley Castle, a Tudor fort, is
// nine private flats today, and the encyclopedia's facts still call it only a castle. The English encyclopedia's own
// opening lines say so ("converted into nine residential flats"), so those words decide, and only when nothing in them
// says it can still be visited (a museum, open to the public, guided tours). Read on 2,207 saved places: Netley alone.
const HOME_NOW = /\b(converted|turned|divided|made)\s+(back\s+)?into\s+([\w'-]+\s+){0,3}(flats|apartments|private (houses?|homes?|residences?)|residences|homes|housing)\b|\b(is|are) now (used as )?(a |an )?(private (house|home|residence|dwelling)|((private|residential) )?(flats|apartments)|housing)\b|\bnow (houses|contains) ([\w'-]+\s+){0,2}(flats|apartments)\b/i;
const STILL_OPEN = /\b(museums?|open to (the )?(public|visitors)|visitor cent(re|er)|guided tours?|can be visited|open for visits|tourist attraction)\b/i;
function homeNow(text) { return !!text && HOME_NOW.test(text) && !STILL_OPEN.test(text); }
// Where a sight is when its sources disagree: the SAME rule as tools/places/where.cjs (where-check.cjs runs both copies
// through the same cases). listing = the travel guide's point (or the encyclopedia's when no guide lists it), wd = the
// encyclopedia's, map = OpenStreetMap's element for the same item, wholes = the bigger places it is part of.
function placeOf(listing, wd, map, wholes) {
  const WHOLE_KM = 1.5, AGREE_KM = 0.5;
  const hav = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dl = r(b.lat - a.lat), dg = r(b.lng - a.lng); const h = Math.sin(dl / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dg / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  const ok = p => !!p && isFinite(p.lat) && isFinite(p.lng);
  if (!ok(listing)) return null;
  const W = (wholes || []).filter(ok), fits = p => !W.length || W.some(w => hav(p, w) <= WHOLE_KM);
  const out = (from, p, doubt) => Object.assign({ lat: +(+p.lat).toFixed(6), lng: +(+p.lng).toFixed(6), from }, doubt ? { posDoubt: true } : {}, from !== "listing" && hav(p, listing) > 0.05 ? { moved: +hav(p, listing).toFixed(2) } : {});
  const D = ok(wd) ? wd : null, M = ok(map) ? map : null;
  if (!fits(listing)) { if (M && fits(M)) return out("map", M); if (D && fits(D)) return out("wikidata", D); return out("listing", listing, true); }
  // One written point only, and the map's element for the same item well away from it: one source against another, so
  // the point is kept but marked not sure (never told as sure when it isn't).
  if (!D && M && hav(M, listing) > WHOLE_KM) return out("listing", listing, true);
  if (!D || hav(listing, D) <= AGREE_KM || !fits(D)) return out("listing", listing);
  if (M && hav(M, listing) <= AGREE_KM) return out("listing", listing);
  if (M && hav(M, D) <= AGREE_KM) return out("wikidata", D);
  return out("listing", listing, true);
}
async function sourcesData(label, env, ctx) {
  const key = (await codeKey("sr", [sourcesData, placeOf, homeNow, HOME_NOW, STILL_OPEN, SIGHT_KINDS, mapSights, MAP_SIGHT, parseListings, voyagePages, voyageNext, voyageNextPlaces, voyageLinks, farSaid, farWithin, regionsOf, voyRegions, voyKind, voyTypes, sameName, LANG_NAME])) + (await sha(label.toLowerCase())), hit = await env.USAGE.get(key); if (hit) return JSON.parse(hit);
  const UA = { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)" };
  // Every outside read here (Wikidata, its query service, the map server) is kept on its own as soon as it comes back
  // (R-34): a city nobody has opened takes 55 to 220 s to gather, longer than the app waits for one ask (60 s), and an
  // ask that is stopped part way used to lose everything it had read, so the next ask started from zero again (outside
  // test round 8b, Nov 24: 28 of 36 trips never got a guide). Now each ask picks up where the last one stopped.
  const sxKey = await codeKey("sx", []);
  let mapMissed = false;
  let lastFail = "";   // the status of the last refused ask: said with factsMissed, never guessed
  const getJ = async (u, ms, opt, tries) => { const k = sxKey + (await sha(u + "|" + ((opt && opt.body) || ""))), hit = await env.USAGE.get(k); if (hit) return JSON.parse(hit);
    for (let t = 0; t < (tries || 2); t++) { try { const r = await fetch(u, Object.assign({ headers: { ...UA, accept: "application/json" }, signal: AbortSignal.timeout(ms || 20000) }, opt || {})); if (!r.ok) lastFail = "status " + r.status; if (r.ok) { const j = await r.json(); await env.USAGE.put(k, JSON.stringify(j), { expirationTtl: 30 * 86400 }).catch(() => {}); return j; } } catch (e) {} } return null; };
  const T = {}, t0 = Date.now(), lap = k => { T[k] = Date.now() - t0; };
  const fam = await famousData(label, env, ctx); lap("fame");
  if (fam.error) return fam;
  // One answer per place, whatever name it was asked by: "Prague" and "Prague, Czech Republic" are the same city (R-31).
  const placeKey = fam.area ? key.slice(0, key.lastIndexOf(":") + 1) + "@" + (await sha(String(fam.area).toLowerCase())) : "";
  if (placeKey) { const ph = await env.USAGE.get(placeKey); if (ph) { ctx.waitUntil(env.USAGE.put(key, ph, { expirationTtl: 30 * 86400 })); return JSON.parse(ph); } }
  const area = fam.area, center = fam.center, kmOf = (a, b) => Math.hypot((a.lat - b.lat) * 111, (a.lng - b.lng) * 111 * Math.cos(b.lat * Math.PI / 180));
  // The city's Wikidata item tells which language is local here and which local Wikivoyage page covers it.
  const enGuess = area.split(",")[0].trim(), enP = voyageKept("en.wikivoyage.org", enGuess, UA, env).then(v => { lap("enVoy"); return v; });
  // enLocal: English is a language of the place itself (the Bahamas, Malta, Juneau), so its local names are English names.
  let lang = "", localVoy = "", localWiki = "", enLocal = false;
  const enTitle0 = (await enP).title || area.split(",")[0].trim();
  const ent = await getJ("https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&normalize=1&props=sitelinks|claims&sites=enwikivoyage&titles=" + encodeURIComponent(enTitle0), 15000);
  const city = ent && Object.values(ent.entities || {}).find(e => e && e.sitelinks);
  if (city) {
    const ids = c => ((city.claims && city.claims[c]) || []).map(x => x.mainsnak && x.mainsnak.datavalue && x.mainsnak.datavalue.value && x.mainsnak.datavalue.value.id).filter(Boolean);
    let langs = ids("P37");
    if (!langs.length && ids("P17").length) { const cj = await getJ("https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=" + ids("P17")[0], 15000); const ce = cj && cj.entities && Object.values(cj.entities)[0]; langs = ((ce && ce.claims && ce.claims.P37) || []).map(x => x.mainsnak.datavalue && x.mainsnak.datavalue.value.id).filter(Boolean); }
    if (langs.length) { const lj = await getJ("https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=" + langs.slice(0, 4).join("|"), 15000);
      let codes = langs.map(id => { const e = lj && lj.entities && lj.entities[id]; const c = e && e.claims && e.claims.P424 && e.claims.P424[0].mainsnak.datavalue; return c ? c.value : ""; }); enLocal = codes.includes("en"); codes = codes.filter(c => c && c !== "en");
      lang = codes.find(c => city.sitelinks[c + "wikivoyage"]) || codes[0] || "";
      if (lang && city.sitelinks[lang + "wikivoyage"]) localVoy = city.sitelinks[lang + "wikivoyage"].title;
      if (lang && city.sitelinks[lang + "wiki"]) localWiki = city.sitelinks[lang + "wiki"].title; }
  }
  lap("lang");
  const [enV, lcV] = await Promise.all([enP, localVoy ? voyageKept(lang + ".wikivoyage.org", localVoy, UA, env).then(v => { lap("localVoy"); return v; }) : Promise.resolve({ pages: 0, listings: [] })]);
  const LN = LANG_NAME[lang] || lang;
  const S = { fame: "Wikidata (Wikipedia in many languages)", localWiki: `Wikipedia in ${LN}`, enVoy: "Wikivoyage (English)", lcVoy: `Wikivoyage (${LN})`, heritage: "national heritage register", unesco: "UNESCO World Heritage" };
  // Gather every sight by Wikidata id where the source gives one.
  const byId = new Map(), noId = [];
  const add = (wd, name, lat, lng, src, extra) => {
    let x = wd && byId.get(wd);
    if (!x && !wd) x = [...byId.values(), ...noId].find(y => sameName(name, y.name) && (y.lat == null || lat == null || kmOf({ lat, lng }, y) < 1.5));
    if (!x) { x = { name, wd: wd || "", lat, lng, src: new Set(), sl: 0 }; if (wd) byId.set(wd, x); else noId.push(x); }
    x.src.add(src); if (x.lat == null && lat != null) { x.lat = lat; x.lng = lng; } Object.assign(x, extra || {});
    // A name from the English travel guide is shown until the encyclopedia's English label replaces it below. It is no
    // proof of English: the guide lists many places under their local names ("Kadı Kalesi", "Halk Plajı", Kusadasi, Nov 23),
    // so only where English is a language of the place does it count as an English name.
    if (src === S.enVoy) { if (!x.en1) x.name = name; if (enLocal) x.en1 = true; }
    // Each source's own point is kept, so where the sight really is can be decided from all of them (placeOf below).
    if (lat != null && isFinite(lat)) { if (src === S.fame) x.wdp = x.wdp || { lat, lng }; else x.lp = x.lp || { lat, lng }; }
    return x;
  };
  for (const m of fam.main) { const x = add(m.wd, m.name, m.lat, m.lng, S.fame, { sl: m.sl, unesco: m.unesco, heritage: m.heritage }); if (m.unesco) x.src.add(S.unesco); else if (m.heritage) x.src.add(S.heritage); }
  for (const l of enV.listings.filter(l => l.kind === "see")) add(l.wd, l.name, l.lat, l.lng, S.enVoy, { en: l.content, web: l.url || undefined });
  for (const l of lcV.listings.filter(l => l.kind === "see")) { const x = add(l.wd, l.name, l.lat, l.lng, S.lcVoy); x.local = x.local || l.name; x.lc = l.content; }
  // Facts for every id from Wikidata: local-language article, official website, heritage status, place, fame.
  // The famous places a day out (fam.far) get the same facts: what they are decides whether they are a place to go at
  // all (Nov 23, Kusadasi: "Seikilos epitaph", an inscription kept in a museum abroad, was offered as a day trip).
  const farById = new Map((fam.far || []).filter(f => f && /^Q\d+$/.test(f.wd || "") && !byId.has(f.wd)).map(f => [f.wd, f]));
  const ids = [...byId.keys()].slice(0, 200).concat([...farById.keys()].slice(0, 70)), chunks = []; for (let k = 0; k < ids.length; k += 50) chunks.push(ids.slice(k, k + 50));
  const answers = await Promise.all(chunks.map(part => {
    const V = `VALUES ?item { ${part.map(x => "wd:" + x).join(" ")} }`, H2 = { headers: { ...UA, accept: "application/sparql-results+json" } }, url = q => "https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q);
    return Promise.all([getJ(url(`SELECT ?item ?h ?w ?loc ?lab ?sl ?whole ?wloc WHERE { ${V} OPTIONAL { ?item wdt:P1435 ?h } OPTIONAL { ?item wdt:P856 ?w } OPTIONAL { ?item wdt:P625 ?loc } OPTIONAL { ?item rdfs:label ?lab FILTER(LANG(?lab) = "en") } OPTIONAL { ?item rdfs:label ?mlab FILTER(LANG(?mlab) = "mul") } OPTIONAL { ?item wikibase:sitelinks ?sl } OPTIONAL { ?item wdt:P361|wdt:P276 ?whole . OPTIONAL { ?whole wdt:P625 ?wloc } } }`), 25000, H2),
      lang ? getJ(url(`SELECT ?item ?local WHERE { ${V} ?a schema:about ?item ; schema:isPartOf <https://${lang}.wikipedia.org/> ; schema:name ?local }`), 25000, H2) : null]).then(([a, b]) => ({ results: { bindings: [...((a && a.results.bindings) || []), ...((b && b.results.bindings) || [])] } })); }));
  lap("details");
  // What each place IS, from the encyclopedia's own facts (P31 "instance of", followed up its "subclass of" tree), so the
  // app tells a building, a ruin or a park from an organisation, an event, a language or a region (Nov 22 audit: UNESCO, a
  // broadcaster, a football club and "continental Europe" had passed as sights; Hagia Sophia got a 40-minute visit). Two
  // small asks: each item's direct kinds, then which of SIGHT_KINDS each of those kinds falls under. A failed ask leaves
  // kinds unknown, never empty: the app then keeps its name rules.
  // Each batch stands on its own (getJ already asks twice): one batch of six refused used to leave every
  // place in the answer without its facts, sights and places a day out alike (live helper, Nov 26: three cities running
  // came back with no facts for any place a day out, so no island was known to be an island). An answer that still
  // lacks facts says so (factsMissed) and is kept 3 hours, not 30 days.
  let factsMissed = false, factsWhy = ""; lastFail = "";
  try { const direct = new Map(), uq = q => "https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q), H3 = { headers: { ...UA, accept: "application/sparql-results+json" } };
    // Gone too: a building or fortress demolished or destroyed (P5817 state of use), or one with an end date (P576) that
    // is not an organisation (an abbey's community dissolved in 1790 leaves its church standing).
    const got = await Promise.all(chunks.map(part => getJ(uq(`SELECT ?item ?t ?end ?use WHERE { VALUES ?item { ${part.map(x => "wd:" + x).join(" ")} } ?item wdt:P31 ?t . OPTIONAL { ?item wdt:P576 ?end } OPTIONAL { ?item wdt:P5817 ?use } }`), 20000, H3)));
    const ended = new Set(), razed = new Set(), okIds = new Set(chunks.flatMap((part, k) => got[k] ? part : []));
    if (got.some(Boolean)) {
      for (const j of got) for (const b of (j && j.results.bindings) || []) { const k = b.item.value.split("/").pop(); (direct.get(k) || direct.set(k, new Set()).get(k)).add(b.t.value.split("/").pop());
        if (b.end) ended.add(k); if (b.use && /\/(Q56556915|Q30108381)$/.test(b.use.value)) razed.add(k); }
      const classes = [...new Set([...direct.values()].flatMap(v => [...v]))], up = new Map();
      const cc = []; for (let k = 0; k < classes.length; k += 60) cc.push(classes.slice(k, k + 60));
      const res = await Promise.all(cc.map(part => getJ(uq(`SELECT ?c ?w WHERE { VALUES ?c { ${part.map(x => "wd:" + x).join(" ")} } VALUES ?w { ${Object.keys(SIGHT_KINDS).map(x => "wd:" + x).join(" ")} } ?c wdt:P279* ?w }`), 25000, H3)));
      const okClass = new Set(cc.flatMap((part, k) => res[k] ? part : []));
      if (res.some(Boolean)) {
        for (const j of res) for (const b of (j && j.results.bindings) || []) { const c = b.c.value.split("/").pop(); (up.get(c) || up.set(c, new Set()).get(c)).add(SIGHT_KINDS[b.w.value.split("/").pop()]); }
        // A place gets its facts only when its own batch and the batch of every one of its kinds were answered.
        for (const id of okIds) { const x = byId.get(id) || farById.get(id); if (!x || !factsReady(id, okIds, direct, okClass)) continue; const ks = new Set(); for (const c of direct.get(id) || []) for (const k of up.get(c) || []) ks.add(k); x.kinds = [...ks].sort();
          if (razed.has(id) || (ended.has(id) && !ks.has("organization") && !ks.has("event") && !ks.has("occurrence"))) x.gone = true;
          // "Destroyed building or structure" (the Bastille: a castle and a prison, so the end-date rule spared it as an
          // organisation) is gone too, unless its ruins are an archaeological site to visit (Nov 23 sight check).
          if (ks.has("destroyed") && !ks.has("archaeological") && !ks.has("ancient-city")) x.gone = true; }
      }
    }
  } catch (e) {}
  factsMissed = ids.some(id => { const x = byId.get(id) || farById.get(id); return !!x && !Array.isArray(x.kinds); }); if (factsMissed) factsWhy = lastFail || "no answer in time, or the connection was refused";
  lap("kinds");
  // Homes now: for each building, castle or palace that is not also a museum, church or ancient site, the English
  // encyclopedia's opening lines (see homeNow). One ask for the article names, then 20 articles an ask, side by side.
  // A failed ask leaves the place as it was (never dropped on no evidence).
  try { const cand = ids.map(id => byId.get(id) || farById.get(id)).filter(x => x && Array.isArray(x.kinds) && x.kinds.some(k => /^(building|structure|castle|fortification|palace|tower)$/.test(k)) && !x.kinds.some(k => /^(museum|art-museum|church|cathedral|mosque|synagogue|temple|chapel|monastery|archaeological|ancient-city)$/.test(k)));
    if (cand.length) { const H3 = { headers: { ...UA, accept: "application/sparql-results+json" } }, title = new Map();
      const tq = `SELECT ?item ?t WHERE { VALUES ?item { ${cand.map(x => "wd:" + x.wd).join(" ")} } ?a schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?t }`;
      const tj = await getJ("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(tq), 15000, H3);
      for (const b of (tj && tj.results && tj.results.bindings) || []) title.set(b.t.value, b.item.value.split("/").pop());
      const tl = [...title.keys()], parts = []; for (let k = 0; k < tl.length; k += 20) parts.push(tl.slice(k, k + 20));
      const got = await Promise.all(parts.map(p => getJ("https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro=1&explaintext=1&exlimit=20&redirects=1&titles=" + encodeURIComponent(p.join("|")), 12000, { headers: UA })));
      for (const j of got) { if (!j || !j.query) continue; const back = new Map(); for (const r of [...(j.query.normalized || []), ...(j.query.redirects || [])]) back.set(r.to, back.get(r.from) || r.from);
        for (const pg of Object.values(j.query.pages || {})) { const id = title.get(back.get(pg.title) || pg.title); const x = id && (byId.get(id) || farById.get(id)); if (x && homeNow(pg.extract)) x.home = true; } } }
  } catch (e) {}
  lap("homes");
  for (const j of answers) {
    for (const b of (j && j.results && j.results.bindings) || []) {
      const x = byId.get(b.item.value.split("/").pop()); if (!x) continue;
      // The name English uses: the English label, else the one name for every language ("mul"). A place with neither,
      // named only by a local-language source, is marked localName: the app never shows a local-language name as a
      // sight's name, in any language (Nov 23 class rule: Kusadasi listings came in Turkish).
      if (b.lab && b.lab.value) { x.name = b.lab.value; x.en1 = true; } else if (b.mlab && b.mlab.value && !x.en1) { x.name = b.mlab.value; x.en1 = true; }
      const m = b.loc && /Point\(([-\d.]+) ([-\d.]+)\)/.exec(b.loc.value); if (m && x.lat == null) { x.lat = +m[2]; x.lng = +m[1]; } if (m && !x.wdp) x.wdp = { lat: +m[2], lng: +m[1] };
      // The bigger place it is part of or stands in (an old town, a palace complex): a point far from it is wrong.
      // Its ids too, so the app can fold a part into its whole's visit (the Sistine Chapel is seen in the Vatican Museums).
      if (b.whole) { const wid = b.whole.value.split("/").pop(); if (/^Q\d+$/.test(wid)) { x.partOf = x.partOf || []; if (!x.partOf.includes(wid)) x.partOf.push(wid); } }
      const wm = b.wloc && /Point\(([-\d.]+) ([-\d.]+)\)/.exec(b.wloc.value); if (wm) { x.wholes = x.wholes || []; if (!x.wholes.some(w => w.lat === +wm[2] && w.lng === +wm[1])) x.wholes.push({ lat: +wm[2], lng: +wm[1] }); }
      if (b.web && !x.web) x.web = b.web.value; if (b.sl) x.sl = Math.max(x.sl, +b.sl.value);
      if (b.h) { if (b.h.value.endsWith("/Q9259")) { x.unesco = true; x.src.add(S.unesco); x.src.delete(S.heritage); } else if (!x.unesco) { x.heritage = true; x.src.add(S.heritage); } }
      if (b.local && b.local.value) { x.src.add(S.localWiki); x.local = x.local || b.local.value; }
    }
  }
  // Where each sight really is (Nov 22: a synagogue in an old town was placed 2 km away by the cruise port, from the
  // encyclopedia's point, and the plan sent a taxi between two places a 2-minute walk apart). The map's own element for
  // the same Wikidata item is a third witness, asked once for the whole city; then one rule decides (placeOf).
  const withId = [...byId.values()].filter(x => x.lat != null && kmOf(x, center) <= 15);
  if (withId.length) { const q = `[out:json][timeout:25];nwr["wikidata"~"^(${withId.map(x => x.wd).join("|")})$"](around:16000,${center.lat},${center.lng});out center tags;`;
    // The map is the third witness only, and the slowest read (canary, Nov 24: 30 to 77 s): it gets what is left of 50 s
    // from the start of this ask, so the answer reaches the app inside its 60 s (R-34). When the map didn't answer in
    // time, the answer is kept a day only, and a later ask fills the map in (its read is kept when it does come back).
    mapMissed = true;
    for (const ep of ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"]) {
      const left = 50000 - (Date.now() - t0); if (left < 4000) break;
      const j = await getJ(ep, Math.min(26000, left), { method: "POST", body: "data=" + encodeURIComponent(q), headers: { ...UA, "content-type": "application/x-www-form-urlencoded", accept: "application/json" } }, 1);
      if (!j) continue; mapMissed = false;
      for (const e of j.elements || []) { const x = byId.get(e.tags && e.tags.wikidata), c = e.center || (e.lat != null ? { lat: e.lat, lon: e.lon } : null); if (x && c && !x.mp) x.mp = { lat: c.lat, lng: c.lon };
        // The map's own word that it is a country, state or region (an area, not a place to stand in).
        if (x && /^(country|state|region|province|county|archipelago)$/.test(e.tags.place || "")) x.area = true; }
      break; }
    lap("map"); }
  for (const x of byId.values()) { const L = x.lp || x.wdp; if (!L) continue;
    const at = placeOf(L, x.lp ? x.wdp : null, x.mp, x.wholes); if (!at) continue;
    x.lat = at.lat; x.lng = at.lng; if (at.posDoubt) x.posDoubt = true; if (at.from !== "listing") x.posFrom = at.from; }
  const near = x => x.lat == null || kmOf(x, center) <= 12;
  const stops = [...byId.values(), ...noId].filter(x => x.name && !/^Q\d+$/.test(x.name) && near(x) && fold(x.name) !== fold(area))
    .map(x => ({ name: x.name, local: x.local && x.local !== x.name ? x.local : undefined, localName: x.en1 ? undefined : true, wd: x.wd || undefined, lat: x.lat != null ? +(+x.lat).toFixed(5) : undefined, lng: x.lng != null ? +(+x.lng).toFixed(5) : undefined, sl: x.sl || 0, unesco: !!x.unesco, heritage: !!x.heritage, web: x.web, src: [...x.src], en: x.en || undefined, lc: x.lc || undefined, posDoubt: x.posDoubt || undefined, posFrom: x.posFrom || undefined, kinds: x.kinds, gone: x.gone || undefined, home: x.home || undefined, partOf: x.partOf && x.partOf.length ? x.partOf.slice(0, 6) : undefined, area: x.area || undefined }))
    .sort((a, b) => b.src.length - a.src.length || b.sl - a.sl).slice(0, 160);
  // A small place the guidebooks and the encyclopedia barely cover (a small island, a cruise line's private island,
  // a resort port): add the named tourist places the map knows nearby (beaches, attractions, water parks,
  // viewpoints, lighthouses, historic spots), each marked as coming from OpenStreetMap.
  if (stops.filter(x => x.lat != null).length < 6) {
    const osm = await mapSights(center, UA); lap("map");
    for (const o of osm) if (!stops.some(x => sameName(o.name, x.name) || (x.lat != null && kmOf(o, x) < 0.08)) && fold(o.name) !== fold(area))
      stops.push({ name: o.name, lat: o.lat, lng: o.lng, sl: 0, unesco: false, heritage: !!o.historic, web: o.web, src: ["OpenStreetMap"], kind: o.kind, localName: o.en || enLocal ? undefined : true });
  }
  // Restaurants and cafes the guidebooks name (English and local), for cross-checking the map's list.
  const eats = [];
  for (const [v, src] of [[enV, S.enVoy], [lcV, S.lcVoy]]) for (const l of v.listings.filter(l => l.kind === "eat" || l.kind === "drink")) {
    const x = eats.find(y => sameName(l.name, y.name) && (y.lat == null || l.lat == null || kmOf(l, y) < 0.4));
    if (x) { if (!x.src.includes(src)) x.src.push(src); if (x.lat == null && l.lat != null) { x.lat = l.lat; x.lng = l.lng; } }
    else eats.push({ name: l.name, lat: l.lat, lng: l.lng, kind: l.kind, note: l.content.slice(0, 200), src: [src] });
  }
  const sources = [
    { name: S.fame, n: fam.main.length }, { name: S.enVoy, n: enV.listings.length, pages: enV.pages },
    { name: S.lcVoy, n: lcV.listings.length, pages: lcV.pages, none: !localVoy }, { name: S.localWiki, n: stops.filter(x => x.src.includes(S.localWiki)).length, none: !lang },
{ name: "Heritage registers and UNESCO", n: stops.filter(x => x.unesco || x.heritage).length }];
  // Day outs travelers suggest (Wikivoyage "Go next" / "Day trips"), with how famous each is where the fame list has it.
  const next = (await voyageNextPlaces(enV.next, center, UA)).map(x => { const f = (fam.far || []).find(y => (x.wd && y.wd === x.wd) || fold(y.name) === fold(x.name)); return f ? Object.assign(x, { sl: f.sl || 0, unesco: !!f.unesco, heritage: !!f.heritage }, f.kinds ? { kinds: f.kinds } : {}, f.gone ? { gone: true } : {}) : x; });
  // What this city's own travel-guide page says of each place a day out (rule R-37): how often the page links to that
  // place's page (said), and whether that page is a part of this city's own guide ("Sydney/Manly": part).
  farSaid(fam.far, enV);
  // And what kind of page the travel guide files each under (a city, a district, a park; or a country, a region, an airport).
  next.forEach(x => { if (!x.voy) x.voy = x.title || x.name; });
  await voyTypes((fam.far || []).concat(next), UA);
  // And which places lie in a region the guide sends its readers to (read from that region's own guide page).
  const reg = await voyRegions(regionsOf(fam.far, next), UA); farWithin(fam.far, reg.regions);
  lap("next");
  const res = Object.assign({ area, lang, langName: LN, center, sources, stops, eats: eats.slice(0, 150), far: fam.far, next, regions: reg.regions.map(r => r.title), ms: T }, factsMissed ? { factsMissed: true, factsWhy } : {}, reg.missed ? { regionsMissed: true } : {});
  // Keep a full answer for 30 days; an answer missing a source that failed is kept only a day.
  // One whose places a day out could not be read (rule R-37) is asked again after 3 hours: a day without the city's
  // day trips is a long time (live check, Nov 26: Istanbul's guide links were missed on one run in two).
  const ttl = { expirationTtl: fam.farMissed || factsMissed || reg.missed ? 3 * 3600 : (enV.pages && fam.main.length && !mapMissed ? 30 : 1) * 86400 };
  ctx.waitUntil(Promise.all([env.USAGE.put(key, JSON.stringify(res), ttl), placeKey ? env.USAGE.put(placeKey, JSON.stringify(res), ttl) : null]));
  return res;
}

// ---------- Street routes for the day map ----------
const ROUTE_UA = { "user-agent": "Kairoute/1.0 (travel guide; https://gilsonr0566-sys.github.io/Kairoute/)" };
const r5 = n => Math.round(n * 1e5) / 1e5;
// Google/Valhalla encoded polyline (precision 6 for Valhalla) to [lng, lat] pairs
function decodePoly(str, prec) {
  const f = Math.pow(10, prec), out = []; let i = 0, lat = 0, lng = 0;
  while (i < str.length) {
    for (const k of [0, 1]) {
      let sh = 0, res = 0, c;
      do { c = str.charCodeAt(i++) - 63; res |= (c & 31) << sh; sh += 5; } while (c >= 32);
      const d = res & 1 ? ~(res >> 1) : res >> 1;
      if (k === 0) lat += d; else lng += d;
    }
    out.push([r5(lng / f), r5(lat / f)]);
  }
  return out;
}
async function osrmLeg(l) {
  const host = l.m === "car" ? "routed-car/route/v1/driving" : "routed-foot/route/v1/foot";
  const r = await fetch(`https://routing.openstreetmap.de/${host}/${l.a[0]},${l.a[1]};${l.b[0]},${l.b[1]}?overview=full&geometries=geojson&steps=false`, { headers: ROUTE_UA });
  if (!r.ok) throw new Error("osrm " + r.status);
  const j = await r.json(), rt = j.routes && j.routes[0];
  if (!rt || !rt.geometry || rt.geometry.coordinates.length < 2) throw new Error("no route");
  return { c: rt.geometry.coordinates.map(p => [r5(p[0]), r5(p[1])]), km: Math.round(rt.distance) / 1000, min: Math.round(rt.duration / 60), src: "osrm" };
}
async function valhallaLeg(l) {
  const q = { locations: [{ lon: l.a[0], lat: l.a[1] }, { lon: l.b[0], lat: l.b[1] }], costing: l.m === "car" ? "auto" : "pedestrian", directions_type: "none" };
  const r = await fetch("https://valhalla1.openstreetmap.de/route?json=" + encodeURIComponent(JSON.stringify(q)), { headers: ROUTE_UA });
  if (!r.ok) throw new Error("valhalla " + r.status);
  const j = await r.json(), t = j.trip;
  if (!t || !t.legs || !t.legs[0]) throw new Error("no route");
  const c = decodePoly(t.legs[0].shape, 6); if (c.length < 2) throw new Error("no route");
  return { c, km: Math.round(t.summary.length * 1000) / 1000, min: Math.round(t.summary.time / 60), src: "valhalla" };
}
async function routeLeg(l, env, ctx) {
  const key = (await codeKey("leg", [routeLeg, osrmLeg, valhallaLeg, decodePoly, climbOf, along, upDown])) + `${l.m}:${r5(l.a[0])},${r5(l.a[1])};${r5(l.b[0])},${r5(l.b[1])}`;
  const hit = await env.USAGE.get(key, "json"); if (hit) return hit;
  let res = null;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  // OSRM first, then Valhalla, then both again after a pause (each turns away bursts with "429 busy").
  for (const pause of [0, 1200]) {
    if (pause) await wait(pause);
    try { res = await osrmLeg(l); break; } catch (e) { try { res = await valhallaLeg(l); break; } catch (e2) {} }
  }
  if (!res) return null;
  // A walk also carries the metres it climbs and drops (climb.js: free height data along the route's own path), so its
  // time counts the hill (R-33, E48). No height answer: no `up`, and the leg is kept one day only, to be asked again.
  let hill = true;
  if (l.m === "foot") { const cl = await climbOf(res.c).catch(() => null); if (cl) { res.up = cl.up; res.down = cl.down; } else hill = false; }
  ctx.waitUntil(env.USAGE.put(key, JSON.stringify(res), { expirationTtl: (hill ? 90 : 1) * 86400 }));
  return res;
}
