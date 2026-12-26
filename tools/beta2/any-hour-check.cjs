// R-14 (E113, Dec 17 2026): a place its guide says is open at any hour is never said to have unknown hours, and never
// kept to hours assumed for a place with a door. The example trip's two villages, its row of windmills, a castle on a
// causeway and a harbor with its lighthouse were planned 9:00 am-5:00 pm as "Hours not confirmed ... check before you
// go" while their own guide says "Any time": the hours reader took "Any time" as a condition it can't check, and the
// word "lighthouse" was read as a house (a door).
//   1 THE READER  the engine's one hours reader, on every sight of every built-in guide with written hours and on a
//                 table: hours written as any time are open all day, from the guide; the map's own round-the-clock
//                 ("24/7", "00:00-24:00") on a place with a door stays a placeholder, never open all day; a closing,
//                 a gate or a time after the words, or a closed-days note, is never read away.
//   2 THE WORDS   the built page's reading of a place with no door: a harbor and its lighthouse is open air; a museum,
//                 a theatre or a lighthouse on its own keeps its door; a square in its own language ("Praça", "-platz",
//                 "Rynek", "náměstí"), a port, a bayfront and a village by its kind are open air (E132, Dec 24 2026);
//                 a zoo, an aquarium or a water park is a place with gates and hours of its own, whatever its kind or
//                 name says beside ("Zoo or park", "...Gardens, Zoo and ...", "Tierpark", "Waterpark") (E155, Dec 26 2026).
//                 An old town by the words for one in English and in its own language ("Old City of ...", "Historic
//                 Centre of ...", "Altstadt", "Centro Storico", "Vieille Ville", "Gamla stan") is open air, its walls
//                 and its town hall are not (E158, Dec 26 2026).
//   2b THE SOURCES the built page's kind for an item of the sources: an old town and a viewpoint are open air; an
//                 island, a cave and a cemetery stay plain sights (they can have boats, gates and hours) (E158).
//   2a THE RULE   the same table read by the engine's one rule (E.isOpenAir), and names alone (a sight the places file
//                 adds, its kind not known): a square, a fountain or a harbor is open air, a hill or a park is not (they
//                 can have gates and hours: a hill inside a ticketed park).
//   3 THE SCREENS the built app on its example trip, every day's Day plan: no stop its guide says is open at any hour
//                 shows "Hours not confirmed" or is named in "Opening hours not confirmed for ...".
//   4 THE PLANS   every stop planned on the saved test trips and 120 odd trips: no stop whose name says a public space,
//                 by this check's own reading (a square in any language, a street, a harbor, a fountain, a port) with
//                 no door in it, is planned with its hours unknown. Until Dec 24 64 stops on 52 test trips were (E132):
//                 the sights the places file adds to a short guide were never read by the rule, a list saved before a
//                 word was added kept its old tag, and the app's words had no square in another language.
//   4b            and every stop at a place with its own hours checked (tools/places/hours-checked.json: its official
//                 website, or a source it names when that can't be read) is planned inside them that date, read here
//                 from the list's own hours with the date's public holiday:
//                 the open-air rule only stops the app asking hours of a place that has none (Dec 24, E135: the Dubai
//                 Fountain, its shows at 1 pm and from 6 to 11 pm by its operator, was planned at 10:12 am, when it
//                 has none), and the test trips plan with each sight's checked hours for the day's own date, as the
//                 app does (E136: they planned with the facts kept when each trip was saved, the odd trips with a
//                 saved day's of another date, and 38 stops on 162 trips were planned outside their checked hours),
//                 and, known that date, they are never said to be unknown (the test days had no country for most
//                 places, so a checked sight with its own public-holiday hours read "not confirmed" there).
//   4f            and every stop at a place whose Wikidata id is on that list (this check's own reading of the stop's
//                 id and of the list) is planned with its checked hours, whatever its source names it (Dec 26 2026,
//                 E157: the sources name their sights as their Wikidata entry does, and the list was read by names
//                 only, so Dubrovnik's Franciscan friary and Hamburg's St. Michaelis never found their checked hours).
//   4d, 4e        and every stop at a sight of a built-in guide (src/data.js, src/cities1-4.js) with no checked hours
//                 is planned as its guide writes its hours, read for the day's date with its public holiday: open all
//                 day when the guide says any time (this check's own reading of the words), never "hours not
//                 confirmed", and otherwise inside them (Dec 26 2026, E156: the test trips keep these sights without
//                 their guide's words, so the test plans read the facts kept when each trip was saved, a saved day's
//                 of another date on the odd trips, or the map's hours: a row of windmills and a castle on a causeway,
//                 open at any time by their guide, were planned 9 am-5 pm as "hours not confirmed", a temple's ruins
//                 kept to the map's 8 am-7 pm, while the app plans them as their guide says).
//   4c            and no stop whose kind or name says a zoo, an aquarium, a water park or a park with rides, by this
//                 check's own reading, is planned as open air (Dec 26 2026, E155: two zoos and an aquarium of the kind
//                 "Zoo or park", a zoo named "Tierpark" and one named "...Gardens, Zoo and ...", and two water parks
//                 were planned at any hour, their own hours never read, never said to be not confirmed), also on a
//                 trip saved before the words were added: the engine reads a saved list's open air again by the rule,
//                 both ways, as the page tags each sight afresh (it only ever added the tag: E132).
// Then planted copies of the engine, of the built page and of the test harness must each fail the reading.
// A reading that met nothing to read is NOT TESTED, never a pass.
// Usage: node tools/beta2/any-hour-check.cjs
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), http = require('http'), placeCountry = require('./place-country.cjs');
const ROOT = path.join(__dirname, '..', '..'), SITE = path.join(ROOT, 'beta2-site'), FILE = path.join(SITE, 'index.html');
const log = s => console.log(s), NOW = Date.UTC(2026, 11, 17, 18);
// The check's own reading of the guide's words (written apart from the app's): the whole hours text is "any time", "open
// all the time" or "open at all hours", or that and a remark with no time, gate or closing in it.
const LEAD = /^\s*(any\s?time|open all the time|open at all hours)\s*(?=[;,.(]|$)/i;
const saysAnyHour = (h, cl) => !cl && LEAD.test(String(h || '')) && !/[0-9]|clos|shut|gate|lock|until|\btill\b|sunset|dusk|dark/i.test(String(h).replace(LEAD, ''));
const PLANTS = [ // [name, file in src (engine), 'page' or 'harness' (tools/beta2/engine.cjs), [[from, to], ...], the engine's parts to read ('rule', 'plans'; the reader always)]
  ['a guide\'s "any time" read as a condition to check', 'engine/22-ohours.js', [['if (E.anyHour(h) && !E.isOsmHours(h) && !cl) return', 'if (false) return']]],
  ['the map\'s round-the-clock placeholder believed on a place with a door', 'engine/22-ohours.js', [['/^\\s*(any ?time|open all the time|open at all hours)', '/^\\s*(24\\/7|Mo-Su 00:00-24:00|any ?time|open all the time|open at all hours)'], ['if (E.anyHour(h) && !E.isOsmHours(h) && !cl) return', 'if (E.anyHour(h) && !cl) return']]],
  ['a closing after "any time" read away', 'engine/22-ohours.js', [['return !!m && !/\\d|clos|shut|gate|lock|until|\\btill\\b|sunset|dusk|dark/i.test(m[2] || "");', 'return !!m;']]],
  ['a closed-days note after "any time" read away', 'engine/22-ohours.js', [['if (E.anyHour(h) && !E.isOsmHours(h) && !cl) return', 'if (E.anyHour(h) && !E.isOsmHours(h)) return']]],
  ['a guide\'s "any time" read as a condition to check, on the built page', 'page', [['if (E.anyHour(h) && !E.isOsmHours(h) && !cl) return', 'if (false) return']]],
  ['a lighthouse read as a house', 'page', [['DOOR_RE.test(t.replace(/lighthouses?/gi, " "))', 'DOOR_RE.test(t)']]],
  // (Dec 24 2026, E132: the one open-air rule)
  ['a square in its own language read as a place with a door', 'engine/22-ohours.js', [['const SQUARES = "square|plaza|piazza|platz|', 'const SQUARES = "square|plaza|piazza|xplatz|'], [String.raw`\\bpla[\u00e7c]a\\b|\\bpra[\u00e7c]a\\b|\\bpraza\\b|plein|n[\u00e1a]m[\u011be]st[\u00edi]|n[\u00e1a]mestie|\\brynek\\b|\\btrg\\b|meydan[\u0131i]`, 'xx']], ['rule']],
  ['a village by its kind read as a place with a door', 'engine/22-ohours.js', [['(OPEN_RE.test(t) || /^\\s*(village|town|hamlet)\\s*$/i.test(String(s.category || "")))', 'OPEN_RE.test(t)']], ['rule']],
  ['a name alone read with the words for places that can have gates', 'engine/22-ohours.js', [['return !doorIn(t) && PUBLIC_RE.test(t); };', 'return !doorIn(t) && OPEN_RE.test(t); };']], ['rule']],
  ['a sight the places file adds never read by the rule', 'engine/05-places.js', [['tags: ["from-guide"].concat(E.isPublicSpace({ name: x.en || x.name }) ? ["open-air"] : [])', 'tags: ["from-guide"]']], ['plans']],
  ['a list saved before a word was added keeps its old tag', 'engine/05-places.js', [['if (Array.isArray(city.sites)) city.sites = city.sites.map(airy);', 'if (false) city.sites = city.sites.map(airy);']], ['plans']],
  ['a list saved before a word for a door was added keeps its open air', 'engine/05-places.js', [['if (E.has(s, "open-air") === now) return s;', 'if (E.has(s, "open-air") === now || E.has(s, "open-air")) return s;']], ['plans']],
  ['an open place\'s own checked hours set aside for the open-air rule', 'engine/05-places.js', [['if (!s.hours && !E.checkedHoursFor(s, city.name)) continue;', 'if (E.has(s, "open-air") || (!s.hours && !E.checkedHoursFor(s, city.name))) continue;']], ['plans']],
  // (Dec 24 2026, E136: the test trips plan with each sight's checked hours for the day's own date)
  ['a sight\'s checked hours read for another date', 'engine/22-ohours.js', [['let r = E.readOsm(c.oh, iso, Object.assign({}, ctx,', 'let r = E.readOsm(c.oh, "2027-07-14", Object.assign({}, ctx,']], ['plans']],
  ['a test day planned with the hours kept when its trip was saved', 'harness', [['upClock(b); upHours(b, fill); }', 'upClock(b); }']], ['plans']],
  ['a test day read with no country for its public holidays', 'harness', [['place = E.countryOf([c.country].concat(placeCountry(SRC, d.city, c.name), [d.country, c.name, d.typed, d.city]))', 'place = E.countryOf([c.country, d.country, c.name, d.typed, d.city])']], ['plans']],
  ['a test day\'s open place read again when it is planned, taking the engine\'s own hours away', 'harness', [['if (open && !fill) continue;', '']], ['plans']],
  ['a street, a bridge, a fountain or a city gate in its own language read as a place with a door', 'engine/22-ohours.js', [['const PUBLIC_RE = new RegExp(SQUARES + "|" + ABROAD + "|" + OLD_TOWNS + "|street|', 'const PUBLIC_RE = new RegExp(SQUARES + "|" + OLD_TOWNS + "|street|']], ['rule', 'plans']],
  ['a door named in another language read as open air', 'engine/22-ohours.js', [['|dormitor|" + GATES + "|" + DOORS_ABROAD, "i");', '|dormitor|" + GATES + "", "i");']], ['rule']],
  // (Dec 26 2026, E158: an old town by the words for one; an old town and a viewpoint from the sources)
  ['an old town by the words for one read as a place with a door', 'engine/22-ohours.js', [['"|" + OLD_TOWNS + "|street|', '"|street|']], ['rule', 'plans']],
  ['an old town or a viewpoint from the sources shown as a plain sight', 'page', [['[/^old-town$/, "Old town", 60], [/^viewpoint$/, "Viewpoint", 20]];', '];']]],
  // (Dec 26 2026, E157: a place found on the checked list by its Wikidata id, whatever its source names it)
  ['a sight its source names differently never finding its checked hours by its Wikidata id', 'engine/22-ohours.js', [['const q = qidOf(place); if (q && BYWD.has(q)) return BYWD.get(q);', 'const q = null;']], ['plans']],
  // (Dec 26 2026, E156: the test trips plan a built-in guide's sights with its own words for their hours, for the day's date)
  ['a test day planned without its guide\'s own hours', 'harness', [['gh = guideHours(c, s);', 'gh = null;']], ['plans']],
  ['a test day planned with its guide\'s hours read for another date', 'harness', [['E.readPlaceHours(sg, d.date, ctx)', 'E.readPlaceHours(sg, gh ? "2027-07-11" : d.date, ctx)']], ['plans']],
  // (Dec 26 2026, E155: a place with gates and hours of its own)
  ['a zoo, an aquarium or a water park read as open air by its kind or a word beside', 'engine/22-ohours.js', [['|dormitor|" + GATES + "|" + DOORS_ABROAD, "i");', '|dormitor|" + DOORS_ABROAD, "i");']], ['rule', 'plans']],
  ['the page keeping its own words for open air', 'page', [['const isOpenAir = s => KEngine.isOpenAir(s);', 'const isOpenAir = s => { if (!s) return false; const t = (s.category || "") + " " + (s.name || ""); return /square|plaza|piazza|park|garden|hill|neighbo|street|promenade|old town|quarter|district|beach|viewpoint|harbou?r|waterfront|bridge|canal|walk|market street|boulevard|avenue|fountain|monument|statue/i.test(t) && !/museum|gallery|palace|castle|castel|chateau|fort|church|cathedral|basilica|chapel|mosque|synagogue|temple|monaster|abbey|library|tower|house|hall|theat|tomb/i.test(t.replace(/lighthouses?/gi, " ")); };']]],
];
function engine(src, file) { const k = require.resolve(file || './engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { const K = require(file || './engine.cjs'); return K.E || K; } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
// Every built-in guide: the sample guide (src/data.js, Barcelona) and the written ones (src/cities1-4.js).
let GUIDES = null;
function guides() { if (GUIDES) return GUIDES; const code = ['data.js', 'cities1.js', 'cities2.js', 'cities3.js', 'cities4.js'].map(f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8')).join('\n');
  const ctx = {}; vm.createContext(ctx); vm.runInContext(code + '\n;this.__C=[' + [...code.matchAll(/^const (CITY_[A-Z0-9_]+|SAMPLE_CITY) = \{/gm)].map(m => m[1]).join(',') + '];', ctx);
  const out = []; for (const c of ctx.__C) for (const s of [].concat(c.sites || [], c.farther || [])) if (s && s.hours) out.push(Object.assign({ city: c.city }, s)); return (GUIDES = out); }
// 1 THE READER
const DATES = ['2027-07-05', '2027-07-08', '2027-07-11', '2027-01-12']; // a Monday, a Thursday, a Sunday, a winter day
const TABLE = [ // [place, date, what must hold, why]
  [{ hours: 'Any time' }, '2027-07-08', r => r.known && !r.closed && r.allDay && r.spans && r.spans[0][0] === 0 && r.spans[0][1] === 1440, '"Any time" is open all day'],
  [{ hours: 'Open all the time; paths are best by daylight' }, '2027-07-08', r => r.known && r.allDay, '"Open all the time" with a remark is open all day'],
  [{ hours: 'Anytime' }, '2027-07-08', r => r.known && r.allDay, '"Anytime" is open all day'],
  [{ hours: '24/7' }, '2027-07-08', r => !r.known, 'the map\'s "24/7" on a place with a door stays a placeholder'],
  [{ hours: 'Mo-Su 00:00-24:00' }, '2027-07-08', r => !r.known, 'the map\'s "Mo-Su 00:00-24:00" on a place with a door stays a placeholder'],
  [{ hours: 'Any time, gates close at 20:00' }, '2027-07-08', r => !(r.known && r.allDay), 'a closing after "any time" is never read away'],
  [{ hours: 'Any time; shops about 9:30–19:30' }, '2027-07-08', r => !(r.known && r.allDay), 'a time after "any time" is never read away'],
  [{ hours: 'Any time', closed: 'Mondays' }, '2027-07-05', r => !(r.known && !r.closed), 'a closed-days note after "any time" is never read away (a Monday)'],
  [{ hours: 'Any times vary' }, '2027-07-08', r => !(r.known && r.allDay), '"Any times vary" is not "any time"'],
  [{ hours: '9:00–17:00' }, '2027-07-08', r => r.known && r.spans && r.spans.length === 1 && r.spans[0][0] === 540 && r.spans[0][1] === 1020, 'written hours are read as before'],
];
function readReader(E) {
  const fails = [], seen = { guide: 0, any: 0, rows: 0 };
  for (const s of guides()) { seen.guide++; const any = saysAnyHour(s.hours, s.closed);
    for (const iso of DATES) { let r; try { r = E.readPlaceHours(s, iso, { openAir: false, lat: +s.lat, lng: +s.lng, checked: false }); } catch (e) { fails.push(`1 ${s.city}: ${s.name}: the reader threw (${String(e && e.message).slice(0, 80)})`); break; }
      if (any && !(r.known && r.allDay && !r.closed)) { fails.push(`1 ${s.city}: ${s.name}: its guide says "${s.hours}", read on ${iso} as ${r.known ? 'hours' : 'unknown (' + (r.why || '') + ')'}`); break; }
      if (!any && r.known && r.allDay && !r.closed && r.src === 'guide') { fails.push(`1 ${s.city}: ${s.name}: "${s.hours}" read as open all day on ${iso}`); break; } }
    if (any) seen.any++; }
  for (const [p, iso, ok, why] of TABLE) { seen.rows++; const s = Object.assign({ name: 'Test place', category: 'Sight', lat: 37.97, lng: 23.72 }, p); let r;
    try { r = E.readPlaceHours(s, iso, { openAir: false, lat: s.lat, lng: s.lng, checked: false }); } catch (e) { r = { known: false, threw: true }; }
    if (!ok(r)) fails.push(`1 table: ${why}: hours ${JSON.stringify(p.hours)}${p.closed ? ' closed ' + JSON.stringify(p.closed) : ''} read as ${JSON.stringify(r).slice(0, 120)}`); }
  return { fails, seen };
}
// 2 and 3 on the built page (and 2a in the engine)
const WORDS = [ // [place, open air?]
  [{ name: 'Venetian harbor and lighthouse', category: 'Harbor' }, true], [{ name: 'Lighthouse park', category: 'Park' }, true],
  [{ name: 'Harbour House Museum', category: 'Museum' }, false], [{ name: 'Old lighthouse', category: 'Lighthouse' }, false],
  [{ name: 'Opera House', category: 'Theatre' }, false], [{ name: 'Cathedral Square', category: 'Square' }, false], [{ name: 'Old town lanes', category: 'Old town' }, true],
  // (E132: a square in its own language, a port, a bayfront, a village by its kind; and what is still a door)
  [{ name: 'Praça do Comércio', category: 'Sight' }, true], [{ name: 'Plaça Reial', category: 'Sight' }, true], [{ name: 'Alexanderplatz', category: 'Sight' }, true],
  [{ name: 'Leidseplein', category: 'Sight' }, true], [{ name: 'Staroměstské náměstí', category: 'Sight' }, true], [{ name: 'Hlavné námestie', category: 'Sight' }, true],
  [{ name: 'Rynek Główny', category: 'Sight' }, true], [{ name: 'Trg bana Jelačića', category: 'Sight' }, true], [{ name: 'Sultanahmet Meydanı', category: 'Sight' }, true],
  [{ name: 'Port of Hamburg', category: 'Sight' }, true], [{ name: 'The Bayfront', category: 'sightseeing' }, true], [{ name: 'Oia village', category: 'Village' }, true],
  [{ name: 'Old village', category: 'Archaeological site' }, false], [{ name: 'Heritage Village', category: 'Museum' }, false], [{ name: 'Meydan Racecourse', category: 'Sight' }, false],
  [{ name: 'Museumplein', category: 'Sight' }, false], [{ name: 'Ancient Agora', category: 'Archaeological site' }, false], [{ name: 'Townhouse', category: 'Town' }, false],
  // (E155: a place with gates and hours of its own, whatever its kind or name says beside)
  [{ name: 'Korkeasaari Zoo', category: 'Zoo or park' }, false], [{ name: 'Seattle Aquarium', category: 'Zoo or park' }, false], [{ name: 'Stazione Zoologica Anton Dohrn', category: 'Zoo or park' }, false],
  [{ name: 'Tierpark Hagenbeck', category: 'Park or garden' }, false], [{ name: 'Ardastra Gardens, Zoo and Conservation Centre', category: 'Park or garden' }, false],
  [{ name: 'Thrill Waterpark', category: 'Park or garden' }, false], [{ name: 'Lagoon Water Park', category: 'Park or garden' }, false], [{ name: 'Acquario di Genova', category: 'Sight' }, false],
  [{ name: 'Parque Zoológico', category: 'Park' }, false], [{ name: 'Sea Life Aquarium', category: 'Landmark' }, false], [{ name: 'Adventure theme park', category: 'Park' }, false],
  [{ name: 'City park', category: 'Park' }, true], [{ name: 'Botanic garden', category: 'Park or garden' }, true],
  // (E158: an old town by the words for one, in English and in its own language; its walls, its town hall and a museum are doors)
  [{ name: 'Old City of Dubrovnik', category: 'Sight' }, true], [{ name: 'Historic Centre of Naples', category: 'Sight' }, true], [{ name: 'Centro Storico', category: 'Sight' }, true],
  [{ name: 'Lübecker Altstadt', category: 'Sight' }, true], [{ name: 'Vieille Ville', category: 'Sight' }, true], [{ name: 'Gamla stan', category: 'Sight' }, true], [{ name: 'Ciutat Vella', category: 'Sight' }, true],
  [{ name: 'Old City Walls', category: 'Sight' }, false], [{ name: 'Old City Hall', category: 'Sight' }, false], [{ name: 'Altstadt Museum', category: 'Museum' }, false],
  [{ name: 'Testopolis', category: 'Old town' }, true], [{ name: 'Testopolis lookout', category: 'Viewpoint' }, true],
];
// An item of the sources, its kinds as the helper sends them: [item, kind it is shown as, open air?] (E158)
const SRC_ITEMS = [[{ name: 'Testopolis Vecchia', kinds: ['old-town', 'settlement'] }, 'Old town', true], [{ name: 'Belvedere Testa', kinds: ['viewpoint'] }, 'Viewpoint', true],
  [{ name: 'Testa Island', kinds: ['island'] }, 'Sight', false], [{ name: 'Testa Grotto', kinds: ['natural'] }, 'Sight', false], [{ name: 'Testa Cemetery', kinds: ['cemetery'] }, 'Sight', false]]
  .map(([x, k, o]) => [Object.assign({ sl: 40, src: ['Wikivoyage (English)', 'Wikidata (Wikipedia in many languages)'] }, x), k, o]);
// A name alone (a sight the places file adds, its kind not known): [name, open air?]
const NAMES = [['Central Plaza', true], ['Fountain of Neptune', true], ['Old Harbour', true], ['Market Street', true], ['Praça do Comércio', true], ['Port of Hamburg', true],
  ['Old City of Jerusalem', true], ['Historic Centre of Prague', true], ['Old City Walls', false],
  ['Palatine Hill', false], ['Zabeel Park', false], ['City Beach', false], ['Botanical Garden', false], ['Harbour House Museum', false], ['Town Hall Square', false],
  // streets, bridges, fountains and city gates in their own language; doors in theirs (Dec 24 2026)
  ['Via Giulia', true], ['La Rambla', true], ['Carrer Petritxol', true], ['Kärntner Straße', true], ['Getreidegasse', true], ['Ponte Sisto', true],
  ['Pont del Bisbe', true], ['Fontana dei Quattro Fiumi', true], ['Porta Capuana', true], ['Gran Vía', true],
  ['Museo della Fontana', false], ['Palazzo del Ponte', false], ['Iglesia de la Plaza', false], ['Igreja da Praça', false], ['Muzeum na Rynku', false], ['Kirche am Platz', false], ['Torre de la Calle', false],
  ['Jüdischer Friedhof Seegasse', false], ['Meldemannstraße Dormitory', false], ['Fountain Square Cemetery', false]];
function readRule(E) { const fails = [], seen = { words: 0, names: 0 };
  for (const [s, want] of WORDS) { seen.words++; let v; try { v = E.isOpenAir(s); } catch (e) { v = 'threw'; } if (v !== want) fails.push(`2a the engine reads "${s.name}" (${s.category}) as ${v === true ? 'open air' : v === false ? 'a place with a door' : v}`); }
  for (const [n, want] of NAMES) { seen.names++; let v; try { v = E.isPublicSpace({ name: n }); } catch (e) { v = 'threw'; } if (v !== want) fails.push(`2a the name alone "${n}" read as ${v === true ? 'open air' : v === false ? 'a place with a door' : v}`); }
  return { fails, seen }; }
// 4 THE PLANS: this check's own reading of a public space by its name (written apart from the app's rule).
const PUBLIC_OWN = /\b(square|plaza|piazza|street|harbou?r|waterfront|bayfront|seafront|fountain|boulevard|avenue|promenade)\b|platz\b|plein\b|\bpra[çc]a\b|\bpla[çc]a\b|\brynek\b|\btrg\b|n[áa]m[ěe]st[íi]|meydan[ıi]|\bport of\b|\b(via|vía|calle|carrer|rua|strada|ulica|caddesi|rambla|ramblas|paseo|passeig|avenida|avinguda|lungomare|corso|pont|ponte|puente|most|fontana|fuente|fontaine|porta|puerta|porte)\b|stra(ß|ss)e\b|gasse\b|brücke\b|brunnen\b|köprüsü|\bsoka[kğ]|\bold town\b|old city(?! ?walls?| ?gates?)|historic (?:centre|center|quarter|district)|altstadt\b|centro storico|vieille ville|ciutat vella|gamla stan/i;
const DOOR_OWN = /museum|gallery|palace|castle|fort|church|cathedral|basilica|chapel|mosque|synagogue|temple|monaster|abbey|library|tower|hall|theat|tomb|\bhouse\b|museo|musée|museu|muzeum|múzeum|müzesi|kirche|kirkja|kyrka|igreja|iglesia|église|chiesa|duomo|cattedrale|catedral|cathédrale|kostel|kościół|crkva|camii|palazzo|palacio|palais|palau|palácio|schloss|castello|castillo|castelo|torre|basílica|basilique|teatro|théâtre|biblioteca|bibliothèque|galleria|galería|galerie|sinagoga|synagoge|mezquita|mesquita|moschea|saray|cemetery|friedhof|cimitero|cementerio|cimetière|building|dormitor/i;
// 4c: this check's own reading of a place with gates and hours of its own by its kind or name (written apart from the app's).
const GATES_OWN = /\b(zoos?|zoological|zoologica|zoologico|zoológico|zoologischer|tierpark|aquarium|acquario|acuario|aquário|oceanarium|oceanário|dolphinarium|delfinario)\b|water ?park|aqua ?park|theme park|amusement park|safari park|wildlife park/i;
const CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');
let TRIPS = null;
function trips() { if (TRIPS) return TRIPS; const out = fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => ({ name: f.replace(/\.json$/, ''), bucket: JSON.parse(fs.readFileSync(path.join(CORPUS, f), 'utf8')) }));
  const f = path.join(os.tmpdir(), `any-hour-odd-${process.pid}.json`);
  require('child_process').spawnSync(process.execPath, [path.join(__dirname, 'odd-trips.cjs'), '--n', '120', '--seed', '1', '--out', f], { env: Object.assign({}, process.env, { MAKE_ONLY: '1', ENGINE_SRC: '' }), encoding: 'utf8', maxBuffer: 1 << 26 });
  if (fs.existsSync(f)) { for (const t of JSON.parse(fs.readFileSync(f, 'utf8'))) out.push({ name: t.name, bucket: t.bucket, odd: true }); fs.rmSync(f, { force: true }); }
  return (TRIPS = out); }
const PLACES = (() => { try { return JSON.parse(require('zlib').gunzipSync(fs.readFileSync(path.join(ROOT, 'tools', 'truth', 'plan-ledger-places.json.gz'))).toString('utf8')); } catch (e) { return null; } })();
const clk = m => `${Math.floor(m / 60)}:${String(Math.round(m) % 60).padStart(2, '0')}`;
// A stop's Wikidata id, as this check reads it (its own, or the one its id was made from), and the list's ids.
const qidOwn = s => { const w = String((s && (s.wd || s.wikidata)) || ''); if (/^q\d+$/i.test(w)) return w.toUpperCase(); const m = /(?:^src-|^wv~|~)(q\d+)$/i.exec(String((s && s.id) || '')); return m ? m[1].toUpperCase() : null; };
const LIST_WD = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'places', 'hours-checked.json'), 'utf8')).filter(e => e && e.wikidata && e.opening_hours).map(e => [String(e.wikidata).toUpperCase(), e]));
function readPlans(E) { const fails = [], seen = { trips: 0, odd: 0, stops: 0, open: 0, checked: 0, checkedOpen: 0, checkedDoor: 0, gates: 0, guideAny: 0, guideKnown: 0, byWd: 0 };
  const guideOf = new Map(guides().map(g => [String(g.city).toLowerCase() + '|' + String(g.id), g]));
  for (const t of trips()) { let P, B; try { B = E.applyPlaces(JSON.parse(JSON.stringify(t.bucket)), PLACES); P = E.planTrip(B); } catch (e) { fails.push(`4 ${t.name}: does not plan (${String(e && e.message).slice(0, 80)})`); continue; }
    seen.trips++; if (t.odd) seen.odd++;
    // Its kind, as its guide lists it: a tower named a plaza is a tower (a door), and asked for its hours.
    const kind = new Map(), place = new Map(); for (const [ck, c] of Object.entries((B && B.cities) || {})) for (const s of [].concat(c.sites || [], c.farther || [])) if (s && s.id != null) { kind.set(String(s.id), String(s.category || '')); place.set(String(s.id), { s, c, city: c.name || ck }); }
    (P || []).forEach((p, i) => { const d = ((B && B.days) || [])[i], date = d && d.date; for (const x of (p && p.items) || []) { if (x.t !== 'stop' || !x.name) continue; seen.stops++;
      // 4b: the place's own checked hours as the list has them (its official website, or a source the list names when
      // that can't be read), read for the date with its public holiday (the engine's reader of the map's syntax and its
      // holiday list; hours checked more than a year before are not known, as the app says).
      const pl = place.get(String(x.id)), chk = pl && date && E.checkedHoursFor(pl.s, pl.city);
      if (chk && (Date.parse(date) - Date.parse(chk.checked)) / 864e5 <= 365) {
        const where = E.countryOf([pl.c.country].concat(placeCountry(path.join(ROOT, 'src'), d.city, pl.city), [d.country, pl.city, d.typed, d.city])) || (d.cc ? { cc: d.cc } : null), hol = where ? E.holidayOn(where, date) : undefined;
        const r = E.readOsm(chk.oh, date, { lat: chk.lat != null ? chk.lat : +pl.s.lat, lng: chk.lng != null ? chk.lng : +pl.s.lng, holiday: hol === undefined ? undefined : !!(hol && hol.name) });
        if (r.known) { const open = E.has(pl.s, 'open-air'); seen.checked++; if (open) seen.checkedOpen++; else seen.checkedDoor++;
          const spans = r.closed ? [] : r.spans || [], inside = spans.some(([a, b]) => x.at >= a && x.at + (x.min || 0) <= b);
          if (!inside) fails.push(`4b ${t.name} day ${i + 1}: ${x.name}, ${open ? 'an open place' : 'a place'} with its own checked hours (${chk.by === 'official' ? 'official website' : 'second-hand'}) ${spans.length ? spans.map(([a, b]) => clk(a) + '-' + clk(b)).join(', ') : 'closed'} on ${date}${hol && hol.name ? ' (' + hol.name + ')' : ''}, is planned ${clk(x.at)}-${clk(x.at + (x.min || 0))}, outside them`);
          // ...and, known that date, they are never said to be unknown ("hours not confirmed").
          if (x.hoursUnknown) fails.push(`4b ${t.name} day ${i + 1}: ${x.name}, ${open ? 'an open place' : 'a place'} with its own checked hours (${chk.by === 'official' ? 'official website' : 'second-hand'}) ${spans.length ? spans.map(([a, b]) => clk(a) + '-' + clk(b)).join(', ') : 'closed'} on ${date}${hol && hol.name ? ' (' + hol.name + ')' : ''}, is said to have its opening hours not confirmed`); } }
      // 4f: a stop whose Wikidata id is on the list is planned with that entry's hours, whatever its source names it.
      const wq = pl ? qidOwn(pl.s) : null, wl = wq ? LIST_WD.get(wq) : null;
      if (wl && date) { seen.byWd++; if (!chk || chk.name !== wl.name) fails.push(`4f ${t.name} day ${i + 1}: ${x.name} (${wq}) is the checked list's "${wl.name}" (${wl.place}) by its Wikidata id, but is planned ${chk ? 'with the hours of "' + chk.name + '"' : 'without its checked hours'}`); }
      // 4d, 4e: a built-in guide's sight with no checked hours, as its guide writes them, read for the date.
      const g = pl && !pl.s.srcOnly && !chk && date ? guideOf.get(String(pl.city).toLowerCase() + '|' + String(x.id)) : null;
      if (g) { const said = `its guide says "${String(g.hours).slice(0, 60)}"${g.closed ? ' (closed ' + String(g.closed).slice(0, 40) + ')' : ''}`;
        if (saysAnyHour(g.hours, g.closed)) { seen.guideAny++;
          if (x.hoursUnknown || (x.hours && x.hours.need && !x.hours.allDay)) fails.push(`4d ${t.name} day ${i + 1}: ${x.name}, ${said}, is planned ${x.hoursUnknown ? 'with its hours unknown ("hours not confirmed")' : 'inside hours ' + JSON.stringify((x.hours && x.hours.spans) || null) + ' from ' + ((x.hours && x.hours.src) || 'nowhere said')}`); }
        else if (x.hours && x.hours.need) {
          const where = E.countryOf([pl.c.country].concat(placeCountry(path.join(ROOT, 'src'), d.city, pl.city), [d.country, pl.city, d.typed, d.city])) || (d.cc ? { cc: d.cc } : null), hol = where ? E.holidayOn(where, date) : undefined;
          const r = E.readPlaceHours({ name: pl.s.name, category: pl.s.category, lat: +pl.s.lat, lng: +pl.s.lng, hours: g.hours, closed: g.closed || '' }, date, { holiday: hol === undefined ? undefined : !!(hol && hol.name), lat: +pl.s.lat, lng: +pl.s.lng, checked: false, openAir: false });
          if (r.known && !r.allDay) { seen.guideKnown++; const spans = r.closed ? [] : r.spans || [], inside = spans.some(([a, b]) => x.at >= a && x.at + (x.min || 0) <= b);
            if (!inside) fails.push(`4e ${t.name} day ${i + 1}: ${x.name}, ${said}, read ${spans.length ? spans.map(([a, b]) => clk(a) + '-' + clk(b)).join(', ') : 'closed'} on ${date}${hol && hol.name ? ' (' + hol.name + ')' : ''}, is planned ${clk(x.at)}-${clk(x.at + (x.min || 0))}, outside them`); } } }
      // 4c: a zoo, an aquarium, a water park or a park with rides has gates and hours of its own: never open air.
      if (pl && GATES_OWN.test(String(pl.s.category || '') + ' ' + String(pl.s.name || x.name))) { seen.gates++;
        if (E.has(pl.s, 'open-air')) fails.push(`4c ${t.name} day ${i + 1}: ${x.name} (${pl.s.category || 'no kind'}), a place with gates and hours of its own by its kind or name, is planned as open air: its hours are never read`); }
      if (!PUBLIC_OWN.test(x.name) || DOOR_OWN.test(x.name + ' ' + (kind.get(String(x.id)) || ''))) continue; seen.open++;
      if (x.hoursUnknown) fails.push(`4 ${t.name} day ${i + 1}: ${x.name}, a public space by its name, is planned with its hours unknown ("hours not confirmed", planned ${JSON.stringify(x.hoursPlanned || (x.hours && x.hours.planned) || null)})`); } }); }
  return { fails, seen }; }
