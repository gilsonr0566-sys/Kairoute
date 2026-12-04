// Home-now check (Dec 4, rule R-15): the helper's homeNow() reads a place's English encyclopedia opening lines and says
// whether it is a private home or flats today. Real opening lines (read Dec 4 from en.wikipedia.org on a GitHub run)
// plus made-up edges; then the same rule with its words planted wrong must fail here.
// Run: node tools/places/home-now-check.cjs
'use strict';
const fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', '..', 'worker', 'worker.js'), 'utf8');
const grab = (from, to) => { const a = src.indexOf(from), b = src.indexOf(to, a); if (a < 0 || b < 0) throw new Error('homeNow not found in worker.js'); return src.slice(a, b); };
const code = grab('const HOME_NOW = ', '// Where a sight is when its sources disagree:');
const load = c => new Function(c + '; return homeNow;')();
const CASES = [
  // Real opening lines
  ['Netley Castle (flats today)', true, "It was decommissioned during the English Civil War and by 1743 it was overgrown and in ruins. In the 19th century the property was gradually converted into a private house, being extended in a Gothic style, complete with octagonal towers. Between 1939 and 1998 it was used as a nursing home, until the high costs of maintenance led to its closure. Following an archaeological survey, it was then converted into nine residential flats. It is protected under UK law as a Grade II* listed building."],
  ['Casa Milà (a museum, once a home)', false, "It was the last private residence designed by architect Antoni Gaudí and was built between 1906 and 1912."],
  ['Buckingham Palace (once private ownership)', false, "Originally known as Buckingham House, the building at the core of today's palace was a large townhouse built for the Duke of Buckingham and Normanby in 1703 on a site that had been in private ownership for at least 150 years."],
  ['Musée Jacquemart-André (a private museum)', false, "'Jacquemart-André Museum') is a private museum located at 158 Boulevard Haussmann in the 8th arrondissement of Paris. The museum was created from the private home of Édouard André and Nélie Jacquemart."],
  ["Ca' Foscari (a university, a private house's courtyard)", false, "Ca' Foscari's external courtyard is the biggest courtyard of a private house after that of the Doge's Palace."],
  // Made-up edges
  ['flats once, a museum now', false, 'The castle was converted into apartments in 1890. Since 1975 it has housed the town museum.'],
  ['flats, but open to the public on heritage days', false, 'The palace was divided into flats in 1950. Its gardens are open to the public in summer.'],
  ['is now private flats', true, 'The old mill is now private flats and cannot be entered.'],
  ['now contains flats', true, 'The former barracks now contains 40 flats.'],
  ['converted into a hotel (not a home)', false, 'The manor was converted into a hotel in 2001.'],
  ['nothing said', false, 'A fortified tower built in 1350 on the harbour wall.'],
  ['no text at all', false, ''],
];
const run = f => CASES.filter(([, want, t]) => f(t) !== want).map(([n, want]) => n + ' (wanted ' + want + ')');
const fails = run(load(code));
// Planted: the "still open" words ignored, and the home words gone; each must break at least one case.
const plants = [['still-open words ignored', code.replace('&& !STILL_OPEN.test(text)', '')], ['home words never match', code.replace('const HOME_NOW = /', 'const HOME_NOW = /(?!)')]];
const missed = plants.filter(([, c]) => c === code || !run(load(c)).length).map(([n]) => n);
console.log(fails.length ? 'FAILED:\n- ' + fails.join('\n- ') : '');
console.log(`home-now-check: ${CASES.length - fails.length} passed, ${fails.length} failed; planted ${plants.length - missed.length} of ${plants.length} caught${missed.length ? ' (MISSED: ' + missed.join(', ') + ')' : ''}`);
process.exit(fails.length || missed.length ? 1 : 0);
