// One-off look at the live helper after the Dec 4 deploy (not a test): which known cases come back marked.
import fs from "node:fs";
const H = "https://kairoute-ai.rickgilson.workers.dev/sources?city=", O = { headers: { origin: "https://gilsonr0566-sys.github.io" } };
const want = { "Southampton, England": /Netley Castle/, "Paris, France": /Sorbonne|Normale|Mines|Sciences Po|arrondissement|Eiffel|Louvre/, "Istanbul, Turkey": /Marmaray|Maiden|Hagia Sophia/, "Vienna, Austria": /Riding School|Burgtheater/ };
const out = {};
for (const [city, re] of Object.entries(want)) {
  let j = null; for (let t = 0; t < 4 && !(j && j.stops); t++) { try { const r = await fetch(H + encodeURIComponent(city), O); j = await r.json(); } catch (e) { j = { error: e.message }; } if (!(j && j.stops)) await new Promise(r => setTimeout(r, 15000)); }
  out[city] = j && j.stops ? { factsMissed: j.factsMissed, stops: j.stops.filter(x => re.test(x.name)).map(x => ({ name: x.name, kinds: x.kinds, home: x.home, gone: x.gone, heritage: x.heritage, src: x.src })) } : j;
}
fs.mkdirSync("tools/places/probe", { recursive: true }); fs.writeFileSync("tools/places/probe/home-live.json", JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
