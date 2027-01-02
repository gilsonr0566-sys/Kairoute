// Late lunch check (rule R-13, Dec 4 2026, escapes E83: with a museum's real opening time a Dubai day moved lunch to
// 3:10 pm and said nothing). Lunch starts by 2:30 pm (the kitchen's last orders), unless the traveler's own picks keep it
// later, and then the day says so. Every saved test trip and the 300 odd trips (tools/beta2/odd-trips.cjs, the plan
// ledger's: afternoon port calls, tender ports, bag days and more), planned as saved and again with every day's list read
// as the guide's suggestions only (the traveler ticked nothing). Checks:
//   said     a lunch after 2:30 pm with a sight before it has the day's line "Lunch is at <time>, later than usual"
//   right    that line's time is the lunch's time, and a sight it says to leave out is a stop of the day whose loss, left
//            out as the traveler would leave it out (unticked on that day, the list then theirs), brings lunch to 2:30 pm
//            or before: the line's words, tried as a traveler would try them (Jan 2 2027, E231: the line had been checked
//            only to name a sight before lunch; on an afternoon port call the sight worth least is often one after lunch,
//            lunch then coming first, and what the words promise had never been tried)
//   app      on a day of the guide's suggestions only, no such line names a sight to leave out: a stop the traveler
//            didn't choose that keeps lunch late is given up by the app (the traveler never has to)
// Each run also plants the ways this went wrong in a copy of the planner (the line never written; stops the traveler
// didn't choose never given up for a late lunch; never given up once visits are shortened for a quick lunch, E232; the
// line naming a sight whose loss doesn't bring lunch on time) and fails if any is not caught. The planted copies are run
// on the trips where the check found a late lunch or a stop given up for one (the days these faults show on); with no
// late lunch on any trip the check can see nothing, and fails (Jan 2 2027, E231: the saved trips' only late lunch, a
// Dubai day, was put right, and the two planted bugs went unseen). No AI, no internet.
// Usage: node tools/beta2/late-lunch-check.cjs [--list]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const dir = fs.existsSync(path.join(__dirname, 'snapshots')) && fs.readdirSync(path.join(__dirname, 'snapshots')).some(f => f.endsWith('.json')) ? path.join(__dirname, 'snapshots') : path.join(__dirname, 'corpus');
// The odd trips, made as the plan ledger makes them (the same every run, made by the real planner for every copy compared).
const ODD_N = 300, ODD_SEED = 1;
function oddTrips() {
  if (process.env.LATE_LUNCH_ODD) return JSON.parse(fs.readFileSync(process.env.LATE_LUNCH_ODD, 'utf8'));
  const f = path.join(os.tmpdir(), `late-lunch-odd-${process.pid}-${Date.now()}.json`);
  const r = cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(ODD_N), '--seed', String(ODD_SEED), '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) throw new Error('the odd trips could not be made: ' + (r.stderr || r.stdout || '').slice(0, 200));
  const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return t;
}
function trips(only) {
  const out = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) { if (only && !only.has(f)) continue;
    const raw = JSON.parse(fs.readFileSync(path.join(dir, f))); if (Array.isArray(raw.days)) out.push({ name: f, raw }); }
  for (const t of oddTrips()) if (!only || only.has(t.name)) out.push({ name: t.name, raw: t.bucket });
  return out;
}
const guideOnly = b => Object.assign({}, b, { legModes: {}, days: b.days.map(d => Object.assign({}, d, { wantsOnly: true, own: false })) });
function check(only) {
  const E = require('./engine.cjs'), PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
  for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f))); places[p.key] = p; }
  const fails = { said: [], right: [], app: [] }, seen = []; let days = 0, late = 0, lines = 0;
  const lunchOf = p => p.items.findIndex(x => x.t === 'meal' && x.meal === 'Lunch' && !x.pinned && !x.chosen && !x.booked && E.fin(x.at));
  for (const { name, raw } of trips(only)) {
    for (const auto of [false, true]) {
      const made = () => { const b = E.applyPlaces(JSON.parse(JSON.stringify(raw)), places); return auto ? guideOnly(b) : b; };
      let plans; try { plans = E.planTrip(made()); } catch (e) { continue; }
      let here = false;
      plans.forEach((p, i) => { if (!p || !p.items) return; days++;
        if ((p.explain || []).some(t => /would make lunch start at /.test(t))) here = true;
        const ix = lunchOf(p);
        if (ix < 0 || p.items[ix].at <= 14 * 60 + 30 || !p.items.slice(0, ix).some(x => x.t === 'stop')) return; late++; here = true;
        const tag = `${name} day ${i}${auto ? ' (guide suggestions only)' : ''}: lunch at ${E.clock(p.items[ix].at)}`;
        const line = (p.explain || []).find(t => /^Lunch is at .*later than usual/.test(t));
        if (!line) { fails.said.push(tag); return; }
        if (!line.startsWith('Lunch is at ' + E.clock(p.items[ix].at) + ',')) fails.right.push(`${tag}: the day says "${line}"`);
        const m = / Leaving out (.+) would let lunch start by /.exec(line); if (!m) return; lines++;
        const stop = p.items.find(x => x.t === 'stop' && x.name === m[1]);
        if (!stop) fails.right.push(`${tag}: names ${m[1]}, not a stop of the day`);
        else {
          // Left out as the traveler leaves a sight out: unticked on that day, which makes the day's list theirs.
          const b = made(), d = b.days[i], id = String(stop.id);
          d.selected = (d.selected || []).filter(x => String(x) !== id); d.mine = (d.mine || []).filter(x => String(x) !== id); d.own = true; d.wantsOnly = false;
          let q = null; try { q = E.planTrip(b)[i]; } catch (e) { q = null; }
          const k = q && q.items ? lunchOf(q) : -1;
          if (k < 0 || q.items[k].at > 14 * 60 + 30) fails.right.push(`${tag}: says leaving out ${m[1]} would let lunch start by 2:30 pm, but left out the day has ${k < 0 ? 'no lunch' : 'lunch at ' + E.clock(q.items[k].at)}`);
        }
        if (auto) fails.app.push(`${tag}: the app kept ${m[1]}, which the traveler didn't choose, and asks the traveler to leave it out`); });
      if (here) seen.push(name);
    }
  }
  return { fails, days, late, lines, seen: [...new Set(seen)] };
}
if (process.env.LATE_LUNCH_ONE) { process.stdout.write(JSON.stringify(check(process.env.LATE_LUNCH_TRIPS ? new Set(JSON.parse(process.env.LATE_LUNCH_TRIPS)) : null))); process.exit(0); }
const list = process.argv.includes('--list'), t0 = Date.now();
const oddFile = path.join(os.tmpdir(), `late-lunch-odd-${process.pid}.json`); fs.writeFileSync(oddFile, JSON.stringify(oddTrips())); process.env.LATE_LUNCH_ODD = oddFile;
const r = check(null);
const names = { said: 'a lunch after 2:30 pm the day says nothing about', right: 'a late-lunch line with the wrong time, or naming a sight whose loss does not bring lunch by 2:30 pm', app: "a late lunch kept for a stop the traveler didn't choose" };
let total = 0; for (const k of Object.keys(names)) { total += r.fails[k].length; console.log(`${String(r.fails[k].length).padStart(4)}  ${names[k]}`); if (list || r.fails[k].length) r.fails[k].slice(0, 20).forEach(m => console.log('      ' + m)); }
console.log(`      ${r.late} late lunches on ${r.days} planned days (saved and odd trips), ${r.lines} naming a sight to leave out; ${r.seen.length} trips with a late lunch or a stop given up for one`);
const noSee = r.late ? 0 : 1; if (noSee) console.log('FAIL no late lunch on any trip: the check has nothing to see its faults on');
// Planted: each must be caught, on the trips where a late lunch or a stop given up for one was found.
const PLANTS = [['the late-lunch line never written', '95-plan.js', 'if (fit.lateLunch) explain.push(', 'if (false) explain.push('],
  ["stops the traveler didn't choose never given up for a late lunch", '70-day.js', 'E.lunchLateBy(cur) > 0 && keep.some(appStop)', 'false'],
  ["stops the traveler didn't choose never given up once visits are shortened for a quick lunch (E232)", '70-day.js', 'if (t && lateForApp()) {', 'if (false) {'],
  ["the line naming a sight whose loss doesn't bring lunch on time", '70-day.js', 'E.lunchLateBy(c) === 0, at: m && m.at }; }).filter(t => t.ok)', 'E.lunchLateBy(c) === 0, at: m && m.at }; }).filter(t => !t.ok)']];
