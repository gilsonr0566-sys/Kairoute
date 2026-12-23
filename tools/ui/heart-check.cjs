// R-43 screen check: locking a day (the heart) never changes a plan. Richard, Nov 28 (his Jun 30 in Athens): "June 30th
// had a schedule. I went to lock it and it took a site off." Real taps on the heart in the built Beta 2 app, on a phone
// and a tablet, for EVERY day of the sample trip, one after another, as a traveler locks a trip day by day:
//  TAP     the Day plan on screen is the same before and after the tap (every stop, time, ride, meal and note), every
//          OTHER day's plan is the same too, the heart says "Day locked", and no "changed" note appears;
//  RELOAD  the hearts and every plan are the same after the app is opened again;
//  DRIFT   new guide data (a must-see beside each locked day's first stop, the places to eat re-rated) leaves every locked
//          day exactly as locked (same stops in the same order, same places to eat), with its heart still full;
//  OLD     a heart saved by an older build (only the stops' ids) holds its stops: a stop the planner dropped since comes
//          back, never "Kairoute took off ...";
//  TIME    a time the day depends on changed by the traveler (the day's start) re-plans it and says why, in plain words.
//  EMPTY   a day locked with no stops stays empty when new guide data comes (an open must-see beside where it starts),
//          and that must-see is real input: with that day's heart off, the day takes it.
// The check also runs on planted copies of the build (each with one bug of this class) and fails if any goes unseen.
// Usage: node tools/ui/heart-check.cjs [beta2-site/index.html]. Exit 1 on a failure. No internet, no AI.
'use strict';
const { chromium } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs'), os = require('os');
const ROOT = path.join(__dirname, '..', '..');
const FILE = path.resolve(process.argv.slice(2).find(a => !a.startsWith('--')) || 'beta2-site/index.html');
function serve(file) { const dir = path.dirname(file), name = path.basename(file);
  return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); let f = path.join(dir, u === '/' ? name : u);
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(ROOT, u); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => res({ url: 'http://localhost:' + s.address().port + '/', close: () => { s.closeAllConnections && s.closeAllConnections(); s.close(); } })); }); }
// The Day plan as the traveler reads it, less the heart's own words (the label beside Rename changes on purpose) and the
// phone clock's notices.
// (and the guide-loading notice, which comes and goes with the guides fetched in the background, not with the plan)
const planOf = t => t.split('\n').map(x => x.trim()).filter(x => x && !/^(Lock this day|Day locked|Changed: tap to lock|Rename)$/.test(x) && !/ahead of your device|behind your device|No internet|^Building a fuller guide|^Gathering the sights/.test(x)).join('\n');
const diff = (a, b) => { const A = a.split('\n'), B = b.split('\n'); for (let k = 0; k < Math.max(A.length, B.length); k++) if (A[k] !== B[k]) return `"${(A[k] || '(nothing)').slice(0, 90)}" became "${(B[k] || '(nothing)').slice(0, 90)}"`; return ''; };

