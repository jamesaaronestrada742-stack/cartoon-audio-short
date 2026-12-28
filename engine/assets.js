// Generic .glb loader. story.js: export const ASSETS = ['name' | { name, at: [x,y,z], rotY, scale }]
// Files come from example/<story>/assets/<name>.sculta. Entries with `at` are auto-placed;
// every model is also passed to buildScene as models[name] (clone() it to reuse).
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';

export async function loadAssets(list, toon, scene) {
  const models = {}, loader = new GLTFLoader();
  for (const entry of list || []) {
    const e = typeof entry === 'string' ? { name: entry } : entry;
    if (!models[e.name]) {
      const gltf = await loader.loadAsync(`./assets/${e.name}.glb`);
      gltf.scene.traverse((o) => {
        if (!o.isMesh) return;
        const m = o.material;
        o.material = toon({ color: m.color, map: m.map || null, vertexColors: !!o.geometry.attributes.color, side: m.side });
        o.castShadow = o.receiveShadow = true;
      });
      models[e.name] = gltf.scene;
    }
    if (e.at) {
      const c = models[e.name].clone();
      c.position.set(...e.at); c.rotation.y = e.rotY || 0; c.scale.setScalar(e.scale || 1);
      scene.add(c);
    }
  }
  return models;
}
