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
const up = b => { if (b && Array.isArray(b.days)) { for (const d of b.days) if (d && d.eats) for (const k of Object.keys(d.eats)) d.eats[k] = upEats(d.eats[k]); upClock(b); } return b; };
for (const fn of ['planTrip', 'applyPlaces']) { const orig = E[fn]; if (typeof orig === 'function') E[fn] = function (b, ...rest) { return orig.call(this, up(b), ...rest); }; }
module.exports = E;
