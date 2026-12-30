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
// Dec 30 (E190): the Dubrovnik test trip's pier ("Port of Portoc", as the port lookup gave it) stood in a cove of Lokrum,
// an island off the old town; every day of the place started there, so the planner read Lokrum as the day's home and rode
// a taxi between it and the old town. The island rule read a place's islands from where its days start, and no check
// asked whether the day's own pier was across the water from the day's sights.
// Its own proofs: copies of the built app with one planted bug each must fail it (the rule off; the terminal mapped on an
// island of its own not read; no room for a rough outline; the reason not said; the day's error naming another reason;
// the pier across the water planned first when another is listed; the pier across the water offered as a choice; no other
// pier offered when the one picked is across the water; and for a pier that is no pier by its name, E193: the rule off
// for a listed pier, a seaplane base read as a pier, the reason not said, the day's error naming another reason, planned
// first when another is listed, no other pier offered when the one picked is no pier).
// Dec 30 (E193): the Ponta Delgada test trip's ship day was planned from "Terminal de Carga Aérea", an air cargo terminal
// by the airport, kept in its saved guide's list from before rule R-07 (E58); the rule refused only a pier the traveler
// named. The Ketchikan test trip's pier is a seaplane base.
// Usage: node tools/ui/pier-across-check.cjs [beta2-site/index.html]   TRIPS=g10-dubrovnik,noai-island (default: every
//   saved test trip)   NO_PROOF=1 skips the proofs.   Exit 1 on any failure, or when part A found no day to test.
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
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
const median = xs => xs.slice().sort((a, b) => a - b)[xs.length >> 1];
// A ship pier or terminal by what the map calls it: a cruise one, or a terminal, berth, wharf, pier, dock or quay that is
// no ferry's and no cargo or air terminal's.
const shipPier = x => fin(x.lat) && fin(x.lng) && (x.cruise === true || /cruise|terminal|berth|wharf|pier|dock|quay/i.test(String(x.name || '') + ' ' + String(x.kind || ''))) && !/ferr(y|ies)|cargo|carga|freight|container|air ?port|a[eé]rea/i.test(String(x.name || ''));
function readAcross(key, pier, sites) {
  const P = PL[key], I = P && P.islands; if (!I || !Array.isArray(I.shapes) || !pier || !fin(pier.lat)) return '';
  const sh = isleOf(I.shapes, pier); if (!sh || sh.walk !== false || sh.id === I.centreShape) return '';
  const ss = (sites || []).filter(s => fin(s.lat) && fin(s.lng)); if (!ss.length) return '';
  const mid = { lat: median(ss.map(s => +s.lat)), lng: median(ss.map(s => +s.lng)) }; if (kmOff(sh, mid) <= 0.3) return '';
  return [].concat(P.ports || [], P.piers || []).some(x => shipPier(x) && (sh.rings || []).some(r => r.length >= 8 && inRing(r, x))) ? '' : (sh.name || 'an island'); }
// A place no ship ties up at, by its name (rule R-07, written apart from the app's): an airport or an air terminal, a
// cargo or container terminal, a seaplane base; never a place named for cruises. The kind's own word, or ''.
const readNotPier = n => { n = String(n || ''); if (/cruise/i.test(n)) return '';
  return /\bsea ?planes?\b/i.test(n) ? 'seaplane' : /\b(cargo|carga|freight|container)\b/i.test(n) ? 'cargo' : /\b(air ?ports?|aeroporto|aeropuerto|a[eé]roport|a[eé]rea|aerial)\b/i.test(n) ? 'air' : ''; };
