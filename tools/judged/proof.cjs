#!/usr/bin/env node
// Rule R-46 proof: build-time guide judgments (src/features/judged.js, tools/judged/*.json) do only what the rule allows,
// and the checks notice when they don't. Runs in release gate part 1 after the build. Every run plants its own bugs:
//  A. bad judgments (a place that is not on any real list, a part too far from its whole, a time, a price, a promise,
//     a sight both highlight and minor, an unknown way, a line that isn't in the transit data): check.cjs must refuse each;
//  B. the app's lookups on the shipped data (a part folds into its whole only when both are listed, a sight kept apart
//     both ways, a name 50 km away is not the place, a ride judged both ways, marks, tips), then planted copies of
//     judged.js (reach ignored, apart one way only, ride ends ignored) that must fail them;
//  C. the engine's ride pick (10-travel.js): a judged way is taken only among the ways found, never more than
//     E.JUDGED_EXTRA min slower, never slower than walking, never over the traveler's own choice, never a boat with no timetable;
//     then engine copies with the slower-limit or the walk limit removed must fail;
//  D. the built page (beta2-site/index.html) carries the judged data and the hooks in the fold, ride and worth code.
// Usage: node tools/judged/proof.cjs [beta2-site/index.html]   (exit 1 on any failure)
const fs = require("fs"), path = require("path"), vm = require("vm"), os = require("os");
const ROOT = path.join(__dirname, "..", ".."), { check, realPoints } = require("./check.cjs");
let fails = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fails++; console.log("FAIL " + m); } };

// A. Planted bad judgments: each must be refused by the data check.
const pts = realPoints();
const base = () => ({ key: "athens", city: "Athens", places: { acro: { names: ["Acropolis of Athens"], lat: 37.97145, lng: 23.72377 }, dio: { names: ["Theatre of Dionysus"], lat: 37.97067, lng: 23.72764 }, nam: { names: ["National Archaeological Museum of Athens"], lat: 37.98911, lng: 23.73278 } } });
const clean = base(); clean.parts = [{ part: "dio", of: "acro", why: "It is on the south slope inside the same site." }];
ok(check(clean, "clean", pts).length === 0, "a correct judgment is refused: " + check(clean, "clean", pts).join("; "));
const plants = {
  "made-up place": J => { J.places.fake = { names: ["Temple of Nowhere"], lat: 37.97, lng: 23.72 }; J.parts = [{ part: "fake", of: "acro", why: "Inside." }]; },
  "part too far": J => { J.parts = [{ part: "nam", of: "acro", why: "Inside." }]; },
  "a time in a tip": J => { J.tips = [{ at: "acro", text: "Opens at 8:00, go then." }]; },
  "a number in a tip": J => { J.tips = [{ at: "acro", text: "Allow 2 hours here." }]; },
  "a price in a reason": J => { J.parts = [{ part: "dio", of: "acro", why: "Same ticket, €30." }]; },
  "a promise": J => { J.tips = [{ at: "acro", text: "We guarantee no queue in the morning." }]; },
  "highlight and minor": J => { J.top = [{ at: "acro", why: "Famous." }]; J.minor = [{ at: "acro", why: "Small." }]; },
  "unknown way": J => { J.rides = [{ from: "acro", to: "nam", way: "helicopter", why: "Quick." }]; },
  "no reason": J => { J.together = [{ a: "acro", b: "dio" }]; },
  "visit range upside down": J => { J.visit = [{ at: "acro", lo: 150, hi: 90, why: "A big site." }]; },
  "visit beyond a day": J => { J.visit = [{ at: "acro", lo: 90, hi: 900, why: "A big site." }]; },
  "visit length in its reason": J => { J.visit = [{ at: "acro", lo: 90, hi: 150, why: "Allow 2 hours." }]; },
  "visit for a non-visit": J => { J.skip = [{ at: "nam", why: "Not a sight." }]; J.visit = [{ at: "nam", lo: 30, hi: 60, why: "A museum." }]; },
  "visit judged twice": J => { J.visit = [{ at: "acro", lo: 90, hi: 150, why: "A big site." }, { at: "acro", lo: 30, hi: 60, why: "A big site." }]; },
  "line not in the data": J => { J.rides = [{ from: "acro", to: "nam", way: "metro", line: "M9", why: "Direct." }]; },
};
for (const [name, plant] of Object.entries(plants)) { const J = base(); plant(J); ok(check(J, name, pts).length > 0, "planted bad judgment not refused: " + name); }

