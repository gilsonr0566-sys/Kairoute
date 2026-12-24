// Beta 2: the app's hours reader never reads a place open at an hour its map hours close (R-14), read against the
// opening_hours library, the reference reader of the map's syntax (the one the map's own tools use).
//
// Dec 23 2026 (the independent safety check, release gate run 51438592480): a lunch was planned at a café on a Monday
// whose map hours say "Sep-May 11:00-17:00, Th 11:00-20:00, Mo off; ...". A closing rule added after a comma
// ("..., Mo off", "..., Sa closed", "..., PH off") was read as adding nothing when an earlier rule had opened the day, so
// 8 places in the data were read open on days their map hours close (Hamburg, Lisbon, Paris, Vienna).
//
//  0 TABLE    made-up hours, one kind of rule each (an added closing rule for a weekday, a month, a date, a public
//             holiday; hours added after a closing rule; a closing of some hours only; the rules before Dec 23): the
//             app reads each the way the library does, at every 5 minutes from 6 am to 11 pm, both ways, and is sure.
//  1 DATA     every hours string in the map's syntax in the data the app ships and tests with (every place file, the
//             hours checked on official websites, the saved test trips), on every day of a year: never read open at a
//             time the library is sure the place is shut (6 am to 11 pm). Public holidays: both readers get the same
//             ones (the library's own list for the place's country). Hours the app doesn't read are "not confirmed"
//             (no claim, not compared). Hours tied to the sun are compared by hours-test (the library here has no clock
//             of its own for the sun); hours the library can't read are counted, not compared.
//             The other way (read shut where the library reads open) is counted and its first places named: the app
//             is cautious there (a mapper's slip the library forgives); it is a follow-up, never a pass.
//  2 PLANTED  engine copies with the rule broken must fail the table or the data: an added closing rule adding nothing
//             (as before Dec 23); one closing every day; the hours added after it dropped; "closed" read as open.
// Pure Node, no browser, no internet, no AI. Needs the library: npm i --no-save opening_hours@3.16.0
// Usage: node tools/beta2/hours-library-check.cjs [--days 365]
process.env.TZ = 'UTC'; // the library reads dates on the machine's clock; the app's reader on the date's own (offset 0 here)
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..', '..');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DAYS = Math.max(1, +arg('--days', 365));
let OH = null; try { OH = require('opening_hours'); } catch (e) { OH = null; }
const log = s => console.log(s);
if (!OH) { log('NOT TESTED hours-library-check: the opening_hours library is not installed (npm i --no-save opening_hours@3.16.0)'); log('hours-library-check: 1 failed'); process.exit(1); }

function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { const K = require('./engine.cjs'); return K.E || K; } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
const E = engine(null);

// The country of each place file (public holidays), by its key.
const CC = { athens: 'gr', barcelona: 'es', chania: 'gr', 'corpus-christi': 'us', 'dubai-uae': 'ae', 'dubrovnik-croatia': 'hr', 'edinburgh-scotland': 'gb', 'example-cay': 'bs',
  'grand-turk-turks-and-caicos': 'tc', 'half-moon-cay-bahamas': 'bs', 'hamburg-germany': 'de', heraklion: 'gr', 'istanbul-turkey': 'tr', 'jerusalem-from-haifa-israel': 'il', 'juneau-alaska': 'us',
  'ketchikan-alaska': 'us', 'kotor-montenegro': 'me', kusadasi: 'tr', 'kyoto-japan': 'jp', 'lisbon-portugal': 'pt', madrid: 'es', messina: 'it', mykonos: 'gr', naples: 'it', 'nassau-bahamas': 'bs',
  'paris-from-le-havre-france': 'fr', paris: 'fr', 'perfect-day-at-cococay-bahamas': 'bs', 'ponta-delgada-azores': 'pt', prague: 'cz', 'reykjavik-iceland': 'is', 'rome-from-civitavecchia': 'it',
  santorini: 'gr', 'southampton-england': 'gb', 'venice-italy': 'it', 'vienna-austria': 'at' };

// ---- the readings ----
const DOW = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'], hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const said = l => l.map(([a, b]) => hm(a) + '-' + hm(b)).join(',') || 'shut';
const isoOf = (d0, k) => new Date(Date.parse(d0 + 'T12:00:00Z') + k * 864e5).toISOString().slice(0, 10);
const phMemo = new Map();
function libPH(cc, iso) { const k = cc + iso; if (phMemo.has(k)) return phMemo.get(k); let v = null;
  try { v = !!new OH('PH', { lat: 0, lon: 0, address: { country_code: cc, state: '' } }, { mode: 0 }).getState(new Date(iso + 'T12:00:00Z')); } catch (e) { v = null; }
  phMemo.set(k, v); return v; }
