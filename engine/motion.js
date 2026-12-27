// Motion helpers: smooth, continuous, "animated" movement for cameras and cards.
// Import in story.js:  import { M, camFromKeys, shotCam, applyKicks, macroInsertCam, impactEnvelope, keepClearOf, separateActors, idle, blinkAt, blinkNatural, talkMouth, walk, q } from './motion.js';
export const FPS = 30;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const ramp = (f, a, b) => clamp((f - a) / (b - a));
export const M = {
  smooth: (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); },           // smootherstep (glides)
  easeOut: (t) => 1 - Math.pow(1 - clamp(t), 3),                                          // fast start, soft land
  easeIn: (t) => Math.pow(clamp(t), 3),
  back: (t, s = 1.7) => { t = clamp(t) - 1; return t * t * ((s + 1) * t + s) + 1; },        // overshoot then settle
  anticip: (t, s = 0.12) => { t = clamp(t); return t < 0.25 ? -s * Math.sin(t / 0.25 * Math.PI) : M.back((t - 0.25) / 0.75); }, // wind-up then go
  spring: (t, freq = 3, damp = 5) => { t = Math.max(0, t); return 1 - Math.exp(-damp * t) * Math.cos(freq * 2 * Math.PI * t); },  // settle wobble (t in s)
};
/** Centripetal Catmull-Rom through 3D points; u in [0,1] over the whole path (constant-ish speed). */
export const spline = (pts, u) => {
  const n = pts.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), t = x - i;
  const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
  return p1.map((_, k) => 0.5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t));
};
/** Alternating impact flip-shake (soldier.mp4 reference: frames 121, 186, 466, 474, 548, 582). */
export const applyKicks = (cam, f, kicks = []) => {
  const c = { ...cam, look: [...cam.look], roll: cam.roll || 0 };
  for (const k of kicks) {
    const dur = k.dur || 7;
    const d = f - k.f;
    if (d >= 0 && d < dur) {
      const s = (d % 2 ? -1 : 1) * k.a * (1 - d / dur);
      c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2];
      c.roll += s * 20;
    }
  }
  return c;
};
/** Camera from keys {f,pos,look,fov,roll,ease?}. 3+ keys inside one glide use a spline (no corners).
 *  Every hold creeps (push-in) so nothing ever freezes; add kicks for impacts. */
