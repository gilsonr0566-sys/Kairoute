// Screen guard (Nov 22 2026, Richard: "what are all the ways the app can fail"; Rule #2, never cause a missed ship).
// After every render of a day plan, the plan's own text is read back through the screen rules (screen-rules.js), the
// same rules the release gate and the live tests use. If the screen fails a ship, train or flight rule (a stop past
// the LEAVE BY time, a ride back that doesn't fit, a free-time "leave by" after a later step), the day says so at the
// top, in plain words, and tells the traveler which time to trust: the earliest one shown. It never changes the plan
// and never hides it; it only refuses to let times that disagree look certain ("I don't know" principle, Nov 21).
// Everything it found is kept in window.__kairouteGuard for the checks.
// It reads the screen after each drawing of it: it wraps the drawing itself (renderNow), not render(), which puts off a
// redraw asked for while one is being drawn until that one is done (Dec 31, E213). A redraw put off this way has drawn
// nothing yet, so there is nothing to read; reading then would touch the screen while it is being drawn.
const renderNow_G0 = renderNow;
renderNow = function () { const r = renderNow_G0.apply(this, arguments); try { guardAfterRender(); } catch (e) {} return r; };
function guardAfterRender() {
  const v = document.getElementById("view"); if (!v) return;
  const old = v.querySelector(".guardnote"); if (old) old.remove();
  if (typeof view === "undefined" || view !== "plan" || typeof KScreenRules === "undefined") return;
  const d = typeof day === "function" ? day() : null; if (!d) return;
  const text = v.innerText, info = { type: d.type, date: d.date, leaveBy: ownLeaveBy(d, text) };
  const found = KScreenRules.rules(text, info);
  window.__kairouteGuard = { day: trip.active, found, info };
  const s1 = found.filter(f => f.sev === "S1"); if (!s1.length) return;
  const P = KScreenRules.parse(text, info), times = [P.leaveBy].concat(P.rows.map(r => r.until)).filter(t => t != null), first = times.length ? Math.min(...times) : null;
  const when = first == null ? "" : ` To be safe, leave by ${fmtClock(first)}, the earliest leave time on this page.`;
  v.insertAdjacentHTML("afterbegin", `<p class="banner warn guardnote" role="alert"><b>These times don't all agree.</b> ${esc(s1[0].msg)}.${when} Always check the time with your ship, train or airline.</p>`);
}
// On the day itself the countdown shows the time left from where the traveler is ("Leave in 4h 47m"), not the plan's
// leave-by: the day's rows are read against the plan's own one (the time shown before the day and named by every
// free-time row), so a day re-planned on the day is guarded too (Dec 27, E166). Null when there is no countdown on screen.
function ownLeaveBy(d, text) {
  if (!/^\s*(?:LEAVE IN|Go now)\s*$/m.test(text) || typeof alarmState !== "function" || typeof buildPlan !== "function") return null;
  try { const pl = buildPlan(d); if (!pl || pl.error || !pl.items || !pl.w || !pl.w.tail || !pl.w.tail.length) return null;
    const st = alarmState(d, pl, { before: true }); return st && Number.isFinite(st.leaveBy) && !st.nothingAway ? st.leaveBy : null; } catch (e) { return null; } }
function fmtClock(m) { m = Math.round(m); const h = Math.floor(m / 60) % 24, mi = String(m % 60).padStart(2, "0");
  try { if (typeof clockLabel === "function") return clockLabel(m); } catch (e) {}
  return (h % 12 || 12) + ":" + mi + (h < 12 ? " am" : " pm"); }
window.__kairouteGuardCheck = () => { guardAfterRender(); return window.__kairouteGuard; };
