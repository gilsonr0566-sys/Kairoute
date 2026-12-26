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
3. Sights on the test trips whose opening hours are checked on their official website, and on a line of its own the
   sights whose hours come only from a second-hand source (a tourist board, a travel guide) while their official page
   couldn't be read or gives none. Until Dec 26 2026 the score counted those second-hand hours as checked on the
   official website too (see the fifth reading).
4. Test trips right on the first try: read from `docs/qa/first-try.json`, written by the weekly outside test
   (`{"run": "<run name>", "trips": [{"name": "a02-vienna", "right": true, "why": "..."}]}`; a trip is right when it
   needed no change and showed no S1 or S2 problem on any planned day). Until that file exists the line says "not
   measured yet".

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

## Third reading, Dec 24 2026, opening hours first (Richard: accuracy first)

Of the planned sights on the test trips with no checked hours (67 of 182 on the live build 57e75f7a), five now have
hours read on their own official website, and one is read as closed, as its operator says
(`tools/places/hours-checked.json`, 196 places):

| Sight | Official hours |
|---|---|
| CaixaForum Madrid | every day and holidays 10:00-20:00; Dec 24, Dec 31 and Jan 5 10:00-18:00; closed Dec 25, Jan 1, Jan 6 |
| National Museum of Anthropology, Madrid | Tue-Sat 9:30-20:00, Sundays and holidays 10:00-15:00, closed Mondays and six dates (read from a copy of Oct 17 2026; one local holiday it does not name, so May 15 and Nov 9 stay not confirmed) |
| Church of San Giorgio Maggiore, Venice | every day 9:00-18:00 (holidays not stated) |
| Art Center of Corpus Christi | Tue, Thu, Fri 10-7; Wed 10-8; Sat 10-4; Sun 11-2; closed Mondays (holidays not stated) |
| USS Lexington Museum, Corpus Christi | 9-5, summer (Memorial Day to Labor Day) 9-6; closed Thanksgiving and Christmas; March (spring break, dates not given for 2027) and the weeks the two holidays can fall in stay not confirmed |
| Santa Justa Lift, Lisbon | closed: its operator Carris lists it as temporarily closed, with no reopening date |

| What a traveler gets | Live (57e75f7a) | Branch before (4acb7eb2) | Now |
|---|---|---|---|
| Sights with opening hours checked on the official website | 115 of 182 | 116 of 182 | **121 of 181** (the closed lift is no longer planned) |

The plan ledger shows what they do to the test trips: 26 days on 18 trips, each following the official hours (the lift
said closed on this date, San Giorgio from its 9:00 opening instead of the map's 7:00, CaixaForum planned and offered
when open). Test trips plan with no holiday calendar, so hours that name holidays still read "not confirmed" there; the
app has the calendar (for example the Museum of Anthropology on a Tuesday in July reads 9:30-20:00 in the app).

Looked up on Dec 24 and left not confirmed (no official page states the hours): Kotor Cathedral (Mass times only),
Palazzo del Monte di Pietà and Santissima Annunziata dei Catalani in Messina, Paços do Concelho in Ponta Delgada, the
Military Museum of the Azores (a museums-network page says 10:00-18:00 except holidays, other pages say it closes at
lunch: the sources disagree), Agios Minas Cathedral in Heraklion, Panagia Kapnikarea in Athens, Almudena Cathedral (no
cathedral hours found on its site, only the museum's), Palazzo della Cancelleria (Rome's tourism site: visits only when
no events are held, so no day can be confirmed), Père Lachaise (only the winter table, Nov 6 to Mar 15, is published).
Of the rest, most are open places that need no hours (squares, villages, harbours, a pond, districts) and seven are not
sights at all (offices, a stadium, a home: the E82 class).

## Fourth reading, Dec 24 2026, evening

Open places no longer count as sights that need opening hours (the one open-air rule, E132: squares, streets, bridges,
fountains and city gates, in their own language too), so the test trips plan 173 sights that need hours (181 before).
Two more sights now have official hours (`tools/places/hours-checked.json`, 198 places):

| Sight | Official hours |
|---|---|
| National Library of the Czech Republic (the Clementinum), Prague | the guided tour of its Baroque Library Hall, Meridian Hall and Astronomical Tower, run by Prague City Tourism: January to March 26 every day 10:00-18:00, March 27 to September 9:00-20:00, October to December 9:00-19:00 (tours about 50 min; last tour, holidays and the year not stated) |
| The Dubai Fountain | an open place whose point is its show: shows Saturday to Thursday at 1:00 and 1:30 pm, Fridays at 2:00 and 2:30 pm, every 30 min from 6:00 to 11:00 pm every day, as The Dubai Mall and Emaar publish (read as the times a 30-minute visit sees a show; it was planned at 10:12 am, E135) |

