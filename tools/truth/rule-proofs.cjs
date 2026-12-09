#!/usr/bin/env node
// Planted bugs for rules whose checks run on the built page (Dec 9 2026; rules registry: "every ENFORCED rule has a
// planted bug that proves its check fires"). Each proof writes a copy of the built Beta 2 with one real kind of bug put
// back (or the data the check reads made wrong), runs the gate's own check on it, and requires that check to fail with
// the finding that names the bug. A proof whose planted text is no longer in the page says NOT TESTED and fails, never
// "caught". Usage: node tools/truth/rule-proofs.cjs [beta2-site/index.html] [--only R-21a,R-22]
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..', '..');
const FILE = path.resolve(process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : path.join(ROOT, 'beta2-site', 'index.html'));
const ONLY = (() => { const i = process.argv.indexOf('--only'); return i > 0 ? process.argv[i + 1].split(',') : []; })();
const SITE = path.dirname(FILE), HTML = fs.readFileSync(FILE, 'utf8');
const run = (args, env) => new Promise(res => { const c = spawn('node', args, { cwd: ROOT, env: Object.assign({}, process.env, env || {}) }); let out = '';
  c.stdout.on('data', d => { out += d; }); c.stderr.on('data', d => { out += d; }); c.on('close', code => res({ code, out })); });

// Each: the rule, the bug it stands for, the text in the built page and what it becomes (or a setup), the check, and the
// words of the finding the check must print.
const PROOFS = [
  { id: 'R-21a', rule: 'R-21', bug: 'a sight the traveler did not pick is added to their day',
    from: ': d.selected.slice()) : wishIds(d, city),', to: ': d.selected.concat((f0 => ((city.sites || []).filter(s => !d.selected.includes(s.id) && !s.far && s.lat != null).sort((a, b) => hav(a, f0) - hav(b, f0))[0] || {}).id || [])((city.sites || []).find(s => s.id === d.selected[0]) || {}))) : wishIds(d, city),',
    check: f => ['tools/beta2/ticks-match-check.cjs', f], want: /ticked though the traveler never picked it|on the plan but not ticked: (?!none)/ },
  { id: 'R-21b', rule: 'R-21', bug: 'the picker shows a must-see as not picked while the day plans it',
    from: 'const tickOn = sel.includes(s.id);', to: 'const tickOn = sel.includes(s.id) && !s.mustSee;',
    check: f => ['tools/beta2/ticks-match-check.cjs', f], want: /on the plan but not ticked: (?!none)/ },
  { id: 'R-21c', rule: 'R-21', bug: 'the day keeps its stops in the order they were picked (a zig-zag across town)', engine: true,
    file: '70-day.js', from: 'const om = ctx.tr.orderMin || ctx.tr.min; let order = E.bestOrder(stops, from, to, om);', to: 'const om = ctx.tr.orderMin || ctx.tr.min; let order = stops.slice().sort((x, y) => (x.lat * 7 + x.lng * 13) % 1 - (y.lat * 7 + y.lng * 13) % 1);',
    check: () => ['tools/beta2/odd-trips.cjs', '--n', '60', '--seed', '7', '--only', 'zigzag'], want: /FAIL zigzag\s+[1-9]/, base: true },
  { id: 'R-22', rule: 'R-22', bug: "a member's phone plans the group's day in another order than the owner's",
    from: 'd.grpOrder.length > 1 ? d.grpOrder.map(String) : null;', to: 'd.grpOrder.length > 1 ? d.grpOrder.map(String).reverse() : null;',
    check: f => ['tools/beta2/group-check.cjs', f], want: /FAIL/ },
  { id: 'R-10', rule: 'R-10', bug: 'with no signal the planner gives every sight 15 more minutes (a different estimate offline)',
    from: 'minutes: (() => { try { return n(judgedVisit(s)) || n(s.minutes) || 30; }', to: 'minutes: (() => { try { return (navigator.onLine === false ? 15 : 0) + (n(judgedVisit(s)) || n(s.minutes) || 30); }',
    check: f => ['tools/beta2/screen-gate.cjs', f], env: { ONLY: 'C' }, want: /FAIL \[S1\] With no signal/ },
  { id: 'R-09', rule: 'R-09', bug: 'a new build reads saved trips under a new storage name (a trip saved by the older build is lost)',
    all: ['"wayside.trip2"', '"wayside.trip9"'],
    check: f => ['tools/beta2/screen-gate.cjs', f, FILE], env: { ONLY: 'D' }, want: /FAIL \[S\d\][^\n]*(older|old build|published build)|FAIL \[S\d\][^\n]*saved by/i },
  { id: 'R-23', rule: 'R-23', bug: 'one recording of one story in one voice is missing', audio: true,
    check: f => ['tools/beta2/screen-gate.cjs', f], env: { ONLY: 'F' }, want: /FAIL \[S2\] Every recorded story has its recording/ },
];

