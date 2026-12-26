// 22.00-second v3 engine validation short: "The Watchman's Last Match" (fixed v2)
// Self-contained (zero relative imports) so GitHub Actions prepare job imports TOTAL cleanly.
// Uses verified engine/main.js hooks:
//   buildScene({ THREE, scene, M, toon, texM, add, box, tbox, uvScale, P, T, customWorld })
//   updateScene(f, S)
//   lightFor(S, f), camAt(f), dofAt(f), worldAt(f), actorsAt(f, T), fxAt(f, T)
// Note: worldAt returns props: [] — all geometry (wooden pier, pilings, rails, stacked crates,
// barrels, table, brass lantern, rolling fog banks, sky flare, handheld torch) is built cleanly
// in buildScene() with exact grounded coordinates (pier deck top = DECK = 0.90 m above water).

export const FPS = 30, TOTAL = 660, DECK = 0.90;

export const SHOTS = [
  { id: 'pier_walk',    a: 0,   b: 113, light: 'night' }, // 0.0-3.8s "The old watchman stepped onto the dark harbor pier."
  { id: 'storm_fog',    a: 114, b: 203, light: 'night' }, // 3.8-6.8s "A thick storm fog rolled over the water."
  { id: 'lantern_out',  a: 204, b: 305, light: 'dark'  }, // 6.8-10.2s "His last brass lantern sputtered, and went out."
  { id: 'flare_reveal', a: 306, b: 413, light: 'flare' }, // 10.2-13.8s "Suddenly, a bright golden flare lit the sky behind the crates."
  { id: 'apprentice',   a: 414, b: 503, light: 'flare' }, // 13.8-16.8s "The apprentice grinned, waving a glowing torch."
  { id: 'spares_twist', a: 504, b: 659, light: 'warm'  }, // 16.8-22.0s "Relax, he laughed. I brought spares!"
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// ---------- character positions (grounded on DECK = 0.90) ----------
const watchmanPos = (f) => {
  const t = smooth(ramp(f, 0, 108));
  return [lerp(-0.95, 0.55, t), DECK, lerp(-0.15, -0.58, t)];
};
const apprenticePos = (f) => {
  const t = smooth(ramp(f, 296, 336));
  return [lerp(-1.95, -1.25, t), DECK, lerp(-1.55, -0.82, t)];
};

// ---------- lights (verified engine/main.js schema) ----------
export const LIGHTS = {
  night: {
    az: -28, el: 14, sky: '#6b8ab8', ground: '#2c3a4f', hemi: 1.0,
    sun: '#b5d0f2', sunI: 1.85, fog: '#3a5070', fogNear: 40, fogFar: 460,
    skyTop: '#162442', skyHor: '#4a658c', sunDisc: '#ddeaff', sunSize: 0.0022,
    sat: 1.04, gain: '#e8f0ff', waterDeep: '#102840', waterShal: '#285678', glint: '#c4e2ff',
    vig: 0.26, shadowExt: 30,
  },
  dark: {
    az: -22, el: 10, sky: '#3c4c66', ground: '#1d2533', hemi: 0.72,
    sun: '#7d93b5', sunI: 1.05, fog: '#202c40', fogNear: 28, fogFar: 380,
    skyTop: '#0d1526', skyHor: '#26344c', sunDisc: '#a8b8d4', sunSize: 0.0018,
    sat: 0.88, gain: '#ccd8eb', waterDeep: '#0a1829', waterShal: '#1b3550', glint: '#8eb0d4',
    vig: 0.34, shadowExt: 24,
  },
  flare: {
    az: 24, el: 16, sky: '#d49a6a', ground: '#5c4234', hemi: 1.18,
    sun: '#ffd27a', sunI: 2.6, fog: '#c78c5f', fogNear: 46, fogFar: 520,
    skyTop: '#3c2e54', skyHor: '#e8a264', sunDisc: '#fff0bd', sunSize: 0.0042,
    sat: 1.16, gain: '#fff3da', waterDeep: '#1d3c5c', waterShal: '#4c7491', glint: '#ffe1a3',
    vig: 0.20, shadowExt: 28,
  },
  warm: {
    az: 20, el: 15, sky: '#b5947c', ground: '#4e3f35', hemi: 1.14,
    sun: '#ffdfa3', sunI: 2.3, fog: '#ab856e', fogNear: 50, fogFar: 560,
    skyTop: '#2c3558', skyHor: '#d99e77', sunDisc: '#fff2cc', sunSize: 0.0036,
    sat: 1.10, gain: '#fff4e4', waterDeep: '#183754', waterShal: '#3f6a8a', glint: '#ffdfb0',
    vig: 0.20, shadowExt: 30,
  },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras (unobstructed sightlines, grounded pier framing) ----------
const CAMS = {
  pier_walk: [
    { f: 0,   pos: [2.8, 3.0, 6.2],  look: [-0.25, 1.75, -0.45], fov: 44 },
    { f: 113, pos: [2.1, 2.75, 4.9], look: [0.35, 1.75, -0.58],  fov: 40 },
  ],
  storm_fog: [
    { f: 114, pos: [3.2, 3.35, 7.6],  look: [-0.6, 1.8, -3.2], fov: 44 },
    { f: 203, pos: [-2.4, 3.1, 7.0],  look: [0.2, 1.85, -3.2], fov: 42 },
  ],
  // Tight hero shot framing BOTH the watchman AND the brass lantern on the right table!
  lantern_out: [
    { f: 204, pos: [1.05, 2.35, 2.35], look: [0.95, 1.85, -0.68], fov: 36 },
    { f: 305, pos: [0.98, 2.28, 1.95], look: [0.98, 1.82, -0.70], fov: 34 },
  ],
  // Low-angle reveal past the LEFT stacked crates as the golden flare shoots into the sky
  flare_reveal: [
    { f: 306, pos: [0.85, 1.65, 4.4], look: [-1.15, 2.65, -1.6], fov: 44 },
    { f: 413, pos: [0.55, 2.15, 4.0], look: [-1.15, 2.45, -1.15], fov: 40 },
  ],
  // Apprentice waving his real glowing wooden torch
  apprentice: [
    { f: 414, pos: [-0.35, 2.35, 2.75], look: [-1.12, 2.15, -0.82], fov: 36 },
    { f: 503, pos: [-0.55, 2.25, 2.35], look: [-1.10, 2.12, -0.82], fov: 34 },
  ],
  // Warm wide payoff: both characters solidly on wooden pier, crates left, lantern table right
  spares_twist: [
    { f: 504, pos: [0.05, 2.55, 4.6],  look: [-0.2, 1.85, -0.72], fov: 40 },
    { f: 659, pos: [0.35, 2.95, 6.4],  look: [-0.2, 1.85, -0.72], fov: 44 },
  ],
};

export function camAt(f) {
  const S = shotAt(f);
  const K = CAMS[S.id] || CAMS.pier_walk;
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else {
    const i = K.findIndex((k, j) => f >= k.f && f <= K[j + 1].f);
    const a = K[i], b = K[i + 1];
    const t = smooth((f - a.f) / Math.max(1, b.f - a.f));
    c = {
      pos: lerp3(a.pos, b.pos, t),
      look: lerp3(a.look, b.look, t),
      fov: lerp(a.fov, b.fov, t),
      roll: 0,
    };
  }
  if (f >= 306 && f < 316) {
    const d = f - 306;
    const s = (d % 2 ? -1 : 1) * 0.04 * (1 - d / 10);
    c.look = [c.look[0] + s, c.look[1] + s * 0.8, c.look[2]];
  }
  c.flash = (f >= 306 && f < 312) ? (1 - (f - 306) / 6) * 0.55 : 0;
  return c;
}

export const dofAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'lantern_out') return { focus: 3.0, cinf: 6.5, near: 1.0 };
  if (S.id === 'apprentice') return { focus: 3.4, cinf: 6.2, near: 1.0 };
  if (S.id === 'flare_reveal') return { focus: 5.5, cinf: 5.2, near: 1.1 };
  return { focus: 7.5, cinf: 4.5, near: 1.1 };
};

