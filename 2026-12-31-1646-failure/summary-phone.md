# Client feel test: 2026-12-31 16:45 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 684ea200-1798511602)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 57 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 10 problem(s): 7 SLOW, 1 SHIFT, 1 COVERED, 1 DRIFT

## Problems

- SLOW (phone, home): tapped "Open the example trip": 2312 ms before anything showed (limit 500)
- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 5669 ms (limit 2500)
- SHIFT (phone, trip): layout shift 0.11 while this screen opened and was used (limit 0.1) [moved: main "THU JUL 15 · BARCELONA · ARRIVING Barcel" 0->100]
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": 1344 ms before anything showed (limit 500)
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 2670 ms (limit 2500)
- SLOW (phone, day1-before-choose): tapped "Choose sights": the screen kept changing for 6041 ms (limit 2500)
- COVERED (phone, choose-sights-day1): "untick roman-agora" is covered by #cardSheet where a finger would tap it, even in the middle of the screen
- DRIFT (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen was still changing 8 s later
- SLOW (phone, get-there-closed-day1): tapped "day 5": 2248 ms before anything showed (limit 500)
- SLOW (phone, get-there-closed-day1): tapped "day 5": the screen kept changing for 4607 ms (limit 2500)

## Slowest taps

- phone home: "Open the example trip" 2312 ms
- phone get-there-closed-day1: "day 5" 2248 ms
- phone trip: "day 0 (arrival Athens)" 1344 ms
- phone after-close-fit-box-day5: "Back to my day plan" 312 ms
- phone tour-4: "Exit tour" 280 ms

## Not tested / notes

- phone: [choose-sights-day1] 27 sights listed, 6 ticked
- phone: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- phone: [choose-sights-day1] not on screen to tap: untick src-q658339
- phone: [choose-sights-day5] 7 sights listed, 7 ticked
- phone: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
