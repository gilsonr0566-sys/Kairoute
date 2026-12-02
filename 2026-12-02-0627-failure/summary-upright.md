# Client feel test: 2026-12-02 06:23 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 4d388e48-1796168992)

Tested (real touch taps and swipes): Lenovo Idea Tab Plus 12.1" upright (800 x 1280). 60 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 25 problem(s): 18 SLOW, 2 DRIFT, 2 COVERED, 2 DEAD, 1 SHIFT; 2 known warning(s) with an owner and an end date

## Known warnings (owner, end date)

- WARN SHIFT (upright, choose-sights-day1-after): layout shift 0.14 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-12-08)
- WARN SHIFT (upright, choose-sights-day5-after): layout shift 0.48 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-12-08)

## Problems

- SLOW (upright, open): tapped "coach Next": 2368 ms before anything showed (limit 500)
- SLOW (upright, open): tapped "coach Next": 2528 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": 3312 ms before anything showed (limit 500)
- SLOW (upright, home): tapped "Open the example trip": the screen kept changing for 8218 ms (limit 2500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": 752 ms before anything showed (limit 500)
- SLOW (upright, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 4049 ms (limit 2500)
- SLOW (upright, day4-embark): tapped "day 5 (port Heraklion)": 2128 ms before anything showed (limit 500)
- SLOW (upright, day4-embark): tapped "day 5 (port Heraklion)": the screen kept changing for 4359 ms (limit 2500)
- SLOW (upright, day10-sea): tapped "day 18 (departure Barcelona)": the screen kept changing for 2763 ms (limit 2500)
- SLOW (upright, day18-departure): tapped "day 1": the screen kept changing for 3049 ms (limit 2500)
- DRIFT (upright, day1-before-choose): tapped "Choose sights": the screen was still changing 8 s later
- SLOW (upright, choose-sights-day1): tapped "tick delphi-far~Q636928 ()": 1224 ms before anything showed (limit 500)
- DRIFT (upright, choose-sights-day1): tapped "tick delphi-far~Q636928 ()": the screen was still changing 8 s later
- COVERED (upright, choose-sights-day1): "untick delphi-far~Q636928" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- DEAD (upright, choose-sights-day1): tapped "Your sights Hide" and nothing on the screen changed
- DEAD (upright, choose-sights-day1): tapped "Your sights Show" and nothing on the screen changed
- COVERED (upright, choose-sights-day1-after): ""Needs ..." (ways to fit it in)" is covered by div.row where a finger would tap it, even in the middle of the screen
- SHIFT (upright, fit-box-day1): layout shift 0.14 while this screen opened and was used (limit 0.1) [moved: label.site.on "Acropolis promenade (Dionysiou Areopagit" 746->1048; label.site.on "Ancient Agora On your plan · 9:15 am 1 h" 746->1048; label.site.on "Platonic Academy On your plan · 12:13 pm" 964->0; label.site.on "Acropolis promenade (Dionysiou Areopagit" 1048->746; label.site.on "Ancient Agora On your plan · 9:15 am 1 h" 1048->746]
- SLOW (upright, get-there-closed-day1): tapped "day 5": 2288 ms before anything showed (limit 500)
- SLOW (upright, get-there-closed-day1): tapped "day 5": the screen kept changing for 6165 ms (limit 2500)
- SLOW (upright, choose-sights-day5-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 3204 ms (limit 2500)
- SLOW (upright, guide-playing): tapped "Start the tour": 2600 ms before anything showed (limit 500)
- SLOW (upright, guide-playing): tapped "Start the tour": the screen kept changing for 4594 ms (limit 2500)
- SLOW (upright, trip-again): tapped "Day plan tab": 1648 ms before anything showed (limit 500)
- SLOW (upright, offline-open): tapped "Continue trip": the screen kept changing for 3220 ms (limit 2500)

## Slowest taps

- upright home: "Open the example trip" 3312 ms
- upright guide-playing: "Start the tour" 2600 ms
- upright open: "coach Next" 2528 ms
- upright open: "coach Next" 2368 ms
- upright get-there-closed-day1: "day 5" 2288 ms

## Not tested / notes

- upright: [choose-sights-day1] 8 sights listed, 5 ticked
- upright: [choose-sights-day5] 7 sights listed, 7 ticked
- upright: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