export const camFromKeys = (K, f, { creep = 0.0012, kicks = [] } = {}) => {
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f), a = K[i], b = K[i + 1];
    const ease = M[b.ease || 'smooth'], t = ease((f - a.f) / (b.f - a.f));
    if (b.path) { // optional via-points for curved moves: b.path = [[x,y,z], ...]
      const pts = [a.pos, ...b.path, b.pos]; c = { pos: spline(pts, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
    } else c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  c.fov *= 1 - creep * Math.max(0, f - K[0].f) * 0.15; // gentle push-in during holds
  return kicks.length ? applyKicks(c, f, kicks) : c;
};
/** Tight macro prop/hand/lock/key insert shot modeled on soldier.mp4 'inside' beat.
 *  Always creeps closer and optionally adds subtle Dutch roll tilt for tension. */
export const macroInsertCam = (target, f, f0, f1, opts = {}) => {
  const u = M.smooth(ramp(f, f0, Math.max(f0 + 1, f1)));
  const dist0 = opts.dist0 ?? 1.55, dist1 = opts.dist1 ?? 1.1;
  const ang = opts.angle ?? 0.18;
  const elev = opts.elev ?? 0.25;
  const dist = lerp(dist0, dist1, u);
  const pos = [
    target[0] + Math.sin(ang) * dist,
    target[1] + lerp(elev * 1.4, elev * 0.65, u),
    target[2] + Math.cos(ang) * dist,
  ];
  return {
    pos,
    look: [...target],
    fov: lerp(opts.fov0 ?? 38, opts.fov1 ?? 31, u),
    roll: lerp(opts.roll0 ?? 0, opts.roll1 ?? -3.5, u),
  };
};
/** Shot presets for storytelling camera direction (dolly, tracking, pan, tilt, orbit, handheld, static). */
const SHOT_OFFSETS = {
  'establishing': { dist: 14.0, height: 4.2, fov: 44, angle: 0.22 },
  'wide': { dist: 10.5, height: 2.6, fov: 42, angle: 0.15 },
  'medium-wide': { dist: 7.2, height: 2.0, fov: 38, angle: 0.25 },
  'medium': { dist: 4.8, height: 1.6, fov: 35, angle: 0.18 },
  'close-up': { dist: 2.9, height: 1.45, fov: 31, angle: 0.12 },
  'extreme-close-up': { dist: 1.85, height: 1.42, fov: 27, angle: 0.08 },
  'over-the-shoulder': { dist: 3.4, height: 1.75, fov: 34, angle: 0.58 },
  'low-angle': { dist: 4.6, height: 0.72, fov: 40, angle: 0.20 },
  'high-angle': { dist: 6.8, height: 5.2, fov: 42, angle: 0.18 },
  'side-view': { dist: 5.5, height: 1.65, fov: 36, angle: 1.45 },
  'object-focused': { dist: 2.4, height: 1.15, fov: 29, angle: 0.28 },
  'reaction': { dist: 3.1, height: 1.5, fov: 32, angle: -0.22 },
};
export const shotCam = (shot, target, f, f0, f1, opts = {}) => {
  const spec = SHOT_OFFSETS[shot] || SHOT_OFFSETS['medium'];
  const u = M.smooth(ramp(f, f0, Math.max(f0 + 1, f1)));
  const move = opts.move || 'static';
  const side = opts.side ?? 1;
  let dist = opts.dist ?? spec.dist;
  let h = opts.height ?? spec.height;
  let ang = (opts.angle ?? spec.angle) * side;
  let fov = opts.fov ?? spec.fov;
  const look = [...target];
  let roll = opts.roll || 0;

  if (move === 'dolly-in') dist = lerp(dist * 1.18, dist * 0.88, u);
  else if (move === 'dolly-out') dist = lerp(dist * 0.88, dist * 1.22, u);
  else if (move === 'zoom-in') fov = lerp(fov * 1.14, fov * 0.84, u);
  else if (move === 'zoom-out') fov = lerp(fov * 0.88, fov * 1.16, u);
  else if (move === 'orbit') ang += lerp(-0.35, 0.35, u) * side;
  else if (move === 'pan-right') look[0] += lerp(-0.7, 0.7, u);
  else if (move === 'pan-left') look[0] += lerp(0.7, -0.7, u);
  else if (move === 'tilt-up') look[1] += lerp(-0.45, 0.45, u);
  else if (move === 'tilt-down') look[1] += lerp(0.45, -0.45, u);
  else if (move === 'reveal') { dist = lerp(dist * 1.35, dist, u); h = lerp(h + 1.0, h, u); }
  else if (move === 'tracking' && opts.endTarget) {
    look[0] = lerp(target[0], opts.endTarget[0], u);
    look[1] = lerp(target[1], opts.endTarget[1], u);
    look[2] = lerp(target[2], opts.endTarget[2], u);
  }
  const hh = move === 'handheld' ? 0.04 : (opts.handheld || 0);
  if (hh > 0) {
    look[0] += hh * Math.sin(f * 0.27);
    look[1] += hh * 0.7 * Math.cos(f * 0.33);
    roll += hh * 6.0 * Math.sin(f * 0.19);
  }
  const pos = [look[0] + Math.sin(ang) * dist, look[1] + h - (spec.height > 1.2 ? 0.8 : 0.0), look[2] + Math.cos(ang) * dist];
  return { pos, look, fov, roll };
};
/** Multi-beat physical action envelope: wind-up -> contact -> recoil.
 *  Use for hammer strikes, key turns, door pushes, lifts, etc. */
export const impactEnvelope = (f, fHit, { windup = 10, contact = 2, recoil = 10 } = {}) => {
  if (f < fHit - windup) return { phase: 'idle', u: 0, swing: 0, hit: false };
  if (f < fHit) {
    const u = M.easeIn(ramp(f, fHit - windup, fHit));
    return { phase: 'windup', u, swing: -u * 0.9, hit: false };
  }
  if (f < fHit + contact) {
    return { phase: 'contact', u: 1, swing: 1.0, hit: true };
  }
  if (f < fHit + contact + recoil) {
    const u = M.easeOut(ramp(f, fHit + contact, fHit + contact + recoil));
    return { phase: 'recoil', u, swing: lerp(1.0, 0.0, u), hit: false };
  }
  return { phase: 'done', u: 1, swing: 0, hit: false };
};
/** Closest point on 2D segment (ax,az)->(bx,bz) to (x,z). */
const closestOnSeg = (x, z, ax, az, bx, bz) => {
  const vx = bx - ax, vz = bz - az;
  const len2 = vx * vx + vz * vz;
  if (len2 < 1e-8) return [ax, az];
  const t = clamp(((x - ax) * vx + (z - az) * vz) / len2, 0, 1);
  return [ax + t * vx, az + t * vz];
};
/** Solid-object collision push-out in XZ so actors never clip through ropes, walls, or props.
 *  colliders: array of { type: 'box', minX, maxX, minZ, maxZ } |
 *             { type: 'circle', x, z, r } |
 *             { type: 'segment', ax, az, bx, bz, halfWidth } */
export const keepClearOf = (pos, colliders = [], radius = 0.4) => {
  let x = pos[0], z = pos[2];
  for (const c of colliders) {
    if (!c) continue;
    if (c.type === 'circle') {
      const dx = x - c.x, dz = z - c.z, d = Math.hypot(dx, dz);
      const minD = (c.r || 0) + radius;
      if (d < minD) {
        const nx = d > 1e-6 ? dx / d : 0, nz = d > 1e-6 ? dz / d : 1;
        x = c.x + nx * minD;
        z = c.z + nz * minD;
      }
    } else if (c.type === 'segment') {
      const [px, pz] = closestOnSeg(x, z, c.ax, c.az, c.bx, c.bz);
      const dx = x - px, dz = z - pz, d = Math.hypot(dx, dz);
      const minD = (c.halfWidth || 0.08) + radius;
      if (d < minD) {
        const nx = d > 1e-6 ? dx / d : 0, nz = d > 1e-6 ? dz / d : 1;
        x = px + nx * minD;
        z = pz + nz * minD;
      }
    } else if (c.type === 'box') {
      const minX = c.minX - radius, maxX = c.maxX + radius;
      const minZ = c.minZ - radius, maxZ = c.maxZ + radius;
      if (x > minX && x < maxX && z > minZ && z < maxZ) {
        const dl = x - minX, dr = maxX - x, db = z - minZ, df = maxZ - z;
        const m = Math.min(dl, dr, db, df);
        if (m === dl) x = minX;
        else if (m === dr) x = maxX;
        else if (m === db) z = minZ;
        else z = maxZ;
      }
    }
  }
  return pos.length >= 3 ? [x, pos[1], z] : [x, z];
};
/** Prevent two 2D bean-head actors from overlapping each other in XZ. */
export const separateActors = (actors, minDist = 0.72) => {
  for (let i = 0; i < actors.length; i++) {
    for (let j = i + 1; j < actors.length; j++) {
      const a = actors[i], b = actors[j];
      if (!a || !b || a.allowOverlap || b.allowOverlap) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d < minDist) {
        const push = (minDist - d) * 0.5;
        const nx = d > 1e-6 ? dx / d : 1, nz = d > 1e-6 ? dz / d : 0;
        a.x -= nx * push; a.z -= nz * push;
        b.x += nx * push; b.z += nz * push;
      }
    }
  }
  return actors;
};
/** Idle life for a card: breathing bob + small sway, deterministic per seed. Use on EVERY on-screen character. */
export const idle = (f, seed = 1) => ({
  bob: 0.006 * Math.sin((f + seed * 11) * 0.11),
  tilt: 1.2 * Math.sin((f + seed * 7) * 0.05),
  headTilt: 1.5 * Math.sin((f + seed * 5) * 0.037 + 1),
});
/** Blink: 4-frame lid every 0.5-2.3 s. */
export const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
/** Natural irregular blink with occasional double-blink for expressive character acting. */
export const blinkNatural = (f, seed = 1) => {
  const b = blinkAt(f, seed);
  if (b > 0) return b;
  const dbl = (f + seed * 29) % 197;
  return (dbl >= 12 && dbl < 14) ? 0.5 : (dbl >= 14 && dbl < 16) ? 1 : 0;
};
/** Subtle speaking mouth rhythm quantized for crisp 2D card redraws. */
export const talkMouth = (f, speaking = false, seed = 1) => {
  if (!speaking) return 0;
  const v = 0.5 + 0.5 * Math.sin((f + seed * 3) * 0.62) * Math.cos((f + seed * 5) * 0.27);
  return q(clamp(v, 0.1, 1.0), 1);
};
/** Anticipation -> execution -> follow-through envelope in [0,1]. */
export const actionCurve = (f, f0, f1, anticFrac = 0.16) => {
  const t = ramp(f, f0, f1);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  if (t < anticFrac) return -0.14 * Math.sin((t / anticFrac) * Math.PI);
  return M.back((t - anticFrac) / (1 - anticFrac), 1.4);
};
/** Walk: phase for step cycles + planted travel. speed m/s, stride m. */
export const walk = (f, f0, speed = 1.1, stride = 0.8) => { const t = Math.max(0, f - f0) / FPS; return { dist: t * speed, phase: (t * speed / (2 * stride)) % 1 }; };
/** Round values used in card keys so canvas redraws happen only when the pose visibly changes. */
export const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
