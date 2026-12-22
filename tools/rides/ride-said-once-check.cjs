#!/usr/bin/env node
// Rules R-48 and R-49 screen check, the ride back said once and as it is (Dec 22): on the built Beta 2, the example trip
// with the timetables the app really ships and no ride lookup reachable (every outside request fails), every day with a
// time to be back. For each day's last ride (the way back to the ship, train or plane) and the countdown card:
//   A. one number for a ride timed on a departure: the Day plan's ride line says the same minutes as the chosen way's
//      own choice when that choice gives a leave-by (Rome ship day, Dec 22: the line read "Train · 1 h 52 min" beside "Train · 1 h 47 min ·
//      leave by 4:47 pm");
//   B. steps said as those of another departure ("The line and stops at your time may differ ...") name each ride's kind
//      and stops but never a line or train number (the 5:07 pm train back was said as "Train FR 8606", a 6:49 am train);
//   C. the countdown card gives each leave-by time once ("so leave by 4:47 pm. Train leaves at 5:07 pm: leave for the
//      station by 4:47 pm").
// Copies of the page with each of the three faults put back must fail (planted bugs).
// Usage: node tools/rides/ride-said-once-check.cjs [beta2-site]   (exit 1 on any failure)
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const fs = require('fs'), path = require('path'), http = require('http');
const ROOT = path.join(__dirname, '..', '..'), SITE = process.argv[2] || path.join(ROOT, 'beta2-site'), FILE = path.join(SITE, 'index.html');
const NOW = Date.UTC(2026, 11, 22, 18);
const PLANTS = [
  ['the ride line timed from the stop before, not from its leave-by', 'rideShownMin(it.leg, Math.max(it.time, KEngine.fin(it.leg.fitLeave) ? it.leg.fitLeave : -1))', 'rideShownMin(it.leg, it.time)'],
  ['another departure\'s steps say its train number', 'const ex = leg.otherDep || null, stepSaid = s => ex ?', 'const ex = leg.otherDep || null, stepSaid = s => false ?'],
  ['the card gives the same leave-by twice', 'const sameLeave = !!(R && st.now == null && R.leaveBy === st.leaveBy);', 'const sameLeave = false;']];
