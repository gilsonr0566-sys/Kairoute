# Client feel test: 2026-12-31 16:42 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 684ea200-1798511602)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" sideways (1280 x 800). 56 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 13 problem(s): 13 SLOW

## Problems

- SLOW (tablet, home): tapped "Open the example trip": 1744 ms before anything showed (limit 500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": 1920 ms before anything showed (limit 500)
- SLOW (tablet, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 4977 ms (limit 2500)
- SLOW (tablet, day18-departure): tapped "day 1": 672 ms before anything showed (limit 500)
- SLOW (tablet, choose-sights-day1): tapped "filter Must-sees": 2152 ms before anything showed (limit 500)
- SLOW (tablet, choose-sights-day1): tapped "filter Must-sees": the screen kept changing for 3148 ms (limit 2500)
- SLOW (tablet, day1-after-choose): tapped "open stop Metro M3, Syntagma to Evangeli": 3344 ms before anything showed (limit 500)
- SLOW (tablet, day1-after-choose): tapped "open stop Metro M3, Syntagma to Evangeli": the screen kept changing for 4223 ms (limit 2500)
- SLOW (tablet, get-there-closed-day1): tapped "day 5": 2264 ms before anything showed (limit 500)
- SLOW (tablet, choose-sights-day5-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 3872 ms (limit 2500)
- SLOW (tablet, tour-4): tapped "Exit tour": 528 ms before anything showed (limit 500)
- SLOW (tablet, offline-open): tapped "Continue trip": 3176 ms before anything showed (limit 500)
- SLOW (tablet, offline-open): tapped "Continue trip": the screen kept changing for 7139 ms (limit 2500)

## Slowest taps

- tablet day1-after-choose: "open stop Metro M3, Syntagma to Evangeli" 3344 ms
- tablet offline-open: "Continue trip" 3176 ms
- tablet get-there-closed-day1: "day 5" 2264 ms
- tablet choose-sights-day1: "filter Must-sees" 2152 ms
- tablet trip: "day 0 (arrival Athens)" 1920 ms

## Not tested / notes

- tablet: [choose-sights-day1] 26 sights listed, 6 ticked
- tablet: [choose-sights-day1] not on screen to tap: tick src-q658339 (More nearby (4))
- tablet: [choose-sights-day1] not on screen to tap: untick src-q658339
- tablet: [choose-sights-day5] 7 sights listed, 7 ticked
- tablet: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
