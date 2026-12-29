// Prints the Day plan text of one day of the example trip on a live build, as a traveler sees it (phone size). Used to
// confirm a fix on the live app from threads whose containers can't reach github.io.
// env: URL (default Beta 2 live), DAY = destination words to find the day (e.g. "Chania"), DATE optional (e.g. "Jul 9").
// In URL's query (the workflow passes only fixed inputs): asof=<Kairoute-Beta2 commit> runs that older build's page on the
// live site (same address, same helper and outside data, the older code), to tell a code change from a data change;
// dump=<words> also prints, for each day printed, the planner's notes and the guide facts of the sights matching them;
// bucket=1 prints the whole trip as the planner gets it on the live site (gzip, base64, in numbered lines BUCKET64 k/n),
// to keep as a test trip with the live guides (the container that runs the checks can't reach the outside data).
// replan=<hh:mm> (24-hour, the day's own clock): on each day printed, the phone's clock is set inside the day at that time
// and "Running late? Re-plan from now" is pressed from the day's first stop (through the app's own test hook, as the day
// check does); the stops before and after, the note on the screen and the phone alert are printed (E178: a re-plan that
// changed nothing said that everything still fits).
const { chromium } = require('playwright');
const URL0 = process.env.URL || 'https://gilsonr0566-sys.github.io/Kairoute-Beta2/', DAY = process.env.DAY || '', DATE = process.env.DATE || '';
const Q = new URLSearchParams(URL0.split('?')[1] || ''), ASOF = Q.get('asof') || '', DUMPRE = Q.get('dump') ? new RegExp(Q.get('dump'), 'i') : null, BUCKET = Q.get('bucket') === '1';
const REPLAN = /^\d{1,2}:\d\d$/.test(Q.get('replan') || '') ? Q.get('replan').split(':').reduce((h, m) => +h * 60 + +m) : null;
const clockOf = m => { m = Math.round(m); const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const URL = URL0.split('?')[0];
(async () => { const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, serviceWorkers: 'block' }); const p = await ctx.newPage();
  p.on('pageerror', e => console.log('PAGE ERROR ' + e.message));
  if (ASOF) { const r = await fetch(`https://raw.githubusercontent.com/gilsonr0566-sys/Kairoute-Beta2/${ASOF}/index.html`); if (!r.ok) throw new Error('no build at ' + ASOF + ': ' + r.status); const html = await r.text();
    await p.route(u => { const s = String(u); return s.split('?')[0] === URL || s.split('?')[0] === URL + 'index.html'; }, rt => rt.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
    console.log('AS OF Kairoute-Beta2 ' + ASOF + ' (its page, on the live address)'); }
  await p.goto(URL + '?v=' + Date.now(), { waitUntil: 'load' }); await p.waitForTimeout(3000);
  console.log('VERSION ' + await p.evaluate(() => fetch('version.txt?v=' + Date.now(), { cache: 'no-store' }).then(r => r.text()).catch(() => '?')));
  for (let k = 0; k < 8; k++) { const nx = p.locator('[data-act=coachnext]'); if (!(await nx.first().isVisible().catch(() => false))) break; await nx.first().click(); await p.waitForTimeout(300); }
  for (let k = 0; k < 6; k++) { const sk = p.locator('[data-act=coachskip], .coach button'); if (!(await sk.first().isVisible().catch(() => false))) break; await sk.last().click().catch(() => {}); await p.waitForTimeout(500); }
  await p.locator('[data-act=continue]').first().click(); await p.waitForTimeout(2500);
  const days = await p.evaluate(() => (window.__kairouteDays ? window.__kairouteDays() : []).map((d, i) => ({ i, type: d.type, dest: d.destination || d.dest || '', date: d.date || '' })));
  console.log('DAYS ' + days.map(d => `${d.i}:${d.date} ${d.dest}`).join(' / '));
  const hit = days.filter(d => (!DAY || d.dest.toLowerCase().includes(DAY.toLowerCase())) && (!DATE || String(d.date).includes(DATE)));
  for (const d of hit.slice(0, 2)) { await p.locator(`[data-day="${d.i}"]`).first().click().catch(() => {}); await p.waitForTimeout(20000);
    if (REPLAN != null) { // the phone's clock inside the day (its own clock), then a re-plan from its first stop
      const noon = Date.parse(d.date + 'T12:00:00Z'); await p.clock.setFixedTime(new Date(noon));
      const now0 = await p.evaluate(i => { window.__kairouteGo('day', i); const a = window.__kairouteLiveTest.alarm(i); return a ? a.now : null; }, d.i);
      if (!Number.isFinite(now0)) console.log(`REPLAN day ${d.i}: the day cannot be set as today`);
      else { await p.clock.setFixedTime(new Date(noon + (REPLAN - now0) * 60e3)); await p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); }, d.i); await p.waitForTimeout(8000);
        const plan = () => p.evaluate(i => window.__kairouteLiveTest.plan(i), d.i), list = x => x ? x.stops.map(s => `${s.name} ${clockOf(s.t)}`).join(' | ') : 'no plan';
        const before = await plan(), a0 = await p.evaluate(() => window.__kairouteLiveTest.alerts().length);
        if (!before || !before.stops.length) console.log(`REPLAN day ${d.i}: no plan with stops`);
        else { const first = before.stops[0].name;
          const ok = await p.evaluate(([i, name]) => window.__kairouteLiveTest.replan(i, { at: { type: 'stop', place: { name } } }), [d.i, first]);
          await p.evaluate(i => { window.__kairouteGo('day', i); window.__kairouteGo('plan'); }, d.i); await p.waitForTimeout(8000);
          const after = await plan(), note = await p.evaluate(() => { const n = document.getElementById('liveNote'); return n ? n.innerText.replace(/\s+/g, ' ').trim() : (document.querySelector('.banner') || {}).innerText || ''; });
          const alerts = await p.evaluate(n => window.__kairouteLiveTest.alerts().slice(n), a0);
          console.log(`\n----- REPLAN day ${d.i} at ${clockOf(REPLAN)} from ${first}: made ${ok}, the day re-planned ${!!(after && after.live)} -----`);
          console.log(`BEFORE ${list(before)} (back by ${clockOf(before.endBy)})`);
          console.log(`AFTER  ${list(after)} (back by ${after ? clockOf(after.endBy) : '?'}, ends ${after ? clockOf(after.end) : '?'}${after && after.over ? ', RUNS OVER' : ''})`);
          console.log(`STOPS PLANNED BEFORE ${clockOf(REPLAN)}: ${after ? after.stops.filter(s => s.t < REPLAN - 0.5).map(s => s.name).join(', ') || 'none' : '?'}`);
          console.log(`NOTE ${note.slice(0, 600)}`); console.log(`ALERT ${JSON.stringify(alerts).slice(0, 600)}`); } } }
    console.log(`\n===== DAY ${d.i} ${d.date} ${d.dest} (${d.type}) =====\n` + (await p.evaluate(() => (document.querySelector('main') || document.body).innerText)));
    if (DUMPRE) console.log(`\n----- PLANNER ${d.i} -----\n` + await p.evaluate(([i, re]) => { const R = new RegExp(re, 'i'), out = [];
      try { const pl = (window.__kairouteEngine2 ? window.__kairouteEngine2() : [])[i] || {}; out.push('ITEMS ' + (pl.items || []).map(x => `${x.t}:${x.name || x.id || ''}${x.min ? ' ' + x.min + 'm' : ''}${x.includes ? ' [incl ' + x.includes.join(', ') + ']' : ''}`).join(' | '));
        (pl.explain || []).forEach(e => out.push('NOTE ' + e)); } catch (e) { out.push('ENGINE ERROR ' + e.message); }
      try { const bk = window.__kairouteBucket(), day = bk.days[i], c = bk.cities[day.city] || {}, all = c.sights || c.sites || [];
        out.push(`CITY ${day.city}: ${all.length} sights`);
        all.filter(s => R.test(s.name || '')).forEach(s => { out.push('SIGHT ' + JSON.stringify(Object.assign({}, s, { access: undefined }))); out.push('  THAT DAY ' + JSON.stringify((day.sites || {})[s.id] || null)); });
        if (window.KEngine && KEngine.makeGroups) { const g = KEngine.makeGroups(all); for (const [m, h] of g.groupOf) { const ms = all.find(x => String(x.id) === String(m)), hs = all.find(x => String(x.id) === String(h)); if ((ms && R.test(ms.name)) || (hs && R.test(hs.name))) out.push(`GROUP ${ms ? ms.name : m} -> ${hs ? hs.name : h}`); } } } catch (e) { out.push('BUCKET ERROR ' + e.message); }
      return out.join('\n'); }, [d.i, DUMPRE.source])); }
  if (!hit.length) console.log('NO DAY MATCHED ' + DAY + ' ' + DATE);
  if (BUCKET) { const j = await p.evaluate(() => JSON.stringify(window.__kairouteBucket())), z = require('zlib').gzipSync(Buffer.from(j)).toString('base64'), W = 60000, n = Math.ceil(z.length / W);
    console.log(`BUCKET ${j.length} bytes, ${n} lines`); for (let k = 0; k < n; k++) console.log(`BUCKET64 ${k + 1}/${n} ${z.slice(k * W, (k + 1) * W)}`); }
  await b.close(); })();
