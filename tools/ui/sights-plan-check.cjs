// Choose sights and the Day plan are one day (rule R-21; Dec 13 2026, found reading the two pages side by side on the
// sample trip). In the built app, on real pages:
//   - on a day the app picked, the ticks are the plan: every stop, and every sight seen inside a stop ("Includes ..."),
//     is ticked, and nothing else (Little Venice was named on the Day plan's lanes visit and shown unticked as "Fits,
//     same finish"; ticked, it read "Picked · not on today's plan"; in Dubai a day's plan had a stop and no tick at all);
//   - the same sights as the traveler's own list are the same day: planned in full, and planned the quick way every
//     card is weighed against, with the same stops, lengths, parts and meals, ending at the same time; and no other day
//     of the trip changes (one tick used to plan other days again on 34 of 69 such days);
//   - a card that says it fits says what the tap does: the day ends later by the minutes on the card, within 5
//     ("+2 h 22 min" on a sight that added 21; "Fits, same finish" may end earlier, never later).
//   1 EVERY DAY the sample trip and every saved test trip put on the app's own picks, every day: the boxes ticked when
//               Choose sights is first opened, then the day taken over
//   2 CARDS     the sample trip: every sight seen inside another visit is ticked and its card says "On your plan"; on
//               every day up to 2 cards that say they fit are tapped, each on a fresh page; and up to 2 cards that say
//               they don't fit ("Needs ...") are opened, one held by another day first: the tap is only a look (R-28).
//               While the box is open no day's picks change and nothing is ticked behind it, the box offers "Keep my
//               day as is", and after that tap the trip is as it was. A box that weighs the day's time works out its
//               ways with a handful of full plans of the trip (the page counts its own). And a one-tap way a box offers
//               does what its words say: one way of a box is tapped on a fresh page (a swap, another day, a new time, a
//               shorter visit, a day it's open; up to 2 of each kind, 14 in all), and after the tap the sight is ticked
//               on one day only, the day the button named, that day's plan has it, and the day ends when the button said
//   3 PLANTED   the same on copies of the built page, one rule taken out of each. The check must fail on each (else it
//               is blind).
// Usage: node tools/ui/sights-plan-check.cjs [beta2-site/index.html] [--trips a,b] [--taps 2] [--ways 14] [--no-plants]
'use strict';
const { chromium } = require('playwright'); const path = require('path'), http = require('http'), fs = require('fs'), os = require('os');
const ROOT = path.join(__dirname, '..', '..'), args = process.argv.slice(2), arg = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const FILE = path.resolve(args[0] && !args[0].startsWith('--') ? args[0] : path.join(ROOT, 'beta2-site', 'index.html')), SITE = path.dirname(FILE);
const CORPUS = path.join(ROOT, 'tools', 'beta2', 'corpus'), TRIPS = String(arg('trips', '')).split(',').filter(Boolean), TAPS = +arg('taps', 2), WAYS = +arg('ways', 14), PER = 2, LANES = +(process.env.LANES || 4);
const log = s => console.log(s);
// The one reason a sight can't be visited today, as a card says it and as its box's title does: [card, box title, reason].
const SHUT = [[/^Closed \w{3}$/, / is closed on /, 'closed'], [/^Hours don't fit$/, / can't be visited in this day's time/, 'hours'], [/^Needs daylight$/, / is seen in daylight/, 'dark'], [/^Can't visit today$/, / can't be visited in this day's time/, 'hours']];
const shutBy = (t, k) => { const x = SHUT.find(r => r[k].test(t)); return x ? x[2] : null; };
// The planted copies: [name, the rule's own text in the built page, what it becomes, the part that must fail, its trips or days].
const PLANTS = [
  ['a sight seen inside another visit left unticked', '.map(x => x.id).concat(ep.folded || []))];', '.map(x => x.id))];', 'days', ['example']],
  ['ticks not written again once the trip changed', 'memo.unsynced = true; return syncSeeded(memo);', 'memo.unsynced = true; return memo;', 'days', ['g20-dubai', 'g19-venice', 'g03-lisbon']],
  ['cards weighed against the app\'s own choice, not the list with the sight added', 'const asOwn = appSeeded(d) && !d.ownList;', 'const asOwn = false;', 'cards', null],
  // (read on three saved Athens stays, whose days share the town's places to eat: on the sample trip its one witness, a
  // card on day 2, went when measured walks reordered the days, Dec 24)
  ['the quick way lets the day eat where another day does', 'const own = shownMemo && shownMemo.plans ? new Set(eatsOf(ai)) : null;', 'const own = null;', 'days', ['athens-overfilled', 'athens-booked', 'athens-short']],
  ['a sight weighed here while off its other day is planned as the trip\'s own', 'const fits = trying(() => { const base0 = ask ?', 'const fits = (f => f())(() => { const base0 = ask ?', 'cards', null],
  ['a sight the planner keeps with its area on another day shown as one the day has no time for', 'if (kw) fitMemo.kept.set(id, kw); }', 'if (kw) fitMemo.kept.delete(id); }', 'cards', null],
  ['the box of a sight kept with its area on another day does not say so', 'if (kw && kw.inside) { keptOpen(d, s, kw, from); return false; }', 'if (kw && kw.inside && 0) { keptOpen(d, s, kw, from); return false; }', 'cards', null],
  ['a sight that can\'t be visited today shown as one the day has no time for', ': notToday ? `<button type="button" class="tag nofit fitbadge shutbadge"', ': notToday && 0 ? `<button type="button" class="tag nofit fitbadge shutbadge"', 'cards', null],
  ['a visit made shorter measured without the lunch eaten inside it', 'if (y && visitLen(y) < visitLen(x)) out.push', 'if (y && (y.place.minutes || 0) < (x.place.minutes || 0)) out.push', 'cards', null],
  ['the box asks its every question with a full plan of the trip', 'const memo = prov.memo, trial = (o, sel, t, fast, mo) => fitCached(memo, o, sel, t, fast, mo);', 'const memo = prov.memo, trial = (o, sel, t, fast, mo) => fitCached(memo, o, sel, t, false, mo);', 'cards', null],
  // (the three below are read by the taps on the box's one-tap ways: [days of the sample trip, kinds of way tapped])
  ['another day offered without asking whether its tap will add the sight there', '&& !shutOn(o, x) && tapAdds(o, x);', '&& !shutOn(o, x);', 'ways', { days: [0, 1], kinds: ['dayHeld', 'day'] }],
  ['the box\'s plans made with the sight still ticked on the day that has it (a swap then names the finish of a day without the sight)',
    ['return fitOff(prov, () => fitWays(d, id, s, sel0, target, base, full, need0, prov, city));', 'const fitsS = r => fitsAll(r) && (!s || onPlan(r.p, id));'],
    ['return fitWays(d, id, s, sel0, target, base, full, need0, prov, city);', 'const fitsS = r => fitsAll(r);'], 'ways', { days: [3], kinds: ['swapHeld'] }],
  ['the closed box adds the sight to another day without taking it off the day that has it', 'if (kind === "day") { const o = trip.days[to]; if (o) addToDay(o, C.s.id); }', 'if (kind === "day") { const o = trip.days[to]; if (o && addPick(o, C.s.id, false)) { o.anchor = C.s.id; trip.active = to; markMine(o, C.s.id, true); } }', 'ways', { days: [18], kinds: ['open'] }],
];
// The most full plans of the trip a won't-fit box may make to work out its ways, once it is open: one for each way it
// can offer (two swaps, or the three tries of a bigger swap; two other days; an earlier start and a later finish), and
// one to say there is no way. Every other question is asked the quick way (the day planned once, on its own).
const FULL_MAX = 8;
function serve(file) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u === '/' || u === '/index.html' ? file : path.join(SITE, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  s.listen(0, () => res({ url: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
// A saved test trip as the app keeps it (the same shape tools/ui/part-fold-check.cjs seeds).
function appTrip(name, c) {
  const days = c.days.map(d => { const x = Object.assign({}, d); delete x.i; delete x.sites; delete x.wx; delete x.missing; delete x.order;
    x.cityKey = d.city; x.destination = d.city && c.cities[d.city] ? c.cities[d.city].name : d.destination || ''; return x; });
  return { trip: { id: 'sp-' + name, name: c.name || name, style: c.style || 'mix', active: 0, days, lodging: {}, journal: {}, prefs: c.prefs || {}, legModes: c.legModes || {} }, cities: c.cities };
}
const SEED = ([seed]) => { try { const ls = localStorage; if (!ls.getItem('b2:__copied')) { ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  ls.setItem('b2:wayside.trip2', seed.trip); ls.setItem('b2:wayside.cities', seed.cities); ls.setItem('b2:kairoute.lobbySeen', '1');
  ['intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } } catch (e) {} };
// One trip open on a phone, offline (no helper, no map server: the page plans from what it ships with).
async function open(browser, url, name) {
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1, timezoneId: 'America/Chicago' });
  if (name !== 'example') { const c = JSON.parse(fs.readFileSync(path.join(CORPUS, name + '.json'), 'utf8')); if (!c.days || !c.cities) { await ctx.close(); return null; }
    const a = appTrip(name, c); await ctx.addInitScript(SEED, [{ trip: JSON.stringify(a.trip), cities: JSON.stringify(a.cities) }]); }
  await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e).slice(0, 200)));
  await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
  if (name === 'example') { const b = p.locator('[data-act="loadsample"]').first(); if (await b.isVisible().catch(() => false)) await b.click(); await p.waitForTimeout(5000);
    for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip")').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; } }
  const days = await p.evaluate(() => window.__kairouteDays ? window.__kairouteDays() : null).catch(() => null);
  // A saved trip opens with its saved picks: every place is put on the app's own picks, as a new trip starts.
  if (days && days.length && name !== 'example') { await p.evaluate(() => { const seen = new Set(); window.__kairouteDays().forEach(d => { const k = d.city || d.dest; if (d.type !== 'sea' && k && !seen.has(k)) { seen.add(k); window.__kairouteReinstall(d.i); } }); }); await p.waitForTimeout(1500); }
  const settle = () => p.waitForFunction(() => !window.__kairouteFitPending || window.__kairouteFitPending() === 0, null, { timeout: 40000, polling: 200 }).catch(() => {});
  return { ctx, p, days, errs, settle };
}
const tripNames = () => ['example', ...fs.readdirSync(CORPUS).filter(f => f.endsWith('.json')).sort().map(f => f.replace(/\.json$/, ''))];
// Part 1. Every day of the trips given. Returns { fails, trips, days, seeded }.
async function everyDay(browser, url, names, first) {
  const fails = [], stat = { trips: 0, days: 0, seeded: 0 }; let next = 0, stop = false;
  const lane = async () => { while (next < names.length && !stop) { const name = names[next++], o = await open(browser, url, name); if (!o) continue;
    if (!o.days || !o.days.length) { fails.push(`${name}: did not open`); await o.ctx.close(); continue; }
    stat.trips++;
    // First, Choose sights as the traveler first sees it for each day: the boxes ticked on screen (read before any other
    // page is drawn: a list drawn from picks the planner had not written back yet stayed wrong until the next tap).
    const dom = {}; for (const d of o.days) { if (d.type === 'sea') continue; await o.p.evaluate(i => { window.__kairouteGo('sites', i); }, d.i); await o.p.waitForTimeout(1200);
      dom[d.i] = await o.p.evaluate(() => [...document.querySelectorAll('#view input[data-site]')].filter(i => i.checked).map(i => i.dataset.site)).catch(() => null); }
    for (const d of o.days) { if (d.type === 'sea' || stop) continue; const where = `${name} day ${d.i + 1} (${d.type} ${d.dest})`;
      await o.p.evaluate(i => { window.__kairouteGo('plan', i); }, d.i); await o.p.waitForTimeout(700);
      const r = await o.p.evaluate(i => { try { return window.__kairouteTakeOver ? window.__kairouteTakeOver(i) : { err: 'the page has no takeover hook' }; } catch (e) { return { err: String(e).slice(0, 200) }; } }, d.i);
      if (r && r.err) { fails.push(`${where}: ${r.err}`); continue; }
      if (!r || r.shown.error || !r.shown.stops.length) continue;
      stat.days++; if (!r.seeded) continue; stat.seeded++;
      for (const id of r.shown.folded) if (!r.picks.includes(id)) fails.push(`${where}: ${id} is seen inside another visit on the plan but is not ticked`);
      const notT = r.shown.stops.filter(s => !s.bonus && !r.picks.includes(s.id)).map(s => s.name), notP = r.picks.filter(id => !r.shown.stops.some(s => s.id === id) && !r.shown.folded.includes(id) && !r.shown.stops.some(s => s.inc.includes(id)));
      if (notT.length || notP.length) fails.push(`${where}: the ticks are not the plan. On the plan, not ticked: ${notT.join(', ') || 'none'}; ticked, not on the plan: ${notP.join(', ') || 'none'}`);
      { const want = [...new Set(r.shown.stops.filter(s => !s.bonus).map(s => String(s.id)).concat(r.shown.folded.map(String)))].sort(), got = (dom[d.i] || []).map(String).sort();
        if (want.join('|') !== got.join('|')) fails.push(`${where}: Choose sights, first opened, ticks ${got.length ? got.join(', ') : 'nothing'} where the Day plan has ${want.join(', ')}`); }
      const sig = (e, noBonus) => e.error ? 'ERR ' + e.error : JSON.stringify([e.stops.filter(s => !noBonus || !s.bonus).map(s => [s.id, s.min, s.inc.slice().sort()]), e.folded.slice().sort(), e.meals]);
      for (const [nm, B, nb] of [['planned in full', r.full, false], ['planned the quick way', r.quick, true]]) if (sig(r.shown, nb) !== sig(B, nb))
        fails.push(`${where}: the same sights as the traveler's own list are another day (${nm}): ${r.shown.line}  ->  ${B.error || B.line}`);
      if (r.others && r.others.length) fails.push(`${where}: other days change when this day's list becomes the traveler's: ` + r.others.map(x => `day ${x.day + 1}: ${x.shown}  ->  ${x.own}`).join(' || '));
      if (!r.quick.error && !r.full.error) { if (Math.abs(r.full.end - r.shown.end) > 2) fails.push(`${where}: as the traveler's own list the day ends ${Math.round(r.full.end - r.shown.end)} min off the day on screen`);
        if (r.shown.stops.every(s => !s.bonus) && Math.abs(r.quick.end - r.shown.end) > 2) fails.push(`${where}: the day the cards are weighed against ends ${Math.round(r.quick.end - r.shown.end)} min off the day on screen`); }
      if (first && fails.length) stop = true; }
    if (o.errs.length) fails.push(`${name}: page errors ${[...new Set(o.errs)].slice(0, 2).join(' | ')}`);
    await o.ctx.close(); } };
  await Promise.all(Array.from({ length: LANES }, lane));
  return Object.assign({ fails: fails.sort() }, stat);
}
const toMin = t => { const m = /(\d+) h(?: (\d+) min)?|(\d+) min/.exec(t); return !m ? null : m[3] ? +m[3] : +m[1] * 60 + (+m[2] || 0); };
// The one-tap ways of a box, by what their words promise. A swap, a new time and a shorter visit bring the sight onto
// this day; "Add it to Fri Jul 2 instead" and "Add it to Mon Jul 5, when it's open" put it on the day named.
const KIND_RE = { swapHeld: '^Swap ', swap: '^Swap ', dayHeld: '^Add it to .+ instead$', day: '^Add it to .+ instead$', time: '^(Start|Finish) at ', shorter: '^Add it, with ', open: "^Add it to .+, when it.s open$" };
const kindOf = (t, held) => /^Swap /.test(t) ? (held ? 'swapHeld' : 'swap') : /^Add it to .+ instead$/.test(t) ? (held ? 'dayHeld' : 'day') : /^(Start|Finish) at /.test(t) ? 'time' : /^Add it, with /.test(t) ? 'shorter' : /^Add it to .+, when it.s open$/.test(t) ? 'open' : null;
const KIND_SAY = { swapHeld: 'a swap for a sight another day holds', swap: 'a swap', dayHeld: 'another day for a sight a day holds', day: 'another day', time: 'a new time', shorter: 'a shorter visit', open: 'a day it is open' };
const clock = t => { const m = /(\d+):(\d+) ([ap])m/.exec(t || ''); return m ? (+m[1] % 12 + (m[3] === 'p' ? 12 : 0)) * 60 + +m[2] : null; };
const asClock = m => { if (m == null) return 'no time'; m = Math.round(m) % 1440; const h = Math.floor(m / 60); return (h % 12 || 12) + ':' + String(m % 60).padStart(2, '0') + (h >= 12 ? ' pm' : ' am'); };
const dayLabel = iso => { const dt = new Date(String(iso).slice(0, 10) + 'T12:00:00Z'), f = o => dt.toLocaleDateString('en-US', Object.assign({ timeZone: 'UTC' }, o)); return f({ weekday: 'short' }) + ' ' + f({ month: 'short', day: 'numeric' }); };
// One way of the box of card c on day d, tapped on a fresh page. Returns what went wrong in words, null when the tap did
// what the button said, or 'skip' when a fresh page's box has no such way.
async function tapWay(browser, url, d, c, w, days) {
  const C = await open(browser, url, 'example'), q = C.p;
  try {
    await q.evaluate(i => window.__kairouteGo('sites', i), d.i); await q.waitForTimeout(1500); await C.settle(); await q.waitForTimeout(300);
    const picks = () => q.evaluate(() => window.__kairoutePicksAll().map(x => x === '-' ? [] : x.split('|'))), p0 = await picks(), daysOf = P => P.map((x, k) => x.includes(c.id) ? k : -1).filter(k => k >= 0);
    const ok = await q.evaluate(id => { const b = document.querySelector(`#view [data-card="${CSS.escape(id)}"] button.fitbadge[data-act="fitask"]`); if (!b) return false; b.click(); return true; }, c.id); if (!ok) return 'skip';
    await q.waitForFunction(() => !!document.querySelector('.fitbox'), null, { timeout: 8000, polling: 100 }).catch(() => {});
    await q.waitForFunction(() => { const b = document.querySelector('.fitbox'); return !b || !/Working out the ways/.test(b.innerText); }, null, { timeout: 20000, polling: 200 }).catch(() => {}); await q.waitForTimeout(300);
    const text = await q.evaluate(([t, re]) => { const bs = [...document.querySelectorAll('.fitbox .fitfixes .fixbtn')], lab = b => b.innerText.replace(/\s+/g, ' ').trim(), b = bs.find(x => lab(x) === t) || bs.find(x => new RegExp(re).test(lab(x))); if (!b) return null; const s = lab(b); b.click(); return s; }, [w.t, KIND_RE[w.kind]]);
    if (!text) return 'skip';
    await q.waitForTimeout(1500); await C.settle(); await q.waitForTimeout(300);
    const a = await q.evaluate(id => { const eps = window.__kairouteEngine2(), has = ep => !!(ep && !ep.error && ((ep.items || []).some(x => x.t === 'stop' && (String(x.id) === id || (x.includesIds || []).map(String).includes(id))) || (ep.folded || []).map(String).includes(id)));
      return { on: eps.map(has), ends: eps.map(ep => ep && !ep.error && ep.end != null ? ep.end : null), box: !!document.querySelector('.fitbox') }; }, c.id);
    const p1 = await picks(), had = daysOf(p0), has = daysOf(p1), from = had.length ? had[0] : -1, said = `tapping "${text}" in the box of ${c.id}`;
    if (C.errs.length) return `${said}: page errors ${[...new Set(C.errs)].slice(0, 2).join(' | ')}`;
    if (a.box) return `${said} left a box open`;
    if (has.length !== 1) return `${said} left the sight ticked on ${has.length ? 'days ' + has.map(k => k + 1).join(' and ') : 'no day' + (from >= 0 ? ' (it was on day ' + (from + 1) + ')' : '')}`;
    const t = has[0];
    if (/^(swap|swapHeld|time|shorter)$/.test(w.kind)) {
      if (t !== d.i) return `${said} left the sight on day ${t + 1}, not on this day`;
      if (!a.on[t]) return `${said} ticked the sight, and the day's plan does not have it`;
      const end = clock((/ · (?:finish|back on board|at the [a-z ]+) (\d+:\d+ [ap]m)$/.exec(text) || [])[1]), by = clock((/^Finish at (\d+:\d+ [ap]m)/.exec(text) || [])[1]);
      if (end != null && (a.ends[t] == null || Math.abs(Math.round(a.ends[t]) % 1440 - end) > 2)) return `${said}: the day then ends at ${asClock(a.ends[t])}`;
      if (by != null && (a.ends[t] == null || Math.round(a.ends[t]) % 1440 > by + 2)) return `${said}: the day then ends at ${asClock(a.ends[t])}`;
    } else {
      if (t === d.i) return `${said} ticked the sight on this day`;
      if (t === from) return `${said} did nothing: the sight is still on day ${t + 1} (${dayLabel(days[t].date)}), where it was`;
      if (!text.includes(dayLabel(days[t].date))) return `${said} put the sight on day ${t + 1} (${dayLabel(days[t].date)})`;
      if (!a.on[t]) return `${said} ticked the sight on day ${t + 1}, and that day's plan does not have it`;
    }
    return null;
  } finally { await C.ctx.close(); }
}
// Part 2. The sample trip's cards. Returns { fails, folds, taps }.
async function cards(browser, url, first, opt) { // opt: { ways: the most one-tap ways tapped, kinds: only these kinds, days: only these days of the trip (and no taps on cards that fit) }
  opt = opt || {}; const wayMax = opt.ways == null ? WAYS : opt.ways;
  const fails = [], stat = { folds: 0, taps: 0, fit: 0, needs: 0, looks: 0, moved: 0, added: 0, kept: 0, shut: 0, shorter: 0, timed: 0, plans: 0, ways: 0, wayKinds: {} }, A = await open(browser, url, 'example'); let B = null; // (B: the page the "Needs" boxes are opened on)
  if (!A || !A.days || !A.days.length) { if (A) await A.ctx.close(); return Object.assign({ fails: ['the sample trip did not open'] }, stat); }
  // The rule itself first, as a table: what a plan with the sight added makes shorter, a visit measured with the lunch
  // eaten inside it. (A planted copy fails here whatever boxes the trip happens to show: Dec 15, the trip's plan changed
  // with the timetables that ship with the app, and the proof had lost the one box that showed it.)
  { const S = (id, minutes, lunchCut) => ({ type: 'stop', place: { id, name: 'Sight ' + id, minutes, lunchCut: lunchCut || 0 } }), M = len => ({ type: 'meal', meal: { label: 'Lunch', len } }), P = (...items) => ({ items });
    const rows = [['lunch moved inside a visit that is as long as before', P(S('a', 120), M(60)), P(S('a', 85, 35), M(35)), 'lunch 60>35'],
      ['a visit 20 min shorter', P(S('a', 120), M(60)), P(S('a', 100), M(60)), 'Sight a 120>100'],
      ['a visit that had lunch inside it and no longer does, 15 min shorter in all', P(S('a', 100, 35), M(35)), P(S('a', 120), M(35)), 'Sight a 135>120'],
      ['nothing shorter', P(S('a', 120), S('b', 30), M(60)), P(S('a', 120), S('b', 45), M(60)), '']];
    for (const [what, base, p, want] of rows) { const got = await A.p.evaluate(([p, base]) => typeof window.__kairouteShortened === 'function' ? window.__kairouteShortened(p, base).map(x => x.name + ' ' + x.from + '>' + x.to).join(', ') : 'no rule to read', [p, base]); stat.rule = (stat.rule || 0) + 1;
      if (got !== want) fails.push(`the rule (${what}): the page names "${got}" as made shorter, not "${want}"`); } }
  for (const d of A.days) { if (d.type === 'sea' || (opt.days && !opt.days.includes(d.i)) || (first && fails.length)) continue; const where = `sample day ${d.i + 1} (${d.type} ${d.dest})`;
    await A.p.evaluate(i => window.__kairouteGo('sites', i), d.i); await A.p.waitForTimeout(1500); await A.settle(); await A.p.waitForTimeout(300);
    const folded = await A.p.evaluate(i => { const ep = window.__kairouteEngine2()[i]; return ep && !ep.error ? (ep.folded || []).map(String) : []; }, d.i);
    const list = await A.p.evaluate(() => [...document.querySelectorAll('#view [data-card]')].map(c => { const i = c.querySelector('input[data-site]'), b = c.querySelector('.nrow .fitbadge'); return { id: c.dataset.card, on: !!(i && i.checked), text: c.innerText.replace(/\s+/g, ' ').slice(0, 300), badge: b ? b.textContent.trim() : '', fit: !!(b && b.classList.contains('fit')) }; }));
    for (const id of folded) { stat.folds++; const c = list.find(x => x.id === id);
      if (!c) fails.push(`${where}: ${id} is seen inside another visit on the plan and has no card in Choose sights`);
      else if (!c.on) fails.push(`${where}: ${id} is seen inside another visit on the plan and its card is not ticked ("${c.badge}")`);
      else if (!/On your plan/.test(c.text) || /not on today.s plan/i.test(c.text)) fails.push(`${where}: ${id} is seen inside another visit on the plan and its card does not say "On your plan": ${c.text.slice(0, 120)}`); }
    const fit = list.filter(c => !c.on && c.fit); stat.fit += fit.length;
    for (const c of fit.slice(0, opt.days ? 0 : TAPS)) { if (first && fails.length) break; const B = await open(browser, url, 'example'), p = B.p;
      await p.evaluate(i => window.__kairouteGo('plan', i), d.i); await p.waitForTimeout(900);
      const e0 = await p.evaluate(i => { const ep = window.__kairouteEngine2()[i]; return { end: ep.end, n: ep.items.filter(x => x.t === 'stop').length }; }, d.i);
      await p.evaluate(i => window.__kairouteGo('sites', i), d.i); await p.waitForTimeout(1500); await B.settle();
      const badge = await p.evaluate(id => { const k = document.querySelector(`#view [data-card="${CSS.escape(id)}"]`), b = k && k.querySelector('.nrow .fitbadge'); return b ? b.textContent.trim() : null; }, c.id);
      const ok = await p.evaluate(id => { const i = document.querySelector(`#view input[data-site="${CSS.escape(id)}"]`); if (!i) return false; i.click(); return true; }, c.id); await p.waitForTimeout(1500); await B.settle();
      const box = await p.evaluate(() => { const b = document.querySelector('.fitbox'); return b ? b.innerText.replace(/\n+/g, ' | ').slice(0, 200) : null; });
      const e1 = await p.evaluate(i => { const ep = window.__kairouteEngine2()[i]; return { end: ep.end, n: ep.items.filter(x => x.t === 'stop').length }; }, d.i);
      stat.taps++; const same = /same finish/.test(badge || ''), said = same ? 0 : toMin(badge || ''), real = Math.round(e1.end - e0.end);
      if (box || !ok) fails.push(`${where}: ${c.id} says "${badge}" and the tap is turned down: ${box || 'no tick box'}`);
      else if (said == null) fails.push(`${where}: ${c.id} fits with no time on its card ("${badge}")`);
      else if (same ? real > 5 : Math.abs(real - said) > 5) fails.push(`${where}: ${c.id} says "${badge}" and the tap ends the day ${real} min later (stops ${e0.n} to ${e1.n})`);
      await B.ctx.close(); }
    // A card that says it doesn't fit ("Needs ..."): the tap is only a look (R-28). While its box is open no day's picks
    // change and nothing is ticked behind it, the box offers "Keep my day as is", and that tap leaves the trip as it was.
    // A sight another day holds goes first: it is taken off that day while it is weighed here (Dec 13, the release gate's
    // finger test: the app's picks for today then held it, and it was ticked behind the open box).
    if (first && fails.length) continue;
    const all = await A.p.evaluate(() => window.__kairoutePicksAll()), elsewhere = new Set(all.flatMap((x, k) => k === d.i || x === '-' ? [] : x.split('|')));
    const needs = await A.p.evaluate(() => [...document.querySelectorAll('#view [data-card]')].filter(c => c.getBoundingClientRect().height > 0 && !c.closest('details:not([open]), .picksfold:not(.open), .sorthold') && c.querySelector('button.fitbadge[data-act="fitask"]'))
      .map(c => ({ id: c.dataset.card, badge: c.querySelector('button.fitbadge[data-act="fitask"]').textContent.trim(), kept: !!c.querySelector('button.keptbadge'), shut: !!c.querySelector('button.shutbadge') })));
    // Every card that says the planner keeps the sight with its area on another day ("Stays on Wed") is opened too, first,
    // and two of those that say the sight can't be visited today ("Closed Sun").
    const keptL = needs.filter(c => c.kept).slice(0, 3), shutL = needs.filter(c => c.shut).slice(0, 2), rest = needs.filter(c => !c.kept && !c.shut);
    const look = keptL.concat(shutL, [rest.find(c => elsewhere.has(c.id)), rest.find(c => !elsewhere.has(c.id))].filter(Boolean).slice(0, TAPS)); stat.needs += needs.length;
    if (!look.length) continue;
    // One more page for every day's looks (a look leaves the trip as it was, or this check fails): opened again only
    // after a tap that added the sight outright, which makes that day the traveler's own.
    if (!B) B = await open(browser, url, 'example'); const p = B.p; await p.evaluate(i => window.__kairouteGo('sites', i), d.i); await p.waitForTimeout(1500); await B.settle(); await p.waitForTimeout(300); let fresh = false;
    const state = () => p.evaluate(() => ({ picks: window.__kairoutePicksAll(), ticks: [...document.querySelectorAll('#view input[data-site]')].filter(i => i.checked).map(i => i.dataset.site).sort().join('|'), box: !!document.querySelector('.fitbox'), keep: !!document.querySelector('.fitbox [data-act="fitcancel"]') }));
    const diff = (a, b) => a.picks.map((x, k) => x === b.picks[k] ? null : `day ${k + 1}: ${x} -> ${b.picks[k]}`).filter(Boolean).slice(0, 2).join('; ');
    const readBox = () => p.evaluate(() => { const b = document.querySelector('.fitbox'), q = x => { const e = b && b.querySelector(x); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }; return { title: q('#fitTitle'), meter: q('.meter'), kept: q('.keptsay') }; });
    const both = b => /doesn't fit/.test(b.title) && /It fits now/.test(b.meter), seen = [];
    for (const c of look) { if (first && fails.length) break; const s0 = await state();
      const ok = await p.evaluate(id => { const b = document.querySelector(`#view [data-card="${CSS.escape(id)}"] button.fitbadge[data-act="fitask"]`); if (!b) return false; b.click(); return true; }, c.id); if (!ok) continue; // (the list was sorted again and the card has no badge now)
      let s1 = null; for (let w = 0; w < 60; w++) { await p.waitForTimeout(100); s1 = await state(); if (s1.box || s1.ticks !== s0.ticks) break; }
      // (the full plan found it fits and added it: the day is the traveler's own now, so the next look needs a fresh page)
      if (!s1.box) { if (s1.ticks === s0.ticks) fails.push(`${where}: tapping "${c.badge}" on ${c.id} did nothing within 6 s (no box, and not added)`); else stat.added++; fresh = true; break; }
      const bx0 = await readBox(); // the box in its first moment, before its ways are worked out
      // (no waiting for the list's own checks here: they rest while a box is open; the box's ways are worked out in about a second)
      await p.waitForFunction(() => { const b = document.querySelector('.fitbox'); return !b || !/Working out the ways/.test(b.innerText); }, null, { timeout: 15000, polling: 200 }).catch(() => {}); await p.waitForTimeout(400); const s2 = await state(); stat.looks++; if (elsewhere.has(c.id)) stat.moved++;
      if (diff(s0, s2)) fails.push(`${where}: tapping "${c.badge}" on ${c.id} changed a day's picks while its box was open (${diff(s0, s2)})`);
      else if (s2.ticks !== s0.ticks) fails.push(`${where}: tapping "${c.badge}" on ${c.id} changed the ticks behind its open box (${s0.ticks} -> ${s2.ticks})`);
      else if (!s2.keep) fails.push(`${where}: the box for ${c.id} ("${c.badge}") has no "Keep my day as is"`);
      // What the box says is what the card said, and never two things at once (Dec 14, the sample trip: a church the
      // planner keeps with its walk on the day before read "Needs 25 min", and its box "doesn't fit today yet" above "It
      // fits now, with 2 h 14 min to spare"). A kept sight's card and box say the planner's own sentence.
      { const bx = await readBox();
        if (c.kept) stat.kept++; if (c.shut) stat.shut++; if (/fits only if something gets shorter/.test(bx.title)) stat.shorter++;
        if (both(bx) || both(bx0)) { const b = both(bx) ? bx : bx0; fails.push(`${where}: the box for ${c.id} ("${c.badge}") is titled "${b.title}" and says "${(b.meter.match(/It fits now[^.]*\./) || [''])[0]}" ${both(bx) ? 'before anything is changed' : 'in its first moment'}`); }
        else if (c.kept && !/ is inside .+/.test(bx.kept)) fails.push(`${where}: the card of ${c.id} says "${c.badge}" but its box does not say where the planner keeps it ("${bx.title}")`);
        else if (c.kept && !/^(Stays|Goes) on \S+$/.test(c.badge)) fails.push(`${where}: the card of ${c.id}, kept with its area on another day, says "${c.badge}"`);
        else if (!c.kept && bx.kept) fails.push(`${where}: the card of ${c.id} says "${c.badge}" (a matter of time) but its box says the planner keeps it elsewhere ("${bx.kept.slice(0, 110)}")`);
        // (a sight that can't be visited today: its card and box give the same one reason, E214: "Closed Sun" and "is closed
        // on Sun"; "Hours don't fit" and "can't be visited in this day's time"; "Needs daylight" and "is seen in daylight")
        else if (c.shut && (!shutBy(c.badge, 0) || shutBy(c.badge, 0) !== shutBy(bx.title, 1))) fails.push(`${where}: the card of ${c.id} says "${c.badge}" but its box is titled "${bx.title}"`);
        else if (!c.shut && shutBy(bx.title, 1)) fails.push(`${where}: the card of ${c.id} says "${c.badge}" (a matter of time) but its box says "${bx.title}"`);
        // A box that weighs the day's time works out its ways with a handful of full plans of the trip, the page not
        // frozen for seconds meanwhile: every question is asked the quick way first, and only what the box goes on to
        // offer is planned in full (Dec 15: sixteen full plans to fill one box, 8.8 s on a phone-speed test). The page
        // counts its own plans, so the count is the same on any machine.
        if (!bx.kept && !shutBy(bx.title, 1)) { const tk = await p.evaluate(() => window.__kairouteFitTook ? window.__kairouteFitTook() : null);
          if (!tk) fails.push(`${where}: the box for ${c.id} ("${c.badge}") kept no count of the plans its ways took`);
          else { stat.timed++; stat.plans = Math.max(stat.plans, tk.full); if (tk.full > FULL_MAX) fails.push(`${where}: the box for ${c.id} ("${c.badge}") planned the whole trip ${tk.full} times to work out its ways (at most ${FULL_MAX}; ${tk.quick} quick plans beside them)`); } } }
      seen.push({ c, held: elsewhere.has(c.id), ways: await p.evaluate(() => [...document.querySelectorAll('.fitbox .fitfixes .fixbtn')].map(b => b.innerText.replace(/\s+/g, ' ').trim())) });
      await p.evaluate(() => { const b = document.querySelector('.fitbox [data-act="fitcancel"]') || document.querySelector('.fitbox'); if (b) b.click(); }); await p.waitForTimeout(700); await B.settle(); const s3 = await state();
      if (s3.box) { fails.push(`${where}: the box for ${c.id} ("${c.badge}") did not close`); fresh = true; break; }
      if (diff(s0, s3) || s3.ticks !== s0.ticks) { fails.push(`${where}: after "Keep my day as is" on ${c.id} the trip is not as it was (${diff(s0, s3) || s0.ticks + ' -> ' + s3.ticks})`); fresh = true; } }
    if (B.errs.length) { fails.push(`${where}: page errors ${[...new Set(B.errs)].slice(0, 2).join(' | ')}`); fresh = true; }
    if (fresh) { await B.ctx.close(); B = null; }
    // A one-tap way a box offers does what its words say (Dec 15, the sample trip: "Add it to Sun Jul 18 instead" took
    // Montserrat off its day and added it nowhere; "Swap Casa Milà (La Pedrera) for Gothic Quarter & Cathedral · finish
    // 3:50 pm" made a day that ended at 5:31 pm). One way of a box just looked at is tapped, each on a fresh page: the
    // first whose kind has been tapped fewer than twice so far, so every kind the trip's boxes offer gets its taps.
    for (const b of seen) { if ((first && fails.length) || stat.ways >= wayMax) break;
      const w = b.ways.map(t => ({ t, kind: kindOf(t, b.held) })).find(x => x.kind && (!opt.kinds || opt.kinds.includes(x.kind)) && (stat.wayKinds[x.kind] || 0) < PER); if (!w) continue;
      const f = await tapWay(browser, url, d, b.c, w, A.days); if (f === 'skip') continue;
      stat.ways++; stat.wayKinds[w.kind] = (stat.wayKinds[w.kind] || 0) + 1; if (f) fails.push(`${where}: ${f}`); } }
  if (B) await B.ctx.close();
  if (A.errs.length) fails.push(`sample trip: page errors ${[...new Set(A.errs)].slice(0, 2).join(' | ')}`);
  await A.ctx.close();
  return Object.assign({ fails }, stat);
}
(async () => {
  if (!fs.existsSync(FILE)) { log('NOT TESTED: no built app at ' + FILE + ' (run ./build-beta2.sh)'); process.exit(1); }
  const browser = await chromium.launch(), srv = await serve(FILE); let bad = 0;
  const names = tripNames().filter(n => !TRIPS.length || TRIPS.includes(n));
  const one = await everyDay(browser, srv.url, names, false); bad += one.fails.length;
  log(`1 EVERY DAY ${one.seeded} days on the app's own picks (of ${one.days} planned days, ${one.trips} trips): ${one.fails.length ? 'FAIL ' + one.fails.length : 'ok   the ticks are the plan, the same sights as the traveler\'s list are the same day in full and the quick way, no other day changes'}`);
  one.fails.slice(0, 12).forEach(f => log('       ' + f.slice(0, 600)));
  if (!one.seeded) { bad++; log('NOT TESTED: no day on the app\'s own picks was read'); }
  const two = await cards(browser, srv.url, false); bad += two.fails.length;
  log(`2 CARDS     sample trip: ${two.folds} sights seen inside another visit, ${two.taps} taps on cards that say they fit (of ${two.fit}), ${two.looks} "Needs ..." boxes opened (of ${two.needs} such cards; ${two.moved} for a sight another day holds; ${two.kept} for a sight the planner keeps with its area on another day, ${two.shut} for one that can't be visited that day, ${two.shorter} that fit only if something gets shorter; ${two.added} added outright; at most ${two.plans} full plans of the trip to work out a box's ways, ${two.timed} boxes counted; ${two.ways} one-tap ways tapped: ${Object.keys(two.wayKinds).map(k => two.wayKinds[k] + ' ' + KIND_SAY[k]).join(', ') || 'none'}): ${two.fails.length ? 'FAIL ' + two.fails.length : 'ok   each is ticked and says "On your plan"; each tap ends the day as its card said; each look changed no pick and no tick, and "Keep my day as is" left the trip as it was; no box says "doesn\'t fit" and "It fits now" at once, in its first moment or after; a kept sight\'s card and box say where the planner keeps it, and a closed one\'s both say closed; no box planned the whole trip more than ' + FULL_MAX + ' times to work out its ways; each one-tap way tapped put the sight on the day its button named, on that day\'s plan, ending when the button said'}`);
  two.fails.slice(0, 12).forEach(f => log('       ' + f.slice(0, 600)));
  if (!two.folds || !two.taps) { bad++; log('NOT TESTED: the sample trip showed no sight seen inside another visit, or no card to tap (update this check)'); }
  if (!two.looks || !two.moved) { bad++; log('NOT TESTED: the sample trip showed no "Needs ..." card to open, or none for a sight another day holds (update this check)'); }
  if (!two.rule) { bad++; log('NOT TESTED: the table of what a plan makes shorter was not read (update this check)'); }
  if (!two.kept || !two.shut || !two.shorter) { bad++; log('NOT TESTED: the sample trip showed no card for a sight the planner keeps with its area on another day, none for one closed that day, or no box that fits only if something gets shorter (update this check)'); }
  if (!two.timed) { bad++; log('NOT TESTED: no box that weighs the day\'s time had the plans of its ways counted (update this check)'); }
  if (!two.wayKinds.swapHeld || !(two.wayKinds.dayHeld || two.wayKinds.day)) { bad++; log('NOT TESTED: no swap for a sight another day holds was tapped, or no way to another day (update this check)'); }
  srv.close();
  // 3: each planted copy of the built page must fail its part.
  if (!args.includes('--no-plants')) { const html = fs.readFileSync(FILE, 'utf8');
    for (const [name, from, to, part, trips] of PLANTS) { const reps = Array.isArray(from) ? from.map((x, k) => [x, to[k]]) : [[from, to]]; // (a rule kept in two places is taken out of both)
      if (reps.some(([x]) => html.split(x).length !== 2)) { log(`NOT TESTED 3 planted (${name}): the rule's text is not in the built page once (update this check)`); bad++; continue; }
      const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sights-plan-')), f = path.join(tmp, 'index.html'); fs.writeFileSync(f, reps.reduce((h, [x, y]) => h.replace(x, y), html));
      const s = await serve(f), m = part === 'days' ? (await everyDay(browser, s.url, trips, true)).fails : (await cards(browser, s.url, true, part === 'ways' ? Object.assign({ ways: 4 }, trips) : { ways: 0 })).fails; s.close(); fs.rmSync(tmp, { recursive: true, force: true });
      if (m.length) log(`3 PLANTED   caught: ${name}: ${m[0].slice(0, 170)}`);
      else { bad++; log(`3 PLANTED   MISSED: ${name}: the check found nothing`); } } }
  await browser.close();
  log(`sights-plan-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
