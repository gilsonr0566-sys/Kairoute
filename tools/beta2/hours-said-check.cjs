// R-61: a sight's hours are said only as the day's facts have them (R-18, NO UNTRUE STATEMENTS). Dec 22 2026, E126: on
// 342 test trips 533 of 560 "would arrive ... after its last entry" were of sights with no last entry listed, 289 of them
// with no hours known at all (planned inside 9 to 5, as the app assumes for a sight with a door); 131 "opens at 9:00 am"
// were of sights whose hours are only that assumption (one held the traveler on the ship until 8:57 am "because" a
// gallery opens at 9); and a park's sunrise was said as the hour it opens. Every sentence a day says of a sight's hours,
// in its notes and in the reasons on its cards, is read against that day's facts as the planner reads them (95-plan.js:
// the sight's own hours that date, or its walled town's; none known for a sight with a door means the hours assumed for
// it; a place out in nature with none of its own, the sun: R-58):
//   a last entry      "after its last entry at T" only when the facts list a last entry at T (never without its time)
//   a closing         "closes at T" only when a listed span ends at T
//   an opening        "opens at T" only when a listed span starts at T
//   its hours         "is open A to B that day" only when those are the spans listed that day (Dec 24, E131: 124 of
//                     206 on the trips read here were of a sight with no hours known, said as its hours)
//   hours not known   "not confirmed" only of a sight with no hours known that day, with the hours it is planned in
//   the sun           "sunrise at T" only of a place seen in daylight, at that day's sunrise
//  0 THE RULE   made-up days, each planned by the engine, that reach each kind of sight too late, before it opens, or
//               after a wait, and the final guard's own words: each day gives the sentence its row is for, and it is true.
//  1 THE PLANS  every saved trip and N odd trips planned in Node: every such sentence true.
//  2 PLANTED    copies of the engine with the rule broken must fail reading 0 or 1 (1 read on the trips that have
//               sentences of the kind the copy breaks).
// A reading that met nothing to read is NOT TESTED, never a pass.
// Usage: node tools/beta2/hours-said-check.cjs [--n 120 (odd trips)] [--list]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 120), LIST = process.argv.includes('--list'), log = s => console.log(s);
const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f), 'utf8')); places[p.key] = p; }
// [name, file in src/engine, [[the rule's own text, what it becomes]]]
const PLANTS = [
  ['a last entry said of every stop reached too late', '20-hours.js', [['return oh.last != null && oh.last <= f.close && oh.last <= f.close - Math.max(15, len || 0) ? { kind: "last", at: oh.last } : { kind: "close", at: f.close };', 'return { kind: "last", at: f.close };']]],
  ['hours not known said as known hours', '20-hours.js', [['if (sd.assumed) return { kind: "assumed",', 'if (false) return { kind: "assumed",']]],
  ['hours not known said as an opening', '20-hours.js', [[': sd && sd.assumed ? "is planned from "', ': false ? "is planned from "']]],
  ['sunrise said as an opening', '20-hours.js', [['E.opensSaid = (sd, t) => sd && sd.daylight ?', 'E.opensSaid = (sd, t) => false ?']]],
  ['a sight given up for time said after its last entry, as before', '70-day.js', [['"would arrive " + E.lateSaid(lateWas > 0 && lateIt ? E.lateLimit(sd, lateIt.at, lateIt.min) : null, lateWas > 0 ? hm(lateWas, up) : null)', '"would arrive " + hm(lateWas, up) + " after its last entry"']]],
  ['the day that starts later says the sight opens then, as before', '95-plan.js', [['" " + E.opensSaid(siteDay(plan.items[k].id), plan.items[k].at) + ", so the day starts at "', '" opens at " + E.clock(plan.items[k].at) + ", so the day starts at "']]],
  ['free time before a sight says it opens then, as before', '95-plan.js', [['(sd && sd.daylight ? "sunrise at "', '(false ? "sunrise at "'], [': sd && sd.assumed ? E.clock(x.at) + ", the hour "', ': false ? E.clock(x.at) + ", the hour "']]],
  ['the final guard says a last entry, as before', '95-plan.js', [['why.push(x.name + " reached " + E.lateSaid(siteDay ? E.lateLimit(siteDay(x.id), x.at, x.min) : null));', 'why.push(x.name + " reached after its last entry");']]],
  ['hours not known said as the hours a sight is open', '50-worth.js', [['(siteDay.assumed ? "is planned only "', '(false ? "is planned only "']]],
  ['a sight that fits only too late said after its last entry, as before', '70-day.js', [['const lateWords = (L, ctx, by) => E.lateSaid(', 'const lateWords = (L, ctx, by) => "after its last entry (" + by + " min late)" || E.lateSaid(']]],
];
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { const K = require('./engine.cjs'); return K.E || K; } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { if (!(N > 0)) return []; const f = path.join(os.tmpdir(), `hours-said-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return (Array.isArray(t) ? t : t.trips || []); }
const CLK = '(\\d{1,2}:\\d\\d [ap]m)', min = s => { const m = /^(\d{1,2}):(\d\d) ([ap]m)$/.exec(s); return m ? (+m[1] % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2] : NaN; };
const near = (a, b) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= 1;

// The day's facts of a sight as the planner reads them (95-plan.js rawDay and siteDay, on facts with the sun: R-58).
// E: the rule as it should be (the reading never uses a planted copy's own facts). (tools/beta2/sight-facts.cjs, shared
// with the said-beside check)
const { factsOf } = require('./sight-facts.cjs'), { lateParts } = require('./late-said.cjs');
// Every sentence of one day's plan that says a sight's hours, read against the facts. city: the day's guide.
function readDay(E, d0, city, p, where, seen, fails) {
  const dd = Number.isFinite(d0.offset) ? E.withDaylight(d0, city) : d0, listed = (city.sites || []).concat(city.farther || []);
  const byId = new Map(listed.map(s => [String(s.id), s])), names = listed.map(s => [String(s.name).split(',')[0], s]).concat(listed.map(s => [String(s.name), s])).sort((a, b) => b[0].length - a[0].length);
  // (the sight a note is about starts it, its whole name or the part before a comma, after "Not planned today: " on a day
  // of the traveler's own picks)
  const named = t => { t = t.replace(/^Not planned today: /, ''); const h = names.find(([n]) => t.startsWith(n + ' ') || t.startsWith(n + ',') || t === n); return h ? h[1] : null; };
  const bad = (L, why) => fails.push(`${where}: "${L.slice(0, 150)}" ${why}`);
  const claims = (L, s) => { const f = factsOf(E, dd, s), oh = !f.assumed && !f.daylight && f.oh && f.oh.spans && f.oh.spans.length ? f.oh : null; let m;
    const nm = String(s.name).split(',')[0], said = f.assumed ? 'with no hours known that day (planned ' + E.clock(f.from) + ' to ' + E.clock(f.to) + ', not confirmed)' : f.daylight ? 'seen in daylight that day' : oh ? 'open ' + oh.spans.map(([a, b]) => E.clock(a) + ' to ' + E.clock(b)).join(' and ') + (oh.last != null ? ', last entry ' + E.clock(oh.last) : ', no last entry listed') : 'with no hours';
    if (/last entry/.test(L)) { seen.last++; m = new RegExp('after its last entry at ' + CLK).exec(L);
      if (!m) bad(L, `says a last entry of ${nm} with no time`); else if (!oh || oh.last == null || !near(oh.last, min(m[1]))) bad(L, `says a last entry of ${nm} at ${m[1]}, but the day's facts have it ${said}`); }
    for (m of L.matchAll(new RegExp('\\bcloses at ' + CLK, 'g'))) { seen.close++; if (!oh || !oh.spans.some(([, b]) => near(b, min(m[1])))) bad(L, `says ${nm} closes at ${m[1]}, but the day's facts have it ${said}`); }
    for (m of L.matchAll(new RegExp('\\bis open (' + CLK + ' to ' + CLK + '(?: and ' + CLK + ' to ' + CLK + ')*) that day\\b', 'g'))) { seen.spans++;
      const sp = [...m[1].matchAll(new RegExp(CLK + ' to ' + CLK, 'g'))].map(x => [min(x[1]), min(x[2])]), at = (a, t) => near(a % 1440, t) || near(a, t);
      if (!oh || sp.length !== oh.spans.length || sp.some(([a, b], k) => !at(oh.spans[k][0], a) || !at(oh.spans[k][1], b))) bad(L, `says ${nm} is open ${m[1]} that day, but the day's facts have it ${said}`); }
    for (m of L.matchAll(new RegExp('\\bopens at ' + CLK, 'g'))) { seen.open++; if (!oh || !oh.spans.some(([a]) => near(a, min(m[1])))) bad(L, `says ${nm} opens at ${m[1]}, but the day's facts have it ${said}`); }
    if (/not confirmed/.test(L)) { seen.assumed++; if (!f.assumed) bad(L, `says the hours of ${nm} are not confirmed, but the day's facts have it ${said}`);
      else for (m of L.matchAll(new RegExp('planned (?:only )?(?:from|between) ' + CLK + '(?: and ' + CLK + ')?|before ' + CLK + ', the hour ', 'g'))) {
        const a = min(m[1] || m[3]), b = m[2] ? min(m[2]) : null; if (!near(a, f.from) || (b != null && !near(b, f.to))) bad(L, `says ${nm} is planned ${m[0]}, but the hours assumed for it are ${E.clock(f.from)} to ${E.clock(f.to)}`); } }
    for (m of L.matchAll(new RegExp('sunrise at ' + CLK, 'g'))) { seen.sun++; if (!f.daylight || !near(f.daylight.rise, min(m[1]))) bad(L, `says sunrise at ${m[1]} for ${nm}, but the day's facts have it ${f.daylight ? 'in daylight from ' + E.clock(f.daylight.rise) : said}`); }
  };
  // (a sight said to fit only with stops reached too late: each limit read against the stop it is said of, its own
  // against the sight; E171, Dec 27 2026: the reason names every stop late, tools/beta2/late-said.cjs)
  const read = (L, s) => { if (!s) return; seen.said++; const lp = lateParts(L, names);
    if (lp) { if (lp.unknown) bad(L, `names a stop reached too late that is not a sight of the day`); if (lp.own) claims(lp.own, s); for (const x of lp.stops) claims(x.text, x.site); return; }
    const m = /only if (.+?) is reached /.exec(L), t = m ? names.find(([n]) => n === m[1]) : null; claims(L, t ? t[1] : s); };
  for (const [id, why] of Object.entries(p.dropWhy || {})) read(String(why), byId.get(String(id)) || null);
  for (const L0 of p.explain || []) { let L = String(L0).replace(/\s+/g, ' ');
    // (a reason carried from another day, "(it would arrive ...)" after "didn't fit on Monday", is read on that day)
    if (/didn't fit on /.test(L)) L = L.replace(/\(it [^)]*\)/g, '');
    let m;
    if ((m = /^(?:Opening|Sunday) hours not confirmed for (.+?)(?: on this date)?: /.exec(L))) { for (const n of m[1].replace(/ and \d+ more$/, '').split(/, | and /)) { const h = names.find(([x]) => x === n); if (h) read(L, h[1]); } continue; }
    if ((m = /^Kept to the safe minimum: (.+)\.$/.exec(L))) { for (const part of m[1].split('; ')) read(part, named(part)); continue; }
    if ((m = /^Free time: about .+? before (?:sunrise at \d{1,2}:\d\d [ap]m, to see (.+) in daylight|\d{1,2}:\d\d [ap]m, the hour (.+) is planned from |(.+?) opens at )/.exec(L))) { const n = m[1] || m[2] || m[3], h = names.find(([x]) => x === n); if (h) read(L, h[1]); continue; }
    read(L, named(L)); }
}
function readTrips(E, P0, trips, seen, fails, only) {
  for (const t of trips) { if (only && !only.has(t.name)) continue; let b, P; try { b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); P = (P0 || E).planTrip(b); } catch (e) { fails.push(`${t.name}: planning threw (${String(e && e.message).slice(0, 80)})`); continue; }
    const n0 = fails.length, s0 = seen.said;
    (P || []).forEach((p, i) => { const d = b.days[i], city = d && d.city && b.cities ? b.cities[d.city] : null; if (!p || !city) return; readDay(E, d, city, p, `${t.name} day ${i + 1}`, seen, fails); });
    if (seen.said > s0 && seen.trips) seen.trips.add(t.name); if (fails.length > n0 && seen.bad) seen.bad.add(t.name); }
}

