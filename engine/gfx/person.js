// Low-poly people. Rigid parts on a skeleton, posed by hand-written functions, no animation files.
// Local forward is +z, their right hand is at -x.
import { THREE, mat, lerp, clamp, smooth, YELLOW, blood } from './core.js';
import { geo } from './build.js';
import { T, faceTex, rnd } from './textures.js';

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
    this.env = env; this.root = new THREE.Group(); this.root.rotation.order = 'YXZ'; this.parts = {}; this.j = {}; this.cur = {}; this.t = Math.random() * 9; this.mats = [];
    this.body = this.m({ map: T.cloth() });
    this.faces = {}; this.mood = null;
    this.headMat = this.m({ map: this.face('calm') });
    const skin = hex(look.skin), shirt = hex(look.shirt), shorts = hex(look.shorts), shoes = hex(look.shoes), hair = hex(look.hair), yel = hex(YELLOW), W = look.wide || 1;
    const J = (name, parent, x, y, z, order = 'XYZ') => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.order = order; (parent ? this.j[parent] : this.root).add(g); this.j[name] = g; this.cur[name] = [0, 0, 0]; return g; };
    const add = (name, fn, m = this.body) => { const k = K(); fn(k); const o = new THREE.Mesh(geo(k), m); this.j[name].add(o); (this.parts[name] ||= []).push(o); return o; };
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
      if (look.tie) { const c = hex(look.tie), w = [0.9, 0.89, 0.85], q = (a, b, c2, d, col) => { for (const v of [a, b, c2, a, c2, d]) { k.p.push(...v); k.n.push(0, 0, 1); k.u.push(0, 0); k.c.push(...col); } }; q([-0.05, 0.3, 0.136], [0.05, 0.3, 0.136], [0.055, 0.485, 0.112], [-0.055, 0.485, 0.112], w); q([-0.016, 0.24, 0.142], [0.016, 0.24, 0.142], [0.012, 0.48, 0.118], [-0.012, 0.48, 0.118], c); q([0.075, 0.33, 0.13], [0.115, 0.33, 0.12], [0.115, 0.38, 0.119], [0.075, 0.38, 0.129], hex(0xd8c070)); }
      if (look.scarf) { const c = hex(look.scarf); tube(k, [[0.6, 0.07, 0.074, 0.006], [0.56, 0.092, 0.096, 0.006], [0.49, 0.086, 0.09, 0.004]], 9, c); tube(k, [[0.52, 0.036, 0.02, 0.122], [0.3, 0.04, 0.02, 0.142], [0.16, 0.044, 0.018, 0.136]], 6, shade(c, 0.86), { dx: 0.045 }); }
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
      add('ha' + s, k => tube(k, [[0.03, 0.024, 0.026], [-0.03, 0.038, 0.03], [-0.09, 0.028, 0.028]], 5, look.glove ? hex(look.glove) : skin));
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
  addRacket() { // a bat. Red one side, black the other
    const g = new THREE.Group(), k = K(); tube(k, [[0.02, 0.014, 0.012], [-0.1, 0.012, 0.01]], 6, [0.62, 0.45, 0.28]); const n = 12, f = hex(this.look.frame ?? 0xb02a24), tri = (z, c) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832, v = [[0, -0.175, z], [Math.sin(a) * 0.082, -0.175 - Math.cos(a) * 0.088, z], [Math.sin(b) * 0.082, -0.175 - Math.cos(b) * 0.088, z]]; if (z > 0) v.reverse(); for (const q of v) { k.p.push(...q); k.n.push(0, 0, Math.sign(z)); k.u.push(0, 0); k.c.push(...c); } } }; const dk = [0.09, 0.09, 0.1], fl = this.look.flip; tri(0.006, fl ? dk : f); tri(-0.006, fl ? f : dk);
    g.add(new THREE.Mesh(geo(k), this.m({ double: true }))); g.position.y = -0.05; this.j.haR.add(g); this.racket = g;
  }
  face(mood, talk = false) { const w = blood.k && this.wound || null, b = this.bloody || 0; return this.faces[mood + talk + w + b] ||= faceTex({ ...this.look, skin: css(this.look.skin), hair: css(this.look.hair) }, mood, { wound: w, blood: b, talk }); }
  setMood(m, talk = false) { const k = m + talk + (this.wound || '') + (this.bloody || 0); this.want = m; if (k !== this.mood) { this.mood = k; this.headMat.uniforms.map.value = this.face(m, talk); } }
  // Mouth moving while they speak; a blink now and then
  live(dt) { if (!this.mood) this.setMood('calm'); if (this.wound) return; this.lt = (this.lt || 0) + dt; const m = this.want || 'calm'; if (this.talking > 0) { this.talking -= dt; this.setMood(m, Math.sin(this.lt * 31) + Math.sin(this.lt * 19) > 0); this.want = m; } else if (this.mood.includes('true')) this.setMood(m); }
  stain(n = 1, y0 = 0.1) { // soaks through the cloth from the top down
    if (!blood.k) return; this.bloody = clamp((this.bloody || 0) + 0.35 * n); const h = (x, y, z) => { const v = Math.sin(x * 91.7 + y * 47.3 + z * 63.1 + this.bloody * 9) * 4375.5; return v - Math.floor(v); };
    for (const name of ['spine', 'shR', 'shL', 'elR', 'elL']) for (const o of (this.parts[name] || []).slice(0, 1)) { const c = o.geometry.attributes.color, p = o.geometry.attributes.position; for (let i = 0; i < c.count; i++) { const y = p.getY(i), top = name === 'spine' ? clamp((y - y0) / 0.35) : 0.5, k = clamp((h(Math.round(p.getX(i) * 60), Math.round(y * 60), Math.round(p.getZ(i) * 60)) * 1.3 - 0.75 + top * 0.75) * n); if (k > 0) c.setXYZ(i, lerp(c.getX(i), 0.4, k), lerp(c.getY(i), 0.03, k), lerp(c.getZ(i), 0.05, k)); } c.needsUpdate = true; } this.setMood(this.want || 'calm');
  }
  // In at one temple, out at the other. side is theirs: 'R' or 'L'
  shoot(side = 'R') {
    this.wound = side; this.setMood('dead'); this.stain(1.6, 0.25); const s = side === 'R' ? 1 : -1, k = K(), red = [0.5, 0.03, 0.05], dk = [0.2, 0.01, 0.02], bone = [0.84, 0.76, 0.66], hair = hex(this.look.hair);
    const tri = (a, b, c, col) => { for (const v of [a, b, c]) { k.p.push(...v); k.n.push(s * 0.8, 0.4, 0); k.u.push(0, 0); k.c.push(...col); } }, n = 11, ring = (r, x, j) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.2832, q = r * (1 + (rnd() - 0.5) * j); return [s * (x + (rnd() - 0.5) * 0.02), 0.2 + Math.cos(a) * q, 0.0 + Math.sin(a) * q * 1.1]; });
    const A = ring(0.082, 0.082, 0.5), B1 = ring(0.055, 0.112, 0.4), C1 = ring(0.03, 0.07, 0.3); for (let i = 0; i < n; i++) { const j = (i + 1) % n; tri(A[i], A[j], B1[i], i % 3 ? red : hair); tri(B1[i], A[j], B1[j], i % 4 === 1 ? bone : red); tri(B1[i], B1[j], C1[i], dk); tri(C1[i], B1[j], C1[j], dk); tri(C1[i], C1[j], [s * 0.06, 0.2, 0], [0.09, 0, 0.01]); if (i % 3 === 0) { const o = B1[i]; tri(o, [o[0] + s * 0.035, o[1] + (o[1] - 0.2) * 0.9, o[2] * 1.7], [o[0], o[1] - 0.012, o[2] + 0.012], i % 2 ? bone : hair); } }
    if (!blood.k) return; const o = new THREE.Mesh(geo(k), this.m({ double: true, glow: 0x100102 })); this.j.neck.add(o); this.hole = o;
  }
  setGhost(v) { for (const m of this.mats) m.uniforms.uGhost.value = v; if (this.shadow) this.shadow.visible = v > 0.4; }
  drain(k) { // the colour going out of somebody. 0 alive, 1 not
    const c = new THREE.Color(lerp(1, 0.62, k), lerp(1, 0.64, k), lerp(1, 0.72, k)); this.body.uniforms.uTint.value.copy(c); this.headMat.uniforms.uTint.value.copy(c);
  }
  at(x, z, ry, y = 0) { this.root.position.set(x, y, z); if (ry !== undefined) this.root.rotation.y = ry; return this; }

  // blend toward a pose: { joint: [x,y,z], ... , y: hip height }
  set(p, k = 1) {
    for (const n in this.cur) { const c = this.cur[n], t = p[n] || ZERO; for (let i = 0; i < 3; i++) c[i] += (t[i] - c[i]) * k; this.j[n].rotation.set(c[0], c[1], c[2]); }
    const y = p.y ?? 0.93; this.pose = p; this.j.hips.position.y += (y - this.j.hips.position.y) * k;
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
  dispose() { this.root.removeFromParent(); this.root.traverse(o => { if (o.geometry && o.geometry !== HEAD) o.geometry.dispose(); const t = o.material?.uniforms?.map?.value; if (t && !t.keep) t.dispose(); }); for (const m of this.mats) m.dispose(); for (const k in this.faces) this.faces[k].dispose(); }
}
const ZERO = [0, 0, 0];

