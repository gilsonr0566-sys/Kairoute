// ---------- Ride directions people can read (Richard, Nov 14: Athens airport metro) ----------
// Timetable answers come with stop names as the operator writes them (ΕΛ. ΒΕΝΙΖΕΛΟΣ, ΣΥΝΤΑΓΜΑ), the operator's legal
// name on every line ("Metro M3 (Urban Rail Transport S.A.)") and one leg per train even when you stay on the same
// line. For every city: stop names in Latin letters, no operator names, and back-to-back legs on one line made one.
const RT_GR = { α: "a", β: "v", γ: "g", δ: "d", ε: "e", ζ: "z", η: "i", θ: "th", ι: "i", κ: "k", λ: "l", μ: "m", ν: "n", ξ: "x", ο: "o", π: "p", ρ: "r", σ: "s", ς: "s", τ: "t", υ: "y", φ: "f", χ: "ch", ψ: "ps", ω: "o" };
const RT_CY = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch", ш: "sh", щ: "shch", ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya" };
// A stop's name as the traveler reads it on the sign, not as the operator's data file writes it (R-11, Dec 15: the
// real timetables of the long rides, "CIVITAVECCHIA | Stazione FS # f233", "CATANIA (Stazione - T.Bus Via Archimede)",
// "702-SPID  @  Barton"). Four marks are the data's own and are never shown: the operator's stop code after a "#",
// the bar between a town and its stop, a run of spaces, and a backtick standing for an apostrophe. A word or a part in
// capitals is written as a name (5 letters or more: short ones such as FS, ZOB or SPID are initials and stay).
// Nothing else changes: no letter is added or dropped, so the name is still the one on the sign.
// Written as a name: each word with a capital (D'Agro, Sant'Alessio; Andrew's keeps its s), the short forms P.za and
// C.so, "de", "di", "del" and their kin small inside a name, and a king's or pope's number in capitals (Alfonso VI).
const rtCap = t => t.toLowerCase().replace(/(^|[\s.\-(/])(\p{Ll})/gu, (m, a, b) => a + b.toUpperCase())
  .replace(/(\p{L}')(\p{Ll})(?=\p{Ll})/gu, (m, a, b) => a + b.toUpperCase())
  .replace(/(^|\s)(\p{Lu})\.(\p{Lu})(\p{Ll})(?=\s|$)/gu, (m, a, b, c, d) => a + b + "." + c.toLowerCase() + d)
  .replace(/(?<=\s)(De|Del|Di|Da|Dei|Degli|Della|Delle|Dello|Do|Dos|Das|Du|Des)(?=\s)/g, w => w.toLowerCase())
  .replace(/(?<=\s(?:de|di|da)\s)(La|Las|Los)(?=\s)/g, w => w.toLowerCase())
  .replace(/(?<![\p{L}\d'])(?=[ivx]{2,}(?![\p{L}\d']))x{0,3}(?:ix|iv|v?i{0,3})(?![\p{L}\d'])/giu, w => w.toUpperCase());
const rtShout = t => /\p{Lu}{3}/u.test(t) && !/\p{Ll}/u.test(t);
function stopName(s, line) {
  if (!line) s = s.replace(/\s+#\s*[a-z]+\d+\s*$/i, ""); // a stop's code ("# f233"); a line's own number is never one
  s = s.replace(/`/g, "'").replace(/\s*@\s*/g, " @ ").replace(/\s+/g, " ").trim();
  const bar = s.split(/\s*\|\s*/).filter(Boolean);
  if (bar.length > 1) return bar.map((part, i) => i < bar.length - 1 && rtShout(part) ? rtCap(part) : stopName(part, line)).join(", ");
  // A part outside or inside brackets that is all capitals and holds a real word; else only the words that shout.
  return s.split(/(\([^)]*\))/).map(part => rtShout(part) && /\p{Lu}{5}/u.test(part) ? rtCap(part) : part.replace(/(?<![\p{L}\d])\p{Lu}{5,}(?![\p{L}\d])/gu, w => rtCap(w))).join("");
}
const RT_OTHER = /[Ͱ-Ͽἀ-῿Ѐ-ӿ]/;
function latinName(s, line) {
  s = String(s || "").trim(); if (!s) return s;
  if (RT_OTHER.test(s)) {
    let t = s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
    t = t.replace(/ου/g, "ou").replace(/αυ/g, "av").replace(/ευ/g, "ev").replace(/αι/g, "ai").replace(/ει/g, "ei").replace(/οι/g, "oi").replace(/(^|\s)μπ/g, "$1b").replace(/(^|\s)ντ/g, "$1d").replace(/γγ/g, "ng");
    t = [...t].map(c => RT_GR[c] != null ? RT_GR[c] : RT_CY[c] != null ? RT_CY[c] : c).join("");
    return t.replace(/(^|[\s.\-(/])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  }
  s = stopName(s, line);
  // ALL CAPITALS in Latin letters (TERMINI) reads as shouting: Termini.
  return s.length > 3 && s === s.toUpperCase() && /[A-Z]{3}/.test(s) ? rtCap(s) : s;
}
// "Metro M3 (Urban Rail Transport S.A.)" -> "Metro M3". A line with no number of its own keeps the operator, which is
// then its name ("Train (Circumvesuviana)"), without the legal ending.
// A line known only by a name in another script and no number ("Ferry Οία - Παλιό Λιμάνι Φηρών") is shown by its kind
// alone ("Ferry"): its stops, in Latin letters, already say where it goes.
function lineOnly(s) { const b = lineBare(s), rest = b.replace(/^\S+\s*/, "");
  return /[Ͱ-Ͽἀ-῿Ѐ-ӿ]/.test(rest) && !/\d/.test(rest) && /^\p{L}+$/u.test(b.split(/\s/)[0]) ? b.split(/\s/)[0] : latinName(b, true); }
function lineBare(s) {
  s = String(s || ""); const bare = s.replace(/\s*\([^)]*\)/g, "").trim();
  if (/\d|\b[A-Z]{1,3}\b/.test(bare.replace(/^\S+\s*/, ""))) return bare;
  return s.replace(/\(([^)]*)\)/g, (m, a) => "(" + a.replace(/\b(S\.?A\.?|S\.?p\.?A\.?|s\.?r\.?l\.?|Ltd\.?|GmbH|Inc\.?|plc)\b\.?/gi, "").replace(/\s+/g, " ").trim() + ")").replace(/\(\)/g, "").trim();
}
const rtMemo = new WeakMap();
function tidyRide(o) {
  if (!o || typeof o !== "object") return o; const had = rtMemo.get(o); if (had) return had;
  const r = Object.assign({}, o, { rawLabel: o.rawLabel || o.label });
  if (r.from) r.from = latinName(r.from); if (r.to) r.to = latinName(r.to);
  // The stop the named part is boarded at, which the guide says ("Train from Roma Termini"): the same writing as the
  // ride's own start, so the two can be told apart. One in another alphabet stays as it came: the guide then names the town.
  for (const k of ["mainFrom", "mainTo"]) if (r[k] && !RT_OTHER.test(r[k])) r[k] = latinName(r[k]);
  let legs = null;
  if (Array.isArray(o.steps) && o.steps.length) {
    const parsed = o.steps.map(s => { const m = /^(.+?): (.+) to (.+), (\d+) min$/.exec(String(s)); return m ? { line: lineOnly(m[1]), raw: m[1], from: latinName(m[2]), to: latinName(m[3]), min: +m[4] } : null; });
    if (parsed.every(Boolean)) {
      legs = []; for (const p of parsed) { const last = legs[legs.length - 1]; if (last && last.raw === p.raw) { last.to = p.to; last.min += p.min; } else legs.push(Object.assign({}, p)); }
      r.steps = legs.map((l, i) => i ? `change to ${l.line}: ${l.from} to ${l.to}, ${l.min} min` : `${l.line}: ${l.from} to ${l.to}, ${l.min} min`);
    } else r.steps = o.steps.map(s => lineOnly(s));
  }
  if (r.label) { const base = lineOnly(String(r.label).replace(/\s*\+\s*\d+\s+changes?$/, "")); const ch = legs ? legs.length - 1 : (/\+\s*(\d+)\s+change/.exec(r.label) || [0, 0])[1] | 0; r.label = base + (ch > 0 ? ` + ${ch} change${ch > 1 ? "s" : ""}` : ""); }
  rtMemo.set(o, r); return r;
}
if (typeof window !== "undefined") window.__kairouteTidyRide = o => tidyRide(o);
