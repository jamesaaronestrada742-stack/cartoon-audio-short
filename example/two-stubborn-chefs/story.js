// 53.77-second VO-locked v2 animation: "The Two Stubborn Chefs" (square -> interior)
// Exact timestamps measured from real Orus voiceover (53.767 s = 1613 frames @ 30 fps):
//   0.0 - 2.4 s (   0-  71): "In the middle of the village square,"
//   2.4 - 4.6 s (  72- 137): "two stubborn chefs made a reckless bet."
//   4.6 - 7.0 s ( 138- 209): "One pot, one humble potato,"
//   7.0 - 9.9 s ( 210- 297): "and one grumpy judge waiting by noon."
//   9.9 -13.6 s ( 298- 407): "Marco laughed and slammed a sack of gold coins onto his counter."
//  13.6 -16.6 s ( 408- 497): "He poured in rare saffron, thick melted butter, and golden oil—"
//  16.6 -19.4 s ( 498- 581): "until his cauldron bubbled like a royal fountain."
//  19.4 -22.0 s ( 582- 659): "Across the cobblestones, Tomas spent nothing."
//  22.0 -26.8 s ( 660- 803): "He waited calmly by the fire, turned the heat down low, listened to the slow hiss,"
//  26.8 -29.5 s ( 804- 884): "and dropped in a single pinch of coarse salt."
//  29.5 -34.8 s ( 885-1043): "Inside the warm hall, Judge Bruno lowered his heavy gavel and tasted Marco's golden bowl first."
//  34.8 -40.4 s (1044-1211): "Rich, loud, and overpowering—Bruno squinted, coughed, and pushed it aside."
//  40.4 -42.7 s (1212-1280): "Then he tried Tomas's simple bowl."
//  42.7 -44.5 s (1281-1334): "Silence filled the hall."
//  44.5 -48.6 s (1335-1457): "Bruno's frown vanished into a grin, and he banged the gavel twice—"
//  48.6 -53.77s (1458-1612): "proving gold can buy spice, but only patience wins flavor."

export const FPS = 30, TOTAL = 1613;
export const SHOTS = [
  { id: 'sq_wide',     a: 0,    b: 71,   light: 'morning' },
  { id: 'sq_chefs',    a: 72,   b: 137,  light: 'morning' },
  { id: 'sq_potato',   a: 138,  b: 209,  light: 'morning' },
  { id: 'sq_judge',    a: 210,  b: 297,  light: 'morning' },
  { id: 'marco_coins', a: 298,  b: 407,  light: 'day' },
  { id: 'marco_pour',  a: 408,  b: 497,  light: 'day' },
  { id: 'marco_boil',  a: 498,  b: 581,  light: 'day' },
  { id: 'tomas_pan',   a: 582,  b: 659,  light: 'day' },
  { id: 'tomas_fire',  a: 660,  b: 803,  light: 'day' },
  { id: 'tomas_salt',  a: 804,  b: 884,  light: 'day' },
  { id: 'hall_wide',   a: 885,  b: 1043, light: 'hall' },
  { id: 'hall_cough',  a: 1044, b: 1211, light: 'hall' },
  { id: 'hall_try2',   a: 1212, b: 1280, light: 'hall' },
  { id: 'hall_quiet',  a: 1281, b: 1334, light: 'hall' },
  { id: 'hall_win',    a: 1335, b: 1457, light: 'hall' },
  { id: 'hall_finale', a: 1458, b: 1612, light: 'sunset' },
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
    az: 36, el: 26, sky: '#9ec4eb', ground: '#6d6254', hemi: 1.15,
    sun: '#ffe3b3', sunI: 2.35, fog: '#d7e2ec', fogNear: 48, fogFar: 560,
    skyTop: '#487bc2', skyHor: '#e8d7be', sunDisc: '#fff3ce', sunSize: 0.004,
    sat: 1.14, gain: '#fffaf0', waterDeep: '#2c6684', waterShal: '#599db4', glint: '#fff2cf',
    vig: 0.2, shadowExt: 28,
  },
  day: {
    az: 28, el: 40, sky: '#a8d0f2', ground: '#786c5c', hemi: 1.18,
    sun: '#fff2d2', sunI: 2.45, fog: '#dce7f0', fogNear: 52, fogFar: 600,
    skyTop: '#3e79c6', skyHor: '#cde0ee', sunDisc: '#fff8de', sunSize: 0.0035,
    sat: 1.15, gain: '#ffffff', waterDeep: '#2c6684', waterShal: '#599db4', glint: '#ffffff',
    vig: 0.18, shadowExt: 24,
  },
  hall: {
    az: -22, el: 28, sky: '#c4a886', ground: '#4f3a29', hemi: 1.16,
    sun: '#ffdaa6', sunI: 2.2, fog: '#b59472', fogNear: 38, fogFar: 280,
    skyTop: '#6c533c', skyHor: '#dfbe95', sunDisc: '#ffe9bf', sunSize: 0.003,
    sat: 1.12, gain: '#fff4e3', waterDeep: '#2c6684', waterShal: '#599db4', glint: '#ffe9bf',
    vig: 0.24, shadowExt: 18,
  },
  sunset: {
    az: -36, el: 16, sky: '#b5848c', ground: '#593d35', hemi: 1.14,
    sun: '#ffaa64', sunI: 2.45, fog: '#d99e7d', fogNear: 46, fogFar: 520,
    skyTop: '#3c407c', skyHor: '#f2a979', sunDisc: '#ffe29c', sunSize: 0.006,
    sat: 1.18, gain: '#fff2e4', waterDeep: '#24486a', waterShal: '#547e9e', glint: '#ffd18f',
    vig: 0.22, shadowExt: 22,
  },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- 16 active multi-angle camera setups (never static, never crops actors!) ----------
