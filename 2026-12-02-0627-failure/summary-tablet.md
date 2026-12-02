# Client feel test: 2026-12-02 06:21 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 4d388e48-1796168992)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 62 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 13 problem(s): 12 SLOW, 1 DRIFT; 2 known warning(s) with an owner and an end date

## Known warnings (owner, end date)

- WARN SHIFT (tablet, choose-sights-day1-after): layout shift 0.45 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-12-08)
- WARN SHIFT (tablet, choose-sights-day5-after): layout shift 0.43 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-12-08)

## Problems

- SLOW (tablet, open): tapped "coach Next": 1384 ms before anything showed (limit 500)
- SLOW (tablet, open): tapped "coach Next": 1928 ms before anything showed (limit 500)
- SLOW (tablet, home): tapped "Open the example trip": 824 ms before anything showed (limit 500)
- SLOW (tablet, home): tapped "Open the example trip": the screen kept changing for 3713 ms (limit 2500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": 584 ms before anything showed (limit 500)
- SLOW (tablet, day0-arrival): tapped "day 1 (land Athens)": 1704 ms before anything showed (limit 500)
- SLOW (tablet, day0-arrival): tapped "day 1 (land Athens)": the screen kept changing for 3767 ms (limit 2500)
- DRIFT (tablet, day1-before-choose): tapped "Choose sights": the screen was still changing 8 s later
- SLOW (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": 920 ms before anything showed (limit 500)
- SLOW (tablet, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 6442 ms (limit 2500)
- SLOW (tablet, after-close-fit-box-day1): tapped "Back to my day plan": 544 ms before anything showed (limit 500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": 1576 ms before anything showed (limit 500)
- SLOW (tablet, choose-sights-day5): tapped "filter Must-sees": 1424 ms before anything showed (limit 500)

## Slowest taps

- tablet open: "coach Next" 1928 ms
- tablet day0-arrival: "day 1 (land Athens)" 1704 ms
- tablet get-there-closed-day1: "day 5" 1576 ms
- tablet choose-sights-day5: "filter Must-sees" 1424 ms
- tablet open: "coach Next" 1384 ms

## Not tested / notes

- tablet: [choose-sights-day1] 9 sights listed, 5 ticked
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