// The library's reading of one date: { open: spans it is sure of, unsure: spans it isn't } (minutes of the day).
function libDay(oh, iso) {
  let iv; try { iv = oh.getOpenIntervals(new Date(iso + 'T00:00:00Z'), new Date(iso + 'T23:59:59Z')); } catch (e) { return null; }
  const m = d => d.getUTCHours() * 60 + d.getUTCMinutes() + (d.getUTCSeconds() >= 59 ? 1 : 0);
  return { open: E.mergeSpans(iv.filter(x => !x[2]).map(([a, b]) => [m(a), m(b)])), unsure: iv.filter(x => x[2]).map(([a, b]) => [m(a), m(b)]) };
}
// The app's reading of one date (as every hours reading of the app goes: E.readOsm), within the day.
function appDay(E1, h, iso, ctx) { let r; try { r = E1.readOsm(h, iso, ctx); } catch (e) { return { known: false, why: 'threw ' + e.message }; }
  return r.known ? { known: true, open: E1.mergeSpans((r.spans || []).map(([a, b]) => [Math.max(0, a), Math.min(1440, b)])) } : { known: false, why: r.why }; }
const inS = (l, m) => l.some(([a, b]) => m >= a && m < b);
// Minutes (6 am to 11 pm, every 5) the app reads open while the library is sure it's shut, and the other way.
function differ(app, lib) { let openShut = 0, shutOpen = 0;
  for (let m = 360; m < 1380; m += 5) { if (inS(lib.unsure, m)) continue; const a = inS(app.open, m), l = inS(lib.open, m); if (a && !l) openShut++; else if (!a && l) shutOpen++; }
  return { openShut, shutOpen }; }
const newOH = (h, cc, lat, lng) => new OH(h, { lat: +lat || 0, lon: +lng || 0, address: { country_code: cc || '', state: '' } }, { mode: 0 });
const SUN = /sunrise|sunset|dawn|dusk/, HASPH = /\bPH\b/;

// ---- 0 TABLE ----
const TABLE = [
  ['an added closing rule for a weekday closes that weekday', 'Mo-Su 11:00-17:00, Mo off', '2027-07-05'],
  ['... and only that weekday', 'Mo-Su 11:00-17:00, Mo off', '2027-07-06'],
  ['an added closing rule inside the week', 'Mo-Fr 09:00-17:00, We off', '2027-07-07'],
  ['"closed" added after a comma', 'Mo-Su 07:00-22:00, Sa closed', '2027-07-03'],
  ['hours added after a closing rule open again', 'Mo-Su 11:00-17:00, Mo off, Mo 12:00-14:00', '2027-07-05'],
  ['an added closing rule for a month', 'Mo-Fr 09:00-17:00, Jul off', '2027-07-07'],
  ['... and not the month before', 'Mo-Fr 09:00-17:00, Jul off', '2027-06-30'],
  ['an added closing rule for a date', 'Mo-Su 10:00-18:00, Dec 25 off', '2027-12-25'],
  ['... and not the day after', 'Mo-Su 10:00-18:00, Dec 25 off', '2027-12-26'],
  ['an added closing rule for public holidays, on one', 'Mo-Fr 09:30-19:00, Sa 09:30-18:00, PH off', '2027-12-25', 'de'],
  ['a holiday that opens, then the weekday that closes', 'Mo-Fr 11:00-22:00, Sa,PH 12:00-22:00, Su off', '2027-08-15', 'at'],
  ['a season, a late weekday and a closing weekday (the Monday of Dec 23)', 'Sep-May 11:00-17:00, Th 11:00-20:00, Mo off; Jun-Aug 11:00-17:00, Th 11:00-18:00, Mo off, Th[1] 11:00-20:00; Dec 24,25,31 off', '2028-01-03'],
  ['... its late Thursday', 'Sep-May 11:00-17:00, Th 11:00-20:00, Mo off; Jun-Aug 11:00-17:00, Th 11:00-18:00, Mo off, Th[1] 11:00-20:00; Dec 24,25,31 off', '2028-01-06'],
  ['... its first Thursday of June', 'Sep-May 11:00-17:00, Th 11:00-20:00, Mo off; Jun-Aug 11:00-17:00, Th 11:00-18:00, Mo off, Th[1] 11:00-20:00; Dec 24,25,31 off', '2028-06-01'],
  ['a closing of some hours only, added', 'Mo-Su 11:00-17:00, Mo 12:00-13:00 off', '2027-07-05'],
  ['an opening added after a closing rule', 'Mo off, Mo-Su 11:00-17:00', '2027-07-05'],
  ['a closing rule after ";"', 'Tu-Su 10:00-18:00; Mo off', '2027-07-05'],
  ['two closing days after ";" and ","', 'Th-Mo 13:15-15:30, 20:30-23:00; Tu off, We off', '2027-06-30'],
  ['two rules added', 'Mo-Fr 09:00-17:00, Sa 10:00-14:00', '2027-07-03'],
];
function readTable(E1) {
  const fails = [];
  for (const [what, h, iso, cc] of TABLE) {
    const oh = newOH(h, cc), ph = cc ? libPH(cc, iso) : false, pph = cc ? libPH(cc, isoOf(iso, -1)) : false;
    const lib = libDay(oh, iso), app = appDay(E1, h, iso, { holiday: ph, prevHoliday: pph, offset: 0 });
    if (!lib) { fails.push(`0 TABLE     ${what}: the library can't read "${h}" (update this check)`); continue; }
    if (!app.known) { fails.push(`0 TABLE     ${what}: "${h}" on ${iso}: the app doesn't read it (${app.why || 'not known'}); the library reads ${said(lib.open)}`); continue; }
    const d = differ(app, lib);
    if (d.openShut || d.shutOpen) fails.push(`0 TABLE     ${what}: "${h}" on ${iso} (${DOW[new Date(iso + 'T12:00:00Z').getUTCDay()]}): the app reads ${said(app.open)}, the library ${said(lib.open)}`);
  }
  return fails;
}

