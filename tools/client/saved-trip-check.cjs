// The screen checks open the saved test trips as the app itself keeps them (R-26; Dec 29 2026, E181). The saved test
// trips keep what the planner is given (the app's bucket), and every screen check gave the app those guides as if it had
// saved them: the app filed every guide under one empty name, so on the 5 multi-city trips every port day was planned on
// the Athens guide (Heraklion, Kusadasi, Messina and Naples planned nothing; Santorini, Chania and Rome "228 km from every
// sight"; Mykonos 202 min by road to Ancient Corinth), and the far places lost their travel notes (the Capri day went by
// road). Every screen check now opens them through one loader (tools/client/saved-trip.cjs). This reads, on the built
// app and offline, what the app then plans from (its bucket, __kairouteBucket), against each saved trip:
//   1. every day is filed under its own place, by that place's name, and planned on that place's guide;
//   2. a place the app has a guide of its own for gets that guide (as on a traveler's device);
//   3. a guide the app wrote has every sight, far place and place to eat of the saved guide, each with every fact the
//      saved trip keeps as the app read it: where it is, its kind, category and fame, World Heritage, its travel note
//      (how a far place is reached), how it is seen, across the water and how far from a road, the town it belongs to, a
//      classic day trip, a timed show, where its position is in doubt;
//   4. every day has the saved day's facts: its kind, date and times, its ship times, the pier, station or airport it
//      starts from (with a port's shuttle note), the hotel, the meals booked, the list the traveler made, the countries.
// What the saved trip does not keep, the app works out for itself (the stories, the summaries, each date's opening
// hours): those facts are counted and named, never failed, and the screen checks plan those guides without them.
// It proves itself every run on copies of the loader with one planted bug each: the app's own guides given as saved (the
// old way), a guide with no city name, far places with no travel notes, no hotel or pier lists, no booked meals, and the
// guide's own list taken as the traveler's. Each must be caught by its own rule.
// Usage: node tools/client/saved-trip-check.cjs [beta2-site/index.html]   TRIPS=a,b   NO_PROOF=1 skips the proofs.
// Exit 1 on any failure, or when no trip was read. No internet, no AI.
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const FILE = path.resolve(process.argv[2] || path.join(ROOT, 'beta2-site', 'index.html'));
const LOADER = process.env.LOADER ? path.resolve(process.env.LOADER) : path.join(__dirname, 'saved-trip.cjs');
const L = require(LOADER), REAL = require('./saved-trip.cjs');

// The facts compared: every one the saved trip keeps that the app takes as it is.
const SIGHT = ['lat', 'lng', 'quick', 'far', 'indoor', 'kind', 'category', 'unesco', 'srcOnly', 'travelNote', 'show', 'offerOnly', 'acrossWater', 'roadGap', 'town', 'townName', 'posDoubt', 'access', 'recommended'];
const EAT = ['name', 'lat', 'lng', 'kind', 'cuisine', 'recommended', 'bothGuides', 'top', 'crowdTop', 'good', 'drop'];
const DAY = ['type', 'mode', 'date', 'startTime', 'hours', 'time', 'portArrive', 'allAboard', 'boardAt', 'tender', 'returnToStart', 'noBags', 'rain', 'alongWay', 'fillTime', 'nightDep',
  'country', 'toCountry', 'wantsOnly', 'selected', 'mine', 'own', 'cleared', 'booked', 'mealPrefs', 'mealAt', 'timeGuess', 'leaveGuess', 'lodging', 'point'];
// The facts the app works out from what a saved trip does not keep (counted, never failed): the stories (hasGuide, the
// shortest stop), the summaries (likes, the labels), the raw counts behind fame where the saved weight can't be undone,
// the judged visit lengths of today's app, a name today's app gives in English, a must-see today's rules take back.
const WORKED = ['fame', 'likes', 'tags', 'minutes', 'floor', 'hasGuide', 'religiousOk', 'name', 'mustSee', 'onWalk', 'in'];

