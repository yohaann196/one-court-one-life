// Low-poly people. Rigid parts on a skeleton, posed by hand-written functions, no animation files.
// Local forward is +z, their right hand is at -x.
import { THREE, mat, lerp, clamp, smooth, YELLOW } from './core.js';
import { geo } from './build.js';
import { T, faceTex } from './textures.js';

const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const css = h => '#' + h.toString(16).padStart(6, '0');

// A stack of rings [y, rx, rz, cz] turned into a closed, faceted tube.
function tube(k, rings, sides, col, { capTop = true, capBot = true, dx = 0 } = {}) {
  const pt = (r, i) => { const a = (i + 0.5) / sides * Math.PI * 2; return [dx + Math.sin(a) * r[1], r[0], Math.cos(a) * r[2] + (r[3] || 0)]; };
  const tri = (a, b, c) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n) || 1;
    for (const p of [a, b, c]) { k.p.push(...p); k.n.push(n[0] / L, n[1] / L, n[2] / L); k.u.push(p[0] * 2.3 + p[2], p[1] * 2.3); k.c.push(...col); }
  };
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < sides; i++) { // rings run top to bottom
    const a = pt(rings[j], i), b = pt(rings[j], i + 1), c = pt(rings[j + 1], i + 1), d = pt(rings[j + 1], i);
    tri(a, d, c); tri(a, c, b);
  }
  const cap = (r, up) => { const o = [dx, r[0], r[3] || 0]; for (let i = 0; i < sides; i++) up ? tri(o, pt(r, i), pt(r, i + 1)) : tri(o, pt(r, i + 1), pt(r, i)); };
  if (capTop) cap(rings[0], true); if (capBot) cap(rings.at(-1), false);
}
const K = () => ({ p: [], n: [], u: [], c: [] });
const shade = (c, f) => c.map(v => clamp(v * f));

function headGeo() {
  const s = new THREE.SphereGeometry(1, 9, 7).toNonIndexed(), p = s.attributes.position, u = s.attributes.uv, c = [];
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const jaw = y < 0 ? 1 + y * 0.32 : 1;
    u.setXY(i, z > -0.15 ? 0.5 + x * 0.44 : (x >= 0 ? 0.97 : 0.03), 0.5 + y * 0.46);
    p.setXYZ(i, x * 0.098 * jaw, y * 0.138, z * 0.116 * (y < 0 ? 1 + y * 0.12 : 1)); c.push(1, 1, 1);
  }
  s.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); s.computeVertexNormals(); return s;
}
const HEAD = headGeo();

