// Camera choreography, appended to SL by tools/setup.sh. Every shot is a living 3D move:
// crane / glide / orbit / push / flythrough, plus a tiny breathing drift so no frame is ever still.
Object.assign(SL, (() => {
  const { lerp, lerp3, ramp } = SL;
  const cr = (a, b, c, d, t) => a.map((_, i) => 0.5 * (2 * b[i] + (-a[i] + c[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (-a[i] + 3 * b[i] - 3 * c[i] + d[i]) * t * t * t));
  const spline = (pts, u) => { const n = pts.length - 1, x = Math.min(u, 0.9999) * n, i = Math.floor(x); return cr(pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(n, i + 2)], x - i); };
  const ease = (t) => 0.45 * t + 0.55 * (1 - (1 - t) ** 3);
  // c: { p0, p1, path?: [via points], orbit?: {c, r:[a,b], a:[deg,deg], h:[a,b]}, l0, l1?, fov:[a,b], roll?:[a,b] }
  const cam = (c, f, a, b) => {
    const u = ease(ramp(f, a, b)), r = c.roll || [0, 0];
    let pos, look;
    if (c.orbit) {
      const o = c.orbit, ang = lerp(o.a[0], o.a[1], u) * Math.PI / 180, rad = lerp(o.r[0], o.r[1], u);
      pos = [o.c[0] + Math.sin(ang) * rad, lerp(o.h[0], o.h[1], u), o.c[2] + Math.cos(ang) * rad];
      look = lerp3(c.l0 || o.c, c.l1 || c.l0 || o.c, u);
    } else {
      pos = c.path ? spline([c.p0, ...c.path, c.p1], u) : lerp3(c.p0, c.p1, u);
      look = lerp3(c.l0, c.l1 || c.l0, u);
    }
    pos = [pos[0] + Math.sin(f * 0.047 + 1) * 0.04, pos[1] + Math.sin(f * 0.031) * 0.025, pos[2] + Math.sin(f * 0.039 + 2) * 0.04];
    look = [look[0] + Math.sin(f * 0.021) * 0.03, look[1] + Math.sin(f * 0.027 + 1) * 0.02, look[2]];
    return { pos, look, fov: lerp(c.fov[0], c.fov[1], u), roll: lerp(r[0], r[1], u) + Math.sin(f * 0.03) * 0.4 };
  };
  // sugar: each returns a camera description for cam()
  const crane = ({ low, high, l0, l1, fov, roll, swing = 1.4 }) => ({ p0: low, p1: high, path: [[lerp(low[0], high[0], 0.5) + swing, lerp(low[1], high[1], 0.45), lerp(low[2], high[2], 0.5)]], l0, l1, fov, roll });
  const glide = ({ from, to, l0, l1, fov, roll, bow = 0.9 }) => ({ p0: from, p1: to, path: [[lerp(from[0], to[0], 0.5) + bow, lerp(from[1], to[1], 0.5) + 0.15, lerp(from[2], to[2], 0.5) - bow * 0.6]], l0, l1, fov, roll });
  const orbit = ({ c, r, a, h, look, look1, fov, roll }) => ({ orbit: { c, r, a, h }, l0: look || c, l1: look1, fov, roll });
  const push = ({ from, to, l0, l1, fov, roll }) => ({ p0: from, p1: to, l0, l1, fov, roll });
  const flythrough = ({ pts, l0, l1, fov, roll }) => ({ p0: pts[0], p1: pts[pts.length - 1], path: pts.slice(1, -1), l0, l1, fov, roll });
  // Calm hold: slows the camera to `slow` x speed for `hold` frames (about 0.27 s) after each big-reaction beat so the face can be
  // read, then runs slightly faster so the shot still ends exactly on time. Feed the result to cam() instead of f.
  const holdWarp = (f, a, b, beats = [], hold = 8, slow = 0.12) => {
    const wins = beats.filter((t) => t >= a && t < b).map((t) => [t, Math.min(b, t + hold)]);
    if (!wins.length) return f;
    const inWin = (g) => wins.some(([s, e]) => g >= s && g < e);
    const H = wins.reduce((n, [s, e]) => n + (e - s), 0), span = b - a;
    if (H >= span) return f;
    const k = (span - slow * H) / (span - H);
    let x = a; const g = Math.floor(Math.min(f, b));
    for (let i = a; i < g; i++) x += inWin(i) ? slow : k;
    return x + (Math.min(f, b) - g) * (inWin(g) ? slow : k);
  };
  return { cam, spline, crane, glide, orbit, push, flythrough, holdWarp };
})());
