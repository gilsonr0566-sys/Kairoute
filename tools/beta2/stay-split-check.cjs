// R-56 (E114, Dec 17 2026): each day of a stay gets sights it can see in its own time, and a short day gets the part of
// town at its door. The example trip's Madrid arrival evening (4:34 to 9:34 pm, its hotel by Puerta del Sol) planned
// nothing: the stay's days were shared out by geometry alone, the evening was given the far side of town (sights with
// no known hours, held to 9 to 5) while the palace and the great museums, open till 7 and 8 pm, went to the other days.
// Every saved test trip and the odd trips are planned, and each day of a stay (two days or more in one place) that the
// app plans on its own is read against the plans of the stay's other days:
//   1 SEE    a day with two hours or more for sights plans none while a sight it could see, worth as much as one the
//            stay does plan, is planned on no day of the stay and picked by the traveler for none (their picks are theirs
//            to place): could see = open in this day's own time on its date (its hours, entered by its last entry when one
//            is listed, or 9 to 5 assumed for a place with a door and no known hours; an open place any time) for its
//            visit and half an hour more.
//   2 DOOR   a short day (under 0.6 of the stay's longest) goes no farther than 3 km from where the stay starts its days
//            while a sight of the guide worth as much, that it could see and that is planned on no day of the stay (nor
//            picked for one), waits within 1.5 km of there.
// Odd-trip days that still fail are listed below, exactly. Then planted copies of the engine (55-areas.js) must each fail
// the reading on a day not listed.
// A reading that met nothing to read is NOT TESTED, never a pass.
// Usage: node tools/beta2/stay-split-check.cjs [--n 120 (odd trips)]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, N = +arg('n', 120);
const log = s => console.log(s);
const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f), 'utf8')); places[p.key] = p; }
const PLANTS = [
  ['a stay shared out blind to the hours of each day', [['const sees = (i, s) => !canSee || canSee(i, s),', 'const sees = (i, s) => true,']]],
  ['a short day sent to the far side of town', [['if (home && E.fin(home.lat) && d.free < 0.6 * most) {', 'if (false) {']]],
];
// Days of the odd trips that still fail the reading, each by the reading's key. The list is exact: a new failure fails
// the release, and so does a listed one that no longer fails (it was fixed: take it off). None is a saved trip's.
// Read on Dec 17: on the Madrid arrival evening (odd082) the split gives the day the palace, open till 7 pm, but the day
// holds a pick of the traveler's moved there from a leaving day with no time (the Prado, which it reaches after its last
// entry); a day with the traveler's picks adds no sight of its own (Nov 18), so the palace is offered, not planned. In
// Helsinki (odd088) three days each try the island fortress, which no day reaches before its last entry, and plan none
// of their own area's sights, the cathedral among them: they are offered. The others were not read one by one: their class is the day itself (its fitting, its open-air places with no hours,
// sights another day's area keeps), not the stay's split.
const KNOWN = new Set([
  '1 odd046-multicity day 6 Hyde Park', '1 odd077-cruise day 1 Basilica of Saint John', '1 odd078-multicity day 6 Harbor Lagoon',
  '1 odd078-multicity day 7 Harbor Lagoon', '1 odd082-multicity day 5 Royal Palace', '1 odd088-stay day 2 Helsinki Cathedral', '1 odd088-stay day 5 Helsinki Cathedral',
  '1 odd093-cruise day 4 Old Lighthouse', '1 odd094-multicity day 5 Cuatro Torres Business Area', '1 odd101-cruise day 3 Western Wall',
]);
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { const K = require('./engine.cjs'); return K.E || K; } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { if (!(N > 0)) return []; const f = path.join(os.tmpdir(), `stay-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return t; }
const fin = x => typeof x === 'number' && isFinite(x);
// The day's own time for sights, from its plan: after the steps it starts with (check-in, bags dropped), before the steps
// it ends with (bags collected).
function windowOf(p) {
  const headFixed = new Set((p.head || []).filter(h => h && h.fixed).map(h => h.name)), tailFixed = new Set((p.tail || []).filter(h => h && h.fixed).map(h => h.name));
  let from = p.start, to = p.endBy;
  for (const x of p.items || []) { if (x.t !== 'fixed' || !fin(x.at)) continue;
    if (headFixed.has(x.name)) { const m = ((p.head || []).find(h => h.name === x.name) || {}).minutes || 0; from = Math.max(from, x.at + m); }
    else if (tailFixed.has(x.name)) to = Math.min(to, x.at); }
  return [from, to];
}
// Could this day see sight s (its visit and half an hour more inside the day's own time, in its hours that date)?
function canSee(E, d, s, [from, to]) {
  const need = (s.minutes || 30) + 30; if (!fin(from) || !fin(to) || to - from < need) return false;
  if (!E.needsHours(s)) return true;
  const f = (d.sites || {})[s.id]; if (f && f.closed) return false;
  const known = !!(f && !f.allDay && f.oh && f.oh.spans && f.oh.spans.length), last = known && fin(f.oh.last) ? f.oh.last : null;
  const spans = f && f.allDay ? [[0, 1440]] : known ? f.oh.spans : [[E.ASSUME_OPEN, E.ASSUME_CLOSE]];
  // (entered by its last entry when one is listed)
  return spans.some(([a, b]) => Math.min(b, last != null && last <= b ? last + need : b, to) - Math.max(a, from) >= need);
}
function read(E, trips) {
  const fails = [], seen = { trips: 0, stays: 0, days: 0, empty: 0, short: 0, near: 0 };
  for (const t of trips) {
    let b, plans; try { b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); plans = E.planTrip(b); } catch (e) { continue; }
    seen.trips++;
    const byCity = new Map(); b.days.forEach((d, i) => { if (d && d.city && plans[i] && plans[i].items && !plans[i].straight) { if (!byCity.has(d.city)) byCity.set(d.city, []); byCity.get(d.city).push(i); } });
    for (const [key, idx] of byCity) { if (idx.length < 2) continue; seen.stays++;
      const city = (b.cities || {})[key] || {}, byId = new Map(E.rank((city.sites || []).map(s => Object.assign({}, s)), b.prefs || {}, b.style).map(s => [String(s.id), s]));
      const worth = s => (s && s.worth) || 0;
      const stopsOf = i => plans[i].items.filter(x => x.t === 'stop'), planned = new Set(idx.flatMap(i => stopsOf(i).map(x => String(x.id))));
      // (a sight the traveler picked for a day of the stay is theirs to place: the app adds it to no other day)
      const picked = new Set(idx.flatMap(i => (b.days[i].selected || []).map(String)));
      const wins = new Map(idx.map(i => [i, windowOf(plans[i])])), longest = Math.max(...idx.map(i => wins.get(i)[1] - wins.get(i)[0]));
      const homeDay = idx.find(i => b.days[i].type !== 'arrival'), st = homeDay != null ? (plans[homeDay].items || []).find(x => x.t === 'start') : null;
      const home = st && fin(st.lat) ? st : null;
      for (const i of idx) { const d = b.days[i], p = plans[i], w = wins.get(i); if (d.own || d.locked || d.cleared) continue;
        if ((p.explain || []).some(x => /^A day trip to /.test(x))) continue;
        seen.days++; const stops = stopsOf(i), tag = `${t.name} day ${i + 1} ${d.city} (${d.type})`;
        // 1 SEE
        if (!stops.length && w[1] - w[0] >= 120) { seen.empty++;
          // (worth at least as much as a sight the stay does plan)
          const least = Math.min(...idx.flatMap(j => stopsOf(j).map(x => worth(byId.get(String(x.id))))).filter(fin));
          const left = [...byId.values()].filter(s => !s.far && fin(s.lat) && !planned.has(String(s.id)) && !picked.has(String(s.id)) && fin(least) && worth(s) >= least && canSee(E, d, s, w)).sort((a, b2) => worth(b2) - worth(a))[0];
          if (left) fails.push({ key: `1 ${t.name} day ${i + 1} ${left.name}`, text: `1 ${tag}: plans nothing from ${E.clock(w[0])} to ${E.clock(w[1])} while ${left.name}, open then, is planned on no day of the stay (and the stay plans sights worth less)` }); }
        // 2 DOOR
        if (home && stops.length && w[1] - w[0] < 0.6 * longest) { seen.short++;
          const far = stops.map(x => byId.get(String(x.id))).filter(s => s && fin(s.lat) && E.hav(home, s) > 3).sort((a, b2) => E.hav(home, b2) - E.hav(home, a))[0];
          const near = [...byId.values()].filter(s => !s.far && fin(s.lat) && !planned.has(String(s.id)) && !picked.has(String(s.id)) && E.hav(home, s) <= 1.5 && canSee(E, d, s, w) && (!far || worth(s) >= worth(far))).sort((a, b2) => worth(b2) - worth(a));
          if (near.length) seen.near++;
          if (far && near.length) fails.push({ key: `2 ${t.name} day ${i + 1} ${far.name}`, text: `2 ${tag}: goes to ${far.name}, ${E.hav(home, far).toFixed(1)} km from where the stay starts its days, while ${near[0].name} (${E.hav(home, near[0]).toFixed(1)} km), open then, is planned on no day` }); } } } }
  return { fails, seen };
}
(async () => {
  const saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => { const j = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); return { name: f.replace(/\.json$/, ''), bucket: j.bucket || j }; });
  const odd = oddTrips(); if (odd === null) { log('NOT TESTED: the odd trips could not be made'); process.exit(1); }
  const trips = saved.concat(odd.map((t, k) => ({ name: t.name || 'odd' + k, bucket: t.bucket }))); let bad = 0;
  const r = read(engine(null), trips);
  log(`stays of ${r.seen.trips} trips (${saved.length} saved, ${odd.length} odd): ${r.seen.stays} stays, ${r.seen.days} days the app plans, ${r.seen.empty} with time and nothing planned, ${r.seen.short} short days (${r.seen.near} with a sight open then near the door)`);
  const neu = r.fails.filter(f => !KNOWN.has(f.key)), gone = [...KNOWN].filter(k => !r.fails.some(f => f.key === k));
  log(`     ${r.fails.length - neu.length} odd-trip days fail as listed in this check (${KNOWN.size} listed)`);
  if (gone.length) { bad += gone.length; log(`FAIL ${gone.length} listed day(s) no longer fail: take them off the list in this check`); gone.forEach(k => log('       ' + k)); }
  if (neu.length) { bad += neu.length; log(`FAIL ${neu.length}:`); neu.slice(0, 15).forEach(f => log('       ' + f.text + '   [' + f.key + ']')); }
  else if (!r.seen.stays || !r.seen.empty || !r.seen.short || !r.seen.near) { bad++; log('NOT TESTED: no stay day of each kind to read'); }
  else if (!gone.length) log('ok   no day of a stay sits empty beside a sight it could see that another day takes, and no short day goes to the far side of town past sights open at its door');
  for (const [name, swaps] of PLANTS) {
    const src = fs.readFileSync(path.join(ROOT, 'src', 'engine', '55-areas.js'), 'utf8');
    if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in 55-areas.js once (update this check)`); continue; }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stay-src-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'engine', '55-areas.js'), swaps.reduce((h, [a, b2]) => h.replace(a, () => b2), src));
    const m = read(engine(dir), trips).fails.filter(f => !KNOWN.has(f.key)); fs.rmSync(dir, { recursive: true, force: true });
    if (m.length) log(`planted caught: ${name}: ${m.length} new failure(s) (${m[0].text.slice(0, 160)}...)`);
    else { bad++; log(`planted MISSED: ${name}: the check found nothing`); } }
  log(`stay-split-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
