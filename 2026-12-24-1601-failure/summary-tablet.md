# Client feel test: 2026-12-24 15:57 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 57e75f7a-1798120405)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 57 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 8 problem(s): 8 SLOW

## Problems

- SLOW (tablet, home): tapped "Open the example trip": 680 ms before anything showed (limit 500)
- SLOW (tablet, home): tapped "Open the example trip": the screen kept changing for 4838 ms (limit 2500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 2926 ms (limit 2500)
- SLOW (tablet, day0-arrival): tapped "day 1 (land Athens)": 1832 ms before anything showed (limit 500)
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": 2088 ms before anything showed (limit 500)
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 3758 ms (limit 2500)
- SLOW (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 4707 ms (limit 2500)
- SLOW (tablet, choose-sights-day5-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 2719 ms (limit 2500)

## Slowest taps

- tablet day1-land: "day 4 (embark Athens)" 2088 ms
- tablet day0-arrival: "day 1 (land Athens)" 1832 ms
- tablet home: "Open the example trip" 680 ms
- tablet get-there-closed-day1: "day 5" 368 ms
- tablet stop-open-day5: "Get there" 368 ms

## Not tested / notes

- tablet: [choose-sights-day1] 27 sights listed, 6 ticked
- tablet: [choose-sights-day1] not on screen to tap: tick monastiraki (More nearby (6))
- tablet: [choose-sights-day1] not on screen to tap: untick monastiraki
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