async function scenario(browser, url, size, opts = {}) {
  const bad = []; let checks = 0; const t = (c, m) => { checks++; if (!c) bad.push(`${size.width}px: ${m}`); };
  const ctx = await browser.newContext({ viewport: size, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
  await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  const frame = () => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(true)))));
  const settle = async () => { await p.waitForFunction(() => window.__kairouteSettled && window.__kairouteSettled() && window.__kairouteReady && (!window.__kairouteFitPending || window.__kairouteFitPending() === 0), null, { timeout: 30000 }).catch(() => {}); await frame(); };
  const open = async () => { await p.goto(url); await p.waitForTimeout(2500);
    const sk = p.locator('[data-act=coachskip]'); if (await sk.first().isVisible().catch(() => false)) await sk.first().tap();
    const c = p.locator('[data-act=continue]'); if (await c.first().isVisible().catch(() => false)) await c.first().tap(); await p.waitForTimeout(800); await settle(); };
  const go = async i => { await p.evaluate(i => window.__kairouteGo('plan', i), i); await frame(); await p.waitForSelector('.heartbtn', { timeout: 8000 }).catch(() => {}); await settle(); };
  const screen = async () => planOf(await p.locator('#view').innerText().catch(() => ''));
  const all = () => p.evaluate(() => window.__kairouteReady.days().map(i => [i, window.__kairouteReady.full(i)]));
  const st = i => p.evaluate(i => window.__kairouteReady.state(i), i);
  const T0 = Date.now(), log = m => { if (process.env.VERBOSE) console.error(`${size.width}px +${Math.round((Date.now() - T0) / 1000)}s ${m}`); };
  try {
    await open();
    // EMPTY (the Dec 4 class: an arrival day locked with no stops was never sent to the planner as locked, and new guide data
    // gave it a chapel). Since R-56 (Dec 17) the sample trip plans a stop on every land day (its Madrid arrival has three),
    // so the check makes such a day as a traveler does, before any heart is tapped (a lock holds barring a time change:
    // Richard, Nov 16): a land day late in the trip starts late in the evening, as after a late arrival. The day must start
    // at the time set (10:30 pm), with an hour or more before it ends, and plan no stop; else it is put back as it was and
    // the day before it is tried (Dec 17: with half an hour left the day took nothing even when free, so it proved nothing). (Not in the quick runs of the planted copies: they lock only the first days.)
    let empty = null;
    if (!opts.quick) { const lands = (await all()).filter(([, f]) => / > |^\d/.test(f) && !/^no plan/.test(f)).map(([i]) => i);
      // (The day is read with its Day plan open, as the traveler sees it and as its heart then locks it: Dec 22, a Barcelona
      // evening read before it was opened planned nothing, its one pick still a seeded day trip that can't fit; opened, the
      // seed is let go and the day plans a market. It was locked with that stop, so the empty-lock plants had no empty day.)
      for (const i of lands.slice(2, -1).reverse().slice(0, 6)) { for (const at of ['19:00', '22:30']) {
        const was = await p.evaluate(([i, t]) => window.__kairouteReady.setStart(i, t), [i, at]); await settle(); await go(i);
        const ids = await p.evaluate(i => window.__kairouteReady.ids(i), i), w = await p.evaluate(i => window.__kairouteReady.win(i), i), f = await p.evaluate(i => window.__kairouteReady.full(i), i);
        const m = +at.slice(0, 2) * 60 + +at.slice(3);
        if (!ids.length && w && w.start === m && w.endBy - w.start >= 60 && !w.straight && f && !/^no plan|^error/.test(f)) { empty = i; break; }
        await p.evaluate(([i, t]) => window.__kairouteReady.setStart(i, t), [i, was]); await settle(); } if (empty != null) break; }
      t(empty != null, 'no land day of the sample trip could be made a day with no stops (a late start): the empty-lock part tests nothing');
      log('empty day ' + (empty == null ? 'none' : empty + 1)); }
    const days = (await all()).filter(([i, f]) => (/ > |^\d/.test(f) || i === empty) && !/^no plan/.test(f)).map(([i]) => i);
    t(days.length >= 5, `the sample trip has days with a plan to lock (found ${days.length})`);
    // TAP: every day, one after another, with a real tap on the heart.
    for (const i of days) {
      await go(i); log('opened'); const before = await screen(), others = await all(); log('read');
      // (the page may redraw while it settles: the tap is tried again on the redrawn heart)
      for (let k = 0; k < 4; k++) { try { await p.locator('.heartbtn').first().tap({ timeout: 4000 }); break; } catch (e) { if (k === 3) throw e; await settle(); } }
      await p.waitForFunction(() => { const b = document.querySelector('.heartbtn'); return b && b.getAttribute('aria-pressed') === 'true'; }, null, { timeout: 8000 }).catch(() => {});
      log('pressed'); await settle(); await p.waitForTimeout(300); await settle(); log('settled');
      const after = await screen(), now = await all(), label = await p.locator('.heartbtn').first().innerText({ timeout: 3000 }).catch(() => '');
      const d = diff(before, after);
      t(!d, `day ${i + 1}: tapping the heart changed its Day plan: ${d}`);
      t(/Day locked/.test(label), `day ${i + 1}: after the tap the heart says "${label.trim()}", not "Day locked"`);
      const chg = (await p.locator('.readychg').count()) ? await p.locator('.readychg').first().innerText({ timeout: 2000 }).catch(() => '?') : '';
      t(!chg, `day ${i + 1}: a "changed" note right after the tap: ${chg.slice(0, 140)}`);
      const moved = now.filter(([k, f], j) => k !== i && f !== (others[j] || [])[1]);
      t(!moved.length, `day ${i + 1}: tapping its heart changed another day's plan: day ${moved.map(([k]) => k + 1).join(', ')}${moved.length ? ` ("${(others.find(o => o[0] === moved[0][0]) || [])[1].slice(0, 120)}" became "${moved[0][1].slice(0, 120)}")` : ''}`);
      log('tapped day ' + (i + 1));
      if (opts.quick && i >= days[3]) break; // the planted copies stop once the class shows (or doesn't)
    }
    const locked = days.filter((i, k) => !opts.quick || k <= 3);
    const plans = await all();
    if (!opts.quick && empty != null) t(!(await p.evaluate(i => window.__kairouteReady.ids(i), empty)).length, `day ${empty + 1}, made a day with no stops, had a stop when its heart was tapped: the empty-lock part tests nothing`);
    // RELOAD
    log('reload'); await open(); const re = await all();
    for (const i of locked) { t((await st(i)) === 'ok', `day ${i + 1}: the heart is not full after the app is opened again (${await st(i)})`);
      t(re.find(r => r[0] === i)[1] === plans.find(r => r[0] === i)[1], `day ${i + 1}: its plan changed when the app was opened again`); }
    log('drift');
    // DRIFT: new guide data the planner would use, on every locked day's place.
    const shapes = await p.evaluate(ix => ix.map(i => window.__kairouteReady.shape(i)), locked);
    await p.evaluate(ix => window.__kairouteReady.drift(ix), locked);
    await settle();
    const shapes2 = await p.evaluate(ix => ix.map(i => window.__kairouteReady.shape(i)), locked);
    for (const [k, i] of locked.entries()) { t(shapes2[k] === shapes[k], `day ${i + 1}: new guide data changed a locked day: "${shapes[k].slice(0, 160)}" became "${shapes2[k].slice(0, 160)}"`);
      t((await st(i)) === 'ok', `day ${i + 1}: new guide data turned a locked day's heart to "changed"`); }
    // The new must-sees are real input: a day not locked takes at least one of them somewhere (else this part proves nothing).
    // Each locked day is let go in turn until one does: which day takes one depends on how the planner orders the days
    // (Dec 17: with the main sight first (R-51) the first day no longer took one, the second did).
    let control = null; if (!opts.quick) for (const i of locked) { control = await p.evaluate(i => window.__kairouteReady.without(i), i); if (/Heart Test Must-See/.test(control)) break; }
    if (!opts.quick) t(control == null || /Heart Test Must-See/.test(control), 'the new must-sees reached no plan even with a day unlocked: the drift part tests nothing');
    // The day locked empty: the new data is real input for it (with its heart off for a moment, it plans a stop), so the part
    // above proves its lock held. (Which new sight it takes is the stay's sharing of sights between its days: Dec 17 it took
    // the must-see beside another Madrid day's first stop, not the open one beside its own start.)
    if (!opts.quick && empty != null) { const w = (await p.evaluate(i => window.__kairouteReady.without(i), empty)).split(' | ')[(await p.evaluate(() => window.__kairouteReady.days())).indexOf(empty)] || ''; await settle();
      t(w.split(' > ').some(x => x && !/^[A-Z][a-z]+: /.test(x)), `day ${empty + 1}: with its heart off, the day locked with no stops still planned no stop ("${w.slice(0, 120)}"): the empty-lock part tests nothing`); }
    log('old');
    // OLD: a heart saved by an older build (the stops' ids only) whose plan has drifted since holds its stops.
    const old = locked[0];
    const o = await p.evaluate(i => window.__kairouteReady.oldHeart(i), old);
    if (o) { await settle(); const r = { ids: await p.evaluate(i => window.__kairouteReady.ids(i), old), st: await st(old) };
      t(r.ids.join() === o.join() && r.st === 'ok', `day ${old + 1}: a heart saved by an older build didn't hold its stops (${o.join(', ')} -> ${r.ids.join(', ')}, heart ${r.st})`); }
    log('time');
    // TIME: the traveler changes the day's start: the day is planned for the new time and the screen says why.
    const land = locked.find(i => i !== old && i !== empty); // (not the day given an older build's heart above: that one kept no times; nor the empty day)
    await p.evaluate(i => window.__kairouteReady.setStart(i, '11:30'), land); await go(land);
    const note = await p.locator('.readychg').first().innerText({ timeout: 5000 }).catch(() => '');
    t(/because the day now starts at/i.test(note), `day ${land + 1}: the day's start changed on a locked day and the note doesn't say so (note: "${note.slice(0, 160)}")`);
    t(!errs.length, `no app errors${errs.length ? ': ' + errs[0] : ''}`);
  } catch (e) { bad.push(`${size.width}px: the check could not run to the end: ${String(e.message || e).split('\n')[0]}`); }
  await ctx.close(); return { bad, checks };
}
const PHONE = { width: 412, height: 915 }, TABLET = { width: 1280, height: 800 };
async function runAll(file, sizes = [PHONE, TABLET], opts) { const srv = await serve(file), b = await chromium.launch(); const out = { bad: [], checks: 0 };
  try { for (const size of sizes) { const r = await scenario(b, srv.url, size, opts); out.bad.push(...r.bad); out.checks += r.checks; } }
  finally { await b.close(); srv.close(); } return out; }
