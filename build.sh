#!/bin/sh
# Builds index.html for the website from src/. The page head (doctype, viewport, home-screen tags)
# lives here because the Claude preview adds its own.
set -e
cd "$(dirname "$0")"
# V is the build stamp (commit-buildtime). It goes into the page twice from this one value: KAIROUTE_BUILD, which Home shows
# (R-45), and the update checker's B. version.txt gets the same value, so what Home shows is always the build running.
V="$(git rev-parse --short HEAD 2>/dev/null || date +%s)-$(date +%s)"
{
  printf '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
  printf '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
  printf '<link rel="manifest" href="manifest.webmanifest">\n<link rel="icon" href="icons/favicon.svg" type="image/svg+xml">\n<link rel="icon" href="icons/favicon-32.png" sizes="32x32">\n<link rel="apple-touch-icon" href="icons/apple-touch-icon-180.png">\n'
  printf '<meta name="theme-color" content="#123C3A">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="Kairoute">\n'
  # The engine's shared rules load in every build (pure): 00-core (a place's bare name), and the ONE opening-hours
  # reader with its holidays and calendar rules (19, 22, 23; Nov 22: the list, pop-ups and both planners read hours the
  # same way). The engine's shared name rules (src/engine/00-core.js, pure) load in every build: the app's own code reads its one
  # rule for a place's bare name (Nov 21: the no-AI guide failed in a build without it, "KEngine is not defined"). The
  # rest of the engine, and planning with it, is Beta 2's alone (build-beta2.sh), so the main app plans as before.
  cat src/shell.html; printf '\n<script>\nvar KAIROUTE_BUILD = "%s";\n' "$V"; cat src/data.js src/cities1.js src/cities2.js src/cities3.js src/cities4.js; printf '\n</script>\n<script>\n'; cat src/engine/00-core.js src/engine-data/hours-checked.js src/engine-data/holidays.js src/engine/22-ohours.js src/engine/23-dayrules.js src/main.js src/features/*.js src/end.js; printf '\n</script>\n'
  printf '<script>if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));</script>\n'
  # When a newer version is published, switch to it (never to an older one: the version ends with its build time): on opening, on coming back to the app, and every 5 minutes while open (never mid-tour).
  printf '<script>(function(){var B="%s";function ep(v){return +String(v).split("-").pop()||0}function busy(){return document.body&&document.body.classList.contains("touring-on")}function chk(){if(location.protocol!=="https:"||document.visibilityState!=="visible")return;fetch("version.txt",{cache:"no-store"}).then(function(r){return r.ok?r.text():""}).then(function(t){t=t.trim();if(!t||t===B||ep(t)<=ep(B)||busy())return;var k="kairoute.reloadedTo",s="";try{s=sessionStorage.getItem(k)||"";sessionStorage.setItem(k,t)}catch(e){}if(s===t){var u=new URL(location.href);if(u.searchParams.get("v")===t)return;u.searchParams.set("v",t);location.replace(u.href)}else location.reload()}).catch(function(){})}addEventListener("load",chk);addEventListener("pageshow",function(e){if(e.persisted)chk()});addEventListener("focus",chk);document.addEventListener("visibilitychange",chk);setInterval(chk,300000);if(navigator.serviceWorker)navigator.serviceWorker.addEventListener("message",function(e){if(e.data&&e.data.type==="kairoute-sw"){try{e.source.postMessage({type:"kairoute-alive"})}catch(x){}chk()}})})();</script>\n' "$V"
} > index.html
printf '%s\n' "$V" > version.txt
