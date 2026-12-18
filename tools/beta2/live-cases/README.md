# Trips as the live site gave them to the planner

The local page and the release gate block every outside request, so they plan from the guide shipped with the app. The
live site also gets the helper's answers and outside data (more sights, the guide's story walks, judged visit lengths),
and some defects show only there. Each file here is the trip the live site handed to the planner at one moment, read with
the "Read a live page" workflow (`page-text.yml`, `?bucket=1`): `window.__kairouteBucket()`, gzipped JSON, the same shape
the saved test trips have. Test trips only (the app's own example trip): no traveler's own trip and no personal data.

| File | Read | Build | Why kept |
|---|---|---|---|
| `example-trip-2026-12-18.json.gz` | Dec 18 2026, run 50301609127 | 2c167ba5-1797567122 | R-57 (E117): the Rome day's 2-hour basilica visit said it included the museums its story's walk names, which have their own entrance; read by `tools/beta2/includes-check.cjs` part 3 |

Plan one in Node: `E.planTrip(E.applyPlaces(JSON.parse(zlib.gunzipSync(fs.readFileSync(file))), places))`, as the
includes check does.
