'use strict';
// The every-button walk (press-all.cjs, rule R-42) ends within the time it is given and keeps what it pressed, and its
// report names every share that did not come back or was stopped from outside (E173, Dec 27: every nightly run since
// Nov 27 lost the shares that reached their job's 170-minute limit, with nothing written and nothing said).
//   A. Time: one big screen (the example trip's first Day plan on a phone, one press deep, one page) with BUDGET_S
//      allowed and no grace. The walk must end within LEEWAY_S of its time, say it came to its end, hold the presses it
//      made, and name the presses it did not make for lack of time, and every later screen as not walked.
//   B. Stopped from outside: the same walk (three pages) with no time limit, written every 5 s, stopped at STOP_S as a
//      job's time limit stops it. Its file must be there, say it did not come to its end, and hold the presses made before. The
//      report of the full run (every share expected) must say that this share stopped before its end and that the
//      other share (2 of 2) did not come back; a gate share's report (COVERAGE=off) expects its own share only.
//   Planted (each must be caught for its own reason): the walk reading the time only when a screen's presses are queued
//      (A runs on past its leeway); the walk writing only after a whole screen (B leaves no file); the report not
//      looking for missing shares, and not reading whether a share came to its end (B's report says nothing).
// Usage: node tools/client/press-budget-check.cjs [beta2-site/index.html]   Exit 1 on a failure or a planted bug missed.
const { spawn } = require('child_process'); const fs = require('fs'), os = require('os'), path = require('path');
const HERE = __dirname, APP = path.resolve(process.argv[2] || path.join(HERE, '..', '..', 'beta2-site', 'index.html'));
const BUDGET_S = 75, LEEWAY_S = 45, STOP_S = 45; // (opening the app takes about 20 s here; one page presses a screen of 57 controls in about 9 min)
let bad = 0, missed = 0; const log = s => console.log(s), fail = s => { bad++; log('FAIL ' + s); }, tmps = [];
if (!fs.existsSync(APP)) { log('NOT TESTED no built app at ' + APP + ' (sh build-beta2.sh)'); process.exit(1); }

// A planted copy of a tool, written beside it (it loads its neighbours by their own names) and taken away at the end.
const planted = (name, swaps) => { let txt = fs.readFileSync(path.join(HERE, name), 'utf8');
  for (const [a, b] of swaps) { if (txt.split(a).length !== 2) return null; txt = txt.replace(a, b); }
  const f = path.join(HERE, '.planted-' + process.pid + '-' + name); fs.writeFileSync(f, txt); tmps.push(f); return f; };
const tidy = () => { for (const f of tmps) { try { fs.rmSync(f, { recursive: true, force: true }); } catch (e) {} } };
process.on('exit', tidy);

// One walk; stopped with SIGTERM at stopS (as the runner stops a job), every browser it opened closed with it.
const walk = (tool, env, stopS) => new Promise(res => { const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'press-budget-')); tmps.push(dir);
  const t0 = Date.now(), ch = spawn(process.execPath, [tool, APP], { env: Object.assign({}, process.env, { TRIPS: 'example', SIZES: 'phone', ROOTS: 'plan', MAXDEPTH: '1', POOL: '3', OUT: dir, VERBOSE: '' }, env), stdio: ['ignore', 'pipe', 'pipe'] });
  let text = '', stopped = false; ch.stdout.on('data', d => { text += d; }); ch.stderr.on('data', d => { text += d; });
  const timer = setTimeout(() => { stopped = true; ch.kill('SIGTERM'); setTimeout(() => ch.kill('SIGKILL'), 20000).unref(); }, stopS * 1000);
  ch.on('exit', code => { clearTimeout(timer); const runs = []; let unreadable = 0;
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json') && !/^summary/.test(f))) { try { runs.push(JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))); } catch (e) { unreadable++; } }
    res({ dir, code, secs: (Date.now() - t0) / 1000, stopped, text, runs, unreadable }); }); });
const report = (tool, dir, env) => new Promise(res => { const ch = spawn(process.execPath, [tool, dir, APP], { env: Object.assign({}, process.env, { NEED: '' }, env), stdio: ['ignore', 'pipe', 'pipe'] });
  let text = ''; ch.stdout.on('data', d => { text += d; }); ch.stderr.on('data', d => { text += d; }); ch.on('exit', code => res({ code, text })); });
const made = run => run.recs.filter(r => !r.same && !r.off && !r.skip && !r.notpressed && r.label !== '(state)').length;

// A: the walk ends on time. Returns the reasons it did not (empty = it did).
async function partA(tool) { const w = await walk(tool, { BUDGET_MIN: String(BUDGET_S / 60), BUDGET_GRACE_S: '0', POOL: '1' }, BUDGET_S + LEEWAY_S + 45), why = [], run = w.runs[0];
  if (w.stopped) why.push(`it ran on past ${BUDGET_S + LEEWAY_S + 45} s with ${BUDGET_S} s allowed and had to be stopped from outside`);
  else if (w.secs > BUDGET_S + LEEWAY_S) why.push(`it took ${Math.round(w.secs)} s with ${BUDGET_S} s allowed (leeway ${LEEWAY_S} s)`);
  if (!run) why.push('it left no file' + (w.unreadable ? ' it could read' : '')); else {
    if (!w.stopped && run.done !== true) why.push('its file does not say it came to its end');
    if (!made(run)) why.push('it made no press at all (the screen did not open within the time allowed, so this run proves nothing)');
    const late = run.recs.filter(r => /the time allowed for the run \([\d.]+ min\) was used up/.test(r.notpressed || ''));
    if (!w.stopped && !late.some(r => /^\d+ presses on this screen were not made/.test(r.notpressed))) why.push('it does not name the presses it did not make for lack of time');
    if (!w.stopped && !late.some(r => /^this screen was not walked/.test(r.notpressed))) why.push('it does not name the later screens it did not walk');
    if (!w.stopped) log(`   A ${path.basename(tool)}: ${Math.round(w.secs)} s, ${made(run)} presses made, ${late.length} not-made notes, exit ${w.code}`); }
  return why; }

