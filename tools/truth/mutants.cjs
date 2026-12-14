// Planted defects (Nov 23 2026, thread "Rebuild the testing and review process"; QA standard KAI-QA-001 section 8:
// "mutation testing should periodically check whether tests detect deliberately introduced defects").
//
// A green test run proves nothing if the tests could not have failed. Each mutant below puts back, in a copy of the
// engine, one way the planner has really gone wrong (most reached an outside tester or a traveler before a test caught
// them). The gate's day checks then run on that broken copy. Every mutant must be caught; one that is not means a class of
// bug the tests are blind to, and the run fails until a check is added that catches it.
//
// For each mutant the report shows who caught it: the older day checks (odd-trips.cjs, which read the planner's own
// back-by and leave-by) and the independent check (oracle.cjs, which reads only the traveler's own times).
// Usage: node tools/truth/mutants.cjs [--n 150] [--only id,id] [--lanes 4]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const ROOT = path.join(__dirname, '..', '..'), N = +arg('n', 150), ONLY = (arg('only', '') || '').split(',').filter(Boolean), LANES = +arg('lanes', 4);

// Each: the file, the exact text, what it becomes, and the real bug it stands for.
const MUTANTS = [
  // E8 (Nov 18-22, Richard's Naples-Sorrento ferry; Nov 21 rule): on a day with a time to be back, a boat no timetable
  // confirms is planned only as the traveler's own choice, said, with an hour at the pier for the boat back. Caught by the
  // independent check's boat rule (saved trips, and the same trips with every list read as the guide's suggestions only).
  // R-07 (failure map 2: wrong terminal; E25, E58): the day ends at the wrong place for the ship, train or plane. Caught by
  // the independent check's terminal rule, which reads only the departure point the traveler gave.
  { id: 'departure-from-arrival-point', file: '30-window.js', from: 'w.tail = d.noBags ? [end] : [fixed(A, "Collect your bags", 15), end];', to: 'w.tail = d.noBags ? [Object.assign({}, A, { deadline: true })] : [fixed(A, "Collect your bags", 15), Object.assign({}, A, { deadline: true, bags: true })];',
    was: 'R-07 wrong terminal: off a plane and onto a train or ship the same day, the day ends back where the traveler arrived' },
  { id: 'ship-back-to-other-pier', corpus: true, file: '30-window.js', from: 'w.tail = [Object.assign({}, P, { backToShip: true })];', to: 'w.tail = [Object.assign({}, P, { lat: P.lat + 0.012, backToShip: true })];',
    was: 'R-07 wrong terminal: on a port day the way back ends at another pier about 1.3 km from the ship\'s' },
  // R-21 (no auto optional sites, Nov 18; zig-zags; picker ticks): the day is the traveler's own picks, in a sensible order.
  // Caught by the older day checks: odd trips "added" (a sight not picked on an own day) and "zigzag" (zig: true runs it,
  // only it, against the real engine's own zig-zag count on the same trips).
  { id: 'own-day-filled-by-app', file: '95-plan.js', from: 'if (d.own) { picks = wishes; if', to: 'if (d.own) { picks = wishes.concat(autoPicks(pool, win, ctx).filter(s => !wishes.some(w => String(w.id) === String(s.id)))); if',
    was: 'R-21 no auto optional sites (Richard, Nov 18): the app adds its own suggestions to a day of the traveler\'s own picks' },
  { id: 'stops-in-list-order', zig: true, file: '60-route.js', from: 'const best = sorted.length <= 10 ? exact(sorted, from, to, cost) : heuristic(sorted, from, to, cost);', to: 'const best = sorted;',
    was: 'R-21 zig-zags: the day visits the picks in list order, crossing back and forth' },
  { id: 'boat-back-quarter-hour', corpus: true, file: '10-travel.js', from: 'E.PIER_BACK = 60;', to: 'E.PIER_BACK = 15;',
    was: 'E8: a boat back with no sailing times planned with 15 min at the pier, not the hour between sailings' },
  { id: 'boat-guide-pick-as-mine', notMine: true, file: '90-timeline.js', from: 'ownBoat = !!(leg.mine || (leg.isle && isleStop && !isleStop.guideWish && !isleStop.moved && (isleStop.wish || isleStop.insideWish)));', to: 'ownBoat = !!(leg.mine || (leg.isle && isleStop && !isleStop.moved && (isleStop.wish || isleStop.insideWish)));',
    was: 'E8 / first-timer walk Nov 22: a boat with no timetable to a place only the guide suggested, planned as if the traveler had chosen it (Château d\'If)' },
  // Nov 27 nightly (seed 20261127, odd558): a pick the app moved to a leaving day (closed the day it was ticked) reached by
  // a boat with no sailing times, planned as the traveler's own boat. Kept in tools/truth/cases/safety-cases.json (the gate's part 2 runs the independent check on it).
  { id: 'boat-moved-pick-as-mine', cases: true, file: '90-timeline.js', from: '!isleStop.guideWish && !isleStop.moved && (isleStop.wish', to: '!isleStop.guideWish && (isleStop.wish',
    was: 'Nightly Nov 27: an island church moved by the app to a leaving day, its unconfirmed boat planned as "you chose it"' },
  // Nov 23 (rides thread review): a line with no timetable planned with half the gap between departures on the way back to
  // the ship, a train or a plane (and to the bags or the cable car on the way). Caught by the independent check's backwait.
  // (Dec 9: anchored after expectWait; the answers filter it used to sit on now also drops taxi hops, R-12.)
  { id: 'back-ride-half-gap', nott: true, file: '10-travel.js', from: '.map(o => E.expectWait(o, E.toFixedEnd(b)))', to: '.map(o => E.expectWait(o, E.toFixedEnd(b))).map(o => o.noTimetable && +o.every > 0 && isFinite(+o.wait) ? Object.assign({}, o, { wait: Math.round(Math.min(+o.every, 60) / 2) + 3, min: o.min - (+o.wait - Math.round(Math.min(+o.every, 60) / 2) - 3) }) : o)',
    was: 'Nov 23 review of the no-timetable wait change: 40 ways back planned on half the gap (bags, cable car)' },
  { id: 'lunch-ignores-hours', file: '70-day.js', from: '      oh: ((ctx.eatFacts || {})[e.k] || {}).oh || null }', to: '      oh: null }',
    was: 'Lunch planned before the place opens (Sorbillo at 11:45, opening at noon; Han Gang at 12:03, opening at 1 pm): the map hours never reached lunch (real-map check, Nov 23)' },
  { id: 'train-as-tomorrow', file: '30-window.js', from: 'if (small && (ship || d.nightDep === "night")) {', to: 'if (isFinite(depAt) && depAt < 12 * 60 && w.endBy < w.start) {',
    was: 'A 9:00 am train or a 5:45 am flight read as the next day\'s: a full day of sights after it (first-timer walk and outside test, Nov 22-23)' },
  { id: 'small-hours-guessed', file: '30-window.js', from: 'if (small && !ship && d.nightDep !== "night" && d.nightDep !== "morning") {', to: 'if (small && !ship && (d.nightDep = d.nightDep || "night") && false) {',
    was: 'A 0:20 or 3:10 departure taken as tonight\'s without asking, and the day filled with sights (independent check, escapes E9, Nov 23)' },
  { id: 'bags-left-as-collected', file: '95-plan.js', from: '/bags/i.test(x.name || "") && !x.head)', to: '/bags/i.test(x.name || ""))',
    was: 'Bags left in storage at the start read as the bags collected: "leave Casa Batlló by" 41 min too late (leaving-days thread, Nov 23)' },
  { id: 'leaveby-late', file: '95-plan.js', from: 'plan.leaveAt = { out: t,', to: 'plan.leaveAt = { out: t + 41,',
    was: 'The leave-by on the banner later than the plan can make (Pompeii 3:21 banner, Nov 18; Ketchikan, Nov 20)' },
  { id: 'airport-time-gone', file: '30-window.js', from: 'flight: { label: "Flight", clear: 75, need: 180,', to: 'flight: { label: "Flight", clear: 75, need: 5,',
    was: 'Time needed at the airport lost (a guide figure or a rounding taking its place)' },
  { id: 'back-after-all-aboard', file: '30-window.js', from: 'w.endBy = aboard - w.buffer;', to: 'w.endBy = aboard + 30;',
    was: 'Back at the ship after all aboard (the ship-day rule Richard calls Rule #2)' },
  { id: 'ashore-before-docking', file: '30-window.js', from: 'w.start = d.portArrive + (d.tender ? E.TENDER_ASHORE : 30);', to: 'w.start = d.portArrive - 90;',
    was: 'Stops before passengers are ashore (failure map, section 1)' },
  { id: 'return-shown-confirmed', file: '95-plan.js', from: 'const basis = onWheels.length ? ["timetable", "roads", "estimate"]', to: 'const basis = onWheels.length ? ["timetable", "timetable", "timetable"]',
    was: 'A way back with no timetable behind it shown as resting on timetables (Richard, Nov 23 release target: unverified return connections shown as confirmed = 0)' },
  { id: 'island-by-road', corpus: true, file: '10-travel.js', from: 'const isle = p => E.byBoat(p.travelNote) || E.waterOnly(p) || !!p.acrossWater,', to: 'const isle = p => false,',
    was: 'An island reached by taxi or on foot: "Walk 6 min to Lokrum", "floating cars and ferries that drive on land" (Nov 18; Lokrum as a 16 min taxi, Nov 23)' },
  { id: 'unconfirmed-words-timed', corpus: true, file: '10-travel.js', from: '    if (E.unconfirmedNote(note)) return 0;\n', to: '',
    was: 'Ride times read from an earlier AI guide\'s unconfirmed travel words (Nov 24, P1: "Not confirmed" words still gave a crossing time)' },
  { id: 'port-margin-halved', corpus: true, file: '30-window.js', from: 'E.PORT_BUFFER = 45;', to: 'E.PORT_BUFFER = 22;',
    was: 'Back at the ship only 22 min before all aboard instead of the promised 45 (fault audit, Nov 24: halving the margins was caught by no check)' },
  { id: 'border-passport-halved', border: true, file: '30-window.js', from: 'E.BORDER_NEED = { open: 45, passport: 90 };', to: 'E.BORDER_NEED = { open: 45, passport: 45 };',
    was: 'At the station 45 min before a train across a passport border instead of 90 (fault audit, Nov 25: caught by no check)' },
  { id: 'off-before-arrival', file: '30-window.js', from: 'w.start = E.toMin(d.thru.time) + am.clear;', to: 'w.start = E.toMin(d.thru.time) - 150;',
    was: '"Off the ship 5:30 am" when the ship arrives at 7:00 am (weekly ladder, Nov 22)' },
];

