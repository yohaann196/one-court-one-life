// Walking about in a place, and looking at the things in it. Every game that lets you walk uses this.
import { THREE, mat, clamp, YELLOW } from './gfx/core.js';
import { collide } from './gfx/build.js';
import { audio } from './audio/audio.js';
import { game } from './game.js';
import { ui } from './ui.js';
import { alive } from './stage.js';

const damp = (k, dt) => 1 - Math.exp(-k * dt), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// Of everything you could reach, the one you are looking at. eye and fwd are [x, y, z]
export function best(things, eye, fwd) {
  let hit = null, bs = 0; for (const t of things) { if (t.off) continue; const d = [t.x - eye[0], t.y - eye[1], t.z - eye[2]], L = Math.hypot(...d); if (L > (t.r ?? 2) + 0.4) continue; const a = (d[0] * fwd[0] + d[1] * fwd[1] + d[2] * fwd[2]) / (L || 1); const s = a - 0.1 * L / ((t.r ?? 2) + 0.4) - 0.01 * Math.min(L, 4); if (a > 0.8 && s > bs) { bs = s; hit = t; } } return hit;
}
// Somebody at the other end of the room needs a closer look
export const near = (W, P) => clamp(92 / Math.hypot(P.root.position.x - W.pos.x, P.root.position.z - W.pos.z), 14, 46);
export class Walker {
  // y: how high the floor is. surf: what it sounds like. fast: metres a second, walking and running
  constructor({ x = 0, z = 0, yaw = 0, pitch = -0.03, y = 0, tall = 1.6, r = 0.26, surf = 'lino', fast = [2.6, 4], fov = 64, solids = [], things = [] } = {}) { Object.assign(this, { pos: { x, z }, yaw, pitch, y, tall, r, surf, fast, fov, solids, things }); this.vel = { x: 0, z: 0 }; this.bob = 0; this.t = 0; this.foot = 0.15; this.zoom = fov; this.off = V3(); this.marks = []; }
  get eye() { return V3(this.pos.x, this.y + this.tall, this.pos.z); }
  // Your feet, your neck and the camera. still: you can't move at the moment. Returns whatever you could look at
  step(dt, inp, cam, still = false) {
    this.t += dt; const p = this.pos, A = this.aim; if (!still) { this.yaw -= inp.lx; this.pitch = clamp(this.pitch - inp.ly * (game.settings.invert ? -1 : 1), -1.2, 1.2); }
    const sp = this.fast[inp.run ? 1 : 0], s = Math.sin(this.yaw), c = Math.cos(this.yaw), wx = still ? 0 : (inp.mx * c + inp.mz * s) * sp, wz = still ? 0 : (-inp.mx * s + inp.mz * c) * sp, k = 1 - Math.pow(0.0008, dt), v = this.vel; v.x += (wx - v.x) * k; v.z += (wz - v.z) * k;
    const ox = p.x, oz = p.z; p.x += v.x * dt; p.z += v.z * dt; collide(p, this.r, this.solids); const d = Math.hypot(p.x - ox, p.z - oz); this.bob += d; this.speed = d / Math.max(dt, 1e-4); if ((this.sd = (this.sd || 0) + d) > 0.8) { this.sd = 0; audio.step(this.surf, inp.run ? 1 : 0.8, this.foot = -this.foot); }
    // turn round, and lean in a bit, to look at whoever is talking
    const h = this.y + this.tall + Math.sin(this.bob * 3.9) * 0.022, e = damp(A ? A.k : 9, dt); if (A) { const f = A.from || V3(p.x, h, p.z), o = typeof A.at === 'function' ? A.at() : A.at, dx = o.x - f.x, dy = o.y - f.y, dz = o.z - f.z; this.yaw += wrap(Math.atan2(-dx, -dz) - this.yaw) * e; this.pitch += (clamp(Math.atan2(dy, Math.hypot(dx, dz)), -1.45, 1.45) - this.pitch) * e; this.off.lerp(V3(f.x - p.x, f.y - h, f.z - p.z), e); } else this.off.multiplyScalar(1 - e); this.zoom += ((A?.fov ?? this.fov) - this.zoom) * e;
    cam.position.set(p.x + this.off.x, h + this.off.y, p.z + this.off.z); cam.up.set(0, 1, 0); cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); cam.fov = this.zoom; cam.updateProjectionMatrix(); for (const m of this.marks) { m.visible = !still && !!m.thing.fresh && !m.thing.off; m.position.set(m.thing.mx ?? m.thing.x, (m.thing.my ?? m.thing.y + 0.2) + Math.sin(this.t * 2.4 + m.thing.x) * 0.03, m.thing.mz ?? m.thing.z); m.rotation.y = this.t * 1.6; }
    if (still) return null; const q = Math.cos(this.pitch), C = cam.position; return best(this.things, [C.x, C.y, C.z], [-Math.sin(this.yaw) * q, Math.sin(this.pitch), -Math.cos(this.yaw) * q]);
  }
  // The usual way to use it: walk until you choose something. Resolves with that thing
  update(dt, inp, cam) {
    const E = this.eye; for (const P of this.people || []) { const r = P.root, d = Math.hypot(r.position.x - E.x, r.position.z - E.z); if (P.busy) continue; P.gaze = d < 3.4 ? E : P.looks || null; if (P.seated || P.path) continue; P.ry0 ??= r.rotation.y; const w = wrap((d < 2.6 ? Math.atan2(E.x - r.position.x, E.z - r.position.z) : P.ry0) - r.rotation.y); r.rotation.y += w * Math.min(1, dt * 4); } // they turn round when you come near
    const still = !this.got || ui.busy, t = this.step(dt, inp, cam, still); ui.prompt(t && !still ? t.label : null); if (t && !still && inp.has('act')) this.use(t);
  }
  use(t) { const g = this.got; if (!g) return; this.got = null; ui.prompt(null); audio.ui(1); t.fresh = false; g(t); }
  pick() { this.aim = null; return alive(new Promise(r => { this.got = r; })); }
  // Look at a place, or at somebody's head: at can be a function. from: put your eyes somewhere else while you do
  face(at, { from = null, fov = 46, k = 6 } = {}) { this.aim = at ? { at, from, fov, k } : null; }
  put(x, z, yaw = this.yaw, pitch = -0.03) { this.pos.x = x; this.pos.z = z; this.yaw = yaw; this.pitch = pitch; this.vel.x = this.vel.z = 0; this.off.set(0, 0, 0); this.aim = null; this.zoom = this.fov; }
  // A small yellow light over everything you haven't looked at yet
  mark(scene, env) { for (const m of this.marks) m.removeFromParent(); const g = this.gem ||= new THREE.OctahedronGeometry(0.032), M = this.gemMat ||= mat(env, { unlit: true, vc: false, tint: YELLOW, fog: 0 }); this.marks = this.things.filter(t => t.fresh).map(t => { const m = new THREE.Mesh(g, M); m.scale.y = 1.5; m.thing = t; m.visible = false; scene.add(m); return m; }); }
}
// Is there a way to walk from a to everything? Used by the tests, so that nothing is ever put where nobody can get to it
export function reach(solids, a, things, { r = 0.26, cell = 0.12, box = 14, tall = 1.6 } = {}) {
  const seen = new Set(), key = (i, j) => i * 4096 + j, Q = [[Math.round(a.x / cell), Math.round(a.z / cell)]], left = new Set(things), N = Math.ceil(box / cell); seen.add(key(...Q[0]));
  while (Q.length && left.size) { const [i, j] = Q.shift(), x = i * cell, z = j * cell; for (const t of left) if (Math.hypot(t.x - x, t.y - (t.floor ?? 0) - tall, t.z - z) < (t.r ?? 2) + 0.3) left.delete(t); for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = i + u, n = j + v; if (Math.abs(m) > N * 2 || Math.abs(n) > N * 2 || seen.has(key(m, n))) continue; const p = { x: m * cell, z: n * cell }; if (solids.some(s => !s.off && p.x > s.x0 - r && p.x < s.x1 + r && p.z > s.z0 - r && p.z < s.z1 + r)) continue; seen.add(key(m, n)); Q.push([m, n]); } }
  return [...left];
}
