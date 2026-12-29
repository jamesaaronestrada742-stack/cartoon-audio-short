// Appended after roman.js by tools/setup.sh (same module scope as toon.ts + the cast).
// "open" is not an eye kind in toon.ts and fell through to the dizzy spiral.
FACE.smirk = { eye: ["dot", "lid"], brow: [-3, 3], mouth: "smile" };

/** knee-bend crouch, k 0..1: feet stay planted, hips and torso drop */
export const romanCrouch = (p, who, opts = {}) => {
  const k = opts.crouch || 0, HH = 2 * headBlob(opts.seed ?? 3, 118, 0).b;
  const bot = 975 - 1.38 * HH, d = 0.72 * HH * k, g = p.g;
  for (const s of [-1, 1]) {
    const pts = [[300 + s * 0.18 * HH, bot + d - 14], [300 + s * (0.2 + 0.42 * k) * HH, (bot + d + 971) / 2], [300 + s * 0.26 * HH, 966]];
    p.stroke(pts, 0.15 * HH, "#2a1c2c"); p.stroke(pts, 0.09 * HH, "#6d5a66");
    p.stroke([[300 + s * 0.22 * HH, 970], [300 + s * 0.42 * HH, 972]], 0.1 * HH, "#5a3b2a");
  }
  g.save(); g.translate(0, d); g.beginPath(); g.rect(-300, -900, 1200, bot + 12 + 900); g.clip();
  const point = opts.R === "point";
  romanFront(p, who, point ? { ...opts, R: "belly", propR: "none" } : opts); g.restore();
  if (point) { // thick foreground arm and finger aimed down at the object
    const a1 = [300 + 0.32 * HH, bot - 0.66 * HH + d], el = [300 + 0.85 * HH, bot - 0.42 * HH + d], tip = [300 + 1.3 * HH, bot - 0.08 * HH + d];
    limb(p, a1, el, 0.17 * HH, "#e8e2d6"); limb(p, el, tip, 0.11 * HH, "#f5c9a0"); p.ell(tip[0], tip[1], 0.11 * HH, 0.1 * HH, "#f5c9a0", 10);
    limb(p, tip, [tip[0] + 0.2 * HH, tip[1] + 0.17 * HH], 0.055 * HH, "#f5c9a0");
  }
};

const SKINC = "#f5c9a0", LINE = "#241624";
const limb = (p, a, b, w, col) => { p.stroke([a, b], w + 16, LINE); p.stroke([a, b], w, col); };
/** forearm + sleeve + fist gripping a tool. The working tip sits at canvas (300,500).
 *  tool: 'chisel' | 'mallet' | 'point'; swing in radians rotates about the elbow. */
export const fxHandRig = (p, tool, swing = 0, sleeve = "#e8e2d6") => {
  const g = p.g; g.save();
  const elbow = tool === "mallet" ? [40, 260] : [20, 430];
  g.translate(elbow[0], elbow[1]); g.rotate(swing); g.translate(-elbow[0], -elbow[1]);
  const fist = tool === "mallet" ? [190, 320] : tool === "point" ? [200, 440] : [180, 450];
  limb(p, elbow, [(elbow[0] + fist[0]) / 2, (elbow[1] + fist[1]) / 2], 74, sleeve);
  limb(p, [(elbow[0] + fist[0]) / 2, (elbow[1] + fist[1]) / 2], fist, 46, SKINC);
  if (tool === "chisel") { limb(p, [150, 438], [252, 480], 26, "#8b5a2b"); limb(p, [252, 480], [298, 499], 16, "#a9b1bb"); }
  if (tool === "mallet") { limb(p, [160, 345], [275, 250], 24, "#8b5a2b"); p.poly([[235, 190], [300, 165], [350, 275], [285, 305]], "#a36c39", 12); }
  p.ell(fist[0], fist[1], 40, 36, SKINC, 12);
  if (tool === "point") limb(p, [fist[0] + 25, fist[1] + 12], [300, 500], 20, SKINC);
  else for (const i of [-1, 0, 1]) p.ell(fist[0] + 14 + i * 3, fist[1] + i * 20, 20, 11, SKINC, 8);
  g.restore();
};
// fxRing comes from toon.ts
/** pop-in emotion mark, t 0..1 */
export const fxEmote = (p, t, ch = "!") => {
  const g = p.g, s = t < 0.2 ? t * 6 : 1.2 - Math.min(0.2, t - 0.2);
  g.save(); g.translate(300, 500); g.scale(s, s); g.font = "900 260px Arial Black, Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.lineJoin = "round"; g.lineWidth = 34; g.strokeStyle = LINE; g.strokeText(ch, 0, 0); g.fillStyle = "#ffd23f"; g.fillText(ch, 0, 0); g.restore();
};
/** star impact burst, t 0..1 */
export const fxImpact = (p, t) => {
  const R = 90 + 170 * t, pts = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? R * 0.42 : R; pts.push([300 + Math.cos(a) * r, 500 + Math.sin(a) * r]); }
  p.g.save(); p.g.globalAlpha = Math.max(0, 1 - t * t); p.poly(pts, "#ffe27a", 14);
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = R * 1.2 + 90 * t; p.stroke([[300 + Math.cos(a) * r, 500 + Math.sin(a) * r], [300 + Math.cos(a) * (r + 60), 500 + Math.sin(a) * (r + 60)]], 14, "#ff9a2e"); }
  p.g.restore();
};
/** jagged ground / stone crack, t 0..1 growth */
export const fxCrack = (p, t) => {
  for (const s of [-1, 1]) {
    const pts = [[300, 500]];
    for (let i = 1; i <= 5; i++) pts.push([300 + s * i * 48 * t, 500 + (i % 2 ? -34 : 26) * t]);
    p.stroke(pts, 16);
  }
};
/** shock marks around a head, t 0..1 */
export const fxShockMarks = (p, t) => {
  for (const a of [-2.5, -2.0, -1.57, -1.14, -0.64]) {
    const r0 = 150 + 40 * t, r1 = r0 + 90;
    p.stroke([[300 + Math.cos(a) * r0, 600 + Math.sin(a) * r0], [300 + Math.cos(a) * r1, 600 + Math.sin(a) * r1]], 18);
  }
};
/** floating mote / petal / leaf */
export const fxMote = (p, col = "#fff2b8") => p.ell(300, 500, 90, 60, col, 8);
