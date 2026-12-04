// One-off lookup (not a test): what the encyclopedia (Wikidata) says each saved source place IS, how it is used now
// (P5817 state of use, P366 has use), and every class above each of its kinds, with English labels. Written so the
// codes the app uses for "a home or flats now" are read from the real data, never guessed (Dec 4 thread "Drop former
// sights that are homes now"). Runs on GitHub (this machine can't reach Wikidata); output: kind-probe-out.json.
import fs from "node:fs";
const UA = { "user-agent": "KairouteKindProbe/1.0 (https://github.com/gilsonr0566-sys/Kairoute)", accept: "application/sparql-results+json" };
const groups = JSON.parse(fs.readFileSync(new URL("./kind-probe-ids.json", import.meta.url))), ids = [...new Set(Object.values(groups).flat())];
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function sparql(q, tries = 4) {
  for (let t = 0; t < tries; t++) {
    try { const r = await fetch("https://query.wikidata.org/sparql", { method: "POST", headers: { ...UA, "content-type": "application/x-www-form-urlencoded" }, body: "format=json&query=" + encodeURIComponent(q) });
      if (r.ok) return (await r.json()).results.bindings; console.error("sparql", r.status); } catch (e) { console.error("sparql err", e.message); }
    await sleep(3000 * (t + 1)); }
  return null;
}
const q = u => u.split("/").pop();
const chunk = (a, n) => { const o = []; for (let i = 0; i < a.length; i += n) o.push(a.slice(i, i + n)); return o; };
const out = { facts: {}, anc: {}, labels: {}, search: {}, useCounts: null, failed: [] };
const terms = ["Sciences Po", "Netley Castle", "Sorbonne", "residential building", "apartment building", "house", "private residence", "residence", "country house", "dwelling", "university building", "tunnel", "railway tunnel", "undersea tunnel", "rail transport line", "commuter rail", "arrondissement of Paris", "municipal arrondissement", "in use", "private property", "housing", "flat", "condominium", "converted building", "state of use", "has use"];
for (const s of terms) { try { const r = await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&language=en&limit=7&type=${s === "state of use" || s === "has use" ? "property" : "item"}&search=` + encodeURIComponent(s), { headers: UA }); const j = await r.json(); out.search[s] = (j.search || []).map(x => [x.id, x.label, x.description]); } catch (e) { out.failed.push("search " + s); } await sleep(300); }
const all = [...new Set([...ids, ...Object.values(out.search).flat().map(x => x[0]).filter(x => /^Q/.test(x))])];
for (const part of chunk(all, 120)) {
  const b = await sparql(`SELECT ?item ?p ?v WHERE { VALUES ?item { ${part.map(x => "wd:" + x).join(" ")} } VALUES ?p { wdt:P31 wdt:P5817 wdt:P366 wdt:P1435 wdt:P576 wdt:P625 } ?item ?p ?v }`);
  if (!b) { out.failed.push("facts " + part[0]); continue; }
  for (const x of b) { const f = out.facts[q(x.item.value)] ||= {}; (f[q(x.p.value)] ||= []).push(x.v.type === "uri" ? q(x.v.value) : x.v.value); }
  await sleep(500);
}
const classes = [...new Set(Object.values(out.facts).flatMap(f => [...(f.P31 || []), ...(f.P366 || [])]))];
console.log("items with facts", Object.keys(out.facts).length, "classes", classes.length);
for (const part of chunk(classes, 30)) {
  const b = await sparql(`SELECT ?c ?a WHERE { VALUES ?c { ${part.map(x => "wd:" + x).join(" ")} } ?c wdt:P279* ?a }`);
  if (!b) { out.failed.push("anc " + part[0]); continue; }
  for (const x of b) (out.anc[q(x.c.value)] ||= []).push(q(x.a.value));
  await sleep(500);
}
out.useCounts = await sparql(`SELECT ?u (COUNT(?i) AS ?n) WHERE { ?i wdt:P5817 ?u } GROUP BY ?u ORDER BY DESC(?n) LIMIT 60`);
if (out.useCounts) out.useCounts = out.useCounts.map(x => [q(x.u.value), +x.n.value]);
const lab = [...new Set([...all, ...classes, ...Object.values(out.anc).flat(), ...Object.values(out.facts).flatMap(f => Object.values(f).flat()).filter(v => /^Q\d+$/.test(v)), ...(out.useCounts || []).map(x => x[0])])];
for (const part of chunk(lab, 300)) {
  const b = await sparql(`SELECT ?x ?l WHERE { VALUES ?x { ${part.map(x => "wd:" + x).join(" ")} } ?x rdfs:label ?l FILTER(LANG(?l) = "en") }`);
  if (!b) { out.failed.push("labels " + part[0]); continue; }
  for (const x of b) out.labels[q(x.x.value)] = x.l.value;
  await sleep(400);
}
// The map's own tags for the same items (OpenStreetMap: building=apartments, access=private...), asked per city.
out.osm = {};
for (const [g, list] of Object.entries(groups)) {
  const pts = list.map(id => (out.facts[id] && out.facts[id].P625 || [])[0]).filter(Boolean).map(w => w.match(/Point\(([-\d.]+) ([-\d.]+)\)/)).filter(Boolean).map(m => ({ lng: +m[1], lat: +m[2] }));
  if (!pts.length) continue;
  const med = k => pts.map(p => p[k]).sort((a, b) => a - b)[pts.length >> 1], c = { lat: med("lat"), lng: med("lng") };
  for (const part of chunk(list, 150)) {
    const q = `[out:json][timeout:60];nwr["wikidata"~"^(${part.join("|")})$"](around:30000,${c.lat},${c.lng});out tags;`;
    let ok = false;
    for (const ep of ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]) {
      try { const r = await fetch(ep, { method: "POST", headers: { ...UA, accept: "application/json", "content-type": "application/x-www-form-urlencoded" }, body: "data=" + encodeURIComponent(q) });
        if (!r.ok) { console.error("osm", ep, r.status); continue; } const j = await r.json(); for (const e of j.elements || []) { const w = e.tags && e.tags.wikidata; if (w) (out.osm[w] ||= []).push(e.tags); } ok = true; break; } catch (e) { console.error("osm err", e.message); }
    }
    if (!ok) out.failed.push("osm " + g); await sleep(2000);
  }
}
// The English encyclopedia's opening lines for each item (what it is used for today, in words).
out.wiki = {};
const titles = {};
for (const part of chunk(ids, 300)) { const b = await sparql(`SELECT ?item ?t WHERE { VALUES ?item { ${part.map(x => "wd:" + x).join(" ")} } ?a schema:about ?item ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?t }`); if (!b) { out.failed.push("titles " + part[0]); continue; } for (const x of b) titles[x.t.value] = q(x.item.value); await sleep(400); }
for (const part of chunk(Object.keys(titles), 20)) {
  try { const r = await fetch("https://en.wikipedia.org/w/api.php?action=query&format=json&prop=extracts&exintro=1&explaintext=1&exlimit=20&redirects=1&titles=" + encodeURIComponent(part.join("|")), { headers: UA }); const j = await r.json();
    const red = {}; for (const x of [...(j.query.normalized || []), ...(j.query.redirects || [])]) red[x.to] = red[x.from] || x.from;
    for (const pg of Object.values(j.query.pages || {})) { const t = red[pg.title] || pg.title, id = titles[t] || titles[pg.title]; if (id && pg.extract) out.wiki[id] = pg.extract.slice(0, 1500); }
  } catch (e) { out.failed.push("wiki " + part[0]); }
  await sleep(250);
}
fs.writeFileSync("kind-probe-out.json", JSON.stringify(out));
console.log("done; failed:", out.failed.length, out.failed.slice(0, 10));
