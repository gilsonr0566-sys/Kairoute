// Planted defects for the sight rules (Nov 23 2026; QA standard KAI-QA-001 section 8). Each mutant puts back, in a copy
// of the built app, one way the sight list has really gone wrong (most reached an outside tester first: docs/qa/escapes.md).
// The sight rules check then runs on that broken copy and must fail. A mutant it does not catch means a class of sight bug
// the gate is blind to, and this run fails. A mutant whose text is no longer in the build is NOT TESTED (also a failure),
// never "caught". Engine mutants are in tools/truth/mutants.cjs; these change the app's own sight rules.
// Usage: node tools/truth/sight-mutants.cjs [beta2-site/index.html] [--only id,id]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawnSync } = require('child_process');
const argv = process.argv.slice(2), oi = argv.indexOf('--only'), ONLY = oi >= 0 ? argv[oi + 1].split(',') : [];
const file = path.resolve(argv.find((a, i) => !a.startsWith('--') && argv[i - 1] !== '--only') || 'beta2-site/index.html');
const CHECK = path.join(__dirname, '..', 'beta2', 'sight-rules-check.cjs');
const MUTANTS = [
  { id: 'gone-offered', from: '  if (srcGone(x)) return true;', to: '  if (false) return true;',
    was: 'The demolished Bastille offered as a must-see (outside test, Nov 22; escapes E5)' },
  { id: 'stadium-as-sight', from: 'if (srcHas2(x, /^(stadium|arena|sports-venue)$/) &&', to: 'if (false && srcHas2(x, /^(stadium|arena|sports-venue)$/) &&',
    was: 'A football stadium listed as a sight (first-timer walk, Nov 22; escapes E6)' },
  { id: 'organisation-as-sight', from: 'if (!srcHas2(x, SRC_PLACE_KINDS) && !srcHas2(x, /^(settlement|admin-area)$/)) return true;', to: 'if (false) return true;',
    was: 'An organisation or a film festival shown as a stop (Fable gap 11, Nov 22)' },
  { id: 'region-as-stop', from: 'if (srcHas2(x, /^region$/) &&', to: 'if (false && srcHas2(x, /^region$/) &&',
    was: 'A peninsula or region shown as a stop (Fable gap 11: "continental Europe")' },
  { id: 'term-as-stop', from: 'if (srcHas2(x, /^term$/) &&', to: 'if (false && srcHas2(x, /^term$/) &&',
    was: 'The Holy Land, a word not a place, shown as a stop (sight check, Nov 23)' },
  { id: 'map-area-as-stop', from: 'if (x.area && !srcHas2(x, SRC_SIGHT_KINDS)) return true;', to: 'if (false) return true;',
    was: 'A county or region on the map shown as a stop (sight check, Nov 23)' },
  { id: 'group-as-stop', from: 'if (x.isGroup) return true;', to: 'if (false) return true;',
    was: '"Historic Monuments of Ancient Kyoto", 17 temples across a city, as one stop (sight check, Nov 23)' },
  { id: 'transport-system-as-stop', from: 'const srcSystem = x => SRC_SYSTEM.test(', to: 'const srcSystem = x => false && SRC_SYSTEM.test(',
    was: '"Tram transport in Vienna", 40 min at the hotel, on 9 trips (weekly outside test, Dec 1; escapes E80)' },
  { id: 'saved-facts-ignored', from: 'const f = x || (s.srcFacts ? srcSavedFacts(s) : null);', to: 'const f = x;',
    was: '"World Sailing" and "UNESCO" planned as must-see stops on saved Southampton and Paris trips (progress score, Dec 3; escapes E82)' },
  { id: 'saved-name-rules-skipped', from: 'srcNameNotSpot(Object.assign({}, s, { name: s.srcName || s.name })) ||', to: 'false ||',
    was: '"Carnival Corporation" planned as a must-see stop on a saved Southampton trip (progress score, Dec 3; escapes E82)' },
  { id: 'mosque-as-church', from: '[/^mosque$/, "Mosque", 30]', to: '[/^mosque$/, "Church", 30]',
    was: 'Mosques labelled "Church" (Fable gap 11, Nov 22)' },
  { id: 'flat-visit-length', from: 'Sight: [[100, 90], [60, 60]]', to: 'Sight: []',
    was: 'Every sight a flat 40 minutes whatever its fame (Fable gap 11, Nov 22)' },
  { id: 'same-name-far-merged', from: 'if (KEngine.fin(a.lat) && KEngine.fin(b.lat) && hav(a, b) > 5) return "";', to: '',
    was: "Lübeck's Holstentor took the id of a Hamburg place 59 km away (sight audit, Nov 23)" },
  { id: 'twin-listing-kept', from: 'city[k] = city[k].filter(s => !twin(s));', to: 'city[k] = city[k].filter(s => true);',
    was: '"Museo regionale di Messina" beside the "Regional Museum of Messina" (sight audit, Nov 23)' },
  { id: 'local-only-name-shown', from: 'if (!en && x.localName && !srcSaysKind(x)) {', to: 'if (false) {',
    was: 'Kusadasi: "Kadı Kalesi", "Halk Plajı" shown under their Turkish names: no English name in any source (Nov 23, rule R-11)' },
  { id: 'listing-keeps-local-name', from: 'if (!s.srcName && x.name && !nonLatin(x.name) && keyOf(x.name) !== keyOf(s.name)) {', to: 'if (false) {',
    was: 'Messina: "Palazzo Zanca" shown under its listing name though it has an English one (Nov 23, rule R-11)' },
  { id: 'close-group-as-stop', from: 'if (srcKnown(w) && w.kinds.every(k => k === "feature") && parts.length >= 3) w.isGroup = true;', to: '',
    was: '"Paleochristian and Byzantine monuments of Thessaloniki" offered as a must-see stop beside its own churches (Nov 23)' },
  { id: 'story-on-every-match', from: 'sc = sc0 && own.owner.get(sc0.id) === s ? sc0 : null;', to: 'sc = sc0;',
    was: 'The Chania old-town walk story on the Etz Hayyim Synagogue stop and again on the walk\'s own stop (Richard, Nov 24)' },
  { id: 'walk-sight-not-on-walk', from: 'hav(s, o) <= SCRIPT_WALK_KM && scriptPartFor(sc, s) >= 0', to: 'false',
    was: 'Etz Hayyim Synagogue planned as a stop of its own beside the old-town walk whose story goes into it (Richard, Nov 24)' },
  { id: 'object-as-day-trip', from: 'const x = facts(s); return !(x && farNotPlace(x)); });', to: 'return true; });',
    was: '"Seikilos epitaph", an inscription in a museum abroad, offered as a Kusadasi day trip (Nov 24)' },
  { id: 'same-outing-twice', from: 'hav(s, t) <= 3) { gone.add(t);', to: 'hav(s, t) <= 0) { gone.add(t);',
    was: 'Didyma and Didim, one outing, offered as two Kusadasi day trips (Nov 24)' },
  { id: 'ai-price-shown', from: 'return written ? (+s.cost > 0 ? +s.cost : 0) : null;', to: 'return +s.cost > 0 ? +s.cost : 0;',
    was: '"€150" an AI guessed and "Free" where nothing was known, on Kusadasi day trips (Nov 24)' },
  { id: 'artwork-as-stop', from: "if (srcHas2(x, /^creative-work$/) && !srcHas2(x,", to: "if (false && srcHas2(x, /^creative-work$/) && !srcHas2(x,",
    was: 'the Venus de Milo offered as a Paris stop of its own beside the Louvre (live, Nov 24)' },
  { id: 'name-as-printed', from: 'return t.replace(/^\\p{Ll}/u, c => c.toUpperCase());', to: 'return String(n || "").trim();',
    was: '"place de la Concorde", "Hôtel de Ville, Paris" on the live Paris list (Nov 24)' },
  { id: 'part-of-any-origin-kept', from: 'const big = srcInsideOf(small, c, src, gone, into); if (!big || gone.has(big)) continue;', to: 'const big = null; if (!big) continue;',
    was: 'The Erechtheion (written in by an AI guide) and the Theatre of Dionysus (a written guide sight) offered beside the Acropolis (Richard, Nov 28)' },
  { id: 'whole-by-other-name-missed', from: '(Wb !== W && sameSight(Wb, o)', to: '(false && sameSight(Wb, o)',
    was: 'A part the encyclopedia files under "Acropolis of Athens" kept, because the guide calls it "Acropolis and Parthenon" (Nov 28)' },
  { id: 'part-said-beside-folded', from: '(!SRC_PART_BESIDE.test(t) || SRC_PART_SLOPE.test(t))', to: 'true',
    was: 'A place the visit\'s words put outside its walls (or below it) folded into it: a place beside a visit is its own stop (Nov 28)' },
  { id: 'part-own-words-ignored', from: 'if (srcNamesPart(o, s) || srcSaysOn(s, o) ||', to: 'if (srcNamesPart(o, s) ||',
    was: 'The Erechtheion card said "an ancient temple on the Acropolis" and was still its own sight (Nov 28)' },
  { id: 'part-time-not-added', from: 'big.minutes = (big.minutes || 0) + add[k];', to: 'big.minutes = (big.minutes || 0);',
    was: 'The Theatre of Dionysus, down the slope, folded into the Acropolis with no time for it (Nov 28)' },
  { id: 'home-offered', from: '  if (x.home && !x.unesco && !srcGuideListed(x)) return true;', to: '  if (false) return true;',
    was: 'Netley Castle, nine private flats today, planned as a must-see near Southampton (progress score, Dec 3; escapes E82)' },
  { id: 'university-kept-for-listing', from: 'if (srcHas2(x, /^(university|school)$/) && !srcVisit(x)', to: 'if (false && srcHas2(x, /^(university|school)$/) && !srcVisit(x)',
    was: 'The Sorbonne, a listed building still teaching, a must-see stop in Paris (Dec 4)' },
  { id: 'rail-line-as-stop', from: 'if (srcHas2(x, /^transport-line$/) &&', to: 'if (false && srcHas2(x, /^transport-line$/) &&',
    was: 'Marmaray, a rail line under the Bosphorus, a stop in Istanbul (Dec 4)' },
  { id: 'guide-listed-business-dropped', from: '!(srcGuideListed(x) && !srcHas2(x, /^(office-building|hotel)$/))', to: 'true',
    was: "The Maiden's Tower, the Burgtheater and the Spanish Riding School dropped as businesses though travel guides list them (Dec 4)" },
  // Dec 27 2026 (E172): real places dropped for a fact read too broadly, and a stadium's fame made a must-see.
  { id: 'concert-hall-dropped', from: 'srcHas2(x, /^(skyscraper|concert-hall|opera-house|theatre)$/) && srcGuideListed(x)', to: 'srcHas2(x, /^skyscraper$/) && srcGuideListed(x)',
    was: 'The Elbphilharmonie, a concert hall with a hotel in its building, dropped from every Hamburg list as a hotel (live, Dec 27)' },
  { id: 'listed-quarter-dropped', from: 'const srcListedQuarter = x => !!(x.heritage', to: 'const srcListedQuarter = x => false && !!(x.heritage',
    was: 'The Speicherstadt, a listed warehouse quarter, and the Hundertwasserhaus dropped as "a district" (live, Dec 27)' },
  { id: 'quarter-asked-hours', from: 'return [null, "Historic district", 60];', to: 'return [null, "Sight", 40];',
    was: 'A listed quarter shown as a plain sight, asked for opening hours and kept to 9 am-5 pm (E158 class, Dec 27)' },
  { id: 'standing-church-gone', from: 'const srcGone = x => !!x.gone && (', to: 'const srcGone = x => !!x.gone || false && (',
    was: "St. James' Church and two more Hamburg churches, and Prague's Klausen Synagogue, dropped as gone though travel guides list them (live, Dec 27)" },
  { id: 'stadium-famous', from: '&& !srcNotSpot(x) && !srcSportOnly(x);', to: '&& !srcNotSpot(x);',
    was: 'A football stadium 38 min out by taxi opening a Hamburg day as a must-see (live, Dec 27)' },
  { id: 'saved-stop-no-number', from: 'const wd = s.srcOnly ? srcWdOf(s) : "";', to: 'const wd = s.srcOnly ? s.wd : "";',
    was: 'A stadium saved as a "Park or garden" by its name kept that kind though the sources say what it is (live Hamburg, Dec 27)' },
  { id: 'facts-not-kept', from: 'if (srcKnown(x)) s.srcFacts = srcFactsOf(x);', to: '',
    was: 'An older saved stop never keeps the facts it is judged on, so a later answer that leaves it out knows nothing of it (Dec 27)' },
  { id: 'saved-stadium-must-see', from: 'if (s && s.mustSee && (s.srcOnly || s.famousFix) && sportOnly(s)) s.mustSee = false;', to: '',
    was: 'A football stadium kept as a must-see by a guide saved before the rule, so the saved Split day opened there offline (Dec 29; escapes E185)' },
];
const html = fs.readFileSync(file, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sight-mutants-'));
const real = spawnSync('node', [CHECK, file], { encoding: 'utf8' });
if (real.status !== 0) { console.log('NOT TESTED: the sight rules check fails on the real build\n' + (real.stdout || '').slice(-1500)); process.exit(1); }
let bad = 0;
for (const m of MUTANTS.filter(m => !ONLY.length || ONLY.includes(m.id))) {
  if (html.split(m.from).length !== 2) { bad++; console.log(`NOT TESTED ${m.id}: its text is not in the build once (the code moved on: update the mutant)`); continue; }
  const f = path.join(tmp, m.id + '.html'); fs.writeFileSync(f, html.replace(m.from, m.to));
  const r = spawnSync('node', [CHECK, f], { encoding: 'utf8' }), caught = r.status !== 0;
  if (!caught) bad++;
  const why = ((r.stdout || '').split('\n').find(l => l.startsWith('- ')) || '').slice(2, 110);
  console.log(`${caught ? 'caught' : 'MISSED'} ${m.id}: ${m.was}${caught ? ' (by: ' + why + ')' : ''}`);
}
console.log(`sight-mutants: ${bad ? bad + ' not caught or not tested' : 'all caught'}`);
process.exit(bad ? 1 : 0);
