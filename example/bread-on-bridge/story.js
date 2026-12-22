// Shot plan for "The Bread on the Bridge" — 50 s, 30 fps, 2 parts.
// Part 0 = frames 0-899 (beats 1-7). Part 1 = frames 900-1499 (beats 8-10, cameras written in Part 2).
// Cast: the locked soldier builder (same face, body, outline). Baker and girl get role outfits.
export const FPS = 30, TOTAL = 1500, DECK = 6;
export const SHOTS = [
  { id: 'dawn', a: 0, b: 119, light: 'day' },
  { id: 'trap', a: 120, b: 209, light: 'day' },
  { id: 'basket', a: 210, b: 329, light: 'day' },
  { id: 'night', a: 330, b: 449, light: 'night' },
  { id: 'grab', a: 450, b: 599, light: 'night' },
  { id: 'springs', a: 600, b: 749, light: 'night' },
  { id: 'lantern', a: 750, b: 899, light: 'golden' },
  { id: 'reveal', a: 900, b: 1079, light: 'golden' },
  { id: 'bite', a: 1080, b: 1259, light: 'day' },
  { id: 'sunset', a: 1260, b: 1499, light: 'golden' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 140, el: 46, sky: '#c4d6f2', ground: '#8a8262', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 70, fogFar: 900,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 18 },
  golden: { az: 8, el: 9, sky: '#9a90c8', ground: '#6a4c40', hemi: 1.0, sun: '#ffb46c', sunI: 2.9, fog: '#f0b88c', fogNear: 60, fogFar: 760,
    skyTop: '#6f6eb0', skyHor: '#ffc27e', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.12, gain: '#fff2e2', waterDeep: '#3d5a86', waterShal: '#d99a6e',
    glint: '#ffe2a8', vig: 0.26, shadowExt: 18 },
  night: { az: 40, el: 22, sky: '#1d2a4a', ground: '#2b3038', hemi: 0.5, sun: '#8ea6d8', sunI: 0.9, fog: '#20304a', fogNear: 40, fogFar: 520,
    skyTop: '#0b1430', skyHor: '#2c3d66', sat: 0.9, waterDeep: '#14243d', waterShal: '#2d4a6a', glint: '#8fb0e6', vig: 0.4, shadowExt: 12 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });

// ---------- cameras (keys: f, pos, look, fov, roll; smooth glides between keys) ----------
const CAMS = {
  dawn: [
    { f: 0, pos: [-19.5, 7.6, 3.0], look: [-26.0, 7.1, -1.0], fov: 40 },
    { f: 119, pos: [-22.0, 7.5, 2.0], look: [-26.0, 7.1, -1.0], fov: 34 },
  ],
  trap: [
    { f: 120, pos: [-22.5, 7.4, 4.5], look: [-25.0, 7.2, -0.5], fov: 36 },
    { f: 209, pos: [-23.5, 7.4, 4.0], look: [-24.0, 7.2, -0.5], fov: 34 },
  ],
  basket: [
    { f: 210, pos: [-12.0, 6.5, 2.4], look: [-14.4, 6.9, 0.9], fov: 30 },
    { f: 329, pos: [-11.6, 6.4, 2.1], look: [-14.4, 6.9, 0.9], fov: 28 },
  ],
  night: [
    { f: 330, pos: [-15.5, 9.8, 9.0], look: [-21.5, 7.0, 0], fov: 44 },
    { f: 449, pos: [-16.5, 9.6, 8.6], look: [-21.5, 7.0, 0], fov: 42 },
  ],
  grab: [
    { f: 450, pos: [-16.5, 7.2, 7.0], look: [-17.0, 6.9, 0.8], fov: 38 },
    { f: 599, pos: [-10.5, 7.0, 6.0], look: [-11.0, 6.7, 0.8], fov: 38 },
  ],
  springs: [
    { f: 600, pos: [-18.5, 7.8, 5.5], look: [-21.5, 7.2, 0], fov: 36 },
    { f: 749, pos: [-18.0, 7.8, 5.2], look: [-21.5, 7.2, 0], fov: 35 },
  ],
  lantern: [
    { f: 750, pos: [-14.0, 7.5, 6.0], look: [-19.5, 6.9, 0.5], fov: 36 },
    { f: 899, pos: [-13.2, 7.4, 6.4], look: [-19.8, 6.9, 0.4], fov: 35 },
  ],
  // Part 2 placeholders (not rendered yet)
  reveal: [{ f: 900, pos: [-14.0, 7.5, 6.0], look: [-19.5, 6.9, 0.5], fov: 36 }, { f: 1079, pos: [-13.2, 7.4, 6.4], look: [-19.8, 6.9, 0.4], fov: 35 }],
  bite: [{ f: 1080, pos: [-16, 7.4, 5], look: [-21.5, 7.0, 0], fov: 36 }, { f: 1259, pos: [-16, 7.4, 5], look: [-21.5, 7.0, 0], fov: 36 }],
  sunset: [{ f: 1260, pos: [-16, 8, 8], look: [-20, 6.8, 0], fov: 40 }, { f: 1499, pos: [-16, 8, 8], look: [-20, 6.8, 0], fov: 40 }],
};
const KICKS = [{ f: 605, a: 0.05 }, { f: 632, a: 0.04 }];

export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else for (let i = 0; i < K.length - 1; i++) if (f >= K[i].f && f <= K[i + 1].f) {
    const t = smooth((f - K[i].f) / (K[i + 1].f - K[i].f)), a = K[i], b = K[i + 1];
    c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 20; } }
  c.flash = 0;
  return c;
};

export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, C.look), cinf: 7 }; };

// ---------- world state ----------
export const worldAt = (f) => ({ collapse: 0, banner: 'gone', bannerFall: 0, old: false, braceFall: 0, helmet: null });

