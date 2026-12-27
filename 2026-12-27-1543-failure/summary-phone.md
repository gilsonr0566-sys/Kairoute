# Client feel test: 2026-12-27 15:41 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 97cb543c-1798336731)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 57 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 11 problem(s): 9 SLOW, 1 SHIFT, 1 COVERED

## Problems

- SLOW (phone, home): tapped "Open the example trip": 1664 ms before anything showed (limit 500)
- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 4181 ms (limit 2500)
- SHIFT (phone, trip): layout shift 0.11 while this screen opened and was used (limit 0.1) [moved: main "THU JUL 15 · BARCELONA · ARRIVING Barcel" 0->100]
- SLOW (phone, day0-arrival): tapped "day 1 (land Athens)": 1544 ms before anything showed (limit 500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": 768 ms before anything showed (limit 500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 5234 ms (limit 2500)
- SLOW (phone, day1-before-choose): tapped "Choose sights": the screen kept changing for 3923 ms (limit 2500)
- COVERED (phone, choose-sights-day1): "untick roman-agora" is covered by #cardSheet where a finger would tap it, even in the middle of the screen
- SLOW (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 5133 ms (limit 2500)
- SLOW (phone, get-there-closed-day1): tapped "day 5": 1552 ms before anything showed (limit 500)
- SLOW (phone, get-there-closed-day1): tapped "day 5": the screen kept changing for 3581 ms (limit 2500)

## Slowest taps

- phone home: "Open the example trip" 1664 ms
- phone get-there-closed-day1: "day 5" 1552 ms
- phone day0-arrival: "day 1 (land Athens)" 1544 ms
- phone day1-land: "day 4 (embark Athens)" 768 ms
- phone after-close-fit-box-day5: "Back to my day plan" 192 ms

## Not tested / notes

- phone: [choose-sights-day1] 27 sights listed, 6 ticked
- phone: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- phone: [choose-sights-day1] not on screen to tap: untick src-q658339
- phone: [choose-sights-day5] 7 sights listed, 7 ticked
- phone: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
