// What a guard can see and hear. Shared by every game that has somebody to hide from.
import { THREE, mat } from './gfx/core.js';
export const FAR = 7, WIDE = Math.cos(0.5), HEAR = 5;
// Can you see p from g? Only the tall boxes are in the way
export function clear(g, p, solids) {
  for (const s of solids) {
    if (!s.tall || s.off) continue; let a = 0, b = 1, ok = true;
    for (const [k, lo, hi] of [['x', s.x0, s.x1], ['z', s.z0, s.z1]]) { const d = p[k] - g[k]; if (Math.abs(d) < 1e-6) { if (g[k] < lo || g[k] > hi) ok = false; continue; } let t0 = (lo - g[k]) / d, t1 = (hi - g[k]) / d; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); b = Math.min(b, t1); }
    if (ok && a < b) return false;
  }
  return true;
}
// How quickly somebody notices you, from 0 (not at all) to about 4 a second. ry: which way they are facing
export function notice(g, ry, p, solids, running) {
  const dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz), open = clear(g, p, solids); if (d < 1.2 && open) return 4;
  const c = (dx * Math.sin(ry) + dz * Math.cos(ry)) / (d || 1); let n = 0; if (open && d < FAR && c > WIDE) n = 3 - 2 * d / FAR; if (running && d < HEAR) n = Math.max(n, 1.2); return n;
}
// The light from a torch, on the floor in front of whoever is carrying it. y: how high the floor is
export function torch(env, scene, G, y = 0) {
  const L = [env.light(0, 3, 0, 0xfff0c0, 1.7, 3.6), env.light(0, 3, 0, 0xfff0c0, 1.2, 2.6)], m = mat(env, { unlit: true, vc: false, alpha: true, add: true, double: true, fog: 0, tint: 0xfff0c0, opacity: 0.07 }), g = new THREE.ConeGeometry(1.5, 5.4, 10, 1, true); g.translate(0, -2.7, 0); g.rotateX(-Math.PI / 2 - 0.13);
  const cone = new THREE.Mesh(g, m); cone.renderOrder = 5; scene.add(cone);
  return on => { const r = G.root, a = r.rotation.y, s = Math.sin(a), c = Math.cos(a); L[0].pos.set(r.position.x + s * 3, y + 0.7, r.position.z + c * 3); L[1].pos.set(r.position.x + s * 1.3, y + 0.9, r.position.z + c * 1.3); for (const l of L) l.on = on ? 1 : 0; cone.visible = !!on; cone.position.set(r.position.x + s * 0.3, y + 1.25, r.position.z + c * 0.3); cone.rotation.y = a; };
}
