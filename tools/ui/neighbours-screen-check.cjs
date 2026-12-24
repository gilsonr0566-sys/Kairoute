// Neighbours side by side, on the screen (rule R-44; Richard, Nov 28 2026: "Why are they not together. Is the acropolis
// museum there too"). The engine check (tools/beta2/neighbours-check.cjs) plans the saved test trips with their saved
// guides; the live app plans Athens with its own built-in guide, folded (R-16: the Acropolis visit holds its parts), and
// there, on build 183afd4c, the Day plan still went Acropolis, Kapnikarea, Lycabettus, then back to the Acropolis Museum
// (joining them rode 14 min more, over the 10 then allowed). This reads the Day plan the traveler SEES in the BUILT
// Beta 2 app (never the demo; no internet, no AI), with no saved guide, so the app's own Athens guide is used.
//   1 SCREEN    the Athens day with the Acropolis, the Acropolis Museum, Lycabettus Hill and Panagia Kapnikarea picked: the
//               museum is the stop just before or after the Acropolis, and every pick is planned.
//   1b NO ROUTES the same with none of the routes measured at build time (R-50 pack emptied).
//   1c ENGINE   the page's own engine plans a saved test day the rule decides (Corpus Christi: two art places 429 m apart together).
//   2 PLANTED   the same (1b and 1c), on copies of the built app (a) with the allowance back at 10 minutes (the live escape) and (b) with
//               the rule switched off: each must fail, else the check is blind.
// Usage: node tools/ui/neighbours-screen-check.cjs [beta2-site/index.html]
'use strict';
const { chromium } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs'), os = require('os');
const ROOT = path.join(__dirname, '..', '..'), FILE = path.resolve(process.argv[2] || path.join(ROOT, 'beta2-site', 'index.html'));
const R = require('../beta2/screen-rules.cjs');
const log = s => console.log(s);
const PLANTS = [['the allowance back at 10 minutes (the live escape)', 'E.SIDE_ALLOW_MIN = 15', 'E.SIDE_ALLOW_MIN = 10'],
  ['the rule switched off', 'if (pick) { order = pick.o; cur = pick.c; } }', 'if (false) { order = pick.o; } }']];
