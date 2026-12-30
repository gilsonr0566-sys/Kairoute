#!/usr/bin/env node
// Rule R-06 screen check, a ship's pier across the water from its place (Dec 30, E190): a day is never planned from a
// ship's pier that stands on a mapped island no path on the map reaches, that is not the island of the place's centre,
// more than 300 m from the middle of the place's sights, with no ship pier or cruise terminal mapped on it. No ship of the
// place ties up there, and a plan from it rides a taxi or walks across the water. On the built Beta 2, phone size, no
// internet:
//   A. every ship day (a port call, a boarding day, a day off or onto a ship) of every saved test trip: this check's own
//      reading of the place file the app has (its island outlines, the middle of the trip's own sights for the place, the
//      piers and terminals the map has there) against the app's own reading of each listed pier, and against the page.
//      A day whose pier is across the water plans nothing (no ride, no time to leave by), says why (the pier and the
//      island by name) and asks where the ship docks; on every other day the app never says its pier is across.
//   B. that day, with the pier named on the day's own form (the map search answers with a terminal on the mainland):
//      planned from the pier named, never again across.
//   C. a copy of that trip whose pier list also holds the map's pier on the mainland, after the one across: planned from
//      the one on the mainland, never asked about the one across.
//   D. a Venice ship day planned from the cruise terminal the map keeps as an island of its own (no path on the map to
//      it, its terminal mapped on it): planned, never said to be across.
// Rule R-07, a ship's pier that is no pier by its name (Dec 30, E193): in part A too, every ship day's pier is read by its
// name as this check reads it (an airport or an air terminal, a cargo or container terminal, a seaplane base; never one
// named for cruises) against the app's own reading; a day whose pier is no pier plans nothing, says what the place is
// and asks where the ship docks, and every other day never says so.
//   E. a copy of that trip whose pier list also holds a pier the map has for the place, after the one that is no pier:
//      as saved, the day asks again with that pier as one tap, never the one that is no pier, and the tap plans it; with
//      nothing picked yet, the day is planned from it.
// Rule R-06, a pier the traveler named across the water (Dec 30, E195):
//   F. every ship day whose place file maps a pier this check reads as across the water from the day's sights (one just
//      off an island's outline first, as the map's answer for a pier often is): a copy of the trip with that pier named
//      on the day (as the day's form keeps a pick from the map search; its name with the place's own after it, as a map
//      answer may carry) plans nothing, says it is the pier the traveler named and why, and asks where the ship docks,
//      with the trip's own pier as one tap when that one is a pier, never the one named; the map search on the day's form
//      answering with it never offers it and says why, and offers a pier on the mainland it answers with too; the trip's
//      own pier tapped plans the day from it.
// Rule R-07, a ship's pier nothing says ships tie up at (Dec 30, E194): in part A too, every ship day's pier is read as
// this check reads it. Something says ships tie up at a pier when it is one of the app's own written guides' (a guide
// filed under the day's place, or a cruise terminal one lists, by the same name within 150 m), when its name says so
// (cruise or passengers, a ship station, a pier, wharf, quay, berth, dock, jetty, landing or mole, in the languages the
// guides have), when the map's kind for it does, or when the place file maps a ship pier within 150 m of it. A road, a
// shop or an office by its name is no pier (with the places above no ship ties up at), even one named for cruises. A pier
// placed on a guess is asked about already. A day whose pier nothing says ships tie up at plans nothing, says so and asks
// where the ship docks; every other day never says so. Part A reads the days of a place with no place file too, and a
// ferry's arriving and leaving days (the same list of piers): there a ferry's terminal by its name says a ferry ties up
// there, and the day asks which ferry terminal and says why in a ferry's words (never a ship's or its cruise papers);
// on no day but a port day does the reason speak of the way back.
//   G. a copy of that trip whose pier list also holds, after the first, a place only the map's kind says ships tie up at
//      (the same spot, named for the town's seafront); and a copy of the Juneau test trip whose pier is named as the whole
//      port ("Port of Juneau", as the older map search saved such names), with the place file's ship pier nearest it
//      listed after it, named for the town's seafront (only the place file says ships tie up there): as saved, the day
//      asks again with the second as one tap, never the first, and the tap plans it; with nothing picked yet, the day
//      is planned from the second.
// With nothing picked yet (parts C, E and G, Dec 30, E199, the AI rides thread's review of E194): a day planned from a
// later listed pier than the first says so on the Day plan ("Planned from B. A, listed first for this trip, ..., so it
// isn't used."), with the first one's own reason, and nowhere else asks about it; Edit this day shows the pier the plan
// uses as the day's, with the same reason; and left as it is (back to the Day plan by its tab), it picks nothing: the
// day still says it.
// Where a pier stands, in every part: on an island's outline, or on none and within 100 m of one (the nearest). A pier
// stands at the water's edge, and an outline is drawn rough.
// Dec 30 (E194): the Split test trip's ship day was planned from "TTTS - Trgovačko transportni terminal Split", a cargo
// terminal 7.75 km from the day's sights named in the port's own language, with a taxi of 51 min back to it. The
// Seattle, Sydney, Southampton, Kotor and Haifa test trips' piers were a whole port's or harbour's name, with nothing
// that says where ships tie up, and Juneau's, Grand Turk's and Nassau's an office, a road and a shop. All came from an
// older map search that saved no map kind, and no rule read them.
// Dec 30 (E195): a pier the traveler named on the day's form, picked from the map search, was planned from even across
// the water (the Dubrovnik island's own landing: a taxi 25 min there and 43 min back, "Leave here by 4:32 pm"), and the
// search offered it; the rule refused only a listed pier. And 79 of the 100 piers the place files map by an island no
// path reaches stand just off its outline, so each was read as on no island.
// Dec 30 (E190): the Dubrovnik test trip's pier ("Port of Portoc", as the port lookup gave it) stood in a cove of Lokrum,
// an island off the old town; every day of the place started there, so the planner read Lokrum as the day's home and rode
// a taxi between it and the old town. The island rule read a place's islands from where its days start, and no check
// asked whether the day's own pier was across the water from the day's sights.
// Its own proofs: copies of the built app with one planted bug each must fail it (the rule off; the terminal mapped on an
// island of its own not read; no room for a rough outline; the reason not said; the day's error naming another reason;
// the pier across the water planned first when another is listed; the pier across the water offered as a choice; no other
// pier offered when the one picked is across the water; and for a pier that is no pier by its name, E193: the rule off
// for a listed pier, a seaplane base read as a pier, the reason not said, the day's error naming another reason, planned
// first when another is listed, no other pier offered when the one picked is no pier; and for a pier the traveler named
// across the water, E195: the rule off for a named pier, a pier just off an outline read as on no island, the map search
// offering it, the search leaving it out unsaid, no trip's pier offered to tap, the named pier swapped for a known
// terminal by a word of its name (the Day plan's own swap, gone since E197, brought back), the reason said as the trip's pier and not the traveler's; and for a pier nothing says ships tie up at, E194: the rule
// off for a listed pier, a road, a shop and an office each read as a pier, a whole port's name read as a pier, the
// reason not said, the day's error naming another reason, planned first when another is listed, offered as a choice, no
// other pier offered when the one picked is one, the place file's ship piers not read, the map's kind not read, a
// ferry's terminals left out of a ferry's day's choices, a ferry's day asked in a ship's words, its reason told in a ship's words, the way back said on a day with none, a
// ferry's terminal by its name not read, a ferry's day with no form to name its terminal; and for a day planned from a
// later listed pier, E199: the switch said nowhere, the pier passed over named without its reason, Edit this day showing
// the first listed pier while the plan uses another, Edit this day left as it is picking the pier the plan uses).
// Dec 30 (E193): the Ponta Delgada test trip's ship day was planned from "Terminal de Carga Aérea", an air cargo terminal
// by the airport, kept in its saved guide's list from before rule R-07 (E58); the rule refused only a pier the traveler
// named. The Ketchikan test trip's pier is a seaplane base.
// Usage: node tools/ui/pier-across-check.cjs [beta2-site/index.html]   TRIPS=g10-dubrovnik,noai-island (default: every
//   saved test trip)   NO_PROOF=1 skips the proofs.   Exit 1 on any failure, or when part A found no day to test.
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os'); const vm = require('vm');
const FILE = path.resolve(process.argv[2] || 'beta2-site/index.html');
const ROOT = path.join(__dirname, '..', '..'), CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus'); const { savedTrip } = require('../client/saved-trip.cjs');
const PHONE = { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' };
const corpusAll = () => fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')).sort();
const TRIPS = (process.env.TRIPS || 'saved').split(',').flatMap(t => t === 'saved' ? corpusAll() : [t]).filter((t, i, a) => a.indexOf(t) === i && corpusAll().includes(t));
// The place files the app is built with (build-beta2.sh: PLACES2), by their key.
const PL = {}; for (const f of fs.readdirSync(path.join(ROOT, 'tools', 'places', 'data')).filter(f => f.endsWith('.json'))) { const P = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'places', 'data', f), 'utf8')); PL[P.key] = P; }
// ---- This check's own reading of the place file (written apart from the app's: flat [lat, lng, ...] rings) ----
const fin = v => v != null && v !== '' && Number.isFinite(+v);
const inRing = (r, p) => { let c = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const yi = r[i], xi = r[i + 1], yj = r[j], xj = r[j + 1]; if (((yi > p.lat) !== (yj > p.lat)) && (p.lng < (xj - xi) * (p.lat - yi) / (yj - yi) + xi)) c = !c; } return c; };
const area = r => { let a = 0; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) a += (r[j + 1] + r[i + 1]) * (r[j] - r[i]); return Math.abs(a / 2); };
// The smallest outline that holds the point (an islet inside a bigger island is the islet).
const isleOf = (shapes, p) => { let best = null, ba = Infinity; for (const s of shapes || []) for (const r of s.rings || []) if (r.length >= 8 && inRing(r, p) && area(r) < ba) { ba = area(r); best = s; } return best; };
const kmOff = (s, p) => { if ((s.rings || []).some(r => r.length >= 8 && inRing(r, p))) return 0; const kx = 111.32 * Math.cos(p.lat * Math.PI / 180), ky = 110.57; let best = Infinity;
  for (const r of s.rings || []) for (let i = 0; i + 3 < r.length + 2; i += 2) { const j = (i + 2) % r.length, ax = (r[i + 1] - p.lng) * kx, ay = (r[i] - p.lat) * ky, bx = (r[j + 1] - p.lng) * kx, by = (r[j] - p.lat) * ky, dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / l)) : 0; best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy)); }
  return best; };
