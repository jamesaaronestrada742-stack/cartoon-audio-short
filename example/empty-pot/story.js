// Shot plan for "The King's Empty Flowerpot" — 54.60 s, 30 fps, 1638 frames, 2 parallel shards.
// Shard 0 = frames 0-899. Shard 1 = frames 900-1637.
// Cast: locked 2D bean-head builder (T.romanFront, 600x1000, soles y=975) inside painted inked 3D bridge world.
export const FPS = 30, TOTAL = 1638, DECK = 6;

export const SHOTS = [
  { id: 'hook',   a: 0,    b: 119,  light: 'golden' },
  { id: 'edict',  a: 120,  b: 269,  light: 'day' },
  { id: 'rule',   a: 270,  b: 365,  light: 'day' },
  { id: 'rivals', a: 366,  b: 509,  light: 'day' },
  { id: 'milo',   a: 510,  b: 629,  light: 'day' },
  { id: 'water',  a: 630,  b: 779,  light: 'day' },
  { id: 'bare',   a: 780,  b: 899,  light: 'golden' },
  { id: 'judge',  a: 900,  b: 1049, light: 'day' },
  { id: 'laugh',  a: 1050, b: 1109, light: 'day' },
  { id: 'reveal', a: 1110, b: 1289, light: 'night' },
  { id: 'freeze', a: 1290, b: 1379, light: 'night' },
  { id: 'crown',  a: 1380, b: 1637, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const blinkAt = (f, seed) => {
  const per = 38 + (seed * 17) % 31;
  const ph = (f + seed * 13) % per;
  return ph < 2 ? 0.5 : ph < 4 ? 1 : 0;
};
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// ---------- lights ----------
export const LIGHTS = {
  day: {
    az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15,
    sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1,
    waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 18,
  },
  golden: {
    az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0,
    sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035,
    sat: 1.12, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18,
  },
  night: {
    az: 40, el: 22, sky: '#1d2a4a', ground: '#2b3038', hemi: 0.5,
    sun: '#8ea6d8', sunI: 0.9, fog: '#20304a', fogNear: 40, fogFar: 520,
    skyTop: '#0b1430', skyHor: '#2c3d66', sat: 0.9,
    waterDeep: '#14243d', waterShal: '#2d4a6a', glint: '#8fb0e6', vig: 0.4, shadowExt: 12,
  },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras (strict deck action zone x in [-26, -12], z in [-1.4, 1.4]) ----------
const CAMS = {
  hook: [
    { f: 0, pos: [-16.2, 7.2, 3.8], look: [-18.5, 6.7, 0.2], fov: 34 },
    { f: 119, pos: [-17.4, 7.1, 2.9], look: [-18.5, 6.75, 0.2], fov: 28 },
  ],
  edict: [
    { f: 120, pos: [-15.2, 7.6, 5.4], look: [-20.5, 7.2, 0.0], fov: 40 },
    { f: 269, pos: [-16.0, 7.5, 4.8], look: [-19.8, 7.15, 0.1], fov: 37 },
  ],
  rule: [
    { f: 270, pos: [-16.8, 7.7, 4.2], look: [-21.5, 7.45, 0.0], fov: 35 },
    { f: 365, pos: [-17.5, 7.8, 3.9], look: [-21.5, 7.55, 0.0], fov: 32 },
  ],
  rivals: [
    { f: 366, pos: [-11.5, 7.7, 5.4], look: [-15.2, 7.25, -0.2], fov: 40 },
    { f: 509, pos: [-12.2, 7.6, 4.9], look: [-15.5, 7.25, -0.2], fov: 36 },
  ],
  milo: [
    { f: 510, pos: [-16.0, 7.1, 4.0], look: [-18.5, 6.9, 0.4], fov: 34 },
    { f: 629, pos: [-16.8, 7.05, 3.3], look: [-18.5, 6.85, 0.4], fov: 30 },
  ],
  water: [
    { f: 630, pos: [-16.6, 7.0, 3.4], look: [-18.5, 6.75, 0.3], fov: 32 },
    { f: 779, pos: [-17.0, 6.95, 2.9], look: [-18.5, 6.7, 0.3], fov: 28 },
  ],
  bare: [
    { f: 780, pos: [-16.8, 6.95, 2.8], look: [-18.5, 6.65, 0.25], fov: 28 },
    { f: 899, pos: [-16.4, 7.15, 3.4], look: [-18.5, 6.75, 0.3], fov: 30 },
  ],
  judge: [
    { f: 900, pos: [-14.0, 7.7, 6.2], look: [-20.0, 7.15, 0.0], fov: 42 },
    { f: 1049, pos: [-15.8, 7.45, 5.0], look: [-19.4, 7.1, 0.2], fov: 36 },
  ],
  laugh: [
    { f: 1050, pos: [-11.8, 7.4, 4.7], look: [-15.6, 7.2, 0.0], fov: 35 },
    { f: 1109, pos: [-12.3, 7.35, 4.2], look: [-15.9, 7.2, 0.0], fov: 33 },
  ],
  reveal: [
    { f: 1110, pos: [-16.5, 7.55, 4.8], look: [-21.2, 7.35, -0.1], fov: 36 },
    { f: 1289, pos: [-17.8, 7.6, 4.0], look: [-21.5, 7.4, -0.1], fov: 31 },
  ],
  freeze: [
    { f: 1290, pos: [-11.6, 7.6, 5.6], look: [-16.2, 7.15, 0.0], fov: 40 },
    { f: 1379, pos: [-12.4, 7.55, 5.1], look: [-16.5, 7.15, 0.0], fov: 38 },
  ],
  crown: [
    { f: 1380, pos: [-15.4, 7.5, 4.8], look: [-19.4, 7.15, 0.25], fov: 38 },
    { f: 1460, pos: [-16.4, 7.35, 3.8], look: [-19.0, 7.2, 0.3], fov: 32 },
    { f: 1637, pos: [-15.2, 7.6, 5.2], look: [-19.2, 7.25, 0.25], fov: 36 },
  ],
};

// Impact kicks aligned with audio.py reveal sting (1110), freeze hit (1290), and crown sparkle (1445)
const KICKS = [
  { f: 1112, a: 0.06 },
  { f: 1292, a: 0.05 },
  { f: 1445, a: 0.03 },
];

// 6-frame white flashes at major time/shock cuts (366 and 1290)
const FLASHES = [366, 1290];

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
  for (const k of KICKS) {
    const d = f - k.f;
    if (d >= 0 && d < 8) {
      const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 8);
      c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2];
      c.roll = (c.roll || 0) + s * 18;
    }
  }
  let flash = 0;
  for (const fl of FLASHES) {
    const d = f - fl;
    if (d >= 0 && d < 6) flash = Math.max(flash, 1 - d / 6);
  }
  c.flash = flash;
  return c;
};

