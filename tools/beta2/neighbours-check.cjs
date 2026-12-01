// Neighbours side by side (rule R-44; Richard, Nov 28 2026, his Athens day: "Is the acropolis museum there too", the plan
// went Acropolis, Lycabettus Hill across town, then back to the Acropolis Museum 350 m from where the day had been).
// Two picked sights a short walk apart (E.NEIGHBOUR_KM) are never split by a stop well away from both (E.DETOUR_KM) when
// an order that keeps them together fits the day as well: same stops, no neighbours split anywhere in it, nobody late, lunch kept at its length, ending in time when the day did, ending no more than
// E.SIDE_END_MIN later and riding no more than E.SIDE_ALLOW_MIN minutes more.
// Reads the planner's finished plans for every saved test trip and 300 odd trips, and for every day that splits two
// neighbours plans that day again in each order that joins them (as the traveler's own order). Independent of how the
// planner chose: it only compares finished days.
//   1 CASE      the Athens day itself (Acropolis, its museum, Lycabettus, Kapnikarea, booked lunch in Plaka)
//   2 EVERY DAY every day of every saved trip and odd trip
//   3 PLANTED   the same on a copy of the engine with the rule switched off: the check must fail (else it is blind)
// Usage: node tools/beta2/neighbours-check.cjs [--n 300] [--only trip,trip (to look at a few; the planted part still runs)]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), zlib = require('zlib'), cp = require('child_process');
const ROOT = path.join(__dirname, '..', '..'), arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const N = +arg('n', 300), ONLY = arg('only', ''), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
const places = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8'));
const OFF_FROM = 'if (pick) { order = pick.o; cur = pick.c; } }', OFF_TO = 'if (false) { order = pick.o; } }';
const log = s => console.log(s);
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { return require('./engine.cjs'); } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function oddTrips() { const f = path.join(os.tmpdir(), `neigh-odd-${process.pid}.json`);
  cp.spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', String(N), '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (!fs.existsSync(f)) return null; const t = JSON.parse(fs.readFileSync(f, 'utf8')); fs.rmSync(f, { force: true }); return t; }
const stops = p => p.items.filter(x => x.t === 'stop');
const ride = p => p.items.filter(x => x.t === 'ride').reduce((a, x) => a + (x.min || 0) + (x.wait || 0), 0);
const lunch = p => p.items.some(x => (x.t === 'meal' && x.meal === 'Lunch') || x.lunchIn);
const lunchMin = p => p.items.filter(x => x.t === 'meal' && x.meal === 'Lunch').reduce((a, x) => a + (x.min || 0), 0);
// folded: the day as the live app had it after the Acropolis fold (R-16): the Theatre of Dionysus folded into the
// Acropolis visit, which grew to 2 h 30 min (live build 183afd4c, Nov 28: joining the museum rode 14 min more, the
// allowance was 10, and the museum was left last).
function athensCase(folded) { const c = JSON.parse(fs.readFileSync(path.join(CORPUS, 'athens-booked.json'), 'utf8')), d = c.days[1], sel = ['acromuseum', 'kapnikarea', 'acropolis', 'lycabettus'];
  if (folded) { const a = c.cities.athens; a.sites = a.sites.filter(s => s.id !== 'theatre-dionysus'); a.sites.forEach(s => { if (s.id === 'acropolis') s.minutes = 150; }); }
  Object.assign(d, { selected: sel.slice(), mine: sel.slice(), order: null, locked: null, own: null }); return { name: `athens case${folded ? ', the Acropolis with its parts folded in' : ''} (Acropolis, museum, Lycabettus)`, bucket: c, only: 1 }; }
// And on its own: the museum is the stop just before or after the Acropolis (Richard: "Why are they not together").
function athensFirst(E) { const t = athensCase(true), p = E.planTrip(E.applyPlaces(t.bucket, places))[1]; const st = p && p.items ? stops(p).map(x => String(x.id)) : [];
  return st.length && Math.abs(st.indexOf('acropolis') - st.indexOf('acromuseum')) === 1 ? null : `athens case, folded: the day goes ${st.join(' > ')} (the Acropolis and its museum one after the other was expected)`; }
