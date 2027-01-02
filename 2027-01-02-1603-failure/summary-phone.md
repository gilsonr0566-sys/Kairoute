# Client feel test: 2027-01-02 16:03 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 684ea200-1798511602)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 14 problem(s): 13 SLOW, 1 DRIFT

## Problems

- SLOW (phone, open): tapped "coach Next": 1896 ms before anything showed (limit 500)
- SLOW (phone, open): tapped "coach Next": the screen kept changing for 4745 ms (limit 2500)
- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 3843 ms (limit 2500)
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": 2000 ms before anything showed (limit 500)
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 5561 ms (limit 2500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": 736 ms before anything showed (limit 500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 7624 ms (limit 2500)
- DRIFT (phone, day1-before-choose): tapped "Choose sights": the screen was still changing 8 s later
- SLOW (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": 1406 ms before anything showed (limit 500)
- SLOW (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 5586 ms (limit 2500)
- SLOW (phone, get-there-closed-day1): tapped "day 5": 1840 ms before anything showed (limit 500)
- SLOW (phone, get-there-closed-day1): tapped "day 5": the screen kept changing for 3800 ms (limit 2500)
- SLOW (phone, offline-open): tapped "Continue trip": 2464 ms before anything showed (limit 500)
- SLOW (phone, offline-open): tapped "Continue trip": the screen kept changing for 5718 ms (limit 2500)

## Slowest taps

- phone offline-open: "Continue trip" 2464 ms
- phone trip: "day 0 (arrival Athens)" 2000 ms
- phone open: "coach Next" 1896 ms
- phone get-there-closed-day1: "day 5" 1840 ms
- phone day1-land: "day 4 (embark Athens)" 736 ms

## Not tested / notes

- phone: [choose-sights-day1] 20 sights listed, 5 ticked
- phone: [choose-sights-day1] not on screen to tap: tick philopappos (More nearby (3))
- phone: [choose-sights-day1] not on screen to tap: untick philopappos
- phone: [choose-sights-day5] 7 sights listed, 7 ticked
- phone: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
