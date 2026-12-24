// Loads the Beta 2 engine files (src/engine/*.js, in name order) into Node, exactly as the app gets them.
const fs = require('fs'), path = require('path'), vm = require('vm');
// ENGINE_SRC=<a copy of src/>: load another engine (tools/truth/mutants.cjs plants known defects in a copy).
const SRC = process.env.ENGINE_SRC || path.join(__dirname, '..', '..', 'src'), dir = path.join(SRC, 'engine');
const ctx = vm.createContext({ console, Date, Math, JSON, Object, Array, Map, Set, Number, String, isFinite, isNaN, NaN, Infinity });
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.js')).sort()) vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
// The engine's data (public holidays, hours checked on official websites): plain data, kept apart from the rules.
const ddir = path.join(SRC, 'engine-data');
if (fs.existsSync(ddir)) for (const f of fs.readdirSync(ddir).filter(f => f.endsWith('.js')).sort()) vm.runInContext(fs.readFileSync(path.join(ddir, f), 'utf8'), ctx, { filename: f });
const E = vm.runInContext('KEngine', ctx);
// Saved test trips from before the one hours rule (Nov 19) list a place to eat as shut for lunch or dinner; read as the
// same facts the app now gives (closed that day, or open only outside that meal's hours). The engine reads one shape.
const upEats = f => !f || !('lunchShut' in f || 'dinnerShut' in f) ? f : f.lunchShut && f.dinnerShut ? { closed: true, oh: null }
  : { closed: false, oh: f.lunchShut ? { spans: [[17 * 60, 24 * 60]], last: null } : f.dinnerShut ? { spans: [[0, 16 * 60]], last: null } : null };
