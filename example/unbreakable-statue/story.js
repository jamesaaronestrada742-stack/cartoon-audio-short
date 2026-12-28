// "The Unbreakable Statue" v4: VO-locked to voice.mp3 (45.22s + 1.5s tail). Uses SL (engine/storylib.js).
export const FPS = 30;
export const TOTAL = 1402;
export const COLLIDERS = [
  { id: 'statue_base', type: 'box', minX: -0.75, maxX: 0.75, minZ: -0.55, maxZ: 0.55 },
  { id: 'rope_front', type: 'segment', ax: -1.0, az: 2.3, bx: 2.7, bz: 2.3, halfWidth: 0.08 },
  { id: 'rope_right', type: 'segment', ax: 2.7, az: -1.6, bx: 2.7, bz: 2.3, halfWidth: 0.08 },
];
const S_ = (id, a, b, light) => ({ id, a, b, light });
export const SHOTS = [
  S_('hook_wide', 0, 115, 'day'), S_('hero_low', 116, 205, 'day'), S_('crowd_rope', 206, 307, 'day'), S_('boast', 308, 401, 'day'),
  S_('step_up', 402, 499, 'day'), S_('windup', 500, 553, 'day'), S_('tap_macro', 554, 606, 'day'), S_('clang', 607, 665, 'day'),
  S_('crouch', 666, 767, 'golden'), S_('shim_macro', 768, 884, 'golden'), S_('silence', 885, 967, 'golden'), S_('shove', 968, 1032, 'golden'),
  S_('lean_low', 1033, 1075, 'golden'), S_('crown_fall', 1076, 1172, 'golden'), S_('crown_macro', 1173, 1255, 'day'), S_('outro', 1256, 1401, 'day'),
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  day: { az: 122, el: 46, sky: '#c4d6f2', ground: '#9a8a62', hemi: 1.15, sun: '#fff1dc', sunI: 2.4, fog: '#cfe2f2', fogNear: 40, fogFar: 400, skyTop: '#2f86c8', skyHor: '#cfe8f4', sat: 1.12, vig: 0.2, shadowExt: 14 },
  golden: { az: 30, el: 24, sky: '#a89cd0', ground: '#7a5440', hemi: 1.05, sun: '#ffbe78', sunI: 2.6, fog: '#f0c098', fogNear: 40, fogFar: 400, skyTop: '#6a70b4', skyHor: '#ffc886', sat: 1.12, vig: 0.28, shadowExt: 12 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

const CAMS = {
  hook_wide:   { p0: [5.6, 1.5, 9.4], p1: [3.0, 2.6, 8.4], l0: [0, 1.9, 0], l1: [0, 1.6, 0.4], fov: [46, 42] },
  hero_low:    { p0: [-2.9, 0.45, 4.6], p1: [-1.4, 0.55, 4.9], l0: [0.3, 1.9, 0], fov: [42, 38], roll: [-2, -3.5] },
  crowd_rope:  { p0: [-5.8, 2.1, 6.2], p1: [-4.2, 1.9, 7.4], l0: [-0.2, 1.1, 2.9], l1: [0.3, 1.1, 2.6], fov: [44, 40] },
  boast:       { p0: [-0.6, 1.9, 5.6], p1: [0.5, 1.6, 4.9], l0: [1.5, 1.45, 1.4], fov: [30, 25], roll: [0, 2] },
  step_up:     { p0: [-5.2, 2.0, 6.0], p1: [-3.9, 1.6, 4.6], l0: [-1.9, 1.1, 2.6], l1: [-1.2, 1.1, 0.9], fov: [34, 31] },
  windup:      { p0: [-3.6, 1.5, 3.9], p1: [-3.0, 1.35, 3.5], l0: [-0.85, 0.95, 0.75], fov: [33, 29] },
  tap_macro:   { p0: [-1.9, 0.95, 2.4], p1: [-1.55, 0.8, 1.95], l0: [-0.72, 0.5, 0.56], fov: [29, 23], roll: [-3, -4.5] },
  clang:       { p0: [0.6, 1.5, 6.0], p1: [1.1, 1.45, 5.0], l0: [0.3, 1.2, 0.8], l1: [0.9, 1.3, 1.1], fov: [42, 34] },
  crouch:      { p0: [-3.8, 0.6, 4.6], p1: [-3.1, 0.7, 3.6], l0: [-1.0, 0.75, 0.7], l1: [-0.9, 0.55, 0.6], fov: [36, 32], roll: [0, -2.5] },
  shim_macro:  { p0: [-1.5, 0.9, 3.1], p1: [-1.2, 0.6, 2.4], l0: [-0.55, 0.28, 0.45], fov: [30, 25], roll: [1, 3.5] },
  silence:     { p0: [-3.6, 2.4, 8.4], p1: [3.0, 2.2, 8.6], l0: [-0.3, 1.2, 2.6], l1: [0.3, 1.2, 2.6], fov: [40, 37] },
  shove:       { p0: [-0.9, 1.3, 7.4], p1: [-0.5, 1.2, 6.4], l0: [-0.2, 1.5, 0.4], fov: [40, 36], roll: [0, -2] },
  lean_low:    { p0: [3.4, 0.35, 4.6], p1: [2.9, 0.3, 4.1], l0: [0.6, 2.2, 0], fov: [44, 41], roll: [3, 5] },
  crown_fall:  { p0: [0.2, 2.2, 7.6], p1: [1.6, 1.0, 5.2], l0: [0.7, 2.6, 0.2], l1: [1.65, 0.6, 1.3], fov: [42, 37] },
  crown_macro: { p0: [0.35, 0.95, 2.22], p1: [0.65, 0.7, 2.12], l0: [1.72, 0.32, 1.35], fov: [42, 35], roll: [-1.5, -3] },
  outro:       { p0: [4.4, 4.4, 10.5], p1: [-4.6, 4.4, 12.0], l0: [0.5, 1.4, 0.8], l1: [0.2, 1.5, 0.8], fov: [38, 46] },
};
const KICKS = [{ f: 580, a: 0.035 }, { f: 610, a: 0.055 }, { f: 1004, a: 0.035 }, { f: 1040, a: 0.04 }, { f: 1165, a: 0.055 }, { f: 1340, a: 0.05 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = SL.kicks(SL.cam(CAMS[S.id], f, S.a, S.b), f, KICKS);
  c.flash = S.id === 'crouch' && f < S.a + 5 ? 0.3 * (1 - (f - S.a) / 5) : 0;
  return c;
};
export const FOCUS = { tap_macro: [-0.72, 0.5, 0.56], shim_macro: [-0.45, 0.18, 0.45], crown_macro: [1.62, 0.18, 1.45] };
export const PREVIEW = [40, 160, 260, 350, 450, 530, 580, 630, 730, 840, 930, 1006, 1060, 1110, 1166, 1220, 1290, 1380];
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), t = FOCUS[S.id] || CAMS[S.id].l1 || CAMS[S.id].l0;
  return { focus: Math.hypot(...C.pos.map((v, i) => v - t[i])), cinf: FOCUS[S.id] ? 12 : /hook|silence|outro/.test(S.id) ? 0 : 5 };
};

// ---------- world: sandstone temple garden ----------
let statue = null, crown = null, shim = null;
export function buildScene({ THREE, scene, toon, add, box, P, customWorld }) {
  const root = customWorld || scene;
  const painted = (base, dark, lines, rx, ry) => {
    if (typeof document === 'undefined' || !P || !P.tex) return toon({ color: base });
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 500; i++) { g.globalAlpha = 0.12 + r() * 0.2; g.fillStyle = r() < 0.6 ? dark : '#ffffff'; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 5, 0, 7); g.fill(); }
    g.globalAlpha = 0.55; g.strokeStyle = dark; g.lineWidth = 4;
    if (lines === 'tiles') for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); for (let x = (y / 128) % 2 ? 0 : 64; x < 512; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 128); g.stroke(); } }
    if (lines === 'veins') for (let i = 0; i < 7; i++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += r() * 90 - 30; y += r() * 90 - 40; g.lineTo(x, y); } g.stroke(); }
    if (lines === 'grain') for (let y = 20; y < 512; y += 48) { g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + 24, 340, y - 24, 512, y); g.stroke(); }
    return toon({ map: P.tex(c, rx, ry) });
  };
  const paving = painted('#d9b98a', '#8a6a48', 'tiles', 9, 9), marble = painted('#dcd9cf', '#8d8a86', 'veins', 1, 1);
  const stone = painted('#b9a68c', '#6e5c48', 'tiles', 2, 1), wood = painted('#c98a45', '#5a3418', 'grain', 1, 1);
  const plaster = toon({ color: '#eadcc0' }), tile = toon({ color: '#b9583a' }), leaf = toon({ color: '#3f6e46' }), hill = toon({ color: '#7fa45c' });
  const gold = toon({ color: '#f4c542' }), red = toon({ color: '#b3242f' }), teal = toon({ color: '#2d7a7c' }), dark = toon({ color: '#5b4636' });
  const put = (geo, mat, x, y, z, parent = root) => add(geo, mat, x, y, z, parent);
  const cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  const ball = (r) => new THREE.SphereGeometry(r, 16, 12);

  put(box(40, 0.2, 40), paving, 0, -0.1, 0);
  put(box(22, 2.6, 0.5), plaster, 0, 1.3, -7);
  put(box(22.4, 0.3, 0.8), tile, 0, 2.75, -7);
  for (let x = -9; x <= 9; x += 3) { put(box(1.2, 1.5, 0.1), dark, x, 0.75, -6.72); put(cyl(0.6, 0.6, 0.1), dark, x, 1.5, -6.72).rotation.x = Math.PI / 2; }
  for (const x of [-7.5, -4.6, 4.6, 7.5]) { put(cyl(0.14, 0.2, 0.9, 8), wood, x, 0.45, -5.4); put(new THREE.ConeGeometry(0.7, 3.8, 10), leaf, x, 2.7, -5.4); }
  for (const [x, r] of [[-18, 8], [2, 11], [20, 7]]) put(ball(r), hill, x, -3.5, -30);
  for (const [x, z, m] of [[-6.2, -1.5, red], [6.2, -1.0, teal]]) {
    put(box(1.8, 0.8, 1.0), wood, x, 0.4, z);
    for (const dx of [-0.85, 0.85]) put(cyl(0.05, 0.05, 2.0, 8), wood, x + dx, 1.0, z);
    for (let i = 0; i < 6; i++) put(box(0.34, 0.12, 1.3), i % 2 ? plaster : m, x - 0.85 + i * 0.34, 2.05, z);
    for (let i = 0; i < 4; i++) put(ball(0.14), gold, x - 0.55 + i * 0.36, 0.93, z + 0.2);
  }
  // rope barrier (matches COLLIDERS)
  for (const [x, z] of [[-1.0, 2.3], [0.85, 2.3], [2.7, 2.3], [2.7, 0.35], [2.7, -1.6]]) { put(cyl(0.05, 0.07, 0.8, 10), gold, x, 0.4, z); put(ball(0.08), gold, x, 0.84, z); }
  put(box(3.7, 0.07, 0.07), red, 0.85, 0.68, 2.3); put(box(0.07, 0.07, 3.9), red, 2.7, 0.68, 0.35);

  // rotting shim UNDER the front-left edge of the stone base; stone sill carries the back
  shim = put(box(0.34, 0.16, 0.36), wood, -0.45, 0.08, 0.4);
  for (const [dx, dy, w, h] of [[-0.1, 0.02, 0.07, 0.04], [0.08, -0.03, 0.1, 0.03], [0.02, 0.04, 0.02, 0.07]]) put(box(w, h, 0.01), dark, dx, dy, 0.182, shim);
  put(box(1.3, 0.16, 0.3), stone, 0, 0.08, -0.32);

  // statue group pivots on the right bottom edge of its base
  statue = new THREE.Group(); statue.position.set(0.7, 0.16, 0); root.add(statue);
  const s = (geo, x, y, z, mat = marble) => put(geo, mat, x - 0.7, y, z, statue);
  s(box(1.4, 0.34, 1.0), 0, 0.17, 0, stone); s(box(1.15, 0.14, 0.82), 0, 0.41, 0, stone);
  s(cyl(0.3, 0.52, 1.35, 18), 0, 1.15, 0);
  for (let i = 0; i < 9; i++) { const a = -1.4 + i * 0.35; s(cyl(0.035, 0.075, 1.2, 8), Math.sin(a) * 0.4, 1.08, Math.cos(a) * 0.4); }
  s(cyl(0.38, 0.3, 0.55, 16), 0, 2.08, 0); s(ball(0.2), -0.34, 2.28, 0); s(ball(0.2), 0.34, 2.28, 0);
  s(cyl(0.11, 0.12, 0.2, 10), 0, 2.44, 0); s(ball(0.27), 0, 2.72, 0);
  s(new THREE.ConeGeometry(0.17, 0.34, 10), 0, 2.45, 0.2).rotation.x = Math.PI;
  for (const x of [-0.09, 0.09]) s(ball(0.04), x, 2.77, 0.25, stone);
  s(cyl(0.045, 0.06, 0.16, 8), 0, 2.7, 0.29);
  s(cyl(0.09, 0.11, 0.75, 10), -0.55, 2.55, 0).rotation.z = 0.55; s(ball(0.11), -0.76, 2.9, 0); s(cyl(0.07, 0.07, 0.55, 10), -0.76, 3.0, 0, gold);
  s(cyl(0.09, 0.1, 0.75, 10), 0.48, 1.95, 0.08).rotation.z = 0.2; s(ball(0.11), 0.56, 1.55, 0.1);
  s(box(0.14, 1.0, 0.08), 0.02, 1.85, 0.34).rotation.z = 0.6;

  crown = new THREE.Group(); root.add(crown);
  put(new THREE.TorusGeometry(0.23, 0.045, 10, 24), gold, 0, 0, 0, crown).rotation.x = Math.PI / 2;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; put(new THREE.ConeGeometry(0.055, 0.17, 8), gold, Math.cos(a) * 0.23, 0.11, Math.sin(a) * 0.23, crown); put(ball(0.03), i % 2 ? red : teal, Math.cos(a) * 0.275, 0, Math.sin(a) * 0.275, crown); }
}

