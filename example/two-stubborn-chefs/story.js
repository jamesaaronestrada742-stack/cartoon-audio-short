// 70-second multi-scene animation: "The Two Stubborn Chefs" (square -> interior -> square)
// Built on locked engine/main.js v2 (soldier.mp4 toon style, distance-matched textures, 48-tap DOF)
//   Shot 1 (   0 -  329,  0-11 s): square   — Hook: Marco vs Tomas face-off, Judge Bruno stern between booths
//   Shot 2 ( 330 -  779, 11-26 s): square   — Marco's flex: gold coins, butter, saffron cauldron bubbling wild
//   Shot 3 ( 780 - 1229, 26-41 s): square   — Tomas's quiet craft: low simmer, slow hiss, single pinch of salt
//   Shot 4 (1230 - 1649, 41-55 s): interior — Judging Taste 1: Bruno lowers gavel, tastes Marco's gold bowl, coughs
//   Shot 5 (1650 - 1949, 55-65 s): interior — Judging Taste 2: silence, grin, double gavel bang!
//   Shot 6 (1950 - 2099, 65-70 s): square   — Sunset finale: village cheers Tomas while Marco stares at empty coins

export const FPS = 30, TOTAL = 2100;
export const SHOTS = [
  { id: 'hook',         a: 0,    b: 329,  light: 'morning' },
  { id: 'marco_flex',   a: 330,  b: 779,  light: 'day' },
  { id: 'tomas_craft',  a: 780,  b: 1229, light: 'day' },
  { id: 'judge_taste1', a: 1230, b: 1649, light: 'hall' },
  { id: 'judge_taste2', a: 1650, b: 1949, light: 'hall' },
  { id: 'finale',       a: 1950, b: 2099, light: 'sunset' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// ---------- lights ----------
export const LIGHTS = {
  morning: {
    az: 35, el: 24, sky: '#9ec4eb', ground: '#6d6254', hemi: 1.15,
    sun: '#ffe3b3', sunI: 2.3, fog: '#d7e2ec', fogNear: 48, fogFar: 560,
    skyTop: '#4a7ec4', skyHor: '#e8d7be', sunDisc: '#fff3ce', sunSize: 0.004,
    sat: 1.12, gain: '#fffaf0', waterDeep: '#2c6684', waterShal: '#599db4', glint: '#fff2cf',
    vig: 0.2, shadowExt: 28,
  },
  day: {
    az: 28, el: 42, sky: '#a8d0f2', ground: '#786c5c', hemi: 1.18,
    sun: '#fff2d2', sunI: 2.45, fog: '#dce7f0', fogNear: 52, fogFar: 600,
    skyTop: '#3e79c6', skyHor: '#cde0ee', sunDisc: '#fff8de', sunSize: 0.0035,
    sat: 1.14, gain: '#ffffff', waterDeep: '#2c6684', waterShal: '#599db4', glint: '#ffffff',
    vig: 0.18, shadowExt: 24,
  },
  hall: {
    az: -20, el: 28, sky: '#bfa88a', ground: '#4f3a29', hemi: 1.12,
    sun: '#ffd8a1', sunI: 2.15, fog: '#b09172', fogNear: 36, fogFar: 260,
    skyTop: '#6c533c', skyHor: '#dfbe95', sunDisc: '#ffe9bf', sunSize: 0.003,
    sat: 1.1, gain: '#fff4e3', waterDeep: '#2c6684', waterShal: '#599db4', glint: '#ffe9bf',
    vig: 0.25, shadowExt: 18,
  },
  sunset: {
    az: -38, el: 13, sky: '#b5848c', ground: '#593d35', hemi: 1.08,
    sun: '#ff9d57', sunI: 2.4, fog: '#d99878', fogNear: 46, fogFar: 520,
    skyTop: '#3c407c', skyHor: '#f2a172', sunDisc: '#ffe29c', sunSize: 0.006,
    sat: 1.16, gain: '#fff0e0', waterDeep: '#24486a', waterShal: '#547e9e', glint: '#ffd18f',
    vig: 0.24, shadowExt: 28,
  },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras (tight framing + natural soldier.mp4 glides) ----------
const CAMS = {
  hook: [
    { f: 0,   pos: [0.0, 3.2, 12.6], look: [0.0, 1.55, -1.0], fov: 44 },
    { f: 165, pos: [-0.8, 2.55, 9.8], look: [0.0, 1.5, -1.2], fov: 42 },
    { f: 329, pos: [0.0, 2.25, 8.2], look: [0.0, 1.45, -1.4], fov: 40 },
  ],
  marco_flex: [
    { f: 330, pos: [-2.6, 2.15, 5.8], look: [-3.9, 1.45, -1.2], fov: 40 },
    { f: 560, pos: [-3.0, 2.0, 4.9],  look: [-4.0, 1.5, -1.2], fov: 38 },
    { f: 779, pos: [-3.4, 2.1, 4.3],  look: [-4.1, 1.55, -1.1], fov: 36 },
  ],
  tomas_craft: [
    { f: 780,  pos: [2.4, 2.1, 5.6],  look: [3.8, 1.45, -1.2], fov: 40 },
    { f: 1020, pos: [3.0, 1.95, 4.7], look: [4.0, 1.5, -1.1], fov: 38 },
    { f: 1229, pos: [3.4, 1.9, 4.1],  look: [4.1, 1.55, -1.1], fov: 35 },
  ],
  judge_taste1: [
    { f: 1230, pos: [0.0, 2.25, 5.9], look: [0.0, 1.45, -1.5], fov: 42 },
    { f: 1440, pos: [-0.8, 2.0, 4.4], look: [-0.3, 1.45, -1.4], fov: 38 },
    { f: 1649, pos: [-1.1, 1.95, 3.8], look: [-0.35, 1.5, -1.3], fov: 36 },
  ],
  judge_taste2: [
    { f: 1650, pos: [0.9, 2.05, 4.6], look: [0.25, 1.5, -1.4], fov: 38 },
    { f: 1810, pos: [0.35, 1.9, 3.6], look: [0.1, 1.52, -1.4], fov: 34 },
    { f: 1949, pos: [0.0, 2.05, 4.5], look: [0.0, 1.48, -1.4], fov: 37 },
  ],
  finale: [
    { f: 1950, pos: [2.6, 2.35, 8.6], look: [2.0, 1.45, -1.0], fov: 43 },
    { f: 2025, pos: [1.0, 2.45, 9.6], look: [1.0, 1.45, -1.0], fov: 44 },
    { f: 2099, pos: [0.0, 2.6, 10.6], look: [0.2, 1.45, -1.0], fov: 45 },
  ],
};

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
        break;
      }
    }
  }
  // crisp 4-frame flashes on square <-> interior scene transitions
  c.flash = (f >= 1230 && f < 1234) ? (1 - (f - 1230) / 4) * 0.28
          : (f >= 1950 && f < 1954) ? (1 - (f - 1950) / 4) * 0.28 : 0;
  if (S.id === 'marco_flex') c.shadowAt = [-4.0, 1.0, -1.2];
  else if (S.id === 'tomas_craft') c.shadowAt = [4.0, 1.0, -1.2];
  else if (S.id === 'judge_taste1' || S.id === 'judge_taste2') c.shadowAt = [0.0, 1.0, -1.4];
  else c.shadowAt = [0.0, 1.0, -1.0];
  return c;
};

