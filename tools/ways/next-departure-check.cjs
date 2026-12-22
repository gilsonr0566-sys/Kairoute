#!/usr/bin/env node
// Rule R-49 screen check, real next departure (Dec 7): on a built Beta 2, a ship day in Naples with a timetabled train back
// to the pier. A stand-in helper answers the ride lookup (no network). The plan must time the ride back from a departure
// the timetable lists, never from the average wait:
//   A. departures every 5 min all day, 20 min ride: the train is the ride back; the leave-by shown is a real departure
//      minus the walk to the station; that departure lands at least max(15 min, 30% of the ride) before "back by"; the card
//      names that departure; no "no timetable confirms" sentence on a timetabled ride.
//   B. departures listed only until 9:50 am (a partial answer): no afternoon departure is named, and the ride back is not
//      timed from a departure that isn't listed.
//   C. the answer names the day's quickest train by its own number, with the one departure it has (6:35 am), beside
//      every departure of the kind: the ride back is timed on a later one, the Day plan and the countdown card name
//      that one, the ride is named by its kind, and its steps are said first to be the 6:35 am departure's (E108).
// A and C, the ride said as it is (E111): the Day plan's ride back runs from when it leaves to when the departure it is
// timed on gets there; the time left before the back-by is said as spare, never folded into the ride; the end row, the
// printed plan and the countdown card say the same.
// The fit on the page's own engine: a departure already gone is never taken; the latest with the spare is.
// Copies of the page that ignore the spare, or take a departure already gone, or say the ride back with its spare folded
// in (E111), must fail (planted bugs).
// Usage: node tools/ways/next-departure-check.cjs [beta2-site]   (exit 1 on any failure)
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..'), SITE = process.argv[2] || path.join(ROOT, 'beta2-site');
const trip = { id: 't-next-dep', name: 'Next departure check', active: 1, style: 'mix', prefs: { pace: 'moderate', walk: 'medium', interests: [], party: 2, lang: 'English' }, lodging: {},
  days: [
    { id: 'n0', date: '2027-07-11', destination: 'At sea', type: 'sea', selected: null },
    { id: 'n1', date: '2027-07-12', destination: 'Naples', destOrig: 'Naples, Italy', cityKey: 'naples', type: 'port', portArrive: '07:00', allAboard: '18:30', tender: false, startTime: '07:30', selected: [] },
    { id: 'n2', date: '2027-07-13', destination: 'At sea', type: 'sea', selected: null }] };
const PIER = [40.8386, 14.2555], LEAD = 6;
const fmt = m => { const h = Math.floor(m / 60), mm = m % 60; return ((h + 11) % 12 + 1) + ':' + String(mm).padStart(2, '0') + ' ' + (h < 12 ? 'am' : 'pm'); };
const D = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h' + (m % 60 ? ' ' + (m % 60) + ' min' : '');
const parse = s => { const m = String(s).match(/(\d{1,2}):(\d{2}) (am|pm)/); if (!m) return null; return (+m[1] % 12 + (m[3] === 'pm' ? 12 : 0)) * 60 + +m[2]; };
const SCEN = {
  A: { step: 5, last: 1200, dur: 40, partial: false },
  B: { step: 30, last: 590, dur: 68, partial: true },
  C: { step: 30, last: 1200, dur: 40, partial: false, own: [395] } };
