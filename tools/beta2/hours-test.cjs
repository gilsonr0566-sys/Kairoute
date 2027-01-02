// Beta 2 opening hours and holidays: the one hours reader, the hours checked against official websites, the public
// holiday data and the calendar rules (Sabbath, prayer times, Sunday services), and every saved trip planned with them.
// Pure Node, no browser, no internet, no AI. Usage: node tools/beta2/hours-test.cjs
const E = require('./engine.cjs'), fs = require('fs'), path = require('path');
let fails = 0, oks = 0; const ok = (c, msg) => { if (c) oks++; else { fails++; console.log('FAIL ' + msg); } };
const C = E.clock, sp = r => r && r.known ? (r.closed ? 'closed' : r.spans.map(([a, b]) => C(a) + '-' + C(b)).join(',')) : 'unknown';

// ---- The reader: the map's opening_hours syntax ----
const osm = [
  ['Mo-Fr 09:00-17:00, Sa 10:00-14:00', '2026-11-28', '10:00 am-2:00 pm'],
  ['Mo-Fr 09:00-17:00; Sa,Su,PH off "building hours approximate"', '2026-11-22', 'closed'],
  ['Mo-Fr 09:00-17:00; Sa,Su,PH off "building hours approximate"', '2026-11-23', '9:00 am-5:00 pm'],
  ['off "temporarily closed since 2026-09-01; reopening"', '2026-11-23', 'closed'],
  ['Mo-Su 09:00-17:00; 2026 Dec 20-2027 Jan 05 off', '2027-01-02', 'closed'],
  ['Mo-Su 09:00-17:00; 2026 Dec 20-2027 Jan 05 off', '2027-01-06', '9:00 am-5:00 pm'],
  ['Apr-Oct: Mo-Su 08:00-20:00; Nov-Mar: Mo-Su 08:00-17:00', '2027-07-07', '8:00 am-8:00 pm'],
  ['Apr-Oct: Mo-Su 08:00-20:00; Nov-Mar: Mo-Su 08:00-17:00', '2027-01-07', '8:00 am-5:00 pm'],
  ['Apr 01-Oct 31 09:00-18:00; Nov 01-Mar 31 09:00-16:00', '2027-04-07', '9:00 am-6:00 pm'],
  ['Tu-Su 10:00-18:00; Mo off', '2027-07-05', 'closed'],
  ['Mo-Su 09:00-18:00; Su[-1] off', '2027-07-25', 'closed'],
  ['Mo-Su 09:00-18:00; Su[-1] off', '2027-07-18', '9:00 am-6:00 pm'],
  ['Mo-Su 09:00-18:00; We 12:00-13:00 off', '2027-07-07', '9:00 am-12:00 pm,1:00 pm-6:00 pm'],
  ['Fr 20:00-02:00', '2027-07-10', '12:00 am-2:00 am'],
  ['Mo-Su 10:00-17:00; easter off', '2027-03-28', 'closed'],
  ['Mo-Su 10:00-17:00 || "by appointment"', '2027-07-07', '10:00 am-5:00 pm'],
  ['Mo-Fr 10:00-17:00 "by appointment"', '2027-07-07', 'unknown'],
  ['unknown "hours vary with the ship schedule"', '2027-07-07', 'unknown'],
  ['24/7', '2027-07-07', '12:00 am-12:00 am'],
  // Nov 23 release gate: two spans or two rules written with only a space between them.
  ['Mo-Su 12:30-15:00 19:00-22:00', '2027-06-30', '12:30 pm-3:00 pm,7:00 pm-10:00 pm'],
  ['Tu-Sa 12:00-15:00 Tu-Sa 18:00-22:00', '2027-06-30', '12:00 pm-3:00 pm,6:00 pm-10:00 pm'],
  ['Th-Mo 13:15-15:30, 20:30-23:00; Tu off, We off', '2027-07-03', '1:15 pm-3:30 pm,8:30 pm-11:00 pm'],
  ['Th-Mo 13:15-15:30, 20:30-23:00; Tu off, We off', '2027-06-30', 'closed'],
  // Dec 23 2026 (R-14, the independent safety check): a closing rule added after a comma closes the days it names, as the
  // opening_hours library reads it (a café shut on Mondays had been planned for a Monday lunch).
  ['Mo-Su 11:00-17:00, Mo off', '2027-07-05', 'closed'],
  ['Mo-Su 11:00-17:00, Mo off', '2027-07-06', '11:00 am-5:00 pm'],
  ['Mo-Su 07:00-22:00, Sa closed', '2027-07-03', 'closed'],
  ['Mo-Su 11:00-17:00, Mo off, Mo 12:00-14:00', '2027-07-05', '12:00 pm-2:00 pm'],
  ['Sep-May 11:00-17:00, Th 11:00-20:00, Mo off; Jun-Aug 11:00-17:00, Th 11:00-18:00, Mo off, Th[1] 11:00-20:00', '2028-01-03', 'closed'],
  // Dec 23 2026 (R-14): typing slips read as the map means them, weeks in brackets, days listed after a month.
  ['Mo-Fr 16:30-22:30; Sa-Su12:00-22:30', '2027-01-02', '12:00 pm-10:30 pm'],
  ['Mo - Fr 10:00 - 17:00', '2027-01-02', 'closed'],
  ['Mo - Fr 10:00 - 17:00', '2027-01-04', '10:00 am-5:00 pm'],
  ['Tu-Sa 10:00-01:00, Sun 12:00-18:00', '2027-01-04', 'closed'],
  ['18:00-23:00;Mo off;Tu[1,3] off', '2027-01-05', 'closed'],
  ['18:00-23:00;Mo off;Tu[1,3] off', '2027-01-12', '6:00 pm-11:00 pm'],
  ['Mo-Su 10:00-18:00; Dec 24-26,31 off', '2027-12-31', 'closed'],
  ['Mo-Sa 08:00-23:00; PH Su 09:00-23:00', '2027-01-03', 'closed'],
];
for (const [h, iso, want] of osm) { const got = sp(E.readOsm(h, iso, { holiday: false })); ok(got === want, `map hours "${h}" on ${iso}: ${want} (got ${got})`); }
// A public holiday the date's status isn't known for: read both ways, unknown when they differ.
ok(!E.readOsm('Mo-Su 09:00-17:00; PH off', '2027-07-07', {}).known && E.readOsm('Mo-Su 09:00-17:00; PH off', '2027-07-07', { holiday: false }).known, 'PH with the holiday unknown is not confirmed; with it known, read');
ok(E.readOsm('Mo-Su 09:00-17:00; PH off', '2027-07-07', { holiday: true }).closed, 'PH off on a holiday: closed');
ok(E.readOsm('Mo-Fr 09:30-19:00, Sa 09:30-18:00, PH off', '2027-12-25', { holiday: true }).closed, 'PH off added after a comma, on a holiday: closed');
ok(sp(E.readOsm('Mo-Sa 08:00-23:00; PH Su 09:00-23:00', '2027-08-15', { holiday: true })) === '9:00 am-11:00 pm', 'PH Su: a public holiday on a Sunday opens those hours');
ok(!E.readPlaceHours({ hours: 'Mo-Do 11:30-13:30; Fr 11:30-13:00; PH off' }, '2027-01-02', { holiday: false, checked: false }).known, 'day names the map has no word for ("Mo-Do") are not confirmed, never guessed');
ok(E.readPlaceHours({ hours: '12:00-15:30 & 19:00-22:30; PH off' }, '2027-12-25', { holiday: true, checked: false }).closed, 'hours read as words keep the map\'s own closing (PH off)');
// Sunset times from the sun at the place (Athens, July): about 8:50 pm.
{ const r = E.readOsm('Mo-Su 09:30-sunset', '2027-07-07', { holiday: false, lat: 37.65, lng: 24.02, offset: 180 }); ok(r.known && r.spans[0][1] > 20 * 60 + 35 && r.spans[0][1] < 20 * 60 + 59, `sunset closing at Sounion in July (got ${sp(r)})`);
  ok(!E.readOsm('Mo-Su 09:30-sunset', '2027-07-07', { holiday: false }).known, 'sunset hours with the place\'s clock unknown are not confirmed'); }
