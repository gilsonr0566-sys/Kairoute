// Odd trips on the screen (Nov 22 2026, Richard's 33-hour push: "Check everything every different way"). The BUILT Beta 2
// app (never the demo) on a phone, no internet, no AI. Each day of the sample trip is changed the odd ways a traveler can
// change it (port calls short, late, at dawn and past midnight, tender; flights and trains at 00:20, 06:00 and 23:55;
// hours Light, Half, Full; every sight ticked, emptied, reversed), and every day as SHOWN is read by the screen rules
// (tools/beta2/screen-rules.cjs: leave-by after every stop, the ride back fits, the clock adds up, lunch has a real place,
// times agree, never slower than walking, true words). Usage: node tools/beta2/odd-screen.cjs [beta2-site/index.html]
//   VARIANTS=n limits the changes per day; DAYS=1,5 limits the days. Exit 1 on any S1 or S2 failure.
// It also reads every "closed on <date>" and "(closed that day)" against the planner's own facts for that day: a sight
// is called closed only when it is closed that whole date; one open that date, only not long enough inside the day's
// time, says its hours (S2, R-18; Dec 31, E214: a Barcelona arrival day ashore from 6:40 am to about 10 am said the
// cathedral, open 9:30 am to 6:30 pm that Thursday, was "closed on Thu Jul 15"). On each day's first change that has
// such a sight, the Choose sights cards are read the same way: "Closed Thu" only of a sight closed that whole date. It
// proves both readings on copies of the built app, each with its bug planted (every sight that can't be visited called
// closed; every such card saying "Closed"), on a day the run showed such a sight; NO_PROOF=1 skips the proofs.
const { chromium } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs');
const R = require('./screen-rules.cjs'), ROOT = path.join(__dirname, '..', '..');
const B2 = path.resolve(process.argv[2] || path.join(ROOT, 'beta2-site', 'index.html'));
const DAYS = (process.env.DAYS || '').split(',').filter(Boolean).map(n => +n - 1), MAXV = +(process.env.VARIANTS || 99);
function serve(file) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  let f = u === '/' || u === '/index.html' ? file || B2 : null; if (!f) for (const base of [path.dirname(B2), ROOT]) { const g = path.join(base, u); if (g.startsWith(base) && fs.existsSync(g) && !fs.statSync(g).isDirectory()) { f = g; break; } }
  if (!f) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  s.listen(0, () => res({ base: 'http://localhost:' + s.address().port, close: () => s.close() })); }); }