const depsOf = s => { const out = []; for (let t = 365; t <= s.last; t += s.step) out.push({ t, lead: LEAD, dur: s.dur }); return out; };
// Shaped as the helper's answer (worker/transit.js): names are strings, the path is [lng, lat] points.
// (C: the answer names the day's quickest train, known by its own number, with the one departure it has; every
// departure of the kind is beside it, as the helper and the timetables that come with the app send them.)
const trainOpt = (a, b, s) => { const all = depsOf(s), deps = s.own ? all.filter(d => s.own.includes(d.t)) : all, wait = Math.min(s.step * 0.5, 15) + 3;
  if (s.own) return Object.assign(trainOpt(a, b, Object.assign({}, s, { own: null })), { label: 'Train FR 77 + 1 change', steps: ['Train FR 77: Pompei Scavi to Napoli Garibaldi, ' + (s.dur - LEAD - 10) + ' min', 'Metro 1: Garibaldi to Municipio, 6 min'], deps, kindDeps: all, everySrc: 'none', everyN: 0 });
  return { mode: 'train', kind: 'Train', label: 'Train 1 + 1 change', operator: '', from: 'Pompei Scavi Villa dei Misteri', to: 'Municipio', mainFrom: 'Pompei Scavi Villa dei Misteri', mainTo: 'Napoli Garibaldi', changes: 1,
    ride: s.dur - LEAD - 4, wait, every: s.step, everySrc: 'timetable', everyN: deps.length, access: { how: 'walk', min: LEAD, km: 0.45 }, egress: { how: 'walk', min: 4, km: 0.3 },
    min: Math.round(s.dur + wait), km: 27, stops: 20, hours: '', fare: '', steps: ['Train: Pompei Scavi to Napoli Garibaldi, ' + (s.dur - LEAD - 10) + ' min', 'Metro 1: Garibaldi to Municipio, 6 min'], deps, kindDeps: deps, checked: '2026-12-07',
    path: [[a[1], a[0]], [b[1], b[0]]], fromPt: [a[1], a[0]], toPt: [b[1], b[0]], src: 'Transitous timetables (test)' }; };