// On no outline, within 100 m of an island's (the nearest): on that island (a pier stands at the water's edge).
const isleNear = (shapes, p) => isleOf(shapes, p) || (shapes || []).map(s => ({ s, k: kmOff(s, p) })).filter(y => y.k <= 0.1).sort((a, b) => a.k - b.k).map(y => y.s)[0] || null;
const median = xs => xs.slice().sort((a, b) => a - b)[xs.length >> 1];
// A ship pier or terminal by what the map calls it: a cruise one, or a terminal, berth, wharf, pier, dock or quay that is
// no ferry's and no cargo or air terminal's.
const shipPier = x => fin(x.lat) && fin(x.lng) && (x.cruise === true || /cruise|terminal|berth|wharf|pier|dock|quay/i.test(String(x.name || '') + ' ' + String(x.kind || ''))) && !/ferr(y|ies)|cargo|carga|freight|container|air ?port|a[eé]rea/i.test(String(x.name || ''));
function readAcross(key, pier, sites) {
  const P = PL[key], I = P && P.islands; if (!I || !Array.isArray(I.shapes) || !pier || !fin(pier.lat)) return '';
  const sh = isleNear(I.shapes, pier); if (!sh || sh.walk !== false || sh.id === I.centreShape) return '';
  const ss = (sites || []).filter(s => fin(s.lat) && fin(s.lng)); if (!ss.length) return '';
  const mid = { lat: median(ss.map(s => +s.lat)), lng: median(ss.map(s => +s.lng)) }; if (kmOff(sh, mid) <= 0.3) return '';
  return [].concat(P.ports || [], P.piers || []).some(x => shipPier(x) && isleNear(I.shapes, x) === sh) ? '' : (sh.name || 'an island'); }
// A name that says ships tie up there (rule R-07, E194, written apart from the app's): cruise or passengers, a ship
// station, a pier, wharf, quay, berth, dock, jetty, landing or mole, in the languages the guides have.
const words = n => String(n || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const PIER_W = new Set(['pier', 'piers', 'wharf', 'wharves', 'quay', 'quays', 'berth', 'berths', 'dock', 'docks', 'jetty', 'jetties', 'landing', 'mole', 'moles', 'molo', 'moll', 'muelle', 'quai', 'kai', 'kade', 'kaj', 'gat', 'iskele', 'anleger', 'brygga', 'cais', 'banchina', 'pontile', 'embarcadero']);
const SHIP_W = /^(cruise|crucero|croisi[eè]re|crocier[ae]|kreuzfahrt|cruzeiro|kruvazi|passenger|pasajeros|passagers|passeggeri|passagier|putni[cč]k|landungsbr)/;
const pierWord = n => /stazione marittima|estaci[oó]n mar[ií]tima|gare maritime|terminal mar[ií]timo/i.test(String(n || '')) || words(n).some(w => PIER_W.has(w) || SHIP_W.test(w));
// A place no ship ties up at, by its name (rule R-07, written apart from the app's): a road, a shop or an office by the
// name's last word or an office by its first words, with no word for a pier (E194: a road named for the cruise centre is
// still a road); an airport or an air terminal, a cargo or container terminal, a seaplane base, never one named for
// cruises. The kind's own word, or ''.
const ROAD_W = new Set(['road', 'street', 'avenue', 'boulevard', 'highway', 'parkway', 'lane', 'drive']), SHOP_W = new Set(['shop', 'shops', 'store', 'boutique', 'souvenir', 'souvenirs', 'mall', 'outlet']);
const OFFICE_START = /^(captain of the port|harbou?r ?master|port authority|customs|coast ?guard)\b/i;
const readNotPier = n => { n = String(n || '').trim(); const w = words(n).slice(-1)[0] || '';
  if (ROAD_W.has(w)) return 'road'; if (SHOP_W.has(w)) return 'shop'; if ((OFFICE_START.test(n) || w === 'office' || w === 'authority') && !pierWord(n)) return 'office';
  if (/cruise/i.test(n)) return '';
  return /\bsea ?planes?\b/i.test(n) ? 'seaplane' : /\b(cargo|carga|freight|container)\b/i.test(n) ? 'cargo' : /\b(air ?ports?|aeroporto|aeropuerto|a[eé]roport|a[eé]rea|aerial)\b/i.test(n) ? 'air' : ''; };
// The app's own written guides (src/data.js and src/cities1-4.js, read as the shared loader reads them): the places they
// are filed under, and the cruise terminals they list.
const keyOf = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); // as main.js keyOf
const OWN = (() => { const code = ['data', 'cities1', 'cities2', 'cities3', 'cities4'].map(f => fs.readFileSync(path.join(ROOT, 'src', f + '.js'), 'utf8')).join('\n;\n');
  const got = vm.runInNewContext(code + '\n;BUILTIN_CITIES.map(([c, keys]) => ({ c, keys }))', {}), keys = new Set(), piers = [];
  for (const { c, keys: ks } of got) { for (const k of [...ks, keyOf(c.city)]) keys.add(k); for (const g of (c.starts || {}).cruise || []) if (fin(g.lat) && fin(g.lng)) piers.push(g); }
  return { keys, piers }; })();
// What says ships tie up at a listed pier (E194), or '' for nothing: one of the app's own written guides (filed under the
// day's place, or a cruise terminal one lists by the same name within 150 m), its name, the map's kind for it, or a ship
// pier the place file maps within 150 m (never a place no ship ties up at by its name).
const kmTo = (a, b) => Math.hypot((+a.lat - +b.lat) * 110.57, (+a.lng - +b.lng) * 111.32 * Math.cos(+a.lat * Math.PI / 180));
const BERTH_KINDS = new Set(['pier', 'dock', 'wharf', 'quay', 'berth', 'cruise_terminal', 'ferry_terminal']);
const SAYS = { 'own guide': "the app's own guide for the place", 'own terminal': "one of the app's own guides (a cruise terminal it lists)", name: 'its name', 'ferry name': "its name (a ferry's terminal, on a ferry's day)", kind: "the map's kind for it", 'place file': 'the place file (a ship pier within 150 m)' };
// On a day off or onto a ferry, a ferry's terminal by its name says so too.
const FERRY_W = /^(ferry|ferries|f[äa]hr|f[äa]rj|f(æ|ae)rge|ferje|lautta|traghett|feribot|transbordador)/;
function readBerth(key, x, ferry) {
  if (OWN.keys.has(key)) return 'own guide'; if (!x || readNotPier(x.name)) return '';
  if (fin(x.lat) && fin(x.lng) && OWN.piers.some(g => keyOf(g.name) === keyOf(x.name) && kmTo(g, x) <= 0.15)) return 'own terminal';
  if (pierWord(x.name)) return 'name'; if (ferry && words(x.name).some(w => FERRY_W.test(w))) return 'ferry name'; if (BERTH_KINDS.has(String(x.kind || ''))) return 'kind';
  const P = PL[key]; return P && fin(x.lat) && fin(x.lng) && [].concat(P.ports || [], P.piers || []).some(y => y && y.cruise === true && fin(y.lat) && fin(y.lng) && !readNotPier(y.name) && kmTo(y, x) <= 0.15) ? 'place file' : ''; }
// ---- The page ----
const SEED = seed => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  if (seed) { ls.setItem('b2:wayside.trip2', seed.trip); ls.setItem('b2:wayside.cities', seed.cities); }
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const res = [], NT = []; const RAN = { across: 0, other: 0, named: 0, listed: 0, terminal: 0, notPier: 0, listedNP: 0, ownAcross: 0, ownSearch: 0, ownTap: 0, noBerth: 0, listedNB: 0, nbKind: 0, nbPlace: 0, nbFerry: 0, switched: 0 };
const check = (name, ok, why) => { res.push({ name, ok }); if (!ok || process.env.VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };
const settle = async p => { for (let w = 0; w < 80 && await p.evaluate(() => window.__kairouteFitPending && window.__kairouteFitPending()).catch(() => false); w++) await p.waitForTimeout(100); await p.waitForTimeout(250); };
const ready = async p => { for (let w = 0; w < 60; w++) { if (await p.evaluate(() => !!(window.__kairouteDays && window.__kairouteDays().length && window.__kairoutePierAcross)).catch(() => false)) return true; await p.waitForTimeout(100); } return false; };
const HELPER = 'https://kairoute-ai.rickgilson.workers.dev';
// A trip as the app keeps it (the shared loader, E181), changed by edit(t) when given. With find, the map search the day's
// pier form asks (/findplace) answers with those places, and nothing else of the helper's answers.
async function openTrip(browser, url, name, opt = {}) {
  const ctx = await browser.newContext(PHONE), t = savedTrip(opt.trip || name, { id: 'pier-' + name });
  if (opt.edit) opt.edit(t);
  await ctx.addInitScript(SEED, { trip: JSON.stringify(t.trip), cities: JSON.stringify(t.cities) });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => { const u = new URL(r.request().url()), H = { 'access-control-allow-origin': '*' };
    if (opt.find && u.origin === HELPER && u.pathname === '/status') return r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: '{"ok":true,"on":false}' });
    if (opt.find && u.origin === HELPER && u.pathname === '/findplace') return r.fulfill({ status: 200, contentType: 'application/json', headers: H, body: JSON.stringify({ places: opt.find }) });
    return r.fulfill({ status: 503, body: '' }); });
  if (opt.find) await p.route(u => /\/ai\.json$/.test(String(u)), r => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ url: HELPER }) }));
  await p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); // before every test trip
  await p.goto(url); await ready(p); await p.waitForTimeout(600);
  for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
  return { ctx, p, errs, t };
}
// The day as the page shows it: the app's own reading of each listed pier, the pier the day starts from, its error, the
// Day plan (the pier form and what it says, the timeline, the choices), the rides and the countdown.
async function readDay(p, i) {
  await p.evaluate(k => { window.__kairouteGo('day', k); window.__kairouteGo('plan'); }, i); await settle(p);
  return p.evaluate(k => { const tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '', form = document.getElementById('pierform'), main = document.querySelector('main');
    const err = window.__kairoutePortTest ? window.__kairoutePortTest(k, {}) : null, a = window.__kairouteLiveTest && window.__kairouteLiveTest.alarm(k);
    // The day's note that it is planned from another listed pier than the first (E194 review), and the page without it.
    const sw = [...document.querySelectorAll('main .sub')].map(tx).filter(t => /^Planned from /.test(t)); let rest = tx(main); sw.forEach(t => { rest = rest.split(t).join(' '); });
    return { listed: window.__kairoutePierAcross(k), err: err && err.error || '', form: !!form, formText: tx(form), main: tx(main).slice(0, 4000), sw, rest,
      tl: [...document.querySelectorAll('.timeline .tl')].map(tx).slice(0, 4), tlLast: tx([...document.querySelectorAll('.timeline .tl')].pop()), choices: [...document.querySelectorAll('[data-act="pointpick"]')].map(tx),
      legs: (window.__kairouteLegs(k) || []).length, leaveBy: !!(a && (a.leaveBy != null || a.goBy != null)) }; }, i); }
