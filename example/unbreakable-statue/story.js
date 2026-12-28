// "The Unbreakable Statue" v5: VO-locked to voice.mp3, sculta .glb set. Uses SL (engine/storylib.js).
export const FPS = 30;
export const TOTAL = 1402;
export const ASSETS = [
  'statue', 'crown', 'shim', 'sill',
  ...[-9, -6, -3, 0, 3, 6, 9].map((x) => ({ name: 'arch', at: [x, 0, -7] })),
  ...[-7.5, -4.6, 4.6, 7.5].map((x, i) => ({ name: 'tree', at: [x, 0, -5.4], rotY: i, scale: i % 2 ? 0.9 : 1.05 })),
  { name: 'stall', at: [-6.2, 0, -1.5], rotY: 0.5 }, { name: 'stall', at: [6.2, 0, -1], rotY: -0.5 },
];
export const COLLIDERS = [
  { id: 'statue_base', type: 'box', minX: -0.75, maxX: 0.75, minZ: -0.55, maxZ: 0.55 },
  { id: 'rope_front', type: 'segment', ax: -1.0, az: 2.3, bx: 2.7, bz: 2.3, halfWidth: 0.08 },
  { id: 'rope_right', type: 'segment', ax: 2.7, az: -1.6, bx: 2.7, bz: 2.3, halfWidth: 0.08 },
];

