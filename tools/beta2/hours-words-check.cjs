#!/usr/bin/env node
// Hours written in words read right (rule R-14, Dec 24 2026).
//
// Opening hours that aren't in the map's exact syntax (a guide's "Tu-Fr 8:30-15:00", "Su-Th 9AM-9PM", "09:00-17:00,
// closed Mondays and Dec 27-Jan 1", and map hours with a slip the map reader can't take) are read by the written-hours
// reader (engine/22-ohours.js toOsm, E.readText). Until Dec 24 it dropped two-letter day names, day lists after their
// first comma, a closing day joined to dates by "and" and the days of a second shift, and it ignored day names in other
// languages: about a dozen places in the data were read open on days they are shut (Jerusalem "Su-Th 9AM-9PM" open on
// Friday and Saturday, a Kyoto sight "closed Mondays" open on Mondays).
//
// 0 TABLE   made-up written hours, each with its answer for a date written by hand from the words (never from the app):
//           the app must give exactly that answer (shut, not confirmed, or the hours).
// 1 DATA    every hours string the app reads as words (the places data, the checked hours, the saved test trips), on the
//           7 days of a plain week: a string that names days in English is never read open (half an hour or more between
//           6 am and 11 pm) on a day it leaves out or names as closed, by this check's own simple reading of day names;
//           and a string that names days in another language is never read as known.
// 2 PLANTED engine copies with each part of the fix taken back: the check must catch every one.
//
// Usage: node tools/beta2/hours-words-check.cjs
'use strict';
const fs = require('fs'), path = require('path'), os = require('os');
const ROOT = path.join(__dirname, '..', '..'), t0 = Date.now(), log = s => console.log(s);
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { const K = require('./engine.cjs'); return K.E || K; } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
const E = engine(null);
const hm = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
const CTX = { checked: false, holiday: false, prevHoliday: false };
const read = (E1, h, iso) => { let r; try { r = E1.readPlaceHours({ hours: h, lat: 45, lng: 10 }, iso, CTX); } catch (e) { return 'threw ' + e.message; }
  return !r.known ? '?' : r.closed ? 'shut' : (r.spans || []).map(([a, b]) => hm(a) + '-' + hm(b)).join(',') || 'shut'; };

