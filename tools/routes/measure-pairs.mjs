// R-50: the street route on foot between every two stops of a place that a plan may walk between, measured ahead of time
// and shipped with the app (tools/routes/pack.cjs -> ROUTEPACK), so a walk is timed from its real route even when the
// helper can't be reached (offline, at sea, busy). The real-world check measures only the walks the test trips' plans
// take today; a traveler who picks other sights walks between other pairs, and those were timed from the straight line.
// Pairs: each place's sights as the engine lists them (E.applyPlaces over every saved test trip: the guide's sights, the
// travel guide's own, towns a day away), with the piers, hotels and other day starts of the test trips, every two of them
// between 200 m and 1.7 km apart in a straight line (the longest walk any test plan takes is 1.66 km; under 200 m the
// straight line is near enough). Measured one way (A to B, with its climb); the app reads the other way round with the
// climb as the drop. Already measured pairs (this file, or tools/truth/real-world-cache.json) are skipped, so a run picks
// up where the last stopped. Free public router, one request every 2.5 s; no AI, no spend.
// Usage: node tools/routes/measure-pairs.mjs [--max 1500] [--dry]   (needs the internet: .github/workflows/route-pairs.yml)
import fs from 'fs'; import path from 'path'; import { createRequire } from 'module'; import { fileURLToPath } from 'url';
import { brouterNear } from './brouter.mjs';
const require = createRequire(import.meta.url), HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, '..', '..');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const MAX = +arg('max', 1500), DRY = process.argv.includes('--dry'), OUT = path.join(HERE, 'pairs-cache.json');
const pt = p => (+p.lat).toFixed(4) + ',' + (+p.lng).toFixed(4), fin = n => typeof n === 'number' && isFinite(n);

export function pairs() {
  const E = require(path.join(ROOT, 'tools', 'beta2', 'engine.cjs'));
  const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
  for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f))); places[p.key] = p; }
  const dir = path.join(ROOT, 'tools', 'beta2', 'corpus'), by = {};
  const add = (k, p) => { if (!k || !p || !fin(+p.lat) || !fin(+p.lng)) return; (by[k] = by[k] || new Map()).set(pt(p), { lat: +(+p.lat).toFixed(4), lng: +(+p.lng).toFixed(4) }); };
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
    const b = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), bb = E.applyPlaces(b, places);
    for (const [k, c] of Object.entries(bb.cities || {})) for (const s of c.sites || []) add(k, s);
    for (const d of b.days || []) for (const p of [d.point, d.lodging, d.hotel]) add(d.city, p);
  }
  const out = [];
  for (const k of Object.keys(by).sort()) { const s = [...by[k].values()].sort((a, b) => pt(a) < pt(b) ? -1 : 1);
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) { const d = E.hav(s[i], s[j]); if (d > 0.2 && d <= 1.7) out.push({ place: k, from: s[i], to: s[j], straight: d }); } }
  return out;
}

function load() { try { return JSON.parse(fs.readFileSync(OUT, 'utf8')).walks || []; } catch (e) { return []; } }
function save(walks) {
  walks.sort((a, b) => (a.place + pt(a.from) + pt(a.to)) < (b.place + pt(b.from) + pt(b.to)) ? -1 : 1);
  fs.writeFileSync(OUT, JSON.stringify({ note: 'R-50: street routes on foot between the stops of each place, measured by tools/routes/measure-pairs.mjs (BRouter, hiking profile; up = metres climbed from "from" to "to"). Shipped with the app by tools/routes/pack.cjs.', walks }, null, 0).replace(/\},\{"place"/g, '},\n{"place"') + '\n');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const all = pairs(), walks = load(), have = new Set();
  for (const w of walks) { have.add(pt(w.from) + '|' + pt(w.to)); have.add(pt(w.to) + '|' + pt(w.from)); }
  try { for (const r of JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'real-world-cache.json'), 'utf8')).rides || []) if (r.kind === 'walk' && r.realKm > 0) { have.add(pt(r.from) + '|' + pt(r.to)); have.add(pt(r.to) + '|' + pt(r.from)); } } catch (e) { }
  // Short pairs first: they are the walks a plan takes most.
  const todo = all.filter(p => !have.has(pt(p.from) + '|' + pt(p.to))).sort((a, b) => a.straight - b.straight);
  console.log(`Street routes between stops: ${all.length} pairs in ${new Set(all.map(p => p.place)).size} places; ${all.length - todo.length} measured already; ${todo.length} to go; this run asks up to ${MAX}`);
  if (DRY) process.exit(0);
  const sleep = ms => new Promise(r => setTimeout(r, ms)); let last = 0, ok = 0, bad = 0; const errs = {};
  for (const p of todo.slice(0, MAX)) {
    const w = last + 2500 - Date.now(); if (w > 0) await sleep(w); last = Date.now();
    try { const b = await brouterNear(p, 'hiking-mountain');
      // A route over three times the straight line (and 2 km more) is the router joining an end to the wrong shore, not a walk.
      if (!(b.km > 0) || b.km > 3 * p.straight + 2) throw new Error('no sensible route'); // (shorter than the straight line: kept, pack.cjs leaves it out)
      walks.push({ place: p.place, from: p.from, to: p.to, km: +b.km.toFixed(2), up: b.up != null ? Math.round(b.up) : null, ...(b.moved ? { moved: b.moved } : {}), measured: new Date().toISOString().slice(0, 10) }); ok++;
    } catch (e) { bad++; const k = String(e.message || e).replace(/\d+/g, '#').slice(0, 80); errs[k] = (errs[k] || 0) + 1; }
    if ((ok + bad) % 100 === 0) { save(walks); console.log(`  ${ok + bad} asked: ${ok} measured, ${bad} no answer`); }
  }
  save(walks);
  console.log(`Done: ${ok} measured, ${bad} no answer${bad ? ' (' + Object.entries(errs).map(([k, n]) => n + ' x ' + k).join('; ') + ')' : ''}; ${walks.length} kept in ${path.relative(ROOT, OUT)}; ${Math.max(0, todo.length - MAX)} still to go`);
}
