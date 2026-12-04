// A part of a bigger visit is never offered or planned as a sight of its own, on EVERY saved test trip (Rule R-16;
// Richard, Nov 28 2026, his Athens screenshot: Choose sights offered the Erechtheion, "Right next to: Acropolis and
// Parthenon (its own stop)", and the Theatre of Dionysus, both inside the Acropolis's grounds and on its ticket).
// The sight rules check (tools/beta2/sight-rules-check.cjs) holds the rule to made-up lists; this reads what the traveler
// SEES in the BUILT Beta 2 app (never the demo; no internet, no AI), on Choose sights and the Day plan of every day ashore.
//   1 AS SAVED  every trip as it is: no Choose sights card whose own words put it on, in or within another card that is a
//               ticketed ground (an ancient site, castle, fortress, ruins, monastery: its kind tag on screen), the bigger
//               card also offered. Read from the screen alone, never from the app's own fold.
//   2 PLANTED   in every city of every trip with such a ground, three places are planted the ways sights really get onto a
//               list: a famous place written in whose words say it stands on the ground (the Erechtheion), a guide sight
//               the ground's own words name on its slope (the Theatre of Dionysus), picked by the traveler on a day there,
//               and a church whose words say "near" it (must stay its own sight). No planted part may show as a card or
//               as a stop of a Day plan; the church must still be offered.
//   3 NOT BLIND the same planted trips on a copy of the app with the fold switched off: the check must find the parts.
//   4 CHAINED   a ground that is itself judged part of a bigger visit (Kotor: the Castle of San Giovanni, folded into the
//               walls) takes its planted parts with it; on a copy that forgets where a folded ground went, the check must
//               find them (gate run, Dec 3 2026: the parts of the folded castle came back as sights of their own).
// Usage: node tools/ui/part-fold-check.cjs [beta2-site/index.html]   TRIPS=g06,athens (name prefixes)  LANES=4  PARTS=1234
'use strict';
const { chromium } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs'), os = require('os');
const ROOT = path.join(__dirname, '..', '..'), FILE = path.resolve(process.argv[2] || path.join(ROOT, 'beta2-site', 'index.html'));
const CORPUS = process.env.CORPUS || path.join(ROOT, 'tools', 'beta2', 'corpus');
const ONLY = (process.env.TRIPS || '').split(',').filter(Boolean), LANES = +(process.env.LANES || 4), PARTS = process.env.PARTS || '1234';
const R = require('../beta2/screen-rules.cjs');
// The kinds of place that are a ticketed ground, by the words a card shows (its kind tag or name). This check's own copy.
const GROUND = /\b(ancient|archaeolog\w*|castle|citadel|fortress|fort|kremlin|acropolis|ruins|forum|monaster\w*|abbey|alc[aá]zar)\b/i;
const NOT_GROUND = /\b(museum|gallery|square|plaza|piazza|park|garden|old town|quarter|district|street|promenade|walk|market|harbou?r|beach|village|town)\b/i;
const ON = name => new RegExp('\\b(?:on|in|inside|within|atop|part of|slopes? of) (?:the )?' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i');
const fails = [], notTested = [], log = s => console.log(s);
const fail = (part, why) => { fails.push(part + ': ' + why); log(`FAIL ${part}: ${why}`); };
// The fold switched off, for part 3 (the same switch as the planted defect part-of-any-origin-kept).
const FOLD = 'const big = srcInsideOf(small, c, src, gone, into); if (!big || gone.has(big)) continue;';
const CHAIN = 'srcInsideOf(small, c, src, gone, into)', CHAIN_TRIP = 'g09-kotor';
function serve(file) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u === '/' || u === '/index.html' ? file : path.join(path.dirname(FILE), u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  s.listen(0, () => res({ url: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
function appTrip(name, c) {
  const days = c.days.map(d => { const x = Object.assign({}, d); delete x.i; delete x.sites; delete x.wx; delete x.missing; delete x.order;
    x.cityKey = d.city; x.destination = d.city && c.cities[d.city] ? c.cities[d.city].name : d.destination || ''; return x; });
  return { trip: { id: 'fold-' + name, name: c.name || name, style: c.style || 'mix', active: 0, days, lodging: {}, journal: {}, prefs: c.prefs || {}, legModes: c.legModes || {} }, cities: c.cities };
}
const mainName = n => String(n).replace(/\(.*?\)/g, ' ').split(/\s+(?:and|&)\s+/)[0].trim();
// Plants, in every city with a ground, the three test places beside its best-known ground. Returns what was planted.
function plant(c) {
  const out = [];
  for (const [key, city] of Object.entries(c.cities || {})) {
    const g = (city.sites || []).filter(s => !s.far && isFinite(s.lat) && GROUND.test((s.category || '') + ' ' + s.name) && !NOT_GROUND.test((s.category || '') + ' ' + s.name) && (s.minutes || 0) >= 45)
      .sort((a, b) => (b.mustSee - a.mustSee) || ((b.minutes || 0) - (a.minutes || 0)))[0];
    if (!g || mainName(g.name).length < 6) continue;
    const at = (dn, de) => ({ lat: +(g.lat + dn / 111).toFixed(6), lng: +(g.lng + de / (111 * Math.cos(g.lat * Math.PI / 180))).toFixed(6) });
    const part1 = Object.assign({ id: 'templum-probatum', name: 'Templum Probatum', minutes: 30, category: 'Archaeological Site', famousFix: true, kind: 'touristy', fame: 5, summary: `A small ancient temple on the ${mainName(g.name)}, dedicated to two gods.` }, at(0.06, 0.02));
    const part2 = Object.assign({ id: 'porticus-probata', name: 'Porticus Probata', minutes: 30, category: 'Ancient site', builtin: true, kind: 'touristy', fame: 4 }, at(-0.19, 0.05));
    const stay = Object.assign({ id: 'ecclesia-probata', name: 'Ecclesia Probata', minutes: 20, category: 'Church', builtin: true, kind: 'local', fame: 3, summary: `A small church near the ${mainName(g.name)}.` }, at(0.2, -0.15));
    g.lookFor = (Array.isArray(g.lookFor) ? g.lookFor : []).concat(['The Porticus Probata on the lower slope.']);
    city.sites.push(part1, part2, stay);
    const d = (c.days || []).find(x => x.city === key && /^(land|port|arrival|departure|embark)$/.test(x.type));
    if (d) { d.selected = (d.selected || []).concat('templum-probatum'); d.mine = (d.mine || []).concat('templum-probatum'); }
    out.push({ key, name: city.name || city.city || key, ground: g.name, picked: !!d });
  }
  return out;
}
const SEED = ([seed]) => { try { const ls = localStorage; if (!ls.getItem('b2:__copied')) { ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  ls.setItem('b2:wayside.trip2', seed.trip); ls.setItem('b2:wayside.cities', seed.cities); ls.setItem('b2:kairoute.lobbySeen', '1');
  ['intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } } catch (e) {} };
// Choose sights as the traveler has it: each offered card's name, its own words and its kind tags; and the Day plan's text.
const READ = async ([v, i]) => { try { window.__kairouteGo(v, i); } catch (e) { return { err: e.message }; }
  await new Promise(r => setTimeout(r, 900));
  if (v === 'plan') return { text: document.body.innerText };
  const cards = [...document.querySelectorAll('input[id^="s-"][data-site]')].map(inp => { const card = inp.closest('article, li, .site, .card, details, div') || inp.parentElement;
    let box = card; for (let k = 0; k < 6 && box && !box.querySelector('.cdet'); k++) box = box.parentElement;
    const q = sel => box && box.querySelector(sel);
    return { id: inp.dataset.site, name: (inp.getAttribute('aria-label') || '').replace(/^Pick /, ''), sum: (q('.sum') || {}).textContent || '', tags: box ? [...box.querySelectorAll('.tag')].map(t => t.textContent.trim()) : [] }; });
  return { cards }; };
async function runTrips(browser, url, files, opts) {
  const res = { trips: 0, screens: 0, cards: 0, planted: 0, found: [], stayed: 0, stayWant: 0, rebuilt: [] }; let next = 0;
  const lane = async () => { while (next < files.length) { const f = files[next++], name = f.replace(/\.json$/, '');
    let c; try { c = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); } catch (e) { notTested.push(`${opts.part} ${name}: trip file unreadable`); continue; }
    if (!c.days || !c.cities) { notTested.push(`${opts.part} ${name}: trip file has no days or places`); continue; }
    const planted = opts.plant ? plant(c) : []; if (opts.plant && !planted.length) continue;
    res.planted += planted.length;
    const a = appTrip(name, c), vp = next % 3 === 0 ? { width: 1280, height: 800 } : { width: 412, height: 915 };
    const ctx = await browser.newContext({ viewport: vp, isMobile: true, hasTouch: true, deviceScaleFactor: 1, timezoneId: 'America/Chicago' });
    await ctx.addInitScript(SEED, [{ trip: JSON.stringify(a.trip), cities: JSON.stringify(a.cities) }]);
    await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
    const p = await ctx.newPage(); await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    const days = await p.evaluate(() => window.__kairouteDays ? window.__kairouteDays() : null).catch(() => null);
    if (!days || !days.length) { notTested.push(`${opts.part} ${name}: the trip did not open in the app`); await ctx.close(); continue; }
    res.trips++;
    const keys = new Set(planted.flatMap(x => [keyOf(x.key), keyOf(x.name), keyOf(String(x.name).replace(/\(.*\)/, ''))]));
    const want = days.filter(d => d.type !== 'sea' && (!opts.plant || keys.has(d.city) || keys.has(keyOf(d.dest))));
    for (const d of want) {
      const s = await p.evaluate(READ, ['sites', d.i]).catch(e => ({ err: e.message }));
      if (s.err) { notTested.push(`${opts.part} ${name} Choose sights day ${d.i + 1}: could not open (${String(s.err).slice(0, 60)})`); continue; }
      res.screens++; res.cards += s.cards.length;
      const where = `${name} day ${d.i + 1}`;
      // Read from the screen alone: a card whose own words put it on, in or within another offered card that is a ground.
      for (const a1 of s.cards) for (const b1 of s.cards) { if (a1 === b1 || NOT_GROUND.test(a1.name)) continue;
        const bn = mainName(b1.name); if (bn.length < 6 || !(b1.tags.some(t => GROUND.test(t)) || GROUND.test(b1.name)) || NOT_GROUND.test(b1.name)) continue;
        if (ON(bn).test(a1.sum)) res.found.push(`${where} Choose sights: "${a1.name}" says "${(a1.sum.match(ON(bn)) || [''])[0]}" and is offered as its own sight beside "${b1.name}"`); }
      if (opts.plant) { for (const nm of ['Templum Probatum', 'Porticus Probata']) if (s.cards.some(x => x.name === nm)) res.found.push(`${where} Choose sights: the planted part "${nm}" is offered as its own sight`);
        // The church is the sign the planted places reached this screen: a built-in guide is rebuilt by the app on every
        // start, so what was planted in its saved copy never shows. Such a screen proves nothing and is counted apart.
        res.stayWant++; if (s.cards.some(x => x.name === 'Ecclesia Probata')) res.stayed++; else { res.rebuilt.push(where); continue; }
        const pl = await p.evaluate(READ, ['plan', d.i]).catch(e => ({ err: e.message }));
        if (pl.err) { notTested.push(`${opts.part} ${name} Day plan day ${d.i + 1}: could not open`); continue; }
        res.screens++;
        const rows = R.parse(pl.text).rows.filter(r => /^\d+$/.test(r.key)).map(r => r.name);
        for (const nm of ['Templum Probatum', 'Porticus Probata']) if (rows.some(r => r === nm || r.startsWith(nm))) res.found.push(`${where} Day plan: the planted part "${nm}" is a stop of its own`); }
    }
    await ctx.close(); } };
  await Promise.all(Array.from({ length: LANES }, lane));
  return res; }
function keyOf(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }

(async () => {
  if (!fs.existsSync(FILE)) { log(`NOT TESTED: no built app at ${FILE} (sh build-beta2.sh). An unrun check is never a pass.`); process.exit(1); }
  const browser = await chromium.launch(), srv = await serve(FILE);
  const files = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().filter(f => !ONLY.length || ONLY.some(o => f.startsWith(o)));
  const show = xs => [...new Set(xs)].slice(0, 8).forEach(x => log('       ' + x));
  if (PARTS.includes('1')) { const r = await runTrips(browser, srv.url, files, { part: '1 as saved' });
    log(`1 AS SAVED   ${r.trips} trips, ${r.screens} Choose sights screens, ${r.cards} cards read`);
    if (!r.trips) fail('1 as saved', 'no trip opened');
    if (r.found.length) { fail('1 as saved', `${r.found.length} parts of a bigger visit offered as sights of their own`); show(r.found); } else log('ok   no card is a part of another offered visit'); }
  let plantedFiles = [];
  if (PARTS.includes('2')) { const r = await runTrips(browser, srv.url, files, { part: '2 planted', plant: true });
    plantedFiles = files.filter(f => { const c = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); return plant(c).length; });
    log(`2 PLANTED    ${r.trips} trips, ${r.planted} cities with a ground, ${r.screens} screens read (Choose sights and Day plan)`);
    if (r.planted < 3 || r.stayed < 3) fail('2 planted', `too little planted to prove anything (${r.planted} cities, ${r.stayed} screens the planted places reached)`);
    if (r.rebuilt.length) log(`     ${r.rebuilt.length} screens of a built-in guide the app rebuilt (nothing planted reached them; the sight rules check covers built-in guides)`);
    if (r.found.length) { fail('2 planted', `${r.found.length} failures`); show(r.found); } else log(`ok   no planted part shown as its own sight or stop on ${r.stayed} screens the planted places reached; the church near the ground stayed on all of them`); }
  if (PARTS.includes('3')) { const html = fs.readFileSync(FILE, 'utf8');
    if (html.split(FOLD).length !== 2) fail('3 not blind', 'NOT TESTED: the fold\'s text is not in the build once (update this check)');
    else { const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'part-fold-')), 'index.html'); fs.writeFileSync(tmp, html.replace(FOLD, 'const big = null; if (!big) continue;'));
      const s2 = await serve(tmp), few = (plantedFiles.length ? plantedFiles : files).slice(0, 4);
      const r = await runTrips(browser, s2.url, few, { part: '3 not blind', plant: true, blind: true }); s2.close();
      log(`3 NOT BLIND  ${r.trips} trips, the fold switched off`);
      if (r.found.filter(x => /Choose sights/.test(x)).length < 2) fail('3 not blind', `MISSED: with the fold off the check found only ${r.found.length} parts; it must see the planted parts on Choose sights`);
      else log(`ok   with the fold off the check sees the parts: ${r.found.length} found`); } }
  if (PARTS.includes('4')) { const html = fs.readFileSync(FILE, 'utf8'), trip = files.filter(f => f.startsWith(CHAIN_TRIP));
    if (html.split(CHAIN).length !== 2 || !trip.length) fail('4 chained', 'NOT TESTED: ' + (trip.length ? 'the chained fold\'s text is not in the build once (update this check)' : 'no ' + CHAIN_TRIP + ' trip'));
    else { const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'part-chain-')), 'index.html'); fs.writeFileSync(tmp, html.replace(CHAIN, 'srcInsideOf(small, c, src, gone, null)'));
      const s2 = await serve(tmp), r = await runTrips(browser, s2.url, trip, { part: '4 chained', plant: true, blind: true }); s2.close();
      if (r.found.filter(x => /Choose sights/.test(x)).length < 1) fail('4 chained', 'MISSED: with a folded ground forgotten the check found no planted part on ' + CHAIN_TRIP + ' (is its ground still judged part of a bigger visit?)');
      else log(`4 CHAINED   ok   a folded ground's parts follow it: forgetting it is caught (${r.found.length} found on ${CHAIN_TRIP})`); } }
  await browser.close(); srv.close();
  if (notTested.length) { log(`NOT TESTED (${notTested.length}):`); show(notTested); }
  log(`part-fold-check: ${fails.length ? fails.length + ' failed' : 'passed'}${notTested.length ? ', ' + notTested.length + ' not tested' : ''}`);
  process.exit(fails.length || notTested.length ? 1 : 0);
})();
