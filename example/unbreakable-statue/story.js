// "The Unbreakable Statue" v7: every beat is timed from the measured multi-voice VO (SL.start / SL.line), so
// re-recording the dialogue re-times the whole film. Uses SL (storylib + camrig + votalk + daycycle).
// Casting: NARRATOR (locked narrator voice, never drives a mouth), MERCHANT (deep male), SCULPTOR (adult male, says BOTH
// sculptor lines) and VILLAGER (young male, the straw-hat villager asking "is he really gonna hit it?").
export const FPS = 30;
export const TOTAL = SL.total || 1562;
export const LINES = SL.VO.lines;
export const SPEAKERS = { MERCHANT: 'merchant', SCULPTOR: 'sculptor', VILLAGER: 'villagerA' };
export const ASSETS = [
  'statue', 'crown', 'shim', 'sill', 'stall', 'tree_far', 'arch_far',
  ...[-9, -6, -3, 0, 3, 6, 9].map((x) => ({ name: 'arch', at: [x, 0, -7], lod: { name: 'arch_far', dist: 30 } })),
  ...[-7.5, -4.6, 4.6, 7.5].map((x, i) => ({ name: 'tree', at: [x, 0, -5.4], rotY: i, scale: i % 2 ? 0.95 : 1.1, lod: { name: 'tree_far', dist: 24 } })),
  { name: 'stall', at: [-6.2, 0, -1.5], rotY: 0.5 }, { name: 'stall', at: [6.2, 0, -1], rotY: -0.5 },
];
export const COLLIDERS = [
  { id: 'statue_base', type: 'box', minX: -0.75, maxX: 0.75, minZ: -0.55, maxZ: 0.55 },
  { id: 'rope_front', type: 'segment', ax: -1.0, az: 2.3, bx: 2.7, bz: 2.3, halfWidth: 0.08 },
  { id: 'rope_right', type: 'segment', ax: 2.7, az: -1.6, bx: 2.7, bz: 2.3, halfWidth: 0.08 },
];

// ---- beats, all derived from the voice ----
const ln = SL.line, st = SL.start;
const TAP = ln(4).f1 - 10, SHOVE = st(10, 6), LAND = ln(11).f1 - 30, EXTRA = ln(13).f1 - 28;

