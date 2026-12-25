// watchman-match — 20s engine v3 validation short (720x1280 -> 1080x1920 @ 30fps)
// Exercises: shotCam(), blinkNatural(), idle(), walk(), talkMouth(), actionCurve(), coast scene, active props & lighting.
import { M, shotCam, idle, blinkNatural, talkMouth, actionCurve, walk, clamp, lerp } from './motion.js';

export const FPS = 30;
export const FRAMES = 600; // 20.00s @ 30 FPS

const SHOTS = [
  // 0. "The old watchman stepped onto the dark harbor pier." (0.0-3.8s)
  { f0: 0,   f1: 114, shot: 'establishing',    move: 'tracking', side: 1,  light: 'night', target: [0.0, 1.0, 0.0], endTarget: [0.4, 1.0, -0.8], focus: 8.5, cinf: 6.5 },
  // 1. "A thick storm fog rolled over the water." (3.8-6.8s)
  { f0: 114, f1: 204, shot: 'wide',            move: 'pan-right',side: -1, light: 'night', target: [-0.8, 1.1, -1.6], focus: 9.0, cinf: 7.0 },
  // 2. "His last brass lantern sputtered, and went out." (6.8-10.2s)
  { f0: 204, f1: 306, shot: 'object-focused',  move: 'dolly-in', side: 1,  light: 'dark',  target: [0.55, 1.15, -0.6], focus: 2.6, cinf: 8.5 },
  // 3. "Suddenly, a bright golden flare lit the sky behind the crates." (10.2-13.8s)
  { f0: 306, f1: 414, shot: 'low-angle',       move: 'reveal',   side: -1, light: 'flare', target: [-0.4, 1.35, -1.5], focus: 4.8, cinf: 6.0 },
  // 4. "The apprentice grinned, waving a glowing torch." (13.8-16.8s)
  { f0: 414, f1: 504, shot: 'reaction',        move: 'dolly-in', side: 1,  light: 'flare', target: [-1.1, 1.35, -1.2], focus: 3.1, cinf: 7.5 },
  // 5. "Relax, he laughed. I brought spares!" (16.8-20.0s)
  { f0: 504, f1: 600, shot: 'medium-wide',     move: 'dolly-out',side: 1,  light: 'warm',  target: [-0.15, 1.2, -0.9], focus: 6.2, cinf: 6.0 },
];

const LIGHTS = {
  night: { sky: '#182438', hor: '#2c3d55', fog: '#2c3d55', sun: '#8ea8cc', sunI: 0.75, amb: '#3c4d66', ambI: 0.65, sat: 0.92, vig: 0.30, lift: '#080e18', gain: '#d8e4f8' },
  dark:  { sky: '#0f1622', hor: '#1c2636', fog: '#1c2636', sun: '#64768f', sunI: 0.42, amb: '#263042', ambI: 0.45, sat: 0.78, vig: 0.38, lift: '#04060b', gain: '#b8c4d8' },
  flare: { sky: '#3d3048', hor: '#d98a4e', fog: '#b57245', sun: '#ffd37a', sunI: 1.55, amb: '#8c6042', ambI: 0.78, sat: 1.18, vig: 0.22, lift: '#140c06', gain: '#fff0d0' },
  warm:  { sky: '#323a54', hor: '#c48358', fog: '#a37152', sun: '#ffdfa0', sunI: 1.30, amb: '#7b6352', ambI: 0.76, sat: 1.10, vig: 0.22, lift: '#0d0908', gain: '#ffefd9' },
};

function shotAt(f) {
  for (let i = 0; i < SHOTS.length; i++) {
    if (f >= SHOTS[i].f0 && f < SHOTS[i].f1) return SHOTS[i];
  }
  return SHOTS[SHOTS.length - 1];
}