const leanAt = (f) => 0.2 * SL.smooth(SL.ramp(f, 1004, 1075)) + 0.02 * Math.sin(SL.ramp(f, 1075, 1100) * 9) * (1 - SL.ramp(f, 1075, 1100)) + 0.07 * SL.smooth(SL.ramp(f, 1338, 1356));
export const worldAt = (f) => ({ scene: 'custom', groundY: 0, colliders: COLLIDERS, props: [], lean: leanAt(f), crownT: SL.ramp(f, 1100, 1165) });
export function updateScene(f, W) {
  if (statue) statue.rotation.z = -(W.lean || 0);
  if (shim) shim.position.x = -0.45 - 0.22 * SL.smooth(SL.ramp(f, 1008, 1030));
  if (!crown) return;
  // head position follows the leaning statue, then the crown falls to the merchant's sandals
  const a = -leanAt(Math.min(f, 1100)), dx = -0.7, dy = 2.96;
  const head = [0.7 + dx * Math.cos(a) - dy * Math.sin(a), 0.16 + dx * Math.sin(a) + dy * Math.cos(a), 0];
  const t = W.crownT || 0, slide = SL.ramp(f, 1080, 1100) * 0.14;
  if (t <= 0) { crown.position.set(head[0] + slide, head[1], 0.03); crown.rotation.set(0, 0, a - slide * 2); return; }
  const bounce = f > 1165 ? Math.abs(Math.sin((f - 1165) * 0.35)) * 0.14 * Math.max(0, 1 - (f - 1165) / 22) : 0;
  crown.position.set(SL.lerp(head[0] + 0.14, 1.6, t), SL.lerp(head[1], 0.06, t * t) + bounce, SL.lerp(0.03, 1.5, t));
  crown.rotation.set((1 - t) * t * 6, t * 3, (1 - t) * a);
}

