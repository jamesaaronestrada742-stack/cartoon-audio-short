// "The Unbreakable Statue" v3 — Universal Blueprint Edition (36.00s @ 30 FPS, 1080 frames)
// Built strictly to the measured soldier.mp4 reference:
//   - 14 shots (avg 2.57s, min 2.0s, max 3.0s)
//   - FOV span 22.0°–46.0° (24.0° range) + Dutch roll tilts + 4 alternating impact KICKS
//   - 5 solid COLLIDERS (statue_plinth + 4 red velvet rope segments) -> ZERO pass-through
//   - Actor-to-actor spacing strictly >= 0.85m -> ZERO body overlap
//   - Multi-beat physical actions (wind-up -> contact -> recoil) + 3 tight macro prop inserts
//   - Exact VO-visual continuity: rotting wood shim wedged UNDER stone base; crown lands BY sandals

export const FPS = 30;
export const TOTAL = 1080;
export const GROUND = 0;

// Solid physical obstacles in XZ — matches 3D meshes in buildScene() 1:1
export const COLLIDERS = [
  { id: 'statue_plinth', type: 'box', minX: -0.95, maxX: 0.95, minZ: -0.95, maxZ: 0.95 },
  { id: 'rope_front',    type: 'segment', ax: -2.05, az: 1.95, bx: 2.05, bz: 1.95, halfWidth: 0.08 },
  { id: 'rope_back',     type: 'segment', ax: -2.05, az: -1.95, bx: 2.05, bz: -1.95, halfWidth: 0.08 },
  { id: 'rope_left',     type: 'segment', ax: -2.05, az: -1.95, bx: -2.05, bz: 1.95, halfWidth: 0.08 },
  { id: 'rope_right',    type: 'segment', ax: 2.05, az: -1.95, bx: 2.05, bz: 1.95, halfWidth: 0.08 },
];

export const SHOTS = [
  { id: 'hook_wide',        a: 0,    b: 89,   light: 'day' },
  { id: 'statue_hero',      a: 90,   b: 164,  light: 'day' },
  { id: 'crowd_gasp',       a: 165,  b: 239,  light: 'day' },
  { id: 'merchant_boast',   a: 240,  b: 314,  light: 'day' },
  { id: 'sculptor_step',    a: 315,  b: 389,  light: 'day' },
  { id: 'chisel_macro',     a: 390,  b: 464,  light: 'day' },
  { id: 'spark_recoil',     a: 465,  b: 524,  light: 'day' },
  { id: 'shim_reveal_cut',  a: 525,  b: 614,  light: 'golden' },
  { id: 'shim_macro',       a: 615,  b: 704,  light: 'golden' },
  { id: 'crowd_murmur',     a: 705,  b: 764,  light: 'golden' },
  { id: 'sculptor_push',    a: 765,  b: 839,  light: 'golden' },
  { id: 'crown_fall',       a: 840,  b: 914,  light: 'golden' },
  { id: 'crown_macro',      a: 915,  b: 989,  light: 'golden' },
  { id: 'outro_pullback',   a: 990,  b: 1079, light: 'day' },
];

export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const blinkAt = (f, seed) => {
  const per = 38 + (seed * 17) % 31;
  const ph = (f + seed * 13) % per;
  return ph < 2 ? 0.5 : ph < 4 ? 1 : 0;
};

export const LIGHTS = {
  day: {
    az: 138, el: 44, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15,
    sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 60, fogFar: 750,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, vig: 0.2, shadowExt: 22,
  },
  golden: {
    az: 14, el: 12, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0,
    sun: '#ffb46c', sunI: 2.8, fog: '#f0b88c', fogNear: 55, fogFar: 700,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sat: 1.12, vig: 0.26, shadowExt: 20,
  },
};

export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hook_wide') L.shadowExt = lerp(14, 34, smooth(ramp(f, 0, 75)));
  if (S.id === 'shim_macro' || S.id === 'crown_macro' || S.id === 'chisel_macro') L.shadowExt = 10;
  return L;
};

