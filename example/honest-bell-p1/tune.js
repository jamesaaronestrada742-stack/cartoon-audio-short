// Fixes after the first preview sheet (appended after story.js)
// the bell-clapper shots stay outside the tower walls and look through the open belfry
cams.clapper_push = C.push({ from: [-4.6, 9.4, -4.4], to: [-3.4, 10.3, -5.8], l0: [0, 10.55, -7], fov: [34, 22], roll: [-3, 3] });
cams.clapper_crane = C.crane({ low: [-3.6, 1.6, -1.5], high: [-3.6, 10.0, -3.4], l0: [0, 3, -7], l1: [0, 10.5, -7], fov: [52, 34], swing: 0.3 });
// the cottage that stood on Pip's running path moves behind the square
ASSETS.find((a) => a.name === 'cottage' && a.at && a.at[0] === 17).at = [17, 0, -6];
// Pip runs to the river wall: the camera tracks him from the side (he stays in frame the whole way)
cams.pip_run = C.push({ from: [4, 0.8, 7.5], to: [29, 0.9, 3.4], l0: [1.3, 1.0, 3.2], l1: [29.6, 1.0, -1.6], fov: [44, 38], roll: [3, -3] });
// Pip's run uses the same easing as the camera (SL.cam eases with 0.45t + 0.55(1-(1-t)^3)), so the tracking shot keeps him exactly on the look target
{ const w0 = SL.walk, E = (t) => 0.45 * t + 0.55 * (1 - (1 - t) ** 3);
  SL.walk = (f, a, b, p, q) => { const r = w0(f, a, b, p, q), e = E(SL.ramp(f, a, b)); return { ...r, x: p[0] + (q[0] - p[0]) * e, z: p[1] + (q[1] - p[1]) * e }; }; }
