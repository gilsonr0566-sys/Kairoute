# Progress score: what a traveler gets

Richard, Dec 3 2026, agreeing to replace the readiness percentage: "you were going 24/7 and I needed to be able to see if
that investment was working." The readiness percentage (docs/qa/READINESS.md) measured how well we test. This score
counts only what a traveler gets, in numbers Richard can check for himself on the screen.

Run: `node tools/truth/progress-score.cjs` (add `--places` for the table by place, `--save` to add the reading to the
history in `/mnt/project-files/qa/progress-history.json`, so the next reading shows the change). It runs offline on the
saved test trips in a few seconds and runs no test cycle, so it works while testing is paused.

## The headline: places fully checked

A place is a city or port the app has prepared data for (`tools/places/data`, 35 today). It counts as **fully checked**
when a traveler planning there gets all three:

| Part | What the traveler gets | Where it comes from |
|---|---|---|
| Guide-checked groupings | Sights seen in one visit are folded together, neighbours sit side by side, and the ride is the one a local would take | `tools/judged/<place>.json` (R-46) |
| Checked ride times | Every different ride on the test trips' plans there has a time confirmed by a source the app doesn't use (operators' timetables, measured street routes), and the plan's time is right | `tools/truth/real-world-cache.json`, the same comparison as the release gate (`real-world-gate.cjs`) |
| Checked opening hours | Every planned sight there that needs opening hours has them checked on its own official website | `src/engine-data/hours-checked.js` |

A place no test trip plans in can't show the last two, so it isn't counted.

## The supporting numbers

1. Places where a guide has checked which sights go together and which ride to take.
2. Ride times on the test trips confirmed by real timetables and street routes, and of those, the rides back to a ship,
   train or flight.
3. Sights on the test trips whose opening hours are checked on their official website.
4. Test trips right on the first try: read from `docs/qa/first-try.json`, written by the weekly outside test
   (`{"run": "<run name>", "trips": [{"name": "a02-vienna", "right": true, "why": "..."}]}`; a trip is right when it
   needed no change and showed no S1 or S2 problem on any planned day). Until that file exists the line says "not
   measured yet". It can't be filled while testing is paused.

## First reading, Dec 3 2026 about 6:25 PM Central (with a week earlier, same test trips)

| What a traveler gets | Nov 26 | Nov 30 | Dec 3 |
|---|---|---|---|
| **Places fully checked** | 0 of 35 | 0 of 35 | **0 of 35** |
| Places with guide-checked groupings and rides | 0 | 0 | **28** |
| Ride times confirmed by real timetables and routes | 321 of 409 | 369 of 410 | **370 of 410** |
| ... rides back to a ship, train or flight | 23 of 28 | 23 of 28 | 23 of 28 |
| Sights with opening hours checked on the official website | 87 of 183 | 87 of 183 | 87 of 183 |
| Test trips right on the first try | not measured | not measured | not measured |

## Second reading, Dec 3 2026 about 7:30 PM Central, after checking opening hours

30 more sights got official (or, where no official page exists, clearly marked second-hand) hours, checked Dec 4 2026, in
`tools/places/hours-checked.json` (190 sights now). Two sights already checked were missed only because the plan names
them differently ("Gothic Quarter & Cathedral", "Piazza del Plebiscito and the Royal Palace"); they got those names as
aliases. Centre Pompidou is now marked closed (shut for works from Sep 22 2025 until 2030).

| What a traveler gets | Before | After |
|---|---|---|
| **Places fully checked** | 0 of 35 | **1 of 35** (Edinburgh) |
| Sights with opening hours checked | 87 of 183 | **116 of 181** |
| Ride times confirmed | 370 of 410 | 353 of 409 |
| Rides back to a ship, train or flight confirmed | 23 of 28 | 22 of 28 |

Ride confirmations went down because the right hours moved some plans onto rides the real-world check hasn't measured
yet (no ride came out faster than the real world allows). They come back on the next real-world measuring run, which
waits for testing to resume. The new ride back with no measured time is athens-booked day 9, Mykonos, by taxi.

The plan ledger (docs/qa/plan-ledger.txt) shows what the real hours did to the saved trips: 154 days changed, mostly
"hours not confirmed" notes gone and stops moved to when they are open (Pompidou now says closed; the Temple Institute
is no longer planned on a Saturday; Mykonos's windmill museum moves to after 4 pm, ship leave-by still 7:18 pm). One
change is worse for the traveler: a Dubai day now has lunch at 3:10 pm (E83, open).

Not confirmed, and left that way (no official page states the hours): Vienna State Opera tours (dates posted monthly),
Clementinum (hours listed without saying which tour), Vyšehrad, Castel Capuano, USS Lexington (days not stated),
Lovrijenac, Sponza Palace, Franciscan Monastery, Dubrovnik Synagogue, St Blaise's, Almudena Cathedral (museum hours
only), Santa Justa Lift (operator says temporarily closed, no date), Chilehaus (an office building), Knesset tours, House
of Wickersham (season only), Chania market (reopening unclear), Temple of Artemis, Military Museum of the Azores, HM
Prison Grand Turk (open only on cruise-ship days), Père Lachaise (only the winter table is published). Most of the rest
are open squares, villages, harbours and small churches with no published hours, and the "not a place" stops (E82).

What held every place back at the first reading was opening hours: 96 planned sights still use map hours only. The list by place is in the
`--places` output; it also shows stops that are not sights at all (for example "Carnival Corporation" and "World
Sailing" in Southampton, "UNESCO" in Paris), the known "not a place" class.

## Where it goes

The hourly report leads with this score: the headline, then each number with its change since the last report. The
readiness percentage is retired; `tools/truth/readiness-score.cjs` stays for anyone who wants the testing measures.
