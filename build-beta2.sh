#!/bin/sh
# Builds the Beta 2 app (a second copy of Kairoute, planned by the new engine) into beta2-site/index.html.
# Same app as build.sh, plus, ahead of everything else:
#  - its own storage: every saved key is kept under "b2:" so this copy never reads over or writes into the main app's
#    trips on the same web address family; on its first start it copies the main app's trips in once (read only);
#  - the new engine (src/engine/) and the places files (tools/places/data), and ENGINE2 = true so the app's plans
#    come from the new engine (src/features/zz-engine2.js).
set -e
cd "$(dirname "$0")"
sh build.sh
node tools/judged/check.cjs --quiet
mkdir -p beta2-site
PRE=beta2-site/prelude.js
{
  cat <<'EOF'
var ENGINE2 = true;
(function () {
  // Separate storage for the Beta 2 copy (same origin as the main app): keys live under "b2:".
  var ls; try { ls = window.localStorage; } catch (e) { return; }
  var P = "b2:", NEVER = /^kairoute\.(sync|group|devid2|deleted)/;
  // The main app keeps its trips under "wayside." (wayside.trip2, wayside.library) and its settings under "kairoute.":
  // both are copied (Nov 22 review: only "kairoute." keys were, so a trip planned in the demo never came over). One key
  // at a time, the trips first and the large saved guides last, so a full device still brings the trips.
  try {
    if (!ls.getItem(P + "__copied")) {
      var ks = []; for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (k && k.indexOf(P) !== 0 && /^(kairoute|wayside)\./.test(k) && !NEVER.test(k)) ks.push(k); }
      ks.sort(function (a, b) { return (a === "wayside.cities") - (b === "wayside.cities"); });
      ks.forEach(function (k) { try { ls.setItem(P + k, ls.getItem(k)); } catch (e) {} });
      ls.setItem(P + "__copied", String(Date.now()));
      ls.setItem(P + "__merged2", "first copy");
    }
  } catch (e) {}
  // A device that opened Beta 2 before the first app's trips were copied (Richard, Nov 23: "yes", copy them in): once,
  // each trip in the first app that Beta 2 doesn't have is ADDED to Beta 2's trip list, never over a Beta 2 trip, and
  // the open trip stays the one Beta 2 had. The example trip is never copied. The first app's own copy is untouched.
  try {
    if (!ls.getItem(P + "__merged2")) {
      var J = function (k, d) { try { var v = JSON.parse(ls.getItem(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
      var mine = J(P + "wayside.library", []), have = {}, cur = J(P + "wayside.trip2", null), added = 0;
      if (!Array.isArray(mine)) mine = [];
      mine.forEach(function (x) { if (x && x.id) have[x.id] = 1; }); if (cur && cur.id) have[cur.id] = 1;
      var theirs = J("wayside.library", []), t2 = J("wayside.trip2", null); if (!Array.isArray(theirs)) theirs = [];
      if (t2 && t2.id && !theirs.some(function (x) { return x && x.id === t2.id; })) theirs.unshift({ id: t2.id, name: t2.name || "", updated: Date.now(), trip: t2 });
      theirs.forEach(function (x) { if (!x || !x.id || !x.trip || have[x.id] || x.id === "sample" || x.id === "sample-sunprincess-2027" || x.trip.sample) return; mine.push(x); have[x.id] = 1; added++; });
      if (added) {
        ls.setItem(P + "wayside.library", JSON.stringify(mine));
        // Their saved guides come too, for places Beta 2 has none of (a full device still keeps the trips).
        try { var gc = J(P + "wayside.cities", {}), oc = J("wayside.cities", {}); for (var ck in oc) if (!(ck in gc)) gc[ck] = oc[ck]; ls.setItem(P + "wayside.cities", JSON.stringify(gc)); } catch (e) {}
      }
      ls.setItem(P + "__merged2", String(added));
    }
  } catch (e) {}
  var shim = {
    getItem: function (k) { return ls.getItem(P + k); },
    setItem: function (k, v) { ls.setItem(P + k, v); },
    removeItem: function (k) { ls.removeItem(P + k); },
    clear: function () { var ks = []; for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (k && k.indexOf(P) === 0) ks.push(k); } ks.forEach(function (k) { ls.removeItem(k); }); },
    key: function (n) { var ks = []; for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (k && k.indexOf(P) === 0 && k !== P + "__copied" && k !== P + "__merged2") ks.push(k.slice(P.length)); } return ks[n] == null ? null : ks[n]; },
    get length() { var c = 0; for (var i = 0; i < ls.length; i++) { var k = ls.key(i); if (k && k.indexOf(P) === 0 && k !== P + "__copied" && k !== P + "__merged2") c++; } return c; }
  };
  try { Object.defineProperty(window, "localStorage", { configurable: true, get: function () { return shim; } }); } catch (e) {}
  addEventListener("DOMContentLoaded", function () {
    document.title = "Kairoute Beta 2";
    // The "Beta 2" tag sits beside the logo or the trip name, where nothing is tapped (outside review, Nov 20: a badge
    // pinned to the corner covered the menu's Settings or Trip label on every screen).
    var css = document.createElement("style");
    css.textContent = ".b2tag{display:inline-block;vertical-align:middle;margin-left:8px;background:#E8792B;color:#fff;font:700 11px/1 system-ui,sans-serif;padding:4px 6px;border-radius:4px;letter-spacing:.02em;pointer-events:none;white-space:nowrap}.tabs .b2tag{display:none;margin:2px auto 6px;align-self:center}@media (min-width:800px) and (min-height:560px){html.railnav .tabs .b2tag{display:inline-block}html.railnav .brand .b2tag{display:none}}";
    document.head.appendChild(css);
    var mk = function () { var b = document.createElement("span"); b.className = "b2tag"; b.textContent = "Beta 2"; b.setAttribute("aria-hidden", "true"); return b; };
    var logo = document.querySelector(".brand h1"), home = document.querySelector(".tabs .railhome");
    if (logo) logo.appendChild(mk());
    if (home) home.parentNode.insertBefore(mk(), home.nextSibling);
  });
})();
EOF
  # (the hours reader, its holidays and calendar rules load with the app's own code in every build: build.sh)
  for f in src/engine/*.js; do case "$f" in */22-ohours.js|*/23-dayrules.js) ;; *) cat "$f" ;; esac; done
  printf '\nvar PLACES2 = {};\n'
  for f in tools/places/data/*.json; do node -e 'const p=JSON.parse(require("fs").readFileSync(process.argv[1]));process.stdout.write("PLACES2["+JSON.stringify(p.key)+"]="+JSON.stringify(p)+";\n")' "$f"; done
  # Build-time measured street routes (R-50, tools/routes/pack.cjs): rides timed from real routes before the helper answers.
  node tools/routes/pack.cjs
  # Build-time timetables for the long rides a day cannot do without (R-54, tools/rides/pack.cjs).
  node tools/rides/pack.cjs
  # Build-time guide judgments (src/features/judged.js), each checked against real data first (tools/judged/check.cjs).
  printf '\nvar JUDGED = {};\n'
  for f in tools/judged/*.json; do node -e 'const p=JSON.parse(require("fs").readFileSync(process.argv[1]));process.stdout.write("JUDGED["+JSON.stringify(p.key)+"]="+JSON.stringify(p)+";\n")' "$f"; done
} > "$PRE"
node -e '
const fs = require("fs"); let h = fs.readFileSync("index.html", "utf8"); const pre = fs.readFileSync(process.argv[1], "utf8");
const at = h.indexOf("<script>"); if (at < 0) throw new Error("no script tag");
h = h.slice(0, at) + "<script>\n" + pre.replace(/<\/script/gi, "<\\/script") + "\n</script>\n" + h.slice(at);
h = h.replace("<meta name=\"apple-mobile-web-app-title\" content=\"Kairoute\">", "<meta name=\"apple-mobile-web-app-title\" content=\"Kairoute B2\">");
// Beta 2 looks blue where the demo app is green: the same colours turned to a blue hue (same lightness and strength).
// Walking keeps its green (each way of getting around has its own colour; the train is already blue).
h = h.replace(/--t-walk: #146B61/g, "--t-walk: @@W1").replace(/--t-walk: #4CC2B0/g, "--t-walk: @@W2");
for (const [a, b] of [["#146B61", "#143B6B"], ["#4CC2B0", "#4C81C2"], ["#DCEEEA", "#DCE4EE"], ["#143A36", "#14253A"], ["#123C3A", "#12253C"], ["#E8F1EE", "#E8ECF1"]]) h = h.split(a).join(b).split(a.toLowerCase()).join(b);
h = h.replace(/@@W1/g, "#146B61").replace(/@@W2/g, "#4CC2B0");
fs.writeFileSync("beta2-site/index.html", h);' "$PRE"
rm -f "$PRE"
cp version.txt beta2-site/
# Beta 2's own offline store name, so its updates and the demo app's never delete each other's saved copy.
sed 's/^const APP = "kairoute";/const APP = "kairoute-b2";/' sw.js > beta2-site/sw.js
grep -q '^const APP = "kairoute-b2";' beta2-site/sw.js || { echo "beta2-site/sw.js: offline store name not set"; exit 1; }
echo "Beta 2 app: beta2-site/index.html ($(wc -c < beta2-site/index.html) bytes)"
