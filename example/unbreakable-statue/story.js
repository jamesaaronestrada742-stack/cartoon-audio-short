// "The Unbreakable Statue" — 94.83s (2845f @ 30 FPS — locked to real 93.32s Orus VO + 1.5s tail) 2D-in-3D toon courtyard short
// Self-contained (zero relative imports) so CI prepare imports TOTAL cleanly.
// Uses verified engine/main.js contract:
//   buildScene({ THREE, scene, M, toon, texM, add, box, tbox, uvScale, P, T, customWorld })
//   updateScene(f, S)
//   lightFor(S, f), camAt(f), dofAt(f), worldAt(f), actorsAt(f, T), fxAt(f, T)
// Note: worldAt() returns props: [] — all hero geometry is built in buildScene() with exact groundY = 0.

export const FPS = 30, TOTAL = 2845, GROUND = 0.0;

export const SHOTS = [
  { id: 'intro_sheet',   a: 0   ,    b: 211 ,  light: 'morning' }, // 0.00-7.77s  hidden beneath bright red sheet
  { id: 'unveil',        a: 212 ,  b: 391 ,  light: 'morning' }, // 7.77-14.37s sculptor yanks cloth away
  { id: 'behold',        a: 392 ,  b: 550 ,  light: 'morning' }, // 14.37-20.20s greatest masterpiece
  { id: 'challenge',     a: 551 ,  b: 698 ,  light: 'noon'    }, // 20.20-25.63s find a single crack
  { id: 'guard_march',   a: 699 ,  b: 879 ,  light: 'noon'    }, // 25.63-32.27s guard marches & thumps
  { id: 'sculptor_smug', a: 880 ,  b: 1047, light: 'noon'    }, // 32.27-38.47s not a scratch, grinned wider
  { id: 'merchant_push', a: 1048, b: 1227, light: 'noon'    }, // 38.47-45.07s merchant squints & pushes
  { id: 'crowd_awe',     a: 1228, b: 1386, light: 'noon'    }, // 45.07-50.90s statue refused to budge
  { id: 'apprentice_in', a: 1387, b: 1556, light: 'late'    }, // 50.90-57.13s kicks tiny gray pebble
  { id: 'pebble_roll',   a: 1557, b: 1768, light: 'late'    }, // 57.13-64.90s bounces & wedges under shim
  { id: 'dead_silence',  a: 1769, b: 1867, light: 'late'    }, // 64.90-68.53s one quiet second, nobody moved
  { id: 'click_lean',    a: 1868, b: 2026, light: 'late'    }, // 68.53-74.37s click, creak, leans sideways
  { id: 'crown_fall',    a: 2027, b: 2300, light: 'warm'    }, // 74.37-84.43s wobbles & crown tumbles onto crates
  { id: 'shock_freeze',  a: 2301, b: 2449, light: 'warm'    }, // 84.43-89.90s wide-eyed silence at crooked monument
  { id: 'blink_crown',   a: 2450, b: 2597, light: 'warm'    }, // 89.90-95.33s sculptor blinks at crown
  { id: 'payoff',        a: 2598, b: 2844, light: 'warm'    }, // 95.33-104.70s at least the crown is unbreakable!
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// ---------- lights ----------
export const LIGHTS = {
  morning: {
    az: -36, el: 34, sky: '#9ec5f0', ground: '#c7b89c', hemi: 1.18,
    sun: '#fff0cc', sunI: 2.35, fog: '#c7daf0', fogNear: 45, fogFar: 480,
    skyTop: '#4c86d6', skyHor: '#cde3f7', sunDisc: '#fff7d6', sunSize: 0.0032,
    sat: 1.08, gain: '#fff8ec', waterDeep: '#1d4d73', waterShal: '#4a85a8', glint: '#fff0c8',
    vig: 0.16, shadowExt: 34,
  },
  noon: {
    az: -18, el: 48, sky: '#a8cdf5', ground: '#cfc2a6', hemi: 1.24,
    sun: '#fff6de', sunI: 2.55, fog: '#d2e2f2', fogNear: 52, fogFar: 520,
    skyTop: '#3e7ad1', skyHor: '#d6e8f8', sunDisc: '#fffbe8', sunSize: 0.0034,
    sat: 1.10, gain: '#ffffff', waterDeep: '#1e5078', waterShal: '#4d8bad', glint: '#fff8df',
    vig: 0.14, shadowExt: 34,
  },
  late: {
    az: 28, el: 22, sky: '#d4b8a1', ground: '#9c846b', hemi: 1.08,
    sun: '#ffd89e', sunI: 2.25, fog: '#d4beaa', fogNear: 44, fogFar: 460,
    skyTop: '#4b6ca8', skyHor: '#ebd0b2', sunDisc: '#ffebc2', sunSize: 0.0038,
    sat: 1.06, gain: '#fff2e0', waterDeep: '#193f5c', waterShal: '#3d6f8f', glint: '#ffdfb0',
    vig: 0.20, shadowExt: 32,
  },
  warm: {
    az: 34, el: 18, sky: '#e0a97b', ground: '#8c6d53', hemi: 1.14,
    sun: '#ffc980', sunI: 2.45, fog: '#d9aa82', fogNear: 46, fogFar: 500,
    skyTop: '#3f528a', skyHor: '#f2be8f', sunDisc: '#fff0bd', sunSize: 0.0044,
    sat: 1.14, gain: '#fff0d6', waterDeep: '#1a3a58', waterShal: '#426e8c', glint: '#ffdca1',
    vig: 0.19, shadowExt: 32,
  },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- character positions (all grounded solidly at GROUND = 0.0) ----------
const sculptorPos = (f) => {
  if (f < 212) return [-1.55, GROUND, 0.55];
  if (f < 392) return [lerp(-1.55, -1.35, smooth(ramp(f, 212, 273))), GROUND, 0.55];
  if (f < 2450) return [-1.35, GROUND, 0.55];
  const t = smooth(ramp(f, 2450, 2512));
  return [lerp(-1.35, 1.55, t), GROUND, lerp(0.55, 0.85, t)];
};
const guardPos = (f) => {
  if (f < 699) return [-4.15, GROUND, -0.35];
  if (f < 781) {
    const t = smooth(ramp(f, 699, 781));
    return [lerp(-4.15, -1.05, t), GROUND, lerp(-0.35, 1.18, t)];
  }
  if (f < 1048) return [-1.05, GROUND, 1.18];
  const t = smooth(ramp(f, 1048, 1122));
  return [lerp(-1.05, -2.55, t), GROUND, lerp(1.18, -0.25, t)];
};
const merchantPos = (f) => {
  if (f < 1048) return [3.95, GROUND, -0.15];
  if (f < 1131) {
    const t = smooth(ramp(f, 1048, 1131));
    return [lerp(3.95, 1.15, t), GROUND, lerp(-0.15, 0.92, t)];
  }
  if (f < 1228) return [1.15, GROUND, 0.92];
  const t = smooth(ramp(f, 1228, 1299));
  return [lerp(1.15, 2.05, t), GROUND, lerp(0.92, -0.15, t)];
};
const apprenticePos = (f) => {
  if (f < 1387) return [-4.6, GROUND, 2.05];
  if (f < 1513) {
    const t = smooth(ramp(f, 1387, 1513));
    return [lerp(-4.6, -1.85, t), GROUND, lerp(2.05, 1.72, t)];
  }
  return [-1.85, GROUND, 1.72];
};

// ---------- cameras (unobstructed, full-body 9:16 safe framing!) ----------
const CAMS = {
  intro_sheet: [
    { f: 0,   pos: [2.9, 2.8, 9.2],   look: [0.0, 2.0, -0.1],  fov: 46 },
    { f: 211, pos: [1.8, 2.4, 7.6],   look: [0.0, 2.0, -0.1],  fov: 44 },
  ],
  unveil: [
    { f: 212, pos: [-2.4, 2.1, 6.8],  look: [-0.35, 2.15, 0.0], fov: 44 },
    { f: 391, pos: [-1.5, 2.35, 6.1], look: [-0.25, 2.2, 0.0],  fov: 42 },
  ],
  behold: [
    { f: 392, pos: [0.85, 1.45, 5.9], look: [-0.2, 2.45, 0.0],  fov: 44 },
    { f: 550, pos: [0.25, 1.85, 5.5], look: [-0.2, 2.35, 0.0],  fov: 42 },
  ],
  challenge: [
    { f: 551, pos: [-2.6, 2.35, 6.4], look: [-0.15, 1.9, 0.25], fov: 44 },
    { f: 698, pos: [-2.1, 2.25, 5.8], look: [-0.15, 1.9, 0.25], fov: 42 },
  ],
  guard_march: [
    { f: 699, pos: [1.8, 2.15, 6.9],  look: [-0.95, 1.55, 0.45], fov: 44 },
    { f: 879, pos: [0.8, 2.0, 5.6],   look: [-0.55, 1.6, 0.55],  fov: 42 },
  ],
  sculptor_smug: [
    { f: 879,  pos: [-2.0, 2.25, 5.9], look: [-0.65, 1.85, 0.25], fov: 42 },
    { f: 1047, pos: [-1.4, 2.1, 5.3],  look: [-0.55, 1.9, 0.25],  fov: 40 },
  ],
  merchant_push: [
    { f: 1048, pos: [3.2, 2.2, 6.4],  look: [0.65, 1.65, 0.35], fov: 44 },
    { f: 1227, pos: [2.2, 2.0, 5.4],  look: [0.55, 1.65, 0.35], fov: 42 },
  ],
  crowd_awe: [
    { f: 1228, pos: [0.0, 2.85, 8.8], look: [0.0, 1.95, 0.0],   fov: 46 },
    { f: 1386, pos: [-0.6, 2.7, 8.0], look: [0.0, 1.95, 0.0],   fov: 44 },
  ],
  apprentice_in: [
    { f: 1387, pos: [1.2, 1.6, 6.8],  look: [-1.5, 1.25, 1.35], fov: 44 },
    { f: 1556, pos: [0.2, 1.35, 5.6], look: [-1.35, 1.1, 1.2],  fov: 42 },
  ],
  pebble_roll: [
    { f: 1557, pos: [-2.4, 1.15, 4.4], look: [-0.75, 0.45, 0.65], fov: 40 },
    { f: 1768, pos: [-1.5, 0.95, 3.6], look: [-0.62, 0.35, 0.56], fov: 38 },
  ],
  dead_silence: [
    { f: 1769, pos: [0.0, 2.35, 7.2], look: [0.0, 1.85, 0.1],   fov: 44 },
    { f: 1867, pos: [0.0, 2.32, 7.0], look: [0.0, 1.85, 0.1],   fov: 43 },
  ],
  click_lean: [
    { f: 1868, pos: [1.9, 1.75, 6.2], look: [0.0, 1.95, 0.0],   fov: 44 },
    { f: 2026, pos: [1.6, 2.05, 5.9], look: [0.25, 2.05, 0.0],  fov: 43 },
  ],
  crown_fall: [
    { f: 2027, pos: [-0.2, 2.35, 7.2], look: [1.05, 1.9, 0.0],  fov: 46 },
    { f: 2300, pos: [0.65, 2.15, 6.8], look: [1.65, 1.45, -0.25], fov: 44 },
  ],
  shock_freeze: [
    { f: 2301, pos: [0.1, 2.65, 8.9], look: [0.15, 1.85, 0.15], fov: 46 },
    { f: 2449, pos: [-0.2, 2.6, 8.6], look: [0.15, 1.85, 0.15], fov: 45 },
  ],
  blink_crown: [
    { f: 2450, pos: [0.35, 2.15, 6.2], look: [1.95, 1.35, 0.15], fov: 42 },
    { f: 2597, pos: [0.65, 1.95, 5.6], look: [2.05, 1.25, 0.05], fov: 40 },
  ],
  payoff: [
    { f: 2598, pos: [0.0, 2.35, 7.6], look: [0.05, 1.65, 0.35], fov: 44 },
    { f: 2844, pos: [0.25, 2.85, 9.4], look: [0.05, 1.75, 0.25], fov: 46 },
  ],
};

export function camAt(f) {
  const S = shotAt(f);
  const K = CAMS[S.id] || CAMS.intro_sheet;
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f);
    const a = K[i], b = K[i + 1];
    const t = smooth((f - a.f) / Math.max(1, b.f - a.f));
    c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: 0 };
  }
  // Micro-shake on guard thump (f=915..928)
  if (f >= 831 && f < 843) {
    const d = f - 831, amp = 0.035 * (1 - d / 13);
    c.look = [c.look[0] + (d % 2 ? -amp : amp), c.look[1] + amp * 0.6, c.look[2]];
  }
  // Pedestal click/creak shake (f=2080..2110) and crown crash shake (f=2410..2434)
  if (f >= 1890 && f < 1917) {
    const d = f - 1890, amp = 0.03 * (1 - d / 30);
    c.look = [c.look[0] + Math.sin(d * 1.9) * amp, c.look[1] + Math.cos(d * 1.4) * amp * 0.6, c.look[2]];
  }
  if (f >= 2189 && f < 2211) {
    const d = f - 2189, amp = 0.055 * (1 - d / 24);
    c.look = [c.look[0] + (d % 2 ? -amp : amp), c.look[1] + amp * 0.9, c.look[2]];
  }
  c.flash = (f >= 2189 && f < 2195) ? (1 - (f - 2189) / 6) * 0.28 : 0;
  return c;
}

