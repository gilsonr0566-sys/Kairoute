# Client feel test: 2026-12-28 19:26 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 97cb543c-1798336731)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 57 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 8 problem(s): 6 SLOW, 1 COVERED, 1 DEAD

## Problems

- SLOW (upright, home): tapped "Open the example trip": 1344 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 6889 ms (limit 2500)
- SLOW (upright, day1-land): tapped "day 4 (embark Athens)": 640 ms before anything showed (limit 500)
- SLOW (upright, day1-before-choose): tapped "Choose sights": the screen kept changing for 4110 ms (limit 2500)
- COVERED (upright, choose-sights-day1): "untick roman-agora" is covered by div.cshead where a finger would tap it, even in the middle of the screen
- DEAD (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)" and nothing on the screen changed
- SLOW (upright, get-there-closed-day1): tapped "day 5": the screen kept changing for 3126 ms (limit 2500)
- SLOW (upright, choose-sights-day5-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 2805 ms (limit 2500)

## Slowest taps

- upright home: "Open the example trip" 1344 ms
- upright day1-land: "day 4 (embark Athens)" 640 ms
- upright get-there-closed-day1: "day 5" 488 ms
- upright choose-sights-day5: "filter Local favorites" 464 ms
- upright guide-playing: "Start the tour" 304 ms

## Not tested / notes

- upright: [choose-sights-day1] 26 sights listed, 6 ticked
- upright: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- upright: [choose-sights-day1] not on screen to tap: untick src-q658339
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
