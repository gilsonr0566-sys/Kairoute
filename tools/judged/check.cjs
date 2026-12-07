#!/usr/bin/env node
// Checks every build-time guide judgment (tools/judged/*.json) against real data before it can ship (build-beta2.sh runs
// this and stops on any failure). A judgment is Claude's call on something a rule can't see (which sights are one visit,
// which ride a local takes); this makes sure each one is tied to real places and says nothing it can't back:
//  - every place it names is a real sight, stop or pier: one of its names is a sight of the written guides
//    (src/cities*.js) or of the places files (tools/places/data: travel-guide listings, day-trip towns' sights, transit
//    stops, piers), or the same encyclopedia id, within its reach of the judged point;
//  - a part sits within PART_KM of its whole; two judged side by side within TOGETHER_KM; two kept apart within APART_KM
//    (a judgment about places far apart has nothing to decide);
//  - a ride is a kind the app knows, and a named line exists in the place's transit data with a stop near each end when
//    the place file has transit data;
//  - a visit length is a range of whole minutes within reason, one per place, never for a place judged not a visit;
//  - no reason or tip states a time, a number of minutes, a price or a promise: those come from timetables and hours,
//    never from a judgment (Richard, Nov 22: "no untrue statements").
// Usage: node tools/judged/check.cjs [--quiet]   (exit 1 on any failure)
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.join(__dirname, "..", ".."), DIR = __dirname;
const VISIT_MIN = 5, VISIT_MAX = 600, PART_KM = 1.5, TOGETHER_KM = 2, APART_KM = 2, REACH = 0.8, STOP_KM = 1;
const KINDS = new Set(["metro", "tram", "train", "bus", "ferry", "taxi"]);
const NUMBERS = /\d\s*(?:min|mins|minutes?|hours?|hrs?|h\b|am\b|pm\b|€|\$|eur|euros?|dollars?|km|%)|\d{1,2}[:.]\d{2}|[€$£]\s*\d/i;
const PROMISE = /\bguarantee|\bnever late\b|\balways on time\b|\bdefinitely\b/i;
const key = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const R = x => x * Math.PI / 180;
const hav = (a, b) => { const h = Math.sin(R(b.lat - a.lat) / 2) ** 2 + Math.cos(R(a.lat)) * Math.cos(R(b.lat)) * Math.sin(R(b.lng - a.lng) / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); };
const fin = v => v != null && v !== "" && Number.isFinite(+v);

