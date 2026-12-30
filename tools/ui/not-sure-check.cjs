#!/usr/bin/env node
// Rule R-05 screen check, a place whose spot isn't sure (Dec 29, E188): a ride or a time worked out from a place whose
// spot the app isn't sure of (its sources don't agree on where it is) says so wherever it is given, the way back to the
// ship, train or plane above all. On the built Beta 2, phone size, no internet:
//   A. every non-sea day of the example trip and of every saved test trip, as saved: all that a ride's note says of the
//      ride itself (all but the guide's own words) is said on that ride's row, on every ride that carries it; the guide's
//      own words at most once a day; and no "isn't sure" sentence names one source as the reason (the app is not told
//      which of the reasons it is).
//   B. each saved trip's first day with a time to be back whose last place ashore is a stop of its guide, on a copy of
//      the trip with that stop's spot marked not sure, as the helper marks one: the way back from it says so on its row;
//      the free time row and What we checked say its leave-by may be wrong; the countdown card says so (its word "not
//      sure") before the day, and on the day itself with no position, when it counts from the plan's place, where the
//      bar on the Guide says so too; with the phone's own position there it does not (it counts from the phone); and
//      the printed day says so on every ride to or from it.
// Dec 29 (E188): every sentence of a ride's note was said once a day on the page, so only the first ride said a spot
// wasn't sure: the way back to the ship from that place, its free time row, the countdown and the printed plan gave their
// times as plain facts (a synagogue whose one point lay 1.9 km from the old town it is part of, on the Dubrovnik test
// trip as the helper sends it today; Skansen on the Stockholm test trip). The sentence also named the travel guide and
// the encyclopedia, one of three reasons.
// Its own proofs: copies of the built app with one planted bug each (the old once-a-day rule on every sentence, the
// guide's words said on every ride, the guide's words not kept apart on the page's rides, What we checked, the free
// time row, the countdown card and its bar, the printed ride, a source named as the reason, the countdown taking the
// doubt of the day's last place whatever it counts from) must each fail it.
// Usage: node tools/ui/not-sure-check.cjs [beta2-site/index.html]   TRIPS=sample,g10-dubrovnik (default: the example trip
//   and every saved test trip)   NO_PROOF=1 skips the proofs.   Exit 1 on any failure, or when a part ran on no day.
'use strict';
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
const FILE = path.resolve(process.argv[2] || 'beta2-site/index.html');
const CORPUS = path.join(__dirname, '..', 'beta2', 'corpus'); const { savedTrip } = require('../client/saved-trip.cjs');
const PHONE = { viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, serviceWorkers: 'block' };
const corpusAll = () => fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, '')).sort();
const TRIPS = (process.env.TRIPS || 'sample,saved').split(',').flatMap(t => t === 'saved' ? corpusAll() : [t]).filter((t, i, a) => a.indexOf(t) === i && (t === 'sample' || corpusAll().includes(t)));
// The page writes every clock time the traveler's way ("9:00" in a note reads "9:00 am"): times are read as one word T.
const SENT = /(?<=[.!?])\s+(?=[A-Z])/, sp = t => String(t || '').replace(/\s+/g, ' ').trim().replace(/\b\d{1,2}:\d{2}(?:\s?[ap]\.?m\b)?/gi, 'T'), split = t => sp(t).split(SENT).map(s => s.trim()).filter(Boolean);
// Said of a place, in any words (part A reads the reason given): "Where X is isn't sure".
const REASON = "(its sources don't agree on where it is)", sureSaid = (t, n) => t.includes(`Where ${n} is isn't sure`);
// The guide's own words begin with one of these (the app's ride notes, 10-travel): read on the page, whatever the ride
// says it carries.
const GUIDE_START = /^(The guide says: |Your guide's pick: |An earlier AI guide said )/;
const SEED = seed => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  if (seed) { ls.setItem('b2:wayside.trip2', seed.trip); ls.setItem('b2:wayside.cities', seed.cities); }
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const res = [], NT = [], BDAYS = []; let daysRead = 0, marked = 0, sentences = 0;
const RAN = { way: 0, free: 0, checked: 0, before: 0, onDay: 0, bar: 0, phone: 0, print: 0 };
const check = (name, ok, why) => { res.push({ name, ok }); if (!ok || process.env.VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };
const settle = async p => { for (let w = 0; w < 80 && await p.evaluate(() => window.__kairouteFitPending && window.__kairouteFitPending()).catch(() => false); w++) await p.waitForTimeout(100); await p.waitForTimeout(250); };
const ready = async p => { for (let w = 0; w < 60; w++) { if (await p.evaluate(() => !!(window.__kairouteDays && window.__kairouteDays().length && window.__kairouteLiveTest)).catch(() => false)) return true; await p.waitForTimeout(100); } return false; };
// A trip as the app keeps it (the shared loader, E181): by its name, or a changed copy of a saved one.
async function openTrip(browser, url, name, trip, gps) {
  const ctx = await browser.newContext(Object.assign({}, PHONE, gps ? { permissions: ['geolocation'] } : {}));
  const t = name === 'sample' ? null : savedTrip(trip || name, { id: 'notsure-' + name });
  await ctx.addInitScript(SEED, t ? { trip: JSON.stringify(t.trip), cities: JSON.stringify(t.cities) } : null);
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  await p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); // before every test trip
  await p.goto(url); await ready(p); await p.waitForTimeout(600);
  if (name === 'sample') { const s = p.locator('[data-act="loadsample"]').first(); if (await s.isVisible().catch(() => false)) { await s.click(); await p.waitForTimeout(3000); } }
  for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
  return { ctx, p, errs };
}
// One day's Day plan as the page shows it: each ride's note as planned (the app's own hook: the whole note and the
// guide's words in it) and as said on its row, the timeline in order (stops by name, rides by what they say, free time
// rows), the countdown card, where the countdown counts from, and the printed day.
async function readDay(p, i) {
  await p.evaluate(k => { window.__kairouteGo('day', k); window.__kairouteGo('plan'); }, i); await settle(p);
  return p.evaluate(k => { const tx = e => e ? e.textContent.replace(/\s+/g, ' ').trim() : '', box = document.querySelector('.timeline');
    const tl = box ? [...box.querySelectorAll('.tl')].map(e => e.classList.contains('leg') ? { ride: tx(e.querySelector('.ridenoteguide')), all: tx(e) }
      : e.classList.contains('freetime') ? { free: tx(e), main: !e.classList.contains('mealwait') && !e.classList.contains('stopwait') } : { stop: tx(e.querySelector('.nm')) }) : [];
    const pr = document.createElement('div'); pr.innerHTML = window.__kairoutePrintDay ? window.__kairoutePrintDay(k) : '';
    const cd = document.getElementById('cdBasis'), a = window.__kairouteLiveTest.alarm(k);
    return { legs: window.__kairouteLegs(k) || [], tl, fits: [...document.querySelectorAll('.card.checks li')].map(e => tx(e).replace(/^[✓!?]\s*/, '')).filter(t => /^The day fits/.test(t)), card: !!cd, word: tx(cd), line: tx(document.getElementById('cdBasisLine')), from: a ? a.from : null, src: a ? a.src : null,
      print: [...pr.querySelectorAll('tr')].map(r => ({ ride: r.classList.contains('pleg'), t: tx(r) })) }; }, i); }
// A: what each ride says of itself on its row, the guide's words once a day, no source named as the reason.
function partA(R, where) { const out = [], own = new Map(), guide = new Set();
  for (const l of R.legs) { const note = sp(l.note), g = sp(l.guide), at = g ? note.indexOf(g) : -1;
    if (g && at < 0) { out.push(`${where}: a ride's note does not hold the guide's words it carries ("${g.slice(0, 80)}")`); continue; }
    if (at >= 0) split(g).forEach(s => guide.add(s));
    for (const s of new Set(split(at < 0 ? note : note.slice(0, at) + ' ' + note.slice(at + g.length)))) own.set(s, (own.get(s) || 0) + 1); }
  const rows = R.tl.filter(x => x.ride != null).map(x => sp(x.ride)), on = s => rows.filter(t => t.includes(s)).length;
  for (const [s, n] of own) { sentences++; const k = on(s); if (k < n) out.push(`${where}: "${s.slice(0, 120)}" is on ${n} rides' notes but said on ${k} of their rows`); }
  const twice = new Map(); for (const s of guide) twice.set(s, on(s));
  for (const t of rows) for (const s of new Set(split(t))) if (GUIDE_START.test(s) && !twice.has(s)) twice.set(s, rows.filter(r => split(r).includes(s)).length);
  for (const [s, k] of twice) if (k > 1) out.push(`${where}: the guide's words "${s.slice(0, 100)}" are said on ${k} rides of the day`);
  const all = R.tl.map(x => x.ride || x.free || '').concat(R.line, R.print.map(r => r.t));
  for (const t of all) for (const m of t.matchAll(/Where (.+?) is isn't sure (\([^)]*\))/g)) if (m[2] !== REASON) out.push(`${where}: "Where ${m[1]} is isn't sure ${m[2]}" names a reason the app is not told`);
  return out; }
// The day's clock: the app's own minute of the day at a moment.
async function clockOf(p, d, i) { const noon = Date.parse(d.date + 'T12:00:00Z'); await p.clock.setFixedTime(new Date(noon));
  const now0 = await p.evaluate(k => { window.__kairouteGo('day', k); const a = window.__kairouteLiveTest.alarm(k); return a ? a.now : null; }, i); return Number.isFinite(now0) ? m => noon + (m - now0) * 60e3 : null; }
// B: the first day with a time to be back whose last place ashore (the app's own rule: the last stop or meal not on
// board) is a stop of a guide the trip itself gives the app (the app's own guides are its own: a saved trip can't mark
// their places), not already marked not sure.
function pickDay(days, plans, routes, name) {
  const ids = new Set(); for (const c of Object.values(savedTrip(name, { id: 'notsure-' + name }).cities || {})) for (const s of [].concat(c.sites || [], c.farther || [])) if (s && s.id != null && !s.posDoubt) ids.add(String(s.id));
  for (let i = 0; i < days.length; i++) { const pl = plans[i], rt = routes[i]; if (!/^(port|embark|departure)$/.test(days[i].type) || !pl || !rt) continue;
    const eat = new Set((pl.eats || []).map(e => e.name + '@' + e.t)); let j = -1;
    rt.forEach((x, k) => { if (x.type === 'stop' || (x.type === 'meal' && eat.has(x.name + '@' + x.time))) j = k; });
    if (j < 0 || rt[j].type !== 'stop') continue;
    const st = (pl.stops || []).find(s => s.name === rt[j].name && s.t === rt[j].time);
    if (st && ids.has(String(st.id)) && Number.isFinite(rt[j].lat)) return { i, X: st, pos: { lat: rt[j].lat, lng: rt[j].lng } }; }
  return null; }
async function partB(browser, url, name, raw, B, out) {
  const copy = JSON.parse(JSON.stringify(raw)); for (const c of Object.values(copy.cities || {})) for (const s of [].concat(c.sites || [], c.farther || [])) if (s && String(s.id) === String(B.X.id)) s.posDoubt = true;
  const X = B.X.name, at = `${name} day ${B.i + 1} (${X} marked not sure)`;
  const o = await openTrip(browser, url, name, copy, false), days = await o.p.evaluate(() => window.__kairouteDays()), d = days[B.i];
  const R = await readDay(o.p, B.i), legsX = R.legs.filter(l => sureSaid(String(l.note || ''), X));
  // The mark reaches the plan as the helper's does: the rides to and from it say so in their notes.
  if (!legsX.length) { out.push(`${at}: no ride to or from "${X}" says its spot isn't sure in the day's plan`); await o.ctx.close(); return; }
  marked++; out.push(...partA(R, at)); const ran0 = Object.assign({}, RAN);
  const k = R.tl.findIndex(x => x.stop === X), back = k >= 0 ? R.tl.slice(k + 1).find(x => x.ride != null) : null;
  if (!back) NT.push(`${at}: no ride after "${X}" on the page, so its way back is not tested`);
  else { RAN.way++; if (!sureSaid(back.ride, X)) out.push(`${at}: the way back from "${X}" does not say its spot isn't sure (its row: ${back.all.slice(0, 160)})`); }
  const free = R.tl.find(x => x.free && x.main);
  if (free) { RAN.free++; if (!(sureSaid(free.free, X) && /this time may be wrong/.test(free.free))) out.push(`${at}: the free time row gives its leave-by from "${X}" as a plain fact (${free.free.slice(0, 160)})`); }
  const fit = R.fits.find(t => /then leave by/.test(t));
  if (fit) { RAN.checked++; if (!(sureSaid(fit, X) && /this time may be wrong/.test(fit))) out.push(`${at}: What we checked gives the leave-by from "${X}" as a plain fact (${fit.slice(0, 160)})`); }
  if (R.card && R.from === X) { RAN.before++; if (R.word !== 'not sure' || !sureSaid(R.line, X)) out.push(`${at}: before the day the countdown card's word is "${R.word}" and its line "${R.line.slice(0, 140)}", not that "${X}" isn't sure`); }
  else NT.push(`${at}: before the day ${R.card ? `the countdown counts from "${R.from}"` : 'there is no countdown card'}, so it is not tested there`);
  const printed = R.print.filter(r => r.ride && sureSaid(r.t, X)).length, want = legsX.filter(l => l.km >= 0.1).length;
  if (want) { RAN.print++; if (printed < want) out.push(`${at}: the printed day says "${X}" isn't sure on ${printed} of the ${want} rides to or from it`); }
  // On the day, 5 minutes into the stop, with no position: the countdown counts from the plan's place, this stop.
  const T = await clockOf(o.p, d, B.i);
  if (!T) NT.push(`${at}: the app gave no clock for the day, so the day itself is not tested`);
  else { await o.p.clock.setFixedTime(new Date(T(B.X.t + 5))); const R2 = await readDay(o.p, B.i);
    if (R2.card && R2.from === X) { RAN.onDay++; if (R2.word !== 'not sure' || !sureSaid(R2.line, X)) out.push(`${at}: on the day with no position the countdown card's word is "${R2.word}" and its line "${R2.line.slice(0, 140)}", not that "${X}" isn't sure`);
      await o.p.evaluate(() => window.__kairouteGo('guide')); await o.p.waitForTimeout(1200);
      const bar = await o.p.evaluate(() => { const b = document.getElementById('alarmBar'); return b ? b.textContent.replace(/\s+/g, ' ').trim() : ''; });
      if (bar) { RAN.bar++; if (!bar.includes(`where ${X} is isn't sure`)) out.push(`${at}: on the day with no position the countdown bar on the Guide does not say "${X}" isn't sure (${bar.slice(0, 160)})`); }
      else NT.push(`${at}: no countdown bar on the Guide on the day, so it is not tested there`); }
    else NT.push(`${at}: on the day with no position ${R2.card ? `the countdown counts from "${R2.from}"` : 'there is no countdown card'}, so it is not tested there`); }
  if (o.errs.length) out.push(`${at}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close();
  // On the day with the phone's own position at the stop: the countdown counts from the phone, so it says no such thing.
  const g = await openTrip(browser, url, name, copy, true), T3 = await clockOf(g.p, d, B.i);
  if (T3) { await g.ctx.setGeolocation({ latitude: B.pos.lat, longitude: B.pos.lng, accuracy: 9999 }); await g.p.clock.setFixedTime(new Date(T3(B.X.t + 5)));
    await g.ctx.setGeolocation({ latitude: B.pos.lat, longitude: B.pos.lng, accuracy: 10 });
    await g.p.evaluate(k => { window.__kairouteGo('day', k); window.__kairouteGo('plan'); document.dispatchEvent(new Event('visibilitychange')); }, B.i);
    let fresh = false; for (let w = 0; w < 40 && !fresh; w++) { fresh = await g.p.evaluate(() => { const x = window.__kairouteLiveTest.geo(); return !!(x && x.fresh); }); if (!fresh) await g.p.waitForTimeout(100); }
    const R3 = await readDay(g.p, B.i);
    if (!fresh || R3.src !== 'GPS') NT.push(`${at}: the phone's position ${fresh ? `reached the app but the countdown counts from "${R3.from}" (${R3.src})` : 'never reached the app'}, so it is not tested there`);
    else { RAN.phone++; if (R3.word === 'not sure' || sureSaid(R3.line, X)) out.push(`${at}: from the phone's own position the countdown still says "${X}" isn't sure (its word "${R3.word}"): it counts from the phone`); } }
  else NT.push(`${at}: the app gave no clock for the day, so the phone's position is not tested`);
  if (g.errs.length) out.push(`${at}: errors in the app with a position: ${g.errs.slice(0, 2).join(' | ')}`); await g.ctx.close();
  BDAYS.push(`${at}: ${Object.keys(RAN).filter(k => RAN[k] > ran0[k]).join(', ') || 'nothing'} read`); }
async function runTrip(browser, url, name, opt = {}) {
  const out = [], o = await openTrip(browser, url, name, null, false), days = await o.p.evaluate(() => window.__kairouteDays()), plans = [], routes = [];
  for (let i = 0; i < days.length; i++) { if (days[i].type === 'sea') { plans.push(null); routes.push(null); continue; }
    if (!opt.bOnly) { const R = await readDay(o.p, i); daysRead++; out.push(...partA(R, `${name} day ${i + 1}`)); }
    plans.push(await o.p.evaluate(k => window.__kairouteLiveTest.plan(k), i)); routes.push(await o.p.evaluate(k => window.__kairouteRoute(k), i)); }
  if (o.errs.length) out.push(`${name}: errors in the app: ${o.errs.slice(0, 2).join(' | ')}`); await o.ctx.close();
  let B = null; if (name !== 'sample' && !opt.aOnly) { const raw = JSON.parse(fs.readFileSync(path.join(CORPUS, name + '.json'), 'utf8')); B = pickDay(days, plans, routes, name); if (B) await partB(browser, url, name, raw, B, out); }
  return { out, B }; }
(async () => {
  if (!fs.existsSync(FILE)) { console.log(`FAIL no built app at ${FILE}`); process.exit(1); }
  const browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE)), url = srv.base + path.basename(FILE); const t0 = Date.now(), noB = [];
  for (const name of TRIPS) { const r = await runTrip(browser, url, name).catch(e => ({ out: [`error: ${name}: ${String(e.message || e).slice(0, 160)}`], B: null }));
    if (name !== 'sample' && !r.B) noB.push(name);
    check(`${name}: every ride says what its note says of it, a spot that isn't sure on every ride and time from it`, !r.out.length, r.out.slice(0, 6).join('\n      ')); }
  console.log(`read ${daysRead} days, ${sentences} ride sentences; part B on ${marked} days with a place marked not sure (no such day on ${noB.length} trips${noB.length ? ': ' + noB.join(', ') : ''})`);
  console.log(`part B ran: way back ${RAN.way}, free time ${RAN.free}, What we checked ${RAN.checked}, countdown before the day ${RAN.before}, on the day ${RAN.onDay}, its bar ${RAN.bar}, from the phone ${RAN.phone}, printed ${RAN.print}`);
  for (const x of BDAYS) console.log('part B ' + x);
  for (const x of NT) console.log('NOT TESTED ' + x);
  for (const [k, n] of Object.entries(RAN)) if (!n) check(`part B "${k}" ran`, false, 'NOT TESTED on any day');
  // (The summary counts the real run only: the proofs below read days too, Dec 29 review of E188.)
  const real = { days: daysRead, marked, nt: NT.length };
  // Its own proofs: one planted bug at a time on a copy of the built app.
  let planted = 0, caught = 0;
  if (!process.env.NO_PROOF) {
    const html = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'not-sure-')), B2 = ['g10-dubrovnik', 'f05-istanbul-princes'], GUIDE = ['g03-lisbon'];
    const PLANTS = [
      ["every sentence of a ride's note said once a day (as before E188)", 'if (at < 0) return note;\n  return [note.slice(0, at).trim(), ...g.split(RIDE_SENTENCE).map(once), note.slice(at + g.length).trim()].filter(Boolean).join(" "); }', 'return note.split(RIDE_SENTENCE).map(once).filter(Boolean).join(" "); }', /does not say its spot|said on \d+ of their rows/, B2, { bOnly: true }],
      ["the guide's words said on every ride", '...g.split(RIDE_SENTENCE).map(once), note.slice(at + g.length)', 'g, note.slice(at + g.length)', /the guide's words .* are said on \d+ rides/, GUIDE, { aOnly: true }],
      ["the guide's words not kept apart on the page's rides", 'if (x.guideNote) leg.guideNote = x.guideNote;', '', /the guide's words .* are said on \d+ rides/, GUIDE, { aOnly: true }],
      ['What we checked without it', 'to be back by ${fmt(plan.endBy)}.${leaveSpotDoubt(plan) ? " " + esc(leaveSpotDoubt(plan)) : ""}`);', 'to be back by ${fmt(plan.endBy)}.`);', /What we checked gives the leave-by/, B2, { bOnly: true }],
      ['the free time row without it', 'doubt = leaveSpotDoubt(plan) ? " " + esc(leaveSpotDoubt(plan)) : "";', 'doubt = "";', /free time row gives its leave-by/, B2, { bOnly: true }],
      ['the countdown card without it', 'const unsure = st.from && st.from.posDoubt && typeof unsureSpot === "function" ? unsureSpot(st.from) : "";', 'const unsure = "";', /countdown card's word/, B2, { bOnly: true }],
      ['the countdown bar without it', '${st.from && st.from.posDoubt ? ` · where ${esc(st.from.name)} is isn\'t sure` : ""}', '', /countdown bar on the Guide/, B2, { bOnly: true }],
      ['the printed ride without its own note', 'const own = typeof rideSays === "function" ? rideSays(leg, () => "") : "";', 'const own = "";', /printed day says/, B2, { bOnly: true }],
      ['one source named as the reason (as before E188)', "is isn't sure (its sources don't agree on where it is), so this ride's time", "is isn't sure (the travel guide and the encyclopedia put it in different places), so this ride's time", /names a reason the app is not told/, B2, { bOnly: true }],
      ["the countdown saying the day's last place isn't sure whatever it counts from, the phone's own position too", 'const unsure = st.from && st.from.posDoubt && typeof unsureSpot === "function" ? unsureSpot(st.from) : "";', 'const unsure = typeof leaveSpotDoubt === "function" ? leaveSpotDoubt(plan) : "";', /from the phone's own position the countdown still says/, B2, { bOnly: true }]];
    for (const [what, from, to, want, trips, opt] of PLANTS) { planted++;
      const n = html.split(from).length - 1; if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle "${from.slice(0, 50)}" is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html'); const found = [];
      for (const name of trips) { const r = await runTrip(browser, s2.base + 'index.html', name, opt).catch(e => ({ out: [`error: ${String(e.message || e).slice(0, 120)}`], B: null })); found.push(...r.out); }
      s2.close(); const hit = found.filter(x => want.test(x)); if (hit.length) caught++;
      check(`proof: the planted bug "${what}" is caught`, hit.length > 0, `the check did not see it (${found.length ? found[0].slice(0, 140) : 'nothing found'}): it is blind`);
      if (hit.length && process.env.VERBOSE) console.log(`   caught: ${hit[0].slice(0, 160)}`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close(); srv.close();
  const f = res.filter(r => !r.ok).length, proofs = process.env.NO_PROOF ? 'planted bugs NOT TESTED (NO_PROOF set)' : `${caught} of ${planted} planted bugs caught`;
  console.log(`\nNot-sure places (${TRIPS.length} trip(s), phone): ${res.length - f} passed, ${f} failed; ${real.days} days read, ${real.marked} with a place marked not sure; ${real.nt} parts NOT TESTED (listed); ${proofs}; ${Math.round((Date.now() - t0) / 1000)} s`);
  process.exitCode = f || !real.marked ? 1 : 0;
})().catch(e => { console.error('FAIL not-sure check crashed:', e); process.exitCode = 2; });
