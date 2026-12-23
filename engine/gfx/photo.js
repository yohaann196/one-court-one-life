// A photograph, a painting or a live picture of somebody. It is the same low-poly person as everywhere else, in a small
// room of their own, drawn into a picture that hangs on whatever needs it.
import { THREE, Env, mat, dispose, drawInto } from './core.js';
import { Builder } from './build.js';
import { Person, POSE } from './person.js';

const V = a => new THREE.Vector3(...a);
// mesh: what to hang it on. look: who it is. live: draw it again, this many times a second
export function photo(mesh, look, { w = 96, h = 112, back = 0x7ab0c8, floor = back, up = 0x7a7870, down = 0x7a746c, sun = 0x74695c, dir = [0.35, -0.1, 1], pose = () => POSE.stand(0), mood = 'smile', eye = [0, 1.55, 1.5], at = [0, 1.53, 0], fov = 23, turn = 0, y = 0, set, light, live = 0 } = {}) {
  const scene = new THREE.Scene(), env = new Env({ up, down, sun, sunDir: dir, fog: 0, near: 50, far: 60 }), B = new Builder(scene), cam = new THREE.PerspectiveCamera(fov, w / h, 0.1, 20), rt = new THREE.WebGLRenderTarget(w, h, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), P = new Person(env, look, { racket: false, shadow: false });
  scene.background = new THREE.Color(back); rt.texture.keep = true; cam.position.set(...eye); cam.lookAt(V(at)); P.at(0, 0, turn, y); scene.add(P.root); P.setMood(mood); if (light) env.light(...light); const wall = mat(env, { tint: back }); B.quad(wall, [-3, -0.5, -0.9], [3, -0.5, -0.9], [3, 3.5, -0.9], [-3, 3.5, -0.9], { sub: 0.8 }); B.floor(mat(env, { tint: floor }), -3, -0.9, 3, 2, 0, { sub: 0.8 }); set?.(B, env, P); B.done();
  let next = -1, t = 0; mesh.material.uniforms.map.value = rt.texture; mesh.at = n => { t = n; }; // the time inside the picture
  mesh.onBeforeRender = r => { if (t < next) return; next = live ? t + 1 / live : Infinity; P.set(pose(t, P), 1); env.sync(); drawInto(r, rt, scene, cam); };
  mesh.geometry.addEventListener('dispose', () => { P.dispose(); dispose(scene); rt.dispose(); }); return mesh;
}
