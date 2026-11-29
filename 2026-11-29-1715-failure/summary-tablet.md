# Client feel test: 2026-11-29 17:13 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 22d710ea-1795902369)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 62 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 11 problem(s): 7 SLOW, 4 DRIFT; 2 known warning(s) with an owner and an end date

## Known warnings (owner, end date)

- WARN SHIFT (tablet, choose-sights-day1-after): layout shift 0.45 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-11-30)
- WARN SHIFT (tablet, choose-sights-day5-after): layout shift 0.43 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-11-30)

## Problems

- SLOW (tablet, open): tapped "coach Next": 1664 ms before anything showed (limit 500)
- SLOW (tablet, home): tapped "Open the example trip": the screen kept changing for 4906 ms (limit 2500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": 592 ms before anything showed (limit 500)
- DRIFT (tablet, trip): tapped "day 0 (arrival Athens)": the screen was still changing 8 s later
- SLOW (tablet, day4-embark): tapped "day 5 (port Heraklion)": 688 ms before anything showed (limit 500)
- SLOW (tablet, day4-embark): tapped "day 5 (port Heraklion)": the screen kept changing for 2678 ms (limit 2500)
- DRIFT (tablet, day1-before-choose): tapped "Choose sights": the screen was still changing 8 s later
- DRIFT (tablet, choose-sights-day1): tapped "untick kapnikarea": the screen was still changing 8 s later
- DRIFT (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen was still changing 8 s later
- SLOW (tablet, choose-sights-day5-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 4035 ms (limit 2500)
- SLOW (tablet, get-there-day5): tapped "close Get there": the screen kept changing for 2975 ms (limit 2500)

## Slowest taps

- tablet open: "coach Next" 1664 ms
- tablet day4-embark: "day 5 (port Heraklion)" 688 ms
- tablet trip: "day 0 (arrival Athens)" 592 ms
- tablet guide-playing: "Start the tour" 496 ms
- tablet tour-4: "Exit tour" 432 ms

## Not tested / notes

- tablet: [choose-sights-day1] 9 sights listed, 5 ticked
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
