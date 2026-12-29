// Every re-plan on the day, judged by the independent check (T12: SAFE-008, PLAN-020; Dec 29 2026, after E178).
//
// Why it exists: "Running late? Re-plan from now", and the re-plan the app makes by itself when the traveler falls
// behind, plan the rest of the day from where the traveler is, at the time of the re-plan. For weeks the planner never
// read it (E178): the day stayed at its morning times under "Everything left still fits". The fix is checked on the day
// itself in the app (gate part 5c, the on-the-day check), but only on the example trip and at three moments a day. A
// re-plan is planned from a moment no plan before the trip is ever planned from, so a fault there is seen only on the
// day, by a traveler who is already late.
//
// This check re-plans every day of every saved test trip and of the odd trips (unusual cruises, multi-city trips,
// midnight flights, bag days) from every stop and every lunch on it, 15, 45 and 90 min late: the traveler is there,
// its visit done, at the time the plan said to leave it plus the delay, with every stop and meal before it done. The
// re-plan is made as the app makes it (the engine's own E.liveOver, the day planned alone, the places to eat the days
// before it hold kept theirs). Then each re-planned day is read by the independent check (oracle.cjs, which reads only
// what the traveler typed and what the plan shows, never the planner's own back-by, leave-by or flags), and by the rules
// of a re-plan, from the traveler's own facts at that moment (where they are, the time, what they have done). The
// independent check starts the day on the side of the water the traveler is on: across it when the plan they followed
// took a boat there (a lunch across the strait; the check's own reading of that plan, oracle.cjs sideAt):
//   S1 early     a stop or meal planned before the time of the re-plan (the traveler cannot be there: every time after it is wrong)
//   S1 from      the plan starts somewhere else than where the traveler is (every ride and time after it is wrong)
//   S1 overstay  a re-plan too late to be back in time (the plan says it runs over) that still plans a stop or a meal
//                ashore: every minute spent there makes the traveler later still
//   S1 backmoved the time to be back is later than the day's own (S2 when earlier)
//   S1 <every S1 rule of the independent check>: gone, margin, reach, leaveby, unverified, boat, water, terminal, ...
//                A plan that reaches the ship, train or plane too late is a failure unless it says it runs over and goes
//                straight back (overstay): then only the time to be there (margin, gone, reach, leaveby) is not judged,
//                as the traveler is too late for it whatever the plan; everything else still is.
//   S2 notmade   the re-plan could not be made (the app then says so and keeps the plan as it was), or the plan does
//                not start at the time of the re-plan
//   S2 again     a stop the traveler has done is planned again
//   S2 added     a stop the day's plan did not have (a re-plan only ever leaves stops out)
//   S2 <every S2 rule of the independent check>: physics, clock, drift, slowride, about, lunchshut, lunchlate
// It proves itself every run (--proof): on a copy of the engine with one planted defect at a time (the re-plan not read,
// the time to be back moved later, done stops planned again, the day's own picks in place of the stops left, a late
// re-plan not said to run over, the re-plan started away from where the traveler is, or from a bare point with nothing
// known of the place: E180), each must be caught by its own rule.
// Usage: node tools/truth/replan-check.cjs [--corpus] [--trips odd-trips.json] [--fixed] [--show 6] [--proof]
//   --fixed: only days with a time to be at a ship, train or plane. DELAYS=15,45,90. No internet, no AI.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const arg = (k, dflt) => { const i = process.argv.indexOf('--' + k); return i > 0 ? (process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : true) : dflt; };
const ROOT = path.join(__dirname, '..', '..');

