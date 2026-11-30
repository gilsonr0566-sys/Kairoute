# Client feel test: 2026-11-30 21:45 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 22d710ea-1795902369)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 62 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 9 problem(s): 7 SLOW, 1 SHIFT, 1 SELF-SCROLL; 2 known warning(s) with an owner and an end date

## Known warnings (owner, end date)

- WARN SHIFT (phone, choose-sights-day1-after): layout shift 1.40 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-11-30)
- WARN SHIFT (phone, choose-sights-day5-after): layout shift 0.97 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-11-30)

## Problems

- SLOW (phone, home): tapped "Open the example trip": 1144 ms before anything showed (limit 500)
- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 3372 ms (limit 2500)
- SHIFT (phone, trip): layout shift 0.11 while this screen opened and was used (limit 0.1) [moved: main "THU JUL 15 · BARCELONA · ARRIVING Barcel" 0->100]
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 4238 ms (limit 2500)
- SLOW (phone, day4-embark): tapped "day 5 (port Heraklion)": the screen kept changing for 3166 ms (limit 2500)
- SLOW (phone, day1-before-choose): tapped "Choose sights": the screen kept changing for 5702 ms (limit 2500)
- SELF-SCROLL (phone, choose-sights-day1): tapped "tick kapnikarea ()" and the page scrolled itself up 293px
- SLOW (phone, choose-sights-day1): tapped "untick kapnikarea": the screen kept changing for 2734 ms (limit 2500)
- SLOW (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 7331 ms (limit 2500)

## Slowest taps

- phone home: "Open the example trip" 1144 ms
- phone trip: "day 0 (arrival Athens)" 360 ms
- phone after-close-fit-box-day1: "Back to my day plan" 240 ms
- phone guide-playing: "Start the tour" 176 ms
- phone tour-4: "Exit tour" 152 ms

## Not tested / notes

- phone: [choose-sights-day1] 9 sights listed, 5 ticked
- phone: [choose-sights-day5] 7 sights listed, 7 ticked
- phone: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
