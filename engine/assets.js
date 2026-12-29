// Generic .glb loader. story.js: export const ASSETS = ['name' | { name, at: [x,y,z], rotY, scale, lod: { name, dist } }]
// Files come from example/<story>/assets/<name>.sculta. Entries with `at` are auto-placed; every model is also
// passed to buildScene as models[name] (clone() it to reuse). `lod` swaps in a simpler model (e.g. tree_far)
// beyond `dist` metres from the camera: near = full detail, mid = lighter, far = silhouette.
import * as THREE from './lib/three.module.js';
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';

export async function loadAssets(list, toon, scene) {
  const models = {}, loader = new GLTFLoader();
  const entries = (list || []).map((e) => (typeof e === 'string' ? { name: e } : e));
  const names = new Set(entries.flatMap((e) => [e.name, e.lod && e.lod.name].filter(Boolean)));
  for (const name of names) {
    const gltf = await loader.loadAsync(`./assets/${name}.glb`);
    gltf.scene.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      o.material = toon({ color: m.color, map: m.map || null, vertexColors: !!o.geometry.attributes.color, side: m.side });
      o.castShadow = o.receiveShadow = true;
    });
    models[name] = gltf.scene;
  }
  for (const e of entries) {
    if (!e.at) continue;
    const near = models[e.name].clone();
    let obj = near;
    if (e.lod) { obj = new THREE.LOD(); obj.addLevel(near, 0); obj.addLevel(models[e.lod.name].clone(), e.lod.dist); }
    obj.position.set(...e.at); obj.rotation.y = e.rotY || 0; obj.scale.setScalar(e.scale || 1);
    scene.add(obj);
  }
  return models;
}