export const actorsAt = (f, T) => {
  const S = shotAt(f), tint = S.light === 'golden' ? '#ffe6cc' : '#ffffff', out = [];
  if (S.id === 'shim_macro' || S.id === 'tap_macro') return out;
  const bk = (seed) => SL.blink(f, seed);
  const shocked = f >= 1040;

  // merchant: points at statue, laughs on the boast, recoils at the lean
  let m = { seed: 2, expr: 'smirk', blink: bk(2), look: -0.6 };
  if (S.id === 'hero_low') m = { ...m, L: 'point' };
  if (S.id === 'boast') m = { ...m, expr: f % 16 < 8 ? 'laugh' : 'grin', blink: 0, L: f < 355 ? 'point' : 'thumb' };
  if (S.id === 'clang') m = { ...m, expr: f < 630 ? 'shock' : 'grin', L: f >= 637 ? 'point' : 'hang' };
  if (S.id === 'silence') m = { ...m, expr: 'nervous' };
  if (shocked) m = { ...m, expr: 'shock', blink: 0, L: f < 1173 ? 'up' : 'cheek' };
  const recoil = SL.walk(f, 1040, 1070, [1.55, 1.25], [1.95, 1.15]);
  out.push(SL.actor(T, 'merchant', m, recoil.x, recoil.z, { tint, y: recoil.bob, roll: recoil.roll, subject: S.id === 'crown_macro' }));

  // sculptor: walks in through the rope gap, winds up, crouches, points, shoves
  if (S.a >= 402 && S.id !== 'crown_macro') {
    let o = { seed: 1, expr: 'stern', blink: bk(1), look: 0.6, propL: 'chisel', propR: 'mallet' };
    let pos = { x: -1.3, z: 0.95, bob: 0.008 * Math.sin(f * 0.12), roll: 0 };
    if (S.id === 'step_up') pos = SL.walk(f, 404, 492, [-2.3, 3.7], [-1.3, 0.95]);
    if (S.id === 'windup') o = { ...o, expr: 'squint', R: f > 535 ? 'lift' : 'reach' };
    if (S.id === 'clang') o = { ...o, expr: 'neutral' };
    if (S.id === 'crouch') {
      const d = SL.smooth(SL.ramp(f, 670, 700));
      pos = { x: -1.3, z: 0.95, bob: -0.42 * d, roll: -0.12 * d };
      o = { seed: 1, expr: 'lookDown', blink: bk(1), look: 0.8, R: f > 715 ? 'point' : 'hang' };
    }
    if (S.id === 'silence') o = { seed: 1, expr: 'neutral', blink: bk(1), look: 0.4, R: 'hip' };
    if (S.id === 'shove' || S.id === 'lean_low') {
      const push = SL.smooth(SL.ramp(f, 990, 1004)) - 0.6 * SL.ramp(f, 1016, 1040);
      pos = { x: -1.55 + 0.4 * push, z: 0.35, bob: 0, roll: -0.16 * push };
      o = { seed: 1, expr: f < 1016 ? 'strain' : 'smirk', blink: 0, look: 0.9, R: f >= 988 ? 'reach' : 'hang' };
    }
    if (S.id === 'crown_fall' || S.id === 'outro') { o = { seed: 1, expr: 'smirk', blink: bk(1), look: 0.6, R: f > 1340 ? 'thumb' : 'hip' }; pos = { x: -1.6, z: 1.0, bob: 0.008 * Math.sin(f * 0.12), roll: 0 }; }
    out.push(SL.actor(T, 'sculptor', o, pos.x, pos.z, { tint, y: pos.bob, roll: pos.roll }));
  }

  // crowd outside the rope
  if (/hook_wide|crowd_rope|silence|outro/.test(S.id)) {
    const look = [['apprentice', 3, -1.15, 3.35], ['villagerA', 4, -0.1, 3.05], ['villagerB', 5, 0.95, 3.45], ['scholar', 6, 1.95, 3.1]];
    look.forEach(([who, seed, x, z], i) => {
      const gasp = shocked;
      const o = { seed, expr: gasp ? 'shock' : S.id === 'silence' ? (i % 2 ? 'nervous' : 'neutral') : (i % 2 ? 'smile' : 'neutral'), blink: gasp ? 0 : bk(seed), look: (i < 2 ? 0.5 : -0.5) };
      if (S.id === 'crowd_rope' && i === 1) o.R = 'point';
      if (who === 'villagerB') o.propL = 'basket';
      const p = S.id === 'crowd_rope' ? SL.walk(f, 206 + i * 8, 265 + i * 8, [x - 1.3, z + 0.35], [x, z]) : { x, z, bob: 0.012 * Math.abs(Math.sin((f + seed * 9) * 0.07)), roll: 0 };
      out.push(SL.actor(T, who, o, p.x, p.z, { tint, y: p.bob, roll: p.roll }));
    });
  }
  return out;
};

