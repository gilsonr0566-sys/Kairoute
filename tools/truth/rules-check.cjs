// The rules registry is enforced, not just written (docs/qa/RULES.md; Richard, Nov 23 2026: "there needs to be rules for
// every error found ... Everything else is layers and leak plugging"). Fails (exit 1) when:
//   A. a rule marked ENFORCED names no check the release gate runs, or no planted bug that proves the check fires, or a
//      planted bug that doesn't exist; a rule not ENFORCED has no owner or a date passed (or more than 7 days ahead);
//   B. a bug in the escaped-bug log (docs/qa/escapes.md) is not listed under any rule;
//   C. a commit changing the app or the helper (src/, worker/) after the registry's start has no `Rule: R-xx` line naming
//      a real rule, and is not linked in docs/qa/rule-links.md.
// It then proves itself: it feeds its own checks an unlinked bug, an unlinked fix and a rule with no proof, and fails if
// any of them gets through.   Usage: node tools/truth/rules-check.cjs [--since <git ref>]
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const START = '2026-11-23T23:30:00Z';
// Checks that plant their own bad input on every run (so naming one counts as a proof).
const PLANTING = new Set(['tools/ui/odd-saved-check.cjs' /* plants 9 copies of the built app, every run: a trip opened as saved with no repair, a kept trip opened from the trips list as saved, a trip from another device taken as sent, a group trip taken as its owner sent it, the planner planning a day the app can't read, a day of a kind it doesn't know taken as a day of sightseeing, a date it can't read kept, a way of travel it doesn't know taken as a flight, a kept trip saved without its id left with none (R-09; E170) */, 'tools/ui/on-the-day-check.cjs' /* plants 6 copies of the built app, every run: the guard blind to the countdown on the day, the ship's clock question laid over the phone's Day plan, the countdown never filled in, the guard not reading the day's rows against the plan's own leave-by, the question following the traveler to another day and its answer saved there, the free time row's leave time taken from wherever the countdown counts from (R-01, R-03, R-25, R-47; E165-E168); and keeps, every run, a tablet button scrolled out of its own pane from being read as covered (R-25) */,
  'tools/beta2/hours-test.cjs' /* plants a copy of the checked list with a tourist board's page marked as the official website (R-14, E161) */,
  'tools/beta2/hours-words-check.cjs' /* plants 13 engine copies: two-letter day names dropped, a day glued to its time, a list of days split at its commas, closing days and dates read as one, a second shift read as every day, day names in another language ignored, a time's minutes read as a date, a month range running into the days after it, a time glued to the days after it, days with hours that can't be read left out, "off" closing nothing, "12 : 00" read as no time, colon look-alikes read as no colon (R-14) */, 'tools/beta2/hours-library-check.cjs' /* plants 11 engine copies: an added closing rule adding nothing, one closing every day, the hours added after it dropped, closed read as open, typing slips read as words, holidays on a weekday not read, a rule read only on its dates, a day with no month not read, week lists split, words losing the map's closings, day names guessed (R-14) */, 'tools/beta2/said-beside-check.cjs' /* plants 22 engine copies: no last pass, no take back, a far sight not told again, every sight told the far way, the time left rounded up, a stop that fills the day's waits said as what it needs, a far sight said with its rides only, a moved sight's reason said with "today", the day's other stops named of a day with none, a sight its hours keep out of the day said as a matter of time, a first stop counted from the day's start before its fixed steps, a sight that opens too late for the day said as a matter of time (E162), the hour it opens after a break said as the hour it first opens, the waiting a sight's time holds not said, the hour a sight is waited for said as the time it is reached, a day with one more stop only ordered again from the cheapest route (E163), the day's own order handed to the ordering but not started from, a sight taken back in the day's own order with no time for the lunch the day had, a sight said late "whatever the order" where the order made again has it in time, a day taken later at its doors, by minutes, than one as late by stops and as far over, a sight said to fit only if the first stop late is reached too late with the other stops late (and the sight itself) not said (E171), the sight itself late after another stop late said as one of the other stops; and a copy of the test harness: a kept day planned with its hours read again for its date */, 'tools/beta2/shared-rides-check.cjs' /* plants 7 engine copies: a kept ride calculator used without reading its answers or routes again, a new list of routes known not looked at, the walking, road times or lines left out of what it was made from, no bound on what a reuse reads again */, 'tools/beta2/shortcut-check.cjs' /* plants 5 engine copies: an order timed on from one stop too late, the guard blind to a place to eat reached by boat, the other order's walk handed to lunch, the guard taken away, the one pass keeping only the last late minutes of a meal (R-25) */, 'tools/beta2/daylight-check.cjs' /* plants 9 engine copies and 2 built pages: the sun never used, nothing out in nature, a square read as nature, another clock, own hours replaced, daylight said as hours, said as open, a moved sight said closed, a garden after its last entry; the page with no clock, a Day plan with no daylight line */, 'tools/beta2/includes-check.cjs' /* plants every sight near a walk named as included, no half hour of walking around it, an open walk read as gated, and the first on the built page */, 'tools/beta2/same-place-check.cjs' /* plants a stop at a place to eat not held as that place, a picked place to eat not held for its day, dinner where the day already stopped, a day the stay's last look keeps eating where a later day does (R-16) */, 'tools/beta2/stay-split-check.cjs' /* plants 20 engine copies: a stay shared out blind to each day's hours, a short day seeded at the far side of town, a day out saying the main sights fit whatever the other days plan, the stay's last full day reaching for nothing, the stay's last look off, taking whatever it costs a day or keeping a quarter of a day free, a day given moved picks planning them alone, a day of the app's taking a pick another day it was picked for has room for, and more (R-56, R-21) */, 'tools/beta2/any-hour-check.cjs' /* plants any time read as a condition, the map's 24/7 believed on a door, a closing or a closed day read away, the same on the built page, a lighthouse read as a house, a square, a street, a bridge, a fountain or a city gate in its own language or a village read as a door, a door named in another language read as open air, a name alone read with the words for gated places, the places file's sights never read by the rule, a saved list keeping its old tag, the page keeping its own open-air words, an open place's own checked hours set aside, a sight's checked hours read for another date, a test day planned with the hours its trip was saved with, a test day read with no country for its public holidays, a test day's open place read again when planned, a zoo, an aquarium or a water park read as open air, a saved list keeping its open air, a test day planned without its guide's own hours or with them read for another date, a sight its source names differently never finding its checked hours by its Wikidata id, an old town by the words for one read as a door, an old town or a viewpoint from the sources shown as a plain sight (R-14, E113, E132, E135, E136, E155, E156, E157, E158; hours-test.cjs plants a tourist board's page said as the official website, E161) */, 'tools/ways/taxi-hop-check.cjs' /* plants the taxi-hop rule removed and only the first taxi counted (R-12) */, 'tools/truth/rule-proofs.cjs' /* runs screen-gate C/D/F, ticks-match, odd-trips and group-check on planted broken copies (R-09, R-10, R-21, R-22, R-23) */, 'tools/worker-ai-gate.mjs' /* part 7 plants a helper route calling the AI before the switch (R-24) */, 'tools/stories/story-proof-check.cjs' /* plants a deleted recording, stripped sources, a source with no link, and the built page without "How we know" or with its links emptied (R-23) */, 'tools/beta2/ride-note-check.cjs' /* plants the 30-word ride note, a two-sentence reason, the old pick notice, the reason said twice, the too-late filter on the page window's missing hard, and the walk-first taxi name (R-48) */, 'tools/client/press-budget-check.cjs' /* plants 4 copies, every run: the walk reading its time only when a screen's presses are queued, the walk writing its file only after a whole screen, the report not looking for a share that did not come back, the report not reading whether a share came to its end */, 'tools/client/press-proof.cjs' /* plants a dead button, a throwing button, a screen jump on two screens, a covering layer, a too-wide page, "undefined" on screen, a made-up "couldn't find" and an action name nobody presses (R-40) */, 'tools/beta2/own-boat-check.cjs' /* plants a chosen boat with no sailing times refused, and a refused chosen boat told to pick the boat (R-06, E65) */, 'tools/beta2/day-answers-check.cjs' /* plants a small-hours arrival sightseeing at once, a missing boarding time read as midnight, an air cargo terminal as a pier, a tick left unsaid (R-36, R-01, R-07, R-21) */, 'tools/routes/no-route-check.cjs' /* plants the app with no measured routes shipped (R-50) */, 'tools/truth/real-world-gate.cjs' /* plants street routes ignored + taxis without start-up (R-33) */, 'tools/beta2/best-ride-check.cjs' /* plants 10 ride bugs of the fault audit's kind (R-12) */, 'tools/islands-walk-check.mjs' /* plants the helper's walk test trusting the fastest way alone (R-06) */, 'tools/beta2/isles-any-city-check.cjs' /* plants the app without the helper's island outlines (R-06) */, 'tools/beta2/route-time-check.cjs' /* plants the engine with real routes ignored (R-33) */, 'tools/truth/language-check.cjs', 'tools/client/steady-all.cjs' /* plants a redraw drop, endless change and endless lookup on every run (R-25, R-31) */, 'tools/truth/screen-rule-proof.cjs', 'tools/truth/no-warn-check.cjs',
  'tools/truth/plan-ledger.cjs' /* plants two edits no rule check notices on every run (R-35) */, 'tools/beta2/empty-day-check.cjs' /* plants 3 engine copies: every sight said to be on another day whatever is left, the day yours until the time to be back, a sight waiting for the map said not in today's time (R-18, R-47) */, 'tools/rides/pack-check.cjs' /* plants 3 pack-builder copies (one way shipped alone, hours missing shipped, a boat shipped) and 4 engine copies: the shipped train's own latest departure, an unfitted shipped train taken, mid-day rides on shipped trains, the ride without it worked out with it (R-54) */, 'tools/beta2/answer-text-check.cjs' /* plants 5 engine copies: a kept day plan used without reading its rides again, only its first ride read again, every answer written out in full again, a text never compared with its answer, the text of the ride the other way round (R-25) */, 'tools/rides/pack-page-check.cjs' /* plants 13 built-page copies: a ride answer's text kept for good, the rides handed out before kept though they changed (R-25), a ride on a shipped timetable silent while the lookup is out (R-18), no age limit, across a timetable change, another kind of day, a later train called safe, a borrowed timetable's departures not shifted (R-49), a live answer not replacing it, a shipped boat (R-54), a taxi past a shipped train unsaid, the day never planned again to it (R-55), a shipped timetable's stops named as the data writes them (R-11) */, 'tools/rides/stop-names-check.cjs' /* plants 13 copies of the page's ride-text file: a stop code shown, a platform number dropped, a line's own number dropped, the bar shown, a word and a part left in capitals, initials written as a word, the tidy never run, the main stop left raw, a king's number, Greek names, legs not joined, the operator's legal name (R-11) */, 'tools/rides/back-first-check.cjs' /* plants 9 engine copies: no second planning, the second plan taken whatever it gives up, judged by the first plan's lunch, set lists left out, a set list's stop given up, a locked visit cut, the early departure on the first planning, leaving after the train, a reason naming no departure (R-55) */, 'tools/beta2/idle-check.cjs' /* plants 10 engine copies: waits not looked for, no give-way, waits unsaid, waiting weighed like moving, lunch never moved, a sight given up for the hour's wait, no later start for a door after the first stops, a sight given up for a wait the day could start later for, a later start unsaid (R-52) */, 'tools/beta2/right-hour-check.cjs' /* plants 8 engine copies: the main sight left where it was, any stop taken for it, a turn dropping a stop, a turn for a few minutes, or paid for in riding, a later end, a late lunch, lateness or a lost lunch (R-51) */,
  'tools/beta2/takeover-check.cjs' /* plants 9 engine copies: areas around the picks, the day out without picked days, a town's walk by the area sum, the second try with every pick, held places to eat ignored, a late stop given up whatever it is worth, a sight given up for the hour's wait, the stay's last look planning a day again with the next days' places to eat held, or keeping a day that eats elsewhere when only no later day eats there (R-21) */, 'tools/ui/sights-plan-check.cjs' /* plants 13 built-page copies: parts unticked, ticks not written again, cards weighed against the app's own choice, the quick way eating elsewhere, a kept or closed sight shown as a matter of time, a shorter visit measured two ways, another day offered that the tap won't add to, the box's plans made with the sight on two days, the closed box ticking a sight on a second day (R-21); the weighing planned as the trip's own (R-28); the box planning the trip in full for every question (R-25) */, 'tools/truth/gtfs-times-test.mjs' /* plants 5 timetable readers on every run (R-33) */,
  'tools/truth/report-check.cjs', 'tools/truth/rules-check.cjs', 'tools/truth/mutants.cjs', 'tools/truth/sight-mutants.cjs',
  'tools/beta2/day-trips-check.cjs' /* plants 35 day-trip bugs on every run (R-37) */, 'tools/day-trips-helper-check.mjs' /* plants 7 helper bugs on every run (R-37) */,
  'tools/ui/stay-check.cjs' /* plants 12 where-you're-staying bugs on every run (R-38) */, 'tools/beta2/late-lunch-check.cjs' /* plants 2 late-lunch bugs on every run (R-13, E83) */,
  'tools/ui/neighbours-screen-check.cjs' /* runs the build with the allowance back at 10 and with the rule off, where the Athens day must fail (R-44) */,
  'tools/ui/part-fold-check.cjs' /* plants parts in every saved trip's grounds and runs the build with the fold switched off, where it must find them (R-16) */,
  'tools/ui/getthere-check.cjs' /* plants 4 get-there bugs on every run (R-40) */,
  'tools/rides/ride-said-once-check.cjs' /* plants another departure's steps saying its number and the card giving the same leave-by twice (R-48, R-49) */,
  'tools/ways/next-departure-check.cjs' /* plants the spare ignored, and a departure already gone, when the real departure is picked (R-49) */,
  'tools/ui/steady-sights-check.cjs' /* plants a re-sort after a tap on every run (R-28) */,
  'tools/steps-e2e.cjs' /* takes each of 15 trip details out in turn on every run and must find each asked by its own field (R-41) */,
  'tools/ui/pinned-band-check.cjs' /* plants "no band behind pinned pieces" on every run (R-32) */,
  'tools/ui/day-moves-check.cjs' /* plants 7 swap and removal bugs in the built page on every run (R-39) */,
  'tools/truth/lock-check.cjs' /* plants 5 lock bugs in engine copies on every run (R-43) */,
  'tools/ui/heart-check.cjs' /* plants 5 lock bugs in the built page on every run (R-43) */,
  'tools/worker-cache-check.mjs' /* plants a hand-numbered helper key on every run (R-29) */,
  'tools/ui/net-words-check.cjs' /* plants an unguarded "when you're online" message on every run (R-18) */,
  'tools/ui/saved-recheck.cjs' /* runs the build with the saved-content re-check switched off and must find problems (R-30) */,
  'tools/truth/name-mutants.cjs' /* plants 12 real name bugs in the planner on every run (R-11) */,
  'tools/judged/apart-check.cjs' /* plants the judged-apart test removed from the planner bucket (R-46, Rome Vatican Museums inside St Peter's) */, 'tools/judged/proof.cjs' /* plants 10 bad judgments, 4 lookup bugs and an engine ride-pick bug on every run (R-46) */,
  'tools/beta2/neighbours-check.cjs' /* plants the rule switched off in a copy of the engine, where it must find a split day (R-44) */,
  'tools/worker-ai-gate.mjs' /* plants three helpers with the AI gate's rules read wrong (master switch, minimal mode, today's count) on every run (R-24) */,
  'tools/beta2/screen-gate.cjs' /* plants three builds on every run: trips kept under new names (part D, R-09), the offline helper silent and the saved trip read only online (part C, R-10) */,
  'tools/beta2/group-check.cjs' /* plants a follower planning alone (app) and a helper dropping the owner's changes on every run (R-22) */,
  'tools/ui/screen-language-check.cjs' /* plants names in 7 scripts in every source and on the page itself, and runs the build with the names rules switched off, where it must find them (R-11) */,
  'tools/beta2/ride-memo-check.cjs' /* plants 5 engine copies: the ride memo kept for the two spots only, blind to a height not known, blind to the heights, a ship's ride back kept for a train's, a ride reading more than the memo keeps (R-60) */,
  'tools/beta2/hours-said-check.cjs' /* plants 10 engine copies: a last entry said of every late stop, hours not known said as known, as an opening, as the hours a sight is open, sunrise said as an opening, and the old words back where a day says a sight given up for time, a later start, free time before a sight, the final guard, a sight that fits only too late (R-61) */]);
