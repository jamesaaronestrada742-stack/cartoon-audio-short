// Appended after roman.js by tools/setup.sh (same module scope as toon.ts + the cast).
// "open" is not an eye kind in toon.ts and fell through to the dizzy spiral.
FACE.smirk = { eye: ["dot", "lid"], brow: [-3, 3], mouth: "smile" };
// lip-sync variants: `<face>~1` small o, `<face>~2` wide open (chosen per frame by SL.talk from the real audio)
for (const k of Object.keys(FACE)) { FACE[k + "~1"] = { ...FACE[k], mouth: "o" }; FACE[k + "~2"] = { ...FACE[k], mouth: "laugh" }; }

const SKINC = "#f5c9a0", LINE = "#241624", STICK = "#1c1320";
const stick = (p, a, b, w = 22) => p.stroke([a, b], w, STICK);
const blackHand = (p, x, y, r = 24) => { p.ell(x, y, r, r * 0.85, STICK, 6); for (const d of [-1, 0, 1]) p.stroke([[x + r * 0.5, y + d * r * 0.5], [x + r * 1.25, y + d * r * 0.7]], 9, STICK); };

/** knee-bend crouch, k 0..1: feet stay planted, hips and torso drop */
export const romanCrouch = (p, who, opts = {}) => {
  const k = opts.crouch || 0, HH = 2 * headBlob(opts.seed ?? 3, 118, 0).b;
  const bot = 975 - 1.38 * HH, d = 0.72 * HH * k, g = p.g;
  for (const s of [-1, 1]) {
    const pts = [[300 + s * 0.18 * HH, bot + d - 14], [300 + s * (0.2 + 0.42 * k) * HH, (bot + d + 971) / 2], [300 + s * 0.26 * HH, 966]];
    p.stroke(pts, 0.11 * HH, STICK);
    p.stroke([[300 + s * 0.22 * HH, 970], [300 + s * 0.42 * HH, 972]], 0.09 * HH, STICK);
  }
  g.save(); g.translate(0, d); g.beginPath(); g.rect(-300, -900, 1200, bot + 12 + 900); g.clip();
  const point = opts.R === "point";
  romanFront(p, who, point ? { ...opts, R: "belly", propR: "none" } : opts); g.restore();
  if (point) { // thin black stick arm and finger aimed down at the object
    const a1 = [300 + 0.32 * HH, bot - 0.66 * HH + d], el = [300 + 0.85 * HH, bot - 0.42 * HH + d], tip = [300 + 1.3 * HH, bot - 0.08 * HH + d];
    stick(p, a1, el, 0.06 * HH); stick(p, el, tip, 0.06 * HH); blackHand(p, tip[0], tip[1], 0.075 * HH);
    stick(p, tip, [tip[0] + 0.2 * HH, tip[1] + 0.17 * HH], 0.035 * HH);
  }
};

/** Close-up rig: a visible torso with signature thin black stick arms attached, never floating hands.
 *  The working tip sits at canvas (300,500); the torso is partly cropped at the card's left edge.
 *  tool 'chisel': left hand holds a chisel, right hand swings a mallet; swing -1 (raised) .. 0 (contact).
 *  tool 'point': one arm reaches in and points. o = { torso, apron, sleeve } (sleeve only for long-sleeved roles). */
export const fxHandRig = (p, tool, swing = 0, o = {}) => {
  const { torso = "#f2efe6", apron = null, sleeve = null } = o, g = p.g;
  p.ell(30, 800, 160, 340, torso, 12);
  if (apron) { p.poly([[-40, 660], [120, 650], [135, 1010], [-40, 1010]], apron, 10); p.ell(30, 760, 38, 30, "#5a3a1c", 8); }
  const arm = (pts, w = 22) => { for (let i = 0; i + 1 < pts.length; i++) { if (sleeve) p.stroke([pts[i], pts[i + 1]], w * 2.4, sleeve); stick(p, pts[i], pts[i + 1], w); } };
  if (tool === "point") {
    arm([[90, 600], [150, 650], [235, 520]]);
    blackHand(p, 238, 514, 26); stick(p, [255, 508], [300, 500], 13);
    return;
  }
  // chisel in the left hand
  stick(p, [150, 470], [255, 493], 26); p.stroke([[150, 470], [255, 493]], 22, "#8b5a2b"); p.stroke([[255, 493], [300, 500]], 12, "#a9b1bb");
  arm([[105, 600], [160, 660], [215, 515]]); blackHand(p, 212, 512, 24);
  // mallet in the right hand, rotating about the right elbow
  const E = [70, 340];
  arm([[70, 560], E]);
  g.save(); g.translate(E[0], E[1]); g.rotate(swing * 1.05); g.translate(-E[0], -E[1]);
  arm([E, [178, 345]]); blackHand(p, 180, 350, 24);
  stick(p, [178, 345], [150, 440], 24); p.stroke([[178, 345], [150, 440]], 18, "#8b5a2b");
  p.poly([[78, 412], [222, 400], [226, 470], [82, 482]], "#a36c39", 12); p.stroke([[110, 415], [112, 478]], 8, "#7c4e26"); p.stroke([[190, 407], [192, 472]], 8, "#7c4e26");
  g.restore();
};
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
/** flying sparks with gravity, t 0..1 */
export const fxSparks = (p, t) => {
  p.g.save(); p.g.globalAlpha = Math.max(0, 1 - t);
  for (let i = 0; i < 18; i++) {
    const a = i * 2.399 - 1.2, v = 120 + (i * 53 % 190), x = 300 + Math.cos(a) * v * t * 1.5, y = 500 + Math.sin(a) * v * t * 1.5 + 260 * t * t;
    p.stroke([[x, y], [x - Math.cos(a) * 26, y - Math.sin(a) * 26 - 10 * t]], 9, i % 3 ? "#ffd23f" : "#fff3b0");
  }
  p.g.restore();
};
/** stone chips thrown out and falling, t 0..1 */
export const fxDebris = (p, t) => {
  p.g.save(); p.g.globalAlpha = Math.max(0, 1.3 - t);
  for (let i = 0; i < 9; i++) {
    const a = -0.4 - i * 0.33, v = 100 + (i * 41 % 130), x = 300 + Math.cos(a) * v * t * 1.6, y = 520 + Math.sin(a) * v * t * 1.6 + 330 * t * t, r = 14 + (i % 3) * 7;
    p.poly([[x - r, y], [x, y - r], [x + r, y + 2], [x + 3, y + r]], i % 2 ? "#b9a68c" : "#8d7a62", 6);
  }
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