// ---------- bespoke harbor pier, lantern, crates, fog, flare, and torch ----------
let _group = null, _lanternCore = null, _lanternHalo = null;
let _flareGroup = null, _torchGroup = null, _fogBanks = [];

export function buildScene({ THREE, scene, M, add, tbox }) {
  _group = new THREE.Group();
  _group.name = 'watchmanPierWorld';
  scene.add(_group);

  // 1. Real wooden harbor pier deck (top surface EXACTLY at y = DECK = 0.90)
  const pierW = 8.4, pierD = 4.6, deckTh = 0.24;
  add(tbox(pierW, deckTh, pierD, 2.2), M.plank, 0, DECK - deckTh / 2, -0.55, _group);

  // Support beams under the planks
  for (const bz of [-2.45, -1.2, 0.05, 1.3]) {
    add(tbox(pierW + 0.15, 0.22, 0.22, 1.5), M.beamDark, 0, DECK - deckTh - 0.11, bz, _group);
  }
  // 8 stout timber pilings driven deep into ocean water (-0.8 -> above deck along back edge)
  const pilingXs = [-3.9, -1.35, 1.35, 3.9];
  for (const px of pilingXs) {
    // Rear bollards extend above deck
    add(new THREE.CylinderGeometry(0.18, 0.20, 2.55, 10), M.beamDark, px, 0.42, -2.55, _group);
    add(new THREE.CylinderGeometry(0.21, 0.21, 0.08, 10), M.iron, px, 1.62, -2.55, _group);
    // Front pilings under deck
    add(new THREE.CylinderGeometry(0.18, 0.20, 1.65, 10), M.beamDark, px, -0.02, 1.48, _group);
  }
  // Rear wooden safety rail connecting bollards
  add(tbox(pierW - 0.4, 0.10, 0.12, 1.5), M.beam, 0, DECK + 0.62, -2.55, _group);
  add(tbox(pierW - 0.4, 0.08, 0.10, 1.5), M.beam, 0, DECK + 0.30, -2.55, _group);

  // 2. Stacked wooden crates & barrels on the LEFT side (well clear of watchman sightline)
  add(tbox(0.95, 0.85, 0.90, 1.0), M.wood, -2.15, DECK + 0.425, -1.55, _group);
  add(tbox(0.98, 0.09, 0.93, 1.0), M.beamDark, -2.15, DECK + 0.84, -1.55, _group);
  add(tbox(0.76, 0.68, 0.72, 1.0), M.plank, -2.85, DECK + 0.34, -1.35, _group);
  add(tbox(0.66, 0.56, 0.64, 1.0), M.wood, -2.18, DECK + 1.13, -1.56, _group);

  // Iron-banded barrels behind the crates
  for (const [bx, bz] of [[2.55, -1.65], [3.15, -1.15]]) {
    add(new THREE.CylinderGeometry(0.36, 0.33, 0.96, 12), M.wood, bx, DECK + 0.48, bz, _group);
    add(new THREE.CylinderGeometry(0.37, 0.37, 0.06, 12), M.iron, bx, DECK + 0.22, bz, _group);
    add(new THREE.CylinderGeometry(0.37, 0.37, 0.06, 12), M.iron, bx, DECK + 0.74, bz, _group);
  }

  // 3. Watchman's wooden table on the RIGHT side (x = 1.38, z = -0.72) — NEVER blocks characters!
  const tx = 1.38, tz = -0.72, th = 0.76;
  add(tbox(0.96, 0.10, 0.72, 1.0), M.plank, tx, DECK + th, tz, _group);
  for (const sx of [-0.38, 0.38]) for (const sz of [-0.26, 0.26]) {
    add(tbox(0.10, th, 0.10, 1.0), M.beamDark, tx + sx, DECK + th / 2, tz + sz, _group);
  }

  // 4. HERO PROP #1: Brass Harbor Lantern on top of the watchman's table (exact grounded y!)
  const lGroup = new THREE.Group();
  lGroup.position.set(1.28, DECK + th + 0.05, tz);
  _group.add(lGroup);
  add(new THREE.CylinderGeometry(0.17, 0.19, 0.07, 12), M.bronze, 0, 0.035, 0, lGroup);
  add(new THREE.CylinderGeometry(0.16, 0.13, 0.10, 12), M.gold, 0, 0.42, 0, lGroup);
  add(new THREE.ConeGeometry(0.15, 0.12, 12), M.bronze, 0, 0.51, 0, lGroup);
  add(new THREE.TorusGeometry(0.08, 0.016, 8, 16), M.iron, 0, 0.58, 0, lGroup);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    add(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 6), M.iron, Math.cos(a) * 0.13, 0.22, Math.sin(a) * 0.13, lGroup);
  }
  const coreMat = new THREE.MeshBasicMaterial({ color: '#ffcf56' });
  _lanternCore = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.30, 12), coreMat);
  _lanternCore.position.set(0, 0.22, 0);
  _lanternCore.userData.ndSkip = true;
  lGroup.add(_lanternCore);
  const haloMat = new THREE.MeshBasicMaterial({ color: '#ffbe42', transparent: true, opacity: 0.26, depthWrite: false });
  _lanternHalo = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), haloMat);
  _lanternHalo.position.set(0, 0.22, 0);
  _lanternHalo.userData.ndSkip = true;
  lGroup.add(_lanternHalo);

  // 5. HERO PROP #2: Rolling storm fog banks over the water behind the pier
  const fogMat = new THREE.MeshBasicMaterial({ color: '#cad8ea', transparent: true, opacity: 0.46, depthWrite: false });
  _fogBanks = [];
  for (let i = 0; i < 5; i++) {
    const fg = new THREE.Mesh(new THREE.SphereGeometry(1.0, 12, 8), fogMat);
    fg.scale.set(2.8 + (i % 2) * 1.1, 0.65 + (i % 3) * 0.15, 1.3);
    fg.position.set(-8 + i * 3.8, 1.2 + (i % 2) * 0.45, -5.8 - (i % 3) * 1.9);
    fg.userData.ndSkip = true;
    _group.add(fg);
    _fogBanks.push(fg);
  }

  // 6. HERO PROP #3: Rising Golden Flare behind the left crates
  _flareGroup = new THREE.Group();
  _flareGroup.visible = false;
  const flareCore = new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff3a8' }));
  flareCore.userData.ndSkip = true;
  const flareGlow = new THREE.Mesh(new THREE.SphereGeometry(0.95, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffb838', transparent: true, opacity: 0.34, depthWrite: false }));
  flareGlow.userData.ndSkip = true;
  _flareGroup.add(flareCore, flareGlow);
  _group.add(_flareGroup);

  // 7. HERO PROP #4: Real Handheld Glowing Wooden Torch (follows apprentice's right hand!)
  _torchGroup = new THREE.Group();
  _torchGroup.visible = false;
  add(new THREE.CylinderGeometry(0.032, 0.026, 0.52, 8), M.door, 0, -0.22, 0, _torchGroup);
  add(new THREE.CylinderGeometry(0.068, 0.045, 0.12, 8), M.iron, 0, 0.04, 0, _torchGroup);
  const tFlame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.32, 10), new THREE.MeshBasicMaterial({ color: '#ffdd66' }));
  tFlame.position.set(0, 0.22, 0);
  tFlame.userData.ndSkip = true;
  const tHalo = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffa933', transparent: true, opacity: 0.30, depthWrite: false }));
  tHalo.position.set(0, 0.22, 0);
  tHalo.userData.ndSkip = true;
  _torchGroup.add(tFlame, tHalo);
  _group.add(_torchGroup);
}

