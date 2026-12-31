#!/usr/bin/env node
// Rule R-25 screen check, opening the app (Dec 31, E207). The countdown's tick runs after every screen and every 20
// seconds; on a day that isn't today, with no preview and no countdown card on screen, it has nothing to count down,
// say or alert, so it plans nothing. It planned the whole trip on the Home screen months before the trip: reopening the
// app with the example trip took 22 to 27 s at a phone's speed before the page finished loading, and 41 s after a
// traveler's taps (the release check's phone flow reloads the app there, with a 30 s limit, and got through four times
// by a few seconds before failing on Dec 31). On the built Beta 2, phone size, no internet, the CPU slowed 4 times like a
// phone:
//   1. the example trip (the one a first visit opens on), then the app reopened twice: each time it loads and shows
//      Home within 6 s;
//   2. the countdown still works where it shows: the example trip's Naples ship day, opened after that, shows its
//      countdown card with a time to leave by.
// Its own proof: a copy of the built app with the tick planning the trip whatever is on screen (as before E207) must
// fail it.
// Usage: node tools/ui/open-speed-check.cjs [beta2-site/index.html]   (NO_PROOF=1 skips the planted bug)
'use strict';
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const FILE = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'beta2-site', 'index.html'));
const LIMIT = 6000, RATE = 4;
const res = []; const check = (name, ok, why) => { res.push({ name, ok }); if (!ok || process.env.VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
// One run: [failures]; with control false, only the reopening is read (the planted copy).
async function run(browser, url, control) {
  const out = [], seen = { reopened: 0, worst: 0, card: '' };
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  await p.goto(url); await p.waitForTimeout(2500);
  // A first visit opens on the example trip; "Open the example trip" brings it back when another is open.
  const sample = p.locator('[data-act="loadsample"]').first(); if (await sample.isVisible().catch(() => false)) await sample.click();
  await p.waitForTimeout(3000);
  // The example trip's Naples day, a ship day (Jul 12): the countdown is read there.
  const all = await p.evaluate(() => (window.__kairouteDays ? window.__kairouteDays() : []).map(x => `${x.type} ${x.city || ''}`));
  const ship = all.findIndex(x => /^port naples$/i.test(x));
  if (all.length < 20 || ship < 0) { out.push(`1 NOT TESTED: the example trip has ${all.length} days${ship < 0 ? ' and no Naples ship day' : ''}, not the 22 days with a Naples ship day the check reads`); await ctx.close(); return { out, seen }; }
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: RATE });
  for (let k = 1; k <= 2; k++) {
    const t0 = Date.now(); let loaded = true; await p.reload({ timeout: 60000 }).catch(() => { loaded = false; });
    const ms = Date.now() - t0 + (loaded ? await p.evaluate(() => new Promise(r => { const a = performance.now(); requestAnimationFrame(() => setTimeout(() => r(performance.now() - a), 0)); })) : 0);
    const v = loaded ? await p.evaluate(() => window.__kairouteState && window.__kairouteState().view) : '';
    seen.reopened++; seen.worst = Math.max(seen.worst, ms);
    if (!loaded) out.push(`1 reopening ${k}: the app had not loaded after 60 s at a phone's speed`);
    else if (ms > LIMIT) out.push(`1 reopening ${k}: the app took ${(ms / 1000).toFixed(1)} s to open at a phone's speed (at most ${LIMIT / 1000} s)`);
    else if (v !== 'lobby') out.push(`1 reopening ${k}: NOT TESTED, it opened on "${v}", not Home`); }
  if (control) {
    // 2. Where the countdown shows, it still counts: the ship day's countdown card, with a time to leave by.
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await p.evaluate(k => { window.__kairouteGo('day', k); window.__kairouteGo('plan'); }, ship);
    await p.waitForFunction(() => /\d/.test((document.getElementById('cdBig') || {}).textContent || ''), null, { timeout: 60000 }).catch(() => {});
    const card = await p.evaluate(() => { const c = document.getElementById('cdCard'), b = document.getElementById('cdBig'), l = document.getElementById('cdLbl');
      return c ? `${l ? l.textContent.trim() : ''} ${b ? b.textContent.trim() : ''}`.trim() : ''; });
    seen.card = card;
    if (!/^(Leave by|Back by) \d{1,2}:\d{2}( ?[ap]m)?$/i.test(card)) out.push(`2 the Naples ship day's countdown card ${card ? 'says "' + card + '"' : 'is not shown'}, not a time to leave by`); }
  if (errs.length) out.push(`errors in the app: ${errs.slice(0, 2).join(' | ')}`);
  await ctx.close(); return { out, seen };
}
(async () => {
  if (!fs.existsSync(FILE)) { console.error('FAIL no built app at ' + FILE); process.exit(2); }
  const t0 = Date.now(), browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE));
  const r = await run(browser, srv.base + path.basename(FILE), true);
  for (const x of r.out) check(x.split(':')[0], false, x.slice(x.indexOf(':') + 2));
  const nt = r.out.filter(x => /NOT TESTED/.test(x)); for (const x of nt) console.log('NOT TESTED ' + x);
  check('the app was reopened twice', r.seen.reopened === 2, `NOT TESTED: reopened ${r.seen.reopened} of 2 times`);
  check('the countdown card was read', !!r.seen.card || r.out.some(x => /^2 /.test(x)), 'NOT TESTED: the ship day was not opened');
  let planted = 0, caught = 0;
  if (!process.env.NO_PROOF) {
    const html = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'open-speed-'));
    for (const f of fs.readdirSync(path.dirname(FILE))) if (f !== path.basename(FILE)) try { fs.symlinkSync(path.join(path.dirname(FILE), f), path.join(tmp, f)); } catch (e) {}
    const PLANTS = [
      // The tick as it was (E207): the whole trip planned whatever is on screen.
      ['the countdown\'s tick planning the trip on screens with no countdown (as before E207)', '  if (!(d && isToday(d)) && cdPreview == null && !document.getElementById("cdCard")) { if (bar) bar.hidden = true; document.documentElement.classList.remove("alarmon"); return; }\n', '', /^1 reopening \d: the app (took|had not loaded)/]];
    for (const [what, from, to, want] of PLANTS) { planted++;
      const n = html.split(from).length - 1; if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle "${from.slice(0, 50)}" is found ${n} times in the built app, not once`); continue; }
      fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html');
      const r2 = await run(browser, s2.base + 'index.html', false).catch(e => ({ out: [`error: ${String(e.message || e).slice(0, 120)}`] }));
      s2.close(); const hit = r2.out.filter(x => want.test(x)); if (hit.length) caught++;
      check(`proof: the planted bug "${what}" is caught`, hit.length > 0, `the check did not see it (${r2.out.length ? r2.out[0].slice(0, 160) : 'nothing found'}): it is blind`);
      if (hit.length && process.env.VERBOSE) console.log(`   caught: ${hit[0].slice(0, 180)}`); }
    fs.rmSync(tmp, { recursive: true, force: true }); }
  await browser.close(); srv.close();
  const f = res.filter(x => !x.ok).length, proofs = process.env.NO_PROOF ? 'planted bugs NOT TESTED (NO_PROOF set)' : `${caught} of ${planted} planted bugs caught`;
  console.log(`\nOpening the app (phone, CPU x${RATE}): ${res.length - f} passed, ${f} failed; the example trip reopened ${r.seen.reopened} times, at most ${(r.seen.worst / 1000).toFixed(1)} s (limit ${LIMIT / 1000} s); its ship day's countdown card "${r.seen.card}"; ${nt.length} parts NOT TESTED; ${proofs}; ${Math.round((Date.now() - t0) / 1000)} s`);
  process.exitCode = f ? 1 : 0;
})().catch(e => { console.error('FAIL open-speed check crashed:', e); process.exitCode = 2; });
