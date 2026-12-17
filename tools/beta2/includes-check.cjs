// R-57 (E116, Dec 17 2026): a visit names as included only what its time covers. The example trip's Rome day on the
// built page said Saint Peter's Square, 30 minutes, "Includes Vatican Museums" (the guide's story about the square has a
// chapter on the museums, so the museums were on the square's walk), and its Naples day said a lane walk of 35 minutes
// "Includes San Gregorio Armeno, Gesù Nuovo, Napoli Sotterranea and Neapolis Sotterrata", an underground tour among them.
// Every sight near a square or in a quarter was named as included, whatever its door and its time.
//   1 THE PLANS   every saved test trip and the odd trips, planned by the engine: each stop's "Includes" names. A sight
//                 named there that has its own door (not open air in the trip's data, more than a quarter of an hour)
//                 on an open walk (a stop that is open air, or a square, a quarter, lanes, a street, a park or garden by
//                 its own name or kind: the check's own words) must have its time inside the stop's: the stop's
//                 planned time holds every such sight's own time and half an hour of walking (5 minutes for rounding).
//                 A sight folded into the stop as the traveler's pick has its time added and is not read here.
//   2 THE PAGE    the built app's example trip, every day's plan as the Day plan shows it (its stories put a sight on a
//                 walk only on the page): the same reading, the sights' times and doors from the page's own trip data.
// Then planted copies of the engine (and of the built page) must each fail the reading.
// A reading that met nothing to read is NOT TESTED, never a pass.
// Usage: node tools/beta2/includes-check.cjs [--n 120 (odd trips)]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), http = require('http');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus'), SITE = path.join(ROOT, 'beta2-site'), FILE = path.join(SITE, 'index.html');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, N = +arg('n', 120);
const log = s => console.log(s), NOW = Date.UTC(2026, 11, 17, 18);
const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f), 'utf8')); places[p.key] = p; }
// [name, file in src (engine) or 'page', [[the rule's own text, what it becomes]], part expected to fail]
const PLANTS = [
  ['every sight near a walk named as included (the reading before R-57)', 'engine/35-groups.js', [['const t = m.minutes || 30; if (t <= room) { out.push(m); room -= t; } }', 'out.push(m); }']]],
  ['no half hour of walking kept around a sight named as included', 'engine/35-groups.js', [['let room = (minutes || 0) - 30 - (used || 0);', 'let room = (minutes || 0) - (used || 0);']]],
  ['an open walk read as a gated visit', 'engine/35-groups.js', [['const gated = !!h && !h.far && E.needsHours(h) && !E.isOpenArea(h);', 'const gated = !!h && !h.far;']]],
  ['every sight near a walk named as included, on the built page', 'page', [['const t = m.minutes || 30; if (t <= room) { out.push(m); room -= t; } }', 'out.push(m); }']]],
];
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { const K = require('./engine.cjs'); return K.E || K; } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { if (!(N > 0)) return []; const f = path.join(os.tmpdir(), `incl-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return t; }
// The check's own words for a walk with no gate (written apart from the planner's lists).
const OPEN = /\b(square|plaza|piazza|platz|pla[cç]a|pra[cç]a|plein|old town|old city|historic|quarter|district|neighbou?rhood|lanes?|streets?|road|avenue|boulevard|promenade|waterfront|harbou?r|park|gardens?|chora|medina|souk|bazaar|village|walk|stroll|town|downtown|cent(?:re|er|ro))\b/i;
const tagged = (s, t) => Array.isArray(s && s.tags) && s.tags.includes(t);
const hasDoor = s => !!s && !s.far && !tagged(s, 'open-air');
const openWalk = s => !s || tagged(s, 'open-air') || OPEN.test((s.category || '') + ' ' + (s.name || ''));
// One stop: what it names as included that has a door and no time of its own in the stop. sites: id -> the trip's sight.
function readStop(x, sites, folded, where) {
  const ids = Array.isArray(x.includesIds) ? x.includesIds.map(String) : [], names = Array.isArray(x.includes) ? x.includes : [];
  if (!ids.length && !names.length) return null;
  const h = sites.get(String(x.id)), door = [];
  ids.forEach((id, k) => { const m = sites.get(id); if (!m || folded.has(id)) return; if (hasDoor(m) && (m.minutes || 30) > 15) door.push(m); });
  const named = Math.max(ids.length, names.length);
  if (!door.length || !openWalk(h || x)) return { named, door: 0 };
  const need = door.reduce((a, m) => a + (m.minutes || 30), 0) + 30;
  return { named, door: door.length, fail: need > (x.min || 0) + 5 ? `${where}: ${x.name} (${x.min} min) says it includes ${door.map(m => m.name + ' (' + (m.minutes || 30) + ' min)').join(', ')}, which need ${need} min with half an hour of walking` : null };
}
function readPlans(plans, b, where, seen, fails) {
  plans.forEach((p, i) => { if (!p || !p.items) return; const d = b.days[i] || {}, c = (b.cities || {})[d.city] || {};
    const sites = new Map((c.sites || []).concat((c.farther || []).map(s => Object.assign({ far: true }, s))).map(s => [String(s.id), s])), folded = new Set((p.folded || []).map(String));
    p.items.filter(x => x.t === 'stop').forEach(x => { seen.stops++; const r = readStop(x, sites, folded, `${where} day ${i + 1}`); if (!r) return;
      seen.named += r.named; seen.door += r.door; if (r.fail) fails.push(r.fail); }); });
}
function readTrips(E, trips) {
  const fails = [], seen = { trips: 0, stops: 0, named: 0, door: 0 };
  for (const t of trips) { let b, plans; try { b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); plans = E.planTrip(b); } catch (e) { continue; }
    seen.trips++; readPlans(plans, b, t.name, seen, fails); }
  return { fails, seen };
}
function serve(file) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u === '/' || u === '/index.html' ? file : path.join(SITE, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  s.listen(0, () => res({ url: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const SEED = ([now]) => { try { const ls = localStorage; if (!ls.getItem('b2:__copied')) { ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1'); ls.setItem('b2:kairoute.lobbySeen', '1');
  ['intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } } catch (e) {}
  const R = Date, off = now - R.now(); function D(...a) { return new.target ? (a.length ? new R(...a) : new R(R.now() + off)) : new R(R.now() + off).toString(); }
  D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC; window.Date = D; };
async function readPage(browser, url) {
  const fails = [], seen = { trips: 1, stops: 0, named: 0, door: 0 }, errs = [];
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago' });
  try { await ctx.addInitScript(SEED, [NOW]); await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e && e.message))); await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    const b = p.locator('[data-act="loadsample"]').first(); if (await b.isVisible().catch(() => false)) await b.click(); await p.waitForTimeout(6000);
    const got = await p.evaluate(() => ({ plans: window.__kairouteEngine2(), bucket: window.__kairouteBucket() }));
    if (!got || !Array.isArray(got.plans) || !got.bucket) fails.push('2 the page gave no plans (NOT TESTED)');
    else readPlans(got.plans, got.bucket, 'example trip', seen, fails);
  } catch (e) { fails.push('the check could not read the page: ' + String(e && e.message).slice(0, 200)); }
  finally { await ctx.close().catch(() => {}); }
  if (errs.length) fails.push('the page threw: ' + errs[0].slice(0, 160));
  return { fails, seen };
}
(async () => {
  const saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => { const j = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); return { name: f.replace(/\.json$/, ''), bucket: j.bucket || j }; });
  const odd = oddTrips(); if (odd === null) { log('NOT TESTED: the odd trips could not be made'); process.exit(1); }
  const trips = saved.concat(odd.map((t, k) => ({ name: t.name || 'odd' + k, bucket: t.bucket }))); let bad = 0;
  const r1 = readTrips(engine(null), trips);
  log(`1 THE PLANS   ${r1.seen.trips} trips (${saved.length} saved, ${odd.length} odd): ${r1.seen.stops} stops; ${r1.seen.named} sights named as included, ${r1.seen.door} of them with a door on an open walk`);
  if (r1.fails.length) { bad += r1.fails.length; log(`FAIL ${r1.fails.length}:`); r1.fails.slice(0, 12).forEach(f => log('       ' + f)); }
  else if (!r1.seen.named) { bad++; log('NOT TESTED 1: no stop named anything as included'); }
  else log('ok   every sight a stop names as included with its own door on an open walk has its time inside the stop');
  if (!fs.existsSync(FILE)) { log('NOT TESTED 2: no built app (run sh build-beta2.sh)'); process.exit(1); }
  const { chromium } = require('playwright'); const browser = await chromium.launch(), html = fs.readFileSync(FILE, 'utf8');
  const srv = await serve(FILE), r2 = await readPage(browser, srv.url); srv.close();
  log(`2 THE PAGE    example trip: ${r2.seen.stops} stops; ${r2.seen.named} sights named as included, ${r2.seen.door} of them with a door on an open walk`);
  if (r2.fails.length) { bad += r2.fails.length; r2.fails.slice(0, 12).forEach(f => log('FAIL ' + f)); }
  else if (!r2.seen.named) { bad++; log('NOT TESTED 2: no stop on the example trip named anything as included'); }
  else log('ok   on the built page too');
  for (const [name, where, swaps] of PLANTS) {
    let m;
    if (where === 'page') {
      if (swaps.some(([a]) => html.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in the built page once (update this check)`); continue; }
      const f = path.join(os.tmpdir(), `incl-${process.pid}.html`); fs.writeFileSync(f, swaps.reduce((h, [a, b]) => h.replace(a, () => b), html));
      const s2 = await serve(f); m = (await readPage(browser, s2.url)).fails; s2.close(); fs.rmSync(f, { force: true });
    } else {
      const src = fs.readFileSync(path.join(ROOT, 'src', where), 'utf8');
      if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in ${where} once (update this check)`); continue; }
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'incl-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
      fs.writeFileSync(path.join(dir, where), swaps.reduce((h, [a, b]) => h.replace(a, () => b), src));
      m = readTrips(engine(dir), trips).fails; fs.rmSync(dir, { recursive: true, force: true });
    }
    if (m.length) log(`planted caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)}...)`);
    else { bad++; log(`planted MISSED: ${name}: the check found nothing`); }
  }
  await browser.close();
  log(`includes-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
