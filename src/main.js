(() => {
"use strict";
// Speed: day plans are kept and reused until something that shapes them changes (see planStore). Any answer from
// the outside world that could change a plan (a guide, restaurants, ratings, weather, opening hours, rides...)
// moves "dataGen" on the moment it arrives; a kept plan is then checked against what it was made from (its city's
// guide, ratings, weather, the rides it used) and reused when none of that changed, so an answer about Barcelona
// never re-plans Naples. Answers that never shape a plan (voice, events, the map's street lines and tiles, group and
// device sync, status) don't count. Every other fetch counts, so a new kind of data is always safe by default.
let planGen = 0, dataGen = 0; // planGen: the traveler changed something; dataGen: an answer arrived
const NOPLAN_URL = /\/(speak|script|voiceplan|events|route|x\/group|status|identify|sync|usage)(\?|$)|\/version\.txt|openfreemap|tiles?\.|\/tiles\/|fonts\.(googleapis|gstatic)|\.(pbf|png|jpe?g|webp|mp3|woff2?)(\?|$)/;
// Class rule "every wait ends" (R-31 in docs/qa/RULES.md): a question to any service gets an answer, an error or a time-out,
// never a spinner that turns for good (client feel test, live app Nov 23: a lookup with no time limit kept "More about
// today" spinning). Every call in the app goes through here, so each one without its own limit gets 60 s (AI writing:
// 120 s). Downloads of the app's own files and media for offline use are left alone (large, and nothing waits on screen).
const FETCH_LIMIT = u => /\.(mp3|pbf|png|jpe?g|webp|woff2?|js|json|html)(\?|$)|openfreemap|tiles?\.|\/tiles\//.test(u) && !/workers\.dev/.test(u) ? 0 : /\/(sample|x\/write|x\/knowhow|identify)(\?|$)|anthropic\.com/.test(u) ? 120000 : 60000;
const fetch = (input, init) => {
  const u = String((input && input.url) || input || ""), lim = FETCH_LIMIT(u);
  if (lim && !(init && init.signal) && !(typeof Request !== "undefined" && input instanceof Request) && typeof AbortSignal !== "undefined" && AbortSignal.timeout) init = Object.assign({}, init, { signal: AbortSignal.timeout(lim) });
  const p = window.fetch(input, init);
  if (NOPLAN_URL.test(u)) return p;
  const bump = v => { dataGen++; return v; };
  const wrap = r => { if (!r || typeof r !== "object") return r; ["json", "text", "blob", "arrayBuffer"].forEach(m => { const f = r[m]; if (typeof f === "function") r[m] = () => f.call(r).then(bump); });
    const c = r.clone; if (typeof c === "function") r.clone = () => wrap(c.call(r)); return r; };
  // A request that failed brought nothing new, so it changes nothing.
  return p.then(r => { dataGen++; return wrap(r); });
};

// ---------- Capabilities (AI + voice) ----------
let sample = null, tts = null;
const cl = window.claude;
if (cl && cl.use) {
  cl.use("sample").then(s => { sample = s; render(); }).catch(() => {});
  cl.use("tts").then(t => { tts = t; if (t) t.onState(({ state }) => { ttsState = state; updateAudioUI(); }); }).catch(() => {});
}
// On the website (no Claude app around it), the AI guide runs on the traveler's own Anthropic key.
const KEY_STORE = "kairoute.key";
const WEB_MODELS = { quick: "claude-haiku-5-5", default: "claude-sonnet-5-5", complex: "claude-sonnet-5-5" };
const getKey = () => { try { return localStorage.getItem(KEY_STORE) || ""; } catch (e) { return ""; } };
const blobB64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(",")[1]); r.onerror = rej; r.readAsDataURL(b); });
async function webSample(prompt, opts = {}) {
  const key = getKey(); if (!key) throw new Error("No AI key");
  const content = [];
  for (const b of opts.images || []) content.push({ type: "image", source: { type: "base64", media_type: b.type || "image/jpeg", data: await blobB64(b) } });
  content.push({ type: "text", text: prompt });
  const resp = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
    body: JSON.stringify({ model: WEB_MODELS[opts.modelTier] || WEB_MODELS.default, max_tokens: 16000, stream: true, messages: [{ role: "user", content }] })
  });
  if (!resp.ok) { let m = resp.status + ""; try { m = (await resp.json()).error.message; } catch (e) {} throw new Error(resp.status === 401 ? "The AI key was not accepted. Check it in Settings." : m); }
  const rd = resp.body.getReader(), dec = new TextDecoder(); let buf = "", text = "", stop = null;
  for (;;) {
    const { done, value } = await rd.read(); if (done) break;
    buf += dec.decode(value, { stream: true });
    let i; while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line.startsWith("data:")) continue;
      let ev; try { ev = JSON.parse(line.slice(5)); } catch (e) { continue; }
      if (ev.type === "content_block_delta" && ev.delta && ev.delta.type === "text_delta") { text += ev.delta.text; if (opts.onText) opts.onText({ text }); }
      else if (ev.type === "message_delta" && ev.delta) stop = ev.delta.stop_reason;
      else if (ev.type === "error") throw new Error((ev.error && ev.error.message) || "AI error");
    }
  }
  return { text, truncated: stop === "max_tokens" };
}
if (!(cl && cl.use) && getKey()) sample = webSample;
// Free test AI: Kairoute's own Cloudflare Worker in front of Workers AI. The site finds it through ai.json.
let freeAI = null; // { url, left, budget }
const blobURL = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = rej; r.readAsDataURL(b); });
// Minimal AI (the helper's mode while Kairoute is being proven): only building a trip from the traveler's words or
// photo ("trip") and writing a city's guide ("guide") use the AI. Other asks are not sent at all; the app carries on
// with its own text and the phone's voice.
async function freeSample(prompt, opts = {}) {
  if (freeAI && freeAI.mode === "minimal" && !["trip", "guide"].includes(opts.purpose)) throw new Error("Kairoute is saving its AI for building trips and guides for now.");
  const images = []; for (const b of opts.images || []) images.push(await blobURL(b));
  const resp = await fetch(freeAI.url + "/sample", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prompt, images, tier: opts.modelTier || "default", purpose: opts.purpose || "" }) });
  if (!resp.ok) { let m = "The AI guide is busy. Try again in a minute."; try { m = (await resp.json()).error || m; } catch (e) {} throw new Error(m); }
  let text = "", stop = null;
  if (/json/.test(resp.headers.get("content-type") || "")) {
    // The Worker answers in one piece (streaming used too much of the free plan's CPU), so show steady progress while we wait.
    const t0 = Date.now(), tick = opts.onText ? setInterval(() => opts.onText({ text: "x".repeat(Math.round((Date.now() - t0) / 1000 * 130)) }), 700) : null;
    try { const j = await resp.json(); text = String(j.text || ""); stop = j.finish || null; } finally { if (tick) clearInterval(tick); }
    if (opts.onText && text) opts.onText({ text });
  } else {
    const rd = resp.body.getReader(), dec = new TextDecoder(); let buf = "";
    for (;;) {
      const { done, value } = await rd.read(); if (done) break;
      buf += dec.decode(value, { stream: true });
      let i; while ((i = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
        if (!line.startsWith("data:")) continue;
        const data = line.slice(5).trim(); if (!data || data === "[DONE]") continue;
        let ev; try { ev = JSON.parse(data); } catch (e) { continue; }
        const ch = ev.choices && ev.choices[0];
        const piece = typeof ev.response === "string" ? ev.response : ch && ch.delta && typeof ch.delta.content === "string" ? ch.delta.content : "";
        if (ch && ch.finish_reason) stop = ch.finish_reason;
        if (piece) { text += piece; if (opts.onText) opts.onText({ text }); }
      }
    }
  }
  if (!text.trim()) throw new Error("The AI guide sent an empty answer. Try again.");
  refreshFreeAI();
  return { text, truncated: stop === "length" };
}
async function refreshFreeAI() {
  if (!freeAI) return;
  try { const st = await (await fetch(freeAI.url + "/status", { cache: "no-store" })).json(); freeAI.left = st.left; freeAI.budget = st.budget; freeAI.mode = st.mode; freeAI.on = st.on !== false; freeAI.caps = st.caps || null; } catch (e) {}
}
async function findFreeAI() {
  if (cl && cl.use) return;
  for (const src of ["ai.json", "https://gilsonr0566-sys.github.io/Kairoute/ai.json"]) {
    try {
      const r = await fetch(src, { cache: "no-store" }); if (!r.ok) continue;
      const j = await r.json(); if (!j || !/^(https:\/\/|http:\/\/localhost)/.test(j.url || "")) continue;
      freeAI = { url: j.url.replace(/\/$/, "") }; await refreshFreeAI();
      if (!getKey()) sample = freeSample;
      if (typeof render === "function") render();
      if (typeof checkSavedCities === "function") checkSavedCities();
      return;
    } catch (e) {}
  }
}
// Anything that asks the helper at start-up (a city's sources and fame list) waits for its address first: asked
// before it was known, a city was marked from a thin fallback for the whole visit and its full sources were never
// fetched or kept for offline (Camp Nou and the Bernabéu went missing with no internet, Nov 16).
let freeAIReady = null;
setTimeout(() => { freeAIReady = findFreeAI(); }, 0);
async function helperKnown() { if (freeAI || navigator.onLine === false) return; for (let i = 0; i < 20 && !freeAIReady; i++) await new Promise(r => setTimeout(r, 10)); if (freeAIReady) await Promise.race([freeAIReady, new Promise(r => setTimeout(r, 5000))]); }
// Inside the Android app, native plugins give us device voices and keep the screen awake on tour.
const NATIVE = (window.Capacitor && window.Capacitor.Plugins) || {};
const nativeTTS = NATIVE.TextToSpeech || null, keepAwake = NATIVE.KeepAwake || null;
let ttsState = "idle", speakingId = null, audioUnavailable = false;

// ---------- Constants ----------
const DAY_TYPES = [
  { key: "land", label: "Sightseeing from my hotel", short: "Land day", icon: "⌂" },
  { key: "arrival", label: "Arriving (flight, train or ship)", short: "Arriving", icon: "↘" },
  { key: "departure", label: "Leaving (flight or train)", short: "Leaving", icon: "↗" },
  { key: "embark", label: "Boarding the cruise", short: "Boarding", icon: "⚓" },
  { key: "port", label: "Cruise port day", short: "In port", icon: "⚓" },
  { key: "sea", label: "Day at sea", short: "At sea", icon: "〰" }
];
// Flying in the day the ship sails: under this many minutes free between the airport and the "be at the terminal
// by" time, the day goes straight to the ship (no sightseeing); see dayWindow.
const STRAIGHT_MIN = 180;
const MODES = { flight: { label: "Flight", list: "airport", clear: 75, need: 180, word: "airport" }, train: { label: "Train", list: "station", clear: 15, need: 30, word: "station" }, ship: { label: "Ship", list: "cruise", clear: 60, need: 60, word: "port" }, ferry: { label: "Ferry", list: "cruise", clear: 20, need: 40, word: "ferry terminal" }, car: { label: "Car or bus", list: "hotel", clear: 10, need: 20, word: "starting point" } };
const INTERESTS = [["history", "History"], ["art", "Art & museums"], ["architecture", "Architecture"], ["food", "Food & markets"], ["views", "Views & nature"], ["churches", "Churches & faith"], ["bible", "Bible sites"], ["shopping", "Shopping"], ["beaches", "Beaches"], ["kids", "Kid-friendly"]];
const INTEREST_WORDS = { history: ["history", "roman", "medieval", "ancient", "war", "castle", "ruins"], art: ["museum", "art", "picasso", "painting", "gallery"], architecture: ["architecture", "gaudí", "gaudi", "house", "façade", "building", "palace"], food: ["market", "food", "tapas"], views: ["view", "park", "hill", "garden", "nature"], churches: ["church", "basilica", "cathedral", "monastery", "chapel", "shrine", "madonna", "synagogue", "mosque", "temple"], bible: ["paul", "apostle", "bible", "biblical", "christian", "saint", "basilica", "church", "cathedral", "monastery"], shopping: ["shop", "market", "street"], beaches: ["beach", "sea"], kids: ["park", "beach", "amusement", "zoo"] };
// Religious sites: places of worship (churches, monasteries, mosques, synagogues...). Ancient ruins of temples
// count as history, not worship. With "Religious sites: Skip them" on a trip, these leave suggestions, except a
// must-see landmark that happens to be religious (e.g. the Sagrada Família) stays as a normal sight.
const RELIGIOUS_RE = /\b(church|cathedral|duomo|cattedrale|catedral|chiesa|iglesia|[eé]glise|kirche|basilica|monaster|chapel|shrine|mosque|synagogue|abbey|convent|sanctuary|pilgrim|religious|holy|parish|agios|agia|panagia|san |santa |saint|st\.? )/i;
// A saint's name alone (San, Santa, Saint, Agios...) is also a street, a town or a shop's name: it counts only when
// the sources don't say the place is something else (Chocolatería San Ginés is a food stop; Agios Nikolaos a town).
const WORSHIP_RE = /\b(church|cathedral|duomo|cattedrale|catedral|chiesa|iglesia|[eé]glise|kirche|basilica|monaster|chapel|shrine|mosque|synagogue|abbey|convent|sanctuary|pilgrim|religious|holy|parish)/i;
const NOT_WORSHIP_KIND = /food|caf[eé]|restaurant|taverna|\bbar\b|chocolat|bakery|shop|market|museum|gallery|\bpark\b|garden|square|plaza|piazza|street|beach|island|village|\btown\b|district|neighbo|quarter|palace|castle|fort|stadium|hotel|harbou?r|port\b|bridge|viewpoint|hill|station/i;
const isReligious = x => { if (!x) return false; const c = x.category || "", t = c + " " + (x.name || "");
  if (/ancient|ruin|archaeolog/i.test(t) || !RELIGIOUS_RE.test(t)) return false;
  // "Holy" in a fort's or palace's name (Fort of the Holy Saviour) doesn't make it a place of worship.
  if ((NOT_WORSHIP_KIND.test(c) || /^(fort|fortress|castle|palace|tower|citadel|gallery|museum|gate|bridge)\b/i.test(x.name || "")) && !WORSHIP_RE.test(t.replace(/\bholy\b/gi, " "))) return false;
  return WORSHIP_RE.test(t) || !NOT_WORSHIP_KIND.test(c); };
const skipReligious = () => P().religious === "off";
// The "Churches & faith" interest: off once the traveler turns it off (noChurches), or when they chose
// interests and it isn't one of them. Then churches leave the app's own picks and the day's fill too; a famous
// must-see stays, and with "Bible sites" on, a church with a real Bible connection stays.
const churchesOff = () => { const p = P(), i = p.interests || []; return !i.includes("churches") && (!!p.noChurches || i.length > 0); };
const religiousOk = x => !isReligious(x) || x.mustSee || (!skipReligious() && (!churchesOff() || ((P().interests || []).includes("bible") && bibleSite(x))));
// After an interest or the religious-sites setting changes: every day drops the app's picks that no longer
// suit (never the traveler's own), and the day is planned again (its fill takes sights that do suit).
function dropUnwanted() {
  let n = 0;
  trip.days.forEach(d => { const c = cityFor(d); if (!c || !Array.isArray(d.selected) || !d.selected.length) return;
    if (d.ready && d.ready.lock) return; // a hearted day is locked: only a time change can change it
    const mine = new Set(d.mine || []), by = new Map(allSites(c).map(x => [x.id, x]));
    const keep = d.selected.filter(id => { const x = by.get(id); return !x || mine.has(id) || religiousOk(x); });
    if (keep.length < d.selected.length) { const was = selKey(d); n += d.selected.length - keep.length; d.selected.filter(id => !keep.includes(id)).forEach(id => offNote(d, by.get(id) || { id }, "Doesn't match the interests you chose", "interest")); d.selected = keep; readyKeep(d, was); if (d.anchor && !keep.includes(d.anchor)) d.anchor = null; } });
  bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map();
  return n;
}
const prefsSig = () => { const p = P(); return [(p.interests || []).slice().sort().join(","), p.noChurches ? 1 : 0, p.religious || ""].join("|"); };
// Quiet places (churches, monasteries, museums...): text first, and audio only once the traveler confirms
// earbuds (a web page can't reliably tell if earbuds are connected). Settings > Quiet places: Automatic, Always, Off.
const isQuietPlace = x => !!x && (isReligious(x) || /museum|gallery|library|crypt|catacomb|tomb|memorial|cemetery/i.test((x.category || "") + " " + (x.name || "")));
const quietOn = x => appSet.quiet === "always" || (appSet.quiet !== "off" && isQuietPlace(x));
let earbudsOkUntil = 0;
// A quiet place whose earbuds haven't been confirmed yet: nothing plays there on its own (arriving on the tour, the next
// part, a spoken nudge), and every Play button asks first, a part's Play as much as the whole stop's.
const quietHold = x => !!x && quietOn(x) && Date.now() > earbudsOkUntil;
// The site a Play button is for: "part:<site>:<k>" is a part of that site.
const playSite = id => { const m = /^part:(.+):\d+$/.exec(String(id)), c = cityFor(day()); return c ? allSites(c).find(x => x.id === (m ? m[1] : id)) : null; };
// The quiet-place line: where the words are to read, as the card shows them.
const quietLine = s => `<p class="banner quiet" role="note">🤫 <span><b>Quiet place.</b> The words are here to read. Audio plays only after you confirm your earbuds are in.</span></p>`;
const DAY_LEN = [[2.5, "Light day", "2½ h"], [4, "Half day", "4 h"], [8, "Full day", "8 h"]];
const QUICK_MEAL = { Lunch: 35, Dinner: 45 };
const MEALS = [
  { label: "Lunch", from: 11 * 60 + 45, to: 14 * 60 + 30, len: 60 },
  { label: "Dinner", from: 18 * 60 + 30, to: 21 * 60, len: 75 }
];

// ---------- State ----------
const cities = { barcelona: SAMPLE_CITY };
const keyOf = s => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
let idSeq = 1;
const NEW_DAY = { date: "", destination: "", type: "land", mode: "flight", time: "", pointIdx: 0, portArrive: "08:00", allAboard: "17:00", tender: false,
  startTime: "09:00", hours: 8, alongWay: true, returnToStart: true, event: "", selected: null, cityKey: null };
function newDay(o) { return Object.assign({ id: "d" + (idSeq++) }, NEW_DAY, o || {}); }
// A trip as this device kept it, as kept in the trips list, as another device sends it or as a group's owner sends it is
// put in the shape every screen reads before anything is shown (R-09; Dec 27 2026, E170: a trip whose days had no way of
// travel stopped the Trip page, Edit this day, Edit itinerary and Download for offline with an error, a day of a kind
// this version doesn't know read "Land day · undefined–NaN:NaN", and an empty slot in the days stopped the trips list).
// Only what is missing or not as the app writes it is set, to what a new day starts with; anything the traveler gave is
// kept as given. A kind of day the app doesn't know, or on an arriving or leaving day a way of travel it doesn't know (or
// none), is never planned on a guess (it may be a day with a ship, a train or a flight): the day keeps what was saved
// (kindLost, modeLost), plans nothing and asks for it (lostWhy) until the traveler chooses it on the Trip page. A port
// day's ship times are never filled in: a day without them plans nothing and asks for them already.
function repairDay(d) {
  if (!d || typeof d !== "object" || Array.isArray(d)) return null;
  if (!DAY_TYPES.some(x => x.key === d.type)) { d.kindLost = typeof d.type === "string" ? d.type.slice(0, 40) : ""; d.type = NEW_DAY.type; }
  if (!MODES[d.mode]) { if ((d.type === "arrival" || d.type === "departure") && d.kindLost == null) d.modeLost = typeof d.mode === "string" ? d.mode.slice(0, 40) : ""; d.mode = NEW_DAY.mode; }
  if (typeof d.startTime !== "string" || !/^\d{1,2}:\d\d(:\d\d)?$/.test(d.startTime)) d.startTime = NEW_DAY.startTime;
  if (d.selected != null && !Array.isArray(d.selected)) d.selected = null; // a sights list it can't read: chosen afresh, as on a new day
  if (d.hours === "" || d.hours == null || typeof d.hours === "boolean" || !Number.isFinite(+d.hours)) d.hours = NEW_DAY.hours; else d.hours = +d.hours;
  for (const k of ["date", "destination", "time"]) if (typeof d[k] !== "string") d[k] = d[k] == null ? "" : String(d[k]);
  // A date not written as the app writes it (2027-06-20), or no real day of the calendar: no date, as a new day has (the
  // day after the one before it, as dates run, sequenceDates), and the words saved are shown beside the date field until
  // the traveler changes the date (never "Invalid Date" or "NaN days").
  const real = /^\d{4}-\d\d-\d\d$/.test(d.date) && Number.isFinite(Date.parse(d.date + "T12:00:00Z")) && new Date(Date.parse(d.date + "T12:00:00Z")).toISOString().slice(0, 10) === d.date;
  if (d.date && !real) { d.dateLost = d.date.slice(0, 40); d.date = ""; }
  if (typeof d.id !== "string" || !d.id) d.id = "d" + (idSeq++);
  return d;
}
function repairDays(t) {
  if (!t || typeof t !== "object") return t;
  t.days = (Array.isArray(t.days) ? t.days : []).map(repairDay).filter(Boolean);
  for (const k of ["lodging", "journal", "legModes"]) if (!t[k] || typeof t[k] !== "object" || Array.isArray(t[k])) t[k] = {};
  if (!t.prefs || typeof t.prefs !== "object" || Array.isArray(t.prefs)) t.prefs = defaultPrefs();
  if (t.name != null && typeof t.name !== "string") t.name = String(t.name);
  if (typeof t.id !== "string" || !t.id) t.id = "t" + Date.now().toString(36);
  if (!Number.isInteger(t.active) || t.active < 0 || t.active >= t.days.length) t.active = 0;
  return t;
}
// What a day was saved with that this version doesn't know, said plainly; "" when nothing (repairDay).
function lostWhy(d) {
  if (!d) return "";
  const q = s => s ? ` ("${s}")` : "";
  if (d.kindLost != null) return `This day was saved as ${d.kindLost ? "a kind of day this version of the app doesn't know" + q(d.kindLost) : "no kind of day"}, so nothing is planned on it on a guess: it may be a day with a ship, a train or a flight. Choose the kind of day in Edit this day.`;
  if (d.modeLost != null && (d.type === "arrival" || d.type === "departure")) return `This day was saved with ${d.modeLost ? "a way of travel this version of the app doesn't know" + q(d.modeLost) : "no way of travel"}, so nothing is planned on it on a guess. Choose the way of travel in Edit this day.`;
  return "";
}
function defaultPrefs() { return { pace: "moderate", walk: "medium", interests: [], travelers: "", access: "none", party: 2, lang: "English", voice: "buttery" }; }
const P = () => Object.assign(defaultPrefs(), trip.prefs || {});
const LANGS = [["English", "en"], ["Spanish", "es"], ["French", "fr"], ["German", "de"], ["Italian", "it"], ["Portuguese", "pt"]];
// Which of the app's languages a piece of text is written in, from its most common small words.
const LANG_WORDS = {
  English: "the and of to in is you that it was for on with as this are from at by his an which its were built here your can".split(" "),
  Spanish: "el la de que y en los las del se por un una con para es su al lo como más pero sus fue este esta".split(" "),
  French: "le la les de des et en un une du est que qui dans pour sur au aux par il ce cette vous était son".split(" "),
  German: "der die das und ist in den von zu mit sich des auf für im dem nicht ein eine als auch es an wurde".split(" "),
  Italian: "il la di che e in un una per del della è con non le dei si al da sono come gli nel alla questo".split(" "),
  Portuguese: "o a de que e do da em um uma para com não os as dos das se por mais foi no na ao você".split(" ")
};
function textLang(text) {
  const words = String(text || "").toLowerCase().match(/[a-zà-öø-ÿ]+/g) || [];
  if (words.length < 30) return null;
  let best = null, top = 0;
  for (const L in LANG_WORDS) { const set = new Set(LANG_WORDS[L]); const n = words.filter(w => set.has(w)).length / words.length; if (n > top) { top = n; best = L; } }
  return best;
}
// True when a guide's narration is in the traveler's language (or too short to tell).
function guideInLang(c, lang) {
  const txt = [...((c && c.sites) || []), ...((c && c.farther) || [])].slice(0, 8).map(x => (x && (x.guide || x.summary)) || "").join(" ");
  const got = textLang(txt); return !got || got === (lang || "English");
}
const langCode = n => (LANGS.find(x => x[0] === n) || LANGS[0])[1];
const VOICES = [["buttery", "Warm"], ["airy", "Light"], ["glassy", "Clear"], ["rounded", "Deep"]];
// Kairoute's guide voices (Richard, Nov 21): free Kokoro voices (Apache 2.0), recorded at build time on GitHub's
// machines (stories/tools/record-scripts.mjs), so the app only ever plays saved files: no AI and no cost when a
// traveler listens. Each entry: setting key, name the traveler sees, description, Kokoro voice the files are made with.
const GUIDES = [
  ["clara", "Clara", "Woman, American, warm", "af_heart"], ["maya", "Maya", "Woman, American, bright", "af_bella"], ["eleanor", "Eleanor", "Woman, British", "bf_emma"],
  ["daniel", "Daniel", "Man, American, calm", "am_michael"], ["henry", "Henry", "Man, British", "bm_george"]];
// A choice of one of the old paid voices (removed Nov 21) moves to the nearest new one.
const GUIDE_WAS = { aurora: "clara", andromeda: "maya", pandora: "eleanor", theia: "eleanor", apollo: "daniel", arcas: "daniel", draco: "henry", hyperion: "henry" };
const guideOf = () => GUIDES.find(g => g[0] === (GUIDE_WAS[appSet.guide] || appSet.guide)) || GUIDES[0];
const guideVoice = () => { const g = guideOf(); return { model: "kokoro", speaker: g[3], key: g[0], name: g[1] }; };
const GUIDE_PACE = 1; // the recordings are made at a guide's pace (Kokoro speed 0.95), so they play as recorded
const ACCESS = [["none", "No special needs"], ["limited", "Limited walking"], ["wheelchair", "Wheelchair or scooter"], ["kids", "Young kids or a stroller"]];
const DOWS = ["Sundays", "Mondays", "Tuesdays", "Wednesdays", "Thursdays", "Fridays", "Saturdays"];
function closedOn(s, iso) { return !!(s && s.closed && iso && siteClosed(s, iso)); } // the one hours reader (features/live.js)
function addDays(iso, n) { const dt = new Date(iso + "T12:00:00Z"); dt.setUTCDate(dt.getUTCDate() + n); return dt.toISOString().slice(0, 10); }
const SAMPLE_ID = "sample-sunprincess-2027";
function sampleTrip() {
  const days = [
    newDay({ date: "2027-06-30", destination: "Athens", type: "arrival", mode: "flight", time: "10:30", hours: 6 }),
    newDay({ date: "2027-07-01", destination: "Athens", type: "land" }),
    newDay({ date: "2027-07-02", destination: "Athens", type: "land" }),
    newDay({ date: "2027-07-03", destination: "Athens", type: "land" }),
    newDay({ date: "2027-07-04", destination: "Athens (Piraeus)", type: "embark", startTime: "09:00", allAboard: "18:30" }),
    newDay({ date: "2027-07-05", destination: "Heraklion, Crete", type: "port", portArrive: "07:00", allAboard: "16:30" }),
    newDay({ date: "2027-07-06", destination: "Kusadasi (Ephesus)", type: "port", portArrive: "09:00", allAboard: "18:30" }),
    newDay({ date: "2027-07-07", destination: "Santorini", type: "port", portArrive: "07:00", allAboard: "20:30", tender: true }),
    newDay({ date: "2027-07-08", destination: "Mykonos", type: "port", portArrive: "08:00", allAboard: "20:30" }),
    newDay({ date: "2027-07-09", destination: "Chania, Crete", type: "port", portArrive: "08:00", allAboard: "17:30" }),
    newDay({ date: "2027-07-10", destination: "At sea", type: "sea" }),
    newDay({ date: "2027-07-11", destination: "Messina, Sicily", type: "port", portArrive: "08:00", allAboard: "17:30" }),
    newDay({ date: "2027-07-12", destination: "Naples", type: "port", portArrive: "07:00", allAboard: "18:30" }),
    newDay({ date: "2027-07-13", destination: "Civitavecchia (Rome)", type: "port", portArrive: "07:00", allAboard: "20:30" }),
    newDay({ date: "2027-07-14", destination: "At sea", type: "sea" }),
    newDay({ date: "2027-07-15", destination: "Barcelona", type: "arrival", mode: "ship", time: "07:00", hours: 9, pointIdx: 0, pointPicked: true, cityKey: "barcelona", selected: ["gothic", "rambla", "smdm", "picasso", "born"] }),
    newDay({ date: "2027-07-16", destination: "Barcelona", type: "land", cityKey: "barcelona", selected: ["sagrada", "santpau", "batllo", "pedrera", "gracia"] }),
    newDay({ date: "2027-07-17", destination: "Barcelona", type: "land", cityKey: "barcelona", startTime: "09:30", hours: 7, selected: ["montserrat"] }),
    newDay({ date: "2027-07-18", destination: "Barcelona", type: "departure", mode: "train", time: "13:00", startTime: "09:00", cityKey: "barcelona", pointPicked: true, selected: ["parkguell"] }),
    newDay({ date: "2027-07-18", destination: "Madrid", type: "arrival", mode: "train", time: "15:45", hours: 5, pointPicked: true }),
    newDay({ date: "2027-07-19", destination: "Madrid", type: "land" }),
    newDay({ date: "2027-07-20", destination: "Madrid", type: "departure", mode: "flight", time: "16:00", startTime: "09:00", pointPicked: true })
  ];
  return { id: SAMPLE_ID, name: "Athens, Sun Princess cruise, Barcelona & Madrid", active: 15, style: "mix", prefs: Object.assign(defaultPrefs(), { interests: ["bible", "churches"] }), lodging: { barcelona: { idx: 0 } }, days, sample: true };
}
// The example trip as the app itself puts it on a device: called an example (it is nobody's booking), and marked
// unopened until the traveler opens it, so Home never says "pick up where you left off" for a trip they never started.
const exampleTrip = opened => Object.assign(sampleTrip(), { example: true }, opened ? {} : { unopened: true });
let trip = sampleTrip();
let library = [];
let view = "lobby", siteFilter = "all", busy = null, aiError = "", tripText = "";
let resetAsk = false, tourTimer = null, delAsk = null, renameId = null;
let seedSave = null; // see seedPicks
let wiz = null, cdTimer = null, cdPreview = null, cdSpoken = false, cdWhere = null, cdWhereDay = null; // cdWhereDay: the day the spot was chosen on (E209)
const translations = {};
const deeper = {}, answers = {};
try {
  const saved = JSON.parse(localStorage.getItem("wayside.trip2") || "null");
  const savedCities = JSON.parse(localStorage.getItem("wayside.cities") || "null");
  if (savedCities) {
    for (const k in savedCities) { const c = savedCities[k]; if (c && c.ai && !guideInLang(c, c.lang)) delete savedCities[k]; } // an older build could come back in the wrong language
    for (const k in savedCities) if (!recheckSaved(savedCities[k])) delete savedCities[k]; // R-30: saved content passes today's rules every time it is opened
    Object.assign(cities, savedCities, { barcelona: SAMPLE_CITY });
  }
  if (saved && saved.days && saved.days.length) { idSeq = 1000; trip = repairDays(saved); if (!trip.days.length) trip = sampleTrip(); }
  library = JSON.parse(localStorage.getItem("wayside.library") || "[]") || [];
  if (!Array.isArray(library)) library = []; library = library.filter(x => x && typeof x === "object" && x.trip && typeof x.trip === "object");
  // A kept trip saved without its id takes its list entry's, and an entry without one its trip's: the trips list opens a
  // kept trip by it (E170: else its Open button did nothing).
  library.forEach(x => { const t = x.trip; if ((typeof t.id !== "string" || !t.id) && typeof x.id === "string" && x.id) t.id = x.id; repairDays(t); if (typeof x.id !== "string" || !x.id) x.id = t.id; });
} catch (e) {}
// A device with no trip saved yet (a first-time traveler): the example trip goes in front, as an example.
const firstRun = (() => { try { return !localStorage.getItem("wayside.trip2") && !library.length; } catch (e) { return false; } })();
// The old example trip had placeholder cruise ports; swap it for the real Sun Princess sailing.
if (trip.id === "sample") trip = sampleTrip();
library = library.filter(x => x.id !== "sample");
// Richard wants St Paul and St John sites on his trip: switch the Bible interest on once.
try { if (!localStorage.getItem("kairoute.bible1")) { localStorage.setItem("kairoute.bible1", "1"); [trip, ...library.map(x => x.trip)].forEach(t => { if (t && t.id === SAMPLE_ID) { t.prefs = Object.assign(defaultPrefs(), t.prefs || {}); ["bible", "churches"].forEach(k => { if (!t.prefs.interests.includes(k)) t.prefs.interests.push(k); }); } }); } } catch (e) {}
// One time: put Richard's real Sun Princess trip in front, so nobody keeps working from an older, wrong reading of it.
try {
  if (!localStorage.getItem("kairoute.sunprincess1")) {
    localStorage.setItem("kairoute.sunprincess1", "1");
    library.forEach(x => { if (x.id !== SAMPLE_ID && /athens|sun princess|barcelona|madrid/i.test(x.name || "") && !x.trip.archived) x.trip.archived = true; });
    if (trip.id !== SAMPLE_ID) { if (/athens|sun princess|barcelona|madrid/i.test(trip.name || "")) trip.archived = true; const e = library.find(x => x.id === trip.id); if (e) e.trip = trip; else if (!trip.placeholder) library.unshift({ id: trip.id, name: trip.name || "Trip", updated: Date.now() - 1000, trip }); }
    trip = sampleTrip(); save();
  }
} catch (e) {}
if (firstRun && trip.id === SAMPLE_ID && !trip.example) { trip = exampleTrip(); save(); }
if (!trip.prefs) trip.prefs = defaultPrefs();
// One time: trips planned before the no-repeats rule had the same sights on every day in a city. Spread them out.
function spreadPicks(t) {
  const seen = {};
  t.days.forEach(d => {
    const k = d.cityKey || keyOf(d.destination); if (!d.selected || !k) return;
    seen[k] = seen[k] || new Set();
    const keep = d.selected.filter(id => !seen[k].has(id));
    if (keep.length < d.selected.length) { const was = selKey(d); d.selected.filter(id => !keep.includes(id)).forEach(id => { try { offNote(d, { id, name: (d.pickNames || {})[id] || id }, "Already planned on another day", "fit"); } catch (e) {} }); d.selected = keep; readyKeep(d, was); d.respread = true; }
    keep.forEach(id => seen[k].add(id));
  });
}
try { if (!localStorage.getItem("kairoute.spread1")) { localStorage.setItem("kairoute.spread1", "1"); spreadPicks(trip); library.forEach(x => { if (x.trip && x.trip !== trip) spreadPicks(x.trip); }); } } catch (e) {}
// One time per trip: put dates in order on trips planned before dates were checked (for example a new trip
// where every day came back as the same date).
try { [trip, ...library.map(x => x.trip)].forEach(t => { if (t && Array.isArray(t.days) && !t.datesChecked) { sequenceDates(t.days); t.datesChecked = 1; } }); } catch (e) {}
if (!trip.id) trip.id = "t" + Date.now();
function storeInLibrary() {
  if (trip.placeholder) return;
  const i = library.findIndex(x => x.id === trip.id);
  const entry = { id: trip.id, name: trip.name || tripName(trip), updated: Date.now(), trip };
  if (i >= 0 && library[i].stamps) entry.stamps = library[i].stamps;
  if (i >= 0 && library[i].sums) entry.sums = library[i].sums;
  if (i >= 0) library[i] = entry; else library.unshift(entry);
}
function tripName(t) {
  const names = []; t.days.forEach(d => { if (d.type !== "sea" && d.type !== "port" && d.destination && !names.includes(d.destination)) names.push(d.destination); });
  return names.slice(0, 4).join(", ") || "New trip";
}
function save() {
  tidyDests(trip);
  try {
    storeInLibrary();
    localStorage.setItem("wayside.trip2", JSON.stringify(trip));
    localStorage.setItem("wayside.library", JSON.stringify(library));
    const gen = {}; for (const k in cities) if (k !== "barcelona" && !cities[k].builtin) gen[k] = cities[k];
    localStorage.setItem("wayside.cities", JSON.stringify(gen));
  } catch (e) {}
  try { syncSoon(); } catch (e) {} // (not ready yet while the app is still starting up)
}
// ---- Sync between devices ----
// Turning sync on gives a short code; typing that code on another device links it. Every trip (with its journal)
// and the city guides built for them then stay the same on all linked devices. Each trip carries the time it last
// really changed, so when two devices edit, the newer copy of each trip wins, and a deleted trip stays deleted.
const SYNC_KEY = "kairoute.sync", TOMB_KEY = "kairoute.deleted";
let syncTimer = null, syncBusy = false, syncNote = "", syncJoin = null, applyingSync = false;
const syncSt = () => { try { return JSON.parse(localStorage.getItem(SYNC_KEY) || "null"); } catch (e) { return null; } };
const syncSet = v => { try { if (v) localStorage.setItem(SYNC_KEY, JSON.stringify(v)); else localStorage.removeItem(SYNC_KEY); } catch (e) {} };
const tombs = () => { try { return JSON.parse(localStorage.getItem(TOMB_KEY) || "{}") || {}; } catch (e) { return {}; } };
// A trip syncs in parts (its settings, the order of its days, each day, each journal entry), each stamped with the
// time it last really changed. When the phone edits one day and the computer another, both edits survive; when
// both edit the same part, the newer edit wins. Which day is open and a tour in progress stay on each device.
const LOCAL_ONLY = ["days", "journal", "active", "tour"];
function tripParts(x) {
  const t = x.trip, out = {}, meta = {};
  for (const k in t) if (!LOCAL_ONLY.includes(k)) meta[k] = t[k];
  out.m = JSON.stringify([x.name || "", meta]);
  (t.days || []).forEach(d => { if (!d.id) d.id = "d" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); out["d:" + d.id] = JSON.stringify(d); });
  out.o = JSON.stringify((t.days || []).map(d => d.id));
  for (const k in t.journal || {}) out["j:" + k] = JSON.stringify(t.journal[k]);
  return out;
}
// Each part's fingerprint is saved with the trip, so a change is noticed even if the app was closed and
// reopened in between (an edit made right after opening the app still counts as the newest).
const fp = t => { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36) + t.length.toString(36); };
function markChanges() {
  const now = Date.now();
  library.forEach(x => {
    const parts = tripParts(x), first = !x.sums; x.stamps = x.stamps || {}; x.sums = x.sums || {};
    for (const k in parts) { const f = fp(parts[k]); if (x.sums[k] !== f) { x.stamps[k] = first ? x.stamps[k] || 1 : now; x.sums[k] = f; } }
  });
}
function syncPayload() {
  if (trip && trip.days && trip.days.length) storeInLibrary();
  markChanges();
  const gen = {}; for (const k in cities) if (k !== "barcelona" && !cities[k].builtin) gen[k] = cities[k];
  return { v: 2, library: library.map(x => ({ id: x.id, name: x.name, updated: x.updated, stamps: x.stamps || {}, trip: x.trip })), deleted: tombs(), cities: gen };
}
const lastChange = x => Math.max(1, ...Object.values(x.stamps || {}));
// Part by part, the newer edit wins (on a tie, the linked copy when this device has just been linked).
function mergeTrip(L, R, preferRemote) {
  const pl = tripParts(L), pr = tripParts(R), sl = L.stamps || {}, sr = R.stamps || {}, S = {};
  const win = k => { const a = sl[k] || 0, b = sr[k] || 0; if (!(k in pr)) return "L"; if (!(k in pl)) return "R"; return b > a || (b === a && preferRemote) ? "R" : "L"; };
  const pick = (k, lv, rv) => { const w = win(k); S[k] = Math.max(sl[k] || 0, sr[k] || 0); return w === "R" ? rv : lv; };
  const t = {}, mw = pick("m", L.trip, R.trip);
  for (const k in mw) if (!LOCAL_ONLY.includes(k)) t[k] = JSON.parse(JSON.stringify(mw[k]));
  const name = win("m") === "R" ? R.name : L.name;
  const byId = (tr, id) => (tr.days || []).find(d => d.id === id);
  const order = JSON.parse(pick("o", pl.o, pr.o));
  t.days = order.map(id => { const k = "d:" + id, a = byId(L.trip, id), b = byId(R.trip, id); return JSON.parse(JSON.stringify(a && b ? pick(k, a, b) : (S[k] = Math.max(sl[k] || 0, sr[k] || 0), a || b))); }).filter(Boolean);
  t.journal = {};
  new Set([...Object.keys(L.trip.journal || {}), ...Object.keys(R.trip.journal || {})]).forEach(k => { const a = (L.trip.journal || {})[k], b = (R.trip.journal || {})[k]; t.journal[k] = a && b ? pick("j:" + k, a, b) : (S["j:" + k] = Math.max(sl["j:" + k] || 0, sr["j:" + k] || 0), a || b); });
  t.active = Math.min(L.trip.active || 0, Math.max(0, t.days.length - 1)); if (L.trip.tour) t.tour = L.trip.tour;
  return { id: L.id, name, updated: Math.max(L.updated || 0, R.updated || 0), stamps: S, trip: t };
}
// Trips deleted after their last change stay deleted; city guides are added, never removed.
function syncMerge(data, preferRemote) {
  if (!data || !Array.isArray(data.library)) return false;
  const dead = Object.assign({}, data.deleted || {}), mine = tombs(); for (const k in mine) dead[k] = Math.max(dead[k] || 0, mine[k]);
  try { localStorage.setItem(TOMB_KEY, JSON.stringify(dead)); } catch (e) {}
  if (trip && trip.days && trip.days.length) storeInLibrary();
  markChanges();
  let changed = false;
  for (const r0 of data.library) {
    if (!r0 || !r0.id || !r0.trip || !Array.isArray(r0.trip.days)) continue;
    r0.trip = repairDays(r0.trip);
    const r = r0.stamps ? r0 : Object.assign({}, r0, { stamps: {} }); // copies saved before part stamps: every part counts as old
    const i = library.findIndex(x => x.id === r.id);
    if (i < 0) { library.push(r); changed = true; continue; }
    const L = library[i], before = JSON.stringify([L.name, L.trip]);
    // Linking a device that planned the same trip differently on its own: keep this device's version as a copy,
    // so nothing anyone planned is ever lost.
    if (preferRemote && lastChange(L) <= 1 && lastChange(r) <= 1) {
      const strip = tr => JSON.stringify([tr.days, tr.journal]);
      if (strip(L.trip) !== strip(r.trip) && !L.trip.placeholder) { const copy = JSON.parse(JSON.stringify(L)); copy.id = "t" + Date.now().toString(36); copy.trip.id = copy.id; copy.name = (L.name || tripName(L.trip)) + " (from this device)"; copy.trip.name = copy.name; copy.stamps = { m: Date.now() }; library.push(copy); }
    }
    const M = mergeTrip(L, r, preferRemote);
    library[i] = M; if (JSON.stringify([M.name, M.trip]) !== before) changed = true;
  }
  const n0 = library.length; library = library.filter(x => !(dead[x.id] && dead[x.id] >= lastChange(x))); if (library.length !== n0) changed = true;
  for (const k in data.cities || {}) if (!cities[k] && data.cities[k] && Array.isArray(data.cities[k].sites)) { cities[k] = data.cities[k]; changed = true; }
  library.forEach(x => { const parts = tripParts(x); x.sums = {}; for (const k in parts) x.sums[k] = fp(parts[k]); x.stamps = x.stamps || {}; });
  if (changed) {
    const cur = library.find(x => x.id === trip.id);
    if (cur) trip = cur.trip;
    else if (!trip.placeholder) { const nx = library.filter(y => !y.trip.archived).sort((a, b) => b.updated - a.updated)[0]; trip = nx ? nx.trip : Object.assign(sampleTrip(), { placeholder: true }); }
    if (!trip.prefs) trip.prefs = defaultPrefs();
    applyingSync = true; save(); applyingSync = false;
    bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map();
    if (!wiz && view !== "tour" && !(document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) { redrawStill(); }
  }
  return changed;
}
async function syncCall(body) {
  if (!freeAI) throw new Error("offline");
  const r = await fetch(freeAI.url + "/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => null);
  return { status: r.status, j };
}
function syncSoon() {
  if (applyingSync || !syncSt() || typeof window === "undefined") return;
  clearTimeout(syncTimer); syncTimer = setTimeout(syncPush, 2500);
}
async function syncPush() {
  const st = syncSt(); if (!st || syncBusy) return; if (navigator.onLine === false) return;
  syncBusy = true;
  try {
    for (let t = 0; t < 3; t++) {
      const { status, j } = await syncCall({ op: "put", code: st.code, base: st.rev, data: syncPayload() });
      if (status === 200 && j) { st.rev = j.rev; st.at = Date.now(); syncSet(st); break; }
      if (status === 409 && j) { syncMerge(j.data); st.rev = j.rev; syncSet(st); continue; }
      if (status === 404) { syncNote = "This sync code no longer exists, so sync is off on this device."; syncSet(null); render(); }
      break;
    }
  } catch (e) {} finally { syncBusy = false; }
}
async function syncPull() {
  const st = syncSt(); if (!st || syncBusy || navigator.onLine === false) return;
  syncBusy = true; let push = false;
  try {
    const m = await syncCall({ op: "rev", code: st.code });
    if (m.status === 404) { syncNote = "This sync code no longer exists, so sync is off on this device."; syncSet(null); render(); return; }
    if (m.status === 200 && m.j && m.j.rev !== st.rev) {
      const g = await syncCall({ op: "get", code: st.code });
      if (g.status === 200 && g.j) { syncMerge(g.j.data); st.rev = g.j.rev; st.at = Date.now(); syncSet(st);
        // This device had newer changes of its own: send them on.
        const pay = syncPayload(); push = pay.library.some(x => { const r = (g.j.data.library || []).find(y => y.id === x.id); if (!r) return true; const rs = r.stamps || {}; return Object.keys(x.stamps || {}).some(k => (x.stamps[k] || 0) > (rs[k] || 0)); }); }
    } else if (m.status === 200) { st.at = Date.now(); syncSet(st); }
  } catch (e) {} finally { syncBusy = false; }
  if (push) syncPush();
}
async function syncStart() {
  syncNote = ""; syncBusy = true; render();
  try { const { status, j } = await syncCall({ op: "new", data: syncPayload() }); if (status === 200 && j && j.code) syncSet({ code: j.code, rev: j.rev, at: Date.now() }); else syncNote = "Sync couldn't start just now. Try again in a minute."; }
  catch (e) { syncNote = netWhy("Sync", "Syncing"); }
  syncBusy = false; render();
}
async function syncLink() {
  // Typed or pasted in any form: spaces, dashes, lower case, or inside a longer message ("My code is k7mq-4rx2").
  const raw = String(((document.getElementById("sync-code") || {}).value) || "").toUpperCase();
  let code = raw.replace(/[^A-Z0-9]/g, "");
  if (code.length !== 8) { const m = raw.match(/\b([A-Z0-9]{4})[\s\-–]*([A-Z0-9]{4})\b/); if (m) code = m[1] + m[2]; }
  if (code.length !== 8) { syncNote = "A sync code has 8 letters and numbers, like K7MQ-4RX2."; render(); return; }
  syncNote = ""; syncBusy = true; render();
  try {
    const g = await syncCall({ op: "get", code });
    if (g.status === 200 && g.j) { syncBusy = false; syncSet({ code, rev: g.j.rev, at: Date.now() }); syncMerge(g.j.data, true); syncJoin = null; syncNote = "Linked. Your trips now match your other device."; syncPush(); }
    else syncNote = g.status === 404 ? "That code wasn't found. Check it on your other device (Settings > Connect another device)." : g.status === 429 ? "Too many tries today. Try again tomorrow." : "Sync couldn't connect just now. Try again in a minute.";
  } catch (e) { syncNote = netWhy("Linking", "Linking"); }
  syncBusy = false; render();
}
const fmtCode = c => c ? c.slice(0, 4) + "-" + c.slice(4) : "";
function syncCard() {
  const st = syncSt();
  return `<div class="card" id="synccard"><h3>Connect another device</h3>
    ${st ? `<p class="lede">On. Your trips and journal stay the same on every device linked with this code:</p><p class="synccode" aria-label="Sync code">${esc(fmtCode(st.code))}</p>
      <p class="lede small">On your other phone, tablet or computer: open Kairoute, go to Settings > Connect another device, tap "I have a code" and type it in.${st.at ? " Last synced " + esc(new Date(st.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })) + "." : ""}</p>
      <div class="actions"><button class="btn ghost small" data-act="syncnow" ${syncBusy ? "disabled" : ""}>Sync now</button><button class="btn ghost small" data-act="syncoff">Stop syncing on this device</button></div>`
    : `<p class="lede">Plan on your phone, see it on your tablet or computer. Tap Get my code on one device, then tap I have a code on the other and type it in. No account or password.</p>
      ${syncJoin ? `<div class="syncjoin"><label for="sync-code">Type or paste the code from your other device</label><input id="sync-code" type="text" inputmode="text" autocapitalize="characters" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="K7MQ-4RX2" enterkeyhint="go"><button class="btn" data-act="synclink" ${syncBusy ? "disabled" : ""}>${syncBusy ? "Linking…" : "Link this device"}</button></div><p class="lede small">Your synced trips come to this device. Any other trips already here are kept and shared too.</p>`
        : `<div class="actions"><button class="btn" data-act="syncstart" ${syncBusy ? "disabled" : ""}>${syncBusy ? "Getting a code…" : "Get my code"}</button><button class="btn ghost" data-act="syncjoin">I have a code</button></div>`}`}
    ${syncNote ? `<p class="banner" role="status">${esc(syncNote)}</p>` : ""}</div>`;
}
if (typeof window !== "undefined") {
  setTimeout(syncPull, 2500);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") syncPull(); else if (syncTimer) { clearTimeout(syncTimer); syncPush(); } });
  window.addEventListener("online", () => setTimeout(() => { syncPull(); syncPush(); }, 2000));
  setInterval(() => { if (document.visibilityState === "visible") syncPull(); }, 20000);
}
const day = () => trip.days[trip.active];
// Match the day's city to a guide, forgiving extra words like "Barcelona, Spain" or "Kusadasi (Ephesus) Turkey".
function looseKey(dest) {
  const dk = " " + keyOf(dest) + " "; if (dk.trim().length < 3) return null;
  return Object.keys(cities).filter(k => !k.includes("|") && k.length > 2).sort((a, b) => b.length - a.length).find(k => dk.includes(" " + k + " ")) || null;
}
const cityKeyFor = d => d.cityKey && cities[d.cityKey] ? d.cityKey : (cities[keyOf(d.destination)] ? keyOf(d.destination) : looseKey(d.destination));
const cityFor = d => { const k = cityKeyFor(d), c = k ? cities[k] : null; if (c && typeof scriptStops === "function") scriptStops(c); if (c && typeof fillsEarly === "function") fillsEarly(c); return c; }; // a stop with a hand-written script gets it (stop-scripts.js)
// A port day the traveler spends on the ship ("Staying on board", set in the trip setup or on the day) is planned
// like a day at sea: no shore plan, no countdown or ship-time alerts, no tour day (pricing counts tourDay only).
// A day ashore from a ship whose times the traveler hasn't given yet (planned on estimated times).
const estShip = d => !!d && !!d.estimated && /port|embark/.test(d.type || "") && !noShore(d);
const noShore = d => !!d && (d.type === "sea" || (d.type === "port" && !!d.aboard));
const tourDay = d => !!d && !noShore(d);
// Days that end at a ship, train or plane: no leeway past the "be there by" time.
const hardEnd = d => !!d && (d.type === "port" || d.type === "embark" || d.type === "departure");
// On a boarding or leaving day, a sight is only offered when it is close to where the day starts or to the
// terminal, station or airport (never a day trip): the bags and the departure come first.
// A boarding or leaving day later in the same city keeps a few sights near its hotel or terminal for itself, so the
// earlier days' optional extras don't use up every nearby sight and leave the last morning empty. About one sight
// per two hours before the bags and the ride (at most 3); the traveler's own picks are never affected.
function leavingReserve(d, city) {
  const out = new Set(), i = trip.days.indexOf(d); if (i < 0 || !city) return out;
  const taken = {}, ints = interestWords();
  trip.days.forEach(o => { if (cityFor(o) === city) (o.selected || []).forEach(id => { taken[id] = 1; }); });
  trip.days.slice(i + 1).forEach(o => {
    if ((o.type !== "embark" && o.type !== "departure") || cityFor(o) !== city || (Array.isArray(o.selected) && o.selected.length && !o.autoEmpty) || clearedByYou(o)) return;
    let w = null; try { w = dayWindow(o, city); } catch (e) {} if (!w || w.error) return;
    const n = Math.max(0, Math.min(3, Math.floor((w.endBy - w.start - 75) / 120))); if (!n) return;
    const sc = x => (x.mustSee ? 3 : 1) * fameW(x) * (1 + 0.4 * ints.reduce((a, k) => a + ((x.category + " " + x.summary).toLowerCase().includes(k) ? 1 : 0), 0));
    (city.sites || []).filter(x => !x.quick && !taken[x.id] && !(o.selected || []).includes(x.id) && !out.has(x.id) && religiousOk(x) && nearLeaving(x, w) && !closedForDay(x, o, w))
      .sort((a, b) => sc(b) - sc(a)).slice(0, n).forEach(x => out.add(x.id));
  });
  return out;
}
function nearLeaving(x, w) { if (!x || x.far || !w || !w.head) return false; const a = w.head[w.head.length - 1], z = w.tail[w.tail.length - 1]; return (a && hav(x, a) <= 4) || (z && hav(x, z) <= 4); }
function placeLabel(d) { return d.type === "sea" ? "At sea" : d.type === "port" && d.aboard ? (mainPlace(d) || "Port") + ", staying aboard" : mainPlace(d); }
// A day's place is stored by its real name. Itineraries often add side places in brackets ("Naples (Capri,
// Sorrento)", "Kusadasi (Ephesus)"), which then showed as the port's name and the day's title, promising places
// the plan may not include. Once the day is tied to its guide, the place is kept as the guide's plain name
// ("Naples", "Rome") and the start point names the terminal. Without a guide yet the words stay as typed (they
// say which guide to build) and every screen shows the plain name (mainPlace).
function tidyDests(t) {
  let n = 0; const norm = x => String(x || "").toLowerCase().replace(/[^a-z0-9\u00c0-\u024f]+/g, " ").trim();
  try { if (typeof ensureBuiltins === "function") ensureBuiltins(); try { for (const k in cities) { const c = cities[k]; if (c && (c.ddV !== DEDUPE_V || (c.jdV || "") !== judgedSig())) { if (c.ddV && c.ddV < 5) dropSourceIds(c); if (c.ddV && undoMerges(c, k)) n++; if (dedupeSites(c)) n++; c.ddV = DEDUPE_V; c.jdV = judgedSig(); } } } catch (e) {} /* not yet set up while the app first loads: render does it */ (t && t.days || []).forEach(d => {
    if (!d || d.type === "sea") return;
    // A day name that is just the place as the itinerary wrote it ("Naples, Amalfi, Pompeii") was never typed by
    // the traveler: it goes, so the day shows the plain destination. Names the traveler typed are kept.
    if (d.title && !d.titleTyped && (norm(d.title) === norm(d.destination) || norm(d.title) === norm(d.destOrig))) { delete d.title; n++; }
    // A pick of a sight that was folded into another (two names for one place, or a part of a bigger place) now
    // points at the sight that stayed.
    if (Array.isArray(d.selected) && d.selected.length && typeof cityFor === "function") { const c = cityFor(d); if (c) { const all = allSites(c), ids = new Set(all.map(x => x.id));
      if (d.selected.some(id => !ids.has(id))) { const to = id => { if (ids.has(id)) return id; const h = all.find(x => (x.alias || []).includes(id)); return h ? h.id : id; };
        const nx = [...new Set(d.selected.map(to))]; if (nx.join() !== d.selected.join()) { const was = selKey(d); d.selected = nx; readyKeep(d, was); if (Array.isArray(d.mine)) d.mine = [...new Set(d.mine.map(to))]; if (d.anchor) d.anchor = to(d.anchor); n++; } } } }
    // Lists of places ("Naples, Amalfi, Pompeii", "Naples (Capri, Sorrento)", "Rome & Vatican") become the guide's
    // plain name once the day is tied to its guide; the words as written are kept in destOrig.
    if (!/[(),&\/+]| and /i.test(d.destination || "")) return; const k = cityKeyFor(d); if (!k) return;
    const plain = (() => { d.cityKey = k; return mainPlace(d); })(); if (!plain || norm(plain) === norm(d.destination)) return;
    d.destOrig = d.destOrig || d.destination; d.destination = plain; n++; }); } catch (e) {}
  return n;
}
try { [trip, ...library.map(x => x.trip)].forEach(tidyDests); } catch (e) {}
const typeInfo = t => DAY_TYPES.find(x => x.key === t) || DAY_TYPES[0];
// A day's kind as shown: a day saved as a kind of day this version doesn't know says so, never "Land day" (E170).
const KIND_LOST = { key: "land", label: "Kind of day not known", short: "Kind of day not known", icon: "?" };
const kindOf = d => d && d.kindLost != null ? KIND_LOST : typeInfo(d && d.type);

// ---------- Helpers ----------
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const toMin = t => { if (!t) return NaN; const [h, m] = t.split(":").map(Number); return h * 60 + (m || 0); };
const fmt = m => { m = Math.round(m); const h = ((Math.floor(m / 60) % 24) + 24) % 24, mm = ((m % 60) + 60) % 60; return String(h).padStart(2, "0") + ":" + String(mm).padStart(2, "0"); };
const dur = m => { m = Math.round(m); if (m < 60) return m + " min"; const h = Math.floor(m / 60), r = m % 60; return h + " h" + (r ? " " + r + " min" : ""); };
// Dates are formatted thousands of times a screen; the browser's formatter is slow, so each answer is kept.
const dateFmt = (opts) => { const f = new Intl.DateTimeFormat("en-US", Object.assign({ timeZone: "UTC" }, opts)), memo = new Map();
  return iso => { if (!iso) return ""; let v = memo.get(iso); if (v === undefined) { const dt = new Date(iso + "T12:00:00Z"); v = isNaN(dt) ? "Invalid Date" : f.format(dt); memo.set(iso, v); } return v; }; };
const fmtDate = dateFmt({ month: "short", day: "numeric" });
const fmtDow = dateFmt({ weekday: "short" });
const havR = x => x * Math.PI / 180;
function hav(a, b) { // straight-line km (the helper is made once, not on every call: this runs millions of times)
  const dLa = havR(b.lat - a.lat), dLo = havR(b.lng - a.lng);
  const h = Math.sin(dLa / 2) ** 2 + Math.cos(havR(a.lat)) * Math.cos(havR(b.lat)) * Math.sin(dLo / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
const WALK_LIMIT = { low: 0.8, medium: 1.7, high: 3.2 }, WALK_EITHER = 4; // straight-line km; medium keeps each walk to about 30 minutes, as promised in setup
const PACE = { relaxed: 1.2, moderate: 1, packed: 0.85 };
function travel(a, b) {
  const d = hav(a, b);
  const lim = WALK_LIMIT[(trip.prefs && trip.prefs.walk) || "medium"];
  const speed = trip.prefs && trip.prefs.walk === "low" ? 3.6 : 4.5;
  if (d < 0.02) return { mode: "walk", how: "Walk", km: 0, min: 0 }; // the same place: no time
  // Walk or ride is the traveler's choice on any leg from 600 m to 4 km (Richard, Nov 16: a 15-minute walk could be a
  // 5-minute taxi, and a ride across town could be a walk): the leg offers both, and the one chosen is kept.
  const walkMin = Math.max(2, Math.round(d * 1.3 / speed * 60)), either = d >= 0.6 && d <= WALK_EITHER, want = either && trip.legModes ? trip.legModes[pairKey(a, b)] : null;
  if (d <= lim ? !want || want === "walk" : want === "walk") { const w = { mode: "walk", how: "Walk", km: d * 1.3, min: walkMin };
    if (!either) return w; const r = roadGuess(d); return Object.assign(w, { key: pairKey(a, b), choice: "walk", road: r.min, choices: [{ id: "walk", label: "Walk", min: walkMin, kind: "walk" }, { id: "taxi", label: "Taxi or car", min: r.min, kind: "car" }] }); }
  if (d <= 6) return rideLeg(a, b, roadGuess(d), false, either ? walkMin : 0);
  if (d <= 15) return rideLeg(a, b, roadGuess(d), b.backToShip);
  let leg = roadGuess(d);
  // A day trip's own note says how long the trip really takes ("1 hour on the Circumvesuviana train", "60-75 min"):
  // the slowest time it names, plus getting to the station or pier, wins over the estimate.
  const said = Math.max(saidMin(a), saidMin(b));
  if (said && !(saidMin(a) && saidMin(b))) leg = Object.assign(leg, { min: Math.max(leg.min, said + 15), said: true });
  leg = rideLeg(a, b, leg, b.backToShip);
  // A long ride back to the ship gets time for a late train or traffic: missing the ship is not an option.
  if ((b.backToShip || b.deadline) && leg.min >= 30) { const sl = Math.max(15, Math.round(leg.min * 0.3 / 5) * 5); leg = Object.assign(leg, { min: leg.min + sl, slack: sl }); }
  return leg;
}
// By road (taxi, car or bus), as the crow flies d km. 15-40 km: regional roads around bays and through towns
// (Naples to Sorrento is 26 km as the crow flies but about 50 km of coast road); farther: highway (Athens to
// Corinth: about 1 h 20).
function roadGuess(d) {
  if (d <= 6) return { mode: "ride", how: "Taxi, bus or metro", km: d * 1.3, min: Math.round(10 + d * 1.3 / 22 * 60) };
  if (d <= 15) return { mode: "ride", how: "Taxi or rideshare", km: d * 1.3, min: Math.round(10 + d * 1.3 / 25 * 60) };
  return d <= 40 ? { mode: "ride", how: "Train or car", km: d * 1.35, min: Math.round(15 + d * 1.35 / 45 * 60) }
    : { mode: "ride", how: "Train or car", km: d * 1.25, min: Math.round(15 + d * 1.25 / 85 * 60) };
}
const saidMemo = new Map();
function saidMin(p) {
  const t = p && p.travel; if (!t || typeof t !== "string") return 0;
  // Unconfirmed travel words (an earlier AI guide's) never give a ride time (R-05, Nov 24); the engine reads them the same way.
  if (/^\s*not confirmed\b/i.test(t)) return 0;
  if (saidMemo.has(t)) return saidMemo.get(t);
  let m = 0; const low = t.toLowerCase();
  for (const x of low.matchAll(/(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)\s*(hours?|hrs?|h\b|minutes?|mins?\b|min\b)/g)) m = Math.max(m, +x[2] * (/^h/.test(x[3]) ? 60 : 1));
  for (const x of low.matchAll(/(\d+(?:\.\d+)?|an|one|half an)\s*(hours?|hrs?|h\b|minutes?|mins?\b|min\b)/g)) { const n = x[1] === "an" || x[1] === "one" ? 1 : x[1] === "half an" ? 0.5 : +x[1]; m = Math.max(m, n * (/^h/.test(x[2]) ? 60 : 1)); }
  for (const x of low.matchAll(/(\d+)\s*h(?:ours?|rs?)?\s*(\d+)\s*m/g)) m = Math.max(m, +x[1] * 60 + +x[2]);
  m = m >= 10 && m <= 300 ? Math.round(m) : 0; saidMemo.set(t, m); return m;
}
// Speed: while a plan is being built, the minutes between two places are asked for over and over by the route
// optimiser. Inside one build nothing that sets them can change (the day, its rides, the traveler's walking
// choice, the lines loaded), so each pair's answer is kept for that build only; outside a build it's worked out fresh.
let planDepth = 0, tminEpoch = 0;
const tmMemo = new WeakMap();
const tmin = (a, b) => {
  if (!a || !b) return 0;
  if (!planDepth || typeof a !== "object" || typeof b !== "object") return travel(a, b).min;
  let m = tmMemo.get(a);
  if (!m || m.e !== tminEpoch || m.d !== planDate || m.r !== ridePref) { m = { e: tminEpoch, d: planDate, r: ridePref, map: new Map() }; tmMemo.set(a, m); }
  let v = m.map.get(b);
  if (v === undefined || v.lat !== b.lat || v.lng !== b.lng || v.la !== a.lat || v.ln !== a.lng) { v = { min: travel(a, b).min, lat: b.lat, lng: b.lng, la: a.lat, ln: a.lng }; m.map.set(b, v); }
  return v.min;
};
// ---------- Real transport for rides ----------
// A ride of more than 4 km names a real way to make it: the train, metro, tram, bus or ferry lines OpenStreetMap
// maps between the two places (from the helper's /transit), or a taxi. Each line's time counts getting to the
// stop, a cautious wait, the ride and getting from the stop. The quickest public line is chosen unless a taxi is
// much quicker; the traveler can switch any ride on the Day plan, and the plan, the return time and the ship
// checks all follow the choice. While the lines are being looked up (or none are mapped) the estimate is used.
const TRANSIT_KEY = "kairoute.transit3"; // transit3: answers kept from before ferries had their own long-kept lookup are dropped
try { ["kairoute.transit", "kairoute.transit2"].forEach(k => localStorage.removeItem(k)); } catch (e) {}
// Each answer carries the version of the helper's answers it came from. One kept from an older version (before ferries
// had their own lookup, or an empty answer kept as final) is used only until a fresh one arrives: phones that planned a
// trip earlier never keep showing an old ride (Richard's Naples day kept "Train or car" with no ferry).
// 5: answers are looked up for the trip's own date (a summer ferry isn't on a November timetable), asked again once.
// 6: frequencies only from gaps inside one search, and the quickest ride of each kind kept (the airport bus).
// 7: trains between towns whose stations are a taxi away (Athens to Corinth), asked again once.
// 8: every departure of the kind of ride (kindDeps), searched every hour of the day: a train kept from before knew only
//    its own departure, so the way back to a ship found "no departure near 4:10 pm" and became a taxi (Nov 21 live check).
// 9: answers kept from before the helper counted the hours its timetable search missed: an answer that knew 3 of the
//    day's 15 hours was kept as complete and never asked again, so a phone that planned the trip earlier kept the
//    taxi back to the ship while a fresh one found the train (Nov 21 live re-check, Rome).
const TRANSIT_V = 10; // 10: passenger ferries at fast-boat speed (helper, Nov 22)
const transitMem = (() => { try { return JSON.parse(localStorage.getItem(TRANSIT_KEY) || "{}"); } catch (e) { return {}; } })();
let transitSeen = null, transitRetry = 0;
// How many rides one request to the helper asks for: 12 normally, halved after a request the helper couldn't finish (a big
// city's lines took too long: Tokyo got only taxis, competitor review Nov 20), and back up by one with each full answer.
let transitBatch = 12;
const transitNextBatch = (cur, full, sent) => full ? Math.min(12, cur + 1) : Math.max(2, Math.floor(sent / 2));
if (typeof window !== "undefined") window.__kairouteTransitNextBatch = transitNextBatch;
// The earlier-start offer for a day, and the plan it would make (flow-check: never a start that only waits at the door).
if (typeof window !== "undefined") window.__kairouteEarlierStart = i => { const d = trip.days[i], p = buildPlan(d); if (!p || p.error) return null; const e = earlierStart(d, p); if (!e) return null;
  const keep = { startTime: d.startTime, hours: d.hours }; try { d.startTime = e.start; d.hours = e.hours; bonusMemo.delete(d); mealMemo.delete(d); const q = trying(() => buildPlan(d)); return { start: e.start, waits: q.items.filter(x => x.type === "stop" && (x.wait || 0) >= 15).map(x => x.place.name) }; }
  finally { Object.assign(d, keep); bonusMemo.delete(d); mealMemo.delete(d); } };
const transitFail = new Map(), transitQ = new Map(), transitPins = new Set(); let transitTimer = 0, transitBusy = false; // pins: rides of the trip being kept for offline
// Speed: asked hundreds of thousands of times while planning, so each place's half of the key is kept with it.
const pkMemo = new WeakMap();
const pkOf = p => { if (!p || typeof p !== "object") return (+(p && p.lat)).toFixed(3) + "," + (+(p && p.lng)).toFixed(3);
  const m = pkMemo.get(p); if (m && m.lat === p.lat && m.lng === p.lng) return m.k;
  const k = (+p.lat).toFixed(3) + "," + (+p.lng).toFixed(3); pkMemo.set(p, { lat: p.lat, lng: p.lng, k }); return k; };
const pairKey = (a, b) => pkOf(a) + "," + pkOf(b);
// Timetables differ on weekdays, Saturdays and Sundays: the plan's own day picks which.
let dowMemo = { k: undefined, v: 3 };
const planDow = () => { const k = typeof planDate !== "undefined" ? planDate : null; if (dowMemo.k === k) return dowMemo.v;
  const t = k ? Date.parse(k + "T12:00:00Z") : NaN, v = KEngine.fin(t) ? new Date(t).getUTCDay() : 3; dowMemo = { k, v }; return v; };
const dayKind = dow => dow === 0 ? "su" : dow === 6 ? "sa" : "wk";
// Seasonal lines (a summer ferry) are offered only in the months they run, against the plan's own date.
const runsThen = o => { if (!o || !Array.isArray(o.months) || !o.months.length) return true; const t = typeof planDate !== "undefined" && planDate ? Date.parse(planDate + "T12:00:00Z") : NaN; return !KEngine.fin(t) || o.months.includes(new Date(t).getUTCMonth() + 1); };
// A saved timetable for a trip close enough to this one, by the engine's one "close enough" rule (KEngine.nearRide:
// each end within a tenth of the ride, 600 m at least), so a day re-planned from where the traveler stands (GPS) still
// knows the trains, with no signal. The borrowed answer's times get the time to reach its ends added (transitFor).
let nearList = null;
// Speed: a plan asks this for every pair of places with no answer of its own, thousands of times; scanning every kept
// answer each time took ~19 s of a phone's time over one visit with a full trip's rides kept. The kept answers are
// filed by the start's latitude (0.006-degree bands, about 600 m), and each pair's result is remembered until the kept
// answers change.
const NEAR_BAND = 0.006, nearHits = new Map(), nearFrom = new WeakMap();
const nearTolKm = d => typeof KEngine !== "undefined" && KEngine.nearTol ? KEngine.nearTol(d) : 0.6;
function transitNear(a, b, kind) {
  // The kept answers with lines, read once per change (not split apart on every lookup).
  if (!nearList || nearList.g !== nearGen) { const l = new Map(); for (const k in transitMem) { const [ks, kd] = k.split("|"), m = transitMem[k]; if (!(m.opts || []).length) continue; const n = ks.split(",").map(Number); if (n.length !== 4) continue; const x = { kd, m, A: { lat: n[0], lng: n[1] }, B: { lat: n[2], lng: n[3] } }, band = Math.floor(n[0] / NEAR_BAND); if (!l.has(band)) l.set(band, []); l.get(band).push(x); } nearList = { g: nearGen, l }; nearHits.clear(); }
  const al = +a.lat, bl = +b.lat, hk = al + "," + a.lng + "," + bl + "," + b.lng + "|" + kind;
  if (nearHits.has(hk)) return nearHits.get(hk);
  const tol = nearTolKm(hav(a, b)), dLat = tol / 111, band = Math.floor(al / NEAR_BAND), span = Math.ceil(dLat / NEAR_BAND), cand = [];
  for (let j = band - span; j <= band + span; j++) for (const x of nearList.l.get(j) || []) { if (x.kd && x.kd !== kind) continue; if (Math.abs(x.A.lat - al) > dLat || Math.abs(x.B.lat - bl) > dLat) continue; cand.push(x); }
  let n = null;
  if (typeof KEngine !== "undefined" && KEngine.nearRide) n = KEngine.nearRide(a, b, cand, x => [x.A, x.B]);
  else for (const x of cand) { const off = Math.max(hav(a, x.A), hav(b, x.B)); if (off <= tol && (!n || off < n.off)) n = { x, A: x.A, B: x.B, off }; }
  const best = n ? n.x.m : null; if (n) nearFrom.set(n.x.m, { A: n.A, B: n.B });
  if (nearHits.size > 20000) nearHits.clear();
  nearHits.set(hk, best); return best;
}
// The minutes to reach a borrowed answer's own ends from this ride's ends (on foot, or by taxi beyond a walk).
const nearGapMin = (a, b, m) => { const f = nearFrom.get(m); if (!f) return 0; return typeof KEngine !== "undefined" && KEngine.gapMin ? KEngine.gapMin(hav(a, f.A)) + KEngine.gapMin(hav(b, f.B)) : Math.ceil((hav(a, f.A) + hav(b, f.B)) * 1.3 / 4 * 60); };
// Speed: a nearby answer for an empty one is looked for once per change to the kept answers, not on every one of the
// hundreds of thousands of ride lookups a plan makes (looking every time froze Choose sights, Nov 14).
let nearGen = 0;
function nearOnce(exact, a, b, kind) { const m = nearMemo.get(exact); if (m && m.g === nearGen) return m.v; const v = transitNear(a, b, kind); nearMemo.set(exact, { g: nearGen, v }); return v; }
const nearMemo = new WeakMap();
let transitPeek = false;
// A borrowed answer (a ride close enough, not this very one) takes the time to reach its own ends, said as its first
// and last step: never a shorter time than going to those ends and riding from there.
// E104 (Dec 15): its departures too. Each one's own leave time counts the way to the route's start (gA), and its trip the
// way at both ends, so the way back to a ship is fitted to a departure the traveler can reach from where they are, and
// arrives when it says (before, only the ride's minutes grew: a train borrowed from a stop 2 km away was to be boarded
// as if the traveler stood at its station). Worked out once for a ride and a gap (asked on every ride lookup of a plan).
const gapShift = new WeakMap();
function borrowGap(a, b, hit, exact, opts) { if (hit === exact) return opts; const f = nearFrom.get(hit), g = f ? nearGapMin(a, b, hit) : 0; if (!g) return opts;
  const gA = Math.min(g, typeof KEngine !== "undefined" && KEngine.gapMin ? KEngine.gapMin(hav(a, f.A)) : Math.ceil(hav(a, f.A) * 1.3 / 4 * 60)), key = gA * 10000 + g;
  return opts.map(o => { let m = gapShift.get(o); if (!m) { m = new Map(); gapShift.set(o, m); } let r = m.get(key); if (r) return r;
    const sh = q => q && typeof q === "object" ? Object.assign({}, q, { lead: (+q.lead || 0) + gA, dur: (+q.dur || 0) + g }, "a" in q ? { a: (+q.a || 0) + gA } : {}) : q;
    r = Object.assign({}, o, { min: o.min + g, nearGap: g, nearGapA: gA, steps: ["Allow " + g + " min to reach this route's start and finish from your stops"].concat(o.steps || []) }, Array.isArray(o.deps) ? { deps: o.deps.map(sh) } : {}, Array.isArray(o.kindDeps) ? { kindDeps: o.kindDeps.map(sh) } : {});
    m.set(key, r); return r; }); }
// A nearby ride's kept answer, its times with the gap added (kept with a partial new answer for this ride).
function nearWithGap(a, b, kind) { const m = transitNear(a, b, kind); return m ? { opts: borrowGap(a, b, m, null, m.opts || []) } : null; }
function transitFor(a, b) {
  if (!a || !b || !KEngine.fin(a.lat) || !KEngine.fin(b.lat) || hav(a, b) < 1.5) return null; // city rides too: a bus or metro across town is a real choice (Nov 16)
  const dow = planDow(), k = pairKey(a, b) + "|" + dayKind(dow), exact = transitMem[k] || transitMem[pairKey(a, b)], hit = exact && exact.opts && exact.opts.length ? exact : (exact ? nearOnce(exact, a, b, dayKind(dow)) : transitNear(a, b, dayKind(dow))) || exact; // an empty exact answer never hides a nearby one's lines
  if (transitSeen) transitSeen.push([k, pairKey(a, b), a, b, dayKind(dow)]); // the offline check lists every ride a plan looks up
  // Used meanwhile, and asked again when online: an answer from an older version (at once), one given while a source
  // was busy or an empty one (after 10 minutes), or a nearby trip's answer (the exact ride is asked). With no internet
  // whatever is kept is simply used.
  // An answer the helper could give only in part (hours of the timetable it couldn't read) says so on each ride, so the
  // plan never reads a missing hour as no departure (Nov 22 live check: "FR 8606 shows no departure near 4:23 pm").
  const part = l => hit && hit === exact && exact.partial ? l.map(o => Object.assign({}, o, { partial: true })) : l;
  if (hit && !transitDue(exact, hit)) return part(borrowGap(a, b, hit, exact, hit.opts.filter(runsThen).map(tidyRide)));
  // A look without asking: a planner weighing many possible rides reads what is known and asks only for the rides it keeps.
  if (transitPeek) return hit ? part(borrowGap(a, b, hit, exact, hit.opts.filter(runsThen).map(tidyRide))) : null;
  if (typeof freeAI !== "undefined" && freeAI && !transitQ.has(k) && !(transitFail.get(k) > Date.now() - 120000)) { transitQ.set(k, { a: [+a.lat, +a.lng], b: [+b.lat, +b.lng], dow, date: typeof planDate !== "undefined" && planDate ? planDate : undefined, pri: typeof trip !== "undefined" && trip.days && trip.days[trip.active] && typeof planDate !== "undefined" && trip.days[trip.active].date === planDate }); clearTimeout(transitTimer); transitTimer = setTimeout(askTransit, 300); }
  return hit ? part(borrowGap(a, b, hit, exact, hit.opts.filter(runsThen).map(tidyRide))) : null;
}
// A ride with no answer at all yet from the ride lookup (not asked yet, asked and waiting, or the helper busy or out of
// reach): the day says so on the ride, so a road estimate is never shown as if it were every way to go (R-18; Nov 27
// live check: with the helper answering "too many requests" the Sorrento ferry choice vanished without a word). An
// answer that came back with no lines is an answer: nothing is said then.
function transitAsking(a, b) {
  if (!a || !b || !KEngine.fin(a.lat) || !KEngine.fin(b.lat) || hav(a, b) < 1.5) return "";
  const k = pairKey(a, b) + "|" + dayKind(planDow());
  if (transitMem[k] || transitMem[pairKey(a, b)]) return "";
  // No helper address (it couldn't be reached at start-up): the lines can't be asked for at all, and the day says so
  // too (the gate's runners have no helper: the ride was silent there).
  return typeof navigator !== "undefined" && navigator.onLine === false ? "offline" : typeof freeAI === "undefined" || !freeAI ? "unreached" : "waiting";
}
function transitDue(exact, hit) {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return false;
  if (!exact) return true;
  if (exact.v !== TRANSIT_V) return true;
  // A partial answer (the timetable search missed hours of the day) is asked again after 2 minutes, five times, then
  // every 10 (Nov 22 live probe: the way back to the ship knew only the trains until 9:53 am and stayed a taxi, as the
  // next ask was 10 minutes away).
  return (exact.partial || !(exact.opts || []).length) && Date.now() - exact.t > ((exact.tries || 0) >= 5 ? 600000 : 120000);
}
if (typeof window !== "undefined") window.__kairouteTransitDue = () => { const now = Date.now(), opts = [{ mode: "train" }];
  return { old: transitDue({ opts, t: now }, {}), oldEmpty: transitDue({ opts: [], t: now }, {}), near: transitDue(null, { opts }), fresh: transitDue({ opts, t: now, v: TRANSIT_V }, {}), lastV: transitDue({ opts, t: now, v: TRANSIT_V - 1 }, {}),
    busyNow: transitDue({ opts, t: now, v: TRANSIT_V, partial: true }, {}), busyLater: transitDue({ opts, t: now - 700000, v: TRANSIT_V, partial: true }, {}),
    busy2min: transitDue({ opts, t: now - 130000, v: TRANSIT_V, partial: true, tries: 1 }, {}), busyOften: transitDue({ opts, t: now - 130000, v: TRANSIT_V, partial: true, tries: 5 }, {}) }; };
// Up to 12 pairs a request and 3 requests at once (the helper looks the pairs of a request up side by side), the day
// on screen first; the plan is redrawn as each answer arrives, not after the whole trip is done.
async function askTransit() {
  if (transitBusy || !transitQ.size || !freeAI) return; transitBusy = true;
  const one = async part => {
    let got = 0;
    try { const r = await fetch(freeAI.url + "/transit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pairs: part.map(x => ({ a: x[1].a, b: x[1].b, dow: x[1].dow, date: x[1].date })) }) }); if (!r.ok) throw new Error("transit " + r.status);
      const j = await r.json(); part.forEach(([k, q], i) => { const res = (j.results || [])[i]; if (res && Array.isArray(res.opts)) { transitMem[k] = transitMerge(res, transitMem[k] || nearWithGap({ lat: q.a[0], lng: q.a[1] }, { lat: q.b[0], lng: q.b[1] }, k.split("|")[1])); nearGen++; got++; } else transitFail.set(k, Date.now()); });
      if (got === part.length) transitBatch = transitNextBatch(transitBatch, true, part.length);
    } catch (e) { part.forEach(([k]) => transitFail.set(k, Date.now())); transitBatch = transitNextBatch(transitBatch, false, part.length); }
    // A ride the helper couldn't answer is asked again by itself once the 2-minute pause is over (the page is redrawn,
    // which asks again), instead of showing the road estimate until the traveler happens to touch something.
    // So is a ride answered only in part (asked again once it is due, above).
    if (got < part.length || part.some(([k]) => transitMem[k] && transitMem[k].partial && (transitMem[k].tries || 0) < 5)) { clearTimeout(transitRetry); transitRetry = setTimeout(transitShow, 125000); }
    if (got) { transitShow(); transitKeepSoon(); }
  };
  try {
    while (transitQ.size) {
      const all = [...transitQ.entries()].sort((x, y) => (y[1].pri ? 1 : 0) - (x[1].pri ? 1 : 0)), parts = [];
      const n = transitBatch; for (let i = 0; i < all.length && parts.length < 3; i += n) parts.push(all.slice(i, i + n));
      parts.flat().forEach(([k]) => transitQ.delete(k));
      await Promise.all(parts.map(one));
    }
  } finally { transitBusy = false; }
  transitKeep();
}
// A new answer never takes away a ride the traveler was already shown. When a source was busy (a partial or empty
// answer) every ride the kept answer had stays, and a ferry once found always stays (ferry courses don't change from
// one hour to the next; a busy map server or a long list of quicker trains used to drop it, so the ferry appeared
// and then vanished from the ride menu: Richard's Naples day, Nov 14). Seasonal lines still follow their months.
function transitMerge(res, prev) {
  // Each line notes when it was last confirmed (at), so with no signal the Day plan can say "last checked <date>".
  const now = Date.now(), partial = !!res.partial || !res.opts.length, opts = res.opts.map(o => Object.assign({}, o, { at: now })), have = new Set(opts.map(rideId));
  // A ride kept from an older version of the answers is not carried over a fresh one of its kind that knows the whole
  // day's departures: its own departures were the few an older search found (Nov 21: Rome's train back kept "no
  // departure near 4:10 pm" from such a ride).
  const stale = o => prev && prev.v !== TRANSIT_V && o.mode !== "ferry" && opts.some(n => n.mode === o.mode && Array.isArray(n.kindDeps) && n.kindDeps.length);
  for (const o of (prev && prev.opts) || []) if ((partial || o.mode === "ferry") && !have.has(rideId(o)) && !stale(o)) { opts.push(o); have.add(rideId(o)); }
  return Object.assign({ opts: opts.sort((x, y) => x.min - y.min), t: Date.now(), v: TRANSIT_V, partial }, partial ? { tries: (prev && prev.v === TRANSIT_V && prev.partial ? prev.tries || 0 : 0) + 1 } : {});
}
if (typeof window !== "undefined") window.__kairouteTransitMerge = transitMerge;
function transitShow() { nearGen++; if (typeof view !== "undefined" && ["plan", "trip", "sites"].includes(view)) dataRender(); }
// Kept on the phone so the next visit needs no lookups: the newest 150 answers, each line's path thinned for storage.
// A full storage drops older answers rather than failing.
// Speed: saving copied and thinned every kept answer and wrote the whole set to both stores every few seconds while
// answers streamed in (~20 s of a phone's time over one visit to a full trip). Now each answer is thinned once, the
// device store is split in 16 parts and only the parts with a new answer are written, and the quick start-up copy
// (localStorage) is written at most once a minute, or at once when the page is hidden, closed or goes offline.
const thinMemo = new WeakMap(), TA_PARTS = 16, taWrote = new Map();
const taPart = k => { let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) | 0; return Math.abs(h) % TA_PARTS; };
let transitLsAt = 0;
function transitKeep(now) {
  const thin = m => { let t = thinMemo.get(m); if (!t) { t = { t: m.t, v: m.v, partial: !!m.partial, opts: (m.opts || []).map(x => Object.assign({}, x, { path: thinPts(x.path || [], 60) })) }; thinMemo.set(m, t); } return t; };
  // Every answer is also kept whole in the device's larger store (no limit), so a long trip planned for offline
  // keeps every ride it was planned with; it is read back at start-up (see transitLoad).
  try { const dirty = new Set(); transitAll = transitAll || {};
    for (const k in transitMem) { const m = transitMem[k]; if (taWrote.get(k) === m) continue; transitAll[k] = thin(m); taWrote.set(k, m); dirty.add(taPart(k)); }
    for (const i of dirty) { const part = {}; for (const k in transitAll) if (taPart(k) === i) part[k] = transitAll[k]; kv.set("transitAll:" + i, part); } } catch (e) {}
  if (!now && Date.now() - transitLsAt < 60000) { clearTimeout(transitLsT); transitLsT = setTimeout(() => transitKeep(true), 60000 - (Date.now() - transitLsAt)); return; }
  clearTimeout(transitLsT); transitLsAt = Date.now();
  const ks = Object.keys(transitMem).sort((x, y) => (transitPins.has(y) ? 1 : 0) - (transitPins.has(x) ? 1 : 0) || transitMem[y].t - transitMem[x].t);
  const slim = keep => { const o = {}; ks.slice(0, keep).forEach(k => { const m = transitMem[k]; if (m) o[k] = thin(m); }); return JSON.stringify(o); };
  for (const n of [Math.max(150, transitPins.size + 30), Math.max(60, transitPins.size), Math.max(20, transitPins.size)]) { try { localStorage.setItem(TRANSIT_KEY, slim(n)); return; } catch (e) {} }
}
let transitLsT = 0;
// Answers are kept on the device as they arrive (a few seconds later, in a quiet moment), not only once every ride
// has been asked: a long trip can keep the helper busy for many minutes, and a phone that lost its signal, was closed
// or went offline in that time came back with no rides at all, so its plans changed order offline (demo run, Nov 14).
let transitKeepT = 0, transitKeepFirst = 0;
function transitKeepSoon() {
  const now = Date.now(); if (!transitKeepFirst) transitKeepFirst = now;
  clearTimeout(transitKeepT);
  const run = () => { transitKeepT = 0; transitKeepFirst = 0; const go = () => { try { transitKeep(); } catch (e) {} };
    if (typeof requestIdleCallback === "function") requestIdleCallback(go, { timeout: 3000 }); else go(); };
  transitKeepT = setTimeout(run, now - transitKeepFirst > 15000 ? 0 : 4000); // at most ~15 s between saves while answers stream in
}
if (typeof window !== "undefined") {
  const keepNow = () => { if (transitKeepT || transitLsT) { clearTimeout(transitKeepT); transitKeepT = 0; transitKeepFirst = 0; try { transitKeep(true); } catch (e) {} } };
  window.addEventListener("offline", keepNow); window.addEventListener("pagehide", keepNow);
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") keepNow(); });
}
let transitAll = null;
function transitLoad() {
  // The device store: the older single copy, then its 16 parts (newer answers win either way).
  Promise.all([kv.get("transitAll")].concat(Array.from({ length: TA_PARTS }, (_, i) => kv.get("transitAll:" + i)))).then(ms => { const m = {}; ms.forEach(x => { if (x && typeof x === "object") for (const k in x) if (x[k] && (!m[k] || (x[k].t || 0) >= (m[k].t || 0))) m[k] = x[k]; });
    if (!Object.keys(m).length) return; transitAll = Object.assign(m, transitAll || {}); let added = 0;
    for (const k in m) if (m[k] && Array.isArray(m[k].opts) && (!transitMem[k] || (m[k].v === TRANSIT_V && (transitMem[k].v !== TRANSIT_V || m[k].t > transitMem[k].t)))) { transitMem[k] = m[k]; added++; } // the newer of the two kept copies
    if (added) nearGen++;
    if (added && typeof render === "function" && typeof view !== "undefined") transitShow(); }).catch(() => {});
}
setTimeout(transitLoad, 0);
const thinPts = (pts, n) => { if (pts.length <= n) return pts; const step = (pts.length - 1) / (n - 1); return Array.from({ length: n }, (_, i) => pts[Math.round(i * step)]); };
const rideId = o => o ? o.mode + "|" + (o.rawLabel || o.label) : "taxi"; // the timetable's own label: saved ride choices keep working when the shown one is tidied
let rideNotice = null, ridePref = "public";
// Switching a ride re-plans the whole day, and never costs a stop by itself (Richard, Nov 14: picking the ferry took
// Sorrento off his tour, and with Sorrento gone the ferry ride, and its menu, vanished too). A switch that would run
// past the ship's safe time is not made. One that would leave out a stop is not made either: the plan keeps the ride it
// had, says how much longer the new ride is and which stop wouldn't fit, and offers, as the traveler's own choice, to
// take it anyway and leave that stop out (with Undo). A ride the traveler chose stays chosen.
function switchRide(key, val, force) {
  // Only the traveler's own stops count: an optional stop the app added to fill time gives way to the ride they pick
  // (Nov 18, Naples: the train was refused because it "would leave out Umberto I Gallery", an optional stop).
  const d = day(), names = pl => pl && !pl.error ? pl.items.filter(i => i.type === "stop" && !i.place.bonus).map(i => i.place.name) : [];
  trip.legModes = trip.legModes || {}; const was = trip.legModes[key];
  // One ride, one choice: an older choice saved for the same ride the same way round (from a stop next door, or an
  // earlier plan of the day) gives way to the new one, so it can never outrank it (Nov 18, Naples: an old "taxi" saved
  // from the lunch place kept the taxi when the train was tapped on the ride back to the ship).
  const kp0 = String(key).split(",").map(Number), tol0 = kp0.length === 4 ? Math.max(1.5, hav({ lat: kp0[0], lng: kp0[1] }, { lat: kp0[2], lng: kp0[3] }) / 5) : 0;
  const older = tol0 ? Object.keys(trip.legModes).filter(k => { if (k === key) return false; const q = k.split(",").map(Number); return q.length === 4 && hav({ lat: q[0], lng: q[1] }, { lat: kp0[0], lng: kp0[1] }) <= tol0 && hav({ lat: q[2], lng: q[3] }, { lat: kp0[2], lng: kp0[3] }) <= tol0; }) : [];
  const olderWas = older.map(k => [k, trip.legModes[k]]);
  const back = () => { if (was == null) delete trip.legModes[key]; else trip.legModes[key] = was; olderWas.forEach(([k, v]) => { trip.legModes[k] = v; }); };
  const before = buildPlan(d); older.forEach(k => delete trip.legModes[k]); trip.legModes[key] = val; const after = buildPlan(d);
  // The ride between the same two places, whichever way the day now runs and even from a stop next door (the lunch
  // place, a sight beside it): the engine applies the choice to it (Nov 18, Sorrento and Pompeii).
  const kp = String(key).split(",").map(Number), tol = kp.length === 4 ? Math.max(1.5, hav({ lat: kp[0], lng: kp[1] }, { lat: kp[2], lng: kp[3] }) / 5) : 1.5, near2 = (x, i) => x && KEngine.fin(x.lat) && hav({ lat: kp[i], lng: kp[i + 1] }, x) <= tol;
  // Out and back between the same two places are two rides: the one tapped is found by its own key first, then the same
  // way round from nearby, and only then the other way round (Nov 18: the ferry back couldn't be picked once the train
  // was taken out, because the check found the ride out).
  const fwd = l => l && kp.length === 4 && l.from && l.to && near2(l.from, 0) && near2(l.to, 2), rev = l => l && kp.length === 4 && l.from && l.to && near2(l.from, 2) && near2(l.to, 0);
  const findRide = items => { const ts = items.filter(i => i.type === "travel"); return ts.find(i => i.leg.key === key) || ts.find(i => fwd(i.leg)) || ts.find(i => rev(i.leg)); };
  const choice = c => { const leg = findRide(after.items) || findRide(before.items); return leg && (leg.leg.choices || []).find(x => x.id === c); };
  const label = c => { const ch = choice(c); return ch ? ch.label : "that ride"; };
  const cur = findRide(before.items), nowId = cur ? cur.leg.choice : was;
  if (after.error || after.over) { back(); rideNotice = { key, text: `${esc(label(val))} would get you back after ${fmt(after.endBy || 0)}, too late for the ship, so the plan keeps the ride it had.` }; }
  else { const lost = names(before).filter(n => !names(after).includes(n)), used = findRide(after.items);
    // With the new ride the day may work better in another order that no longer makes this ride at all: then the
    // choice would do nothing (and vanish from the menu), so the plan keeps the ride it had and says so.
    // A ride the traveler picks is kept as their choice. If today's plan then doesn't make that ride (the day goes
    // another way round), the choice stays saved for it and the app says so plainly; it is never quietly refused.
    if (!lost.length && !(used && used.leg.choice === val)) rideNotice = { key, text: used ? `You picked ${esc(label(val))}. ${used.leg.swapWhy ? esc(used.leg.swapWhy) : `The plan uses ${esc(label(used.leg.choice))} for this ride.`}` : `Saved: ${esc(label(val))} for this ride. Today's plan now goes another way round and doesn't make this ride.` };
    else if (lost.length && !force) { back(); const a = choice(val), b = choice(nowId), more = a && b ? a.min - b.min : 0;
      rideNotice = { key, force: val, text: `${esc(label(val))} takes ${a ? dur(a.min) : "longer"}${more > 0 ? `, ${dur(more)} longer than ${esc(label(nowId))}` : ""}. With it, ${esc(lost.join(" and "))} wouldn't fit before ${d.type === "port" ? "the ship" : "the day ends"}, so the plan keeps ${esc(label(nowId))} and every stop.`, forceText: `Take ${label(val)} and leave out ${lost.join(" and ")}` }; }
    else rideNotice = lost.length ? { key, undo: was === undefined ? "" : was, text: `You chose ${esc(label(val))}: ${esc(lost.join(" and "))} ${lost.length > 1 ? "are" : "is"} left out today.` } : null; }
  save();
}
if (typeof window !== "undefined") window.__kairouteRideSwitch = (i, key, val, force) => { trip.active = i; if (val) switchRide(key, val, force); const pl = buildPlan(trip.days[i]); const leg = pl.items.find(x => x.type === "travel" && x.leg.key === key);
  return { stops: pl.items.filter(x => x.type === "stop").map(x => x.place.name), choice: leg ? leg.leg.choice : null, choices: leg ? leg.leg.choices.map(c => c.id) : [], notice: rideNotice ? rideNotice.text : "", canForce: !!(rideNotice && rideNotice.force), kept: (trip.legModes || {})[key] || null }; };
// What the traveler needs to make a ride: where to catch it, how often it runs, how long, and the choice of ride.
// Departures from the timetable: the next one after you reach the station, and on the way back to the ship the last
// one that still gets you there in time.
// Departures that still get the traveler there by endBy, with the ride's own cushion for delays (the same rule on
// the timeline and in the live countdown, so both always name the same last safe departure).
// How often a line runs, only when it is known: from the timetable (three departures of the same line in one search)
// or from the line's own mapped interval. A guess ("usual for this kind of line") or a gap measured across searches
// hours apart (the Athens airport metro "every 4 h 12 min", Nov 16) is never shown: the plan still waits cautiously.
const knownEvery = o => o && o.every > 0 && o.every <= 240 && (o.everySrc === "map" || (o.everySrc === "timetable" && o.everyN >= 2)) ? o.every : 0;
// R-54: for a timetable that came with the app, which no live answer has confirmed (o.pack), no departure later than the
// one the plan fitted (lastLeave, the timeline's own capped leave time) is ever called safe: none when the plan fitted none.
// R-49 (E108): the departures of a way as the planner fits them (KEngine.depFit): every departure of its kind of ride when
// the answer has them (kindDeps), else its own, each with the walk to its stop. One list for the plan, the Day plan's
// words and the countdown card (Dec 15, the first real shipped timetables: the plan took the 5:07 pm train back to the
// ship and the card named a 6:49 am one as the last train, the only departure the day's fastest train has).
const depsOf = o => { const rows = o && Array.isArray(o.kindDeps) && o.kindDeps.length ? o.kindDeps : o && Array.isArray(o.deps) ? o.deps : [], acc = (o && o.access && +o.access.min) || 0;
  return rows.filter(d => d && KEngine.fin(d.t) && KEngine.fin(d.dur) && +d.dur > 0).map(d => ({ t: +d.t, lead: KEngine.fin(d.lead) ? +d.lead : KEngine.fin(d.a) ? +d.a : acc, dur: +d.dur })).sort((x, y) => x.t - y.t || x.dur - y.dur); };
const safeDeps = (o, endBy, slack, list) => (list || depsOf(o)).filter(d => d.t - d.lead + d.dur + (slack || 0) <= endBy && (!o.pack || (KEngine.fin(o.lastLeave) && d.t - d.lead <= o.lastLeave)));
function depLine(o, start, endBy, back, slack, fitDep) {
  if (!o) return "";
  // With no signal the times are the ones kept on the device: say when they were last checked.
  const off = typeof navigator !== "undefined" && navigator.onLine === false, seen = o.at ? new Date(o.at).toISOString().slice(0, 10) : o.checked;
  // Times from today's timetable when the operator hasn't published the one for the trip's date yet (a summer ferry).
  const later = !o.forDate && o.checked && typeof planDate !== "undefined" && planDate && Date.parse(planDate) - Date.now() > 45 * 86400e3 ? `; the timetable for ${fmtDate(planDate)} isn't published yet, so these are today's times` : "";
  const when = off && seen ? ` (no signal: timetable last checked ${fmtDate(seen)})` : o.checked ? ` (timetable checked ${fmtDate(o.checked)}${later}; Kairoute checks it again the day before and the morning of)` : "";
  // R-54: a line known from the timetables that came with the app for days of different kinds: it runs, its times are not said.
  const list = depsOf(o);
  if (!list.length && o.pack && o.packMixed) return ` Its times differ by the day of the week (timetable checked ${fmtDate(o.pack)}): check the departure before you go.`;
  if (!list.length) return o.noTimetable ? (o.waitMax > o.wait ? ` No published timetable found for this ${o.kind.toLowerCase()}: planned with about ${dur(o.wait)} of waiting and boarding (half the usual gap between departures); up to ${dur(o.waitMax)} if you just miss one. Check the ${o.kind.toLowerCase()} timetable before you go.` : ` No published timetable found for this ${o.kind.toLowerCase()}: planned with a full gap between departures. Check the ${o.kind.toLowerCase()} timetable before you go.`) : "";
  // A departure is named only when it is the one this plan takes (within the hour): a sample's far-off departure reads
  // as "no train until then" (Round 2 re-check 5: "Next departure about 8:31 pm" on a 7:30 am train).
  // (A ride timed on a departure names that one: fitDep.)
  const nx0 = KEngine.fin(fitDep) ? list.find(d => Math.abs(d.t - fitDep) < 1) : KEngine.fin(start) ? list.find(d => d.t - d.lead >= start) : null, nx = nx0 && (KEngine.fin(fitDep) || nx0.t - nx0.lead - start <= 60) ? nx0 : null;
  const ev = knownEvery(o);
  let t = nx ? ` Next departure about ${fmt(nx.t)}${when}.` : ev ? ` Departures about every ${dur(ev)}${when}.` : "";
  if (back && KEngine.fin(endBy)) { const ok = safeDeps(o, endBy, slack); if (ok.length) t += ` <b>Last safe departure back: ${fmt(ok[ok.length - 1].t)}.</b>`; }
  return t;
}
// R-49 (E111, Dec 17): a ride back timed on a departure carries in its minutes the time left after it, up to the back-by
// (the engine keeps that spare in the ride, so the countdown and the safety guard keep their margin). The screens say the
// ride as it is: its minutes end when that departure gets the traveler there, the row after it arrives then, and the rest
// is said as time to spare (Rome ship day: "Train · 2 h 58 min" and "ARRIVE 7:40 pm" for a train way in at 6:34 pm, its
// own choice reading "1 h 47 min · leave by 4:47 pm"). The time it gets there: the leave time it was fitted on plus its
// own door-to-door minutes; null for a ride not timed on a departure.
const rideGetsIn = leg => leg && leg.slack > 0 && leg.min > leg.slack && KEngine.fin(leg.fitLeave) && KEngine.fin(leg.fitDep) ? leg.fitLeave + leg.min - leg.slack : null;
// A ride's minutes as shown on a screen (leaving at `start`, the item's own time): to the time it gets there when timed
// on a departure, else its planned minutes.
const rideShownMin = (leg, start) => { const a = rideGetsIn(leg); return a != null && KEngine.fin(start) && a >= start ? a - start : leg.min; };
// How to pay on a public ride, from the city's guide (only where the guide says so; nothing is assumed for other cities).
const payNote = o => { if (!o || o.mode === "ferry") return ""; let c = null; try { c = cityFor(day()); } catch (e) {} return c && c.ridePay ? " " + esc(c.ridePay) : ""; };
// The ride's own steps (a line mapped on the map, a ferry from its pier), the guide's words beside it, and why a choice
// the traveler made can't be used for this ride (Beta 2: every ride is one record, part 1 of the engine).
const LOST_WORD = { walk: "walking", metro: "the metro", tram: "the tram", train: "the train", bus: "the bus", ferry: "the ferry", taxi: "a taxi" };
function rideExtra(leg) {
  const steps = !leg.transit && leg.steps && leg.steps.length ? `<span class="sub ridesub ridesteps">${leg.steps.map(esc).join(". ")}.</span>` : "";
  const lost = leg.lost ? `<span class="ridenote">You chose ${esc(LOST_WORD[leg.lost] || "another way")} for this ride, but no ${esc((LOST_WORD[leg.lost] || "such ride").replace(/^(the|a) /, ""))} is known between these two places, so it is planned as ${esc(leg.how.toLowerCase())}.</span>` : "";
  // The guide's words once a day (the ride out and the ride back carry the same ones, UI check Nov 20); the rest of the
  // note is about this ride itself and is said on it every time (rideSays, E188).
  const said = rideSays(leg, rideOnce);
  const note = said ? `<span class="sub ridesub ridenoteguide">${esc(said)}</span>` : "";
  // R-54: while the lookup is out, a ride whose timetable came with the app says which timetable it is planned from.
  const packWait = leg.asking && leg.askingPack ? (leg.asking === "offline" ? `With no signal, today's timetables for this ride can't be looked up: the one used came with the app (checked ${fmtDate(leg.askingPack)}), and other ways to go may not be shown.` : leg.asking === "unreached" ? `Kairoute can't reach its ride lookup right now: the timetable used came with the app (checked ${fmtDate(leg.askingPack)}), and other ways to go may not be shown. Check before you set out.` : `Today's timetables for this ride haven't come in yet: the one used came with the app (checked ${fmtDate(leg.askingPack)}). More ways to go may appear. The day updates on its own.`) : "";
  const wait = packWait ? `<span class="sub ridesub ridewait">${packWait}</span>` : leg.asking && leg.askingLines ? `<span class="sub ridesub ridewait">${leg.asking === "offline" ? "With no signal, timetables for this ride can't be looked up: other ways to go may not be shown." : leg.asking === "unreached" ? "Kairoute can't reach its ride lookup right now: other ways to go may not be shown. Check before you set out." : "Timetables for this ride haven't come in yet: more ways to go may appear. The day updates on its own."}</span>`
    : leg.asking ? `<span class="sub ridesub ridewait">${leg.asking === "offline" ? "With no signal, trains, buses and boats for this ride can't be looked up, so for now it's planned by road. The day updates when you're back online." : leg.asking === "unreached" ? "Kairoute can't reach its ride lookup right now, so trains, buses and boats for this ride aren't known and it's planned by road. Check other ways to go before you set out." : "Trains, buses and boats for this ride haven't come in yet, so for now it's planned by road. The day updates on its own when they do."}</span>` : "";
  // R-50: said once a day, on the first walk timed only from the distance (no street route can come in now).
  const walkEst = leg.walkEst ? rideOnce("Walk times are worked out from the distance for now: the street map can't be reached, so hills and detours may add time.") : "";
  return steps + lost + note + wait + (walkEst ? `<span class="sub ridesub ridewait">${esc(walkEst)}</span>` : "");
}
// The same general line under every ride ("By road, with time for traffic.") is said once a day, on the first ride
// it applies to (UI check, Nov 20: it repeated under every taxi of the day). renderPlan starts each day afresh.
let rideSaid = new Set();
const rideOnce = t => !t || rideSaid.has(t) ? "" : (rideSaid.add(t), t);
// What a ride's own row says of its note. Only the guide's own words (leg.guideNote, a part of the note: "The guide says:
// ...", "Your guide's pick: ...") go through once, sentence by sentence (said once a day, or once a printed page); all the
// rest of the note is about this ride itself (where one end of it isn't sure, no timetable confirms it, a boat that isn't
// planned on its own) and is said on every ride it is true of. The guide's part is found as it is, not by its sentences:
// its words can end with no full stop ("about 85 min one way"), and a sentence after them must not be taken for them.
// Dec 29 (E188): every sentence was said once a day, so the way back to the ship from a place whose spot isn't sure was
// shown as a plain fact: the sentence had been said on the ride there. A note without the guide's part is said whole.
const RIDE_SENTENCE = /(?<=[.!?])\s+(?=[A-Z])/;
function rideSays(leg, once) { if (!leg || !leg.note) return "";
  const note = String(leg.note), g = leg.guideNote ? String(leg.guideNote) : "", at = g ? note.indexOf(g) : -1;
  if (at < 0) return note;
  return [note.slice(0, at).trim(), ...g.split(RIDE_SENTENCE).map(once), note.slice(at + g.length).trim()].filter(Boolean).join(" "); }
// What the day must be back for, in words: the ship, the flight, the train (failure-map check, Nov 22: a flight day
// said "spare before the ship").
function deadlineWord(d) {
  const t = (d && d.type) || "", m = (d && d.mode) || "";
  if (t === "port" || t === "embark" || (t === "departure" && (m === "ship" || m === "ferry"))) return m === "ferry" && t === "departure" ? "your ferry" : "the ship";
  if (t === "departure") return m === "flight" ? "your flight" : m === "train" ? "your train" : m === "car" ? "your coach" : "your departure";
  return "the time you set to be back";
}
function rideDetail(leg, start, endBy, last) {
  // A ride with no choices (a walk back to the ship) says its spare time too: 24 min for 0.4 mi read as a mistake (failure
  // map, Nov 22).
  if (!leg.choices && !leg.transit) return (leg.slack ? `<span class="sub ridesub">Includes ${dur(leg.slack)} spare before ${deadlineWord(day())}.</span>` : "") + rideExtra(leg);
  const o = leg.transit, ev = knownEvery(o) ? `, runs about every ${dur(o.every)}${o.everySrc === "timetable" ? " (from the timetable)" : ""}` : "";
  // R-49 (E108): the ride is taken at a time the timetable does not list this line for: its steps are said as those of
  // the departure they belong to, never as the traveler's own train. Those steps keep each ride's kind and stops but
  // never its line or train number (Rome ship day, Dec 22: "Train FR 8606", a 6:49 am train, under a 5:07 pm departure).
  const ex = leg.otherDep || null, stepSaid = s => ex ? String(s).replace(/^((?:change to )?(?:Cable car|[A-Z][a-z]+))\b[^:;]*:/, "$1:") : s;
  const ride = o && o.steps && o.steps.length ? o.steps.map(s => esc(stepSaid(s))).join("; then ") : o ? `${dur(o.ride)} ride${o.stops ? ` (${o.stops} stops)` : ""}` : "";
  const exFrom = ex ? `The line and stops at your time may differ from this way, ${KEngine.fin(ex.own) ? "which the timetable lists for " + fmt(ex.own) : "one the timetable lists"}: ` : "", exTo = ex ? " Check the departure before you go." : "";
  const how = o && o.access && o.egress ? `${exFrom}${o.access.how === "walk" ? "Walk" : "Taxi"} ${dur(o.access.min)} to ${esc(o.from || "the " + (o.mode === "ferry" ? "pier" : "station"))}${ev}. ${ride}, then ${o.egress.how === "walk" ? "walk" : "taxi"} ${dur(o.egress.min)}${o.to && !(o.steps && o.steps.length) ? " from " + esc(o.to) : ""}.${o.operator ? " " + esc(o.operator) + "." : ""}${o.hours ? " Hours: " + esc(o.hours) + "." : ""}${o.fare ? " Fare: " + esc(o.fare) + "." : ""}${exTo} Times include waiting and boarding.${payNote(o)}` : leg.mode === "walk" ? "" : rideOnce(leg.kind === "ferry" ? "Boats keep their own timetable: check the next sailing at the pier." : leg.kind === "train" || leg.kind === "bus" ? "Time includes getting to the station and the wait." : "By road, with time for traffic.");
  const gets = last ? rideGetsIn(leg) : null, spare = gets != null && KEngine.fin(endBy) && endBy >= gets ? ` It gets you there about ${fmt(gets)}, with ${dur(endBy - gets)} to spare before ${fmt(endBy)}.` : leg.slack ? ` Includes ${dur(leg.slack)} spare before ${deadlineWord(day())}.` : "";
  const fall = depLine(o, start, endBy, leg.lastMile, leg.slack, leg.fitDep) + spare + (leg.lastMile && o ? ` <b>If you miss it:</b> a taxi takes about ${dur(leg.road)}.` : "");
  const note = rideNotice && rideNotice.key === leg.key ? `<span class="ridenote">${rideNotice.text}${rideNotice.undo != null ? ` <button class="linkbtn" data-act="rideundo">Undo</button>` : ""}${rideNotice.force ? ` <button class="linkbtn" data-act="rideforce">${esc(rideNotice.forceText)}</button>` : ""}</span>` : "";
  // One tap per way to go, in the transport colors, each with its time (and fare when the timetable gives one).
  // A time no timetable confirms reads as one ("about"), never as a fact (Richard, Nov 22: a ferry shown at "2 h 4 min").
  const chip = c => `${esc(c.label)} · ${c.est ? "about " : ""}${dur(c.min)}${c.fare ? " · " + esc(c.fare) : ""}${KEngine.fin(c.leaveBy) ? " · leave by " + fmt(c.leaveBy) : ""}`; // R-48: a slower way back says its own leave-by
  const pick = !leg.choices ? "" : leg.choices.length > 1 ? `<div class="ridechips" role="group" aria-label="How to go">${leg.choices.map(c => `<button type="button" class="ridechip k-${c.kind}${c.id === leg.choice ? " on" : ""}" aria-pressed="${c.id === leg.choice}" data-ridekey="${esc(leg.key)}" data-rideval="${esc(c.id)}">${chip(c)}</button>`).join("")}</div>`
    : `<div class="ridechips"><span class="ridechip k-${leg.choices[0].kind} on">${chip(leg.choices[0])}</span></div>`;
  // R-48: one message per ride. When the notice says why the pick isn't planned, the ride's note doesn't say it again.
  const own = note && leg.swapWhy && leg.note ? Object.assign({}, leg, { note: String(leg.note).replace(leg.swapWhy, "").trim() }) : leg;
  return `${how || fall ? `<span class="sub ridesub">${how}${fall}</span>` : ""}${rideExtra(own)}${note}${pick}`;
}
// One option for each way of going (the Athens airport ride came back as three metro rows): the quickest of each
// mode, or one with fewer changes that is at most 10 min slower, or the one the traveler chose.
const rideChanges = o => o.steps && o.steps.length ? o.steps.length - 1 : +((/\+\s*(\d+)\s+change/.exec(o.label || "") || [0, 0])[1]);
const rideKind = o => ({ ferry: "ferry", bus: "bus", trolleybus: "bus" }[o.mode] || "train");
function oneEach(opts, want) {
  const out = [], at = new Map();
  for (const o of opts) {
    const m = o.mode || "ride", i = at.get(m);
    if (i == null) { at.set(m, out.length); out.push(o); continue; }
    const r = out[i]; if (rideId(r) === want) continue;
    if (rideId(o) === want || (rideChanges(o) < rideChanges(r) && o.min <= r.min + 10)) out[i] = o;
  }
  return out.sort((x, y) => x.min - y.min);
}
if (typeof window !== "undefined") window.__kairouteOneEach = (opts, want) => oneEach(opts, want).map(o => o.label);
// The ride between a and b: the chosen (or best) real line, or the road estimate as a taxi.
function rideLeg(a, b, road, lastMile, walkMin) {
  const walk = walkMin ? [{ id: "walk", label: "Walk", min: walkMin, kind: "walk" }] : [];
  let opts = transitFor(a, b);
  // A taxi with a short hop on a line is the taxi, not a public way (KEngine.taxiHop, R-12), unless the traveler chose it.
  if (opts) opts = opts.filter(o => !KEngine.taxiHop(o) || rideId(o) === (trip.legModes || {})[pairKey(a, b)]);
  // No line found: the ride is a taxi, and says so (not "Taxi, bus or metro", not "Train or car": the label never names
  // a way to go that has no button, Richard Nov 17); a short one can be walked instead.
  if (!opts || !opts.length) { const asking = transitAsking(a, b); return Object.assign({}, road, { how: "Taxi or car", key: pairKey(a, b), choice: "taxi", road: road.min, lastMile, choices: [...walk, { id: "taxi", label: "Taxi or car", min: road.min, kind: "car" }] }, asking ? { asking } : {}); }
  // Leaving the ship for the first ride you go when the boat or train goes: with no timetable, plan on half the gap
  // between sailings plus boarding rather than a full gap (a full gap stays on every ride that must catch one later,
  // and on the ride back to the ship).
  if (a.leaveWhenReady && !lastMile) opts = opts.map(o => { if (!o.noTimetable) return o; const w2 = Math.min(o.wait, Math.round(o.every / 2) + 10); return w2 < o.wait ? Object.assign({}, o, { wait: w2, min: o.min - (o.wait - w2), timedStart: true }) : o; }).sort((x, y) => x.min - y.min);
  const taxi = Object.assign({}, road, { how: "Taxi or car", choice: "taxi" });
  const want = trip.legModes && trip.legModes[pairKey(a, b)];
  opts = oneEach(opts, want);
  const picked = want === "taxi" ? null : opts.find(o => rideId(o) === want);
  // Public lines win unless a taxi saves a lot (over 25 min and a third of the time): they're cheaper and run on time.
  // Public lines win unless a taxi saves a lot; when the day can't keep every sight that way, the quickest way wins (see buildPlan).
  const best = opts[0], auto = ridePref === "fast" ? (best.min <= taxi.min ? best : null) : best && !(taxi.min < best.min - 25 && taxi.min < best.min * 0.67) ? best : null;
  const o = want === "taxi" ? null : picked || auto;
  const base = { choices: [...opts.map(x => ({ id: rideId(x), label: x.label, min: x.min, kind: rideKind(x), fare: x.fare || "" })), { id: "taxi", label: "Taxi or car", min: road.min, kind: "car" }, ...walk], key: pairKey(a, b), road: road.min };
  if (!o) return Object.assign(taxi, base, { lastMile });
  return Object.assign({ mode: "ride", how: o.label, km: o.km + o.access.km + o.egress.km, min: o.min, transit: o, choice: rideId(o), lastMile }, base);
}
function allSites(city) { return [...(city.sites || []), ...(city.farther || [])]; }
// Sights already planned on another day in the same city, by site id -> that day.
function plannedElsewhere(d) {
  const c = cityFor(d), out = {}; if (!c) return out;
  // By the sight as the guide has it now: a pick saved under an id the guide has since changed (a fuller guide came
  // in) is found by its saved name, as its own day's plan finds it, so that day still counts as having it (Nov 17
  // gate: the hearted Jun 30 Acropolis showed as free on Jul 1, and ticking it there took it off the locked day).
  trip.days.forEach(o => { if (o !== d && cityFor(o) === c && o.selected && !throughTo(o)) pickedSites(o, c).forEach(s => { if (!out[s.id]) out[s.id] = o; }); }); // a through-arrival's plan is on its leaving day
  return out;
}
// Sights that didn't fit on an earlier day in the same city carry over to the next one.
let carrying = false;
function carryOver(d) {
  if (carrying) return [];
  const k = cityKeyFor(d), i = trip.days.indexOf(d), ids = [];
  carrying = true;
  try { for (let j = 0; j < i; j++) { const o = trip.days[j]; if (cityKeyFor(o) !== k || !o.selected) continue; const pl = buildPlan(o); if (pl && pl.dropped) pl.dropped.forEach(x => { if (!ids.includes(x.id)) ids.push(x.id); }); } }
  catch (e) {} finally { carrying = false; }
  return ids;
}
function refillIfNeeded(d, city) {
  if (!d || !d.respread || !city || d.ready) return; // a day marked ready keeps its picks
  delete d.respread;
  const fresh = defaultSelection(city, trip.style, d);
  fresh.forEach(id => addPick(d, id, false));
  if (!seedSave) seedSave = setTimeout(() => { seedSave = null; save(); }, 0);
}
// "Suggest my tour": fills every day in this city with the best stops that truly fit each day's time.
// Each day starts from the best sight still unseen and grows around it (nearby, high-value sights first),
// checking the real planned day (route, meals, opening days) after every addition, so nothing is dropped
// and no sight repeats across days.
let suggestMsg = "", suggestFor = null;
// "Suggest my tour" says what it did for the days of one city. The note shows only on those days, and only while their
// picks are still the ones it reported: once anything changes them (a new guide, a pick, a re-plan), it would be out of
// date and could contradict the plan on screen (Madrid, Nov 16: "Nothing fit" under a day with 2 picks).
const citySig = c => trip.days.filter(o => cityFor(o) === c).map(o => (o.selected || []).join(",")).join("|");
function suggestNow(d) {
  const c = cityFor(d); if (!suggestMsg || !suggestFor || !c || suggestFor.c !== c || suggestFor.sig !== citySig(c)) return "";
  return suggestMsg;
}
let movedNote = "", movedAt = ""; // "Sorrento moved here from Mon Jul 12." after picking a sight planned on another day
// A pick that doesn't fit the day never stays ticked (Richard, Nov 14). When a pick stops fitting (the day's
// hours, rides or opening times changed), it comes off, and the list and the Day plan say why, with a one-tap
// way to fit it back in (swap it for a stop, or see it on another day).
function settlePicks(d) {
  if (!d || !Array.isArray(d.selected) || (!d.selected.length && !(d.bumped || []).length) || !cityFor(d) || busy || (typeof liveOn === "function" && liveOn(d))) return false;
  // While the city's fuller guide is still being built, nothing comes off: the plan is drawn again with the new guide
  // in a moment, and a pick dropped now (on the thin guide's data) would have to come back (Madrid, Nov 16).
  if (guideLoading(d)) return false;
  let moved = false; const was = selKey(d);
  // Picks that came off when the day got shorter go back on by themselves once it is long enough again
  // (Light day, then Full day again: the same picks as before).
  const p0 = buildPlan(d), win = p => p.endBy - p.start;
  if (p0 && !p0.error && (d.bumped || []).some(b => b.w != null && win(p0) > b.w)) {
    for (const b of d.bumped.slice()) if (!b.back && b.w != null && win(p0) > b.w && !plannedElsewhere(d)[b.id] && addPick(d, b.id, false)) { forget0(d); moved = true; }
  }
  // The traveler shortened the day (hours or start time): nothing comes off without their say. The picks that would
  // drop are named with "Shorten anyway" / "Keep my hours"; picks taken off are remembered and come back when the
  // day is long enough again (above). Times the app sets (ship, flight, train) still apply at once: safety first.
  const tk = timeKey(d), p1 = buildPlan(d), out1 = p1 && !p1.error ? (p1.dropped || []).filter(x => d.selected.includes(x.id)) : [];
  if (!out1.length || !d.timeSnap || d.timeSnap.key === tk) delete d.pendingCut;
  else if (!d.cutOk) { d.pendingCut = { names: out1.map(x => x.name), prev: d.timeSnap.vals }; return moved; }
  // The same for a new order of stops the traveler dragged (see reorder.js): asked first, "Put back" / "Keep new order".
  if (d.pendingOrder) { const left = new Set(out1.map(x => x.name)); if (!(d.pendingOrder.names || []).some(n => left.has(n))) delete d.pendingOrder; else if (!d.orderOk) return moved; }
  for (let g = 0; g < 6; g++) {
    const p = buildPlan(d); if (!p || p.error) break;
    const out = (p.dropped || []).filter(x => d.selected.includes(x.id));
    if (!out.length) break;
    const gone = new Set(out.map(x => x.id));
    // Each with the one reason the planner knows, never "closed, or ..." (Nov 22, Richard: "How is Sorrento closed").
    const whyOf = x => shutSay(d, x).say || (p.dropWhy && p.dropWhy[x.id]) || ""; // closed that date, or open only outside the day's time (E214)
    d.bumped = (d.bumped || []).filter(b => !gone.has(b.id)).concat(out.map(x => Object.assign({ id: x.id, name: x.name, w: win(p) }, whyOf(x) ? { why: whyOf(x) } : {})));
    laterAdd(d, out); // a booked city keeps them in "If you come back"
    out.forEach(x => { const sh = shutSay(d, x); offNote(d, x, p.lockBroken ? `Your locked plan had to change: ${p.lockBroken}` : sh.closed ? "Closed that day" : whyOf(x) ? "It " + whyOf(x) : "No longer fits this day's time", sh.say ? "closed" : "fit"); });
    d.selected = d.selected.filter(id => !gone.has(id));
    if (gone.has(d.anchor)) d.anchor = d.selected[d.selected.length - 1] || null;
    forget0(d); moved = true;
  }
  // A sight the traveler moved here from another day, that then stops fitting here (real ride times came in, the day
  // got shorter), goes back to the day it came from when it still fits there, so it is never lost from both days.
  for (const b of (d.bumped || []).slice()) {
    const from = d.movedIn && d.movedIn[b.id], o = from && trip.days.find(x => x !== d && x.date === from && cityFor(x) === cityFor(d));
    if (!o || d.selected.includes(b.id) || plannedElsewhere(d)[b.id]) continue;
    if (addPick(o, b.id, false)) { markMine(o, b.id, true); forget0(o); b.back = from; moved = true; }
  }
  if (d.movedIn) for (const id of Object.keys(d.movedIn)) if (!d.selected.includes(id)) delete d.movedIn[id];
  if (!d.timeSnap || d.timeSnap.key !== tk) { d.timeSnap = { key: tk, vals: { hours: d.hours, startTime: d.startTime } }; moved = moved || !!d.cutOk; }
  delete d.cutOk; delete d.orderOk;
  if (moved) { readyKeep(d, was); save(); }
  return moved;
}
if (typeof window !== "undefined") { window.__kairouteSetHours = h => { const d = day(); d.hours = h; render(); }; window.__kairouteSelCount = () => (day().selected || []).length;
  // Puts a pick on the day past the gate, the way an older version or a change of hours could leave one.
  window.__kairouteForcePick = id => { const d = day(); d.selected = [...(d.selected || []), id]; render(); return (d.selected || []).includes(id); }; }
const timeKey = d => [d.hours, d.startTime].join("|");
// The traveler is about to change the day's times: the times on screen now are what "Keep my hours" goes back to.
// settlePicks keeps this snapshot too, but it skips its pass while a fuller guide is still loading, so a start moved
// in that moment was missed and "Keep my hours" put back older times. While the question is open, the times from
// before it stay the ones to go back to.
function snapTimes(d) { if (d && !d.pendingCut) d.timeSnap = { key: timeKey(d), vals: { hours: d.hours, startTime: d.startTime } }; }
// One notice for every change of the traveler's that would take something off the day (a shorter day, a new order of
// stops, changing a day marked ready): it says what and why, and offers to undo (first, the safe choice) or go ahead.
// back and ahead are [data-act, label].
function askNote(cls, msg, back, ahead) {
  return `<div class="banner warn asknote ${cls}" role="alert"><span>${msg}</span>
    <span class="actions"><button type="button" class="btn small" data-act="${back[0]}">${back[1]}</button><button type="button" class="btn small ghost" data-act="${ahead[0]}">${ahead[1]}</button></span></div>`;
}
const namesHTML = n => n.length === 1 ? `<b>${esc(n[0])}</b>` : `<b>${n.slice(0, -1).map(esc).join(", ")}</b> and <b>${esc(n[n.length - 1])}</b>`;
function cutNote(d) {
  const c = d.pendingCut; if (!c || !c.names || !c.names.length) return "";
  // With the numbers: how long the day is now and how long it was (every reason on screen traces to real data).
  const was = d.timeSnap && d.timeSnap.vals && +d.timeSnap.vals.hours, now = +d.hours, nums = now > 0 && was > 0 && was !== now ? ` (${dur(now * 60)} of sightseeing instead of ${dur(was * 60)})` : now > 0 ? ` (${dur(now * 60)} of sightseeing)` : "";
  return askNote("cutask", `With the shorter day${nums}, ${c.names.length === 1 ? `<b>${esc(c.names[0])}</b> no longer fits` : `these no longer fit: <b>${c.names.map(esc).join(", ")}</b>`}. Shorten the day and take ${c.names.length === 1 ? "it" : "them"} off your picks?`,
    ["cutkeep", "Keep my hours"], ["cutok", "Shorten anyway"]);
}
// Why a sight came off the day, in one plain reason: the one saved when it came off, else worked out now from the
// plan (what it would add with today's other stops, and the time left), else nothing (never a guess).
function bumpWhy(d, b) {
  if (b && b.why) return b.why;
  try { const city = cityFor(d), s = city && allSites(city).find(x => x.id === b.id); if (!s) return "";
    const sh = shutSay(d, s).say; if (sh) return sh; // closed that date, or open only outside the day's time (E214)
    const plan = buildPlan(d), need = plan && !plan.error ? fitCostOf(plan, s) : null, t = plan && !plan.error ? timeLeft(plan, d) : null;
    // (the day's other stops named only on a day that has some, R-62)
    if (need && t && need.min > t.left) { const up = Math.ceil(need.min / 5) * 5, dn = Math.floor(t.left / 5) * 5, near = up - dn < 5, others = (plan.items || []).some(x => x.type === "stop" || x.type === "meal"); return "needs about " + dur(near ? need.min : up) + " (the visit and the rides to it and on), and " + ((near ? t.left : dn) > 0 ? (others ? "with today's other stops only " : "only ") + dur(near ? t.left : dn) + " is left" : others ? "today's other stops leave no time" : "no time is left") + " before " + fmt(plan.endBy); }
  } catch (e) {}
  return "";
}
// The "Didn't fit today" banner names each pick with the one reason the planner knows and its numbers (what it needs,
// what is left, how far past the day's end it would run), never a bare "doesn't fit" (Nov 23, odd-screen: "reason has its
// numbers"; Richard, Nov 22: every reason on screen traces to real data).
// A lunch brought along and eaten during a long visit (the planner times it inside the visit, around midday).
function lunchInLine(s) {
  const L = s && s.lunchIn; if (!L || !KEngine.fin(L.at)) return s && s.lunchSay ? `<div class="sub lunchin">${esc(s.lunchSay)}</div>` : "";
  const buy = L.packed && typeof packedWords === "function" ? packedWords(L) : "";
  return `<div class="sub lunchin">Lunch during this visit: bring your own, eat about ${fmt(L.at)} (${dur(L.min || 0)})${buy ? ". " + esc(buy) : ""}.</div>`;
}
function dropLine(d, plan, list, plain) {
  const why = x => { let w = ""; try { w = shutSay(d, x).say || (plan.dropWhy && plan.dropWhy[x.id]) || ""; } catch (e) { w = (plan.dropWhy && plan.dropWhy[x.id]) || ""; }
    return /^is (closed on|open only|seen in daylight) /.test(w) ? w.slice(3) : w; };
  const parts = list.map(x => { const w = why(x); return (plain ? esc(x.name) : `<b>${esc(x.name)}</b>`) + (w ? ": " + esc(w) : ""); });
  return `Didn't fit today: ${parts.join(". ")}.`;
}
function bumpedNote(d) {
  if (d.pendingCut) return cutNote(d);
  if (guideLoading(d)) return "";
  const city = cityFor(d), b0 = (d.bumped || []).filter(x => !(d.selected || []).includes(x.id) && allSites(city || {}).some(s => s.id === x.id));
  // Sights that went back to the day they were moved from: said plainly, with nothing to fix.
  const back = b0.filter(x => x.back), b = b0.filter(x => !x.back).map(x => Object.assign({}, x, { why: bumpWhy(d, x) }));
  const backNote = back.length ? `<div class="banner warn bumped"><span>${back.map(x => `<b>${esc(x.name)}</b> no longer fits today's time, so it went back to ${esc(fmtDow(x.back) + " " + fmtDate(x.back))}.`).join(" ")}</span><span class="actions"><button type="button" class="btn ghost small" data-act="bumpok">OK</button></span></div>` : "";
  if (!b.length) return backNote;
  return `<div class="banner warn bumped"><span>${b.length === 1 ? (b[0].why ? `<b>${esc(b[0].name)}</b> is off your list: it ${esc(b[0].why)}.` : `<b>${esc(b[0].name)}</b> no longer fits today's time, so it's off your list.`) : `These no longer fit today, so they're off your list: ${b.map(x => { const n = /needs about (\d+ h(?: \d+ min)?|\d+ min)/.exec(x.why || ""); return `<b>${esc(x.name)}</b>${n ? " (needs about " + esc(n[1]) + ")" : x.why ? " (it " + esc(x.why) + ")" : ""}`; }).join(", ")}.`}${estShip(d) ? ` The ship times here are estimated; your booking's real times may leave room.` : ""}</span>
    <span class="actions">${b.map(x => `<button type="button" class="btn small" data-act="fitask" data-id="${esc(x.id)}">${b.length === 1 ? "Ways to fit it in" : "Fit in " + esc(x.name)}</button>`).join("")}<button type="button" class="btn ghost small" data-act="bumpok">OK</button></span></div>` + backNote;
}
// R-28: a plan made to try something ("what if this sight were added", "what if the day started earlier") is only
// looked at. While it is made, nothing of the trip is written: the engine's picks for the app's own days are written
// only from a real plan (Nov 28: trying one sight on Choose sights rewrote the app's picks on two other days, so the
// cards there changed under the traveler's eyes and every plan already made was made again).
let tryDepth = 0; function trying(fn) { tryDepth++; try { return fn(); } finally { tryDepth--; } }
function forget0(o) { bonusMemo.delete(o); mealMemo.delete(o); keptMemo.delete(o); eveMemo.delete(o); }
function dayWindowSafe(d, city) { try { return dayWindow(d, city); } catch (e) { return null; } }
function suggestTour(d0) {
  const city = cityFor(d0); if (!city) return 0;
  // Days the traveler marked ready keep their sights; the others are filled around them.
  const days = trip.days.filter(o => cityFor(o) === city && !o.ready);
  const ints = interestWords(), style = trip.style || "mix";
  const score = x => (x.mustSee ? 3 : 1) + ints.reduce((a, w) => a + ((x.category + " " + x.summary).toLowerCase().includes(w) ? 1 : 0), 0) * 0.8 + (style === "mix" || x.kind === style ? 0.5 : 0) + (fameW(x) - 1) * 1.5;
  const used = new Set(); let total = 0;
  trip.days.forEach(o => { if (o.ready && cityFor(o) === city) { (o.selected || []).forEach(id => used.add(id)); (o.ready.bonus || []).forEach(id => used.add(id)); } });
  const fills = days.map(o => o.fillTime);
  // A sight the traveler picked to sort by stays theirs: that day is built around it, closest sights first,
  // and no other day takes it.
  const seeds = new Map(days.map(o => [o, siteAnchor(o, city)]).filter(([o, a]) => a && !closedForDay(a, o, dayWindowSafe(o, city))));
  seeds.forEach(a => used.add(a.id));
  days.forEach(o => { o.selected = []; o.fillTime = false; });
  for (const d of days) {
    const seed = seeds.get(d);
    if (seed) { used.delete(seed.id); d.selected.push(seed.id); forget0(d); const p = buildPlan(d); if (!p || p.error || p.over || (p.dropped || []).length) { d.selected = []; d.anchor = null; } }
    const forget = o => { bonusMemo.delete(o); mealMemo.delete(o); keptMemo.delete(o); eveMemo.delete(o); };
    const fits = () => { forget(d); const p = buildPlan(d); return p && !p.error && !p.over && !(p.dropped || []).length && !(p.elsewhere || []).length; };
    for (let guard = 0; guard < 14; guard++) {
      const chosen = allSites(city).filter(x => d.selected.includes(x.id));
      let cands = city.sites.filter(x => !x.quick && !used.has(x.id) && !d.selected.includes(x.id) && !closedForDay(x, d, dayWindowSafe(d, city)) && religiousOk(x));
      // When the city's sights are all planned, a day with room gets a day trip farther out instead.
      if (!cands.length && d.selected.length < 2) cands = (city.farther || []).filter(x => !used.has(x.id) && !d.selected.includes(x.id) && !closedForDay(x, d, dayWindowSafe(d, city)) && religiousOk(x));
      if (!cands.length) break;
      const near = x => chosen.length ? Math.min(...chosen.map(c => hav(c, x))) : 0;
      cands.sort((a, b) => score(b) / (1 + near(b)) - score(a) / (1 + near(a)));
      let added = false;
      for (const c of cands.slice(0, 6)) { d.selected.push(c.id); if (fits()) { added = true; break; } d.selected.pop(); }
      if (!added) break;
    }
    forget(d); buildPlan(d); // what later days see of this one is its final plan, not a trial
    d.selected.forEach(id => used.add(id)); total += d.selected.length;
  }
  days.forEach((o, i) => { o.fillTime = fills[i]; });
  // Final check on the plans exactly as the traveler will see them: any pick that doesn't fit comes off.
  bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map();
  for (const d of days) { for (let g = 0; g < 6; g++) { const p = buildPlan(d); if (!p || p.error || !(p.dropped || []).length) break; const out = new Set(p.dropped.map(x => x.id)); d.selected = d.selected.filter(id => !out.has(id)); total -= out.size; bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); } }
  return total;
}
// A day's starting picks. Earlier days in the same city choose first, in trip order, so which day gets a sight
// never depends on which day the traveler happened to open first (one sight, one day).
// The starting picks are saved as soon as they are chosen, so a day keeps the same sights when the app opens again
// (choosing again later, with other ratings or rides known, or with no internet, could pick differently).
// The app's starting picks for a day, as made: while the day's picks still match, nobody has changed them. A saved
// day without this mark (planned before it existed) is treated as the traveler's own and never re-picked.
// A day the traveler emptied themselves (unticked their last pick) stays free. Only that: a day the app emptied (its
// starting picks were all planned on other days, or every pick stopped fitting when the boarding time, ride times or
// opening hours changed) is still planned with what fits. Before Nov 16 an emptied day counted as cleared whoever
// emptied it, so a boarding day whose picks came off showed a blank plan ("The embark is blank again").
const clearedByYou = d => !!d && Array.isArray(d.selected) && !d.selected.length && !!d.cleared;
const seedSigOf = d => (Array.isArray(d.selected) ? d.selected.slice().sort() : []).join("|");
// Still the app's own picks: the list the app seeded, untouched since. An empty seeded list ("" as its mark) counts too:
// a day the app left empty (everything planned on other days) is still the app's to fill, never the traveler's choice
// (Nov 18: a Madrid day seeded empty was planned by the engine while its picker showed nothing ticked).
const appSeeded = d => !!d && Array.isArray(d.selected) && typeof d.seedSig === "string" && d.seedSig === seedSigOf(d);
// The traveler's own list (they ticked or unticked something there): the planner then takes their picks as they are.
// Anything else is the app's to fill, and its ticks show what the planner chose (one rule for the planner's bucket and
// the picker's sync: Nov 22 live check, a day whose empty list had no seeding mark was planned with 7 sights while the
// picker showed none ticked).
const listIsOwn = d => !!d && (!!d.ownList || clearedByYou(d) || (Array.isArray(d.selected) && typeof d.seedSig === "string" && !appSeeded(d)));
function seedPicks(d, city) {
  const i = trip.days.indexOf(d); let made = false;
  // A day that starts with no picks (everything is planned on other days) is not a day cleared on purpose: the
  // planner still fills it (autoEmpty). The traveler's first tick or untick makes the list theirs.
  trip.days.slice(0, Math.max(0, i)).forEach(o => { if (!o.selected && !noShore(o) && !throughTo(o) && cityFor(o) === city) { o.selected = defaultSelection(city, trip.style, o); fitTrim(o, o.selected.lead ? [o.selected.lead] : []); o.selected = [...o.selected]; o.autoEmpty = !o.selected.length; o.seedSig = seedSigOf(o); made = true; } });
  if (!d.selected) { const w = wantIds(d, city); const ds = defaultSelection(city, trip.style, d); d.selected = [...new Set([...w, ...ds])]; fitTrim(d, w.length ? w : ds.lead ? [ds.lead] : []); w.forEach(id => markMine(d, id, true)); d.autoEmpty = !d.selected.length; d.seedSig = seedSigOf(d); made = true; wantsFind(d, city); }
  if (made && !seedSave) seedSave = setTimeout(() => { seedSave = null; save(); }, 0);
}
// For the checks (ticks-match-check): the day's guide installed again on days with no picks yet, as a guide arriving does.
if (typeof window !== "undefined") window.__kairouteReinstall = i => { const d = trip.days[i], c = cityFor(d); if (!c) return false; trip.days.forEach(o => { if (cityFor(o) === c) { o.selected = null; ["seedSig", "mine", "ownList", "anchor", "autoEmpty", "cleared"].forEach(k => delete o[k]); } }); installGuide(d, c); return trip.days.filter(o => cityFor(o) === c).map(o => ({ selected: (o.selected || []).length, appSeeded: appSeeded(o) })); };
// Places the traveler named for a day when they described the trip ("Naples on July 12, we want Pompeii and
// Sorrento"): they are that day's picks from the start, the traveler's own (kept like a tick), and no other day takes
// them. The guide's own sight is used when it has one; a place the guide doesn't list is looked up once by name
// (the same way as adding a place by name), and picked if the day has room.
function wantMatch(w, city) {
  const all = allSites(city), both = all.filter(s => nameMatch(w, s.name) && nameMatch(s.name, w)), one = all.filter(s => nameMatch(w, s.name));
  const best = l => l.slice().sort((a, b) => (b.mustSee ? 1 : 0) - (a.mustSee ? 1 : 0) || (fameW(b) || 1) - (fameW(a) || 1))[0];
  return best(both) || best(one) || null;
}
function wantIds(d, city) { return [...new Set((d.wants || []).map(w => wantMatch(w, city)).filter(Boolean).map(s => s.id))]; }
function wantsFind(d, city) {
  const miss = (d.wants || []).filter(w => !wantMatch(w, city) && !(d.wantsAsked || []).includes(w));
  if (!miss.length || typeof aiReady !== "function" || !aiReady()) return;
  d.wantsAsked = [...(d.wantsAsked || []), ...miss];
  (async () => { for (const w of miss) { for (let k = 0; k < 40 && addBusy; k++) await new Promise(r => setTimeout(r, 1500)); try { await addPlaces(d, w); } catch (e) {} } })();
}
if (typeof window !== "undefined") window.__kairouteWants = (i, wants) => { const d = trip.days[i], c = cityFor(d); if (!c) return { error: 'no guide for ' + d.destination }; if (wants) d.wants = wants; d.selected = null; trip.days.forEach(o => { if (o !== d && cityFor(o) === c) o.selected = null; }); seedPicks(d, c); return { ship: trip.ship || null, wants: d.wants || [], picked: d.selected.map(id => (allSites(c).find(x => x.id === id) || {}).name), mine: (d.mine || []).map(id => (allSites(c).find(x => x.id === id) || {}).name), wanted: wantIds(d, c).map(id => allSites(c).find(x => x.id === id).name) }; };

// How far a day trip is, for choosing the day's lead: the road estimate, or the guide's own note if slower. Not the
// live timetable answer, which changes as lookups come in (Pompeii led one run and not the next, Nov 14).
function leadMin(a, b) { const leg = roadGuess(hav(a, b)).min, said = saidMin(b); return said ? Math.max(leg, said + 15) : leg; }
function defaultSelection(city, style, d) {
  const taken = d ? plannedElsewhere(d) : {};
  if (d) trip.days.forEach(o => { if (o !== d && o.wants && cityFor(o) === city) wantIds(o, city).forEach(id => { if (!taken[id]) taken[id] = o; }); }); // named for another day
  let dw = null; if (d) { try { dw = dayWindow(d, city); } catch (e) {} }
  const shut = x => d && closedForDay(x, d, dw); // never start a day with a sight it can't be visited
  const leaving = d && (d.type === "embark" || d.type === "departure");
  const s = city.sites.filter(x => !x.quick && !taken[x.id] && religiousOk(x) && !shut(x) && (!leaving || (dw && !dw.error && nearLeaving(x, dw))));
  const picks = s.filter(x => x.mustSee || x.unesco).map(x => x.id);
  const ints = interestWords();
  const score = x => ints.reduce((a, w) => a + ((x.category + " " + x.summary).toLowerCase().includes(w) ? 1 : 0), 0) + (style === "mix" || x.kind === style ? 0.5 : 0) + (fameW(x) - 1) * 1.5;
  const extra = s.filter(x => !x.mustSee).sort((a, b) => score(b) - score(a)).slice(0, 2).map(x => x.id);
  const byId0 = new Map(allSites(city).map(x => [x.id, x]));
  const carried = d ? carryOver(d).filter(id => !taken[id] && !(byId0.get(id) && shut(byId0.get(id)))) : [];
  // A port's or city's top day trip (Pompeii from Naples, Taormina from Messina) leads the day when it is at least as
  // famous as the best sight still free in town and the day has time for it: a one-day port never skips the reason
  // people stop there. On a city stay, the town's own top sights take the first day and the day trip a later one.
  let lead = null;
  if (d && (d.type === "port" || d.type === "land")) {
    // A classic day trip the sources added (R-37) is offered in the list, never put on a day by the app itself.
    const far = (city.farther || []).filter(x => !x.classic && !taken[x.id] && religiousOk(x) && !shut(x) && (x.mustSee || x.unesco || fameW(x) > 1));
    far.sort((a, b) => fameW(b) - fameW(a) || (b.fame || 0) - (a.fame || 0) || (b.mustSee ? 1 : 0) - (a.mustSee ? 1 : 0));
    // On a port day the lead is the best-known trip that is short from the ship: the most famous far place overall can be
    // too far (live Naples, Nov 16: Mount Vesuvius, 1 h 45 each way, outranked Pompeii, so no day trip led at all).
    const nearShip = x => { if (d.type !== "port") return true; try { return leadMin(dayPoint(d, city), x) <= 75; } catch (e) { return false; } };
    const best = far.slice(0, 6).find(nearShip) || null;
    const top = Math.max(1, ...s.filter(x => x.mustSee || x.unesco).map(x => fameW(x)));
    // fameW tops out for the best-known places (Pompeii and Naples' UNESCO old town both reach it), so the raw count of
    // Wikipedias writing about each also decides: a day trip written about in at least 80% as many is as famous.
    const topSl = Math.max(0, ...s.filter(x => x.mustSee || x.unesco).map(x => x.fame || 0));
    let fits = false; if (best) { try { fits = fitsAll(fitTrial(d, [best.id])); } catch (e) {} }
    // On a port day the leading day trip is a short trip from the ship (Pompeii from Naples, about an hour), never an
    // island across the sea or a town an hour and a half away (Naxos from Santorini): those stay in the list to choose.
    if (best && fits && (fameW(best) >= top || ((best.fame || 0) > 0 && (best.fame || 0) >= topSl * 0.8))) lead = best.id;
  }
  let sel = [...new Set([...(lead ? [lead] : []), ...carried, ...picks, ...extra])];
  // When another day later in the trip is in the same city, give this day only what fits its hours
  // (allowing for lunch and getting between stops) and leave the rest for that day, rather than
  // overfilling this one and showing "Didn't fit".
  if (d && (d.type === "land" || d.type === "port")) {
    const i = trip.days.indexOf(d), k = cityKeyFor(d) || keyOf(d.destination);
    const later = trip.days.some((o, j) => j > i && (cityKeyFor(o) || keyOf(o.destination)) === k);
    let w = null; try { w = dayWindow(d, city); } catch (e) {}
    if (later && w && !w.error && w.endBy > w.start) {
      let left = w.endBy - w.start - 60 - (w.buffer || 0); const byId = new Map(allSites(city).map(x => [x.id, x]));
      sel = sel.filter((id, n) => { const x = byId.get(id), need = (x ? x.minutes || 45 : 45) + 15; if (n > 0 && need > left) return false; left -= need; return true; });
    }
  }
  // On a short day, keep it light: start with the must-sees only.
  // When the must-sees are all on other days (a boarding day after four days in Athens), the best free sights close
  // to the hotel or the ship are picked instead, so a long day is never left with nothing planned.
  if (d && d.type !== "land" && d.type !== "port") { sel = [...new Set([...carried, ...picks])].slice(0, 2); if (!sel.length) sel = extra.slice(0, 2); }
  if (lead && sel.includes(lead)) sel.lead = lead;
  return sel;
}

// Live check: why a port or city day does or doesn't start with its top day trip.
// Test: the lead pick of day i with one more day trip in its guide (taken out again after).
if (typeof window !== "undefined") window.__kairouteLeadTest = (i, extra) => { const d = trip.days[i], city = cityFor(d); if (!city) return null; const P = dayPoint(d, city);
  const xs = (Array.isArray(extra) ? extra : [extra]).map(e => { const x = normSite(Object.assign({ minutes: 120, category: "Island", lat: P.lat + (e.dlat || 0), lng: P.lng }, e), 0); return Object.assign(x, { far: true, fame: e.fame || 0, mustSee: !!e.mustSee, unesco: !!e.unesco, src: e.src || x.src || [] }); });
  city.farther = city.farther || []; city.farther.push(...xs); forget0(d);
  try { const ds = defaultSelection(city, trip.style, d); return { lead: ds.lead || null, id: xs[0].id, ids: xs.map(x => x.id), type: d.type }; } finally { city.farther = city.farther.filter(y => !xs.includes(y)); forget0(d); } };
if (typeof window !== "undefined") window.__kairouteLeadWhy = i => { const d = trip.days[i], city = cityFor(d); if (!city) return null; const taken = plannedElsewhere(d);
  const far = (city.farther || []).map(x => ({ name: x.name, w: +fameW(x).toFixed(2), sl: x.fame || 0, must: !!x.mustSee, unesco: !!x.unesco, oneWay: (() => { try { return leadMin(dayPoint(d, city), x); } catch (e) { return null; } })(), taken: !!taken[x.id], closed: (() => { try { return closedForDay(x, d, dayWindow(d, city)); } catch (e) { return null; } })(), fits: (() => { try { return fitsAll(fitTrial(d, [x.id])); } catch (e) { return "err " + e.message; } })() }));
  const town = city.sites.filter(x => !x.quick && (x.mustSee || x.unesco)).map(x => ({ name: x.name, w: +fameW(x).toFixed(2), sl: x.fame || 0 }));
  let ds = null; try { ds = defaultSelection(city, trip.style, d); } catch (e) {}
  return { day: d.date + " " + d.destination, lead: ds && ds.lead || null, selected: (d.selected || []).length, mine: (d.mine || []).length, seedSig: d.seedSig ? (d.seedSig === seedSigOf(d) ? "app picks" : "changed") : false, far, town }; };
// ---------- Places for a day ----------
function pointList(city, listKey) { return (city && city.starts && city.starts[listKey]) || []; }
// A listed pier or airport the map lookup couldn't place (marked unknown in a saved guide) is placed at the app's own
// written guides' terminal that shares a word of its name, within 150 km of the place's sights (as the guide build does,
// placeStart): here, where every reader of a day's point gets its list, so the plan and the Day plan read the same
// (Dec 30, E197: the Day plan placed it in its own copy of the day's point only, so the planner kept it unknown and the
// day showed no plan and no reason). The saved guide keeps it as it was; the copy names the terminal (knownAt).
const placedMemo = typeof WeakMap === "function" ? new WeakMap() : null;
function placedList(city, listKey) {
  const L = pointList(city, listKey); if ((listKey !== "cruise" && listKey !== "airport") || !L.some(x => x && x.unknown)) return L;
  const ss = ((city && city.sites) || []).filter(x => KEngine.fin(x.lat)), mid = ss.length ? { lat: ss.map(x => +x.lat).sort((a, b) => a - b)[ss.length >> 1], lng: ss.map(x => +x.lng).sort((a, b) => a - b)[ss.length >> 1] } : null;
  return L.map(x => { if (!x || !x.unknown) return x; const g = knownGate(listKey, x, mid, 150); if (!g) return x;
    const sig = [x.name, x.note || "", g.name, g.lat, g.lng].join("|"), m = placedMemo && placedMemo.get(x); if (m && m.sig === sig) return m.p;
    const p = Object.assign({}, x, { lat: g.lat, lng: g.lng, knownAt: g.name }); delete p.unknown; if (placedMemo) placedMemo.set(x, { sig, p }); return p; });
}
// The island a ship's pier stands on across the water from its place, or "" (R-06, E190: zz-engine2.js sets it, from the
// place's island outlines; KEngine.pierAcross).
let pierAcross = null;
const acrossOf = (d, city, p) => typeof pierAcross === "function" && p && !p.unknown && KEngine.fin(p.lat) && KEngine.fin(p.lng) ? pierAcross(d, city, p) || "" : "";
// Whether something says ships tie up at a listed pier (R-07, Dec 30, E194: zz-engine2.js sets it, from the pier's name
// and map kind, KEngine.berthSaid, and the ship piers the place's file maps). A pier the app's own written guide lists was
// checked when the guide was written, and one placed on a guess (unknown) is asked about already.
let pierBerth = null;
const berthOf = (d, city, p) => typeof pierBerth !== "function" || !p || p.unknown || !!(city && city.builtin) || !KEngine.fin(p.lat) || !KEngine.fin(p.lng) || !!pierBerth(d, city, p)
  || gatesKnown().some(g => g.k === "cruise" && (keyOf(g.name) === keyOf(p.name) || (!!p.knownAt && keyOf(g.name) === keyOf(p.knownAt))) && hav(g, p) <= 0.15) // one of those terminals, kept in another guide (or placed at one, E197)
  || (ferryDay(d) && !!KEngine.ferrySaid && KEngine.ferrySaid(p)); // on a day off or onto a ferry, a ferry's terminal by its name
// A day off or onto a ferry is asked and told in a ferry's words: its terminal, on the ferry ticket (E194: a test trip's
// ferry days were told of "your ship" and "your cruise documents", with no form to name the terminal). What hangs on where
// it is: on a port day the way back, on a boarding or leaving day the time to leave for it, on an arriving day every ride.
const ferryDay = d => !!d && (d.type === "arrival" || d.type === "departure") && d.mode === "ferry";
const pierWords = d => ferryDay(d) ? { v: "ferry", pier: "terminal", docs: "your ferry ticket" } : { v: "ship", pier: "pier", docs: "your cruise documents" };
const pierStakes = d => { const w = pierWords(d); return d && d.type === "arrival" ? `every ride time depends on where you get off the ${w.v}` : d && (d.type === "embark" || d.type === "departure") ? `every ride time and the time to leave for the ${w.v} depend on where it is` : `every ride time and the time to head back depend on where the ${w.v} is`; };
const pierNext = (d, own) => { const w = pierWords(d); return pointChoices(d, cityFor(d)).length ? `Pick the ${w.pier} your ${w.v} uses, or name ${own ? "another" : "it"} from ${w.docs},` : own ? `Check the ${w.pier} on ${w.docs} and name it again` : `Name the ${w.pier} on ${w.docs}`; };
// A listed pier nothing says ships tie up at, said as it is (E194).
const noBerthMsg = (P, d) => `${P.name}, the place this trip has for your ${pierWords(d).v}, doesn't name a pier, quay, berth or ${ferryDay(d) ? "ferry" : "cruise"} or passenger terminal, and nothing else I have says ships tie up there. So this day isn't planned from it: ${pierStakes(d)}. ${pierNext(d)} and the day is planned from there.`;
// A listed pier no ship ties up at, by its name (R-07, E193: KEngine.notShipKind), said the same way.
const notPierMsg = (P, d) => `${P.name}, the ${pierWords(d).pier} this trip has for your ${pierWords(d).v}, is by its name ${P.notPier}, where no ship ties up. So this day isn't planned from it: ${pierStakes(d)}. ${pierNext(d)} and the day is planned from there.`;
// Said plainly, before asking where the ship docks.
// A pier the traveler named is said as theirs (E195).
const isleSaid = s => s === "an island" ? "an island" : s + ", an island";
// The pier or airport a day is planned from when the first one the trip lists isn't used (nothing picked yet), and why
// each one listed before it isn't (E194 review).
const switchMsg = (P, d) => { const air = !!P.skipped && P.skipped.some(x => x.notGate), w = air ? { pier: "airport", docs: "your booking", one: true } : Object.assign({ one: ferryDay(d) }, pierWords(d)), S = P.skipped || [];
  const why = x => x.unknown ? "couldn't be placed on the map" : x.notGate ? "isn't an airport with passenger flights that I know of" : x.acrossIsle ? `is on ${isleSaid(x.acrossIsle)} across the water from ${bareName(d.destination)}` : x.notPier ? `is by its name ${x.notPier}, where no ship ties up`
    : `doesn't name a pier, quay, berth or ${ferryDay(d) ? "ferry" : "cruise"} or passenger terminal, and nothing else I have says ships tie up there`;
  const said = S.length === 1 ? `${S[0].name}, listed first for this trip, ${why(S[0])}, so it isn't used.` : `The ${w.pier}s listed before it for this trip aren't used: ${S.map(x => `${x.name} ${why(x)}`).join("; ")}.`;
  return `Planned from ${P.name}. ${said} If ${w.docs} ${w.one ? "names" : "name"} another ${w.pier}, choose it in Edit this day.`; };
const acrossPierMsg = (P, d) => `${P.name}, ${P.own ? `the ${pierWords(d).pier} you named` : `the ${pierWords(d).pier} this trip has for your ${pierWords(d).v}`}, is on ${isleSaid(P.acrossIsle)} across the water from ${bareName(d.destination)}, with no path to it on the map and no ship pier mapped there. So this day isn't planned from it: ${pierStakes(d)}. ${pierNext(d, P.own)} and the day is planned from there.`;
function lodgingFor(d, city) {
  const k = cityKeyFor(d) || keyOf(d.destination);
  const L = trip.lodging[k] || { idx: 0 };
  const real = v => v !== null && v !== "" && KEngine.fin(v) && +v !== 0;
  if (L.idx === "custom" && L.ll && real(L.ll.lat) && real(L.ll.lng)) return { name: L.how === "street" ? "your stay on " + String(L.name || "").trim() : String(L.name || "").trim() || "Your hotel", lat: +L.ll.lat, lng: +L.ll.lng };
  const list = pointList(city, "hotel");
  // A hotel typed in (or brought in with a trip) that the map hasn't placed yet never blanks the day (Richard's
  // boarding day, Nov 19: "Choose where you're staying" and nothing else). The day starts from the guide's first
  // hotel area or the city centre, marked approx, and says so, until the hotel's spot is known. (Carried over from the
  // demo copy, Nov 20.)
  const wanted = L.idx === "custom" ? String(L.name || "").trim() : "";
  const mark = p => L.idx === "custom" && p ? Object.assign({}, p, { approx: true, wanted }) : p;
  const hit = L.idx === "custom" ? list[0] : (list[L.idx] || list[0]);
  if (hit) return mark(hit);
  // A guide with no hotel areas listed: start from the city center rather than stopping the day plan.
  const c = pointList(city, "point")[0] || (city && city.sites && city.sites[0]);
  return c ? mark({ name: "Hotel near " + c.name, lat: c.lat, lng: c.lng }) : null;
}
// The day's note when the hotel isn't placed on the map yet (see lodgingFor).
const approxStayNote = L => L && L.approx ? `We couldn't place ${L.wanted || "your hotel"} on the map yet, so today's plan uses ${L.name} as your hotel. Ride times from your real hotel may differ: add its street address under Trip to make them exact.` : null;
function dayPoint(d, city) {
  const listKey = d.type === "port" || d.type === "embark" ? "cruise" : MODES[d.mode].list;
  // The pier the traveler named from their cruise documents and picked on the map (when the map search found none):
  // a real place they confirmed, never a guess (Nov 21 outside check: Dubrovnik and Reykjavik port days stayed blank).
  // An air, cargo or container terminal is no pier, even one saved before the app knew it (E58): the day asks again.
  const shipOk = p => typeof KEngine === "undefined" || !KEngine.notShipPlace || !KEngine.notShipPlace(p);
  // One that stands across the water from the place (R-06, Dec 30, E195: picked from the map search on the day's form,
  // it was planned from with a taxi over the water; the rule refused only a listed pier) is never planned from either,
  // and never swapped for another by a word of its name: the day says so and asks again.
  if (listKey === "cruise" && d.pier && KEngine.fin(d.pier.lat) && KEngine.fin(d.pier.lng) && shipOk(d.pier)) { const own = { name: d.pier.name, lat: +d.pier.lat, lng: +d.pier.lng, note: "The pier you named, found on the map.", own: true };
    const ownIsle = acrossOf(d, city, own); return ownIsle ? Object.assign(own, { unknown: true, acrossIsle: ownIsle }) : own; }
  // The same for an airport or station the guide doesn't list (first-time traveler walk, Nov 22: Rome's arrival and
  // leaving days said "Choose your arrival airport" with no airport to choose, and stopped there).
  // An airport that is no airport a traveler flies to (a terminal, a heliport, one closed or not built yet: round 6a
  // tester) is never planned from, whether picked from the list or found by name: the day says so and asks again.
  const notAir = p => listKey === "airport" && p && !p.unknown && typeof KEngine !== "undefined" && KEngine.gateOk && !KEngine.gateOk("airport", p === dayGate ? Object.assign({}, p, { kind: d.gate.mapKind || "" }) : p);
  const flag = p => notAir(p) ? Object.assign({}, p, { unknown: true, notGate: true }) : p;
  let dayGate = null;
  if ((listKey === "airport" || listKey === "station") && d.gate && d.gate.kind === listKey && KEngine.fin(d.gate.lat) && KEngine.fin(d.gate.lng)) return flag(dayGate = { name: d.gate.name, lat: +d.gate.lat, lng: +d.gate.lng, note: "The " + listKey + " you named, found on the map.", own: true });
  const list = placedList(city, listKey); let p = list[d.pointIdx] || list[0] || null; const p0 = p;
  // Nothing picked yet: the first listed airport that is a real one, never a terminal or a closed field listed before it.
  if (notAir(p) && !d.pointPicked && !(d.pointIdx > 0)) p = list.find(x => !x.unknown && !notAir(x)) || p;
  // A ship's pier across the water from the place (on an island no path on the map reaches, with no ship pier mapped
  // there) is never planned from (R-06, Dec 30, E190: a saved trip's pier stood in a cove of an island off the old town,
  // and the ride back to it was a taxi). Nothing picked yet: the first listed pier that is not; none, or that one picked:
  // the day says why and asks where the ship docks.
  const isle = x => listKey === "cruise" ? acrossOf(d, city, x) : "";
  if (isle(p) && !d.pointPicked && !(d.pointIdx > 0)) p = list.find(x => !x.unknown && !isle(x)) || p;
  const across = isle(p); if (across) return Object.assign({}, p, { unknown: true, acrossIsle: across });
  // A listed pier no ship ties up at (R-07: by its name an air, cargo or container terminal or a seaplane base) is never
  // planned from either, also one a saved guide kept from before that rule (Dec 30, E193: a saved trip's ship day was
  // planned from an air cargo terminal by the airport; the rule refused only a pier the traveler named, E58). Nothing
  // picked yet: the first listed pier that is one; none, or that one picked: the day says what it is and asks.
  const notPier = x => listKey === "cruise" && !!x && !x.unknown && typeof KEngine !== "undefined" && !!KEngine.notShipPlace && KEngine.notShipPlace(x);
  if (notPier(p) && !d.pointPicked && !(d.pointIdx > 0)) p = list.find(x => !x.unknown && !notPier(x) && !isle(x)) || p;
  if (notPier(p)) return Object.assign({}, p, { unknown: true, notPier: KEngine.notShipKind(p) || "no pier" });
  // A listed pier nothing says ships tie up at (R-07, Dec 30, E194: a saved trip's ship day was planned from a cargo
  // terminal 7.75 km from the day's sights, named in the port's own language, with a taxi of 51 min back to it; others
  // were a whole port's or harbour's name, kept from an older map search that saved no map kind): never planned from.
  // Nothing picked yet: the first listed pier something says ships tie up at; none, or that one picked: the day says
  // so and asks where the ship docks.
  const noBerth = x => listKey === "cruise" && !!x && !x.unknown && !notPier(x) && !berthOf(d, city, x);
  if (noBerth(p) && !d.pointPicked && !(d.pointIdx > 0)) p = list.find(x => !x.unknown && !notPier(x) && !isle(x) && !noBerth(x)) || p;
  if (noBerth(p)) return Object.assign({}, p, { unknown: true, noBerth: true });
  // More than one real station or airport and the traveler hasn't said which: asked, never guessed (Nov 20 tester).
  // The traveler named the airport or station when making the trip and it isn't found yet (not in the guide's list, not
  // on the map): the day is never planned from another one in its place (R-41). It asks, with their name filled in.
  if (d.gateWant && !d.pointPicked && !(d.pointIdx > 0) && (listKey === "airport" || listKey === "station")) return { name: String(d.gateWant), lat: p ? p.lat : null, lng: p ? p.lng : null, unknown: true, gateWant: true };
  const ask = pointAsk(d, list, listKey);
  // Planned from another listed pier or airport than the first, with nothing picked: the day says which one and why each
  // one listed before it isn't used, never silently (Dec 30, the E194 review: a switch said nowhere, for a pier across the
  // water, E190, one that is no pier by its name, E193, one nothing says ships tie up at, E194, and an airport with no
  // passenger flights listed first).
  if ((listKey === "cruise" || listKey === "airport") && p && p0 && p !== p0 && !d.pointPicked && !(d.pointIdx > 0)) {
    const why = x => x.unknown ? { unknown: true } : notAir(x) ? { notGate: true } : isle(x) ? { acrossIsle: isle(x) } : notPier(x) ? { notPier: KEngine.notShipKind(x) || "no pier" } : noBerth(x) ? { noBerth: true } : null;
    const skipped = list.slice(0, Math.max(0, list.indexOf(p))).map(x => why(x) && Object.assign({ name: x.name }, why(x))).filter(Boolean);
    if (skipped.length) return Object.assign({}, p, ask ? { ask } : {}, { skipped, usedIdx: list.indexOf(p) }); }
  return p && ask ? Object.assign({}, p, { ask }) : flag(p);
}
// A day that asks which station, airport or cruise terminal: the choices as one tap each, on the page that asks
// (Nov 22 first-timer check: the sample trip's Barcelona day said "Choose it in the day's settings", three taps and a
// drop-down away).
function pointChoices(d, city) {
  if (!d || !city || d.type === "land" || d.type === "sea") return [];
  const listKey = d.type === "port" || d.type === "embark" ? "cruise" : (MODES[d.mode] || {}).list, list = placedList(city, listKey), ask = pointAsk(d, list, listKey) || [];
  return ask.map(n => ({ name: n, idx: list.findIndex(x => x.name === n) })).filter(x => x.idx >= 0);
}
function planErrCard(d, plan) {
  const err = plan ? plan.error : "Set up your day first.", ch = plan && !lostWhy(d) ? pointChoices(d, cityFor(d)) : []; // a day the app can't read: Edit this day, no station or airport to pick (E170)
  // A flight or train in the small hours: this morning or tonight, one tap each (kept on the day as d.nightDep).
  if (plan && plan.askNight) return `<div class="card empty nightask"><p>${esc(err)}</p><div class="actions"><button class="btn ghost" data-act="nightdep" data-v="morning">Early this morning</button><button class="btn ghost" data-act="nightdep" data-v="night">Late tonight, after midnight</button></div></div>`;
  // A flight, train or ferry time not given yet (R-41): typed right here, one field and one tap, never guessed.
  if (plan && (plan.askArrive || plan.askLeaveTime)) { const to = plan.askArrive && throughFrom(d) ? throughFrom(d) : d, i = trip.days.indexOf(to);
    return `<div class="card empty timeask"><p>${esc(err)}</p><div class="field"><label for="askTimeIn">Time on your booking</label><input type="time" id="askTimeIn" value=""></div><div class="actions"><button type="button" class="btn" data-act="asktime" data-i="${i}">Save the time</button></div></div>`; }
  if (!ch.length) return `<div class="card empty"><p>${esc(err)}</p><button class="btn" data-goto="trip">Edit this day</button></div>`;
  return `<div class="card empty pointask"><p>${esc(String(err).replace(/ Choose it in the day's settings[^:]*:/, " Choose yours:"))}</p><div class="actions">${ch.map(c => `<button class="btn ghost" data-act="pointpick" data-idx="${c.idx}">${esc(c.name)}</button>`).join("")}</div></div>`;
}
function pointAsk(d, list, listKey) {
  // A pier across the water from the place is never offered, and one picked before is asked about again, with the others
  // listed as one tap each, even one alone (E190).
  // The same for a picked pier no ship ties up at (E193; the choices never offer one: KEngine.gateChoices), and one
  // nothing says ships tie up at (E194; never offered either).
  const city = listKey === "cruise" ? cityFor(d) : null, isle = x => city && x ? acrossOf(d, city, x) : "", picked = (list || [])[d.pointIdx] || (list || [])[0],
    // A pier the traveler named across the water (E195): the listed piers are offered, even one alone.
    ownAcross = listKey === "cruise" && !!d.pier && KEngine.fin(d.pier.lat) && KEngine.fin(d.pier.lng) && !(KEngine.notShipPlace && KEngine.notShipPlace(d.pier)) && !!isle({ name: d.pier.name, lat: +d.pier.lat, lng: +d.pier.lng }),
    noBerth = x => listKey === "cruise" && !!x && !x.unknown && !(KEngine.notShipPlace && KEngine.notShipPlace(x)) && !berthOf(d, city, x),
    acrossPick = ownAcross || (!!(d.pointPicked || d.pointIdx > 0) && (!!isle(picked) || (listKey === "cruise" && !!picked && !picked.unknown && !!KEngine.notShipPlace && KEngine.notShipPlace(picked)) || noBerth(picked)));
  if ((!acrossPick && (d.pointPicked || d.pointIdx > 0)) || (listKey !== "station" && listKey !== "airport" && listKey !== "cruise") || (list || []).length < (acrossPick ? 1 : 2) || typeof KEngine === "undefined" || !KEngine.gateChoices) return null;
  // A port with more than one cruise pier is asked too (Round 1: the ride back timed to the wrong pier). A ferry's day
  // offers its ferry terminals, which a cruise ship's choices leave out (E194).
  const ch = KEngine.gateChoices(list.filter(x => !x.unknown && !isle(x) && !noBerth(x)), (listKey === "cruise" && !ferryDay(d)) || listKey === "airport" ? listKey : undefined); return ch.length > (acrossPick ? 0 : 1) ? ch.map(x => x.name) : null;
}
// A leaving or boarding day with no night in the city: the day before it in the list is an arrival here on the same
// date (off the cruise and flying home; off the plane and onto the ship). That arrival's morning is part of this plan.
function throughFrom(d) {
  if (!d || (d.type !== "departure" && d.type !== "embark")) return null;
  const i = trip.days.indexOf(d), p = i > 0 ? trip.days[i - 1] : null;
  return p && p.type === "arrival" && p.date && p.date === d.date && (cityKeyFor(p) || keyOf(mainPlace(p))) === (cityKeyFor(d) || keyOf(mainPlace(d))) ? p : null;
}
const throughTo = d => d && d.type === "arrival" ? (n => throughFrom(n) === d ? n : null)(trip.days[trip.days.indexOf(d) + 1]) : null;
function fixedStop(p, label, minutes) { return Object.assign({}, p, { id: "fx-" + label.replace(/\W+/g, "-").toLowerCase(), name: label, minutes, fixed: true }); }

// The time window and the fixed points at each end of a day.
// "Hours to sightsee" are for seeing things: a lunch that falls inside them is added on top, not taken out.
const lunchIn = (from, hours) => { const end = from + hours * 60, L = MEALS[0]; return from < L.to - 30 && end > L.from + 45 ? Math.max(end, Math.min(end + L.len, MEALS[1].from)) : end; }; // never pushed into dinner time
// Where a start point (hotel area, port, airport, station) goes once the map lookup has answered: k its kind, site a
// sight of the same name, r the lookup's answer, mid the middle of the city's sights.
// The cruise terminals and airports Kairoute's own guides already know, kept in the app (so offline too): when the
// map lookup can't place a port, the same port in a built-in guide (same town word, e.g. "Civitavecchia", within
// reach of the city) gives its real spot. Live Rome day, Nov 16: "Civitavecchia Port" from a written guide wasn't
// found by the lookup and the day stayed empty although the app knows exactly where that terminal is.
let gateList = null; if (typeof window !== "undefined") window.__kairouteKnownGate = (k, name, mid) => [knownGate(k, { name }, mid, 150), (gateList || []).length];
// The cruise terminals and airports the app's own written guides list (checked when each guide was written), each with
// its guide's place (a terminal's name may name only its port town, the place it serves being the guide's).
function gatesKnown() {
  if (!gateList) { gateList = []; try { for (const [c] of (typeof BUILTIN_CITIES === "undefined" ? [] : BUILTIN_CITIES)) for (const kk of ["cruise", "airport"]) ((c.starts || {})[kk] || []).forEach(g => { if (KEngine.fin(g.lat) && KEngine.fin(g.lng)) gateList.push({ k: kk, name: g.name, city: c.city || c.name || "", lat: +g.lat, lng: +g.lng }); }); } catch (e) {} }
  return gateList; }
// A listed pier or airport the map lookup can't place takes a known terminal's spot only where its name names that
// terminal and no other (Dec 30, E200: on one shared word, "Stazione Marittima di Salerno" took the Naples terminal's spot
// 45 km away, "Mykonos old port" the new port's, "Madrid airport" Terminal 4's of the two known): every word of its name
// is in that terminal's name or its guide's place, one of them names a place, and no other known terminal of the kind
// within reach has them all. Words that name no particular place are left out (port, terminal, maritime station, in the
// guides' languages); one that tells two apart is kept (old, new, a terminal's number) but never names a place alone.
const GATE_GENERIC = /^(port|ports|porto|puerto|cruise|cruises|terminal|terminals|ship|ships|harbou?r|pier|piers|quay|berth|dock|docks|wharf|marina|stazione|stazioni|marittima|marittime|molo|banchina|muelle|quai|gare|maritime|limani|limenas|liman|bay|tender|landing|international|airport|airports|aeroporto|aeropuerto|aeroport|station|from|the|of|de|di|del|della|dei|la|le|el|il|lo|da|du|des|and|at|on|in)$/;
const GATE_QUAL = /^(new|old|main|north|south|east|west|central|centre|center|grand|grande|great|little|upper|lower|inner|outer|[a-z]|\d+[a-z]?)$/;
const gateWords = n => keyOf(n || "").split(" ").map(w => /^t\d+$/.test(w) ? w.slice(1) : w).filter(w => w && !GATE_GENERIC.test(w));
function knownGate(k, p, mid, lim) {
  gatesKnown();
  const mine = gateWords(p && p.name); if (!mine.some(w => !GATE_QUAL.test(w))) return null;
  const hit = gateList.filter(g => g.k === k && (!mid || hav(g, mid) <= lim) && (W => mine.every(w => W.includes(w)))(gateWords(g.name).concat(gateWords(g.city))));
  return hit.length === 1 ? hit[0] : null;
}
function placeStart(k, p, site, r, mid) {
  const gate = k === "airport" || k === "cruise", dep = gate || k === "station", lim = gate ? 150 : 15, moved = /Location approximate: city centre\./.test(p.note || "");
  const at = { lat: numV(p.lat), lng: numV(p.lng) };
  if (moved) p.note = String(p.note).replace(/\s*Location approximate: city centre\./, "").trim();
  if (site && !gate) { p.lat = numV(site.lat); p.lng = numV(site.lng); }
  else if (r && r.real && r.lat != null && hav(r, mid) <= lim) { p.lat = r.lat; p.lng = r.lng; delete p.unknown; }
  else if (gate && knownGate(k, p, mid, lim)) { const g = knownGate(k, p, mid, lim); p.lat = g.lat; p.lng = g.lng; p.knownAt = g.name; delete p.unknown; } // the terminal it names kept with it (E200: ships tie up there, R-07)
  // A pier, airport or station nothing sure places (the map lookup doesn't find it, and it is none of the app's own known
  // terminals) is marked unplaced, wherever the guide put it: the day is never planned from a guess, it asks (Dec 30,
  // E201: a written guide's own spot was kept as sure within 150 km of the sights, or 15 km for a station, and a station
  // moved to the city centre before lost its mark when checked again).
  else if (dep) p.unknown = true;
  // Anything else far off, or moved before, is at the city centre and says so.
  else if (moved || hav(at, mid) > lim) { p.lat = mid.lat; p.lng = mid.lng; p.note = ((p.note || "") + " Location approximate: city centre.").trim(); }
  return p;
}
if (typeof window !== "undefined") window.__kairoutePlaceStart = (k, p, site, r, mid) => placeStart(k, Object.assign({}, p), site, r, mid);
if (typeof window !== "undefined") window.__kairoutePortTest = (i, patch) => { const d = trip.days[i], c = cityFor(d), P = dayPoint(d, c); if (!P) return { error: "no point" }; const was = Object.assign({}, P); Object.assign(P, patch); let w; try { w = dayWindow(d, c); } finally { for (const k of Object.keys(P)) delete P[k]; Object.assign(P, was); } return { name: P.name, error: w.error || null, unsure: !!w.unsure }; };
// Test hook: a port whose pier the map search couldn't find (every listed pier unknown, under a name no built-in guide knows).
if (typeof window !== "undefined") window.__kairouteLosePier = i => { const d = trip.days[i], c = d && cityFor(d); if (!c) return false; pointList(c, "cruise").forEach(p => { p.unknown = true; p.name = "Cruise port of Nowhere Bay"; }); delete d.pier; render(); return true; };
// STARTS_V 2: cruise ports and airports are never moved to the city centre (guides checked before are checked again).
// STARTS_V 3 (Dec 30, E200, E201): a pier, airport or station nothing sure places is marked unplaced, and a listed name takes
// a known terminal's spot only by its name, so guides placed before are placed again.
const STARTS_V = 3;
// A start point placed on a guess (a port or airport the map lookup couldn't find, or one an older guide moved to the
// city centre): no plan is built from it, because every ride time and the leave-by would be wrong.
const notGateMsg = P => `${P.name} isn't an airport with passenger flights that I know of, so this day isn't planned from it. Name the airport on your booking and the day is planned from there.`;
const unsurePoint = P => !!P && (P.unknown || /Location approximate: city centre/.test(P.note || ""));
// What a day planned from no start point says when nothing places it (Dec 30, E203: it said "It's being looked up again",
// but nothing looks a guide's start point up again once it is checked, and it said "arrival point" on a leaving day and
// "head back" on an arriving one): what is at stake and what to do, in the words of a pier that is none (E193).
const unsureMsg = (P, d) => {
  const k = askKind(d), choose = pointChoices(d, cityFor(d)).length > 0, word = (MODES[d.mode] || {}).word || "starting point";
  const w = k === "cruise" ? pierWords(d) : k === "airport" ? { v: "flight", pier: "airport", docs: "your booking" } : k === "station" ? { v: "train", pier: "station", docs: "your ticket" } : null;
  const stakes = k === "cruise" ? pierStakes(d) : d.type === "arrival" ? "every ride time depends on where you arrive" : d.type === "departure" ? `every ride time and the time to leave${w ? " for the " + w.v : ""} depend on where it is` : "every ride time depends on where it is";
  const next = w ? `${choose ? `Pick the ${w.pier} your ${w.v} uses, or name it from ${w.docs},` : `Name the ${w.pier} on ${w.docs}`} and the day is planned from there.` : choose ? `Pick another ${word} in Edit this day and the day is planned from there.` : `Check the ${word} in Edit this day.`;
  return `We couldn't find exactly where ${P.name} is, so this day isn't planned on a guess: ${stakes}. ${next}`;
};
function dayWindow(d, city) {
  const L = lodgingFor(d, city), P = dayPoint(d, city);
  const w = { head: [], tail: [], start: 0, endBy: 0, notes: [], notesEnd: [], buffer: 0 };
  if (approxStayNote(L) && !throughFrom(d)) w.notes.push(approxStayNote(L));
  if (P && P.notGate && !throughTo(d) && d.type !== "land") return { error: notGateMsg(P), unsure: true };
  if (P && P.acrossIsle && !throughTo(d) && d.type !== "land") return { error: acrossPierMsg(P, d), unsure: true };
  if (P && P.notPier && !throughTo(d) && d.type !== "land") return { error: notPierMsg(P, d), unsure: true };
  if (P && P.noBerth && !throughTo(d) && d.type !== "land") return { error: noBerthMsg(P, d), unsure: true };
  if (unsurePoint(P) && !throughTo(d) && d.type !== "land") return { error: unsureMsg(P, d), unsure: true };
  // The day is planned from another listed pier or airport than the first: said where it comes in (E194 review).
  if (P && P.skipped && d.type !== "land") (d.type === "embark" || d.type === "departure" ? w.notesEnd : w.notes).push(switchMsg(P, d));
  if (throughTo(d)) return { error: "This day's plan is on the next page, with your " + (throughTo(d).type === "embark" ? "boarding" : "departure") + ".", through: true };
  if (d.type === "land") {
    if (!L) return { error: "Choose where you're staying in " + d.destination + "." };
    w.head = [L]; w.tail = d.returnToStart ? [L] : [];
    w.start = toMin(d.startTime); w.endBy = Math.min(23 * 60 + 30, lunchIn(w.start, d.hours)); w.sightFrom = w.start;
    w.startLabel = "Leave " + L.name; w.endLabel = "Back at " + L.name;
  } else if (d.type === "arrival") {
    if (!L) return { error: "Choose where you're staying in " + d.destination + "." };
    if (!P) return { error: "Choose your arrival " + MODES[d.mode].word + "." };
    const m = MODES[d.mode];
    w.start = toMin(d.time) + m.clear;
    w.head = [P, fixedStop(L, "Check in or drop bags at " + L.name, 20)];
    // "Hours to sightsee" start once you've dropped your bags: the ride in and check-in don't eat into them.
    w.sightFrom = w.start + chainCost(w.head); w.tail = [L]; w.endBy = Math.min(23 * 60, lunchIn(w.sightFrom, d.hours));
    w.startLabel = (d.mode === "ship" ? "Off the ship at " : "Out of ") + P.name;
    w.endLabel = "Back at " + L.name;
    w.notes.push(`${m.label} arrives ${d.time}. We allow ${dur(m.clear)} to get ${d.mode === "flight" ? "off the plane and through baggage claim (and passport control after a flight from abroad)" : d.mode === "ship" ? "off the ship with your luggage" : d.mode === "train" ? "off the train" : "parked and on your way"}.`);
  } else if (d.type === "departure" || d.type === "embark") {
    // Leaving days and boarding days: sightseeing until it's time to collect the bags and go, never past a
    // conservative "be there by" (flight: 3 h, train: 30 min, ship: an hour before all aboard). The last ride gets
    // extra time for traffic like the ride back to a ship, and far day trips are never planned (see the day fill).
    const ship = d.type === "embark", m = ship ? MODES.ship : MODES[d.mode], thru = throughFrom(d);
    if (!P) return { error: ship ? "Choose the cruise port." : "Choose your departure " + m.word + "." };
    const end = Object.assign({}, P, { deadline: true });
    // Boarding: the cruise line gives each passenger a boarding (check-in) time. With it, the plan gets you to the
    // terminal at that time; never later than an hour before all aboard, when check-in starts closing.
    const latest = ship ? shipToPort(d, d.allAboard) - 60 : null, bt = ship ? boardAt(d) : null;
    w.endBy = ship ? (bt != null ? Math.min(bt, latest) : latest) : toMin(d.time) - m.need;
    if (ship) { w.boardAt = bt; w.latest = latest; }
    w.beBy = w.endBy; w.deadlineWord = ship ? "the cruise terminal" : "the " + m.word;
    if (thru) {
      // Off a ship, plane or train and leaving the same day, with no hotel: the bags go into storage near where
      // you arrive (or stay with you), and you collect them on the way out.
      const am = MODES[thru.mode] || MODES.flight, A = dayPoint(thru, city); if (!A) return { error: "Choose where you arrive." };
      w.start = toMin(thru.time) + am.clear; w.through = true;
      w.head = d.noBags ? [A] : [A, fixedStop(A, "Leave your bags in luggage storage", 15)];
      w.tail = d.noBags ? [end] : [fixedStop(A, "Collect your bags", 15), end];
      w.startLabel = (thru.mode === "ship" ? "Off the ship at " : "Out of ") + A.name;
      w.bagsNote = { i: w.notes.length, at: A.name, am, thru };
      w.notes.push(`${am.label} arrives ${thru.time}. We allow ${dur(am.clear)} to get ${thru.mode === "ship" ? "off the ship with your luggage" : thru.mode === "flight" ? "off the plane and through baggage claim (and passport control after a flight from abroad)" : "off with your luggage"}.${d.noBags ? "" : " Book luggage storage near " + A.name + " ahead (a left-luggage desk or a storage shop), or ask " + (thru.mode === "ship" ? "your cruise line about luggage transfer." : "your hotel or station.")}`);
    } else {
      if (!L) return { error: "Choose where you're staying in " + d.destination + "." };
      w.start = toMin(d.startTime);
      w.head = [L]; w.tail = d.noBags ? [end] : [fixedStop(L, "Collect bags at " + L.name, 15), end];
      w.startLabel = "Check out of " + L.name;
      if (!d.noBags) w.notes.push("Most hotels keep your bags for the day after check-out: ask at the desk.");
    }
    w.endLabel = ship ? "Boarding at " + P.name : "At " + P.name;
    // Flying in on the day the ship sails (Richard's brother's Bahamas cruise, Jan 2027: a connecting flight lands
    // 11:25, all aboard 15:30). A late or missed flight is the commonest way to miss a ship, and the ship doesn't wait,
    // so the day says so plainly; and when less than 3 hours would be left for sightseeing (bags, rides and the
    // "be there by" taken out), there is no sightseeing at all: straight from the airport to the ship.
    if (ship && thru && thru.mode === "flight") {
      const free = w.endBy - w.start - chainCost(w.head) - chainCost(w.tail);
      if (free < STRAIGHT_MIN) { w.straight = true; w.head = [w.head[0]]; w.tail = [end]; w.sightFrom = w.start; }
      // Straight from the airport to the ship, the bags go with you to the ship, never into storage (Nov 21, Bahamas
      // test trip: the day said to book luggage storage near the airport).
      if (w.straight && w.bagsNote && !d.noBags) { const b = w.bagsNote;
        w.notes[b.i] = `${b.am.label} arrives ${b.thru.time}. We allow ${dur(b.am.clear)} to get off the plane and through baggage claim (and passport control after a flight from abroad). Your bags go with you to the ship: porters take them at the cruise terminal.`; }
      w.notes.push(w.straight
        ? `You fly in the day the ship sails, so today goes straight from the airport to the ship: there isn't enough time for sightseeing with a safe margin. A late or missed flight is the most common way travelers miss a ship, and the ship won't wait. Keep your airline's and cruise line's phone numbers handy, and if a delay is announced, call the cruise line at once.`
        : `You fly in the day the ship sails. A late or missed flight is the most common way travelers miss a ship, and the ship won't wait: if your flight is delayed, skip the sightseeing and go straight to the port.`);
    }
    // Bags are stored only with an hour or more to use between leaving and collecting them: else straight on with the bags
    // (outside test, Nov 22: bags left at 8:30 and collected at 8:45). The engine has the same rule (E.BAGS_STORE_MIN).
    if (thru && !w.straight && !d.noBags) {
      const free = w.endBy - w.start - chainCost(w.head) - chainCost(w.tail);
      if (free < 60) { w.straight = true; w.head = [w.head[0]]; w.tail = [end]; w.sightFrom = w.start;
        if (w.bagsNote) { const b = w.bagsNote; w.notes[b.i] = `${b.am.label} arrives ${b.thru.time}. We allow ${dur(b.am.clear)} to get ${b.thru.mode === "ship" ? "off the ship with your luggage" : b.thru.mode === "flight" ? "off the plane and through baggage claim" : "off with your luggage"}.`; }
        w.notes.push(`There's less than an hour between getting off and the time to leave for ${ship ? "the ship" : "your " + m.word}, so the plan goes straight on with your bags: storing them wouldn't leave time to use.`); }
    }
    if (ship) w.notesEnd.push(...boardNotes(d, w));
    else w.notesEnd.push(`${m.label} leaves ${d.time}: be at the ${m.word} by ${fmt(w.endBy)}, ${dur(m.need)} early${d.mode === "flight" ? " for an international flight" : ""}.`);
  } else if (d.type === "port") {
    if (!P) return { error: "Choose where the ship docks." };
    w.start = shipToPort(d, d.portArrive) + (d.tender ? 60 : 30); w.endBy = shipToPort(d, d.allAboard) - 45; w.buffer = 45;
    w.head = [Object.assign({}, P, { leaveWhenReady: true })]; w.tail = [Object.assign({}, P, { backToShip: true })];
    w.startLabel = (d.tender ? "Tender ashore to " : "Off the ship at ") + P.name; w.endLabel = d.tender ? "At the tender pier, for the boat back to the ship" : "Back at the ship";
    // A tender port both ways (outside test round 7b: the way back ended in a taxi "Back at the ship"): the boats back stop
    // before all aboard and queue, so the plan has you at the pier earlier than at a dock, and says so.
    if (d.tender) w.notesEnd.push(`This is a tender port: the boats back to the ship stop before all aboard and can have a long queue, so the plan has you at the tender pier ${(typeof KEngine !== "undefined" && KEngine.TENDER_BACK) || 30} min earlier than it would at a dock. The ship's daily program gives the last tender: if it is earlier than the time shown, leave earlier.`);
    w.notes.push(`Ship docks ${d.portArrive}${d.tender ? " (tender port, so we allow an hour to get ashore)" : ""}.`);
  }
  if (!KEngine.fin(w.start) || !KEngine.fin(w.endBy)) return { error: "Add the times for this day." };
  return w;
}

// ---------- Route planning ----------
function routeCost(order, O, Z) {
  let c = 0, prev = O;
  for (const p of order) { c += tmin(prev, p); prev = p; }
  if (Z) c += tmin(prev, Z);
  return c;
}
// The traveler's own order (they dragged the stops, Richard Nov 16): while a day with one is planned, ownOrd maps
// each of its stops to its place. Routing and polishing keep those stops in that order; meals, quick sights on the
// way and stops added later still go wherever they fit best. If the order costs a stop (it would close first, or the
// day would run past a ship, train or flight time), the stop drops, never the safety margin.
// A meal the traveler dragged (mealPin: label -> the stop it comes right after, "^" = before the first stop) stays
// there; the place to eat is then chosen near that point of the route (polishDay's meal swaps).
let ownOrd = null, mealPin = null;
const ownKey = x => !!(x && !x.mealOf && ownOrd && ownOrd.has(x.id));
const pinAt = (q, label) => { const at = mealPin[label]; if (at === "^") return 0; const i = q.findIndex(x => !x.mealOf && x.id === at); return i < 0 ? -1 : i + 1; };
function keepOwn(q) {
  let out = q;
  if (ownOrd) {
    const slots = [], items = []; q.forEach((x, i) => { if (ownKey(x)) { slots.push(i); items.push(x); } });
    if (items.length > 1) { items.sort((a, b) => ownOrd.get(a.id) - ownOrd.get(b.id)); out = q.slice(); slots.forEach((at, k) => { out[at] = items[k]; }); }
  }
  if (mealPin) for (const label of Object.keys(mealPin)) {
    const mi = out.findIndex(x => x.mealOf && x.mealOf.label === label && !x.mealOf.booked); if (mi < 0) continue;
    const rest = out.slice(); const [m] = rest.splice(mi, 1); const at = pinAt(rest, label); if (at < 0) continue;
    rest.splice(at, 0, m); out = rest;
  }
  return out;
}
function ownOk(q) {
  if (ownOrd) { let last = -1; for (const x of q) if (ownKey(x)) { const v = ownOrd.get(x.id); if (v < last) return false; last = v; } }
  if (mealPin) for (const label of Object.keys(mealPin)) {
    const mi = q.findIndex(x => x.mealOf && x.mealOf.label === label && !x.mealOf.booked); if (mi < 0) continue;
    const rest = q.slice(); rest.splice(mi, 1); const at = pinAt(rest, label); if (at >= 0 && at !== mi) return false;
  }
  return true;
}
function optimize(nodes, O, Z) { return keepOwn(optimizeFree(nodes, O, Z)); }
function optimizeFree(nodes, O, Z) {
  const rest = nodes.slice(), order = [];
  let cur = O;
  while (rest.length) {
    let bi = 0, bd = Infinity;
    rest.forEach((p, i) => { const dd = tmin(cur, p); if (dd < bd) { bd = dd; bi = i; } });
    cur = rest.splice(bi, 1)[0]; order.push(cur);
  }
  let improved = true, guard = 0;
  while (improved && guard++ < 200) {
    improved = false;
    for (let i = 0; i < order.length - 1; i++) for (let k = i + 1; k < order.length; k++) {
      const cand = order.slice(0, i).concat(order.slice(i, k + 1).reverse(), order.slice(k + 1));
      if (routeCost(cand, O, Z) + 0.01 < routeCost(order, O, Z)) { order.splice(0, order.length, ...cand); improved = true; }
    }
  }
  return order;
}
function chainCost(pts) { let c = 0; for (let i = 0; i < pts.length; i++) { if (i) c += tmin(pts[i - 1], pts[i]); c += pts[i].fixed ? pts[i].minutes : 0; } return c; }
function segDist(p, a, b) {
  const k = Math.cos(a.lat * Math.PI / 180) * 111.32, kl = 110.57;
  const ax = a.lng * k, ay = a.lat * kl, bx = b.lng * k, by = b.lat * kl, px = p.lng * k, py = p.lat * kl;
  const dx = bx - ax, dy = by - ay, Ls = dx * dx + dy * dy;
  let t = Ls ? ((px - ax) * dx + (py - ay) * dy) / Ls : 0; t = Math.max(0, Math.min(1, t));
  return { d: Math.hypot(px - (ax + t * dx), py - (ay + t * dy)), t };
}
function pickRestaurant(city, a, b, style, used) {
  const rs = (city.restaurants || []).filter(r => !used.has(r.name) && !r.crowdDrop);
  if (!rs.length) return null;
  const score = r => (b ? tmin(a, r) + tmin(r, b) - tmin(a, b) : tmin(a, r));
  const pref = style === "mix" ? rs : rs.filter(r => r.kind === style);
  const sorted = list => list.map(r => ({ r, extra: score(r) })).sort((x, y) => x.extra - y.extra);
  const best = sorted(pref.length ? pref : rs);
  let pick = best[0];
  if (pref.length && pick.extra > 25) { const any = sorted(rs)[0]; if (any.extra + 10 < pick.extra) pick = any; }
  const alts = sorted(rs).filter(x => x.r !== pick.r).slice(0, 2);
  return Object.assign({}, pick.r, { extra: pick.extra, alts: alts.map(x => x.r) });
}

// ---- Day route: stops, meals and spare time solved together ----
// simDay walks a candidate sequence through the clock: travel, time at each stop, meals that must land
// inside their window (waiting a little is cheap, eating late is expensive). Lower cost = better day.
// ---- Is a restaurant open on the travel date? ----
// OpenStreetMap opening hours ("Mo-Fr 12:00-15:00,19:00-23:00; Su off") read for the actual weekday of the
// plan. Only clear answers count: anything this reader doesn't fully understand (months, holidays, "sunrise")
// gives "unknown", and the plan then says to check the hours rather than claiming it's open.
// Is a place open at this minute of this date? "open", "closed" or null (not known): the one reader (dayHours,
// features/live.js over the engine's part 2b/2c), with the place's holidays and calendar rules.
function ohState(place, iso, minute) { const r = dayHours(typeof place === "string" ? { hours: place } : place, iso); if (!r.known) return null; return r.spans.some(([a, b]) => minute >= a && minute < b) ? "open" : "closed"; }
let planDate = null;
// With no forecast yet (trips months away), the usual summer climate decides: an open-air ruin or park in the
// Mediterranean summer is best seen before the midday heat and the tour-bus crowds (Pompeii first, the shady town
// after), when the route costs the same either way.
const EXPOSED = /archaeolog|ancient|ruin|acropolis|forum|agora|pompeii|herculaneum|ostia|delphi|olympia|ephesus|amphithea|colosseum|sanctuary|temple of|excavat|necropolis|citadel|castle walls|beach|hike|trail/i;
function climateHeat(p, t, len) {
  if (planWx || !planDate || p.indoor || p.mealOf || !EXPOSED.test((p.category || "") + " " + p.name)) return 0;
  const mo = +planDate.slice(5, 7), lat = +p.lat; if (!(KEngine.fin(lat) && lat > 20 && lat < 46 && mo >= 6 && mo <= 9)) return 0;
  return overlap(t, t + len, 12 * 60, 16 * 60) * 0.5;
}
const MEAL_CHECK = { Lunch: [750, 810], Dinner: [1170, 1230] }; // 12:30 and 13:30; 19:30 and 20:30
const hoursOf = r => (r && (r.hours || ((/Hours listed: (.*?)\. Check/.exec(r.why || "") || [])[1]))) || "";
// "closed" only when the listed hours say it's shut at both usual times for that meal on the plan's date.
function mealShut(r, label, iso) { const t = MEAL_CHECK[label] || MEAL_CHECK.Lunch, h = hoursOf(r); if (!h || r.booked) return false; const p = Object.assign({}, r, { hours: h }); return t.every(m => ohState(p, iso || planDate, m) === "closed"); }
// No backtracking (Richard, Nov 16: Athens went 1 -> 6 north for lunch, then back south to 7, then across town and
// back): a route whose legs cross each other doubles back on itself. Each crossing costs as much as an hour, so a
// crowd or heat preference never wins over a clean loop, while opening hours, meals and the ship still do.
let prefOff = false; // the route alone, without crowds, heat or weather: to measure what those preferences cost in travel (buildPlanForDay)
const CROSS_COST = 60; let crossOn = false; // on only for the last pass over a finished day (buildPlanForDay)
// Speed: this runs inside every trial order the planner weighs (thousands per tap), so it reuses one buffer, keeps each
// place's flat map position, and skips pairs of legs whose boxes don't overlap before doing any cross products.
const crossXY = new WeakMap(), CXB = new Float64Array(128);
function crossCount(O, seq, Z) {
  let m = 0; const add = p => { if (!p || m >= 126) return; let q = crossXY.get(p); if (!q) { if (!KEngine.fin(p.lat) || !KEngine.fin(p.lng)) return; q = [p.lng * Math.cos(p.lat * Math.PI / 180), +p.lat]; crossXY.set(p, q); }
    if (m && Math.abs(CXB[m - 2] - q[0]) + Math.abs(CXB[m - 1] - q[1]) <= 2e-4) return; CXB[m++] = q[0]; CXB[m++] = q[1]; };
  add(O); for (let i = 0; i < seq.length; i++) add(seq[i]); add(Z);
  const k = m / 2; if (k < 4) return 0;
  const loop = Math.abs(CXB[0] - CXB[m - 2]) + Math.abs(CXB[1] - CXB[m - 1]) < 2e-4; let n = 0;
  for (let i = 0; i < k - 3; i++) {
    const ax = CXB[2 * i], ay = CXB[2 * i + 1], bx = CXB[2 * i + 2], by = CXB[2 * i + 3];
    const x0 = Math.min(ax, bx), x1 = Math.max(ax, bx), y0 = Math.min(ay, by), y1 = Math.max(ay, by);
    for (let j = i + 2; j < k - 1; j++) {
      if (i === 0 && j === k - 2 && loop) continue; // a loop back to where the day began
      const cx = CXB[2 * j], cy = CXB[2 * j + 1], dx = CXB[2 * j + 2], dy = CXB[2 * j + 3];
      if (Math.max(cx, dx) < x0 || Math.min(cx, dx) > x1 || Math.max(cy, dy) < y0 || Math.min(cy, dy) > y1) continue;
      const d1 = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), d2 = (bx - ax) * (dy - ay) - (by - ay) * (dx - ax);
      if (d1 * d2 >= 0) continue;
      const d3 = (dx - cx) * (ay - cy) - (dy - cy) * (ax - cx), d4 = (dx - cx) * (by - cy) - (dy - cy) * (bx - cx);
      if (d3 * d4 < 0) n++;
    }
  }
  return n;
}
// Starting orders for the loop pass: the order found, its reverse, and the stops taken round the start point in each
// direction (a sweep gives a loop with no crossings by construction; the polish then fixes hours and meals). Live
// Jul 1 Athens, Nov 16: from the found order alone the polish stayed stuck in a tangled route.
function loopSeeds(seq, O, Z) {
  const out = [seq, seq.slice().reverse()], pts = seq.filter(p => KEngine.fin(p.lat) && KEngine.fin(p.lng)); if (!O || pts.length < 3 || pts.length !== seq.length) return out;
  const all = [O, Z, ...pts].filter(Boolean), cy = all.reduce((a, p) => a + +p.lat, 0) / all.length, cx = all.reduce((a, p) => a + +p.lng, 0) / all.length, k = Math.cos(cy * Math.PI / 180);
  const ang = p => Math.atan2(+p.lat - cy, (+p.lng - cx) * k), a0 = ang(O), rel = p => { let a = ang(p) - a0; while (a < 0) a += 2 * Math.PI; return a; };
  const ccw = seq.slice().sort((a, b) => rel(a) - rel(b)); out.push(ccw, ccw.slice().reverse()); return out;
}
function simDay(seq, t0, O, Z, style) {
  let clock = t0, prev = O, cost = 0, seenDinner = false, late = 0; // late: stops reached after their last sensible entry
  const been = [];
  for (let i = 0; i < seq.length; i++) {
    const p = seq[i];
    const km = hav(prev, p), tp = tmin(prev, p);
    clock += tp; cost += km * 0.4; // straight-line distance breaks ties, so equal-time orders never cross
    // Never go back to an area already left behind: a long ride (over 20 km) to somewhere within 10 km of
    // an earlier stop, other than the one just left, is backtracking (e.g. Corinth, Athens, Corinth again).
    if (km > 20) { for (let j = 0; j < been.length - 1; j++) if (hav(been[j], p) < 10) { cost += 600; break; } }
    been.push(p);
    if (p.mealOf) {
      // A meal is eaten where you are: a stop that adds more than 20 minutes of travel just to eat costs a lot,
      // so a long detour for lunch never wins (eating a bit later nearby does).
      const nx = seq[i + 1] || Z;
      if (nx) { const extra = tp + tmin(p, nx) - tmin(prev, nx); if (extra > 20) cost += (extra - 20) * 12; }
      const m = p.mealOf;
      if (m.label === "Lunch" && seenDinner) cost += 500; if (m.label !== "Lunch") seenDinner = true;
      if (clock < m.from) { cost += (m.from - clock) * 0.6; clock = m.from; }
      if (clock > m.to) cost += (clock - m.to) * (m.booked || m.at ? 60 : 6); // a table the traveler booked (or a time they set for the meal) is never missed
      if (!p.generic && !p.booked && mealShut(p, m.label)) cost += 400; // its listed hours say it's shut for this meal today
      if (style !== "mix" && p.kind && p.kind !== style) cost += 8;
      if (p.recommended) cost -= 6; // recommended by travelers on Wikivoyage
      if (p.bothGuides) cost -= 4; // named by both the English and the local-language guidebook
      if (p.top) cost -= 8; // among the best-rated places near the route
      if (p.crowdTop) cost -= 10; // Kairoute travelers rate it highly
      if (gGood(p.g)) cost -= 6; // rated 4.5 or more by at least 100 people on Google Maps
      if (p.generic) cost += 25; // a real, named place to eat beats "somewhere around here" unless it means a long detour
      clock += m.len;
    } else {
      // Opening hours: wait for it to open, and never arrive after the last entry. Then weather and rush hours.
      if (p.oh) { const f = ohFit(p.oh, clock, p.minutes); if (f.wait) { cost += f.wait * 0.6; clock += f.wait; } if (f.late) { cost += 300 + f.late * 10; late++; } }
      { const sw = showWait(p, clock); if (sw) { cost += sw * 0.6; clock += sw; } } // a timed show: be there 10 min early
      if (!prefOff) cost += visitPenalty(p, clock, p.minutes || 0) + climateHeat(p, clock, p.minutes || 0);
      // Port days: a stop a long ride from the ship is seen early, so a late train or traffic jam on the way back
      // can never cost the ship. The farther it is and the later it would be, the more it costs.
      if (Z && (Z.backToShip || Z.deadline)) { const back = tmin(p, Z); if (back >= 30) cost += back * (clock - t0) / 60; }
      clock += p.minutes || 0;
    }
    prev = p;
  }
  if (Z) { clock += tmin(prev, Z); cost += hav(prev, Z) * 0.4; }
  if (crossOn) cost += crossCount(O, seq, Z) * CROSS_COST;
  return { cost: clock - t0 + cost, end: clock, late };
}
// Polish a whole sequence (meals included): move any one item to any other place, reverse any stretch,
// or swap a meal's restaurant, keeping every change that makes the day shorter. Removes zigzags,
// crossings and out-and-back trips to lunch.
function polishDay(seq, t0, O, Z, style, city) {
  const C = q => simDay(q, t0, O, Z, style).cost;
  let best = keepOwn(seq.slice()), bc = C(best), improved = true, guard = 0;
  while (improved && guard++ < 60) {
    improved = false;
    for (let i = 0; i < best.length; i++) for (let j = 0; j < best.length; j++) {
      if (i === j) continue;
      const q = best.slice(); const [x] = q.splice(i, 1); q.splice(j, 0, x); if (!ownOk(q)) continue;
      const c = C(q); if (c + 0.01 < bc) { best = q; bc = c; improved = true; }
    }
    for (let i = 0; i < best.length - 1; i++) for (let k = i + 1; k < best.length; k++) {
      const q = best.slice(0, i).concat(best.slice(i, k + 1).reverse(), best.slice(k + 1)); if (!ownOk(q)) continue;
      const c = C(q); if (c + 0.01 < bc) { best = q; bc = c; improved = true; }
    }
    best.forEach((x, i) => {
      if (!x.mealOf || x.mealOf.booked) return;
      for (const r0 of mealPick(best, O, Z, city, x.mealOf, style)) {
        const r = r0.generic ? Object.assign({}, r0, { name: r0.name.replace(/^Lunch/, x.mealOf.label) }) : r0;
        if (best.some(y => y.mealOf && y.name === r.name)) continue;
        const q = best.slice(); q[i] = Object.assign({}, r, { mealOf: x.mealOf }); const c = C(q);
        if (c + 0.01 < bc) { best = q; bc = c; improved = true; }
      }
    });
  }
  return best;
}
// Places to eat that are a short walk (about 8 minutes) from today's stops. If the guide knows none
// that close, the plan says "Lunch near <stop>" and lets the traveler pick, rather than send them far.
// Places to eat already planned on earlier days of the trip, so a meal spot is never repeated.
let mealMemo = new Map(), avoidMeals = new Set(), eveMemo = new Map(), skipEvening = false;
// A lunch the traveler brings, said plainly: no place to eat is known there, and where to get one on the way.
function packedWords(r) {
  const here = r.inVisit ? "in or near " + r.inVisit : "here";
  const ship = /^port|embark/.test((day() || {}).type || "") ? "the ship" : "your hotel";
  return r.buy ? `No place to eat is known ${here}. Pick up something to take along at ${r.buy.name}${r.buyNear ? " near " + r.buyNear : ""} before you leave, or bring lunch from ${ship}`
    : `No place to eat is known ${here}. Bring lunch from ${ship}${r.buyNear ? ", or pick something up near " + r.buyNear + " on the way" : ""}`;
}
function mealSpots(seq, O, Z, city) {
  const anchors = seq.filter(x => !x.mealOf).concat(O ? [O] : [], Z ? [Z] : []);
  const near = (city.restaurants || []).filter(r => !r.crowdDrop && anchors.some(a => hav(a, r) <= 0.6));
  const fresh = near.filter(r => !avoidMeals.has(keyOf(r.name)));
  // Any stop with no known place to eat a short walk away (often a day trip out of town) also offers
  // "Lunch near <stop>", so the plan never travels back to town just to eat.
  const bare = seq.filter(x => !x.mealOf && !(city.restaurants || []).some(r => !r.crowdDrop && hav(r, x) <= 0.6));
  const gen = bare.map(x => ({ name: "Lunch near " + x.name, lat: x.lat, lng: x.lng, generic: true, kind: "local", cuisine: "Your pick", price: "", why: "Choose any café or taverna around here, or bring a picnic. A good sign is a place full of locals." }));
  // Every place near here is already another day's meal: "Lunch near <stop>" rather than the same restaurant twice.
  if (!fresh.length && !gen.length && near.length) { const a = seq.find(x => !x.mealOf) || O; if (a) gen.push({ name: "Lunch near " + a.name, lat: a.lat, lng: a.lng, generic: true, kind: "local", cuisine: "Your pick", price: "", why: "You've eaten at the guide's places around here on other days: try somewhere new nearby, a café or taverna full of locals." }); }
  return (fresh.length ? fresh : []).concat(gen); // never repeat another day's restaurant
}
// The places worth trying for one meal: with real map data a big city has hundreds of places to eat near the
// route, and every one was tried at every point of the day, inside every what-if the planner weighs (a Naples day
// took 2-4 s on a phone). Only the best few by the same things the day's simulation scores for a meal (the
// detour off the route, travelers' ratings, the right style, open for this meal) can win, so only those are tried.
// The "Lunch near <stop>" choices are always kept.
const MEAL_TRY = 8;
// Worked out once per set of stops in a day's plan (the planner asks again for every order it weighs).
let mealPickMemo = { g: -1, m: new Map() };
function mealPick(seq, O, Z, city, m, style) {
  if (m.pick) return [m.pick]; // the place the traveler chose for this meal (meal-change.js) is the only choice
  const bare = seq.filter(x => !x.mealOf), key = m.label + "|" + (m.quick ? 1 : 0) + "|" + style + "|" + planDate + "|" + [...avoidMeals].join(",") + "|" + bare.map(x => (x.id || "") + "~" + x.name + "~" + x.lat + "," + x.lng).sort().join(",") + "|" + (O ? O.lat + "," + O.lng : "") + "|" + (Z ? Z.lat + "," + Z.lng : "");
  if (mealPickMemo.city !== city) { mealPickMemo.city = city; mealPickMemo.m = new Map(); }
  const got = mealPickMemo.m.get(key); if (got) return got;
  // In a set order (the "Lunch near" choices by name), so the answer never depends on which order asked first.
  const v = mealPickRaw(seq, O, Z, city, m, style), gen = v.filter(r => r.generic).sort((a, b) => a.name < b.name ? -1 : a.name > b.name ? 1 : 0), out = v.filter(r => !r.generic).concat(gen);
  mealPickMemo.m.set(key, out); return out;
}
function mealPickRaw(seq, O, Z, city, m, style) {
  const all = mealSpots(seq, O, Z, city); if (all.length <= MEAL_TRY) return all;
  const pts = [O].concat(seq.filter(x => !x.mealOf), [Z]).filter(x => x && KEngine.fin(numV(x.lat)));
  // The detour, whatever order the stops end up in: twice the walk from the nearest stop.
  const det = r => { let b = Infinity; for (const p of pts) b = Math.min(b, hav(p, r)); return pts.length ? 2 * b : 0; };
  const score = r => det(r) * 15 + (!r.generic && mealShut(r, m.label) ? 400 : 0) + (style !== "mix" && r.kind && r.kind !== style ? 8 : 0) - (r.recommended ? 6 : 0) - (r.bothGuides ? 4 : 0) - (r.top ? 8 : 0) - (r.crowdTop ? 10 : 0) - (gGood(r.g) ? 6 : 0);
  const gen = all.filter(r => r.generic), real = all.filter(r => !r.generic).map(r => [score(r), r]).sort((a, b) => a[0] - b[0]).slice(0, MEAL_TRY).map(x => x[1]);
  return real.concat(gen);
}
// Two alternatives for each meal, a short walk away, chosen to be different from the main pick and from
// each other (another cuisine or style), favouring places travelers recommend. Never one used on another day.
// ---- What this day's plan was checked against ----
// Every plan shows which checks passed and, just as plainly, what couldn't be confirmed, so nothing missing
// is passed off as checked.
// Beta 2 only: the new engine says, in plain words, why the day looks as it does (a sight that didn't fit and the ways to
// fit it in, a pick moved to an open day, a boat's timetable). Nothing in the normal build, whose plans carry no engine2.
// Stops on the plan the traveler didn't pick: the guide added them (optional extras and stops on the way aside).
// The traveler's picks on a plan: what they picked, and a rain swap standing in for a pick.
function pickIds(plan, d) {
  const sel = new Set((d.selected || []).map(String)); if (!sel.size) return sel;
  for (const [a, b] of (plan && plan.swaps) || []) if (a && b && sel.has(String(a.id))) sel.add(String(b.id));
  return sel;
}
function planAdded(plan, d) {
  const sel = pickIds(plan, d); if (!sel.size || !plan || !plan.stops) return 0;
  return plan.stops.filter(s => !s.place.along && !s.place.bonus && !sel.has(String(s.place.id))).length + (plan.bonus || []).length;
}
// Closed, with a count, so the stops come first (outside review, Nov 20: on a phone the open notes pushed every stop off
// the first screen). It opens by itself only when a note asks the traveler to decide something (kind "act"). The
// free-time note is said once, on the timeline's free time row, so it isn't repeated here (kind "free").
// Sights folded into a bigger visit (a tower inside a castle, a house in an excavation): the traveler's pick is planned,
// as part of this stop, so the stop says so (Richard's folding rule, Nov 20).
const inclNames = s => (Array.isArray(s && s.includes) ? s.includes : []).map(x => typeof x === "string" ? x : x && x.name).filter(Boolean);
const inclLine = s => { const n = inclNames(s); return n.length ? `<div class="sub incl">Includes ${esc(E2words(n))}</div>` : ""; };
const E2words = xs => xs.length < 2 ? xs.join("") : xs.slice(0, -1).join(", ") + " and " + xs[xs.length - 1];
// "X needs about 1 h 30 min (...), and with today's other stops only 0 min is left before 4:00 pm." (on a day with no other
// stop: "and only 0 min is left"), one per sight the day had no room for: said once, as one line naming them all (Nov 22
// live walk: a boarding day showed 21 such notes).
const NOROOM = /^(?:Not planned today: )?(.+?) needs about (.+?) \(the visit and the rides to it and on\), and (with today's other stops )?only (.+?) is left before (.+?)\.$/;
function noRoomGroup(say) {
  const hits = say.map(x => [x, NOROOM.exec(x.t)]).filter(([x, m]) => m && x.k !== "act");
  const zero = m => /^0 min$/.test(m[4]);
  const fix = (x, m) => zero(m) ? Object.assign({}, x, { t: `Not planned today: ${m[1]} needs about ${m[2]}, and ${m[3] ? "today's other stops leave no time" : "no time is left"} before ${m[5]}.` }) : x;
  if (hits.length < 2) return say.map(x => { const m = NOROOM.exec(x.t); return m && x.k !== "act" ? fix(x, m) : x; });
  const ends = [...new Set(hits.map(([, m]) => m[5]))], at = say.indexOf(hits[0][0]), drop = new Set(hits.map(([x]) => x));
  const line = { k: "info", t: `Not planned today, no room left before ${ends.join(" or ")}: ${E2words(hits.map(([, m]) => `${m[1]} (about ${m[2]})`))}. Choose sights shows what would make room.` };
  return say.filter((x, k) => !drop.has(x) || k === at).map(x => drop.has(x) ? line : x);
}
if (typeof window !== "undefined") window.__kairouteNoteGroup = ts => noRoomGroup(ts.map(t => ({ t, k: "info" }))).map(x => x.t); // checks: the notes as the card says them
function engine2Card(plan) {
  const e = plan && plan.engine2, all = (e && e.explain) || [], kind = (e && e.explainKind) || [];
  const say = noRoomGroup(all.map((t, k) => ({ t, k: kind[k] || "info" })).filter(x => x.t && x.k !== "free"))
    // The leave-by on a ship, train or flight day is the countdown's, at the top of the page: said once (Nov 20).
    .filter(x => !(plan.w && plan.w.tail && plan.w.tail.length && /^Leave for .+ by \d/.test(x.t)));
  if (!say.length) return "";
  const act = say.some(x => x.k === "act");
  return `<details class="card foldlist engine2why"${act ? " open" : ""}><summary>About today's plan<span class="cnt">${say.length} note${say.length === 1 ? "" : "s"}</span></summary><ul>${say.map(x => `<li${x.k === "act" ? ' class="act"' : ""}>${esc(x.t)}</li>`).join("")}</ul></details>`;
}
function checksCard(d, city, plan) {
  if (!plan || !plan.items) return "";
  const rows = [], add = (st, t) => rows.push(`<li class="ck ${st}"><span>${st === "ok" ? "✓" : st === "warn" ? "!" : "?"}</span>${t}</li>`);
  // Beta 2's plan keeps each stop's sight under .place (the timed item): its name, hours and sources are read there
  // (failure map, Nov 22: "Opening hours not confirmed for , , , , ." on every port day).
  const stops = (plan.stops || []).filter(s => !s.mealOf).map(s => s.place && !s.name ? Object.assign({}, s.place, s) : s).filter(s => s.name);
  if (stops.length) { const conf = stops.filter(s => s.src && s.src.length >= 2), one = stops.filter(s => !(s.src && s.src.length >= 2));
    if (conf.length === stops.length) add("ok", `All ${stops.length} stops are named by at least two independent sources.`);
    else if (!stops.some(s => s.src)) add("unk", "Today's stops have not been checked against outside sources: each comes from the travel guide or the map only.");
    else add("warn", `${conf.length} of ${stops.length} stops are named by two or more sources. Fewer sources for: ${esc(one.map(s => s.name).join(", "))}.`); }
  // Squares, parks, hills, streets and neighborhoods are open-air and always open: no hours to confirm.
  // One rule with the plan (Nov 22): Beta 2's stops carry the hours the plan used (unknown = assumed and said); the
  // old planner's stops count as unknown when their hours can't be read for the date.
  const items = (plan.stops || []).filter(s => !s.mealOf && (s.place || s).name);
  const noHours = items.filter(it => it.hours ? it.hours.unknown : !(it.place || it).far && !isOpenAir(it.place || it) && !siteWindow(it.place || it, d.date, city) && !siteClosed(it.place || it, d.date, city)).map(it => it.place || it);
  if (stops.length) add(noHours.length ? "warn" : "ok", noHours.length ? `Opening hours not confirmed for ${esc(noHours.map(s => s.name).join(", "))}. Check the official website before you go.` : "Opening hours listed for every stop" + ((n => n ? ` (${n} checked on the place's official website)` : "")(items.filter(it => it.hours && /^official website/.test(it.hours.src || "")).length)) + ".");
  const closed = plan.closedToday || []; if (closed.length) add("warn", `Closed on this day, so left out: ${esc(closed.map(s => s.name).join(", "))}.`);
  liveChecks(d, plan, add);
  const meals = plan.items.filter(x => (x.type === "meal" || x.type === "evening") && x.place && !x.place.generic && !x.place.booked);
  if (meals.length) {
    const all = meals.flatMap(x => [x.place].concat(x.place.alts || [])), rated = all.filter(r => { const g = gOf(r); return g && g.state === "ok" && g.rating; });
    if (gNoKey) add("unk", "Google ratings are not switched on yet, so restaurants are checked by traveler guidebooks, the map and Kairoute travelers only.");
    else add(rated.length === all.length ? "ok" : "warn", `${rated.length} of ${all.length} restaurants offered have a Google rating of ${G_MIN.toFixed(1)} or better${rated.length < all.length ? "; the rest have no rating yet, so check reviews" : ""}.`);
    const lab = x => (x.meal && x.meal.label) || "Dinner", known = meals.filter(x => hoursOf(x.place)), open = known.filter(x => MEAL_CHECK[lab(x)].some(m => ohState(Object.assign({}, x.place, { hours: hoursOf(x.place) }), d.date, m) === "open"));
    add(known.length === meals.length && open.length === meals.length ? "ok" : "warn", known.length ? `${open.length} of ${meals.length} meal stops list hours that say they're open on this day.${known.length < meals.length ? " The others list no hours: check before you go." : ""}` : "No restaurant here lists its hours on the map. Check they're open on the day.");
  }
  if (d.type === "port" && d.allAboard) add(plan.over ? "warn" : "ok", `Back at the ship by ${fmt(backByOf(d, plan))}, ${dur(shipToPort(d, d.allAboard) - backByOf(d, plan))} before all aboard (${esc(d.allAboard)}). Being on board on time is your responsibility: confirm the all-aboard time with your cruise line on the day, as it can change.`);
  // With free time the leave-by is the one the free time card and the banner give, never the earlier finish without it
  // (failure map, Nov 22: one boarding day showed four different leave times).
  const F = !plan.over ? dayFacts(d, plan) : null, freeOn = F && F.left >= 30 && F.leaveBy != null && !(plan.dropped || []).length && !(plan.w && plan.w.straight);
  if (plan.over) add("warn", `The day runs past ${fmt(plan.endBy)}. Take out a stop.`);
  else if (freeOn) add("ok", noWayBack(plan, F) ? (F.fixed ? `The day fits, with travel, meals and lines allowed for: ${dur(F.left)} of free time. Nothing is planned away from here, so leave in time from wherever you go: be back at ${esc(backWhere(d, plan))} by ${fmt(plan.endBy)}.` : `The day fits, with travel, meals and lines allowed for: ${dur(F.left)} of free time, up to ${fmt(plan.endBy)}, the end of your day.`) : `The day fits, with travel, meals and lines allowed for: ${dur(F.left)} of free time, then leave by ${fmt(F.leaveBy)} to be back by ${fmt(plan.endBy)}.${leaveSpotDoubt(plan) ? " " + esc(leaveSpotDoubt(plan)) : ""}`);
  else add("ok", `The day fits: done by ${fmt(plan.end)}, with travel, meals and lines allowed for.`);
  if ((plan.dropped || []).length) add("warn", dropLine(d, plan, plan.dropped, true));
  const short = (plan.stops || []).filter(s => s.shortFrom && s.shortFrom > s.minutes);
  if (short.length) add("warn", `To fit all your sights, ${esc(short.map(s => `${s.name} gets ${dur(s.minutes)} (the guide suggests ${dur(s.shortFrom)})`).join("; "))}.`);
  const rides = plan.items.filter(x => x.type === "travel" && x.leg.said);
  if (rides.length) add("ok", `Long rides use the times the guide gives for the train or ferry, plus time to reach the station or pier${plan.items.some(x => x.type === "travel" && x.leg.slack) ? ", and the ride back to the ship has 15 extra minutes for a late train or traffic" : ""}.`);
  // The summary counts what needs the traveler's attention, not checks: "1 of 5 confirmed" read as if 4 stops were doubtful.
  const toCheck = rows.filter(r => r.includes('ck warn')).length, pending = rows.filter(r => r.includes('ck unk')).length;
  return `<details class="card checks"><summary>What we checked for this day <small>${toCheck ? `${toCheck} thing${toCheck > 1 ? "s" : ""} to double-check` : pending ? "Still checking" : "All checked"}</small></summary><ul>${rows.join("")}</ul></details>`;
}
function mealAlternatives(s, seq, city) {
  if (s.generic || s.booked) return [];
  const cu = r => keyOf(r.cuisine || "restaurant");
  const pool = (city.restaurants || []).filter(r => !r.generic && !r.crowdDrop && !mealShut(r, (s.mealOf && s.mealOf.label) || s.label || "Lunch") && keyOf(r.name) !== keyOf(s.name) && hav(r, s) <= 0.6 && !avoidMeals.has(keyOf(r.name)) && !seq.some(x => x.mealOf && keyOf(x.name) === keyOf(r.name)));
  const out = [];
  while (out.length < 2 && pool.length) {
    const score = r => (r.crowdTop ? 3 : 0) + (r.recommended ? 2 : 0) + (r.top ? 2 : 0) + ([s].concat(out).every(o => cu(o) !== cu(r)) ? 2 : 0) + ([s].concat(out).every(o => o.kind !== r.kind) ? 1 : 0) - hav(r, s) * 3;
    pool.sort((a, b) => score(b) - score(a)); out.push(pool.shift());
  }
  return out;
}
// ---- Traveler ratings of restaurants, shared by every Kairoute traveler ----
// After a meal, travelers rate it 1 to 5 stars. Once at least CROWD_MIN travelers have rated a place, an
// average of CROWD_TOP or more earns the "Kairoute Top Pick" badge and a strong preference in plans, and an
// average under CROWD_DROP takes it out of suggestions. A place you rated 2 stars or less yourself is never
// suggested to you again.
const CROWD_MIN = 3, CROWD_TOP = 4.5, CROWD_DROP = 2.5, crowdCache = {};
function devId() {
  let id = ""; try { id = localStorage.getItem("kairoute.dev") || ""; } catch (e) {}
  if (!/^[a-f0-9]{24}$/.test(id)) { id = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, "0")).join(""); try { localStorage.setItem("kairoute.dev", id); } catch (e) {} }
  return id;
}
const eatKey = (city, name) => keyOf(city.city) + "/eat " + keyOf(name);
const myEatRating = (city, name) => ((trip.journal || {})[eatKey(city, name)] || {}).rating || 0;
function crowdMark(city) {
  const m = (crowdCache[keyOf(city.city)] || {}).map || {};
  (city.restaurants || []).forEach(r => { const c = m[keyOf(r.name)], je = (trip.journal || {})[eatKey(city, r.name)] || {}, mine = je.date && je.date !== day().date ? je.rating || 0 : 0; // today's rating takes effect from tomorrow, so today's plan never shifts under you
    r.crowd = c && c.n >= CROWD_MIN ? c : null;
    r.crowdTop = !!(r.crowd && c.avg >= CROWD_TOP);
    r.g = gOf(r);
    r.crowdDrop = !!((r.crowd && c.avg < CROWD_DROP) || (mine && mine <= 2) || gBad(r.g)); });
}
// ---- Google Maps ratings: every restaurant a plan offers is checked against them ----
// Each time a day is planned, the restaurants it offers (main picks and alternatives) are looked up on Google
// Maps. Poorly rated or closed places are taken out and the plan picks again; strong ones get a small preference.
// A place Google has no rating for is shown honestly as not yet rated, never as vetted.
const G_KEY = "kairoute.grat", G_MIN = 4.0, G_FLOOR = 3.6;
let gStore = {}; try { gStore = JSON.parse(localStorage.getItem(G_KEY) || "{}") || {}; } catch (e) {}
const gKey = r => keyOf(r.name) + "|" + (+r.lat).toFixed(3) + "|" + (+r.lng).toFixed(3);
function gOf(r) { const x = r && KEngine.fin(r.lat) ? gStore[gKey(r)] : null; return x && (Date.now() - (x.at || 0) < 30 * 86400000 || (typeof navigator !== "undefined" && navigator.onLine === false)) ? x : null; } // with no internet a saved rating is kept, however old
const gBad = g => !!g && g.state === "ok" && (g.closed || (g.rating != null && ((g.rating < G_MIN && g.count >= 20) || (g.rating < G_FLOOR && g.count >= 5))));
const gGood = g => !!g && g.state === "ok" && g.rating >= 4.5 && g.count >= 100;
let gAsking = new Set(), gNoKey = false, gInFlight = 0;
function gCheck(plan, city) {
  if (!freeAI || !plan || !plan.items || gNoKey) return;
  const places = [];
  plan.items.forEach(it => { if ((it.type === "meal" || it.type === "evening") && !it.place.generic && !it.place.booked) [it.place].concat(it.place.alts || []).forEach(p => places.push(p)); });
  const todo = places.filter(p => KEngine.fin(p.lat) && !gOf(p) && !gAsking.has(gKey(p))); if (!todo.length) return;
  todo.forEach(p => gAsking.add(gKey(p))); gInFlight++;
  fetch(freeAI.url + "/grating", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ places: todo.map(p => ({ name: p.name, lat: p.lat, lng: p.lng })) }) })
    .then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.ratings) return; let changed = false;
      todo.forEach(p => { const x = j.ratings[p.name]; if (!x) return; if (x.state === "nokey") { gNoKey = true; return; } if (x.state === "later") { gAsking.delete(gKey(p)); return; } gStore[gKey(p)] = Object.assign({ at: Date.now() }, x); changed = true; });
      if (!changed) return;
      try { localStorage.setItem(G_KEY, JSON.stringify(gStore)); } catch (e) {}
      crowdMark(city); bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map();
      if (view === "plan" || view === "tour") dataRender();
    }).catch(() => todo.forEach(p => gAsking.delete(gKey(p)))).finally(() => { gInFlight--; });
}
// Short form for alternatives: "★ 4.6 (1,234)", linked to the place on Google Maps.
const gMini = a => { const g = a.g || gOf(a); return g && g.state === "ok" && g.rating ? ` <a class="grate mini" href="${esc(g.url || "#")}" target="_blank" rel="noopener" title="Rating on Google Maps">★ ${g.rating.toFixed(1)} <small>(${g.count.toLocaleString()}) Google</small></a>` : ""; };
const gLine = r => { const g = r.g || gOf(r); if (!g) return gNoKey ? "" : ""; if (g.state === "ok" && g.rating) return `<a class="grate" href="${esc(g.url || "#")}" target="_blank" rel="noopener">★ ${g.rating.toFixed(1)} on Google Maps (${g.count.toLocaleString()})</a>`; return `<span class="grate none">No Google rating found yet: check reviews before you go</span>`; };
function crowdFor(city) {
  if (!city) return;
  const k = keyOf(city.city);
  // The last answer is kept on the device, so plans come out the same with no internet.
  if (!crowdCache[k]) { try { const j = JSON.parse(localStorage.getItem("kairoute.crowd." + k) || "null"); if (j && j.ratings) { crowdCache[k] = { map: Object.keys(j.ratings).length ? j.ratings : null, saved: true }; markSites(city, j); } } catch (e) {} }
  if ((!crowdCache[k] || (crowdCache[k].saved && !crowdCache[k].fresh)) && freeAI && navigator.onLine !== false) {
    crowdCache[k] = Object.assign(crowdCache[k] || { map: null }, { fresh: true });
    fetch(`${freeAI.url}/ratings?city=${encodeURIComponent(k)}`).then(r => r.ok ? r.json() : null).then(j => {
      if (!j || !j.ratings) return; markSites(city, j); crowdCache[k].saved = true;
      try { localStorage.setItem("kairoute.crowd." + k, JSON.stringify({ ratings: j.ratings, busy: j.busy || {} })); } catch (e) {}
      if (!Object.keys(j.ratings).length && !Object.keys(j.busy || {}).length) return;
      crowdCache[k].map = j.ratings;
      if (view === "plan" || view === "guide") dataRender();
    }).catch(() => {});
  }
  crowdMark(city);
}
function rateEat(name, stars) {
  const d = day(), city = cityFor(d); if (!city || !name) return;
  trip.journal = trip.journal || {};
  const k = eatKey(city, name), j = trip.journal[k] || { date: d.date, name, city: city.city, meal: true };
  j.rating = stars; trip.journal[k] = j; save();
  if (freeAI) fetch(`${freeAI.url}/rate`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ city: keyOf(city.city), place: keyOf(name), stars, dev: devId() }) })
    .then(r => r.ok ? r.json() : null).then(j2 => { if (j2 && j2.ok) { const c = crowdCache[keyOf(city.city)] || (crowdCache[keyOf(city.city)] = {}); c.map = Object.assign({}, c.map, { [keyOf(name)]: { avg: j2.avg, n: j2.n } }); } }).catch(() => {});
}
function eatStars(name, city, label) {
  const mine = myEatRating(city, name);
  // Rating a meal not eaten yet is never asked: the box shows from the day itself on (failure map, Nov 22: "Ate here? Rate
  // it" on every future day).
  { let dd = null; try { dd = typeof day === "function" ? day() : null; } catch (e) {} if (!mine && dd && dd.date && dd.date > todayISO(dd)) return ""; }
  return `<div class="raterow"><span>${mine ? "Your rating" : label || "Ate here? Rate it"}</span><div class="stars small" role="group" aria-label="Rate ${esc(name)}">${[1, 2, 3, 4, 5].map(n => `<button class="star ${mine >= n ? "on" : ""}" data-eatrate="${n}" data-eatname="${esc(name)}" aria-label="${n} star${n > 1 ? "s" : ""}">★</button>`).join("")}</div>${mine && mine <= 2 ? `<span class="lede">We won't suggest it to you again.</span>` : mine ? `<span class="lede">Thanks! It helps other travelers.</span>` : ""}</div>`;
}
// Why each alternative is offered: a different kind of meal, not just another name.
const altRole = a => `<small class="altrole">${a.kind === "local" ? "Where locals eat" : a.crowdTop || a.top || gGood(gOf(a)) || a.bothGuides ? "Best rated" : a.recommended ? "Guidebook pick" : "Also close by"}:</small> `;
const crowdBadge = r => r.crowdTop ? `<i class="badge kpick">★ Kairoute Top Pick</i>` : "";
const crowdLine = r => r.crowd ? `★ ${r.crowd.avg.toFixed(1)} from ${r.crowd.n} Kairoute travelers` : "";
// Tables the traveler already booked (Day plan > "I already have a place"), checked as real on the map.
function bookedMeals(d, city) {
  return MEALS.map(m => { const b = (d.booked || {})[m.label]; if (!b || !KEngine.fin(b.lat) || !KEngine.fin(b.lng) || !/^\d\d:\d\d$/.test(b.time || "")) return null;
    const t = toMin(b.time);
    return { label: m.label, from: t, to: t + 10, len: m.len, booked: true,
      node: { id: "booked-" + keyOf(m.label), name: b.name, lat: b.lat, lng: b.lng, booked: true, kind: "local", cuisine: b.kind || "", price: "", why: "Your reservation at " + fmt(t) + (b.addr ? ". " + b.addr : "") + ".", onMap: true } };
  }).filter(Boolean);
}
// The reservation form on the Day plan. A booked place must be found on the map (or among the city's known
// restaurants) before it is used, so the plan never routes to a place that doesn't exist.
let bookForm = null;
async function bookSearch() {
  const d = day(), city = cityFor(d), f = bookForm; if (!f || !city) return;
  f.q = ((document.getElementById("bk-name") || {}).value || "").trim(); f.time = ((document.getElementById("bk-time") || {}).value || f.time);
  if (f.q.length < 2) { f.msg = "Type the name of the restaurant."; render(); return; }
  const L = lodgingFor(d, city), from = L && KEngine.fin(L.lat) ? L : (city.sites || [])[0];
  const found = (city.restaurants || []).filter(r => !r.generic && KEngine.fin(r.lat) && (nameMatch(f.q, r.name) || nameMatch(r.name, f.q))).map(r => ({ name: r.name, lat: r.lat, lng: r.lng, kind: r.cuisine || "" }));
  f.busy = true; f.msg = ""; f.results = found.slice(0, 4); render();
  if (typeof navigator !== "undefined" && navigator.onLine === false) { f.busy = false; if (!found.length) f.msg = "There's no internet right now, and I need it to find the place on the map. Try again when you're online."; render(); return; }
  try {
    // OpenStreetMap, inside the city, under any name the map knows (a taverna listed in Greek still matches).
    const r = freeAI ? await fetch(freeAI.url + "/findplace?city=" + encodeURIComponent(d.destination) + "&q=" + encodeURIComponent(f.q)) : null;
    const j = r && r.ok ? await r.json() : null;
    const core = f.q.replace(/\b(taverna|tavern|restaurant|ristorante|trattoria|osteria|cafe|café|bistro|bar|the|mezedopolio|ouzeri|estiatorio)\b/gi, " ").replace(/\s+/g, " ").trim() || f.q;
    const eats = /restaurant|cafe|pub|bar|fast_food|food_court|biergarten|ice_cream/;
    ((j && j.places) || []).filter(m => KEngine.fin(m.lat) && (m.names || [m.name]).some(n => nameMatch(f.q, n) || nameMatch(core, n) || nameMatch(n, core)))
      .sort((a, b) => (eats.test(b.kind) ? 1 : 0) - (eats.test(a.kind) ? 1 : 0))
      .forEach(m => { if (!f.results.some(y => hav(y, m) < 0.05)) f.results.push({ name: m.name, lat: +(+m.lat).toFixed(5), lng: +(+m.lng).toFixed(5), kind: String(m.kind || "").replace(/_/g, " "), addr: m.addr || "" }); });
  } catch (e) {}
  f.results = f.results.slice(0, 4).map(y => Object.assign(y, { km: from ? hav(from, y) : null }));
  f.busy = false;
  if (!f.results.length) f.msg = `I couldn't find "${f.q}" on the map in ${d.destination}. Check the spelling, or add the street name.`;
  render();
}
// A cruise pier the map search couldn't find: the traveler types its name from their cruise documents (or the port's
// own name for it), and picks the right one of the places the map finds by that name in the port. Only a place on the
// map is ever used; nothing is guessed (Nov 21 outside check: Dubrovnik and Reykjavik port days stayed blank, with
// nothing the traveler could do).
let pierForm = null;
// Never a district, a town or a region (Nov 21 outside check: "Gruž" found only the city district of that name, and the
// day was planned from the middle of it): a pier is a place you can stand at.
const PIER_NOT = /administrative|boundary|suburb|city|town|village|hamlet|neighbou?rhood|quarter|district|county|state|region|province|island|locality/i;
// Which place the traveler is asked to name when the guide doesn't know it: the cruise pier, or the airport or station
// of an arriving or leaving day. Asked when none is listed, or the one listed is only a guess.
function askKind(d) {
  if (!d) return null; if (d.type === "port" || d.type === "embark" || d.mode === "ship" || ferryDay(d)) return "cruise"; // a ferry's terminal too, from the same list (E194)
  if ((d.type === "arrival" || d.type === "departure") && MODES[d.mode] && (MODES[d.mode].list === "airport" || MODES[d.mode].list === "station")) return MODES[d.mode].list;
  return null;
}
const pierAsk = (d, city) => { if (!d || !city || !askKind(d)) return false; const P = dayPoint(d, city); return !P || unsurePoint(P); };
const ASK_WORDS = {
  cruise: { h: "Where does your ship dock?", lede: "Type the pier, quay or terminal name from your cruise documents. I'll find it on the map and plan the day from there.", label: "Pier or terminal", ph: "e.g. Cruise Terminal 2", short: "Type the pier or terminal name from your cruise documents.", what: "pier", tryw: "the name your cruise line uses for the terminal or quay, or the port's own word for it" },
  airport: { h: "Which airport?", lede: "Type the airport's name or code from your booking. I'll find it on the map and plan the day from there.", label: "Airport", ph: "e.g. Fiumicino or FCO", short: "Type the airport's name or code from your booking.", what: "airport", tryw: "the airport's full name as your booking shows it" },
  ferry: { h: "Which ferry terminal?", lede: "Type the terminal name from your ferry ticket. I'll find it on the map and plan the day from there.", label: "Ferry terminal", ph: "e.g. West Terminal 2", short: "Type the terminal name from your ferry ticket.", what: "ferry terminal", tryw: "the terminal's name as your ferry ticket shows it, or the port's own word for it" },
  station: { h: "Which station?", lede: "Type the station name from your ticket. I'll find it on the map and plan the day from there.", label: "Station", ph: "e.g. Roma Termini", short: "Type the station name from your ticket.", what: "station", tryw: "the station's full name as your ticket shows it" }
};
const askWords = d => ASK_WORDS[ferryDay(d) ? "ferry" : askKind(d) || "cruise"];
// The piers, ferry and cruise terminals and port areas the map has drawn within 2 km of each point, nearest first, from
// OpenStreetMap (Overpass; free, asked from the traveler's own connection). One with no name on the map is offered by
// what it is ("Ferry terminal, no name on the map"), so the traveler can still pick the right quay by where it is.
const PIER_KINDS = { ferry_terminal: "Ferry terminal", pier: "Pier", port: "Port area", harbour: "Harbour", quay: "Quay", cruise: "Cruise terminal" };
function pierQuery(pts) {
  return "[out:json][timeout:20];(" + pts.map(p => { const a = `(around:2000,${(+p.lat).toFixed(5)},${(+p.lng).toFixed(5)})`;
    return `nwr${a}["amenity"="ferry_terminal"];nwr${a}["man_made"~"^(pier|quay)$"]["name"];nwr${a}["landuse"="port"];nwr${a}["harbour"~"^(yes|port)$"];nwr${a}["name"~"[Cc]ruise"];`; }).join("") + ");out center tags 40;";
}
function piersFrom(d, pts) {
  const out = [];
  for (const e of (d && d.elements) || []) { const t = e.tags || {}, lat = e.lat != null ? e.lat : e.center && e.center.lat, lng = e.lon != null ? e.lon : e.center && e.center.lon; if (!KEngine.fin(lat) || !KEngine.fin(lng)) continue;
    const kind = /cruise/i.test(t.name || "") ? "cruise" : t.amenity === "ferry_terminal" ? "ferry_terminal" : t.man_made === "quay" ? "quay" : t.man_made === "pier" ? "pier" : t.landuse === "port" ? "port" : t.harbour ? "harbour" : "";
    if (!kind) continue; const name = t["name:en"] || t.name || "";
    out.push({ name: name || PIER_KINDS[kind] + ", no name on the map", lat, lng, kind: PIER_KINDS[kind].toLowerCase(), named: !!name, km: Math.min(...pts.map(p => hav(p, { lat, lng }))) }); }
  // Named places first, then the nearest; one entry per spot.
  return out.sort((a, b) => (b.named - a.named) || (b.kind === "cruise terminal") - (a.kind === "cruise terminal") || a.km - b.km).filter((m, i, all) => !all.slice(0, i).some(y => hav(y, m) < 0.15));
}
async function piersAround(pts) {
  for (const ep of ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter"]) {
    try { const r = await fetch(ep, { method: "POST", body: "data=" + encodeURIComponent(pierQuery(pts)), headers: { "content-type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(25000) });
      if (!r.ok) continue; return piersFrom(await r.json(), pts); } catch (e) {} }
  return [];
}
if (typeof window !== "undefined") window.__kairoutePiers = { pierQuery, piersFrom };
async function pierSearch() {
  const d = day(), city = cityFor(d); if (!city) return;
  const kind = askKind(d) || "cruise", W = askWords(d);
  const f = pierForm = Object.assign(pierForm || {}, { id: d.id, kind }); f.q = ((document.getElementById("pier-name") || {}).value || "").trim();
  if (f.q.length < 2) { f.msg = W.short; render(); return; }
  if (typeof navigator !== "undefined" && navigator.onLine === false) { f.msg = `There's no internet right now, and I need it to find the ${W.what} on the map. Try again when you're online.`; render(); return; }
  f.busy = true; f.msg = ""; f.results = []; f.area = ""; render();
  const ss = allSites(city).filter(x => KEngine.fin(x.lat)), mid = ss.length ? { lat: ss.map(x => +x.lat).sort((a, b) => a - b)[ss.length >> 1], lng: ss.map(x => +x.lng).sort((a, b) => a - b)[ss.length >> 1] } : null;
  const ask = async q => { try { const r = freeAI ? await fetch(freeAI.url + "/findplace?city=" + encodeURIComponent(bareName(d.destination)) + "&q=" + encodeURIComponent(q)) : null, j = r && r.ok ? await r.json() : null;
    return ((j && j.places) || []).filter(m => KEngine.fin(m.lat) && KEngine.fin(m.lng) && (!mid || hav(mid, m) <= 60)); } catch (e) { return []; } };
  // A pier across the water from the place (R-06, E195) is never offered: the day would not be planned from it.
  const across = [], offAcross = m => { const a = acrossOf(d, city, { name: m.name, lat: +m.lat, lng: +m.lng }); if (a && !across.some(x => x.name === m.name)) across.push({ name: m.name, isle: a }); return !a; };
  const add = (list, near) => list.filter(m => !PIER_NOT.test(String(m.kind || "")) && !(typeof KEngine !== "undefined" && KEngine.notShipPlace && KEngine.notShipPlace(m)) && (!near || near.some(a => hav(a, m) <= 3))).filter(offAcross).forEach(m => { if (!f.results.some(y => hav(y, m) < 0.05)) f.results.push({ name: m.name, lat: +(+m.lat).toFixed(5), lng: +(+m.lng).toFixed(5), kind: String(m.kind || "").replace(/_/g, " "), addr: m.addr || "", km: mid ? hav(mid, m) : null }); });
  const got = await ask(f.q);
  // An airport or station: only places the map calls one (or named as one), within reach of the city.
  if (kind !== "cruise") { const K = typeof SG_KIND !== "undefined" ? SG_KIND[kind] : null;
    // An airport: only a whole airport with passenger flights, never a terminal, gate, heliport or closed field (round 6a).
    const usable = m => kind !== "airport" || typeof KEngine === "undefined" || !KEngine.gateOk || (KEngine.gateOk("airport", m) && !(KEngine.NOT_BUILT && KEngine.NOT_BUILT.test(String(m.name || "") + " " + String(m.kind || ""))));
    const near = got.filter(m => !K || K.map.test(String(m.kind || "")) || K.re.test(String(m.name || ""))).filter(m => !mid || hav(mid, m) <= (kind === "airport" ? 60 : 30));
    near.filter(usable).forEach(m => { if (!f.results.some(y => hav(y, m) < 0.05)) f.results.push({ name: m.name, lat: +(+m.lat).toFixed(5), lng: +(+m.lng).toFixed(5), kind: String(m.kind || "").replace(/_/g, " "), mapKind: String(m.kind || ""), addr: m.addr || "", km: mid ? hav(mid, m) : null }); });
    f.results = f.results.slice(0, 5); f.busy = false;
    if (!f.results.length) f.msg = near.length ? `The map knows "${f.q}" near ${bareName(d.destination)}, but not as an airport with passenger flights (it may be a terminal, an airfield, or one that is closed or not built yet). Try ${W.tryw}.` : `I couldn't find "${f.q}" on the map near ${bareName(d.destination)}. Try ${W.tryw}.`;
    render(); return; }
  add(got);
  // A name the map knows only as a part of the city (a port's quarter is often named after it, Nov 21: Dubrovnik's
  // "Gruž"): the piers, terminals and harbours in that part are offered instead, never the area's middle as a pier.
  // They come from what the map has drawn there (ferry terminals, piers, port areas), not from guessing words to search
  // for (Nov 21 live check: "Gruž port", "Gruž harbour"… found nothing, so the day stayed blank).
  const areas = got.filter(m => PIER_NOT.test(String(m.kind || "")));
  if (!f.results.length && areas.length) { add(await piersAround(areas.slice(0, 2)));
    if (!f.results.length) for (const q of ["ferry terminal in " + f.q, f.q + " port"]) { add(await ask(q), areas); if (f.results.length) break; }
    if (f.results.length) f.area = areas[0].name; }
  // Choices the traveler can tell apart (Nov 22 live check: two read "Gradski kotar Gruž · ferry terminal · 1.7 mi"): one
  // named after the part of town is called by what it is in it; the same name twice within half a kilometre is one
  // place; the same name further apart says which side of the others it is on.
  const an = areas.map(a => String(a.name || "").toLowerCase());
  f.results.forEach(y => { if (!y.name || an.includes(String(y.name).toLowerCase())) y.name = (y.kind ? y.kind[0].toUpperCase() + y.kind.slice(1) : "Pier") + " in " + (areas[0] ? areas[0].name : f.q); });
  f.results = f.results.filter((y, i, all) => !all.slice(0, i).some(z => z.name === y.name && hav(z, y) < 0.5));
  f.results.forEach(y => { const same = f.results.filter(z => z.name === y.name); if (same.length < 2) return;
    const c = { lat: same.reduce((a, z) => a + z.lat, 0) / same.length, lng: same.reduce((a, z) => a + z.lng, 0) / same.length }, dy = y.lat - c.lat, dx = (y.lng - c.lng) * Math.cos(c.lat * Math.PI / 180);
    y.side = Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? "north" : "south") : (dx > 0 ? "east" : "west"); });
  f.results.forEach(y => { if (y.side) { const twin = f.results.filter(z => z.name === y.name && z.side === y.side).length > 1; if (!twin) y.name += " (the " + y.side + "ern one)"; } });
  f.results = f.results.slice(0, 5); f.busy = false;
  if (!f.results.length) f.msg = areas.length ? `The map knows "${f.q}" as a part of ${bareName(d.destination)}, but no pier or terminal in it. Try the name your cruise line uses for the terminal or quay.` : `I couldn't find "${f.q}" on the map near ${bareName(d.destination)}. Try the name your cruise line uses for the terminal or quay, or the port's own word for it.`;
  else if (areas.length && f.area) f.msg = `The map knows "${f.q}" as a part of ${bareName(d.destination)}. These are the piers and terminals there:`;
  // What was left out for standing across the water, said by name (E195).
  if (across.length) f.msg = across.slice(0, 3).map(x => `${x.name} is on ${isleSaid(x.isle)} across the water from ${bareName(d.destination)}, with no path to it on the map and no ship pier mapped there, so it isn't offered.`).join(" ")
    + (f.results.length ? (f.area ? ` These are the piers and terminals in ${f.area}:` : "") : " Try the name your cruise line uses for the terminal or quay.");
  render();
}
function pierFormHTML(d) {
  const f = pierForm && pierForm.id === d.id ? pierForm : { q: d.gateWant || "", results: [] }, W = askWords(d);
  // The place the day had is no airport with passenger flights: said plainly, before asking for the real one.
  // A ship's pier across the water from the place (E190), the same, when no other pier is offered to tap.
  // One nothing places on the map (a guide's pier, airport or station the map lookup didn't find), the same: what is at
  // stake and what to do, before the question (Dec 30, E204: with no other to tap, the question alone was shown, and
  // nothing said why the place the trip has for the day isn't used).
  const P = askKind(d) ? dayPoint(d, cityFor(d)) : null, why = P && P.notGate ? `<p class="banner warn" role="status">${esc(notGateMsg(P))}</p>` : P && P.notPier && !pointChoices(d, cityFor(d)).length ? `<p class="banner warn" role="status">${esc(notPierMsg(P, d))}</p>` : P && P.acrossIsle && !pointChoices(d, cityFor(d)).length ? `<p class="banner warn" role="status">${esc(acrossPierMsg(P, d))}</p>` : P && P.noBerth && !pointChoices(d, cityFor(d)).length ? `<p class="banner warn" role="status">${esc(noBerthMsg(P, d))}</p>` : P && unsurePoint(P) && !pointChoices(d, cityFor(d)).length ? `<p class="banner warn" role="status">${esc(unsureMsg(P, d))}</p>` : "";
  return `<div class="card bookform" id="pierform"><h3>${W.h}</h3>${why}<p class="lede small">${W.lede}</p>
    <label>${W.label}<input id="pier-name" type="text" autocomplete="off" value="${esc(f.q || "")}" placeholder="${esc(W.ph)}"></label>
    <div class="actions"><button class="btn" data-act="piersearch" ${f.busy ? "disabled" : ""}>${f.busy ? "Looking it up…" : "Find it"}</button></div>
    ${f.msg ? `<p class="banner warn" role="status">${esc(f.msg)}</p>` : ""}
    ${f.results && f.results.length ? `<p class="lede small">Which one is it?</p><div class="bookres">${f.results.map((y, i) => `<button class="btn ghost" data-pierpick="${i}"><b>${esc(y.name)}</b><small>${[y.addr, y.kind, y.km != null ? distTxt(y.km) + " from the " + (W === ASK_WORDS.cruise || W === ASK_WORDS.ferry ? "sights" : "city") : ""].filter(Boolean).map(esc).join(" · ")}</small></button>`).join("")}</div>` : ""}</div>`;
}
function bookFormHTML(d) {
  const f = bookForm; if (!f) return "";
  return `<div class="card bookform" id="bookform"><h3>Your ${esc(f.label.toLowerCase())} reservation</h3><p class="lede small">Tell me where and when. I'll find it on the map and plan the day around it.</p>
    <div class="row2"><label>Restaurant<input id="bk-name" type="text" autocomplete="off" value="${esc(f.q || "")}" placeholder="e.g. Taverna Platanos"></label><label>Time<input id="bk-time" type="time" value="${esc(f.time)}"></label></div>
    <div class="actions"><button class="btn" data-act="booksearch" ${f.busy ? "disabled" : ""}>${f.busy ? "Looking it up…" : "Find it"}</button><button class="btn ghost" data-act="bookcancel">Cancel</button></div>
    ${f.msg ? `<p class="banner warn" role="status">${esc(f.msg)}</p>` : ""}
    ${f.results && f.results.length ? `<p class="lede small">Which one is it?</p><div class="bookres">${f.results.map((y, i) => `<button class="btn ghost" data-bookpick="${i}"><b>${esc(y.name)}</b><small>${[y.addr, y.kind, y.km != null ? distTxt(y.km) + " from your hotel" : ""].filter(Boolean).map(esc).join(" · ")}</small></button>`).join("")}</div>` : ""}</div>`;
}
function placeMeals(order, meals, t0, O, Z, style, city) {
  let seq = order.slice();
  for (const m of meals) {
    let best = null;
    for (const r0 of m.booked ? [m.node] : mealPick(seq, O, Z, city, m, style)) {
      const r = r0.generic ? Object.assign({}, r0, { name: r0.name.replace(/^Lunch/, m.label) }) : r0;
      if (seq.some(x => x.mealOf && x.name === r.name)) continue;
      const node = Object.assign({}, r, { mealOf: m });
      for (let i = 0; i <= seq.length; i++) { const q = seq.slice(0, i).concat([node], seq.slice(i)); const c = simDay(q, t0, O, Z, style).cost; if (!best || c < best.c) best = { c, q }; }
    }
    if (best) seq = best.q;
  }
  return polishDay(seq, t0, O, Z, style, city);
}
let keptMemo = new Map(); // per render: the picked sights each day actually keeps, so no sight is planned twice
let bonusMemo = new Map(); // per render: each day's bonus stops, so two days in a city never get the same one
// Speed: one screen asks for the same day's plan many times (the timeline, the time bar, the countdown, the
// alarm bar, the map, the next days' "seen already" checks), and every tap used to rebuild every plan from
// scratch. Now each plan is kept and reused for as long as nothing that shapes it has changed:
//  - the trip itself (every day, pick, time, ride choice, booking, preference: the key is the whole trip),
//  - the planner's own switches (fast rides, evenings, meals to avoid) and the rides loaded so far,
//  - outside data (planGen: every fetch that could matter, and every redraw except plain moves between days or
//    screens), today's date, and the cities' guides,
//  - and at most 2 minutes, as a backstop.
// On a reuse, the day's memo entries (what later days see of it) are put back exactly as the full build left
// them, so the rest of the planner sees the same thing either way.
let planStore = { sig: "", at: 0, map: new Map(), old: null, oldAt: 0 }, renderNo = 0; // renderNo: counts redraws
const citiesSig = () => { let n = 0; for (const k in cities) { const c = cities[k]; n += 1 + ((c && c.sites) || []).length * 7 + ((c && c.farther) || []).length * 13 + ((c && c.restaurants) || []).length * 3; } return n; };
function planKey(d) {
  const i = trip.days.indexOf(d), a = trip.active;
  const sp = trip.spent; let t; try { trip.active = 0; trip.spent = undefined; t = JSON.stringify(trip); } finally { trip.active = a; trip.spent = sp; } // which day is on screen, and what was spent, never change a plan
  return t + "|" + i + "|" + (i < 0 ? JSON.stringify(d) : "") + "|" + ridePref + "|" + skipEvening + "|" + [...avoidMeals].join(",") + "|" + (Object.keys(transitMem).length ? 1 : 0) + "|" + seenSig(); // the answers themselves are checked per plan (dayFp)
}
// What a day's plan was made from, as a short fingerprint: its city's guide (sights, places to eat, marks from the
// sources and ratings, all kept on the city), the ratings on file for its places to eat, the day's weather and the
// answers for the rides it looked up. Worked out again only after an answer has arrived (dataGen moved).
function strHash(t) { let h = 2166136261; for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619); return (h >>> 0).toString(36) + t.length; }
const cityFpMemo = new WeakMap();
function cityFp(city) {
  if (!city) return "";
  let m = cityFpMemo.get(city); if (m && m.g === dataGen) return m.h;
  let h; try { const gs = (city.restaurants || []).map(r => { const x = gStore[gKey(r)]; return x ? JSON.stringify(x) : ""; }).join(); h = strHash(JSON.stringify(city)) + ":" + strHash(gs); } catch (e) { h = "x" + dataGen; }
  cityFpMemo.set(city, { g: dataGen, h }); return h;
}
function dayFp(d, rides) {
  const city = cityFor(d); let wx = ""; try { wx = JSON.stringify(typeof wxFor === "function" ? wxFor(d, city) : null) || ""; } catch (e) {}
  const rs = (rides || []).map(r => { const e = transitMem[r[0]] || transitMem[r[1]]; return e && e.opts && e.opts.length ? (e.t || 1) + "." + e.opts.length : "n" + nearGen + "." + (e ? e.t : 0); }).join();
  return cityFp(city) + "|" + strHash(wx) + "|" + strHash(rs);
}
// A kept plan still matches what it was made from.
const planStat = { hit: 0, kept: 0, stale: 0, built: 0, changed: 0 }; // how plans were served (speed checks read it)
const planOk = (e, d) => e.dg === dataGen || (e.fp === dayFp(d, e.rides) ? ((e.dg = dataGen), planStat.kept++, true) : (planStat.changed++, false));
// Test hook (safety net): each city day planned afresh, with the riding its order takes, the riding of the best order by
// route alone, and what crowds, heat or the forecast were allowed to add (was: the preferred order before the cap).
if (typeof window !== "undefined") window.__kairouteRouteX = () => { try { window.__kairouteSeen.clear(); } catch (e) {} return trip.days.map((d, i) => { if (noShore(d) || !cityFor(d)) return null; bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); avoidMeals = new Set(); let p = null; try { p = buildPlan(d); } catch (e) {} const st = (p && !p.error ? p.stops || [] : []).filter(x => x.place && !x.place.mealOf && KEngine.fin(x.place.lat)).map(x => x.place), O = p && p.w ? p.w.head[p.w.head.length - 1] : null, Z = p && p.w ? p.w.tail[0] || null : null, rideOf = q => { let c = 0, pv = O; for (const x of q) { c += tmin(pv, x); pv = x; } return Math.round(c + (Z ? tmin(pv, Z) : 0)); };
    const pure = O && st.length > 1 ? { stopsRide: rideOf(st), pureBest: rideOf(optimizeFree(st, O, Z)) } : {};
    return p && !p.error ? Object.assign(pure, { i, date: d.date, city: d.destination, stops: (p.stops || []).filter(x => x.place && !x.place.mealOf).map(x => x.place.name) }, p.routeX || {}) : null; }).filter(Boolean); };
if (typeof window !== "undefined") window.__kairoutePlanStat = () => Object.assign({ renders: renderNo, dataGen }, planStat);
// The store, emptied when anything that shapes plans has changed since it was filled. Returns the current signature.
function planFresh() {
  const sig = planGen + "|" + todayISO() + "|" + citiesSig();
  if (planStore.sig !== sig || planStore.map.size > 400) { // plans don't age: a kept plan is checked against what it was made from (planOk)
    // The plans made just before an answer arrived are kept one more round (same day, under 2 minutes old) for moving
    // between days and screens only: see "A tap shows the last plan" below.
    const P = planStore, now = Date.now(), sameDay = P.sig.split("|")[1] === todayISO(), useMap = P.map.size && now - P.at < 240000;
    const old = !sameDay ? null : useMap ? P.map : P.old && now - P.oldAt < 120000 ? P.old : null;
    planStore = { sig, at: now, map: new Map(), old, oldAt: useMap ? P.at : P.oldAt };
  }
  return sig;
}
// A plan already made for this day (fresh, or from just before an answer arrived), without making one.
function planPeek(d) { planFresh(); const k = planKey(d), h = planStore.map.get(k) || (planStore.old && planStore.old.get(k)); return h && h.d === d ? h.plan : null; }
function buildPlan(d) {
  if (!d || typeof d !== "object") return buildPlanRaw(d);
  const sig = planFresh();
  // Test hook (the phone check's planner forced to fail on one day, zz-engine2): that day is planned afresh and its plan
  // isn't kept, never served from a plan kept from before the failure was set (Dec 31, E207: with nothing else planning
  // in between, the check was shown the plan kept a moment earlier).
  const forced = typeof window !== "undefined" && window.__kairouteFailDay != null && window.__kairouteFailDay === trip.days.indexOf(d);
  const k = planKey(d), restore = e => {
    for (const [m, v] of [[keptMemo, e.kept], [mealMemo, e.meal], [bonusMemo, e.bonus], [eveMemo, e.eve]]) { if (v === undefined) m.delete(d); else m.set(d, v); }
    if (transitSeen) transitSeen.push(...e.rides); // the offline check still learns every ride the plan uses
    return e.plan; };
  const hit = forced ? null : planStore.map.get(k); if (hit && hit.d === d && planOk(hit, d)) { planStat.hit++; return restore(hit); }
  // A tap shows the last plan: when the traveler only moves to another day or screen (renderKeep) and the trip itself
  // is unchanged, a plan made moments ago, before some answer from the internet arrived, is shown at once; the fresh
  // plan follows in the next quiet moment (one redraw). Never for any change the traveler made: the key holds the whole
  // trip, so a changed pick, time or ride never matches.
  const was = forced ? null : hit && hit.d === d ? hit : planStore.old && planStore.old.get(k);
  if (was && was.d === d) {
    if (was !== hit && planOk(was, d)) { planStore.map.set(k, was); return restore(was); } // made before, and nothing it used has changed
    if (planKeep && (was.shown == null || was.shown === renderNo)) { if (was.shown == null) { was.shown = renderNo; dataRender(true); } planStat.stale++; return restore(was); }
  }
  // The rides the build looks up are kept with the plan, so a reused plan names them too.
  planStat.built++; const outer = transitSeen; transitSeen = []; let plan, rides;
  try { plan = buildPlanRaw(d); } finally { rides = transitSeen; transitSeen = outer; if (outer) outer.push(...rides); }
  const st = planStore;
  // Kept only when nothing moved during the build itself.
  if (!forced && st === planStore && planGen + "|" + todayISO() + "|" + citiesSig() === sig && planKey(d) === k) st.map.set(k, { d, plan, rides, dg: dataGen, fp: dayFp(d, rides), kept: keptMemo.get(d), meal: mealMemo.get(d), bonus: bonusMemo.get(d), eve: eveMemo.get(d) });
  return plan;
}
function buildPlanRaw(d) { const prev = planDate, pw = planWx; if (!planDepth) tminEpoch++; planDepth++; planDate = d && d.date; planWx = d && cityFor(d) ? wxFor(d, cityFor(d)) : null; try { let pl = buildPlanFor(d);
    // The rides chosen by default are the ones that keep the most sights, with the ship safe: if public lines cost a
    // sight that the quickest rides would keep, the quickest rides are used.
    if (pl && !pl.error && (pl.dropped || []).length && Object.keys(transitMem).length) {
      ridePref = "fast"; let p2; try { p2 = buildPlanFor(d); } finally { ridePref = "public"; }
      if (p2 && !p2.error && !p2.over && (p2.dropped || []).length < pl.dropped.length) { p2.fastRides = true; pl = p2; } }
    return pl; } finally { planDate = prev; planWx = pw; planDepth--; } }
function buildPlanFor(d) {
  const memo0 = mealPickMemo, own0 = ownOrd; mealPickMemo = { g: -1, m: new Map() }; // meal choices are remembered for this day's plan only
  const pin0 = mealPin; ownOrd = d && Array.isArray(d.order) && d.order.length > 1 ? new Map(d.order.map((id, i) => [id, i])) : null;
  mealPin = d && d.mealAt && Object.keys(d.mealAt).length ? d.mealAt : null;
  try { return buildPlanForDay(d); } finally { mealPickMemo = memo0; ownOrd = own0; mealPin = pin0; }
}
function buildPlanForDay(d) {
  const city = cityFor(d); if (!city) return null;
  const w = dayWindow(d, city); if (w.error) return w;
  const lockT = lockTimes(d, city, w), w0start = w.start; // the day's times as set, before any live re-plan (the heart's lock)
  liveWindow(d, w); // running late: the day re-planned from where you are now
  const style = trip.style || "mix";
  const O = w.head[w.head.length - 1], Z = w.tail[0] || null;
  const budget = w.endBy - w.start;
  const fixed = chainCost(w.head) + chainCost(w.tail) + (Z && w.tail.length ? 0 : 0);
  const mult = PACE[(trip.prefs && trip.prefs.pace) || "moderate"];
  let chosen = w.straight ? [] : allSites(city).filter(s => (d.selected || []).includes(s.id) && !liveDone(d, s.id));
  // One sight, one day. A sight ticked on more than one day in this city belongs to the earliest day whose
  // plan keeps it; later days leave it out. If the earlier day can't fit it, it falls to the later day.
  const myDay = trip.days.indexOf(d), seenOn = {}, elsewhere = [];
  // Sights picked on any other day of the trip: never shown here too, as a quick sight on the way, an optional stop kept
  // from a shown plan, or a place to eat (one day per sight, no place twice: Madrid Jul 18 had Jul 19's picks, Nov 17).
  const otherDays = plannedElsewhere(d), alongBefore = new Set();
  trip.days.slice(0, Math.max(0, myDay)).forEach(o => { if (cityFor(o) !== city || !(o.selected || []).length) return; if (!keptMemo.has(o)) { try { buildPlan(o); } catch (e) {} } (keptMemo.get(o) || []).forEach(id => { if (!seenOn[id]) seenOn[id] = o; }); });
  chosen = chosen.filter(s => { if (!seenOn[s.id]) return true; elsewhere.push({ s, on: seenOn[s.id], earlier: true }); return false; });
  trip.days.slice(0, Math.max(0, myDay)).forEach(o => { if (cityFor(o) === city) ((keptMemo.get(o) || {}).along || []).forEach(id => alongBefore.add(id)); }); // (earlier days are planned by now)
  // Closed today (by its listed hours or closed days): not planned today. Ticked on a later day here, it's seen
  // then; otherwise the Day plan offers to move it to a day of the trip here when it's open.
  const closedToday = [];
  const openDay = (s, o) => { let ow = null; try { ow = dayWindow(o, city); } catch (e) {} return !closedForDay(s, o, ow); };
  chosen = chosen.filter(s => { if (!closedForDay(s, d, w)) return true;
    const o = trip.days.slice(myDay + 1).find(o => cityFor(o) === city && (o.selected || []).includes(s.id) && openDay(s, o));
    if (o) elsewhere.push({ s, on: o, later: true }); else closedToday.push(Object.assign({}, s, { why: closedForDayWhy(s, d, w), openOn: trip.days.find(o => o !== d && cityFor(o) === city && !noShore(o) && openDay(s, o)) || null }));
    return false; });
  const swaps = [];
  if (d.rain) {
    // Indoor swaps never take a sight another day of the trip already has (or swapped in earlier).
    const busy = new Set([...Object.keys(plannedElsewhere(d)), ...Object.keys(seenOn), ...(d.selected || [])]);
    trip.days.slice(0, Math.max(0, myDay)).forEach(o => { if (cityFor(o) === city) (keptMemo.get(o) || []).forEach(id => busy.add(id)); });
    const pool = city.sites.filter(s => !s.quick && s.indoor && !chosen.includes(s) && !busy.has(s.id) && !siteClosed(s, d.date));
    chosen = chosen.map(s => {
      if (s.indoor || s.mustSee || !pool.length) return s;
      pool.sort((a, b) => hav(a, s) - hav(b, s));
      const alt = pool.shift(); swaps.push([s, alt]); return alt;
    });
  }
  const ck = keyOf(city.city), live = s => ({ _ck: ck, oh: siteWindow(s, d.date), cw: crowdWindows(Object.assign({ _city: ck }, s), d.date) });
  chosen = chosen.map(s => Object.assign({}, s, { minutes: Math.max(stopFloor(s), Math.round(s.minutes * mult / 5) * 5 || s.minutes) }, live(s)));
  // An area and the picked sights inside it (Vatican City with St. Peter's and the Sistine Chapel) are one visit,
  // never separate stops counted twice (area-visit.js).
  chosen = foldAreas(chosen, d);
  const mealsExpected = MEALS.filter(m => w.start < m.to - 30 && w.endBy > m.from + 45).reduce((a, m) => a + m.len, 0);
  let order = optimize(chosen, O, Z);
  const total = o => fixed + routeCost(o, O, Z) + o.reduce((a, s) => a + s.minutes, 0) + mealsExpected;
  const dropped0 = [];
  // Long visits give a little before a pick is given up: a 3-hour town or ruin can be seen well in 2 h 15, and
  // seeing both of the day's big sights beats seeing one at full length (Pompeii and Sorrento from Naples).
  { const over = total(order) - budget, long = order.filter(s => s.minutes >= 120);
    const room = s => s.minutes - Math.max(90, stopFloor(s), Math.round(s.minutes * 0.7 / 5) * 5), can = long.reduce((a, s) => a + room(s), 0);
    if (over > 0 && can > 0) { const f = Math.min(1, (over + 10) / can);
      order = order.map(s => long.includes(s) ? Object.assign({}, s, { minutes: s.minutes - Math.round(room(s) * f / 5) * 5, shortFrom: s.minutes }) : s); } }
  while (order.length && total(order) > budget) {
    // Who gives way: neither the traveler's own pick nor a must-see first, then the app's own picks (a must-see the app
    // added never pushes out a place the traveler ticked), then non-must-sees; must-sees go last, but the day must fit.
    const own = new Set(d.mine || []), pool = [s => !s.mustSee && !own.has(s.id), s => !own.has(s.id), s => !s.mustSee, () => true].map(f => order.filter(f)).find(t => t.length) || [];
    if (!pool.length) break;
    let best = null, bestVal = -Infinity; // any value counts: a stop that adds no time (or a NaN guess) must still be choosable, or this loop never ends
    // Protect what the day is built around: a stop in the day's main area (several chosen stops within
    // 15 km of each other, like Ancient Corinth with the Canal and Acrocorinth) is worth far more than a lone
    // stop in another direction, so the lone far-off stops give way first.
    for (const c of pool) {
      const save = total(order) - total(order.filter(x => x !== c));
      const area = order.filter(x => hav(x, c) < 15).length;
      const val = save / (Math.max(20, c.minutes) * (c.kind === style ? 1.4 : 1) * area * area * fameW(c) * fameW(c)); // per minute of sightseeing kept: big sights stay, out-of-the-way short ones go
      if (best === null || val > bestVal) { bestVal = val; best = c; } // a value that can't be worked out (NaN) still lets one go, so this loop always ends
    }
    if (!best) break;
    dropped0.push(best);
    order = optimize(order.filter(x => x !== best), O, Z);
  }
  // Quick sights along the way
  const along = [];
  if (d.alongWay && order.length) { // quick sights along the way only on a day with stops to walk between
    const used = new Set(order.map(s => s.id));
    const quick = (city.sites || []).filter(s => s.quick && !used.has(s.id) && !otherDays[s.id] && !seenOn[s.id] && !alongBefore.has(s.id) && religiousOk(s));
    let slack = budget - total(order);
    const pts = [O, ...order, ...(Z ? [Z] : [])];
    const inserts = [];
    for (const q of quick) {
      let best = null;
      for (let i = 0; i < pts.length - 1; i++) {
        if (travel(pts[i], pts[i + 1]).mode !== "walk") continue;
        const sd = segDist(q, pts[i], pts[i + 1]);
        if (sd.d < 0.22 && (!best || sd.d < best.d)) best = { i, t: sd.t, d: sd.d };
      }
      if (best) inserts.push(Object.assign({ q }, best));
    }
    inserts.sort((a, b) => a.d - b.d);
    const accepted = [];
    for (const ins of inserts) { const cost = ins.q.minutes + 3; if (slack - cost < 0) continue; slack -= cost; accepted.push(ins); }
    accepted.sort((a, b) => a.i - b.i || a.t - b.t);
    const seq = [];
    for (let i = 0; i < order.length + 1; i++) {
      accepted.filter(a => a.i === i).forEach(a => { seq.push(Object.assign({}, a.q, { along: true })); along.push(a.q); });
      if (i < order.length) seq.push(order[i]);
    }
    order = seq;
  }
  // Meals placed on the path, then the whole day polished together
  let t0 = w.start; { let pv = w.head[0]; w.head.slice(1).forEach(p => { t0 += tmin(pv, p) + (p.minutes || 0); pv = p; }); }
  const ZZ = w.tail[0] || null;
  // Everything after the last stop: collecting bags where the day's route ends (tail[0], reached by simDay) and the
  // rides on to the terminal, station or airport. The bag stop's own minutes count too, or a leaving day ran 15 min
  // past its boarding time (Athens boarding day, Nov 16).
  const tailCost = () => { let c = ZZ && ZZ.fixed ? ZZ.minutes || 0 : 0, pv = ZZ; w.tail.slice(1).forEach(p => { c += tmin(pv, p) + (p.fixed ? p.minutes || 0 : 0); pv = p; }); return c; };
  // A meal is planned only on a day with stops, and only if it fits before the day has to end.
  // A table the traveler already booked replaces that meal's suggestion and is pinned at its time: the route
  // reshapes around it. One booked after the day's sightseeing ends is added after the day instead.
  const books = bookedMeals(d, city).filter(m => !liveAte(d, m.label)), dayEnd = w.endBy - tailCost();
  const inDay = books.filter(m => m.from >= t0 && m.from + m.len <= dayEnd), lateBooks = books.filter(m => !inDay.includes(m));
  // On a short day a quick meal (35-45 min) can make room for the sights the traveler picked.
  let quickMeals = false;
  // The traveler's own lunch and dinner (meal-change.js): a meal they skipped is left out, one set to a time is planned
  // at that time, and a restaurant they chose is the one the plan uses (placed where it fits best in the route).
  const ownMeals = dayMeals(d, city);
  const mealSet = () => quickMeals ? ownMeals.map(m => Object.assign({}, m, { len: QUICK_MEAL[m.label] || m.len, quick: true })) : ownMeals;
  const needMeals = q => q.some(x => !x.mealOf) || inDay.length ? mealSet().filter(m => !liveAte(d, m.label) && !books.some(b => b.label === m.label) && t0 < m.to - 30 && m.from + m.len + 15 <= dayEnd).concat(inDay).sort((a, b) => a.from - b.from) : [];
  const withMeals = q => { const bare = q.filter(x => !x.mealOf); return placeMeals(bare, needMeals(bare), t0, O, ZZ, style, city); };
  const savedAvoid = avoidMeals, av = new Set(), avMain = new Set(), myIdx = trip.days.indexOf(d);
  trip.days.slice(0, Math.max(0, myIdx)).forEach(o => { if (cityFor(o) !== city) return; if (!mealMemo.has(o) || !eveMemo.has(o)) { try { buildPlan(o); } catch (e) {} } (mealMemo.get(o) || []).forEach(n => av.add(n)); (eveMemo.get(o) || []).slice(0, 1).forEach(n => { av.add(n); avMain.add(n); }); ((mealMemo.get(o) || {}).main || []).forEach(n => avMain.add(n)); }); // an earlier evening's own dinner place, not its alternatives (those stay free for lunch)
  // A hearted day keeps its places to eat, so no other day takes them (no place is planned twice).
  trip.days.forEach(o => { if (o === d || !o.ready || !o.ready.lock || !Array.isArray(o.ready.lock.seq) || cityFor(o) !== city) return; o.ready.lock.seq.forEach(x => { if (x.meal && x.node && !x.node.generic && !x.bk) { av.add(keyOf(x.node.name)); avMain.add(keyOf(x.node.name)); } }); if (o.ready.lock.eve) { av.add(o.ready.lock.eve); avMain.add(o.ready.lock.eve); } });
  // A plan the traveler has seen keeps its places to eat (seen-plan.js), so a place chosen afresh on any other day
  // leaves them out: an earlier day's dinner chosen again (its own place now closed or not rated yet) would otherwise
  // take a later day's lunch, and that day's plan would change with it.
  const claimed = new Set(); try { const st = seenStore(); trip.days.forEach(o => { const e = o !== d && cityFor(o) === city && st[seenId(o)]; if (!e || !e.lock || !Array.isArray(e.lock.seq)) return; e.lock.seq.forEach(x => { if (x.meal && x.node && !x.node.generic && !x.bk) claimed.add(keyOf(x.node.name)); }); if (e.lock.eve) claimed.add(e.lock.eve); }); } catch (e) {}
  claimed.forEach(n => av.add(n));
  for (const id of Object.keys(otherDays)) { const x = allSites(city).find(y => y.id === id); if (x && x.name) { av.add(keyOf(x.name)); avMain.add(keyOf(x.name)); } } // a sight picked on another day is not today's place to eat
  // A remembered plan keeps its place to eat unless another day now eats there (its lunch or dinner itself, not one of
  // its alternatives, which change as ratings arrive and would otherwise unsettle every later day).
  avoidMeals = av;
  const fitDay = () => {
  const dropped = dropped0.slice(); let seq = withMeals(order);
  // Safety net, checked on the real simulated day: if the day still runs late (a reserved table across town
  // can do that), the stop that frees the most time for the least sightseeing gives way, until it fits.
  // The step after this one then puts back every dropped stop that fits somewhere else in the day.
  // A stop reached after it closes to visitors (its last entry, or too near closing for the visit) doesn't fit
  // either: the day is not planned with a "you'd get there too late" stop while dropping it or another order
  // would avoid it (Madrid arrival day: Royal Palace first, then the Prado at 18:52, closing at 19:00).
  const worthIn = x => (x.mustSee ? 3 : 1) * ((d.mine || []).includes(x.id) ? 2 : 1) * fameW(x) * Math.max(20, x.minutes || 0);
  // Who gives way first: stops that are neither the traveler's own ticks nor must-sees, then the app's own picks
  // (a must-see the app added never pushes out a place the traveler chose: Sorrento ticked, Castel Nuovo added
  // later by the app, Nov 14), then non-must-sees, then any.
  const mineX = x => (d.mine || []).includes(x.id), giveWay = l => [x => !x.mustSee && !mineX(x), x => !mineX(x), x => !x.mustSee, () => true].map(f => l.filter(f)).find(t => t.length) || [];
  { const lim = w.endBy - tailCost();
    for (let guard = 0; guard < 12; guard++) {
      const r0 = simDay(seq, t0, O, ZZ, style), over = r0.end > lim + (hardEnd(d) ? 0 : 5); // a ship, train or plane has no leeway: it won't wait
      if (!over && !r0.late) break;
      // A ship, train or plane won't wait: there even the last stop gives way when the day would run late (the day's
      // fill then adds what fits). Elsewhere a day keeps at least one of its picks.
      const bare = seq.filter(x => !x.mealOf); if (bare.length < (hardEnd(d) && over ? 1 : 2)) break;
      // Only lateness: the least important stop whose leaving out gets every other stop there in time gives way.
      if (!over) {
        const tryOut = list => list.map(c => ({ c, q: polishDay(withMeals(bare.filter(x => x !== c)), t0, O, ZZ, style, city) })).map(x => Object.assign(x, { r: simDay(x.q, t0, O, ZZ, style) })).filter(x => x.r.late < r0.late && x.r.end <= lim + (hardEnd(d) ? 0 : 5)).sort((a, b) => worthIn(a.c) - worthIn(b.c))[0];
        const tiers = [x => !x.mustSee && !mineX(x), x => !mineX(x), x => !x.mustSee, () => true].map(f => bare.filter(f)).filter(t => t.length);
        let got = null; for (const t of tiers) if ((got = tryOut(t))) break;
        if (!got) break;
        seq = got.q; dropped.push(got.c); continue;
      }
      // First, long visits give 15 minutes each (down to 70% of the guide's time, never under 1 h 30).
      const floor = x => Math.max(90, stopFloor(x), Math.round((x.shortFrom || x.minutes) * 0.7 / 5) * 5);
      if (bare.some(x => x.minutes >= 120 && x.minutes - 15 >= floor(x))) {
        seq = seq.map(x => !x.mealOf && x.minutes >= 120 && x.minutes - 15 >= floor(x) ? Object.assign({}, x, { minutes: x.minutes - 15, shortFrom: x.shortFrom || x.minutes }) : x);
        seq = polishDay(seq, t0, O, ZZ, style, city); guard--; continue;
      }
      const cands = giveWay(bare);
      let best = null;
      for (const c of cands) { const q = polishDay(withMeals(bare.filter(x => x !== c)), t0, O, ZZ, style, city), e = simDay(q, t0, O, ZZ, style).end, val = (simDay(seq, t0, O, ZZ, style).end - e) / Math.max(20, c.minutes || 0); if (!best || val > best.val) best = { val, q, c }; }
      seq = best.q; dropped.push(best.c);
    } }
  // Feedback loop: the drop step above uses a quick estimate. Now check each dropped stop against the real
  // simulated day (actual route, meals, opening times) and put back every one that truly fits, the day's
  // main area first, so a day is never cut short on a guess.
  if (dropped.length) {
    const lim = w.endBy - tailCost();
    const rank = x => (x.mustSee ? 3 : 1) * fameW(x) * (seq.filter(y => !y.mealOf && hav(y, x) < 15).length + 1);
    for (const c of dropped.slice().sort((a, b) => (mineX(b) ? 1 : 0) - (mineX(a) ? 1 : 0) || rank(b) - rank(a))) { // the traveler's own picks go back first
      const bare = seq.filter(x => !x.mealOf), late0 = simDay(seq, t0, O, ZZ, style).late; let best = null;
      for (let i = 0; i <= bare.length; i++) {
        const q = polishDay(withMeals(bare.slice(0, i).concat([c], bare.slice(i))), t0, O, ZZ, style, city), r = simDay(q, t0, O, ZZ, style);
        if (r.end <= lim && r.late <= late0 && (!best || r.cost < best.cost)) best = { q, cost: r.cost };
      }
      if (best) { seq = best.q; dropped.splice(dropped.indexOf(c), 1); }
    }
  }
  // Priority, checked last: a stop left out must never lose to less important stops that are on the plan. For
  // each one left out (most important first), the least important planned stops give way, one by one, while what
  // they're worth together is still less than it; if it then fits, it goes in and they come off. Worth is
  // must-see x3, the traveler's own pick x2, fame, and time there (Plaka, a must-see, was left out while Syntagma
  // Square stayed). Whatever came off is then put back wherever it still fits.
  if (dropped.length) {
    const lim = w.endBy - tailCost(), mine = new Set(d.mine || []);
    const worthOf = x => (x.mustSee ? 3 : 1) * (mine.has(x.id) ? 2 : 1) * fameW(x) * Math.max(20, x.minutes || 0);
    const tryIn = (bare, c) => { const late0 = simDay(polishDay(withMeals(bare), t0, O, ZZ, style, city), t0, O, ZZ, style).late; let best = null; for (let i = 0; i <= bare.length; i++) { const q = polishDay(withMeals(bare.slice(0, i).concat([c], bare.slice(i))), t0, O, ZZ, style, city), r = simDay(q, t0, O, ZZ, style); if (r.end <= lim && r.late <= late0 && (!best || r.cost < best.cost)) best = { q, cost: r.cost }; } return best; };
    const tried = new Set();
    for (let guard = 0; guard < 8; guard++) {
      const c = dropped.filter(x => !tried.has(x)).sort((a, b) => worthOf(b) - worthOf(a))[0]; if (!c) break; tried.add(c); // a stop bumped out gets its own turn too
      const bare = seq.filter(x => !x.mealOf), wc = worthOf(c);
      const lesser = bare.filter(x => worthOf(x) < wc && !(mine.has(x.id) && !mine.has(c.id)) && !(x.mustSee && !c.mustSee && !(mine.has(c.id) && !mine.has(x.id)))).sort((a, b) => worthOf(a) - worthOf(b));
      const out = []; let got = null, sum = 0;
      for (const x of lesser) { if (sum + worthOf(x) >= wc) break; out.push(x); sum += worthOf(x);
        const b = tryIn(bare.filter(y => !out.includes(y)), c); if (b) { got = b; break; } }
      if (!got) continue;
      seq = got.q; dropped.splice(dropped.indexOf(c), 1); dropped.push(...out);
      for (const x of out.slice()) { const b = tryIn(seq.filter(y => !y.mealOf), x); if (b) { seq = b.q; dropped.splice(dropped.indexOf(x), 1); } }
    }
  }
  return { seq, dropped };
  };
  // All or something: when the picks don't all fit, keep as many as possible, must-sees and famous sights
  // first, and try a quick meal before giving up a sight. Only what's truly left over is flagged.
  const worth = r => { const mine = new Set(d.mine || []); return r.seq.filter(x => !x.mealOf).reduce((a, x) => a + (x.mustSee ? 3 : 1) * (mine.has(x.id) ? 2 : 1) * fameW(x) * Math.max(20, x.minutes || 0), 0); };
  // A day marked ready is locked (Richard, Nov 16: "The heart locks things down barring a time change"): the stops,
  // their order, the optional stops and the places to eat are the ones the traveler hearted, replayed as they were.
  // Only a change to the day's times (ship, train or flight time, the day's hours, the hotel), or the hearted plan no
  // longer being safe (a stop now closed, rides slow enough to miss the ship), lets the planner change it; then the
  // plan says why (lockBroken) and the heart turns to an outline until the traveler taps it again.
  const lkArgs = { t0, O, ZZ, style, mult, live, tailCost, chosen, inDay, liveAte, seenOn, otherDays, alongBefore, avoid: avMain };
  let lk = lockReplay(d, city, w, lockT, w0start, lkArgs);
  // A day not hearted replays the plan last shown for it (seen-plan.js), online or offline, so rides, places to eat
  // or sources arriving later never move or drop its stops. When that plan no longer holds (the traveler changed the
  // day, or a safety limit), the day is planned as usual. Optional stops that are gone are just left out (soft).
  let seenUsed = false, seenBroke = "";
  if (!lk) { const sv = seenFor(d); if (sv) { const dd = Object.create(d); dd.ready = { sel: selKey(d), lock: sv.lock }; const r = lockReplay(dd, city, w, lockT, w0start, Object.assign({ soft: true }, lkArgs)); if (r && r.seq) { lk = r; seenUsed = true; } else if (r && r.why) { seenBroke = r.why; seenBreakLog(d, r.why); } } }
  const locked = !!(lk && lk.seq), lockBroken = lk && lk.why ? lk.why : null;
  let fitted = locked ? { seq: lk.seq, dropped: lk.dropped } : fitDay();
  if (!locked && fitted.dropped.length && !d.rain) { quickMeals = true; const q = fitDay(); if (worth(q) > worth(fitted) + 1) fitted = q; else quickMeals = false; }
  if (locked) { along.length = 0; along.push(...lk.along); }
  let seq = fitted.seq; const dropped = fitted.dropped.flatMap(x => x.foldOf || [x]); // a visit that doesn't fit: its sights each show as left out
  // Spare time: add the best nearby sights that still fit, with a 15-minute cushion (they show as bonus stops)
  const bonus = locked ? lk.bonus.slice() : [];
  // A day the traveler cleared on purpose (unticked everything) stays free: no bonus stops are pushed onto it.
  // Filling the day: must-sees first, then the best sights for this traveler (fame, their interests, their style),
  // each only where it fits on the route without doubling back and before the day's hard end (a port day's safe
  // time back to the ship). What's left is recorded for the safety net.
  let fill = null;
  if (!locked && !w.straight && d.fillTime !== false && !d.rain && !clearedByYou(d)) {
    const ints = interestWords(), likes = c => ints.reduce((a, w) => a + ((c.category + " " + c.summary).toLowerCase().includes(w) ? 1 : 0), 0);
    const taken = new Set([...Object.keys(plannedElsewhere(d)), ...leavingReserve(d, city)]);
    // A day marked ready keeps the optional stops it had; other days leave those alone.
    trip.days.forEach(o => { if (o !== d && o.ready && cityFor(o) === city) (o.ready.bonus || []).forEach(id => taken.add(id)); });
    const keepBonus = d.ready && Array.isArray(d.ready.bonus) ? new Set(d.ready.bonus) : null;
    trip.days.slice(0, trip.days.indexOf(d)).forEach(o => { if (cityFor(o) !== city) return; if (!bonusMemo.has(o)) { try { buildPlan(o); } catch (e) {} } (bonusMemo.get(o) || []).forEach(id => taken.add(id)); });
    const inSeq = new Set(seq.filter(x => !x.mealOf).flatMap(x => x.foldOf ? x.foldOf.map(y => y.id) : [x.id])), skip = new Set((d.selected || []).concat(dropped.map(x => x.id)));
    // An optional stop the app adds on its own must come with its story: a sight listed from the sources whose story
    // isn't written yet is offered in the sights list, never slipped into the day as an extra. A guide built with no AI
    // (no-ai-guide.js) has no written stories at all: there each sight's own travel-guide description is its story, so
    // the sights travelers recommend (a travel-guide listing, or World Heritage) fill a day's spare time like any other,
    // so a day in such a city no longer ends at lunch with hours free. A famous building no guide recommends (a
    // university, an office) is still only offered in the sights list.
    const recd = x => x.unesco || (x.src || []).some(t => /Wikivoyage/.test(t));
    const pool = (city.sites || []).concat(city.farther || []).filter(x => !x.quick && !(x.srcOnly && !x.guide && !(city.srcGuide && recd(x))) && religiousOk(x) && !inSeq.has(x.id) && !skip.has(x.id) && !taken.has(x.id) && !(d.skipBonus || []).includes(x.id) && !areaCovered(x, seq) && !closedForDay(x, d, w) && (!d.rain || x.indoor) && (!keepBonus || keepBonus.has(x.id)))
      .map(x => Object.assign({}, x, { minutes: Math.max(stopFloor(x), Math.round(x.minutes * mult / 5) * 5 || x.minutes), bonus: true }, live(x)));
    const limit = w.endBy - 15 - tailCost(), leaving = d.type === "embark" || d.type === "departure";
    let capped = false;
    for (let n = 0; pool.length; n++) {
      if (n >= 12) { capped = true; break; }
      const base = simDay(seq, t0, O, ZZ, style); let pick = null;
      // Make the most of the day: with a little time left, only sights right on the route; with hours to
      // spare, sights a short ride away too; with most of a day free, a day trip farther out.
      // When nothing near the route is left but time still is, a sight farther out that fits the time left (round
      // trip included, before the day's hard end) is better than an empty afternoon: the second pass allows it.
      const spare = limit - base.end, reach = spare > 240 ? 60 : spare > 120 ? 5 : 1.5;
      for (const loose of leaving ? [false] : [false, true]) { if (pick) break;
      for (const c of pool) {
        const stopsNow = seq.filter(x => !x.mealOf);
        if (leaving && !nearLeaving(c, w)) continue; // boarding or leaving today: only sights near the hotel or the terminal
        if (!loose && c.far && spare <= 240) continue;
        if (!loose && stopsNow.length && hav(c, O) > 4 && !stopsNow.some(x => hav(c, x) < reach)) continue; // once the day has stops, only add sights near its route
        for (let i = 0; i <= seq.length; i++) {
          let q = seq.slice(0, i).concat([c], seq.slice(i));
          if (needMeals(q).length !== seq.filter(x => x.mealOf).length) q = withMeals(q); // first stop of an empty day brings its meal
          const r = simDay(q, t0, O, ZZ, style);
          if (r.end > limit) continue;
          const val = (c.kind === style ? 1.3 : 1) * (1 + 0.4 * likes(c)) * fameW(c) / Math.max(10, r.cost - base.cost);
          if (!pick || (c.mustSee && !pick.c.mustSee) || (!!c.mustSee === !!pick.c.mustSee && val > pick.val)) pick = { val, q, c };
        }
      }
      }
      // Boarding or leaving: when nothing fits with a full sit-down lunch, a quick lunch makes room for a sight.
      // Only when the day with that lunch still ends in time: a meal never pushes past the hard end.
      if (!pick && leaving && !quickMeals && !d.rain) { quickMeals = true; const q = withMeals(seq.filter(x => !x.mealOf)); if (simDay(q, t0, O, ZZ, style).end <= limit) { seq = q; n--; continue; } quickMeals = false; }
      if (!pick) break;
      const pol = polishDay(pick.q, t0, O, ZZ, style, city); seq = simDay(pol, t0, O, ZZ, style).end <= limit ? pol : pick.q; bonus.push(pick.c); pool.splice(pool.indexOf(pick.c), 1);
    }
    fill = { spare: Math.round(limit - simDay(seq, t0, O, ZZ, style).end), capped, mustLeft: pool.filter(x => x.mustSee && t0 + tmin(O, x) + (x.minutes || 0) + (ZZ ? tmin(x, ZZ) : 0) <= limit).map(x => x.id) }; // must-sees that could have fitted on their own
  }
  // One loop, last: the stops the day keeps are settled above with the usual costs, then their order is polished once
  // more with crossing paths counted, from several starting orders (loopSeeds). The loop is taken only when it is no later for any opening time and still ends
  // in time, so it never costs a stop, a meal or the ship (and a plan weighs it once, not in every trial).
  // A route that already crosses nowhere is the loop: the pass is skipped (it would only redo the same search). Otherwise
  // the starting orders are weighed as they are and only the current one and the best other one are polished, so a
  // tick stays quick on a slow tablet (Nov 16 demo gate: a 1.7 s freeze with all four polished).
  if (!locked && seq.length > 2 && !ownOrd && !mealPin && crossCount(O, seq, ZZ)) { const r0 = simDay(seq, t0, O, ZZ, style); crossOn = true; // a day the traveler put in order (or placed lunch on) keeps it
    try { let q = null, r = null; const sd = loopSeeds(seq, O, ZZ), rest = sd.slice(1).map(x => [x, simDay(x, t0, O, ZZ, style).cost]).sort((a, b) => a[1] - b[1]);
      for (const s0 of [sd[0]].concat(rest.length ? [rest[0][0]] : [])) { const qi = polishDay(s0, t0, O, ZZ, style, city), ri = simDay(qi, t0, O, ZZ, style); if (ri.late <= r0.late && ri.end <= Math.max(r0.end, w.endBy - tailCost()) && (!r || ri.cost < r.cost)) { q = qi; r = ri; } } if (q) seq = q; } finally { crossOn = false; } }
  // The route comes first (Richard, Nov 17: "I just want there to be some logic to the order. I've seen some where it
  // took me across town, only to back and continue ... help them fit in without killing them"). Crowds, the midday heat
  // and the forecast still choose between orders that ride about the same, but they never add more than a little
  // riding: the day is also ordered by the route alone, and when the preferred order rides more than 15 minutes (or a
  // fifth) longer than that, the route alone is kept, and the plan says what it chose. A forecast (rain, a heat wave) may
  // ask a little more: 30 minutes or a third. Never at the cost of an opening time or the ship.
  let routeX = null;
  if (!locked && !ownOrd && !mealPin && seq.filter(x => !x.mealOf).length > 1) {
    const ride = q => { let c = 0, pv = O; for (const x of q) { c += tmin(pv, x); pv = x; } return Math.round(c + (ZZ ? tmin(pv, ZZ) : 0)); };
    let qR = null, rR = null, r1 = null;
    // Only a day whose order the preferences touch at all is weighed again (one more polish, so a tick stays quick).
    const rOn = simDay(seq, t0, O, ZZ, style).cost; prefOff = true;
    try { r1 = simDay(seq, t0, O, ZZ, style); crossOn = true; if (r1.cost + 0.5 < rOn) { qR = polishDay(seq, t0, O, ZZ, style, city); rR = simDay(qR, t0, O, ZZ, style); } else { qR = seq; rR = r1; } } finally { prefOff = false; crossOn = false; }
    const lim = w.endBy - tailCost(), now = ride(seq), best = ride(qR), cap = planWx ? Math.max(30, best / 3) : Math.max(15, best / 5);
    routeX = { ride: now, was: now, best, cap: Math.round(cap) };
    if (now - best > cap && rR.late <= r1.late && rR.end <= Math.max(r1.end, lim)) {
      seq = qR; routeX.kept = true; routeX.ride = best;
      w.notes.push(`Stops are in route order. Visiting at ${planWx ? "the times the forecast suggests" : "cooler or quieter times"} would add ${dur(now - best)} of travel.`);
    }
  }
  bonusMemo.set(d, bonus.map(x => x.id));
  // What later days see of this one: its stops (picks and visits), and apart from them the quick sights on the way
  // (.along), so a later day doesn't show the same quick sight again.
  keptMemo.set(d, Object.assign(seq.filter(x => !x.mealOf && !x.bonus && !x.along).flatMap(x => x.foldOf ? x.foldOf.map(y => y.id) : [x.id]), { along: seq.filter(x => x.along).map(x => x.id) }));
  // A sight that doesn't fit today but is also ticked on a later day here isn't lost: it's seen that day.
  for (const x of dropped.slice()) { const o = trip.days.slice(myDay + 1).find(o => cityFor(o) === city && (o.selected || []).includes(x.id)); if (o) { dropped.splice(dropped.indexOf(x), 1); elsewhere.push({ s: x, on: o, later: true }); } }
  // Timeline
  const items = [{ type: "start", place: w.head[0], time: w.start, label: w.startLabel }];
  let clock = w.start, prev = w.head[0];
  const go = (p, type, extra) => {
    const leg = travel(prev, p);
    items.push({ type: "travel", leg, time: clock }); clock += leg.min;
    // Inside an area visit the sights follow one another: the visit was fitted as one stop.
    // A wait inside the visit (to open, or for a timed show) is taken only from the time the visit has spare.
    const vb = extra && extra.area && extra.area.k > 0 ? extra.area.budget : null, fits = m => !vb || (m <= vb.left && ((vb.left -= m), true));
    const f = type === "stop" && p.oh ? ohFit(p.oh, clock, p.minutes) : null; if (f && f.wait) { if (fits(f.wait)) clock += f.wait; else f.wait = 0; }
    let sw = type === "stop" ? showWait(p, clock) : 0; if (sw && !fits(sw)) sw = 0; clock += sw;
    items.push(Object.assign({ type, place: p, time: clock }, f && (f.wait || f.late) ? { wait: f.wait, ohLate: f.late, opens: f.open, closes: f.close } : {}, sw ? { showWait: sw } : {}, extra || {})); clock += p.minutes || 0; prev = p;
  };
  w.head.slice(1).forEach(p => go(p, "fixed"));
  const meals = [];
  seq.forEach(s => {
    if (s.inc) { const ps = areaParts(s), budget = { left: Math.max(0, s.minutes - ps.reduce((a, m) => a + (m.minutes || 0), 0) - (s.areaWalk || 0)) };
      ps.forEach((m, k) => go(Object.assign({}, m, s.bonus ? { bonus: true } : {}), "stop", { area: { id: s.foldOf[0].id, name: s.foldOf[0].name, k, n: ps.length, minutes: s.minutes, budget } })); return; }
    if (!s.mealOf) { go(s, "stop"); return; }
    const leg = travel(prev, s); items.push({ type: "travel", leg, time: clock }); clock += leg.min;
    const at = Math.max(clock, s.mealOf.from), alts = mealAlternatives(s, seq, city);
    const r = Object.assign({}, s, { alts }); delete r.mealOf;
    items.push({ type: "meal", meal: s.mealOf, place: r, time: at }); clock = at + s.mealOf.len; meals.push(r); prev = s;
  });
  // Boarding with a known boarding time: time left after the day's sights is free time where the bags are, and the
  // bags are collected and the ride taken at the safe time to leave, so the plan's times match the Leave-by clock
  // (15 min early at the terminal). A boarding morning with no sight that fits was shown as leaving the hotel at
  // 09:00 for a 11:45 boarding, "1 h 52 min to spare" (Athens, Nov 16): an empty-looking day with the wrong times.
  // Without a boarding time the plan still gets there early (the latest safe time isn't known).
  let freeAt = 0;
  if (d.type === "embark" && boardAt(d) != null && w.tail.length > 1 && w.tail[0].fixed) {
    let c = clock, pv = prev; w.tail.forEach(p => { c += travel(pv, p).min + (p.fixed ? p.minutes || 0 : 0); pv = p; });
    const free = Math.floor(w.endBy - 15 - c); if (free >= 20) freeAt = free;
  }
  w.tail.forEach((p, i) => go(Object.assign({}, p, { minutes: p.fixed ? p.minutes + (i === 0 ? freeAt : 0) : 0 }), i === w.tail.length - 1 ? "end" : "fixed", i === w.tail.length - 1 ? { label: w.endLabel } : i === 0 && freeAt ? { free: freeAt, bags: p.minutes } : {}));
  if (!w.tail.length) items.push({ type: "end", place: null, time: clock, label: "Day done" });
  // The evening: a table the traveler booked for after the day's sightseeing, or else (on days that end in town)
  // a suggested dinner: a real place a short walk from where the day finishes, with two different alternatives.
  mealMemo.set(d, Object.assign(meals.flatMap(m => [m].concat(m.alts || [])).filter(m => !m.generic).map(m => keyOf(m.name)), { main: meals.filter(m => !m.generic).map(m => keyOf(m.name)) }));
  const evening = [], endAt = (w.tail.length ? w.tail[w.tail.length - 1] : prev) || null;
  lateBooks.forEach(m => { const leg = endAt ? travel(endAt, m.node) : null; evening.push({ type: "evening", meal: m, place: Object.assign({}, m.node), time: Math.max(m.from, clock + (leg ? leg.min : 0)), leg, booked: true, late: m.from < clock + (leg ? leg.min : 0) - 5 }); });
  const hasDinner = seq.some(x => x.mealOf && x.mealOf.label === "Dinner") || books.some(b => b.label === "Dinner");
  const dinOwn = ownMeals.find(m => m.label === "Dinner"); // undefined: the traveler skipped dinner today
  if (!hasDinner && !skipEvening && endAt && dinOwn && dinOwn.pick && (d.type === "land" || d.type === "arrival")) {
    // The dinner place the traveler chose, at their time (or the usual dinner time), after the day's sightseeing.
    const leg = travel(endAt, dinOwn.pick);
    evening.push({ type: "evening", meal: dinOwn, place: Object.assign({}, dinOwn.pick, { alts: [] }), time: Math.max(dinOwn.from, clock + (leg ? leg.min : 0)), leg, near: endAt.name, mine: true });
  } else if (!hasDinner && !skipEvening && endAt && dinOwn && (d.type === "land" || d.type === "arrival") && clock < dinOwn.to - 45) {
    // No place twice in a city: tonight's dinner leaves out where earlier days eat (lunch and dinner), and later days'
    // lunches leave out tonight's dinner (see avoidMeals above). Each day depends only on the days before it, so a
    // day's plan never depends on which days happened to be planned first (it did: a later day planned while this one
    // was half-built took a different day trip, and the first day's dinner came and went with it).
    const today = new Set(meals.flatMap(m => [m].concat(m.alts || [])).map(m => keyOf(m.name)));
    trip.days.forEach((o, k) => { if (k < myIdx && cityFor(o) === city) { if (!mealMemo.has(o) || !eveMemo.has(o)) { try { buildPlan(o); } catch (e) {} } (mealMemo.get(o) || []).forEach(n => today.add(n)); (eveMemo.get(o) || []).forEach(n => today.add(n)); } });
    const pool = (city.restaurants || []).filter(r => !r.generic && !r.crowdDrop && !mealShut(r, "Dinner") && hav(r, endAt) <= 0.8 && !avoidMeals.has(keyOf(r.name)) && !today.has(keyOf(r.name)));
    if (pool.length) {
      const sc = r => (r.crowdTop ? 4 : 0) + (r.top ? 2 : 0) + (r.recommended ? 2 : 0) + (trip.style && trip.style !== "mix" && r.kind === trip.style ? 1.5 : 0) - hav(r, endAt) * 3;
      const kept = locked && lk.eve ? pool.find(r => keyOf(r.name) === lk.eve) : null; // a hearted day keeps its dinner place
      const main = kept || pool.slice().sort((a, b) => sc(b) - sc(a))[0], alts = mealAlternatives(main, seq.concat(meals.map(m => Object.assign({}, m, { mealOf: MEALS[0] }))), city);
      const leg = travel(endAt, main);
      evening.push({ type: "evening", meal: dinOwn, place: Object.assign({}, main, { alts }), time: Math.max(dinOwn.from, clock + 30), leg, near: endAt.name });
    }
  }
  evening.forEach(e => items.push(e));
  if (!skipEvening) eveMemo.set(d, evening.filter(e => !e.booked).flatMap(e => [e.place].concat(e.place.alts || [])).map(m => keyOf(m.name)));
  avoidMeals = savedAvoid;
  const walkKm = items.filter(i => i.type === "travel" && i.leg.mode === "walk").reduce((a, i) => a + i.leg.km, 0);
  const stops = items.filter(i => i.type === "stop");
  const eve0 = evening.find(e => !e.booked && e.place); if (locked) quickMeals = lk.quick;
  const lock = { t: lockT, seq: lockSeqOut(seq), late: simDay(seq, t0, O, ZZ, style).late, quick: !!quickMeals, eve: eve0 ? keyOf(eve0.place.name) : "" };
  const folded = [...new Set(seq.filter(x => x.foldOf).flatMap(x => x.foldOf.map(y => y.id)))]; // picks shown inside an area visit
  return { city, w, items, stops, dropped, folded, elsewhere, quickMeals, along, bonus, fill, meals, evening, swaps, closedToday, lock, locked: locked && !seenUsed, seen: seenUsed, seenBroke, seenSkipped: seenUsed ? lk.skipped || [] : [], lockBroken, routeX, start: w.start, endBy: w.endBy, end: clock, walkKm, over: clock > w.endBy + (hardEnd(d) ? 0 : 5), tight: budget < fixed + 45 };
}

// ---------- AI ----------
// The AI writer can be switched off on the helper (Richard, Nov 17: no AI without his consent). Then the app knows
// it is off and asks it for nothing: every AI button is hidden and every background AI step is skipped. The helper's
// free lookups (sources, maps, saved guides, routes) still work, so trips are still built and planned without it.
const aiReady = () => !!sample && !(sample === freeSample && freeAI && freeAI.on === false);
// What the AI can do right now, from the helper's own answer (its /status "caps"), so every button and every sentence
// matches what really works (Nov 21 review: settings promised photos and questions that minimal mode refused, and
// "Turn on the AI guide in Settings" pointed at a switch the traveler doesn't have). The Claude app or the traveler's
// own key can do everything; an older helper without caps is read from its mode (minimal = trips and guides only).
// Jobs: tripImport, cityGuide, askQuestions, photoIdentify, extras, stopScripts, liveVoice, savedVoice.
const aiCan = job => { if (job === "savedVoice") return true; if (!sample) return false; if (sample !== freeSample) return true;
  if (!freeAI || freeAI.on === false) return false; if (freeAI.caps) return !!freeAI.caps[job];
  return freeAI.mode === "full" ? job !== "liveVoice" : job === "tripImport" || job === "cityGuide"; };
// Settings' plain account of the AI guide and the voice: what works now and what is off, from aiCan only.
const listWords = (a, w) => a.length < 2 ? (a[0] || "") : a.slice(0, -1).join(", ") + " " + w + " " + a[a.length - 1];
function aiStatusText() {
  const jobs = [["cityGuide", "writes guides for new cities"], ["tripImport", "reads a trip from your words or a booking photo"], ["askQuestions", "answers your questions at a stop"], ["photoIdentify", "names a sight from your photo"]];
  const on = jobs.filter(([k]) => aiCan(k)).map(x => x[1]), off = jobs.filter(([k]) => !aiCan(k)).map(x => x[1]);
  const left = sample === freeSample && freeAI && freeAI.budget && on.length ? ` About ${Math.round(100 * (freeAI.left || 0) / freeAI.budget)}% of today's allowance is left; it resets every evening at 6 pm Central (7 pm in summer).` : "";
  if (!on.length) return "Off for now. You can still build any trip step by step, and every city gets a guide and day plans from travel guides, encyclopedias and maps.";
  const who = sample === freeSample ? "Kairoute's AI" : "Claude";
  // The AI works over the internet: with no signal, "On" alone would promise what can't happen right now.
  const net = typeof offOnline === "function" && !offOnline() ? " It needs the internet, so with no signal right now none of this works until you're back online." : "";
  return `On. ${who} ${listWords(on, "and")}.${off.length ? ` Not in this version yet: it ${listWords(off, "or")}.` : ""}${net}${net ? "" : left}`;
}
function voiceStatusText() {
  return "Stops with a recorded Kairoute story play it in the guide voice you pick here, with no signal too once the trip is downloaded. So far only a few stops have one. Every other story is read by your device's own voice.";
}
// Said where a feature is off: what still works, and the way to switch it on only when the traveler really has one.
const aiOffWhy = what => `${what} ${aiReady() ? "isn't part of this version yet" : "is switched off for now"}.${cl && cl.use ? "" : aiReady() ? "" : " Settings, AI guide, has the details."}`;
// "Change my trip": say what changed or show the new booking, and the AI rewrites the days.
let changeImgs = [], changeText = "";
// A cruise whose port times the traveler didn't give: the times shown are an estimate until they add their cruise
// itinerary (a photo or the times typed), which the trip change below reads exactly. Kairoute never guesses a ship's
// times as if they were real: the cruise line's times are the final word.
function shipTimesBanner() {
  const est = trip.days.filter(x => (x.type === "port" || x.type === "embark") && x.estimated && !noShore(x));
  if (!est.length) return "";
  const ship = trip.ship && trip.ship.name ? esc(trip.ship.name) : "your ship";
  return `<div class="banner warn shiptimes"><span><b>Ship times are estimated.</b> ${aiReady() ? "" : `Tap ${est.length === 1 ? "that port day" : "each port day"} below and type the arrival and all-aboard times from your cruise booking.`}${!aiReady() ? "" : `Add a photo of ${ship}'s itinerary from your booking or cruise app, or type the times, and I'll use the exact arrival and all-aboard times for ${est.length === 1 ? esc(placeLabel(est[0]) || est[0].destination) : est.length + " port days"}.`}</span>${aiReady() ? `<button class="btn small" data-act="shiptimes">Add ship times</button>` : ""}</div>`;
}
function changeCard() {
  if (!aiReady()) return "";
  return `<details class="card change more" ${changeText || changeImgs.length || busy ? "open" : ""}><summary>Change my trip by telling your guide</summary><p class="lede">Say what changed, or add a photo of the new booking. I'll update the days and keep everything else.</p>
    <div class="chips">${(() => { const c = trip.days.filter(x => !noShore(x) && x.type !== "port").map(x => x.destination); const first = c[0] || "the first city", last = c[c.length - 1] || "the last city";
      return [`Add a day in ${first}`, "We fly home a day later", `We're staying at a different hotel in ${first}`, `Remove a day in ${last}`]; })().map(x => `<button class="chip" data-chg="${esc(x)}">${esc(x)}</button>`).join("")}</div>
    <textarea id="chgText" rows="2" placeholder="e.g. Our flight now lands at 2 pm on June 30, and we're staying at the Hotel Grande Bretagne">${esc(changeText)}</textarea>
    <div class="actions">${changeImgs.length ? changeImgs.map((x, i) => `<img class="thumb" src="${x.url}" alt="New booking photo ${i + 1}">`).join("") : ""}
      ${changeImgs.length < 4 ? `<label class="btn ghost small">+ Photo of new booking<input type="file" accept="image/*" capture="environment" id="chg-img" hidden></label>` : ""}
      <button class="btn" data-act="changetrip" ${busy ? "disabled" : ""}>Update my trip</button></div></details>`;
}
async function changeTrip() {
  const tx = ((document.getElementById("chgText") || {}).value || "").trim(); changeText = tx;
  if (!aiReady() || (!tx && !changeImgs.length)) return;
  busy = { text: "Updating your trip…" }; aiError = ""; render();
  const lines = trip.days.map(d => ["DAY", d.date, d.destination, d.type, d.mode, d.time, d.portArrive, d.allAboard, d.tender ? "yes" : "no", "", d.estimated ? "yes" : "no"].join("|")).join("\n");
  try {
    const imgs = changeImgs.map(x => x.blob);
    const r = await sample(`Here is a traveler's trip, one day per line (DAY|date YYYY-MM-DD|destination|type|mode|time HH:MM|portArrive|allAboard|tender yes/no|lodging|estimated yes/no):\n${lines}\n\n${tx ? `What changed, in their words: "${tx}"\n` : ""}${imgs.length ? "Photos of their new or updated booking are attached; copy their dates, places and times exactly.\n" : ""}Apply the change and write the complete updated trip in the same DAY line format. A day whose times the traveler gives here or the photos show gets estimated no. Keep every day that isn't affected exactly as it is. Types: arrival, land, embark, port, sea, departure. Modes: flight, train, ship, car. On a travel day between two cities make a departure and an arrival with the same date. Only DAY lines.`, { modelTier: "complex", purpose: "trip", ...(imgs.length ? { images: imgs } : {}) });
    const days = parseDayLines(r.text || "");
    if (!days.length || r.truncated) throw new Error("short");
    const old = {}; trip.days.forEach(d => { old[d.date + "|" + keyOf(d.destination) + "|" + d.type] = d; });
    const before = trip.days.length, activeDay = trip.days[trip.active];
    trip.days = days.map(d => { const o = old[d.date + "|" + keyOf(d.destination) + "|" + d.type]; return o ? Object.assign(o, { time: d.time, portArrive: d.portArrive, allAboard: d.allAboard, mode: d.mode, estimated: d.estimated }) : d; });
    if (days.some(d => d._lodging)) { trip.lodging = trip.lodging || {}; days.forEach(dd => { if (dd._lodging) trip.lodging[keyOf(dd.destination)] = { idx: "custom", name: dd._lodging, ll: null }; }); }
    trip.days.forEach(dd => delete dd._lodging);
    const ai = trip.days.indexOf(activeDay); trip.active = ai >= 0 ? ai : Math.min(trip.active, trip.days.length - 1); trip.tour = null;
    changeImgs = []; changeText = ""; busy = null; trip.lastChange = { at: Date.now(), from: before, to: trip.days.length };
    save(); render();
  } catch (e) { busy = null; aiError = "I couldn't apply that change. Try saying it another way, or tap the day to edit it."; render(); }
}
function missingStops() {
  const pc = trip.portCheck; if (!pc) return null;
  const has = n => { const k = keyOf(n.replace(/\(.*\)/, "")); return !k || trip.days.some(dd => keyOf(dd.destination).includes(k) || k.includes(keyOf(dd.destination.replace(/\(.*\)/, "")))); };
  const miss = (pc.missing || []).filter(n => !has(n)), ports = trip.days.filter(x => x.type === "port").length;
  const short = pc.expected && ports < pc.expected ? pc.expected - ports : 0;
  return miss.length || short ? { miss, short, ports, expected: pc.expected } : null;
}
function stopsBanner() {
  const m = missingStops(); if (!m) return "";
  const what = [m.miss.length ? "<b>" + m.miss.map(esc).join(", ") + "</b>" : "", m.short ? `${m.short} cruise stop${m.short > 1 ? "s" : ""} (you said ${m.expected}, I have ${m.ports})` : ""].filter(Boolean).join(" and ");
  return `<div class="banner warn" role="alert"><span>Some stops are missing: ${what}.</span>${aiReady() ? `<button class="btn small" data-act="fixstops" ${busy ? "disabled" : ""}>Fix it for me</button>` : `<span>Tap the day before it and use <b>+ Add a port day</b>.</span>`}</div>`;
}
async function fixStops() {
  const m = missingStops(); if (!m || !aiReady()) return;
  busy = { text: "Adding the missing stops…" }; aiError = ""; render();
  const lines = trip.days.map(d => ["DAY", d.date, d.destination, d.type, d.mode, d.time, d.portArrive, d.allAboard, d.tender ? "yes" : "no", "", d.estimated ? "yes" : "no"].join("|")).join("\n");
  try {
    const r = await sample(`A traveler's trip itinerary is missing stops. ${m.miss.length ? "Missing places: " + m.miss.join(", ") + ". " : ""}${m.short ? `They said the cruise has ${m.expected} ports but the list has ${m.ports}. ` : ""}${trip.sourceText ? `Their own description:\n"""${trip.sourceText}"""\n` : ""}Current itinerary, one day per line (DAY|date|destination|type|mode|time|portArrive|allAboard|tender|lodging|estimated):\n${lines}\n\nWrite the complete corrected itinerary in the same DAY line format, keeping every existing day and its details, inserting the missing stops in the right order and shifting later dates only if needed. Types: arrival, land, embark, port, sea, departure. Modes: flight, train, ship, car. Only DAY lines.`, { modelTier: "complex", purpose: "trip" });
    const days = parseDayLines(r.text || "");
    if (days.length < trip.days.length || r.truncated) throw new Error("short");
    const old = {}; trip.days.forEach(d => { old[d.date + "|" + keyOf(d.destination)] = d; });
    trip.days = days.map(d => { const o = old[d.date + "|" + keyOf(d.destination)]; return o ? Object.assign(o, { type: d.type }) : d; });
    trip.active = Math.min(trip.active, trip.days.length - 1);
    busy = null; save(); render();
  } catch (e) { busy = null; aiError = "I couldn't add the missing stops just now. Try again, or add them with + Add a port day."; render(); }
}
// Dates always run forward: each day is the day after the one before, except the one case where two entries
// share a date: leaving one city and arriving in the next on the same day. A list that gives every day the same
// date (or none) is put in order this way, and gaps the traveler gave (free days at home) are kept.
function sequenceDates(days) {
  let changed = false;
  days.forEach((d, i) => {
    if (!i) return; const p = days[i - 1]; if (!p.date) return;
    const sameDayMove = d.type === "arrival" && (p.type === "departure" || p.type === "embark") && keyOf(d.destination) !== keyOf(p.destination);
    // Off the cruise (or a flight) and leaving the same day: an arrival then a departure or boarding in the same place,
    // both on the date the traveler gave, stay on that date.
    const sameDayThrough = (d.type === "departure" || d.type === "embark") && p.type === "arrival" && d.date === p.date && keyOf(mainPlace(d)) === keyOf(mainPlace(p));
    if (sameDayThrough) return;
    const want = sameDayMove ? p.date : addDays(p.date, 1);
    if (!d.date || d.date < want || (sameDayMove && d.date !== want && d.date < addDays(p.date, 1))) { if (d.date !== want) { d.date = want; changed = true; } }
  });
  return changed;
}
// A city stay that ends the day the cruise boards there ("4 nights in Athens, then this cruise" with the ship leaving
// Athens on Jul 4) is one day, the boarding day: the AI sometimes gives a leaving day and a boarding day on the same
// date, and putting them in order then pushed the whole cruise a day late. The boarding day (from the booking) wins.
function mergeBoarding(days) {
  for (let i = days.length - 1; i > 0; i--) { const d = days[i], p = days[i - 1];
    if (d.type === "embark" && (p.type === "departure" || p.type === "land") && p.date && p.date === d.date && keyOf(mainPlace(p)) === keyOf(mainPlace(d))) {
      if (p._lodging && !d._lodging) d._lodging = p._lodging; days.splice(i - 1, 1); } }
  return days;
}
function parseDayLines(out) { const days = mergeBoarding(parseDayLines0(out)); sequenceDates(days); return days; }
function parseDayLines0(out) {
  const types = DAY_TYPES.map(t => t.key), hm = v => /^\d\d:\d\d$/.test((v || "").trim()) ? v.trim() : "";
  // The format line itself ("DAY|date YYYY-MM-DD|destination|type|…") is sometimes echoed back by the AI: never a day.
  return String(out).split("\n").filter(l => /^\s*DAY\|/.test(l)).map(l => l.trim().split("|").map(x => x.trim())).filter(f => f[2] && !/yyyy|^date\b/i.test(f[1] || "") && !/^destination$/i.test(f[2]) && !/^type$/i.test(f[3] || "")).map(f => {
    let [, date, destination, type0, mode0, time, pa, aa, tender, lodging, est, want] = f;
    // A column slipped (the yes/no for estimated landed in the places column): read it as the yes/no it is.
    if (/^(yes|no)$/i.test(want || "") && !/^(yes|no)$/i.test(est || "")) { if (!lodging && est) lodging = est; est = want; want = ""; }
    const type = types.includes(type0) ? type0 : "land", mode = MODES[mode0] ? mode0 : "flight";
    return newDay({
      date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "", destination, type, mode,
      time: hm(time) || (type === "departure" ? "15:00" : "10:30"), portArrive: hm(pa) || "08:00", allAboard: hm(aa) || "16:30",
      tender: /^y/i.test(tender || ""), hours: type === "arrival" ? 6 : 8, _lodging: lodging || "", estimated: /^y/i.test(est || ""),
      ...(want && want.trim() ? { wants: want.split(/[;,]/).map(x => x.trim()).filter(x => x.length > 1).slice(0, 8) } : {})
    });
  });
}
function parseJSON(text) {
  const a = text.indexOf("{"), b = text.lastIndexOf("}");
  if (a < 0 || b < a) throw new Error("no json");
  try { return JSON.parse(text.slice(a, b + 1)); } catch (e) { const r = salvageJSON(text.slice(a)); if (r) return r; throw e; }
}
// If an answer was cut off mid-way, keep everything up to the last complete item and close the brackets.
function salvageJSON(t) {
  const stack = []; let inStr = false, esc = false, lastOk = -1, lastStack = null;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (inStr) { if (esc) esc = false; else if (c === "\\") esc = true; else if (c === '"') inStr = false; continue; }
    if (c === '"') inStr = true;
    else if (c === "{" || c === "[") stack.push(c === "{" ? "}" : "]");
    else if (c === "}" || c === "]") { stack.pop(); if (!stack.length) return JSON.parse(t.slice(0, i + 1)); lastOk = i; lastStack = stack.slice(); }
  }
  if (lastOk < 0) return null;
  try { return JSON.parse(t.slice(0, lastOk + 1) + lastStack.reverse().join("")); } catch (e) { return null; }
}
const numV = v => (typeof v === "number" && KEngine.fin(v) ? v : parseFloat(v));
// A writer sometimes gives a name as an object ({"name": ...}, {"en": ...}); a name that can't be read means no sight.
function siteName(n) { if (n && typeof n === "object") n = n.name || n.en || n.n || n.local || ""; n = typeof n === "string" || typeof n === "number" ? String(n).trim() : ""; return /^\[object|^(undefined|null|site)$/i.test(n) ? "" : n; }
function normSite(s, i, extra) {
  const num = numV;
  return {
    id: String(s.id || ("s" + i)).replace(/[^a-z0-9-]/gi, "-").toLowerCase() + (extra || ""),
    name: siteName(s.name) || "Site", lat: num(s.lat), lng: num(s.lng),
    minutes: Math.max(5, Math.min(360, Math.round(num(s.minutes) || 45))),
    kind: s.kind === "local" ? "local" : "touristy", mustSee: !!s.mustSee, quick: !!s.quick, far: !!s.far,
    category: String(s.category || ""), summary: String(s.summary || ""), guide: String(s.guide || ""),
    lookFor: Array.isArray(s.lookFor) ? s.lookFor.map(String).slice(0, 4) : [], photoTip: String(s.photoTip || ""), picks: normPicks(s.picks),
    travel: s.travel ? String(s.travel) : "",
    hours: txt(s.hours), closed: txt(s.closed), tickets: txt(s.tickets), crowds: txt(s.crowds),
    cost: Math.max(0, num(s.cost) || 0), indoor: !!s.indoor, access: txt(s.access),
    travelerTip: String(s.travelerTip || ""), priceNote: String(s.priceNote || ""), web: /^https?:\/\//.test(s.web || "") ? String(s.web) : "", sources: Array.isArray(s.sources) ? s.sources.map(String).slice(0, 5) : []
  };
}
function cleanCity(c, dest) {
  const num = numV;
  const okLL = p => p && KEngine.fin(num(p.lat)) && KEngine.fin(num(p.lng)) && !!siteName(p.name);
  const site = normSite;
  const starts = {};
  // A start point nothing places on the map keeps its "unplaced" mark, and one placed at a known terminal by its name the
  // terminal's name, when the guide is saved (Dec 30, E202: both were dropped here, so a written guide's pier, airport or
  // station the map lookup didn't find was saved as sure and the day planned from the guide's own spot). The map's kind
  // is not taken from a guide: only the app's own lookups give one (E194).
  for (const k of ["cruise", "airport", "station", "hotel", "point"]) starts[k] = ((c.starts && c.starts[k]) || []).filter(okLL).map(p => Object.assign({ name: (k !== "hotel" && enNameOf(String(p.name))) || String(p.name), lat: num(p.lat), lng: num(p.lng), note: p.note ? String(p.note) : "" }, p.unknown === true ? { unknown: true } : {}, typeof p.knownAt === "string" && p.knownAt.trim() ? { knownAt: p.knownAt.trim().slice(0, 120) } : {}));
  return {
    city: String(c.city || dest), country: String(c.country || ""), ai: true, verified: c.verified || 0, grounded: !!c.grounded, gv: String(c.gv || ""), eatsV: +c.eatsV || 0, farFillV: +c.farFillV || 0, startsOk: c.startsOk === true ? 1 : +c.startsOk || 0, starts,
    sites: (c.sites || []).filter(okLL).map((s, i) => splitLocalName(site(s, i))),
    farther: (c.farther || []).filter(okLL).map((s, i) => splitLocalName(Object.assign(site(s, i, "-far"), { far: true }))),
    basics: c.basics ? {
      currency: String(c.basics.currency || ""), symbol: String(c.basics.symbol || ""), prices: /^[A-Z]{3}$/.test(String(c.basics.prices || "")) ? c.basics.prices : "", language: String(c.basics.language || ""), langCode: String(c.basics.langCode || ""),
      tipping: String(c.basics.tipping || ""), safety: String(c.basics.safety || ""), emergency: String(c.basics.emergency || ""), plugs: String(c.basics.plugs || ""), water: String(c.basics.water || ""),
      phrases: (c.basics.phrases || []).filter(p => p && p.local).slice(0, 10).map(p => ({ local: String(p.local), say: String(p.say || ""), meaning: String(p.meaning || ""), lang: String(p.lang || c.basics.langCode || "") }))
    } : null,
    lang: P().lang,
    gettingAround: (c.gettingAround || []).filter(x => x && x.tip).slice(0, 5).map(x => ({ mode: String(x.mode || ""), tip: String(x.tip) })),
    restaurants: (c.restaurants || []).filter(okLL).map(r => ({ onMap: !!r.onMap, generic: !!r.generic, recommended: !!r.recommended, top: !!r.top, style: String(r.style || ""), name: String(r.name), lat: num(r.lat), lng: num(r.lng), kind: r.kind === "local" ? "local" : "touristy", cuisine: String(r.cuisine || ""), price: String(r.price || ""), why: String(r.why || ""), hours: String(r.hours || "") }))
  };
}
function faithNote() {
  const i = P().interests;
  return i.includes("bible") ? " The travelers follow St Paul and St John. Only where the place itself is named in the Bible or a documented early-Christian event happened there, tell that connection with chapter and verse. Never link a place to the Bible or the Gospels by theme, likeness or general Christian ideas: if it has no such connection, say nothing about the Bible." : i.includes("churches") ? " The travelers value faith: for a place of worship or a place with documented religious history, include its religious meaning; elsewhere don't add any." : " Don't bring in the Bible, the Gospels or faith themes unless the place is itself a place of worship or a Bible site.";
}
// Faith talk follows the traveler's interests and must rest on real evidence. faithKey() is the interest a
// walk-through was written for: when the traveler changes it, walks written for the other setting are cleared
// and written again. faithStrip() removes Bible talk that nothing backs: with the faith interests off it is kept
// only at Bible sites; with them on it is kept only where the stop's own guide or the point's facts carry it.
const faithKey = () => { const i = P().interests || []; return i.includes("bible") ? "bible" : i.includes("churches") ? "churches" : ""; };
const BIBLE_TALK = /\b(?:gospels?|bible|biblical|scriptures?|apostles?|new testament|old testament|evangelists?|st\.? paul|saint paul|paul's|(?:acts|matthew|mark|luke|john|romans|corinthians|galatians|ephesians|revelation|genesis|exodus|isaiah|psalms?)\s+\d+:\d+)\b/i; // art named for Christ (the Veiled Christ) is not Bible talk
function faithStrip(text, evidence, bibleSite) {
  const t = String(text || ""); if (!BIBLE_TALK.test(t)) return t;
  const ok = faithKey() ? BIBLE_TALK.test(String(evidence || "")) || bibleSite : bibleSite;
  return ok ? t : t.split(/(?<=[.!?])\s+/).filter(x => !BIBLE_TALK.test(x)).join(" ").trim();
}
const bibleSite = s => !!s && (/bible|biblical/i.test(s.category || "") || BIBLE_TALK.test((s.guide || "") + " " + (s.summary || "")));
// One switch for Bible content: the "Footsteps of Paul" theme belongs to the Bible sites interest (and "Faith and
// pilgrimage" to the faith interests). Turning the interest off ends the theme; choosing the theme turns it on.
function faithPrefsTidy(themeChosen) {
  if (typeof trip === "undefined" || !trip || !trip.prefs) return false;
  const p = trip.prefs, i = p.interests = p.interests || []; let changed = false;
  if (themeChosen) { const need = p.theme === "paul" ? "bible" : p.theme === "faith" ? "churches" : ""; if (need && !i.includes(need)) { i.push(need); changed = true; } return changed; }
  if (p.theme === "paul" && !i.includes("bible")) { p.theme = ""; changed = true; }
  if (p.theme === "faith" && !i.includes("bible") && !i.includes("churches")) { p.theme = ""; changed = true; }
  return changed;
}
let faithSwept = null;
function faithSweep(only) {
  const fk = faithKey(); if (!only && (faithSwept === fk || typeof trip === "undefined" || !trip || !trip.days)) return 0; if (!only) faithSwept = fk;
  let n = 0; const seen = new Set();
  for (const c of only || trip.days.map(d => cityFor(d))) { if (!c || seen.has(c)) continue; seen.add(c);
    for (const s of allSites(c)) { if (!s.parts && !s.intro) continue;
      const was = s.extrasFaith != null ? s.extrasFaith : BIBLE_TALK.test([s.intro, s.wrap, ...(s.parts || []).map(p => p.guide + " " + (p.lookFor || ""))].join(" ")) && !bibleSite(s) ? "bible" : fk;
      if (was === fk) { s.extrasFaith = fk; continue; }
      if (s.baseMin != null) s.minutes = s.baseMin; delete s.baseMin; delete s.parts; delete s.partsOff; delete s.intro; delete s.wrap; s.extrasV = 0; delete s.extrasFaith;
      delete extrasAsked[keyOf(c.city) + "|" + s.id]; n++; } }
  Object.keys(deeper).forEach(k => delete deeper[k]);
  if (n) save();
  return n;
}
// Add any place the traveler names, or more day trips beyond what the guide listed.
let addBusy = null;
async function addPlaces(d, ask) {
  const city = cityFor(d); if (!city || addBusy) return;
  // A place already in the guide is used as it is (same gate, same box), never added twice. "Roman Agora" finds
  // "Roman Agora and Tower of the Winds".
  const known = ask && findKnown(city, ask);
  if (known) { useKnown(d, known); return; }
  if (!aiReady() && !freeAI) return;
  // With no signal nothing can be looked up: say so, never "couldn't find" a place that was never searched for.
  if (!offOnline()) { addNote = ""; render(); return; } // the card then says so (addPlaceCard)
  addBusy = ask ? "Finding " + ask + "…" : "Looking farther afield…"; aiError = ""; addNote = ""; render();
  // 1. The real place first, from the map and the encyclopedia (Richard, Nov 14: typing a real place found nothing
  // while the AI allowance was used up). This needs no AI, and the place's position comes from the map, never the AI.
  let real = null;
  if (ask && freeAI) { try { const g = await groundNames([ask], d.destination || city.city, new Set([ask])); const r = g && g.get(ask); if (r && r.real && KEngine.fin(r.lat) && KEngine.fin(r.lng)) real = r; } catch (e) {} }
  if (real) { const k = allSites(city).find(x => samePlace(x, { name: real.title || ask }) || (KEngine.fin(x.lat) && hav(x, real) < 0.15 && (nameMatch(ask, x.name) || nameMatch(x.name, ask)))); if (k) { addBusy = null; useKnown(d, k); return; } }
  const have = allSites(city).map(x => x.name).join(", ");
  const base = cityKeyFor(d) === "barcelona" ? "Barcelona" : city.city;
  const prompt = `You are an expert tour guide writing data for a self-guided tour app. The traveler is based in ${base}${city.country ? ", " + city.country : ""} for the day${d.type === "port" ? " on a cruise port stop and must be back aboard the same day" : ""}.
${ask ? `They want to visit: "${ask}". If it is one sight, return it. If it is a town or area with several sights (for example Ancient Corinth: the Temple of Apollo and site museum, Acrocorinth, the Corinth Canal), return each sight a visitor should see there as its own place, up to 5, in a sensible visiting order, with the first one marked "mustSee": true. If it is far away, say honestly in "travel" how long it takes to get there from ${base}.` : `Suggest 4 more day trips or sights farther out (up to about 2.5 hours away each way) that are NOT in this list: ${have}. Mix famous and lesser-known.${P().interests.includes("bible") ? " Favor Bible and early Christian sites." : P().interests.includes("churches") ? " Favor important churches and pilgrimage sites." : ""}`}
Return ONLY JSON: {"places":[{"id","name","lat","lng","minutes","kind":"touristy"|"local","mustSee":boolean,"category","far":boolean,"travel","summary","guide","lookFor","photoTip","picks","hours","closed","tickets","crowds","cost","indoor","access"}]}
- "far": true if it is more than about 6 km from the center of ${base}; then "travel" says how to get there and the one-way time, and "minutes" is time on site.
- "guide": spoken narration in second person, 110-150 words, with real history and stories. "lookFor": 3 specific details. "picks": 3 insider extras a professional guide would share, each {"k": "spot"|"timing"|"story"|"taste", "t": one or two sentences}. "cost": typical adult ticket in local currency as a number (0 if free).
- Write human-readable text in ${P().lang}. Real coordinates.${P().interests.includes("bible") ? "\n- The travelers follow St Paul and St John: where a place is named in the Bible or a documented early-Christian event happened there, tell it with chapter and verse. Never invent or force a connection." : ""}`;
  let found = [], aiErr = "";
  // 2. The guide writes the story (and, for a town or area, its sights). If it can't right now, the place is still
  // added from the map and the encyclopedia, and its story can be written later.
  if (aiReady()) {
    try {
      const r = await sample(prompt + (real ? `\n- "${ask}" is ${real.title ? `"${real.title}" ` : ""}at ${real.lat.toFixed(5)}, ${real.lng.toFixed(5)} (from the map): use that position.` : ""), { modelTier: "default" });
      const j = parseJSON(r.text || "");
      const okLL = p => p && KEngine.fin(numV(p.lat)) && KEngine.fin(numV(p.lng));
      found = (j.places || []).filter(okLL).map((x, i) => { const st = normSite(x, i, "-add" + Date.now().toString(36) + i); st.added = true; return st; });
    } catch (e) { aiErr = (e && e.message) || ""; }
  }
  if (real) {
    const first = found.find(st => nameMatch(ask, st.name) || nameMatch(st.name, ask) || (real.title && nameMatch(real.title, st.name))) || (found.length === 1 ? found[0] : null);
    if (first) { first.lat = +real.lat; first.lng = +real.lng; first.onMap = true; }
    else found.unshift(placeFromSources(real, ask));
  }
  if (!found.length) {
    addBusy = null;
    if (!offOnline()) { render(); return; } // the signal dropped while looking: the card says so (addPlaceCard)
    aiError = ask ? (/allowance|limit|too many/i.test(aiErr) ? `The map couldn't find "${ask}", and the AI guide's allowance for today is used up. Try the full name, like "Ancient Corinth".` : `I couldn't find "${ask}". Try the full name, like "Ancient Corinth".`)
      : (/allowance|limit|too many/i.test(aiErr) ? "The AI guide's allowance for today is used up. Try again after it resets." : "No more day trips came back. Try again in a moment.");
    render(); return;
  }
  // Anything the guide already has stays one sight: the existing one is picked instead of a copy.
  const dup = found.map(st => allSites(city).find(x => samePlace(st, x))).filter(Boolean);
  const added = found.filter(st => !allSites(city).some(x => samePlace(st, x)));
  if (!added.length) { addBusy = null; useKnown(d, dup[0]); return; }
  const center = (city.starts && city.starts.point && city.starts.point[0]) || allSites(city)[0];
  added.forEach(st => { if (center && hav(center, st) > 6) st.far = true; (st.far ? (city.farther = city.farther || []) : city.sites).push(st); });
  // Found places join the list; each is picked only if it fits the day (the first that doesn't opens the box).
  let asked = false;
  if (ask) dup.concat(added).forEach(st => { if ((d.selected || []).includes(st.id)) return; if (!addPick(d, st.id, !asked) && fitState) asked = true; });
  addNote = ask ? `Added ${added.map(x => x.name).join(", ")}${(d.selected || []).includes(added[0].id) ? " to today" : " to your list"}.${added[0].fromSources && !found.some(x => !x.fromSources) ? " Found on the map; the guide writes its full story when the AI is free again." : ""}` : "";
  addBusy = null; save(); render(); if (fitState) fitShow();
  const el = document.getElementById("s-" + added[0].id) || document.querySelector(`[data-card="${added[0].id}"]`); if (el) (el.closest("label") || el).scrollIntoView({ block: "center" });
}
// The traveler's words matched to a sight the guide already has: both names match each other, or every word typed
// is in the sight's name (the best known such sight wins, then the shortest name).
function findKnown(city, ask) {
  const all = allSites(city), k = keyOf(ask);
  return all.find(x => keyOf(x.name) === k) || all.find(x => nameMatch(ask, x.name) && nameMatch(x.name, ask))
    || all.filter(x => nameMatch(ask, x.name)).sort((a, b) => (b.mustSee ? 1 : 0) - (a.mustSee ? 1 : 0) || (fameW(b) || 0) - (fameW(a) || 0) || a.name.length - b.name.length)[0] || null;
}
// A place found on the map and in the encyclopedia, before (or without) the AI guide: real position, the
// encyclopedia's own words for the summary and the story, a usual visit length.
function placeFromSources(r, ask) {
  const facts = String(r.facts || "").replace(/\s+/g, " ").trim();
  const first = (facts.match(/^.*?[.!?](\s|$)/) || [facts])[0].trim();
  const st = normSite({ id: keyOf(r.title || ask).replace(/ /g, "-"), name: r.title || ask, lat: r.lat, lng: r.lng, minutes: 60, kind: "touristy", category: "Sight",
    summary: first.slice(0, 220) || ask, guide: facts.slice(0, 900) }, 0, "-add" + Date.now().toString(36));
  st.added = true; st.onMap = true; if (r.osm) st.osm = r.osm; st.fromSources = true;
  return st;
}
// Test hook: a stand-in helper (map lookups answered by the test) with the AI allowance used up, or an AI answer.
if (typeof window !== "undefined") window.__kairouteMockHelper = (url, aiText, off) => { if (off) { freeAI = { url, on: false }; sample = freeSample; render(); return true; } freeAI = { url }; sample = aiText == null ? async () => { throw new Error("The free AI allowance for today is used up."); } : async () => ({ text: aiText }); render(); return true; };
let addNote = ""; // what the "Don't see a place you want?" box did, shown in that box
function useKnown(d, s) {
  aiError = "";
  const had = (d.selected || []).includes(s.id), ok = had || addPick(d, s.id, true);
  addNote = had ? `${s.name} is already one of today's sights.` : ok ? `${s.name} was already in your list. It's now on today's plan.` : `${s.name} is already in your list.`;
  save(); render(); if (fitState) fitShow();
  const el = document.getElementById("s-" + s.id) || document.querySelector(`[data-card="${s.id}"]`);
  if (el) (el.closest("label") || el).scrollIntoView({ block: "center" });
}
const ADD_OFFLINE = "No internet right now, so new places can't be looked up. Every place already in your guide can still be picked; try adding again when you're back online.";
function addPlaceCard(d) {
  if (!offOnline() && !addBusy) return `<div class="card addplace"><h3>Don't see a place you want?</h3><p class="lede">${esc(ADD_OFFLINE)}</p></div>`;
  if (!aiReady()) return `<div class="card addplace"><h3>Don't see a place you want?</h3><p class="lede">${esc(aiOffWhy("Adding a place the app doesn't list yet"))} Every place already in your guide is in the lists above.</p></div>`;
  return `<div class="card addplace"><div><h3>Don't see a place you want?</h3><p class="lede">Name it and your guide adds it to today, with the travel time and its story.</p></div>
    ${addNote ? `<p class="banner ok" role="status">${esc(addNote)}</p>` : ""}<div class="addrow"><input id="addPlace" type="text" placeholder="e.g. Ancient Corinth" enterkeyhint="go" ${addBusy ? "disabled" : ""}><button class="btn" data-act="addplace" ${addBusy ? "disabled" : ""}>Add it</button></div>
    <div class="actions"><button class="btn ghost" data-act="moretrips" ${addBusy ? "disabled" : ""}>Show more day trips farther out</button>${addBusy ? `<span class="lede"><span class="spinner"></span> ${esc(addBusy)}</span>` : ""}</div></div>`;
}
function aiErrorText(e, what) {
  try { console.warn("Kairoute: " + what + " failed: " + ((e && (e.stack || e.message)) || e)); } catch (x) {} // for support and the live checks
  return e && e.code === "not_granted" ? "Claude access was turned off, so only the built-in Barcelona guide works." :
    e && e.code === "rate_limited" ? "Too many requests right now. Try again in a minute." :
    /allowance/i.test((e && e.message) || "") ? e.message : // the helper's own words: when it resets (never a bare "try again")
    what + " didn't come through. Try again.";
}
let progressTicker = 0; const stopTicker = () => clearInterval(progressTicker);
// A finished guide goes on every day spent in that place, and each day gets its starting picks.
function installGuide(d, c) {
  const label = d.destination, key = keyOf(label) + (d.event ? "|" + keyOf(d.event) : "");
  const prev = cities[key] || cityFor(d);
  // A new guide never makes a sight vanish: any sight the previous guide had that the new one lacks (by name)
  // is kept, and every pick is carried over to the same sight in the new guide.
  if (prev) carryGuide(prev, c);
  cities[key] = c;
  trip.days.forEach(x => { if (keyOf(x.destination) === keyOf(label) && !x.event === !d.event) { x.cityKey = key; x.pointIdx = 0; delete x.pointPicked; if (prev && x.selected) carryPicks(x, prev, c); if (!x.selected) seedPicks(x, c); } });
  // The starting picks are the app's, marked as such (seedPicks), so the planner fills the day and the picker ticks
  // what it planned. Picks set here without the mark (Nov 23 outside test, Dublin: two sights closed by the evening
  // arrival stayed ticked as if the traveler's, while the plan showed two other sights the planner chose).
  save();
}
// A guide for a place: the AI writer when it's on; when it's off, or when it can't answer (the day's allowance used up,
// a busy server, a job the minimal mode doesn't run), the guide is built from the place's free sources instead, so a
// trip never stops at "Stopped at Miami" while the travel guides and maps can still give a real plan (Bahamas test
// trip, Nov 17: every guide stopped at the first city the evening the allowance ran out).
async function generateCity(d, quiet) {
  if (!aiReady()) return freeAI ? guideNoAI(d, quiet) : false;
  const ok = await generateCityAI(d, quiet);
  if (ok || !freeAI || cityFor(d)) return ok;
  const keepErr = aiError, ok2 = await guideNoAI(d, quiet);
  aiError = ok2 ? "" : keepErr;
  return ok2;
}
async function generateCityAI(d, quiet) {
  const label = d.destination;
  // Show the build on the day plan, which has the progress bar (the tour screen is for walking a finished guide).
  if (!quiet) { if (view === "tour") view = "plan"; busy = { text: "Asking your guide about " + label + "…" }; aiError = ""; render(); toTop(); }
  const isPort = d.type === "port";
  const prompt = `You are an expert local tour guide writing data for a self-guided tour app that replaces paid guided tours.
Destination: ${label}
Date of visit: ${d.date || "not given"}
Kind of day: ${kindOf(d).label}${isPort ? ". The traveler arrives on a cruise ship and must be back aboard the same day; if the port is a gateway to a bigger city (for example Civitavecchia for Rome), put that city's highlights in \"farther\" with honest travel times" : ""}.
${d.event ? "Special event: " + d.event + ". Include its venue as a mustSee site." : ""}
This guide is shared by every Kairoute traveler, so it covers the whole place, balanced: the famous sights first, then museums, history, neighborhoods, views, markets and the most important places of worship (with what makes them sacred). Each traveler's own interests are applied later, when their days are planned, so never let one interest crowd out the famous sights.
Where a place has a real, documented Bible or early Christian connection (for example Paul's journeys through Athens, Corinth, Ephesus, Crete, Malta and Rome, John in Ephesus and Patmos, early churches and catacombs), include the place and tell that connection in its guide with chapter and verse. Never tie any other place to the Bible or the Gospels by theme or likeness.
Keep four kinds of statement clearly apart in every guide: documented history ("was built in 1450"), what scholars think ("historians believe"), religious tradition ("tradition holds that Paul preached here") and legend ("legend says"). Never present tradition, legend or a guess as documented fact, and never invent a date, number, name or price: if unsure, leave it out.

Return ONLY a JSON object, no commentary, with this shape:
{
 "city": string, "country": string,
 "starts": { "cruise": [ {"name","lat","lng","note"} ], "airport": [...], "station": [...], "hotel": [...], "point": [...] },
 "sites": [ {"id","name","lat","lng","minutes","kind","mustSee","category","summary","guide","lookFor","photoTip","picks"} ],
 "farther": [ {"id","name","lat","lng","minutes","kind","category","travel","summary","guide","lookFor","photoTip","picks"} ],
 "restaurants": [ {"name","lat","lng","kind","cuisine","price","why"} ],
 "gettingAround": [ {"mode","tip"} ]
}
Rules:
- "gettingAround": 3-4 practical tips on the best ways to get around (for example metro and which pass to buy, taxis and apps that work there, port shuttles, walking), each with a short "mode" label and a one-sentence "tip".
- "starts": real places. "cruise": the cruise terminal(s) where ships dock or tender (empty array if none). "airport": nearest main airport. "station": main train station(s), empty if none. "hotel": 3 central areas to stay, named like "Hotel near <landmark>". "point": 1-2 central landmarks. Add a short "note" when useful (shuttle bus, tender, distance to center).
- "sites": 14 main sights, plus 5 small quick sights ("quick": true, minutes 10) that people walk past: fountains, statues, façades. 3-5 main sights are mustSee true. About a third are "kind":"local" (places locals love that tour groups skip), the rest "touristy".
- "minutes": realistic visit time. "summary": one sentence. "guide": spoken narration in second person, 110-150 words for main sights and 40-60 for quick ones, with real history, stories and what makes it special. "lookFor": 3 specific details to spot (1 for quick sights). "photoTip": one sentence. "picks": for main sights and day trips (not quick sights), 3 insider extras a professional licensed local guide would share at this stop, each {"k": "spot" | "timing" | "story" | "taste", "t": one or two specific sentences}: where to stand or a hidden detail, when to go or how to beat the line, the anecdote guides tell, or a nearby local food or drink.
- "farther": 3-4 day trips or out-of-area sights. "travel": how to get there and the one-way time. "minutes": time on site.
- "restaurants": 10 real, long-established places spread near the sites, half "local" favorites and half "touristy". "price": $, $$ or $$$ or the local currency symbol. "why": one sentence.
- Every site (main, quick and farther) also has: "hours" (typical opening hours, short), "closed" (closed days like "Closed Mondays", or ""), "tickets" (booking and skip-the-line tip), "crowds" (best time to avoid crowds, mention cruise groups if relevant), "cost" (typical adult entry fee as a number in local currency, 0 if free; for farther sights include round-trip transport), "indoor" (true if mostly indoors), "access" (step-free or not, steep, stairs; one short sentence).
- Add "basics": {"currency","symbol","language","langCode" (BCP-47 like "el" or "it"),"tipping","safety","emergency","plugs","water","phrases":[8 useful phrases for travelers: {"local","say" (simple English pronunciation),"meaning","lang" (BCP-47)}]}.
- Coordinates accurate to 4 decimals. Only real places that exist. No markdown.
- Write all human-readable text (summary, guide, lookFor, tips, basics, phrase meanings) in ${P().lang}. Keep place names and local phrases in their own language.
${P().access !== "none" ? "- The travelers need: " + ACCESS.find(a => a[0] === P().access)[1] + ". Prefer accessible sights and mention access issues honestly." : ""}`;
  try {
    // Progress that always moves: each step has a ceiling, and between real updates the bar creeps
    // toward it, so the traveler sees the build working even while a slow step waits on a server.
    const started = Date.now(); let pct = 0, cap = 8, step = "Choosing the best places";
    const paint = () => { if (!busy) return; const s = Math.round((Date.now() - started) / 1000); busy.text = (quiet ? busy.prefix || "" : "") + "Building the " + label + " guide · " + step + "… " + Math.min(99, Math.round(pct)) + "% · " + Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); updateBusy(); };
    const show = (n, what, top) => { if (what) step = what; if (top) cap = top; pct = Math.max(pct, Math.min(99, n)); paint(); };
    clearInterval(progressTicker);
    progressTicker = setInterval(() => { if (!busy) return clearInterval(progressTicker); if (pct < cap) pct += Math.max(0.05, (cap - pct) * 0.03); paint(); }, 1000);
    show(1);
    let raw = await cachedGuide(d), fresh = !raw;
    if (raw && !guideInLang(raw, P().lang)) { raw = null; fresh = true; }
    // A saved guide no fuller than the built-in one is no upgrade: build a new one instead.
    const builtinNow = cityFor(d) && cityFor(d).builtin ? cityFor(d) : null;
    if (raw && builtinNow && (raw.sites || []).length <= (builtinNow.sites || []).length) { raw = null; fresh = true; }
    if (!raw) raw = sample === freeSample ? await cityInParts(prompt, show, label) : parseJSON((await sample(prompt, { modelTier: "default", purpose: "guide", onText: ({ text }) => show(text.length / 260, "Writing the stories", 90) })).text);
    if (raw) {
      const before = JSON.stringify([raw.verified, raw.grounded, (raw.restaurants || []).length, raw.startsOk, raw.eatsV]);
      show(90, "Finding real restaurants on the map", 99);
      raw = await realPlaces(raw, label);
      // Safeguard: never show a city whose places couldn't be confirmed.
      if (!raw.grounded) throw new Error("check unavailable");
      if (fresh || !raw.gv) raw.gv = GUIDE_V;
      if (JSON.stringify([raw.verified, raw.grounded, (raw.restaurants || []).length, raw.startsOk, raw.eatsV]) !== before) fresh = true;
    }
    const c = recheckSaved(cleanCity(raw, label)); // R-30
    if (!c) throw new Error("check unavailable");
    if (raw.area) c.area = String(raw.area);
    if (!c.sites.length) throw new Error("empty");
    if (!guideInLang(c, P().lang)) throw new Error("The guide came back in the wrong language. Try again.");
    // Never swap a built-in guide for a thinner one (and don't save it for others): keep what the traveler has.
    if (builtinNow && c.sites.length <= (builtinNow.sites || []).length) throw new Error("not fuller");
    if (fresh) keepGuide(d, raw);
    installGuide(d, c);
    stopTicker();
    if (!quiet) { busy = null; view = "plan"; render(); toTop(); }
    return true;
  } catch (e) {
    stopTicker();
    try { console.warn("Guide build failed for " + label + ":", e && (e.stack || e.message || e)); } catch (x) {}
    if (!quiet) { busy = null; aiError = /allowance/i.test((e && e.message) || "") ? e.message : /check unavailable/.test((e && e.message) || "") ? "The map service that checks every place didn't answer, so I didn't build the guide (I never show places I can't confirm). Try again in a minute." : aiErrorText(e, "The guide for " + label); render(); }
    return false;
  }
}
// Grounding: looks up each named place on Wikipedia and the map. A place counts as real when its name
// matches a Wikipedia article or a map entry near the city. Returns null if the lookup service didn't answer.
const SMALL_WORDS = new Set("the of and a an de la el le du del di da des los las st saint san santa archaeological site".split(" "));
function nameMatch(want, got) {
  const w = keyOf(String(want).replace(/\(.*?\)/g, " ")).split(" ").filter(t => t.length > 1 && !SMALL_WORDS.has(t)), g = new Set(keyOf(got).split(" "));
  if (!w.length) return false;
  // Same word, the same stem (Venetian/Venice), or one letter apart in the local spelling (Luka/Luke).
  const oneOff = (a, b) => a.length === b.length && a.length >= 4 && a.slice(0, 2) === b.slice(0, 2) && [...a].filter((c, i) => c !== b[i]).length === 1;
  return w.filter(t => g.has(t) || [...g].some(x => (x.length > 4 && t.length > 4 && (x.startsWith(t.slice(0, 5)) || t.startsWith(x.slice(0, 5)))) || oneOff(t, x))).length / w.length >= 0.75;
}
async function groundNames(names, label, farSet) {
  if (!freeAI || !names.length) return null;
  const lookOne = async list => { try { const r = await fetch(freeAI.url + "/ground", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ city: label, names: list, far: list.filter(n => farSet && farSet.has(n)) }) }); if (r.ok) { const j = await r.json(); if (Array.isArray(j.results)) { if (j.center && KEngine.fin(j.center.lat) && KEngine.fin(j.center.lng)) cityMid = j.center; return j.results; } } } catch (e) {} return null; };
  // In batches of 8 names: one long request can pass the 100-second limit of the network in front of the helper
  // (it then answers 502 and the whole check fails). A batch that fails is tried once more; names still
  // unanswered count as unanswered rather than failing the whole check.
  const look = async list => {
    const out = []; let any = false;
    for (let i = 0; i < list.length; i += 8) {
      const part = list.slice(i, i + 8);
      let r = await lookOne(part); if (!r) { await new Promise(ok => setTimeout(ok, 2500)); r = await lookOne(part); }
      if (r) any = true; part.forEach((n, k) => out.push(r ? r[k] : null));
    }
    return any ? out : null;
  };
  let cityMid = null;
  let res = await look(names);
  if (!res) { await new Promise(ok => setTimeout(ok, 2500)); res = await look(names); }
  if (!res) return null;
  // A busy map or encyclopedia server can miss a few names: ask again for just those (answers are cached).
  for (let round = 0; round < 2; round++) {
    const miss = names.map((n, i) => (res[i] && res[i].answered ? -1 : i)).filter(i => i >= 0);
    if (!miss.length) break;
    await new Promise(ok => setTimeout(ok, 2000 + round * 2000));
    const again = await look(miss.map(i => names[i]));
    if (again) miss.forEach((i, k) => { if (again[k] && again[k].answered) res[i] = again[k]; });
  }
  const answered = res.filter(x => x && x.answered).length;
  if (answered < names.length * 0.8) return null; // the lookup was patchy: don't judge places on it
  // The city's middle: the median of the best matches.
  const firsts = res.map((x, i) => x && ((x.map || []).find(m => nameMatch(names[i], m.name)) || (x.wiki || []).find(w => w.lat && nameMatch(names[i], w.title)))).filter(Boolean);
  const la = firsts.map(p => p.lat).sort((a, b) => a - b), ln = firsts.map(p => p.lng).sort((a, b) => a - b);
  const median = la.length ? { lat: la[la.length >> 1], lng: ln[ln.length >> 1] } : null;
  // Measure "in this city" from the city's real centre when the map gave one.
  const center = cityMid || median;
  const out = new Map();
  names.forEach((n, i) => {
    const x = res[i] || {}, lim = farSet && farSet.has(n) ? 250 : 40, inArea = p => p && KEngine.fin(p.lat) && (!center || hav(p, center) <= lim);
    const wiki = (x.wiki || []).find(w => nameMatch(n, w.title) && (w.lat == null || inArea(w)));
    const map = (x.map || []).find(m => nameMatch(n, m.name) && inArea(m));
    let pos = map || (wiki && wiki.lat != null ? wiki : null);
    // A local-language name ("Iglesia de San Jerónimo el Real") often comes back from both sources under its
    // English name ("Church of Saint Jerome the Royal"). When the encyclopedia's top answer and a map entry
    // agree on that name and sit within 1 km of each other inside the city, both sources found the same real place.
    let agreed = null;
    if (!(wiki || map)) {
      const w0 = (x.wiki || [])[0], m0 = w0 && w0.lat != null && (x.map || []).find(m => inArea(m) && nameMatch(w0.title, m.name) && hav(m, w0) <= 1);
      if (m0) { agreed = { wiki: w0, map: m0 }; pos = m0; }
    }
    if (agreed) { out.set(n, { answered: !!x.answered, osm: agreed.map.osm ? String(agreed.map.osm).replace(/^node/i, "N").replace(/^way/i, "W").replace(/^relation/i, "R").replace(/^([nwr])/, c => c.toUpperCase()) : "", real: true, facts: agreed.wiki.extract.replace(/\s+/g, " ").trim(), title: agreed.wiki.title, lat: +(+pos.lat).toFixed(5), lng: +(+pos.lng).toFixed(5) }); return; }
    if (!(wiki || map)) out.miss = (out.miss || []).concat(n + " [wiki: " + ((x.wiki || [])[0] || {}).title + " | map: " + ((x.map || [])[0] || {}).name + "]");
    out.set(n, { answered: !!x.answered, osm: map && map.osm ? String(map.osm).replace(/^node/i, "N").replace(/^way/i, "W").replace(/^relation/i, "R").replace(/^([nwr])/, c => c.toUpperCase()) : "", real: !!(wiki || map), facts: wiki ? wiki.extract.replace(/\s+/g, " ").trim() : "", title: wiki ? wiki.title : "", lat: pos ? +(+pos.lat).toFixed(5) : null, lng: pos ? +(+pos.lng).toFixed(5) : null });
  });
  if (out.miss) console.info("Kairoute left out places it couldn't confirm in " + label + ": " + out.miss.join("; "));
  return out;
}
// Wikivoyage, the travel guide written by travelers: listings with tips, hours and prices.
const voyageCache = {};
async function voyageFor(label) {
  if (!freeAI || !label) return null;
  if (voyageCache[label]) return voyageCache[label];
  try { const r = await fetch(freeAI.url + "/voyage?city=" + encodeURIComponent(label)); if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.listings)) return (voyageCache[label] = j); } } catch (e) {}
  return null;
}
const voyageListing = (vg, name, types) => vg && vg.listings.find(l => (!types || types.includes(l.type)) && (nameMatch(name, l.name) || nameMatch(l.name, name)));
// Opening hours, fees, wheelchair access and websites from OpenStreetMap, by map id.
async function osmDetails(ids) {
  ids = [...new Set(ids.filter(Boolean))].slice(0, 50); if (!freeAI || !ids.length) return {};
  try { const r = await fetch(freeAI.url + "/osm", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids }) }); if (r.ok) return (await r.json()).places || {}; } catch (e) {}
  return {};
}
function addRealDetails(x, g, vg, osm) {
  const l = voyageListing(vg, x.name, ["see", "do", "listing", "buy"]), o = g && g.osm ? osm[g.osm] : null;
  if (l && l.content) x.travelerTip = l.content;
  if (o && o.hours) x.hours = o.hours.replace(/;\s*/g, "; "); else if (l && l.hours) x.hours = l.hours;
  if (l && l.price) x.priceNote = l.price;
  if (o && o.wheelchair) x.access = o.wheelchair === "yes" ? "Wheelchair accessible (map data)." : o.wheelchair === "limited" ? "Limited wheelchair access (map data)." : o.wheelchair === "no" ? "Not wheelchair accessible (map data)." : x.access;
  const web = (o && o.web) || (l && l.url); if (web && /^https?:\/\//.test(web)) x.web = web;
  x.sources = (g && g.voyage ? [] : ["map"]).concat(g && g.facts ? ["Wikipedia"] : [], l ? ["Wikivoyage"] : [], o && (o.hours || o.wheelchair) ? ["OpenStreetMap"] : []);
}
// The free AI writes more slowly, so a city guide is built in two steps: first a short list of which
// places to cover, then small pieces written at the same time, each for a fixed set of named places.
// That keeps every piece short (no duplicates, no runaway lists), and any piece that comes back short
// or broken is asked for again, up to 3 tries.
// How famous a sight must be to count as a must-see, from outside evidence: among the city's visitable places
// (a travel guide or heritage register lists them), the 6 best known, if at least 60% as known as the top one.
// The must-sees: the best known few (up to 8). Where the very top is known the world over (100+ languages: Hagia Sophia,
// the Eiffel Tower), the others are measured against 40% of it, not 60%: one giant must not hide the Blue Mosque, Topkapi
// or the Arc de Triomphe (Nov 22 audit: Istanbul had one must-see, Jerusalem none of the Western Wall or the Holy Sepulchre).
function famousMustBar(top) { const sl = top.map(x => x.sl || 0).sort((a, b) => b - a); return sl.length ? Math.max(sl[Math.min(7, sl.length - 1)], (sl[0] >= 100 ? 0.4 : 0.6) * sl[0]) : Infinity; }
let cityArea = null;
const famousCache = {};
// A city's fame list and sources are kept on the device too (built-in cities aren't saved with the trip), so the
// planner ranks sights the same way with no internet and a day's plan comes out the same offline.
async function srcKept(key, label, ok) { if (!label) return null; const j = await kv.get(key + keyOf(label)); return ok(j) ? j : null; }
async function famousFor(label) {
  if (!label) return null; if (famousCache[label]) return famousCache[label];
  await helperKnown();
  if (freeAI && navigator.onLine !== false) try { const r = await fetch(freeAI.url + "/famous?city=" + encodeURIComponent(label)); if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.main)) { kv.set("fam:" + keyOf(label), j); return (famousCache[label] = j); } } } catch (e) {}
  const kept = await srcKept("fam:", label, j => j && Array.isArray(j.main));
  return kept ? (famousCache[label] = kept) : null;
}
// Step one of every guide and plan: the city's sources (worker /sources), gathered from several independent
// places, global and local (Wikidata, Wikipedia in the local language, English and local Wikivoyage,
// OpenStreetMap, heritage registers and UNESCO), and cross-checked. They drive the plan, not just the guide:
// a sight many sources name, a famous one or a World Heritage site is kept longest when a day runs short and
// preferred when there is time to add one; restaurants the guidebooks name get a preference.
const sourcesCache = {};
// Places whose travel guides and maps could not be reached at all (no signal, or the helper was down), as against
// places that were reached and are not known. A traveler is never told to check the spelling of a place the app
// simply could not ask about (first-time traveler walk, Nov 22).
// One rule for every "couldn't do it" message (R-18, outside test round 8a): the connection is blamed only when the phone
// says it is offline; online, a failure is said as what it is (the service didn't answer), never "when you're online".
const netWhy = (what, act) => typeof navigator !== "undefined" && navigator.onLine === false ? `${what} needs the internet. Try again when you're online.` : `${act} didn't go through just now. Try again in a few minutes.`;
const srcUnreached = {}, srcMissing = {}, srcSlow = {};   // srcSlow: the helper answered too slowly while online (R-18: never blame the connection then)   // srcMissing: asked, and the guides and maps list nothing for it
// The words of the Trip page's own button, so the message names a button the traveler can see.
const buildAgain = n => `Tap Build the guide${n === 1 ? "" : "s"} on the Trip page`;
function notFoundMsg(labels, again) {
  const off = labels.filter(l => srcUnreached[keyOf(l)]), miss = labels.filter(l => !srcUnreached[keyOf(l)]), out = [];
  const act = String(again).replace(/\s+again$/i, ""); // "Try again" and "Tap Build the guide" alike take " again in a few minutes" once (E221: "Try again again")
  miss.forEach(l => { srcMissing[keyOf(l)] = true; });
  const offline = typeof navigator !== "undefined" && navigator.onLine === false, slow = off.filter(l => !offline && srcSlow[keyOf(l)]), down = off.filter(l => !slow.includes(l));
  // What is true is said (R-18, outside test round 8a): online, with the helper only slow, the words never blame the connection.
  if (slow.length) out.push(`The travel guides and maps for ${slow.join(" and ")} are taking longer than usual to gather. Your trip is saved. ${act} again in a minute or two.`);
  if (down.length) out.push(`I couldn't reach the travel guides and maps for ${down.join(" and ")}${offline ? " because there's no internet right now" : ""}. Your trip is saved. ${offline ? again + " when you're online" : act + " again in a few minutes"}.`);
  if (miss.length) out.push(`I couldn't find ${miss.join(" and ")} in the travel guides and maps. Check the spelling (for example "Kotor, Montenegro"), then ${again.replace(/^./, c => c.toLowerCase())}.`);
  return out.join(" ");
}
async function sourcesFor(label) {
  if (!label) return null; if (sourcesCache[label]) return sourcesCache[label];
  await helperKnown();
  srcUnreached[keyOf(label)] = true;
  // The helper gathers a city it hasn't seen in stages and keeps each one (R-29): when it is stopped part way, or the
  // app's own 60 s limit (R-31) ends the wait, asking again picks up where it stopped. A cold city takes up to about
  // 220 s (Rome, Nov 24), so up to four asks (outside test round 8a: 36 of 65 trips got no guide at 60 s).
  for (let tries = 0; tries < 4 && freeAI && navigator.onLine !== false; tries++) { let again = true;
    try { const r = await fetch(freeAI.url + "/sources?city=" + encodeURIComponent(label)); again = r.status >= 500; if ([504, 522, 524].includes(r.status)) srcSlow[keyOf(label)] = true; if (r.status < 500 && r.status !== 429) delete srcUnreached[keyOf(label)]; if (r.ok) { const j = await r.json(); if (j && Array.isArray(j.stops)) { kv.set("src:" + keyOf(label), j); return (sourcesCache[label] = j); } } } catch (e) { if (e && /Timeout|Abort/.test(e.name || "")) srcSlow[keyOf(label)] = true; }   // slow (the wait ran out), not down
    if (!again) break; }
  const kept = await srcKept("src:", label, j => j && Array.isArray(j.stops));
  return kept ? (sourcesCache[label] = kept) : null;
}
const srcStop = (src, name, ll) => src && (src.stops || []).find(x => nameMatch(name, x.name) || nameMatch(x.name, name) || (x.local && (nameMatch(name, x.local) || nameMatch(x.local, name))) ||
  (ll && x.lat != null && KEngine.fin(numV(ll.lat)) && Math.abs(x.lat - numV(ll.lat)) < 0.0015 && Math.abs(x.lng - numV(ll.lng)) < 0.002 && nameMatch(x.name.split(" ").slice(0, 2).join(" "), name)));
const fameAsked = {};
function fameMark(city, src) {
  // Fills first, then the sources' sights: the same order online and offline, so the list comes out the same.
  restoreFills(city, fillsMem[keyOf(city.city)]);
  for (const s of [...(city.sites || []), ...(city.farther || [])]) {
    splitLocalName(s);   // a guide saved before the rule
    const nm0 = s.srcName || s.name;   // the name the guide gave it, before it was put into English
    const hit = srcStop(src, nm0, s) || ((src.far || []).find(x => nameMatch(s.name, x.name) || nameMatch(x.name, s.name)) && Object.assign({ src: ["Wikidata (Wikipedia in many languages)"] }, (src.far || []).find(x => nameMatch(s.name, x.name) || nameMatch(x.name, s.name))));
    if (hit) { s.fame = hit.sl || 0; s.unesco = !!hit.unesco; s.heritage = !!hit.heritage; s.src = hit.src || []; if (hit.web && !s.web) s.web = hit.web; 
      // The sources' id and local name say "this is the same place" to the duplicates check, so they are only taken
      // from a hit that is surely this sight: the names match both ways, or the source's spot is right here. A loose
      // hit (the Corinth Canal matched to Ancient Corinth's entry, Santa Maria della Vittoria to the Vittoriano) once
      // made two places one, and the Corinth Canal vanished from the guide (Nov 14).
      // "Sure" is the duplicates check's own test on the names and spots alone (no ids): "Natural History Museum of
      // Crete" is not the "Historical Museum of Crete", and a museum 200 m away is another museum.
      const bare = x => ({ name: x.name || "", lat: x.lat, lng: x.lng, category: x.category || x.kind || "" });
      const sure = placeRel(Object.assign(bare(s), { name: nm0 }), bare(hit)) === "same";
      if (sure) { if (hit.local) s.local = hit.local; if (hit.wd) s.wd = hit.wd; } else { delete s.wd; if (s.srcName) s.local = s.srcName; else delete s.local; }
    }
    // A lesser sight the guide named in the local language ("Chiesa di Montevergine", "Fontana Senatoria") is shown in
    // English, its local name beneath. Famous ones (by the sources) keep the name English speakers know.
    if (!s.srcName && (s.fame || 0) < EN_FAME) { const en = enNameOf(s.name, s.category, s.local); if (en) { s.srcName = s.name; s.local = s.local || s.name; s.name = en; } }
    // A name the rules can't put into English ("Museo Nazionale della Magna Grecia": "Magna Grecia" is no common word)
    // takes the encyclopedia's own English name for the same place, when the sources surely matched it.
    if (!s.srcName && hit && s.wd && hit.wd === s.wd && EN_FOREIGN.test(s.name) && hit.name && !EN_FOREIGN.test(hit.name) && keyOf(hit.name) !== keyOf(s.name)) { s.srcName = s.name; s.local = s.local || s.name; s.name = hit.name; }
  }
  famousRepair(city, src);
  sourceSights(city, src);
  leadLate(city);
  // Every way a sight gets in (the written guide, famous sights written in, places added from the sources) ends in one
  // check, so one place under two names (Prado Museum / Museo del Prado) is offered once.
  dedupeSites(city);
  for (const s of [...(city.sites || []), ...(city.farther || [])]) s.kind = sightKind(s, city);
  for (const r of city.restaurants || []) {
    const e = (src.eats || []).find(x => (nameMatch(r.name, x.name) || nameMatch(x.name, r.name)) && (x.lat == null || hav(x, r) < 0.4));
    if (e) { r.recommended = true; r.recSrc = e.src; r.bothGuides = e.src.length > 1; }
  }
}
// A saved guide is checked against its sources every time they load, so a guide written before a fix (or by a
// writer that slipped) is repaired for every city: a top famous sight hidden as a quick stop becomes a main sight,
// the best known few are must-sees, and any the guide left out entirely are written in (their place comes from
// the sources, never the AI).
// A sports ground's fame is its club's and its matches': never a must-see by fame alone, whatever a travel guide lists it
// for, unless it is an ancient one (Dec 27 2026, E172: a football stadium 38 min out by taxi opened a Hamburg day as a
// must-see; the stadiums of Rome, Madrid and Barcelona, written about in 73 to 89 languages, rank among the twelve best
// known places of their cities' sources).
const srcSportOnly = x => srcHas2(x, /^(stadium|arena|sports-venue)$/) && !srcHas2(x, /^(archaeological|ancient-city|amphitheatre)$/);
function famousTop(city, src) {
  const vis = x => x.lat != null && ((x.src || []).some(t => /Wikivoyage|heritage|UNESCO/.test(t)) || srcFamed(x)) && !srcNotSpot(x) && !srcSportOnly(x);
  const pts = (city.sites || []).filter(x => KEngine.fin(x.lat)), la = pts.map(x => x.lat).sort((a, b) => a - b), ln = pts.map(x => x.lng).sort((a, b) => a - b);
  const mid = pts.length ? { lat: la[pts.length >> 1], lng: ln[pts.length >> 1] } : null;
  return (src.stops || []).filter(x => vis(x) && (!mid || hav(x, mid) <= 8)).sort((a, b) => (b.sl || 0) - (a.sl || 0)).slice(0, 12);
}
// (the best known few a guide's must-sees are drawn from, read by tools/beta2/sight-rules-check.cjs and sources-verdict-check.cjs)
if (typeof window !== "undefined") window.__kairouteFamousTop = (city, src) => famousTop(city, src).map(x => x.name);
// A local name in another script (Greek, Arabic, Japanese...) has no letters left after keyOf(), and an empty name
// "matches" anything, so local names only count when they still have letters to compare.
const hasKey = n => !!n && keyOf(n).length >= 3;
const sameSight = (x0, s0) => { const x = ownNamed(x0), s = ownNamed(s0); return nameMatch(x.name, s.name) || nameMatch(s.name, x.name) || !!(hasKey(x.local) && (nameMatch(x.local, s.name) || (hasKey(s.local) && keyOf(s.local) === keyOf(x.local)))) || !!(x.wd && s.wd && x.wd === s.wd); };
function famousGaps(city, src) {
  const top = famousTop(city, src), bar = famousMustBar(top), all = allSites(city);
  // A famous place that is part of a bigger visit on the list is not missing: it is seen there (R-16, the Erechtheion).
  const inside = x => all.some(s => (s.merged || []).some(m => m && sameSight(x, m))) || !!(x.wd && KEngine.fin(x.lat) && srcWholeOf(Object.assign({}, x), src, all));
  return { top, bar, missing: top.filter(x => !all.some(s => sameSight(x, s)) && !inside(x)), hidden: (city.sites || []).filter(s => s.quick && top.some(x => sameSight(x, s))) };
}
const famousFilling = {};
function famousRepair(city, src) {
  const g = famousGaps(city, src);
  g.hidden.forEach(s => { s.quick = false; if (s.minutes < 20) s.minutes = 30; });
  for (const s of city.sites || []) { const x = g.top.find(y => sameSight(y, s)); if (x && (x.sl || 0) >= g.bar && !s.mustSee) { s.mustSee = true; tickOnOneDay(city, s); } }
  // A must-see the sources gave earlier that the evidence no longer puts in the top few (a non-place that had topped the
  // list, gone now) is an ordinary sight again. A written guide's own must-sees stay.
  for (const s of city.sites || []) if (s.mustSee && (s.srcOnly || s.famousFix)) { const x = g.top.find(y => sameSight(y, s)); if (!x || (x.sl || 0) < g.bar) s.mustSee = false; }
  city.famousMissing = g.missing.map(x => x.name);
  if (g.missing.length && !famousFilling[keyOf(city.city)] && aiReady()) fillFamous(city, g.missing.slice(0, 4), g.bar);
  else fillFarther(city, src);
}
// A port's top day trip (Pompeii from Naples) is only known to be top once the sources say how famous it is, and they
// often arrive after the day's starting picks were made. A day whose picks are still all the app's own (the traveler
// hasn't ticked, unticked or hearted anything, and named no places) gets the day trip at the front once it is known,
// the same as if the sources had been there from the start; the trim then keeps it.
function leadLate(city) {
  if (typeof trip === "undefined" || !trip || !trip.days) return;
  // Once the traveler has changed any day in this city (ticked, unticked, swapped, hearted), the app no longer hands
  // out a day trip on its own: one they swapped off a day would come back on another, and only on a page opened after
  // the sources arrived, so two screens of the same trip showed different days (Nov 18 gate, Ancient Corinth).
  if (trip.days.some(o => cityFor(o) === city && (o.ready || o.ownList || (o.mine || []).length))) return;
  for (const o of trip.days) {
    if (!Array.isArray(o.selected) || !o.selected.length || cityFor(o) !== city || (o.type !== "port" && o.type !== "land")) continue;
    if (o.ready || o.ownList || (o.mine || []).length || (o.wants || []).length || noShore(o) || !appSeeded(o)) continue;
    let ds = null; try { ds = defaultSelection(city, trip.style, o); } catch (e) { continue; }
    if (!ds || !ds.lead || o.selected.includes(ds.lead)) continue;
    // A day that already has a day trip keeps it (Pompeii stays when Vesuvius is written in later).
    const farIds = new Set((city.farther || []).map(x => x.id)); if (o.selected.some(id => farIds.has(id))) continue;
    o.selected = [ds.lead, ...o.selected]; try { fitTrim(o, [ds.lead]); } catch (e) {} o.selected = [...o.selected]; o.seedSig = seedSigOf(o);
  }
}
// A must-see found late is ticked on one day in that city (the day whose picks are nearest), unless the traveler
// already has it or has cleared every day there; the planner then fits it like any pick.
function tickOnOneDay(city, s) {
  if (typeof trip === "undefined" || !trip || !trip.days) return;
  const days = trip.days.filter(d => cityFor(d) === city);
  if (!days.length || days.some(d => (d.selected || []).includes(s.id))) return;
  const live = days.filter(d => Array.isArray(d.selected) && d.selected.length); if (!live.length) return;
  const near = d => { const ps = d.selected.map(id => allSites(city).find(x => x.id === id)).filter(x => x && KEngine.fin(x.lat)); return ps.length ? Math.min(...ps.map(x => hav(x, s))) : 99; };
  for (const d of live.sort((a, b) => near(a) - near(b))) if (addPick(d, s.id, false)) return; // only where it fits
}
// Famous places written in are kept on the device for every city, built-in ones included (a built-in guide isn't
// saved with the trip and is rebuilt from the app on every start). Without this, reopening the app with no
// internet lost them, so a day ticked with one (the Prado, the Acropolis) planned differently offline, and every
// online start paid to write them again. They come back, with the same id the day's picks use, before the
// sources are checked, so the check finds them present.
const FILL_KEY = "fill:";
// The kept fills are also held in memory, so every copy of a city's guide gets them back (a built-in guide and the
// fuller one that replaces it), whatever order the guide, its sources and the fills arrive in.
const fillsMem = {};
function keepFills(city) { try { const l = [...(city.sites || []), ...(city.farther || [])].filter(s => s.famousFix); fillsMem[keyOf(city.city)] = l.map(x => Object.assign({}, x)); kv.set(FILL_KEY + keyOf(city.city), l); } catch (e) {} }
// The kept fills come back as soon as a city is first used, from the device, not only once its sources have answered
// (that waits for the helper's address and the internet). A saved pick can name a fill (the Acropolis, written in
// online), so a page opened fresh, or with no internet, planned that day without it until the sources came (Nov 17
// demo gate: day 1 Athens showed 1 stop of 2 on a second screen).
var fillPending = 0; // var: read by cityFor, which can run before this part of the file has (then it waits for the next call)
function fillsEarly(c) {
  try { fillsMem; } catch (e) { return; }
  const asked = fillsEarly.asked || (fillsEarly.asked = new WeakSet());
  if (asked.has(c) || !c.city) return; asked.add(c); const k = keyOf(c.city);
  if (fillsMem[k]) { restoreFills(c, fillsMem[k]); return; }
  fillPending++;
  kv.get(FILL_KEY + k).then(fl => {
    if (Array.isArray(fl) && !fillsMem[k]) fillsMem[k] = fl;
    let n = 0; for (const x of new Set(Object.values(cities))) if (x && x.city && keyOf(x.city) === k) n += restoreFills(x, fillsMem[k]);
    if (n) dataRender();
  }).catch(() => {}).finally(() => { fillPending--; });
}
function restoreFills(city, list) {
  if (!Array.isArray(list)) return 0; let n = 0;
  // A fill already seen inside a bigger visit (R-16) stays there: never back as a sight of its own.
  const folded = st => allSites(city).some(s => (s.alias || []).includes(st.id) || (s.merged || []).some(m => m && (m.id === st.id || sameSight(st, m))));
  for (const st of list) if (st && st.name && st.id && !farUntimed(st) && !allSites(city).some(s => s.id === st.id || sameSight(st, s)) && !folded(st)) { (st.far ? (city.farther = city.farther || []) : city.sites).push(recheckSight(Object.assign({}, st), city)); n++; }
  return n;
}
// Famous day trips the guide left out (Naples without Vesuvius or Amalfi, Messina without Etna): the writer lists only
// a few, so the sources' best-known places within a day's reach that the guide lacks are offered to the writer, who
// keeps the ones a visitor would really go to (not suburbs, regions or businesses). Places and positions come from
// the sources, never the AI. Once per guide (FARFILL_V), up to 4.
// V2 (Nov 14): each one carries how you get there and how long ("travel"), which the planner times the trip by.
// Version 1 entries had none, so an island across the sea (Naxos from Santorini) was timed as a drive: they are
// taken out and written again.
const FARFILL_V = 2, farFilling = {};
function farUntimed(s) { return !!(s && s.far && s.famousFix && !(typeof s.travel === "string" && s.travel.trim())); }
function farGaps(city, src) {
  const all = allSites(city), inGuide = y => all.some(s => sameSight(y, s) || (s.merged || []).some(m => sameSight(y, m)) || (s.lookFor || []).some(n => typeof n === "string" && nameMatch(n, y.name) && nameMatch(y.name, n)));
  return (src.far || []).filter(y => y && y.name && KEngine.fin(y.lat) && y.km >= 8 && y.km <= 100 && (y.sl || 0) >= 25 && !farNotPlace(y) && !inGuide(y)).sort((a, b) => (b.sl || 0) - (a.sl || 0)).slice(0, 10);
}
async function fillFarther(city, src) {
  const k = keyOf(city.city);
  // With no AI, the classic day trips rule (R-37) runs for every guide, one an AI once filled included.
  if (!aiReady() && city.farFillV === FARFILL_V) { if (freeAI) farNoAI(city, src); return; }
  if (farFilling[k] || city.farFillV === FARFILL_V) return;
  if ((city.farther || []).some(farUntimed)) { city.farther = city.farther.filter(x => !farUntimed(x)); keepFills(city); }
  if (!aiReady()) { if (freeAI) farNoAI(city, src); return; }
  const cands = farGaps(city, src); if (!cands.length) { city.farFillV = FARFILL_V; return; }
  farFilling[k] = true;
  const prompt = `You are an expert tour guide writing data for a self-guided tour app in ${city.city}${city.country ? ", " + city.country : ""}. These real places are within a day trip of ${city.city} and the guide doesn't have them yet. Keep ONLY the ones a visitor staying in ${city.city} or arriving on a cruise ship would genuinely go to as a day trip (a famous site, a scenic town, an island a short ferry ride away, a natural wonder). Leave out places more than about 90 minutes away one way by the usual way there, and islands with only a few long ferry sailings. Leave out suburbs and ordinary towns, regions and provinces, island groups, companies and anything else that isn't a place to visit. Keep each name exactly as given.
${cands.map((x, i) => `${i + 1}. ${x.name} (${Math.round(x.km)} km away)`).join("\n")}
Return ONLY JSON: {"places":[{"n":number,"minutes","travel","category","summary","guide","lookFor","photoTip","picks","hours","closed","tickets","crowds","cost","indoor","access"}]} with at most 4 places, the best first; an empty list if none qualify.
- "travel": how a visitor gets there from ${city.city} and how long one way, giving the slowest usual time in minutes (e.g. "Train from Termini, 60-75 min" or "Fast ferry, 50-80 min; few sailings"). Required: a place without it is not added.
- "minutes": time to spend there (not counting the trip). "guide": spoken narration in second person, 110-150 words, with real history and stories. "lookFor": 3 specific details. "picks": 3 insider extras, each {"k": "spot"|"timing"|"story"|"taste", "t": one or two sentences}. "cost": typical adult ticket in local currency as a number (0 if free).
- Write human-readable text in ${P().lang}.${faithNote()}`;
  try {
    const r = await sample(prompt, { modelTier: "default" }); const j = parseJSON(r.text || ""); if (!j || !Array.isArray(j.places)) { farFilling[k] = false; return; }
    let added = 0; city.farther = city.farther || [];
    for (const x of j.places.slice(0, 4)) {
      const m = cands[(+x.n || 0) - 1]; if (!m || allSites(city).some(s => sameSight(m, s)) || !(typeof x.travel === "string" && x.travel.trim())) continue;
      const st = normSite(Object.assign({}, x, { id: keyOf(m.name).replace(/ /g, "-") + "-far", name: m.name, lat: m.lat, lng: m.lng, kind: "touristy", far: true }), 0);
      Object.assign(st, { far: true, fame: m.sl || 0, unesco: !!m.unesco, heritage: !!m.heritage, src: ["Wikidata (Wikipedia in many languages)"], wd: m.wd, famousFix: true });
      city.farther.push(st); added++;
    }
    city.farFillV = FARFILL_V;
    if (added) { keepFills(city); console.info("Kairoute added famous day trips the guide had left out in " + city.city); try { leadLate(city); } catch (e) {} save(); if (["plan", "sites", "guide"].includes(view)) { redrawStill(); } }
  } catch (e) {} finally { farFilling[k] = false; }
}
if (typeof window !== "undefined") window.__kairouteFarGaps = (city, src) => farGaps(city, src).map(x => x.name);
async function fillFamous(city, missing, bar) {
  const k = keyOf(city.city); famousFilling[k] = true;
  const prompt = `You are an expert tour guide writing data for a self-guided tour app in ${city.city}${city.country ? ", " + city.country : ""}. Write these real places, which the guide is missing. Keep each name exactly as given. If a name is a whole district or neighbourhood rather than one place to visit, leave it out.
${missing.map((x, i) => `${i + 1}. ${x.name}${x.local ? " (" + x.local + ")" : ""}`).join("\n")}
Return ONLY JSON: {"places":[{"n":number,"minutes","category","summary","guide","lookFor","photoTip","picks","hours","closed","tickets","crowds","cost","indoor","access"}]}
- "guide": spoken narration in second person, 110-150 words, with real history and stories. "lookFor": 3 specific details. "picks": 3 insider extras, each {"k": "spot"|"timing"|"story"|"taste", "t": one or two sentences}. "cost": typical adult ticket in local currency as a number (0 if free).
- Write human-readable text in ${P().lang}.${faithNote()}`;
  try {
    const r = await sample(prompt, { modelTier: "default" }); const j = parseJSON(r.text || "");
    let added = 0;
    for (const x of (j && j.places) || []) {
      const m = missing[(+x.n || 0) - 1]; if (!m || allSites(city).some(s => sameSight(m, s))) continue;
      const st = normSite(Object.assign({}, x, { id: keyOf(m.name).replace(/ /g, "-"), name: m.name, lat: m.lat, lng: m.lng, kind: "touristy", mustSee: (m.sl || 0) >= bar }), 0);
      Object.assign(st, { fame: m.sl || 0, unesco: !!m.unesco, heritage: !!m.heritage, src: m.src || [], local: m.local, wd: m.wd, famousFix: true });
      city.sites.push(st); added++; if (st.mustSee) tickOnOneDay(city, st);
    }
    if (added) keepFills(city);
    if (added) { city.famousMissing = (city.famousMissing || []).filter(n => !city.sites.some(s => s.name === n)); console.info("Kairoute wrote in famous places the guide had left out in " + city.city); save(); if (["plan", "sites", "guide"].includes(view)) { redrawStill(); } }
  } catch (e) { famousFilling[k] = false; }
}
// ---------- Big stops, part by part ----------
// A square, old town, castle, palace or ancient site holds several attractions. Talking about all of them at
// once leaves the traveler listening to things they aren't standing in front of, so such a stop is split into a
// short walk of parts: what's there is listed on the stop (each part can be unticked), and the voice tour plays
// one part at a time with a one-line "walk to…" cue between them. The parts come only from real places the
// sources name right there (with their real positions); the AI only orders them and writes the short stories.
// Timed shows (a clock's hourly show, a changing of the guard) are noted so the visit can be timed to them.
const AREA_CAT = /square|plaza|piazza|platz|old town|historic|quarter|district|complex|castle|palace|citadel|fortress|kremlin|acropolis|archaeolog|ancient|forum|monaster|abbey|park|garden|campus|cemetery|harbou?r|waterfront|village|island|hill/i;
function partCands(s, city) {
  const src = fameAsked[keyOf(city.city)];
  if (!src || src === true || !KEngine.fin(s.lat) || s.far || s.quick) return [];
  // How far its parts can be: a castle, palace, ancient site or park covers ground; a square or old street less.
  const t = s.category + " " + s.name, r = /castle|palace|citadel|fortress|kremlin|acropolis|archaeolog|ancient|forum|monaster|abbey|park|garden|campus|cemetery|island|hill|complex/i.test(t) ? 0.45 : /square|plaza|piazza|platz|market/i.test(t) ? 0.2 : /old town|historic|quarter|district|village/i.test(t) ? 0.35 : AREA_CAT.test(t) ? 0.2 : 0.12;
  const mains = (city.sites || []).filter(x => !x.quick && x !== s), self = x => sameSight(x, s);
  const out = [], theirs = x => otherStop(x, s, mains);
  for (const x of src.stops || []) {
    if (x.lat == null || !(x.src || []).some(t => /Wikivoyage|heritage|UNESCO/.test(t)) || self(x) || mains.some(m => sameSight(x, m)) || hav(x, s) > r || theirs(x)) continue;
    if (out.some(o => sameSight(x, o))) continue;
    out.push({ name: x.name, local: x.local, wd: x.wd, lat: x.lat, lng: x.lng, sl: x.sl || 0, m: Math.round(hav(x, s) * 1000) });
  }
  for (const q of (city.sites || []).filter(x => x.quick && KEngine.fin(x.lat) && hav(x, s) <= r)) if (!out.some(o => sameSight(o, q))) out.push({ name: q.name, lat: q.lat, lng: q.lng, sl: q.fame || 0, m: Math.round(hav(q, s) * 1000), quickId: q.id });
  return out.sort((a, b) => b.sl - a.sl).slice(0, 10);
}
// A point nearer another stop of the guide than this one belongs to that stop's walk (the Parthenon is on the
// Acropolis walk, not Plaka's).
const otherStop = (x, s, mains) => mains.some(m => KEngine.fin(m.lat) && !m.far && hav(x, m) < Math.min(0.3, hav(x, s)));
const bigStop = (s, city) => !!(s && ((s.parts && s.parts.length >= 2) || partCands(s, city).length >= 2));
const partsOn = s => (s.parts || []).filter((p, k) => !(s.partsOff || []).includes(k));
// The stop's time follows the parts that are ticked.
function partMinutes(s) {
  if (!s.parts || !s.parts.length) return;
  if (s.baseMin == null) s.baseMin = s.minutes;
  const all = s.parts.reduce((a, p) => a + p.minutes, 0), on = partsOn(s).reduce((a, p) => a + p.minutes, 0);
  s.minutes = Math.max(10, Math.round(s.baseMin * (all ? on / all : 1)));
}
const hhmm = t => { const m = /^(\d{1,2}):(\d{2})/.exec(String(t || "")); return m ? +m[1] * 60 + +m[2] : null; };
// The first show at or after minute t of the day, or null.
function nextShow(sh, t) {
  if (!sh || !(sh.every > 0)) return null;
  const a = hhmm(sh.first) == null ? 9 * 60 : hhmm(sh.first), b = hhmm(sh.last) == null ? 21 * 60 : hhmm(sh.last);
  const n = t <= a ? a : a + Math.ceil((t - a) / sh.every) * sh.every;
  return n <= b ? n : null;
}
// A timed show (a clock's hourly procession, the changing of the guard): when no show falls during the visit, the
// plan waits so the traveler arrives 10 min before the next one, if that is at most 30 min away (a longer wait would
// cost the day more than the show is worth, and the stop then says when the next one is). Nov 16.
const SHOW_EARLY = 10, SHOW_MAX_WAIT = 30;
function showWait(p, t) {
  const sh = p && p.show; if (!sh || !(sh.every > 0) || !KEngine.fin(t)) return 0;
  const n1 = nextShow(sh, t); if (n1 != null && n1 + 2 <= t + (p.minutes || 0)) return 0; // a show during the visit
  const n = nextShow(sh, t + SHOW_EARLY); if (n == null) return 0;
  const w = n - SHOW_EARLY - t; return w > 0 && w <= SHOW_MAX_WAIT ? w : 0;
}
// A stop's planned time is never shorter than its guide takes to say plus time to look around (Nov 16): the spoken
// words (intro, the parts that are ticked, or the guide, and the wrap) at a guide's 150 words a minute, plus 5 min to
// look around at a quick sight or 10 at any other, and 1 min to move between parts. Rounded up to 5 min.
const TALK_WPM = 150;
const wordsIn = t => (String(t || "").match(/\S+/g) || []).length;
function talkMin(s) {
  if (!s) return 0; const on = s.parts && s.parts.length ? s.parts.filter((p, k) => !(s.partsOff || []).includes(k)) : null;
  return (wordsIn(s.intro) + wordsIn(s.wrap) + (on ? on.reduce((a, p) => a + wordsIn(p.guide), 0) : wordsIn(s.guide))) / TALK_WPM;
}
function stopFloor(s) {
  if (!s || s.mealOf) return 0; const n = s.parts && s.parts.length ? s.parts.filter((p, k) => !(s.partsOff || []).includes(k)).length : 0;
  const t = talkMin(s); if (!t) return 0;
  return Math.ceil((t + (s.quick ? 5 : 10) + Math.max(0, n - 1)) / 5) * 5;
}
if (typeof window !== "undefined") window.__kairouteStopTime = { stopFloor, showWait, talkMin, short: () => { const out = []; for (const k in cities) { const c = cityFor({ destination: k }) || cities[k]; for (const s of allSites(c)) { const f = stopFloor(s); if (f > s.minutes) out.push(`${c.city}: ${s.name} ${s.minutes} -> ${f} min`); } } return [...new Set(out)]; } };
const showWhen = sh => sh && sh.every > 0 ? (sh.every === 60 ? "every hour" : "every " + dur(sh.every)) + (sh.first && sh.last ? `, ${fmt(hhmm(sh.first))} to ${fmt(hhmm(sh.last))}` : "") : "";
// The parts in walking order with a time for each. A part with a timed show is moved to meet the show when it
// falls during the visit; otherwise it says when the next one is.
function partPlan(s, start) {
  let list = partsOn(s).map(p => ({ p, k: s.parts.indexOf(p), len: +p.minutes > 0 ? +p.minutes : 0 }));
  // The parts fill the visit: time the parts' own minutes leave over is spread over them in proportion (equal shares when
  // none is known), never all parts in the visit's first minutes (failure map, Nov 22: a 1 h 30 min museum visit listed
  // its parts at 11:02, 11:03 and 11:04).
  { const sum = list.reduce((m, x) => m + x.len, 0), vis = +s.minutes || 0;
    if (list.length && vis > sum) list.forEach(x => { x.len = sum > 0 ? x.len * vis / sum : vis / list.length; }); }
  const sh = s.show && s.show.every > 0 ? s.show : null, end = start + s.minutes;
  let show = sh ? nextShow(sh, start) : null, showK = sh && sh.part != null ? list.findIndex(x => x.k === sh.part) : -1;
  if (showK >= 0 && show != null && show < end) {
    const x = list.splice(showK, 1)[0]; let t = start, at = list.length;
    for (let i = 0; i < list.length; i++) { if (t + list[i].len > show) { at = i; break; } t += list[i].len; }
    list.splice(at, 0, x);
  }
  let t = start; list.forEach(x => { x.time = t; if (showK >= 0 && x.k === sh.part && show != null && show < end && show > t) { x.wait = show - t; t = show; } x.time = Math.round(t); t += x.len; });
  return { list, show, during: show != null && show < end };
}
function showLine(s, start) {
  const sh = s.show; if (!sh || !sh.what) return "";
  if (!(sh.every > 0)) return `${sh.what}${sh.note ? " · " + sh.note : ""}`;
  const n = start != null ? nextShow(sh, start) : null;
  return `${sh.what}: ${showWhen(sh)}${n != null ? (n < start + s.minutes ? (n - start >= SHOW_EARLY ? ` · be in place by ${fmt(n - SHOW_EARLY)} for the ${fmt(n)} show` : ` · catch the ${fmt(n)} show during your visit`) : ` · next one ${fmt(n)}, after your planned visit`) : ""}`;
}
const extrasAsked = {}, nearCache = {};
let extrasBusy = false;
// The live-guide standard (Richard, Nov 13: "exactly like having the guide walk us through"). At every stop worth
// it, the voice tour is a walk: an opening where you stand, then point by point ("stand here, look at…"), each
// with its own full story where the place deserves one, a walking cue between points, and a closing line that
// hands over to the next stop. Points are real places from the sources or the map, or a spot at the stop itself
// (its west front, the view from the steps); never an invented place.
const EXTRAS_V = 5; // 5: parts only where they belong, English names, no repeats
let nearWhy = "";
// The map's named sights near a stop: from Kairoute's helper, or (when the helper is busy) straight from
// OpenStreetMap's map servers, with the same light query. A stop the map couldn't answer for is marked, so its
// walk-through waits for a better moment instead of being written thin.
const nearQuery = (la, ln, r) => { const A = `(around:${r},${la},${ln})`; return `[out:json][timeout:15];(node["tourism"~"^(attraction|artwork|viewpoint|museum|gallery)$"]["name"]${A};way["tourism"~"^(attraction|museum|gallery)$"]["name"]${A};node["historic"]["name"]${A};way["historic"]["name"]${A};node["amenity"~"^(place_of_worship|fountain|clock|theatre)$"]["name"]${A};way["amenity"~"^(place_of_worship|theatre)$"]["name"]${A};);out center tags 150;`; };
function nearFromOsm(d) {
  const seen = new Set(), out = [];
  for (const e of d.elements || []) { const t = e.tags || {}, lat = e.lat != null ? e.lat : e.center && e.center.lat, lng = e.lon != null ? e.lon : e.center && e.center.lon, name = t["name:en"] || t.name;
    if (!name || !KEngine.fin(lat) || seen.has(name.toLowerCase())) continue; seen.add(name.toLowerCase());
    if (/^(memorial|boundary_stone|milestone|wayside_cross|wayside_shrine|tomb|grave)$/.test(t.historic || "") && !t.wikidata && !t.wikipedia) continue;
    out.push({ name, local: t.name && t.name !== name ? t.name : undefined, lat: +(+lat).toFixed(5), lng: +(+lng).toFixed(5), kind: t.tourism || t.historic || t.amenity || "", wd: t.wikidata || undefined, wiki: !!(t.wikipedia || t.wikidata), desc: (t.description || t.inscription || "").slice(0, 200) || undefined }); }
  return out.slice(0, 60);
}
const nearFailed = {};
async function nearSights(s) {
  if (nearCache[s.id]) return nearCache[s.id];
  if (!freeAI || !KEngine.fin(s.lat)) return [];
  const t = s.category + " " + s.name, r = /castle|palace|citadel|fortress|kremlin|acropolis|archaeolog|ancient|forum|monaster|abbey|park|garden|campus|cemetery|island|hill|complex/i.test(t) ? 450 : /old town|historic|quarter|district|village/i.test(t) ? 350 : AREA_CAT.test(t) ? 200 : 120;
  const keep = list => { delete nearFailed[s.id]; return (nearCache[s.id] = list.map(x => Object.assign(x, { m: Math.round(hav(x, s) * 1000), sl: x.wiki ? 5 : 0 }))); };
  try { const rr = await fetch(`${freeAI.url}/nearsights?lat=${s.lat}&lng=${s.lng}&r=${r}`); if (rr.ok) { const j = await rr.json(); return keep(j.sights || []); } nearWhy = rr.status + " " + (await rr.text()).slice(0, 300); } catch (e) { nearWhy = String(e).slice(0, 100); }
  const q = nearQuery((+s.lat).toFixed(4), (+s.lng).toFixed(4), r);
  for (const ep of ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]) {
    try { const rr = await fetch(ep, { method: "POST", body: "data=" + encodeURIComponent(q), headers: { "content-type": "application/x-www-form-urlencoded" }, signal: AbortSignal.timeout(18000) });
      if (!rr.ok) continue; const d = await rr.json(); if (d.remark && !(d.elements || []).length) continue; nearWhy += " · asked the map directly"; return keep(nearFromOsm(d)); } catch (e) {}
  }
  nearFailed[s.id] = true; return [];
}
// Real points to walk through: the sources' places near the stop, plus the map's named sights there.
async function walkCands(s, city) {
  const pc = partCands(s, city), out = pc.slice(), mains = (city.sites || []).filter(x => !x.quick && x !== s);
  for (const x of await nearSights(s)) {
    if (out.length >= 14) break;
    if (sameSight(x, s) || mains.some(m => sameSight(x, m) || (KEngine.fin(m.lat) && hav(x, m) < 0.03 && nameMatch(m.name.split(" ")[0], x.name))) || otherStop(x, s, mains) || out.some(o => sameSight(x, o) || hav(x, o) < 0.015 || sameName(x, o))) continue;
    out.push(x);
  }
  // What each point really is, from Wikidata and Wikipedia: a person (a plaque or a grave named after someone) or a
  // bare "Theatre" sign is not a point to stand at, and the facts go to the guide so the story is true.
  const fx = await placeFacts(out.map(c => c.wd).filter(Boolean));
  for (const c of out) { const f = c.wd && fx[c.wd]; if (f) { c.what = f.what; c.facts = f.text; c.human = (f.types || []).includes("Q5"); } }
  // Only what really belongs to the stop: a place from the map that just happens to be near counts as a part only if
  // what's written about it names the stop, or it stands right at the stop (a cathedral's own chapel). A whole
  // district or village takes only places written about as being in it (a tomb and two chapels near Little Venice
  // aren't parts of it). Places the city's sources list for the stop (partCands) are kept as they are.
  const listed = new Set(pc), areaStop = AREA_CAT.test(s.category + " " + s.name) || /old town|historic|quarter|district|village|waterfront|neighbo/i.test(s.category + " " + s.name);
  const stopWords = uniWords([s.name, s.local].filter(Boolean).join(" ")).filter(t => t.length > 3);
  const namesStop = c => { const txt = uniWords([c.what, c.facts, c.desc].filter(Boolean).join(" ")); return stopWords.length && stopWords.some(w => txt.some(t => t.slice(0, 5) === w.slice(0, 5))); };
  const belongs = c => listed.has(c) || namesStop(c) || (!areaStop && c.m != null && c.m <= 80);
  for (let i = out.length - 1; i >= 0; i--) if (!belongs(out[i])) out.splice(i, 1);
  // A memorial, plaque or bust nobody has written about is usually named after a person: nothing true to tell there.
  return out.filter(c => !c.human && !GENERIC_NAME.test(plainName(c.name)) && !GENERIC_NAME.test(plainName(c.local || "x y")) && !(/memorial|plaque|bust|artwork/.test(c.kind || "") && !c.facts));
}
// Words of a name in any script (Greek, Cyrillic...), lower case and without accents.
const uniWords = n => String(n || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^\p{L}\p{N}]+/u).filter(t => t.length > 1);
// Two names for one small place: they share a telling word, allowing for grammar ("Αγία Σωτήρα" and "Αγίου Σωτήρα").
const PART_SMALL = new Set("the of and church chapel tomb saint st holy agios agia agiou agion panagia ναος εκκλησια αγιος αγια αγιου αγιων ταφος παναγια san santa santo chiesa iglesia".split(" "));
const sameName = (a, b) => { const tell = n => uniWords(n).filter(t => t.length > 3 && !PART_SMALL.has(t)).map(t => t.slice(0, 5)); const ta = new Set(tell(a.name).concat(tell(a.local))); return tell(b.name).concat(tell(b.local)).some(t => ta.has(t)) && (!KEngine.fin(a.lat) || !KEngine.fin(b.lat) || hav(a, b) < 0.06); };
// One definition of "not in letters the traveler reads" for the whole app: the planner's (R-11). (The older test here
// also called Vietnamese accents and the euro sign another script.)
const nonLatin = n => typeof KEngine !== "undefined" && KEngine.otherScript ? KEngine.otherScript(n) : /[^\u0000-\u024f\s\d.,'’()\-–&]/.test(String(n || ""));
const plainName = n => String(n || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
const GENERIC_NAME = /^(theat(re|er)|θεατρο|church|chapel|ναος|εκκλησια|museum|μουσειο|fountain|monument|statue|memorial|plaque|kirche|eglise|iglesia|chiesa|kostel|divadlo|teatro|theatre|cinema)$/;
const factsCache = {};
async function placeFacts(ids) {
  const need = [...new Set(ids)].filter(id => !(id in factsCache)).slice(0, 20);
  if (need.length && freeAI) try { const r = await fetch(`${freeAI.url}/facts`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids: need }) });
    if (r.ok) { const j = await r.json(); for (const id of need) factsCache[id] = (j.facts || {})[id] || null; } } catch (e) {}
  const out = {}; for (const id of ids) if (factsCache[id]) out[id] = factsCache[id]; return out;
}
const words = t => String(t || "").split(/\s+/).filter(Boolean).length;
// The walk between points: kept in an order that doesn't double back (if the writer's order walks much farther
// than going to the nearest next point each time, the nearer order is used), and each walking line says the real
// distance from the map, not the writer's guess.
function walkOrder(parts, s) {
  const len = ps => ps.reduce((a, p, i) => a + (i ? hav(ps[i - 1], p) : 0), 0);
  const nn = [parts[0]], left = parts.slice(1);
  while (left.length) { const last = nn[nn.length - 1]; left.sort((a, b) => hav(last, a) - hav(last, b)); nn.push(left.shift()); }
  const ps = len(parts) > len(nn) * 1.4 + 0.05 ? nn : parts;
  ps.forEach((p, i) => { const prev = ps[i - 1]; if (!prev) { p.cue = ""; return; }
    const m = Math.round(hav(prev, p) * 1000), how = m < 15 ? "A few steps on" : "About " + (m < 100 ? Math.round(m / 5) * 5 : Math.round(m / 10) * 10) + " m";
    const line = ps === nn && prev.i != null && p.i != null && p.i !== prev.i + 1 ? "" : String(prev.next || "").replace(/\b(?:walk\s+)?(?:about\s+|around\s+)?\d+\s*(?:m|meters|metres|yards|yds|ft|feet)\b\s*/gi, "").replace(/^\W+/, "").trim();
    p.cue = line ? `${how}: ${line.replace(/^\w/, c => c.toUpperCase())}` : `${how} to ${p.name}.`; });
  return ps;
}
async function stopExtras(s, city) {
  const key = keyOf(city.city) + "|" + s.id; if (extrasAsked[key] || s.extrasV >= EXTRAS_V) return; extrasAsked[key] = true;
  const fk = faithKey(), cands = await walkCands(s, city), area = AREA_CAT.test(s.category + " " + s.name) || cands.length >= 2;
  // The map was busy and there's little to walk between: wait for a better moment rather than write a thin walk.
  if (nearFailed[s.id] && cands.length < 4 && area) { delete extrasAsked[key]; delete nearCache[s.id]; return; }
  const ask = `You are the best licensed walking-tour guide in ${city.city}, leading a small group in person through "${s.name}"${s.category ? " (" + s.category + ")" : ""}. Write the walk-through exactly as you would speak it on the spot: the group must always be standing in front of what you are talking about.
${cands.length ? `Real places right here (distance from the middle of ${s.name}):
${cands.map((c, i) => `${i + 1}. ${c.name}${c.local ? " [" + c.local + "]" : ""} (${c.m} m)${c.what ? " — " + c.what : c.desc ? " — " + c.desc : ""}${c.facts ? "\n   Facts: " + c.facts.slice(0, 450) : ""}`).join("\n")}
` : ""}Plan ${area ? "4 to 8 points" : "2 to 4 points"} in a walking order that never doubles back, starting where a visitor arrives. A point is either one of the places above (give its number as "n") or a spot at ${s.name} itself (give "spot", e.g. "the west front", "inside, at the altar", "the view from the top step"). Never name a place that is not on the list or part of ${s.name}. Prefer the places that come with facts. Build each place's story on its facts and never contradict them; for a place without facts, tell only what you are certain of and keep it short.
Return ONLY JSON {"intro":"...","parts":[{"n":number or 0,"en":"","spot":"","stand":"...","guide":"...","look":"...","next":"...","minutes":number}],"wrap":"...","show":{"what":"","every":0,"first":"","last":"","n":0}}.
- "intro": 50 to 90 words said where the group gathers: where they are, why it matters, and the route you'll take ("we'll start at…, then…").
- "stand": one sentence putting them in place: where to stand and which way to face ("Stand by the fountain and face the clock tower"). Only name what is surely there; never invent doors, gates, colours or views you can't be sure of.
- "guide": the full spoken story of that point, 110 to 220 words where the place has a lot to tell (a church, a monument, a famous building), 60 to 110 for a small detail. Real history, people, dates you are sure of, and what they are looking at right now ("look up at…", "see the crack in the third step?"). Conversational, like a person thinking aloud, not a script. Every point must teach something specific about what is in front of them (a date, a person, an event, how it was built); no general talk about "layers of history" or "the soul of the city". A spot is only worth a point when something there is worth looking at.
- "en": for a numbered place, its name as English-speaking visitors know it; if it has no English name, translate it plainly (e.g. "Church of Our Lady of the Rosary"). Leave empty for a spot.
- "look": one specific detail to spot from that point.
- "next": for every point except the last, one line taking the group from this point to the next one, with the direction and a landmark to aim for ("Now cross the square toward the church with the twin black towers").
- "minutes": time at that point, 3 to 20.
- "wrap": 25 to 50 words closing the stop and handing over to the next one.
- "show": only for a famous show that runs on a fixed timetable here (like a clock's hourly show or the changing of the guard): "what" names it, "every" is minutes between shows, "first"/"last" the first and last as HH:MM, "n" the point it happens at. Otherwise leave "what" empty.
Like the best guides, mix the history with stories about people, a light touch of humour and a practical tip where it helps (where to stand for the photo, which door is the way in).
Write in ${P().lang}.${faithKey() ? " Only where a point is named in the Bible or its facts above record a Bible or early-Christian event, tell that with chapter and verse; never force a connection onto a place that has none." : " Don't bring in the Bible, the Gospels or faith themes unless the facts above are about them."}`;
  try {
    let parts = [], j = {};
    for (let tries = 0; tries < 2 && parts.length < 2; tries++) {
      const r = await sample(ask, { modelTier: "default" }); j = parseJSON(r.text || "") || {}; parts = [];
      for (const x of j.parts || []) {
        const c = +x.n ? cands[+x.n - 1] : null, spot = !c && x.spot ? String(x.spot).slice(0, 80) : "";
        const ev = [s.guide, s.summary, c && c.facts, c && c.what, c && c.desc].join(" "); x.guide = faithStrip(x.guide, ev, bibleSite(s)); x.look = faithStrip(x.look, ev, bibleSite(s));
        if ((+x.n && !c) || (!c && !spot) || words(x.guide) < 40) continue; // an unknown place, or a story too thin to be worth a stop
        if (spot && !/\d|century|centuries/i.test(String(x.guide))) continue; // a spot with only general talk, no fact about what's in view
        // Always an English name, with the local one kept to show beneath it.
        const en = String(x.en || "").trim().slice(0, 80), local = c ? (c.local || (nonLatin(c.name) ? c.name : "")) : "";
        const nm = c ? (nonLatin(c.name) && en && !nonLatin(en) ? en : nonLatin(c.name) && c.local && !nonLatin(c.local) ? c.local : c.name) : spot.replace(/^\w/, ch => ch.toUpperCase());
        if (c && nonLatin(nm)) continue; // no English name to show: not a point to send people to
        if (parts.some(p => p.name === nm || (c && p.n && sameName(p, { name: c.name, local: c.local, lat: c.lat, lng: c.lng })))) continue; // the same place twice
        parts.push({ name: nm, spot: !c, local: local && local !== nm ? local : "", lat: c ? c.lat : s.lat, lng: c ? c.lng : s.lng, minutes: Math.max(3, Math.min(20, Math.round(numV(x.minutes) || 8))), stand: String(x.stand || "").slice(0, 240), next: String(x.next || x.walk || "").slice(0, 240), guide: String(x.guide).slice(0, 1800), lookFor: String(x.look || "").slice(0, 240), quickId: c && c.quickId, n: +x.n || 0, i: (j.parts || []).indexOf(x) });
      }
    }
    if (parts.length >= 2) { parts = walkOrder(parts.slice(0, 8), s); s.parts = parts; s.partsOff = []; delete s.baseMin; partMinutes(s); s.intro = String(j.intro || "").slice(0, 900); s.wrap = String(j.wrap || "").slice(0, 500);
      // The opening and closing are written again for the walk as it stands, so they never promise a place that was dropped or a different order.
      try { const r2 = await sample(`You are the guide leading a small group through "${s.name}" in ${city.city}. The walk goes in exactly this order: ${parts.map((p, i) => (i + 1) + ". " + p.name).join("; ")}.
Return ONLY JSON {"intro":"...","wrap":"..."}. "intro": 50 to 90 words said where the group gathers: where they are, why it matters, and this route in this order. Name no other place. "wrap": 25 to 50 words closing the walk at ${parts[parts.length - 1].name} and handing over to the next stop. Warm and natural, like a person speaking. Write in ${P().lang}.`, { modelTier: "default" });
        const j2 = parseJSON(r2.text || "") || {}; if (words(j2.intro) >= 25) s.intro = String(j2.intro).slice(0, 900); if (words(j2.wrap) >= 10) s.wrap = String(j2.wrap).slice(0, 500); } catch (e) {}
    }
    const sh = j.show || {}, GEN = /^(church|square|palace|museum|tower|house|street|bridge|garden|gallery|national|monument|memorial|cathedral|basilica)$/;
    // A show that belongs to another stop in the guide (the clock's show when the clock is its own stop) stays with that stop.
    const showElsewhere = sh.what && (city.sites || []).some(m => m !== s && !m.quick && m.name.toLowerCase().split(/\W+/).some(w => w.length >= 5 && !GEN.test(w) && w !== keyOf(city.city) && String(sh.what).toLowerCase().includes(w)));
    if (sh.what && !showElsewhere && String(sh.what).length < 120) { const every = Math.round(numV(sh.every) || 0), pi = (s.parts || []).findIndex(p => p.i === (+sh.n || 0) - 1);
      s.show = { what: String(sh.what), every: every >= 10 && every <= 720 ? every : 0, first: hhmm(sh.first) != null ? String(sh.first) : "", last: hhmm(sh.last) != null ? String(sh.last) : "", part: pi >= 0 ? pi : null, note: "Times from your guide; check on the day" }; }
    const evAll = [s.guide, s.summary, ...cands.map(c => c.facts || "")].join(" ");
    if (s.intro) s.intro = faithStrip(s.intro, evAll, bibleSite(s)); if (s.wrap) s.wrap = faithStrip(s.wrap, evAll, bibleSite(s));
    s.extrasV = EXTRAS_V; s.extrasFaith = fk; save();
    if (["plan", "sites", "guide", "tour"].includes(view)) dataRender();
  } catch (e) { delete extrasAsked[key]; }
}
// Every stop on today's plan that deserves a walk-through gets one: areas, big stops and the best-known stops.
const walkWorthy = (s, city) => !s.along && !s.quick && (AREA_CAT.test(s.category + " " + s.name) || s.mustSee || s.unesco || bigStop(s, city) || (s.minutes || 0) >= 40);
function queueExtras(plan) {
  if (extrasBusy || !plan || plan.error || !aiReady()) return;
  const city = plan.city, todo = plan.items.filter(i => i.type === "stop" && !(i.place.extrasV >= EXTRAS_V) && !extrasAsked[keyOf(city.city) + "|" + i.place.id] && walkWorthy(i.place, city)).map(i => city.sites.find(x => x.id === i.place.id) || i.place);
  if (!todo.length) return;
  extrasBusy = true;
  (async () => { try { for (const s of todo.slice(0, 8)) await stopExtras(s, city); } finally { extrasBusy = false; } })();
}
// What a big stop holds, for the Choose sights card: each part can be unticked.
function partsPick(s) {
  if (!s.parts || s.parts.length < 2) return "";
  // "What's here" lists places only (KNotPlacePart): "Arrival" or "Closing" is the guide talking, not a place to untick.
  const isPlace = p => typeof KNotPlacePart === "undefined" || !KNotPlacePart.test(String(p.name || "").trim());
  if (s.parts.filter(isPlace).length < 2) return "";
  return `<div class="partpick"><span class="eyebrow">What's here</span>${s.parts.map((p, k) => { if (!isPlace(p)) return ""; const on = !(s.partsOff || []).includes(k); return `<label class="partchk"><input type="checkbox" data-part="${esc(s.id)}:${k}" ${on ? "checked" : ""}><span>${esc(showName(p) || "Part " + (k + 1))} <small>${dur(p.minutes)}</small></span></label>`; }).join("")}</div>`;
}
// The parts in order, for the Day plan and the Guide.
function partsList(s, start, withPlay) {
  if (!s.parts || s.parts.length < 2) return s.show && s.show.what ? `<div class="sub show">⏱ ${esc(showLine(s, start))}</div>` : "";
  const pp = partPlan(s, start == null ? 9 * 60 : start);
  // The Day plan lists the places of a visit; a chapter named for a moment or an action is not one (KNotPlacePart,
  // screen rule 'points are places').
  const list = withPlay || typeof KNotPlacePart === "undefined" ? pp.list : pp.list.filter(x => !KNotPlacePart.test(String(x.p.name || "").trim()));
  if (!withPlay && list.length < 2) return s.show && s.show.what ? `<div class="sub show">⏱ ${esc(showLine(s, start))}</div>` : "";
  return `${s.show && s.show.what ? `<div class="sub show">⏱ ${esc(showLine(s, start))}</div>` : ""}<ol class="parts">${list.map((x, i) => `<li><b>${esc(showName(x.p) || "Part " + (i + 1))}</b>${start != null ? ` <small>${fmt(x.time)}${x.wait ? " · wait " + dur(x.wait) + " for the show" : ""}</small>` : ""}${withPlay ? `${i && x.p.cue ? `<span class="cue">${esc(x.p.cue)}</span>` : ""}${x.p.stand ? `<span class="cue"><b>Stand here:</b> ${esc(x.p.stand)}</span>` : ""}<span class="pguide">${esc(unitText(x.p.guide))}</span>${x.p.lookFor ? `<span class="cue">Look for: ${esc(x.p.lookFor)}</span>` : ""}<button class="btn ghost small" data-play="part:${esc(s.id)}:${x.k}" data-label="▶ Play">▶ Play</button>` : ""}</li>`).join("")}</ol>`;
}
function partSpeech(s, k, first) {
  const p = s.parts[k]; if (!p) return "";
  const on = partsOn(s), last = on[on.length - 1] === p;
  const open = first ? (s.intro || `${s.name}. ${s.summary || ""} We'll take it in ${on.length} parts: ${on.map(x => x.name).join(", ")}.`) + "\n\n" : (p.cue ? p.cue + "\n\n" : "");
  return open + (p.stand ? p.stand + "\n\n" : "") + p.guide + (p.lookFor ? "\n\nBefore we move on, look for this: " + p.lookFor : "") + (last && s.wrap ? "\n\n" + s.wrap : "");
}
// "Famous sight" or "Local favorite", from the evidence, never both: a must-see, a World Heritage site or a sight
// with many Wikipedia language editions (at least 25, and at least 30% of the city's 5th most famous) is a
// famous sight. A local favorite is a less famous place that a local-language source names (or, before sources
// load, one the guide marked local).
function sightKind(s, city) {
  if (!s) return "touristy";
  if (s.mustSee || s.unesco) return "touristy";
  const fames = [...((city && city.sites) || [])].map(x => x.fame || 0).sort((a, b) => b - a), bar = Math.max(25, 0.3 * (fames[4] || fames[fames.length - 1] || 0));
  if ((s.fame || 0) >= bar) return "touristy";
  if (s.src && s.src.length) return s.src.some(t => /Wikipedia in (?!many)|Wikivoyage \((?!English)|national heritage/.test(t) && !/English/.test(t)) ? "local" : "touristy";
  return s.kind === "local" ? "local" : "touristy";
}
function fameFor(d, city) {
  if (!city) return Promise.resolve();
  const k = keyOf(city.city); areaScan(city);
  if (fameAsked[k]) { if (fameAsked[k] !== true) fameMarkOnce(city, fameAsked[k]); return fameWait[k] || Promise.resolve(); }
  fameAsked[k] = true;
  const lbl = srcLabel(city, d);
  return (fameWait[k] = sourcesFor(lbl).then(async src => {
    // If the sources step can't answer, the fame list alone still protects the famous sights.
    if (!src) { const fam = await famousFor(lbl); if (fam) src = { stops: fam.main.map(x => Object.assign({ src: ["Wikidata (Wikipedia in many languages)"] }, x)), far: fam.far, eats: [] }; }
    if (!src) { delete fameAsked[k]; return; }
    if (!fillsMem[k]) { const fl = await kv.get(FILL_KEY + k); if (Array.isArray(fl)) fillsMem[k] = fl; }
    restoreFills(city, fillsMem[k]);
    fameAsked[k] = src; fameMarkOnce(city, src);
    if (view === "plan" || view === "guide") dataRender();
  }).catch(() => { delete fameAsked[k]; }).finally(() => { delete fameWait[k]; }));
}
const fameWait = {};
// Marking a guide from its sources (match every sight, add the places the sources name, fold duplicates) is heavy:
// ~0.4 s on a mid-range phone for a big city. It was done on every redraw. Now it runs again only when the guide or
// its sources changed since it last ran (a guide rewritten, a sight added by hand, a new answer).
const fameDone = new WeakMap();
const fameIn = city => { let t = ""; for (const x of city.sites || []) t += x.id + ":" + x.name + ":" + (x.local || "") + ":" + (x.quick ? 1 : 0) + (x.mustSee ? 1 : 0) + ";"; t += "|"; for (const x of city.farther || []) t += x.id + ":" + x.name + ";"; t += "|"; for (const x of city.restaurants || []) t += x.name + ";"; return strHash(t); };
function fameMarkOnce(city, src) {
  const m = fameDone.get(city);
  if (m && m.src === src && m.g === dataGen + "|" + planGen) return;
  // What the marking reads: which sights and places to eat the guide has (not ratings, crowds or picks).
  const h = fameIn(city);
  if (m && m.src === src && m.h === h) { m.g = dataGen + "|" + planGen; return; }
  fameMark(city, src);
  fameDone.set(city, { src, h: fameIn(city), g: dataGen + "|" + planGen });
}
// Which city a guide's sources are asked for: the city the day is really spent in. A gateway port's guide can be
// titled by the port ("Civitavecchia") while the day is in Rome, so the guide's own area (from its fame step) or
// the day's bracketed destination ("Civitavecchia (Rome)") wins over the guide's title.
function srcLabel(city, d) {
  if (city && city.area) return city.area;
  const dest = String((d && d.destination) || "");
  if (/\(.+\)/.test(dest) && !/\(.+\)/.test(String((city && city.city) || ""))) return dest;
  return (city && city.city) || dest;
}
// How much a sight's fame protects it: 1 for an ordinary sight, up to 3 for a World Heritage site that
// half the world's Wikipedias write about.
const fameW = s => travW(s) * (1 + (s && s.unesco ? 0.8 : s && s.heritage ? 0.3 : 0) + Math.min(1.2, ((s && s.fame) || 0) / 80) + Math.min(0.6, Math.max(0, ((s && s.src && s.src.length) || 0) - 1) * 0.15));
const srcNote = s => (s && s.src && s.src.length ? `<p class="srcnote">Named by ${s.src.length} source${s.src.length > 1 ? "s" : ""}: ${esc(s.src.join(", "))}</p>` : "") + (s && s.notConfirmed ? `<p class="srcnote nc">Not confirmed: this description was written by an earlier AI guide and hasn't been checked against sources.</p>` : "");
const unescoTag = s => s && s.unesco ? `<span class="tag unesco">UNESCO World Heritage</span>` : "";
// The AI sometimes returns {"name": …} where a plain name was asked for.
const nameStr = x => typeof x === "string" ? x.trim() : x && typeof x.name === "string" ? x.name.trim() : "";
// Which places the guide covers: the writer's list, checked against the sources (see cityInParts).
function pickPlaces(plan, famMain, famFar, src, srcTop, T, label) {
  let main = plan.main.filter(x => x && x.name).slice(0, T + 2), quick = (plan.quick || []).map(nameStr).filter(Boolean).slice(0, 8), far = (plan.farther || []).map(nameStr).filter(Boolean).slice(0, 5);
  // Check, not trust: a top-15 famous place the writer neither used nor called unvisitable is added anyway.
  if (famMain.length) {
    // Fame says a place matters; a travel guide, heritage register or UNESCO says it is a place to visit. Both are
    // needed, so a famous university, political party or tennis tournament is never added as a sight.
    const visitable = x => { if (!src) return true; const y = srcStop(src, x.name, x); return !!(y && y.src.some(t => /Wikivoyage|heritage|UNESCO/.test(t))); };
    const top = famMain.slice(0, 15).filter(visitable), mustBar = famousMustBar(top);
    // A top famous sight is never a 10-minute "quick stop" hidden at the bottom of the list: it becomes a main sight.
    const promote = quick.filter(q => top.some(x => nameMatch(x.name, q) || nameMatch(q, x.name)));
    if (promote.length) { console.info("Kairoute moved famous places out of quick stops in " + label + ": " + promote.join("; ")); quick = quick.filter(q => !promote.includes(q)); promote.forEach(q => { const x = top.find(y => nameMatch(y.name, q) || nameMatch(q, y.name)); main.push({ name: q, mustSee: x.sl >= mustBar, kind: "touristy", fame: x.sl, proof: true }); }); }
    // The writer may call a place unvisitable ("skipped"), but not one a travel guide or heritage register lists.
    const have = [...main.map(x => x.name), ...quick, ...far], has = n => have.some(h => nameMatch(n, h) || nameMatch(h, n));
    const lost = top.filter(x => !has(x.name));
    if (lost.length) console.info("Kairoute added famous places the writer left out in " + label + ": " + lost.map(x => x.name).join("; "));
    lost.forEach(x => main.push({ name: x.name, mustSee: x.sl >= mustBar, kind: "touristy", fame: x.sl, proof: true }));
    // The best-known few are must-sees whatever the writer said.
    main.forEach(m => { const x = top.find(y => nameMatch(y.name, m.name) || nameMatch(m.name, y.name)); if (x) { m.fame = x.sl; m.proof = true; if (x.sl >= mustBar) m.mustSee = true; } });
    const lostFar = famFar.filter(x => x.sl >= 30 && x.km <= 70).slice(0, 4).filter(x => !has(x.name));
    lostFar.forEach(x => { if (far.length < 7) far.push(x.name); });
  }
  // The same check for places 4 or more independent sources agree on (local guidebooks, heritage registers,
  // the map), so a sight known mostly to locals isn't lost either.
  if (srcTop.length) {
    // (Here too, "skipped" doesn't excuse a place a travel guide, heritage register or UNESCO lists.)
    const listed = x => x.src.some(t => /Wikivoyage|heritage|UNESCO/.test(t)), skip = (plan.skipped || []).map(nameStr);
    const have = [...main.map(x => x.name), ...quick, ...far], has = n => have.some(h => nameMatch(n, h) || nameMatch(h, n)), skipped = n => skip.some(h => nameMatch(n, h) || nameMatch(h, n));
    const lost = srcTop.filter(x => x.src.length >= 4 && !has(x.name) && !(x.local && has(x.local)) && (listed(x) || !skipped(x.name))).slice(0, 6);
    if (lost.length) console.info("Kairoute added places several sources agree on in " + label + ": " + lost.map(x => x.name + " (" + x.src.join(", ") + ")").join("; "));
    lost.forEach(x => main.push({ name: x.name, mustSee: !!x.unesco, kind: x.src.some(t => /Wikivoyage \(|Wikipedia in/.test(t) && !/English/.test(t)) && x.sl < 30 ? "local" : "touristy", fame: x.sl, proof: true }));
  }
  // Keep only places that really exist, and give the writer each place's real facts to work from.
  return { main, quick, far };
}
// The trim to size after the real-world check, keeping must-sees and places the sources proved.
function trimPlaces(main, real, KEEP) {
  const keepMain = main.filter(x => real(x.name)), must = keepMain.filter(x => x.mustSee), proof = keepMain.filter(x => !x.mustSee && x.proof);
  // Must-sees always stay; then the places the sources proved, best known first; then the writer's own picks.
  return must.concat(proof.sort((a, b) => (b.fame || 0) - (a.fame || 0)), keepMain.filter(x => !x.mustSee && !x.proof)).slice(0, Math.max(KEEP, must.length));
}
async function cityInParts(prompt, show, label) {
  cityArea = null;
  const okLL = x => x && x.name && KEngine.fin(numV(x.lat)) && KEngine.fin(numV(x.lng));
  const lang = P().lang || "English";
  const tail = ` Ignore any other counts above and keep each item as concise as the format allows. Write every summary, guide, lookFor, photoTip, pick, tip and note in ${lang}, even though the place is abroad; only place names and the local phrases stay in the local language.`;
  // Pieces that write named places get the guide's style rules but not the "how many places" rules,
  // so the AI writes only the places it is given.
  const detailPrompt = prompt.replace(/Return ONLY a JSON object[\s\S]*?Rules:\n/, "Each place is a JSON object {\"id\",\"name\",\"lat\",\"lng\",\"minutes\",\"kind\",\"mustSee\",\"category\",\"summary\",\"guide\",\"lookFor\",\"photoTip\",\"picks\"}. Day trips also have \"travel\" (how to get there and the one-way time) and their \"minutes\" is time on site.\nRules:\n").split("\n")
    .filter(l => !/^- "(sites|farther|restaurants|gettingAround|starts)":/.test(l) && !/^- Add "basics"/.test(l)).join("\n");
  const ask = async (extra, tier, ok, onText, detail) => {
    let last = null;
    for (let tries = 0; tries < 3; tries++) {
      let r;
      try { r = await sample((detail ? detailPrompt : prompt) + "\n\n" + extra + tail, { modelTier: tier, purpose: "guide", onText }); }
      catch (e) { if (/allowance|used up/i.test(e.message || "")) throw e; last = e; continue; }
      let j = null; try { j = parseJSON(r.text || ""); } catch (e) { last = e; }
      if (ok(j) && guideInLang(j, lang)) return j;
      if (ok(j)) last = new Error("The guide came back in the wrong language. Try again.");
      else try { console.info("Guide piece retry (" + extra.slice(0, 50) + "…): " + (j ? "keys " + Object.keys(j).join(",") + " " + JSON.stringify(j).slice(0, 300) : "unreadable " + String(r.text || "").length + " chars: " + String(r.text || "").slice(-200))); } catch (x) {}
    }
    throw last || new Error("The guide came back incomplete. Try again.");
  };
  show(2, "Choosing the best places", 9);
  // Wikivoyage, written by travelers, lists the real sights: offer them to the planner by name.
  // Outside measure of fame (Wikidata: how many Wikipedia languages write about each place), so the guide can't
  // leave out the places every visitor comes for. A port named like "Civitavecchia (Rome)" is about Rome when
  // Rome is the far bigger draw.
  const fam = label ? await famousFor(label) : null;
  if (fam && fam.area && keyOf(fam.area) !== keyOf(fam.port || "")) { label = fam.area; cityArea = fam.area; }
  const famMain = fam ? fam.main.slice(0, 30) : [], famFar = fam ? fam.far.slice(0, 15) : [];
  const famHint = famMain.length || famFar.length ? `\n\nHow famous each place is, from Wikidata (the number is how many Wikipedia languages write about it). Some entries are not visitable sights (organizations, events, transport systems, regions); ignore those.\nIN ${label.toUpperCase()}: ${famMain.map(x => x.name + " (" + x.sl + ")").join("; ")}\nDAY TRIPS NEARBY: ${famFar.map(x => x.name + " (" + x.sl + ", " + x.km + " km)").join("; ")}\nRules for these lists: every place in the top 15 of IN ${label.toUpperCase()} that a visitor can go and see MUST be one of your main or quick sights, under that name; the best-known visitable day trips from DAY TRIPS NEARBY (archaeological sites, famous villages, islands, monasteries, natural wonders) MUST be in "farther" unless they are farther than a day allows; the mustSee sights are the most famous ones. Also return "skipped": the names from the top 15 of IN ${label.toUpperCase()} that you left out, because they aren't places to visit.` : "";
  const vg = label ? await voyageFor(label) : null;
  // The city's sources, cross-checked: places several independent sources name (including local-language ones).
  const src = label ? await sourcesFor(label) : null;
  const srcTop = src ? src.stops.filter(x => x.src.length >= 2 && x.lat != null).slice(0, 35) : [];
  const srcHint = srcTop.length ? `\n\nPlaces confirmed by several independent sources (${(src.sources || []).filter(x => !x.none && !x.failed && x.n).map(x => x.name).join(", ")}); the number is how many name it:\n${srcTop.map(x => x.name + (x.local ? " [" + x.local + "]" : "") + " (" + x.src.length + ")").join("; ")}\nEvery place here named by 4 or more sources that a visitor can go and see MUST be one of your main or quick sights; if you leave one out because it isn't a place to visit, put it in "skipped".` : "";
  const seeList = vg ? [...new Set(vg.listings.filter(l => l.type === "see" && l.name && l.name.length < 60).map(l => l.name))].slice(0, 45) : [];
  const hint = seeList.length ? ` Travelers on Wikivoyage list these real places in ${label}. Prefer them where they fit, and use these exact names for them: ${seeList.join("; ")}.` : "";
  // Ask for more than the guide needs: any name the check can't confirm is dropped, and the rest still fill the guide.
  // A city's size follows its sources: where many independent sources agree on many places (Rome, Madrid,
  // Naples), the guide covers more of them, so its churches and smaller museums aren't squeezed out by the
  // headline sights. Writing a few more places costs very little.
  const big = src ? src.stops.filter(x => x.src.length >= 3).length : 0, T = Math.min(26, Math.max(18, big)), KEEP = T - 4;
  const plan = await ask('For this first step return ONLY {"main":[{"name","mustSee","kind"}],"quick":["name"],"farther":["name"],"skipped":["name"]}: exactly ' + T + ' main sights in order of importance (3-5 mustSee true, about a third "kind":"local"), 7 small quick sights people walk past, and 5 day trips or sights farther out. Real, distinct places, each under its usual name as it appears on maps; if visitors know it by another name, add that in parentheses, for example "Mirador de la Flor (Selena Memorial)". Places only, not activities, walks, hikes or tours, and one entry per place (never separate entries for parts of the same place). Always include the city\'s best-known landmarks, monuments, memorials and statues (as main or quick sights), even if they are not in any list below. Names and those fields only.' + hint + famHint + srcHint, "quick",
    j => j && (j.main || []).filter(x => x && x.name).length >= 8);
  let { main, quick, far } = pickPlaces(plan, famMain, famFar, src, srcTop, T, label);
  show(9, "Checking each place is real", 17);
  const farSet = new Set(far), grounded = label && typeof groundNames === "function" ? await groundNames([...main.map(x => x.name), ...quick, ...far], label, farSet) : null;
  // Safeguard: never write a guide whose places couldn't be checked (and don't spend the AI allowance on it).
  if (label && !grounded) throw new Error("check unavailable");
  if (grounded) {
    // A place the map knows under a local-language name can still be confirmed by its Wikivoyage listing,
    // which travelers wrote with the exact location.
    const ok = [...grounded.values()].filter(g => g.real && g.lat != null), la = ok.map(g => g.lat).sort((a, b) => a - b), ln = ok.map(g => g.lng).sort((a, b) => a - b);
    const mid = ok.length ? { lat: la[ok.length >> 1], lng: ln[ok.length >> 1] } : null;
    for (const [n, g] of grounded) {
      if (g.real || !mid) continue;
      const l = voyageListing(vg, n, ["see", "do", "listing", "buy"]);
      if (l && KEngine.fin(l.lat) && KEngine.fin(l.lng) && hav(l, mid) <= (farSet.has(n) ? 250 : 40)) grounded.set(n, Object.assign({}, g, { real: true, lat: +l.lat.toFixed(5), lng: +l.lng.toFixed(5), voyage: true }));
      else { const x = srcStop(src, n); if (x && x.src.length >= 2 && x.lat != null && hav(x, mid) <= (farSet.has(n) ? 250 : 40)) grounded.set(n, Object.assign({}, g, { real: true, lat: x.lat, lng: x.lng, sources: true })); }
    }
    const real = n => grounded.get(n).real;
    // Trim to size from the bottom of the writer's list, never cutting a must-see or a place the sources proved
    // (a famous sight added above sits at the end of the list, so a plain cut would drop exactly those).
    main = trimPlaces(main, real, KEEP);
    quick = quick.filter(real).slice(0, 5); far = far.filter(real).slice(0, 4);
  }
  const tipFor = n => { const l = voyageListing(vg, n, ["see", "do", "listing", "buy"]), x = srcStop(src, n);
    return (l && (l.content || l.hours || l.price) ? ` Traveler notes (Wikivoyage): ${l.content}${l.hours ? " Hours: " + l.hours + "." : ""}${l.price ? " Price: " + l.price + "." : ""}` : "")
      + (x && x.lc ? ` Local guidebook (Wikivoyage in ${src.langName}): ${x.lc}` : "") + (x && x.local && x.local !== n ? ` Local name: ${x.local}.` : "")
      + (x && x.unesco ? " It is a UNESCO World Heritage site." : x && x.heritage ? " It is on the national heritage register." : ""); };
  const facts = names => grounded ? names.map(n => grounded.get(n)).some(g => g && g.facts) ? "\n\nFacts to build on, from each place's Wikipedia article. Use them, never contradict them, and do not invent names, dates or numbers beyond them and well-established history:\n" + names.map(n => { const g = grounded.get(n); return g && g.facts ? `- ${n}: ${g.facts.slice(0, 1200)}${tipFor(n)}` : `- ${n}: (no article; describe only what is certain and keep it short)${tipFor(n)}`; }).join("\n") + "\nUse the traveler notes for practical tips (when to go, what to look for, what to skip), in your own words." : "" : "";
  const nG = Math.max(4, Math.ceil(main.length / 4)), groups = Array.from({ length: nG }, () => []); main.forEach((x, i) => groups[i % nG].push(x));
  const list = xs => xs.map(n => '"' + n + '"').join(", ");
  const parts = [
    { ask: 'For this request return ONLY {"city","country","starts","gettingAround","basics"}, with 8 phrases. Leave out "sites", "farther" and "restaurants" (places to eat come from the map).' + (vg && (vg.getAround || vg.staySafe) ? "\n\nTraveler notes from Wikivoyage to base gettingAround and safety on:\nGet around: " + vg.getAround.slice(0, 1200) + "\nStay safe: " + vg.staySafe.slice(0, 800) : ""), size: 4000,
      ok: j => j && j.city && j.starts && (j.starts.hotel || []).filter(okLL).length >= 1 && j.basics && (j.gettingAround || []).length >= 2 },
    ...groups.filter(g => g.length).map(g => ({ names: g.map(x => x.name), ask: `For this request return ONLY {"sites":[...]} with full details for exactly these ${g.length} main sights and no others, using these exact names: ${list(g.map(x => x.name))}.${facts(g.map(x => x.name))}`, size: 3000 * g.length,
      ok: j => j && (j.sites || []).filter(x => okLL(x) && x.guide).length >= g.length - 1 })),
    ...(quick.length ? [{ optional: true, names: quick, ask: `For this request return ONLY {"sites":[...]} with exactly these ${quick.length} quick sights ("quick": true, minutes 10) and no others, using these exact names: ${list(quick)}.${facts(quick)}`, size: 1000 * quick.length,
      ok: j => j && (j.sites || []).filter(okLL).length >= Math.max(1, quick.length - 2) }] : []),
    ...(far.length ? [{ optional: true, names: far, ask: `For this request return ONLY {"farther":[...]} with exactly these ${far.length} day trips and no others, using these exact names: ${list(far)}.${facts(far)}`, size: 3000 * far.length,
      ok: j => j && (j.farther || []).filter(okLL).length >= Math.max(1, far.length - 1) }] : [])
  ];
  const got = parts.map(() => 0), tell = () => show(17 + got.reduce((a, b) => a + b, 0) / parts.length * 72, "Writing the stories", 89);
  tell();
  const res = await Promise.all(parts.map((p, i) => ask(p.ask, "part", p.ok, ({ text }) => { got[i] = Math.min(0.97, text.length / p.size); tell(); }, i > 0).then(j => { got[i] = 1; tell(); return j; },
    // Quick sights and day trips add to a guide but aren't needed for it: if they won't come back, the guide goes ahead without them.
    e => { if (!p.optional || /allowance|used up/i.test((e && e.message) || "")) throw e; got[i] = 1; tell(); console.info("Guide built without its " + (p.ask.includes('"farther"') ? "day trips" : "quick sights") + " for " + label); return {}; })));
  const quickSet = new Set(quick.map(keyOf));
  const info = res[0], byName = new Map(main.map(x => [keyOf(x.name), x]));
  const seen = new Set(), sites = [], farther = [];
  const near = (a, b) => a === b || (a.length > 4 && b.length > 4 && (a.includes(b) || b.includes(a)));
  const only = (xs, names) => { // the places that were asked for, in case the AI added extras
    const ks = names.map(keyOf), good = (xs || []).filter(x => x && ks.some(k => near(keyOf(x.name), k)));
    return good.length >= names.length - 1 ? good.slice(0, names.length) : (xs || []).slice(0, names.length);
  };
  res.slice(1).forEach((j, n) => { const nm = parts[n + 1].names; if (j.sites) j.sites = only(j.sites, nm); if (j.farther) j.farther = only(j.farther, nm); });
  for (const j of res.slice(1)) {
    for (const x of j.sites || []) {
      const k = keyOf(String((x && x.name) || "").replace(/&/g, " and ")); if (!k || seen.has(k)) continue; seen.add(k); x.id = k.replace(/ /g, "-");
      const pl = byName.get(k); if (pl) { x.mustSee = !!pl.mustSee; x.kind = pl.kind === "local" ? "local" : "touristy"; x.quick = false; }
      if (quickSet.has(k)) x.quick = true;
      const gx = grounded && [...grounded.keys()].find(n => grounded.get(n).real && (keyOf(n) === k || nameMatch(n, x.name))); if (gx) { const g = grounded.get(gx); if (g.lat != null) { x.lat = g.lat; x.lng = g.lng; } x.onMap = true; }
      sites.push(x);
    }
    for (const x of j.farther || []) { const k = keyOf(String((x && x.name) || "").replace(/&/g, " and ")); if (!k || seen.has(k)) continue; seen.add(k); x.id = k.replace(/ /g, "-"); farther.push(x); }
  }
  const order = k => { const i = main.findIndex(x => keyOf(x.name) === k); return i < 0 ? 99 : i; };
  sites.sort((x, y) => (x.quick ? 1 : 0) - (y.quick ? 1 : 0) || order(x.id.replace(/-/g, " ")) - order(y.id.replace(/-/g, " ")));
  farther.forEach(x => { const gx = grounded && [...grounded.keys()].find(n => grounded.get(n).real && nameMatch(n, x.name)); if (gx) { const g = grounded.get(gx); if (g.lat != null) { x.lat = g.lat; x.lng = g.lng; } x.onMap = true; } });
  if (grounded) {
    const all = sites.concat(farther), gOf = x => { const gx = [...grounded.keys()].find(n => keyOf(n) === keyOf(x.name) || nameMatch(n, x.name)); return gx ? grounded.get(gx) : null; };
    const osm = await osmDetails(all.map(x => (gOf(x) || {}).osm));
    all.forEach(x => addRealDetails(x, gOf(x), vg, osm));
  }
  // Anything the writer returned that wasn't one of the confirmed places is left out.
  const keep = xs => { if (!grounded) return xs; const lost = xs.filter(x => x.onMap !== true); if (lost.length) console.info("Kairoute left out written places that didn't match a checked place: " + lost.map(x => x.name).join("; ")); return xs.filter(x => x.onMap === true); };
  return Object.assign({}, info, { sites: keep(sites), farther: keep(farther), grounded: !!grounded }, cityArea ? { area: cityArea } : {});
}
// Real-world check for an AI-written city, against OpenStreetMap (the open world map):
// every sight is looked up by name; found ones get the map's exact location, ones the map can't find
// are left out. Restaurants always come from the map itself (real places near the stops), never from
// the AI. The checked guide is what gets saved and shared.
const EATS_V = 4;
// The guide's local knowledge, applied only to real places: it sorts the restaurants found on the map and
// Wikivoyage by reputation, and says what each serves and why go. It can't add a place: any name it
// returns that isn't on the list is ignored.
async function rankEats(raw, label) {
  const list = (raw.restaurants || []).filter(r => r.onMap);
  if (!aiReady() || list.length < 3) return;
  const lines = list.map((r, i) => `${i + 1}. ${r.name}${r.cuisine && r.cuisine !== "Restaurant" ? " (" + r.cuisine + ")" : ""}${r.recommended ? " [recommended on Wikivoyage]" : ""}`).join("\n");
  const prompt = `You are a well-travelled local food guide for ${label}. Below are real places to eat near the sights, numbered. Using what you know about each place's reputation, return ONLY JSON {"eats":[{"n":number,"cuisine":"Seafood, Tex-Mex, Thai, Café, BBQ...","style":"local favorite" | "classic" | "casual" | "upscale" | "quick bite","price":"$" | "$$" | "$$$","top":true|false}]} for every place you can describe. "top": true only for about the 10 places locals and visitors rate best, and only when you actually know the place. If you don't know a place, give only its likely cuisine from the name and top false. Never add places that aren't on the list.\n\n${lines}`;
  try {
    const r = await sample(prompt, { modelTier: "part" }); const j = parseJSON(r.text || "");
    (j && Array.isArray(j.eats) ? j.eats : []).forEach(e => { const x = list[(+e.n || 0) - 1]; if (!x) return;
      if (e.cuisine && (!x.cuisine || x.cuisine === "Restaurant")) x.cuisine = String(e.cuisine).slice(0, 40);
      if (e.style) x.style = String(e.style).slice(0, 20); if (e.price && !x.price) x.price = String(e.price).slice(0, 4);
      x.top = !!e.top; // Only the ranking and cuisine come from AI. Its descriptions could state things that aren't true (a view that isn't there), so the shown text stays factual: map data or traveler notes.
      x.kind = /local|casual|quick/.test(x.style || "") ? "local" : x.kind; });
    list.sort((a, b) => (b.top ? 2 : 0) + (b.recommended ? 1 : 0) - ((a.top ? 2 : 0) + (a.recommended ? 1 : 0)));
    raw.restaurants = list.concat((raw.restaurants || []).filter(r => !r.onMap));
  } catch (e) { /* ranking is a bonus: the real list stands without it */ }
}
async function realPlaces(raw, label) {
  if (!freeAI || !raw) return raw;
  const realEats = (raw.restaurants || []).length && raw.restaurants.every(r => r.onMap);
  // eatsV: bump when the way places to eat are chosen improves; older guides get new restaurants (no AI needed).
  if (raw.verified >= 2 && raw.grounded && realEats && raw.startsOk >= STARTS_V && raw.eatsV === EATS_V) return raw;
  const okLL = x => x && x.name && KEngine.fin(numV(x.lat)) && KEngine.fin(numV(x.lng));
  const pos = x => ({ lat: numV(x.lat), lng: numV(x.lng) });
  const post = (path, body) => fetch(freeAI.url + path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }).then(r => r.ok ? r.json() : null).catch(() => null);
  const sites = (raw.sites || []).filter(okLL), far = (raw.farther || []).filter(okLL);
  const lats = sites.map(x => numV(x.lat)).sort((a, b) => a - b), lngs = sites.map(x => numV(x.lng)).sort((a, b) => a - b);
  const center = { lat: lats[lats.length >> 1], lng: lngs[lngs.length >> 1] };
  if (!raw.grounded) {
    const items = sites.concat(far), g = await groundNames(items.map(x => x.name), label, new Set(far.map(x => x.name)));
    if (!g) return raw; // lookup unavailable right now: try again next time rather than guess
    items.forEach(x => { const r = g.get(x.name); x.onMap = !!(r && r.real); if (r && r.lat != null) { x.lat = r.lat; x.lng = r.lng; } });
    raw.sites = (raw.sites || []).filter(x => x.onMap !== false); raw.farther = (raw.farther || []).filter(x => x.onMap !== false);
    raw.grounded = true;
  }
  // Start points (hotels, ports, airports, stations) get checked too: a hotel area named after a sight
  // goes to that sight; others are looked up by name; anything still far off moves to the city centre.
  let open = false;
  { const ss = (raw.sites || []).filter(okLL), la2 = ss.map(x => numV(x.lat)).sort((a, b) => a - b), ln2 = ss.map(x => numV(x.lng)).sort((a, b) => a - b);
    const mid = ss.length ? { lat: la2[la2.length >> 1], lng: ln2[ln2.length >> 1] } : null;
    if (mid && raw.starts) {
      const all = []; for (const k of Object.keys(raw.starts)) (raw.starts[k] || []).filter(okLL).forEach(p => all.push([k, p]));
      const lookup = all.filter(([k, p]) => !ss.some(x => nameMatch(x.name, p.name) || keyOf(p.name).includes(keyOf(x.name))));
      const g = lookup.length ? await groundNames(lookup.map(([, p]) => p.name), label, new Set(lookup.filter(([k]) => k === "airport" || k === "cruise").map(([, p]) => p.name))) : null;
      // Dec 30 (E205): a map lookup that gave no answer just then (it failed, or too few names came back) left a fresh guide's
      // own pier, airport and station spots as written, unmarked, and its days were planned from them; and a name the lookup
      // didn't answer was taken as not found, and never looked up again. Now a pier, airport or station of a guide never placed
      // before, with no answer for it, is placed only by the app's own known terminals, else unplaced (the day asks), and the
      // guide's start points aren't counted as checked, so they are looked up again. A guide placed before keeps its places as
      // they were until an answer comes (being offline never unplaces anything).
      const fresh = !(raw.startsOk > 0), said = p => { const r = g && g.get(p.name); return !!(r && r.answered); };
      if (lookup.length && !g && !fresh) return raw; // placed before, and the map lookup is unavailable right now: check again next time rather than guess
      for (const [k, p] of all) {
        const site = ss.find(x => nameMatch(x.name, p.name) || keyOf(p.name).includes(keyOf(x.name)));
        // A cruise port or airport is often in another town, far from the city it serves (Civitavecchia is 70 km from
        // Rome, Piraeus 10 km from Athens, Livorno 90 km from Florence): it is never moved to the city centre. Its real
        // spot is looked up; if nothing sure is found, it is marked unknown and the day isn't planned from a guess
        // (a ship day planned from central Rome walked to the Colosseum in 21 minutes, Nov 14).
        // No answer for this one: a hotel area is placed as with none found (far off, it goes to the centre and says so); a
        // pier, airport or station only on a guide never placed before.
        if (lookup.some(([, q]) => q === p) && !said(p)) { open = true; if (fresh || !(k === "airport" || k === "cruise" || k === "station")) placeStart(k, p, site, null, mid); continue; }
        placeStart(k, p, site, g && g.get(p.name), mid);
      }
    } }
  raw.startsOk = open ? (raw.startsOk || 0) : STARTS_V;
  const main = (raw.sites || []).filter(x => okLL(x) && !x.quick), must = main.filter(x => x.mustSee);
  const pts = main.slice(0, 14).map(pos);
  const pl = pts.length ? await post("/places", { pts, r: 700 }) : null;
  if (pl && Array.isArray(pl.places)) {
    const seen = new Set(), score = p => (p.cuisine ? 2 : 0) + (p.hours ? 1 : 0) + (p.web ? 1 : 0) + Math.min(6, p.tags) / 3 + (p.amenity === "restaurant" ? 1 : 0);
    const good = pl.places.filter(p => !(typeof KEngine !== "undefined" && KEngine.notPublicEat && KEngine.notPublicEat(p)) && p.amenity !== "bar" && !(p.amenity === "fast_food" && !p.cuisine) && !seen.has(keyOf(p.name)) && seen.add(keyOf(p.name))).sort((a, b) => score(b) - score(a));
    const pick = []; // the best few near each stop, so every part of the city has somewhere to eat
    for (const sct of main) good.filter(p => hav(p, pos(sct)) <= 0.5 && !pick.includes(p) && !pick.some(q => hav(q, p) < 0.03)).slice(0, 5).forEach(p => pick.push(p));
    const vg = await voyageFor(label);
    // Places travelers recommend on Wikivoyage come first. When the map knows the same place, use the map's
    // location and details and add the travelers' notes; otherwise use the listing's own location.
    const nearStops = p => main.some(sct => hav(pos(sct), p) <= 0.6);
    let recs = 0;
    for (const l of (vg ? vg.listings : []).filter(l => l.type === "eat" || l.type === "drink")) {
      if (recs >= 25) break;
      const mp = good.find(p => nearStops(p) && (nameMatch(l.name, p.name) || nameMatch(p.name, l.name)));
      const note = l.content || "Recommended by travelers on Wikivoyage.";
      if (mp) { Object.assign(mp, { voyage: note, price: l.price || mp.price, web: mp.web || l.url, hours: mp.hours || l.hours }); const i = pick.indexOf(mp); if (i >= 0) pick.splice(i, 1); pick.unshift(mp); recs++; }
      else if (KEngine.fin(l.lat) && KEngine.fin(l.lng) && nearStops(l) && !pick.some(p => nameMatch(p.name, l.name))) { pick.unshift({ name: l.name, lat: l.lat, lng: l.lng, amenity: l.type === "drink" ? "pub" : "restaurant", cuisine: "", hours: l.hours, web: l.url, voyage: note, price: l.price }); recs++; }
    }
    const nice = t => String(t || "").split(/[;,]/)[0].replace(/_/g, " ").replace(/^\w/, c => c.toUpperCase());
    raw.restaurants = pick.slice(0, 60).map(p => {
      const by = main.slice().sort((a, b) => hav(pos(a), p) - hav(pos(b), p))[0];
      return { name: p.name, lat: +(+p.lat).toFixed(5), lng: +(+p.lng).toFixed(5), kind: must.some(m => hav(pos(m), p) <= 0.2) ? "touristy" : "local", cuisine: nice(p.cuisine) || (p.amenity === "cafe" ? "Café" : p.amenity === "pub" ? "Pub" : "Restaurant"), price: p.price ? String(p.price).slice(0, 60) : "",
        why: p.voyage ? p.voyage.slice(0, 260) + " (Wikivoyage)" : `A real ${p.amenity === "cafe" ? "café" : p.amenity === "pub" ? "pub" : "place to eat"} a short walk from ${by ? by.name : "your stops"}${p.hours ? ". Hours listed: " + p.hours : ""}. Check it's open before you go.`, onMap: true, recommended: !!p.voyage };
    });
    await rankEats(raw, label);
    raw.verified = 2; raw.eatsV = EATS_V;
  } else raw.restaurants = (raw.restaurants || []).filter(r => r.onMap); // no map answer now: eat near a stop, and look again next time
  return raw;
}
// Cities written before the map check get checked once, in the background.
async function checkSavedCities() {
  for (const k of Object.keys(cities)) {
    const c = cities[k]; if (!c || !c.ai) continue;
    if (c.grounded && c.gv === GUIDE_V && (c.sites || []).some(x => x.sources && x.sources.length)) { if (!(c.restaurants || []).length || !(c.startsOk >= STARTS_V) || c.eatsV !== EATS_V) { try { await realPlaces(c, c.city); if ((c.restaurants || []).length) { save(); if (typeof render === "function" && view !== "tour") render(); } } catch (e) {} } continue; }
    // Written before places and facts were checked: set it aside so it's rebuilt (one tap) with real places and facts.
    delete cities[k]; trip.days.forEach(x => { if (x.cityKey === k) { x.cityKey = null; x.selected = null; } });
    save(); if (typeof render === "function" && view !== "tour") render();
  }
}
// Finished guides are kept on Kairoute's AI helper, so each city is written only once and opens in seconds after that.
// Bump when the way guides are checked improves: older AI guides are then rebuilt with the better check.
const GUIDE_V = "v9";
function guideCacheKey(d) {
  return [GUIDE_V, keyOf(d.destination), d.event ? keyOf(d.event) : "", d.type === "port" ? "port" : "", ((trip.prefs && trip.prefs.interests) || []).slice().sort().join(","), P().lang, P().access].join("|");
}
async function cachedGuide(d) {
  if (!freeAI) return null;
  // Maintenance: a city named in kairoute.rebuild is written fresh once (its new guide then replaces the saved one).
  try { const rb = JSON.parse(localStorage.getItem("kairoute.rebuild") || "[]"), k = keyOf(d.destination); if (rb.includes(k)) { localStorage.setItem("kairoute.rebuild", JSON.stringify(rb.filter(x => x !== k))); return null; } } catch (e) {}
  try { const r = await fetch(freeAI.url + "/guide?k=" + encodeURIComponent(guideCacheKey(d)), { cache: "no-store" }); if (!r.ok) return null; const j = await r.json(); return j && Array.isArray(j.sites) && j.sites.length ? j : null; } catch (e) { return null; }
}
function keepGuide(d, raw) {
  if (!freeAI) return;
  try { fetch(freeAI.url + "/guide", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ k: guideCacheKey(d), guide: raw }) }).catch(() => {}); } catch (e) {}
}
async function buildAllGuides() {
  const todo = [];
  trip.days.forEach(d => { if (!noShore(d) && !cityFor(d) && d.destination && !todo.some(x => keyOf(x.destination) === keyOf(d.destination))) todo.push(d); });
  if (!aiReady() && !freeAI && navigator.onLine !== false) { freeAIReady = findFreeAI(); await helperKnown(); }   // look for the helper again: it was not found when the app opened
  // The helper's address could not be found (opened with no signal): the trip is saved and the traveler is told
  // plainly, never left with empty days and no word (first-time traveler walk, Nov 22).
  if (!aiReady() && !freeAI) { if (todo.length) { todo.forEach(d => { srcUnreached[keyOf(d.destination)] = true; }); aiError = notFoundMsg(todo.map(d => d.destination), buildAgain(todo.length)); busy = null; render(); } return; }
  aiError = ""; const missed = [];
  for (let i = 0; i < todo.length; i++) {
    busy = { prefix: `${i + 1} of ${todo.length}: `, text: `${i + 1} of ${todo.length}: starting ${todo[i].destination}…` }; render();
    const ok = await generateCity(todo[i], true);
    if (!ok && aiReady()) { aiError = "Stopped at " + todo[i].destination + ". Tap Build again to carry on."; break; }
    if (!ok) missed.push(todo[i].destination);
  }
  // Without the AI writer each place is built from its sources on its own: one that can't be found doesn't stop the rest.
  if (missed.length) aiError = notFoundMsg(missed, buildAgain(missed.length));
  busy = null; render();
}
// What the stay field says once the place is found (R-38): which place, and how sure: by its name, at its door, or
// only its street (the number not on the map), never more than the map said.
function stayFoundLine(L) {
  if (L.how === "street") return "Found the street on the map, not number " + esc((L.nums || []).join(" ") || "you typed") + ": your days start from " + esc(L.name) + ". Add a nearby landmark for the exact door.";
  if (L.how === "door") return "Found on the map: " + esc(L.name) + ".";
  return "Found on the map: " + esc(L.name) + ".";
}
async function geocodeLodging(d, byField) { // byField: Find it pressed by the hotel field on the Trip page, which then says the progress
  const k = cityKeyFor(d) || keyOf(d.destination);
  const L = trip.lodging[k];
  if (!L) return;
  // R-38: an empty box says what to type; a search that can't be reached says so (never "couldn't find").
  if (!String(L.name || "").trim()) { if (window.__kairoutePlant === "stay-empty-silent") return; L.miss = "Type your hotel's name, or its street and house number, then tap Find it."; L.failed = false; render(); if (window.__kairoutePlant !== "stay-empty-nofocus") { const f = document.getElementById("f-lname"); if (f) f.focus(); } return; }
  if (!aiReady()) { // no AI: the map's own search finds the hotel by name
    busy = { text: "Finding " + L.name + "…", stay: byField ? k : "" }; render();
    const typed = L.name, h = await findHotelNoAI(typed, d); busy = null;
    // R-38: found by name, at its door, or (a short street only) on its street, and the screen says which; else said plainly.
    L.failed = !!(!h || h.failed) && window.__kairoutePlant !== "stay-down-as-none";
    if (h && KEngine.fin(h.lat)) { delete L.miss; L.ll = { lat: h.lat, lng: h.lng }; L.typed = typed; L.name = h.name; L.how = h.how; L.nums = h.nums || []; aiError = ""; save(); }
    else { L.ll = null; L.how = ""; L.typed = typed; aiError = ""; L.miss = L.failed ? "The map search didn't answer" + (navigator.onLine === false ? " (no internet connection)" : " just now") + ", so " + (nonLatin(typed) ? "that address" : "\u201c" + typed + "\u201d") + " isn't placed on the map yet. Tap Find it again in a minute." : "I couldn't find " + (nonLatin(typed) && window.__kairoutePlant !== "stay-script-garble" ? "that address" : "\u201c" + typed + "\u201d") + " in " + bareName(d.destination) + " on the map. Try the name on your booking, or the street and house number. " + (() => { const f = lodgingFor(d, cityFor(d)); return f && f.name ? "Until then your days start from " + f.name + "." : ""; })(); }
    render(); return;
  }
  busy = { text: "Finding " + L.name + "…", stay: byField ? k : "" }; render();
  try {
    const { text } = await sample(`Give the coordinates of "${L.name}" in or near ${d.destination}. Reply ONLY with JSON {"name": string, "lat": number, "lng": number}.`, { modelTier: "quick" });
    const j = parseJSON(text);
    if (!KEngine.fin(j.lat) || !KEngine.fin(j.lng)) throw 0;
    L.ll = { lat: +j.lat, lng: +j.lng }; L.name = j.name || L.name;
    busy = null; save(); render();
  } catch (e) { busy = null; if (byField) { L.ll = null; L.how = ""; L.typed = L.name; L.failed = false; L.miss = "Couldn't find that place. Try adding the street or neighborhood."; } else aiError = "Couldn't find that place. Try adding the street or neighborhood."; render(); } // by the field, said by the field (E221), as the map search's answer is
}
async function buildTripFromText(text, opt) {
  if (!aiReady() || !text.trim()) return;
  const imgs = wiz && wiz.images && wiz.images.length ? wiz.images.map(x => x.blob) : null;
  busy = { text: "Reading your trip…" }; aiError = ""; render();
  const prompt = `Turn this traveler's trip description into a day-by-day itinerary for a self-guided tour app.

Trip description:
"""${text}"""
${imgs ? "Photos of the traveler's itinerary, booking confirmations or tickets are attached. Read every date, city, port, arrival and departure time, flight, train and hotel from them; they take priority over the description, and their times are not estimated." : ""}
${wiz && wiz.hotels ? "Where they are staying: " + wiz.hotels : ""}
${wiz && (wiz.cruiseLine || wiz.ship) ? "Cruise: " + [wiz.cruiseLine, wiz.ship, wiz.sail ? "sailing " + wiz.sail : ""].filter(Boolean).join(", ") + ". If you know this ship's published itinerary for that sailing, use its ports and times; otherwise use the cruise line's typical itinerary for that route." : ""}

First write one line that starts with STOPS: and lists, in order, every city, port, island or event place where the traveler stays, docks or arrives (not the sights or towns they visit on a day trip from there, which go in that day's want), as mentioned or shown in the photos, separated by " > ", followed by the count, for example "STOPS: Athens > Mykonos > Santorini > Rome (3 ports)". If the traveler names a cruise ship, then write one line "SHIP: <cruise line>|<ship name>", for example "SHIP: Princess Cruises|Sun Princess". Then write one line per day, nothing else, in exactly this format with | between fields:
DAY|date YYYY-MM-DD|destination|type|mode|time HH:MM|portArrive HH:MM|allAboard HH:MM|tender yes/no|lodging|estimated yes/no|want
type is one of arrival, land, embark, port, sea, departure. mode is flight, train, ferry, ship or car. Leave a field empty when it doesn't apply, but keep the | separators. No JSON, no commentary.
Rules:
- Only the days the traveler describes: when they describe one day (for example a single port stop of their cruise), the itinerary is that one day. Never add days, ports or cities they didn't mention or show.
- A traveler who is on a cruise and names a place the ship visits on a date (for example "on the Sun Princess to Naples on July 12") has a "port" day there. Use "embark" only for the city where they say the cruise starts or they board, and "arrival" with mode ship only where it ends.
- One entry per day per city. On a day you travel between two cities, make two entries with the same date: a "departure" in the first city and an "arrival" in the second, with the mode used (flight, train, or car for a drive or bus).
- First day in a city reached by plane, train, car or by getting off a cruise: "arrival" with mode and time = arrival time. Last day when leaving: "departure" with mode and time = departure time. Days in between: "land". A trip that is just one city or one event day is fine: use "land" days.
- The day a cruise leaves: "embark" in the departure city with allAboard. Flying in and boarding the same day: an "arrival" (mode flight, time) and an "embark" with the same date. Getting off the cruise and flying or taking a train home the same day: an "arrival" (mode ship, time off the ship) and a "departure" (mode, time) with the same date. Each stop: "port" with portArrive and allAboard (30 minutes before sailing). Days with no stop: "sea". A cruise that ends in a city: the next day there is an "arrival" with mode ship and time when passengers get off (usually 07:00-08:00).
- Every place on your STOPS line must appear in the days, in order. When photos or a pasted itinerary are given, copy their ports, dates and times exactly and never add or invent a port. Only if the traveler names no ports but gives a number (for example "9 destinations") choose that many realistic ports and mark them estimated; the count may include the city where the cruise ends.
- A port the ship visits twice on different days (for example two stops in Crete) gets two "port" days.
- If the traveler doesn't name the ports, choose a realistic route and use real port names; mark them estimated.
- If dates are missing, start on the first Monday at least 60 days from ${new Date().toISOString().slice(0, 10)}. If times are missing, use typical ones (flights arrive 10:30, leave 15:00; ports 08:00 to 17:00).
- "lodging": the hotel name if given, else empty. "estimated": yes for anything you chose or are not sure of.
- "want": the sights, ruins, towns or areas the traveler says they want to see or visit on that day, in their own words, separated by ";" (for example "Pompeii; Sorrento" for "in Naples we want to see Pompeii and Sorrento"). A place they will visit from a port or city as a day trip is a want of that day, never a day or port of its own. Only places the traveler named; empty when they named none. Never add places they didn't name.
- A ship's port times: use the times the traveler gives or the photos show. Otherwise, only if you know that ship's published times for that port and date, use them; else use typical times and mark the day estimated yes.
- Use the common English city name, and for gateway ports add the big city in brackets, e.g. "Civitavecchia (Rome)".`;
  try {
    const say = t => { if (busy) { busy.text = t; updateBusy(); } };
    const lineCount = t => (t.match(/^DAY\|/gm) || []).length;
    let r = await sample(prompt, { modelTier: "complex", purpose: "trip", ...(imgs ? { images: imgs } : {}), onText: ({ text }) => say("Laying out your days… " + lineCount(text) + " so far") });
    let out = r.text || "";
    // Long trips can run past one answer: keep asking for the rest until it's complete.
    for (let k = 0; k < 4 && r.truncated; k++) {
      const lines = out.split("\n").filter(l => /^DAY\|/.test(l)); const last = lines[lines.length - 1] || "";
      out = lines.slice(0, -1).join("\n") + "\n" + (out.match(/^STOPS:.*$/m) || [""])[0];
      r = await sample(prompt + `\n\nYou already wrote these days:\n${lines.slice(0, -1).join("\n")}\nContinue with the next day after them (redo this one if incomplete: ${last}). Write only DAY lines.`, { modelTier: "complex", purpose: "trip", ...(imgs ? { images: imgs } : {}), onText: ({ text }) => say("Laying out your days… " + (lines.length - 1 + lineCount(text)) + " so far") });
      out += "\n" + (r.text || "");
    }
    let days = parseDayLines(out);
    // Check every stop the traveler named made it in; if not, ask once for a corrected full list.
    const stopsLine = (out.match(/^STOPS:(.*)$/m) || [, ""])[1];
    const named = stopsLine.replace(/\([^)]*ports?[^)]*\)\s*$/i, "").split(">").map(x => x.trim()).filter(Boolean);
    const NUMW = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15 };
    const mm0 = String(text).toLowerCase().match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen)\s+(?:different\s+)?(?:ports?|destinations?|stops?|islands?|ports of call)\b/);
    // "9 destinations" often counts the city where the cruise ends, so only hold the AI to the count when nothing was attached.
    const want = mm0 && !imgs ? (NUMW[mm0[1]] || +mm0[1]) : 0;
    const missingNames = () => named.filter(n => { const k = keyOf(n.replace(/\(.*\)/, "")); return k && !days.some(dd => keyOf(dd.destination).includes(k) || k.includes(keyOf(dd.destination.replace(/\(.*\)/, ""))) || (dd.wants || []).some(w => keyOf(w).includes(k) || k.includes(keyOf(w)))); });
    let miss = missingNames(), ports = days.filter(x => x.type === "port").length;
    const shortOf = () => want && ports + 1 < want;
    if (days.length && (miss.length || shortOf())) {
      say("Double-checking every stop…");
      const fix = await sample(prompt + `\n\nA first draft missed ${miss.length ? "these stops: " + miss.join(", ") : ""}${miss.length && want ? " and " : ""}${want && ports < want ? `ports (it had ${ports}, the traveler said ${want})` : ""}. Here is the draft:\n${out.split("\n").filter(l => /^DAY\|/.test(l)).join("\n")}\nWrite the complete corrected list: the STOPS line, then every DAY line for the whole trip.`, { modelTier: "complex", purpose: "trip", ...(imgs ? { images: imgs } : {}) });
      const fixed = parseDayLines(fix.text || "");
      if (fixed.length >= days.length && !fix.truncated) { days = fixed; miss = missingNames(); ports = days.filter(x => x.type === "port").length; }
    }
    if (!days.length) throw new Error("none");
    // Ship times the traveler didn't give (no times in their words, no photos) are the AI's guess: always marked
    // estimated, so the day says to check them against the cruise documents (Richard's Naples test: wrong dock times
    // shown as if they were real).
    const gaveTimes = !!imgs || /\b\d{1,2}(:\d\d)?\s*(am|pm|a\.m\.|p\.m\.)|\b\d{1,2}[:.h]\d\d\b/i.test(text);
    if (!gaveTimes) days.forEach(dd => { if (dd.type === "port" || dd.type === "embark") dd.estimated = true; });
    const lodging = {};
    days.forEach(dd => { if (dd._lodging && !lodging[keyOf(dd.destination)]) lodging[keyOf(dd.destination)] = { idx: "custom", name: dd._lodging, ll: null }; delete dd._lodging; });
    const prefs = wiz ? { pace: wiz.pace, walk: wiz.walk, interests: wiz.interests.slice(), travelers: wiz.travelers, access: wiz.access, party: wiz.party, lang: wiz.lang, voice: wiz.voice } : P();
    if (prefs.pace === "relaxed") days.forEach(x => { if (x.type === "land") x.hours = 6.5; });
    if (prefs.pace === "packed") days.forEach(x => { if (x.type === "land") x.hours = 10; });
    const shipM = out.match(/^SHIP:\s*([^|\n]*)\|([^\n]+)$/m), ship = shipM ? { line: shipM[1].trim(), name: shipM[2].trim() } : wiz && wiz.ship ? { line: wiz.cruiseLine || "", name: wiz.ship } : null;
    trip = { id: "t" + Date.now(), ...(ship && ship.name ? { ship } : {}), name: (wiz && wiz.name) || "", active: 0, sourceText: String(text).slice(0, 4000), portCheck: (want && ports + 1 < want) || miss.length ? { expected: want || ports, got: ports, missing: miss } : null, style: wiz ? wiz.style : (trip.style || "mix"), prefs, lodging, days, sample: false };
    if (!trip.name) trip.name = tripName(trip);
    wiz = null; busy = null; tripText = ""; save(); view = "trip"; render(); toTop();
  } catch (e) { busy = null; aiError = aiErrorText(e, "Your itinerary"); render(); return; }
  // The city guides start straight away (most come ready-made from the shared cache), so the traveler never has to
  // tap "Build the guides" before a day plan appears.
  if (!(opt && opt.noGuides)) await buildAllGuides();
}
function normPicks(a) { return Array.isArray(a) ? a.filter(x => x && x.t).slice(0, 4).map(x => ({ k: PICK_KINDS[x.k] ? x.k : "spot", t: String(x.t) })) : []; }
const PICK_KINDS = { spot: ["Where to look", "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z|M12 12.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"], timing: ["Timing tip", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z|M12 7v5l3 2"], story: ["The story guides tell", "M4 5h11a3 3 0 0 1 3 3v12H7a3 3 0 0 1-3-3z|M18 8h2v12h-2"], taste: ["Local taste", "M7 3v8a3 3 0 0 0 6 0V3|M10 3v18|M17 3c-2 2-2 6 0 8v10"] };
const pickPromise = {};
async function getPicks(site, city) {
  if (!aiReady() || pickPromise[site.id]) return;
  pickPromise[site.id] = true; renderGuideOnly();
  try {
    const r = await sample(`You are a professional licensed tour guide in ${city.city}${city.country ? ", " + city.country : ""} with 20 years of experience. For ${site.name}, give the 3 insider extras you share with your private clients at this stop. Each has "k" ("spot" = where to stand or a hidden detail, "timing" = when to go or how to beat lines, "story" = the anecdote guides tell, "taste" = nearby local food or drink) and "t" (one or two specific sentences). Write "t" in ${P().lang}. Reply with JSON only: {"picks":[{"k":"","t":""}]}`, { modelTier: "default" });
    const txt = typeof r === "string" ? r : (r && (r.text || r.content)) || "";
    const j = JSON.parse(String(txt).replace(/^[^{]*/, "").replace(/[^}]*$/, ""));
    site.picks = normPicks(j.picks); save();
  } catch (e) { aiError = "The guide's tips didn't come back. Try again in a moment."; }
  pickPromise[site.id] = false; renderGuideOnly();
}
function picksBlock(s, compact) {
  const pk = s.picks || [];
  if (!pk.length) return s.quick ? "" : (aiReady() ? `<div class="picks"><div class="pickhead"><span class="badge">PRO</span><b>Pro guide's tips</b></div><button class="btn ghost small" data-act="picks" data-id="${esc(s.id)}" ${pickPromise[s.id] ? "disabled" : ""}>${pickPromise[s.id] ? "Asking the guide…" : "Get the pro guide's tips"}</button></div>` : "");
  const ic = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${d.split("|").map(x => `<path d="${x}"/>`).join("")}</svg>`;
  return `<div class="picks"><div class="pickhead"><span class="badge">PRO</span><b>Pro guide's tips</b></div>
    <ul>${pk.map(x => `<li><span class="pic">${ic(PICK_KINDS[x.k][1])}</span><span><span class="pk">${PICK_KINDS[x.k][0]}</span>${esc(x.t)}</span></li>`).join("")}</ul></div>`;
}
async function goDeeper(site, city) {
  if (!aiReady()) return;
  const k = site.id; deeper[k] = { text: "", loading: true }; renderGuideOnly();
  try {
    await sample(`You are a warm, expert tour guide speaking to a traveler standing at ${site.name} in ${city.city}${city.country ? ", " + city.country : ""}. They already heard this introduction:\n"${site.guide}"\n\nContinue the tour with about 300 more words of spoken narration they haven't heard: deeper history, a surprising story or legend, how locals see the place, and one insider tip for visiting (best time, hidden corner, or etiquette).${faithNote()}${themeNote()} Plain paragraphs, no headings or lists, no markdown.`, {
      modelTier: "default", onText: ({ text }) => { deeper[k].text = text; const el = document.getElementById("deep-" + k); if (el) el.innerHTML = paras(text); }
    });
    deeper[k].text = faithStrip(deeper[k].text, site.guide + " " + (site.summary || ""), bibleSite(site)); deeper[k].loading = false; renderGuideOnly();
  } catch (e) { deeper[k] = { text: deeper[k].text || "", loading: false, error: "The guide couldn't continue right now. Try again in a moment." }; renderGuideOnly(); }
}
// ---- Ask your guide ----
// Questions like you'd ask a real guide, about a stop or about the day. Answers are built only from what the
// app knows for sure (the stop's guide and facts, today's plan, real nearby places) plus well-established
// knowledge, in plain words with no filler. When there's no reliable answer, the guide says so kindly.
// Offline, the question is saved and answered automatically when the connection is back.
const ASK_STORE = "kairoute.asks", ASK_DAILY = 40;
let askState = (() => { try { return JSON.parse(localStorage.getItem(ASK_STORE) || "{}"); } catch (e) { return {}; } })();
askState.pending = askState.pending || []; askState.log = askState.log || {};
Object.assign(answers, askState.log);
let askNotice = "";
const askSave = () => { try { askState.log = {}; for (const k in answers) if (answers[k] && !answers[k].loading) askState.log[k] = answers[k]; localStorage.setItem(ASK_STORE, JSON.stringify(askState)); } catch (e) {} };
function askContext(site, city, d) {
  const lines = [`City: ${city.city}${city.country ? ", " + city.country : ""}. Date: ${d.date || "unknown"}. Local time now: ${new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}.`];
  let plan = null; try { plan = buildPlan(d); } catch (e) {}
  if (plan && plan.items) lines.push("Today's plan: " + plan.items.filter(i => i.type !== "travel").map(i => fmt(i.time) + " " + (i.type === "meal" ? i.meal.label + " at " + i.place.name : i.place ? i.place.name : i.label)).join("; ") + ".");
  if (site) {
    lines.push(`The traveler is at: ${site.name} (${site.category || "sight"}). ${site.summary || ""}`);
    if (site.guide) lines.push("Guide text: " + site.guide);
    if (site.lookFor && site.lookFor.length) lines.push("Things to look for: " + site.lookFor.join(" "));
    ["hours", "closed", "tickets", "crowds", "access", "priceNote", "photoTip"].forEach(k => { if (site[k]) lines.push(k + ": " + site[k]); });
  }
  const here = site || (plan && plan.items && (plan.items.find(i => i.type === "stop") || {}).place);
  if (here && KEngine.fin(here.lat)) {
    const eats = (city.restaurants || []).filter(r => !r.generic && hav(r, here) <= 1).sort((a, b) => hav(a, here) - hav(b, here)).slice(0, 10);
    if (eats.length) lines.push("Real places to eat nearby (only recommend from this list): " + eats.map(r => `${r.name} (${r.cuisine || "restaurant"}, ${distTxt(hav(r, here))} away${r.recommended ? ", recommended by travelers" : ""}${r.crowdTop ? ", Kairoute Top Pick" : ""})`).join("; ") + ".");
    const near = allSites(city).filter(x => x !== site && KEngine.fin(x.lat) && hav(x, here) <= 1.5).slice(0, 10);
    if (near.length) lines.push("Other real sights nearby: " + near.map(x => `${x.name} (${distTxt(hav(x, here))})`).join("; ") + ".");
  }
  return lines.join("\n");
}
async function askGuide(site, city, q, opts) {
  q = String(q || "").trim(); if (!q || !city) return;
  const k = site ? site.id : "day:" + (day().date || trip.active), d = day(), voice = opts && opts.voice;
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  if (offline || !aiReady() || !aiCan("askQuestions")) {
    if (!offline) { answers[k] = { q, text: "", error: aiOffWhy("Asking the guide questions") }; renderGuideOnly(); return; }
    askState.pending.push({ k, siteId: site ? site.id : null, dayIdx: trip.active, q, at: Date.now() });
    answers[k] = { q, text: "", saved: true, note: "There's no internet connection right now, so I can't look that up. I've saved your question and I'll answer it as soon as you're back online." };
    askSave(); renderGuideOnly(); return;
  }
  const today = new Date().toISOString().slice(0, 10);
  if (askState.day !== today) { askState.day = today; askState.n = 0; }
  if (askState.n >= ASK_DAILY) { answers[k] = { q, text: "", error: "That's all the questions for today. Ask again tomorrow." }; renderGuideOnly(); return; }
  askState.n++;
  const prev = answers[k] && answers[k].text ? `Earlier, the traveler asked "${answers[k].q}" and you answered: "${answers[k].text}"\n\n` : "";
  answers[k] = { q, text: "", loading: true }; renderGuideOnly();
  const more = await askExtra(site, city, q); // real restrooms, water, pharmacies and cash machines from the map, when asked
  const prompt = `You are a knowledgeable local guide answering a traveler's question.
Facts you can rely on:
${askContext(site, city, d)}${more}

${prev}Question: "${q}"

How to answer:
- Start with the answer itself. Plain, friendly words, at most 90 words. No greeting, no "great question", no filler, no summary at the end.
- Use the facts above and well-established knowledge only. Never make up names, places, dates, prices, opening hours or numbers.
- Recommend only places named in the facts above. If none fit, say so.
- For hours, prices or tickets not given above, say you don't have current details and suggest the official site or the ticket desk.
- If you don't know or aren't sure, say kindly that you don't have a reliable answer, and if possible say where they could find out.${faithNote()}${themeNote()}
- No markdown.`;
  try {
    await sample(prompt, { modelTier: "quick", cache: false, onText: ({ text }) => { answers[k].text = text; const el = document.getElementById("ans-" + k.replace(/[^\w-]/g, "_")); if (el) el.textContent = text; } });
    answers[k].loading = false; answers[k].at = Date.now(); askSave(); renderGuideOnly();
    if (voice && answers[k].text && !(site && quietOn(site))) speakText("ans:" + k, answers[k].text);
  } catch (e) {
    if (typeof navigator !== "undefined" && navigator.onLine === false) { askState.n--; answers[k] = null; return askGuide(site, city, q, opts); }
    answers[k] = { q, text: "", loading: false, error: "No answer came back. Try asking again." }; renderGuideOnly();
  }
}
// Back online: answer every saved question, then let the traveler know quietly.
async function askPending() {
  if (!askState.pending.length || navigator.onLine === false || !aiReady()) return;
  const list = askState.pending.splice(0); askSave(); let done = 0;
  for (const p of list) {
    const d = trip.days[p.dayIdx] || day(), city = cityFor(d); if (!city) continue;
    const site = p.siteId ? allSites(city).find(x => x.id === p.siteId) : null;
    await askGuide(site, city, p.q); if (answers[p.k] && answers[p.k].text) done++;
  }
  if (done) { askNotice = done === 1 ? `You're back online. Your guide answered the question you saved: "${list[0].q}"` : `You're back online. Your guide answered the ${done} questions you saved.`; render(); }
}
if (typeof window !== "undefined") { window.addEventListener("online", () => setTimeout(askPending, 1500)); setTimeout(askPending, 4000); }
// Voice questions: tap the microphone, speak, and the answer is read aloud too.
const SpeechRec = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
function listenAsk(siteId) {
  if (!SpeechRec) return;
  const rec = new SpeechRec(); rec.lang = langCode ? (langCode(P().lang) || "en-US") : "en-US"; rec.interimResults = true; rec.maxAlternatives = 1;
  const inp = document.getElementById("ask-" + siteId), btn = document.querySelector(`[data-mic="${siteId}"]`);
  if (btn) { btn.classList.add("on"); btn.setAttribute("aria-label", "Listening"); }
  let said = "";
  rec.onresult = e => { said = Array.from(e.results).map(r => r[0].transcript).join(" "); if (inp) inp.value = said; };
  rec.onend = () => { if (btn) btn.classList.remove("on");
    if (said.trim()) { const city = cityFor(day()), site = siteId === "day" ? null : allSites(city).find(x => x.id === siteId); stopAudio(); askGuide(site, city, said, { voice: true }); } };
  rec.onerror = () => { if (btn) btn.classList.remove("on"); };
  try { stopAudio(); rec.start(); } catch (e) {}
}
function askBlock(site, placeholder) {
  const id = site ? site.id : "day", k = site ? site.id : "day:" + (day().date || trip.active), an = answers[k], domId = "ans-" + k.replace(/[^\w-]/g, "_");
  return `<div class="askbox"><span class="eyebrow">Ask your guide</span>
    <form class="ask" data-ask="${esc(id)}"><input type="text" id="ask-${esc(id)}" placeholder="${esc(placeholder || "Ask anything about this place")}" aria-label="Ask your guide" enterkeyhint="send">${SpeechRec && !(site && quietOn(site)) ? `<button class="btn ghost small mic" type="button" data-mic="${esc(id)}" aria-label="Ask by voice">🎤</button>` : ""}<button class="btn small" type="submit">Ask</button></form>
    ${an ? `<div class="answer"><b>${esc(an.q)}</b><span id="${domId}">${esc(an.text || an.note || (an.loading ? "Thinking…" : an.error || ""))}</span>${an.text && !an.loading ? `<button class="linkbtn" data-play-ans="${esc(k)}">${speakingId === "ans:" + k ? "■ Stop" : "▶ Listen"}</button>` : ""}</div>` : ""}</div>`;
}

// ---------- Audio guide ----------
function stopAudio() {
  if (tts) { try { tts.stop(); } catch (e) {} }
  if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) try { speechSynthesis.cancel(); } catch (e) {}
  if (nativeTTS) { nativeRun++; try { nativeTTS.stop(); } catch (e) {} }
  if (natAudio) { try { natAudio.onended = null; natAudio.onerror = null; natAudio.pause(); } catch (e) {} }
  speakingId = null; ttsState = "idle"; audioMsg = ""; updateAudioUI(); // a message about the last play never sits under the next step
}
function speakSite(site) {
  if (speakingId === site.id) { stopAudio(); return; }
  stopAudio();
  const tr = translations[site.id + "|" + P().lang];
  const parts = tr && tr.text && !tr.loading ? [`${site.name}.`, tr.text] : siteLines(site);
  if (deeper[site.id] && deeper[site.id].text && !deeper[site.id].loading) parts.push(deeper[site.id].text);
  const lines = toLines(parts);
  const city = cityFor(day()), lc = (tr && tr.text) || (city && city.lang && city.lang === P().lang && P().lang !== "English") ? langCode(P().lang) : null;
  speakLines(site.id, lines, lc);
}
function speakText(id, text) {
  if (speakingId === id) { stopAudio(); return; }
  stopAudio();
  const lines = String(text).split(/\n\s*\n/).map(x => x.trim()).filter(Boolean);
  const city = cityFor(day()), lc = city && city.lang && city.lang === P().lang && P().lang !== "English" ? langCode(P().lang) : null;
  speakLines(id, lines, lc);
}
// Kairoute's own recorded voice: stops with a recorded script (stop-scripts.js) play the saved files in the
// traveler's guide voice. Nothing is recorded while a traveler listens; every other story is read by the device voice.
const natAudio = typeof Audio !== "undefined" ? new Audio() : null;
const SILENT = (() => { // a tiny silent WAV, played on the tap itself so the browser lets the recording play later
  const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o, t) => [...t].forEach((c, i) => b[o + i] = c.charCodeAt(0));
  w(0, "RIFF"); v.setUint32(4, 36 + n, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, "data"); v.setUint32(40, n, true); b.fill(128, 44);
  let bin = ""; b.forEach(x => bin += String.fromCharCode(x)); return "data:audio/wav;base64," + btoa(bin);
})();
// ---- The Kairoute voice: our own delivery and sound on top of the voice engines ----
// Delivery: rewrite the written guide the way a guide would say it (no abbreviations, natural pauses).
function shapeForSpeech(t) {
  return String(unitText(t) || "")
    .replace(/\bSt\.? (?=[A-Z])/g, "Saint ").replace(/\bSts\.? (?=[A-Z])/g, "Saints ")
    .replace(/\bc\. ?(?=\d)/g, "around ").replace(/\bca\. ?(?=\d)/g, "around ")
    .replace(/(\d) ?km\b/g, "$1 kilometers").replace(/(\d) ?mi\b/g, "$1 miles").replace(/(\d) ?ft\b/g, "$1 feet").replace(/(\d) ?m\b/g, "$1 meters").replace(/(\d) ?min\b/g, "$1 minutes")
    .replace(/(\d)(st|nd|rd|th)-century/g, "$1$2 century").replace(/\be\.g\.,?/g, "for example,").replace(/\bi\.e\.,?/g, "that is,")
    .replace(/\b(\d{1,2}):(\d{2})\b/g, (m, a, b) => +a > 23 ? m : String(+a % 12 || 12) + (b === "00" ? "" : " " + b) + (+a < 12 ? " AM" : " PM"))
    .replace(/\s*[—–]\s*/g, ", ").replace(/\s+-\s+/g, ", ").replace(/\s*;\s*/g, ". ")
    .replace(/\s*\(([^)]{1,80})\)/g, ", $1,").replace(/,\s*,/g, ",").replace(/,\s*\./g, ".")
    .replace(/\n\s*\n/g, "\n\n…\n\n");
}
// Sound: a gentle broadcast chain (warmth, clarity for noisy streets, even loudness, a touch of room).
let soundCtx = null, soundReady = false;
function kairouteSound() {
  if (!natAudio || appSet.voicefx === "off") return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (!soundCtx) {
      soundCtx = new AC(); const c = soundCtx, src = c.createMediaElementSource(natAudio);
      const warm = c.createBiquadFilter(); warm.type = "lowshelf"; warm.frequency.value = 180; warm.gain.value = 3;
      const mud = c.createBiquadFilter(); mud.type = "peaking"; mud.frequency.value = 420; mud.Q.value = 1.1; mud.gain.value = -2;
      const clear = c.createBiquadFilter(); clear.type = "peaking"; clear.frequency.value = 2600; clear.Q.value = 0.9; clear.gain.value = 2.5;
      const air = c.createBiquadFilter(); air.type = "highshelf"; air.frequency.value = 9000; air.gain.value = -1.5;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -22; comp.ratio.value = 3; comp.attack.value = 0.008; comp.release.value = 0.25; comp.knee.value = 12;
      const room = c.createConvolver(), len = Math.floor(c.sampleRate * 0.45), ir = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      room.buffer = ir; const wet = c.createGain(); wet.gain.value = 0.07; const out = c.createGain(); out.gain.value = 1.15;
      src.connect(warm); warm.connect(mud); mud.connect(clear); clear.connect(air); air.connect(comp);
      comp.connect(out); comp.connect(room); room.connect(wet); wet.connect(out); out.connect(c.destination);
      soundReady = true;
    }
    if (soundCtx.state === "suspended") soundCtx.resume().catch(() => {});
  } catch (e) { soundReady = false; }
}
// Offline store on the device (ride timetables, famous-place lists, sources and other saved answers).
const kv = (() => {
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => { try { const r = indexedDB.open("kairoute-audio", 1); r.onupgradeneeded = () => r.result.createObjectStore("kv"); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }));
  const tx = (mode, fn) => db().then(d => new Promise((res, rej) => { const t = d.transaction("kv", mode), q = fn(t.objectStore("kv")); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
  return { get: k => tx("readonly", st => st.get(k)).catch(() => undefined), set: (k, v) => tx("readwrite", st => st.put(v, k)).catch(() => {}) };
})();
// The words for a stop, the same whether it is played now or saved ahead.
function siteLines(site) {
  const parts = [`${site.name}.`, site.guide];
  if (site.lookFor && site.lookFor.length) parts.push("While you're here, look for these. " + site.lookFor.map((x, i) => (i + 1) + ". " + x).join(" "));
  if (site.picks && site.picks.length) parts.push("And here are your guide's insider picks. " + site.picks.map(x => x.t).join(" "));
  return parts;
}
function toLines(parts) {
  const lines = [];
  parts.join("\n\n").split(/\n\s*\n/).forEach(p => { p = p.trim(); while (p.length > 1800) { const cut = p.lastIndexOf(". ", 1800) + 1 || 1800; lines.push(p.slice(0, cut)); p = p.slice(cut).trim(); } if (p) lines.push(p); });
  return lines;
}
// Quality check for every day of a trip (used by the automated planner test).
if (typeof window !== "undefined") window.__kairouteLegs = i => { const pl = buildPlan(trip.days[i]); if (!pl || pl.error || !pl.items) return null; return pl.items.filter(x => x.type === "travel").map(x => ({ mode: x.leg.mode, how: x.leg.how, km: x.leg.km, min: x.leg.min, note: x.leg.note || "", guide: x.leg.guideNote || "", asking: x.leg.asking || "", choices: (x.leg.choices || []).map(c => c.label + " " + c.min) })); };
// The places a day's plan starts and ends at, as planned (the known-terminal check, E197).
if (typeof window !== "undefined") window.__kairouteDayEnds = i => { const pl = buildPlan(trip.days[i]); if (!pl || pl.error || !pl.items) return null; const ll = x => x && x.place && KEngine.fin(x.place.lat) && KEngine.fin(x.place.lng) ? { name: x.place.name, lat: +x.place.lat, lng: +x.place.lng } : null; return { start: ll(pl.items.find(x => x.type === "start")), end: ll(pl.items.find(x => x.type === "end")) }; };
if (typeof window !== "undefined") window.__kairouteCrossings = () => trip.days.map((d, i) => { let r = window.__kairouteRoute(i); if (!r) return 0; r = r.filter(x => x.type !== "evening"); const h = r.findIndex(x => x.type === "stop" || x.type === "meal"); if (h > 0) r = r.slice(h - 1); if (r.length < 4) return 0; return crossCount(r[0], r.slice(1, -1), r[r.length - 1]); }); // the part the planner orders: from where the day's sights begin (after a bag drop) to the end point, without the evening dinner
if (typeof window !== "undefined") window.__kairouteRoute = i => { bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); avoidMeals = new Set(); const pl = buildPlan(trip.days[i]); if (!pl || pl.error || !pl.items) return null;
  return pl.items.filter(x => x.place && x.type !== "travel").map(x => ({ type: x.type, name: x.place.name, lat: +x.place.lat, lng: +x.place.lng, time: x.time, min: x.place.minutes || 0, hours: x.place.hours || "", leg: x.leg ? (x.leg.how || x.leg.mode) : "" })); };
if (typeof window !== "undefined") window.__kairouteQuality = () => { bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); avoidMeals = new Set(); return trip.days.map((d, i) => {
  const pl = buildPlan(d); if (!pl || pl.error || !pl.items) return { i, date: d.date, dest: d.destination, skip: pl && pl.error ? pl.error : "no guide" };
  const its = pl.items, issues = [], pts = its.filter(x => x.place && x.type !== "travel" && x.type !== "evening");
  its.forEach(x => { if ((x.type === "meal" || x.type === "evening") && x.place.booked && x.time > x.meal.from + 10) issues.push("misses the " + x.meal.label.toLowerCase() + " reservation by " + dur(x.time - x.meal.from)); });
  its.forEach(x => { if ((x.type === "meal" || x.type === "evening") && !x.place.booked) [x.place].concat(x.place.alts || []).forEach(r => { if (gBad(gOf(r))) issues.push("offers poorly rated " + r.name); }); });
  its.forEach(x => { if ((x.type === "meal" || x.type === "evening") && !x.place.booked && !x.place.generic && mealShut(x.place, (x.meal && x.meal.label) || "Dinner", d.date)) issues.push("offers " + x.place.name + " when its listed hours say it is closed"); });
  its.forEach(x => { if (x.type === "evening" && !x.booked && x.leg && x.leg.km > 1.2) issues.push("suggested dinner " + distTxt(x.leg.km) + " from where the day ends"); });
  // A stop is long enough for its guide plus a look around; at a timed show the traveler is in place 10 min early.
  its.forEach(x => { if (x.type !== "stop" || x.place.along) return; const fl = stopFloor(x.place); if ((x.place.minutes || 0) < fl) issues.push(`${x.place.name} gets ${dur(x.place.minutes || 0)}, its guide and a look around take ${dur(fl)}`); });
  for (let k = 0; k < pts.length; k++) for (let j = k + 2; j < pts.length; j++) if (hav(pts[j - 1], pts[j]) > 20 && hav(pts[k], pts[j]) < 10 && !(pts[k].type === "start" && pts[j].type === "end") && k !== j - 1) { issues.push("backtrack to " + pts[j].name + " area"); break; }
  its.forEach((x, k) => { if (x.type !== "meal" || x.place.booked) return; const pv = its.slice(0, k).reverse().find(y => y.place && y.type !== "travel"), nx = its.slice(k + 1).find(y => y.place && y.type !== "travel"); if (pv && nx) { const extra = tmin(pv.place, x.place) + tmin(x.place, nx.place) - tmin(pv.place, nx.place); if (extra > 25) issues.push(x.meal.label + " detour " + Math.round(extra) + " min (" + x.place.name + ")"); } });
  const names = its.filter(x => (x.type === "meal" || x.type === "evening") && !x.place.generic && !x.place.booked).map(x => keyOf(x.place.name));
  const tc = travelCheck(pl); if (tc) issues.push("travel " + dur(tc.ride) + " vs sights " + dur(tc.see));
  // Route shape: legs that cross each other mean the order zigzags.
  const P = pts.map(x => ({ x: x.place.lng * Math.cos(x.place.lat * Math.PI / 180), y: x.place.lat })), cr = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  let crossings = 0, crossWhat = "";
  for (let a1 = 0; a1 < P.length - 1; a1++) for (let b1 = a1 + 2; b1 < P.length - 1; b1++) { if (a1 === 0 && b1 === P.length - 2) continue; const A = P[a1], B = P[a1 + 1], C = P[b1], D = P[b1 + 1]; if (hav(pts[a1].place, pts[a1 + 1].place) < 1 || hav(pts[b1].place, pts[b1 + 1].place) < 1) continue; if (cr(A, B, C) * cr(A, B, D) < 0 && cr(C, D, A) * cr(C, D, B) < 0) { crossings++; crossWhat = pts[a1].place.name + "→" + pts[a1 + 1].place.name + " crosses " + pts[b1].place.name + "→" + pts[b1 + 1].place.name; } }
  if (crossings) issues.push(crossings + " crossing leg" + (crossings > 1 ? "s" : "") + " (" + crossWhat + ")");
  // The day's main sight must never be the one left out: a dropped stop that is a must-see, or longer than
  // every kept stop in its own area, means the wrong stop was cut.
  const kept = pts.filter(x => x.type === "stop").map(x => x.place);
  // The ship never leaves without you: back with the full cushion, and still at least 25 minutes before all aboard
  // if the ride back takes half as long again as normal (a slow train, a traffic jam).
  if (d.type === "port" && d.allAboard) { const aa = shipToPort(d, d.allAboard), legs = pl.items.filter(x => x.type === "travel"), last = legs[legs.length - 1], base = last ? last.leg.min - (last.leg.slack || 0) : 0, slow = pl.end - (last && last.leg.slack || 0) + base * 0.5;
    if (pl.end > aa - (pl.w.buffer || 45)) issues.push(`back at the ship ${fmt(pl.end)}, less than ${pl.w.buffer || 45} min before all aboard ${d.allAboard}`);
    else if (slow > aa - 25) issues.push(`ship margin too thin if the ride back is slow: ${fmt(slow)} against all aboard ${d.allAboard}`);
    // Missing the train or ferry back: the next one, or a taxi, whichever is sooner, still gets there 15 minutes before all aboard.
    else if (last && last.leg.transit) { const leave = pl.end - last.leg.min, miss = leave + Math.min(base + last.leg.transit.every, last.leg.road || Infinity); if (miss > aa - 15) issues.push(`missing the ${last.leg.transit.kind.toLowerCase()} back would mean ${fmt(miss)} against all aboard ${d.allAboard}`); } }
  (pl.dropped || []).forEach(x => { const same = kept.filter(k => hav(k, x) < 15); if (same.length && (x.mustSee && !same.every(k => k.mustSee) || same.every(k => (k.minutes || 0) < (x.minutes || 0) * 0.8))) issues.push("left out main sight " + x.name); });
  if (pl.end > pl.endBy + 5) issues.push("ends " + fmt(pl.end) + " after " + fmt(pl.endBy));
  if (pl.endBy - pl.end > 120 && d.type !== "embark" && d.type !== "depart") issues.push("free " + dur(pl.endBy - pl.end));
  return { i, date: d.date, dest: d.destination, stops: pl.stops.length, end: fmt(pl.end), endBy: fmt(pl.endBy), meals: its.filter(x => x.type === "meal" || x.type === "evening").map(x => (x.type === "evening" && !x.booked ? "Suggested dinner" : x.meal.label) + (x.place.booked ? " (booked " + fmt(x.meal.from) + ", at " + fmt(x.time) + ")" : "") + ": " + x.place.name), mealKeys: names, dropped: (pl.dropped || []).map(x => x.name), issues };
}); };
// Test hook: two devices each change the same trip; part by part the newer edit must win. Here this device
// unticks every stop on one day after the other device last saved, and the other device renames another day.
// For tools/ui/odd-saved-check.cjs: a trip another device sends, taken in as the sync takes it (E170).
if (typeof window !== "undefined") window.__kairouteSyncIn = data => { const ok = syncMerge(data, false); render(); return ok; };
if (typeof window !== "undefined") window.__kairouteSyncCheck = () => {
  storeInLibrary(); markChanges();
  const me = library.find(x => x.id === trip.id), other = JSON.parse(JSON.stringify(me));
  const di = trip.days.findIndex(d => !noShore(d)), dj = trip.days.findIndex((d, k) => k !== di && !noShore(d));
  other.trip.days[di].selected = ["old-pick-a", "old-pick-b"]; other.trip.days[dj].title = "Renamed on the phone";
  const t = Date.now(); other.stamps["d:" + other.trip.days[di].id] = t - 60000; other.stamps["d:" + other.trip.days[dj].id] = t - 1000;
  const mine = JSON.parse(JSON.stringify(me)); mine.trip.days[di].selected = []; mine.stamps["d:" + mine.trip.days[di].id] = t;
  const M = mergeTrip(mine, other, false), M2 = mergeTrip(other, mine, false);
  return { untickKept: M.trip.days[di].selected.length === 0 && M2.trip.days[di].selected.length === 0, renameKept: M.trip.days[dj].title === "Renamed on the phone" && M2.trip.days[dj].title === "Renamed on the phone" };
};
// Safety-net hooks: move to a day and screen, change a day and save it, and read what the planner decided, so the
// tests can compare every screen with it.
if (typeof window !== "undefined") {
  window.__kairouteAt = (i, v) => { trip.active = i; view = v || "plan"; render(); toTop(); return true; };
  window.__kairouteUnpickPoint = i => { const d = trip.days[i]; if (!d) return false; delete d.pointPicked; d.pointIdx = 0; edited(); render(); return true; }; // phone check: a day whose station isn't chosen
  window.__kairouteEdit = (i, patch) => { if (i === "all") trip.days.forEach(d => Object.assign(d, typeof patch === "function" ? patch(d) : patch)); else Object.assign(trip.days[i], patch); save(); render(); return true; };
  window.__kairouteSettled = () => !seedTimer && !fillPending && !seedNext(); // background seeding of other days is done
  window.__kairoutePicksAll = () => trip.days.map(d => Array.isArray(d.selected) ? d.selected.join("|") : "-"); // R-28 check: trying a sight changes no day's picks
  window.__kairouteDays = () => trip.days.map((d, i) => ({ i, id: d.id, date: d.date, type: d.type, dest: d.destination, city: cityFor(d) ? keyOf(cityFor(d).city) : "", mode: d.mode, time: d.time || "", nightDep: d.nightDep || "" }));
  window.__kairouteTruth = i => { bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); avoidMeals = new Set(); const d = trip.days[i], city = cityFor(d); if (!city) return { none: true }; refillIfNeeded(d, city); if (!d.selected) seedPicks(d, city); const pl = buildPlan(d); if (!pl || pl.error) return { error: pl ? pl.error : "none" };
    const sites = new Map([...(city.sites || []), ...(city.farther || [])].map(x => [x.id, x])), eats = new Set((city.restaurants || []).map(r => keyOf(r.name)));
    const stops = pl.items.filter(x => x.type === "stop"), meals = pl.items.filter(x => x.type === "meal" || x.type === "evening");
    const pts = pl.items.filter(x => x.place && x.type !== "travel" && x.type !== "evening");
    return { hours: d.hours, autoTitle: d.title ? null : dayAuto(d), place: mainPlace(d), destination: d.destination, stopNames: stops.map(x => x.place.name), keptNames: stops.filter(x => !x.place.bonus && !x.place.along).map(x => x.place.name), closedSel: (d.selected || []).map(id => sites.get(id)).filter(x => x && closedForDay(x, d, pl.w)).map(x => x.name), fill: pl.fill || null, rain: !!d.rain, fillOn: d.fillTime !== false, type: d.type, mustSees: (city.sites || []).filter(x => x.mustSee && !x.quick && religiousOk(x) && !siteClosed(x, d.date)).map(x => ({ id: x.id, minutes: x.minutes || 45 })), selected: (d.selected || []).slice(), picks: [...new Set(stops.filter(x => !x.place.bonus && !x.place.along).map(x => x.place.id).concat((pl.folded || []).filter(id => (d.selected || []).includes(id))))], bonus: stops.filter(x => x.place.bonus).map(x => x.place.id), along: stops.filter(x => x.place.along).map(x => x.place.id),
      dropped: pl.dropped.map(x => x.id), elsewhere: (pl.elsewhere || []).map(x => x.s.id), over: pl.over, end: pl.end, endBy: pl.endBy, times: pl.items.filter(x => x.type !== "travel" && x.type !== "evening").map(x => x.time),
      unknownStops: stops.filter(x => !sites.has(x.place.id) && !(city.sites || []).some(y => y.name === x.place.name)).map(x => x.place.name),
      invented: meals.filter(x => !x.place.booked && !x.place.generic && !eats.has(keyOf(x.place.name))).map(x => x.place.name),
      farMeals: meals.filter(x => x.type === "meal" && !x.place.booked).map(x => { const k = pts.indexOf(x), a = pts[k - 1], b = pts[k + 1]; return a && b ? { name: x.place.name, extra: Math.round(tmin(a.place, x.place) + tmin(x.place, b.place) - tmin(a.place, b.place)) } : null; }).filter(x => x && x.extra > 25),
      mustLocal: [...sites.values()].filter(x => x.mustSee && sightKind(x, city) === "local").map(x => x.name),
      closedPicks: stops.filter(x => siteClosed(x.place, d.date)).map(x => x.place.name), outranked: (() => { const mine = new Set(d.mine || []), wo = x => (x.mustSee ? 3 : 1) * (mine.has(x.id) ? 2 : 1) * fameW(x) * Math.max(20, x.minutes || 0); return (pl.dropped || []).filter(D => D.mustSee).flatMap(D => stops.map(x => x.place).filter(X => !X.mustSee && wo(X) < wo(D) && (X.minutes || 0) >= (D.minutes || 0) && hav(X, D) < 3).map(X => D.name + ' left out while ' + X.name + ' stays')); })(), unwanted: stops.filter(x => !religiousOk(x.place) && !(d.mine || []).includes(x.place.id)).map(x => x.place.name), closed: (pl.closedToday || []).map(x => x.id) };
  };
}
// Safety-net hooks: famous sights and big stops, with a sources snapshot and stand-in AI answers, so they run
// without the network. Returns what each check found.
if (typeof window !== "undefined") window.__kairouteFameCheck = async fix => {
  const out = [], ok = (name, pass, what) => out.push({ name, pass: !!pass, what });
  const fam = fix.famous, src = fix.sources, famMain = fam.main.slice(0, 30), srcTop = src.stops.filter(x => x.src.length >= 2 && x.lat != null).slice(0, 35);
  const top = famousTop({ sites: [] }, src), clock = top.find(x => /clock/i.test(x.name)), others = top.filter(x => x !== clock);
  const filler = n => Array.from({ length: n }, (_, i) => ({ name: "Filler sight " + (i + 1), mustSee: false, kind: "local" }));
  const T = 20, KEEP = T - 4, has = (list, x) => list.find(m => nameMatch(x.name, m.name) || nameMatch(m.name, x.name));
  const base = others.slice(0, 4).map((x, i) => ({ name: x.name, mustSee: i < 3, kind: "touristy" }));
  const cases = [
    ["left out by the writer", { main: base.concat(filler(T - 2)), quick: [], farther: [], skipped: [] }],
    ["filed as a quick stop", { main: base.concat(filler(T - 2)), quick: ["Astronomical Clock", "A fountain"], farther: [], skipped: [] }],
    ["called unvisitable", { main: base.concat(filler(T - 2)), quick: [], farther: [], skipped: [clock.name] }],
    ["last on a long list", { main: base.concat(filler(T - 3), [{ name: clock.name, mustSee: false, kind: "touristy" }]), quick: [], farther: [], skipped: [] }]];
  for (const [nm, plan] of cases) {
    const r = pickPlaces(JSON.parse(JSON.stringify(plan)), famMain, [], src, srcTop, T, "Prague"), kept = trimPlaces(r.main, () => true, KEEP), m = has(kept, clock);
    const lost = top.slice(0, 6).filter(x => !has(kept, x));
    ok("Builder keeps top sights: " + nm, m && m.mustSee && !lost.length && !r.quick.some(q => nameMatch("Astronomical Clock", q)), m ? (m.mustSee ? "kept as a must-see" : "kept but not a must-see") + (lost.length ? "; lost " + lost.map(x => x.name).join(", ") : "") : "the clock was dropped");
  }
  // A saved guide written before the fix: repaired when its sources load.
  const site = (x, extra) => Object.assign({ id: keyOf(x.name).replace(/ /g, "-"), name: x.name, lat: x.lat, lng: x.lng, minutes: 45, kind: "touristy", mustSee: false, quick: false, category: "Landmark", summary: "", guide: "A story.", lookFor: [], picks: [] }, extra || {});
  const keepS = sample, keepFA = fameAsked["prague test"];
  try {
    const sq = src.stops.find(x => x.name === "Old Town Square");
    const hidden = { city: "Prague test", sites: [...others.slice(0, 3).map(x => site(x)), site(sq, { category: "Square", minutes: 40 }), site(clock, { quick: true, minutes: 10 })], farther: [], restaurants: [] };
    sample = null; famousRepair(hidden, src);
    const c1 = hidden.sites.find(x => sameSight(clock, x));
    ok("Saved guide: a famous sight hidden as a quick stop is promoted", c1 && !c1.quick && c1.mustSee, c1 ? `quick ${c1.quick}, must-see ${c1.mustSee}` : "missing");
    const gone = { city: "Prague test", sites: [...others.slice(0, 3).map(x => site(x)), site(sq, { category: "Square" })], farther: [], restaurants: [] };
    sample = async () => ({ text: JSON.stringify({ places: [{ n: 1, minutes: 20, category: "Clock", summary: "The medieval clock.", guide: "Look up at the clock.", lookFor: ["The Apostles"], picks: [] }] }) });
    const g = famousGaps(gone, src); await fillFamous(gone, g.missing.filter(x => x === clock), g.bar);
    const c2 = gone.sites.find(x => sameSight(clock, x));
    ok("Saved guide: a famous sight left out is written in, at its real place", c2 && c2.mustSee && c2.lat === clock.lat && c2.lng === clock.lng, c2 ? `added, must-see ${c2.mustSee}, at ${c2.lat},${c2.lng}` : "not added");
    // Big stops: the parts come from real places nearby; an invented one is refused; shows are kept.
    fameAsked["prague test"] = src;
    const S = gone.sites.find(x => x.name === "Old Town Square"), cands = partCands(S, gone);
    ok("Big stop: Old Town Square has real parts to show", cands.length >= 2, cands.map(x => x.name + " " + x.m + " m").join(", ") || "none");
    const story = n => Array.from({ length: n }, (_, i) => "word" + i).join(" ");
    let asked = "", asks = [];
    sample = async q => { asks.push(q); if (!asked) asked = q; return { text: JSON.stringify({ intro: "We're standing at the old heart of the city. We'll start by the church, then the town hall, then the west front.", parts: [
      { n: 1, stand: "Stand by the monument and face the church with the twin towers.", guide: story(150) + ". The Gospel of Luke 2:7 is told in the carving above you.", look: "the golden Madonna", next: "Now walk 40 m to the tower on your left.", minutes: 8 },
      { n: 2, stand: "Stand under the tower.", guide: story(120), look: "the plaque", next: "Walk to the middle of the square.", minutes: 6 },
      { n: 99, stand: "Stand here.", guide: story(120), look: "", walk: "Walk on.", minutes: 5 },
      { n: 0, spot: "the west front", stand: "Stand back by the café tables and look at the whole square.", guide: story(80), look: "the pastel houses", next: "", minutes: 5 },
      { n: 3, stand: "Stand here.", guide: story(12), look: "", walk: "", minutes: 5 }], wrap: "That's the square. Next we head to the clock.", show: { what: "", every: 0 } }) }; };
    delete extrasAsked["prague test|" + S.id]; S.extrasV = 0; await stopExtras(S, gone);
    const P0 = S.parts || [], realPt = P0.filter(p => !p.spot).every(p => cands.some(c => c.name === p.name && c.lat === p.lat && c.lng === p.lng)), spot = P0.find(p => p.spot);
    ok("Live guide: points are real nearby places or spots at the stop (an invented place and a thin story are refused)", P0.length === 3 && realPt && spot && spot.lat === S.lat, P0.map(p => p.name).join(", ") || "no parts");
    ok("Faith: Bible talk that nothing backs is taken out of the walk (the square isn't a Bible site)", P0.length && !/Gospel/.test(P0[0].guide) && words(P0[0].guide) >= 150, P0.length ? P0[0].guide.slice(-60) : "no parts");
    { const keepP = S.parts, keepI = S.intro, keepW = S.wrap, keepF = S.extrasFaith, keepM = S.minutes, keepB = S.baseMin;
      S.extrasFaith = faithKey() === "bible" ? "" : "bible"; const n1 = faithSweep([gone]);
      const cleared = !S.parts && !S.intro && S.extrasV === 0;
      S.parts = keepP; S.intro = keepI; S.wrap = keepW; S.extrasFaith = faithKey(); S.extrasV = EXTRAS_V; S.minutes = keepM; if (keepB != null) S.baseMin = keepB;
      const n2 = faithSweep([gone]);
      ok("Faith: when the traveler changes the faith interests, walks written for the other setting are cleared and written again", n1 >= 1 && cleared && n2 === 0, `cleared ${n1}, then ${n2} once it matches`); void keepF; }
    ok("Faith: one switch for Bible content: turning Bible sites off ends the Footsteps of Paul theme, and choosing the theme turns Bible sites on", (() => { const keep = JSON.stringify(trip.prefs); trip.prefs.interests = ["bible"]; trip.prefs.theme = "paul"; trip.prefs.interests = []; faithPrefsTidy(); const off = trip.prefs.theme === ""; trip.prefs.theme = "paul"; faithPrefsTidy(true); const on = trip.prefs.interests.includes("bible"); trip.prefs = JSON.parse(keep); return off && on; })(), "checked both ways");
    ok("Faith: with the faith interests off, Bible talk stays only at Bible sites", (() => { const keepI = trip.prefs.interests; trip.prefs.interests = []; const a = faithStrip("Paul landed here. Acts 28:13 tells it.", "Acts 28:13 Paul", false), b = faithStrip("Paul landed here. Acts 28:13 tells it.", "", true); trip.prefs.interests = keepI; return a === "Paul landed here." && /Acts 28:13/.test(b); })(), "checked both ways");
    const sp1 = partSpeech(S, 0, true), spL = partSpeech(S, 2, false);
    const cuesOk = P0.slice(1).every(p => /^(About \d+ m|A few steps on)/.test(p.cue)) && !P0[0].cue && !/40 m/.test(P0.map(p => p.cue).join(" "));
    ok("Live guide: the walk opens where you stand, puts you in place at each point, walks you on with the real distance, and hands over at the end", /old heart/.test(sp1) && /Stand by the monument/.test(sp1) && cuesOk && /Next we head to the clock/.test(spL) && !/Next we head/.test(sp1), P0.map(p => p.cue || "(start)").join(" | "));
    const reAsk = asks.find(q => /exactly this order/.test(q)) || "";
    ok("Live guide: the opening and closing are rewritten for the final walk, so they never promise a dropped place", P0.length > 1 && P0.every((p, i) => reAsk.includes((i + 1) + ". " + p.name)) && /Name no other place/.test(reAsk), reAsk ? "rewritten for " + P0.map(p => p.name).join(", ") : "not rewritten");
    const wdC = cands.find(c => c.wd); if (wdC) factsCache[wdC.wd] = { what: "Czech politician", types: ["Q5"], text: "" };
    const kept = await walkCands(S, gone); if (wdC) delete factsCache[wdC.wd];
    ok("Live guide: a person or a bare \"Theatre\" sign is not a point to stand at", GENERIC_NAME.test(plainName("ΘΕΑΤΡΟ")) && GENERIC_NAME.test(plainName("Theater")) && !GENERIC_NAME.test(plainName("Estates Theatre")) && (!wdC || !kept.some(c => c.name === wdC.name)), wdC ? wdC.name + " dropped as a person" : "generic names refused");
    // A point nearer another stop belongs to that stop's walk.
    const other = { name: "Another stop", lat: S.lat + 0.0009, lng: S.lng + 0.0009 };
    ok("Live guide: a point nearer another stop isn't pulled into this one", otherStop({ lat: S.lat + 0.0008, lng: S.lng + 0.0008 }, S, [other]) && !otherStop({ lat: S.lat + 0.0001, lng: S.lng }, S, [other]), "points go to the nearest stop");
    ok("Live guide: the guide is asked for full stories, stand-here lines and walk cues", /110 to 220 words/.test(asked) && /"stand"/.test(asked) && /never doubles back/.test(asked), "asked for the live-guide standard");
    ok("Live guide: every area, castle, old town or must-see stop gets a walk-through, even without sources", walkWorthy({ name: "Plaka and Anafiotika", category: "Old town", minutes: 30 }, { city: "x", sites: [] }) && walkWorthy({ name: "A cathedral", category: "Church", mustSee: true, minutes: 30 }, { city: "x", sites: [] }) && !walkWorthy({ name: "A fountain", category: "Fountain", minutes: 10, quick: true }, { city: "x", sites: [] }), "Plaka qualifies; a quick fountain does not");
    const C = gone.sites.find(x => sameSight(clock, x));
    sample = async () => ({ text: JSON.stringify({ parts: [], show: { what: "The clock's show", every: 60, first: "09:00", last: "23:00", n: 0 } }) });
    delete extrasAsked["prague test|" + C.id]; C.extrasV = 0; await stopExtras(C, gone);
    ok("Timed show: the clock's hourly show is kept and timed", C.show && C.show.every === 60 && nextShow(C.show, 10 * 60 + 40) === 11 * 60 && /11:00/.test(showLine(C, 10 * 60 + 40)), C.show ? showLine(C, 10 * 60 + 40) : "no show");
    const keepShow = S.show; delete S.show; delete extrasAsked["prague test|" + S.id]; S.extrasV = 0; const keepParts = S.parts; await stopExtras(S, gone);
    ok("Timed show: the clock's show stays with the clock's own stop, not the square around it", !S.show, S.show ? "the square got " + S.show.what : "kept on the clock");
    S.show = keepShow; S.parts = keepParts; partMinutes(S);
    // Little Venice (Richard): parts must belong, show English names, never repeat; hours read the same everywhere.
    { const LV = { id: "lv-test", name: "Little Venice", category: "Waterfront district", lat: 37.4459, lng: 25.3256 };
      const near = [{ name: "Τάφος Μερμελέχα Αγία Σωτήρα", lat: 37.4461, lng: 25.3258, m: 30, kind: "tomb" }, { name: "Αγίου Σωτήρα", lat: 37.4462, lng: 25.3257, m: 35, kind: "church" },
        { name: "Παναγία του Ροδαρίου", lat: 37.4455, lng: 25.3262, m: 60, kind: "church" }, { name: "Venetian balcony houses", lat: 37.4458, lng: 25.3255, m: 12, kind: "attraction", desc: "Houses of Little Venice built over the sea" }];
      const keepNC = nearCache[LV.id]; nearCache[LV.id] = near.map(x => Object.assign({}, x));
      const got = await walkCands(LV, { city: "Mykonos test", sites: [LV] }); if (keepNC === undefined) delete nearCache[LV.id]; else nearCache[LV.id] = keepNC;
      ok("Parts: a district takes only places written about as being in it (no nearby tomb or chapels)", got.length === 1 && /balcony/.test(got[0].name), got.map(c => c.name).join(", ") || "none");
      ok("Parts: one small place under two names is one part (Αγία Σωτήρα / Αγίου Σωτήρα)", sameName(near[0], near[1]) && !sameName(near[1], near[2]), "grammar forms matched");
      ok("Parts: a name in another script is shown in English, the local name beneath", nonLatin("Παναγία του Ροδαρίου") && !nonLatin("Church of Our Lady of the Rosary") && !nonLatin("Plaça Reial"), "Greek detected, Latin accents fine");
      ok("Hours read the same everywhere (\"24h\" is \"Open all day\")", hoursText("24h") === "Open all day" && hoursText("24/7") === "Open all day" && hoursText("Mo-Su 08:00-20:00") === "Daily 08:00–20:00" && hoursText("08:00-20:00") === "08:00–20:00", [hoursText("24h"), hoursText("Mo-Su 08:00-20:00")].join(" | ")); }
    // Unticking a part shortens the stop.
    const before = S.minutes; S.partsOff = [1]; partMinutes(S);
    ok("Big stop: unticking a part shortens the visit", S.minutes < before, `${before} min → ${S.minutes} min`);
  } finally { sample = keepS; if (keepFA === undefined) delete fameAsked["prague test"]; else fameAsked["prague test"] = keepFA; }
  return out;
};
// Live check (run by the "Walk-through live check" workflow against the published site): write one stop's
// walk-through with the real sources, map and AI, and return it so the script can be read.
if (typeof window !== "undefined") window.__kairouteWalkProbe = async (cityName, stop, others) => {
  const mk = (x, i) => Object.assign({ id: keyOf(x.name).replace(/ /g, "-") || "s" + i, minutes: 45, kind: "touristy", mustSee: true, quick: false, summary: "", guide: "", lookFor: [], picks: [] }, x);
  const real = cities[keyOf(cityName)], base = real ? JSON.parse(JSON.stringify(real)) : null;
  const city = base || { city: cityName, sites: [mk(stop, 0)].concat((others || []).map(mk)), farther: [], restaurants: [] };
  const s = city.sites.find(x => x.name === stop.name) || (city.sites.unshift(mk(stop, 0)), city.sites[0]); s.extrasV = 0; delete s.parts;
  const src = await sourcesFor(cityName); if (src) fameAsked[keyOf(city.city)] = src;
  const near = await nearSights(s), cands = await walkCands(s, city);
  await stopExtras(s, city);
  return { sources: !!src, mapSights: near.length, others: city.sites.filter(x => x !== s && !x.quick).length, cands: cands.map(c => c.name + (c.facts ? "*" : "") + " (" + c.m + " m)"), mapWhy: near.length ? "" : nearWhy, intro: s.intro, wrap: s.wrap, show: s.show, minutes: s.minutes,
    parts: (s.parts || []).map((p, k) => ({ name: p.name, spot: p.spot, words: words(p.guide), stand: p.stand, walk: p.cue, look: p.lookFor, minutes: p.minutes, m: k ? Math.round(hav(s.parts[k - 1], p) * 1000) : 0 })),
    script: (s.parts || []).map((p, k) => partSpeech(s, k, k === 0)).join("\n\n— next point —\n\n") };
};
// Safety-net hook: give a planned stop parts (as a big stop gets them), to walk the screens and the tour through.
if (typeof window !== "undefined") window.__kairouteSplitStop = (i, n) => {
  const d = trip.days[i], city = cityFor(d); bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map();
  const pl = buildPlan(d), it = pl.items.find(x => x.type === "stop" && !x.place.bonus && !x.place.along); if (!it) return null;
  const s = city.sites.find(x => x.id === it.place.id) || (city.farther || []).find(x => x.id === it.place.id);
  s.parts = Array.from({ length: n }, (_, k) => ({ name: "Part " + (k + 1) + " of " + s.name, lat: s.lat + k * 0.0003, lng: s.lng, minutes: 8, cue: k ? "Walk 30 m to the next part." : "", guide: "Story of part " + (k + 1) + ".", lookFor: "Detail " + (k + 1) }));
  s.partsOff = []; s.extrasV = 1; delete s.baseMin; partMinutes(s); save(); render();
  return { id: s.id, name: s.name, minutes: s.minutes };
};
// Safety-net hook: plan a new trip from a description with a stand-in AI answer, the same way the New trip
// screen does, so date handling and the Trip screen can be checked without the network.
// Live check of the whole intake with the real AI: type a trip, build its guides, report what each day got.
// Test hook (tools/demo-flow.cjs): what the app is doing and the trip as entered, for checks on the live site.
// Test hook: what a day's plan is built from that comes from outside (each loaded from the device when offline), so
// the demo flow can say why an offline plan differs from the online one.
if (typeof window !== "undefined") window.__kairouteInputs = i => { const d = trip.days[i], c = cityFor(d); if (!c) return null; const k = keyOf(c.city);
  const wk = typeof wxFor === "function" ? wxFor(d, c) : null;
  return { city: k, label: srcLabel(c, d), fame: fameAsked[k] === true ? "loading" : fameAsked[k] ? "applied" : "none", crowd: crowdCache[k] ? (crowdCache[k].map ? Object.keys(crowdCache[k].map).length : 0) : "none",
    wx: wk ? JSON.stringify(wk).slice(0, 80) : "none", sites: (c.sites || []).length, farther: (c.farther || []).length, famed: (c.sites || []).filter(x => x.fame).length, must: (c.sites || []).filter(x => x.mustSee).map(x => x.name).join("; ").slice(0, 300),
    eats: (c.restaurants || []).length, rides: Object.keys(transitMem).length, online: navigator.onLine }; };
if (typeof window !== "undefined") window.__kairouteState = () => ({ view, busy: busy ? busy.text || "busy" : "", err: aiError || "", ship: trip.ship || null, name: trip.name || "",
  days: trip.days.map((d, i) => ({ i, date: d.date, type: d.type, mode: d.mode || "", dest: d.destination, arrive: d.portArrive || "", aboard: d.allAboard || "", estimated: !!d.estimated, wants: d.wants || [], picks: (d.selected || []).length, stayAboard: !!d.aboard, guide: !!cityFor(d) })) });
if (typeof window !== "undefined") window.__kairouteAiReady = () => aiReady();
if (typeof window !== "undefined") window.__kairouteForgetGate = i => { const d = trip.days[i]; if (d) { delete d.gate; save(); render(); } return true; };
if (typeof window !== "undefined") window.__kairouteBuildTrip = async text => { await buildTripFromText(text); if (aiError) return { error: aiError }; await buildAllGuides(); return { error: aiError || "", ship: trip.ship || null, days: trip.days.map((d, i) => { const c = cityFor(d); return { i, date: d.date, type: d.type, dest: d.destination, arrive: d.portArrive, aboard: d.allAboard, estimated: !!d.estimated, wants: d.wants || [], guide: !!c }; }) }; };
if (typeof window !== "undefined") window.__kairouteNewTrip = async (desc, answer) => { const keep = sample; sample = async () => ({ text: answer, truncated: false }); try { await buildTripFromText(desc, { noGuides: true }); } finally { sample = keep; } return trip.days.map(d => ({ date: d.date, type: d.type, dest: d.destination })); };
if (typeof window !== "undefined") window.__kairouteMeter = (clearAll) => { bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); avoidMeals = new Set(); const saved = trip.days.map(d => d.selected), savedC = trip.days.map(d => d.cleared); if (clearAll) trip.days.forEach(d => { d.selected = []; d.cleared = true; }); try { return trip.days.map((d, i) => { let pl = null; try { pl = buildPlan(d); } catch (e) { return { i, err: e.message }; } const m = meterCalc(pl, d); return m ? { i, date: d.date, dest: d.destination, type: d.type, avail: m.avail, used: m.used, visits: m.visits, eat: m.eat, moving: m.moving, settle: m.settle, leave: m.leave, extra: m.extra, bonus: m.bonus, stops: pl.stops.length, booked: !!(d.booked && Object.keys(d.booked).length) } : { i, skip: true }; }); } finally { trip.days.forEach((d, k) => { d.selected = saved[k]; if (savedC[k]) d.cleared = true; else delete d.cleared; }); bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); } };
if (typeof window !== "undefined") window.__kairouteDay = (i, sel, extra) => { const d = trip.days[i]; if (typeof sel === "string") { const all = allSites(cityFor(d)); sel = all.filter(x => new RegExp(sel, "i").test(x.name)).map(x => x.id); if (!sel.length) return all.map(x => x.id + " " + x.name); } if (sel) { d.selected = sel; if (sel.length) delete d.cleared; else d.cleared = true; } if (extra) Object.assign(d, extra); bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); avoidMeals = new Set(); const pl = buildPlan(d); if (!pl || pl.error) return pl; return { dropped: (pl.dropped || []).map(x => x.name), end: fmt(pl.end), endBy: fmt(pl.endBy), rideMin: pl.items.filter(x => x.type === "travel" && x.leg.mode === "ride").reduce((a, x) => a + x.leg.min, 0), items: pl.items.map(it => it.type === "travel" ? "   ~ " + it.leg.how + " " + it.leg.min + " min " + it.leg.km.toFixed(1) + " km" : fmt(it.time) + " " + it.type + ": " + (it.place ? it.place.name : it.label)) }; };
if (typeof window !== "undefined") window.__kairoutePlans = (ov) => { if (ov) trip.days.forEach((d, i) => { if (ov.sel && ov.sel[i]) { d.selected = ov.sel[i]; if (d.selected.length) delete d.cleared; else d.cleared = true; } if ("fill" in ov) d.fillTime = ov.fill; }); bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); avoidMeals = new Set(); return trip.days.map((d, i) => { const pl = buildPlan(d); if (!pl || !pl.items) return { i, date: d.date, dest: d.destination, none: true }; const pts = pl.items.filter(x => x.place && x.type !== "travel").map(x => ({ lat: x.place.lat, lng: x.place.lng, t: x.type, n: x.place.name })); return { i, date: d.date, dest: d.destination, pts, km: +pl.walkKm.toFixed(2), end: pl.end, endBy: pl.endBy, stops: pl.stops.length, bonus: (pl.bonus || []).map(x => x.name), meals: pl.items.filter(x => x.type === "meal").map(x => x.meal.label + "@" + x.time + " " + x.place.name + " | alts: " + (x.place.alts || []).map(r => r.name + " (" + r.cuisine + ")").join("; ")) }; }); };
// Test hook: pick each day's stops the way a fresh build does.
if (typeof window !== "undefined") window.__kairouteFreshPicks = () => { trip.days.forEach(x => { x.selected = null; }); trip.days.forEach(x => { const c = cities[cityKeyFor(x)]; if (c) x.selected = defaultSelection(c, trip.style, x); }); return trip.days.map(x => x.selected); };
// Faith check (the "Faith talk live check" workflow): set the interests, then list every stored text on a day
// that talks about the Bible, by stop and field, so it can be traced to where the traveler sees it.
if (typeof window !== "undefined") window.__kairoutePrefs = patch => { trip.prefs = Object.assign(P(), patch); save(); render(); return { interests: P().interests, theme: P().theme || "" }; };
if (typeof window !== "undefined") window.__kairouteFaithScan = i => { const d = trip.days[i], city = cityFor(d); if (!city) return { error: "no city" };
  const plan = buildPlan(d), out = [];
  for (const it of plan.items) { const s = it.place; if (!s || it.type !== "stop") continue;
    const fields = { summary: s.summary, guide: s.guide, lookFor: (s.lookFor || []).join(" "), picks: (s.picks || []).map(x => x.t).join(" "), intro: s.intro, wrap: s.wrap, parts: (s.parts || []).map(p => p.name + ": " + p.guide + " " + (p.lookFor || "")).join(" | "), deeper: (deeper[s.id] || {}).text, theme: typeof gxThemeLink === "function" ? gxThemeLink(s, city) : "" };
    for (const [f, t] of Object.entries(fields)) if (t && BIBLE_TALK.test(t)) out.push({ stop: s.name, field: f, bibleSite: bibleSite(s), text: String(t).split(/(?<=[.!?])\s+/).filter(x => BIBLE_TALK.test(x)).join(" ").slice(0, 400) });
    out.push({ stop: s.name, field: "_status", text: `walk ${s.parts ? s.parts.length + " points" : "not written"}, written for "${s.extrasFaith == null ? "?" : s.extrasFaith}"` }); }
  return { day: d.destination, date: d.date, faith: faithKey(), theme: P().theme || "", hits: out }; };
// Test hook: put transit answers in place for given pairs ([{a:{lat,lng}, b:{lat,lng}, opts}]), as /transit would.
// Test hook: is a line with these running months offered on this date? (a summer ferry in July and in January)
if (typeof window !== "undefined") window.__kairouteRunsThen = (iso, months) => { const p = planDate; planDate = iso; try { return runsThen({ months }); } finally { planDate = p; } };
// Speed check: every ride of 4 km or more between the day's sights kept as an empty answer, as a phone has after the
// helper answered "no lines" for most of them (what made Choose sights freeze, Nov 14).
if (typeof window !== "undefined") window.__kairouteEmptyRides = i => { const c = cityFor(trip.days[i]), all = allSites(c); let n = 0; const kd = dayKind(planDow());
  for (const x of all) for (const y of all) if (x !== y && KEngine.fin(x.lat) && KEngine.fin(y.lat) && hav(x, y) >= 4) { const k = pairKey(x, y) + "|" + kd; if (!transitMem[k]) { transitMem[k] = { opts: [], t: Date.now(), v: TRANSIT_V }; n++; } }
  nearGen++; return n; };
if (typeof window !== "undefined") window.__kairouteTransitSet = pairs => { nearGen++; (pairs || []).forEach(x => { transitMem[pairKey(x.a, x.b) + (x.kd ? "|" + x.kd : "")] = { opts: x.opts, t: Date.now(), v: TRANSIT_V }; }); return Object.keys(transitMem).length; };
if (typeof window !== "undefined") window.__kairouteMapLegs = () => { const d = day(), pl = buildPlan(d); return pl && !pl.error ? mapPlanData(pl, d).legs : []; };
// Test hook: try to add, on day i, a sight that is closed that day (the first one found): it must not be added and the
// box must say it's closed and offer an open day or an open sight instead.
// Test hook: day i's ride legs and whether the page holds a real-transport answer for each.
if (typeof window !== "undefined") window.__kairouteRideLegs = i => { const d = trip.days[i], pl = buildPlan(d); if (!pl || pl.error) return pl && pl.error; const its = pl.items, out = [];
  its.forEach((x, k) => { if (x.type !== "travel" || x.leg.mode !== "ride") return; const a = its.slice(0, k).reverse().find(y => y.place), b = its.slice(k + 1).find(y => y.place); if (!a || !b) return;
    const kind = dayKind(d.date ? new Date(Date.parse(d.date + "T12:00:00Z")).getUTCDay() : 3), key = pairKey(a.place, b.place) + "|" + kind;
    out.push({ how: x.leg.how, min: x.leg.min, from: a.place.name, to: b.place.name, key, held: !!transitMem[key], opts: transitMem[key] ? transitMem[key].opts.length : null, queued: transitQ.has(key), failed: transitFail.has(key), hav: +hav(a.place, b.place).toFixed(1) }); });
  return { held: Object.keys(transitMem).length, freeAI: !!freeAI, legs: out }; };
if (typeof window !== "undefined") window.__kairouteClosedTry = i => { const d = trip.days[i], city = cityFor(d); if (!city) return null; let w = null; try { w = dayWindow(d, city); } catch (e) {}
  const s = allSites(city).find(x => !x.quick && !(d.selected || []).includes(x.id) && closedForDay(x, d, w)); if (!s) return null;
  trip.active = i; const added = addPick(d, s.id, true), box = document.querySelector(".fitbox"), out = { sight: s.name, added, title: box ? box.querySelector("h3").innerText : "", offers: box ? [...box.querySelectorAll("[data-act=closedday],[data-act=closedalt]")].map(b => b.innerText) : [], none: !!(box && /isn't open on any day/.test(box.innerText)) };
  if (box) box.remove(); closedState = null; return out; };
// Test hook: stay on board on port day i, then go ashore again; reports what each screen showed.
if (typeof window !== "undefined") window.__kairouteAboard = i => {
  const d = trip.days[i]; if (!d || d.type !== "port") return null; trip.active = i; view = "plan"; render();
  const before = (d.selected || []).slice(); document.querySelector('[data-act="aboard"]').click();
  const bar = alarmBarEl(), on = { aboard: !!d.aboard, selected: (d.selected || []).length, card: !!document.querySelector(".aboardcard"), plan: !!document.querySelector(".timeline, .tl, .stopcard"), chip: (document.querySelector(`.daychip[data-day="${i}"]`) || {}).innerText || "", title: dayName(d), tourDay: tourDay(d), alarm: !!(bar && !bar.hidden), note: aboardNote ? aboardNote.text : "", movedTo: Object.keys(d.aboardMoved || {}).length, elsewhere: trip.days.filter(o => o !== d).reduce((a, o) => a + (o.selected || []).filter(id => before.includes(id)).length, 0) };
  view = "sites"; render(); on.sitesCard = !!document.querySelector(".aboardcard"); view = "plan"; render();
  document.querySelector('[data-act="ashore"]').click();
  const off = { aboard: !!d.aboard, restored: before.every(id => (d.selected || []).includes(id)), elsewhere: trip.days.filter(o => o !== d).reduce((a, o) => a + (o.selected || []).filter(id => before.includes(id)).length, 0), card: !!document.querySelector(".aboardcard"), title: dayName(d) };
  return { before: before.length, on, off };
};
if (typeof window !== "undefined") window.__kairouteGo = (v, i) => { if (typeof i === "number") trip.active = i; view = v; renderKeep(); toTop(); };
function speakLines(id, lines, lc) {
  // The guide speaks the traveler's language (R-11): a name in another script is said by the one names rule, in every
  // voice (recorded, the device's own, the browser's). A phrase card's local words are spoken by speakPhrase, not here.
  if (typeof window.__kairouteSay === "function" && window.__kairoutePlant !== "names-off" && window.__kairoutePlant !== "names-exit-off") lines = (lines || []).map(t => typeof t === "string" && KEngine.otherScript(t) ? window.__kairouteSay(t) : t);
  speakingId = id; audioMsg = "";
  speakDevice(id, lines, lc);
}
function speakDevice(id, lines, lc) {
  const site = { id };
  speakingId = site.id; audioMsg = "";
  if (tts) {
    ttsState = "starting"; updateAudioUI();
    tts.speak(lines.map(text => Object.assign({ text, voice: P().voice }, lc ? { language: lc } : {}))).then(() => { if (speakingId === site.id) { speakingId = null; updateAudioUI(); } })
      .catch(e => {
        if (speakingId !== site.id) return;
        const code = e && e.code;
        if (code === "viewer_stopped" || code === "stopped" || code === "replaced" || code === "hidden" || code === "cancelled") { speakingId = null; updateAudioUI(); return; }
        if (code === "not_granted") { speakingId = null; audioMsg = "Reading aloud is turned off for this page. Turn it back on in the page's Permissions menu."; updateAudioUI(); return; }
        if (code === "rate_limited") { speakingId = null; audioMsg = "Too much audio in a short time. Try again in a minute."; updateAudioUI(); return; }
        if (code === "busy") { speakingId = null; audioMsg = "Audio can't play while dictation is on."; updateAudioUI(); return; }
        speakBrowser(site.id, lines, lc);
      });
  } else if (nativeTTS) speakNative(site.id, lines, lc);
  else speakBrowser(site.id, lines, lc);
}
let nativeRun = 0;
async function speakNative(id, lines, lc) {
  const run = ++nativeRun;
  voiceNow = "your tablet's voice"; ttsState = "speaking"; updateAudioUI();
  try {
    for (const text of lines) {
      if (run !== nativeRun || speakingId !== id) return;
      await nativeTTS.speak({ text, lang: lc || (P().lang === "English" || !P().lang ? "en-US" : langCode(P().lang)), rate: 0.95, pitch: 1.0, volume: 1.0, category: "playback" });
    }
    if (run === nativeRun && speakingId === id) { speakingId = null; ttsState = "idle"; updateAudioUI(); }
  } catch (e) { if (run === nativeRun && speakingId === id) { speakingId = null; audioMsg = "The device voice couldn't start. Check that a text-to-speech voice is installed in Android settings."; updateAudioUI(); } }
}
let audioMsg = "";
const IN_CLAUDE = /claude\.ai|claudeusercontent|anthropic/.test(location.hostname);
const NO_AUDIO = IN_CLAUDE ? "Sound can't play inside the Claude app on phones and tablets. Open Kairoute's website in Chrome instead. The story is written out below meanwhile."
  : "This browser didn't start the voice. Check that the volume is up and the phone isn't on silent, then tap play again. The story is written out below meanwhile.";
// The most natural-sounding device voice for a language: Google's online voices and anything marked
// Natural, Neural, Enhanced or Premium sound far less robotic than the basic offline ones.
function bestVoice(synth, want) {
  const norm = l => (l || "").replace("_", "-").toLowerCase(), pre = want.slice(0, 2).toLowerCase();
  const score = v => (/natural|neural|enhanced|premium|wavenet|studio/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 3 : 0) + (v.localService ? 0 : 1) + (norm(v.lang) === norm(want) ? 2 : 0) - (/compact|espeak/i.test(v.name) ? 5 : 0);
  return synth.getVoices().filter(v => norm(v.lang).startsWith(pre)).sort((x, y) => score(y) - score(x))[0] || null;
}
try { if (window.speechSynthesis) { speechSynthesis.getVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", () => {}); } } catch (e) {}
function speakBrowser(id, lines, lc) {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { speakingId = null; audioMsg = NO_AUDIO; updateAudioUI(); return; }
  // Short chunks: some browsers stop long utterances after about 15 seconds.
  const chunks = [];
  lines.map(shapeForSpeech).map(l => l.replace(/…/g, "")).forEach(l => (l.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [l]).forEach(sn => {
    sn = sn.trim(); if (!sn) return;
    const last = chunks[chunks.length - 1];
    if (last && (last + " " + sn).length < 220) chunks[chunks.length - 1] = last + " " + sn; else chunks.push(sn);
  }));
  // Always name the language and pick a matching voice, so the phone's default voice (which may be set
  // to another language) never reads an English story with foreign pronunciation.
  const want = lc || (P().lang === "English" || !P().lang ? "en-US" : langCode(P().lang)), pre = want.slice(0, 2).toLowerCase();
  let voice = null;
  try { voice = bestVoice(synth, want); } catch (e) {}
  voiceNow = voice ? `device voice "${voice.name.replace(/\s*\(.*\)$/, "")}"` : "your device voice";
  let started = false;
  try {
    chunks.forEach((t, i) => {
      const u = new SpeechSynthesisUtterance(t); u.lang = want; if (voice) u.voice = voice;
      // A guide's rhythm instead of a flat read: a touch slower, questions lift, the pitch moves a little between sentences.
      u.rate = 0.94; u.pitch = /\?\s*$/.test(t) ? 1.06 : [1, 1.03, 0.98][i % 3];
      u.onstart = () => { started = true; if (speakingId === id) { ttsState = "speaking"; updateAudioUI(); } };
      u.onerror = ev => { if (ev && (ev.error === "interrupted" || ev.error === "canceled")) return; if (speakingId === id && !started) { speakingId = null; audioMsg = NO_AUDIO; updateAudioUI(); } };
      if (i === chunks.length - 1) u.onend = () => { if (speakingId === id) { speakingId = null; ttsState = "idle"; updateAudioUI(); } };
      synth.speak(u);
    });
    if (synth.paused) synth.resume();
    ttsState = "starting"; updateAudioUI();
    setTimeout(() => { if (!started && speakingId === id && !synth.speaking) { speakingId = null; try { synth.cancel(); } catch (e) {} audioMsg = NO_AUDIO; updateAudioUI(); } }, 3000);
  } catch (e) { speakingId = null; audioMsg = NO_AUDIO; updateAudioUI(); }
}
function speakPhrase(p) {
  stopAudio();
  if (tts) { tts.speak(p.local, Object.assign({ voice: P().voice, rate: 0.85 }, p.lang ? { language: p.lang } : {})).catch(() => {}); return; }
  if (nativeTTS) { nativeTTS.speak({ text: p.local, lang: p.lang || "en-US", rate: 0.85 }).catch(() => {}); return; }
  if (window.speechSynthesis && window.SpeechSynthesisUtterance) { try { const u = new SpeechSynthesisUtterance(p.local); if (p.lang) u.lang = p.lang; u.rate = 0.85; speechSynthesis.speak(u); } catch (e) {} }
}
async function translateSite(site) {
  if (!aiReady()) return;
  const k = site.id + "|" + P().lang; translations[k] = { text: "", loading: true }; renderGuideOnly();
  try {
    await sample(`Translate this tour-guide narration into ${P().lang} for a traveler, keeping it warm and spoken. Keep place names as they are. Then add one paragraph starting with the ${P().lang} for "Things to look for" that lists these details: ${site.lookFor.join(" | ")}. Plain paragraphs, no markdown.\n\n${site.guide}`, {
      modelTier: "quick", onText: ({ text }) => { translations[k].text = text; const el = document.getElementById("tr-" + site.id); if (el) el.innerHTML = paras(text); }
    });
    translations[k].loading = false; renderGuideOnly();
  } catch (e) { translations[k] = { text: "", loading: false, error: "The translation didn't come through. Try again." }; renderGuideOnly(); }
}
let voiceNow = ""; // what the traveler is hearing, shown beside the play button
function updateAudioUI() {
  document.querySelectorAll("[data-play]").forEach(b => {
    const on = b.dataset.play === speakingId;
    b.innerHTML = on ? "■ Stop audio" : (b.dataset.label || "▶ Play audio guide");
    b.setAttribute("aria-pressed", on ? "true" : "false");
    const st = b.parentElement.querySelector(".state");
    if (st) st.textContent = on ? (ttsState === "starting" ? "Starting…" : `Playing${voiceNow ? " · " + voiceNow : ""}`) : (audioMsg || "");
  });
}

// Strictly the same place (used to keep a guide whole and avoid copies): same Wikidata id, same name, or names
// that match both ways. A one-way match is too loose here (Areopagus would swallow "Dionysiou Areopagitou" promenade).
// One place, one sight. Guides written from different sources name the same place differently ("Oia" and "Oia
// village", "Fira (Thira)" and "Fira caldera path", "Akrotiri" and "Akrotiri prehistoric town", a Greek and an
// English name), and sometimes list a small part of a place as its own sight ("Megalochori Bell Tower" beside
// "Megalochori"). samePlace() is the test; dedupeSites() applies it to a whole guide.
const PLACE_SMALL = new Set("the of and a an de la el le du del di da des los las in at on st saint san santa sv sveti agios agia agioi hagia".split(" "));
// Words that only describe the place itself (a village, its old town, its ruins): "Oia" and "Oia village" are one.
const PLACE_DESC = new Set("village town city old historic historical centre center prehistoric ancient archaeological site ruins remains settlement area district quarter neighborhood neighbourhood caldera path walk trail island isle".split(" "));
// Small features that belong to a bigger place rather than being sights of their own.
const PLACE_PART = new Set("bell tower belfry campanile clock beach boardwalk promenade square piazza plaza fountain statue viewpoint view lookout gate bridge steps stairs staircase lanes lane street streets alley harbour harbor marina pier".split(" "));
// Words naming a different kind of place: "Acropolis" and "Acropolis Museum" are two sights.
const PLACE_KIND = [["fountain", /\b(fountain|fontana|fuente|font)\b/i], ["worship", RELIGIOUS_RE], ["museum", /\b(museum|museo|musee|gallery|galleria)\b/i], ["castle", /\b(castle|castel|castello|fort|fortress|fortifications?|citadel|kastro|koules)\b/i], ["palace", /\b(palace|palazzo|palacio|palau)\b/i], ["market", /\b(market|mercato|mercat|mercado)\b/i], ["theatre", /\b(theatre|theater|teatro)\b/i], ["park", /\b(park|parc|parque|garden|gardens|jardin)\b/i], ["beach", /\b(beach|plage|playa|spiaggia)\b/i], ["lighthouse", /\b(lighthouse|faro)\b/i]];
// Words too common to tell two places apart ("San Lorenzo Maggiore" and "San Paolo Maggiore" are two churches).
const PLACE_GENERIC = new Set("maggiore major great grand new nuovo nuova old little small upper lower royal reale national nazionale nacional real".split(" "));
// One place under two names: two English names (Chania's Maritime / Nautical Museum), or the local-language name beside
// the English one (Duomo di Messina / Messina Cathedral, Fontana di Orione / Fountain of Orion).
const PLACE_SYN = { nautical: "maritime", naval: "maritime", duomo: "cathedral", cattedrale: "cathedral", catedral: "cathedral", cathedrale: "cathedral", kathedrale: "cathedral", catedrala: "cathedral",
  chiesa: "church", iglesia: "church", eglise: "church", kirche: "church", igreja: "church", basilique: "basilica", basilika: "basilica", cappella: "chapel", capilla: "chapel", chapelle: "chapel", kapelle: "chapel",
  museo: "museum", musee: "museum", museu: "museum", fontana: "fountain", fuente: "fountain", fontaine: "fountain", brunnen: "fountain", font: "fountain",
  palazzo: "palace", palacio: "palace", palais: "palace", palau: "palace", castello: "castle", castillo: "castle", chateau: "castle", castell: "castle", forte: "fort", fuerte: "fort",
  torre: "tower", tour: "tower", turm: "tower", orologio: "clock", reloj: "clock", horloge: "clock", astronomico: "astronomical", astronomique: "astronomical", regionale: "regional",
  santuario: "sanctuary", sanctuaire: "sanctuary", giardino: "garden", jardin: "garden", jardi: "garden", mercato: "market", mercado: "market", mercat: "market", marche: "market",
  ponte: "bridge", puente: "bridge", pont: "bridge", porta: "gate", puerta: "gate", teatro: "theatre", theater: "theatre", monte: "mount", mt: "mount", hill: "mount", lofos: "mount" };
// While a city's sights are compared, the city's own name tells nothing apart ("Acropolis of Athens" is the Athens
// guide's "Acropolis and Parthenon"); a name that is only the city's name keeps it.
let placeCity = null;
const placeWords = n => { const w = placeWords0(n), c = placeCity && w.filter(t => !placeCity.has(t)); return c && c.length ? c : w; };
const placeWords0 = n => keyOf(String(n || "").replace(/&/g, " and ")).split(" ").filter(t => t.length > 1 && !PLACE_SMALL.has(t)).map(t => t.replace(/s$/, "")).map(t => PLACE_SYN[t] || t);
const placeNames = x => { const n = String((x && x.name) || ""), alt = [...n.matchAll(/[([]([^)\]]+)[)\]]/g)].map(m => m[1]); return [n.replace(/[([][^)\]]*[)\]]/g, " ")].concat(alt, x && x.local && keyOf(x.local) !== keyOf(n) ? [String(x.local)] : []); }; // "Name (other name)", "Name [local name]" and the sources' local name
const placeKind = x => (PLACE_KIND.find(([, re]) => re.test(((x && x.name) || "") + " " + ((x && x.category) || ""))) || [""])[0];
const isFeat = t => PLACE_PART.has(t) || PLACE_KIND.some(([, re]) => re.test(t));
// How b relates to a: "same" (one place), "part" (b is a small part of a), or "".
// A sight shown by what it is ("Museum", "Local sight": no English name in any source) is matched by its own name.
const ownNamed = s => s && s.localOnly && (s.srcName || s.local) ? Object.assign({}, s, { name: s.srcName || s.local }) : s;
function placeRel(a, b) { a = ownNamed(a); b = ownNamed(b);
  if (!a || !b) return "";
  // Near-identical names count as one place only when neither has a telling word the other lacks: "Natural History
  // Museum of Crete" is not the "Historical Museum of Crete".
  const loose = (w, g) => { const gw = keyOf(g).split(" "); return keyOf(String(w).replace(/\(.*?\)/g, " ")).split(" ").filter(t => t.length > 1 && !SMALL_WORDS.has(t) && !PLACE_GENERIC.has(t) && !PLACE_DESC.has(t) && !gw.some(x => x === t || (x.length > 4 && t.length > 4 && (x.startsWith(t.slice(0, 5)) || t.startsWith(x.slice(0, 5)))))); };
  if (a.wd && b.wd && a.wd === b.wd) return "same";
  // The same name far apart is two places (Nov 23 sight check: Lübeck's Holstentor took the id of a Hamburg one 59 km away).
  if (KEngine.fin(a.lat) && KEngine.fin(b.lat) && hav(a, b) > 5) return "";
  if (keyOf(a.name) === keyOf(b.name) || (nameMatch(a.name, b.name) && nameMatch(b.name, a.name) && !loose(a.name, b.name).length && !loose(b.name, a.name).length)) return "same";
  const km = KEngine.fin(a.lat) && KEngine.fin(b.lat) ? hav(a, b) : null;
  // Two names for the same building (another language, another source): the same kind of place (a church, a
  // museum...) at the same spot, or a few steps apart and sharing a telling word of their names.
  // Two different museums or churches can stand side by side ("Lena's House" by the Aegean Maritime Museum) and a
  // guide's map spots can be rough, so names that tell them apart win: the telling words of one name must all be in
  // the other ("Prado Museum" and "Museo del Prado"). "Historical Museum of Crete" and "Natural History Museum of
  // Crete" are two museums. Only a name in another script (nothing to compare) is matched by the spot alone.
  const ka = placeKind(a), kb = placeKind(b);
  if (km != null && ka && ka === kb && km < 0.12) {
    const tell = n => placeWords(n).filter(t => !isFeat(t) && !PLACE_GENERIC.has(t));
    const na = placeNames(a).map(tell).filter(w => w.length), nb = placeNames(b).map(tell).filter(w => w.length);
    if ((!na.length || !nb.length) && km < 0.045) return "same";
    for (const x of na) for (const y of nb) { const [sh, lg] = x.length <= y.length ? [x, y] : [y, x]; if (sh.every(t => lg.includes(t))) return "same"; }
  }
  if (km == null || km > 2.5) return "";
  for (const na of placeNames(a)) for (const nb of placeNames(b)) {
    const wa = placeWords(na), wb = placeWords(nb); if (!wa.length || !wb.length) continue;
    // Describing words ("village", "prehistoric") are set aside only for a village or site, never for a building:
    // "Museum of Prehistoric Thera" and "Archaeological Museum of Thera" are two museums.
    const strip = !(ka && ka !== "beach") && !(kb && kb !== "beach");
    for (const [ca, cb] of strip ? [[wa, wb], [wa.filter(t => !PLACE_DESC.has(t)), wb.filter(t => !PLACE_DESC.has(t))]] : [[wa, wb]]) {
      if (!ca.length || !cb.length) continue;
      const [sh, lg, shortIsA] = ca.length <= cb.length ? [ca, cb, true] : [cb, ca, false];
      if (!sh.every(t => lg.includes(t))) continue;
      const extra = lg.filter(t => !sh.includes(t));
      if (!extra.length) return "same";
      if (!extra.some(isFeat) && km < 1.2) return "same"; // "Akrotiri" and "Akrotiri prehistoric town"
      // A small feature of a village or area named for it: "Megalochori Bell Tower" is part of "Megalochori".
      const bigKind = shortIsA ? ka : kb;
      if (shortIsA && sh.length === 1 && (!bigKind || bigKind === "beach") && extra.every(t => PLACE_PART.has(t) || PLACE_DESC.has(t)) && extra.some(t => PLACE_PART.has(t))) return "part";
    }
  }
  return "";
}
function samePlace(a, b) { return placeRel(a, b) === "same"; }
if (typeof window !== "undefined") window.__kairoutePlaceRel = (a, b, city) => { const was = placeCity; placeCity = city ? new Set(placeWords0(city)) : null; try { return [placeRel(a, b), placeRel(b, a), placeWords(a.name), placeWords(b.name), placeKind(a), placeKind(b), placeWords(a.name).map(isFeat)]; } finally { placeCity = was; } };
if (typeof window !== "undefined") window.__kairouteDedupe = (sites, farther) => { const c = { sites: JSON.parse(JSON.stringify(sites || [])), farther: JSON.parse(JSON.stringify(farther || [])) }; const n = dedupeSites(c); return { n, kept: allSites(c).map(x => ({ name: x.name, alias: x.alias || [], lookFor: x.lookFor || [] })) }; };
// Check hook (R-16 inside a bigger visit): one city's whole list through the one end check, with its sources as the app
// holds them; returns the city as the traveler's lists would show it.
if (typeof window !== "undefined") window.__kairouteFoldCity = (c0, src) => { const c = JSON.parse(JSON.stringify(c0)), k = keyOf(c.city || ""), had = k in fameAsked, was = fameAsked[k];
  if (src) fameAsked[k] = src; try { dedupeSites(c); } finally { if (had) fameAsked[k] = was; else delete fameAsked[k]; } return c; };
// Every guide the app holds, checked for two sights that are one place (for the safety net).
// Missing-sights audit (live check): for every guide the app holds, the sources' best-known places (the town's top 15
// and the top 8 day trips) and where each is in the guide: its own sight, folded into another (and how far apart), or
// missing. Also every fold whose two places are more than 1 km apart (two places, not two names for one).
if (typeof window !== "undefined") window.__kairouteFamousAudit = () => { ensureBuiltins(); const out = [], seen = new Set();
  for (const k in cities) { const c = cities[k]; if (!c || seen.has(c)) continue; seen.add(c); const src = fameAsked[keyOf(c.city)];
    const all = allSites(c), row = { city: c.city, sources: !!(src && src !== true), missing: [], folded: [], far: [], wideFolds: [] };
    for (const x of all) for (const m of x.merged || []) { const km = KEngine.fin(m.lat) && KEngine.fin(x.lat) ? hav(m, x) : null; if (km != null && km > 1 && !nameMatch(m.name, x.name) && !nameMatch(x.name, m.name)) row.wideFolds.push(`${m.name} -> ${x.name} (${km.toFixed(1)} km)`); }
    if (src && src !== true) {
      const vis = y => (y.src || []).some(t => /Wikivoyage|heritage|UNESCO/.test(t));
      const top = (src.stops || []).filter(y => y.lat != null && vis(y)).sort((a, b) => (b.sl || 0) - (a.sl || 0)).slice(0, 15), farTop = (src.far || []).slice().sort((a, b) => (b.sl || 0) - (a.sl || 0)).slice(0, 8);
      for (const [list, kind] of [[top, "town"], [farTop, "day trip"]]) for (const y of list) {
        const own = all.find(s => sameSight(y, s)); if (own) continue;
        const into = all.find(s => (s.merged || []).some(m => sameSight(y, m)) || (s.alias || []).some(a => typeof a === "string" && nameMatch(a, y.name) && nameMatch(y.name, a)));
        (into ? row.folded : row.missing).push(`${y.name} (${kind}, fame ${y.sl || 0})` + (into ? ` -> ${into.name}` : "")); }
    }
    out.push(row); }
  return out; };
if (typeof window !== "undefined") window.__kairouteDupCities = () => { ensureBuiltins(); const seen = new Set(); let n = 0, sights = 0; for (const k in cities) { const c = cities[k]; if (!c || seen.has(c)) continue; seen.add(c); n++; sights += allSites(c).length; } return { n, sights, left: window.__kairouteDupScan() }; };
if (typeof window !== "undefined") window.__kairouteNameCheck = () => cleanCity({ sites: [{ name: { name: "Casa Gallardo" }, lat: 40.42, lng: -3.70 }, { name: {}, lat: 40.42, lng: -3.70 }, { name: "Plaza Mayor", lat: 40.415, lng: -3.707 }] }, "Madrid").sites.map(x => x.name);
// Near twins: two sights of one city within 300 m whatever their names, with what the app knows of each (review tool).
if (typeof window !== "undefined") window.__kairouteTwins = () => { ensureBuiltins(); const out = [], seen = new Set(), f = x => [x.name, x.srcOnly ? "src" : "guide", x.wd || "-", x.local || "-", x.category || "-"].join(" | ");
  for (const k in cities) { const c = cities[k]; if (!c || seen.has(c)) continue; seen.add(c); const all = allSites(c).filter(x => KEngine.fin(x.lat));
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const d = hav(all[i], all[j]); if (d > 0.3) continue; out.push(c.city + " " + Math.round(d * 1000) + "m " + (placeRel(all[i], all[j]) || placeRel(all[j], all[i]) || "apart") + ": " + f(all[i]) + "  <>  " + f(all[j])); } }
  return out; };
if (typeof window !== "undefined") window.__kairouteDupScan = () => { ensureBuiltins(); const out = []; const seen = new Set(); for (const k in cities) { const c = cities[k]; if (!c || seen.has(c)) continue; seen.add(c); const all = allSites(c); for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const r = placeRel(all[i], all[j]) || placeRel(all[j], all[i]); if (r) out.push(c.city + ": " + all[i].name + " / " + all[j].name + " (" + r + ")"); } } return out; };
// Removes repeats and parts from a guide: of two names for one place the better known (a must-see, then the one
// with more written about it) stays; a part goes into the bigger place's "look for" list.
const DEDUPE_V = 7; const dedupeLog = []; // 7: build-time guide judgments (src/features/judged.js) fold or keep apart; 4: the city's own name tells nothing apart (Acropolis of Athens); 5: source ids and local names taken only from sure matches (old ones dropped, so wrong merges are undone); dedupeLog: what was folded, for the review tools
// Ids and local names a saved guide took from a loose source match can't be told from good ones, so all are dropped
// (folded copies too) and taken again, sure matches only, when the sources next load.
function dropSourceIds(c) { for (const x of allSites(c)) { delete x.wd; delete x.local; for (const m of x.merged || []) { delete m.wd; delete m.local; } } }
if (typeof window !== "undefined") window.__kairouteDedupeLog = () => dedupeLog.slice();
function dedupeSites(c) {
  if (!c) return 0;
  const was = placeCity; placeCity = c.city ? new Set(placeWords0(String(c.city).split(",")[0]).filter(t => t.length > 2)) : null;
  let n = 0; try { n = dedupeSites0(c); } finally { placeCity = was; }
  // A pick, a heart's lock or an area visit that named a sight folded away now names the sight that stayed (taken-off.js).
  if (n && c.folds && c.folds.length) { try { foldRemap(c, c.folds); } catch (e) {} }
  delete c.folds;
  return n;
}
function dedupeSites0(c) {
  let n = 0;
  const lists = [c.sites || [], c.farther || []], all = lists.flat(), gone = new Set();
  const rank = x => (x.mustSee ? 1000 : 0) + (x.unesco ? 100 : 0) + (x.quick ? -500 : 0) + (x.srcOnly ? -50 : 0) + String(x.guide || "").length / 100 + (x.builtin ? 0 : 1); // a written sight beats a bare one from the sources
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    const a = all[i], b = all[j]; if (gone.has(a) || gone.has(b)) continue;
    if (judgedApart(a, b)) continue; // judged two visits (own building and ticket), whatever the names say
    let r = placeRel(a, b), big = a, small = b;
    if (!r) { r = placeRel(b, a); if (r) { big = b; small = a; } }
    if (!r) continue;
    try { dedupeLog.push({ city: c.city || "", kept: (r === "same" && rank(b) > rank(a) ? b : big).name, gone: (r === "same" && rank(b) > rank(a) ? a : small).name, rel: r }); } catch (e) {}
    if (r === "same") { if (rank(b) > rank(a)) { big = b; small = a; } big.mustSee = big.mustSee || small.mustSee; big.alias = [...new Set([...(big.alias || []), small.name, small.id])];
      // A name that joins more places ("Colosseum and Roman Forum" folded into "Roman Forum") is kept as the shown name, so
      // the place it adds (the Colosseum) never disappears from the guide.
      const pw = n => placeWords(String(n).replace(/\(.*?\)|\[.*?\]/g, " ")), wb = pw(big.name), ws = pw(small.name); // bracketed notes ("via boat", a local name) aren't more places
      if (/\s(and|&)\s/i.test(String(small.name).replace(/\(.*?\)|\[.*?\]/g, " ")) && ws.length > wb.length && wb.every(t => ws.includes(t))) { big.alias = [...new Set([...big.alias.filter(x => x !== small.name), big.name])]; big.name = small.name; } }
    else { big.lookFor = [...new Set([...(big.lookFor || []), small.name])].slice(0, 6); big.alias = [...new Set([...(big.alias || []), small.id])]; }
    // A copy of what was folded is kept, so a fold the rules later tell apart can be undone (undoMerges).
    { const copy = Object.assign({}, small); delete copy.merged; big.merged = (big.merged || []).filter(x => x.id !== copy.id).concat([copy]); }
    if (small.id != null && small.id !== big.id) (c.folds = c.folds || []).push({ from: small.id, to: big.id, name: small.name, into: big.name, rel: r });
    gone.add(small); n++;
  }
  // A sight inside a bigger visit's grounds, however it got on the list, is seen in that visit (R-16, Nov 28: the
  // Erechtheion and the Theatre of Dionysus offered beside the Acropolis; source-sights.js, srcInsideOf).
  { const src0 = typeof fameAsked !== "undefined" && c.city ? fameAsked[keyOf(c.city)] : null, src = src0 && src0 !== true ? src0 : null;
    const into = new Map();
    for (const small of (c.sites || []).slice()) { if (gone.has(small)) continue; const big = srcInsideOf(small, c, src, gone, into); if (!big || gone.has(big)) continue;
      try { dedupeLog.push({ city: c.city || "", kept: big.name, gone: small.name, rel: "inside" }); } catch (e) {}
      big.lookFor = [...new Set([...(big.lookFor || []), small.name])].slice(0, 8); big.alias = [...new Set([...(big.alias || []), small.id])];
      big.mustSee = big.mustSee || small.mustSee; srcPartTime(big, small);
      { const copy = Object.assign({}, small); delete copy.merged; copy.inside = true; big.merged = (big.merged || []).filter(x => x.id !== copy.id).concat([copy]); }
      if (small.id != null && small.id !== big.id) (c.folds = c.folds || []).push({ from: small.id, to: big.id, name: small.name, into: big.name, rel: "part" });
      gone.add(small); into.set(small, big); n++; } }
  if (n) { c.sites = (c.sites || []).filter(x => !gone.has(x)); c.farther = (c.farther || []).filter(x => !gone.has(x)); }
  return n;
}
// Undoes folds the current rules tell apart (two different museums side by side were once folded as one): a kept copy
// goes straight back; a fold from before copies were kept is fetched back from the saved guide (restoreSplits).
function undoMerges(c, key) {
  let back = 0;
  for (const list of [c.sites || [], c.farther || []]) for (const big of list.slice()) {
    for (const m of (big.merged || []).slice()) { if (!judgedApart(m, big) && (placeRel(m, big) || placeRel(big, m))) continue;
      if (m.inside && (judgedWholeOf(m, [big]) === big || (sib => srcInsideOf(m, { city: c.city, sites: [big].concat(sib) }, null, new Set(sib), new Map(sib.map(x => [x, big]))) === big)((big.merged || []).filter(x => x !== m)))) continue;   // still inside it (R-16, or judged so)
      if (m.inside) srcPartTime(big, m, true);
      big.merged = big.merged.filter(x => x !== m); big.alias = (big.alias || []).filter(x => x !== m.name && x !== m.id); big.lookFor = (big.lookFor || []).filter(x => x !== m.name);
      list.push(m); back++; try { dedupeLog.push({ city: c.city || "", kept: big.name, gone: m.name, rel: "undone" }); } catch (e) {} }
    const copies = new Set((big.merged || []).map(x => x.name));
    for (const nm of big.alias || []) { if (typeof nm !== "string" || !/[A-Z ]/.test(nm) || copies.has(nm)) continue; // ids are lower-case words joined by dashes
      const ghost = { name: nm, lat: big.lat, lng: big.lng, category: big.category };
      if (!placeRel(ghost, big) && !placeRel(big, ghost)) { c.restore = [...new Set([...(c.restore || []), nm])]; restoreKeys.add(key); } }
  }
  return back;
}
// Check hooks: sources marked on a made-up guide (a loose hit must not give a sight another place's id), and a saved
// guide from before DEDUPE_V 5 with a fold made by a wrong shared id (it must come back apart).
if (typeof window !== "undefined") window.__kairouteFameMarkTest = (sites, src, city) => { const c = { city: city || "Test", sites: JSON.parse(JSON.stringify(sites)), farther: [] }; const k = "__fm"; try { fameMark(c, src); } catch (e) { return { error: e.message }; } return { names: c.sites.map(x => x.name), wd: c.sites.map(x => x.wd || null) }; };
if (typeof window !== "undefined") window.__kairouteUpgradeTest = (sites, city) => { const c = { city: city || "Test", sites: JSON.parse(JSON.stringify(sites)), farther: [], ddV: 4 }; dropSourceIds(c); undoMerges(c, "__up"); restoreKeys.delete("__up"); dedupeSites(c); return c.sites.map(x => x.name); };
// Check hook: fold a made-up guide and return the names it keeps.
if (typeof window !== "undefined") window.__kairouteFoldNames = (sites, city) => { const c = { city: city || "Test", sites: JSON.parse(JSON.stringify(sites)), farther: [] }; dedupeSites(c); return c.sites.map(x => x.name); };
const restoreKeys = new Set();
if (typeof window !== "undefined") window.__kairouteUndoCheck = () => { const M = (id, name, lat, lng) => ({ id, name, lat, lng, category: "Museum" });
  const c = { city: "Test", sites: [Object.assign(M("a", "Natural History Museum of Crete", 35.3414, 25.1327), { merged: [M("b", "Historical Museum of Crete", 35.3412, 25.1325)], alias: ["Historical Museum of Crete", "b", "Maritime Museum of Chania"] }), Object.assign(M("p", "Prado Museum", 40.4138, -3.6921), { alias: ["Museo del Prado", "museo-prado"] })], farther: [] };
  const n = undoMerges(c, "__test"); restoreKeys.delete("__test"); return { n, names: c.sites.map(x => x.name), restore: c.restore || [] }; };
// Fetches back sights folded away before copies were kept, from the guide saved for every traveler (no AI writing).
async function restoreSplits() {
  if (typeof freeAI === "undefined" || !freeAI || !restoreKeys.size) return;
  for (const key of [...restoreKeys]) { restoreKeys.delete(key);
    const c = cities[key], d = (trip.days || []).find(x => x.cityKey === key || keyOf(x.destination) === key); if (!c || !d || !(c.restore || []).length) continue;
    try { const raw = await cachedGuide(d); if (!raw) continue; const fresh = recheckSaved(cleanCity(raw, d.destination)); if (!fresh) continue; const want = new Set(c.restore.map(keyOf)), have = new Set(allSites(c).map(x => x.id));
      for (const [from, into] of [[fresh.sites || [], c.sites = c.sites || []], [fresh.farther || [], c.farther = c.farther || []]]) for (const x of from) {
        if (!want.has(keyOf(x.name)) || allSites(c).some(y => keyOf(y.name) === keyOf(x.name))) continue;
        if (have.has(x.id)) x.id = x.id + "-r"; into.push(x); have.add(x.id); want.delete(keyOf(x.name));
        allSites(c).forEach(y => { if (Array.isArray(y.alias)) y.alias = y.alias.filter(a => keyOf(a) !== keyOf(x.name)); });
        try { dedupeLog.push({ city: c.city || "", kept: "", gone: x.name, rel: "restored" }); } catch (e) {} }
      c.restore = [...want].length ? c.restore.filter(n => want.has(keyOf(n))) : undefined; save(); render();
    } catch (e) {}
  }
}
function carryGuide(prev, c) {
  const have = allSites(c);
  const ids = new Set(have.map(x => x.id));
  // A kept sight whose id the new guide already uses gets a new id; the old one stays among its aliases, so picks,
  // hearted plans and shown plans that name it still find it.
  const keep = (list, into) => (list || []).forEach(x => { if (!x || have.some(y => samePlace(x, y))) return; const k = Object.assign({}, x); if (prev.builtin) k.builtinCopy = true; /* R-30: checked writing, not the AI's */ if (ids.has(k.id)) { k.alias = [...new Set([...(k.alias || []), k.id])]; k.id = k.id + "-k"; } ids.add(k.id); into.push(k); have.push(k); });
  c.farther = c.farther || [];
  keep(prev.sites, c.sites); keep(prev.farther, c.farther);
  dedupeSites(c);
}
if (typeof window !== "undefined") {
  // Test hooks: a fresh guide that lost sights gets them back; naming a sight the guide has never makes a copy.
  window.__kairouteCarryCheck = () => { const city = cityFor(day()); if (!city) return null; const prev = JSON.parse(JSON.stringify(city)), c = JSON.parse(JSON.stringify(city)); const gone = c.sites.splice(0, 2).concat((c.farther || []).splice(0, 1)); carryGuide(prev, c); return { gone: gone.map(x => x.name), back: gone.filter(x => allSites(c).some(y => samePlace(x, y))).map(x => x.name), dup: allSites(c).length - allSites(prev).length, lost: allSites(prev).filter(x => !allSites(c).some(y => y.id === x.id || y.id === x.id + "-k")).map(x => x.name + (KEngine.fin(x.lat) ? "" : " (no map spot)")) }; };
  window.__kairouteFind = name => { const n = allSites(cityFor(day())).length; addPlaces(day(), name); return { before: n, after: allSites(cityFor(day())).length }; };
}
// A new guide for the city carries every pick to the same sight; the app's own list stays the app's (Nov 16: on the
// live site the shared guide replaced the built-in one, the list read as the traveler's, and Pompeii never led Naples).
function carryPicks(x, prev, c) { const was = selKey(x); x.selected = remapPicks(x, prev, c); readyKeep(x, was); }
if (typeof window !== "undefined") window.__kairouteSeedKeep = i => { const d = trip.days[i], c = cityFor(d), out = [];
  const why = () => (window.__kairouteLeadWhy(i) || {}).seedSig; out.push(why());
  const spare = allSites(c).find(s => !(d.selected || []).includes(s.id) && !s.far && fitsWith(d, [s.id])); if (spare) addPick(d, spare.id, false); out.push(why());
  const nc = JSON.parse(JSON.stringify(c)); [...(nc.sites || []), ...(nc.farther || [])].forEach(s => { s.id = "n-" + s.id; }); carryPicks(d, c, nc); out.push(why(), (d.selected || []).every(id => /^n-/.test(id)));
  return out; };
function remapPicks(x, prev, c) {
  const old = allSites(prev), now = allSites(c), out = [];
  // The same place in the new guide: by id, by place, or (merged into a bigger sight or renamed) by its old id among
  // the aliases. A pick never just vanishes: one the new guide can't place stays as it was, with a note.
  const find = (id, o) => now.find(s => s.id === id && (!o || samePlace(o, s))) || (o && now.find(s => samePlace(o, s))) || now.find(s => (s.alias || []).includes(id));
  (x.selected || []).forEach(id => { const o = old.find(s => s.id === id); const n = find(id, o);
    if (n) { if (!out.includes(n.id)) { out.push(n.id); rememberPick(x, n); } }
    else if (!out.includes(id)) { out.push(id); if (typeof offNote === "function") offNote(x, o || { id }, "The new city guide doesn't have it", "gone"); } });
  if (x.anchor && !out.includes(x.anchor)) { const o = old.find(s => s.id === x.anchor), n = o && now.find(s => samePlace(o, s)); x.anchor = n ? n.id : null; }
  // The order the traveler dragged the stops into follows the same places into the new guide (its sights can have new ids).
  const mapIds = ids => { const r = []; ids.forEach(id => { const o = old.find(s => s.id === id), n = find(id, o); if (n && !r.includes(n.id)) r.push(n.id); }); return r; };
  if (Array.isArray(x.order)) { const r = mapIds(x.order); if (r.length > 1) x.order = r; else delete x.order; }
  if (x.mealAt) for (const k of Object.keys(x.mealAt)) { if (x.mealAt[k] === "^") continue; const r = mapIds([x.mealAt[k]]); if (r.length) x.mealAt[k] = r[0]; else delete x.mealAt[k]; }
  if (x.pendingOrder && Array.isArray(x.pendingOrder.prev)) x.pendingOrder.prev = mapIds(x.pendingOrder.prev);
  if (x.askReady && Array.isArray(x.askReady.order)) x.askReady.order = mapIds(x.askReady.order);
  return out;
}
// ---------- Rendering ----------
const $view = document.getElementById("view");
const FULL_VIEWS = { lobby: () => renderLobby(), settings: () => renderSettings(), privacy: () => renderPrivacy(), terms: () => renderTerms() };
// Built-in guides (cities1-4.js) fill in any city on the trip that has no guide yet.
let builtinsReady = false;
function ensureBuiltins() {
  if (builtinsReady || typeof BUILTIN_CITIES === "undefined") return; builtinsReady = true;
  for (const [raw, keys] of BUILTIN_CITIES) {
    const c = Object.assign(cleanCity(raw, raw.city), { ai: false, builtin: true }); dedupeSites(c);
    // A written guide (saved, synced or shared) never hides a sight the built-in guide has: those are
    // added back (Naples' written guide had Amalfi but not Sorrento; the built-in one the other way round).
    for (const k of keys) { if (!cities[k]) cities[k] = c; else if (cities[k] !== c && !cities[k].builtin) carryGuide(c, cities[k]); }
  }
}
// Fold-out sections stay open across re-renders, so a tap inside one never snaps it shut.
// Only the traveler's own taps count: a fold the app drew open (a note that needs a decision today) is not carried
// to other days (UI check, Nov 20: Mykonos' open notes stayed open on every later day).
const openFolds = new Set(); let foldTap = null;
document.addEventListener("click", e => { const sm = e.target.closest && e.target.closest("summary"); if (sm) foldTap = { sm, t: Date.now() }; }, true);
// The traveler's tap on a fold's title is kept as the tap ends, open or shut as the tap leaves it (the browser opens or
// shuts it right after every handler of the tap has run), however busy the page is before the browser says it toggled;
// a redraw made during the tap draws the fold as the tap leaves it. (Dec 31, E215, the release check's every button
// pressed: on a slow test machine the trip cost's fold, tapped open on the Journal, was shut again by the next redraw:
// kept only when the browser's word that it toggled came within 1.5 s of the tap, which a busy page delays.)
document.addEventListener("click", e => {
  const sm = e.target.closest && e.target.closest("summary"), el = sm && sm.parentElement;
  if (!el || el.tagName !== "DETAILS" || el.classList.contains("moremenu") || e.defaultPrevented) return;
  const k = foldKey(sm), open = !el.open; if (open) openFolds.add(k); else openFolds.delete(k);
  if (!el.isConnected) document.querySelectorAll("#view details").forEach(x => { const s2 = x.querySelector("summary"); if (s2 && foldKey(s2) === k) x.open = open; });
  else if (!open) foldShutStill(sm, el);
});
// A fold shut by a tap keeps its title where it was on the screen (R-28). Shutting it can leave the page shorter than
// where it is scrolled to, and the browser then pulls the whole page back, the title with it (Jan 1 2027, E223: on the
// Guide, "Local words · Italian" shut from near the top of a phone screen moved 599 px down under the finger; on the
// live app too). Room as tall as what the fold shuts away goes at the end of the screen with the tap, before the fold
// shuts (the room the hold keeps there), so the page never gets shorter than where it is. It must be there before: right
// after a tap, before any watcher of the page has its turn, the browser lays the page out, and a page shorter than
// where it is scrolled to is pulled back then. Once the fold has shut, the room the page can do without is taken back
// (endStill, below). Nothing is scrolled. Not on Choose sights (it keeps its own place).
function foldShutStill(sm, el) {
  if (view === "sites" || !el.closest("#view")) return; // (a fold in a box over the screen leaves the page as it is)
  const here = () => view === "trip" ? "trip" : view + "|" + trip.active, key = here(), p = holdScroller(sm);
  const h = Math.ceil(el.getBoundingClientRect().height - sm.getBoundingClientRect().height); if (!(h >= 1)) return;
  if (holdRoom.key !== key) holdRoom = { key, pane: "", top: 0, end: 0 };
  holdRoom.pane = p ? p.dataset.pane || "view" : ""; holdRoom.end += h; placeHoldRoom();
}
document.addEventListener("toggle", e => {
  const el = e.target; if (!el.matches || !el.matches("details") || el.classList.contains("moremenu")) return;
  const sm = el.querySelector("summary"); if (!sm || !foldTap || foldTap.sm !== sm || Date.now() - foldTap.t > 1500) return;
  const k = foldKey(sm); if (el.open) openFolds.add(k); else openFolds.delete(k);
}, true);
// A fold is known by its title without its count ("More nearby (12)" is still "More nearby" after a tick makes it 11),
// so ticking a sight inside one never closes it (Nov 18 phone test: the fold shut and the next tap missed); a fold
// whose title says something that changes as it is worked out ("Estimated cost: adding up your days…", then the sum)
// is known by its name, a class "fold-<name>", so it stays open as its title fills in (E215). (A class, not a data-
// name: the screen keeps the thing tapped in place by what tells it apart, its data- names among them, and with one the
// fold became a piece to keep in place: tapping "Make my storybook" above it scrolled the page 136 px by itself.)
// A fold inside one thing on the screen (a stop of the day, a sight's card, a sight's entrance fee row) is known by that
// thing too: folds that share a title are kept apart, so opening one sight's "Entrance fee not included · more" never
// opens every other such fold on the day at the next redraw (Dec 31, E217: three on one day, all three opened).
const foldOwn = el => { const o = el && el.closest && el.closest("[data-stop],[data-card],[data-tix]"); return o ? "|" + (o.dataset.stop || o.dataset.card || o.dataset.tix) : ""; };
const foldKey = sm => { const el = sm.parentElement, f = el && el.classList ? [...el.classList].find(c => c.startsWith("fold-")) : null; return view + "|" + (f ? "fold:" + f.slice(5) : sm.textContent.replace(/\(\d+\)|\d+/g, "").replace(/\s+/g, " ").trim() + foldOwn(el)); };
// A piece of a screen drawn again on its own, outside a redraw of the whole screen (the trip steps' "Your days" when a
// date is changed, the offline card as it saves, a sight's entrance fee row, the won't-fit box as a sight in its list is
// ticked back), keeps each fold the traveler tapped open, as a redraw of the screen does: drawn from its template, such
// a fold came back shut, under the traveler's finger (Dec 31, E216). The box sits over the screen, so the whole page is watched.
const foldsBack = recs => { if (!openFolds.size) return;
  for (const r of recs) for (const n of r.addedNodes) { if (n.nodeType !== 1) continue;
    for (const el of [...(n.matches("details") ? [n] : []), ...n.querySelectorAll("details")]) { const sm = el.querySelector("summary"); if (!el.open && sm && openFolds.has(foldKey(sm))) el.open = true; } } };
const foldObs = typeof MutationObserver === "function" && document.body ? new MutationObserver(foldsBack) : null;
if (foldObs) foldObs.observe(document.body, { childList: true, subtree: true });
// The page never gets shorter than where it is scrolled to by a change of its own (R-28). A piece of the screen drawn
// again on its own can leave the page shorter than where the traveler has it, and the browser then pulls the whole page
// back, under the finger (Jan 1 2027, E223: the Journal's trip cost, tapped shut while it was still adding up, came down
// 24 px a second later as its title lost a line, with the page at its end). So, after such a change and before the page
// is laid out again, room taller than any page goes at the end of the part of the screen that scrolls (the room the
// hold keeps there): the browser never has a page shorter than where it is scrolled to. Then the room the page can do
// without is taken back, as much as leaves it no shorter than where it is scrolled to: only room below the screen goes,
// nothing is scrolled and nothing on the screen moves. Until then nothing may ask where things are or how they look
// (that lays the page out, shorter, and it is pulled back at once), so the part that scrolls is the one the browser
// said has scrolled; if the room turns out not to be in what scrolls, it is taken away again and all is as it was. The
// same takes back the room a fold shut by a tap needed (foldShutStill, above). A redraw of the whole screen keeps its
// own place (the hold, R-28); not on Choose sights, which keeps its own place.
const END_ROOM = 100000; // px, taller than any page: there only until the page is measured, before the screen is drawn
// What has scrolled on this screen, as the browser says it did: asking the page's look instead (which part scrolls)
// lays the page out on a screen whose look depends on its size (the Day plan's top), and it is pulled back then (Jan 1,
// E223). Only since the screen was opened: where the screen before it was scrolled to means nothing on this one, and a
// screen shorter than that is drawn from where it ends (with room kept there, the wide tablet's Trip page opened 664 px
// down, its panels squeezed).
let winMoved = false, scrolledEls = new WeakSet(), endOn = "";
document.addEventListener("scroll", e => { const t = e.target; if (t === document) { if (window.scrollY > 0) winMoved = true; } else if (t && t.nodeType === 1 && t.scrollTop > 0) scrolledEls.add(t); }, { capture: true, passive: true });
const endStill = recs => {
  const vw = document.getElementById("view"); if (view === "sites" || !vw) return;
  const room = x => x.nodeType === 1 && x.classList.contains("holdroom"); // (the room itself, put or taken away)
  let t = null; for (const r of recs) { const n = r.target.nodeType === 1 ? r.target : r.target.parentElement;
    if (r.type === "childList" && [...r.addedNodes, ...r.removedNodes].every(room)) continue;
    if (n && vw.contains(n) && !n.closest(".holdroom, .maplibregl-map")) { t = n; break; } }
  if (!t) return;
  // The part of the screen that scrolls, around the change: a panel of the screen, the screen, or the page
  let pn = null; for (let a = t; a && a !== vw; a = a.parentElement) if (scrolledEls.has(a)) { if (!a.matches(".pane[data-pane]")) return; pn = a; break; } // (a box that scrolls on its own keeps its own place)
  const host = pn ? pn.dataset.pane : scrolledEls.has(vw) ? "view" : winMoved ? "" : null; if (host === null) return; // (nothing scrolled: nothing to pull back)
  const key = view === "trip" ? "trip" : view + "|" + trip.active;
  if (holdRoom.key !== key) holdRoom = { key, pane: host, top: 0, end: 0 };
  else if (holdRoom.pane !== host && (holdRoom.end || holdRoom.top)) return; // (room kept in another part of the screen stays there)
  const had = holdRoom.end; holdRoom.pane = host; holdRoom.end += END_ROOM; placeHoldRoom();
  const sc = pn || (host === "view" ? vw : null), sp = (pn || vw).querySelector(':scope > .holdroom[data-at="end"]');
  const tall = sc ? sc.scrollHeight : document.documentElement.scrollHeight;
  // Not the part that scrolls after all (it grew with the room, or the room is not in what scrolls): as it was
  if (!sp || tall < END_ROOM || (sc && sc.clientHeight >= END_ROOM)) { holdRoom.end = had; placeHoldRoom(); if (endObs) endObs.takeRecords(); return; }
  const at = sc ? sc.scrollTop : window.scrollY, spare = Math.floor(sc ? tall - at - sc.clientHeight : tall - at - innerHeight);
  // Taking back all of it takes away the gap before it too: only when there is room to spare for that as well (or the
  // part is at its top, where a shorter page is never pulled back).
  const prev = sp.previousElementSibling, gap = prev ? Math.max(0, sp.getBoundingClientRect().top - prev.getBoundingClientRect().bottom) : 0;
  holdRoom.end -= at < 1 || spare >= holdRoom.end + gap ? holdRoom.end : Math.max(0, Math.min(spare, holdRoom.end - 1)); placeHoldRoom();
  if (endObs) endObs.takeRecords(); // (its own room put and taken back)
};
const endObs = typeof MutationObserver === "function" && document.body ? new MutationObserver(endStill) : null;
if (endObs) endObs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["open"] });
// The Day plan's More menu closes on any tap outside it, and after picking one of its items.
document.addEventListener("click", e => {
  document.querySelectorAll("details.planmore[open]").forEach(m => { if (!m.contains(e.target) || e.target.closest(".menuitem:not(.toggle)")) m.open = false; });
}, true);
// The More menu is placed on screen from where its button actually is: lined up with the button, kept
// clear of the side rail / bottom tab bar and the screen edges, and flipped above the button when there
// is no room below. Nothing on the page can clip it or cover it, on any day or screen size.
// It is placed when it opens, and placed again when the page or a pane moves or the screen turns. Only the opening may
// scroll the page to make room for it, once; placing it again never scrolls the page (Dec 31, E211: placed again on every
// scroll, a menu too tall for its room scrolled the page again on every scroll it had made itself, and once its button
// was pinned to the screen, as the countdown's is when the page passes it, nothing it did moved the button: on a phone's
// Guide the page ran on by itself to its end while the menu was open, and the menu went back to its top on each step).
function placeMenu(m, opening) {
  const p = m.querySelector(".menupanel"), sm = m.querySelector("summary"); if (!p || !sm) return;
  const vw = document.documentElement.clientWidth, vh = window.innerHeight, pad = 8;
  let minL = pad, maxB = vh - pad;
  const tabs = document.querySelector(".tabs");
  if (tabs) { const t = tabs.getBoundingClientRect(), cs = getComputedStyle(tabs);
    if (cs.position === "fixed" && t.width && t.height) {
      if (t.left <= 0 && t.height > vh * .6) minL = Math.max(minL, t.right + pad);          // side rail
      else if (t.bottom >= vh - 1 && t.width > vw * .6) maxB = Math.min(maxB, t.top - pad); // bottom bar
    } }
  const w = Math.min(320, vw - minL - pad), was = p.scrollTop; // how far the menu was scrolled inside: kept (E176)
  p.style.position = "fixed"; p.style.width = w + "px"; p.style.minWidth = "0"; p.style.right = "auto";
  p.style.maxHeight = ""; p.style.overflowY = "auto";
  const b = sm.getBoundingClientRect();
  if (b.bottom < 0 || b.top > vh) { m.open = false; return; }   // button scrolled away: close the menu
  let left = b.right - w;                       // right edges line up when that fits
  if (left < minL) left = b.left;               // otherwise left edges line up
  left = Math.max(minL, Math.min(left, vw - pad - w));
  p.style.left = left + "px";
  let h = p.scrollHeight, below = maxB - b.bottom - 4, above = b.top - 4 - pad;
  if (opening && h > below && h > above && !m._scrolled) {
    // Too tall for either side as it opens: scroll the page up just enough for the whole menu to fit under its button.
    let sc = m.parentElement; while (sc && sc !== document.body && !(sc.scrollHeight > sc.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(sc).overflowY))) sc = sc.parentElement;
    const need = Math.min(h - below + 4, b.top - pad - 60);
    if (need > 0) { m._scrolled = true; if (!sc || sc === document.body) window.scrollBy(0, need); else sc.scrollTop += need; try { placeMenu(m); } finally { m._scrolled = false; } return; }
  }
  if (h <= below || below >= above) { p.style.top = (b.bottom + 4) + "px"; p.style.bottom = "auto"; p.style.maxHeight = Math.max(120, below) + "px"; }
  else { p.style.top = Math.max(pad, b.top - 4 - Math.min(h, above)) + "px"; p.style.bottom = "auto"; p.style.maxHeight = above + "px"; }
  if (was) p.scrollTop = was;
}
document.addEventListener("toggle", e => { const m = e.target; if (m.matches && m.matches("details.planmore") && m.open) placeMenu(m, true); }, true);
// The back-to-the-ship countdown never leaves the screen: once the page scrolls it out of view, it pins to the top.
function pinChip() {
  pinDay(); const c = document.getElementById("cdCard"); if (!c) return pinBand();
  const was = c.classList.contains("pinned"), row = document.getElementById("dayRow");
  const at = topEdge() + 8 + (row && row.classList.contains("pinned") ? row.offsetHeight - 2 : 0); // pins just below the pinned day strip
  // Pinning leaves the card's whole box behind, width as well as height (R-28; Nov 24 feel check: the empty card shrank to
  // no width, the buttons beside it on the phone's wrapped header moved up a line and the whole page jumped 50 px).
  if (!was) { const r = c.getBoundingClientRect(); if (r.height && r.top < at) { if (window.__kairoutePlant !== "pinbox") c.style.width = r.width + "px"; c.style.height = r.height + "px"; c.classList.add("pinned"); } } // "pinbox": planted bug for steady-all PIN-STEADY
  else if (c.getBoundingClientRect().top >= at) { c.classList.remove("pinned"); c.style.height = ""; c.style.width = ""; }
  pinBand();
}
// What is fixed at the very top above every pinned piece: the back-to-the-ship countdown bar on the day itself (live.js
// sets --topbar while it shows). The day strip and the countdown chip pin below it, never under it (Dec 27 2026, E174:
// on the Guide, Choose sights and Tour screens of a trip in progress they had pinned at the top edge, under the bar).
const topEdge = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--topbar")) || 0;
// A pinned strip or banner never covers content (Richard, Nov 24: the LEAVE BY banner sat over a sight's name). Everything
// pinned at the top forms ONE solid band: --pinh is its real height, measured; the page paints it opaque (no card shows
// around or between the pinned pieces), sticky bars sit below it, and the app's own scrolling lands content under it.
function pinBand() {
  const root = document.documentElement; let h = 0;
  const row = document.getElementById("dayRow"), c = document.getElementById("cdCard");
  if (row && row.classList.contains("pinned")) h = Math.max(h, row.getBoundingClientRect().bottom);
  const cs = c && c.classList.contains("pinned") && c.querySelector(":scope > summary");
  if (cs) h = Math.max(h, cs.getBoundingClientRect().bottom + 6);
  h = Math.ceil(h); if (window.__kairoutePlant === "noband") h = 0; // planted bug for tools/ui/pinned-band-check.cjs (R-32)
  if (h > 0) { root.style.setProperty("--pinh", h + "px"); root.classList.add("pinband"); }
  else { root.style.removeProperty("--pinh"); root.classList.remove("pinband"); }
}
// Scrolled down on a phone: the day strip itself pins to the top (Richard, Nov 14), so any day can be picked without
// scrolling back up. A spacer keeps its place so the page doesn't jump. Tablets never need it (their header stays put).
function pinRow() {
  const row = document.getElementById("dayRow"), root = document.documentElement; if (!row) return false;
  let sp = document.getElementById("dayRowSpace");
  if (!sp) { sp = document.createElement("div"); sp.id = "dayRowSpace"; sp.setAttribute("aria-hidden", "true"); row.insertAdjacentElement("afterend", sp); }
  const was = row.classList.contains("pinned"), can = !row.hidden && row.offsetParent !== null || was;
  let on = false; const T = topEdge();
  if (!row.hidden && can) on = was ? sp.getBoundingClientRect().top < T : row.getBoundingClientRect().top < T;
  if (on !== was) {
    // The spacer also takes the gap the row leaves in its header (Nov 23 feel check: the header shrank 6 px, a jolt as
    // scrolling starts). Measured before pinning, so the page is laid out once.
    if (on) { const cs = row.parentElement ? getComputedStyle(row.parentElement) : null, gap = cs && /flex|grid/.test(cs.display) && (cs.gridTemplateAreas || "none") === "none" ? parseFloat(cs.rowGap) || 0 : 0; // a header laid out in named areas keeps the row's place
      sp.style.height = row.offsetHeight + gap + "px"; row.classList.add("pinned"); }
    else { row.classList.remove("pinned"); sp.style.height = ""; }
  }
  root.classList.toggle("rowpinned", on);
  if (on) root.style.setProperty("--rowh", row.offsetHeight + "px"); else root.style.removeProperty("--rowh");
  return on;
}
function pinDay() {
  const row = pinRow(), p = document.querySelector(".daypin"), h = p && p.parentElement; if (!p) return;
  p.classList.toggle("on", !row && h.getBoundingClientRect().bottom < 8); // the pinned strip already says which day
}
const replaceMenus = () => { pinChip(); document.querySelectorAll("details.planmore[open]").forEach(m => placeMenu(m)); }; // placed again: never scrolls the page (E211)
// A menu scrolled inside itself stays where the finger took it: only the page or a panel of the page moving places the
// open menus again (Dec 27, E176: every scroll inside a menu taller than the room left placed it again, back at its top,
// so on a tablet's Guide the countdown's last button, Check the ship's clock, stayed below the screen's edge).
window.addEventListener("resize", replaceMenus); document.addEventListener("scroll", e => { const t = e.target; if (t && t.closest && t.closest(".menupanel")) return; replaceMenus(); }, true);
// ---- First-run walkthrough: four short, skippable screens; replay from Settings > How Kairoute works ----
// Each screen promises only what works right now (aiCan): with the AI off there is no photo import and no Ask your guide.
const coachSlides = () => [
  aiCan("tripImport") ? ["🧭", "Plan a trip in a minute", "Tap <b>Plan a new trip</b>. Type where you're going, or snap a photo of your itinerary or cruise schedule. Kairoute builds every day for you."]
    : ["🧭", "Plan a trip in a minute", "Tap <b>Plan a new trip</b> and add each stop in order, the way it's booked: city stays and cruises. Kairoute builds every day for you."],
  ["🗺️", "Your day plan", "The <b>Day plan</b> tab shows your route on a map with times, real places to eat on the way, and what's happening locally. Tap <b>Choose sights</b> to add or remove anything."],
  ["🎧", "Start the tour", "On the day, tap <b>Start the tour</b>. Kairoute walks you stop to stop and tells each place's story, like a private guide. In churches and museums it switches to text unless your earbuds are in."],
  aiCan("askQuestions") ? ["💬", "Ask your guide", "Curious about something? Use <b>Ask your guide</b> on any stop. Type, or tap 🎤 and ask out loud. No signal? Your question is saved and answered when you're back online."]
    : ["📶", "Ready for no signal", "Before you go, tap <b>Download for offline</b> on the Trip page while you're on Wi-Fi. The day plans, maps, stories and the back-to-the-ship countdown then work with no signal."]
];
let coachStep = (() => { try { return localStorage.getItem("kairoute.intro1") ? -1 : 0; } catch (e) { return -1; } })();
function coachHTML() {
  const COACH = coachSlides(); if (coachStep < 0 || coachStep >= COACH.length) return "";
  const [art, title, body] = COACH[coachStep], last = coachStep === COACH.length - 1;
  return `<div class="coach" role="dialog" aria-modal="true" aria-label="How Kairoute works"><div class="sheet">
    <div class="art" aria-hidden="true">${art}</div><span class="eyebrow">How Kairoute works · ${coachStep + 1} of ${COACH.length}</span><h2>${title}</h2><p>${body}</p>
    <div class="row"><div class="dots">${COACH.map((x, i) => `<i class="${i === coachStep ? "on" : ""}"></i>`).join("")}</div>
      <div class="actions">${last ? "" : `<button class="btn ghost small" data-act="coachskip">Skip</button>`}<button class="btn" data-act="coachnext">${last ? "Let's go" : "Next"}</button></div></div></div></div>`;
}
function coachDone() { coachStep = -1; try { localStorage.setItem("kairoute.intro1", "1"); } catch (e) {} }
// On tablets the header stays put and each screen scrolls inside its own panels (see "Tablet app layout" in shell.html).
// Re-renders of the same screen keep each panel where it was; toTop() sends them all back to the top.
let paneMemo = { key: "", pos: {} };
function panes() { return [document.getElementById("view"), ...document.querySelectorAll("#view .pane[data-pane]")].filter(Boolean); }
// What the app says back to the traveler's own press, its progress or why it couldn't (the lines with class "said"), is
// where the traveler can see it (Jan 1, E221: on a phone the Trip page draws those lines above the day form, below the
// whole trip list, so Build the guide ran the page to its top and the traveler saw nothing of the build, or of why it
// failed). A line already on the screen before the redraw is left where it is; a new one out of sight is brought to the
// middle of the screen, and the hold on what was under the finger (R-28) gives way to it, also when the hold's own second
// look, a moment later, would move it out of sight (an upright tablet: the form's panel held on the button pressed put
// "Type a city first." above the panel's top). Going to the top of a screen right after such a redraw (toTop, in the
// same step) ends on the line too.
let saidKeep = null, saidTask = null;
const saidSeen = el => { const r = el.getBoundingClientRect(); if (!r.height || r.bottom <= 0 || r.top >= innerHeight) return false;
  const at = document.elementFromPoint(Math.min(Math.max(r.left + Math.min(r.width / 2, 40), 1), innerWidth - 2), Math.min(Math.max(r.top + Math.min(r.height / 2, 20), 1), innerHeight - 2));
  return !!at && (at === el || el.contains(at)); };
function keepSaid() { const el = saidKeep, no = renderNo; if (!el || !el.isConnected) return;
  const keepSaidNow = () => { if (renderNo !== no || !el.isConnected || saidSeen(el)) return; holdOff = no; try { el.scrollIntoView({ block: "center" }); } catch (e) {} };
  keepSaidNow(); requestAnimationFrame(keepSaidNow); } // (after the hold's own look of the next frame, asked for first)
function toTop() { holdOff = renderNo; window.scrollTo(0, 0); panes().forEach(el => { el.scrollTop = 0; }); keepSaid(); }
// A redraw that only moves to another day or screen (or brings news that can't change a plan) keeps the plans
// already made; any other redraw follows a change, so plans are made fresh (see planStore).
// Speed: answers from the internet (rides, ratings, restaurants, weather, events, the guide's walk-throughs) often
// land a few at a time right after a tap. Each used to redraw the whole screen on its own; now answers arriving
// close together share one redraw, and it waits until the traveler's finger is off the screen and the page has
// stopped scrolling, so a tap or a scroll is never held up by a redraw. keep: the news can't change a plan.
let drTimer = 0, drKeep = true, lastTouch = 0, drLast = 0, pressing = false; // drLast: when the last data redraw ran
if (typeof window !== "undefined") { const touched = () => { lastTouch = Date.now(); };
  // The traveler's own hands only (a scroll the app makes itself after a redraw doesn't count).
  ["pointerdown", "touchstart", "touchmove", "wheel", "keydown", "click"].forEach(t => window.addEventListener(t, touched, { capture: true, passive: true }));
  // While a finger or the mouse button is down, a redraw would swap the button under it and the tap would be lost.
  window.addEventListener("pointerdown", e => { pressing = true; touchMark(e.target, true); }, { capture: true, passive: true });
  ["change", "input"].forEach(t => window.addEventListener(t, e => touchMark(e.target), { capture: true, passive: true }));
  // A click also means the finger is up: a release the page never hears (the button under it redrawn away, a tap
  // the browser turned into a click on its own) must not leave every redraw and the offline check waiting forever.
  ["pointerup", "pointercancel", "click"].forEach(t => window.addEventListener(t, () => { pressing = false; lastTouch = Date.now(); }, { capture: true, passive: true })); }
// While answers keep streaming in (the first minute of a trip asks hundreds of things), redraws are spaced at least
// ~0.9 s apart, so the screen is never redrawn back to back.
function dataRender(keep) { drKeep = drKeep && !!keep; if (!drTimer) drTimer = setTimeout(drRun, Math.max(120, 900 - (Date.now() - drLast))); }
// What the screen shows depends on: the screen, the day, and what that day's plan was made from.
let shownFp = "";
function viewFp() { try { const d = day(); if (!d || typeof d !== "object") return view + "|-|" + dataGen; const e = planStore.map.get(planKey(d)); return view + "|" + trip.active + "|" + (view === "trip" ? dataGen : dayFp(d, e ? e.rides : [])); } catch (e) { return "x" + dataGen; } }
function drRun() {
  // Waits for the traveler's hands: nothing pressed, and 600 ms since the last tap, touch or scroll (time for a second tap).
  const quiet = Date.now() - lastTouch; if (pressing || quiet < 600) { drTimer = setTimeout(drRun, pressing ? 200 : 600 - quiet); return; }
  drTimer = 0; drLast = Date.now(); const k = drKeep; drKeep = true;
  // A page that is drawn and right stays still: an answer that changed nothing the screen shows (another city's
  // guide, a ride on another day) doesn't redraw it. News that can't change a plan (events) always does.
  if (!k && viewFp() === shownFp) return;
  // Answers are tracked by each plan's fingerprint (dayFp), so a redraw for them never throws away plans that
  // didn't use them.
  redrawStill(true);
}
let planKeep = false;
function renderKeep() { const was = planKeep; planKeep = true; try { render(); } finally { planKeep = was; } }
// R-28, one rule for every redraw that isn't a tap (late answers, guides, classic day trips, the clock): the screen
// stays put. On Choose sights, render() already keeps the card in view where it was on screen; putting the old page
// position back afterwards undid that whenever something above the card had changed size, and the cards jumped
// (Nov 27, Richard: "jumping again" once classic day trips and faster answers arrived while the page was open).
let renderSpotted = false;
// R-28 on every screen (Choose sights keeps its own card rule, viewSpot): the thing the traveler last touched stays
// where it was on screen through every redraw of the same screen, the one its own tap causes and any later one. A
// redraw swaps every piece of the page for a new one, so the thing is found again by what it is (its id, its data,
// its name), else by the nearest piece around it that can be told apart. Where the page cannot scroll far enough to
// make up for something above that went away or came in, the page keeps that much room until the screen is left
// (Nov 27, every button pressed: the example trip's note went away on the first change to any day and every control
// below it moved up 106 to 189 px from under the finger). A note at the top of a screen stays until the traveler
// closes it or leaves the screen (tripNote): it never goes away as a side effect of a tap elsewhere.
let touchEl = null, touchRef = null, touchWas = null, touchText = "", touchListy = false, touchNear = [], touchNearUp = 0, holdOn = "", tripNote = false, holdRoom = { key: "", pane: "", top: 0, end: 0 }, holdOff = -1;
const holdKeyOf = el => { const ds = Object.keys(el.dataset).filter(k => !/^press/.test(k)).sort().map(k => k + "=" + el.dataset[k]).join(","); return el.tagName + "|" + (el.id || "") + "|" + ds + "|" + (el.getAttribute("name") || "") + (el.id || ds ? "" : "|" + (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40)); };
const holdAll = key => key[0] === "@" ? [...document.querySelectorAll("#view " + key.slice(1))] : [...document.querySelectorAll("#view " + key.split("|")[0])].filter(o => holdKeyOf(o) === key); // "@": a box known by its look (E220)
const holdScroller = nx => { let p = nx.parentElement; while (p && p !== document.body && !(p.scrollHeight > p.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(p).overflowY))) p = p.parentElement; return p && p !== document.body && p !== document.documentElement ? p : null; };
const holdAt = p => (p ? p.scrollTop : window.scrollY);
function touchMark(t, press) {
  if (!t || !t.closest || !t.closest("#view")) return;
  const el = t.closest("button, a, input, select, textarea, summary, label, [data-act], [role=button]") || t;
  if (press || el !== touchEl) touchNear = touchNearOf(el);
  { const names = o => Object.keys(o.dataset).filter(k => !/^press/.test(k)).sort().join(","), mine = names(el); touchListy = false;
    if (mine) for (const o of document.querySelectorAll("#view " + el.tagName)) if (o !== el && names(o) === mine && holdKeyOf(o) !== holdKeyOf(el)) { touchListy = true; break; } }
  // Where it was under the finger, for a press that changes the page before the redraw (text size, a setting).
  try { touchWas = { top: el.getBoundingClientRect().top, at: holdAt(holdScroller(el)), t: performance.now() }; } catch (e) { touchWas = null; }
  touchEl = el; touchRef = null; touchText = (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80);
  try { const chain = []; for (let a = el; a && a.id !== "view" && chain.length < 5; a = a.parentElement) if (a === el || a.id || Object.keys(a.dataset).some(k => !/^press/.test(k))) { const key = holdKeyOf(a); chain.push([key, holdAll(key).indexOf(a)]); }
    // The box the finger is in, when it has no name of its own but is the only one of its look on the page (a page's
    // head), comes before the things next to the finger: when the thing pressed goes away, the box stays where it was,
    // not the page held on something that moved for a reason of its own (Jan 1, E220: with the storybook's Try again on
    // the Journal, the head's Make my storybook was one of two alike, so Memory video held still a card below the
    // finger, and its own card, opening above that card, ran the page 142 px up under the finger; on a tablet, with
    // nothing above the finger on the screen, the page was held the same way on a thing below it: 73 px).
    const v = document.getElementById("view"); let b = el; while (v && b.parentElement && b.parentElement !== v && !b.parentElement.matches(".pane") && v.contains(b.parentElement)) b = b.parentElement;
    if (v && b !== el && b.parentElement && b.classList.length && !b.id && !Object.keys(b.dataset).some(k => !/^press/.test(k))) { const key = "@" + b.tagName.toLowerCase() + [...b.classList].map(c => "." + CSS.escape(c)).join(""), r = b.getBoundingClientRect(); let pin = false; for (let a = b; a && a !== v; a = a.parentElement) if (/sticky|fixed/.test(getComputedStyle(a).position)) pin = true;
      if (!pin && r.height && r.height <= innerHeight * 0.4 && holdAll(key).length === 1) chain.push([key, 0]); }
    touchRef = chain; } catch (e) {}
}
// When the thing touched is gone after the redraw (a menu that closes, a choice that is taken, a card that shuts),
// what was on the screen next to the finger stays where it was instead: the named things in sight, nearest first,
// each the only one of its kind on the page. Things above the finger come first: when the thing pressed goes away,
// what is below it closes up and what is above it stays.
function touchNearOf(el) {
  try {
    const c0 = el.getBoundingClientRect(), mid = (c0.top + c0.bottom) / 2, cand = [], count = new Map();
    for (const a of document.querySelectorAll("#view *")) {
      if (!a.id && !Object.keys(a.dataset).some(k => !/^press/.test(k))) continue;
      const key = holdKeyOf(a); count.set(key, (count.get(key) || 0) + 1);
      if (a.contains(el) || el.contains(a)) continue;
      const r = a.getBoundingClientRect(); if (!r.height || r.height > innerHeight * 0.4 || r.bottom < 0 || r.top > innerHeight) continue;
      cand.push([key, Math.abs((r.top < mid && r.bottom > mid ? mid : r.top) - mid) + r.height / 1000 + (r.top > mid ? 1e5 : 0), a]);
    }
    const pinned = a => { for (; a && a.id !== "view"; a = a.parentElement) if (/sticky|fixed/.test(getComputedStyle(a).position)) return true; return false; };
    const near = cand.filter(c => count.get(c[0]) === 1).sort((a, b) => a[1] - b[1]).slice(0, 60).filter(c => !pinned(c[2])).slice(0, 16);
    touchNearUp = near.filter(c => c[1] < 1e5).length; return near.map(c => c[0]);
  } catch (e) { return []; }
}
function touchSpot(pkey) {
  if (!touchRef || !touchRef.length) return null;
  const chain = [];
  const shown = a => !!(a && a.getClientRects().length), pinnedAt = a => { for (; a && a.id !== "view"; a = a.parentElement) if (/sticky|fixed/.test(getComputedStyle(a).position)) return true; return false; };
  touchRef.forEach(([key, n], i) => { const a = i === 0 && touchEl && touchEl.isConnected ? touchEl : holdAll(key)[n]; if (shown(a)) chain.push([key, n, a.getBoundingClientRect().top, a, 0, i === 0 ? touchText : "", i > 0]); });
  // A pinned thing does not scroll. A bar pinned to the page that is still there after the redraw needs nothing; an
  // open menu floats over the page, and the page behind it stays put through the things next to the finger.
  if (chain.length && chain[0][0] === touchRef[0][0] && touchWas && performance.now() - touchWas.t < 1500 && Math.abs(holdAt(holdScroller(chain[0][3])) - touchWas.at) < 1) chain[0][2] = touchWas.top;
  const floatKey = chain.length && chain[0][0] === touchRef[0][0] && pinnedAt(chain[0][3]) ? chain[0] : null;
  const floatOver = !!floatKey && (() => { for (let a = floatKey[3]; a && a.id !== "view"; a = a.parentElement) if (getComputedStyle(a).position === "fixed") return true; return false; })();
  if (floatKey) chain.length = 0;
  else if (chain.length) { const r = chain[0][3].getBoundingClientRect(); if (!r.height || r.bottom < 0 || r.top > innerHeight) return null; } // scrolled out of sight: nothing to keep under the finger
  // A box much taller than the screen says little about what is under the finger (its top can stay while its
  // inside moves): such boxes come last, after the named things next to the finger. The card the finger is in
  // comes before them.
  const big = chain.filter((c, i) => i > 0 && c[3].getBoundingClientRect().height > innerHeight * 1.2);
  big.forEach(c => chain.splice(chain.indexOf(c), 1));
  touchNear.forEach((key, i) => { const same = holdAll(key), a = same[0]; if (same.length !== 1 || !shown(a)) return; const r = a.getBoundingClientRect(); if (r.height && r.height <= innerHeight * 0.4 && r.bottom > 0 && r.top < innerHeight) chain.push([key, 0, r.top, a, 1, "", false, i < touchNearUp]); });
  chain.push(...big);
  if (!chain.length) return null;
  const no = renderNo;
  let pre = null, after = null;
  const scroller = holdScroller, at = holdAt;
  const run = again => {
    if (again && (view === "trip" ? "trip" : view + "|" + trip.active) !== pkey) return 0; // the traveler is on another screen now: nothing of this one is held there
    if (holdOff === no) return 0; // the app has since scrolled on purpose (to the top, to what the tap opened)
    if (floatKey && !floatOver && shown(holdAll(floatKey[0])[floatKey[1]])) return 0;
    // The named things next to the finger, after a redraw that put the page in a new order (a ride changed, the
    // stops re-sorted): one of them may have moved with its card while the page around it stayed. The move most of
    // them agree on is the page's; things above the finger are asked first, the nearest wins a tie.
    if (!again) { const seen = up => chain.filter(c => c[4] && (!up || c[7])).map(c => { const o = holdAll(c[0]); return o.length === 1 && shown(o[0]) ? [c, o[0].getBoundingClientRect().top - c[2]] : null; }).filter(Boolean);
      let v = seen(true); if (v.length < 2) v = seen(false);
      let best = null, bn = 1; for (const [c, d] of v) { const k = v.filter(x => Math.abs(x[1] - d) <= 4).length; if (k > bn) { bn = k; best = c; } }
      if (best) { const i = chain.indexOf(best), j = chain.findIndex(c => c[4]); if (i > j) { chain.splice(i, 1); chain.splice(j, 0, best); } } }
    for (const [key, n, top, , near, text, box] of chain) {
      // The thing touched, in a list that was put in a new order: the one that says the same, not the one in the same place.
      const same = holdAll(key), said = text && same.length > 1 ? same.filter(o => (o.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80) === text) : [], nx = said.length === 1 ? said[0] : same[n]; if (!shown(nx)) continue;
      // One of a list of alike things (choices, rows) that now says something else is another thing in its place.
      if (text && touchListy && said.length !== 1 && (nx.textContent || "").replace(/\s+/g, " ").trim().slice(0, 80) !== text) continue;
      if (near && same.length !== 1) continue;
      // A box around the thing touched that is one of several alike (a ride row among ride rows) is told apart only
      // by its place in the line, and the redraw may have changed the line (a ride that became a walk): not used.
      if (box && same.length !== 1) continue;
      const p = scroller(nx);
      // Later in the same frame: only when the page is where this left it, or where it was before the redraw (a
      // caller that put the old position back); anywhere else, the app scrolled on purpose and that stands.
      if (again && Math.abs(at(p) - after) > 1 && Math.abs(at(p) - pre) > 1) return 0;
      let dy = nx.getBoundingClientRect().top - top; if (same.length > 1 && Math.abs(dy) > innerHeight * 2) return 0; // one of several alike, and far away: not the same thing any more
      if (Math.abs(dy) >= 1) { if (p) p.scrollTop += dy; else window.scrollBy(0, dy); }
      let left = nx.getBoundingClientRect().top - top;
      if (Math.abs(left) >= 1) {
        if (holdRoom.key !== pkey) holdRoom = { key: pkey, pane: "", top: 0, end: 0 };
        holdRoom.pane = p ? p.dataset.pane || "view" : "";
        // Room put at the top to hold a thing down is taken back first when it must go up again (a head that shrank as
        // its button went away, and grew back as it came back): a page shorter than the screen cannot be scrolled, and
        // the room would have kept the thing where it put it (Jan 1, E220: on an upright tablet, the storybook's Try
        // again came back 28 px lower after a tap).
        const back = left > 0 ? Math.min(holdRoom.top, Math.round(left)) : 0;
        if (back) { holdRoom.top -= back; placeHoldRoom(); left = nx.getBoundingClientRect().top - top; }
        if (Math.abs(left) >= 1) {
          if (left < 0) holdRoom.top += Math.ceil(-left); else holdRoom.end += Math.ceil(left);
          placeHoldRoom(); if (left > 0) { if (p) p.scrollTop += left; else window.scrollBy(0, left); }
          left = nx.getBoundingClientRect().top - top;
        }
      }
      after = at(p); return left;
    }
    return 0;
  };
  return { run, before: () => { pre = at(scroller(chain[0][3])); } };
}
function placeHoldRoom() {
  // Only on the screen it was made for, and never on Choose sights (it keeps its own place): a hold made for the screen
  // just left, finishing a frame later, put a spacer at the top of Choose sights that the next redraw took away (R-28,
  // Nov 28 live upright check, Messina: 172 px).
  const here = view === "trip" ? "trip" : view + "|" + trip.active; if (view === "sites" || holdRoom.key !== here) return;
  const host = holdRoom.pane && holdRoom.pane !== "view" ? document.querySelector(`#view .pane[data-pane="${CSS.escape(holdRoom.pane)}"]`) : document.getElementById("view"); if (!host) return;
  for (const [at, h] of [["top", holdRoom.top], ["end", holdRoom.end]]) {
    let sp = host.querySelector(`:scope > .holdroom[data-at="${at}"]`);
    if (!h) { if (sp) sp.remove(); continue; }
    if (!sp) { sp = document.createElement("div"); sp.className = "holdroom"; sp.dataset.at = at; sp.setAttribute("aria-hidden", "true"); sp.style.cssText = "flex:none;pointer-events:none"; }
    sp.style.height = h + "px";
    if (at === "top") { if (host.firstElementChild !== sp) host.insertBefore(sp, host.firstElementChild); } else if (host.lastElementChild !== sp) host.appendChild(sp);
  }
}
function redrawStill(keep) { const y = window.scrollY; if (keep) renderKeep(); else render(); if (!renderSpotted && Math.abs(window.scrollY - y) > 1) window.scrollTo(0, y); }
// A redraw asked for while one is being drawn is drawn right after it, never inside it (Dec 31, E213: a field being typed
// in, taken off the screen by a redraw, fires its change, and the change asked for a redraw of its own while the first
// was still putting the screen in: the app failed with "The node to be removed is no longer a child of this node", what
// was typed was lost and the keyboard taken away).
let renderDepth = 0, renderAgain = false;
function render() {
  if (renderDepth) { renderAgain = true; return; }
  renderDepth++;
  try { renderNow(); } finally { renderDepth--; if (renderAgain) { renderAgain = false; setTimeout(() => render(), 0); } }
}
function renderNow() {
  renderNo++; if (!planKeep) planGen++;
  // A won't-fit or closed box belongs to the day it was opened on: going to another day closes it,
  // never leaving it over that day's list (Nov 20 sweep: El Escorial's box from one Madrid day covered the next day).
  { const box = document.querySelector(".fitbox"); if (box && (box.dataset.day !== String(trip.active) || (box.dataset.view && box.dataset.view !== view))) { box.remove(); if (typeof fitState !== "undefined") fitState = null; if (typeof closedState !== "undefined") closedState = null; } } // ...and to the screen it was opened on: going to another screen closes it (Nov 28 feel check: a box left open covered the journal and settings)
  if (trip.unopened && /^(plan|sites|trip|guide|tour|journal)$/.test(view)) { delete trip.unopened; save(); } // the traveler has opened it now
  if (view !== "sites") pickFrozen = null; // coming back to the sights list sorts it afresh
  if (faithPrefsTidy()) save();
  if (tidyDests(trip)) save();
  if (restoreKeys.size) setTimeout(restoreSplits, 1500); // sights once folded by mistake come back from the saved guide
  if (trip.prefsSeen !== prefsSig()) { try { dropUnwanted(); } catch (e) {} trip.prefsSeen = prefsSig(); save(); } // interests changed (here or on another device)
  faithSweep();
  bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); avoidMeals = new Set();
  if (["sites", "plan", "trip", "guide"].includes(view)) settlePicks(day());
  const pkey = view + "|" + trip.active, pos = {}, winY = window.scrollY;
  // Choose sights: the side panel (filters, time left, notes such as "Moved from Sun") never shrinks while the traveler
  // is on the page, so a note going away can't pull the list up where the page can't scroll to make up for it (Nov 23:
  // unticking near the top on an upright tablet moved the cards 85 px). Grows are made up for by keeping the card in place.
  const sideMin = view === "sites" && paneMemo.key === pkey ? (document.querySelector("#view .sitesside") || {}).offsetHeight || 0 : 0;
  panes().forEach(el => { pos[el.dataset.pane || "view"] = el.scrollTop; });
  // A menu or the countdown's details that the traveler has open stays open through a background re-render
  // (data arriving, live updates); only a tap outside or picking an item closes it.
  const menuKey = el => el.id || ((el.querySelector("summary") || {}).getAttribute && el.querySelector("summary").getAttribute("aria-label")) || "";
  const openMenus = [...document.querySelectorAll("#view details.moremenu[open]")].map(menuKey).filter(Boolean);
  // What the traveler has typed and not yet sent stays through a redraw they did not cause (answers arriving, sync, the
  // clock), with the keyboard where it was. A redraw their own tap or entry causes draws the fields as the app decides
  // (Dec 31, E213: answers arriving in the first seconds after the app opens redrew Settings, emptied the group code
  // being typed and took the keyboard away).
  const own = typeof window !== "undefined" && window.event && window.event.isTrusted && /^(click|submit|change|keydown|pointerup|touchend)$/.test(window.event.type);
  const typed = own ? [] : [...document.querySelectorAll("#view input[id], #view textarea[id]")].filter(e => !/^(checkbox|radio|file|hidden|button|submit|reset|range|color|image)$/.test(e.type) && (e.value !== e.defaultValue || e === document.activeElement))
    .map(e => { let sel = null; if (e === document.activeElement) try { sel = [e.selectionStart, e.selectionEnd]; } catch (x) { sel = [null, null]; } return { id: e.id, v: e.value, sel }; });
  // What the app said back before this redraw, and whether the redraw is the traveler's own: their tap or entry, or the
  // first redraw in the 10 s after it, for a press whose work starts after a lookup (see keepSaid, E221).
  const saidText = e => e.textContent.replace(/\s+/g, " ").trim(), saidWas = new Set([...document.querySelectorAll("#view .said")].map(saidText)), saidOwn = own || !!(touchWas && performance.now() - touchWas.t < 10000);
  // Choose sights redrawn on the same visit by anything (a plan or fit answer arriving, the clock): the card last
  // ticked, else the first card in view, stays where it was on screen (R-28; Nov 24 gate, Vienna: a badge above grew
  // to two lines 1-2 s after a tick and pushed the ticked card down 12 px).
  if (paneMemo.key !== pkey) { spotRef = null; openCard = null; } // the card kept in place belongs to one visit of one day (Nov 28: a card ticked on day 4 was "kept" on day 5)
  const spot = view === "sites" && paneMemo.key === pkey ? viewSpot() : null;
  const sheet = view === "sites" && paneMemo.key === pkey ? sheetSpot() : null; // the open card's panel, drawn again with the screen, keeps its place too
  // Every other screen: what the traveler last touched stays where it was (R-28).
  // The Trip page is one screen whichever day is open in it.
  const hkey = view === "trip" ? "trip" : pkey, hold = view !== "sites" && holdOn === hkey ? touchSpot(hkey) : null; if (hold) hold.before(); holdOn = hkey;
  touchWas = null; // the place at the touch counts for the first redraw after it only
  if (holdRoom.key !== hkey) holdRoom = { key: "", pane: "", top: 0, end: 0 };
  if (endOn !== hkey) { endOn = hkey; winMoved = false; scrolledEls = new WeakSet(); } // (what was scrolled belongs to the screen before)
  // A note about one day's picks belongs to that day's screen: it is gone on any other.
  if (movedNote && movedAt && movedAt !== pkey) movedNote = ""; movedAt = movedNote ? pkey : "";
  if (view !== "trip") tripNote = false;
  renderView();
  if (view === "sites") cardSheet(); // the open card's details panel, drawn again with the card
  if (holdRoom.key === hkey) placeHoldRoom();
  if (sideMin) { const sd = document.querySelector("#view .sitesside"); if (sd) sd.style.minHeight = sideMin + "px";
    // Side panel above the list (upright tablet): it doesn't grow either, so a note appearing there ("moved here", a
    // suggestion) can't push the list down (Nov 28, live answers: 58 px). The panel scrolls to show the note instead.
    const mn = document.querySelector("#view .sitesmain");
    if (sd && mn && sd.getBoundingClientRect().bottom <= mn.getBoundingClientRect().top + 1) { sd.style.maxHeight = sideMin + "px"; const nt = sd.querySelector("#movedNote, #suggestNote"); if (nt) { const below = nt.getBoundingClientRect().bottom - sd.getBoundingClientRect().bottom; if (below > 0) sd.scrollTop += below + 8; } } }
  if (view === "sites") { if (listRoomKey !== pkey || !sideMin) { listRoom = 0; listRoomKey = pkey; } else if (listRoom) placeRoom(); }
  { const v = document.getElementById("view"), app = !FULL_VIEWS[view] || /^(settings|privacy|terms)$/.test(view);
    document.documentElement.classList.toggle("appview", app);
    // Tablets and computers: the screens live in a slim rail on the left (see "Navigation rail" in shell.html)
    const tabsEl = document.querySelector("header.top .tabs");
    const setv = /^(settings|privacy|terms)$/.test(view);
    document.documentElement.classList.toggle("railnav", app && view !== "tour" && (setv || !FULL_VIEWS[view]) && tabsEl && !tabsEl.hidden);
    document.documentElement.classList.toggle("nohead", view === "trip" || view === "journal" || setv);
    document.documentElement.classList.toggle("setview", setv);
    if (v) { v.dataset.v = view; v.classList.toggle("panes", app && !!v.querySelector(":scope > .plangrid, :scope > .guidegrid, :scope > .sitesgrid, :scope > .tripgrid, :scope > .setpage")); }
    paneMemo.same = paneMemo.key === pkey; paneMemo.key = pkey; }
  { const old = document.querySelector(".coach"); if (old) old.remove(); const ch = coachHTML(); if (ch) document.body.insertAdjacentHTML("beforeend", ch); }
  if (askNotice && !FULL_VIEWS[view]) { const v = document.getElementById("view"); if (v) v.insertAdjacentHTML("afterbegin", `<p class="banner ok" role="status">${esc(askNotice)} <button class="linkbtn" data-act="asknoticeok">OK</button></p>`); }
  mountMaps(); youAfterRender(); liveAfterRender(); offAfterRender(); seenAfterRender(); backAfterRender();
  if (openMenus.length && paneMemo.same) document.querySelectorAll("#view details.moremenu").forEach(el => { if (openMenus.includes(menuKey(el))) { el.open = true; try { placeMenu(el); } catch (e) {} } });
  if (typed.length && paneMemo.same) typed.forEach(t => { const e = document.getElementById(t.id); if (!e || e.value !== e.defaultValue) return; if (e.value !== t.v) e.value = t.v;
    if (t.sel && document.activeElement !== e) try { e.focus({ preventScroll: true }); if (t.sel[0] != null) e.setSelectionRange(t.sel[0], t.sel[1]); } catch (x) {} }); // typed and not yet sent: kept (E213)
  if (openFolds.size) document.querySelectorAll("#view details").forEach(el => { const sm = el.querySelector("summary"); if (sm && openFolds.has(foldKey(sm))) el.open = true; });
  if (foldObs) foldObs.takeRecords(); // (the screen's own folds are put back just above, before its places are put back: not again a moment later)
  // A re-render of the same screen (live updates, sync, data arriving) never moves what you're looking at:
  // put every panel, and the page itself, back exactly where it was, after folds have reopened.
  if (paneMemo.same) { panes().forEach(el => { const y = pos[el.dataset.pane || "view"]; if (y) el.scrollTop = y; }); if (winY && Math.abs(window.scrollY - winY) > 1) window.scrollTo(0, winY); }
  if (sheet) { sheet(); requestAnimationFrame(() => sheet(true)); }
  centerChip(); shownFp = viewFp(); pinChip();
  // After the pinned strip has its spacer back, and once more just before the screen is drawn: pieces filled in right
  // after the redraw (answers already at hand, delivered a moment later) can still change what is above the card.
  renderSpotted = !!spot || !!hold;
  if (spot) { spot(); requestAnimationFrame(spot); }
  if (hold) { hold.run(); requestAnimationFrame(() => hold.run(true)); }
  // The redraw the traveler's press caused, and the one that ends the work it started (busy until then), when the
  // traveler has not touched the screen since: on a tablet the answer replacing the progress line is taller than it, and
  // the hold on the form below it put its first line above the top of the panel (E221, 22 px).
  saidKeep = null;
  { const s = [...document.querySelectorAll("#view .said")].find(e => !saidWas.has(saidText(e))), mine = saidOwn || !!(saidTask && lastTouch <= saidTask.t);
    if (s && mine) { saidKeep = s; keepSaid(); Promise.resolve().then(() => { if (saidKeep === s) saidKeep = null; }); }
    saidTask = busy && saidOwn ? { t: Date.now() } : busy ? saidTask : null; }
  seedSoon();
  if (endObs) endObs.takeRecords(); // (a redraw of the whole screen keeps its own place: the hold above)
}
// Speed: a new trip's days get their starting picks in the background, one day at a time while the app is idle,
// instead of all at once on the tap that first opens a day (that tap used to take a second or more). The picks
// are the same either way: earlier days in a city always choose first (see seedPicks).
let seedTimer = 0;
const seedNext = () => trip.days.find(o => !o.selected && !noShore(o) && cityFor(o));
if (typeof window !== "undefined") window.__kairouteSeedDone = () => !seedNext(); // checks: every day has its starting picks
function seedSoon() {
  if (seedTimer || !seedNext()) return;
  const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 2000 }) : f => setTimeout(f, 300);
  seedTimer = setTimeout(() => idle(seedStep), 250);
}
function seedStep() {
  seedTimer = 0;
  if (view === "wizard" || view === "tour" || fitState || closedState || document.querySelector(".fitbox, .coach")) return void (seedNext() && (seedTimer = setTimeout(() => { seedTimer = 0; seedSoon(); }, 2000)));
  const d = seedNext(); if (!d) return;
  try { seedPicks(d, cityFor(d)); } catch (e) { console.warn("seed", e); d.selected = d.selected || []; }
  save();
  if (seedNext()) seedSoon();
  // Every day has its picks: draw them once (never under the traveler's fingers while they type in a form).
  else if (!FULL_VIEWS[view] && view !== "trip" && !(document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName))) { redrawStill(); }
}
let chipCenter = false;
function centerChip() {
  if (!chipCenter) return; chipCenter = false;
  const chip = document.querySelector('.daychip[aria-pressed="true"]');
  if (chip && chip.scrollIntoView && !chip.closest("[hidden]")) { const box = chip.parentElement; const cr = chip.getBoundingClientRect(), br = box.getBoundingClientRect(); box.scrollTo({ left: box.scrollLeft + (cr.left + cr.width / 2) - (br.left + br.width / 2), behavior: "instant" }); }
}
// A redraw that would put back exactly what is already on screen leaves the page alone, so a button is never
// swapped out from under the traveler's finger (and the live map, ticks and countdown stay as they are).
function setView(html) {
  if ($view._html === html && $view._first && $view._first.parentNode === $view) return false; // still the page this html made
  $view.innerHTML = html; $view._html = html; $view._first = $view.firstElementChild; return true;
}
function renderView() {
  ensureBuiltins();
  if (view === "trips") view = "lobby";
  const full = !!FULL_VIEWS[view];
  const setv = /^(settings|privacy|terms)$/.test(view);
  document.querySelector("header.top").hidden = full && !setv; // settings keep the navigation rail on tablets (only the rail shows)
  document.querySelectorAll(".tab").forEach(t => t.setAttribute("aria-selected", setv ? String(t.dataset.act === "settings") : t.dataset.view === (view === "sites" ? "plan" : view) ? "true" : "false"));
  document.querySelector("header.top").classList.toggle("touring", view === "tour"); // more room for the tour; Exit tour brings the day list back
  // Keeps "panes" until render() decides it again: dropping it for the moment the screen is drawn turned the view from
  // a column into a block and back, and Chrome counted the whole screen as moving 57 px on every redraw (tablet, client feel test).
  $view.className = full ? "full" : $view.classList.contains("panes") ? "wrap panes" : "wrap";
  if (full) { if (tourTimer) { clearInterval(tourTimer); tourTimer = null; } stopCountdownIfAny(); $view.innerHTML = FULL_VIEWS[view](); return; }
  document.getElementById("aiStatus").textContent = aiReady() ? "AI guide on" : "Your own guide, any city";
  // Speed: the day strip is redrawn only when it changed, and centred on the day after the screen is drawn
  // (measuring it here, before the new screen, made the browser lay out the whole page twice per tap).
  { const box = document.getElementById("dayChips"), html = trip.days.map((x, i) =>
    `<button class="daychip" data-day="${i}" aria-pressed="${i === trip.active}"><b>${esc(fmtDate(x.date) || "Day " + (i + 1))}</b> · ${esc(x.title && x.title.trim() ? x.title.trim() : placeLabel(x) || "New day")}${heartDot(x)}</button>`).join("");
    if (box._html !== html || box.children.length !== trip.days.length) { box.innerHTML = html; box._html = html; chipCenter = true; } }
  document.querySelectorAll(".tab").forEach(t => t.setAttribute("aria-selected", t.dataset.view === (view === "sites" ? "plan" : view) ? "true" : "false"));
  tripTabMark(); // R-41: the Trip button blinks while the trip still needs details from the traveler
  const d = day();
  document.getElementById("tripName").textContent = trip.name || tripName(trip);
  const tripScreens = view === "trips" || view === "wizard";
  // No duplication: on the Trip screen the day list on the left is the day picker and shows the trip name, so the top day strip and trip name step aside.
  // The Journal is about the whole trip too, so it has no day strip either.
  document.getElementById("dayRow").hidden = tripScreens || view === "trip" || view === "journal";
  document.getElementById("tripName").hidden = view === "trip" || view === "journal" || tripScreens;
  { const rc = readyCount(); document.getElementById("dayCount").innerHTML = dayNo(trip.days[trip.active]) + " of " + tripFacts().days + (rc.done ? ` <span class="dcready" title="${rc.done} of ${rc.of} days ready">${heartSVG(true)}${rc.done}</span>` : ""); }
  document.querySelector(".tabs").hidden = tripScreens;
  if (view === "trips") { $view.innerHTML = renderTrips(); return; }
  if (view === "wizard") { $view.innerHTML = renderWizard(); return; }
  if (view === "journal") { $view.innerHTML = renderJournal(); return; }
  if (throughTo(d) && view !== "trip") { if (view === "tour") view = "plan"; $view.innerHTML = renderThrough(d); updateAudioUI(); return; }
  if (view === "tour") { $view.innerHTML = renderTour(d); updateAudioUI(); startTourTimer(); startCountdown(); return; }
  if (tourTimer) { clearInterval(tourTimer); tourTimer = null; }
  if (view === "trip") setView(renderTrip(d));
  else if (noShore(d)) setView(renderSea(d));
  else if (view === "sites") { setView(renderSites(d)); const h = document.querySelector("header.top"); if (h) document.documentElement.style.setProperty("--hdr", (h.offsetHeight + 8) + "px"); }
  else if (view === "plan") setView(renderPlan(d));
  else $view.innerHTML = renderGuide(d);
  updateAudioUI();
  startCountdown();
}
function updateBusy() { const el = document.getElementById("busyText"); if (el && busy) el.textContent = busy.text; }
// The line that says what the app is doing and the one that says why it couldn't are what the app says back to a press
// (class "said": brought into view when new and out of sight, see keepSaid). A hotel's Find it on the Trip page says its
// progress by its field instead, where its answer comes (E221).
let busyDrawn = -1, errSaid = { text: "", n: 0, no: -1 };
const busyBlock = () => { if (!busy || (busy.stay && view === "trip")) return ""; busyDrawn = renderNo; return `<div class="banner said" role="status"><span class="spinner"></span><span id="busyText">${esc(busy.text)}</span></div>`; };
// On a day with no guide, a message about that place alone is said by the day's own card (say it once).
// A try that fails the same way as the one before says how many tries it has been (Jan 1, E221: a second Build the guide
// that failed as the first did put back the very same words, and nothing told the traveler it had tried again).
const errBlock = d => { if (!aiError || (d && d.destination && aiError.startsWith(`I couldn't find ${d.destination} in`))) return "";
  if (aiError !== errSaid.text) errSaid = { text: aiError, n: 1, no: renderNo }; else if (!busy && busyDrawn > errSaid.no) errSaid = { text: aiError, n: errSaid.n + 1, no: renderNo }; else errSaid.no = renderNo;
  return `<div class="banner warn said" role="alert">${esc(aiError)}${errSaid.n > 1 ? ` (${errSaid.n} tries so far)` : ""}</div>`; };
// Each day has a name: the traveler's own, or one suggested from the day's main sight ("Ancient Corinth day").
// The day's main destination, plainly: the city or port the guide is for ("Rome", "Naples"), never side places
// in brackets ("Naples (Capri, Sorrento)", "Rome (from Civitavecchia)"). A client who reads Capri in a title
// expects to go there, so the automatic title names only the destination; the traveler can rename the day.
function mainPlace(d) {
  const city = cityFor(d), plain = n => String(n || "").replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();
  return plain(city && city.city) || plain(d.destination);
}
// Staying on board (one tap, undone the same way): the day's picks are offered to another shore day in the same
// place when they fit there (never past that day's time), the rest go back to the sights list; going ashore after
// all puts them back and takes back the moves.
let aboardNote = null;
function setAboard(d, on) {
  if (!d || d.type !== "port" || !!d.aboard === !!on) return;
  if (on) {
    const picks = (d.selected || []).slice(), moved = {}, names = [];
    const city = cityFor(d), others = city ? trip.days.filter(o => o !== d && cityFor(o) === city && tourDay(o)) : [];
    picks.forEach(id => { for (const o of others) { const had = (o.selected || []).includes(id); if (!had && addPick(o, id, false)) { (moved[o.id] = moved[o.id] || []).push(id); const s = allSites(city).find(x => x.id === id); if (s) names.push(s.name); break; } } });
    d.aboard = true; d.aboardPicks = picks; d.aboardMoved = moved; d.selected = [];
    const back = picks.length - names.length;
    aboardNote = { day: d.id, text: picks.length ? [names.length ? `Moved to another day here: ${names.join(", ")}.` : "", back ? `${back} pick${back > 1 ? "s are" : " is"} back in the sights list.` : ""].filter(Boolean).join(" ") : "Nothing was picked for this day." };
  } else {
    Object.entries(d.aboardMoved || {}).forEach(([oid, ids]) => { const o = trip.days.find(x => x.id === oid); if (o && o.selected) o.selected = o.selected.filter(id => !ids.includes(id)); });
    d.aboard = false; d.selected = Array.isArray(d.aboardPicks) && d.aboardPicks.length ? d.aboardPicks.slice() : null; delete d.aboardPicks; delete d.aboardMoved; aboardNote = null;
  }
  edited(); save();
}
function dayAuto(d) {
  return placeLabel(d) || "New day";
}
const dayName = d => (d.title && d.title.trim()) || dayAuto(d);
let dayRenaming = null;
function dayHeading(d, title) {
  const sub = [fmtDow(d.date) + " " + fmtDate(d.date), d.type === "sea" ? "" : mainPlace(d), kindOf(d).short].filter(Boolean).map(esc).join(" · ");
  if (dayRenaming === d.id) return `<div><div class="eyebrow">${sub}</div><div class="renamebox dayrename"><input id="dayTitleInput" type="text" maxlength="60" value="${esc(dayName(d))}" aria-label="Name this day" enterkeyhint="done">
    <button class="btn small" data-act="daytitlesave">Save</button>${d.title ? `<button class="btn ghost small" data-act="daytitleauto">Use "${esc(dayAuto(d))}"</button>` : ""}<button class="btn ghost small" data-act="daytitlecancel">Cancel</button></div></div>`;
  // A page of its own inside the day (Choose sights) says what it is; the day's name is in the grey line above it.
  if (title) return `<div><div class="eyebrow">${sub}${d.title && d.title.trim() ? " · " + esc(dayName(d)) : ""}</div><h2 class="dayname">${esc(title)}</h2></div>`;
  return `<div><div class="eyebrow">${sub}</div><h2 class="dayname">${esc(dayName(d))} <button class="linkbtn rename" data-act="daytitle" aria-label="Rename this day">✎ Rename</button>${heartBtn(d)}</h2></div>`;
}
// The one head every day page shares (Day plan, Choose sights, Guide): the day's name on the left; on the right the
// back-to-the-ship countdown on ship, train and flight days, then the page's actions (one main action at most).
// Every page's main action is built here, so it looks the same everywhere: orange, in the page head's top-right slot,
// one per page; phones show the short label (docs/design-rules.md, section 4).
const mainBtnHTML = (act, long, short, cls = "") => `<button class="btn bigbtn mainbtn${cls ? " " + cls : ""}" data-act="${act}"><span class="tb-long">${long}</span><span class="tb-short">${short || long}</span></button>`;
const tourBtnHTML = () => mainBtnHTML("tourstart", "▶ Start the tour", "▶ Start tour", "tourbtn");
// The head's action slot, the one way every page (day pages, Journal, Tour, sea days) shows its buttons: the plain
// tools first, the page's one main action last, so it is always top right. Empty slots leave nothing behind.
const headActs = (tools, main) => { const h = [].concat(tools || []).filter(Boolean).join("") + (main || ""); return h ? `<div class="headacts">${h}</div>` : ""; };
function pageHead(d, plan, tools, main, title) { const cd = plan && !plan.error ? countdownCard(d, plan) : ""; return `<div class="dayhead pagehead">${dayHeading(d, title)}${cd || dayPin(d)}${headActs(tools, main)}</div>`; }
// The day and place stay on screen while the page scrolls (Richard, Nov 13: "lock the destination and date on the
// top"). On ship, train and flight days they ride in the pinned countdown; on other days a slim bar of their own.
const dayPinText = d => [fmtDow(d.date) + " " + fmtDate(d.date), d.type === "sea" ? "At sea" : mainPlace(d)].filter(Boolean).join(" · ");
const dayPin = d => `<div class="daypin" aria-hidden="true">${esc(dayPinText(d))}</div>`;
// With the AI writer off, a place with no guide yet can still get one from its free sources (travel guides, maps,
// the encyclopedia: guideNoAI), so the day offers to build it instead of a dead end that lists the built-in cities
// (code health review, Nov 18: a port day with no guide had no way forward while the AI was off).
function needsCity(d) {
  const ready = aiReady() || !!freeAI;
  // Already asked and nothing is known: the card says so, instead of promising again what the last try couldn't do
  // (first-time traveler walk, Nov 22: Half Moon Cay said "couldn't find" above a card promising its sights).
  if (ready && !aiReady() && d.destination && srcMissing[keyOf(d.destination)] && !srcUnreached[keyOf(d.destination)]) return `<div class="card empty">
    <h3>No guide for ${esc(d.destination)}</h3>
    <p>The travel guides and maps I use don't list sights for ${esc(d.destination)}, so I can't plan this day. If your booking spells the place differently, change the name and try again.${d.type === "port" ? ` The ship's times still stand: all aboard ${esc(d.allAboard || "")}.` : ""}</p>
    <div class="actions"><button class="btn" data-goto="trip">Change the name</button><button class="btn ghost" data-act="gen" ${busy ? "disabled" : ""}>Try again</button></div>
  </div>`;
  if (ready) return `<div class="card empty">
    <h3>No guide for ${esc(d.destination || "this day")} yet</h3>
    <p>${aiReady() ? `Your guide will research sights, places to eat, the cruise port, stations and day trips for ${esc(d.destination)}.` : `Kairoute will build the guide for ${esc(d.destination)} from travel guides and maps: real sights, places to eat, the cruise port and stations.`}</p>
    <button class="btn" data-act="gen" ${busy ? "disabled" : ""}>Build the ${esc(d.destination)} guide</button>
  </div>`;
  const have = ["Barcelona"].concat(typeof BUILTIN_CITIES === "undefined" ? [] : BUILTIN_CITIES.map(([c]) => String(c.city).replace(/\s*\(.*\)/, "")));
  return `<div class="card empty">
    <h3>${esc(d.destination || "This day")} isn't in the guidebook yet</h3>
    <p>Kairoute has full guides for ${esc(have.slice(0, -1).join(", "))} and ${esc(have[have.length - 1])}. More cities are being added. If this day is one of those places with a different spelling, fix the city name and the guide appears.</p>
    <button class="btn" data-goto="trip">Edit this day</button>
  </div>`;
}
// ---------- Lobby, settings, legal, brand film ----------
// The opening animation plays on the first visit only; afterwards Home's buttons are there at once (outside review, Nov 20).
function lobbySeen() { let was = false; try { was = !!localStorage.getItem("kairoute.lobbySeen"); localStorage.setItem("kairoute.lobbySeen", "1"); } catch (e) {} return was || !!(typeof library !== "undefined" && library.length > 1); }
const TAGLINE = "Be your own guide.";
const APP_VERSION = "Preview 0.9";
let appSet = { theme: "system", text: "standard", natvoice: "on", voicefx: "on", guide: "clara" };
try { Object.assign(appSet, JSON.parse(localStorage.getItem("kairoute.app") || "{}")); } catch (e) {}
if (GUIDE_WAS[appSet.guide]) appSet.guide = GUIDE_WAS[appSet.guide];
function applyAppSet() {
  const r = document.documentElement;
  if (appSet.theme === "system") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", appSet.theme);
  if (appSet.text === "large") r.setAttribute("data-text", "large"); else r.removeAttribute("data-text");
}
// Distances: miles or kilometers (Settings > Distances). Default follows the device: miles in the US.
function useMiles() { const u = appSet.units || (/^en-(US|LR|MM)$|-US$/i.test((typeof navigator !== "undefined" && navigator.language) || "") ? "mi" : "km"); return u === "mi"; }
const KM_MI = 0.621371;
// short: a few hundred meters or feet for the last stretch of a walk.
function distTxt(km, short) {
  // A distance never reads "0.0": under a tenth it says so (the timeline says "Next door" before it gets here).
  if (useMiles()) { const mi = km * KM_MI; if (short && mi < 0.2) return Math.max(10, Math.round(mi * 5280 / 50) * 50) + " ft"; if (mi < 0.05) return "under 0.1 mi"; return (mi < 10 ? mi.toFixed(1) : Math.round(mi)) + " mi"; }
  if (short && km < 1) return Math.max(10, Math.round(km * 1000 / 10) * 10) + " m";
  if (km < 0.05) return "under 0.1 km";
  return (km < 10 ? km.toFixed(1) : Math.round(km)) + " km";
}
// Distances the guide wrote in kilometers, shown and spoken in miles when miles are chosen.
function unitText(t) {
  if (!useMiles()) return t;
  return String(t || "").replace(/(\d+(?:[.,]\d+)?)(?:\s?(?:-|–|to)\s?(\d+(?:[.,]\d+)?))?\s?(?:km|kilometers|kilometres)\b/gi, (m, a, b) => {
    const c = x => { const v = parseFloat(String(x).replace(",", ".")) * KM_MI; return v < 10 ? +v.toFixed(1) : Math.round(v); };
    return (b ? c(a) + "-" + c(b) : c(a)) + " mi";
  });
}
function saveAppSet() { try { localStorage.setItem("kairoute.app", JSON.stringify(appSet)); } catch (e) {} applyAppSet(); }
applyAppSet();
function markSVG(anim) {
  return `<svg class="k-mark${anim ? " k-anim" : ""}" viewBox="0 0 100 100" aria-hidden="true"><rect class="k-stem" x="14" y="8" width="17" height="84" rx="8.5" stroke="none"/><path class="k-leg" d="M34,52 L77,88" stroke-width="17" stroke-linecap="round" pathLength="1"/><circle class="k-dot" cx="45.5" cy="41" r="4.2"/><circle class="k-dot" cx="52.67" cy="34.83" r="4.2"/><circle class="k-dot" cx="59.83" cy="28.67" r="4.2"/><circle class="k-dot" cx="67" cy="22.5" r="4.2"/><circle class="k-ring" cx="77" cy="15" r="9" stroke-width="5.5" pathLength="1"/></svg>`;
}
const ICON = {
  gear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>`,
  plan: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18M8 14h3M8 17h6"/></svg>`,
  walk: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h7"/></svg>`,
  ear: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0 1 18 0v2"/><path d="M21 15a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2zM3 15a2 2 0 0 0 2 2h1v-6H5a2 2 0 0 0-2 2z"/></svg>`,
  play: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>`
};
function heroBg() {
  return `<svg class="bg" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path d="M-40,420 C160,380 220,250 380,270 S600,420 760,330 S980,150 1240,190"/>
    <path d="M-40,140 C120,190 260,90 420,120 S700,40 880,90 S1100,60 1240,30"/>
    <path d="M120,560 C200,460 360,470 470,400 S640,250 820,260 S1060,420 1240,360"/>
    <circle cx="380" cy="270" r="5"/><circle cx="760" cy="330" r="5"/><circle cx="420" cy="120" r="4"/><circle cx="880" cy="90" r="4"/><circle cx="820" cy="260" r="4"/>
  </svg>`;
}
function bandArt(seed) {
  let h = 0; for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const y = i => 20 + ((h >>> (i * 3)) % 40);
  const pts = [0, 1, 2, 3, 4].map(i => [i * 80 + 10, y(i)]);
  const d = "M" + pts.map(p => p.join(",")).join(" L");
  return `<svg viewBox="0 0 340 74" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/>${pts.slice(1, 4).map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4"/>`).join("")}</svg>`;
}
function tripSpan(t) {
  const ds = t.days.filter(d => d.date).map(d => d.date).sort();
  return ds.length ? fmtDate(ds[0]) + " to " + fmtDate(ds[ds.length - 1]) : "";
}
function renameBox(id, name) {
  return `<div class="renamebox"><input id="renameInput" type="text" value="${esc(name)}" aria-label="Trip name" enterkeyhint="done"><button class="btn small" data-act="renamesave" data-id="${esc(id)}">Save</button><button class="btn ghost small" data-act="renamecancel">Cancel</button></div>`;
}
function doRename(id) {
  const v = ((document.getElementById("renameInput") || {}).value || "").trim(); renameId = null;
  if (v) { const x = library.find(y => y.id === id); const tt = id === trip.id ? trip : x && x.trip; if (tt) { tt.name = v; if (x) { x.name = v; x.trip = tt; } } }
  save(); render();
}
function renderLobby() {
  if (trip && trip.days && trip.days.length) storeInLibrary();
  const list = library.slice().sort((a, b) => b.updated - a.updated);
  const cur = trip && trip.days && trip.days.length && !trip.archived && !trip.placeholder ? trip : null;
  const d = cur ? cur.days[cur.active] || cur.days[0] : null;
  const hasSample = list.some(x => x.id === SAMPLE_ID);
  // The example trip, while the traveler hasn't opened it, is offered as the example, not counted as one of their trips.
  const exWait = list.find(x => x.trip.example && x.trip.unopened && !x.trip.archived && (!cur || x.id !== cur.id));
  const others = list.filter(x => (!cur || x.id !== cur.id) && !x.trip.archived && x !== exWait);
  // A day number and "Next:" only while the trip is on (today between its first and last day): before it starts
  // there is no day to pick up, and after it there is no next place.
  const onNow = cur && (() => { const ds = cur.days.filter(x => x.date); return ds.some(x => x.date <= todayISO(x)) && ds.some(x => x.date >= todayISO(x)); })();
  const archived = list.filter(x => x.trip.archived);
  const moreMenu = (id, inner) => `<details class="moremenu" ${delAsk === id || renameId === id ? "open" : ""}><summary>More</summary><div class="mm">${inner}</div></details>`;
  const delBtn = id => delAsk === id ? `<button class="btn small" style="background:var(--warn)" data-act="deltrip" data-id="${esc(id)}">Yes, delete</button><button class="btn ghost small" data-act="delno">Keep</button>` : `<button class="btn ghost small" data-act="delask" data-id="${esc(id)}">Delete</button>`;
  return `<div class="lobby">
  <section class="hero${lobbySeen() ? " seen" : ""}">
    ${heroBg()}
    <div class="herobar"><span class="pill">${esc(APP_VERSION)}</span><button class="iconbtn" data-act="settings">${ICON.gear}Settings</button></div>
    <div class="herocore">
      ${markSVG(true)}
      <h1 class="wordmark">kairoute</h1>
      <p class="tagline">Be your <b>own</b> guide.</p>
      <p class="herosub">Plan every day of the trip, walk the best route between the sights, and hear the story at each stop. Like a private tour guide, on your own time.</p>
      <div class="heroacts"><button class="btn sun" data-act="newtrip">Plan a new trip</button><button class="btn light" data-act="film">${ICON.play.replace("<svg", '<svg width="18" height="18"')}Watch the intro</button></div>
    </div>
  </section>
  <div class="lobbybody">
    ${cur ? `<div class="resume${cur.unopened || !onNow ? " fresh" : ""}">
      ${cur.unopened || !onNow ? "" : `<div class="stamp"><span>Day<b>${dayNo(cur.days[cur.active], cur)}</b></span></div>`}
      <div><div class="eyebrow">${cur.unopened ? (cur.example ? "Example trip" : "Your trip") : "Pick up where you left off"}</div>${renameId === cur.id ? renameBox(cur.id, cur.name || tripName(cur)) : `<h3>${esc(cur.name || tripName(cur))}</h3>`}
        <div class="meta">${esc(tripSpan(cur))} · ${tripDaysText(cur)}${cur.unopened || !onNow ? "" : " · " + (() => { const td = cur.days.find(x => isToday(x)); const dd = td || d; return (td ? "Today: " : "Next: ") + esc(placeLabel(dd) || "New day"); })()}</div></div>
      <div class="go"><button class="btn" data-act="continue">${cur.unopened ? (cur.example ? "Open the example trip" : "Open trip") : "Continue trip"}</button></div>
      <div class="resacts"><span class="lede">${syncSt() ? "Synced across your devices" + (syncSt().at ? " · last synced " + esc(new Date(syncSt().at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })) : "") : `Saved on this device · <button class="linkbtn" data-act="syncfromlobby">Sync with another device</button>`}</span><button class="btn ghost small" data-goto="trip" data-act2="edit">Edit itinerary</button>${moreMenu(cur.id, `<button class="btn ghost small" data-grp="sharegrp">Share with my group</button><button class="btn ghost small" data-act="rename" data-id="${esc(cur.id)}">Rename</button><button class="btn ghost small" data-act="archive" data-id="${esc(cur.id)}">Archive</button>${delBtn(cur.id)}`)}</div>
    </div>` : ""}
    ${others.length || !hasSample || exWait ? `    <div class="sechead"><h2>Planned trips</h2><span class="lede">${(n => cur ? n + (n === 1 ? " trip" : " trips") /* the card above already says where they're saved */ : n + " " + (syncSt() ? "synced across your devices" + (syncSt().at ? " · last synced " + esc(new Date(syncSt().at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })) : "") : `saved on this device · <button class="linkbtn" data-act="syncfromlobby">Sync with another device</button>`))(list.length - archived.length - (exWait ? 1 : 0))}</span></div>
    <div class="tripcards">
      ${others.map(x => `<div class="tripcard"><div class="band">${bandArt(x.id)}</div><div class="in">
        <div><div class="eyebrow">${esc(tripSpan(x.trip))}${tripSpan(x.trip) ? " · " : ""}${tripDaysText(x.trip)}</div>${renameId === x.id ? renameBox(x.id, x.name) : `<h3>${esc(x.name)}</h3>`}</div>
        <div class="acts"><button class="btn small" data-act="opentrip" data-id="${esc(x.id)}">Open</button>${moreMenu(x.id, `<button class="btn ghost small" data-act="rename" data-id="${esc(x.id)}">Rename</button><button class="btn ghost small" data-act="archive" data-id="${esc(x.id)}">Archive</button>${delBtn(x.id)}`)}</div>
      </div></div>`).join("")}
      ${hasSample && !exWait ? "" : `<button class="newcard" data-act="loadsample"><span class="plus" style="background:var(--meal)">★</span>Open the example trip<span class="lede" style="font-weight:400">Athens, the Sun Princess cruise of July 4, 2027, Barcelona and Madrid</span></button>`}
    </div>` : ""}
    ${archived.length ? `<details class="card more archive"><summary>Archived trips (${archived.length})</summary>
      <div class="sitelist">${archived.map(x => `<div class="daycard"><div><b>${esc(x.name)}</b><div class="meta">${esc(tripSpan(x.trip))}${tripSpan(x.trip) ? " · " : ""}${tripDaysText(x.trip)}</div></div>
        <div class="actions"><button class="btn small" data-act="restore" data-id="${esc(x.id)}">Restore</button>${delBtn(x.id)}</div></div>`).join("")}</div>
    </details>` : ""}
    <div class="pillars">
      <div class="pillar"><span class="ic">${ICON.plan}</span><h3>Plan the day</h3><p>Pick the sights. Kairoute fits them to your hours, wherever you start: hotel, airport, train or ship.</p></div>
      <div class="pillar"><span class="ic">${ICON.walk}</span><h3>Walk the route</h3><p>The shortest path between stops, a meal at the right time, and quick sights along the way.</p></div>
      <div class="pillar"><span class="ic">${ICON.ear}</span><h3>Hear the story</h3><p>An audio guide at every stop, with the details a professional guide would point out.</p></div>
    </div>
  </div>
  ${footer(true)}
</div>`;
}
function footer(lobby) {
  return `<footer class="lobbyfoot"><div class="in">
    <nav aria-label="About Kairoute">${lobby ? "" : `<button class="linkbtn" data-act="settings">Settings</button>`}<button class="linkbtn" data-act="privacy">Privacy</button><button class="linkbtn" data-act="terms">Terms</button>${lobby ? "" : `<button class="linkbtn" data-act="film">Intro video</button>`}</nav>
    <small>© 2026 Kairoute · ${esc(APP_VERSION)}</small></div></footer>`;
}
function pageBar(title) {
  return `<div class="pagebar"><button class="home" data-act="lobby">${markSVG(false)}kairoute</button><h2 class="pagetitle">${esc(title)}</h2><button class="btn ghost small" data-act="lobby">Home</button></div>`;
}
// Settings, privacy and terms share one page: a section list on the left (chips on phones) and one section at a time,
// so every section fits on a screen and nothing is listed twice.
let setSec = "display", guideStop = null;
const SET_SECS = [["display", "Display"], ["voice", "Guide voice"], ["prefs", "Trip preferences"], ["sync", "Connect another device"], ["group", "Group trip"], ["ai", "AI guide"], ["offline", "Offline"], ["data", "Your data"], ["about", "About"], ["privacy", "Privacy"], ["terms", "Terms of use"]];
function renderSettings(sec) {
  if (sec) setSec = sec;
  const seg = (key, list) => `<div class="seg" role="group">${list.map(([k, l]) => `<button type="button" data-app="${key}" data-v="${k}" aria-pressed="${appSet[key] === k}">${l}</button>`).join("")}</div>`;
  const body = {
    display: () => `
  <div class="card"><h3>Display</h3>
    <div class="field"><span class="lbl">Appearance</span>${seg("theme", [["system", "Match my device"], ["light", "Light"], ["dark", "Dark"]])}</div>
    <div class="field"><span class="lbl">Text size</span>${seg("text", [["standard", "Standard"], ["large", "Large"]])}</div>
    <div class="field"><span class="lbl">New to Kairoute?</span><div><button class="btn ghost small" data-act="coachreplay">How Kairoute works</button></div></div>
    <div class="field"><span class="lbl">Quiet places</span>${seg("quiet", [["auto", "Automatic"], ["always", "Always quiet"], ["off", "Off"]]).replace('data-v="auto" aria-pressed="false"', appSet.quiet && appSet.quiet !== "auto" ? 'data-v="auto" aria-pressed="false"' : 'data-v="auto" aria-pressed="true"')}<span class="hint">In churches, monasteries and museums the guide shows text first and only plays audio once you confirm your earbuds are in.</span></div>
    <div class="field"><span class="lbl">Partner offers (demo)</span>${seg("partners", [["on", "Show"], ["off", "Hide"]]).replace('data-v="off" aria-pressed="false"', appSet.partners === "on" ? 'data-v="off" aria-pressed="false"' : 'data-v="off" aria-pressed="true"')}<span class="hint">A sample of how partner offers like mobile data for your trip will look. Nothing is sold.</span></div>
    <div class="field" data-noclock><span class="lbl">Clock</span>${seg("clock", [["auto", "Match my device"], ["24", "24-hour (18:30)"], ["12", "12-hour (6:30 pm)"]]).replace('data-v="auto" aria-pressed="false"', appSet.clock && appSet.clock !== "auto" ? 'data-v="auto" aria-pressed="false"' : 'data-v="auto" aria-pressed="true"')}<span class="hint">Every time in the app, the plans and the tour use this.</span></div>
    <div class="field"><span class="lbl">Distances</span>${seg("units", [["mi", "Miles"], ["km", "Kilometers"]]).replace(/aria-pressed="(true|false)"/g, "").replace(/data-v="(mi|km)"/g, (m, k) => m + ' aria-pressed="' + ((k === "mi") === useMiles()) + '"')}</div>
    ${homeCurField()}
  </div>
`,
    voice: () => `
  <div class="card"><h3>Guide voice</h3><p class="lede">${esc(voiceStatusText())}</p>
    <div class="field"><span class="lbl">Your guide</span>${seg("guide", GUIDES.map(([k, n, d]) => [k, `${n} <small>${d}</small>`]))}
      <button type="button" class="btn" data-act="voicetry">Hear this voice</button></div>
    <div class="field"><span class="lbl">Recorded stories (English)</span>${seg("natvoice", [["on", "Your guide's voice"], ["off", "Device voice only"]])}</div>
    <div class="field"><span class="lbl">Kairoute sound (warmer, clearer outdoors, even volume)</span>${seg("voicefx", [["on", "On"], ["off", "Off"]])}</div>
  </div>
`,
    prefs: () => settingsCard().replace('<details class="card more">', '<details class="card more" open>'),
    sync: () => syncCard(),
    group: () => groupCard(),
    // No paid AI is offered (Richard, Nov 21: no AI of any kind and no paid service without his yes): the own-key form
    // shows only to remove a key already saved on this device. Check: tools/ui/no-paid-ai-check.cjs.
    ai: () => `
  <div class="card"><h3>AI guide</h3><p class="lede">${esc(aiStatusText())}</p>
    ${cl && cl.use || !getKey() ? "" : `<details class="more" ${getKey() ? "open" : ""}><summary>Advanced: use your own Anthropic key</summary><div class="field" style="margin-top:10px"><label for="aikey">Anthropic API key</label><div class="ask"><input type="password" id="aikey" autocomplete="off" placeholder="${getKey() ? "Saved on this device" : "sk-ant-…"}"><button type="button" class="btn small" data-act="savekey">Save</button>${getKey() ? `<button type="button" class="btn ghost small" data-act="clearkey">Remove</button>` : ""}</div><span class="hint">Stored only on this device and sent only to Anthropic. Get one at console.anthropic.com under API keys. Usage on your key is billed to you by Anthropic.</span></div></details>`}</div>`,
    offline: () => offSettings(),
    data: () => `
  <div class="card"><div><h3>Your data</h3><p class="lede">Trips, guides and journal entries are saved on this device${syncSt() ? ", and copied to your other devices through sync" : ""}. Starting over clears all of it and loads the example trip again.</p></div>
    <div class="actions">${resetAsk ? `<button class="btn" data-act="resetyes" style="background:var(--warn)">Yes, clear everything</button><button class="btn ghost" data-act="resetno">Keep my trips</button>` : `<button class="btn ghost" data-act="reset">Start over</button>`}</div></div>`,
    about: () => `
  <div class="card"><div class="setrow"><div><h3>About</h3><p class="lede">Kairoute ${esc(APP_VERSION)}. ${esc(TAGLINE)}</p></div><button class="btn ghost small" data-act="film">Watch the intro</button></div></div>
  <div class="card"><h3>Coming in the full app</h3>
    <ul class="tips">${[
      ["Book it", "Reserve tickets, timed entries and restaurant tables right from a stop."],
      ["Live maps", "Mapbox maps with turn-by-turn walking directions and your blue dot."],
      ["Real photos", "Pictures of every stop showing exactly what to look for."],
      ["Weather smarts", "Read the forecast and move indoor sights to rainy days for you."],
      ["Running-late alerts", "Phone alerts for the ship countdown, even with the app closed."],
      ["Follow me, phone in pocket", "GPS keeps guiding and starts each story even with the screen off."]
    ].map(([a, b]) => `<li><span><b>${a}:</b> ${b}</span></li>`).join("")}</ul>
  </div>
  <div class="card"><h3>Credits</h3><p class="lede">The guide voices (Clara, Maya, Eleanor, Daniel and Henry) are recorded with Kokoro, an open voice model by hexgrad, used under the Apache License, Version 2.0. Maps use OpenStreetMap data, © OpenStreetMap contributors.</p></div>
`,
    privacy: () => privacyBody(),
    terms: () => termsBody()
  }[setSec] || (() => "");
  const title = (SET_SECS.find(x => x[0] === setSec) || ["", "Settings"])[1];
  return `<div class="page setpage">${pageBar("Settings")}
  <div class="setgrid"><nav class="setnav pane" data-pane="nav" aria-label="Settings sections">${SET_SECS.map(([k, l]) => `<button type="button" class="setlink" data-setsec="${k}" ${k === setSec ? 'aria-current="page"' : ""}>${l}</button>`).join("")}</nav>
  <div class="setmain pane" data-pane="set-${setSec}"><h3 class="settitle">${esc(title)}</h3>${body()}</div></div></div>`;
}
const DRAFT = `<p class="draftnote"><b>Draft, lawyer review before launch.</b> Not yet reviewed by a lawyer; it will be before Kairoute is sold or published in an app store.</p>`;
function privacyBody() { return `${DRAFT}<div class="card legal">
  <p class="lede">Effective November 10, 2026</p>
  <p>Kairoute is built to keep your trip yours. This policy explains what the app stores, what it sends, and the choices you have.</p>
  <h3>What stays on your device</h3>
  <ul><li>Your trips, itineraries, hotels, cruise details and preferences.</li><li>City guides the app has built for you.</li><li>Your journal: notes, ratings and photos.</li></ul>
  <p>The preview has no accounts. We do not see this information unless you share it.</p>
  <h3>What is sent to provide the AI guide</h3>
  <p>When you build a guide, import an itinerary, ask the guide a question or translate a story, the text or photo you provide is sent to our AI provider to produce the answer. Do not include passport numbers, payment details or other sensitive information in itinerary photos.</p>
  <h3>Location</h3>
  <p>Kairoute uses your device's location only if you allow it: to show where you are on the day's map, to notice when you reach a stop on the tour, and to time the back-to-the-ship countdown from where you are. To work out the walk or ride from there, that starting point is sent to Kairoute's helper. If you lead a group trip, a regroup call shares your location with the group. You can turn location off at any time in your device's settings.</p>
  <h3>What we do not do</h3>
  <ul><li>We do not sell your personal information.</li><li>We do not show third-party ads or use advertising trackers.</li><li>We do not build a profile of you for marketing.</li></ul>
  <h3>Sharing a trip</h3>
  <p>When you share or export a trip, the people you send it to can see everything in it. Shared copies are under their control.</p>
  <h3>Deleting your data</h3>
  <p>Delete a single trip from the home screen, or clear everything in Settings, Start over. Uninstalling the app or clearing your browser data also removes it.</p>
  <h3>Children</h3>
  <p>Kairoute is not directed to children under 13, and we do not knowingly collect their information.</p>
  <h3>Changes and contact</h3>
  <p>If this policy changes, we will update the date above and tell you in the app. Questions: <a href="mailto:wovenleafapps@gmail.com">wovenleafapps@gmail.com</a>.</p>
  </div>`; }
function renderPrivacy() { return renderSettings("privacy"); }
function termsBody() { return `${DRAFT}<div class="card legal">
  <p class="lede">Effective November 20, 2026</p>
  <p>By using Kairoute you agree to these terms. If you do not agree, please do not use the app.</p>
  <h3>A planning guide with estimated times</h3>
  <p>Kairoute suggests routes, times, places to eat and stories about the sights. Opening hours, prices, port times, transit and closures change. Always confirm important details with the venue, your cruise line, airline or rail operator.</p>
  <h3>Getting back on time is your responsibility</h3>
  <p>Leave-by times, back-by times and countdowns are estimates. Kairoute pads them with spare time (on a port day it plans you back at least 45 minutes before all aboard), but traffic, queues, weather, strikes and changes to timetables can still make a trip take longer.</p>
  <p>The official time is always the one your cruise line, airline or rail operator gives you: the ship's all-aboard time, your boarding time or your departure. Kairoute shows the ship's all-aboard time next to its own times so you can check them against each other. Confirm it on the day, as it can change.</p>
  <p>You are responsible for being back aboard your ship, at your gate or on your train on time. Kairoute is not liable for missed ships, flights, trains, connections, tours or bookings, or for any costs that follow from them.</p>
  <h3>AI content</h3>
  <p>Guides, translations and answers may be written with the help of AI and can contain mistakes. Use your judgment, and do not rely on the app for medical, legal or safety advice.</p>
  <h3>Stay safe</h3>
  <p>Watch where you walk, follow local laws and posted rules, and be aware of your surroundings. Do not use the app while driving.</p>
  <h3>Entrance fees and tickets</h3>
  <p>Prices shown are estimates. Entrance fees, tickets, rides and meals are not included in the price of Kairoute.</p>
  <h3>Third parties</h3>
  <p>Kairoute is not affiliated with any cruise line, airline, railway, museum or restaurant it mentions. Links to other sites are provided for convenience.</p>
  <h3>Your content</h3>
  <p>Your journal entries and photos remain yours. You give Kairoute permission to store and process them only to run the app for you.</p>
  <h3>Our content</h3>
  <p>The Kairoute name, logo, design and guide content belong to Kairoute and may not be copied or resold.</p>
  <h3>Limitation of liability</h3>
  <p>To the extent the law allows, Kairoute is provided "as is" without warranties, and our total liability is limited to the amount you paid for the app in the past 12 months.</p>
  <h3>Changes and contact</h3>
  <p>We may update these terms and will note the new date above. Contact details will be added here before launch.</p>
  </div>`; }
function renderTerms() { return renderSettings("terms"); }
// Brand film: a 16-second animated intro, built from the logo.
let filmTimers = [];
function filmHTML() {
  const words = (s, start) => s.split(" ").map((w, i) => `<span class="word" style="animation-delay:${(start + i * 0.12).toFixed(2)}s">${w}</span>`).join(" ");
  const stops = [["09:00", "Leave the hotel"], ["09:40", "Old town"], ["12:30", "Lunch, locals' pick"], ["14:10", "Cathedral"], ["15:45", "Catch your train"]];
  return `<div class="film" id="film" role="dialog" aria-label="Kairoute intro video">
  <div class="grain"></div>
  <div class="chrome"><button class="iconbtn" data-act="filmreplay">Replay</button><button class="iconbtn" data-act="filmclose">Close</button></div>
  <div class="scene" data-s="0">${markSVG(true)}<div class="big r3" style="animation-delay:1.9s">kairoute</div></div>
  <div class="scene" data-s="1"><div class="ftl">${words("Every trip deserves", 0.1)}<br>${words("a great guide.", 0.6)}</div></div>
  <div class="scene" data-s="2"><div class="kicker r1">Plan the day</div>
    <svg class="art" viewBox="0 0 640 230">
      <line class="drawin" x1="40" y1="110" x2="600" y2="110" stroke="#F7F5F0" stroke-opacity=".5" stroke-width="3" stroke-dasharray="2 8" pathLength="1"/>
      ${stops.map(([t, n], i) => { const x = 40 + i * 140; const meal = i === 2, ship = i === 4; return `<g style="animation-delay:${(0.4 + i * 0.3).toFixed(1)}s" class="fade" opacity="1"><circle class="pop" style="animation-delay:${(0.4 + i * 0.3).toFixed(1)}s" cx="${x}" cy="110" r="${ship ? 14 : 11}" fill="${meal || ship ? "#F0643A" : "#F7F5F0"}"/><text x="${x}" y="${i % 2 ? 160 : 72}" text-anchor="middle" font-weight="700">${t}</text><text class="lbl2" x="${x}" y="${i % 2 ? 180 : 52}" text-anchor="middle">${n}</text></g>`; }).join("")}
    </svg><div class="ftl r2" style="animation-delay:1.9s">Fit to <b>your schedule</b>.</div></div>
  <div class="scene" data-s="3"><div class="kicker r1">Walk the route</div>
    <svg class="art" viewBox="0 0 640 260">
      <path id="fpath" class="drawin" d="M40,210 C140,210 150,90 250,110 S380,230 450,150 S560,40 600,50" fill="none" stroke="#F7F5F0" stroke-opacity=".7" stroke-width="4" stroke-linecap="round" stroke-dasharray="1" pathLength="1"/>
      <circle class="pop" style="animation-delay:.3s" cx="40" cy="210" r="10" fill="#F7F5F0"/><circle class="pop" style="animation-delay:.9s" cx="250" cy="110" r="9" fill="#F7F5F0"/><circle class="pop" style="animation-delay:1.4s" cx="450" cy="150" r="9" fill="#F0643A"/><circle class="pop" style="animation-delay:1.8s" cx="600" cy="50" r="12" fill="none" stroke="#F0643A" stroke-width="5"/>
      <circle class="walker" r="7" fill="#F0643A" style="offset-path: path('M40,210 C140,210 150,90 250,110 S380,230 450,150 S560,40 600,50')"/>
    </svg><div class="ftl r2" style="animation-delay:1.7s">The best path, <b>no wasted steps</b>.</div></div>
  <div class="scene" data-s="4"><div class="kicker r1">Hear the story</div>
    <svg class="art bars" viewBox="0 0 640 160">${Array.from({ length: 23 }, (_, i) => { const hgt = 30 + Math.round(Math.abs(Math.sin(i * 1.7)) * 100); return `<rect x="${44 + i * 24}" y="${80 - hgt / 2}" width="12" height="${hgt}" rx="6" style="animation-delay:${(i * 0.07).toFixed(2)}s"/>`; }).join("")}</svg>
    <div class="ftl r2" style="animation-delay:.9s">What to look for, <b>at every stop</b>.</div></div>
  <div class="scene" data-s="5">${markSVG(true)}<div class="big r3" style="animation-delay:1.7s">kairoute</div><div class="ftl r3" style="animation-delay:2.3s">Be your <b>own</b> guide.</div></div>
  <div class="bar" id="filmbar"></div>
</div>`;
}
const FILM_CUES = [0, 3.4, 6.4, 9.8, 13.2, 16.4], FILM_END = 21;
function playFilm(rec) {
  closeFilm();
  document.body.insertAdjacentHTML("beforeend", filmHTML());
  const f = document.getElementById("film"); if (rec) f.classList.add("rec");
  const scenes = [...f.querySelectorAll(".scene")];
  const show = i => scenes.forEach((s, j) => { s.classList.toggle("on", j === i); });
  FILM_CUES.forEach((t, i) => filmTimers.push(setTimeout(() => show(i), t * 1000)));
  const bar = document.getElementById("filmbar"); bar.style.transition = `width ${FILM_END}s linear`; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.width = "100%"; }));
  if (!rec) filmTimers.push(setTimeout(closeFilm, (FILM_END + 0.5) * 1000));
  const c = f.querySelector('[data-act="filmclose"]'); if (c) c.focus();
}
function closeFilm() { filmTimers.forEach(clearTimeout); filmTimers = []; const f = document.getElementById("film"); if (f) f.remove(); }
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && document.getElementById("film")) closeFilm();
  if (e.target && e.target.id === "dayTitleInput") { if (e.key === "Enter") { e.preventDefault(); const b = document.querySelector('[data-act="daytitlesave"]'); if (b) b.click(); } else if (e.key === "Escape") { dayRenaming = null; render(); } return; }
  if (e.target && e.target.id === "renameInput") { if (e.key === "Enter") { e.preventDefault(); doRename(renameId); } else if (e.key === "Escape") { renameId = null; render(); } return; }
  if (e.key === "Enter" && e.target && e.target.id === "sync-code") { e.preventDefault(); if (!syncBusy) syncLink(); return; }
  if (e.key === "Enter" && e.target && e.target.id === "addPlace" && e.target.value.trim()) { e.preventDefault(); addPlaces(day(), e.target.value.trim()); }
});
function renderTrips() {
  const list = library.slice().sort((a, b) => b.updated - a.updated);
  const hasSample = list.some(x => x.id === SAMPLE_ID);
  return `<div><h2>My trips</h2><p class="lede">Trips are saved on this device. Open one to keep planning, or start a new one.</p></div>
  <div class="actions"><button class="btn" data-act="newtrip">Plan a new trip</button>${hasSample ? "" : `<button class="btn ghost" data-act="loadsample">Open the example trip</button>`}</div>
  ${settingsCard()}
  <div class="card"><div><h3>Start over</h3><p class="lede">Clears every saved trip, built guide and journal entry on this device and loads the example trip again.</p></div>
    <div class="actions">${resetAsk ? `<button class="btn" data-act="resetyes" style="background:var(--warn)">Yes, clear everything</button><button class="btn ghost" data-act="resetno">Keep my trips</button>` : `<button class="btn ghost" data-act="reset">Start over</button>`}</div></div>
  <details class="card more"><summary>Idea garden: coming in the full app</summary>
    <ul class="tips">${[
      ["Book it", "Reserve tickets, timed entries and restaurant tables right from a stop."],
      ["Live maps", "Mapbox maps with turn-by-turn walking directions and your blue dot."],
      ["Real photos", "Pictures of every stop showing exactly what to look for."],
      ["Weather smarts", "Read the forecast and move indoor sights to rainy days for you."],
      ["Running-late alerts", "Phone alerts for the ship countdown, even with the app closed."]
    ].map(([a, b]) => `<li><span><b>${a}:</b> ${b}</span></li>`).join("")}</ul>
  </details>
  <div class="sitelist">${list.map(x => {
    const ds = x.trip.days.filter(d => d.date).map(d => d.date).sort();
    return `<div class="card">
      <div><div class="eyebrow">${ds.length ? esc(fmtDate(ds[0])) + " to " + esc(fmtDate(ds[ds.length - 1])) : ""} · ${tripDaysText(x.trip)}</div><h3>${esc(x.name)}</h3></div>
      <div class="actions">${x.id === trip.id ? `<span class="tag fit">Open now</span>` : `<button class="btn small" data-act="opentrip" data-id="${esc(x.id)}">Open</button>`}
      <button class="btn ghost small" data-act="deltrip" data-id="${esc(x.id)}">Delete</button></div>
    </div>`; }).join("") || `<div class="card empty"><p>No saved trips yet.</p></div>`}</div>`;
}
function settingsCard() {
  const p = P();
  const seg = (key, list) => `<div class="seg" role="group">${list.map(([k, l]) => `<button type="button" data-pref="${key}" data-v="${k}" aria-pressed="${String(p[key]) === String(k)}">${l}</button>`).join("")}</div>`;
  return `<details class="card more"><summary>Preferences for "${esc(trip.name || tripName(trip))}"</summary>
    <div class="field"><span class="lbl">Pace</span>${seg("pace", [["relaxed", "Relaxed"], ["moderate", "Steady"], ["packed", "See it all"]])}</div>
    <div class="field"><span class="lbl">Walking</span>${seg("walk", [["low", "Short walks only"], ["medium", "Up to 30 minutes"], ["high", "Happy to walk a lot"]])}</div>
    <div class="field"><span class="lbl">Accessibility</span>${seg("access", ACCESS)}</div>
    <div class="field"><span class="lbl">Interests</span><div class="seg" role="group">${INTERESTS.map(([k, l]) => `<button type="button" data-pref="interest" data-v="${k}" aria-pressed="${p.interests.includes(k)}">${l}</button>`).join("")}</div></div>
    ${themeField()}${kidsField()}
    <div class="field"><span class="lbl">Religious sites</span>${seg("religious", [["on", "Include them"], ["off", "Skip them"]]).replace('data-v="on" aria-pressed="false"', p.religious === "off" ? 'data-v="on" aria-pressed="false"' : 'data-v="on" aria-pressed="true"')}<span class="hint">Churches, monasteries and other places of worship. Famous landmarks stay either way.</span></div>
    <div class="field"><span class="lbl">Guide voice</span>${seg("voice", VOICES)}</div>
    <div class="row2"><div class="field"><label for="p-lang">Guide language</label><select id="p-lang">${LANGS.map(([n]) => `<option ${p.lang === n ? "selected" : ""}>${n}</option>`).join("")}</select></div>
      <div class="field"><label for="p-party">People traveling</label><input type="number" id="p-party" min="1" max="20" value="${p.party}"></div></div>
  </details>`;
}
function renderWizard() {
  const w = wiz, ready = aiReady();
  const steps = ["Your trip", "How you explore", "Last details"];
  const head = `<div><div class="eyebrow">${w.step === 0 ? "New trip" : "Personalize · " + w.step + " of 2: " + steps[w.step]}</div></div>`;
  let body = "";
  // Step by step is the way every trip can be made, with or without the AI guide; with it on, a description or a
  // photo of the itinerary is an optional shortcut.
  const words = ready && w.mode === "words";
  if (w.step === 0 && !words) body = `${ready ? wizModeSeg(w) : ""}${tsHTML(w)}
    <details class="more"><summary>Add more details (optional)</summary>
    <div class="field"><label for="w-name">Name this trip</label><input type="text" id="w-name" value="${esc(w.name)}" placeholder="e.g. Mediterranean 2027"></div></details>
    <p class="lede">Kairoute picks good defaults for pace, walking and voice, and you can change any of them later.</p>`;
  if (w.step === 0 && words) body = `${wizModeSeg(w)}
    <div class="field"><label for="w-text">Tell us in your own words</label>
      <textarea id="w-text" placeholder="Flying into Athens on May 3 and staying 4 days. Then a cruise from Athens to 9 ports, ending in Barcelona, where we stay 3 days. Train to Madrid for 2 days and fly home from Madrid at 4 pm.">${esc(w.text)}</textarea>
      <span class="hint">Include dates, flights and trains, the cruise and its ports if you know them, and how long you stay in each place. Your guide fills in what's missing and you can change anything after.</span></div>
    <div class="field"><span class="lbl">Or snap your itinerary</span>
      <div class="photos">${(w.images || []).map((im, i) => `<div class="ph"><img src="${im.url}" alt="Itinerary photo ${i + 1}"><button type="button" data-wimgdel="${i}" aria-label="Remove photo">×</button></div>`).join("")}
      ${(w.images || []).length < 4 ? `<label class="addph">+ Photo of itinerary<input type="file" accept="image/*" capture="environment" id="w-img" hidden></label>` : ""}</div>
      <span class="hint">Take a photo of your cruise confirmation, flight emails or a printed plan. Your guide reads the dates, ports and times from it.</span></div>
    <details class="more"><summary>Add more details (optional)</summary>
    <div class="row2"><div class="field"><label for="w-line">Cruise line</label><input type="text" id="w-line" value="${esc(w.cruiseLine)}" placeholder="e.g. Celebrity"></div>
      <div class="field"><label for="w-ship">Ship and sail date (optional)</label><input type="text" id="w-ship" value="${esc(w.ship)}" placeholder="e.g. Celebrity Beyond, May 7 2027"></div></div>
    <span class="hint">With the ship and date, your guide fills in the ports and times. Always check them against your cruise documents.</span>
    <div class="field"><label for="w-hotels">Where you're staying</label><textarea id="w-hotels" style="min-height:70px" placeholder="Athens: Hotel Grande Bretagne. Madrid: near Puerta del Sol.">${esc(w.hotels)}</textarea></div>
    <div class="field"><label for="w-name">Name this trip</label><input type="text" id="w-name" value="${esc(w.name)}" placeholder="e.g. Mediterranean 2027"></div></details>
    <p class="lede">That's all Kairoute needs. It picks good defaults for pace, walking and voice, and you can change any of them later.</p>
    ${ready ? "" : `<div class="banner warn">Building a new trip uses the AI guide, which is off while we test for free. Try the Sun Princess trip meanwhile.</div>`}`;
  if (w.step === 1) body = `
    <div class="field"><span class="lbl">What kind of places?</span><div class="seg" role="group" aria-label="Style">${[["touristy", "Famous sights"], ["mix", "A bit of both"], ["local", "Local favorites"]].map(([k, l]) => `<button type="button" data-wz="style" data-v="${k}" aria-pressed="${w.style === k}">${l}</button>`).join("")}</div></div>
    <div class="field"><span class="lbl">What do you enjoy?</span><div class="seg" role="group" aria-label="Interests">${INTERESTS.map(([k, l]) => `<button type="button" data-wz="interest" data-v="${k}" aria-pressed="${w.interests.includes(k)}">${l}</button>`).join("")}</div></div>
    <div class="field"><span class="lbl">Your pace</span><div class="seg" role="group" aria-label="Pace">${[["relaxed", "Relaxed"], ["moderate", "Steady"], ["packed", "See it all"]].map(([k, l]) => `<button type="button" data-wz="pace" data-v="${k}" aria-pressed="${w.pace === k}">${l}</button>`).join("")}</div></div>
    <div class="field"><span class="lbl">How much walking is comfortable?</span><div class="seg" role="group" aria-label="Walking">${[["low", "Short walks only"], ["medium", "Up to 30 minutes"], ["high", "Happy to walk a lot"]].map(([k, l]) => `<button type="button" data-wz="walk" data-v="${k}" aria-pressed="${w.walk === k}">${l}</button>`).join("")}</div>
      <span class="hint">Longer stretches get a metro, bus, taxi or train instead.</span></div>
    <div class="field"><span class="lbl">Any accessibility needs?</span><div class="seg" role="group" aria-label="Accessibility">${ACCESS.map(([k, l]) => `<button type="button" data-wz="access" data-v="${k}" aria-pressed="${w.access === k}">${l}</button>`).join("")}</div>
      <span class="hint">Your guide flags steps and steep climbs and favors easier routes.</span></div>`;
  if (w.step === 2) body = `
    <div class="row2"><div class="field"><label for="w-party">How many people?</label><input type="number" id="w-party" min="1" max="20" value="${w.party}"></div>
      <div class="field"><label for="w-lang">Guide language</label><select id="w-lang">${LANGS.map(([n]) => `<option ${w.lang === n ? "selected" : ""}>${n}</option>`).join("")}</select></div></div>
    <div class="field"><label for="w-trav">Anything else about the travelers? (optional)</label><input type="text" id="w-trav" value="${esc(w.travelers)}" placeholder="e.g. one uses a cane; kids aged 8 and 11"></div>
    ${ready || wizSteps() ? "" : `<div class="banner warn">${esc(aiOffWhy("Reading a trip from your words or a photo"))} Build it step by step below instead.</div>`}`;
  return `${head}<div><h2>${["Where are you going?", "How do you like to explore?", "A few last details"][w.step]}</h2></div>
    ${busyBlock()}${errBlock()}
    <form class="card" id="wizForm" autocomplete="off">${body}
      <div class="actions">${w.step > 0 ? `<button type="button" class="btn ghost" data-act="wizback">Back</button>` : `<button type="button" class="btn ghost" data-act="wizcancel">Cancel</button>`}
      ${w.step === 0 ? `<button type="button" class="btn ghost" data-act="wizmore">Personalize first</button>` : ""}
      ${w.step === 1 ? `<button type="submit" class="btn ghost" data-next="1">Next</button>` : ""}
      <button type="submit" class="btn" ${(ready || wizSteps()) && !busy ? "" : "disabled"}>Build my trip</button></div>
    </form>`;
}
const wizModeSeg = w => `<div class="field"><span class="lbl">How would you like to add your trip?</span><div class="seg" role="group" aria-label="How to add your trip"><button type="button" data-ts="mode" data-v="steps" aria-pressed="${w.mode !== "words"}">Step by step</button><button type="button" data-ts="mode" data-v="words" aria-pressed="${w.mode === "words"}">Describe it or snap a photo</button></div></div>`;
const wizSteps = () => !!wiz && !(aiReady() && wiz.mode === "words");
function readWiz() {
  if (!wiz) return; const g = id => document.getElementById(id); tsRead();
  if (g("w-text")) wiz.text = g("w-text").value;
  if (g("w-name")) wiz.name = g("w-name").value.trim();
  if (g("w-hotels")) wiz.hotels = g("w-hotels").value;
  if (g("w-trav")) wiz.travelers = g("w-trav").value.trim();
  if (g("w-line")) wiz.cruiseLine = g("w-line").value.trim();
  if (g("w-ship")) wiz.ship = g("w-ship").value.trim();
  if (g("w-party")) wiz.party = Math.max(1, Math.min(20, +g("w-party").value || 2));
  if (g("w-lang")) wiz.lang = g("w-lang").value;
}
const priceLevel = p => Math.max(1, Math.min(3, (String(p || "").match(/[$€£¥₺₹]|kr|zł/g) || ["x"]).length));
// What a visit costs, only as a source says it (rule R-15 / no untrue statements, Nov 24: Kusadasi day trips showed
// "€150" an AI guide had guessed, and "Free" where nothing was known). A sight of a written guide (built in, prices
// checked by hand) or a fee the sources give: its price, or free. Anything an AI wrote, or a place from the sources with
// no fee given: unknown (null), and no price is shown or added up.
function priceOf(s, city) {
  if (!s) return null;
  if (s.free === true || /^free/i.test(String(s.fee || ""))) return 0;
  const written = !!(city && city.builtin) && !s.srcOnly && !s.famousFix && !s.noAI && !s.fromGuide && !s.fromPlaces && !s.added;
  return written ? (+s.cost > 0 ? +s.cost : 0) : null;
}
if (typeof window !== "undefined") window.__kairoutePriceOf = (s, city) => priceOf(s, city);
function planBudget(plan) {
  const party = Math.max(1, +P().party || 2), city = plan.city;
  const entry = plan.stops.reduce((a, i) => a + (priceOf(i.place, city) || 0), 0) * party;
  const food = plan.meals.reduce((a, r) => a + [0, 15, 30, 55][priceLevel(r.price)], 0) * party;
  let move = 0;
  plan.items.forEach((it, i) => {
    if (it.type !== "travel" || it.leg.mode === "walk") return;
    const next = plan.items[i + 1]; if (next && next.place && next.place.far) return;
    move += it.leg.km <= 8 ? 2.5 * party : Math.round(4 + it.leg.km * 1.4);
  });
  const sym = priceSym(city);
  return { entry: Math.round(entry), food: Math.round(food), move: Math.round(move), total: Math.round(entry + food + move), sym, party, cur: curOf(city) };
}
const money = (sym, n) => sym + n.toLocaleString("en-US");
// budgetCard, the trip's spending (tripBudget, budgetHtml) and the home currency: src/features/money.js
function basicsCard(city) {
  const b = city.basics; if (!b) return "";
  return `<div class="card"><div><span class="eyebrow">Local basics</span></div>
    <div class="basics">
      ${b.currency ? `<div><b>Money</b><span>${esc(b.currency)}${b.symbol ? " (" + esc(b.symbol) + ")" : ""}</span></div>` : ""}
      ${b.tipping ? `<div><b>Tipping</b><span>${esc(b.tipping)}</span></div>` : ""}
      ${b.safety ? `<div><b>Safety</b><span>${esc(b.safety)}</span></div>` : ""}
      ${b.water ? `<div><b>Water</b><span>${esc(b.water)}</span></div>` : ""}
      ${b.plugs ? `<div><b>Plugs</b><span>${esc(b.plugs)}</span></div>` : ""}
      ${b.emergency ? `<div><b>Emergency</b><span>${esc(b.emergency)}</span></div>` : ""}
    </div>
    ${b.phrases && b.phrases.length ? `<div><span class="eyebrow">Useful words${b.language ? " · " + esc(b.language) : ""}</span></div>
    <div class="phrases">${b.phrases.map((p, i) => `<button class="phrase" data-phrase="${i}"><span class="pl">${esc(p.local)}</span><span class="ps">${esc(p.say)}</span><span class="pm">${esc(p.meaning)}</span><span class="pp" aria-hidden="true">▶</span></button>`).join("")}</div>` : ""}
  </div>`;
}
const todayISO = d => { if (d) return zoneNow(dayZone(d).tz).date; const n = new Date(); return n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0") + "-" + String(n.getDate()).padStart(2, "0"); };
function countdownCard(d, plan) { return alarmCard(d, plan); }
function tickCountdown() { alarmTick(); }
if (typeof window !== "undefined") window.__kairouteTick = () => tickCountdown(); // R-28 check: a tick that changes nothing changes nothing on screen
function stopCountdownIfAny() { if (cdTimer) { clearInterval(cdTimer); cdTimer = null; } }
function startCountdown() {
  if (cdTimer) { clearInterval(cdTimer); cdTimer = null; }
  if (!document.getElementById("cdBig")) return;
  tickCountdown(); cdTimer = setInterval(tickCountdown, 15000);
}
const jKey = (s) => (cityKeyFor(day()) || "x") + "/" + s.id;
// The guide-voice picker beside Play, on stops with a recorded story (the only stories the chosen voice reads).
function voicePick(s) {
  if (!s || !s.scriptV || appSet.natvoice === "off" || (P().lang || "English") !== "English") return "";
  return `<label class="voicepick"><span>Voice</span><select data-guidepick aria-label="Guide voice">${GUIDES.map(([k, n, d]) => `<option value="${k}"${guideOf()[0] === k ? " selected" : ""}>${n} (${d})</option>`).join("")}</select></label>`;
}
function journalBlock(s) {
  const j = (trip.journal || {})[jKey(s)] || {};
  return `<div class="journal"><span class="eyebrow">Your journal</span>
    <div class="stars" role="group" aria-label="Rate ${esc(s.name)}">${[1, 2, 3, 4, 5].map(n => `<button class="star ${j.rating >= n ? "on" : ""}" data-rate="${n}" data-sid="${esc(s.id)}" aria-label="${n} star${n > 1 ? "s" : ""}">★</button>`).join("")}</div>
    <textarea id="note-${esc(s.id)}" data-note="${esc(s.id)}" placeholder="What did you think? Anything to remember?" style="min-height:70px">${esc(j.note || "")}</textarea>
    <div class="photos">${(j.photos || []).map((p, i) => `<div class="ph"><img src="${p}" alt="Your photo ${i + 1} of ${esc(s.name)}"><button data-delphoto="${i}" data-sid="${esc(s.id)}" aria-label="Remove photo">×</button></div>`).join("")}
      ${(j.photos || []).length < 4 ? `<label class="addph">+ Add photo<input type="file" accept="image/*" data-photo="${esc(s.id)}" hidden></label>` : ""}</div>
  </div>`;
}
function jUpdate(sid, fn) {
  trip.journal = trip.journal || {};
  const k = (cityKeyFor(day()) || "x") + "/" + sid;
  const j = trip.journal[k] || { date: day().date, name: (allSites(cityFor(day())).find(x => x.id === sid) || {}).name, city: cityFor(day()).city };
  fn(j); trip.journal[k] = j; save();
}
function shrinkImage(file, max) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => { const img = new Image(); img.onload = () => {
      const sc = Math.min(1, (max || 900) / Math.max(img.width, img.height)); const c = document.createElement("canvas");
      c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.72)); }; img.onerror = rej; img.src = r.result; };
    r.onerror = rej; r.readAsDataURL(file);
  });
}
function renderJournal() {
  const entries = Object.values(trip.journal || {}).filter(j => j.rating || j.note || (j.photos && j.photos.length)).sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  // Same head as every page (docs/design-rules.md): trip facts, title, and the two things to make on the right.
  const canMake = trip.days.some(d => cityFor(d));
  return `<div class="dayhead pagehead"><div><div class="eyebrow">${esc(trip.name || tripName(trip))}</div><h2>Trip journal</h2></div>
    ${canMake ? headActs([gxBook.busy ? "" : `<button class="btn ghost small" data-gx-book="1">Make my storybook</button>`], mem.busy || mem.url ? "" : mainBtnHTML("memmake", "Make my memory video", "Memory video")) : ""}</div>
    ${entries.length ? "" : `<p class="lede small">A one-minute video and a PDF photo book of your trip, made on this device from your photos, notes and stars.</p>`}
    ${memCard()}
    ${gxBookCard()}${gxBadgeShelf()}
    ${canMake ? budgetHtml() : ""}
    ${entries.length ? `<div class="sitelist">${entries.map(j => `<div class="card"><div><div class="eyebrow">${esc(fmtDate(j.date))} · ${esc(j.city || "")}</div><h3>${esc(j.name || "")}</h3></div>
      ${j.meal ? `<span class="eyebrow">Meal</span>` : ""}${j.rating ? `<div class="stars static">${"★".repeat(j.rating)}<span style="opacity:.25">${"★".repeat(5 - j.rating)}</span></div>` : ""}
      ${j.note ? `<p>${esc(j.note)}</p>` : ""}
      ${j.photos && j.photos.length ? `<div class="photos">${j.photos.map(p => `<div class="ph"><img src="${p}" alt="Photo of ${esc(j.name || "")}"></div>`).join("")}</div>` : ""}
    </div>`).join("")}</div>` : `<div class="card empty"><p>Nothing yet. Open the Guide tab on any day, rate a stop or add a photo.</p><button class="btn" data-goto="guide">Open the guide</button></div>`}`;
}
// ---- Memory video: the trip as a short, shareable video ----
// Made on the device from the traveler's own photos, journal notes and star ratings, plus real photos of the
// places they visited (each place's own Wikipedia photo, found by its location). Nothing is uploaded. A small
// Kairoute logo sits in the corner of every frame and the video ends on a Kairoute card.
const MEM_W = 720, MEM_H = 1280, MEM_FADE = 0.6;
let mem = { busy: false, pct: 0, url: "", blob: null, ext: "", err: "", msg: "" };
function memCard() {
  if (!mem.busy && !mem.url && !mem.err) return ""; // the Make button lives in the Journal's head
  return `<div class="card memcard"><span class="eyebrow">Your memory video</span>
    ${mem.busy ? `<p><b>${esc(mem.msg || "Making your video…")}</b></p><div class="memprog" role="progressbar" aria-valuenow="${Math.round(mem.pct)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${mem.pct.toFixed(0)}%"></i></div>`
    : mem.url ? `<video class="memvideo" src="${mem.url}" controls playsinline></video><div class="actions"><button class="btn" data-act="memsave">Save video</button>${navigator.canShare && navigator.canShare({ files: [new File([mem.blob], "kairoute-trip." + mem.ext, { type: mem.blob.type })] }) ? `<button class="btn" data-act="memshare">Share</button>` : ""}<button class="btn ghost" data-act="memmake">Make it again</button></div>`
    : `<div class="actions"><button class="btn small" data-act="memmake">Try again</button></div>`}
    ${mem.err ? `<p class="banner warn" role="alert">${esc(mem.err)}</p>` : ""}</div>`;
}
function memRefresh() { if (view === "journal") { redrawStill(); } else if (view === "tour") render(); }
const memImgCache = new Map();
function loadImg(src) {
  return new Promise(res => { if (!src) return res(null); const im = new Image(); if (!/^data:/.test(src)) im.crossOrigin = "anonymous";
    const to = setTimeout(() => res(null), 12000); im.onload = () => { clearTimeout(to); res(im); }; im.onerror = () => { clearTimeout(to); res(null); }; im.src = src; });
}
// The place's own photo from Wikipedia: articles within 400 m of the place, matched by name.
async function spotPhoto(p) {
  if (!p || !KEngine.fin(p.lat) || !KEngine.fin(p.lng)) return null;
  const k = keyOf(p.name); if (memImgCache.has(k)) return memImgCache.get(k);
  let img = null;
  try {
    const r = await fetch(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=geosearch&ggscoord=${p.lat}|${p.lng}&ggsradius=400&ggslimit=15&prop=pageimages&piprop=thumbnail&pithumbsize=1000`, { signal: AbortSignal.timeout(10000) });
    const pages = Object.values(((await r.json()).query || {}).pages || {});
    // Only the place's own article: same name, or a shorter form of it (e.g. "Texas State Aquarium"), never a
    // longer different thing that merely shares words (e.g. "Flour Bluff High School"), and no logos.
    const core = t => keyOf(String(t).replace(/\s*\(.*?\)\s*/g, " ").replace(/,.*$/, "")), want = keyOf(p.name);
    const own = x => { const t = core(x.title); return t && (t === want || (t.split(" ").length >= 2 && (" " + want + " ").includes(" " + t + " "))); };
    const hit = pages.find(x => x.thumbnail && own(x) && !/\.(png|svg|gif)(\?|$)/i.test(x.thumbnail.source) && !/logo|seal|flag|map/i.test(x.thumbnail.source));
    if (hit) img = await loadImg(hit.thumbnail.source);
  } catch (e) {}
  memImgCache.set(k, img); return img;
}
async function memSlides() {
  const slides = [], J = trip.journal || {}, used = new Set();
  const days = trip.days.filter(d => !noShore(d) && cityFor(d));
  const first = days[0], last = days[days.length - 1] || first;
  slides.push({ kind: "title", title: trip.name || tripName(trip), sub: first ? fmtDate(first.date) + (last && last.date !== first.date ? " – " + fmtDate(last.date) : "") : "", line: [...new Set(days.map(d => d.destination))].slice(0, 4).join(" · ") });
  for (const [i, d] of days.entries()) {
    if (slides.length > 34) break;
    const city = cityFor(d), ck = cityKeyFor(d); refillIfNeeded(d, city); if (!d.selected) seedPicks(d, city);
    const plan = buildPlan(d), items = plan && !plan.error ? plan.items.filter(it => it.type === "stop" || it.type === "meal") : [];
    const daySlides = []; let spotOnly = 0;
    for (const it of items) {
      const p = it.place, j = it.type === "meal" ? J[eatKey(city, p.name)] : J[ck + "/" + p.id];
      if (j) used.add(j);
      const cap = { title: p.name, eyebrow: it.type === "meal" ? it.meal.label : (p.category || ""), stars: j && j.rating || 0, quote: j && j.note ? j.note.trim() : "" };
      const ph = (j && j.photos) || [];
      if (ph.length) { for (const [n, src] of ph.slice(0, 3).entries()) daySlides.push(Object.assign({ kind: "photo", src }, n ? { title: p.name, eyebrow: "", stars: 0, quote: "" } : cap)); }
      else if (it.type === "stop" && (cap.quote || cap.stars || spotOnly < 3)) { spotOnly++; daySlides.push(Object.assign({ kind: "photo", spot: p }, cap)); }
      else if (cap.quote || cap.stars) daySlides.push(Object.assign({ kind: "text" }, cap));
    }
    Object.entries(J).filter(([k, j]) => !used.has(j) && j.date === d.date && (j.note || j.rating || (j.photos && j.photos.length))).forEach(([k, j]) => { used.add(j);
      const cap = { title: j.name || "", eyebrow: j.meal ? "Meal" : "", stars: j.rating || 0, quote: (j.note || "").trim() };
      if (j.photos && j.photos.length) j.photos.slice(0, 3).forEach((src, n) => daySlides.push(Object.assign({ kind: "photo", src }, n ? { title: cap.title } : cap)));
      else daySlides.push(Object.assign({ kind: "text" }, cap)); });
    if (!daySlides.length) continue;
    slides.push({ kind: "day", title: dayName(d), eyebrow: "Day " + (i + 1), sub: fmtDow(d.date) + " " + fmtDate(d.date) + (dayName(d) !== mainPlace(d) ? " · " + mainPlace(d) : ""), spot: items.find(it => it.type === "stop") ? items.find(it => it.type === "stop").place : null });
    slides.push(...daySlides);
  }
  slides.push({ kind: "end" });
  // Load every picture first, so the recording runs smoothly. Places without a real photo become text slides.
  let n = 0; const todo = slides.filter(s => s.src || s.spot);
  for (const s of todo) {
    mem.msg = "Gathering photos (" + (++n) + " of " + todo.length + ")…"; mem.pct = n / todo.length * 30; memRefresh();
    s.img = s.src ? await loadImg(s.src) : await spotPhoto(s.spot);
  }
  const kept = slides.filter(s => s.img || s.kind !== "photo" || s.quote || s.stars).map(s => (s.kind === "photo" && !s.img ? Object.assign(s, { kind: "text" }) : s));
  return kept.filter((s, i) => s.kind !== "day" || (kept[i + 1] && kept[i + 1].kind !== "day" && kept[i + 1].kind !== "end"));
}
if (typeof window !== "undefined") window.__kairouteSpot = async p => { const im = await spotPhoto(p); if (!im) return null; const c = document.createElement("canvas"); c.width = 40; c.height = 40; c.getContext("2d").drawImage(im, 0, 0, 40, 40); let safe = true; try { c.toDataURL(); } catch (e) { safe = false; } return { w: im.naturalWidth, h: im.naturalHeight, src: im.src, canvasSafe: safe }; };
const memLogoSvg = (ink, dot) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 92 104" width="184" height="208"><rect x="14" y="8" width="16" height="84" rx="8" fill="${ink}"/><path d="M36,50 L74,16" fill="none" stroke="${dot}" stroke-width="7" stroke-linecap="round" stroke-dasharray="0.1 13"/><circle cx="78" cy="14" r="10" fill="none" stroke="${dot}" stroke-width="5"/><path d="M36,50 L78,88" fill="none" stroke="${ink}" stroke-width="16" stroke-linecap="round"/></svg>`;
function memWrap(c, text, x, y, maxW, lh, maxLines) {
  const words = String(text).split(/\s+/); let line = "", lines = [];
  for (const w of words) { const t = line ? line + " " + w : w; if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; }
  if (line) lines.push(line);
  if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + "…"; }
  lines.forEach((l, i) => c.fillText(l, x, y + i * lh)); return lines.length * lh;
}
function memDraw(c, s, t, dur, idx, logos, font) {
  const W = MEM_W, H = MEM_H, ink = "#123C3A", meal = "#B9431E";
  c.save(); c.textBaseline = "alphabetic"; c.textAlign = "left";
  if (s.img) {
    const z = 1 + 0.09 * (t / dur), iw = s.img.naturalWidth || s.img.width, ih = s.img.naturalHeight || s.img.height, sc = Math.max(W / iw, H / ih) * z;
    const dx = (idx % 2 ? -1 : 1) * 24 * (t / dur - 0.5);
    c.fillStyle = "#000"; c.fillRect(0, 0, W, H);
    c.drawImage(s.img, (W - iw * sc) / 2 + dx, (H - ih * sc) / 2, iw * sc, ih * sc);
  } else {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, ink); g.addColorStop(1, s.kind === "text" ? "#2b5f58" : "#1b4f4b"); c.fillStyle = g; c.fillRect(0, 0, W, H);
  }
  const fadeIn = Math.min(1, t / 0.8);
  if (s.kind === "title" || s.kind === "day") {
    c.fillStyle = s.img ? "rgba(10,25,24,.55)" : "rgba(0,0,0,0)"; c.fillRect(0, 0, W, H);
    c.globalAlpha = fadeIn; c.fillStyle = "#fff"; c.textAlign = "center";
    if (s.kind === "title") { c.drawImage(logos.light, W / 2 - 46, 330, 92, 104); c.font = `800 30px ${font}`; c.fillStyle = "#F7C59F"; c.fillText("MY TRIP", W / 2, 520); c.fillStyle = "#fff"; c.font = `800 64px ${font}`; const h = memWrap(c, s.title, W / 2, 600, W - 100, 72, 3); c.font = `600 34px ${font}`; c.fillText(s.sub, W / 2, 620 + h); c.font = `500 28px ${font}`; memWrap(c, s.line, W / 2, 672 + h, W - 120, 36, 2); }
    else { c.font = `800 30px ${font}`; c.fillStyle = "#F7C59F"; c.fillText(s.eyebrow.toUpperCase(), W / 2, 560); c.fillStyle = "#fff"; c.font = `800 72px ${font}`; const h = memWrap(c, s.title, W / 2, 650, W - 90, 80, 2); c.font = `600 34px ${font}`; c.fillText(s.sub, W / 2, 660 + h); }
  } else if (s.kind === "end") {
    c.globalAlpha = fadeIn; c.textAlign = "center"; c.drawImage(logos.light, W / 2 - 70, 400, 140, 158);
    c.fillStyle = "#fff"; c.font = `800 76px ${font}`; c.fillText("kairoute", W / 2, 680); c.font = `600 32px ${font}`; c.fillStyle = "#F7C59F"; c.fillText("Planned and guided with Kairoute", W / 2, 740);
    c.fillStyle = "rgba(255,255,255,.8)"; c.font = `500 26px ${font}`; c.fillText("Your own guide, everywhere you go", W / 2, 790);
  } else {
    const g = c.createLinearGradient(0, H * 0.48, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.82)"); c.fillStyle = g; c.fillRect(0, H * 0.48, W, H * 0.52);
    c.globalAlpha = fadeIn; let y = H - 120; const L = 48, MW = W - 96;
    const blocks = [];
    c.font = `italic 500 34px ${font}`; const qLines = s.quote ? Math.min(4, Math.ceil(c.measureText("“" + s.quote + "”").width / MW) + 0) : 0;
    y -= (s.quote ? qLines * 44 + 18 : 0) + (s.stars ? 56 : 0);
    if (s.eyebrow) { c.font = `800 24px ${font}`; c.fillStyle = "#F7C59F"; c.fillText(String(s.eyebrow).toUpperCase(), L, y - 70); }
    c.fillStyle = "#fff"; c.font = `800 50px ${font}`; memWrap(c, s.title, L, y - 18, MW, 56, 2);
    let yy = y + 36;
    if (s.stars) { c.font = `700 42px ${font}`; c.fillStyle = "#F7B53D"; c.fillText("★".repeat(s.stars), L, yy + 12); c.fillStyle = "rgba(255,255,255,.3)"; c.fillText("★".repeat(5 - s.stars), L + c.measureText("★".repeat(s.stars)).width, yy + 12); yy += 56; }
    if (s.quote) { c.fillStyle = "#fff"; c.font = `italic 500 34px ${font}`; memWrap(c, "“" + s.quote + "”", L, yy + 16, MW, 44, 4); }
  }
  c.globalAlpha = 1;
  // the small Kairoute mark in the corner of every frame
  if (s.kind !== "end") { c.globalAlpha = 0.85; c.drawImage(logos.light, W - 132, 44, 23, 26); c.fillStyle = "#fff"; c.font = `800 24px ${font}`; c.textAlign = "left"; c.shadowColor = "rgba(0,0,0,.5)"; c.shadowBlur = 6; c.fillText("kairoute", W - 104, 66); c.shadowBlur = 0; c.globalAlpha = 1; }
  c.restore();
}
async function makeMemoryVideo() {
  if (mem.busy) return;
  if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) { mem.err = "This browser can't make videos. Try Chrome on your tablet or phone."; memRefresh(); return; }
  if (mem.url) URL.revokeObjectURL(mem.url);
  mem = { busy: true, pct: 0, url: "", blob: null, ext: "", err: "", msg: "Gathering your photos…" }; memRefresh();
  try {
    const slides = await memSlides();
    const logos = { light: await loadImg("data:image/svg+xml;charset=utf-8," + encodeURIComponent(memLogoSvg("#ffffff", "#F58A62"))) };
    const font = getComputedStyle(document.body).fontFamily || "sans-serif";
    const durOf = s => s.kind === "title" || s.kind === "end" ? 3.6 : s.kind === "day" ? 2.6 : s.kind === "text" ? (s.quote ? 4.2 : 2.8) : (s.quote ? 4.4 : 3.2);
    const starts = []; let total = 0; slides.forEach(s => { starts.push(total); total += durOf(s); });
    const cv = document.createElement("canvas"); cv.width = MEM_W; cv.height = MEM_H; const c = cv.getContext("2d");
    const types = ["video/mp4;codecs=avc1.42E01E", "video/mp4", "video/webm;codecs=vp9", "video/webm"], type = types.find(t => MediaRecorder.isTypeSupported(t)) || "";
    const stream = cv.captureStream(30), rec = new MediaRecorder(stream, type ? { mimeType: type, videoBitsPerSecond: 5000000 } : undefined), chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const done = new Promise(res => { rec.onstop = res; });
    const frame = t => { let i = starts.findIndex((s0, k) => t >= s0 && t < s0 + durOf(slides[k])); if (i < 0) i = slides.length - 1;
      const lt = t - starts[i]; memDraw(c, slides[i], lt, durOf(slides[i]), i, logos, font);
      const left = durOf(slides[i]) - lt; if (left < MEM_FADE && slides[i + 1]) { c.globalAlpha = 1 - left / MEM_FADE; memDraw(c, slides[i + 1], 0, durOf(slides[i + 1]), i + 1, logos, font); c.globalAlpha = 1; } };
    frame(0); rec.start(1000); mem.msg = "Recording your video…";
    const t0 = performance.now(); let lastPct = -1;
    await new Promise(res => { const tick = () => { const t = (performance.now() - t0) / 1000; frame(Math.min(t, total - 0.01));
      const pct = 30 + Math.min(70, t / total * 70); if (Math.floor(pct) !== lastPct) { lastPct = Math.floor(pct); mem.pct = pct; const bar = document.querySelector(".memprog i"); if (bar) bar.style.width = pct.toFixed(0) + "%"; }
      if (t >= total) res(); else requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    rec.stop(); await done; stream.getTracks().forEach(tr => tr.stop());
    const blob = new Blob(chunks, { type: (type || "video/webm").split(";")[0] });
    mem = { busy: false, pct: 100, url: URL.createObjectURL(blob), blob, ext: /mp4/.test(blob.type) ? "mp4" : "webm", err: "", msg: "" };
  } catch (e) { mem = { busy: false, pct: 0, url: "", blob: null, ext: "", err: "The video couldn't be made (" + (e && e.message || e) + "). Try again.", msg: "" }; }
  memRefresh();
}
const memFileName = () => (trip.name || "kairoute-trip").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") + "." + mem.ext;
async function memSave() {
  if (!mem.blob) return;
  const dl = cl && cl.use ? await cl.use("downloads").catch(() => null) : null;
  if (dl) { try { await dl.save({ filename: memFileName(), data: mem.blob }); } catch (e) {} return; }
  const a = document.createElement("a"); a.href = mem.url; a.download = memFileName(); document.body.appendChild(a); a.click(); a.remove();
}
async function memShare() {
  if (!mem.blob) return;
  try { await navigator.share({ files: [new File([mem.blob], memFileName(), { type: mem.blob.type })], title: trip.name || "My trip", text: "My trip, planned and guided with Kairoute" }); } catch (e) {}
}
function itineraryText() {
  const out = [(trip.name || tripName(trip)), ""];
  trip.days.forEach(d => {
    out.push(`${fmtDow(d.date)} ${fmtDate(d.date)} · ${placeLabel(d)} · ${kindOf(d).short} · ${dayMeta(d)}`);
    const city = cityFor(d);
    if (!noShore(d) && city) {
      refillIfNeeded(d, city); if (!d.selected) seedPicks(d, city);
      const plan = buildPlan(d);
      // The same rows and times as the Day plan (Nov 21, Bahamas test trip: the copy ended at the last ride's time while
      // the screen had free time and "back by"): free time from dayFacts before the rides back, and the end row "by" the
      // day's back-by time when there is free time.
      const F = plan && !plan.error ? dayFacts(d, plan) : null, freeOn = F && F.left >= 30 && !(plan.dropped || []).length && !(plan.w && plan.w.straight);
      let freeDone = false;
      if (plan && !plan.error) plan.items.forEach((it, k) => {
        if (freeOn && !freeDone && k === lastAshoreIdx(plan) + 1) { freeDone = true; out.push(`   ${fmt(F.leaveBy - F.left)}  Free time until ${fmt(F.leaveBy)}`); }
        if (it.type === "travel") return;
        const nm = it.type === "meal" ? it.meal.label + ": " + it.place.name : it.type === "start" || it.type === "end" ? it.label : (it.place.along ? "On the way: " : it.place.bonus ? "Optional: " : "") + it.place.name;
        const pv = plan.items[k - 1], getsIn = it.type === "end" && pv && pv.type === "travel" ? rideGetsIn(pv.leg) : null; // R-49 (E111)
        out.push(`   ${it.type === "end" && freeOn ? "by " + fmt(F.endBy) : fmt(getsIn != null && getsIn <= it.time ? getsIn : it.time)}  ${nm}`);
      });
    } else if (!noShore(d)) out.push("   (guide not built yet)");
    out.push("");
  });
  return out.join("\n");
}
async function exportPDF() {
  const J = window.jspdf && window.jspdf.jsPDF;
  const dl = cl && cl.use ? await cl.use("downloads") : null;
  if (!J || !dl) { aiError = "Saving a PDF isn't available in this view. Use Copy itinerary instead."; render(); return; }
  const doc = new J({ unit: "pt", format: "letter" });
  const clean = t => String(t).normalize("NFC").replace(/[–—]/g, "-").replace(/[^\x20-\xFF\n]/g, "");
  let y = 56; const L = 54, W = 504;
  const line = (t, size, bold, gap) => { doc.setFont("helvetica", bold ? "bold" : "normal"); doc.setFontSize(size); doc.splitTextToSize(clean(t), W).forEach(r => { if (y > 740) { doc.addPage(); y = 56; } doc.text(r, L, y); y += size * 1.35; }); y += gap || 0; };
  line(trip.name || tripName(trip), 20, true, 6);
  line("Made with Kairoute. Times are estimates; check opening hours and your cruise documents.", 9, false, 10);
  trip.days.forEach(d => {
    line(`${fmtDow(d.date)} ${fmtDate(d.date)}  ${placeLabel(d)}  (${kindOf(d).short}: ${dayMeta(d)})`, 12, true, 2);
    const city = cityFor(d);
    if (!noShore(d) && city) {
      refillIfNeeded(d, city); if (!d.selected) seedPicks(d, city);
      const plan = buildPlan(d);
      if (plan && !plan.error) plan.items.forEach(it => {
        if (it.type === "travel") { if (it.leg.km >= 0.1) line(`        ${it.leg.how}, ${dur(it.leg.min)}`, 8, false); return; }
        const nm = it.type === "meal" ? it.meal.label + ": " + it.place.name : it.type === "start" || it.type === "end" ? it.label : (it.place.along ? "On the way: " : it.place.bonus ? "Optional: " : "") + it.place.name;
        line(`${fmt(it.time)}   ${nm}`, 10, false);
      });
    } else if (!noShore(d)) line("Guide not built yet.", 10, false);
    y += 8;
  });
  try { await dl.save({ filename: (trip.name || "trip").replace(/[^\w\- ]+/g, "").trim().replace(/\s+/g, "-") + ".pdf", data: doc.output("blob") }); }
  catch (e) { if (e && e.code !== "declined") { aiError = "The PDF couldn't be saved here. Use Copy itinerary instead."; render(); } }
}
function gettingAround(city, plan) {
  const legs = plan.items.filter(i => i.type === "travel" && i.leg.km >= 0.1);
  const counts = {}; legs.forEach(l => { counts[l.leg.how] = (counts[l.leg.how] || 0) + 1; });
  const walkMin = legs.filter(l => l.leg.mode === "walk").reduce((a, l) => a + l.leg.min, 0);
  const summary = Object.entries(counts).map(([k, v]) => `${k}: ${v} leg${v > 1 ? "s" : ""}`).join(" · ");
  const tips = city.gettingAround || [];
  return `<div class="card"><div><span class="eyebrow">Getting around today</span><p>${esc(summary || "Everything is close together.")}${walkMin ? ` · about ${dur(walkMin)} on foot` : ""}</p></div>
    ${tips.length ? `<ul class="tips">${tips.map(t => `<li><span><b>${esc(t.mode)}:</b> ${esc(t.tip)}</span></li>`).join("")}</ul>` : ""}</div>`;
}
// renderSea (days at sea and port days spent on board): src/features/voyage.js
function dayMeta(x) {
  if (x.kindLost != null) return "Kind of day not known: choose it in Edit this day";
  if (x.modeLost != null && (x.type === "arrival" || x.type === "departure")) return "Way of travel not known: choose it in Edit this day";
  if (x.type === "port" && x.aboard) return "Staying on board";
  // A ship time not given (a trip saved without it, E170) is said so, never "undefined" (R-41's words).
  if (x.type === "port") return `Ashore ${x.portArrive || "(time not given yet)"}, all aboard ${x.allAboard || "(time not given yet)"}${x.tender ? " · tender" : ""}`;
  // A time the traveler hasn't given is never shown as theirs (R-41): said as not given yet, never the typical time.
  if (x.type === "arrival") return x.estimated || !x.time ? `${MODES[x.mode].label} arrives: time not given yet` : `${MODES[x.mode].label} arrives ${x.time}`;
  if (x.type === "departure") return x.estimated || !x.time ? `${MODES[x.mode].label} leaves: time not given yet` : `${MODES[x.mode].label} leaves ${x.time}`;
  if (x.type === "embark") return `All aboard ${x.allAboard || "(time not given yet)"}`;
  if (x.type === "sea") return "No stops";
  return `${x.startTime}–${fmt(lunchIn(toMin(x.startTime), +x.hours))}`; // the same hours the Day plan shows (its window, lunch included)
}
function itinerary() {
  let lastCity = null, out = "";
  trip.days.forEach((x, i) => {
    // Flying in and boarding the same day: the arrival is part of the cruise, not a stay ("Stay in Miami" read as a
    // night in Miami on the Bahamas fly-and-board day).
    const tt = throughTo(x), group = x.type === "port" || x.type === "sea" || x.type === "embark" || (tt && tt.type === "embark") ? "Cruise" : x.destination;
    if (group !== lastCity) { out += `<div class="legsep">${esc(group === "Cruise" ? "Cruise" : "Stay in " + mainPlace(x))}</div>`; lastCity = group; }
    const built = x.type === "sea" || !!cityFor(x);
    out += `<button class="itrow ${i === trip.active ? "active" : ""}" data-day="${i}">
      <span class="dt">${esc(fmtDate(x.date))}</span>
      <span class="ic ${x.type}" aria-hidden="true">${kindOf(x).icon}</span>
      <span class="tx"><b>${esc(placeLabel(x) || "New day")}</b><span>${esc(kindOf(x).short)} · ${esc(dayMeta(x))}${x.estimated && x.type !== "arrival" && x.type !== "departure" ? " · estimated, not from your booking" : ""}</span>${built ? "" : `<span class="ok" style="display:block;color:var(--meal);font-weight:700">Guide not built yet</span>`}</span>${heartDot(x)}
    </button>`;
  });
  return out;
}
function opts(list, cur) { return list.map((s, i) => `<option value="${i}" ${String(cur) === String(i) ? "selected" : ""}>${esc(s.name)}</option>`).join(""); }
function renderTrip(d) {
  const city = cityFor(d);
  const missingNames = trip.days.filter(x => !noShore(x) && !cityFor(x) && x.destination).map(x => x.destination).filter((v, i, a) => a.findIndex(y => keyOf(y) === keyOf(v)) === i), missing = missingNames.length;
  const t = d.type;
  const lk = cityKeyFor(d) || keyOf(d.destination);
  const L = trip.lodging[lk] || { idx: 0 };
  const hotels = pointList(city, "hotel");
  const needsLodging = ["land", "arrival", "departure", "embark"].includes(t);
  const listKey = t === "port" || t === "embark" ? "cruise" : MODES[d.mode].list;
  const points = placedList(city, listKey);
  // Nothing picked and the day planned from a later listed pier or airport than the first (E194 review): that one is shown
  // as the day's, with why the ones before it aren't used, never the first one while the plan uses another.
  const usedP = city && (listKey === "cruise" || listKey === "airport") ? dayPoint(d, city) : null, autoIdx = usedP && usedP.skipped && usedP.usedIdx >= 0 ? usedP.usedIdx : null;
  const pointWord = t === "port" || t === "embark" ? "Cruise terminal" : t === "arrival" ? "Arriving at" : "Leaving from";
  return `
  ${!trip.bannerSeen && (trip.sample || tripNote) && (tripNote = true) ? `<div class="banner"><span>${trip.example ? "This is an example trip, to show how Kairoute works: Athens, the 11-night Sun Princess cruise from Piraeus on July 4, 2027, then Barcelona and Madrid. Its flight, hotel and train times are examples. Tap a day to change it, or plan your own trip from Home." : `This is your Sun Princess trip: Athens, the 11-night cruise from Piraeus on July 4, 2027, then Barcelona and Madrid. Ports and times come from your booking; all-aboard is set 30 minutes before sailing. Flight, hotel and train times are my guesses, so tap a day to change them.`}</span><button class="btn ghost small" data-act="gotit" style="white-space:nowrap">Got it</button></div>` : ""}
  ${stopsBanner()}
  ${tripNeedsHTML()}
  ${aiReady() || trip.sample || !tripNeeds().length ? shipTimesBanner() : ""}
  ${changeCard()}
  <div class="tripgrid">
    <div class="leftcol pane" data-pane="days">
      <div class="pagehead"><div><div class="eyebrow">${(() => { const dates = tripFacts().days, cities = new Set(trip.days.filter(x => !noShore(x) && x.type !== "port" && x.destination).map(x => keyOf(x.destination))).size, ports = trip.days.filter(x => x.type === "port").length; return `${dates} day${dates === 1 ? "" : "s"}${cities > 1 ? ` · ${cities} cities` : ""}${ports ? ` · ${ports} cruise stop${ports === 1 ? "" : "s"}` : ""}`; })()}</div>${renameId === trip.id ? renameBox(trip.id, trip.name || tripName(trip)) : `<h2 class="dayname">${esc(trip.name || "Your trip")} <button class="linkbtn rename" data-act="rename" data-id="${esc(trip.id)}" aria-label="Rename this trip">✎ Rename</button></h2>`}</div></div>
      ${backNoticeHTML()}${readyTripLine()}
      ${offCard(true)}
      ${(aiReady() || freeAI || missingNames.some(n => srcUnreached[keyOf(n)])) && missing ? `<button class="btn ghost small" data-act="genall" ${busy ? "disabled" : ""}>${missing === 1 ? `Build the guide for ${esc(missingNames[0])}` : missing <= 3 ? `Build the guides for ${esc(missingNames.join(" and "))}` : `Build the guides for all ${missing} places`}</button>` : ""}
      <div class="itin">${itinerary()}</div>
      <div class="actions"><button class="btn ghost small" data-act="addday">+ Add a day</button><button class="btn ghost small" data-act="addport">+ Add a port day</button><button class="btn ghost small" data-act="printtrip">🖨 Print or save as PDF</button></div>
      ${esimCard()}
      <details class="card more">
        <summary>Share or rebuild the trip</summary>
        <div class="actions"><button class="btn ghost small" data-act="copytrip">Copy itinerary</button></div>
        <div id="copyBox"></div>
        ${aiReady() ? `<div class="field"><label for="f-triptext">Your trip</label><textarea id="f-triptext" placeholder="Flying into Athens on May 3 and staying 4 days at the Hotel Grande Bretagne. Then a cruise from Piraeus to Mykonos, Santorini… ending in Barcelona. 3 days in Barcelona, train to Madrid for 2 days, flying home at 4 pm.">${esc(tripText)}</textarea><span class="hint">Your guide lays out every day, with port times, flights and trains. This replaces the trip above.</span></div>
        <div class="actions"><button class="btn" data-act="parsetrip" ${busy ? "disabled" : ""}>Build my itinerary</button></div>` : `<p class="ai-note">${esc(aiOffWhy("Reading your itinerary"))} Add the days one by one instead.</p>`}
      </details>
    </div>
    <div class="tripright pane" data-pane="form">
      ${busyBlock()}${errBlock()}
      <form class="card" id="dayForm" autocomplete="off">
        <div class="eyebrow">${esc(fmtDow(d.date))} ${esc(fmtDate(d.date))}</div>
        ${typeof dayMovesHTML === "function" ? dayMovesHTML(d) : ""}
        <div class="row2">
          <div class="field"><label for="f-dest">${t === "port" ? "Port" : "City"}</label><input type="text" id="f-dest" value="${esc(d.destination)}" placeholder="e.g. Rome, Nashville, Juneau"></div>
          <div class="field"><label for="f-date">Date</label>${d.dateLost ? `<p class="lede warn">This day's date was saved as "${esc(d.dateLost)}", which this version of the app can't read${d.date ? ", so it is shown as the day after the one before it. Change it here if that is not the day:" : ". Choose the date:"}</p>` : ""}<input type="date" id="f-date" value="${esc(d.date)}"></div>
        </div>
        <div class="field"><label for="f-type">What kind of day?</label>
          ${d.kindLost != null ? `<p class="lede warn">${esc(lostWhy(d).replace(/ Choose the kind of day in Edit this day\.$/, ""))} Choose the kind of day:</p>` : ""}
          <select id="f-type">${d.kindLost != null ? `<option value="" selected disabled>Choose the kind of day</option>` : ""}${DAY_TYPES.map(x => `<option value="${x.key}" ${x.key === t && d.kindLost == null ? "selected" : ""}>${esc(x.label)}</option>`).join("")}</select>
        </div>
        ${t === "sea" ? `<p class="lede">Nothing to plan on a sea day.</p>` : `
        ${t === "arrival" || t === "departure" ? `<div class="field"><span class="lbl">${t === "arrival" ? "Arriving by" : "Leaving by"}</span>
          ${d.modeLost != null ? `<p class="lede warn">${esc(lostWhy(d).replace(/ Choose the way of travel in Edit this day\.$/, ""))} Choose the way of travel:</p>` : ""}
          <div class="seg" role="group" aria-label="Travel mode">${Object.keys(MODES).filter(k => t === "arrival" || k !== "ship").map(k => `<button type="button" data-mode="${k}" aria-pressed="${d.mode === k && d.modeLost == null}">${MODES[k].label}</button>`).join("")}</div></div>` : ""}
        ${t !== "land" ? `<div class="field"><label for="f-point">${pointWord}</label>
          ${city ? (points.length ? `<select id="f-point"${pointAsk(d, points, listKey) ? ` data-ask="1"><option value="-1" selected>Which ${esc(MODES[d.mode] && t !== "port" && t !== "embark" ? MODES[d.mode].word : "place")}? Choose yours</option>${opts(points, -1)}` : autoIdx != null ? ` data-auto="${autoIdx}">${opts(points, autoIdx)}` : `>${opts(points, d.pointIdx)}`}</select>${d.pier && listKey === "cruise" ? `<span class="hint">Your pier: ${esc(d.pier.name)}, found on the map from the name you gave. Choose one from the list to change it.</span>` : autoIdx != null ? `<span class="hint">${esc(switchMsg(usedP, d).replace(/ If [^.]*, choose it in Edit this day\.$/, ""))}</span>` : points[d.pointIdx] && points[d.pointIdx].note ? `<span class="hint">${esc(points[d.pointIdx].note)}</span>` : ""}` : (d.gate && d.gate.kind === listKey ? `<span class="hint">Your ${esc(listKey)}: ${esc(d.gate.name)}, found on the map from the name you gave.</span>` : `<span class="hint">No ${esc(listKey)} listed for this city yet. Open the day plan and type its name from your booking.</span>`)) : `<span class="hint">Appears once the guide for ${esc(d.destination || "this city")} is built.</span>`}
        </div>` : ""}
        ${t === "land" || t === "arrival" ? `<div class="field"><label for="f-hours">Hours to sightsee</label><input type="number" id="f-hours" min="1" max="14" step="0.5" value="${esc(String(d.hours))}"><div class="seg pace" role="group" aria-label="How long to sightsee">${DAY_LEN.map(([h, l]) => `<button type="button" data-hrs="${h}" aria-pressed="${+d.hours === h}">${l}</button>`).join("")}</div><span class="hint">Also on the Day plan: tap the day's hours to set a start and end time.</span></div>` : ""}
        <div class="row2">
          ${t === "arrival" || t === "departure" ? `<div class="field"><label for="f-time">${t === "arrival" ? "Arrival time" : "Departure time"}</label><input type="time" id="f-time" value="${esc(d.time)}"></div>` : ""}
          ${t === "port" ? `<div class="field"><label for="f-parr">Ship docks</label><input type="time" id="f-parr" value="${esc(d.portArrive)}"></div>` : ""}
          ${t === "port" || t === "embark" ? `<div class="field"><label for="f-aboard">All-aboard time</label><input type="time" id="f-aboard" value="${esc(d.allAboard)}"></div>` : ""}
          ${t === "land" || t === "departure" || t === "embark" ? `<div class="field"><label for="f-start">${t === "land" ? "Start time" : "Check out at"}</label><input type="time" id="f-start" value="${esc(d.startTime)}"></div>` : ""}
          ${""/* the day's hours are set in one place, the Day plan's hours tile (outside review, Nov 20: two controls, two answers) */}
        </div>
        ${d.estimated && t !== "land" && t !== "sea" ? `<label class="check"><input type="checkbox" id="f-confirm"><span>${t === "port" ? "These are the times on my cruise booking" : "This is the time on my booking"}</span></label><span class="hint">Not from your booking yet, so not confirmed. Type the real ${t === "port" ? "times" : "time"}, or tick this if ${t === "port" ? "they're" : "it's"} already right.</span>` : ""}
        ${needsLodging ? `<div class="field"><label for="f-lodging">Where you're staying in ${esc(d.destination || "this city")}</label>
          <select id="f-lodging">${opts(hotels, L.idx)}<option value="custom" ${L.idx === "custom" ? "selected" : ""}>My hotel or rental…</option></select>
          ${L.idx === "custom" ? `<div class="ask"><input type="text" id="f-lname" value="${esc(L.typed || L.name || "")}" placeholder="Hotel name or address"><button type="button" class="btn small" data-act="geo" ${aiReady() || freeAI ? "" : "disabled"}>Find it</button></div>
          <span class="hint said" role="status" data-stay="${L.ll ? L.how || "place" : "none"}">${busy && busy.stay === lk ? `<span class="spinner"></span> ${esc(busy.text)}` : L.ll ? stayFoundLine(L) : L.miss ? esc(L.miss) : aiReady() || freeAI ? "Type the name and tap Find it." : (typeof navigator !== "undefined" && navigator.onLine === false ? "Pick an area for now. Finding your exact hotel needs the internet." : "Pick an area for now. Finding your exact hotel isn't possible just now; try again in a few minutes.")}</span>` : `<span class="hint">Used for every day you're in ${esc(d.destination || "this city")}.</span>`}
        </div>` : ""}
        <details class="more dayopts" ${d.event ? "open" : ""}><summary>More options for this day</summary>
        ${t === "port" ? `<label class="check"><input type="checkbox" id="f-stayaboard" ${d.aboard ? "checked" : ""}><span>Staying on board this day (not going ashore)</span></label>` : ""}
        ${t === "port" && !d.aboard ? `<label class="check"><input type="checkbox" id="f-tender" ${d.tender ? "checked" : ""}><span>Tender port (small boats take you ashore)</span></label>` : ""}
        ${t === "land" ? `<label class="check"><input type="checkbox" id="f-return" ${d.returnToStart ? "checked" : ""}><span>Finish back at the hotel</span></label>` : ""}
        <div class="field"><label for="f-event">Event (optional)</label><input type="text" id="f-event" value="${esc(d.event)}" placeholder="e.g. a ball game, a festival, a concert"></div>
        <div class="field"><span class="lbl">Your style (all days)</span>
          <div class="seg" role="group" aria-label="Style">${[["touristy", "Famous sights"], ["mix", "A bit of both"], ["local", "Local favorites"]].map(([k, l]) => `<button type="button" data-style="${k}" aria-pressed="${trip.style === k}">${l}</button>`).join("")}</div>
          <span class="hint">Also picks where you eat: popular spots or places locals go.</span>
        </div>
        <label class="check"><input type="checkbox" id="f-along" ${d.alongWay ? "checked" : ""}><span>Add quick must-sees along the way</span></label>
        <label class="check"><input type="checkbox" id="f-fill" ${d.fillTime !== false ? "checked" : ""}><span>Fill spare time with bonus stops nearby</span></label>
        <div class="actions"><button class="btn ghost small" type="button" data-act="delday">Remove this day</button></div>
        </details>`}
        <div class="actions">
          ${t === "sea" ? `<button class="btn ghost" type="button" data-act="delday">Remove this day</button>` : `<button class="btn" type="submit" ${busy ? "disabled" : ""}>${city ? "See the day plan" : aiReady() || freeAI ? "Build the guide" : "Save"}</button>`}
          <span class="hint">Changes save as you go.</span>
        </div>
      </form>
    </div>
  </div>`;
}

// What a stop really costs today: the detour from the day's route as it stands (from the stop before it to
// the stop after it), plus the time there. Already in Corinth? The Canal costs the short hop from there, not a
// round trip from the hotel in Athens. A day with no stops yet measures from the start point and back.
function stopCost(plan, s) {
  const pts = plan.items.filter(x => x.place && x.type !== "travel" && x.type !== "evening").map(x => x.place);
  const i = pts.findIndex(p => p.id === s.id && !p.fixed), mins = p => p.minutes || 0;
  const bonusMin = (plan.bonus || []).reduce((a, x) => a + mins(x) + 10, 0), spare = plan.endBy - plan.end + bonusMin;
  if (i > 0 && i < pts.length - 1) return { onRoute: true, min: Math.round(tmin(pts[i - 1], s) + tmin(s, pts[i + 1]) - tmin(pts[i - 1], pts[i + 1]) + mins(s)), spare };
  let best = Infinity;
  for (let k = 0; k < pts.length - 1; k++) best = Math.min(best, tmin(pts[k], s) + tmin(s, pts[k + 1]) - tmin(pts[k], pts[k + 1]));
  if (!KEngine.fin(best)) best = tmin(pts[0] || plan.w.head[0], s) * 2;
  return { min: Math.round(best + mins(s)), spare, alone: !plan.stops.length };
}
// Where a pick is on today's plan, so the list and the Day plan always agree on every pick.
// The stop a picked sight is seen in when it is not a stop of its own (the stop says "Includes ..." on the Day plan).
const hostStop = (plan, id) => plan && !plan.error && Array.isArray(plan.items) ? plan.items.find(x => x.type === "stop" && x.place && (x.place.includesIds || []).some(k => String(k) === String(id))) || null : null;
function pickStatus(s, plan) {
  if (!plan || plan.error) return "";
  const it = plan.items.find(x => x.type === "stop" && x.place && x.place.id === s.id);
  if (it) return `<span class="tag here">${it.place.along ? "On the way" : "On your plan"} · ${fmt(it.time)}</span>`;
  // Seen inside another visit: it is on the plan, at that visit's time (R-21, Dec 13: Little Venice, named on the lanes
  // visit as "Includes Little Venice", read "Picked · not on today's plan" on its own card).
  const host = hostStop(plan, s.id); if (host) return `<span class="tag here">On your plan · ${fmt(host.time)}</span>`;
  if ((plan.dropped || []).some(x => x.id === s.id)) return `<span class="tag nofit">Picked · doesn't fit today's time</span>`;
  if ((plan.elsewhere || []).some(x => x.s.id === s.id)) return ""; // the "seen on ..." tag explains it
  return `<span class="tag nofit">Picked · not on today's plan</span>`;
}
// The day's picks as sights. A pick whose id the guide no longer has (the guide was rebuilt or upgraded) is
// found again by the name saved when it was ticked, and its id is updated, so a pick is never lost.
function pickedSites(d, city) {
  const all = allSites(city), out = [];
  (d.selected || []).forEach((id, k) => {
    let s = all.find(x => x.id === id) || all.find(x => (x.alias || []).includes(id)); // a sight merged into another keeps its old id as an alias
    const nm = d.pickNames && d.pickNames[id];
    // Found by its saved name: the pick moves to the sight's id now, and the old id stays on the sight as an alias,
    // so a plan remembered with the old id (seen-plan.js) and every other lookup still find the same sight.
    if (!s && nm) { s = all.find(x => nameMatch(nm, x.name) || nameMatch(x.name, nm)); if (s) { d.selected[k] = s.id; d.pickNames[s.id] = s.name; if (d.anchor === id) d.anchor = s.id; if (!(s.alias || []).includes(id)) s.alias = [...(s.alias || []), id]; } }
    if (s && !out.includes(s)) out.push(s);
  });
  return out;
}
function rememberPick(d, s) { if (!s) return; d.pickNames = d.pickNames || {}; d.pickNames[s.id] = s.name; }
// The sight the traveler picked last on this day, while it is still picked (with a spot on the map).
function siteAnchor(d, city) {
  if (!d.anchor || !(d.selected || []).includes(d.anchor)) return null;
  const s = allSites(city).find(x => x.id === d.anchor);
  return s && KEngine.fin(s.lat) && KEngine.fin(s.lng) ? s : null;
}
// After a pick, bring the top of the sights list into view (its own scroll pane on tablets, the page on phones)
// and give the picked card a brief highlight so it's clear what moved.
let anchorJump = false;
function jumpToAnchor() {
  anchorJump = false;
  const pane = document.querySelector("#view .sitesmain"); if (!pane) return;
  const smooth = !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) ? "smooth" : "auto";
  if (pane.scrollHeight > pane.clientHeight + 4 && getComputedStyle(pane).overflowY !== "visible") pane.scrollTo({ top: 0, behavior: smooth });
  else { const head = document.querySelector("header.top"), off = head && getComputedStyle(head).position === "sticky" ? head.offsetHeight : 0;
    window.scrollTo({ top: Math.max(0, pane.getBoundingClientRect().top + window.scrollY - off - 8), behavior: smooth }); }
  const card = pane.querySelector(".site.anchor"); if (card) { card.classList.add("flash"); setTimeout(() => card.classList.remove("flash"), 1200); }
}
// Closest to the anchor first; anything without a spot on the map keeps its order at the end.
function nearKm(x, refs) { if (!KEngine.fin(x.lat) || !KEngine.fin(x.lng)) return Infinity; let m = Infinity; for (const r of refs) if (r !== x) m = Math.min(m, hav(r, x)); return m; }
function nearSort(xs, refs) {
  refs = Array.isArray(refs) ? refs : [refs];
  const km = x => nearKm(x, refs);
  return xs.map((x, i) => [x, km(x), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(a => a[0]);
}
// Text a source left empty never shows as "None", "null" or a bare dash (Richard, Nov 16: hours "· None").
const blankish = v => v == null || /^\s*(none|null|undefined|n\/?a|nan|false|-|–)?\s*$/i.test(String(v));
const txt = v => blankish(v) ? "" : String(v).trim();
// English only on screen (Richard, Nov 16: "12 minΕρέχθειο", "Local name: Ερέχθειο"): a name in another script
// shows its English name when it has one, otherwise only its Latin-script part; the local name is never printed.
const latinOnly = n => String(n || "").replace(/[^\u0000-ɏḀ-ỿ‐-‧€°]+/g, " ").replace(/\(\s*\)|\[\s*\]/g, " ").replace(/\s{2,}/g, " ").replace(/^[\s,·:;\-–/]+|[\s,·:;\-–/(]+$/g, "").trim();
const showName = x => { const n = String((x && x.name) || ""); if (!nonLatin(n)) return n; if (x && x.en && !nonLatin(x.en)) return String(x.en);
  if (typeof KEngine !== "undefined" && KEngine.say) return KEngine.say(n, latinOnly(n)); /* the one names rule: Greek, Cyrillic and kana in Latin letters, not cut out */ return latinOnly(n); };
// Interest labels on a sight (Richard, Nov 16): the trip setup's own interests (same names as the setup), matched
// from what the sources say the sight is (its category) and its name; never guessed.
const SITE_INT = { history: /histor|ancient|ruin|archaeolog|castle|fortress|\bfort\b|palace|monument|memorial|roman|medieval|acropol|agora|temple|theat(er|re)|heritage|old town|city walls|tomb|citadel|forum|byzantin|venetian|ottoman/i,
  art: /museum|\bart\b|\barts\b|gallery|painting|sculpt|mosaic|fresco/i,
  architecture: /architect|palace|castle|cathedral|basilica|monastery|tower|bridge|building|\bhouse\b|casa |mansion|villa\b|square|plaza|piazza|stadium|arena|opera|concert hall|fa[cç]ade|gaud[ií]|modernis|\bgate\b|fountain|aqueduct/i,
  food: /\bfood|market|restaurant|taverna|\bcaf[eé]|wine|tapas|bakery|gastronom/i,
  views: /\bview|lookout|panoram|\bhill\b|summit|\bmount\b|terrace|belvedere|observ|promenade|\bpark\b|garden|nature|gorge|mountain|island|lake|forest|volcan|\bcave|coast|\bbay\b|waterfront|harbou?r|canal/i,
  shopping: /shop|market|bazaar|\bmall\b|boutique|\bflea/i, beaches: /beach/i,
  kids: /\bzoo\b|aquarium|amusement|theme park|playground|children|\btoy|science (museum|cent)|stadium/i };
const siteInts = s => { const t = (s.category || "") + " " + (s.name || ""); return INTERESTS.map(x => x[0]).filter(k => k === "churches" ? isReligious(s) : k === "bible" ? bibleSite(s) : SITE_INT[k].test(t)); };
const INT_LABEL = Object.fromEntries(INTERESTS);
const myTags = () => new Set(P().interests || []);
// What a card shows: the traveler's own interests the sight matches, highlighted. When it matches none of them
// (a famous sight, or one under More nearby), one plain label saying what it is, from the sources: its category,
// else Famous sight / Local favorite. Every card has a label; none names an interest the traveler didn't choose.
const KIND_SKIP = /^(sight|landmark|day trip|half-day|walk|history|architecture|playback|attraction|place)$/i;
const cardLabels = (s, city, mine) => { const my = (mine || myTags()), hit = siteInts(s).filter(k => my.has(k));
  if (hit.length) return hit.map(k => ({ t: INT_LABEL[k], mine: true }));
  const c = latinOnly(txt(s.category) || "").replace(/\s+/g, " ").trim();
  return [{ t: c && c.length <= 24 && !KIND_SKIP.test(c) ? c[0].toUpperCase() + c.slice(1) : sightKind(s, city) === "local" ? "Local favorite" : "Famous sight", mine: false }]; };
// A truly famous sight (must-see, World Heritage, or among the city's best known by the sources) always stays in
// the main list, whatever the traveler's interests.
function famousTrue(s, city) { if (s.mustSee || s.unesco) return true; const f = [...((city && city.sites) || [])].map(x => x.fame || 0).sort((a, b) => b - a), bar = Math.max(25, 0.3 * (f[4] || f[f.length - 1] || 0)); return (s.fame || 0) >= bar; }
let openCard = null; // the traveler's own sights show first, always open (outside review, Nov 20; R-28 Dec 12: folding them away pulled the whole list up)
// One card per sight, collapsed to three lines: tick, name and what it does to the day; time, price and how far;
// interest labels. A tap opens the rest (one card at a time).
// One time to head back (R-03, Nov 24 outside test: "Leave Rome by mid-afternoon" above a plan leaving St Peter's at
// 5:30 pm): on a day with its own time to leave, a note's rough advice on when to head back is left out (the plan's LEAVE BY
// is worked out for this day; the guide's words are not). The same words the screen rule looks for (KScreenAdvice).
function planNote(t, plan) {
  if (!t || typeof t !== "string") return t || "";
  const hard = !!(plan && plan.w && (plan.w.hard || KEngine.fin(plan.w.endBy)));
  if (!hard || typeof KScreenAdvice === "undefined") return t;
  return t.replace(new RegExp(KScreenAdvice.source, "gi"), "").replace(/\s{2,}/g, " ").trim();
}
function siteCard(s, d, plan, nr) {
  const city = cityFor(d), sel = d.selected || [], kids = kidsOf(s, city), kidOn = kids.find(k => sel.includes(k.id)), on = sel.includes(s.id) || !!kidOn, anc = nr && nr.anc, isAnc = anc && s === anc;
  // A day-trip town's own sights are stops of their own on the Day plan (each palace, then the walk through the town), so
  // each has its own tick inside the town's card, and the town's tick is the town's own visit only (Nov 23 outside test:
  // "Sintra" ticked while the plan had four palaces and the town as five stops, on 13 of 174 days). A sight inside a
  // bigger one (the Parthenon in the Acropolis) is seen in that visit, so it stays "Included" and ticks its host.
  // A sight inside a bigger one that is picked while the bigger one is not is planned as a stop of its own under its own
  // name (round 7b: "Palace of Westminster" ticked while the plan had Big Ben; "Champ de Mars" and the Eiffel Tower), so it
  // shows its own tick too; the bigger one's tick is its own visit only.
  let townKids = kids.filter(k => (k.town != null && String(k.town) === String(s.id)) || (sel.includes(k.id) && !sel.includes(s.id))), inclKids = kids.filter(k => !townKids.includes(k));
  // A card's own sights (a town's chips, the "Included" line) are the ones it showed when the page opened, for the whole
  // visit: a town's sights arriving late, or a nesting answer changing, never adds or takes away a row of chips under the
  // traveler's finger (R-28, Nov 28 live: Delphi's chips went from 3 rows to 5 and back after ticks above it, 80 px).
  // Picks the traveler makes stay shown; the next visit shows the full list.
  { const fz = pickFrozen && pickFrozen.key === frozenKey(d, city) ? (pickFrozen.chips = pickFrozen.chips || new Map()) : null;
    if (fz) { const was = fz.get(s.id);
      if (!was) fz.set(s.id, { town: townKids.slice(), incl: inclKids.slice() });
      else { const cur = id => kids.find(k => k.id === id) || allSites(city).find(k => k.id === id);
        const town = was.town.map(k => cur(k.id) || k).concat(townKids.filter(k => sel.includes(k.id) && !was.town.some(o => o.id === k.id)));
        townKids = town; inclKids = was.incl.filter(k => !town.some(t => t.id === k.id)).map(k => cur(k.id) || k); } } }
  const tickOn = sel.includes(s.id);
  // How far from where the day starts (the list's order), so the line never changes as you tick.
  const st = nr && nr.st, near = st && KEngine.fin(s.lat) && KEngine.fin(s.lng) ? hav(st, s) : null, nearTo = st;
  const other = plannedElsewhere(d)[s.id];
  let badge = "", fs, notToday = null;
  if (!on && plan && !plan.error) {
    fs = nr && nr.fs && nr.fs.get(s.id) !== undefined ? nr.fs.get(s.id) : siteFits(d, s, plan); const c = fitCostOf(plan, s);
    // Not a matter of time: the planner plans it on another day (with the area it stands in, or because it can't be
    // visited today), or the page's own hours say it is closed for today's visit.
    notToday = fs === false ? fitMemo.kept.get(s.id) || (shutToday(d, s) ? { inside: null } : null) : null;
    // Only by a boat no timetable confirms, on a day with a time to be back (R-06): said as such, never as an ordinary fit.
    badge = boatAsk(d, s) ? `<button type="button" class="tag nofit fitbadge" data-act="fitask" data-id="${esc(s.id)}" title="No sailing times are confirmed for this boat">No confirmed boat${fs === false ? " · Needs " + dur(c.min) : ""}</button>`
      // Kept with the area it stands in, on the day that area is walked (the planner's own rule, not a lack of time): the
      // card says where it stays or goes, and the tap says why (R-21, Dec 14: "Needs 25 min" on a day with 2 h to spare).
      : notToday && notToday.inside ? `<button type="button" class="tag seen fitbadge keptbadge" data-act="fitask" data-id="${esc(s.id)}" title="Why it isn't planned today">${other === notToday.day ? "Stays on" : "Goes on"} ${esc(fmtDow(notToday.day.date))}</button>`
      // Can't be visited today (closed, or open only outside the day's time), by the page's hours or the planner's own
      // verdict: the card says so, as its box does (Dec 14, the sample trip: 8 cards read "Needs 55 min" and their boxes
      // "is closed on Sun"), in its one true word: "Closed Sun" only of a sight closed that whole date (E214).
      : notToday ? `<button type="button" class="tag nofit fitbadge shutbadge" data-act="fitask" data-id="${esc(s.id)}" title="Why it isn't planned today">${esc(shutWord(d, s, notToday))}</button>`
      : fs === false ? `<button type="button" class="tag nofit fitbadge" data-act="fitask" data-id="${esc(s.id)}" title="Ways to fit it in">Needs ${dur(c.min)}</button>`
      // A fit that waits for the sight's door says so beside its time (R-52: "+4 h 10 min" alone, for a half-hour museum
      // that opens at 4:00 pm, is no reason).
      : fs === true ? `<span class="tag fit fitbadge">${c.exact && c.min < 5 ? "Fits, same finish" : "+" + dur(c.min)}${fitMemo.opens.has(s.id) ? " · opens " + fmt(fitMemo.opens.get(s.id)) : ""}</span>` : `<span class="tag fitbadge pending" aria-hidden="true">+${dur(c.min)}</span>`; // same space while it's checked, so nothing moves
  } else if (on) badge = pickStatus(sel.includes(s.id) ? s : kidOn, plan).replace('class="tag ', 'class="tag fitbadge ');
  const sym = priceSym(city), nm = showName(s) || s.name;
  const l2 = [dur((typeof judgedVisit === "function" && judgedVisit(s)) || s.minutes), (pr => pr == null ? "" : pr > 0 ? sym + pr : "Free")(priceOf(s, city)), s.far ? "Day trip" : "", near != null ? (near < 0.05 ? "At " + nearTo.name : distTxt(near, true) + " from " + nearTo.name) : ""].filter(Boolean).map(esc).join(" · ");
  const incl = (inclKids.length ? `<div class="incl"><b>Included:</b> ${inclKids.map(k => esc(showName(k) || k.name)).join(" · ")}</div>` : "")
    + (townKids.length ? `<div class="partpick townpick"><span class="eyebrow">Sights in ${esc(nm)}</span>${townKids.map(k => { const kn = showName(k) || k.name; return `<label class="partchk"><input type="checkbox" data-site="${esc(k.id)}" ${sel.includes(k.id) ? "checked" : ""} aria-label="Pick ${esc(kn)}"><span>${esc(kn)} <small>${dur(k.minutes)}</small></span></label>`; }).join("")}</div>` : "");
  const l3x = []; // filled below: "Planned Thu 3" rides in this row, never a row of its own that comes and goes
  const l3 = () => `<div class="tags ints">${l3x.join("")}${cardLabels(s, city, nr && nr.my).map(x => `<span class="tag int${x.mine ? " mine" : " kind"}">${esc(x.t)}</span>`).join("")}</div>`;
  const ex = ((plan && plan.elsewhere) || []).find(x => x.s.id === s.id);
  const seen = other ? `<span class="tag seen">${!on ? "Planned " + esc(schedWhen(other)) : ex && ex.earlier ? "Seen " + esc(fmtDow(ex.on.date)) + " " + esc(fmtDate(ex.on.date)) + " · not repeated" : ex && ex.later ? "No room today · seen " + esc(fmtDow(ex.on.date)) + " " + esc(fmtDate(ex.on.date)) : "Today · not repeated " + esc(fmtDow(other.date)) + " " + esc(fmtDate(other.date))}</span>` : "";
  const hrs = txt(s.hours) ? txt(hoursText(s.hours)) : "", cl = txt(s.closed);
  const det = `<div class="cdet">
      <p class="sum">${esc(unitText(s.summary))}</p>${localLine(s)}
      <div class="tags">${s.mustSee ? `<span class="tag must">Must-see</span>` : ""}${unescoTag(s)}${sightKind(s, city) === "local" ? `<span class="tag local">Local favorite</span>` : `<span class="tag">Famous sight</span>`}${!on && plan && (plan.bonus || []).some(x => x.id === s.id) ? `<span class="tag bonus">On your plan as an optional stop</span>` : ""}${s.indoor ? `<span class="tag">Indoors</span>` : ""}${closedOn(s, d.date) && cl ? `<span class="tag nofit">${esc(cl)}</span>` : ""}</div>
      ${twinNote(s, city)}${partsPick(s)}${s.show && s.show.what ? `<p class="travelnote">⏱ ${esc(showLine(s))}</p>` : ""}${nextDoor(s, city)}
      ${(h => h ? `<p class="travelnote hostnote">Seen on your visit to ${esc(showName(h.place) || h.place.name)} at ${fmt(h.time)}: the Day plan names it there, not as a stop of its own.</p>` : "")(tickOn ? hostStop(plan, s.id) : null)}
      ${s.posDoubt ? `<p class="travelnote"><b>Where it is isn't sure:</b> its sources don't agree on where it is, so the ride times to and from it may be wrong. Check the spot on a map before you go.</p>` : ""}
      ${s.far && txt(s.travel) ? (/^Not confirmed: /.test(s.travel) ? `<p class="travelnote">Getting there, not confirmed (an earlier AI guide's words, not a timetable): ${esc(unitText(s.travel.replace(/^Not confirmed: /, "")))}</p>` : s.classic && s.travelSrc ? `<p class="travelnote tripway" data-way="${esc(s.travelSrc)}">Getting there: ${esc(unitText(s.travel))}</p>` : `<p class="travelnote">Getting there, as the travel guide says (not a checked timetable): ${esc(unitText(s.travel))}</p>`) : ""}
      ${hrs ? `<p class="travelnote">${esc(hrs)}${cl ? " · " + esc(cl) : ""}</p>` : ""}
      ${P().access !== "none" && txt(s.access) ? `<p class="travelnote"><b>Access:</b> ${esc(s.access)}</p>` : ""}
      ${srcNote(s)}${fs === false ? `<button type="button" class="btn ghost small fitways" data-act="fitask" data-id="${esc(s.id)}">${notToday ? "Why not today" : "Ways to fit it in"}</button>` : !on ? `<span class="btn ghost small fitways fitslot" aria-hidden="true">Ways to fit it in</span>` : ""}
    </div>`;
  const open = openCard === s.id ? " open" : ""; // its details are in the panel (cardSheet)
  // A card keeps its rows whatever the plan says (R-28, Nov 28 live check: ticking one sight put "Planned Thu" on two
  // cards above it as a new row, 28 px each, and the list under the finger moved).
  if (seen && !on) l3x.push(seen);
  const head = `<div class="nrow"><div class="name">${esc(nm)}</div>${badge}</div><div class="l2">${l2}</div>${incl}${l3()}`;
  if (fs === false) return `<div class="site nofitcard${open}" data-card="${esc(s.id)}" aria-disabled="true">
    <span class="nobox" aria-hidden="true"></span>
    <div class="body">${head}${det}</div></div>`;
  return `<label class="site ${on ? "on" : ""}${isAnc ? " anchor" : ""}${open}" for="s-${esc(s.id)}" data-card="${esc(s.id)}">
    <input type="checkbox" id="s-${esc(s.id)}" data-site="${esc(s.id)}" ${tickOn ? "checked" : ""} aria-label="Pick ${esc(nm)}">
    <div class="body">${head}${on && seen ? `<div class="tags">${seen}</div>` : ""}${det}</div>
  </label>`;
}
// Tapping a card (anywhere but its tick box or a button) shows what it says in full, in a panel over the bottom of the
// screen; tapping it again, or Close, puts the panel away. The list itself never opens up under the finger: a card
// that opened in place pushed every card below it down 200-330 px (R-28, Dec 12 finger-tap check, layout shift 0.37
// on a phone after the tick-bar fixes), and keeping a card open above the one tapped needed a page of its own rules.
function toggleCard(el) {
  const id = el.dataset.card, was = openCard === id;
  spotRef = id; // later redraws keep this card, the one last touched, in place (R-28, Dec 1 live upright: 302 px)
  document.querySelectorAll("#view .site.open").forEach(x => x.classList.remove("open"));
  openCard = was ? null : id; if (!was) el.classList.add("open"); cardSheet();
}
// The panel shows the open card's own details, moved out of the card (never a copy: one control, one place).
function cardSheet() {
  // The panel put away (Close, the card tapped again, another card opened) gives the card back its details: they were
  // thrown away with it, and the card, tapped again, showed nothing until the screen was next redrawn (R-42; Jan 1 2027,
  // E228).
  const old = document.getElementById("cardSheet");
  if (old) { const d = old.querySelector(":scope > .cdet"), c0 = old._card ? document.querySelector(`#view .site[data-card="${CSS.escape(old._card)}"] > .body`) : null;
    if (d && c0 && !c0.querySelector(":scope > .cdet")) { d.style.marginTop = ""; c0.appendChild(d); } old.remove(); }
  const c = openCard && view === "sites" ? document.querySelector(`#view .site[data-card="${CSS.escape(openCard)}"]`) : null, det = c && c.querySelector(".cdet");
  if (!det) return;
  const nm = (c.querySelector(".name") || {}).textContent || "";
  const sh = document.createElement("div"); sh.id = "cardSheet"; sh.className = "cardsheet"; sh.setAttribute("role", "dialog"); sh.setAttribute("aria-label", nm);
  sh.innerHTML = `<div class="cshead"><b>${esc(nm)}</b><button type="button" class="btn ghost small" data-act="cardclose">Close</button></div>`;
  sh.appendChild(det); (document.getElementById("view") || document.body).appendChild(sh); sh._card = openCard;
}
// The open card's panel is drawn again with the screen (a part ticked in it, an answer arriving): it keeps its height,
// and the thing the traveler last touched in it, else the first thing wholly in view in it, stays where it was on the
// screen, with room at the top or the end of its list when what it now holds leaves too little to scroll. Drawn new, it
// came back scrolled to its top: a part ticked in a panel scrolled to its end came back 68 px lower, under the finger
// (R-28; Jan 1 2027 release check, Choose sights on a phone). Another card's panel opens at its own top.
function sheetSpot() {
  const sh = document.getElementById("cardSheet"); if (!sh || !openCard || sh._card !== openCard) return null;
  const r = sh.getBoundingClientRect(), hd = sh.querySelector(".cshead"), top0 = hd ? hd.getBoundingClientRect().bottom : r.top;
  const seen = x => { const b = x.getBoundingClientRect(); return b.height > 0 && b.top >= top0 - 1 && b.bottom <= r.bottom + 1; };
  const all = [...sh.querySelectorAll(".cdet *")].filter(seen), named = x => x.id || Object.keys(x.dataset).some(k => !/^press/.test(k));
  const t = (touchEl && sh.contains(touchEl) && seen(touchEl) ? touchEl : null) || all.find(named) || all[0];
  const card = openCard, h = r.height, st = sh.scrollTop, gen = spotGen, key = t ? holdKeyOf(t) : "", tag = t ? t.tagName : "";
  const nth = t ? [...sh.querySelectorAll(tag)].filter(o => holdKeyOf(o) === key).indexOf(t) : -1, at = t ? t.getBoundingClientRect().top : 0;
  let mine = null; // the panel this keeps in place: once at the redraw, once more just before the screen is drawn
  return again => {
    const nw = document.getElementById("cardSheet"), det = nw && nw.querySelector(".cdet");
    if (!det || nw === sh || openCard !== card || (again && (nw !== mine || gen !== spotGen))) return; // (not drawn again, drawn again since, or touched since)
    mine = nw; nw.style.height = h + "px"; det.style.marginTop = ""; nw.style.paddingBottom = ""; nw.scrollTop = st;
    const o = key ? [...nw.querySelectorAll(tag)].filter(x => holdKeyOf(x) === key)[nth] : null; if (!o) return;
    const want = nw.scrollTop + o.getBoundingClientRect().top - at, most = nw.scrollHeight - nw.clientHeight;
    if (want < 0) { det.style.marginTop = -want + "px"; nw.scrollTop = 0; }
    else { if (want > most) nw.style.paddingBottom = parseFloat(getComputedStyle(nw).paddingBottom) + want - most + "px"; nw.scrollTop = want; }
  };
}
// Keeps what's on screen in place across a redraw: the first card in view stays where it was.
const cardShown = x => !!(x && x.offsetParent && !x.closest("details:not([open]), .picksfold:not(.open) .anchorlist, .sorthold")); // closed folds still lay out in Chrome; so does the list held back while it is sorted (R-28, Nov 28: a held card was kept "in place", and the shown ones flew off)
let spotRef = null; // the card kept in place after the last tick, kept in place by later redraws too
function viewSpot() {
  const vis = x => cardShown(x) && x.getBoundingClientRect().top > 0 && x.getBoundingClientRect().top < innerHeight;
  const r = spotRef && [...document.querySelectorAll(`#view .sitesmain [data-card="${CSS.escape(spotRef)}"]`)].find(vis);
  // (the pinned bar's height read once, not for every card above it; a card's place on screen is read before its folds)
  const below = r ? 0 : (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--pinh")) || 0) + 60;
  const c = r || [...document.querySelectorAll("#view .sitesmain [data-card]")].find(x => x.getBoundingClientRect().top > below && cardShown(x));
  return c ? cardSpotOf(c.dataset.card, true) : () => {};
}
// Ticking keeps your place in the list: the card that followed the ticked one stays where it was on screen.
function cardSpot(id) { spotRef = id; return cardSpotOf(id, true); } // the ticked card stays in its place (Nov 23), so it stays under the finger
// A keeper made before the traveler touched the screen again is out of date: it would put back a card from before
// that touch (R-28, Dec 1 live upright: a redraw just before a tap left a keeper for the card opened earlier; one frame
// after the tap it scrolled that card back to its old place, and the card just tapped went up 402 px).
let spotGen = 0;
if (typeof document !== "undefined") for (const t of ["touchstart", "pointerdown", "wheel", "keydown"]) document.addEventListener(t, () => { spotGen++; }, { capture: true, passive: true });
function cardSpotOf(id, self) {
  const gen = spotGen;
  const el = [...document.querySelectorAll(`#view [data-card="${CSS.escape(id)}"]`)].find(cardShown); if (!el) return () => {};
  const cards = [...document.querySelectorAll("#view .sitesmain [data-card]")].filter(cardShown), k = cards.indexOf(el);
  const ref = self ? el : cards[k + 1] || cards[k - 1] || el, rid = ref.dataset.card, top = ref.getBoundingClientRect().top;
  if (!self) spotRef = rid;
  // Where this keeper left the list. It runs right after a redraw and once more a frame later; a list scrolled in
  // between by anything else (a scroll with no touch to it, the app's own scroll) is where it was taken, and the old
  // place is not put back (R-28, Dec 17 release check, Vienna: a card scrolled to was pulled 776 px back to the top
  // a frame after a redraw). The other screens' keeper does the same (touchSpot). A list made shorter at its end,
  // which moves the scroll by itself, is not such a scroll.
  let leftAt = null, madeAt = null;
  return () => { // returns how far the card is still off its place (0 when kept)
    if (gen !== spotGen) return 0;
    const nx = [...document.querySelectorAll(`#view .sitesmain [data-card="${CSS.escape(rid)}"]`)].find(cardShown); if (!nx) return 0;
    // The panel the card really scrolls in (on tablets the list's own pane); the page only when no panel scrolls.
    let pane = nx.parentElement; while (pane && pane !== document.body && !(pane.scrollHeight > pane.clientHeight + 4 && /auto|scroll/.test(getComputedStyle(pane).overflowY))) pane = pane.parentElement;
    const inPane = !!pane && pane !== document.body, at = () => inPane ? pane.scrollTop : scrollY;
    const end = () => inPane ? pane.scrollHeight - pane.clientHeight : document.documentElement.scrollHeight - innerHeight;
    if (madeAt == null) madeAt = at();
    else if (Math.abs(at() - leftAt) > 1 && Math.abs(at() - madeAt) > 1 && !(at() < leftAt && at() >= end() - 1) && window.__kairoutePlant !== "chase") return 0;
    const dy = nx.getBoundingClientRect().top - top; if (Math.abs(dy) < 1) { leftAt = at(); return 0; }
    // More than a screen away is not "the card moved a little": the card kept is not where the traveler is looking any
    // more (a redraw put it elsewhere, or the traveler scrolled). Chasing it flung the list 870-2,200 px (R-28, Nov 28 live).
    if (Math.abs(dy) > innerHeight) { leftAt = at(); return 0; }
    const scrollIt = d => { if (inPane) pane.scrollTop += d; else window.scrollBy(0, d); };
    scrollIt(dy);
    // Near the end of the list the page may be too short to scroll that far (a card above got shorter): the list keeps
    // room at its end for the rest of the visit, so the card still stays under the finger (Nov 23, Nassau, 25 px).
    const left = nx.getBoundingClientRect().top - top;
    if (left > 1) { listRoom += Math.ceil(left); placeRoom(); scrollIt(nx.getBoundingClientRect().top - top); }
    leftAt = at();
    return nx.getBoundingClientRect().top - top;
  };
}
// Room kept at the end of Choose sights for this visit (see cardSpotOf); a new visit starts without it.
let listRoom = 0, listRoomKey = "";
function placeRoom() { const m = document.querySelector("#view .sitesmain"); if (!m) return; let sp = m.querySelector(":scope > .keeproom");
  if (!sp) { sp = document.createElement("div"); sp.className = "keeproom"; sp.setAttribute("aria-hidden", "true"); m.appendChild(sp); } sp.style.height = listRoom + "px"; }
// Separate stops a few steps apart (a square and the clock on it) say so, so neither looks missing.
function nextDoor(s, city) { if (!city || s.far || !KEngine.fin(s.lat)) return ""; const n = (city.sites || []).filter(x => x !== s && !x.quick && KEngine.fin(x.lat) && hav(x, s) <= 0.15).slice(0, 3); return n.length ? `<p class="travelnote">Right next to: ${n.map(x => esc(x.name)).join(", ")} (${n.length > 1 ? "their own stops" : "its own stop"})</p>` : ""; }
const elsewhereNote = plan => { const ex = (plan && plan.elsewhere) || []; if (!ex.length) return ""; const by = (f, w) => ex.filter(f).map(x => `<b>${esc(x.s.name)}</b>`).join(", ") + (w || ""); const e = ex.filter(x => x.earlier), l = ex.filter(x => x.later), on = xs => [...new Set(xs.map(x => fmtDow(x.on.date) + " " + fmtDate(x.on.date)))].join(" and ");
  return `<div class="banner"><span>${e.length ? `Already on your plan for ${esc(on(e))}, so not repeated today: ${by(x => x.earlier)}. ` : ""}${l.length ? `No room today, so you'll see ${by(x => x.later)} on ${esc(on(l))}.` : ""}</span></div>`; };
// The meter counts only what the traveler chose (picks, the meals that come with them, getting around) plus
// fixed parts of the day (getting in from the airport, ship or station). Bonus stops the guide adds to spare
// time are optional extras that make way for any pick, so they are listed but never counted as used time.
function meterCalc(plan, d) {
  if (!plan || plan.error) return null;
  let base = plan;
  if ((plan.bonus || []).length) {
    const keep = d.fillTime, clear = () => { bonusMemo.delete(d); mealMemo.delete(d); keptMemo.delete(d); eveMemo.delete(d); };
    try { d.fillTime = false; clear(); base = trying(() => buildPlan(d)) || plan; if (base.error) base = plan; } finally { d.fillTime = keep; clear(); }
  }
  const its = base.items, fx = its.filter(x => x.type === "fixed" && base.w.head.some(h => h.name === x.place.name)).pop();
  const settle = fx ? fx.time + (fx.place.minutes || 0) - base.start : 0;
  const visits = its.filter(x => x.type === "stop").reduce((a, x) => a + (x.place.minutes || 0), 0);
  const meals = its.filter(x => x.type === "meal").map(x => ({ label: x.meal.quick ? "Quick " + x.meal.label.toLowerCase() : x.meal.label, len: x.meal.len }));
  const eat = meals.reduce((a, x) => a + x.len, 0);
  // Departure and embarkation days end with a fixed part too: collecting bags and getting to the airport or ship.
  let leave = 0; const t0 = base.w.tail[0];
  if (t0 && t0.fixed) { const k = its.findIndex(x => (x.type === "fixed" || x.type === "end") && x.place && x.place.name === t0.name); if (k > 0 && its[k - 1].type === "travel") leave = base.end - its[k - 1].time - (its[k].free || 0); }
  const moving = Math.max(0, base.end - base.start - settle - leave - visits - eat);
  const extra = base.dropped.reduce((t, x) => t + (x.minutes || 0) + 10, 0);
  const avail = Math.max(1, base.endBy - base.start), used = Math.max(0, base.end - base.start) + extra;
  const bonus = (plan.bonus || []).length, bonusMin = (plan.bonus || []).reduce((a, x) => a + (x.minutes || 0), 0);
  return { avail, used, visits, meals, eat, moving, settle, leave, extra, bonus, bonusMin, dropped: base.dropped, over: base.over, late: base.end - base.endBy, start: base.start, endBy: base.endBy };
}
function timeMeter(plan, d) {
  const m = meterCalc(plan, d); if (!m) return "";
  const { avail, used } = m, pct = Math.min(100, Math.round(used / avail * 100));
  const full = m.dropped.length || m.over, near = !full && used > avail - 45;
  const parts = [m.visits ? `Visits ${dur(m.visits)}` : "", ...m.meals.map(x => `${x.label} ${dur(x.len)}`), m.moving ? `Walking and rides ${dur(m.moving)}` : "", m.settle ? `${d.mode === "ship" ? "Ship" : d.mode === "train" ? "Station" : d.mode === "car" ? "Drive" : "Airport"} to hotel and check-in ${dur(m.settle)}` : "", m.leave ? `Bags and transfer to the ${d.type === "embark" ? "ship" : (MODES[d.mode] || {}).word || "station"} ${dur(m.leave)}` : "", m.extra ? `Picks that don't fit ${dur(m.extra)}` : ""].filter(Boolean);
  const msg = full ? `Your sights don't all fit today's time. ${m.dropped.length ? `<b>${m.dropped.map(x => esc(x.name)).join(", ")}</b> won't fit.` : `It runs ${dur(m.late)} late.`} <button type="button" class="btn small" data-act="fitfix">Make it fit</button>`
    : near ? (avail - used >= 5 ? `Almost full: about ${dur(avail - used)} left.` : `Full, and everything you picked fits.`)
    : !m.visits && !m.dropped.length ? `Nothing picked yet: ${dur(Math.max(0, avail - used))} free.${m.settle || m.leave ? " Only your fixed travel is counted." : ""}`
    : "";
  const extras = m.bonus ? `<p class="mparts mextra">Plus ${m.bonus} optional stop${m.bonus > 1 ? "s" : ""} (${dur(m.bonusMin)}) for your free time, not counted here.</p>` : "";
  return `<div class="meter ${full ? "full" : near ? "near" : ""}" role="status" aria-live="polite">
    ${parts.length ? `<p class="mparts">${parts.map(esc).join(" · ")}</p>` : ""}${msg ? `<p>${msg}</p>` : ""}${extras}</div>`;
}
// A day's guide with each sight's weight (checks: a port's top day trip must be weighed against the city's sights).
if (typeof window !== "undefined") window.__kairouteWeights = i => { const c = cityFor(trip.days[i]); if (!c) return null; const w = x => ({ id: x.id, name: x.name, must: !!x.mustSee, unesco: !!x.unesco, fame: +fameW(x).toFixed(2), min: x.minutes }); return { sites: c.sites.filter(x => !x.quick).map(w), far: (c.farther || []).map(w) }; };
// Checks: give a guide's sights the source weights the live site would (fame, UNESCO) and plan the day afresh.
if (typeof window !== "undefined") window.__kairouteSiteSet = (i, patches, reseed) => { const d = trip.days[i], c = cityFor(d); if (!c) return null; for (const [id, p] of Object.entries(patches)) { const x = allSites(c).find(y => y.id === id) || allSites(c).find(y => y.name.toLowerCase().startsWith(id.toLowerCase())); if (x) Object.assign(x, p); } if (reseed === "late") leadLate(c); else if (reseed) { trip.days.forEach(o => { if (cityFor(o) === c) { delete o.selected; delete o.mine; delete o.anchor; } }); seedPicks(d, c); } render(); return (d.selected || []).slice(); };
// What Choose sights offers for a day, by section (live checks: a day trip like Sorrento or Amalfi must always be offered).
if (typeof window !== "undefined") window.__kairoutePicker = i => { const d = trip.days[i], city = cityFor(d); if (!city) return { error: "no guide" }; if (!d.selected) seedPicks(d, city);
  const elsewhere = plannedElsewhere(d), away = x => elsewhere[x.id] && !d.selected.includes(x.id), nm = l => l.map(x => x.name);
  return { city: city.city, picked: nm(allSites(city).filter(x => d.selected.includes(x.id))), main: nm(city.sites.filter(x => !x.quick)), far: nm(city.farther || []), quick: nm(city.sites.filter(x => x.quick)), elsewhere: nm(allSites(city).filter(away)).map(n => n + " (day " + ((trip.days.indexOf(elsewhere[allSites(city).find(x => x.name === n).id]) + 1) || "?") + ")") }; };
const d0 = plan => `${fmt(plan.start)} to ${fmt(plan.endBy)}`;
// Which day a sight is already planned on, as the list shows it: "Day 3 · Fri Jul 2 · Corinth day".
// The day a sight is planned on, by its date (the section's own line says what picking it does; outside review, Nov 20).
function schedWhen(o) { const d = day(); return `${fmtDow(o.date)} ${fmtDate(o.date)}${d && dayName(o) !== dayName(d) ? " · " + dayName(o) : ""}`; }
// ---------- The sights list's steady order (Richard, Nov 17) ----------
const SORT_HOLD_MS = 2500; // longest the sights list waits for the fits check before it shows (then updates cards in place)
let pickFrozen = null; // the list as set when the page opened: section and place of every sight
if (typeof window !== "undefined") window.__kairouteSorted = () => pickFrozen && { key: pickFrozen.key, t0: pickFrozen.t0, settled: pickFrozen.settled }; // checks: when the list was last sorted
const frozenKey = (d, city) => trip.days.indexOf(d) + "|" + keyOf(city.city) + "|" + siteFilter + "|" + prefsSig();
// Where the day starts (hotel, port, station), for "nearest first".
// Sightseeing starts after the last of the day's opening steps (the hotel after an airport arrival).
function startOf(d, city) {
  const w = dayWindowSafe(d, city); if (!w || w.error || !w.head || !w.head.length) return null;
  const last = w.head[w.head.length - 1], L = lodgingFor(d, city), ok = x => x && KEngine.fin(x.lat) && KEngine.fin(x.lng);
  if (!ok(last)) return null;
  const label = ok(L) && hav(L, last) < 0.05 ? "your hotel" : /port|embark/.test(d.type) || last.leaveWhenReady ? "the ship" : showName(w.head[0]) || "your start";
  return { lat: +last.lat, lng: +last.lng, name: label };
}
// A sight that stands inside a bigger one of the same guide: inside its map area, or named as one of its parts
// (the Parthenon in the Acropolis, the Sistine Chapel in the Vatican Museums). It is shown in the bigger one's card as
// "Included", never as a pick of its own. Nested ones go to the outermost. Same answer every time for the same data.
// What Wikidata says each sight is part of (P361) or stands in (P276), kept on the device so the list is the same
// offline. Asked once per sight through the helper's /facts.
const PART_STORE = "kairoute.partof2";
let partMem = (() => { try { return JSON.parse(localStorage.getItem(PART_STORE) || "{}") || {}; } catch (e) { return {}; } })(), partV = 0;
const partAsked = {};
async function partScan(city) {
  const k = keyOf(city.city); if (!freeAI || (partAsked[k] && Date.now() - partAsked[k] < 600000)) return; partAsked[k] = Date.now();
  const need = [...new Set(allSites(city).map(x => x.wd).filter(w => w && !(w in partMem)))].slice(0, 120);
  for (let i = 0; i < need.length; i += 20) {
    const ids = need.slice(i, i + 20); let got = null;
    try { const r = await fetch(`${freeAI.url}/facts`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ids }) }); if (r.ok) got = (await r.json()).facts || {}; } catch (e) {}
    if (!got) return;
    for (const id of ids) { const f = got[id]; if (f && Array.isArray(f.partOf)) partMem[id] = { p: f.partOf, at: f.at || [] }; } // an older helper's answer (no partOf) is asked again later
  }
  if (need.some(id => id in partMem)) { try { localStorage.setItem(PART_STORE, JSON.stringify(partMem)); } catch (e) {} partV++; }
}
if (typeof window !== "undefined") window.__kairoutePartSet = m => { Object.assign(partMem, m); partV++; }; // checks: Wikidata's answers
const nestMemo = new WeakMap();
function nestMap(city) {
  const all = allSites(city), sig = all.length + "|" + (city.areaV || 0) + "|" + partV + "|" + all.map(x => x.id).join(",");
  const m = nestMemo.get(city); if (m && m.sig === sig) return m;
  // The same name both ways, never "Acropolis" for the Acropolis Museum; the city's own name tells nothing apart
  // ("Royal Palace" is the Royal Palace of Naples).
  const cw = new Set(keyOf(city.city || "").split(" ").filter(w => w.length > 2)), nc = t => keyOf(String(t || "")).split(" ").filter(w => !cw.has(w)).join(" ") || keyOf(String(t || ""));
  const same = (n, M) => n && ((nameMatch(nc(n), nc(M.name)) && nameMatch(nc(M.name), nc(n))) || (M.local && nameMatch(n, M.local) && nameMatch(M.local, n)));
  // Named as one of its parts, or one half of a name that joins places ("Colosseum and Roman Forum" holds the Roman Forum).
  const halves = A => { const n = String(showName(A) || "").replace(/\s*\(.*?\)\s*/g, " "); return /\s(and|&)\s/i.test(n) ? n.split(/\s+(?:and|&)\s+(?:the\s+)?/i).map(x => x.trim()).filter(x => x.length > 3) : []; };
  const partOf = (M, A) => ((A.parts || []).length > 1 && A.parts.some(p => [p.name, p.en].some(n => same(n, M)))) || (halves(A).some(h => same(h, M)) && !halves(M).length && hav(A, M) < 1.5);
  const big = (A, M) => (A.minutes || 0) > (M.minutes || 0) || ((A.minutes || 0) === (M.minutes || 0) && String(A.id) < String(M.id));
  const par = new Map();
  for (const M of all) {
    if (!KEngine.fin(M.lat)) continue;
    // Inside means inside its grounds (Richard, Nov 17: Mars Hill is its own site, just below the Acropolis, free and
    // outside the fence). Wikidata's "located in" (P276) counts; its looser "part of" (P361) only for a sight standing
    // right at the main one (a clock in its cathedral's tower), never one a short walk away.
    const pm = w => { const v = partMem[w]; return Array.isArray(v) ? { p: v, at: [] } : v || { p: [], at: [] }; };
    const wdIn = (M, A) => !!(M.wd && A.wd && M.wd !== A.wd && ((pm(M.wd).at.includes(A.wd) && hav(M, A) < 1.5) || (pm(M.wd).p.includes(A.wd) && hav(M, A) < 0.15)));
    // Two visits the guide judged apart (own building, own ticket: R-46) are never one card, whatever the map says.
    const inside = (M, A) => !(typeof judgedApart === "function" && judgedApart(M, A)) && (partOf(M, A) || wdIn(M, A) || (typeof inArea === "function" && inArea(M, A) && !DISTRICT.test((A.category || "") + " " + A.name)));
    // A sight of a town out of the city (from the places files) sits inside that town's own card.
    if (M.town) { const T = all.find(A => A.id === M.town); if (T) { par.set(M.id, T); continue; } }
    const hosts = all.filter(A => A !== M && A.id !== M.id && !A.quick && inside(M, A) && !(inside(A, M) && !big(A, M)));
    if (hosts.length) par.set(M.id, hosts.sort((x, y) => (y.minutes || 0) - (x.minutes || 0) || String(x.id).localeCompare(String(y.id)))[0]);
  }
  const top = x => { let t = x, k = 0; while (par.has(t.id) && k++ < 5) t = par.get(t.id); return t; };
  const out = { sig, par: new Map(), kids: new Map() };
  for (const [id, A] of par) { const T = top(A); if (T.id === id) continue; out.par.set(id, T); const M = all.find(x => x.id === id); if (!out.kids.has(T.id)) out.kids.set(T.id, []); out.kids.get(T.id).push(M); }
  nestMemo.set(city, out); return out;
}
// A whole quarter (old town, historic centre) holds many sights people pick one by one: on the Day plan they fold
// into its walk when both are planned (area-visit.js); in the list they stay their own cards.
const DISTRICT = /old town|historic (centre|center|district)|quarter|district|neighbo|\bbarrio|\blanes\b|city centre|downtown|centro storico|altstadt/i;
// The list uses the nesting as it was when the page opened (pickFrozen.nest), so it never changes under the traveler.
// It holds for the whole visit even when late data (a fuller guide, a town's own sights) hands the page a new copy
// of the city: a sight already in the list keeps its place, inside or apart; only a sight new to the page takes the
// nesting from the new data (Nov 27 live check, Athens: ticking a day trip folded Delphi's own sights into its card
// and two cards vanished from mid-screen, because the frozen nesting was dropped for the new city copy).
const nestNow = city => {
  if (!pickFrozen || !pickFrozen.nest || !pickFrozen.city || keyOf(pickFrozen.city.city) !== keyOf(city.city)) return nestMap(city);
  // Never by the city object alone: late data (a town's own sights) is added to the SAME city copy, and those new
  // sights must take their nesting too (Nov 28 live check: Delphi's own sights showed as cards of their own, then folded).
  const F = pickFrozen.nest, L = nestMap(city); if (L === F) return F; if (pickFrozen.mixOf === L) return pickFrozen.mix;
  const ids = pickFrozen.nestIds, mix = { sig: F.sig, par: new Map(F.par), kids: new Map([...F.kids].map(([k, v]) => [k, v.slice()])) };
  for (const [id, T] of L.par) if (!ids.has(id) && !mix.par.has(id)) { mix.par.set(id, T); if (!mix.kids.has(T.id)) mix.kids.set(T.id, []); mix.kids.get(T.id).push((L.kids.get(T.id) || []).find(k => k.id === id) || { id }); }
  pickFrozen.mixOf = L; pickFrozen.mix = mix; return mix;
};
const parentOf = (x, city) => city ? nestNow(city).par.get(x.id) || null : null;
const kidsOf = (x, city) => city ? nestNow(city).kids.get(x.id) || [] : [];
if (typeof window !== "undefined") window.__kairouteWhereSight = id => { const d = day(), c = cityFor(d); if (!c) return "no city"; const x = allSites(c).find(s => s.id === id), par = x ? parentOf(x, c) : null; return `${x ? "in the guide" : "not in the guide"}; picked today ${(d.selected || []).includes(id)}; on days ${trip.days.map((o, i) => (o.selected || []).includes(id) ? i + 1 : 0).filter(Boolean).join(",") || "none"}; inside ${par ? par.id + " (picked " + (d.selected || []).includes(par.id) + ")" : "nothing"}`; }; // R-28 check: where a sight went
if (typeof window !== "undefined") window.__kairoutePickerNest = i => { const c = cityFor(trip.days[i]); if (!c) return null; const m = nestMap(c); const all = allSites(c); return { withWd: all.filter(x => x.wd).length, n: all.length, partKnown: all.filter(x => x.wd && x.wd in partMem).length, nest: [...m.kids].map(([id, ks]) => ({ parent: (all.find(x => x.id === id) || {}).name, kids: ks.map(k => k.name) })) }; };
function renderSites(d) {
  const city = cityFor(d);
  if (!city) return `${dayHeading(d)}${busyBlock()}${errBlock(d)}${needsCity(d)}`;
  refillIfNeeded(d, city); if (!d.selected) seedPicks(d, city); fameFor(d, city);
  const plan = buildPlan(d); queueExtras(plan);
  const f = siteFilter;
  // Nothing is hidden (Richard, Nov 14: "my selections don't even offer Sorrento or Amalfi": they were planned on
  // another day and sat in a closed fold). A sight planned on another day stays in its own list, tagged with that day.
  const main = city.sites.filter(s => !s.quick && (f === "all" || (f === "must" ? s.mustSee : sightKind(s, city) === f)));
  const quick = city.sites.filter(s => s.quick);
  const far = (city.farther || []).slice();
  // A steady list (Richard, Nov 17: "still a lot of movement ... this will confuse the heck out of the user"). The
  // order and sections are set once when the page opens (or on "Sort again"), the same way every time for the same
  // trip: your picks (folded), must-sees, the other sights, what can't fit today at all (dimmed), More nearby
  // (outside your interests), sights planned on other days. In every section, nearest the day's start first, ties
  // by name. A tick, an untick or a change in what fits updates the card where it is; nothing moves until the
  // traveler sorts again or comes back to the page. A sight that arrives later (a fuller guide) joins the end of its
  // section. Sights inside a bigger one (the Parthenon in the Acropolis) are shown in it as "Included", never apart.
  const anc = siteAnchor(d, city), on = x => d.selected.includes(x.id) || kidsOf(x, city).some(k => d.selected.includes(k.id));
  const elsew = plannedElsewhere(d), sch = x => !!elsew[x.id] && !d.selected.includes(x.id);
  const my = myTags(), fsMap = new Map(), fsOf = x => { if (!fsMap.has(x.id)) fsMap.set(x.id, plan && !plan.error ? siteFits(d, x, plan) : null); return fsMap.get(x.id); };
  const pass = x => f === "all" || (f === "must" ? x.mustSee : sightKind(x, city) === f);
  const laterIds = new Set(cityBooked(city) ? laterList(city).map(x => x.id) : []); // shown once, in "If you come back"
  const nearbyOnly = x => x.quick || (my.size > 0 && !famousTrue(x, city) && !siteInts(x).some(k => my.has(k)));
  partScan(city);
  if (!pickFrozen || pickFrozen.key !== frozenKey(d, city)) pickFrozen = { key: frozenKey(d, city), sec: new Map(), ord: new Map(), n: 0, city, nest: nestMap(city), nestIds: new Set(allSites(city).map(x => x.id)), fresh: true, secs: new Map(), settled: false, t0: Date.now() };
  const kept = pickFrozen.fresh ? null : pickFrozen.sec; pickFrozen.fresh = false; // a sight already in the list stays in its place (one that stops fitting this visit too)
  const all = allSites(city).filter(x => (!laterIds.has(x.id) || (kept && kept.has(x.id))) && !parentOf(x, city) && (pass(x) || on(x)));
  const st = startOf(d, city), dist = x => st && KEngine.fin(x.lat) && KEngine.fin(x.lng) ? hav(st, x) : 1e9;
  const full = (() => { if (!plan || plan.error) return false; const m = meterCalc(plan, d); return !!(m && (m.over || m.dropped.length)); })();
  // The list sorts itself into sections (Richard, Nov 19: "Your picks, still fit, also see (further locations), already
  // picked, and don't fit ... it automatically organizes it"), each from the one full-day "fits" check (siteFits): a
  // sight moves to its section as soon as the check says, and after every tick. Inside a section the order is steady:
  // nearest the day's start first, set when the page opened.
  const farIds = new Set((city.farther || []).map(x => String(x.id)));
  const noFit = x => { if (!plan || plan.error) return false; if (full || fitNever(plan, d, x)) { fsMap.set(x.id, false); return true; } return fsOf(x) === false; };
  const secOf = x => on(x) ? "picks" : sch(x) ? "sched" : noFit(x) ? "wont" : farIds.has(String(x.id)) ? "far" : nearbyOnly(x) ? "more" : x.mustSee ? "must" : "main";
  // Sights planned on other days go by day, in date order (then nearest first), fixed like the rest.
  const place = x => { pickFrozen.sec.set(x.id, 1); pickFrozen.ord.set(x.id, pickFrozen.n++); };
  for (const x of all.slice().sort((x, y) => dist(x) - dist(y) || String(showName(x)).localeCompare(String(showName(y))) || String(x.id).localeCompare(String(y.id)))) if (!pickFrozen.sec.has(x.id)) place(x); // a sight that arrives later joins the end of its section
  // ONE STEADY LIST (Richard, Nov 23: "The select site page is unusable. It's jumping around"). The sections are
  // decided ONCE per visit to the page: when it opens (or on "Sort again"), after the fits check has answered for every
  // sight, and never again while the traveler is on it. Before, a sight moved to its section "as soon as the check says,
  // and after every tick": a ticked sight jumped up into the open "Your sights" list, sights that stopped fitting
  // dropped to "Doesn't fit today", and the page was scrolled to make up for it, seconds after the tap. Now a tick, an
  // untick or a change in what fits only changes that card where it is (its tick, its badge, dimmed when it no longer
  // fits); the next visit or "Sort again" sorts it. While the first check runs (about a second, never more than
  // SORT_HOLD_MS) the sections are drawn but not shown, so nothing is seen moving into place.
  const secLive = new Map(all.map(x => [x.id, secOf(x)]));
  if (!pickFrozen.settled) {
    const waiting = plan && !plan.error && all.some(x => ["main", "must", "more", "far"].includes(secLive.get(x.id)) && fsMap.get(x.id) === undefined);
    if (!waiting || Date.now() - pickFrozen.t0 >= SORT_HOLD_MS) { pickFrozen.settled = true; secLive.forEach((k, id) => pickFrozen.secs.set(id, k)); }
    else if (!pickFrozen.timer) { const pf = pickFrozen; pf.timer = setTimeout(() => { if (pickFrozen === pf && !pf.settled && view === "sites") { redrawStill(true); } }, SORT_HOLD_MS + 20); }
  }
  // A sight that arrives later (a fuller guide) takes its section when it first shows, then keeps it like the rest.
  const secNow = new Map(all.map(x => { let k = pickFrozen.settled ? pickFrozen.secs.get(x.id) : secLive.get(x.id); if (pickFrozen.settled && !k) { k = secLive.get(x.id); pickFrozen.secs.set(x.id, k); } return [x.id, k]; }));
  const holding = !pickFrozen.settled;
  // "Already picked on other days" goes by that day as it was when the list was sorted: ticking one moves it to today,
  // and it must stay where it is on screen (Nov 24: it jumped within its section, under a check that only watched the
  // ticked card, which the app keeps under the finger).
  const dayAt = x => { if (!pickFrozen.days) pickFrozen.days = new Map(); if (pickFrozen.settled && !pickFrozen.days.has(x.id)) pickFrozen.days.set(x.id, trip.days.indexOf(elsew[x.id])); return pickFrozen.days.has(x.id) ? pickFrozen.days.get(x.id) : trip.days.indexOf(elsew[x.id]); };
  const inSec = k => all.filter(x => secNow.get(x.id) === k).sort((x, y) => (k === "sched" ? dayAt(x) - dayAt(y) : 0) || pickFrozen.ord.get(x.id) - pickFrozen.ord.get(y.id));
  const picked = inSec("picks"), mustL = inSec("must"), fitL = inSec("main"), wontL = inSec("wont"), moreL = inSec("more"), farL = inSec("far");
  const schedL = inSec("sched");
  const refs = [], near = { refs, anc, fs: fsMap, my, st }; sitesCtx = { d, plan, near, secs: secNow };
  // Time left and the day's length come from dayFacts, the same figures the Day plan shows.
  const F = dayFacts(d, plan), tl = F ? { left: F.left } : null, availM = F ? Math.max(1, F.len) : 0;
  const leftTxt = "";
  // Counted as the list shows them: a sight inside a bigger one (a town's own sights) counts with it.
  const nPicked = new Set(d.selected.map(id => { const x = allSites(city).find(s => s.id === id), t = x && parentOf(x, city); return String(t ? t.id : id); })).size;
  const pickCount = `<b class="count">${nPicked} sight${nPicked === 1 ? "" : "s"} chosen${plan && !plan.error && planAdded(plan, d) ? ` · ${planAdded(plan, d)} added by your guide` : plan && !plan.error && (plan.bonus || []).length ? ` · ${plan.bonus.length} optional on your plan` : ""}</b>`;
  const pickbar = !tl ? `<div class="pickbar" role="status" aria-live="polite"><div class="pbrow">${pickCount}</div></div>` : `<div class="pickbar" role="status" aria-live="polite"><div class="pbrow">${pickCount}<span class="pbleft">${F.left >= 5 ? dur(F.left) + " left of " + dur(F.len) : "Your day is full"}</span></div><div class="mbar"><i style="width:${Math.min(100, Math.max(0, Math.round((availM - tl.left) / availM * 100)))}%"></i></div></div>`;
  const n = d.selected.length;
  const avail = plan && !plan.error ? dur(plan.endBy - plan.start) : "";
  const nDays = trip.days.filter(o => cityFor(o) === city).length;
  setTimeout(() => { const h = document.querySelector("header.top"); document.documentElement.style.setProperty("--toph", (h && getComputedStyle(h).position === "sticky" ? h.offsetHeight : 0) + "px"); }); // the time-left bar pins under the header
  // R-28: what a tap in "Let your guide plan it" says ("These are already the fresh picks...", "... moved here") comes in
  // under its buttons, never above the button tapped (Nov 28 press check: 93 px under the finger on a phone).
  return `${pageHead(d, plan, [], mainBtnHTML("toplan", "‹ Back to my day plan", "‹ Day plan"), "Choose sights")}<div class="sitesgrid"><div class="sitesside pane" data-pane="side">
  <div class="filters seg" role="group" aria-label="Filter">
    ${[["all", "All"], ["must", "Must-sees"], ["touristy", "Famous"], ["local", "Local favorites"]].map(([k, l]) => `<button type="button" data-filter="${k}" aria-pressed="${f === k}">${l}</button>`).join("")}
  </div>
  ${timeMeter(plan, d)}${plan && !plan.error ? laterEndBanner(d, plan) + elsewhereNote(plan) : ""}
  <div class="card suggest"><div><h3>Let your guide plan it</h3><p class="lede small">${nDays > 1 ? `All ${nDays} days` : "Today"} in ${esc(city.city)}, fitted to your hours and interests.</p>${picksDaysHint(city)}</div>
    <div class="actions"><button class="btn small" data-act="suggesttour">Suggest my tour</button><button class="btn ghost small" data-act="freshpicks" title="Fresh sights for this day only">Just this day</button></div>${suggestNow(d) ? `<p class="banner" id="suggestNote" role="status">${esc(suggestNow(d))}</p>` : ""}${movedNote ? `<p class="banner ok" id="movedNote" role="status">${esc(movedNote)}</p>` : ""}</div>
  ${city.ai ? `<p class="ai-note">This guide was written by an earlier AI guide. Every place is on the map, but its descriptions are not confirmed, and the hours, tickets and prices it gave are left out because no source backs them. Check before you go.</p>` : city.builtin ? `<p class="ai-note">Kairoute guide. Hours and prices are typical: check before you go.</p>` : ""}${city.sites.some(x => x.srcOnly) ? `<p class="ai-note">More sights come from checked sources (Wikidata, Wikipedia, heritage registers); their short descriptions are from Wikivoyage (CC BY-SA). Each one's full story is written when you add it to a day.</p>` : ""}
  </div><div class="sitesmain pane" data-pane="sites">
  ${bumpedNote(d)}${pickbar}
  ${picked.length ? `<div class="picksfold open"><p class="listlbl secttl">Your sights (${picked.filter(on).length})</p>
  <div class="sitelist anchorlist">${picked.map(s => siteCard(s, d, plan, near)).join("")}</div></div>` : ""}
  ${holding ? `<p class="lede small sortwait" role="status">Checking which sights fit your day…</p><div class="sorthold" aria-hidden="true">` : ""}
  ${plan && plan.error ? `<p class="listlbl secttl">Sights (${mustL.length + fitL.length})</p><p class="lede small">Today isn't planned yet, so I can't say what fits: ${esc(plan.error.replace(/^We couldn't/, "I couldn't").split(/(?<=\.)\s/)[0])} Your picks are kept for when it is.</p>` : `<p class="listlbl secttl">Still fits today (${mustL.length + fitL.length})${picked.length ? "" : leftTxt}</p>`}
  ${plan && plan.error ? "" : mustL.length || fitL.length ? `<p class="lede small fitsay">${st ? `Nearest ${esc(st.name)} first. ` : ""}Each one fits as your day stands; the time is how much later you'd finish.</p>` : `<p class="lede small fitsay">${farL.length ? `No other ${moreL.length ? "main " : ""}sight in town fits as your day stands, but ${farL.length === 1 ? "the trip out of town below does" : `the ${farL.length} trips out of town below do`}.${moreSay(moreL)}` : noneLeft(F, wontL, moreL, schedL, city)}</p>`}
  ${mustL.length ? `<div class="sitelist mustlist">${mustL.map(s => siteCard(s, d, plan, near)).join("")}</div>` : ""}
  ${fitL.length ? `<div class="sitelist fitlist">${fitL.map(s => siteCard(s, d, plan, near)).join("")}</div>` : ""}
  ${moreL.length ? `<details class="more nearby"><summary>More nearby (${moreL.length})</summary><p class="lede small" style="margin:8px 0">${my.size ? "Sights outside your interests, and" : "Quick stops:"} small stops your route adds when it passes them. Tick one to plan it.</p>
  <div class="sitelist">${moreL.map(s => siteCard(s, d, plan, near)).join("")}</div></details>` : ""}
  ${farL.length ? `<p class="listlbl secttl">Also see, farther out (${farL.length})</p><p class="lede small">Trips out of town that fit in today's time left.</p><div class="sitelist farlist">${farL.map(s => siteCard(s, d, plan, near)).join("")}</div>` : ""}
  ${schedL.length ? `<p class="listlbl secttl">Already picked on other days (${schedL.length})</p>
  <p class="lede small">Picking one moves it to today and off its other day, unless its card says it stays.</p><div class="sitelist sched">${schedL.map(s => siteCard(s, d, plan, near)).join("")}</div>` : ""}
  ${wontL.length ? `<p class="listlbl secttl">Doesn't fit today (${wontL.length})</p><p class="lede small">Tap one to see why, and what would make it fit.</p><div class="sitelist wontlist">${wontL.map(s => siteCard(s, d, plan, near)).join("")}</div>` : ""}
  ${holding ? `</div>` : ""}
  ${errBlock()}
  ${addPlaceCard(d)}
  ${laterBlock(city, d, plan, near, new Set(all.map(x => x.id)))}
  </div></div>`;
}

// Choose sights with nothing left that fits: says only what is true of the lists below it (Nov 22 first-timer check: it
// said every sight needed more time than the 2 h 16 min left, beside one needing 35 min, and pointed to a "Doesn't fit
// today" list that wasn't there).
function noneLeft(F, wontL, moreL, schedL, city) {
  const why = wontL.length ? ` See "Doesn't fit today" for what would make room.` : "";
  if (!wontL.length && !moreL.length && !schedL.length) return `Every sight in your guide for ${esc(city.city)} is on today's plan.`;
  return (F && F.left >= 30 ? `No other ${moreL.length ? "main " : ""}sight fits as your day stands.${moreSay(moreL)}` : `Your day is full.`) + why; // the time left is in the bar above; said here too, the line changed length with every tick (R-28)
}
// "No other sight fits" is said of the main list only while More nearby holds sights of its own: one of those may fit
// (R-21, Dec 13: "No other sight in town fits as your day stands" above a museum under More nearby that fit, opening at 4 pm).
// The same words whatever fits there, so the line keeps its length from tick to tick (R-28).
const moreSay = moreL => moreL.length ? " The stops under More nearby may still fit." : "";
function mapSVG(plan) {
  const ll = plan.items.filter(it => it.place).map(it => it.place);
  const minLa = Math.min(...ll.map(p => p.lat)), maxLa = Math.max(...ll.map(p => p.lat));
  const minLo = Math.min(...ll.map(p => p.lng)), maxLo = Math.max(...ll.map(p => p.lng));
  const k = Math.cos((minLa + maxLa) / 2 * Math.PI / 180);
  const w = (maxLo - minLo) * k || 0.01, h = (maxLa - minLa) || 0.01;
  const W = 640, H = 400, pad = 40;
  const sc = Math.min((W - pad * 2) / w, (H - pad * 2) / h);
  const ox = (W - w * sc) / 2, oy = (H - h * sc) / 2;
  const X = p => ox + (p.lng - minLo) * k * sc, Y = p => oy + (maxLa - p.lat) * sc;
  let legs = "", marks = "", n = 0, lastPlace = null, pendingLeg = null;
  plan.items.forEach(it => {
    if (it.type === "travel") { pendingLeg = it; return; }
    if (!it.place) return;
    if (lastPlace && pendingLeg) {
      const k = legKind(pendingLeg.leg), dash = LEG_KINDS[k].dash;
      legs += `<line class="leg-${k}" x1="${X(lastPlace).toFixed(1)}" y1="${Y(lastPlace).toFixed(1)}" x2="${X(it.place).toFixed(1)}" y2="${Y(it.place).toFixed(1)}" stroke="var(--t-${k})" stroke-width="${k === "walk" ? 5 : 4}" stroke-linecap="${k === "ferry" ? "round" : "butt"}"${dash ? ` stroke-dasharray="${dash.join(" ")}"` : ""}/>`;
    }
    lastPlace = it.place; pendingLeg = null;
  });
  const drawn = new Set();
  plan.items.forEach(it => {
    const p = it.place; if (!p) return;
    const x = +X(p).toFixed(1), y = +Y(p).toFixed(1);
    const key = x + "," + y;
    if (it.type === "start" || it.type === "end" || it.type === "fixed") {
      if (drawn.has(key)) return; drawn.add(key);
      const lab = it.type === "fixed" ? "H" : it.type === "start" ? "S" : "E";
      marks += `<rect x="${x - 11}" y="${y - 11}" width="22" height="22" rx="5" fill="${it.type === "fixed" ? "var(--must)" : "var(--ink)"}"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12" font-weight="800" fill="var(--paper)">${lab}</text>`;
    } else if (it.type === "meal") marks += `<circle cx="${x}" cy="${y}" r="11" fill="var(--card)" stroke="var(--meal)" stroke-width="4"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--meal)">${it.meal.label[0]}</text>`;
    else if (it.type === "stop" && (p.bonus || it.bonus)) marks += `<circle cx="${x}" cy="${y}" r="12" fill="var(--card)" stroke="var(--route)" stroke-width="3" stroke-dasharray="4 3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="15" font-weight="800" fill="var(--route)">+</text>`;
    else if (it.type === "stop" && p.along) marks += `<circle cx="${x}" cy="${y}" r="6" fill="var(--route)" stroke="var(--card)" stroke-width="2"/>`;
    else if (it.type === "stop") { n++; marks += `<circle cx="${x}" cy="${y}" r="13" fill="var(--card)" stroke="var(--route)" stroke-width="4"/><text x="${x}" y="${y + 4.5}" text-anchor="middle" font-size="12.5" font-weight="800" fill="var(--ink)">${n}</text>`; }
  });
  const kmPx = sc / 111.32, uKm = useMiles() ? 1 / KM_MI : 1; const km = [0.25, 0.5, 1, 2, 5, 10, 20, 50, 100].find(v => v * uKm * kmPx > 70) || 100;
  const bar = km * uKm * kmPx;
  let grid = "";
  for (let gx = 0; gx <= W; gx += 40) grid += `<line x1="${gx}" y1="0" x2="${gx}" y2="${H}" stroke="var(--line)" stroke-width="1" opacity=".5"/>`;
  for (let gy = 0; gy <= H; gy += 40) grid += `<line x1="0" y1="${gy}" x2="${W}" y2="${gy}" stroke="var(--line)" stroke-width="1" opacity=".5"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Route diagram for the day" font-family="Atkinson Hyperlegible, system-ui, sans-serif">
    <rect width="${W}" height="${H}" fill="var(--card)"/>${grid}${legs}${marks}
    <g transform="translate(${(W - 24 - bar).toFixed(1)} ${H - 22})"><line x1="0" y1="0" x2="${bar.toFixed(1)}" y2="0" stroke="var(--ink)" stroke-width="3"/><text x="${(bar / 2).toFixed(1)}" y="-7" text-anchor="middle" font-size="11" fill="var(--muted)">${km} ${useMiles() ? "mi" : "km"}</text></g>
    <g transform="translate(22 ${H - 40})"><text x="0" y="0" font-size="12" font-weight="800" fill="var(--muted)" text-anchor="middle">N</text><path d="M0 4 L5 18 L0 14 L-5 18 Z" fill="var(--muted)"/></g>
  </svg>`;
}
// Only places with a position go in the link: a day that ends anywhere ("Day done", no place) has an end with none, and
// reading its position broke the whole Day plan screen (Nov 27, gate part 11: a land day not ending at the hotel). R-25.
function gmapsLink(plan) {
  const has = p => !!(p && KEngine.fin(p.lat) && KEngine.fin(p.lng)), ll = p => (+p.lat).toFixed(5) + "," + (+p.lng).toFixed(5);
  const first = plan.items.find(i => has(i.place)); if (!first) return "";
  const pts = plan.items.filter(i => i !== first && has(i.place) && i.type !== "start" && !(i.type === "stop" && i.place.along)).map(i => i.place);
  const dest = pts[pts.length - 1] || first.place;
  const wps = pts.slice(0, -1).slice(0, 9);
  return `https://www.google.com/maps/dir/?api=1&origin=${ll(first.place)}&destination=${ll(dest)}${wps.length ? "&waypoints=" + encodeURIComponent(wps.map(ll).join("|")) : ""}&travelmode=walking`;
}
// ---------- Real street map (MapLibre + OpenFreeMap) ----------
// The day's route on a real street map: walking legs follow the actual streets and paths (solid teal),
// taxi/transit legs follow the roads (dashed violet), with numbered stops, meals, hotel and start, and the
// traveler's blue dot on tour. Free to run: MapLibre is open source and served from this site, the map
// tiles come from OpenFreeMap (free, no key), and street routes come from the Kairoute helper, which asks the
// OpenStreetMap routers once per leg and shares the answer with everyone. Tiles, routes and the library are
// kept on the device after planning, so the map still works with no signal. Until the real map is ready (or
// if it can't load at all), the route diagram from mapSVG stays in its place.
const MAP_TILES = { light: "https://tiles.openfreemap.org/styles/positron", dark: "https://tiles.openfreemap.org/styles/dark" };
let kmapGeo = null, mapLibP = null, kmap = null, kmapEl = null, kmapReady = false, kmapTheme = "", kmapKey = "", kmapMarks = [], kmapYou = null, kmapData = null, kmapNoGo = false;
const routeMem = new Map(); // leg key -> [[lng, lat], ...] or "x" when no street route exists
let routeAsk = new Set(), routeFail = new Map();
// Map files go through the device's map store: tiles, label fonts and icons from the store first (they don't
// change), the style and tile index from the network first so updates arrive. Works with no signal for any
// area seen or saved before, in the browser and in the Android app alike.
const MAP_CACHE = "kairoute-maps-1";
async function mapFetch(url, signal) {
  let c = null; try { c = await caches.open(MAP_CACHE); } catch (e) {}
  const fresh = /\/styles\/|\/planet$|\/planet\?|tiles\.json/.test(url);
  if (c && !fresh) { const hit = await c.match(url); if (hit) return hit; }
  try {
    const r = await fetch(url, { signal });
    if (r.ok && c) c.put(url, r.clone()).catch(() => {});
    if (r.ok || !c) return r;
  } catch (e) { if (!c || (signal && signal.aborted)) throw e; }
  const hit = c && await c.match(url); if (hit) return hit;
  throw new Error("map file unavailable offline");
}
async function mapResource(params, ac) {
  const r = await mapFetch(params.url.replace(/^kcache:/, "https:"), ac && ac.signal);
  if (!r.ok) throw new Error("map file " + r.status);
  if (params.type === "json") return { data: await r.json() };
  if (params.type === "string") return { data: await r.text() };
  return { data: await r.arrayBuffer() };
}
function mapDark() { const r = document.documentElement; return r.getAttribute("data-theme") === "dark" || (r.getAttribute("data-theme") !== "light" && !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches)); }
function loadMapLib() {
  if (window.maplibregl) return Promise.resolve(window.maplibregl);
  if (mapLibP) return mapLibP;
  mapLibP = new Promise((res, rej) => {
    if (!document.querySelector('link[data-maplibre]')) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "lib/maplibre-gl.css"; l.dataset.maplibre = "1"; document.head.appendChild(l); }
    const s = document.createElement("script"); s.src = "lib/maplibre-gl.js"; s.async = true;
    s.onload = () => { const ml = window.maplibregl; if (!ml) return rej(new Error("no maplibre")); ml.addProtocol("kcache", mapResource); res(ml); };
    s.onerror = () => rej(new Error("maplibre failed to load"));
    document.head.appendChild(s);
  }).catch(e => { mapLibP = null; throw e; });
  return mapLibP;
}
// Everything the map shows for one plan: the points in order and the legs between them.
function mapPlanData(plan, d) {
  const pts = [], legs = []; let n = 0, last = null, pending = [];
  const seen = new Set(), ll = q => q && KEngine.fin(q.lat) && KEngine.fin(q.lng) ? [q.lng, q.lat] : null;
  plan.items.forEach(it => {
    if (it.type === "travel") { pending.push(it); return; }
    const p = it.place; if (!p || !KEngine.fin(p.lat) || !KEngine.fin(p.lng)) return;
    // Each ride from where it starts to where it ends: rides in a row (to the ferry pier, then the boat) meet at the pier,
    // so the boat is drawn pier to pier and the way to the pier on the streets (Nov 18, Naples).
    if (last) pending.forEach((t, j) => { const o = t.leg.transit, kind = legKind(t.leg);
      const a = (j > 0 && ll(pending[j - 1].leg.to)) || ll(t.leg.from) || [last.lng, last.lat], b = (j < pending.length - 1 && ll(t.leg.to)) || (j === pending.length - 1 ? [p.lng, p.lat] : ll(t.leg.to)) || [p.lng, p.lat];
      // A ferry crosses the water: drawn straight across, never along the coast road (Nov 18, Naples to Sorrento).
      legs.push({ mode: t.leg.mode === "ride" ? "car" : "foot", kind, a, b, path: o && o.path && o.path.length > 1 ? [a, ...o.path, b] : kind === "ferry" ? [a, b] : null }); });
    last = p; pending = [];
    const at = p.lat.toFixed(5) + "," + p.lng.toFixed(5);
    if (it.type === "start" || it.type === "end" || it.type === "fixed") {
      if (seen.has(at)) return; seen.add(at);
      pts.push({ kind: it.type === "fixed" ? "hotel" : it.type, lab: it.type === "fixed" ? "H" : it.type === "start" ? "S" : "E", name: it.type === "fixed" ? p.name : it.label || p.name, ll: [p.lng, p.lat] });
    } else if (it.type === "meal") pts.push({ kind: "meal", lab: it.meal.label[0], name: it.meal.label + ": " + p.name, ll: [p.lng, p.lat] });
    else if (it.type === "stop" && (p.bonus || it.bonus)) pts.push({ kind: "bonus", lab: "+", name: "Optional: " + p.name, ll: [p.lng, p.lat], id: p.id });
    else if (it.type === "stop" && p.along) pts.push({ kind: "along", lab: "", name: "On the way: " + p.name, ll: [p.lng, p.lat], id: p.id });
    else if (it.type === "stop") { n++; pts.push({ kind: "stop", lab: String(n), name: p.name, ll: [p.lng, p.lat], id: p.id }); }
  });
  return { pts, legs, key: (d ? d.id : "") + "|" + legs.map(l => l.mode + (l.kind || "") + l.a + l.b + (l.path ? l.path.length : "")).join(";") + "|" + pts.map(p => p.kind + p.ll).join(";") };
}
const legKey = l => l.mode + ":" + l.a.map(n => n.toFixed(5)) + ";" + l.b.map(n => n.toFixed(5));
// Street routes for the legs, from memory, then the device, then the helper. Calls back when new ones arrive.
async function fetchRoutes(legs, then) {
  const need = [];
  for (const l of legs) {
    const k = legKey(l); if (l.path || routeMem.has(k) || routeAsk.has(k) || routeFail.get(k) > Date.now() - 20000) continue;
    const saved = await kv.get("r:" + k);
    if (saved) { routeMem.set(k, saved); continue; }
    need.push(l);
  }
  if (need.length && then) then();
  if (!need.length || !freeAI || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
  need.forEach(l => routeAsk.add(legKey(l)));
  try {
    for (let i = 0; i < need.length; i += 20) {
      const part = need.slice(i, i + 20);
      const r = await fetch(freeAI.url + "/route", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ legs: part.map(l => ({ m: l.mode, a: l.a, b: l.b })) }) });
      if (!r.ok) throw new Error("route " + r.status);
      const j = await r.json();
      part.forEach((l, k) => { const rt = (j.routes || [])[k], key = legKey(l); if (rt && Array.isArray(rt.c) && rt.c.length > 1) { const c = [l.a, ...rt.c, l.b]; routeMem.set(key, c); kv.set("r:" + key, c); } });
    }
  } catch (e) {} finally { need.forEach(l => { const k = legKey(l); routeAsk.delete(k); if (!routeMem.has(k)) routeFail.set(k, Date.now()); }); }
  if (then) then();
}
// R-33: real walk and road times for the plan's own rides, from the same street routers (the helper's /route, kept 90
// days there and on the device here). The plan's walk and taxi times start as a straight-line guess; each ride the plans
// take is asked for once, and when its real route is longer the plans are made again with it (the engine never makes a
// ride shorter than the guess). routeTimeOf(a, b) gives { foot: { km, up, down }, car: { km, min } } as known so far
// (up, down: the metres a walk climbs and drops, from the helper's height reading; null when it has none).
const rtMem = new Map(), rtAsked = new Set(); let rtQueue = [], rtBusy = false, rtVer = 0, rtUnreached = false; // rtVer: bumped when a known route is replaced (same count, new values)
const rtAt = p => (+p.lat).toFixed(4) + "," + (+p.lng).toFixed(4), rtKey = (m, a, b) => m + ":" + rtAt(a) + ">" + rtAt(b);
// R-25: every look at a kept plan asks again for each street route it read (thousands on a tick), so each place's part
// of the key is written once and kept with the place, while its position stays the same (the same text as rtKey writes).
const rtAtKept = new WeakMap(), rtAtOf = p => { const c = p && typeof p === "object" ? rtAtKept.get(p) : null; if (c && c.lat === p.lat && c.lng === p.lng) return c.s;
  const s = rtAt(p); if (p && typeof p === "object") rtAtKept.set(p, { lat: p.lat, lng: p.lng, s }); return s; };
// R-50: the routes measured at build time (tools/routes/pack.cjs, shipped as ROUTEPACK) are known from the start, so a ride
// planned before the helper answers, or while it is out of reach, is timed from its real route, never the straight line
// (E88). Both ways round: the way back has the climb as its way down. A route the helper or the device gives later replaces it.
// Kept as it grows (each route parsed once, when it comes in), so a new route answer costs one entry, never a reread of
// every route known (with every measured walk between stops shipped, about 11,000: a Choose sights opened fresh took
// 2.6-3 s to settle while kept routes came in one by one, Dec 11 gate).
const rtByPair = new Map(); let rtKnownList = null;
function rtNote(k, v) { const m = /^(foot|car):(-?[\d.]+),(-?[\d.]+)>(-?[\d.]+),(-?[\d.]+)$/.exec(k); if (!m || !v || !KEngine.fin(v.km)) return; const pk = m.slice(2).join(",");
  let r = rtByPair.get(pk); if (!r) { r = { a: { lat: +m[2], lng: +m[3] }, b: { lat: +m[4], lng: +m[5] }, car: null, foot: null }; rtByPair.set(pk, r); }
  r[m[1]] = v; rtKnownList = null; }
function rtSet(k, v) { rtMem.set(k, v); rtNote(k, v); }
if (typeof ROUTEPACK !== "undefined" && Array.isArray(ROUTEPACK)) for (const [m, la, lo, lb, lg, km, x] of ROUTEPACK) { const a = { lat: la, lng: lo }, b = { lat: lb, lng: lg };
  if (m === "f") { rtSet(rtKey("foot", a, b), { km, up: x, down: null, pack: true }); if (!rtMem.has(rtKey("foot", b, a))) rtSet(rtKey("foot", b, a), { km, up: null, down: x, pack: true }); }
  else if (m === "c") { rtSet(rtKey("car", a, b), { km, min: x, pack: true }); if (!rtMem.has(rtKey("car", b, a))) rtSet(rtKey("car", b, a), { km, min: x, pack: true }); } }
// Every street route known so far, as { a, b, car, foot } (R-33: the engine times a ride near a known one from it).
// (kept until a route is added: the engine asks for the list on every plan, and the what-ifs plan many times, so with the
// measured routes known from the start (R-50) reading it each time slowed the won't-fit box to 9-10 s on a test phone)
function routeKnown() { if (!rtKnownList) rtKnownList = [...rtByPair.values()]; return rtKnownList; }
// R-50: no street route can come in now (no signal, no helper, or the helper did not answer the last time it was asked).
function routesUnreachable() { return !freeAI || (typeof navigator !== "undefined" && navigator.onLine === false) || rtUnreached; }
function routeTimeOf(a, b) { const k = rtAtOf(a) + ">" + rtAtOf(b), f = rtMem.get("foot:" + k), c = rtMem.get("car:" + k); return f || c ? { foot: f || null, car: c || null } : null; }
async function askRouteTimes(pairs) {
  for (const [m, a, b] of pairs) { const k = rtKey(m, a, b); if (rtAsked.has(k) || rtMem.has(k)) continue; rtAsked.add(k);
    const kept = await kv.get("rt:" + k).catch(() => null);
    // A walk kept from before climbs were read (no `up` at all) is used as it is and asked again once, for its climb (R-33, E48).
    if (kept && KEngine.fin(kept.km)) { rtSet(k, kept); rtVer++; if (m === "car" || "up" in kept) continue; } rtQueue.push([m, a, b, k]); }
  if (rtBusy || !rtQueue.length || !freeAI || (typeof navigator !== "undefined" && navigator.onLine === false)) { if (rtMem.size) nearGen++; return; }
  rtBusy = true; let got = 0;
  try { while (rtQueue.length) { const part = rtQueue.splice(0, 20);
      const r = await fetch(freeAI.url + "/route", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ legs: part.map(([m, a, b]) => ({ m: m === "car" ? "car" : "foot", a: [+a.lng, +a.lat], b: [+b.lng, +b.lat] })) }) });
      if (!r.ok) { rtUnreached = true; break; } rtUnreached = false; const j = await r.json();
      part.forEach(([m, a, b, k], i) => { const rt = (j.routes || [])[i]; if (rt && KEngine.fin(rt.km) && KEngine.fin(rt.min)) { const v = { km: +rt.km, min: +rt.min }; if (m !== "car") { v.up = KEngine.fin(rt.up) ? +rt.up : null; v.down = KEngine.fin(rt.down) ? +rt.down : null; } rtSet(k, v); rtVer++; kv.set("rt:" + k, v); got++; } }); } }
  catch (e) { rtUnreached = true; } finally { rtBusy = false; }
  if (got) transitShow();
}
if (typeof window !== "undefined") { window.__kairouteRouteTimes = () => [...rtMem.entries()]; window.__kairouteRouteTimeSet = (m, a, b, v) => { rtSet(rtKey(m, a, b), v); rtVer++; nearGen++; }; }
// A street route joins the stop only where the stop is beside the street: a cruise terminal out on its pier, or a
// place across the harbour from the nearest road, is never joined by a straight line over the water (Nov 18, Naples:
// "floating cars"). The last steps from the street (on foot, along the pier) are the stop's own.
const ROAD_JOIN_KM = 0.12;
function roadEnds(l, c) { const d = (p, q) => hav({ lat: p[1], lng: p[0] }, { lat: q[1], lng: q[0] });
  if (l.mode !== "car") return [l.a, ...c, l.b];
  return [...(d(l.a, c[0]) <= ROAD_JOIN_KM ? [l.a] : []), ...c, ...(d(l.b, c[c.length - 1]) <= ROAD_JOIN_KM ? [l.b] : [])]; }
if (typeof window !== "undefined") window.__kairouteRoadEnds = roadEnds;
function legLine(l) { if (l.path) return l.path; const c = routeMem.get(legKey(l)); if (!Array.isArray(c)) return [l.a, l.b]; if (l.mode !== "car" || c.length < 4) return c;
  return roadEnds(l, c.slice(1, -1)); } // the saved route runs stop, streets, stop: the streets joined to each stop only where it is beside them
// Drawing on the map (route lines, arrows, ride badges, markers, the traveler, place names) is one layer:
// see features/map-draw.js.
// After each render: put the live map in the slot the screen left for it, with this screen's route.
let mapWait = false;
function mountMaps() {
  const slot = document.querySelector("#view [data-map]");
  if (!slot || kmapNoGo) return;
  if (!kmapData || kmapData.slot !== slot.dataset.map) return;
  const attach = ml => {
    const now = document.querySelector("#view [data-map]"); if (!now) return;
    ensureMap(ml);
    if (kmapEl.parentNode !== now) now.appendChild(kmapEl);
    if (!kmapReady) return;
    now.classList.add("live");
    kmap.resize();
    drawMapData();
  };
  // Already loaded: attach right away, so a re-render never flashes the diagram.
  if (window.maplibregl && kmap) { try { attach(window.maplibregl); } catch (e) { kmapNoGo = true; } return; }
  // Starting the map the first time holds the screen for a moment on a slow phone (the map engine sets itself up), so
  // it waits for a quiet moment: never in the middle of a tap or a scroll. The route diagram shows until then.
  if (mapWait) return; mapWait = true;
  (window.maplibregl ? Promise.resolve(window.maplibregl) : loadMapLib()).then(ml => new Promise(r => {
    const go = () => { if (Date.now() - lastTouch < 600) return setTimeout(go, 300); typeof requestIdleCallback === "function" ? requestIdleCallback(() => r(ml), { timeout: 1500 }) : r(ml); };
    go(); })).then(ml => { mapWait = false; try { attach(ml); } catch (e) { kmapNoGo = true; } }).catch(() => { mapWait = false; kmapNoGo = true; }); // the diagram stays
}
// The map slot a screen puts in its HTML. The diagram shows until the street map is ready on top of it.
function mapSlot(plan, d, slot, opts) {
  const data = mapPlanData(plan, d);
  kmapData = Object.assign(data, { slot, active: null, focus: null, you: false }, opts || {});
  return `<div class="mapslot" data-map="${slot}">${mapSVG(plan)}</div>`;
}
// For the screen tests: what the live map is showing right now.
if (typeof window !== "undefined") window.__kairouteMap = () => {
  const D = kmapData, fs = (kmapGeo && kmapGeo.features) || [];
  const vk = kmap && kmapReady ? Object.keys(kmap.getStyle().sources || {}).find(k => kmap.getStyle().sources[k].type === "vector") : null;
  return { ready: kmapReady, noGo: kmapNoGo, live: !!document.querySelector("#view .mapslot.live"), slot: D && D.slot, active: D ? D.active : null, legs: D ? D.legs.length : 0, drawn: fs.length,
    streetLegs: D ? D.legs.filter(l => Array.isArray(routeMem.get(legKey(l)))).length : 0, onLegs: fs.filter(f => f.properties.on).length,
    marks: kmapMarks.map(m => m.getElement().className.replace(/^mk mk-/, "")), you: !!kmapYou, tiles: vk ? kmap.isSourceLoaded(vk) : false, zoom: kmap ? kmap.getZoom() : 0 };
};
// Offline after planning: keep the map tiles (to street level), label fonts, map icons and street routes for
// every planned day on the device. Runs quietly in the background once a map has loaded, and in full from
// "Download for offline" (see features/offline.js). No visible map is needed: the tile address comes from the
// map style itself.
let prefetchBusy = false;
function tileXY(lng, lat, z) { const n = 2 ** z, x = Math.floor((lng + 180) / 360 * n), r = lat * Math.PI / 180, y = Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n); return [Math.max(0, Math.min(n - 1, x)), Math.max(0, Math.min(n - 1, y))]; }
// The map style for a theme and the address its vector tiles come from (from the device's map store with no internet).
async function mapBase(theme) {
  const st = await (await mapFetch(MAP_TILES[theme])).json();
  const vk = Object.keys(st.sources || {}).find(k => st.sources[k].type === "vector"), src = vk && st.sources[vk];
  let tpl = src && src.tiles && src.tiles[0];
  if (!tpl && src && src.url) { const tj = await (await mapFetch(src.url.replace(/^kcache:/, "https:"))).json(); tpl = tj && tj.tiles && tj.tiles[0]; }
  return { style: st, tpl: tpl ? tpl.replace(/^kcache:/, "https:") : "" };
}
// The style's label fonts (Latin, Greek and Cyrillic street names) and icons. Returns the files, for the offline check too.
function mapStyleFiles(style) {
  const out = [];
  if (style.glyphs) { const fonts = new Set(); (style.layers || []).forEach(l => { const f = l.layout && l.layout["text-font"]; if (Array.isArray(f) && f.every(x => typeof x === "string")) fonts.add(f.join(",")); });
    for (const f of fonts) for (const r of ["0-255", "256-511", "768-1023", "1024-1279", "8192-8447"]) out.push(style.glyphs.replace("{fontstack}", encodeURIComponent(f)).replace("{range}", r).replace(/^kcache:/, "https:")); }
  const sp = style.sprite; (Array.isArray(sp) ? sp.map(x => x.url) : sp ? [sp] : []).forEach(u => { u = String(u).replace(/^kcache:/, "https:"); out.push(u + ".json", u + ".png", u + "@2x.json", u + "@2x.png"); });
  return out;
}
// The tiles that cover one day's route (zoom 10 to street level), and a signature of that route.
function dayTiles(d, plan, tpl) {
  const data = mapPlanData(plan, d), sig = tpl + "|" + data.key;
  if (!data.pts.length) return { data, sig, urls: [] };
  const lls = [...data.pts.map(p => p.ll), ...data.legs.flatMap(legLine)];
  let w = Math.min(...lls.map(c => c[0])), e = Math.max(...lls.map(c => c[0])), s = Math.min(...lls.map(c => c[1])), n = Math.max(...lls.map(c => c[1]));
  const padLat = Math.max(0.004, (n - s) * 0.15), padLng = Math.max(0.005, (e - w) * 0.15); w -= padLng; e += padLng; s -= padLat; n += padLat;
  const urls = [];
  for (let z = 10; z <= 14; z++) {
    const [x0, y0] = tileXY(w, n, z), [x1, y1] = tileXY(e, s, z);
    if ((x1 - x0 + 1) * (y1 - y0 + 1) > 300) continue; // a very spread-out day keeps only the closer views
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) urls.push(tpl.replace("{z}", z).replace("{x}", x).replace("{y}", y));
  }
  return { data, sig, urls };
}
const mapSavedList = () => { try { return JSON.parse(localStorage.getItem("kairoute.mapsaved") || "{}") || {}; } catch (e) { return {}; } };
// Save one day's map: street routes first (the tiles cover them), then the tiles. Returns false if any tile failed.
async function saveDayMap(d, plan, tpl, onTile) {
  const done = mapSavedList();
  let t = dayTiles(d, plan, tpl); if (!t.urls.length) return true;
  await fetchRoutes(t.data.legs); t = dayTiles(d, plan, tpl);
  if (done[d.id] === t.sig) return true;
  let bad = 0;
  for (let i = 0; i < t.urls.length; i += 6) { await Promise.all(t.urls.slice(i, i + 6).map(u => mapFetch(u).then(r => { if (!r.ok) bad++; }, () => { bad++; }))); if (onTile) onTile(Math.min(i + 6, t.urls.length), t.urls.length); }
  if (bad) return false;
  const now = mapSavedList(); now[d.id] = t.sig; try { localStorage.setItem("kairoute.mapsaved", JSON.stringify(now)); } catch (e) {}
  return true;
}
async function prefetchTripMaps() {
  if (prefetchBusy || typeof caches === "undefined" || navigator.onLine === false) return;
  const conn = navigator.connection; if (conn && (conn.saveData || /2g/.test(conn.effectiveType || ""))) return;
  prefetchBusy = true;
  try {
    const { style, tpl } = await mapBase(kmapTheme || (mapDark() ? "dark" : "light")); if (!tpl) return;
    for (const u of mapStyleFiles(style)) await mapFetch(u).catch(() => {});
    for (const d of trip.days) {
      if (noShore(d) || !cityFor(d) || (typeof dayLocked === "function" && dayLocked(d))) continue;
      bonusMemo = new Map(); mealMemo = new Map(); keptMemo = new Map(); eveMemo = new Map(); avoidMeals = new Set();
      let plan = null; try { plan = buildPlan(d); } catch (e) {} if (!plan || plan.error) continue;
      await saveDayMap(d, plan, tpl);
    }
  } catch (e) {} finally { prefetchBusy = false; }
}
// ---------- Local events on the day ----------
// Real, dated events only: Ticketmaster listings for that date near the city (games, concerts, theatre,
// festivals), plus recurring events that travelers list on Wikivoyage for that month or weekday.
const eventsCache = {};
const MONTH_WORDS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function eventsFor(d, city) {
  if (!freeAI || !d.date || !city) return null;
  const mid = (city.sites || [])[0]; if (!mid) return null;
  const k = keyOf(city.city) + "|" + d.date;
  if (eventsCache[k]) return eventsCache[k].done ? eventsCache[k] : null;
  eventsCache[k] = { done: false };
  const la = (city.sites || []).map(x => x.lat).sort((a, b) => a - b), ln = (city.sites || []).map(x => x.lng).sort((a, b) => a - b), c = { lat: la[la.length >> 1], lng: ln[ln.length >> 1] };
  Promise.all([
    fetch(`${freeAI.url}/events?lat=${c.lat}&lng=${c.lng}&from=${d.date}&to=${d.date}`).then(r => r.ok ? r.json() : { events: [] }).catch(() => ({ events: [] })),
    voyageFor(city.city).catch(() => null)
  ]).then(([tm, vg]) => {
    const dt = new Date(d.date + "T12:00:00"), month = MONTH_WORDS[dt.getMonth()], dow = dt.toLocaleDateString("en-US", { weekday: "long" });
    const nth = ["first", "second", "third", "fourth", "last"][Math.min(4, Math.floor((dt.getDate() - 1) / 7))];
    const recurring = (vg ? vg.listings : []).filter(l => /festival|fair\b|parade|art ?walk|farmers'? market|night market|rodeo|carnival|fiesta|concert series|regatta|season/i.test(l.name + " " + l.content))
      .filter(l => new RegExp("\\b(" + month + "|every " + dow + "|" + dow + "s\\b|" + nth + " " + dow + ")", "i").test(l.content + " " + l.hours))
      .slice(0, 4).map(l => ({ name: l.name, date: d.date, time: "", venue: "", lat: KEngine.fin(l.lat) ? l.lat : null, lng: KEngine.fin(l.lng) ? l.lng : null, url: l.url || "", kind: "Local tradition", genre: "", note: l.content.slice(0, 200), src: "Wikivoyage" }));
    eventsCache[k] = { done: true, events: (tm.events || []).concat(recurring) };
    if (view === "plan") dataRender(true); // events never change a plan
  });
  return null;
}
function eventsCard(d, city, plan) {
  const ev = eventsFor(d, city);
  if (!ev || !ev.events.length) return "";
  const stops = plan.items.filter(i => i.place && (i.type === "stop" || i.type === "meal")).map(i => i.place);
  const near = e => e.lat != null && stops.length ? Math.min(...stops.map(p => hav(p, e))) : null;
  const rows = ev.events.slice().sort((a, b) => (a.time || "99").localeCompare(b.time || "99")).slice(0, 8).map(e => { const km = near(e);
    return `<li><div class="evtime">${e.time ? fmt(toMin(e.time.slice(0, 5))) : e.src === "Wikivoyage" ? "All day" : "TBA"}</div><div><b>${e.url ? `<a href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.name)}</a>` : esc(e.name)}</b>
      <span class="evmeta">${[e.kind && e.kind !== "Undefined" ? e.kind : "", e.genre && e.genre !== "Undefined" ? e.genre : "", e.venue, km != null ? (km < 1.6 ? "near your route" : distTxt(km) + " from your stops") : ""].filter(Boolean).map(esc).join(" · ")}</span>
      ${e.note ? `<span class="evmeta">${esc(e.note)}</span>` : ""}</div></li>`; }).join("");
  return `<div class="card events"><div><span class="eyebrow">Happening while you're here</span><h3>Off the beaten path on ${esc(fmtDow(d.date))} ${esc(fmtDate(d.date))}</h3></div><ul class="evlist">${rows}</ul>
    <p class="footnote">Real listings for this date from ${[...new Set(ev.events.map(e => e.src))].join(" and ")}. Check times and tickets on the official page.</p></div>`;
}
// One look for each way of getting around, the same everywhere (Day plan timeline, both maps, the map key, Tour
// mode): its own colour, icon and line pattern (Richard, Nov 14: "make all the transportation colors vastly
// different"). Colours are the --t-* tokens in shell.html, chosen to stay apart for colour-blind eyes and to read
// on light and dark; the icon and the pattern mean nobody needs the colour alone. See docs/design-rules.md.
const LEG_KINDS = {
  walk: { label: "Walk", dash: null, path: '<path fill="currentColor" d="M13.5 5.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM9.8 8.9L7 23h2.1l1.8-8 2.1 2v6h2v-7.5l-2.1-2 .6-3A7.3 7.3 0 0 0 19 13v-2a5.1 5.1 0 0 1-4.4-2.4l-1-1.6a2 2 0 0 0-1.7-1c-.3 0-.5.1-.8.1L6 8.3V13h2V9.6z"/>' },
  car: { label: "Taxi or car", dash: [8, 5], path: '<path fill="currentColor" d="M5 11l1.6-4.6A2 2 0 0 1 8.5 5h7a2 2 0 0 1 1.9 1.4L19 11a2 2 0 0 1 2 2v4a1 1 0 0 1-1 1h-1a2 2 0 0 1-4 0H9a2 2 0 0 1-4 0H4a1 1 0 0 1-1-1v-4a2 2 0 0 1 2-2zm2.1 0h9.8l-1.2-3.4a.9.9 0 0 0-.8-.6H9.1a.9.9 0 0 0-.8.6zM7 15.5a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4zm10 0a1.2 1.2 0 1 0 0-2.4 1.2 1.2 0 0 0 0 2.4z"/>' },
  bus: { label: "Bus", dash: [4, 3], path: '<path fill="currentColor" d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z"/>' },
  train: { label: "Train, metro or tram", dash: [14, 3], path: '<path fill="currentColor" d="M12 2c-4 0-8 .5-8 4v9.5C4 17.43 5.57 19 7.5 19L6 20.5v.5h2.23l2-2H14l2 2h2v-.5L16.5 19c1.93 0 3.5-1.57 3.5-3.5V6c0-3.5-3.58-4-8-4zM7.5 17c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm3.5-7H6V6h5v4zm2 0V6h5v4h-5zm3.5 7c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>' },
  ferry: { label: "Ferry", dash: [0.1, 5], path: '<path fill="currentColor" d="M20 21c-1.39 0-2.78-.47-4-1.32-2.44 1.71-5.56 1.71-8 0C6.78 20.53 5.39 21 4 21H2v2h2c1.38 0 2.74-.35 4-.99 2.52 1.29 5.48 1.29 8 0 1.26.65 2.62.99 4 .99h2v-2h-2zM3.95 19H4c1.6 0 3.02-.88 4-2 .98 1.12 2.4 2 4 2s3.02-.88 4-2c.98 1.12 2.4 2 4 2h.05l1.89-6.68c.08-.26.06-.54-.06-.78s-.34-.42-.6-.5L20 10.62V6c0-1.1-.9-2-2-2h-3V1H9v3H6c-1.1 0-2 .9-2 2v4.62l-1.29.42c-.26.08-.48.26-.6.5s-.15.52-.06.78L3.95 19zM6 6h12v3.97L12 8 6 9.97V6z"/>' },
  flight: { label: "Flight", dash: [10, 4, 2, 4], path: '<path fill="currentColor" d="M21 16v-2l-8-5V3.5c0-.83-.67-1.5-1.5-1.5S10 2.67 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5z"/>' },
  ship: { label: "Ship", dash: [14, 4], path: '<path fill="currentColor" d="M3 14l1.6 5.2c.3.9 1 1.3 1.9 1.3h11c.9 0 1.6-.4 1.9-1.3L21 14l-9-3-9 3zM6 12.3V7h3V4h6v3h3v5.3l-6-2-6 2zM2 22c1.6 0 3-.5 4-1.2 2.4 1.6 9.6 1.6 12 0 1 .7 2.4 1.2 4 1.2v-1c-1.4 0-2.6-.4-3.5-1.1-2.6 1.5-10.4 1.5-13 0C4.6 20.6 3.4 21 2 21v1z"/>' }
};
// Which kind a leg is: a timetabled line by its own mode, any other ride by road (a planner can name it with leg.kind).
const legKind = leg => !leg || leg.mode === "walk" ? "walk" : leg.transit ? ({ ferry: "ferry", bus: "bus", trolleybus: "bus" }[leg.transit.mode] || "train") : LEG_KINDS[leg.kind] ? leg.kind : "car";
// Why an optional stop is on the plan. "Right on your route" only when it really is (a short walk from the stop
// before); one reached by a ride or a longer walk says how far out it is, so the traveler can judge it.
function bonusWhy(pv) {
  const leg = pv && pv.type === "travel" ? pv.leg : null;
  if (!leg || (leg.mode === "walk" && leg.min <= 15)) return "Not one of your sights: it fits your free time, right on your route.";
  const k = legKind(leg), how = k === "walk" ? "on foot" : "by " + (LEG_KINDS[k] ? LEG_KINDS[k].label : "ride").toLowerCase();
  return `Not one of your sights: ${dur(leg.min)} ${esc(how)} from your route, and it still fits your free time.`;
}
const legIcon = m => { const k = LEG_KINDS[m] ? m : m === "ride" ? "car" : "walk"; return `<svg class="legico k-${k}" viewBox="0 0 24 24" aria-label="${LEG_KINDS[k].label}" role="img">${LEG_KINDS[k].path}</svg>`; };
// ---- Real places to eat at day-trip stops ----
// A city's restaurants are gathered around its own sights. A day trip (e.g. Ancient Corinth from Athens) needs
// its own: when a planned stop has no known place to eat within a short walk, Kairoute asks the map
// (OpenStreetMap, free, no AI) for real restaurants and cafés around it, ranks them by reputation (one small
// AI call that only orders real candidates), and keeps them on this device for every later plan.
const FAR_EATS_KEY = "kairoute.fareats";
let farEats = (() => { try { return JSON.parse(localStorage.getItem(FAR_EATS_KEY) || "{}"); } catch (e) { return {}; } })();
const farAsked = new Set();
function farEatsMerge(city) {
  const k = keyOf(city.city), st = farEats[k]; if (!st || city._farN === (st.list || []).length) return;
  const have = new Set((city.restaurants || []).map(r => keyOf(r.name)));
  city.restaurants = (city.restaurants || []).concat((st.list || []).filter(r => !have.has(keyOf(r.name))));
  city._farN = (st.list || []).length;
}
// The day's stops (and where the traveler stays) that have no known place to eat close by yet.
function farEatsBare(city, d, all) {
  const k = keyOf(city.city), st = farEats[k] || (farEats[k] = { list: [], done: [] });
  const sel = allSites(city).filter(x => (d.selected || []).includes(x.id) && KEngine.fin(x.lat) && KEngine.fin(x.lng));
  // Where the traveler stays too, for the suggested dinner at the end of the day.
  const L = (d.type === "land" || d.type === "arrival") ? lodgingFor(d, city) : null;
  if (L && KEngine.fin(L.lat) && KEngine.fin(L.lng)) sel.push({ id: "stay-" + keyOf(L.name).replace(/ /g, "-"), name: L.name, lat: L.lat, lng: L.lng });
  // A stop counts as bare with no place to eat close by; where the traveler stays, with fewer than 8
  // (lunches on other days use some of them, and dinner needs a choice of its own).
  return sel.filter(x => !st.done.includes(x.id) && (all || !farAsked.has(k + "|" + x.id)) && (city.restaurants || []).filter(r => hav(r, x) <= 0.8).length < (/^stay-/.test(x.id) ? 8 : 1));
}
let farPending = 0;
function farEatsFor(city, d) {
  if (!city) return;
  farEatsMerge(city);
  if (!freeAI) return;
  const k = keyOf(city.city), st = farEats[k] || (farEats[k] = { list: [], done: [] });
  const bare = farEatsBare(city, d);
  if (!bare.length) return;
  farPending++;
  bare.forEach(x => farAsked.add(k + "|" + x.id));
  fetch(`${freeAI.url}/places`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ pts: bare.map(x => ({ lat: x.lat, lng: x.lng })), r: 1500 }) })
    .then(r => r.ok ? r.json() : null).then(async pl => {
      if (!pl || !Array.isArray(pl.places)) return;
      const seen = new Set((city.restaurants || []).map(r => keyOf(r.name))), score = p => (p.cuisine ? 2 : 0) + (p.hours ? 1 : 0) + (p.web ? 1 : 0) + Math.min(6, p.tags || 0) / 3 + (p.amenity === "restaurant" ? 1 : 0);
      const good = pl.places.filter(p => !(typeof KEngine !== "undefined" && KEngine.notPublicEat && KEngine.notPublicEat(p)) && p.name && p.amenity !== "bar" && !(p.amenity === "fast_food" && !p.cuisine) && !seen.has(keyOf(p.name)) && seen.add(keyOf(p.name))).sort((a, b) => score(b) - score(a));
      const nice = t => String(t || "").split(/[;,]/)[0].replace(/_/g, " ").replace(/^\w/, c => c.toUpperCase());
      const pick = [];
      for (const x of bare) good.filter(p => hav(p, x) <= 1.5 && !pick.includes(p) && !pick.some(q => hav(q, p) < 0.03)).slice(0, 8).forEach(p => pick.push(p)); // one entry per building: the map sometimes lists a place twice
      const list = pick.map(p => { const by = bare.slice().sort((a, b) => hav(a, p) - hav(b, p))[0];
        return { name: p.name, lat: +(+p.lat).toFixed(5), lng: +(+p.lng).toFixed(5), kind: "local", cuisine: nice(p.cuisine) || (p.amenity === "cafe" ? "Café" : p.amenity === "pub" ? "Pub" : "Restaurant"), price: "",
          why: `A real ${p.amenity === "cafe" ? "café" : "place to eat"} near ${by.name}${p.hours ? ". Hours listed: " + p.hours : ""}. Check it's open before you go.`, onMap: true, recommended: false, near: by.id }; });
      if (list.length >= 3) { const tmp = { restaurants: list }; await rankEats(tmp, bare.map(x => x.name).join(", ") + " (near " + city.city + ")"); list.splice(0, list.length, ...tmp.restaurants); }
      st.list = st.list.concat(list); st.done = st.done.concat(bare.map(x => x.id));
      try { localStorage.setItem(FAR_EATS_KEY, JSON.stringify(farEats)); } catch (e) {}
      farEatsMerge(city);
      if (view === "plan" || view === "tour") dataRender();
    }).catch(() => {}).finally(() => { farPending--; });
}
// Days that spend more time getting around than seeing things get a clear warning, so a once-in-a-lifetime
// day is never quietly wasted in a car.
function travelCheck(plan) {
  const ride = plan.items.filter(i => i.type === "travel").reduce((a, i) => a + i.leg.min, 0);
  const see = plan.items.filter(i => i.type === "stop").reduce((a, i) => a + (i.place.minutes || 0), 0);
  // A day out of town (Montserrat, Delphi) is travel by its nature: one trip, nothing to make "fewer", so no warning
  // (Nov 22 first-timer check: a red "consider fewer far-apart stops" on a day with one day trip).
  const stops = plan.items.filter(i => i.type === "stop" && !i.place.along);
  if (stops.length <= 1 || stops.every(i => i.place.far)) return null;
  return ride > 150 && ride > see ? { ride, see } : null;
}
// An earlier start: when a day can't fit everything (or a long drive pushes it late), try leaving earlier with
// the same finish time, in half-hour steps down to 06:30, and offer the latest start that fits it all. A start
// is only offered if nobody would reach a sight before it opens (from the sight's listed hours).
// Opening hours as people read them, the same way everywhere: map shorthand ("24h", "24/7", "Mo-Su 08:00-20:00")
// becomes words, times get a proper dash.
function hoursText(h) {
  let t = String(h || "").trim(); if (!t) return "";
  if (/^(24\s*\/\s*7|24\s*h(ours|rs)?|00:00\s*-\s*(24|00):00|open 24 hours)$/i.test(t)) return "Open all day";
  const days = { Mo: "Mon", Tu: "Tue", We: "Wed", Th: "Thu", Fr: "Fri", Sa: "Sat", Su: "Sun", PH: "holidays" };
  t = t.replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)\b/g, m => days[m]).replace(/\bMon\s*-\s*Sun\b:?\s*/g, "Daily ").replace(/\boff\b/g, "closed");
  t = t.replace(/(\d{1,2}:\d{2})\s*-\s*(\d{1,2}:\d{2})/g, "$1–$2").replace(/\s*;\s*/g, "; ");
  return t.replace(/^\w/, c => c.toUpperCase());
}
function opensAt(s) { const m = String(s.hours || "").match(/(\d{1,2})[:.](\d{2})/); return m ? +m[1] * 60 + +m[2] : null; }
function earlierStart(d, plan) {
  if (d.type !== "land" || !d.startTime || !(plan.dropped.length || plan.over)) return null;
  const s0 = toMin(d.startTime), end0 = s0 + d.hours * 60, keep = { startTime: d.startTime, hours: d.hours, selected: d.selected };
  let best = null;
  try {
    for (let st = s0 - 30; st >= 6 * 60 + 30; st -= 30) {
      d.startTime = fmt(st); d.hours = (end0 - st) / 60; bonusMemo.delete(d); mealMemo.delete(d);
      const p = trying(() => buildPlan(d)); if (!p || p.error) continue;
      // Never a start that only means waiting at the door: a stop planned before its hours (written or assumed, the
      // engine's wait) rules that start out (Round 1 part 3: "Leave at 6:30 am" beside "assumed open 9 to 5").
      const early = p.items.some(i => i.type === "stop" && ((opensAt(i.place) != null && i.time < opensAt(i.place) - 5) || (i.wait || 0) >= 15));
      if (early) continue;
      if (p.dropped.length < plan.dropped.length || (!p.dropped.length && !p.over)) { best = { start: fmt(st), hours: (end0 - st) / 60, fits: plan.dropped.filter(x => !p.dropped.some(y => y.id === x.id)).map(x => x.name), all: !p.dropped.length && !p.over, end: fmt(p.end) }; if (best.all) break; }
    }
  } finally { Object.assign(d, keep); bonusMemo.delete(d); mealMemo.delete(d); }
  return best;
}
// The mirror of earlierStart: when picks don't fit only because the day was set short, offer to stay out
// longer, up to 18:00 (dinner is at 18:30), and say exactly what that adds.
function laterEnd(d, plan) {
  const left = p => p.dropped.concat((p.elsewhere || []).filter(x => x.later).map(x => x.s));
  if (!plan || plan.error || !(d.type === "land" || d.type === "arrival") || !(left(plan).length || plan.over)) return null;
  const cap = 18 * 60, keep = { hours: d.hours };
  if (plan.endBy >= cap - 15) return null;
  let best = null;
  try {
    for (let h = d.hours + 0.5; h <= 14; h += 0.5) {
      d.hours = h; bonusMemo.delete(d); mealMemo.delete(d); keptMemo.delete(d);
      const p = trying(() => buildPlan(d)); if (!p || p.error) continue;
      if (p.endBy > cap) break;
      const fits = left(plan).filter(x => !left(p).some(y => y.id === x.id)).map(x => x.name);
      if (fits.length || (plan.over && !p.over)) { best = { hours: h, end: fmt(p.endBy), fits, all: !left(p).length && !p.over }; if (best.all) break; }
    }
  } finally { Object.assign(d, keep); bonusMemo.delete(d); mealMemo.delete(d); keptMemo.delete(d); }
  return best;
}
const laterEndBanner = (d, plan) => (e => e ? `<div class="banner ok"><span>You set ${dur(d.hours * 60)} of sightseeing today, so the day ends at ${fmt(plan.endBy)}. Free longer? Stay out until <b>${e.end}</b> and ${e.fits.length ? `you also see <b>${e.fits.map(esc).join(", ")}</b>` : "the day fits"}.</span><button class="btn small" data-act="lateend" data-h="${e.hours}">Stay until ${e.end}</button></div>` : "")(laterEnd(d, plan));
// Built-in example guides with fewer than 10 main sights are too thin to fill a day. When a day uses one, the
// full guide is fetched from the shared cache (free) or built once in the background (it's then shared with
// every traveler), and replaces the thin one.
const THIN_SIGHTS = 10, upgradeTried = new Set();
const isThin = c => !!(c && c.builtin && (c.sites || []).filter(x => !x.quick && !x.srcOnly).length < THIN_SIGHTS);
let upgrading = null;
const guideLoading = d => !!(upgrading && d && keyOf(upgrading) === keyOf(d.destination));
function upgradeThin(d, city) {
  if (!isThin(city) || !aiReady() || busy || upgrading) return;
  const k = keyOf(d.destination); if (upgradeTried.has(k)) return; upgradeTried.add(k);
  upgrading = d.destination;
  // A build that fails (a busy service, the daily allowance) is tried again later, not only on the next app start.
  const again = () => setTimeout(() => upgradeTried.delete(k), 10 * 60000);
  generateCity(d, true).then(ok => { upgrading = null; if (!ok) again(); if (ok && (view === "plan" || view === "guide")) render(); }).catch(() => { upgrading = null; again(); });
}
if (typeof window !== "undefined") window.__kairouteUpgrading = () => upgrading;
// Test hook: as if the fuller guide for a city were being built right now (null: done), to check nothing comes off meanwhile.
if (typeof window !== "undefined") window.__kairouteGuideLoading = v => { upgrading = v || null; render(); return upgrading; };
if (typeof window !== "undefined") window.__kairouteSights = () => { ensureBuiltins(); const out = {}; trip.days.forEach(d => { const c = cityFor(d); if (!c || out[d.destination]) return; out[d.destination] = { builtin: !!c.builtin, sites: (c.sites || []).map(x => x.name + (x.quick ? " [quick]" : "")), farther: (c.farther || []).map(x => x.name), shown: allSites(c).map(showName) }; }); return out; }; // shown: names as the sights list prints them (English only)
if (typeof window !== "undefined") window.__kairouteThin = () => { ensureBuiltins(); return trip.days.map((d, i) => { const c = cityFor(d); return c ? i + " " + d.destination + ": " + (c.sites || []).filter(x => !x.quick).length + (c.builtin ? " builtin" : "") : null; }).filter(Boolean).join("\n"); };
// The schedule says plainly when you get to each place and when you leave it.
// A wait of this many minutes or more before a meal is free time where it is spent, never time standing at the restaurant
// (outside test 7b, Nov 23: up to 2 h 31 min "to spare before lunch" at 9:14 am). Class rule R-13.
const MEAL_FREE = 20; // Any shorter wait is said on the card ("3 min to spare before lunch at 12:00 pm"), however short: the card's start is never
// before the opening it shows (outside test 8d, Nov 24: Bruges lunch "ARRIVE 11:57 am" under "Open 12:00 pm").
function tcell(it) {
  const len = it.type === "meal" || it.type === "evening" ? (it.meal && it.meal.len) || 0 : it.type === "stop" || it.type === "fixed" ? (it.place && it.place.minutes) || 0 : 0;
  // A meal reached early shows the real arrival (leave + ride = arrive), and its card says the time to spare (card review,
  // Nov 22: lunch looked pinned to 11:45 am with the wait hidden). A dinner idea after the day is a time to go from, not a stop.
  // Lunch back on board is on the ship: its time, never a time to leave (the leave-by rows are the ones ashore).
  const ship = it.type === "meal" && it.place && it.place.onBoard;
  const arr = it.type === "start" ? null : it.type === "meal" && it.early > 0 && it.early < MEAL_FREE ? it.time - it.early : it.time, lv = it.type === "end" || it.type === "evening" || ship ? null : it.type === "start" ? it.time : it.time + len;
  if (it.type === "evening") return `<div class="time"><span class="ta">From</span><span class="tt">${fmt(Math.ceil(it.time / 15) * 15)}</span></div>`;
  return `<div class="time">${arr != null ? `<span class="ta">Arrive</span><span class="tt ar">${fmt(arr)}</span>` : ""}${lv != null && (arr == null || len >= 5) ? `<span class="ta">Leave</span><span class="tt lv">${fmt(lv)}</span>` : ""}</div>`;
}
function renderPlan(d) {
  const city = cityFor(d); rideSaid = new Set();
  // A day saved with what this version doesn't know asks for it first, guide or no guide (E170); with a guide the plan says it.
  if (!city) return `${dayHeading(d)}${busyBlock()}${errBlock(d)}${lostWhy(d) ? `<div class="card empty"><p>${esc(lostWhy(d))}</p><button class="btn" data-goto="trip">Edit this day</button></div>` : needsCity(d)}`;
  refillIfNeeded(d, city); if (!d.selected) seedPicks(d, city); crowdFor(city); fameFor(d, city); farEatsFor(city, d); upgradeThin(d, city);
  const plan = buildPlan(d); if (plan && !plan.error) { gCheck(plan, city); queueExtras(plan); writeSrcSights(plan, city); }
  // When the missing piece is a place the traveler can name here and there is nothing listed to tap, the question is the
  // one thing shown (say it once); otherwise each listed choice is a one-tap button.
  if (plan.error) { const ask = pierAsk(d, city), tapCh = pointChoices(d, city).length; return `${dayHeading(d)}${ask && !tapCh ? pierFormHTML(d) : planErrCard(d, plan) + (ask ? pierFormHTML(d) : "")}`; }
  let n = 0;
  const canDrag = plan.stops.filter(x => !x.place.along && !x.place.bonus).length > 1; // two or more stops: drag them into any order
  const cat = s => esc(String(s.category || "").replace(/^\w/, c => c.toUpperCase()));
  // Free time is the traveler's: the app adds nothing on its own, it names nearby sights that would still fit (Nov 18,
  // Richard: "I wouldn't do the suggested options. Just let them select to fill the spots"). It shows after the last
  // stop, before the ride back.
  // One quiet line, with the day's one "time left" figure and the one leave-by time (dayFacts); what would fit it is the
  // Choose sights list, never a second list here (outside review, Nov 20: the two lists disagreed).
  const F = dayFacts(d, plan), freeOn = F && F.left >= 30 && !(plan.dropped || []).length && !(plan.w && plan.w.straight); // straight to the ship: the time to spare is margin, not free time
  const freeCard = freeOn ? `<div class="tl freetime"><div class="time"><span class="ta">Until</span><span class="tt">${fmt(F.leaveBy)}</span></div><div class="rail"><div class="dot bonusdot">+</div></div><div class="what"><div class="nm">Free time: ${dur(F.left)}</div>
        <div class="sub">${F.fixed ? (noWayBack(plan, F) ? `Yours to spend as you like. Nothing is planned away from here, so leave in time from wherever you go: be back at ${esc(backWhere(d, plan))} by ${fmt(F.endBy)}.` : `Yours to spend as you like. ${freeWayBack(d, plan, F)}`) : "Yours to spend as you like."} <button type="button" class="linkbtn" data-goto="sites">See what fits</button></div></div></div>` : "";
  let freeShown = false;
  // Free time sits where it is spent: right after the last stop or meal, before the way back with its fixed steps
  // (collecting bags, a cable car's queue down) (screen check, Nov 22: free time printed after bags were collected).
  const freeAt = lastAshoreIdx(plan) + 1;
  // After the free time the way back follows on the clock: its rides and fixed steps start when the free time ends.
  const freeShift = freeOn && plan.items[freeAt] && KEngine.fin(plan.items[freeAt].time) && F.leaveBy > plan.items[freeAt].time ? F.leaveBy - plan.items[freeAt].time : 0;
  // Free time before a meal: the wait sits where it is spent, after the stop before it and before the way there.
  // On a ship, train or flight day every free-time row also names the day's leave-by (rule R-47, Dec 4: Mykonos free time
  // before lunch said only when to leave for lunch, not when to leave for the ship).
  const mealFree = (mi, it) => { const m = plan.items[mi]; if (!m || m.type !== "meal" || !(m.early >= MEAL_FREE) || m.place.onBoard || m.place.packed) return "";
    const lg = it && it.type === "travel" ? it.leg.min || 0 : 0, go = m.time - lg, from = plan.items.slice(0, mi).reverse().find(x => x.type !== "travel");
    const near = from && from.type !== "start" && from.place && from.place.name ? " near " + from.place.name : "";
    return `<div class="tl freetime mealwait"><div class="time"><span class="ta">Until</span><span class="tt">${fmt(go)}</span></div><div class="rail"><div class="dot bonusdot">+</div></div><div class="what"><div class="nm">Free time: ${dur(m.early)}</div><div class="sub">${esc(`Yours to spend as you like${near}. Leave by ${fmt(go)} for ${m.meal.label.toLowerCase()} at ${m.place.name}.`)}${F && F.fixed && KEngine.fin(F.leaveBy) ? ` <b>${esc(`Leave for ${deadlineWord(d)} by ${fmt(F.leaveBy)} at the latest.`)}</b>` : ""} <button type="button" class="linkbtn" data-goto="sites">See what fits</button></div></div></div>`; };
  // Free time before a stop that isn't open yet (R-52, never a silent gap: Dec 12 guide read of a live day, the clock
  // jumped from 1:57 pm to a museum opening at 4:00 pm with nothing said): the wait sits where it is spent, after the
  // stop before it and before the way there, and names when the door opens. The day's first stop waits for no row: the
  // day then starts later, and says so.
  const stopFree = (si, it) => { const s = plan.items[si]; if (!s || s.type !== "stop" || !(s.wait >= MEAL_FREE) || !plan.items.slice(0, si).some(x => x.type === "stop" || x.type === "meal" || x.type === "fixed")) return "";
    const lg = it && it.type === "travel" ? it.leg.min || 0 : 0, go = s.time - lg, from = plan.items.slice(0, si).reverse().find(x => x.type !== "travel");
    const near = from && (from.type === "stop" || from.type === "meal") && from.place && from.place.name ? " near " + from.place.name : "";
    return `<div class="tl freetime stopwait"><div class="time"><span class="ta">Until</span><span class="tt">${fmt(go)}</span></div><div class="rail"><div class="dot bonusdot">+</div></div><div class="what"><div class="nm">Free time: ${dur(s.wait)}</div><div class="sub">${esc(`Yours to spend as you like${near}. ${s.place.name} opens at ${fmt(s.time)}${lg ? `: leave by ${fmt(go)} to be there then` : ""}.`)}${F && F.fixed && KEngine.fin(F.leaveBy) ? ` <b>${esc(`Leave for ${deadlineWord(d)} by ${fmt(F.leaveBy)} at the latest.`)}</b>` : ""} <button type="button" class="linkbtn" data-goto="sites">See what fits</button></div></div></div>`; };
  const rows = plan.items.map((it0, idx) => {
    const it = freeShift && idx >= freeAt && it0.type !== "end" && it0.type !== "evening" ? Object.assign({}, it0, { time: it0.time + freeShift }) : it0;
    const pv = plan.items[idx - 1], nx = plan.items[idx + 1], rideIn = pv && pv.type === "travel" && pv.leg.mode !== "walk" && legKind(pv.leg), rideOut = nx && nx.type === "travel" && nx.leg.mode !== "walk" && legKind(nx.leg);
    const cls = `tl ${idx === 0 ? "first" : ""} ${idx === plan.items.length - 1 || it.type === "end" ? "last" : ""} ${rideIn ? "rin rin-" + rideIn : ""} ${rideOut ? "rout rout-" + rideOut : ""}`;
    if (it.type === "start") return `<div class="${cls}">${tcell(it)}<div class="rail"><div class="dot start">S</div></div><div class="what"><div class="nm">${esc(it.label)}</div>${planNote(it.place.note, plan) ? `<div class="sub">${esc(planNote(it.place.note, plan))}</div>` : ""}${plan.w.notes.map(t => planNote(t, plan)).filter(Boolean).map(t => `<div class="sub">${esc(t)}</div>`).join("")}</div></div>`;
    if (it.type === "travel") {
      const m = it.leg.mode, k = legKind(it.leg), freeHere = !freeShown && freeCard && idx === freeAt ? (freeShown = true, freeCard) : ""; // before the first of the rides back (to the pier, then the boat)
      return freeHere + mealFree(idx + 1, it) + stopFree(idx + 1, it) + `<div class="tl leg ${m} k-${k}${it.leg.choices ? " ridecho" : ""}" data-kind="${k}"><div class="time"></div><div class="rail"></div><div class="what">${legIcon(k)}<span>${it.leg.km < 0.1 ? "Next door" : `<b>${esc(it.leg.how)}</b> · ${dur(nx && nx.type === "end" ? rideShownMin(it.leg, it.time) : it.leg.min)} · ${distTxt(it.leg.km)}`}${rideDetail(it.leg, it.time, plan.w && plan.w.endBy, nx && nx.type === "end")}${it.leg.km < 0.1 ? "" : mapsGo(it.leg, pv && pv.place, nx && nx.place)}</span></div></div>`;
    }
    if (it.type === "fixed") return (!freeShown && freeCard && idx === freeAt ? (freeShown = true, freeCard) : "") + `<div class="${cls}">${tcell(it)}<div class="rail"><div class="dot fixed">H</div></div><div class="what">${it.free ? `<div class="nm">Free time until ${fmt(it.time + it.free)}</div><div class="sub">Breakfast, coffee or a last walk nearby. Then ${esc(it.place.name.replace(/^C/, "c"))} (${dur(it.bags)}).</div>` : `<div class="nm">${esc(it.place.name)}</div><div class="sub">${dur(it.place.minutes)}</div>`}</div></div>`;
    if (it.type === "meal") {
      const r = it.place, lbl = it.meal.label, mv = canDrag && !r.booked && !it.meal.booked;
      // Lunch back on board: the picks fill the time ashore, so lunch is a timed stop on the ship (no place to change).
      if (r.packed) return `<div class="${cls}">${tcell(it)}<div class="rail"><div class="dot meal">${lbl[0]}</div></div><div class="what"><div class="nm">${lbl}: ${esc(r.name)}</div><div class="sub">${esc(packedWords(r) + " · " + dur(it.meal.len))}</div></div></div>`;
      if (r.onBoard) return `<div class="${cls}">${tcell(it)}<div class="rail"><div class="dot meal">${lbl[0]}</div></div><div class="what"><div class="nm">${lbl}: ${esc(r.name)}</div><div class="sub">${esc("On the ship, once you're back · " + dur(it.meal.len))}</div></div></div>`;
      const toGo = !r.booked && it.meal.len <= 20, whyR = Object.assign({}, r, { why: mealWhy(r, plan.items, idx) });
      return (!(pv && pv.type === "travel") ? mealFree(idx, null) : "") + `<div class="${cls}"${mv ? ` data-meal="${esc(lbl)}"` : ""}>${tcell(it)}<div class="rail"><div class="dot meal">${lbl[0]}</div></div><div class="what">${mv ? dragHandle({ id: "meal:" + lbl, name: lbl }) : ""}
        <div class="nm">${toGo ? lbl + " to go" : it.meal.quick && !r.booked ? "Quick " + lbl.toLowerCase() : lbl}: ${esc(r.name)}</div>${it.early > 0 && it.early < MEAL_FREE ? `<div class="sub">${esc(dur(it.early))} to spare before ${lbl.toLowerCase()} at ${fmt(it.time)}</div>` : ""}${toGo ? `<div class="sub">The day is full: buy something to take away and eat on the way (about 20 min).</div>` : ""}${!r.generic && !r.booked && (r.openSpans || []).length ? `<div class="sub">Open ${esc(r.openSpans.map(([a, b]) => fmt(a) + "–" + fmt(b)).join(", "))}</div>` : ""}<div class="sub">${[r.booked ? "Your reservation" : "", r.cuisine, r.price, mealTag(r), dur(it.meal.len), r.generic || r.booked || r.hoursKnown !== false ? "" : "Hours not confirmed", lbl === "Lunch" && !r.booked && it.time > MEALS[0].to ? "Late lunch: check they still serve" : ""].filter(Boolean).map(esc).join(" · ")}</div>
        ${mealFacts(r)}${r.booked ? bookedLinks(lbl) : mealChangeLink(lbl, r) + mealMore(whyR, city, lbl)}</div></div>`;
    }
    if (it.type === "stop") {
      const s = it.place;
      if (s.along) return `<div class="${cls}">${tcell(it)}<div class="rail"><div class="dot quick"></div></div><div class="what"><button class="nm namebtn" data-open="${esc(s.id)}">On the way: ${esc(s.name)}</button><div class="sub">${esc(s.lookFor[0] || s.summary)}</div></div></div>`;
      if (s.bonus) return `<div class="${cls} optional">${tcell(it)}<div class="rail"><div class="dot bonusdot">+</div></div><div class="what">
        <button class="nm namebtn" data-open="${esc(s.id)}">Optional: ${esc(s.name)}</button><div class="sub">${dur(s.minutes)} · ${cat(s)}${s.mustSee ? " · Must-see" : ""}</div>
        <div class="sub bonus">${bonusWhy(pv)}</div>
        <div class="optacts"><button class="btn small" data-act="bonusadd" data-id="${esc(s.id)}">Add to my sights</button><button class="btn ghost small" data-act="bonusskip" data-id="${esc(s.id)}">Skip it</button></div></div></div>`;
      n++;
      return (!(pv && pv.type === "travel") ? stopFree(idx, null) : "") + `<div class="${cls}" data-stop="${esc(s.id)}">${tcell(it)}<div class="rail"><div class="dot">${n}</div></div><div class="what">${canDrag ? dragHandle(s) : ""}
        ${it.area ? `<div class="areahd">${esc(areaHead(it))}</div>` : ""}<button class="nm namebtn" data-open="${esc(s.id)}">${esc(s.areaRest ? "The rest of " + s.name : s.name)}</button><div class="sub">${dur(s.minutes)} · ${cat(s)}${s.mustSee ? " · Must-see" : ""}${s.unesco ? " · UNESCO" : ""}</div>${inclLine(s)}${lunchInLine(s)}
${partsList(s, it.time)}${stopLiveNotes(it, d)}</div></div>`;
    }
    if (it.type === "evening") {
      const r = it.place, lbl = it.meal.label;
      return `<div class="tl evening">${tcell(it)}<div class="rail"><div class="dot meal">${lbl[0]}</div></div><div class="what">
        <div class="nm">${it.booked || it.mine ? lbl + ": " + esc(r.name) : "Suggested dinner: " + esc(r.name)}</div>
        <div class="sub">${[it.booked ? "Your reservation" : "This evening, if you like", r.cuisine, r.price, it.leg ? (it.leg.km < 0.1 ? "next door" : dur(it.leg.min) + " " + (it.leg.mode === "walk" ? "walk" : "ride") + " from " + (it.near || "where you finish")) : ""].filter(Boolean).map(esc).join(" · ")}</div>
        ${it.late ? `<div class="banner warn">You'll reach it about ${dur(it.time - it.meal.from)} after your reservation. Remove a stop, or ask the restaurant for a later table.</div>` : ""}
        ${it.booked ? bookedLinks(lbl) : mealFacts(r) + mealChangeLink(lbl, r) + mealMore(r, city, lbl)}</div></div>`;
    }
    if (it.type === "end") {
      const spare = plan.endBy - plan.end;
      // Back at the ship said plainly: the time back, how long before all aboard, and the rule behind it.
      const getsIn = pv && pv.type === "travel" ? rideGetsIn(pv.leg) : null; // R-49 (E111): the ride's own arrival, not the end of its spare
      const byEnd = freeOn ? `<div class="time"><span class="ta">By</span><span class="tt ar">${fmt(F.endBy)}</span></div>` : tcell(getsIn != null && getsIn <= it.time ? Object.assign({}, it, { time: getsIn }) : it);
      return (freeShown ? "" : (freeShown = true, freeCard)) + `<div class="${cls}">${byEnd}<div class="rail"><div class="dot start">${it.place ? "E" : "✓"}</div></div><div class="what"><div class="nm">${esc(it.label)}</div>
      <div class="sub">${d.type === "port" && d.allAboard ? `The ship's official all aboard is ${fmt(shipToPort(d, d.allAboard))}. Kairoute plans you back at least ${dur(plan.w.buffer || 45)} before it.` :
        spare > 10 && !freeOn ? dur(spare) + " to spare." : ""}</div>
      ${(plan.w.notesEnd || []).map(t => `<div class="sub">${esc(t)}</div>`).join("")}${d.type === "departure" ? bookRideCard(d) : ""}</div></div>`;
    }
    return "";
  }).join("");
  // Picks are what the traveler picked (a pick inside an area visit counts too); stops the guide added on its own are
  // counted apart ("added"), so the Day plan and Choose sights always give the same number of picks.
  const sel = pickIds(plan, d), main = plan.stops.filter(s => !s.place.along && !s.place.bonus);
  const added = main.filter(s => sel.size && !sel.has(String(s.place.id))).length;
  const stopsN = new Set(main.filter(s => !sel.size || sel.has(String(s.place.id))).map(s => s.place.id).concat(plan.folded || [])).size, optN = plan.stops.filter(s => s.place.bonus).length + added;
  const L = DAY_LEN.find(x => x[0] === +d.hours), canLen = d.type === "land" || d.type === "arrival";
  // Heads-up: everything that needs a decision today, in one place above the schedule, most urgent first.
  const askOut = new Set(d.pendingOrder && orderNote(d, plan) ? d.pendingOrder.names : []), dropNow = plan.dropped.filter(s => !askOut.has(s.name)); // the order question already names those
  const heads = [
    grpDayCard(d, plan), orderNote(d, plan), readyBanner(d), mealSkipNote(d),
    boardCard(d, plan), boardEve(d),
    (b => b ? `<div class="livecard">${b}</div>` : "")(liveBanner(d, plan)),
    rideChangeBanner(d),
    plan.over ? `<div class="banner warn" role="alert">This plan runs ${dur(plan.end - plan.endBy)} past ${fmt(plan.endBy)}. Remove a stop with Choose sights, or change the times.</div>` : "",
    closedBanner(d, plan), liveOn(d) ? "" : bumpedNote(d), liveOn(d) ? "" : offListHTML(d),
    dropNow.length && !liveOn(d) ? `<div class="banner warn dropped"><span>${dropLine(d, plan, dropNow)}${estShip(d) ? ` The ship times here are estimated; your booking's real times may leave room.` : ""}</span>${estShip(d) && aiReady() ? `<button type="button" class="btn small ghost" data-act="shiptimes">Add ship times</button>` : ""}<button type="button" class="btn small" data-act="fitfix">Make it fit</button></div>` : "",
    (tc => tc ? `<div class="banner warn" role="alert">This day has ${dur(tc.ride)} of travel for ${dur(tc.see)} at the sights. Consider fewer far-apart stops, more hours, or splitting it over two days.</div>` : "")(travelCheck(plan)),
    plan.endBy - plan.start < 90 ? `<div class="banner warn">There isn't much time today, so keep it close: a coffee and one nearby sight at most.</div>` : "",
    weatherBanner(d, plan),
    estLine(d) ? `<div class="banner warn">${esc(estLine(d))}</div>` : "",
    (e => e ? `<div class="banner ok"><span>Leave at <b>${e.start}</b> instead of ${esc(d.startTime)} and ${e.fits.length ? `you also fit <b>${e.fits.map(esc).join(", ")}</b>` : "the day fits"}, back by ${e.end}. Earlier also means cooler weather, less traffic and fewer crowds.</span><button class="btn small" data-act="earlystart" data-v="${e.start}" data-h="${e.hours}">Leave at ${e.start}</button></div>` : "")(earlierStart(d, plan)),
    laterEndBanner(d, plan), elsewhereNote(plan),
    // A place nobody has opened before: its sights and travel guides take a minute or more to gather the first time (R-34;
    // outside test 8d, Nov 24: 1 to 3 minutes for a new city, about 5 for a trip of three new cities, with nothing said).
    // No spinner (a spinner gives way within 20 s, R-31): the ask itself ends after its tries (4 of 60 s), and the line goes
    // with it; never shown with no signal, and never without the place's name.
    (c => { const nm = c && (c.city || d.destination); return c && nm && String(nm).trim() && (typeof navigator === "undefined" || navigator.onLine !== false) && fameWait[keyOf(c.city)] && fameAsked[keyOf(c.city)] === true && !(upgrading && keyOf(upgrading) === keyOf(d.destination)) ? `<p class="banner" role="status">Gathering the sights and travel guides for ${esc(nm)}. The first time can take 1 to 3 minutes; this plan updates by itself.</p>` : ""; })(cityFor(d)),
    upgrading && keyOf(upgrading) === keyOf(d.destination) ? `<p class="banner" role="status"><span class="spinner"></span> Building a fuller guide for ${esc(d.destination)} in the background. This plan updates by itself in about two minutes.</p>` : "",
    suggestNow(d) ? `<p class="banner ok" id="suggestNote" role="status">${esc(suggestNow(d))} <button class="linkbtn" data-act="suggestok">OK</button></p>` : ""
  ].filter(Boolean).join("");
  const preview = !isToday(d) && cdPreview == null;
  const wxt = weatherTool(d, plan), wxChip = /wxchip/.test(wxt) ? wxt : "";
  // The map key lists only what today's map really shows (no "Hotel" on a cruise day).
// One deadline clock only: when the countdown shows, the "back on board" tile is left out (Richard, Nov 13).
  const cdHTML = countdownCard(d, plan), walkTile = plan.walkKm >= 0.15; // under about 0.1 mi of walking says nothing
  // Say it once (Richard, Dec 4: "a lot to take in"): when the last stop is done is the timeline's own last row, so the
  // strip shows it only as "back on board" on a ship day with no countdown in the head (the one deadline clock).
  const endTile = !cdHTML && d.type === "port";
  return `
  ${pageHead(d, plan, [], tourBtnHTML())}
  <div class="plangrid"><div class="plantop">
  ${fixedLine(d, plan)}${timedDay(d) ? backNoticeHTML() : ""}<div class="daysum n${(F.fixed ? 1 : 2) + (walkTile ? 1 : 0) + (endTile ? 1 : 0)}" role="group" aria-label="Today at a glance">
    ${F.fixed ? "" : canLen && hoursLimits(d, plan) ? `<div class="hrscell">${hoursTileHTML(d, plan, dur(F.len))}</div>` : `<div><b>${dayHoursText(F)}</b><span>${dur(F.len)}</span></div>`}
    <div><b>${stopsN}${optN ? " + " + optN : ""}</b><span>${stopsN === 1 ? "sight" : "sights"}${optN ? (added ? " + added by Kairoute" : " + optional") : ""}${plan.along.length && !optN ? ` · ${plan.along.length} on the way` : ""}</span></div>
    ${walkTile ? `<div><b>${distTxt(plan.walkKm)}</b><span>walking</span></div>` : ""}
    ${endTile ? `<div><b>${fmt(plan.end)}</b><span>back on board</span></div>` : ""}
    <div class="daytools"><div class="toolrow"><button class="btn ghost small" data-goto="sites">Choose sights</button>${gtBtnHTML()}
    <details class="moremenu planmore"><summary aria-label="More options for today">More</summary><div class="menupanel" role="menu">
      <div class="menugroup">Plan this day</div>
      <button class="menuitem" role="menuitem" data-act="suggesttour">✨ Suggest my tour</button>
      ${canDrag ? `<button class="menuitem" role="menuitem" data-act="tlview" data-v="${tlCompact() ? "full" : "compact"}">${tlCompact() ? "☰ Show full details" : "⠿ Change the order (drag the stops)"}</button>` : ""}
      ${d.type === "port" && !d.aboard ? `<button class="menuitem" role="menuitem" data-act="aboard">⚓ I'm staying on board today</button>` : ""}
      ${grpMenuHTML(d)}
      ${wxChip ? "" : wxt.replace('class="btn ghost small toggle"', 'class="menuitem toggle"').replace("<span>Rainy day</span>", "<span>Rainy day: plan indoor sights</span>")}
      ${preview ? `<button class="menuitem" role="menuitem" data-act="cdpreview">▶ Preview the day live</button>` : ""}
      <div class="menugroup">On the way</div>
      ${gmapsLink(plan) ? `<a class="menuitem" role="menuitem" href="${gmapsLink(plan)}" target="_blank" rel="noopener">🗺 Open in Google Maps</a>` : ""}
      ${camBtnHTML().replace('class="btn ghost small"', 'class="menuitem" role="menuitem"').replace("📷 What's this?", "📷 Identify a sight by photo")}
      <div class="menugroup">Meals</div>
      <button class="menuitem" role="menuitem" data-act="bookopen" data-meal="Lunch">🍽 ${(d.booked || {}).Lunch ? "Change my lunch reservation" : "I have a lunch reservation"}</button>
      <button class="menuitem" role="menuitem" data-act="bookopen" data-meal="Dinner">🍽 ${(d.booked || {}).Dinner ? "Change my dinner reservation" : "I have a dinner reservation"}</button>
    </div></details>${wxChip}</div></div>
  </div>
  ${canLen ? hoursEditHTML(d, plan) : ""}
  ${engine2Card(plan)}
  </div><div class="left pane" data-pane="map">
  <div class="mapbox">${mapSlot(plan, d, "plan")}
    <div class="maplegend">${legendHTML(plan)}</div>
  </div>
  <details class="card foldlist morefold"><summary>More about today</summary>
  <div class="actions"><button class="btn ghost small" data-act="printday">🖨 Print or save this day as PDF</button></div>
  ${checksCard(d, city, plan)}
  ${eventsCard(d, city, plan)}
  ${gxPlanCards(d, city, plan)}
  ${aiCan("askQuestions") ? `<details class="more askfold"><summary>Ask your guide about today</summary>${askBlock(null, "Ask about today: what to wear, where to get water, how to get tickets…")}</details>` : ""}
  <details class="more goodtoknow"><summary>Getting around, costs and local words</summary>
  ${gettingAround(city, plan)}
  ${budgetCard(plan, d)}
  ${basicsCard(city)}
  <p class="footnote">Times are estimates using a relaxed walking pace and typical taxi times. Check opening hours and book timed tickets for the big sights.</p>
  </details>
  </details>
  </div><div class="right pane" data-pane="sched">${heads ? `<div class="heads" role="region" aria-label="Heads-up for today">${heads}</div>` : ""}${bookFormHTML(d)}${mealFormHTML(d, plan)}<div class="card">${zoneNote(d)}${canDrag ? orderLine(d, plan) : ""}<div class="timeline${canDrag && tlCompact() ? " compact" : ""}">${rows}</div></div></div></div>`;
}
// "Why here" says only what is true of today (card review, Nov 22: "a short walk from Design Museum" on a day without the
// Design Museum; the line was written once for the whole city). A guide's own words stay; the city-wide line is replaced by
// the walk from the stop before on today's plan, or left out.
function mealWhy(r, items, idx) {
  const why = String(r.why || ""); if (!/^A real (place to eat|café|pub) a short walk from /.test(why)) return why;
  const ride = items[idx - 1], before = items[idx - 2];
  if (ride && ride.type === "travel" && ride.leg && ride.leg.mode === "walk" && before && before.type === "stop" && before.place && before.place.name)
    return ride.leg.km < 0.1 ? "Next door to " + before.place.name + ", your stop before." : "On your way: " + dur(ride.leg.min) + " walk from " + before.place.name + ", your stop before.";
  return "";
}
// A place to eat is called a local spot or popular with visitors only when a source says so (Nov 22 lunch audit: every place
// found on the map was labelled "Popular with visitors", with nothing behind it). A place found only on the map says that.
const mealTag = r => r.generic || r.booked ? "" : r.fromMap ? "On the map, no reviews checked" : r.kind === "local" && (r.why || r.top) ? "Local spot" : r.crowdTop ? "Popular with visitors" : "";
// A restaurant's at-a-glance facts on the Day plan: badges and the Google rating. Why it was chosen, the two
// alternatives and the traveler rating sit in a fold below.
function mealFacts(r) {
  if (r.generic) return "";
  const b = `${crowdBadge(r)}${r.top ? `<i class="badge">Local favorite</i>` : ""}${r.recommended ? `<i class="badge">Travelers recommend</i>` : ""}`, g = gLine(r);
  return b || g ? `<div class="sub mealfacts">${b}${g}</div>` : "";
}
function mealMore(r, city, lbl) {
  const why = String(r.why || "").replace(/\s*\(Wikivoyage\)\s*$/, "");
  // The other places to eat are in the Change lunch card (meal-change.js), one tap each, so they aren't listed here too.
  if (r.generic || (!why && !r.crowd)) { const st = r.generic ? "" : eatStars(r.name, city); return st ? `<details class="more mealmore"><summary>Rate ${esc(r.name)}</summary><div class="mealbox">${st}</div></details>` : ""; }
  return `<details class="more mealmore"><summary>${lbl === "Lunch" ? "Lunch" : lbl === "Dinner" ? "Dinner" : esc(lbl)}: why here</summary><div class="mealbox">${why ? `<span>${esc(why)}</span>` : ""}${r.crowd ? `<span class="crowd">${esc(crowdLine(r))}</span>` : ""}${eatStars(r.name, city)}</div></details>`;
}
const bookedLinks = lbl => `<div class="sub"><button class="link" data-act="bookopen" data-meal="${lbl}">Change</button> · <button class="link" data-act="bookremove" data-meal="${lbl}">Remove my reservation</button></div>`;

function hashN(s) { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; }
function postcardSVG(s) {
  const h = hashN(s.name), W = 640, H = 280, shapes = [];
  let x = 0, i = 0;
  while (x < W) {
    const bw = 30 + ((h >>> (i % 24)) % 50), bh = 50 + (((h * (i + 3)) >>> 0) % 120);
    shapes.push(`<rect x="${x}" y="${H - bh}" width="${bw}" height="${bh}" fill="var(--route)" opacity="${0.18 + (i % 3) * 0.08}"/>`);
    if (i % 4 === 1) shapes.push(`<path d="M${x} ${H - bh} L${x + bw / 2} ${H - bh - 26} L${x + bw} ${H - bh} Z" fill="var(--route)" opacity="0.3"/>`);
    x += bw + 2; i++;
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="${W}" height="${H}" fill="var(--route-soft)"/><circle cx="${120 + (h % 400)}" cy="90" r="44" fill="var(--meal)" opacity="0.35"/>${shapes.join("")}<rect y="${H - 8}" width="${W}" height="8" fill="var(--route)"/></svg>`;
}
function paras(t) { return String(t || "").split(/\n\s*\n|\n/).filter(x => x.trim()).map(p => `<p>${esc(p.trim())}</p>`).join(""); }
function stopCard(s, num, city, at) {
  const ready = aiReady(), dp = deeper[s.id], an = answers[s.id];
  const photos = `https://commons.wikimedia.org/w/index.php?search=${encodeURIComponent(s.name + " " + city.city)}&title=Special:MediaSearch&type=image`;
  return `<article class="stopcard" id="stop-${esc(s.id)}">
    <div class="stopbody"><div class="scmain">
      <div class="head stophead"><span class="stopnum">${s.along ? "•" : num || (s.bonus ? "+" : "•")}</span><div><h3>${esc(s.name)}</h3><p class="stopmeta">${[s.category ? String(s.category).replace(/^\w/, c => c.toUpperCase()) : (s.along ? "On the way" : ""), s.minutes ? dur(s.minutes) : "", s.mustSee ? "Must-see" : "", s.unesco ? "UNESCO World Heritage" : ""].filter(Boolean).map(esc).join(" · ")}</p>${localLine(s)}</div></div>
      <p class="lede">${esc(unitText(s.summary))}</p>
      ${s.parts && s.parts.length >= 2 ? `<div class="field partsbox"><span class="eyebrow">What's here, in walking order</span>${partsList(s, at, true)}</div>` : partsList(s, at)}
${quietOn(s) ? quietLine(s) : ""}<div class="audio"><button class="btn" data-play="${esc(s.id)}" data-label="${quietOn(s) ? "🎧 Play with earbuds" : "▶ Play audio guide"}">${quietOn(s) ? "🎧 Play with earbuds" : "▶ Play audio guide"}</button><span class="state" aria-live="polite"></span></div>
      ${voicePick(s)}${scriptSources(s)}
      ${s.scriptV && s.parts && s.parts.length ? "" : `<details class="story" id="story-${esc(s.id)}" open><summary>The story</summary><div class="guidetext">${paras(unitText(s.guide))}</div></details>`}
      </div><div class="scside">
      ${s.lookFor && s.lookFor.length ? `<div class="field"><span class="eyebrow">What to look for</span><ol class="lookfor">${s.lookFor.map(x => `<li><span>${esc(x)}</span></li>`).join("")}</ol></div>` : ""}
      ${picksBlock(s)}
      ${gxStopExtras(s, city)}
      ${srcNote(s)}
      ${(sc => s.photoTip || s.travelerTip || s.hours || s.tickets || sc || s.priceNote || s.web || (s.sources && s.sources.length) ? `<details class="more scmore"><summary>Hours, tickets and photo tips</summary><div class="scmorein">
      ${s.photoTip || s.travelerTip ? `<div class="tipsgrid">${s.photoTip ? `<p class="phototip"><b>Photo spot</b> ${esc(s.photoTip)} <a href="${photos}" target="_blank" rel="noopener">See photos</a></p>` : ""}${s.travelerTip ? `<p class="phototip"><b>From travelers</b> ${esc(unitText(s.travelerTip))}</p>` : ""}</div>` : ""}
      ${s.hours || s.tickets || sc || s.priceNote || s.web ? `<div class="before"><span class="eyebrow">Before you go</span>
        ${txt(s.hours) && txt(hoursText(s.hours)) ? `<div><b>Hours</b><span>${esc(hoursText(s.hours))}${txt(s.closed) ? " · " + esc(s.closed) : ""}</span></div>` : ""}
        ${s.priceNote ? `<div><b>Price</b><span>${esc(s.priceNote)}</span></div>` : ""}
        ${s.tickets ? `<div><b>Tickets</b><span>${esc(s.tickets)}${bookAhead(s) ? (L => L ? ` <a href="${esc(L.url)}" target="_blank" rel="noopener">${esc(L.label)} ↗</a>` : "")(tixFor(s, day())) : ""}</span></div>` : ""}
        ${sc ? `<div><b>Crowds</b><span>${esc(sc)}${s.crowds ? "" : ` <i class="ai-note">(your guide's advice)</i>`}</span></div>` : ""}
        ${s.access && P().access !== "none" ? `<div><b>Access</b><span>${esc(s.access)}</span></div>` : ""}
        ${s.web ? `<div><b>Website</b><span><a href="${esc(s.web)}" target="_blank" rel="noopener">Official site ↗</a></span></div>` : ""}
      </div>` : ""}
      ${s.sources && s.sources.length ? `<p class="ai-note">Checked against: ${s.sources.filter(x => x !== "map").map(esc).join(", ") || "the map"}${s.sources.includes("map") && s.sources.length > 1 ? " and the map" : ""}.</p>` : ""}
      </div></details>` : "")(s.crowds || judgedTip(s))}
      ${(() => { const tr = translations[s.id + "|" + P().lang]; const need = P().lang !== "English" && city.lang !== P().lang;
        return need ? (tr ? `<div class="guidetext" id="tr-${esc(s.id)}">${tr.text ? paras(tr.text) : `<p class="ai-note"><span class="spinner"></span> Translating…</p>`}</div>${tr.error ? `<p class="ai-note">${esc(tr.error)}</p>` : ""}` : (ready ? `<div><button class="btn ghost small" data-translate="${esc(s.id)}">Read it in ${esc(P().lang)}</button></div>` : "")) : ""; })()}
      ${dp ? `<div class="guidetext" id="deep-${esc(s.id)}">${dp.text ? paras(dp.text) : `<p class="ai-note"><span class="spinner"></span> Your guide is thinking…</p>`}</div>${dp.error ? `<p class="ai-note">${esc(dp.error)}</p>` : ""}` : ""}
      ${ready ? `<div class="actions">${aiCan("askQuestions") && (!dp || dp.error) ? `<button class="btn ghost small" data-deeper="${esc(s.id)}">Tell me more</button>` : ""}</div>
      ${aiCan("askQuestions") ? askBlock(s) : ""}` : ""}
      ${(j => `<details class="more scmore" ${j.rating || j.note || (j.photos || []).length ? "open" : ""}><summary>Your journal${j.rating ? " · " + "★".repeat(j.rating) : ""}</summary>${journalBlock(s)}</details>`)((trip.journal || {})[jKey(s)] || {})}
    </div></div>
  </article>`;
}
function renderGuide(d) {
  const city = cityFor(d);
  if (!city) return `${dayHeading(d)}${busyBlock()}${errBlock(d)}${needsCity(d)}`;
  refillIfNeeded(d, city); if (!d.selected) seedPicks(d, city); fameFor(d, city);
  const plan = buildPlan(d); queueExtras(plan);
  if (!plan || plan.error) return `${dayHeading(d)}${planErrCard(d, plan)}`;
  // One stop at a time: pick it from the stop list; Previous / Next walk the route.
  let n = 0;
  const stops = plan.items.filter(i => i.type === "stop").map(i => ({ s: i.place, t: i.time, num: i.place.along || i.place.bonus ? 0 : ++n })); // optional stops aren't numbered, same as the Day plan
  const at = Math.max(0, stops.findIndex(x => x.s.id === guideStop)), cur = stops[at], prv = stops[at - 1], nxt = stops[at + 1];
  const navBtn = (x, dir) => x ? `<button type="button" class="btn ${dir === "next" ? "" : "ghost"} small" data-jump="${esc(x.s.id)}">${dir === "next" ? "Next: " + esc(x.s.name) + " ›" : "‹ " + esc(x.s.name)}</button>` : "<span></span>";
  const cards = cur ? stopCard(cur.s, cur.num, city, cur.t) + `<div class="stopnav">${navBtn(prv, "prev")}${navBtn(nxt, "next")}</div>` : "";
  const jumps = stops.map(x => `<button type="button" class="chip ${x === cur ? "on" : ""}" data-jump="${esc(x.s.id)}" aria-pressed="${x === cur}"><b>${x.num || (x.s.bonus ? "+" : "•")}</b> ${x.s.bonus ? "Optional: " : ""}${esc(x.s.name)}</button>`).join("");
  // Same head as the Day plan (docs/design-rules.md): day name, the ship countdown, one main action. The stop list is the picker.
  return `${pageHead(d, plan, [gtBtnHTML(), camBtnHTML()], tourBtnHTML())}
    <div class="guidegrid"><div class="guideside pane" data-pane="side">
    ${jumps ? `<nav class="jumps" aria-label="Jump to a stop">${jumps}</nav>` : ""}</div>
    <div class="guidemain pane" data-pane="stories">${cards ? `<div class="stoplist">${cards}</div>` : guideNoStops(d, plan)}</div></div>`;
}
// A day with no sights in it (a boarding morning too short for one, a flight day) was a blank Guide with only
// "No stops planned for today" (Richard, Nov 18: "Embarkation day still has a blank screen"). The day still has
// its own steps, so the Guide walks through them: leave the hotel, collect the bags, the ride, and what to expect
// at the terminal, station or airport, with the same times and notes as the Day plan. On a day that ends at a
// ship, train or flight, "Choose sights" isn't offered as the main action: there may be no time for one.
function guideNoStops(d, plan) {
  const steps = plan.items.filter(it => it.type === "start" || it.type === "fixed" || (it.type === "end" && it.place));
  const leaving = steps.some(it => it.type === "end") && (plan.w.notesEnd || []).length;
  if (!leaving) return `<div class="card empty"><p>No stops planned for today.</p><button class="btn" data-goto="sites">Choose sights</button></div>`;
  const legBefore = it => { const k = plan.items.indexOf(it), pv = plan.items[k - 1]; return pv && pv.type === "travel" && pv.leg.km >= 0.1 ? pv.leg : null; };
  const row = it => {
    const leg = legBefore(it), nm = it.type === "fixed" && it.free ? `Free time until ${fmt(it.time + it.free)}` : it.type === "start" || it.type === "end" ? it.label : it.place.name;
    const notes = it.type === "start" ? (plan.w.notes || []) /* not the hotel's "walk to the old town" note: no sight fits today */ : it.type === "end" ? plan.w.notesEnd
      : it.free ? [`Breakfast, coffee or a last walk nearby. Then ${it.place.name.replace(/^C/, "c")} (${dur(it.bags)}).`] : [dur(it.place.minutes)]; // the Day plan's own lines
    return `<div class="card guidestep">${leg ? `<p class="tourleg ${leg.mode} k-${legKind(leg)}">${legIcon(legKind(leg))}<span>${esc(leg.how)} · ${dur(leg.min)} · ${distTxt(leg.km)}</span></p>` : ""}
      <div class="eyebrow">${it.type === "start" ? "Leave " : "Arrive "}${fmt(it.time)}</div><h3>${esc(nm)}</h3>
      ${notes.filter(Boolean).map(t => `<p class="sub">${esc(t)}</p>`).join("")}</div>`;
  };
  return `<div class="stoplist"><div class="card"><p>No sights fit in today before you go, so here is how the day runs.</p>
    <div class="actions"><button class="btn ghost small" data-goto="plan">Open the day plan</button><button class="btn ghost small" data-goto="sites">Choose sights</button></div></div>
    ${steps.map(row).join("")}</div>`;
}
// ---------- Tour mode ----------
function tourSteps(plan) {
  const steps = []; let leg = null;
  plan.items.forEach(it => {
    if (it.type === "travel") { leg = it.leg; return; }
    steps.push(Object.assign({}, it, { leg })); leg = null;
  });
  return steps;
}
function curTour(d) {
  if (!trip.tour || trip.tour.dayId !== d.id) trip.tour = { dayId: d.id, i: 0, phase: "at", arrivedAt: Date.now(), found: [], nudged: 0 };
  return trip.tour;
}
function stepName(st) { return st.type === "meal" ? st.meal.label + " at " + st.place.name : st.type === "start" || st.type === "end" ? st.label : st.place.name; }
function walkText(st, next2) {
  const leg = st.leg, nm = stepName(st);
  let t = leg ? `Next up: ${nm}. It's about ${dur(leg.min)} ${leg.mode === "walk" ? "on foot" : "by " + (leg.transit ? leg.how : leg.how.toLowerCase())}.` : `Next up: ${nm}.`;
  if (st.type === "stop" && st.place.summary) t += " " + st.place.summary;
  if (st.type === "stop" && st.place.along) t += " It's a quick one, right on your way.";
  if (st.type === "meal") t += " " + (st.place.why || "") + " Plan on about " + dur(st.meal.len) + ".";
  if (st.type === "stop" && (st.place.crowds || judgedTip(st.place))) t += "\n\nA tip: " + (st.place.crowds || judgedTip(st.place));
  if (next2 && next2.type === "stop" && next2.place.along) t += `\n\nOn the way, keep an eye out for ${next2.place.name}.`;
  return t;
}
function dirLink(from, to, leg) { return rideMapsUrl(leg, from, to); }
// R-53 (Richard, Dec 14: "1", the hand-off to the traveler's own maps): every ride on a plan opens, in one tap, the same
// ride in the traveler's Google Maps, from the ride's own two ends and by its own kind (a walk on foot, a taxi by road,
// a train, metro, tram, bus or boat by public transport), where the live departures are shown at no cost to Kairoute.
// Kairoute's plan, ride times and leave-by never depend on it: they are worked out here, with their safe margins (Rule #2).
const MAPS_MODE = { walk: "walking", car: "driving", taxi: "driving" };
function rideMapsUrl(leg, from, to) {
  const ok = p => p && KEngine.fin(p.lat) && KEngine.fin(p.lng) && !(p.lat === 0 && p.lng === 0), a = leg && ok(leg.from) ? leg.from : from, b = leg && ok(leg.to) ? leg.to : to;
  if (!ok(a) || !ok(b)) return "";
  const ll = p => p.lat.toFixed(5) + "," + p.lng.toFixed(5); if (ll(a) === ll(b)) return "";
  return `https://www.google.com/maps/dir/?api=1&origin=${ll(a)}&destination=${ll(b)}&travelmode=${MAPS_MODE[legKind(leg)] || "transit"}`;
}
const MAPS_WORD = { walk: "Walking route in Google Maps", car: "Route and traffic in Google Maps" };
function mapsGo(leg, from, to) { const u = rideMapsUrl(leg, from, to); if (!u) return ""; const k = legKind(leg);
  return `<span class="sub ridesub ridemaps"><a class="mapsgo" data-kind="${k}" href="${esc(u)}" target="_blank" rel="noopener">${MAPS_WORD[k] || "Departure times in Google Maps"}</a></span>`; }
// One map key, built from the rides really on today's map, shared by the Day plan and the Tour (outside review, Nov 20:
// the Tour's own key drew "Taxi or transit" in one colour while its map used the Day plan's colours).
function legendHTML(plan) {
  const tr = plan.items.filter(i => i.type === "travel" && i.leg.min > 0);
  const kinds = new Set(tr.map(i => legKind(i.leg)));
  return [...Object.keys(LEG_KINDS).filter(k => kinds.has(k)).map(k => `<span class="lk k-${k}" data-kind="${k}"><i class="k-${k}"></i>${legIcon(k)}${LEG_KINDS[k].label}</span>`),
    plan.items.some(i => i.type === "meal") ? `<span style="color:var(--meal)">● Meal</span>` : "", plan.items.some(i => i.type === "fixed") ? `<span style="color:var(--must)">■ Hotel</span>` : "",
    (plan.along || []).length ? `<span>● On the way</span>` : ""].join("");
}
// Tour map: the leg being walked stands out (the rest of the day stays faint), with the next stop and your blue dot.
function tourMap(plan, d, prev, st) {
  const data = mapPlanData(plan, d);
  let active = null;
  if (st && prev && prev.place && st.place) { const eq = (u, p) => Math.abs(u[0] - p.lng) < 1e-7 && Math.abs(u[1] - p.lat) < 1e-7; const i = data.legs.findIndex(l => eq(l.a, prev.place) && eq(l.b, st.place)); if (i >= 0) active = i; }
  const html = mapSlot(plan, d, "tour", { active, you: true, focus: st && st.place ? [[st.place.lng, st.place.lat].join()] : null });
  return `<div class="mapbox tourmap">${html}<div class="maplegend">${legendHTML(plan)}<span class="you"><b class="you-key">${YOU_PERSON}</b>You</span></div></div>`;
}
function renderTour(d) {
  const city = cityFor(d);
  if (!city) return `${dayHeading(d)}${busyBlock()}${errBlock(d)}${needsCity(d)}`;
  refillIfNeeded(d, city); if (!d.selected) seedPicks(d, city); fameFor(d, city);
  const plan = buildPlan(d); queueExtras(plan);
  if (!plan || plan.error) return `${dayHeading(d)}${planErrCard(d, plan)}`;
  const steps = tourSteps(plan), T = curTour(d);
  T.i = Math.min(T.i, steps.length - 1);
  const st = steps[T.i], prev = steps[T.i - 1], nxt = steps[T.i + 1];
  const stopsOnly = steps.filter(x => x.type === "stop" && !x.place.along);
  const stopNo = st.type === "stop" && !st.place.along ? stopsOnly.indexOf(steps.find((x, k) => k === T.i)) + 1 : 0;
  const pct = Math.round(T.i / Math.max(1, steps.length - 1) * 100);
  // One compact head row (docs/design-rules.md): where you are in the day, the back-to-the-ship countdown on ship,
  // train and flight days (the same one as on the Day plan), and the two small tools. Follow me sits just below.
  const head = `<div class="tourhead"><div class="tourwhere"><div class="eyebrow">Tour · ${esc(dayName(d))} · ${esc(fmtDate(d.date))}</div>
      <div class="tourbar"><i style="width:${pct}%"></i></div><div class="lede small">Step ${T.i + 1} of ${steps.length} · planned for ${fmt(st.time)}</div></div>
    ${countdownCard(d, plan)}${headActs([gtBtnHTML(), camBtnHTML(), `<button class="btn ghost small" data-act="tourexit">Exit tour</button>`])}</div>${followBar()}${groupBar()}`;
  let body = "";
  if (T.phase === "walk" && st.type !== "start") {
    const nm = stepName(st);
    body = `<div class="tourcard">
      <div class="eyebrow">${st.leg && st.leg.mode === "walk" ? "Walk to" : "Head to"}</div>
      <h2 class="tourtitle">${esc(nm)}</h2>
      ${st.leg ? `<p class="tourleg ${st.leg.mode} k-${legKind(st.leg)}">${legIcon(legKind(st.leg))}<span>${esc(st.leg.how)} · ${dur(st.leg.min)} · ${distTxt(st.leg.km)}</span></p>` : ""}
      <p class="lede">Arrive around ${fmt(st.time)}.</p>
      ${tourMap(plan, d, prev, st)}
      ${nxt && nxt.type === "stop" && nxt.place.along ? `<div class="banner">On the way: <b>${esc(nxt.place.name)}</b>. ${esc(nxt.place.lookFor[0] || "")}</div>` : ""}
      <div class="audio"><button class="btn ghost" data-play="walk:${T.i}" data-label="▶ Hear what's next">▶ Hear what's next</button><span class="state" aria-live="polite"></span></div>
      <div class="actions tourmain">
        ${prev && prev.place && KEngine.fin(prev.place.lat) && KEngine.fin(prev.place.lng) && st.place && KEngine.fin(st.place.lat) && KEngine.fin(st.place.lng) && dirLink(prev.place, st.place, st.leg) ? `<a class="btn ghost" href="${esc(dirLink(prev.place, st.place, st.leg))}" target="_blank" rel="noopener">Directions</a>` : ""}
        <button class="btn bigbtn" data-act="tourhere">I'm here</button>
      </div></div>`;
  } else if (st.type === "start") {
    body = `<div class="tourcard"><div class="eyebrow">Good morning</div><h2 class="tourtitle">${esc(st.label)}</h2>
      <p class="lede">${!stopsOnly.length && (plan.w.notesEnd || []).length ? ("No sights fit in today before you go, so here is each step of the way." + (dayFacts(d, plan) && dayFacts(d, plan).fixed ? " The countdown above says when to leave." : "")): `Today: ${stopsOnly.length} stop${stopsOnly.length === 1 ? "" : "s"}${plan.meals.length ? ", " + plan.meals.map(m => esc(m.name)).join(" and ") + " to eat" : ""}, about ${distTxt(plan.walkKm)} on foot.${dayFacts(d, plan) && dayFacts(d, plan).fixed ? " The countdown above says when to leave." : ""}`}</p>
      ${tourMap(plan, d, null, null)}
      <ol class="tourlist">${stopsOnly.map(x => `<li>${fmt(x.time)} · ${esc(x.place.name)}</li>`).join("")}</ol>
      <div class="audio"><button class="btn ghost" data-play="intro:${d.id}" data-label="▶ Hear today's plan">▶ Hear today's plan</button><span class="state" aria-live="polite"></span></div>
      <div class="actions tourmain"><button class="btn bigbtn" data-act="tournext">Let's go</button></div></div>`;
  } else if (st.type === "end") {
    const rated = steps.filter(x => x.type === "stop" && ((trip.journal || {})[jKey(x.place)] || {}).rating).length;
    body = `<div class="tourcard"><div class="eyebrow">That's the day</div><h2 class="tourtitle">${esc(st.label)}</h2>
      <p class="lede">${stopsOnly.length ? `You saw ${stopsOnly.length} stop${stopsOnly.length > 1 ? "s" : ""}. ${rated ? "You rated " + rated + " of them." : "Rate them in your journal while it's fresh."}` : (plan.w.notesEnd || []).map(esc).join(" ")}</p>
      <div class="actions tourmain"><button class="btn" data-goto="journal">${trip.days[trip.active + 1] ? "Open the journal" : "Make my memory video"}</button>${trip.days[trip.active + 1] ? `<button class="btn ghost" data-act="tourtomorrow">Next day: ${esc(trip.days[trip.active + 1].destination)}</button>` : ""}</div></div>`;
  } else if (st.type === "meal") {
    const r = st.place;
    body = `<div class="tourcard"><div class="eyebrow">${esc(st.meal.label)} · ${dur(st.meal.len)}</div><h2 class="tourtitle">${esc(r.name)}</h2>
      <p class="lede">${[r.cuisine, r.price, r.generic ? "" : r.kind === "local" ? "a local spot" : "popular with visitors"].filter(Boolean).map(esc).join(" · ")}</p>${r.crowdTop || r.crowd ? `<p class="badges">${crowdBadge(r)}<span class="crowd">${esc(crowdLine(r))}</span></p>` : ""}<p>${esc(r.why)}</p>${r.generic || r.booked ? "" : gLine(r)}
      ${r.generic ? "" : eatStars(r.name, cityFor(day()), "How was it? Rate it")}
      ${r.alts && r.alts.length ? `<p class="lede">Want something different, or it's full? Try ${r.alts.map(a => esc(a.name) + gMini(a) + (a.cuisine && a.cuisine !== "Restaurant" ? " (" + esc(a.cuisine) + ")" : "")).join(" or ")}.</p>` : ""}
      <p class="timeleft" id="tourLeft"></p>
      <div class="actions tourmain"><button class="btn bigbtn" data-act="tournext">${nxt ? "Next: " + esc(stepName(nxt)) : "Finish"}</button></div></div>`;
  } else if (st.type === "fixed") {
    body = `<div class="tourcard"><div class="eyebrow">Quick stop</div><h2 class="tourtitle">${esc(st.place.name)}</h2><p class="lede">About ${dur(st.place.minutes)}.</p>
      <div class="actions tourmain"><button class="btn bigbtn" data-act="tournext">Done, next: ${esc(nxt ? stepName(nxt) : "")}</button></div></div>`;
  } else {
    const s = st.place;
    const found = T.found || [];
    const pp = s.parts && partsOn(s).length >= 2 ? partPlan(s, st.time).list : null, pk = pp ? Math.min(T.part || 0, pp.length - 1) : 0, cp = pp && pp[pk];
    if (pp) body = `<div class="tourcard">
      <div class="tcmain"><div class="stophead"><span class="stopnum big">${stopNo}</span><div><h2 class="tourtitle">${esc(s.name)}</h2><p class="stopmeta">Part ${pk + 1} of ${pp.length}: <b>${esc(cp.p.name)}</b></p></div></div>
      <p class="timeleft" id="tourLeft"></p>
      <ol class="partsteps">${pp.map((x, i) => `<li class="${i < pk ? "done" : i === pk ? "on" : ""}">${i < pk ? "✓ " : ""}${esc(x.p.name)}</li>`).join("")}</ol>
      ${pk && cp.p.cue ? `<p class="tourleg walk">${legIcon("walk")}<span>${esc(cp.p.cue)}</span></p>` : ""}
      ${!pk && s.intro ? `<p class="lede">${esc(unitText(s.intro))}</p>` : ""}
      ${cp.p.stand ? `<p class="stand"><b>Stand here:</b> ${esc(cp.p.stand)}</p>` : ""}
      ${cp.wait ? `<p class="banner">⏱ ${esc(s.show.what)} at ${fmt(cp.time)}. Be in front of ${esc(cp.p.name)} by then.</p>` : ""}
      ${quietOn(s) ? quietLine(s) : ""}<div class="audio"><button class="btn bigplay" data-play="part:${esc(s.id)}:${cp.k}" data-label="${quietOn(s) ? "🎧 Play with earbuds" : "▶ Play this part"}">${quietOn(s) ? "🎧 Play with earbuds" : "▶ Play this part"}</button><span class="state" aria-live="polite"></span></div>
      ${voicePick(s)}
      <p class="guidetext">${esc(unitText(cp.p.guide))}</p>
      ${scriptSources(s)}
      ${cp.p.lookFor ? `<div class="field"><span class="eyebrow">Can you find it?</span><p>${esc(cp.p.lookFor)}</p></div>` : ""}
      ${pk + 1 === pp.length && s.wrap ? `<p class="lede">${esc(unitText(s.wrap))}</p>` : ""}
      ${s.show && s.show.what && !cp.wait ? `<p class="travelnote">⏱ ${esc(showLine(s, st.time))}</p>` : ""}</div>
      <div class="tcside">${s.scriptV ? "" : `<details class="more" id="story-${esc(s.id)}"><summary>The whole story of ${esc(s.name)}</summary><div class="guidetext" style="margin-top:8px">${paras(unitText(s.guide))}</div></details>`}
      ${journalBlock(s)}</div>
      <div class="actions tourmain">${pk + 1 < pp.length ? `<button class="btn bigbtn" data-act="tourpart">Next part: ${esc(pp[pk + 1].p.name)}</button>` : `<button class="btn bigbtn" data-act="tournext">${nxt ? "Next: " + esc(stepName(nxt)) : "Finish"}</button>`}</div>
    </div>`;
    else body = `<div class="tourcard">
      <div class="tcmain"><div class="stophead"><span class="stopnum big">${s.along ? "•" : stopNo}</span><div><h2 class="tourtitle">${esc(s.name)}</h2><p class="stopmeta">${esc(String(s.category || "").replace(/^\w/, c => c.toUpperCase()))}</p>${localLine(s)}</div></div>
      ${walkWorthy(s, city) && !(s.extrasV >= EXTRAS_V) && extrasAsked[keyOf(city.city) + "|" + s.id] ? `<p class="ai-note"><span class="spinner"></span> Your guide is planning the walk-through, point by point. The story below plays meanwhile.</p>` : ""}
      <p class="timeleft" id="tourLeft"></p>
${quietOn(s) ? quietLine(s) : ""}
      <div class="audio"><button class="btn bigplay" data-play="${esc(s.id)}" data-label="${quietOn(s) ? "🎧 Play with earbuds" : "▶ Play the story"}">${quietOn(s) ? "🎧 Play with earbuds" : "▶ Play the story"}</button><span class="state" aria-live="polite"></span></div>
      ${s.lookFor && s.lookFor.length ? `<div class="field"><span class="eyebrow">Can you find these?</span>
        <div class="finds">${s.lookFor.map((x, k) => `<button class="find ${found.includes(k) ? "on" : ""}" data-find="${k}"><span class="fk">${found.includes(k) ? "✓" : k + 1}</span><span>${esc(x)}</span></button>`).join("")}</div></div>` : ""}</div>
      <div class="tcside">${picksBlock(s)}
      ${gxStopExtras(s, city, true)}
      ${srcNote(s)}
      ${s.photoTip ? `<p class="phototip"><b>Photo spot:</b> ${esc(s.photoTip)}</p>` : ""}
      <details class="more" id="story-${esc(s.id)}" ${quietOn(s) ? "open" : ""}><summary>Read the story</summary><div class="guidetext" style="margin-top:8px">${paras(unitText(s.guide))}</div></details>
      ${aiCan("askQuestions") ? askBlock(s) : ""}
      ${journalBlock(s)}</div>
      <div class="actions tourmain"><button class="btn bigbtn" data-act="tournext">${nxt ? "Next: " + esc(stepName(nxt)) : "Finish"}</button></div>
    </div>`;
  }
  return head + body;
}
function introText(d, plan) {
  const steps = tourSteps(plan).filter(x => x.type === "stop" && !x.place.along);
  return `Welcome to ${plan.city.city}. Here's the plan for today. ` + steps.map((x, k) => (k === steps.length - 1 && k ? "and finally, " : "") + x.place.name).join(", ") + "." +
    (plan.meals.length ? ` We'll stop for ${plan.meals.map(m => m.name).join(" and ")} along the way.` : "") +
    (F => d.type === "port" && F ? ` All aboard is at ${fmt(F.allAboard != null ? F.allAboard : toMin(d.allAboard))}. Your plan has you back at the ship by ${fmt(F.endBy)}; the ship's time is the one that counts.` : ` We should be done around ${fmt(plan.end)}.`)(dayFacts(d, plan)) + " Whenever you're ready, let's go.";
}
function tickTour() {
  const d = day(); if (view !== "tour" || !trip.tour) return;
  const plan = buildPlan(d); if (!plan || plan.error) return;
  const steps = tourSteps(plan), T = trip.tour, st = steps[T.i]; if (!st) return;
  const el = document.getElementById("tourLeft");
  if (el && T.phase === "at" && (st.type === "stop" || st.type === "meal")) {
    const planned = st.type === "meal" ? st.meal.len : st.place.minutes;
    const left = planned - (Date.now() - T.arrivedAt) / 60000;
    const nxt = steps[T.i + 1];
    el.textContent = left > 0 ? `About ${dur(Math.ceil(left))} left here${nxt ? ", then " + stepName(nxt) : ""}.` : `Time to move on${nxt ? " to " + stepName(nxt) : ""}.`;
    el.className = "timeleft" + (left <= 10 ? " soon" : "");
    if (left <= 10 && left > 0 && T.nudged < 1 && planned > 15) { T.nudged = 1; save(); if (!speakingId && !quietHold(st.place)) speakText("nudge", `About ten more minutes here${nxt ? ", then " + stepName(nxt) : ""}.`); }
    if (left <= 0 && T.nudged < 2) { T.nudged = 2; save(); if (!speakingId && !quietHold(st.place)) speakText("nudge", `Time to move on${nxt ? ". Next up, " + stepName(nxt) : ""}.`); }
  }

}
// ---------- Follow me: GPS moves the tour along ----------
let geoWatch = null, geoPoll = null, geoState = "off", geoPos = null, geoMsg = "";
const ARRIVE_KM = 0.06;
function arriveHere(auto) {
  stopAudio(); const T = trip.tour; if (!T) return;
  T.phase = "at"; T.arrivedAt = Date.now(); T.nudged = 0; T.auto = !!auto; T.part = 0; save(); render(); toTop();
  const st = tourSteps(buildPlan(day()))[T.i];
  if (st && st.type === "stop" && !quietHold(st.place)) { const pp = st.place.parts && partsOn(st.place).length >= 2 ? partPlan(st.place, st.time).list : null; if (pp) speakText("part:" + st.place.id + ":" + pp[0].k, partSpeech(st.place, pp[0].k, true)); else speakSite(st.place); }
}
function toggleFollow() {
  if (geoWatch != null) { if (keepAwake) keepAwake.allowSleep().catch(() => {}); try { navigator.geolocation.clearWatch(geoWatch); } catch (e) {} geoWatch = null; clearInterval(geoPoll); geoPoll = null; geoState = "off"; geoMsg = ""; renderGuideOnly(); return; }
  if (!navigator.geolocation) { geoState = "unavailable"; geoMsg = "This device or window can't share your location. Tap I'm here when you arrive."; renderGuideOnly(); return; }
  geoState = "asking"; geoMsg = "Asking for your location…"; renderGuideOnly();
  if (keepAwake) keepAwake.keepAwake().catch(() => {});
  try {
    geoWatch = navigator.geolocation.watchPosition(onGeo, err => {
      if (err && err.code !== 1 && geoWatch != null) { if (geoState !== "on") { geoMsg = "Looking for a GPS signal… You can tap I'm here meanwhile."; renderGuideOnly(); } return; }
      if (geoWatch != null) try { navigator.geolocation.clearWatch(geoWatch); } catch (e) {}
      geoWatch = null; clearInterval(geoPoll); geoPoll = null; geoState = "unavailable";
      geoMsg = err && err.code === 1 ? "Location is blocked in this window. The full Kairoute app will ask for it. For now, tap I'm here when you arrive." : "Couldn't find your location. Tap I'm here when you arrive.";
      renderGuideOnly();
    }, { enableHighAccuracy: true, maximumAge: 10000, timeout: 30000 });
    // Some browsers throttle watchPosition; a gentle poll keeps arrival detection moving.
    geoPoll = setInterval(() => { if (geoWatch != null) navigator.geolocation.getCurrentPosition(onGeo, () => {}, { enableHighAccuracy: true, maximumAge: 4000, timeout: 10000 }); }, 5000);
  } catch (e) { geoState = "unavailable"; geoMsg = "Location isn't available here. Tap I'm here when you arrive."; renderGuideOnly(); }
}
function onGeo(pos) {
  geoPos = { lat: pos.coords.latitude, lng: pos.coords.longitude, acc: pos.coords.accuracy, at: Date.now() };
  placeYou();
  const first = geoState !== "on"; geoState = "on"; geoMsg = "";
  const T = trip.tour; if (view !== "tour" || !T) { if (first) renderGuideOnly(); return; }
  const st = tourSteps(buildPlan(day()))[T.i];
  const target = st && st.place && KEngine.fin(st.place.lat) ? st.place : null;
  const km = target ? hav(geoPos, target) : null;
  if (T.phase === "walk" && km != null && km <= Math.max(ARRIVE_KM, Math.min(0.12, (geoPos.acc || 0) / 1000))) { arriveHere(true); return; }
  if (T.phase === "at" && st && st.type === "stop" && st.place.parts && partsOn(st.place).length >= 2) { const pp = partPlan(st.place, st.time).list, nx = pp[(T.part || 0) + 1];
    if (nx && KEngine.fin(nx.p.lat) && hav(geoPos, nx.p) <= Math.max(0.025, Math.min(0.05, (geoPos.acc || 0) / 1000)) && (!speakingId || !String(speakingId).startsWith("part:"))) { tourPart(true); return; } }
  if (first) renderGuideOnly();
  const el = document.getElementById("geoDist");
  if (el && km != null) el.textContent = distTxt(km, true) + " to go";
}
// The next part of a big stop: by a tap, or by GPS when the traveler is standing at it.
function tourPart(auto) {
  const T = trip.tour; if (!T) return; const st = tourSteps(buildPlan(day()))[T.i]; if (!st || !st.place || !st.place.parts) return;
  const pp = partPlan(st.place, st.time).list; if ((T.part || 0) + 1 >= pp.length) return;
  stopAudio(); T.part = (T.part || 0) + 1; save(); render(); if (!auto) toTop();
  const x = pp[T.part]; if (quietHold(st.place)) return; speakText("part:" + st.place.id + ":" + x.k, partSpeech(st.place, x.k, false));
}
// Follow me keeps its own row under the tour's head, always there, so its message (asking, no signal, the distance) never
// makes a row appear while the traveler is reading (rule R-28). Dec 5: with Follow me moved into the head, the release
// gate's every-button walk saw the Tour jump under the finger after "Hear what's next"; the row is back as before.
function followBar() {
  const on = geoState === "on" || geoState === "asking";
  return `<div class="follow"><button class="btn ${on ? "" : "ghost"} small" data-act="follow" aria-pressed="${on}">📍 Follow me: ${on ? "On" : "Off"}</button>
    <span class="lede">${geoState === "on" ? `The story starts by itself when you arrive. <b id="geoDist"></b>` : esc(geoMsg || "Turn on to start each story automatically when you arrive.")}</span></div>`;
}
function startTourTimer() { if (tourTimer) clearInterval(tourTimer); tickTour(); tourTimer = setInterval(tickTour, 15000); }
function renderGuideOnly() { if (view === "guide" || view === "tour") { redrawStill(); } }

// ---------- Events ----------
function readForm() {
  const d = day(), g = id => document.getElementById(id), v = id => (g(id) ? g(id).value : null);
  if (!g("dayForm")) return;
  const tt = g("f-triptext"); if (tt) tripText = tt.value;
  const newDest = v("f-dest").trim(), newEvent = g("f-event") ? v("f-event").trim() : d.event;
  if (newDest !== d.destination || newEvent !== d.event) {
    d.destination = newDest; d.event = newEvent;
    const key = keyOf(newDest) + (newEvent ? "|" + keyOf(newEvent) : "");
    d.cityKey = cities[key] ? key : (!newEvent && cities[keyOf(newDest)] ? keyOf(newDest) : null);
    d.selected = null; d.pointIdx = 0; delete d.pointPicked;
  }
  const nd = v("f-date"); if (nd && nd !== d.date) delete d.dateLost; // a date chosen: the unreadable one saved is gone (E170)
  d.date = nd || d.date;
  // Times the traveler types in are their real ones (from the booking): the day is no longer an estimate.
  const was = [d.time, d.portArrive, d.allAboard].join("|");
  if (g("f-time")) { if (d.time !== v("f-time")) delete d.nightDep; d.time = v("f-time"); } // a new time: asked again if it's in the small hours
  if (g("f-parr")) d.portArrive = v("f-parr");
  if (g("f-aboard") && g("f-aboard").type === "time") d.allAboard = v("f-aboard");
  if (d.estimated && ([d.time, d.portArrive, d.allAboard].join("|") !== was || (g("f-confirm") && g("f-confirm").checked))) delete d.estimated;
  if (g("f-start")) d.startTime = v("f-start") || "09:00";
  if (g("f-hours")) d.hours = Math.max(1, Math.min(14, parseFloat(v("f-hours")) || 8));
  // The pier the day is planned from when nothing was picked (data-auto) stays unpicked when left as it is; another one
  // chosen there is the traveler's pick, also the first listed one (E194 review).
  if (g("f-point")) { const el = g("f-point"), nv = +v("f-point"), auto = el.dataset.auto != null && el.dataset.auto !== "" ? +el.dataset.auto : null;
    if (nv >= 0 && nv !== auto) { if (el.dataset.ask === "1" || auto != null) d.pointPicked = true; d.pointIdx = nv; } }
  if (g("f-tender")) d.tender = g("f-tender").checked;
  if (g("f-return")) d.returnToStart = g("f-return").checked;
  if (g("f-along")) d.alongWay = g("f-along").checked;
  if (g("f-fill")) d.fillTime = g("f-fill").checked;
  if (g("f-lodging")) {
    const lk = cityKeyFor(d) || keyOf(d.destination);
    const sel = v("f-lodging"), cur = trip.lodging[lk] || {};
    if (sel === "custom") {
      const nm = g("f-lname") ? v("f-lname").trim() : (cur.name || "");
      const same = cur.idx === "custom" && (cur.typed || cur.name) === nm;   // the found place stays while the words typed are unchanged
      trip.lodging[lk] = same ? cur : { idx: "custom", name: nm, ll: null };
    } else trip.lodging[lk] = { idx: +sel };
  }
}
function edited() { trip.sample = false; }
// Open a trip on today's day when the trip is under way.
function jumpToToday(t) { const i = t.days.findIndex(x => isToday(x)); if (i >= 0) t.active = i; }
// Sights list: a tap on a card opens it (one at a time), the tick box picks.
document.addEventListener("click", e => {
  if (e.target.closest && e.target.closest('[data-act="sortagain"]')) { pickFrozen = null; render(); toTop(); e.stopImmediatePropagation(); return; }
  if (e.target.closest && e.target.closest('[data-act="cardclose"]')) { openCard = null; document.querySelectorAll("#view .site.open").forEach(x => x.classList.remove("open")); cardSheet(); e.stopImmediatePropagation(); return; } // the one tap that re-sorts the list
  const c = e.target.closest && e.target.closest("#view .site[data-card]");
  if (!c || e.target.closest("input, button, a, select, .partpick")) return;
  e.preventDefault(); toggleCard(c);
});
document.addEventListener("click", e => {
  const t = e.target.closest("button, a"); if (!t) return;
  if (t.dataset.view) { if (view === "trip") readForm(); view = t.dataset.view; aiError = ""; save(); renderKeep(); toTop(); return; }
  if (t.dataset.day != null && !t.dataset.act) { const fromPin = !!t.closest(".dayrow.pinned"); if (view === "trip") readForm(); trip.active = +t.dataset.day; aiError = ""; cdPreview = null; cdWhere = null; cdSpoken = false; stopAudio(); save(); renderKeep();
    if (fromPin) toTop(); // picked from the pinned strip: start the new day from its top
    if (t.classList.contains("itrow") && innerWidth < 800) { const f = document.getElementById("dayForm"); if (f) f.scrollIntoView({ block: "start" }); }
    return; }
  if (t.dataset.readahead) { trip.active = +t.dataset.readahead; view = "guide"; guideStop = null; save(); render(); toTop(); return; }
  if (t.dataset.setsec) { view = "settings"; setSec = t.dataset.setsec; resetAsk = false; render(); toTop(); return; }
  if (t.dataset.jump) { guideStop = t.dataset.jump; render(); const gm = document.querySelector("#view .guidemain"); if (gm) { gm.scrollTop = 0; if (gm.getBoundingClientRect().top < 0) gm.scrollIntoView({ block: "start" }); } return; }
  if (t.dataset.goto) { view = t.dataset.goto; renderKeep(); toTop(); return; }
  if (t.dataset.act === "savekey") { const k = ((document.getElementById("aikey") || {}).value || "").trim(); if (k) { try { localStorage.setItem(KEY_STORE, k); } catch (e) {} sample = webSample; } render(); return; }
  if (t.dataset.act === "clearkey") { try { localStorage.removeItem(KEY_STORE); } catch (e) {} if (!(cl && cl.use)) sample = freeAI ? freeSample : null; render(); return; }
  if (t.dataset.hrs) { readForm(); const d = day(); d.hours = +t.dataset.hrs; if (!d.ownList && !(d.mine || []).length) d.selected = null; edited(); save(); render(); return; } // the traveler's own picks stay (a shorter day asks first)
  if (t.dataset.mode) { readForm(); day().mode = t.dataset.mode; delete day().modeLost; day().pointIdx = 0; delete day().pointPicked; edited(); save(); render(); return; }
  if (t.dataset.style) { readForm(); trip.style = t.dataset.style; save(); render(); return; }
  if (t.dataset.chg) { const el = document.getElementById("chgText"); if (el) { el.value = t.dataset.chg; changeText = t.dataset.chg; el.focus(); } return; }
  if (t.dataset.filter) { siteFilter = t.dataset.filter; render(); return; }
  if (t.dataset.open) { view = "guide"; guideStop = t.dataset.open; render(); toTop(); return; }
  if (t.dataset.find != null) { const T = trip.tour; const k = +t.dataset.find; T.found = T.found || []; T.found = T.found.includes(k) ? T.found.filter(x => x !== k) : [...T.found, k]; save(); renderGuideOnly(); return; }
  if (t.dataset.play) {
    if (voyPlay(t.dataset.play)) return; // the sea-day briefings and stories
    const id = t.dataset.play, plan = buildPlan(day());
    const qs = playSite(id);
    if (qs && quietHold(qs) && speakingId !== id) {
      if (!window.confirm("Quiet place: earbuds in?\n\nTap OK to play through your earbuds, or Cancel to read the story instead.")) { const st = document.getElementById("story-" + qs.id); if (st) { st.open = true; st.scrollIntoView({ block: "start", behavior: "smooth" }); } return; }
      earbudsOkUntil = Date.now() + 45 * 60000; // asked once, then trusted for the next 45 minutes
    }
    if (id.startsWith("walk:")) { const steps = tourSteps(plan), i = +id.slice(5); speakText(id, walkText(steps[i], steps[i + 1])); return; }
    if (id.startsWith("intro:")) { speakText(id, introText(day(), plan)); return; }
    if (id.startsWith("part:")) { const [, sid, k] = id.split(":"), ps = allSites(cityFor(day())).find(x => x.id === sid); if (ps && ps.parts) speakText(id, partSpeech(ps, +k, false)); return; }
    const s = allSites(cityFor(day())).find(x => x.id === id); if (s) speakSite(s); return;
  }
  if (t.dataset.deeper) { const city = cityFor(day()); const s = allSites(city).find(x => x.id === t.dataset.deeper); if (s) goDeeper(s, city); return; }
  if (t.dataset.app) { if (t.dataset.app === "guide" && speakingId === "voice-sample") stopAudio(); appSet[t.dataset.app] = t.dataset.v; saveAppSet(); render(); return; }
  if (t.dataset.pref) {
    const k = t.dataset.pref, v = t.dataset.v; trip.prefs = P();
    if (k === "interest") { const on = !trip.prefs.interests.includes(v); trip.prefs.interests = on ? [...trip.prefs.interests, v] : trip.prefs.interests.filter(x => x !== v); if (v === "churches") { if (on) delete trip.prefs.noChurches; else trip.prefs.noChurches = true; } }
    else { trip.prefs[k] = v; if (k === "access" && (v === "limited" || v === "wheelchair")) trip.prefs.walk = "low"; }
    if (k === "interest" || k === "religious") { dropUnwanted(); trip.prefsSeen = prefsSig(); }
    save(); render(); return;
  }
  if (t.dataset.wimgdel != null) { readWiz(); wiz.images.splice(+t.dataset.wimgdel, 1); render(); return; }
  if (t.dataset.mic) { listenAsk(t.dataset.mic); return; }
  if (t.dataset.playAns) { const pa = allSites(cityFor(day())).find(x => x.id === t.dataset.playAns); if (pa && quietOn(pa) && speakingId !== "ans:" + t.dataset.playAns && Date.now() > earbudsOkUntil) { if (!window.confirm("Quiet place: earbuds in?")) return; earbudsOkUntil = Date.now() + 45 * 60000; }
    const a = answers[t.dataset.playAns]; if (a && a.text) speakText("ans:" + t.dataset.playAns, a.text); renderGuideOnly(); return; }
  if (t.dataset.act === "asknoticeok") { askNotice = ""; render(); return; }
  if (t.dataset.ridekey) { if (!t.classList.contains("on")) switchRide(t.dataset.ridekey, t.dataset.rideval); redrawStill(); return; }
  if (t.dataset.act === "rideforce" && rideNotice && rideNotice.force) { switchRide(rideNotice.key, rideNotice.force, true); redrawStill(); return; }
  if (t.dataset.act === "ridechangeok") { const d = day(); if (d) { delete d.rideChange; save(); } redrawStill(); return; }
  if (t.dataset.act === "rideundo" && rideNotice) { if (rideNotice.undo === "") delete trip.legModes[rideNotice.key]; else trip.legModes[rideNotice.key] = rideNotice.undo; rideNotice = null; save(); redrawStill(); return; }
  if (t.dataset.act === "coachnext") { coachStep++; if (coachStep >= coachSlides().length) coachDone(); render(); return; }
  if (t.dataset.act === "coachskip") { coachDone(); render(); return; }
  if (t.dataset.act === "coachreplay") { coachStep = 0; view = "lobby"; render(); return; }
  if (t.dataset.act === "bonusadd") { const d = day(); if (!addPick(d, t.dataset.id, true)) return; d.selected = [...new Set([...(d.selected || []), t.dataset.id])]; d.skipBonus = (d.skipBonus || []).filter(x => x !== t.dataset.id); save(); render(); return; }
  if (t.dataset.act === "bonusskip") { const d = day(); d.skipBonus = [...new Set([...(d.skipBonus || []), t.dataset.id])]; save(); render(); return; }
  if (t.dataset.act === "cutok") { const d = day(); d.cutOk = true; delete d.pendingCut; save(); render(); return; }
  if (t.dataset.act === "cutkeep") { const d = day(), c = d.pendingCut; if (c && c.prev) { d.hours = c.prev.hours; d.startTime = c.prev.startTime; } delete d.pendingCut; forget0(d); save(); render(); return; }
  if (t.dataset.act === "daylen") { const d = day(); snapTimes(d); d.hours = +t.dataset.h; save(); render(); return; } // keeps the traveler's picks
  if (t.dataset.act === "lateend") { const d = day(); d.hours = +t.dataset.h; save(); render(); return; }
  if (t.dataset.act === "earlystart") { const d = day(); d.startTime = t.dataset.v; d.hours = +t.dataset.h; save(); render(); return; }
  if (t.dataset.act === "suggestok") { suggestMsg = ""; render(); return; }
  if (t.dataset.act === "aboard" || t.dataset.act === "ashore") { setAboard(day(), t.dataset.act === "aboard"); render(); return; }
  if (t.dataset.act === "daytitle") { dayRenaming = day().id; render(); const el = document.getElementById("dayTitleInput"); if (el) { el.focus(); el.select(); } return; }
  if (t.dataset.act === "daytitlesave") { const v = ((document.getElementById("dayTitleInput") || {}).value || "").trim().slice(0, 60), d = day(); if (v && v !== dayAuto(d) && v !== d.destination) { d.title = v; d.titleTyped = true; } else { delete d.title; delete d.titleTyped; } dayRenaming = null; save(); render(); return; }
  if (t.dataset.act === "daytitleauto") { delete day().title; delete day().titleTyped; dayRenaming = null; save(); render(); return; }
  if (t.dataset.act === "daytitlecancel") { dayRenaming = null; render(); return; }
  if (t.dataset.act === "syncstart") { syncStart(); return; }
  if (t.dataset.act === "syncfromlobby") { view = "settings"; setSec = "sync"; render(); toTop(); return; }
  if (t.dataset.act === "syncjoin") { syncJoin = true; syncNote = ""; render(); const el = document.getElementById("sync-code"); if (el) el.focus(); return; }
  if (t.dataset.act === "synclink") { syncLink(); return; }
  if (t.dataset.act === "syncnow") { syncNote = ""; (async () => { await syncPull(); await syncPush(); render(); })(); return; }
  if (t.dataset.act === "syncoff") { syncSet(null); syncNote = "Sync is off on this device. Your trips stay here."; render(); return; }
  if (t.dataset.act === "bookopen") { const b = (day().booked || {})[t.dataset.meal]; bookForm = { label: t.dataset.meal, q: b ? b.name : "", time: b ? b.time : t.dataset.meal === "Lunch" ? "12:30" : "19:30", results: [] }; render(); const el = document.getElementById("bookform"); if (el) { el.scrollIntoView({ block: "center" }); const i = document.getElementById("bk-name"); if (i) i.focus(); } return; }
  if (t.dataset.act === "booksearch") { bookSearch(); return; }
  if (t.dataset.act === "piersearch") { pierSearch(); return; }
  if (t.dataset.pierpick != null && pierForm) { const y = (pierForm.results || [])[+t.dataset.pierpick], d = day();
    if (y && d) { if (pierForm.kind === "airport" || pierForm.kind === "station") d.gate = Object.assign({ name: y.name, lat: y.lat, lng: y.lng, kind: pierForm.kind }, y.mapKind ? { mapKind: y.mapKind } : {}); else d.pier = { name: y.name, lat: y.lat, lng: y.lng }; pierForm = null; trip.tour = null; edited(); save(); render(); } return; }
  if (t.dataset.act === "bookcancel") { bookForm = null; render(); return; }
  if (t.dataset.bookpick != null && bookForm) { const y = bookForm.results[+t.dataset.bookpick], d = day(), tm = ((document.getElementById("bk-time") || {}).value || bookForm.time);
    if (y) { d.booked = Object.assign({}, d.booked, { [bookForm.label]: { name: y.name, lat: y.lat, lng: y.lng, kind: y.kind || "", addr: y.addr || "", time: /^\d\d:\d\d$/.test(tm) ? tm : bookForm.time } }); bookForm = null; trip.tour = null; save(); render(); } return; }
  if (t.dataset.act === "bookremove") { const d = day(); if (d.booked) { delete d.booked[t.dataset.meal]; if (!Object.keys(d.booked).length) delete d.booked; } trip.tour = null; save(); render(); return; }
  if (t.dataset.act === "memmake") { makeMemoryVideo(); return; }
  if (t.dataset.act === "memsave") { memSave(); return; }
  if (t.dataset.act === "memshare") { memShare(); return; }
  if (t.dataset.eatrate) { const y = window.scrollY; rateEat(t.dataset.eatname, +t.dataset.eatrate); render(); window.scrollTo(0, y); return; }
  if (t.dataset.rate) { const n = +t.dataset.rate, city = cityFor(day()), s = city && allSites(city).find(x => x.id === t.dataset.sid); jUpdate(t.dataset.sid, j => { j.rating = j.rating === n ? 0 : n; }); if (s && ((trip.journal || {})[jKey(s)] || {}).rating) postSiteRating(s, n); renderGuideOnly(); return; }
  if (t.dataset.delphoto != null) { const i = +t.dataset.delphoto; jUpdate(t.dataset.sid, j => { j.photos.splice(i, 1); }); renderGuideOnly(); return; }
  if (t.dataset.translate) { const s = allSites(cityFor(day())).find(x => x.id === t.dataset.translate); if (s) translateSite(s); return; }
  if (t.dataset.phrase != null) { const c = cityFor(day()); const p = c && c.basics && c.basics.phrases[+t.dataset.phrase]; if (p) speakPhrase(p); return; }
  if (t.dataset.wz) {
    readWiz(); const k = t.dataset.wz, v = t.dataset.v;
    if (k === "interest") wiz.interests = wiz.interests.includes(v) ? wiz.interests.filter(x => x !== v) : [...wiz.interests, v];
    else { wiz[k] = v; if (k === "access" && (v === "limited" || v === "wheelchair")) wiz.walk = "low"; if (k === "access" && v === "kids" && !wiz.interests.includes("kids")) wiz.interests.push("kids"); }
    render(); return;
  }
  const act = t.dataset.act;
  if (act === "gotit") { trip.bannerSeen = true; save(); render(); return; }
  if (act === "lobby" || act === "settings" || act === "privacy" || act === "terms") { if (view === "trip") readForm(); stopAudio(); save(); view = act; if (act === "privacy" || act === "terms") setSec = act; resetAsk = false; aiError = ""; render(); toTop(); return; }
  if (act === "continue") { jumpToToday(trip); view = trip.tour && !trip.tour.left && trip.tour.dayId === day().id && cityFor(day()) ? "tour" : "plan"; // back into a tour only if the app closed during it, never after Exit tour (client feel test: reopening put the traveler back in the tour they had left)
    render(); toTop(); return; }
  if (act === "film" || act === "filmreplay") { stopAudio(); playFilm(false); return; }
  if (act === "filmclose") { closeFilm(); return; }
  if (act === "mytrips") { if (view === "trip") readForm(); save(); view = "trips"; aiError = ""; render(); toTop(); return; }
  if (act === "voicetry") { // a short recorded hello in the chosen voice (stop-scripts.js, script "voice-sample")
    if (speakingId === "voice-sample") { stopAudio(); render(); return; }
    stopAudio(); playVoiceSample();
    setTimeout(render, 300); return;
  }
  if (act === "newtrip") { wiz = { step: 0, mode: "steps", legs: [tsStay()], text: "", name: "", style: trip.style || "mix", interests: [], pace: "moderate", walk: "medium", hotels: "", travelers: "", access: "none", party: 2, lang: "English", voice: "buttery", cruiseLine: "", ship: "" }; view = "wizard"; aiError = ""; render(); return; }
  if (act === "wizmore") { readWiz(); if (wizSteps()) { tsFill(wiz.legs); const err = tsCheck(wiz.legs); if (err) { aiError = err; render(); toTop(); return; } if (tsAskNeeds("more")) return; } else if (!wiz.text.trim() && !(wiz.images || []).length) { aiError = "Describe your trip first, even roughly."; render(); return; } aiError = ""; wiz.step = 1; render(); toTop(); return; }
  if (act === "wizback") { readWiz(); wiz.step--; render(); return; }
  if (act === "wizcancel") { wiz = null; view = "lobby"; render(); toTop(); return; }
  if (act === "opentrip") { save(); const x = library.find(y => y.id === t.dataset.id); if (x) { trip = x.trip; if (!trip.prefs) trip.prefs = defaultPrefs(); jumpToToday(trip); view = trip.tour && trip.tour.dayId === day().id && cityFor(day()) ? "tour" : "plan"; save(); render(); toTop(); } return; }
  if (act === "loadsample") { save(); trip = exampleTrip(true); view = "plan"; save(); render(); return; }
  if (act === "rename") { renameId = t.dataset.id; render(); const el = document.getElementById("renameInput"); if (el) { el.focus(); el.select(); } return; }
  if (act === "renamesave") { doRename(t.dataset.id); return; }
  if (act === "renamecancel") { renameId = null; render(); return; }
  if (act === "delask") { delAsk = t.dataset.id; render(); return; }
  if (act === "delno") { delAsk = null; render(); return; }
  if (act === "deltrip") {
    delAsk = null; library = library.filter(y => y.id !== t.dataset.id);
    try { const tb = tombs(); tb[t.dataset.id] = Date.now(); localStorage.setItem(TOMB_KEY, JSON.stringify(tb)); } catch (e) {}
    if (t.dataset.id === trip.id) { const nx = library.filter(y => !y.trip.archived).sort((a, b) => b.updated - a.updated)[0]; trip = nx ? nx.trip : Object.assign(sampleTrip(), { placeholder: true }); }
    save(); render(); return;
  }
  if (act === "archive" || act === "restore") {
    const id = t.dataset.id, x = library.find(y => y.id === id); const tt = id === trip.id ? trip : x && x.trip; if (!tt) return;
    tt.archived = act === "archive"; if (x) x.trip = tt;
    if (act === "restore") { save(); trip = tt; }
    else if (id === trip.id) { save(); const nx = library.filter(y => !y.trip.archived && y.id !== id).sort((a, b) => b.updated - a.updated)[0]; if (nx) trip = nx.trip; }
    save(); render(); return;
  }
  if (act === "fixstops") { fixStops(); return; }
  if (act === "changetrip") { changeTrip(); return; }
  if (act === "shiptimes") { const est = trip.days.filter(x => (x.type === "port" || x.type === "embark") && x.estimated); view = "trip"; changeText = changeText || `${trip.ship && trip.ship.name ? trip.ship.name + " port" : "Ship port"} times: ` + est.map(x => `${x.destination} ${x.date}: arrive ?, all aboard ?`).join("; "); render(); const c = document.querySelector("details.change"); if (c) { c.open = true; c.scrollIntoView({ block: "center" }); const t = document.getElementById("chgText"); if (t) t.focus(); } return; }
  if (act === "suggesttour") {
    // Visible right away: the button says it's working, then the plan shows what changed on each day.
    t.disabled = true; t.textContent = "Planning your days…";
    setTimeout(() => {
      const city = cityFor(day()), days = trip.days.filter(o => city && cityFor(o) === city), before = days.map(o => (o.selected || []).slice());
      const n = suggestTour(day()), names = id => (allSites(city).find(x => x.id === id) || {}).name;
      const lines = days.map((o, i) => { const add = o.selected.filter(id => !before[i].includes(id)).map(names).filter(Boolean), rem = before[i].filter(id => !o.selected.includes(id)).map(names).filter(Boolean);
        return `${fmtDow(o.date)} ${fmtDate(o.date)}: ${o.selected.length} stops` + (add.length ? `, added ${add.join(", ")}` : "") + (rem.length ? `, moved or dropped ${rem.join(", ")}` : "") + (add.length || rem.length ? "" : ", already the best fit"); });
      // Nothing planned: the days keep the picks they had (an emptied city is never the answer), and the note says
      // why in a way that matches what is on screen. While the city's guide is still loading, it says to try again then.
      if (!n) days.forEach((o, i) => { o.selected = before[i]; forget0(o); });
      const kept = days.reduce((a, o) => a + o.selected.length, 0), dname = day().destination;
      suggestMsg = n ? `Done: ${n} stops planned across ${days.length} day${days.length > 1 ? "s" : ""}. ` + lines.join(". ") + "."
        : guideLoading(day()) ? `The full guide for ${dname} is still loading, so your sights stay as they are. Try again in a couple of minutes.`
        : kept ? `No better plan found for the time you have, so your sights stay as they are.` : "Nothing fit in the time you have. Try a longer day: tap the hours at the top of the Day plan.";
      suggestFor = { c: city, sig: citySig(city) };
      save(); render();
      const b = document.getElementById("suggestNote"); if (b) b.scrollIntoView({ block: "center", behavior: "smooth" });
    }, 40);
    return;
  }
  if (act === "freshpicks") { const d = day(), city = cityFor(d); if (city) { const a = siteAnchor(d, city), was = [...(d.selected || [])].sort().join("|"); d.selected = []; d.selected = defaultSelection(city, trip.style, d); if (a && !d.selected.includes(a.id)) d.selected.unshift(a.id); fitTrim(d, a ? [a.id] : []); movedNote = ""; save(); render();
      // Said after the redraw, which takes off again what does not fit: the same picks as before means nothing changed on screen.
      if ([...(d.selected || [])].sort().join("|") === was) { movedNote = "These are already the fresh picks for this day; nothing changed."; render(); } } return; }
  if (act === "clearanchor") { day().anchor = null; save(); render(); jumpToAnchor(); return; }
  if (act === "addplace") { const v = (document.getElementById("addPlace") || {}).value || ""; if (v.trim()) addPlaces(day(), v.trim()); return; }
  if (act === "moretrips") { addPlaces(day(), ""); return; }
  if (act === "picks") { const city = cityFor(day()); const s = city && allSites(city).find(x => x.id === t.dataset.id); if (s) getPicks(s, city); return; }
  if (act === "gen") { generateCity(day()); return; }
  if (act === "closedmove") { moveClosed(t.dataset.id, +t.dataset.to); return; }
  if (act === "closedswap") { swapClosed(t.dataset.id, t.dataset.alt); return; }
  if (typeof dayMoveAct === "function" && dayMoveAct(act, t)) return; // swap two days, remove a day (features/day-moves.js, R-39)
  if (liveAct(act, t)) return;
  if (tixAct(act, t)) return;
  if (shipClick(t)) return;
  if (act === "cdpreview") {
    if (cdPreview != null) { cdPreview = null; if (day().live && day().live.preview) day().live = null; render(); return; }
    const plan = buildPlan(day()); if (!plan || plan.error) return;
    cdPreview = plan.start + Math.round((plan.endBy - plan.start) * 0.5); cdSpoken = false; render(); return;
  }
  if (act === "printtrip") { readForm(); printPlan(null); return; }
  if (act === "printday") { printPlan(trip.active); return; }
  if (act === "copytrip") {
    const text = itineraryText();
    const box = document.getElementById("copyBox");
    const done = ok => { if (box) box.innerHTML = ok ? `<p class="ai-note">Copied. Paste it into a message or email to share with your group.</p>` : `<textarea readonly style="min-height:200px">${esc(text)}</textarea><p class="ai-note">Select the text above and copy it.</p>`; };
    try { navigator.clipboard.writeText(text).then(() => done(true), () => done(false)); } catch (e) { done(false); }
    return;
  }
  if (act === "genall") { readForm(); buildAllGuides(); return; }
  if (act === "geo") { readForm(); geocodeLodging(day(), true); return; }
  if (act === "parsetrip") { readForm(); buildTripFromText(tripText); return; }
  if (act === "toplan") { view = "plan"; save(); render(); toTop(); return; }
  if (act === "addday") {
    readForm();
    const cur = day();
    const nd = newDay({ destination: cur.destination, date: cur.date ? addDays(cur.date, 1) : "", type: "land", cityKey: cur.cityKey });
    trip.days.splice(trip.active + 1, 0, nd); trip.active++; edited(); save(); render();
    return;
  }
  if (act === "tourstart") { const d = day(); if (!trip.tour || trip.tour.dayId !== d.id) trip.tour = null; else delete trip.tour.left; curTour(d); view = "tour"; save(); render(); toTop(); return; }
  if (act === "tourexit") { stopAudio(); if (trip.tour) { trip.tour.left = true; save(); } view = "plan"; render(); toTop(); return; }
  if (act === "tourpart") { tourPart(); return; }
  // "Still needed for your plan" (R-41): one tap opens the day and puts the cursor in the field that takes the detail.
  if (act === "asktime") { const x = trip.days[+t.dataset.i], v = (document.getElementById("askTimeIn") || {}).value || "";
    if (x && /^\d\d:\d\d$/.test(v)) { x.time = v; delete x.estimated; delete x.nightDep; trip.tour = null; edited(); save(); render(); } return; }
  if (act === "needgo") { readForm(); const i = +t.dataset.i; if (trip.days[i]) { trip.active = i; view = "trip"; aiError = ""; save(); render();
    let el = document.getElementById(t.dataset.f || "");
    // No list to choose from: the day plan asks for the name (the pier, airport or station form).
    if (!el && t.dataset.f === "f-point") { view = "plan"; render(); el = document.getElementById("pier-name"); }
    if (el) { el.scrollIntoView({ block: "center" }); el.focus({ preventScroll: true }); } } return; }
  if (act === "nightdep") { const d = day(), v = t.dataset.v; if (d && (v === "morning" || v === "night")) { d.nightDep = v; edited(); save(); render(); } return; }
  if (act === "pointpick") { const d = day(), k = +t.dataset.idx; if (d && k >= 0) { d.pointIdx = k; d.pointPicked = true; delete d.pier; edited(); save(); render(); } return; }
  if (act === "tournext") {
    stopAudio(); const T = trip.tour; T.i++; T.phase = "walk"; T.found = []; T.nudged = 0; T.part = 0; save(); render(); toTop();
    const plan = buildPlan(day()); const steps = tourSteps(plan); const st = steps[T.i];
    if (st && st.type !== "end") speakText("walk:" + T.i, walkText(st, steps[T.i + 1]));
    else if (st) { T.phase = "at"; save(); render(); }
    return;
  }
  if (act === "tourhere") { arriveHere(); return; }
  if (act === "follow") { toggleFollow(); return; }
  if (act === "tourtomorrow") { stopAudio(); trip.active++; trip.tour = null; view = "plan"; save(); render(); toTop(); return; }
  if (act === "reset") { resetAsk = true; render(); return; }
  if (act === "resetno") { resetAsk = false; render(); return; }
  if (act === "resetyes") {
    try { ["wayside.trip2", "wayside.cities", "wayside.library", "wayside.trip", "wayside.touched"].forEach(k => localStorage.removeItem(k)); } catch (e) {}
    for (const k in cities) if (k !== "barcelona") delete cities[k];
    library = []; trip = exampleTrip(); resetAsk = false; view = "settings"; save(); render(); toTop(); return;
  }
  if (act === "prevday" || act === "nextday") {
    if (view === "trip") readForm();
    trip.active = Math.max(0, Math.min(trip.days.length - 1, trip.active + (act === "nextday" ? 1 : -1)));
    aiError = ""; cdPreview = null; cdWhere = null; stopAudio(); save(); render(); return;
  }
  if (act === "addport") {
    readForm();
    const cur = day();
    const nd = newDay({ destination: "", date: cur.date ? addDays(cur.date, 1) : "", type: "port", portArrive: "08:00", allAboard: "17:00" });
    trip.days.splice(trip.active + 1, 0, nd); trip.active++; view = "trip"; edited(); save(); render();
    const el = document.getElementById("f-dest"); if (el) { el.focus(); el.placeholder = "Port name, e.g. Kotor"; }
    return;
  }
  if (act === "delday") { if (trip.days.length < 2) return; trip.days.splice(trip.active, 1); trip.active = Math.min(trip.active, trip.days.length - 1); edited(); save(); render(); return; }
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset && t.dataset.guidepick !== undefined) { stopAudio(); appSet.guide = t.value; saveAppSet(); redrawStill(); return; }
  if (t.dataset && t.dataset.site) {
    const d = day(), id = t.dataset.site;
    d.selected = d.selected || []; movedNote = "";
    if (t.checked && !addPick(d, id, true)) { t.checked = false; return; }
    delete d.autoEmpty; d.ownList = true; // the traveler's first tick or untick makes the list theirs
    if (t.checked) { d.anchor = id; delete d.cleared; }
    else { const ks = kidsOf({ id }, cityFor(d)).filter(k => k.town == null || String(k.town) !== String(id)).map(k => k.id); d.selected = d.selected.filter(x => x !== id && !ks.includes(x)); [id, ...ks].forEach(x => markMine(d, x, false)); if (d.anchor === id) d.anchor = null; if (!d.selected.length) d.cleared = true; } // a bigger sight comes off with what's inside it (a town's own sights have their own ticks) // unticking the last one: the day stays free
    const back = cardSpot(id); save(); renderKeep(); back(); requestAnimationFrame(back); // the list never jumps (Richard, Nov 16); every change here is in the trip, which keys the plans
    if (window.__kairoutePlant === "resort") { pickFrozen = null; renderKeep(); } // planted bug for the steady-sights check's own proof (R-28): re-sorting after a tap
    return;
  }
  if (t.dataset && t.dataset.part) {
    const [sid, k] = t.dataset.part.split(":"), s = allSites(cityFor(day())).find(x => x.id === sid); if (!s || !s.parts) return;
    s.partsOff = (s.partsOff || []).filter(x => x !== +k); if (!t.checked) s.partsOff.push(+k);
    if (partsOn(s).length < 1) { s.partsOff = s.partsOff.filter(x => x !== +k); t.checked = true; }
    partMinutes(s); save(); render(); return;
  }
  if (t.id === "chg-img" && t.files && t.files[0]) {
    changeText = ((document.getElementById("chgText") || {}).value || "");
    shrinkImage(t.files[0], 1600).then(url => { const bin = atob(url.split(",")[1]), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); changeImgs.push({ url, blob: new Blob([arr], { type: "image/jpeg" }) }); render(); });
    return;
  }
  if (t.id === "w-img" && t.files && t.files[0]) {
    readWiz(); const f = t.files[0];
    shrinkImage(f, 1600).then(url => { const bin = atob(url.split(",")[1]), arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); wiz.images = wiz.images || []; wiz.images.push({ url, blob: new Blob([arr], { type: "image/jpeg" }) }); render(); })
      .catch(() => { aiError = "That photo couldn't be read. Try a JPEG or PNG."; render(); });
    return;
  }
  if (t.id === "f-rain") { day().rain = t.checked; save(); render(); return; }
  if (t.id === "cdWhere") { cdWhere = t.value; cdWhereDay = day(); tickCountdown(); return; }
  if (t.id === "cdAgentIn") { const d = day(); if (d) { d.portAgent = t.value.trim().slice(0, 40); save(); render(); } return; }
  if (t.id === "p-lang") { trip.prefs = P(); trip.prefs.lang = t.value; save(); render(); return; }
  if (t.id === "p-homecur") { appSet.homecur = t.value; saveAppSet(); render(); return; }
  if (t.id === "p-party") { trip.prefs = P(); trip.prefs.party = Math.max(1, Math.min(20, +t.value || 2)); save(); render(); return; }
  if (t.dataset && t.dataset.note) { jUpdate(t.dataset.note, j => { j.note = t.value; }); return; }
  if (t.dataset && t.dataset.photo && t.files && t.files[0]) {
    const sid = t.dataset.photo;
    shrinkImage(t.files[0]).then(url => { jUpdate(sid, j => { j.photos = j.photos || []; if (j.photos.length < 4) j.photos.push(url); }); renderGuideOnly(); })
      .catch(() => { aiError = "That photo couldn't be read. Try a JPEG or PNG."; render(); });
    return;
  }
  if (t.id === "f-type") { if (!t.value) return; readForm(); const d = day(); d.type = t.value; delete d.kindLost; delete d.modeLost; d.pointIdx = 0; delete d.pointPicked; if (d.type === "departure" && d.mode === "ship") d.mode = "flight"; d.selected = null; edited(); save(); render(); return; }
  if (t.id === "f-stayaboard") { setAboard(day(), t.checked); render(); return; }
  if (["f-point", "f-return", "f-along", "f-fill", "f-lodging", "f-tender", "f-date", "f-hours"].includes(t.id)) { if (t.id === "f-point") delete day().pier; readForm(); edited(); save(); render(); return; }
  if (t.closest && t.closest("#dayForm")) { readForm(); edited(); save(); }
});
document.addEventListener("submit", e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === "dayForm") {
    readForm(); edited(); save();
    const d = day();
    if (!d.destination) { aiError = "Type a city first."; render(); return; }
    if (cityFor(d)) { view = "plan"; aiError = ""; render(); toTop(); }
    else if (aiReady() || freeAI) generateCity(d);
    else { render(); }
    return;
  }
  if (f.id === "wizForm") {
    readWiz();
    if (wizSteps()) { if (e.submitter && e.submitter.dataset.next) { aiError = ""; wiz.step++; render(); toTop(); return; } tsBuild(); return; }
    if (wiz.step === 0 && !wiz.text.trim() && !(wiz.images || []).length) { aiError = "Describe your trip first, even roughly."; render(); return; }
    aiError = "";
    if (e.submitter && e.submitter.dataset.next) { wiz.step++; render(); toTop(); return; }
    buildTripFromText((wiz.text || "(see the attached photos)") + (wiz.travelers ? "\nTravelers: " + wiz.travelers : ""));
    return;
  }
  if (f.dataset.ask) {
    const city = cityFor(day()); const s = f.dataset.ask === "day" ? null : allSites(city).find(x => x.id === f.dataset.ask);
    if (s || f.dataset.ask === "day") askGuide(s, city, f.querySelector("input").value);
  }
});