// Every camera hold creeps; FOV spans 22.0°–46.0°; clean 9:16 horizontal margins for all actors
const CAMS = {
  hook_wide:       [{ f: 0,   pos: [0.0, 2.8, 12.8],  look: [0, 1.35, 1.2],   fov: 44 }, { f: 89,  pos: [1.4, 3.9, 13.8],  look: [0, 1.3, 1.0],    fov: 46 }],
  statue_hero:     [{ f: 90,  pos: [1.2, 0.9, 5.8],   look: [0, 2.0, 0],      fov: 34 }, { f: 164, pos: [0.9, 0.8, 5.1],   look: [0, 2.1, 0],      fov: 31 }],
  crowd_gasp:      [{ f: 165, pos: [-0.2, 2.0, 12.6], look: [0, 1.35, 3.1],   fov: 45 }, { f: 239, pos: [0.2, 1.9, 11.8],  look: [0, 1.35, 3.1],   fov: 43 }],
  merchant_boast:  [{ f: 240, pos: [0.7, 1.65, 6.8],  look: [0.85, 1.35, 2.9],fov: 31 }, { f: 314, pos: [0.5, 1.6, 6.2],  look: [0.85, 1.35, 2.9],fov: 28 }],
  sculptor_step:   [{ f: 315, pos: [-0.9, 1.6, 6.6],  look: [-0.85, 1.35, 2.85], fov: 32 }, { f: 389, pos: [-0.75, 1.55, 6.0], look: [-0.85, 1.35, 2.85], fov: 29 }],
  chisel_macro:    [{ f: 390, pos: [0.6, 1.35, 2.35], look: [-0.15, 1.25, 0.65], fov: 26, roll: -2.5 }, { f: 464, pos: [0.46, 1.28, 2.05], look: [-0.15, 1.25, 0.65], fov: 22, roll: -4.2 }],
  spark_recoil:    [{ f: 465, pos: [-0.6, 1.7, 9.6],  look: [0.0, 1.35, 2.85],  fov: 40 }, { f: 524, pos: [-0.4, 1.65, 8.9], look: [0.0, 1.35, 2.85],  fov: 37 }],
  shim_reveal_cut: [{ f: 525, pos: [2.0, 1.9, 6.4],   look: [0, 0.6, 0.8],    fov: 40 }, { f: 614, pos: [1.3, 0.72, 4.0],  look: [0, 0.25, 0.75],  fov: 33 }],
  shim_macro:      [{ f: 615, pos: [0.45, 0.42, 2.15],look: [0.0, 0.14, 0.88],fov: 25, roll: 2.0 }, { f: 704, pos: [0.35, 0.36, 1.92], look: [0.0, 0.14, 0.88], fov: 22, roll: 3.5 }],
  crowd_murmur:    [{ f: 705, pos: [0.0, 2.0, 12.8],  look: [0, 1.35, 3.1],   fov: 45 }, { f: 764, pos: [-0.2, 1.9, 12.0], look: [0, 1.35, 3.1],   fov: 43 }],
  sculptor_push:   [{ f: 765, pos: [-0.8, 1.7, 9.8],  look: [0.0, 1.35, 2.85],  fov: 41 }, { f: 839, pos: [-0.5, 1.65, 9.0], look: [0.0, 1.35, 2.85],  fov: 38 }],
  crown_fall:      [{ f: 840, pos: [0.9, 1.4, 9.8],   look: [0.0, 0.95, 1.8],   fov: 42 }, { f: 914, pos: [0.6, 0.95, 8.8],  look: [0.0, 0.45, 2.0],   fov: 38 }],
  crown_macro:     [{ f: 915, pos: [0.35, 0.56, 4.15],look: [-0.15, 0.18, 2.75], fov: 25, roll: -2.0 }, { f: 989, pos: [0.25, 0.48, 3.85], look: [-0.15, 0.18, 2.75], fov: 22, roll: -3.2 }],
  outro_pullback:  [{ f: 990, pos: [0.2, 2.4, 12.6],  look: [0, 1.3, 1.2],    fov: 44 }, { f: 1079, pos: [-1.0, 4.1, 14.0], look: [0, 1.2, 1.0],   fov: 46 }],
};

// Alternating flip-shakes aligned to physical action & SFX frames
const KICKS = [
  { f: 428, a: 0.055 }, // chisel tap impact
  { f: 468, a: 0.035 }, // mallet recoil
  { f: 805, a: 0.05 },  // gentle shove knock on statue
  { f: 882, a: 0.045 }, // golden crown lands by sandals
];

