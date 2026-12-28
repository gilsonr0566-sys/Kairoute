# Client feel test: 2026-12-28 19:25 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 97cb543c-1798336731)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 12 problem(s): 12 SLOW

## Problems

- SLOW (tablet, home): tapped "Open the example trip": 1656 ms before anything showed (limit 500)
- SLOW (tablet, home): tapped "Open the example trip": the screen kept changing for 5477 ms (limit 2500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": 608 ms before anything showed (limit 500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 3615 ms (limit 2500)
- SLOW (tablet, day0-arrival): tapped "day 1 (land Athens)": 1280 ms before anything showed (limit 500)
- SLOW (tablet, day0-arrival): tapped "day 1 (land Athens)": the screen kept changing for 3669 ms (limit 2500)
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": 560 ms before anything showed (limit 500)
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 5948 ms (limit 2500)
- SLOW (tablet, day1-before-choose): tapped "Choose sights": the screen kept changing for 3350 ms (limit 2500)
- SLOW (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 3808 ms (limit 2500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": 1320 ms before anything showed (limit 500)
- SLOW (tablet, tour-4): tapped "Exit tour": 560 ms before anything showed (limit 500)

## Slowest taps

- tablet home: "Open the example trip" 1656 ms
- tablet get-there-closed-day1: "day 5" 1320 ms
- tablet day0-arrival: "day 1 (land Athens)" 1280 ms
- tablet trip: "day 0 (arrival Athens)" 608 ms
- tablet day1-land: "day 4 (embark Athens)" 560 ms

## Not tested / notes

- tablet: [choose-sights-day1] 26 sights listed, 6 ticked
- tablet: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- tablet: [choose-sights-day1] not on screen to tap: untick src-q658339
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
