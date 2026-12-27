// Sources verdict check (Dec 27 2026, E172; rule R-15): what the live sources say of every place in the cities the test
// trips visit, read by the app's own rules on the built page. tools/beta2/sources-answers.json holds the helper's sources
// answers for those 37 places (2,993 places in all, read live on Dec 27). For each place the check reads, from the page:
// whether it is a stop of the city's own list, the kind it is shown as, what a guide made from the sources alone would
// list, and the best known twelve a guide's must-sees are drawn from. Each is compared with tools/beta2/sources-verdicts.json,
// the record read and accepted by hand: any change fails, named place by place, until it is read and accepted (--accept).
// What must hold whatever the record says:
//   - a place the facts call destroyed, or one marked gone that no travel guide lists, is no stop;
//   - a village beside the city (a settlement and nothing more: no quarter, no building, no World Heritage) is no stop;
//   - no sports ground is among the best known twelve, unless it is an ancient one;
//   - every place shown as a historic district is open air (never asked for opening hours);
//   - the places E172 and the older escapes were about, both ways (named below);
//   - a place whose name or facts say it is a visit of its own (a cathedral, a museum, a palace, a square) is never taken as
//     part of a bigger neighbour, and a building of a listed quarter or a castle's grounds still is (named below, rule R-16).
// It plants 5 copies of the build every run (a listed quarter dropped, a gone mark that outweighs a travel guide, a sports
// ground's fame counted, a place judged part of its neighbour by its name alone, and by its facts alone) and must fail on
// each for the rule that plant breaks, not only for the record or for another rule.
// Usage: node tools/beta2/sources-verdict-check.cjs [beta2-site/index.html] [--accept]
'use strict';
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), os = require('os');
const argv = process.argv.slice(2), ACCEPT = argv.includes('--accept');
const file = path.resolve(argv.find(a => !a.startsWith('--')) || 'beta2-site/index.html');
const ANSWERS = path.join(__dirname, 'sources-answers.json'), RECORD = path.join(__dirname, 'sources-verdicts.json');
const places = JSON.parse(fs.readFileSync(ANSWERS, 'utf8')).places;
// The places the escapes were about, both ways.
const STOPS = { 'Hamburg, Germany': ['Elbphilharmonie', 'Speicherstadt', "St. James' Church", 'St. Ansgar', 'St. Nicholas Church, Hamburg', 'Chilehaus'],
  'Prague': ['Klausen Synagogue'], 'Jerusalem, Israel': ['Tomb of the Virgin Mary'], 'Barcelona, Spain': ['La Rambla'], 'Vienna, Austria': ['Hundertwasserhaus'] };
const NOT_STOPS = { 'Paris': ['UNESCO', 'National Assembly', 'Bastille', 'Senate'], 'Lisbon, Portugal': ['Ribeira Palace'],
  'Kotor, Montenegro': ['Dobrota', 'Prčanj'], 'Hamburg, Germany': ['University of Hamburg', 'Hamburger Dom'] };
const NOT_TOP = { 'Hamburg, Germany': ['Volksparkstadion'], 'Rome': ['Stadio Olimpico'], 'Madrid': ['Bernabéu'], 'Barcelona, Spain': ['Camp Nou'] };
const TOP = { 'Rome': ['Colosseum'], 'Athens': ['Panathenaic Stadium'] };
// Part of a bigger neighbour or a visit of its own (R-16), judged on the place and the neighbour as a sources-only guide
// lists them. The live app took a cathedral, a confraternity's museum and a science centre whose names don't say what they
// are as parts of a palace, a palace across the canal and an aquarium (Dec 27, E172); judged by its facts alone, a square
// named for its town hall and an underground passage named as a museum became parts of the royal palace beside them.
const APART = [['Stockholm, Sweden', 'Storkyrkan', 'Stockholm Palace'], ['Venice, Italy', 'Scuola Grande di San Rocco', 'Grassi Palace'],
  ['Lisbon, Portugal', 'Pavilhão do Conhecimento - Ciência Viva Science Centre', 'Lisbon Oceanarium'], ['Lisbon, Portugal', 'Palácio Alverca', 'Restauradores Square'],
  ['Sydney, Australia', 'Anzac Memorial', 'Hyde Park'], ['Hamburg, Germany', 'Miniatur Wunderland', 'Speicherstadt'],
  ['Madrid', 'Plaza de la Villa', 'Royal Palace of Madrid'], ['Naples', 'Bourbon Tunnel', 'Royal Palace of Naples']];
