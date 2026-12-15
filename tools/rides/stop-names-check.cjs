// R-11: a stop's name is shown as the traveler reads it on the sign, not as the operator's data file writes it.
// Found Dec 15 2026 by reading the real timetables of the long rides on the example trip's ship days: the ride back to
// the ship at Civitavecchia said "Bus CV620A: CIVITAVECCHIA | Ist. superiore G.Calamatta # f71 to CIVITAVECCHIA |
// Stazione FS # f233, 5 min". The class: every name a timetable answer brings (the stop a ride starts and ends at,
// the stop its named part is boarded at, every stop of every step, every line), whichever operator wrote it and
// whether the answer came live or shipped with the app. One function writes them all (latinName, in
// src/features/ride-text.js); this check reads it four ways:
//  1. THE RULE ITSELF: a table of names as operators write them and how the page must write them, with the names that
//     must stay as they are (initials, a platform number, a stop's own code in its name).
//  2. A WHOLE RIDE: the option as the screen gets it (start, end, main stop, line, steps; legs on one line joined).
//  3. THE REAL TIMETABLES: every name in the looked-up timetables the app ships (tools/rides/cache.json): none shows
//     a stop code, the data's bar, a run of spaces, a backtick, a shouted word or Greek or Cyrillic letters, and
//     NOTHING ELSE changed: the same letters and digits in the same order (so the name is still the one on the sign).
//  4. PLANTED: copies of the page's file, each with one part of the rule taken out; every one must be caught.
// Pure Node, no browser, no internet, no AI. Usage: node tools/rides/stop-names-check.cjs [--say]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const FILE = path.join(__dirname, '..', '..', 'src', 'features', 'ride-text.js'), SAY = process.argv.includes('--say');
const SRC = fs.readFileSync(FILE, 'utf8');
// The page's own functions, loaded with optional replacements (a planted bug): [[from, to], ...].
function page(plant) {
  let s = SRC; for (const [a, b] of plant || []) { if (!s.includes(a)) throw new Error('planted text not found in ride-text.js: ' + a.slice(0, 70)); s = s.replace(a, b); }
  const ctx = vm.createContext({ console, WeakMap, Object, Array, String, JSON, Math });
  vm.runInContext(s + '\nthis.out = { latinName, lineOnly, tidyRide };', ctx, { filename: 'ride-text.js' }); return ctx.out;
}
// 1. The rule itself. [as the operator writes it, as the page writes it]
const TABLE = [
  // the operator's stop code and the bar between town and stop
  ['CIVITAVECCHIA | Stazione FS # f233', 'Civitavecchia, Stazione FS'],
  ['CIVITAVECCHIA |  Ist. superiore G.Calamatta # f71', 'Civitavecchia, Ist. superiore G.Calamatta'],
  ['CIVITAVECCHIA | Ist. Superiore G. CALAMATTA # f73', 'Civitavecchia, Ist. Superiore G. Calamatta'],
  ['ROMA | Cornelia (Metro A) # f214', 'Roma, Cornelia (Metro A)'],
  ['ROMA | Via Aurelia Via  Azone # f000050', 'Roma, Via Aurelia Via Azone'],
  // a word or a part in capitals inside a name
  ['CATANIA (Stazione - T.Bus Via Archimede)', 'Catania (Stazione - T.Bus Via Archimede)'],
  ['A. TAORMINA VIA L. PIRANDELLO (Terminal bus)', 'A. Taormina Via L. Pirandello (Terminal bus)'],
  ['GIARDINI NAXOS Via Umberto/S.Giovanni', 'Giardini Naxos Via Umberto/S.Giovanni'],
  ['TAORMINA 0 (Terminal Bus)', 'Taormina 0 (Terminal Bus)'],
  ['Giovanni XXIII (OSPEDALE)', 'Giovanni XXIII (Ospedale)'],
  // a name all in capitals, written as a name
  ['ROMA TERMINI', 'Roma Termini'], ['VÍA LUSITANA-CEMENTERIO SUR', 'Vía Lusitana-Cementerio Sur'],
  ['ALFONSO VI (JUNTO A FUENTE)', 'Alfonso VI (Junto A Fuente)'], ['GREGORIO VII/STAZ. S. PIETRO (FS)', 'Gregorio VII/Staz. S. Pietro (FS)'],
  ['P.ZA CAVOUR', 'P.za Cavour'], ['C.SO VITTORIO EMANUELE/S. A. DELLA VALLE', 'C.so Vittorio Emanuele/S. A. della Valle'],
  ['PASEO DE LA ROSA RENFE', 'Paseo de la Rosa Renfe'], ['EST. DE AUTOBUSES DE S.L.DE EL ESCORIAL', 'Est. de Autobuses de S.L.De El Escorial'],
  ['FIUMEFREDDO DI SICILIA', 'Fiumefreddo di Sicilia'], ["S.ALESSIO SICULO FORZA D'AGRO'", "S.Alessio Siculo Forza D'Agro'"], ["ST ANDREW'S SQUARE", "St Andrew's Square"],
  // spaces and a backtick
  ['702-SPID  @  Barton', '702-SPID @ Barton'], ['653-Waldron@Flour Bluff ISD', '653-Waldron @ Flour Bluff ISD'], ['St Andrew`s Church', "St Andrew's Church"],
  // another alphabet (the rule since Nov 14)
  ['ΕΛ. ΒΕΝΙΖΕΛΟΣ', 'El. Venizelos'], ['ΣΥΝΤΑΓΜΑ', 'Syntagma'], ['Δουκίσσης Πλακεντίας', 'Doukissis Plakentias'],
  // names that stay as they are: initials, a platform or gate number, a code that is part of the stop's own name
  ...['Stazione FS', 'Bf. Elmshorn (ZOB)', 'Itzehoe ZOB', 'Wien Hbf', 'Bay #3', 'Gate #12', 'Main Street # 40213', 'Hospital de Bellvitge (rtda.Feixa Llarga) PNL', 'c. Balmes (Pont Gòtic) MB0506',
    "Parc de l'Alvèrnia (La Puntual) MB0509", 'Compton @ Waldron', 'Madrid-Puerta de Atocha-Almudena Grandes', "L'Hospitalet Av. Carrilet", 'Southside Station Bay A', 'Pompei Scavi Villa dei Misteri', 'Gare (SNCF)'].map(n => [n, n]),
];
// A line keeps its own number whatever it looks like; the operator's legal name goes when the line has a number.
const LINES = [['Bus #A12 (City Transit Ltd)', 'Bus #A12'], ['Tram #101', 'Tram #101'], ['Train AVANT 08082 (RENFE OPERADORA)', 'Train Avant 08082'], ['Bus 0 RIPOSTO - TAORMINA 0 (Buda)', 'Bus 0 Riposto - Taormina 0'],
  ['Train FR 8606 (TRENITALIA)', 'Train FR 8606'], ['Train REX 7680 (Raaberbahn AG GYSEV Zrt.)', 'Train REX 7680'], ['Train (Circumvesuviana S.r.l.)', 'Train (Circumvesuviana)']];