export const dofAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'pebble_roll') return { focus: 3.4, cinf: 5.8, near: 0.9 };
  if (S.id === 'blink_crown') return { focus: 4.8, cinf: 5.0, near: 1.0 };
  if (S.id === 'behold' || S.id === 'sculptor_smug' || S.id === 'merchant_push') return { focus: 5.6, cinf: 4.6, near: 1.0 };
  return { focus: 7.8, cinf: 3.8, near: 1.1 };
};

// ---------- bespoke courtyard hero props ----------
let _root = null, _pedestalPivot = null, _sheetGroup = null;
let _crownGroup = null, _pebble = null, _shim = null, _frontRope = null;

export function buildScene({ THREE, scene, M, add, tbox }) {
  _root = new THREE.Group();
  _root.name = 'unbreakableStatueWorld';
  scene.add(_root);

  // 1. Stepped cobblestone plinth on solid courtyard ground (y = 0..0.34)
  add(tbox(2.05, 0.16, 2.05, 1.5), M.stone, 0, 0.08, 0, _root);
  add(tbox(1.56, 0.18, 1.56, 1.5), M.stoneMoss, 0, 0.25, 0, _root);

  // Visible wooden shim wedge under the front-left corner of the pedestal!
  _shim = add(tbox(0.28, 0.08, 0.18, 0.8), M.wood, -0.58, 0.38, 0.56, _root);

  // 2. Pivoting pedestal + marble statue group (leans sideways at beat 12!)
  _pedestalPivot = new THREE.Group();
  _pedestalPivot.position.set(0, 0.34, 0);
  _root.add(_pedestalPivot);

  add(tbox(1.18, 0.18, 1.18, 1.2), M.marble, 0, 0.09, 0, _pedestalPivot);
  add(tbox(0.92, 1.10, 0.92, 1.2), M.marble, 0, 0.73, 0, _pedestalPivot);
  add(tbox(1.14, 0.16, 1.14, 1.2), M.marbleTop, 0, 1.36, 0, _pedestalPivot);

  // Heroic gleaming marble statue atop the pedestal (y local 1.44..3.35)
  add(new THREE.CylinderGeometry(0.32, 0.38, 0.95, 12), M.marble, 0, 1.92, 0, _pedestalPivot); // draped robe
  add(new THREE.CylinderGeometry(0.28, 0.30, 0.58, 12), M.marbleTop, 0, 2.66, 0, _pedestalPivot); // torso
  add(new THREE.SphereGeometry(0.26, 14, 12), M.marbleTop, 0, 3.16, 0, _pedestalPivot); // head
  // Heroic raised right arm & lowered left arm
  const rArm = add(new THREE.CylinderGeometry(0.08, 0.09, 0.62, 8), M.marble, 0.34, 2.86, 0.08, _pedestalPivot);
  rArm.rotation.z = -0.65;
  const lArm = add(new THREE.CylinderGeometry(0.08, 0.09, 0.56, 8), M.marble, -0.32, 2.58, 0.05, _pedestalPivot);
  lArm.rotation.z = 0.28;

  // 3. Crimson unveiling sheet (draped over statue f=0..232, whips upward on unveil!)
  _sheetGroup = new THREE.Group();
  add(new THREE.CylinderGeometry(0.46, 0.68, 2.30, 14), M.red, 0, 2.50, 0, _sheetGroup);
  add(new THREE.SphereGeometry(0.48, 12, 10), M.red, 0, 3.60, 0, _sheetGroup);
  _pedestalPivot.add(_sheetGroup);

  // 4. Detachable golden-marble crown (sits atop statue f=0..2260, tumbles onto RIGHT crates!)
  _crownGroup = new THREE.Group();
  add(new THREE.CylinderGeometry(0.27, 0.23, 0.16, 12), M.gold, 0, 0.08, 0, _crownGroup);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    add(new THREE.ConeGeometry(0.07, 0.22, 6), M.gold, Math.cos(a) * 0.21, 0.24, Math.sin(a) * 0.21, _crownGroup);
  }
  _root.add(_crownGroup);

  // 5. Four bronze stanchion posts + velvet red ropes around the base
  const corners = [[-1.55, 1.55], [1.55, 1.55], [1.55, -1.55], [-1.55, -1.55]];
  for (const [cx, cz] of corners) {
    add(new THREE.CylinderGeometry(0.14, 0.18, 0.08, 10), M.bronze, cx, 0.04, cz, _root);
    add(new THREE.CylinderGeometry(0.04, 0.04, 0.92, 8), M.bronze, cx, 0.50, cz, _root);
    add(new THREE.SphereGeometry(0.075, 10, 8), M.gold, cx, 0.98, cz, _root);
  }
  // Ropes (front rope drops when pedestal leans!)
  _frontRope = add(tbox(3.05, 0.06, 0.06, 1.0), M.red, 0, 0.78, 1.55, _root);
  add(tbox(3.05, 0.06, 0.06, 1.0), M.red, 0, 0.78, -1.55, _root);
  add(tbox(0.06, 0.06, 3.05, 1.0), M.red, -1.55, 0.78, 0, _root);
  add(tbox(0.06, 0.06, 3.05, 1.0), M.red, 1.55, 0.78, 0, _root);

  // 6. Sculptor's chisel table on the far LEFT (clear sightline)
  add(tbox(0.92, 0.09, 0.65, 1.0), M.plank, -2.95, 0.78, -0.55, _root);
  for (const sx of [-0.36, 0.36]) for (const sz of [-0.22, 0.22]) {
    add(tbox(0.08, 0.78, 0.08, 1.0), M.beamDark, -2.95 + sx, 0.39, -0.55 + sz, _root);
  }
  add(new THREE.CylinderGeometry(0.08, 0.08, 0.24, 8), M.iron, -2.85, 0.90, -0.52, _root);
  add(tbox(0.05, 0.05, 0.34, 1.0), M.wood, -2.85, 0.85, -0.62, _root);

  // 7. Stacked wooden crates & terracotta urns on the RIGHT (crown landing zone!)
  add(tbox(0.95, 0.82, 0.88, 1.0), M.wood, 2.55, 0.41, -0.25, _root);
  add(tbox(0.72, 0.62, 0.70, 1.0), M.plank, 2.62, 1.13, -0.28, _root);
  add(tbox(0.84, 0.68, 0.76, 1.0), M.wood, 3.28, 0.34, 0.22, _root);
  add(new THREE.CylinderGeometry(0.24, 0.16, 0.56, 10), M.terracotta, 2.15, 0.28, -1.35, _root);

  // 8. Tiny gray pebble that rolls across cobblestones and hits the wooden shim!
  _pebble = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), M.stone);
  _pebble.scale.set(1.25, 0.72, 1.0);
  _pebble.visible = false;
  _root.add(_pebble);
}