const CS = { id: 'cs' };
const cams = {
  hook_push: SL.push({ from: [1.8, 0.5, 5.8], to: [0.6, 2.2, 4.2], l0: [0, 2.7, 0], fov: [50, 33], roll: [-3, 2] }),
  hook_crane: SL.crane({ low: [-3.2, 0.6, 6.5], high: [3.5, 3.8, 10.5], l0: [0, 2.4, 0], l1: [0, 1.4, 1.8], fov: [36, 46], swing: 1.5 }),
  sculptor_enter: SL.glide({ from: [-5.5, 1.4, 5.5], to: [-1.9, 1.0, 3.3], l0: [-3.2, 1.2, 3.3], l1: [-1.5, 1.2, 1.2], fov: [40, 34], roll: [2, -2], bow: 0.8 }),
  sculptor_face: SL.push({ from: [-2.6, 1.6, 3.9], to: [-1.9, 1.5, 2.6], l0: [-1.3, 1.5, 0.95], fov: [38, 26], roll: [3, -2] }),
  merchant_boast: SL.orbit({ c: [1.7, 1.4, 1.2], r: [3.4, 2.6], a: [-35, 25], h: [1.6, 1.4], look: [1.7, 1.5, 1.2], fov: [34, 30] }),
  merchant_close: SL.push({ from: [1.0, 1.35, 4.6], to: [1.4, 1.4, 3.7], l0: [1.75, 1.3, 1.2], fov: [34, 28], roll: [-4, -5] }),
  // villager (straw hat, adult man) asks the question: the flythrough ends 2.8 m from him so his whole body stays inside the frame
  villager: SL.flythrough({ pts: [[-3.8, 0.5, 6.5], [-2.4, 0.55, 6.0], [-1.0, 0.8, 5.6]], l0: [0.2, 1.2, 3.2], l1: [-0.1, 1.5, 3.05], fov: [44, 38], roll: [-2, 3] }),
  windup: SL.glide({ from: [-4.2, 1.6, 5.2], to: [-2.5, 1.2, 3.4], l0: [-1.3, 1.2, 1.0], l1: [-0.95, 1.0, 0.75], fov: [38, 30], bow: 0.6 }),
  // macro inserts keep the REAL sculptor in frame (head, bandana, apron, tools) beside the prop: his black stick arm reaches it
  tap_macro: { p0: [-1.5, 1.15, 4.4], p1: [-1.2, 1.0, 3.8], l0: [-1.15, 1.0, 0.75], fov: [36, 32], roll: [-3, -5] },
  crowd_laugh: SL.glide({ from: [-3.5, 1.3, 6.8], to: [1.0, 1.4, 6.6], l0: [0.0, 1.3, 2.2], l1: [1.0, 1.3, 2.2], fov: [46, 44], roll: [2, -2], bow: 0.5 }),
  merchant_smug: SL.push({ from: [3.4, 1.1, 4.8], to: [2.7, 1.4, 4.0], l0: [1.7, 1.35, 1.2], fov: [36, 30], roll: [-3, -5] }),
  crouch: SL.orbit({ c: [-1.3, 0.7, 0.95], r: [3.4, 2.8], a: [-70, -25], h: [0.5, 0.7], look: [-1.2, 0.75, 0.8], fov: [40, 34] }),
  point: SL.push({ from: [-2.6, 0.9, 4.4], to: [-2.2, 0.8, 3.7], l0: [-0.85, 0.66, 0.7], fov: [45, 40], roll: [-4, -6] }),
  look_closer: SL.crane({ low: [-3.0, 0.8, 3.7], high: [-2.6, 1.5, 4.1], l0: [-1.3, 0.9, 0.95], fov: [42, 36], roll: [4, 2], swing: 0.5 }),
  shim_macro: { p0: [-0.8, 1.3, 5.6], p1: [-0.95, 1.1, 5.0], l0: [-0.98, 0.65, 0.6], fov: [32, 30], roll: [1, 3] },
  shim_insert: { p0: [-1.5, 0.85, 4.8], p1: [-0.95, 0.75, 4.0], l0: [-0.9, 0.7, 0.4], fov: [32, 28], roll: [4, 6] },
  silence: SL.glide({ from: [-4.6, 2.6, 8.8], to: [-2.0, 2.5, 8.0], l0: [-0.3, 1.7, 1.6], l1: [0.2, 1.6, 1.8], fov: [40, 38], bow: 0.6 }),
  // the sculptor says "The foundation... it's fake." in his own voice: the camera pushes onto HIM, not the crowd
  sculptor_reveal: SL.push({ from: [-3.4, 1.5, 4.9], to: [-2.5, 1.5, 3.7], l0: [-1.3, 1.45, 0.95], fov: [36, 28], roll: [-2, -4] }),
  shove: SL.glide({ from: [-4.8, 1.8, 5.6], to: [-2.9, 1.5, 3.9], l0: [-0.8, 1.3, 0.4], fov: [40, 34], roll: [0, -4], bow: 0.7 }),
  // pulled back and re-centred on the villagers so no reacting face is cut by the left border
  gasp_crowd: SL.push({ from: [3.0, 1.5, 7.6], to: [2.2, 1.55, 6.8], l0: [0.4, 1.4, 3.0], fov: [44, 40], roll: [4, 0] }),
  lean_low: SL.push({ from: [3.6, 0.35, 4.8], to: [2.8, 0.3, 3.9], l0: [0.7, 2.1, 0.2], fov: [46, 40], roll: [4, 8] }),
  crown_fall: SL.crane({ low: [0.2, 2.2, 7.6], high: [1.6, 1.0, 5.2], l0: [0.8, 2.6, 0.2], l1: [1.6, 1.2, 1.4], fov: [42, 38], roll: [2, -2], swing: 0.8 }),
  // keeps crown AND merchant in frame (he stands right of the crown, head high): higher look target, wider lens
  crown_track: SL.glide({ from: [3.2, 1.5, 5.8], to: [2.3, 1.0, 4.2], l0: [1.8, 1.2, 1.3], l1: [1.7, 0.75, 1.5], fov: [48, 44], roll: [-2, 2], bow: 0.5 }),
  crown_macro: { p0: [0.0, 1.35, 2.2], p1: [0.3, 1.15, 2.16], l0: [1.8, 0.62, 1.3], fov: [63, 58], roll: [-1.5, -4] },
  // wide enough that the merchant's chest and head both stay inside the 9:16 frame while he wails
  merchant_shock: SL.push({ from: [1.0, 1.5, 4.4], to: [1.5, 1.5, 3.5], l0: [1.9, 1.3, 1.15], fov: [38, 31], roll: [-3, 3] }),
  crowd_laugh2: SL.glide({ from: [-2.5, 1.5, 7.0], to: [1.5, 1.6, 6.4], l0: [0.2, 1.3, 2.2], l1: [1.0, 1.3, 2.2], fov: [46, 44], roll: [2, -2], bow: 0.5 }),
  outro_face: SL.crane({ low: [-2.2, 0.9, 5.5], high: [-0.4, 2.6, 7.4], l0: [0.2, 1.6, 1.4], fov: [40, 38], roll: [-2, 2], swing: 0.8 }),
  outro_glide: SL.glide({ from: [3.6, 3.2, 9.5], to: [-0.5, 3.8, 10.2], l0: [0.3, 1.6, 1.4], fov: [40, 40], bow: 0.8 }),
  outro: SL.crane({ low: [-0.5, 3.8, 10.2], high: [-4.6, 5.6, 13.5], l0: [0.4, 1.4, 1.0], fov: [42, 48], swing: 1.0 }),
};
// [id, first frame, light]
const rows = [
  ['hook_push', 0, 'day'], ['hook_crane', st(0, 44), 'day'], ['sculptor_enter', st(1), 'day'], ['sculptor_face', st(1, 70), 'day'],
  ['merchant_boast', st(2), 'day'], ['merchant_close', st(2, 64), 'day'], ['villager', st(3), 'day'], ['windup', st(4), 'day'],
  ['tap_macro', TAP - 36, 'day'], ['crowd_laugh', st(5), 'day'], ['merchant_smug', st(5, 44), 'day'],
  ['crouch', st(6), 'golden'], ['point', st(6, 48), 'golden'], ['look_closer', st(7), 'golden'], ['shim_macro', st(8), 'golden'],
  ['shim_insert', st(8, 66), 'golden'], ['silence', st(8, 118), 'golden'], ['sculptor_reveal', st(9, -4), 'golden'], ['shove', st(10, -4), 'golden'],
  ['gasp_crowd', st(10, 38), 'golden'], ['lean_low', st(10, 76), 'golden'], ['crown_fall', st(11), 'golden'], ['crown_track', st(11, 52), 'golden'],
  ['crown_macro', LAND - 16, 'day'], ['merchant_shock', st(12), 'day'], ['crowd_laugh2', st(12, 58), 'day'], ['outro_face', st(13), 'day'],
  ['outro_glide', st(13, 60), 'day'], ['outro', st(13, 114), 'day'],
];
export const SHOTS = rows.map(([id, a, light], i) => ({ id, a, b: i + 1 < rows.length ? rows[i + 1][1] - 1 : TOTAL - 1, light }));
const CAMS = cams;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
// Smooth day cycle (SL.skyAt): the courtyard drifts from day through afternoon into sunset and stays there. No snaps, no jump back to day.
export const SKY = [{ f: 0, phase: 'day' }, { f: st(5), phase: 'day' }, { f: st(8, 118), phase: 'afternoon' }, { f: st(11), phase: 'sunset' }, { f: TOTAL - 1, phase: 'sunset' }];
export const LIGHTS = Object.fromEntries(SL.SKY_ORDER.map((p) => [p, SL.phaseLight(p)]));
export const lightFor = (S, f) => SL.skyAt(f, SKY);
// big crowd/merchant shock beats: the camera holds about 0.27 s calmer so the faces can be read before the next move
export const REACTIONS = [st(10, 38), st(12)];
// foreground gold posts (rope stanchions): gates keep them from covering a main character's knee or torso
export const OCCLUDERS = [[-1.0, 2.3], [0.85, 2.3], [2.7, 2.3], [2.7, 0.35], [2.7, -1.6]].map(([x, z]) => ({ x, z, r: 0.08, h: 0.9 }));