const CAMS = {
  sq_wide: [
    { f: 0,   pos: [0.0, 3.8, 13.8], look: [0.0, 1.35, -1.2], fov: 46 },
    { f: 71,  pos: [1.6, 2.7, 11.4], look: [0.0, 1.35, -1.2], fov: 44 },
  ],
  sq_chefs: [
    { f: 72,  pos: [-2.8, 2.15, 7.6], look: [-3.4, 1.3, -1.0], fov: 42 },
    { f: 137, pos: [2.8, 2.15, 7.6],  look: [3.4, 1.3, -1.0],  fov: 42 },
  ],
  sq_potato: [
    { f: 138, pos: [2.4, 1.95, 2.3], look: [3.35, 1.08, -1.1], fov: 36 },
    { f: 209, pos: [2.9, 1.75, 1.5], look: [3.35, 1.05, -1.1], fov: 34 },
  ],
  sq_judge: [
    { f: 210, pos: [-0.9, 2.0, 5.2], look: [0.0, 1.48, -1.5], fov: 38 },
    { f: 297, pos: [0.5, 1.92, 4.3], look: [0.0, 1.5, -1.5],  fov: 36 },
  ],
  marco_coins: [
    { f: 298, pos: [-2.2, 2.25, 5.6], look: [-3.9, 1.35, -1.1], fov: 42 },
    { f: 407, pos: [-3.0, 1.88, 3.9], look: [-4.45, 1.28, -1.05], fov: 38 },
  ],
  marco_pour: [
    { f: 408, pos: [-5.1, 2.35, 3.8], look: [-3.95, 1.42, -1.1], fov: 40 },
    { f: 497, pos: [-4.6, 2.05, 3.2], look: [-3.95, 1.45, -1.1], fov: 37 },
  ],
  marco_boil: [
    { f: 498, pos: [-3.2, 2.2, 3.1],  look: [-4.0, 1.68, -1.1], fov: 38 },
    { f: 581, pos: [-2.8, 2.35, 3.9], look: [-3.9, 1.65, -1.1], fov: 40 },
  ],
  tomas_pan: [
    { f: 582, pos: [-0.8, 2.1, 6.2], look: [2.2, 1.35, -1.1], fov: 42 },
    { f: 659, pos: [2.2, 2.05, 5.4], look: [3.85, 1.38, -1.1], fov: 40 },
  ],
  tomas_fire: [
    { f: 660, pos: [4.8, 1.65, 3.6], look: [3.95, 1.32, -1.1], fov: 40 },
    { f: 803, pos: [4.3, 1.85, 3.2], look: [3.95, 1.45, -1.1], fov: 37 },
  ],
  tomas_salt: [
    { f: 804, pos: [3.2, 2.15, 2.8], look: [4.0, 1.62, -1.1], fov: 36 },
    { f: 884, pos: [3.4, 1.98, 2.2], look: [4.0, 1.48, -1.1], fov: 33 },
  ],
  hall_wide: [
    { f: 885,  pos: [0.0, 2.55, 7.6], look: [0.0, 1.45, -1.5], fov: 45 },
    { f: 1043, pos: [-1.1, 2.15, 5.8], look: [-0.2, 1.45, -1.5], fov: 42 },
  ],
  hall_cough: [
    { f: 1044, pos: [-1.6, 2.05, 4.9], look: [-0.3, 1.45, -1.5], fov: 40 },
    { f: 1211, pos: [-0.7, 2.0, 4.2],  look: [-0.5, 1.38, -1.3], fov: 38 },
  ],
  hall_try2: [
    { f: 1212, pos: [1.4, 2.05, 5.0], look: [0.25, 1.42, -1.4], fov: 40 },
    { f: 1280, pos: [0.9, 1.98, 4.4], look: [0.15, 1.45, -1.4], fov: 38 },
  ],
  hall_quiet: [
    { f: 1281, pos: [0.2, 1.92, 3.8], look: [0.0, 1.52, -1.6], fov: 35 },
    { f: 1334, pos: [0.0, 1.88, 3.2], look: [0.0, 1.54, -1.6], fov: 32 },
  ],
  hall_win: [
    { f: 1335, pos: [0.0, 2.05, 4.8], look: [0.1, 1.48, -1.5], fov: 40 },
    { f: 1457, pos: [0.7, 2.15, 5.4], look: [0.3, 1.48, -1.5], fov: 42 },
  ],
  hall_finale: [
    { f: 1458, pos: [0.0, 2.35, 7.2], look: [0.0, 1.45, -1.5], fov: 45 },
    { f: 1612, pos: [1.2, 2.55, 8.2], look: [0.4, 1.45, -1.5], fov: 46 },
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
  // crisp flash only on major scene jump into the warm hall (f 885)
  c.flash = (f >= 885 && f < 889) ? (1 - (f - 885) / 4) * 0.28
          : (f >= 1458 && f < 1461) ? (1 - (f - 1458) / 3) * 0.16 : 0;
  // micro camera punch on coin slam (f 324) and double gavel bang (f 1400, f 1425)
  const shake = (f >= 324 && f < 332) ? Math.sin(f * 2.5) * 0.08
              : (f >= 1398 && f < 1405) ? Math.sin(f * 3.1) * 0.07
              : (f >= 1424 && f < 1431) ? Math.sin(f * 3.1) * 0.07 : 0;
  if (shake) { c.pos = [c.pos[0], c.pos[1] + shake, c.pos[2]]; c.look = [c.look[0], c.look[1] + shake * 0.5, c.look[2]]; }

  if (S.id.startsWith('marco_')) c.shadowAt = [-4.0, 1.0, -1.2];
  else if (S.id.startsWith('tomas_')) c.shadowAt = [4.0, 1.0, -1.2];
  else if (S.id.startsWith('hall_')) c.shadowAt = [0.0, 1.0, -1.4];
  else c.shadowAt = [0.0, 1.0, -1.0];
  return c;
};

// ---------- lens (soldier.mp4-style DOF separation) ----------
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  if (S.id === 'sq_potato') return { focus: dist(C.pos, [3.35, 1.08, -1.1]), cinf: 8.5, near: 1.0 };
  if (S.id === 'tomas_salt') return { focus: dist(C.pos, [4.0, 1.55, -1.1]), cinf: 8.5, near: 0.9 };
  if (S.id === 'hall_quiet') return { focus: dist(C.pos, [0.0, 1.52, -1.6]), cinf: 9.0, near: 0.9 };
  if (S.id.startsWith('marco_')) return { focus: dist(C.pos, [-4.0, 1.38, -1.1]), cinf: 7.0, near: 0.85 };
  if (S.id.startsWith('tomas_')) return { focus: dist(C.pos, [4.0, 1.38, -1.1]), cinf: 7.0, near: 0.85 };
  if (S.id.startsWith('hall_')) return { focus: dist(C.pos, [0.0, 1.45, -1.4]), cinf: 6.5, near: 0.85 };
  return { focus: dist(C.pos, [0.0, 1.35, -1.1]), cinf: 5.0, near: 0.7 };
};