// The planted defects (--proof). Each: the engine file, the exact text, what it becomes, the rule that must catch it.
const PLANTS = [
  { id: 'replan-ignored', file: 'engine/30-window.js', from: 'if (d.live && E.fin(d.live.at) && E.fin(d.live.lat) && E.fin(d.live.lng)) {', to: 'if (false && d.live) {', want: /^notmade$/,
    was: 'E178: the planner never reads the re-plan, so the day stays at its morning times' },
  { id: 'replan-back-later', file: 'engine/30-window.js', from: 'w.start = d.live.at; w.head', to: 'w.endBy += 30; w.start = d.live.at; w.head', want: /^(margin|gone)$/,
    was: 'a re-plan that makes everything fit by moving the time to be back 30 min later' },
  { id: 'replan-done-again', file: 'engine/30-window.js', from: '!x.bonus && !done.has(String(x.id))).map(x => String(x.id))', to: '!x.bonus).map(x => String(x.id))', want: /^again$/,
    was: 'the stops the traveler has done are planned again' },
  { id: 'replan-own-picks', file: 'engine/30-window.js', from: '{ facts } : {}), only, locked: null, mealPrefs };',
    to: '{ facts } : {}), locked: null, mealPrefs };', want: /^(added|again)$/,
    was: 'the day re-planned from its own picks, not the stops its plan had left: stops done or never on the plan come back' },
  { id: 'replan-from-elsewhere', file: 'engine/30-window.js', from: 'name: d.live.name || "Where you are", lat: d.live.lat, lng: d.live.lng, minutes: 0', to: 'name: d.live.name || "Where you are", lat: d.live.lat + 0.02, lng: d.live.lng, minutes: 0', want: /^from$/,
    was: 'the re-plan starts about 2 km from where the traveler is' },
  { id: 'replan-start-bare', file: 'engine/30-window.js', from: 'const here = Object.assign({}, d.live.facts || {}, {', to: 'const here = Object.assign({}, {', want: /^water$/,
    was: 'E180: the re-plan starts from a bare point with nothing known of the place: from an island, a taxi back to the ship over the sea' },
  { id: 'replan-over-unsaid', file: 'engine/95-plan.js', from: 'over: fit.r.over > 0,', to: 'over: fit.r.over > 0 && !win.live,', want: /^(margin|gone)$/,
    was: 'a re-plan too late to be back in time that does not say it runs over' },
];

