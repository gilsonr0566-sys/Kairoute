// GUIDE JUDGMENTS MADE AT BUILD TIME (Richard, Dec 2 2026: "putting AI back in place with safeguards", then "tie your
// own AI into it till we go public"). The hard calls a human guide makes by eye (which sights are really one visit,
// which two belong side by side, which ride a local would take, when to beat the crowds) are judged ahead of time by
// Claude for each city and port, checked against the places files and the written guides (tools/judged/check.cjs, which
// fails the build on any judgment it cannot tie to a real place), and shipped with the app as data (window.JUDGED, built
// by build-beta2.sh from tools/judged/*.json). Nothing is asked of any AI while the app runs, so this costs nothing.
// A judgment only ever CHOOSES among what the app already has from real data: it never adds a sight, a ride, a time or
// a timetable. It folds a sight into a bigger visit only when both are on the list; it keeps two apart that a name rule
// would wrongly fold; it puts two picks side by side only when the day's own clock allows it (60-route.js, 70-day.js);
// it picks a ride only among the ways the app found, never one slower by more than JUDGED_EXTRA minutes, and on the way
// back to a ship, train or plane only one the app may take there on its own (10-travel.js). The ship, train and flight
// times stay with the engine's safety rules, never with a judgment.
const JUDGED_REACH = 0.8; // km: how far a sight may be from the judged place's point and still be that place
function judgedAll() { const J = typeof window !== "undefined" && window.JUDGED; return J && typeof J === "object" ? Object.values(J) : []; }
const judgedKey = t => String(t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
// Is s the judged place p? The same encyclopedia id, or one of its names (exactly, once spelled plainly) close to its point.
function judgedIs(s, p) {
  if (!s || !p) return false;
  const wd = s.wd || s.wikidata; if (wd && p.wd && wd === p.wd) return true;
  if (!KEngine.fin(s.lat) || !KEngine.fin(s.lng) || KEngine.hav(s, p) > (p.r || JUDGED_REACH)) return false;
  const names = [s.name, s.srcName, s.en, s.local].concat(s.alias || []).map(judgedKey).filter(Boolean);
  return (p.names || []).some(n => names.includes(judgedKey(n)));
}
// The judged places a sight is (normally one), with the city's judgments they belong to. Every judged place is listed
// once, sorted by latitude, so a sight is compared only with those within reach (and those with its encyclopedia id);
// the answer is kept per sight object while its name and point stay the same (the guide's fold check asks for every pair).
let judgedIdx = null; const judgedFindMemo = new WeakMap();
function judgedIndex() {
  if (judgedIdx) return judgedIdx; const list = [], byWd = new Map();
  for (const J of judgedAll()) for (const [id, p] of Object.entries(J.places || {})) { if (!KEngine.fin(p.lat) || !KEngine.fin(p.lng)) continue; const e = { J, id, p }; list.push(e); if (p.wd) { if (!byWd.has(p.wd)) byWd.set(p.wd, []); byWd.get(p.wd).push(e); } }
  list.sort((x, y) => x.p.lat - y.p.lat); return (judgedIdx = { list, byWd });
}
function judgedFind(s) {
  if (!s || typeof s !== "object") return [];
  const sig = s.name + "|" + s.lat + "|" + s.lng + "|" + (s.wd || s.wikidata || ""), got = judgedFindMemo.get(s); if (got && got.sig === sig) return got.v;
  const { list, byWd } = judgedIndex(), out = [], seen = new Set(), add = e => { if (!seen.has(e) && judgedIs(s, e.p)) { seen.add(e); out.push({ J: e.J, id: e.id }); } };
  (byWd.get(s.wd || s.wikidata) || []).forEach(add);
  if (KEngine.fin(s.lat) && KEngine.fin(s.lng)) { const dLat = 3 / 111; let lo = 0, hi = list.length; while (lo < hi) { const m = (lo + hi) >> 1; if (list[m].p.lat < s.lat - dLat) lo = m + 1; else hi = m; }
    for (let i = lo; i < list.length && list[i].p.lat <= s.lat + dLat; i++) add(list[i]); }
  judgedFindMemo.set(s, { sig, v: out }); return out;
}
// The bigger visit a sight is judged part of, among the sights on the list (null when none of its judged wholes is there).
function judgedWholeOf(s, all) {
  for (const { J, id } of judgedFind(s)) for (const r of J.parts || []) if (r.part === id) {
    const W = J.places && J.places[r.of]; const o = W && all.find(x => x !== s && !x.far && judgedIs(x, W)); if (o) return o; }
  return null;
}
// Two sights judged to be separate visits (their own building and ticket), whatever their names suggest.
function judgedApart(a, b) {
  for (const { J, id } of judgedFind(a)) for (const r of J.apart || []) { const other = r.a === id ? r.b : r.b === id ? r.a : null;
    if (other && J.places && judgedIs(b, J.places[other])) return true; }
  return false;
}
// Two sights judged to belong side by side in a day (the same walk), even a little farther apart than the engine's own
// neighbour reach.
function judgedTogether(a, b) {
  for (const { J, id } of judgedFind(a)) for (const r of J.together || []) { const other = r.a === id ? r.b : r.b === id ? r.a : null;
    if (other && J.places && judgedIs(b, J.places[other])) return true; }
  return false;
}
// A ride judged for this way: the ride's two ends near the judged ends (either way round when the judgment says so).
function judgedRide(a, b) {
  if (!a || !b || !KEngine.fin(a.lat) || !KEngine.fin(b.lat)) return null;
  const near = (x, p) => !!p && KEngine.fin(p.lat) && KEngine.hav(x, p) <= (p.r || JUDGED_REACH);
  for (const J of judgedAll()) for (const r of J.rides || []) { const P = J.places || {};
    if (near(a, P[r.from]) && near(b, P[r.to])) return r;
    if (r.both && near(a, P[r.to]) && near(b, P[r.from])) return r; }
  return null;
}
// The judged crowd tip for a sight (no times or numbers: the checker refuses them), for a sight with none of its own.
function judgedTip(s) { for (const { J, id } of judgedFind(s)) for (const t of J.tips || []) if (t.at === id && t.text) return t.text; return ""; }
// What the engine may ask (it holds no app data itself): kept as plain functions on KEngine, absent in Node tests.
if (typeof KEngine !== "undefined" && typeof window !== "undefined" && window.JUDGED) {
  KEngine.judgedTogether = (a, b) => { try { return judgedTogether(a, b); } catch (e) { return false; } };
  KEngine.judgedWay = (a, b) => { try { return judgedRide(a, b); } catch (e) { return null; } };
}
// A guide's own highlights and the sights it would not plan on its own (still listed, still the traveler's to pick):
// tags the engine's worth reads ("guide-top", "guide-minor", 50-worth.js). Kept per sight object while the app runs.
const judgedMarkMemo = new WeakMap();
function judgedMarks(s) {
  if (!s || typeof s !== "object") return [];
  const got = judgedMarkMemo.get(s); if (got && got.n === s.name) return got.v;
  const v = [];
  for (const { J, id } of judgedFind(s)) { if ((J.top || []).some(r => r.at === id) && !v.includes("guide-top")) v.push("guide-top"); if ((J.minor || []).some(r => r.at === id) && !v.includes("guide-minor")) v.push("guide-minor"); if ((J.skip || []).some(r => r.at === id) && !v.includes("guide-skip")) v.push("guide-skip"); }
  judgedMarkMemo.set(s, { n: s.name, v }); return v;
}
// A guide's range for the time AT a sight (Dec 7 AI review of 108 trips, class 14: Schönbrunn planned for 1 h, Big Ben
// for 1 h, a small house museum for 2 h). The guide's own minutes are kept when they fall inside the range, else moved to
// its nearer end. A story walk sets its own time (its parts), so it is never changed. Used by the plan (zz-engine-bucket.js)
// and the sight's card, so both show the same length.
const judgedVisitMemo = new WeakMap();
// A day-trip town (far) keeps its own minutes: the plan times it from its own sights and the walks between them
// (Dec 8 gate: Sintra judged 5 h left no room for its palaces).
function judgedVisit(s) {
  const m = s && +s.minutes; if (!s || typeof s !== "object" || !(m > 0) || (Array.isArray(s.parts) && s.parts.length) || s.areaRest || s.far) return m > 0 ? m : null;
  const got = judgedVisitMemo.get(s); if (got && got.n === s.name && got.m === m) return got.v;
  let v = m;
  for (const { J, id } of judgedFind(s)) { const r = (J.visit || []).find(x => x.at === id); if (r && r.lo > 0 && r.hi >= r.lo) { v = Math.min(r.hi, Math.max(r.lo, m)); break; } }
  judgedVisitMemo.set(s, { n: s.name, m, v }); return v;
}
// The judged data's fingerprint: a saved guide is folded again when the judgments change (main.js, c.jdV).
let judgedSigMemo = null;
function judgedSig() { if (judgedSigMemo != null) return judgedSigMemo; let h = 0; const t = JSON.stringify(judgedAll().map(J => [J.key, J.parts, J.apart, J.places]));
  for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return (judgedSigMemo = judgedAll().length ? "j" + (h >>> 0).toString(36) : ""); }
if (typeof window !== "undefined") window.__kairouteJudged = { is: judgedIs, wholeOf: judgedWholeOf, apart: judgedApart, together: judgedTogether, ride: judgedRide, tip: judgedTip, visit: judgedVisit };