// [id, first, last, light, camera]
const L = [
  ['hook_wide', 0, 'day', { p0: [5.6, 1.4, 9.6], p1: [3.6, 2.2, 8.4], l0: [0, 1.9, 0.6], fov: [46, 41], roll: [-3, -1] }],
  ['hook_push', 63, 'day', { p0: [-1.8, 1.2, 6.2], p1: [-0.9, 1.9, 4.6], l0: [-0.1, 2.3, 0], fov: [40, 33], roll: [2, 4] }],
  ['hero_low', 116, 'day', { p0: [-2.9, 0.4, 4.8], p1: [-1.2, 0.5, 4.4], l0: [0.3, 2.0, 0], fov: [44, 37], roll: [-3, -5] }],
  ['crowd_rope', 206, 'day', { p0: [-6.2, 2.3, 7.0], p1: [-4.6, 2.0, 7.6], l0: [0, 1.1, 2.9], fov: [46, 42] }],
  ['crowd_face', 260, 'day', { p0: [1.9, 1.5, 7.2], p1: [0.9, 1.5, 5.6], l0: [0.4, 1.3, 3.1], fov: [40, 34], roll: [3, 0] }],
  ['boast', 308, 'day', { p0: [-0.8, 1.9, 5.8], p1: [0.2, 1.7, 5.2], l0: [1.4, 1.45, 1.2], fov: [34, 30] }],
  ['boast_close', 355, 'day', { p0: [0.9, 1.2, 4.2], p1: [1.15, 1.3, 3.7], l0: [1.55, 1.55, 1.25], fov: [32, 27], roll: [-4, -5] }],
  ['step_up', 402, 'day', { p0: [-5.2, 2.0, 6.2], p1: [-4.2, 1.6, 5.0], l0: [-1.9, 1.1, 2.4], l1: [-1.4, 1.1, 1.2], fov: [36, 32] }],
  ['sculptor_close', 463, 'day', { p0: [-2.6, 0.9, 3.8], p1: [-2.2, 1.1, 3.2], l0: [-1.3, 1.35, 0.95], fov: [34, 28], roll: [3, 4] }],
  ['windup', 500, 'day', { p0: [-3.6, 1.6, 4.2], p1: [-2.9, 1.3, 3.4], l0: [-0.95, 1.0, 0.75], fov: [36, 29] }],
  ['tap_macro', 554, 'day', { p0: [-1.9, 0.95, 2.5], p1: [-1.45, 0.75, 1.9], l0: [-0.75, 0.48, 0.56], fov: [30, 23], roll: [-3, -5] }],
  ['clang', 607, 'day', { p0: [1.0, 1.2, 5.6], p1: [0.5, 1.6, 4.6], l0: [-0.1, 1.7, 0.3], fov: [42, 33], roll: [4, 2] }],
  ['smug', 637, 'day', { p0: [0.6, 1.7, 4.8], p1: [1.0, 1.5, 4.1], l0: [1.5, 1.45, 1.25], fov: [33, 28] }],
  ['crouch', 666, 'golden', { p0: [-3.9, 0.7, 4.8], p1: [-3.0, 0.75, 3.7], l0: [-1.1, 0.75, 0.8], fov: [36, 31], roll: [0, -3] }],
  ['point', 731, 'golden', { p0: [-2.9, 0.4, 2.9], p1: [-2.5, 0.35, 2.5], l0: [-0.85, 0.5, 0.65], fov: [38, 32], roll: [-4, -6] }],
  ['shim_macro', 768, 'golden', { p0: [-1.6, 0.9, 3.2], p1: [-1.2, 0.55, 2.4], l0: [-0.55, 0.28, 0.45], fov: [30, 24], roll: [1, 3] }],
  ['shim_insert', 836, 'golden', { p0: [-0.75, 0.3, 1.7], p1: [-0.55, 0.24, 1.35], l0: [-0.45, 0.13, 0.48], fov: [32, 25], roll: [4, 6] }],
  ['silence', 885, 'golden', { p0: [-3.6, 2.4, 8.4], p1: [-1.6, 2.3, 8.2], l0: [0, 1.2, 2.4], fov: [42, 38] }],
  ['silence_face', 931, 'golden', { p0: [2.6, 1.5, 3.9], p1: [2.35, 1.55, 3.3], l0: [1.6, 1.5, 1.25], fov: [34, 27], roll: [-2, -4] }],
  ['shove', 968, 'golden', { p0: [-4.4, 2.2, 5.0], p1: [-3.6, 1.9, 4.2], l0: [-0.5, 1.3, 0.3], fov: [40, 34], roll: [0, -3] }],
  ['lean_low', 1033, 'golden', { p0: [3.6, 0.35, 4.8], p1: [2.8, 0.3, 3.9], l0: [0.7, 2.1, 0.2], fov: [46, 40], roll: [4, 8] }],
  ['crown_fall', 1082, 'golden', { p0: [0.2, 2.2, 7.6], p1: [1.6, 1.0, 5.2], l0: [0.8, 2.6, 0.2], l1: [1.65, 0.6, 1.3], fov: [42, 36], roll: [2, -2] }],
  ['crown_macro', 1173, 'day', { p0: [0.35, 0.95, 2.22], p1: [0.7, 0.68, 2.1], l0: [1.72, 0.32, 1.35], fov: [42, 34], roll: [-1.5, -4] }],
  ['outro_face', 1256, 'day', { p0: [-1.2, 1.5, 7.4], p1: [0.2, 1.5, 6.6], l0: [0.4, 1.35, 3.1], fov: [40, 36] }],
  ['outro', 1311, 'day', { p0: [3.8, 3.4, 10.0], p1: [-3.6, 4.6, 12.0], l0: [0.4, 1.4, 1.0], l1: [0.2, 1.6, 1.0], fov: [42, 46], roll: [-2, 0] }],
];
export const SHOTS = L.map(([id, a, light], i) => ({ id, a, b: i + 1 < L.length ? L[i + 1][1] - 1 : TOTAL - 1, light }));
const CAMS = Object.fromEntries(L.map(([id, , , c]) => [id, c]));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  day: { az: 122, el: 46, sky: '#c4d6f2', ground: '#9a8a62', hemi: 1.15, sun: '#fff1dc', sunI: 2.4, fog: '#cfe2f2', fogNear: 40, fogFar: 400, skyTop: '#2f86c8', skyHor: '#cfe8f4', sat: 1.12, vig: 0.2, shadowExt: 14 },
  golden: { az: 30, el: 24, sky: '#a89cd0', ground: '#7a5440', hemi: 1.05, sun: '#ffbe78', sunI: 2.6, fog: '#f0c098', fogNear: 40, fogFar: 400, skyTop: '#6a70b4', skyHor: '#ffc886', sat: 1.12, vig: 0.28, shadowExt: 12 },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

