# Client feel test: 2026-12-31 16:43 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 684ea200-1798511602)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 11 problem(s): 11 SLOW

## Problems

- SLOW (upright, open): tapped "coach Next": 1192 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": 1760 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 3954 ms (limit 2500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": 1408 ms before anything showed (limit 500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 3665 ms (limit 2500)
- SLOW (upright, day0-arrival): tapped "day 1 (land Athens)": 560 ms before anything showed (limit 500)
- SLOW (upright, day1-before-choose): tapped "Choose sights": the screen kept changing for 5818 ms (limit 2500)
- SLOW (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 3791 ms (limit 2500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": 1592 ms before anything showed (limit 500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": the screen kept changing for 3109 ms (limit 2500)
- SLOW (upright, choose-sights-day5-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 2618 ms (limit 2500)

## Slowest taps

- upright home: "Open the example trip" 1760 ms
- upright get-there-closed-day1: "day 5" 1592 ms
- upright trip: "day 0 (arrival Athens)" 1408 ms
- upright open: "coach Next" 1192 ms
- upright day0-arrival: "day 1 (land Athens)" 560 ms

## Not tested / notes

- upright: [choose-sights-day1] 27 sights listed, 6 ticked
- upright: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- upright: [choose-sights-day1] not on screen to tap: untick src-q658339
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
