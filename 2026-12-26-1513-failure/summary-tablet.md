# Client feel test: 2026-12-26 15:09 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 1c608e02-1798245591)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 8 problem(s): 8 SLOW

## Problems

- SLOW (tablet, home): tapped "Open the example trip": 1720 ms before anything showed (limit 500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 5065 ms (limit 2500)
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 3077 ms (limit 2500)
- SLOW (tablet, day10-sea): tapped "day 18 (departure Barcelona)": the screen kept changing for 4481 ms (limit 2500)
- SLOW (tablet, day1-before-choose): tapped "Choose sights": the screen kept changing for 3797 ms (limit 2500)
- SLOW (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 3858 ms (limit 2500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": 1240 ms before anything showed (limit 500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": the screen kept changing for 2886 ms (limit 2500)

## Slowest taps

- tablet home: "Open the example trip" 1720 ms
- tablet get-there-closed-day1: "day 5" 1240 ms
- tablet tour-4: "Exit tour" 328 ms
- tablet day0-arrival: "day 1 (land Athens)" 320 ms
- tablet after-close-fit-box-day5: "Back to my day plan" 272 ms

## Not tested / notes

- tablet: [choose-sights-day1] 27 sights listed, 6 ticked
- tablet: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- tablet: [choose-sights-day1] not on screen to tap: untick src-q658339
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