// ---- 0 TABLE: [written hours, date, answer] (2027-03-08 is a Monday; "?" = not confirmed) ----
const TABLE = [
  ['Tu-Fr 8:30-15:00', '2027-03-08', 'shut'], ['Tu-Fr 8:30-15:00', '2027-03-09', '08:30-15:00'], ['Tu-Fr 8:30-15:00', '2027-03-13', 'shut'],
  ['Su-Th 9AM-9PM', '2027-03-12', 'shut'], ['Su-Th 9AM-9PM', '2027-03-14', '09:00-21:00'],
  ['tu-Sa 12:00-23:00', '2027-03-08', 'shut'], ['tu-Sa 12:00-23:00', '2027-03-14', 'shut'], ['tu-Sa 12:00-23:00', '2027-03-10', '12:00-23:00'],
  ['Mo-Fr11:30-13:30', '2027-03-13', 'shut'], ['Mo-Fr11:30-13:30', '2027-03-08', '11:30-13:30'],
  ['Mo-Fr 08:00-01:00Sa-Su 09:00-01:00', '2027-03-14', '00:00-01:00,09:00-25:00'], ['Mo-Fr 08:00-01:00Sa-Su 09:00-01:00', '2027-03-13', '00:00-01:00,09:00-25:00'],
  ['Wed-Sun 13:00-16:00; 20:00-23:30', '2027-03-08', 'shut'], ['Wed-Sun 13:00-16:00; 20:00-23:30', '2027-03-10', '13:00-16:00,20:00-23:30'],
  ['Mo-Fr 7:00-10:00; 11:00-14:30', '2027-03-13', 'shut'], ['Mo-Fr 7:00-10:00; 11:00-14:30', '2027-03-09', '07:00-10:00,11:00-14:30'],
  ['09:00-17:00, closed Mondays and Dec 27-Jan 1', '2027-03-08', 'shut'], ['09:00-17:00, closed Mondays and Dec 27-Jan 1', '2027-12-28', 'shut'], ['09:00-17:00, closed Mondays and Dec 27-Jan 1', '2027-03-09', '09:00-17:00'],
  ['Mon, Wed-Fri 11:00-18:00; Sat, Sun 08:00-18:00', '2027-03-08', '11:00-18:00'], ['Mon, Wed-Fri 11:00-18:00; Sat, Sun 08:00-18:00', '2027-03-09', 'shut'], ['Mon, Wed-Fri 11:00-18:00; Sat, Sun 08:00-18:00', '2027-03-14', '08:00-18:00'],
  ['Mon,Wed,Thu,Sun 10:00-15:00; Sat 10:00-14:00', '2027-03-11', '10:00-15:00'], ['Mon,Wed,Thu,Sun 10:00-15:00; Sat 10:00-14:00', '2027-03-12', 'shut'],
  ['Mar05-Dec10 We-Su 12:30-20:00', '2027-03-09', 'shut'], ['Mar05-Dec10 We-Su 12:30-20:00', '2027-03-10', '12:30-20:00'], ['Mar05-Dec10 We-Su 12:30-20:00', '2027-12-17', 'shut'], ['Mar05-Dec10 We-Su 12:30-20:00', '2027-03-03', 'shut'],
  ['Apr-Aug Tu-Su 09:00-17:00; Oct-Feb Tu-Su 09:00-16:00; Mo off', '2027-04-22', '09:00-17:00'], ['Apr-Aug Tu-Su 09:00-17:00; Oct-Feb Tu-Su 09:00-16:00; Mo off', '2027-04-19', 'shut'], ['Apr-Aug Tu-Su 09:00-17:00; Oct-Feb Tu-Su 09:00-16:00; Mo off', '2027-10-28', '09:00-16:00'],
  ['May-Sep Mon-Sat 10:00-18:00 Sun 11:30-16:00 Oct-Apr Mon-Sat 10:00-16:00', '2027-01-04', '10:00-16:00'], ['May-Sep Mon-Sat 10:00-18:00 Sun 11:30-16:00 Oct-Apr Mon-Sat 10:00-16:00', '2027-06-14', '10:00-18:00'],
  ['May-Sep Mon-Sat 10:00-18:00 Sun 11:30-16:00 Oct-Apr 10:00-16:00', '2027-01-04', '10:00-16:00'], ['May-Sep Mon-Sat 10:00-18:00 Sun 11:30-16:00 Oct-Apr 10:00-16:00', '2027-01-03', '10:00-16:00'],
  ['Su-Th 12:00-01:00; Fr-Sa 12 : 00-02 : 00', '2027-03-13', '00:00-02:00,12:00-26:00'],
  ['Mon-Sat 17ː30-22ː00, Sun closed', '2027-03-14', 'shut'], ['Mon-Sat 17ː30-22ː00, Sun closed', '2027-03-08', '17:30-22:00'],
  ['11:45-22:00; Nov-Mar Off', '2027-01-05', 'shut'], ['11:45-22:00; Nov-Mar Off', '2027-06-15', '11:45-22:00'],
  ['Closed 25 Dec, 1 Jan; 10:00-17:00', '2027-12-25', 'shut'], ['Closed 25 Dec, 1 Jan; 10:00-17:00', '2028-01-01', 'shut'], ['Closed 25 Dec, 1 Jan; 10:00-17:00', '2027-12-27', '10:00-17:00'],
  ['Mo-Fr 09:00-17:00; Sa ab 10 Uhr', '2027-03-13', '?'],
  ['Lu-Ve 09:00-18:00', '2027-03-13', '?'], ['Mi-Sa 18:00-02:00', '2027-03-08', '?'], ['Ma-Vr 09:00-17:00', '2027-03-14', '?'], ['So - Do 16:00 - 01:00', '2027-03-12', '?'],
  ['Segunda a Sexta 08:00-20:00, Domingo Fechado', '2027-03-14', '?'],
  // still read as before (never more cautious than the words say)
  ['Mon-Fri 09:00-17:00', '2027-03-13', 'shut'], ['Mon-Fri 09:00-17:00', '2027-03-08', '09:00-17:00'], ['Daily 10AM-5PM', '2027-03-14', '10:00-17:00'],
  ['Apr-Oct daily 10AM-5PM, Nov-Mar Sat Sun 10AM-4PM', '2027-01-04', 'shut'], ['Apr-Oct daily 10AM-5PM, Nov-Mar Sat Sun 10AM-4PM', '2027-01-03', '10:00-16:00'],
];
const readTable = E1 => TABLE.map(([h, iso, want]) => { const got = read(E1, h, iso); return got === want ? null : `0 TABLE     "${h}" on ${iso}: the app reads ${got}, the words say ${want}`; }).filter(Boolean);