function serve(html) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  if (u === '/' || u === '/index.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(html); }
  const f = path.join(SITE, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  s.listen(0, () => res({ url: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
// The intro cards are marked seen; the page's clock is moved to NOW and keeps running.
const SEED = ([now]) => { try { const ls = localStorage; if (!ls.getItem('b2:__copied')) { ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1'); ls.setItem('b2:kairoute.lobbySeen', '1');
  ['intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } } catch (e) {}
  const R = Date, off = now - R.now(); function D(...a) { return new.target ? (a.length ? new R(...a) : new R(R.now() + off)) : new R(R.now() + off).toString(); }
  D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC; window.Date = D; };
const mins = s => { const m = /(?:(\d+) h ?)?(?:(\d+) min)?/.exec(s || ''); return m && (m[1] || m[2]) ? (+m[1] || 0) * 60 + (+m[2] || 0) : null; };
async function read(browser, html) {
  const sv = await serve(html), out = { days: [], errs: [] };
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, timezoneId: 'America/Chicago' });
  await ctx.addInitScript(SEED, [NOW]); await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  const p = await ctx.newPage(); p.on('pageerror', e => out.errs.push(String(e).slice(0, 200)));
  try {
    await p.goto(sv.url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    { const b = p.locator('[data-act="loadsample"]').first(); if (await b.isVisible().catch(() => false)) await b.click(); await p.waitForTimeout(5000); }
    const days = await p.evaluate(() => window.__kairouteDays());
    for (let i = 0; i < days.length; i++) { if (!/^(port|embark|departure)$/.test(days[i].type)) continue;
      await p.evaluate(i => window.__kairouteGo('plan', i), i); await p.waitForTimeout(1500);
      out.days.push(Object.assign({ i, where: days[i].dest || days[i].type }, await p.evaluate(() => { const tx = x => x.textContent.replace(/\s+/g, ' ').trim();
        const ls = [...document.querySelectorAll('#view .tl.leg')], e = ls[ls.length - 1], sub = document.getElementById('cdSub');
        if (!e) return { card: sub ? tx(sub) : '' };
        const head = (e.querySelector('.what > span') || e).cloneNode(true); head.querySelectorAll('.sub, .ridechips, .ridenote').forEach(x => x.remove());
        const on = e.querySelector('.ridechip.on');
        return { title: tx(head), chip: on ? tx(on) : '', subs: [...e.querySelectorAll('.ridesub')].map(tx), card: sub ? tx(sub) : '' }; }))); }
  } finally { await ctx.close(); sv.close(); }
  return out; }
function judge(r) {
  const bad = [], seen = { line: 0, other: 0, card: 0 };
  if (r.errs.length) bad.push('page errors: ' + r.errs.join(' | '));
  for (const d of r.days) { const at = 'day ' + d.i + ' (' + d.where + ')';
    // A. one number for the ride
    const c = / · (?:about )?((?:\d+ h ?)?(?:\d+ min)?) · leave by /.exec(d.chip || ''), t = /^[^·]+ · ((?:\d+ h ?)?(?:\d+ min)?) · /.exec(d.title || '');
    if (c && t && (d.subs || []).some(x => /It gets you there about /.test(x))) { seen.line++; if (mins(c[1]) !== mins(t[1])) bad.push(at + ': the ride back reads "' + d.title.slice(0, 50) + '" beside its own choice "' + d.chip + '"'); }
    // B. another departure's steps never name a line or train number
    for (const s of d.subs || []) { const k = s.indexOf('The line and stops at your time may differ'); if (k < 0) continue; seen.other++;
      const part = s.slice(k).split(/ Check the departure before you go\./)[0], n = /(?:^|[:;] |then (?:change to )?)((?:Train|Metro|Bus|Tram|Ferry|Funicular|Coach|Cable car)[^:;]*\d[^:;]*):/.exec(part);
      if (n) bad.push(at + ': the steps of another departure name its number ("' + n[1] + '")'); }
    // C. each leave-by once on the countdown card
    if (d.card) { seen.card++; const times = [...d.card.matchAll(/\bleave[^.:]*? by (\d{1,2}:\d{2}(?: ?[ap]m)?)/gi)].map(m => m[1]), twice = times.find((x, j) => times.indexOf(x) !== j);
      if (twice) bad.push(at + ': the countdown card gives the leave-by ' + twice + ' twice ("' + d.card.slice(0, 260) + '")'); } }
  for (const [k, what] of [['line', 'a ride back with a timed choice'], ['other', 'steps of another departure'], ['card', 'a countdown card']]) if (!seen[k]) bad.push('NOT TESTED: no ' + what + ' on the example trip');
  return { bad, seen }; }
(async () => {
  const html = fs.readFileSync(FILE, 'utf8'), browser = await chromium.launch(); let fails = 0, checks = 0;
  try {
    const r = await read(browser, html), j = judge(r); checks++;
    console.log('example trip: ' + r.days.length + ' days with a time to be back; ' + j.seen.line + ' ride lines beside a timed choice, ' + j.seen.other + ' steps of another departure, ' + j.seen.card + ' countdown cards read');
    if (j.bad.length) { fails++; j.bad.forEach(x => console.log('FAIL ' + x)); } else console.log('ok   the ride back is said once and as it is on every day with a time to be back');
    for (const [what, from, to] of PLANTS) { checks++;
      if (html.split(from).length !== 2) { console.log('FAIL: planted "' + what + '": the page no longer reads as expected (' + from.slice(0, 60) + ')'); fails++; continue; }
      const pb = judge(await read(browser, html.replace(from, to))).bad.filter(x => !/page errors|NOT TESTED/.test(x));
      if (pb.length) console.log('ok   planted "' + what + '" caught: ' + pb[0].slice(0, 200)); else { console.log('FAIL planted "' + what + '" not caught'); fails++; } }
  } finally { await browser.close(); }
  console.log('ride-said-once check: ' + checks + ' checks, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