const PART = [['Hamburg, Germany', 'Kesselhaus', 'Speicherstadt'], ['Prague', 'Old Royal Palace', 'Prague Castle']];
// The plants: each puts back one way this went wrong, as the live app had it on Dec 27.
const PLANTS = [
  { id: 'listed-quarter-dropped', from: 'const srcListedQuarter = x => !!(x.heritage', to: 'const srcListedQuarter = x => false && !!(x.heritage', was: 'the Speicherstadt and the Hundertwasserhaus dropped as districts', want: /Speicherstadt|Hundertwasserhaus|La Rambla/ },
  { id: 'standing-church-gone', from: 'const srcGone = x => !!x.gone && (', to: 'const srcGone = x => !!x.gone || false && (', was: 'churches a travel guide lists dropped as gone', want: /Church|St\. Ansgar|Synagogue/ },
  { id: 'stadium-famous', from: '&& !srcNotSpot(x) && !srcSportOnly(x);', to: '&& !srcNotSpot(x);', was: "a football stadium's fame made a must-see", want: /sports ground/ },
  { id: 'part-by-name-only', from: 'const kinds = [srcKind(x.name, x.local)[1]].concat(srcKnown(x) ? [srcKindOf(x)[1]] : []);', to: 'const kinds = [srcKind(x.name, x.local)[1]];', was: 'a cathedral whose name does not say so taken as part of the palace beside it', want: /taken as part of/ },
  { id: 'part-by-facts-only', from: 'const kinds = [srcKind(x.name, x.local)[1]].concat(srcKnown(x) ? [srcKindOf(x)[1]] : []);', to: 'const kinds = srcKnown(x) ? [srcKindOf(x)[1]] : [srcKind(x.name, x.local)[1]];', was: 'a square named for its palace taken as part of the royal palace', want: /taken as part of/ }];
const has = (x, re) => (x.kinds || []).some(k => re.test(k));
const listed = x => (x.src || []).some(t => /Wikivoyage/.test(t));
const VISIT = /^(old-town|archaeological|ancient-city|amphitheatre|mausoleum|park|garden|natural|beach|mountain|island|waterfall|cemetery|viewpoint|museum|art-museum|church|cathedral|mosque|synagogue|temple|chapel|monastery|castle|fortification|palace|square|bridge|monument|statue|fountain|tower|skyscraper|observation-deck|theatre|opera-house|concert-hall|market|zoo|aquarium|amusement-park)$/;
async function read(page) {
  const b = await chromium.launch(); try { const pg = await b.newPage(); await pg.goto('file://' + page); await pg.waitForTimeout(1200);
    return await pg.evaluate(([P, PAIRS]) => { const out = {};
      for (const label of Object.keys(P)) { const src = JSON.parse(JSON.stringify(P[label])), city = { city: label.split(',')[0], country: '', sites: [], farther: [], starts: {}, restaurants: [] };
        window.__kairouteSourceSights(city, src);   // marks the listings of many places on the way, as the app does
        const stops = src.stops.map(x => { const no = window.__kairouteNotSpot(x), kind = no ? '' : window.__kairouteSrcKind(x);
          return { key: x.wd || x.name, name: x.name, no, kind, open: kind === 'Historic district' ? KEngine.isOpenAir({ name: x.name, category: kind }) : null }; });
        const R = window.__kairouteSrcRules ? window.__kairouteSrcRules() : null;
        const parts = PAIRS.filter(p => p[0] === label).map(([, part, whole]) => { const x = src.stops.find(y => y.name === part), s = city.sites.find(y => y.name === whole);
          return [part, whole, R && x && s ? !!R.srcPartOf(x, s, src) : null, !x ? 'not in the answer' : !s ? 'not on the list' : !R ? 'no __kairouteSrcRules in the build' : '']; });
        out[label] = { stops, parts, list: city.sites.map(s => s.name).sort(), top: window.__kairouteFamousTop ? window.__kairouteFamousTop({ city: city.city, sites: [] }, src) : null }; }
      return out; }, [places, APART.concat(PART)]);
  } finally { await b.close(); } }
