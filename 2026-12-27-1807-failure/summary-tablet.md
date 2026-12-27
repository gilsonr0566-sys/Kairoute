# Client feel test: 2026-12-27 17:54 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 97cb543c-1798336731)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 12 problem(s): 12 SLOW

## Problems

- SLOW (tablet, open): tapped "coach Next": 1312 ms before anything showed (limit 500)
- SLOW (tablet, open): tapped "coach Next": the screen kept changing for 2685 ms (limit 2500)
- SLOW (tablet, home): tapped "Open the example trip": 2280 ms before anything showed (limit 500)
- SLOW (tablet, home): tapped "Open the example trip": the screen kept changing for 5677 ms (limit 2500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": 1520 ms before anything showed (limit 500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 2635 ms (limit 2500)
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": 600 ms before anything showed (limit 500)
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 6442 ms (limit 2500)
- SLOW (tablet, day1-before-choose): tapped "Choose sights": the screen kept changing for 7168 ms (limit 2500)
- SLOW (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 6042 ms (limit 2500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": 1816 ms before anything showed (limit 500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": the screen kept changing for 3760 ms (limit 2500)

## Slowest taps

- tablet home: "Open the example trip" 2280 ms
- tablet get-there-closed-day1: "day 5" 1816 ms
- tablet trip: "day 0 (arrival Athens)" 1520 ms
- tablet open: "coach Next" 1312 ms
- tablet day1-land: "day 4 (embark Athens)" 600 ms

## Not tested / notes

- tablet: [choose-sights-day1] 27 sights listed, 6 ticked
- tablet: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- tablet: [choose-sights-day1] not on screen to tap: untick src-q658339
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
