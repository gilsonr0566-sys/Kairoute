// R-58: a place out in nature is seen in daylight (Dec 22 2026, E122: on the test trips a national park was planned at
// 7:57 pm after a 7:06 pm sunset on an evening port call, a beach at 7:33 pm after a 5:39 pm sunset, a park at 7:28 am in
// December an hour before sunrise). The engine gives each place out in nature with no hours of its own that day the
// sun's times as its facts (src/engine/22-ohours.js E.withDaylight, on the day's clock: d.offset, which the page gives when
// the place's zone is known), and plans by them as by opening hours; the screens say daylight, never "open".
//  0 THE RULE   the rule's own table: which made-up places are out in nature, the sun against a second working of it
//               written here and three published sunrise and sunset times, and a day's facts (the place's own hours win,
//               a guide's "any time" does not, a day with no known clock is left as it is).
//  1 THE PLANS  every saved trip and 120 odd trips planned in Node, each day's clock as the app gives it: every stop at a
//               place out in nature timed by the sun is seen between its sunrise and sunset, its hours say daylight and
//               never "open", and every such place a day could not plan is said with the sun, never with opening hours.
//               And (R-18, E123) every sight a day says is closed on that day is closed that date by the day's facts: a
//               sight open only outside the day's time, or a park before sunrise, is never called closed.
//  2 THE PAGE   the example trip on the built page: every day with a date carries its clock, and the same reading.
//  4 PLANTED    copies of the engine and of the built page with the rule broken must fail the readings.
// A reading that met nothing to read is NOT TESTED, never a pass.
// Usage: node tools/beta2/daylight-check.cjs [--n 120 (odd trips)]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), http = require('http'), { lateParts } = require('./late-said.cjs');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus'), SITE = path.join(ROOT, 'beta2-site'), FILE = path.join(SITE, 'index.html');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 120), log = s => console.log(s), NOW = Date.UTC(2026, 11, 17, 18);
const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f), 'utf8')); places[p.key] = p; }
// [name, file in src (engine) or 'page', [[the rule's own text, what it becomes]]]
const PLANTS = [
  ['the sun never times a place out in nature', 'engine/22-ohours.js', [['if (!d || !d.date || !E.fin(d.offset) || !city) return d; let sites = null;', 'return d; let sites = null;']]],
  ['nothing read as out in nature', 'engine/22-ohours.js', [['return NATURE.test(t) && !NOT_NATURE.test(t); };', 'return false; };']]],
  ['a square or an old town read as out in nature', 'engine/22-ohours.js', [['return NATURE.test(t) && !NOT_NATURE.test(t); };', 'return NATURE.test(t) || /square|stadt/i.test(t); };']]],
  ['the sun worked out on another clock', 'engine/22-ohours.js', [['? E.sunAt(s.lat, s.lng, iso, offset) : null;', '? E.sunAt(s.lat, s.lng, iso, -offset) : null;']]],
  ['the place\'s own hours replaced by the sun', 'engine/22-ohours.js', [['if (have && (have.closed || (have.oh && have.oh.spans && have.oh.spans.length))) continue;', 'if (have && have.closed) continue;']]],
  ['daylight said as opening hours', 'engine/95-plan.js', [['const own = !dl && !x.hoursUnknown', 'const own = !x.hoursUnknown']]],
  ['a place out in nature a day cannot plan said as open', 'engine/50-worth.js', [['if (siteDay && siteDay.daylight && win) return', 'if (false) return']]],
  ['a sight moved off its day said closed whatever the reason', 'engine/95-plan.js', [['return m.kind === "dark" ? "is seen in daylight, "', 'return m.kind === "dark" && false ? "is seen in daylight, "'], ['m.kind === "hours" ? "is open only "', 'false ? "is open only "']]],
  ['a park reached too late said as after its last entry', 'engine/20-hours.js', [['if (lim.kind === "dark") return p + "too late to see it before dark" + n;', 'if (lim.kind === "dark") return p + "after its last entry" + n;']]],
  ['the page gives the planner no clock', 'page', [['if (KEngine.fin(hc.offset)) facts.offset = hc.offset;', '']]],
  ['the Day plan shows nothing of daylight', 'page', [['else if (h.daylight) bits.push(', 'else if (false) bits.push(']]],
];
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { const K = require('./engine.cjs'); return K.E || K; } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { if (!(N > 0)) return []; const f = path.join(os.tmpdir(), `daylight-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return (Array.isArray(t) ? t : t.trips || []); }
const clock = m => { m = Math.round(m); const h = Math.floor(((m % 1440) + 1440) % 1440 / 60); return `${h % 12 || 12}:${String(((m % 60) + 60) % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };

// The sun, worked out here apart from the engine (the solar position formulas published with SunCalc): sunrise and
// sunset in minutes on the place's clock that day.
function sun(lat, lng, iso, offset) {
  const rad = Math.PI / 180, J1970 = 2440588, J2000 = 2451545, J0 = 0.0009, e = rad * 23.4397, lw = rad * -lng, phi = rad * lat;
  const d = Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10), 12) / 864e5 - 0.5 + J1970 - J2000, n = Math.round(d - J0 - lw / (2 * Math.PI));
  const ds = J0 + lw / (2 * Math.PI) + n, M = rad * (357.5291 + 0.98560028 * ds), L = M + rad * (1.9148 * Math.sin(M) + 0.02 * Math.sin(2 * M) + 0.0003 * Math.sin(3 * M)) + rad * 102.9372 + Math.PI;
  const dec = Math.asin(Math.sin(e) * Math.sin(L)), noon = J2000 + ds + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L);
  const c = (Math.sin(-0.833 * rad) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec)); if (c <= -1 || c >= 1) return null;
  const w = Math.acos(c), set = J2000 + J0 + (w + lw) / (2 * Math.PI) + n + 0.0053 * Math.sin(M) - 0.0069 * Math.sin(2 * L), rise = noon - (set - noon);
  const local = j => ((j + 0.5 - J1970) * 864e5 - Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))) / 6e4 + offset;
  return { rise: local(rise), set: local(set) };
}