export const dofAt = (f) => {
  const C = camAt(f);
  return { focus: dist(C.pos, C.look), cinf: 7 };
};

// ---------- world state ----------
export const worldAt = (f) => ({
  collapse: 0,
  banner: 'gone',
  bannerFall: 0,
  old: false,
  braceFall: 0,
  helmet: null,
});

// ---------- cast (2D bean-head cards, locked builder) ----------
const KING = { tunic: '#6a2e7a', toga: '#823b94', cape: '#b03030', beard: '#ece6dc', hair: '#d8d2c8', skin: '#f2c39a', stout: true };
const MILO = { tunic: '#4e7a5c', skin: '#f5c9a0', hair: '#3b281c', stout: false };
const RIVAL1 = { tunic: '#c45a2d', toga: '#d67c3a', skin: '#f3c49d', hair: '#1f1a16', stout: false };
const RIVAL2 = { tunic: '#2d5c8a', dress: '#4d7cb0', skin: '#e8b48e', hair: '#4a2b18', stout: false };

const KING_POS = [-21.5, DECK, -0.1];
const MILO_POS = [-18.5, DECK, 0.4];
const R1_POS = [-15.8, DECK, -0.35];
const R2_POS = [-14.0, DECK, 0.3];

const actor = (T, key, outfit, o, pos, extra = {}, { s = 1 } = {}) => ({
  key: key + JSON.stringify(o) + pos.map((v) => q(v)).join(','),
  x: pos[0], y: pos[1], z: pos[2], ...extra,
  draw: (p) => {
    p.g.save();
    if (s !== 1) { p.g.translate(300, 975); p.g.scale(s, s); p.g.translate(-300, -975); }
    T.romanFront(p, outfit, o);
    p.g.restore();
  },
});

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : (S.light === 'night' ? '#c8d6f0' : '#ffffff');

  const king = (o, pos = KING_POS) =>
    out.push(actor(T, 'king', KING, { seed: 2, blink: blinkAt(f, 2), facing: 1, ...o }, pos, { tint }, { s: 1.08 }));
  const milo = (o, pos = MILO_POS) =>
    out.push(actor(T, 'milo', MILO, { seed: 7, blink: blinkAt(f, 7), facing: 1, ...o }, pos, { tint }, { s: 0.72 }));
  const r1 = (o, pos = R1_POS) =>
    out.push(actor(T, 'r1', RIVAL1, { seed: 11, blink: blinkAt(f, 11), facing: -1, ...o }, pos, { tint }, { s: 0.80 }));
  const r2 = (o, pos = R2_POS) =>
    out.push(actor(T, 'r2', RIVAL2, { seed: 17, blink: blinkAt(f, 17), facing: -1, ...o }, pos, { tint }, { s: 0.78 }));

  switch (S.id) {
    case 'hook':
      milo({ expr: 'nervous', L: 'hang', R: 'hang', look: 0.1 }, [-18.5, DECK, -0.35]);
      break;
    case 'edict':
      king({ expr: 'smile', R: 'reach', look: 0.3 }, KING_POS);
      milo({ expr: 'neutral', L: 'reach', look: -0.4 }, [-18.7, DECK, 0.3]);
      r1({ expr: 'grin', R: 'hip', look: -0.5 }, [-15.8, DECK, -0.35]);
      break;
    case 'rule':
      king({ expr: 'stern', R: 'up', L: 'hip', look: 0.25 }, KING_POS);
      milo({ expr: 'nervous', look: -0.3 }, [-18.6, DECK, 0.3]);
      break;
    case 'rivals':
      r1({ expr: 'grin', R: 'up', L: 'hip', bob: Math.sin(f * 0.12) * 0.15 }, R1_POS);
      r2({ expr: 'laugh', L: 'up', R: 'hip', bob: Math.cos(f * 0.14) * 0.15 }, R2_POS);
      break;
    case 'milo':
      milo({ expr: 'nervous', L: 'cheek', look: 0.25 }, MILO_POS);
      r1({ expr: 'squint', R: 'cross', L: 'cross' }, [-15.6, DECK, -0.6]);
      break;
    case 'water':
      milo({ expr: f < 720 ? 'neutral' : 'nervous', R: 'reach', L: 'hip', look: 0.0, bob: Math.sin(f * 0.1) * 0.08 }, [-18.5, DECK, 0.35]);
      break;
    case 'bare':
      milo({ expr: 'nervous', L: 'hang', R: 'hang', look: 0.0 }, [-18.5, DECK, -0.15]);
      break;
    case 'judge': {
      const t = smooth(ramp(f, 905, 1020));
      const kx = lerp(-13.2, -20.2, t);
      king({ expr: 'stern', L: 'cross', R: 'cross', look: -0.3 }, [kx, DECK, -0.15]);
      milo({ expr: 'nervous', look: 0.3 }, MILO_POS);
      r1({ expr: 'grin', R: 'hip' }, R1_POS);
      r2({ expr: 'smile', L: 'hip' }, R2_POS);
      break;
    }
    case 'laugh':
      r1({ expr: 'laugh', R: 'belly', L: 'point', bob: Math.sin(f * 0.3) * 0.2 }, R1_POS);
      r2({ expr: 'grin', L: 'point', R: 'belly', bob: Math.cos(f * 0.28) * 0.2 }, R2_POS);
      milo({ expr: 'nervous', look: 0.2 }, MILO_POS);
      break;
    case 'reveal':
      king({ expr: 'stern', R: 'up', L: 'point', bob: f < 1140 ? 0.15 : 0 }, [-21.5, DECK, -0.1]);
      milo({ expr: 'shock', look: -0.4 }, [-18.4, DECK, 0.4]);
      break;
    case 'freeze':
      r1({ expr: 'shock', L: 'cheek', R: 'cheek' }, R1_POS);
      r2({ expr: 'shock', L: 'temple', R: 'hang' }, R2_POS);
      milo({ expr: 'shock', look: -0.3 }, MILO_POS);
      break;
    case 'crown': {
      const crowned = f >= 1445;
      king({ expr: crowned ? 'smile' : 'neutral', R: crowned ? 'thumb' : 'reach', L: 'hip', look: 0.4 }, [-20.4, DECK, 0.0]);
      milo({ expr: crowned ? 'smile' : 'nervous', L: crowned ? 'wave' : 'hang', R: crowned ? 'hip' : 'hang', look: crowned ? 0.0 : -0.3 }, [-18.4, DECK, 0.35]);
      r1({ expr: 'stubborn', L: 'cross', R: 'cross', look: -0.5 }, [-15.2, DECK, -0.5]);
      break;
    }
  }
  return out;
};