// An offset from the sun is read as written: "(sunset-01:00)" is an hour before sunset (fault audit, Nov 24: reading the
// hour as 95 minutes was caught by no check).
{ const c = { holiday: false, lat: 37.65, lng: 24.02, offset: 180 }, r = E.readOsm('Mo-Su 09:30-(sunset-01:00)', '2027-07-07', c), s0 = E.readOsm('Mo-Su 09:30-sunset', '2027-07-07', c);
  ok(r.known && s0.known && r.spans[0][1] === s0.spans[0][1] - 60 && r.spans[0][1] > 19 * 60 + 35 && r.spans[0][1] < 19 * 60 + 59, `an hour before sunset at Sounion in July (got ${sp(r)})`); }
// Easter, Western and Orthodox, against the published dates for 12 years (fault audit, Nov 24: a changed sign in either
// formula was caught by no check, because the tests held only 2027, where it happened to come out the same).
{ const W = { 2024: '03-31', 2025: '04-20', 2026: '04-05', 2027: '03-28', 2028: '04-16', 2029: '04-01', 2030: '04-21', 2031: '04-13', 2032: '03-28', 2033: '04-17', 2034: '04-09', 2035: '03-25' };
  const O = { 2024: '05-05', 2025: '04-20', 2026: '04-12', 2027: '05-02', 2028: '04-16', 2029: '04-08', 2030: '04-28', 2031: '04-13', 2032: '05-02', 2033: '04-24', 2034: '04-09', 2035: '04-29' };
  for (const y of Object.keys(W)) { ok(E.easter(+y) === y + '-' + W[y], `Western Easter ${y}: ${E.easter(+y)}, published ${y}-${W[y]}`); ok(E.easter(+y, true) === y + '-' + O[y], `Orthodox Easter ${y}: ${E.easter(+y, true)}, published ${y}-${O[y]}`); } }

// ---- The reader: hours in words (guides, the map's free text) ----
const words = [
  [{ hours: '9:00–19:00', closed: '25 Dec, 1 Jan' }, '2027-12-25', 'closed'],
  [{ hours: '9:00–19:00', closed: 'Mondays' }, '2027-07-19', 'closed'],
  [{ hours: '9:00–19:00', closed: 'Mondays' }, '2027-07-20', '9:00 am-7:00 pm'],
  [{ hours: 'Tue–Sun 10am–6pm' }, '2027-07-19', 'closed'],
  [{ hours: 'Tue–Sun 10am–6pm' }, '2027-07-20', '10:00 am-6:00 pm'],
  [{ hours: 'Daily 9am-5pm (summer until 7pm)' }, '2027-07-20', '9:00 am-7:00 pm'],
  [{ hours: 'Daily 9am-5pm (summer until 7pm)' }, '2027-01-19', '9:00 am-5:00 pm'],
  [{ hours: 'Mon-Thu 11:30-24:00' }, '2027-07-19', '11:30 am-12:00 am'],
  [{ hours: 'Open by appointment' }, '2027-07-19', 'unknown'],
  [{ hours: '24/7' }, '2027-07-19', 'unknown'],
];
for (const [s, iso, want] of words) { const got = sp(E.readPlaceHours(s, iso, { holiday: false })); ok(got === want || (want === 'unknown' && got === 'unknown'), `written hours ${JSON.stringify(s)} on ${iso}: ${want} (got ${got})`); }

// ---- Hours checked against official websites ----
const L = E.CHECKED_HOURS || [];
ok(L.length >= 150, `the checked list ships with the app (${L.length} places)`);
{ const odd = []; for (const c of L) for (const iso of ['2027-01-12', '2027-04-14', '2027-07-07', '2027-10-13']) { try { const r = E.readCheckedHours(c, iso, { holiday: false, offset: 0 }); if (!r.known && r.syntax) odd.push(c.city + ': ' + c.name); } catch (e) { odd.push(c.name + ' threw ' + e.message); } }
  const uniq = [...new Set(odd)]; ok(uniq.length <= 3, `checked hours read in the app's syntax (${uniq.length} not: ${uniq.join('; ')})`); }
