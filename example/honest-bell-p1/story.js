// "The Honest Bell", Part 1: "The One Lie". Every beat is timed from the measured voice (SL.start / SL.line); re-recording
// re-times the whole film. Uses SL (storylib + camrig + votalk + daycycle). Series cast (locked across parts and seasons):
// NARRATOR Kokoro am_fenrir, PIP (boy), GRANDMA (Nana Wren), MAYOR (Brindle).
export const FPS = 30;
export const TOTAL = SL.total || 2881;
export const LINES = SL.VO.lines;
export const SPEAKERS = { PIP: 'pip', GRANDMA: 'grandma', MAYOR: 'mayor' };
export const ASSETS = [
  'tower', 'bell', 'clapper', 'hall', 'wall_river', 'crack', 'kitchen', 'table', 'cake_plate', 'stove', 'cottage', 'cottage_far', 'stall', 'banner', 'tree', 'tree_far',
  { name: 'tower', at: [0, 0, -7] }, { name: 'hall', at: [9, 0, -12] }, { name: 'wall_river', at: [30, 0, -4] }, { name: 'crack', at: [31.5, 0, -3.22] },
  { name: 'kitchen', at: [-40, 0.02, 20] }, { name: 'table', at: [-40, 0.02, 19.6] }, { name: 'cake_plate', at: [-40, 0.82, 19.6] }, { name: 'stove', at: [-37.8, 0.02, 18.5] },
  { name: 'cottage', at: [-13, 0, 4] }, { name: 'cottage', at: [-18, 0, -3], rotY: 0.4 }, { name: 'cottage', at: [17, 0, 3], rotY: -0.3 },
  { name: 'cottage_far', at: [-24, 0, -14] }, { name: 'cottage_far', at: [-10, 0, -20] }, { name: 'cottage_far', at: [24, 0, -18] }, { name: 'cottage_far', at: [40, 0, 8] },
  { name: 'stall', at: [-8.5, 0, 0.5], rotY: 0.3 }, { name: 'stall', at: [-3.5, 0, -1.2] }, { name: 'stall', at: [-11.5, 0, -1.5], rotY: -0.3 },
  { name: 'banner', at: [5, 0, -3.2] }, { name: 'banner', at: [13.4, 0, -3.2] },
  ...[[-16, -8], [-6, -10], [14, -9], [20, -6], [-22, 6], [30, 6]].map(([x, z], i) => ({ name: 'tree', at: [x, 0, z], rotY: i, scale: 0.9 + 0.1 * (i % 3), lod: { name: 'tree_far', dist: 26 } })),
];
export const COLLIDERS = [];

const ln = SL.line, st = SL.start;
const RING1 = st(2, 268) + 5, RING2 = st(6);   // the bell rings once in line 2 ("takes your voice") and once in line 6

