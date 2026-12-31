#!/usr/bin/env node
// Rule R-07 screen check, a listed pier or airport the map lookup couldn't place (Dec 30, E197, E200). A guide keeps such
// a pier or airport marked unplaced; the app may give it the spot of a cruise terminal or airport its own written guides
// know, and then plans the day from there and times the way back to it. On the built Beta 2, phone size, no internet:
//   A. the app's own match, as the page has it (its known-terminal lookup and the step that places a guide's listed
//      piers and airports), for listed names near a place: a name takes a known terminal's spot only when every word of
//      it is in that terminal's name or its guide's place, one of them names a place, and no other known terminal of the
//      kind within reach has them all; placed, it keeps the terminal it names. Refused: another town's maritime station,
//      a bare maritime station, an old port or harbour where the terminal known is the new one or the cruise port, an
//      airport of a city with two known terminals, a closed airport, a bare "New port", one out of reach. Placed: each
//      with the one terminal expected.
//      The same step for a written guide's own pier, airport or station the map lookup doesn't find (E201): unplaced,
//      wherever the guide put it, also one moved to the city centre before; a hotel area moved there stays and is still
//      said as approximate; one the map finds goes where the map has it.
//   B. a copy of the sample trip whose places are kept as its own written guides (not the app's), with a ship day's only
//      listed pier unplaced (as a saved guide keeps one the map couldn't place): named for the place's known terminal,
//      the day is planned from that terminal's spot (it starts and ends there, with rides and a time to leave by), never
//      says it couldn't find the pier, and Edit this day shows that pier as the day's; named for the old harbour, or for
//      another town's maritime station, the day plans nothing and asks where the ship docks (with no other pier listed,
//      that question, saying first why the trip's own pier isn't used, is the one thing the Day plan shows).
//   C. that copy's arriving and leaving flight days with their only listed airport unplaced: named for the place's known
//      airport, the arriving day is planned from it; named for a closed one, or as a city's airport where two terminals
//      are known, the day plans nothing and asks which airport, saying why first.
//   D. six guides from the helper's shared store (AI off), built on the day with "Build the guide" and saved, read all the
//      way to the Day plan: an airport, a station and a pier the map lookup doesn't find stay unplaced in the saved guide
//      and those days ask (saying why, or, with stations to tap, what is at stake and what to do); a pier named for a
//      known terminal is planned from it; one the map finds is planned from where the map has it. Two more whose start
//      points the map lookup gives no answer for (it fails; it answers every name but the pier's): the pier stays
//      unplaced, the day asks and the guide isn't counted as checked; when the app opens again with the map answering,
//      the pier is placed where the map has it and the day planned from there (E205).
// Dec 30 (E197): a guide's unplaced pier was given a known terminal's spot only in the Day plan's own copy of the day's
// point, so the planner kept it unplaced: the day showed no plan and no reason. Dec 30 (E200): the app gave a listed name
// a known terminal's spot on one shared word of its name ("Stazione Marittima di Salerno" took the Naples terminal's spot
// 45 km away, "Mykonos old port" the new port's, "Madrid airport" Terminal 4's of the two known), on the live app's own
// placing step; with the planner reading the placed spot (E197), such a day would be planned from another port's pier.
// Dec 30 (E201): the same step kept a written guide's own pier, airport or station spot as sure when the map lookup didn't
// find it (within 150 km of the sights, or 15 km for a station), though nothing sure placed it, and a station moved to the
// city centre before lost its mark when checked again. Dec 30 (E202): saving a written guide kept each start point's name,
// spot and note only, so those marks were dropped and the day was planned from the guide's own spot anyway; (E203) such a
// day said "It's being looked up again", though nothing looks it up again; (E204) with no other to tap, the question
// alone was shown, and nothing said why the place the trip has for the day isn't used. Dec 30 (E205): when the map lookup
// gave no answer for a guide's start points, a fresh guide's own pier spot was planned from, and a name with no answer
// was taken as not found and never looked up again.
// Its own proofs: copies of the built app with one planted bug each must fail it (the planner reading the list as saved;
// a name placed on one shared word; a word that tells two terminals apart left out; one of two known terminals taken; a
// word that names no place taken alone; the guide's place not read; a placed pier read as one nothing says ships tie up
// at; placed without the terminal it names; an unplaced airport left unplaced; a pier or airport, and a station, the map
// can't confirm kept where the guide put it; the city centre's mark lost when a place moved there is checked again; a
// written guide saved without the mark of a start point the map lookup didn't find, or without the known terminal its
// pier is placed at; the words for a day whose start point nothing places as they were; the question saying nothing of
// why; a fresh guide's pier left where the guide put it when the map lookup gives no answer; a name it gave no answer for
// taken as not found; the start points counted as checked all the same).
// Usage: node tools/ui/known-gate-check.cjs [beta2-site/index.html]   NO_PROOF=1 skips the proofs. Exit 1 on any failure.
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
const FILE = path.resolve(process.argv[2] || 'beta2-site/index.html');
const { savedTrip } = require('../client/saved-trip.cjs');
const PHONE = { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' };
const fin = v => v != null && v !== '' && Number.isFinite(+v);
const km = (a, b) => { const R = 6371, t = x => x * Math.PI / 180, dl = t(b.lat - a.lat), dn = t(b.lng - a.lng), h = Math.sin(dl / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const median = xs => xs.slice().sort((a, b) => a - b)[xs.length >> 1];
// The places the names are read near (each town's centre, from the map).
const AT = { salerno: { lat: 40.6795, lng: 14.7569 }, mykonos: { lat: 37.4467, lng: 25.3289 }, heraklion: { lat: 35.3387, lng: 25.1442 }, toledo: { lat: 39.8628, lng: -4.0273 },
  athens: { lat: 37.9755, lng: 23.7348 }, rome: { lat: 41.8986, lng: 12.4769 }, naples: { lat: 40.8518, lng: 14.2681 }, naxos: { lat: 37.1036, lng: 25.3766 }, barcelona: { lat: 41.3851, lng: 2.1734 } };
// [kind, listed name, near, the known terminal it must take, or null]
const NAMES = [
  ['cruise', 'Stazione Marittima di Salerno', 'salerno', null], ['cruise', 'Stazione Marittima', 'salerno', null], ['cruise', 'Mykonos old port', 'mykonos', null],
  ['cruise', 'Heraklion old harbour', 'heraklion', null], ['airport', 'Madrid airport', 'toledo', null], ['airport', 'Athens Ellinikon airport', 'athens', null],
  ['cruise', 'New port', 'naxos', null], ['cruise', 'Heraklion port', 'barcelona', null],
  ['cruise', 'Civitavecchia Port', 'rome', 'Civitavecchia cruise port'], ['cruise', 'Heraklion port', 'heraklion', 'Heraklion cruise port'],
  ['cruise', 'Port of Naples', 'naples', 'Stazione Marittima (Naples cruise terminal)'], ['airport', 'Athens airport', 'athens', 'Athens Airport (Eleftherios Venizelos)'],
  ['airport', 'Madrid-Barajas Terminal 4', 'toledo', 'Madrid-Barajas Airport, Terminal 4'], ['cruise', 'Mykonos new port', 'mykonos', 'Mykonos new port (Tourlos)'],
  ['cruise', 'Piraeus', 'athens', 'Piraeus cruise terminals'], ['cruise', 'Athens cruise port', 'athens', 'Piraeus cruise terminals']];
// The placing step for a written guide's own pier, airport, station or hotel near Salerno, with the map lookup's answer:
// [kind, listed name, the guide's own spot, its note, the lookup's answer, what the step must make of it]. Nothing sure
// places a pier, airport or station the map doesn't find: unplaced, wherever the guide put it (E201); a hotel area moved
// to the city centre before stays there and is still said as approximate; one the map finds goes where it is.
const CENTRE = 'Location approximate: city centre.', SAL = { lat: 40.6795, lng: 14.7569 };
const PLACE = [
  ['cruise', 'Salerno cruise terminal', { lat: 40.6745, lng: 14.7520 }, '', { real: false }, 'unplaced', "the map doesn't find it"],
  ['cruise', 'Salerno cruise terminal', { lat: 40.6745, lng: 14.7520 }, '', null, 'unplaced', 'no answer for its name'],
  ['airport', "Salerno Costa d'Amalfi airport", { lat: 40.62, lng: 14.91 }, '', { real: false }, 'unplaced', "the map doesn't find it"],
  ['station', 'Salerno station', { lat: 40.6750, lng: 14.7720 }, '', { real: false }, 'unplaced', "the map doesn't find it"],
  ['station', 'Salerno station', SAL, CENTRE, { real: false }, 'unplaced', 'moved to the city centre before'],
  ['hotel', 'Hotel in the old town', SAL, CENTRE, { real: false }, 'centre', 'moved to the city centre before'],
  ['station', 'Salerno station', { lat: 40.0, lng: 14.0 }, '', { real: true, lat: 40.6746, lng: 14.7726 }, 'found', 'the map finds it'],
  ['cruise', 'Salerno cruise terminal', { lat: 40.0, lng: 14.0 }, '', { real: true, lat: 40.6745, lng: 14.7521 }, 'found', 'the map finds it']];
// [part, day (by its place and kind), listed kind, listed name, the known terminal the day must be planned from, or null]
const DAYS = [
  ['B', 'heraklion', 'port', 'cruise', 'Heraklion port', 'Heraklion cruise port'], ['B', 'heraklion', 'port', 'cruise', 'Heraklion old harbour', null],
  ['B', 'naples', 'port', 'cruise', 'Stazione Marittima di Salerno', null],
  ['C', 'athens', 'arrival', 'airport', 'Athens airport', 'Athens Airport (Eleftherios Venizelos)'], ['C', 'athens', 'arrival', 'airport', 'Athens Ellinikon airport', null],
  ['C', 'madrid', 'departure', 'airport', 'Madrid airport', null]];
const SEED = seed => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  if (seed) { ls.setItem('b2:wayside.trip2', seed.trip); ls.setItem('b2:wayside.cities', seed.cities); }
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const res = []; const RAN = { names: 0, placed: 0, refused: 0, days: 0, places: 0, written: 0, wstarts: 0, wdays: 0, wlater: 0 };
const check = (name, ok, why) => { res.push({ name, ok }); if (!ok || process.env.VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };
const ready = async p => { for (let w = 0; w < 60; w++) { if (await p.evaluate(() => !!(window.__kairouteDays && window.__kairouteDays().length && window.__kairouteKnownGate && window.__kairoutePlaceStart)).catch(() => false)) return true; await p.waitForTimeout(100); } return false; };
const settle = async p => { for (let w = 0; w < 80 && await p.evaluate(() => window.__kairouteFitPending && window.__kairouteFitPending()).catch(() => false); w++) await p.waitForTimeout(100); await p.waitForTimeout(250); };
// The sample trip as its own written guides keep it, with the edit made; nothing of the helper answers.
async function openTrip(browser, url, edit) {
  const ctx = await browser.newContext(PHONE), t = savedTrip('sample-cruise', { id: 'known-gate', written: true });
  if (edit) edit(t);
  await ctx.addInitScript(SEED, { trip: JSON.stringify(t.trip), cities: JSON.stringify(t.cities) });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  await p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); // before the trip
  await p.goto(url); await ready(p); await p.waitForTimeout(600);
  for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
  return { ctx, p, errs, t };
}
// A: the app's own match for each name, and what its placing step makes of a listed one.
async function partA(browser, url, out) {
  const o = await openTrip(browser, url, null);
  const R = await o.p.evaluate(([N, AT]) => N.map(([k, name, near]) => { const mid = AT[near], g = window.__kairouteKnownGate(k, name, mid)[0] || null;
    const r = window.__kairoutePlaceStart(k, { name, lat: mid.lat, lng: mid.lng, note: '' }, null, null, mid);
    return { g: g && { name: g.name, lat: g.lat, lng: g.lng }, r: { lat: +r.lat, lng: +r.lng, unknown: !!r.unknown, knownAt: r.knownAt || '' } }; }), [NAMES, AT]);
  NAMES.forEach(([k, name, near, want], j) => { const { g, r } = R[j], at = `A ${k} "${name}" near ${near[0].toUpperCase() + near.slice(1)}`; RAN.names++;
    if (want) { RAN.placed++;
      if (!g || g.name !== want) out.push(`${at}: the app's match gives ${g ? g.name : 'no known terminal'}, not ${want}`);
      else { if (km(r, g) > 0.15) out.push(`${at}: the placing step leaves it ${km(r, g).toFixed(1)} km from ${want}`);
        if (r.knownAt !== want) out.push(`${at}: placed at ${want}, it keeps no terminal it names (${r.knownAt || 'none'})`); } }
    else { RAN.refused++;
      if (g) out.push(`${at}: the app's match gives it the known terminal ${g.name}, ${km(AT[near], g).toFixed(0)} km from ${near}`);
      if (km(r, AT[near]) > 0.01 || r.knownAt) out.push(`${at}: the placing step moves it to ${r.knownAt || r.lat.toFixed(4) + ',' + r.lng.toFixed(4)}`); } });
  const Q = await o.p.evaluate(([P, SAL]) => P.map(([k, name, at, note, r]) => { const x = window.__kairoutePlaceStart(k, { name, lat: at.lat, lng: at.lng, note }, null, r, SAL);
    return { lat: +x.lat, lng: +x.lng, unknown: !!x.unknown, note: x.note || '' }; }), [PLACE, SAL]);
  PLACE.forEach(([k, name, spot, note, r, want, why], j) => { const x = Q[j], at = `A ${k} "${name}" (${why})`; RAN.places++;
    const where = x.unknown ? 'unplaced' : `kept as sure at ${x.lat.toFixed(4)},${x.lng.toFixed(4)}`;
    if (want === 'unplaced' && !x.unknown) out.push(`${at}: ${where}; nothing sure places it, so it must be unplaced`);
    if (want === 'centre' && (x.unknown || km(x, SAL) > 0.01 || !x.note.includes(CENTRE))) out.push(`${at}: ${x.note.includes(CENTRE) ? where : 'no longer said as approximate (' + where + ', note "' + x.note + '")'}`);
    if (want === 'found' && (x.unknown || km(x, r) > 0.01)) out.push(`${at}: the map finds it at ${r.lat},${r.lng}, the step makes it ${where}`); });
  if (o.errs.length) out.push(`A: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); }
// B and C: a day whose only listed pier or airport is unplaced, named as given.
async function partDay(browser, url, [part, key, type, kind, name, want], out) {
  let i = -1, mid = null;
  const o = await openTrip(browser, url, t => { i = t.trip.days.findIndex(d => d.cityKey === key && d.type === type); const c = t.cities[key]; if (i < 0 || !c) return;
    const ss = (c.sites || []).filter(s => fin(s.lat) && fin(s.lng)); mid = { lat: median(ss.map(s => +s.lat)), lng: median(ss.map(s => +s.lng)) };
    c.starts = Object.assign({}, c.starts, { [kind]: [{ name, lat: mid.lat, lng: mid.lng, note: '', unknown: true }] }); t.trip.days[i].pointIdx = 0; });
  const at = `${part} ${key} ${type} day with "${name}" its only ${kind === 'cruise' ? 'pier' : 'airport'}, unplaced`;
  if (i < 0) { out.push(`${at}: NOT TESTED, the sample trip has no such day`); await o.ctx.close(); return; }
  RAN.days++;
  await o.p.evaluate(k => { window.__kairouteGo('day', k); window.__kairouteGo('plan'); }, i); await settle(o.p);
  const R = await o.p.evaluate(([k, kind]) => { const tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '', a = window.__kairouteLiveTest && window.__kairouteLiveTest.alarm(k);
    return { main: tx(document.querySelector('main')).slice(0, 3000), tl: [...document.querySelectorAll('.timeline .tl')].map(tx).slice(0, 3), legs: (window.__kairouteLegs(k) || []).length,
      leaveBy: !!(a && (a.leaveBy != null || a.goBy != null)), ends: window.__kairouteDayEnds(k), form: tx(document.getElementById('pierform')) || tx(document.querySelector('.card.empty')) }; }, [i, kind]);
  const G = want ? await o.p.evaluate(([k, w]) => { const g = window.__kairouteKnownGate(k, w, null)[0]; return g ? { name: g.name, lat: g.lat, lng: g.lng } : null; }, [kind, want]) : null;
  const COULDNT = new RegExp(`couldn't find exactly where ${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} is`);
  if (want) {
    if (!G) out.push(`${at}: NOT TESTED, the app knows no ${want}`);
    else if (!R.tl.length || !R.ends || !R.ends.start) out.push(`${at}: plans nothing (${(R.form || R.main).slice(0, 160)})`);
    else { if (km(R.ends.start, G) > 0.15) out.push(`${at}: planned from ${R.ends.start.name} ${km(R.ends.start, G).toFixed(1)} km from ${want}`);
      if (type === 'port' && (!R.ends.end || km(R.ends.end, G) > 0.15)) out.push(`${at}: the way back ends ${R.ends.end ? km(R.ends.end, G).toFixed(1) + ' km from ' + want : 'nowhere'}`);
      if (!R.legs) out.push(`${at}: planned with no rides`);
      if (type === 'port' && !R.leaveBy) out.push(`${at}: planned with no time to leave by`);
      if (!R.tl[0].includes(name)) out.push(`${at}: the day does not start at the pier by its listed name (${R.tl[0].slice(0, 100)})`); }
    if (COULDNT.test(R.main)) out.push(`${at}: says it couldn't find the ${kind === 'cruise' ? 'pier' : 'airport'} while it plans from ${want}`);
    // Edit this day shows it as the day's.
    await o.p.evaluate(k => window.__kairouteGo('trip', k), i); await o.p.waitForTimeout(500);
    const E = await o.p.evaluate(() => { const s = document.getElementById('f-point'); return s ? { v: s.options[s.selectedIndex] ? s.options[s.selectedIndex].textContent.trim() : '', ask: s.dataset.ask === '1' } : null; });
    if (!E || E.v !== name || E.ask) out.push(`${at}: Edit this day shows ${E ? (E.ask ? 'a question' : '"' + E.v + '"') : 'no pier or airport'} as the day's, not ${name}`);
  } else {
    if (R.tl.length || R.legs || R.leaveBy || (R.ends && R.ends.start)) out.push(`${at}: not refused, the day is planned (${R.tl.length} timeline rows, ${R.legs} rides${R.ends && R.ends.start ? ', from ' + R.ends.start.name + ' at ' + R.ends.start.lat.toFixed(4) + ',' + R.ends.start.lng.toFixed(4) : ''})`);
    if (!(kind === 'cruise' ? /Where does your ship dock/ : /Which airport/).test(R.main)) out.push(`${at}: the day does not ask ${kind === 'cruise' ? 'where the ship docks' : 'which airport'}`);
    // and says why, before the question (E204): with no other to tap, the question alone said nothing of the trip's own.
    if (!COULDNT.test(R.form)) out.push(`${at}: the question does not say why ${name} isn't used: ${R.form.slice(0, 160)}`);
  }
  if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); }
// D: a guide from the helper's shared store (AI off), built on the day with "Build the guide" and saved, all the way to the
// Day plan (E202): what the map lookup makes of its own pier, airport and stations is kept once the guide is saved, and
// the days say it. [scenario, place, centre, the guide's start points by kind: [name, the guide's spot, the map's spot or
// null, what the saved guide must keep: unplaced, found, or the known terminal it is placed at], its days: [kind, travel,
// what the Day plan must do]]
const MOCK = 'https://kairoute-helper.test', TP = { lat: 10.0, lng: -40.0 }, PIR = { lat: 37.9475, lng: 23.6440 }; // a made-up town; Piraeus town
const off = (C, nkm, ekm) => ({ lat: +(C.lat + nkm / 111).toFixed(5), lng: +(C.lng + (ekm || 0) / 111).toFixed(5) });
const WRITTEN = [
  ['W1', 'Testport, Testland', TP, { airport: [['Testport International Airport', off(TP, 12), null, 'unplaced']],
    station: [['Testport Central Station', off(TP, 1), null, 'unplaced'], ['Testport South Station', off(TP, -1.5), off(TP, -1.4), 'found'], ['Testport North Station', off(TP, 3), off(TP, 2.8), 'found']] },
    [['arrival', 'flight', 'asks'], ['departure', 'train', 'says']]],
  ['W1b', 'Testport, Testland', TP, { cruise: [['Testport cruise terminal', off(TP, 2), null, 'unplaced']] }, [['port', 'ship', 'asks']]],
  ['W2', 'Portville, Testland', PIR, { cruise: [['Piraeus', off(PIR, 0.3), null, 'Piraeus cruise terminals']] }, [['port', 'ship', 'planned']]],
  ['W3', 'Testport, Testland', TP, { cruise: [['Testport cruise terminal', off(TP, 5), off(TP, 1.2), 'found']] }, [['port', 'ship', 'planned']]],
  // E205: the map lookup gives no answer for the start points (it fails; or it answers every name but the pier's), and answers
  // the next time the app opens: the pier is unplaced and the guide not counted as checked, then placed where the map has it.
  ['W4', 'Testport, Testland', TP, { cruise: [['Testport cruise terminal', off(TP, 2), off(TP, 1.2), 'unplaced']] }, [['port', 'ship', 'asks']], { down: true }],
  ['W5', 'Testport, Testland', TP, { hotel: [['Hotel Alpha Testport', off(TP, 0.5), off(TP, 0.4), 'found'], ['Hotel Bravo Testport', off(TP, 0.7), off(TP, 0.6), 'found'], ['Hotel Charlie Testport', off(TP, -0.5), off(TP, -0.4), 'found'], ['Hotel Delta Testport', off(TP, 0.2, 0.4), off(TP, 0.2, 0.3), 'found']],
    cruise: [['Testport cruise terminal', off(TP, 2), off(TP, 1.2), 'unplaced']] }, [['port', 'ship', 'asks']], { miss: ['Testport cruise terminal'] }]];
const KIND = { flight: 'airport', train: 'station', ship: 'cruise' };
const rx = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
async function partWritten(browser, url, [tag, place, C, starts, days, look], out) {
  const town = place.split(',')[0], sites = ['Museum of History', 'Cathedral of Saint Mark', 'Old Fort', 'Central Market', 'Lighthouse', 'Botanical Garden', 'Art Gallery', 'Church of the Holy Cross'].map((n, i) => ({ id: 'w' + i, name: town + ' ' + n,
    lat: +(C.lat + 0.003 * Math.cos(i)).toFixed(5), lng: +(C.lng + 0.004 * Math.sin(i)).toFixed(5), minutes: 45, kind: 'touristy', mustSee: i < 2, category: i % 2 ? 'church' : 'museum',
    summary: 'A well known place in the old town that most visitors to the city come to see.', guide: 'This is one of the places that visitors to the city come to see, with a long history and a good view of the old town from its walls.',
    sources: [{ title: town + ' ' + n, url: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(town + ' ' + n) }] }));
  const raw = { city: town, country: 'Testland', sites, farther: [], restaurants: [], verified: 2, grounded: false, gv: 'v9', startsOk: 0, eatsV: 0,
    starts: Object.fromEntries(['cruise', 'airport', 'station', 'hotel', 'point'].map(k => [k, (starts[k] || []).map(([name, at]) => ({ name, lat: at.lat, lng: at.lng, note: '' }))])) };
  const mapHas = new Map(); for (const k of Object.keys(starts)) for (const [name, , m] of starts[k]) if (m) mapHas.set(name, m);
  const day = o => Object.assign({ id: 'w' + Math.random().toString(36).slice(2, 8), destination: place, type: 'land', mode: 'flight', time: '09:00', pointIdx: 0, startTime: '09:00', hours: 8, alongWay: true, returnToStart: true }, o);
  const ship = days.some(([type]) => type === 'port'), idx = days.map((x, j) => ship ? j + 1 : j);
  const tdays = ship ? [day({ date: '2027-01-11', destination: 'At sea', type: 'sea' }), ...days.map(([type], j) => day({ date: '2027-01-1' + (2 + j), type, mode: 'ship', portArrive: '08:00', allAboard: '17:00' })), day({ date: '2027-01-19', destination: 'At sea', type: 'sea' })]
    : days.map(([type, mode], j) => day({ date: '2027-01-1' + (2 + j), type, mode, time: type === 'arrival' ? '09:00' : '18:00' }));
  const trip = { id: 'known-gate-' + tag, name: 'Written guide ' + tag, style: 'mix', active: 1, lodging: {}, journal: {}, days: tdays,
    prefs: { pace: 'moderate', walk: 'medium', interests: [], travelers: '', access: 'none', party: 2, lang: 'English' } };
  const ctx = await browser.newContext(PHONE); await ctx.addInitScript(SEED, { trip: JSON.stringify(trip), cities: '{}' });
  const p = await ctx.newPage(); const errs = [], asked = []; let late = false; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => { const U = new URL(r.request().url()), H = { 'access-control-allow-origin': '*' };
    if (U.origin !== MOCK) return r.fulfill({ status: 503, body: '' }); asked.push(U.pathname);
    const j = o => r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify(o) }), body = () => JSON.parse(r.request().postData() || '{}');
    if (U.pathname === '/status') return j({ ok: true, on: false, left: 0, budget: 0 });
    if (U.pathname === '/guide' && r.request().method() === 'GET') return j(raw);
    // The map and encyclopedia lookup: every sight where the guide has it; a start point only where the map has one.
    // E205: a lookup that fails for the start points, or gives no answer for one of them, until the app opens again.
    if (U.pathname === '/ground') { const names = body().names || [];
      if (look && look.down && !late && names.some(n => !sites.some(x => x.name === n))) return r.fulfill({ status: 503, headers: H, body: '{}' });
      return j({ results: names.map(n => { const s = sites.find(x => x.name === n) || (mapHas.has(n) ? mapHas.get(n) : null);
      if (look && look.miss && !late && look.miss.includes(n)) return { wiki: [], map: [], answered: false };
      return s ? { wiki: [{ title: n, lat: s.lat, lng: s.lng, extract: n + ' is in ' + town + '.' }], map: [], answered: true } : { wiki: [], map: [], answered: true }; }) }); }
    if (U.pathname === '/places') return j({ places: (body().pts || []).slice(0, 10).flatMap((q, i) => [0, 1].map(k => ({ name: `${town} Grill ${i}-${k}`, lat: q.lat + 0.0012 * (k + 1), lng: q.lng + 0.001, amenity: 'restaurant', cuisine: 'local', tags: 5, hours: 'Mo-Su 11:00-22:00' }))) });
    if (U.pathname === '/transit') return j({ results: (body().pairs || []).map(() => ({ opts: [] })) });
    return r.fulfill({ status: 404, headers: H, body: '{}' }); });
  await p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); // before the trip
  await p.goto(url); await ready(p); await p.waitForTimeout(400);
  const first = idx[0], W = `D ${tag}`;
  await p.evaluate(m => window.__kairouteMockHelper(m, null, true), MOCK);
  await p.evaluate(k => window.__kairouteAt(k, 'plan'), first); await p.waitForTimeout(300);
  const btn = p.locator('[data-act="gen"]').first();
  if (await p.evaluate(k => !!window.__kairouteCityOf(k), first)) { out.push(`${W}: NOT TESTED, ${place} has a guide before one was built`); await ctx.close(); return; }
  if (!(await btn.isVisible().catch(() => false))) { out.push(`${W}: NOT TESTED, no "Build the guide" on a day with no guide`); await ctx.close(); return; }
  await btn.click();
  await p.waitForFunction(k => { const s = window.__kairouteState(); return !s.busy && !!window.__kairouteCityOf(k); }, first, { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1200);
  const city = await p.evaluate(k => { const c = window.__kairouteCityOf(k); return c ? { ai: !!c.ai, startsOk: c.startsOk, starts: JSON.parse(JSON.stringify(c.starts || {})) } : null; }, first);
  if (!city || !city.ai) { out.push(`${W}: NOT TESTED, no written guide was built from the shared store (${city ? 'a guide from the sources instead' : 'none'}; asked ${[...new Set(asked)].join(', ')})`); await ctx.close(); return; }
  RAN.written++;
  // The saved guide: each start point as the map lookup left it.
  const gateAt = {};
  for (const k of Object.keys(starts)) for (const [name, , m, want] of starts[k]) { const s = (city.starts[k] || []).find(x => x.name === name), w = `${W} saved guide's ${k} "${name}"`; RAN.wstarts++;
    if (!s) { out.push(`${w}: not in the saved guide`); continue; }
    const where = s.unknown ? 'unplaced' : `at ${(+s.lat).toFixed(4)},${(+s.lng).toFixed(4)}${s.knownAt ? ' (' + s.knownAt + ')' : ''}`;
    if (want === 'unplaced') { if (!s.unknown) out.push(`${w}: saved as sure ${where}, though the map lookup ${look ? 'gave no answer for it' : "didn't find it"}`); }
    else if (want === 'found') { if (s.unknown || km(s, m) > 0.05) out.push(`${w}: saved ${where}, though the map has it at ${m.lat},${m.lng}`); }
    else { const g = await p.evaluate(([k, n]) => { const g = window.__kairouteKnownGate(k, n, null)[0]; return g ? { lat: g.lat, lng: g.lng } : null; }, [k, want]);
      if (!g) { out.push(`${w}: NOT TESTED, the app knows no ${want}`); continue; } gateAt[name] = g;
      if (s.unknown || s.knownAt !== want || km(s, g) > 0.15) out.push(`${w}: saved ${where}, without the known terminal ${want} it is placed at`); } }
  // Each day, as the Day plan has it (after the later check, every day planned from where the map has its place).
  const readDays = async again => { for (const [j, [type, mode, said]] of days.entries()) { const want = again ? 'planned' : said; const i = idx[j], kind = KIND[mode], lead = (starts[kind] || [])[0] || [], name = lead[0], w = `${W} ${type} day by ${mode} ("${name}")`; RAN.wdays++;
    await p.evaluate(k => { window.__kairouteGo('day', k); window.__kairouteGo('plan'); }, i); await settle(p);
    const R = await p.evaluate(k => { const tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '', a = window.__kairouteLiveTest && window.__kairouteLiveTest.alarm(k);
      return { main: tx(document.querySelector('main')).slice(0, 3000), tl: [...document.querySelectorAll('.timeline .tl')].map(tx).slice(0, 3), legs: (window.__kairouteLegs(k) || []).length,
        leaveBy: !!(a && (a.leaveBy != null || a.goBy != null)), ends: window.__kairouteDayEnds(k), picks: [...document.querySelectorAll('[data-act="pointpick"]')].map(tx), form: tx(document.getElementById('pierform')) }; }, i);
    const planned = R.tl.length || R.legs || R.leaveBy || (R.ends && R.ends.start);
    if (want === 'asks' || want === 'says') {
      if (planned) out.push(`${w}: planned from a start point the map lookup didn't find (${R.tl.length} timeline rows, ${R.legs} rides${R.ends && R.ends.start ? ', from ' + R.ends.start.name + ' at ' + R.ends.start.lat.toFixed(4) + ',' + R.ends.start.lng.toFixed(4) : ''})`);
      const ask = kind === 'cruise' ? /Where does your ship dock/ : kind === 'airport' ? /Which airport/ : /Which station/;
      if (!ask.test(R.main)) out.push(`${w}: does not ask ${kind === 'cruise' ? 'where the ship docks' : 'which ' + kind}: ${R.main.slice(0, 200)}`);
      // With nothing else to tap, the question says why the guide's own isn't used, before it asks (E204).
      if (want === 'asks' && !new RegExp(`We couldn't find exactly where ${rx(name)} is, so this day isn't planned on a guess`).test(R.form)) out.push(`${w}: the question does not say why ${name} isn't used: ${R.form.slice(0, 200)}`); }
    if (want === 'says') { // with stations to tap, the day says what is at stake and what to do (E203)
      const say = new RegExp(`We couldn't find exactly where ${rx(name)} is, so this day isn't planned on a guess: every ride time and the time to leave for the train depend on where it is\\. Pick the station your train uses, or name it from your ticket, and the day is planned from there\\.`);
      if (/looked up again/i.test(R.main)) out.push(`${w}: says it is being looked up again, but nothing looks a guide's start point up again`);
      if (/arrival point/i.test(R.main)) out.push(`${w}: calls the station an arrival point on a leaving day`);
      if (!say.test(R.main)) out.push(`${w}: does not say what is at stake and what to do: ${(R.main.match(/We couldn't find[^]*?(?=Testport South|Which station|$)/) || [R.main.slice(0, 300)])[0].slice(0, 300)}`);
      for (const [n, , m] of starts[kind].slice(1)) if (m && !R.picks.includes(n)) out.push(`${w}: ${n}, which the map finds, is not offered as one tap (${R.picks.join(' | ') || 'no taps'})`); }
    if (want === 'planned') { const at = again || lead[3] === 'found' ? lead[2] : gateAt[name], want0 = at;
      if (!want0) continue;
      if (!R.tl.length || !R.ends || !R.ends.start) { out.push(`${w}: plans nothing (${R.main.slice(0, 200)})`); continue; }
      if (km(R.ends.start, want0) > 0.15) out.push(`${w}: planned from ${R.ends.start.name} ${km(R.ends.start, want0).toFixed(1)} km from where ${lead[3] === 'found' ? 'the map has it' : lead[3] + ' is'}`);
      if (!R.ends.end || km(R.ends.end, want0) > 0.15) out.push(`${w}: the way back ends ${R.ends.end ? km(R.ends.end, want0).toFixed(1) + ' km from it' : 'nowhere'}`);
      if (!R.legs) out.push(`${w}: planned with no rides`);
      if (!R.leaveBy) out.push(`${w}: planned with no time to leave by`); } } };
  await readDays(false);
  // E205: a guide the map gave no answer for isn't counted as checked; the next time the app opens and the map answers, its
  // start points are placed and its days planned from them.
  if (look) { RAN.wlater++; const what = look.miss ? `"${look.miss[0]}"` : 'its start points';
    if (city.startsOk >= 3) out.push(`${W} saved guide: counted as checked though the map lookup gave no answer for ${what}, so it is never looked up again`);
    late = true; await p.route(/\/ai\.json(\?|$)/, r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ url: MOCK }) }));
    await p.reload(); await ready(p);
    const done = await p.waitForFunction(k => { const c = window.__kairouteCityOf(k); return !!(c && c.startsOk >= 3); }, first, { timeout: 30000 }).then(() => true).catch(() => false);
    const c2 = await p.evaluate(k => { const c = window.__kairouteCityOf(k); return c ? JSON.parse(JSON.stringify(c.starts || {})) : null; }, first);
    for (const k of Object.keys(starts)) for (const [name, , m] of starts[k]) { const s2 = c2 && (c2[k] || []).find(x => x.name === name);
      if (!s2 || s2.unknown || km(s2, m) > 0.05) out.push(`${W} the next time the app opens and the map answers: ${k} "${name}" ${!s2 ? 'is not in the guide' : s2.unknown ? 'is still unplaced' : 'is at ' + (+s2.lat).toFixed(4) + ',' + (+s2.lng).toFixed(4)}, though the map has it at ${m.lat},${m.lng}${done ? '' : ' (its start points never checked again)'}`); }
    await readDays(true); }
  if (errs.length) out.push(`${W}: errors in the app: ${errs.slice(0, 2).join(' | ')}`); await ctx.close(); }