const ACROSS_SAID = /across the water from/, NP_SAID = /where no ship ties up/, NB_SAID = /doesn't name a pier, quay, berth or (cruise|ferry) or passenger terminal/;
// Nothing picked yet and the day planned from another listed pier than the first: the Day plan says so, naming the
// first and why it isn't used, and Edit this day shows the pier the plan uses with the same reason, never the first one
// (Dec 30, the E194 review: the switch was said nowhere). Left as it is, Edit this day picks nothing: the day still says it.
async function readEdit(p, i) {
  await p.evaluate(k => { window.__kairouteGo('day', k); window.__kairouteGo('trip'); }, i); await settle(p);
  return p.evaluate(() => { const s = document.getElementById('f-point'), tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
    return { has: !!s, sel: s && s.selectedOptions[0] ? tx(s.selectedOptions[0]) : '', ask: s ? s.dataset.ask || '' : '', hint: s && s.parentElement ? tx(s.parentElement.querySelector('.hint')) : '' }; }); }
async function switchSaid(p, i, R, used, first, why, planned) {
  const bad = [], n = R.sw.find(t => t.startsWith(`Planned from ${used}.`));
  if (!n) bad.push(`the day does not say it is planned from ${used} and not from ${first}, listed first (${R.sw.join(' | ').slice(0, 160) || 'no such note'})`);
  else if (!n.includes(first) || !why.test(n)) bad.push(`the day's note names another pier or reason: "${n.slice(0, 200)}"`);
  const E = await readEdit(p, i);
  if (!E.has) bad.push('Edit this day has no pier to choose');
  else if (!E.ask) { if (E.sel !== used) bad.push(`Edit this day shows ${E.sel || 'no pier'} as the day's pier while the plan uses ${used}`);
    if (!E.hint.includes(first) || !why.test(E.hint)) bad.push(`Edit this day doesn't say why ${first} isn't used ("${E.hint.slice(0, 160)}")`); }
  await p.locator('.tab[data-view="plan"]').first().click(); await settle(p); const R3 = await readDay(p, i);
  if (!R3.sw.some(t => t.startsWith(`Planned from ${used}.`)) || !planned(R3)) bad.push(`left as it is, Edit this day changed the day: ${R3.sw.length ? 'its note now reads "' + R3.sw[0].slice(0, 120) + '"' : 'it no longer says why ' + first + " isn't used"}${planned(R3) ? '' : `, and it is not planned from ${used}`}`);
  RAN.switched++; return bad; }
// A day off or onto a ferry is asked for its terminal in a ferry's words (E194); every other ship day where the ship docks.
// Wrong words for the day: a ship's or its cruise papers on a ferry's day, the way back on a day that has none.
const ferryDay = d => /^(arrival|departure)$/.test(d.type) && d.mode === 'ferry', ASKS = d => ferryDay(d) ? /Which ferry terminal\?/ : /Where does your ship dock\?/;
const wrongWords = (d, t) => { const w = []; if (ferryDay(d) && /your ship\b|cruise documents|Where does your ship dock/.test(t)) w.push("a ship's words on a ferry's day");
  if (d.type !== 'port' && /time to head back/.test(t)) w.push('the way back on a day with none'); return w.join(' and '); };
// A: every ship day of a saved trip, the check's reading against the app's, and the page.
async function partA(browser, url, name, out, opt = {}) {
  const raw = JSON.parse(fs.readFileSync(path.join(CORPUS, name + '.json'), 'utf8')), o = await openTrip(browser, url, name), days = await o.p.evaluate(() => window.__kairouteDays());
  const found = [];
  for (let i = 0; i < days.length; i++) { const d = raw.days[i], ship = d && (/^(port|embark)$/.test(d.type) || (/^(arrival|departure)$/.test(d.type) && (d.mode === 'ship' || d.mode === 'ferry')));
    if (!ship || !d.point || !fin(d.point.lat)) continue;
    const c = raw.cities[d.city] || {}, want = readAcross(d.city, d.point, c.sites), at = `${name} day ${i + 1} (${d.point.name})`, R = await readDay(o.p, i);
    const mine = (R.listed || []).find(x => x.name === d.point.name);
    if (!mine) { out.push(`${at}: the app lists no pier by that name for the day (${JSON.stringify(R.listed).slice(0, 120)})`); continue; }
    if ((mine.across || '') !== want) out.push(`${at}: the app reads the pier as ${mine.across ? `across the water on ${mine.across}` : 'not across the water'}, this check as ${want ? `across the water on ${want}` : 'not across'}`);
    const np = readNotPier(d.point.name);
    if (!!(mine.notPier || '') !== !!np || (np && !String(mine.notPier).includes(np))) out.push(`${at}: the app reads the pier by its name as ${mine.notPier ? mine.notPier : 'a pier'}, this check as ${np ? `no pier (${np})` : 'a pier'}`);
    // What says ships tie up there, as this check reads it (E194), from the pier as the trip lists it (its map kind).
    const sc = (o.t.cities || {})[d.city] || {}, me = ((sc.starts || {}).cruise || []).find(x => x && x.name === d.point.name) || d.point, by = readBerth(d.city, me, ferryDay(d)), nb = !me.unknown && !np && !by;
    const ww = wrongWords(d, R.formText + ' ' + R.err); if (ww) out.push(`${at}: the day says ${ww}: "${(R.err || R.formText).slice(0, 160)}"`);
    if (!!mine.noBerth !== nb) out.push(`${at}: the app reads the pier as one ${mine.noBerth ? 'nothing' : 'something'} says ships tie up at, this check as ${nb ? 'one nothing says ships tie up at' : np ? 'no pier by its name' : me.unknown ? 'placed on a guess' : `one ${SAYS[by]} says ships tie up at`}`);
    if (want) { RAN.across++; found.push({ i, d, want, kind: 'across' });
      if (!R.form || !R.formText.includes(d.point.name) || !R.formText.includes(want) || !ACROSS_SAID.test(R.formText)) out.push(`${at}: across the water on ${want}, the Day plan does not say why (${R.form ? 'its pier form says: ' + R.formText.slice(0, 160) : 'no pier form: ' + R.main.slice(0, 160)})`);
      if (!ASKS(d).test(R.formText)) out.push(`${at}: across the water on ${want}, the day does not ask where the ${ferryDay(d) ? 'ferry' : 'ship'} docks`);
      if (R.tl.length || R.legs || R.leaveBy) out.push(`${at}: across the water on ${want}, the day is planned from it (${R.tl.length} timeline rows, ${R.legs} rides, ${R.leaveBy ? 'a time to leave by' : 'no time to leave by'})`);
      if (!R.err.includes(want) || !ACROSS_SAID.test(R.err)) out.push(`${at}: the day's own error names another reason: "${R.err.slice(0, 140)}"`);
      if (R.choices.some(t => t.includes(d.point.name))) out.push(`${at}: the pier across the water is offered as a choice`); }
    else if (np) { RAN.notPier++; found.push({ i, d, np, c, kind: 'np' });
      if (!R.form || !R.formText.includes(d.point.name) || !R.formText.includes(np) || !NP_SAID.test(R.formText)) out.push(`${at}: by its name no pier (${np}), the Day plan does not say why (${R.form ? 'its pier form says: ' + R.formText.slice(0, 160) : 'no pier form: ' + R.main.slice(0, 160)})`);
      if (!ASKS(d).test(R.formText)) out.push(`${at}: by its name no pier (${np}), the day does not ask where the ${ferryDay(d) ? 'ferry' : 'ship'} docks`);
      if (R.tl.length || R.legs || R.leaveBy) out.push(`${at}: by its name no pier (${np}), the day is planned from it (${R.tl.length} timeline rows, ${R.legs} rides, ${R.leaveBy ? 'a time to leave by' : 'no time to leave by'})`);
      if (!R.err.includes(d.point.name) || !NP_SAID.test(R.err)) out.push(`${at}: by its name no pier (${np}), the day's own error names another reason: "${R.err.slice(0, 140)}"`);
      if (R.choices.some(t => t.includes(d.point.name))) out.push(`${at}: the pier that is no pier is offered as a choice`); }
    else if (nb) { RAN.noBerth++; found.push({ i, d, c, kind: 'nb' });
      if (!R.form || !R.formText.includes(d.point.name) || !NB_SAID.test(R.formText)) out.push(`${at}: nothing says ships tie up there, the Day plan does not say why (${R.form ? 'its pier form says: ' + R.formText.slice(0, 160) : 'no pier form: ' + R.main.slice(0, 160)})`);
      if (!ASKS(d).test(R.formText)) out.push(`${at}: nothing says ships tie up there, the day does not ask where the ${ferryDay(d) ? 'ferry' : 'ship'} docks`);
      if (R.tl.length || R.legs || R.leaveBy) out.push(`${at}: nothing says ships tie up there, the day is planned from it (${R.tl.length} timeline rows, ${R.legs} rides, ${R.leaveBy ? 'a time to leave by' : 'no time to leave by'})`);
      if (!R.err.includes(d.point.name) || !NB_SAID.test(R.err)) out.push(`${at}: nothing says ships tie up there, the day's own error names another reason: "${R.err.slice(0, 140)}"`);
      if (R.choices.some(t => t.includes(d.point.name))) out.push(`${at}: the pier nothing says ships tie up at is offered as a choice`); }
    else { RAN.other++; if (NB_SAID.test(R.formText) || NB_SAID.test(R.err)) out.push(`${at}: the day says nothing says ships tie up at its pier, which this check does not read (${(R.formText || R.err).slice(0, 140)})`);
      if (ACROSS_SAID.test(R.formText) || ACROSS_SAID.test(R.err)) out.push(`${at}: the day says its pier is across the water, which this check does not read (${(R.formText || R.err).slice(0, 140)})`);
      if (NP_SAID.test(R.formText) || NP_SAID.test(R.err)) out.push(`${at}: the day says its pier is no pier, which this check does not read (${(R.formText || R.err).slice(0, 140)})`); } }
  if (o.errs.length) out.push(`${name}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close();
  return found; }
// The map's own pier on the other side for a day across the water: the nearest ship pier or terminal in the place file
// that stands on no island the check reads as across, with no part of a ferry's name ("Dubrovnik", the Gruz terminal).
function otherPier(key, pier) { const P = PL[key]; return [].concat(P.ports || [], P.piers || []).filter(x => fin(x.lat) && !readAcross(key, x, [pier]) && !isleNear(P.islands.shapes, x) && !/ferr(y|ies)|cargo/i.test(String(x.name || '')))
  .map(x => ({ x, km: Math.hypot((+x.lat - pier.lat) * 110.57, (+x.lng - pier.lng) * 111.32 * Math.cos(pier.lat * Math.PI / 180)) })).sort((a, b) => a.km - b.km).map(a => a.x)[0] || null; }
// B: the pier named on the day's own form.
async function partB(browser, url, name, F, out) {
  const at = `${name} day ${F.i + 1} (named on the form)`, near = otherPier(F.d.city, F.d.point); if (!near) { NT.push(`${at}: no pier off the island in the place file, so naming one is not tested`); return; }
  const named = { name: 'Cruise terminal ' + near.name, lat: +near.lat, lng: +near.lng, kind: 'ferry_terminal' };
  const o = await openTrip(browser, url, name, { find: [named] }); await readDay(o.p, F.i);
  await o.p.fill('#pier-name', near.name).catch(() => {}); await o.p.locator('[data-act="piersearch"]').first().click().catch(() => {});
  for (let w = 0; w < 40 && !(await o.p.locator('[data-pierpick]').count().catch(() => 0)); w++) await o.p.waitForTimeout(100);
  if (!(await o.p.locator('[data-pierpick]').count())) { out.push(`${at}: the map search on the day's form offers nothing to pick (${(await o.p.evaluate(() => (document.getElementById('pierform') || {}).innerText || '')).slice(0, 160)})`); await o.ctx.close(); return; }
  await o.p.locator('[data-pierpick]').first().click(); await o.p.waitForTimeout(1200); const R = await readDay(o.p, F.i); RAN.named++;
  if (!R.tl.length || !R.legs) out.push(`${at}: with the pier named, the day is still not planned (${R.main.slice(0, 160)})`);
  else if (!R.tl[0].includes(named.name)) out.push(`${at}: with the pier named, the day starts from something else: ${R.tl[0].slice(0, 120)}`);
  if (ACROSS_SAID.test(R.main) || R.form) out.push(`${at}: with the pier named on the mainland, the day still says its pier is across the water or asks again`);
  if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); }