// ---------- 2D props & FX (strictly Pen primitives: poly, ell, stroke) ----------
const FX = (key, draw, pos, s, extra = {}) => ({
  key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra,
});

const drawEmptyPot = (p) => {
  // Terracotta clay pot with bare dark dirt mound inside
  p.poly([[235, 760], [365, 760], [342, 925], [258, 925]], '#b85c38', 10);
  p.poly([[222, 728], [378, 728], [374, 768], [226, 768]], '#cc6e48', 10);
  p.ell(300, 728, 72, 18, '#5a3b28', 8);
  // Subtle highlight & bare dirt specks
  p.stroke([[258, 785], [272, 902]], 7, '#df8a66');
  p.ell(285, 726, 8, 4, '#3d2618', 0);
  p.ell(322, 731, 6, 3, '#3d2618', 0);
};

const drawGiantBloom = (p, color, leafColor) => {
  // Pot
  p.poly([[248, 825], [352, 825], [335, 945], [265, 945]], '#a65132', 8);
  p.poly([[238, 800], [362, 800], [360, 830], [240, 830]], '#bf6341', 8);
  // Stem & leaves
  p.stroke([[300, 805], [300, 520]], 16, '#2f7a38');
  p.poly([[300, 695], [225, 645], [260, 620]], leafColor, 8);
  p.poly([[300, 650], [378, 600], [340, 578]], leafColor, 8);
  // Towering glowing petals
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    p.ell(300 + Math.cos(a) * 68, 495 + Math.sin(a) * 68, 52, 52, color, 9);
  }
  p.ell(300, 495, 44, 44, '#ffd94a', 8);
};