// One value as the app writes it: nothing, false, an empty text and an empty list are the same fact ("not so").
const norm = v => v === undefined || v === null || v === false || v === '' || (Array.isArray(v) && !v.length) ? null : v;
const same = (a, b) => typeof norm(a) === 'number' && typeof norm(b) === 'number' ? Math.abs(a - b) < 1e-6 : JSON.stringify(norm(a)) === JSON.stringify(norm(b));
const ptOf = p => p ? { name: p.name || '', lat: p.lat, lng: p.lng, unknown: !!p.unknown, startNote: p.startNote || '' } : null;
const bookOf = l => (l || []).map(m => ({ label: m.label, from: m.from, len: m.len, place: m.place ? { name: m.place.name, lat: m.place.lat, lng: m.place.lng } : null }));
const dayVal = (d, k) => k === 'lodging' ? (d.lodging ? { name: d.lodging.name, lat: d.lodging.lat, lng: d.lodging.lng } : null) : k === 'point' ? ptOf(d.point) : k === 'booked' ? bookOf(d.booked) : d[k];
const fameGiven = s => { const r = (s.fame || 0) - 1 - (s.unesco ? 0.8 : 0); return r >= 0 && r <= 1.2 + 1e-9; };

function serve(file) {
  return new Promise(r0 => { const dir = path.dirname(file), name = path.basename(file); const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
// Runs in the page before the app, once: the trip as kept, and no first-time tips.
const SEED = seed => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  ls.setItem('b2:wayside.trip2', seed.trip); ls.setItem('b2:wayside.cities', seed.cities);
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };

// Reads one saved trip through the loader: [{ rule, why }] and the counts of facts worked out by the app.
async function readTrip(browser, base, loader, name, written) {
  const c = JSON.parse(fs.readFileSync(path.join(CORPUS, name + '.json'), 'utf8'));
  const got = loader.savedTrip(name, { root: ROOT, corpus: CORPUS, id: 'check-' + name, written: !!written });
  const bad = [], worked = {}, gone = [], add = (rule, why) => bad.push({ rule, why }), count = (k, n) => { worked[k] = (worked[k] || 0) + (n || 1); };
  // A place the app has a guide of its own for (given every guide as written, only the example trip's Barcelona, which the
  // app always keeps as its own: main.js).
  const B0 = REAL.builtins(ROOT), builtin = k => written ? k === 'barcelona' : !!(B0.byKey.get(k) || B0.byKey.get(REAL.keyOf(((c.cities || {})[k] || {}).name)));
  // What the loader gives, before the app: no place the app has a guide of its own for is given another (it would be
  // planned on that one), and every guide the app wrote has every sight, far place and place to eat of the saved guide.
  const given = Object.values(got.cities || {});
  for (const [k, g] of Object.entries(c.cities || {})) {
    const mine = (got.cities || {})[k] || given.find(x => REAL.keyOf(x.city) === REAL.keyOf(g.name));
    if (builtin(k)) { if (mine && !written) add('builtin', `${g.name}: the app has a guide of its own here, and is given another to plan on`); continue; }
    if (!mine) { add('given', `${g.name}: no guide given to the app`); continue; }
    for (const f of ['sites', 'farther', 'restaurants']) { const ids = new Set((mine[f] || []).map(x => f === 'restaurants' ? x.name : String(x.id)));
      for (const x of g[f] || []) if (!ids.has(f === 'restaurants' ? x.name : String(x.id))) add('given', `${g.name}: ${x.name} is not given to the app`); }
  }
  const ctx = await browser.newContext({ serviceWorkers: 'block' }); const errs = [];
  await ctx.addInitScript(SEED, { trip: JSON.stringify(got.trip), cities: JSON.stringify(got.cities) });
  const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route('**/*', r => r.request().url().startsWith(base) ? r.continue() : r.abort());
  await p.goto(base); await p.waitForFunction(() => typeof window.__kairouteBucket === 'function', null, { timeout: 30000 });
  // The app's own reading of each ship day's listed piers (R-06, E190; R-07, E193, E194): a pier across the water from its
  // place, with no path to it on the map and no ship pier mapped there, one that is no pier for a ship by its name, or one
  // nothing says ships tie up at, is not planned from (the day asks which pier). pier-across-check checks that reading
  // against its own.
  const app = await p.evaluate(() => ({ B: window.__kairouteBucket(false), tripId: JSON.parse(localStorage.getItem('wayside.trip2') || '{}').id,
    across: (JSON.parse(localStorage.getItem('wayside.trip2') || '{}').days || []).map((d, i) => typeof window.__kairoutePierAcross === 'function' ? window.__kairoutePierAcross(i) : null) }));
  await ctx.close();
  const B = app.B;
  if (app.tripId !== got.trip.id) { add('opened', `the app opened ${app.tripId || 'no trip'}, not the saved trip`); return { bad, worked, errs, gone }; }
  const keep = new Set();
  (c.days || []).forEach((d, i) => { const x = (B.days || [])[i]; if (!x) { add('day', `day ${i + 1} is not in what the app plans from`); return; }
    if (!d.city) return;
    if (x.city !== d.city) { add('city', `day ${i + 1} (${(c.cities[d.city] || {}).name || d.city}) is filed under ${JSON.stringify(x.city)}, not under its own place ${JSON.stringify(d.city)}`); return; }
    keep.add(d.city); });
  const has = {};
  for (const k of keep) {
    const s = c.cities[k], g = (B.cities || {})[k]; if (!s) continue;
    if (!g) { add('city', `${s.name}: no guide in what the app plans from`); continue; }
    if (g.name !== s.name) add('city', `${s.name}: the app's guide is named ${JSON.stringify(g.name)}`);
    has[k] = new Set([...(g.sites || []), ...(g.farther || [])].map(x => String(x.id)));
    if (builtin(k)) continue; // the app's own guide, as it is today
    for (const f of ['sites', 'farther']) { const gm = new Map((g[f] || []).map(x => [String(x.id), x]));
      for (const x of s[f] || []) { const y = gm.get(String(x.id));
        // A sight the app folds, as it opens a saved guide, into the bigger place it is part of (R-16: Wiener Riesenrad into
        // the Prater, the Colleoni statue into Santi Giovanni e Paolo): today's app, not the loader (which gave it: rule given).
        if (!y) { gone.push(`${s.name}: ${x.name}`); count('sights folded on opening into the place each is part of'); continue; }
        for (const k2 of SIGHT) { if (!(k2 in x)) { if (!same(x[k2], y[k2])) count(k2 + ' (not kept by this saved trip)'); continue; }
          if (!same(x[k2], y[k2])) add('fact ' + k2, `${s.name}: ${x.name}: ${k2} ${JSON.stringify(x[k2])} saved, ${JSON.stringify(y[k2])} in the app`); }
        if (fameGiven(x)) { if (!same(x.fame, y.fame)) add('fact fame', `${s.name}: ${x.name}: fame ${x.fame} saved, ${y.fame} in the app`); } else if (!same(x.fame, y.fame)) count('fame');
        if (!x.srcOnly && !same(x.mustSee, y.mustSee)) add('fact mustSee', `${s.name}: ${x.name}: must-see ${!!x.mustSee} saved, ${!!y.mustSee} in the app`); else if (!same(x.mustSee, y.mustSee)) count('mustSee');
        for (const k2 of WORKED) if (k2 !== 'fame' && k2 !== 'mustSee' && !same(x[k2], y[k2])) count(k2); } }
    const em = new Map((g.restaurants || []).map(r => [r.id, r]));
    for (const r of s.restaurants || []) { const y = em.get(r.id); if (!y) { add('missing', `${s.name}: ${r.name} (place to eat) is not in the app's guide`); continue; }
      for (const k2 of EAT) if (!same(r[k2], y[k2])) add('fact eat ' + k2, `${s.name}: ${r.name}: ${k2} ${JSON.stringify(r[k2])} saved, ${JSON.stringify(y[k2])} in the app`); }
  }
  (c.days || []).forEach((d, i) => { const x = (B.days || [])[i]; if (!x || (d.city && x.city !== d.city)) return;
    const own = d.city && builtin(d.city), lost = d.city && has[d.city] && [...(d.selected || []), ...(d.mine || [])].some(id => !has[d.city].has(String(id)));
    for (const k of DAY) { const a = dayVal(d, k), b = dayVal(x, k);
      if (same(a, b)) continue;
      // Not kept by this saved trip (saved before the app kept it), or the app's own reading of its own guide (the hotel
      // area, the pier and the country of a place the app has a guide of its own for), or a list with a pick today's
      // folded into the place it is part of: worked out by the app (counted).
      if (!(k in d)) { count('day ' + k + ' (not kept by this saved trip)'); continue; }
      if (own && ['lodging', 'point', 'country', 'toCountry'].includes(k)) { count('day ' + k + ' (the app\'s own guide)'); continue; }
      if (lost && ['selected', 'mine'].includes(k)) { count('day ' + k + ' (a pick folded into the place it is part of)'); continue; }
      // The saved pier, kept as saved, that the app reads as across the water from its place (R-06, E190), by its name as
      // no pier for a ship (R-07, E193), or as one nothing says ships tie up at (R-07, E194): not planned from.
      const why = k === 'point' && a && b && !a.unknown && b.unknown && a.name === b.name && same(a.lat, b.lat) && same(a.lng, b.lng) && ((app.across || [])[i] || []).find(x => x.name === a.name && (x.across || x.notPier || x.noBerth));
      if (why) { count(why.across ? 'day point (a ship\'s pier across the water from its place: the day asks which pier)' : why.notPier ? 'day point (a ship\'s pier that is no pier by its name: the day asks which pier)' : 'day point (a ship\'s pier nothing says ships tie up at: the day asks which pier)'); continue; }
      add('day ' + k, `day ${i + 1} (${(c.cities[d.city] || {}).name || d.type}): ${k} ${JSON.stringify(a)} saved, ${JSON.stringify(b)} in the app`); }
    // Each date's opening hours: worked out by the app from what its guide keeps (counted).
    const sh = d.sites || {}, xh = x.sites || {}; for (const id of Object.keys(sh)) if (!same(sh[id] && sh[id].oh, xh[id] && xh[id].oh) || !same(sh[id] && sh[id].closed, xh[id] && xh[id].closed)) count('day hours');
  });
  if (errs.length) add('error', `the app threw: ${errs.slice(0, 2).join(' | ')}`);
  return { bad, worked, errs, gone, left: got.left };
}

async function runAll(browser, base, loader, names, quiet, written) {
  const all = [], worked = {}, left = [], gone = [];
  for (const n of names) { const r = await readTrip(browser, base, loader, n, written); for (const b of r.bad) all.push(Object.assign({ trip: n }, b));
    for (const [k, v] of Object.entries(r.worked)) worked[k] = (worked[k] || 0) + v; left.push(...(r.left || [])); gone.push(...r.gone.map(g => n + ': ' + g));
    if (!quiet) console.log(`${r.bad.length ? 'FAIL' : 'PASS'} ${n}${written ? ' (every guide given as written)' : ''}${r.bad.length ? ': ' + r.bad.length + ' wrong, e.g. ' + r.bad.slice(0, 3).map(b => b.rule + ': ' + b.why).join(' | ') : ''}`); }
  return { all, worked, left, gone };
}

// The planted bugs: each a copy of the loader with one fault, which must be caught by its own rule.
const PLANTS = [
  { id: 'saved-own-guides-as-saved', why: 'the app\'s own guides given as saved (the old way)', from: '    if (own(k) && !opts.written) continue; // the app\'s own guide: the app fills it in\n', to: '', want: /^(builtin|city)$/, trips: ['athens-booked'] },
  { id: 'saved-no-city-name', why: 'a guide with no city name', from: 'const city = { city: c.name,', to: 'const city = { city: undefined,', want: /^city$/, trips: ['g19-venice'] },
  { id: 'saved-no-travel', why: 'far places with no travel notes', from: "if (typeof s.travelNote === 'string' && s.travelNote) x.travel = s.travelNote;", to: '', want: /^fact travelNote$/, trips: ['f03-seattle-bainbridge'] },
  { id: 'saved-no-starts', why: 'no hotel or pier lists', from: '  for (const d of days) {\n    const L = d.lodging;', to: '  for (const d of []) {\n    const L = d.lodging;', want: /^day (lodging|point)$/, trips: ['g19-venice', 'g09-kotor'] },
  { id: 'saved-no-booked', why: 'no booked meals', from: "if (Array.isArray(d.booked) && d.booked.length) { x.booked = {};", to: "if (false) { x.booked = {};", want: /^day booked$/, trips: ['athens-booked'] },
  { id: 'saved-list-taken-as-own', why: 'the guide\'s own list taken as the traveler\'s', from: "else if (d.wantsOnly) { x.selected = []; x.seedSig = '';", to: "else if (d.wantsOnly) { x.selected = []; x.ownList = true;", want: /^day (wantsOnly|own)$/, trips: ['f02-split-hvar'] }
];

(async () => {
  if (!fs.existsSync(FILE)) { console.log('FAIL: no built app at ' + FILE); process.exit(1); }
  const names = process.env.TRIPS ? process.env.TRIPS.split(',') : L.savedNames(CORPUS);
  const srv = await serve(FILE), browser = await chromium.launch(); let failed = 0;
  const t0 = Date.now(), r = await runAll(browser, srv.base, L, names, false);
  // The same trips' guides given as written, as a check that plants names or places into them gives them (the app's own
  // places too): the trips with the app's own places, one each of the 5 multi-city trips' family and the boat days.
  const W = names.filter(n => /^(athens-booked|f01-naples-capri|g14-mykonos|g04-barcelona)$/.test(n));
  const w = W.length ? await runAll(browser, srv.base, L, W, false, true) : { all: [] };
  for (const b of r.all.concat(w.all.map(b => Object.assign({}, b, { trip: b.trip + ' (as written)' })))) { failed++; console.log(`FAIL ${b.trip} ${b.rule}: ${b.why}`); }
  console.log(`saved trips read: ${names.length}, and ${W.length} again with every guide given as written; wrong facts: ${r.all.length + w.all.length} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  console.log(`worked out by the app from what a saved trip does not keep (not failed): ${Object.entries(r.worked).map(([k, v]) => k + ' ' + v).join(', ') || 'none'}`);
  if (W.length) console.log(`the same, with every guide given as written: ${Object.entries(w.worked || {}).map(([k, v]) => k + ' ' + v).join(', ') || 'none'}`);
  if (r.gone.length) console.log(`folded by the app on opening into the bigger place each is part of (R-16; given by the loader, not failed): ${r.gone.length}: ${r.gone.join('; ')}`);
  if (r.left.length) console.log(`not given to the app (a saved trip keeps it in a form the app cannot be given): ${r.left.length}: ${r.left.slice(0, 6).join('; ')}`);
  if (!process.env.NO_PROOF && !process.env.LOADER) {
    const src = fs.readFileSync(path.join(__dirname, 'saved-trip.cjs'), 'utf8'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'saved-trip-'));
    for (const P of PLANTS) {
      if (!src.includes(P.from)) { failed++; console.log(`FAIL proof ${P.id}: its planted line is no longer in the loader`); continue; }
      const f = path.join(dir, P.id + '.cjs'); fs.writeFileSync(f, src.replace(P.from, P.to)); delete require.cache[f];
      const got = await runAll(browser, srv.base, require(f), P.trips, true), rules = [...new Set(got.all.map(b => b.rule))];
      const own = got.all.filter(b => P.want.test(b.rule));
      if (own.length) console.log(`caught ${P.id} (${P.why}): ${own.length} by ${[...new Set(own.map(b => b.rule))].join(', ')}, e.g. ${own[0].why}`);
      else { failed++; console.log(`MISSED ${P.id} (${P.why}): ${rules.length ? 'caught only by ' + rules.join(', ') : 'nothing found'}`); }
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }
  await browser.close(); srv.close();
  if (!names.length) { console.log('FAIL: no saved trip read'); process.exit(1); }
  const proved = !process.env.NO_PROOF && !process.env.LOADER;
  console.log(failed ? `saved-trip check: ${failed} failed` : `saved-trip check: every saved trip opens as saved (${names.length} trips)${proved ? `, ${PLANTS.length} of ${PLANTS.length} planted bugs caught` : '; planted bugs NOT TESTED (NO_PROOF or LOADER set)'}`);
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error('saved-trip check crashed:', e); process.exit(2); });
