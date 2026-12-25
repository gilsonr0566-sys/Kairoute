# Client feel test: 2026-12-25 16:00 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 57e75f7a-1798120405)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 9 problem(s): 8 SLOW, 1 DRIFT

## Problems

- SLOW (tablet, home): tapped "Open the example trip": 2512 ms before anything showed (limit 500)
- DRIFT (tablet, home): tapped "Open the example trip": the screen was still changing 8 s later
- SLOW (tablet, day1-land): tapped "day 4 (embark Athens)": 968 ms before anything showed (limit 500)
- SLOW (tablet, day1-before-choose): tapped "Choose sights": the screen kept changing for 4758 ms (limit 2500)
- SLOW (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 4926 ms (limit 2500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": 1832 ms before anything showed (limit 500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": the screen kept changing for 4025 ms (limit 2500)
- SLOW (tablet, guide-playing): tapped "Start the tour": 2168 ms before anything showed (limit 500)
- SLOW (tablet, guide-playing): tapped "Start the tour": the screen kept changing for 3521 ms (limit 2500)

## Slowest taps

- tablet home: "Open the example trip" 2512 ms
- tablet guide-playing: "Start the tour" 2168 ms
- tablet get-there-closed-day1: "day 5" 1832 ms
- tablet day1-land: "day 4 (embark Athens)" 968 ms
- tablet after-close-fit-box-day1: "Back to my day plan" 408 ms

## Not tested / notes

- tablet: [choose-sights-day1] 27 sights listed, 6 ticked
- tablet: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- tablet: [choose-sights-day1] not on screen to tap: untick src-q658339
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