const C = SL;
const cams = {
  hook_crane: C.crane({ low: [-5, 1.8, 6], high: [-4, 9, 10], l0: [0, 6.5, -7], l1: [0, 10.8, -7], fov: [48, 40], swing: 1 }),
  market_glide: C.glide({ from: [-9, 1.4, 7], to: [-3.5, 1.3, 5], l0: [-5, 1.3, 0.5], l1: [-3, 1.3, 0.5], fov: [46, 42], roll: [2, -2], bow: 0.5 }),
  lips_fly: C.flythrough({ pts: [[-9, 0.6, 8], [-6, 0.7, 6.6], [-2.2, 0.9, 6]], l0: [-4, 1.2, 1], l1: [-4, 1.3, 0.8], fov: [46, 40], roll: [-2, 3] }),
  bell_push: C.push({ from: [-3.5, 2, 1], to: [-2.6, 8.4, -3], l0: [0, 10.6, -7], fov: [50, 34], roll: [3, -2] }),
  bell_orbit: C.orbit({ c: [0, 10.8, -7], r: [4.4, 3.4], a: [-40, 40], h: [9.6, 10.6], look: [0, 10.7, -7], fov: [34, 30] }),
  lie_face: C.push({ from: [-1.4, 1.5, 9.5], to: [-0.5, 1.5, 8], l0: [0.6, 1.4, 5.8], fov: [34, 24], roll: [-4, 3] }),
  bell_swing: C.glide({ from: [-4.2, 8.4, -1], to: [-2.6, 9.8, -3.6], l0: [0, 10.4, -7], l1: [0, 10.5, -7], fov: [40, 32], roll: [4, -3], bow: 0.4 }),
  door_pip: C.push({ from: [-9.5, 1.3, 12.5], to: [-11.6, 1.2, 10], l0: [-13, 1.0, 6.6], fov: [40, 32], roll: [-2, 2] }),
  k_kitchen_glide: C.glide({ from: [-45, 1.5, 26], to: [-42, 1.4, 24.5], l0: [-40.8, 1.0, 20.2], l1: [-40.4, 1.0, 20.2], fov: [44, 38], roll: [2, -2], bow: 0.4 }),
  k_grandma_push: C.push({ from: [-43.5, 1.5, 26], to: [-42, 1.4, 24.2], l0: [-41.6, 1.3, 20.4], fov: [34, 26], roll: [3, -2] }),
  k_pip_push: C.push({ from: [-35.6, 1.4, 26.4], to: [-37.6, 1.3, 24.4], l0: [-38.6, 1.1, 20.6], fov: [36, 27], roll: [-3, 2] }),
  k_pip_cake: C.glide({ from: [-36.2, 0.9, 25.8], to: [-38.6, 1.0, 24.6], l0: [-39.2, 1.0, 20.3], l1: [-38.8, 1.0, 20.4], fov: [34, 30], roll: [2, -3], bow: 0.4 }),
  bell_snap: C.push({ from: [-3.2, 9.2, -1], to: [-2.2, 9.9, -3.2], l0: [0, 10.5, -7], fov: [40, 30], roll: [5, -4] }),
  k_voice_smoke: C.push({ from: [-35.6, 1.3, 25.4], to: [-37.2, 1.3, 23.6], l0: [-38.6, 1.3, 20.6], fov: [38, 30], roll: [-2, 3] }),
  k_smoke_crane: C.crane({ low: [-39.6, 1.0, 24.4], high: [-41.4, 2.2, 22.8], l0: [-39, 1.4, 20.6], l1: [-41.6, 1.7, 17.8], fov: [38, 30], swing: 0.4 }),
  k_grandma_shock: C.push({ from: [-43.5, 1.3, 25.4], to: [-42.2, 1.4, 23.6], l0: [-41.6, 1.3, 20.4], fov: [34, 26], roll: [3, -2] }),
  k_two_shot: C.glide({ from: [-34.6, 1.6, 28], to: [-36.4, 1.4, 26.6], l0: [-40.1, 1.2, 20.5], l1: [-40.1, 1.2, 20.5], fov: [48, 42], roll: [-3, 2], bow: 0.4 }),
  k_pip_silent: C.crane({ low: [-37.6, 1.0, 23.4], high: [-35.4, 2.6, 27.2], l0: [-38.6, 1.15, 20.6], l1: [-39.8, 1.1, 20.4], fov: [30, 44], swing: 0.5 }),
  kids_backs: C.glide({ from: [-9, 1.3, 9.5], to: [-2.4, 1.3, 8.6], l0: [-5, 1.1, 2.6], l1: [-3.5, 1.1, 2.6], fov: [46, 44], roll: [2, -2], bow: 0.5 }),
  gossip_orbit: C.orbit({ c: [3.8, 1.3, 2.2], r: [3.8, 3.1], a: [-40, 22], h: [1.4, 1.3], look: [3.8, 1.3, 2.2], fov: [36, 32] }),
  pebble_push: C.push({ from: [-5.2, 0.6, 11], to: [-3.7, 0.7, 9], l0: [-2, 0.9, 6], fov: [40, 32], roll: [3, -3] }),
  mayor_crane: C.crane({ low: [5, 1.5, 2], high: [7.4, 4.6, -2.4], l0: [9, 3.8, -8.2], l1: [9, 4.4, -8.3], fov: [44, 34], swing: 1 }),
  mayor_push: C.push({ from: [6.4, 4.2, -1.4], to: [8, 4.3, -4.6], l0: [9, 4.3, -8.3], fov: [34, 24], roll: [-2, 2] }),
  mayor_arms: C.push({ from: [6.6, 4.0, -2.6], to: [8.2, 4.2, -5], l0: [9, 4.4, -8.3], fov: [36, 28], roll: [2, -2] }),
  crowd_up: C.push({ from: [9.2, 0.9, 4.5], to: [8.2, 1.0, 2.6], l0: [9, 2.9, -8.3], fov: [52, 46], roll: [-3, 3] }),
  mayor_dutch: C.push({ from: [11.2, 4.2, -3.4], to: [10.2, 4.3, -5.2], l0: [9, 4.3, -8.3], fov: [36, 28], roll: [8, 10] }),
  mayor_front: C.push({ from: [8.6, 4.3, -2.2], to: [9, 4.35, -4.8], l0: [9, 4.4, -8.3], fov: [34, 24], roll: [-3, 2] }),
  mayor_pan: C.glide({ from: [4, 4.4, -3], to: [14, 4.0, -3.2], l0: [9, 4.3, -8.3], l1: [9, 4.3, -8.3], fov: [40, 36], roll: [4, -4], bow: 0.4 }),
  bell_quiet: C.crane({ low: [-3, 6, -2], high: [-2, 10.2, -3.6], l0: [0, 10.6, -7], l1: [0, 10.6, -7], fov: [44, 34], swing: 0.5 }),
  cheer_glide: C.glide({ from: [3, 1.4, 1.5], to: [12.5, 1.5, 1.2], l0: [8, 1.3, -3], l1: [10, 1.3, -3], fov: [46, 42], roll: [3, -3], bow: 0.5 }),
  pip_stare: C.push({ from: [-2.6, 1.3, 9], to: [-0.4, 1.3, 6.4], l0: [1.3, 1.3, 3.2], fov: [36, 28], roll: [-2, 2] }),
  clapper_crane: C.crane({ low: [-3.2, 1.6, -1], high: [-1.8, 9.4, -4.2], l0: [0, 3, -7], l1: [0, 10.6, -7], fov: [52, 36], swing: 0.4 }),
  clapper_push: C.push({ from: [-2.7, 8.2, -3.4], to: [-1.3, 9.8, -5.8], l0: [0, 10.4, -7], fov: [34, 22], roll: [-3, 3] }),
  pip_run: C.flythrough({ pts: [[3, 0.6, 8], [14, 0.7, 6.4], [24, 0.9, 3]], l0: [8, 1.0, 2.5], l1: [28, 1.0, -1], fov: [46, 40], roll: [3, -3] }),
  crack_wide: C.push({ from: [27, 1.3, 1.6], to: [29.2, 1.25, -0.2], l0: [31, 1.1, -3.2], fov: [40, 30], roll: [3, -2] }),
  mayor_far: C.glide({ from: [26, 1.6, -0.6], to: [23.6, 1.9, 1.2], l0: [9, 3, -7], l1: [9, 3, -7], fov: [40, 36], roll: [-2, 2], bow: 0.4 }),
  pip_face_out: C.crane({ low: [29.7, 1.1, -0.8], high: [26, 4.2, 6], l0: [30.3, 1.15, -2.3], l1: [30.6, 1.5, -3.2], fov: [24, 44], swing: 0.5 }),
  final_wall: C.crane({ low: [26, 4.2, 6], high: [20, 7, 12], l0: [30.6, 1.5, -3], l1: [30.6, 1.4, -3], fov: [44, 50], swing: 0.4 }),
};
const rows = [
  ['hook_crane', 0], ['market_glide', st(0, 65)], ['lips_fly', st(1)], ['bell_push', st(2)], ['bell_orbit', st(2, 93)], ['lie_face', st(2, 198)], ['bell_swing', st(2, 268)],
  ['door_pip', st(3)], ['k_kitchen_glide', st(4)], ['k_grandma_push', st(4, 48)], ['k_pip_push', st(5)], ['k_pip_cake', st(5, 58)], ['bell_snap', st(6)],
  ['k_voice_smoke', st(7)], ['k_smoke_crane', st(7, 70)], ['k_grandma_shock', st(8)], ['k_two_shot', st(8, 78)], ['k_pip_silent', st(9)],
  ['kids_backs', st(10)], ['gossip_orbit', st(10, 92)], ['pebble_push', st(10, 172)], ['mayor_crane', st(11)], ['mayor_push', st(11, 78)],
  ['mayor_arms', st(12)], ['crowd_up', st(12, 101)], ['mayor_dutch', st(12, 202)], ['mayor_front', st(13)], ['mayor_pan', st(13, 68)], ['bell_quiet', st(14)],
  ['cheer_glide', st(15)], ['pip_stare', st(15, 71)], ['clapper_crane', st(15, 131)], ['clapper_push', st(16)], ['pip_run', st(17)], ['crack_wide', st(17, 91)],
  ['mayor_far', st(18)], ['pip_face_out', st(19)], ['final_wall', st(19, 74)],
];
export const SHOTS = rows.map(([id, a], i) => ({ id, a, b: i + 1 < rows.length ? rows[i + 1][1] - 1 : TOTAL - 1, light: 'day' }));
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
// Day cycle: sunrise (the bell legend) -> day (kitchen) -> noon (mayor) -> afternoon (bell reveal) -> sunset (the crack). Always forward.
export const SKY = [{ f: 0, phase: 'sunrise' }, { f: st(3), phase: 'sunrise' }, { f: st(5), phase: 'day' }, { f: st(10), phase: 'day' }, { f: st(12), phase: 'noon' },
  { f: st(13, 68), phase: 'noon' }, { f: st(15), phase: 'afternoon' }, { f: st(17), phase: 'afternoon' }, { f: st(17, 100), phase: 'sunset' }, { f: TOTAL - 1, phase: 'sunset' }];