async function run(html, s) {
  const sv = http.createServer((q, r) => { if (process.env.DUMP) console.log('GET', q.url); const f = path.join(SITE, path.basename(String(q.url).split('?')[0]));
    if (/\.js$/.test(f) && fs.existsSync(f)) { r.writeHead(200, { 'content-type': 'text/javascript' }); return r.end(fs.readFileSync(f)); }
    const u = String(q.url).split('?')[0]; if (u !== '/' && u !== '/index.html') { r.writeHead(404); return r.end(); } // no map library here: the check reads the plan, not the map
    r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); }).listen(0);
  const b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 412, height: 915 } }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push(String(e.stack || e).slice(0, 300)));
  await p.addInitScript(t => { if (!localStorage.getItem('b2:__c')) { localStorage.setItem('b2:__c', '1'); localStorage.setItem('b2:wayside.trip2', t); localStorage.setItem('b2:kairoute.lobbySeen', '1'); ['intro1', 'sunprincess1', 'spread1', 'bible1'].forEach(k => localStorage.setItem('b2:kairoute.' + k, '1')); } }, JSON.stringify(trip));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), async r => {
    const u = new URL(r.request().url()), H = { 'access-control-allow-origin': '*' };
    if (u.hostname === 'mock.test' && u.pathname === '/transit') { const body = JSON.parse(r.request().postData() || '{}');
      const results = (body.pairs || []).map(q => { const nearA = Math.abs(q.a[0] - 40.75) < 0.02 && Math.abs(q.a[1] - 14.487) < 0.03, nearB = Math.abs(q.b[0] - PIER[0]) < 0.02 && Math.abs(q.b[1] - PIER[1]) < 0.02;
        return nearA && nearB ? { opts: [trainOpt(q.a, q.b, s)], partial: s.partial } : { opts: [], partial: false }; });
      return r.fulfill({ contentType: 'application/json', headers: H, body: JSON.stringify({ results }) }); }
    if (u.hostname === 'mock.test' && u.pathname === '/status') return r.fulfill({ contentType: 'application/json', headers: H, body: '{"ok":true,"on":false,"left":0,"budget":0}' });
    return r.fulfill({ status: 503, headers: H, body: '{}' }); });
  await p.goto('http://localhost:' + sv.address().port + '/'); await p.waitForTimeout(2500);
  await p.evaluate(() => window.__kairouteMockHelper('https://mock.test', null, true));
  await p.evaluate(() => window.__kairouteEdit(1, { selected: ['pompeii-far'], autoEmpty: false }));
  await p.evaluate(() => window.__kairouteGo('plan', 1)); await p.waitForTimeout(9000);
  const back = await p.evaluate(() => { const it = ((window.__kairouteEngine2()[1] || {}).items || []); const rides = it.filter(x => x.t === 'ride'); const r = rides[rides.length - 1] || {}; return { kind: r.kind, min: r.min }; });
  // The fit itself, on the page's own engine: a departure already gone is never taken; the latest that lands with the
  // spare is (30% of the ride, at least 15 min).
  const unit = await p.evaluate(() => { const E = window.KEngine, D = (ts, dur) => ts.map(t => ({ t, lead: 5, dur })), o = (ts, dur) => ({ ans: { deps: D(ts, dur) } });
    const g = (x, from, by) => { const f = E.depFit(x, from, by); return f ? f.dep : null; }, run = []; for (let t = 700; t <= 900; t += 30) run.push(t);
    return { gone: g(o([600], 30), 700, 1000), short: g(o(run, 40), 650, 1000), long: g(o(run, 100), 650, 1000) }; });
  // The last ride of the day as the Day plan writes it, the departure the plan is timed on, and the countdown card's own.
  const leg = await p.evaluate(() => { const ls = [...document.querySelectorAll('#view .tl.leg')], e = ls[ls.length - 1]; if (!e) return null; const tx = x => x.textContent.replace(/\s+/g, ' ').trim();
    const head = (e.querySelector('.what > span') || e).cloneNode(true); head.querySelectorAll('.sub, .ridechips, .ridenote').forEach(x => x.remove()); // (the ride's own line, without its steps and choices)
    return { title: tx(head).slice(0, 140), subs: [...e.querySelectorAll('.ridesub')].map(tx), chips: [...e.querySelectorAll('.ridechip')].map(tx) }; });
  const fit = await p.evaluate(() => { const it = ((window.__kairouteEngine2()[1] || {}).items || []).filter(x => x.t === 'ride'), r = it[it.length - 1] || {}; return { dep: r.fitDep, leave: r.fitLeave }; });
  const live = await p.evaluate(() => { try { return window.__kairouteLiveTest.ride(1); } catch (e) { return { err: String(e) }; } });
  const said = await p.evaluate(() => { const rows = [...document.querySelectorAll('#view .tl')], e = rows.filter(r => ((r.querySelector('.dot') || {}).textContent || '') === 'E').pop(), tx = x => x ? x.innerText.replace(/\s+/g, ' ').trim() : null;
    let card = null, print = null; try { card = window.__kairouteLiveTest.alarm(1); } catch (er) { card = { err: String(er) }; }
    try { const h = document.createElement('div'); h.innerHTML = window.__kairoutePrintDay(1); const pe = [...h.querySelectorAll('tr.pend')].pop(), pl = [...h.querySelectorAll('tr.pleg')].pop(); print = { end: pe ? pe.querySelector('td').textContent.trim() : null, ride: pl ? pl.textContent.replace(/\s+/g, ' ').trim() : null, all: h.textContent.replace(/\s+/g, ' ').slice(0, 3000) }; } catch (er) { print = { err: String(er).slice(0, 160) }; }
    return { end: e ? tx(e.querySelector('.time')) : null, card, print }; });
  const txt = await p.evaluate(() => document.body.innerText);
  if (process.env.DUMP) console.log(await p.evaluate(() => { const ep = window.__kairouteEngine2()[1] || {}; let F = null; try { F = window.__kairouteFacts.day(1); } catch (e) { F = String(e); } return JSON.stringify({ F, r49: (window.__r49 || []).slice(-3), endBy: ep.endBy, end: ep.end, tail: (ep.items || []).slice(-4).map(x => ({ t: x.t, at: x.at, min: x.min, kind: x.kind, leaveAt: x.leaveAt, depAt: x.depAt, opts: (x.options || []).map(o => o.id + ':' + o.min) })) }); }));
  await b.close(); sv.close();
  const i = txt.lastIndexOf('Back at the ship'), j = txt.lastIndexOf('Free time', i), tail = j >= 0 && i > j ? txt.slice(j, i) : '';
  if (process.env.DUMP) console.log(txt.slice(Math.max(0, i - 1500), i + 300));
  return { back, tail, errs, unit, leg, fit, live, said }; }
