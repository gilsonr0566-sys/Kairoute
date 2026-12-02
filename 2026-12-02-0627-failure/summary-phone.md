# Client feel test: 2026-12-02 06:25 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 4d388e48-1796168992)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 58 taps, 14 full-page swipe scrolls, 44 screens.

Result: FAIL, 17 problem(s): 9 SLOW, 2 SHIFT, 2 DRIFT, 4 COVERED; 2 known warning(s) with an owner and an end date

## Known warnings (owner, end date)

- WARN SHIFT (phone, choose-sights-day1-after): layout shift 0.33 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-12-08)
- WARN SHIFT (phone, choose-sights-day5-after): layout shift 0.97 while this screen opened and was used (limit 0.1) (Stop the select sites page jumping until 2026-12-08)

## Problems

- SLOW (phone, open): tapped "coach Next": 1728 ms before anything showed (limit 500)
- SLOW (phone, open): tapped "coach Next": 1848 ms before anything showed (limit 500)
- SLOW (phone, home): tapped "Open the example trip": 704 ms before anything showed (limit 500)
- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 4320 ms (limit 2500)
- SHIFT (phone, trip): layout shift 0.11 while this screen opened and was used (limit 0.1) [moved: main "THU JUL 15 · BARCELONA · ARRIVING Barcel" 0->100]
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": 640 ms before anything showed (limit 500)
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 4171 ms (limit 2500)
- SLOW (phone, day0-arrival): tapped "day 1 (land Athens)": the screen kept changing for 2523 ms (limit 2500)
- DRIFT (phone, choose-sights-day1): tapped "tick delphi-far~Q636928 ()": the screen was still changing 8 s later
- COVERED (phone, choose-sights-day1): "untick delphi-far~Q636928" is covered by div.row where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day1): "Your sights Hide" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day1): "Your sights Show" is covered by div.row where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day1-after): ""Needs ..." (ways to fit it in)" is covered by div.row where a finger would tap it, even in the middle of the screen
- SHIFT (phone, fit-box-day1): layout shift 0.33 while this screen opened and was used (limit 0.1) [moved: label.site.on "Acropolis promenade (Dionysiou Areopagit" 726->0; label.site.on "Areopagus (Mars Hill) On your plan · 3:5" 583->876; label.site.on "Acropolis promenade (Dionysiou Areopagit" 0->705; label.site.on "Areopagus (Mars Hill) On your plan · 3:5" 855->562; label.site.on "Acropolis promenade (Dionysiou Areopagit" 705->0]
- DRIFT (phone, after-close-fit-box-day1): the screen moved with no finger on it (shift 0.000, 4 scroll changes e.g. 4360->4340)
- SLOW (phone, choose-sights-day5-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 4200 ms (limit 2500)
- SLOW (phone, guide-playing): tapped "Start the tour": 2176 ms before anything showed (limit 500)

## Slowest taps

- phone guide-playing: "Start the tour" 2176 ms
- phone open: "coach Next" 1848 ms
- phone open: "coach Next" 1728 ms
- phone home: "Open the example trip" 704 ms
- phone trip: "day 0 (arrival Athens)" 640 ms

## Not tested / notes

- phone: [choose-sights-day1] 8 sights listed, 5 ticked
- phone: [choose-sights-day5] 7 sights listed, 7 ticked
- phone: [guide] a story was tapped but no sound file was playing 2.5 s later (speech voice may be used instead)
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
