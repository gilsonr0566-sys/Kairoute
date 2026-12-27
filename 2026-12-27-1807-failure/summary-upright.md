# Client feel test: 2026-12-27 17:34 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 97cb543c-1798336731)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 7 problem(s): 7 SLOW

## Problems

- SLOW (upright, home): tapped "Open the example trip": 752 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 3074 ms (limit 2500)
- SLOW (upright, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 4114 ms (limit 2500)
- SLOW (upright, day1-before-choose): tapped "Choose sights": the screen kept changing for 4048 ms (limit 2500)
- SLOW (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 3607 ms (limit 2500)
- SLOW (upright, fit-box-day1): tapped "close the box": the screen kept changing for 2978 ms (limit 2500)
- SLOW (upright, day5-after-choose): tapped "open stop I understand": 1264 ms before anything showed (limit 500)

## Slowest taps

- upright day5-after-choose: "open stop I understand" 1264 ms
- upright home: "Open the example trip" 752 ms
- upright day1-land: "day 4 (embark Athens)" 440 ms
- upright day5-before-choose: "Choose sights" 352 ms
- upright guide-playing: "Start the tour" 280 ms

## Not tested / notes

- upright: [choose-sights-day1] 27 sights listed, 6 ticked
- upright: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- upright: [choose-sights-day1] not on screen to tap: untick src-q658339
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