// ---------- lens (cinematic soldier.mp4-style DOF focus separation) ----------
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'marco_flex') return { focus: dist(C.pos, [-4.0, 1.4, -1.1]), cinf: 7.5, near: 0.85 };
  if (S.id === 'tomas_craft') return { focus: dist(C.pos, [4.0, 1.4, -1.1]), cinf: 7.5, near: 0.85 };
  if (S.id === 'judge_taste1') return { focus: dist(C.pos, [-0.2, 1.4, -1.2]), cinf: 7.0, near: 0.9 };
  if (S.id === 'judge_taste2') return { focus: dist(C.pos, [0.1, 1.45, -1.3]), cinf: 8.5, near: 0.9 };
  return { focus: dist(C.pos, [0.0, 1.4, -1.0]), cinf: 5.5, near: 0.75 };
};

// ---------- bespoke 3D hook: steaming cauldrons, gold vs simple bowls, salt glint ----------
let _steamMarco = [], _steamTomas = [], _bowlGold = null, _bowlSimple = null, _saltGlints = [], _goldBubbles = [];
export function buildScene({ THREE, M, toon, add, customWorld }) {
  const goldBroth = toon({ color: '#f2b824' });
  const simpleBroth = toon({ color: '#b78958' });
  const steamGoldMat = new THREE.MeshBasicMaterial({ color: '#ffe59c', transparent: true, opacity: 0.55, depthWrite: false });
  const steamWhiteMat = new THREE.MeshBasicMaterial({ color: '#f5f8fc', transparent: true, opacity: 0.52, depthWrite: false });
  const saltMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  // rising steam puffs over Marco's cauldron (-4.0, 1.75, -1.1) and Tomas's cauldron (4.0, 1.75, -1.1)
  for (let i = 0; i < 6; i++) {
    const sm = add(new THREE.SphereGeometry(0.18 + (i % 3) * 0.06, 10, 8), steamGoldMat, -4.0, 1.8, -1.1, customWorld, { cast: false });
    sm.userData.ndSkip = true;
    _steamMarco.push(sm);

    const st = add(new THREE.SphereGeometry(0.13 + (i % 2) * 0.05, 10, 8), steamWhiteMat, 4.0, 1.8, -1.1, customWorld, { cast: false });
    st.userData.ndSkip = true;
    _steamTomas.push(st);
  }

  // bubbling golden oil droplets jumping out of Marco's pot
  for (let i = 0; i < 5; i++) {
    const b = add(new THREE.SphereGeometry(0.08, 8, 6), goldBroth, -4.0, 1.5, -1.1, customWorld, { cast: false });
    _goldBubbles.push(b);
  }

  // salt-sprinkle crystal glints dropping over Tomas's cauldron during line 3
  for (let i = 0; i < 8; i++) {
    const s = add(new THREE.OctahedronGeometry(0.045, 0), saltMat, 4.0, 2.3, -1.1, customWorld, { cast: false });
    s.userData.ndSkip = true;
    _saltGlints.push(s);
  }

  // two hero soup bowls on Judge Bruno's hall table (y = 0.96, z = -0.85)
  _bowlGold = new THREE.Group();
  _bowlGold.position.set(-0.75, 0.96, -0.85);
  customWorld.add(_bowlGold);
  add(new THREE.CylinderGeometry(0.32, 0.2, 0.22, 16), M.cream, 0, 0.11, 0, _bowlGold);
  add(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 14), goldBroth, 0, 0.21, 0, _bowlGold, { cast: false });

  _bowlSimple = new THREE.Group();
  _bowlSimple.position.set(0.75, 0.96, -0.85);
  customWorld.add(_bowlSimple);
  add(new THREE.CylinderGeometry(0.32, 0.2, 0.22, 16), M.terracotta, 0, 0.11, 0, _bowlSimple);
  add(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 14), simpleBroth, 0, 0.21, 0, _bowlSimple, { cast: false });
}

