#!/usr/bin/env node
// Rule R-46 screen check, judged apart (Dec 9): two sights the guide judged as separate visits ("apart") are never told
// to the planner as one standing inside the other. Found by the AI review of Richard's Rome day (b01, Jul 13): "St Peter's
// Basilica 2 h · Includes Vatican Museums" although rome-from-civitavecchia.json judges them apart; the map area test
// (inArea) put the Museums inside the Basilica's area and the planner bucket passed that on. On a built Beta 2 with the
// Le Havre test trip (Paris: the Eiffel Tower stands on the Champ de Mars, judged apart in paris.json) every sight's
// "in" list in the planner bucket must leave out every sight judged apart from it. A copy of the page with the judged
// apart test removed from the bucket must fail (planted bug).
// Usage: node tools/judged/apart-check.cjs [beta2-site]   (exit 1 on any failure)
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), SITE = process.argv[2] || path.join(ROOT, 'beta2-site');
const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/beta2/corpus/g07-lehavre.json'), 'utf8'));
const days = c.days.map(d => { const x = Object.assign({}, d); delete x.i; delete x.sites; delete x.wx; delete x.missing; delete x.order;
  for (const k of ['portArrive', 'allAboard', 'boardAt']) if (typeof x[k] === 'number') x[k] = String(Math.floor(x[k] / 60)).padStart(2, '0') + ':' + String(x[k] % 60).padStart(2, '0'); else if (x[k] == null) delete x[k];
  for (const k of ['lodging', 'booked', 'locked', 'thru', 'order', 'only', 'mealAt', 'mealPrefs']) if (x[k] == null || typeof x[k] === 'object') delete x[k];
  x.cityKey = d.city; if (d.point && d.type === 'port') x.pier = { name: d.point.name, lat: d.point.lat, lng: d.point.lng }; x.destination = d.city && c.cities[d.city] ? c.cities[d.city].name : d.typed || d.destination || ''; return x; });
const trip = { id: 'apart-check', name: 'apart check', style: c.style || 'mix', active: 0, days, lodging: {}, journal: {}, prefs: c.prefs || {}, legModes: c.legModes || {} };
async function run(html) {
  const sv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); }).listen(0);
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 412, height: 915 } }), p = await ctx.newPage();
  await p.addInitScript(([t, cs]) => { if (!localStorage.getItem('b2:__c')) { localStorage.setItem('b2:__c', '1'); localStorage.setItem('b2:wayside.trip2', t); localStorage.setItem('b2:wayside.cities', cs); localStorage.setItem('b2:kairoute.lobbySeen', '1'); ['intro1', 'sunprincess1', 'spread1', 'bible1'].forEach(k => localStorage.setItem('b2:kairoute.' + k, '1')); } }, [JSON.stringify(trip), JSON.stringify(c.cities)]);
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' })); // no network: the judged data is in the page
  await p.goto('http://localhost:' + sv.address().port + '/'); await p.waitForTimeout(2500);
  // The map's answer the app would get online (the helper's area lookup): the Eiffel Tower stands inside the Champ de
  // Mars. Offline the app has no map areas, so the check gives it this one, as the map says it.
  const set = await p.evaluate(() => { const A = window.__kairouteArea; for (let i = 0; i < 12; i++) { let ks; try { ks = A.keysFor(i); } catch (e) { continue; }
    const k = ks.find(x => /^src-q243$/.test(String(x.id))); if (k) { A.set({ [k.key]: [{ n: 'Champ de Mars', en: 'Champ de Mars' }] }); return true; } } return false; });
  const B = await p.evaluate(() => window.__kairouteBucket(false));
  const r = { pairs: 0, bad: [], set };
  for (const C of Object.values(B.cities || {})) { const sites = (C.sites || []).concat(C.farther || []);
    for (const f of fs.readdirSync(path.join(ROOT, 'tools/judged')).filter(x => /\.json$/.test(x))) { const J = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/judged', f), 'utf8'));
      const find = id => { const P = J.places && J.places[id]; return P ? sites.find(s => (P.names || []).includes(s.name)) : null; };
      for (const x of J.apart || []) { const A = find(x.a), Bs = find(x.b); if (!A || !Bs) continue; r.pairs++;
        if ((A.in || []).map(String).includes(String(Bs.id))) r.bad.push(A.name + ' is told to stand inside ' + Bs.name + ' (judged apart in ' + f + ')');
        if ((Bs.in || []).map(String).includes(String(A.id))) r.bad.push(Bs.name + ' is told to stand inside ' + A.name + ' (judged apart in ' + f + ')'); } } }
  await b.close(); sv.close(); return r; }
(async () => {
  const page = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8'); let fails = 0;
  const real = await run(page);
  console.log('judged-apart pairs seen on the test trip: ' + real.pairs);
  if (!real.set) { console.log('FAIL could not give the app the map area of the Eiffel Tower'); fails++; }
  if (!real.pairs) { console.log('FAIL the test trip has no judged-apart pair: the check would prove nothing'); fails++; }
  real.bad.forEach(m => { console.log('FAIL ' + m); fails++; });
  const hook = ' && !(typeof judgedApart === "function" && judgedApart(s, a))).map(a => a.id)', planted = page.replace(hook, ').map(a => a.id)');
  let caught = false; if (planted !== page) caught = (await run(planted)).bad.length > 0;
  console.log(caught ? 'ok   planted, caught: judged-apart sights folded by the map area' : 'FAIL planted bug not caught: judged-apart sights folded by the map area'); if (!caught) fails++;
  console.log('Judged apart screen check (R-46): ' + (real.pairs + 2) + ' checks, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