function table(P) { const bad = [];
  for (const [raw, want] of TABLE) { const got = P.latinName(raw); if (got !== want) bad.push('"' + raw + '" is written "' + got + '", not "' + want + '"'); }
  for (const [raw, want] of LINES) { const got = P.lineOnly(raw); if (got !== want) bad.push('the line "' + raw + '" is written "' + got + '", not "' + want + '"'); }
  return bad; }
// 2. A whole ride, as the screen gets it.
function whole(P) { const bad = [];
  const a = P.tidyRide({ mode: 'metro', label: 'Metro M3 (Urban Rail Transport S.A.) + 2 changes', from: 'ΕΛ. ΒΕΝΙΖΕΛΟΣ', to: 'ΑΚΡΟΠΟΛΗ', steps: ['Metro M3 (Urban Rail Transport S.A.): ΕΛ. ΒΕΝΙΖΕΛΟΣ to ΣΥΝΔΕΣΗ ΠΡΟΑΣΤΙΑΚΟΥ, 16 min', 'Metro M3 (Urban Rail Transport S.A.): Δ. ΠΛΑΚΕΝΤΙΑΣ to ΣΥΝΤΑΓΜΑ, 18 min', 'Metro M2 (Urban Rail Transport S.A.): ΣΥΝΤΑΓΜΑ to ΑΚΡΟΠΟΛΗ, 1 min'] });
  const at = a.label + ' | ' + (a.steps || []).join('; then ');
  if (!(a.label === 'Metro M3 + 1 change' && a.steps.length === 2 && /Venizelos to Syntagma, 34 min/.test(at) && !/[Ͱ-Ͽ]|S\.A\./.test(at) && a.rawLabel === 'Metro M3 (Urban Rail Transport S.A.) + 2 changes'))
    bad.push('the airport metro reads "' + at + '" (wanted Metro M3 + 1 change, El. Venizelos to Syntagma in one leg of 34 min, no operator name, the timetable\'s own label kept for saved choices)');
  const b = P.tidyRide({ mode: 'train', label: 'Train FR 8606 (TRENITALIA) + 2 changes', from: 'Spagna', to: 'CIVITAVECCHIA | Ist. Superiore G. CALAMATTA # f73', mainFrom: 'ROMA TERMINI', mainTo: 'CIVITAVECCHIA',
    steps: ['Metro MEA (Atac): Spagna to Termini, 4 min', 'Train FR 8606 (TRENITALIA): ROMA TERMINI to CIVITAVECCHIA, 44 min', 'Bus CV812A (Cotral): CIVITAVECCHIA | Stazione FS # f233 to CIVITAVECCHIA | Ist. Superiore G. CALAMATTA # f73, 3 min'] });
  const want = { label: 'Train FR 8606 + 2 changes', from: 'Spagna', to: 'Civitavecchia, Ist. Superiore G. Calamatta', mainFrom: 'Roma Termini', mainTo: 'Civitavecchia',
    steps: 'Metro MEA: Spagna to Termini, 4 min; then change to Train FR 8606: Roma Termini to Civitavecchia, 44 min; then change to Bus CV812A: Civitavecchia, Stazione FS to Civitavecchia, Ist. Superiore G. Calamatta, 3 min' };
  for (const k of Object.keys(want)) { const got = k === 'steps' ? (b.steps || []).join('; then ') : b[k]; if (got !== want[k]) bad.push('the train to the ship: its ' + k + ' reads "' + got + '", not "' + want[k] + '"'); }
  // A main stop in another alphabet is left for the guide's own test (it then names the town instead).
  const c = P.tidyRide({ mode: 'ferry', label: 'Ferry 1', from: 'Pier', to: 'Port', mainFrom: 'ΠΕΙΡΑΙΑΣ' }); if (c.mainFrom !== 'ΠΕΙΡΑΙΑΣ') bad.push('a main stop in Greek letters is rewritten ("' + c.mainFrom + '"): the guide can no longer tell it has no name to say');
  return bad; }
