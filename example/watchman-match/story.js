// 20.00-second v3 engine validation test: "The Watchman's Last Match"
// Self-contained (zero relative imports) so GitHub Actions prepare job imports TOTAL cleanly.
// Matches exact engine/main.js calls: lightFor(S, f), camAt(f), dofAt(f), worldAt(f), actorsAt(f, T), fxAt(f, T).

export const FPS = 30, TOTAL = 600;

export const SHOTS = [
  { id: 'pier_walk',    a: 0,   b: 113, light: 'night' }, // "The old watchman stepped onto the dark harbor pier."
  { id: 'storm_fog',    a: 114, b: 203, light: 'night' }, // "A thick storm fog rolled over the water."
  { id: 'lantern_out',  a: 204, b: 305, light: 'dark'  }, // "His last brass lantern sputtered, and went out."
  { id: 'flare_reveal', a: 306, b: 413, light: 'flare' }, // "Suddenly, a bright golden flare lit the sky behind the crates."
  { id: 'apprentice',   a: 414, b: 503, light: 'flare' }, // "The apprentice grinned, waving a glowing torch."
  { id: 'spares_twist', a: 504, b: 599, light: 'warm'  }, // "Relax, he laughed. I brought spares!"
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

// ---------- lights (matching engine/main.js v2/v3 schema) ----------
export const LIGHTS = {
  night: {
    az: -28, el: 14, sky: '#6b8ab8', ground: '#2c3a4f', hemi: 0.95,
    sun: '#b5d0f2', sunI: 1.75, fog: '#3a5070', fogNear: 46, fogFar: 520,
    skyTop: '#162442', skyHor: '#4a658c', sunDisc: '#ddeaff', sunSize: 0.0022,
    sat: 1.02, gain: '#e8f0ff', waterDeep: '#102840', waterShal: '#285678', glint: '#c4e2ff',
    vig: 0.28, shadowExt: 34,
  },
  dark: {
    az: -22, el: 10, sky: '#3c4c66', ground: '#1d2533', hemi: 0.65,
    sun: '#7d93b5', sunI: 0.95, fog: '#202c40', fogNear: 30, fogFar: 420,
    skyTop: '#0d1526', skyHor: '#26344c', sunDisc: '#a8b8d4', sunSize: 0.0018,
    sat: 0.84, gain: '#ccd8eb', waterDeep: '#0a1829', waterShal: '#1b3550', glint: '#8eb0d4',
    vig: 0.36, shadowExt: 26,
  },
  flare: {
    az: 24, el: 16, sky: '#d49a6a', ground: '#5c4234', hemi: 1.15,
    sun: '#ffd27a', sunI: 2.55, fog: '#c78c5f', fogNear: 48, fogFar: 540,
    skyTop: '#3c2e54', skyHor: '#e8a264', sunDisc: '#fff0bd', sunSize: 0.0042,
    sat: 1.16, gain: '#fff3da', waterDeep: '#1d3c5c', waterShal: '#4c7491', glint: '#ffe1a3',
    vig: 0.22, shadowExt: 30,
  },
  warm: {
    az: 20, el: 15, sky: '#b5947c', ground: '#4e3f35', hemi: 1.12,
    sun: '#ffdfa3', sunI: 2.25, fog: '#ab856e', fogNear: 52, fogFar: 560,
    skyTop: '#2c3558', skyHor: '#d99e77', sunDisc: '#fff2cc', sunSize: 0.0036,
    sat: 1.10, gain: '#fff4e4', waterDeep: '#183754', waterShal: '#3f6a8a', glint: '#ffdfb0',
    vig: 0.22, shadowExt: 32,
  },
};
export const lightFor = (S) => ({ ...LIGHTS[S.light] });

// ---------- cameras (6 active varied angles) ----------
const CAMS = {
  pier_walk: [
    { f: 0,   pos: [3.2, 2.3, 6.2],  look: [0.0, 1.2, -0.4], fov: 44 },
    { f: 113, pos: [2.2, 2.0, 4.4],  look: [0.45, 1.2, -0.6], fov: 40 },
  ],
  storm_fog: [
    { f: 114, pos: [-3.8, 3.0, 6.8], look: [-0.8, 1.2, -2.5], fov: 43 },
    { f: 203, pos: [-1.4, 2.6, 5.8], look: [0.6, 1.2, -2.5], fov: 41 },
  ],
  lantern_out: [
    { f: 204, pos: [1.5, 1.75, 2.15], look: [0.55, 1.15, -0.55], fov: 33 },
    { f: 305, pos: [1.2, 1.65, 1.65], look: [0.55, 1.12, -0.55], fov: 30 },
  ],
  flare_reveal: [
    { f: 306, pos: [0.85, 0.95, 3.4], look: [-0.85, 1.35, -1.4], fov: 42 },
    { f: 413, pos: [0.4, 1.35, 3.1],  look: [-0.95, 1.35, -1.25], fov: 38 },
  ],
  apprentice: [
    { f: 414, pos: [-0.1, 1.7, 2.05], look: [-1.05, 1.35, -1.15], fov: 33 },
    { f: 503, pos: [-0.35, 1.62, 1.7], look: [-1.05, 1.38, -1.15], fov: 30 },
  ],
  spares_twist: [
    { f: 504, pos: [0.0, 1.9, 3.8],  look: [-0.25, 1.25, -0.9], fov: 38 },
    { f: 599, pos: [0.6, 2.35, 6.2], look: [-0.25, 1.25, -0.9], fov: 43 },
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
  // Impact shake on sudden flare reveal (f306)
  if (f >= 306 && f < 316) {
    const d = f - 306;
    const s = (d % 2 ? -1 : 1) * 0.045 * (1 - d / 10);
    c.look = [c.look[0] + s, c.look[1] + s * 0.8, c.look[2]];
  }
  c.flash = (f >= 306 && f < 312) ? (1 - (f - 306) / 6) * 0.5 : 0;
  return c;
}

export const dofAt = (f) => {
  const S = shotAt(f);
  if (S.id === 'lantern_out') return { focus: 2.4, cinf: 7.5, near: 1.0 };
  if (S.id === 'apprentice') return { focus: 3.1, cinf: 7.0, near: 1.0 };
  if (S.id === 'flare_reveal') return { focus: 4.8, cinf: 6.0, near: 1.1 };
  return { focus: 7.5, cinf: 5.5, near: 1.1 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const lanternOn = f < 268 ? (f > 220 ? ((f % 6 < 3) ? 1 : 0.25) : 1) : 0;
  const flarePop = f >= 306 ? smooth(ramp(f, 306, 326)) : 0;
  return {
    scene: 'coast',
    groundY: 0,
    props: [
      { kind: 'crate',  pos: [-1.45, 0, -1.9], size: [0.9, 0.85, 0.9], rot: [0, 0.22, 0] },
      { kind: 'crate',  pos: [-2.15, 0, -1.4], size: [0.7, 0.65, 0.7], rot: [0, -0.15, 0] },
      { kind: 'barrel', pos: [1.6, 0, -1.5], scale: 1.05 },
      { kind: 'barrel', pos: [2.1, 0, -0.85], scale: 0.95 },
      { kind: 'table',  pos: [1.1, 0, -0.55], size: [0.95, 0.72, 0.65], rot: [0, -0.18, 0] },
      { kind: 'cyl',    pos: [0.65, 0.86, -0.55], rTop: 0.11, rBot: 0.13, h: 0.26, col: lanternOn > 0.5 ? '#ffca5c' : '#555b66' },
      ...(flarePop > 0 ? [
        { kind: 'sphere', pos: [-1.05, 1.48 + 0.08 * Math.sin(f * 0.24), -1.25], r: 0.16 * flarePop, col: '#ffe27a' },
      ] : []),
    ],
  };
};

// ---------- actors (2D bean-head cards) ----------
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
  const wx = lerp(-0.05, 0.45, smooth(ramp(f, 0, 108)));
  const wz = lerp(0.55, -0.52, smooth(ramp(f, 0, 108)));
  const wBob = q(0.008 * Math.sin(f * 0.12), 3);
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
    R: f >= 180 && f < 320 ? 'reach' : 'hang',
    bob: wBob,
    facing: f >= 306 ? -1 : 1,
    look: f >= 306 ? -0.45 : 0.25,
  }, [wx, 0, wz], { ground: 0, tint: f >= 306 ? '#fff2d8' : '#dce8ff' }));

  const appear = smooth(ramp(f, 298, 342));
  const ax = lerp(-2.1, -1.05, appear);
  const az = lerp(-2.15, -1.12, appear);
  const aBob = q(0.01 * Math.sin(f * 0.18 + 1.2), 3);
  const aExpr = f < 306 ? 'neutral' : (f >= 504 ? 'laugh' : 'grin');

  out.push(R(T, 'workA', {
    seed: 21,
    expr: aExpr,
    blink: blinkNatural(f, 21),
    L: f >= 504 ? 'reach' : 'hang',
    R: f >= 306 ? 'reach' : 'hang',
    bob: aBob,
    facing: 1,
    look: 0.35,
  }, [ax, 0, az], { ground: 0, tint: f >= 306 ? '#ffebc4' : '#ccd9f2' }));

  return out;
};

// ---------- 2D effects ----------
export const fxAt = (f, T) => {
  const out = [];
  if (f >= 306 && f < 345) {
    const t = q((f - 306) / 39, 2);
    out.push({
      key: 'puff' + t,
      draw: (p) => { p.g.translate(150, 700); p.g.scale(1.1, 1.1); T.fxPuff(p, t); },
      x: -1.05, y: 1.2, z: -1.25, s: 0.9, blob: false, shadow: false, order: 5,
    });
  }
  return out;
};
