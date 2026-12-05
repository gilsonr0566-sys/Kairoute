# Rule links for commits made without a `Rule:` line

Every commit that changes `src/` or `worker/` after 2026-11-23 23:30 UTC names its rule in docs/qa/RULES.md with a
line `Rule: R-xx`. When a commit went in without one, or named the wrong rule, link it here instead (a row here replaces the commit's own line) (checked by tools/truth/rules-check.cjs).
One line per commit: the start of its sha (8 or more characters), the rule(s), and why.

| Commit | Rule | Why |
|---|---|---|
| 15af25af | R-25 | Position lookups use one grid index (E.nearby): the "Needs" box on Choose sights answered in 2.5 s on a phone |
| 69b4cc4f | R-06 | Sights across the water are known from the place file (Lokrum planned as a taxi when the map server was busy) |
| 34f686c4 | R-05 | Rides to the day's own fixed steps keep the full gap (no-timetable wait) |
| 19551ccc | R-05, R-12 | No-timetable wait: half the gap going out, the full gap toward a fixed end |
| dc8192f3 | R-13 | No meal while its place is shut, for every eat source, checked on screen too (the lunch thread called it CR-MEAL-OPEN) |
| 1aea1a0c | R-30 | Saved content re-checked on every open; its body's first "Rule:" line is the rule's wording, so the R-30 line further down wasn't read |
| c1634e76 | R-15, R-16 | Day trips: no objects, one outing per place, prices only from a source (rule named in the subject line only) |
| 97c80b30 | R-32 | Nothing pinned ever covers content (its commit line says R-30, the number it had before the registry gave R-30 to saved content) |
| 622451db | R-06 | Live day check tool only (ASK prints the helper's ride answers for chosen pairs): used to find E65; no app change |
| 30d789da | R-39 | Swap two days and remove a day (its commit line says R-38; R-38 went to the hotel address rule in PR #251) |
| 2a51ecc1 | R-41 | Ask every trip detail up front: its commit line says R-40, the number another thread had already taken; the rule is R-41 |
| 7037714d | R-28, R-42 | The page stays put when the thing pressed goes away; Fresh sights says when nothing changed: its commit line says R-40, the press rule's number before Get there took R-40 on the Beta 2 branch; the press rule is R-42 |
| 2922b2da | R-28, R-42 | Picking a lunch or dinner place no longer moves the page; Fresh sights note decided after the redraw: its commit line says R-40 for the same reason; the press rule is R-42 |
| e9685521 | R-46 | Guide judgments made at build time: the commit went in before the rule was written (added in the next commit) |
| 54926b9d | R-16 | A part of a place folded into a bigger visit follows it there (the subject names R-16/R-46, not in the "Rule: R-xx" form) |
| d69bcd96 | R-15 | Universities still teaching and rail lines are no stops; guide-listed places filed as businesses stay (app part went in with the probe commit) |
| 283cd94f | R-15 | Same rule: helper kinds for schools and rail lines, sight checks and planted bugs |
| 4b27b873 | R-14 | Progress score (PR 269, squash merge): its commits named no rule; its one app change is official opening hours for 30 more planned sights (stops never planned while shut) |
| 7ba2559f | R-17, R-28 | Simpler pages (PR 273, squash merge): the screen says each thing once and fits (strip tile, parts side by side, heads that wrap); its commits named no rule |
| e3ee8f35 | R-47 | Every free-time row on a ship, train or flight day names the leave-by (PR 274, squash merge): the rule is named in the subject line, not in the "Rule: R-xx" form |