// C: the map's pier on the mainland listed after the one across. As saved (the one across picked), the day asks again
// with the one on the mainland as one tap, never the one across, and that tap plans it; with nothing picked yet, the day
// is planned from the one on the mainland.
async function partC(browser, url, name, F, out) {
  const at = `${name} day ${F.i + 1} (a pier on the mainland listed too)`, near = otherPier(F.d.city, F.d.point); if (!near) { NT.push(`${at}: no pier off the island in the place file, so a second listed pier is not tested`); return; }
  const second = { name: 'Cruise terminal ' + near.name, lat: +near.lat, lng: +near.lng };
  // The pier across the water keeps the map's kind for a pier (as a newer map search saves it), so only its being across
  // the water keeps it out, never that nothing says ships tie up there (E194).
  const add = t => { for (const c of Object.values(t.cities || {})) if (c && c.starts && Array.isArray(c.starts.cruise) && c.starts.cruise.some(x => x.name === F.d.point.name)) {
    c.starts.cruise = c.starts.cruise.map(x => x.name === F.d.point.name ? Object.assign({}, x, { kind: 'pier' }) : x); c.starts.cruise.push(second); } };
  { const o = await openTrip(browser, url, name, { edit: add }), R = await readDay(o.p, F.i); RAN.listed++;
    if (!(R.listed || []).some(x => x.name === second.name)) out.push(`${at}: the second pier did not reach the app's list (${JSON.stringify(R.listed).slice(0, 120)})`);
    else if (R.choices.some(t => t.includes(F.d.point.name))) out.push(`${at}: the pier across the water is offered as a choice (${R.choices.join(' | ').slice(0, 140)})`);
    else if (!R.choices.some(t => t.includes(second.name))) out.push(`${at}: picked before, the pier across the water is asked about again with no pier on the mainland to tap (${R.choices.join(' | ') || (R.formText || R.main).slice(0, 140)})`);
    else { await o.p.locator('[data-act="pointpick"]').filter({ hasText: second.name }).first().click(); await o.p.waitForTimeout(1200); const R2 = await readDay(o.p, F.i);
      if (!R2.tl.length || !R2.tl[0].includes(second.name)) out.push(`${at}: the pier on the mainland tapped, the day is not planned from it (${R2.tl.length ? 'it starts: ' + R2.tl[0].slice(0, 100) : (R2.err || R2.main).slice(0, 160)})`);
      if (ACROSS_SAID.test(R2.main)) out.push(`${at}: the pier on the mainland tapped, the day still says its pier is across the water`); }
    if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); }
  { const o = await openTrip(browser, url, name, { edit: t => { add(t); const x = t.trip.days[F.i]; delete x.pointPicked; x.pointIdx = 0; } }), R = await readDay(o.p, F.i);
    if (!R.tl.length || !R.tl[0].includes(second.name)) out.push(`${at}, nothing picked yet: the day is not planned from the pier on the mainland (${R.tl.length ? 'it starts: ' + R.tl[0].slice(0, 100) : (R.err || R.formText || R.main).slice(0, 160)})`);
    else for (const b of await switchSaid(o.p, F.i, R, second.name, F.d.point.name, ACROSS_SAID, R3 => !!R3.tl.length && R3.tl[0].includes(second.name))) out.push(`${at}, nothing picked yet: ${b}`);
    if (R.choices.some(t => t.includes(F.d.point.name)) || ACROSS_SAID.test(R.rest)) out.push(`${at}, nothing picked yet: the day asks about the pier across the water`);
    if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); } }
// E: a pier the map has for the place listed after one that is no pier by its name (the nearest that is no ferry's and
// is a pier by its name; where the place file maps none, a stand-in at the same point whose name says ships tie up
// there). As saved (the first one picked), the day asks again with it as one tap, never the one that is no pier, and that
// tap plans it; with nothing picked yet, the day is planned from it.
function otherNP(key, pier) { const P = PL[key]; if (!P) return null; return [].concat(P.ports || [], P.piers || []).filter(x => fin(x.lat) && fin(x.lng) && !readNotPier(x.name) && !/ferr(y|ies)/i.test(String(x.name || '')))
  .map(x => ({ x, km: Math.hypot((+x.lat - pier.lat) * 110.57, (+x.lng - pier.lng) * 111.32 * Math.cos(pier.lat * Math.PI / 180)) })).sort((a, b) => a.km - b.km).map(a => a.x)[0] || null; }