// B. The app's lookups on the shipped data, then planted copies of the lookups.
const JUDGED = {}; for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith(".json"))) { const J = JSON.parse(fs.readFileSync(path.join(__dirname, f), "utf8")); JUDGED[J.key] = J; }
const SRC = fs.readFileSync(path.join(ROOT, "src", "features", "judged.js"), "utf8"), CORE = fs.readFileSync(path.join(ROOT, "src", "engine", "00-core.js"), "utf8");
function lookups(src) { const ctx = { console }; ctx.window = ctx; vm.createContext(ctx); vm.runInContext(CORE, ctx); ctx.JUDGED = JUDGED;
  vm.runInContext(src + ";this.__T={judgedWholeOf,judgedApart,judgedRide,judgedMarks,judgedTip,judgedVisit};", ctx); return ctx.__T; }
const s = (name, lat, lng, x) => Object.assign({ name, lat, lng }, x || {});
function appChecks(T) { const out = [], t = (c, m) => { if (!c) out.push(m); };
  const acro = s("Acropolis and Parthenon", 37.9715, 23.7257), dio = s("Theatre of Dionysus", 37.9703, 23.7278), mus = s("Acropolis Museum", 37.9685, 23.7285);
  t(T.judgedWholeOf(dio, [acro, mus]) === acro, "a judged part folds into its whole");
  t(T.judgedWholeOf(dio, [mus]) === null, "a part folds only when its whole is on the list");
  t(T.judgedWholeOf(s("Theatre of Dionysus", 37.9703, 24.3), [acro]) === null, "the same name 50 km away is not the judged place");
  t(T.judgedApart(mus, acro) && T.judgedApart(acro, mus), "two visits kept apart both ways");
  t(!T.judgedApart(dio, acro), "a part is not kept apart");
  t((T.judgedRide({ lat: 37.942, lng: 23.637 }, { lat: 37.9761, lng: 23.7256 }) || {}).way === "metro", "a judged ride is found");
  t((T.judgedRide({ lat: 37.9761, lng: 23.7256 }, { lat: 37.942, lng: 23.637 }) || {}).way === "metro", "a ride judged both ways is found the other way");
  t(T.judgedRide({ lat: 37.99, lng: 23.73 }, { lat: 37.9761, lng: 23.7256 }) === null, "no judgment for a ride with other ends");
  t(T.judgedMarks(s("Carnival Corporation", 50.9015, -1.4095)).includes("guide-skip"), "an office is marked not a visit");
  t(/midday/.test(T.judgedTip(s("Messina Cathedral and the astronomical clock", 38.1925, 15.5545))), "a crowd tip is found");
  // Visit lengths (Dec 7): moved into the judged range, kept when inside it, never for a story walk or another place.
  { const sch = (m, x) => s("Schönbrunn Palace", 48.18486, 16.31226, Object.assign({ minutes: m }, x || {}));
    t(T.judgedVisit(sch(60)) === 150, "a visit shorter than the judged range is lengthened to it");
    t(T.judgedVisit(sch(600)) === 210, "a visit longer than the judged range is shortened to it");
    t(T.judgedVisit(sch(180)) === 180, "a visit inside the judged range is kept");
    t(T.judgedVisit(sch(60, { parts: [{ name: "a" }, { name: "b" }] })) === 60, "a story walk keeps its own time");
    t(T.judgedVisit(sch(60, { far: true })) === 60, "a day-trip town keeps its own time (its sights time it)");
    t(T.judgedVisit(s("Schönbrunn Palace", 48.18486, 17.5, { minutes: 60 })) === 60, "the same name far away is not the judged place"); }
  return out; }
const real = appChecks(lookups(SRC)); real.forEach(m => ok(false, "app lookup: " + m)); ok(true, "app lookups");
const copies = {
  "reach ignored": SRC.replace("KEngine.hav(s, p) > (p.r || JUDGED_REACH)", "false"),
  "apart one way only": SRC.replace("const other = r.a === id ? r.b : r.b === id ? r.a : null;\n    if (other && J.places && judgedIs(b, J.places[other])) return true; }\n  return false;\n}\n// Two sights judged to belong", "const other = r.a === id ? r.b : null;\n    if (other && J.places && judgedIs(b, J.places[other])) return true; }\n  return false;\n}\n// Two sights judged to belong"),
  "ride ends ignored": SRC.replace("if (r.both && near(a, P[r.to]) && near(b, P[r.from])) return r;", ""),
  "whole not required on the list": SRC.replace("const o = W && all.find(x => x !== s && !x.far && judgedIs(x, W)); if (o) return o;", "if (W) return all[0] || W;"),
  "visit range ignored": SRC.replace("v = Math.min(r.hi, Math.max(r.lo, m)); break;", "break;"),
  "visit for a story walk": SRC.replace("(Array.isArray(s.parts) && s.parts.length) || ", ""),
  "visit for a day-trip town": SRC.replace(" || s.far) return", ") return"),
};
for (const [name, src] of Object.entries(copies)) { ok(src !== SRC, "planted copy could not be made: " + name); let caught; try { caught = appChecks(lookups(src)).length > 0; } catch (e) { caught = true; } ok(caught, "planted lookup bug not caught: " + name); }