const KICKS = [
  { f: TAP, a: 0.06 }, { f: TAP + 4, a: 0.03 }, { f: SHOVE - 4, a: 0.04 }, { f: SHOVE + 12, a: 0.07 }, { f: st(10, 40), a: 0.05 },
  { f: LAND, a: 0.09 }, { f: LAND + 10, a: 0.03 }, { f: st(12), a: 0.035 }, { f: EXTRA + 16, a: 0.08 }, { f: st(5, 8), a: 0.03 }, { f: ln(8).f0 + 118, a: 0.025 },
];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = SL.kicks(SL.cam(CAMS[S.id], SL.holdWarp(f, S.a, S.b, REACTIONS), S.a, S.b), f, KICKS);
  const flashAt = [TAP, LAND].find((x) => f >= x && f < x + 5);
  c.flash = flashAt === undefined ? 0 : 0.35 * (1 - (f - flashAt) / 5);
  return c;
};
export const FOCUS = { tap_macro: [-0.75, 0.48, 0.56], shim_macro: [-0.45, 0.18, 0.45], shim_insert: [-0.45, 0.13, 0.55], crown_macro: [1.62, 0.18, 1.45] };
// contact-sheet frames come from the shot list (the middle of every shot) so they stay valid when the voice re-times the film
export const PREVIEW = [...new Set([...SHOTS.map((s) => Math.round((s.a + s.b) / 2)), TAP + 1, LAND + 2, LAND + 24])].sort((a, b) => a - b);
// short range stays sharp (little near blur); only the target plane is in focus
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), t = FOCUS[S.id] || CAMS[S.id].l1 || CAMS[S.id].l0;
  return { focus: Math.hypot(...C.pos.map((v, i) => v - t[i])), cinf: FOCUS[S.id] ? 6 : /hook_crane|silence|outro/.test(S.id) ? 0 : 3, near: 0.15 };
};

