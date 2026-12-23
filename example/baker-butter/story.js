// Shot plan for "The Baker Who Caught Himself" — 80.0 s, 30 fps, 2400 frames, 3 parallel shards.
// ALL cameras sit strictly inside the bridge walkway (z in [-0.85, +0.85]) looking along X so NO railing blocks any face.
// All expressions strictly from proven valid engine table: neutral, smile, grin, laugh, shock, nervous, stern, stubborn, squint.
export const FPS = 30, TOTAL = 2400, DECK = 6;

export const SHOTS = [
  { id: 'hook',    a: 0,    b: 179,  light: 'day' },
  { id: 'trade',   a: 180,  b: 374,  light: 'day' },
  { id: 'slam',    a: 375,  b: 569,  light: 'day' },
  { id: 'crowd',   a: 570,  b: 794,  light: 'day' },
  { id: 'judge',   a: 795,  b: 1019, light: 'day' },
  { id: 'ask',     a: 1020, b: 1244, light: 'day' },
  { id: 'laugh',   a: 1245, b: 1439, light: 'day' },
  { id: 'wait',    a: 1440, b: 1679, light: 'golden' },
  { id: 'scale',   a: 1680, b: 1889, light: 'golden' },
  { id: 'reveal',  a: 1890, b: 2024, light: 'golden' },
  { id: 'roast',   a: 2025, b: 2174, light: 'golden' },
  { id: 'verdict', a: 2175, b: 2399, light: 'golden' },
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
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras (strictly inside walkway: pos.z in [-0.85, 0.85], looking along X) ----------
const CAMS = {
  hook: [
    { f: 0, pos: [-11.8, 7.35, 0.2], look: [-19.5, 7.1, 0.0], fov: 40 },
    { f: 179, pos: [-12.9, 7.3, 0.1], look: [-19.5, 7.1, 0.0], fov: 36 },
  ],
  trade: [
    { f: 180, pos: [-12.4, 7.3, 0.45], look: [-19.2, 7.05, 0.0], fov: 38 },
    { f: 374, pos: [-13.3, 7.28, 0.35], look: [-19.0, 7.05, 0.0], fov: 35 },
  ],
  slam: [
    { f: 375, pos: [-13.5, 7.25, 0.15], look: [-18.8, 6.95, 0.0], fov: 36 },
    { f: 569, pos: [-14.2, 7.22, 0.1], look: [-18.8, 7.0, 0.0], fov: 33 },
  ],
  crowd: [
    { f: 570, pos: [-11.5, 7.35, -0.35], look: [-20.5, 7.15, 0.0], fov: 42 },
    { f: 794, pos: [-12.6, 7.3, -0.2], look: [-20.5, 7.15, 0.0], fov: 38 },
  ],
  judge: [
    { f: 795, pos: [-12.2, 7.38, 0.25], look: [-20.2, 7.12, 0.0], fov: 40 },
    { f: 1019, pos: [-13.4, 7.32, 0.18], look: [-19.8, 7.1, 0.0], fov: 36 },
  ],
  ask: [
    { f: 1020, pos: [-14.0, 7.28, 0.3], look: [-20.4, 7.12, -0.05], fov: 36 },
    { f: 1244, pos: [-14.6, 7.26, 0.22], look: [-20.5, 7.12, -0.05], fov: 33 },
  ],
  laugh: [
    { f: 1245, pos: [-14.2, 7.28, -0.3], look: [-19.0, 7.15, 0.2], fov: 34 },
    { f: 1439, pos: [-14.8, 7.25, -0.22], look: [-18.8, 7.15, 0.2], fov: 31 },
  ],
  wait: [
    { f: 1440, pos: [-13.2, 7.32, 0.2], look: [-20.4, 7.12, 0.0], fov: 38 },
    { f: 1679, pos: [-14.4, 7.25, 0.12], look: [-20.2, 7.1, 0.0], fov: 33 },
  ],
  scale: [
    { f: 1680, pos: [-14.5, 7.2, 0.15], look: [-19.2, 6.95, 0.0], fov: 34 },
    { f: 1889, pos: [-15.2, 7.18, 0.08], look: [-19.0, 6.92, 0.0], fov: 30 },
  ],
  reveal: [
    { f: 1890, pos: [-14.4, 7.3, -0.25], look: [-18.8, 7.18, 0.15], fov: 33 },
    { f: 2024, pos: [-14.8, 7.28, -0.2], look: [-18.8, 7.18, 0.15], fov: 30 },
  ],
  roast: [
    { f: 2025, pos: [-12.0, 7.36, 0.25], look: [-20.8, 7.15, 0.0], fov: 40 },
    { f: 2174, pos: [-12.8, 7.32, 0.18], look: [-20.5, 7.15, 0.0], fov: 38 },
  ],
  verdict: [
    { f: 2175, pos: [-13.2, 7.3, 0.2], look: [-20.0, 7.1, 0.0], fov: 38 },
    { f: 2399, pos: [-11.4, 7.55, 0.35], look: [-20.2, 7.15, 0.0], fov: 44 },
  ],
};

// Impact kicks aligned with audio.py: butter slam (378), reveal sting (1892), gavel bang (2175)
const KICKS = [
  { f: 378, a: 0.06 },
  { f: 1892, a: 0.06 },
  { f: 2175, a: 0.05 },
  { f: 2183, a: 0.04 },
];

const FLASHES = [1890];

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
      c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 1.5];
      c.roll = (c.roll || 0) + s * 16;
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
export const worldAt = () => ({
  collapse: 0,
  banner: 'gone',
  bannerFall: 0,
  old: false,
  braceFall: 0,
  helmet: null,
});