const drawCrown = (p) => {
  p.poly([[228, 300], [372, 300], [385, 225], [336, 260], [300, 200], [264, 260], [215, 225]], '#f5c542', 9);
  p.ell(300, 200, 14, 14, '#fff2a6', 6);
  p.ell(258, 282, 11, 11, '#d93838', 5);
  p.ell(300, 282, 13, 13, '#3878d9', 5);
  p.ell(342, 282, 11, 11, '#d93838', 5);
};

const drawCauldron = (p, t) => {
  // Boiling iron pot
  p.ell(300, 795, 115, 98, '#282c34', 10);
  p.poly([[195, 725], [405, 725], [398, 760], [202, 760]], '#3b404c', 9);
  p.ell(300, 725, 98, 26, '#4fa3d1', 8);
  // Animated bubbles
  const b1 = (t * 2.1) % 1, b2 = (t * 1.6 + 0.4) % 1;
  p.ell(268, 718 - b1 * 24, 14 * (1 - b1 * 0.4), 11 * (1 - b1 * 0.4), '#c8eeff', 5);
  p.ell(334, 720 - b2 * 28, 16 * (1 - b2 * 0.4), 13 * (1 - b2 * 0.4), '#c8eeff', 5);
  // Fire underneath
  p.poly([[240, 910], [265, 858], [292, 905], [312, 848], [342, 905], [362, 872], [372, 918], [230, 918]], '#ff7e29', 7);
};

const drawWaterCan = (p) => {
  p.poly([[320, 620], [420, 620], [412, 705], [328, 705]], '#5e88a6', 8);
  p.stroke([[325, 650], [278, 615]], 12, '#5e88a6');
  p.stroke([[420, 632], [448, 658], [416, 688]], 10, '#446880');
};