// The same sight in a trip (other names, other spelling) takes its checked hours; a sight next door never does.
const at = (name, lat, lng, city) => E.checkedHoursFor({ name, lat, lng }, city);
ok((at('Acropolis and Parthenon', 37.9715, 23.7257, 'Athens') || {}).name === 'Acropolis', 'the Acropolis under another name takes its checked hours');
ok((at('Acropolis Museum', 37.9684, 23.7285, 'Athens') || {}).name === 'Acropolis Museum', 'the Acropolis Museum takes its own hours, not the Acropolis\'s');
ok(!at('National Museum in Prague', 50.0798, 14.4304, 'Prague'), 'a different museum in the same town never takes another\'s hours');
ok((at('Sultan Ahmed Mosque', 41.0054, 28.9768, 'Istanbul, Turkey') || {}).name === 'Blue Mosque', 'another name for the same mosque matches');
ok(!at('Blue Mosque', 40.0, -3.0, 'Somewhere else'), 'the same name in another town does not match');
ok((at('Dome of the Rock', null, null, 'Jerusalem (from Haifa , Israel)') || {}).name === 'Temple Mount / Haram esh-Sharif', 'the Dome of the Rock is visited on the Temple Mount\'s hours');
// The same place by its Wikidata id, whatever a source names it (Dec 26 2026, E157): a source's sight ("src-q..."), a
// places file's ("wv~Q..."), a trip out's ("...~Q..."), or the id it carries; another id with the same name never does.
{ const by = (s, city) => (E.checkedHoursFor(s, city) || {}).name;
  ok(by({ id: 'src-q3509032', name: 'Franciscan Church and Monastery', lat: 42.6418, lng: 18.1078 }, 'Dubrovnik, Croatia') === 'Franciscan Monastery and Old Pharmacy Museum', 'a source\'s sight under its Wikidata name takes the checked hours of the same place (Dubrovnik\'s Franciscan friary)');
  ok(by({ id: 'src-whatever', wd: 'q674472', name: 'St. Michaelis Church, Hamburg', lat: 53.54833, lng: 9.97889 }, 'Hamburg, Germany') === 'St. Michaelis – church, tower, crypt', 'the Wikidata id a sight carries finds its checked hours');
  ok(by({ id: 'wv~Q584428', name: 'Cathedral of the Assumption of the Virgin Mary', lat: 42.6405, lng: 18.1104 }, 'Dubrovnik, Croatia') === 'Dubrovnik Cathedral', 'a places file\'s sight under another name takes its checked hours by its Wikidata id');
  ok(by({ id: 'trip-out~Q636972', name: 'A museum on a trip out', lat: null, lng: null }, 'Heraklion') === 'Heraklion Archaeological Museum', 'a trip out\'s sight takes its checked hours by its Wikidata id');
  ok(!E.checkedHoursFor({ id: 'trip-out~7', name: 'A museum on a trip out', lat: null, lng: null }, 'Heraklion'), 'the same sight with no Wikidata id finds nothing by that name');
  ok(!E.checkedHoursFor({ id: 'src-q1', name: 'Franciscan Church and Monastery', lat: 42.6418, lng: 18.1078 }, 'Dubrovnik, Croatia'), 'another Wikidata id under a name the list doesn\'t have finds nothing');
  // ...and each Wikidata id on the list is one place: never on two entries, and every sight of the places files and
  // the saved test trips with that id is in the entry's town, at its spot when the entry has one.
  const W = new Map(); for (const c of L) if (c.wd) { const k = String(c.wd).toUpperCase(); ok(!W.has(k), `the Wikidata id ${k} is on one entry (${(W.get(k) || {}).name} and ${c.name})`); W.set(k, c); }
  const fold = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const qid = s => { const m = /(?:^src-|^wv~|~)(q\d+)$/i.exec(String(s.id || '')); return String(s.wikidata || s.wd || (m && m[1]) || '').toUpperCase(); };
  const seen = []; const look = (s, town, from) => { const c = W.get(qid(s)); if (!c || !E.fin(+s.lat)) return; seen.push(c.name);
    const inTown = (' ' + fold(town) + ' ').includes(' ' + fold(c.city) + ' '), km = c.lat != null ? E.hav({ lat: +s.lat, lng: +s.lng }, c) : 0;
    ok(inTown && km <= 1, `${from}: ${s.name} (${qid(s)}) is the list's ${c.name} (${c.city}): in its town, ${km.toFixed(2)} km from its spot`); };
  const pd = path.join(__dirname, '..', 'places', 'data'); for (const f of fs.readdirSync(pd).filter(f => f.endsWith('.json'))) { const j = JSON.parse(fs.readFileSync(path.join(pd, f), 'utf8')); for (const s of [].concat(j.sites || [])) if (s && s.wikidata) look(s, j.name || j.key, f); }
  const cd = path.join(__dirname, 'corpus'); for (const f of fs.readdirSync(cd).filter(f => f.endsWith('.json'))) { const t = JSON.parse(fs.readFileSync(path.join(cd, f), 'utf8')), b = t.bucket || t; for (const c of Object.values(b.cities || {})) for (const s of [].concat(c.sites || [], c.farther || [])) if (s) look(s, c.name, f); }
  ok(seen.length >= 20, `the list's Wikidata ids are read on the places files and the saved trips (${seen.length} sights)`); }
