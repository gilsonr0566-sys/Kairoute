// The parts of a reason that says a sight fits in the day's free time only with stops reached too late (R-62, E171,
// Dec 27 2026), so each limit said is read against the stop it is said of:
//   "fits in today's free time only <its own limit>, whatever the order"
//   "fits in today's free time only if A is reached <A's limit>[, B is reached <B's limit> ... and C is reached ...]"
//     (kept apart by "; " and "; and " when a limit holds a comma of its own)
//   "fits in today's free time only <its own limit>, whatever the order, and only if A is reached <A's limit>[ ...]"
// ("that day's" for a sight moved to another day). Each stop is found by its name as said (the part of its name before a
// comma) followed by " is reached ", never by splitting at "and": a limit can hold one ("as its opening hours are not
// confirmed and it is planned only between 9:00 am and 5:00 pm").
// names: [[name as said, the sight], ...], the sights of the day. Returns null when the text holds no such reason, else
// { own: the words of the sight's own limit ('' when it names other stops only), stops: [{ name, site, text }] in the
// order said, unknown: the times " is reached " follows no name given (a stop the reason names that is not a sight of
// the day) }.
'use strict';
const HEAD = /fits in (?:today's|that day's) free time only /;
function lateParts(text, names) {
  // (a day's note ends the reason with a full stop, or with ". To fit it in: ..." and the ways to fit it: 95-plan.js)
  const t = String(text || '').replace(/\. To fit it in: [\s\S]*$/, '').replace(/\.$/, ''), h = HEAD.exec(t); if (!h) return null;
  const from = h.index + h[0].length, at = [], byLen = (names || []).filter(x => x && x[0]).slice().sort((a, b) => b[0].length - a[0].length);
  for (const [n, site] of byLen) { const key = n + ' is reached '; let i = t.indexOf(key, from);
    while (i >= 0) { if (!at.some(a => i < a.end && i + key.length > a.i)) at.push({ i, end: i + key.length, name: n, site }); i = t.indexOf(key, i + 1); } }
  at.sort((a, b) => a.i - b.i);
  const own = t.slice(from, at.length ? at[0].i : t.length).replace(/(?:^|,? and only )if $/, '').replace(/^if $/, '');
  const stops = at.map((a, k) => ({ name: a.name, site: a.site, text: t.slice(a.i, k + 1 < at.length ? at[k + 1].i : t.length).replace(/(?:;? and|[,;]) $/, '') }));
  const all = (t.slice(from).match(/ is reached /g) || []).length;
  return { own, stops, unknown: Math.max(0, all - at.length) };
}
module.exports = { lateParts };
