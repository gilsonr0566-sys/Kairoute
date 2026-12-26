# Days where a left-out sight was said beside another day than the one shown (R-62)

Each file is an odd test trip (`tools/beta2/odd-trips.cjs`, seed 1, made on Dec 23 2026) with the places it was planned
from applied (`tools/truth/plan-ledger-places.json.gz`), gzipped JSON: the trip exactly as it was planned when the day
went wrong, so the day stays the same whatever the odd trips or the place files become. Test trips only: no traveler's
own trip and no personal data. Read by `tools/beta2/said-beside-check.cjs` (part 2, TABLE), which says what each day
must show.

| File | Day | What went wrong there (before R-62) |
|---|---|---|
| `odd001-cruise.json.gz` | 6 | A port day in Naples: "today's other stops already fill the time until 12:30 pm" of a day done at 12:12 pm (the numbers of a draft of the day) |
| `odd186-multicity.json.gz` | 9 | A day in Madrid: the cathedral fits the day with the park first, at sunrise, and was left out (the try back's three orders miss that one) |
| `odd097-cruise.json.gz` | 5 | A port day in Hamburg: the museum fits the day with lunch inside its visit, and was left out (the try back's quick test said no) |
| `odd073-cruise.json.gz` | 3, 7 | A port day in Barcelona: two sights that fill the day's waits were said to need about 10 min of their 45 min visits. Day 7, a leaving day in Madrid from 9:00 am with the airport by 12:30 pm: the Prado and the Royal Palace, both opening at 10:00 am, were said to need about 2 h 20 min and 1 h 50 min "(the visit and the rides to it and on)" (read Dec 26 2026) |
| `odd142-multicity.json.gz` | 6 | A day in Reykjavik: a museum whose rides there and on are quicker than the ride they replace, told by its rides only, needed 85 min of its 90 min visit |
| `odd046-multicity.json.gz` | 1 | An arrival night in Istanbul: six sights moved to Saturday said "today's other stops" of Saturday |
| `odd130-multicity.json.gz` | 2 | A Saturday evening in Paris from 5:00 pm: Père Lachaise Cemetery (closes 5:30 pm), the Louvre, the Musée d'Orsay and the Panthéon (close at 6:00 pm) were said to need more time than the day's other stops leave, when their hours keep them out of the day wherever they go. Made Dec 26 2026 with each day's checked hours read into it (the check plans it as kept) |
| `odd065-cruise.json.gz` | 6 | A leaving day in Paris from 8:00 am: the Panthéon, opening at 10:00 am, was said to need about 2 h "(the visit and the rides to it and on)", 1 h 12 min of it more waiting (made Dec 26 2026) |
| `odd174-multicity.json.gz` | 5 | A leaving day in Hamburg: ordered with a 10-minute bridge in it, the day starts at a church planned from 9:00 am, its hours not confirmed, and waits 1 h 53 min there; the bridge was said to need about 2 h 5 min "(the visit and the rides to it and on)" (made Dec 26 2026) |
| `odd177-cruise.json.gz` | 1 | An arrival afternoon in Chania to 4:27 pm: a church open again only from 5:00 pm was said to need about 1 h 5 min "(the visit and the rides to it and on)" (made Dec 26 2026) |
| `odd209-cruise.json.gz` | 1 | An arrival afternoon in Madrid: the Royal Palace (last entry 5:00 pm), reached after the taxi from the airport and the check-in; a first draft of the rule counted from the landing at 4:15 pm and said 5 min too late, not 1 h 15 min. Made Dec 26 2026 as above |

Plan one in Node: `E.planTrip(E.applyPlaces(JSON.parse(zlib.gunzipSync(fs.readFileSync(file))), places))`.
