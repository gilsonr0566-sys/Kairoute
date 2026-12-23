// Beta 2 engine, part 6a: a stay of several days in one place is split into areas first, and each day takes its own
// area (city-stay dry run: "earliest day it fits" filled day 1 with sights from all over town and left the last days
// empty). Each day gets a share of the sights in proportion to its free time, and sights go to the nearest day's area that
// still has room. A sight the traveler picked for a day goes to that day and moves nothing else: the areas are the same
// whatever is picked, so one tick on one day never re-plans another day (R-21, Dec 13). A sight left over
// after its own day is planned may still be used by a later day. Pure and order-free: ties break by id.
(function (E) {
  // days: [{ i, free (minutes), wishes: [sights] }]. sights: the place's sights as they are with nothing picked (with
  // worth, lat, lng, minutes). canSee(i, s), when given: day i's own time holds a visit to s in its hours (R-56: an
  // arrival evening was given only sights shut by then, and planned nothing beside a palace and a museum open till 7
  // and 8 pm). home: where the stay's days start. Returns Map(sight id -> day index).
  // A short day of a stay (an arrival evening, a leaving morning): under E.SHORT_DAY of the stay's longest day. Its area
  // starts at the stay's door (below), and the sights the app picks for it on its own are each worth their walk
  // (95-plan.js, autoPicks: the door rule).
  E.SHORT_DAY = 0.6;
  E.SHORT_APART = 1; // km between the seeds of two short days of one stay
  E.shortDays = days => { const most = Math.max(0, ...days.map(d => d.free)); return new Set(days.length < 2 ? [] : days.filter(d => d.free < E.SHORT_DAY * most).map(d => d.i)); };
  // Minutes to walk a straight-line distance at an easy pace (4.5 km/h, the streets 1.3 times the straight line): the
  // yardstick for the way a sight adds to a short day, never a ride's time.
  E.walkedMin = km => km * 1.3 / 4.5 * 60;
  E.splitAreas = (days, sights, canSee, home) => {
    const sees = (i, s) => !canSee || canSee(i, s), most = Math.max(...days.map(d => d.free));
    const out = new Map();
    const list = sights.filter(s => E.fin(s.lat) && E.fin(s.lng)).slice().sort((a, b) => (b.worth || 0) - (a.worth || 0) || E.byId(a, b));
    if (days.length < 2 || !list.length) return out;
    const totalFree = days.reduce((a, d) => a + Math.max(30, d.free), 0);
    const totalMin = list.reduce((a, s) => a + (s.minutes || 30) + 12, 0);
    // Seeds: for each day (most free time first), the good sight farthest from every seed so far (the best sight when
    // there is none yet). Never from the traveler's picks: a day's picks used to be its seed, and every other day was
    // spread out again around them, so taking over the app's own list for one day in Istanbul (the same sights, now the
    // traveler's) sent the other day across the Bosphorus and left Hagia Sophia and Topkapı on no day at all; on 34 of 69
    // app-picked test days one tick changed another day.
    const seeds = new Map(), shortSeeds = [];
    const good = list.slice(0, Math.max(1, Math.ceil(list.length / 2)));
    days.slice().sort((a, b) => b.free - a.free || a.i - b.i).forEach(d => {
      const have = [...seeds.values()];
      let best = null, bestD = -1;
      // A day's seed is a sight it can see in its own time (any good sight when it can see none). A short day (an arrival
      // evening, a leaving morning: under 0.6 of the stay's longest) has no time for a far corner of town: its seed is the
      // good sight it can see nearest where the stay starts its days, not yet a seed. Two short days never share the
      // doorstep (Dec 18): a later one's seed is at least E.SHORT_APART from every short day's seed so far, when it can see
      // one there. Seeded 150 m apart, the example trip's arrival evening and leaving morning split the sights around the
      // hotel between them by a few metres either way: each got a ring of sights in every direction, the square at the
      // door went to the leaving morning, and the arrival evening was sent north and west to the minor ones.
      const mine = good.filter(s => sees(d.i, s)), from = mine.length ? mine : good;
      if (home && E.fin(home.lat) && d.free < E.SHORT_DAY * most) { const byHome = (a, b) => E.hav(home, a) - E.hav(home, b) || E.byId(a, b), open = from.filter(s => !have.some(p => p.lat === s.lat && p.lng === s.lng));
        const near = open.filter(s => shortSeeds.every(p => E.hav(p, s) >= E.SHORT_APART)).sort(byHome)[0] || open.sort(byHome)[0];
        if (near) { seeds.set(d.i, { lat: near.lat, lng: near.lng }); shortSeeds.push(near); return; } }
      for (const s of from) { const dist = have.length ? Math.min(...have.map(p => E.hav(p, s))) : 0; if (dist > bestD + 1e-9) { best = s; bestD = dist; } }
      seeds.set(d.i, { lat: best.lat, lng: best.lng });
    });
    // Each day's room: its share of all the sights' minutes, plus a little slack, so no day takes everything.
    const room = new Map(days.map(d => [d.i, totalMin * Math.max(30, d.free) / totalFree * 1.15]));
    for (const s of list) {
      const k = String(s.id), cost = (s.minutes || 30) + 12;
      const order = days.map(d => ({ i: d.i, dist: E.hav(seeds.get(d.i), s) })).sort((a, b) => a.dist - b.dist || a.i - b.i);
      // The nearest day that can see it and has room; else the nearest that can see it; else as before.
      const day = (order.find(o => sees(o.i, s) && room.get(o.i) >= cost) || order.find(o => sees(o.i, s)) || order.find(o => room.get(o.i) >= cost) || order[0]).i;
      out.set(k, day); room.set(day, room.get(day) - cost);
    }
    // Then the traveler's picks, each to its own day: a pick takes no room from the sights around it, so every sight
    // nobody picked stays in the area it had.
    days.forEach(d => d.wishes.forEach(s => out.set(String(s.id), d.i)));
    return out;
  };
})(KEngine);
// A day trip on a stay of several days (Hamburg dry run: the app should find the best town nearby by its own rule).
// The best farther sight, with the farther sights within a short walk of it, earns a whole day when what it gives is
// worth more than the city sights the stay would lose by giving up that day. days: [{ i, free, wishes }] (a day with
// wishes is never taken; the planner asks with none, so the day out is the same whatever is picked, and plans it only
// on a day still its own: R-21). city, far: sights with worth. ride(s): minutes one way from the stay.
// Returns { day, ids } or null.
(function (E) {
  const fill = (sights, room) => { let used = 0, w = 0; for (const s of sights) { const c = (s.minutes || 30) + 12; if (used + c <= room) { used += c; w += s.worth || 0; } } return w; };
  E.pickDayTrip = (days, city, far, ride, near) => {
    const open = days.filter(d => !d.wishes.length);
    if (days.length < 2 || !open.length || !far.length) return null;
    const best = city.slice().sort((a, b) => (b.worth || 0) - (a.worth || 0) || E.byId(a, b));
    const share = d => Math.max(0, d.free) * 0.75, all = days.reduce((a, d) => a + share(d), 0);
    const day = open.slice().sort((a, b) => b.free - a.free || b.i - a.i)[0];
    // A new place is worth more than more of the same: once the stay still keeps two full days in the city, the city
    // sights a day out would cost count for half.
    const lost = (fill(best, all) - fill(best, all - share(day))) * (days.length >= 3 ? 0.5 : 1);
    let top = null;
    // A day out goes to a place (a town, a big site), never to one sight inside a town: that town's sights come along
    // in its group.
    for (const f of far.filter(s => !s.town).sort((a, b) => (b.worth || 0) - (a.worth || 0) || E.byId(a, b))) {
      const group = far.filter(s => s === f || E.hav(f, s) <= near).sort((a, b) => (b.worth || 0) - (a.worth || 0) || E.byId(a, b));
      const room = day.free * 0.85 - 2 * ride(f);
      if (room < (f.minutes || 60)) continue;
      // A day out includes eating there: each place the guide names for a tasting or local specialty adds to it (up to 3).
      const food = Math.min(3, (f.foodDrink || []).filter(x => x.special).length) * 10;
      const gain = fill(group, room) + food;
      if (!top || gain > top.gain) top = { gain, group };
    }
    if (!top || top.gain <= lost) return null;
    return { day: day.i, ids: top.group.map(s => String(s.id)) };
  };
})(KEngine);