// Each day's clock (offset: minutes ahead of UTC), as the app gives it (zz-engine-bucket.js, from timezone.js dayZone:
// a zone saved on the day, or the one zone of its country, the Canaries, Madeira and the Azores by where they lie).
// Saved test trips from before Dec 22 2026 have none: given here the same way, from timezone.js's own table of zones.
const TZ = (() => { try { const t = fs.readFileSync(path.join(SRC, 'features', 'timezone.js'), 'utf8'), m = /const ONE_ZONE = (\{[\s\S]*?\});/.exec(t); return m ? vm.runInNewContext('(' + m[1] + ')') : {}; } catch (e) { return {}; } })();
const zoneOffset = (tz, iso) => { try { const at = new Date(iso + 'T12:00:00Z'), p = {}; new Intl.DateTimeFormat('en-CA', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(at).forEach(x => { p[x.type] = x.value; });
  const ds = `${p.year}-${p.month}-${p.day}`; return (+p.hour % 24) * 60 + +p.minute - 720 + (ds < iso ? -1440 : ds > iso ? 1440 : 0); } catch (e) { return null; } };
const dayZone = (d, b) => { if (d.tz) return d.tz; const c = (b.cities || {})[d.city] || {}, p = (c.sites || []).find(s => s && Number.isFinite(+s.lng) && s.lng !== null), lng = p ? +p.lng : NaN;
  // (the guide's own country first, as the page reads it: timezone.js dayCoords; else the country the name gives)
  const own = String(d.country || c.country || '').trim().toLowerCase(), cc = own ? null : d.cc || ((E.countryOf && E.countryOf([d.city, d.typed, c.name])) || {}).cc;
  const name = own || String(cc && E.HOLIDAYS && E.HOLIDAYS[cc] ? E.HOLIDAYS[cc].name : '').toLowerCase();
  if (name === 'spain' && lng < -12) return 'Atlantic/Canary'; if (name === 'portugal') return lng < -20 ? 'Atlantic/Azores' : lng < -12 ? 'Atlantic/Madeira' : 'Europe/Lisbon'; return TZ[name] || null; };
const upClock = b => { for (const d of b.days) if (d && d.date && !Number.isFinite(d.offset)) { const z = dayZone(d, b), o = z ? zoneOffset(z, d.date) : null; if (Number.isFinite(o)) d.offset = o; } };
// Each day's hours of the sights with a door whose hours were checked (tools/places/hours-checked.json: their official
// website, or a source it names), read for that day's own date with the place's holiday that date, as the page gives
// them to the planner (live.js dayHours: the checked hours first, then the day's rules). The saved trips keep the facts
// the page gave when each was saved (often the map's, from before a sight's hours were checked) and the odd trips copy
// a saved day's onto days of other dates, so checked hours never reached the test plans while the app plans with them
// (E136, Dec 24 2026: 38 stops on 162 test trips planned outside them). Where the checked hours don't decide (the page
// then reads the map's or the guide's, which a saved trip doesn't keep), the saved facts stay. An open place gets, as on
// the page, no window of its own (live.js siteWindow), only a closing its hours say and their notes, and only before
// the engine fills in its checked hours (part 05, applyPlaces), which the checks must test: read again when the trip is
// planned, it would take the engine's own hours away (the page plans with the facts the engine filled in).
const hoursRead = new Map(), placeCountry = require('./place-country.cjs');
// A kept day of a check (a fixture in tools/beta2/*-cases: one situation, kept to be planned as it was kept) keeps the
// facts it was kept with: read again for its date, it is no longer the day it was kept for (Dec 24, E136: two of the
// reason-beside check's kept days and the take-over check's Barcelona day lost what they were kept to hold).
const upHours = (b, fill) => { if (b.keptFacts || typeof E.checkedHoursFor !== 'function' || typeof E.readCheckedHours !== 'function') return;
  for (const d of b.days) { const c = d && d.date && d.city && (b.cities || {})[d.city]; if (!c) continue;
    let place = null;
    for (const s of [].concat(c.sites || [], c.farther || [])) { if (!s || s.id == null) continue;
      const chk = E.checkedHoursFor(s, c.name); if (!chk) continue; const open = E.isOpenAir(s); if (open && !fill) continue;
      // (the place's country as the page reads it: tools/beta2/place-country.cjs)
      if (place === null) { place = E.countryOf([c.country].concat(placeCountry(SRC, d.city, c.name), [d.country, c.name, d.typed, d.city])) || (d.cc ? { cc: d.cc, region: null } : false); }
      const hol = place ? E.holidayOn(place, d.date) : undefined, prev = place ? E.holidayOn(place, E.isoAdd(d.date, -1)) : undefined;
      const ctx = { holiday: hol === undefined ? undefined : !!(hol && hol.name), prevHoliday: prev === undefined ? undefined : !!(prev && prev.name), offset: d.offset, openAir: open, lat: +s.lat, lng: +s.lng, city: c.name };
      const k = [c.name, s.id, s.name, s.lat, s.lng, s.category, d.date, ctx.holiday, ctx.prevHoliday, ctx.offset, hol && hol.name, open].join('\u0000');
      let f = hoursRead.get(k);
      if (f === undefined) { f = null;
        const own = E.readCheckedHours(chk, d.date, ctx);
        if (own.known || !own.syntax) { const r = E.applyDayRules(s, E.readPlaceHours(s, d.date, ctx), d.date, Object.assign({}, ctx, { holiday: hol || null, country: place ? place.cc : null }));
          const h = { src: r.src || '', why: r.why || '' }; ['notes', 'holidayUnsure', 'restUnsure', 'sundayAfternoon', 'seasonChange'].forEach(x => { if (r[x]) h[x] = r[x]; });
          f = { closed: !!(r.known && r.closed), oh: !open && r.known && !r.closed && !r.allDay && (r.spans || []).length ? { spans: r.spans, last: r.last != null ? r.last : null } : null, allDay: !open && !!(r.known && r.allDay), open, hours: h }; }
        if (hoursRead.size > 50000) hoursRead.clear(); hoursRead.set(k, f); }
      if (!f) continue;
      d.sites = d.sites || {}; const was = d.sites[s.id] || {}, now = Object.assign({}, was, { closed: f.closed, oh: f.oh, hours: Object.assign({}, f.hours), hoursFrom: f.hours.src });
      if (f.allDay) now.allDay = true; else delete now.allDay; if (f.open) delete now.hoursFrom;
      d.sites[s.id] = now; } } };
const up = (b, fill) => { if (b && Array.isArray(b.days)) { for (const d of b.days) if (d && d.eats) for (const k of Object.keys(d.eats)) d.eats[k] = upEats(d.eats[k]); upClock(b); upHours(b, fill); } return b; };
for (const fn of ['planTrip', 'applyPlaces']) { const orig = E[fn]; if (typeof orig === 'function') E[fn] = function (b, ...rest) { return orig.call(this, up(b, fn === 'applyPlaces'), ...rest); }; }
module.exports = E;