// 0: the rule's own table. One made-up city, its hotel at the middle; each row a one-day trip with its own facts and time.
const C = { lat: 48.0, lng: 10.0 }, at = (km, deg) => ({ lat: C.lat + km / 111 * Math.cos(deg * Math.PI / 180), lng: C.lng + km / 111 / Math.cos(C.lat * Math.PI / 180) * Math.sin(deg * Math.PI / 180) });
const SITES = [
  Object.assign({ id: 'castle', name: 'Hill Castle', minutes: 60, category: 'Castle', tags: [] }, at(1.6, 0)),
  Object.assign({ id: 'gallery', name: 'City Gallery', minutes: 60, category: 'Art museum', tags: [] }, at(1.6, 90)),
  Object.assign({ id: 'museum', name: 'Town Museum', minutes: 60, category: 'Museum', tags: [] }, at(1.6, 180)),
  Object.assign({ id: 'park', name: 'Lake Park', minutes: 60, category: 'Park', tags: ['open-air'] }, at(1.6, 270)),
];
const ROWS = [
  // [what the row is for, the day, the facts of its sights that date, the traveler's picks, the sentence it must give]
  // (a day's only pick reached too late is one its hours keep out of the day wherever it goes: "can't be seen today,
  // even as the day's first stop: it is reached ...", R-62, Dec 26 2026; the same limit in the same words as "would
  // arrive ...", which the trips read in 1 of a sight given up from a day of several)
  ['a sight with a last entry, reached after it', { time: '15:00', hours: 4 }, { castle: { oh: { spans: [[540, 1080]], last: 900 } } }, ['castle'], /\b(?:would arrive|it is reached) \d.* after its last entry at 3:00 pm\b/],
  ['a sight with hours and no last entry, reached too late for its visit', { time: '16:30', hours: 3.5 }, { gallery: { oh: { spans: [[540, 1050]], last: null } } }, ['gallery'], /\b(?:would arrive|it is reached) \d.* too late to see it before it closes at 5:30 pm\b/],
  ['a sight with no hours known, reached too late for the hours assumed', { time: '16:00', hours: 4 }, {}, ['museum'], /\b(?:would arrive|it is reached) \d.* too late to see it by 5:00 pm, as its opening hours are not confirmed and it is planned only between 9:00 am and 5:00 pm\b/],
  ['a sight with no hours known, on a morning that ends before the hours assumed allow it', { time: '07:00', hours: 2.5 }, {}, ['museum'], /\bis planned from 9:00 am \(its opening hours are not confirmed\), too late to see before 9:30 am\b/],
  ['a day that starts later for a sight with no hours known', { time: '07:00', hours: 6 }, {}, ['museum'], /^Town Museum is planned from 9:00 am \(its opening hours are not confirmed\), so the day starts at /],
  ['a day that starts later for a sight with hours', { time: '07:00', hours: 6 }, { gallery: { oh: { spans: [[600, 1080]], last: null } } }, ['gallery'], /^City Gallery opens at 10:00 am, so the day starts at /],
  ['a day that starts later for a place out in nature', { time: '05:30', hours: 6, date: '2027-12-15', offset: 60 }, {}, ['park'], /^Lake Park is seen in daylight from sunrise at \d{1,2}:\d\d am, so the day starts at /],
  ['a sight with no hours known, on an evening after the hours assumed', { time: '18:00', hours: 3 }, {}, ['museum'], /^Town Museum is planned only between 9:00 am and 5:00 pm \(its opening hours are not confirmed\), not long enough inside today's time \(6:00 pm to 9:00 pm\) for a visit\.$/],
  ['a sight with hours, on an evening after it closes', { time: '19:00', hours: 3 }, { gallery: { oh: { spans: [[600, 1080]], last: null } } }, ['gallery'], /^City Gallery is open 10:00 am to 6:00 pm that day, not long enough inside today's time \(7:00 pm to 10:00 pm\) for a visit\.$/],
  ['free time after checking in, before a sight with no hours known', { type: 'arrival', time: '07:00', hours: 6, arrive: true }, {}, ['museum'], /^Free time: about .+ before 9:00 am, the hour Town Museum is planned from \(its opening hours are not confirmed\)\./],
];
function tripOf(row) { const [, day, sites, picks] = row, hotel = { name: 'Hotel in the middle', lat: C.lat, lng: C.lng };
  const d = Object.assign({ i: 0, id: 't0', date: '2027-06-16', type: 'land', city: 'x', hours: 4, lodging: hotel, point: hotel, selected: picks.slice(), mine: picks.slice(), own: false, wantsOnly: true, sites, eats: {}, stayGuess: false, lastDay: false, offset: 120 }, day);
  // (a stay day runs from its start for its hours; an arrival day from the time the train gets in)
  d.startTime = d.time; if (d.arrive) { delete d.arrive; d.mode = 'train'; d.point = Object.assign({ name: 'Main Station' }, at(1.0, 45)); } else d.time = '';
  return { prefs: { walk: 'medium' }, cities: { x: { key: 'x', name: 'X', country: 'Germany', sites: SITES.map(s => Object.assign({}, s)), farther: [], restaurants: [] } }, days: [d] }; }
function readRule(E, P0) {
  const fails = [], seen = { said: 0, last: 0, close: 0, open: 0, spans: 0, assumed: 0, sun: 0 };
  for (const row of ROWS) { const b = tripOf(row); let p; try { p = (P0 || E).planTrip(b)[0]; } catch (e) { fails.push(`0 ${row[0]}: planning threw (${String(e && e.message).slice(0, 80)})`); continue; }
    if (!p || !p.items) { fails.push(`0 ${row[0]}: no plan (${p && p.error})`); continue; }
    const all = Object.values(p.dropWhy || {}).map(String).concat((p.explain || []).map(String));
    if (!all.some(L => row[4].test(L))) fails.push(`0 ${row[0]}: the day gives no sentence like ${row[4]} (it says: ${all.map(L => '"' + L.slice(0, 110) + '"').join(' ') || 'nothing'})`);
    readDay(E, b.days[0], b.cities.x, p, '0 ' + row[0], seen, fails); }
  // The final guard's own words for a stop reached too late (a day that keeps one is kept to the safe minimum and says why).
  const g = (P0 || E).guardPlan, plan = sd => ({ end: 1100, items: [{ t: 'start', at: 900 }, { t: 'stop', id: 'k', name: 'Old Church', at: 1000, min: 60, late: 40 }, { t: 'end', at: 1100 }] });
  for (const [label, sd, want] of [['a last entry listed', { oh: { spans: [[540, 1080]], last: 960 } }, /^Old Church reached after its last entry at 4:00 pm$/],
    ['hours and no last entry', { oh: { spans: [[540, 1050]], last: null } }, /^Old Church reached too late to see it before it closes at 5:30 pm$/],
    ['no hours known', { oh: { spans: [[540, 1020]], last: null }, assumed: true }, /^Old Church reached too late to see it by 5:00 pm, as its opening hours are not confirmed and it is planned only between 9:00 am and 5:00 pm$/]]) {
    let why; try { why = g ? g(plan(), { hard: false, endBy: 1200 }, () => sd) : null; } catch (e) { why = null; }
    if (!Array.isArray(why) || !why.some(w => want.test(w))) fails.push(`0 the final guard, of a stop with ${label} reached 40 min late, says ${JSON.stringify(why)}, not ${want}`); }
  return { fails, seen };
}

(async () => {
  const saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => { const j = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); return { name: f.replace(/\.json$/, ''), bucket: j.bucket || j }; });
  const odd = oddTrips(); if (odd === null) { log('NOT TESTED: the odd trips could not be made'); process.exit(1); }
  const trips = saved.concat(odd.map((t, k) => ({ name: t.name || 'odd' + k, bucket: t.bucket || t }))); let bad = 0;
  const E = engine(null), r0 = readRule(E);
  log(`0 THE RULE    ${ROWS.length} made-up days and the final guard's words for 3 kinds of hours: ${r0.seen.said} sentences read (${r0.seen.last} last entries, ${r0.seen.close} closings, ${r0.seen.open} openings, ${r0.seen.spans} hours open, ${r0.seen.assumed} not confirmed, ${r0.seen.sun} sunrises)`);
  if (r0.fails.length) { bad += r0.fails.length; r0.fails.forEach(f => log('FAIL ' + f)); } else log('ok   each day says the hours of its sight as its facts have them');
  const seen = { said: 0, last: 0, close: 0, open: 0, spans: 0, assumed: 0, sun: 0, trips: new Set(), bad: new Set() }, fails = [];
  readTrips(E, null, trips, seen, fails);
  log(`1 THE PLANS   ${trips.length} trips (${saved.length} saved, ${odd.length} odd): ${seen.said} sentences on a sight's hours read (${seen.last} last entries, ${seen.close} closings, ${seen.open} openings, ${seen.spans} hours open, ${seen.assumed} not confirmed, ${seen.sun} sunrises)`);
  if (fails.length) { bad += fails.length; log(`FAIL ${fails.length}:`); fails.slice(0, LIST ? 1e9 : 15).forEach(f => log('       ' + f)); }
  // (a last entry missed and a sunrise waited for are each read on the rule's own made-up days, every run; on the trips
  // they are rare: a last entry is the limit a visit misses only when the visit is short, the sun only on a few mornings)
  else if (!seen.close || !seen.open || !seen.assumed) { bad++; log(`NOT TESTED 1: ${seen.close} closings, ${seen.open} openings and ${seen.assumed} not confirmed to read`); }
  else log('ok   every sentence says the hours as the day\'s facts have them');
  // The plants: the table, then (when the table misses it) every trip with such sentences to read (the planted engine plans;
  // the rule as it should be reads).
  const some = seen.trips;
  for (const [name, file, swaps] of PLANTS) {
    const src = fs.readFileSync(path.join(ROOT, 'src', 'engine', file), 'utf8');
    if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in engine/${file} once (update this check)`); continue; }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hours-said-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'engine', file), swaps.reduce((h, [a, b]) => h.replace(a, () => b), src));
    // (only failures the engine as it is doesn't have count)
    const E2 = engine(dir), was0 = new Set(r0.fails), was1 = new Set(fails), m = readRule(E, E2).fails.filter(f => !was0.has(f));
    if (!m.length) { const f2 = []; readTrips(E, E2, trips, { said: 0, last: 0, close: 0, open: 0, spans: 0, assumed: 0, sun: 0 }, f2, some); m.push(...f2.filter(f => !was1.has(f))); }
    fs.rmSync(dir, { recursive: true, force: true });
    if (m.length) log(`2 PLANTED   caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)}...)`);
    else { bad++; log(`2 PLANTED   MISSED: ${name}: the check found nothing`); }
  }
  engine(null);
  log(`hours-said-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