async function partE(browser, url, name, F, out) {
  // The second pier is the place file's nearest other pier; with none there, a stand-in at the first one's own point whose
  // name says ships tie up there (Dec 30, E194: the Grand Turk test trip's pier is a road and its place file maps no pier),
  // since what this part tests is the app's choice among the trip's listed piers, not where the second one is.
  const near = otherNP(F.d.city, F.d.point), town = townOf(F.c || {}, F.d.city);
  const second = near ? { name: 'Cruise terminal ' + near.name, lat: +near.lat, lng: +near.lng } : { name: `${town} ${ferryDay(F.d) ? 'ferry' : 'cruise'} pier`, lat: +F.d.point.lat, lng: +F.d.point.lng };
  const at = `${name} day ${F.i + 1} (a pier listed after one that is no pier${near ? '' : `; the place file maps no other pier, so a stand-in, ${second.name}, at the same point`})`;
  if (!near && (readNotPier(second.name) || !readBerth(F.d.city, second, ferryDay(F.d)))) { NT.push(`${at}: this check reads ${second.name} as ${readNotPier(second.name) || readBerth(F.d.city, second, ferryDay(F.d)) || 'nothing'}, so a second listed pier is not tested`); return; }
  const add = t => { for (const c of Object.values(t.cities || {})) if (c && c.starts && Array.isArray(c.starts.cruise) && c.starts.cruise.some(x => x.name === F.d.point.name)) c.starts.cruise.push(second); };
  { const o = await openTrip(browser, url, name, { edit: add }), R = await readDay(o.p, F.i); RAN.listedNP++;
    if (!(R.listed || []).some(x => x.name === second.name)) out.push(`${at}: the second pier did not reach the app's list (${JSON.stringify(R.listed).slice(0, 120)})`);
    else if (R.choices.some(t => t.includes(F.d.point.name))) out.push(`${at}: the pier that is no pier is offered as a choice (${R.choices.join(' | ').slice(0, 140)})`);
    else if (!R.choices.some(t => t.includes(second.name))) out.push(`${at}: picked before, the pier that is no pier is asked about again with no other pier to tap (${R.choices.join(' | ') || (R.formText || R.main).slice(0, 140)})`);
    else { await o.p.locator('[data-act="pointpick"]').filter({ hasText: second.name }).first().click(); await o.p.waitForTimeout(1200); const R2 = await readDay(o.p, F.i);
      if (!R2.tl.length || !R2.tl[0].includes(second.name)) out.push(`${at}: the other pier tapped, the day is not planned from it (${R2.tl.length ? 'it starts: ' + R2.tl[0].slice(0, 100) : (R2.err || R2.main).slice(0, 160)})`);
      if (NP_SAID.test(R2.main)) out.push(`${at}: the other pier tapped, the day still says its pier is no pier`); }
    if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); }
  { const o = await openTrip(browser, url, name, { edit: t => { add(t); const x = t.trip.days[F.i]; delete x.pointPicked; x.pointIdx = 0; } }), R = await readDay(o.p, F.i);
    if (!R.tl.length || !R.tl[0].includes(second.name)) out.push(`${at}, nothing picked yet: the day is not planned from the other pier (${R.tl.length ? 'it starts: ' + R.tl[0].slice(0, 100) : (R.err || R.formText || R.main).slice(0, 160)})`);
    else for (const b of await switchSaid(o.p, F.i, R, second.name, F.d.point.name, NP_SAID, R3 => !!R3.tl.length && R3.tl[0].includes(second.name))) out.push(`${at}, nothing picked yet: ${b}`);
    if (R.choices.some(t => t.includes(F.d.point.name)) || NP_SAID.test(R.rest)) out.push(`${at}, nothing picked yet: the day asks about the pier that is no pier`);
    if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); } }
// F: a pier the traveler named across the water. The piers the place file maps that this check reads as across the water
// from a ship day's sights, one a day: one just off an island's outline first, and never one that is no pier by its name.
function namedAcross(name) {
  const raw = JSON.parse(fs.readFileSync(path.join(CORPUS, name + '.json'), 'utf8')), out = [];
  raw.days.forEach((d, i) => { const ship = d && (/^(port|embark)$/.test(d.type) || (/^(arrival|departure)$/.test(d.type) && d.mode === 'ship')); if (!ship || !d.point || !fin(d.point.lat) || !PL[d.city]) return;
    const P = PL[d.city], c = raw.cities[d.city] || {}, all = [].concat(P.ports || [], P.piers || []).filter(x => fin(x.lat) && fin(x.lng) && !readNotPier(x.name)).map(x => ({ x, isle: readAcross(d.city, x, c.sites) })).filter(y => y.isle);
    const pick = all.find(y => !isleOf(P.islands.shapes, y.x)) || all[0];
    if (pick) out.push({ i, d, sites: c.sites, cand: pick.x, isle: pick.isle, off: !isleOf(P.islands.shapes, pick.x), town: String(c.city || c.name || d.city).split(/[,(]/)[0].trim(), kind: 'named' }); });
  return out; }
async function partF(browser, url, name, F, out) {
  const N = `${F.cand.name}, ${F.town}`, at = `${name} day ${F.i + 1} (named: ${N}, ${F.off ? 'just off' : 'on'} ${F.isle})`;
  const named = { name: N, lat: +(+F.cand.lat).toFixed(5), lng: +(+F.cand.lng).toFixed(5) }; // as the day's form keeps a pick
  const ownOk = !readAcross(F.d.city, F.d.point, F.sites) && !readNotPier(F.d.point.name), near = otherPier(F.d.city, F.cand) || (ownOk ? F.d.point : null);
  const land = near ? { name: 'Cruise terminal ' + near.name, lat: +near.lat, lng: +near.lng, kind: 'ferry_terminal' } : null;
  const o = await openTrip(browser, url, name, { find: [Object.assign({ kind: 'ferry_terminal' }, named)].concat(land ? [land] : []), edit: t => { t.trip.days[F.i].pier = Object.assign({}, named); } });
  const R = await readDay(o.p, F.i); RAN.ownAcross++;
  if (R.tl.length || R.legs || R.leaveBy) out.push(`${at}: the pier named across the water, the day is planned from it (${R.tl.length} timeline rows, ${R.legs} rides, ${R.leaveBy ? 'a time to leave by' : 'no time to leave by'}${R.tl[0] ? ': ' + R.tl[0].slice(0, 90) : ''})`);
  if (!R.err.includes(N) || !R.err.includes(F.isle) || !ACROSS_SAID.test(R.err)) out.push(`${at}: the day's own error names another reason: "${R.err.slice(0, 160)}"`);
  else if (!/the pier you named/.test(R.err)) out.push(`${at}: the day does not say it is the pier you named: "${R.err.slice(0, 160)}"`);
  if (!R.main.includes(N) || !R.main.includes(F.isle) || !ACROSS_SAID.test(R.main)) out.push(`${at}: the Day plan does not say why (${R.main.slice(0, 160)})`);
  if (!/Where does your ship dock/.test(R.formText)) out.push(`${at}: the day does not ask where the ship docks`);
  if (R.choices.some(t => t.includes(N))) out.push(`${at}: the pier named across the water is offered as a choice`);
  if (ownOk && !R.choices.some(t => t.includes(F.d.point.name))) out.push(`${at}: no listed pier to tap: the trip's own ${F.d.point.name} is not offered (${R.choices.join(' | ') || 'no choices'})`);
  // The map search on the day's form, answering with the pier across the water (and with one on the mainland).
  if (!R.form) out.push(`${at}: no pier form to search from`);
  else { await o.p.fill('#pier-name', F.cand.name).catch(() => {}); await o.p.locator('[data-act="piersearch"]').first().click().catch(() => {});
    for (let w = 0; w < 50; w++) { const st = await o.p.evaluate(() => { const f = document.getElementById('pierform'), b = f && f.querySelector('[data-act="piersearch"]'); return f ? { busy: !!(b && b.disabled), picks: f.querySelectorAll('[data-pierpick]').length, said: f.querySelectorAll('.banner.warn').length } : null; }).catch(() => null);
      if (st && !st.busy && (st.picks || st.said > (R.formText && /across the water from/.test(R.formText) ? 1 : 0))) break; await o.p.waitForTimeout(100); }
    const S = await o.p.evaluate(() => { const f = document.getElementById('pierform'), tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : ''; return { said: f ? [...f.querySelectorAll('.banner.warn')].map(tx) : [], picks: f ? [...f.querySelectorAll('[data-pierpick]')].map(tx) : [] }; }); RAN.ownSearch++;
    if (S.picks.some(t => t.includes(N))) out.push(`${at}: the map search offers the pier across the water as a pick (${S.picks.join(' | ').slice(0, 160)})`);
    if (!S.said.some(t => t.includes(N) && t.includes(F.isle) && ACROSS_SAID.test(t) && /isn't offered/.test(t))) out.push(`${at}: the map search leaves the pier across the water out and does not say why (${S.said.join(' | ').slice(0, 200) || 'nothing said'})`);
    if (land && !S.picks.some(t => t.includes(land.name))) out.push(`${at}: the map search does not offer the pier on the mainland it answered with too (${S.picks.join(' | ') || S.said.join(' | ').slice(0, 160)})`); }
  // The trip's own pier tapped: the day is planned from it.
  if (ownOk && R.choices.some(t => t.includes(F.d.point.name))) { await readDay(o.p, F.i); await o.p.locator('[data-act="pointpick"]').filter({ hasText: F.d.point.name }).first().click(); await o.p.waitForTimeout(1200); const R2 = await readDay(o.p, F.i); RAN.ownTap++;
    if (!R2.tl.length || !R2.legs || !R2.tl[0].includes(F.d.point.name)) out.push(`${at}: the trip's own pier tapped, the day is not planned from it (${R2.tl.length ? 'it starts: ' + R2.tl[0].slice(0, 100) : (R2.err || R2.main).slice(0, 160)})`);
    if (ACROSS_SAID.test(R2.main)) out.push(`${at}: the trip's own pier tapped, the day still says its pier is across the water`); }
  if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); }
// G: a place something says ships tie up at, listed after a first pier nothing says ships tie up at (E194). On a day part
// A found: the same spot named for the town's seafront, with the map's kind for a pier (only that kind says ships tie up
// there). On a copy of the Juneau test trip whose pier is named as the whole port, "Port of Juneau" (as the older map
// search saved such names): the place file's ship pier nearest it, named for the town's seafront (only the place file
// says so). As saved (the first one picked), the day asks again with the second as one tap, never the first, and that
// tap plans it; with nothing picked yet, the day is planned from the second.
const townOf = (c, key) => { const s = String(c.city || c.name || key), m = /\(from ([^,)]+)/i.exec(s); return (m ? m[1] : s.split(/[,(]/)[0]).trim(); };
function seafrontG(F) { const fd = ferryDay(F.d), town = townOf(F.c || {}, F.d.city), want = fd ? 'ferry name' : 'kind';
  const second = fd ? { name: `${town} ferry terminal`, lat: +F.d.point.lat, lng: +F.d.point.lng } : { name: `${town} seafront`, lat: +F.d.point.lat, lng: +F.d.point.lng, kind: 'pier' };
  if (readNotPier(second.name) || readBerth(F.d.city, second, fd) !== want) return { nt: `${F.name} day ${F.i + 1}: this check reads ${second.name} as ${readNotPier(second.name) || readBerth(F.d.city, second, fd) || 'nothing'}, so a place only ${fd ? 'its name as a ferry terminal' : "the map's kind"} says ships tie up at is not tested there` };
  return { name: F.name, F: { i: F.i, d: F.d, was: F.d.point.name, first: { name: F.d.point.name }, second, ferry: fd, by: fd ? "only its name as a ferry's terminal says a ferry ties up at the second" : "only the map's kind says ships tie up at the second" } }; }
function juneauG() { const name = 'g11-juneau', raw = JSON.parse(fs.readFileSync(path.join(CORPUS, name + '.json'), 'utf8')), i = raw.days.findIndex(d => d && d.type === 'port' && d.point && fin(d.point.lat));
  if (i < 0) return { nt: `${name}: no port day with a pier, so a place only the place file says ships tie up at is not tested` };
  const d = raw.days[i], P = PL[d.city], c = raw.cities[d.city] || {}, town = townOf(c, d.city);
  const sp = P ? [].concat(P.ports || [], P.piers || []).filter(y => y && y.cruise === true && fin(y.lat) && fin(y.lng) && !readNotPier(y.name)).map(y => ({ y, k: kmTo(y, d.point) })).sort((a, b) => a.k - b.k)[0] : null;
  if (!sp) return { nt: `${name} day ${i + 1}: the place file maps no ship pier, so a place only the place file says ships tie up at is not tested` };
  const first = { name: `Port of ${town}`, lat: +d.point.lat, lng: +d.point.lng }, second = { name: `${town} seafront`, lat: +(+sp.y.lat).toFixed(6), lng: +(+sp.y.lng).toFixed(6) };
  if (readNotPier(first.name) || readBerth(d.city, first) || readNotPier(second.name) || readBerth(d.city, second) !== 'place file' || readAcross(d.city, first, c.sites) || readAcross(d.city, second, c.sites)) return { nt: `${name} day ${i + 1}: this check's own reading of ${first.name} or ${second.name} is not the one part G needs, so a place only the place file says ships tie up at is not tested` };
  return { name, F: { i, d, was: d.point.name, first, second, place: true, by: `only the place file says ships tie up at the second (its ${sp.y.name}, ${Math.round(sp.k * 1000)} m from the first)` } }; }
async function partG(browser, url, name, F, out) {
  const at = `${name} day ${F.i + 1} (${F.second.name} listed after ${F.first.name}: ${F.by})`;
  const edit = t => { for (const c of Object.values(t.cities || {})) if (c && c.starts && Array.isArray(c.starts.cruise) && c.starts.cruise.some(x => x && x.name === F.was)) {
    c.starts.cruise = c.starts.cruise.map(x => x && x.name === F.was ? Object.assign({}, x, { name: F.first.name }) : x); c.starts.cruise.push(Object.assign({}, F.second)); } };
  const from = R => !!R.tl.length && !!R.legs && (F.d.type === 'port' || F.d.type === 'arrival' ? R.tl[0].includes(F.second.name) : String(R.tlLast || '').includes(F.second.name)); // a boarding or leaving day ends there
  { const o = await openTrip(browser, url, name, { edit }), R = await readDay(o.p, F.i); RAN.listedNB++; if (F.place) RAN.nbPlace++; else if (F.ferry) RAN.nbFerry++; else RAN.nbKind++;
    const L = R.listed || [], one = L.find(x => x.name === F.first.name), two = L.find(x => x.name === F.second.name);
    if (!two) out.push(`${at}: the second pier did not reach the app's list (${JSON.stringify(L).slice(0, 160)})`);
    else if (two.noBerth) out.push(`${at}: the app reads ${F.second.name} as one nothing says ships tie up at`);
    if (!one || !one.noBerth) out.push(`${at}: the app does not read ${F.first.name} as one nothing says ships tie up at (${JSON.stringify(L).slice(0, 160)})`);
    if (R.choices.some(t => t.includes(F.first.name))) out.push(`${at}: the pier nothing says ships tie up at is offered as a choice (${R.choices.join(' | ').slice(0, 140)})`);
    else if (!R.choices.some(t => t.includes(F.second.name))) out.push(`${at}: picked before, the pier nothing says ships tie up at is asked about again with no other pier to tap (${R.choices.join(' | ') || (R.formText || R.main).slice(0, 140)})`);
    else { if (!R.err.includes(F.first.name) || !NB_SAID.test(R.err)) out.push(`${at}: asked again, the day's own error names another reason: "${R.err.slice(0, 140)}"`);
      if (R.tl.length || R.legs || R.leaveBy) out.push(`${at}: asked again, the day is planned all the same (${R.tl.length} timeline rows, ${R.legs} rides)`);
      await o.p.locator('[data-act="pointpick"]').filter({ hasText: F.second.name }).first().click(); await o.p.waitForTimeout(1200); const R2 = await readDay(o.p, F.i);
      if (!from(R2)) out.push(`${at}: ${F.second.name} tapped, the day is not planned from it (${R2.tl.length ? 'it starts: ' + R2.tl[0].slice(0, 100) : (R2.err || R2.main).slice(0, 160)})`);
      if (NB_SAID.test(R2.main) || NB_SAID.test(R2.err)) out.push(`${at}: ${F.second.name} tapped, the day still says nothing says ships tie up at its pier`); }
    if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); }
  { const o = await openTrip(browser, url, name, { edit: t => { edit(t); const x = t.trip.days[F.i]; delete x.pointPicked; x.pointIdx = 0; } }), R = await readDay(o.p, F.i);
    if (!from(R)) out.push(`${at}, nothing picked yet: the day is not planned from ${F.second.name} (${R.tl.length ? 'it starts: ' + R.tl[0].slice(0, 100) : (R.err || R.formText || R.main).slice(0, 160)})`);
    else for (const b of await switchSaid(o.p, F.i, R, F.second.name, F.first.name, NB_SAID, from)) out.push(`${at}, nothing picked yet: ${b}`);
    if (R.choices.some(t => t.includes(F.first.name)) || NB_SAID.test(R.rest) || NB_SAID.test(R.err)) out.push(`${at}, nothing picked yet: the day asks about the pier nothing says ships tie up at`);
    if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); } }
// D: a Venice ship day planned from the cruise terminal the map keeps as an island of its own.
async function partD(browser, url, out) {
  const P = PL['venice italy'], term = P && (P.piers || []).find(x => /croisi|croisè|cruise/i.test(x.name) && isleOf(P.islands.shapes, x));
  const sh = term && isleOf(P.islands.shapes, term), at = `a Venice ship day (from ${term ? term.name : 'its terminal'}, on ${sh ? sh.name : 'an island'})`;
  if (!term || !sh || sh.walk !== false || sh.id === P.islands.centreShape) { NT.push(`${at}: the place file no longer has its cruise terminal on an island no path on the map reaches, so part D is not tested`); return; }
  const raw = JSON.parse(fs.readFileSync(path.join(CORPUS, 'g19-venice.json'), 'utf8')), g10 = JSON.parse(fs.readFileSync(path.join(CORPUS, 'g10-dubrovnik.json'), 'utf8'));
  const port = Object.assign({}, raw.days[1], { type: 'port', mode: g10.days[1].mode, portArrive: g10.days[1].portArrive, allAboard: g10.days[1].allAboard, returnToStart: true, point: { id: null, name: 'Venice cruise terminal', lat: +term.lat, lng: +term.lng, unknown: false } });
  const trip = Object.assign({}, raw, { days: [raw.days[0], port] });
  if (readAcross('venice italy', port.point, raw.cities['venice italy'].sites)) { out.push(`${at}: this check's own reading calls the terminal across the water`); return; }
  const o = await openTrip(browser, url, 'g19-venice', { trip }), R = await readDay(o.p, 1); RAN.terminal++;
  const mine = (R.listed || []).find(x => x.name === port.point.name);
  if (!mine) out.push(`${at}: the app lists no such pier for the day (${JSON.stringify(R.listed).slice(0, 120)})`);
  else if (mine.across) out.push(`${at}: the app reads the cruise terminal as across the water on ${mine.across}`);
  if (ACROSS_SAID.test(R.formText) || ACROSS_SAID.test(R.err)) out.push(`${at}: the day says its pier is across the water`);
  if (!R.tl.length || !R.legs) out.push(`${at}: the day is not planned (${(R.err || R.main).slice(0, 160)})`);
  if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); }
