# Client feel test: 2027-01-02 15:57 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 684ea200-1798511602)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 12 problem(s): 11 SLOW, 1 DRIFT

## Problems

- SLOW (upright, home): tapped "Open the example trip": 1544 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 4842 ms (limit 2500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": 664 ms before anything showed (limit 500)
- SLOW (upright, day0-arrival): tapped "day 1 (land Athens)": 1504 ms before anything showed (limit 500)
- SLOW (upright, day0-arrival): tapped "day 1 (land Athens)": the screen kept changing for 3530 ms (limit 2500)
- SLOW (upright, day1-land): tapped "day 4 (embark Athens)": 808 ms before anything showed (limit 500)
- SLOW (upright, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 6333 ms (limit 2500)
- DRIFT (upright, day1-before-choose): tapped "Choose sights": the screen was still changing 8 s later
- SLOW (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 4368 ms (limit 2500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": 1424 ms before anything showed (limit 500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": the screen kept changing for 2983 ms (limit 2500)
- SLOW (upright, choose-sights-day5-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 2568 ms (limit 2500)

## Slowest taps

- upright home: "Open the example trip" 1544 ms
- upright day0-arrival: "day 1 (land Athens)" 1504 ms
- upright get-there-closed-day1: "day 5" 1424 ms
- upright day1-land: "day 4 (embark Athens)" 808 ms
- upright trip: "day 0 (arrival Athens)" 664 ms

## Not tested / notes

- upright: [choose-sights-day1] 20 sights listed, 5 ticked
- upright: [choose-sights-day1] not on screen to tap: tick philopappos (More nearby (3))
- upright: [choose-sights-day1] not on screen to tap: untick philopappos
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
