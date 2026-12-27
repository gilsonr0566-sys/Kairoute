# Client feel test: 2026-12-27 15:38 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 97cb543c-1798336731)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 56 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 9 problem(s): 8 SLOW, 1 DRIFT

## Problems

- SLOW (tablet, home): tapped "Open the example trip": 1608 ms before anything showed (limit 500)
- SLOW (tablet, home): tapped "Open the example trip": the screen kept changing for 4771 ms (limit 2500)
- SLOW (tablet, day0-arrival): tapped "day 1 (land Athens)": 1400 ms before anything showed (limit 500)
- SLOW (tablet, day0-arrival): tapped "day 1 (land Athens)": the screen kept changing for 2946 ms (limit 2500)
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": 1544 ms before anything showed (limit 500)
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 2811 ms (limit 2500)
- SLOW (tablet, day1-before-choose): tapped "Choose sights": the screen kept changing for 3766 ms (limit 2500)
- DRIFT (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen was still changing 8 s later
- SLOW (tablet, day1-after-choose): tapped "open stop Metro M3, Syntagma to Evangeli": 1664 ms before anything showed (limit 500)

## Slowest taps

- tablet day1-after-choose: "open stop Metro M3, Syntagma to Evangeli" 1664 ms
- tablet home: "Open the example trip" 1608 ms
- tablet day1-land: "day 4 (embark Athens)" 1544 ms
- tablet day0-arrival: "day 1 (land Athens)" 1400 ms
- tablet after-close-fit-box-day1: "Back to my day plan" 328 ms

## Not tested / notes

- tablet: [choose-sights-day1] 26 sights listed, 6 ticked
- tablet: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- tablet: [choose-sights-day1] not on screen to tap: untick src-q658339
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
