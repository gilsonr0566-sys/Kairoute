# Guide judgments made at build time

Richard, Dec 2 2026: put AI back "with safeguards that we don't go crazy with usage", then "tie your own AI into it till
we go public". The calls a human guide makes by eye are judged ahead of time by Claude for each city and port and
shipped with the app as data. Nothing is asked of any AI while the app runs, so this costs nothing per traveler.

One file per place (`<places key>.json`, the same key as `tools/places/data`). Each judgment names places from
`places` (names exactly as the app's guides spell them; points filled from real data by `--fill`):

| Field | What it decides in the app | Where |
|---|---|---|
| `parts` | a sight is seen inside a bigger visit (folded, its name kept in "look for") | `srcInsideOf`, `undoMerges` |
| `apart` | two sights are separate visits, whatever a name rule says | `dedupeSites0`, `srcInsideOf` |
| `together` | two picks belong side by side in a day (up to 2 km apart) | `E.splitNeighbours` (60-route.js) |
| `rides` | which of the ways the app found a local would take | `E.makeTravel` pick (10-travel.js) |
| `top` / `minor` / `skip` | a guide's highlight / a sight it wouldn't plan unprompted / not a visit at all | `E.worth` (+30 / -25 / -60) |
| `tips` | crowd and timing advice for a sight with none of its own, shown as "your guide's advice" | stop card, spoken tip |
| `visit` | a guide's range of minutes AT a sight (`lo`-`hi`); the guide's own length is kept inside it, moved to the nearer end outside it; never a story walk | `judgedVisit` (zz-engine-bucket.js plan, sight card) |
| `missing` | a major sight the app's list lacks (report only, never added by a judgment) | none |

A judgment only chooses among what real data already gave the app: it never adds a sight, a ride, a time or a
timetable. A ride judgment is taken only when that way was found, is at most `E.JUDGED_EXTRA` (15) minutes slower,
and on a ship, train or plane day only when the app may take it on its own. Ship, train and flight safety stays with
the engine's rules.

## Checks (they fail the Beta 2 build)

`node tools/judged/check.cjs` ties every judged place to a real sight, stop or pier (written guides, places files,
the test trips' guides) within its reach, keeps parts and pairs close, checks a named line against the place's
transit data, and refuses any reason or tip that states a time, a number, a price or a promise.

Screen check: `node tools/judged/screen-check.cjs beta2-site` plans a saved test trip's Naples day offline and checks the plan and
the stop cards use the judged lengths (a page copy with the lengths ignored must fail). Runs in release gate part 1.

The Dec 7 visit lengths, highlights and non-sights (about 800 sights of the 41 test-trip cities) came from a guide review
by Claude Fable of every sight on the saved test trips' guides.

## Adding a city

Write the file with names only, run `node tools/judged/check.cjs --fill` (points from real data, never guessed),
then `node tools/judged/check.cjs`. A saved guide is folded again automatically when the judgments change.