export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];

  if (S.id === 'hook') {
    out.push(FX('pot-hook', drawEmptyPot, [-18.5, DECK + 0.02, 0.35], 1.15));
    out.push(FX('crown-hook', drawCrown, [-18.5, DECK + 1.15 + Math.sin(f * 0.08) * 0.08, 0.35], 0.95));
  } else if (S.id === 'edict') {
    out.push(FX('pot-edict', drawEmptyPot, [-19.6, DECK + 0.02, 0.25], 0.72));
  } else if (S.id === 'rule') {
    out.push(FX('crown-rule', drawCrown, [-20.1, DECK + 1.25 + Math.sin(f * 0.1) * 0.08, 0.25], 1.05));
    out.push(FX('pot-rule', drawEmptyPot, [-18.6, DECK + 0.02, 0.4], 0.65));
  } else if (S.id === 'rivals') {
    out.push(FX('bloom1', (p) => drawGiantBloom(p, '#e64d98', '#3ea649'), [-15.2, DECK + 0.02, 0.1], 1.18));
    out.push(FX('bloom2', (p) => drawGiantBloom(p, '#ff6b35', '#328c3d'), [-13.4, DECK + 0.02, 0.55], 1.24));
  } else if (S.id === 'milo') {
    out.push(FX('pot-milo', drawEmptyPot, [-18.5, DECK + 0.02, 0.55], 0.92));
    out.push(FX('bloom-bg', (p) => drawGiantBloom(p, '#e64d98', '#3ea649'), [-15.0, DECK + 0.02, -0.35], 1.15));
  } else if (S.id === 'water') {
    out.push(FX('pot-water', drawEmptyPot, [-18.5, DECK + 0.02, 0.3], 1.02));
    out.push(FX('can', drawWaterCan, [-18.1, DECK + 0.35, 0.42], 0.72));
    const dt = (f * 0.12) % 1;
    out.push(FX('drip-' + Math.floor(f / 2), (p) => T.fxDrip(p), [-18.42, DECK + 0.68 - dt * 0.36, 0.44], 0.38));
  } else if (S.id === 'bare') {
    out.push(FX('pot-bare', drawEmptyPot, [-18.5, DECK + 0.02, 0.3], 1.15));
    if (f > 820) {
      out.push(FX('leaf', (p) => T.fxLeaf(p, '#9c6e3b'), [-18.15 + Math.sin(f * 0.09) * 0.35, DECK + 0.72 - ((f - 820) / 140) * 0.55, 0.45], 0.32));
    }
  } else if (S.id === 'judge') {
    out.push(FX('bloom-j1', (p) => drawGiantBloom(p, '#e64d98', '#3ea649'), [-15.3, DECK + 0.02, -0.1], 1.18));
    out.push(FX('bloom-j2', (p) => drawGiantBloom(p, '#ff6b35', '#328c3d'), [-13.5, DECK + 0.02, 0.4], 1.24));
    out.push(FX('pot-j', drawEmptyPot, [-18.5, DECK + 0.02, 0.55], 0.85));
  } else if (S.id === 'laugh') {
    out.push(FX('bloom-l1', (p) => drawGiantBloom(p, '#e64d98', '#3ea649'), [-15.2, DECK + 0.02, 0.05], 1.18));
    out.push(FX('bloom-l2', (p) => drawGiantBloom(p, '#ff6b35', '#328c3d'), [-13.4, DECK + 0.02, 0.5], 1.22));
  } else if (S.id === 'reveal') {
    const t = ((f - 1110) / 45) % 1;
    out.push(FX('caul-' + Math.floor(f / 3), (p) => drawCauldron(p, (f - 1110) / 30), [-20.2, DECK + 0.02, 0.35], 1.05));
    out.push(FX('steam-' + Math.floor(f / 4), (p) => T.fxPuff(p, t), [-20.2, DECK + 1.05 + t * 0.7, 0.35], 0.85));
  } else if (S.id === 'freeze') {
    const t = ramp(f, 1290, 1340);
    out.push(FX('bloom-f1', (p) => drawGiantBloom(p, '#d45a8d', '#4b8251'), [-15.3, DECK + 0.02 - t * 0.12, 0.05], 1.06));
    out.push(FX('bloom-f2', (p) => drawGiantBloom(p, '#cc6a45', '#4b8251'), [-13.5, DECK + 0.02 - t * 0.16, 0.5], 1.08));
    out.push(FX('pot-f', drawEmptyPot, [-18.5, DECK + 0.02, 0.55], 0.85));
  } else if (S.id === 'crown') {
    const dropT = smooth(ramp(f, 1390, 1445));
    const cy = lerp(DECK + 2.15, DECK + 1.28, dropT);
    out.push(FX('crown-end', drawCrown, [-18.4, cy, 0.42], 0.92));
    out.push(FX('pot-end', drawEmptyPot, [-18.4, DECK + 0.02, 0.72], 0.75));
    if (f >= 1445 && f < 1495) {
      const pt = (f - 1445) / 50;
      out.push(FX('sparkle-' + Math.floor(f / 2), (p) => T.fxPuff(p, pt), [-18.4, DECK + 1.48 + pt * 0.35, 0.46], 0.85));
    }
  }
  return out;
};