// ---- 1 DATA ----
function collect() {
  const items = new Map(), add = (s, cc, lat, lng, from) => { if (typeof s !== 'string' || !s.trim() || s.length > 600 || !E.isOsmHours(s)) return; if (!items.has(s)) items.set(s, { cc, lat, lng, from }); };
  const walk = (o, cc, from, lat, lng) => { if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { if (o.length >= 4 && typeof o[0] === 'string' && typeof o[1] === 'number' && typeof o[3] === 'string') add(o[3], cc, o[1], o[2], from); for (const x of o) walk(x, cc, from, lat, lng); return; }
    const la = typeof o.lat === 'number' ? o.lat : lat, ln = typeof o.lng === 'number' ? o.lng : lng;
    for (const [k, v] of Object.entries(o)) { if (typeof v === 'string' && /^(hours|oh|opening_hours)$/.test(k)) add(v, cc, la, ln, from); else walk(v, cc, from, la, ln); } };
  const D = path.join(ROOT, 'tools', 'places', 'data'); let files = 0;
  for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json')).sort()) { const key = f.replace(/\.json$/, ''); files++; walk(JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')), CC[key] || null, key); }
  for (const c of E.CHECKED_HOURS || []) add(c.oh, null, c.lat, c.lng, 'checked ' + c.city);
  const CD = path.join(ROOT, 'tools', 'beta2', 'corpus'); let trips = 0;
  for (const f of fs.readdirSync(CD).filter(f => f.endsWith('.json')).sort()) { let j; try { j = JSON.parse(fs.readFileSync(path.join(CD, f), 'utf8')); } catch (e) { continue; } trips++; walk(j, null, 'trip ' + f.replace(/\.json$/, '')); }
  return { items, files, trips };
}
function readData(E1, items, onlyWith) {
  const st = { strings: 0, sun: 0, noLib: 0, noCountry: 0, dates: 0, unknown: 0 }, unsafe = new Map(), cautious = new Map(), d0 = '2027-01-01';
  for (const [h, info] of items) {
    if (onlyWith && !onlyWith.test(h)) continue;
    if (SUN.test(h)) { st.sun++; continue; }
    const ph = HASPH.test(h); if (ph && !info.cc) { st.noCountry++; continue; }
    let oh; try { oh = newOH(h, ph ? info.cc : '', info.lat, info.lng); } catch (e) { st.noLib++; continue; }
    st.strings++;
    for (let k = 0; k < DAYS; k++) {
      const iso = isoOf(d0, k), hol = ph ? libPH(info.cc, iso) : false, prev = ph ? libPH(info.cc, isoOf(d0, k - 1)) : false; if (hol == null || prev == null) continue;
      const app = appDay(E1, h, iso, { holiday: hol, prevHoliday: prev, offset: 0 }); if (!app.known) { st.unknown++; continue; }
      const lib = libDay(oh, iso); if (!lib) continue; st.dates++;
      const d = differ(app, lib), wd = DOW[new Date(iso + 'T12:00:00Z').getUTCDay()];
      const note = (m) => { const e = m.get(h) || { n: 0, ex: `${iso} (${wd}${hol ? ', a public holiday' : ''}): the app reads ${said(app.open)}, the library ${said(lib.open)}`, from: info.from }; e.n++; m.set(h, e); };
      if (d.openShut) note(unsafe); else if (d.shutOpen) note(cautious);
    }
  }
  return { st, unsafe, cautious };
}

