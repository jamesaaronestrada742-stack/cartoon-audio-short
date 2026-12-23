// 13.66-second multi-scene test v2: "The Harbor Warning" (street -> coast)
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
    az: 20, el: 12, sky: '#8a82be', ground: '#4a3d4e', hemi: 1.05,
    sun: '#ffaa6c', sunI: 2.2, fog: '#b5848c', fogNear: 45, fogFar: 540,
    skyTop: '#2e366e', skyHor: '#df947d', sunDisc: '#ffe6ae', sunSize: 0.004,
    sat: 1.1, gain: '#fff2e8', waterDeep: '#1d3654', waterShal: '#3a5f80', glint: '#ffd4a0',
    vig: 0.24, shadowExt: 26,
  },
  harbor: {
    az: -28, el: 12, sky: '#6b8ab8', ground: '#324258', hemi: 1.05,
    sun: '#c2d8f5', sunI: 1.85, fog: '#486084', fogNear: 58, fogFar: 640,
    skyTop: '#1a2c4f', skyHor: '#56729a', sunDisc: '#e4eeff', sunSize: 0.0022,
    sat: 1.08, gain: '#f2f6ff', waterDeep: '#12304c', waterShal: '#2e648a', glint: '#d2ecff',
    vig: 0.26, shadowExt: 38,
  },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- animated boat helper ----------
const boatPos = (f) => {
  const t = ramp(f, 274, 409);
  const x = lerp(-2.2, 1.4, smooth(t));
  const z = lerp(-7.5, -5.4, smooth(t));
  const y = -0.18 + Math.sin(f * 0.14) * 0.06;
  return [x, y, z];
};

// ---------- cameras (tight framing + natural soldier.mp4 glides) ----------
const CAMS = {
  street_lamps: [
    { f: 0, pos: [-11.5, 2.15, 0.9], look: [1.5, 2.45, -4.2], fov: 42 },
    { f: 64, pos: [-6.5, 2.1, 0.7], look: [3.5, 2.6, -4.2], fov: 40 },
    { f: 128, pos: [-2.0, 2.05, 0.5], look: [6.0, 2.75, -4.3], fov: 38 },
  ],
  lighthouse: [
    { f: 129, pos: [-2.0, 8.2, 22.0], look: [32.0, 14.2, -31.0], fov: 42 },
    { f: 205, pos: [6.5, 8.6, 14.5], look: [33.2, 14.8, -31.6], fov: 38 },
    { f: 273, pos: [11.5, 9.2, 9.5], look: [33.8, 15.2, -32.0], fov: 35 },
  ],
  boat_cheer: [
    { f: 274, pos: [-2.2, 2.05, -0.2], look: [-1.8, 1.25, -7.2], fov: 44 },
    { f: 345, pos: [-0.2, 1.95, 0.2], look: [-0.2, 1.3, -6.3], fov: 41 },
    { f: 409, pos: [1.6, 1.9, 0.6], look: [1.3, 1.35, -5.4], fov: 39 },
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
  c.flash = f >= 129 && f < 133 ? (1 - (f - 129) / 4) * 0.3 : 0;
  if (S.id === 'lighthouse') c.shadowAt = [34, 12, -32];
  if (S.id === 'boat_cheer') c.shadowAt = boatPos(f);
  return c;
};

// ---------- lens (cinematic soldier.mp4-style DOF focus separation) ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'street_lamps') return { focus: dist(C.pos, [-1.5, 2.0, -3.5]), cinf: 7, near: 0.8 };
  if (S.id === 'lighthouse') return { focus: dist(C.pos, [34, 15, -32]), cinf: 6, near: 1.0 };
  return { focus: dist(C.pos, boatPos(f)), cinf: 9, near: 0.9 };
};

