// The day's facts of a sight as the planner reads them (src/engine/95-plan.js rawDay and siteDay, on facts with the sun:
// R-58): its own hours that date, or its walled town's when it has none of its own; a sight with a door and no hours
// known has the hours assumed for it (E.ASSUME_OPEN to E.ASSUME_CLOSE, from 1:00 pm on a Sunday for a church), not
// confirmed. Read by the checks of what a day says of a sight's hours: tools/beta2/hours-said-check.cjs (R-61) and
// tools/beta2/said-beside-check.cjs (part j, R-62: a sight its hours keep out of the day is never told as a matter of time).
// E: the engine as it should be (a check never reads a planted copy's own facts); dd: the day, with the sun's hours
// (E.withDaylight) when its clock is known; s: the sight.
'use strict';
function factsOf(E, dd, s) {
  const gated = x => !!(x && (x.closed || (x.oh && x.oh.spans && x.oh.spans.length))), own = (dd.sites || {})[s.id] || null;
  const f = !gated(own) && s.town && gated((dd.sites || {})[s.town]) ? Object.assign({}, own, dd.sites[s.town]) : own;
  const known = !!(f && (f.closed || f.allDay || (f.oh && f.oh.spans && f.oh.spans.length)));
  if (E.needsHours(s) && !known) return { assumed: true, from: f && f.hours && f.hours.sundayAfternoon ? 13 * 60 : E.ASSUME_OPEN, to: E.ASSUME_CLOSE };
  return f || {};
}
// The hours those facts give it that day, as { spans, last } (hours assumed: their one span, no last entry), or null.
function hoursOf(f) {
  if (!f || f.closed) return null; if (f.assumed) return { spans: [[f.from, f.to]], last: null };
  return f.oh && f.oh.spans && f.oh.spans.length ? { spans: f.oh.spans, last: f.oh.last != null ? f.oh.last : null } : null;
}
module.exports = { factsOf, hoursOf };