export function updateScene(f, S) {
  const inSquare = S.scene === 'square';
  const inHall = S.scene === 'interior';

  // Marco's big bubbly golden steam
  _steamMarco.forEach((m, i) => {
    m.visible = inSquare;
    if (!inSquare) return;
    const p = ((f * 0.032 + i * 0.17) % 1);
    const wild = (f >= 330 && f < 780) ? 1.35 : 0.9;
    m.position.set(-4.0 + Math.sin(f * 0.08 + i * 2.1) * 0.35 * wild, 1.7 + p * 1.9 * wild, -1.1 + Math.cos(f * 0.07 + i) * 0.2);
    m.scale.setScalar((0.75 + p * 1.2) * wild);
  });

  // Marco's golden fountain bubbles
  _goldBubbles.forEach((b, i) => {
    const active = inSquare && f >= 460 && f < 780;
    b.visible = active;
    if (!active) return;
    const t = ((f * 0.09 + i * 0.2) % 1);
    const ang = i * 1.25 + f * 0.02;
    b.position.set(-4.0 + Math.cos(ang) * t * 0.48, 1.68 + Math.sin(t * Math.PI) * 0.85, -1.1 + Math.sin(ang) * t * 0.32);
  });

  // Tomas's gentle calm steam wisps
  _steamTomas.forEach((m, i) => {
    m.visible = inSquare;
    if (!inSquare) return;
    const p = ((f * 0.016 + i * 0.17) % 1);
    m.position.set(4.0 + Math.sin(f * 0.04 + i * 1.7) * 0.16, 1.68 + p * 1.35, -1.1);
    m.scale.setScalar(0.55 + p * 0.7);
  });

  // salt-sprinkle crystal drop right when VO says "single pinch of coarse salt" (~f 1090 - 1175)
  _saltGlints.forEach((s, i) => {
    const active = inSquare && f >= 1080 && f < 1185;
    s.visible = active;
    if (!active) return;
    const t = clamp((f - (1080 + i * 6)) / 42);
    s.position.set(4.0 + (i - 3.5) * 0.07, 2.55 - t * 0.92, -1.05 + Math.sin(i * 1.9) * 0.08);
    s.rotation.set(f * 0.12, f * 0.16, 0);
    s.scale.setScalar(t > 0 && t < 1 ? 1.0 : 0.01);
  });

  // Hall soup bowls (Marco's pushed aside after Taste 1!)
  if (_bowlGold) {
    _bowlGold.visible = inHall;
    const push = f >= 1560 ? smooth(ramp(f, 1560, 1610)) : 0;
    _bowlGold.position.set(-0.75 - push * 0.75, 0.96, -0.85 - push * 0.15);
  }
  if (_bowlSimple) {
    _bowlSimple.visible = inHall;
    const lift = (f >= 1665 && f < 1735) ? Math.sin(ramp(f, 1665, 1735) * Math.PI) * 0.35 : 0;
    _bowlSimple.position.set(0.75 - (f >= 1650 ? 0.32 : 0), 0.96 + lift, -0.85);
  }
}