// Where checked hours come from (Dec 26 2026, E161). The app says "official website" beside the hours of an entry marked
// official, so its page is the place's own or that of the body that runs it, never a tourist board's or a travel
// guide's listing unless its notes say the board runs the place (Prague City Tourism runs the Old Town Hall Tower): 11
// entries had been marked official from such a page, and Nassau's zoo, read again on its own site, opens 9:30 am to
// 4 pm, not the 9 am to 5 pm the board's listing gave. Read on tools/places/hours-checked.json, which the app's list is
// built from; a copy with a tourist board's page marked official is planted on every run and must fail.
{ const J = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'places', 'hours-checked.json'), 'utf8'));
  const BOARD = /(?:^|\.)(?:visit[a-z0-9-]*\.[a-z.]+|[a-z0-9-]*touris[mt][a-z0-9-]*\.[a-z.]+|[a-z0-9-]*turism[a-z0-9-]*\.[a-z.]+|bahamas\.com|nassauparadiseisland\.com|esmadrid\.com|prague\.eu|veneziaunica\.it|hamburg-travel\.com|lonelyplanet\.com|tripadvisor\.[a-z.]+|inyourpocket\.com|afar\.com|guidetoiceland\.is|timeout\.[a-z.]+)$/i;
  const RUNS = /\b(?:run by|runs (?:it|the)|which runs|operated by|operates (?:it|the)|managed by)\b/i;
  const host = u => { try { return new URL(String(u || '').trim().split(/[\s;]+/)[0]).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
  const said = list => list.filter(c => c.source_kind === 'official' && BOARD.test(host(c.source_url)) && !RUNS.test(c.notes || '')).map(c => `${c.place}: ${c.name} (${host(c.source_url)})`);
  const bad = said(J); ok(!bad.length, `every entry said as from its official website was read on the place's own page or its runner's, not a tourist board's (${bad.length}: ${bad.join('; ') || 'none'})`);
  ok(J.some(c => c.source_kind === 'official' && BOARD.test(host(c.source_url)) && RUNS.test(c.notes || '')), 'a tourist board that runs the place is its own (the Old Town Hall Tower)');
  const plant = J.map(c => /^St\. Catherine's Church, Hamburg$/.test(c.name) ? Object.assign({}, c, { source_kind: 'official' }) : c);
  ok(said(plant).length === bad.length + 1, 'PLANTED: a tourist board\'s page marked as the official website is caught (St. Catherine\'s Church, Hamburg)');
  // ...and the app's list says each entry's source as checked (a list not built again would say the old one)
  const B = new Map(L.map(c => [c.city + '|' + c.name, c])), off = J.filter(c => c.name && c.opening_hours && (B.get(c.place + '|' + c.name) || {}).by !== c.source_kind).map(c => c.name);
  ok(!off.length, `the app's list says each entry's source as checked (${off.length} not: ${off.slice(0, 5).join('; ') || 'none'})`);
  const z = E.readCheckedHours(at('Ardastra Gardens, Zoo and Conservation Centre', 25.0759, -77.3617, 'Nassau'), '2027-01-14', { holiday: false, offset: 0 });
  ok(sp(z) === '9:30 am-4:00 pm' && z.last === 15 * 60 && /official website, checked Dec 2026/.test(z.src), `Nassau's zoo on its own site's hours: 9:30 am-4:00 pm, last entry 3:00 pm (got ${sp(z)}, ${z.src})`);
  const fc = E.readCheckedHours(at('Fort Fincastle', null, null, 'Nassau'), '2027-01-14', { holiday: false, offset: 0 });
  ok(/not the official site/.test(fc.src), `a tourist board's hours are said as a checked source, not the official site (got ${fc.src})`); }
// Answers from the official sites, on the trips' own dates.
const chk = (name, city, iso, want, ctx) => { const c = at(name, null, null, city); const r = c ? E.readCheckedHours(c, iso, Object.assign({ holiday: false }, ctx)) : null; const got = sp(r); ok(got === want, `${name} on ${iso}: ${want} (got ${got}${r && r.src ? ', ' + r.src : ''})`); return r; };
{ const r = chk('Acropolis', 'Athens', '2027-07-07', '8:00 am-8:00 pm'); ok(r && r.last === 19 * 60 + 40 && /official website, checked Nov 2026/.test(r.src), 'the Acropolis\'s last entry is 20 minutes before closing, from its official site'); }
chk('Acropolis', 'Athens', '2027-05-02', 'closed'); // Orthodox Easter Sunday 2027
chk('Acropolis', 'Athens', '2027-01-12', '8:00 am-5:00 pm');
chk('Temple Mount', 'Jerusalem', '2027-07-10', 'closed'); // Saturday
chk('Temple Mount', 'Jerusalem', '2027-07-11', '7:30 am-11:00 am,1:30 pm-2:30 pm');
chk('Jewish Museum', 'Prague', '2027-07-10', 'closed'); // Saturday
// The Franciscan friary's museum, by its official site: summer time 9-6, winter time 9-2, Sundays not confirmed (Dec 26 2026)
chk('Franciscan Monastery and Old Pharmacy Museum', 'Dubrovnik', '2027-07-07', '9:00 am-6:00 pm');
chk('Franciscan Monastery and Old Pharmacy Museum', 'Dubrovnik', '2027-10-30', '9:00 am-6:00 pm'); // the Saturday before the clocks change
chk('Franciscan Monastery and Old Pharmacy Museum', 'Dubrovnik', '2027-11-02', '9:00 am-2:00 pm');
chk('Franciscan Monastery and Old Pharmacy Museum', 'Dubrovnik', '2027-03-26', '9:00 am-2:00 pm');
chk('Franciscan Monastery and Old Pharmacy Museum', 'Dubrovnik', '2027-03-29', '9:00 am-6:00 pm'); // the Monday after
chk('Franciscan Monastery and Old Pharmacy Museum', 'Dubrovnik', '2027-07-11', 'unknown'); // a Sunday
chk('Franciscan Monastery and Old Pharmacy Museum', 'Dubrovnik', '2026-12-25', 'closed');
// A last entry that is the earlier of a set hour and a time before closing (R-14, Jan 1 2027): the zoo's own page has
// its cash desks close at 4 pm every day and last admission an hour before closing. On a summer day the desks decide,
// on a winter day (closing 4:30 pm) the hour before closing, on a short day (closing 1 pm) the hour before closing too;
// past the last date its page gives, the hours are not confirmed.
{ const last = (iso, want, hrs) => { const r = chk('Tierpark Hagenbeck', 'Hamburg', iso, hrs); ok(r && r.last === want, `Tierpark Hagenbeck on ${iso}: last entry ${C(want)} (got ${r && r.last != null ? C(r.last) : 'none'})`); return r; };
  last('2027-05-11', 16 * 60, '9:00 am-6:00 pm'); last('2027-01-12', 15 * 60 + 30, '9:00 am-4:30 pm'); last('2026-12-24', 12 * 60, '9:00 am-1:00 pm');
  chk('Tierpark Hagenbeck', 'Hamburg', '2027-10-25', 'unknown');
  // Either part in words the reader doesn't read, and no last entry is read at all (never half of one).
  const c = at('Tierpark Hagenbeck', null, null, 'Hamburg'), alt = t => E.readCheckedHours(Object.assign({}, c, { last: t }), '2027-05-11', { holiday: false }).last;
  ok(alt('16:00 or at dusk, whichever is earlier') == null && alt('about 4 pm or 1 hour before closing, whichever is earlier') == null && alt('17:30 or 1 hour before closing, whichever is earlier') === 17 * 60,
    'a last entry read as the earlier of two only when both are read; 17:30 or an hour before 6 pm is 5 pm');
  // PLANTED: the reader as it was, which read such words as their first time only, must fail the winter day.
  const os = require('os'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hours-plant-')), SRC = path.join(__dirname, '..', '..', 'src');
  fs.cpSync(path.join(SRC, 'engine'), path.join(dir, 'engine'), { recursive: true }); fs.cpSync(path.join(SRC, 'engine-data'), path.join(dir, 'engine-data'), { recursive: true });
  const f = path.join(dir, 'engine', '22-ohours.js'), s = fs.readFileSync(f, 'utf8'), from = 'const two = /^(.+?)\\s+or\\s+(.+?),?\\s+whichever is earlier\\b/i.exec(t);';
  ok(s.includes(from), 'the planted copy finds the line it takes out');
  fs.writeFileSync(f, s.replace(from, 'const two = null; { const m = /^(\\d{1,2}:\\d{2})\\s+or\\b/.exec(t); if (m) return lastFrom(m[1], spans); }'));
  const was = process.env.ENGINE_SRC, key = require.resolve('./engine.cjs'), keep = require.cache[key]; process.env.ENGINE_SRC = dir; delete require.cache[key];
  let P; try { P = require('./engine.cjs'); } finally { if (was == null) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; require.cache[key] = keep; fs.rmSync(dir, { recursive: true, force: true }); }
  const pc = P.checkedHoursFor({ name: 'Tierpark Hagenbeck' }, 'Hamburg'), pr = pc && P.readCheckedHours(pc, '2027-01-12', { holiday: false });
  ok(pr && pr.known && pr.last === 16 * 60 && pr.last !== 15 * 60 + 30, `PLANTED: the reader that reads only the first time gives the winter day's last entry as 4:00 pm, which the check above would catch (got ${pr && pr.last != null ? C(pr.last) : 'none'})`); }
// E226 (Jan 1 2027): a last entry written in words the reader doesn't read is dropped, and the visit is then kept only to
// its closing. Written again in a form the reader reads only where the entry's own times are the same on every date
// (Pompeii's "17:30 summer; 15:30 winter" is 90 min before closing in both seasons); each read on dates of each of its
// seasons as its old words give.
{ const LE = [['Naples', 'Pompeii', '2027-07-12', '5:30 pm'], ['Naples', 'Pompeii', '2027-01-12', '3:30 pm'],
    ['Naples', 'Herculaneum', '2027-07-12', '6:00 pm'], ['Naples', 'Herculaneum', '2027-01-12', '3:30 pm'],
    ['Kusadasi', 'Ephesus Museum', '2027-07-12', '7:30 pm'], ['Kusadasi', 'Ephesus Museum', '2027-01-12', '5:00 pm'],
    ['Prague', 'St Vitus Cathedral', '2027-07-12', '4:40 pm'], ['Prague', 'St Vitus Cathedral', '2027-01-12', '3:40 pm'], ['Prague', 'St Vitus Cathedral', '2027-07-11', '4:40 pm'],
    ['Istanbul', 'Topkapı Palace', '2027-07-12', '5:00 pm'], ['Istanbul', 'Dolmabahçe Palace', '2027-07-11', '5:00 pm'],
    ['Jerusalem', 'Tower of David Museum', '2027-07-11', '3:00 pm'], ['Jerusalem', 'Tower of David Museum', '2027-07-10', '1:00 pm'],
    ['Rome', 'Borghese Gallery', '2027-07-11', '5:45 pm'], ['Paris', 'Panthéon', '2027-07-12', '5:45 pm'], ['Paris', 'Panthéon', '2027-01-12', '5:15 pm'],
    ['Kyoto', 'Nijo Castle', '2027-07-12', '4:00 pm'], ['Edinburgh', 'Royal Yacht Britannia', '2027-07-12', '4:00 pm'],
    ['Edinburgh', 'Royal Yacht Britannia', '2027-01-12', '3:00 pm'], ['Edinburgh', 'Royal Yacht Britannia', '2026-12-24', '2:30 pm']];
  for (const [city, name, iso, want] of LE) { const c = at(name, null, null, city), r = c && E.readCheckedHours(c, iso, { holiday: false });
    ok(r && r.known && r.last != null && C(r.last) === want, `${name} on ${iso}: last entry ${want}, as its own times give (got ${r && r.known && r.last != null ? C(r.last) : 'none'})`); }
  // Every checked place's last entry that gives a time is read on the dates tried when the place is open, or is one of
  // these, still to be written again from its own page (the list may only get shorter): a new entry whose last entry
  // gives a time the reader drops fails, and so does a listed one now read (take it off the list).
  const STILL = new Set([]); // Jan 2 2027: the last 29 written again (below); a new entry the reader drops fails
  const gives = t => /\d{1,2}[:.]\d{2}|\d+\s*(min|h|hour)/i.test(t);
  const dates = Array.from({ length: 12 }, (_, m) => `2027-${String(m + 1).padStart(2, '0')}-12`).concat(['2027-07-05', '2027-07-06', '2027-07-07', '2027-07-08', '2027-07-09', '2027-07-10', '2027-07-11']);
  const unread = list => list.filter(c => c.last && gives(c.last)).filter(c => { const rs = dates.map(iso => E.readCheckedHours(c, iso, { holiday: false, offset: c.lng != null ? Math.round(c.lng / 15) * 60 : 0 })).filter(r => r.known && !r.closed && !r.allDay);
    return !rs.length || rs.every(r => r.last == null); }).map(c => c.city + ' | ' + c.name);
  const now = unread(L), extra = now.filter(k => !STILL.has(k)), gone = [...STILL].filter(k => !now.includes(k));
  ok(!extra.length, `every checked last entry that gives a time is read (E226; not read and not on the list: ${extra.join('; ') || 'none'})`);
  ok(!gone.length, `the list of last entries still to be written again holds only ones still not read (${STILL.size}; read now, to take off the list: ${gone.join('; ') || 'none'})`);
  const plant = L.map(c => c.name === 'Pompeii' ? Object.assign({}, c, { last: '17:30 summer; 15:30 winter' }) : c);
  ok(unread(plant).includes('Naples | Pompeii'), 'PLANTED: Pompeii\'s last entry in its old words, which the reader does not read, is caught'); }
// A last entry that changes by date or weekday (R-14, E226, Jan 2 2027): each part's date rule is read by the hours'
// own reader and the last part that takes in the date decides it. The 29 last entries the reader dropped were written
// again from their own recorded words: a definite time for the visit in a form the reader reads, by date or weekday
// where it changes; one recorded as unknown, approximate, unconfirmed, a range, or only for a part the sight's name
// doesn't take in, as unknown (the old words kept in the notes). Each read here on dates of each of its parts.
{ const LD = [['Edinburgh', 'Palace of Holyroodhouse', '2027-07-12', '4:30 pm'], ['Edinburgh', 'Palace of Holyroodhouse', '2027-01-14', '3:15 pm'],
    ['Edinburgh', 'Palace of Holyroodhouse', '2027-03-29', '3:15 pm'], ['Edinburgh', 'Palace of Holyroodhouse', '2027-04-01', '4:30 pm'], ['Edinburgh', 'Palace of Holyroodhouse', '2027-11-01', '3:15 pm'],
    ['Salisbury', 'Salisbury Cathedral & Magna Carta', '2027-07-12', '3:45 pm'], ['Salisbury', 'Salisbury Cathedral & Magna Carta', '2027-07-11', '3:00 pm'],
    ['Rome', 'Vatican Museums and Sistine Chapel', '2027-07-12', '6:00 pm'], ['Rome', 'Vatican Museums and Sistine Chapel', '2027-01-31', '12:30 pm'], ['Rome', 'Vatican Museums and Sistine Chapel', '2026-12-24', '1:00 pm'],
    ['Kusadasi', 'Ancient Ephesus', '2027-07-12', '6:15 pm'], ['Kusadasi', 'Ancient Ephesus', '2027-01-12', '5:30 pm'], ['Kusadasi', 'Ancient Ephesus', '2027-04-01', '6:15 pm'],
    ['Kusadasi', 'Ephesus Terrace Houses', '2027-01-12', '4:30 pm'], ['Kusadasi', 'Ephesus Terrace Houses', '2027-07-12', 'none'],
    ['Kusadasi', 'House of the Virgin Mary', '2027-07-12', '5:30 pm'], ['Kusadasi', 'House of the Virgin Mary', '2027-01-12', 'none'],
    ['Kusadasi', 'Basilica of Saint John', '2027-07-12', '6:30 pm'], ['Istanbul', 'Istanbul Archaeology Museums', '2027-01-12', '5:30 pm'], ['Istanbul', 'Istanbul Archaeology Museums', '2027-07-12', 'none'],
    ['Istanbul', 'Galata Tower', '2027-07-12', '10:00 pm'], ['Istanbul', 'Galata Tower', '2027-11-01', '7:00 pm'],
    ['Hamburg', 'St. Michaelis – church, tower, crypt', '2027-07-11', '5:30 pm'], ['Dubai', 'Jumeirah Mosque', '2027-07-12', '2:00 pm'], ['Paris', 'Eiffel Tower', '2027-07-12', 'none']];
  const lastOn = (E0, city, name, iso) => { const c = E0.checkedHoursFor({ name }, city), r = c && E0.readCheckedHours(c, iso, { holiday: false }); return !r || !r.known || r.closed ? 'not open' : r.last == null ? 'none' : C(r.last); };
  for (const [city, name, iso, want] of LD) { const got = lastOn(E, city, name, iso); ok(got === want, `${name} on ${iso}: last entry ${want}, as its own recorded words give (got ${got})`); }
  { const c = at('Temple of Poseidon at Sounion', null, null, 'Athens'), r = c && E.readCheckedHours(c, '2027-07-12', { holiday: false, offset: 180 });
    ok(r && r.known && r.last === r.spans[r.spans.length - 1][1] - 20, `Temple of Poseidon at Sounion: last entry 20 min before its closing at sunset (got ${r && r.last != null ? C(r.last) : 'none'})`); }
  // The form itself, on one record: the last part that takes in the date wins; a part that says unknown leaves its dates
  // without one; a date rule the reader doesn't read, every date; a semicolon inside brackets splits nothing; a part's
  // own time may not be a dated form again.
  const c = at('Palace of Holyroodhouse', null, null, 'Edinburgh'), alt = (t, iso) => { const r = E.readCheckedHours(Object.assign({}, c, { last: t }), iso, { holiday: false }); return r.last == null ? 'none' : C(r.last); };
  ok(alt('Mo-Su: 16:00; Jul-Sep: 15:00', '2027-07-12') === '3:00 pm' && alt('Jul-Sep: 15:00; Mo-Su: 16:00', '2027-07-12') === '4:00 pm', 'the last dated part that takes in the date decides it, as with the hours');
  ok(alt('Mar 30-Oct 31: unknown; Nov 01-Mar 29: 15:15', '2027-07-12') === 'none' && alt('Mar 30-Oct 31: unknown; Nov 01-Mar 29: 15:15', '2027-01-14') === '3:15 pm', 'a dated part that says unknown leaves only its own dates without a last entry');
  ok(alt('Summertime: 16:30; Nov 01-Mar 29: 15:15', '2027-01-14') === 'none' && alt('Sommer: 16:30; Winter: 15:15', '2027-07-12') === 'none', 'a date rule the reader does not read leaves every date without a last entry (never half of one)');
  ok(alt('90 min before closing (16:30 summer; 15:15 winter)', '2027-07-12') === '4:30 pm', 'a semicolon inside brackets is part of a note, not a new part');
  ok(alt('Mo-Su: Jul-Sep: 15:00', '2027-07-12') === 'none', 'a dated part whose time is itself dated is not read');
  // PLANTED: the reader without dated parts (as it was), and the reader that lets the first part decide.
  const planted = (from, to) => { const os = require('os'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hours-plant-')), SRC = path.join(__dirname, '..', '..', 'src');
    fs.cpSync(path.join(SRC, 'engine'), path.join(dir, 'engine'), { recursive: true }); fs.cpSync(path.join(SRC, 'engine-data'), path.join(dir, 'engine-data'), { recursive: true });
    const f = path.join(dir, 'engine', '22-ohours.js'), s0 = fs.readFileSync(f, 'utf8'); ok(s0.includes(from), 'the planted copy finds the line it changes'); fs.writeFileSync(f, s0.replace(from, to));
    const was = process.env.ENGINE_SRC, key = require.resolve('./engine.cjs'), keep = require.cache[key]; process.env.ENGINE_SRC = dir; delete require.cache[key];
    try { return require('./engine.cjs'); } finally { if (was == null) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; require.cache[key] = keep; fs.rmSync(dir, { recursive: true, force: true }); } };
  const P1 = planted('if (parts.length && dated.every(Boolean)) {', 'if (false) {'), miss = LD.filter(([city, name, iso, want]) => lastOn(P1, city, name, iso) !== want);
  ok(miss.length >= 10 && miss.some(x => x[1] === 'Palace of Holyroodhouse'), `PLANTED: the reader without dated parts misses ${miss.length} of the ${LD.length} last entries above, which those checks catch`);
  const P2 = planted('if (!r.closed) v = m[2].trim();', 'if (!r.closed && v == null) v = m[2].trim();'), p2 = lastOn(P2, 'Rome', 'Vatican Museums and Sistine Chapel', '2026-12-24');
  const c2 = P2.checkedHoursFor({ name: 'Palace of Holyroodhouse' }, 'Edinburgh'), r2 = P2.readCheckedHours(Object.assign({}, c2, { last: 'Mo-Su: 16:00; Jul-Sep: 15:00' }), '2027-07-12', { holiday: false });
  ok(p2 === 'none' && r2.last === 16 * 60, `PLANTED: the reader that lets the first part decide reads Christmas Eve at the Vatican Museums by its Monday-to-Saturday part (6 pm, after that day's 3 pm closing), so gives no last entry (got ${p2}), and a July day as 4:00 pm where the later part says 3:00 pm (got ${r2.last != null ? C(r2.last) : 'none'}): the checks above catch both`); }
{ const c = L.find(c => c.checked); const r = E.readCheckedHours(c, '2028-02-01', { holiday: false }); ok(!r.known && r.stale && /more than a year/.test(r.why), 'checked hours older than a year are not confirmed, and say why'); }
{ const newest = L.map(c => c.checked).sort().pop(), age = (Date.now() - Date.parse(newest)) / 864e5; ok(age < 330, `the checked hours are rechecked within 11 months (newest check ${newest}, ${Math.round(age)} days ago)`); }

// ---- Public holidays ----
const yNow = new Date().getUTCFullYear();
ok(E.HOLIDAYS_YEARS && E.HOLIDAYS_YEARS[1] >= new Date(Date.now() + 456 * 864e5).getUTCFullYear(), `holiday data covers the next 15 months (data ${E.HOLIDAYS_YEARS}, now ${yNow}): re-run tools/places/holidays.cjs`);
ok(Object.keys(E.HOLIDAYS || {}).length > 190, 'every country has its holidays');
ok(E.holidayOn({ cc: 'GR' }, '2030-01-01') === undefined, 'a date outside the data is unknown, never "no holiday"');
// Every date on the official calendars checked by hand (tools/beta2/holidays-official.json, Nov 22 2026). Known gaps:
// Israel's memorial and fast days are not rest days (sights open), so they are not holidays here.
{ const O = JSON.parse(fs.readFileSync(path.join(__dirname, 'holidays-official.json'))), SKIP = /Yom HaShoah|Yom HaZikaron|Tisha B'Av/; let n = 0; const miss = [];
  for (const [k, l] of Object.entries(O)) { if (!Array.isArray(l)) continue; const [cc, rc] = k.split('-');
    for (const h of l) { if (!/^\d{4}-\d\d-\d\d$/.test(h.date) || SKIP.test(h.name)) continue; n++; const r = E.holidayOn({ cc, region: rc || null }, h.date); if (!(r && (r.name || r.eveOf))) miss.push(k + ' ' + h.date + ' ' + h.name); } }
  ok(n > 200 && !miss.length, `every official holiday is in the data (${n} dates, missing: ${miss.join('; ') || 'none'})`); }
ok((E.holidayOn(E.countryOf(['Nassau, Bahamas']), '2027-01-11') || {}).name, 'Jan 11 2027 is a Bahamas holiday (Majority Rule Day, observed)');
ok((E.holidayOn(E.countryOf(['Ponta Delgada, Azores']), '2027-05-17') || {}).name, 'the Azores keep their own day');
ok(!(E.holidayOn(E.countryOf(['Barcelona, Spain', 'Catalonia']), '2027-03-25') || {}).name, 'Maundy Thursday is not a holiday in Catalonia');
ok((E.holidayOn({ cc: 'TR' }, '2027-10-28') || {}).from === 13 * 60, 'Turkey\'s half days start at 1 pm');
ok((E.countryOf(['Edinburgh, Scotland']) || {}).region === 'SCT' && !(E.holidayOn(E.countryOf(['Edinburgh, Scotland']), '2027-03-29') || {}).name, 'Scotland has no Easter Monday holiday');

// ---- Calendar rules ----
{ const r = E.applyDayRules({ name: 'Old New Synagogue', category: 'synagogue' }, { known: false }, '2027-07-10', {}); ok(r.closed && /Sabbath/.test(r.why), 'a synagogue with no hours of its own is closed on Saturday, and says why'); }
{ const p = E.prayerTimes(41.0054, 28.9768, '2027-07-09', 180); ok(p && Math.abs(p.dhuhr - (13 * 60 + 13)) < 10, `Istanbul midday prayer from the sun (${p && C(p.dhuhr)})`);
  const r = E.applyDayRules({ name: 'Blue Mosque', category: 'mosque', lat: 41.0054, lng: 28.9768 }, { known: true, spans: [[8 * 60 + 30, 19 * 60]] }, '2027-07-09', { offset: 180 });
  ok(r.spans.length >= 3 && !r.spans.some(([a, b]) => a < p.dhuhr && b > p.dhuhr), 'a mosque is closed to visitors through Friday prayers'); }
ok(!E.isMosque({ name: 'Mosque of Cristo de la Luz', content: 'built as a small mosque, but 200 years later was converted to a church' }) && !E.isMosque({ name: 'Mezquita', content: 'the mosque became a cathedral' }) && E.isMosque({ name: 'Sultan Ahmed Mosque' }),
  'a mosque now a church or museum is not planned around prayer times (Toledo, Nov 23)');
{ const r = E.applyDayRules({ name: 'St. Mary\'s Church', category: 'church' }, { known: false }, '2027-07-11', {}); ok(r.sundayAfternoon && /Sunday services/.test(r.notes.join(' ')), 'a church with no Sunday hours is planned for the afternoon, and says so'); }
{ const r = E.applyDayRules({ name: 'Museum', category: 'museum' }, { known: true, spans: [[600, 1080]] }, '2027-12-25', { holiday: { name: 'Christmas Day' } }); ok(r.holidayUnsure && /not confirmed/.test(r.notes.join(' ')), 'on Christmas Day a museum\'s usual hours are not confirmed, and the plan says so'); }
{ const r = E.applyDayRules({ name: 'Museum', category: 'museum' }, { known: true, spans: [[600, 1080]], phSaid: true }, '2027-12-25', { holiday: { name: 'Christmas Day' } }); ok(!r.holidayUnsure, 'hours that say what happens on holidays decide the holiday'); }
{ const r = E.applyDayRules({ name: 'Museum', category: 'museum' }, { known: true, spans: [[600, 1080]] }, '2027-10-28', { holiday: { name: null, eveOf: 'Republic Day', from: 780 } }); ok(/eve of Republic Day: may close early from about 1:00 pm/.test((r.notes || []).join(' ')), 'a half day says when places may close early'); }

// ---- Every saved trip, planned: never at a closed sight, within its hours, by its last entry, and said ----
{ const dir = path.join(__dirname, 'snapshots'); let stops = 0, known = 0, closed = 0, outside = 0, late = 0, unsaid = 0; const bad = [];
  if (!fs.existsSync(dir)) console.log('NOT RUN here: no saved trips (node tools/beta2/snapshot.cjs)'); else
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) { const s = JSON.parse(fs.readFileSync(path.join(dir, f)));
    E.planTrip(s).forEach((p, i) => { if (!p || !p.items || p.safe) return; const d = s.days[i];
      for (const x of p.items.filter(x => x.t === 'stop')) { stops++; const sd = (d.sites || {})[x.id] || {}, h = x.hours || {};
        if (sd.closed && !d.order) { closed++; bad.push(`${f} day ${i}: ${x.name} planned on a day it is closed`); continue; }
        const spans = sd.oh && sd.oh.spans && sd.oh.spans.length ? sd.oh.spans : null; if (!spans) { if (h.need && !h.unknown && !h.allDay && !sd.allDay) { unsaid++; bad.push(`${f} day ${i}: ${x.name} needs hours, has none, and isn't marked`); } continue; }
        known++; if (d.order) continue;
        if (!spans.some(([a, b]) => x.at >= a && x.at + x.min <= b + 1)) { outside++; bad.push(`${f} day ${i}: ${x.name} at ${C(x.at)} for ${x.min} min, open ${spans.map(([a, b]) => C(a) + '-' + C(b)).join(',')}`); }
        if (sd.oh.last != null && x.at > sd.oh.last) { late++; bad.push(`${f} day ${i}: ${x.name} arrives ${C(x.at)}, last entry ${C(sd.oh.last)}`); } } }); }
  bad.slice(0, 8).forEach(b => console.log('  ' + b));
  ok(stops > 100 && known > 20 && !closed && !outside && !late && !unsaid, `saved trips: ${stops} stops, ${known} with hours; ${closed} closed, ${outside} outside hours, ${late} after last entry, ${unsaid} unknown and unsaid`); }

// "Closed on Tuesday, so it's planned on Monday" is said only when Monday really has it (Nov 22, Vienna).
{ const dir = path.join(__dirname, 'snapshots'), PD = path.join(__dirname, '..', 'places', 'data'), places = {}; let n = 0; const wrong = [];
  if (fs.existsSync(PD)) for (const g of fs.readdirSync(PD).filter(g => g.endsWith('.json'))) { const q = JSON.parse(fs.readFileSync(path.join(PD, g))); places[q.key] = q; }
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) { const s = E.applyPlaces(JSON.parse(fs.readFileSync(path.join(dir, f))), places), ps = E.planTrip(s);
    ps.forEach((p, i) => (p && p.explain || []).forEach(t => { const m = /^(.+?) is (?:closed on \w+|(?:open only|seen in daylight,) .+? not long enough inside that day's time \([^)]*\)|inside .+), so it's planned (?:with it )?on (\w+)\.$/.exec(t); if (!m) return; n++;
      const k = ps.findIndex((q, j) => j !== i && q && q.items && s.days[j].city === s.days[i].city && new Date(s.days[j].date + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' }) === m[2]);
      const q = ps[k]; if (!q || !q.items.some(x => x.t === 'stop' && (x.name === m[1] || (x.includes || []).includes(m[1])))) wrong.push(`${f} day ${i}: "${t}"`); })); }
  ok(!wrong.length, `a move to another day is said only when that day has it (${n} said, wrong: ${wrong.slice(0, 3).join('; ') || 'none'})`); }

// Class rule "no meal while the place is shut" on the screen (Nov 23): a lunch card shows the place's hours when known, and
// the screen rules hold the lunch's start to them (waiting outside before it opens is fine).
{ const R = require('./screen-rules.cjs');
  const card = (arr, lv, extra) => ['ARRIVE', arr, 'LEAVE', lv, 'L', 'Lunch: Komokieras'].concat(extra || [], ['Open 1:15 pm–3:30 pm, 8:30 pm–11:00 pm', '1 h']).join('\n'); // the card's lines as the app shows them
  const shut = t => R.rules(t, { type: '', date: '' }).some(f => f.rule === 'never planned while closed');
  ok(shut(card('11:45 am', '12:45 pm')), 'screen: lunch at 11:45 at a place whose card says it opens 1:15 pm is caught');
  ok(!shut(card('1:15 pm', '2:15 pm')), 'screen: lunch at opening time passes');
  ok(!shut(card('1:05 pm', '2:15 pm', ['10 min to spare before lunch at 1:15 pm'])), 'screen: arriving early and waiting for opening passes');
  // Outside test 8d (Bruges, Nov 24): 3 min early with no line saying so reads as lunch before opening.
  ok(shut(card('1:12 pm', '2:15 pm')) && !shut(card('1:12 pm', '2:15 pm', ['3 min to spare before lunch at 1:15 pm'])), 'screen: a few minutes early must say so, or it reads as lunch before opening'); }

console.log(`\n${oks} checks passed, ${fails} failed`); process.exit(fails ? 1 : 0);
