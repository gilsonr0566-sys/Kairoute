# Client feel test: 2026-11-30 21:43 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 22d710ea-1795902369)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 62 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 11 problem(s): 9 SLOW, 2 DRIFT; 2 known warning(s) with an owner and an end date

## Known warnings (owner, end date)

- WARN SHIFT (upright, choose-sights-day1-after): layout shift 0.60 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-11-30)
- WARN SHIFT (upright, choose-sights-day5-after): layout shift 0.48 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-11-30)

## Problems

- SLOW (upright, open): tapped "coach Next": 1256 ms before anything showed (limit 500)
- SLOW (upright, open): tapped "coach Next": 1240 ms before anything showed (limit 500)
- SLOW (upright, open): tapped "coach Next": the screen kept changing for 2579 ms (limit 2500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 2564 ms (limit 2500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": 848 ms before anything showed (limit 500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 4181 ms (limit 2500)
- SLOW (upright, day4-embark): tapped "day 5 (port Heraklion)": 680 ms before anything showed (limit 500)
- SLOW (upright, day4-embark): tapped "day 5 (port Heraklion)": the screen kept changing for 3214 ms (limit 2500)
- DRIFT (upright, day1-before-choose): tapped "Choose sights": the screen was still changing 8 s later
- DRIFT (upright, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen was still changing 8 s later
- SLOW (upright, fit-box-day1): tapped "close the box": the screen kept changing for 4034 ms (limit 2500)

## Slowest taps

- upright open: "coach Next" 1256 ms
- upright open: "coach Next" 1240 ms
- upright trip: "day 0 (arrival Athens)" 848 ms
- upright day4-embark: "day 5 (port Heraklion)" 680 ms
- upright guide-playing: "Start the tour" 328 ms

## Not tested / notes

- upright: [choose-sights-day1] 9 sights listed, 5 ticked
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