// What must hold, whatever the record says.
function rules(got) {
  const bad = [];
  for (const label of Object.keys(places)) { const g = got[label], by = new Map(g.stops.map(s => [s.key, s])), named = n => g.stops.find(s => s.name === n);
    for (const x of places[label].stops) { const s = by.get(x.wd || x.name); if (!s || s.no) continue;
      if (x.gone && (has(x, /^destroyed$/) || !listed(x) || !has(x, VISIT))) bad.push(`${label}: ${x.name} is gone by its facts (${(x.kinds || []).join(', ')}${listed(x) ? '' : '; no travel guide lists it'}) but a stop`);
      if (has(x, /^settlement$/) && !has(x, /^(region|building|structure)$/) && !has(x, VISIT) && !x.unesco) bad.push(`${label}: ${x.name}, a village beside the city (${(x.kinds || []).join(', ')}), is a stop of its own list`); }
    for (const s of g.stops) if (s.kind === 'Historic district' && s.open !== true) bad.push(`${label}: ${s.name} is shown as a historic district but is not open air (it would be asked for opening hours)`);
    if (!Array.isArray(g.top)) bad.push(`${label}: the best known twelve could not be read (no __kairouteFamousTop in the build)`);
    else for (const n of g.top) { const x = places[label].stops.find(y => y.name === n); if (x && has(x, /^(stadium|arena|sports-venue)$/) && !has(x, /^(archaeological|ancient-city|amphitheatre)$/)) bad.push(`${label}: ${n}, a sports ground, is among the best known twelve (a must-see by its fame)`); }
    for (const n of STOPS[label] || []) { const s = named(n); if (!s || s.no) bad.push(`${label}: ${n} is ${s ? 'no stop' : 'not in the answer'} (it is a place to visit)`); }
    for (const n of NOT_STOPS[label] || []) { const s = named(n); if (!s || !s.no) bad.push(`${label}: ${n} is ${s ? 'a stop' : 'not in the answer'} (it is no place to visit)`); }
    for (const n of NOT_TOP[label] || []) if (!g.top || g.top.includes(n) || !named(n)) bad.push(`${label}: ${n} is ${named(n) ? 'among the best known twelve' : 'not in the answer'} (a sports ground is no must-see by fame)`);
    for (const n of TOP[label] || []) if (!g.top || !g.top.includes(n)) bad.push(`${label}: ${n} is not among the best known twelve (an ancient stadium or amphitheatre still counts)`);
    for (const [part, whole, is, why] of g.parts || []) { const apart = APART.some(p => p[0] === label && p[1] === part && p[2] === whole);
      if (is === null) bad.push(`${label}: ${part} beside ${whole} could not be judged (${why})`);
      else if (apart && is) bad.push(`${label}: ${part} is taken as part of ${whole}, though its name or its facts say it is a visit of its own`);
      else if (!apart && !is) bad.push(`${label}: ${part} is not taken as part of ${whole}, which it stands in`); } }
  return bad; }
