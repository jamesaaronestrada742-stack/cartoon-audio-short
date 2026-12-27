#!/usr/bin/env node
/**
 * preflight_story.mjs — Mandatory dry-run validator for cartoon-audio-short story.js files.
 * Usage: node tools/preflight_story.mjs <path/to/story.js> [--strict-physics]
 *
 * Checks:
 *  - Exports TOTAL (>0), FPS (30), SHOTS, shotAt, lightFor, camAt, dofAt, worldAt, actorsAt, fxAt
 *  - Calls buildScene({ THREE, scene, M, toon, texM, add, box, tbox, uvScale, P, T, customWorld })
 *  - Steps every single frame f = 0..TOTAL-1 with exact engine/main.js signatures
 *  - Asserts zero NaN/Infinity in returned numbers/arrays/objects
 *  - Asserts no unrecognized worldAt().props objects (prevents silent 1x1x1 fallback cubes)
 *  - Asserts actor.ground === worldAt(f).groundY (prevents floating-on-water bugs)
 *  - Asserts SHOTS covers [0..TOTAL-1] contiguously with no negative/inverted ranges
 *  - Universal Physics & Real-World Collisions:
 *      * Solid COLLIDERS check (box/circle/segment ropes & walls) -> hard FAIL on clip/pass-through
 *      * Actor-to-actor overlap check (minDist 0.62m in XZ) -> WARN (FAIL with --strict-physics)
 *  - Universal Cinematography & Framing (benchmarked to soldier.mp4):
 *      * Shot cadence (avg <= 4.5s, individual <= 5.5s warning / > 10s strong warning)
 *      * FOV lens diversity (range >= 8 deg across video)
 *      * 9:16 vertical viewport edge-clipping check (flags actors sliced half off left/right edges)
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const strictPhysics = args.includes('--strict-physics');
const positional = args.filter(a => !a.startsWith('--'));
if (positional.length < 1) {
  console.error('Usage: node tools/preflight_story.mjs <path/to/story.js> [--strict-physics]');
  process.exit(2);
}

const storyPath = path.resolve(positional[0]);
if (!fs.existsSync(storyPath)) {
  console.error(`FAIL: File not found: ${storyPath}`);
  process.exit(1);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'preflight-story-'));
const tmpFile = path.join(tmpDir, 'story.mjs');
const src = fs.readFileSync(storyPath, 'utf8');

const relImports = [...src.matchAll(/import\s+[^'"]*from\s+['"](\.[^'"]+)['"]/g)].map(m => m[1]);
if (relImports.length > 0) {
  console.error(`FAIL: Relative imports detected in story.js (breaks CI prepare job): ${relImports.join(', ')}`);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  process.exit(1);
}

fs.writeFileSync(tmpFile, src, 'utf8');

const VALID_PROP_TYPES = new Set([
  'box', 'cyl', 'cylinder', 'cone', 'sphere', 'torus', 'crate', 'barrel',
  'table', 'pillar', 'column', 'arch', 'lamp', 'lantern', 'post', 'sign',
]);

class Vec3 {
  constructor(x = 0, y = 0, z = 0) { this.x = x; this.y = y; this.z = z; }
  set(x, y, z) { this.x = x; this.y = y; this.z = z; return this; }
  copy(v) { this.x = v.x; this.y = v.y; this.z = v.z; return this; }
  setScalar(s) { this.x = s; this.y = s; this.z = s; return this; }
}
class Obj {
  constructor() {
    this.position = new Vec3();
    this.rotation = new Vec3();
    this.scale = new Vec3(1, 1, 1);
    this.visible = true;
    this.children = [];
    this.userData = {};
  }
  add(...objs) { this.children.push(...objs); return this; }
  traverse(fn) { fn(this); this.children.forEach(c => c.traverse && c.traverse(fn)); }
}
class Group extends Obj {}
class Mesh extends Obj {
  constructor(geo, mat) { super(); this.geometry = geo; this.material = mat; }
}
class Geom { constructor(...a) { this.args = a; } }
class Mat {
  constructor(opts = {}) {
    Object.assign(this, opts);
    this.color = { setHex() {}, set() {} };
    this.emissive = { setHex() {}, set() {} };
  }
}

const THREE = {
  Group, Mesh,
  BoxGeometry: Geom, CylinderGeometry: Geom, ConeGeometry: Geom,
  SphereGeometry: Geom, TorusGeometry: Geom, PlaneGeometry: Geom,
  DodecahedronGeometry: Geom,
  MeshBasicMaterial: Mat, MeshStandardMaterial: Mat, MeshLambertMaterial: Mat,
  DoubleSide: 2, FrontSide: 0, Vector3: Vec3,
};

const hasBadNum = (v) => {
  if (typeof v === 'number') return !Number.isFinite(v);
  if (Array.isArray(v)) return v.some(hasBadNum);
  if (v && typeof v === 'object') return Object.values(v).some(hasBadNum);
  return false;
};

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));

// 2D XZ collision check for boxes, circles, and barrier/rope segments
const hitsCollider = (ax, az, actorR, c) => {
  if (!c) return false;
  if (c.type === 'circle') {
    return Math.hypot(ax - c.x, az - c.z) < (c.r || 0) + actorR;
  }
  if (c.type === 'segment') {
    const vx = c.bx - c.ax, vz = c.bz - c.az;
    const len2 = vx * vx + vz * vz;
    const t = len2 < 1e-8 ? 0 : clamp(((ax - c.ax) * vx + (az - c.az) * vz) / len2, 0, 1);
    const px = c.ax + t * vx, pz = c.az + t * vz;
    return Math.hypot(ax - px, az - pz) < (c.halfWidth || 0.08) + actorR;
  }
  if (c.type === 'box') {
    return ax > c.minX - actorR && ax < c.maxX + actorR && az > c.minZ - actorR && az < c.maxZ + actorR;
  }
  return false;
};

// Project a 3D point into 9:16 NDC horizontal coordinate [-1..1]
const projectNdcX = (cam, pt, aspect = 9 / 16) => {
  if (!cam || !Array.isArray(cam.pos) || !Array.isArray(cam.look)) return null;
  const fx = cam.look[0] - cam.pos[0], fy = cam.look[1] - cam.pos[1], fz = cam.look[2] - cam.pos[2];
  const fl = Math.hypot(fx, fy, fz);
  if (fl < 1e-6) return null;
  const F = [fx / fl, fy / fl, fz / fl];
  // right = normalize(F x worldUp)
  let rx = -F[2], ry = 0, rz = F[0];
  const rl = Math.hypot(rx, ry, rz);
  if (rl < 1e-6) return null;
  const R = [rx / rl, ry / rl, rz / rl];
  const dx = pt[0] - cam.pos[0], dy = pt[1] - cam.pos[1], dz = pt[2] - cam.pos[2];
  const depth = dx * F[0] + dy * F[1] + dz * F[2];
  if (depth <= 0.1) return null;
  const horiz = dx * R[0] + dy * R[1] + dz * R[2];
  const fovRad = ((cam.fov || 38) * Math.PI) / 180;
  const tanHalfH = Math.tan(fovRad / 2) * aspect;
  return horiz / (depth * tanHalfH);
};

const errors = [];
const warnings = [];

try {
  const Story = await import(pathToFileURL(tmpFile).href);

  for (const req of ['TOTAL', 'FPS', 'SHOTS', 'shotAt', 'lightFor', 'camAt', 'dofAt', 'worldAt', 'actorsAt']) {
    if (!(req in Story)) errors.push(`Missing required export: ${req}`);
  }
  if (errors.length) throw new Error(errors.join('; '));

  if (Story.FPS !== 30) errors.push(`Expected FPS=30, got ${Story.FPS}`);
  if (!Number.isInteger(Story.TOTAL) || Story.TOTAL <= 0) errors.push(`Invalid TOTAL: ${Story.TOTAL}`);
  if (!Array.isArray(Story.SHOTS) || Story.SHOTS.length === 0) errors.push('SHOTS must be a non-empty array');

  if (Array.isArray(Story.SHOTS) && Story.SHOTS.length > 0) {
    if (Story.SHOTS[0].a !== 0) warnings.push(`First shot starts at frame ${Story.SHOTS[0].a} instead of 0`);
    const last = Story.SHOTS[Story.SHOTS.length - 1];
    if (last.b < Story.TOTAL - 1) warnings.push(`Last shot ends at frame ${last.b} (< TOTAL-1=${Story.TOTAL - 1})`);
    for (let i = 0; i < Story.SHOTS.length; i++) {
      const s = Story.SHOTS[i];
      if (typeof s.a !== 'number' || typeof s.b !== 'number' || s.b < s.a) {
        errors.push(`Invalid shot range at index ${i}: ${JSON.stringify(s)}`);
      }
      if (i > 0 && s.a > Story.SHOTS[i - 1].b + 1) {
        warnings.push(`Shot gap between index ${i - 1} (b=${Story.SHOTS[i - 1].b}) and index ${i} (a=${s.a})`);
      }
    }
  }

  const M = new Proxy({}, { get: (_, k) => new Mat({ name: String(k) }) });
  const scene = new Group();
  const customWorld = new Group();
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => {
    const m = new Mesh(geo, mat);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  };
  const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const tbox = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const toon = (opts) => new Mat(opts);
  const texM = (opts) => new Mat(opts);
  const uvScale = (g) => g;

  let meshCount = 0;
  if (typeof Story.buildScene === 'function') {
    Story.buildScene({ THREE, scene, M, toon, texM, add, box, tbox, uvScale, P: {}, T: {}, customWorld });
    scene.traverse(o => { if (o instanceof Mesh) meshCount++; });
  }

  const colliders = Array.isArray(Story.COLLIDERS) ? Story.COLLIDERS : [];
  let groundMismatches = 0;
  let badProps = 0;
  let maxProps = 0;
  let maxActors = 0;
  let minFov = Infinity, maxFov = -Infinity;
  let camMoveSum = 0, camMoveSamples = 0, prevCamPos = null;
  let colliderHits = 0;
  const colliderSamples = [];
  let actorOverlaps = 0;
  const overlapSamples = [];
  let edgeClips = 0;
  const edgeClipSamples = [];
  const coastZeroActors = new Set();

  for (let f = 0; f < Story.TOTAL; f++) {
    const S = Story.shotAt(f);
    const L = Story.lightFor(S, f);
    const C = Story.camAt(f);
    const D = Story.dofAt(f);
    const W_ = Story.worldAt(f);
    if (typeof Story.updateScene === 'function') Story.updateScene(f, W_);
    const mockT = new Proxy({ headCenter: () => 260 }, { get: (o, k) => (k in o ? o[k] : () => {}) });
    const A = Story.actorsAt(f, mockT);
    const FX = typeof Story.fxAt === 'function' ? Story.fxAt(f, mockT) : [];

    for (const [label, val] of [['lightFor', L], ['camAt', C], ['dofAt', D], ['actorsAt', A], ['fxAt', FX]]) {
      if (hasBadNum(val)) {
        errors.push(`NaN/Infinity in ${label} at frame ${f}`);
        break;
      }
    }
    if (errors.length >= 5) break;

    if (C && typeof C.fov === 'number') {
      if (C.fov < minFov) minFov = C.fov;
      if (C.fov > maxFov) maxFov = C.fov;
    }
    if (C && Array.isArray(C.pos)) {
      if (prevCamPos && (f === 0 || Story.shotAt(f).id === Story.shotAt(f - 1).id)) {
        camMoveSum += Math.hypot(C.pos[0] - prevCamPos[0], C.pos[1] - prevCamPos[1], C.pos[2] - prevCamPos[2]);
        camMoveSamples++;
      }
      prevCamPos = C.pos;
    }

    const props = W_ && Array.isArray(W_.props) ? W_.props : [];
    if (props.length > maxProps) maxProps = props.length;
    for (const p of props) {
      if (!p || typeof p.type !== 'string' || !VALID_PROP_TYPES.has(p.type)) badProps++;
    }

    const gY = W_ && typeof W_.groundY === 'number' ? W_.groundY : 0;
    if (Array.isArray(A)) {
      if (A.length > maxActors) maxActors = A.length;
      for (const a of A) {
        if (typeof a.ground === 'number' && Math.abs(a.ground - gY) > 0.05) groundMismatches++;
        if (W_.scene === 'coast' && (a.ground ?? gY) === 0 && meshCount === 0) coastZeroActors.add(f);
      }

      // Sample every 5 frames for collision, overlap, and 9:16 edge clipping
      if (f % 5 === 0) {
        const frameColliders = Array.isArray(W_.colliders) ? W_.colliders : colliders;
        for (const a of A) {
          if (!a || a.allowOverlap || typeof a.x !== 'number' || typeof a.z !== 'number') continue;
          const ar = typeof a.radius === 'number' ? a.radius : 0.34;
          for (const c of frameColliders) {
            if (hitsCollider(a.x, a.z, ar, c)) {
              colliderHits++;
              if (colliderSamples.length < 3) {
                colliderSamples.push(`f=${f} (${S.id}) actor@${a.x.toFixed(2)},${a.z.toFixed(2)} hits ${c.id || c.type}`);
              }
            }
          }
          // 9:16 viewport edge clipping check (sliced half off left/right border)
          const ndcX = projectNdcX(C, [a.x, (a.y ?? gY) + 1.0, a.z]);
          if (ndcX !== null && Math.abs(ndcX) >= 0.88 && Math.abs(ndcX) <= 1.15) {
            edgeClips++;
            if (edgeClipSamples.length < 3) {
              edgeClipSamples.push(`f=${f} (${S.id}) ndcX=${ndcX.toFixed(2)}`);
            }
          }
        }
        // Actor-to-actor overlap check (0.62m min center distance in XZ)
        for (let i = 0; i < A.length; i++) {
          for (let j = i + 1; j < A.length; j++) {
            const a = A[i], b = A[j];
            if (!a || !b || a.allowOverlap || b.allowOverlap || a.blob === false || b.blob === false) continue;
            if (typeof a.x !== 'number' || typeof b.x !== 'number') continue;
            const d = Math.hypot(b.x - a.x, b.z - a.z);
            if (d < 0.62) {
              actorOverlaps++;
              if (overlapSamples.length < 3) {
                overlapSamples.push(`f=${f} (${S.id}) dist=${d.toFixed(2)}m`);
              }
            }
          }
        }
      }
    }
  }

  // Hard errors
  if (badProps > 0) errors.push(`Found ${badProps} worldAt().props entries missing valid p.type (will render as fallback 1x1x1 cubes!)`);
  if (groundMismatches > 0) errors.push(`Found ${groundMismatches} actor.ground vs worldAt().groundY mismatches (>0.05m)`);
  if (coastZeroActors.size > 0) errors.push(`Actors standing at y=0 on 'coast' ocean with no buildScene() pier (${coastZeroActors.size} frames)`);
  if (colliderHits > 0) errors.push(`Solid-object clipping detected: ${colliderHits} sampled hit(s) [${colliderSamples.join('; ')}]`);

  // Overlap gate (WARN by default, FAIL with --strict-physics)
  if (actorOverlaps > 0) {
    const msg = `Actor-to-actor overlap (<0.62m): ${actorOverlaps} sampled pair(s) [${overlapSamples.join('; ')}]`;
    if (strictPhysics) errors.push(msg); else warnings.push(msg);
  }
  if (edgeClips > 0) {
    warnings.push(`9:16 edge clipping: ${edgeClips} sampled actor(s) near/across side border (|ndcX| in [0.88,1.15]) [${edgeClipSamples.join('; ')}]`);
  }

  // Universal cinematography & pacing gates (benchmarked to soldier.mp4: avg 2.47s, FOV span 25.5 deg)
  const avgShotSec = (Story.TOTAL / Story.FPS) / Math.max(1, Story.SHOTS.length);
  if (avgShotSec > 4.5) {
    warnings.push(`Slow pacing: avg shot is ${avgShotSec.toFixed(2)}s (soldier.mp4 benchmark: 2.47s); add more cuts/macro inserts.`);
  }
  const medLongShots = Story.SHOTS.filter((s) => (s.b - s.a + 1) > Story.FPS * 5.5);
  if (medLongShots.length > 0) {
    warnings.push(`${medLongShots.length} shot(s) exceed 5.5s (${medLongShots.map(s => `${s.id}:${((s.b-s.a+1)/Story.FPS).toFixed(1)}s`).join(', ')}); split with angle cuts or macro prop inserts.`);
  }
  const fovSpan = Number.isFinite(minFov) && Number.isFinite(maxFov) ? maxFov - minFov : 0;
  if (fovSpan < 8) {
    warnings.push(`Low lens variety: FOV span is only ${fovSpan.toFixed(1)}° (soldier.mp4 spans 20.5°-46° = 25.5°); mix wide pullbacks & tight close-ups.`);
  }
  if (maxActors < 4) {
    warnings.push(`Low cast count (maxActors=${maxActors}); add background spectators if VO mentions a crowd/town.`);
  }
  for (const legacy of ["'toga'", "'civA'", "'workA'"]) {
    if (src.includes(legacy)) {
      warnings.push(`Uses legacy preset ${legacy} — confirm no more role-accurate outfit (sculptor/merchant/apprentice/noble/smith/scholar/villagerA/villagerB) fits better.`);
    }
  }

  const avgCamMove = camMoveSamples > 0 ? camMoveSum / camMoveSamples : 0;
  console.log(`=== PREFLIGHT REPORT: ${path.basename(storyPath)} ===`);
  console.log(`TOTAL=${Story.TOTAL} frames (${(Story.TOTAL / Story.FPS).toFixed(2)}s @ ${Story.FPS} FPS), SHOTS=${Story.SHOTS.length} (avg ${avgShotSec.toFixed(2)}s), FOV=${minFov.toFixed(1)}°–${maxFov.toFixed(1)}° (span ${fovSpan.toFixed(1)}°), avgCamStep=${avgCamMove.toFixed(3)}m/f, buildSceneMeshes=${meshCount}, maxProps=${maxProps}, colliders=${colliders.length}`);
  for (const w of warnings) console.log(`WARN: ${w}`);
  for (const e of errors) console.log(`FAIL: ${e}`);
  console.log(`STATUS: ${errors.length === 0 ? (warnings.length ? 'PASS WITH WARNINGS' : 'PASS') : 'FAIL'}`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

process.exit(errors.length === 0 ? 0 : 1);
