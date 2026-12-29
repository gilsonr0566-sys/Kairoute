'use strict';
// A saved test trip as the app itself keeps it on a device (wayside.trip2 and wayside.cities): the one way every screen
// check gives the app a saved test trip (E181, R-26; Dec 29 2026).
//
// The saved test trips (tools/beta2/corpus/*.json) keep what the planner is given: the app's bucket (__kairouteBucket),
// not what the app saves. Every screen check before passed the bucket's guides to the app as if the app had saved them,
// and the app read them as its own: a guide with no city name, so it filed every saved guide under one empty name and
// planned every port day of the 5 multi-city trips (Heraklion, Kusadasi, Santorini, Mykonos, Chania, Messina, Naples,
// Rome, Madrid) on the Athens guide; far places with no travel notes, so the Capri day was planned by road; no hotel or
// pier lists, so each day started from a hotel the app made up and a port's shuttle note was lost; no booked meals and no
// list of the traveler's own. Nothing compared what the app planned from with the saved trip.
//
// The app's own guides (src/cities1-4.js, and the example trip's Barcelona in src/data.js) are left to the app, as on a
// traveler's device: it fills them in itself. A guide the app wrote from the sources is given back in the app's own form,
// with every fact the saved trip keeps that the app reads as it is. What the saved trip does not keep (the stories, the
// summaries, each date's opening hours, the weather) the app does not get, and says nothing of: the screen checks plan
// those guides without them. tools/client/saved-trip-check.cjs reads what the app then plans from, against the saved
// trip, and names each fact the app works out differently.
//
// savedTrip(name or saved trip, { id, name, day }) -> { trip, cities, left } (objects; the caller writes them as JSON):
//   id: the trip's id (default 'saved-' + name); name: its name; day(x, d): changes a check makes to each day (x is the
//   app's day, d the saved one); written: every guide given as one the app wrote, the app's own places too (for a check
//   that changes the saved guides before the app gets them: planted names, planted places). left: what the app is not
//   given (for a check's own report).
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus');

// The app's own guides, by every name the app files each under (main.js ensureBuiltins; Barcelona is the example trip's,
// which always replaces a saved Barcelona guide). Read from the app's own files, so a new built-in guide needs nothing here.
let BUILT = null;
function builtins(root) {
  if (BUILT && BUILT.root === (root || ROOT)) return BUILT;
  const src = root || ROOT, code = ['data', 'cities1', 'cities2', 'cities3', 'cities4'].map(f => fs.readFileSync(path.join(src, 'src', f + '.js'), 'utf8')).join('\n;\n');
  const got = vm.runInNewContext(code + '\n;({ sample: SAMPLE_CITY, list: BUILTIN_CITIES.map(([c, keys]) => ({ c, keys })) })', {});
  // (by its own name too: a saved trip files a place by the name of its guide, "Rome (from Civitavecchia)")
  const byKey = new Map([['barcelona', got.sample]]);
  for (const { c, keys } of got.list) for (const k of [...keys, keyOf(c.city)]) if (!byKey.has(k)) byKey.set(k, c);
  BUILT = { root: src, byKey };
  return BUILT;
}
const keyOf = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); // as main.js keyOf
const hm = v => typeof v === 'number' && Number.isFinite(v) ? String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(Math.round(v) % 60).padStart(2, '0') : null;
const fin = v => typeof v === 'number' && Number.isFinite(v);
// Which of a guide's start lists a day starts from (main.js MODES[...].list; a port or boarding day: the cruise piers).
const LIST = { flight: 'airport', train: 'station', ship: 'cruise', ferry: 'cruise', car: 'hotel', bus: 'hotel' };
const listOf = d => /^(port|embark)$/.test(d.type) ? 'cruise' : LIST[d.mode] || 'hotel';
const samePt = (a, b) => !!a && !!b && a.name === b.name && Math.abs(a.lat - b.lat) < 1e-6 && Math.abs(a.lng - b.lng) < 1e-6;

