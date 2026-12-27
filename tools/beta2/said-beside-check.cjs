// A sight left out for time is said beside the day the traveler is shown, never beside a draft of that day (rule R-62;
// Dec 22 2026, found reading the reasons against the days they stand on). The day planner gives sights up one at a time
// from a day that still holds others (the longest first, then the next; the try back; a sight left out for its wait),
// and each reason was counted at the moment its sight came off: on 342 test trips 832 of the 1,486 times left that the
// reasons named were not the free time of the day shown ("today's other stops already fill the time until 12:30 pm" on a
// day done at 12:12 pm, "runs 29 h 5 min past 7:00 pm" of a day 25 min short), and 9 sights that fit the day as it
// ended were left out of it (a cathedral in Madrid that fits with the park first, at sunrise). Dec 23: the first fix said
// a 45-minute visit "needs about 10 min (the visit and the rides to it and on)" of a stop that fills the day's waits
// (89 reasons), and 48 of 51 sentences of a sight moved to another day said "today's other stops" of that other day.
// The planner (src/engine/70-day.js, the last pass of fitDayOnce) tells every stop given up for time again beside the
// day's final stops: one that fits comes back, a far one is told by what its visit and rides add at its best place in the
// day's own order, a near one is timed in full; 95-plan.js says a moved sight's reason of the day it names. A day with
// one more stop is timed both ordered again from the cheapest route and ordered again from the day's own order with the
// stop in its best place, whichever costs the day less and says no worse of the stop (E163, Dec 26 2026: ordered again,
// a leaving day in Hamburg started at a church planned from 9:00 am and waited there 1 h 53 min, and a 10-minute bridge
// "needs about 2 h 5 min (the visit and the rides to it and on, and 1 h 55 min more waiting in the day)", where in the
// day's own order only that church is then reached too late; Casa Amatller, beside Casa Batlló, was left out of a port
// day it fits).
// The rule, read on finished plans:
//   1 DAYS    every saved trip and the odd trips (tools/beta2/odd-trips.cjs, seed 1), every day, every reason it shows:
//             its left-out sights' reasons, its "Not planned today" notes, and the sentence of a sight moved to another
//             day (read with that day's plan):
//             a "only Y is left before T": Y is the day's free time (T less the end of the day, to the minute or down to
//               5 min), and more than 0;
//             b "already fill the time until T": the day has less than 5 min left before T;
//             c "it adds ..., and Y is left before T": Y is the day's free time, to the minute;
//             d "needs about X (the visit and the rides to it and on)": X is more than the time left it names, and never
//               less than the sight's visit (the least the planner gives it: a walk with stops of its own, a town walk);
//               the waiting it holds is said in it, "..., and N more waiting in the day)" never more than X less the
//               visit, and "..., and waiting until it opens at T)" (for daylight, until T; until the hour it is planned
//               from when its hours are not confirmed) only at an hour its hours that day open at (E162, Dec 26 2026);
//             e "would run today's plan N past T": N is more than 0 and less than a day, and for a sight the app chose no more than its
//               visit less the day's free time (a stop that fills the day's waits adds less than its own visit);
//             f a traveler's own pick is never "would still fit" (it would be planned), and "didn't fit" is never said
//               with "would still fit";
//             g a sentence said of another day says "that day", never "today";
//             i "today's other stops" (or that day's) only of a day with a stop or a meal; on a day of rides and fixed
//               steps alone the time left is said plainly, "only Y is left before T", "no time is left before T" (Dec 24:
//               a night arrival, a taxi and a check-in, said its "other stops already fill the time"; 221 notes on 79 days);
//             h no reason has a number the planner could not count (Infinity, NaN, undefined);
//             j a sight its hours keep out of the day wherever it goes is never said as a matter of time ("needs about",
//               "already fill", "only ... is left", "would run ... past", "would still fit", "fits in today's free time
//               only"): reached at the day's start, or at the end of its fixed steps (a flight in, a check-in), with the
//               shortest visit the day could give it (a traveler's own pick its visit; any other sight 25 min, the least
//               the planner cuts one to), it is past the last moment its hours allow, its last entry or its closing less
//               the visit. "can't be seen today, even as the day's first stop: it is reached N ..." is said only of a
//               sight with hours that day that is not a stop of the day, N no less than that start makes it (Dec 26
//               2026: on a day from 5:00 pm, a cemetery that closes at 5:30 pm "needs about 1 h 5 min (the visit and the
//               rides to it and on), and today's other stops already fill the time until 7:30 pm"). Nor one that opens
//               too late for the day wherever it goes: from the first hour it opens after the day's start (or the end
//               of its fixed steps), its shortest visit and the day's own steps after its last stop (its fixed steps
//               there, bags to collect, a car to return, and the rides between them and to the day's end) end more than
//               5 min past the day's end, whatever the ride to it. "can't be seen today, even as the day's first stop:
//               it opens at T (reopens at T after a break; is seen in daylight from sunrise at T; is planned from T, its
//               hours not confirmed), and with it today's plan runs at least N past E" is said only of a sight with hours
//               that day that is not a stop of the day, T an hour they open at after the day's start (the first of the
//               day for "opens", a later one for "reopens"), N no less than that hour makes it (E162, Dec 26 2026: on a
//               leaving day from 7:00 am with the airport to reach by 10:00 am, a palace planned from 9:00 am "needs
//               about 3 h 10 min (the visit and the rides to it and on)", 1 h 53 min of them the wait for its door; 115
//               of 421 such reasons on 342 test trips held 5 min or more of waiting). Its hours are the day's facts as
//               the planner reads them (tools/beta2/sight-facts.cjs, as the hours-said check reads them).
//             k a sight said to fit in the day's free time only with stops reached too late names each stop it says is
//               reached too late once, each a sight of the day, each with how late, "(N min late)", N more than 0 and
//               less than a day; the sight itself only first, by its own limit, "whatever the order", never as one of
//               the other stops after "only if" (E171, Dec 27 2026: the reason named the first stop late only; 71 of
//               268 such reasons on the saved and 300 odd test trips had 2 to 4 stops late, and on 10 shown on 7 days
//               the sight itself was late too and not said). Read with tools/beta2/late-said.cjs.
//   2 TABLE   kept trips (tools/beta2/said-beside-cases/), each the day where one part of it went wrong, planned as kept.
//   3 PLANTED copies of the planner with one part of the rule taken out: the check must fail on each (else it is blind).
// What it cannot see: how late a stop would be reached with the sight, and how little margin it would leave, are the
// planner's own timing of the day with the sight in it, and no check times that day again; so a late stop left out of
// a reason (k) is seen only on the kept days of the table and by the plan ledger. And the try back's own reason is told
// again by the last pass before any plan shows it (the two use one sentence, lateSay in 70-day.js). The plan ledger
// (tools/truth/plan-ledger.cjs) pins those words on every saved and odd trip: a copy that reused the try back's timing
// of other stops changed 17 reasons on 8 odd days of 342 trips, none of the numbers read here, and the ledger failed on
// each of the 8 days (Dec 23).
// Usage: node tools/beta2/said-beside-check.cjs [--n 300] [--pn 40 (odd trips the planted copies are read on)]
//        [--trips odd-trips.json] [--only name,name] [--plants k,k]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus'), CASES = path.join(__dirname, 'said-beside-cases');
const { factsOf, hoursOf } = require('./sight-facts.cjs'), { lateParts } = require('./late-said.cjs');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 300), PN = +arg('pn', 40), TRIPS = arg('trips', ''), ONLY = (arg('only', '') || '').split(',').filter(Boolean), JUST = (arg('plants', '') || '').split(',').filter(Boolean).map(Number);
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const log = s => console.log(s);
const DAY = path.join('engine', '70-day.js'), PLAN = path.join('engine', '95-plan.js');
// Planted copies: [name, file, [[text in the planner, what it becomes], ...]]. Each must make the check fail.
const HARNESS = 'tools/beta2/engine.cjs'; // (a plant in the test harness, not the engine)
const PLANTS = [
  ['no last pass: each reason as counted when its sight came off', DAY, [['for (let pass = 0; pass < 3; pass++) {', 'for (let pass = 0; pass < 0; pass++) {']]],
  ['no take back: a sight that fits the final day stays out', DAY, [['{ back = { x, next, c1 }; break; }', '{ tell(x, sayBeside(win, cur, c1, x.stop, ctx)); continue; }']]],
  ['a far sight not told again', DAY, [['if (say) { x.why = "didn\'t fit in the time"; x.needs = say; x.fitsNow = false; continue; }', 'if (say) continue;']]],
  ['every sight told the far way (no room for the day\'s waits and lunch)', DAY, [['xr - left > room + 15', 'xr > left']]],
  ['the time left rounded up', DAY, [['"only ") + hmBy(leftMin, close ? exact : down)', '"only ") + hmBy(leftMin, close ? exact : up5)']]],
  ['a stop that fills the day\'s waits said as what it needs', DAY, [['    if (t && c1.r.end - c0.r.end < (add.minutes || 0)) return { kind: "over", say: "would run today\'s plan " + hmBy(c1.r.end - win.endBy, up5) + " past " + E.clock(win.endBy) };\n', '']]],
  ['a far sight said with its rides only, less than its visit', DAY, [['cur.r.end + Math.max(xr, x.stop.minutes || 0)', 'cur.r.end + xr']]],
  ['a moved sight said with "today" of the day it names', PLAN, [['" (it " + thatDay(qw) + ")"', '" (it " + qw + ")"']]],
  ['the day\'s other stops named of a day with none', DAY, [['const hasOthers = r => !!(r && r.items && r.items.some(x => x.t === "stop" || x.t === "meal"));', 'const hasOthers = r => true;']]],
  // (Dec 26 2026: a sight its hours keep out of the day wherever it goes, told as a matter of the day's other stops)
  ['a sight its hours keep out of the day said as a matter of time', DAY, [['const shutOut = (s, win, ctx) => { const sd', 'const shutOut = (s, win, ctx) => { return null; const sd']]],
  ['a first stop counted from the day\'s start, before its fixed steps (a flight in, a check-in)', DAY, [['const t = it && E.fin(it.at) ? it.at - (it.wait || 0) : null;', 'const t = win.start + ctx.tr.min(win.head[win.head.length - 1], s);']]],
  // (Dec 26 2026, E162: a sight that opens too late for the day; the waiting a sight's time holds)
  ['a sight that opens too late for the day said as a matter of time', DAY, [['if (!E.fin(o) || !(o > from) || !(by > (win.hard || win.strict ? 0 : 5))) return null;', 'return null;']]],
  ['the hour it opens after a break said as the hour it first opens', DAY, [['(again ? "reopens at " + E.clock(o) : E.opensSaid(sd, o))', 'E.opensSaid(sd, o)']]],
  ['the waiting a sight\'s time holds not said', DAY, [['const more = waitIn(c1) - waitIn(c0); if (!(more >= 5)) return "";', 'return "";']]],
  ['the hour a sight is waited for said as the time it is reached', DAY, [['", and waiting until it opens at " + E.clock(it.at)', '", and waiting until it opens at " + E.clock(it.at - (it.wait || 0))']]],
  // (Dec 26 2026, E163: a day ordered again around one more stop, worse than the day's own order with that stop in it)
  ['a day with one more stop only ordered again from the cheapest route', DAY, [['c = orBetter(c, inOwn(next, win, ctx, cur, x.stop), x.stop, cur, win);', ''], ['orBetter(arrange(next, win, ctx), inOwn(next, win, ctx, c0, add), add, c0, win)', 'arrange(next, win, ctx)']]],
  ['the day\'s own order handed to the ordering but not started from', DAY, [['    if (start) order = start;', '    if (false) order = start;']]],
  ['a sight taken back in the day\'s own order with no time for the lunch the day had', DAY, [[' && !(o.noLunch === "time" && c0 && c0.noLunch !== "time" && !o.r.over && !o.r.late && !(win.hard && win.endBy - o.r.end < E.FILL_MARGIN))', '']]],
  ['a sight said late "whatever the order" where the order made again has it in time', DAY, [[' && !(lateBy(o, add) > lateBy(c, add) && !c.r.over)', '']]],
  ['a day taken later at its doors, by minutes, than one as late by stops and as far over', DAY, [[' && !(o.r.over === c.r.over && o.r.late === c.r.late && lateMin(o) > lateMin(c))', '']]],
  // (Dec 24, E136: the test harness, tools/beta2/engine.cjs, plans a kept day with the facts it was kept with)
  ['a kept day planned with its hours read again for its date, no longer the day it was kept for', HARNESS, [['if (b.keptFacts || ', 'if (']]],
  // (Dec 27 2026, E171: a sight said to fit only with stops reached too late names every one, the sight itself first)
  ['a sight said to fit only if the first stop late is reached too late, the other stops late not said (the sight itself neither)', DAY, [['c.r.items.filter(y => y.t === "stop" && y.late > 0) : [];', 'c.r.items.filter(y => y.t === "stop" && y.late > 0).slice(0, 1) : [];']]],
  ['the sight itself, late after another stop late, said as one of the other stops', DAY, [['me = Ls.find(L => String(L.id) === String(add.id)) || null;', 'me = String(Ls[0].id) === String(add.id) ? Ls[0] : null;']]],
];
// An engine loaded from a copy of src/ (none: the planner as it is).
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('./engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
const copies = [];
function copyWith(file, swaps) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'said-beside-src-')); copies.push(tmp); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
  const f = path.join(tmp, 'src', file); let txt = fs.readFileSync(f, 'utf8'), missing = 0;
  for (const [from, to] of swaps) { if (txt.split(from).length !== 2) { missing++; continue; } txt = txt.replace(from, () => to); }
  fs.writeFileSync(f, txt); return { src: path.join(tmp, 'src'), missing }; }