const KICKS = [{ f: 116, a: 0.025 }, { f: 355, a: 0.03 }, { f: 580, a: 0.05 }, { f: 610, a: 0.09 }, { f: 768, a: 0.03 }, { f: 836, a: 0.04 }, { f: 1004, a: 0.06 }, { f: 1016, a: 0.05 }, { f: 1040, a: 0.07 }, { f: 1165, a: 0.09 }, { f: 1180, a: 0.03 }, { f: 1340, a: 0.07 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = SL.kicks(SL.cam(CAMS[S.id], f, S.a, S.b), f, KICKS);
  const flashAt = [610, 666].find((x) => f >= x && f < x + 5);
  c.flash = flashAt === undefined ? 0 : 0.35 * (1 - (f - flashAt) / 5);
  return c;
};
export const FOCUS = { tap_macro: [-0.75, 0.48, 0.56], shim_macro: [-0.45, 0.18, 0.45], shim_insert: [-0.45, 0.13, 0.55], crown_macro: [1.62, 0.18, 1.45] };
export const PREVIEW = [30, 90, 160, 235, 290, 330, 380, 440, 485, 535, 580, 615, 650, 715, 750, 800, 860, 910, 950, 1006, 1050, 1150, 1210, 1285, 1380];
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), t = FOCUS[S.id] || CAMS[S.id].l1 || CAMS[S.id].l0;
  return { focus: Math.hypot(...C.pos.map((v, i) => v - t[i])), cinf: FOCUS[S.id] ? 10 : /hook_wide|silence$|outro/.test(S.id) ? 0 : 5 };
};

// ---------- world ----------
let statue = null, crown = null, shim = null;
export function buildScene({ THREE, scene, toon, add, box, P, customWorld, models }) {
  const root = customWorld || scene;
  const model = (n) => (models && models[n] ? models[n].clone() : new THREE.Group());
  let paving = toon({ color: '#d9b98a' });
  if (typeof document !== 'undefined' && P && P.tex) {
    const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
    g.fillStyle = '#d9b98a'; g.fillRect(0, 0, 512, 512);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 500; i++) { g.globalAlpha = 0.12 + r() * 0.2; g.fillStyle = r() < 0.6 ? '#8a6a48' : '#ffffff'; g.beginPath(); g.arc(r() * 512, r() * 512, 1 + r() * 5, 0, 7); g.fill(); }
    g.globalAlpha = 0.55; g.strokeStyle = '#8a6a48'; g.lineWidth = 4;
    for (let y = 0; y <= 512; y += 128) { g.beginPath(); g.moveTo(0, y); g.lineTo(512, y); g.stroke(); for (let x = (y / 128) % 2 ? 0 : 64; x < 512; x += 128) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 128); g.stroke(); } }
    paving = toon({ map: P.tex(c, 9, 9) });
  }
  const gold = toon({ color: '#f4c542' }), red = toon({ color: '#b3242f' }), hill = toon({ color: '#7fa45c' });
  const put = (geo, mat, x, y, z) => add(geo, mat, x, y, z, root);
  put(box(40, 0.2, 40), paving, 0, -0.1, 0);
  for (const [x, r] of [[-18, 8], [2, 11], [20, 7]]) put(new THREE.SphereGeometry(r, 20, 14), hill, x, -3.5, -30);
  for (const [x, z] of [[-1.0, 2.3], [0.85, 2.3], [2.7, 2.3], [2.7, 0.35], [2.7, -1.6]]) { put(new THREE.CylinderGeometry(0.05, 0.07, 0.8, 10), gold, x, 0.4, z); put(new THREE.SphereGeometry(0.08, 12, 10), gold, x, 0.84, z); }
  put(box(3.7, 0.07, 0.07), red, 0.85, 0.68, 2.3); put(box(0.07, 0.07, 3.9), red, 2.7, 0.68, 0.35);

  // shim UNDER the front-left edge of the base, sill carries the back
  shim = model('shim'); shim.position.set(-0.45, 0.08, 0.4); root.add(shim);
  const sill = model('sill'); sill.position.set(0, 0.08, -0.32); root.add(sill);
  statue = new THREE.Group(); statue.position.set(0.7, 0.16, 0); statue.add(model('statue')); root.add(statue);
  crown = model('crown'); root.add(crown);
}

