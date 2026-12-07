#!/usr/bin/env node
// Rule R-46 screen check, visit lengths (Dec 7): on a built Beta 2, the saved test trip's Naples port day with three sights
// whose guide minutes fall outside the judged range (tools/judged/naples.json "visit"): the plan must give each a length
// inside its range, and the stop card on screen must show that same length. A copy of the page with the judged lengths
// ignored must fail (planted bug). Usage: node tools/judged/screen-check.cjs [beta2-site]   (exit 1 on any failure)
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = require('path').join(__dirname, '..', '..'), SITE = process.argv[2] || require('path').join(ROOT, 'beta2-site');
const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/beta2/corpus/f01-naples-capri.json'), 'utf8'));
const days = c.days.map(d => { const x = Object.assign({}, d); delete x.i; delete x.sites; delete x.wx; delete x.missing; delete x.order;
  for (const k of ['portArrive', 'allAboard', 'boardAt']) if (typeof x[k] === 'number') x[k] = String(Math.floor(x[k] / 60)).padStart(2, '0') + ':' + String(x[k] % 60).padStart(2, '0'); else if (x[k] == null) delete x[k];
  for (const k of ['lodging', 'booked', 'locked', 'thru', 'order', 'only', 'mealAt', 'mealPrefs']) if (x[k] == null || typeof x[k] === 'object') delete x[k];
  x.cityKey = d.city; if (d.point && d.type === 'port') x.pier = { name: d.point.name, lat: d.point.lat, lng: d.point.lng }; x.destination = d.city && c.cities[d.city] ? c.cities[d.city].name : d.typed || d.destination || ''; return x; });
const di = days.findIndex(d => d.cityKey === 'naples');
const trip = { id: 'visit-check', name: 'visit check', style: c.style || 'mix', active: 0, days, lodging: {}, journal: {}, prefs: c.prefs || {}, legModes: c.legModes || {} };
const PICK = ['src-q859732', 'src-q645041', 'src-q220221'];
const J = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/judged/naples.json'), 'utf8'));
const range = name => { const id = Object.keys(J.places).find(k => J.places[k].names.length === 1 && J.places[k].names[0] === name); const v = (J.visit || []).find(x => x.at === id); return v ? [v.lo, v.hi] : null; };
const NAMES = ['Certosa di San Martino', "Castel dell'Ovo", 'Stazione Zoologica Anton Dohrn'];
const dur = m => (m >= 60 ? Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '') : m + ' min');
async function run(html) {
  const sv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); }).listen(0);
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 412, height: 915 } }), p = await ctx.newPage();
  await p.addInitScript(([t, cs]) => { if (!localStorage.getItem('b2:__c')) { localStorage.setItem('b2:__c', '1'); localStorage.setItem('b2:wayside.trip2', t); localStorage.setItem('b2:wayside.cities', cs); localStorage.setItem('b2:kairoute.lobbySeen', '1'); ['intro1', 'sunprincess1', 'spread1', 'bible1'].forEach(k => localStorage.setItem('b2:kairoute.' + k, '1')); } }, [JSON.stringify(trip), JSON.stringify(c.cities)]);
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' })); // no network: the judged data is in the page
  await p.goto('http://localhost:' + sv.address().port + '/'); await p.waitForTimeout(2500);
  await p.evaluate(([i, s]) => window.__kairouteEdit(i, { selected: s, autoEmpty: false }), [di, PICK]);
  await p.evaluate(i => window.__kairouteGo('plan', i), di); await p.waitForTimeout(8000);
  const plan = await p.evaluate(([i, ids]) => { const ep = window.__kairouteEngine2()[i] || {}; return (ep.items || []).filter(x => ids.includes(String(x.id))).map(x => ({ name: x.name, min: x.min })); }, [di, PICK]);
  const txt = await p.evaluate(() => document.body.innerText);
  await b.close(); sv.close();
  const bad = [];
  for (const n of NAMES) { const rg = range(n), it = plan.find(x => x.name === n);
    if (!rg) { bad.push(n + ': no judged range in naples.json'); continue; }
    if (!it) { bad.push(n + ': not planned'); continue; }
    if (it.min < rg[0] || it.min > rg[1]) bad.push(n + ': planned ' + it.min + ' min, judged ' + rg[0] + '-' + rg[1]);
    const k = txt.indexOf(n + '\n' + dur(it.min) + ' ');
    if (k < 0) bad.push(n + ': the stop card does not show ' + dur(it.min)); }
  return { bad, plan }; }
(async () => {
  const page = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const real = await run(page);
  console.log('plan: ' + real.plan.map(x => x.name + ' ' + x.min + ' min').join('; '));
  real.bad.forEach(m => console.log('FAIL ' + m));
  const hook = 'v = Math.min(r.hi, Math.max(r.lo, m)); break;', planted = page.replace(hook, 'break;');
  let caught = false; if (planted !== page) caught = (await run(planted)).bad.length > 0;
  console.log(caught ? 'ok   planted, caught: judged visit lengths ignored' : 'FAIL planted bug not caught: judged visit lengths ignored');
  const fails = real.bad.length + (caught ? 0 : 1);
  console.log('Visit length screen check (R-46): ' + (NAMES.length * 2 + 1) + ' checks, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
