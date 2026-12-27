// Progress score: what a traveler gets, counted (Richard, Dec 3 2026, agreeing to replace the readiness percentage:
// "you were going 24/7 and I needed to be able to see if that investment was working"). Every number here is something
// a traveler gets and Richard can check for himself on the screen. Nothing about how well we test is in it.
// See docs/qa/PROGRESS.md.
//
// The unit is a PLACE (a city or port the app has prepared data for, tools/places/data). A place is "fully checked" when
// a traveler planning there gets all three of:
//   1. Guide-checked groupings: a guide's judgment of which sights are one visit, which belong side by side, and which
//      ride a local takes (tools/judged/<place>.json, R-46).
//   2. Checked ride times: every different ride on the test trips' plans there has a time confirmed by a source the app
//      doesn't use (operators' timetables, measured street routes; tools/truth/real-world-cache.json), and is right.
//   3. Checked opening hours: every planned sight there that needs opening hours has them checked against its own
//      official website (src/engine-data/hours-checked.js). Hours read only on a second-hand source (a tourist board,
//      a travel guide: the official page couldn't be read, or gives none) are counted on a line of their own, never as
//      checked on the official website (Dec 26 2026: until then they were, 33 of the 122 sights then counted, the
//      Eiffel Tower, the Prado and the Colosseum among them). A reading saved before that (no def) is not compared
//      with one after it on these two numbers.
// A place no test trip plans in can't show 2 or 3, so it isn't counted as fully checked.
// Plus one number that needs testing to be running: test trips right on the first try (docs/qa/first-try.json, written
// by the weekly outside test). Until that file exists the line says "not measured yet", never a guess.
//
// Usage: node tools/truth/progress-score.cjs [--save] [--json] [--places]
//   --save adds this reading to the history (/mnt/project-files/qa/progress-history.json when that folder exists, else
//   docs/qa/progress-history.json); the change is against the last saved reading.  --places lists every place.
// Exit 0 always: it measures, it doesn't gate. Runs offline on the saved test trips; runs no test cycle.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), QA = path.join(ROOT, 'docs', 'qa');
const has = k => process.argv.includes('--' + k);
const HIST = process.env.PROGRESS_HISTORY || (fs.existsSync('/mnt/project-files/qa/') ? '/mnt/project-files/qa/progress-history.json' : path.join(QA, 'progress-history.json'));
const FAKE = new Set(['example-cay']); // a made-up island used only by tests

const PD = path.join(ROOT, 'tools', 'places', 'data'), places = {};
for (const f of fs.readdirSync(PD).filter(f => f.endsWith('.json'))) { const p = JSON.parse(fs.readFileSync(path.join(PD, f), 'utf8')), k = f.replace(/\.json$/, ''); if (!FAKE.has(k)) places[k] = { key: k, name: p.name, judged: false, rides: 0, ridesOk: 0, back: 0, backOk: 0, sights: 0, sightsOk: 0, sightsSecond: 0, secondHand: [], noHours: [] }; }
const keyOf = city => String(city || '').trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// 1. Guide judgments
const JD = path.join(ROOT, 'tools', 'judged');
for (const f of fs.readdirSync(JD).filter(f => f.endsWith('.json'))) { const k = f.replace(/\.json$/, ''); if (places[k]) places[k].judged = true; }

// 2 and 3. Rides and opening hours on the test trips' plans, from the release gate's own real-world comparison.
const E = require(path.join(ROOT, 'tools', 'beta2', 'engine.cjs'));
const seenSight = new Set();
require('./real-world-gate.cjs').compare(path.join(ROOT, 'tools', 'beta2', 'engine.cjs'), {
  ride(r) { const p = places[keyOf(r.city)]; if (!p) return; p.rides++; if (r.measured && r.right) p.ridesOk++; if (r.back) { p.back++; if (r.measured && r.right) p.backOk++; } },
  plan(name, trip, plans) {
    trip.days.forEach((d, i) => { const p = places[keyOf(d.city)], pl = plans[i]; if (!p || !pl || !pl.items) return;
      for (const x of pl.items) { if (x.t !== 'stop' || !x.hours || !x.hours.need) continue;
        const id = p.key + '|' + x.name; if (seenSight.has(id)) continue; seenSight.add(id);
        // the stop as the planner reads it: its id and Wikidata id too, which find its entry first (E157)
        const q = { id: x.id, wd: x.wd || x.wikidata, name: x.name, lat: x.lat, lng: x.lng };
        // an entry that could find no hours ("unknown ...") is not hours checked (E161)
        p.sights++; const c0 = E.checkedHoursFor(q, d.city) || E.checkedHoursFor(q, p.name), c = c0 && !/^\s*unknown\b/i.test(c0.oh || '') ? c0 : null;
        if (c && c.by === 'official') p.sightsOk++; else if (c) { p.sightsSecond++; p.secondHand.push(x.name); } else p.noHours.push({ name: x.name, lat: x.lat, lng: x.lng, area: !!(E.isOpenArea(x) || E.isAreaKind(x)) }); } });
  },
});

