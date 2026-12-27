// A trip saved oddly opens on every screen (R-09; Dec 27 2026, E170). The press-every-button run on the live build found
// a trip whose days had no way of travel stopping the Trip page, Edit this day, Edit itinerary and Download for offline
// with an error, and a day of a kind the app doesn't know read "Land day · undefined–NaN:NaN". Its odd group runs only
// at night and after a publish, never in the release check; every other check opens trips the app itself wrote.
// A trip comes in four ways, and each is opened here with trips as another version of the app, a damaged copy or
// another device may leave them (tools/client/odd-trips.cjs): the trip this device keeps open, a trip kept in the trips
// list and opened from it (one kept with no id too), a trip another device sends (the sync), and a group trip as its
// owner sends it. On each, at phone and tablet size, every day's Day plan, Choose sights, Guide and Trip page, the trips
// list, the journal, the settings and every day as printed:
//   0. the trip taken in is the one open (else every reading would be of another trip);
//   1. no error is thrown (the page's own errors, and the app's own day errors);
//   2. no broken value is shown ("undefined", "NaN", "null", "[object Object]", "Invalid Date"), and a date saved in words
//      the app can't read is shown beside the date field on the Trip page;
//   3. a day of a kind the app doesn't know, or an arriving or leaving day with a way of travel it doesn't know (or
//      none), has nothing planned on it on a guess (it may be a day with a ship, a train or a flight): its Day plan says
//      what the app doesn't know, names what was saved, and asks for it with Edit this day; the Trip page asks for it.
// It proves itself every run on copies of the built app with one planted bug at a time: a trip opened as saved, with no
// repair; a kept trip opened from the list as saved; a trip from another device taken as sent; a group trip taken as its
// owner sent it; the planner planning a day the app can't read; a day of a kind the app doesn't know taken as a day of
// sightseeing; a date the app can't read kept as saved; an arriving or leaving day with a way of travel the app doesn't
// know taken as a flight; a kept trip saved without its id left with none, so its Open button does nothing.
// Usage: node tools/ui/odd-saved-check.cjs [beta2-site/index.html]   SIZES=phone,tablet   NO_PROOF=1 skips the proofs.
// Exit 1 on any failure, or when no screen was read. No internet, no AI.
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs'); const os = require('os');
const { oddTrip, olderTrip } = require('../client/odd-trips.cjs');
const FILE = path.resolve(process.argv[2] || 'beta2-site/index.html');
const SIZES = { phone: { width: 412, height: 915, isMobile: true, hasTouch: true }, tablet: { width: 1280, height: 800, hasTouch: true } };
const PICK = (process.env.SIZES || 'phone,tablet').split(',').filter(s => SIZES[s]);
const BROKEN = /\bundefined\b|\bNaN\b|\bnull\b|\[object Object\]|Invalid Date/;
// A plain trip of one day, as the app writes it: the trip open while another is opened from the list or sent in.
const plainTrip = () => ({ id: 'plain', name: 'Plain trip', style: 'mix', active: 0, days: [{ id: 'p1', date: '2027-06-14', destination: 'Vienna', type: 'land', mode: 'flight', time: '',
  pointIdx: 0, portArrive: '08:00', allAboard: '17:00', tender: false, startTime: '09:00', hours: 8, alongWay: true, returnToStart: true, event: '', selected: null, cityKey: null }],
  lodging: {}, journal: {}, prefs: {}, legModes: {} });