// ---------- bespoke 3D hero props (zero clipping, grounded!) ----------
let _steamM = [], _steamT = [], _bubblesM = [], _salt = [];
let _coinSack = null, _coinStack = null, _saffronJar = null, _oilBottle = null;
let _deskFront = null, _bowlGold = null, _bowlSimple = null, _hallDecor = null, _emberGlow = null;

export function buildScene({ THREE, M, toon, add, tbox, customWorld }) {
  const goldBroth = toon({ color: '#f2b824' });
  const simpleBroth = toon({ color: '#b78958' });
  const potatoMat = toon({ color: '#b98955' });
  const sackMat = toon({ color: '#c4a46a' });
  const spiceRed = toon({ color: '#c93a2b' });
  const oilMat = toon({ color: '#e8b931' });
  const emberMat = new THREE.MeshBasicMaterial({ color: '#ff7b24' });
  const steamGMat = new THREE.MeshBasicMaterial({ color: '#ffe8a8', transparent: true, opacity: 0.42, depthWrite: false });
  const steamWMat = new THREE.MeshBasicMaterial({ color: '#f4f8ff', transparent: true, opacity: 0.42, depthWrite: false });
  const saltMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });

  // Grounded humble potatoes on wooden plates on BOTH stalls
  for (const px of [-3.35, 3.35]) {
    const plate = new THREE.Group();
    plate.position.set(px, 0.96, -1.08);
    plate.name = 'sqExtra';
    customWorld.add(plate);
    add(new THREE.CylinderGeometry(0.26, 0.22, 0.04, 14), M.cream, 0, 0.02, 0, plate);
    const pot = add(new THREE.SphereGeometry(0.14, 12, 10), potatoMat, 0, 0.11, 0, plate);
    pot.scale.set(1.25, 0.8, 0.95);
  }

  // Marco's tied coin sack + flat stacked coins directly on counter (NO floating pill!)
  _coinSack = new THREE.Group();
  _coinSack.position.set(-4.95, 0.95, -1.08);
  customWorld.add(_coinSack);
  const sBody = add(new THREE.SphereGeometry(0.24, 12, 10), sackMat, 0, 0.2, 0, _coinSack);
  sBody.scale.set(1.0, 0.88, 1.0);
  add(new THREE.CylinderGeometry(0.08, 0.12, 0.14, 8), sackMat, 0, 0.39, 0, _coinSack);
  add(new THREE.TorusGeometry(0.1, 0.02, 6, 12), M.red, 0, 0.34, 0, _coinSack).rotation.x = Math.PI / 2;

  _coinStack = new THREE.Group();
  _coinStack.position.set(-4.58, 0.95, -0.98);
  customWorld.add(_coinStack);
  for (let i = 0; i < 6; i++) {
    add(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 14), M.gold, (i % 2) * 0.02, 0.02 + i * 0.038, (i % 3) * 0.015, _coinStack);
  }

  // Saffron jar + golden oil bottle on Marco's counter
  _saffronJar = new THREE.Group();
  _saffronJar.position.set(-3.05, 0.95, -1.3);
  customWorld.add(_saffronJar);
  add(new THREE.CylinderGeometry(0.11, 0.13, 0.28, 10), spiceRed, 0, 0.14, 0, _saffronJar);
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.07, 10), M.gold, 0, 0.31, 0, _saffronJar);

  _oilBottle = new THREE.Group();
  _oilBottle.position.set(-2.78, 0.95, -1.18);
  customWorld.add(_oilBottle);
  add(new THREE.CylinderGeometry(0.09, 0.12, 0.34, 10), oilMat, 0, 0.17, 0, _oilBottle);
  add(new THREE.CylinderGeometry(0.045, 0.06, 0.14, 8), M.wood, 0, 0.4, 0, _oilBottle);

  // Small subtle ember glow tucked right under Tomas's cauldron
  _emberGlow = add(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 10), emberMat, 4.0, 0.96, -1.1, customWorld, { cast: false });
  _emberGlow.userData.ndSkip = true;

  // Properly sized steam puffs rising cleanly above BOTH cauldrons (z = -1.25 so zero awning clipping!)
  for (let i = 0; i < 5; i++) {
    const sm = add(new THREE.SphereGeometry(0.12 + (i % 2) * 0.04, 10, 8), steamGMat, -4.0, 1.55, -1.1, customWorld, { cast: false });
    sm.userData.ndSkip = true; _steamM.push(sm);
    const st = add(new THREE.SphereGeometry(0.09 + (i % 2) * 0.03, 10, 8), steamWMat, 4.0, 1.55, -1.1, customWorld, { cast: false });
    st.userData.ndSkip = true; _steamT.push(st);
  }
  for (let i = 0; i < 6; i++) {
    const b = add(new THREE.SphereGeometry(0.055, 8, 6), goldBroth, -4.0, 1.5, -1.1, customWorld, { cast: false });
    _bubblesM.push(b);
  }
  for (let i = 0; i < 9; i++) {
    const s = add(new THREE.OctahedronGeometry(0.036, 0), saltMat, 4.0, 2.2, -1.1, customWorld, { cast: false });
    s.userData.ndSkip = true; _salt.push(s);
  }

  // Solid wooden front modesty panel for Judge Bruno's hall table (hides legs completely!)
  _deskFront = new THREE.Group();
  customWorld.add(_deskFront);
  add(tbox(4.2, 0.92, 0.14, 1.6), M.wood, 0, 0.46, -0.32, _deskFront);
  add(tbox(4.36, 0.1, 0.24, 1.6), M.beamDark, 0, 0.92, -0.32, _deskFront);

  // Properly scaled soup bowls on hall desk
  _bowlGold = new THREE.Group(); _bowlGold.position.set(-0.78, 0.96, -0.82); customWorld.add(_bowlGold);
  add(new THREE.CylinderGeometry(0.28, 0.18, 0.18, 16), M.cream, 0, 0.09, 0, _bowlGold);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.035, 14), goldBroth, 0, 0.17, 0, _bowlGold, { cast: false });

  _bowlSimple = new THREE.Group(); _bowlSimple.position.set(0.78, 0.96, -0.82); customWorld.add(_bowlSimple);
  add(new THREE.CylinderGeometry(0.28, 0.18, 0.18, 16), M.terracotta, 0, 0.09, 0, _bowlSimple);
  add(new THREE.CylinderGeometry(0.24, 0.24, 0.035, 14), simpleBroth, 0, 0.17, 0, _bowlSimple, { cast: false });

  // Rich interior hall decor (royal banners, wall shelf, glowing candles!)
  _hallDecor = new THREE.Group(); customWorld.add(_hallDecor);
  for (const bx of [-4.6, 4.6]) {
    add(tbox(1.1, 3.6, 0.08, 1), M.red, bx, 4.8, -8.1, _hallDecor, { cast: false });
    add(tbox(1.18, 0.16, 0.12, 1), M.gold, bx, 6.6, -8.08, _hallDecor, { cast: false });
  }
  add(tbox(3.2, 0.12, 0.5, 1), M.beamDark, 0, 2.55, -8.1, _hallDecor);
  for (const cx of [-1.85, 1.85]) {
    add(new THREE.CylinderGeometry(0.06, 0.08, 0.28, 8), M.cream, cx, 1.1, -0.68, _hallDecor);
    const fl = add(new THREE.ConeGeometry(0.045, 0.12, 6), emberMat, cx, 1.3, -0.68, _hallDecor, { cast: false });
    fl.userData.ndSkip = true;
  }
}

