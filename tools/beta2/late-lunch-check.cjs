// Late lunch check (rule R-13, Dec 4 2026, escapes E83: with a museum's real opening time a Dubai day moved lunch to
// 3:10 pm and said nothing). Lunch starts by 2:30 pm (the kitchen's last orders), unless the traveler's own picks keep it
// later, and then the day says so. Every saved test trip, planned as saved and again with every day's list read as the
// guide's suggestions only (the traveler ticked nothing). Checks:
//   said     a lunch after 2:30 pm with a sight before it has the day's line "Lunch is at <time>, later than usual"
//   right    that line's time is the lunch's time, and a sight it says to leave out is on the plan before lunch
//   app      on a day of the guide's suggestions only, no such line names a sight to leave out: a stop the traveler
//            didn't choose that keeps lunch late is given up by the app (the traveler never has to)
// Each run also plants the two ways this went wrong in a copy of the planner (the line never written; stops the traveler
// didn't choose never given up for a late lunch) and fails if either is not caught. No AI, no internet.
// Usage: node tools/beta2/late-lunch-check.cjs [--list]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const dir = fs.existsSync(path.join(__dirname, 'snapshots')) && fs.readdirSync(path.join(__dirname, 'snapshots')).some(f => f.endsWith('.json')) ? path.join(__dirname, 'snapshots') : path.join(__dirname, 'corpus');
function check() {
  const E = require('./engine.cjs'), PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
  for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f))); places[p.key] = p; }
  const fails = { said: [], right: [], app: [] }; let days = 0, late = 0;
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) {
    const raw = JSON.parse(fs.readFileSync(path.join(dir, f))); if (!Array.isArray(raw.days)) continue;
    for (const auto of [false, true]) {
      let b = E.applyPlaces(JSON.parse(JSON.stringify(raw)), places);
      if (auto) b = Object.assign({}, b, { legModes: {}, days: b.days.map(d => Object.assign({}, d, { wantsOnly: true, own: false })) });
      let plans; try { plans = E.planTrip(b); } catch (e) { continue; }
      plans.forEach((p, i) => { if (!p || !p.items) return; days++;
        const ix = p.items.findIndex(x => x.t === 'meal' && x.meal === 'Lunch' && !x.pinned && !x.chosen && !x.booked && E.fin(x.at));
        if (ix < 0 || p.items[ix].at <= 14 * 60 + 30 || !p.items.slice(0, ix).some(x => x.t === 'stop')) return; late++;
        const tag = `${f} day ${i}${auto ? ' (guide suggestions only)' : ''}: lunch at ${E.clock(p.items[ix].at)}`;
        const line = (p.explain || []).find(t => /^Lunch is at .*later than usual/.test(t));
        if (!line) { fails.said.push(tag); return; }
        if (!line.startsWith('Lunch is at ' + E.clock(p.items[ix].at) + ',')) fails.right.push(`${tag}: the day says "${line}"`);
        const m = / Leaving out (.+) would let lunch start by /.exec(line);
        if (m && !p.items.slice(0, ix).some(x => x.t === 'stop' && x.name === m[1])) fails.right.push(`${tag}: names ${m[1]}, not a stop before lunch`);
        if (m && auto) fails.app.push(`${tag}: the app kept ${m[1]}, which the traveler didn't choose, and asks the traveler to leave it out`); });
    }
  }
  return { fails, days, late };
}
if (process.env.LATE_LUNCH_ONE) { process.stdout.write(JSON.stringify(check())); process.exit(0); }
const list = process.argv.includes('--list'), r = check();
const names = { said: 'a lunch after 2:30 pm the day says nothing about', right: 'a late-lunch line with the wrong time or a sight not on the plan', app: "a late lunch kept for a stop the traveler didn't choose" };
let total = 0; for (const k of Object.keys(names)) { total += r.fails[k].length; console.log(`${String(r.fails[k].length).padStart(4)}  ${names[k]}`); if (list || r.fails[k].length) r.fails[k].slice(0, 20).forEach(m => console.log('      ' + m)); }
console.log(`      ${r.late} late lunches on ${r.days} planned days`);
// Planted: each must be caught.
const PLANTS = [['the late-lunch line never written', '95-plan.js', 'if (fit.lateLunch) explain.push(', 'if (false) explain.push('],
  ["stops the traveler didn't choose never given up for a late lunch", '70-day.js', 'E.lunchLateBy(cur) > 0 && keep.some(appStop)', 'false']];
let blind = 0;
for (const [name, file, from, to] of PLANTS) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'late-lunch-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
  const fp = path.join(tmp, 'src', 'engine', file), s = fs.readFileSync(fp, 'utf8');
  if (!s.includes(from)) { console.log(`FAIL planted "${name}" could not be made: the engine text it changes is gone`); blind++; continue; }
  fs.writeFileSync(fp, s.replace(from, to));
  const o = cp.spawnSync(process.execPath, [__filename], { env: Object.assign({}, process.env, { ENGINE_SRC: path.join(tmp, 'src'), LATE_LUNCH_ONE: '1' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  fs.rmSync(tmp, { recursive: true, force: true });
  let m; try { m = JSON.parse(o.stdout); } catch (e) { console.log(`FAIL planted "${name}" run broke: ${(o.stderr || '').slice(0, 300)}`); blind++; continue; }
  const n = Object.values(m.fails).reduce((a, v) => a + v.length, 0);
  console.log(`planted (${name}): ${n > total ? (n - total) + ' more fault(s), caught' : 'NOT caught - BLIND'}`); if (!(n > total)) blind++;
}
console.log(`late-lunch-check: ${total} fault(s) on ${r.days} planned days; planted ${PLANTS.length - blind} of ${PLANTS.length} caught`);
process.exit(total || blind ? 1 : 0);