// 3. The real timetables. What a shown name may never hold, and what may never change.
const CODE = /\s+#\s*[a-z]+\d+\s*$/i;
const marks = t => / #\s*[a-z]+\d+(?=$|,| to |;)/i.test(t) ? 'a stop code' : /\|/.test(t) ? "the data's bar" : /\s{2}/.test(t) ? 'a run of spaces' : /`/.test(t) ? 'a backtick' : /[Ͱ-Ͽἀ-῿Ѐ-ӿ]/.test(t) ? 'Greek or Cyrillic letters'
  : (t.match(/(?<![\p{L}\d])\p{Lu}{5,}(?![\p{L}\d])/gu) || []).some(w => !/^[IVX]+$/.test(w)) ? 'a word in capitals' : '';
const letters = t => t.replace(CODE, '').toLowerCase().replace(/[^\p{L}\d]/gu, '');
function real(P) { const bad = [], seen = { names: new Set(), lines: new Set(), rides: 0, changed: 0 };
  const cache = JSON.parse(fs.readFileSync(path.join(__dirname, 'cache.json'), 'utf8'));
  const name = (raw, what) => { if (!raw || seen.names.has(raw)) return; seen.names.add(raw); const got = P.latinName(raw), m = marks(got); if (got !== raw) seen.changed++;
    if (!got) bad.push(what + ' "' + raw + '" is written as nothing');
    else if (m) bad.push(what + ' "' + raw + '" is written "' + got + '": ' + m);
    else if (!/[Ͱ-Ͽἀ-῿Ѐ-ӿ]/.test(raw) && letters(got) !== letters(raw)) bad.push(what + ' "' + raw + '" is written "' + got + '": its letters changed'); };
  const walk = v => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) return v.forEach(walk);
    if (Array.isArray(v.steps) && typeof v.label === 'string') { seen.rides++;
      for (const k of ['from', 'to', 'mainFrom', 'mainTo']) name(v[k], 'the stop');
      for (const s of v.steps) { const m = /^(.+?): (.+) to (.+), (\d+) min$/.exec(String(s)); if (m) { name(m[2], 'the stop'); name(m[3], 'the stop'); seen.lines.add(m[1]); } }
      seen.lines.add(v.label);
      const t = P.tidyRide(v); for (const [k, txt] of [['start', t.from], ['end', t.to], ['main stop', /[Ͱ-ϿЀ-ӿ]/.test(v.mainFrom || '') ? '' : t.mainFrom], ['line', t.label], ...(t.steps || []).map(s => ['step', s])]) { const m = marks(String(txt || '')); if (m) bad.push('a ride\'s ' + k + ' reads "' + txt + '": ' + m); } }
    Object.values(v).forEach(walk); };
  walk(cache.rides);
  for (const l of seen.lines) { const got = P.lineOnly(String(l).replace(/\s*\+\s*\d+\s+changes?$/, '')), m = marks(got); if (m) bad.push('the line "' + l + '" is written "' + got + '": ' + m); }
  return { bad: [...new Set(bad)], seen }; }
