// One-off look at the real data for a ride (not a test): what the live helper answers for it, and what the free
// timetable planner (Transitous) lists through the whole day. Usage: node tools/ways/probe.mjs (pairs in PAIRS below or env).
const H = 'https://kairoute-ai.rickgilson.workers.dev', O = { origin: 'https://gilsonr0566-sys.github.io', 'content-type': 'application/json' };
const PAIRS = JSON.parse(process.env.PAIRS || JSON.stringify([
  { name: 'Rome Pantheon -> Civitavecchia cruise pier', a: [41.8986, 12.4769], b: [42.0937, 11.7896], date: '2027-07-13' },
  { name: 'Athens Plaka -> Piraeus cruise terminal', a: [37.9725, 23.7300], b: [37.9405, 23.6340], date: '2027-07-04' },
  { name: 'Barcelona Placa Catalunya -> Sants station', a: [41.3870, 2.1700], b: [41.3790, 2.1400], date: '2027-07-18' },
  { name: 'Madrid Sol -> Barajas T4', a: [40.4169, -3.7035], b: [40.4919, -3.5925], date: '2027-07-20' }]));
const fmt = s => s ? s.slice(11, 16) : '?';
for (const p of PAIRS) {
  console.log('\n=== ' + p.name + ' ===');
  const dow = new Date(p.date + 'T12:00:00Z').getUTCDay();
  try { const r = await fetch(H + '/transit', { method: 'POST', headers: O, body: JSON.stringify({ pairs: [{ a: p.a, b: p.b, dow, date: p.date }] }) }); const j = await r.json();
    const x = (j.results || [])[0] || {}; console.log('helper /transit status', r.status, 'partial', x.partial, 'error', x.error || '');
    for (const o of x.opts || []) console.log('  opt', JSON.stringify({ mode: o.mode, how: o.how || o.label, min: o.min, every: o.every, src: o.src || o.source, from: o.from && (o.from.name || o.from), to: o.to && (o.to.name || o.to), deps: (o.kindDeps || o.deps || []).map(d => d.t).slice(0, 40), legs: o.legs && o.legs.map(l => [l.mode, l.line || l.name, l.min]) }).slice(0, 1500));
  } catch (e) { console.log('helper failed', String(e)); }
  // Transitous for a date whose timetable is published (the next same weekday) through the day.
  const d0 = new Date(); d0.setUTCDate(d0.getUTCDate() + ((dow - d0.getUTCDay() + 7) % 7 || 7)); const day = d0.toISOString().slice(0, 10);
  for (const hh of [6, 8, 10, 12, 14, 15, 16, 17, 18]) {
    const t = new Date(day + 'T00:00:00Z'); t.setUTCHours(hh - 1); // Italy in winter: UTC+1
    try { const r = await fetch(`https://api.transitous.org/api/v1/plan?fromPlace=${p.a[0]},${p.a[1]}&toPlace=${p.b[0]},${p.b[1]}&time=${t.toISOString().replace(/\.\d+Z$/, 'Z')}&numItineraries=5`, { headers: { 'user-agent': 'Kairoute/1.0 (travel guide)' } });
      const j = await r.json(); for (const it of j.itineraries || []) console.log(`  tt ${day} ask ${hh}:00  ${fmt(it.startTime)}->${fmt(it.endTime)} ${Math.round(it.duration / 60)} min | ` + it.legs.map(l => `${l.mode}${l.routeShortName ? ' ' + l.routeShortName : ''}${l.agencyName ? ' (' + l.agencyName + ')' : ''} ${(l.from || {}).name}->${(l.to || {}).name} ${Math.round(l.duration / 60)}m`).join(' > '));
      if (!r.ok) console.log('  tt status', r.status);
    } catch (e) { console.log('  tt failed', hh, String(e)); }
    await new Promise(r => setTimeout(r, 1500));
  }
}
