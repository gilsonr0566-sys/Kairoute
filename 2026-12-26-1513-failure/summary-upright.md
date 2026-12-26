# Client feel test: 2026-12-26 15:11 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 1c608e02-1798245591)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 10 problem(s): 10 SLOW

## Problems

- SLOW (upright, open): tapped "coach Next": 1816 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": 1768 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 6815 ms (limit 2500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": 608 ms before anything showed (limit 500)
- SLOW (upright, day1-land): tapped "day 4 (embark Athens)": 776 ms before anything showed (limit 500)
- SLOW (upright, day1-before-choose): tapped "Choose sights": the screen kept changing for 5186 ms (limit 2500)
- SLOW (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 4394 ms (limit 2500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": 1816 ms before anything showed (limit 500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": the screen kept changing for 3747 ms (limit 2500)
- SLOW (upright, tour-4): tapped "Exit tour": 800 ms before anything showed (limit 500)

## Slowest taps

- upright open: "coach Next" 1816 ms
- upright get-there-closed-day1: "day 5" 1816 ms
- upright home: "Open the example trip" 1768 ms
- upright tour-4: "Exit tour" 800 ms
- upright day1-land: "day 4 (embark Athens)" 776 ms

## Not tested / notes

- upright: [choose-sights-day1] 26 sights listed, 6 ticked
- upright: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- upright: [choose-sights-day1] not on screen to tap: untick src-q658339
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
