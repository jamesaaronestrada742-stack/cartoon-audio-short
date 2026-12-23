// 15-second multi-scene test: "The Harbor Warning" (street -> coast)
// Synced to exact Gemini TTS (Orus) timing (13.66 s, 410 frames @ 30 fps):
//   0.00- 1.35 s (  0- 40): "Down the cobblestone street,"
//   1.55- 3.42 s ( 46-102): "every lantern flickered out at dusk."
//   4.32- 8.37 s (129-250): "Out on the rocky coast, the red lighthouse swung a beam across dark waves."
//   9.15-13.66 s (274-409): "Two fishermen cheered as their small boat cleared the breakers into calm harbor water."

export const FPS = 30, TOTAL = 410;
export const SHOTS = [
  { id: 'street_lamps', a: 0, b: 128, light: 'dusk' },
  { id: 'lighthouse', a: 129, b: 273, light: 'harbor' },
  { id: 'boat_cheer', a: 274, b: 409, light: 'harbor' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));

// ---------- lights ----------
export const LIGHTS = {
  dusk: {
    az: 20, el: 10, sky: '#7c76b4', ground: '#3e3548', hemi: 0.95,
    sun: '#ff9d5e', sunI: 2.1, fog: '#8c6f91', fogNear: 40, fogFar: 520,
    skyTop: '#2b3266', skyHor: '#d48d7a', sunDisc: '#ffe4a8', sunSize: 0.004,
    sat: 1.08, gain: '#fff0e6', waterDeep: '#1d3654', waterShal: '#3a5f80', glint: '#ffd4a0',
    vig: 0.28, shadowExt: 26,
  },
  harbor: {
    az: -30, el: 8, sky: '#5874a6', ground: '#2a384e', hemi: 0.9,
    sun: '#a8c6f0', sunI: 1.5, fog: '#3a4d6e', fogNear: 55, fogFar: 640,
    skyTop: '#162440', skyHor: '#4a648a', sunDisc: '#dbe8ff', sunSize: 0.0022,
    sat: 1.06, gain: '#eef3ff', waterDeep: '#102840', waterShal: '#285678', glint: '#c8e4ff',
    vig: 0.3, shadowExt: 34,
  },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras ----------
const CAMS = {
  street_lamps: [
    { f: 0, pos: [-18, 2.2, 1.5], look: [8, 2.5, -2.5], fov: 44 },
    { f: 64, pos: [-8, 2.1, 1.2], look: [12, 2.7, -3.2], fov: 42 },
    { f: 128, pos: [-1, 2.0, 0.8], look: [14, 2.9, -4.0], fov: 40 },
  ],
  lighthouse: [
    { f: 129, pos: [-8, 7.5, 28], look: [24, 11.5, -26], fov: 46 },
    { f: 205, pos: [4, 6.2, 18], look: [30, 12.2, -30], fov: 42 },
    { f: 273, pos: [10, 5.4, 12], look: [32, 13.0, -31], fov: 38 },
  ],
  boat_cheer: [
    { f: 274, pos: [-2.8, 2.6, 5.5], look: [0.5, 1.7, -4.5], fov: 44 },
    { f: 345, pos: [-1.4, 2.4, 3.8], look: [1.6, 1.8, -5.0], fov: 40 },
    { f: 409, pos: [0.2, 2.2, 2.6], look: [2.8, 1.9, -5.5], fov: 38 },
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
  c.flash = f >= 129 && f < 133 ? (1 - (f - 129) / 4) * 0.35 : 0;
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'street_lamps') return { focus: 14, cinf: 4 };
  if (S.id === 'lighthouse') return { focus: dist(C.pos, [34, 14, -32]), cinf: 3 };
  return { focus: dist(C.pos, boatPos(f)), cinf: 6 };
};

// ---------- animated boat helper ----------
const boatPos = (f) => {
  const t = ramp(f, 274, 409);
  const x = lerp(-4.5, 2.2, smooth(t));
  const z = lerp(-8.5, -4.2, smooth(t));
  const y = 0.05 + Math.sin(f * 0.14) * 0.08;
  return [x, y, z];
};

// ---------- bespoke 3D hook: lighthouse beam + wooden boat ----------
let _beamPivot = null, _boat = null;
export function buildScene({ THREE, M, toon, add, box, tbox, customWorld }) {
  _beamPivot = new THREE.Group();
  _beamPivot.position.set(34, 18.0, -32);
  customWorld.add(_beamPivot);
  const beamGeo = new THREE.ConeGeometry(7.2, 58, 20, 1, true);
  beamGeo.translate(0, -29, 0);
  beamGeo.rotateZ(-Math.PI / 2);
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#ffe99a', transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, fog: true,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.userData.ndSkip = true;
  _beamPivot.add(beamMesh);
  const core = add(new THREE.SphereGeometry(1.5, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff3b8', fog: false }), 0, 0, 0, _beamPivot, { cast: false });
  core.userData.ndSkip = true;

  _boat = new THREE.Group();
  customWorld.add(_boat);
  add(tbox(4.6, 0.55, 2.0, 1.5), M.wood, 0, 0.25, 0, _boat);
  add(tbox(4.9, 0.32, 0.18, 1.5), M.beam, 0, 0.65, 0.95, _boat);
  add(tbox(4.9, 0.32, 0.18, 1.5), M.beam, 0, 0.65, -0.95, _boat);
  const bow = add(new THREE.ConeGeometry(1.05, 1.4, 4), M.wood, 2.75, 0.38, 0, _boat);
  bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(0.65, 1, 1);
  add(new THREE.CylinderGeometry(0.08, 0.1, 2.6, 8), M.beamDark, 0.6, 1.7, -0.2, _boat);
  const sail = add(new THREE.BoxGeometry(0.1, 1.7, 1.3), M.cream, 0.65, 1.9, 0.45, _boat);
  sail.rotation.y = 0.25;
}

export function updateScene(f, S) {
  const showCoastExtras = S.scene === 'coast';
  if (_beamPivot) {
    _beamPivot.visible = showCoastExtras;
    _beamPivot.rotation.y = -0.8 + (f - 129) * 0.032;
  }
  if (_boat) {
    _boat.visible = showCoastExtras;
    const [bx, by, bz] = boatPos(f);
    _boat.position.set(bx, by, bz);
    _boat.rotation.z = Math.sin(f * 0.11) * 0.05;
    _boat.rotation.x = Math.cos(f * 0.09) * 0.03;
  }
}

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'street_lamps') {
    const props = [];
    [-14.6, -5.1, 4.4, 13.9, 23.4].forEach((lx, i) => {
      const offAt = 46 + i * 14;
      const alive = f < offAt || (f < offAt + 10 && f % 4 < 2);
      if (alive) {
        props.push({ type: 'sphere', x: lx, y: 4.0, z: -4.6, r: 0.42, color: '#ffdf78' });
      }
    });
    return { scene: 'street', groundY: 0, props };
  }
  return { scene: 'coast', groundY: 0, keepCustom: true, props: [] };
};

// ---------- actors (2D bean-head cards) ----------
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'street_lamps') {
    out.push(R(T, 'civA', {
      seed: 14, expr: f > 55 ? 'shock' : 'nervous', look: 0.4, blink: blinkAt(f, 14),
      L: f > 60 ? 'cheek' : 'hang', R: 'hang', facing: 1,
    }, [-2.2, 0.22, -3.1], { ground: 0.22, tint: '#f3d8d0' }));
  } else if (S.id === 'boat_cheer') {
    const [bx, by, bz] = boatPos(f);
    const cheer = q(Math.abs(Math.sin(f * 0.35)) * 0.08, 3);
    out.push(R(T, 'workA', {
      seed: 21, expr: 'laugh', L: 'reach', R: 'reach', bob: cheer, facing: 1, blink: blinkAt(f, 21),
    }, [bx - 0.9, by + 0.52, bz + 0.1], { ground: by + 0.52, s: 0.92, tint: '#dbe8ff' }));
    out.push(R(T, 'workB', {
      seed: 22, expr: 'grin', L: 'reach', R: 'reach', bob: q(Math.abs(Math.sin(f * 0.35 + 1.4)) * 0.08, 3), facing: -1, blink: blinkAt(f, 22),
    }, [bx + 1.1, by + 0.52, bz + 0.15], { ground: by + 0.52, s: 0.92, tint: '#dbe8ff' }));
  }
  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'lighthouse' || S.id === 'boat_cheer') {
    const t = q(((f - 129) * 0.04) % 1, 2);
    out.push({
      key: 'splash' + t,
      draw: (p) => { p.g.translate(0, 120); p.g.scale(0.8, 0.8); T.fxSplash(p, t); },
      x: 18, y: -0.1, z: -20, s: 1.9, blob: false, shadow: false, order: 4,
    });
  }
  return out;
};
