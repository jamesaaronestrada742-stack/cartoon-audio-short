// Framing pass (appended after story.js). Actors walking in or out of frame may touch the 9:16 border; shots that
// hold a group are pulled back so the whole group stays inside it.
CAMS.crowd_laugh = SL.glide({ from: [-2.4, 1.5, 9.6], to: [1.0, 1.6, 9.2], l0: [0.4, 1.3, 2.2], fov: [50, 48], roll: [2, -2], bow: 0.4 });
CAMS.crowd_laugh2 = SL.glide({ from: [1.2, 1.6, 9.2], to: [-2.0, 1.5, 9.6], l0: [0.4, 1.3, 2.2], fov: [48, 50], roll: [-2, 2], bow: 0.4 });
// camera paths that stay clear of the crowd and keep the subject in frame
CAMS.hook_push = SL.push({ from: [3.4, 1.9, 8.2], to: [0.8, 3.2, 5.6], l0: [0, 2.7, 0], fov: [52, 34], roll: [-3, 2] });
CAMS.sculptor_enter = SL.glide({ from: [-5.5, 1.4, 5.5], to: [-1.9, 1.0, 3.3], l0: [-4.3, 1.2, 3.4], l1: [-2.0, 1.2, 1.1], fov: [42, 36], roll: [2, -2], bow: 0.8 });
CAMS.merchant_boast = SL.orbit({ c: [1.7, 1.4, 1.2], r: [2.9, 2.4], a: [55, 115], h: [1.5, 1.3], look: [1.6, 1.5, 1.2], fov: [36, 30] });
CAMS.crown_track = SL.glide({ from: [2.4, 1.2, 4.8], to: [1.2, 0.55, 3.2], l0: [0.9, 1.8, 0.6], l1: [1.6, 0.35, 1.5], fov: [46, 38], roll: [-2, 2], bow: 0.5 });
