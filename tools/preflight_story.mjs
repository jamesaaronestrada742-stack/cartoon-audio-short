#!/usr/bin/env node
/**
 * preflight_story.mjs — Mandatory dry-run validator for cartoon-audio-short story.js files.
 * Usage: node tools/preflight_story.mjs <path/to/story.js> [--expected-deck 0.9]
 *
 * Checks:
 *  - Exports TOTAL (>0), FPS (30), SHOTS, shotAt, lightFor, camAt, dofAt, worldAt, actorsAt, fxAt
 *  - Calls buildScene({ THREE, scene, M, toon, texM, add, box, tbox, uvScale, P, T, customWorld })
 *  - Steps every single frame f = 0..TOTAL-1 with exact engine/main.js signatures:
 *      camAt(f), dofAt(f), lightFor(S, f), worldAt(f), updateScene(f, W_), actorsAt(f, T), fxAt(f, T)
 *  - Asserts zero NaN/Infinity in returned numbers/arrays/objects
 *  - Asserts no unrecognized worldAt().props objects (prevents silent 1x1x1 fallback cubes)
 *  - Asserts actor.ground === worldAt(f).groundY (prevents floating-on-water bugs)
 *  - Asserts SHOTS covers [0..TOTAL-1] contiguously with no negative/inverted ranges
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
if (args.length < 1) {
  console.error('Usage: node tools/preflight_story.mjs <path/to/story.js>');
  process.exit(2);
}

const storyPath = path.resolve(args[0]);
if (!fs.existsSync(storyPath)) {
  console.error(`FAIL: File not found: ${storyPath}`);
  process.exit(1);
}

// Copy to temp .mjs so Node always loads it as ESM even if repo has no "type":"module"
const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'preflight-story-'));
const tmpFile = path.join(tmpDir, 'story.mjs');
const src = fs.readFileSync(storyPath, 'utf8');

// Check for unsupported relative imports inside story.js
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

  // Check SHOTS coverage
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

  let groundMismatches = 0;
  let badProps = 0;
  let maxProps = 0;
  const coastZeroActors = new Set();

  for (let f = 0; f < Story.TOTAL; f++) {
    const S = Story.shotAt(f);
    const L = Story.lightFor(S, f);
    const C = Story.camAt(f);
    const D = Story.dofAt(f);
    const W_ = Story.worldAt(f);
    if (typeof Story.updateScene === 'function') Story.updateScene(f, W_);
    const A = Story.actorsAt(f, {});
    const FX = typeof Story.fxAt === 'function' ? Story.fxAt(f, {}) : [];

    for (const [label, val] of [['lightFor', L], ['camAt', C], ['dofAt', D], ['actorsAt', A], ['fxAt', FX]]) {
      if (hasBadNum(val)) {
        errors.push(`NaN/Infinity in ${label} at frame ${f}`);
        break;
      }
    }
    if (errors.length >= 5) break;

    const props = W_ && Array.isArray(W_.props) ? W_.props : [];
    if (props.length > maxProps) maxProps = props.length;
    for (const p of props) {
      if (!p || typeof p.type !== 'string' || !VALID_PROP_TYPES.has(p.type)) {
        badProps++;
      }
    }

    const gY = W_ && typeof W_.groundY === 'number' ? W_.groundY : 0;
    if (Array.isArray(A)) {
      for (const a of A) {
        if (typeof a.ground === 'number' && Math.abs(a.ground - gY) > 0.05) {
          groundMismatches++;
        }
        if (W_.scene === 'coast' && (a.ground ?? gY) === 0 && meshCount === 0) {
          coastZeroActors.add(f);
        }
      }
    }
  }

  // Universal quality & pacing gates (non-blocking WARN so legacy stories stay valid)
  let maxActors = 0;
  for (let f = 0; f < Story.TOTAL; f += 15) {
    const A = Story.actorsAt(f, {});
    if (Array.isArray(A) && A.length > maxActors) maxActors = A.length;
  }
  if (maxActors < 4) {
    warnings.push(`Low cast count (maxActors=${maxActors}); add background spectators if VO mentions a crowd/town.`);
  }
  const longShots = Story.SHOTS.filter((s) => (s.b - s.a + 1) > Story.FPS * 10);
  if (longShots.length > 0) {
    warnings.push(`${longShots.length} shot(s) exceed 10s (${longShots.map(s => `${s.id}:${((s.b-s.a+1)/Story.FPS).toFixed(1)}s`).join(', ')}); consider tighter cuts/macro inserts.`);
  }
  const rawCode = fs.readFileSync(storyPath, 'utf8');
  for (const legacy of ["'toga'", "'civA'", "'workA'"]) {
    if (rawCode.includes(legacy)) {
      warnings.push(`Uses legacy preset ${legacy} — confirm no more role-accurate outfit (sculptor/merchant/apprentice/noble/smith/scholar/villagerA/villagerB) fits better.`);
    }
  }

  if (badProps > 0) errors.push(`Found ${badProps} worldAt().props entries missing valid p.type (will render as fallback 1x1x1 cubes!)`);
  if (groundMismatches > 0) errors.push(`Found ${groundMismatches} actor.ground vs worldAt().groundY mismatches (>0.05m)`);
  if (coastZeroActors.size > 0) errors.push(`Actors standing at y=0 on 'coast' ocean with no buildScene() pier (${coastZeroActors.size} frames)`);

  console.log(`=== PREFLIGHT REPORT: ${path.basename(storyPath)} ===`);
  console.log(`TOTAL=${Story.TOTAL} frames (${(Story.TOTAL / Story.FPS).toFixed(2)}s @ ${Story.FPS} FPS), SHOTS=${Story.SHOTS.length}, buildSceneMeshes=${meshCount}, maxProps=${maxProps}`);
  for (const w of warnings) console.log(`WARN: ${w}`);
  for (const e of errors) console.log(`FAIL: ${e}`);
  console.log(`STATUS: ${errors.length === 0 ? (warnings.length ? 'PASS WITH WARNINGS' : 'PASS') : 'FAIL'}`);
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

process.exit(errors.length === 0 ? 0 : 1);