// ---------- cast (locked 2D bean-head cards, role-dressed, hats directly on head) ----------
const BAKER  = { tunic: '#8a5d3b', skin: '#f5c9a0', cap: '#f4f1ea', apron: '#ece3cf', stout: true };
const FARMER = { tunic: '#4c7a96', skin: '#e8b98e', cap: '#d9b25f', apron: '#6b4d32', stout: false };
const JUDGE  = { tunic: '#263042', toga: '#1b2433', skin: '#f2c39a', beard: '#e6e2da', hair: '#d0ccc4', stout: true };
const CIV1   = { tunic: '#b0483a', skin: '#f3c49d', hair: '#2a1d14', stout: false };
const CIV2   = { tunic: '#4e7d47', skin: '#eac096', cap: '#543e2d', stout: true };
const CIV3   = { tunic: '#c4902c', skin: '#f0c098', dress: '#8e4460', hair: '#3d281a', stout: false };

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
  const tint = S.light === 'golden' ? '#ffe4cc' : '#ffffff';

  const baker  = (o, pos = [-18.8, DECK, 0.35])  => out.push(actor(T, 'baker', BAKER,   { seed: 3,  blink: blinkAt(f, 3),  facing: -1, ...o }, pos, { tint }, { s: 1.0 }));
  const farmer = (o, pos = [-20.4, DECK, -0.3])  => out.push(actor(T, 'farmer', FARMER, { seed: 7,  blink: blinkAt(f, 7),  facing: 1,  ...o }, pos, { tint }, { s: 0.96 }));
  const judge  = (o, pos = [-21.6, DECK, 0.05])  => out.push(actor(T, 'judge', JUDGE,   { seed: 11, blink: blinkAt(f, 11), facing: 1,  ...o }, pos, { tint }, { s: 1.08 }));
  const civ1   = (o, pos = [-22.8, DECK, -0.55]) => out.push(actor(T, 'civ1', CIV1,     { seed: 13, blink: blinkAt(f, 13), facing: 1,  ...o }, pos, { tint }, { s: 0.92 }));
  const civ2   = (o, pos = [-23.4, DECK, 0.45])  => out.push(actor(T, 'civ2', CIV2,     { seed: 17, blink: blinkAt(f, 17), facing: 1,  ...o }, pos, { tint }, { s: 0.95 }));
  const civ3   = (o, pos = [-24.2, DECK, -0.1])  => out.push(actor(T, 'civ3', CIV3,     { seed: 19, blink: blinkAt(f, 19), facing: 1,  ...o }, pos, { tint }, { s: 0.90 }));

  switch (S.id) {
    case 'hook':
      baker({ expr: 'stern', R: 'point', L: 'hip', look: -0.4 });
      farmer({ expr: 'nervous', L: 'hang', R: 'hang', look: 0.4 });
      civ1({ expr: 'shock', L: 'cheek' });
      break;
    case 'trade':
      baker({ expr: 'neutral', L: 'reach', R: 'hip', look: -0.4 });
      farmer({ expr: 'smile', R: 'reach', L: 'hang', look: 0.4 });
      break;
    case 'slam':
      baker({ expr: 'stern', R: 'up', L: 'point', bob: f >= 375 && f < 405 ? 0.14 : 0 });
      farmer({ expr: 'shock', L: 'cheek', R: 'hang' });
      civ1({ expr: 'shock', L: 'hang', R: 'hang' });
      break;
    case 'crowd':
      civ1({ expr: 'shock', L: 'point', R: 'hip' }, [-21.6, DECK, -0.45]);
      civ2({ expr: 'squint', R: 'cross', L: 'cross' }, [-22.4, DECK, 0.4]);
      civ3({ expr: 'nervous', L: 'cheek', R: 'hang' }, [-23.2, DECK, -0.1]);
      farmer({ expr: 'nervous', look: -0.3 }, [-19.6, DECK, 0.0]);
      break;
    case 'judge': {
      const t = smooth(ramp(f, 795, 920));
      judge({ expr: 'stern', R: 'up', L: 'cross', look: 0.3 }, [lerp(-24.8, -21.2, t), DECK, 0.0]);
      baker({ expr: 'stern', L: 'hip', R: 'hip' });
      farmer({ expr: 'neutral', L: 'hang', R: 'hang' });
      break;
    }
    case 'ask':
      judge({ expr: 'stern', R: 'point', L: 'hip' }, [-21.2, DECK, 0.05]);
      farmer({ expr: f < 1120 ? 'nervous' : 'neutral', L: 'temple', R: 'hang', look: -0.2 }, [-20.0, DECK, -0.28]);
      baker({ expr: 'squint', L: 'cross', R: 'cross' }, [-18.4, DECK, 0.38]);
      break;
    case 'laugh':
      baker({ expr: 'laugh', R: 'belly', L: 'point', bob: Math.sin(f * 0.28) * 0.16 }, [-18.8, DECK, 0.25]);
      farmer({ expr: 'neutral', L: 'hang', R: 'hang', look: 0.3 }, [-20.4, DECK, -0.25]);
      break;
    case 'wait':
      judge({ expr: 'stern', R: 'up', L: 'hip' }, [-21.4, DECK, 0.05]);
      farmer({ expr: 'smile', R: 'thumb', L: 'hip', look: 0.4 }, [-20.1, DECK, -0.28]);
      baker({ expr: 'squint', L: 'cross', R: 'cross' }, [-18.6, DECK, 0.36]);
      break;
    case 'scale':
      farmer({ expr: 'smile', R: 'point', L: 'hip' }, [-20.6, DECK, -0.42]);
      baker({ expr: 'nervous', L: 'hang', R: 'hang' }, [-18.5, DECK, 0.46]);
      break;
    case 'reveal':
      baker({ expr: 'shock', L: 'cheek', R: 'cheek' }, [-18.8, DECK, 0.18]);
      farmer({ expr: 'grin', R: 'thumb', L: 'hip' }, [-20.8, DECK, -0.35]);
      break;
    case 'roast':
      civ1({ expr: 'laugh', R: 'belly', L: 'point', bob: Math.sin(f * 0.3) * 0.18 }, [-21.4, DECK, -0.45]);
      civ2({ expr: 'laugh', L: 'belly', R: 'belly', bob: Math.cos(f * 0.26) * 0.18 }, [-22.4, DECK, 0.42]);
      civ3({ expr: 'grin', R: 'wave', L: 'hip', bob: Math.sin(f * 0.25) * 0.15 }, [-23.4, DECK, -0.05]);
      baker({ expr: 'shock', L: 'temple', R: 'hang' }, [-18.6, DECK, 0.2]);
      break;
    case 'verdict':
      judge({ expr: 'smile', R: f < 2195 ? 'up' : 'thumb', L: 'hip' }, [-21.2, DECK, 0.05]);
      farmer({ expr: 'smile', L: 'wave', R: 'hip' }, [-20.0, DECK, -0.32]);
      baker({ expr: 'stubborn', L: 'cross', R: 'cross', look: -0.4 }, [-18.4, DECK, 0.38]);
      civ1({ expr: 'smile', R: 'wave' }, [-22.6, DECK, -0.4]);
      break;
  }
  return out;
};