export class Person {
  // look: { skin, shirt, shorts, hair, hairStyle, shoes, band, skirt, long, tall, wide, seed, eyes, age, beard, racket }
  constructor(env, look, { shadow = true, racket = true } = {}) {
    this.look = look = { skin: 0xc99c7c, shirt: 0xe8e4d8, shorts: 0xd8d4c8, hair: 0x33261d, shoes: 0xe8e8e0, ...look };
    this.env = env; this.root = new THREE.Group(); this.j = {}; this.cur = {}; this.t = Math.random() * 9; this.mats = [];
    this.body = this.m({ map: T.cloth() });
    this.faces = {}; this.mood = null;
    this.headMat = this.m({ map: this.face('calm') });
    const skin = hex(look.skin), shirt = hex(look.shirt), shorts = hex(look.shorts), shoes = hex(look.shoes), hair = hex(look.hair), yel = hex(YELLOW), W = look.wide || 1;
    const J = (name, parent, x, y, z, order = 'XYZ') => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.order = order; (parent ? this.j[parent] : this.root).add(g); this.j[name] = g; this.cur[name] = [0, 0, 0]; return g; };
    const add = (name, fn, m = this.body) => { const k = K(); fn(k); const o = new THREE.Mesh(geo(k), m); this.j[name].add(o); return o; };
    J('hips', null, 0, 0.93, 0); J('spine', 'hips', 0, 0.05, 0, 'YXZ'); J('neck', 'spine', 0, 0.53, 0, 'YXZ');
    J('shR', 'spine', -0.2 * W, 0.43, 0, 'YZX'); J('shL', 'spine', 0.2 * W, 0.43, 0, 'YZX'); J('elR', 'shR', 0, -0.28, 0); J('elL', 'shL', 0, -0.28, 0);
    J('haR', 'elR', 0, -0.27, 0); J('haL', 'elL', 0, -0.27, 0);
    J('hpR', 'hips', -0.095, -0.02, 0); J('hpL', 'hips', 0.095, -0.02, 0); J('knR', 'hpR', 0, -0.42, 0); J('knL', 'hpL', 0, -0.42, 0); J('anR', 'knR', 0, -0.42, 0); J('anL', 'knL', 0, -0.42, 0);
    add('hips', k => {
      tube(k, [[0.1, 0.145 * W, 0.105 * W], [-0.02, 0.17 * W, 0.12 * W], [-0.1, 0.165 * W, 0.115 * W]], 8, shorts);
      if (look.skirt) tube(k, [[0.06, 0.155 * W, 0.115 * W], [-0.27, 0.27, 0.24]], 10, shorts, { capTop: false });
    });
    add('spine', k => {
      tube(k, [[0.5, 0.075, 0.065], [0.46, 0.18 * W, 0.09], [0.36, 0.195 * W, 0.115 * W], [0.18, 0.165 * W, 0.112 * W], [0.0, 0.158 * W, 0.112 * W]], 8, shirt);
      tube(k, [[0.6, 0.048, 0.05], [0.48, 0.055, 0.056]], 6, skin);
      if (look.stripe) tube(k, [[0.3, 0.188 * W, 0.12 * W], [0.24, 0.178 * W, 0.12 * W]], 8, hex(look.stripe));
    });
    this.head = new THREE.Mesh(HEAD, this.headMat); this.head.position.set(0, 0.17, 0.012); this.j.neck.add(this.head);
    const hs = look.hairStyle || 'short';
    if (hs !== 'bald') add('neck', k => {
      if (hs === 'cap' || hs === 'visor') {
        const c = hex(look.cap ?? 0xe8e4d8);
        if (hs === 'cap') tube(k, [[0.325, 0.03, 0.04, 0], [0.3, 0.085, 0.1, 0], [0.225, 0.108, 0.126, 0]], 9, c, { capBot: false });
        else { tube(k, [[0.262, 0.105, 0.122, 0], [0.222, 0.108, 0.126, 0]], 9, c, { capTop: false, capBot: false }); tube(k, [[0.32, 0.03, 0.04, -0.01], [0.29, 0.088, 0.1, -0.01], [0.24, 0.103, 0.12, -0.012]], 9, hair, { capBot: false }); }
        tube(k, [[0.235, 0.085, 0.075, 0.12], [0.222, 0.085, 0.075, 0.12]], 7, c);
        tube(k, [[0.23, 0.104, 0.1, -0.03], [0.1, 0.09, 0.08, -0.042]], 8, hair, { capTop: false });
      } else {
        tube(k, [[0.322, 0.03, 0.035, -0.01], [0.3, 0.08, 0.092, -0.008], [0.25, 0.106, 0.122, -0.006], [0.225, 0.107, 0.112, -0.022]], 9, hair, { capBot: false });
        tube(k, [[0.24, 0.106, 0.1, -0.034], [hs === 'long' ? -0.02 : 0.09, hs === 'long' ? 0.1 : 0.088, 0.075, -0.046]], 8, hair, { capTop: false });
        if (hs === 'bun') tube(k, [[0.33, 0.03, 0.03, -0.12], [0.29, 0.055, 0.055, -0.13], [0.24, 0.03, 0.03, -0.13]], 6, hair);
        if (hs === 'tail') tube(k, [[0.27, 0.03, 0.03, -0.12], [0.2, 0.045, 0.04, -0.16], [0.02, 0.02, 0.02, -0.15]], 6, hair);
        if (hs === 'curly') tube(k, [[0.35, 0.05, 0.05, -0.01], [0.31, 0.125, 0.13, -0.02], [0.23, 0.14, 0.13, -0.035], [0.13, 0.115, 0.09, -0.06]], 8, hair);
      }
      if (look.headband) tube(k, [[0.262, 0.109, 0.124, 0], [0.232, 0.11, 0.126, 0]], 9, hex(look.headband), { capTop: false, capBot: false });
    });
    for (const s of ['R', 'L']) {
      add('sh' + s, k => { tube(k, [[0.03, 0.05, 0.05], [0, 0.062, 0.062], [-0.16, 0.055, 0.058]], 6, shirt); tube(k, [[-0.14, 0.042, 0.044], [-0.29, 0.036, 0.038]], 6, look.long ? shirt : skin, { capTop: false }); });
      add('el' + s, k => { tube(k, [[0.01, 0.038, 0.038], [-0.1, 0.037, 0.039], [-0.25, 0.026, 0.028]], 6, look.long ? shirt : skin); if (look.band && s === 'R') this.bandGeo = tube(k, [[-0.19, 0.035, 0.037], [-0.24, 0.034, 0.036]], 6, yel); });
      add('ha' + s, k => tube(k, [[0.03, 0.024, 0.026], [-0.03, 0.038, 0.03], [-0.09, 0.028, 0.028]], 5, skin));
      add('hp' + s, k => { tube(k, [[0.03, 0.09 * W, 0.098 * W], [-0.24, 0.088 * W, 0.092 * W]], 7, look.trousers ? hex(look.trousers) : shorts); tube(k, [[-0.2, 0.066, 0.07], [-0.43, 0.05, 0.053]], 7, look.trousers ? hex(look.trousers) : skin, { capTop: false }); });
      add('kn' + s, k => { tube(k, [[0.02, 0.052, 0.054], [-0.13, 0.05, 0.058, -0.008], [-0.33, 0.034, 0.037]], 6, look.trousers ? hex(look.trousers) : skin); tube(k, [[-0.27, 0.04, 0.042], [-0.4, 0.036, 0.04]], 6, look.trousers ? hex(look.trousers) : [0.93, 0.92, 0.88], { capTop: false }); });
      add('an' + s, k => tube(k, [[0.02, 0.036, 0.05, 0], [-0.04, 0.046, 0.115, 0.045], [-0.09, 0.05, 0.125, 0.05]], 7, shoes));
    }
    if (racket) this.addRacket(yel);
    if (shadow) {
      this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), this.m({ map: T.blob(), alpha: true, unlit: true, vc: false, offset: 2, tint: 0x000000, fog: 0 }));
      this.shadow.rotation.x = -Math.PI / 2; this.shadow.scale.set(1.05, 1.05, 1); this.shadow.position.y = 0.02; this.shadow.renderOrder = 1; this.root.add(this.shadow);
    }
    this.set({}, 1);
  }
  m(o) { const m = mat(this.env, o); this.mats.push(m); return m; }
  addRacket() {
    const g = new THREE.Group(), k = K();
    tube(k, [[0, 0.014, 0.014], [-0.2, 0.013, 0.013]], 5, [0.2, 0.18, 0.17]); tube(k, [[-0.2, 0.01, 0.01], [-0.34, 0.016, 0.01]], 5, hex(this.look.frame ?? 0x8c3b2e));
    const N = 10, ring = i => { const a = i / N * Math.PI * 2; return [Math.sin(a) * 0.125, -0.5 - Math.cos(a) * -0.165]; };
    const f = hex(this.look.frame ?? 0x8c3b2e);
    for (let i = 0; i < N; i++) { const a = ring(i), b = ring(i + 1), t = 0.012, q = (p, z, o) => [p[0] * o, (p[1] + 0.5) * o - 0.5, z];
      const face = (A, B, C, D, n) => { for (const v of [A, B, C, A, C, D]) { k.p.push(...v); k.n.push(...n); k.u.push(0, 0); k.c.push(...f); } };
      face(q(a, t, 1), q(b, t, 1), q(b, t, 0.87), q(a, t, 0.87), [0, 0, 1]); face(q(b, -t, 1), q(a, -t, 1), q(a, -t, 0.87), q(b, -t, 0.87), [0, 0, -1]);
      face(q(a, -t, 1), q(b, -t, 1), q(b, t, 1), q(a, t, 1), [a[0] * 8, 0, 0]); }
    g.add(new THREE.Mesh(geo(k), this.m({ double: true })));
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.3), this.m({ map: T.strings(), cut: true, double: true, vc: false })); s.position.y = -0.5; g.add(s);
    g.position.y = -0.06; this.j.haR.add(g); this.racket = g;
  }
  face(mood) { return this.faces[mood] ||= faceTex({ ...this.look, skin: css(this.look.skin), hair: css(this.look.hair) }, mood); }
  setMood(m) { if (m !== this.mood) { this.mood = m; this.headMat.uniforms.map.value = this.face(m); } }
  setGhost(v) { for (const m of this.mats) m.uniforms.uGhost.value = v; if (this.shadow) this.shadow.visible = v > 0.4; }
  drain(k) { // the colour going out of somebody. 0 alive, 1 not
    const c = new THREE.Color(lerp(1, 0.62, k), lerp(1, 0.64, k), lerp(1, 0.72, k)); this.body.uniforms.uTint.value.copy(c); this.headMat.uniforms.uTint.value.copy(c);
  }
  at(x, z, ry, y = 0) { this.root.position.set(x, y, z); if (ry !== undefined) this.root.rotation.y = ry; return this; }

  // blend toward a pose: { joint: [x,y,z], ... , y: hip height }
  set(p, k = 1) {
    for (const n in this.cur) { const c = this.cur[n], t = p[n] || ZERO; for (let i = 0; i < 3; i++) c[i] += (t[i] - c[i]) * k; this.j[n].rotation.set(c[0], c[1], c[2]); }
    const y = p.y ?? 0.93; this.j.hips.position.y += (y - this.j.hips.position.y) * k;
  }
  lookAt(v, amount = 1, lim = 1.25) { // turn the head toward a world position
    if (v) {
      const p = this.root.position, dx = v.x - p.x, dz = v.z - p.z, body = this.root.rotation.y + this.cur.spine[1] + this.cur.hips[1];
      let a = Math.atan2(dx, dz) - body; a = Math.atan2(Math.sin(a), Math.cos(a));
      const e = Math.atan2((v.y ?? 1.6) - (p.y + this.j.hips.position.y + 0.72), Math.hypot(dx, dz));
      this.hy = (this.hy || 0) + (clamp(a, -lim, lim) * amount - (this.hy || 0)) * (this.snapHead ? 1 : 0.2); this.hx = (this.hx || 0) + (clamp(-e, -0.7, 0.5) * amount - (this.hx || 0)) * 0.2;
      this.j.neck.rotation.set(this.hx - this.cur.spine[0] * 0.8, this.hy, 0);
    }
  }
  dispose() { this.root.removeFromParent(); this.root.traverse(o => { if (o.geometry && o.geometry !== HEAD) o.geometry.dispose(); }); for (const m of this.mats) m.dispose(); for (const k in this.faces) this.faces[k].dispose(); }
}
const ZERO = [0, 0, 0];

