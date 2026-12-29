// Sight rules check (Nov 23): what a sight is, what it is called on its card, how long it takes and whether it is a
// stop of its own, decided from the encyclopedia's facts the helper sends. A made-up city with real kinds of places:
// each line is one rule that once failed on a real trip. Run: node tools/beta2/sight-rules-check.cjs [beta2-site/index.html]
const { chromium } = require('playwright'), path = require('path');
const file = path.resolve(process.argv[2] || 'beta2-site/index.html');
const C = { lat: 41.9, lng: 12.48 }, at = (dx, dy) => ({ lat: +(C.lat + dy / 111).toFixed(5), lng: +(C.lng + dx / 83).toFixed(5) });
const SRC = ['Wikivoyage (English)', 'Wikidata (Wikipedia in many languages)', 'Wikipedia (local language)', 'Heritage register'];
let q = 100; const stop = (name, kinds, sl, dx, dy, more) => Object.assign({ name, wd: 'Q' + (q++), sl, src: SRC, heritage: true, kinds }, at(dx, dy), more || {});
const stops = [
  stop('Grand Museum', ['building', 'museum', 'structure'], 90, 0, 0),
  stop('Painted Chapel', ['building', 'chapel', 'church', 'structure'], 110, 0.15, 0.1, { partOf: ['Q100'] }),
  stop('Iron Tower', ['structure', 'tower'], 150, 1.5, 0),
  stop('Field Park', ['feature', 'park'], 60, 1.6, 0.2),
  stop('Great Mosque', ['building', 'mosque', 'structure'], 70, -1, 0.5),
  stop('Old Synagogue', ['building', 'structure', 'synagogue'], 45, -1.2, 0.6),
  stop('Kitsune-taisha', ['building', 'structure', 'temple'], 45, -1.5, -0.5),
  stop('Kinpo-ji', ['building', 'structure', 'temple'], 60, -1.8, -0.5),
  stop('Teatro di San Fortunato', ['building', 'structure', 'theatre'], 45, 0.5, -1),
  stop('Holy Wisdom', ['building', 'church', 'mosque', 'museum', 'structure'], 152, 2, 1),
  stop('Hill Citadel', ['castle', 'fortification', 'structure'], 70, -2, 1.2),
  stop('Citadel Chapel', ['building', 'chapel', 'church', 'structure'], 20, -2.1, 1.25, { partOf: ['Q110'] }),
  stop('National Assembly', ['organization'], 80, 0.3, 0.8),
  stop('continental Europe', ['continent', 'region'], 200, 0.2, 0.2),
  stop('City Arena', ['arena', 'building', 'structure'], 50, 2.5, -1, { src: SRC.slice(1) }),
  stop('Fishing Village', ['settlement'], 40, 3, 2),
  stop('Demolished Gate', ['building', 'structure'], 60, 0.7, 0.4, { gone: true }),
  stop('Historic Monuments of Testopolis', ['feature'], 41, 0, -2, { unesco: true }),
  stop('North Temple', ['building', 'structure', 'temple'], 30, 0, 3, { partOf: ['Q117'] }),
  stop('South Temple', ['building', 'structure', 'temple'], 33, 0.5, -3.5, { partOf: ['Q117'] }),
  stop('Saint Mark Basilica', ['building', 'church', 'structure'], 65, 3, -2),
  stop('Bell Campanile', ['structure', 'tower'], 36, 3.05, -2.03, { partOf: ['Q120'] }),
  stop('Basilica Cistern', ['structure'], 34, 1, -0.3),
  stop('Fort Testa', ['fortification', 'structure'], 30, -0.8, 1.6),
  stop('Holy Testland', ['feature', 'term'], 91, 0.4, 2.5, { heritage: false }),
  stop('Via Testarosa', ['feature', 'street'], 48, 0.6, 0.3, { heritage: false, src: SRC.slice(1, 2) }),
  stop('Bethtest', ['feature'], 40, 2.2, 1.4, { heritage: false, src: SRC.slice(1, 3) }),
  stop('Old City of Testopolis', ['admin-area', 'feature', 'old-town', 'region', 'settlement'], 84, -0.6, 0.1, { unesco: true }),
  stop('Testland Peninsula', ['feature', 'region'], 160, 1.1, -2.2, { heritage: false }),
  stop('Testshire', ['feature'], 60, -2.6, -1.1, { heritage: false, area: true }),
  stop('Santa Testa Lift', [], 26, 0.9, 0.9),
  stop('Musei Testolini', ['art-museum', 'building', 'museum', 'structure'], 46, -0.3, -0.6),
  stop('Regional Museum of Testopolis', ['building', 'museum', 'structure'], 12, 1.8, -1.6),
  // Nov 23 fold rule: a chapel the encyclopedia files under a palace, seen inside the museum whose travel-guide listing
  // names it (the Sistine Chapel and the Vatican Museums); a fresco inside that chapel goes with it.
  stop('Papal Testpalace', ['building', 'palace', 'structure'], 60, -0.4, -1.7),
  stop('Testine Chapel', ['building', 'chapel', 'church', 'structure'], 90, -0.3, -1.8, { partOf: ['Q133'], src: SRC.slice(1) }),
  stop('Testican Museums', ['art-museum', 'building', 'museum', 'structure'], 65, -0.5, -1.55, { en: 'One of the greatest art galleries in the world, the museum is most famous for its spiral staircase, the Testello Rooms and the exquisitely decorated Testine Chapel. It stands opposite the Church of San Testo.' }),
  stop('The Creation of Testam', ['feature'], 45, -0.31, -1.81, { partOf: ['Q134'] }),
  stop('Church of San Testo', ['building', 'church', 'structure'], 40, -0.7, -1.4),
  stop('Camp Testou', ['building', 'structure'], 80, 2.4, 2.4),
  stop('Testa Club Museum', ['building', 'museum', 'structure'], 40, 2.45, 2.45, { en: 'Trophies of the club. The museum can be visited by booking the Camp Testou Experience package.' }),
  stop('Testopolis Sea Wall', ['structure'], 110, -2.4, 2.2),
  // Names in the traveler's language, any language (rule R-11, Nov 23 Kusadasi): the encyclopedia's English name is shown;
  // a place known only by a local name in every source is never offered.
  stop('Testi Palace', ['building', 'palace', 'structure'], 14, 2.8, 0.6, { wd: 'Q934' }),
  stop('Testkale Müzesi', ['building', 'museum', 'structure'], 9, -2.8, -0.6, { localName: true, wd: 'Q935' }),
  stop('Plajı Testo', ['beach', 'feature'], 8, 3.2, 1.6, { localName: true }),
  stop('Kadı Testesi', [], 6, 3.4, -1.4, { localName: true }),
  // A heritage listing of many works close together is no stop of its own (Thessaloniki, Nov 23 untested-city audit).
  stop('Byzantine monuments of Testonica', ['feature'], 30, 0.9, -2.6, { wd: 'Q940', unesco: true }),
  stop('Church of Saint Testos', ['building', 'church', 'structure'], 20, 0.95, -2.5, { partOf: ['Q940'] }),
  stop('Testonica Rotunda', ['building', 'church', 'structure'], 25, 1.1, -2.7, { partOf: ['Q940'] }),
  stop('Testonica Walls', ['fortification', 'structure'], 22, 0.7, -2.9, { partOf: ['Q940'] }),
  stop('テスト寺', [], 6, -3.4, 1.4, { localName: true }),
  // A work of art held in a museum is seen inside it; one standing outdoors is a stop (Paris live check, Nov 24).
  stop('Venus of Testos', ['creative-work', 'statue'], 73, 0.1, 0.1, { partOf: ['Q990'] }),
  stop('Little Test Maid', ['creative-work', 'statue'], 45, -3.6, -3.6),
  // Names as a guide prints them: a capital first letter, no ", Testopolis" after them.
  stop('place de la Testcorde', ['square', 'structure'], 62, 3.6, -3.2),
  stop('Town Hall, Testopolis', ['building', 'structure'], 38, -3.6, 3.2),
  // A way of getting about is no stop, whatever kinds it is filed under (outside test Dec 1: "Tram transport in Vienna").
  stop('Tram transport in Testopolis', ['structure'], 64, -3.1, -2.2),
  stop('Trams in Testopolis', [], 52, 3.3, 0.1),
  stop('Testopolis Transport Museum', ['building', 'museum', 'structure'], 30, 2.9, 3.1),
];
const guideSite = Object.assign({ id: 'wv~Q131', name: 'Musei Testolini', minutes: 30, category: 'Sight', fromGuide: true, tags: ['from-guide'] }, at(-0.3, -0.6));
// The guide's own museum, and the travel guide's listing of it under its Italian name 400 m off (Messina, Nov 23).
const builtMuseum = Object.assign({ id: 'museo-t', name: 'Regional Museum of Testopolis', minutes: 75, category: 'Museum', builtin: true }, at(1.5, -1.6));
const twinListing = Object.assign({ id: 'wv~Q132', name: 'Museo regionale di Testopolis', minutes: 60, category: 'Sight', fromGuide: true, tags: ['from-guide'] }, at(1.8, -1.6));
const palaceListing = Object.assign({ id: 'wv~Q934', name: 'Palazzo Testi', minutes: 30, category: 'Sight', fromGuide: true, tags: ['from-guide'] }, at(2.8, 0.6));
const localListing = Object.assign({ id: 'wv~Q935', name: 'Testkale Müzesi', minutes: 60, category: 'Sight', fromGuide: true, tags: ['from-guide'] }, at(-2.8, -0.6));
const fails = []; let n = 0;
const ok = (what, cond, got) => { n++; if (!cond) fails.push(what + (got !== undefined ? ' (got ' + JSON.stringify(got) + ')' : '')); };
(async () => {
  const b = await chromium.launch(), pg = await b.newPage(); await pg.goto('file://' + file); await pg.waitForTimeout(1200);
  const sites = await pg.evaluate(a => { const c = { city: 'Testopolis', country: 'Testland', sites: JSON.parse(JSON.stringify(a.g)), farther: [], starts: {}, restaurants: [] }; window.__kairouteSourceSights(c, a.src);
    return c.sites.map(s => ({ name: s.name, cat: s.category, min: s.minutes, quick: !!s.quick, local: s.local })); }, { src: { area: 'Testopolis', center: C, stops }, g: [guideSite, builtMuseum, twinListing, palaceListing, localListing] });
  const get = nm => sites.find(s => s.name === nm);
  ok('a mosque is called a mosque', (get('Great Mosque') || {}).cat === 'Mosque', get('Great Mosque'));
  ok('a synagogue is called a synagogue', (get('Old Synagogue') || {}).cat === 'Synagogue', get('Old Synagogue'));
  ok('a Shinto shrine is called a shrine', (get('Kitsune-taisha') || {}).cat === 'Shrine', get('Kitsune-taisha'));
  ok('a Buddhist temple is called a temple, not an ancient site', (get('Kinpo-ji') || {}).cat === 'Temple', get('Kinpo-ji'));
  ok('an Italian theatre by its name is a theatre, not an ancient site', (get('Teatro di San Fortunato') || {}).cat === 'Theatre', get('Teatro di San Fortunato'));
  ok('a world-famous church-mosque-museum gets a long visit (75 min or more)', (get('Holy Wisdom') || {}).min >= 75, get('Holy Wisdom'));
  ok('a museum known in 90 languages gets 2.5 hours or more', (get('Grand Museum') || {}).min >= 150, get('Grand Museum'));
  ok('a chapel inside a museum is seen in the museum visit, not a stop', !get('Painted Chapel'), sites.map(s => s.name));
  ok('a chapel inside a citadel is seen in the citadel visit', !get('Citadel Chapel'));
  ok('the citadel itself stays', !!get('Hill Citadel'));
  ok('a famous tower beside a park is its own stop', !!get('Iron Tower'));
  ok('an organisation is no sight', !get('National Assembly'));
  ok('a continent is no sight', !get('continental Europe'));
  ok('an arena no travel guide lists is no sight', !get('City Arena'));
  // The rule itself, on a famous stadium no travel guide or heritage list names (a list of 30 can drop a lesser one for other reasons).
  const np = await pg.evaluate(() => [window.__kairouteNotPlace({ name: 'Testopolis Stadium', kinds: ['building', 'stadium', 'structure'], sl: 120, src: ['Wikidata (Wikipedia in many languages)'] }),
    window.__kairouteNotPlace({ name: 'Old Testopolis Stadium', kinds: ['archaeological', 'stadium'], sl: 40, src: ['Wikidata (Wikipedia in many languages)'] })]);
  ok('a famous football stadium no guide lists is no sight (first-timer walk, Nov 22)', np[0] === true, np);
  ok('an ancient stadium is a sight', np[1] === false, np);
  // Dec 4 (thread "Drop former sights that are homes now"): a school or university still teaching is no stop for its
  // listed building alone (the Sorbonne); a railway line or transport network is a way to get around (Marmaray); a
  // funicular, a listed lift, a guide-listed university and a skyscraper a guide lists stay.
  const np2 = await pg.evaluate(() => { const W = ['Wikidata (Wikipedia in many languages)'], V = ['Wikivoyage (English)'].concat(W), N = window.__kairouteNotPlace;
    return { sorb: N({ name: 'Testbonne', kinds: ['building', 'business', 'feature', 'organization', 'school', 'structure'], heritage: true, sl: 59, src: W }),
      college: N({ name: 'Testes College', kinds: ['building', 'business', 'organization', 'school', 'structure'], heritage: true, sl: 20, src: V }),
      riding: N({ name: 'Testish Riding School', kinds: ['business', 'feature', 'organization', 'school', 'sports-venue', 'structure'], sl: 40, src: V }),
      uniWH: N({ name: 'University of Testimbra', kinds: ['building', 'organization', 'university'], unesco: true, sl: 50, src: W }),
      line: N({ name: 'Testaray', kinds: ['feature', 'occurrence', 'transport-line'], sl: 44, src: W }),
      metro: N({ name: 'Testopolis Metro', kinds: ['feature', 'occurrence', 'transport-line'], sl: 50, src: W }),
      funi: N({ name: 'Ascensor da Testa', kinds: ['feature', 'funicular', 'occurrence', 'structure', 'transport-line'], sl: 24, src: W }),
      canal: N({ name: 'Grand Testal', kinds: ['feature', 'region', 'structure'], sl: 54, src: W }),
      shard: N({ name: 'The Testard', kinds: ['building', 'feature', 'office-building', 'skyscraper', 'structure'], sl: 61, src: V }),
      tower: N({ name: "Testen's Tower", kinds: ['building', 'business', 'creative-work', 'feature', 'monument', 'organization', 'structure'], sl: 45, src: V }),
      hotel: N({ name: 'Hotel Testjestic', kinds: ['building', 'business', 'feature', 'hotel', 'organization', 'structure'], sl: 5, src: V }),
      home: N({ name: 'Testley Castle', kinds: ['castle', 'fortification', 'structure'], home: true, heritage: true, sl: 8, src: W }),
      homeListed: N({ name: 'Testa Milà', kinds: ['building', 'structure'], home: true, sl: 52, src: V }),
      offices: N({ name: 'Testirates Towers', kinds: ['building', 'feature', 'office-building', 'skyscraper', 'structure'], sl: 30, src: W }) }; });
  // Dec 27 2026 (E172, live Hamburg and Paris, then the live sources of 37 test places): a place is never dropped for a
  // fact read too broadly. A concert hall a travel guide lists stays though its building holds a hotel (the Elbphilharmonie);
  // a quarter, a street or a block of flats a heritage register and a travel guide both list is walked or looked at (the
  // Speicherstadt, La Rambla, the Hundertwasserhaus), a quarter as a historic district, open air; a church or synagogue a
  // travel guide lists stays though the encyclopedia gives it an end date (three Hamburg churches, a Prague synagogue).
  // A destroyed building, a gone place no guide lists, a hotel, a village and a sports ground's fame stay out as before.
  const np3 = await pg.evaluate(() => { const W = ['Wikidata (Wikipedia in many languages)'], V = ['Wikivoyage (English)'].concat(W), N = window.__kairouteNotSpot, K = window.__kairouteSrcKind;
    const hall = { name: 'Testharmonie', kinds: ['building', 'business', 'concert-hall', 'feature', 'hotel', 'organization', 'structure'], sl: 41, src: V },
      quarter = { name: 'Testerstadt', kinds: ['feature', 'region', 'settlement'], heritage: true, sl: 41, src: V },
      flats = { name: 'Testerwasserhaus', kinds: ['building', 'feature', 'settlement', 'structure'], heritage: true, sl: 36, src: V },
      village = { name: 'Testrovo', kinds: ['settlement'], heritage: true, sl: 26, src: V },
      church = { name: 'Saint Testobi Church', kinds: ['building', 'church', 'feature', 'structure', 'temple'], gone: true, heritage: true, sl: 15, src: V },
      fortress = { name: 'Testille Fortress', kinds: ['castle', 'destroyed', 'fortification', 'structure'], gone: true, sl: 86, src: V },
      unlisted = { name: 'Unlisted Test Chapel', kinds: ['building', 'chapel', 'church', 'structure'], gone: true, heritage: true, sl: 25, src: W },
      gate = { name: 'Gone Test Gate', kinds: ['building', 'structure'], gone: true, heritage: true, sl: 30, src: V };
    const qk = K(quarter);
    return { hall: N(hall), quarter: N(quarter), quarterKind: qk, quarterOpen: KEngine.isOpenAir({ name: quarter.name, category: qk }), flats: N(flats), village: N(village),
      church: N(church), fortress: N(fortress), unlisted: N(unlisted), gate: N(gate) }; });
  ok('a concert hall a travel guide lists is a sight though its building holds a hotel (the Elbphilharmonie, Dec 27)', np3.hall === false, np3);
  ok('a quarter a heritage register and a travel guide list is a sight, a historic district walked in the open air (the Speicherstadt, Dec 27)', np3.quarter === false && np3.quarterKind === 'Historic district' && np3.quarterOpen === true, np3);
  ok('a listed block of flats a travel guide lists is a sight (the Hundertwasserhaus, Dec 27); a listed village beside the city still is not', np3.flats === false && np3.village === true, np3);
  ok('a church a travel guide lists is a sight though the encyclopedia gives it an end date (Hamburg churches, Dec 27)', np3.church === false, np3);
  ok('a destroyed fortress, a gone chapel no guide lists and a gone gate of no kind one visits stay out', np3.fortress === true && np3.unlisted === true && np3.gate === true, np3);
  { const V = ['Wikivoyage (English)', 'Wikidata (Wikipedia in many languages)'], st = (name, kinds, sl, dx, dy) => Object.assign({ name, kinds, sl, src: V, wd: 'Q' + (q++) }, at(dx, dy));
    const top = await pg.evaluate(a => window.__kairouteFamousTop ? window.__kairouteFamousTop({ city: 'Testopolis', sites: [] }, a) : [], { stops: [st('Test Cathedral', ['building', 'cathedral', 'church', 'structure'], 90, 0, 0.5),
      st('Testpark Stadium', ['building', 'sports-venue', 'stadium', 'structure'], 300, 1, 1), st('Test Arena', ['arena', 'feature', 'sports-venue', 'structure'], 200, -1, 1),
      Object.assign(st('Testathenaic Stadium', ['archaeological', 'sports-venue', 'stadium', 'structure'], 290, 0.5, -1), { heritage: true }), st('Testoseum', ['amphitheatre', 'archaeological', 'sports-venue', 'stadium', 'structure'], 250, -0.5, -1)] });
    ok('a football stadium or an arena a travel guide lists is never a must-see by its fame (Hamburg, Dec 27); an ancient stadium or amphitheatre still can be', !top.includes('Testpark Stadium') && !top.includes('Test Arena') && top.includes('Testathenaic Stadium') && top.includes('Testoseum') && top.includes('Test Cathedral'), top); }
  ok('a university or school still teaching is no stop for its listed building alone (the Sorbonne, Dec 4)', np2.sorb === true, np2);
  ok('a school a travel guide lists stays (Fettes College, the Spanish Riding School)', np2.college === false && np2.riding === false, np2);
  ok("a place a travel guide lists stays though the encyclopedia files it as a business (the Maiden's Tower, Dec 4); a hotel it lists is still no stop", np2.tower === false && np2.hotel === true, np2);
  ok('a castle the encyclopedia says is private flats now is no stop, listed building or not (Netley Castle, Dec 4)', np2.home === true, np2);
  ok('a place a travel guide lists stays though its words say homes were made in it', np2.homeListed === false, np2);
  ok('a World Heritage university stays', np2.uniWH === false, np2);
  ok('a railway line or metro network is no stop (Marmaray, Dubai Metro, Dec 4)', np2.line === true && np2.metro === true, np2);
  ok('a funicular one rides for itself stays (Ascensor da Gloria)', np2.funi === false, np2);
  ok('a canal stays (the Grand Canal)', np2.canal === false, np2);
  ok('a skyscraper of offices a travel guide lists stays (The Shard); one no guide lists is still no stop', np2.shard === false && np2.offices === true, np2);
  ok('a village is no sight in a city list', !get('Fishing Village'));
  ok('a demolished building is no sight', !get('Demolished Gate'));
  ok('a world heritage listing of places kilometres apart is no stop of its own', !get('Historic Monuments of Testopolis'));
  ok('the places in that listing stay stops', !!get('North Temple') && !!get('South Temple'));
  ok('a bell tower beside its church is climbed on its own, not folded into the church', !!get('Bell Campanile'));
  ok("a travel-guide listing's museum takes its kind and a museum's visit length from the facts", (get('Musei Testolini') || {}).cat === 'Museum' && (get('Musei Testolini') || {}).min >= 90, get('Musei Testolini'));
  ok('a cistern named "Basilica" is no church: facts known but no kind of ours makes it a plain Sight', (get('Basilica Cistern') || {}).cat === 'Sight', get('Basilica Cistern'));
  ok('a world-famous sight of no kind of ours still gets a long visit, never a flat 40 minutes (Fable gap 11)', (get('Testopolis Sea Wall') || {}).min >= 90, get('Testopolis Sea Wall'));
  ok('a fort is called a castle or fort, never a palace', (get('Fort Testa') || {}).cat === 'Castle or fort', get('Fort Testa'));
  ok('a word the encyclopedia calls a term, not a place, is no stop (the Holy Land)', !get('Holy Testland'));
  ok('a peninsula or region is no stop', !get('Testland Peninsula'));
  ok('what the map calls a county, state or region is no stop', !get('Testshire'));
  ok('an old town that is also a region stays (the Old City of Jerusalem)', !!get('Old City of Testopolis'));
  ok('a holy place with thin data (Bethany) stays', !!get('Bethtest'));
  ok('a saint\'s name on a lift is no church ("Santa Justa Lift")', !!get('Santa Testa Lift') && get('Santa Testa Lift').cat !== 'Church', get('Santa Testa Lift'));
  ok('a travel-guide listing of a sight the guide already has, under its local name, is no second stop (Museo regionale / Regional Museum)', !get('Museo regionale di Testopolis') && sites.filter(s => /Regional Museum of Testopolis/i.test(s.name)).length === 1, sites.filter(s => /Testopolis/.test(s.name)));
  ok("a travel-guide listing shows the place's English name, whatever the listing's language (Palazzo Testi > Testi Palace)", !!get('Testi Palace') && !get('Palazzo Testi'), sites.filter(s => /Testi/.test(s.name)));
  { const loc = sites.filter(s => /Testkale|Plaj|Testesi|テスト/.test(s.local || '') || /Testkale|Plaj|Testesi|テスト/.test(s.name));
    ok('a place with no English name in any source is shown by what it is in English, its own name beneath; "Local sight" never alone, its own name with it (Kusadasi, Nov 23; George Town, Dec 1)', loc.length >= 2 && loc.every(s => s.local && (/^Local sight/.test(s.name) ? s.name === 'Local sight (' + s.local + ')' : !/Testkale|Plaj|Testesi|テスト/.test(s.name) && /^(Museum|Beach|[A-Z][a-z]+( or [a-z]+)?)$/.test(s.name))), loc.map(s => s.name + ' / ' + s.local));
    ok('a place known only by a name in another script and of no known kind is not offered (it could not be told apart)', !sites.some(s => /テスト/.test(s.local || s.name)), loc.map(s => s.name + ' / ' + s.local)); }
  ok('a chapel a museum\'s listing names as seen inside it is part of that museum visit, not its own stop (Sistine Chapel)', !get('Testine Chapel'), sites.map(s => s.name));
  ok('a fresco inside that chapel is no stop of its own either', !get('The Creation of Testam'));
  ok('the museum itself stays', !!get('Testican Museums'));
  ok('a church the museum\'s listing names as "opposite" stays its own stop', !!get('Church of San Testo'));
  ok('a place a museum\'s listing names only inside a longer name (a stadium tour package) stays its own stop', !!get('Camp Testou'));
  ok('a work of art held in a museum is seen inside that museum, not offered as a stop (Venus de Milo, Paris)', !get('Venus of Testos') && !!get('Grand Museum'), sites.filter(s => /Venus|Grand Museum/.test(s.name)).map(s => s.name));
  ok('a statue standing outdoors is still a stop', !!get('Little Test Maid'), sites.filter(s => /Maid/.test(s.name)).map(s => s.name));
  ok('a sight name starts with a capital letter (place de la Concorde, Paris)', !!get('Place de la Testcorde') && !get('place de la Testcorde'), sites.filter(s => /Testcorde/.test(s.name)).map(s => s.name));
  ok('no ", City" after a sight name in its own city (Hôtel de Ville, Paris)', !!get('Town Hall') && !get('Town Hall, Testopolis'), sites.filter(s => /Town Hall/.test(s.name)).map(s => s.name));
  ok('a heritage listing of three or more listed works close together is no stop of its own; its works stay (Thessaloniki)', !get('Byzantine monuments of Testonica') && !!get('Testonica Rotunda'), sites.filter(s => /Testonica/.test(s.name)).map(s => s.name));
  // Day trips (Kusadasi, Nov 24): an inscription is no place to go; two day trips 1.5 km apart are one outing; a price
  // shows only where a source gives it (no AI guess, no "Free" when nothing is known).
  { const far = (n, id, dx, dy, more) => Object.assign({ id, name: n, minutes: 180, far: true, category: 'Day trip', famousFix: true, fame: 30 }, at(dx, dy), more || {});
    const got = await pg.evaluate(a => { const c = { city: 'Testopolis', country: 'Testland', sites: [], farther: JSON.parse(JSON.stringify(a.far)), starts: {}, restaurants: [] };
      window.__kairouteSourceSights(c, a.src); return c.farther.map(s => s.name); }, { src: { area: 'Testopolis', center: C, stops: [], far: [
      { name: 'Testilos epitaph', wd: 'Q950', sl: 40, kinds: ['creative-work'], km: 50 }, { name: 'Testyma', wd: 'Q951', sl: 45, kinds: ['archaeological', 'temple'], km: 52 }, { name: 'Testim', wd: 'Q952', sl: 30, kinds: ['settlement', 'admin-area'], km: 53 }] },
      far: [far('Testilos epitaph', 'ep-far', 40, 10, { wd: 'Q950', category: 'Ancient Site' }), far('Testyma', 'ty-far', 30, -50, { wd: 'Q951', fame: 45, category: 'Ancient Site' }), far('Testim', 'tm-far', 31, -50.5, { wd: 'Q952', category: 'Scenic Town' }), far('Test Lakes', 'tl-far', -40, 20)] });
    ok('an inscription or other object is no day trip (Seikilos epitaph, Kusadasi)', !got.includes('Testilos epitaph'), got);
    ok('two day trips within 3 km of each other are one outing, the better known kept (Didyma and Didim)', got.includes('Testyma') && !got.includes('Testim') && got.includes('Test Lakes'), got);
    const pr = await pg.evaluate(() => { const b = { builtin: true }; return [window.__kairoutePriceOf({ cost: 150, famousFix: true }, b), window.__kairoutePriceOf({ cost: 0, srcOnly: true }, b), window.__kairoutePriceOf({ cost: 40 }, b), window.__kairoutePriceOf({ cost: 0 }, b), window.__kairoutePriceOf({ cost: 20 }, { ai: true }), window.__kairoutePriceOf({ fee: 'free' }, {})]; });
    ok('a price shows only where a source gives it: none for an AI guess or an unknown, the written guide\'s price and "Free" kept', pr[0] === null && pr[1] === null && pr[2] === 40 && pr[3] === 0 && pr[4] === null && pr[5] === 0, pr); }
  // R-16 one story, one stop (Nov 24, Richard's Chania screenshot: the old-town walk's story on the synagogue's stop and
  // again on the walk's own stop). A story goes to the one sight it is about; a sight its walk stops at, close by, is on
  // that walk; a chapter's sight alone never gets the whole walk; a saved stop given a story before the rule gets it off.
  { const st = await pg.evaluate(() => { const K = window.__kairouteScripts; if (!K.STOP_SCRIPTS.some(x => x.id === 'test-walk'))
      K.STOP_SCRIPTS.push({ id: 'test-walk', v: 1, city: /Storyopolis/, site: /\b(old lanes|story synagogue)\b/i, title: 'Storyopolis Old Lanes', where: 'Storyopolis Old Lanes',
        parts: ['The fountain square', 'Story Synagogue', 'Kastro hill', 'Before you go'].map(name => ({ name, minutes: 1, stand: '', paras: ['x'] })) });
    const s = (id, name, lat, lng, more) => Object.assign({ id, name, lat, lng, minutes: 30 }, more || {});
    const a = { city: 'Storyopolis', sites: [s('syn', 'Story Synagogue', 40.0008, 20.0012), s('ol', 'Old Lanes of Storyopolis', 40, 20, { minutes: 60 }), s('k', 'Kastro', 40.002, 20.002), s('kf', 'Kastro', 40.05, 20.05), s('m', 'Town Museum', 40.001, 20.001)] };
    const b = { city: 'Storyopolis', sites: [s('syn', 'Story Synagogue', 40.0008, 20.0012, { scriptV: 'test-walk1', parts: [{ name: 'x' }, { name: 'y' }] })] };
    return { a: K.stops(a), b: K.stops(b), bParts: b.sites[0].parts || null }; });
    const g = (L, id) => L.find(x => x.id === id) || {};
    ok('a story goes to the one sight it is about, not to a sight its walk stops at (Chania old town and Etz Hayyim)', g(st.a, 'ol').story === 'test-walk1' && !g(st.a, 'syn').story && st.a.filter(x => x.story).length === 1, st.a);
    ok('a sight a story walk stops at, close by, is on that walk; one of the same name far away is not', JSON.stringify(g(st.a, 'syn').onWalk) === '["ol"]' && JSON.stringify(g(st.a, 'k').onWalk) === '["ol"]' && !g(st.a, 'kf').onWalk && !g(st.a, 'm').onWalk, st.a);
    ok('a chapter\'s sight alone never gets the whole walk, and a saved one that had it loses it', !st.b[0].story && !st.bParts, st.b); }
  // R-16 inside a bigger visit, whatever way a sight got on the list (Nov 28, Richard's Athens screenshot: the Erechtheion,
  // written in by an earlier AI guide, and the Theatre of Dionysus, a sight of the written guide, offered beside the
  // Acropolis). Every origin goes through the one end check; evidence only from the facts or the places' own words.
  { const W = (id, name, dx, dy, more) => Object.assign({ id, name, minutes: 30 }, at(dx, dy), more || {});
    // Names kept apart on purpose: no two share a first five letters, so a loose name match can't stand in for the rule.
    const city = { city: 'Mirathens', sites: [
      W('acro', 'Highrock and Virgin Temple', 5, 5, { category: 'Ancient site', minutes: 120, fame: 139, builtin: true, guide: 'You are climbing the hill. Pass through the Propylon of Daros, the grand gateway. Five originals are in the Highrock Museum below.', lookFor: ['The Theater of Bacchon and the Odeon of Lirius on the south slope below.', 'From the top, look down at the Stoa of Kallos outside the walls.'] }),
      W('ereq', 'Erekteon', 5.05, 5.03, { category: 'Archaeological Site', famousFix: true, wd: 'Q700', fame: 50, summary: 'An ancient temple on the Highrock dedicated to two gods.' }),
      W('prop', 'Propylon of Daros', 4.9, 5.0, { category: 'Ancient site', famousFix: true, fame: 22 }),
      W('theatre', 'Theatre of Bacchon', 5.1, 4.82, { category: 'Ancient theater', builtin: true }),
      W('nike', 'Shrine of Velnike', 4.93, 5.03, { category: 'Sight', famousFix: true, wd: 'Q701', fame: 43 }),
      W('stoa', 'Stoa of Kallos', 4.7, 4.85, { category: 'Ancient site', builtin: true }),
      W('amus', 'Highrock Museum', 5.2, 4.7, { category: 'Museum', minutes: 90, builtin: true }),
      W('areo', 'Ares Knoll (Mars Hill)', 4.75, 5.05, { category: 'Bible site', builtin: true, summary: 'A rocky hill northwest of the Highrock, where Paul spoke.' }),
      W('church', 'Church of Saint Zoe', 5.25, 5.1, { category: 'Church', builtin: true, summary: 'A small church near the Highrock.' }),
      W('far-temple', 'Temple of Orvieto', 7, 7, { category: 'Ancient site', summary: 'A temple on the Highrock of another town.' }),
      W('walls', 'Walls of Ragusa', -5, -5, { category: 'Castle or fort', minutes: 120, builtin: true, guide: 'Walk the whole circuit. Below you, the Cathedral of Saint Biagio stands in the old town.' }),
      W('cath', 'Cathedral of Saint Biagio', -5.1, -5.15, { category: 'Church', builtin: true, summary: 'The largest church within the Walls of Ragusa.' }) ] };
    const src = { area: 'Mirathens, Testland', stops: [Object.assign({ name: 'Highrock of Mirathens', wd: 'Q702', sl: 97, kinds: ['archaeological'], src: SRC }, at(5, 5)),
      Object.assign({ name: 'Shrine of Velnike', wd: 'Q701', sl: 43, kinds: ['building', 'temple'], partOf: ['Q702'], src: SRC }, at(4.93, 5.03))] };
    const r = await pg.evaluate(a => { const c = window.__kairouteFoldCity(a.city, a.src), noSrc = window.__kairouteFoldCity(a.city, null);
      const m = x => x.sites.map(s => s.name); return { names: m(c), noSrc: m(noSrc), acro: c.sites.find(s => s.id === 'acro') || {} }; }, { city, src });
    const has = n => r.names.includes(n);
    ok('a famous place an AI guide wrote in whose own words put it on a bigger visit ("an ancient temple on the Acropolis") is no sight of its own (Erechtheion, Richard Nov 28)', !has('Erekteon'), r.names);
    ok('a sight the bigger visit\'s own words name as one of its things is no sight of its own (the Propylaea)', !has('Propylon of Daros'), r.names);
    ok('a written guide\'s own sight its bigger visit names on its slope folds into that visit (Theatre of Dionysus; "Theater" spelt either way)', !has('Theatre of Bacchon'), r.names);
    ok('a part the encyclopedia files under the bigger place folds into it though the guide calls that place by another name (Acropolis of Athens = Acropolis and Parthenon; Temple of Athena Nike)', !has('Shrine of Velnike') && r.noSrc.includes('Shrine of Velnike'), { withSources: r.names, without: r.noSrc });
    ok('a place the visit\'s words put "outside the walls" stays its own stop', has('Stoa of Kallos'), r.names);
    ok('a museum the visit\'s words put "below" stays its own stop (Acropolis Museum)', has('Highrock Museum'), r.names);
    ok('a hill "northwest of" the bigger place stays its own stop (Areopagus)', has('Ares Knoll (Mars Hill)'), r.names);
    ok('a church "near" the bigger place stays its own stop', has('Church of Saint Zoe'), r.names);
    ok('a place whose words name the bigger place but stands far outside its grounds stays its own stop', has('Temple of Orvieto'), r.names);
    ok('a church in the old town a town\'s walls go round is no part of the walls\' visit (Dubrovnik, Kotor)', has('Cathedral of Saint Biagio') && has('Walls of Ragusa'), r.names);
    ok('the bigger visit itself stays, with what folded into it on its look-for list', has('Highrock and Virgin Temple') && ['Erekteon', 'Theatre of Bacchon'].every(n => (r.acro.lookFor || []).includes(n)), r.acro.lookFor);
    ok('a part standing apart in the grounds (the theatre down the slope) adds its time to the visit once; parts beside the top add none', r.acro.minutes === 150, r.acro.minutes);
    const again = await pg.evaluate(a => { const c1 = window.__kairouteFoldCity(a.city, a.src); return window.__kairouteFoldCity(c1, a.src).sites.find(s => s.id === 'acro').minutes; }, { city, src });
    ok('checking a folded list again adds no more time', again === 150, again); }
  const rel = await pg.evaluate(() => window.__kairoutePlaceRel({ name: 'Holstentor', lat: 53.8662, lng: 10.6797 }, { name: 'Holstentor', lat: 53.55, lng: 9.99 })[0]);
  ok('the same name 59 km apart is two places (Holstentor in Lubeck is not one near Hamburg)', rel !== 'same', rel);
  ok('a city\'s tram or transport system is no stop, whatever kinds it is filed under (Tram transport in Vienna, Dec 1)', !sites.some(s => /^Trams? (transport )?in Testopolis$/.test(s.name)), sites.filter(s => /Tram/.test(s.name)).map(s => s.name));
  ok('a transport museum stays a stop', !!get('Testopolis Transport Museum'), sites.filter(s => /Transport/.test(s.name)).map(s => s.name));
  // A saved guide's source sights opened later (R-15 and R-30, E82, Dec 4: "Carnival Corporation", "World Sailing" and
  // "UNESCO" planned as must-see stops on saved trips). Facts saved with a stop are read when the helper sends none; the
  // id names the encyclopedia entry when a stop was saved without it; the name rules apply with no facts at all.
  { const sv = (id, name, more) => Object.assign({ id, name, minutes: 40, category: 'Sight', srcOnly: true, mustSee: true }, at(0.9, -0.9), more || {});
    const saved = [sv('src-q900', 'Test Sailing', { wd: 'Q900', srcFacts: { kinds: ['organization'], area: false, gone: false } }),
      sv('src-q901', 'Testival Corporation'), sv('src-q902', 'TESTCO'), sv('src-q903', 'Old Test Bridge', { wd: 'Q903', srcFacts: { kinds: ['bridge', 'structure'], area: false, gone: false } }),
      sv('src-q904', 'Test Harbour Lighthouse'), sv('src-q905', 'Testley Castle', { wd: 'Q905', srcFacts: { kinds: ['castle', 'fortification', 'structure'], area: false, gone: false, home: true } })];
    const got = await pg.evaluate(a => { const c = { city: 'Testopolis', country: 'Testland', sites: JSON.parse(JSON.stringify(a.saved)), farther: [], starts: {}, restaurants: [] };
      window.__kairouteSourceSights(c, a.src); return c.sites.map(s => s.name); }, { saved, src: { area: 'Testopolis', center: C, stops: [{ name: 'TESTCO', wd: 'Q902', sl: 90, src: SRC.slice(1, 2), kinds: ['organization'], lat: C.lat, lng: C.lng }] } });
    ok('a saved stop whose saved facts say organisation leaves the list when the guide opens, with no facts sent (World Sailing, E82)', !got.includes('Test Sailing'), got);
    ok('a saved stop named as a company leaves the list with no facts at all (Carnival Corporation, E82)', !got.includes('Testival Corporation'), got);
    ok('a saved stop with no encyclopedia id of its own is matched by the id it was saved under (UNESCO, E82)', !got.includes('TESTCO'), got);
    ok('a saved stop whose saved facts say it is a home now leaves the list with no facts sent (Netley Castle, Dec 4)', !got.includes('Testley Castle'), got);
    ok('saved stops that are places stay (a bridge with its facts, a lighthouse with none)', got.includes('Old Test Bridge') && got.includes('Test Harbour Lighthouse'), got);
    const made = await pg.evaluate(a => { const c = { city: 'Testopolis', country: 'Testland', sites: [], farther: [], starts: {}, restaurants: [] }; window.__kairouteSourceSights(c, a.src);
      const s = c.sites.find(x => x.name === 'Grand Museum'); return s && s.srcFacts; }, { src: { area: 'Testopolis', center: C, stops } });
    ok('a source sight keeps the facts it was chosen on, so a saved guide can be checked offline', !!made && Array.isArray(made.kinds) && made.kinds.includes('museum'), made);
    // Dec 27 2026 (E172): a stop saved before its encyclopedia number was kept beside it ("src-q150933" only) takes its kind
    // and its facts once the sources answer: a stadium saved as a "Park or garden" by its name had stayed one.
    const old = await pg.evaluate(a => { const c = { city: 'Testopolis', country: 'Testland', sites: JSON.parse(JSON.stringify(a.saved)), farther: [], starts: {}, restaurants: [] };
      window.__kairouteSourceSights(c, a.src); return c.sites.map(s => ({ name: s.name, cat: s.category, min: s.minutes, wd: s.wd, facts: s.srcFacts || null })); },
      { saved: [sv('src-q960', 'Testparkstadion', { category: 'Park or garden' }), sv('src-q961', 'Testerstadt', { category: 'Sight' }), sv('src-q962', 'Testharmonie', { category: 'Sight' })],
        src: { area: 'Testopolis', center: C, stops: [Object.assign({ name: 'Testparkstadion', wd: 'Q960', sl: 54, src: ['Wikivoyage (German)', 'Wikidata (Wikipedia in many languages)'], kinds: ['building', 'sports-venue', 'stadium', 'structure'] }, at(0.9, -0.9)),
          Object.assign({ name: 'Testerstadt', wd: 'Q961', sl: 41, heritage: true, src: SRC, kinds: ['feature', 'region', 'settlement'] }, at(0.9, -0.9)),
          Object.assign({ name: 'Testharmonie', wd: 'Q962', sl: 41, src: ['Wikivoyage (English)', 'Wikidata (Wikipedia in many languages)'], kinds: ['building', 'business', 'concert-hall', 'feature', 'hotel', 'organization', 'structure'] }, at(0.9, -0.9))] } });
    const o = n => old.find(x => x.name === n) || {};
    ok('a stop saved without its encyclopedia number takes its kind from the facts its id names (a stadium saved as a "Park or garden", Hamburg, Dec 27)', o('Testparkstadion').cat === 'Stadium' && o('Testparkstadion').wd === 'Q960', old);
    ok('it keeps that number and the facts from then on (what it is, and who lists it)', !!o('Testparkstadion').facts && (o('Testparkstadion').facts.kinds || []).includes('stadium') && (o('Testparkstadion').facts.src || []).length === 2, o('Testparkstadion'));
    ok('a saved listed quarter and a saved concert hall with a hotel stay on the list when the sources answer (Hamburg, Dec 27)', o('Testerstadt').cat === 'Historic district' && !!o('Testharmonie').name, old);
    // Dec 29 2026 (E185): a sports ground is a must-see by its fame alone neither with the sources nor without them. A guide
    // saved before that rule kept the must-see the sources gave it then, so opened offline (or while the helper refuses) a
    // saved day opened at a football stadium: the must-see is taken off each time the guide is opened. A written guide's own
    // must-sees, an ancient stadium and every other must-see stay.
    const rk = await pg.evaluate(a => { const r = window.__kairouteRecheck({ c: { city: 'Testopolis', country: 'Testland', sites: JSON.parse(JSON.stringify(a)), farther: [], starts: {}, restaurants: [] } });
      return ((r.c && r.c.sites) || []).map(s => ({ name: s.name, must: !!s.mustSee })); },
      [sv('src-q970', 'Testopolis Stadium', { category: 'Stadium', fame: 2.1 }), sv('src-q971', 'Test Arena', { srcFacts: { kinds: ['arena', 'building'], area: false, gone: false } }),
        sv('src-q972', 'Ancient Test Stadium', { category: 'Ancient site', srcFacts: { kinds: ['stadium', 'archaeological'], area: false, gone: false } }),
        sv('src-q973', 'Test Fame Ground', { category: 'Stadium', srcOnly: false, famousFix: true }), sv('our-974', 'Our Test Stadium', { category: 'Stadium', srcOnly: false }),
        sv('src-q975', 'Testopolis Museum', { category: 'Museum' })]);
    const rm = n => (rk.find(x => x.name === n) || {}).must;
    ok('a saved guide\'s sports ground loses the must-see the sources gave it when the guide is opened with no sources, by its saved kind or its saved facts, and stays on the list (Split, Dec 29)', rm('Testopolis Stadium') === false && rm('Test Arena') === false && rk.length === 6, rk);
    ok('a famous place written in that is a sports ground loses its must-see the same way', rm('Test Fame Ground') === false, rk);
    ok('an ancient stadium, a written guide\'s own stadium and a must-see museum stay must-sees', rm('Ancient Test Stadium') === true && rm('Our Test Stadium') === true && rm('Testopolis Museum') === true, rk);
    // The same on every saved test trip's guides, as the app keeps them (the shared loader), opened as the app opens them.
    { const L = require('../client/saved-trip.cjs'); let was = 0, left = [];
      for (const name of L.savedNames(L.CORPUS)) { const cs = L.savedTrip(name).cities || {};
        const r = await pg.evaluate(a => { const sport = s => s && s.mustSee && (s.srcOnly || s.famousFix) && /stadium|arena|sports/i.test(s.category || '');
          const all = o => Object.values(o || {}).flatMap(c => ((c && c.sites) || []).concat((c && c.farther) || []));
          const before = all(a).filter(sport).length, out = window.__kairouteRecheck(JSON.parse(JSON.stringify(a)));
          return { before, left: all(out).filter(sport).map(s => s.name) }; }, cs);
        was += r.before; left = left.concat(r.left.map(n => `${name}: ${n}`)); }
      ok(`no saved test trip's guide keeps a sports ground as a must-see from the sources once it is opened (${was} saved so)`, !left.length, left); }
  }
  ok('no source sight is called "Church" unless it is one', !sites.some(s => s.cat === 'Church' && /mosque|synagogue|shrine|-ji|-taisha/i.test(s.name)));
  await b.close();
  console.log(fails.length ? 'FAILED:\n- ' + fails.join('\n- ') : '');
  console.log(`sight-rules-check: ${n - fails.length} passed, ${fails.length} failed`);
  process.exit(fails.length ? 1 : 0);
})();
