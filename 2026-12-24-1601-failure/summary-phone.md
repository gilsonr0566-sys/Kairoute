# Client feel test: 2026-12-24 16:00 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build 57e75f7a-1798120405)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 27 taps, 14 full-page swipe scrolls, 34 screens.

Result: FAIL, 35 problem(s): 8 SLOW, 1 SHIFT, 1 DRIFT, 21 COVERED, 2 STUCK, 2 DEAD

## Problems

- SLOW (phone, home): tapped "Open the example trip": 2344 ms before anything showed (limit 500)
- SHIFT (phone, trip): layout shift 0.11 while this screen opened and was used (limit 0.1) [moved: main "THU JUL 15 · BARCELONA · ARRIVING Barcel" 0->100]
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": 880 ms before anything showed (limit 500)
- SLOW (phone, trip): tapped "day 0 (arrival Athens)": the screen kept changing for 2574 ms (limit 2500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": 752 ms before anything showed (limit 500)
- SLOW (phone, day1-land): tapped "day 4 (embark Athens)": the screen kept changing for 4120 ms (limit 2500)
- SLOW (phone, day4-embark): tapped "day 5 (port Heraklion)": the screen kept changing for 2707 ms (limit 2500)
- DRIFT (phone, day1-before-choose): tapped "Choose sights": the screen was still changing 8 s later
- COVERED (phone, choose-sights-day1): "untick roman-agora" is covered by #cardSheet where a finger would tap it, even in the middle of the screen
- SLOW (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 3532 ms (limit 2500)
- COVERED (phone, fit-box-day1): "close the box" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- STUCK (phone, after-close-fit-box-day1): the "ways to fit it in" box could not be closed
- COVERED (phone, after-close-fit-box-day1): "Back to my day plan" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, day1-after-choose): "open stop Must-sees" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- DEAD (phone, stop-open-day1): tapped "day 5" and nothing on the screen changed
- COVERED (phone, stop-open-day1): "Day plan tab" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day5): "filter Must-sees" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day5): "filter Famous" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day5): "filter Local favorites" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day5): "filter All" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day5): "untick plaka ()" is covered by div.row where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day5): "tick back plaka" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day5): "tick roman-agora ()" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day5): "untick roman-agora" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, choose-sights-day5-after): ""Needs ..." (ways to fit it in)" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, fit-box-day5): "close the box" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- STUCK (phone, after-close-fit-box-day5): the "ways to fit it in" box could not be closed
- COVERED (phone, after-close-fit-box-day5): "Back to my day plan" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, day5-after-choose): "open stop Must-sees" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, stop-open-day5): "Guide tab" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, guide): "Journal tab" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, journal): "Settings tab" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, settings): "Trip tab" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- DEAD (phone, trip-again): tapped "day 5" and nothing on the screen changed
- SLOW (phone, offline-open): tapped "Continue trip": 544 ms before anything showed (limit 500)

## Slowest taps

- phone home: "Open the example trip" 2344 ms
- phone trip: "day 0 (arrival Athens)" 880 ms
- phone day1-land: "day 4 (embark Athens)" 752 ms
- phone offline-open: "Continue trip" 544 ms
- phone day18-departure: "day 1" 208 ms

## Not tested / notes

- phone: [choose-sights-day1] 28 sights listed, 6 ticked
- phone: [choose-sights-day1] not on screen to tap: tick monastiraki (More nearby (6))
- phone: [choose-sights-day1] not on screen to tap: untick monastiraki
- phone: [day5-before-choose] not on screen to tap: Choose sights
- phone: [choose-sights-day5] 28 sights listed, 6 ticked
- phone: [choose-sights-day5] not on screen to tap: tick monastiraki (More nearby (6))
- phone: [choose-sights-day5] not on screen to tap: untick monastiraki
- phone: [guide] no play button visible
- phone: [tour] no Start the tour button on the Guide screen
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