const PICKS = { acropolis: 'Acropolis and Parthenon', acromuseum: 'Acropolis Museum', lycabettus: 'Lycabettus Hill', kapnikarea: 'Panagia Kapnikarea' };
function serve(file) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u === '/' || u === '/index.html' ? file : path.join(path.dirname(FILE), u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  s.listen(0, () => res({ url: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
// The Athens days of the saved Greece test trip, with no saved guide: the app builds Athens from its own guide.
function trip() {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'beta2', 'corpus', 'athens-booked.json'), 'utf8')), sel = Object.keys(PICKS);
  const days = c.days.map((d, i) => { const x = Object.assign({}, d); delete x.i; delete x.sites; delete x.wx; delete x.missing; delete x.order;
    x.cityKey = d.city; x.destination = d.city && c.cities[d.city] ? c.cities[d.city].name : d.destination || '';
    if (i === 1) Object.assign(x, { selected: sel.slice(), mine: sel.slice(), locked: null, own: null }); return x; });
  return { id: 'neigh-screen', name: c.name || 'Athens', style: c.style || 'mix', active: 0, days, lodging: {}, journal: {}, prefs: c.prefs || {}, legModes: c.legModes || {} };
}
const SEED = ([t]) => { try { const ls = localStorage; if (!ls.getItem('b2:__copied')) { ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  ls.setItem('b2:wayside.trip2', t); ls.setItem('b2:kairoute.lobbySeen', '1');
  ['intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } } catch (e) {} };
// The Day plan of day 2 as shown: the numbered stops in order. Returns { stops } or { untested }.
async function readDay(browser, file) {
  const srv = await serve(file), ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, timezoneId: 'America/Chicago' });
  try {
    await ctx.addInitScript(SEED, [JSON.stringify(trip())]);
    await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
    const p = await ctx.newPage(); await p.goto(srv.url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    const text = await p.evaluate(async () => { if (!window.__kairouteGo) return null; window.__kairouteGo('plan', 1); await new Promise(r => setTimeout(r, 1500)); return document.body.innerText; }).catch(() => null);
    if (!text) return { untested: 'the Day plan did not open' };
    return { stops: R.parse(text).rows.filter(r => /^\d+$/.test(r.key)).map(r => r.name) };
  } finally { await ctx.close(); srv.close(); }
}
// The same rule read on the page's own engine (KEngine, as built) with a saved test trip it decides: the Corpus Christi
// day of art places, where the Art Center and the Bayfront 429 m apart are planned together only by the rule
// (tools/beta2/neighbours-check.cjs part 3 finds it). Since the traveler's own hotel takes its ground height (E127,
// Dec 23), the Athens day above is ordered with the museum beside the Acropolis even with the rule off, so the planted
// copies need this second day to be caught.
const TABLE = { file: 'corpus-christi.json', day: 1, a: 'Art Center of Corpus Christi', b: 'The Bayfront' };
async function engineDay(browser, file) {
  const srv = await serve(file), ctx = await browser.newContext({ viewport: { width: 412, height: 915 } });
  try { await ctx.addInitScript(SEED, [JSON.stringify(trip())]); await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
    const p = await ctx.newPage(); await p.goto(srv.url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
    const b = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'beta2', 'corpus', TABLE.file), 'utf8'));
    const st = await p.evaluate(([b, i]) => { if (typeof KEngine === 'undefined' || !KEngine.planTrip) return null; const d = KEngine.planTrip(b)[i]; return d && d.items ? d.items.filter(x => x.t === 'stop').map(x => x.name) : null; }, [b, TABLE.day]).catch(() => null);
    return st ? { stops: st } : { untested: "the page's engine did not plan the day" };
  } finally { await ctx.close(); srv.close(); }
}
const judgeTable = st => { const i = st.indexOf(TABLE.a), j = st.indexOf(TABLE.b); return i < 0 || j < 0 ? `not planned: ${[TABLE.a, TABLE.b].filter(n => !st.includes(n)).join(', ')}` : Math.abs(i - j) === 1 ? null : `${TABLE.a} and ${TABLE.b} are split: ${st.join(' > ')}`; };
const judge = stops => { const at = n => stops.findIndex(s => s === n || s.startsWith(n)), miss = Object.values(PICKS).filter(n => at(n) < 0);
  if (miss.length) return `not planned: ${miss.join(', ')} (the day: ${stops.join(' > ')})`;
  return Math.abs(at(PICKS.acropolis) - at(PICKS.acromuseum)) === 1 ? null : `the Acropolis Museum is not next to the Acropolis: ${stops.join(' > ')}`; };
(async () => {
  if (!fs.existsSync(FILE)) { log(`NOT TESTED: no built app at ${FILE} (sh build-beta2.sh). An unrun check is never a pass.`); process.exit(1); }
  const browser = await chromium.launch(); let bad = 0;
  try {
    const d = await readDay(browser, FILE);
    if (d.untested) { log(`NOT TESTED 1 SCREEN: ${d.untested}`); bad++; }
    else { const why = judge(d.stops); if (why) { log(`FAIL 1 SCREEN Athens day 2: ${why}`); bad++; } else log(`1 SCREEN    ok   Athens day 2 with the app's own guide: ${d.stops.join(' > ')}`); }
    // 1b The same day with none of the routes measured at build time (R-50: a place or a pair not measured yet): the rule
    // must hold on the straight-line guess too, and the planted copies are made from this one, where the guess puts the
    // museum apart (with the measured Athens routes the day is ordered well with or without the allowance).
    const built = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'neigh-screen-')), PACK = /var ROUTEPACK = \[[^\n]*\];\n/;
    if ((built.match(new RegExp(PACK.source, 'g')) || []).length !== 1) { log('NOT TESTED 1b: the measured routes (var ROUTEPACK) are not in the built app once (update this check)'); bad++; }
    const html = built.replace(PACK, 'var ROUTEPACK = [];\n'), f0 = path.join(tmp, 'index.html'); fs.writeFileSync(f0, html);
    const d0 = await readDay(browser, f0);
    if (d0.untested) { log(`NOT TESTED 1b NO ROUTES: ${d0.untested}`); bad++; }
    else { const why = judge(d0.stops); if (why) { log(`FAIL 1b NO ROUTES Athens day 2: ${why}`); bad++; } else log(`1b NO ROUTES ok  the same day with no measured routes: ${d0.stops.join(' > ')}`); }
    const t0 = await engineDay(browser, FILE);
    if (t0.untested) { log(`NOT TESTED 1c ENGINE: ${t0.untested}`); bad++; }
    else { const why = judgeTable(t0.stops); if (why) { log(`FAIL 1c ENGINE ${TABLE.file} day ${TABLE.day + 1}: ${why}`); bad++; } else log(`1c ENGINE    ok  the page's own engine, ${TABLE.file} day ${TABLE.day + 1}: ${t0.stops.join(' > ')}`); }
    for (const [what, from, to] of PLANTS) {
      if (html.split(from).length !== 2) { log(`NOT TESTED 2 PLANTED (${what}): its text is not in the built app once (update this check)`); bad++; continue; }
      const f = path.join(tmp, 'index.html'); fs.writeFileSync(f, html.replace(from, to));
      const m = await readDay(browser, f), t = await engineDay(browser, f);
      if (m.untested && t.untested) { log(`NOT TESTED 2 PLANTED (${what}): ${m.untested}; ${t.untested}`); bad++; continue; }
      const why = (!m.untested && judge(m.stops)) || (!t.untested && judgeTable(t.stops));
      if (why) log(`2 PLANTED   caught (${what}): ${why}`); else { bad++; log(`2 PLANTED   MISSED (${what}): the Athens day reads ${m.stops ? m.stops.join(' > ') : '?'}; ${TABLE.file} day ${TABLE.day + 1} reads ${t.stops ? t.stops.join(' > ') : '?'}`); }
    }
    fs.rmSync(tmp, { recursive: true, force: true });
  } finally { await browser.close(); }
  log(`neighbours-screen-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
