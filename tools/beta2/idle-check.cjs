// No dead time (rule R-52; Dec 12 2026, Richard's own trip read as a guide would read it: on the Mykonos port day 1 h 23 min
// of "free time" before an 11:45 lunch with the old town planned after it, then nothing said from 1:57 pm to a museum that
// opens at 4:00 pm; on a Barcelona arrival day a silent wait from 8:58 to 11:00 am at a museum's door).
// In the middle of a day the app orders, the traveler never waits 20 minutes or more (at a door not open yet, or before
// lunch) when the same stops in another order, or with lunch at another place among them, would have them wait at least
// 20 minutes less, or wait in fewer stretches (one free afternoon, not two odd hours), with nothing else worse:
// the same stops at their lengths, nobody late, lunch kept at its length and hour, a booked table reached no later, the
// day ending no later, no two neighbours newly split, and at most E.IDLE_RIDE minutes more riding. A sight the traveler
// didn't pick (and no must-see) never keeps them waiting E.IDLE_MAX minutes at its door when leaving it out takes that
// wait away: it gives way, and the day says so. A wait for the hour of the day is no sight's (Dec 24: after a temple open
// from 6 am, four sights that open at 9 were given up one by one, and the wait only moved to the next door and then to
// lunch): the sights stay. Any wait that is left is said in the day's notes. A later start (the day's first stop not open
// yet) is no wait, and nor is a wait the day could simply start later for (Dec 24: a park walked at sunrise, then 2 h 11 min
// at a cathedral's door; a square at 7:02 am, and the cathedral after it given up for its wait): when only stops and the
// plain walks and rides between them come before a door, the day starts later, the same from that door on, and says so.
// Reads the planner's finished plans for every saved test trip and 300 odd trips. Independent of how the planner chose:
// for every wait it plans that day again, as the traveler's own order, in each order that moves one stop (or a run of
// neighbours) to where the wait is, and with lunch put after each later stop, and compares finished days.
//   1 CASE      the Mykonos port day as saved, the same day with the late museum as the traveler's own pick (and so
//               again as kept with the facts the test plans read before Dec 26, idle-cases), a Venice day with a wait
//               before lunch, and a Kyoto arrival at 5:55 am with nothing picked (a temple open
//               from 6 am first: the four sights that open at 9 stay after it, and the wait before them is said),
//               a Lisbon morning (a square open at any hour, then the cathedral, which opens at 9:30) and a Barcelona
//               day in port (squares first, then a basilica that opens at 9): each starts later, and says so
//   2 EVERY DAY every day of every saved trip and odd trip; (e) a wait at a door that only stops and plain walks or
//               rides come before: some stop before it would be outside its hours (or daylight) seen that much
//               later (else the wait was dead time, and the day starts later instead)
//   3 PLANTED   the same on ten copies of the engine: the look for waits switched off, the give-way switched off,
//               a wait at a door left unsaid, a wait before lunch left unsaid, a minute waited weighed like a minute on
//               the move, lunch never moved to leave the waiting in one stretch, a sight given up for a wait that is
//               not its own, the day never started later for a door after its first stops, a sight given up for a
//               wait the day could start later for, a later start for such a door left unsaid. The check must fail on
//               each (else it is blind).
// Usage: node tools/beta2/idle-check.cjs [--n 300] [--only trip,trip (to look at a few; the planted part still runs)]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 300), ONLY = arg('only', ''), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const log = s => console.log(s);
// The planted copies: [name, file, the rule's own text in the engine, what it becomes].
const PLANTS = [
  ['the look for waits switched off', '70-day.js', 'if (mine && waits(cur)) { const c = filled(keep); if (E.fillsWait(c, cur)) cur = c; }', 'if (false) { const c = filled(keep); if (E.fillsWait(c, cur)) cur = c; }'],
  ['the give-way switched off', '70-day.js', 'if (mine) { const g = giveWay(keep, cur)', 'if (false) { const g = giveWay(keep, cur)'],
  ['a wait at a door left unsaid', '95-plan.js', 'explain.push("Free time: about " + dur(x.wait) + " before "', 'void ("Free time: about " + dur(x.wait) + " before "'],
  ['a wait before lunch left unsaid', '95-plan.js', 'plan.items.filter(x => x.t === "meal" && x.freeBefore >= E.IDLE_MIN).forEach(', '[].forEach('],
  ['a minute waited weighed like a minute on the move', '70-day.js', 'E.WAIT_COST = 0.35;', 'E.WAIT_COST = 0.5;'],
  ['lunch never moved to leave the waiting in one stretch', '70-day.js', 'if (best && !quick && ctx.lunchAt == null && E.idleBlocks(best) > 0) { let alt = null;', 'if (false) { let alt = null;'],
  ['a sight given up for a wait that is not its own', '70-day.js', 'if (v >= best.v) best = { n: run.length, keep: next, cur: c1, v };', 'best = { n: run.length, keep: next, cur: c1, v };'],
  ['the day never started later for a door after its first stops', '70-day.js', '{ const b = E.slideDay(cur.r, win, w => walk(cur.seq, w, ctx)); if (b) cur = Object.assign({}, cur, { r: b }); }', '{}'],
  ['a sight given up for a wait the day could start later for', '70-day.js', '{ const sl = E.slideOf(c0.r); if (sl && sl.k === k && E.slideDay(c0.r, win, w => walk(c0.seq, w, ctx))) break; }', '{}'],
  ['a later start for a door after the first stops left unsaid', '95-plan.js', 'explain.push(String(door.name).split(",")[0] + " " + E.opensSaid(siteDay(door.id), door.at) + ", so the day starts at "', 'void (String(door.name).split(",")[0] + " " + E.opensSaid(siteDay(door.id), door.at) + ", so the day starts at "'],
];
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('./engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { const f = path.join(os.tmpdir(), `idle-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return t; }
const hm = m => `${Math.floor(m / 60) % 24}:${String(Math.round(m) % 60).padStart(2, '0')}`;
const stops = p => p.items.filter(x => x.t === 'stop' && x.id != null);
const ride = p => p.items.filter(x => x.t === 'ride').reduce((a, x) => a + (x.min || 0), 0);
const lunchOf = p => p.items.find(x => x.t === 'meal' && x.meal === 'Lunch' && !x.onBoard);
const hasLunch = p => !!lunchOf(p) || p.items.some(x => x.lunchIn);
// The day's first stop with only the way there before it: its wait is a later start, never dead time.
const firstOnly = p => { const k = p.items.findIndex(x => x.t !== 'start' && x.t !== 'ride'); return k >= 0 && p.items[k].t === 'stop' ? k : -1; };
// Every minute spent waiting in the middle of the day: at a door, before lunch, for a boat.
const idle = p => { const f = firstOnly(p); return p.items.reduce((a, x, k) => a + (k === f ? 0 : x.t === 'stop' || x.t === 'ride' ? x.wait || 0 : x.t === 'meal' && !x.onBoard ? x.early || 0 : 0), 0); };
// The waits of 20 minutes or more: { k: the item waited for, w: minutes, door: at a stop's door (else before lunch) }.
const waitsOf = (p, E) => { const f = firstOnly(p), out = []; p.items.forEach((x, k) => { if (k === f) return; const w = x.t === 'stop' ? x.wait || 0 : x.t === 'meal' && x.meal === 'Lunch' && !x.onBoard && x.during == null ? Math.max(x.early || 0, x.freeBefore || 0) : 0; if (w >= E.IDLE_MIN) out.push({ k, w, door: x.t === 'stop' }); }); return out; };
// (a stop's wait is said with its hours as the day has them, R-61: "before X opens at 4:00 pm", hours not known "before
// 9:00 am, the hour X is planned from", a place out in nature "before sunrise at 6:45 am, to see X in daylight")
const said = (p, x) => { const n = String(x.name).split(',')[0]; return (p.explain || []).some(l => x.t === 'stop' ? l.includes('before ' + n + ' opens at') || l.includes(', the hour ' + n + ' is planned from') || l.includes(', to see ' + n + ' in daylight') : /^Free time: about .* before lunch/i.test(l)); };
// R-52, a later start (Dec 24): the day's first wait of E.IDLE_MIN or more at a door that only stops and plain walks or
// rides come before (no meal, no fixed step, no boat, no ride with a wait or a departure of its own), read from the
// finished day. by: the minutes the day could start later (that wait and any shorter one before it).
const plainWay = x => x.t === 'ride' && x.mode !== 'boat' && !(x.wait > 0) && !x.parts && x.depAt == null && !x.unsure;
const prefixWait = (p, E) => { const st = p.items[0]; if (!st || st.t !== 'start') return null; let by = 0, n = 0;
  for (let k = 1; k < p.items.length; k++) { const x = p.items[k];
    if (x.t === 'ride') { if (!plainWay(x)) return null; continue; }
    if (x.t !== 'stop' || x.late) return null;
    if (n && (x.wait || 0) >= E.IDLE_MIN) return { k, x, w: x.wait, by: by + x.wait, n };
    by += x.wait || 0; n++; }
  return null; };
const mineDay = d => !(d.order && d.order.length > 1) && !d.pinned && !d.locked && !Array.isArray(d.only);
// The traveler's own pick: ticked by them on this day, or on another day in the same place (the planner may move a
// pick to the day of the area it stands in, or off a day it is shut: still theirs).
const ownPick = (days, d, id) => days.some(e => e.city === d.city && (e.selected || []).map(String).includes(String(id)) && !(e.wantsOnly && !e.own));
function plan(E, bucket) { return E.planTrip(E.applyPlaces(JSON.parse(JSON.stringify(bucket)), places)); }
// A trip with nothing picked on any day: every day the app's own choice (as the take-over check plans it).
const asApp = b => { const c = JSON.parse(JSON.stringify(b)); c.days.forEach(d => { d.wantsOnly = true; d.own = false; d.selected = []; d.mine = []; d.cleared = false; delete d.order; delete d.only; delete d.locked; delete d.mealAt; }); return c; };
// ...and the day could simply have started that much later: read from the finished day, each stop before that door,
// seen as much later as the waits after it, is still inside the hours it is planned in (its own hours and last entry;
// hours not confirmed: the hours it is planned between; a place out in nature with no hours of its own: daylight that
// day; a place open at any hour: always), with the same walks and rides between them.
const fitsLater = (E, p, pre, site, d) => { let after = pre.w;
  for (let k = pre.k - 1; k >= 1; k--) { const x = p.items[k]; if (x.t !== 'stop') continue;
    const h = x.hours || {}, s = site(x.id), at = x.at + after, end = at + (x.min || 0);
    const dl = h.need === false && E.isNature(s) ? E.daylight(s, d.date, d.offset) : null;
    const spans = h.need === false ? (dl ? [[dl.rise, dl.set]] : null) : h.unknown ? [h.planned] : h.spans;
    if (h.need !== false && !Array.isArray(spans)) return false;
    if (spans && (!spans.some(sp => Array.isArray(sp) && at >= sp[0] && end <= sp[1]) || (h.last != null && isFinite(h.last) && at > h.last))) return false;
    after += x.wait || 0; }
  return true; };
// The orders that move one stop, or the run of neighbours it stands in, to where the wait is: a later stop brought
// to just before it, or (at a door) the stop waited for pushed behind a later one.
function moves(E, st, w, door) { const ids = st.map(x => String(x.id)), out = new Map(), add = o => { const k = o.join('>'); if (k !== ids.join('>')) out.set(k, o); };
  const side = (a, b) => isFinite(a.lat) && isFinite(b.lat) && E.hav(a, b) <= E.NEIGHBOUR_KM;
  const run = (k, lo) => { let a = k, b = k; while (a > lo && side(st[a - 1], st[a])) a--; while (b < st.length - 1 && side(st[b], st[b + 1])) b++; return [a, b]; };
  const move = (a, b, to) => { const o = ids.slice(), g = o.splice(a, b - a + 1); o.splice(to > a ? to - g.length : to, 0, ...g); return o; };
  const first = w + (door ? 1 : 0);
  for (let i = first; i < st.length; i++) { add(move(i, i, w)); const [a, b] = run(i, first); if (b > a) add(move(a, b, w)); }
  if (door) { const [a, b] = run(w, 0); for (let j = w + 2; j <= st.length; j++) add(move(w, w, j)); if (b > a) for (let j = b + 2; j <= st.length; j++) add(move(a, b, j)); }
  return [...out.values()]; }
function run(E, trips, opt = {}) {
  const fails = []; let days = 0, waited = 0, tried = 0, prefixed = 0;
  for (const t of trips) { if (ONLY && !ONLY.split(',').includes(t.name) && t.only == null) continue; let plans; try { plans = plan(E, t.bucket); } catch (e) { fails.push(`${t.name}: does not plan (${e.message})`); continue; }
    const b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places);
    plans.forEach((p, i) => { if (t.only != null && i !== t.only) return; const d = t.bucket.days[i]; if (!p || !p.items || !mineDay(d)) return; days++;
      const st = stops(p), city = b.cities[d.city] || {}, site = id => (city.sites || []).concat(city.farther || []).find(s => String(s.id) === String(id)) || {};
      // The same day as the traveler's own list of these sights (and the parts seen inside them), planned again.
      const asOwn = ids => { const s = Object.assign({}, t.bucket, { days: t.bucket.days.map((e, j) => j === i ? Object.assign({}, e, { own: true, wantsOnly: false, cleared: false, selected: ids, mine: ids.slice() }) : e) });
        let q = null; try { q = plan(E, s)[i]; } catch (e) {} return q && q.items ? q : null; };
      const folded = (p.folded || []).map(String), unpicked = x => { const s = site(x.id); return !ownPick(t.bucket.days, d, x.id) && !s.mustSee && !E.has(s, 'must-see'); };
      // (b) a sight the traveler didn't pick, no must-see, never keeps them an hour at its door in the middle of the day when
      // leaving it out would take that hour away: the day without it, and without each next sight of the app's after it
      // in turn (at most 4 in all: two sights that open at the same late hour go together), as the traveler's own list of
      // the rest, waits at least E.IDLE_MAX minutes less for each sight left out, with the rest all planned, nobody late and
      // the day in time. A wait for the hour of the day (the day without it waits as long at the next door or before lunch)
      // is no sight's: it stays, and is said (c).
      p.items.forEach((x, k) => { if (x.t !== 'stop' || !((x.wait || 0) >= E.IDLE_MAX) || !p.items.slice(0, k).some(y => y.t === 'stop' || y.t === 'meal') || !unpicked(x)) return;
        const ids = st.map(y => String(y.id)), at = ids.indexOf(String(x.id)), app = ids.slice(at).filter(id => unpicked(st.find(y => String(y.id) === id))).slice(0, 4), i0 = idle(p);
        for (let n = 1; n <= app.length; n++) { const out = new Set(app.slice(0, n)), rest = ids.filter(id => !out.has(id)), q = asOwn(rest.concat(folded)); if (!q) continue;
          if (stops(q).map(y => String(y.id)).sort().join() !== rest.slice().sort().join() || q.over || q.items.some(y => y.late)) continue;
          if (i0 - idle(q) >= E.IDLE_MAX * n) { fails.push(`${t.name} day ${i + 1}: ${x.name}, which the traveler did not pick, keeps them waiting ${x.wait} min at its door (opens ${hm(x.at)}); without ${n > 1 ? 'it and ' + (n - 1) + ' more of the app\'s sights after it' : 'it'} the day waits ${i0 - idle(q)} min less`); break; } } });
      // (d) a sight left out for its wait took that wait away: put back with the others left out for theirs, as the
      // traveler's own picks beside the day's stops, the day waits at least E.IDLE_MAX minutes more for each (else the
      // wait was the hour's, not the sights': Dec 24, a Kyoto arrival morning gave up its four 9 am sights one by one after
      // a temple open from 6 am, and kept one stop and 4 h 9 min free before lunch).
      { const left = (p.explain || []).map(l => (/^(.+?) (?:opens at|is planned from|is seen in daylight from sunrise at) .*: left out so you aren't kept waiting\. Add it if you'd like to wait for it\.$/.exec(l) || [])[1]).filter(Boolean)
          .map(n => ((city.sites || []).concat(city.farther || []).find(s => s.name === n) || {}).id).filter(id => id != null).map(String);
        if (left.length) { const ids = st.map(y => String(y.id)).concat(left), q = asOwn(ids.concat(folded));
          if (q && left.every(id => stops(q).some(y => String(y.id) === id)) && !q.over && !q.items.some(y => y.late) && idle(q) - idle(p) < E.IDLE_MAX * left.length)
            fails.push(`${t.name} day ${i + 1}: ${left.length} sight(s) left out for a wait at the door, but with them the day waits only ${idle(q) - idle(p)} min more (${idle(p)} min without them, ${idle(q)} with them): the wait was the hour's, not theirs`); } }
      // (e) a wait the day could simply start later for (R-52, Dec 24): every stop before that door would still be inside
      // its hours seen that much later, so the wait was dead time: the day starts later instead, the same from that door on.
      { const pre = prefixWait(p, E), day = b.days[i] || d; if (pre) prefixed++;
        if (pre && fitsLater(E, p, pre, site, day)) fails.push(`${t.name} day ${i + 1}: ${pre.w} min of waiting at the door of ${pre.x.name} (${hm(pre.x.at)}) after ${pre.n} stop(s) from the day's start, each still inside its hours ${pre.by} min later: the day could start ${pre.by} min later (${hm(p.items[0].at + pre.by)}) instead`); }
      const ws = waitsOf(p, E); if (!ws.length) return; waited++;
      // (c) a wait that is left is said in the day's notes
      ws.forEach(w => { const x = p.items[w.k]; if (!said(p, x)) fails.push(`${t.name} day ${i + 1}: ${w.w} min of waiting before ${x.name} at ${hm(x.at)} with nothing said in the day's notes`); });
      if (opt.saidOnly) return;
      // (a) no order that moves one stop to the wait has them wait 20 minutes less with nothing else worse
      const ids = st.map(x => String(x.id)), i0 = idle(p), r0 = ride(p), L0 = lunchOf(p), minOf = new Map(st.map(x => [String(x.id), x.min || 0])), split0 = !!E.splitNeighbours(st);
      const seen = new Set(), placed = d.mealAt && d.mealAt.Lunch != null;
      for (const w of ws) { const x = p.items[w.k], at = w.door ? ids.indexOf(String(x.id)) : (() => { const nx = p.items.slice(w.k + 1).find(y => y.t === 'stop' && y.id != null); return nx ? ids.indexOf(String(nx.id)) : ids.length; })();
        // ...and the same order with lunch put after each later stop (where lunch sits is the app's to choose too, unless
        // the traveler put it somewhere or booked a table)
        const lunches = !L0 || placed || L0.pinned || L0.booked ? [] : ['^'].concat(ids).map(id => ({ o: ids, lunch: id }));
        for (const m of moves(E, st, at, w.door).map(o => ({ o })).concat(lunches)) { const o = m.o, key = o.join('>') + (m.lunch ? ' L@' + m.lunch : ''); if (seen.has(key)) continue; seen.add(key); tried++;
          const s = Object.assign({}, t.bucket, { days: t.bucket.days.map((e, j) => j === i ? Object.assign({}, e, { order: o }, m.lunch ? { mealAt: Object.assign({}, e.mealAt || {}, { Lunch: m.lunch }) } : {}) : e) });
          let q; try { q = plan(E, s)[i]; } catch (e) { continue; } if (!q || !q.items) continue;
          const qs = stops(q), L1 = lunchOf(q);
          if (qs.map(y => String(y.id)).sort().join() !== ids.slice().sort().join() || qs.some(y => (y.min || 0) < minOf.get(String(y.id)))) continue; // the same stops, none shortened
          if (q.over || q.items.some(y => y.late) || (hasLunch(p) && !hasLunch(q)) || (L0 && (!L1 || (L1.min || 0) < (L0.min || 0)))) continue;
          if (L0 && L1 && ((L0.pinned || L0.booked) ? L1.at > L0.at : Math.max(0, L1.at - E.LUNCH_LATEST) > Math.max(0, L0.at - E.LUNCH_LATEST))) continue; // lunch no later past its hour; a booked table no later
          const fewer = waitsOf(q, E).length < ws.length;
          if (q.end > p.end || ride(q) > r0 + E.IDLE_RIDE || (idle(q) > i0 - E.IDLE_MIN && !fewer) || (E.splitNeighbours(qs) && !split0)) continue;
          fails.push(`${t.name} day ${i + 1}: ${w.w} min of waiting before ${x.name} at ${hm(x.at)}; ${m.lunch ? 'with lunch ' + (m.lunch === '^' ? 'before the first stop' : 'after ' + String((qs.find(y => String(y.id) === m.lunch) || {}).name).split(',')[0].slice(0, 22)) : 'in the order ' + qs.map(y => String(y.name).split(',')[0].slice(0, 22)).join(' > ')} the day waits ${idle(q) <= i0 - E.IDLE_MIN ? (i0 - idle(q)) + ' min less (' + idle(q) + ' min)' : 'in ' + waitsOf(q, E).length + ' stretch(es), not ' + ws.length} with nothing worse: ends ${hm(q.end)} (now ${hm(p.end)}), rides ${ride(q)} min (now ${r0})`); break; } } }); }
  return { fails, days, waited, tried, prefixed };
}
// The cases. Mykonos as saved: a port day whose cheapest order had 1 h 49 min free before an 11:45 lunch and a museum that
// opens at 4:00 pm. The same day with every stop the traveler's own pick: the late museum stays, and its wait is said.
function cases() { const out = [], rd = f => JSON.parse(fs.readFileSync(path.join(CORPUS, f + '.json'), 'utf8'));
  { const c = rd('sample-cruise'), i = c.days.findIndex(d => d.city === 'mykonos'); if (i >= 0) { out.push({ name: 'the Mykonos port day as saved', bucket: c, only: i, want: 'gives' });
      const m = rd('sample-cruise'), d = m.days[i], all = ((m.cities.mykonos || {}).sites || []).map(s => String(s.id)); out.push({ name: 'the Mykonos port day, every stop the traveler\'s own pick', bucket: m, only: i, want: 'keeps', own: d, all }); } }
  // Dec 26 (E159): the same day picked so, as kept for this check (idle-cases/sample-cruise-mykonos.json: the facts the
  // test plans read for it before E156, the windmills and the church planned 9 am-5 pm with their hours not confirmed).
  // Their guide says the windmills are open at any time, which the test plans read since, and the day picked so no longer
  // waits twice: two planted bugs, a minute waited weighed like a minute on the move and lunch never moved to leave the
  // waiting in one stretch, went uncaught (on the test trips the first changes 12 days and the second 7, none that this
  // check fails).
  // Kept, the day still takes the long way round with the first and waits twice with the second.
  { const f = path.join(__dirname, 'idle-cases', 'sample-cruise-mykonos.json');
    if (fs.existsSync(f)) { const k = JSON.parse(fs.readFileSync(f, 'utf8')), m = Object.assign(rd(k.trip), { keptFacts: true }), i = m.days.findIndex(d => d.date === k.date && d.city === k.city);
      if (i >= 0) { const d = m.days[i]; d.sites = k.sites; out.push({ name: 'the Mykonos port day as kept on Dec 26, every stop the traveler\'s own pick', bucket: m, only: i, want: 'keeps', own: d, all: ((m.cities[d.city] || {}).sites || []).map(s => String(s.id)) }); } } }
  { const c = rd('g19-venice'), i = c.days.findIndex(d => d.date === '2027-05-16'); if (i >= 0) out.push({ name: 'a Venice day with a wait before lunch', bucket: c, only: i, want: 'fills' }); }
  // Dec 24: a Kyoto arrival at 5:55 am with nothing picked, an odd trip kept for the take-over check: a temple open from
  // 6 am first, and four sights that open at 9 after it. They stay, and the wait before them is said.
  { const f = path.join(__dirname, 'takeover-cases', 'odd178-multicity.json'); if (fs.existsSync(f)) { const c = asApp(Object.assign(JSON.parse(fs.readFileSync(f, 'utf8')), { keptFacts: true })), i = c.days.findIndex(d => d.date === '2028-01-02' && d.city === 'kyoto japan');
      if (i >= 0) out.push({ name: 'a Kyoto arrival morning, a temple open from 6 am first', bucket: c, only: i, want: 'hour' }); } }
  // Dec 24: two mornings whose first stops come before a door that opens later, odd trips kept for this check (idle-cases):
  // a Lisbon morning, a square open at any hour first, then the cathedral, which opens at 9:30 (it was given up for its
  // 1 h 39 min wait, and before that waited for); a Barcelona day in port, squares first, then a basilica that opens at
  // 9:00. Each starts later, the same from that door on, and says so.
  for (const [f, date, door, what] of [['odd248-stay', '2027-03-26', 'Lisbon Cathedral', 'a Lisbon morning, a square before a cathedral that opens at 9:30'], ['odd189-cruise', '2027-03-15', 'Sagrada Família', 'a Barcelona day in port, squares before a basilica that opens at 9:00']]) {
    const p = path.join(__dirname, 'idle-cases', f + '.json'); if (!fs.existsSync(p)) continue; const c = Object.assign(JSON.parse(fs.readFileSync(p, 'utf8')), { keptFacts: true }), i = c.days.findIndex(d => d.date === date);
    if (i >= 0) out.push({ name: what, bucket: c, only: i, want: 'later', door }); }
  // (each kept day planned with the facts it was kept with: tools/beta2/engine.cjs, keptFacts)
  return out; }
