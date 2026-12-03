# Free-only lock for paid data (Google)

Richard, Dec 2 2026: "I want an iron clad lock down while we are not making money off this that we don't go into the
paid part. I don't mind paying for those when money is coming in but not right now."

## Three locks

1. **The helper's own meter (worker/paid.js).** Every Google lookup first takes one unit from `PaidMeter`, a single
   Durable Object that counts each kind of lookup per day and per month (US Pacific time, as Google resets) and refuses
   once a limit is reached. One object answers every request one at a time, so simultaneous requests can't both slip
   past. If the meter can't be reached, the lookup is refused (fail closed) and the app shows "not confirmed" /
   "not rated yet".

   | Kind | Google's free amount a month | Our month limit | Our day limit (x31) |
   |---|---|---|---|
   | Restaurant ratings + sight hours (Text Search Enterprise) | 1,000 | 900 | 29 (899) |
   | Public transport directions (Compute Routes, counted as Pro to be safe) | 5,000 | 4,500 | 145 (4,495) |

   `tools/paid-lock-check.mjs` (in the helper deploy, the Beta 2 release gate and the website publish) fails if any
   other helper file talks to Google, if a limit is not under the free amount, or if a simulated month of the busiest
   possible days gets past a limit. The helper is not deployed when it fails.

2. **Google's own daily quotas** (set once in the Google Cloud console): Places API (New) SearchText 32 a day
   (31 x 32 = 992), Routes API ComputeRoutes 150 a day (31 x 150 = 4,650), every other method of both 0. Google
   refuses past these even if the helper had a bug.

3. **A $1 budget alert** on the billing account: an email, not a stop. A backup signal only.

## Raising the limits

Only with Richard's yes, once money is coming in. Change `LIMITS` in worker/paid.js and the quotas in the console.
If a Google bill shows transit directions billed as Compute Routes Essentials (10,000 free), the routes limits can go
to 9,000 / 290 without paying anything.

## Endpoints

- `POST /gride { a:[lat,lng], b:[lat,lng], at:"2027-07-01T10:00:00+03:00", arrive?, lang? }`: public transport ways
  with each ride's line, kind, stops, times, operator (src "google").
- `POST /gplace { name, lat, lng, lang? }`: opening hours (regular and this week's), website, business status, the
  bigger place it sits inside.
- `GET /paidstatus`: counts against the limits.
- `/grating` now goes through the same lock (was its own counter: 150 a day, 900 a month).

Answers that can't be given say why: `nokey`, `later` (limit reached), `notfound`, `none`, `error`.

## Google's rules that apply

Only place ids may be kept long term; hours and ratings are fetched fresh. Results shown beside our own map carry
the Google logo. (`/grating` keeps ratings 30 days, as before this change; to review against Google's terms.)