// A sight of a guide the app wrote, in the app's own form: the inverse of the app's siteFacts (zz-engine-bucket.js) for
// every fact the bucket keeps as the app read it.
function appSight(s, far) {
  const x = { id: s.id, name: s.name, lat: s.lat, lng: s.lng, minutes: s.minutes, category: s.category || '', kind: s.kind || '' };
  for (const k of ['mustSee', 'quick', 'indoor', 'unesco', 'srcOnly', 'posDoubt']) if (s[k]) x[k] = true;
  if (far) x.far = true;
  if (typeof s.travelNote === 'string' && s.travelNote) x.travel = s.travelNote; // the planner's travelNote is the guide's travel
  if (typeof s.access === 'string' && s.access) x.access = s.access; // (the bucket joins access, tickets and how to see it)
  if (s.show) x.show = s.show;
  if (s.offerOnly) x.classic = true; // a classic day trip the sources added: offered, never planned by the app itself (R-37)
  if (s.acrossWater) x.acrossWater = s.acrossWater;
  if (s.roadGap > 0) x.roadGap = s.roadGap;
  if (s.town != null) { x.town = String(s.town); x.townName = s.townName || ''; }
  if (Array.isArray(s.onWalk) && s.onWalk.length) x.onWalk = s.onWalk.slice();
  // "recommended" is the app's word for a World Heritage site or one Wikivoyage names (siteFacts): one that is not World
  // Heritage was named by Wikivoyage. Its other sources are not kept.
  if (s.recommended && !s.unesco) x.src = ['Wikivoyage'];
  // The fame the planner weighs (main.js fameW: 1, plus 0.8 for World Heritage, plus the sources' count of Wikipedias
  // over 80, at most 1.2) back to that count, where the weight can be undone exactly (no ratings or second source in it).
  const r = (s.fame || 0) - 1 - (s.unesco ? 0.8 : 0);
  if (r > 0) x.fame = Math.round(Math.min(r, 1.2) * 80 * 1e6) / 1e6;
  if (Array.isArray(s.tags) && s.tags.includes('free')) x.free = true;
  return x;
}

// A guide the app wrote, in the app's own form, with the hotel and the piers, stations and airports its days start from.
function appCity(c, days) {
  const first = days.find(d => d.country) || {};
  const starts = { hotel: [], cruise: [], airport: [], station: [], point: [] };
  const city = { city: c.name, country: first.country || '', srcGuide: !!c.srcGuide, starts,
    sites: (c.sites || []).map(s => appSight(s, false)), farther: (c.farther || []).map(s => appSight(s, true)),
    restaurants: (c.restaurants || []).map(r => { const x = { name: r.name, lat: r.lat, lng: r.lng, kind: r.kind || '', cuisine: r.cuisine || '' };
      for (const k of ['recommended', 'bothGuides', 'top', 'crowdTop']) if (r[k]) x[k] = true;
      if (r.drop) x.crowdDrop = true; return x; }) };
  // The day's hotel: the app's own stand-in when the guide named none ("Hotel near" its first place: main.js lodgingFor)
  // stays the app's; any other is the guide's hotel area.
  const stand = (city.sites[0] && { name: 'Hotel near ' + city.sites[0].name, lat: city.sites[0].lat, lng: city.sites[0].lng }) || null;
  for (const d of days) {
    const L = d.lodging; if (L && fin(L.lat) && fin(L.lng) && !samePt(L, stand) && !starts.hotel.some(h => samePt(h, L))) starts.hotel.push({ name: L.name, lat: L.lat, lng: L.lng });
    const P = d.point, k = listOf(d); if (!P || !fin(P.lat) || !fin(P.lng) || k === 'hotel') continue;
    if (!starts[k].some(p => samePt(p, P))) starts[k].push(Object.assign({ name: P.name, lat: P.lat, lng: P.lng }, P.startNote ? { note: P.startNote } : {}, P.unknown ? { unknown: true } : {}));
  }
  return city;
}

