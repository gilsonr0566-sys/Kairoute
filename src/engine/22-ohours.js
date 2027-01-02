// Beta 2 engine, part 2b: THE opening-hours reader (Nov 22 2026, "make opening hours and closed days reliable").
// Every place's hours, for one date, are read here and nowhere else: the map's opening_hours ("Apr-Oct: Mo-Su
// 08:00-20:00; PH off"), a guide's or Wikivoyage's words ("Tue-Sun 9am-5pm, closed Mondays; summer to 8pm"), and the
// sight's closed-days note. Before this, three readers (the app's, the engine's, the guide-text one) each understood a
// different part, ignored public holidays ("PH off" was skipped) and read seasonal words as all-year hours.
// The answer is always one of: open spans for the date (known), closed all day (known), or unknown, with the reason
// unknown ("hours change around this date", "the map's note says by appointment"). Never a guess passed off as known:
// what this reader doesn't fully understand is unknown, and the plan then says "hours not confirmed".
(function (E) {
  const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const ymd = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? { y: +m[1], m: +m[2], d: +m[3] } : null; };
  const dt = iso => new Date(iso + "T12:00:00Z"), dowOf = iso => dt(iso).getUTCDay();
  const addDays = (iso, n) => { const x = dt(iso); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  E.isoAdd = addDays;
  // Western Easter (the "easter" of opening_hours) and the Orthodox one, for a year.
  E.easter = (y, orthodox) => {
    if (orthodox) { const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, m = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
      const j = new Date(Date.UTC(y, m - 1, day)); j.setUTCDate(j.getUTCDate() + 13); return j.toISOString().slice(0, 10); }
    const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
    return `${y}-${String(mo).padStart(2, "0")}-${String(da).padStart(2, "0")}`;
  };
  // The sun for a date and place, in minutes on the local clock (offset = minutes ahead of UTC that day). NOAA's
  // formulas; good to a minute or two, which is all "sunset" in an opening time can promise anyway. depth: the sun's
  // angle below the horizon (0.833 sunrise/sunset, 6 civil dawn/dusk).
  E.sunAt = (lat, lng, iso, offset, depth) => {
    if (!E.fin(lat) || !E.fin(lng) || !E.fin(offset) || !ymd(iso)) return null;
    const rad = Math.PI / 180, J = dt(iso).getTime() / 864e5 + 2440587.5, n = Math.round(J - 2451545.0 + 0.0008 - lng / 360);
    const Ms = (357.5291 + 0.98560028 * n) % 360, C = 1.9148 * Math.sin(Ms * rad) + 0.02 * Math.sin(2 * Ms * rad) + 0.0003 * Math.sin(3 * Ms * rad);
    const lam = (Ms + C + 180 + 102.9372) % 360, Jt = 2451545.0 + n - lng / 360 + 0.0053 * Math.sin(Ms * rad) - 0.0069 * Math.sin(2 * lam * rad);
    const dec = Math.asin(Math.sin(lam * rad) * Math.sin(23.44 * rad)), cosw = (Math.sin(-(depth == null ? 0.833 : depth) * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec));
    const toLocal = j => Math.round(((j - 2440587.5) * 864e5 - Date.UTC(+iso.slice(0, 4), +iso.slice(5, 7) - 1, +iso.slice(8, 10))) / 6e4 + offset);
    const noon = toLocal(Jt + 0.5 - 0.5); // Jt is the transit as a Julian day (days start at noon)
    if (cosw <= -1 || cosw >= 1) return { noon, rise: null, set: null, polar: cosw <= -1 ? "day" : "night", dec };
    const w = Math.acos(cosw) / rad / 360; return { noon, rise: toLocal(Jt - w), set: toLocal(Jt + w), dec };
  };

  // ---------- daylight (R-58, Dec 22 2026) ----------
  // A place out in nature (a park or garden, a beach, a viewpoint, a hill, a lake, a forest) is seen in daylight: from
  // sunrise to sunset on the place's own clock, never in the dark (a national park was planned at 8 pm after a 7 pm sunset,
  // a park at 7:30 am in December an hour before sunrise). Squares, streets, old towns, harbours, bridges and monuments are
  // not: they are lit and lived in after dark; nor a zoo, an aquarium, a water park or a stadium, which have gates. The
  // place's own listed hours win (a park open until 10 pm); a guide's "any time" does not (open is not light).
  const NATURE = /\b(national park|nature|parks?|parque|parc|parco|gardens?|jardin|jard\u00edn|giardino|botanic(al)?|beach(es)?|playa|plage|spiaggia|viewpoint|lookout|mirador|miradouro|belvedere|hills?|mount|mountain|peak|summit|cliffs?|cape|gorge|canyon|waterfalls?|falls|lakes?|lagoon|forest|woods|dunes?|volcano|crater|glacier|valley)\b/i;
  const NOT_NATURE = /square|plaza|piazza|street|old town|old city|altstadt|innere stadt|innenstadt|centro storico|casco antiguo|vieille ville|quarter|district|neighbo|promenade|waterfront|harbou?r|bridge|fountain|monument|statue|avenue|boulevard|market|\bzoo|aquarium|water ?park|theme park|amusement|stadi(um|on)|arena/i;
  E.isNature = s => { if (!s || !E.has(s, "open-air")) return false; const t = (s.category || "") + " " + (s.name || ""); return NATURE.test(t) && !NOT_NATURE.test(t); };
  // Open air (R-14): a place whose kind or name says an open place, and nothing in it says a door. Its opening hours are
  // never asked: a square is never "hours not confirmed, check before you go", nor kept to the hours assumed for a place
  // with a door. ONE rule, read by the app (its tags and hours, live.js) and by the planner. A lighthouse is not a house
  // (E113). A square is often named in its own language, and a village is a village by its kind (E132, Dec 24 2026: a
  // square named in Portuguese, a port, a bayfront and two villages were told to check their opening hours).
  const SQUARES = "square|plaza|piazza|platz|\\bpla[\u00e7c]a\\b|\\bpra[\u00e7c]a\\b|\\bpraza\\b|plein|n[\u00e1a]m[\u011be]st[\u00edi]|n[\u00e1a]mestie|\\brynek\\b|\\btrg\\b|meydan[\u0131i]";
  // ...and so are its streets, bridges, fountains and city gates (Dec 24 2026: a street, a bridge, a fountain and a city
  // gate, each named in its own language, were asked for their opening hours).
  const ABROAD = "\\bv[i\u00ed]a\\b|\\bcalle\\b|\\bcarrer\\b|\\brua\\b|\\bstrada\\b|stra(\u00df|ss)e\\b|gasse\\b|\\bulica\\b|\\bcaddesi\\b|\\bsoka[k\u011f]|\\bramblas?\\b|\\bpaseo\\b|\\bpasseig\\b|\\bavenida\\b|\\bavinguda\\b|\\blungomare\\b|\\bcorso\\b|\\bpont\\b|\\bponte\\b|\\bpuente\\b|\\bmost\\b|k\u00f6pr\u00fcs\u00fc|br\u00fccke\\b|\\bfontana\\b|\\bfuente\\b|\\bfontaine\\b|brunnen\\b|\\b(?:porta|puerta|porte)\\b";
  // ...and so is an old town by the words for one, in English and in its own language (Dec 26 2026, E158: an old city, a
  // historic centre and an old town named in its own language were read as places with a door, asked for their opening
  // hours and kept to 9 am-5 pm, so never planned in an evening). Its walls and gates are not the town: they keep theirs.
  const OLD_TOWNS = "old city(?! ?walls?| ?gates?)|old quarter|historic (?:centre|center|quarter|district)|altstadt\\b|centro storico|centro hist[o\u00f3]rico|casco (?:antiguo|viejo|hist[o\u00f3]rico)|vieille ville|ciutat vella|stare miasto|star[e\u00e9] m[e\u011b]sto|gamla stan";
  // Public spaces: open at any hour, by their name alone.
  const PUBLIC_RE = new RegExp(SQUARES + "|" + ABROAD + "|" + OLD_TOWNS + "|street|promenade|old town|quarter|district|neighbo|harbou?r|waterfront|(?:bay|sea|river|lake)front|\\bport of\\b|bridge|canal|market street|boulevard|avenue|fountain", "i");
  // Open places that can have gates and hours of their own (a park, a garden, a hill, a beach, a walk, a viewpoint, a
  // monument): open air when a guide lists them with their kind, never by a name alone.
  const OPEN_RE = new RegExp(PUBLIC_RE.source + "|park|garden|hill|beach|viewpoint|walk|monument|statue", "i");
  // A door is a door in any language: a museum, a church or a palace named in its own, and a cemetery or a building on a
  // street of its name (Dec 24 2026: with the squares and streets above read in every language, a church named for its square
  // must never read as the square, nor a cemetery named for its street as the street).
  const DOORS_ABROAD = "museo|mus\u00e9e|museu|muzeum|m\u00fazeum|m\u00fczesi|kirche|kirkja|kyrka|kirke|\\bkerk\\b|igreja|iglesia|\u00e9glise|chiesa|duomo|cattedrale|catedral|cath\u00e9drale|kostel|ko\u015bci\u00f3\u0142|crkva|\\bcamii?\\b|palazzo|palacio|palais|palau|pal\u00e1cio|\\bpa\u00e7o|schloss|castillo|kasteel|torre|\\bturm\\b|bas\u00edlica|basilique|convento|kloster|kl\u00e1\u0161ter|teatro|th\u00e9\u00e2tre|biblioteca|biblioth\u00e8que|galleria|galer\u00eda|galerie|sinagoga|synagoge|mezquita|mesquita|moschea|saray|friedhof|cimeti\u00e8re|cimitero|cementerio|cemit\u00e9rio|h\u0159bitov|cmentarz|groblje|mezarl";
  // ...and so is a place with gates and hours of its own, whatever its kind or name says beside: a zoo, an aquarium, a
  // water park or a park with rides (Dec 26 2026, E155: two zoos and an aquarium of the kind "Zoo or park", a zoo and two
  // water parks with "park" or "Gardens" in their names were read as open air: planned at any hour, their hours never read).
  const GATES = "\\bzoo|zoolog|tierpark|aquarium|acquario|acuario|aqu\u00e1rio|oceanari|dolphinarium|delfinario|water ?park|aqua ?park|theme park|amusement park|safari park|wildlife park";
  const DOOR_RE = new RegExp("museum|gallery|palace|castle|castel|chateau|ch\u00e2teau|fort|church|cathedral|basilica|chapel|mosque|synagogue|temple|monaster|abbey|library|tower|house|hall|theat|tomb|cemetery|graveyard|building|dormitor|" + GATES + "|" + DOORS_ABROAD, "i");
  const doorIn = t => DOOR_RE.test(t.replace(/lighthouses?/gi, " "));
  E.isOpenAir = s => { if (!s) return false; const t = (s.category || "") + " " + (s.name || ""); return !doorIn(t) && (OPEN_RE.test(t) || /^\s*(village|town|hamlet)\s*$/i.test(String(s.category || ""))); };
  // A sight known by its name alone (one the places file adds to a short guide: its kind isn't known) is open air only
  // when the name can only be a public space: a hill can be inside a ticketed park, a park can have gates and hours.
  E.isPublicSpace = s => { if (!s) return false; const t = String(s.name || ""); return !doorIn(t) && PUBLIC_RE.test(t); };
  // Sunrise and sunset for the place on a date, on its own clock (offset: minutes ahead of UTC that day); null when its
  // clock is not known, or the sun neither rises nor sets that day (nothing is assumed then).
  E.daylight = (s, iso, offset) => { const x = s && E.fin(s.lat) && E.fin(s.lng) ? E.sunAt(s.lat, s.lng, iso, offset) : null; return x && E.fin(x.rise) && E.fin(x.set) && x.set > x.rise ? { rise: x.rise, set: x.set } : null; };
  // A day's facts for each place out in nature with no hours of its own that day are the sun's: the planner then waits
  // for it, fits it and gives it up exactly as a place with hours, and the screens say daylight, never "open". d.offset:
  // the day's clock, as the app gives it (a zone saved on the day, or the one zone of its country); none, no change.
  E.withDaylight = (d, city) => {
    if (!d || !d.date || !E.fin(d.offset) || !city) return d; let sites = null;
    for (const s of (city.sites || []).concat(city.farther || [])) { if (!E.isNature(s)) continue;
      const have = (d.sites || {})[s.id]; if (have && (have.closed || (have.oh && have.oh.spans && have.oh.spans.length))) continue;
      const dl = E.daylight(s, d.date, d.offset); if (!dl) continue;
      if (!sites) sites = Object.assign({}, d.sites || {});
      const f = Object.assign({}, have || {}, { oh: { spans: [[dl.rise, dl.set]], last: null }, daylight: dl }); delete f.allDay; sites[s.id] = f; }
    return sites ? Object.assign({}, d, { sites }) : d;
  };

  // ---------- the map's opening_hours ----------
  const WD = "(?:Su|Mo|Tu|We|Th|Fr|Sa)", MO = "(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)";
  const VAR = { sunrise: 1, sunset: 1, dawn: 1, dusk: 1 };
  // Minutes for a time token: "08:30", "24:00", "sunset", "(sunset-01:00)". null when the sun is needed but unknown.
  function tmin(tok, ctx, iso) {
    tok = tok.trim(); let m = /^(\d{1,2}):(\d{2})$/.exec(tok); if (m) return +m[1] * 60 + +m[2];
    m = /^\(?\s*(sunrise|sunset|dawn|dusk)\s*(?:([+-])\s*(\d{1,2}):(\d{2}))?\s*\)?$/.exec(tok); if (!m) throw new Error("time " + tok);
    const s = ctx && E.sunAt(ctx.lat, ctx.lng, iso, ctx.offset, /dawn|dusk/.test(m[1]) ? 6 : 0.833); if (!s || s.rise == null) return null;
    const base = /sunrise|dawn/.test(m[1]) ? s.rise : s.set; return base + (m[2] ? (m[2] === "-" ? -1 : 1) * (+m[3] * 60 + +m[4]) : 0);
  }
  // One end of a date range, for a year, as yyyymmdd: "Aug 31", or a moving date: "Mar Su[-1]" (the last Sunday of
  // March), "Oct Tu[2]" (the second Tuesday of October), "Mar Su[-1] +1 day" (the Monday after it; up to 6 days, as the library reads it).
  const END = new RegExp("^(" + MO + ")\\s+(?:(\\d{1,2})|(" + WD + ")\\[(-?[1-5])\\])(?:\\s*([+-])\\s*([1-6])\\s*days?)?$");
  function endOn(e, y) {
    const mo = MON.indexOf(e[1]) + 1, last = new Date(Date.UTC(y, mo, 0)).getUTCDate(); let d = e[2] ? +e[2] : null;
    if (d == null) { const w = DAYS.indexOf(e[3]), n = +e[4];
      d = n > 0 ? 1 + (w - new Date(Date.UTC(y, mo - 1, 1)).getUTCDay() + 7) % 7 + 7 * (n - 1) : last - (new Date(Date.UTC(y, mo - 1, last)).getUTCDay() - w + 7) % 7 - 7 * (-n - 1);
      if (d < 1 || d > last) throw new Error("date " + e[0]); }
    // (a day added or taken that crosses into another year is not read: the library reads it otherwise)
    const x = new Date(Date.UTC(y, mo - 1, d) + (e[5] ? (e[5] === "-" ? -1 : 1) * e[6] * 864e5 : 0)); if (x.getUTCFullYear() !== y) throw new Error("date " + e[0]);
    return x.getUTCFullYear() * 10000 + (x.getUTCMonth() + 1) * 100 + x.getUTCDate();
  }
  // A date range from or to a moving date ("Mar Su[-1]-Aug 31": from the last Sunday of March; "Mar 16-Oct Su[-1]"),
  // read as the opening_hours library reads it; a range that ends before it starts runs into the next year
  // ("Oct Su[-1]-Mar Su[-1]"). Months and then a weekday ("Apr-Oct Su[-1]") is no such range: the weekday of each month.
  // A year on either end is not read (the library reads one only in some places): such hours stay not confirmed.
  function movingHit(part, p) {
    const m = new RegExp("^(.+?)\\s*-\\s*(" + MO + "\\b.*)$").exec(part), a = m && END.exec(m[1].trim()), b = m && END.exec(m[2].trim());
    if (!a || !b) throw new Error("range " + part);
    const t = p.y * 10000 + p.m * 100 + p.d;
    return [p.y - 1, p.y].some(y => { const lo = endOn(a, y); let hi = endOn(b, y); if (hi < lo) hi = endOn(b, y + 1); return t >= lo && t <= hi; });
  }
  // Does a month-day selector ("Apr-Oct", "Apr 01-Oct 31", "Dec 25", "Jun 21-Sep 02", "easter", "2027 May 01",
  // "Mar Su[-1]-Aug 31") cover the date?
  function mdHit(sel, iso) {
    const p = ymd(iso), md = (mo, d) => mo * 100 + d, today = md(p.m, p.d);
    // A day named with no month ("Dec 24,25,31", "Dec 24-26,31", "2027 Dec 24,25") is in the month (and year) named
    // last before it.
    let mon = null, yr = null;
    return sel.split(",").some(part => {
      part = part.trim(); if (!part) return false;
      if (new RegExp(WD + "\\[").test(part)) { const ms = part.match(new RegExp(MO, "g")); mon = ms[ms.length - 1]; yr = null; return movingHit(part, p); }
      if (/^\d{1,2}(?:\s*-\s*\d{1,2})?$/.test(part)) { if (!mon) throw new Error("day " + part); part = (yr ? yr + " " : "") + mon + " " + part.replace(/\s*-\s*/, "-"); }
      else { const ms = part.match(new RegExp(MO, "g")), ys = part.match(/\b\d{4}\b/g); if (ms) mon = ms[ms.length - 1]; yr = ys ? ys[ys.length - 1] : null; }
      // "2027 Jan 11-2027 Feb 17": a range with years is read as whole dates.
      let m = /^(\d{4})\s+(\S+(?:\s+\d{1,2})?)\s*-\s*(?:(\d{4})\s+)?(\S+(?:\s+\d{1,2})?)$/.exec(part);
      if (m && new RegExp("^" + MO).test(m[2]) && new RegExp("^" + MO).test(m[4])) { const one = (y, s, end) => { const x = new RegExp("^(" + MO + ")(?:\\s+(\\d{1,2}))?$").exec(s.trim()); if (!x) throw new Error("month " + s);
          const mo = MON.indexOf(x[1]) + 1, d = x[2] ? +x[2] : end ? new Date(Date.UTC(y, mo, 0)).getUTCDate() : 1; return y * 10000 + mo * 100 + d; };
        const lo = one(+m[1], m[2], false), hi = one(m[3] ? +m[3] : +m[1], m[4], true), t = p.y * 10000 + p.m * 100 + p.d; return t >= lo && t <= hi; }
      m = /^(\d{4})\s+(.*)$/.exec(part); if (m) { if (+m[1] !== p.y) return false; part = m[2]; }
      if (/^easter(\s*[+-]\d+\s*days?)?$/.test(part)) { const off = /([+-]\d+)/.exec(part); return addDays(E.easter(p.y), off ? +off[1] : 0) === iso; }
      const one = s => { const x = new RegExp("^(" + MO + ")(?:\\s+(\\d{1,2}))?$").exec(s.trim()); if (!x) throw new Error("month " + s); return { m: MON.indexOf(x[1]) + 1, d: x[2] ? +x[2] : null }; };
      const r = part.split("-");
      if (r.length === 1) { const a = one(r[0]); return a.d == null ? a.m === p.m : md(a.m, a.d) === today; }
      if (r.length !== 2) throw new Error("range " + part);
      const a = one(r[0]); let bs = r[1].trim(); if (/^\d{1,2}$/.test(bs)) bs = MON[a.m - 1] + " " + bs; // "Jul 01-15"
      const b = one(bs), lo = md(a.m, a.d == null ? 1 : a.d), hi = md(b.m, b.d == null ? 31 : b.d);
      return lo <= hi ? today >= lo && today <= hi : today >= lo || today <= hi;
    });
  }
  // Does a weekday selector ("Mo-Fr", "Sa,Su", "Su[-1]", "Tu[1,3]", "PH", "SH") cover the date? flags: { ph, sh }.
  function wdHit(sel, iso, fl) {
    const dow = dowOf(iso), p = ymd(iso), lastDay = new Date(Date.UTC(p.y, p.m, 0)).getUTCDate();
    // (a comma inside brackets lists weeks of the month, "Tu[1,3]": not another weekday)
    return sel.split(/,(?![^\[]*\])/).some(part => {
      part = part.trim(); if (part === "PH") return !!fl.ph; if (part === "SH") return !!fl.sh;
      let m = new RegExp("^(" + WD + ")\\[([-\\d,\\s]+)\\]$").exec(part);
      if (m) { if (DAYS.indexOf(m[1]) !== dow) return false; return m[2].split(",").some(k => { k = +k; return k > 0 ? Math.ceil(p.d / 7) === k : Math.ceil((lastDay - p.d + 1) / 7) === -k; }); }
      m = new RegExp("^(" + WD + ")(?:-(" + WD + "))?$").exec(part); if (!m) throw new Error("day " + part);
      const a = DAYS.indexOf(m[1]), b = m[2] ? DAYS.indexOf(m[2]) : a; return a <= b ? dow >= a && dow <= b : dow >= a || dow <= b;
    });
  }
  const isoWeek = iso => { const d = dt(iso), day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day + 3); const f = new Date(Date.UTC(d.getUTCFullYear(), 0, 4)); return 1 + Math.round(((d - f) / 864e5 - 3 + ((f.getUTCDay() + 6) % 7)) / 7); };
  // One rule ("Apr-Oct: Mo-Su 08:00-20:00") split into its selectors and what it says about time.
  function parseRule(rule) {
    let r = rule.trim(), comment = null;
    const cm = /\u0001(\d+)\u0001\s*$/.exec(r); if (cm) { comment = QUOTED[+cm[1]]; r = r.slice(0, cm.index).trim(); }
    if (/\u0001/.test(r)) throw new Error("comment inside a rule");
    const out = { years: null, md: null, weeks: null, wd: null, times: null, state: "open", comment };
    let m = new RegExp("^(\\d{4}(?:-\\d{4})?(?:\\s*,\\s*\\d{4}(?:-\\d{4})?)*)(?:\\s*:\\s*|\\s+(?=" + WD + "|PH|SH|\\d\\d:|off|closed|open))").exec(r); if (m) { out.years = m[1]; r = r.slice(m[0].length); }
    // Month-day part: everything up to the weekday or time part, ending at an optional ":".
    // A date range from or to a moving date ("Mar Su[-1]-Aug 31", "Mar 16-Oct Su[-1]", "Mar Su[-1] +1 day-Oct 31") is one
    // month-day selector, as the opening_hours library reads it (R-14, Dec 26 2026: such hours were read as not
    // confirmed, or as the last Sunday alone, open on no other day of the range).
    const DN = "\\d{1,2}(?!\\d|:\\d)", ON = MO + "\\s+", MOVE = ON + WD + "\\[-?[1-5]\\](?:\\s*[+-]\\s*[1-6]\\s*days?\\b)?";
    const MDP = "(?:" + MOVE + "\\s*-\\s*(?:" + MOVE + "|" + ON + DN + ")|" + ON + DN + "\\s*-\\s*" + MOVE + "|(?:\\d{4}\\s+)?(?:" + MO + "(?:\\s+" + DN + ")?(?:\\s*-\\s*(?:(?:\\d{4}\\s+)?" + MO + "(?:\\s+" + DN + ")?|" + DN + "))?|easter(?:\\s*[+-]\\d+\\s*days?)?))";
    m = new RegExp("^(" + MDP + "(?:\\s*,\\s*(?:" + MDP + "|" + DN + "(?:\\s*-\\s*" + DN + ")?))*)(?:\\s*:\\s*|\\s+|$)").exec(r);
    if (m) { out.md = m[1].trim(); r = r.slice(m[0].length); }
    m = /^week\s+([\d\-,\/\s]+?)(?::\s*|\s+(?=[A-Z]|\d{1,2}:))/.exec(r); if (m) { out.weeks = m[1].trim(); r = r.slice(m[0].length); }
    // "PH Mo-Fr", "PH Su" (a space, not a comma): the public holidays that fall on those weekdays, both must hold.
    const WDS = WD + "(?:\\[[-\\d,\\s]+\\])?(?:-" + WD + ")?";
    m = new RegExp("^(PH|SH)\\s+(" + WDS + "(?:\\s*,\\s*" + WDS + ")*)(?::\\s*|\\s+|$)").exec(r);
    if (m) { out.wd = m[1]; out.wdAnd = m[2].replace(/\s+/g, ""); r = r.slice(m[0].length); }
    else { m = new RegExp("^((?:" + WD + "(?:\\[[-\\d,\\s]+\\])?(?:-" + WD + ")?|PH|SH)(?:\\s*,\\s*(?:" + WD + "(?:\\[[-\\d,\\s]+\\])?(?:-" + WD + ")?|PH|SH))*)(?::\\s*|\\s+|$)").exec(r);
      if (m) { out.wd = m[1].replace(/\s+/g, ""); r = r.slice(m[0].length); } }
    r = r.trim();
    const st = /\b(off|closed|open|unknown)\s*$/.exec(r); if (st) { out.state = st[1] === "closed" ? "off" : st[1]; r = r.slice(0, st.index).trim(); }
    if (r) out.times = r;
    else if (out.state === "open") out.times = "00:00-24:00";
    return out;
  }
  // "Mo-Fr 09:00-17:00, Sa 10:00-14:00" holds two rules; "Jan 01,May 01,Dec 25 off" and "Sa,Su 10:00-14:00" one each:
  // a comma starts another rule only right after a time or a state word.
  // Quoted comments are set aside before the rules are split, so a ";" or "," inside one ("closed; reopening in May")
  // never splits a rule; each comes back on its own rule.
  let QUOTED = [];
  function splitAdd(part) {
    const out = []; let cur = "";
    part.split(",").forEach((bit, k) => {
      if (k && new RegExp("(\\d\\d:\\d\\d\\+?|\\)|\\b(off|closed|open|unknown)|\u0001)\\s*$").test(cur) && new RegExp("^\\s*(" + WD + "|PH|SH|" + MO + "|easter|week\\b|\\d{4}\\s)").test(bit)) { out.push(cur); cur = bit; }
      else cur = k ? cur + "," + bit : bit;
    });
    out.push(cur); return out.map(x => x.trim()).filter(Boolean);
  }
  function ruleHits(R, iso, fl) {
    const p = ymd(iso);
    if (R.years && !R.years.split(",").some(y => { const [a, b] = y.split("-").map(Number); return p.y >= a && p.y <= (b || a); })) return false;
    if (R.md && !mdHit(R.md, iso)) return false;
    if (R.weeks) { const w = isoWeek(iso); if (!R.weeks.split(",").some(x => { const m = /^(\d+)(?:-(\d+))?(?:\/(\d+))?$/.exec(x.trim()); if (!m) throw new Error("week"); const a = +m[1], b = m[2] ? +m[2] : a, s = m[3] ? +m[3] : 1; return w >= a && w <= b && (w - a) % s === 0; })) return false; }
    if (R.wd && !wdHit(R.wd, iso, fl)) return false;
    if (R.wdAnd && !wdHit(R.wdAnd, iso, fl)) return false;
    return true;
  }
  function spansOf(R, ctx, iso) {
    if (!R.times) return [];
    return R.times.split(/\s*,\s*/).map(x => {
      x = x.trim(); const plus = /\+$/.test(x); x = x.replace(/\+$/, "");
      const m = /^(.+?)\s*-\s*(.+)$/.exec(x.replace(/\)\s*-\s*/, ")-"));
      if (!m) { if (plus) { const a = tmin(x, ctx, iso); return a == null ? null : [a, Math.max(a + 240, 24 * 60), "open-ended"]; } throw new Error("span " + x); }
      const a = tmin(m[1], ctx, iso), b0 = tmin(m[2], ctx, iso); if (a == null || b0 == null) return null;
      if (b0 <= a && b0 > 6 * 60) throw new Error("span " + x); // "09:00-8:00" is a typo, not a night opening
      const b = b0 <= a ? b0 + 1440 : b0; return [a, b];
    });
  }
  // The rules of one opening_hours string, read for one date with known flags: { spans, comment } or null (unclear).
  function evalOsm(text, iso, ctx, fl) {
    // "||" separates fallback rules: one applies only when no earlier rule matched the date.
    QUOTED = []; text = text.replace(/"([^"]*)"/g, (m, c) => "\u0001" + (QUOTED.push(c) - 1) + "\u0001");
    if (/"/.test(text)) throw new Error("unclosed comment");
    const groups = text.split("||").map(g => g.trim()).filter(Boolean); let spans = null, comment = null, unknown = false, matched = false;
    for (const g of groups) {
      if (matched) break;
      // ";" starts a rule that overrides; "," before a selector adds a rule ("Mo-Fr 09:00-17:00, Sa 10:00-14:00").
      const rules = []; g.split(";").forEach(part => { part = part.trim(); if (!part) return;
        splitAdd(part).forEach((b, k) => rules.push({ R: parseRule(b), add: k > 0 })); });
      // Every rule's times are read on every date, whether or not the rule names the date: a rule read only in part
      // ("Mo - Fr 10:00 - 17:00", "08:00-01:00Sa-Su 09:00-01:00") makes the hours unreadable on every date, never "closed"
      // on the dates its broken part would have named (R-14, Dec 23 2026: 5 places in the data were read shut all day).
      for (const { R } of rules) if (R.times) spansOf(R, null, iso);
      for (const { R, add } of rules) {
        if (!ruleHits(R, iso, fl)) continue; matched = true;
        // A rule that says it isn't sure ("unknown", or a note like "by appointment") makes the date unknown, until a
        // later rule for the same date overrides it.
        const unsure = R.state === "unknown" || (!!R.comment && R.state !== "off" && (!R.times || /appointment|request|varies|irregular|services|events?|season|weather|call|ask|tour|unknown|maybe|check/i.test(R.comment)));
        // "We 12:00-14:00 off" closes those hours only (the way mappers mean it); a bare "off" closes the day.
        if (R.state === "off" && R.times && spans) { const cut = spansOf(Object.assign({}, R, { state: "open" }), ctx, iso); if (cut.some(x => x == null)) return null;
          spans = spans.flatMap(([a, b]) => cut.reduce((l, [c, d]) => l.flatMap(([p, q]) => d <= p || c >= q ? [[p, q]] : [[p, c], [d, q]].filter(([u, v]) => v > u)), [[a, b]])); continue; }
        // An added rule that closes ("Mo-Su 11:00-17:00, Mo off", "Mo-Fr 09:00-17:00, PH off") closes the days it names,
        // as a rule after ";" does: the opening_hours library and the mappers read it so (R-14, Dec 23 2026: read as
        // adding nothing, a café the map says is shut on Mondays was planned for a Monday lunch, and 8 places in the data
        // were open on days their map hours close). A rule added after it opens hours again ("..., Mo off, Mo 12:00-14:00").
        if (R.state === "off" && !R.times && add) { spans = []; unknown = false; comment = R.comment || null; continue; }
        const s = R.state === "off" || R.state === "unknown" ? [] : spansOf(R, ctx, iso); if (s.some(x => x == null)) return null;
        spans = add && spans ? spans.concat(s) : s; unknown = add ? unknown || unsure : unsure; comment = unsure ? (R.comment || "hours unknown") : R.comment || (add ? comment : null);
      }
    }
    if (unknown) return { unknown: true, why: comment };
    return { spans: spans || [], comment, matched };
  }
  // Read one opening_hours string for one date: { known, spans, closed, src } or { known: false, why }.
  // ctx: { holiday (true/false/undefined when the date's holiday status isn't known), lat, lng, offset }.
  E.readOsm = (text, iso, ctx) => {
    // Two rules written with only a space between them ("Tu-Sa 12:00-15:00 Tu-Sa 18:00-22:00", common on the map) are read as
    // the opening_hours library and the mappers mean them: both apply (Nov 23, the independent lunch check found a lunch
    // at 11:45 at a place opening at noon, whose hours this reader had left unknown).
    // Typing slips the opening_hours library and the mappers read past (Dec 23 2026, R-14: read as written words instead,
    // 15 places were read open at hours their map closes): a weekday run into its time ("Sa18:30"), spaces around a
    // dash ("Mo - Th", "Tu- Sa", "10:00 - 17:00"), a weekday in capitals or three letters ("SA", "Sun"). Outside quoted
    // notes only.
    const slips = t => t.split('"').map((x, k) => k % 2 ? x : x
      .replace(/\b(MO|TU|WE|TH|FR|SA|SU)\b/g, d => d[0] + d[1].toLowerCase())
      .replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\b/g, d => d.slice(0, 2))
      .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su|PH)(?=\d{1,2}:\d\d)/g, "$1 ")
      .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)\s*-\s*(Mo|Tu|We|Th|Fr|Sa|Su)\b/g, "$1-$2")
      .replace(/(\d{1,2}:\d\d)(?:\s+-\s*|\s*-\s+)(?=\d{1,2}:\d\d)/g, "$1-")).join('"');
    const h = slips(String(text || "").trim()).replace(/(\d{1,2}:\d{2}\+?)\s+(?=(?:Mo|Tu|We|Th|Fr|Sa|Su|PH)\b)/g, "$1, ")
      .replace(/(\d{1,2}:\d{2}\+?)\s+(?=\d{1,2}:\d{2})/g, "$1, "); ctx = ctx || {}; // "12:30-15:00 19:00-22:00": two spans, the comma left out (Nov 23 gate: Lisbon)
    if (!h || !ymd(iso)) return { known: false, why: "" };
    if (/^24\/7$/.test(h)) return { known: true, allDay: true, spans: [[0, 1440]] };
    const once = fl => {
      const today = evalOsm(h, iso, ctx, fl); if (!today || today.unknown) return today;
      // Spans running past midnight from the day before ("Fr 20:00-02:00") open the small hours of this date.
      const prev = evalOsm(h, addDays(iso, -1), ctx, { ph: fl.prevPh, sh: fl.sh });
      const carry = prev && !prev.unknown ? prev.spans.filter(([, b]) => b > 1440).map(([, b]) => [0, b - 1440]) : [];
      return { spans: carry.concat(today.spans), comment: today.comment, matched: today.matched };
    };
    // Unclear flags (a holiday status not known; school holidays, which no source here gives) are read both ways: when
    // the answers differ, the hours for the date are unknown.
    const phs = ctx.holiday == null ? [false, true] : [!!ctx.holiday], shs = [false, true];
    let res = null;
    try {
      for (const ph of phs) for (const sh of shs) {
        const r = once({ ph, sh, prevPh: !!ctx.prevHoliday }); if (!r) return { known: false, why: "the hours depend on the sun and the place's clock isn't known" };
        if (r.unknown) return { known: false, why: r.why || "the map's hours say so" };
        const key = JSON.stringify(r.spans);
        if (res && res.key !== key) return { known: false, why: sh ? "the hours change in school holidays" : "the hours may differ on a public holiday" };
        res = { key, r };
      }
    } catch (e) { return { known: false, syntax: true, why: "the map's hours aren't in a form Kairoute reads (" + h.slice(0, 60) + ")" }; }
    const spans = E.mergeSpans(res.r.spans);
    if (spans.length === 1 && spans[0][0] <= 0 && spans[0][1] >= 1440) return { known: true, allDay: true, spans: [[0, 1440]] };
    return { known: true, closed: !spans.length, spans, note: res.r.comment || "" };
  };
  E.mergeSpans = l => l.map(x => [Math.max(0, x[0]), Math.min(1440 + 360, x[1])]).filter(x => x[1] > x[0]).sort((a, b) => a[0] - b[0])
    .reduce((a, x) => { const t = a[a.length - 1]; if (t && x[0] <= t[1]) t[1] = Math.max(t[1], x[1]); else a.push([x[0], x[1]]); return a; }, []);

  // ---------- written hours (guides, Wikivoyage) ----------
  // Written hours are turned into the map's form, then read by the same rules. Words that change the meaning but
  // aren't understood ("except during services", "by appointment", "varies") make the hours unknown, never ignored.
  const D2 = d => d[0].toUpperCase() + d.slice(1);
  // Day names and closings in other languages, which written hours aren't translated from: a range or list of short day
  // names ("lu-ve", "so - do", "ma-vr": any two short words joined as a range, since English days and months are written
  // as the map writes them by then), one right before a time, a full day name, or a word for closed.
  const F2 = "lu|ma|me|mi|je|ju|ve|vi|di|do|so|gi|po|út|st|čt|pá|ne|sá|lun|mer|mié|mie|jeu|jue|ven|vie|sam|sáb|sab|dim|dom|seg|ter|qua|qui|sex|pon|wt|śr|czw|pt|sob|nie|pzt|sal|çar|per|cum|cmt|paz|wo|vr|za|zo|ti|ke|pe|man|tir|ons|tor|fre|lør|lör|søn|sön|mån|tis|uto|sri|čet|pet|sub|ned";
  const FOREIGN_DAYS = new RegExp("(?<!\\p{L})(?:\\p{Ll}{2,3}\\.?\\s*-\\s*\\p{Ll}{2,3}(?!\\p{L})|(?:" + F2 + ")\\.?\\s*(?:-|,|/|&)\\s*(?:" + F2 + "|Mo|Tu|We|Th|Fr|Sa|Su)(?!\\p{L})|(?:Mo|Tu|We|Th|Fr|Sa|Su)\\s*(?:-|,|/|&)\\s*(?:" + F2 + ")(?!\\p{L})|(?:" + F2 + ")\\.?\\s*\\d\\d:\\d\\d|(?:lunes|martes|miércoles|jueves|viernes|sábado|domingo|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag|lunedì|martedì|mercoledì|giovedì|venerdì|sabato|domenica|segunda|terça|quarta|quinta|sexta|fechado|cerrado|chiuso|fermé|geschlossen|ruhetag|zavřeno|kapalı)(?!\\p{L}))", "u");
  const FULLDAY = [["sundays?|sun\\.?", "Su"], ["mondays?|mon\\.?", "Mo"], ["tuesdays?|tues?\\.?", "Tu"], ["wednesdays?|wed\\.?", "We"], ["thursdays?|thurs?\\.?|thu\\.?", "Th"], ["fridays?|fri\\.?", "Fr"], ["saturdays?|sat\\.?", "Sa"]];
  const MONTHS = [["january|jan\\.?", "Jan"], ["february|feb\\.?", "Feb"], ["march|mar\\.?", "Mar"], ["april|apr\\.?", "Apr"], ["may", "May"], ["june|jun\\.?", "Jun"], ["july|jul\\.?", "Jul"], ["august|aug\\.?", "Aug"], ["september|sept?\\.?", "Sep"], ["october|oct\\.?", "Oct"], ["november|nov\\.?", "Nov"], ["december|dec\\.?", "Dec"]];
  const UNSURE = /appointment|request|varies|vary|variable|irregular|depend|during (?:services|mass|prayers?|events?|ceremon)|except (?:during|for (?:services|mass|events))|weather|seasonal|subject to|when (?:there|open)|not open to|tours? only|guided only|private|reservation only|ring|call ahead|by arrangement|occasionally|sometimes|some days|certain days|usually|typically|generally|currently closed|temporarily|renovation|restoration|closed until|reopen/i;
  // Seasons in words: summer and winter as most sights mean them. Where "summer hours" start differs from place to
  // place (April, May, June; or end in September or October) the date is read both ways, and if the answers differ the
  // shorter hours are planned and the plan says the hours change around this date.
  const seasonOf = (iso, lat) => { const m = ymd(iso).m, south = E.fin(lat) && lat < -10, mm = south ? ((m + 5) % 12) + 1 : m;
    return mm >= 6 && mm <= 8 ? ["summer"] : mm === 12 || mm <= 3 || mm === 11 ? ["winter"] : ["summer", "winter"]; };
  function toOsm(text, season) {
    let t = " " + String(text || "").toLowerCase().replace(/[–—−‒]/g, "-").replace(/[ː∶：]/g, ":").replace(/\u00a0/g, " ").replace(/\s+/g, " ") + " ";
    // Times: "9am", "9.30 a.m.", "noon", "midnight", "9h30", "17h" -> "09:30"
    // A two-letter day glued to its time ("Mo-Fr11:30-13:30") is read apart (R-14, Dec 24 2026).
    t = t.replace(/\b(mo|tu|we|th|fr|sa|su)(?=\d{1,2}[:.]\d\d)/g, "$1 ");
    t = t.replace(/\bnoon\b|\bmidday\b/g, "12:00").replace(/\bmidnight\b/g, "24:00");
    t = t.replace(/(\d{1,2})h(\d{2})?\b/g, (_, h, m) => h + ":" + (m || "00"));
    t = t.replace(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(a\.?m\.?|p\.?m\.?)(?![a-z])/g, (_, h, m, ap) => { let x = +h % 12; if (/^p/.test(ap)) x += 12; return String(x).padStart(2, "0") + ":" + (m || "00"); });
    t = t.replace(/\b(\d{1,2}) : (\d{2})\b/g, "$1:$2"); // "12 : 00"
    t = t.replace(/\b(\d{1,2})[:.](\d{2})\b/g, (_, h, m) => String(+h).padStart(2, "0") + ":" + m);
    t = t.replace(/(\d\d:\d\d)(?=[a-z])/g, "$1 "); // "08:00-01:00sa-su" (R-14, Dec 24 2026)
    // "an hour before sunset", "sunset", "dusk": the sun's times, as the map writes them
    t = t.replace(/\b(?:about |around |approximately )?(an?|one|two|1|2|half an?|30 min(?:utes)?|45 min(?:utes)?) ?(hours?|hrs?|h)? before (sunset|dusk)\b/g, (_, n, u, w) => { const m = /half|30/.test(n) ? 30 : /45/.test(n) ? 45 : /two|2/.test(n) ? 120 : 60; return "{" + w + "-" + String(m / 60 | 0).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0") + "}"; });
    t = t.replace(/\b(?:until |till |to )?(sunset|dusk)\b(?![-:)])/g, " $1").replace(/\b(sunrise|dawn)\b(?![-:)])/g, "$1");
    t = t.replace(/\b(about|around|approximately|approx\.?|roughly|ca\.)\s+/g, "");
    const TT = "(?:\\d\\d:\\d\\d|\\{?(?:sunrise|sunset|dawn|dusk)(?:-\\d\\d:\\d\\d)?\\}?)";
    t = t.replace(new RegExp("(" + TT + ")\\s*(?:-|to|until|till|til)\\s*(" + TT + ")", "g"), "$1-$2");
    // "9-5", "10-6" with no minutes: a day's hours only when the second number is smaller (afternoon) or both are hours
    t = t.replace(/(^|[\s(,;])(\d{1,2})\s*-\s*(\d{1,2})(?=[\s),;.]|$)/g, (all, pre, a, b) => { a = +a; b = +b; if (a < 5 || a > 12 || b > 12 || b < 1) return all; const bb = b <= a ? b + 12 : b < 8 ? b + 12 : b; return pre + String(a).padStart(2, "0") + ":00-" + String(bb).padStart(2, "0") + ":00"; });
    // Days
    t = t.replace(/\b(daily|every ?day|7 days(?: a week)?|all week|seven days(?: a week)?)\b/g, " Mo-Su ").replace(/\bweekdays\b/g, " Mo-Fr ").replace(/\b(weekends?|sat(?:urday)?s? (?:and|&) sun(?:day)?s?)\b/g, " Sa,Su ");
    t = t.replace(/\b(public|bank|national|religious) holidays?\b|\bholidays\b/g, " PH ");
    for (const [re, d] of FULLDAY) t = t.replace(new RegExp("\\b(?:" + re + ")(?![a-z])", "g"), d);
    // Two-letter days as the map writes them, lowercased above ("su-th", "Tu-Fr", "tu-Sa 12:00"): days when they stand as
    // days (a range or list of them, or right before a time), never as words. Before, they were dropped and the hours read
    // as every day ("Su-Th 9AM-9PM" open on Friday and Saturday; R-14, Dec 24 2026).
    t = t.replace(/\b(mo|tu|we|th|fr|sa|su)(\s*(?:-|,|\/|&)\s*)(mo|tu|we|th|fr|sa|su|Mo|Tu|We|Th|Fr|Sa|Su)\b/g, (_, a, x, b) => D2(a) + x + D2(b))
      .replace(/\b(Mo|Tu|We|Th|Fr|Sa|Su)(\s*(?:-|,|\/|&)\s*)(mo|tu|we|th|fr|sa|su)\b/g, (_, a, x, b) => a + x + D2(b))
      .replace(/\b(mo|tu|we|th|fr|sa|su)(?=\s*(?:\d\d:\d\d|off\b|closed\b))/g, D2).replace(/\bph\b/g, "PH");
    for (const [re, m] of MONTHS) t = t.replace(new RegExp("\\b(?:" + re + ")(?![a-z])", "g"), m);
    t = t.replace(/(Su|Mo|Tu|We|Th|Fr|Sa)\s*(?:-|to|through|thru|until)\s*(Su|Mo|Tu|We|Th|Fr|Sa)/g, "$1-$2").replace(/(Su|Mo|Tu|We|Th|Fr|Sa)\s*(?:,|&|and|\/)\s*(?=(Su|Mo|Tu|We|Th|Fr|Sa)\b)/g, "$1,");
    t = t.replace(/(Su|Mo|Tu|We|Th|Fr|Sa)\s*(?:,|&|and|\/)\s*(?=(Su|Mo|Tu|We|Th|Fr|Sa)\b)/g, "$1,");
    // (a time after a month is no day of it, and the space after the range stays: "Jul Aug 08:15", "Apr-Aug Tu-Su"; R-14, Dec 24 2026)
    t = t.replace(new RegExp("(" + MO + ")(?:\\s*(\\d{1,2})(?![:\\d]))?\\s*(?:-|to|through|until)\\s*(" + MO + ")(?:\\s*(\\d{1,2})(?![:\\d]))?", "g"), (_, a, ad, b, bd) => a + (ad ? " " + ad.padStart(2, "0") : "") + "-" + b + (bd ? " " + bd.padStart(2, "0") : ""));
    t = t.replace(new RegExp("(?<![:\\d])(\\d{1,2})\\s+(" + MO + ")\\b", "g"), (_, d, m) => m + " " + d.padStart(2, "0")); // "25 Dec" -> "Dec 25" (never a time's minutes: "16:00 Oct-Apr")
    // Seasons: "summer" and "winter" (with "high/low season") become the side that holds for this date.
    t = t.replace(/\bnon-summer\b/g, " @winter ").replace(/\b(high season|peak season|summer(?: time| months| season)?|in summer)\b/g, " @summer ").replace(/\b(low season|off[- ]season|winter(?: time| months| season)?|in winter)\b/g, " @winter ");
    t = t.replace(/(\d\d:\d\d)\s*(?:&|and|\+|\/)\s*(?=\d\d:\d\d)/g, "$1, ");
    // A new selector right after a time starts a new clause ("May-Sep Mo-Sa 10:00-18:00 Su 11:30-16:00 Oct-Apr ...").
    t = t.replace(/(\d\d:\d\d\}?\)?|sunset|dusk)\s+(?=(?:Su|Mo|Tu|We|Th|Fr|Sa|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|PH)\b)/g, "$1; ");
    // "daily except Tuesdays 10:00-18:00": the named days are closed, the hours are for the rest.
    t = t.replace(/,?\s*\bexcept(?: on)?\s+((?:Su|Mo|Tu|We|Th|Fr|Sa|PH)(?:[-,](?:Su|Mo|Tu|We|Th|Fr|Sa|PH))*)\b/g, "; closed $1; ");
    t = t.replace(/(\d\d:\d\d\}?|\))\s+(?=(?:except|closed|shut)\b)/g, "$1; ");
    // "(shorter in winter)": the hours given are the summer ones; the winter ones aren't listed.
    let shorter = null; t = t.replace(/\b(?:shorter|reduced|limited|fewer) (?:hours )?(?:in )?@(summer|winter)\b|@(summer|winter):? (?:shorter|reduced|limited)(?: hours)?/g, (_, a, b) => { shorter = a || b; return " "; });
    // Last entry: kept apart.
    let last = null; const le = /last (?:entry|admission|entrance|tickets?(?: sold)?)\s*(?:is\s*)?(?:at\s*)?(\d\d:\d\d)/.exec(t), lb = /last (?:entry|admission|entrance|tickets?)[^.;]{0,30}?(\d+)\s*(min|minutes|mins|hours?|hrs?|h)\b[^.;]{0,15}before/.exec(t);
    if (le) last = { at: le[1] }; else if (lb) last = { before: +lb[1] * (/^h/.test(lb[2]) ? 60 : 1) };
    t = t.replace(/last (?:entry|admission|entrance|tickets?)[^.;)]*/g, " ");
    // Split into clauses; each becomes one rule or a closed-days note.
    const rules = [], offs = []; let unsure = UNSURE.test(t);
    if (shorter && season === shorter) return { osm: "", unsure: true, last, why: shorter + " hours are shorter and not listed" };
    if (shorter && !/@(summer|winter)/.test(t)) t = t; // the main hours hold outside the shorter season
    // A comma in a list of days ("Mon, Wed-Fri 11:00-18:00") is no new clause: split there, only the last day kept its
    // hours and the others read shut (R-14, Dec 24 2026).
    const clauses = t.split(/[;.\n]|\)\s*|\(|(?<!\b(?:Su|Mo|Tu|We|Th|Fr|Sa|PH|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)(?: \d\d)?)),\s*(?=(?:closed|shut|except|Su|Mo|Tu|We|Th|Fr|Sa|@|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|PH)\b)/).map(x => x.trim()).filter(Boolean);
    let lastSeason = null;
    for (let c of clauses) {
      const sm = /@(summer|winter)/.exec(c); const sea = sm ? sm[1] : (/^(?:to|until|till)\s+\d\d:\d\d/.test(c) ? lastSeason : null); if (sm) lastSeason = sm[1];
      if (sea && season && sea !== season) continue; // the other season's hours
      c = c.replace(/@(summer|winter)/g, " ").trim();
      const closed = /\b(closed|shut|except|no entry|not open)\b|\boff$/.test(c);
      const days = (c.match(/\b(?:Su|Mo|Tu|We|Th|Fr|Sa)(?:-(?:Su|Mo|Tu|We|Th|Fr|Sa))?(?:,(?:Su|Mo|Tu|We|Th|Fr|Sa)(?:-(?:Su|Mo|Tu|We|Th|Fr|Sa))?)*\b|\bPH\b/g) || []).join(",");
      const mons = (c.match(new RegExp("\\b" + MO + "(?: \\d\\d(?![:\\d])(?:,\\s?\\d\\d?(?![:\\d]))*)?(?:-" + MO + "(?: \\d\\d(?![:\\d]))?)?\\b", "g")) || []).join(",");
      const spans = (c.match(/(?:\d\d:\d\d|sunrise|dawn)-(?:\d\d:\d\d|sunset|dusk|\{(?:sunset|dusk)-\d\d:\d\d\})/g) || []).join(",").replace(/\{/g, "(").replace(/\}/g, ")");
      // "(to 20:00 in summer)", "summer 20:00": the season's closing time
      const until = !spans && /(?:^|\s)(?:to|until|till|closes(?: at)?)?\s*(\d\d:\d\d)\s*$/.exec(c);
      // Days and dates listed as closings ("closed Mondays and Dec 27-Jan 1") close each, not only Mondays in those dates
      // (R-14, Dec 24 2026: read as one, the place was open every other Monday of the year).
      const each = days && mons && new RegExp("(?:Su|Mo|Tu|We|Th|Fr|Sa|PH)\\s*(?:,|&|\\band\\b)\\s*" + MO + "|" + MO + "(?:\\s*\\d\\d)?(?:-" + MO + "(?:\\s*\\d\\d)?)?\\s*(?:,|&|\\band\\b)\\s*(?:Su|Mo|Tu|We|Th|Fr|Sa|PH)\\b").test(c);
      if (closed && each) { offs.push(days + " off", mons + " off"); continue; }
      if (closed) { if (days || mons) offs.push((mons ? mons + (days ? " " : "") : "") + (days || "") + " off"); else if (!/\b(closed|shut) (?:to|for) (?:visitors|tourists) during\b/.test(c)) unsure = true; continue; }
      // Day names or a closing in another language beside the hours ("Mi-Sa 18:00-02:00", "Domingo fechado") aren't
      // translated, and are never read as every day: not confirmed (R-14, Dec 24 2026).
      if (FOREIGN_DAYS.test(c)) unsure = true;
      // Days or months with numbers that aren't read as hours ("Fr-Sa 12 - 2 am", "Sa 10.00 Uhr") are never left out: a day
      // left out was read shut, or open with the other days' hours (R-14, Dec 24 2026).
      if (!spans && !closed && (days || /\b(?:mo|tu|we|th|fr|sa|su)\b/.test(c)) && /\d/.test(c.replace(new RegExp(MO + " \\d\\d", "g"), " ").replace(/\b\d{4}\b/g, " "))) unsure = true;
      // A clause of hours alone right after one with days is more hours on those days ("Wed-Sun 13:00-16:00; 20:00-23:30"),
      // never every day (R-14, Dec 24 2026: read the map's way, it was open Mondays and Tuesdays 20:00-23:30).
      const prev = rules[rules.length - 1];
      if (spans && !days && !mons && !sea && prev && prev.sel && prev.spans) { prev.spans += "," + spans; continue; }
      if (spans) { rules.push({ sel: (mons ? mons + ": " : "") + (days ? days + " " : ""), spans }); continue; }
      if (until && sea) { rules.push({ until: until[1] }); continue; }
      if (/\d\d:\d\d/.test(c) || /\b(open|hours)\b/.test(c) && !/^open$/.test(c)) { if (!/^(open|hours|opening hours|open daily|daily)?\s*$/.test(c.replace(/Mo-Su|\b(?:Su|Mo|Tu|We|Th|Fr|Sa)\b/g, "").trim())) unsure = true; }
      else if (/[a-z]{4,}/.test(c.replace(/\b(and|also|the|open|from|on|at|in|for|daily|only|all|year|round|hours|is|are|it|times?)\b/g, ""))) unsure = true;
    }
    // A season's closing time ("summer 20:00") changes the closing of the rule before it.
    const out = []; rules.forEach(r => { if (r.until) { const p = out[out.length - 1]; if (p) p.spans = p.spans.replace(/-(\d\d:\d\d)$/, "-" + r.until); else unsure = true; } else out.push(Object.assign({}, r)); });
    if (!out.length && !offs.length) return { osm: "", unsure: true, last };
    // Hours with days named open only those days ("Tu-Su 09:00-17:00" is closed Mondays); hours with none are every day.
    const osm = out.map(r => (r.sel || "") + r.spans).concat(offs).join("; ");
    return { osm, unsure, last, offsOnly: !out.length };
  }
  // Written hours for one date: the same answer shape as readOsm, plus last entry.
  E.readText = (text, iso, ctx) => {
    ctx = ctx || {}; const seasons = seasonOf(iso, ctx.lat);
    const reads = seasons.map(s => { const x = toOsm(text, s); return Object.assign(x, { r: x.osm && !x.offsOnly ? E.readOsm(x.osm, iso, ctx) : null }); });
    const x = reads[0];
    if (reads.some(r => r.unsure)) return { known: false, why: "the listed hours have conditions Kairoute can't check (" + String(text).trim().slice(0, 70) + ")", closed: reads.every(r => r.r && r.r.known && r.r.closed) || undefined };
    if (x.offsOnly) { const r = E.readOsm("Mo-Su 00:00-24:00; " + x.osm, iso, ctx); return r.known && r.closed ? { known: true, closed: true, spans: [] } : { known: false, offsOpen: r.known, why: "only the closed days are listed" }; }
    if (reads.some(r => !r.r || !r.r.known)) { const w = reads.find(r => r.r && !r.r.known); return { known: false, why: w ? w.r.why : "the listed hours aren't in a form Kairoute reads" }; }
    // Read both ways near the change of season: the same answer, or the shorter one, said as such.
    let res = reads[0].r, change = false;
    if (reads.length > 1 && JSON.stringify(reads[0].r.spans) !== JSON.stringify(reads[1].r.spans)) {
      change = true; const a = reads[0].r.spans, b = reads[1].r.spans, both = [];
      a.forEach(([p, q]) => b.forEach(([r, s]) => { const lo = Math.max(p, r), hi = Math.min(q, s); if (hi > lo) both.push([lo, hi]); }));
      res = { known: true, closed: !both.length, spans: both };
    }
    const lastOf = sp => !x.last || !sp.length ? null : x.last.at ? E.toMin(x.last.at) : sp[sp.length - 1][1] - x.last.before;
    return Object.assign({}, res, { last: lastOf(res.spans), seasonChange: change || undefined });
  };

  // ---------- one place, one date ----------
  // The ONE reading of a place's hours for a date, from every field it has: the map's opening_hours (exact syntax) or
  // written hours, then its closed-days note. ctx: { holiday, prevHoliday, lat, lng, offset }.
  // Answer: { known, closed, spans, last, src, why, seasonChange, allDay }.
  // Written words for "open at every hour" (an open place's guide): any time, open all the time, open at all hours. A
  // remark after them may not hold a time or a closing: "Any time, gates close at 8 pm" is read as written hours.
  E.anyHour = h => { const m = /^\s*(any ?time|open all the time|open at all hours)\s*(?:[;,.(]\s*(.*))?$/i.exec(String(h || "")); return !!m && !/\d|clos|shut|gate|lock|until|\btill\b|sunset|dusk|dark/i.test(m[2] || ""); };
  E.isOsmHours = h => /^\s*(24\/7|((\d{4}|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Mo|Tu|We|Th|Fr|Sa|Su|PH|SH|week|easter)\b[^;]*?\s)?\(?(\d\d:\d\d|sunrise|sunset|dawn|dusk|off|closed)\b)/.test(String(h || "")) && !/\b(am|pm|daily|closed (?:on )?(?:mon|tue|wed|thu|fri|sat|sun)|to|until|and)\b|[–—]/i.test(String(h || ""));
  // ---------- hours checked against the place's own website (part 1c's list) ----------
  // The checked entry for a place: the same Wikidata id, the same name (or one of its other names) in the same town, or
  // the same spot on the map with nearly the same name. A sight next door with a name that only starts the same ("Old
  // Fort Museum" beside the Old Fort) never takes the other's hours.
  // (each name folded once and kept: the hours are read for every sight on every plan, and a tick plans the trip again;
  // tap speed, Nov 23)
  const foldMemo = new Map(), fold = x => { const k = String(x || ""); let v = foldMemo.get(k); if (v === undefined) { if (foldMemo.size > 50000) foldMemo.clear(); foldMemo.set(k, v = fold0(k)); } return v; };
  const fold0 = x => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’'`]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").replace(/^the /, "").trim();
  const STOP = new Set(["the", "of", "and", "de", "di", "del", "la", "le", "st", "saint", "san", "santa"]);
  const toks = x => new Set(fold(x).split(" ").filter(w => w && !STOP.has(w)));
  const jac = (a, b) => { const A = toks(a), B = toks(b); if (!A.size || !B.size) return 0; let n = 0; A.forEach(w => { if (B.has(w)) n++; }); return n / (A.size + B.size - n); };
  let BYNAME = null, BYWD = null;
  // A place's Wikidata id: its own (a source's sight carries it), or the one its id was made from ("src-q123" from the
  // sources, "wv~Q123" from a places file, "...~Q123" for a sight of a trip out).
  const qidOf = p => { const w = String((p && (p.wd || p.wikidata)) || ""); if (/^q\d+$/i.test(w)) return w.toUpperCase();
    const m = /(?:^src-|^wv~|~)(q\d+)$/i.exec(String((p && p.id) || "")); return m ? m[1].toUpperCase() : null; };
  // The same place (its name and spot) in the same town always finds the same entry, so each is looked up once per list.
  let chMemo = new Map(), chList = null;
  E.checkedHoursFor = (place, city) => {
    const L = E.CHECKED_HOURS; if (!place || !Array.isArray(L) || !L.length) return null;
    if (chList !== L) { chList = L; chMemo = new Map(); }
    const mk = String(place.name) + "\u0000" + place.lat + "\u0000" + place.lng + "\u0000" + String(city) + "\u0000" + (qidOf(place) || ""); if (chMemo.has(mk)) return chMemo.get(mk);
    if (chMemo.size > 20000) chMemo.clear(); const v = checkedFind(place, city, L); chMemo.set(mk, v); return v;
  };
  const checkedFind = (place, city, L) => {
    if (!BYNAME) { BYNAME = new Map(); BYWD = new Map(); L.forEach(c => { [c.name].concat(c.aka || []).forEach(n => { const k = fold(n); if (k) (BYNAME.get(k) || BYNAME.set(k, []).get(k)).push(c); });
      if (c.wd && /^q\d+$/i.test(c.wd)) BYWD.set(String(c.wd).toUpperCase(), c); }); }
    // The same place by its Wikidata id, whatever a source names it: the sources name their sights as their Wikidata
    // entry does, which is often not the list's name (a church and friary listed by its museum's name never found its
    // hours, and was planned as "hours not confirmed") (R-14, Dec 26 2026, E157).
    const q = qidOf(place); if (q && BYWD.has(q)) return BYWD.get(q);
    const here = E.fin(place.lat) && E.fin(place.lng) && (+place.lat || +place.lng) ? { lat: +place.lat, lng: +place.lng } : null, town = fold(city);
    const near = (c, km) => here && c.lat != null ? E.hav(here, c) <= km : null;
    // Same name: in the same town (or within 15 km when the town isn't named the same way).
    for (const c of BYNAME.get(fold(place.name)) || []) { const d = near(c, 15); if (d === true || (d === null && town && (" " + town + " ").includes(" " + fold(c.city) + " "))) return c; }
    // Same spot, nearly the same name.
    if (here) { let best = null, bj = 0; for (const c of L) { if (near(c, 0.3) !== true) continue; const j = Math.max(...[c.name].concat(c.aka || []).map(n => jac(n, place.name))); if (j > bj) { bj = j; best = c; } } if (bj >= 0.75) return best; }
    return null;
  };
  // "20 min before closing", "1 hour before closing", "15:10": the last entry on a date with these spans, or null.
  // "16:00 or 1 hour before closing, whichever is earlier" (a ticket desk that shuts at a set hour every day, and entry
  // that ends an hour before closing): each read for the date and the earlier kept; a set hour at or after the date's
  // closing doesn't bind that date (a short day). Either part in other words, and the last entry is not read at all.
  // (R-14, Jan 1 2027: read as "16:00" alone, the last entry came 30 min after the real one on days closing at 4:30 pm.)
  // A last entry that changes by date or weekday, "Apr 01-Sep 30: 17:30; Oct 01-Mar 31: 17:00" or "Mo-Sa: 15:45; Su:
  // 15:00": each part's date rule is written as the hours write theirs and read by the same reader, and the last part
  // whose rule takes in the date decides it, as with the hours. A part that says "unknown", or gives its time in words
  // the reader doesn't read, leaves its dates without a last entry; a date rule the reader doesn't read, every date.
  // (R-14, E226, Jan 2 2027: "summer 17:30; winter 17:00" and "15:45 Mon-Sat, 15:00 Sun" were read on no date.)
  const topParts = s => { const out = []; let d = 0, cur = ""; for (const ch of s) { if (ch === "(") d++; else if (ch === ")") d = Math.max(0, d - 1);
    if (ch === ";" && !d) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out.map(x => x.trim()).filter(Boolean); };
  const DATED = /^((?:\d{4}\s+)?(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec|Mo|Tu|We|Th|Fr|Sa|Su|PH)\b[^:]*?):\s+(.+)$/;
  const lastFrom = (text, spans, iso, ctx) => {
    const t = String(text || "").trim(), close = spans.length ? spans[spans.length - 1][1] : null; if (close == null) return null;
    const parts = topParts(t), dated = parts.map(x => DATED.exec(x));
    if (parts.length && dated.every(Boolean)) { if (!iso) return null; let v = null;
      for (const m of dated) { const r = E.readOsm(m[1].trim() + " 00:00-24:00", iso, ctx); if (!r.known) return null; if (!r.closed) v = m[2].trim(); }
      return v == null ? null : lastFrom(v, spans); }
    const two = /^(.+?)\s+or\s+(.+?),?\s+whichever is earlier\b/i.exec(t);
    if (two) { const a = two[1].trim(), b = two[2].trim(), reads = s => /^\d{1,3}\s*(min|minutes?|h|hours?)\b[^;(]*?before\s+clos/i.test(s) || /^\d{1,2}:\d{2}$/.test(s);
      if (!reads(a) || !reads(b)) return null; const x = lastFrom(a, spans), y = lastFrom(b, spans); return x == null ? y : y == null ? x : Math.min(x, y); }
    let m = /^(\d{1,3})\s*(min|minutes?|h|hours?)\b[^;(]*?before\s+clos/i.exec(t); if (m) return close - +m[1] * (/^h/i.test(m[2]) ? 60 : 1);
    m = /^(\d{1,2}):(\d{2})\s*(\([^)]*\))?$/.exec(t); if (m) { const v = +m[1] * 60 + +m[2]; return v > spans[0][0] && v < close ? v : null; }
    return null;
  };
  // A check older than a year is out of date: the hours are then not confirmed (used, and said).
  const ageDays = (checked, iso) => (Date.parse(iso + "T00:00:00Z") - Date.parse(checked + "T00:00:00Z")) / 864e5;
  E.readCheckedHours = (c, iso, ctx) => {
    const when = MON[+c.checked.slice(5, 7) - 1] + " " + c.checked.slice(0, 4), official = c.by === "official";
    const src = (official ? "official website" : "checked source (not the official site)") + ", checked " + when;
    const cx = Object.assign({}, ctx, { lat: c.lat != null ? c.lat : ctx.lat, lng: c.lng != null ? c.lng : ctx.lng }); let r = E.readOsm(c.oh, iso, cx);
    // hol: the check found what the place does on public holidays, so its hours decide those days too.
    r = Object.assign({}, r, { src, checkedUrl: c.url || undefined }, c.hol || /\bPH\b/.test(c.oh) ? { phSaid: true } : {});
    if (r.known && !r.closed && !r.allDay) { const l = lastFrom(c.last, r.spans, iso, cx); if (l != null) r.last = l; }
    if (r.known && !official && !r.closed) r.secondHand = true;
    if (r.known && ageDays(c.checked, iso) > 365) r = Object.assign({}, r, { known: false, stale: true, why: "hours were checked " + when + ", more than a year before this date" });
    return r;
  };

  E.readPlaceHours = (place, iso, ctx) => {
    ctx = Object.assign({ lat: place && +place.lat, lng: place && +place.lng }, ctx || {});
    // Hours checked against the place's own website come first; where that check says the hours aren't published or
    // depend on the day, the hours are not confirmed, whatever the map says.
    const chk = ctx.checked !== false && E.checkedHoursFor(place, ctx.city);
    if (chk) { const r = E.readCheckedHours(chk, iso, ctx); if (r.known || !r.syntax) return r; }
    const h = String((place && place.hours) || "").trim(), cl = String((place && place.closed) || "").trim();
    // Hours a guide writes in words as "any time" (a village, an old town's lanes, a harbor) are open at every hour: the
    // guide's own words, never a condition to check (R-14, E113, Dec 17 2026: read as one, two villages, a row of
    // windmills and a harbor were planned 9:00 am-5:00 pm as "hours not confirmed, check before you go"). Words only:
    // the map's "24/7" keeps the placeholder rule below. Day rules (holidays, prayer times) still apply after.
    if (E.anyHour(h) && !E.isOsmHours(h) && !cl) return { known: true, allDay: true, spans: [[0, 1440]], src: "guide", why: "" };
    // "00:00-00:00", "00:00-24:00" or "24/7" on the map is often a placeholder (an open ground, or a mapper's guess):
    // read as open all day only for places that have no gate.
    if (/^(24\/7|(Mo-Su\s*)?00:00-(00|24):00|open 24 hours|24 ?h(ou)?rs?|always open)$/i.test(h)) return { known: !!ctx.openAir, allDay: true, spans: [[0, 1440]], src: "OpenStreetMap", why: ctx.openAir ? "" : "the map says open round the clock, which for a place with a door is usually a placeholder" };
    // The map's syntax first; hours typed into the map in words ("09:00-16:30, closed Dec 27-Jan 1") are read as words.
    let r = { known: false, why: "" };
    if (h && E.isOsmHours(h)) { r = Object.assign(E.readOsm(h, iso, ctx), { src: "OpenStreetMap" });
      // Day names the map's syntax doesn't have ("Mo-Do", "Lu-Ve") are never guessed: "Do" is Thursday in German and
      // Sunday in Spanish, and read as words such hours were open every day (R-14, Dec 23 2026). Not confirmed.
      if (!r.known && r.syntax && /\b(?!(?:Mo|Tu|We|Th|Fr|Sa|Su|PH|SH)\b)[A-Z][a-z]\b/.test(h.replace(/"[^"]*"/g, ""))) r = { known: false, src: "OpenStreetMap", why: "the map's hours name days in a way Kairoute doesn't read (" + h.slice(0, 60) + ")" };
      else if (!r.known && r.syntax) { const t = E.readText(h, iso, ctx);
        // Read as words, the map's own closing rules that can be read ("PH off", "Mo off") still close their days (R-14,
        // Dec 23 2026: "Mo-Do 11:30-13:30; Fr 11:30-13:00; PH off", read as words, was open on a public holiday).
        const offs = h.split(";").flatMap(part => splitAdd(part)).filter(b => !/["\u0001]|\d:\d\d/.test(b) && /\b(off|closed)\s*$/.test(b));
        const shut = offs.length ? E.readOsm("Mo-Su 00:00-24:00; " + offs.join("; "), iso, ctx) : null;
        if (shut && shut.known && shut.closed) r = { known: true, closed: true, spans: [], src: "OpenStreetMap", note: "" };
        else if (t.known) r = Object.assign(t, { src: "OpenStreetMap" }); } }
    else if (h) r = Object.assign(E.readText(h, iso, ctx), { src: "guide" });
    // The closed-days note ("Closed Mondays", "Closed 25 Dec and 1 Jan", "Closed on public holidays") closes the date
    // when it names it; a note that can't be read leaves the hours as they are but unconfirmed.
    if (cl && !/^(none|no|never|-|n\/a|open (?:daily|every ?day|all year))\.?$/i.test(cl)) {
      // A bare list ("Mondays", "25 Dec and 1 Jan") is a list of closed days; anything else is read as written.
      const bare = !/\b(closed|shut|open|except|only)\b/i.test(cl), c = E.readText(bare ? "closed " + cl : cl, iso, ctx);
      if (c.known && c.closed) return { known: true, closed: true, spans: [], src: r.src || "guide", why: cl };
      if (!c.known && !c.offsOpen && r.known) r = Object.assign({}, r, { known: false, why: "the closed days note can't be read for this date (" + cl.slice(0, 60) + ")" }); }
    return r;
  };
  // The app's older calls (one reader underneath).
  E.ohState = (hours, iso, minute) => { const r = E.readOsm(hours, iso, {}); if (!r.known) return null; return r.spans.some(([a, b]) => minute >= a && minute < b) ? "open" : "closed"; };
  E.ohSpans = (hours, iso, ctx) => { const r = E.readOsm(hours, iso, ctx || {}); return !r.known || r.allDay ? null : { spans: r.spans, last: null }; };
})(KEngine);
