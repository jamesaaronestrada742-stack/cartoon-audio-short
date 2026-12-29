// Framing pass (appended after story.js): keeps actors clear of the 9:16 side borders.
// [look x shift, fov multiplier] per shot, found by tools-side search over the sampled actor positions.
for (const [id, [dx, mf]] of Object.entries({
  hook_push: [-1.2, 0.9], hook_crane: [-1.8, 0.7], sculptor_enter: [-1.8, 0.95], merchant_boast: [-0.4, 0.9], girl: [1.8, 0.9],
  silence: [-2.4, 0.9], gasp_crowd: [1, 0.95], lean_low: [0.4, 0.95], crown_fall: [1, 1.05], crown_track: [-0.7, 1],
  outro_face: [-1.8, 1], outro_glide: [0, 1.5], outro: [0, 1.3],
})) {
  const c = CAMS[id], shift = (p) => p && [p[0] + dx, p[1], p[2]];
  CAMS[id] = { ...c, l0: shift(c.l0), l1: shift(c.l1), orbit: c.orbit, fov: c.fov.map((v) => v * mf) };
}
// the crowd shots must hold five people across the frame: pull back, glide gently, look at the group centre
CAMS.crowd_laugh = SL.glide({ from: [-2.4, 1.5, 9.6], to: [1.0, 1.6, 9.2], l0: [0.4, 1.3, 2.2], fov: [50, 48], roll: [2, -2], bow: 0.4 });
CAMS.crowd_laugh2 = SL.glide({ from: [1.2, 1.6, 9.2], to: [-2.0, 1.5, 9.6], l0: [0.4, 1.3, 2.2], fov: [48, 50], roll: [-2, 2], bow: 0.4 });