// ---------- world ----------
let statue = null, crown = null, shim = null;
export function buildScene({ THREE, scene, toon, add, box, P, customWorld, models }) {
  const root = customWorld || scene;
  const model = (n) => (models && models[n] ? models[n].clone() : new THREE.Group());
  let paving = toon({ color: '#d9b98a' });
  if (typeof document !== 'undefined' && P && P.tex) {
    // 2048px paving: ~460 px per metre, so the floor stays crisp from the lens out to mid range
    const c = document.createElement('canvas'); c.width = c.height = 2048; const g = c.getContext('2d');
    g.fillStyle = '#d9b98a'; g.fillRect(0, 0, 2048, 2048);
    let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 5200; i++) { g.globalAlpha = 0.1 + r() * 0.2; g.fillStyle = r() < 0.6 ? '#8a6a48' : '#fff3dc'; g.beginPath(); g.arc(r() * 2048, r() * 2048, 2 + r() * 12, 0, 7); g.fill(); }
    g.globalAlpha = 0.6; g.strokeStyle = '#7a5c3c'; g.lineWidth = 9;
    for (let y = 0; y <= 2048; y += 512) { g.beginPath(); g.moveTo(0, y); g.lineTo(2048, y); g.stroke(); for (let x = (y / 512) % 2 ? 0 : 256; x < 2048; x += 512) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 512); g.stroke(); } }
    paving = toon({ map: P.tex(c, 9, 9) });
  }
  const gold = toon({ color: '#f4c542' }), red = toon({ color: '#b3242f' }), hill = toon({ color: '#9db89a' }), hill2 = toon({ color: '#b3c8ae' });
  const put = (geo, mat, x, y, z) => add(geo, mat, x, y, z, root);
  put(box(40, 0.2, 40), paving, 0, -0.1, 0);
  for (const [x, r] of [[-18, 8], [2, 11], [20, 7]]) put(new THREE.SphereGeometry(r, 20, 14), hill, x, -3.5, -30);
  for (const [x, r] of [[-30, 14], [-4, 16], [26, 13]]) put(new THREE.SphereGeometry(r, 20, 14), hill2, x, -6, -52);
  for (const [x, z] of [[-1.0, 2.3], [0.85, 2.3], [2.7, 2.3], [2.7, 0.35], [2.7, -1.6]]) { put(new THREE.CylinderGeometry(0.05, 0.07, 0.8, 10), gold, x, 0.4, z); put(new THREE.SphereGeometry(0.08, 12, 10), gold, x, 0.84, z); }
  put(box(3.7, 0.07, 0.07), red, 0.85, 0.68, 2.3); put(box(0.07, 0.07, 3.9), red, 2.7, 0.68, 0.35);

  shim = model('shim'); shim.position.set(-0.45, 0.08, 0.4); root.add(shim);
  const sill = model('sill'); sill.position.set(0, 0.08, -0.32); root.add(sill);
  statue = new THREE.Group(); statue.position.set(0.7, 0.16, 0); statue.add(model('statue')); root.add(statue);
  crown = model('crown'); root.add(crown);
}