function main() {
  const E = require('../beta2/engine.cjs'), O = require('./oracle.cjs');
  if (typeof E.liveOver !== 'function') { console.log('FAIL the engine has no E.liveOver: the re-plan cannot be made as the app makes it'); process.exitCode = 1; return; }
  const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
  if (fs.existsSync(PD)) for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f))); places[p.key] = p; }
  const trips = [];
  if (arg('trips')) for (const t of JSON.parse(fs.readFileSync(arg('trips')))) trips.push({ name: t.name, b: t.bucket });
  if (arg('corpus') || !arg('trips')) { const dir = path.join(ROOT, 'tools', 'beta2', 'corpus'); for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json')).sort()) trips.push({ name: f.replace(/\.json$/, ''), b: JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }); }
  const DELAYS = String(process.env.DELAYS || '15,45,90').split(',').map(Number).filter(n => n > 0), FIXED = !!arg('fixed'), SHOW = +arg('show', 6);
  const TIME_TO_BE_THERE = new Set(['margin', 'gone', 'reach', 'leaveby']); // not judged on a plan that says it runs over
  const clk = O.clk, found = {}, ex = {}, add = (k, sev, msg) => { found[k] = (found[k] || 0) + 1; (ex[k] = ex[k] || []).push(`${sev} ${msg}`); };
  // The places to eat on a day's plan (as the app holds them for the days before a day planned alone: zz-engine2 alonePlans).
  const eatsOf = p => ((p && p.items) || []).filter(x => (x.t === 'meal' || x.t === 'evening' || (x.t === 'stop' && x.eatPlace)) && x.name && !x.packed && !x.onBoard).map(x => x.name);
  let days = 0, replans = 0, made = 0, overN = 0, leftN = 0; const t0 = Date.now();
  for (const { name, b } of trips) {
    let bb, plans; try { bb = E.applyPlaces(b, places); plans = E.planTrip(bb); } catch (e) { add('error', 'S1', `${name}: the trip could not be planned: ${e.message}`); continue; }
    b.days.forEach((d0, i) => {
      const d = bb.days[i], p = plans[i];
      if (!d || d.noShore || d.type === 'sea' || !p || p.error || !Array.isArray(p.items)) return;
      if (FIXED && !/^(port|embark|departure)$/.test(d.type)) return;
      // The places the traveler can be re-planned from, as the app lists them (live.js replanNow: each stop it visits, and
      // each meal ashore), in the plan's order.
      const at = p.items.filter(x => ((x.t === 'stop' && !x.along) || (x.t === 'meal' && !x.onBoard && !x.packed && !x.during)) && Number.isFinite(x.at) && Number.isFinite(x.lat) && Number.isFinite(x.lng));
      if (!at.some(x => x.t === 'stop')) return; days++;
      const own = new Set(eatsOf(p)), held = plans.map((q, j) => j >= i ? [] : eatsOf(q).filter(n => !own.has(n)));
      const ctx = { places: places[d.city], wet: O.wetOf(E, bb, d), chose: O.choseOf(b), resolved: d.point };
      const had = new Set(p.items.filter(x => x.t === 'stop' && x.id != null).map(x => String(x.id)));
      at.forEach((x, k) => { for (const delay of DELAYS) {
        const now = Math.round(x.at + (x.min || 0) + delay); if (now >= 1435) continue;
        const doneItems = at.slice(0, k + 1), L = { at: now, lat: x.lat, lng: x.lng, name: x.name, finish: 0,
          done: doneItems.filter(y => y.t === 'stop' && y.id != null).map(y => y.id), ate: [...new Set(doneItems.filter(y => y.t === 'meal').map(y => y.meal || 'Lunch'))] };
        const tag = `${name} day ${i + 1} ${d.type} ${d.city || ''}: from ${x.name} at ${clk(now)} (${delay} min late)`;
        replans++;
        let lp; try { const over = E.liveOver(L, p, d.mealPrefs);
          const b2 = Object.assign({}, bb, { days: bb.days.map((y, j) => j === i ? Object.assign({}, y, { alone: true }, over) : held[j].length ? Object.assign({}, y, { heldEats: held[j] }) : y) });
          b2.cities = E.citiesFor(b2, i); lp = (E.planTrip(b2) || [])[i];
        } catch (e) { add('notmade', 'S2', `${tag}: the re-plan threw ${e.message}`); continue; }
        if (!lp || lp.error || !Array.isArray(lp.items)) { add('notmade', 'S2', `${tag}: could not be re-planned (${(lp && lp.error) || 'no plan'})`); continue; }
        if (Math.round(lp.start) !== now) { add('notmade', 'S2', `${tag}: the plan starts at ${clk(lp.start)}, not at the time of the re-plan`); continue; }
        made++; if (lp.over) overN++;
        const st = lp.items.find(y => y.t === 'start'); if (!st || !Number.isFinite(st.lat) || !Number.isFinite(st.lng) || O.hav(st, L) > 0.15) add('from', 'S1', `${tag}: the plan starts at ${st ? (st.name || 'a place') + (Number.isFinite(st.lat) ? ', ' + O.hav(st, L).toFixed(1) + ' km away' : ' with no place on the map') : 'no place'}`);
        const visits = lp.items.filter(y => (y.t === 'stop' || (y.t === 'meal' && !y.onBoard)) && Number.isFinite(y.at));
        visits.filter(y => y.at < now - 0.5).forEach(y => add('early', 'S1', `${tag}: ${y.name} planned at ${clk(y.at)}, before the re-plan`));
        const done = new Set(L.done.map(String));
        lp.items.filter(y => y.t === 'stop' && y.id != null && done.has(String(y.id))).forEach(y => add('again', 'S2', `${tag}: ${y.name}, done, is planned again at ${clk(y.at)}`));
        lp.items.filter(y => y.t === 'stop' && y.id != null && !had.has(String(y.id))).forEach(y => add('added', 'S2', `${tag}: ${y.name} at ${clk(y.at)} was not on the day's plan`));
        if (Number.isFinite(p.endBy) && Number.isFinite(lp.endBy) && Math.round(lp.endBy) !== Math.round(p.endBy)) add('backmoved', lp.endBy > p.endBy ? 'S1' : 'S2', `${tag}: the time to be back moved from ${clk(p.endBy)} to ${clk(lp.endBy)}`);
        const keptIds = new Set(lp.items.filter(y => y.t === 'stop' && y.id != null).map(y => String(y.id)));
        if (p.items.some(y => y.t === 'stop' && y.id != null && !y.bonus && !done.has(String(y.id)) && !keptIds.has(String(y.id)))) leftN++;
        if (lp.over) visits.filter(y => !(y.t === 'stop' && String(y.id) === 'live-here')).forEach(y => add('overstay', 'S1', `${tag}: the plan runs past the time to be back (${clk(lp.end)}, ${clk(lp.endBy)} to be back), yet plans ${y.name} at ${clk(y.at)}`));
        const away0 = O.sideAt(p.items, ctx.wet, p.items.indexOf(x));
        for (const f of O.checkDay(d, lp, Object.assign({}, ctx, { away0, home: p.items.find(y => y.t === 'start') }))) { if (lp.over && TIME_TO_BE_THERE.has(f.rule)) continue; add(f.rule, f.sev, `${tag}: ${f.msg}${TIME_TO_BE_THERE.has(f.rule) ? ' (and the plan does not say it runs over)' : ''}`); }
      } });
    });
  }
  const secs = Math.round((Date.now() - t0) / 1000);
  console.log(`Every re-plan on the day: ${trips.length} trips, ${days} days with stops${FIXED ? ' and a time to be at a ship, train or plane' : ''}, ${replans} re-plans (${DELAYS.join(', ')} min late at every stop and lunch), ${made} made, ${overN} too late to be back in time and saying so, ${leftN} with stops left out (${secs} s)`);
  const order = ['error', 'notmade', 'early', 'from', 'overstay', 'backmoved', 'again', 'added', 'terminal', 'gone', 'margin', 'reach', 'leaveby', 'before', 'night', 'unverified', 'boat', 'backwait', 'water', 'notetime', 'about', 'physics', 'clock', 'drift', 'slowride', 'lunchshut', 'lunchlate'];
  for (const k of order.concat(Object.keys(found).filter(k => !order.includes(k)))) { const n = found[k] || 0; console.log(`${n ? 'FAIL' : 'ok  '} ${k.padEnd(9)} ${n}`); (ex[k] || []).slice(0, SHOW).forEach(e => console.log('       ' + e)); }
  if (!replans) console.log('NOT TESTED: no day was re-planned');
  if (process.env.ALL) fs.writeFileSync(process.env.ALL, JSON.stringify(ex, null, 1));
  process.exitCode = Object.keys(found).length || !replans ? 1 : 0;
  return { found, replans };
}

