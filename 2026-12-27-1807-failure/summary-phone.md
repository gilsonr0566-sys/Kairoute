# Client feel test: 2026-12-27 17:50 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 97cb543c-1798336731)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 56 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 17 problem(s): 13 SLOW, 1 SHIFT, 2 DRIFT, 1 COVERED

## Problems

- SLOW (phone, open): tapped "coach Next": 1744 ms before anything showed (limit 500)
- SLOW (phone, open): tapped "coach Next": the screen kept changing for 3488 ms (limit 2500)
- SLOW (phone, open): tapped "coach Next": 1680 ms before anything showed (limit 500)
- SLOW (phone, open): tapped "coach Next": the screen kept changing for 3767 ms (limit 2500)
- SLOW (phone, home): tapped "Open the example trip": 928 ms before anything showed (limit 500)
- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 6971 ms (limit 2500)
- SHIFT (phone, trip): layout shift 0.11 while this screen opened and was used (limit 0.1) [moved: main "THU JUL 15 · BARCELONA · ARRIVING Barcel" 0->100]
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 2820 ms (limit 2500)
- SLOW (phone, day0-arrival): tapped "day 1 (land Athens)": 2176 ms before anything showed (limit 500)
- SLOW (phone, day0-arrival): tapped "day 1 (land Athens)": the screen kept changing for 4045 ms (limit 2500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": 984 ms before anything showed (limit 500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 3073 ms (limit 2500)
- SLOW (phone, day4-embark): tapped "day 5 (port Heraklion)": 2248 ms before anything showed (limit 500)
- SLOW (phone, day4-embark): tapped "day 5 (port Heraklion)": the screen kept changing for 6043 ms (limit 2500)
- DRIFT (phone, day1-before-choose): tapped "Choose sights": the screen was still changing 8 s later
- COVERED (phone, choose-sights-day1): "untick roman-agora" is covered by #cardSheet where a finger would tap it, even in the middle of the screen
- DRIFT (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen was still changing 8 s later

## Slowest taps

- phone day4-embark: "day 5 (port Heraklion)" 2248 ms
- phone day0-arrival: "day 1 (land Athens)" 2176 ms
- phone open: "coach Next" 1680 ms
- phone open: "coach Next" 1552 ms
- phone day1-land: "day 4 (embark Athens)" 984 ms

## Not tested / notes

- phone: [choose-sights-day1] 27 sights listed, 6 ticked
- phone: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- phone: [choose-sights-day1] not on screen to tap: untick src-q658339
- phone: [choose-sights-day5] 7 sights listed, 7 ticked
- phone: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
