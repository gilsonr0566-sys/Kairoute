// Free-only lock check (Richard, Dec 2 2026: "an iron clad lock down ... that we don't go into the paid part"), offline.
// Proves that no way through the helper can make more Google lookups than the free-only limits in worker/paid.js:
//   1. Only worker/paid.js may talk to Google: no other helper file sends the key or names a Google address outside a
//      google(env, ...) call, and the app itself never calls Google's paid services.
//   2. Every limit sits under Google's free amount, and a month of the busiest days (31 x the daily limit) does too.
//   3. The meter's rule refuses at exactly the limit (day and month), and refuses bad counts and unknown kinds.
//   4. Through the real helper routes (/grating, /gride, /gplace) with a stand-in Google that counts calls: hammering
//      each route for a whole simulated month never gets past the limits; with the meter missing or broken, zero calls.
// Run: node tools/paid-lock-check.mjs
import fs from 'fs';
import path from 'path';
import { LIMITS, decide, PaidMeter } from '../worker/paid.js';
let fails = 0, checks = 0; const ok = (c, m) => { checks++; if (!c) { fails++; console.log('FAIL ' + m); } };
const root = new URL('..', import.meta.url).pathname;

// 1. Only paid.js talks to Google.
for (const f of fs.readdirSync(path.join(root, 'worker')).filter(f => f.endsWith('.js') && f !== 'paid.js')) {
  const s = fs.readFileSync(path.join(root, 'worker', f), 'utf8');
  ok(!/X-Goog-Api-Key/i.test(s), `worker/${f} sends the Google key itself (only paid.js may)`);
  s.split('\n').forEach((l, i) => { if (/googleapis\.com/.test(l)) ok(/google\(env, "[a-z-]+", "https:\/\/(places|routes)\.googleapis\.com\//.test(l), `worker/${f}:${i + 1} names Google outside a google(env, ...) call`); });
}
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
for (const f of walk(path.join(root, 'src'))) ok(!/(places|routes|maps)\.googleapis\.com\/(v1|directions|maps\/api)/.test(fs.readFileSync(f, 'utf8')), `${path.relative(root, f)} calls a paid Google service from the app`);

// 2. Limits under the free amounts.
for (const [k, l] of Object.entries(LIMITS)) {
  ok(l.month <= Math.floor(l.free * 0.95), `${k}: monthly limit ${l.month} is not safely under Google's free ${l.free}`);
  ok(l.day * 31 <= l.month, `${k}: 31 days at the daily limit (${l.day * 31}) would pass the monthly limit ${l.month}`);
  ok(l.day >= 1 && Number.isInteger(l.day) && Number.isInteger(l.month), `${k}: limits must be whole numbers`);
}

// 3. The rule.
const L = { day: 5, month: 12, free: 20 };
ok(decide(L, 4, 0, 1).ok && !decide(L, 5, 0, 1).ok, 'day limit not exact');
ok(decide(L, 0, 11, 1).ok && !decide(L, 0, 12, 1).ok, 'month limit not exact');
ok(!decide(L, 3, 0, 3).ok, 'a multi-unit ask that would pass the day limit was allowed');
ok(!decide(undefined, 0, 0, 1).ok && !decide(L, 0, 0, 0).ok && !decide(L, 0, 0, -3).ok && !decide(L, 0, 0, NaN).ok, 'unknown kind or bad count allowed');

// 4. Through the helper. A stand-in Durable Object: the real PaidMeter class over an in-memory store, one request at
// a time (as Cloudflare runs a Durable Object), and a clock the check can move day by day.
let now = Date.UTC(2027, 0, 1, 12); const realNow = Date.now; Date.now = () => now;
const meterEnv = () => { const m = new Map(), store = { get: async k => Array.isArray(k) ? new Map(k.map(x => [x, m.get(x)])) : m.get(k), put: async o => { for (const [k, v] of Object.entries(o)) m.set(k, v); }, list: async ({ prefix }) => new Map([...m].filter(([k]) => k.startsWith(prefix))), delete: async ks => { for (const k of [].concat(ks)) m.delete(k); } };
  const obj = new PaidMeter({ storage: store }); let q = Promise.resolve();
  return { idFromName: () => ({}), get: () => ({ fetch: (u, init) => (q = q.then(() => obj.fetch(new Request(u, init))).catch(() => new Response('{}', { status: 500 }))) }) }; };
const calls = { places: 0, routes: 0, other: 0 }, realFetch = globalThis.fetch;
globalThis.fetch = async (u, init) => { const s = String(u);
  if (/places\.googleapis/.test(s)) { calls.places++; return Response.json({ places: [{ id: 'abcdefghijklmnop', displayName: { text: 'Test Place' }, location: { latitude: 37.97, longitude: 23.72 }, rating: 4.5, userRatingCount: 10, regularOpeningHours: { weekdayDescriptions: ['Monday: 9 AM-5 PM'] } }] }); }
  if (/routes\.googleapis/.test(s)) { calls.routes++; return Response.json({ routes: [{ duration: '1200s', distanceMeters: 5000, legs: [{ steps: [{ travelMode: 'TRANSIT', staticDuration: '900s', transitDetails: { transitLine: { nameShort: 'M1', vehicle: { type: 'SUBWAY' } }, stopDetails: { departureStop: { name: 'A' }, arrivalStop: { name: 'B' } }, stopCount: 3 } }] }] }] }); }
  calls.other++; return new Response('{}', { status: 503 }); };
const { default: worker } = await import('../worker/worker.js');
const kv = () => { const m = new Map(); return { get: async (k, t) => { const v = m.get(k); return v == null ? null : t === 'json' ? JSON.parse(v) : v; }, put: async (k, v) => { m.set(k, v); }, delete: async k => { m.delete(k); }, list: async () => ({ keys: [] }), getWithMetadata: async k => ({ value: m.get(k) ?? null, metadata: null }) }; };
const baseEnv = extra => ({ AI_ON: '0', AI_MODE: 'minimal', GPLACES_KEY: 'test-key', USAGE: kv(), GROUPS: { idFromName: () => ({}), get: () => ({ fetch: async () => new Response('{}') }) }, AI: { run: async () => ({}) }, ...extra });
const ctx = { waitUntil: p => { Promise.resolve(p).catch(() => {}); } };
const ORI = 'https://gilsonr0566-sys.github.io';
const post = (env, p, body) => worker.fetch(new Request('https://h' + p, { method: 'POST', headers: { origin: ORI, 'content-type': 'application/json' }, body: JSON.stringify(body) }), env, ctx).then(r => r.json()).catch(e => ({ error: String(e) }));

// A whole 31-day month, every day: 3 rating lists of 40 new restaurants, 40 hours asks, 400 ride asks.
const env = baseEnv({ PAIDMETER: meterEnv() }); let n = 0;
for (let d = 0; d < 31; d++) {
  now = Date.UTC(2027, 0, 1, 12) + d * 86400e3; const p0 = calls.places, r0 = calls.routes;
  for (let i = 0; i < 3; i++) await post(env, '/grating', { places: Array.from({ length: 40 }, () => ({ name: 'Test Place ' + (n++), lat: 37.97, lng: 23.72 })) });
  for (let i = 0; i < 40; i++) await post(env, '/gplace', { name: 'Test Place', lat: 37.97, lng: 23.72 });
  for (let i = 0; i < 400; i++) await post(env, '/gride', { a: [37.97, 23.72], b: [37.94, 23.64], at: '2027-01-15T10:00:00+02:00' });
  ok(calls.places - p0 <= LIMITS['places-text-ent'].day, `day ${d + 1}: ${calls.places - p0} place lookups, over the daily limit`);
  ok(calls.routes - r0 <= LIMITS.routes.day, `day ${d + 1}: ${calls.routes - r0} ride lookups, over the daily limit`);
}
ok(calls.places <= LIMITS['places-text-ent'].month && calls.places < 1000, `a month of busy days made ${calls.places} place lookups (free: 1,000)`);
ok(calls.routes <= LIMITS.routes.month && calls.routes < 5000, `a month of busy days made ${calls.routes} ride lookups (free: 5,000)`);
ok(calls.places > 0 && calls.routes > 0, 'the check is blind: no lookup got through at all');
ok(calls.other === 0, 'a Google address other than places/routes was called');

// The answer past the limit is "later", not a made-up one.
const later = await post(env, '/gride', { a: [37.97, 23.72], b: [37.94, 23.64], at: '2027-01-31T10:00:00+02:00' });
ok(later.state === 'later', `past the limit /gride answered ${JSON.stringify(later).slice(0, 80)} instead of "later"`);

// Meter missing, or broken: zero calls (fail closed).
for (const [name, m] of [['missing', undefined], ['broken', { idFromName: () => ({}), get: () => ({ fetch: async () => { throw new Error('down'); } }) }], ['500', { idFromName: () => ({}), get: () => ({ fetch: async () => new Response('{"ok":true}', { status: 500 }) }) }]]) {
  const e = baseEnv({ PAIDMETER: m }), p0 = calls.places, r0 = calls.routes;
  await post(e, '/grating', { places: [{ name: 'X1', lat: 1, lng: 1 }] }); await post(e, '/gplace', { name: 'X', lat: 1, lng: 1 }); await post(e, '/gride', { a: [1, 1], b: [1.1, 1.1], at: '2027-01-15T10:00:00Z' });
  ok(calls.places === p0 && calls.routes === r0, `meter ${name}: a Google call went through`);
}
// No key: says so, no call.
{ const e = baseEnv({ GPLACES_KEY: '', PAIDMETER: meterEnv() }), p0 = calls.places; const r = await post(e, '/gplace', { name: 'X', lat: 1, lng: 1 }); ok(r.state === 'nokey' && calls.places === p0, 'no key: not "nokey" or a call was made'); }
// Test traffic gets no Google lookups at all (lab header, ?auto=1, headless browser, localhost).
{ const e = baseEnv({ PAIDMETER: meterEnv() }), p0 = calls.places, r0 = calls.routes;
  const ways = [{ h: { 'x-kairoute-lab': '1' } }, { q: '?auto=1' }, { h: { 'user-agent': 'Mozilla/5.0 HeadlessChrome/120' } }, { o: 'http://localhost:8080' }];
  for (const w of ways) for (const [p, b] of [['/grating', { places: [{ name: 'T' + Math.random(), lat: 1, lng: 1 }] }], ['/gplace', { name: 'X', lat: 1, lng: 1 }], ['/gride', { a: [1, 1], b: [1.1, 1.1], at: '2027-01-15T10:00:00Z' }]])
    await worker.fetch(new Request('https://h' + p + (w.q || ''), { method: 'POST', headers: { origin: w.o || ORI, 'content-type': 'application/json', ...(w.h || {}) }, body: JSON.stringify(b) }), e, ctx);
  ok(calls.places === p0 && calls.routes === r0, `test traffic made ${calls.places - p0 + calls.routes - r0} Google lookups`); }
// Another website gets nothing.
{ const e = baseEnv({ PAIDMETER: meterEnv() }), r0 = calls.routes; const r = await worker.fetch(new Request('https://h/gride', { method: 'POST', headers: { origin: 'https://evil.example' }, body: '{"a":[1,1],"b":[2,2],"at":"2027-01-15T10:00:00Z"}' }), e, ctx); ok(r.status === 403 && calls.routes === r0, 'another website could spend lookups'); }

Date.now = realNow; globalThis.fetch = realFetch;
console.log(`Free-only lock check: ${checks - fails} of ${checks} passed (place lookups in a busy month: ${calls.places}, ride lookups: ${calls.routes}).`);
process.exit(fails ? 1 : 0);