// The engine's parts, for the engine as it is and for each planted copy: the reader always, the rule and the plans when asked.
function engineParts(E, parts) { const r1 = readReader(E), out = { fails: r1.fails.slice(), r1 };
  if (!parts || parts.includes('rule')) { out.r2 = readRule(E); out.fails.push(...out.r2.fails); }
  if (!parts || parts.includes('plans')) { out.r4 = readPlans(E); out.fails.push(...out.r4.fails); }
  return out; }
function serve(file) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u === '/' || u === '/index.html' ? file : path.join(SITE, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  s.listen(0, () => res({ url: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const SEED = ([now]) => { try { const ls = localStorage; if (!ls.getItem('b2:__copied')) { ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1'); ls.setItem('b2:kairoute.lobbySeen', '1');
  ['intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } } catch (e) {}
  const R = Date, off = now - R.now(); function D(...a) { return new.target ? (a.length ? new R(...a) : new R(R.now() + off)) : new R(R.now() + off).toString(); }
  D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC; window.Date = D; };
async function readPage(browser, url, onlyDays) {
  const fails = [], seen = { words: 0, days: 0, stops: 0, anyStops: 0, anyDays: [] }, errs = [];
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago' });
  try { await ctx.addInitScript(SEED, [NOW]); await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e && e.message))); await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    const b = p.locator('[data-act="loadsample"]').first(); if (await b.isVisible().catch(() => false)) await b.click(); await p.waitForTimeout(6000);
    // 2 THE WORDS
    const oa = await p.evaluate(W => W.map(([s]) => { try { return window.__kairouteLive.isOpenAir(s); } catch (e) { return 'threw'; } }), WORDS);
    WORDS.forEach(([s, want], k) => { seen.words++; if (oa[k] !== want) fails.push(`2 "${s.name}" (${s.category}) read as ${oa[k] === true ? 'open air' : oa[k] === false ? 'a place with a door' : oa[k]}`); });
    // 2b THE SOURCES: the kind the page shows an item of the sources as, and the open-air rule on it
    const sk = await p.evaluate(X => X.map(([x]) => { try { const k = window.__kairouteSrcKind(x); return [k, window.__kairouteLive.isOpenAir({ name: x.name, category: k })]; } catch (e) { return ['threw: ' + e.message, null]; } }), SRC_ITEMS);
    SRC_ITEMS.forEach(([x, kind, open], k) => { seen.src = (seen.src || 0) + 1; if (sk[k][0] !== kind || sk[k][1] !== open) fails.push(`2b the sources' "${x.name}" (${x.kinds.join(', ')}) is shown as "${sk[k][0]}"${sk[k][1] ? ', open air' : ', a place with a door'}: it is a "${kind}"${open ? ', open air' : ', a place with a door'}`); });
    // 3 THE SCREENS: the stops each day plans, from the trip's own guides
    const anyNames = new Set((await p.evaluate(() => { try { return window.__kairouteLive.allSites().map(s => [s.name, s.hours, s.closed]); } catch (e) { return []; } })).filter(([, h, c]) => saysAnyHour(h, c)).map(([n]) => n));
    if (!anyNames.size) fails.push('3 the page has no guide with a place open at any hour (NOT TESTED)');
    const plans = await p.evaluate(() => window.__kairouteEngine2());
    const days = onlyDays || plans.map((_, i) => i);
    for (const i of days) { const pl = plans[i]; if (!pl || !pl.items) continue;
      const stops = pl.items.filter(x => x.t === 'stop'), anyHere = stops.filter(x => anyNames.has(x.name)); seen.days++; seen.stops += stops.length;
      anyHere.forEach(x => { if (x.hours && x.hours.unknown) fails.push(`3 day ${i + 1}: ${x.name} is planned with hours unknown (assumed ${JSON.stringify(x.hours.planned)}), its guide says any time`); });
      if (!anyHere.length) continue; seen.anyStops += anyHere.length; seen.anyDays.push(i);
      await p.evaluate(k => window.__kairouteGo('plan', k), i); await p.waitForTimeout(1500);
      const rows = await p.evaluate(() => [...document.querySelectorAll('#view .tl')].map(r => r.innerText.replace(/\s+/g, ' ')));
      const all = await p.evaluate(() => (document.querySelector('#view') || document.body).innerText.replace(/\s+/g, ' '));
      for (const x of anyHere) { const row = rows.find(t => t.includes(x.name)); if (!row) { fails.push(`3 day ${i + 1}: ${x.name} is planned but its row is not on the Day plan`); continue; }
        if (/Hours not confirmed/.test(row)) fails.push(`3 day ${i + 1}: ${x.name} says "Hours not confirmed" (${(/Hours not confirmed[^·]*/.exec(row) || [''])[0].slice(0, 80)}), its guide says any time`);
        const card = /Opening hours not confirmed for ([^.]*)\./.exec(all); if (card && card[1].split(', ').includes(x.name)) fails.push(`3 day ${i + 1}: "Opening hours not confirmed for ${card[1].slice(0, 80)}" names ${x.name}, its guide says any time`); } }
  } catch (e) { fails.push('the check could not read the page: ' + String(e && e.message).slice(0, 200)); }
  finally { await ctx.close().catch(() => {}); }
  if (errs.length) fails.push('the page threw: ' + errs[0].slice(0, 160));
  return { fails, seen };
}
(async () => {
  let bad = 0;
  const R = engineParts(engine(null)), r1 = R.r1, r2 = R.r2, r4 = R.r4;
  log(`1 THE READER   ${r1.seen.guide} sights with written hours (${r1.seen.any} written as any time) on ${DATES.length} dates, ${r1.seen.rows} table rows`);
  if (r1.fails.length) { bad += r1.fails.length; r1.fails.slice(0, 12).forEach(f => log('FAIL ' + f)); }
  else if (!r1.seen.any || !r1.seen.rows) { bad++; log('NOT TESTED 1: no sight written as any time'); }
  else log('ok   hours a guide writes as any time are open all day; the map\'s round-the-clock on a place with a door, a closing, a time or a closed day after the words are never read away');
  log(`2a THE RULE    ${r2.seen.words} kinds and names, ${r2.seen.names} names alone, read by the engine's one open-air rule`);
  if (r2.fails.length) { bad += r2.fails.length; r2.fails.slice(0, 12).forEach(f => log('FAIL ' + f)); }
  else log('ok   a square in its own language, a port, a bayfront and a village by its kind are open air; a door is a door, and so is a zoo, an aquarium or a water park; a name alone is open air only as a public space');
  log(`4 THE PLANS    ${r4.seen.trips} trips (${r4.seen.odd} odd), ${r4.seen.stops} stops, ${r4.seen.open} of them public spaces by their name; ${r4.seen.checked} with their own checked hours known that date (${r4.seen.checkedDoor} with a door, ${r4.seen.checkedOpen} open places); ${r4.seen.gates} at a zoo, an aquarium or a water park; ${r4.seen.guideAny} at a built-in guide's sight open at any time by its guide, ${r4.seen.guideKnown} at one with its guide's hours known that date; ${r4.seen.byWd} at a place on the checked list by its Wikidata id`);
  if (r4.fails.length) { bad += r4.fails.length; r4.fails.slice(0, 12).forEach(f => log('FAIL ' + f)); }
  else if (!r4.seen.open || r4.seen.trips < 100) { bad++; log('NOT TESTED 4: too few trips planned, or no public space planned on them'); }
  else if (!r4.seen.checkedOpen || !r4.seen.checkedDoor) { bad++; log(`NOT TESTED 4b: no ${r4.seen.checkedOpen ? 'place with a door' : 'open place'} with its own checked hours was planned`); }
  else if (!r4.seen.gates) { bad++; log('NOT TESTED 4c: no zoo, aquarium or water park was planned'); }
  else if (!r4.seen.byWd) { bad++; log('NOT TESTED 4f: no stop at a place on the checked list by its Wikidata id was planned'); }
  else if (!r4.seen.guideAny || !r4.seen.guideKnown) { bad++; log(`NOT TESTED 4d/4e: no built-in guide's sight ${r4.seen.guideAny ? 'with its hours known that date' : 'open at any time by its guide'} was planned`); }
  else log('ok   no stop whose name says a public space is planned with its hours unknown, every stop at a place with its own checked hours (found by its Wikidata id too) is planned inside them that date, and never said to have its hours not confirmed when they are known, every built-in guide\'s sight is planned as its guide writes its hours, and no zoo, aquarium or water park is planned as open air');
  if (!fs.existsSync(FILE)) { log('NOT TESTED 2-3: no built app (run sh build-beta2.sh)'); process.exit(1); }
  const { chromium } = require('playwright'); const browser = await chromium.launch(), html = fs.readFileSync(FILE, 'utf8');
  const srv = await serve(FILE), r = await readPage(browser, srv.url); srv.close();
  log(`2-3 THE PAGE   ${r.seen.words} words read, ${r.seen.src || 0} items of the sources; example trip: ${r.seen.days} days, ${r.seen.stops} stops, ${r.seen.anyStops} of them open at any hour by their guide (days ${r.seen.anyDays.map(i => i + 1).join(', ')})`);
  if (r.fails.length) { bad += r.fails.length; r.fails.slice(0, 12).forEach(f => log('FAIL ' + f)); }
  else if (!r.seen.src) { bad++; log('NOT TESTED 2b: the page has no reading of the sources\' kinds'); }
  else if (!r.seen.words || !r.seen.anyStops) { bad++; log('NOT TESTED 3: no stop open at any hour was planned on the example trip'); }
  else log('ok   no stop its guide says is open at any hour is said to have unknown hours on the Day plan or its card, and a lighthouse is not a door');
  for (const [name, where, swaps, parts] of PLANTS) {
    let m;
    if (where === 'page') {
      if (swaps.some(([a]) => html.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in the built page once (update this check)`); continue; }
      const f = path.join(os.tmpdir(), `any-hour-${process.pid}.html`); fs.writeFileSync(f, swaps.reduce((h, [a, b]) => h.replace(a, () => b), html));
      const s2 = await serve(f); m = (await readPage(browser, s2.url, r.seen.anyDays)).fails; s2.close(); fs.rmSync(f, { force: true });
    } else if (where === 'harness') {
      // The test harness that loads the engine (tools/beta2/engine.cjs), planted in a copy beside a copy of the engine.
      const src = fs.readFileSync(path.join(__dirname, 'engine.cjs'), 'utf8');
      if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the text is not in tools/beta2/engine.cjs once (update this check)`); continue; }
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'any-hour-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
      const f = path.join(dir, 'engine-planted.cjs'); fs.writeFileSync(f, swaps.reduce((h, [a, b]) => h.replace(a, () => b), src)); fs.copyFileSync(path.join(__dirname, 'place-country.cjs'), path.join(dir, 'place-country.cjs'));
      m = engineParts(engine(dir, f), parts || []).fails; fs.rmSync(dir, { recursive: true, force: true });
    } else {
      const src = fs.readFileSync(path.join(ROOT, 'src', where), 'utf8');
      if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in ${where} once (update this check)`); continue; }
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'any-hour-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
      fs.writeFileSync(path.join(dir, where), swaps.reduce((h, [a, b]) => h.replace(a, () => b), src));
      m = engineParts(engine(dir), parts || []).fails; fs.rmSync(dir, { recursive: true, force: true });
    }
    if (m.length) log(`planted caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 140)}...)`);
    else { bad++; log(`planted MISSED: ${name}: the check found nothing`); }
  }
  await browser.close();
  log(`any-hour-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