export function worldAt(f) {
  const s = shotAt(f);
  const L = LIGHTS[s.light];
  const lanternOn = f < 268 ? (f > 220 ? ((f % 6 < 3) ? 1 : 0.25) : 1) : 0;
  const flarePower = f >= 306 ? M.easeOut(clamp((f - 306) / 18)) : 0;

  return {
    scene: 'coast',
    light: L,
    cam: {
      ...shotCam(s.shot, s.target, f, s.f0, s.f1, {
        move: s.move,
        side: s.side,
        endTarget: s.endTarget,
      }),
      flash: (f >= 306 && f < 312) ? (1 - (f - 306) / 6) * 0.55 : 0,
    },
    dof: { focus: s.focus, cinf: s.cinf, near: 1.1 },
    props: [
      { kind: 'crate',  pos: [-1.4, 0, -1.9], size: [0.9, 0.85, 0.9], rot: [0, 0.22, 0] },
      { kind: 'crate',  pos: [-2.1, 0, -1.4], size: [0.7, 0.65, 0.7], rot: [0, -0.15, 0] },
      { kind: 'barrel', pos: [1.55, 0, -1.5], scale: 1.05 },
      { kind: 'barrel', pos: [2.05, 0, -0.85], scale: 0.95 },
      { kind: 'table',  pos: [1.2, 0, -0.55], size: [0.9, 0.72, 0.65], rot: [0, -0.2, 0] },
      // Brass lantern (flickers out at f268)
      { kind: 'cyl', pos: [0.6, 0.96, -0.55], rTop: 0.11, rBot: 0.13, h: 0.26, col: lanternOn > 0.5 ? '#ffca5c' : '#555b66' },
      // Glowing flare / torch prop behind crates
      ...(flarePower > 0 ? [
        { kind: 'sphere', pos: [-1.15, 1.48 + 0.12 * Math.sin(f * 0.25), -1.35], r: 0.16 * flarePower, col: '#ffe27a' },
      ] : []),
    ],
    cast: [
      // Veteran watchman (walks in, reacts to dead lantern, startled by flare, smiles at end)
      (() => {
        const wk = walk(f, 0, 0.45, 0.72);
        const walkMix = clamp(1 - (f - 95) / 18, 0, 1);
        const id = idle(f, 1);
        const wx = lerp(0.0, 0.48, clamp(f / 110));
        const wz = lerp(0.6, -0.55, clamp(f / 110));
        let expr = 'neutral';
        if (f >= 204 && f < 306) expr = 'nervous';
        else if (f >= 306 && f < 450) expr = 'shock';
        else if (f >= 450 && f < 520) expr = 'squint';
        else if (f >= 520) expr = 'smile';
        const turnKick = f >= 306 ? actionCurve(f, 306, 336) : 0;
        return {
          id: 'watchman',
          who: 'old',
          pos: [wx, id.bob, wz],
          expr,
          blink: blinkNatural(f, 3),
          mouth: talkMouth(f, f >= 204 && f < 250, 2),
          tilt: id.tilt + turnKick * 2.5,
          headTilt: id.headTilt,
          L: f >= 306 && f < 460 ? 'cheek' : 'hang',
          R: f >= 180 && f < 320 ? 'reach' : 'hang',
          step: f < 110 ? wk.phase * walkMix : 0,
          face: f >= 306 ? -1 : 1,
        };
      })(),
      // Apprentice (emerges behind crates with torch flare, grins and laughs)
      (() => {
        const id = idle(f, 7);
        const appear = M.easeOut(clamp((f - 300) / 36));
        const ax = lerp(-2.0, -1.05, appear);
        const az = lerp(-2.2, -1.15, appear);
        const expr = f < 306 ? 'neutral' : (f >= 504 ? 'laugh' : 'grin');
        return {
          id: 'apprentice',
          who: 'workA',
          pos: [ax, id.bob, az],
          expr,
          blink: blinkNatural(f, 11),
          mouth: talkMouth(f, f >= 504, 5),
          tilt: id.tilt,
          headTilt: id.headTilt,
          L: 'hang',
          R: f >= 306 ? 'reach' : 'hang',
          step: (f >= 300 && f < 340) ? walk(f, 300, 0.7, 0.65).phase : 0,
          face: 1,
        };
      })(),
    ],
  };
}
