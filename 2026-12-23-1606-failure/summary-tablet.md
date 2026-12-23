# Client feel test: 2026-12-23 16:02 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build c0774259-1797988359)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 3 problem(s): 3 SLOW

## Problems

- SLOW (tablet, home): tapped "Open the example trip": the screen kept changing for 4032 ms (limit 2500)
- SLOW (tablet, day0-arrival): tapped "day 1 (land Athens)": 952 ms before anything showed (limit 500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": 1120 ms before anything showed (limit 500)

## Slowest taps

- tablet get-there-closed-day1: "day 5" 1120 ms
- tablet day0-arrival: "day 1 (land Athens)" 952 ms
- tablet choose-sights-day5: "filter Must-sees" 400 ms
- tablet tour-3: "tour step 3" 320 ms
- tablet tour-4: "Exit tour" 280 ms

## Not tested / notes

- tablet: [choose-sights-day1] 27 sights listed, 6 ticked
- tablet: [choose-sights-day1] not on screen to tap: tick monastiraki (More nearby (6))
- tablet: [choose-sights-day1] not on screen to tap: untick monastiraki
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