const leanAt = (f) => 0.02 * Math.sin((f - TAP) * 1.6) * (f >= TAP && f < TAP + 24 ? 1 - (f - TAP) / 24 : 0)
  + 0.2 * SL.smooth(SL.ramp(f, SHOVE + 12, SHOVE + 95)) + 0.02 * Math.sin(SL.ramp(f, SHOVE + 95, SHOVE + 120) * 9) * (1 - SL.ramp(f, SHOVE + 95, SHOVE + 120))
  + 0.07 * SL.smooth(SL.ramp(f, EXTRA, EXTRA + 12));
const SLIP0 = ln(11).f0, FALL0 = ln(11).f0 + 17;
export const worldAt = (f) => ({ scene: 'custom', groundY: 0, colliders: COLLIDERS, props: [], lean: leanAt(f), crownT: SL.ramp(f, FALL0, LAND) });
export function updateScene(f, W) {
  if (statue) statue.rotation.z = -(W.lean || 0);
  if (shim) shim.position.x = -0.45 - 0.24 * SL.smooth(SL.ramp(f, SHOVE + 2, SHOVE + 16));
  if (!crown) return;
  const a = -leanAt(Math.min(f, SHOVE + 120)), dx = -0.7, dy = 2.97;
  const head = [0.7 + dx * Math.cos(a) - dy * Math.sin(a), 0.16 + dx * Math.sin(a) + dy * Math.cos(a), 0];
  const t = W.crownT || 0, slide = SL.ramp(f, SLIP0, FALL0) * 0.14;
  if (t <= 0) { crown.position.set(head[0] + slide, head[1], 0.02); crown.rotation.set(0, 0, a - slide * 2); return; }
  const bounce = f > LAND ? Math.abs(Math.sin((f - LAND) * 0.35)) * 0.16 * Math.max(0, 1 - (f - LAND) / 24) : 0;
  crown.position.set(SL.lerp(head[0] + 0.14, 1.6, t), SL.lerp(head[1], 0.07, t * t) + bounce, SL.lerp(0.02, 1.5, t));
  crown.rotation.set((1 - t) * t * 6, t * 3, (1 - t) * a);
}