function caseFails(E) { const fails = [], cs = cases(); if (cs.length < 7) fails.push('the saved case days are not in the test trips any more (update this check)');
  for (const t of cs) { let p0; try { p0 = plan(E, t.bucket)[t.only]; } catch (e) { fails.push(`${t.name}: does not plan`); continue; }
    if (t.want === 'keeps') { // the traveler picks what the app planned plus the sight it left out for its wait
      const b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places), sites = ((b.cities[t.own.city] || {}).sites || []).concat((b.cities[t.own.city] || {}).farther || []);
      const left = (p0.explain || []).map(l => (/^(.+?) (?:opens at|is planned from|is seen in daylight from sunrise at) .*: left out so you aren't kept waiting\. Add it if you'd like to wait for it\.$/.exec(l) || [])[1]).filter(Boolean).map(n => (sites.find(s => s.name === n) || {}).id).filter(id => id != null).map(String);
      const mine = stops(p0).map(x => String(x.id)).concat(left); if (!left.length) { fails.push(`${t.name}: the day as saved leaves no sight out for its wait, so the case shows nothing (update this check)`); continue; }
      Object.assign(t.own, { selected: mine, mine: mine.slice(), own: true, wantsOnly: false }); const p = plan(E, t.bucket)[t.only], st = stops(p).map(x => String(x.id));
      const kept = left.filter(id => st.includes(id)), waits = p.items.filter(x => x.t === 'stop' && (x.wait || 0) >= E.IDLE_MIN && left.includes(String(x.id)));
      if (!kept.length) fails.push(`${t.name}: their own pick with a late door is left out (${(p.explain || []).filter(l => /wait/.test(l)).join(' ') || 'nothing said'})`);
      else if (waits.length && waits.some(x => !said(p, x))) fails.push(`${t.name}: the wait at their pick's door is not said`);
      else if (waitsOf(p, E).length > 1) fails.push(`${t.name}: the day waits in ${waitsOf(p, E).length} stretches (${waitsOf(p, E).map(w => w.w + ' min before ' + p.items[w.k].name).join(', ')}), where the morning's stops before lunch leave one`);
      // ...and never by a longer way round: the day as saved, in its own order, then the late pick, is a plain loop. The
      // day planned for the same stops rides at most E.IDLE_RIDE minutes more than that loop (a minute waited is no
      // reason to walk one more: at the same weight the day went old town, far museum, back to the windmills, 30 min more).
      else { const o = stops(p0).map(x => String(x.id)).concat(left), r = Object.assign({}, t.bucket, { days: t.bucket.days.map((e, j) => j === t.only ? Object.assign({}, e, { order: o }) : e) }); let q = null; try { q = plan(E, r)[t.only]; } catch (e) {}
        if (!q || !q.items || q.over || q.items.some(y => y.late) || stops(q).length !== stops(p).length) fails.push(`${t.name}: the plain loop of the same stops does not plan, so the case shows nothing (update this check)`);
        else if (ride(p) > ride(q) + E.IDLE_RIDE) fails.push(`${t.name}: the day rides ${ride(p)} min (${stops(p).map(x => String(x.name).split(',')[0].slice(0, 14)).join(' > ')}), where the plain loop rides ${ride(q)} min and ends no later (${hm(q.end)}, now ${hm(p.end)}): a longer way round to wait less`); }
      continue; }
    if (t.want === 'later') { const at = stops(p0).find(x => x.name === t.door), st = p0.items[0], note = (p0.explain || []).find(l => l.startsWith(t.door + ' ') && l.includes(', so the day starts at '));
      if (!at) fails.push(`${t.name}: ${t.door} is not planned (${(p0.explain || []).filter(l => l.includes(t.door)).join(' ') || 'nothing said'})`);
      else if ((at.wait || 0) >= E.IDLE_MIN || prefixWait(p0, E)) fails.push(`${t.name}: the day waits ${at.wait || 0} min at the door of ${t.door} (${hm(at.at)}) after its first stops, where it could start later`);
      else if (!note || !note.includes('so the day starts at ' + E.clock(st.at))) fails.push(`${t.name}: the later start is not said as the day has it (it starts at ${E.clock(st.at)}; said: ${note || 'nothing'})`); }
    const r = run(E, [t]); r.fails.forEach(f => fails.push(f));
    if (t.want === 'gives' && !(p0.explain || []).some(l => /left out so you aren't kept waiting/.test(l))) fails.push(`${t.name}: no sight gives way for its wait, or it is not said (expected the late museum to be named)`);
    if (t.want === 'hour') { const gave = (p0.explain || []).filter(l => /left out so you aren't kept waiting/.test(l));
      if (gave.length || stops(p0).length < 5) fails.push(`${t.name}: ${stops(p0).length} stop(s) (${stops(p0).map(x => String(x.name).split(',')[0].slice(0, 16)).join(' > ')}), ${gave.length} given up for the hour of the day`); continue; }
    if (waitsOf(p0, E).length) fails.push(`${t.name}: still waits ${waitsOf(p0, E).map(w => w.w + ' min before ' + p0.items[w.k].name).join(', ')}`); }
  return fails; }
(async () => {
  const E = engine(null), saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => ({ name: f.replace(/\.json$/, ''), bucket: JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')) }));
  const odd = oddTrips(); let bad = 0;
  if (!odd) { log('NOT TESTED: the odd trips could not be made'); bad++; }
  const c = caseFails(E); if (c.length) bad += c.length;
  log(`1 CASE      ${c.length ? 'FAIL ' + c.join('; ') : 'ok   Mykonos: no wait in the middle of the day, the 4 pm museum gives way and is named; picked by the traveler it stays, its wait is one stretch, is said, and the day is no longer way round, also as kept with the facts read before Dec 26; Venice: the wait before lunch is filled; Lisbon and Barcelona: the day starts later for a door after its first stops, and says so; Kyoto: the 9 am sights stay after the temple open from 6 am, and the wait is said'}`);
  const all = run(E, saved.concat(odd || [])); log(`2 EVERY DAY ${all.days} days the app orders, of ${saved.length} saved and ${odd ? odd.length : 0} odd trips; ${all.waited} still have a wait of ${E.IDLE_MIN} min or more in the middle of the day, ${all.tried} other orders planned for them; ${all.prefixed} wait at a door after only stops and plain ways from the start`);
  if (all.fails.length) { bad += all.fails.length; log(`FAIL ${all.fails.length}:`); all.fails.slice(0, 12).forEach(f => log('       ' + f)); }
  else log('ok   no wait that another order fills with nothing worse, no unpicked sight keeps the traveler an hour at its door when leaving it out takes that hour away, no sight left out for a wait that was the hour\'s, no wait the day could simply start later for, every wait left is said');
  // 3: each planted copy of the engine must fail the same reading.
  for (const [name, file, from, to] of PLANTS) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'idle-src-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
    const f = path.join(tmp, 'src', 'engine', file), txt = fs.readFileSync(f, 'utf8');
    if (txt.split(from).length !== 2) { log(`NOT TESTED 3 planted (${name}): the rule's text is not in the engine once (update this check)`); bad++; fs.rmSync(tmp, { recursive: true, force: true }); continue; }
    fs.writeFileSync(f, txt.replace(from, to)); const M = engine(path.join(tmp, 'src')), m = caseFails(M).concat(run(M, saved).fails); fs.rmSync(tmp, { recursive: true, force: true });
    if (m.length) log(`3 PLANTED   caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 110)}...)`);
    else { bad++; log(`3 PLANTED   MISSED: ${name}: the check found nothing`); } }
  engine(null);
  log(`idle-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