// C. The engine's ride pick with a judgment, then an engine copy with the slower-limit removed.
function engineChecks(srcDir) { process.env.ENGINE_SRC = srcDir; delete require.cache[require.resolve("../beta2/engine.cjs")]; const E = require("../beta2/engine.cjs"); delete process.env.ENGINE_SRC;
  const out = [], t = (c, m) => { if (!c) out.push(m); }, A = { lat: 37.97, lng: 23.72 }, B = { lat: 37.9808, lng: 23.72 };
  const T = modes => E.makeTravel({ walk: "medium" }, modes || {}, null, null, null, null);
  const plain = T().estimate(A, B); E.judgedWay = () => ({ way: "taxi", why: "test reason" });
  const j = T().estimate(A, B); t(j.kind === "taxi" && /Your guide's pick: test reason/.test(j.note || ""), "a judged way found among the options is taken, with its reason");
  E.JUDGED_EXTRA = -100; t(T().estimate(A, B).kind === plain.kind, "a judged way slower than the limit is not taken"); E.JUDGED_EXTRA = 15;
  t(T({ [E.pairKey(A, B)]: "walk" }).estimate(A, B).kind === "walk", "the traveler's own choice wins over a judgment");
  E.judgedWay = () => ({ way: "ferry", why: "x" }); t(T().estimate(A, B).kind === plain.kind, "a judged boat with no timetable is not taken");
  { const C = { lat: 37.976, lng: 23.72 }; delete E.judgedWay; const w = T().estimate(A, C); E.judgedWay = () => ({ way: "taxi", why: "x" });
    t(w.kind === "walk" && T().estimate(A, C).kind === "walk", "a judged ride slower than walking the same way is not taken (rides review, Dec 3)"); }
  delete E.judgedWay; return out; }
engineChecks(path.join(ROOT, "src")).forEach(m => ok(false, "engine: " + m));
{ const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "judged-")); fs.cpSync(path.join(ROOT, "src"), tmp, { recursive: true });
  const f = path.join(tmp, "engine", "10-travel.js"), t0 = fs.readFileSync(f, "utf8"), t1 = t0.replace("(c === pick || ((!wk || c.min < wk.min) && c.min <= pick.min + E.JUDGED_EXTRA))", "true");
  ok(t1 !== t0, "planted engine copy could not be made"); fs.writeFileSync(f, t1);
  ok(engineChecks(tmp).length > 0, "planted engine bug not caught: the slower-limit removed");
  const t2 = t0.replace("((!wk || c.min < wk.min) && c.min <= pick.min + E.JUDGED_EXTRA)", "(c.min <= pick.min + E.JUDGED_EXTRA)");
  ok(t2 !== t0, "planted engine copy could not be made (walk limit)"); fs.writeFileSync(f, t2);
  ok(engineChecks(tmp).length > 0, "planted engine bug not caught: a judged ride slower than walking allowed"); fs.rmSync(tmp, { recursive: true, force: true }); }

// D. The built page carries the data and the hooks.
const page = process.argv[2] && fs.existsSync(process.argv[2]) ? fs.readFileSync(process.argv[2], "utf8") : null;
if (page) { ok(Object.keys(JUDGED).every(k => page.includes("JUDGED[" + JSON.stringify(k) + "]")), "built page: every judged place file is in it");
  for (const h of ["judgedWholeOf(s, all)", "judgedApart(a, b)", "E.judgedWay(a, b)", "E.judgedTogether", "\"guide-top\"", "judgedTip(s)", "judgedSig()", "judgedVisit(s)"]) ok(page.includes(h), "built page: hook missing: " + h); }
else console.log("NOT TESTED built page (no beta2-site/index.html given)");
console.log("Guide judgments proof (R-46): " + n + " checks, " + fails + " failed; " + Object.keys(plants).length + " bad judgments, " + Object.keys(copies).length + " lookup bugs and 2 engine bugs planted");
process.exit(fails ? 1 : 0);
