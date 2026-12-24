// The country of a test trip's place, as the page reads it for the place's public holidays (live.js hoursCtx: the
// city's own country, the destination the traveler typed, then the city's name). A saved trip keeps neither of the first
// two, and "Barcelona" or "Naples" alone names no country, so a sight's hours that say what it does on a public holiday
// ("PH 14:00-17:00") could never be read for a date in the tests (E136, Dec 24 2026: the Gothic Quarter & Cathedral
// and the Prado read "not confirmed" in the tests on days the app knows them). Here: the built-in guides' own country
// (src/data.js, src/cities*.js, the app's data), and for a place whose guide the app makes as it goes, the country its
// odd trips name it by (tools/beta2/odd-trips.cjs) where its place file's name doesn't say ("Vienna, Austria" does).
// placeCountry(src, key, name) -> texts for E.countryOf, best first (none when nothing names the country).
'use strict';
const fs = require('fs'), path = require('path');
const keyOf = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// (the places with test trips whose names name no country and that no built-in guide holds)
const OWN = [[/^paris\b/, 'France'], [/^prague\b/, 'Czechia'], [/^corpus christi\b/, 'United States']];
const memo = new Map();
function guideCountries(src) { if (memo.has(src)) return memo.get(src); const m = new Map();
  try { for (const f of fs.readdirSync(src).filter(f => /^(data|cities\d*)\.js$/.test(f)).sort()) { const t = fs.readFileSync(path.join(src, f), 'utf8'), re = /\bcity: "([^"]+)",\s*country: "([^"]+)"/g; let x;
    while ((x = re.exec(t))) if (!m.has(keyOf(x[1]))) m.set(keyOf(x[1]), x[2]); } } catch (e) {}
  memo.set(src, m); return m; }
module.exports = (src, key, name) => { const g = guideCountries(src), k = keyOf(key), n = keyOf(name), own = OWN.find(([re]) => re.test(k) || re.test(n));
  return [g.get(k) || g.get(n), own && own[1]].filter(Boolean); };
module.exports.keyOf = keyOf;