// ---------- 2D props (strictly Pen primitives: poly, ell, stroke; anchored near bottom y=640..940) ----------
const FX = (key, draw, pos, s, extra = {}) => ({
  key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra,
});

const drawButterBrick = (p) => {
  // Wooden serving board + bright yellow butter brick
  p.poly([[215, 895], [385, 895], [398, 922], [202, 922]], '#8c5a32', 8);
  p.poly([[238, 825], [362, 825], [362, 895], [238, 895]], '#f7d84a', 9);
  p.poly([[238, 825], [268, 798], [388, 798], [362, 825]], '#ffec80', 8);
  p.poly([[362, 825], [388, 798], [388, 868], [362, 895]], '#d9b526', 8);
};

const drawBalanceScale = (p, showBread, showButter, tilt = 0) => {
  // Pedestal base & center pillar
  p.poly([[228, 912], [372, 912], [360, 938], [240, 938]], '#7d5a2e', 8);
  p.stroke([[300, 912], [300, 720]], 16, '#c49635');
  p.ell(300, 718, 16, 16, '#e6bd54', 7);

  // Beam (tilts cleanly)
  const dy = tilt * 28;
  const lx = 175, ly = 720 - dy;
  const rx = 425, ry = 720 + dy;
  p.stroke([[lx, ly], [rx, ry]], 13, '#d4a63a');

  // Left pan (bread)
  p.stroke([[lx, ly], [lx - 32, ly + 82]], 5, '#594224');
  p.stroke([[lx, ly], [lx + 32, ly + 82]], 5, '#594224');
  p.poly([[lx - 58, ly + 82], [lx + 58, ly + 82], [lx + 44, ly + 98], [lx - 44, ly + 98]], '#c49635', 7);
  if (showBread) {
    p.ell(lx, ly + 66, 44, 24, '#c97e38', 8);
    p.stroke([[lx - 18, ly + 52], [lx - 8, ly + 72]], 5, '#f0be7d');
    p.stroke([[lx + 4, ly + 50], [lx + 14, ly + 70]], 5, '#f0be7d');
  }

  // Right pan (butter)
  p.stroke([[rx, ry], [rx - 32, ry + 82]], 5, '#594224');
  p.stroke([[rx, ry], [rx + 32, ry + 82]], 5, '#594224');
  p.poly([[rx - 58, ry + 82], [rx + 58, ry + 82], [rx + 44, ry + 98], [rx - 44, ry + 98]], '#c49635', 7);
  if (showButter) {
    p.poly([[rx - 34, ry + 42], [rx + 34, ry + 42], [rx + 34, ry + 80], [rx - 34, ry + 80]], '#f7d84a', 8);
    p.poly([[rx - 34, ry + 42], [rx - 18, ry + 26], [rx + 46, ry + 26], [rx + 34, ry + 42]], '#ffec80', 7);
  }
};