// --proof: each planted defect, on a copy of the engine, caught by its own rule (the saved trips' days with a time to be
// at a ship, train or plane; a planted defect that changes nothing is a failure of the proof, never a pass).
function proof() {
  let bad = 0; const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'replan-proof-'));
  for (const m of PLANTS) {
    const src = path.join(tmp, m.id); fs.cpSync(path.join(ROOT, 'src'), src, { recursive: true });
    const f = path.join(src, m.file), s = fs.readFileSync(f, 'utf8');
    if (s.split(m.from).length !== 2) { console.log(`FAIL planted defect ${m.id}: its text is not found once in ${m.file} (the engine changed: write the plant again)`); bad++; continue; }
    fs.writeFileSync(f, s.replace(m.from, m.to));
    const r = spawnSync(process.execPath, [__filename, '--corpus', '--fixed', '--show', '0'], { env: Object.assign({}, process.env, { ENGINE_SRC: src, DELAYS: process.env.DELAYS || '15,45,90' }), encoding: 'utf8', maxBuffer: 64 << 20 });
    const fails = [...String(r.stdout).matchAll(/^FAIL (\S+)\s+(\d+)/gm)].map(x => ({ rule: x[1], n: +x[2] })), own = fails.filter(x => m.want.test(x.rule));
    const ok = r.status === 1 && own.length > 0;
    console.log(`${ok ? 'PASS' : 'FAIL'} planted defect ${m.id} (${m.was}): ${own.length ? 'caught by ' + own.map(x => `${x.rule} ${x.n}`).join(', ') : 'NOT caught by its own rule'}${fails.length ? ` (all failing rules: ${fails.map(x => `${x.rule} ${x.n}`).join(', ')})` : ''}`);
    if (!ok) bad++;
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`Planted defects: ${PLANTS.length - bad} of ${PLANTS.length} caught by their own rule`);
  if (bad) process.exitCode = 1;
}

if (require.main === module) { if (arg('proof')) proof(); else main(); }
module.exports = { PLANTS };