// ---- poses --------------------------------------------------------------------------------------------------------
export const POSE = {
  stand: (t) => ({ spine: [0.02 + Math.sin(t * 1.4) * 0.008, 0, 0], shR: [0.05, 0, -0.12], shL: [0.05, 0, 0.12], elR: [-0.2, 0, 0], elL: [-0.2, 0, 0], hpR: [0, 0, -0.04], hpL: [0, 0, 0.04] }),
  rigid: () => ({ shR: [0, 0, -0.05], shL: [0, 0, 0.05] }),
  ready: (t) => { const b = Math.sin(t * 5) * 0.012; return { y: 0.85 + b, spine: [0.32, 0, 0], shR: [-0.55, 0.15, -0.3], shL: [-0.7, -0.3, 0.2], elR: [-1.0, 0, 0], elL: [-1.05, 0, 0], hpR: [-0.42, 0, -0.2], hpL: [-0.42, 0, 0.2], knR: [0.62, 0, 0], knL: [0.62, 0, 0], anR: [-0.2, 0, 0.15], anL: [-0.2, 0, -0.15] }; },
  sit: (t, k = 0) => ({ y: 0.5, spine: [0.1 + Math.sin(t * 0.9 + k) * 0.01, 0, 0], shR: [-0.55, 0, -0.1], shL: [-0.55, 0, 0.1], elR: [-0.75, 0, 0], elL: [-0.75, 0, 0], hpR: [-1.5, 0, -0.08], hpL: [-1.5, 0, 0.08], knR: [1.5, 0, 0], knL: [1.5, 0, 0] }),
  slump: () => ({ y: 0.5, spine: [0.62, 0, 0], neck: [0.5, 0, 0], shR: [-0.75, 0, -0.1], shL: [-0.75, 0, 0.1], elR: [-0.5, 0, 0], elL: [-0.5, 0, 0], hpR: [-1.5, 0, -0.16], hpL: [-1.5, 0, 0.16], knR: [1.5, 0, 0], knL: [1.5, 0, 0] }),
  shake: () => ({ spine: [0.12, 0, 0], shR: [-1.05, 0.2, 0], elR: [-0.45, 0, 0], shL: [0, 0, 0.1], elL: [-0.2, 0, 0] }),
  wave: (t) => ({ shR: [0, 0, -2.6], elR: [0, 0, Math.sin(t * 7) * 0.35], shL: [0, 0, 0.12] }),
  carry: (t) => ({ spine: [0.1, 0, 0], shR: [-0.7, 0, -0.1], shL: [-0.7, 0, 0.1], elR: [-0.5, 0, 0], elL: [-0.5, 0, 0] }),
};
const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const tri = (s, a, b, c) => s < 0 ? mix3(b, a, -s) : mix3(b, c, s); // a at -1, b at 0, c at 1