const drawGavel = (p, hit) => {
  const y = hit ? 865 : 805;
  p.stroke([[250, y + 65], [315, y - 10]], 14, '#6e4728');
  p.poly([[295, y - 34], [358, y - 12], [344, y + 26], [281, y + 4]], '#8c5a32', 8);
  // Sound block
  p.poly([[220, 912], [380, 912], [372, 938], [228, 938]], '#4d3018', 8);
};

export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];

  if (S.id === 'hook' || S.id === 'trade') {
    out.push(FX('butter-' + S.id, drawButterBrick, [-19.5, DECK + 0.02, 0.02], 0.9));
  } else if (S.id === 'slam') {
    out.push(FX('butter-slam', drawButterBrick, [-18.9, DECK + 0.02, 0.02], 1.05));
    if (f >= 375 && f < 400) {
      out.push(FX('dust-' + Math.floor(f / 2), (p) => T.fxDust(p, (f - 375) / 25, '#f2e0a8'), [-18.9, DECK + 0.15, 0.05], 0.9));
    }
  } else if (S.id === 'judge' || S.id === 'wait') {
    out.push(FX('scale-' + S.id, (p) => drawBalanceScale(p, false, false, 0), [-19.2, DECK + 0.02, 0.0], 0.98));
  } else if (S.id === 'scale') {
    const showBread = f >= 1695;
    const showButter = f >= 1785;
    const tilt = showBread && !showButter ? -0.9 : (showBread && showButter ? Math.sin((f - 1785) * 0.18) * Math.exp(-(f - 1785) / 25) * 0.7 : 0);
    out.push(FX('scale-act-' + Math.floor(f / 3), (p) => drawBalanceScale(p, showBread, showButter, tilt), [-19.2, DECK + 0.02, 0.0], 1.12));
  } else if (S.id === 'verdict') {
    const hit = f >= 2178;
    out.push(FX('gavel-' + (hit ? '1' : '0'), (p) => drawGavel(p, hit), [-19.8, DECK + 0.02, 0.02], 0.92));
  }
  return out;
};