const leanAt = (f) => 0.02 * Math.sin((f - 610) * 1.6) * (f >= 610 && f < 634 ? 1 - (f - 610) / 24 : 0)
  + 0.2 * SL.smooth(SL.ramp(f, 1004, 1075)) + 0.02 * Math.sin(SL.ramp(f, 1075, 1100) * 9) * (1 - SL.ramp(f, 1075, 1100)) + 0.07 * SL.smooth(SL.ramp(f, 1338, 1350));
export const worldAt = (f) => ({ scene: 'custom', groundY: 0, colliders: COLLIDERS, props: [], lean: leanAt(f), crownT: SL.ramp(f, 1100, 1165) });
export function updateScene(f, W) {
  if (statue) statue.rotation.z = -(W.lean || 0);
  if (shim) shim.position.x = -0.45 - 0.24 * SL.smooth(SL.ramp(f, 1008, 1022));
  if (!crown) return;
  const a = -leanAt(Math.min(f, 1100)), dx = -0.7, dy = 2.97;
  const head = [0.7 + dx * Math.cos(a) - dy * Math.sin(a), 0.16 + dx * Math.sin(a) + dy * Math.cos(a), 0];
  const t = W.crownT || 0, slide = SL.ramp(f, 1080, 1100) * 0.14;
  if (t <= 0) { crown.position.set(head[0] + slide, head[1], 0.02); crown.rotation.set(0, 0, a - slide * 2); return; }
  const bounce = f > 1165 ? Math.abs(Math.sin((f - 1165) * 0.35)) * 0.16 * Math.max(0, 1 - (f - 1165) / 24) : 0;
  crown.position.set(SL.lerp(head[0] + 0.14, 1.6, t), SL.lerp(head[1], 0.07, t * t) + bounce, SL.lerp(0.02, 1.5, t));
  crown.rotation.set((1 - t) * t * 6, t * 3, (1 - t) * a);
}

