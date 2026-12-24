# Client feel test: 2026-12-24 15:59 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 57e75f7a-1798120405)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 57 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 10 problem(s): 10 SLOW

## Problems

- SLOW (upright, open): tapped "coach Next": 1592 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": 2336 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 9326 ms (limit 2500)
- SLOW (upright, day1-land): tapped "day 4 (embark Athens)": 784 ms before anything showed (limit 500)
- SLOW (upright, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 5491 ms (limit 2500)
- SLOW (upright, day1-before-choose): tapped "Choose sights": the screen kept changing for 2583 ms (limit 2500)
- SLOW (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 6083 ms (limit 2500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": 2120 ms before anything showed (limit 500)
- SLOW (upright, guide-playing): tapped "Start the tour": 2512 ms before anything showed (limit 500)
- SLOW (upright, guide-playing): tapped "Start the tour": the screen kept changing for 2959 ms (limit 2500)

## Slowest taps

- upright guide-playing: "Start the tour" 2512 ms
- upright home: "Open the example trip" 2336 ms
- upright get-there-closed-day1: "day 5" 2120 ms
- upright open: "coach Next" 1592 ms
- upright day1-land: "day 4 (embark Athens)" 784 ms

## Not tested / notes

- upright: [choose-sights-day1] 27 sights listed, 6 ticked
- upright: [choose-sights-day1] not on screen to tap: tick monastiraki (More nearby (6))
- upright: [choose-sights-day1] not on screen to tap: untick monastiraki
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