export function updateScene(f) {
  if (!_root) return;

  // Crimson sheet whips up & disappears on unveil (f=233..295)
  if (_sheetGroup) {
    if (f < 212) {
      _sheetGroup.visible = true;
      _sheetGroup.position.set(0, 0, 0);
      _sheetGroup.scale.set(1, 1, 1);
    } else if (f < 268) {
      const t = smooth(ramp(f, 212, 268));
      _sheetGroup.visible = true;
      _sheetGroup.position.set(-t * 2.2, t * 4.5, -t * 0.6);
      _sheetGroup.rotation.z = t * 0.85;
      _sheetGroup.scale.setScalar(Math.max(0.05, 1 - t * 0.7));
    } else {
      _sheetGroup.visible = false;
    }
  }

  // Rolling tiny gray pebble (beats 9-10: f=1580..1920)
  if (_pebble) {
    _pebble.visible = f >= 1435;
    if (f >= 1435) {
      const t = smooth(ramp(f, 1435, 1726));
      const bounce = f < 1626 ? Math.abs(Math.sin(t * Math.PI * 3)) * 0.26 * (1 - t * 0.5) : 0;
      _pebble.position.set(lerp(-2.15, -0.72, t), 0.06 + bounce, lerp(1.65, 0.56, t));
      _pebble.rotation.z = -t * 14;
    }
  }

  // Wooden shim slips slightly when pebble strikes (f=1900+)
  if (_shim) {
    const slip = smooth(ramp(f, 1871, 1917));
    _shim.position.set(-0.58 - slip * 0.26, 0.38 - slip * 0.04, 0.56 + slip * 0.14);
  }

  // Pedestal leans sideways + statue wobbles (beats 12-13)
  let tiltZ = 0;
  if (f >= 1899 && f < 2027) {
    tiltZ = -0.14 * smooth(ramp(f, 1899, 2008));
  } else if (f >= 2027 && f < 2144) {
    const w = ramp(f, 2027, 2144);
    tiltZ = -0.14 + Math.sin(w * Math.PI * 3.0) * 0.13 * (1 - w * 0.25);
  } else if (f >= 2144) {
    tiltZ = -0.17;
  }
  if (_pedestalPivot) _pedestalPivot.rotation.z = tiltZ;

  // Front velvet rope drops on beat 12 (f=2120+)
  if (_frontRope) {
    const drop = smooth(ramp(f, 1926, 1958));
    _frontRope.position.y = lerp(0.78, 0.12, drop);
    _frontRope.rotation.z = drop * 0.12;
  }

  // Golden-marble crown: sits on statue head -> tumbles cleanly onto RIGHT crates (f=2320..2410)
  if (_crownGroup) {
    if (f < 2108) {
      // Follow pedestal tilt roughly at statue head height (y ~ 3.74)
      _crownGroup.position.set(-Math.sin(tiltZ) * 3.40, 0.34 + Math.cos(tiltZ) * 3.38, 0);
      _crownGroup.rotation.set(0, 0, tiltZ);
    } else if (f < 2189) {
      const t = ramp(f, 2108, 2189);
      const arc = Math.sin(t * Math.PI) * 0.95;
      _crownGroup.position.set(lerp(0.55, 2.58, t), lerp(3.62, 1.46, t * t) + arc, lerp(0, -0.26, t));
      _crownGroup.rotation.set(t * 2.1, t * 1.4, -t * 4.2);
    } else {
      // Rests neatly on top of the right crates (y = 1.44 + small settle bounce)
      const bt = f < 2208 ? Math.abs(Math.sin(((f - 2189) / 20) * Math.PI)) * 0.14 : 0;
      _crownGroup.position.set(2.58, 1.44 + bt, -0.26);
      _crownGroup.rotation.set(0.08, 0.45, -0.18);
    }
  }
}