// Planted copies: one bug of this class each, in the built page. Each must be seen.
const PLANTS = [
  // The bug Richard met (Nov 28): the lock goes to the planner as a new input that moves the order the days are planned in.
  ['the lock reorders the planner (locked days first), and is never held', [
    ['if (!days.some(lockOf)) return planAllRaw(bucket);', 'return planAllRaw(Object.assign({}, bucket, { days: days.map(d => Object.assign({}, d, { locked: d.locked ? { picks: [] } : null, lockFirst: !!d.locked })) }));'],
    ['const order = days.map((d, i) => i);', 'const order = days.map((d, i) => i).sort((a, b) => (days[b].lockFirst ? 1 : 0) - (days[a].lockFirst ? 1 : 0) || a - b);']]],
  // (the pins sent straight at the tap is planted in tools/truth/lock-check.cjs, where every saved trip shows it)
  ['the app never sends the heart to the planner', [['function lockForEngine(d, city) {', 'function lockForEngine(d, city) { return null;']]],
  ['a locked day not held when new data comes', [['if (!drift.length) break; drift.forEach(i => held.add(i)); out = run();', 'break;']]],
  ['a locked day takes new sights', [['const fitPool = d.pinned ? pool.filter(s => d.only.map(String).includes(String(s.id))) : pool;', 'const fitPool = pool;'], ['only: p.picks.slice(), order:', 'only: null, order:']]],
  // Dec 4 gate: a day locked with no stops (an arrival day) was never sent as locked, so new guide data gave it a chapel.
  // (These two ran on the app with the measured routes emptied until Dec 17, where a Madrid sight left over from a held day
  // fell on the empty day 20; once that day planned stops (R-56) they went unseen. They now run on the app as it is, on
  // the day the check makes empty (EMPTY above).)
  ['a day locked empty is not held', [['  return { picks: picks.slice(), order:', '  if (!picks.length) return null; return { picks: picks.slice(), order:']], true],
  ['the planner reads a lock with no stops as no lock', [['const pinOf = d => d && d.locked && Array.isArray(d.locked.picks) ? d.locked : null;', 'const pinOf = d => d && d.locked && Array.isArray(d.locked.picks) && d.locked.picks.length ? d.locked : null;'], ['lockOf = d => d && d.locked && Array.isArray(d.locked.picks) ? d.locked : null;', 'lockOf = d => d && d.locked && Array.isArray(d.locked.picks) && d.locked.picks.length ? d.locked : null;']], true],
  ['a time change not said', [['function lockWhyNow(d, city) {', 'function lockWhyNow(d, city) { return "";']]],
];
(async () => {
  const real = await runAll(FILE);
  for (const m of real.bad) console.log('FAIL ' + m);
  let blind = 0; const html = fs.readFileSync(FILE, 'utf8');
  const one = async ([name, edits, full, bare]) => {
    let h = html; if (bare) { const P = /var ROUTEPACK = \[[^\n]*\];\n/; if (!P.test(h)) return `FAIL the planted copy "${name}" could not be made: the measured routes (var ROUTEPACK) are gone`; h = h.replace(P, 'var ROUTEPACK = [];\n'); } for (const [want, to] of edits) { if (!h.includes(want)) return `FAIL the planted copy "${name}" could not be made: the code it changes is gone ("${want.slice(0, 60)}")`; h = h.split(want).join(to); }
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'heart-plant-')), f = path.join(dir, 'index.html'); fs.writeFileSync(f, h);
    const r = await runAll(f, [PHONE], { quick: !full }); fs.rmSync(dir, { recursive: true, force: true });
    return `planted (${name}): ${r.bad.length} finding(s)${r.bad.length ? '' : ' - BLIND'}${r.bad.length ? ' e.g. ' + r.bad[0].slice(0, 160) : ''}`;
  };
  if (!process.env.NO_PLANTS) for (let i = 0; i < PLANTS.length; i += 2) for (const line of await Promise.all(PLANTS.slice(i, i + 2).map(one))) { console.log(line); if (/BLIND$|^FAIL/.test(line)) blind++; }
  console.log(`heart-check: ${real.checks} checks on a phone and a tablet, ${real.bad.length ? real.bad.length + ' failed' : 'all passed'}${process.env.NO_PLANTS ? ' (planted copies not run)' : blind ? `, but ${blind} planted copies went unseen` : `; planted ${PLANTS.length} of ${PLANTS.length} caught`}`);
  process.exit(real.bad.length || blind ? 1 : 0);
})().catch(e => { console.log('FAIL harness ' + e); process.exit(1); });
