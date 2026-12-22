// R-54 on the built page: the timetables that came with the app are read by the rules that keep them honest.
// The built app is opened on its example trip (a cruise with a ship day an hour from its city), with no helper and no
// map server (every outside request fails) and the clock set to one fixed day (the rule reads the calendar), and a
// made-up shipped timetable is put in by hand (window.__kairoutePackSet): a train for the ride out from the pier and
// one for the last ride back, each from a station 1.3 km from the ride's own start, every 5 minutes, quicker than the road.
//   1 THE RULE     which trip days a shipped timetable may stand in for (age, timetable season): the page's own answers
//                  for a table of days.
//   2 THE DAY      the ride out is on the shipped train and says when its timetable was checked, and, with the lookup
//                  not answering, that the timetable came with the app and other ways to go may not be shown (R-18);
//                  the leave-by for the
//                  last ride back is not later than with no shipped timetable; the countdown card's "last safe train"
//                  is not later than the one the plan takes (a quicker, later train is in the made-up timetable), and
//                  the card names the train as written; the departure taken can be reached from where the traveler is
//                  (E104: a timetable borrowed from a ride close by counts the way to its start).
//                  The train's stops are written as an operator's data file writes them; the Day plan and the
//                  countdown card name them as on the sign (R-11).
//   3 NOT USED     for another kind of day; when older than 45 days; when it is a boat; when a full live answer is
//                  there; and it is never saved on the phone.
//   4 A STAY       over days of different kinds: the line every kind has, with no departure times, said so.
//   5 THE WAY BACK the way back first (R-55): with a shipped train back slower than the taxi, the day of the app's own
//                  stops goes back by it with its stops done in time; filled with picks of the traveler's own until
//                  it no longer ends in time for that train, the day goes back by taxi and the Day plan says why, with
//                  the day the timetable was checked.
//   6 PLANTED      copies of the built page with one of these rules broken must fail the same reading.
// A reading that met nothing to read is NOT TESTED, never a pass.
// Usage: node tools/rides/pack-page-check.cjs
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), SITE = path.join(ROOT, 'beta2-site'), FILE = path.join(SITE, 'index.html');
const TRIP = 'the example trip', NOW = Date.UTC(2026, 11, 15, 18), log = s => console.log(s);
const PLANTS = [
  ['a shipped timetable of any age used', 'if (!KEngine.fin(t) || now - t > PACK_DAYS * 86400e3 || t - now > 2 * 86400e3) return false;', 'if (!KEngine.fin(t)) return false;'],
  ['a shipped timetable used across a timetable change', 'for (const c of packChangeDays(y)) if (c > lo && c <= hi) return false;', 'for (const c of packChangeDays(y)) if (c > lo && c <= hi) return true;'],
  ['a shipped timetable used on another kind of day', ['let rides = e.kinds[kinds[0]]; if (!rides) return', 'if (kinds.some(k => e.kinds[k] !== rides)) {'], ['let rides = e.kinds[kinds[0]] || e.kinds.wk || e.kinds.sa || e.kinds.su; if (!rides) return', 'if (kinds.some(k => e.kinds[k] && e.kinds[k] !== rides)) {']],
  ['a later departure of a shipped timetable called safe', '&& (!o.pack || (KEngine.fin(o.lastLeave) && d.t - d.lead <= o.lastLeave)));', ');'],
  ['a borrowed timetable\'s departures not counting the way to its start', 'Object.assign({}, q, { lead: (+q.lead || 0) + gA, dur: (+q.dur || 0) + g }', 'Object.assign({}, q, { lead: (+q.lead || 0), dur: (+q.dur || 0) }'],
  ['a shipped timetable kept beside a full live answer', 'if (!packList.length || (r && r.length && !r[0].partial)) return r;', 'if (!packList.length) return r;'],
  ['a taxi back past a shipped train that says nothing of it (R-55)', 'if (x.backMiss && x.backMiss.pack && x.kind === "taxi") leg.note = ', 'if (false) leg.note = '],
  ['the day never planned again to the shipped train back (R-55)', 'if (win.backFirst || !win.hard || !backMissOf(a)) return a;', 'if (true) return a;'],
  ['a shipped timetable\'s stops named as the operator\'s data file writes them (R-11)', 'return { rides: borrowGap(a, b, e, null, rides.map(tidyRide)), why: "", at: e.at, kind: kinds[0] };', 'return { rides: borrowGap(a, b, e, null, rides), why: "", at: e.at, kind: kinds[0] };'],
  ['a ride on a shipped timetable silent while the lookup is out (R-18)', 'const live = o => !!(o && o.ans && !o.ans.pack),', 'const live = o => !!(o && o.ans),'],
  ['a ride answer\'s text kept for good, not with the answer it was written for (R-25)', 'let t = textMemo.get(r); if (t === undefined) { t = JSON.stringify(given(r)); textMemo.set(r, t); } return t; };', 'const kk = a.lat + "," + a.lng + ">" + b.lat + "," + b.lng, mm = answerText.m || (answerText.m = new Map()); let t = mm.get(kk); if (t === undefined) { t = JSON.stringify(given(r)); mm.set(kk, t); } return t; };'],
  ['the rides handed out before kept for a ride whose rides changed (R-25)', 'if (last && r && last.length === r.length && r.every((o, i) => o === last[i])) r = last;', 'if (last && r && last.length === r.length) r = last;'],
  ['the ride back\'s end row at the end of its spare, not when its train gets there (E111)', 'tcell(getsIn != null && getsIn <= it.time ? Object.assign({}, it, { time: getsIn }) : it)', 'tcell(it)'],
  ['a shipped boat read', '&& String(o.mode || o.kind || "").toLowerCase() !== "ferry").map(o => Object.assign(o, { pack: at, at: when }))', ').map(o => Object.assign(o, { pack: at, at: when }))'],
];
function serve(file) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u === '/' || u === '/index.html' ? file : path.join(SITE, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  s.listen(0, () => res({ url: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
// The intro cards are marked seen; the page's clock is moved to NOW and keeps running.
const SEED = ([now]) => { try { const ls = localStorage; if (!ls.getItem('b2:__copied')) { ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1'); ls.setItem('b2:kairoute.lobbySeen', '1');
  ['intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } } catch (e) {}
  const R = Date, off = now - R.now(); function D(...a) { return new.target ? (a.length ? new R(...a) : new R(R.now() + off)) : new R(R.now() + off).toString(); }
  D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC; window.Date = D; };
const iso = t => new Date(t).toISOString().slice(0, 10), DAY = 86400e3, clock = s => { const m = /(\d{1,2}):(\d{2})\s*(am|pm)/i.exec(String(s)); return m ? ((+m[1] % 12) + (/pm/i.test(m[3]) ? 12 : 0)) * 60 + +m[2] : null; };
// Its two stops are written as an operator's data file writes them (R-11, E107: the town in capitals, a bar, the
// operator's stop code); the screens must write them as on the sign.
const RAW_A = 'SHIPPED | Station A # f233', RAW_B = 'SHIPPED | Station B # f71', DATA_MARKS = /#\s*f\d|\||SHIPPED/;
// A shipped train as tools/rides/pack.cjs ships it: its departures as a row of numbers (t, lead, dur), every 5 minutes.
// (fastAfter: the departures after that time of day are 15 minutes quicker, so a later one could still arrive in time.)
// (slow: { part, every }: the ride as a share of the road's time and the minutes between trains, for a train slower than the taxi.)
function shipped(a, b, at, kinds, min, name, fastAfter, slow) { const step = (slow && slow.every) || 5, ride = Math.max(10, Math.round(min * ((slow && slow.part) || 0.45))), dur = ride + 10, d = [], K = []; for (let t = 300; t <= 1410; t += step) { const du = fastAfter != null && t > fastAfter ? dur - 15 : dur; d.push(t, 5, du); K.push(t, 5, du, 5); }
  const o = mode => ({ mode, kind: mode[0].toUpperCase() + mode.slice(1), label: name, from: RAW_A, to: RAW_B, changes: 0, ride, wait: Math.ceil(step / 2), every: step, everySrc: 'timetable', everyN: 5, access: { how: 'walk', min: 5, km: 0.4 }, egress: { how: 'walk', min: 5, km: 0.4 },
    min: dur + Math.ceil(step / 2), km: 60, stops: 3, hours: '', fare: '', steps: [name + ': ' + RAW_A + ' to ' + RAW_B + ', ' + ride + ' min'], d, checked: at, path: [[a.lng, a.lat], [b.lng, b.lat]] });
  const ans = mode => ({ o: [o(mode)], K: { [mode[0].toUpperCase() + mode.slice(1)]: K } }), out = {}; for (const [kd, mode] of Object.entries(kinds)) out[kd] = ans(mode);
  return [a.lat, a.lng, b.lat, b.lng, at, out]; }
async function read(browser, url, first) {
  const fails = [], seen = { rule: 0, out: 0, back: 0, safe: 0, reach: 0, kind: 0, old: 0, boat: 0, live: 0, kept: 0, stay: 0, first: 0, said: 0, wait: 0, words: 0, text: 0, asis: 0, asisBy: 0 };
  const errs = [], ctxs = [], pages = [];
  // The example trip on a fresh page (nothing kept from a reading before).
  const open = async () => { const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, timezoneId: 'America/Chicago' }); ctxs.push(ctx);
    await ctx.addInitScript(SEED, [NOW]);
    await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e).slice(0, 200))); pages.push(p);
    await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    // R-25: every text the page gives the planner for a ride answer is compared with the answer written out (the engine's
    // own mode for the checks), through everything this reading does: timetables put in, taken out and replaced.
    await p.evaluate(() => { if (typeof KEngine !== 'undefined') KEngine.textCheck = { n: 0, bad: 0 }; });
    { const b = p.locator('[data-act="loadsample"]').first(); if (await b.isVisible().catch(() => false)) await b.click(); await p.waitForTimeout(5000); }
    // The timetables the build really ships are taken out: every reading starts from the trip with no shipped timetable
    // and puts its own made-up one in (Dec 15: once the real look-ups shipped a train for this trip's ship day, "the day
    // with no shipped timetable" was read with one, and a made-up quicker train read as a later leave-by).
    await p.evaluate(() => { if (typeof window.__kairoutePackSet === 'function') window.__kairoutePackSet([]); }); await p.waitForTimeout(600);
    return p; };
  try {
    let p = await open();
    if (!(await p.evaluate(() => typeof window.__kairoutePackSet === 'function' && typeof window.__kairouteEngine2 === 'function'))) { fails.push('the page has no shipped-timetable code to read (window.__kairoutePackSet)'); return { fails, seen }; }
    // 1: the rule's own answers.
    const now = NOW;
    const dec = y => { const d1 = new Date(Date.UTC(y, 11, 1)).getUTCDay(); return Date.UTC(y, 11, 1 + ((7 - d1) % 7) + 7, 12); }, ch = [dec(new Date(now).getUTCFullYear() - 1), dec(new Date(now).getUTCFullYear()), dec(new Date(now).getUTCFullYear() + 1)];
    const table = [['checked 5 days ago, a day 200 days ahead', iso(now - 5 * DAY), iso(now + 200 * DAY), true], ['checked 5 days ago, a trip with no dates', iso(now - 5 * DAY), '', true],
      ['checked 44 days ago, a day 200 days ahead', iso(now - 44 * DAY), iso(now + 200 * DAY), true], ['checked 46 days ago, a day 200 days ahead', iso(now - 46 * DAY), iso(now + 200 * DAY), false],
      ['checked 60 days ago, a trip with no dates', iso(now - 60 * DAY), '', false], ['checked 5 days from now (a wrong clock)', iso(now + 5 * DAY), iso(now + 200 * DAY), false]];
    // A day the helper would look up on its own date, with and without a timetable change between: against a clock set beside the change.
    for (const cd of ch) { const at = iso(cd - 20 * DAY), n2 = cd - 12 * DAY; table.push(['checked 20 days before a timetable change, a day 3 days after it, read 12 days before it', at, iso(cd + 3 * DAY), false, n2], ['the same check, a day 11 days before the change', at, iso(cd - 11 * DAY), true, n2]); }
    for (const [what, at, day, want, n2] of table) { const got = await p.evaluate(([at, day, now]) => window.__kairoutePackUse(at, day, now), [at, day, n2 || now]); seen.rule++; if (got !== want) fails.push(`the rule: ${what}: the page says ${got ? 'use it' : 'do not use it'}`); }
    if (first && fails.length) return { fails, seen };
    // 2: the day. The trip's first ship day with a ride of 12 km or more out and back, as planned with no shipped timetable.
    const days = await p.evaluate(() => window.__kairouteDays()), plans0 = await p.evaluate(() => window.__kairouteEngine2());
    const kindOf = d => { const t = d.date ? Date.parse(d.date + 'T12:00:00Z') : NaN, w = isFinite(t) ? new Date(t).getUTCDay() : 3; return w === 0 ? 'su' : w === 6 ? 'sa' : 'wk'; };
    const ridesOf = ep => (ep && ep.items || []).filter(x => x.t === 'ride'), firstLast = ep => { const r = ridesOf(ep); return r.length >= 2 ? [r[0], r[r.length - 1]] : null; };
    const di = days.findIndex((d, i) => d.type === 'port' && firstLast(plans0[i]) && firstLast(plans0[i]).every(x => x.km >= 12 && x.from && x.to && x.mode !== 'boat'));
    if (di < 0) { fails.push(`NOT TESTED: ${TRIP} has no ship day with a long ride out and back`); return { fails, seen }; }
    const d = days[di], kd = kindOf(d), [out0, back0] = firstLast(plans0[di]), endBy = plans0[di].endBy, at = iso(now - 5 * DAY);
    const off = pt => ({ lat: +(pt.lat + 0.012).toFixed(5), lng: pt.lng }); // a station 1.3 km from the ride's own start
    // (The train back runs 15 minutes quicker after the departure that leaves when the ride with no shipped timetable does:
    // by its own times a later train would still be back in time, and the rule must not call it safe.)
    const gA = await p.evaluate(([a, b]) => KEngine.gapMin(KEngine.hav(a, b)), [back0.from, off(back0.from)]), fastAfter = endBy - back0.min + 5 + gA;
    const packOf = (kinds, when) => [shipped(off(out0.from), out0.to, when, kinds, out0.min, 'Train Shipped Out'), shipped(off(back0.from), back0.to, when, kinds, back0.min, 'Train Shipped Back', fastAfter)];
    const setPack = async pack => { await p.evaluate(pk => { window.__kairoutePackSet(pk); }, pack); await p.waitForTimeout(400); return p.evaluate(() => window.__kairouteEngine2()); };
    const say = async () => { await p.evaluate(i => window.__kairouteGo('plan', i), di); await p.waitForTimeout(1200); return p.evaluate(() => [...document.querySelectorAll('.ridesub')].map(e => e.textContent.replace(/\s+/g, ' ').trim())); };
    const packedRide = x => !!(x && x.ans && x.ans.pack);
    { const plans = await setPack(packOf({ [kd]: 'train' }, at)), [o1, b1] = firstLast(plans[di]) || [];
      if (!packedRide(o1)) fails.push(`day ${di + 1}: with a shipped train for the ride out, the ride out is ${o1 ? o1.how + ' (' + o1.min + ' min)' : 'missing'}, not on it`);
      else { seen.out++; const subs = await say(), txt = subs.join(' / ');
        // The stops' names as on the sign (R-11, E107).
        if (subs.some(t => /Shipped, Station A/.test(t))) seen.words++; for (const t of subs) if (DATA_MARKS.test(t)) fails.push(`day ${di + 1}: a ride names a stop as the operator's data file writes it ("${t.slice(0, 200)}")`);
        if (!/timetable checked/i.test(txt)) fails.push(`day ${di + 1}: the ride out is on a shipped timetable and the Day plan does not say when it was checked ("${txt.slice(0, 160)}")`);
        // While the lookup is out (this page reaches no helper) the ride says its timetable is the one that came with the
        // app and that other ways to go may not be shown: a boat is never shipped (R-18; Dec 15, the release check).
        if (subs.some(t => /can't reach its ride lookup right now: the timetable used came with the app \(checked [^)]+\), and other ways to go may not be shown/.test(t))) seen.wait++;
        else fails.push(`day ${di + 1}: the ride out is on a shipped timetable with the ride lookup not answering, and the Day plan does not say that its timetable came with the app and that other ways to go may not be shown ("${txt.slice(0, 200)}")`);
        if (!(o1.min >= o1.ans.min && (o1.steps || []).some(s => /Allow \d+ min to reach this route's start/.test(s)))) fails.push(`day ${di + 1}: the shipped train's station is 1.3 km from the ride's start and the ride does not count the way there (${o1.min} min, steps: ${(o1.steps || []).join('; ').slice(0, 120)})`); }
      if (!b1 || !back0) fails.push(`day ${di + 1}: no last ride to read`);
      else { seen.back++; if (b1.min < back0.min) fails.push(`day ${di + 1}: with a shipped train the leave-by for the last ride back is later (${b1.how}, ${b1.min} min before the time to be back; ${back0.how}, ${back0.min} min with none)`);
        for (const o of b1.options || []) if (o.ans && o.ans.pack && o.min < back0.min) fails.push(`day ${di + 1}: the last ride back offers the shipped train with a later leave-by (${o.min} min before the time to be back; ${back0.min} with none)`);
        if (packedRide(b1) && isFinite(b1.fitLeave) && isFinite(b1.fitDep)) {
          seen.reach++; if (b1.fitDep - b1.fitLeave < 5 + gA) fails.push(`day ${di + 1}: the train back leaves ${b1.fitDep - b1.fitLeave} min after the traveler is told to go, and its station is ${5 + gA} min away (5 from the route's own start, which is 1.3 km from the stop)`);
          // The countdown card of the day (the same card that counts down on the day): the last safe train it names.
          await say(); const R = await p.evaluate(i => window.__kairouteLiveTest.ride(i), di), sub = await p.evaluate(() => (document.getElementById('cdSub') || {}).textContent || ''), m = /Last safe train: (\d{1,2}:\d{2}\s*[ap]m)/i.exec(sub) || /leaves [^:]*? at (\d{1,2}:\d{2}\s*[ap]m)(?:: leave for the station by [^.]*)?\. (?:Check its station and platform before you go\. )?This is the last train/i.exec(sub);
          const hm = t => `${Math.floor(t / 60) % 12 || 12}:${String(t % 60).padStart(2, '0')} ${t < 720 ? 'am' : 'pm'}`;
          if (R && R.ride && isFinite(R.ride.last) && m) { seen.safe++;
            if (R.ride.last > b1.fitDep || clock(m[1]) > b1.fitDep) fails.push(`day ${di + 1}: the countdown card calls the ${m[1]} train the last safe one; the plan takes the one at ${hm(b1.fitDep)}, the latest that leaves no later than the ride with no shipped timetable`);
            if (R.leaveBy > endBy - back0.min) fails.push(`day ${di + 1}: the countdown card says leave by ${hm(R.leaveBy)}; with no shipped timetable it is ${hm(endBy - back0.min)}`);
            if (DATA_MARKS.test(sub)) fails.push(`day ${di + 1}: the countdown card names a stop as the operator's data file writes it ("${sub.slice(0, 260)}")`); else seen.words++;
            if (!/\. Train to Shipped, Station B leaves Shipped, Station A at /.test(sub) || !/: Train Shipped Back \d/.test(sub)) fails.push(`day ${di + 1}: the countdown card does not name the train back as written ("${sub.slice(0, 260)}")`); }
          // The ride back said as it is (R-49, E111): the end row arrives when the departure the plan takes gets there (from
          // its timetable row), the ride's minutes run to that time, and the rest before the back-by is said as spare.
          const a = R && R.ride ? R.ride.arrives : null, S = await p.evaluate(() => { const rows = [...document.querySelectorAll('#view .tl')], e = rows.filter(r => ((r.querySelector('.dot') || {}).textContent || '') === 'E').pop(), ls = [...document.querySelectorAll('#view .tl.leg')], l = ls[ls.length - 1], tx = x => x ? x.innerText.replace(/\s+/g, ' ').trim() : '';
            return { end: e ? tx(e.querySelector('.time')) : '', ride: l ? tx(l) : '' }; }), D = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
          if (!isFinite(a)) fails.push(`day ${di + 1}: NOT TESTED: the countdown names no departure for the train back`);
          else { const want = `It gets you there about ${hm(a)}, with ${D(endBy - a)} to spare before ${hm(endBy)}.`, e = /^(ARRIVE|BY) (\d{1,2}:\d{2}\s*[ap]m)$/i.exec(S.end);
            if (!S.ride.includes(want)) fails.push(`day ${di + 1}: the train back does not say "${want}" ("${S.ride.slice(0, 200)}")`);
            if (/Includes [^.]*spare/.test(S.ride)) fails.push(`day ${di + 1}: the train back folds its spare into its own time ("${S.ride.slice(0, 160)}")`);
            if (!e) fails.push(`day ${di + 1}: NOT TESTED: no time on the end row ("${S.end}")`);
            else if (/^by$/i.test(e[1])) { seen.asisBy++; if (clock(e[2]) !== endBy) fails.push(`day ${di + 1}: the end row reads "${S.end}", the time to be back by is ${hm(endBy)}`); }
            else { seen.asis++; if (clock(e[2]) !== a) fails.push(`day ${di + 1}: the end row reads "${S.end}", the train back the plan takes gets there at ${hm(a)}`); } } } } }
    if (first && fails.length) return { fails, seen };
    // 3: not used.
    { const other = kd === 'su' ? 'wk' : 'su', plans = await setPack(packOf({ [other]: 'train' }, at)), [o1] = firstLast(plans[di]) || []; seen.kind++;
      if (packedRide(o1) || ridesOf(plans[di]).some(x => packedRide(x) || (x.options || []).some(o => o.ans && o.ans.pack))) fails.push(`day ${di + 1} is a ${kd === 'wk' ? 'weekday' : kd === 'sa' ? 'Saturday' : 'Sunday'}: a timetable shipped only for a ${other === 'su' ? 'Sunday' : 'weekday'} is used on it`); }
    if (first && fails.length) return { fails, seen };
    { const plans = await setPack(packOf({ [kd]: 'train' }, iso(now - 50 * DAY))); seen.old++;
      if (ridesOf(plans[di]).some(x => packedRide(x) || (x.options || []).some(o => o.ans && o.ans.pack))) fails.push(`day ${di + 1}: a timetable checked 50 days ago is used`); }
    if (first && fails.length) return { fails, seen };
    { const n = await p.evaluate(pk => window.__kairoutePackSet(pk), packOf({ [kd]: 'ferry' }, at)); seen.boat++; if (n) fails.push('a shipped boat is read (the pack kept ' + n + ' rides that are boats)'); }
    if (first && fails.length) return { fails, seen };
    { await setPack(packOf({ [kd]: 'train' }, at));
      const live = [{ id: 'bus|Live Bus', mode: 'bus', kind: 'Bus', label: 'Live Bus', from: 'Live Stop A', to: 'Live Stop B', ride: out0.min, wait: 5, every: 20, everySrc: 'timetable', everyN: 5, access: { how: 'walk', min: 3 }, egress: { how: 'walk', min: 3 }, min: out0.min + 20, km: 60, steps: ['Live Bus: Live Stop A to Live Stop B, ' + out0.min + ' min'], deps: Array.from({ length: 60 }, (_, i) => ({ t: 300 + i * 20, lead: 3, dur: out0.min + 6 })), checked: iso(now) }];
      await p.evaluate(([a, b, kd, opts]) => window.__kairouteTransitSet([{ a, b, kd, opts }]), [out0.from, out0.to, kd, live]); await p.waitForTimeout(600);
      const plans = await p.evaluate(() => window.__kairouteEngine2()), [o1] = firstLast(plans[di]) || []; seen.live++;
      if (packedRide(o1) || (o1 && (o1.options || []).some(o => o.ans && o.ans.pack))) fails.push(`day ${di + 1}: a full live answer is there for the ride out (a bus), and the shipped train is still on offer beside it`);
      const kept = await p.evaluate(() => { let s = ''; for (let i = 0; i < localStorage.length; i++) s += localStorage.getItem(localStorage.key(i)) || ''; return /"pack":"\d{4}-/.test(s) || /Train Shipped/.test(s); }); seen.kept++;
      if (kept) fails.push('a shipped timetable was saved on the phone (it must come from the app each time, never from the phone\'s own store)'); }
    if (first && fails.length) return { fails, seen };
    // 4: a stay over days of different kinds.
    { const si = days.findIndex((x, i) => x.type !== 'port' && x.type !== 'sea' && i > 0 && i < days.length - 1 && ridesOf(plans0[i]).some(r => r.km >= 12 && r.mode !== 'boat') && days.some((y, j) => j !== i && (y.city || y.dest) === (x.city || x.dest) && kindOf(y) !== kindOf(x)));
      if (si >= 0) { const r0 = ridesOf(plans0[si]).find(r => r.km >= 12 && r.mode !== 'boat'), kinds = [...new Set(days.filter(y => (y.city || y.dest) === (days[si].city || days[si].dest)).map(kindOf))];
        const pk = shipped(r0.from, r0.to, at, { wk: 'train', sa: 'train', su: 'train' }, r0.min, 'Train Shipped Stay'); pk[5].sa.o[0].min += 9; pk[5].su.o[0].min += 17; // three different answers
        await setPack([pk]); const got = await p.evaluate(([a, b]) => window.__kairoutePackFor(a, b), [r0.from, r0.to]);
        if (kinds.length > 1) { seen.stay++; if (got.rides && got.rides.some(o => o.deps)) fails.push(`day ${si + 1}: a stay over ${kinds.join(', ')} days is given a shipped timetable's departure times (they may be another day's)`);
          if (got.rides && !got.rides.every(o => o.min >= pk[5].su.o[0].min)) fails.push(`day ${si + 1}: a stay over different kinds of day is not planned on the slowest day's time`); } } }
    if (first && fails.length) return { fails, seen };
    // 5 (R-55, the way back first): a shipped train back that is slower than the taxi, every half hour, so its last
    // departure in time leaves before the taxi would. The day of the app's own stops goes back by it, its stops done
    // in time for it. Then the traveler adds sights of their own until the day no longer ends in time for that train:
    // it goes back by taxi, and the Day plan says why, with the real departure and the day the timetable was checked.
    // (Read on a fresh page: the live answer of reading 3 is not there, and this reading changes the picks.)
    { p = await open();
      const pk = [shipped(off(out0.from), out0.to, at, { [kd]: 'train' }, out0.min, 'Train Shipped Out'), shipped(off(back0.from), back0.to, at, { [kd]: 'train' }, back0.min, 'Train Slow Back', null, { part: 0.9, every: 30 })];
      const plans = await setPack(pk), ep = plans[di], [, b1] = firstLast(ep) || [], stopIds = e => (e && e.items || []).filter(x => x.t === 'stop').map(x => x.id);
      const hm = t => `${Math.floor(t / 60) % 12 || 12}:${String(Math.round(t) % 60).padStart(2, '0')} ${t < 720 ? 'am' : 'pm'}`;
      if (!(packedRide(b1) && isFinite(b1.fitLeave))) fails.push(`day ${di + 1}: with a slower shipped train that arrives in time, the day of the app's own stops goes back by ${b1 ? b1.how + ' (' + b1.min + ' min)' : 'nothing'}: the way back is not chosen first`);
      else { seen.first++; const k = ep.items.indexOf(b1), pv = ep.items[k - 1], st = pv ? (pv.at || 0) + (pv.t === 'start' ? 0 : pv.min || 0) : null;
        if (st != null && st > b1.fitLeave + 0.5) fails.push(`day ${di + 1}: the day's stops end at ${hm(st)}, after the time to leave for the train back (${hm(b1.fitLeave)})`);
        if (ep.over) fails.push(`day ${di + 1}: planned to the train back, the day runs over`);
        // The traveler makes the day fuller: sights of the place that are not on the plan, the shortest first, added one
        // at a time (the add a tick makes), until the day no longer ends in time for the train and goes back by taxi.
        const bk = await p.evaluate(() => window.__kairouteBucket()), on = new Set(stopIds(ep).map(String));
        const cands = ((((bk.cities || {})[(bk.days[di] || {}).city] || {}).sites) || []).filter(x => !on.has(String(x.id)) && !x.far && (x.minutes || 30) <= 45)
          .sort((x, y) => (x.minutes || 30) - (y.minutes || 30) || String(x.id).localeCompare(String(y.id))).slice(0, 8);
        await p.evaluate(i => window.__kairouteGo('plan', i), di); await p.waitForTimeout(800);
        for (const c of cands) {
          await p.evaluate(id => { try { return window.__kairouteTryAdd(id); } catch (e) { return String(e && e.message); } }, c.id); await p.waitForTimeout(1800);
          await p.evaluate(() => { const x = document.querySelector('[data-act="fitcancel"]'); if (x) x.click(); }); await p.waitForTimeout(300);
          const e2 = (await p.evaluate(() => window.__kairouteEngine2()))[di], [, b2] = firstLast(e2) || [];
          if (!(b2 && b2.kind === 'taxi' && b2.backMiss)) continue;
          seen.said++; await p.evaluate(i => window.__kairouteGo('plan', i), di); await p.waitForTimeout(1200);
          const txt = await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '));
          const m = /Planned by taxi: today's stops end too late for the last train known to arrive in time \((\d{1,2}:\d{2} [ap]m), timetable checked [A-Z][a-z]{2}\.? \d{1,2}\)\./.exec(txt);
          if (!m) fails.push(`day ${di + 1}: with the traveler's own picks added (${stopIds(e2).length} stops), the day goes back by taxi past a shipped train that arrives in time, and the Day plan does not say why with the day the timetable was checked`);
          else if (clock(m[1]) !== Math.round(b2.backMiss.dep)) fails.push(`day ${di + 1}: the reason names the ${m[1]} train; the last one that arrives in time leaves at ${hm(b2.backMiss.dep)}`);
          break; } } }
    if (errs.length) fails.push('the page threw: ' + errs[0]);
    for (const q of pages) { const tc = await q.evaluate(() => typeof KEngine !== 'undefined' && KEngine.textCheck ? KEngine.textCheck : null).catch(() => null); if (!tc) continue; seen.text += tc.n;
      if (tc.bad) fails.push(`the text the page gave the planner for a ride answer was not that answer's own text ${tc.bad} time(s) of ${tc.n}: a plan could stand on a timetable that has changed (R-25)`); }
  } catch (e) { fails.push('the check could not read the page: ' + String(e && e.message).slice(0, 200)); }
  finally { for (const c of ctxs) await c.close().catch(() => {}); }
  return { fails, seen };
}
(async () => {
  if (!fs.existsSync(FILE)) { log('NOT TESTED: no built app (run sh build-beta2.sh)'); process.exit(1); }
  const browser = await chromium.launch(); let bad = 0; const html = fs.readFileSync(FILE, 'utf8');
  const srv = await serve(FILE), r = await read(browser, srv.url); srv.close();
  log(`1-4 ${TRIP}: ${r.seen.rule} days asked of the rule; ride out on the shipped train ${r.seen.out}, last ride back read ${r.seen.back}, its departure reachable ${r.seen.reach}, the countdown card\'s last safe train read ${r.seen.safe}, stops named as on the sign ${r.seen.words}, the ride back said as it is ${r.seen.asis} (end row ARRIVE) + ${r.seen.asisBy} (BY); not used: another kind of day ${r.seen.kind}, too old ${r.seen.old}, a boat ${r.seen.boat}, beside a live answer ${r.seen.live}, saved on the phone ${r.seen.kept}; a stay over different kinds of day ${r.seen.stay}; the way back first (R-55): the app's day on the slower shipped train ${r.seen.first}, the reason read on the traveler's fuller day ${r.seen.said}; texts the page gave for ride answers compared with the answers (R-25): ${r.seen.text}`);
  if (r.fails.length) { bad += r.fails.length; log(`FAIL ${r.fails.length}:`); r.fails.forEach(f => log('       ' + f)); }
  else if (!r.seen.rule || !r.seen.out || !r.seen.back || !r.seen.reach || !r.seen.safe || !r.seen.stay || !r.seen.first || !r.seen.said || !r.seen.wait || r.seen.words < 2 || !r.seen.text || !(r.seen.asis + r.seen.asisBy)) { bad++; log('NOT TESTED: a reading met nothing to read (see the counts above)'); }
  else log('ok   a shipped timetable is used only for its own kind of day, fresh, in its season, never a boat, never beside a full live answer, never saved; it never moves a leave-by later, and what the Day plan says of it is true');
  for (const [name, from, to] of PLANTS) {
    const fr = [].concat(from), tt = [].concat(to); // (a planted bug may take more than one piece of the rule's text)
    if (fr.some(x => html.split(x).length !== 2)) { log(`NOT TESTED 6 planted (${name}): the rule's text is not in the built page once (update this check)`); bad++; continue; }
    const f = path.join(os.tmpdir(), `pack-page-${process.pid}.html`); fs.writeFileSync(f, fr.reduce((h, x, k) => h.replace(x, () => tt[k]), html));
    const s2 = await serve(f), m = (await read(browser, s2.url, true)).fails; s2.close(); fs.rmSync(f, { force: true });
    if (m.length) log(`6 PLANTED   caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 150)}...)`);
    else { bad++; log(`6 PLANTED   MISSED: ${name}: the check found nothing`); } }
  await browser.close();
  log(`pack-page-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