async function runAll(browser, url, parts) { const out = [];
  if (parts.includes('A')) await partA(browser, url, out);
  for (const D of DAYS) if (parts.includes(D[0])) await partDay(browser, url, D, out);
  for (const W of WRITTEN) if (parts.includes('D') || parts.includes(W[0])) await partWritten(browser, url, W, out);
  return { out }; }
(async () => {
  if (!fs.existsSync(FILE)) { console.error('FAIL no built app at ' + FILE); process.exit(2); }
  const browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE)), t0 = Date.now();
  const r = await runAll(browser, srv.base + path.basename(FILE), ['A', 'B', 'C', 'D']);
  for (const x of r.out) check(x.split(':')[0], false, x.slice(x.indexOf(':') + 2));
  const nt = r.out.filter(x => /NOT TESTED/.test(x)); for (const x of nt) console.log('NOT TESTED ' + x);
  check('part A read every name', RAN.names === NAMES.length && RAN.placed > 0 && RAN.refused > 0, `NOT TESTED: ${RAN.names} of ${NAMES.length} names read`);
  check('part A read every placing', RAN.places === PLACE.length, `NOT TESTED: ${RAN.places} of ${PLACE.length} placings read`);
  check('parts B and C read every day', RAN.days === DAYS.length, `NOT TESTED: ${RAN.days} of ${DAYS.length} days read`);
  const WL = WRITTEN.filter(w => w[5]).length, WD = WRITTEN.reduce((n, w) => n + w[4].length * (w[5] ? 2 : 1), 0), WS = WRITTEN.reduce((n, w) => n + Object.values(w[3]).reduce((m, l) => m + l.length, 0), 0);
  check('part D built every written guide and read every day', RAN.written === WRITTEN.length && RAN.wdays === WD && RAN.wstarts === WS && RAN.wlater === WL, `NOT TESTED: ${RAN.written} of ${WRITTEN.length} guides built, ${RAN.wstarts} of ${WS} start points, ${RAN.wdays} of ${WD} days and ${RAN.wlater} of ${WL} later checks read`);
  const real = { days: RAN.days, names: RAN.names, placed: RAN.placed, refused: RAN.refused, places: RAN.places, written: RAN.written, wstarts: RAN.wstarts, wdays: RAN.wdays, wlater: RAN.wlater };
  let planted = 0, caught = 0;
  if (!process.env.NO_PROOF) {
    const html = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'known-gate-'));
    for (const f of fs.readdirSync(path.dirname(FILE))) if (f !== path.basename(FILE)) try { fs.symlinkSync(path.join(path.dirname(FILE), f), path.join(tmp, f)); } catch (e) {}
    const OWN_MATCH = 'function knownGate(k, p, mid, lim) {\n  gatesKnown();\n  const mine = gateWords(p && p.name); if (!mine.some(w => !GATE_QUAL.test(w))) return null;\n  const hit = gateList.filter(g => g.k === k && (!mid || hav(g, mid) <= lim) && (W => mine.every(w => W.includes(w)))(gateWords(g.name).concat(gateWords(g.city))));\n  return hit.length === 1 ? hit[0] : null;\n}';
    const OLD_MATCH = 'function knownGate(k, p, mid, lim) {\n  gatesKnown();\n  const GENERIC = /^(port|porto|cruise|terminal|terminals|ship|ships|harbou?r|pier|the|of|de|di|del|international|airport|aeroporto|aeropuerto|station)$/;\n  const words = n => keyOf(n || "").split(/[^a-z0-9]+/).filter(w => w.length > 3 && !GENERIC.test(w));\n  const mine = words(p.name); if (!mine.length) return null;\n  return gateList.find(g => g.k === k && words(g.name).some(w => mine.includes(w)) && (!mid || hav(g, mid) <= lim)) || null;\n}';
    const PLANTS = [
      ['the planner reading the list as saved, not as placed (as before E197)', 'const list = placedList(city, listKey); let p = list[d.pointIdx] || list[0] || null; const p0 = p;', 'const list = pointList(city, listKey); let p = list[d.pointIdx] || list[0] || null; const p0 = p;', /^B .*"Heraklion port" .*: plans nothing/, ['B']],
      // The match as it was: one shared word of four letters or more, with only a few words left out, the first terminal found.
      ['a listed name given a known terminal\'s spot on one shared word (as before E200)', OWN_MATCH, OLD_MATCH, /^(A .*"Stazione Marittima di Salerno" .*gives it the known terminal|B .*"Stazione Marittima di Salerno" .*not refused)/, ['A', 'B']],
      ['a word that tells two terminals apart left out', '.filter(w => w && !GATE_GENERIC.test(w));', '.filter(w => w && !GATE_GENERIC.test(w) && !GATE_QUAL.test(w));', /^(A .*"Mykonos old port" .*gives it the known terminal|B .*"Heraklion old harbour" .*not refused)/, ['A', 'B']],
      ['one of two known terminals taken', 'return hit.length === 1 ? hit[0] : null;', 'return hit[0] || null;', /^(A .*"Madrid airport" .*gives it the known terminal|C .*"Madrid airport" .*not refused)/, ['A', 'C']],
      ['a word that names no place taken alone', 'if (!mine.some(w => !GATE_QUAL.test(w))) return null;', 'if (!mine.length) return null;', /^A .*"New port" .*gives it the known terminal/, ['A']],
      ['the guide\'s place not read', '(gateWords(g.name).concat(gateWords(g.city)))', '(gateWords(g.name))', /^A .*"Athens cruise port" .*the app's match gives no known terminal/, ['A']],
      ['a placed pier read as one nothing says ships tie up at', ' || (!!p.knownAt && keyOf(g.name) === keyOf(p.knownAt))', '', /^B .*"Heraklion port" .*: plans nothing/, ['B']],
      ['placed without the terminal it names', 'p.knownAt = g.name; delete p.unknown; }', 'delete p.unknown; }', /^A .*keeps no terminal it names/, ['A']],
      ['a pier or airport the map can\'t confirm kept where the guide put it (as before E201)', '  else if (dep) p.unknown = true;\n', '  else if (gate) { if (moved || !KEngine.fin(at.lat) || hav(at, mid) > lim) p.unknown = true; }\n  else if (k === "station") p.unknown = true;\n', /^A (cruise|airport) .*kept as sure at/, ['A']],
      ['a station the map can\'t confirm kept where the guide put it (as before E201)', 'dep = gate || k === "station",', 'dep = gate,', /^A station .*kept as sure at/, ['A']],
      ['the city centre\'s mark lost when a place moved there before is checked again (as before E201)', '  else if (moved || hav(at, mid) > lim) {', '  else if (hav(at, mid) > lim) {', /^A hotel .*no longer said as approximate/, ['A']],
      ['an unplaced airport left unplaced', 'if ((listKey !== "cruise" && listKey !== "airport") || !L.some(x => x && x.unknown)) return L;', 'if (listKey !== "cruise" || !L.some(x => x && x.unknown)) return L;', /^C .*"Athens airport" .*: plans nothing/, ['C']],
      // The guide's save step as it was (E202): each start point kept with its name, spot and note only.
      ['a written guide saved without the mark of a start point the map lookup didn\'t find (as before E202)', ', p.unknown === true ? { unknown: true } : {}', '', /^D W1b? .*(saved as sure|planned from a start point the map lookup didn't find)/, ['W1', 'W1b']],
      ['a written guide saved without the known terminal its pier is placed at (as before E202)', ', typeof p.knownAt === "string" && p.knownAt.trim() ? { knownAt: p.knownAt.trim().slice(0, 120) } : {}', '', /^D W2 .*(without the known terminal|plans nothing)/, ['W2']],
      ['a day with an unplaced start point saying it is being looked up again (as before E203)', 'return { error: unsureMsg(P, d), unsure: true };', 'return { error: `We couldn\'t find exactly where ${P.name} is, so this day isn\'t planned on a guess (every ride time and the time to head back depend on it). It\'s being looked up again; you can also pick another ${d.type === "port" || d.type === "embark" || d.mode === "ship" ? "cruise terminal" : "arrival point"} in the day\'s settings.`, unsure: true };', /^D W1 .*being looked up again/, ['W1']],
      ['the question for a pier, airport or station the map couldn\'t place saying nothing of why (as before E204)', ' : P && unsurePoint(P) && !pointChoices(d, cityFor(d)).length ? `<p class="banner warn" role="status">${esc(unsureMsg(P, d))}</p>` : "";', ' : "";', /^D W1b .*does not say why/, ['W1b']],
      // The step as it was when the map lookup gave no answer (E205): a fresh guide's start points left as it wrote them; a
      // name with no answer taken as not found; the start points counted as checked all the same.
      ['a fresh guide\'s pier left where the guide put it when the map lookup gives no answer (as before E205)', '      if (lookup.length && !g && !fresh) return raw;', '      if (lookup.length && !g) return raw;', /^D W4 .*(saved as sure|planned from a start point)/, ['W4']],
      ['a name the map lookup gave no answer for taken as not found (as before E205)', 'said = p => { const r = g && g.get(p.name); return !!(r && r.answered); };', 'said = p => true;', /^D W5 .*(counted as checked|still unplaced)/, ['W5']],
      ['the start points counted as checked when the map gave no answer (as before E205)', '  raw.startsOk = open ? (raw.startsOk || 0) : STARTS_V;', '  raw.startsOk = STARTS_V;', /^D W4 .*(counted as checked|still unplaced)/, ['W4']]];
    for (const [what, from, to, want, parts] of PLANTS) { planted++;
      const n = html.split(from).length - 1; if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle "${from.slice(0, 50)}" is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html');
      const r2 = await runAll(browser, s2.base + 'index.html', parts).catch(e => ({ out: [`error: ${String(e.message || e).slice(0, 120)}`] }));
      s2.close(); const hit = r2.out.filter(x => want.test(x)); if (hit.length) caught++;
      check(`proof: the planted bug "${what}" is caught`, hit.length > 0, `the check did not see it (${r2.out.length ? r2.out[0].slice(0, 160) : 'nothing found'}): it is blind`);
      if (hit.length && process.env.VERBOSE) console.log(`   caught: ${hit[0].slice(0, 180)}`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close(); srv.close();
  const f = res.filter(x => !x.ok).length, proofs = process.env.NO_PROOF ? 'planted bugs NOT TESTED (NO_PROOF set)' : `${caught} of ${planted} planted bugs caught`;
  console.log(`\nA listed pier or airport the map couldn't place (phone): ${res.length - f} passed, ${f} failed; ${real.names} names read (${real.placed} to place, ${real.refused} to refuse), ${real.places} placings, ${real.days} days; ${real.written} written guides from the shared store (${real.wstarts} start points, ${real.wdays} days); ${nt.length} parts NOT TESTED; ${proofs}; ${Math.round((Date.now() - t0) / 1000)} s`);
  process.exitCode = f ? 1 : 0;
})().catch(e => { console.error('FAIL known-gate check crashed:', e); process.exitCode = 2; });