// What each day of the odd trips was saved as, by id: the days the app must not plan on a guess, and what it must name.
const LOST = { o6: { kind: 'leave' }, k1: { mode: '' }, k3: { mode: 'boat' }, k7: { kind: 'ferry-day' } };
// A date saved in words the app can't read: shown beside the date field until a date is chosen (never "Invalid Date").
const DATE_LOST = { k8: 'June 20' };
const CASES = [
  { name: 'odd and empty input, the trip open', seed: () => ({ trip: oddTrip().trip }), expect: 'o1' },
  { name: 'saved by another version, the trip open', seed: () => ({ trip: olderTrip().trip }), expect: 'k1' },
  { name: 'saved by another version, kept in the trips list and opened from it', seed: () => ({ trip: plainTrip(), library: [{ id: 'plain', name: 'Plain trip', updated: 1, trip: plainTrip() }, { id: 'older-saved', name: 'Saved by another version', updated: 1, trip: olderTrip().trip }] }), open: 'older-saved', expect: 'k1' },
  { name: 'sent by another device (the sync), then opened from the trips list', seed: () => ({ trip: plainTrip() }), sync: () => ({ library: [{ id: 'press-odd', name: 'Sent by another device', updated: 2, trip: oddTrip().trip }] }), open: 'press-odd', expect: 'o1' },
  { name: 'a group trip as its owner sends it', seed: () => ({ trip: plainTrip() }), group: () => ({ name: 'Odd group', trip: { trip: olderTrip().trip, cities: {} } }), expect: 'k1' },
  { name: 'saved by another version without its id, kept in the trips list and opened from it', seed: () => ({ trip: plainTrip(), library: [{ name: 'Kept without an id', updated: 1, trip: (t => { delete t.id; return t; })(olderTrip().trip) }] }), openName: 'Kept without an id', expect: 'k1' }
];
const SEED = seed => { try { const ls = localStorage; if (ls.getItem('b2:__copied')) return; ls.setItem('b2:__copied', '1'); ls.setItem('b2:__merged2', '1');
  if (seed.trip) ls.setItem('b2:wayside.trip2', JSON.stringify(seed.trip)); if (seed.library) ls.setItem('b2:wayside.library', JSON.stringify(seed.library));
  ['lobbySeen', 'intro1', 'sunprincess1', 'spread1', 'bible1', 'coach1', 'coachDone', 'tourTip'].forEach(k => ls.setItem('b2:kairoute.' + k, '1')); } catch (e) {} };
function serve(dir, name) {
  return new Promise(r0 => { const s = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const f = path.join(dir, u === '/' ? name : u);
    if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html' : 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
    s.listen(0, () => r0({ base: 'http://localhost:' + s.address().port + '/', close: () => s.close() })); }); }