export function updateScene(f, S) {
  const inSq = S.scene === 'square';
  const inHall = S.scene === 'interior';

  if (_coinSack) {
    _coinSack.visible = inSq && f >= 324;
    const drop = f >= 324 ? smooth(ramp(f, 324, 342)) : 0;
    _coinSack.position.y = 0.95 + (1 - drop) * 1.1;
  }
  if (_coinStack) {
    _coinStack.visible = inSq && f >= 332;
    const drop = f >= 332 ? smooth(ramp(f, 332, 352)) : 0;
    _coinStack.position.y = 0.95 + (1 - drop) * 0.9;
  }
  if (_saffronJar) _saffronJar.visible = inSq;
  if (_oilBottle) _oilBottle.visible = inSq;
  if (_emberGlow) {
    _emberGlow.visible = inSq;
    const low = f >= 700 ? 0.55 : 0.95;
    _emberGlow.scale.setScalar(low + Math.sin(f * 0.2) * 0.05);
  }
  if (_saffronJar && _saffronJar.parent) {
    _saffronJar.parent.children.forEach((ch) => { if (ch.name === 'sqExtra') ch.visible = inSq; });
  }

  _steamM.forEach((m, i) => {
    m.visible = inSq;
    if (!inSq) return;
    const p = ((f * 0.03 + i * 0.2) % 1);
    const wild = (f >= 498 && f < 582) ? 1.25 : 0.85;
    m.position.set(-4.0 + Math.sin(f * 0.09 + i * 2) * 0.22 * wild, 1.48 + p * 0.88 * wild, -1.05 + Math.cos(f * 0.06 + i) * 0.1);
    m.scale.setScalar((0.7 + p * 0.7) * wild);
  });
  _bubblesM.forEach((b, i) => {
    const active = inSq && f >= 460 && f < 582;
    b.visible = active;
    if (!active) return;
    const t = ((f * 0.085 + i * 0.17) % 1);
    const a = i * 1.15 + f * 0.03;
    b.position.set(-4.0 + Math.cos(a) * t * 0.34, 1.48 + Math.sin(t * Math.PI) * 0.55, -1.08 + Math.sin(a) * t * 0.18);
  });
  _steamT.forEach((m, i) => {
    m.visible = inSq;
    if (!inSq) return;
    const p = ((f * 0.016 + i * 0.2) % 1);
    m.position.set(4.0 + Math.sin(f * 0.04 + i * 1.7) * 0.1, 1.48 + p * 0.72, -1.08);
    m.scale.setScalar(0.55 + p * 0.5);
  });
  _salt.forEach((s, i) => {
    const active = inSq && f >= 808 && f < 882;
    s.visible = active;
    if (!active) return;
    const t = clamp((f - (808 + i * 5)) / 32);
    s.position.set(4.0 + (i - 4) * 0.055, 2.28 - t * 0.85, -1.02);
    s.rotation.set(f * 0.14, f * 0.18, 0);
    s.scale.setScalar(t > 0 && t < 1 ? 1.0 : 0.01);
  });

  if (_deskFront) _deskFront.visible = inHall;
  if (_hallDecor) _hallDecor.visible = inHall;
  if (_bowlGold) {
    _bowlGold.visible = inHall;
    const push = f >= 1150 ? smooth(ramp(f, 1150, 1195)) : 0;
    const sip = (f >= 985 && f < 1038) ? Math.sin(ramp(f, 985, 1038) * Math.PI) * 0.28 : 0;
    _bowlGold.position.set(-0.78 - push * 0.72, 0.96 + sip, -0.82 - push * 0.1);
  }
  if (_bowlSimple) {
    _bowlSimple.visible = inHall;
    const sip2 = (f >= 1222 && f < 1272) ? Math.sin(ramp(f, 1222, 1272) * Math.PI) * 0.28 : 0;
    _bowlSimple.position.set(0.78 - (f >= 1212 ? 0.34 : 0), 0.96 + sip2, -0.82);
  }
}

