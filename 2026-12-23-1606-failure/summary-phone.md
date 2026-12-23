# Client feel test: 2026-12-23 16:05 UTC

App: https://gilsonr0566-sys.github.io/Kairoute-Beta2/ (build c0774259-1797988359)

Tested (real touch taps and swipes): Galaxy S24 Ultra (412 x 915). 27 taps, 14 full-page swipe scrolls, 32 screens.

Result: FAIL, 26 problem(s): 4 SLOW, 19 COVERED, 1 STUCK, 2 DEAD

## Problems

- SLOW (phone, home): tapped "Open the example trip": the screen kept changing for 3961 ms (limit 2500)
- SLOW (phone, day10-sea): tapped "day 18 (departure Barcelona)": 888 ms before anything showed (limit 500)
- SLOW (phone, day18-departure): tapped "day 1": 576 ms before anything showed (limit 500)
- COVERED (phone, choose-sights-day1): "untick roman-agora" is covered by #cardSheet where a finger would tap it, even in the middle of the screen
- SLOW (phone, choose-sights-day1-after): tapped ""Needs ..." (ways to fit it in)": the screen kept changing for 3906 ms (limit 2500)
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
- COVERED (phone, choose-sights-day5-after): "Back to my day plan" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, day5-after-choose): "open stop Must-sees" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, stop-open-day5): "Guide tab" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, guide): "Journal tab" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, journal): "Settings tab" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- COVERED (phone, settings): "Trip tab" is covered by div.fitbox where a finger would tap it, even in the middle of the screen
- DEAD (phone, trip-again): tapped "day 5" and nothing on the screen changed

## Slowest taps

- phone day10-sea: "day 18 (departure Barcelona)" 888 ms
- phone day18-departure: "day 1" 576 ms
- phone offline-open: "Continue trip" 480 ms
- phone day1-land: "day 4 (embark Athens)" 408 ms
- phone trip: "day 0 (arrival Athens)" 184 ms

## Not tested / notes

- phone: [choose-sights-day1] 26 sights listed, 6 ticked
- phone: [choose-sights-day1] not on screen to tap: tick monastiraki (More nearby (6))
- phone: [choose-sights-day1] not on screen to tap: untick monastiraki
- phone: [day5-before-choose] not on screen to tap: Choose sights
- phone: [choose-sights-day5] 33 sights listed, 6 ticked
- phone: [choose-sights-day5] not on screen to tap: tick monastiraki (More nearby (6))
- phone: [choose-sights-day5] not on screen to tap: untick monastiraki
- phone: [guide] no play button visible
- phone: [tour] no Start the tour button on the Guide screen
- Real phone hardware and real Safari are not tested here (Chromium with touch emulation).