// ---- 2 PLANTED ----
const PLANTS = [
  ['an added closing rule adds nothing (as before Dec 23)', [['if (R.state === "off" && !R.times && add) { spans = []; unknown = false;', 'if (false) { spans = []; unknown = false;']]],
  ['an added closing rule closes every day', [['if (!ruleHits(R, iso, fl)) continue; matched = true;', 'if (!ruleHits(R, iso, fl) && !(add && R.state === "off" && !R.times)) continue; matched = true;']]],
  ['the hours added after a closing rule dropped', [['comment = R.comment || null; continue; }\n', 'comment = R.comment || null; break; }\n']]],
  ['"closed" read as open', [['out.state = st[1] === "closed" ? "off" : st[1];', 'out.state = st[1] === "closed" ? "open" : st[1];']]],
];
const ADDED_CLOSING = /,\s*[^;,|]*\b(off|closed)\b/;

(function main() {
  const t0 = Date.now(); let bad = 0;
  const t = readTable(E);
  for (const f of t) log('FAIL ' + f);
  log(`0 TABLE     ${TABLE.length} made-up hours read as the library reads them: ${TABLE.length - t.length} of ${TABLE.length}`); bad += t.length;
  const { items, files, trips } = collect();
  if (!items.size) { log('NOT TESTED 1 DATA: no hours found in the data (update this check)'); bad++; }
  const r = readData(E, items);
  log(`1 DATA      ${items.size} hours in the map's syntax (${files} place files, the checked hours, ${trips} saved test trips); ${r.st.strings} read on ${DAYS} days each: ${r.st.dates} dates compared, ${r.st.unknown} dates the app says "not confirmed" (no claim); not compared: ${r.st.sun} tied to the sun (hours-test), ${r.st.noLib} the library can't read, ${r.st.noCountry} with public holidays and no country`);
  if (!r.st.dates) { log('NOT TESTED 1 DATA: no date compared'); bad++; }
  for (const [h, e] of [...r.unsafe].sort((a, b) => b[1].n - a[1].n)) log(`FAIL 1 DATA read open while the map's hours close: ${e.from}: "${h.slice(0, 120)}" on ${e.n} day(s), first ${e.ex}`);
  log(`1 DATA      read open at a time the library is sure the place is shut: ${r.unsafe.size} place(s)`); bad += r.unsafe.size;
  log(`1 DATA      read shut where the library reads open (the app is cautious there; a follow-up): ${r.cautious.size} place(s)`);
  for (const [h, e] of [...r.cautious].sort((a, b) => b[1].n - a[1].n).slice(0, 5)) log(`            ${e.from}: "${h.slice(0, 100)}" on ${e.n} day(s), first ${e.ex}`);
  const src = fs.readFileSync(path.join(ROOT, 'src', 'engine', '22-ohours.js'), 'utf8');
  for (const [name, swaps] of PLANTS) {
    if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in engine/22-ohours.js once (update this check)`); continue; }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hours-library-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'engine', '22-ohours.js'), swaps.reduce((h, [a, b]) => h.replace(a, () => b), src));
    const E2 = engine(dir), tf = readTable(E2), dd = readData(E2, items, ADDED_CLOSING);
    fs.rmSync(dir, { recursive: true, force: true });
    const n = tf.length + dd.unsafe.size;
    if (n) log(`2 PLANTED   caught: ${name}: ${tf.length} table row(s), ${dd.unsafe.size} place(s) in the data read open while shut (${(tf[0] || '').slice(12, 150)}...)`);
    else { bad++; log(`2 PLANTED   MISSED: ${name}: the check found nothing`); }
  }
  engine(null);
  log(`hours-library-check: ${bad ? bad + ' failed' : 'passed'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  process.exit(bad ? 1 : 0);
})();
