// The right hour (rule R-51; Dec 15 2026, the sample trip read as a guide would read it: the Acropolis at 11:25 am after
// the smaller site below it, with lunch at 2:05 pm; Ancient Ephesus, the reason for the port call, last at 2:19 pm on a
// ship day; the Sagrada Familia at 3:00 pm).
// A day's stops are a loop, and a loop rides the same either way round. On a day the app orders, the day's main sight
// (the must-see stop in town worth the most) does not start at 11:00 am or later, behind other stops, when the same
// stops turned another way (the loop the other way round; the other way with the first one or two stops, or the last
// one, left in place; the main sight alone moved to first or second place) would see it at least 60 minutes earlier
// with nothing paid: the same stops at their lengths, nobody late, the day not over, lunch kept at its length, no later
// than 1:30 pm (or 15 minutes later than it was), no wait added, neighbours kept side by side, at most 5 minutes more
// riding, the day ending at most 15 minutes later (5 on a day with a time to be back, where the way back from the last
// stop is no more than 5 minutes longer either). And a turn the planner takes pays none of that.
// Reads the planner's finished plans. Independent of how the planner chose: it learns each day's plain order from a copy
// of the engine with the rule switched off, plans the day again as the traveler's own order in the plain order and in
// each turn of it, and compares finished days by the rule's own numbers (written here, not read from the engine).
//   1 TABLE     the main sight and the turns of a made-up day, the engine's numbers, and made-up turned days that pay
//               in one way each (late, over, lunch lost, shorter or after 1:30 pm, a visit cut, a later end, more riding,
//               a wait added, neighbours split, a longer way back from the last stop): the reading must name each
//   2 CASE      at least three different days of the saved trips are turned for their main sight
//   3 EVERY DAY every day the app orders of every saved trip and odd trip: (a) no free turn left, (b) no turn paid for
//   4 PLANTED   the same on eight copies of the engine with the rule broken: the main sight left where it was, any stop
//               taken for the main sight, a turn that drops a stop, a day turned for a few minutes, or though it rides
//               much more, ends much later, has lunch well past 1:30 pm, or is later at a door, more over or without
//               lunch. The check must fail on each (else it is blind).
// Usage: node tools/beta2/right-hour-check.cjs [--n 300] [--only trip,trip (no planted part)] [--list (name the days
// the rule turned)] [--plants word,word (only the planted copies named with one of these words)]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 300), ONLY = arg('only', ''), LIST = process.argv.includes('--list'), WORDS = arg('plants', ''), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const log = s => console.log(s);
// The rule's own numbers: main sight by 11:00 am, a turn worth 60 minutes, 5 minutes of riding, 15 minutes at the end
// of the day, lunch by 1:30 pm.
const BY = 11 * 60, GAIN = 60, RIDE = 5, END = 15, LUNCH = 13 * 60 + 30;
// The planted copies: [name, the rule's own text in the engine (70-day.js), what it becomes].
const PLANTS = [
  ['the main sight left where the route search put it', 'if (best) { order = best.o; cur = best.c; } } }', 'if (false) { order = best.o; cur = best.c; } } }'],
  ['any stop taken for the main sight (no must-see needed)', 'stops.filter(s => !s.far && E.fin(s.worth) && (s.mustSee || E.has(s, "must-see")))', 'stops.filter(s => !s.far && E.fin(s.worth))'],
  ['a turn that drops its own first stop', 'out = [order.slice().reverse()]', 'out = [order.slice(1).reverse()]'],
  ['a day turned for a few minutes', 'E.MAIN_GAIN = 60;', 'E.MAIN_GAIN = 5;'],
  ['a day turned though it rides much more', 'E.MAIN_RIDE = 5;', 'E.MAIN_RIDE = 45;'],
  ['a day turned though it ends much later', 'c.r.end > cur.r.end + (win.hard ? E.MAIN_RIDE : E.SIDE_END_MIN)', 'c.r.end > cur.r.end + 600'],
  ['a day turned though lunch moves well past 1:30 pm', '(l0 != null && l1 != null && l1 > Math.max(l0 + E.SIDE_END_MIN, E.MAIN_LUNCH)) || ', ''],
  ['a day turned though it is later at a door, more over or loses lunch', 'then > now - E.MAIN_GAIN || worse(c, cur) || ', 'then > now - E.MAIN_GAIN || '],
];
// (A visit cut short for the turn and a wait added by it have no planted copy: among 342 trips one day shows the first
// and none the second, so a copy would stand on a single day. The reading names both on the made-up days of part 1.)
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('./engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { if (!(N > 0)) return []; const f = path.join(os.tmpdir(), `hour-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return t; }
const hm = m => `${Math.floor(m / 60) % 24}:${String(Math.round(m) % 60).padStart(2, '0')}`;
const stops = p => p.items.filter(x => x.t === 'stop' && x.id != null), idsOf = p => stops(p).map(x => String(x.id));
const ride = p => p.items.filter(x => x.t === 'ride').reduce((a, x) => a + (x.min || 0), 0);
// The way back from the last stop: every minute ridden after it.
const wayBack = p => { const k = p.items.map(x => x.t === 'stop' && x.id != null).lastIndexOf(true); return p.items.slice(k + 1).filter(x => x.t === 'ride').reduce((a, x) => a + (x.min || 0), 0); };
const lunchOf = p => p.items.find(x => x.t === 'meal' && x.meal === 'Lunch' && !x.onBoard);
const hasLunch = p => !!lunchOf(p) || p.items.some(x => x.lunchIn);
const late = p => p.items.reduce((a, x) => a + (x.late || 0), 0), over = p => Math.max(0, Math.round(p.end - p.endBy));
// Waiting in the middle of the day, as the dead-time rule (R-52) reads it: at a door or before lunch, not before the first stop.
const firstOnly = p => { const k = p.items.findIndex(x => x.t !== 'start' && x.t !== 'ride'); return k >= 0 && p.items[k].t === 'stop' ? k : -1; };
const waitList = p => { const f = firstOnly(p); return p.items.map((x, k) => (k === f ? 0 : x.t === 'stop' ? x.wait || 0 : x.t === 'meal' && x.meal === 'Lunch' && !x.onBoard && x.during == null ? Math.max(x.early || 0, x.freeBefore || 0) : 0)).filter(w => w >= 20); };
const waited = p => waitList(p).reduce((a, w) => a + w, 0);
const mineDay = d => !(d.order && d.order.length > 1) && !d.pinned && !d.locked && !Array.isArray(d.only);
const hardDay = d => d.type === 'port' || d.type === 'embark' || d.type === 'departure';
const same = (a, b) => a.length === b.length && a.slice().sort().join('|') === b.slice().sort().join('|');
function plan(E, bucket) { return E.planTrip(E.applyPlaces(JSON.parse(JSON.stringify(bucket)), places)); }
const ordered = (E, t, i, o) => { try { const q = plan(E, Object.assign({}, t.bucket, { days: t.bucket.days.map((e, j) => (j === i ? Object.assign({}, e, { order: o }) : e)) }))[i]; return q && q.items ? q : null; } catch (e) { return null; } };
// The day's main sight, read from the trip's own places: the must-see stop in town worth the most (null: none, or a
// day that goes out of town, which the rule leaves alone).
function mainOf(E, b, d, st) { const city = b.cities[d.city] || {}, town = new Map((city.sites || []).map((s, k) => [String(s.id), Object.assign({}, s, { rank: k })])), mine = st.map(x => town.get(String(x.id)));
  if (mine.some(s => !s || s.far)) return null;
  const ms = mine.filter(s => s.mustSee || E.has(s, 'must-see')).map(s => ({ s, w: E.worth(s, b.prefs || {}, b.style || 'mix') })).sort((x, y) => y.w - x.w || (y.s.minutes || 0) - (x.s.minutes || 0) || E.byId(x.s, y.s));
  return ms.length ? ms[0].s : null; }
const startOf = (p, m) => { const x = stops(p).find(y => String(y.id) === String(m.id)); return x ? x.at : null; };
// The turns of a day's order, as the rule lists them.
function turns(ids, m) { const n = ids.length, out = new Map(), add = o => { const k = o.join('>'); if (k !== ids.join('>')) out.set(k, o); };
  add(ids.slice().reverse()); for (const i of [1, 2]) if (n - i >= 2) add(ids.slice(0, i).concat(ids.slice(i).reverse()));
  if (n >= 3) add(ids.slice(0, n - 1).reverse().concat(ids.slice(n - 1)));
  const rest = ids.filter(x => x !== m), mi = ids.indexOf(m); for (const i of [0, 1]) if (i < mi) add(rest.slice(0, i).concat([m], rest.slice(i)));
  return [...out.values()]; }
// What the day q pays against the day b (the same stops in the plain order): '' when nothing. strict: a turn the
// planner must take (no visit shorter, no minute more waited); else a turn it may take (lunch may take a visit's minutes).
function paid(E, q, b, hard, strict) { const qs = stops(q), bs = stops(b), L0 = lunchOf(b), L1 = lunchOf(q);
  if (!same(qs.map(x => String(x.id)), bs.map(x => String(x.id)))) return 'other stops';
  const was = new Map(bs.map(x => [String(x.id), x.min || 0])), cut = qs.reduce((a, y) => a + Math.max(0, was.get(String(y.id)) - (y.min || 0)), 0), more = Math.max(0, ((L1 && L1.min) || 0) - ((L0 && L0.min) || 0));
  if (cut > (strict ? 0 : more)) return `visits ${cut} min shorter`;
  if (over(q) > over(b)) return `over by ${over(q)} min, was ${over(b)}`;
  if (late(q) > late(b)) return `late by ${late(q)} min`;
  if (hasLunch(b) && !hasLunch(q)) return 'lunch lost';
  if (L0 && (!L1 || (L1.min || 0) < (L0.min || 0))) return 'lunch shorter';
  if (L0 && L1 && L1.at > Math.max(L0.at + END, LUNCH) + 1e-6) return `lunch at ${hm(L1.at)}, was ${hm(L0.at)}`;
  if (q.end > b.end + (hard ? RIDE : END) + 1e-6) return `ends ${hm(q.end)}, was ${hm(b.end)}`;
  if (ride(q) > ride(b) + RIDE) return `rides ${ride(q)} min, was ${ride(b)}`;
  if (waitList(q).length > waitList(b).length || (strict && waited(q) > waited(b))) return `waits ${waited(q)} min, was ${waited(b)}`;
  if (E.splitNeighbours(qs) && !E.splitNeighbours(bs)) return 'neighbours split';
  if (hard && wayBack(q) > wayBack(b) + RIDE) return `the way back from the last stop ${wayBack(q)} min, was ${wayBack(b)}`;
  return ''; }
// 1: the main sight and the turns of a made-up day.
function table(E) { const fails = [], st = (id, worth, must, far) => ({ id, name: id, worth, minutes: 60, mustSee: !!must, far: !!far, tags: [] });
  if (E.MAIN_BY !== BY || E.MAIN_GAIN !== GAIN || E.MAIN_RIDE !== RIDE || E.MAIN_LUNCH !== LUNCH || E.SIDE_END_MIN !== END) fails.push(`the engine's numbers (${[E.MAIN_BY, E.MAIN_GAIN, E.MAIN_RIDE, E.MAIN_LUNCH, E.SIDE_END_MIN].join(', ')}) are not the rule's (${[BY, GAIN, RIDE, LUNCH, END].join(', ')})`);
  const a = st('a', 30), b = st('b', 150, true), c = st('c', 120, true), d = st('d', 400, true, true), e = st('e', 90), m = s => (E.mainStop(s) || {}).id || null;
  if (m([a, b, c, d, e]) !== 'b') fails.push(`the main sight of a day with two must-sees in town and one out of town is ${m([a, b, c, d, e])}, not the must-see in town worth the most`);
  if (m([a, e]) !== null) fails.push(`a day with no must-see has a main sight (${m([a, e])})`);
  if (m([a, d]) !== null) fails.push('a must-see out of town is taken for the main sight');
  for (const o of [[a, e, b], [a, e, c, b], [a, e, c, st('f', 20), b], [a, b]]) { const ids = o.map(s => s.id), got = E.mainTurns(o, b).map(t => t.map(s => s.id)), want = turns(ids, 'b');
    if (got.some(t => !same(t, ids))) fails.push(`a turn of ${ids.join('>')} is not the same stops: ${got.find(t => !same(t, ids)).join('>')}`);
    else if (got.map(t => t.join('>')).sort().join(' ') !== want.map(t => t.join('>')).sort().join(' ')) fails.push(`the turns of ${ids.join('>')} are ${got.map(t => t.join('>')).join(' ')}, not ${want.map(t => t.join('>')).join(' ')}`); }
  // A made-up day (three stops, two of them neighbours, lunch at 11:50 am) and the same day paying in one way each time:
  // the reading must name each, and name nothing on the day itself or where lunch takes a visit's minutes.
  const day = () => ({ start: 540, endBy: 1020, end: 880, items: [{ t: 'start', at: 540 }, { t: 'ride', kind: 'walk', min: 10 }, { t: 'stop', id: 'a', name: 'A', at: 550, min: 60, lat: 0, lng: 0 }, { t: 'ride', kind: 'walk', min: 5 },
    { t: 'stop', id: 'b', name: 'B', at: 615, min: 45, lat: 0.001, lng: 0.001 }, { t: 'ride', kind: 'walk', min: 10 }, { t: 'meal', meal: 'Lunch', at: 710, min: 60 }, { t: 'ride', kind: 'taxi', min: 10 },
    { t: 'stop', id: 'c', name: 'C', at: 780, min: 90, lat: 0.03, lng: 0.03 }, { t: 'ride', kind: 'taxi', min: 10 }, { t: 'end', at: 880 }] });
  const made = [['', q => q, /^$/], ['late', q => { q.items[8].late = 10; }, /^late by 10/], ['over', q => { q.end = 1040; }, /^over by 20/], ['lunch lost', q => { q.items.splice(6, 1); }, /^lunch lost/],
    ['lunch shorter', q => { q.items[6].min = 40; }, /^lunch shorter/], ['lunch after 1:30 pm', q => { q.items[6].at = 840; }, /^lunch at 14:00/], ['a visit cut', q => { q.items[8].min = 70; }, /^visits 20 min shorter/],
    ['a visit cut for a longer lunch (allowed)', q => { q.items[8].min = 70; q.items[6].min = 80; }, /^$/], ['ending later', q => { q.end = 900; }, /^ends 15:00/], ['riding more', q => { q.items[3].min = 12; }, /^rides 52 min/],
    ['a wait added', q => { q.items[8].wait = 30; }, /^waits 30/], ['neighbours split', q => { const x = q.items[4]; q.items[4] = q.items[8]; q.items[8] = x; }, /^neighbours split/], ['another stop', q => { q.items[8].id = 'z'; }, /^other stops/]];
  for (const [what, change, want] of made) { const q = day(); change(q); const got = paid(E, q, day(), false, false); if (!want.test(got)) fails.push(`a made-up turned day (${what || 'nothing paid'}) is read as "${got}"`); }
  { const q = day(); q.items[8].min = 70; q.items[6].min = 80; if (!/^visits 20/.test(paid(E, q, day(), false, true))) fails.push('a visit cut for a longer lunch is not named where the planner must take the turn');
    const h = day(); h.end = 890; if (!/^ends/.test(paid(E, h, day(), true, false)) || paid(E, h, day(), false, false)) fails.push('a day with a time to be back ending 10 min later is not named (or one without is)');
    const r = day(); r.items[9].min = 17; r.items[3].min = 0; r.items[1].min = 8; if (!/^the way back from the last stop 17/.test(paid(E, r, day(), true, false)) || paid(E, r, day(), false, false)) fails.push('a longer way back from the last stop on a day with a time to be back is not named (or is on a day without)'); }
  return fails; }
// 3: every day. off: the same trips' plans with the rule switched off (the plain order of every day).
function run(E, trips, off, opt = {}) { const fails = [], turned = [], n = { days: 0, main: 0, behind: 0, tried: 0, other: 0 };
  for (const t of trips) { if (ONLY && !ONLY.split(',').includes(t.name)) continue; const P0 = off.get(t.name); if (!P0) continue;
    // (planted copies: only trips with a day the rule could turn are planned again)
    if (opt.quick && !t.bucket.days.some((d, i) => { const p = P0[i]; if (!p || !p.items || !mineDay(d)) return false; const st = stops(p), m = st.length > 1 && mainOf(E, t.b, d, st), at = m && startOf(p, m); return !!m && at != null && at >= BY && String(st[0].id) !== String(m.id); })) continue;
    let plans; try { plans = plan(E, t.bucket); } catch (e) { fails.push(`${t.name}: does not plan (${e.message})`); continue; }
    plans.forEach((p, i) => { const d = t.bucket.days[i], p0 = P0[i]; if (!p || !p.items || !p0 || !p0.items || !mineDay(d)) return; n.days++;
      const ids = idsOf(p), plain = idsOf(p0), hard = hardDay(d); if (ids.length < 2) return;
      if (!same(ids, plain)) { n.other++; return; } // other stops than with the rule switched off (another day's turn moved a sight): not this day's turn
      const m = mainOf(E, t.b, d, stops(p)), moved = ids.join('>') !== plain.join('>');
      if (!m) { if (moved) fails.push(`${t.name} day ${i + 1}: the day is turned (${stops(p).map(x => String(x.name).split(',')[0].slice(0, 18)).join(' > ')}) though it has no main sight in town`); return; }
      n.main++; const at = startOf(p, m), name = String(m.name).split(',')[0];
      let base = p;
      if (moved) { base = ordered(E, t, i, plain); if (!base || !same(idsOf(base), plain)) { n.other++; return; } const was = startOf(base, m), cost = paid(E, p, base, hard, false);
        // (b) a turn taken sees the main sight an hour earlier, and pays nothing
        if (was == null || at == null || at > was - GAIN + 1e-6) fails.push(`${t.name} day ${i + 1}: the day is turned, and ${name} starts ${at == null ? 'never' : hm(at)} where the plain order has it at ${was == null ? '?' : hm(was)}: not ${GAIN} min earlier`);
        else if (cost) fails.push(`${t.name} day ${i + 1}: the day is turned to see ${name} at ${hm(at)} (was ${hm(was)}), and pays for it: ${cost}`);
        else turned.push({ saved: !!t.saved, key: d.city + ': ' + name, line: `${t.name} day ${i + 1} ${d.city}: ${name} ${hm(was)} > ${hm(at)}` }); }
      if (opt.quick || at == null || at < BY || ids[0] === String(m.id)) return; n.behind++;
      // (a) no turn of the plain order sees the main sight an hour earlier than the finished day does, with nothing paid
      for (const o of turns(plain, String(m.id))) { if (o.join('>') === ids.join('>')) continue; n.tried++; const q = ordered(E, t, i, o); if (!q) continue; const then = startOf(q, m);
        if (then == null || then > at - GAIN + 1e-6 || paid(E, q, base, hard, true)) continue;
        fails.push(`${t.name} day ${i + 1}: ${name} starts at ${hm(at)}, behind ${ids.indexOf(String(m.id))} stop(s); in the order ${stops(q).map(y => String(y.name).split(',')[0].slice(0, 18)).join(' > ')} it starts at ${hm(then)} with nothing paid (ends ${hm(q.end)}, now ${hm(p.end)}; rides ${ride(q)} min, now ${ride(p)})`); break; } }); }
  return { fails, turned, n }; }
// 2: the saved trips. At least three different days (a place and its main sight) must be turned for their main sight, or
// the rule does nothing a traveler would see.
const caseOf = turned => { const seen = new Map(); turned.filter(x => x.saved).forEach(x => { if (!seen.has(x.key)) seen.set(x.key, x.line); }); return [...seen.values()]; };
(async () => {
  const saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => ({ name: f.replace(/\.json$/, ''), saved: true, bucket: JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')) }));
  const odd = oddTrips(); let bad = 0; if (!odd) { log('NOT TESTED: the odd trips could not be made'); bad++; }
  const OFF = engine(null); OFF.MAIN_BY = null; const E = engine(null), trips = saved.concat(odd || []), off = new Map();
  if (E === OFF || E.MAIN_BY == null) { log('NOT TESTED: the rule could not be switched off in a copy of the engine'); process.exit(1); }
  for (const t of trips) { t.b = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places); try { off.set(t.name, plan(OFF, t.bucket)); } catch (e) {} }
  const tb = table(E); bad += tb.length; log(`1 TABLE     ${tb.length ? 'FAIL ' + tb.join('; ') : 'ok   the main sight is the must-see in town worth the most (none without a must-see), a day\'s turns are the rule\'s list, each the same stops, and the made-up turned days are read right (each way of paying named)'}`);
  const all = run(E, trips, off), cs = caseOf(all.turned); if (cs.length < 3 && !ONLY) bad++;
  log(`2 CASE      ${cs.length < 3 ? 'FAIL only ' + cs.length + ' day(s) of the saved trips are turned for their main sight: expected 3 or more' : 'ok   ' + cs.length + ' days of the saved trips, such as ' + cs.slice(0, 3).map(l => l.replace(/^\S+ day \d+ /, '')).join('; ')}`);
  log(`3 EVERY DAY ${all.n.days} days the app orders, of ${saved.length} saved and ${odd ? odd.length : 0} odd trips; ${all.n.main} have a main sight in town, ${all.turned.length} are turned for it, ${all.n.behind} still see it at 11:00 am or later behind another stop, ${all.n.tried} turns planned for those; ${all.n.other} days are not read (other stops than with the rule switched off, or the plain order planned as the traveler's own keeps other stops)`);
  if (LIST) all.turned.forEach(x => log('       ' + x.line));
  if (all.fails.length) { bad += all.fails.length; log(`FAIL ${all.fails.length}:`); all.fails.slice(0, 14).forEach(f => log('       ' + f)); }
  else log('ok   no turn left that sees the main sight an hour earlier for nothing, and no turn taken that pays for it');
  if (!all.turned.length) { bad++; log('NOT TESTED: no day is turned in these trips, so (b) read nothing'); }
  // 4: each planted copy of the engine must fail the same reading.
  for (const [name, from, to] of ONLY ? [] : PLANTS.filter(p => !WORDS || WORDS.split(',').some(w => p[0].includes(w)))) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'hour-src-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
    const f = path.join(tmp, 'src', 'engine', '70-day.js'), txt = fs.readFileSync(f, 'utf8');
    if (txt.split(from).length !== 2) { log(`NOT TESTED 4 planted (${name}): the rule's text is not in the engine once (update this check)`); bad++; fs.rmSync(tmp, { recursive: true, force: true }); continue; }
    fs.writeFileSync(f, txt.replace(from, to)); const M = engine(path.join(tmp, 'src')); fs.rmSync(tmp, { recursive: true, force: true });
    let m = table(M), by = 'table'; if (!m.length) { const r = run(M, trips, off, { quick: true }), k = caseOf(r.turned); m = r.fails; by = 'every day'; if (!m.length && k.length < 3) { m = ['only ' + k.length + ' day(s) of the saved trips are turned for their main sight']; by = 'case'; } }
    if (m.length) log(`4 PLANTED   caught (${by}): ${name}: ${m.length} failure(s) (${m[0].slice(0, 130)}...)`);
    else { bad++; log(`4 PLANTED   MISSED: ${name}: the check found nothing`); } }
  engine(null);
  log(`right-hour-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