export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    for (let i = 0; i < K.length - 1; i++) {
      if (f >= K[i].f && f <= K[i + 1].f) {
        const t = smooth((f - K[i].f) / (K[i + 1].f - K[i].f));
        const a = K[i], b = K[i + 1];
        c = {
          pos: lerp3(a.pos, b.pos, t),
          look: lerp3(a.look, b.look, t),
          fov: lerp(a.fov, b.fov, t),
          roll: lerp(a.roll || 0, b.roll || 0, t),
        };
      }
    }
  }
  for (const k of KICKS) {
    const d = f - k.f;
    if (d >= 0 && d < 7) {
      const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7);
      c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2];
      c.roll = (c.roll || 0) + s * 20;
    }
  }
  // Brief golden-shift flash on reveal cut
  c.flash = f >= 525 && f < 529 ? 0.35 * (1 - (f - 525) / 4) : 0;
  return c;
};

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'chisel_macro') return { focus: dist(C.pos, [-0.15, 1.25, 0.65]), cinf: 13 };
  if (S.id === 'shim_macro')   return { focus: dist(C.pos, [0.0, 0.14, 0.88]), cinf: 14 };
  if (S.id === 'crown_macro')  return { focus: dist(C.pos, [-0.15, 0.18, 2.75]), cinf: 14 };
  if (S.id === 'hook_wide' || S.id === 'outro_pullback') return { focus: dist(C.pos, [0, 1.4, 0]), cinf: 0 };
  return { focus: dist(C.pos, [0, 1.35, 2.85]), cinf: 6 };
};

// ---------- Bespoke 3D Courtyard World (matches COLLIDERS 1:1) ----------
let statueGroup = null;
let crownMesh = null;
let shimMesh = null;

export function buildScene({ THREE, scene, M, toon, add, box }) {
  const floorMat  = toon({ color: '#d8ccb4' });
  const wallMat   = toon({ color: '#c4ae8c' });
  const stoneMat  = toon({ color: '#b7b3ab' });
  const plinthMat = toon({ color: '#9c968d' });
  const ropeMat   = toon({ color: '#a82230' });
  const brassMat  = toon({ color: '#d4a644' });
  const woodMat   = toon({ color: '#6b472a' });
  const crownMat  = toon({ color: '#f2c14e' });
  const leafMat   = toon({ color: '#456b3a' });

  // Courtyard tiled floor
  add(box(28, 0.4, 28), floorMat, 0, -0.2, 0);

  // Back Mediterranean colonnade wall & arches (depth behind statue — never a flat brick sheet!)
  add(box(24, 5.2, 0.8), wallMat, 0, 2.6, -6.5);
  for (let x = -8; x <= 8; x += 4) {
    add(new THREE.CylinderGeometry(0.32, 0.36, 4.6, 10), stoneMat, x, 2.3, -5.2);
    add(box(0.9, 0.3, 0.9), stoneMat, x, 4.75, -5.2);
  }
  add(box(18, 0.55, 1.2), stoneMat, 0, 5.15, -5.2);

  // Side cypress trees for silhouette depth
  for (const [cx, cz] of [[-6.5, -4.0], [6.5, -4.0], [-7.5, 1.5], [7.5, 1.5]]) {
    add(new THREE.CylinderGeometry(0.18, 0.24, 1.4, 8), woodMat, cx, 0.7, cz);
    add(new THREE.ConeGeometry(0.85, 3.8, 9), leafMat, cx, 3.1, cz);
  }

  // Stone plinth (matches COLLIDERS.statue_plinth [-0.95..0.95] x [-0.95..0.95])
  add(box(1.85, 0.98, 1.85), plinthMat, 0, 0.57, 0); // raised 0.08m on front edge above shim

  // Rotting wooden shim wedged physically UNDER the front stone base edge
  shimMesh = add(box(0.42, 0.09, 0.24), woodMat, 0, 0.045, 0.86);

  // Statue group pivots from plinth top so shove makes it visibly lean!
  statueGroup = new THREE.Group();
  statueGroup.position.set(0, 1.06, 0);
  scene.add(statueGroup);

  add(box(0.92, 0.95, 0.55), stoneMat, 0, 0.92, 0, statueGroup);                       // torso
  add(new THREE.CylinderGeometry(0.19, 0.21, 0.55, 8), stoneMat, -0.22, 0.28, 0, statueGroup); // left leg
  add(new THREE.CylinderGeometry(0.19, 0.21, 0.55, 8), stoneMat, 0.22, 0.28, 0, statueGroup);  // right leg
  add(new THREE.SphereGeometry(0.28, 12, 10), stoneMat, 0, 1.66, 0, statueGroup);      // head
  add(box(0.24, 0.72, 0.24), stoneMat, -0.58, 0.98, 0.08, statueGroup);                // left arm
  add(box(0.24, 0.72, 0.24), stoneMat, 0.58, 0.98, 0.08, statueGroup);                 // right arm

  // Golden crown (starts on statue head, tumbles cleanly to rest BY sandals after f=882)
  crownMesh = add(new THREE.TorusGeometry(0.24, 0.055, 8, 18), crownMat, 0, 2.86, 0);
  crownMesh.rotation.x = Math.PI / 2;

  // 4 brass stanchion posts + 4 red velvet rope segments (matches COLLIDERS 1:1)
  const corners = [[-2.05, 1.95], [2.05, 1.95], [-2.05, -1.95], [2.05, -1.95]];
  for (const [px, pz] of corners) {
    add(new THREE.CylinderGeometry(0.055, 0.075, 0.96, 10), brassMat, px, 0.48, pz);
    add(new THREE.SphereGeometry(0.085, 10, 8), brassMat, px, 0.99, pz);
  }
  const ropeSegs = [
    { x: 0, z: 1.95, w: 4.1, d: 0.09 },
    { x: 0, z: -1.95, w: 4.1, d: 0.09 },
    { x: -2.05, z: 0, w: 0.09, d: 3.9 },
    { x: 2.05, z: 0, w: 0.09, d: 3.9 },
  ];
  for (const r of ropeSegs) add(box(r.w, 0.08, r.d), ropeMat, r.x, 0.78, r.z);

  // Wooden courtyard crates well outside the rope for visual richness
  add(box(0.7, 0.55, 0.7), woodMat, -3.4, 0.275, -1.2);
  add(box(0.6, 0.45, 0.6), woodMat, 3.6, 0.225, -1.0);
}

