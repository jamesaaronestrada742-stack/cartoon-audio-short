// Appended after roman.js by tools/setup.sh (same module scope as toon.ts + the cast).
// "open" is not an eye kind in toon.ts and fell through to the dizzy spiral.
FACE.smirk = { eye: ["dot", "lid"], brow: [-3, 3], mouth: "smile" };

/** star impact burst, t 0..1 */
export const fxImpact = (p, t) => {
  const R = 90 + 170 * t, pts = [];
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? R * 0.42 : R; pts.push([300 + Math.cos(a) * r, 500 + Math.sin(a) * r]); }
  p.g.save(); p.g.globalAlpha = Math.max(0, 1 - t * t); p.poly(pts, "#ffe27a", 14); p.g.restore();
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
