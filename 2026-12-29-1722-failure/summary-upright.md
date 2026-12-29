# Client feel test: 2026-12-29 17:08 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 684ea200-1798511602)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 12 problem(s): 11 SLOW, 1 DRIFT

## Problems

- SLOW (upright, open): tapped "coach Next": 1616 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 2842 ms (limit 2500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": 2104 ms before anything showed (limit 500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 3568 ms (limit 2500)
- SLOW (upright, day0-arrival): tapped "day 1 (land Athens)": 544 ms before anything showed (limit 500)
- DRIFT (upright, day1-before-choose): tapped "Choose sights": the screen was still changing 8 s later
- SLOW (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 5533 ms (limit 2500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": 1784 ms before anything showed (limit 500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": the screen kept changing for 3890 ms (limit 2500)
- SLOW (upright, choose-sights-day5-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 2972 ms (limit 2500)
- SLOW (upright, offline-open): tapped "Continue trip": 3080 ms before anything showed (limit 500)
- SLOW (upright, offline-open): tapped "Continue trip": the screen kept changing for 7237 ms (limit 2500)

## Slowest taps

- upright offline-open: "Continue trip" 3080 ms
- upright trip: "day 0 (arrival Athens)" 2104 ms
- upright get-there-closed-day1: "day 5" 1784 ms
- upright open: "coach Next" 1616 ms
- upright day0-arrival: "day 1 (land Athens)" 544 ms

## Not tested / notes

- upright: [choose-sights-day1] 20 sights listed, 5 ticked
- upright: [choose-sights-day1] not on screen to tap: tick philopappos (More nearby (3))
- upright: [choose-sights-day1] not on screen to tap: untick philopappos
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