function savedTrip(src, opts) {
  opts = opts || {};
  const c = typeof src === 'string' ? JSON.parse(fs.readFileSync(path.join(opts.corpus || CORPUS, src + '.json'), 'utf8')) : src;
  const label = typeof src === 'string' ? src : (c.name || 'trip');
  const B = builtins(opts.root), cities = {}, lodging = {}, left = new Set();
  const own = k => B.byKey.get(k) || B.byKey.get(keyOf(((c.cities || {})[k] || {}).name)) || null;
  for (const [k, g] of Object.entries(c.cities || {})) {
    if (own(k) && !opts.written) continue; // the app's own guide: the app fills it in
    cities[k] = appCity(g, (c.days || []).filter(d => d.city === k));
  }
  const listFor = (k, key) => { const g = cities[k] || own(k); return (g && g.starts && g.starts[key]) || []; };
  const days = (c.days || []).map((d, i) => {
    const x = { id: d.id, date: d.date || '', type: d.type, mode: d.mode, time: d.time || '', startTime: d.startTime || '09:00', hours: d.hours,
      tender: !!d.tender, returnToStart: d.returnToStart !== false, alongWay: d.alongWay !== false, event: '' };
    if (d.city) { x.cityKey = d.city; x.destination = d.typed || (c.cities[d.city] || {}).name || ''; } else x.destination = d.typed || (d.type === 'sea' ? 'At sea' : '');
    for (const k of ['portArrive', 'allAboard', 'boardAt']) { const v = hm(d[k]); if (v) x[k] = v; }
    for (const k of ['noBags', 'rain']) if (d[k]) x[k] = true;
    if (d.fillTime === false) x.fillTime = false;
    if (d.nightDep) x.nightDep = d.nightDep;
    if (Array.isArray(d.skipBonus) && d.skipBonus.length) x.skipBonus = d.skipBonus.slice();
    if (d.timeGuess || d.leaveGuess) x.estimated = true;
    // The day's list: the guide's to fill (the app's own seeding, untouched), the traveler's own, or as saved.
    const sel = Array.isArray(d.selected) ? d.selected.slice() : [], mine = Array.isArray(d.mine) ? d.mine.slice() : [];
    if (d.cleared) { x.selected = []; x.cleared = true; }
    else if (d.wantsOnly) { x.selected = []; x.seedSig = ''; if (sel.length || mine.length) left.add('a list the app filled with picks of the traveler (' + label + ' day ' + i + ')'); }
    else { x.selected = sel; if (mine.length) x.mine = mine; if (d.own) x.ownList = true; }
    // The meals booked, as the reservation form keeps them (main.js bookedMeals).
    if (Array.isArray(d.booked) && d.booked.length) { x.booked = {}; for (const m of d.booked) if (m && m.place) x.booked[m.label] = { name: m.place.name, lat: m.place.lat, lng: m.place.lng, time: hm(m.from) }; }
    if (d.mealPrefs) x.mealPrefs = JSON.parse(JSON.stringify(d.mealPrefs));
    if (d.mealAt) x.mealAt = Object.assign({}, d.mealAt);
    if (Array.isArray(d.order) && d.order.length) x.order = d.order.slice();
    if (d.locked) left.add('a day held by the heart (' + label + ' day ' + i + ')');
    if (d.only) left.add('a group day\'s own stops (' + label + ' day ' + i + ')');
    if (d.thru) left.add('a day passing through (' + label + ' day ' + i + ')');
    // The pier, station or airport: the one of the guide's list the saved day started from, or the one the traveler named.
    const P = d.point, key = listOf(d);
    if (d.city && P && fin(P.lat) && fin(P.lng) && key !== 'hotel') {
      const j = listFor(d.city, key).findIndex(p => p.name === P.name);
      if (j >= 0) { x.pointIdx = j; x.pointPicked = true; }
      else if (key === 'cruise') { x.pier = { name: P.name, lat: P.lat, lng: P.lng }; x.pointPicked = true; }
      else { x.gate = { name: P.name, lat: P.lat, lng: P.lng, kind: key }; x.pointPicked = true; }
    } else { x.pointIdx = 0; x.pointPicked = true; }
    // The hotel: the one of the guide's hotel areas the saved day started from (one per place, as the app keeps it).
    const L = d.lodging;
    if (d.city && L && fin(L.lat) && !(d.city in lodging)) { const j = listFor(d.city, 'hotel').findIndex(h => h.name === L.name); if (j >= 0) lodging[d.city] = { idx: j }; }
    if (typeof opts.day === 'function') opts.day(x, d, i);
    return x;
  });
  const trip = { id: opts.id || 'saved-' + label, name: opts.name || c.label || c.name || label, style: c.style || 'mix', active: 0, days, lodging, journal: {}, prefs: c.prefs || {}, legModes: c.legModes || {} };
  return { trip, cities, left: [...left] };
}

// Which saved trips there are.
const savedNames = dir => fs.readdirSync(dir || CORPUS).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')).sort();

module.exports = { savedTrip, savedNames, builtins, appSight, appCity, keyOf, CORPUS };