const hm = m => String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0') + ':' + String(((m % 60) + 60) % 60).padStart(2, '0');
// The changes for a day of each kind: [label, fields to set on the saved day, sights: 'all' | 'none' | 'rev' | null]
const variants = d => {
  const v = [];
  if (d.type === 'port') for (const [a, b] of [[7 * 60, 11 * 60], [6 * 60, 13 * 60], [13 * 60, 17 * 60], [17 * 60, 23 * 60 + 30], [19 * 60, 90], [8 * 60, 18 * 60]])
    for (const tender of [false, true]) v.push([`docks ${hm(a)}, all aboard ${hm(b)}${tender ? ', tender' : ''}`, { portArrive: hm(a), allAboard: hm(b), tender }]);
  if (d.type === 'embark') for (const b of [13 * 60, 16 * 60 + 30, 23 * 60 + 30, 30]) v.push([`all aboard ${hm(b)}`, { allAboard: hm(b) }]);
  // The day's one sight the one nearest the hotel, where the bags wait: the way back starts beside them, so the countdown
  // counts from the bags while the free time row is where the sight is, and the row must still name the banner's
  // leave-by (R-47, Dec 24 gate: the Athens boarding day's row said "leave here by 10:49 am", the banner 11:06 am).
  if (d.type === 'embark') v.push(['all aboard 13:00, one sight beside the hotel', { allAboard: hm(13 * 60) }, 'near']);
  if (d.type === 'departure') for (const t of ['00:20', '06:00', '11:00', '15:30', '23:55']) v.push([`${d.mode} at ${t}`, { time: t }]);
  if (d.type === 'arrival') for (const t of ['00:30', '05:40', '13:40', '20:00', '23:50']) for (const h of [2.5, 4, 8]) v.push([`${d.mode} in ${t}, ${h} h`, { time: t, hours: h }]);
  if (d.type === 'land') for (const s of ['06:00', '09:00', '14:00', '17:30']) for (const h of [2.5, 4, 8]) v.push([`start ${s}, ${h} h`, { startTime: s, hours: h }]);
  if (d.type !== 'sea') v.push(['every sight ticked', {}, 'all'], ['day emptied', {}, 'none'], ['picks in reverse order', {}, 'rev']);
  return v.slice(0, MAXV);
};
// One day changed one odd way and shown on the Day plan, as the traveler sees it: its text, and each "closed" said of a
// sight the planner has open that day.
async function showDay(p, i, fields, sights, saved, cardsToo) {
  return p.evaluate(async ({ i, fields, sights, saved, cardsToo }) => {
        // Every change starts from the day as saved: its own fields put back first (the app keeps the trip in memory).
        const d0 = JSON.parse(saved).days[i];
        window.__kairouteDay(i, d0.selected == null ? null : d0.selected, Object.assign({}, d0, { cleared: d0.cleared, order: d0.order || null }));
        const all = window.__kairouteDay(i, sights === 'all' ? '.' : null, fields) || [];
        if (sights === 'none') window.__kairouteDay(i, []);
        if (sights === 'near') { const b = window.__kairouteBucket && window.__kairouteBucket(true), bd = b && b.days && b.days[i], L = bd && bd.lodging, c = bd && b.cities && b.cities[bd.city];
          const km = x => Math.hypot((x.lat - L.lat) * 111.2, (x.lng - L.lng) * 111.2 * Math.cos(L.lat * Math.PI / 180));
          const near = L && Number.isFinite(L.lat) && c ? (c.sites || []).filter(x => Number.isFinite(x.lat) && Number.isFinite(x.lng)).sort((x, y) => km(x) - km(y))[0] : null;
          if (near) window.__kairouteDay(i, [near.id]); }
        if (sights === 'rev' && window.__kairouteOrder) { try { const ids = (window.__kairouteAt(i, 'ids') || []).slice().reverse(); window.__kairouteOrder(i, ids); } catch (e) {} }
        window.__kairouteGo('day', i); window.__kairouteGo('plan');
        await new Promise(r => setTimeout(r, 700));
        for (let k = 0; k < 40 && window.__kairouteFitPending && window.__kairouteFitPending() > 0; k++) await new Promise(r => setTimeout(r, 200));
        document.querySelectorAll('#view details').forEach(d => { d.open = true; });
        const text = (document.querySelector('main') || document.body).innerText, said = [], at = Date.now(); // (shown by now: the time to show it)
        // "Closed" only of a sight closed that whole date: the planner's own facts for the day (closed, open spans).
        try { if (/closed on |closed that day/.test(text)) { const b = window.__kairouteBucket(true), bd = b && b.days && b.days[i], c = bd && b.cities && b.cities[bd.city];
          const ck = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
          for (const s of (c && c.sites) || []) { const f = bd.sites && bd.sites[s.id]; if (!f || f.closed || !f.oh || !f.oh.spans || !f.oh.spans.length) continue;
            const n = s.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), m = new RegExp(n + '(?::| is| is off your list: it is| \\(it is) closed on [^.)\n]*|' + n + ' \\(closed that day\\)').exec(text); // every way the app says it
            if (m) said.push(`"${m[0]}", but the planner has it open ${f.oh.spans.map(([a, b]) => ck(a) + '-' + ck(b)).join(', ')} that day`); } } } catch (e) { said.push('the reading failed: ' + String(e).slice(0, 120)); }
        // The Choose sights cards, on a day where some sight is open that date only outside its time (the app's own test):
        // a card says "Closed" only of a sight closed that whole date, as the planner's facts have it (E214).
        let cards = 0, hours = 0;
        if (cardsToo) try { const sh = (window.__kairouteDayMovesShut([i]) || []).filter(x => x.shut[0] && !(x.closed && x.closed[0])); // (a build before E214 has no closed flag: every shut sight)
          if (sh.length) { window.__kairouteGo('sites', i); await new Promise(r => setTimeout(r, 700));
            for (let k = 0; k < 60 && window.__kairouteFitPending && window.__kairouteFitPending() > 0; k++) await new Promise(r => setTimeout(r, 200));
            await new Promise(r => setTimeout(r, 300));
            const b = window.__kairouteBucket(true), bd = b && b.days && b.days[i], c = bd && b.cities && b.cities[bd.city];
            const ck = m => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'), nm = id => (((c && c.sites) || []).find(x => String(x.id) === String(id)) || {}).name || id;
            for (const e of document.querySelectorAll('#view [data-card] button.shutbadge')) { const id = e.closest('[data-card]').dataset.card, w = e.textContent.trim(), f = bd && bd.sites && bd.sites[id];
              cards++; if (w === "Hours don't fit") hours++; if (!f) continue;
              if (/^Closed /.test(w) && !f.closed && f.oh && f.oh.spans && f.oh.spans.length) said.push(`the Choose sights card of ${nm(id)} says "${w}", but the planner has it open ${f.oh.spans.map(([a, b]) => ck(a) + '-' + ck(b)).join(', ')} that day`);
              else if (!/^Closed /.test(w) && f.closed) said.push(`the Choose sights card of ${nm(id)} says "${w}", but it is closed that whole date`); } } }
        catch (e) { said.push('the card reading failed: ' + String(e).slice(0, 120)); }
        return { text, said, cards, hours, at };
      }, { i, fields, sights, saved, cardsToo: !!cardsToo });
}
(async () => {
  const browser = await chromium.launch(), srv = await serve();
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago' });
  await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto(srv.base + '/index.html'); await p.waitForTimeout(2500);
  const b = p.locator('[data-act="loadsample"]').first(); if (await b.isVisible().catch(() => false)) await b.click(); await p.waitForTimeout(5000);
  for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip")').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
  const saved = await p.evaluate(() => localStorage.getItem('wayside.trip2'));
  const days = await p.evaluate(() => window.__kairouteDays ? window.__kairouteDays() : []);
  const trip0 = JSON.parse(saved); let shown = 0, openOnly = null, openCard = null; const fails = [], slow = [], near = { shown: 0, bags: 0 }, cardsRead = { days: 0, cards: 0, hours: 0 };
  for (let i = 0; i < trip0.days.length; i++) { if (DAYS.length && !DAYS.includes(i)) continue; let cardsDone = false;
    for (const [label, fields, sights] of variants(trip0.days[i])) {
      const t0 = Date.now();
      const { text, said, cards, hours, at } = await showDay(p, i, fields, sights, saved, !cardsDone);
      const ms = at - t0; if (ms > 6000) slow.push(`day ${i + 1} (${label}): ${(ms / 1000).toFixed(1)} s to show`);
      if (cards) { cardsDone = true; cardsRead.days++; cardsRead.cards += cards; cardsRead.hours += hours; if (hours && !openCard) openCard = { i, fields, sights, label }; }
      if (process.env.BUCKET && label.includes(process.env.DUMP || '')) fs.writeFileSync(process.env.BUCKET, JSON.stringify([{ name: 'b', edits: [], bucket: await p.evaluate(() => window.__kairouteBucket(true)) }]));
      if (process.env.DUMP && label.includes(process.env.DUMP)) console.log('=== day ' + (i + 1) + ' ' + label + '\n' + text);
      shown++; const info = Object.assign({}, days[i] || {}, { i });
      if (sights === 'near') { near.shown++; if (/Free time: [^\n]*\n[^\n]*collect your bags/i.test(text)) near.bags++; }
      for (const f of R.rules(text, info)) fails.push(Object.assign({ where: `day ${i + 1} ${info.type || ''} ${info.dest || ''} (${label})` }, f));
      for (const m of said) fails.push({ where: `day ${i + 1} ${info.type || ''} ${info.dest || ''} (${label})`, sev: 'S2', rule: 'closed only when closed that day', msg: m });
      // a day that shows a sight open that date only outside its time, in the app's own words: the proof is planted there
      if (!openOnly && /: open only [^\n]*? on \w{3} \w{3} \d{1,2}, not long enough inside that day's time/.test(text)) openOnly = { i, fields, sights, label };
    }
    // back to the saved trip before the next day
    await p.evaluate(s => localStorage.setItem('wayside.trip2', s), saved); await p.reload(); await p.waitForTimeout(3500);
  }
  const by = {}; fails.forEach(f => { const k = f.sev + ' ' + f.rule; (by[k] = by[k] || []).push(f.where + ': ' + f.msg); });
  console.log(`Odd days on screen: ${shown} day plans shown, ${fails.length} rule failures, ${slow.length} slow, ${errs.length} page errors`);
  console.log(`Choose sights cards read on ${cardsRead.days} day(s) with a sight open only outside the day's time: ${cardsRead.cards} cards that say it can't be visited, ${cardsRead.hours} of them "Hours don't fit"`);
  Object.keys(by).sort().forEach(k => { console.log(`FAIL ${k}: ${by[k].length}`); by[k].slice(0, +(process.env.SHOW || 4)).forEach(m => console.log('     ' + m.slice(0, 300))); });
  slow.slice(0, 5).forEach(m => console.log('SLOW ' + m)); [...new Set(errs)].slice(0, 5).forEach(m => console.log('ERROR ' + m));
  if (process.env.ALL) fs.writeFileSync(process.env.ALL, JSON.stringify({ by, slow, errs }, null, 1));
  // The way back that starts beside the bags was read: a boarding day with its one sight beside the hotel showed free time
  // that names the bags (else the variant no longer reaches it).
  const nearMiss = near.shown > 0 && !near.bags;
  if (nearMiss) console.log(`NOT TESTED: ${near.shown} boarding day(s) with one sight beside the hotel, none with free time that names the bags (update this check)`);
  // Its proofs (E214), each on the same day on a copy of the built app with one bug planted: every sight that can't be
  // visited called closed on the Day plan; and every Choose sights card of such a sight saying "Closed".
  let proofBad = false;
  const proofs = [
    { what: "every sight that can't be visited called closed", at: openOnly, cards: false, none: 'no day showed a sight open that date only outside its time',
      needle: 'if (!spans.length) return { say: "is closed on " + on, closed: true };', to: 'return { say: "is closed on " + on, closed: true };', hit: m => !/reading failed/.test(m) },
    { what: 'every Choose sights card of a sight that can\'t be visited says "Closed"', at: openCard, cards: true, none: 'no day showed a Choose sights card that says "Hours don\'t fit"',
      needle: 'if (k === "closed" || (sh && sh.closed)) return "Closed " + fmtDow(d.date);', to: 'if (1) return "Closed " + fmtDow(d.date);', hit: m => /^the Choose sights card of /.test(m) }];
  if (!process.env.NO_PROOF) { const html = fs.readFileSync(B2, 'utf8');
    for (const pr of proofs) { const n = html.split(pr.needle).length - 1;
      if (!pr.at) { proofBad = true; console.log(`FAIL proof (${pr.what}): NOT TESTED, ${pr.none} (update this check)`); continue; }
      if (n !== 1) { proofBad = true; console.log(`FAIL proof (${pr.what}): the planted bug's place is in the app ${n} times, not once (update this check)`); continue; }
      const dir = fs.mkdtempSync(path.join(require('os').tmpdir(), 'odd-plant-')), f = path.join(dir, 'index.html');
      fs.writeFileSync(f, html.replace(pr.needle, pr.to));
      const s2 = await serve(f), c2 = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago' }), p2 = await c2.newPage();
      await p2.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
      await p2.goto(s2.base + '/index.html'); await p2.waitForTimeout(2500);
      const b2 = p2.locator('[data-act="loadsample"]').first(); if (await b2.isVisible().catch(() => false)) await b2.click(); await p2.waitForTimeout(5000);
      const r = await showDay(p2, pr.at.i, pr.at.fields, pr.at.sights, await p2.evaluate(() => localStorage.getItem('wayside.trip2')), pr.cards);
      const m = r.said.find(pr.hit), caught = !!m && !r.said.some(x => /reading failed/.test(x));
      console.log(`${caught ? 'PASS' : 'FAIL'} proof: the planted bug "${pr.what}" is caught on day ${pr.at.i + 1} (${pr.at.label})${caught ? ': ' + m.slice(0, 170) : ': the day said ' + JSON.stringify((r.text.match(/[^\n]*(Didn't fit|closed on)[^\n]*/g) || []).slice(0, 3)) + (r.said.length ? '; read: ' + r.said[0].slice(0, 120) : '')}`);
      if (!caught) proofBad = true; await c2.close(); s2.close(); fs.rmSync(dir, { recursive: true, force: true }); } }
  await browser.close(); srv.close(); process.exitCode = fails.some(f => f.sev !== 'S3') || errs.length || nearMiss || proofBad ? 1 : 0;
})();
