# Client feel test: 2026-11-30 21:42 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 22d710ea-1795902369)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 62 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 17 problem(s): 16 SLOW, 1 DRIFT; 2 known warning(s) with an owner and an end date

## Known warnings (owner, end date)

- WARN SHIFT (tablet, choose-sights-day1-after): layout shift 0.44 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-11-30)
- WARN SHIFT (tablet, choose-sights-day5-after): layout shift 0.43 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-11-30)

## Problems

- SLOW (tablet, open): tapped "coach Next": 1288 ms before anything showed (limit 500)
- SLOW (tablet, home): tapped "Open the example trip": the screen kept changing for 5783 ms (limit 2500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": 1080 ms before anything showed (limit 500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 3281 ms (limit 2500)
- SLOW (tablet, day10-sea): tapped "day 18 (departure Barcelona)": 840 ms before anything showed (limit 500)
- SLOW (tablet, day10-sea): tapped "day 18 (departure Barcelona)": the screen kept changing for 3690 ms (limit 2500)
- SLOW (tablet, day1-before-choose): tapped "Choose sights": the screen kept changing for 3580 ms (limit 2500)
- SLOW (tablet, choose-sights-day1): tapped "untick kapnikarea": 2226 ms before anything showed (limit 500)
- SLOW (tablet, choose-sights-day1): tapped "untick kapnikarea": the screen kept changing for 2840 ms (limit 2500)
- DRIFT (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen was still changing 8 s later
- SLOW (tablet, after-close-fit-box-day1): tapped "Back to my day plan": 568 ms before anything showed (limit 500)
- SLOW (tablet, day1-after-choose): tapped "open stop Panagia Kapnikarea": 2208 ms before anything showed (limit 500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": 2248 ms before anything showed (limit 500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": the screen kept changing for 3307 ms (limit 2500)
- SLOW (tablet, choose-sights-day5-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 2699 ms (limit 2500)
- SLOW (tablet, guide-playing): tapped "Start the tour": 2432 ms before anything showed (limit 500)
- SLOW (tablet, guide-playing): tapped "Start the tour": the screen kept changing for 3482 ms (limit 2500)

## Slowest taps

- tablet guide-playing: "Start the tour" 2432 ms
- tablet get-there-closed-day1: "day 5" 2248 ms
- tablet day1-after-choose: "open stop Panagia Kapnikarea" 2208 ms
- tablet choose-sights-day1: "untick kapnikarea" 2016 ms
- tablet open: "coach Next" 1288 ms

## Not tested / notes

- tablet: [choose-sights-day1] 9 sights listed, 5 ticked
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