// E111: the ride back said as it is, on the Day plan, the printed plan and the countdown card.
function asIs(name, s, r, bad) {
  const f = r.fit || {}, d = depsOf(s).find(x => x.t === f.dep), L = r.leg, S = r.said || {};
  if (!d || !L) { bad.push(name + ': NOT TESTED: no ride back timed on a listed departure to read'); return; }
  const arrive = d.t - LEAD + d.dur, endBy = parse((r.tail.match(/to be back by (\d{1,2}:\d{2} [ap]m)/) || [])[1]), leave = parse((r.tail.match(/Leave here by (\d{1,2}:\d{2} [ap]m)/) || [])[1]);
  if (endBy == null || leave == null || !(endBy > arrive)) { bad.push(name + ': NOT TESTED: no leave-by and back-by around the ride back'); return; }
  const m = / · (?:(\d+) h ?)?(?:(\d+) min)? · /.exec(L.title), shown = m && (m[1] || m[2]) ? (+m[1] || 0) * 60 + (+m[2] || 0) : null;
  if (shown == null) bad.push(name + ': NOT TESTED: the ride back shows no minutes ("' + L.title.slice(0, 80) + '")');
  else if (leave + shown !== arrive) bad.push(name + ': the ride back reads ' + D(shown) + ' from ' + fmt(leave) + ' (to ' + fmt(leave + shown) + '), but the ' + fmt(d.t) + ' departure gets there at ' + fmt(arrive));
  const want = 'It gets you there about ' + fmt(arrive) + ', with ' + D(endBy - arrive) + ' to spare before ' + fmt(endBy) + '.';
  if (!L.subs.some(t => t.includes(want))) bad.push(name + ': the ride back does not say "' + want + '"');
  if (L.subs.some(t => /Includes [^.]*spare/.test(t))) bad.push(name + ': the ride back folds the time left before ' + fmt(endBy) + ' into its own ("Includes ... spare")');
  const e = /^(BY|ARRIVE) (\d{1,2}:\d{2} [ap]m)$/i.exec(S.end || '');
  if (!e) bad.push(name + ': NOT TESTED: no time on the end row ("' + S.end + '")');
  else if (parse(e[2]) !== (/^by$/i.test(e[1]) ? endBy : arrive)) bad.push(name + ': the end row reads "' + S.end + '"; the ride gets there at ' + fmt(arrive) + ', back by ' + fmt(endBy));
  const P = S.print || {}; if (process.env.PRINTDUMP) console.log(name + ' print: ' + P.all);
  if (!P.end || !P.ride) bad.push(name + ': NOT TESTED: no printed plan to read (' + (P.err || 'no end row or ride') + ')');
  else { // (the printed page writes times as 17:29; under free time its end row is the time to be back by)
    const h24 = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), pe = /^(by )?(\d{2}:\d{2})$/.exec(P.end), wantP = 'It gets you there about ' + h24(arrive) + ', with ' + D(endBy - arrive) + ' to spare before ' + h24(endBy);
    if (!pe || pe[2] !== h24(pe[1] ? endBy : arrive)) bad.push(name + ': the printed plan\'s end row reads "' + P.end + '"; the ride gets there at ' + h24(arrive) + ', back by ' + h24(endBy));
    const pm = /, (?:(\d+) h ?)?(?:(\d+) min)?[:.]/.exec(P.ride), pmin = pm && (pm[1] || pm[2]) ? (+pm[1] || 0) * 60 + (+pm[2] || 0) : null;
    if (pmin == null || leave + pmin !== arrive) bad.push(name + ': the printed ride back reads ' + (pmin == null ? '?' : D(pmin)) + ' from ' + fmt(leave) + ', but the ' + fmt(d.t) + ' departure gets there at ' + fmt(arrive) + ' ("' + P.ride.slice(0, 60) + '")');
    if (!P.ride.includes(wantP)) bad.push(name + ': the printed ride back does not say "' + wantP + '" ("' + P.ride.slice(-120) + '")'); }
  const c = S.card || {}, cm = /(?:(\d+) h ?)?(?:(\d+) min)$/.exec(c.ride || ''), cmin = cm ? (+cm[1] || 0) * 60 + (+cm[2] || 0) : null;
  if (cmin == null || c.leaveBy == null) bad.push(name + ': NOT TESTED: the countdown card has no ride (' + (c.err || c.ride) + ')');
  else if (c.leaveBy + cmin !== arrive) bad.push(name + ': the countdown card reads "' + c.ride + '" from ' + fmt(c.leaveBy) + ', but the ' + fmt(d.t) + ' departure gets there at ' + fmt(arrive)); }
