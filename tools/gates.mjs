#!/usr/bin/env node
// Blocking story gates. Usage: node tools/gates.mjs <project>/web <voice.mp3 | seconds>
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const [web, voice] = process.argv.slice(2);
const tmp = path.join(web, '_gates.mjs');
fs.copyFileSync(path.join(web, 'story.js'), tmp);
const S = await import(pathToFileURL(path.resolve(tmp)).href);
fs.rmSync(tmp);
const toon = fs.readFileSync(path.join(web, 'toon.js'), 'utf8');
const errors = new Set(), warns = [];

const vo = Number.isFinite(+voice) ? +voice : +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', voice]);
const dur = S.TOTAL / 30, tail = dur - vo;
// voice.mp3 already carries the 1.5 s tail for multi-voice stories; legacy narrator-only voices do not
if (!(Math.abs(tail - 1.5) <= 0.1 || Math.abs(tail) <= 0.1)) errors.add(`VO ${vo.toFixed(2)}s vs TOTAL ${dur.toFixed(2)}s: video must equal the voice track or voice + 1.5s tail (got ${tail.toFixed(2)}s)`);

const EYES = ['dot', 'small', 'lid', 'slit', 'happy', 'dash', 'squeeze', 'shock', 'shockHalf', 'spiral'];
const faces = new Map();
for (const m of toon.matchAll(/(?:FACE\.(\w+)\s*=|\b(\w+):)\s*\{\s*eye:\s*\[([^\]]*)\]/g)) faces.set(m[1] || m[2], [...m[3].matchAll(/\w+/g)].map((x) => x[0]));
const outfits = new Set([...toon.matchAll(/^ {2}(\w+):\s*\{|OUTFITS\.(\w+)\s*=/gm)].map((m) => m[1] || m[2]));
const poses = new Set(['hang', ...[...toon.matchAll(/case "(\w+)":\s*(?:\{[^\n]*)?return \{ pts/g)].map((m) => m[1])]);

let call;
const rec = (p, who, o) => { call = { who, o: o || {} }; };
const T = new Proxy({}, { get: (_, k) => (k === 'romanFront' || k === 'romanCrouch' ? rec : k === 'headCenter' ? () => 260 : () => {}) });
const pen = new Proxy({ g: new Proxy({}, { get: () => () => {} }) }, { get: (o, k) => (k in o ? o[k] : () => {}) });

if (S.buildScene) { const w = S.worldAt(0); if (w.scene !== 'custom') errors.add(`worldAt().scene='${w.scene}' renders an engine preset on top of buildScene(); use 'custom'`); }

const whosAt = new Map();
let fxFrames = 0, prev;
for (let f = 0; f < S.TOTAL; f++) {
  const shot = S.shotAt(f), C = S.camAt(f), A = S.actorsAt(f, T);
  if (S.fxAt(f, T).length) fxFrames++;
  prev = { id: shot.id, pos: C.pos };
  const focus = S.FOCUS?.[shot.id];
  if (/macro|insert/.test(shot.id) && !focus) errors.add(`macro shot '${shot.id}' needs FOCUS['${shot.id}'] = [x,y,z]`);
  if (f % 3) continue;
  const here = new Set();
  for (const a of A) {
    call = null; a.draw(pen);
    if (call) {
      const { who, o } = call; here.add(who);
      if (!outfits.has(who)) errors.add(`unknown outfit '${who}'`);
      if (o.expr) { const base = o.expr.replace(/~\d$/, ''), e = faces.get(base); if (!e) errors.add(`unknown face '${o.expr}'`); else if (e.some((k) => !EYES.includes(k))) errors.add(`face '${o.expr}' has invalid eye kind`); }
      for (const side of ['L', 'R']) if (o[side] && !poses.has(o[side])) errors.add(`unknown arm pose '${o[side]}'`);
    }
    if (focus && !a.subject && a.blob !== false) {
      for (let t = 0; t < 0.92; t += 0.02) {
        const x = C.pos[0] + (focus[0] - C.pos[0]) * t, y = C.pos[1] + (focus[1] - C.pos[1]) * t, z = C.pos[2] + (focus[2] - C.pos[2]) * t;
        if (y > a.y && y < a.y + 2 && Math.hypot(x - a.x, z - a.z) < 0.34) { errors.add(`actor blocks macro sightline in '${shot.id}' (f=${f})`); break; }
      }
    }
  }
  whosAt.set(f, { who: here, crowd: A.filter((a) => a.crowd).length });
}
if (fxFrames < S.TOTAL * 0.25) errors.add(`fxAt is active on only ${fxFrames}/${S.TOTAL} frames (need >= 25%)`);

// camera: no dead shots, no long shots, a fast hook
for (const s of S.SHOTS) {
  const a = S.camAt(s.a), b = S.camAt(s.b), len = (s.b - s.a + 1) / 30;
  const dist = (u, v) => Math.hypot(...u.map((x, i) => x - v[i]));
  const move = dist(a.pos, b.pos) + 0.5 * dist(a.look, b.look) + 0.04 * Math.abs(a.fov - b.fov) + 0.02 * Math.abs((a.roll || 0) - (b.roll || 0));
  if (len > 0.5 && move < 0.3) errors.add(`shot '${s.id}' is nearly static (camera move ${move.toFixed(2)}); crane, glide, orbit or push it`);
  else if (len > 1 && move < 0.6) warns.push(`shot '${s.id}' has little camera motion (${move.toFixed(2)})`);
  if (len > 4.0) errors.add(`shot '${s.id}' lasts ${len.toFixed(1)}s (max 4.0s): cut or change angle`);
  else if (len > 3.2) warns.push(`shot '${s.id}' lasts ${len.toFixed(1)}s`);
}
const hookLen = (S.SHOTS[0].b - S.SHOTS[0].a + 1) / 30;
if (hookLen > 2.4) errors.add(`opening shot lasts ${hookLen.toFixed(1)}s: the hook must cut or change angle within 2.4s`);
const avg = S.TOTAL / 30 / S.SHOTS.length;
if (avg > 2.6) warns.push(`average shot ${avg.toFixed(2)}s (benchmark 2.5s)`);

// crowd sounds must be paired with a visible crowd reaction
for (const c of S.CUES || []) {
  if (!['laugh', 'gasp', 'murmur', 'cheer'].includes(c.kind)) continue;
  let seen = 0, n = 0;
  for (let f = c.f; f < c.f + 24; f += 3) { const w = whosAt.get(f - (f % 3) + (f % 3 ? 3 : 0)); if (w) { n++; if (w.crowd >= 2) seen++; } }
  if (n && seen / n < 0.5) errors.add(`crowd ${c.kind} at f=${c.f} has no visible crowd reaction (need >= 2 crowd actors in view)`);
}
// characters who speak must be on screen for most of their line
for (const l of S.LINES || []) {
  const outfit = (S.SPEAKERS || {})[l.role];
  if (!outfit) continue;
  let seen = 0, n = 0;
  for (let f = l.f0; f <= l.f1; f += 3) { const w = whosAt.get(f - (f % 3) + (f % 3 ? 3 : 0)); if (w) { n++; if (w.who.has(outfit)) seen++; } }
  if (n && seen / n < 0.6) errors.add(`[${l.role}] line ${l.i} is spoken while '${outfit}' is on screen only ${(100 * seen / n).toFixed(0)}% of the time`);
}
warns.forEach((w) => console.log('WARN: ' + w));
errors.forEach((e) => console.log('FAIL: ' + e));
console.log(`gates: ${errors.size ? 'FAIL' : 'PASS'} (vo ${vo.toFixed(2)}s, shots ${S.SHOTS.length}, avg ${avg.toFixed(2)}s, fx frames ${fxFrames}/${S.TOTAL})`);
process.exit(errors.size ? 1 : 0);