export const LIGHTS = Object.fromEntries(SL.SKY_ORDER.map((p) => [p, SL.phaseLight(p)]));
export const lightFor = (S, f) => SL.skyAt(f, SKY);
export const REACTIONS = [st(8), st(15, 71), st(17, 91)];   // grandma's shock, Pip staring up, the crack discovered: the camera holds calm about 0.27 s
export const OCCLUDERS = [];

const KICKS = [{ f: RING1, a: 0.07 }, { f: RING2, a: 0.08 }, { f: st(8), a: 0.03 }, { f: st(16), a: 0.04 }, { f: st(17, 91), a: 0.05 }, { f: st(12), a: 0.03 }];
export const camAt = (f) => {
  const S = shotAt(f);
  return SL.kicks(SL.cam(cams[S.id], SL.holdWarp(f, S.a, S.b, REACTIONS), S.a, S.b), f, KICKS);
};
export const FOCUS = {};
export const PREVIEW = [...new Set([...SHOTS.map((s) => Math.round((s.a + s.b) / 2)), RING1 + 2, RING2 + 2])].sort((a, b) => a - b);
export const dofAt = (f) => {
  const S = shotAt(f), Cm = camAt(f), t = cams[S.id].l1 || cams[S.id].l0;
  return { focus: Math.hypot(...Cm.pos.map((v, i) => v - t[i])), cinf: /hook|bell_push|bell_orbit|clapper_crane|final|mayor_far/.test(S.id) ? 0 : 3, near: 0.15 };
};

