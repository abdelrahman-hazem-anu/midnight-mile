// Loading and lighting the 3D shoes of the front window. Everywhere else the shop shows ordinary photos.
import { AmbientLight, Color, DirectionalLight, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, PlaneGeometry, PMREMGenerator, Scene, SphereGeometry, BackSide } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const loader = new GLTFLoader(), kept = new Map(), KEEP = 8;
async function fetchScan(url) {
  const { scene } = await loader.loadAsync(url), { material } = scene.getObjectByProperty('isMesh', true);
  material.map.anisotropy = 4; material.map.minFilter = LinearMipmapLinearFilter; material.map.magFilter = LinearFilter;
  material.roughness = .46; material.envMapIntensity = .8;
  return scene;
}
/** One shoe, one unit long, sitting on y = 0 with its toe towards +x. The last eight stay in memory, so going back to a shoe is instant and a phone never holds the whole shop. */
export async function loadScan(url) {
  const job = kept.get(url) || fetchScan(url); kept.delete(url); kept.set(url, job);
  if (kept.size > KEEP) kept.delete(kept.keys().next().value);
  try { return (await job).clone(); } catch (e) { if (kept.get(url) === job) kept.delete(url); throw e; }
}

/** A dark room with three softboxes, so leather and rubber have something to reflect. */
export function room(renderer) {
  const s = new Scene(), pmrem = new PMREMGenerator(renderer);
  s.add(new Mesh(new SphereGeometry(10, 16, 8), new MeshBasicMaterial({ color: new Color(.022, .03, .075), side: BackSide })));
  const box = (w, h, x, y, z, c, k) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  box(5, 3, 2, 6, 3, '#dfe8ff', 5); box(1.2, 7, 7, 1, 1, '#9db8ff', 3.4); box(1.4, 6, -6, 1.5, -4, '#ff2399', 6);
  const map = pmrem.fromScene(s, .03).texture; pmrem.dispose();
  s.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });
  return map;
}

/** Cool key from the front, magenta lamp from behind. */
export function lamps() {
  const g = new Group();
  const add = (c, k, x, y, z) => { const l = new DirectionalLight(c, k); l.position.set(x, y, z); g.add(l, l.target); };
  add('#f3f5ff', 2.3, 1.6, 2.6, 2.6); add('#7f9cff', 1.5, 2.4, .9, -1.6);
  add('#ff2399', 7.5, -2.4, 1.1, -1.9); add('#ff2399', 2.2, .4, -1.6, -1.4);
  g.add(new AmbientLight('#5468b8', .75));
  return g;
}