async function runAll(browser, url, trips, parts) {
  const out = [], found = [];
  for (const name of trips) { const o2 = []; const f = await partA(browser, url, name, o2).catch(e => (o2.push(`error: ${name}: ${String(e.message || e).slice(0, 160)}`), []));
    found.push(...f.map(x => Object.assign({ name }, x))); out.push(...o2.map(x => 'A ' + x)); }
  const np = found.filter(x => x.kind === 'np'), across = found.filter(x => x.kind === 'across'), nb = found.filter(x => x.kind === 'nb');
  for (const F of np) if (parts.includes('E')) { const o2 = []; await partE(browser, url, F.name, F, o2).catch(e => o2.push(`error: ${String(e.message || e).slice(0, 160)}`)); out.push(...o2.map(x => 'E ' + x)); }
  for (const F of across) { if (parts.includes('B')) { const o2 = []; await partB(browser, url, F.name, F, o2).catch(e => o2.push(`error: ${String(e.message || e).slice(0, 160)}`)); out.push(...o2.map(x => 'B ' + x)); }
    if (parts.includes('C')) { const o2 = []; await partC(browser, url, F.name, F, o2).catch(e => o2.push(`error: ${String(e.message || e).slice(0, 160)}`)); out.push(...o2.map(x => 'C ' + x)); } }
  if (parts.includes('D')) { const o2 = []; await partD(browser, url, o2).catch(e => o2.push(`error: ${String(e.message || e).slice(0, 160)}`)); out.push(...o2.map(x => 'D ' + x)); }
  if (parts.includes('G')) { const G = nb.map(seafrontG).concat(trips.includes('g11-juneau') ? [juneauG()] : []);
    for (const g of G) { if (g.nt) { NT.push(g.nt); continue; } const o2 = []; await partG(browser, url, g.name, g.F, o2).catch(e => o2.push(`error: ${String(e.message || e).slice(0, 160)}`)); out.push(...o2.map(x => 'G ' + x)); } }
  const named = parts.includes('F') ? trips.flatMap(name => namedAcross(name).map(x => Object.assign({ name }, x))) : [];
  for (const F of named) { const o2 = []; await partF(browser, url, F.name, F, o2).catch(e => o2.push(`error: ${String(e.message || e).slice(0, 160)}`)); out.push(...o2.map(x => 'F ' + x)); }
  return { out, across, np, nb, named }; }