// ---------- world state & declarative props ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'judge_taste1' || S.id === 'judge_taste2') {
    // gavel lowers once at start of Taste 1, then bangs twice cleanly on Taste 2 victory!
    let swing = 0;
    if (f >= 1275 && f < 1315) swing = Math.sin(ramp(f, 1275, 1315) * Math.PI) * 1.1;
    else if (f >= 1825 && f < 1852) swing = Math.sin(ramp(f, 1825, 1852) * Math.PI) * 1.35;
    else if (f >= 1862 && f < 1889) swing = Math.sin(ramp(f, 1862, 1889) * Math.PI) * 1.35;
    return {
      scene: 'interior',
      groundY: 0,
      keepCustom: true,
      props: [
        { type: 'table', x: 0, y: 0, z: -1.0, w: 4.2, d: 1.5, h: 0.9, mat: 'wood' },
        { type: 'bench', x: 0, y: 0, z: -2.2, w: 2.0, d: 0.6, h: 0.48, mat: 'beam' },
        { type: 'gavel', x: -0.05, y: 0.96, z: -0.62, ry: 0.25, swing },
        { type: 'pot', x: -4.2, y: 0, z: -3.2, plant: true },
        { type: 'pot', x: 4.2, y: 0, z: -3.2, plant: true },
      ],
    };
  }

  // village square props (Marco red stall left, Tomas blue stall right)
  const props = [
    { type: 'stall', x: -4.2, y: 0, z: -1.8, w: 3.2, d: 1.7, h: 2.55, mat: 'awningRed' },
    { type: 'cauldron', x: -4.0, y: 0.95, z: -1.1, s: 0.72 },
    { type: 'butter', x: -3.25, y: 0.95, z: -1.25, s: 0.9 },
    { type: 'stall', x: 4.2, y: 0, z: -1.8, w: 3.2, d: 1.7, h: 2.55, mat: 'awningBlue' },
    { type: 'cauldron', x: 4.0, y: 0.95, z: -1.1, s: 0.72 },
    { type: 'crate', x: 5.7, y: 0, z: -1.5, w: 0.95, h: 0.85, d: 0.9 },
    { type: 'barrel', x: 6.45, y: 0, z: -0.6 },
  ];

  // Marco's gold coin stack slams onto counter during his flex, stays visible for finale irony
  const coinDrop = f >= 390 ? smooth(ramp(f, 390, 415)) : 0;
  if (f >= 390 && f < 1950) {
    for (let i = 0; i < 4; i++) {
      props.push({ type: 'coin', x: -4.95, y: 0.98 + i * 0.08 + (1 - coinDrop) * 1.2, z: -1.05, s: 0.95 });
    }
  } else if (f >= 1950) {
    // just one lonely leftover coin in finale
    props.push({ type: 'coin', x: -4.95, y: 0.98, z: -1.05, s: 0.85 });
  }
  return { scene: 'square', groundY: 0, keepCustom: true, props };
};