// 4. Planted: each part of the rule taken out of a copy of the page's file.
const PLANTS = [
  ['a stop code shown', [['if (!line) s = s.replace(/\\s+#\\s*[a-z]+\\d+\\s*$/i, "");', '']]],
  ['a platform number dropped as if it were a stop code', [['#\\s*[a-z]+\\d+\\s*$/i', '#\\s*\\S+\\s*$/i']]],
  ['a line\'s own number dropped as if it were a stop code', [['latinName(b, true); }', 'latinName(b); }']]],
  ['the bar between a town and its stop shown', [['if (bar.length > 1) return', 'if (false) return']]],
  ['a word in capitals left inside a name', [['part.replace(/(?<![\\p{L}\\d])\\p{Lu}{5,}(?![\\p{L}\\d])/gu, w => rtCap(w))', 'part']]],
  ['a part in capitals left beside one that is not', [['rtShout(part) && /\\p{Lu}{5}/u.test(part) ? rtCap(part)', 'false ? rtCap(part)']]],
  ['initials written as a word', [['part.replace(/(?<![\\p{L}\\d])\\p{Lu}{5,}', 'part.replace(/(?<![\\p{L}\\d])\\p{Lu}{2,}']]],
  ['the stop name never tidied', [['  s = stopName(s, line);\n', '']]],
  ['the stop a ride\'s named part is boarded at left as the data writes it', [['if (r[k] && !RT_OTHER.test(r[k])) r[k] = latinName(r[k]);', 'if (false) r[k] = latinName(r[k]);']]],
  ['a king\'s number written as a word', [['w => w.toUpperCase());', 'w => w);']]],
  ['Greek stop names shown', [['if (RT_OTHER.test(s)) {', 'if (false) {']]],
  ['back-to-back legs on one line not joined', [['if (last && last.raw === p.raw)', 'if (false)']]],
  ['the operator\'s legal name on every line', [['const b = lineBare(s), rest', 'const b = String(s), rest']]],
];
const all = P => { const r = real(P); return { bad: table(P).concat(whole(P), r.bad), seen: r.seen }; };

const P = page(), t = table(P), w = whole(P), r = real(P);
let fails = 0; const out = (title, bad, okLine) => { if (bad.length) { fails += bad.length; console.log(title + ': ' + bad.length + ' FAILED'); bad.slice(0, SAY ? 400 : 12).forEach(b => console.log('  FAIL ' + b)); if (bad.length > 12 && !SAY) console.log('  ... and ' + (bad.length - 12) + ' more (--say prints all)'); } else console.log(title + ': ' + okLine); };
out('1. The rule itself', t, TABLE.length + ' stop names and ' + LINES.length + ' lines written as the table says (' + TABLE.filter(x => x[0] === x[1]).length + ' of the names must stay as they are)');
out('2. A whole ride', w, 'the airport metro and the train to the ship read as a traveler would say them');
out('3. The real timetables', r.bad, r.seen.rides + ' looked-up rides, ' + r.seen.names.size + ' stop names (' + r.seen.changed + ' rewritten) and ' + r.seen.lines.size + ' line names: none shows the data\'s own marks, and no letter of a name changed');
if (!r.seen.rides || r.seen.names.size < 20) { fails++; console.log('  FAIL the real timetables were not read (' + r.seen.rides + ' rides, ' + r.seen.names.size + ' names): NOT TESTED'); }
let caught = 0; const missed = [];
for (const [what, plant] of PLANTS) { let res; try { res = all(page(plant)); } catch (e) { missed.push(what + ' (NOT TESTED: ' + e.message + ')'); continue; }
  if (res.bad.length) { caught++; if (SAY) console.log('  planted: ' + what + ' -> ' + res.bad.length + ' caught, e.g. ' + res.bad[0]); } else missed.push(what); }
if (missed.length) { fails += missed.length; missed.forEach(m => console.log('  FAIL planted bug NOT caught: ' + m)); }
console.log('4. Planted: ' + caught + ' of ' + PLANTS.length + ' planted bugs caught');
console.log(fails ? 'Stop names: ' + fails + ' FAILED' : 'Stop names: passed');
process.exit(fails ? 1 : 0);