// The test harness planted in a copy beside it, loading the engine as it is.
function harnessWith(swaps) { const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'said-beside-harness-')); copies.push(tmp); let txt = fs.readFileSync(path.join(__dirname, 'engine.cjs'), 'utf8'), missing = 0;
  for (const [from, to] of swaps) { if (txt.split(from).length !== 2) { missing++; continue; } txt = txt.replace(from, () => to); }
  const f = path.join(tmp, 'engine.cjs'); fs.writeFileSync(f, txt); fs.copyFileSync(path.join(__dirname, 'place-country.cjs'), path.join(tmp, 'place-country.cjs')); return { harness: f, missing }; }
function harnessEngine(f) { delete require.cache[f]; const was = process.env.ENGINE_SRC; process.env.ENGINE_SRC = path.join(ROOT, 'src');
  try { return require(f); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
// The words, as the planner writes them (a moved sight's reason says "that day's").
const DUR = '((?:\\d+ h)?\\s*(?:\\d+ min)?)', CLK = '(\\d{1,2}:\\d\\d [ap]m)', WHOSE = "(?:today's|that day's)";
const RE = { only: new RegExp('(?:with ' + WHOSE + ' other stops )?only ' + DUR + ' is left before ' + CLK), fill: new RegExp('(?:' + WHOSE + ' other stops already fill the time until|no time is left before) ' + CLK),
  fits: new RegExp('\\(it adds (?:about ' + DUR + '|no time) to the day, and ' + DUR + ' is left before ' + CLK + '\\)'), needs: new RegExp('needs about ' + DUR + ' \\(the visit and the rides to it and on(?:, and (?:' + DUR + ' more waiting in the day|waiting until it opens at ' + CLK + '|waiting for daylight, until ' + CLK + '|waiting until ' + CLK + ', the hour it is planned from, its opening hours not confirmed))?\\)'),
  over: new RegExp('would run ' + WHOSE + ' plan ' + DUR + ' past ' + CLK), late: new RegExp('^fits in ' + WHOSE + ' free time only '),
  shut: new RegExp("can't be seen (?:today|that day), even as the day's first stop: it is reached " + DUR + ' (?:too late|after its last entry)'),
  shutOpen: new RegExp("can't be seen (?:today|that day), even as the day's first stop: it (opens at|reopens at|is seen in daylight from sunrise at|is planned from) " + CLK + "(?: \\(its opening hours are not confirmed\\))?, and with it " + WHOSE + ' plan runs at least ' + DUR + ' past ' + CLK) };
const clockOf = s => { const m = /^(\d{1,2}):(\d\d) ([ap]m)$/.exec(s); return m ? (+m[1] % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2] : NaN; };
const minsOf = s => { const m = /^(?:(\d+) h)?\s*(?:(\d+) min)?$/.exec(String(s).trim()); return m && (m[1] || m[2]) ? (+m[1] || 0) * 60 + (+m[2] || 0) : NaN; };
const down5 = m => Math.floor(m / 5) * 5;
// The free time before T on a day that ends at end (minutes; a day can end after midnight, and T be said on the clock).
const freeBefore = (T, end) => { let l = T - end; while (l < -720) l += 1440; while (l > 1440) l -= 1440; return l; };
// The visit the planner can give a sight, least and most: a walk or area with stops of its own is shortened to what is
// left of it beside them (never under 30 min), a town walked between its picks to its walk, a town out for the day to
// half its time before it is given up, a locked day's visit to its locked length; a traveler's pick can be longer than the guide's visit (what is folded into it), the app's own never.
function visitsOf(E, b) { const least = new Map(), most = new Map();
  for (const c of Object.values(b.cities || {})) { const all = [].concat(c.sites || [], c.farther || []).filter(s => s && s.id != null), g = E.makeGroups(all);
    for (const s of all) { const v = s.minutes || 60, own = (g.members.get(String(s.id)) || []).length, k = String(s.id);
      const half = s.far && E.has(s, 'day-trip') && v >= 90 ? Math.round(v / 2 / 15) * 15 : v; // (a town out for the day shrinks to half before it is given up)
      least.set(k, Math.min(least.has(k) ? least.get(k) : Infinity, v, own ? 30 : v, s.townWalk && s.townWalk < v ? s.townWalk : v, half)); most.set(k, Math.max(most.has(k) ? most.get(k) : 0, v)); } }
  const lockedOf = (k, d) => { const lk = d && d.pinned && d.locked && d.locked.mins && d.locked.mins[k]; return Array.isArray(lk) && E.fin(lk[0]) && lk[0] > 0 ? lk[0] : null; };
  return { least: (id, d) => { const k = String(id); if (!least.has(k)) return null; const l = lockedOf(k, d); return l != null ? Math.min(least.get(k), l) : least.get(k); },
    most: (id, d, pick) => { const k = String(id); return pick || !most.has(k) ? null : most.get(k); } }; }
// Every reason the plans show, each with the plan of the day it was counted beside.
function reasons(E, b, P) { const out = [];
  P.forEach((p, i) => { if (!p || p.error || !p.items) return; const d = b.days[i] || {}, picked = new Set((d.selected || []).map(String));
    const names = new Map(); for (const c of Object.values(E.citiesFor(b, i) || {})) for (const s of [].concat(c.sites || [], c.farther || [])) if (s && s.name && !names.has(s.name)) names.set(s.name, s.id);
    for (const [id, w] of Object.entries(p.dropWhy || {})) out.push({ i, ref: i, id, pick: picked.has(String(id)), text: String(w) });
    for (const L of p.explain || []) { const m = /^Not planned today: (.+?) (needs about|with it,|would still fit|fits in |can't be seen )/.exec(L); if (!m) continue;
      const id = names.has(m[1]) ? names.get(m[1]) : null; out.push({ i, ref: i, id, pick: id != null && picked.has(String(id)), text: L.slice(('Not planned today: ' + m[1] + ' ').length) }); }
    for (const mo of p.movedOut || []) { const w = String(mo.say || ''), k = w.indexOf(' (it '); if (k < 0) continue;
      out.push({ i, ref: mo.to, id: mo.id, pick: true, moved: true, whole: w, text: w.slice(k + 5, w.lastIndexOf(')')) }); } });
  return out; }
// j: the hours of a reason's sight on the day the reason names, and the start a first stop that day is reached at the
// earliest: the day's own start, or the end of its fixed steps before any stop (a flight in, a check-in; the day's own
// start when its start was moved later for a door, as all of its steps then were). null: nothing to read; noHours: the
// sight has no hours that day (open at any hour, a place in the open with no sun's hours known).
function keptOut(E, b, P, r, visit) {
  const q = P[r.ref], d = b.days[r.ref]; if (!q || !q.items || !d || r.id == null || !E.fin(q.start)) return null;
  const city = (b.cities || {})[d.city]; if (!city) return null;
  const s = [].concat(city.sites || [], city.farther || []).find(x => x && String(x.id) === String(r.id)), least = s ? visit.least(r.id, d) : null; if (!s || least == null) return null;
  const oh = hoursOf(factsOf(E, E.fin(d.offset) ? E.withDaylight(d, city) : d, s)); if (!oh) return { noHours: true };
  const v = r.pick && !r.moved ? least : Math.min(least, 25), need = Math.max(15, v);
  const dead = Math.max(...oh.spans.map(([, e]) => Math.min(oh.last != null && oh.last <= e ? oh.last : Infinity, e - need)));
  const fixed = (q.head || []).length - 1; let from = q.start;
  if (fixed > 0 && !q.lateStart) { let k = 0; for (const x of q.items) if (x.t === 'fixed' && ++k === fixed) { if (E.fin(x.at)) from = Math.max(from, x.at + (x.min || 0)); break; } }
  // (E162: the first hour it opens after that start with time for the visit, and how far past the day's end the visit
  // from then and the day's own steps after its last stop run, rides to it and on not counted)
  const open = oh.spans.map(([a, e]) => [Math.max(from, a), Math.min(oh.last != null && oh.last <= e ? oh.last : Infinity, e - need)]).filter(([a, e]) => a <= e).map(([a]) => a);
  const o = open.length ? Math.min(...open) : null, by = o != null && E.fin(q.endBy) ? o + v + stepsAfter(q) - q.endBy : null, opensLate = o != null && o > from && by > 5;
  return { dead, from, out: from > dead || opensLate, opensLate, o, by, spans: oh.spans };
}
// The day's own steps after its last stop: its fixed steps there (bags to collect, a car to return) and the rides
// between them and to the day's end, as the day shows them (the ride from the last stop to the first of them not counted).
function stepsAfter(q) { const its = q.items || [], end = its.findIndex(x => x.t === 'end'), f0 = its.findIndex((x, k) => x.t === 'fixed' && !x.head && (end < 0 || k < end) && !its.slice(k + 1, end < 0 ? its.length : end).some(y => y.t === 'stop' || y.t === 'meal'));
  return f0 < 0 ? 0 : its.slice(f0, end < 0 ? its.length : end).reduce((a, x) => a + (x.t === 'fixed' || x.t === 'ride' ? x.min || 0 : 0), 0); }
const atLeast = m => m < 5 ? Math.max(1, Math.floor(m)) : Math.floor(m / 5) * 5;
// The rule on one trip's plans: [failures], and what was read.
function readTrip(E, name, b, P, seen) { const namesAt = new Map(), namesOf = i => { if (!namesAt.has(i)) { const L = []; for (const c of Object.values(E.citiesFor(b, i) || {})) for (const s of [].concat(c.sites || [], c.farther || [])) if (s && s.name) L.push([String(s.name).split(',')[0], s]); namesAt.set(i, L); } return namesAt.get(i); };
  const fails = [], visit = visitsOf(E, b), at = (r, s) => `${name} day ${r.i + 1}${r.moved ? ' (of day ' + (r.ref + 1) + ')' : ''}: ${s}: "${r.text.slice(0, 190)}"`;
  for (const r of reasons(E, b, P)) { const q = P[r.ref], endIt = q && q.items && q.items.find(x => x.t === 'end'), w = r.text; let m; seen.reasons++;
    if (/Infinity|NaN|undefined/.test(w)) { fails.push(at(r, 'a number the planner could not count')); continue; }
    if (r.moved) { seen.moved++; if (/\btoday\b|today's/.test(w)) fails.push(at(r, 'said of another day as "today"'));
      if (/didn't fit/.test(r.whole) && /^would still fit/.test(w)) fails.push(at(r, '"didn\'t fit" with "would still fit"')); }
    if (r.pick && /^would still fit/.test(w)) fails.push(at(r, 'a traveler\'s own pick said to fit, and left out'));
    // j: never a matter of time of a sight its hours keep out of the day; its hours, as they are, of one they do
    const ko = keptOut(E, b, P, r, visit);
    { const timed = RE.only.test(w) || RE.fill.test(w) || RE.fits.test(w) || RE.needs.test(w) || RE.over.test(w) || RE.late.test(w);
      if (ko && !ko.noHours && timed) { seen.timeHours++; if (ko.out) fails.push(at(r, ko.from > ko.dead ? `said as a matter of time, but its hours keep it out of the day wherever it goes: reached at ${E.clock(ko.from)}, it is past ${E.clock(ko.dead)}, the last moment they allow its visit`
        : `said as a matter of time, but it opens too late for the day wherever it goes: from ${E.clock(ko.o)}, its shortest visit and the day's own steps after its last stop run ${Math.round(ko.by)} min past ${E.clock(q.endBy)}`)); }
      if ((m = RE.shutOpen.exec(w))) { seen.shut++; seen.shutOpen++; const t = clockOf(m[2]), n = minsOf(m[3]), first = ko && ko.spans ? Math.min(...ko.spans.map(([a]) => a)) : null;
        if (q && q.items && q.items.some(x => x.t === 'stop' && String(x.id) === String(r.id))) fails.push(at(r, 'said it can\'t be seen that day, and the day plans it'));
        if (ko && ko.noHours) fails.push(at(r, 'said it can\'t be seen for its hours, of a sight with no hours that day'));
        else if (ko) { if (!ko.spans.some(([a]) => a === t)) fails.push(at(r, `said it ${m[1]} ${m[2]}, not an hour its hours open at that day`));
          else if (!(t > ko.from)) fails.push(at(r, `said it ${m[1]} ${m[2]}, not after the day's start at ${E.clock(ko.from)}`));
          else if ((m[1] === 'reopens at') !== (t > first)) fails.push(at(r, `said it ${m[1]} ${m[2]}, and ${E.clock(first)} is the first hour it opens that day`));
          if (!(n > 0 && n < 1440)) fails.push(at(r, `runs ${n} min past`)); else if (ko.by > 0 && ko.o === t && n < atLeast(ko.by)) fails.push(at(r, `runs at least ${n} min past, less than the ${Math.round(ko.by)} min its opening at ${m[2]} makes it`)); } }
      if ((m = RE.shut.exec(w))) { seen.shut++; const n = minsOf(m[1]);
        if (q && q.items && q.items.some(x => x.t === 'stop' && String(x.id) === String(r.id))) fails.push(at(r, 'said it can\'t be seen that day, and the day plans it'));
        if (ko && ko.noHours) fails.push(at(r, 'said it can\'t be seen for its hours, of a sight with no hours that day'));
        else if (!(n > 0 && n < 1440)) fails.push(at(r, `reached ${n} min too late`));
        else if (ko && n + 1 < ko.from - ko.dead) fails.push(at(r, `reached ${n} min too late, less than the ${Math.round(ko.from - ko.dead)} min its start at ${E.clock(ko.from)} makes it`)); } }
    // k: a sight said to fit only with stops reached too late names each, once, with how late; itself only first (E171)
    { const lp = RE.late.test(w) ? lateParts(w, namesOf(r.ref)) : null;
      if (lp) { seen.late++; seen.lateStops += lp.stops.length; if (lp.own && lp.stops.length) seen.lateSelf++; if (lp.stops.length + (lp.own ? 1 : 0) > 1) seen.lateMulti++;
        const ids = lp.stops.map(x => String(x.site.id));
        if (lp.unknown) fails.push(at(r, 'names a stop reached too late that is not a sight of the day'));
        if (!lp.own && !lp.stops.length) fails.push(at(r, 'said to fit only with a stop reached too late, and names none'));
        if (new Set(ids).size !== ids.length) fails.push(at(r, 'names a stop reached too late twice'));
        if (r.id != null && ids.includes(String(r.id))) fails.push(at(r, 'names the sight itself as one of the other stops reached too late (its own limit is said first, "whatever the order")'));
        if (lp.own && !/, whatever the order\.?$/.test(lp.own)) fails.push(at(r, 'says the sight itself is reached too late, not "whatever the order", or with more after it than the stops it names'));
        for (const part of (lp.own ? [lp.own] : []).concat(lp.stops.map(x => x.text))) { const q2 = /\((\d+) min late\)/.exec(part); if (!q2 || !(+q2[1] > 0 && +q2[1] < 1440)) fails.push(at(r, `a stop said reached too late with no time late a day could hold: "${part.slice(0, 90)}"`)); } } }
    if (/\b(?:today's|that day's) other stops\b/.test(w)) { seen.others++; if (!(q && q.items && q.items.some(x => x.t === 'stop' || x.t === 'meal'))) fails.push(at(r, 'the day\'s other stops named of a day with no stop and no meal')); } else if (RE.only.test(w) || RE.fill.test(w)) seen.plain++;
    if (!RE.only.test(w) && !RE.fill.test(w) && !RE.fits.test(w) && !RE.over.test(w) && !RE.needs.test(w)) continue;
    if (!endIt || !E.fin(endIt.at)) { fails.push(at(r, 'numbers of a day with no end')); continue; }
    const end = endIt.at; let left = null; seen.timed++;
    if ((m = RE.only.exec(w))) { seen.only++; const y = minsOf(m[1]), l = freeBefore(clockOf(m[2]), end); left = y;
      if (!(y > 0 && (y === Math.round(l) || y === down5(l)))) fails.push(at(r, `the time left is not the day's: the day ends ${E.clock(end)}, ${Math.round(l)} min before ${m[2]}`)); }
    if ((m = RE.fill.exec(w))) { seen.fill++; const l = freeBefore(clockOf(m[1]), end); left = 0;
      if (!(down5(l) <= 0 || Math.round(l) <= 0)) fails.push(at(r, `the time is not filled: the day ends ${E.clock(end)}, ${Math.round(l)} min before ${m[1]}`)); }
    if ((m = RE.fits.exec(w))) { seen.fits++; const y = minsOf(m[2]), l = freeBefore(clockOf(m[3]), end);
      if (y !== Math.round(l)) fails.push(at(r, `the time left is not the day's: the day ends ${E.clock(end)}, ${Math.round(l)} min before ${m[3]}`)); }
    if ((m = RE.needs.exec(w))) { seen.needs++; const x = minsOf(m[1]), v = r.id != null ? visit.least(r.id, b.days[r.ref]) : null, wait = m[2] ? minsOf(m[2]) : null, until = m[3] || m[4] || m[5] || null;
      if (left != null && !(x > left)) fails.push(at(r, `needs ${x} min, no more than the ${left} min it says is left`));
      if (v != null) { seen.needsVisit++; if (x < v) fails.push(at(r, `needs ${x} min, less than its own ${v} min visit`)); }
      if (wait != null) { seen.waitMore++; if (!(wait >= 5) || (v != null && x + 5 < v + wait)) fails.push(at(r, `needs ${x} min with ${wait} min more waiting, less than its ${v} min visit and that waiting`)); }
      if (until) { seen.waitUntil++; if (ko && ko.noHours) fails.push(at(r, `said to wait until ${until}, of a sight with no hours that day`)); else if (ko && !ko.spans.some(([a]) => a === clockOf(until))) fails.push(at(r, `said to wait until ${until}, not an hour its hours open at that day`)); } }
    if ((m = RE.over.exec(w))) { seen.over++; const n = minsOf(m[1]), l = freeBefore(clockOf(m[2]), end), v = r.id != null ? visit.most(r.id, b.days[r.ref], r.pick) : null;
      if (!(n > 0 && n < 1440)) fails.push(at(r, `runs ${n} min past`));
      else if (v != null) { seen.overVisit++; if (n > v - l + 5) fails.push(at(r, `runs ${n} min past, more than its ${v} min visit less the ${Math.round(l)} min left`)); } } }
  return fails; }
const plan = (E, bucket) => { const b = E.applyPlaces(JSON.parse(JSON.stringify(bucket)), places); return { b, P: E.planTrip(b) }; };
const blank = () => ({ trips: 0, days: 0, reasons: 0, timed: 0, only: 0, fill: 0, fits: 0, needs: 0, needsVisit: 0, over: 0, overVisit: 0, moved: 0, others: 0, plain: 0, timeHours: 0, shut: 0, shutOpen: 0, waitMore: 0, waitUntil: 0, late: 0, lateStops: 0, lateSelf: 0, lateMulti: 0 });
function readAll(E, list) { const fails = [], seen = blank();
  for (const t of list) { let r; try { r = plan(E, t.b); } catch (e) { fails.push(`${t.name}: does not plan (${String(e && e.message || e).slice(0, 80)})`); continue; }
    seen.trips++; seen.days += r.P.length; fails.push(...readTrip(E, t.name, r.b, r.P, seen)); }
  return { fails, seen }; }
// 2 TABLE: kept trips, each a day where the rule was broken, and what that day must show.
//   numbers: every reason of the day with a time left is read, and there are some (the day's own numbers)
//   stop:    the sight is a stop of the day (it fits the day as it ends)
//   over:    the sights (by id) are said by how far the day would run past its end, "would run today's plan N past" (stops that fill the
//            day's waits), never "needs about" less than their visit
//   needs:   the sights (by id) are said by what they need, never less than their visit (read with the rest of the day)
//   moved:   the day's sentences of sights moved to another day are read, and there are some
//   shut:    the sights (by id) are said by the hours that keep them out of the day, "can't be seen today, even as the
//            day's first stop" (j), never as a matter of time
//   opens:   the sights (by id) are said by the hour they open, too late for the day: "can't be seen today, even as the
//            day's first stop: it opens at T ..." (j, E162), T as given ("reopens at" for an hour after a break)
//   waits:   the sights (by id) are said to need the time with the waiting it holds: "..., and waiting until it opens at T)"
//            with T as given, or "..., and N more waiting in the day)" (d, E162)
//   ifLate:  the sights (by id) are said to fit in the day's free time only if the stop named is reached too late (E163:
//            told by the day's own order with the sight in it, not by an order made again that waits or runs over)
//   lateAtMost: the sights (by id) are said with a stop reached no more than N min late, "(N min late)", where an order
//            with no more stops late and no further over has it so (E163: a day's cost counts the stops late, not by how
//            much)
//   lunch:   the day keeps its lunch (E163: a sight taken back in the day's own order never at the cost of the lunch the
//            day has time for)
//   late:    the sights (by id) are said to fit only with these stops reached too late, in this order, 'itself' for the
//            sight's own limit said first (E171: every stop the day would then reach too late, never the first alone)
const TABLE = [
  { file: 'odd001-cruise.json.gz', day: 6, why: 'a port day in Naples: "already fill the time until 12:30 pm" of a day done at 12:12 pm (the numbers of a draft)', numbers: 2 },
  { file: 'odd186-multicity.json.gz', day: 9, why: 'a day in Madrid: the cathedral fits with the park first, at sunrise, and the try back\'s three orders miss it', stop: 'Almudena Cathedral' },
  { file: 'odd097-cruise.json.gz', day: 5, why: 'a port day in Hamburg: the museum fits with lunch inside its visit, and the try back\'s quick test says no', stop: 'Museum of Art and Crafts Hamburg' },
  { file: 'odd073-cruise.json.gz', day: 3, why: 'a port day in Barcelona: two sights that fill the day\'s waits were said to need about 10 min of their 45 min visits', over: ['bunkers', 'barceloneta'] },
  { file: 'odd142-multicity.json.gz', day: 6, why: 'a day in Reykjavik: a museum whose rides there and on are quicker than the ride they replace, told by its rides only, needed 85 min of its 90 min visit', needs: ['src-q3358410', 'src-q196471'] },
  { file: 'odd046-multicity.json.gz', day: 1, why: 'an arrival night in Istanbul: six sights moved to Saturday said "today\'s other stops" of Saturday; and with only a taxi and a check-in, "today\'s other stops already fill the time" of a night with no stop', moved: 3, plain: 2 },
  { file: 'odd130-multicity.json.gz', day: 2, why: 'a Saturday evening in Paris from 5:00 pm: a cemetery that closes at 5:30 pm, the Louvre, the Musée d\'Orsay and the Panthéon, all closing by 6:00 pm, were said to need more time than the day\'s other stops leave', shut: ['src-q311', 'src-q19675', 'src-q23402', 'src-q188856'] },
  { file: 'odd209-cruise.json.gz', day: 1, why: 'an arrival afternoon in Madrid: the Royal Palace, last entry 5:00 pm, reached after the taxi from the airport and the check-in (first counted from the landing at 4:15 pm, 5 min too late, not 1 h 15 min)', shut: ['palacio'] },
  // (Dec 26 2026, E162: the waiting a sight's time holds)
  { file: 'odd073-cruise.json.gz', day: 7, why: 'a leaving day in Madrid from 9:00 am with the airport by 12:30 pm: the Prado and the Royal Palace, both opening at 10:00 am, were said to need about 2 h 20 min and 1 h 50 min (the visit and the rides to it and on), the wait for their doors in them', opens: { prado: 'opens at 10:00 am', palacio: 'opens at 10:00 am' } },
  { file: 'odd065-cruise.json.gz', day: 6, why: 'a leaving day in Paris from 8:00 am: the Panthéon, opening at 10:00 am, was said to need about 2 h (the visit and the rides to it and on), 1 h 12 min of it more waiting', waits: { 'src-q188856': '10:00 am' } },
  { file: 'odd174-multicity.json.gz', day: 5, why: 'a leaving day in Hamburg: ordered again with a 10-minute bridge in it, the day started at a church planned from 9:00 am, its hours not confirmed, and waited 1 h 53 min there, and the bridge was said to need about 2 h 5 min (the visit and the rides to it and on, and 1 h 55 min more waiting in the day; E162); in the day\'s own order it fits but for that church, then reached too late (E163)', ifLate: { 'src-q1868756': 'St. Michaelis Church' } },
  { file: 'odd177-cruise.json.gz', day: 1, why: 'an arrival afternoon in Chania to 4:27 pm: a church open again only from 5:00 pm was said to need about 1 h 5 min (the visit and the rides to it and on)', opens: { nikolaos: 'reopens at 5:00 pm' } },
  { file: 'odd073-cruise-b.json.gz', day: 3, why: 'a port day in Barcelona back by 2:45 pm: a park and a museum need their time with 10 min more waiting in the day, in both orders tried (E162\'s words, kept by E163)', waits: { ciutadella: 'more', born: 'more' } },
  // (Dec 26 2026, E163: a day ordered again around one more stop, worse than the day's own order with that stop in it)
  { file: 'odd217-cruise.json.gz', day: 3, why: 'a port day in Barcelona back by 3:15 pm: Casa Amatller, a 10-minute visit next to Casa Batlló, was said to leave only 1 min before 3:15 pm, timed in the day ordered again; in the day\'s own order it fits beside Casa Batlló, with the 15 min kept free', stop: 'Casa Amatller' },
  { file: 'odd178-multicity.json.gz', day: 8, why: 'a leaving day in Kyoto: Kyoto Tower was said to fit only if Nijō Castle is reached too late, timed in the day ordered again; in the day\'s own order it fits, after Ginkaku-ji Temple (E163). Hirano Shrine is late in both orders found, 107 min in the order made again and 113 min in the day\'s own order, and is told by the one that keeps it less late, with Nijō Castle then late too: it was said to fit only if Nijō Castle is reached too late, itself not said late at all; Kōdai-ji Temple named one of the three stops it would make late, and Kyoto National Museum one of two (E171)', stop: 'Kyoto Tower', late: { 'src-q738971': ['itself', 'Nijō Castle'], 'src-q2702064': ['Chion-in Temple', 'Ginkaku-ji Temple', 'Nanzen-ji Temple'], 'src-q147286': ['Nanzen-ji Temple', 'Ginkaku-ji Temple'] } },
  { file: 'odd210-multicity.json.gz', day: 3, why: 'a leaving day in Kyoto from 7:00 am: in the day\'s own order a shrine fits before Ginkaku-ji Temple opens at 8:30 am, but with no time for lunch, and was taken back so; the day keeps its lunch. Chion-in Temple, itself 119 min late, named one of the three other stops it would make late, and Sumiya one of three (E171)', lunch: true, late: { 'src-q873645': ['itself', 'Kōdai-ji Temple', 'Yasaka Shrine', 'Ginkaku-ji Temple'], 'src-q11630696': ['Heian Jingū', 'Kōdai-ji Temple', 'Yasaka Shrine'] } },
  { file: 'odd222-multicity.json.gz', day: 4, why: 'a day in Istanbul: taken back with the day ordered again, a column came back and the day lost its sit-down lunch; in the day\'s own order a square fits before the first mosque with lunch kept, and the day is never given another sight at the cost of that lunch', lunch: true },
  { file: 'odd126-multicity.json.gz', day: 4, why: 'a day in Helsinki from 11:00 am: with as many stops late and the day as far over both ways, the day\'s own order was taken with a stop 96 min late at its door, where the order made again has it 50 min late, and a chapel was said with the 96 min. Since the day\'s own order is no longer mended a second time (Dec 27, R-25), the chapel is said with 35 min, and a church with 50 min, where the day\'s own order has the same stop 55 min late', lateAtMost: { 'src-q322921': 50, 'src-q656088': 50 }, late: { 'src-q2165193': ['Presidential Palace', 'Esplanadi park'] } },
];
// first: stop at the first kept day that fails, for a planted copy (one failure is all it takes to catch it; Dec 26 2026,
// E163: each planted copy planned every kept trip, and with 18 kept days the 21 copies took about 16 of the check's
// 19 minutes, run beside three other checks).
function table(E, first) { const fails = [], seen = blank(); let rows = 0;
  for (const row of TABLE) { if (first && fails.length) break; const f = path.join(CASES, row.file); if (!fs.existsSync(f)) { fails.push(`TABLE ${row.file}: the kept trip is missing`); continue; }
    let r; try { r = plan(E, Object.assign(JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8')), { keptFacts: true })); } catch (e) { fails.push(`TABLE ${row.file}: does not plan`); continue; }
    const name = 'TABLE ' + row.file.replace(/\.json\.gz$/, ''), i = row.day - 1, p = r.P[i], s0 = Object.assign(blank(), { trips: 1, days: r.P.length }), all = readTrip(E, name, r.b, r.P, s0).filter(x => x.startsWith(`${name} day ${row.day}`)); rows++;
    if (!p || !p.items) { fails.push(`${name} day ${row.day}: no plan`); continue; }
    const rs = reasons(E, r.b, r.P).filter(x => x.i === i), stops = p.items.filter(x => x.t === 'stop'), sights = new Map();
    for (const c of Object.values(r.b.cities || {})) for (const s of [].concat(c.sites || [], c.farther || [])) if (s && s.name) sights.set(s.name, s);
    fails.push(...all);
    if (row.numbers && rs.filter(x => !x.moved && (RE.only.test(x.text) || RE.fill.test(x.text))).length < row.numbers) fails.push(`${name} day ${row.day}: fewer than ${row.numbers} reasons with a time left to read (${row.why})`);
    if (row.stop && !stops.some(x => x.name === row.stop)) fails.push(`${name} day ${row.day}: ${row.stop} is not a stop, and the day fits it (${row.why}); the day: ${stops.map(x => x.name).join(', ')}; said: ${(p.dropWhy || {})[(sights.get(row.stop) || {}).id] || '-'}`);
    for (const id of row.over || []) { const s = [...sights.values()].find(x => String(x.id) === id), w = (p.dropWhy || {})[id];
      if (!s) fails.push(`${name}: ${id} is not in the kept trip`); else if (!w || !RE.over.test(w)) fails.push(`${name} day ${row.day}: ${s.name} is not said by how far the day would run past its end (${row.why}): "${w || 'no reason'}"`); }
    for (const id of row.needs || []) { const s = [...sights.values()].find(x => String(x.id) === id), w = (p.dropWhy || {})[id];
      if (!s) fails.push(`${name}: ${id} is not in the kept trip`); else if (!w || !RE.needs.test(w)) fails.push(`${name} day ${row.day}: ${s.name} is not said by what it needs (${row.why}): "${w || 'no reason'}"`); }
    for (const id of row.shut || []) { const s = [...sights.values()].find(x => String(x.id) === id), w = (p.dropWhy || {})[id];
      if (!s) fails.push(`${name}: ${id} is not in the kept trip`); else if (!w || !RE.shut.test(w)) fails.push(`${name} day ${row.day}: ${s.name} is not said by the hours that keep it out of the day (${row.why}): "${w || 'no reason'}"`); }
    for (const [id, said] of Object.entries(row.opens || {})) { const s = [...sights.values()].find(x => String(x.id) === id), w = (p.dropWhy || {})[id], m = w && RE.shutOpen.exec(w);
      if (!s) fails.push(`${name}: ${id} is not in the kept trip`); else if (!m || m[1] + ' ' + m[2] !== said) fails.push(`${name} day ${row.day}: ${s.name} is not said by the hour it opens, "${said}", too late for the day (${row.why}): "${w || 'no reason'}"`); }
    for (const [id, said] of Object.entries(row.waits || {})) { const s = [...sights.values()].find(x => String(x.id) === id), w = (p.dropWhy || {})[id], m = w && RE.needs.exec(w);
      if (!s) fails.push(`${name}: ${id} is not in the kept trip`); else if (!m || (said === 'more' ? !m[2] : m[3] !== said)) fails.push(`${name} day ${row.day}: ${s.name} is not said by what it needs with the waiting it holds (${said === 'more' ? 'more waiting in the day' : 'until it opens at ' + said}; ${row.why}): "${w || 'no reason'}"`); }
    const asSaid = [...sights.values()].map(x => [String(x.name).split(',')[0], x]), named = w => { const lp = w ? lateParts(w, asSaid) : null; return lp ? (lp.own ? ['itself'] : []).concat(lp.stops.map(x => x.name)) : []; };
    for (const [id, said] of Object.entries(row.ifLate || {})) { const s = [...sights.values()].find(x => String(x.id) === id), w = (p.dropWhy || {})[id], m = named(w);
      if (!s) fails.push(`${name}: ${id} is not in the kept trip`); else if (m[0] !== said) fails.push(`${name} day ${row.day}: ${s.name} is not said to fit only if ${said} is reached too late (${row.why}): "${w || 'no reason'}"`); }
    for (const [id, want] of Object.entries(row.late || {})) { const s = [...sights.values()].find(x => String(x.id) === id), w = (p.dropWhy || {})[id], got = named(w);
      if (!s) fails.push(`${name}: ${id} is not in the kept trip`); else if (got.join(' | ') !== want.join(' | ')) fails.push(`${name} day ${row.day}: ${s.name} is not said with every stop the day would then reach too late, ${want.join(', ')} (${row.why}): "${w || 'no reason'}"`); }
    for (const [id, most] of Object.entries(row.lateAtMost || {})) { const s = [...sights.values()].find(x => String(x.id) === id), w = (p.dropWhy || {})[id], m = w && /\((\d+) min late\)/.exec(w);
      if (!s) fails.push(`${name}: ${id} is not in the kept trip`); else if (!m || +m[1] > most) fails.push(`${name} day ${row.day}: ${s.name} is not said with a stop reached no more than ${most} min late (${row.why}): "${w || 'no reason'}"`); }
    if (row.lunch && !p.items.some(x => x.t === 'meal' && x.meal === 'Lunch')) fails.push(`${name} day ${row.day}: the day has no lunch (${row.why}); the day: ${stops.map(x => x.name).join(', ')}`);
    if (row.plain && (stops.length || rs.filter(x => !x.moved && (RE.only.test(x.text) || RE.fill.test(x.text)) && !/other stops/.test(x.text)).length < row.plain)) fails.push(`${name} day ${row.day}: fewer than ${row.plain} reasons that say the time left plainly on a day with no stop (${row.why})`);
    if (row.moved && rs.filter(x => x.moved && (RE.only.test(x.text) || RE.fill.test(x.text) || RE.needs.test(x.text))).length < row.moved) fails.push(`${name} day ${row.day}: fewer than ${row.moved} sentences of a moved sight with that day's numbers (${row.why})`);
    Object.keys(seen).forEach(k => { seen[k] += s0[k] || 0; }); }
  return { fails, seen, rows }; }
function trips(n) {
  const out = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => { const j = JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')); return { name: f.replace(/\.json$/, ''), b: j.bucket || j }; });
  let odd = null;
  if (TRIPS && fs.existsSync(TRIPS)) odd = JSON.parse(fs.readFileSync(TRIPS, 'utf8'));
  else if (n > 0) { const f = path.join(os.tmpdir(), `said-beside-odd-${process.pid}.json`);
    const r = cp.spawnSync(process.execPath, [path.join(ROOT, 'tools', 'beta2', 'odd-trips.cjs'), '--n', String(n), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 64 << 20 });
    if (r.status === 0 && fs.existsSync(f)) { odd = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); } }
  const keep = t => t.b && Array.isArray(t.b.days) && (!ONLY.length || ONLY.some(o => t.name.includes(o))), saved = out.filter(keep).length;
  if (odd) for (const t of odd.slice(0, n)) out.push({ name: t.name, b: t.bucket || t });
  const list = out.filter(keep); return { list, saved, odd: list.length - saved, made: odd ? Math.min(n, odd.length) : 0 }; }
const said = s => `${s.trips} trips, ${s.days} days: ${s.reasons} reasons, ${s.timed} with numbers (${s.only} "only ... is left", ${s.fill} "already fill", ${s.fits} "would still fit", ${s.needs} "needs about" (${s.needsVisit} with the sight's visit known), ${s.over} "would run ... past" (${s.overVisit} with the visit known)), ${s.moved} said of another day; ${s.others} name the day's other stops, ${s.plain} say the time left plainly; ${s.timeHours} said for time of a sight with hours that day, ${s.shut} "can't be seen ..., even as the day's first stop" (${s.shutOpen} for the hour it opens); ${s.waitMore} "more waiting in the day", ${s.waitUntil} "waiting until" an hour; ${s.late} "fits ... only" with stops reached too late (${s.lateMulti} with 2 or more, ${s.lateSelf} with the sight itself and other stops; ${s.lateStops} other stops named)`;
(async () => { let bad = 0; const t0 = Date.now();
  const E = engine(null), { list, saved, odd, made } = trips(N);
  if (!ONLY.length && N > 0 && !made) { bad++; log('NOT TESTED: the odd trips could not be made (tools/beta2/odd-trips.cjs)'); }
  const one = readAll(E, list);
  log(`1 DAYS ${list.length} trips (${saved} saved, ${odd} odd): ${said(one.seen)} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  if (one.fails.length) { bad += one.fails.length; log(`FAIL ${one.fails.length}:`); one.fails.slice(0, 20).forEach(f => log('       ' + f)); }
  else if (!ONLY.length && (!one.seen.only || !one.seen.fill || !one.seen.needs || !one.seen.over || !one.seen.moved || !one.seen.others || !one.seen.plain || !one.seen.timeHours || !one.seen.shut || !one.seen.shutOpen || !one.seen.waitMore || !one.seen.waitUntil || !one.seen.lateMulti || !one.seen.lateSelf)) { bad++; log('NOT TESTED: some kind of reason was never read'); }
  else log('ok   every reason with numbers is counted beside the day it names');
  const two = table(E);
  if (two.fails.length) { bad += two.fails.length; log(`FAIL 2 TABLE ${two.fails.length}:`); two.fails.slice(0, 20).forEach(f => log('       ' + f)); }
  else log(`ok   2 TABLE ${two.rows} kept days: ${TABLE.map(r => r.file.replace(/-.*$/, '') + ' day ' + r.day).join(', ')} (${said(two.seen)})`);
  // 3: each planted copy read on the kept days, the saved trips and the first odd trips.
  const few = list.filter((t, k) => k < saved + Math.min(PN, odd));
  for (const [k, [name, file, swaps]] of PLANTS.entries()) { if (JUST.length && !JUST.includes(k + 1)) continue;
    const c = file === HARNESS ? harnessWith(swaps) : copyWith(file, swaps); if (c.missing) { bad++; log(`NOT TESTED planted ${k + 1} (${name}): its text is not in ${file} once (update this check)`); continue; }
    const P2 = c.harness ? harnessEngine(c.harness) : engine(c.src), m = table(P2, true).fails; let n = m.length, first = m[0];
    if (!n) { const r = readAll(P2, few).fails; n = r.length; first = r[0]; }
    if (n) log(`planted caught ${k + 1}: ${name}: ${n} failure(s) (${String(first).slice(0, 170)})`); else { bad++; log(`planted MISSED ${k + 1}: ${name}: the check found nothing`); } }
  copies.forEach(d => fs.rmSync(d, { recursive: true, force: true }));
  log(`said-beside-check: ${bad ? bad + ' failed' : 'passed'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  process.exit(bad ? 1 : 0);
})();
