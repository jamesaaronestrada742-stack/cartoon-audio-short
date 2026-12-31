// Framing pass (appended after story.js). Actors walking in or out of frame may touch the 9:16 border; shots that
// hold a group are pulled back so the whole group stays inside it.
CAMS.crowd_laugh = SL.glide({ from: [-2.4, 1.5, 9.6], to: [1.0, 1.6, 9.2], l0: [0.4, 1.3, 2.2], fov: [50, 48], roll: [2, -2], bow: 0.4 });
CAMS.crowd_laugh2 = SL.glide({ from: [1.2, 1.6, 9.2], to: [-2.0, 1.5, 9.6], l0: [0.4, 1.3, 2.2], fov: [48, 50], roll: [-2, 2], bow: 0.4 });
// camera paths that stay clear of the crowd and keep the subject in frame
CAMS.hook_push = SL.push({ from: [3.4, 1.9, 8.2], to: [0.8, 3.2, 5.6], l0: [0, 2.7, 0], fov: [52, 34], roll: [-3, 2] });
CAMS.sculptor_enter = SL.glide({ from: [-5.5, 1.4, 5.5], to: [-1.9, 1.0, 3.3], l0: [-4.3, 1.2, 3.4], l1: [-2.0, 1.2, 1.1], fov: [42, 36], roll: [2, -2], bow: 0.8 });
CAMS.merchant_boast = SL.orbit({ c: [1.7, 1.4, 1.2], r: [2.9, 2.4], a: [55, 115], h: [1.5, 1.3], look: [1.6, 1.5, 1.2], fov: [36, 30] });
// keeps crown AND merchant in frame and stays clear of the scholar/villagers (camera on the far right, wide lens)
CAMS.crown_track = SL.glide({ from: [3.8, 1.5, 5.8], to: [3.2, 1.0, 4.0], l0: [1.8, 1.2, 1.3], l1: [1.7, 0.75, 1.5], fov: [48, 44], roll: [-2, 2], bow: 0.4 });
// low look-up shot: starts far right of the crowd so no actor fills the lens
CAMS.lean_low = SL.push({ from: [5.0, 0.35, 5.2], to: [4.4, 0.3, 4.4], l0: [0.7, 2.1, 0.2], fov: [46, 40], roll: [4, 8] });
// merchant close-ups shoot from behind the crowd through the gap between villagerB and the scholar (x 1.3-1.6 at z 3.3),
// so no villager card sits next to the lens or between the lens and the merchant
CAMS.merchant_close = SL.push({ from: [0.95, 1.35, 5.4], to: [1.2, 1.4, 4.7], l0: [1.75, 1.3, 1.2], fov: [34, 29], roll: [-4, -5] });
CAMS.merchant_shock = SL.push({ from: [1.1, 1.5, 5.4], to: [1.15, 1.5, 4.6], l0: [1.85, 1.3, 1.15], fov: [37, 31], roll: [-3, 3] });
// gold stanchion posts stay off the sculptor's knees and torso (shim shots) and off the merchant (crown track): camera x shifted past the posts
CAMS.shim_macro = { p0: [-1.4, 1.3, 5.6], p1: [-1.55, 1.1, 5.0], l0: [-0.98, 0.65, 0.6], fov: [32, 30], roll: [1, 3] };
CAMS.shim_insert = { p0: [-2.1, 0.85, 4.8], p1: [-1.55, 0.75, 4.0], l0: [-0.9, 0.7, 0.4], fov: [32, 28], roll: [4, 6] };
CAMS.crown_track = SL.glide({ from: [5.6, 1.5, 5.8], to: [5.0, 1.0, 4.0], l0: [1.8, 1.2, 1.3], l1: [1.7, 0.75, 1.5], fov: [48, 44], roll: [-2, 2], bow: 0.4 });
// The acted Gemini voice makes the merchant's first line 7 s long: split merchant_close into two angles so no shot passes 4 s
{ const i = SHOTS.findIndex((s) => s.id === 'merchant_close'), s = SHOTS[i], mid = Math.floor((s.a + s.b) / 2);
  SHOTS.splice(i, 1, { ...s, b: mid - 1 }, { ...s, id: 'merchant_close2', a: mid }); }
CAMS.merchant_close2 = SL.push({ from: [1.15, 0.95, 5.4], to: [1.3, 1.25, 4.7], l0: [1.75, 1.45, 1.2], fov: [30, 26], roll: [5, 6] });