// Legs for moving at (fwd, side) m/s in the body's own frame.
export function legs(ph, fwd, side, crouch = 0) {
  const v = Math.hypot(fwd, side), a = clamp(v / 5) * 0.85, s = Math.sin(ph), c = Math.cos(ph), f = v ? fwd / v : 0, d = v ? side / v : 0;
  return { y: 0.93 - 0.04 * a - crouch + Math.abs(c) * 0.04 * a,
    hpR: [-s * a * f - 0.15 * a - crouch * 2.6, 0, -0.05 + s * a * 0.45 * d - crouch * 0.8], hpL: [s * a * f - 0.15 * a - crouch * 2.6, 0, 0.05 - s * a * 0.45 * d + crouch * 0.8],
    knR: [Math.max(0, c) * a * 1.5 + 0.12 * a + crouch * 4, 0, 0], knL: [Math.max(0, -c) * a * 1.5 + 0.12 * a + crouch * 4, 0, 0], anR: [-crouch * 1.4, 0, 0], anL: [-crouch * 1.4, 0, 0] };
}
// Upper body through a stroke. s: -1 drawn back, 0 contact, 1 followed through.
export function stroke(kind, right, s, h = 1) {
  if (kind === 'serve' || kind === 'smash') return {
    spine: tri(s, [-0.28, -0.55, 0], [0.1, 0.1, 0.12], [0.6, 0.5, 0]), shR: tri(s, [0, -0.75, -1.55], [0, 0.3, -2.95], [0, 1.5, -0.7]), elR: tri(s, [-2.1, 0, 0], [-0.1, 0, 0], [-0.4, 0, 0]),
    shL: tri(s, [-2.75, 0, 0.1], [-1.2, 0, 0.3], [-0.2, 0, 0.3]), elL: tri(s, [-0.1, 0, 0], [-1.2, 0, 0], [-0.8, 0, 0]) };
  const low = clamp(1 - h, -0.6, 0.8) * 0.75, sl = kind === 'slice' || kind === 'drop', vo = kind === 'volley', lb = kind === 'lob';
  if (right) return {
    spine: tri(s, [0.18, vo ? -0.5 : -1.0, 0], [0.2, 0.05, 0], [0.12, vo ? 0.3 : 0.85, 0]),
    shR: tri(s, [0, vo ? -0.2 : -0.85, sl ? -1.75 : vo ? -1.4 : -1.0 + low * 0.3], [0, 0.4, -1.35 + low], [0, vo ? 0.9 : sl ? 1.4 : 2.0, sl ? -0.95 : lb ? -2.3 : -1.85]),
    elR: tri(s, [vo ? -0.9 : -0.7, 0, 0], [-0.18, 0, 0], [vo ? -0.4 : sl ? -0.3 : -1.15, 0, 0]),
    shL: tri(s, [0, 0.9, 1.25], [0, 0.3, 0.8], [0, -0.5, 0.7]), elL: tri(s, [-0.3, 0, 0], [-0.9, 0, 0], [-1.3, 0, 0]) };
  return {
    spine: tri(s, [0.18, vo ? 0.5 : 1.05, 0], [0.18, 0.1, 0], [0.1, vo ? -0.1 : -0.6, 0]),
    shR: tri(s, [0, vo ? 1.8 : 2.2, sl ? -1.8 : -1.15 + low * 0.3], [0, 1.45, -1.3 + low], [0, vo ? 1.0 : 0.1, sl ? -1.2 : -1.9]),
    elR: tri(s, [-0.9, 0, 0], [-0.15, 0, 0], [-0.25, 0, 0]),
    shL: tri(s, [0, 0.2, 0.9], [0, -0.7, 0.9], [0, 0.6, 1.1]), elL: tri(s, [-1.0, 0, 0], [-0.8, 0, 0], [-0.6, 0, 0]) };
}

