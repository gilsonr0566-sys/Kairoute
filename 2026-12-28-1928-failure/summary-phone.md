# Client feel test: 2026-12-28 19:27 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 97cb543c-1798336731)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 55 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 8 problem(s): 5 SLOW, 1 SHIFT, 1 COVERED, 1 DRIFT

## Problems

- SLOW (phone, home): tapped "Open the example trip": 1680 ms before anything showed (limit 500)
- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 4128 ms (limit 2500)
- SHIFT (phone, trip): layout shift 0.11 while this screen opened and was used (limit 0.1) [moved: main "THU JUL 15 · BARCELONA · ARRIVING Barcel" 0->100]
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 4171 ms (limit 2500)
- SLOW (phone, day1-before-choose): tapped "Choose sights": the screen kept changing for 3506 ms (limit 2500)
- COVERED (phone, choose-sights-day1): "untick roman-agora" is covered by #cardSheet where a finger would tap it, even in the middle of the screen
- DRIFT (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen was still changing 8 s later
- SLOW (phone, day1-after-choose): tapped "open stop Metro M3, Syntagma to Evangeli": 1544 ms before anything showed (limit 500)

## Slowest taps

- phone home: "Open the example trip" 1680 ms
- phone day1-after-choose: "open stop Metro M3, Syntagma to Evangeli" 1544 ms
- phone day5-port: "day 10 (sea At sea)" 384 ms
- phone day1-land: "day 4 (embark Athens)" 376 ms
- phone stop-open-day1: "Get there" 256 ms

## Not tested / notes

- phone: [choose-sights-day1] 26 sights listed, 6 ticked
- phone: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- phone: [choose-sights-day1] not on screen to tap: untick src-q658339
- phone: [choose-sights-day5] 7 sights listed, 7 ticked
- phone: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
