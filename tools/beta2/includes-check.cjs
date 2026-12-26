// R-57 (E116, Dec 17 2026): a visit names as included only what its time covers. The example trip's Rome day on the
// built page said Saint Peter's Square, 30 minutes, "Includes Vatican Museums" (the guide's story about the square has a
// chapter on the museums, so the museums were on the square's walk), and its Naples day said a lane walk of 35 minutes
// "Includes San Gregorio Armeno, Gesù Nuovo, Napoli Sotterranea and Neapolis Sotterrata", an underground tour among them.
// Every sight near a square or in a quarter was named as included, whatever its door and its time.
//   0 THE RULE    the planner's own reading (E.seenInVisit) of a table written here from the rule's words: a gated
//                 visit and what stands inside it, a sight with its own door beside it, an open walk with one inside it
//                 on the map, a sight with no door, a quick look, what was folded into the visit first.
//   1 THE PLANS   every saved test trip and the odd trips, planned by the engine: each stop's "Includes" names. A sight
//                 named there that has its own door (not open air in the trip's data, more than a quarter of an hour)
//                 on an open walk (a stop that is open air, or a square, a quarter, lanes, a street, a park or garden by
//                 its own name or kind: the check's own words) must have its time inside the stop's: the stop's
//                 planned time holds every such sight's own time and half an hour of walking (5 minutes for rounding).
//                 A sight folded into the stop as the traveler's pick has its time added and is not read here.
//                 A visit with a gate of its own (not an open walk) covers what stands inside it on the map; a sight
//                 it names that has its own door outside it must have its time inside the stop's beside the visit's own
//                 time (Dec 18, live: the Rome day's basilica, 2 hours, said it included the museums its story's walk
//                 names, which have their own entrance and tickets).
//   2 THE PAGE    the built app's example trip, every day's plan as the Day plan shows it (its stories put a sight on a
//                 walk only on the page): the same reading, the sights' times and doors from the page's own trip data.
//   3 THE LIVE TRIP the example trip as the live site gave it to the planner (tools/beta2/live-cases: outside data and the
//                 guide's story walks, which the local page and the saved trips lack), planned by the engine: the same
//                 reading. It must meet a gated visit with a sight beside it that has its own door, else NOT TESTED.
// Then planted copies of the engine (and of the built page) must each fail the reading.
// A reading that met nothing to read is NOT TESTED, never a pass.
// Usage: node tools/beta2/includes-check.cjs [--n 120 (odd trips)]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), http = require('http'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus'), SITE = path.join(ROOT, 'beta2-site'), FILE = path.join(SITE, 'index.html');
const LIVE = path.join(ROOT, 'tools', 'beta2', 'live-cases', 'example-trip-2026-12-18.json.gz');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, N = +arg('n', 120);
const log = s => console.log(s), NOW = Date.UTC(2026, 11, 17, 18);
const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f), 'utf8')); places[p.key] = p; }
// [name, file in src (engine) or 'page', [[the rule's own text, what it becomes]], part expected to fail]
const PLANTS = [
  ['every sight near a walk named as included (the reading before R-57)', 'engine/35-groups.js', [['const t = m.minutes || 30; if (t <= room) { out.push(m); room -= t; } }', 'out.push(m); }']]],
  ['no half hour of walking kept around a sight named as included', 'engine/35-groups.js', [['let room = (minutes || 0) - (gated ? (h.minutes || 30) : 30) - (used || 0);', 'let room = (minutes || 0) - (used || 0);']]],
  ['an open walk read as a gated visit', 'engine/35-groups.js', [['const gated = !!h && !h.far && E.needsHours(h) && !E.isOpenArea(h),', 'const gated = !!h && !h.far,']]],
  ['every sight near a walk named as included, on the built page', 'page', [['const t = m.minutes || 30; if (t <= room) { out.push(m); room -= t; } }', 'out.push(m); }']]],
  ['a gated visit names every sight beside it (the reading before Dec 18)', 'engine/35-groups.js', [['(m.minutes || 30) <= 15 || (gated && inside(m))) { out.push(m); continue; }', '(m.minutes || 30) <= 15 || gated) { out.push(m); continue; }']]],
];
// Part 0: the rule as a table. [what the row says, the visit, its members (most worth first), its planned minutes, minutes
// folded into it, the members it must cover]. Made-up sights; the planner reads them by kind and tags as any other.
const T = (id, category, minutes, extra) => Object.assign({ id, name: 'Test ' + category, category, minutes, lat: 0, lng: 0, tags: [] }, extra || {});
const church = T('t-church', 'Basilica', 120), palace = T('t-palace', 'Palace', 90), square = T('t-square', 'Square', 30);
const beside = T('t-museum', 'Museum', 60), chapel = T('t-chapel', 'Chapel', 30, { in: ['t-palace'] }), inSquare = T('t-gallery', 'Gallery', 60, { in: ['t-square'] });
const fountain = T('t-fountain', 'Fountain', 20, { tags: ['open-air'] }), quick = T('t-shrine', 'Church', 15);
const RULE = [
  ['a gated visit covers what stands inside it on the map, with no time of its own', palace, [chapel], 90, 0, ['t-chapel']],
  ['a gated visit does not cover a sight with its own door beside it while its time holds only its own visit', church, [beside], 120, 0, []],
  ['a gated visit covers a sight with its own door beside it when its time holds both', church, [beside], 185, 0, ['t-museum']],
  ['what was folded into a visit uses its time first', church, [beside], 185, 30, []],
  ['an open walk does not cover a sight with its own door inside it on the map without its time and half an hour of walking', square, [inSquare], 80, 0, []],
  ['an open walk covers a sight with its own door when its time holds it and half an hour of walking', square, [inSquare], 95, 0, ['t-gallery']],
  ['a sight with no door and a quick look are seen on any visit', square, [fountain, quick], 30, 0, ['t-fountain', 't-shrine']],
];
function readRule(E) { const fails = [];
  if (typeof E.seenInVisit !== 'function') return { fails: ['0 the planner has no E.seenInVisit (update this check)'], rows: 0 };
  for (const [what, h, ms, min, used, want] of RULE) { let got; try { got = E.seenInVisit(JSON.parse(JSON.stringify(h)), JSON.parse(JSON.stringify(ms)), min, used).map(m => m.id).sort(); }
    catch (e) { fails.push(`0 ${what}: the planner threw ${String(e && e.message).slice(0, 80)}`); continue; }
    if (got.join() !== want.slice().sort().join()) fails.push(`0 ${what}: ${h.name} planned ${min} min${used ? ' (' + used + ' folded)' : ''} covers [${got.join(', ')}], the rule says [${want.join(', ')}]`); }
  return { fails, rows: RULE.length }; }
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
  if (!door.length) return { named, door: 0 };
  if (openWalk(h || x)) { const need = door.reduce((a, m) => a + (m.minutes || 30), 0) + 30;
    return { named, door: door.length, fail: need > (x.min || 0) + 5 ? `${where}: ${x.name} (${x.min} min) says it includes ${door.map(m => m.name + ' (' + (m.minutes || 30) + ' min)').join(', ')}, which need ${need} min with half an hour of walking` : null }; }
  // A visit with its own door: what stands inside it on the map is seen there; a sight with its own door outside it needs
  // its own time inside the stop's, beside the visit's own time (Dec 18: St Peter's Basilica and the Vatican Museums).
  const out = door.filter(m => !(Array.isArray(m.in) && m.in.map(String).includes(String(x.id))));
  if (!out.length) return { named, door: 0, gated: door.length };
  const own = (h && h.minutes) || 30, need = out.reduce((a, m) => a + (m.minutes || 30), 0) + own;
  return { named, door: 0, gated: out.length, fail: need > (x.min || 0) + 5 ? `${where}: ${x.name} (${x.min} min, its own visit ${own} min) says it includes ${out.map(m => m.name + ' (' + (m.minutes || 30) + ' min)').join(', ')}, with its own door outside it: they need ${need} min` : null };
}
function readPlans(plans, b, where, seen, fails) {
  plans.forEach((p, i) => { if (!p || !p.items) return; const d = b.days[i] || {}, c = (b.cities || {})[d.city] || {};
    const sites = new Map((c.sites || []).concat((c.farther || []).map(s => Object.assign({ far: true }, s))).map(s => [String(s.id), s])), folded = new Set((p.folded || []).map(String));
    p.items.filter(x => x.t === 'stop').forEach(x => { seen.stops++; const r = readStop(x, sites, folded, `${where} day ${i + 1}`); if (!r) return;
      seen.named += r.named; seen.door += r.door; seen.gated = (seen.gated || 0) + (r.gated || 0); if (r.fail) fails.push(r.fail); }); });
}
function readTrips(E, trips) {
  const fails = [], seen = { trips: 0, stops: 0, named: 0, door: 0 };
  for (const t of trips) { let b, plans; try { b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); plans = E.planTrip(b); } catch (e) { continue; }
    seen.trips++; readPlans(plans, b, t.name, seen, fails); }
  return { fails, seen };
}
// Part 3: the live trip. met = gated visits planned with a sight beside them that has its own door (its story's walk names
// the visit, it does not stand inside it on the map, and it is not a stop of its own that day): the check's own reading.
function readLive(E) {
  const fails = [], seen = { trips: 0, stops: 0, named: 0, door: 0, gated: 0, met: 0 };
  let b, plans; try { b = E.applyPlaces(Object.assign(JSON.parse(zlib.gunzipSync(fs.readFileSync(LIVE)).toString('utf8')), { keptFacts: true }), places); /* as the live site gave it: its facts as kept */ plans = E.planTrip(b); }
  catch (e) { fails.push('3 the live trip could not be planned: ' + String(e && e.message).slice(0, 160)); return { fails, seen }; }
  seen.trips = 1; readPlans(plans, b, 'live example trip', seen, fails);
  plans.forEach((p, i) => { if (!p || !p.items) return; const d = b.days[i] || {}, all = ((b.cities || {})[d.city] || {}).sites || [];
    const stops = p.items.filter(x => x.t === 'stop'), own = new Set(stops.map(x => String(x.id)));
    stops.forEach(x => { const h = all.find(s => String(s.id) === String(x.id)); if (!h || !hasDoor(h) || openWalk(h)) return;
      if (all.some(m => !own.has(String(m.id)) && hasDoor(m) && (m.minutes || 30) > 15 && Array.isArray(m.onWalk) && m.onWalk.map(String).includes(String(h.id))
        && !(Array.isArray(m.in) && m.in.map(String).includes(String(h.id))))) seen.met++; }); });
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
  const r0 = readRule(engine(null));
  log(`0 THE RULE    ${r0.rows} rows of the rule's own table read by the planner`);
  if (r0.fails.length) { bad += r0.fails.length; r0.fails.forEach(f => log('FAIL ' + f)); } else log('ok   the planner covers what each row says, and nothing more');
  const r1 = readTrips(engine(null), trips);
  log(`1 THE PLANS   ${r1.seen.trips} trips (${saved.length} saved, ${odd.length} odd): ${r1.seen.stops} stops; ${r1.seen.named} sights named as included, ${r1.seen.door} of them with a door on an open walk, ${r1.seen.gated || 0} with a door in a gated visit`);
  if (r1.fails.length) { bad += r1.fails.length; log(`FAIL ${r1.fails.length}:`); r1.fails.slice(0, 12).forEach(f => log('       ' + f)); }
  else if (!r1.seen.named) { bad++; log('NOT TESTED 1: no stop named anything as included'); }
  else log('ok   every sight a stop names as included with its own door (on an open walk, or outside a gated visit) has its time inside the stop');
  if (!fs.existsSync(FILE)) { log('NOT TESTED 2: no built app (run sh build-beta2.sh)'); process.exit(1); }
  const { chromium } = require('playwright'); const browser = await chromium.launch(), html = fs.readFileSync(FILE, 'utf8');
  const srv = await serve(FILE), r2 = await readPage(browser, srv.url); srv.close();
  log(`2 THE PAGE    example trip: ${r2.seen.stops} stops; ${r2.seen.named} sights named as included, ${r2.seen.door} of them with a door on an open walk, ${r2.seen.gated || 0} with a door in a gated visit`);
  if (r2.fails.length) { bad += r2.fails.length; r2.fails.slice(0, 12).forEach(f => log('FAIL ' + f)); }
  else if (!r2.seen.named) { bad++; log('NOT TESTED 2: no stop on the example trip named anything as included'); }
  else log('ok   on the built page too');
  const r3 = readLive(engine(null));
  log(`3 THE LIVE TRIP example trip as the live site gave it (Dec 18): ${r3.seen.stops} stops; ${r3.seen.named} sights named as included; ${r3.seen.met} gated visit(s) with a sight beside them that has its own door`);
  if (r3.fails.length) { bad += r3.fails.length; r3.fails.slice(0, 12).forEach(f => log('FAIL ' + f)); }
  else if (!r3.seen.met) { bad++; log('NOT TESTED 3: the live trip met no gated visit with a sight beside it that has its own door'); }
  else log('ok   on the live trip: a gated visit names a sight beside it with its own door only when its time holds both');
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
      const E2 = engine(dir); m = readRule(E2).fails.concat(readTrips(E2, trips).fails, readLive(E2).fails); fs.rmSync(dir, { recursive: true, force: true });
    }
    if (m.length) log(`planted caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)}...)`);
    else { bad++; log(`planted MISSED: ${name}: the check found nothing`); }
  }
  await browser.close();
  log(`includes-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
