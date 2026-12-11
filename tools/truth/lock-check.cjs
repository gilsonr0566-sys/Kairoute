// R-43 planner check: locking a day (the heart) never changes a plan, on every saved test trip. Richard, Nov 28 (his
// Jun 30 in Athens): "I went to lock it and it took a site off." The Beta 2 planner plans the whole trip at once; the lock
// used to reach it as a new input that put locked days first in the planning order, so one tap moved sights and places to
// eat between days (32 of 148 taps on the saved trips changed a day, the locked one or another).
//   TAP    every saved trip, every day with a plan, hearted one after another as a traveler does: after each tap EVERY
//          day's plan (stops, times, lengths, meals, notes) is what it was before the tap;
//   DRIFT  then new guide data (a must-see beside each locked day's first stop, the places to eat in reverse order): every
//          locked day keeps its stops in their order and its places to eat; a stop it loses must carry the planner's
//          reason. The same data on the trip with no locks must change some plan (or the drift tests nothing).
// It then plants the bugs of this class in copies of the engine and fails if any goes unseen.
// Usage: node tools/truth/lock-check.cjs [corpus dir]. Exit 1 on a failure.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const DIR = process.argv[2] && !process.argv[2].startsWith('--') ? path.resolve(process.argv[2]) : path.join(ROOT, 'tools', 'beta2', 'corpus');