function judge(name, s, r) {
  const bad = [];
  if (r.errs.length) bad.push(name + ': page errors: ' + r.errs.join(' | '));
  const u = r.unit || {};
  if (u.gone !== null) bad.push(name + ': fit takes a departure already gone (' + u.gone + ')');
  if (u.short !== 880) bad.push(name + ': 40 min ride, back by 1000: fit gives ' + u.short + ', the latest listed (880) keeps 15 min spare');
  if (u.long !== 850) bad.push(name + ': 100 min ride, back by 1000: fit gives ' + u.long + ', the latest that keeps 30 min spare is 850');
  if (!r.tail) { bad.push(name + ': no free time before the ride back to the ship'); return bad; }
  const endBy = parse((r.tail.match(/to be back by (\d{1,2}:\d{2} [ap]m)/) || [])[1]), leave = parse((r.tail.match(/Leave here by (\d{1,2}:\d{2} [ap]m)/) || [])[1]);
  const named = [...r.tail.matchAll(/Next departure about (\d{1,2}:\d{2} [ap]m)/g)].map(m => parse(m[1]));
  const deps = depsOf(s);
  if (name === 'C') {
    // The departure the plan is timed on is the one the Day plan and the countdown card name, and the ride is not
    // named after a train the timetable lists at another time only (E108).
    const f = r.fit || {}, own = s.own[0], L = r.leg, lv = r.live && r.live.ride;
    if (r.back.kind !== 'train') bad.push('C: the ride back is ' + r.back.kind + ', not the timetabled train');
    if (!(f.dep > 0) || !deps.some(x => x.t === f.dep)) { bad.push('C: the ride back is not timed on a listed departure (' + f.dep + ')'); return bad; }
    if (f.dep === own) { bad.push('C: NOT TESTED: the plan takes the named train\'s own departure (update this check)'); return bad; }
    if (!lv) bad.push('C: the countdown card has no train back');
    else { if (lv.next !== f.dep) bad.push('C: the plan takes the ' + fmt(f.dep) + ' train and the countdown card names the ' + (lv.next == null ? 'none' : fmt(lv.next)) + ' one');
      if (lv.last == null || lv.last < f.dep) bad.push('C: the countdown card\'s last safe train (' + (lv.last == null ? 'none' : fmt(lv.last)) + ') is earlier than the one the plan takes (' + fmt(f.dep) + ')');
      if (lv.other !== true || lv.where) bad.push('C: the countdown card names the stop of the ' + fmt(own) + ' train ("' + lv.where + '") for the ' + fmt(f.dep) + ' departure, which is not that train\'s own'); }
    if (!L) { bad.push('C: no ride back on the Day plan'); return bad; }
    if (/FR 77/.test(L.title) || L.chips.some(c => /FR 77/.test(c))) bad.push('C: the ' + fmt(f.dep) + ' ride is named after a train that leaves once, at ' + fmt(own) + ' ("' + L.title.slice(0, 70) + '")');
    // (Dec 22: those steps keep each ride's kind and stops but never the other departure's line or train number.)
    const st = L.subs.find(t => /Pompei Scavi to Napoli Garibaldi/.test(t));
    if (!st) bad.push('C: NOT TESTED: the ride back shows no steps to read');
    else { if (!st.includes('The line and stops at your time may differ from this way, which the timetable lists for ' + fmt(own) + ': ')) bad.push('C: the ride\'s steps are the ' + fmt(own) + ' train\'s, without saying first that they are that departure\'s and may differ at the ride\'s own time ("' + st.slice(0, 110) + '")');
      if (/FR 77/.test(st) || !st.includes('Train: Pompei Scavi to Napoli Garibaldi')) bad.push('C: the steps of the ' + fmt(own) + ' departure name its train ("' + st.slice(0, 160) + '")'); }
    if (!named.includes(f.dep)) bad.push('C: the Day plan does not name the ' + fmt(f.dep) + ' departure the ride is timed on (names ' + (named.map(fmt).join(', ') || 'none') + ')');
    asIs('C', s, r, bad);
    return bad;
  }
  if (name === 'A') {
    if (r.back.kind !== 'train') bad.push('A: the ride back is ' + r.back.kind + ', not the timetabled train');
    if (endBy == null || leave == null) { bad.push('A: no leave-by / back-by on the free time row'); return bad; }
    const d = deps.find(x => x.t - LEAD >= leave);
    if (!d) bad.push('A: no listed departure after the leave-by ' + fmt(leave));
    else { const arrive = d.t - LEAD + d.dur, need = Math.max(15, Math.floor(0.3 * d.dur) - 2), spare = endBy - arrive; // dur runs from the walk to the station (as the helper gives it)
      if (spare < need) bad.push('A: leave by ' + fmt(leave) + ' catches the ' + fmt(d.t) + ', back at ' + fmt(arrive) + ': only ' + spare + ' min before ' + fmt(endBy) + ' (need ' + need + ')');
      if (!named.includes(d.t)) bad.push('A: the card does not name the ' + fmt(d.t) + ' departure (names ' + (named.map(fmt).join(', ') || 'none') + ')');
      if (d.t - LEAD - leave > s.step) bad.push('A: leave-by ' + fmt(leave) + ' is not tied to a departure (next one ' + fmt(d.t) + ')'); }
    if (/No timetable or live traffic confirms/.test(r.tail)) bad.push('A: a timetabled ride says no timetable confirms it');
    // The way's choice shows its own ride door to door, never the time from leaving to the back-by (Dec 9: "1 h 46 min").
    if (!r.tail.includes('Train 1 + 1 change · ' + s.dur + ' min · leave by ' + fmt(leave))) bad.push('A: the train choice does not read "' + s.dur + ' min · leave by ' + fmt(leave) + '"');
    asIs('A', s, r, bad);
  } else {
    for (const t of named) if (!deps.some(x => x.t === t)) bad.push('B: names a departure ' + fmt(t) + ' that the timetable does not list');
    if (r.back.kind === 'train' && leave != null && !deps.some(x => x.t - LEAD >= leave && x.t - LEAD + x.dur + 15 <= (endBy || 0))) bad.push('B: train back at ' + fmt(leave) + ' with no listed departure that fits');
  }
  return bad; }
