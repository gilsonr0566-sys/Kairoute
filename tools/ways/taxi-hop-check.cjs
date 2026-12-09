#!/usr/bin/env node
// Rule R-12 check, taxi with a hop (Dec 9): a public way whose taxi parts take as long as its ride on the line is a taxi
// ride with a short hop on a line, never offered as a public way. Found by the AI review of the live Naples day (d15):
// "Metro Linea 1 · 28 min: walk 7 min to Dante, 3 min ride (1 stop), then taxi 11 min from Municipio" was planned over a
// 23 min taxi straight there. On the engine (src/engine): such an answer is never an option and the ride is the taxi; a
// real metro ride with walks at both ends stays; a long train reached by a short taxi stays (taxi 9 min, ride 70 min:
// Civitavecchia to Rome); the traveler's own chosen row stays. Engine copies with the rule removed, or with only the
// taxi at the start counted, must fail (planted bugs).
// Usage: node tools/ways/taxi-hop-check.cjs   (exit 1 on any failure)
'use strict';
const fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.join(__dirname, '..', '..');
function engineAt(src) { process.env.ENGINE_SRC = src; const k = require.resolve('../beta2/engine.cjs'); delete require.cache[k]; const E = require(k); delete process.env.ENGINE_SRC; return E; }
const metro = (id, ride, acc, egr) => ({ id, mode: 'subway', kind: 'Metro', label: 'Metro Linea 1', ride, wait: 7, access: acc, egress: egr,
  min: acc.min + 7 + ride + egr.min, km: 2, steps: [] });
const walkTo = m => ({ how: 'walk', min: m, km: +(m * 0.075).toFixed(2) }), taxiTo = m => ({ how: 'taxi', min: m, km: +(m * 0.25).toFixed(2) });
function checks(E) {
  const out = [], t = (c, m) => { if (!c) out.push(m); };
  const A = { lat: 40.8494, lng: 14.2556 }, B = { lat: 40.8282, lng: 14.2478 }; // Sansevero Chapel to Castel dell'Ovo, about 2.4 km
  const est = (L, modes) => E.makeTravel({ walk: 'medium' }, modes || {}, null, null, () => L, null).estimate(A, B);
  const ids = r => (r.options || []).map(o => o.ans && o.ans.id).filter(Boolean);
  const hopEnd = metro('hop-end', 3, walkTo(7), taxiTo(11)), hopStart = metro('hop-start', 3, taxiTo(11), walkTo(7)), real = metro('real', 12, walkTo(5), walkTo(4));
  t(typeof E.taxiHop === 'function', 'the engine has the rule (E.taxiHop)');
  let r = est([hopEnd]); t(!ids(r).includes('hop-end') && r.mode !== 'transit', 'a 3-min metro hop with an 11-min taxi after it is not offered, the taxi is the ride (got ' + r.how + ')');
  r = est([hopStart]); t(!ids(r).includes('hop-start') && r.mode !== 'transit', 'a 3-min metro hop with an 11-min taxi before it is not offered (got ' + r.how + ')');
  r = est([hopEnd, real]); t(ids(r).includes('real') && !ids(r).includes('hop-end'), 'a real metro ride with walks at both ends stays, the hop does not');
  r = est([hopEnd], { [E.pairKey(A, B)]: 'metro' }); t(ids(r).includes('hop-end'), "the traveler's own chosen row stays");
  // A long train reached by a short taxi (Civitavecchia station from the pier, then 70 min to Rome) is a real public way.
  const P = { lat: 42.0936, lng: 11.7869 }, R = { lat: 41.9009, lng: 12.5013 };
  const train = { id: 'fl5', mode: 'train', kind: 'Train', label: 'Train FL5', ride: 70, wait: 18, access: taxiTo(9), egress: walkTo(12), min: 109, km: 79, steps: [] };
  const rt = E.makeTravel({ walk: 'medium' }, {}, null, null, () => [train], null).estimate(P, R);
  t((rt.options || []).some(o => o.ans && o.ans.id === 'fl5'), 'a 70-min train reached by a 9-min taxi is still offered');
  return out; }
let fails = 0; const say = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
const real = checks(engineAt(path.join(ROOT, 'src')));
real.forEach(m => say(false, m)); if (!real.length) say(true, 'engine: 6 taxi-hop checks pass');
const PLANTS = {
  'rule removed': s => s.replace('return tx > 0 && E.fin(o.ride) && tx >= +o.ride;', 'return false;'),
  'only the taxi at the start counted': s => s.replace('tx = o ? t(o.access) + t(o.egress) : 0', 'tx = o ? t(o.access) : 0') };
for (const [name, plant] of Object.entries(PLANTS)) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'taxihop-')); fs.cpSync(path.join(ROOT, 'src'), tmp, { recursive: true });
  const f = path.join(tmp, 'engine', '10-travel.js'), t0 = fs.readFileSync(f, 'utf8'), t1 = plant(t0);
  if (t1 === t0) { say(false, 'planted copy could not be made: ' + name); fs.rmSync(tmp, { recursive: true, force: true }); continue; }
  fs.writeFileSync(f, t1); let caught; try { caught = checks(engineAt(tmp)).length > 0; } catch (e) { caught = true; }
  say(caught, 'planted, ' + (caught ? 'caught' : 'NOT caught') + ': ' + name); fs.rmSync(tmp, { recursive: true, force: true }); }
console.log('Taxi-hop check (R-12): ' + (6 + Object.keys(PLANTS).length) + ' checks, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