// ---------- world state & rich declarative props ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  if (S.id.startsWith('hall_')) {
    let swing = 0;
    if (f >= 930 && f < 968) swing = Math.sin(ramp(f, 930, 968) * Math.PI) * 1.15;
    else if (f >= 1396 && f < 1418) swing = Math.sin(ramp(f, 1396, 1418) * Math.PI) * 1.4;
    else if (f >= 1422 && f < 1444) swing = Math.sin(ramp(f, 1422, 1444) * Math.PI) * 1.4;
    return {
      scene: 'interior',
      groundY: 0,
      keepCustom: true,
      props: [
        { type: 'table', x: 0, y: 0, z: -0.98, w: 4.2, d: 1.32, h: 0.9, mat: 'wood' },
        { type: 'bench', x: 0, y: 0, z: -2.05, w: 2.0, d: 0.58, h: 0.48, mat: 'beam' },
        { type: 'gavel', x: 1.25, y: 0.96, z: -0.58, ry: -0.35, s: 0.72, swing },
        { type: 'pot', x: -4.2, y: 0, z: -3.2, plant: true },
        { type: 'pot', x: 4.2, y: 0, z: -3.2, plant: true },
        { type: 'barrel', x: -5.4, y: 0, z: -2.4, s: 0.9 },
        { type: 'crate', x: 5.3, y: 0, z: -2.5, w: 0.9, h: 0.8, d: 0.8 },
      ],
    };
  }

  return {
    scene: 'square',
    groundY: 0,
    keepCustom: true,
    props: [
      { type: 'stall', x: -4.2, y: 0, z: -1.8, w: 3.3, d: 1.7, h: 2.75, mat: 'awningRed' },
      { type: 'cauldron', x: -4.0, y: 0.95, z: -1.12, s: 0.68 },
      { type: 'butter', x: -3.55, y: 0.95, z: -1.42, s: 0.82 },
      { type: 'crate', x: -6.1, y: 0, z: -1.4, w: 0.95, h: 0.82, d: 0.85 },
      { type: 'barrel', x: -6.7, y: 0, z: -0.45 },
      { type: 'pot', x: -2.25, y: 0, z: -2.0, plant: true, s: 0.9 },

      { type: 'stall', x: 4.2, y: 0, z: -1.8, w: 3.3, d: 1.7, h: 2.75, mat: 'awningBlue' },
      { type: 'cauldron', x: 4.0, y: 0.95, z: -1.12, s: 0.68 },
      { type: 'crate', x: 6.0, y: 0, z: -1.4, w: 0.95, h: 0.82, d: 0.85 },
      { type: 'barrel', x: 6.65, y: 0, z: -0.45 },
      { type: 'pot', x: 2.25, y: 0, z: -2.0, plant: true, s: 0.9 },
    ],
  };
};