export function updateScene(f) {
  if (!_group) return;
  // Lantern flickers starting at f220 and goes completely dark at f267
  const on = f < 267 ? (f > 220 ? ((f % 6 < 3) ? 1.0 : 0.22) : 1.0) : 0.0;
  if (_lanternCore) {
    _lanternCore.material.color.set(on > 0.5 ? '#ffcf56' : (on > 0.1 ? '#b07828' : '#3d4452'));
  }
  if (_lanternHalo) {
    _lanternHalo.visible = on > 0.1;
    _lanternHalo.material.opacity = on > 0.5 ? 0.26 + 0.04 * Math.sin(f * 0.45) : 0.09;
  }

  // Rolling storm fog drifts visibly over the ocean water
  const fogBoost = (f >= 114 && f < 204) ? 1.0 : 0.45;
  for (let i = 0; i < _fogBanks.length; i++) {
    const fg = _fogBanks[i];
    fg.position.x = -8.5 + (((i * 3.8) + f * 0.055) % 19);
    fg.material.opacity = fogBoost * (f >= 306 ? 0.18 : 0.52);
  }

  // Golden flare shoots skyward behind the LEFT crates starting at f306
  if (_flareGroup) {
    _flareGroup.visible = f >= 306;
    if (f >= 306) {
      const t = smooth(ramp(f, 306, 370));
      _flareGroup.position.set(-2.15, lerp(DECK + 1.2, DECK + 4.4, t) + 0.08 * Math.sin(f * 0.2), -2.25);
      const pulse = 0.92 + 0.14 * Math.sin(f * 0.35);
      _flareGroup.scale.setScalar(pulse);
    }
  }

  // Handheld torch tracks the apprentice's waving right hand cleanly!
  if (_torchGroup) {
    _torchGroup.visible = f >= 306;
    if (f >= 306) {
      const [ax, ay, az] = apprenticePos(f);
      const wv = Math.sin(f * 0.24);
      _torchGroup.position.set(ax + 0.42 + wv * 0.12, ay + 1.26 + Math.abs(wv) * 0.06, az + 0.12);
      _torchGroup.rotation.z = -0.28 + wv * 0.20;
    }
  }
}

