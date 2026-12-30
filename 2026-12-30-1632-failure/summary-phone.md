# Client feel test: 2026-12-30 16:32 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 684ea200-1798511602)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 57 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 13 problem(s): 11 SLOW, 1 SHIFT, 1 COVERED

## Problems

- SLOW (phone, home): tapped "Open the example trip": 1608 ms before anything showed (limit 500)
- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 4376 ms (limit 2500)
- SHIFT (phone, trip): layout shift 0.11 while this screen opened and was used (limit 0.1) [moved: main "THU JUL 15 · BARCELONA · ARRIVING Barcel" 0->100]
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": 936 ms before anything showed (limit 500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": 664 ms before anything showed (limit 500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 2684 ms (limit 2500)
- SLOW (phone, day4-embark): tapped "day 5 (port Heraklion)": 1368 ms before anything showed (limit 500)
- SLOW (phone, day4-embark): tapped "day 5 (port Heraklion)": the screen kept changing for 3920 ms (limit 2500)
- SLOW (phone, day1-before-choose): tapped "Choose sights": the screen kept changing for 4576 ms (limit 2500)
- COVERED (phone, choose-sights-day1): "untick roman-agora" is covered by #cardSheet where a finger would tap it, even in the middle of the screen
- SLOW (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 4082 ms (limit 2500)
- SLOW (phone, get-there-closed-day1): tapped "day 5": 1424 ms before anything showed (limit 500)
- SLOW (phone, get-there-closed-day1): tapped "day 5": the screen kept changing for 3950 ms (limit 2500)

## Slowest taps

- phone home: "Open the example trip" 1608 ms
- phone get-there-closed-day1: "day 5" 1424 ms
- phone day4-embark: "day 5 (port Heraklion)" 1368 ms
- phone trip: "day 0 (arrival Athens)" 936 ms
- phone day1-land: "day 4 (embark Athens)" 664 ms

## Not tested / notes

- phone: [choose-sights-day1] 27 sights listed, 6 ticked
- phone: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- phone: [choose-sights-day1] not on screen to tap: untick src-q658339
- phone: [choose-sights-day5] 7 sights listed, 7 ticked
- phone: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