| What a traveler gets | Third reading | With the open-air rule | Now |
|---|---|---|---|
| Sights with opening hours checked on the official website | 121 of 181 | 121 of 173 | **122 of 173** |

The plan ledger shows what they do to the test trips: 22 days on 19 trips. The saved Dubai trip sees the fountain at its
1:00 pm show (the day starts at 11:05 am, and says why); the library is planned inside its hours and left out of a
January morning before it opens at 10:00. One odd Dubai day now spends its morning free before lunch and leaves the
aquarium out: the planner handles a half-hour window poorly, next to fix.

Looked up on Dec 24 and left not confirmed: Wickersham House in Juneau (the state's page says only "open for summer
season, May through September"), the Knesset (the city's tourism page with tour times shows no date and contradicts
itself), the Franciscan Monastery, Sponza Palace, the Synagogue and Fort Lovrijenac in Dubrovnik (no hours on the
tourist board's or the walls society's pages), and the Municipal Market in Chania (reopened on Dec 4 2026 after its
restoration, no hours published).

Found while checking: the test trips plan with the opening hours saved with each trip, and the odd trips copy a saved
day's hours onto other dates, so checked official hours often never reach the test plans, while the app reads them
first (20 stops on 162 test trips planned outside them in the tests). Next fix.

## Fifth reading, Dec 26 2026

The test trips plan with each sight's checked hours for the day's own date, as the app does (E136). One more sight now
has official hours (`tools/places/hours-checked.json`, 199 places):

| Sight | Official hours |
|---|---|
| Père Lachaise Cemetery, Paris | the City of Paris, which runs it: from November 6 to March 15, Monday to Friday 8:00 am-5:30 pm, Saturday 8:30 am-5:30 pm, Sunday 9:00 am-5:30 pm, open every day of the year, public holidays included (its page for this winter); from March 16 to November 5 the same openings to 6:00 pm, Sunday and public holidays from 9:00 am (the city's own printed plan of the cemetery, 2024); no one is let in during the last 15 minutes |

| What a traveler gets | Before | Now |
|---|---|---|
| Sights with opening hours checked on the official website | 88 of 173 | **89 of 173** |
| Sights with hours from a second-hand source only, not yet from their official page | 33 of 173 | 33 of 173 |
| Places fully checked | 3 of 35 | 3 of 35 |

Correction, read on Dec 26: until today the score counted every checked entry as checked on the official website,
those from a second-hand source too (a tourist board or a travel guide, kept where the official page couldn't be read
on Nov 22 or gives no hours: the Eiffel Tower, the Prado, the Colosseum, St Mark's Basilica, Hagia Sophia and 28 more
on the test trips). It said 121 of 173 for what was 88 on official websites, and Istanbul was counted fully
checked with 4 of its 6 sights on second-hand hours. The score now counts the two apart and a place as fully checked
only on official hours, as its definition says (3 places: Edinburgh, Ketchikan and CocoCay). The earlier readings above
counted the same way and are left as they were read.

It was left not confirmed on Dec 24 because only the winter table was found then. The plan ledger shows 5 days on 5
trips: two no longer say its hours are not confirmed, one (a night arrival from 1:05 am to 2:17 am) says it is open only
8:00 am to 6:00 pm on that Friday and is planned on the Monday, and two give it up for its hours. One of those had said
it "needs about 1 h 5 min" and that the day's other stops fill the time, on a Saturday from 5:00 pm when it closes at
5:30 pm; the Louvre and the Musée d'Orsay were said so on the same evening. A sight its hours keep out of the day
wherever it goes is now said by those hours ("can't be seen today, even as the day's first stop: it is reached 35 min
too late to see it before it closes at 5:30 pm"): 111 reasons on 41 days of the test trips change so (R-62, E151).

## Sixth reading, Dec 26 2026 (later)

Ten sights moved from second-hand hours to their official websites' (`tools/places/hours-checked.json`, read on
Dec 26; each entry names its page):

| Sight | Official hours, and what changed |
|---|---|
| Prado Museum, Madrid | the museum's own page: the same hours; entry up to 30 minutes before closing (the last entry was not known) |
| Colosseum, Rome | the archaeological park's page: its summer hours run from the last Sunday of March and its winter hours from the last Sunday of October; the old dates were 2026's, a day (March) and six days (October) off in 2027 (E153: the app could not read such dates until now) |
| Arc de Triomphe, Paris | the monument's page: open on Christmas Day and New Year's Day with an early closing, not closed; closed on 8 May and 14 July; 11 November not confirmed (closed that morning) |
| Sansevero Chapel, Naples | the museum's page: the same hours; this season's Christmas and New Year days |
| Barcelona Cathedral | the cathedral's page: the same visiting hours; last entry 45 minutes before closing (on Sundays the page lets visitors in until 30 minutes before); public holidays and the eves of the main feasts not confirmed (the page doesn't say which holidays count) |
| Jerónimos Monastery and Belém Tower, Lisbon | the monuments' own page: the same hours and closed days |
| Kinkaku-ji and Ginkaku-ji, Kyoto | the head temple's page: the same hours |
| Burj Khalifa, At the Top, Dubai | the official ticket site: 10 am to 9 pm, last entry 8:15 pm (was not confirmed); 31 December not confirmed |

