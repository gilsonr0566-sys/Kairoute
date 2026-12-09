// R-23: every story has its recording in every voice and shows its sources (rules registry, docs/qa/RULES.md).
// The class: a guide story the traveler plays or reads that the app can't back up. A story with a missing recording is read
// by the device voice instead of the Kairoute voice the traveler chose (failure map 13); a story with no "How we know"
// list, or with a source that has no link, asks the traveler to trust a fact they can't check ("NO UNTRUE STATEMENTS",
// Nov 22; every story carries its sources, Nov 21).
//  A. Every recorded script (stop-scripts.js and the story library, stop-stories.js) has a recording for every paragraph
//     in every guide voice the app offers (the voices are read from main.js, so a new voice or story is covered at once).
//  B. Every library story names at least one source, each with a publisher, a title, an https link and the date read.
//  C. On screen, in the built app (beta2-site/index.html, the app's own drawing code): every library story's stop shows
//     "How we know" with one working link per source, opened by a tap.
// Each part also runs on a planted copy of the bug it stands for, which it must catch: a recording deleted, a story with
// its sources stripped, a source with no link, the built page with "How we know" taken out, and with its links emptied.
// No internet, no AI. Usage: node tools/stories/story-proof-check.cjs [built page, default beta2-site/index.html]
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), http = require('http');
const ROOT = path.join(__dirname, '..', '..');
const PAGE = path.resolve(process.argv[2] || path.join(ROOT, 'beta2-site', 'index.html'));
const AUD = process.env.AUDIO_DIR || ROOT;
let fails = 0, oks = 0; const ok = (c, m) => { if (c) oks++; else { fails++; console.log('FAIL ' + m); } };