// ---------- actors (2D bean-head cards, valid toon.js expressions only) ----------
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];

  if (S.id === 'hook') {
    out.push(R(T, 'workA', { seed: 11, expr: 'stubborn', L: 'hang', R: 'reach', facing: 1, blink: blinkAt(f, 11) }, [-2.3, 0, -0.3]));
    out.push(R(T, 'toga',  { seed: 3,  expr: 'stern',    L: 'hang', R: 'hang',  facing: 0, blink: blinkAt(f, 3) },  [0.0,  0, -1.6]));
    out.push(R(T, 'workB', { seed: 24, expr: 'neutral',  L: 'hang', R: 'hang',  facing: -1, blink: blinkAt(f, 24) }, [2.3, 0, -0.3]));
    // subtle village onlookers in background
    out.push(R(T, 'civA', { seed: 5, expr: 'smile', facing: 1, blink: blinkAt(f, 5) }, [-6.8, 0, -4.5], { s: 0.92 }));
    out.push(R(T, 'civB', { seed: 8, expr: 'neutral', facing: -1, blink: blinkAt(f, 8) }, [6.8, 0, -4.4], { s: 0.92 }));
  } else if (S.id === 'marco_flex') {
    const laugh = f >= 410 && f < 560;
    const bounce = laugh ? q(Math.abs(Math.sin(f * 0.28)) * 0.06, 3) : 0;
    out.push(R(T, 'workA', {
      seed: 11, expr: laugh ? 'laugh' : 'grin', L: 'reach', R: f > 460 ? 'reach' : 'hang',
      bob: bounce, facing: 1, blink: blinkAt(f, 11),
    }, [-3.4, 0, -0.2]));
  } else if (S.id === 'tomas_craft') {
    const saltPose = f >= 1060 && f < 1185;
    out.push(R(T, 'workB', {
      seed: 24, expr: saltPose ? 'squint' : 'smile', L: 'hang', R: saltPose ? 'reach' : 'hang',
      facing: -1, blink: blinkAt(f, 24),
    }, [3.35, 0, -0.2]));
  } else if (S.id === 'judge_taste1') {
    const cough = f >= 1485;
    const jExpr = f < 1390 ? 'stern' : cough ? 'shock' : 'squint';
    out.push(R(T, 'toga', {
      seed: 3, expr: jExpr, L: cough ? 'cheek' : 'hang', R: 'reach',
      bob: cough ? q(Math.abs(Math.sin(f * 0.45)) * 0.04, 3) : 0, facing: 0, blink: blinkAt(f, 3),
    }, [0.0, 0, -1.7]));
    out.push(R(T, 'workA', {
      seed: 11, expr: cough ? 'nervous' : 'grin', L: cough ? 'cheek' : 'hang', R: 'hang',
      facing: 1, blink: blinkAt(f, 11),
    }, [-2.35, 0, -1.35]));
    out.push(R(T, 'workB', {
      seed: 24, expr: 'neutral', L: 'hang', R: 'hang',
      facing: -1, blink: blinkAt(f, 24),
    }, [2.35, 0, -1.35]));
  } else if (S.id === 'judge_taste2') {
    const happy = f >= 1765;
    const jExpr = f < 1715 ? 'neutral' : happy ? 'laugh' : 'grin';
    const bang = f >= 1820 && f < 1895;
    out.push(R(T, 'toga', {
      seed: 3, expr: jExpr, L: happy ? 'reach' : 'hang', R: bang ? 'reach' : 'hang',
      bob: happy ? q(Math.abs(Math.sin(f * 0.3)) * 0.06, 3) : 0, facing: 0, blink: blinkAt(f, 3),
    }, [0.0, 0, -1.7]));
    out.push(R(T, 'workA', {
      seed: 11, expr: happy ? 'shock' : 'nervous', L: 'cheek', R: 'hang',
      facing: 1, blink: blinkAt(f, 11),
    }, [-2.35, 0, -1.35]));
    out.push(R(T, 'workB', {
      seed: 24, expr: happy ? 'grin' : 'smile', L: happy ? 'reach' : 'hang', R: happy ? 'reach' : 'hang',
      facing: -1, blink: blinkAt(f, 24),
    }, [2.35, 0, -1.35]));
  } else if (S.id === 'finale') {
    const bounceA = q(Math.abs(Math.sin(f * 0.32)) * 0.08, 3);
    const bounceB = q(Math.abs(Math.sin(f * 0.32 + 1.2)) * 0.08, 3);
    out.push(R(T, 'workA', { seed: 11, expr: 'stubborn', L: 'cheek', R: 'hang', facing: 1, blink: blinkAt(f, 11) }, [-3.9, 0, -0.2], { tint: '#ffdcc4' }));
    out.push(R(T, 'workB', { seed: 24, expr: 'laugh', L: 'reach', R: 'reach', bob: bounceA, facing: -1, blink: blinkAt(f, 24) }, [3.1, 0, -0.15], { tint: '#ffe6cb' }));
    out.push(R(T, 'civA',  { seed: 5,  expr: 'laugh', L: 'reach', R: 'reach', bob: bounceB, facing: 1, blink: blinkAt(f, 5) }, [1.5, 0, -0.9], { s: 0.94, tint: '#ffe6cb' }));
    out.push(R(T, 'civB',  { seed: 8,  expr: 'grin',  L: 'reach', R: 'reach', bob: bounceA, facing: -1, blink: blinkAt(f, 8) }, [4.9, 0, -0.9], { s: 0.94, tint: '#ffe6cb' }));
    out.push(R(T, 'toga',  { seed: 3,  expr: 'smile', L: 'hang',  R: 'reach', facing: 0, blink: blinkAt(f, 3) }, [0.0, 0, -2.0], { tint: '#ffe6cb' }));
  }
  return out;
};

// ---------- 2D dust/steam accents ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'marco_flex' && f >= 390 && f < 445) {
    const t = q(ramp(f, 390, 445), 2);
    out.push({ key: 'dustM' + t, draw: (p) => T.fxDust(p, t), x: -4.95, y: 1.0, z: -0.9, s: 0.9, blob: false, shadow: false, order: 3 });
  }
  return out;
};