// ---------- bespoke 3D hook: lighthouse beam + unobstructed wooden fishing boat ----------
let _beamPivot = null, _boat = null;
export function buildScene({ THREE, M, toon, add, box, tbox, customWorld }) {
  // Translucent rotating lighthouse beam emerging cleanly from glass lantern room center (34, 20.0, -32)
  _beamPivot = new THREE.Group();
  _beamPivot.position.set(34, 20.0, -32);
  customWorld.add(_beamPivot);
  const beamGeo = new THREE.ConeGeometry(6.8, 62, 24, 1, true);
  beamGeo.translate(0, -31, 0);
  beamGeo.rotateZ(-Math.PI / 2);
  const beamMat = new THREE.MeshBasicMaterial({
    color: '#ffeda0', transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false, fog: true,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.userData.ndSkip = true;
  _beamPivot.add(beamMesh);

  // Detailed wooden fishing boat with open unobstructed deck (sail shifted behind mast, zero face blocking!)
  _boat = new THREE.Group();
  customWorld.add(_boat);
  // curved dark lower hull + timber deck
  add(tbox(4.8, 0.55, 2.1, 1.4), M.beamDark, 0, 0.25, 0, _boat);
  add(tbox(4.5, 0.14, 1.9, 1.2), M.plank, 0, 0.56, 0, _boat);
  // side gunwales
  add(tbox(5.0, 0.34, 0.16, 1.4), M.wood, 0, 0.72, 0.98, _boat);
  add(tbox(5.0, 0.34, 0.16, 1.4), M.wood, 0, 0.72, -0.98, _boat);
  // pointed wooden bow + stern transom
  const bow = add(new THREE.ConeGeometry(1.12, 1.65, 4), M.wood, 3.0, 0.45, 0, _boat);
  bow.rotation.z = -Math.PI / 2; bow.rotation.x = Math.PI / 4; bow.scale.set(0.68, 1, 1.0);
  add(tbox(0.2, 0.65, 2.1, 1.2), M.wood, -2.4, 0.52, 0, _boat);
  // mast + rigging shifted to the back-center (-z) so BOTH cheering fishermen stand cleanly in front!
  add(new THREE.CylinderGeometry(0.075, 0.1, 3.4, 8), M.beamDark, 0.0, 2.25, -0.82, _boat);
  const boom = add(new THREE.CylinderGeometry(0.045, 0.055, 2.2, 8), M.beam, 0.95, 1.85, -0.82, _boat);
  boom.rotation.z = Math.PI / 2;
  const sailShape = new THREE.Shape();
  sailShape.moveTo(0, 0); sailShape.lineTo(1.85, 0); sailShape.lineTo(0, 2.15); sailShape.closePath();
  const sail = add(new THREE.ExtrudeGeometry(sailShape, { depth: 0.05, bevelEnabled: false }), M.cream, 0.05, 1.88, -0.86, _boat);
  sail.castShadow = false;
}

export function updateScene(f, S) {
  const showCoastExtras = S.scene === 'coast';
  if (_beamPivot) {
    _beamPivot.visible = showCoastExtras;
    _beamPivot.rotation.y = -0.65 + (f - 129) * 0.028;
  }
  if (_boat) {
    _boat.visible = showCoastExtras;
    const [bx, by, bz] = boatPos(f);
    _boat.position.set(bx, by, bz);
    _boat.rotation.z = Math.sin(f * 0.11) * 0.04;
    _boat.rotation.x = Math.cos(f * 0.09) * 0.025;
  }
}

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'street_lamps') {
    // Turn off the built-in iron street lantern bulbs cleanly inside their own cages
    const lanternsAlive = [];
    for (let i = 0; i < 6; i++) {
      const offAt = 48 + i * 12;
      lanternsAlive.push(f < offAt || (f < offAt + 10 && f % 4 < 2));
    }
    return { scene: 'street', groundY: 0, lanternsAlive, props: [] };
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
    }, [-2.0, 0.22, -3.1], { ground: 0.22, tint: '#f3dcd4' }));
  } else if (S.id === 'boat_cheer') {
    const [bx, by, bz] = boatPos(f);
    const cheerL = q(Math.abs(Math.sin(f * 0.35)) * 0.09, 3);
    const cheerR = q(Math.abs(Math.sin(f * 0.35 + 1.4)) * 0.09, 3);
    // Both fishermen stand side-by-side cleanly on the open front deck, zero sail overlap!
    out.push(R(T, 'workA', {
      seed: 21, expr: 'laugh', L: 'reach', R: 'reach', bob: cheerL, facing: 1, blink: blinkAt(f, 21),
    }, [bx - 0.95, by + 0.62, bz + 0.25], { ground: by + 0.62, s: 0.92, tint: '#e4eeff' }));
    out.push(R(T, 'workB', {
      seed: 22, expr: 'grin', L: 'reach', R: 'reach', bob: cheerR, facing: -1, blink: blinkAt(f, 22),
    }, [bx + 0.95, by + 0.62, bz + 0.25], { ground: by + 0.62, s: 0.92, tint: '#e4eeff' }));
  }
  return out;
};

// ---------- 2D effects (splashes seated cleanly on ocean surface!) ----------
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'lighthouse' || S.id === 'boat_cheer') {
    const t = q(((f - 129) * 0.035) % 1, 2);
    out.push({
      key: 'splash' + t,
      draw: (p) => { p.g.translate(0, 120); p.g.scale(0.85, 0.85); T.fxSplash(p, t); },
      x: 11, y: -0.25, z: -12, s: 1.5, blob: false, shadow: false, order: 3,
    });
  }
  return out;
};