// The record: per place, the stops, the kind each stop is shown as, a sources-only guide's list and the best known twelve.
const recordOf = got => { const r = {}; for (const label of Object.keys(got).sort()) { const g = got[label];
  r[label] = { stops: g.stops.filter(s => !s.no).map(s => s.key + ' ' + s.name + ' = ' + s.kind).sort(), list: g.list, top: g.top }; } return r; };
function diff(was, now) {
  const out = [];
  for (const label of Object.keys(now)) { const a = (was || {})[label], b = now[label]; if (!a) { out.push(`${label}: not in the record`); continue; }
    const A = new Set(a.stops), B = new Set(b.stops);
    for (const s of b.stops) if (!A.has(s)) out.push(`${label}: now a stop: ${s}`);
    for (const s of a.stops) if (!B.has(s)) out.push(`${label}: no longer a stop as it was: ${s}`);
    const LA = new Set(a.list), LB = new Set(b.list);
    for (const n of b.list) if (!LA.has(n)) out.push(`${label}: a guide from the sources now lists ${n}`);
    for (const n of a.list) if (!LB.has(n)) out.push(`${label}: a guide from the sources no longer lists ${n}`);
    if (JSON.stringify(a.top) !== JSON.stringify(b.top)) out.push(`${label}: the best known twelve were ${JSON.stringify(a.top)}, now ${JSON.stringify(b.top)}`); }
  return out; }
(async () => {
  const html = fs.readFileSync(file, 'utf8'), got = await read(file), now = recordOf(got), bad = rules(got);
  const was = fs.existsSync(RECORD) ? JSON.parse(fs.readFileSync(RECORD, 'utf8')).places : null, changed = diff(was, now);
  let n = 0; for (const l of Object.keys(got)) n += got[l].stops.length;
  console.log(`sources-verdict-check: ${Object.keys(got).length} places, ${n} places their sources name, ${Object.values(now).reduce((k, p) => k + p.stops.length, 0)} of them stops`);
  if (ACCEPT) { if (bad.length) { console.log('NOT ACCEPTED: rules fail first:\n- ' + bad.join('\n- ')); process.exit(1); }
    fs.writeFileSync(RECORD, JSON.stringify({ about: 'What the app makes of every place the live sources name in the cities the test trips visit (tools/beta2/sources-answers.json): the stops of each city\'s own list with the kind each is shown as, the list a guide made from the sources alone would hold, and the best known twelve its must-sees come from. Accepted by hand with node tools/beta2/sources-verdict-check.cjs --accept after each change was read.', places: now }, null, 1) + '\n');
    console.log(`record written: ${changed.length} change(s) accepted`); changed.forEach(c => console.log('  ' + c)); process.exit(0); }
  // The plants: the same reading on a broken copy must break one of the rules, not only the record.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sources-verdict-')), missed = [];
  for (const p of PLANTS) { if (html.split(p.from).length !== 2) { missed.push(`${p.id}: its text is not in the build once (update the plant)`); continue; }
    const f = path.join(tmp, p.id + '.html'); fs.writeFileSync(f, html.replace(p.from, p.to));
    const pb = rules(await read(f)).filter(m => !p.want || p.want.test(m)); fs.unlinkSync(f);   // caught by its own rule
    console.log(`${pb.length ? 'caught' : 'MISSED'} planted ${p.id} (${p.was})${pb.length ? ': ' + pb[0] : ''}`); if (!pb.length) missed.push(`${p.id}: not caught by its own rule`); }
  fs.rmSync(tmp, { recursive: true, force: true });
  const fails = [...bad, ...changed.map(c => 'changed from the record (read it, then accept with --accept): ' + c), ...missed.map(m => 'planted copy ' + m)];
  console.log(fails.length ? 'FAILED:\n- ' + fails.join('\n- ') : `sources-verdict-check: all rules hold, the record matches, ${PLANTS.length} of ${PLANTS.length} planted copies caught`);
  process.exit(fails.length ? 1 : 0);
})().catch(e => { console.log('sources-verdict-check: could not run: ' + (e && e.message)); process.exit(1); });