// The app's own script lists, read the way the app reads them (stop-scripts.js first, then the library pushes onto it).
function scripts() {
  const stub = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, construct: () => stub });
  const ctx = new Proxy({ console }, { has: () => true, get: (t, k) => k in t ? t[k] : (k in globalThis ? globalThis[k] : stub), set: (t, k, v) => { t[k] = v; return true; } });
  const read = f => fs.readFileSync(path.join(ROOT, 'src', 'features', f), 'utf8');
  vm.runInNewContext(read('stop-scripts.js') + ';this.__A = STOP_SCRIPTS.length;' + read('stop-stories.js') + ';this.__S = STOP_SCRIPTS;', ctx);
  const all = [...ctx.__S]; return { all, library: all.slice(ctx.__A) };
}
const voices = () => [...fs.readFileSync(path.join(ROOT, 'src', 'main.js'), 'utf8').matchAll(/\["\w+", "\w+", "[^"]+", "([a-z]{2}_\w+)"\]/g)].map(m => m[1]);

// A. recordings
function partA(all, V, exists) {
  const miss = [];
  for (const sc of all) for (const v of V) sc.parts.forEach((p, k) => p.paras.forEach((t, i) => { const f = `audio/${sc.id}/${v}/p${k}-${i}.mp3`; if (!exists(f)) miss.push(f); }));
  return miss;
}
// B. sources in the data
function partB(library) {
  const bad = [];
  for (const sc of library) {
    if (!Array.isArray(sc.sources) || !sc.sources.length) { bad.push(`${sc.id}: no sources`); continue; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(sc.checked || '')) bad.push(`${sc.id}: no date checked`);
    sc.sources.forEach((s, i) => { if (!s || !s.pub || !s.title || !/^https:\/\/[^\s"<>]+$/.test(s.url || '') || !/^\d{4}-\d{2}-\d{2}$/.test(s.when || '')) bad.push(`${sc.id}: source ${i + 1} lacks a publisher, title, https link or date`); });
  }
  return bad;
}
// C. on screen, in the built page
async function partC(html, library) {
  const { chromium } = require('playwright');
  const srv = http.createServer((q, r) => { r.writeHead(200, { 'content-type': 'text/html' }); r.end(html); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const b = await chromium.launch(); const bad = [];
  try {
    const p = await (await b.newContext({ viewport: { width: 412, height: 915 } })).newPage();
    await p.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort()); // offline: nothing leaves the machine
    await p.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(1500);
    const want = library.map(sc => ({ key: sc.id + sc.v, id: sc.id, urls: sc.sources.map(s => s.url) }));
    const out = await p.evaluate(want => {
      const draw = window.__kairouteScripts && window.__kairouteScripts.sources; if (typeof draw !== 'function') return { err: 'the built page does not give its story-sources drawing (window.__kairouteScripts.sources)' };
      const box = document.createElement('div'); box.id = 'r23'; document.body.prepend(box); const res = [];
      for (const w of want) { box.innerHTML = draw({ scriptV: w.key, name: w.id });
        const d = box.querySelector('details.howknow'), sum = d && d.querySelector('summary');
        if (!d || !sum || !/How we know/.test(sum.textContent)) { res.push(`${w.id}: no "How we know" under the story`); continue; }
        sum.click(); const links = [...d.querySelectorAll('a[href]')], shown = links.filter(a => a.getBoundingClientRect().height > 0);
        const hrefs = links.map(a => a.getAttribute('href'));
        if (!d.open || shown.length !== w.urls.length) res.push(`${w.id}: tapping "How we know" shows ${shown.length} of ${w.urls.length} sources`);
        const lost = w.urls.filter(u => !hrefs.includes(u)); if (lost.length) res.push(`${w.id}: ${lost.length} source link(s) missing, e.g. ${lost[0]}`); }
      box.remove(); return { res };
    }, want);
    if (out.err) bad.push(out.err); else bad.push(...out.res);
  } finally { await b.close(); srv.close(); }
  return bad;
}

(async () => {
  const { all, library } = scripts(), V = voices();
  ok(V.length >= 5 && library.length >= 80, `could read the voices (${V.length}) and the story library (${library.length})`);
  const exists = f => fs.existsSync(path.join(AUD, f));
  const files = all.reduce((n, sc) => n + V.length * sc.parts.reduce((m, p) => m + p.paras.length, 0), 0);
  const missA = partA(all, V, exists);
  ok(!missA.length, `A. every story has its recording in every voice: ${missA.length} of ${files} missing, e.g. ${missA.slice(0, 3).join(', ')}`);
  const badB = partB(library); ok(!badB.length, `B. every library story names its sources: ${badB.slice(0, 3).join('; ')}`);
  const html = fs.readFileSync(PAGE, 'utf8');
  const badC = await partC(html, library); ok(!badC.length, `C. "How we know" on screen: ${badC.length} problem(s), e.g. ${badC.slice(0, 3).join('; ')}`);

  // The plants: each must be caught.
  const gone = `audio/${library[0].id}/${V[V.length - 1]}/p0-0.mp3`;
  ok(partA(all, V, f => f !== gone && exists(f)).includes(gone), 'planted: a deleted recording was not caught');
  const strip = library.map((sc, i) => i === 3 ? { ...sc, sources: [] } : sc);
  ok(partB(strip).some(x => x.startsWith(library[3].id + ': no sources')), 'planted: a story with its sources stripped was not caught');
  const nolink = library.map((sc, i) => i === 5 ? { ...sc, sources: sc.sources.map((s, j) => j ? s : { ...s, url: '' }) } : sc);
  ok(partB(nolink).some(x => x.startsWith(library[5].id + ': source 1')), 'planted: a source with no link was not caught');
  const plant = (from, to) => { if (!html.includes(from)) throw new Error('planted text not found in the built page: ' + from); return html.split(from).join(to); };
  const noHow = await partC(plant('<summary>How we know</summary>', '<summary>Sources</summary>'), library);
  ok(noHow.length >= library.length, `planted: the built page without "How we know" was caught on ${noHow.length} of ${library.length} stories`);
  const noHref = await partC(plant('href="${esc(x.url)}"', 'href="#"'), library);
  ok(noHref.length >= library.length, `planted: the built page with its source links emptied was caught on ${noHref.length} of ${library.length} stories`);

  console.log(`R-23 story check: ${library.length} library stories, ${all.length} recorded scripts, ${files} recordings in ${V.length} voices; ${oks} pass, ${fails} fail (5 planted bugs).`);
  process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL ' + e.message); process.exit(1); });