const base = check(new Set(r.seen)), baseN = Object.values(base.fails).reduce((a, v) => a + v.length, 0);
let blind = 0;
for (const [name, file, from, to] of PLANTS) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'late-lunch-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
  const fp = path.join(tmp, 'src', 'engine', file), s = fs.readFileSync(fp, 'utf8');
  if (!s.includes(from)) { console.log(`FAIL planted "${name}" could not be made: the engine text it changes is gone`); blind++; fs.rmSync(tmp, { recursive: true, force: true }); continue; }
  fs.writeFileSync(fp, s.replace(from, to));
  const o = cp.spawnSync(process.execPath, [__filename], { env: Object.assign({}, process.env, { ENGINE_SRC: path.join(tmp, 'src'), LATE_LUNCH_ONE: '1', LATE_LUNCH_TRIPS: JSON.stringify(r.seen) }), encoding: 'utf8', maxBuffer: 1 << 26 });
  fs.rmSync(tmp, { recursive: true, force: true });
  let m; try { m = JSON.parse(o.stdout); } catch (e) { console.log(`FAIL planted "${name}" run broke: ${(o.stderr || '').slice(0, 300)}`); blind++; continue; }
  const n = Object.values(m.fails).reduce((a, v) => a + v.length, 0);
  console.log(`planted (${name}): ${n > baseN ? (n - baseN) + ' more fault(s), caught' : 'NOT caught - BLIND'}`); if (!(n > baseN)) blind++;
}
fs.rmSync(oddFile, { force: true });
console.log(`late-lunch-check: ${total} fault(s) on ${r.days} planned days; planted ${PLANTS.length - blind} of ${PLANTS.length} caught (${Math.round((Date.now() - t0) / 1000)} s)`);
process.exit(total || blind || noSee ? 1 : 0);