// ---------- world ----------
let bellG = null, clapG = null;
export function buildScene({ THREE, scene, toon, add, box, P, customWorld, models }) {
  const root = customWorld || scene;
  const model = (n) => (models && models[n] ? models[n].clone() : new THREE.Group());
  let paving = toon({ color: '#d6b98c' });
  if (typeof document !== 'undefined' && P && P.tex) {
    const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d');
    g.fillStyle = '#d6b98c'; g.fillRect(0, 0, 2048, 2048);
    let s = 11; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 5200; i++) { g.globalAlpha = 0.1 + r() * 0.2; g.fillStyle = r() < 0.6 ? '#8a6c4c' : '#fff3dc'; g.beginPath(); g.arc(r() * 2048, r() * 2048, 2 + r() * 12, 0, 7); g.fill(); }
    g.globalAlpha = 0.6; g.strokeStyle = '#7a5c3c'; g.lineWidth = 9;
    for (let y = 0; y <= 2048; y += 512) { g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); for (let x = (y / 512) % 2 ? 0 : 256; x < 2048; x += 512) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 512); g.stroke(); } }
    paving = toon({ map: P.tex(c, 22, 13) });   // 2048 px per 4.4 m tile everywhere: crisp near to mid range
  }
  const hill = toon({ color: '#9db89a' }), hill2 = toon({ color: '#b3c8ae' });
  const put = (geo, mat, x, y, z) => add(geo, mat, x, y, z, root);
  put(box(100, 0.2, 58), paving, 0, -0.1, 4);
  for (const [x, r] of [[-30, 9], [-8, 12], [18, 8], [46, 10]]) put(new THREE.SphereGeometry(r, 20, 14), hill, x, -3.5, -44);
  for (const [x, r] of [[-40, 14], [-10, 16], [24, 13], [56, 15]]) put(new THREE.SphereGeometry(r, 20, 14), hill2, x, -6, -70);
  // the bell swings from its top (the model's origin) in the belfry; the clapper hangs inside it
  bellG = new THREE.Group(); bellG.position.set(0, 11.7, -7); bellG.add(model('bell')); root.add(bellG);
  clapG = new THREE.Group(); clapG.position.set(0, 11.5, -7); clapG.add(model('clapper')); root.add(clapG);
}
const swingAt = (f, f0) => (f >= f0 ? 0.42 * Math.exp(-(f - f0) / 34) * Math.sin((f - f0) * 0.55) : 0);
export const worldAt = (f) => ({ scene: 'custom', groundY: 0, colliders: COLLIDERS, props: [] });
export function updateScene(f) {
  const a = swingAt(f, RING1) + swingAt(f, RING2);
  if (bellG) bellG.rotation.z = a;
  if (clapG) clapG.rotation.z = -a * 1.5;
}

