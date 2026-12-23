# Client feel test: 2026-12-23 16:05 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build c0774259-1797988359)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 8 problem(s): 8 SLOW

## Problems

- SLOW (upright, home): tapped "Open the example trip": 544 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 4105 ms (limit 2500)
- SLOW (upright, day1-land): tapped "day 4 (embark Athens)": 616 ms before anything showed (limit 500)
- SLOW (upright, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 3093 ms (limit 2500)
- SLOW (upright, day1-before-choose): tapped "Choose sights": the screen kept changing for 3633 ms (limit 2500)
- SLOW (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 4177 ms (limit 2500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": 1160 ms before anything showed (limit 500)
- SLOW (upright, stop-open-day5): tapped "Get there": 1232 ms before anything showed (limit 500)

## Slowest taps

- upright stop-open-day5: "Get there" 1232 ms
- upright get-there-closed-day1: "day 5" 1160 ms
- upright day1-land: "day 4 (embark Athens)" 616 ms
- upright home: "Open the example trip" 544 ms
- upright tour-2: "tour step 2" 480 ms

## Not tested / notes

- upright: [choose-sights-day1] 27 sights listed, 6 ticked
- upright: [choose-sights-day1] not on screen to tap: tick monastiraki (More nearby (6))
- upright: [choose-sights-day1] not on screen to tap: untick monastiraki
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
