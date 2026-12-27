// R-18 / R-47 (E112, Dec 17), R-59 (E124, Dec 22): a day with nothing planned says only what is true, and is empty
// only when nothing it can have fits it. Every saved test trip and the odd trips are planned, and each day's notes are
// read against the plans themselves:
//   1 CLAIM   "every sight in the guide for X is planned on your other day(s)" only when another day of that place exists
//             and every sight of its guide (not a trip out, not a quick look) is a stop on some day.
//   2 UNTIL   "The day is yours until T": T is no later than the time to set off (collect the bags, leave the last place,
//             leave for the ship or the airport) when the plan has one; a day with a time to be back and no such time says
//             "be back at ... by T" with T the time to be back, never "yours until" it (E112: "the day is yours until
//             5:15 pm" on a ship day whose 5:15 pm was the time to be at the ship).
//   3 REASON  "not in today's time" never names a sight the map is still being asked about (does it need a boat?) on a day
//             with a time to be back: that sight is said as waiting, and a sight said as waiting is one (waterPending).
//   4 FIRST   (R-59, E124) a day with two hours or more of its own time, on the app's own picks, never plans nothing
//             while a sight it can have fits it on its own: each of the eight best sights of its place that no day plans
//             or sees on a visit, and the traveler picked for no other day (a pick stays theirs to place: R-56), not a trip
//             out, a quick look, part of another sight or across the water on a day with a time to be back, planned as the
//             traveler's only pick for that day alone, is not planned there, or only late, over the day's time, or after an
//             hour or more at its door (the app's own pick gives way then: R-52). The days listed in KNOWN below still fail
//             for a reason the fix doesn't reach; the list is exact.
// Then planted copies of the engine (95-plan.js) must each fail the reading.
// Usage: node tools/beta2/empty-day-check.cjs [--n 120 (odd trips)]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, N = +arg('n', 120);
const log = (...a) => console.log(...a);
const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f), 'utf8')); places[p.key] = p; }
const PLANTS = [
  ['every sight said to be on another day whatever is left', [['if (!rest.length && others.length) words.push(', 'if (true) words.push(']]],
  ['the day yours until the time to be back', [['words.push(E.fin(setOff) && setOff < p.endBy ? ', 'words.push(false ? '], [' : win.hard ? `The day is yours: be back at', ' : false ? `The day is yours: be back at']]],
  ['a sight waiting for the map said not in today\'s time', [['const wait = wins[i] && wins[i].hard && !d.own ? left.filter(', 'const wait = false ? left.filter(']]],
  // (read on the odd trips too: the saved trips hold no day it empties)
  ['a day starting from its best sight whether or not it fits', [['best = atDoor ? null : free.slice(0, 8).find(s => fits(seed.concat([s]))),', 'best = null,']], true],
];
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('./engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { if (!(N > 0)) return []; const f = path.join(os.tmpdir(), `empty-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return t; }
const clockMin = t => { const m = /^(\d{1,2}):(\d{2})\s*([ap])m$/i.exec(t.trim()); if (!m) return null; let h = +m[1] % 12; if (/p/i.test(m[3])) h += 12; return h * 60 + +m[2]; };
const fin = x => typeof x === 'number' && isFinite(x);
function read(E, trips) {
  const fails = [], first = [], seen = { empty: 0, claim: 0, until: 0, untilSet: 0, backBy: 0, wait: 0, notTime: 0, first: 0, tried: 0 };
  for (const t of trips) {
    let b, plans; try { b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); plans = E.planTrip(b); } catch (e) { continue; }
    const planned = new Set(); plans.forEach(p => p && p.items && p.items.forEach(x => { if (x.t === 'stop' && x.id != null) planned.add(String(x.id)); }));
    // (for 4 FIRST: the sights a day sees on a visit, by the ids a stop includes and by the days' own words, and the day
    // each sight was picked for)
    const onVisit = new Set(), onVisitName = new Set(), pickedOn = new Map();
    plans.forEach(p => { if (!p) return; (p.items || []).forEach(x => (x.includesIds || []).forEach(id => onVisit.add(String(id))));
      (p.explain || []).forEach(n => { const m = /^(.+?) is (?:inside|right beside|on the|part of the) .+?: seen on that visit/.exec(n); if (m) onVisitName.add(m[1]); }); });
    b.days.forEach((x, j) => (x.selected || []).forEach(id => { if (!pickedOn.has(String(id))) pickedOn.set(String(id), j); }));
    plans.forEach((p, i) => {
      const d = b.days[i]; if (!p || !p.items || !d || !d.city) return; const city = (b.cities || {})[d.city] || {}, notes = p.explain || [], all = notes.join(' ');
      const hard = /^(port|departure|embark)$/.test(d.type), stops = p.items.filter(x => x.t === 'stop').length, tag = `${t.name} day ${i + 1} ${d.city} (${d.type})`;
      if (!stops) seen.empty++;
      // 1 CLAIM
      if (/every sight in the guide for .* is (planned )?on your other day/i.test(all)) { seen.claim++;
        const others = b.days.some((x, j) => j !== i && x.city === d.city), rest = (city.sites || []).filter(s => !s.far && !s.quick && fin(s.lat) && !planned.has(String(s.id)));
        if (!others || rest.length) fails.push(`${tag}: says every sight of the guide is on another day, but ${others ? rest.length + ' are on no day (' + rest.slice(0, 3).map(s => s.name).join(', ') + ')' : 'no other day is spent there'}`); }
      // 2 UNTIL
      const L = p.leaveAt, setOff = L ? [L.last, L.bags, L.out].filter(fin).reduce((a, x) => Math.min(a, x), Infinity) : Infinity;
      for (const m of all.matchAll(/The day is yours until (\d{1,2}:\d{2}\s*[ap]m)/gi)) { seen.until++; const at = clockMin(m[1]);
        if (fin(setOff)) { seen.untilSet++; if (at == null || at > setOff) fails.push(`${tag}: "the day is yours until ${m[1]}", but it must set off by ${Math.floor(setOff / 60)}:${String(setOff % 60).padStart(2, '0')}`); }
        else if (hard) fails.push(`${tag}: "the day is yours until ${m[1]}" on a day with a time to be back and no time to set off: that is the time to be there already`); }
      for (const m of all.matchAll(/The day is yours: be back at [^.]*? by (\d{1,2}:\d{2}\s*[ap]m)/gi)) { seen.backBy++; const at = clockMin(m[1]);
        if (!fin(p.endBy) || at !== Math.round(p.endBy) % 1440) fails.push(`${tag}: "be back ... by ${m[1]}" is not the day's time to be back`); }
      // 4 FIRST
      const span = fin(p.endBy) && fin(p.start) ? p.endBy - p.start : 0;
      if (!stops && span >= 120 && !d.own && !d.locked && !d.cleared && !d.noShore && d.type !== 'sea' && !(d.selected || []).length) { seen.first++;
        // (a trip out, a part of another sight and a sight the traveler's wishes rule out are measured as the app measures
        // them; which sight the day starts from is not)
        const wet = s => !!(s.acrossWater || s.waterPending || E.byBoat(s.travelNote) || E.waterOnly(s)), prefs = b.prefs || {};
        const g = E.sortFar({ k: city }).k, ranked = E.rank((g.sites || []).map((s, k) => Object.assign({}, s, { rank: k })), prefs, b.style || 'mix'), groups = E.makeGroups(ranked);
        const pool = ranked.filter(s => !s.far && !s.quick && fin(s.lat) && E.allowed(s, prefs, null, null) && (!groups.groupOf.has(String(s.id)) || E.ownStop(s))
          && !planned.has(String(s.id)) && !onVisit.has(String(s.id)) && !onVisitName.has(s.name) && !(pickedOn.has(String(s.id)) && pickedOn.get(String(s.id)) !== i) && !(hard && wet(s))).slice(0, 8);
        for (const s of pool) { seen.tried++; const bb = JSON.parse(JSON.stringify(b));
          bb.days[i] = Object.assign({}, bb.days[i], { alone: true, selected: [s.id], mine: [s.id], own: true, wantsOnly: false }); bb.cities = E.citiesFor(bb, i);
          let q = null; try { q = E.planTrip(bb)[i]; } catch (e) { continue; }
          const x = q && !q.over && q.items && q.items.find(y => y.t === 'stop' && String(y.id) === String(s.id));
          if (x && !x.late && !(x.wait >= 60)) { first.push({ key: `${t.name} day ${i + 1}`, text: `${tag}: plans nothing in its ${Math.round(span)} min, though ${s.name} fits it on its own (planned at ${E.clock(x.at)} as its only pick)` }); break; } } }
      // 3 REASON
      const waiting = (city.sites || []).concat(city.farther || []).filter(s => s.waterPending), names = s => String(s.name || '');
      for (const n of notes) {
        if (/not in today's time/i.test(n)) { seen.notTime++; const w = hard ? waiting.filter(s => names(s) && n.includes(names(s))) : [];
          if (w.length) fails.push(`${tag}: says ${w.map(names).join(', ')} not in today's time, while the map is still being asked about ${w.length > 1 ? 'them' : 'it'}`); }
        if (/planned (here )?yet: the map is still being asked/i.test(n)) { seen.wait++;
          const named = (city.sites || []).concat(city.farther || []).filter(s => names(s) && n.includes(names(s)) && !s.waterPending);
          if (named.length) fails.push(`${tag}: says ${named.map(names).join(', ')} wait for the map, but the map has answered`);
          if (/^No sight is planned here yet/i.test(n) && (stops || (city.sites || []).some(s => !s.far && !s.quick && !s.waterPending && !planned.has(String(s.id)))) && !d.own) fails.push(`${tag}: says no sight is planned for want of the map's answer, but ${stops ? stops + ' are planned' : 'sights the map has answered for are left'}`); }
      }
    });
  }
  return { fails, first, seen };
}
// Days of the odd trips that still plan nothing beside a sight that fits them, each by its trip and day. The list is
// exact: a new one fails the release, and so does a listed one that no longer fails (fixed: take it off). Read one by
// one on Dec 22. Their class is the day's pool, not its first sight: a stay's days are planned in date order, and a day
// adds a sight of another day's area only once that day is planned and left it over, so an early day of a stay plans
// nothing while a later day leaves a sight it could have seen on no day (a Kusadasi arrival morning and the House of the
// Virgin Mary; a Sydney morning and Hyde Park, the place's clock unknown here; a port afternoon and its lighthouse). A
// Mykonos leaving day was given the stay's day out, an island reached only by a boat with no sailing times, which a day
// with a time to be back can't have; it plans nothing while the museum is left over, and says the main sights fit on the
// other days. Giving a stay's day out only to a day that can have it was tried two ways and left out: on 342 test trips
// each emptied more days than it filled (3 or 4 for 2).
const KNOWN = new Set(['odd018-multicity day 1', 'odd046-multicity day 6', 'odd074-multicity day 9', 'odd093-cruise day 4']);
(() => {
  const saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => ({ name: f.replace(/\.json$/, ''), bucket: JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')) }));
  const odd = oddTrips(); let bad = 0; if (!odd) { log('NOT TESTED: the odd trips could not be made'); bad++; }
  const trips = saved.concat(odd || []), E = engine(null), r = read(E, trips), s = r.seen;
  log(`1-4 READ   ${trips.length} trips (${saved.length} saved, ${odd ? odd.length : 0} odd): ${s.empty} days with no stop (${s.first} with 2 h or more on the app's own picks, ${s.tried} sights tried on them alone); ${s.claim} "every sight is on your other day", ${s.until} "yours until" (${s.untilSet} with a time to set off), ${s.backBy} "be back at ... by", ${s.wait} "waiting for the map", ${s.notTime} "not in today's time"`);
  if (r.fails.length) { bad += r.fails.length; log(`FAIL ${r.fails.length}:`); r.fails.slice(0, 12).forEach(f => log('       ' + f)); }
  else log('ok   every empty day\'s note says only what is true');
  const neu = r.first.filter(f => !KNOWN.has(f.key)), gone = [...KNOWN].filter(k => !r.first.some(f => f.key === k));
  log(`4 FIRST    ${r.first.length - neu.length} odd-trip days plan nothing beside a sight that fits them, as listed in this check (${KNOWN.size} listed)`);
  if (gone.length) { bad += gone.length; log(`FAIL ${gone.length} listed day(s) no longer fail: take them off the list in this check`); gone.forEach(k => log('       ' + k)); }
  if (neu.length) { bad += neu.length; log(`FAIL ${neu.length}:`); neu.slice(0, 12).forEach(f => log('       ' + f.text)); }
  else if (!gone.length) log('ok   no other day on the app\'s own picks plans nothing while one of the best sights it can have fits it on its own');
  for (const [k, want] of [['untilSet', '"yours until" with a time to set off'], ['backBy', '"be back at ... by" on a day with a time to be back'], ['wait', 'a sight waiting for the map'], ['tried', 'empty day with a sight to try']]) if (!s[k]) { bad++; log(`NOT TESTED: no ${want} on these trips, so that part read nothing`); }
  for (const [name, swaps, onOdd] of PLANTS) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'empty-src-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
    const f = path.join(tmp, 'src', 'engine', '95-plan.js'); let txt = fs.readFileSync(f, 'utf8'), ok = true;
    for (const [from, to] of swaps) { if (txt.split(from).length !== 2) ok = false; else txt = txt.replace(from, to); }
    if (!ok) { log(`NOT TESTED planted (${name}): its text is not in the engine once (update this check)`); bad++; fs.rmSync(tmp, { recursive: true, force: true }); continue; }
    fs.writeFileSync(f, txt); const M = engine(path.join(tmp, 'src')); fs.rmSync(tmp, { recursive: true, force: true });
    const rm = read(M, onOdd ? trips : saved), m = rm.fails.concat(rm.first.filter(f => !KNOWN.has(f.key)).map(f => f.text)); // the saved trips hold every other kind of empty day this reads
    if (m.length) log(`PLANTED    caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)})`); else { bad++; log(`PLANTED    MISSED: ${name}: the check found nothing`); } }
  engine(null);
  log(`empty-day-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