// ---------- cast ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), tint = SL.tintAt(f, SKY), out = [];
  const bk = (seed) => SL.blink(f, seed), tl = (role, e) => SL.talk(f, role, e);
  const hop = (f0, h = 0.14) => (f >= f0 && f < f0 + 12 ? Math.sin((f - f0) / 12 * Math.PI) * h : 0);
  const K = (x, z) => [x, z];   // kitchen actors stand inside the open-front kitchen at x -43..-37, z 18..22

  // Grandma (kitchen only)
  {
    let e = 'neutral';
    if (f >= st(4) && f < st(5)) e = 'squint';
    if (f >= st(5) && f < st(8)) e = 'nervous';
    if (f >= st(8)) e = 'shock';
    if (f >= st(9)) e = 'pained';
    out.push(SL.actor(T, 'grandma', { seed: 8, expr: tl('GRANDMA', e), blink: /shock/.test(e) ? 0 : bk(8), look: 0.5, L: f >= st(8) ? 'cheek' : 'hang', R: f >= st(4) && f < st(5) ? 'point' : 'hang' }, -41.6, 20.4, { tint, y: 0.02, roll: 0.01 * Math.sin(f * 0.05), s: 0.96 }));
  }
  // Pip
  {
    let pos = { x: -13, z: 6.6, bob: 0.006 * Math.sin(f * 0.1), roll: 0 }, e = 'smile_closed', o = { seed: 9, look: 0.4 };
    if (f >= st(4) && f < st(10)) {            // kitchen
      pos = { x: -38.6, z: 20.6, bob: 0.01 * Math.sin(f * 0.13), roll: 0 };
      e = f < st(5) ? 'smile_closed' : f < st(6) ? 'nervous' : f < st(7) ? 'shock' : 'pained';
      if (f >= st(5) && f < st(6)) e = tl('PIP', 'nervous');
      if (f >= st(9)) { e = f % 12 < 6 ? 'neutral~1' : 'neutral~2'; o.R = 'cheek'; }   // mouth moving, no sound
      if (f >= st(7) && f < st(9)) o.L = 'cheek';
    } else if (f >= st(10) && f < st(10, 172)) { // walking into the square, shunned
      pos = SL.walk(f, st(10), st(10, 90), [-7.5, 9], [-2.6, 6.4]); e = 'lookDown';
    } else if (f >= st(10, 172) && f < st(11)) {
      pos = { x: -2, z: 6, bob: 0.01 * Math.abs(Math.sin(f * 0.2)), roll: 0 }; e = 'lookDown';
    } else if (f >= st(11) && f < st(15, 71)) {
      pos = { x: 1.3, z: 3.2, bob: 0.006 * Math.sin(f * 0.1), roll: 0 }; e = 'neutral';
    } else if (f >= st(15, 71) && f < st(17)) {
      pos = { x: 1.3, z: 3.2, bob: 0.006 * Math.sin(f * 0.1), roll: 0 }; e = 'shock'; o.R = 'point';
    } else if (f >= st(17) && f < st(17, 91)) {
      pos = SL.walk(f, st(17), st(17, 88), [1.3, 3.2], [29.6, -1.6]); e = 'nervous'; o.step = (f * 0.09) % 1;
    } else if (f >= st(17, 91)) {
      pos = { x: 30.3, z: -2.3, bob: 0.006 * Math.sin(f * 0.1), roll: 0 }; e = f < st(19) ? 'shock' : 'pained'; o.R = 'point';
    }
    out.push(SL.actor(T, 'pip', { ...o, expr: e, blink: /shock/.test(e) ? 0 : bk(9) }, pos.x, pos.z, { tint, y: pos.bob + 0.02 * (f >= st(4) && f < st(10)), roll: pos.roll, s: 0.72 }));
  }
  // Mayor Brindle on the town-hall balcony
  {
    let e = 'smirk', o = { seed: 10, look: -0.4 };
    if (f >= st(12) && f < st(13)) { e = tl('MAYOR', 'grin'); o.L = 'up'; o.R = 'up'; }
    if (f >= st(13) && f < st(14)) { e = tl('MAYOR', 'smile'); o.R = 'cross'; }
    if (f >= st(14) && f < st(15)) e = 'grin';
    if (f >= st(15)) { e = 'smirk'; o.R = 'hip'; }
    out.push(SL.actor(T, 'mayor', { ...o, expr: e, blink: bk(10) }, 9, -8.3, { tint, y: 3.22 + hop(st(12, 20), 0.04), roll: 0.01 * Math.sin(f * 0.06) }));
  }
  // Townsfolk (crowd): positions change only at cuts
  const M = [['villagerA', 4], ['villagerB', 5], ['scholar', 6], ['civA', 11], ['civB', 12], ['civC', 13], ['workA', 14], ['workB', 15], ['apprentice', 3], ['smith', 16]];
  const posFor = (i) => {
    if (f < st(10)) return [[-7.2, 1.4], [-5.8, 2.2], [-4.4, 1.2], [-3.2, 2.4], [-6.4, 3.6], [-1.6, 1.6], [-8.6, 3.2], [-2.2, 3.4], [-4.8, 3.6], [-9.6, 1.8]][i];           // market
    if (f < st(10, 92)) return [[-4.6, 2.6], [-3.6, 2.2], [-2.6, 2.8], [-5.6, 2.2], [-3.2, 3.4], [-1.6, 2.4], [-6.6, 2.8], [-5.0, 3.6], [-2.2, 3.6], [-7.6, 2.4]][i];         // children turn away
    if (f < st(10, 172)) return [[3.2, 2.0], [4.4, 2.3], [2.2, 2.6], [5.6, 2.6], [6.6, 2.0], [1.4, 2.2], [7.4, 2.7], [0.4, 2.6], [8.2, 2.1], [9.0, 2.6]][i];                    // gossip
    if (f < st(11)) return [[1.0, 1.8], [2.4, 2.2], [3.6, 1.6], [5.0, 2.0], [6.2, 1.6], [-0.4, 2.2], [7.4, 2.2], [8.4, 1.8], [4.2, 2.6], [9.4, 2.2]][i];
    return [[5.2, -2.6], [6.6, -3.4], [8.0, -2.4], [9.4, -3.3], [10.8, -2.5], [12.2, -3.3], [13.6, -2.6], [7.3, -4.4], [11.5, -4.4], [4.2, -3.8]][i];                             // hall crowd
  };
  M.forEach(([who, seed], i) => {
    if (f >= st(4) && f < st(10)) return;    // everyone is elsewhere during the kitchen scene
    const [x, z] = posFor(i);
    let e = 'neutral', o = { seed, look: i % 2 ? -0.5 : 0.5 }, extra = 0;
    const kid = f >= st(10) && f < st(10, 92) && i >= 5;
    if (f >= st(1) && f < st(2)) { e = 'nervous'; if (i % 3 === 0) o.R = 'cheek'; }            // fingers to the lips: nobody risks a word
    if (f >= st(2, 198) && f < st(2, 268) && i === 3) { e = 'shock'; }                        // the one who spent his lie
    if (f >= st(10) && f < st(10, 92)) { e = i % 2 ? 'stern' : 'neutral'; o.look = -1; o.R = 'cross'; o.L = 'cross'; }   // children turn away
    if (f >= st(10, 92) && f < st(10, 172)) { e = i % 2 ? 'smirk' : 'nervous'; if (i < 2) { o.R = 'point'; o.L = 'cheek'; } }
    if (f >= st(11) && f < st(14)) e = i % 3 ? 'smile' : 'neutral';
    if (f >= st(14)) { const t0 = st(14) + 6 + i * 4; e = f >= t0 ? (i % 2 ? 'grin' : 'laugh') : 'smile'; if (f >= t0) { o.R = 'up'; if (i % 3 === 0) o.L = 'up'; } extra = hop(t0 + 6, 0.16); }
    if (f >= st(15, 131)) { e = i % 2 ? 'smile' : 'neutral'; delete o.R; delete o.L; }
    out.push(SL.actor(T, who, { ...o, expr: e, blink: /shock|laugh/.test(e) ? 0 : bk(seed) }, x, z, { tint, y: 0.02 * Math.abs(Math.sin((f + seed * 9) * 0.09)) + extra, roll: 0.012 * Math.sin((f + seed * 20) * 0.05), crowd: true, s: kid ? 0.76 : 1 }));
  });
  return out;
};