export const worldAt = (f) => ({
  scene: 'courtyard',
  groundY: GROUND,
  colliders: COLLIDERS,
  props: [
    { type: 'box', id: 'wood_shim_under_base', x: 0.0, y: 0.045, z: 0.86, w: 0.42, h: 0.09, d: 0.24 },
  ],
  statueLean: f < 805 ? 0 : lerp(0, 0.24, smooth(ramp(f, 805, 865))),
  crownT: f < 840 ? 0 : clamp((f - 840) / 42, 0, 1),
});

export function updateScene(f, W_) {
  if (statueGroup) statueGroup.rotation.x = W_.statueLean || 0;
  if (crownMesh) {
    const t = W_.crownT || 0;
    crownMesh.position.set(
      lerp(0, -0.15, t),
      lerp(2.86, 0.06, t * t),
      lerp(0, 2.75, t)
    );
    crownMesh.rotation.x = Math.PI / 2 + t * 0.45;
  }
}

const R = (T, who, o, pos, extra = {}) => ({
  key: who + JSON.stringify(o),
  draw: (p) => T.romanFront && T.romanFront(p, who, o),
  x: pos[0], y: pos[1], z: pos[2], ground: GROUND, radius: 0.34, ...extra,
});

// ALL actors stand strictly OUTSIDE rope_front (z >= 2.37) and >= 0.85m apart from each other
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const tint = S.light === 'golden' ? '#ffe2c8' : '#ffffff';
  const out = [];

  if (S.id === 'statue_hero' || S.id === 'chisel_macro' || S.id === 'shim_macro') return out;
  if (S.id === 'crown_macro') {
    out.push(R(T, 'merchant', { seed: 2, expr: 'shock', blink: 0, look: -0.4 }, [0.68, GROUND, 2.90], { tint }));
    return out;
  }

  const strike = f >= 418 && f <= 440;
  const push   = f >= 795 && f <= 818;
  const shocked = f >= 840;

  out.push(R(T, 'sculptor', {
    seed: 1,
    expr: strike || push ? 'strain' : shocked ? 'smirk' : 'neutral',
    L: 'chisel',
    R: strike ? 'reach' : 'mallet',
    blink: blinkAt(f, 1),
    bob: q(0.008 * Math.sin(f * 0.12), 3),
  }, [-0.85, GROUND, 2.85], { tint }));

  out.push(R(T, 'merchant', {
    seed: 2,
    expr: shocked ? 'shock' : S.id === 'merchant_boast' ? 'grin' : 'smirk',
    L: S.id === 'merchant_boast' ? 'point' : 'hang',
    R: 'coinBag',
    blink: shocked ? 0 : blinkAt(f, 2),
    bob: q(0.007 * Math.sin((f + 13) * 0.11), 3),
  }, [0.85, GROUND, 2.90], { tint }));

  if (['hook_wide', 'crowd_gasp', 'crowd_murmur', 'outro_pullback'].includes(S.id)) {
    out.push(R(T, 'apprentice', { seed: 3, expr: shocked ? 'shock' : 'neutral', R: 'broom', blink: blinkAt(f, 3) }, [-1.55, GROUND, 3.65], { tint }));
    out.push(R(T, 'villagerA',  { seed: 4, expr: shocked ? 'shock' : 'smile',   blink: blinkAt(f, 4) }, [0.00, GROUND, 3.95], { tint }));
    out.push(R(T, 'villagerB',  { seed: 5, expr: shocked ? 'shock' : 'neutral', L: 'basket', blink: blinkAt(f, 5) }, [1.55, GROUND, 3.65], { tint }));
  }

  return out;
};

export const fxAt = () => [];
