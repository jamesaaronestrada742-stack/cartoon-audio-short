// Appended after story.js by tools/setup.sh: camera framing tweaks from preview review.
Object.assign(CAMS, {
  crowd_face: { p0: [2.4, 1.7, 8.8], p1: [1.4, 1.6, 7.6], l0: [0.4, 1.3, 3.0], fov: [44, 39], roll: [3, 0] },
  tap_macro: { p0: [-2.1, 1.0, 2.8], p1: [-1.65, 0.82, 2.2], l0: [-0.86, 0.5, 0.58], fov: [34, 28], roll: [-3, -5] },
  point: { p0: [-3.4, 0.6, 3.8], p1: [-3.0, 0.55, 3.2], l0: [-1.0, 0.72, 0.7], fov: [42, 36], roll: [-4, -6] },
  shim_insert: { p0: [-0.95, 0.45, 2.4], p1: [-0.75, 0.35, 2.0], l0: [-0.55, 0.16, 0.48], fov: [32, 27], roll: [4, 6] },
  outro_face: { p0: [-1.4, 1.7, 9.4], p1: [0, 1.6, 8.6], l0: [0.4, 1.35, 3.0], fov: [42, 38] },
});
// keep actors clear of the 9:16 side borders: [look x shift, fov multiplier]
for (const [id, [dx, mf]] of Object.entries({ hook_wide: [0, 0.97], crowd_rope: [0, 1.03], crowd_face: [0, 0.83], silence: [1.2, 0.97], lean_low: [0.2, 1], outro_face: [-0.9, 0.93], outro: [-0.2, 1.25] })) {
  const c = CAMS[id], shift = (p) => p && [p[0] + dx, p[1], p[2]];
  CAMS[id] = { ...c, l0: shift(c.l0), l1: shift(c.l1), fov: c.fov.map((v) => v * mf) };
}