// ---------- sound cues ----------
const shotStarts = SHOTS.filter((s) => s.a > 4).map((s) => ({ f: s.a - 2, kind: 'whoosh', gain: 0.4 }));
export const CUES = [
  ...shotStarts,
  { f: st(1) + 4, kind: 'murmur', d: 2.0, gain: 0.7 }, { f: st(10) + 4, kind: 'murmur', d: 2.6, gain: 0.7 }, { f: st(10, 96), kind: 'murmur', d: 2.2, gain: 0.6 },
  { f: RING1, kind: 'ring', gain: 1.0 }, { f: RING1 + 12, kind: 'ring', gain: 0.45 }, { f: RING1 + 24, kind: 'ring', gain: 0.22 },
  { f: RING2, kind: 'ring', gain: 1.0 }, { f: RING2 + 12, kind: 'ring', gain: 0.45 }, { f: RING2 + 24, kind: 'ring', gain: 0.22 }, { f: RING2, kind: 'thud', gain: 0.4 },
  { f: st(7) + 6, kind: 'whoosh', gain: 0.7 },
  { f: st(11) + 2, kind: 'chime', gain: 0.4 },
  { f: st(15) + 4, kind: 'cheer', n: 7, gain: 1.0 },
  { f: st(15, 131) - 2, kind: 'pop', gain: 0.5 }, { f: st(16) + 6, kind: 'creak', gain: 0.8 },
  ...Array.from({ length: 9 }, (_, i) => ({ f: st(17) + 4 + i * 10, kind: 'thud', gain: 0.22 })),
  { f: st(17, 91), kind: 'rumble', d: 2.2, gain: 0.5 }, { f: st(17, 91) + 20, kind: 'creak', gain: 0.4 },
  { f: TOTAL - 70, kind: 'chime', gain: 0.6 },
];

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const out = [], S = shotAt(f), kitchen = /^k_/.test(S.id);
  const burst = (f0, len, name, pt, s, arg) => { if (f >= f0 && f < f0 + len) { const t = SL.q((f - f0) / len, 2); out.push(SL.fx(name + t + (arg || ''), (pen) => T[name] && T[name](pen, t, arg), pt, s)); } };
  for (let i = 0; i < 8; i++) {
    const k = (f * 0.006 + i / 8) % 1, cx = kitchen ? -40 : 3, col = f >= st(15) ? '#ffd27a' : i % 2 ? '#8fbf5a' : '#fff0b0';
    out.push(SL.fx('mote' + col, (pen) => T.fxMote && T.fxMote(pen, col), [cx - 3.6 + k * 7.2, (kitchen ? 2.4 : 3.6) - k * 1.6 + 0.2 * Math.sin(f * 0.07 + i), (kitchen ? 17.5 : -1.4) + (i % 3) * 0.5], 0.11, { roll: f * 0.06 + i }));
  }
  // the spent lie: rings leave the villager's mouth, then the bell rings
  burst(st(2, 240), 20, 'fxRing', [0.6, 1.55, 5.9], 0.7); burst(st(2, 248), 20, 'fxRing', [0.6, 1.55, 5.9], 1.0); burst(st(2, 256), 20, 'fxRing', [0.6, 1.55, 5.9], 1.3);
  burst(RING1, 16, 'fxRing', [0, 10.4, -6.6], 1.6); burst(RING2, 16, 'fxRing', [0, 10.4, -6.6], 1.6); burst(RING2, 20, 'fxRing', [0, 10.4, -6.2], 2.4);
  // Pip's voice leaves his mouth like smoke and drifts out of the window
  if (f >= st(7) && f < st(7) + 110) {
    for (let i = 0; i < 5; i++) {
      const u = Math.max(0, Math.min(1, (f - st(7) - i * 9) / 80)); if (u <= 0 || u >= 1) continue;
      out.push(SL.fx('wisp' + i + SL.q(u, 2), (pen) => T.fxDust && T.fxDust(pen, u), [-38.6 - 3.0 * u, 1.05 + 0.5 * u + 0.08 * Math.sin(u * 9 + i), 20.5 - 2.4 * u], 0.34 + 0.2 * u));
    }
  }
  burst(st(6) + 2, 26, 'fxShockMarks', [-38.6, 1.5, 20.6], 0.7);
  burst(st(8) + 6, 24, 'fxEmote', [-41.6, 1.95, 20.4], 0.4, '!');
  burst(st(10, 172) + 10, 26, 'fxDust', [-2, 0.08, 6.1], 0.4);
  burst(st(15, 71) + 6, 24, 'fxEmote', [1.3, 1.6, 3.2], 0.36, '!');
  burst(st(17, 91) + 4, 24, 'fxEmote', [30.3, 1.5, -2.3], 0.36, '!');
  if (f >= st(17, 91)) for (let i = 0; i < 3; i++) out.push(SL.fx('drip' + i, (pen) => T.fxDrip && T.fxDrip(pen), [31.5 + 0.05 * i, 1.6 - ((f * 0.012 + i / 3) % 1) * 1.4, -3.1], 0.16));
  return out;
};