(async () => {
  const list = PROOFS.filter(p => !ONLY.length || ONLY.includes(p.id) || ONLY.includes(p.rule)); let bad = 0;
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rule-proofs-'));
  for (const p of list) {
    let env = Object.assign({}, p.env || {}), f = FILE, planted = true;
    if (p.engine) { // a copy of the engine, run by the engine checks (ENGINE_SRC), as tools/truth/mutants.cjs does
      const src = path.join(tmp, p.id); fs.cpSync(path.join(ROOT, 'src', 'engine'), path.join(src, 'engine'), { recursive: true });
      if (fs.existsSync(path.join(ROOT, 'src', 'engine-data'))) fs.cpSync(path.join(ROOT, 'src', 'engine-data'), path.join(src, 'engine-data'), { recursive: true });
      const ef = path.join(src, 'engine', p.file), t = fs.readFileSync(ef, 'utf8'); if (t.split(p.from).length !== 2) planted = false; else fs.writeFileSync(ef, t.replace(p.from, p.to));
      env.ENGINE_SRC = src;
    } else if (p.audio) { // the recordings the check reads, with one file taken away (links to the rest)
      const A = path.join(ROOT, 'audio'), dir = path.join(tmp, 'aud'), au = path.join(dir, 'audio'); fs.mkdirSync(au, { recursive: true });
      const stories = fs.existsSync(A) ? fs.readdirSync(A).sort() : []; if (!stories.length) planted = false;
      for (const s of stories) { if (s !== stories[0]) { fs.symlinkSync(path.join(A, s), path.join(au, s)); continue; }
        fs.mkdirSync(path.join(au, s)); const voices = fs.readdirSync(path.join(A, s)).sort();
        for (const v of voices) { if (v !== voices[0]) { fs.symlinkSync(path.join(A, s, v), path.join(au, s, v)); continue; }
          fs.mkdirSync(path.join(au, s, v)); const files = fs.readdirSync(path.join(A, s, v)).sort(); if (!files.length) planted = false;
          files.slice(1).forEach(x => fs.symlinkSync(path.join(A, s, v, x), path.join(au, s, v, x))); } }
      env.AUDIO_DIR = dir;
    } else { let h = HTML;
      if (p.all) { if (!h.includes(p.all[0])) planted = false; h = h.split(p.all[0]).join(p.all[1]); }
      else { if (h.split(p.from).length !== 2) planted = false; h = h.replace(p.from, p.to); }
      f = path.join(SITE, 'proof-' + p.id + '.html'); fs.writeFileSync(f, h); }
    if (!planted) { bad++; console.log(`NOT TESTED ${p.id} (${p.rule}) ${p.bug}: the text it plants into is gone; update the proof to the current code`); continue; }
    const r = await run(p.check(f), env); if (f !== FILE) fs.rmSync(f, { force: true });
    let caught = r.code !== 0 && p.want.test(r.out), already = false;
    if (caught && p.base) { const b = await run(p.check(FILE), Object.assign({}, p.env || {})); already = p.want.test(b.out); if (already) caught = false; }
    if (!caught) bad++;
    const hit = (r.out.match(new RegExp('[^\\n]*' + p.want.source + '[^\\n]*', p.want.flags.replace('g', ''))) || [''])[0].trim().slice(0, 220);
    console.log(`${caught ? 'caught    ' : 'MISSED    '} ${p.id} (${p.rule}) ${p.bug}\n             ${caught ? hit : already ? 'the check already finds this on the real app, so the plant proves nothing' : 'the check passed (exit ' + r.code + '): ' + r.out.trim().split('\n').slice(-2).join(' | ').slice(0, 220)}`);
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`\nRule proofs: ${list.length - bad} of ${list.length} planted bugs caught`);
  process.exitCode = bad ? 1 : 0;
})();