// ---- The page ----
const SEED = seed => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  if (seed) { ls.setItem('b2:wayside.trip2', seed.trip); ls.setItem('b2:wayside.cities', seed.cities); }
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const res = [], NT = []; const RAN = { across: 0, other: 0, named: 0, listed: 0, terminal: 0, notPier: 0, listedNP: 0 };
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
    return { listed: window.__kairoutePierAcross(k), err: err && err.error || '', form: !!form, formText: tx(form), main: tx(main).slice(0, 4000),
      tl: [...document.querySelectorAll('.timeline .tl')].map(tx).slice(0, 4), choices: [...document.querySelectorAll('[data-act="pointpick"]')].map(tx),
      legs: (window.__kairouteLegs(k) || []).length, leaveBy: !!(a && (a.leaveBy != null || a.goBy != null)) }; }, i); }
const ACROSS_SAID = /across the water from/, NP_SAID = /where no ship ties up/;
// A: every ship day of a saved trip, the check's reading against the app's, and the page.
async function partA(browser, url, name, out, opt = {}) {
  const raw = JSON.parse(fs.readFileSync(path.join(CORPUS, name + '.json'), 'utf8')), o = await openTrip(browser, url, name), days = await o.p.evaluate(() => window.__kairouteDays());
  const found = [];
  for (let i = 0; i < days.length; i++) { const d = raw.days[i], ship = d && (/^(port|embark)$/.test(d.type) || (/^(arrival|departure)$/.test(d.type) && d.mode === 'ship'));
    if (!ship || !d.point || !fin(d.point.lat) || !PL[d.city]) continue;
    const c = raw.cities[d.city] || {}, want = readAcross(d.city, d.point, c.sites), at = `${name} day ${i + 1} (${d.point.name})`, R = await readDay(o.p, i);
    const mine = (R.listed || []).find(x => x.name === d.point.name);
    if (!mine) { out.push(`${at}: the app lists no pier by that name for the day (${JSON.stringify(R.listed).slice(0, 120)})`); continue; }
    if ((mine.across || '') !== want) out.push(`${at}: the app reads the pier as ${mine.across ? `across the water on ${mine.across}` : 'not across the water'}, this check as ${want ? `across the water on ${want}` : 'not across'}`);
    const np = readNotPier(d.point.name);
    if (!!(mine.notPier || '') !== !!np || (np && !String(mine.notPier).includes(np))) out.push(`${at}: the app reads the pier by its name as ${mine.notPier ? mine.notPier : 'a pier'}, this check as ${np ? `no pier (${np})` : 'a pier'}`);
    if (want) { RAN.across++; found.push({ i, d, want, kind: 'across' });
      if (!R.form || !R.formText.includes(d.point.name) || !R.formText.includes(want) || !ACROSS_SAID.test(R.formText)) out.push(`${at}: across the water on ${want}, the Day plan does not say why (${R.form ? 'its pier form says: ' + R.formText.slice(0, 160) : 'no pier form: ' + R.main.slice(0, 160)})`);
      if (!/Where does your ship dock/.test(R.formText)) out.push(`${at}: across the water on ${want}, the day does not ask where the ship docks`);
      if (R.tl.length || R.legs || R.leaveBy) out.push(`${at}: across the water on ${want}, the day is planned from it (${R.tl.length} timeline rows, ${R.legs} rides, ${R.leaveBy ? 'a time to leave by' : 'no time to leave by'})`);
      if (!R.err.includes(want) || !ACROSS_SAID.test(R.err)) out.push(`${at}: the day's own error names another reason: "${R.err.slice(0, 140)}"`);
      if (R.choices.some(t => t.includes(d.point.name))) out.push(`${at}: the pier across the water is offered as a choice`); }
    else if (np) { RAN.notPier++; found.push({ i, d, np, kind: 'np' });
      if (!R.form || !R.formText.includes(d.point.name) || !R.formText.includes(np) || !NP_SAID.test(R.formText)) out.push(`${at}: by its name no pier (${np}), the Day plan does not say why (${R.form ? 'its pier form says: ' + R.formText.slice(0, 160) : 'no pier form: ' + R.main.slice(0, 160)})`);
      if (!/Where does your ship dock/.test(R.formText)) out.push(`${at}: by its name no pier (${np}), the day does not ask where the ship docks`);
      if (R.tl.length || R.legs || R.leaveBy) out.push(`${at}: by its name no pier (${np}), the day is planned from it (${R.tl.length} timeline rows, ${R.legs} rides, ${R.leaveBy ? 'a time to leave by' : 'no time to leave by'})`);
      if (!R.err.includes(d.point.name) || !NP_SAID.test(R.err)) out.push(`${at}: by its name no pier (${np}), the day's own error names another reason: "${R.err.slice(0, 140)}"`);
      if (R.choices.some(t => t.includes(d.point.name))) out.push(`${at}: the pier that is no pier is offered as a choice`); }
    else { RAN.other++; if (ACROSS_SAID.test(R.formText) || ACROSS_SAID.test(R.err)) out.push(`${at}: the day says its pier is across the water, which this check does not read (${(R.formText || R.err).slice(0, 140)})`);
      if (NP_SAID.test(R.formText) || NP_SAID.test(R.err)) out.push(`${at}: the day says its pier is no pier, which this check does not read (${(R.formText || R.err).slice(0, 140)})`); } }
  if (o.errs.length) out.push(`${name}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close();
  return found; }
// The map's own pier on the other side for a day across the water: the nearest ship pier or terminal in the place file
// that stands on no island the check reads as across, with no part of a ferry's name ("Dubrovnik", the Gruz terminal).
function otherPier(key, pier) { const P = PL[key]; return [].concat(P.ports || [], P.piers || []).filter(x => fin(x.lat) && !readAcross(key, x, [pier]) && !isleOf(P.islands.shapes, x) && !/ferr(y|ies)|cargo/i.test(String(x.name || '')))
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
  const add = t => { for (const c of Object.values(t.cities || {})) if (c && c.starts && Array.isArray(c.starts.cruise) && c.starts.cruise.some(x => x.name === F.d.point.name)) c.starts.cruise.push(second); };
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
    if (R.choices.some(t => t.includes(F.d.point.name)) || ACROSS_SAID.test(R.main)) out.push(`${at}, nothing picked yet: the day asks about the pier across the water`);
    if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close(); } }
// E: a pier the map has for the place listed after one that is no pier by its name (the nearest that is no ferry's and
// is a pier by its name). As saved (the first one picked), the day asks again with it as one tap, never the one that is
// no pier, and that tap plans it; with nothing picked yet, the day is planned from it.
function otherNP(key, pier) { const P = PL[key]; if (!P) return null; return [].concat(P.ports || [], P.piers || []).filter(x => fin(x.lat) && fin(x.lng) && !readNotPier(x.name) && !/ferr(y|ies)/i.test(String(x.name || '')))
  .map(x => ({ x, km: Math.hypot((+x.lat - pier.lat) * 110.57, (+x.lng - pier.lng) * 111.32 * Math.cos(pier.lat * Math.PI / 180)) })).sort((a, b) => a.km - b.km).map(a => a.x)[0] || null; }
async function partE(browser, url, name, F, out) {
  const at = `${name} day ${F.i + 1} (a pier listed after one that is no pier)`, near = otherNP(F.d.city, F.d.point); if (!near) { NT.push(`${at}: no other pier in the place file, so a second listed pier is not tested`); return; }
  const second = { name: 'Cruise terminal ' + near.name, lat: +near.lat, lng: +near.lng };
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
    if (R.choices.some(t => t.includes(F.d.point.name)) || NP_SAID.test(R.main)) out.push(`${at}, nothing picked yet: the day asks about the pier that is no pier`);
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
  const np = found.filter(x => x.kind === 'np'), across = found.filter(x => x.kind !== 'np');
  for (const F of np) if (parts.includes('E')) { const o2 = []; await partE(browser, url, F.name, F, o2).catch(e => o2.push(`error: ${String(e.message || e).slice(0, 160)}`)); out.push(...o2.map(x => 'E ' + x)); }
  for (const F of across) { if (parts.includes('B')) { const o2 = []; await partB(browser, url, F.name, F, o2).catch(e => o2.push(`error: ${String(e.message || e).slice(0, 160)}`)); out.push(...o2.map(x => 'B ' + x)); }
    if (parts.includes('C')) { const o2 = []; await partC(browser, url, F.name, F, o2).catch(e => o2.push(`error: ${String(e.message || e).slice(0, 160)}`)); out.push(...o2.map(x => 'C ' + x)); } }
  if (parts.includes('D')) { const o2 = []; await partD(browser, url, o2).catch(e => o2.push(`error: ${String(e.message || e).slice(0, 160)}`)); out.push(...o2.map(x => 'D ' + x)); }
  return { out, across, np }; }
(async () => {
  if (!fs.existsSync(FILE)) { console.log(`FAIL no built app at ${FILE}`); process.exit(1); }
  const browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE)), url = srv.base + path.basename(FILE); const t0 = Date.now();
  const r = await runAll(browser, url, TRIPS, ['B', 'C', 'D', 'E']);
  for (const part of ['A', 'B', 'C', 'D', 'E']) { const mine = r.out.filter(x => x.startsWith(part + ' '));
    check(`part ${part}: ${{ A: 'every ship day of every saved trip: a pier across the water is read as this check reads it, never planned from, said and asked', B: 'the pier named on the day\'s form plans the day', C: 'the pier on the mainland listed too plans the day, never the one across', D: 'the cruise terminal the map keeps as an island of its own plans the day', E: 'a pier listed after one that is no pier by its name plans the day, never the one that is no pier' }[part]}`, !mine.length, mine.slice(0, 6).join('\n      ')); }
  console.log(`read ${RAN.across + RAN.other + RAN.notPier} ship days of ${TRIPS.length} trips: ${RAN.across} with a pier across the water (${r.across.map(x => `${x.name} day ${x.i + 1}: ${x.d.point.name} on ${x.want}`).join('; ') || 'none'}), ${RAN.other} neither; ${RAN.notPier} with a pier that is no pier by its name (${r.np.map(x => `${x.name} day ${x.i + 1}: ${x.d.point.name}, ${x.np}`).join('; ') || 'none'}); named on the form ${RAN.named}, listed with another ${RAN.listed}, a terminal on an island of its own ${RAN.terminal}, listed after one that is no pier ${RAN.listedNP}`);
  for (const x of NT) console.log('NOT TESTED ' + x);
  if (!RAN.across) check('part A found a day with a pier across the water', false, 'NOT TESTED: no saved trip has one');
  if (!RAN.notPier) check('part A found a day with a pier that is no pier by its name', false, 'NOT TESTED: no saved trip has one');
  for (const [k, n] of Object.entries({ named: RAN.named, listed: RAN.listed, terminal: RAN.terminal, listedNP: RAN.listedNP })) if (!n) check(`part ${{ named: 'B', listed: 'C', terminal: 'D', listedNP: 'E' }[k]} ran`, false, 'NOT TESTED on any day');
  const real = Object.assign({}, RAN, { nt: NT.length });
  // Its own proofs: one planted bug at a time on a copy of the built app.
  let planted = 0, caught = 0;
  if (!process.env.NO_PROOF) {
    const html = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pier-across-')), A1 = ['g10-dubrovnik'], A2 = ['noai-island'], N1 = ['g15-pontadelgada'], N2 = ['g12-ketchikan'];
    const PLANTS = [
      ['the rule off (as before E190)', 'return (P && E.pierAcross(P, p, mid)) || ""; };', 'return ""; };', /^A .*reads the pier as not across the water/, A1, []],
      ['the terminal mapped on an island of its own not read', 'return (P.ports || []).concat(P.piers || []).some(ship) ? null : E.say(sh.name, "an island"); };', 'return E.say(sh.name, "an island"); };', /^D .*across the water/, [], ['D']],
      ['no room for a rough outline (the middle of the sights inside the island only)', 'E.isleKm(sh, m) <= 0.3) return null;', 'E.isleKm(sh, m) <= 0) return null;', /^A .*reads the pier as across the water/, A2, []],
      ['the reason not said on the day\'s form', ': P && P.acrossIsle && !pointChoices(d, cityFor(d)).length ? `<p class="banner warn" role="status">${esc(acrossPierMsg(P, d))}</p>` : "";', ': "";', /^A .*does not say why/, A1, []],
      ["the day's error naming another reason", 'if (P && P.acrossIsle && !throughTo(d) && d.type !== "land") return { error: acrossPierMsg(P, d), unsure: true };', '', /^A .*error names another reason/, A1, []],
      ['the pier across the water planned first when another is listed', 'if (isle(p) && !d.pointPicked && !(d.pointIdx > 0)) p = list.find(x => !x.unknown && !isle(x)) || p;', '', /^C .*nothing picked yet: the day is not planned from the pier on the mainland/, A1, ['C']],
      ['the pier across the water offered as a choice', 'list.filter(x => !x.unknown && !isle(x))', 'list.filter(x => !x.unknown)', /^C .*offered as a choice/, A1, ['C']],
      ['no other pier offered when the one picked is across the water', '(!acrossPick && (d.pointPicked || d.pointIdx > 0))', '(d.pointPicked || d.pointIdx > 0)', /^C .*no pier on the mainland to tap/, A1, ['C']],
      ['a listed pier that is no pier by its name planned from (as before E193)', '  if (notPier(p)) return Object.assign({}, p, { unknown: true, notPier: KEngine.notShipKind(p) || "no pier" });\n', '', /^A .*(the day is planned from it|does not say why)/, N1, []],
      ['a seaplane base read as a pier', 'const SEAPLANE = /\\bsea ?planes?\\b/i;', 'const SEAPLANE = /^$/;', /^A .*reads the pier by its name as a pier/, N2, []],
      ['the reason a pier is no pier not said on the day\'s form', 'P && P.notPier && !pointChoices(d, cityFor(d)).length ? `<p class="banner warn" role="status">${esc(notPierMsg(P, d))}</p>`', 'false ? ""', /^A .*no pier \(\w+\), the Day plan does not say why/, N1, []],
      ["the day's error naming another reason than no pier", '  if (P && P.notPier && !throughTo(d) && d.type !== "land") return { error: notPierMsg(P, d), unsure: true };\n', '', /^A .*no pier \(\w+\), the day's own error names another reason/, N1, []],
      ['a pier that is no pier planned first when another is listed', '  if (notPier(p) && !d.pointPicked && !(d.pointIdx > 0)) p = list.find(x => !x.unknown && !notPier(x) && !isle(x)) || p;\n', '', /^E .*nothing picked yet: the day is not planned from the other pier/, N1, ['E']],
      ['no other pier offered when the one picked is no pier', '(!!isle(picked) || (listKey === "cruise" && !!picked && !picked.unknown && !!KEngine.notShipPlace && KEngine.notShipPlace(picked)))', '!!isle(picked)', /^E .*no other pier to tap/, N1, ['E']]];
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
  console.log(`\nA ship's pier across the water (${TRIPS.length} trip(s), phone): ${res.length - f} passed, ${f} failed; ${real.across + real.other + real.notPier} ship days, ${real.across} across the water, ${real.notPier} with a pier that is no pier by its name; ${real.nt} parts NOT TESTED${real.nt ? ' (listed)' : ''}; ${proofs}; ${Math.round((Date.now() - t0) / 1000)} s`);
  process.exitCode = f || !real.across ? 1 : 0;
})().catch(e => { console.error('FAIL pier-across check crashed:', e); process.exitCode = 2; });