const list = Object.values(places).sort((a, b) => a.name.localeCompare(b.name));
for (const p of list) {
  p.tried = p.rides > 0;
  p.ridesChecked = p.tried && p.ridesOk === p.rides;
  p.hoursChecked = p.tried && p.sightsOk === p.sights;
  p.full = p.judged && p.ridesChecked && p.hoursChecked;
}
const sum = k => list.reduce((s, p) => s + p[k], 0), count = k => list.filter(p => p[k]).length;
let firstTry = null;
try { const ft = JSON.parse(fs.readFileSync(path.join(QA, 'first-try.json'), 'utf8')); if (ft && Array.isArray(ft.trips) && ft.trips.length) firstTry = { run: ft.run || '', right: ft.trips.filter(t => t.right === true).length, of: ft.trips.length }; } catch (e) { /* not measured yet */ }

const DEF = 2; // the hours counted from official websites only (Dec 26 2026, see the top)
const reading = {
  at: new Date().toISOString(), def: DEF,
  places: list.length,
  full: count('full'),
  judged: count('judged'),
  rides: sum('rides'), ridesOk: sum('ridesOk'), back: sum('back'), backOk: sum('backOk'),
  sights: sum('sights'), sightsOk: sum('sightsOk'), sightsSecond: sum('sightsSecond'),
  firstTry,
};

let hist = []; try { hist = JSON.parse(fs.readFileSync(HIST, 'utf8')); } catch (e) { /* first reading */ }
const last = hist[hist.length - 1] || null, same = last && last.def === DEF ? last : null; // same: a reading counted the same way
const central = iso => new Date(iso).toLocaleString('en-US', { timeZone: 'America/Chicago', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const chg = (now, before) => before == null ? '' : now > before ? ` (up ${now - before})` : now < before ? ` (down ${before - now})` : ' (same)';

if (has('json')) { console.log(JSON.stringify({ reading, places: list }, null, 1)); }
else {
  const L = [];
  L.push(`PROGRESS  ${reading.full} of ${reading.places} places fully checked${last && !same ? ' (opening hours now counted from official websites only, so not compared)' : chg(reading.full, same && same.full)}${last ? ', since ' + central(last.at) + ' Central' : ''}`);
  L.push('');
  L.push('| What a traveler gets | Now | Change |');
  L.push('|---|---|---|');
  L.push(`| Places where a guide has checked which sights go together and which ride to take | ${reading.judged} of ${reading.places} |${chg(reading.judged, last && last.judged)} |`);
  L.push(`| Ride times on the test trips confirmed by real timetables and street routes | ${reading.ridesOk} of ${reading.rides} |${chg(reading.ridesOk, last && last.ridesOk)} |`);
  L.push(`| ... of them, rides back to a ship, train or flight | ${reading.backOk} of ${reading.back} |${chg(reading.backOk, last && last.backOk)} |`);
  L.push(`| Sights on the test trips whose opening hours are checked on their official website | ${reading.sightsOk} of ${reading.sights} |${chg(reading.sightsOk, same && same.sightsOk)} |`);
  L.push(`| ... and sights whose hours come from a second-hand source only (a tourist board or travel guide), not yet from their official page | ${reading.sightsSecond} of ${reading.sights} |${chg(reading.sightsSecond, same && same.sightsSecond)} |`);
  L.push(`| Test trips right on the first try | ${firstTry ? `${firstTry.right} of ${firstTry.of}` : 'not measured yet (no weekly outside test has written it yet)'} |${firstTry && last && last.firstTry ? chg(firstTry.right, last.firstTry.right) : ''} |`);
  if (has('places')) {
    L.push('', '| Place | Guide-checked | Ride times checked | Opening hours checked | Fully checked |', '|---|---|---|---|---|');
    for (const p of list) L.push(`| ${p.name} | ${p.judged ? 'yes' : 'no'} | ${p.tried ? `${p.ridesOk} of ${p.rides}` : 'no test trip'} | ${p.tried ? `${p.sightsOk} of ${p.sights}${p.sightsSecond ? ` (and ${p.sightsSecond} second-hand)` : ''}` : 'no test trip'} | ${p.full ? 'YES' : 'no'} |`);
  }
  console.log(L.join('\n'));
}
if (has('save')) { hist.push(reading); fs.mkdirSync(path.dirname(HIST), { recursive: true }); fs.writeFileSync(HIST, JSON.stringify(hist, null, 1) + '\n'); }