export const actorsAt = (f, T) => {
  const S = shotAt(f), tint = SL.tintAt(f, SKY), out = [];
  // macro inserts show ONLY the real sculptor rig (no detached limb cards); the merchant and crowd stay out of them
  const macro = /shim_|tap_macro/.test(S.id);
  const bk = (seed) => SL.blink(f, seed);
  const hop = (f0, h = 0.14) => (f >= f0 && f < f0 + 12 ? Math.sin((f - f0) / 12 * Math.PI) * h : 0);
  const shocked = f >= st(10, 38);
  const tl = (role, e) => SL.talk(f, role, e);

  // merchant: boasts, laughs, then recoils and wails
  if (!macro) {
    let base = 'smirk', m = { seed: 2, blink: bk(2), look: -0.6 };
    if (f >= st(2) && f < st(3)) { base = f % 14 < 7 ? 'laugh' : 'grin'; m.blink = 0; m.L = f < st(2, 64) ? 'point' : 'thumb'; }
    if (f >= st(5) && f < st(6)) { base = 'laugh'; m.blink = 0; m.L = 'point'; }
    if (f >= st(6) && f < st(9)) base = f < st(8, 100) ? 'smirk' : 'nervous';
    if (shocked) { base = 'shock'; m.blink = 0; m.L = f < LAND + 6 ? 'up' : 'cheek'; }
    if (f >= st(13)) { base = 'nervous'; m.blink = bk(2); m.L = 'cheek'; }
    m.expr = tl('MERCHANT', base);
    const recoil = SL.walk(f, st(10, 38), st(10, 62), [1.55, 1.25], [1.95, 1.15]);
    const mb = f >= st(2) && f < st(3) ? Math.abs(Math.sin(f * 0.45)) * 0.05 : hop(st(10, 38), 0.22) + hop(st(12), 0.12);
    out.push(SL.actor(T, 'merchant', m, recoil.x, recoil.z, { tint, y: recoil.bob + mb, roll: recoil.roll, subject: S.id === 'crown_macro' }));
  }

  // sculptor: walks in through the rope gap, winds up, taps, crouches, points, shoves
  if (f >= 60) {
    let o = { seed: 1, expr: 'stern', blink: bk(1), look: 0.6, propL: 'chisel', propR: 'mallet' };
    let pos = { x: -1.3, z: 0.95, bob: 0.008 * Math.sin(f * 0.12), roll: 0 };
    if (f < 150) pos = SL.walk(f, 60, 150, [-5.6, 3.6], [-1.7, 1.2]);
    else if (f < 176) pos = SL.walk(f, 150, 176, [-1.7, 1.2], [-1.3, 0.95]);
    if (f >= st(1, 70) && f < st(2)) o = { ...o, expr: 'squint' };
    if (f >= st(4) && f < st(6)) o = { ...o, expr: 'squint', R: f < TAP - 20 ? 'reach' : f < TAP ? 'lift' : 'reach' };
    if (f >= st(6) && f < st(8, 110)) {
      o = { seed: 1, expr: tl('SCULPTOR', 'lookDown'), blink: bk(1), look: 0.8, crouch: SL.q(SL.smooth(SL.ramp(f, st(6, 10), st(6, 36))) * (1 - SL.smooth(SL.ramp(f, st(8, 110), st(8, 125)))), 2), R: f > st(6, 52) ? 'point' : 'hang' };
      pos = { x: -1.3, z: 0.95, bob: 0, roll: 0 };
    } else if (f >= st(8, 110) && f < SHOVE - 10) o = { seed: 1, expr: 'neutral', blink: bk(1), look: 0.4, R: 'hip' };
    if (f >= SHOVE - 10 && f < st(11)) {
      const push = SL.smooth(SL.ramp(f, SHOVE - 4, SHOVE + 12)) - 0.6 * SL.ramp(f, SHOVE + 12, SHOVE + 36);
      pos = { x: -1.55 + 0.4 * push, z: 0.35, bob: 0, roll: -0.18 * push };
      o = { seed: 1, expr: f < SHOVE + 14 ? 'strain' : 'smirk', blink: 0, look: 0.9, R: f >= SHOVE - 6 ? 'reach' : 'hang' };
    }
    if (f >= st(11)) { o = { seed: 1, expr: 'smirk', blink: bk(1), look: 0.6, R: f > EXTRA ? 'thumb' : 'hip' }; pos = { x: -1.6, z: 1.0, bob: 0.01 * Math.sin(f * 0.14), roll: 0 }; }
    // the sculptor speaks lines 7 and 9, always in his own locked voice
    if ((f >= st(7) && f < st(8)) || (f >= st(9) && f < st(10))) o.expr = tl('SCULPTOR', o.expr.replace(/~\d$/, ''));
    // shim insert: stands just behind the shim (his body still visible, stick arm pointing at it) so the 9:16 frame holds both
    const behindShim = S.id === 'shim_insert';
    if (behindShim) pos = { ...pos, x: -1.05, z: 0.35 };
    out.push(SL.actor(T, 'sculptor', o, pos.x, pos.z, { tint, y: pos.bob, roll: pos.roll, allowOverlap: behindShim }));
  }

  // crowd: staggered reactions, each blinks and bobs on its own beat. Only VILLAGER (villagerA) ever speaks.
  const crowd = [['apprentice', 3, -1.15, 3.35, 'neutral', 'laugh', 0, 'X'], ['villagerA', 4, -0.1, 3.05, 'smile', 'nervous', 14, 'VILLAGER'], ['villagerB', 5, 0.95, 3.45, 'neutral', 'smile', 27, 'X'], ['scholar', 6, 1.95, 3.1, 'smirk', 'smirk', 40, 'X']];
  if (!macro) crowd.forEach(([who, seed, x, z, calm, later, delay, role], i) => {
    let expr = calm, extraY = 0;
    const o = { seed, look: i < 2 ? 0.5 : -0.5 };
    if (f >= st(3, -20) && f < st(4)) { expr = i % 2 ? 'smile' : 'neutral'; }
    if (f >= st(5) && f < st(6)) { const t0 = st(5) + 4 + i * 5; expr = f >= t0 ? (i % 2 ? 'grin' : 'laugh') : calm; extraY = hop(t0, 0.1); }
    if (f >= st(8, 100) && f < st(10)) expr = i % 2 ? 'nervous' : 'neutral';
    if (shocked && f < st(12, 58)) { const t0 = st(10, 38) + i * 6; expr = f < t0 ? (i % 2 ? 'nervous' : 'neutral') : 'shock'; extraY = hop(t0, 0.16); if (f >= t0 && i === 0) o.R = 'point'; if (f >= t0 && i === 2) o.L = 'cheek'; }
    if (f >= st(12, 58) && f < st(13, 60)) { const t0 = st(12, 58) + i * 7; expr = f < t0 ? 'shock' : (i % 2 ? 'laugh' : 'grin'); extraY = hop(t0, 0.14); }
    if (f >= st(13, 60)) { const t0 = st(13, 60) + i * 5; expr = f < t0 ? calm : 'grin'; extraY = hop(t0 + 8, 0.2) + hop(EXTRA + 14 + i * 3, 0.18); if (i === 1) o.R = 'up'; }
    if (role !== 'X') expr = SL.talk(f, role, expr);
    o.expr = expr; o.blink = /shock|laugh/.test(expr) ? 0 : bk(seed);
    if (who === 'villagerB') o.propR = 'basket';
    const p = { x, z, bob: 0.02 * Math.abs(Math.sin((f + seed * 9) * 0.09)), roll: 0.015 * Math.sin((f + seed * 20) * 0.05) };
    out.push(SL.actor(T, who, o, p.x, p.z, { tint, y: p.bob + extraY, roll: p.roll, crowd: true }));
  });
  return out;
};