// ---------- actors (2D cards, locked soldier builder) ----------
const GUARD = 'legion';
const BAKER = { tunic: '#8a5d3b', skin: '#f5c9a0', cap: '#f4f1ea', apron: '#ece3cf' };
const GIRL = { tunic: '#7a5a3c', skin: '#f5c9a0', hair: '#2b211c', stout: false };
const GUARD_POS = [-21.5, DECK, 0];

const actor = (T, key, outfit, o, pos, extra = {}, { s = 1, flip = false } = {}) => ({
  key: key + JSON.stringify(o) + pos.join(','), x: pos[0], y: pos[1], z: pos[2], ...extra,
  draw: (p) => {
    p.g.save();
    if (s !== 1) { p.g.translate(300, 975); p.g.scale(s, s); p.g.translate(-300, -975); }
    if (flip) { p.g.translate(300, 975); p.g.scale(1, -1); p.g.translate(-300, -975); }
    T.romanFront(p, outfit, o);
    p.g.restore();
  },
});

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'golden' ? '#ffe2c8' : '#ffffff';
  const baker = (o, pos = [-26.0, DECK, -1.0]) => out.push(actor(T, 'baker', BAKER, { seed: 5, blink: blinkAt(f, 5), facing: 1, ...o }, pos, { tint }));
  const guard = (o, pos = GUARD_POS, flip = false) => out.push(actor(T, 'guard', GUARD, { L: 'shield', expr: 'stern', seed: 3, blink: blinkAt(f, 3), ...o }, pos, { tint }, { flip }));
  const girl = (o, pos) => out.push(actor(T, 'girl', GIRL, { seed: 9, blink: blinkAt(f, 9), facing: 1, ...o }, pos, { tint }, { s: 0.62 }));
  switch (S.id) {
    case 'dawn':
      baker({ expr: 'neutral', look: f < 60 ? -0.3 : 0.2 });
      break;
    case 'trap':
      baker({ expr: 'nervous', look: 0.3 });
      guard({ expr: 'neutral', facing: 1, look: 0.3 }, [lerp(-31, -21.5, smooth(ramp(f, 120, 175))), DECK, 0]);
      break;
    case 'basket':
      baker({ expr: 'nervous', look: 0.3 });
      guard({ expr: 'neutral', R: 'reach', look: -0.4 });
      break;
    case 'night':
      guard({ expr: 'snore', blink: 1 });
      break;
    case 'grab':
      guard({ expr: 'snore', blink: 1 });
      girl({ expr: f < 500 ? 'nervous' : 'grin' }, [lerp(-15.0, -6.5, smooth(ramp(f, 500, 590))), DECK, 1.3]);
      break;
    case 'springs':
      guard({ expr: f < 630 ? 'shock' : 'squint' }, GUARD_POS, f >= 630);
      break;
    case 'lantern':
      baker({ expr: 'neutral', look: 0.6 }, [lerp(-26.0, -18.0, smooth(ramp(f, 760, 830))), DECK, 0.6]);
      girl({ expr: 'nervous', bob: 0.3, look: -0.4 }, [-12.5, DECK, 2.0]);
      break;
    default: // Part 2 placeholders
      baker({ expr: 'smile' }, [-18.0, DECK, 0.6]);
      girl({ expr: 'smile', bob: 0.3 }, [-12.5, DECK, 2.0]);
      guard({ expr: 'neutral' });
  }
  return out;
};

// ---------- 2D props and effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const drawStall = (p) => {
  p.poly([[120, 640], [480, 640], [480, 720], [120, 720]], '#7a5434', 10);
  for (let i = 0; i < 9; i++) p.ell(160 + i * 36, 620, 16, 12, '#c98b4a', 4);
};
const drawBasket = (p, loaf) => {
  p.poly([[190, 600], [410, 600], [380, 700], [220, 700]], '#a9824f', 10);
  p.poly([[180, 585], [420, 585], [420, 612], [180, 612]], '#e8dcc4', 8);
  if (loaf) p.ell(300, 575, 46, 26, '#c98b4a', 6);
};
const drawNet = (p) => {
  for (let i = -6; i <= 6; i++) p.stroke([[300 + i * 30, 80], [300 + i * 30, 620]], 5, '#6b5a3a');
  for (let j = 0; j < 7; j++) p.stroke([[120, 100 + j * 90], [480, 100 + j * 90]], 5, '#6b5a3a');
};
const drawGlow = (p) => { p.ell(300, 300, 70, 70, '#ffd27a', 0); p.ell(300, 300, 26, 26, '#fff3c0', 0); };

export const fxAt = (f, T) => {
  const out = [];
  if (f < 900) out.push(FX('stall', drawStall, [-27.6, DECK + 1.1, -1.6], 1.6));
  if (f >= 210 && f < 900) out.push(FX('basket', (p) => drawBasket(p, f < 480), [-14.4, DECK + 0.6, 0.9], 0.45));
  if (f >= 330 && f < 600) { const t = q(((f - 330) / 50) % 1); out.push(FX('zz' + t, (p) => T.fxZ(p, t), [GUARD_POS[0] + 0.1, DECK + 1.25, 0.12], 0.55)); }
  if (f >= 600 && f < 900) { const y = lerp(DECK + 7.5, DECK + 1.6, smooth(ramp(f, 600, 630))); out.push(FX('net', drawNet, [GUARD_POS[0], y, 0.2], 2.6)); }
  if (f >= 760 && f < 900) { const bx = lerp(-26.0, -18.0, smooth(ramp(f, 760, 830))); out.push(FX('glow', drawGlow, [bx + 0.9, DECK + 1.6, 0.8], 0.5)); }
  return out;
};
