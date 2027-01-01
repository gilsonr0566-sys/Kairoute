# Risk register and test map (Beta 2, Nov 23 2026)

This maps Richard's QA package (KAI-QA-003 test catalog, risk register template) onto the checks that really exist. It
says plainly what is **NOT TESTED** yet. A row moves only when a check exists and has been seen to fail on the bug it
guards (a planted defect, or the old code).

## Risk register

| Risk | Impact | Controls in the app | Tests | Gap / next action |
|---|---|---|---|---|
| R-001 Wrong or unverified return ride | Critical | Boats only on confirmed sailings; "not confirmed" said; ride source on each option | Screen rules (checked ride back); ride accuracy hourly; nightly planned rides vs timetables | Ferries with no open timetable can only be said "not confirmed" (E8) |
| R-002 Back after the hard time, shown as safe | Critical | One leave-by (95-plan); the in-app guard | Independent check (gone, reach, leaveby); planted defects (5 of 7 are this risk); screen rules; odd trips | Small-hours departure read as the next night, never asked (E9, open) |
| R-003 Stale opening hours or timetables | High | One hours reader, 161 official sights, holidays 2026-28 | hours-test; screen "closed on" backed by hours | Recheck hours by Oct 2027; no freshness date shown per fact yet |
| R-004 Legend or disputed claim said as fact | High | Stories from build time with a fact-check gate, sources shown | Story fact-check (factcheck.json) | Not part of the release gate |
| R-005 Trip lost when the signal drops | High | Own offline store | Screen gate C (no signal), D (older saved trips) | Save interrupted mid-write: NOT TESTED |
| R-006 Time zone or clock-change error | High | Plans in local time | Screen gate B (Chicago, Tokyo, Athens phones); odd trips on clock-change dates | A trip crossing a clock change on screen: partly |
| R-007 Outside text run as code or as instructions | High | AI off; text escaped | inject-check; ai-honesty-check | None known |
| R-008 Walking or access need ignored | High | "Walks little" pace | Odd trips (walk); stress | Step-free routes: NOT TESTED (no data source) |
| R-009 A sight that isn't one (gone, a stadium, an office) | Medium | Wikidata kinds and "gone" from the helper | sight-rules-check (gate); sight audit (on demand) | The audit doesn't run on a schedule (E5, E6) |
| R-010 The gate itself not running or not finishing | High | Parallel gate, release report, NOT TESTED blocks | The report job | Tracked in every release report since Nov 23 (last 10 runs, part times; spec v2 T6) |

## Test catalog vs checks

Legend: **Gate** = blocks a release. **Nightly** = reported each night. **Weekly** = the Fable outside test. **Manual** =
a person checks it. **NOT TESTED** = nothing checks it yet.

