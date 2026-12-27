// Taking over a day changes nothing (rule R-21; Dec 13 2026, found while reading Choose sights against the Day plan).
// A day the app picked becomes the traveler's own list at their first tick there. The same sights, now theirs, must
// plan the same trip: that day with the same stops, lengths, parts seen inside them and meals, and every other day as
// it was. It did not: the areas of a stay were spread out again around whatever was picked (on 34 of 69 app-picked days
// of the saved trips one tick changed another day; in Istanbul it sent a day across the Bosphorus and left Hagia Sophia
// and Topkapı on no day), the day out of town moved to another day when a long day had picks, a town's walk between its
// sights got less time with fewer of them as stops, and the second try after a stop inside a walk was given up asked
// for every pick again and came back with another day. Choose sights weighs every card against the day planned as the
// traveler's own, alone, with the other days' places to eat held: that day must be the one on screen too.
// Reads finished plans only: every day of every saved test trip, planned as the app's own picks; then each planned day
// in turn with its stops (and the parts seen inside them) as the traveler's list.
//   1 CASE      nine days that showed a cause each (a day out in Rome, a day trip to Portsmouth, a walk in Mykonos
//               with a stop inside it given up, a second try in Prague, a walk in Barcelona with a stop inside it given
//               up: kept Dec 23, when with the last pass of R-62 the planted copy of a second try that asks for every
//               pick again no longer showed on the Mykonos or the Prague day; here it plans the walk 10 min short;
//               a Jerusalem afternoon that gave up its best sight for a lesser one beside it, and a Kyoto arrival
//               morning whose 9 am sights gave way one by one for the hour of the day: kept Dec 24, both shown by the
//               gate on the second hours fix, each changed by another day being taken over; and the short Jerusalem
//               afternoon before that day: kept Dec 24, when with hours written in words read for the days they name
//               (R-14) the planted copy of a late stop given up whatever it is worth no longer showed on the first);
//               and a Helsinki day the stay's last look gives a must-see once every day is planned: kept Dec 25, when
//               that look first planned the day again with the next day's places to eat held, and it lunched elsewhere)
//   2 EVERY DAY every saved trip: 0 differences. 300 odd trips: none but the ones listed below with their cause
//               (the list is exact: a new one fails, and so does one that no longer differs, until it is taken off)
//   3 ALONE     the day planned alone as the quick checks plan it: the same stops, lengths, meals and end
//   4 PLANTED   the same on nine copies of the engine, one rule put back as it was in each. The check must fail on
//               each (else it is blind).
// Usage: node tools/beta2/takeover-check.cjs [--n 300] [--only trip,trip (to look at a few; the planted part still runs)]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 300), ONLY = arg('only', ''), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus'), CASES = path.join(__dirname, 'takeover-cases');
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const log = s => console.log(s);
// Odd trips (seed 1) that still differ, each with its cause. Open under R-21; none is on a saved trip.
//   visit: the fit shortens the app's own picks less far than the traveler's (a visit 5 to 10 min longer or shorter)
//   order: the same stops and lengths walked the other way round, or lunch at another point among them
//   hole:  a sight the app left out of day A, for a wait at its door (R-52) or for time, is planned on day B; with
//          day B the traveler's, day A is picked without it from the start and takes one more stop or another one
const KNOWN = {
  'odd196-stay day 3': 'hole',
  'odd132-stay day 3': 'hole+order', 'odd114-multicity day 6': 'hole', 'odd082-multicity day 7': 'hole',
  'odd174-multicity day 9': 'hole',
};
const listedKnown = x => String(KNOWN[x.key] || '').split('+').includes(x.kind);
// (Dec 24, E136, the test trips plan each checked sight with its hours for the day's own date, as the app reads them:
// odd082 day 6 no longer differs. Day 5, a Madrid evening on Monday Mar 29 2027 from 4:15 pm, no longer holds the Royal
// Palace: by its own website it closes at 6:00 pm that day, 1 h 45 min after the day starts, too little for its 90 min
// visit and the way there and on (the hours the trip kept were another date's), so day 5 is picked the same whichever
// day is the traveler's. odd174 day 9 now differs by a hole
// for time: day 6, a Madrid arrival afternoon on Jan 3 2028, picks the Prado and leaves it out (its hours were checked
// more than a year before that date, so they are not confirmed and it is planned only 9:00 am-5:00 pm: it would arrive
// 2 h 50 min too late), and day 9 plans it; with day 9 the traveler's, day 6 is picked without it from the start and
// takes Plaza de Olavide as one more stop.)
// (Dec 24, the one open-air rule: odd082 day 6 differs by a hole for time, and by where it eats. Day 5, the stay's
// arrival evening, gives up the Royal Palace, which it would reach 50 min after it closes, and day 6 plans it; with day 6
// the traveler's, day 5 is picked without it from the start and takes CaixaForum and Plaza de Olavide, a square now
// never asked for its opening hours, as two more stops (CaixaForum leaves day 7). That day 5 ends at 9:24 pm with no
// dinner, so the place the app's day 5 dines at is free on day 6: day 6 dines there and lunches where the app's day 6
// dines. Read on the rule as widened to streets in their own language (Gran Via ends day 5 both ways); the narrower
// rule had the hole alone.)
// (Dec 24, five sights' official hours: odd082 day 7, a Madrid evening, now differs by a hole for time. CaixaForum, open
// 10:00-20:00 by its own website (it was "hours not confirmed", planned only 9:00 am-5:00 pm), is planned on day 5's
// evening, and the stay's other days take what is left. Day 6 gives up the Reina Sofía, which runs it 45 min past its
// end, and day 7 plans it; with day 7 the traveler's, day 6 is picked without it from the start, and its free hour
// before the Prado opens takes Torres de Colón.)
// (Dec 23, E127: odd044 day 2 no longer differs once the traveler's hotel takes its ground height, which changes how
// that stay's days are planned; why it now matches was not read further.)
// (Dec 24, the gate on the second hours fix: odd032 day 4, a Jerusalem stay, and odd178 day 7, a Kyoto stay, newly
// differed, and odd032 day 3 no longer did. Day 4 taken over sent the stay's Saturday afternoon to a lesser sight: two
// sights didn't fit it, and the fit gave up whichever was reached late, the best one when the other came first in the
// walk. Day 7 taken over gave the arrival morning one more 9 am sight to give up for the hour's wait (four were given up,
// at most four are). Now a late stop gives up the stop worth least whose loss makes the day fit, and a sight gives way
// only for a wait that is its own (R-52): both days plan the same, and both are kept as cases. odd114 day 6 now differs
// by a hole for time: day 4, a Reykjavik afternoon, gives up a sight worth less than the church reached late, and day 6
// plans that sight; with day 6 the traveler's, day 4 is picked without it, and the church, last in its walk and 2 h
// 10 min late, is the only stop whose loss makes the day fit. The "hole" was described as for a wait only: odd132 day
// 3 was already a hole for time, an aquarium left out of its day 1 for running 25 min past the day's end.)
// (Dec 22, R-60, a ride is the same whichever place asks first: odd125 day 2, odd126 day 9 and odd148 day 2 no longer
// differ. All three were the ride memo: it kept a ride by its two spots only, while the ride also reads the height of both ends (and
// their notes), so a hotel with no height on a square's spot and the square got each other's ride, whichever asked
// first. The memo now keeps a ride for everything it reads (tools/beta2/ride-memo-check.cjs).)
// (Dec 22, R-59, a day starts from a sight it can see: odd126 day 9, a Rome day, now differs by its order. Its sights are
// the same, but the app's day tries a few sights alone first, so the ride from the hotel (no height of its own, on a
// square's spot, height 25 m) to the basilica (63 m) is now asked from the hotel before the square asks it. The ride
// memo keeps a ride by the two spots only, while the ride also reads the height of both ends: whichever asks first sets
// it for both, a 28 min walk (no climb known) or a 16 min taxi (the 38 m climb makes the walk too long). Traced: the same
// cause as odd125 day 2 below. The next commit keys the memo on what the ride reads and takes both off this list.)
// (Dec 18, R-56 door rule: a short day's own sights are each worth their walk and fit the day with the ones before them.
// odd126 day 4 no longer differs: its arrival evening is picked the same whichever day is the traveler's. odd125 day 2, a
// Rome morning before the ship that now plans five stops (it planned three), differs by its order: the same loop out of
// the hotel and back, its first four stops the other way round, of equal length but for one minute: the walk from the
// hotel to the first stop of the app's way round is 5 min in the app's plan and 6 in the traveler's (the same two points, the same
// distance), and that minute decides which way round. Why one walk is estimated two ways was traced on Dec 22: R-60, below.)
// (Dec 17, R-56, a stay's areas shared out by the hours of each day: 8 listed days became 6. odd032 day 5, odd084 day 4,
// odd202 day 3, odd286 day 3 and odd146 day 4 no longer differ; odd126 day 4 now differs by a hole, an earlier day of
// the stay taking one more stop when the later day is the traveler's, and odd032 day 3 by its day 2 taking another
// stop of the same length in place of one; odd196 day 3 differs by a hole where it
// differed by the order, and odd132 day 3 by lunch at another place as well as by its hole. A day listed with two
// kinds (hole+order) must still show both. The areas themselves
// are worked out with nothing picked, the same whatever is ticked: the planted copy below proves it on the saved trips.)
// (Dec 15, R-51: odd135-hop day 1 no longer differs. With the day's main sight first the fit shortens the same visits
// whoever picked them.)
// (Dec 15: the eight days that ate at another place when planned alone are gone. Alone, a day was kept from the places
// the days after it eat at, which the trip's plan, made in date order, never does: only the days before it hold theirs.)
// The planted copies: [name, [[file, the rule's own text in the engine, what it becomes], ...], where it must show].
const PLANTS = [
  ['a stay\'s areas spread out around the picks again', [['55-areas.js', 'seeds.set(d.i, { lat: best.lat, lng: best.lng });', 'seeds.set(d.i, d.wishes.length ? { lat: d.wishes[0].lat, lng: d.wishes[0].lng } : { lat: best.lat, lng: best.lng });']], 'saved'],
  ['the day out weighed without the days that have picks', [['95-plan.js', 'E.pickDayTrip(stay.map(x => ({ i: x.i, free: x.free, wishes: [] })),', 'E.pickDayTrip(stay.map(x => ({ i: x.i, free: x.free, wishes: x.picked ? [1] : [] })),']], 'case'],
  // (two rules hold this one: a town with some of its sights still stops is not tried again, and its walk is not the area sum)
  // (Dec 25: shown on the saved trips, Lübeck from Hamburg with nine of its sights as stops: 30 min for the walk between
  // them as the app's picks, 60 as the traveler's own. Its case day, the Portsmouth day trip, no longer plans the walk:
  // with the ride timed on its measured road route, 51 min where the guide's train said 85, the walk gave way for lunch
  // and three lesser sights of the town filled its time, so the planted copy no longer showed there.)
  ['a town\'s walk shortened by the time of its sights', [['95-plan.js', 's.townCut ? Math.min(full, s.townWalk || full) : Math.min(full, Math.max(30,', 'Math.min(full, Math.max(30,'],
    ['95-plan.js', '(s.townCut ? !s.walkOf.some(n => f.kept.some(k => k.name === n)) : s.walkOf.some(n => !f.kept.some(k => k.name === n)))', '(s.walkOf.some(n => !f.kept.some(k => k.name === n)))']], 'saved'],
  ['the second try asks for every pick again', [['95-plan.js', 'const back = from.filter(s => keptIds.has(String(s.id))).map(', 'const back = from.map(']], 'case'],
  ['the quick check lets the day eat where another day does', [['95-plan.js', 'if (only >= 0) days.forEach((d, i) => { if (i !== only) (d.heldEats || [])', 'if (false) days.forEach((d, i) => { if (i !== only) (d.heldEats || [])']], 'saved'],
  // (Dec 24: two rules of the fit that let one day plan another way by what another day had taken)
  ['a late stop given up whatever it is worth', [['70-day.js', ': (why === "late" && keep.length <= 12 && lateFix(', ': (false && keep.length <= 12 && lateFix(']], 'case'],
  ['a sight gives way for a wait that is not its own', [['70-day.js', 'if (v >= best.v) best = { n: run.length, keep: next, cur: c1, v };', 'best = { n: run.length, keep: next, cur: c1, v };']], 'case'],
  // (Dec 25: the stay's last look, R-56, gives a must-see no day planned to a day the app planned on its own once every day is
  // planned. Planned again then, with the places to eat of the days after it held, a Helsinki day given the Olympic Stadium
  // lunched elsewhere than where the next day dines; taken over with it, the day was planned in date order and lunched
  // there. A day the look plans again is planned as in date order, the next days' places to eat free, and keeps the
  // sight only where it eats where it ate: the planted copy is the look as it was. Without the second half alone, a day
  // eats where a later day does: tools/beta2/same-place-check.cjs reads that.)
  ['the stay\'s last look plans a day again with the next days\' places to eat held, whatever it then eats', [['95-plan.js', 'const after = done.map((r, k) => k > j && r && r.eatIds && r.eatIds.length ? k : -1).filter(k => k >= 0);', 'const after = [];'], ['95-plan.js', 'const keep = ok && (sameEats || movedFree);', 'const keep = ok;']], 'case'],
  // (Dec 26, R-56 E148: the look keeps a day whose places to eat change only where no day after it eats where it now does
  // and none could have taken a place it gave up. Read on the odd trips, which this check plans with every day the app's:
  // a three-day Barcelona stay whose second day the look gives the Gothic Quarter & Cathedral by lunching at El Xampanyet
  // instead of Bar del Pla, with the third day in Barcelona too. With only the first half, taken over with it, the third
  // day plans another day (Gràcia squares added, Santa Maria del Mar moved last): it had tried the Gothic Quarter &
  // Cathedral and given it up (said to arrive 1 h 45 min after it closes), and held by the second day from the start,
  // the cathedral is not tried. Bar del Pla is not the cause: held for the second day all along, the third day changes
  // the same way (read Dec 26, E149). With the second half the look leaves the second day as it was, a later day of the
  // stay being in Barcelona. Kept as an odd trip, not a case: planned with the hours its case file would keep, the
  // third day takes the cathedral itself and nothing shows.)
  ['the stay\'s last look keeps a day that eats elsewhere when only no later day eats where it now does', [['95-plan.js', '&& done.every((r, k) => k <= j || !r || (days[k].city !== days[j].city && !was.eatIds.some(e => listsEat(k, e))));', ';']], ['odd114-multicity']],
];
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('./engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { const f = path.join(os.tmpdir(), `takeover-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return t; }
const plan = (E, bucket) => E.planTrip(E.applyPlaces(JSON.parse(JSON.stringify(bucket)), places));
const stops = p => p && p.items ? p.items.filter(x => x.t === 'stop' && x.id != null) : [];
const short = n => String(n).split(',')[0].slice(0, 22);
// The day as the traveler reads it: its stops in order with their lengths and what each includes, and where the meals are.
const flow = p => !p || !p.items ? 'none: ' + (p && p.error) : p.items.filter(x => x.t === 'stop' || x.t === 'meal').map(x => x.t === 'meal' ? '(' + x.meal + (x.name ? ' ' + short(x.name) : '') + ')' : short(x.name) + ' ' + x.min + (x.includesIds && x.includesIds.length ? ' [' + x.includesIds.join() + ']' : '')).join(' > ');
// The same stops and lengths, whatever the order: what the day holds.
const held = p => stops(p).map(x => x.id + ':' + x.min).sort().join('>');
const asApp = b => { const c = JSON.parse(JSON.stringify(b)); c.days.forEach(d => { d.wantsOnly = true; d.own = false; d.selected = []; d.mine = []; d.cleared = false; delete d.order; delete d.only; delete d.locked; delete d.mealAt; }); return c; };
// One day taken over: its stops and the parts seen inside them are the traveler's list.
const taken = (b, i, p) => { const c = JSON.parse(JSON.stringify(b)), d = c.days[i]; d.wantsOnly = false; d.own = true; d.selected = [...new Set(stops(p).map(x => x.id).concat(p.folded || []))]; return c; };
// The day planned alone, as the quick checks of Choose sights plan it (zz-engine2.js alonePlans): the places to eat of the
// days before it held (the trip is planned in date order: the days after it have claimed nothing when it is planned),
// never a place the day eats at itself.
const eatsOf = p => (((p || {}).items) || []).filter(x => (x.t === 'meal' || x.t === 'evening' || (x.t === 'stop' && x.eatPlace)) && x.name && !x.packed && !x.onBoard).map(x => x.name);
const alone = (b, i, P) => { const c = JSON.parse(JSON.stringify(b)), own = new Set(eatsOf(P[i])); c.days = c.days.map((d, j) => j === i ? Object.assign({}, d, { alone: true })
  : j > i ? d : Object.assign({}, d, { heldEats: eatsOf(P[j]).filter(n => !own.has(n)) })); return c; };
// Every difference on the trips given: [{ key, kind, say }]. only: [[trip, day]] to look at just those days.
function run(E, trips, only) { const out = []; let days = 0;
  for (const t of trips) { const b = asApp(t.bucket); let P0; try { P0 = plan(E, b); } catch (e) { out.push({ key: t.name, kind: 'error', say: `${t.name}: does not plan (${e.message})` }); continue; }
    for (let i = 0; i < b.days.length; i++) { if (only && !only.some(([n, d]) => n === t.name && d === i + 1)) continue; if (!stops(P0[i]).length) continue; days++;
      const key = `${t.name} day ${i + 1}`, b1 = taken(b, i, P0[i]); let P1; try { P1 = plan(E, b1); } catch (e) { out.push({ key, kind: 'error', say: `${key}: taken over, the trip does not plan (${e.message})` }); continue; }
      if (held(P1[i]) !== held(P0[i])) out.push({ key, kind: 'visit', say: `${key}: the same sights as the traveler's own list plan another day: ${flow(P0[i])}  ->  ${flow(P1[i])}` });
      else if (flow(P1[i]) !== flow(P0[i])) out.push({ key, kind: 'order', say: `${key}: the same sights as the traveler's own list are planned in another order, or with lunch elsewhere: ${flow(P0[i])}  ->  ${flow(P1[i])}` });
      const ch = b.days.map((x, j) => j).filter(j => j !== i && held(P1[j]) !== held(P0[j]));
      if (ch.length) out.push({ key, kind: 'hole', say: `${key}: taken over with the same sights, ${ch.map(j => `day ${j + 1} changes: ${flow(P0[j])}  ->  ${flow(P1[j])}`).join(' || ')}` });
      // Alone, with the other days' places to eat held: the day Choose sights weighs its cards against.
      let A = null; try { A = plan(E, alone(b1, i, P1))[i]; } catch (e) {}
      if (!A || flow(A) !== flow(P1[i]) || A.end !== P1[i].end) out.push({ key, kind: 'alone', say: `${key}: planned alone for the quick checks it is another day than in the trip's plan: ${flow(P1[i])} (ends ${P1[i].end})  ->  ${A ? flow(A) + ' (ends ' + A.end + ')' : 'no plan'}` }); } }
  return { out, days }; }
const CASE = [['odd202-multicity', 1, 'a long arrival day in Rome taken over: the stay\'s day out stays where it was'], ['odd156-stay', 5, 'a day trip to Portsmouth with its sights as stops plans the same day'],
  ['odd081-cruise', 5, 'a short morning in Mykonos: the lanes get their time back for the church given up inside them'], ['odd135-hop', 2, 'Prague: the second try never swaps a stop for the one the walk passes'],
  ['odd065-cruise', 3, 'a port day in Barcelona: the Gothic Quarter walk gets its hour back for the stop given up inside it'],
  ['odd032-stay', 4, 'a Jerusalem afternoon two days before the day taken over keeps its best sight, whichever lesser one is still free beside it'],
  ['odd032-stay', 3, 'a short Jerusalem afternoon the day before the day taken over keeps its must-see sight, whichever lesser one is still free beside it'],
  ['odd178-multicity', 7, 'a Kyoto arrival morning two days before the day taken over keeps its 9 am sights after a temple open from 6 am'],
  ['odd094-multicity', 2, 'a Helsinki day the stay\'s last look gives a must-see eats where it ate, so the next day dines where it did']];
// (each kept day planned with the facts it was kept with: tools/beta2/engine.cjs, keptFacts)
const cases = () => CASE.map(([n]) => n).filter((n, k, a) => a.indexOf(n) === k).map(n => ({ name: n, bucket: Object.assign(JSON.parse(fs.readFileSync(path.join(CASES, n + '.json'), 'utf8')), { keptFacts: true }) }));
const caseFails = E => run(E, cases(), CASE.map(([n, d]) => [n, d])).out.filter(x => x.kind !== 'alone').map(x => x.say);
// (a planted copy read on odd trips named: every day taken over in turn, the differences listed above set aside; a
// named trip the odd trips no longer hold is not tested, a failure)
const oddFails = (E, trips, names) => trips.length < names.length ? null : run(E, trips).out.filter(x => !listedKnown(x)).map(x => x.say);
(async () => {
  const E = engine(null), saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => ({ name: f.replace(/\.json$/, ''), bucket: JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')) })).filter(t => !ONLY || ONLY.split(',').includes(t.name));
  let bad = 0; const show = (list, n) => list.slice(0, n || 8).forEach(x => log('       ' + (x.say || x).slice(0, 700)));
  const c = caseFails(E); bad += c.length;
  log(`1 CASE      ${c.length ? 'FAIL ' + c.length : 'ok   ' + CASE.map(x => x[2]).join('; ')}`); if (c.length) show(c);
  const s = run(E, saved), sa = s.out.filter(x => x.kind === 'alone'), st = s.out.filter(x => x.kind !== 'alone'); bad += st.length + sa.length;
  log(`2 EVERY DAY ${s.days} days of ${saved.length} saved trips, each taken over in turn with the sights the app planned: ${st.length ? 'FAIL ' + st.length : 'ok   the day and every other day plan the same'}`); if (st.length) show(st);
  let oddSay = '', oddAll = null;
  if (!ONLY) { const odd = oddAll = oddTrips(); if (!odd) { log('NOT TESTED: the odd trips could not be made'); bad++; }
    else { const o = run(E, odd), listed = x => String(KNOWN[x.key] || '').split('+').includes(x.kind), neu = o.out.filter(x => !listed(x)), gone = N >= 300 ? Object.keys(KNOWN).filter(k => KNOWN[k].split('+').some(kind => !o.out.some(x => x.key === k && x.kind === kind))) : [];
      bad += neu.length + gone.length;
      log(`            ${o.days} days of ${odd.length} odd trips: ${o.out.length - neu.length} differ as listed in this check (${['visit', 'order', 'hole', 'alone'].map(k => o.out.filter(x => x.kind === k && listed(x)).length + ' ' + k).join(', ')}), ${neu.length ? 'FAIL ' + neu.length + ' not listed' : 'none new'}`);
      if (neu.length) show(neu); if (gone.length) log(`       FAIL listed but no longer differing (take them off the list in this check): ${gone.join(', ')}`);
      oddSay = `; on the odd trips ${o.out.filter(x => x.kind === 'alone').length} listed days eat elsewhere alone`; } }
  log(`3 ALONE     ${sa.length ? 'FAIL ' + sa.length : 'ok   on the saved trips every day planned alone for the quick checks is the day of the trip\'s plan: stops, lengths, meals and end' + oddSay}`); if (sa.length) show(sa);
  // 4: each planted copy of the engine must fail where its rule shows.
  for (const [name, edits, where] of PLANTS) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'takeover-src-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
    let found = true; for (const [file, from, to] of edits) { const f = path.join(tmp, 'src', 'engine', file), txt = fs.readFileSync(f, 'utf8'); if (txt.split(from).length !== 2) { found = false; break; } fs.writeFileSync(f, txt.replace(from, to)); }
    if (!found) { log(`NOT TESTED 4 planted (${name}): the rule's text is not in the engine once (update this check)`); bad++; fs.rmSync(tmp, { recursive: true, force: true }); continue; }
    const M = engine(path.join(tmp, 'src'));
    const m = where === 'case' ? caseFails(M) : Array.isArray(where) ? oddFails(M, (oddAll = oddAll || oddTrips() || []).filter(t => where.includes(t.name)), where) : run(M, fs.readdirSync(CORPUS).filter(x => x.endsWith('.json')).sort().map(x => ({ name: x.replace(/\.json$/, ''), bucket: JSON.parse(fs.readFileSync(path.join(CORPUS, x), 'utf8')) }))).out.map(x => x.say);
    fs.rmSync(tmp, { recursive: true, force: true });
    if (!m) { bad++; log(`NOT TESTED 4 planted (${name}): the odd trips it is read on were not made (${where.join(', ')})`); continue; }
    if (m.length) log(`4 PLANTED   caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 120)}...)`);
    else { bad++; log(`4 PLANTED   MISSED: ${name}: the check found nothing`); } }
  engine(null);
  log(`takeover-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
