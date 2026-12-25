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
//   3 WAY    (Dec 18) on a short day, each stop but the day's main one (the one worth most) is worth its walk: the way it
//            adds to the day as planned (from the place before it to the place after it, against going straight), walked
//            at an easy pace (4.5 km/h, the streets 1.3 times the straight line), takes no longer than its visit. The
//            example trip's Madrid arrival evening, as the live site planned it, rode 75 minutes of metro between a square
//            in the north, a chapel in the west and a cafe by the hotel: the square added 34 minutes of walking for a
//            30-minute visit.
//   4 OUT    (Dec 25, E144) a day out the app chose says the place's main sights fit on the stay's other days only when
//            they do: every must-see sight of the place that the traveler's preferences allow is planned on a day of the
//            stay, as a stop or seen inside one. Otherwise it names exactly the ones planned on no day. (On 300 odd trips 9
//            of the 16 days out said so while a must-see was planned on no day: a three-day Vienna stay gave its one full
//            day to Bratislava and left St. Stephen's, the Hofburg, the Opera, the Belvedere and the Kunsthistorisches
//            Museum on no day.)
//   5 LAST   (Dec 25, E145) the stay's last full day (the last of its days with at least 0.6 of the stay's longest own
//            time, not a day out), when the app plans it on its own (no picks, not locked or cleared):
//      5a STRAND  never ends with free time after its last stop of a quarter of its own time (less lunch) and more, beside a
//            must-see it suggests, could see that day and has room for (its visit and an hour more for the ride there and
//            back), while that sight is planned on no day of the stay nor picked for one (read on stays with no day of the
//            traveler's own: a sight in the part of town of a day they made their own stays theirs to place there, R-21);
//      5b SQUEEZE planned against the same trip planned by the engine with the reach beyond a day's part of town off (a
//            copy with the last full day's rule off): where the two differ, the day as planned is no tighter: its visits
//            no shorter in all, no lunch missing, to bring, shorter, or later past 2 pm than there, no more stops given
//            up, and at least the free time after its last stop that day keeps, or a quarter of its own time (less lunch)
//            when that is less. (On 300 odd trips, 50 must-sees were planned on no day while a day of the stay said they
//            fit: a palace at the edge of town started the last day, and the old centre 4 to 6 km off, its cathedral and
//            great museums with it, was never planned. Reaching for them, a day in port packed its lunch into an ancient
//            city to add a basilica, and a leaving day walked 51 min to a museum and was out until it had to leave.)
//   0 TABLE  the stay's split itself (E.splitAreas) on made-up stays: two short days never share the doorstep (the two
//            sights at the door go to one of them, not one each), and a sight one day of the stay can see goes to a day
//            that can see it (an evening's sight never to the day with the most time, which can't).
// Odd-trip days that still fail are listed below, exactly. Then planted copies of the engine (55-areas.js, 95-plan.js)
// must each fail the reading on a day not listed, or the table.
// A reading that met nothing to read is NOT TESTED, never a pass.
// Usage: node tools/beta2/stay-split-check.cjs [--n 120 (odd trips)]
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), cp = require('child_process'), zlib = require('zlib');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, N = +arg('n', 120);
const log = s => console.log(s);
const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f), 'utf8')); places[p.key] = p; }
// (the rule that lets the stay's last full day reach beyond its part of town: 5b plans every trip once more with it off)
const NO_REACH = 'const wide = !!ctx.last && !ctx.single && !ctx.short && !atDoor,';
// [name, file in src/engine, [[the rule's own text, what it becomes]]]
const PLANTS = [
  ['a stay shared out blind to the hours of each day', '55-areas.js', [['const sees = (i, s) => !canSee || canSee(i, s),', 'const sees = (i, s) => true,']]],
  ['a short day sent to the far side of town', '55-areas.js', [['if (home && E.fin(home.lat) && d.free < E.SHORT_DAY * most) {', 'if (false) {']]],
  ['two short days seeded side by side at the door (the split before Dec 18)', '55-areas.js', [['shortSeeds.every(p => E.hav(p, s) >= E.SHORT_APART)', 'true']]],
  ['a short day takes its sights however far their walk (the door rule off)', '95-plan.js', [['const door = !!(ctx.short && from && E.fin(from.lat) && to && E.fin(to.lat));', 'const door = false;']]],
  // (Dec 25, E144: a day out's word on the other days)
  ['a day out says the main sights fit whatever the other days plan', '95-plan.js', [['if (only < 0) dayOutSaid.forEach(', 'if (false) dayOutSaid.forEach(']]],
  ['the sights a day out costs counted on the days before it only', '95-plan.js', [['(byCity.get(o.key) || []).forEach(j => { const q = out[j];', '(byCity.get(o.key) || []).filter(j => j < i).forEach(j => { const q = out[j];']]],
  // (Dec 25, E145: the stay's last full day)
  ['the stay\'s last full day reaches for nothing beyond its part of town (the old centre never planned)', '95-plan.js', [[NO_REACH, 'const wide = false,']]],
  ['a must-see reached for joins however tight it makes the day', '95-plan.js', [['worse = f => tighter(f, none.f) || freeOf(f) < room;', 'worse = f => false;']]],
  ['a must-see reached for joins whatever free time it leaves', '95-plan.js', [['worse = f => tighter(f, none.f) || freeOf(f) < room;', 'worse = f => tighter(f, none.f);']]],
];
// The example trip as the live site gave it to the planner (Dec 18): its Madrid stay is where the way rule was found.
const LIVE = path.join(ROOT, 'tools', 'beta2', 'live-cases', 'example-trip-2026-12-18.json.gz');
// 0 TABLE: a made-up stay around a hotel at 0,0 (1 km is about 0.009 degrees): a long day and two short ones; two good
// sights at the door (100 m north and south), two good ones 1.5 km east and west, two great ones 3 km north and south,
// and 24 lesser ones in a ring 5 km out (so the stay holds more than its days can see, as a real city does, and each
// day's room is a share of a real day's worth). The two at the door go to one day.
function readTable(E) {
  const k = 0.009, S = (id, lat, lng, worth, minutes) => ({ id, name: id, lat, lng, worth, minutes: minutes || 40 });
  const ring = []; for (let j = 0; j < 24; j++) { const a = j / 24 * 2 * Math.PI; ring.push(S('ring' + j, k * 5 * Math.sin(a), k * 5 * Math.cos(a) / 0.77, 5 + j % 3, 60)); }
  const sights = [S('door-n', k * 0.1, 0, 60), S('door-s', -k * 0.1, 0, 58), S('east', 0, k * 1.5 / 0.77, 59), S('west', 0, -k * 1.5 / 0.77, 57), S('far-n', k * 3, 0, 100), S('far-s', -k * 3, 0, 90)].concat(ring);
  const days = [{ i: 0, free: 300, wishes: [] }, { i: 1, free: 540, wishes: [] }, { i: 2, free: 160, wishes: [] }];
  let out; try { out = E.splitAreas(days, sights, null, { lat: 0, lng: 0 }); } catch (e) { return ['0 the split threw: ' + String(e && e.message).slice(0, 120)]; }
  const n = out.get('door-n'), s2 = out.get('door-s');
  const fails = n == null || s2 == null ? ['0 the split gave the two sights at the door no day'] : n !== s2 ? [`0 two short days share the doorstep: the sight 100 m north of the hotel goes to day ${n + 1}, the one 100 m south to day ${s2 + 1}`] : [];
  // And a made-up stay of an evening (5 h) and a full day (9 h) around the same hotel (Dec 22): a great sight open only in
  // the evening 3 km north, a good one open only by day 3 km south, one of each kind 2 km east and west, and the same ring
  // of lesser ones, open both times. Each goes to a day that can see it. (The split blind to each day's hours gave the
  // evening's best sight to the full day, the day with the most time, which can't see it. Its only witness on the odd trips,
  // a Helsinki evening that then planned nothing, was healed by R-59: that evening now starts from a sight it can see.)
  const sights2 = [S('eve-tower', k * 3, 0, 100), S('day-museum', -k * 3, 0, 90), S('day-gallery', 0, k * 2 / 0.77, 70), S('eve-show', 0, -k * 2 / 0.77, 65)].concat(ring);
  const when = s => /^eve-/.test(s.id) ? 0 : /^day-/.test(s.id) ? 1 : null, sees = (i, s) => when(s) == null || when(s) === i;
  let out2; try { out2 = E.splitAreas([{ i: 0, free: 300, wishes: [] }, { i: 1, free: 540, wishes: [] }], sights2, sees, { lat: 0, lng: 0 }); } catch (e) { return fails.concat(['0 the split of the evening stay threw: ' + String(e && e.message).slice(0, 120)]); }
  for (const s of sights2) { const day = out2.get(String(s.id));
    if (day == null) fails.push(`0 the split gave ${s.id} no day`);
    else if (!sees(day, s)) fails.push(`0 the split gives ${s.id}, open only ${when(s) === 0 ? 'in the evening' : 'by day'}, to day ${day + 1}, which can't see it, while day ${when(s) + 1} can`); }
  return fails;
}
// Days of the odd trips that still fail the reading, each by the reading's key. The list is exact: a new failure fails
// the release, and so does a listed one that no longer fails (it was fixed: take it off). None is a saved trip's.
// Read on Dec 17: on the Madrid arrival evening (odd082) the split gave the day the palace, open till 7 pm, but the day
// held a pick of the traveler's moved there from a leaving day with no time (the Prado); a day with the traveler's picks
// adds no sight of its own (Nov 18), so the palace was offered, not planned (healed Dec 22 by R-58: the leaving morning,
// 5:08 to 6:30 am, now says the Prado is open only from 10, and the split gives the palace another day). In Helsinki
// (odd088) a long afternoon tried the island fortress, which it reached after its last entry, and planned none of its own
// area's sights, the cathedral among them (healed Dec 22 by R-59: a day starts from the best sight that fits it on its
// own). Since R-58 the stay's 5:30 to 8:00 am morning in March could see the park in daylight from 6:42 am (before R-58 it
// was planned there at any hour, in the dark), and the morning still plans nothing ("The day is yours until 8:00 am": it
// tries a sight of 3 h 10 min), but since R-59 the afternoon built around the cathedral plans the park, so it no longer
// stands on no day (healed Dec 22). On the Kusadasi arrival evening (odd077) the Basilica of Saint John was read open
// till 7 pm, the summer hours its trip was saved with, on a day in November; read for the day's own date (Dec 24, E136),
// its official winter hours close it at 5:30 pm, before the day is free at 5:32 pm, so the day can't see it (healed).
// The others were not read one by one: their class is the day itself (its fitting, its open-air places with no hours,
// sights another day's area keeps), not the stay's split.
const KNOWN = new Set([
  '1 odd046-multicity day 6 Hyde Park', '1 odd078-multicity day 6 Harbor Lagoon',
  '1 odd078-multicity day 7 Harbor Lagoon',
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
  const f = (d.sites || {})[s.id]; if (!E.needsHours(s) && !(f && f.daylight)) return true; if (f && f.closed) return false;
  const known = !!(f && !f.allDay && f.oh && f.oh.spans && f.oh.spans.length), last = known && fin(f.oh.last) ? f.oh.last : null;
  const spans = f && f.allDay ? [[0, 1440]] : known ? f.oh.spans : [[E.ASSUME_OPEN, E.ASSUME_CLOSE]];
  // (entered by its last entry when one is listed)
  return spans.some(([a, b]) => Math.min(b, last != null && last <= b ? last + need : b, to) - Math.max(a, from) >= need);
}
function read(E, trips, other) {
  const fails = [], seen = { trips: 0, stays: 0, days: 0, empty: 0, short: 0, near: 0, way: 0, outs: 0, outTold: 0, last: 0, lastLeft: 0, lastMoved: 0 };
  for (const t of trips) {
    // (a trip that does not plan is a failure, never a trip left out: Dec 25, a first version of the day-out words threw on a
    // day out with no sight to plan, and this reading skipped the trip)
    let b, plans; try { b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); plans = E.planTrip(b); } catch (e) { fails.push({ key: `P ${t.name}`, text: `P ${t.name}: does not plan (${String(e && e.message).slice(0, 120)})` }); continue; }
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
      // (what the stay plans: its stops, the sights seen inside them and those folded into them)
      const seenIds = new Set(); idx.forEach(i => { stopsOf(i).forEach(x => { if (x.id != null) seenIds.add(String(x.id)); (x.includesIds || []).forEach(y => seenIds.add(String(y))); });
        (plans[i].folded || []).forEach(y => seenIds.add(String(y && y.id != null ? y.id : y))); });
      // 4 OUT: what a day out says of the stay's other days, read against their plans, for the place's must-see sights the
      // traveler's preferences allow.
      {
        const miss = (city.sites || []).filter(s => s.mustSee && !s.far && E.allowed(s, b.prefs || {}, null, null) && !seenIds.has(String(s.id))), want = E.listWords(miss.map(s => s.name), 'and');
        for (const i of idx) { const ex = plans[i].explain || [], out = ex.find(x => /^A day trip to /.test(x)); if (!out) continue; const tag = `${t.name} day ${i + 1} ${b.days[i].city}`;
          if (/ fit on your other days\.$/.test(out)) { seen.outs++; if (miss.length) fails.push({ key: `4 ${t.name} day ${i + 1} fit`, text: `4 ${tag}: says "${out}" while ${want} ${miss.length > 1 ? 'are' : 'is'} planned on no day of the stay` }); }
          else { const m = / Not planned on your other days in [^:]+: (.+)\. Pick (?:it|them) for this day if you'd rather spend it in [^.]+\.$/.exec(out); if (!m) continue; seen.outs++; seen.outTold++;
            if (m[1] !== want) fails.push({ key: `4 ${t.name} day ${i + 1} told`, text: `4 ${tag}: names ${m[1]} as planned on no day of the stay, while the plans leave out ${want || 'no must-see sight'}` }); } } }
      // 5 LAST: the stay's last full day (the last of its days with at least 0.6 of the stay's longest own time, not a day
      // out), when the app plans it on its own (no picks, not locked or cleared).
      { const isOut = i => (plans[i].explain || []).some(x => /^A day trip to /.test(x));
        const full = idx.filter(i => { const w = wins.get(i); return w[1] - w[0] >= 0.6 * longest && !isOut(i); }), L = full[full.length - 1];
        const dL = L != null ? b.days[L] : null;
        if (dL && !dL.own && !dL.locked && !dL.cleared && !(dL.selected || []).length) { seen.last++;
          const p = plans[L], w = wins.get(L), d = E.withDaylight ? E.withDaylight(dL, city) : dL, tag = `${t.name} day ${L + 1} ${dL.city} (${dL.type})`;
          const lunch = q => (q.items || []).find(x => x.t === 'meal' && x.meal === 'Lunch'), freeOf = q => fin(q.endBy) && fin(q.end) ? q.endBy - q.end : 0;
          const quarter = Math.max(0, (w[1] - w[0] - (lunch(p) ? 60 : 0)) / 4);
          // 5a STRAND (on a stay with no day of the traveler's own: a sight in the part of town of a day they made their
          // own stays theirs to place there, and the app only suggests it on its other days, R-21)
          const mine = idx.some(i => b.days[i].own || b.days[i].locked || b.days[i].cleared);
          const sug = new Set(mine ? [] : (p.suggest || []).map(x => String(x.id)));
          const left = (city.sites || []).filter(s => (s.mustSee || E.has(s, 'must-see')) && !s.far && fin(s.lat) && E.allowed(s, b.prefs || {}, null, null) && !seenIds.has(String(s.id)) && !picked.has(String(s.id)) && sug.has(String(s.id)) && canSee(E, d, s, w));
          if (left.length) seen.lastLeft++;
          for (const s of left) if (freeOf(p) - ((s.minutes || 30) + 60) >= quarter)
            fails.push({ key: `5a ${t.name} day ${L + 1} ${s.name}`, text: `5a ${tag}: the stay's last full day ends with ${Math.round(freeOf(p))} min free after its last stop and suggests ${s.name}, a must-see it could see that day and has room for (its ${s.minutes || 30} min and an hour for the ride there and back, with a quarter of its time, ${Math.round(quarter)} min, still free), while the stay plans it on no day` });
          // 5b SQUEEZE
          const q = other && other.get(t.name) && other.get(t.name)[L];
          const ids = x => (x.items || []).filter(y => y.t === 'stop').map(y => String(y.id)).sort().join('|');
          if (q && q.items && ids(q) !== ids(p)) { seen.lastMoved++;
            const cut = x => (x.items || []).filter(y => y.t === 'stop').reduce((a, y) => { const s = byId.get(String(y.id)); return a + Math.max(0, fin(y.trimmedFrom) ? y.trimmedFrom - (y.min || 0) : 0, s && fin(s.minutes) && !y.walkOf && !y.townCut ? s.minutes - (y.min || 0) : 0); }, 0);
            const lp = lunch(p), lq = lunch(q), late = l => l && fin(l.at) ? Math.max(0, l.at - 14 * 60) : 0, why = [];
            if (cut(p) > cut(q)) why.push(`its visits are ${cut(p) - cut(q)} min shorter in all`);
            if (lq && !lp) why.push('it has no lunch'); else if (lp && lq) {
              if (lp.packed && !lq.packed) why.push('its lunch is one to bring');
              if (!lp.packed && !lq.packed && (lp.min || 0) < (lq.min || 0)) why.push(`its lunch is ${lq.min - lp.min} min shorter`);
              if (late(lp) > late(lq)) why.push(`its lunch starts at ${E.clock(lp.at)}`); }
            if ((p.dropped || []).length > (q.dropped || []).length) why.push(`it gives up ${(p.dropped || []).length - (q.dropped || []).length} more stop(s)`);
            const room = Math.min(freeOf(q), quarter);
            if (freeOf(p) < room) why.push(`it ends with ${Math.round(freeOf(p))} min free after its last stop, where the day with nothing reached for keeps ${Math.round(freeOf(q))} (a quarter of its time is ${Math.round(quarter)})`);
            if (why.length) fails.push({ key: `5b ${t.name} day ${L + 1}`, text: `5b ${tag}: the stay's last full day plans ${(p.items || []).filter(y => y.t === 'stop' && !(q.items || []).some(z => z.t === 'stop' && String(z.id) === String(y.id))).map(y => y.name).join(', ') || 'other stops'} beyond its part of town, and with them ${why.join('; ')}, against the day with nothing reached for` }); } } }
      // (each day's facts as the planner reads them: a place out in nature with no hours of its own is seen in daylight, R-58)
      for (const i of idx) { const d = E.withDaylight ? E.withDaylight(b.days[i], city) : b.days[i], p = plans[i], w = wins.get(i); if (d.own || d.locked || d.cleared) continue;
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
          if (far && near.length) fails.push({ key: `2 ${t.name} day ${i + 1} ${far.name}`, text: `2 ${tag}: goes to ${far.name}, ${E.hav(home, far).toFixed(1)} km from where the stay starts its days, while ${near[0].name} (${E.hav(home, near[0]).toFixed(1)} km), open then, is planned on no day` }); }
        // 3 WAY
        if (stops.length >= 2 && w[1] - w[0] < 0.6 * longest && !stops.some(x => picked.has(String(x.id)))) { seen.way++;
          const end = p.items.findIndex(x => x.t === 'end'), at = p.items.slice(0, end < 0 ? p.items.length : end + 1).filter(x => x.t !== 'ride' && fin(x.lat) && fin(x.lng));
          const main = stops.slice().sort((a, b2) => worth(byId.get(String(b2.id))) - worth(byId.get(String(a.id))))[0];
          for (const x of stops) { if (x === main) continue; const k2 = at.indexOf(x); if (k2 <= 0 || k2 >= at.length - 1) continue;
            const adds = E.hav(at[k2 - 1], x) + E.hav(x, at[k2 + 1]) - E.hav(at[k2 - 1], at[k2 + 1]), walked = adds * 1.3 / 4.5 * 60;
            if (walked > (x.min || 30) + 0.5) fails.push({ key: `3 ${t.name} day ${i + 1} ${x.name}`, text: `3 ${tag}: ${x.name} (${x.min} min) adds ${adds.toFixed(2)} km to the day's way (about ${Math.round(walked)} min walked) between ${at[k2 - 1].name} and ${at[k2 + 1].name}` }); } } } } }
  return { fails, seen };
}
(async () => {
  const saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => { const j = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); return { name: f.replace(/\.json$/, ''), bucket: j.bucket || j }; });
  const odd = oddTrips(); if (odd === null) { log('NOT TESTED: the odd trips could not be made'); process.exit(1); }
  const trips = saved.concat(odd.map((t, k) => ({ name: t.name || 'odd' + k, bucket: t.bucket })), [{ name: 'live-example', bucket: Object.assign(JSON.parse(zlib.gunzipSync(fs.readFileSync(LIVE)).toString('utf8')), { keptFacts: true }) }]); let bad = 0;
  const t0 = readTable(engine(null)); log(`0 TABLE  made-up stays: ${t0.length ? 'FAIL' : 'ok  '} ${t0.length ? t0.join('; ') : 'the two sights at the door go to one short day; each sight goes to a day that can see it'}`); bad += t0.length;
  // (5b: every trip planned once more by the engine with the last full day's reach off)
  const noReach = (() => { const src = fs.readFileSync(path.join(ROOT, 'src', 'engine', '95-plan.js'), 'utf8'); if (src.split(NO_REACH).length !== 2) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stay-src-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'engine', '95-plan.js'), src.replace(NO_REACH, () => 'const wide = false,'));
    const E0 = engine(dir), m = new Map(); for (const t of trips) { try { m.set(t.name, E0.planTrip(E0.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places))); } catch (e) { /* the real plan says so */ } }
    fs.rmSync(dir, { recursive: true, force: true }); return m; })();
  if (!noReach) { log("NOT TESTED 5b: the last full day's rule is not in 95-plan.js once (update this check)"); bad++; }
  const r = read(engine(null), trips, noReach);
  log(`stays of ${r.seen.trips} trips (${saved.length} saved, ${odd.length} odd): ${r.seen.stays} stays, ${r.seen.days} days the app plans, ${r.seen.empty} with time and nothing planned, ${r.seen.short} short days (${r.seen.near} with a sight open then near the door, ${r.seen.way} with two stops or more read for their way), ${r.seen.outs} days out (${r.seen.outTold} naming main sights planned on no day), ${r.seen.last} last full days the app plans (${r.seen.lastLeft} suggesting a must-see planned on no day, ${r.seen.lastMoved} planned otherwise than with nothing reached for)`);
  const neu = r.fails.filter(f => !KNOWN.has(f.key)), gone = [...KNOWN].filter(k => !r.fails.some(f => f.key === k));
  log(`     ${r.fails.length - neu.length} odd-trip days fail as listed in this check (${KNOWN.size} listed)`);
  if (gone.length) { bad += gone.length; log(`FAIL ${gone.length} listed day(s) no longer fail: take them off the list in this check`); gone.forEach(k => log('       ' + k)); }
  if (neu.length) { bad += neu.length; log(`FAIL ${neu.length}:`); neu.slice(0, 15).forEach(f => log('       ' + f.text + '   [' + f.key + ']')); }
  else if (!r.seen.stays || !r.seen.empty || !r.seen.short || !r.seen.near || !r.seen.way || !r.seen.outs || !r.seen.outTold || r.seen.outTold === r.seen.outs || !r.seen.last || !r.seen.lastLeft || !r.seen.lastMoved) { bad++; log('NOT TESTED: no stay day of each kind to read'); }
  else if (!gone.length) log('ok   no day of a stay sits empty beside a sight it could see that another day takes, no short day goes to the far side of town past sights open at its door, every stop of a short day is worth its walk, and no day out says the main sights fit on the other days unless they do, nor names any but the ones planned on no day, and the last full day of a stay plans the must-sees it has room for and no day reaches beyond its part of town at its lunch, its visits or its free time');
  for (const [name, file, swaps] of PLANTS) {
    const src = fs.readFileSync(path.join(ROOT, 'src', 'engine', file), 'utf8');
    if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in ${file} once (update this check)`); continue; }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stay-src-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'engine', file), swaps.reduce((h, [a, b2]) => h.replace(a, () => b2), src));
    const E2 = engine(dir), m = readTable(E2).map(text => ({ text })).concat(read(E2, trips, noReach).fails.filter(f => !KNOWN.has(f.key))); fs.rmSync(dir, { recursive: true, force: true });
    if (m.length) log(`planted caught: ${name}: ${m.length} new failure(s) (${m[0].text.slice(0, 160)}...)`);
    else { bad++; log(`planted MISSED: ${name}: the check found nothing`); } }
  log(`stay-split-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