// ---------- sound cues (single source for CUES -> audio.py) ----------
// every crowd cue lands on a cut to the crowd: laugh st(5)=crowd_laugh, murmur st(8,118)=silence, gasp st(10,38)=gasp_crowd,
// laugh st(12,58)=crowd_laugh2, cheer st(13,60)=outro_glide
const shotStarts = SHOTS.filter((s) => !/macro|insert/.test(s.id) && s.a > 4).map((s) => ({ f: s.a - 2, kind: 'whoosh', gain: 0.5 }));
export const CUES = [
  ...shotStarts,
  { f: TAP, kind: 'clang' }, { f: TAP, kind: 'sparks' }, { f: TAP + 12, kind: 'ring', gain: 0.3 },
  { f: st(5, 6), kind: 'laugh', n: 7, gain: 1.1 }, { f: st(5, 6) + 30, kind: 'laugh', n: 4, gain: 0.7 },
  { f: st(8, 118) + 4, kind: 'murmur', d: 2.6, gain: 0.8 },
  { f: SHOVE, kind: 'pop' }, { f: SHOVE + 10, kind: 'thud' }, { f: SHOVE + 20, kind: 'rumble', d: 2.4 },
  ...[SHOVE + 28, SHOVE + 42, SHOVE + 56].map((f) => ({ f, kind: 'creak' })),
  { f: st(10, 40), kind: 'gasp', n: 6, gain: 1.2 },
  ...[0, 11, 18].map((d, i) => ({ f: LAND + d, kind: 'ring', gain: [0.9, 0.45, 0.22][i] })), { f: LAND, kind: 'thud', gain: 0.5 },
  { f: st(12, 62), kind: 'laugh', n: 6 },
  { f: EXTRA - 4, kind: 'creak' }, { f: EXTRA + 14, kind: 'thud' }, { f: EXTRA + 14, kind: 'rumble', d: 1.2, gain: 0.7 },
  { f: st(13, 64), kind: 'cheer', n: 7, gain: 1.0 }, { f: EXTRA + 30, kind: 'chime' },
];

