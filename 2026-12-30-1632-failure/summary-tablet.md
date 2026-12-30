# Client feel test: 2026-12-30 16:28 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 684ea200-1798511602)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 57 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 6 problem(s): 5 SLOW, 1 DRIFT

## Problems

- SLOW (tablet, home): tapped "Open the example trip": 1104 ms before anything showed (limit 500)
- SLOW (tablet, home): tapped "Open the example trip": the screen kept changing for 3102 ms (limit 2500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 4367 ms (limit 2500)
- SLOW (tablet, day1-before-choose): tapped "Choose sights": the screen kept changing for 3640 ms (limit 2500)
- DRIFT (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen was still changing 8 s later
- SLOW (tablet, guide-playing): tapped "Start the tour": 720 ms before anything showed (limit 500)

## Slowest taps

- tablet home: "Open the example trip" 1104 ms
- tablet guide-playing: "Start the tour" 720 ms
- tablet trip-again: "Day plan tab" 480 ms
- tablet get-there-closed-day1: "day 5" 376 ms
- tablet after-close-fit-box-day1: "Back to my day plan" 352 ms

## Not tested / notes

- tablet: [choose-sights-day1] 26 sights listed, 6 ticked
- tablet: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- tablet: [choose-sights-day1] not on screen to tap: untick src-q658339
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