// ---------- 2D effects, locked to kicks ----------
const at = (key, draw, p, s, extra) => SL.fx(key, draw, [p[0], p[1] - 1.07 * s, p[2]], s, extra);
export const fxAt = (f, T) => {
  const out = [], S = shotAt(f);
  const burst = (f0, len, name, p, s) => { if (f >= f0 && f < f0 + len) { const t = SL.q((f - f0) / len, 2); out.push(at(name + t, (pen) => T[name] && T[name](pen, t), p, s)); } };
  // drifting leaves and motes
  const macro = !!FOCUS[S.id];
  for (let i = 0; i < 6; i++) {
    const k = (f * 0.004 + i / 6) % 1, col = S.light === 'golden' ? '#ffd27a' : i % 2 ? '#8fbf5a' : '#fff0b0';
    out.push(at('mote' + col, (pen) => T.fxMote && T.fxMote(pen, col), [-3.4 + k * 6.8, 3.4 - k * 2.4 + 0.2 * Math.sin(f * 0.05 + i), -1.4 + (i % 3) * 0.5], macro ? 0.05 : 0.11, { roll: f * 0.04 + i }));
  }
  burst(580, 14, 'fxImpact', [-0.72, 0.5, 0.62], 0.32);
  burst(607, 24, 'fxImpact', [-0.72, 0.55, 0.7], 0.6);
  burst(610, 34, 'fxDust', [-0.75, 0.3, 0.75], 0.7);
  burst(1004, 30, 'fxDust', [-0.75, 0.5, 0.75], 0.55);
  burst(1016, 34, 'fxDust', [-0.5, 0.2, 0.8], 0.8);
  for (const f0 of [1036, 1056, 1340]) burst(f0, 20, 'fxCreak', [-0.5, 0.6, 0.85], 0.7);
  burst(1042, 34, 'fxShockMarks', [1.9, 2.1, 1.3], 0.8);
  burst(1165, 18, 'fxImpact', [1.6, 0.15, 1.55], 0.4);
  burst(1165, 40, 'fxCrack', [1.6, 0.06, 1.75], 0.45);
  burst(1167, 34, 'fxDust', [1.6, 0.15, 1.6], 0.5);
  burst(1346, 40, 'fxDust', [0.7, 0.3, 0.8], 1.4);
  // tap insert: the hand, chisel and mallet swing into the corner (windup, contact f580, recoil)
  if (S.id === 'tap_macro') {
    const swing = SL.q(f < 580 ? -0.9 * SL.smooth(SL.ramp(f, 558, 579)) : -0.9 * SL.smooth(SL.ramp(f, 584, 600)), 2);
    out.push(at('hands' + swing, (pen) => {
      pen.stroke([[20, 330], [190, 440]], 46, '#f5c9a0'); pen.poly([[170, 420], [200, 400], [330, 505], [305, 530]], '#8f96a0', 10); pen.ell(190, 440, 40, 40, '#f5c9a0', 10);
      const a = -0.35 + swing, hx = 110 + Math.sin(a) * 40, hy = 250, ex = hx + Math.cos(a) * 110, ey = hy + Math.sin(a) * 150 + 60;
      pen.stroke([[hx, hy], [ex, ey]], 30, '#8b5a2b'); pen.poly([[ex - 55, ey - 30], [ex + 55, ey - 45], [ex + 60, ey + 40], [ex - 50, ey + 55]], '#a36c39', 10); pen.ell(hx, hy, 40, 40, '#f5c9a0', 10);
    }, [-0.72, 0.5, 0.66], 0.34));
  }
  // pointing finger entering the shim insert
  if (S.id === 'shim_macro' && f > 790) {
    const k = SL.q(SL.smooth(SL.ramp(f, 790, 815)), 2);
    out.push(at('finger', (pen) => { pen.stroke([[60, 260], [260, 450]], 56, '#f5c9a0'); pen.ell(270, 460, 46, 46, '#f5c9a0', 10); pen.stroke([[275, 465], [380, 540]], 34, '#f5c9a0'); }, [-0.95 + 0.25 * k, 0.4 - 0.1 * k, 0.68], 0.32));
  }
  // nervous sweat on the merchant
  if ((S.id === 'silence' || S.id === 'shove') && f % 30 < 22) out.push(at('sweat', (pen) => T.fxDrip && T.fxDrip(pen), [1.92, 1.9 - (f % 30) * 0.012, 1.32], 0.16));
  return out;
};