The Eiffel Tower's own site gives only the coming days, so it stays second-hand; its 31 December is now not confirmed
(both official pages say it closes early that day). The other second-hand sights have no official page that could be
read (the Istanbul mosques, St Mark's Basilica, the Israel Museum and others).

| What a traveler gets | Before | Now |
|---|---|---|
| Sights with opening hours checked on the official website | 89 of 173 | **99 of 173** |
| Sights with hours from a second-hand source only, not yet from their official page | 33 of 173 | **23 of 173** |
| Places fully checked | 3 of 35 | 3 of 35 |

## Seventh reading, Dec 26 2026 (evening)

Five fixes to how the app reads and says opening hours, and the source of every checked entry read again:

| What changed | What it does |
|---|---|
| A zoo, an aquarium or a water park has gates (E155) | It is a place with hours of its own whatever its kind or name says beside ("Zoo or park", "Tierpark", "Waterpark", "Gardens"), never planned at any hour: on the test trips a zoo had been planned at 6:20 pm on a November evening and a water park at 10:11 pm and at 6:36 am. Three more planned sights now need their hours: Tierpark Hagenbeck and CocoCay's Thrill Waterpark (not confirmed) and Nassau's Ardastra Gardens zoo (checked). |
| The test plans read each built-in guide's own hours (E156) | The test trips plan the guides' sights with the words the app reads for their hours: 162 stops whose guide says any time (the Mykonos windmills and Pigeon Island castle are no longer said not confirmed) and 42 with hours of their own. |
| A checked place is found by its Wikidata id (E157) | Dubrovnik's Franciscan museum (its official page: Monday to Saturday 9 am to 2 pm, to 6 pm from the last Sunday of March to the last Sunday of October; Sundays not confirmed) and St. Michaelis in Hamburg are planned and said with their hours. |
| An old town by the words for one (E158) | An old city, a historic centre and an old town named in its own language are open air, planned at any hour; an old town or a viewpoint from the sources is shown as one. |
| "Official website" only for the place's own page (E161) | 11 entries said as from the official website had been read on a tourist board's page. Read on its own site, Nassau's zoo opens 9:30 am to 4 pm, last entry 3 pm (the board said 9 am to 5 pm, last entry 4 pm); the Phallological Museum's own site gives the hours the board did. The 9 others, Jerusalem's Dormition Abbey (from the Franciscans' list; the abbey is the Benedictines') and the Alaska State Capitol (hours its notes call approximate) are now said as a checked source, not the official site. |

| What a traveler gets | Sixth reading | Now |
|---|---|---|
| Sights with opening hours checked on the official website | 99 of 173 | **94 of 176** |
| Sights with hours from a second-hand source only, not yet from their official page | 23 of 173 | **31 of 176** |
| Places fully checked | 3 of 35 | **2 of 35** |
| Ride times on the test trips confirmed by real timetables and street routes | 388 of 413 | **384 of 412** |

The official count falls because seven planned sights' hours were second-hand all along (Fort Fincastle, St.
Catherine's Church in Hamburg, the Alaska State Capitol, Chocolatería San Ginés, the Týn Church, the Dancing House and
Santa Maria della Salute), while two rose to official (the Franciscan museum, and Ardastra's zoo, newly a sight with
hours); St. Michaelis now counts as second-hand. CocoCay is no longer fully checked: its water park, read as open air
until now, needs hours that are not checked. On the Messina day of a saved trip, Santissima Annunziata dei Catalani,
which its guide says is open at service times, is read as the app reads it (hours not confirmed, on a Sunday planned
from 1 pm), so the day is planned in another order and 3 of its 6 rides are new, not yet measured.

## Where it goes

The hourly report leads with this score: the headline, then each number with its change since the last report. The
readiness percentage is retired; `tools/truth/readiness-score.cjs` stays for anyone who wants the testing measures.
