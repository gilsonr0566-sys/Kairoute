// R-48: one short, true message per ride (Dec 7, Richard's Naples ship day, "Omg, really"). The ride back to the ship
// said, in a row: the times found so far only reach 9:50 am, the times near 4:18 pm aren't known yet, so it is planned
// by taxi until they are; then a second box, "Train 1 + 1 change isn't planned for this ride ... Your choice is saved and
// used whenever it can be"; then offered the 1 h 53 min train beside the 1 h 7 min taxi; and named the taxi "Walk to the
// road, then taxi". The class: what a ride says about itself.
//  1. Why a timetabled ride isn't planned at the time it is needed: one sentence, at most 22 words, true in every case
//     (a gap in the times, hours not read, times that stop earlier, nothing near), and never the search's own state.
//  2. The pick notice says the reason once; the ride's note doesn't say it again.
//  3. On a day with a time to be back, a way that would land after it is not offered (the page's window has no "hard").
//  4. A taxi that can't reach the door is named as a taxi first, with the walk where it really is.
// Each part also runs on a planted copy of the bug it stands for, which it must catch.
// Pure Node, no browser, no internet, no AI. Usage: node tools/beta2/ride-note-check.cjs
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const SRC = path.join(__dirname, '..', '..', 'src');
let fails = 0, oks = 0; const ok = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL ' + m); } };
const read = f => fs.readFileSync(path.join(SRC, f), 'utf8');
// The engine, loaded with optional replacements (a planted bug): { 'file.js': [from, to] }.
function engine(plant) {
  const ctx = vm.createContext({ console, Date, Math, JSON, Object, Array, Map, Set, Number, String, isFinite, isNaN, NaN, Infinity });
  for (const dir of ['engine', 'engine-data']) { const d = path.join(SRC, dir); if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d).filter(f => f.endsWith('.js')).sort()) { let s = fs.readFileSync(path.join(d, f), 'utf8');
      const p = plant && plant[f]; if (p) { if (!s.includes(p[0])) throw new Error('planted text not found in ' + f + ': ' + p[0].slice(0, 60)); s = s.replace(p[0], p[1]); }
      vm.runInContext(s, ctx, { filename: f }); } }
  return vm.runInContext('KEngine', ctx);
}
const BANNED = /found so far|aren't known|until they are|couldn't be read|jump from|likely missing|until those times|isn't planned for this ride|saved and used whenever/i;
const sentences = t => String(t || '').split(/(?<=[.!?])\s+(?=[A-Z])/).filter(Boolean);
// Part 1: every case of a timetabled ride with nothing confirmed near the time, back to the ship, with and without a taxi.
function part1(E) { const bad = [];
  const O = { lat: 32.82, lng: 35.0, name: 'Pier' }, S = { id: 's', lat: 31.78, lng: 35.23, name: 'Sight', minutes: 60 }, Z = Object.assign({}, O, { id: 'ship', backToShip: true });
  const D = ts => ts.map(t => ({ t, lead: 5, dur: 100 }));
  for (const kind of ['train', 'bus', 'ferry', 'metro']) for (const taxi of [true, false]) for (const [cas, deps, partial] of [
    ['none', D([1080, 1110]), false], ['short', D([372, 450, 590]), false], ['partial', D([700, 840, 1080]), true], ['gap', D([780, 810, 840, 870, 1080, 1110, 1140]), false]]) {
    const mk = () => ({ mode: 'transit', kind, how: kind[0].toUpperCase() + kind.slice(1) + ' 1 + 1 change', min: 113, source: 'timetable',
      ans: { id: kind + '|1', label: 'L', deps, every: kind === 'bus' ? 0 : 30, access: { min: 5 }, partial },
      options: [{ id: kind, kind, how: 'L', min: 113, source: 'timetable' }].concat(taxi ? [{ id: 'taxi', kind: 'taxi', how: 'Taxi or car', min: 67, source: 'estimate' }] : []) });
    const win = { head: [S], tail: [Z], start: 958, endBy: 1185, hard: true, notes: [] };
    const r = E.walkDay([], win, mk, null).items.filter(x => x.t === 'ride').pop() || {}, note = String(r.note || ''), ss = sentences(note);
    const words = note.split(/\s+/).filter(Boolean).length, tag = kind + '/' + cas + (taxi ? '/taxi' : '/no taxi');
    if (taxi && r.kind !== 'taxi') bad.push(tag + ': not planned by taxi (ship safety)');
    if (!taxi && !r.noRun) bad.push(tag + ': ride not marked as not running');
    if (ss.length !== 1) bad.push(tag + ': ' + ss.length + ' sentences: ' + note);
    if (words > 22) bad.push(tag + ': ' + words + ' words: ' + note);
    if (BANNED.test(note)) bad.push(tag + ': says the search\'s state: ' + note);
    if (!/confirmed near \d+:\d\d [ap]m/.test(note)) bad.push(tag + ': doesn\'t name the time it is needed: ' + note); }
  return bad; }
