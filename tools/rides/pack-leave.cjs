// R-54 (E121): the leave-by reading of tools/rides/pack-check.cjs, in a file of its own so that the check can plant
// copies of it with the reading broken and read its made-up days (table) through them.
'use strict';
const AT = '2026-12-10';
const hm = m => { m = Math.round(m); const h = Math.floor(m / 60) % 24; return `${h % 12 || 12}:${String(m % 60).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const same = (p, q) => p && q && p.lat === q.lat && p.lng === q.lng;
const lastRide = ep => { const r = (ep && ep.items || []).filter(x => x.t === 'ride'); return r.length ? r[r.length - 1] : null; };
// The last ride back of a day planned with shipped trains, read against the same ride with no answer at all (la, the
// last ride of the same day planned with none, between the same two places). The extra time for the ship, train or plane
// belongs to the day's whole way back: every ride after the day's farthest stop or meal from where it ends, and it sits on
// the last ride (90-timeline.js). So the last ride's time is its own time and that day's extra (wayBack), and a day that
// ends from the same place by another way back carries another extra: the leave-by is held to the ride with no shipped
// timetable on THIS day, worked out here on its own way back with the ship rule's extra (E.slackFor) from the ride with no
// answer at all (its own time, the extra of the day it came from taken off). Where the way back is the same, also to the
// no-answer day's very leave-by, as before (Dec 22, E121: a day of a stay used a shipped train, so the leaving day got
// other stops; its last ride back was the ride with no answer, with its own way back's 20 min extra, and the reading took
// the 30 min extra of the other day's way back as the ride's).
const wayBackOf = (E, ep) => { const it = ep.items || [], end = it[it.length - 1]; if (!end || !E.fin(end.lat) || !E.fin(end.lng)) return null; let far = -1, fd = -1;
  it.forEach((x, k) => { if ((x.t === 'stop' || x.t === 'meal') && E.fin(x.lat) && E.fin(x.lng)) { const d = E.hav(end, x); if (d > fd) { fd = d; far = k; } } });
  return it.slice(far + 1).filter(x => x.t === 'ride'); };
function lastBack(E, tag, ep, ea, out) {
  const lr = lastRide(ep), la = lastRide(ea), onTrain = !!(lr.ans && lr.ans.pack), wb = wayBackOf(E, ep), wa = wayBackOf(E, ea);
  if (!wb || !wa || wb[wb.length - 1] !== lr || wa[wa.length - 1] !== la) { out.fails.push(`${tag}: the day's way back could not be read (no end on the map)`); return; }
  out.lastSame++; if (onTrain) out.lastTrain++;
  const own = x => x.min - (x.wayBack || 0), sl = (la.slack || 0) - (la.wayBack || 0), others = wb.slice(0, -1), has = others.reduce((a, x) => a + (x.slack || 0), 0);
  // (a boat ride is shown in parts, the walk to and from its pier among them, and the whole boat ride counts: a walk counts
  // only when it is a walk of its own)
  const rideMin = x => (x.mode === 'walk' && !x.pierName ? 0 : x.min || 0);
  const base = others.reduce((a, x) => a + rideMin(x), 0) - has + (la.mode === 'walk' ? 0 : own(la)) - sl, cap = own(la) + Math.max(0, E.slackFor(base) - has - sl);
  const sameWay = wb.length === wa.length && wb.every((x, k) => same(x.from, wa[k].from) && same(x.to, wa[k].to)); if (sameWay) out.lastWay++; else out.lastOther++;
  // Not on the shipped train: then it is the ride with no answer at all, to the word, with this day's own extra for its way back.
  if (!onTrain && (lr.kind !== la.kind || own(lr) !== own(la) || (lr.note || '') !== (la.note || ''))) out.fails.push(`${tag}: the last ride back is not on the shipped train, and is not the ride with no answer at all either (${lr.how}, ${own(lr)} min before the extra for the way back, "${String(lr.note || '').slice(0, 90)}"; with no answer ${la.how}, ${own(la)} min)`);
  else if (!onTrain && lr.min !== cap) out.fails.push(`${tag}: the last ride back has ${lr.min - own(lr)} min extra for the way back, not the ${cap - own(lr)} min the ship rule gives this day's way back (${others.length + 1} rides from its farthest place)`);
  if (lr.min < cap) out.fails.push(`${tag}: with a shipped train the leave-by for the last ride back is ${hm(ep.endBy - lr.min)}, later than ${hm(ep.endBy - cap)} for the ride with no answer at all on this day's own way back (${lr.how}, ${lr.min} min; ${la.how}, ${cap} min)`);
  for (const o of lr.options || []) if (o.ans && o.ans.pack && o.min < cap) out.fails.push(`${tag}: the last ride back offers a shipped train with a leave-by of ${hm(ep.endBy - o.min)}, later than ${hm(ep.endBy - cap)} for the ride with no answer at all on this day's own way back`);
  if (!sameWay) return;
  // The same way back as the day with no answer: its very leave-by.
  if (!onTrain && lr.min !== la.min) out.fails.push(`${tag}: by the same way back, the last ride back is not the ride with no answer at all (${lr.how}, ${lr.min} min; with no answer ${la.how}, ${la.min} min)`);
  if (lr.min < la.min) out.fails.push(`${tag}: with a shipped train the leave-by for the last ride back is ${hm(ep.endBy - lr.min)}, later than ${hm(ea.endBy - la.min)} with no answer at all (${lr.how}, ${lr.min} min; ${la.how}, ${la.min} min)`);
  for (const o of lr.options || []) if (o.ans && o.ans.pack && o.min < la.min) out.fails.push(`${tag}: the last ride back offers a shipped train with a leave-by of ${hm(ep.endBy - o.min)}, later than ${hm(ea.endBy - la.min)} with no answer at all`);
}
// 2-3 TABLE: the leave-by reading itself, on made-up days ending at a station (a stop on the way, a far stop, another far
// stop, bags, then the last ride back: a 14 min taxi). Day A goes back from its farthest stop by both far stops (30 + 49
// + 14 min of rides: the ship rule gives 30 min extra); day B by the shorter way (55 + 14 min: 20 min extra). Each row is
// a day planned with shipped trains read against a day planned with none, and must fail, or pass, as it says.
function table(E) {
  const P = (lat, lng) => ({ lat, lng }), H = P(40, 3), S1 = P(40.01, 3.01), F1 = P(40.2, 3.2), F2 = P(40.15, 3.15), BG = P(40.001, 3.001), END = P(40.005, 3.005);
  const ride = (a, z, min, more) => Object.assign({ t: 'ride', mode: 'ride', kind: 'taxi', how: 'Taxi or car', min, from: a, to: z }, more || {});
  const at = (t, p) => Object.assign({ t }, p), endBy = 1394;
  const day = (order, ways, last) => { const it = [at('start', H)]; let prev = H; order.forEach((p, k) => { const w = ways[k]; (typeof w === 'function' ? w(prev, p) : [ride(prev, p, w)]).forEach(x => it.push(x)); it.push(at(p === BG ? 'fixed' : 'stop', p)); prev = p; }); it.push(last(prev)); it.push(at('end', END)); return { items: it, endBy }; };
  const taxi = (min, wayBack) => p => ride(p, END, min, { slack: wayBack, wayBack });
  const train = min => p => ride(p, END, min, { mode: 'transit', kind: 'train', how: 'Train R1', ans: { pack: AT } });
  const A = (last = taxi(44, 30)) => day([S1, F1, F2, BG], [10, 40, 30, 49], last), B = (last = taxi(34, 20)) => day([S1, F2, F1, BG], [10, 35, 30, 55], last);
  // Day C goes back from its far stop by boat, shown in parts: the walk to the pier (9 min) and the boat (108 min), 131 min
  // of rides with the taxi: 40 min extra (without the walk it would be 35).
  const boat = (a, z) => [ride(a, a, 9, { mode: 'walk', kind: 'walk', how: 'Walk to the ferry', pierName: 'Pier' }), ride(a, z, 108, { mode: 'boat', kind: 'ferry', how: 'Boat', pierName: 'Pier' })];
  const C = (last = taxi(54, 40)) => day([S1, F1, BG], [10, 40, boat], last);
  const rows = [
    ['the same day, the ride with no answer', A(), A(), false],
    ['the same way back, the last ride back shorter with nothing shipped', A(taxi(40, 26)), A(), true],
    ['the same way back, a shipped train back leaving later than the ride with no answer', A(train(40)), A(), true],
    ['the same way back, a shipped train back leaving in time', A(train(50)), A(), false],
    ['another way back, the ride with no answer with that way\'s own extra (E121)', B(), A(), false],
    ['another way back, the extra of the other way back', B(taxi(44, 30)), A(), true],
    ['another way back, less extra than that way back is given', B(taxi(30, 16)), A(), true],
    ['another way back, a shipped train back leaving later than the ride with no answer on that way back', B(train(30)), A(), true],
    ['another way back, a shipped train back leaving in time', B(train(36)), A(), false],
    ['a boat ride on the way back, its walk to the pier part of the boat ride', C(), C(), false],
    ['a boat ride on the way back, the extra as if its walk to the pier were a walk of its own', C(taxi(49, 35)), C(), true],
    ['another way back, a ride of another kind with nothing shipped', B(p => ride(p, END, 34, { mode: 'walk', kind: 'walk', how: 'Walk', slack: 20, wayBack: 20 })), A(), true],
  ];
  const fails = [];
  for (const [what, ep, ea, bad] of rows) { const o = { fails: [], lastSame: 0, lastTrain: 0, lastWay: 0, lastOther: 0 }; lastBack(E, what, ep, ea, o);
    if (!!o.fails.length !== bad) fails.push(`the leave-by reading: ${what}: ${bad ? 'found nothing' : 'failed it: ' + o.fails[0]}`); }
  return { fails, rows: rows.length };
}
module.exports = { lastBack, table, wayBackOf };