// Drive a Person from a simulated player. `fps` lets some of them move at less than the rate of life.
export function animatePlayer(P, q, ball, dt, { facing = null, tossing = false, plan = null, fps = 0, still = false } = {}) {
  P.acc = (P.acc || 0) + dt; if (fps && P.acc < 1 / fps) return false;
  const d = P.acc; P.acc = 0; P.t += d;
  const ry = facing ?? (q.s > 0 ? Math.PI : 0);
  P.root.position.x = q.x; P.root.position.z = q.z; P.root.rotation.y = ry;
  const c = Math.cos(ry), s = Math.sin(ry), fwd = q.vx * s + q.vz * c, side = q.vx * c - q.vz * s, v = Math.hypot(fwd, side);
  P.ph = (P.ph || 0) + d * (3 + v * 2.3);
  let pose;
  const moving = v > 0.35;
  pose = moving ? { ...POSE.ready(P.t), ...legs(P.ph, fwd, side, 0.03), spine: [0.24 + clamp(fwd / 12, -0.2, 0.25), 0, clamp(-side / 22, -0.25, 0.25)] } : (still ? POSE.stand(P.t) : POSE.ready(P.t));
  if (moving) { const a = Math.sin(P.ph) * clamp(v / 6) * 0.6; pose.shL = [-0.5 - a, 0, 0.25]; pose.shR = [-0.5 + a, 0, -0.3]; }
  let k = 1 - Math.pow(0.0004, d), st = null;
  if (q.swing) {
    const t = q.swing.t; st = stroke(q.swing.kind, q.swing.right, smooth(t / 0.28), q.swing.y); k = t < 0.34 ? 0.75 : k * 0.5;
    if (t > 0.42) st = null;
  } else if (tossing) { st = stroke('serve', true, ball.vy > 1.5 ? -0.55 : -1); }
  else if (plan && (q.armed || (q.i === 1 && q.eta < 0.55))) {
    const right = q.s > 0 ? plan.x >= q.x : plan.x <= q.x, kind = plan.y > 1.95 ? 'smash' : (q.armed && q.armed !== 'top' ? q.armed : plan.n === 0 ? 'volley' : 'top');
    const s1 = q.eta < 0.13 ? -clamp(q.eta / 0.13) : -clamp(0.55 + (q.charge || 0.6) * 0.6);
    st = stroke(kind, right, s1, plan.y); if (q.eta < 0.13) k = 0.7;
  }
  if (st) pose = { ...pose, ...st };
  P.set(pose, clamp(k)); return true;
}
export function walkPose(P, dt, v) { P.t += dt; P.ph = (P.ph || 0) + dt * (2.2 + v * 3.6); const a = Math.sin(P.ph) * 0.45 * clamp(v); P.set({ ...legs(P.ph, v * 2.6, 0), spine: [0.05, 0, 0], shR: [a, 0, -0.1], shL: [-a, 0, 0.1], elR: [-0.35, 0, 0], elL: [-0.35, 0, 0] }, 0.4); }

