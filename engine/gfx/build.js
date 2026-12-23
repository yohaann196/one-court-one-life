// Collects quads by material and turns them into a few merged, vertex-lit meshes.
import { THREE } from './core.js';

export class Builder {
  constructor(group) { this.group = group; this.b = new Map(); this.solids = []; }
  bucket(m) {
    let b = this.b.get(m);
    if (!b) this.b.set(m, b = { p: [], n: [], u: [], c: [] });
    return b;
  }
  // a,b,c,d counter-clockwise from the front. uv spans [u,v] repeats. `sub` = largest cell edge in metres.
  quad(m, a, b, c, d, { u = 1, v = 1, sub = 0, col = [1, 1, 1], u0 = 0, v0 = 0 } = {}) {
    const k = this.bucket(m), len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
    const nu = sub ? Math.max(1, Math.ceil(len(a, b) / sub)) : 1, nv = sub ? Math.max(1, Math.ceil(len(a, d) / sub)) : 1;
    const at = (s, t) => [0, 1, 2].map(i => (a[i] * (1 - s) + b[i] * s) * (1 - t) + (d[i] * (1 - s) + c[i] * s) * t);
    const e1 = [0, 1, 2].map(i => b[i] - a[i]), e2 = [0, 1, 2].map(i => d[i] - a[i]);
    const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], L = Math.hypot(...n) || 1;
    n[0] /= L; n[1] /= L; n[2] /= L;
    for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
      const s0 = i / nu, s1 = (i + 1) / nu, t0 = j / nv, t1 = (j + 1) / nv;
      const V = [[s0, t0], [s1, t0], [s1, t1], [s0, t0], [s1, t1], [s0, t1]];
      for (const [s, t] of V) { k.p.push(...at(s, t)); k.n.push(...n); k.u.push(u0 + s * u, v0 + t * v); k.c.push(...col); }
    }
  }
  floor(m, x0, z0, x1, z1, y, o = {}) { this.quad(m, [x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], o); }
  ceil(m, x0, z0, x1, z1, y, o = {}) { this.quad(m, [x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], o); }
  // vertical wall from (x0,z0) to (x1,z1); visible side is on the left of that direction of travel... seen from it, left to right
  wall(m, x0, z0, x1, z1, y0, y1, o = {}) { this.quad(m, [x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0], o); }
  box(m, x, y, z, w, h, d, o = {}) { // y is the bottom
    const a = x - w / 2, b = x + w / 2, c = z - d / 2, e = z + d / 2, t = y + h, s = o.scale || 0;
    const q = (u, v) => ({ ...o, u: s ? u / s : 1, v: s ? v / s : 1 });
    this.wall(m, a, e, b, e, y, t, q(w, h)); this.wall(m, b, c, a, c, y, t, q(w, h));
    this.wall(m, b, e, b, c, y, t, q(d, h)); this.wall(m, a, c, a, e, y, t, q(d, h));
    if (!o.open) this.floor(m, a, c, b, e, t, q(w, d));
    if (y > 0.05) this.ceil(m, a, c, b, e, y, q(w, d));
    if (o.solid) this.solid(a, c, b, e);
  }
  solid(x0, z0, x1, z1) { this.solids.push({ x0: Math.min(x0, x1), z0: Math.min(z0, z1), x1: Math.max(x0, x1), z1: Math.max(z0, z1) }); }
  done() {
    const out = [];
    for (const [m, k] of this.b) {
      const g = geo(k), mesh = new THREE.Mesh(g, m);
      mesh.matrixAutoUpdate = false; this.group.add(mesh); out.push(mesh);
      if (m.transparent) mesh.renderOrder = 2;
    }
    this.b.clear(); return out;
  }
}
export function geo(k) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(k.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(k.n, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(k.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(k.c, 3));
  return g;
}

// Push a circle out of axis-aligned solids.
export function collide(p, r, solids) {
  for (let pass = 0; pass < 2; pass++) for (const s of solids) {
    if (s.off) continue;
    const cx = Math.max(s.x0, Math.min(p.x, s.x1)), cz = Math.max(s.z0, Math.min(p.z, s.z1));
    let dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
    if (d >= r) continue;
    if (d > 1e-5) { p.x = cx + dx / d * r; p.z = cz + dz / d * r; continue; }
    const l = p.x - s.x0, R = s.x1 - p.x, t = p.z - s.z0, b = s.z1 - p.z, m = Math.min(l, R, t, b);
    if (m === l) p.x = s.x0 - r; else if (m === R) p.x = s.x1 + r; else if (m === t) p.z = s.z0 - r; else p.z = s.z1 + r;
  }
}