// ---------- actors (always grounded, valid toon.js expressions!) ----------
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];

  if (S.id.startsWith('hall_')) {
    const cough = S.id === 'hall_cough' && f >= 1090;
    const happy = S.id === 'hall_win' || S.id === 'hall_finale';
    const bang = f >= 1392 && f < 1446;
    const jExpr = S.id === 'hall_wide' ? 'stern'
                : cough ? 'shock'
                : S.id === 'hall_cough' ? 'squint'
                : S.id === 'hall_try2' ? 'neutral'
                : S.id === 'hall_quiet' ? 'neutral'
                : f < 1375 ? 'grin' : 'laugh';
    const jBob = cough ? q(Math.abs(Math.sin(f * 0.5)) * 0.045, 3)
               : happy ? q(Math.abs(Math.sin(f * 0.28)) * 0.05, 3) : 0;
    out.push(R(T, 'toga', {
      seed: 3, expr: jExpr, L: cough ? 'cheek' : happy ? 'reach' : 'hang', R: bang ? 'reach' : happy ? 'reach' : 'hang',
      bob: jBob, facing: 0, blink: blinkAt(f, 3),
    }, [0.0, 0, -1.65]));

    const mExpr = (cough || S.id === 'hall_try2' || S.id === 'hall_quiet') ? 'nervous'
                : happy ? 'shock' : 'grin';
    const tExpr = happy ? 'laugh' : 'smile';
    out.push(R(T, 'workA', {
      seed: 11, expr: mExpr, L: (cough || happy) ? 'cheek' : 'hang', R: 'hang', facing: 1, blink: blinkAt(f, 11),
    }, [-2.65, 0, -1.25]));
    out.push(R(T, 'workB', {
      seed: 24, expr: tExpr, L: happy ? 'reach' : 'hang', R: happy ? 'reach' : 'hang',
      bob: happy ? q(Math.abs(Math.sin(f * 0.34)) * 0.08, 3) : 0, facing: -1, blink: blinkAt(f, 24),
    }, [2.65, 0, -1.25]));
    return out;
  }

  const mLaugh = S.id === 'marco_coins' && f >= 300 && f < 365;
  const mExpr = S.id === 'sq_wide' || S.id === 'sq_chefs' ? 'stubborn'
              : mLaugh ? 'laugh' : (S.id === 'marco_pour' || S.id === 'marco_boil') ? 'grin' : 'stubborn';
  const tSalt = S.id === 'tomas_salt';
  const tExpr = (S.id === 'tomas_fire' || tSalt) ? 'smile' : 'neutral';

  out.push(R(T, 'workA', {
    seed: 11, expr: mExpr, L: (S.id === 'marco_pour' || mLaugh) ? 'reach' : 'hang', R: S.id === 'marco_coins' ? 'reach' : 'hang',
    bob: mLaugh ? q(Math.abs(Math.sin(f * 0.3)) * 0.06, 3) : 0, facing: 1, blink: blinkAt(f, 11),
  }, [-3.15, 0, -0.15]));
  out.push(R(T, 'toga', {
    seed: 3, expr: 'stern', L: 'hang', R: 'hang', facing: 0, blink: blinkAt(f, 3),
  }, [0.0, 0, -1.55]));
  out.push(R(T, 'workB', {
    seed: 24, expr: tExpr, L: 'hang', R: tSalt ? 'reach' : 'hang', facing: -1, blink: blinkAt(f, 24),
  }, [3.15, 0, -0.15]));
  out.push(R(T, 'civA', { seed: 5, expr: 'smile', facing: 1, blink: blinkAt(f, 5) }, [-7.2, 0, -4.6], { s: 0.88 }));
  out.push(R(T, 'civB', { seed: 8, expr: 'neutral', facing: -1, blink: blinkAt(f, 8) }, [7.2, 0, -4.6], { s: 0.88 }));
  return out;
};

// ---------- 2D dust accents synced to coin slam ----------
export const fxAt = (f, T) => {
  const out = [];
  if (f >= 324 && f < 368) {
    const t = q(ramp(f, 324, 368), 2);
    out.push({ key: 'dustC' + t, draw: (p) => T.fxDust(p, t), x: -4.85, y: 0.98, z: -0.92, s: 0.72, blob: false, shadow: false, order: 3 });
  }
  return out;
};
