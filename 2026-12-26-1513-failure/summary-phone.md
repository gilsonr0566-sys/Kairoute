# Client feel test: 2026-12-26 15:13 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 1c608e02-1798245591)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 57 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 9 problem(s): 8 SLOW, 1 COVERED

## Problems

- SLOW (phone, home): tapped "Open the example trip": 600 ms before anything showed (limit 500)
- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 5898 ms (limit 2500)
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": 1336 ms before anything showed (limit 500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 4344 ms (limit 2500)
- SLOW (phone, day1-before-choose): tapped "Choose sights": the screen kept changing for 4315 ms (limit 2500)
- COVERED (phone, choose-sights-day1): "untick roman-agora" is covered by #cardSheet where a finger would tap it, even in the middle of the screen
- SLOW (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 3569 ms (limit 2500)
- SLOW (phone, get-there-closed-day1): tapped "day 5": 1184 ms before anything showed (limit 500)
- SLOW (phone, get-there-closed-day1): tapped "day 5": the screen kept changing for 2974 ms (limit 2500)

## Slowest taps

- phone trip: "day 0 (arrival Athens)" 1336 ms
- phone get-there-closed-day1: "day 5" 1184 ms
- phone home: "Open the example trip" 600 ms
- phone day1-land: "day 4 (embark Athens)" 344 ms
- phone after-close-fit-box-day5: "Back to my day plan" 184 ms

## Not tested / notes

- phone: [choose-sights-day1] 26 sights listed, 6 ticked
- phone: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- phone: [choose-sights-day1] not on screen to tap: untick src-q658339
- phone: [choose-sights-day5] 7 sights listed, 7 ticked
- phone: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
