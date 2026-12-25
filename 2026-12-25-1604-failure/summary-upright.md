# Client feel test: 2026-12-25 16:01 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 57e75f7a-1798120405)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 5 problem(s): 5 SLOW

## Problems

- SLOW (upright, home): tapped "Open the example trip": 856 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 4034 ms (limit 2500)
- SLOW (upright, day1-before-choose): tapped "Choose sights": the screen kept changing for 3991 ms (limit 2500)
- SLOW (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 4201 ms (limit 2500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": 1632 ms before anything showed (limit 500)

## Slowest taps

- upright get-there-closed-day1: "day 5" 1632 ms
- upright home: "Open the example trip" 856 ms
- upright guide-playing: "Start the tour" 328 ms
- upright tour-4: "Exit tour" 264 ms
- upright tour-1: "tour step 1" 256 ms

## Not tested / notes

- upright: [choose-sights-day1] 27 sights listed, 6 ticked
- upright: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- upright: [choose-sights-day1] not on screen to tap: untick src-q658339
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