// ---------- world state (solid courtyard ground, props: [] avoids fallback cubes!) ----------
export const worldAt = () => ({
  scene: 'courtyard',
  groundY: GROUND,
  keepCustom: true,
  props: [],
});

// ---------- actors (2D bean-head cards grounded squarely at GROUND = 0.0) ----------
const blinkNatural = (f, seed) => {
  const per = 40 + (seed * 17) % 33, ph = (f + seed * 13) % per;
  if (ph < 2) return 0.5;
  if (ph < 4) return 1;
  const dbl = (f + seed * 29) % 211;
  return (dbl >= 12 && dbl < 14) ? 0.5 : (dbl >= 14 && dbl < 16) ? 1 : 0;
};
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const out = [];

  // 1. Master Sculptor (role-accurate stonecutter bib apron + dust + headband + mallet & chisel)
  const [sx, sy, sz] = sculptorPos(f);
  const sWalk = (f >= 212 && f < 273) || (f >= 2450 && f < 2512);
  let sExpr = 'grin';
  if (f >= 392 && f < 699) sExpr = 'smile';
  else if (f >= 879 && f < 1769) sExpr = 'grin';
  else if (f >= 1769 && f < 2027) sExpr = 'nervous';
  else if (f >= 2027 && f < 2450) sExpr = 'shock';
  else if (f >= 2450) sExpr = 'lookDown';
  out.push(R(T, 'sculptor', {
    seed: 31,
    expr: sExpr,
    blink: blinkNatural(f, 31),
    L: f >= 879 && f < 1769 ? 'cross' : (f >= 2027 && f < 2450 ? 'cheek' : 'hang'),
    R: f >= 212 && f < 550 ? 'point' : (f >= 879 && f < 1769 ? 'cross' : 'hang'),
    step: sWalk ? q((f * 0.045) % 1, 2) : 0,
    bob: q(0.006 * Math.sin(f * 0.14), 3),
    facing: 1,
    look: f >= 2450 ? 0.45 : 0.25,
    tilt: f >= 2450 ? 5 : 0,
  }, [sx, sy, sz], { ground: GROUND }));

  // 2. Skeptical Guard (legion with active thump/strike lean!)
  const [gx, gy, gz] = guardPos(f);
  const gWalk = (f >= 699 && f < 781) || (f >= 1048 && f < 1122);
  const gStrike = f >= 813 && f < 854;
  const gExpr = f >= 2027 ? 'shock' : (gStrike ? 'strain' : (f >= 699 && f < 1048 ? 'stubborn' : 'stern'));
  out.push(R(T, 'legion', {
    seed: 14,
    expr: gExpr,
    blink: blinkNatural(f, 14),
    L: 'shield',
    R: gStrike ? (f < 830 ? 'lift' : 'point') : 'spear',
    tilt: gStrike ? (f < 830 ? -5 : 9) : 0,
    step: gWalk ? q((f * 0.05) % 1, 2) : 0,
    bob: q(0.005 * Math.sin(f * 0.16), 3),
    facing: 1,
    look: f >= 2027 ? 0.45 : 0.3,
  }, [gx, gy, gz], { ground: GROUND }));

  // 3. Town Merchant (emerald robe, burgundy cloak, coin pouch, beret, straining push lean!)
  const [mx, my, mz] = merchantPos(f);
  const mWalk = (f >= 1048 && f < 1131) || (f >= 1228 && f < 1299);
  const mPush = f >= 1131 && f < 1228;
  const mExpr = f >= 2598 ? 'laugh' : (f >= 2027 ? 'shock' : (mPush ? 'strain' : (f >= 1048 && f < 1131 ? 'squint' : 'neutral')));
  out.push(R(T, 'merchant', {
    seed: 42,
    expr: mExpr,
    blink: blinkNatural(f, 42),
    L: mPush ? 'reach' : 'hang',
    R: mPush ? 'reach' : (f >= 2598 ? 'belly' : 'hang'),
    tilt: mPush ? -11 : 0,
    noProps: mPush,
    step: mWalk ? q((f * 0.045) % 1, 2) : 0,
    bob: q((mPush ? 0.012 : 0.006) * Math.sin(f * (mPush ? 0.55 : 0.13) + 1), 3),
    facing: -1,
    look: -0.35,
  }, [mx, my, mz], { ground: GROUND }));

  // 4. Sleepy Apprentice (patched apron, cap, broom, genuinely sleepy until the punchline!)
  const [ax, ay, az] = apprenticePos(f);
  const aWalk = f >= 1387 && f < 1513;
  const aExpr = f >= 2598 ? 'smirk' : (f >= 2027 ? 'shock' : 'sleepy');
  out.push(R(T, 'apprentice', {
    seed: 21,
    expr: aExpr,
    blink: f < 2027 ? 0.45 : blinkNatural(f, 21),
    L: f >= 2598 ? 'hip' : 'hang',
    R: f >= 2598 ? 'up' : 'hang',
    wv: q(f * 0.22, 1),
    step: aWalk ? q((f * 0.048) % 1, 2) : 0,
    bob: q(0.007 * Math.sin(f * 0.17 + 0.5), 3),
    facing: 1,
    look: f >= 2027 ? 0.45 : 0.2,
  }, [ax, ay, az], { ground: GROUND }));

  // 5. Lively Courtyard Crowd (spectators reacting along the back rim, clear of the velvet rope)
  const crowd = [
    ['villagerA', -3.6, -2.6, 51, 1],
    ['villagerB', -2.4, -3.1, 52, 1],
    ['noble',     -1.2, -3.5, 53, 0],
    ['scholar',    2.4, -3.2, 54, -1],
    ['civC',       3.7, -2.7, 55, -1],
  ];
  for (const [who, cx, cz, sd, fc] of crowd) {
    const cExpr = f >= 2598 ? 'laugh' : (f >= 2027 ? 'shock' : (f >= 879 && f < 1350 ? 'smile' : 'neutral'));
    out.push(R(T, who, {
      seed: sd,
      expr: cExpr,
      blink: blinkNatural(f, sd),
      L: f >= 2027 && f < 2450 ? 'cheek' : 'hang',
      R: f >= 2598 ? 'wave' : 'hang',
      wv: q(f * 0.2 + sd, 1),
      bob: q(0.004 * Math.sin(f * 0.12 + sd), 3),
      facing: fc,
      look: fc * 0.35,
    }, [cx, 0, cz], { ground: GROUND }));
  }

  return out;
};

// ---------- 2D effects (thump puff & big dust burst when marble crown crashes on crates!) ----------
export const fxAt = (f, T) => {
  const out = [];
  if (f >= 830 && f < 858) {
    const t = q((f - 830) / 30, 2);
    out.push({
      key: 'thump' + t,
      draw: (p) => { p.g.translate(150, 700); p.g.scale(0.65, 0.65); T.fxPuff(p, t); },
      x: -0.58, y: 1.05, z: 0.72, s: 0.7, blob: false, shadow: false, order: 5,
    });
  }
  if (f >= 2189 && f < 2249) {
    const t = q((f - 2189) / 65, 2);
    out.push({
      key: 'dust' + t,
      draw: (p) => { p.g.translate(150, 700); p.g.scale(1.45, 1.45); T.fxPuff(p, t); },
      x: 2.58, y: 1.55, z: -0.15, s: 1.65, blob: false, shadow: false, order: 6,
    });
  }
  return out;
};