const run = (cmd, args, env) => new Promise(res => { const p = spawn(cmd, args, { cwd: ROOT, env: Object.assign({}, process.env, env) }); let out = ''; p.stdout.on('data', d => out += d); p.stderr.on('data', d => out += d); p.on('close', code => res({ code, out })); });
// Each rule's count ("FAIL leaveby 3", "WARN night 2", "ok   back 0"), so a rule already failing on the real engine still
// counts as catching the mutant when its count goes up.
const counts = out => { const c = {}; for (const l of out.split('\n')) { const m = /^(FAIL|WARN|ok)\s+(\w+)\s+(\d+)\s*$/.exec(l); if (m) c[m[2]] = +m[3]; } return c; };
const more = (now, base) => Object.keys(now).filter(k => now[k] > (base[k] || 0)).map(k => `${k} ${base[k] || 0} to ${now[k]}`);

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mutants-'));
  const trips = path.join(tmp, 'trips.json');
  // The same unusual trips for every mutant (fixed seed), generated and checked once on the real engine first:
  // a check that already fails on the real engine can't tell us whether it caught the mutant.
  const base = await run('node', ['tools/beta2/odd-trips.cjs', '--n', String(N), '--seed', '7', '--out', trips], { NOZIG: '1', SLOW_MS: '60000' });
  const baseOracle = await run('node', ['tools/truth/oracle.cjs', '--trips', trips]);
  // Mutants marked nott: true are about rides on lines with no timetable, which the saved and odd trips hardly hold; the
  // independent check then answers every ride of 1.5 km or more as such a train too (oracle --no-timetable).
  const anyNT = MUTANTS.some(m => m.nott && (!ONLY.length || ONLY.includes(m.id)));
  const baseOracleNT = anyNT ? await run('node', ['tools/truth/oracle.cjs', '--trips', trips, '--no-timetable']) : null;
  // Mutants marked corpus: true are about places the odd trips rarely visit (islands): the independent check then runs on
  // the saved test trips, which hold them (Delos from Mykonos, Capri, Santorini).
  const anyCorpus = MUTANTS.some(m => m.corpus && (!ONLY.length || ONLY.includes(m.id)));
  const baseCorpus = anyCorpus ? counts((await run('node', ['tools/truth/oracle.cjs', '--corpus', '--unconfirmed'])).out) : {};
  const anyNotMine = MUTANTS.some(m => m.notMine && (!ONLY.length || ONLY.includes(m.id)));
  const baseNotMine = anyNotMine ? counts((await run('node', ['tools/truth/oracle.cjs', '--corpus', '--not-mine'])).out) : {};
  // Mutants marked border: true are about trains across a passport border, which the odd trips may not hold at all (names
  // thread, Nov 26: a new corpus left none in the gate's 100, so the mutant was missed every time). The independent check
  // then runs on fixed trips: every saved trip whose last day leaves by train, with that train going on to a country
  // outside the passport-free area (and one inside it, so both promises are planned), the same on every run.
  const anyBorder = MUTANTS.some(m => m.border && (!ONLY.length || ONLY.includes(m.id))), borderTrips = path.join(tmp, 'border.json');
  let baseBorder = {};
  // Saved safety cases (trips the nightly found, kept out of the saved-trip corpus): the independent check on them.
  const CASES = path.join(__dirname, 'cases', 'safety-cases.json'); let baseCases = {};
  if (MUTANTS.some(m => m.cases && (!ONLY.length || ONLY.includes(m.id)))) baseCases = counts((await run('node', ['tools/truth/oracle.cjs', '--trips', CASES])).out);
  if (anyBorder) { const dir = path.join(ROOT, 'tools', 'beta2', 'corpus'), bt = [];
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) { const b = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      (b.days || []).forEach((d, i) => { if (d.type !== 'departure' || d.mode !== 'train' || !d.country) return;
        for (const [to, tag] of [['United Kingdom', 'passport'], ['France', 'open']]) { if (to === d.country) continue; const c = JSON.parse(JSON.stringify(b)); c.days[i].toCountry = to; bt.push({ name: `${f.replace(/\.json$/, '')}-border-${tag}-day${i + 1}`, bucket: c }); } }); }
    if (!bt.length) { console.log('NOT TESTED: no saved trip leaves by train, so no border trip could be made for border: true mutants'); process.exit(1); }
    fs.writeFileSync(borderTrips, JSON.stringify(bt)); baseBorder = counts((await run('node', ['tools/truth/oracle.cjs', '--trips', borderTrips])).out); }
  // Mutants marked zig: true are about the order of the day: the zig-zag check (skipped above for time) runs alone, on the
  // real engine first. On 300 trips at least (ZN): the planner repairs most bad orders by itself, so a planted list order
  // shows on about one day in a hundred trips. On 100 trips it was caught by a single day, and after the R-52 and R-21
  // planner changes (Dec 13) by none: 3 days on 300 trips, 0 on the real engine.
  const anyZig = MUTANTS.some(m => m.zig && (!ONLY.length || ONLY.includes(m.id))), ZN = Math.max(N, 300);
  const baseZig = anyZig ? counts((await run('node', ['tools/beta2/odd-trips.cjs', '--n', String(ZN), '--seed', '7', '--only', 'zigzag'], { NOZIG: '', ZIGALL: '1', SLOW_MS: '60000' })).out) : {};
  const baseOld = counts(base.out), baseOra = counts(baseOracle.out), baseOraNT = baseOracleNT ? counts(baseOracleNT.out) : {};
  if (!Object.keys(baseOld).length || !Object.keys(baseOra).length) { console.log('NOT TESTED: the checks did not run on the real engine\n' + base.out.slice(-2000) + baseOracle.out.slice(-2000)); process.exit(1); }
  const already = [...Object.keys(baseOld).filter(k => baseOld[k]), ...Object.keys(baseOra).filter(k => baseOra[k])];
  const list = MUTANTS.filter(m => !ONLY.length || ONLY.includes(m.id)), rows = [];
  let next = 0;
  const lane = async () => { while (next < list.length) { const m = list[next++];
    const src = path.join(tmp, m.id); fs.cpSync(path.join(ROOT, 'src', 'engine'), path.join(src, 'engine'), { recursive: true });
    if (fs.existsSync(path.join(ROOT, 'src', 'engine-data'))) fs.cpSync(path.join(ROOT, 'src', 'engine-data'), path.join(src, 'engine-data'), { recursive: true });
    const f = path.join(src, 'engine', m.file), txt = fs.readFileSync(f, 'utf8');
    // The planted defect must really be planted: when the engine's text has moved on, this says so (NOT TESTED), never "caught".
    if (txt.split(m.from).length !== 2) { rows.push({ m, planted: false }); continue; }
    fs.writeFileSync(f, txt.replace(m.from, m.to));
    const env = { ENGINE_SRC: src, NOZIG: m.zig ? '' : '1', ZIGALL: m.zig ? '1' : '', SLOW_MS: '60000' };
    const [old, ora] = await Promise.all([run('node', ['tools/beta2/odd-trips.cjs', '--n', String(m.zig ? ZN : N), '--seed', '7'].concat(m.zig ? ['--only', 'zigzag'] : []), env), run('node', (m.cases ? ['tools/truth/oracle.cjs', '--trips', CASES] : m.border ? ['tools/truth/oracle.cjs', '--trips', borderTrips] : m.notMine ? ['tools/truth/oracle.cjs', '--corpus', '--not-mine'] : m.corpus ? ['tools/truth/oracle.cjs', '--corpus', '--unconfirmed'] : ['tools/truth/oracle.cjs', '--trips', trips]).concat(m.nott ? ['--no-timetable'] : []), env)]);
    const o = more(counts(old.out), m.zig ? baseZig : baseOld), n = more(counts(ora.out), m.cases ? baseCases : m.border ? baseBorder : m.notMine ? baseNotMine : m.corpus ? baseCorpus : m.nott ? baseOraNT : baseOra);
    rows.push({ m, planted: true, old: o, oracle: n });
  } };
  await Promise.all(Array.from({ length: LANES }, lane));
  console.log(`Planted defects: ${list.length}, on ${N} unusual trips (seed 7)${already.length ? `; already finding on the real engine (a mutant counts when it adds more): ${already.join(', ')}` : ''}\n`);
  let missed = 0;
  for (const r of list.map(m => rows.find(x => x.m === m))) {
    const caught = r.planted && (r.old.length || r.oracle.length); if (!caught) missed++;
    console.log(`${!r.planted ? 'NOT TESTED' : caught ? 'caught    ' : 'MISSED    '} ${r.m.id}: ${r.m.was}`);
    if (r.planted) console.log(`             older day checks: ${r.old.length ? r.old.join('; ') : 'nothing'}\n             independent check: ${r.oracle.length ? r.oracle.join('; ') : 'nothing'}`);
    else console.log('             the engine text this mutant changes is gone: update the mutant to the current code');
  }
  const byOld = rows.filter(r => r.planted && r.old.length).length, byOracle = rows.filter(r => r.planted && r.oracle.length).length;
  console.log(`\nCaught by the older day checks: ${byOld} of ${list.length}. By the independent check: ${byOracle} of ${list.length}. Missed or not tested: ${missed}.`);
  // Spec v2 T1: every safety rule of the independent check must be shown to bite by at least one planted defect in this
  // run. A rule no planted defect raised is NOT TESTED (it might never fire), and blocks like a miss.
  let uncovered = [];
  if (!ONLY.length) { const SAFETY = ['terminal', 'gone', 'margin', 'reach', 'leaveby', 'before', 'night', 'unverified', 'boat', 'backwait', 'water', 'notetime'];
    const raised = new Set(rows.filter(r => r.planted).flatMap(r => r.oracle.map(x => String(x).split(' ')[0])));
    uncovered = SAFETY.filter(k => !raised.has(k));
    console.log(uncovered.length ? uncovered.map(k => `NOT TESTED coverage: no planted defect made the safety rule "${k}" fire`).join('\n') : `Every safety rule (${SAFETY.join(', ')}) was made to fire by a planted defect.`); }
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exitCode = missed || uncovered.length ? 1 : 0;
})();