// ---------- world state (keepCustom keeps buildScene pier visible; props: [] avoids wrong fallback cubes!) ----------
export const worldAt = () => ({
  scene: 'coast',
  groundY: DECK,
  keepCustom: true,
  props: [],
});

// ---------- actors (2D bean-head cards grounded squarely on DECK = 0.90) ----------
const blinkNatural = (f, seed) => {
  const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per;
  if (ph < 2) return 0.5;
  if (ph < 4) return 1;
  const dbl = (f + seed * 29) % 197;
  return (dbl >= 12 && dbl < 14) ? 0.5 : (dbl >= 14 && dbl < 16) ? 1 : 0;
};
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const out = [];
  const [wx, wy, wz] = watchmanPos(f);
  const walking = f < 108;
  const wStep = walking ? q((f * 0.048) % 1, 2) : 0;
  let wExpr = 'neutral';
  if (f >= 204 && f < 306) wExpr = 'nervous';
  else if (f >= 306 && f < 450) wExpr = 'shock';
  else if (f >= 450 && f < 520) wExpr = 'squint';
  else if (f >= 520) wExpr = 'smile';

  out.push(R(T, 'old', {
    seed: 12,
    expr: wExpr,
    blink: blinkNatural(f, 12),
    L: f >= 306 && f < 460 ? 'cheek' : 'hang',
    R: (f >= 204 && f < 306) ? 'point' : 'hang',
    step: wStep,
    bob: q(0.006 * Math.sin(f * 0.14), 3),
    facing: f >= 306 ? -1 : 1,
    look: f >= 306 ? -0.45 : (f >= 204 ? 0.55 : 0.25),
  }, [wx, wy, wz], { ground: DECK, tint: f >= 306 ? '#fff2d8' : '#dce8ff' }));

  const [ax, ay, az] = apprenticePos(f);
  const aStep = (f >= 296 && f < 336) ? q(((f - 296) * 0.05) % 1, 2) : 0;
  const aExpr = f < 306 ? 'neutral' : (f >= 504 ? 'laugh' : 'grin');
  const wv = q(f * 0.24, 1);

  out.push(R(T, 'workA', {
    seed: 21,
    expr: aExpr,
    blink: blinkNatural(f, 21),
    L: f >= 504 ? 'hip' : 'hang',
    R: f >= 306 ? 'wave' : 'hang',
    wv,
    step: aStep,
    bob: q(0.008 * Math.sin(f * 0.18 + 1.2), 3),
    facing: 1,
    look: 0.35,
  }, [ax, ay, az], { ground: DECK, tint: f >= 306 ? '#ffebc4' : '#ccd9f2' }));

  return out;
};

// ---------- 2D effects (smoke puff right above snuffed brass lantern!) ----------
export const fxAt = (f, T) => {
  const out = [];
  if (f >= 267 && f < 302) {
    const t = q((f - 267) / 35, 2);
    out.push({
      key: 'snuff' + t,
      draw: (p) => { p.g.translate(150, 700); p.g.scale(0.85, 0.85); T.fxPuff(p, t); },
      x: 1.28, y: DECK + 1.38, z: -0.72, s: 0.65, blob: false, shadow: false, order: 5,
    });
  }
  return out;
};