const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const mixPose = (a, b, k) => { const o = { y: lerp(a.y ?? 0.93, b.y ?? 0.93, k) }; for (const n of new Set([...Object.keys(a), ...Object.keys(b)])) if (n !== 'y') o[n] = mix3(a[n] || ZERO, b[n] || ZERO, k); return o; };
const tri = (s, a, b, c) => s < 0 ? mix3(b, a, -s) : mix3(b, c, s);

// ---- poses --------------------------------------------------------------------------------------------------------
const sit = { y: 0.5, hpR: [-1.5, 0, -0.1], hpL: [-1.5, 0, 0.1], knR: [1.5, 0, 0], knL: [1.5, 0, 0] };
export const POSE = {
  stand: t => ({ spine: [0.03 + Math.sin(t * 1.4) * 0.01, 0, 0], shR: [0.05, 0, -0.12], shL: [0.05, 0, 0.12], elR: [-0.25, 0, 0], elL: [-0.25, 0, 0], hpR: [0, 0, -0.04], hpL: [0, 0, 0.04] }),
  ready: t => { const b = Math.sin(t * 6) * 0.012; return { y: 0.83 + b, spine: [0.4, 0, 0], shR: [-0.35, 0.1, -0.42], shL: [-0.55, -0.2, 0.36], elR: [-1.35, 0, 0], elL: [-1.2, 0, 0], hpR: [-0.5, 0, -0.24], hpL: [-0.5, 0, 0.24], knR: [0.72, 0, 0], knL: [0.72, 0, 0], anR: [-0.22, 0, 0.2], anL: [-0.22, 0, -0.2] }; },
  sit: (t, k = 0) => ({ ...sit, spine: [0.1 + Math.sin(t * 0.9 + k) * 0.012, 0, 0], shR: [-0.55, 0, -0.1], shL: [-0.55, 0, 0.1], elR: [-0.75, 0, 0], elL: [-0.75, 0, 0] }),
  slump: (t, k = 0) => ({ ...sit, spine: [0.12 + (k % 3) * 0.16, 0, [0.12, -0.16, 0.05][k % 3]], shR: [-0.2, 0, -0.1], shL: [-0.3, 0, 0.14], elR: [-0.4, 0, 0], elL: [-0.3, 0, 0], neck: [[0.6, 0.2, 0.3], [-0.5, 0.1, -0.35], [0.45, -0.3, -0.25]][k % 3] }),
  headhands: t => ({ ...sit, spine: [0.72 + Math.sin(t * 2.6) * 0.03, 0, 0], shR: [-1.25, 0.35, -0.05], shL: [-1.25, -0.35, 0.05], elR: [-1.9, 0, 0], elL: [-1.9, 0, 0], neck: [0.45, 0, 0] }),
  beg: t => ({ spine: [0.3 + Math.sin(t * 8) * 0.012, 0, 0], shR: [-0.85, 0.55, -0.02], shL: [-0.85, -0.55, 0.02], elR: [-1.5 + Math.sin(t * 8) * 0.05, 0, 0], elL: [-1.5 + Math.sin(t * 8) * 0.05, 0, 0], hpR: [-0.15, 0, -0.05], hpL: [-0.15, 0, 0.05], knR: [0.25, 0, 0], knL: [0.25, 0, 0], y: 0.91 }),
  lean: t => ({ y: 0.88, spine: [0.62 + Math.sin(t * 3.2) * 0.03, 0, 0], shR: [-0.95, 0, -0.3], shL: [-0.95, 0, 0.3], elR: [-0.1, 0, 0], elL: [-0.1, 0, 0], hpR: [-0.3, 0, -0.08], hpL: [-0.1, 0, 0.08], knR: [0.35, 0, 0], knL: [0.2, 0, 0], neck: [-0.35, 0, 0] }),
  up: t => ({ spine: [-0.03, 0, Math.sin(t * 7) * 0.01], shR: [-0.15, 0, -2.35], shL: [-0.15, 0, 2.35], elR: [0, 0, 0.55 + Math.sin(t * 9) * 0.03], elL: [0, 0, -0.55 - Math.sin(t * 8) * 0.03] }),
  cover: t => ({ y: 0.88, spine: [0.45 + Math.sin(t * 7) * 0.015, 0, 0], shR: [-1.3, 0.45, 0], shL: [-1.3, -0.45, 0], elR: [-2.05, 0, 0], elL: [-2.05, 0, 0], neck: [0.3, 0, 0], hpR: [-0.3, 0, 0], hpL: [-0.3, 0, 0], knR: [0.45, 0, 0], knL: [0.45, 0, 0] }),
  kneel: t => ({ y: 0.52, spine: [0.12 + Math.sin(t * 7) * 0.012, 0, 0], shR: [-0.75, 0.5, 0], shL: [-0.75, -0.5, 0], elR: [-1.5, 0, 0], elL: [-1.5, 0, 0], hpR: [0.05, 0, -0.08], hpL: [0.05, 0, 0.08], knR: [1.5, 0, 0], knL: [1.5, 0, 0], anR: [0.9, 0, 0], anL: [0.9, 0, 0] }),
  shield: t => ({ y: 0.87, spine: [-0.12, 0.35, 0], shR: [-1.45, -0.3, -0.25], shL: [-1.55, 0.35, 0.2], elR: [-0.75 + Math.sin(t * 11) * 0.05, 0, 0], elL: [-0.6 + Math.sin(t * 10) * 0.05, 0, 0], haR: [0.9, 0, 0], haL: [0.9, 0, 0], hpR: [-0.1, 0, -0.05], hpL: [0.3, 0, 0.1], knR: [0.4, 0, 0], knL: [0.3, 0, 0], neck: [0.1, -0.4, 0] }),
  laugh: t => ({ y: 0.9, spine: [0.5 + Math.sin(t * 9) * 0.05, 0, 0], shR: [-0.7, 0, -0.35], shL: [-0.8, 0, 0.35], elR: [-0.3, 0, 0], elL: [-0.3, 0, 0], hpR: [-0.35, 0, -0.1], hpL: [-0.35, 0, 0.1], knR: [0.5, 0, 0], knL: [0.5, 0, 0] }),
  guard: t => ({ spine: [Math.sin(t * 1.1) * 0.006, 0, 0], shR: [0.18, 0, -0.08], shL: [0.35, 0, 0.14], elR: [-0.1, 0, 0], elL: [-0.9, 0, 0] }), // gun held down along the leg
  aim: () => ({ spine: [0.02, 0.18, 0], shR: [-1.52, -0.18, -0.02], elR: [-0.03, 0, 0], shL: [0.3, 0, 0.1], elL: [-0.9, 0, 0] }),
  carry: () => ({ spine: [0.1, 0, 0], shR: [-0.7, 0, -0.1], shL: [-0.7, 0, 0.1], elR: [-0.6, 0, 0], elL: [-0.6, 0, 0] }),
  drag: t => ({ y: 0.8, spine: [0.75, 0, 0], shR: [-0.75, 0, -0.1], shL: [-0.75, 0, 0.1], elR: [-0.1, 0, 0], elL: [-0.1, 0, 0], hpR: [-0.5 + Math.sin(t * 5) * 0.3, 0, 0], hpL: [-0.5 - Math.sin(t * 5) * 0.3, 0, 0], knR: [0.6, 0, 0], knL: [0.6, 0, 0], neck: [-0.4, 0, 0] }),
};
export function legs(ph, fwd, side, crouch = 0) {
  const v = Math.hypot(fwd, side), a = clamp(v / 5) * 0.85, s = Math.sin(ph), c = Math.cos(ph), f = v ? fwd / v : 0, d = v ? side / v : 0;
  return { y: 0.93 - 0.04 * a - crouch + Math.abs(c) * 0.04 * a, hpR: [-s * a * f - 0.15 * a - crouch * 2.6, 0, -0.05 + s * a * 0.6 * d - crouch * 0.8], hpL: [s * a * f - 0.15 * a - crouch * 2.6, 0, 0.05 - s * a * 0.6 * d + crouch * 0.8], knR: [Math.max(0, c) * a * 1.5 + 0.12 * a + crouch * 4, 0, 0], knL: [Math.max(0, -c) * a * 1.5 + 0.12 * a + crouch * 4, 0, 0], anR: [-crouch * 1.4, 0, 0], anL: [-crouch * 1.4, 0, 0] };
}
// Upper body through a stroke. s: -1 drawn back, 0 contact, 1 followed through.
export function stroke(kind, right, s) {
  if (kind === 'smash') return { spine: tri(s, [0.05, -0.7, 0], [0.4, 0.1, 0], [0.7, 0.7, 0]), shR: tri(s, [0, -0.6, -2.3], [-0.9, 0.2, -1.5], [-1.3, 1.0, -0.2]), elR: tri(s, [-1.6, 0, 0], [-0.35, 0, 0], [-0.7, 0, 0]), shL: tri(s, [-1.8, 0, 0.4], [-0.9, 0, 0.5], [-0.2, 0, 0.5]), elL: [-0.5, 0, 0] };
  if (kind === 'chop' || kind === 'drop') return right ? { spine: tri(s, [0.3, -0.35, 0], [0.42, 0, 0], [0.5, 0.2, 0]), shR: tri(s, [-0.7, -0.1, -0.7], [-0.7, 0.2, -0.45], [-0.8, 0.35, -0.25]), elR: tri(s, [-1.9, 0, 0], [-1.05, 0, 0], [-0.55, 0, 0]) } : { spine: tri(s, [0.3, 0.3, 0], [0.42, 0.1, 0], [0.5, -0.1, 0]), shR: tri(s, [-0.9, 1.0, -0.4], [-0.9, 0.7, -0.4], [-0.9, 0.35, -0.5]), elR: tri(s, [-1.9, 0, 0], [-1.1, 0, 0], [-0.5, 0, 0]) };
  if (kind === 'serve') return { spine: tri(s, [0.35, -0.6, 0], [0.45, 0, 0], [0.5, 0.35, 0]), shR: tri(s, [0.1, -0.5, -0.8], [-0.6, 0.35, -0.45], [-1.0, 0.8, -0.2]), elR: tri(s, [-1.5, 0, 0], [-1.0, 0, 0], [-1.1, 0, 0]), shL: tri(s, [-1.5, 0.2, 0.1], [-0.9, 0, 0.2], [-0.5, 0, 0.3]), elL: [-0.4, 0, 0] };
  return right ? { spine: tri(s, [0.38, -0.65, 0], [0.42, 0.05, 0], [0.4, 0.6, 0]), shR: tri(s, [0.15, -0.35, -0.75], [-0.6, 0.25, -0.62], [-1.5, 0.75, -0.25]), elR: tri(s, [-1.0, 0, 0], [-1.05, 0, 0], [-1.65, 0, 0]), shL: tri(s, [-0.8, 0, 0.4], [-0.6, 0, 0.4], [-0.1, 0, 0.5]), elL: [-1.0, 0, 0] }
    : { spine: tri(s, [0.42, 0.45, 0], [0.42, 0.1, 0], [0.36, -0.2, 0]), shR: tri(s, [-0.75, 1.15, -0.3], [-0.95, 0.6, -0.55], [-1.1, -0.1, -0.85]), elR: tri(s, [-1.8, 0, 0], [-1.05, 0, 0], [-0.3, 0, 0]) };
}
// Drive a Person from a simulated player.
export function animatePlayer(P, q, ball, dt, { tossing = false, x = 0, z = 0, stiff = 0, limp = 0 } = {}) {
  P.t += dt; const ry = q.s > 0 ? Math.PI : 0, v = q.v || 0; P.root.position.set(x + q.x, 0, z + q.z); P.root.rotation.set(0, ry, 0); P.ph = (P.ph || 0) + dt * (4 + Math.abs(v) * 4.5);
  let pose = Math.abs(v) > 0.3 ? { ...POSE.ready(P.t), ...legs(P.ph, 0, v * Math.cos(ry) * 1.6, 0.09) } : POSE.ready(P.t), k = 1 - Math.pow(0.0002, dt), st = null;
  if (limp) { pose = { ...pose, hpL: [-0.1, 0, 0.35], knL: [0.1, 0, 0], y: 0.86, spine: [pose.spine[0] + 0.12, 0, -0.14], shL: [-0.95, 0, 0.3], elL: [-0.15, 0, 0] }; }
  if (q.swing) { const t = q.swing.t; st = stroke(q.swing.kind, q.swing.right, smooth(t / 0.2)); k = t < 0.26 ? 0.8 : k; if (t > 0.34) st = null; } else if (tossing) st = stroke('serve', true, -1);
  else if (q.plan && q.eta < 0.42) { const right = q.s > 0 ? q.plan.x >= q.x - 0.04 : q.plan.x <= q.x + 0.04; st = stroke(q.plan.y > 1.17 ? 'smash' : 'drive', right, q.eta < 0.08 ? -clamp(q.eta / 0.08) : -1); if (q.eta < 0.1) k = 0.7; }
  if (st) pose = { ...pose, ...st }; if (stiff) pose = mixPose(pose, POSE.stand(P.t), stiff); P.set(pose, clamp(k)); P.lookAt(ball, 1); P.live(dt);
}
export function walkPose(P, dt, v) { P.t += dt; P.ph = (P.ph || 0) + dt * (2.2 + v * 3.6); const a = Math.sin(P.ph) * 0.45 * clamp(v); P.set({ ...legs(P.ph, v * 2.6, 0), spine: [0.05, 0, 0], shR: [a, 0, -0.1], shL: [-a, 0, 0.1], elR: [-0.35, 0, 0], elL: [-0.35, 0, 0] }, 0.4); }