export const actorsAt = (f, T) => {
  const S = shotAt(f), tint = S.light === 'golden' ? '#ffe6cc' : '#ffffff', out = [];
  if (/shim_|tap_macro/.test(S.id)) return out;
  const bk = (seed) => SL.blink(f, seed);
  const hop = (f0, h = 0.14) => (f >= f0 && f < f0 + 12 ? Math.sin((f - f0) / 12 * Math.PI) * h : 0);
  const shocked = f >= 1040;

  let m = { seed: 2, expr: 'smirk', blink: bk(2), look: -0.6 };
  if (S.id === 'hero_low' && f >= 140) m = { ...m, L: 'point' };
  if (/boast/.test(S.id)) m = { ...m, expr: f % 14 < 7 ? 'laugh' : 'grin', blink: 0, L: f < 355 ? 'point' : 'thumb' };
  if (S.id === 'clang') m = { ...m, expr: 'shock', blink: 0 };
  if (S.id === 'smug') m = { ...m, expr: 'grin', L: f >= 645 ? 'point' : 'hip' };
  if (/silence/.test(S.id)) m = { ...m, expr: f < 950 ? 'neutral' : 'nervous' };
  if (shocked) m = { ...m, expr: f < 1256 ? 'shock' : 'nervous', blink: f < 1256 ? 0 : bk(2), L: f < 1173 ? 'up' : 'cheek' };
  const recoil = SL.walk(f, 1040, 1064, [1.55, 1.25], [1.95, 1.15]);
  const bounceM = /boast/.test(S.id) ? Math.abs(Math.sin(f * 0.45)) * 0.05 : hop(1040, 0.22);
  out.push(SL.actor(T, 'merchant', m, recoil.x, recoil.z, { tint, y: recoil.bob + bounceM, roll: recoil.roll, subject: S.id === 'crown_macro' }));

  if (S.a >= 402 && S.id !== 'crown_macro') {
    let o = { seed: 1, expr: 'stern', blink: bk(1), look: 0.6, propL: 'chisel', propR: 'mallet' };
    let pos = { x: -1.3, z: 0.95, bob: 0.008 * Math.sin(f * 0.12), roll: 0 };
    if (S.id === 'step_up') pos = SL.walk(f, 404, 462, [-2.3, 3.7], [-1.3, 0.95]);
    if (S.id === 'sculptor_close') o = { ...o, expr: f < 485 ? 'squint' : 'stern', R: 'lift' };
    if (S.id === 'windup') o = { ...o, expr: 'squint', R: f > 535 ? 'lift' : 'reach' };
    if (S.id === 'clang' || S.id === 'smug') o = { ...o, expr: 'neutral' };
    if (S.id === 'crouch' || S.id === 'point') {
      o = { seed: 1, expr: 'lookDown', blink: bk(1), look: 0.8, crouch: SL.q(SL.smooth(SL.ramp(f, 672, 696)), 2), R: f > 712 ? 'point' : 'hang' };
      pos = { x: -1.3, z: 0.95, bob: 0, roll: 0 };
    }
    if (/silence/.test(S.id)) o = { seed: 1, expr: 'neutral', blink: bk(1), look: 0.4, R: 'hip' };
    if (S.id === 'shove' || S.id === 'lean_low') {
      const push = SL.smooth(SL.ramp(f, 990, 1004)) - 0.6 * SL.ramp(f, 1016, 1040);
      pos = { x: -1.55 + 0.4 * push, z: 0.35, bob: 0, roll: -0.18 * push };
      o = { seed: 1, expr: f < 1016 ? 'strain' : 'smirk', blink: 0, look: 0.9, R: f >= 986 ? 'reach' : 'hang' };
    }
    if (S.a >= 1082) { o = { seed: 1, expr: 'smirk', blink: bk(1), look: 0.6, R: f > 1340 ? 'thumb' : 'hip' }; pos = { x: -1.6, z: 1.0, bob: 0.01 * Math.sin(f * 0.14), roll: 0 }; }
    out.push(SL.actor(T, 'sculptor', o, pos.x, pos.z, { tint, y: pos.bob, roll: pos.roll }));
  }

  if (/hook_wide|crowd_|silence$|outro/.test(S.id)) {
    // [outfit, seed, x, z, calm face, later reaction, reaction delay]
    const crowd = [['apprentice', 3, -1.15, 3.35, 'neutral', 'laugh', 0], ['villagerA', 4, -0.1, 3.05, 'smile', 'nervous', 14], ['villagerB', 5, 0.95, 3.45, 'neutral', 'smile', 27], ['scholar', 6, 1.95, 3.1, 'smirk', 'smirk', 40]];
    crowd.forEach(([who, seed, x, z, calm, later, delay], i) => {
      let expr = calm, extraY = 0;
      const o = { seed, look: i < 2 ? 0.5 : -0.5 };
      if (S.id === 'crowd_rope' && i === 1) o.R = 'point';
      if (S.id === 'crowd_face') { expr = f >= 270 + i * 8 ? (i % 2 ? 'grin' : 'smile') : calm; extraY = hop(270 + i * 8); }
      if (S.id === 'silence') expr = i % 2 ? 'nervous' : 'neutral';
      if (shocked) {
        const t0 = 1256 + delay;
        expr = f < t0 ? (i % 2 ? 'nervous' : 'shock') : later;
        extraY = hop(t0) + hop(1342 + i * 4, 0.18);
        if (f >= t0 && i === 0) o.R = 'point';
        if (f >= t0 && i === 2) o.L = 'cheek';
        if (f >= 1350 && i === 1) o.R = 'up';
      }
      o.expr = expr; o.blink = expr === 'shock' ? 0 : bk(seed);
      if (who === 'villagerB') o.propR = 'basket';
      const p = S.id === 'crowd_rope' ? SL.walk(f, 206 + i * 6, 244 + i * 6, [x - 1.3, z + 0.35], [x, z]) : { x, z, bob: 0.02 * Math.abs(Math.sin((f + seed * 9) * 0.09)), roll: 0.015 * Math.sin((f + seed * 20) * 0.05) };
      out.push(SL.actor(T, who, o, p.x, p.z, { tint, y: p.bob + extraY, roll: p.roll }));
    });
  }
  return out;
};

