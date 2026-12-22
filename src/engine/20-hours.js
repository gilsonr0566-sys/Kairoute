// Beta 2 engine, part 2: opening hours. One check that every stop passes, picks, optional stops, day trips alike
// (lesson 13: closed sights were checked in some steps and not others). Hours come already read for the day's date
// in the facts (spans of open minutes, and the last entry when listed); no hours known means no hours limit.
(function (E) {
  // How a visit starting at t for len minutes fits the hours: minutes to wait for opening, minutes past the latest
  // sensible arrival (the listed last entry, and never so late that the visit runs past closing).
  E.hoursFit = (oh, t, len) => {
    if (!oh || !oh.spans || !oh.spans.length) return { wait: 0, late: 0 };
    // The whole visit fits before closing (Nov 19 review: a 2-hour museum could be entered 45 minutes before it closed),
    // and entry is by the last entry when one is listed.
    // (worked out in line, the same sums: planning time, Nov 23)
    const last = oh.last, need = Math.max(15, len || 0), spans = oh.spans;
    for (let i = 0; i < spans.length; i++) { const a = spans[i][0], b = spans[i][1];
      const dead = Math.min(last != null && last <= b ? last : Infinity, b - need);
      if (t <= dead) { const wait = Math.max(0, a - t); return t + wait <= dead ? { wait, late: 0, open: a, close: b } : { wait: 0, late: t + wait - dead, open: a, close: b }; }
    }
    const a = spans[spans.length - 1][0], b = spans[spans.length - 1][1]; return { wait: 0, late: t - Math.min(last != null && last <= b ? last : Infinity, b - need), open: a, close: b };
  };
  // R-61: a sight's hours are said only as the day's facts have them (R-18). A stop reached too late misses one limit,
  // and the words name that one: its last entry only when one is listed for the date and is the limit missed; else its
  // closing, by which the whole visit ends; hours not known for the date are the hours assumed for it (95-plan.js),
  // said as not confirmed, with those hours; a place out in nature, the sun (R-58). (Dec 22, 342 test trips: 533 of 560
  // "after its last entry" were of sights with no last entry listed, 289 of them with no hours known at all.)
  // sd: the sight's facts for the day as the planner reads them; t, len: when the stop is reached and its visit.
  E.lateLimit = (sd, t, len) => {
    const oh = sd && sd.oh; if (!oh || !oh.spans || !oh.spans.length) return null;
    if (sd.daylight) return { kind: "dark", at: sd.daylight.set };
    if (sd.assumed) return { kind: "assumed", from: oh.spans[0][0], to: oh.spans[oh.spans.length - 1][1] };
    const f = E.hoursFit(oh, t, len); if (!(f.late > 0)) return null;
    return oh.last != null && oh.last <= f.close && oh.last <= f.close - Math.max(15, len || 0) ? { kind: "last", at: oh.last } : { kind: "close", at: f.close };
  };
  // The limit in words, after "would arrive" or "is reached": pre (how late, "45 min") before it, or post ("12 min") after it.
  E.lateSaid = (lim, pre, post) => { const p = pre ? pre + " " : "", n = post ? " (" + post + " late)" : "";
    if (!lim) return p + "too late for its opening hours" + n;
    if (lim.kind === "dark") return p + "too late to see it before dark" + n;
    if (lim.kind === "last") return p + "after its last entry at " + E.clock(lim.at) + n;
    if (lim.kind === "close") return p + "too late to see it before it closes at " + E.clock(lim.at) + n;
    return p + "too late to see it by " + E.clock(lim.to) + n + ", as its opening hours are not confirmed and it is planned only between " + E.clock(lim.from) + " and " + E.clock(lim.to); };
  // A stop not open yet when the day reaches it, said after its name ("opens at 4:00 pm"): hours not known, as the hour it
  // is planned from, not confirmed; a place out in nature, sunrise (R-58).
  E.opensSaid = (sd, t) => sd && sd.daylight ? "is seen in daylight from sunrise at " + E.clock(sd.daylight.rise)
    : sd && sd.assumed ? "is planned from " + E.clock(t) + " (its opening hours are not confirmed)" : "opens at " + E.clock(t);
  // Can't be visited on this day at all: closed that date, or open only outside the day's window (under 30 minutes of overlap).
  E.closedForDay = (siteDay, win, minutes) => {
    if (!siteDay) return false; if (siteDay.closed) return true;
    const oh = siteDay.oh; if (!oh || !oh.spans || !oh.spans.length || !win || !(win.endBy > win.start)) return false;
    const need = Math.min(30, minutes || 30);
    return !oh.spans.some(([a, b]) => Math.min(b, win.endBy) - Math.max(a, win.start) >= need);
  };
})(KEngine);
