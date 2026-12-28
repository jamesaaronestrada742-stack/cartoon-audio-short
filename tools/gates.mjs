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
if (!(tail >= 1.45 && tail <= 1.55)) errors.add(`VO ${vo.toFixed(2)}s vs TOTAL ${dur.toFixed(2)}s: tail must be 1.5s (got ${tail.toFixed(2)}s)`);

const EYES = ['dot', 'small', 'lid', 'slit', 'happy', 'dash', 'squeeze', 'shock', 'shockHalf', 'spiral'];
const faces = new Map();
for (const m of toon.matchAll(/(?:FACE\.(\w+)\s*=|^ {2}(\w+):)\s*\{\s*eye:\s*\[([^\]]*)\]/gm)) faces.set(m[1] || m[2], [...m[3].matchAll(/\w+/g)].map((x) => x[0]));
const outfits = new Set([...toon.matchAll(/^ {2}(\w+):\s*\{|OUTFITS\.(\w+)\s*=/gm)].map((m) => m[1] || m[2]));
const poses = new Set(['hang', ...[...toon.matchAll(/case "(\w+)":\s*(?:\{[^\n]*)?return \{ pts/g)].map((m) => m[1])]);

let call;
const T = new Proxy({}, { get: (_, k) => (k === 'romanFront' ? (p, who, o) => { call = { who, o: o || {} }; } : k === 'headCenter' ? () => 260 : () => {}) });
const pen = new Proxy({ g: new Proxy({}, { get: () => () => {} }) }, { get: (o, k) => (k in o ? o[k] : () => {}) });

if (S.buildScene) { const w = S.worldAt(0); if (w.scene !== 'custom') errors.add(`worldAt().scene='${w.scene}' renders an engine preset on top of buildScene(); use 'custom'`); }

let fxFrames = 0, move = 0, steps = 0, prev;
for (let f = 0; f < S.TOTAL; f++) {
  const shot = S.shotAt(f), C = S.camAt(f), A = S.actorsAt(f, T);
  if (S.fxAt(f, T).length) fxFrames++;
  if (prev && prev.id === shot.id) { move += Math.hypot(...C.pos.map((v, i) => v - prev.pos[i])); steps++; }
  prev = { id: shot.id, pos: C.pos };
  const focus = S.FOCUS?.[shot.id];
  if (/macro|insert/.test(shot.id) && !focus) errors.add(`macro shot '${shot.id}' needs FOCUS['${shot.id}'] = [x,y,z]`);
  if (f % 3) continue;
  for (const a of A) {
    call = null; a.draw(pen);
    if (call) {
      const { who, o } = call;
      if (!outfits.has(who)) errors.add(`unknown outfit '${who}'`);
      if (o.expr) { const e = faces.get(o.expr); if (!e) errors.add(`unknown face '${o.expr}'`); else if (e.some((k) => !EYES.includes(k))) errors.add(`face '${o.expr}' has invalid eye kind`); }
      for (const side of ['L', 'R']) if (o[side] && !poses.has(o[side]) && !/mallet|chisel|hammer|coinBag|scroll|broom|lantern|basket/.test(o[side])) errors.add(`unknown arm pose '${o[side]}'`);
    }
    if (focus && !a.subject && a.blob !== false) {
      for (let t = 0; t < 0.92; t += 0.02) {
        const x = C.pos[0] + (focus[0] - C.pos[0]) * t, y = C.pos[1] + (focus[1] - C.pos[1]) * t, z = C.pos[2] + (focus[2] - C.pos[2]) * t;
        if (y > a.y && y < a.y + 2 && Math.hypot(x - a.x, z - a.z) < 0.34) { errors.add(`actor blocks macro sightline in '${shot.id}' (f=${f})`); break; }
      }
    }
  }
}
if (fxFrames < S.TOTAL * 0.25) errors.add(`fxAt is active on only ${fxFrames}/${S.TOTAL} frames (need >= 25%)`);
if (steps && move / steps < 0.008) warns.push(`slow camera: ${(move / steps).toFixed(3)} m/frame`);
warns.forEach((w) => console.log('WARN: ' + w));
errors.forEach((e) => console.log('FAIL: ' + e));
console.log(`gates: ${errors.size ? 'FAIL' : 'PASS'} (vo ${vo.toFixed(2)}s, fx frames ${fxFrames}/${S.TOTAL})`);
process.exit(errors.size ? 1 : 0);
