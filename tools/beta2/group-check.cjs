// Group trips check (Richard, Nov 21 2026). Runs the built app in three phones (the trip's owner and two members)
// against the REAL group code of Kairoute's helper (worker/extras.js, its Group class with a stand-in for its storage),
// so the app and the helper are checked together. Nothing reaches the live helper. General rules, any trip:
//  - share: only the trip the owner picks is sent; their other trips never leave the phone;
//  - join: the code or the link opens the group trip on the member's phone;
//  - follow: a member following the group plan gets the same plan as the owner, and owner changes reach them;
//  - same stops, same order: on every group day, a member whose phone knows other rides than the owner's (timetables
//    arrive at different times on each phone) still sees the owner's stops in the owner's order, and "Make my own day"
//    then "Back to the group's plan" gives the owner's order again;
//  - own day: a member who makes a day their own keeps their own sights when the owner's plan changes;
//  - meeting point: on every day of the trip, an own day (emptied, over-filled, or a copy) ends at the same place as
//    the group's plan, never after the group's meeting time; a change to the day's times reaches own days too;
//  - offer: a member offers their day, the owner uses it for everyone (followers get it), and undo puts it back;
//  - booked tour: a day the owner marks as a booked tour plans no sights for followers.
// Usage: node tools/beta2/group-check.cjs [beta2-site/index.html] [screenshot-dir]
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
const FILE = path.resolve(process.argv[2] || path.join(__dirname, '..', '..', 'beta2-site', 'index.html')), SHOTS = process.argv[3] || '';
const W = 'https://mock-helper.example';
const fails = [], ok = m => console.log('  ok  ' + m), bad = m => { fails.push(m); console.log('  FAIL ' + m); };
const check = (c, m, why) => c ? ok(m) : bad(m + (why ? ' (' + why + ')' : ''));

// The helper's real group code, with an in-memory stand-in for a Durable Object's storage.
function fakeStorage() {
  const m = new Map();
  return {
    async get(k) { if (Array.isArray(k)) { const o = new Map(); k.forEach(x => { if (m.has(x)) o.set(x, structuredClone(m.get(x))); }); return o; } return m.has(k) ? structuredClone(m.get(k)) : undefined; },
    async put(k, v) { if (typeof k === 'object') { for (const x in k) m.set(x, structuredClone(k[x])); } else m.set(k, structuredClone(v)); },
    async delete(k) { m.delete(k); }, async deleteAll() { m.clear(); }
  };
}
let extras, sent = [];
const objs = new Map();
const env = { GROUPS: { idFromName: n => n, get: id => { if (!objs.has(id)) objs.set(id, new extras.Group({ storage: fakeStorage() })); const o = objs.get(id); return { fetch: (u, init) => o.fetch(new Request(u, init)) }; } } };
async function helper(url, method, body) {
  const u = new URL(url);
  if (u.pathname === '/status') return { status: 200, body: JSON.stringify({ ok: true, on: false }) };
  if (u.pathname !== '/x/group') return { status: 404, body: '{"error":"nf"}' };
  if (body) sent.push(body);
  const req = new Request(url, method === 'POST' ? { method: 'POST', body, headers: { 'content-type': 'application/json' } } : {});
  const r = await extras.extras(req, env, { waitUntil() {} }, u, {}, { origin: null, ALLOWED: [] });
  return { status: r.status, body: await r.text() };
}
async function phone(b, w, h, hash) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  await ctx.addInitScript(() => { try { localStorage.setItem('kairoute.intro1', '1'); localStorage.setItem('b2:kairoute.intro1', '1'); } catch (e) {} });
  const p = await ctx.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message));
  await ctx.route('**/*', async r => {
    const url = r.request().url();
    if (/^file:/.test(url)) return r.continue();
    if (/\/ai\.json$/.test(url)) return r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ url: W }) });
    if (url.startsWith(W)) { const o = await helper(url, r.request().method(), r.request().postData()); return r.fulfill({ status: o.status, contentType: 'application/json', body: o.body, headers: { 'access-control-allow-origin': '*' } }); }
    return r.abort();
  });
  await p.goto('file://' + FILE + (hash || '')); await p.waitForTimeout(2500);
  return p;
}
const shot = async (p, n) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await p.screenshot({ path: path.join(SHOTS, n + '.png') }); } };
// The plan of day i as a list of its stops (ids) and where/when it ends.
const planOf = (p, i) => p.evaluate(i => { const T = window.__kairouteGrpT, trip = T.trip, buildPlan = T.buildPlan; const d = trip.days[i], pl = buildPlan(d); const m = window.__kairouteGroup.meet(i); return { stops: (pl.stops || []).map(s => String(s.place.id)), end: pl.end, endBy: pl.endBy, meet: m, sel: d.selected, own: !!d.grpOwn, tour: !!d.grpTour, hours: d.hours, meals: (pl.items || []).filter(x => x.type === 'meal').length }; }, i);
const openDay = (p, i) => p.evaluate(i => { const T = window.__kairouteGrpT; T.trip.active = i; T.view = 'plan'; T.render(); window.scrollTo(0, 0); document.querySelectorAll('.pane').forEach(e => { e.scrollTop = 0; }); }, i);
const pollMember = async p => { const was = await p.evaluate(() => (window.__kairouteGroup.state() || {}).tripRev); await p.evaluate(() => window.__kairouteGroup.poll());
  for (let k = 0; k < 40; k++) { const now = await p.evaluate(() => (window.__kairouteGroup.state() || {}).tripRev); if (now !== was) break; await p.waitForTimeout(250); await p.evaluate(() => window.__kairouteGroup.poll()); }
  await settle(p); };