function run() {
  const E = require(path.join(ROOT, 'tools', 'beta2', 'engine.cjs'));
  const sig = ep => !ep || ep.error ? 'no plan: ' + ((ep && ep.error) || '') : ep.items.filter(x => x.t !== 'ride').map(x => (x.t === 'stop' ? '' : x.t + ':') + (x.name || x.id) + '@' + x.at + '+' + x.min).join(' > ') + ' || ' + (ep.explain || []).join(' / ');
  // (a meal in the order of the day: where lunch sits among the stops is part of the day, as the Day plan shows it; Dec 11)
  const shape = ep => !ep || ep.error ? '' : ep.items.filter(x => x.t === 'stop' || ((x.t === 'meal' || x.t === 'evening') && !x.packed && !x.onBoard)).map(x => x.t === 'stop' ? x.id : x.meal + ':' + x.name).join(' > ');
  // What the app keeps when the heart is tapped (zz-engine2.js lockOfPlan) and sends back (ready.js lockForEngine).
  const lockOf = ep => { const st = ep.items.filter(x => x.t === 'stop' && x.id != null), real = x => !x.packed && !x.onBoard && x.name; const mins = {}; st.forEach(x => { if (x.fitMin) mins[x.id] = [x.fitMin, x.trimmedFrom]; });
    return { picks: [...new Set(st.map(x => x.id).concat(ep.folded || []))], order: st.map(x => x.id), mins,
      meals: { Lunch: ep.items.filter(x => x.t === 'meal' && x.meal === 'Lunch' && real(x)).map(x => x.name), Dinner: ep.items.filter(x => (x.t === 'evening' || (x.t === 'meal' && x.meal === 'Dinner')) && real(x)).map(x => x.name) },
      lunchAt: (() => { const k = ep.items.findIndex(x => x.t === 'meal' && x.meal === 'Lunch' && real(x)); if (k < 0) return null; const pr = ep.items.slice(0, k).filter(x => x.t === 'stop' && x.id != null).pop(); return pr ? String(pr.id) : '^'; })() }; };
  const bad = []; let taps = 0, trips = 0, drifted = 0, held = 0, controlMoved = 0;
  for (const f of fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort()) {
    const b0 = JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); if (!Array.isArray(b0.days) || !b0.cities) continue; trips++;
    const b = JSON.parse(JSON.stringify(b0)); let prev = E.planTrip(JSON.parse(JSON.stringify(b)));
    // TAP
    b.days.forEach((d, i) => {
      const ep = prev[i]; if (!ep || ep.error || !(ep.items || []).some(x => x.t === 'stop')) return; taps++;
      d.locked = lockOf(ep); const now = E.planTrip(JSON.parse(JSON.stringify(b)));
      now.forEach((p, j) => { const a = sig(prev[j]), z = sig(p); if (a !== z && bad.length < 40) bad.push(`${f}: hearting day ${i + 1} (${d.date}) changed day ${j + 1}${j === i ? ' (the one locked)' : ''}: "${a.slice(0, 140)}" became "${z.slice(0, 140)}"`); });
      prev = now;
    });
    // DRIFT
    const lockedIx = b.days.map((d, i) => d.locked ? i : -1).filter(i => i >= 0); if (!lockedIx.length) continue;
    const plant = bk => { lockedIx.forEach((i, k) => { const ep = prev[i], c = bk.cities[bk.days[i].city]; if (!c) return; const s0 = ep.items.find(x => x.t === 'stop' && E.fin(x.lat)); if (!s0) return;
        const like = (c.sites || []).find(s => String(s.id) === String(s0.id)) || {};
        // and a place to eat right beside each of its stops (the nearest place for lunch or dinner, were the day planned again)
        const r0 = (c.restaurants || []).find(r => r && E.fin(r.lat) && !E.genericEat(r.name || ''));
        if (r0) ep.items.filter(x => x.t === 'stop' && E.fin(x.lat)).forEach((x, n) => c.restaurants.unshift(Object.assign({}, r0, { name: 'Lock Check Taverna ' + k + '-' + n, lat: +x.lat + 0.0002, lng: +x.lng + 0.0002 })));
        (c.sites = c.sites || []).unshift(Object.assign({}, like, { id: 'lock-check-mustsee-' + k, name: 'Lock Check Must-See ' + k, lat: +s0.lat + 0.0005, lng: +s0.lng + 0.0005, minutes: 20, mustSee: true, unesco: true, worth: 1000, quick: false })); });
      for (const c of Object.values(bk.cities)) if (Array.isArray(c.restaurants)) c.restaurants.reverse(); return bk; };
    const bl = plant(JSON.parse(JSON.stringify(b))), after = E.planTrip(bl);
    lockedIx.forEach(i => { drifted++; const p = after[i];
      if (shape(p) === shape(prev[i])) { held++; return; }
      const lost = prev[i].items.filter(x => x.t === 'stop' && !(p.items || []).some(y => y.t === 'stop' && String(y.id) === String(x.id)));
      const added = (p.items || []).filter(x => x.t === 'stop' && !prev[i].items.some(y => y.t === 'stop' && String(y.id) === String(x.id)));
      const unsaid = lost.filter(x => !((p.dropWhy || {})[x.id]));
      if (added.length || unsaid.length || (!lost.length)) bad.push(`${f}: new guide data changed locked day ${i + 1} (${b.days[i].date}): "${shape(prev[i]).slice(0, 160)}" became "${shape(p).slice(0, 160)}"${added.length ? ' (added ' + added.map(x => x.name).join(', ') + ')' : ''}${unsaid.length ? ' (lost with no reason: ' + unsaid.map(x => x.name).join(', ') + ')' : ''}`);
      else held++; });
    // The same new data with no day locked must reach some plan (else DRIFT proves nothing for this trip).
    const free = plant(JSON.parse(JSON.stringify(b0))), raw0 = E.planTrip(JSON.parse(JSON.stringify(b0))), raw1 = E.planTrip(free);
    if (raw1.some((p, j) => shape(p) !== shape(raw0[j]))) controlMoved++;
  }
  return { bad, taps, trips, drifted, held, controlMoved };
}