const GATE = rd('.github/workflows/beta2-gate.yml');
const DEFECTS = new Set(['mutants.cjs', 'sight-mutants.cjs'].flatMap(f => (fs.readFileSync(path.join(__dirname, f), 'utf8').match(/id: '([a-z-]+)'/g) || []).map(s => s.slice(5, -1))));
const SCREEN = (() => { const s = fs.readFileSync(path.join(__dirname, 'screen-rule-proof.cjs'), 'utf8'); return new Set([...s.matchAll(/^  '([^']+)': \[/gm)].map(m => m[1])); })();
const today = new Date().toISOString().slice(0, 10), week = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);

function parseRules(md) {
  const rules = [];
  for (const l of md.split('\n')) { if (!/^\| R-\d+ \|/.test(l)) continue; const c = l.split('|').map(x => x.trim());
    rules.push({ id: c[1], sev: c[2], text: c[3], by: c[4], proof: c[5], bugs: c[6], repeat: c[7], before: c[8], status: c[9] }); }
  return rules;
}
function checkRules(rules, gate = GATE) {
  const bad = [], ids = new Set();
  for (const r of rules) {
    if (ids.has(r.id)) bad.push(`${r.id}: listed twice`); ids.add(r.id);
    const tools = [...r.by.matchAll(/`(tools\/[^` ]+)/g)].map(m => m[1]);
    for (const t of tools) { if (!fs.existsSync(path.join(ROOT, t))) bad.push(`${r.id}: ${t} does not exist`); else if (!gate.includes(t)) bad.push(`${r.id}: ${t} is not run by the release gate`); }
    if (!['none', 'partial', 'yes'].includes(r.before)) bad.push(`${r.id}: "Before" must be none, partial or yes`);
    if (/^ENFORCED/.test(r.status)) {
      if (!tools.length) bad.push(`${r.id}: ENFORCED but names no check the gate runs`);
      let proofs = 0;
      for (const m of r.proof.matchAll(/`([^`]+)`/g)) { const p = m[1];
        if (/^screen: /.test(p)) { if (SCREEN.has(p.slice(8))) proofs++; else bad.push(`${r.id}: no planted screen bug "${p.slice(8)}" in screen-rule-proof.cjs`); }
        else if (/^tools\//.test(p)) { const f = p.split(' ')[0]; if (PLANTING.has(f) && gate.includes(f)) proofs++; else bad.push(`${r.id}: ${f} is not a check that plants its own bug in the gate`); }
        else if (/^[a-z]+(-[a-z]+)+$/.test(p)) { if (DEFECTS.has(p)) proofs++; else bad.push(`${r.id}: planted defect ${p} does not exist`); } }
      if (!proofs) bad.push(`${r.id}: ENFORCED but no planted bug proves its check fires`);
    } else {
      const o = /owner "[^"]+"/.test(r.status), d = /by (\d{4}-\d\d-\d\d)/.exec(r.status);
      if (!/^(NO PROOF|OPEN)/.test(r.status)) bad.push(`${r.id}: status must be ENFORCED, NO PROOF or OPEN`);
      if (!o) bad.push(`${r.id}: not enforced and no owner`);
      if (!d) bad.push(`${r.id}: not enforced and no date`); else if (d[1] < today) bad.push(`${r.id}: its date ${d[1]} has passed (${r.status.slice(0, 60)})`); else if (d[1] > week) bad.push(`${r.id}: date ${d[1]} is more than 7 days ahead`);
    }
  }
  return bad;
}
function checkEscapes(rules, esc) {
  const listed = new Set(rules.flatMap(r => r.bugs.match(/\bE\d+\b/g) || [])), bad = [];
  const seen = new Set();
  for (const l of esc.split('\n')) { const m = /^\| (E\d+) \|/.exec(l); if (!m) continue;
    if (seen.has(m[1])) bad.push(`${m[1]}: two rows in the escaped-bug log share this number`); seen.add(m[1]);
    if (!listed.has(m[1])) bad.push(`${m[1]}: in the escaped-bug log but under no rule in docs/qa/RULES.md`); }
  return bad;
}
function checkCommits(rules, commits, links) {
  const ids = new Set(rules.map(r => r.id)), linked = [...links.matchAll(/^\| *([0-9a-f]{8,}) *\| *([^|]*R-\d+[^|]*)\|/gm)].map(m => [m[1], m[2]]), bad = [];
  for (const c of commits) {
    const named = [...c.msg.matchAll(/^Rule: *(.+)$/gm)].flatMap(m => m[1].match(/R-\d+/g) || []), l = linked.find(([s]) => c.sha.startsWith(s));
    const all = l ? l[1].match(/R-\d+/g) || [] : named; // a rule-links row corrects the commit's own Rule line
    if (!all.length) bad.push(`${c.sha.slice(0, 8)} "${c.msg.split('\n')[0].slice(0, 60)}": changes the app but names no rule (add "Rule: R-xx", or link it in docs/qa/rule-links.md)`);
    else all.filter(x => !ids.has(x)).forEach(x => bad.push(`${c.sha.slice(0, 8)}: names ${x}, which is not in docs/qa/RULES.md`));
  }
  return bad;
}
function gitCommits() {
  try { execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, stdio: 'pipe' }); } catch (e) { return null; }
  if (fs.existsSync(path.join(ROOT, '.git', 'shallow'))) return null;
  const out = execFileSync('git', ['log', '--no-merges', `--since=${START}`, '--format=%x1e%H%x1f%B', '--', 'src', 'worker'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 << 20 });
  return out.split('\x1e').filter(Boolean).map(s => { const [sha, msg] = s.split('\x1f'); return { sha, msg: msg || '' }; });
}

const rules = parseRules(rd('docs/qa/RULES.md')), fails = [];
fails.push(...checkRules(rules), ...checkEscapes(rules, rd('docs/qa/escapes.md')));
const commits = gitCommits();
if (commits == null) fails.push('NOT TESTED: no full git history here, so fixes could not be checked for their rule (the gate checks out with fetch-depth 0)');
else fails.push(...checkCommits(rules, commits, rd('docs/qa/rule-links.md')));
// The check proves itself on planted input: each of these must be caught.
const self = [
  ['an escaped bug under no rule', checkEscapes(rules, '| E999 | Nov 23 | planted | x | S2 | x | x | Open |').length === 1],
  ['two escaped bugs with one number', checkEscapes(rules, '| E1 | a |\n| E1 | b |').length === 1],
  ['a fix with no rule line', checkCommits(rules, [{ sha: 'f'.repeat(40), msg: 'Lunch: fix\n\nCo-Authored-By: x' }], '').length === 1],
  ['a fix naming a rule that does not exist', checkCommits(rules, [{ sha: 'f'.repeat(40), msg: 'x\n\nRule: R-999' }], '').length === 1],
  ['a rule named on a later Rule: line counts', checkCommits(rules, [{ sha: 'f'.repeat(40), msg: 'x\n\nRule: no screen moves by itself\nRule: R-28' }], '').length === 0],
  ['a fix with its rule passes', checkCommits(rules, [{ sha: 'f'.repeat(40), msg: 'x\n\nRule: R-11, R-12' }], '').length === 0],
  ['an ENFORCED rule with no planted bug', checkRules([{ id: 'R-998', by: '`tools/truth/oracle.cjs`', proof: 'none', bugs: '', before: 'none', status: 'ENFORCED' }]).length === 1],
  ['an ENFORCED rule whose check the gate does not run', checkRules([{ id: 'R-997', by: '`tools/truth/oracle.cjs`', proof: '`leaveby-late`', bugs: '', before: 'none', status: 'ENFORCED' }], 'nothing').length >= 1],
  ['an open rule past its date', checkRules([{ id: 'R-996', by: '', proof: '', bugs: '', before: 'none', status: 'OPEN: owner "x", by 2026-01-01' }]).length === 1],
];
self.filter(s => !s[1]).forEach(s => fails.push(`SELF-TEST: ${s[0]} was not caught`));
const n = k => rules.filter(r => r.status.startsWith(k)).length;
for (const f of fails) console.log('FAIL ' + f);
console.log(`Rules registry: ${rules.length} rules (${n('ENFORCED')} enforced with a planted bug, ${n('NO PROOF')} checked without one yet, ${n('OPEN')} open); ` +
  `${rules.filter(r => /^yes/.test(r.repeat)).length} came back after a fix; ${rules.filter(r => r.before === 'none').length} had no check at all and ${rules.filter(r => r.before === 'partial').length} only a partial one when their first bug got through; ` +
  `${commits ? commits.length + ' app changes since the registry checked for their rule' : 'app changes not checked'}; self-test ${self.filter(s => s[1]).length}/${self.length}; ${fails.length} failed`);
process.exitCode = fails.length ? 1 : 0;
