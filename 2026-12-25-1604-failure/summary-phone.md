# Client feel test: 2026-12-25 16:04 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 57e75f7a-1798120405)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 56 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 9 problem(s): 7 SLOW, 1 COVERED, 1 DRIFT

## Problems

- SLOW (phone, home): tapped "Open the example trip": 544 ms before anything showed (limit 500)
- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 3381 ms (limit 2500)
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 3040 ms (limit 2500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": 840 ms before anything showed (limit 500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 6032 ms (limit 2500)
- SLOW (phone, day10-sea): tapped "day 18 (departure Barcelona)": the screen kept changing for 3315 ms (limit 2500)
- SLOW (phone, day1-before-choose): tapped "Choose sights": the screen kept changing for 2909 ms (limit 2500)
- COVERED (phone, choose-sights-day1): "untick roman-agora" is covered by #cardSheet where a finger would tap it, even in the middle of the screen
- DRIFT (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen was still changing 8 s later

## Slowest taps

- phone day1-land: "day 4 (embark Athens)" 840 ms
- phone home: "Open the example trip" 544 ms
- phone trip: "day 0 (arrival Athens)" 472 ms
- phone get-there-closed-day1: "day 5" 280 ms
- phone after-close-fit-box-day5: "Back to my day plan" 208 ms

## Not tested / notes

- phone: [choose-sights-day1] 27 sights listed, 6 ticked
- phone: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- phone: [choose-sights-day1] not on screen to tap: untick src-q658339
- phone: [choose-sights-day5] 7 sights listed, 7 ticked
- phone: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
