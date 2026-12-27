FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.sleepy = { eye: ["lid", "lid"], brow: [-2, -2], mouth: "dash" };
FACE.smirk = { eye: ["open", "lid"], brow: [-3, 3], mouth: "smile" };
FACE.strain = { eye: ["slit", "slit"], brow: [6, -6], mouth: "frown" };
FACE.lookDown = { eye: ["lid", "lid"], brow: [-1, 1], mouth: "dash" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  // --- Role-accurate custom cast (v2) ---
  sculptor: {
    tunic: "#eae2d3", skin: "#f0c296", hair: "#4a3121", moustache: "#3d2719",
    bibApron: "#7f5b3c", apronStraps: "#543a24", pocket: true, beltTools: true,
    dust: "#f5f1e8", headband: "#b04736", propL: "chisel", propR: "mallet",
    tunicTrim: "#c8b99d",
  },
  merchant: {
    tunic: "#1f5f5b", skin: "#ebc094", hair: "#322219", goatee: "#322219", stout: true,
    cloak: "#7a263a", tunicTrim: "#e0b548", belt: "#4a2f1d", pouch: "#d9a441",
    beret: "#7a263a", beretPin: "#f2c95c", propR: "coinBag",
  },
  apprentice: {
    tunic: "#6b7454", skin: "#f5c9a0", hair: "#5a3c25",
    bibApron: "#c9b896", apronStraps: "#857456", pocket: true, patches: true,
    cap: "#8c4e32", propR: "broom",
  },
  noble: {
    tunic: "#5c2d6e", skin: "#f2cfb0", hair: "#2b1d18", stout: true,
    cloak: "#8f2228", sash: "#e0b548", tunicTrim: "#e0b548", belt: "#d9a845",
    crown: true,
  },
  smith: {
    tunic: "#45484f", skin: "#d9a67c", hair: "#241b16", beard: "#241b16", stout: true,
    bibApron: "#38271f", apronStraps: "#241812", dust: "#222326",
    headband: "#8f3428", propR: "hammer",
  },
  scholar: {
    tunic: "#2e3c66", skin: "#f2cfb0", hair: "#5b554e",
    sash: "#e8dfd0", collar: "#e8dfd0", tunicTrim: "#d9a845",
    glasses: true, propL: "scroll",
  },
  villagerA: {
    tunic: "#6f8a4b", skin: "#f0c296", hair: "#4d3524",
    strawHat: "#d8bd72", hatBand: "#a84432", belt: "#5a3b2a",
  },
  villagerB: {
    tunic: "#a95c48", skin: "#e6b892", hair: "#2b211c", dress: "#8a3f57",
    hood: "#c9a87c", propL: "basket",
  },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};