// ---- dying --------------------------------------------------------------------------------------------------------
const SPRAWL = { y: 0.93, spine: [0.05, 0.1, 0.1], shR: [-0.5, 0, -1.3], shL: [0.3, 0, 0.8], elR: [-0.5, 0, 0], elL: [-1.1, 0, 0], hpR: [-0.35, 0, -0.35], hpL: [0.05, 0, 0.2], knR: [0.8, 0, 0], knL: [0.25, 0, 0], neck: [0.1, 0.5, 0.35] };
const FOLD = { y: 0.84, spine: [1.42, 0, 0.1], shR: [-1.9, 0, -0.85], shL: [-1.4, 0, 1.1], elR: [-0.5, 0, 0], elL: [-0.9, 0, 0], hpR: [-0.35, 0, -0.1], hpL: [0.1, 0, 0.12], knR: [0.7, 0, 0], knL: [0.25, 0, 0], neck: [-0.35, 0, 1.15] };
const BUCKLE = { y: 0.55, spine: [0.35, 0, 0.15], shR: [0.1, 0, -0.25], shL: [0.1, 0, 0.25], elR: [-0.3, 0, 0], elL: [-0.3, 0, 0], hpR: [-1.1, 0, -0.1], hpL: [-1.0, 0, 0.2], knR: [2.0, 0, 0], knL: [1.9, 0, 0], neck: [0.4, 0, 0.5] };
// how: 'back' | 'left' | 'right' | 'front' | 'table'. Call fall() once, then falling() each frame. True once they are down.
export function fall(P, how = 'back') { P.fall = { t: 0, how, a: { ...(P.pose || POSE.stand(0)) }, y: P.root.position.y }; if (P.racket) P.racket.visible = false; }
export function falling(P, dt) {
  const f = P.fall; if (!f) return false; f.t += dt; const t = f.t, side = P.wound === 'L' ? -1 : 1, r = P.root; P.t += dt; if (P.shadow) P.shadow.visible = t < 0.4 || f.how === 'table';
  const snap = clamp(t / 0.07), tw = t > 0.6 && t < 3.4 ? (Math.random() - 0.5) * 0.12 * (1 - t / 3.4) : 0;
  if (f.how === 'table') { const k = clamp((t - 0.06) / 0.55), e = k * k; P.set(mixPose(f.a, FOLD, e), 1); P.j.neck.rotation.set(lerp(0, -0.35, e), 0, lerp(side * 0.5 * snap, 1.15, e)); if (k >= 1 && !f.hit) { f.hit = true; return true; } P.j.haR.rotation.x += tw * 3; P.j.haL.rotation.x += tw * 2; return false; }
  const A = mixPose(f.a, BUCKLE, smooth(t / 0.42)), k = clamp((t - 0.22) / 0.62), e = k * k, bounce = k >= 1 ? Math.max(0, Math.sin((t - 0.84) * 16)) * 0.05 * Math.exp(-(t - 0.84) * 9) : 0, pose = mixPose(A, SPRAWL, e); P.set(pose, 1); P.j.neck.rotation.set(pose.neck[0], pose.neck[1] * e, lerp(side * 0.75 * snap, pose.neck[2], e)); const a = e * 1.5 - bounce; r.position.y = f.y + 0.11 * e; if (f.how === 'back') r.rotation.x = -a; else if (f.how === 'front') r.rotation.x = a; else r.rotation.z = f.how === 'left' ? -a : a; if (tw) { P.j.knR.rotation.x += tw * 2; P.j.haL.rotation.z += tw * 3; }
  if (k >= 1 && !f.hit) { f.hit = true; return true; } return false;
}
// A person who is not going to move again, as two meshes.
export function still(P, group) {
  P.root.updateMatrixWorld(true); const v = new THREE.Vector3(), nm = new THREE.Matrix3(), bake = pick => { const k = K(); P.root.traverse(o => { if (!o.isMesh || !pick(o) || !o.visible) return; const g = o.geometry, p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, c = g.attributes.color; nm.getNormalMatrix(o.matrixWorld); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); k.p.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); k.n.push(v.x, v.y, v.z); k.u.push(u.getX(i), u.getY(i)); c ? k.c.push(c.getX(i), c.getY(i), c.getZ(i)) : k.c.push(1, 1, 1); } }); return geo(k); };
  const g = new THREE.Group(); g.add(new THREE.Mesh(bake(o => o !== P.head && o !== P.shadow && !(P.racket && o.parent === P.racket)), mat(P.env, { map: T.cloth(), double: true })), new THREE.Mesh(bake(o => o === P.head), mat(P.env, { map: P.headMat.uniforms.map.value }))); group.add(g); const keep = P.headMat.uniforms.map.value; for (const k in P.faces) if (P.faces[k] === keep) delete P.faces[k]; P.dispose(); return g;
}
