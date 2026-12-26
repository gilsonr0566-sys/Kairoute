// R-56 (E114, Dec 17 2026): each day of a stay gets sights it can see in its own time, and a short day gets the part of
// town at its door. The example trip's Madrid arrival evening (4:34 to 9:34 pm, its hotel by Puerta del Sol) planned
// nothing: the stay's days were shared out by geometry alone, the evening was given the far side of town (sights with
// no known hours, held to 9 to 5) while the palace and the great museums, open till 7 and 8 pm, went to the other days.
// Every saved test trip and the odd trips are planned, and each day of a stay (two days or more in one place) that the
// app plans on its own is read against the plans of the stay's other days. A day's own time runs from when the fixed steps
// it starts with are done (bags dropped) to the latest the fixed steps it ends with can start (bags collected), however early
// the plan has them; a sight seen inside a stop (a walk passing it) is planned; the traveler's picks are those of every day
// of the stay, one that plans nothing yet too; and on a day with a time to be back, a sight across water, reached by boat
// or still waiting for the map's answer is not the app's to add (E112) and is not read:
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
//      5a STRAND  never ends with free time after its last stop of an eighth of its own time (less lunch) and more, beside a
//            must-see it suggests, could see that day and has room for (its visit and the way there and back, walked from
//            the day's nearest stop at an easy pace, or an hour for a ride when that is longer), while that sight is planned
//            on no day of the stay nor picked for one (read on every stay: a sight a day the traveler made their own leaves
//            out is the app's to plan on its own days, R-21: a pick moves only itself). A day holding a pick moved there
//            off another day of the stay is read as before Dec 25 evening, a quarter of its time and an hour for the ride
//            (part 7 reads its picks). (Dec 25 evening, E148: a Vienna leaving day reached the station at 2:15 pm with 2 h
//            45 min free while the Hofburg, minutes from its stops, was planned on no day: read with a quarter of the day
//            and a flat hour for the ride, it passed.)
//      5b SQUEEZE planned against the same trip planned by the engine with the reach beyond a day's part of town off (a
//            copy with the last full day's rule off): where the two differ, the day as planned is no tighter: its visits
//            no shorter in all, no lunch missing, to bring, shorter, or later past 2 pm than there, no more stops given
//            up, and at least the free time after its last stop that day keeps, or an eighth of its own time (less lunch)
//            when that is less (the stay's last look may take a day down to that for a must-see no day plans, Dec 25
//            evening). (On 300 odd trips, 50 must-sees were planned on no day while a day of the stay said they
//            fit: a palace at the edge of town started the last day, and the old centre 4 to 6 km off, its cathedral and
//            great museums with it, was never planned. Reaching for them, a day in port packed its lunch into an ancient
//            city to add a basilica, and a leaving day walked 51 min to a museum and was out until it had to leave.)
//   6 LOOK   (Dec 25, E145, the stay's last look) every day of the stay with at least 0.6 of the stay's longest own
//            time, not a day out, that the app plans on its own (no picks, not locked or cleared) and that gave up no stop:
//      6a STRAND  read as 5a on each of them but the last full day (5a reads that one): never an eighth of its own time
//            (less lunch) and more free after its last stop beside a must-see it suggests, could see that day and has
//            room for (as 5a), while that sight is planned on no day of the stay nor picked for one. On a day with a time to be
//            back, a sight across water, reached by boat or still waiting for the map's answer is not the app's to add
//            (E112) and is not read.
//      6b SQUEEZE planned against the same trip planned by the engine with the stay's last look off (a copy): where a
//            day's stops differ, it is a day the app plans on its own, not a day out, that gave up no stop there (a short
//            day's sights are read by 2 and 3 whatever adds them), it keeps every stop it had there,
//            the stops it adds are must-sees of the place planned on no day of the stay there and picked for none (on a
//            day with a time to be back none across water, by boat or waiting for the map), it is no tighter (read as 5b,
//            the free time kept as there or an eighth of its own time, less lunch, when that is less: about an hour of a full
//            day, Dec 25 evening, as the look keeps for a must-see no day plans), every stop it gave up there is
//            still given up in so many words (or planned), and it says its leave-by, its opening hours not confirmed, its
//            late start and its free time after the last stop once each. (On 300 odd trips, with only the last full day
//            reaching beyond its part of town, 121 must-sees on 71 stays were planned on no day while a day of the stay
//            ended hours early: an arrival afternoon in Prague kept 3 h 42 min free and planned none of the castle, the
//            cathedral and the bridge it suggested. A first look over the stay said a day's old leave-by beside its new one,
//            and added a sight on a leaving day while the map was still being asked whether it needs a boat.)
//   7 PICKS  (Dec 25, E147) a sight the traveler picked for a day of the stay is theirs to place: a day the app plans
//            on its own plans it only when each day it was picked for leaves it out for want of time, that is, none of them
//            could see it in the free time after its last stop (its visit and half an hour more, in its hours that date;
//            on a day with a time to be back, a sight across water, reached by boat or still waiting for the map's answer
//            is not read). (On 300 odd trips, 10 sights picked for one day were planned on another day of the app's while
//            the day they were picked for ended with time for them: a Sydney arrival afternoon had no time for two of the
//            sights picked for it and for a later day; the day between them, the app's own, planned the two, and the
//            later day planned nothing, 11 hours free.)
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
// (the stay's last look: 6b plans every trip once more with it off; the planted copies below change what it takes)
const NO_LOOK = 'if (only < 0) for (const [key, idx] of [...byCity].sort((a, b) => String(a[0]).localeCompare(String(b[0])))) { if (idx.length < 2) continue;';
const LOOK_OK = 'const ok = !!(now && now.kept && now.fit) && now.kept.some(k => String(k.id) === String(s.id)) && was.kept.every(k => now.kept.some(x => String(x.id) === String(k.id)))\n            && !tighter(now.fit, was.fit) && freeLeft(now) >= Math.min(freeLeft(was), lunchBudget(j) / 6);';
const LOOK_ROOM = '&& done[j].spare - (s.minutes || 30) >= lunchBudget(j) / 6';
// [name, file in src/engine, [[the rule's own text, what it becomes]], the rule it is inside ('reach' or 'look': its copy
// with that rule off, made from the engine as it is, is the planted engine with it off too, so 5b or 6b reads it against
// that copy; any other plant changes the plans of both, so 5b and 6b are not read on it: each plant is caught by the
// reading made for it, never by the change it makes beside a rule it is not in). 'reach, no look': the last full day's
// reach off with the stay's last look off as well, caught only by a failure the engine with the look off alone doesn't
// show (the look plans the must-sees the reach would where a day keeps room for them, so with it on, the reach off is
// seen nowhere; with it off, the reach is all that plans them)]
const PLANTS = [
  ['a stay shared out blind to the hours of each day', '55-areas.js', [['const sees = (i, s) => !canSee || canSee(i, s),', 'const sees = (i, s) => true,']]],
  ['a short day sent to the far side of town', '55-areas.js', [['if (home && E.fin(home.lat) && d.free < E.SHORT_DAY * most) {', 'if (false) {']]],
  ['two short days seeded side by side at the door (the split before Dec 18)', '55-areas.js', [['shortSeeds.every(p => E.hav(p, s) >= E.SHORT_APART)', 'true']]],
  ['a short day takes its sights however far their walk (the door rule off)', '95-plan.js', [['const door = !!(ctx.short && from && E.fin(from.lat) && to && E.fin(to.lat));', 'const door = false;']]],
  // (Dec 25, E144: a day out's word on the other days)
  ['a day out says the main sights fit whatever the other days plan', '95-plan.js', [['if (only < 0) dayOutSaid.forEach(', 'if (false) dayOutSaid.forEach(']]],
  ['the sights a day out costs counted on the days before it only', '95-plan.js', [['(byCity.get(o.key) || []).forEach(j => { const q = out[j];', '(byCity.get(o.key) || []).filter(j => j < i).forEach(j => { const q = out[j];']]],
  // (Dec 25, E145: the stay's last full day)
  ['the stay\'s last full day reaches for nothing beyond its part of town (the old centre never planned)', '95-plan.js', [[NO_REACH, 'const wide = false,'], [NO_LOOK, NO_LOOK.replace('if (only < 0) for', 'if (false) for')]], 'reach, no look'],
  ['a must-see reached for joins however tight it makes the day', '95-plan.js', [['worse = f => tighter(f, none.f) || freeOf(f) < room;', 'worse = f => false;']], 'reach'],
  ['a must-see reached for joins whatever free time it leaves', '95-plan.js', [['worse = f => tighter(f, none.f) || freeOf(f) < room;', 'worse = f => tighter(f, none.f);']], 'reach'],
  // (Dec 25, E145: the stay's last look)
  ["the stay's last look off (a must-see on no day while a day of the stay keeps hours free)", '95-plan.js', [[NO_LOOK, NO_LOOK.replace('if (only < 0) for', 'if (false) for')]], 'look'],
  ['a must-see the last look adds joins whatever it costs the day', '95-plan.js', [[LOOK_OK, 'const ok = !!(now && now.kept && now.fit) && now.kept.some(k => String(k.id) === String(s.id));'], [LOOK_ROOM, '']], 'look'],
  ["the last look keeps what a day said of itself before (its leave-by and its hours said twice)", '95-plan.js', [['explain.push(...(again.notes || again.explain));', 'explain.push(...again.explain);']], 'look'],
  ['the last look adds a sight across water or still waiting for the map on a day with a time to be back', '95-plan.js', [['&& ledger.sightFree(s.id, j) && !(done[j].win.hard && wetOrUnknown(s)))', '&& ledger.sightFree(s.id, j))']], 'look'],
  ['the last look takes a day that gave a stop up (the stop no longer said not to fit)', '95-plan.js', [['&& !was.fit.dropped.length); };', '); };']], 'look'],
  // (Dec 25 evening, E148: a must-see no day plans may take a day down to an eighth of its time, and move its lunch where no
  // day after it eats or could have eaten)
  ['the last look keeps a quarter of a day free (a leaving day ends hours early beside a must-see minutes away)', '95-plan.js', [['done[j].spare - (s.minutes || 30) >= lunchBudget(j) / 6', 'done[j].spare - (s.minutes || 30) >= lunchBudget(j) / 3'], ['freeLeft(now) >= Math.min(freeLeft(was), lunchBudget(j) / 6);', 'freeLeft(now) >= Math.min(freeLeft(was), lunchBudget(j) / 3);']]],
  ['the last look gives a must-see only to a day that still eats where it ate', '95-plan.js', [['const keep = ok && (sameEats || movedFree);', 'const keep = ok && sameEats;']]],
  // (Dec 25, E138: a day given picks moved off the day they were picked for)
  ["a day given picks moved off another day plans them alone (the app's own sights dropped)", '95-plan.js', [['if (!d.own && (!picks || !picks.length) && wishes.length && wishes.every(s => s.moved) && !Array.isArray(d.only)) {', 'if (false) {']]],
  // (Dec 25, E147: a sight picked for more than one day)
  ['a day of the app\'s takes a pick while a later day it was picked for, still to be planned, has room for it', '95-plan.js', [['&& !laterWish(id) &&', '&&']]],
  ['a pick shared with a day that can see it moved to a day of the app\'s', '95-plan.js', [['if (kept >= 0) {', 'if (false) {']]],
  ["a later day's room read with the picks earlier days already planned still in it", '95-plan.js', [['roomAt.set(j, hasRoom(j, id => { const on = ledger.sightDay(id); return on != null && on !== j; }))', 'roomAt.set(j, hasRoom(j))']]],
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
// Read on Dec 25: CocoCay's two days of its own (odd078 days 6 and 7) and the Jerusalem morning in port (odd101 day 3) were
// listed beside a sight the traveler picked for another day of the stay, a day this check didn't read for its picks: a
// leaving day that asks whether its flight at 12:20 am is early or late (it plans nothing until told), and a boarding day
// flown in the day the ship sails (no sightseeing). Every day of the stay is now read for its picks (healed in the check).
// Read on Dec 25, since 5a and 6a read every stay (the stay's last look; before, no stay with a day of the traveler's own
// was read): three days the app plans on its own were given a pick of the traveler's, moved off the day it was picked for,
// and planned that pick only, the app's own sights dropped (E138). Heraklion's arrival day (odd026 day 3) had the Venetian
// harbor and Koules fortress, closed on the Tuesday it was picked for; Nassau's day in port (odd077 day 6) had Fort
// Fincastle and Pirates of Nassau, picked for a call from 8 pm to 12:45 am; Jerusalem's leaving day (odd090 day 9) had the
// Israel Museum, picked for an arrival at 12:10 am. Each ended hours early beside the must-sees it suggested (healed Dec 25:
// such a day is built around the moved picks with sights of its own, R-21). And the Madrid arrival morning of odd094 (day
// 5, 5:55 to 10:31 am) planned nothing beside the business district's towers, open then: it was given El Escorial, moved
// off a Wednesday it is closed and too far for the morning (healed Dec 25, E147: the monastery stays with the leaving day
// it was picked for too, which can see it, and the morning plans a museum of its own).
// Read on Dec 25 evening, when 5a and 6a came to read stranding at an eighth of a day's time (E148): a Helsinki day
// (odd104 day 2, 250 min free) suggests the Olympic Stadium, a sight the places file drops (the test data still holds
// it). The stay's last look plans it there, but the day's lunch then moves to another place while a later day of the
// stay still eats: taken over with the stadium, the day would eat there first and the later day might have eaten where
// it gave up, so the look keeps the day as it was (R-21, the places to eat of the days after it).
// Read on Dec 26, when a zoo came to be a place with gates (E155) and the test plans to read each built-in guide's own
// hours (E156). The same Helsinki day (odd104 day 2) now also suggests Helsinki Cathedral, planned on no day: the stay's
// first evening no longer plans Korkeasaari Zoo, read until then as open air on a November evening, and the day's
// lunch is now on the island it visits (Suomenlinna). The stay's last look plans the cathedral and the stadium there
// only with lunch at another place, while the cleared day after it still dines in Helsinki, so it keeps the day as it
// was (E149, open: with that half of the look's rule off, the day plans both and lunches at Garden By Olo). And
// Barcelona's boarding morning (odd109 day 2, a Sunday, the hotel at 10:00 am to the bags at 12:51 pm) goes 2.2 km out
// of its way to the Sant Antoni market (E160, open): the planner reads a stay's short days by their free time against
// its longest day (E.shortDays, under 0.6 of it), and this stay's days in town have 0, 201 and 315 min free, so the
// morning is not short to it and its door rule never reads it. Seen since its guide's "Boqueria closed Sundays" reads
// La Rambla & La Boqueria market, the morning's sight before, closed whole (E137, open).
const KNOWN = new Set([
  '1 odd046-multicity day 6 Hyde Park',
  '1 odd093-cruise day 4 Old Lighthouse',
  '6a odd104-stay day 2 Helsinki Olympic Stadium',
  '6a odd104-stay day 2 Helsinki Cathedral',
  '3 odd109-cruise day 2 Mercat de Sant Antoni',
]);
// (5a, 6a: a day holds a pick of the traveler's moved there off another day of the stay; the way to a must-see and back,
// walked from the day's nearest stop at an easy pace, 4.5 km/h on streets 1.3 times the straight line, or an hour for a
// ride when that is longer)
const movedIn = (q, picked) => (q.items || []).some(y => y.t === 'stop' && picked.has(String(y.id)));
const wayOf = (E, byId, q, s) => { const at = (q.items || []).filter(y => y.t === 'stop').map(y => byId.get(String(y.id))).filter(x => x && Number.isFinite(x.lat));
  if (!at.length || !Number.isFinite(s.lat)) return 60; return Math.min(60, 2 * Math.min(...at.map(x => E.hav(x, s))) * 1.3 / 4.5 * 60); };
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { const K = require('./engine.cjs'); return K.E || K; } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
// Odd trips past the first ones read, kept for a reading none of those shows (the list is exact: each must still show it).
// odd242 day 1, an Athens arrival afternoon that gives up the Acropolis Museum (its hours not confirmed, it would arrive
// after 5 pm): planned again for a must-see the stay planned on no day, it would no longer say so (6b, Dec 25).
// odd205 (a Hong Kong boarding day) and odd266 (a Sydney leaving day): a day with a time to be back beside must-sees still
// waiting for the map's answer, which the stay's last look must never add there (6b, Dec 25; its first witness, an
// Istanbul leaving day of the saved trips, no longer takes a sight once the look keeps a day's places to eat).
// odd156 (a Southampton stay: SeaCity Museum, picked for an evening that can't see it and for a later day that can) and
// odd250 (a Madrid stay: the Reina Sofia and the Royal Palace, picked for a leaving morning that can't see them and for a
// day that can): a pick shared with a day that can see it, moved to a day of the app's instead (7, Dec 25).
const WITNESS = ['odd242-multicity', 'odd205-cruise', 'odd266-multicity', 'odd156-stay', 'odd250-multicity', 'odd258-multicity', 'odd030-multicity', 'odd064-stay'];
function oddTrips() { if (!(N > 0)) return []; const f = path.join(os.tmpdir(), `stay-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(Math.max(N, 300)), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true });
  return t.filter((x, k) => k < N || WITNESS.includes(x.name)); }
const fin = x => typeof x === 'number' && isFinite(x);
// The day's own time for sights, from its plan: after the steps it starts with (check-in, bags dropped), before the steps
// it ends with (bags collected).
function windowOf(p) {
  const headFixed = new Set((p.head || []).filter(h => h && h.fixed).map(h => h.name)), tailFixed = new Set((p.tail || []).filter(h => h && h.fixed).map(h => h.name));
  let from = p.start, to = p.endBy;
  for (const x of p.items || []) { if (x.t !== 'fixed' || !fin(x.at)) continue;
    if (headFixed.has(x.name)) { const m = ((p.head || []).find(h => h.name === x.name) || {}).minutes || 0; from = Math.max(from, x.at + m); }
    // (a step at the end, bags to collect, is planned right after the last stop: the day's own time runs to the latest it
    // could be, the way from it to the day's end kept, Dec 25: a leaving day that collects its bags at 12:51 pm, after its
    // last stop, and says to collect them by 7:33 pm, was read as a day of under 4 hours)
    else if (tailFixed.has(x.name)) to = Math.min(to, x.at + (fin(p.endBy) && fin(p.end) ? Math.max(0, p.endBy - p.end) : 0)); }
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
function read(E, trips, other, noLook) {
  const fails = [], seen = { trips: 0, stays: 0, days: 0, empty: 0, short: 0, near: 0, way: 0, outs: 0, outTold: 0, last: 0, lastLeft: 0, lastMoved: 0, look: 0, lookLeft: 0, lookMoved: 0, picks: 0 };
  for (const t of trips) {
    // (a trip that does not plan is a failure, never a trip left out: Dec 25, a first version of the day-out words threw on a
    // day out with no sight to plan, and this reading skipped the trip)
    let b, plans; try { b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); plans = E.planTrip(b); } catch (e) { fails.push({ key: `P ${t.name}`, text: `P ${t.name}: does not plan (${String(e && e.message).slice(0, 120)})` }); continue; }
    seen.trips++;
    const byCity = new Map(); b.days.forEach((d, i) => { if (d && d.city && plans[i] && plans[i].items && !plans[i].straight) { if (!byCity.has(d.city)) byCity.set(d.city, []); byCity.get(d.city).push(i); } });
    for (const [key, idx] of byCity) { if (idx.length < 2) continue; seen.stays++;
      const city = (b.cities || {})[key] || {}, byId = new Map(E.rank((city.sites || []).map(s => Object.assign({}, s)), b.prefs || {}, b.style).map(s => [String(s.id), s]));
      const worth = s => (s && s.worth) || 0;
      const stopsOf = i => plans[i].items.filter(x => x.t === 'stop');
      // (a sight the traveler picked for a day of the stay is theirs to place: the app adds it to no other day. Every day of
      // the stay is read for them, one that plans nothing yet too: Dec 25, a leaving day that asks whether its flight at
      // 12:20 am is early or late plans nothing until told, and the sight picked for it was read as picked for no day)
      const picked = new Set(b.days.filter(d => d && d.city === key).flatMap(d => (d.selected || []).map(String)));
      const wins = new Map(idx.map(i => [i, windowOf(plans[i])])), longest = Math.max(...idx.map(i => wins.get(i)[1] - wins.get(i)[0]));
      const homeDay = idx.find(i => b.days[i].type !== 'arrival'), st = homeDay != null ? (plans[homeDay].items || []).find(x => x.t === 'start') : null;
      const home = st && fin(st.lat) ? st : null;
      // (what the stay plans: its stops, the sights seen inside them and those folded into them)
      const seenIds = new Set(); idx.forEach(i => { stopsOf(i).forEach(x => { if (x.id != null) seenIds.add(String(x.id)); (x.includesIds || []).forEach(y => seenIds.add(String(y))); });
        (plans[i].folded || []).forEach(y => seenIds.add(String(y && y.id != null ? y.id : y))); });
      // (a day with a time to be back, and a sight across water, reached by boat or still waiting for the map's answer: on such a
      // day the app adds none of them on its own, E112)
      const hard = i => plans[i].leaveAt != null || ['departure', 'embark', 'port'].includes(b.days[i].type);
      const wet = s => !!(s && (s.acrossWater || s.waterPending || E.byBoat(s.travelNote || '') || E.waterOnly(s)));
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
          // 5a STRAND (on every stay: a sight a day the traveler made their own leaves out is the app's to plan on its own
          // days once that day is planned, R-21: a pick moves only itself; Dec 25, the stay's last look)
          const sug = new Set((p.suggest || []).map(x => String(x.id)));
          const left = (city.sites || []).filter(s => (s.mustSee || E.has(s, 'must-see')) && !s.far && fin(s.lat) && E.allowed(s, b.prefs || {}, null, null) && !seenIds.has(String(s.id)) && !picked.has(String(s.id)) && sug.has(String(s.id)) && !(hard(L) && wet(s)) && canSee(E, d, s, w));
          if (left.length) seen.lastLeft++;
          // (Dec 25 evening, E148: an eighth of its time, the walk there and back from its nearest stop; a day holding a pick
          // moved there off another day as before, an hour and a quarter: part 7 reads its picks)
          const mv5 = movedIn(p, picked), lim5 = mv5 ? quarter : quarter / 2;
          for (const s of left) { const way = mv5 ? 60 : wayOf(E, byId, p, s); if (freeOf(p) - ((s.minutes || 30) + way) >= lim5)
            fails.push({ key: `5a ${t.name} day ${L + 1} ${s.name}`, text: `5a ${tag}: the stay's last full day ends with ${Math.round(freeOf(p))} min free after its last stop and suggests ${s.name}, a must-see it could see that day and has room for (its ${s.minutes || 30} min and ${Math.round(way)} min there and back, with ${mv5 ? 'a quarter' : 'an eighth'} of its time, ${Math.round(lim5)} min, still free), while the stay plans it on no day` }); }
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
            // (the stay's last look may then take the day down to an eighth of its time for a must-see no day plans, Dec 25
            // evening, E148)
            const room = Math.min(freeOf(q), quarter / 2);
            if (freeOf(p) < room) why.push(`it ends with ${Math.round(freeOf(p))} min free after its last stop, where the day with nothing reached for keeps ${Math.round(freeOf(q))} (an eighth of its time is ${Math.round(quarter / 2)})`);
            if (why.length) fails.push({ key: `5b ${t.name} day ${L + 1}`, text: `5b ${tag}: the stay's last full day plans ${(p.items || []).filter(y => y.t === 'stop' && !(q.items || []).some(z => z.t === 'stop' && String(z.id) === String(y.id))).map(y => y.name).join(', ') || 'other stops'} beyond its part of town, and with them ${why.join('; ')}, against the day with nothing reached for` }); } } }
      // 6 LOOK (the stay's last look): every full day of the stay the app plans on its own that gave up no stop, read as 5a
      // (the last full day is 5a's); and every day whose stops the look changed, read against the copy with it off.
      { const isOut = i => (plans[i].explain || []).some(x => /^A day trip to /.test(x));
        const full = idx.filter(i => { const w = wins.get(i); return w[1] - w[0] >= 0.6 * longest && !isOut(i); }), L = full[full.length - 1];
        const appOwn = i => { const d = b.days[i]; return !d.own && !d.locked && !d.cleared && !(d.selected || []).length && d.fillTime !== false && !Array.isArray(d.only); };
        // (a day with a time to be back: a leaving or boarding day, or a day in port; a sight across water, by boat, or still
        // waiting for the map's answer is never the app's to add there, E112)
        const lunch = q => (q.items || []).find(x => x.t === 'meal' && x.meal === 'Lunch'), freeOf = q => fin(q.endBy) && fin(q.end) ? q.endBy - q.end : 0;
        const quarterOf = (i, q) => { const w = wins.get(i); return Math.max(0, (w[1] - w[0] - (lunch(q) ? 60 : 0)) / 4); };
        const mustSee = s => !!(s && (s.mustSee || E.has(s, 'must-see')));
        // 6a STRAND
        for (const i of full) { if (i === L || !appOwn(i) || (plans[i].dropped || []).length) continue; seen.look++;
          const p = plans[i], w = wins.get(i), d = E.withDaylight ? E.withDaylight(b.days[i], city) : b.days[i], quarter = quarterOf(i, p), tag = `${t.name} day ${i + 1} ${b.days[i].city} (${b.days[i].type})`;
          const sug = new Set((p.suggest || []).map(x => String(x.id)));
          const left = (city.sites || []).filter(s => mustSee(s) && !s.far && fin(s.lat) && E.allowed(s, b.prefs || {}, null, null) && !seenIds.has(String(s.id)) && !picked.has(String(s.id)) && sug.has(String(s.id)) && !(hard(i) && wet(s)) && canSee(E, d, s, w));
          if (left.length) seen.lookLeft++;
          const mv6 = movedIn(p, picked), lim6 = mv6 ? quarter : quarter / 2;
          for (const s of left) { const way = mv6 ? 60 : wayOf(E, byId, p, s); if (freeOf(p) - ((s.minutes || 30) + way) >= lim6)
            fails.push({ key: `6a ${t.name} day ${i + 1} ${s.name}`, text: `6a ${tag}: a full day the app plans on its own ends with ${Math.round(freeOf(p))} min free after its last stop and suggests ${s.name}, a must-see it could see that day and has room for (its ${s.minutes || 30} min and ${Math.round(way)} min there and back, with ${mv6 ? 'a quarter' : 'an eighth'} of its own time, ${Math.round(lim6)} min, still free), while that sight is planned on no day of the stay` }); } }
        // 6b SQUEEZE
        const Q = noLook && noLook.get(t.name);
        if (Q) for (const i of idx) { const p = plans[i], q = Q[i]; if (!q || !q.items) continue;
          const ids = x => (x.items || []).filter(y => y.t === 'stop').map(y => String(y.id)).sort().join('|'); if (ids(q) === ids(p)) continue; seen.lookMoved++;
          const tag = `${t.name} day ${i + 1} ${b.days[i].city} (${b.days[i].type})`, why = [];
          const seenOf = plan => { const ids2 = new Set(); (plan.items || []).forEach(y => { if (y.t === 'stop' && y.id != null) { ids2.add(String(y.id)); (y.includesIds || []).forEach(z => ids2.add(String(z))); } });
            (plan.folded || []).forEach(z => ids2.add(String(z && z.id != null ? z.id : z))); return ids2; };
          const there = new Set(); idx.forEach(j => { if (Q[j] && Q[j].items) seenOf(Q[j]).forEach(x => there.add(x)); });
          const here = seenOf(p), added = p.items.filter(y => y.t === 'stop' && !(q.items || []).some(z => z.t === 'stop' && String(z.id) === String(y.id)));
          // (a day the app plans on its own, not a day out, that gave up no stop; a short day's sights are read by 2 and 3)
          if (!appOwn(i)) why.push("it is the traveler's day (picked, locked or cleared) or a group's");
          if (isOut(i)) why.push('it is a day out');
          if ((q.dropped || []).length) why.push('it gave up a stop there');
          const lost = (q.items || []).filter(y => y.t === 'stop' && !here.has(String(y.id))); if (lost.length) why.push(`it no longer plans ${lost.map(y => y.name).join(', ')}`);
          for (const y of added) { const s = (city.sites || []).find(z => String(z.id) === String(y.id));
            if (!mustSee(s)) why.push(`${y.name} is not a must-see of the place`);
            else if (there.has(String(y.id)) || picked.has(String(y.id))) why.push(`${y.name} was planned on a day of the stay there, or picked for one`);
            if (hard(i) && wet(s)) why.push(`${y.name} is across water, reached by boat or still waiting for the map's answer, on a day with a time to be back`); }
          // (no tighter, read as 5b)
          const cut = x => (x.items || []).filter(y => y.t === 'stop').reduce((a, y) => { const s = byId.get(String(y.id)); return a + Math.max(0, fin(y.trimmedFrom) ? y.trimmedFrom - (y.min || 0) : 0, s && fin(s.minutes) && !y.walkOf && !y.townCut ? s.minutes - (y.min || 0) : 0); }, 0);
          const lp = lunch(p), lq = lunch(q), late = l => l && fin(l.at) ? Math.max(0, l.at - 14 * 60) : 0;
          if (cut(p) > cut(q)) why.push(`its visits are ${cut(p) - cut(q)} min shorter in all`);
          if (lq && !lp) why.push('it has no lunch'); else if (lp && lq) {
            if (lp.packed && !lq.packed) why.push('its lunch is one to bring');
            if (!lp.packed && !lq.packed && (lp.min || 0) < (lq.min || 0)) why.push(`its lunch is ${lq.min - lp.min} min shorter`);
            if (late(lp) > late(lq)) why.push(`its lunch starts at ${E.clock(lp.at)}`); }
          if ((p.dropped || []).length > (q.dropped || []).length) why.push(`it gives up ${(p.dropped || []).length - (q.dropped || []).length} more stop(s)`);
          // (the look keeps an eighth of a day's own time free, less lunch: about an hour of a full day, Dec 25 evening)
          const eighth = quarterOf(i, q) / 2, room = Math.min(freeOf(q), eighth);
          if (freeOf(p) < room) why.push(`it ends with ${Math.round(freeOf(p))} min free after its last stop, where the day without the look keeps ${Math.round(freeOf(q))} (an eighth of its own time is ${Math.round(eighth)})`);
          // (a stop given up there is still given up in so many words: in the stops that didn't fit, or planned)
          const gone = (q.dropped || []).map(String).filter(id => !here.has(id) && !(p.dropped || []).map(String).includes(id));
          if (gone.length) why.push(`${gone.length} stop(s) it gave up there no longer said not to fit`);
          // (what the day says of itself, once)
          for (const [re, what] of [[/^Leave .+ by \d{1,2}:\d{2} [ap]m/, 'its leave-by'], [/^Opening hours not confirmed for /, 'its opening hours not confirmed'], [/, so the day starts at /, 'its late start'], [/^Free time: about .+ left after the last stop/, 'its free time after the last stop']]) {
            const n = (p.explain || []).filter(x => re.test(x)).length; if (n > 1) why.push(`it says ${what} ${n} times`); }
          if (why.length) fails.push({ key: `6b ${t.name} day ${i + 1}`, text: `6b ${tag}: the stay's last look plans ${added.map(y => y.name).join(', ') || 'other stops'} here, and ${why.join('; ')}` }); } }
      // 7 PICKS: a sight a day the app plans on its own plans, picked by the traveler for another day of the stay: that day
      // plans it, or could not see it in the free time after its last stop (on a day with a time to be back, a sight across
      // water, by boat or still waiting for the map is not read, E112)
      { const appOwn = i => { const d = b.days[i]; return !d.own && !d.locked && !d.cleared && !(d.selected || []).length && d.fillTime !== false && !Array.isArray(d.only); };
        const has = (i, id) => stopsOf(i).some(x => String(x.id) === id || (x.includesIds || []).map(String).includes(id)) || (plans[i].folded || []).some(y => String(y && y.id != null ? y.id : y) === id);
        for (const a of idx) { if (!appOwn(a)) continue;
          for (const x of stopsOf(a)) { const id = String(x.id), s = byId.get(id) || (city.farther || []).find(z => String(z.id) === id); if (!s) continue;
            for (const k of idx) { const dk = b.days[k]; if (k === a || !(dk.selected || []).map(String).includes(id)) continue; seen.picks++;
              if (has(k, id) || (hard(k) && wet(s))) continue;
              const w = wins.get(k), st = stopsOf(k), lastEnd = st.length ? st[st.length - 1].at + (st[st.length - 1].min || 0) : w[0], span = [Math.max(w[0], lastEnd), w[1]];
              if (canSee(E, E.withDaylight ? E.withDaylight(dk, city) : dk, s, span))
                fails.push({ key: `7 ${t.name} day ${a + 1} ${s.name}`, text: `7 ${t.name} day ${a + 1} ${b.days[a].city} (${b.days[a].type}): the app plans ${s.name} here, which the traveler picked for day ${k + 1} (${dk.type}), and that day leaves it out though it ends with ${Math.round(span[1] - span[0])} min free after its last stop and could see it then` }); } } } }
      // (each day's facts as the planner reads them: a place out in nature with no hours of its own is seen in daylight, R-58)
      for (const i of idx) { const d = E.withDaylight ? E.withDaylight(b.days[i], city) : b.days[i], p = plans[i], w = wins.get(i); if (d.own || d.locked || d.cleared) continue;
        if ((p.explain || []).some(x => /^A day trip to /.test(x))) continue;
        seen.days++; const stops = stopsOf(i), tag = `${t.name} day ${i + 1} ${d.city} (${d.type})`;
        // 1 SEE
        if (!stops.length && w[1] - w[0] >= 120) { seen.empty++;
          // (worth at least as much as a sight the stay does plan)
          const least = Math.min(...idx.flatMap(j => stopsOf(j).map(x => worth(byId.get(String(x.id))))).filter(fin));
          const left = [...byId.values()].filter(s => !s.far && fin(s.lat) && !seenIds.has(String(s.id)) && !picked.has(String(s.id)) && fin(least) && worth(s) >= least && !(hard(i) && wet(s)) && canSee(E, d, s, w)).sort((a, b2) => worth(b2) - worth(a))[0];
          if (left) fails.push({ key: `1 ${t.name} day ${i + 1} ${left.name}`, text: `1 ${tag}: plans nothing from ${E.clock(w[0])} to ${E.clock(w[1])} while ${left.name}, open then, is planned on no day of the stay (and the stay plans sights worth less)` }); }
        // 2 DOOR
        if (home && stops.length && w[1] - w[0] < 0.6 * longest) { seen.short++;
          const far = stops.map(x => byId.get(String(x.id))).filter(s => s && fin(s.lat) && E.hav(home, s) > 3).sort((a, b2) => E.hav(home, b2) - E.hav(home, a))[0];
          const near = [...byId.values()].filter(s => !s.far && fin(s.lat) && !seenIds.has(String(s.id)) && !picked.has(String(s.id)) && E.hav(home, s) <= 1.5 && !(hard(i) && wet(s)) && canSee(E, d, s, w) && (!far || worth(s) >= worth(far))).sort((a, b2) => worth(b2) - worth(a));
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
  const lost = WITNESS.filter(w => !odd.some(t => t.name === w)); if (lost.length) { log(`NOT TESTED: the odd trips no longer hold ${lost.join(', ')} (update this check)`); process.exit(1); }
  const trips = saved.concat(odd.map((t, k) => ({ name: t.name || 'odd' + k, bucket: t.bucket })), [{ name: 'live-example', bucket: Object.assign(JSON.parse(zlib.gunzipSync(fs.readFileSync(LIVE)).toString('utf8')), { keptFacts: true }) }]); let bad = 0;
  const t0 = readTable(engine(null)); log(`0 TABLE  made-up stays: ${t0.length ? 'FAIL' : 'ok  '} ${t0.length ? t0.join('; ') : 'the two sights at the door go to one short day; each sight goes to a day that can see it'}`); bad += t0.length;
  // (5b: every trip planned once more by the engine with the last full day's reach off)
  const noReach = (() => { const src = fs.readFileSync(path.join(ROOT, 'src', 'engine', '95-plan.js'), 'utf8'); if (src.split(NO_REACH).length !== 2) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stay-src-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'engine', '95-plan.js'), src.replace(NO_REACH, () => 'const wide = false,'));
    const E0 = engine(dir), m = new Map(); for (const t of trips) { try { m.set(t.name, E0.planTrip(E0.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places))); } catch (e) { /* the real plan says so */ } }
    fs.rmSync(dir, { recursive: true, force: true }); return m; })();
  if (!noReach) { log("NOT TESTED 5b: the last full day's rule is not in 95-plan.js once (update this check)"); bad++; }
  // (6b: every trip planned once more by the engine with the stay's last look off)
  const noLook = (() => { const src = fs.readFileSync(path.join(ROOT, 'src', 'engine', '95-plan.js'), 'utf8'); if (src.split(NO_LOOK).length !== 2) return null;
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stay-src-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'engine', '95-plan.js'), src.replace(NO_LOOK, () => NO_LOOK.replace('if (only < 0) for', 'if (false) for')));
    const E0 = engine(dir), m = new Map(); for (const t of trips) { try { m.set(t.name, E0.planTrip(E0.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places))); } catch (e) { /* the real plan says so */ } }
    fs.rmSync(dir, { recursive: true, force: true }); m.engine = E0; return m; })();
  if (!noLook) { log("NOT TESTED 6b: the stay's last look is not in 95-plan.js once (update this check)"); bad++; }
  const r = read(engine(null), trips, noReach, noLook);
  log(`stays of ${r.seen.trips} trips (${saved.length} saved, ${odd.length} odd): ${r.seen.stays} stays, ${r.seen.days} days the app plans, ${r.seen.empty} with time and nothing planned, ${r.seen.short} short days (${r.seen.near} with a sight open then near the door, ${r.seen.way} with two stops or more read for their way), ${r.seen.outs} days out (${r.seen.outTold} naming main sights planned on no day), ${r.seen.last} last full days the app plans (${r.seen.lastLeft} suggesting a must-see planned on no day, ${r.seen.lastMoved} planned otherwise than with nothing reached for), ${r.seen.look} other full days the app plans on its own (${r.seen.lookLeft} suggesting a must-see planned on no day), ${r.seen.lookMoved} days planned otherwise than with the stay's last look off, ${r.seen.picks} sights the app plans on its own days read against the other days they were picked for`);
  const neu = r.fails.filter(f => !KNOWN.has(f.key)), gone = [...KNOWN].filter(k => !r.fails.some(f => f.key === k));
  const realKeys = new Set(r.fails.map(f => f.key));
  // (what the engine with the stay's last look off fails on its own: the reach's plant is read past it)
  const lookOffKeys = noLook ? new Set(read(noLook.engine, trips, null, null).fails.map(f => f.key)) : null;
  log(`     ${r.fails.length - neu.length} odd-trip days fail as listed in this check (${KNOWN.size} listed)`);
  if (gone.length) { bad += gone.length; log(`FAIL ${gone.length} listed day(s) no longer fail: take them off the list in this check`); gone.forEach(k => log('       ' + k)); }
  if (neu.length) { bad += neu.length; log(`FAIL ${neu.length}:`); neu.slice(0, 15).forEach(f => log('       ' + f.text + '   [' + f.key + ']')); }
  else if (!r.seen.stays || !r.seen.empty || !r.seen.short || !r.seen.near || !r.seen.way || !r.seen.outs || !r.seen.outTold || r.seen.outTold === r.seen.outs || !r.seen.last || !r.seen.lastLeft || !r.seen.lastMoved || !r.seen.look || !r.seen.lookLeft || !r.seen.lookMoved || !r.seen.picks) { bad++; log('NOT TESTED: no stay day of each kind to read'); }
  else if (!gone.length) log('ok   no day of a stay sits empty beside a sight it could see that another day takes, no short day goes to the far side of town past sights open at its door, every stop of a short day is worth its walk, and no day out says the main sights fit on the other days unless they do, nor names any but the ones planned on no day, and the last full day of a stay plans the must-sees it has room for and no day reaches beyond its part of town at its lunch, its visits or its free time, nor does any full day the app plans keep hours free beside a must-see it suggests that no day plans, and the stay\'s last look adds only must-sees no day plans, to days that hold them as planned, and no day the app plans takes a sight picked for a day that has time to see it');
  for (const [name, file, swaps, inside] of PLANTS) {
    const src = fs.readFileSync(path.join(ROOT, 'src', 'engine', file), 'utf8');
    if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in ${file} once (update this check)`); continue; }
    if (inside === 'reach, no look' && !lookOffKeys) { bad++; log(`NOT TESTED planted (${name}): no engine with the stay's last look off to read it past`); continue; }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stay-src-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'engine', file), swaps.reduce((h, [a, b2]) => h.replace(a, () => b2), src));
    // (a planted copy is caught by a failure the engine as it is doesn't show: while the reading of the engine as it is
    // fails, its own failures are no planted copy's)
    const E2 = engine(dir), m = readTable(E2).map(text => ({ text })).concat(read(E2, trips, inside === 'reach' ? noReach : null, inside === 'look' ? noLook : null).fails.filter(f => !KNOWN.has(f.key) && !realKeys.has(f.key) && !(inside === 'reach, no look' && lookOffKeys.has(f.key)))); fs.rmSync(dir, { recursive: true, force: true });
    if (m.length) log(`planted caught: ${name}: ${m.length} new failure(s) (${m[0].text.slice(0, 160)}...)`);
    else { bad++; log(`planted MISSED: ${name}: the check found nothing`); } }
  log(`stay-split-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