// 0: the rule's own table.
function readRule(E) {
  const fails = [], S = (name, category, tags) => ({ id: name, name, category, tags, lat: 41.9, lng: 12.5 });
  const kinds = [[S('City Park', 'Park or garden', ['open-air']), true], [S('Long Beach', 'Beach', ['open-air']), true], [S('High Lookout', 'Viewpoint', ['open-air']), true],
    [S('Windy Hill', 'Sight', ['open-air']), true], [S('Botanic Garden', 'Sight', ['open-air']), true], [S('Market Square', 'Square', ['open-air']), false],
    [S('Innere Stadt', 'Park or garden', ['open-air']), false], [S('Old Town Lanes', 'Old town', ['open-air']), false], [S('City Zoo', 'Zoo or park', ['open-air']), false],
    [S('Volksparkstadion', 'Sight', ['open-air']), false], [S('Seafront Promenade', 'Walk', ['open-air']), false], [S('Garden Museum', 'Museum', ['indoor']), false],
    [S('Harbour Park Bridge', 'Landmark', ['open-air']), false]];
  for (const [s, want] of kinds) if (E.isNature(s) !== want) fails.push(`0 the rule: ${s.name} (${s.category}) ${want ? 'is out in nature' : 'is not out in nature'}, and the engine reads it the other way`);
  // The sun: against the working here (3 min), and published times (5 min: London, Rome and Helsinki at the solstices).
  const at = [[51.5074, -0.1278, '2026-12-21', 0, 8 * 60 + 4, 15 * 60 + 53], [41.9028, 12.4964, '2027-06-21', 120, 5 * 60 + 35, 20 * 60 + 48], [60.1699, 24.9384, '2026-12-21', 120, 9 * 60 + 24, 15 * 60 + 13],
    [42.4247, 18.7712, '2027-08-17', 120], [25.0443, -77.3504, '2027-03-01', -300], [-33.8688, 151.2093, '2026-12-21', 660], [64.1466, -21.9426, '2027-06-21', 0], [40.4153, -3.6845, '2026-12-17', 60]];
  for (const [lat, lng, iso, off, r0, s0] of at) { const got = E.daylight({ lat, lng }, iso, off), mine = sun(lat, lng, iso, off), tag = `${lat},${lng} on ${iso}`;
    if (!got || !mine) { fails.push(`0 the sun: ${tag}: no sunrise and sunset (engine ${JSON.stringify(got)}, here ${JSON.stringify(mine)})`); continue; }
    if (Math.abs(got.rise - mine.rise) > 3 || Math.abs(got.set - mine.set) > 3) fails.push(`0 the sun: ${tag}: the engine says ${clock(got.rise)} to ${clock(got.set)}, worked out here ${clock(mine.rise)} to ${clock(mine.set)}`);
    if (r0 != null && (Math.abs(got.rise - r0) > 5 || Math.abs(got.set - s0) > 5)) fails.push(`0 the sun: ${tag}: the engine says ${clock(got.rise)} to ${clock(got.set)}, published ${clock(r0)} to ${clock(s0)}`); }
  if (E.daylight({ lat: 69.6492, lng: 18.9553 }, '2026-12-21', 60)) fails.push('0 the sun: a day with no sunrise (the polar night) is given daylight');
  // A day's facts.
  const park = S('City Park', 'Park or garden', ['open-air']), sq = S('Market Square', 'Square', ['open-air']), city = { sites: [park, sq] }, dl = E.daylight(park, '2027-07-01', 120);
  const day = sites => ({ date: '2027-07-01', offset: 120, sites });
  const f0 = E.withDaylight(day({}), city).sites[park.id];
  if (!f0 || !f0.daylight || !f0.oh || JSON.stringify(f0.oh.spans) !== JSON.stringify([[dl.rise, dl.set]])) fails.push('0 the facts: a park with no hours of its own is not timed by the sun');
  if ((E.withDaylight(day({}), city).sites || {})[sq.id]) fails.push('0 the facts: a square is given the sun as its hours');
  const own = { oh: { spans: [[360, 1320]], last: null } }, f1 = E.withDaylight(day({ [park.id]: own }), city).sites[park.id];
  if (!f1 || f1.daylight || JSON.stringify(f1.oh.spans) !== JSON.stringify([[360, 1320]])) fails.push("0 the facts: a park's own listed hours are not kept");
  const f2 = E.withDaylight(day({ [park.id]: { allDay: true, hours: { src: 'guide' } } }), city).sites[park.id];
  if (!f2 || !f2.daylight || f2.allDay) fails.push('0 the facts: a guide\'s "any time" keeps a park open in the dark');
  const f3 = E.withDaylight(day({ [park.id]: { closed: true } }), city).sites[park.id];
  if (!f3 || !f3.closed || f3.daylight) fails.push('0 the facts: a park closed that day is opened by the sun');
  const d4 = { date: '2027-07-01', sites: {} }; if (E.withDaylight(d4, city) !== d4) fails.push('0 the facts: a day with no known clock is changed');
  return { fails, rows: kinds.length + at.length + 7 };
}