const res = []; let screens = 0;
const check = (name, ok, why) => { res.push({ name, ok }); if (!ok || process.env.VERBOSE) console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok ? '' : ': ' + why}`); return ok; };
// In the page: the text of the screen (the whole page: the bars at the top and bottom too) and the app's own day errors.
const READ = () => ({ text: document.body.innerText || '', view: window.__kairouteView ? window.__kairouteView() : '', dayErr: (window.__kairouteDayErrors || []).length,
  plan: (document.getElementById('view') || {}).innerText || '', stops: document.querySelectorAll('#view .tl').length });
const settle = async p => { for (let w = 0; w < 30 && await p.evaluate(() => window.__kairouteFitPending && window.__kairouteFitPending()).catch(() => false); w++) await p.waitForTimeout(100); await p.waitForTimeout(150); };
const brokenAt = t => { const m = BROKEN.exec(t); return m ? t.slice(Math.max(0, m.index - 70), m.index + 40).replace(/\s+/g, ' ') : ''; };

// One way in, at one size: every screen read, every fault found (as { tag, b }).
async function runCase(browser, url, size, C, opt = {}) {
  const ctx = await browser.newContext(Object.assign({ viewport: { width: SIZES[size].width, height: SIZES[size].height }, deviceScaleFactor: 1, locale: 'en-US', timezoneId: 'Europe/Vienna', serviceWorkers: 'block' },
    SIZES[size].isMobile ? { isMobile: true } : {}, SIZES[size].hasTouch ? { hasTouch: true } : {}));
  await ctx.addInitScript(SEED, C.seed());
  const p = await ctx.newPage(), errs = [], found = []; let read = 0; p.on('pageerror', e => errs.push(String(e && e.message || e).split('\n')[0].slice(0, 160)));
  await p.route(u => !/^http:\/\/localhost/.test(String(u)), r => r.fulfill({ status: 503, body: '' }));
  await p.clock.setFixedTime(new Date('2026-12-01T12:00:00Z')); // before every day of the trips
  const note = (tag, b) => found.push({ tag, b });
  const errsNow = tag => { while (errs.length) note(tag, 'error: ' + errs.shift()); };
  try {
    await p.goto(url); await p.waitForTimeout(2000);
    for (let k = 0; k < 5; k++) { const sk = p.locator('.coach button:has-text("Skip"), [data-act="coachskip"]').first(); if (await sk.isVisible().catch(() => false)) await sk.tap().catch(() => {}); else break; }
    errsNow('opening the app');
    if (C.sync) { const ok = await p.evaluate(d => window.__kairouteSyncIn ? window.__kairouteSyncIn(d) : 'no hook', C.sync()).catch(e => 'error: ' + e.message); if (ok === 'no hook' || /^error/.test(String(ok))) note('the sync', 'error: the trip from another device was not taken in (' + ok + ')'); errsNow('the sync'); }
    if (C.group) { const ok = await p.evaluate(j => window.__kairouteGroup && window.__kairouteGroup.install ? (window.__kairouteGroup.install(j, 'ODD1'), true) : 'no hook', C.group()).catch(e => 'error: ' + e.message); if (ok !== true) note('the group', 'error: the group trip was not taken in (' + ok + ')'); errsNow('the group'); }
    if (C.open || C.openName) { await p.evaluate(() => window.__kairouteGo('trips')).catch(e => note('the trips list', 'error: ' + e.message.split('\n')[0].slice(0, 160))); await settle(p);
      // A kept trip with no id is found by its name: the Open button of the one card naming it.
      if (C.openName) await p.evaluate(n => { for (const b of document.querySelectorAll('[data-act="opentrip"]')) for (let a = b.parentElement, k = 0; a && k < 5; a = a.parentElement, k++) {
        if (a.querySelectorAll('[data-act="opentrip"]').length > 1) break; if ((a.innerText || '').includes(n)) { b.setAttribute('data-oddopen', '1'); return; } } }, C.openName).catch(() => {});
      const b = p.locator(C.open ? `[data-act="opentrip"][data-id="${C.open}"]` : '[data-oddopen]').first();
      if (await b.count()) { await b.click().catch(e => note('the trips list', 'Open did nothing: ' + e.message.slice(0, 80))); await settle(p); } else note('the trips list', `no Open button for the kept trip "${C.open || C.openName}"`);
      errsNow('opening the kept trip'); }
    const days = await p.evaluate(() => window.__kairouteDays ? window.__kairouteDays() : null).catch(e => { note('the trip', 'its days could not be read: ' + e.message.split('\n')[0].slice(0, 120)); return null; });
    if (!days) { note('the trip', 'no day of the trip could be read'); return { found, read }; }
    // The trip taken in is the one open (else every reading below would be of another trip): its first day is there.
    if (C.expect && !days.some(d => d.id === C.expect)) note('the trip', `the trip taken in did not open: its day ${C.expect} is not among the days shown (${days.map(d => d.id).join(', ').slice(0, 80)})`);
    const visit = async (view, i, tag) => { const ok = await p.evaluate(([v, k]) => { window.__kairouteGo(v, k); return true; }, [view, i]).catch(e => { note(tag, 'error: ' + e.message.split('\n')[0].slice(0, 160)); return false; });
      await settle(p); errsNow(tag); if (!ok) return null; const r = await p.evaluate(READ).catch(e => { note(tag, 'the screen could not be read: ' + e.message.slice(0, 100)); return null; }); if (!r) return null;
      read++; screens++; const b = brokenAt(r.text); if (b) note(tag, `a broken value on screen: "…${b}…"`); return r; };
    for (const v of ['trips', 'settings', 'journal']) await visit(v, 0, `the ${v} screen`);
    for (const d of days) {
      const id = d.id, lost = id && LOST[id], name = `day ${d.i + 1} (${d.type}${id ? ', ' + id : ''})`;
      for (const v of ['plan', 'sites', 'guide', 'trip']) {
        const r = await visit(v, d.i, `${name}, ${({ plan: 'Day plan', sites: 'Choose sights', guide: 'Guide', trip: 'Trip page' })[v]}`);
        if (r && v === 'trip' && DATE_LOST[id] && !r.plan.includes(`saved as "${DATE_LOST[id]}"`)) note(`${name}, Trip page`, `a date saved as "${DATE_LOST[id]}", which the app can't read, is not shown beside the date field`);
        if (!r || !lost) continue;
        const what = lost.kind != null ? 'kind of day' : 'way of travel', saved = lost.kind != null ? lost.kind : lost.mode;
        if (v === 'plan') {
          if (!new RegExp(`doesn't know|no ${what}`).test(r.plan) || !r.plan.includes(what)) note(`${name}, Day plan`, `a day saved with a ${what} the app doesn't know ("${saved}") does not say so: "${r.plan.replace(/\s+/g, ' ').slice(0, 160)}"`);
          else if (saved && !r.plan.includes(saved)) note(`${name}, Day plan`, `the ${what} saved ("${saved}") is not named`);
          if (!/Edit this day/.test(r.plan)) note(`${name}, Day plan`, `a day saved with a ${what} the app doesn't know offers no Edit this day`);
          if (r.stops || /\bLeave by\b|LEAVE BY/i.test(r.plan)) note(`${name}, Day plan`, `a day saved with a ${what} the app doesn't know ("${saved}") is planned on a guess (${r.stops} stop(s) shown)`);
        }
        if (v === 'trip' && !new RegExp(`Choose the ${what}|choose the ${what}`).test(r.plan)) note(`${name}, Trip page`, `the Trip page does not ask for the ${what} ("${saved}" was saved)`);
      }
      const pr = await p.evaluate(k => { try { const h = window.__kairoutePrintDay ? window.__kairoutePrintDay(k) : ''; const x = document.createElement('div'); x.innerHTML = String(h || ''); return { t: x.innerText || x.textContent || '' }; } catch (e) { return { e: String(e.message || e).slice(0, 160) }; } }, d.i).catch(e => ({ e: e.message.slice(0, 160) }));
      if (pr.e) note(`${name}, printed`, 'error: ' + pr.e); else { const b = brokenAt(pr.t); if (b) note(`${name}, printed`, `a broken value: "…${b}…"`); }
    }
    const de = await p.evaluate(() => (window.__kairouteDayErrors || []).map(x => String(x && (x.message || x.e || x) || '').slice(0, 120))).catch(() => []);
    for (const e of de) note('the planner', 'a day could not be planned: ' + e);
  } finally { errsNow('after'); await ctx.close(); }
  return { found, read };
}