function run(E, trips) {
  const fails = []; let days = 0, split = 0;
  for (const t of trips) { if (ONLY && !ONLY.split(',').includes(t.name) && t.only == null) continue; let plans; try { plans = E.planTrip(E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), places)); } catch (e) { fails.push(`${t.name}: does not plan (${e.message})`); continue; }
    plans.forEach((p, i) => { if (t.only != null && i !== t.only) return; const d = t.bucket.days[i]; if (!p || !p.items || d.order || (d.own && d.own.length)) return; days++;
      const st = stops(p), sp = E.splitNeighbours(st); if (!sp) return; split++;
      const [a, b] = sp, ids = st.map(x => String(x.id)), r0 = ride(p), had = lunch(p);
      const joins = [ids.slice(0, a + 1).concat([ids[b]], ids.slice(a + 1, b), ids.slice(b + 1)), ids.slice(0, a).concat(ids.slice(a + 1, b), [ids[a]], ids.slice(b))];
      for (const o of joins) { const s = Object.assign({}, t.bucket, { days: t.bucket.days.map((e, j) => j === i ? Object.assign({}, e, { order: o }) : e) });
        let q; try { q = E.planTrip(E.applyPlaces(JSON.parse(JSON.stringify(s)), places))[i]; } catch (e) { continue; } if (!q || !q.items) continue;
        const qs = stops(q).map(x => String(x.id)); if (qs.slice().sort().join() !== ids.slice().sort().join() || E.splitNeighbours(stops(q)) || q.items.some(x => x.late) || (had && !lunch(q)) || lunchMin(q) < lunchMin(p) - 5) continue;
        if (q.end > p.end + E.SIDE_END_MIN || (q.end > p.endBy && p.end <= p.endBy) || ride(q) > r0 + E.SIDE_ALLOW_MIN) continue;
        fails.push(`${t.name} day ${i + 1}: ${st[a].name} and ${st[b].name} (${Math.round(E.hav(st[a], st[b]) * 1000)} m apart) split by ${st.slice(a + 1, b).map(x => x.name).join(', ')}; ${o.join('>')} fits as well (ends ${E.clock ? E.clock(q.end) : q.end} vs ${E.clock ? E.clock(p.end) : p.end}, rides ${ride(q)} vs ${r0} min)`); break; } }); }
  return { fails, days, split };
}
(async () => {
  const E = engine(null), saved = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => ({ name: f.replace(/\.json$/, ''), bucket: JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')) }));
  const odd = oddTrips(); let bad = 0;
  if (!odd) { log('NOT TESTED: the odd trips could not be made'); bad++; }
  const c = run(E, [athensCase(), athensCase(true)]), f1 = athensFirst(E); if (f1) c.fails.push(f1); log(`1 CASE      ${c.fails.length ? 'FAIL ' + c.fails.join('; ') : 'ok   the Acropolis and its museum are planned side by side (as saved, and with its parts folded in)'}`); bad += c.fails.length;
  const all = run(E, saved.concat(odd || [])); log(`2 EVERY DAY ${all.days} days of ${saved.length} saved and ${odd ? odd.length : 0} odd trips; ${all.split} still split two neighbours (timing kept them apart)`);
  if (all.fails.length) { bad += all.fails.length; log(`FAIL ${all.fails.length} days split two neighbours though an order keeping them together fits as well:`); all.fails.slice(0, 10).forEach(f => log('       ' + f)); }
  else log('ok   no day splits two neighbours when an order keeping them together fits as well');
  // 3: the rule switched off in a copy of the engine.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'neigh-src-')); fs.cpSync(path.join(ROOT, 'src'), path.join(tmp, 'src'), { recursive: true });
  const f70 = path.join(tmp, 'src', 'engine', '70-day.js'), t70 = fs.readFileSync(f70, 'utf8');
  if (t70.split(OFF_FROM).length !== 2) { log('NOT TESTED 3 planted: the rule\'s text is not in the engine once (update this check)'); bad++; }
  else { fs.writeFileSync(f70, t70.replace(OFF_FROM, OFF_TO)); const M = engine(path.join(tmp, 'src')), m = run(M, [athensCase(), athensCase(true)].concat(saved));
    if (m.fails.length) log(`3 PLANTED   caught: with the rule off ${m.fails.length} day(s) split neighbours that fit side by side (${m.fails[0].slice(0, 90)}...)`);
    else { bad++; log('3 PLANTED   MISSED: with the rule switched off the check found nothing'); } }
  log(`neighbours-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
