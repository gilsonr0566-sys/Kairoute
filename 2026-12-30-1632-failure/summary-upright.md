# Client feel test: 2026-12-30 16:30 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 684ea200-1798511602)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 56 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 8 problem(s): 7 SLOW, 1 DRIFT

## Problems

- SLOW (upright, home): tapped "Open the example trip": 1496 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 3947 ms (limit 2500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": 952 ms before anything showed (limit 500)
- SLOW (upright, day0-arrival): tapped "day 1 (land Athens)": 1272 ms before anything showed (limit 500)
- SLOW (upright, day0-arrival): tapped "day 1 (land Athens)": the screen kept changing for 3342 ms (limit 2500)
- SLOW (upright, day1-before-choose): tapped "Choose sights": the screen kept changing for 3528 ms (limit 2500)
- DRIFT (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen was still changing 8 s later
- SLOW (upright, tour-4): tapped "Exit tour": 1200 ms before anything showed (limit 500)

## Slowest taps

- upright home: "Open the example trip" 1496 ms
- upright day0-arrival: "day 1 (land Athens)" 1272 ms
- upright tour-4: "Exit tour" 1200 ms
- upright trip: "day 0 (arrival Athens)" 952 ms
- upright day1-land: "day 4 (embark Athens)" 488 ms

## Not tested / notes

- upright: [choose-sights-day1] 26 sights listed, 6 ticked
- upright: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- upright: [choose-sights-day1] not on screen to tap: untick src-q658339
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] could not reach: play a story
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