// Part 1b: the way back is checked at the time the traveler is told to leave (back-by less the ride), not only when the
// last stop ends: a line known to run until 2 pm, the last stop done at 1:14 pm, back by 5:45 pm (the screens fill the gap
// with free time and say "leave by" about 4:01 pm).
function part1b(E) { const bad = [];
  const O = { lat: 32.82, lng: 35.0, name: 'Pier' }, S = { id: 's', lat: 31.78, lng: 35.23, name: 'Sight', minutes: 60 }, Z = Object.assign({}, O, { id: 'ship', backToShip: true });
  const deps = []; for (let t = 365; t <= 840; t += 30) deps.push({ t, lead: 5, dur: 90 });
  const mk = () => ({ mode: 'transit', kind: 'train', how: 'Train 1', min: 104, source: 'timetable', ans: { id: 'train|1', label: 'Train 1', deps, every: 30, access: { min: 5 } },
    options: [{ id: 'train', kind: 'train', how: 'Train 1', min: 104, source: 'timetable' }, { id: 'taxi', kind: 'taxi', how: 'Taxi or car', min: 90, source: 'estimate' }] });
  const r = E.walkDay([], { head: [S], tail: [Z], start: 794, endBy: 1065, hard: true, notes: [] }, mk, null).items.filter(x => x.t === 'ride').pop() || {};
  if (r.kind !== 'taxi') bad.push('a train known only until 2 pm is planned as the way back with "leave by" about 4:01 pm (' + r.kind + ')');
  else if (!/near 4:01 pm/.test(r.note || '')) bad.push('the reason doesn\'t name the time the traveler is told to leave: ' + r.note);
  // A train with a listed departure after the last stop that lands in time (R-49: timed by that real departure).
  const ok2 = E.walkDay([], { head: [S], tail: [Z], start: 700, endBy: 900, hard: true, notes: [] }, mk, null).items.filter(x => x.t === 'ride').pop() || {};
  if (ok2.kind !== 'train') bad.push('a train that runs near both times is refused (' + ok2.kind + ')');
  return bad; }
// Part 2: the page's pick notice and the ride's note (static: the page code needs a browser).
function part2(main) { const bad = [];
  const sw = (main.match(/function switchRide[\s\S]*?\n}\n/) || [''])[0], rd = (main.match(/function rideDetail[\s\S]*?\n}\n/) || [''])[0];
  if (!sw) bad.push('switchRide not found'); if (!rd) bad.push('rideDetail not found');
  if (BANNED.test(sw)) bad.push('the pick notice still says the search\'s state or "saved and used whenever"');
  if (!/You picked \$\{esc\(label\(val\)\)\}\. \$\{used\.leg\.swapWhy \? esc\(used\.leg\.swapWhy\)/.test(sw)) bad.push('the pick notice doesn\'t give the ride\'s own reason, once');
  // Dec 9 AI read of Richard's Rome day: a metro ride across the city and the ride back to Civitavecchia said "more ways to
  // go, a boat among them, may appear". A ride's waiting line never promises a boat it knows nothing of (R-48: true words).
  const ex = (main.match(/function rideExtra[\s\S]*?\n}\n/) || [''])[0]; if (!ex) bad.push('rideExtra not found'); else if (/a boat among them/.test(ex)) bad.push('a ride still waiting for its timetables says a boat may come, on land as well');
  if (!/replace\(leg\.swapWhy, ""\)/.test(rd) || !/rideExtra\(own\)/.test(rd)) bad.push('the ride\'s note repeats the reason the notice gives');
  return bad; }
