// R-54: the timetables of the long rides a day cannot do without, looked up ahead of time.
// A traveler's phone asks the helper for a ride's lines and the helper gives each ride 12 seconds; for a ride of 15 km
// or more the free timetable and map servers take 20 to 33 (GitHub probes, Dec 13), so on a ship day to a city an hour
// inland the first plan went back to the ship by taxi (and out by taxi too where the map shows no line). Here the same lookup the helper does (worker/transit.js:
// the published timetables first, the map for what they lack) is given all the time it needs, once per ride and kind of
// day (weekday, Saturday, Sunday), and the answers are kept in tools/rides/cache.json. tools/rides/pack.cjs ships the
// complete ones with the app (RIDEPACK). Not a test: it gathers timetable data. No AI, no spend, one ride at a time.
// Usage: node tools/rides/measure.mjs [--max 80] [--minutes 140] [--fresh-days 21] [--only "Civitavecchia"]
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { transitOptions, timetableOptions, mergeRides, setMapWait } from "../../worker/transit.js";
const require = createRequire(import.meta.url), HERE = path.dirname(fileURLToPath(import.meta.url));
// Every outside request of a run goes out under one plain client name (the lookup code is the helper's own).
{ const f0 = globalThis.fetch; globalThis.fetch = (u, o) => { const h = new Headers((o && o.headers) || {}); h.set("user-agent", "ride-timetables/1.0 (build-time timetable lookup)"); return f0(u, Object.assign({}, o, { headers: h })); }; }
const { collect, k3 } = require("./asks.cjs"), { slim } = require("./pack.cjs");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const MAX = +arg("max", 80), MINUTES = +arg("minutes", 140), FRESH = +arg("fresh-days", 21), ONLY = String(arg("only", "")).toLowerCase();
const FILE = path.join(HERE, "cache.json"), T0 = Date.now(), sleep = ms => new Promise(r => setTimeout(r, ms));
const cache = (() => { try { return JSON.parse(fs.readFileSync(FILE, "utf8")); } catch (e) { return { v: 1, rides: {} }; } })();
const save = () => fs.writeFileSync(FILE, JSON.stringify(cache, null, 0).replace(/\},"/g, '},\n"') + "\n");
setMapWait(60000); // the free map servers get a minute, not the 15 s a traveler's request can wait
// The helper keeps the ferries near a point for 60 days; one run keeps them for its own rides.
const mem = new Map(), store = { get: async k => mem.get(k) || null, put: async (k, v) => { mem.set(k, v); } };
const DOW = { wk: 3, sa: 6, su: 0 }, today = new Date().toISOString().slice(0, 10), age = d => (Date.parse(today) - Date.parse(d)) / 86400e3;
const key = r => k3(r.a) + "," + k3(r.b);
const asks = collect().list.filter(r => !ONLY || (r.a.name + " " + r.b.name).toLowerCase().includes(ONLY));
// The rides never measured first, then the ones with a kind of day still incomplete, then the oldest.
const due = asks.map(r => ({ r, c: cache.rides[key(r)] })).filter(x => !x.c || age(x.c.at) >= FRESH || ["wk", "sa", "su"].some(k => !x.c[k] || x.c[k].partial))
  .sort((x, y) => (x.c ? 1 : 0) - (y.c ? 1 : 0) || (x.c && y.c ? Date.parse(x.c.at) - Date.parse(y.c.at) : 0));
console.log(`${asks.length} long rides asked by the saved trips; ${due.length} to look up (never measured, incomplete, or older than ${FRESH} days); at most ${MAX} this run, ${MINUTES} min`);
let done = 0, full = 0;
for (const { r } of due) {
  if (done >= MAX || Date.now() - T0 > MINUTES * 60000) break; done++;
  const t0 = Date.now(), k = key(r), was = cache.rides[k];
  // The map (rail lines and ferries between the two places): the same whatever the day, asked once, three tries.
  let map = null, mapWhy = "";
  for (let t = 0; t < 3 && !map; t++) { try { map = await transitOptions(r.a, r.b, store); if (map.partial && t < 2) { mapWhy = (map.why || []).join(" | ").slice(0, 160); map = null; await sleep(20000 * (t + 1)); } } catch (e) { mapWhy = String(e && e.message).slice(0, 120); await sleep(20000 * (t + 1)); } }
  const out = { a: r.a, b: r.b, km: r.km, at: today };
  for (const kd of ["wk", "sa", "su"]) {
    // The published timetable for that kind of day (every hour from 6 am to 8 pm), two tries for the hours it missed.
    let tt = null, missed = null;
    for (let t = 0; t < 2; t++) { try { const x = await timetableOptions(r.a, r.b, DOW[kd]); const m = x.missed || 0; if (!tt || m < missed) { tt = x; missed = m; } if (!m) break; } catch (e) {} await sleep(8000); }
    const partial = !tt || !map || !!map.partial || missed > 0, opts = mergeRides(tt, map);
    // A complete answer replaces what was kept; an incomplete one never replaces a complete one.
    out[kd] = partial && was && was[kd] && !was[kd].partial ? was[kd] : Object.assign(slim(opts), partial ? { partial: true } : {});
    await sleep(2500);
  }
  if (["wk", "sa", "su"].some(kd => out[kd] !== (was && was[kd]))) cache.rides[k] = out;
  const ok = ["wk", "sa", "su"].filter(kd => !out[kd].partial).length; if (ok === 3) full++;
  console.log(`${String(done).padStart(3)} ${ok === 3 ? "full   " : ok ? "partly " : "partial"} ${Math.round((Date.now() - t0) / 1000)} s  ${r.km} km  ${(r.a.name || k3(r.a)).slice(0, 30)} -> ${(r.b.name || k3(r.b)).slice(0, 30)}: ${["wk", "sa", "su"].map(kd => kd + " " + (out[kd].o.map(o => o.mode + " " + o.min).join("/") || "none")).join("; ")}${map ? "" : "  (map busy: " + mapWhy + ")"}`);
  save();
}
const all = Object.values(cache.rides), comp = all.filter(c => ["wk", "sa", "su"].every(k => c[k] && !c[k].partial)).length;
console.log(`looked up ${done} rides this run (${full} complete); kept: ${all.length} rides, ${comp} complete for all three kinds of day`);