(async () => {
  if (!fs.existsSync(FILE)) { console.log(`FAIL no built app at ${FILE}`); process.exit(1); }
  const browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE)), url = srv.base + path.basename(FILE); const t0 = Date.now();
  const r = await runAll(browser, url, TRIPS, ['B', 'C', 'D', 'E', 'F', 'G']);
  for (const part of ['A', 'B', 'C', 'D', 'E', 'F', 'G']) { const mine = r.out.filter(x => x.startsWith(part + ' '));
    check(`part ${part}: ${{ A: 'every ship day of every saved trip: a pier across the water, one that is no pier by its name and one nothing says ships tie up at are read as this check reads them, never planned from, said and asked', B: 'the pier named on the day\'s form plans the day', C: 'the pier on the mainland listed too plans the day, never the one across', D: 'the cruise terminal the map keeps as an island of its own plans the day', E: 'a pier listed after one that is no pier by its name plans the day, never the one that is no pier', F: 'a pier the traveler named across the water is never planned from, never offered by the map search, said and asked', G: 'a place something says ships tie up at, listed after one nothing says so, plans the day, never the first' }[part]}`, !mine.length, mine.slice(0, 6).join('\n      ')); }
  console.log(`read ${RAN.across + RAN.other + RAN.notPier + RAN.noBerth} ship days of ${TRIPS.length} trips: ${RAN.noBerth} with a pier nothing says ships tie up at (${r.nb.map(x => `${x.name} day ${x.i + 1}: ${x.d.point.name}`).join('; ') || 'none'}), listed before a place something says so ${RAN.listedNB} (by the map's kind ${RAN.nbKind}, by the place file ${RAN.nbPlace}, by a ferry terminal's name on a ferry's day ${RAN.nbFerry}); ${RAN.across} with a pier across the water (${r.across.map(x => `${x.name} day ${x.i + 1}: ${x.d.point.name} on ${x.want}`).join('; ') || 'none'}), ${RAN.other} neither; ${RAN.notPier} with a pier that is no pier by its name (${r.np.map(x => `${x.name} day ${x.i + 1}: ${x.d.point.name}, ${x.np}`).join('; ') || 'none'}); named on the form ${RAN.named}, listed with another ${RAN.listed}, a terminal on an island of its own ${RAN.terminal}, listed after one that is no pier ${RAN.listedNP}; a pier named across the water ${RAN.ownAcross} (${r.named.map(x => `${x.name} day ${x.i + 1}: ${x.cand.name}, ${x.off ? 'just off' : 'on'} ${x.isle}`).join('; ') || 'none'}), searched for ${RAN.ownSearch}, the trip's own pier tapped instead ${RAN.ownTap}; planned from a later listed pier with nothing picked, said on the Day plan and in Edit this day ${RAN.switched}`);
  for (const x of NT) console.log('NOT TESTED ' + x);
  if (!RAN.across) check('part A found a day with a pier across the water', false, 'NOT TESTED: no saved trip has one');
  if (!RAN.notPier) check('part A found a day with a pier that is no pier by its name', false, 'NOT TESTED: no saved trip has one');
  if (!RAN.noBerth) check('part A found a day with a pier nothing says ships tie up at', false, 'NOT TESTED: no saved trip has one');
  for (const [k, n] of Object.entries({ named: RAN.named, listed: RAN.listed, terminal: RAN.terminal, listedNP: RAN.listedNP, ownAcross: RAN.ownAcross, ownSearch: RAN.ownSearch, ownTap: RAN.ownTap, nbKind: RAN.nbKind, nbPlace: RAN.nbPlace, switched: RAN.switched })) if (!n) check(`part ${{ named: 'B', listed: 'C', terminal: 'D', listedNP: 'E', ownAcross: 'F', ownSearch: 'F (the map search)', ownTap: "F (the trip's own pier tapped)", nbKind: "G (a place only the map's kind says ships tie up at)", nbPlace: 'G (a place only the place file says ships tie up at)', switched: 'C, E and G (a day planned from a later listed pier, said)' }[k]} ran`, false, 'NOT TESTED on any day');
  if (!r.named.some(x => x.off)) check('part F named a pier just off an island\'s outline', false, 'NOT TESTED: no place file maps one by a ship day');
  const real = Object.assign({}, RAN, { nt: NT.length });
  // Its own proofs: one planted bug at a time on a copy of the built app.
  let planted = 0, caught = 0;
  if (!process.env.NO_PROOF) {
    const html = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pier-across-')), A1 = ['g10-dubrovnik'], A2 = ['noai-island'], N1 = ['g15-pontadelgada'], N2 = ['g12-ketchikan'], M1 = ['g14-mykonos'], B1 = ['f02-split-hvar'], B2 = ['g09-kotor'], B3 = ['g08-southampton'], H1 = ['f07-helsinki-ferry'], R1 = ['g13-grandturk'], S1 = ['live-nassau'], O1 = ['g11-juneau'];
    const OLD_SWAP = '  if (unsurePoint(P) && P.unknown && !P.notGate && !P.notPier && !P.noBerth) { const k = d.type === "port" || d.mode === "ship" ? "cruise" : /airport/i.test(P.name || "") || d.mode === "flight" ? "airport" : "cruise", ss = (city.sites || []).filter(x => KEngine.fin(x.lat)), mid = ss.length ? { lat: ss.map(x => +x.lat).sort((a, b) => a - b)[ss.length >> 1], lng: ss.map(x => +x.lng).sort((a, b) => a - b)[ss.length >> 1] } : null, W = n => keyOf(n || "").split(" ").filter(w => w.length > 3 && !/^(port|porto|cruise|terminal|terminals|ship|ships|harbou?r|pier|the|of|de|di|del|international|airport|aeroporto|aeropuerto|station)$/.test(w)), m = W(P.name), g = gatesKnown().find(g => g.k === k && W(g.name).some(w => m.includes(w)) && (!mid || hav(g, mid) <= 150));\n    if (g) { P.lat = g.lat; P.lng = g.lng; delete P.unknown; delete P.acrossIsle; } }\n';
    const PLANTS = [
      ['the rule off (as before E190)', 'return (P && E.pierAcross(P, p, mid)) || ""; };', 'return ""; };', /^A .*reads the pier as not across the water/, A1, []],
      ['the terminal mapped on an island of its own not read', 'return (P.ports || []).concat(P.piers || []).some(ship) ? null : E.say(sh.name, "an island"); };', 'return E.say(sh.name, "an island"); };', /^D .*across the water/, [], ['D']],
      ['no room for a rough outline (the middle of the sights inside the island only)', 'E.isleKm(sh, m) <= 0.3) return null;', 'E.isleKm(sh, m) <= 0) return null;', /^A .*reads the pier as across the water/, A2, []],
      ['the reason not said on the day\'s form', ': P && P.acrossIsle && !pointChoices(d, cityFor(d)).length ? `<p class="banner warn" role="status">${esc(acrossPierMsg(P, d))}</p>`', ': false ? ""', /^A .*does not say why/, A1, []],
      ["the day's error naming another reason", 'if (P && P.acrossIsle && !throughTo(d) && d.type !== "land") return { error: acrossPierMsg(P, d), unsure: true };', '', /^A .*error names another reason/, A1, []],
      ['the pier across the water planned first when another is listed', 'if (isle(p) && !d.pointPicked && !(d.pointIdx > 0)) p = list.find(x => !x.unknown && !isle(x)) || p;', '', /^C .*nothing picked yet: the day is not planned from the pier on the mainland/, A1, ['C']],
      ['the pier across the water offered as a choice', 'list.filter(x => !x.unknown && !isle(x) && !noBerth(x))', 'list.filter(x => !x.unknown && !noBerth(x))', /^C .*offered as a choice/, A1, ['C']],
      ['no other pier offered when the one picked is across the water', '(!acrossPick && (d.pointPicked || d.pointIdx > 0))', '(d.pointPicked || d.pointIdx > 0)', /^C .*no pier on the mainland to tap/, A1, ['C']],
      ['a listed pier that is no pier by its name planned from (as before E193)', '  if (notPier(p)) return Object.assign({}, p, { unknown: true, notPier: KEngine.notShipKind(p) || "no pier" });\n', '', /^A .*(the day is planned from it|does not say why)/, N1, []],
      ['a seaplane base read as a pier', 'const SEAPLANE = /\\bsea ?planes?\\b/i;', 'const SEAPLANE = /^$/;', /^A .*reads the pier by its name as a pier/, N2, []],
      ['the reason a pier is no pier not said on the day\'s form', 'P && P.notPier && !pointChoices(d, cityFor(d)).length ? `<p class="banner warn" role="status">${esc(notPierMsg(P, d))}</p>`', 'false ? ""', /^A .*no pier \(\w+\), the Day plan does not say why/, N1, []],
      ["the day's error naming another reason than no pier", '  if (P && P.notPier && !throughTo(d) && d.type !== "land") return { error: notPierMsg(P, d), unsure: true };\n', '', /^A .*no pier \(\w+\), the day's own error names another reason/, N1, []],
      ['a pier that is no pier planned first when another is listed', '  if (notPier(p) && !d.pointPicked && !(d.pointIdx > 0)) p = list.find(x => !x.unknown && !notPier(x) && !isle(x)) || p;\n', '', /^E .*nothing picked yet: the day is not planned from the other pier/, N1, ['E']],
      ['no other pier offered when the one picked is no pier', ' || (listKey === "cruise" && !!picked && !picked.unknown && !!KEngine.notShipPlace && KEngine.notShipPlace(picked))', '', /^E .*no other pier to tap/, N1, ['E']],
      ['a pier the traveler named across the water planned from (as before E195)', '    const ownIsle = acrossOf(d, city, own); return ownIsle ? Object.assign(own, { unknown: true, acrossIsle: ownIsle }) : own; }', '    return own; }', /^F .*the day is planned from it/, A1, ['F']],
      ['a pier just off an island\'s outline read as on no island (as before E195)', 'E.islandNear(I.shapes, pier, 0.1)', 'E.islandAt(I.shapes, pier)', /^F .*just off .*the day is planned from it/, A1, ['F']],
      ['the map search offering a pier across the water', '.filter(offAcross)', '', /^F .*offers the pier across the water as a pick/, A1, ['F']],
      ['the map search leaving a pier across the water out unsaid', '  if (across.length) f.msg = across.slice(0, 3)', '  if (false) f.msg = across.slice(0, 3)', /^F .*does not say why/, A1, ['F']],
      ["no trip's pier offered to tap when the one named is across the water", 'acrossPick = ownAcross || (', 'acrossPick = (', /^F .*no listed pier to tap/, M1, ['F']],
      // The Day plan's own swap of an unknown pier for a known terminal sharing a word of its name (gone since E197: an
      // unplaced pier is placed once, where the day's point is read, and only by the E200 match), brought back without
      // its guard for a pier the traveler named.
      ['a pier the traveler named swapped for a known terminal by a word of its name', '  if (P && P.notGate && !throughTo(d) && d.type !== "land") return { error: notGateMsg(P), unsure: true };\n', OLD_SWAP + '  if (P && P.notGate && !throughTo(d) && d.type !== "land") return { error: notGateMsg(P), unsure: true };\n', /^F .*(the day is planned from it|the day's own error names another reason)/, M1, ['F']],
      ["the reason said as the trip's pier, not the one the traveler named", '${P.own ? `the ${pierWords(d).pier} you named` : `the ${pierWords(d).pier} this trip has for your ${pierWords(d).v}`}', 'the ${pierWords(d).pier} this trip has for your ${pierWords(d).v}', /^F .*does not say it is the pier you named/, A1, ['F']],
      // A pier nothing says ships tie up at (E194).
      ['a listed pier nothing says ships tie up at planned from (as before E194)', '  if (noBerth(p)) return Object.assign({}, p, { unknown: true, noBerth: true });\n', '', /^A .*nothing says ships tie up there, the day is planned from it/, B1, []],
      ['a road read as a pier', 'const ROAD_NAME = /\\b(road|street|avenue|boulevard|highway|parkway|lane|drive)\\s*$/i', 'const ROAD_NAME = /^$/', /^A .*reads the pier by its name as a pier, this check as no pier \(road\)/, R1, []],
      ['a shop read as a pier', 'SHOP_NAME = /\\b(shops?|store|boutique|souvenirs?|mall|outlet)\\s*$/i', 'SHOP_NAME = /^$/', /^A .*reads the pier by its name as a pier, this check as no pier \(shop\)/, S1, []],
      ['an office read as a pier', 'OFFICE_NAME = /^\\s*(captain of the port|harbou?r ?master|port authority|customs|coast ?guard)\\b|\\b(office|authority)\\s*$/i', 'OFFICE_NAME = /^$/', /^A .*reads the pier by its name as a pier, this check as no pier \(office\)/, O1, []],
      ["a whole port's name read as a pier", '|piers?|wharf|wharves|', '|ports?|piers?|wharf|wharves|', /^A .*the app reads the pier as one something says ships tie up at, this check as one nothing says ships tie up at/, B2, []],
      ["the reason not said on the day's form (nothing says ships tie up there)", ': P && P.noBerth && !pointChoices(d, cityFor(d)).length ? `<p class="banner warn" role="status">${esc(noBerthMsg(P, d))}</p>`', ': false ? ""', /^A .*nothing says ships tie up there, the Day plan does not say why/, B1, []],
      ["the day's error naming another reason (nothing says ships tie up there)", '  if (P && P.noBerth && !throughTo(d) && d.type !== "land") return { error: noBerthMsg(P, d), unsure: true };\n', '', /^A .*nothing says ships tie up there, the day's own error names another reason/, B1, []],
      ['a pier nothing says ships tie up at planned first when another is listed', '  if (noBerth(p) && !d.pointPicked && !(d.pointIdx > 0)) p = list.find(x => !x.unknown && !notPier(x) && !isle(x) && !noBerth(x)) || p;\n', '', /^G .*nothing picked yet: the day is not planned from/, B2, ['G']],
      ['a pier nothing says ships tie up at offered as a choice', 'list.filter(x => !x.unknown && !isle(x) && !noBerth(x))', 'list.filter(x => !x.unknown && !isle(x))', /^G .*offered as a choice/, B2, ['G']],
      ["a ferry's terminals left out of a ferry's day's choices", '(listKey === "cruise" && !ferryDay(d)) || listKey === "airport" ? listKey : undefined', 'listKey === "cruise" || listKey === "airport" ? listKey : undefined', /^G f07.*no other pier to tap/, H1, ['G']],
      ['no other pier offered when the one picked is one nothing says ships tie up at', ' || noBerth(picked)', '', /^G .*no other pier to tap/, B2, ['G']],
      ["the place file's ship piers not read", 'return !!P && [].concat(P.ports || [], P.piers || []).some(x => x && x.cruise === true && E.hasPos(x) && !E.notShipPlace(x) && E.hav(x, p) <= 0.15); };', 'return false; };', /^G .*Juneau seafront.*(no other pier to tap|as one nothing says ships tie up at|not planned from)/, O1, ['G']],
      ["the map's kind not read", 'const BERTH_KIND = /^(pier|dock|wharf|quay|berth|cruise_terminal|ferry_terminal)$/;', 'const BERTH_KIND = /^$/;', /^G .*(no other pier to tap|as one nothing says ships tie up at|not planned from)/, B2, ['G']],
      // The switch to a later listed pier said (E194 review).
      ['a switch to a later listed pier said nowhere', '  if (P && P.skipped && d.type !== "land") (d.type === "embark" || d.type === "departure" ? w.notesEnd : w.notes).push(switchMsg(P, d));\n', '', /^[CEG] .*nothing picked yet: the day does not say it is planned from/, B2, ['G']],
      ['the pier passed over named without its reason', 'const said = S.length === 1 ? `${S[0].name}, listed first for this trip, ${why(S[0])}, so it isn\'t used.`', 'const said = S.length === 1 ? `${S[0].name}, listed first for this trip, isn\'t used.`', /^[CEG] .*nothing picked yet: the day's note names another pier or reason/, A1, ['C']],
      ['Edit this day showing the first listed pier while the plan uses another', 'autoIdx != null ? ` data-auto="${autoIdx}">${opts(points, autoIdx)}` : ', '', /^[CEG] .*nothing picked yet: Edit this day shows .* as the day's pier while the plan uses/, N1, ['E']],
      ['Edit this day left as it is picking the pier the plan uses', 'if (nv >= 0 && nv !== auto) {', 'if (nv >= 0) {', /^[CEG] .*nothing picked yet: left as it is, Edit this day changed the day/, B2, ['G']],
      ["a ferry's day asked in a ship's words", 'const askWords = d => ASK_WORDS[ferryDay(d) ? "ferry" : askKind(d) || "cruise"];', 'const askWords = d => ASK_WORDS[askKind(d) || "cruise"];', /^A .*(does not ask where the ferry docks|a ship's words on a ferry's day)/, H1, []],
      ["a ferry's day told in a ship's words", 'const pierWords = d => ferryDay(d) ? { v: "ferry", pier: "terminal", docs: "your ferry ticket" } : ', 'const pierWords = d => false ? { v: "ferry", pier: "terminal", docs: "your ferry ticket" } : ', /^A .*a ship's words on a ferry's day/, H1, []],
      ['the way back said on a day with none', 'return d && d.type === "arrival" ? `every ride time depends on where you get off the ${w.v}` : d && (d.type === "embark" || d.type === "departure") ? `every ride time and the time to leave for the ${w.v} depend on where it is` : ', 'return ', /^A .*the way back on a day with none/, B3, []],
      ["a ferry's terminal by its name not read", 'const FERRY = /\\b(ferr(y|ies)|f[äa]hr\\w*|f[äa]rj\\w*|f(æ|ae)rge\\w*|ferje\\w*|lautta\\w*|traghett\\w*|feribot\\w*|transbordador\\w*)/i;', 'const FERRY = /^$/;', /^G .*(no other pier to tap|as one nothing says ships tie up at|not planned from)/, H1, ['G']],
      ["a ferry's day with no form to name its terminal", ' || ferryDay(d)) return "cruise";', ') return "cruise";', /^A .*(does not ask where the ferry docks|no pier form)/, H1, []]];
    for (const [what, from, to, want, trips, parts] of PLANTS) { planted++;
      const n = html.split(from).length - 1; if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle "${from.slice(0, 50)}" is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html');
      const r2 = await runAll(browser, s2.base + 'index.html', trips.length ? trips : ['g10-dubrovnik'], parts).catch(e => ({ out: [`error: ${String(e.message || e).slice(0, 120)}`] }));
      s2.close(); const hit = r2.out.filter(x => want.test(x)); if (hit.length) caught++;
      check(`proof: the planted bug "${what}" is caught`, hit.length > 0, `the check did not see it (${r2.out.length ? r2.out[0].slice(0, 160) : 'nothing found'}): it is blind`);
      if (hit.length && process.env.VERBOSE) console.log(`   caught: ${hit[0].slice(0, 180)}`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close(); srv.close();
  const f = res.filter(x => !x.ok).length, proofs = process.env.NO_PROOF ? 'planted bugs NOT TESTED (NO_PROOF set)' : `${caught} of ${planted} planted bugs caught`;
  console.log(`\nA ship's pier across the water (${TRIPS.length} trip(s), phone): ${res.length - f} passed, ${f} failed; ${real.across + real.other + real.notPier + real.noBerth} ship days, ${real.across} across the water, ${real.notPier} with a pier that is no pier by its name, ${real.noBerth} with a pier nothing says ships tie up at, ${real.ownAcross} with a pier named across the water; ${real.nt} parts NOT TESTED${real.nt ? ' (listed)' : ''}; ${proofs}; ${Math.round((Date.now() - t0) / 1000)} s`);
  process.exitCode = f || !real.across ? 1 : 0;
})().catch(e => { console.error('FAIL pier-across check crashed:', e); process.exitCode = 2; });
