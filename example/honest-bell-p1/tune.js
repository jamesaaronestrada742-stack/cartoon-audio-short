// Fixes after the first preview sheet (appended after story.js)
// the bell-clapper shots stay outside the tower walls and look through the open belfry
cams.clapper_push = C.push({ from: [-4.6, 9.4, -4.4], to: [-3.4, 10.3, -5.8], l0: [0, 10.55, -7], fov: [34, 22], roll: [-3, 3] });
cams.clapper_crane = C.crane({ low: [-3.6, 1.6, -1.5], high: [-3.6, 10.0, -3.4], l0: [0, 3, -7], l1: [0, 10.5, -7], fov: [52, 34], swing: 0.3 });
// the cottage that stood on Pip's running path moves behind the square
ASSETS.find((a) => a.name === 'cottage' && a.at && a.at[0] === 17).at = [17, 0, -6];