// B: a walk stopped from outside keeps what it pressed; the full run's report names the share stopped and the share lost.
async function partB(tool, rtool) { const w = await walk(tool, { KEEP_S: '5', PART: '1/2' }, STOP_S), why = [], run = w.runs[0];
  if (!w.stopped) { why.push(`the walk ended by itself in ${Math.round(w.secs)} s, before it could be stopped at ${STOP_S} s (pick a bigger screen)`); return why; }
  if (!run) why.push(`a walk stopped at ${STOP_S} s left no file` + (w.unreadable ? ' it could read' : '') + ': what it pressed is lost'); else {
    if (run.done !== false) why.push('the file of a walk stopped from outside does not say it did not come to its end');
    if (!made(run)) why.push('the file of a walk stopped at ' + STOP_S + ' s holds no press'); }
  const full = await report(rtool, w.dir, {}), share = await report(rtool, w.dir, { COVERAGE: 'off' });
  if (!/NOT TESTED example phone, share 1 of 2: stopped before its end/.test(full.text)) why.push('the full run\'s report does not say share 1 of 2 stopped before its end');
  if (!/NOT TESTED example phone, share 2 of 2: its results did not come back/.test(full.text)) why.push('the full run\'s report does not say share 2 of 2 did not come back');
  if (full.code === 0) why.push('the full run\'s report passed a run with a share stopped and a share lost');
  if (/share 2 of 2/.test(share.text)) why.push('a gate share\'s report (COVERAGE=off) expects the shares other jobs ran');
  if (!/share 1 of 2: stopped before its end/.test(share.text)) why.push('a gate share\'s report does not say its own share stopped before its end');
  log(`   B ${path.basename(tool)} + ${path.basename(rtool)}: stopped at ${Math.round(w.secs)} s, ${run ? made(run) + ' presses kept' : 'no file'}, full report exit ${full.code}`);
  return why; }

(async () => {
  const WALK = path.join(HERE, 'press-all.cjs'), REPORT = path.join(HERE, 'press-report.cjs');
  log(`Every button pressed: the walk ends on time and keeps what it pressed; the report names a share lost or stopped (E173)`);
  for (const w of await partA(WALK)) fail('A (time): ' + w);
  for (const w of await partB(WALK, REPORT)) fail('B (stopped from outside): ' + w);
  // The planted copies: each must fail its own part for its own reason.
  const PLANTS = [
    { name: 'the walk reads the time only when a screen\'s presses are queued (the bug of Dec 27)', part: 'A', file: 'press-all.cjs',
      swaps: [['let l = await take(); if (outOfTime()) { l.busy = false; n--; late++; return; }', 'let l = await take();']], expect: /ran on past|took \d+ s/ },
    { name: 'the walk writes its file only after a whole screen', part: 'B', file: 'press-all.cjs',
      swaps: [['recs.push(rec); if (Date.now() - kept > KEEP) keep();', 'recs.push(rec);']], expect: /left no file/ },
    { name: 'the report does not look for a share that did not come back', part: 'B', file: 'press-report.cjs',
      swaps: [['if (COVER) for (let k = 1; k <= g.n; k++) if (!g.got.has(k))', 'if (COVER) for (let k = 1; k <= 0; k++) if (!g.got.has(k))']], expect: /share 2 of 2 did not come back/ },
    { name: 'the report does not read whether a share came to its end', part: 'B', file: 'press-report.cjs',
      swaps: [['if (r.done === false) g.open.push(k);', '']], expect: /share 1 of 2 stopped before its end/ }];
  for (const [i, P] of PLANTS.entries()) { const f = planted(P.file, P.swaps);
    if (!f) { missed++; log(`NOT TESTED planted ${i + 1} (${P.name}): its text is not in ${P.file} once (update this check)`); continue; }
    const why = P.part === 'A' ? await partA(f) : await partB(P.file === 'press-all.cjs' ? f : WALK, P.file === 'press-report.cjs' ? f : REPORT);
    if (why.some(w => P.expect.test(w))) log(`ok planted ${i + 1} caught (${P.name}): ${why.find(w => P.expect.test(w))}`);
    else { missed++; log(`MISSED planted ${i + 1} (${P.name}): ` + (why.length ? 'caught for another reason only: ' + why.join('; ') : 'nothing noticed')); } }
  log(`\nPress budget check: ${bad ? bad + ' failed' : 'passed'}; ${PLANTS.length - missed} of ${PLANTS.length} planted bugs caught`);
  tidy(); process.exitCode = bad || missed ? 1 : 0;
})().catch(e => { console.error(e); tidy(); process.exitCode = 2; });
