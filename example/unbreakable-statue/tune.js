// Framing pass (appended after story.js). Actors walking in or out of frame may touch the 9:16 border; shots that
// hold a group are pulled back so the whole group stays inside it.
CAMS.crowd_laugh = SL.glide({ from: [-2.4, 1.5, 9.6], to: [1.0, 1.6, 9.2], l0: [0.4, 1.3, 2.2], fov: [50, 48], roll: [2, -2], bow: 0.4 });
CAMS.crowd_laugh2 = SL.glide({ from: [1.2, 1.6, 9.2], to: [-2.0, 1.5, 9.6], l0: [0.4, 1.3, 2.2], fov: [48, 50], roll: [-2, 2], bow: 0.4 });