(async () => {
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const PLANT = 'leave + +d.dur + slack > endBy';
  if (!html.includes(PLANT)) { console.log('FAIL: the page has no real-departure fit (' + PLANT + ')'); process.exit(1); }
  let fails = 0, checks = 0;
  for (const name of Object.keys(SCEN)) { const r = await run(html, SCEN[name]), bad = judge(name, SCEN[name], r); checks++;
    console.log((bad.length ? 'FAIL ' : 'ok   ') + name + ': ride back ' + r.back.kind + ' ' + r.back.min + ' min' + (bad.length ? '\n  ' + bad.join('\n  ') : '')); if (bad.length) fails++; }
  // Planted bug: the spare time is ignored when the departure is picked; scenario A must catch it.
  const planted = html.replace(PLANT, 'leave + +d.dur > endBy'), pr = await run(planted, SCEN.A), pbad = judge('A', SCEN.A, pr).filter(x => !/page errors/.test(x)); checks++;
  if (pbad.length) console.log('ok   planted "spare ignored" caught: ' + pbad[0]); else { console.log('FAIL planted "spare ignored" not caught'); fails++; }
  // Planted bug 3 (Dec 9): the choice shows the time from leaving to the back-by.
  const RIDE = 'min: fitOf(o) ? fitOf(o).ride : o.min,';
  if (!html.includes(RIDE)) { console.log('FAIL: the choice no longer reads its ride time as expected'); fails++; }
  const pc = await run(html.replace(RIDE, 'min: o.min,'), SCEN.A), cbad = judge('A', SCEN.A, pc).filter(x => !/page errors/.test(x)); checks++;
  if (cbad.length) console.log('ok   planted "choice shows the budget" caught: ' + cbad[0]); else { console.log('FAIL planted "choice shows the budget" not caught'); fails++; }
  // Planted bug 2 (review, Dec 8): a departure already gone is taken.
  const GONE = 'if (leave < from || leave + +d.dur + slack > endBy ||';
  if (!html.includes(GONE)) { console.log('FAIL: the fit no longer reads as expected (' + GONE + ')'); fails++; }
  const pg = await run(html.replace(GONE, 'if (leave + +d.dur + slack > endBy ||'), SCEN.A), gbad = judge('A', SCEN.A, pg).filter(x => !/page errors/.test(x)); checks++;
  if (gbad.length) console.log('ok   planted "departure already gone" caught: ' + gbad[0]); else { console.log('FAIL planted "departure already gone" not caught'); fails++; }
  // Planted bug 4 (Dec 15, E108): the card and the Day plan read only the named train's own departures.
  const OWN = '(list || depsOf(o)).filter(d => d.t - d.lead + d.dur + (slack || 0) <= endBy';
  if (!html.includes(OWN)) { console.log('FAIL: the safe departures no longer read as expected (' + OWN + ')'); fails++; }
  const po = await run(html.replace(OWN, '(o && o.deps || []).filter(d => d.t - d.lead + d.dur + (slack || 0) <= endBy'), SCEN.C), obad = judge('C', SCEN.C, po).filter(x => !/page errors/.test(x)); checks++;
  if (obad.length) console.log('ok   planted "the card reads the named train\'s own departures" caught: ' + obad[0]); else { console.log('FAIL planted "the card reads the named train\'s own departures" not caught'); fails++; }
  // Planted bug 5 (Dec 15, E108): a ride timed on another departure keeps the name of the day's quickest train.
  const NAMED = 'if (oth) { leg.otherDep = oth; leg.how = kindWord(x); }';
  if (!html.includes(NAMED)) { console.log('FAIL: the ride\'s name no longer reads as expected (' + NAMED + ')'); fails++; }
  const pn = await run(html.replace(NAMED, 'if (false) { leg.otherDep = oth; leg.how = kindWord(x); }'), SCEN.C), nbad = judge('C', SCEN.C, pn).filter(x => !/page errors/.test(x)); checks++;
  if (nbad.length) console.log('ok   planted "named after a train of another time" caught: ' + nbad[0]); else { console.log('FAIL planted "named after a train of another time" not caught'); fails++; }
  // Planted bug 6 (Dec 15, E108): the card names the named train's stop for a departure that is not that train's own.
  const STOP = 'const other = next ? !isOwn(next) : hasKind,';
  if (!html.includes(STOP)) { console.log('FAIL: the card\'s naming no longer reads as expected (' + STOP + ')'); fails++; }
  const ps = await run(html.replace(STOP, 'const other = false,'), SCEN.C), sbad = judge('C', SCEN.C, ps).filter(x => !/page errors/.test(x)); checks++;
  if (sbad.length) console.log('ok   planted "the card names another train\'s stop" caught: ' + sbad[0]); else { console.log('FAIL planted "the card names another train\'s stop" not caught'); fails++; }
  // Planted bugs 7-10 (Dec 17, E111): the ride back said with its spare folded in, on each screen that says it.
  for (const [what, from, to] of [
    ['the Day plan\'s ride back runs to the back-by', '${dur(nx && nx.type === "end" ? rideShownMin(it.leg, Math.max(it.time, KEngine.fin(it.leg.fitLeave) ? it.leg.fitLeave : -1)) : it.leg.min)}', '${dur(it.leg.min)}'],
    ['the ride back folds its spare into its time', 'const gets = last ? rideGetsIn(leg) : null, spare =', 'const gets = null, spare ='],
    ['the printed page has no free time before the way back', 'freeOn = F && F.left >= 30 && !(plan.dropped || []).length && !(plan.w && plan.w.straight), freeAt', 'freeOn = false, freeAt'],
    ['the countdown card says the time to the back-by', 'const L = st.leg, own = KEngine.fin(L.getsIn)', 'const L = st.leg, own = false && KEngine.fin(L.getsIn)']]) {
    if (html.split(from).length !== 2) { console.log('FAIL: planted "' + what + '": the page no longer reads as expected (' + from.slice(0, 60) + ')'); fails++; continue; }
    const pr2 = await run(html.replace(from, to), SCEN.A), b2 = judge('A', SCEN.A, pr2).filter(x => !/page errors/.test(x)); checks++;
    if (b2.length) console.log('ok   planted "' + what + '" caught: ' + b2[0]); else { console.log('FAIL planted "' + what + '" not caught'); fails++; } }
  console.log('next-departure check: ' + checks + ' checks, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
