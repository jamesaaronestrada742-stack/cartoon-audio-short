#!/usr/bin/env node
/**
 * polish_gates.mjs: universal atmosphere + camera polish gates for any story.
 * Usage: node tools/polish_gates.mjs <path/to/story.js> [--strict-framing]
 *
 *  ATMOSPHERE (FAIL): no sudden lighting / sky / sun / fog snap between frames (so none between shots either) unless the story
 *    marks a time jump: `export const SKY = [{ f, phase, jump?: true }]` (phase: sunrise, day, noon, afternoon, sunset, night,
 *    midnight; build lightFor from it with SL.skyAt) or `export const TIME_JUMPS = [frame, ...]`. Also validates the SKY timeline.
 *  OCCLUDER (WARN, FAIL with --strict-framing): foreground posts/props (`export const OCCLUDERS = [{ x, z, r, h }]`) may not
 *    cover the knee or torso of the shot's subject (the speaker, else the main character the camera looks at, e.g. the one pointing).
 *  CALM (WARN, FAIL with --strict-framing): after each big reaction beat (`export const REACTIONS = [frame, ...]`) the camera
 *    must hold about 0.27 s calmer (SL.holdWarp) and the next cut may not land inside that hold.
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const strictFraming = args.includes('--strict-framing');
const file = args.find((a) => !a.startsWith('--'));
if (!file || !fs.existsSync(file)) { console.error('Usage: node tools/polish_gates.mjs <story.js> [--strict-framing]'); process.exit(2); }

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'polish-'));
fs.writeFileSync(path.join(tmp, 'story.mjs'), fs.readFileSync(file, 'utf8'));
const errors = [], warnings = [];
const PHASES = ['sunrise', 'day', 'noon', 'afternoon', 'sunset', 'night', 'midnight'];
const COLK = ['sky', 'ground', 'sun', 'fog', 'skyTop', 'skyHor'];
const rgb = (h) => { const n = parseInt(String(h).slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const angd = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };

const projectNdc = (cam, pt, aspect = 9 / 16) => {
  const F0 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], fl = Math.hypot(...F0);
  const F = F0.map((v) => v / fl), rl = Math.hypot(F[2], F[0]);
  if (rl < 1e-6) return null;
  const R = [-F[2] / rl, 0, F[0] / rl], U = [-R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1]];
  const d = [pt[0] - cam.pos[0], pt[1] - cam.pos[1], pt[2] - cam.pos[2]];
  const depth = d[0] * F[0] + d[1] * F[1] + d[2] * F[2];
  if (depth <= 0.1) return null;
  const tanV = Math.tan(((cam.fov || 38) * Math.PI) / 360);
  return { x: (d[0] * R[0] + d[2] * R[2]) / (depth * tanV * aspect), y: (d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / (depth * tanV), depth, R };
};

try {
  const Story = await import(pathToFileURL(path.join(tmp, 'story.mjs')).href);
  const T = new Proxy({}, { get: () => () => {} });
  const name = (a) => (a && typeof a.key === 'string' ? (a.key.match(/^[A-Za-z0-9_]+/) || [''])[0] : '');

  // ---- ATMOSPHERE ----
  const sky = Array.isArray(Story.SKY) ? Story.SKY : null;
  const jumps = new Set([...(Story.TIME_JUMPS || []), ...(sky || []).filter((k) => k.jump).map((k) => k.f)]);
  if (sky) {
    sky.forEach((k, i) => {
      if (!PHASES.includes(k.phase)) errors.push(`Atmosphere gate: SKY key ${i} has unknown phase "${k.phase}" (use ${PHASES.join(', ')})`);
      if (i && k.f < sky[i - 1].f) errors.push(`Atmosphere gate: SKY keys must be in frame order (key ${i} at f=${k.f} is before key ${i - 1})`);
    });
  }
  let prev = null, bad = [];
  for (let f = 0; f < Story.TOTAL; f++) {
    const S = Story.shotAt(f), L = Story.lightFor(S, f);
    if (prev && !(jumps.has(f) || jumps.has(f - 1))) {
      const col = Math.max(...COLK.map((k) => Math.max(...rgb(L[k]).map((v, i) => Math.abs(v - rgb(prev.L[k])[i])))));
      const d = { color: col, el: Math.abs(L.el - prev.L.el), az: angd(L.az, prev.L.az), sunI: Math.abs(L.sunI - prev.L.sunI), hemi: Math.abs(L.hemi - prev.L.hemi) };
      if (d.color > 10 || d.el > 1.5 || d.az > 4 || d.sunI > 0.3 || d.hemi > 0.2) {
        bad.push(`f=${f} (${prev.id}->${S.id}) sun el ${prev.L.el.toFixed(0)}->${L.el.toFixed(0)}, az ${prev.L.az.toFixed(0)}->${L.az.toFixed(0)}, intensity ${prev.L.sunI.toFixed(1)}->${L.sunI.toFixed(1)}, max colour step ${col.toFixed(0)}`);
      }
    }
    prev = { L, id: S.id };
  }
  if (bad.length) errors.push(`Atmosphere gate: ${bad.length} abrupt lighting/sky snap(s) without a time-jump marker [${bad.slice(0, 4).join('; ')}]. Glide with SL.skyAt + SKY, or mark a real time jump ({ jump: true } key or TIME_JUMPS).`);

  // ---- OCCLUDER ----
  const occ = Array.isArray(Story.OCCLUDERS) ? Story.OCCLUDERS : [];
  let seen = 0, covered = 0; const occSamples = [];
  if (occ.length) {
    for (let f = 0; f < Story.TOTAL; f += 3) {
      const C = Story.camAt(f), S = Story.shotAt(f), A = Story.actorsAt(f, T);
      // the subject of the shot: whoever is speaking, else the main character nearest the look target
      const ln = (Story.LINES || []).find((l) => f >= l.f0 && f <= l.f1), who = ln && (Story.SPEAKERS || {})[ln.role];
      const subject = (who && A.find((a) => name(a) === who)) || A.filter((a) => a && !a.crowd).map((a) => ({ a, d: Math.hypot(a.x - C.look[0], a.z - C.look[2]) })).filter((o) => o.d < 1.2).sort((p, q) => p.d - q.d).map((o) => o.a)[0];
      for (const a of subject ? [subject] : []) {
        const chest = projectNdc(C, [a.x, (a.y || 0) + 1.0, a.z]);
        if (!chest || Math.abs(chest.x) > 1 || Math.abs(chest.y) > 1) continue;
        seen++;
        const R = chest.R, side = (s) => projectNdc(C, [a.x + R[0] * 0.3 * s, (a.y || 0) + 1.0, a.z + R[2] * 0.3 * s]);
        const l = side(-1), r = side(1), knee = projectNdc(C, [a.x, (a.y || 0) + 0.35, a.z]), torso = projectNdc(C, [a.x, (a.y || 0) + 1.25, a.z]);
        if (!l || !r || !knee || !torso) continue;
        const ax0 = Math.min(l.x, r.x), ax1 = Math.max(l.x, r.x), ay0 = Math.min(knee.y, torso.y), ay1 = Math.max(knee.y, torso.y);
        const hit = occ.some((o) => {
          const base = projectNdc(C, [o.x, 0, o.z]), top = projectNdc(C, [o.x, o.h, o.z]);
          const ol = projectNdc(C, [o.x - R[0] * o.r, o.h * 0.5, o.z - R[2] * o.r]), orr = projectNdc(C, [o.x + R[0] * o.r, o.h * 0.5, o.z + R[2] * o.r]);
          if (!base || !top || !ol || !orr || base.depth > chest.depth - 0.3) return false;
          return Math.min(ol.x, orr.x) < ax1 && Math.max(ol.x, orr.x) > ax0 && Math.min(base.y, top.y) < ay1 && Math.max(base.y, top.y) > ay0;
        });
        if (hit) { covered++; if (occSamples.length < 5) occSamples.push(`f=${f} (${S.id}) ${name(a)}`); }
      }
    }
    if (seen && covered / seen > 0.12) {
      const msg = `Occluder gate: foreground post/prop covers the subject's knee or torso on ${covered}/${seen} sampled frames [${occSamples.join('; ')}]`;
      (strictFraming ? errors : warnings).push(msg);
    }
  }

  // ---- CALM after reactions ----
  const beats = Array.isArray(Story.REACTIONS) ? Story.REACTIONS : [];
  const camSpeed = (f0, f1) => { let s = 0, n = 0; for (let f = f0; f < f1; f++) { const a = Story.camAt(f).pos, b = Story.camAt(f + 1).pos; s += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); n++; } return n ? s / n : 0; };
  for (const b of beats) {
    const S = Story.shotAt(b), end = Math.min(S.b, Story.TOTAL - 2);
    if (b + 8 > S.b && S.b < Story.TOTAL - 1) { (strictFraming ? errors : warnings).push(`Calm gate: reaction beat f=${b} is cut away only ${S.b - b} frames later (hold at least 8 frames, about 0.27 s)`); continue; }
    const mean = camSpeed(S.a, end), after = camSpeed(b, Math.min(b + 8, end));
    if (mean > 0.004 && after > 0.6 * mean) (strictFraming ? errors : warnings).push(`Calm gate: camera does not settle after the reaction at f=${b} (${S.id}): ${after.toFixed(3)} m/f vs shot mean ${mean.toFixed(3)}; feed cam() through SL.holdWarp(f, S.a, S.b, REACTIONS)`);
  }

  console.log(`=== POLISH GATES: ${path.basename(file)} === sky=${sky ? sky.length + ' keys' : 'none'}, jumps=${jumps.size}, occluders=${occ.length} (frames checked ${seen}), reactions=${beats.length}`);
} catch (e) {
  errors.push(`polish gates could not run: ${e.message}`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
for (const w of warnings) console.log(`WARN: ${w}`);
for (const e of errors) console.log(`FAIL: ${e}`);
console.log(`STATUS: ${errors.length ? 'FAIL' : warnings.length ? 'PASS WITH WARNINGS' : 'PASS'}`);
process.exit(errors.length ? 1 : 0);
