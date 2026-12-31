// The release gate's verdict is tested (Nov 23, escapes E19: every gate run went green because the job searched the
// report for the words "RELEASE OK", which a DO NOT RELEASE report also contains; the publish step trusts a green run).
// Proves, on every gate run, that:
//   1. a report with a failed part says DO NOT RELEASE and exits 1;
//   2. a report where every part passed says RELEASE OK and exits 0;
//   3. the gate workflow's own verdict lines, run on each of those reports, fail the first and pass the second.
// Usage: node tools/truth/report-check.cjs   (exit 1 on any failure)
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync, execSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), PARTS = ['code', 'safety', 'engine', 'leaks', 'phone', 'screen', 'odd-screen', 'words'];
let bad = 0; const fail = m => { bad++; console.log('FAIL report-check ' + m); }, ok = m => console.log('ok   ' + m);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'report-check-'));
for (const k of PARTS) { fs.mkdirSync(path.join(tmp, 'part-' + k), { recursive: true }); fs.writeFileSync(path.join(tmp, 'part-' + k, 'log.txt'), 'ok   gone 0\n12 passed, 0 failed\n'); }
const head = execSync('git rev-parse HEAD', { cwd: ROOT }).toString().trim();
// Dec 30 (E206): the verdict is tested on a copy of the escaped-bug ledger with its open S1 rows taken out. It read the
// ledger itself, so an S1 recorded open there (E205) made this check say a report with every part passed didn't say
// RELEASE OK; the gate's own report still counts that row (NOT MET).
const led = fs.readFileSync(path.join(ROOT, 'docs', 'qa', 'escapes.md'), 'utf8').split('\n').filter(l => { const c = l.split('|').map(x => x.trim()); return !/^\| E\d+/.test(l) || !/^(S1|P0|P1)\b/.test(c[5] || '') || !/^(\*\*)?open\b/i.test(c[8] || ''); });
const closed = path.join(tmp, 'escapes-closed.md'); fs.writeFileSync(closed, led.join('\n'));
const env = (results) => Object.assign({}, process.env, { R: JSON.stringify(Object.fromEntries(PARTS.map((k, i) => [k, { result: results[i] }]))), LIVE: head, NIGHTLY: '', NIGHTLY_JOBS: '[]', GATE_RUNS: '[]', THIS_JOBS: '[]', ESCAPES: closed });
const report = results => spawnSync(process.execPath, [path.join(__dirname, 'release-report.cjs'), tmp], { cwd: ROOT, env: env(results), encoding: 'utf8' });
// The workflow's own verdict: the lines after "node tools/truth/release-report.cjs parts" that test rc and the report.
const wf = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'beta2-gate.yml'), 'utf8').split('\n');
const verdict = wf.filter(l => /\$rc"? -eq 0|grep -q.*RELEASE OK/.test(l)).map(l => l.trim());
if (!verdict.length) fail('the gate workflow has no verdict lines (rc check and RELEASE OK line check)');
if (wf.some(l => /grep -q "RELEASE OK"/.test(l))) fail('the gate workflow still searches the report for the bare words "RELEASE OK"');
const judge = (r) => { fs.writeFileSync(path.join(tmp, 'release-report.md'), r.stdout); return spawnSync('bash', ['-c', `cd "${tmp}"; rc=${r.status}; ${verdict.join('\n')}`], { encoding: 'utf8' }).status; };
const no = report(['success', 'failure', 'success', 'success', 'success', 'success', 'success', 'success']);
if (no.status !== 1) fail(`a report with a failed part exited ${no.status}, not 1`); else ok('a report with a failed part exits 1');
if (/^## Release recommendation: \*\*RELEASE OK\*\*$/m.test(no.stdout)) fail('a report with a failed part recommends RELEASE OK'); else ok('a report with a failed part says DO NOT RELEASE');
if (verdict.length) { const j = judge(no); if (j === 0) fail('the gate workflow passes a DO NOT RELEASE report'); else ok('the gate workflow fails a DO NOT RELEASE report'); }
const cancelled = report(['success', 'cancelled', 'success', 'success', 'success', 'success', 'success', 'success']);
if (cancelled.status !== 1 || (verdict.length && judge(cancelled) === 0)) fail('a cancelled part does not block'); else ok('a cancelled part (NOT TESTED) blocks');
const yes = report(PARTS.map(() => 'success'));
if (yes.status !== 0 || !/^## Release recommendation: \*\*RELEASE OK\*\*$/m.test(yes.stdout)) fail(`a report with every part passed did not say RELEASE OK (exit ${yes.status}):\n${yes.stdout.split('\n').filter(l => /NOT MET/.test(l)).join('\n')}`); else ok('a report with every part passed says RELEASE OK');
if (verdict.length) { const j = judge(yes); if (j !== 0) fail('the gate workflow fails a RELEASE OK report'); else ok('the gate workflow passes a RELEASE OK report'); }
// Dec 27 (E164): the report warns of a part past three quarters of its time limit, read from the gate file, and notes
// its verdict on the run. Proved on the gate file as it is: every part has a number its name starts with and a time
// limit; a part at four fifths of its limit is warned of (and noted on the run), one at half is not, one cut off is said
// so; and the verdict and the part that failed are noted on the run.
const gl = wf, gate = []; let cur = null;
for (const l of gl.slice(gl.indexOf('jobs:') + 1)) { let m = /^  ([\w-]+):\s*$/.exec(l); if (m) { cur = { key: m[1] }; gate.push(cur); continue; } if (!cur) continue;
  m = /^    name: "?([^"]*?)"?\s*$/.exec(l); if (m && cur.name == null) cur.name = m[1]; m = /^    timeout-minutes: (\d+)/.exec(l); if (m) cur.limit = +m[1]; }
const gParts = gate.filter(j => j.key !== 'report');
const blind = gParts.filter(j => !/^\d+[a-z]? /.test(j.name || '') || !j.limit);
if (gParts.length < 3 || blind.length) fail(`the time-limit warning can't read every part of the gate file: ${blind.map(j => j.key).join(', ') || 'fewer than 3 parts'}`); else ok(`every part of the gate file has a number and a time limit (${gParts.length} parts)`);
if (gParts.length >= 3) {
  const t0 = Date.parse('2026-12-27T00:00:00Z'), at = m => new Date(t0 + m * 60000).toISOString(), short = j => j.name.split(':')[0];
  const [a, b, c] = gParts, jobs = [{ name: a.name, conclusion: 'success', s: at(0), e: at(0.8 * a.limit) }, { name: b.name, conclusion: 'success', s: at(0), e: at(0.5 * b.limit) }, { name: c.name, conclusion: 'cancelled', s: at(0), e: at(c.limit + 1) }];
  const r = spawnSync(process.execPath, [path.join(__dirname, 'release-report.cjs'), tmp], { cwd: ROOT, env: Object.assign(env(PARTS.map(() => 'success')), { THIS_JOBS: JSON.stringify(jobs) }), encoding: 'utf8' });
  const line = r.stdout.split('\n').find(l => /Past three quarters of its time limit/.test(l)) || '';
  if (!line.includes(`${short(a)} ${Math.round(0.8 * a.limit)} of ${a.limit} min`)) fail(`a part at four fifths of its time limit is not warned of: ${line || '(no warning line)'}`); else ok('a part at four fifths of its time limit is warned of');
  if (line.includes(short(b) + ' ')) fail('a part at half its time limit is warned of'); else ok('a part at half its time limit is not');
  if (!line.includes(`${short(c)} ${c.limit + 1} of ${c.limit} min, cut off at its limit`)) fail('a part cut off at its time limit is not said to be'); else ok('a part cut off at its time limit is said to be');
  if (!(r.stderr || '').includes(`::warning title=Gate health::${short(a)} `)) fail('the warning is not noted on the run'); else ok('the warning is noted on the run');
}
if (!(no.stderr || '').includes('::error title=Release report::DO NOT RELEASE (part safety FAIL')) fail(`a DO NOT RELEASE verdict is not noted on the run with the part that failed: ${(no.stderr || '').trim().slice(0, 200)}`); else ok('a DO NOT RELEASE verdict is noted on the run with the part that failed');
if (!(yes.stderr || '').includes('::notice title=Release report::RELEASE OK')) fail('a RELEASE OK verdict is not noted on the run'); else ok('a RELEASE OK verdict is noted on the run');
// Dec 30 (E192): an open S1 row in the escaped-bug ledger blocks the release however its status is written, "**Open**"
// or a plain "Open: ..." (E190's row, Dec 29, was written plainly and the report counted it as closed). Planted on a copy
// of the ledger with its own open rows taken out, one planted row at a time.
{
  for (const [id, st] of [['E9001', 'Open: planted by the report check'], ['E9002', '**Open**: planted by the report check'], ['E9003', 'open since the report check planted it']]) {
    const f = path.join(tmp, 'escapes-' + id + '.md'); fs.writeFileSync(f, led.concat([`| ${id} | Dec 30 | the report check | a planted open safety bug | S1 | planted | none | ${st} |`]).join('\n'));
    const r = spawnSync(process.execPath, [path.join(__dirname, 'release-report.cjs'), tmp], { cwd: ROOT, env: Object.assign(env(PARTS.map(() => 'success')), { ESCAPES: f }), encoding: 'utf8' });
    if (r.status !== 1 || !r.stdout.includes(`| Open S1 or P1 rows in the escaped-bug ledger | 1 | NOT MET: ${id} |`)) fail(`an open S1 row written "${st.slice(0, 9)}" does not block the release (exit ${r.status})`); else ok(`an open S1 row written "${st.slice(0, 9)}" blocks the release`); }
  const f = path.join(tmp, 'escapes-fixed.md'); fs.writeFileSync(f, led.concat(['| E9004 | Dec 30 | the report check | a planted fixed safety bug | S1 | planted | none | Fixed Dec 30 on the gaps branch |']).join('\n'));
  const r = spawnSync(process.execPath, [path.join(__dirname, 'release-report.cjs'), tmp], { cwd: ROOT, env: Object.assign(env(PARTS.map(() => 'success')), { ESCAPES: f }), encoding: 'utf8' });
  if (!r.stdout.includes('| Open S1 or P1 rows in the escaped-bug ledger | 0 | met |')) fail('a fixed S1 row is counted as open'); else ok('a fixed S1 row is not counted as open'); }
fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `${bad} failed` : 'The gate verdict follows the report: 0 failed');
process.exitCode = bad ? 1 : 0;
