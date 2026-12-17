// R-14 (E113, Dec 17 2026): a place its guide says is open at any hour is never said to have unknown hours, and never
// kept to hours assumed for a place with a door. The example trip's two villages, its row of windmills, a castle on a
// causeway and a harbor with its lighthouse were planned 9:00 am-5:00 pm as "Hours not confirmed ... check before you
// go" while their own guide says "Any time": the hours reader took "Any time" as a condition it can't check, and the
// word "lighthouse" was read as a house (a door).
//   1 THE READER  the engine's one hours reader, on every sight of every built-in guide with written hours and on a
//                 table: hours written as any time are open all day, from the guide; the map's own round-the-clock
//                 ("24/7", "00:00-24:00") on a place with a door stays a placeholder, never open all day; a closing,
//                 a gate or a time after the words, or a closed-days note, is never read away.
//   2 THE WORDS   the built page's reading of a place with no door: a harbor and its lighthouse is open air; a museum,
//                 a theatre or a lighthouse on its own keeps its door.
//   3 THE SCREENS the built app on its example trip, every day's Day plan: no stop its guide says is open at any hour
//                 shows "Hours not confirmed" or is named in "Opening hours not confirmed for ...".
// Then planted copies of the engine and of the built page must each fail the reading.
// A reading that met nothing to read is NOT TESTED, never a pass.
// Usage: node tools/beta2/any-hour-check.cjs
'use strict';
const fs = require('fs'), os = require('os'), path = require('path'), vm = require('vm'), http = require('http');
const ROOT = path.join(__dirname, '..', '..'), SITE = path.join(ROOT, 'beta2-site'), FILE = path.join(SITE, 'index.html');
const log = s => console.log(s), NOW = Date.UTC(2026, 11, 17, 18);
// The check's own reading of the guide's words (written apart from the app's): the whole hours text is "any time", "open
// all the time" or "open at all hours", or that and a remark with no time, gate or closing in it.
const LEAD = /^\s*(any\s?time|open all the time|open at all hours)\s*(?=[;,.(]|$)/i;
const saysAnyHour = (h, cl) => !cl && LEAD.test(String(h || '')) && !/[0-9]|clos|shut|gate|lock|until|\btill\b|sunset|dusk|dark/i.test(String(h).replace(LEAD, ''));
const PLANTS = [ // [name, file in src (engine) or 'page', [[from, to], ...], parts expected to fail]
  ['a guide\'s "any time" read as a condition to check', 'engine/22-ohours.js', [['if (E.anyHour(h) && !E.isOsmHours(h) && !cl) return', 'if (false) return']]],
  ['the map\'s round-the-clock placeholder believed on a place with a door', 'engine/22-ohours.js', [['/^\\s*(any ?time|open all the time|open at all hours)', '/^\\s*(24\\/7|Mo-Su 00:00-24:00|any ?time|open all the time|open at all hours)'], ['if (E.anyHour(h) && !E.isOsmHours(h) && !cl) return', 'if (E.anyHour(h) && !cl) return']]],
  ['a closing after "any time" read away', 'engine/22-ohours.js', [['return !!m && !/\\d|clos|shut|gate|lock|until|\\btill\\b|sunset|dusk|dark/i.test(m[2] || "");', 'return !!m;']]],
  ['a closed-days note after "any time" read away', 'engine/22-ohours.js', [['if (E.anyHour(h) && !E.isOsmHours(h) && !cl) return', 'if (E.anyHour(h) && !E.isOsmHours(h)) return']]],
  ['a guide\'s "any time" read as a condition to check, on the built page', 'page', [['if (E.anyHour(h) && !E.isOsmHours(h) && !cl) return', 'if (false) return']]],
  ['a lighthouse read as a house', 'page', [['!DOOR_RE.test(t.replace(/lighthouses?/gi, " "))', '!DOOR_RE.test(t)']]],
];
function engine(src) { const k = require.resolve('./engine.cjs'); delete require.cache[k]; const was = process.env.ENGINE_SRC; if (src) process.env.ENGINE_SRC = src; else delete process.env.ENGINE_SRC;
  try { const K = require('./engine.cjs'); return K.E || K; } finally { if (was === undefined) delete process.env.ENGINE_SRC; else process.env.ENGINE_SRC = was; } }
function guides() { const code = ['cities1.js', 'cities2.js', 'cities3.js', 'cities4.js'].map(f => fs.readFileSync(path.join(ROOT, 'src', f), 'utf8')).join('\n');
  const ctx = {}; vm.createContext(ctx); vm.runInContext(code + '\n;this.__C=[' + [...code.matchAll(/^const (CITY_[A-Z_]+) = \{/gm)].map(m => m[1]).join(',') + '];', ctx);
  const out = []; for (const c of ctx.__C) for (const s of [].concat(c.sites || [], c.farther || [])) if (s && s.hours) out.push(Object.assign({ city: c.city }, s)); return out; }
// 1 THE READER
const DATES = ['2027-07-05', '2027-07-08', '2027-07-11', '2027-01-12']; // a Monday, a Thursday, a Sunday, a winter day
const TABLE = [ // [place, date, what must hold, why]
  [{ hours: 'Any time' }, '2027-07-08', r => r.known && !r.closed && r.allDay && r.spans && r.spans[0][0] === 0 && r.spans[0][1] === 1440, '"Any time" is open all day'],
  [{ hours: 'Open all the time; paths are best by daylight' }, '2027-07-08', r => r.known && r.allDay, '"Open all the time" with a remark is open all day'],
  [{ hours: 'Anytime' }, '2027-07-08', r => r.known && r.allDay, '"Anytime" is open all day'],
  [{ hours: '24/7' }, '2027-07-08', r => !r.known, 'the map\'s "24/7" on a place with a door stays a placeholder'],
  [{ hours: 'Mo-Su 00:00-24:00' }, '2027-07-08', r => !r.known, 'the map\'s "Mo-Su 00:00-24:00" on a place with a door stays a placeholder'],
  [{ hours: 'Any time, gates close at 20:00' }, '2027-07-08', r => !(r.known && r.allDay), 'a closing after "any time" is never read away'],
  [{ hours: 'Any time; shops about 9:30–19:30' }, '2027-07-08', r => !(r.known && r.allDay), 'a time after "any time" is never read away'],
  [{ hours: 'Any time', closed: 'Mondays' }, '2027-07-05', r => !(r.known && !r.closed), 'a closed-days note after "any time" is never read away (a Monday)'],
  [{ hours: 'Any times vary' }, '2027-07-08', r => !(r.known && r.allDay), '"Any times vary" is not "any time"'],
  [{ hours: '9:00–17:00' }, '2027-07-08', r => r.known && r.spans && r.spans.length === 1 && r.spans[0][0] === 540 && r.spans[0][1] === 1020, 'written hours are read as before'],
];
function readReader(E) {
  const fails = [], seen = { guide: 0, any: 0, rows: 0 };
  for (const s of guides()) { seen.guide++; const any = saysAnyHour(s.hours, s.closed);
    for (const iso of DATES) { let r; try { r = E.readPlaceHours(s, iso, { openAir: false, lat: +s.lat, lng: +s.lng, checked: false }); } catch (e) { fails.push(`1 ${s.city}: ${s.name}: the reader threw (${String(e && e.message).slice(0, 80)})`); break; }
      if (any && !(r.known && r.allDay && !r.closed)) { fails.push(`1 ${s.city}: ${s.name}: its guide says "${s.hours}", read on ${iso} as ${r.known ? 'hours' : 'unknown (' + (r.why || '') + ')'}`); break; }
      if (!any && r.known && r.allDay && !r.closed && r.src === 'guide') { fails.push(`1 ${s.city}: ${s.name}: "${s.hours}" read as open all day on ${iso}`); break; } }
    if (any) seen.any++; }
  for (const [p, iso, ok, why] of TABLE) { seen.rows++; const s = Object.assign({ name: 'Test place', category: 'Sight', lat: 37.97, lng: 23.72 }, p); let r;
    try { r = E.readPlaceHours(s, iso, { openAir: false, lat: s.lat, lng: s.lng, checked: false }); } catch (e) { r = { known: false, threw: true }; }
    if (!ok(r)) fails.push(`1 table: ${why}: hours ${JSON.stringify(p.hours)}${p.closed ? ' closed ' + JSON.stringify(p.closed) : ''} read as ${JSON.stringify(r).slice(0, 120)}`); }
  return { fails, seen };
}
// 2 and 3 on the built page
const WORDS = [ // [place, open air?]
  [{ name: 'Venetian harbor and lighthouse', category: 'Harbor' }, true], [{ name: 'Lighthouse park', category: 'Park' }, true],
  [{ name: 'Harbour House Museum', category: 'Museum' }, false], [{ name: 'Old lighthouse', category: 'Lighthouse' }, false],
  [{ name: 'Opera House', category: 'Theatre' }, false], [{ name: 'Cathedral Square', category: 'Square' }, false], [{ name: 'Old town lanes', category: 'Old town' }, true],
];
function serve(file) { return new Promise(res => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]);
  const f = u === '/' || u === '/index.html' ? file : path.join(SITE, u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
  s.listen(0, () => res({ url: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const SEED = ([now]) => { try { const ls = localStorage; if (!ls.getItem('b2:__copied')) { ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1'); ls.setItem('b2:kairoute.lobbySeen', '1');
  ['intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } } catch (e) {}
  const R = Date, off = now - R.now(); function D(...a) { return new.target ? (a.length ? new R(...a) : new R(R.now() + off)) : new R(R.now() + off).toString(); }
  D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC; window.Date = D; };
async function readPage(browser, url, onlyDays) {
  const fails = [], seen = { words: 0, days: 0, stops: 0, anyStops: 0, anyDays: [] }, errs = [];
  const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, isMobile: true, hasTouch: true, timezoneId: 'America/Chicago' });
  try { await ctx.addInitScript(SEED, [NOW]); await ctx.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
    const p = await ctx.newPage(); p.on('pageerror', e => errs.push(String(e && e.message))); await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(2500);
    const b = p.locator('[data-act="loadsample"]').first(); if (await b.isVisible().catch(() => false)) await b.click(); await p.waitForTimeout(6000);
    // 2 THE WORDS
    const oa = await p.evaluate(W => W.map(([s]) => { try { return window.__kairouteLive.isOpenAir(s); } catch (e) { return 'threw'; } }), WORDS);
    WORDS.forEach(([s, want], k) => { seen.words++; if (oa[k] !== want) fails.push(`2 "${s.name}" (${s.category}) read as ${oa[k] === true ? 'open air' : oa[k] === false ? 'a place with a door' : oa[k]}`); });
    // 3 THE SCREENS: the stops each day plans, from the trip's own guides
    const anyNames = new Set((await p.evaluate(() => { try { return window.__kairouteLive.allSites().map(s => [s.name, s.hours, s.closed]); } catch (e) { return []; } })).filter(([, h, c]) => saysAnyHour(h, c)).map(([n]) => n));
    if (!anyNames.size) fails.push('3 the page has no guide with a place open at any hour (NOT TESTED)');
    const plans = await p.evaluate(() => window.__kairouteEngine2());
    const days = onlyDays || plans.map((_, i) => i);
    for (const i of days) { const pl = plans[i]; if (!pl || !pl.items) continue;
      const stops = pl.items.filter(x => x.t === 'stop'), anyHere = stops.filter(x => anyNames.has(x.name)); seen.days++; seen.stops += stops.length;
      anyHere.forEach(x => { if (x.hours && x.hours.unknown) fails.push(`3 day ${i + 1}: ${x.name} is planned with hours unknown (assumed ${JSON.stringify(x.hours.planned)}), its guide says any time`); });
      if (!anyHere.length) continue; seen.anyStops += anyHere.length; seen.anyDays.push(i);
      await p.evaluate(k => window.__kairouteGo('plan', k), i); await p.waitForTimeout(1500);
      const rows = await p.evaluate(() => [...document.querySelectorAll('#view .tl')].map(r => r.innerText.replace(/\s+/g, ' ')));
      const all = await p.evaluate(() => (document.querySelector('#view') || document.body).innerText.replace(/\s+/g, ' '));
      for (const x of anyHere) { const row = rows.find(t => t.includes(x.name)); if (!row) { fails.push(`3 day ${i + 1}: ${x.name} is planned but its row is not on the Day plan`); continue; }
        if (/Hours not confirmed/.test(row)) fails.push(`3 day ${i + 1}: ${x.name} says "Hours not confirmed" (${(/Hours not confirmed[^·]*/.exec(row) || [''])[0].slice(0, 80)}), its guide says any time`);
        const card = /Opening hours not confirmed for ([^.]*)\./.exec(all); if (card && card[1].split(', ').includes(x.name)) fails.push(`3 day ${i + 1}: "Opening hours not confirmed for ${card[1].slice(0, 80)}" names ${x.name}, its guide says any time`); } }
  } catch (e) { fails.push('the check could not read the page: ' + String(e && e.message).slice(0, 200)); }
  finally { await ctx.close().catch(() => {}); }
  if (errs.length) fails.push('the page threw: ' + errs[0].slice(0, 160));
  return { fails, seen };
}
(async () => {
  let bad = 0;
  const r1 = readReader(engine(null));
  log(`1 THE READER   ${r1.seen.guide} sights with written hours (${r1.seen.any} written as any time) on ${DATES.length} dates, ${r1.seen.rows} table rows`);
  if (r1.fails.length) { bad += r1.fails.length; r1.fails.slice(0, 12).forEach(f => log('FAIL ' + f)); }
  else if (!r1.seen.any || !r1.seen.rows) { bad++; log('NOT TESTED 1: no sight written as any time'); }
  else log('ok   hours a guide writes as any time are open all day; the map\'s round-the-clock on a place with a door, a closing, a time or a closed day after the words are never read away');
  if (!fs.existsSync(FILE)) { log('NOT TESTED 2-3: no built app (run sh build-beta2.sh)'); process.exit(1); }
  const { chromium } = require('playwright'); const browser = await chromium.launch(), html = fs.readFileSync(FILE, 'utf8');
  const srv = await serve(FILE), r = await readPage(browser, srv.url); srv.close();
  log(`2-3 THE PAGE   ${r.seen.words} words read; example trip: ${r.seen.days} days, ${r.seen.stops} stops, ${r.seen.anyStops} of them open at any hour by their guide (days ${r.seen.anyDays.map(i => i + 1).join(', ')})`);
  if (r.fails.length) { bad += r.fails.length; r.fails.slice(0, 12).forEach(f => log('FAIL ' + f)); }
  else if (!r.seen.words || !r.seen.anyStops) { bad++; log('NOT TESTED 3: no stop open at any hour was planned on the example trip'); }
  else log('ok   no stop its guide says is open at any hour is said to have unknown hours on the Day plan or its card, and a lighthouse is not a door');
  for (const [name, where, swaps] of PLANTS) {
    let m;
    if (where === 'page') {
      if (swaps.some(([a]) => html.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in the built page once (update this check)`); continue; }
      const f = path.join(os.tmpdir(), `any-hour-${process.pid}.html`); fs.writeFileSync(f, swaps.reduce((h, [a, b]) => h.replace(a, () => b), html));
      const s2 = await serve(f); m = (await readPage(browser, s2.url, r.seen.anyDays)).fails; s2.close(); fs.rmSync(f, { force: true });
    } else {
      const src = fs.readFileSync(path.join(ROOT, 'src', where), 'utf8');
      if (swaps.some(([a]) => src.split(a).length !== 2)) { bad++; log(`NOT TESTED planted (${name}): the rule's text is not in ${where} once (update this check)`); continue; }
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'any-hour-')); fs.cpSync(path.join(ROOT, 'src'), dir, { recursive: true });
      fs.writeFileSync(path.join(dir, where), swaps.reduce((h, [a, b]) => h.replace(a, () => b), src));
      m = readReader(engine(dir)).fails; fs.rmSync(dir, { recursive: true, force: true });
    }
    if (m.length) log(`planted caught: ${name}: ${m.length} failure(s) (${m[0].slice(0, 140)}...)`);
    else { bad++; log(`planted MISSED: ${name}: the check found nothing`); }
  }
  await browser.close();
  log(`any-hour-check: ${bad ? bad + ' failed' : 'passed'}`);
  process.exit(bad ? 1 : 0);
})();