(async () => {
  if (!fs.existsSync(FILE)) { console.log(`FAIL odd-saved check: NOT TESTED: no built app at ${FILE}`); process.exitCode = 1; return; }
  const browser = await chromium.launch(), srv = await serve(path.dirname(FILE), path.basename(FILE));
  try {
    for (const size of PICK) for (const C of CASES) {
      const t0 = Date.now(), r = await runCase(browser, srv.base + path.basename(FILE), size, C).catch(e => ({ found: [{ tag: 'the run', b: 'error: ' + String(e.message).split('\n')[0] }], read: 0 }));
      if (process.env.VERBOSE) console.log(`   ${C.name}, ${size}: ${Math.round((Date.now() - t0) / 1000)} s`);
      check(`${C.name}, ${size}: ${r.read} screens, no error, no broken value, nothing planned on a guess`, r.read > 0 && !r.found.length,
        r.read ? r.found.slice(0, 8).map(x => `\n   ${x.tag}: ${x.b}`).join('') + (r.found.length > 8 ? `\n   ... and ${r.found.length - 8} more` : '') : 'NOT TESTED: no screen was read');
    }
    // Its own proofs: a copy of the built app with one planted bug at a time, phone size, on the way in each one breaks.
    if (!process.env.NO_PROOF) {
      const html = fs.readFileSync(FILE, 'utf8'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'odd-saved-'));
      const PLANTS = [ // [what, needle, replaced by, case, what must be found]
        ['a trip opened as saved, with no repair', 'trip = repairDays(saved);', 'trip = saved;', 1, /^error|broken value|planned on a guess|does not say so/],
        ['a kept trip opened from the trips list as saved', 'repairDays(t); if (typeof x.id !== "string"', 'if (typeof x.id !== "string"', 2, /^error|broken value|planned on a guess|does not say so/],
        ['a trip from another device taken as sent', 'r0.trip = repairDays(r0.trip);', '', 3, /^error|broken value|planned on a guess|does not say so/],
        ['a group trip taken as its owner sent it', 'repairDays(t); // E170:', '// E170:', 4, /^error|broken value|planned on a guess|does not say so/],
        ['the planner planning a day the app can\'t read', 'const lost = lostWhy(d); if (lost) return { error: lost };', '', 1, /planned on a guess|does not say so/],
        ['a day of a kind the app doesn\'t know taken as a day of sightseeing', 'if (d.kindLost != null) return `This day was saved as', 'if (false) return `This day was saved as', 1, /planned on a guess|does not say so/],
        ['a date the app can\'t read kept as saved', 'if (d.date && !real) { d.dateLost = d.date.slice(0, 40); d.date = ""; }', 'void 0;', 1, /broken value|is not shown/],
        ['an arriving or leaving day with a way of travel the app doesn\'t know taken as a flight', 'd.modeLost = typeof d.mode === "string" ? d.mode.slice(0, 40) : "";', 'void 0;', 1, /planned on a guess|does not say so|does not ask/],
        ['a kept trip saved without its id left with none, so its Open button does nothing', 'if (typeof x.id !== "string" || !x.id) x.id = t.id;', 'void 0;', 5, /did not open|no Open button/]
      ];
      for (const [what, from, to, ci, want] of PLANTS) {
        const n = html.split(from).length - 1;
        if (n !== 1) { check(`proof: the planted bug "${what}" is caught`, false, `NOT TESTED: its needle is found ${n} times in the built app, not once`); continue; }
        fs.writeFileSync(path.join(tmp, 'index.html'), html.replace(from, () => to)); const s2 = await serve(tmp, 'index.html');
        const r = await runCase(browser, s2.base + 'index.html', 'phone', CASES[ci]).catch(e => ({ found: [{ tag: 'the run', b: 'error: ' + String(e.message).split('\n')[0] }], read: 1 })); s2.close();
        const hit = r.found.filter(x => want.test(x.b));
        check(`proof: the planted bug "${what}" is caught`, hit.length > 0, r.read ? `the check did not see it (${r.found.length ? r.found[0].tag + ': ' + r.found[0].b.slice(0, 120) : 'nothing found'}): it is blind` : 'NOT TESTED: no screen was read');
        if (hit.length && process.env.VERBOSE) console.log(`   caught on ${hit[0].tag}: ${hit[0].b.slice(0, 160)}`);
      }
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  } finally { srv.close(); await browser.close(); }
  const f = res.filter(r => !r.ok).length;
  console.log(`\nOdd-saved check (${CASES.length} trips taken in, ${PICK.join('/')}): ${res.length - f} passed, ${f} failed, ${screens} screens read`);
  process.exitCode = f || !screens ? 1 : 0;
})().catch(e => { console.error('FAIL odd-saved check crashed:', e); process.exitCode = 2; });