/** Draw handheld role prop anchored at hand (hx, hy) */
const drawHandProp = (p, kind, hx, hy, side, u, light) => {
  switch (kind) {
    case "mallet": {
      const ang = side > 0 ? -0.35 : 0.35;
      const dx = Math.sin(ang), dy = -Math.cos(ang);
      const ex = hx + dx * 48 * u, ey = hy + dy * 48 * u;
      p.band([[hx, hy + 8 * u], [ex, ey]], "#8b5a2b", 5.5 * u, 1.8 * u, "round");
      const nx = -dy, ny = dx;
      const hpts = [
        [ex - dx * 10 * u - nx * 18 * u, ey - dy * 10 * u - ny * 18 * u],
        [ex - dx * 10 * u + nx * 18 * u, ey - dy * 10 * u + ny * 18 * u],
        [ex + dx * 10 * u + nx * 18 * u, ey + dy * 10 * u + ny * 18 * u],
        [ex + dx * 10 * u - nx * 18 * u, ey + dy * 10 * u - ny * 18 * u],
      ];
      p.shadedFill(hpts, "#a36c39", "#69411e", light, 18 * u, 0.35);
      p.poly(hpts, null, 2.2 * u);
      break;
    }
    case "chisel": {
      p.band([[hx, hy + 10 * u], [hx - side * 8 * u, hy - 14 * u]], "#6b4423", 5 * u, 1.6 * u, "round");
      const bx = hx - side * 8 * u, by = hy - 14 * u;
      p.poly([[bx - 3 * u, by], [bx + 3 * u, by], [bx - side * 6 * u, by - 22 * u], [bx - side * 12 * u, by - 20 * u]], "#b8c0c8", 1.8 * u);
      break;
    }
    case "hammer": {
      const ex = hx + side * 6 * u, ey = hy - 50 * u;
      p.band([[hx, hy + 10 * u], [ex, ey]], "#7a4a2a", 5 * u, 1.6 * u, "round");
      p.poly(rrect(ex - 16 * u, ey - 10 * u, ex + 16 * u, ey + 8 * u, 3 * u), "#5c626b", 2 * u);
      break;
    }
    case "coinBag": {
      p.ell(hx, hy + 16 * u, 18 * u, 20 * u, "#c49a52", 2.4 * u);
      p.poly([[hx - 8 * u, hy - 2 * u], [hx + 8 * u, hy - 2 * u], [hx + 12 * u, hy - 10 * u], [hx - 12 * u, hy - 10 * u]], "#a87e3c", 2 * u);
      p.band([[hx - 9 * u, hy - 2 * u], [hx + 9 * u, hy - 2 * u]], "#6b3e1e", 3 * u, 1 * u);
      p.ell(hx + 2 * u, hy + 16 * u, 5.5 * u, 5.5 * u, "#f5d35d", 1.2 * u);
      break;
    }
    case "scroll": {
      p.poly(rrect(hx - 6 * u, hy - 24 * u, hx + 8 * u, hy + 24 * u, 4 * u), "#f0e3c4", 2 * u);
      p.band([[hx - 7 * u, hy], [hx + 9 * u, hy]], "#a32e2e", 4 * u, 1 * u);
      p.ell(hx + 1 * u, hy, 4.5 * u, 4.5 * u, "#c43832", 1.2 * u);
      break;
    }
    case "broom": {
      const s0 = [hx - side * 4 * u, hy - 86 * u], s1 = [hx + side * 6 * u, hy + 72 * u];
      p.band([s0, s1], "#8a5a34", 4.2 * u, 1.5 * u, "round");
      const bx = s1[0], by = s1[1];
      p.poly([[bx - 10 * u, by - 4 * u], [bx + 10 * u, by - 4 * u], [bx + 22 * u, by + 34 * u], [bx - 22 * u, by + 34 * u]], "#d8b464", 2.2 * u);
      p.band([[bx - 13 * u, by + 4 * u], [bx + 13 * u, by + 4 * u]], "#8a3c2a", 3.5 * u, 1.2 * u);
      for (let i = -2; i <= 2; i++) p.stroke([[bx + i * 4 * u, by + 6 * u], [bx + i * 7.5 * u, by + 32 * u]], 1.2 * u, "#9e7d34");
      break;
    }
    case "lantern": {
      p.stroke([[hx, hy], [hx, hy + 10 * u]], 2 * u, "#3a2e25");
      p.poly(rrect(hx - 11 * u, hy + 12 * u, hx + 11 * u, hy + 38 * u, 3 * u), "#ffdf78", 2 * u);
      p.poly(rrect(hx - 14 * u, hy + 8 * u, hx + 14 * u, hy + 14 * u, 2 * u), BRASS, 1.6 * u);
      p.poly(rrect(hx - 14 * u, hy + 36 * u, hx + 14 * u, hy + 42 * u, 2 * u), BRASS, 1.6 * u);
      break;
    }
    case "basket": {
      p.ell(hx, hy + 20 * u, 22 * u, 14 * u, "#b98a4a", 2.2 * u);
      p.stroke(ellPts(hx, hy + 14 * u, 16 * u, 16 * u, 180, 360, 0, 14), 2.8 * u, "#805a2c");
      for (let i = -1; i <= 1; i++) p.stroke([[hx - 16 * u, hy + 18 * u + i * 5 * u], [hx + 16 * u, hy + 18 * u + i * 5 * u]], 1.1 * u, "#7a5328");
      break;
    }
  }
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  const torsoL = O.stout ? 1.12 : 1.08, legsL = 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.helmet ? LEATHER : "#5a3b2a";
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.tunic, mul(O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      if (O.cloak) {
        p.band([[tcx - 1.15 * T.a, chin - 0.02 * HH], [tcx + 1.15 * T.a, chin + 0.04 * HH]], O.cloak, 0.22 * HH, 1.6 * u);
      }
      if (O.tunicTrim) {
        p.band([[tcx - 1.3 * T.a, torsoBot - 0.07 * HH], [tcx + 1.3 * T.a, torsoBot - 0.07 * HH]], O.tunicTrim, 0.055 * HH, 1.1 * u);
      }
      if (O.bibApron) {
        const sc = O.apronStraps || "#543a24";
        p.band([[tcx - 0.5 * T.a, chin - 0.06 * HH], [tcx - 0.44 * T.a, chin + 0.26 * HH]], sc, 0.07 * HH, 1.2 * u);
        p.band([[tcx + 0.5 * T.a, chin - 0.06 * HH], [tcx + 0.44 * T.a, chin + 0.26 * HH]], sc, 0.07 * HH, 1.2 * u);
        const ab = [[tcx - 0.58 * T.a, chin + 0.22 * HH], [tcx + 0.58 * T.a, chin + 0.22 * HH], [tcx + 0.68 * T.a, torsoBot + 0.18 * HH], [tcx - 0.68 * T.a, torsoBot + 0.18 * HH]];
        p.poly(ab, O.bibApron, 1.8 * u);
        if (O.pocket) {
          p.poly(rrect(tcx - 0.34 * T.a, torsoBot - 0.52 * HH, tcx + 0.34 * T.a, torsoBot - 0.30 * HH, 3 * u), mul(O.bibApron, [0.88, 0.88, 0.88]), 1.3 * u);
          if (O.beltTools) {
            p.band([[tcx - 0.18 * T.a, torsoBot - 0.52 * HH], [tcx - 0.22 * T.a, torsoBot - 0.68 * HH]], "#8b5a2b", 4 * u, 1 * u);
            p.band([[tcx + 0.08 * T.a, torsoBot - 0.52 * HH], [tcx + 0.12 * T.a, torsoBot - 0.66 * HH]], "#b8c0c8", 3 * u, 1 * u);
          }
        }
        if (O.patches) {
          p.poly(rrect(tcx + 0.16 * T.a, chin + 0.38 * HH, tcx + 0.48 * T.a, chin + 0.56 * HH, 2 * u), "#8a7352", 1.1 * u);
        }
      }
      if (O.sash) p.band([[tcx - 1.0 * T.a, chin - 0.08 * HH], [tcx + 1.1 * T.a, torsoBot - 0.12 * HH]], O.sash, 0.12 * HH, 1.4 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.belt || ((O.apron || O.bibApron) ? "#5a3b2a" : "#e2c27a"), 0.055 * HH, 1.3 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      if (O.pouch) {
        p.ell(tcx + 0.52 * T.a, torsoBot - 0.08 * HH, 0.2 * T.a, 0.12 * HH, O.pouch, 1.6 * u);
        p.ell(tcx + 0.52 * T.a, torsoBot - 0.14 * HH, 2.4 * u, 2.4 * u, "#fff3b0", 0.8 * u);
      }
      if (O.dust) {
        for (let i = 0; i < 10; i++) p.ell(tcx + Math.sin(i * 2.7 + seed) * 0.65 * T.a, chin + (0.28 + ((i * 0.19) % 0.62)) * HH, (2.5 + (i % 3) * 1.4) * u, (1.8 + (i % 2)) * u, O.dust, 0);
      }
      if (O.collar) p.band([[tcx - 0.42 * T.a, chin + 0.03 * HH], [tcx + 0.42 * T.a, chin + 0.03 * HH]], O.collar, 0.07 * HH, 1.3 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  if (O.propL && !opts.noProps) { const [hx, hy] = arms[0].pts[2]; drawHandProp(p, O.propL, hx, hy, -1, u, light); }
  if (O.propR && !opts.noProps) { const [hx, hy] = arms[1].pts[2]; drawHandProp(p, O.propR, hx, hy, 1, u, light); }
  if (opts.propL) { const [hx, hy] = arms[0].pts[2]; drawHandProp(p, opts.propL, hx, hy, -1, u, light); }
  if (opts.propR) { const [hx, hy] = arms[1].pts[2]; drawHandProp(p, opts.propR, hx, hy, 1, u, light); }
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.beret) {
    hatOn(p, { hat: "hair", hair: O.hair || "#3b2a20", jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
    const bp = ellPts(cx + 8 * u * facing, hc - H.b * 0.72, H.a * 1.18, H.b * 0.36, 0, 360, -8 * (facing || 1), 32);
    p.shadedFill(bp, O.beret, mul(O.beret, [0.7, 0.7, 0.75]), light, H.a, 0.35);
    p.inkRing(bp, ow * 0.85, thick);
    p.ell(cx + 4 * u * facing, hc - H.b * 1.05, 5.5 * u, 5.5 * u, O.beretPin || BRASS, 1.5 * u);
  } else if (O.strawHat) {
    const brim = ellPts(cx, hc - H.b * 0.54, H.a * 1.52, H.b * 0.24, 0, 360, 0, 36);
    p.shadedFill(brim, O.strawHat, mul(O.strawHat, [0.8, 0.76, 0.65]), light, H.a * 1.4, 0.3);
    p.inkRing(brim, ow * 0.8, thick);
    const top = ellPts(cx, hc - H.b * 0.62, H.a * 0.82, H.b * 0.44, 180, 360, 0, 28);
    p.shadedFill(top, O.strawHat, mul(O.strawHat, [0.85, 0.8, 0.68]), light, H.a, 0.3);
    p.inkRing(top, ow * 0.8, thick);
    p.band([[cx - H.a * 0.82, hc - H.b * 0.62], [cx + H.a * 0.82, hc - H.b * 0.62]], O.hatBand || "#a84432", 6 * u, 1.4 * u);
  } else if (O.crown) {
    hatOn(p, { hat: "hair", hair: O.hair || "#2b1d18", jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
    const cy = hc - H.b * 0.68, w = H.a * 0.85;
    const cr = [[cx - w, cy], [cx - w * 0.9, cy - 0.55 * H.b], [cx - w * 0.42, cy - 0.25 * H.b], [cx, cy - 0.72 * H.b], [cx + w * 0.42, cy - 0.25 * H.b], [cx + w * 0.9, cy - 0.55 * H.b], [cx + w, cy]];
    p.shadedFill(cr, "#e8be4a", "#a67d20", light, w, 0.35);
    p.inkRing(cr, ow * 0.75, thick);
    for (const [jx, jc] of [[cx, "#c0302c"], [cx - w * 0.48, "#2e7ab8"], [cx + w * 0.48, "#2e7ab8"]]) p.ell(jx, cy - 0.14 * H.b, 4 * u, 4 * u, jc, 1.2 * u);
  } else if (O.hood) {
    const hd = ellPts(cx, hc - H.b * 0.1, H.a * 1.18, H.b * 1.15, 160, 380, 0, 36);
    p.shadedFill(hd, O.hood, mul(O.hood, [0.75, 0.72, 0.7]), light, H.a, 0.3);
    p.inkRing(hd, ow * 0.85, thick);
  } else if (O.cap) {
    hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  } else if (O.headband) {
    hatOn(p, { hat: "hair", hair: O.hair || "#4a3121", jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
    const by = hc - H.b * 0.46;
    p.band([[cx - H.a * 1.03, by], [cx + H.a * 1.03, by]], O.headband, 0.14 * H.b, 1.8 * u, "round");
    p.band([[cx - H.a * 0.98, by], [cx - H.a * 1.32, by + 0.28 * H.b]], O.headband, 0.08 * H.b, 1.3 * u, "round");
  } else if (O.hair) {
    hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  }
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  if (O.goatee) {
    p.poly([[cx + 6 * u * facing - 8 * u, hc + 0.62 * H.b], [cx + 6 * u * facing + 8 * u, hc + 0.62 * H.b], [cx + 6 * u * facing, hc + 0.96 * H.b]], O.goatee, 1.6 * u);
  }
  if (O.glasses) {
    for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 15 * u, hc - 2 * u, 11 * u, 10 * u, "#ffffff44", 2.2 * u);
    p.stroke([[cx + 7 * u * facing - 4 * u, hc - 2 * u], [cx + 7 * u * facing + 4 * u, hc - 2 * u]], 2 * u, INK);
  }
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };
