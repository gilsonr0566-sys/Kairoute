# Client feel test: 2027-01-02 15:49 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 684ea200-1798511602)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 12 problem(s): 11 SLOW, 1 DRIFT

## Problems

- SLOW (tablet, home): tapped "Open the example trip": 600 ms before anything showed (limit 500)
- SLOW (tablet, home): tapped "Open the example trip": the screen kept changing for 4188 ms (limit 2500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": 2152 ms before anything showed (limit 500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 7374 ms (limit 2500)
- SLOW (tablet, day0-arrival): tapped "day 1 (land Athens)": 696 ms before anything showed (limit 500)
- SLOW (tablet, day0-arrival): tapped "day 1 (land Athens)": the screen kept changing for 3485 ms (limit 2500)
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 2706 ms (limit 2500)
- SLOW (tablet, day4-embark): tapped "day 5 (port Heraklion)": the screen kept changing for 3288 ms (limit 2500)
- SLOW (tablet, day5-port): tapped "day 10 (sea At sea)": 680 ms before anything showed (limit 500)
- DRIFT (tablet, day1-before-choose): tapped "Choose sights": the screen was still changing 8 s later
- SLOW (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 5434 ms (limit 2500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": 1696 ms before anything showed (limit 500)

## Slowest taps

- tablet trip: "day 0 (arrival Athens)" 2152 ms
- tablet get-there-closed-day1: "day 5" 1696 ms
- tablet day0-arrival: "day 1 (land Athens)" 696 ms
- tablet day5-port: "day 10 (sea At sea)" 680 ms
- tablet home: "Open the example trip" 600 ms

## Not tested / notes

- tablet: [choose-sights-day1] 20 sights listed, 5 ticked
- tablet: [choose-sights-day1] not on screen to tap: tick philopappos (More nearby (3))
- tablet: [choose-sights-day1] not on screen to tap: untick philopappos
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