// Every real named point the app knows.
function realPoints() {
  const out = [];
  const add = (p, from) => { if (p && p.name && fin(p.lat) && fin(p.lng)) out.push({ name: p.name, names: [p.name, p.en, p.local, p.srcName].filter(Boolean).map(key), lat: +p.lat, lng: +p.lng, wd: p.wikidata || p.wd || null, from }); };
  const code = ["cities1.js", "cities2.js", "cities3.js", "cities4.js"].map(f => fs.readFileSync(path.join(ROOT, "src", f), "utf8")).join("\n");
  const ctx = {}; vm.createContext(ctx); vm.runInContext(code + "\n;this.__C=[" + [...code.matchAll(/^const (CITY_[A-Z_]+) = \{/gm)].map(m => m[1]).join(",") + "];", ctx);
  for (const c of ctx.__C) for (const s of [].concat(c.sites || [], c.farther || [])) add(s, "guide " + c.city);
  const pd = path.join(ROOT, "tools", "places", "data");
  for (const f of fs.readdirSync(pd).filter(f => f.endsWith(".json"))) { const P = JSON.parse(fs.readFileSync(path.join(pd, f), "utf8")), w = "places " + P.key;
    (P.guideSights || []).forEach(s => add(s, w));
    Object.values(P.towns || {}).forEach(t => (t && t.sights || []).forEach(s => add(s, w)));
    (P.ports || []).concat(P.piers || []).forEach(s => add(s, w));
    (P.transit || []).forEach(l => (l.stops || []).forEach(s => add(s, w + " stop"))); }
  // The guides the app built for the saved test trips (the 20-city list, live port trips): the sights as travelers see them.
  const cd = path.join(ROOT, "tools", "beta2", "corpus");
  for (const f of fs.readdirSync(cd).filter(f => f.endsWith(".json"))) { let T; try { T = JSON.parse(fs.readFileSync(path.join(cd, f), "utf8")); } catch (e) { continue; }
    for (const [ck, c] of Object.entries(T.cities || {})) for (const s of [].concat(c && c.sites || [], c && c.farther || [])) add(s, "trip guide " + ck); }
  return out;
}
function transitOf(placeKey) { const f = path.join(ROOT, "tools", "places", "data", placeKey.replace(/ /g, "-") + ".json"); try { return JSON.parse(fs.readFileSync(f, "utf8")).transit || []; } catch (e) { return []; } }

function check(J, file, pts) {
  const bad = [], P = J.places || {};
  const say = (what, msg) => bad.push(file + ": " + what + ": " + msg);
  if (!J.key || !J.city) say("file", "needs key and city");
  for (const [id, p] of Object.entries(P)) {
    if (!Array.isArray(p.names) || !p.names.length) { say(id, "no names"); continue; }
    if (!fin(p.lat) || !fin(p.lng)) { say(id, "no point"); continue; }
    const r = p.r || REACH, ks = p.names.map(key);
    const hits = pts.filter(q => ((p.wd && q.wd === p.wd) || q.names.some(n => ks.includes(n))) && hav(q, p) <= r);
    if (!hits.length) say(id, "no real sight, stop or pier named " + JSON.stringify(p.names) + " within " + r + " km of its point");
    p._hits = hits.length;
  }
  const has = (id, what) => { if (!P[id]) { say(what, "names an unknown place " + id); return false; } return true; };
  const words = (t, what, tip) => { if (!t || !String(t).trim()) say(what, "no reason given"); else if (NUMBERS.test(t) || (tip && /\d/.test(t))) say(what, "states a time, number or price: " + t); else if (PROMISE.test(t)) say(what, "makes a promise: " + t); };
  for (const r of J.parts || []) { const w = "part " + r.part + " of " + r.of; if (!has(r.part, w) || !has(r.of, w)) continue;
    if (r.part === r.of) say(w, "a place is not part of itself"); else if (hav(P[r.part], P[r.of]) > PART_KM) say(w, "too far apart to be one visit (" + hav(P[r.part], P[r.of]).toFixed(2) + " km)"); words(r.why, w); }
  for (const r of J.apart || []) { const w = "apart " + r.a + " / " + r.b; if (!has(r.a, w) || !has(r.b, w)) continue;
    if (hav(P[r.a], P[r.b]) > APART_KM) say(w, "far apart already: nothing to decide"); words(r.why, w); }
  for (const r of J.together || []) { const w = "together " + r.a + " / " + r.b; if (!has(r.a, w) || !has(r.b, w)) continue;
    if (hav(P[r.a], P[r.b]) > TOGETHER_KM) say(w, "too far apart to be one walk (" + hav(P[r.a], P[r.b]).toFixed(2) + " km)"); words(r.why, w); }
  const lines = transitOf(J.key);
  for (const r of J.rides || []) { const w = "ride " + r.from + " > " + r.to; if (!has(r.from, w) || !has(r.to, w)) continue;
    if (!KINDS.has(r.way)) { say(w, "unknown way " + r.way); continue; }
    if (r.line && lines.length) { const L = lines.filter(l => key(l.ref) === key(r.line) || key(l.name).startsWith(key(r.line) + " "));
      const near = (l, p) => (l.stops || []).some(s => fin(s.lat) && hav(s, p) <= Math.max(STOP_KM, P[p === P[r.from] ? r.from : r.to].r || 0));
      if (!L.length) say(w, "line " + r.line + " is not in the place's transit data");
      else if (!L.some(l => near(l, P[r.from]) && near(l, P[r.to]))) say(w, "line " + r.line + " has no stop near both ends"); }
    words(r.why, w); }
  for (const k of ["top", "minor", "skip"]) for (const r of J[k] || []) { const w = k + " " + r.at; if (has(r.at, w)) words(r.why, w); }
  for (const id of (J.top || []).map(r => r.at)) if ((J.minor || []).some(r => r.at === id)) say("top/minor " + id, "both a highlight and a minor sight");
  // A visit length is a guide's range for the time AT the sight (rule R-46, Dec 7): whole minutes, VISIT_MIN..VISIT_MAX,
  // one per place, never for a place judged not a visit at all.
  const seenV = new Set();
  for (const r of J.visit || []) { const w = "visit " + r.at; if (!has(r.at, w)) continue;
    if (!Number.isInteger(r.lo) || !Number.isInteger(r.hi) || r.lo < VISIT_MIN || r.hi > VISIT_MAX || r.lo > r.hi) say(w, "needs whole minutes " + VISIT_MIN + " <= lo <= hi <= " + VISIT_MAX + ": " + r.lo + "-" + r.hi);
    if (seenV.has(r.at)) say(w, "judged twice"); seenV.add(r.at);
    if ((J.skip || []).some(x => x.at === r.at)) say(w, "a length for a place judged not a visit");
    words(r.why, w); }
  for (const id of (J.top || []).map(r => r.at)) if ((J.skip || []).some(r => r.at === id)) say("top/skip " + id, "both a highlight and not a visit");
  for (const t of J.tips || []) { const w = "tip at " + t.at; if (!has(t.at, w)) continue; words(t.text, w, true); if (String(t.text || "").length > 200) say(w, "longer than 200 characters"); }
  return bad;
}

// --fill: a place written with names only gets the point (and encyclopedia id) of the real sight of that name nearest the
// place file's centre, within FILL_KM; written by hand, a judgment is never given a point by guess.
const FILL_KM = 60;
function fill(J, pts) {
  let centre = null; try { centre = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "places", "data", J.key.replace(/ /g, "-") + ".json"), "utf8")).centre; } catch (e) {}
  const miss = [];
  for (const [id, p] of Object.entries(J.places || {})) { if (fin(p.lat) && fin(p.lng)) continue; const ks = (p.names || []).map(key);
    const c = pts.filter(q => q.names.some(n => ks.includes(n)) && (!centre || hav(q, centre) <= FILL_KM)).sort((a, b) => (centre ? hav(a, centre) - hav(b, centre) : 0) || (b.wd ? 1 : 0) - (a.wd ? 1 : 0));
    if (!c.length) { miss.push(id); continue; }
    p.lat = +c[0].lat.toFixed(5); p.lng = +c[0].lng.toFixed(5); const wd = c.find(q => q.wd && hav(q, c[0]) <= REACH); if (wd && !p.wd) p.wd = wd.wd; }
  return miss;
}
if (require.main === module && process.argv.includes("--fill")) {
  const pts = realPoints();
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith(".json"))) { const fp = path.join(DIR, f), J = JSON.parse(fs.readFileSync(fp, "utf8")), miss = fill(J, pts);
    fs.writeFileSync(fp, JSON.stringify(J, null, 1) + "\n"); if (miss.length) console.log(f + ": no real place for " + miss.join(", ")); }
  process.exit(0);
}
if (require.main === module) {
  const pts = realPoints(), files = fs.readdirSync(DIR).filter(f => f.endsWith(".json")).sort();
  let bad = [], n = { files: 0, places: 0, parts: 0, apart: 0, together: 0, rides: 0, tips: 0, top: 0, minor: 0, skip: 0, visit: 0 };
  for (const f of files) { const J = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); bad = bad.concat(check(J, f, pts)); n.files++;
    n.places += Object.keys(J.places || {}).length; for (const k of ["parts", "apart", "together", "rides", "tips", "top", "minor", "skip", "visit"]) n[k] += (J[k] || []).length; }
  if (!process.argv.includes("--quiet") || bad.length) console.log("Guide judgments: " + Object.entries(n).map(([k, v]) => v + " " + k).join(", ") + " checked against " + pts.length + " real places.");
  if (bad.length) { console.log(bad.length + " judgment(s) not tied to real data:\n  " + bad.join("\n  ")); process.exit(1); }
}
module.exports = { check, realPoints };