// Waits until the app has finished changing the open trip (two reads of its days the same, half a second apart).
const settle = async p => { let a = ''; for (let k = 0; k < 20; k++) { const b = await p.evaluate(() => JSON.stringify(window.__kairouteGrpT.trip.days.map(d => [d.selected, d.hours]))); if (b === a) return; a = b; await p.waitForTimeout(500); } };
const pushLead = async p => { await p.evaluate(() => window.__kairouteGroup.push()); await p.waitForTimeout(400); };

(async () => {
  extras = await import(process.env.EXTRAS || path.resolve(__dirname, '..', '..', 'worker', 'extras.js'));
  const b = await chromium.launch();
  const lead = await phone(b, 1280, 800);
  // The owner has a second, private trip: it must never be sent.
  await lead.evaluate(() => { const T = window.__kairouteGrpT; const t = JSON.parse(JSON.stringify(T.trip)); t.id = 'private-trip'; t.name = 'PRIVATE-TRIP-NAME'; T.storeInLibrary(); T.library.push({ id: t.id, name: t.name, updated: Date.now(), trip: t }); T.save(); T.view = 'settings'; T.setSec = 'group'; T.render(); });
  await shot(lead, 'tablet-group-pick-trip');
  const pick = await lead.$$eval('[data-grp="lead"]', bs => bs.map(x => x.dataset.trip));
  check(pick.length >= 2, 'the owner picks which trip to share (' + pick.length + ' trips offered)');
  const shareId = await lead.evaluate(() => window.__kairouteGrpT.trip.id);
  await lead.click(`[data-grp="lead"][data-trip="${shareId}"]`); await lead.waitForTimeout(800);
  const g = await lead.evaluate(() => window.__kairouteGroup.state());
  check(g && g.code && g.role === 'lead' && g.tripId === shareId, 'sharing gives a code for that trip', JSON.stringify(g));
  await shot(lead, 'tablet-group-code');
  check(!sent.some(x => x.includes('PRIVATE-TRIP-NAME')), 'the owner\'s other trip is never sent');

  console.log('Join');
  const m1 = await phone(b, 412, 915, '#join=' + g.code), m2 = await phone(b, 412, 915);
  await m2.evaluate(c => { const T = window.__kairouteGrpT; T.view = 'settings'; T.setSec = 'group'; T.render(); document.getElementById('grp-code').value = c; }, g.code.slice(0, 3) + '-' + g.code.slice(3));
  await m2.click('[data-grp="join"]'); await m2.waitForTimeout(800);
  for (const [p, n] of [[m1, 'link'], [m2, 'code']]) {
    const s = await p.evaluate(() => { const T = window.__kairouteGrpT, trip = T.trip; return { id: trip.id, n: trip.days.length, lib: T.library.map(x => x.name).join('|'), journal: Object.keys(trip.journal || {}).length }; });
    check(s.id === 'grp-' + g.code, `joining by ${n} opens the group trip`, s.id);
    check(!/PRIVATE-TRIP-NAME/.test(s.lib), `a member joining by ${n} never gets the owner's other trips`);
  }
  await m1.evaluate(() => window.__kairouteGroup.hello()); await m2.evaluate(() => window.__kairouteGroup.hello());

  // Days with sights: land and port days with a guide.
  const days = await lead.evaluate(() => { const T = window.__kairouteGrpT; return T.trip.days.map((d, i) => ({ i, ok: !T.noShore(d) && !!T.cityFor(d) && /^(land|port)$/.test(d.type) })).filter(x => x.ok).map(x => x.i); });
  check(days.length >= 3, 'the trip has days to plan (' + days.length + ')');
  const D = days[0], D2 = days[1];

  // Each phone plans from what it knows, and that differs: ride timetables arrive at different times on each phone (outside
  // test, Nov 23: a follower saw the owner's stops in reverse order). The members' phones here know rides the owner's
  // doesn't: a quick bus from each day's start to its last stop and from its first stop to its end, which would make the
  // reverse order the better one on a phone planning by itself. The group's order must hold anyway, on every day.
  console.log('Phones that know different rides');
  const leadOrder = {}; for (const i of days) leadOrder[i] = (await planOf(lead, i)).stops;
  for (const p of [m1, m2]) await p.evaluate(days => { const T = window.__kairouteGrpT;
    for (const i of days) { const pl = T.buildPlan(T.trip.days[i]); if (!pl || pl.error || (pl.stops || []).length < 2) continue;
      const it = pl.items || [], st = (it.find(x => x.type === 'start') || {}).place, en = (it.find(x => x.type === 'end') || {}).place, s = pl.stops;
      for (const [a, b] of [[st, s[s.length - 1].place], [s[0].place, en]]) { if (!a || !b || !isFinite(a.lat) || !isFinite(b.lat)) continue; const k = window.__kairouteGrpPairKey(a, b);
        const km = Math.round(Math.hypot((a.lat - b.lat) * 111, (a.lng - b.lng) * 111 * Math.cos(a.lat * Math.PI / 180)) * 10) / 10;
        const opt = { mode: 'bus', kind: 'Bus', label: 'Bus T1 (test)', from: 'Stop A', to: 'Stop B', ride: 4, wait: 2, every: 10, access: { how: 'walk', min: 1, km: 0.05 }, egress: { how: 'walk', min: 1, km: 0.05 }, min: 8, km, steps: ['Bus T1 (test): Stop A to Stop B, 4 min'] };
        for (const w of ['wk', 'sa', 'su']) { window.__kairouteGrpRide(k + '|' + w, { t: Date.now(), v: 9, opts: [opt] }); (window.__testRides = window.__testRides || []).push(k + '|' + w); } } } }, days);
  for (const p of [m1, m2]) await settle(p);
  // The order each member's phone would plan by itself now (without the group's order): it must differ on some day, or
  // this check proves nothing.
  const alone = await m2.evaluate(days => { const T = window.__kairouteGrpT, o = {};
    for (const i of days) { const d = T.trip.days[i], keep = d.grpOrder; delete d.grpOrder; try { const pl = T.buildPlan(d); o[i] = (pl.stops || []).map(s => String(s.place.id)); } finally { if (keep) d.grpOrder = keep; } } return o; }, days);
  const differs = days.filter(i => alone[i] && alone[i].join() !== leadOrder[i].join() && alone[i].slice().sort().join() === leadOrder[i].slice().sort().join());
  check(differs.length > 0, `the members' phones would plan another order by themselves on ${differs.length} day(s)`, 'the test rides changed no order');
  { let n = 0; for (const i of days) { const c = (await planOf(m2, i)).stops; if (c.join() !== leadOrder[i].join()) { n++; bad(`day ${i}: a follower's stops are in another order than the owner's (${c.join()} vs ${leadOrder[i].join()})`); } }
    check(!n, `on every group day a follower sees the owner's stops in the owner's order (${days.length} days)`); }
  { let n = 0; for (const i of days) {
      // The buttons on the day's card, pressed as the traveler does (the page may redraw meanwhile, so found afresh).
      const press = sel => m2.evaluate(sel => { const b = document.querySelector(sel); if (b) b.click(); return !!b; }, sel);
      await openDay(m2, i); if (!await press('[data-grp="ownday"]')) { n++; bad(`day ${i}: no "Make my own day"`); continue; }
      await m2.waitForTimeout(200); const c1 = (await planOf(m2, i)).stops;
      await openDay(m2, i); if (!await press('[data-grp="follow"]')) { n++; bad(`day ${i}: no "Back to the group's plan"`); continue; }
      await m2.waitForTimeout(200); const c2 = await planOf(m2, i);
      if (c1.join() !== leadOrder[i].join()) { n++; bad(`day ${i}: "Make my own day" starts in another order (${c1.join()} vs ${leadOrder[i].join()})`); }
      if (c2.own || c2.stops.join() !== leadOrder[i].join()) { n++; bad(`day ${i}: own day, then back to the group, gives another order (${c2.stops.join()} vs ${leadOrder[i].join()})`); } }
    check(!n, `own day, then back to the group: the owner's order again, on every day (${days.length} days)`); }
  // The test rides are forgotten again, so the checks below compare phones that know the same rides (times included).
  for (const p of [m1, m2]) { await p.evaluate(() => { (window.__testRides || []).forEach(k => window.__kairouteGrpRide(k, null)); window.__testRides = []; }); await settle(p); }
  await m2.evaluate(() => window.__kairouteGroup.hello());

  console.log('Follow the group plan');
  for (const i of days) {
    const a = await planOf(lead, i), c = await planOf(m2, i);
    if (a.stops.join() !== c.stops.join() || a.end !== c.end) { bad(`day ${i}: a member following the group gets a different plan (${a.stops.join()} vs ${c.stops.join()})`); }
  }
  ok('every day a member follows is the owner\'s plan (' + days.length + ' days)');
  await openDay(m1, D); await shot(m1, 'phone-group-follow-day');
  check(await m1.$('[data-grpday="follow"]'), 'a following member sees "Following the group\'s plan" and "Make my own day"');

  console.log('Make my own day');
  await m1.click('[data-grp="ownday"]'); await m1.waitForTimeout(500);
  check(await m1.evaluate(() => window.__kairouteGrpT.view === 'sites' && !!window.__kairouteGrpT.day().grpOwn), 'Make my own day opens Choose sights for that day');
  // Before any tick, the own day is the group's plan as it was, kept as the member's own list (Nov 22 gate: still marked
  // as the app's seeding, its sights were swapped by the planner when the owner's day changed).
  { const a = await planOf(lead, D), c = await planOf(m1, D);
    check(c.stops.join() === a.stops.join() && await m1.evaluate(() => !!window.__kairouteGrpT.day().ownList), 'Make my own day starts from the group\'s sights, kept as the member\'s own list', `${a.stops} / ${c.stops}`); }
  const box = await m1.$('input[data-site]:not(:checked)');
  if (box) { await box.click().catch(() => {}); await m1.waitForTimeout(400); }
  const own1 = await planOf(m1, D);
  check(own1.own && box, 'the member ticks a sight of their own');
  await openDay(m1, D); await shot(m1, 'phone-group-own-day');
  check(await m1.$('[data-grpday="own"]'), 'an own day says "Your own day" and where the group meets');

  console.log('Meeting point on every day (own days end where and when the group does)');
  let meetBad = 0, meetN = 0;
  for (const i of days) {
    const g0 = await planOf(lead, i);
    for (const kind of ['copy', 'empty', 'all']) {
      const r = await m2.evaluate(([i, kind]) => {
        const T = window.__kairouteGrpT, trip = T.trip, buildPlan = T.buildPlan, allSites = T.allSites, cityFor = T.cityFor; const d = trip.days[i], keep = JSON.parse(JSON.stringify(d)); d.grpOwn = true;
        if (kind === 'empty') { d.selected = []; d.cleared = true; } if (kind === 'all') { d.selected = allSites(cityFor(d)).map(x => x.id); d.ownList = true; delete d.cleared; }
        let out; try { const pl = buildPlan(d), m = window.__kairouteGroup.meet(i); out = { end: pl.end, meet: m, err: pl.error || null }; } catch (e) { out = { err: e.message }; }
        trip.days[i] = keep; return out;
      }, [i, kind]);
      meetN++;
      if (r.err) { meetBad++; bad(`day ${i} ${kind}: ${r.err}`); continue; }
      if (!g0.meet || !r.meet) continue;
      if (r.meet.where !== g0.meet.where || r.meet.time !== g0.meet.time) { meetBad++; bad(`day ${i} ${kind}: own day meets at ${r.meet.where} ${r.meet.time}, the group at ${g0.meet.where} ${g0.meet.time}`); }
      if (r.meet.known && r.end > r.meet.time) {
        // The plan may not end late without saying so: the card names the overrun.
        meetBad++; bad(`day ${i} ${kind}: own day ends ${r.end - r.meet.time} min after the group meets`);
      }
    }
  }
  check(!meetBad, `own days meet the group at the same place, never late (${meetN} day plans)`);

  console.log("The owner's ride answers reach followers");
  { const k = await lead.evaluate(i => { const d = window.__kairouteGrpT.trip.days[i], c = window.__kairouteGrpT.cityFor(d), s = (c.sites || []).find(x => isFinite(x.lat)), t = (c.sites || []).filter(x => isFinite(x.lat))[1] || s;
      const key = (+s.lat).toFixed(3) + ',' + (+s.lng).toFixed(3) + ',' + (+t.lat).toFixed(3) + ',' + (+t.lng).toFixed(3) + '|wk';
      window.__kairouteGrpRide(key, { t: Date.now(), v: 1, opts: [{ mode: 'bus', label: 'Test bus 7', min: 17, path: [[1, 2]] }] }); return key; }, D);
    await pushLead(lead); await pollMember(m2);
    const got = await m2.evaluate(k => window.__kairouteGrpRide(k), k);
    check(!!(got && got.opts && got.opts[0].label === 'Test bus 7' && !got.opts[0].path), "a member's phone plans with the owner's ride answers (sent with the trip, without the map paths)", JSON.stringify(got)); }

  console.log('The owner changes the plan');
  await settle(m1); const before1 = await planOf(m1, D);
  await openDay(lead, D);
  await lead.evaluate(i => { const T = window.__kairouteGrpT, buildPlan = T.buildPlan; const d = T.trip.days[i]; const pl = buildPlan(d); const ids = (pl.stops || []).map(s => s.place.id); d.selected = ids.slice(0, Math.max(1, ids.length - 1)); d.ownList = true; d.hours = Math.max(5, (+d.hours || 8) - 1); T.save(); }, D);
  await pushLead(lead); await pollMember(m2); await pollMember(m1);
  const L = await planOf(lead, D), F = await planOf(m2, D), O = await planOf(m1, D);
  check(L.stops.join() === F.stops.join() && L.end === F.end, 'a following member gets the owner\'s changed plan', `${L.stops} / ${F.stops}`);
  // The owner's shorter day reaches the own day too, so the app may take off an own sight that no longer fits: every
  // sight left must be one the member had, never one the owner's plan brought in.
  const had = new Set((before1.sel || []).map(String)), extra = (O.sel || []).map(String).filter(x => !had.has(x));
  check(O.own && !extra.length && (O.sel || []).length > 0, 'an own day keeps the member\'s own sights when the owner changes theirs', `had ${[...had]}, now ${O.sel}, owner ${L.sel}`);
  check(O.hours === L.hours && (!O.meet || !L.meet || (O.meet.time === L.meet.time && O.meet.where === L.meet.where)), 'a change to the day\'s hours reaches own days too (same meeting time)', `${O.hours}/${L.hours}`);
  check(!O.meet || !O.meet.known || O.end <= O.meet.time, 'the own day still ends by the new meeting time');

  console.log('Offer a day to the group');
  await openDay(m1, D); await m1.fill('#grp-me', 'Sam').catch(() => {}); await m1.click('[data-grp="offer"]'); await m1.waitForTimeout(500);
  await lead.evaluate(() => window.__kairouteGrpLeadPoll()); await lead.waitForTimeout(600);
  await openDay(lead, D); await shot(lead, 'tablet-group-offer');
  const off = await lead.$('[data-grp="useoffer"]');
  check(off, 'the owner sees the offered day with "Use it for everyone"');
  check(/Sam/.test(await lead.$eval('[data-grpday]', e => e.innerText).catch(() => '')), 'the offer names who it is from');
  if (off) {
    const prev = (await planOf(lead, D)).sel;
    await off.click(); await lead.waitForTimeout(400);
    const after = await planOf(lead, D);
    check(JSON.stringify(after.sel) === JSON.stringify(O.sel), 'the owner\'s day now has the member\'s sights');
    check(after.hours === L.hours && (!after.meet || after.meet.time === L.meet.time), 'the swapped-in day keeps the group\'s meeting time');
    await pushLead(lead); await pollMember(m2);
    const f2 = await planOf(m2, D);
    check(f2.stops.join() === after.stops.join(), 'followers get the swapped-in day', `${f2.stops} / ${after.stops}`);
    const o2 = await planOf(m1, D); check(o2.own, 'the member who offered it keeps their own day');
    await lead.click('[data-grp="undoday"]'); await lead.waitForTimeout(300);
    const und = await planOf(lead, D);
    check(JSON.stringify(und.sel) === JSON.stringify(prev), 'undo puts the group\'s earlier plan back');
  }

  console.log('Back to the group plan');
  await openDay(m1, D); await m1.click('[data-grp="follow"]'); await m1.waitForTimeout(300);
  await pushLead(lead); await pollMember(m1);
  const back = await planOf(m1, D), lnow = await planOf(lead, D);
  check(!back.own && back.stops.join() === lnow.stops.join(), 'Back to the group\'s plan gives the owner\'s plan again');

  console.log('Booked tour with the group');
  await openDay(lead, D2);
  await lead.evaluate(() => { const det = document.querySelector('details.planmore'); if (det) det.open = true; });
  const tb = await lead.$('[data-grp="tourday"]'); check(tb, 'the owner can mark a day as a booked tour');
  if (tb) { await tb.click(); await lead.waitForTimeout(300); }
  await pushLead(lead); await pollMember(m2);
  const tz = await planOf(m2, D2);
  check(tz.tour && tz.stops.length === 0 && tz.meals === 0, 'a booked tour day plans no sights and no lunch for followers', JSON.stringify([tz.stops, tz.meals]));
  await openDay(m2, D2); await shot(m2, 'phone-group-booked-tour');
  const L2 = await planOf(lead, D2);
  check(!L2.meet || !tz.meet || L2.meet.time === tz.meet.time, 'the booked tour day keeps the meeting point');

  console.log('Leader sees who planned their own day');
  await m2.evaluate(i => { const T = window.__kairouteGrpT; T.trip.days[i].grpOwn = true; T.save(); return window.__kairouteGroup.hello(); }, D); await m2.waitForTimeout(300);
  await lead.evaluate(() => window.__kairouteGrpLeadPoll()); await lead.waitForTimeout(500);
  const st = await lead.evaluate(() => window.__kairouteGroup.state());
  check(st.members === 2 && (st.ownDays || {})[await lead.evaluate(i => window.__kairouteGrpT.trip.days[i].id, D)] === 1, 'the owner sees 2 members, 1 on their own day', JSON.stringify([st.members, st.ownDays]));
  await openDay(lead, D); await shot(lead, 'tablet-group-day-lead');
  await openDay(m1, D); await m1.setViewportSize({ width: 412, height: 915 });

  check(!sent.some(x => x.includes('PRIVATE-TRIP-NAME')), 'after all of it, the owner\'s other trip was never sent');
  for (const [p, n] of [[lead, 'owner'], [m1, 'member 1'], [m2, 'member 2']]) check(!p.errs.length, n + ': no page errors', p.errs.join(' | '));
  await b.close();
  console.log(fails.length ? `\n${fails.length} FAILED` : '\nGroup trips check passed');
  const blind = !process.env.PLANTED && process.env.PLANTS !== '0' ? plants() : 0;
  process.exit(fails.length || blind ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
// Proof the check fires (R-22: a group trip plans for everyone in it). Each copy below has one planted bug, in the app or
// in the helper's group code, and the check must fail on it; a copy it passes means the check is blind to that bug.
function plants() {
  const os = require('os'), { spawnSync } = require('child_process'), ROOT = path.join(__dirname, '..', '..');
  const PLANTS = [
    { name: "a follower's phone plans the day by itself", file: FILE, check: "a follower sees the owner's stops in the owner's order",
      edit: [['only: typeof grpStopsFor === "function" ? grpStopsFor(d) : null', 'only: null'], ['(typeof grpOrderFor === "function" ? grpOrderFor(d) : null)', 'null']] },
    { name: "the helper keeps the first plan and drops the owner's changes", file: path.join(ROOT, 'worker', 'extras.js'), helper: true, check: "a following member gets the owner's changed plan",
      edit: [['await this.putTrip(b.trip); g.tripRev = g.rev + 1; g.rev++; }', 'g.rev++; }']] }];
  let blind = 0; console.log('\nPlanted copies (R-22): each must fail its check');
  for (const pl of PLANTS) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'group-plant-')); fs.cpSync(path.dirname(pl.file), dir, { recursive: true });
    const f = path.join(dir, path.basename(pl.file)); let t = fs.readFileSync(f, 'utf8'), made = true;
    for (const [a, b] of pl.edit) { if (!t.includes(a)) made = false; t = t.split(a).join(b); } fs.writeFileSync(f, t);
    if (!made) { console.log(`  FAIL planted copy "${pl.name}" could not be made: the text it changes is gone`); blind++; continue; }
    const r = spawnSync(process.execPath, [__filename, pl.helper ? FILE : f], { env: Object.assign({}, process.env, { PLANTED: '1' }, pl.helper ? { EXTRAS: f } : {}), encoding: 'utf8', timeout: 15 * 60000 });
    const hit = (r.stdout || '').split('\n').filter(l => /^  FAIL /.test(l) && l.includes(pl.check));
    console.log(`  ${hit.length ? 'caught' : 'BLIND '} planted copy "${pl.name}": ${hit.length ? hit[0].trim().slice(0, 160) : 'its check passed'}`);
    if (!hit.length) blind++; fs.rmSync(dir, { recursive: true, force: true }); }
  console.log(blind ? `Planted copies: ${blind} of ${PLANTS.length} went unseen` : `Planted copies: ${PLANTS.length} of ${PLANTS.length} caught`);
  return blind;
}
