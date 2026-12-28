// Prepended to story.js by tools/setup.sh (no imports allowed in story.js). Everything lives on SL.
const SL = (() => {
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const ramp = (f, a, b) => clamp((f - a) / (b - a));
  const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
  const blink = (f, seed) => { const ph = (f + seed * 13) % (38 + (seed * 17) % 31); return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
  // One camera move per shot: c = { p0, p1, l0, l1, fov: [a, b], roll: [a, b] }. Fast ease-out push that keeps creeping.
  const cam = (c, f, a, b) => {
    const t = ramp(f, a, b), u = 0.45 * t + 0.55 * (1 - (1 - t) ** 3), r = c.roll || [0, 0];
    return { pos: lerp3(c.p0, c.p1, u), look: lerp3(c.l0, c.l1 || c.l0, u), fov: lerp(c.fov[0], c.fov[1], u), roll: lerp(r[0], r[1], u) };
  };
  const kicks = (c, f, list) => {
    for (const k of list) {
      const d = f - k.f;
      if (d >= 0 && d < 9) {
        const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 9);
        c.look = [c.look[0] + s, c.look[1] + s * 2.5, c.look[2]];
        c.roll = (c.roll || 0) + s * 30;
        c.fov -= k.a * 50 * (1 - d / 9);
      }
    }
    return c;
  };
  const walk = (f, a, b, from, to) => {
    const t = ramp(f, a, b), moving = t > 0 && t < 1;
    return { x: lerp(from[0], to[0], t), z: lerp(from[1], to[1], t),
      bob: moving ? Math.abs(Math.sin((f - a) * 0.42)) * 0.07 : 0.008 * Math.sin(f * 0.12),
      roll: moving ? Math.sin((f - a) * 0.42) * 0.05 : 0 };
  };
  // o.crouch (0..1) draws a planted-feet knee bend
  const actor = (T, who, o, x, z, extra = {}) => ({
    key: who + JSON.stringify(o), draw: (p) => { const fn = o.crouch ? T.romanCrouch : T.romanFront; fn && fn(p, who, o); },
    x, y: 0, z, ground: 0, radius: 0.34, ...extra,
  });
  // fx card whose canvas centre sits on world point `pt`
  const fx = (key, draw, pt, s, extra = {}) => ({ key, draw, x: pt[0], y: pt[1] - 1.07 * s, z: pt[2], s, ground: 0, blob: false, shadow: false, order: 5, ...extra });
  return { clamp, smooth, lerp, lerp3, ramp, q, blink, cam, kicks, walk, actor, fx };
})();