// ---- 1 DATA ----
function collect() {
  const items = new Map(), add = (s, from) => { if (typeof s !== 'string' || !s.trim() || s.length > 600 || !items.has(s) && items.set(s, from)) return; };
  const walk = (o, from) => { if (!o || typeof o !== 'object') return;
    if (Array.isArray(o)) { if (o.length >= 4 && typeof o[0] === 'string' && typeof o[1] === 'number' && typeof o[3] === 'string') add(o[3], from); for (const x of o) walk(x, from); return; }
    for (const [k, v] of Object.entries(o)) { if (typeof v === 'string' && /^(hours|oh|opening_hours)$/.test(k)) add(v, from); else walk(v, from); } };
  const D = path.join(ROOT, 'tools', 'places', 'data'); for (const f of fs.readdirSync(D).filter(f => f.endsWith('.json')).sort()) walk(JSON.parse(fs.readFileSync(path.join(D, f), 'utf8')), f.replace(/\.json$/, ''));
  for (const c of E.CHECKED_HOURS || []) add(c.oh, 'checked ' + c.city);
  const CD = path.join(ROOT, 'tools', 'beta2', 'corpus'); for (const f of fs.readdirSync(CD).filter(f => f.endsWith('.json')).sort()) { let j; try { j = JSON.parse(fs.readFileSync(path.join(CD, f), 'utf8')); } catch (e) { continue; } walk(j, 'trip ' + f.replace(/\.json$/, '')); }
  return items;
}
// This check's own reading of English day names: the days a string opens, the days it closes, and "every day".
const NAMES = [/^(su|sun|sunday)s?$/, /^(mo|mon|monday)s?$/, /^(tu|tue|tues|tuesday)s?$/, /^(we|wed|wednesday)s?$/, /^(th|thu|thur|thurs|thursday)s?$/, /^(fr|fri|friday)s?$/, /^(sa|sat|saturday)s?$/];
const dayOf = w => NAMES.findIndex(re => re.test(w));
const FOREIGN = /(?<!\p{L})(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica|segunda|terça|quarta|quinta|sexta|(?:lu|ma|mi|me|je|ju|ve|vi|di|do|so|wo|vr|za|zo|po|pá|ne)\s*-\s*(?:[a-zá]{2,3}))(?!\p{L})/iu;
function named(h) {
  const t = h.toLowerCase().replace(/[–—]/g, '-').replace(/"[^"]*"/g, ' ').replace(/([a-z])(?=\d)|(\d)(?=[a-z])/g, '$1$2 ');
  const out = { open: new Set(), shut: new Set(), every: /\b(daily|every ?day|7 days|all week|mo-su)\b/.test(t) };
  for (const part of t.split(/[;,(]|\band\b/)) { const set = /\b(closed|shut|except|off)\b/.test(part) ? out.shut : out.open;
    const re = /\b([a-z]{2,9})\b(?:\s*(?:-|to|through)\s*\b([a-z]{2,9})\b)?/g; let m;
    while ((m = re.exec(part))) { const a = dayOf(m[1]); if (a < 0) continue; const b = m[2] != null ? dayOf(m[2]) : -1;
      if (b < 0) { set.add(a); if (m[2] != null) re.lastIndex = m.index + m[1].length; continue; }
      for (let k = a; ; k = (k + 1) % 7) { set.add(k); if (k === b) break; } } }
  return out;
}
const WEEK = ['2027-03-14', '2027-03-08', '2027-03-09', '2027-03-10', '2027-03-11', '2027-03-12', '2027-03-13'], DN = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
function readData(E1, items) { const wrong = [], foreign = []; let words = 0;
  for (const [h, from] of items) {
    if (E1.isOsmHours(h) && E1.readOsm(h, WEEK[1], CTX).syntax !== true && E1.readOsm(h, WEEK[1], CTX).known !== false) continue; // read by the map's syntax
    words++; const n = named(h), f = FOREIGN.test(h), bad = [];
    for (let d = 0; d < 7; d++) { let r; try { r = E1.readPlaceHours({ hours: h, lat: 45, lng: 10 }, WEEK[d], CTX); } catch (e) { r = { known: false }; }
      if (f) { if (r.known) bad.push(DN[d] + ' known'); continue; }
      const open = r.known && !r.closed && (r.spans || []).some(([a, b]) => Math.min(b, 1380) - Math.max(a, 360) >= 30);
      if (open && (n.shut.has(d) || (!n.every && n.open.size && !n.open.has(d)))) bad.push(DN[d]); }
    if (bad.length) (f ? foreign : wrong).push(`${from}: "${h.slice(0, 110)}" ${bad.join(',')}`); }
  return { wrong, foreign, words };
}

// ---- 2 PLANTED: each part of the fix taken back ----
const PLANTS = [
  ['two-letter day names dropped', [['t = t.replace(/\\b(mo|tu|we|th|fr|sa|su)(\\s*(?:-|,|\\/|&)\\s*)', 't = t.replace(/\\b(mo_|tu_)(\\s*(?:-|,|\\/|&)\\s*)'], ['.replace(/\\b(mo|tu|we|th|fr|sa|su)(?=\\s*(?:\\d\\d:\\d\\d|off\\b|closed\\b))/g, D2)', '']]],
  ['a two-letter day glued to its time', [['t = t.replace(/\\b(mo|tu|we|th|fr|sa|su)(?=\\d{1,2}[:.]\\d\\d)/g, "$1 ");', 't = t;']]],
  ['a list of days split at its commas', [['|\\(|(?<!\\b(?:Su|Mo|Tu|We|Th|Fr|Sa|PH|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?: \\d\\d)?)),\\s*(?=', '|\\(|,\\s*(?=']]],
  ['closing days and dates read as one', [['if (closed && each) {', 'if (false && each) {']]],
  ['a second shift read as every day', [['if (spans && !days && !mons && !sea && prev && prev.sel && prev.spans) {', 'if (false) {']]],
  ['day names in another language ignored', [['if (FOREIGN_DAYS.test(c)) unsure = true;', 'if (false) unsure = true;']]],
  ['a time\'s minutes read as a date', [['"(?<![:\\\\d])(\\\\d{1,2})\\\\s+(" + MO', '"(\\\\d{1,2})\\\\s+(" + MO']]],
  ['a month range runs into the days after it', [['(?:\\\\s*(\\\\d{1,2})(?![:\\\\d]))?", "g"), (_, a, ad, b, bd)', '\\\\s*(\\\\d{1,2})?", "g"), (_, a, ad, b, bd)']]],
  ['a time glued to the days after it', [['t = t.replace(/(\\d\\d:\\d\\d)(?=[a-z])/g, "$1 ");', 't = t;']]],
  ['days with hours that can\'t be read left out', [['if (!spans && !closed && (days || /', 'if (false && (days || /']]],
  ['"off" no closing', [['|\\boff$/.test(c);', '/.test(c);']]],
  ['"12 : 00" no time', [['t = t.replace(/\\b(\\d{1,2}) : (\\d{2})\\b/g, "$1:$2");', 't = t;']]],
  ['colon look-alikes no colon', [['.replace(/[ː∶：]/g, ":")', '']]],
];

(async () => {
  let bad = 0;
  const t = readTable(E); for (const f of t) log('FAIL ' + f);
  log(`0 TABLE     ${TABLE.length} made-up written hours read as their words say: ${TABLE.length - t.length} of ${TABLE.length}`); bad += t.length;
  const items = collect(), d = readData(E, items);
  if (!d.words) { log('NOT TESTED 1 DATA: no hours read as words found (update this check)'); bad++; }
  for (const w of d.wrong) log('FAIL 1 DATA read open on a day the words leave out or close: ' + w);
  for (const w of d.foreign) log('FAIL 1 DATA day names in another language read as known: ' + w);
  log(`1 DATA      ${items.size} hours strings, ${d.words} read as words on a whole week: ${d.wrong.length} read open on a day they leave out or close, ${d.foreign.length} in another language read as known`); bad += d.wrong.length + d.foreign.length;
  const src = fs.readFileSync(path.join(ROOT, 'src', 'engine', '22-ohours.js'), 'utf8');
  for (const [name, swaps] of PLANTS) {
    if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in engine/22-ohours.js once (update this check)`); continue; }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hours-words-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'engine', '22-ohours.js'), swaps.reduce((h, [a, b]) => h.replace(a, () => b), src));
    let tf, dd; try { const E2 = engine(dir); tf = readTable(E2); dd = readData(E2, items); } catch (e) { tf = ['threw ' + e.message]; dd = { wrong: [], foreign: [] }; }
    fs.rmSync(dir, { recursive: true, force: true });
    const n = tf.length + dd.wrong.length + dd.foreign.length;
    if (n) log(`2 PLANTED   caught: ${name}: ${tf.length} table row(s), ${dd.wrong.length + dd.foreign.length} string(s) in the data (${(tf[0] || dd.wrong[0] || dd.foreign[0] || '').slice(0, 140)}...)`);
    else { bad++; log(`2 PLANTED   MISSED: ${name}: the check found nothing`); }
  }
  engine(null);
  log(`hours-words-check: ${bad ? bad + ' failed' : 'passed'} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  process.exit(bad ? 1 : 0);
})();