// ---------- 2D effects, locked to kicks and cues ----------
export const fxAt = (f, T) => {
  const out = [], S = shotAt(f), macro = !!FOCUS[S.id];
  const burst = (f0, len, name, pt, s, arg) => { if (f >= f0 && f < f0 + len) { const t = SL.q((f - f0) / len, 2); out.push(SL.fx(name + t + (arg || ''), (pen) => T[name] && T[name](pen, t, arg), pt, s)); } };
  for (let i = 0; i < 8; i++) {
    const k = (f * 0.006 + i / 8) % 1, col = f >= st(8, 118) + i * 10 ? '#ffd27a' : i % 2 ? '#8fbf5a' : '#fff0b0';
    out.push(SL.fx('mote' + col, (pen) => T.fxMote && T.fxMote(pen, col), [-3.6 + k * 7.2, 3.6 - k * 2.6 + 0.2 * Math.sin(f * 0.07 + i), -1.4 + (i % 3) * 0.5], macro ? 0.04 : 0.11, { roll: f * 0.06 + i }));
  }
  burst(TAP, 12, 'fxImpact', [-0.75, 0.48, 0.64], 0.32); burst(TAP, 20, 'fxSparks', [-0.75, 0.5, 0.7], 0.5); burst(TAP + 1, 24, 'fxDebris', [-0.75, 0.45, 0.7], 0.4);
  burst(TAP + 2, 18, 'fxRing', [-0.7, 0.55, 0.8], 0.9); burst(TAP + 4, 22, 'fxDust', [-0.7, 0.3, 0.8], 0.55);
  burst(TAP + 6, 24, 'fxEmote', [1.55, 2.45, 1.3], 0.45, '!');
  burst(st(3) + 8, 28, 'fxEmote', [-0.1, 1.95, 3.05], 0.34, '?');
  burst(st(5) + 4, 26, 'fxEmote', [1.6, 2.5, 1.3], 0.4, '!');
  burst(SHOVE + 8, 16, 'fxImpact', [-0.95, 1.25, 0.45], 0.4); burst(SHOVE + 2, 30, 'fxDust', [-0.45, 0.14, 0.72], 0.5); burst(SHOVE + 12, 16, 'fxRing', [-0.3, 0.1, 0.7], 0.9);
  burst(SHOVE + 14, 34, 'fxDust', [0.5, 0.15, 0.75], 0.6); burst(SHOVE + 3, 24, 'fxDebris', [-0.5, 0.2, 0.75], 0.45);
  for (const d of [28, 42, 56]) burst(SHOVE + d, 20, 'fxCreak', [-0.5, 0.6, 0.85], 0.7);
  burst(st(10, 40), 30, 'fxShockMarks', [1.9, 2.15, 1.3], 0.8); burst(st(10, 44), 24, 'fxEmote', [1.95, 2.55, 1.3], 0.45, '!');
  burst(LAND, 16, 'fxImpact', [1.6, 0.15, 1.55], 0.4); burst(LAND, 18, 'fxRing', [1.6, 0.08, 1.6], 0.6); burst(LAND, 40, 'fxCrack', [1.6, 0.06, 1.75], 0.45);
  burst(LAND, 22, 'fxSparks', [1.6, 0.2, 1.55], 0.5); burst(LAND + 2, 34, 'fxDust', [1.6, 0.15, 1.6], 0.45);
  burst(EXTRA - 2, 20, 'fxCreak', [-0.5, 0.6, 0.85], 0.7); burst(EXTRA + 14, 40, 'fxDust', [0.7, 0.3, 0.8], 1.4); burst(EXTRA + 14, 22, 'fxDebris', [0.7, 0.3, 0.9], 0.7);
  burst(st(12, 62), 24, 'fxEmote', [-0.1, 1.95, 3.05], 0.34, '!');
  // macro inserts no longer draw a detached torso/limb card: the real sculptor rig (see actorsAt) holds the tools, and its
  // thin black stick arm reaches the prop, so the arm is always connected to a body
  if ((S.id === 'silence' || S.id === 'sculptor_reveal' || S.id === 'shove') && f % 30 < 22) out.push(SL.fx('sweat', (pen) => T.fxDrip && T.fxDrip(pen), [1.92, 2.05 - (f % 30) * 0.012, 1.32], 0.16));
  return out;
};