// ---------- 2D effects, locked to kicks ----------
export const fxAt = (f, T) => {
  const out = [], S = shotAt(f), macro = !!FOCUS[S.id];
  const burst = (f0, len, name, pt, s, arg) => { if (f >= f0 && f < f0 + len) { const t = SL.q((f - f0) / len, 2); out.push(SL.fx(name + t + (arg || ''), (pen) => T[name] && T[name](pen, t, arg), pt, s)); } };
  for (let i = 0; i < 8; i++) {
    const k = (f * 0.006 + i / 8) % 1, col = S.light === 'golden' ? '#ffd27a' : i % 2 ? '#8fbf5a' : '#fff0b0';
    out.push(SL.fx('mote' + col, (pen) => T.fxMote && T.fxMote(pen, col), [-3.6 + k * 7.2, 3.6 - k * 2.6 + 0.2 * Math.sin(f * 0.07 + i), -1.4 + (i % 3) * 0.5], macro ? 0.04 : 0.11, { roll: f * 0.06 + i }));
  }
  burst(580, 12, 'fxImpact', [-0.75, 0.48, 0.64], 0.3);
  burst(607, 22, 'fxImpact', [-0.7, 0.7, 0.75], 0.6);
  burst(610, 18, 'fxRing', [-0.6, 0.55, 0.8], 0.9);
  burst(612, 24, 'fxEmote', [1.55, 2.45, 1.3], 0.45, '!');
  burst(645, 20, 'fxEmote', [1.6, 2.45, 1.3], 0.4, '?');
  burst(1004, 20, 'fxImpact', [-0.95, 1.25, 0.45], 0.4);
  burst(1008, 30, 'fxDust', [-0.45, 0.14, 0.72], 0.5);
  burst(1016, 16, 'fxRing', [-0.3, 0.1, 0.7], 0.9);
  burst(1018, 34, 'fxDust', [0.5, 0.15, 0.75], 0.6);
  for (const f0 of [1034, 1054, 1340]) burst(f0, 20, 'fxCreak', [-0.5, 0.6, 0.85], 0.7);
  burst(1042, 30, 'fxShockMarks', [1.9, 2.15, 1.3], 0.8);
  burst(1046, 24, 'fxEmote', [1.95, 2.55, 1.3], 0.45, '!');
  burst(1165, 16, 'fxImpact', [1.6, 0.15, 1.55], 0.4);
  burst(1165, 18, 'fxRing', [1.6, 0.08, 1.6], 0.6);
  burst(1165, 40, 'fxCrack', [1.6, 0.06, 1.75], 0.45);
  burst(1167, 34, 'fxDust', [1.6, 0.15, 1.6], 0.45);
  burst(1346, 40, 'fxDust', [0.7, 0.3, 0.8], 1.4);
  if (S.id === 'tap_macro') {
    const s = 0.36, k = 0.00225 * s, pt = [-0.75, 0.48, 0.64];
    const swing = SL.q(f < 580 ? -0.8 * (f < 574 ? SL.smooth(SL.ramp(f, 556, 574)) : 1 - SL.ramp(f, 574, 580)) : -0.5 * SL.smooth(SL.ramp(f, 583, 598)), 2);
    out.push(SL.fx('chisel', (pen) => T.fxHandRig && T.fxHandRig(pen, 'chisel'), pt, s, { order: 6 }));
    out.push(SL.fx('mallet' + swing, (pen) => T.fxHandRig && T.fxHandRig(pen, 'mallet', swing), [pt[0] - 142 * k, pt[1] - 203 * k, pt[2] + 0.01], s, { order: 7 }));
  }
  if (/shim_/.test(S.id) && f > 784) {
    const k = SL.q(1 - SL.smooth(SL.ramp(f, 784, 802)), 2), tap = SL.q(f > 850 ? 0.012 * Math.max(0, Math.sin((f - 850) * 0.5)) : 0, 3);
    out.push(SL.fx('finger', (pen) => T.fxHandRig && T.fxHandRig(pen, 'point'), [-0.54 - 0.25 * k - tap, 0.16 + 0.15 * k + tap, 0.62], S.id === 'shim_insert' ? 0.24 : 0.32, { order: 6 }));
  }
  if ((/silence/.test(S.id) || S.id === 'shove') && f % 30 < 22) out.push(SL.fx('sweat', (pen) => T.fxDrip && T.fxDrip(pen), [1.92, 2.05 - (f % 30) * 0.012, 1.32], 0.16));
  return out;
};