const PLANTS = [
  // The bug Richard met (Nov 28): the lock reaches the planner as an input that puts locked days first, and is never held.
  ['the lock reorders the planner (locked days first), and is never held', '95-plan.js', [
    ['if (!days.some(lockOf)) return planAllRaw(bucket);', 'return planAllRaw(Object.assign({}, bucket, { days: days.map(d => Object.assign({}, d, { locked: null, lockFirst: !!d.locked })) }));'],
    ['const order = days.map((d, i) => i);', 'const order = days.map((d, i) => i).sort((a, b) => (days[b].lockFirst ? 1 : 0) - (days[a].lockFirst ? 1 : 0) || a - b);']]],
  ['a tap sends the pins straight to the planner', '95-plan.js', [['const held = new Set(), run', 'const held = new Set(days.map((d, i) => i)), run']]],
  // Dec 11 gate (new street routes): a locked Athens day kept its stops and its lunch place, but lunch moved past the Acropolis.
  ['a locked day\'s lunch not held in its place', '95-plan.js', [['if (L.lunchAt != null && lunchAt() !== String(L.lunchAt)) return false;', ''], ['const mealAt = p.lunchAt != null &&', 'const mealAt = false &&']]],
  ['a locked day not held when new data comes', '95-plan.js', [['if (!drift.length) break; drift.forEach(i => held.add(i)); out = run();', 'break;']]],
  ['a held day takes new sights', '95-plan.js', [['const fitPool = d.pinned ? pool.filter(s => d.only.map(String).includes(String(s.id))) : pool;', 'const fitPool = pool;'], ['only: p.picks.slice(), order:', 'only: null, order:']]],
  ['a held day eats anywhere', '70-day.js', [['const held = ctx.eatHeld ? ctx.eatHeld[meal] || new Set() : null;', 'const held = null;']]],
];

if (process.env.LOCK_CHECK_CHILD) { process.stdout.write(JSON.stringify(run())); process.exit(0); }
const real = run();
real.bad.forEach(m => console.log('FAIL ' + m));
if (real.controlMoved === 0) console.log('FAIL the new guide data changed no plan on any trip with no day locked: the drift part tests nothing');
console.log(`lock-check: ${real.trips} saved trips, ${real.taps} heart taps (every day, one after another): ${real.bad.filter(m => / hearting /.test(m)).length} changed a plan; new guide data: ${real.held} of ${real.drifted} locked days held (it changed plans with no lock on ${real.controlMoved} trips)`);
let blind = 0;
for (const [name, file, edits] of process.env.NO_PLANTS ? [] : PLANTS) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lock-plant-')); fs.cpSync(path.join(ROOT, 'src'), path.join(dir, 'src'), { recursive: true });
  const fp = path.join(dir, 'src', 'engine', file); let s = fs.readFileSync(fp, 'utf8'), ok = true;
  for (const [a, z] of edits) { if (!s.includes(a)) { ok = false; break; } s = s.split(a).join(z); }
  if (!ok) { console.log(`FAIL the planted copy "${name}" could not be made: the code it changes is gone`); blind++; fs.rmSync(dir, { recursive: true, force: true }); continue; }
  fs.writeFileSync(fp, s);
  let r; try { r = JSON.parse(execFileSync(process.execPath, [__filename, DIR], { env: Object.assign({}, process.env, { LOCK_CHECK_CHILD: '1', ENGINE_SRC: path.join(dir, 'src') }), maxBuffer: 64 << 20 }).toString()); }
  catch (e) { r = { bad: ['the planted copy crashed: ' + String(e.message).split('\n')[0]] }; }
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(`planted (${name}): ${r.bad.length} finding(s)${r.bad.length ? ' e.g. ' + r.bad[0].slice(0, 170) : ' - BLIND'}`); if (!r.bad.length) blind++;
}
if (!process.env.NO_PLANTS) console.log(blind ? `lock-check: ${blind} of ${PLANTS.length} planted copies went unseen` : `lock-check: planted ${PLANTS.length} of ${PLANTS.length} caught`);
process.exit(real.bad.length || blind || real.controlMoved === 0 ? 1 : 0);
