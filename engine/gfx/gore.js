// Blood: droplets that fly, land, and stay where they land for the rest of the week.
import { THREE, mat, clamp, blood } from './core.js';
import { T } from './textures.js';
const N = 420, D = 150, C = 46, R = (a, b) => a + Math.random() * (b - a);

export class Gore {
  // flats: things it can land on [{y,x0,x1,z0,z1}] besides the floor
  constructor(env, group, flats = [], amount = 1) {
    this.env = env; this.group = group; this.flats = flats; this.amount = amount; this.p = []; this.c = []; this.pools = []; this.pi = 0; this.ci = 0; this.jets = []; this.drips = [];
    const inst = (g, m, n) => { const i = new THREE.InstancedMesh(g, m, n); i.frustumCulled = false; i.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let k = 0; k < n; k++) i.setMatrixAt(k, ZERO); group.add(i); return i; };
    this.drops = inst(new THREE.TetrahedronGeometry(1), mat(env, { tint: 0x9c0a10, glow: 0x2c0204, vc: false }), N); this.bits = inst(new THREE.IcosahedronGeometry(1, 0), mat(env, { tint: 0xa83038, glow: 0x1a0404, vc: false }), C); this.bone = inst(new THREE.TetrahedronGeometry(1), mat(env, { tint: 0xd8c4b0, vc: false }), 14);
    const q = new THREE.PlaneGeometry(1, 1); q.rotateX(-Math.PI / 2); this.dec = [0, 1, 2, 3].map(k => { const i = inst(q, mat(env, { map: T.splat(k), alpha: true, offset: 4, vc: false, glow: 0x1c0202 }), D); i.renderOrder = 1; i.n = 0; return i; }); this.sm = inst(q, mat(env, { map: T.smear(), alpha: true, offset: 4, vc: false }), 90); this.sm.n = 0; this.sm.renderOrder = 1; this.q = q;
    this.puffs = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(env, { map: T.glow(), alpha: true, vc: false, unlit: true, tint: 0x8a0c10, fog: 0 })); m.visible = false; m.renderOrder = 4; group.add(m); return m; });
  }
  stamp(x, y, z, s, k = Math.random() * 3 | 0, ry = Math.random() * 6.3, rx = 1) { if (!this.k) return; const i = this.dec[k]; E.set(0, ry, 0); M.compose(V.set(x, y + 0.004 + (i.n % 9) * 0.0004, z), Q.setFromEuler(E), S.set(s * rx, 1, s)); i.setMatrixAt(i.n++ % D, M); i.instanceMatrix.needsUpdate = true; }
  smear(x, z, ry, s = 0.5) { if (!this.k) return; E.set(0, ry, 0); M.compose(V.set(x, 0.006 + (this.sm.n % 9) * 0.0004, z), Q.setFromEuler(E), S.set(s, 1, s * 1.3)); this.sm.setMatrixAt(this.sm.n++ % 90, M); this.sm.instanceMatrix.needsUpdate = true; }
  pool(x, y, z, to = 1.3, time = 14, max) { if (!this.k) return new THREE.Object3D(); const m = new THREE.Mesh(this.q, mat(this.env, { map: T.pool(), alpha: true, offset: 5, vc: false, glow: 0x240406 })); m.renderOrder = 1; m.position.set(x, y + 0.008, z); m.rotation.y = Math.random() * 6; m.scale.setScalar(0.01); this.group.add(m); this.pools.push({ m, to: to * (0.4 + 0.6 * this.k), time, t: 0, max }); return m; }
  get k() { return Math.min(this.amount, blood.k); } // the option can change halfway through a match
  wash() { for (const m of [...this.dec, this.sm, this.drops, this.bits, this.bone, ...this.pools.map(p => p.m)]) m.visible = false; }
  drop(x, y, z, vx, vy, vz, s) { this.p[this.pi++ % N] = { x, y, z, vx, vy, vz, s, on: 1 }; }
  // Out of o, along d (unit), n drops
  burst(o, d, n = 120, speed = 4.5, spread = 0.55) {
    if (!this.k) return; n = Math.round(n * this.k); for (let i = 0; i < n; i++) { const v = speed * R(0.15, 1) ** 1.2; this.drop(o.x + R(-0.03, 0.03), o.y + R(-0.03, 0.03), o.z + R(-0.03, 0.03), (d.x + R(-spread, spread)) * v, (d.y + R(-spread, spread) + 0.16) * v, (d.z + R(-spread, spread)) * v, R(0.004, 0.016) * (Math.random() < 0.1 ? 2 : 1)); }
    const m = this.puffs.find(q => !q.visible); if (m) { m.visible = true; m.position.set(o.x + d.x * 0.15, o.y, o.z + d.z * 0.15); m.t = 0; m.d = d; }
  }
  chunks(o, d, n = 16) { if (this.k < 0.6) return; for (let i = 0; i < n; i++) { const v = R(0.8, 4), b = i % 4 === 0; this.c[this.ci++ % 60] = { b, i: b ? (this.bn = (this.bn || 0) + 1) % 14 : (this.mn = (this.mn || 0) + 1) % C, x: o.x, y: o.y, z: o.z, vx: (d.x + R(-0.6, 0.6)) * v, vy: (d.y + R(-0.2, 0.9)) * v, vz: (d.z + R(-0.6, 0.6)) * v, s: R(0.008, 0.024), r: R(0, 6), w: R(-12, 12), sq: R(0.4, 0.9), n: 0 }; } }
  jet(get, time = 1.8, dir = { x: 1, y: 0.4, z: 0 }) { this.jets.push({ get, t: 0, time, dir }); }
  shot(o, d) { this.burst(o, d, 190, 6, 0.5); this.burst(o, { x: -d.x * 0.6, y: 0.1, z: -d.z * 0.6 }, 30, 2.2, 0.6); this.chunks(o, d, 24); }
  land(p) { for (const f of this.flats) if (p.x > f.x0 && p.x < f.x1 && p.z > f.z0 && p.z < f.z1 && p.y <= f.y + 0.01 && p.y > f.y - 0.12) return f.y; return p.y <= 0.01 ? 0 : -1; }
  update(dt, cam) {
    for (const j of this.jets) { j.t += dt; const o = j.get(); if (Math.random() < 0.9) for (let i = 0; i < 3 * this.k; i++) { const v = (1.1 + Math.abs(Math.sin(j.t * 7)) * 1.4) * (1 - j.t / j.time); this.drop(o.x, o.y, o.z, (j.dir.x + R(-0.15, 0.15)) * v, (j.dir.y + R(-0.1, 0.2)) * v, (j.dir.z + R(-0.15, 0.15)) * v, R(0.006, 0.013)); } } this.jets = this.jets.filter(j => j.t < j.time);
    let any = false; for (let i = 0; i < N; i++) { const p = this.p[i]; if (!p || !p.on) continue; any = true; p.vy -= 9.8 * dt; p.vx *= 1 - 0.7 * dt; p.vz *= 1 - 0.7 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; const y = this.land(p); if (y >= 0) { p.on = 0; const h = Math.hypot(p.vx, p.vz); if (p.s > 0.007 || Math.random() < 0.3) this.stamp(p.x, y, p.z, clamp(p.s * R(7, 17), 0.03, 0.4), Math.random() < 0.3 ? 3 : undefined, Math.atan2(p.vx, p.vz), clamp(1 - h * 0.1, 0.45, 1)); this.drops.setMatrixAt(i, ZERO); continue; }
      V2.set(p.vx, p.vy, p.vz); const l = V2.length(); Q.setFromUnitVectors(UP, V2.normalize()); M.compose(V.set(p.x, p.y, p.z), Q, S.set(p.s, p.s * (1 + l * 0.35), p.s)); this.drops.setMatrixAt(i, M); } if (any || this.was) this.drops.instanceMatrix.needsUpdate = true; this.was = any;
    let moved = false; for (const c of this.c) { if (!c || c.still) continue; moved = true; c.vy -= 9.8 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.r += c.w * dt; const y = this.land(c); if (y >= 0) { c.y = y + c.s * 0.4; if (c.n++ < 1) this.stamp(c.x, y, c.z, c.s * 7, 0); c.vy = Math.abs(c.vy) * 0.25; c.vx *= 0.5; c.vz *= 0.5; c.w *= 0.5; if (c.vy < 0.25) c.still = true; } E.set(c.r, c.r * 0.7, 0); M.compose(V.set(c.x, c.y, c.z), Q.setFromEuler(E), S.set(c.s, c.s * c.sq, c.s * 0.8)); (c.b ? this.bone : this.bits).setMatrixAt(c.i, M); } if (moved) this.bone.instanceMatrix.needsUpdate = this.bits.instanceMatrix.needsUpdate = true;
    for (const p of this.pools) if (p.t < p.time) { p.t += dt; const k = 1 - (1 - clamp(p.t / p.time)) ** 2.4; p.m.scale.setScalar(p.to * k); }
    for (const m of this.puffs) if (m.visible) { m.t += dt; const k = m.t / 0.5; m.scale.setScalar(0.25 + k * 0.9); m.position.x += m.d.x * dt * 0.9; m.position.z += m.d.z * dt * 0.9; m.material.uniforms.uAlpha.value = 0.75 * (1 - k); if (cam) m.quaternion.copy(cam.quaternion); if (k >= 1) m.visible = false; }
  }
}
const M = new THREE.Matrix4(), V = new THREE.Vector3(), V2 = new THREE.Vector3(), S = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0), ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