| Package area | Covered by | Level |
|---|---|---|
| PLAN-001..003 basic plans, empty day | engine-test, flow-check, odd trips (emptied days) | Gate |
| PLAN-004 zero time, PLAN-019 conflicts | odd trips (short calls, too-tight hops say so) | Gate |
| PLAN-008/009 closed day, closes during visit | hours-test, screen "closed on"; odd-screen (every "closed on <date>" on an odd day shown, and every Choose sights card that says a sight can't be visited, is read against the planner's facts for that day, E214) | Gate |
| PLAN-010/011/012 pins, own order, removals | odd trips (own order, unticked), flow-check ticks | Gate |
| PLAN-013 duplicates | odd trips `twice`, screen rule "sight once" | Gate |
| PLAN-015 same input, same plan | screen gate B/C (time zone, offline give the same plan) | Gate |
| PLAN-016/017/018 time zone, overnight, clock change | screen gate B; odd trips (after-midnight calls, clock-change dates) | Gate, partly |
| PLAN-020 replan after a delay | live countdown re-plans from where the traveler is; on-the-day check (gate part 5c, Dec 28, E178): the example trip's 11 ship, train and flight days re-planned from the first stop mid-day, 20 min before the leave-by and 5 min before the time to be back: the planner makes it, it keeps the time to be back, names what it left out, passes the day's readings (the guard included), Undo puts it back; 5 planted bugs. Re-plan check (gate part 2c, Dec 29, T12, E180): every saved and odd trip re-planned from every stop and lunch, 15, 45 and 90 min late, made as the app makes it (the engine's one copy of the re-plan, the day planned alone), each re-planned day read by the independent check (the side of the water the traveler is on, the day's end back on the town's side) and the re-plan's own rules (nothing before the re-plan, it starts where the traveler is, no stop done planned again and none added, the time to be back kept, a plan too late for it goes straight back and says so); 7 planted bugs. Re-plan by the phone's position (gate part 5d, Dec 29, E184): on the first shore day of the example trip and of every saved trip with two stops 300 m or more apart, at phone size, the phone's position and clock set on the day's own plan: staying through a visit and walking on, the app opened on the way, opened 16 min into a long visit, walking past a stop stayed at: no re-plan by itself, nothing said of being behind; asked for there, no finished visit planned again; staying 20 min past the plan's time to leave: one re-plan by itself, about 20 min behind, the time to be back kept; 5 planted bugs. Re-plan from a spot chosen on the card (gate part 5f, Dec 31, E209): on one ship, train or flight day of every test trip (the first with three places or more, else two), its first place chosen while the plan has the traveler two places on: the countdown after the re-plan counts from it; 2 planted bugs | Gate. **NOT TESTED:** the odd trips' re-plans in the app itself (the engine only; the app on the example trip); a re-plan by the phone's position on a day with one stop ashore (the saved boat days: checked by hand on Dec 29, not by a check); a re-plan from a spot chosen that is a stop along the way (no test trip's plan has one) |
| SAFE-001..003 deadline and buffer | independent check; planted defects | Gate |
| SAFE-004/005/006 missing or unverified return | screen rules (checked ride back, "not confirmed") | Gate |
| SAFE-011/012 guard bypass, plan changed after the guard | screen guard on every render; flow-check after taps | Gate |
| SAFE-014 clock mismatch | screen gate B | Gate |
| TRANS-001..006 ride kinds and steps | engine-test, leaks (never slower than walking), screen rules | Gate |
| TRANS-003/004/005 timetables for bus, train, ferry | ride accuracy (hourly), planned rides (nightly) | Nightly |
| TRANS-012/013/014 helper timeout, 429, partial answer | noai-trips, water-wait-check, live dry runs | Gate, partly |
| PORT-001..015 ship days | screen rules (ship rules), odd trips (tender, overnight, after midnight), independent check | Gate |
| PORT-015 "will I make the ship?" never a guarantee | dayplan-check (words) | Gate |
| AI-001..020 guide content | AI is off at runtime; stories are checked at build time | AI-runtime cases **NOT TESTED** (AI off by Richard's rule) |
| UI-001..020 screens | first-run, dayplan, gate-ask, no-signal, tap-check, 5 screen sizes; typed-keep-check (what a traveler is typing stays through a redraw they did not cause, with the keyboard, in each text field of the Trip page, Guide, Journal, Day plan, Choose sights and every Settings section; 2 planted bugs, R-28); fold-keep-check (a fold tapped open stays open through a redraw: the Journal's trip cost tapped while the page is busy and while its title fills in, and each fold on the Trip page, Guide, Journal, Day plans and Choose sights; and a piece of a screen drawn again on its own: the trip steps' "Your days", the won't-fit box's own list, each fold drawn again from its template; and of folds that share a title only the one tapped open is open after a redraw; 5 planted bugs, R-28, E215, E216, E217) | Gate; screen-reader and keyboard: **NOT TESTED**; typing while a redraw comes on fields not on those screens (the day plan's own forms opened by a tap): **NOT TESTED** |
| UI: every control pressed (R-42) | press-all (real touch on every control and field of every screen, and on what each press reveals), press-proof (9 planted broken buttons); try-again-check (the storybook's Try again with its book maker not answering, then answering; 3 planted bugs); on-the-day check (the countdown's open panel on every screen: the page standing still under it, the panel scrolled to its end by a finger; 2 planted bugs) | Gate part 12 (first open and the example trip, phone, two presses deep); part 8 (Try again); part 5c (the countdown's panel, phone and tablet); every trip, tablet, four deep and the live app with real lookups: nightly. The Try again of the guide's writing and of the memory video, with their failure made on purpose: **NOT TESTED**. The map itself (pan, pinch, pins), drag to reorder, the phone's Back key and system pickers (date wheel, share sheet, camera, print): **NOT TESTED** by this check |
| DATA-001..004 saved trips | screen gate D (last two published builds); trip-copy-check | Gate |
| DATA-002 interrupted save | none | **NOT TESTED** |
| SEC-002 secrets in code | static-check | Gate |
| SEC-003/004 outside text | inject-check | Gate |
| REL-001..006 sources down, slow, stale | noai-trips (every source refused), water-wait-check | Gate, partly; stale cache: **NOT TESTED** |
| Performance | odd trips `slow` (plan time), flow-check tap times, open-speed check (the app reopening at a phone's speed, R-25) | Gate; a day's first plan at a phone's speed: **NOT TESTED** (E208) |
| Mutation testing | tools/truth/mutants.cjs (7 planted defects) | Gate |