// 1 and 2: the plans. bucket as the planner got it (each day's clock already on it), plans as the planner made them.
function readPlans(E, bucket, plans, name, seen, fails) {
  (bucket.days || []).forEach((d0, i) => { const ep = plans[i], city = (bucket.cities || {})[d0.city]; if (!ep || !city || !d0.date) return;
    if (!Number.isFinite(d0.offset)) { seen.noClock++; return; } seen.days++;
    const d = E.withDaylight(d0, city), byId = new Map((city.sites || []).concat(city.farther || []).map(s => [String(s.id), s]));
    const timed = s => !!(s && E.isNature(s) && ((d.sites || {})[s.id] || {}).daylight);
    for (const x of ep.items || []) { if (x.t !== 'stop') continue; const s = byId.get(String(x.id)); if (!timed(s)) continue; seen.stops++; if (seen.list) seen.list.push({ i, name: x.name });
      const dl = E.daylight(s, d.date, d.offset), end = x.at + (x.min || 0);
      if (x.at < dl.rise || end > dl.set) fails.push(`${name} day ${i + 1}: ${x.name} is planned ${clock(x.at)} to ${clock(end)}, in the dark (sunrise ${clock(dl.rise)}, sunset ${clock(dl.set)})`);
      const h = x.hours || {}; if (!h.daylight || (h.spans && h.spans.length) || h.allDay) fails.push(`${name} day ${i + 1}: ${x.name}'s hours are ${JSON.stringify(h).slice(0, 80)}, not daylight`); }
    // What a day says of a place out in nature it could not plan, in its notes and in the reason on its card (dropWhy): never
    // opening hours, and a reason of the hour (too late, too early, not long enough) is said with the sun. The place a
    // sentence's hours are about is the one it says is reached late ("only if X is reached ..."), else its subject. (No
    // room in the day is said as it is, with no hours at all.)
    const sites = [...byId.values()].sort((a, b) => String(b.name).length - String(a.name).length);
    // (A sight said to fit only with stops reached too late names each, with its own limit: each part is read as about
    // its own place, the sight's own limit as about the sight; E171, Dec 27 2026, tools/beta2/late-said.cjs.)
    const said = sites.map(y => [String(y.name).split(',')[0], y]);
    const about = (L, lead) => { const m = /only if (.+?) is reached /.exec(L); return m ? sites.find(y => String(y.name).split(',')[0] === m[1]) || null : lead; };
    const parts = (L, lead) => { const lp = lateParts(L, said); return lp ? (lp.own ? [[lp.own, lead]] : []).concat(lp.stops.map(x => [x.text, x.site])) : [[L, about(L, lead)]]; };
    const read = (L0, lead) => { for (const [L, s] of parts(L0, lead)) readOne(L, s); };
    const readOne = (L, s) => { if (!timed(s)) return; seen.said++; const sun = /daylight|before dark|the sun rises/i.test(L); if (sun) seen.sun++;
      if (/\bis open\b|\bopens at\b|last entry|\bcloses\b|closing time/i.test(L)) fails.push(`${name} day ${i + 1}: "${L.slice(0, 140)}" says opening hours of ${s.name}, a place seen in daylight`);
      else if (/too late to see|would arrive|not long enough inside (today's|that day's) time|is reached /i.test(L) && !sun) fails.push(`${name} day ${i + 1}: "${L.slice(0, 140)}" gives a reason of the hour without the sun`); };
    for (const line of ep.explain || []) { const L = String(line); read(L, sites.find(y => L.startsWith(y.name + ' ')) || null); }
    for (const [id, why] of Object.entries(ep.dropWhy || {})) read(String(why), byId.get(String(id)) || null);
    // Any sight said to be closed on the day is closed that date by the day's facts (R-18: never "closed" of a sight open
    // only outside the day's time, nor of a place out in nature in the dark). (A sight inside a walled town with no hours of
    // its own keeps the town's, as the planner reads them.)
    const gated = f => !!(f && (f.closed || (f.oh && f.oh.spans && f.oh.spans.length)));
    for (const line of ep.explain || []) { const m = /^(.+?) is closed on (\w+)/.exec(String(line)); if (!m) continue; const s = byId.size ? [...byId.values()].find(y => y.name === m[1]) : null; if (!s) continue; seen.closed++;
      let f = (d.sites || {})[s.id]; if (!gated(f) && s.town) f = (d.sites || {})[s.town] || f;
      if (!(f && (f.closed || (f.oh && f.oh.spans && !f.oh.spans.length)))) fails.push(`${name} day ${i + 1}: "${String(line).slice(0, 140)}" but the day's facts have it ${f && f.daylight ? 'in daylight ' + clock(f.daylight.rise) + ' to ' + clock(f.daylight.set) : f && f.oh && f.oh.spans ? 'open ' + f.oh.spans.map(([a, b]) => clock(a) + ' to ' + clock(b)).join(' and ') : 'not closed'}`); } });
}
function readTrips(E, trips) {
  const fails = [], seen = { days: 0, noClock: 0, stops: 0, said: 0, sun: 0, closed: 0 };
  for (const t of trips) { let b, P; try { b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); P = E.planTrip(b); } catch (e) { fails.push(`${t.name}: planning threw (${String(e && e.message).slice(0, 80)})`); continue; }
    readPlans(E, b, P, t.name, seen, fails); }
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
async function readPage(E, browser, url) {
  const fails = [], seen = { days: 0, noClock: 0, stops: 0, said: 0, sun: 0, closed: 0, shown: 0 }, errs = [];
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago' });
  try { await ctx.addInitScript(SEED, [NOW]); await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e && e.message))); await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    const b = p.locator('[data-act="loadsample"]').first(); if (await b.isVisible().catch(() => false)) await b.click(); await p.waitForTimeout(6000);
    // The bucket as the planner reads it: the page's facts with the places' own mapped and checked hours folded in, as the
    // page does before planning (zz-engine2.js), so a park with its own checked hours is read with them.
    const got = await p.evaluate(() => { const plans = window.__kairouteEngine2(); let bucket = window.__kairouteBucket();
      if (window.PLACES2 && typeof KEngine !== 'undefined' && window.__kairoutePlacesWithIsles) bucket = KEngine.applyPlaces(bucket, window.__kairoutePlacesWithIsles(bucket));
      return { plans, bucket }; });
    if (!got || !Array.isArray(got.plans) || !got.bucket) fails.push('2 the page gave no plans (NOT TESTED)');
    else { seen.list = []; readPlans(E, got.bucket, got.plans, 'example trip', seen, fails); if (seen.noClock) fails.push(`2 the page: ${seen.noClock} day(s) of the example trip with a date carry no clock, though every place on it has one time zone`);
      // The Day plan itself: each such stop's hours line says daylight, with the sun's times, and never "Open".
      for (const i of [...new Set(seen.list.map(x => x.i))]) { await p.evaluate(i => window.__kairouteGo('plan', i), i); await p.waitForTimeout(700);
        const rows = await p.evaluate(() => [...document.querySelectorAll('#view .tl')].map(r => ({ nm: ((r.querySelector('.nm') || {}).textContent || '').trim(), h: ((r.querySelector('.hoursline') || {}).textContent || '').trim() })));
        for (const x of seen.list.filter(y => y.i === i)) { const r = rows.find(y => y.nm === x.name || y.nm.startsWith(x.name)); seen.shown++;
          if (!r) fails.push(`2 the page: day ${i + 1}: no row on the Day plan for ${x.name}`);
          else if (!/^In daylight: sunrise \d/.test(r.h) || /\bOpen\b/.test(r.h)) fails.push(`2 the page: day ${i + 1}: ${x.name}'s hours line on the Day plan reads "${r.h.slice(0, 100)}", not daylight`); } } }
  } catch (e) { fails.push('the check could not read the page: ' + String(e && e.message).slice(0, 200)); }
  finally { await ctx.close().catch(() => {}); }
  if (errs.length) fails.push('the page threw: ' + errs[0].slice(0, 160));
  return { fails, seen };
}
(async () => {
  const saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => { const j = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); return { name: f.replace(/\.json$/, ''), bucket: j.bucket || j }; });
  const odd = oddTrips(); if (odd === null) { log('NOT TESTED: the odd trips could not be made'); process.exit(1); }
  const trips = saved.concat(odd.map((t, k) => ({ name: t.name || 'odd' + k, bucket: t.bucket || t }))); let bad = 0;
  const E = engine(null), r0 = readRule(E);
  log(`0 THE RULE    ${r0.rows} rows of the rule's own table read by the engine`);
  if (r0.fails.length) { bad += r0.fails.length; r0.fails.forEach(f => log('FAIL ' + f)); } else log('ok   places out in nature, the sun and the day\'s facts as the rule says');
  const r1 = readTrips(E, trips);
  log(`1 THE PLANS   ${trips.length} trips (${saved.length} saved, ${odd.length} odd): ${r1.seen.days} days with a known clock (${r1.seen.noClock} without), ${r1.seen.stops} stops at a place out in nature timed by the sun, ${r1.seen.said} sentences on such places a day could not plan, ${r1.seen.closed} sights said closed on their day`);
  if (r1.fails.length) { bad += r1.fails.length; log(`FAIL ${r1.fails.length}:`); r1.fails.slice(0, 12).forEach(f => log('       ' + f)); }
  else if (!r1.seen.stops || !r1.seen.sun || !r1.seen.closed) { bad++; log(`NOT TESTED 1: ${r1.seen.stops} stops, ${r1.seen.sun} sentences with the sun and ${r1.seen.closed} said closed to read`); }
  else log(`ok   every such stop between sunrise and sunset, its hours said as daylight; no such place said with opening hours (${r1.seen.sun} said with the sun); every sight said closed is closed that date`);
  if (!fs.existsSync(FILE)) { log('NOT TESTED 2: no built app (run sh build-beta2.sh)'); process.exit(1); }
  const html = fs.readFileSync(FILE, 'utf8'), { chromium } = require('playwright'), browser = await chromium.launch(), srv = await serve(FILE);
  const r2 = await readPage(E, browser, srv.url); srv.close();
  log(`2 THE PAGE    example trip: ${r2.seen.days} days with their clock, ${r2.seen.stops} stops at a place out in nature timed by the sun, ${r2.seen.shown} read on the Day plan`);
  if (r2.fails.length) { bad += r2.fails.length; r2.fails.slice(0, 12).forEach(f => log('FAIL ' + f)); }
  else if (!r2.seen.days || !r2.seen.shown) { bad++; log(`NOT TESTED 2: ${r2.seen.days} days and ${r2.seen.shown} Day plan rows read`); }
  else log('ok   on the built page too');
  for (const [name, where, swaps] of PLANTS) {
    let m;
    if (where === 'page') {
      if (swaps.some(([a]) => html.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in the built page once (update this check)`); continue; }
      const f = path.join(os.tmpdir(), `daylight-${process.pid}.html`); fs.writeFileSync(f, swaps.reduce((h, [a, b]) => h.replace(a, () => b), html));
      const s2 = await serve(f); m = (await readPage(E, browser, s2.url)).fails; s2.close(); fs.rmSync(f, { force: true });
    } else {
      const src = fs.readFileSync(path.join(ROOT, 'src', where), 'utf8');
      if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in ${where} once (update this check)`); continue; }
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'daylight-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
      fs.writeFileSync(path.join(dir, where), swaps.reduce((h, [a, b]) => h.replace(a, () => b), src));
      // (the readings use the rule as it should be: E reads the planted engine's plans, never the planted rule)
      const E2 = engine(dir); m = readRule(E2).fails.concat(readTrips2(E, E2, trips).fails); fs.rmSync(dir, { recursive: true, force: true });
    }
    if (m.length) log(`4 PLANTED   caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)}...)`);
    else { bad++; log(`4 PLANTED   MISSED: ${name}: the check found nothing`); }
  }
  await browser.close();
  log(`daylight-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
// A planted engine's plans, read by the rule as it should be (the planted copy's own rule may be the broken part).
function readTrips2(E, E2, trips) {
  const fails = [], seen = { days: 0, noClock: 0, stops: 0, said: 0, sun: 0, closed: 0 };
  for (const t of trips) { let b, P; try { b = E2.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); P = E2.planTrip(b); } catch (e) { fails.push(`${t.name}: planning threw (${String(e && e.message).slice(0, 80)})`); continue; }
    readPlans(E, b, P, t.name, seen, fails); }
  return { fails, seen };
}