// ---- the crowd ----------------------------------------------------------------------------------------------------
// One seated body and one head, instanced. Heads turn individually.
function bake(P, pick) {
  P.root.updateMatrixWorld(true); const k = K(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  P.root.traverse(o => {
    if (!o.isMesh || !pick(o)) return; const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = g.attributes.color; nm.getNormalMatrix(o.matrixWorld);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); k.p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); k.n.push(v.x, v.y, v.z); k.u.push(u.getX(i), u.getY(i)); c ? k.c.push(c.getX(i), c.getY(i), c.getZ(i)) : k.c.push(1, 1, 1); }
  });
  return geo(k);
}
// Far-off people get far fewer sides. Nobody has ever noticed.
function lowBody(standing) {
  const k = K(), W = [1, 1, 1], S = [0.6, 0.59, 0.55], F = [0.66, 0.59, 0.54], y = standing ? 0.93 : 0.5;
  tube(k, [[y + 0.52, 0.09, 0.07], [y + 0.42, 0.19, 0.1], [y, 0.155, 0.11]], 5, W, { capBot: false });
  if (standing) tube(k, [[0.93, 0.17, 0.11], [0.05, 0.13, 0.08]], 4, S, { capTop: false, capBot: false });
  else for (const s of [-0.09, 0.09]) { const b = [s - 0.07, s + 0.07], q = (A, B, C, D, n) => { for (const v of [A, B, C, A, C, D]) { k.p.push(...v); k.n.push(...n); k.u.push(0, 0); k.c.push(...S); } }; q([b[0], y + 0.07, 0.46], [b[1], y + 0.07, 0.46], [b[1], y + 0.07, 0], [b[0], y + 0.07, 0], [0, 1, 0]); q([b[0], 0.04, 0.46], [b[1], 0.04, 0.46], [b[1], y + 0.07, 0.46], [b[0], y + 0.07, 0.46], [0, 0, 1]); }
  for (const s of [-1, 1]) tube(k, [[y + 0.44, 0.045, 0.05], [y + 0.12, 0.035, 0.04, standing ? 0 : 0.12]], 4, F, { dx: s * 0.21, capBot: false });
  return geo(k);
}
export class Crowd {
  // seats: [{x,y,z,ry,shirt,hair,skin,far}]
  constructor(env, seats, { standing = false } = {}) {
    this.seats = seats; this.group = new THREE.Group(); this.f = 0;
    const G = { skin: 0xd8c4b4, shirt: 0xffffff, shorts: 0x9a968c, hair: 0xffffff, shoes: 0x77736c };
    const P = new Person(env, G, { shadow: false, racket: false }); P.set(standing ? POSE.rigid() : POSE.sit(0), 1);
    this.headY = P.j.hips.position.y + 0.05 + 0.53; this.headZ = standing ? 0 : 0.05;
    const inNeck = o => { for (let a = o; a; a = a.parent) if (a === P.j.neck) return true; return false; };
    const bg = bake(P, o => !inNeck(o));
    P.j.hips.position.set(0, 0, 0); for (const n of ['hips', 'spine']) P.j[n].rotation.set(0, 0, 0); P.j.spine.position.set(0, 0, 0); P.j.neck.position.set(0, 0, 0); P.j.neck.rotation.set(0, 0, 0);
    const hg = bake(P, o => o === P.head), ag = bake(P, o => inNeck(o) && o !== P.head), lk = K(); tube(lk, [[0.325, 0.05, 0.05, 0], [0.24, 0.11, 0.125, -0.005], [0.1, 0.09, 0.09, -0.045]], 5, [1, 1, 1], { capBot: false }); const la = geo(lk), lb = lowBody(standing);
    const lh = new THREE.SphereGeometry(1, 6, 4).toNonIndexed(), p = lh.attributes.position, u = lh.attributes.uv, c1 = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); u.setXY(i, z > -0.15 ? 0.5 + x * 0.44 : (x >= 0 ? 0.97 : 0.03), 0.5 + y * 0.46); p.setXYZ(i, x * 0.095, 0.17 + y * 0.138, 0.012 + z * 0.112); c1.push(1, 1, 1); } lh.setAttribute('color', new THREE.Float32BufferAttribute(c1, 3)); lh.computeVertexNormals();
    this.faceTex = faceTex({ skin: '#d8c4b4', hair: '#3a3230', seed: 11 }, 'still'); const c = new THREE.Color();
    this.bodyM = mat(env, { map: T.cloth(), double: true }); this.headM = mat(env, { map: this.faceTex }); this.hairM = mat(env, {});
    seats.forEach(s => { s.yaw = 0; s.pitch = 0; s.lag = 0.05 + Math.random() * 0.12; });
    this.layers = [false, true].map(far => {
      const list = seats.filter(s => !!s.far === far); if (!list.length) return null; const mk = (g, m, col) => { const i = new THREE.InstancedMesh(g, m, list.length); i.frustumCulled = false; i.instanceMatrix.setUsage(THREE.DynamicDrawUsage); list.forEach((s, n) => i.setColorAt(n, c.setRGB(...hex(col(s))))); this.group.add(i); return i; };
      return { list, b: mk(far ? lb : bg, this.bodyM, s => s.shirt ?? 0xb8b4ac), h: mk(far ? lh : hg, this.headM, s => s.skin ?? 0xcfc4bc), a: mk(far ? la : ag, this.hairM, s => s.hair ?? 0x4a4440) };
    }).filter(Boolean);
    P.dispose(); this.place(true);
  }
  place(all) {
    const m = new THREE.Matrix4(), e = new THREE.Euler(), q = new THREE.Quaternion(), p = new THREE.Vector3(), o = new THREE.Vector3(); this.f++;
    for (const L of this.layers) {
      if (!all && L.list[0].far && this.f % 2) continue;
      L.list.forEach((s, i) => {
        const k = s.gone ? 0.0001 : 1; o.set(k, k, k);
        m.compose(p.set(s.x, s.y, s.z), q.setFromEuler(e.set(0, s.ry, 0)), o); L.b.setMatrixAt(i, m);
        p.set(s.x + Math.sin(s.ry) * this.headZ, s.y + this.headY, s.z + Math.cos(s.ry) * this.headZ);
        m.compose(p, q.setFromEuler(e.set(s.pitch, s.ry + s.yaw, 0, 'YXZ')), o); L.h.setMatrixAt(i, m); L.a.setMatrixAt(i, m);
      });
      for (const x of [L.b, L.h, L.a]) x.instanceMatrix.needsUpdate = true;
    }
  }
  // target(seat, i) -> {x,y,z} to look at, or null to face front
  update(target) {
    this.seats.forEach((s, i) => {
      const t = target(s, i); let yaw = 0, pit = 0;
      if (t) { let a = Math.atan2(t.x - s.x, t.z - s.z) - s.ry; a = Math.atan2(Math.sin(a), Math.cos(a)); const lim = t.any ? 3.1 : 1.35; yaw = clamp(a, -lim, lim); pit = clamp(-Math.atan2(t.y - s.y - this.headY, Math.hypot(t.x - s.x, t.z - s.z)), -0.5, 0.5); }
      s.yaw += (yaw - s.yaw) * (t?.k ?? s.lag); s.pitch += (pit - s.pitch) * s.lag;
    }); this.place();
  }
}