// Part 3: the way back offers no ride that lands after the time to be back.
function part3(z, main) { const bad = [];
  const m = z.match(/const hardDay = ([^;]+);[\s\S]{0,200}?const inTime = o => !\((\w+) && leave/);
  if (!m) bad.push('the too-late filter on the way back isn\'t found');
  else { if (!/KEngine\.hardEnd\(d\.type\)/.test(m[1])) bad.push('the too-late filter doesn\'t read the day\'s type (the page window has no "hard")'); if (m[2] !== 'hardDay') bad.push('the too-late filter reads ' + m[2] + ', not the day\'s type'); }
  if (!/ownBy = o => hardDay[^\n]*\{ leaveBy: ep\.endBy - o\.min \}/.test(z) || !/ownBy\(o\)\)\)/.test(z)) bad.push('a slower way back carries no leave-by of its own');
  if (!/KEngine\.fin\(c\.leaveBy\) \? " · leave by " \+ fmt\(c\.leaveBy\)/.test(main)) bad.push('the ride chip doesn\'t show a way\'s own leave-by');
  return bad; }
// Part 4: a taxi that can't reach the door.
function part4(E) { const bad = [];
  for (const [a, b, want] of [[12, 0, /^Taxi, after a 12-min walk to the road$/], [0, 8, /^Taxi, then a 8-min walk$/], [5, 6, /^Taxi, with a walk of about 5 min to the road and 6 min at the end$/]]) {
    const h = E.roadTaxiHow(a, b); if (!want.test(h || '')) bad.push('walk ' + a + '/' + b + ': "' + h + '"'); }
  const tr = E.makeTravel({ walk: 'low' }, {}), v = tr.estimate({ lat: 45.434, lng: 12.338 }, { lat: 45.48, lng: 12.36, roadGap: 1500 }), tx = (v.options || [v]).find(o => o.kind === 'taxi');
  if (!tx || !/^Taxi, then a \d+-min walk$/.test(tx.how)) bad.push('a taxi to a stop far from the road: "' + (tx && tx.how) + '" (the walk is at the end)');
  return bad; }

const main = read('main.js'), z = read('features/zz-engine2.js');
const parts = [['1 one short true reason', () => part1(engine())], ['1b checked at the leave-by', () => part1b(engine())], ['2 said once', () => part2(main)], ['3 no too-late way offered', () => part3(z, main)], ['4 taxi named first', () => part4(engine())]];
for (const [n, f] of parts) { const b = f(); ok(!b.length, 'part ' + n + ':\n  ' + b.slice(0, 6).join('\n  ')); if (!b.length) console.log('ok   part ' + n); }
// Planted bugs: each must be caught by its part.
const PLANTS = [
  ['a waiting ride that promises a boat on land', () => part2(main.replace('more ways to go may appear', 'more ways to go, a boat among them, may appear'))],
  ['the 30-word "times found so far ... aren\'t known yet ... until they are" note', () => part1(engine({ '10-travel.js': ['return taxi ? "Planned by taxi: " + near', 'return taxi ? "The times found so far for this line only reach earlier hours; the times near " + E.clock(at) + " aren\'t known yet, so this ride is planned by taxi until they are: " + near'] }))],
  ['the way back checked only when the last stop ends', () => part1b(engine({ '90-timeline.js': ['atLate = lateAt == null ||', 'atLate = true ||'] }))],
  ['a reason in two sentences', () => part1(engine({ '10-travel.js': ['+ (nx != null ? " (the next one known leaves about " + E.clock(nx) + ")" : "") + "."', '+ ". The timetable was checked."'] }))],
  ['the notice\'s "isn\'t planned for this ride ... saved and used whenever"', () => part2(main.replace(/`You picked \$\{esc\(label\(val\)\)\}\. /, '`${esc(label(val))} isn\'t planned for this ride. Your choice is saved and used whenever it can be. '))],
  ['the reason said twice (note not trimmed)', () => part2(main.replace('rideExtra(own)', 'rideExtra(leg)'))],
  ['the too-late filter on the page window\'s missing "hard"', () => part3(z.replace('const inTime = o => !(hardDay && leave', 'const inTime = o => !(w.hard && leave'), main)],
  ['a slower way back with no leave-by of its own', () => part3(z.replace(', ownBy(o)))', '))'), main)],
  ['"Walk to the road, then taxi" for a walk at the end', () => part4(engine({ '10-travel.js': ['E.roadTaxiHow = (wa, wb) =>', 'E.roadTaxiHow = (wa, wb) => "Walk to the road, then taxi" ||'] }))],
];
for (const [n, f] of PLANTS) { let b; try { b = f(); } catch (e) { b = ['threw: ' + e.message]; } ok(b.length > 0, 'planted bug not caught: ' + n); if (b.length) console.log('ok   planted, caught: ' + n); }
console.log(`\n${oks} checks passed, ${fails} failed`); process.exit(fails ? 1 : 0);
