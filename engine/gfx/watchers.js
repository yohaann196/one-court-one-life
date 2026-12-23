// The five people who are always watching, and the telephone. You only ever see their shapes, but each of them has a habit.
// Used by every game, so that anybody who has played more than one will know them when they see them.
// They are the same low-poly people as everybody else. They sit in a small room of their own, with a bright wall behind
// them, and that room is drawn into a picture which hangs in the window.
import { THREE, Env, mat, dispose, drawInto, clamp } from './core.js';
import { Builder, geo } from './build.js';
import { Person, POSE, legs } from './person.js';

const WIDE = 8, HIGH = 1.7, PW = 1120, PH = 238, FAR = 11, K = 1.4, FLOOR = -1.6; // the window in metres, and in pixels. K: they are drawn bigger than life, so that you can read them from the other end of a hall
export const SEATS = { hale: -3.17, quill: -2.12, ashby: -0.67, marlow: 0.57, hugo: 2.07, phone: 3.23, pen: 1.32 };
export const seat = who => SEATS[who]; // where that is, in metres from the middle of the window
const TOP = 0.76, Z = 0.46, INK = 0x4a3a30, PALE = 0xf6e8c4, GOLD = 0xffd45a, RED = 0xa8242c, V3 = (x, y, z) => new THREE.Vector3(x, y, z), hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
// Only what changes somebody's outline
const LOOK = { hale: { wide: 1.2 }, quill: { hairStyle: 'long', wide: 0.95, skirt: 1 }, ashby: { hairStyle: 'bun', wide: 0.94, skirt: 1 }, marlow: { hairStyle: 'long', wide: 0.95 }, hugo: { hairStyle: 'curly', wide: 1 } };
const LEFT = ['hale', 'quill']; // which way they run

// A stack of rings, as in person.js: n flat sides and no curves
function ring(B, m, x, y, z, R, { n = 7, col = [1, 1, 1] } = {}) { const p = ([h, r], i) => { const a = (i + 0.5) / n * 6.2832; return [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r]; }; for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) B.quad(m, p(R[j], i), p(R[j], i + 1), p(R[j + 1], i + 1), p(R[j + 1], i), { col }); const t = R.at(-1); for (let i = 0; i < n; i++) B.quad(m, p(t, i), p(t, i + 1), [x, y + t[0], z], [x, y + t[0], z], { col }); }
// A wall made of big flat triangles, bright at the top
function wall(m) {
  const k = { p: [], n: [], u: [], c: [] }, nx = 22, ny = 5, w = 13, y0 = -2.6, h = 4.6, r = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return v - Math.floor(v); }, at = (i, j) => [(i / nx - 0.5) * w + (i % nx ? (r(i, j) - 0.5) * 0.3 : 0), y0 + j / ny * h + (j % ny ? (r(j, i) - 0.5) * 0.4 : 0), -1.7];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) for (const [q, T] of [[0, [[i, j], [i + 1, j], [i + 1, j + 1]]], [1, [[i, j], [i + 1, j + 1], [i, j + 1]]]]) { const P = T.map(a => at(...a)), g = clamp((P[0][1] + P[1][1] + P[2][1]) / 3 * 0.55 + 0.52), f = 0.93 + r(i + q * 40, j + 9) * 0.12, a = hex(0xc47a34), b = hex(0xffdc98), c = a.map((v, n) => (v + (b[n] - v) * g) * f); for (const v of P) { k.p.push(...v); k.n.push(0, 0, 1); k.u.push(0, 0); k.c.push(...c); } }
  return new THREE.Mesh(geo(k), m);
}

export class Room {
  constructor({ crowd = false } = {}) {
    this.t = 3; this.P = {}; this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0.66, 0.4, 0.17); this.cam = new THREE.PerspectiveCamera(2 * Math.atan(HIGH / 2 / FAR) * 180 / Math.PI, WIDE / HIGH, 1, 30); this.cam.position.set(0, 1.0, FAR); this.cam.lookAt(0, 0, 0);
    // The light is all behind them. Just enough comes back off the table to see that they are made of flat sides
    const env = this.env = new Env({ up: 0x60422e, down: 0x1c100b, sun: 0xff9a48, sunDir: [1, 0.35, -0.55], fog: 0, near: 90, far: 99 }); for (const x of [-4.2, -2.9, -1.5, -0.1, 1.2, 3]) env.light(x, 0.55, -0.75, 0xff9a48, 1.3, 1.5);
    const G = this.G = new THREE.Group(); G.scale.setScalar(K); G.position.y = FLOOR; this.scene.add(G); const ink = this.ink = mat(env, { tint: INK }), glow = this.glow = mat(env, { unlit: true }), B = new Builder(G), lit = mat(env, { unlit: true }); this.scene.add(wall(lit));
    const B2 = new Builder(this.scene); for (let i = 0; i < 7; i++) { const x = -3.45 + i * 1.15; B2.box(ink, x, 0.72, -0.9, 0.02, 0.6, 0.02); ring(B2, lit, x, 0.62, -0.9, [[0, 0.05], [0.05, 0.085], [0.1, 0.05]], { n: 6, col: hex(0xfff8dc) }); ring(B2, ink, x, 0.7, -0.9, [[0, 0.15], [0.1, 0.04]], { n: 6 }); } B2.done();
    const wood = mat(env, { tint: 0xffffff }); B.box(wood, 0, TOP - 0.05, Z + 0.02, 6.4, 0.05, 0.56, { col: hex(0xb07040) }); B.box(wood, 0, -0.2, Z + 0.24, 6.3, TOP + 0.14, 0.06, { col: hex(0x5a3420), sub: 0.6 }); B.box(glow, 0, TOP - 0.05, Z + 0.302, 6.4, 0.018, 0.005, { col: hex(0x7a4824) });
    for (const id of ['hale', 'quill', 'ashby', 'marlow', 'hugo']) { const x = SEATS[id] / K, P = this.P[id] = this.person(LOOK[id]); P.at(x, 0, -x * 0.05); P.x0 = x; P.set(POSE.sit(0), 1); G.add(P.root); this.chair(B, ink, x); } this.chair(B, ink, SEATS.phone / K, true); this.table(B); B.done(); this.things();
    this.crowd = crowd ? Array.from({ length: 9 }, (_, i) => { const x = (-3.55 + i * 0.89 + (i * 37 % 23) * 0.008) / K, P = this.person({ hairStyle: ['short', 'long', 'curly', 'bun'][i * 5 % 4], wide: 0.95 + i % 3 * 0.09, shirt: 0x9a6a44, shorts: 0x9a6a44, trousers: 0x9a6a44, hair: 0x6a4024, skin: 0xb07a50, tie: 0x6a3a20 }, 0xb08a60); P.at(x, -0.78 - (i % 2) * 0.12, 0, -0.42 + (i * 29 % 14) * 0.01); P.x0 = x; P.y0 = P.root.position.y; P.set(POSE.stand(i), 1); G.add(P.root); return P; }) : []; this.update(0, {});
  }
  person(o, tint = INK) { const P = new Person(this.env, { skin: 0xffffff, shirt: 0xe0e0e0, shorts: 0xd0d0d0, trousers: 0xd0d0d0, shoes: 0xc0c0c0, hair: 0xd8d8d8, long: 1, ...o }, { racket: false, shadow: false }); P.body.uniforms.uTint.value.set(...hex(tint)); P.headMat.uniforms.uTint.value.set(...hex(tint)); P.mood = 'none'; P.headMat.uniforms.map.value = P.body.uniforms.map.value; return P; } // no face: nobody ever sees one
  chair(B, m, x, empty) { if (!empty) { for (const s of [-1, 1]) B.box(m, x + s * 0.2, 0.3, -0.3, 0.05, 0.78, 0.05); B.box(m, x, 0.92, -0.3, 0.4, 0.09, 0.04); return; } for (const s of [-1, 1]) B.box(m, x + s * 0.2, 0.3, -0.1, 0.05, 0.96, 0.05); for (const y of [0.62, 1.14]) B.box(m, x, y, -0.1, 0.42, 0.09, 0.04); for (let i = -1; i < 2; i++) B.box(m, x + i * 0.11, 0.6, -0.1, 0.035, 0.6, 0.03); }
  table(B) { // what stays where it is
    const { ink, glow } = this, y = TOP, q = SEATS.quill / K - 0.23, p = SEATS.phone / K, pale = hex(PALE), red = hex(RED); // her cake
    B.box(glow, q, y, Z + 0.06, 0.26, 0.012, 0.18, { col: pale }); const side = (h0, h1, c) => B.quad(glow, [q - 0.09, y + h0, Z + 0.13], [q + 0.1, y + h0, Z + 0.13], [q + 0.1, y + h1 * 1.18, Z + 0.13], [q - 0.09, y + h1, Z + 0.13], { col: c }); side(0.012, 0.06, pale); side(0.06, 0.08, red); side(0.08, 0.13, pale); ring(B, glow, q + 0.05, y + 0.15, Z + 0.12, [[0, 0.012], [0.02, 0.024], [0.04, 0.01]], { n: 5, col: red });
    const c = [SEATS.ashby / K + 0.27, Z + 0.06]; this.cup = V3(c[0], y, c[1]); ring(B, glow, c[0], y, c[1], [[0, 0.07], [0.012, 0.11]], { n: 8, col: pale.map(v => v * 0.86) }); ring(B, glow, c[0], y + 0.012, c[1], [[0, 0.05], [0.05, 0.078], [0.1, 0.082]], { n: 8, col: pale }); B.box(glow, c[0] + 0.1, y + 0.035, c[1], 0.045, 0.016, 0.016, { col: pale }); B.box(glow, c[0] + 0.1, y + 0.08, c[1], 0.045, 0.016, 0.016, { col: pale }); B.box(glow, c[0] + 0.125, y + 0.035, c[1], 0.016, 0.06, 0.016, { col: pale }); // her tea
    ring(B, ink, p - 0.04, y, Z + 0.02, [[0, 0.16], [0.03, 0.15], [0.12, 0.07]], { n: 4 }); B.box(ink, p - 0.04, y + 0.12, Z + 0.02, 0.05, 0.03, 0.05); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, b = (i + 1) / 8 * 6.2832, o = [p - 0.04, y + 0.07, Z + 0.15]; B.quad(glow, o, [o[0] + Math.sin(a) * 0.042, o[1] - Math.cos(a) * 0.042, o[2]], [o[0] + Math.sin(b) * 0.042, o[1] - Math.cos(b) * 0.042, o[2]], o, { col: pale.map(v => v * (0.84 + i % 2 * 0.16)) }); } // the telephone is off the hook: somebody is on the other end
    B.box(ink, p + 0.24, y, Z + 0.1, 0.2, 0.035, 0.045); for (const s of [-1, 1]) ring(B, ink, p + 0.24 + s * 0.1, y, Z + 0.1, [[0, 0.034], [0.05, 0.04], [0.06, 0.03]], { n: 6 });
  }
  things() { // what they hold
    const mk = (fn, to = this.G) => { const g = new THREE.Group(), B = new Builder(g); fn(B); B.done(); to.add(g); return g; }, { glow, ink } = this, pale = hex(PALE), gold = hex(GOLD), glass = B => { ring(B, glow, 0, 0, 0, [[0, 0.045], [0.008, 0.045]], { n: 6, col: gold }); B.box(glow, 0, 0.008, 0, 0.012, 0.1, 0.012, { col: gold }); ring(B, glow, 0, 0.1, 0, [[0, 0.012], [0.12, 0.062]], { n: 6, col: gold }); };
    this.spoon = mk(B => B.box(glow, 0, -0.08, 0, 0.014, 0.18, 0.014, { col: pale })); this.pen = mk(B => { B.box(glow, 0, 0, 0, 0.02, 0.16, 0.02, { col: pale }); B.box(glow, 0, 0.16, 0, 0.014, 0.03, 0.014, { col: gold }); }); this.pad = mk(B => { B.box(glow, 0, 0, 0, 0.26, 0.24, 0.012, { col: pale }); for (let i = 0; i < 4; i++) B.box(ink, -i * 0.012, 0.05 + i * 0.045, 0.008, 0.18 - i * 0.024, 0.011, 0.004); }); this.glass = mk(glass); this.hanky = mk(B => B.box(glow, 0, -0.08, 0, 0.13, 0.17, 0.012, { col: pale }));
    this.knives = [-0.34, -0.25, 0.2, 0.28].map((x, i) => { const g = mk(B => { B.box(glow, 0, 0, 0, 0.02, 0.17, 0.014, { col: pale }); B.box(glow, 0, 0.13, 0, i < 2 ? 0.044 : 0.028, 0.06, 0.012, { col: pale }); }); g.x0 = x; g.position.set(SEATS.hale / K + x, TOP, Z + 0.1); g.rotation.x = -0.35; return g; });
    this.steam = [0, 1, 2].map(() => mk(B => B.box(glow, 0, 0, 0, 0.034, 0.06, 0.004, { col: hex(0xfff4d8) })));
    mk(B => { for (let i = 0; i < 11; i++) { const a = (i / 10 - 0.5) * 2.7; ring(B, glow, Math.sin(a) * 0.09, 0.49 - Math.cos(a) * 0.1, 0.09 + Math.cos(a) * 0.045, [[-0.014, 0.006], [0, 0.017], [0.014, 0.006]], { n: 5, col: i === 5 ? pale : gold }); } }, this.P.quill.j.spine); for (const s of [-1, 1]) { const e = mk(B => ring(B, glow, 0, 0, 0, [[-0.03, 0.006], [0, 0.014], [0.012, 0.004]], { n: 5, col: gold }), this.P.quill.j.neck); e.position.set(s * 0.105, 0.11, 0.05); }
    const H = this.P.marlow.j.neck; mk(B => { for (const s of [-1, 1]) { const n = 6, p = (i, r) => { const a = i / n * 6.2832; return [s * 0.047 + Math.cos(a) * r, 0.185 + Math.sin(a) * r, 0.136]; }; for (let i = 0; i < n; i++) B.quad(glow, p(i, 0.029), p(i, 0.04), p(i + 1, 0.04), p(i + 1, 0.029), { col: pale }); } B.box(glow, 0, 0.183, 0.136, 0.018, 0.009, 0.004, { col: pale }); }, H);
  }
  // Put a hand on a point: metres from where they are sitting
  ik(P, s, x, y, z, o) { const sh = P.j['sh' + s], d = P.j.spine.worldToLocal(P.root.localToWorld(V3(x, y, z))).sub(sh.position), A = 0.28, C = 0.31, D = clamp(d.length(), 0.12, A + C - 0.004); d.normalize(); const el = Math.PI - Math.acos(clamp((A * A + C * C - D * D) / (2 * A * C), -1, 1)), a = Math.acos(clamp((A * A + D * D - C * C) / (2 * A * D), -1, 1)); o['sh' + s] = [-(Math.PI / 2 + Math.asin(clamp(d.y, -1, 1))) + a, Math.atan2(d.x, d.z), 0]; o['el' + s] = [-el, 0, 0]; }
  hold(g, P, s, y = 0) { g.position.copy(this.G.worldToLocal(P.j['ha' + s].getWorldPosition(V3()))); g.position.y += y; }
  // hurt: how long ago somebody was killed, or null. off: how long ago they started to run. wave: she waves at you
  update(dt, { hurt = null, off = null, wave = false }) {
    this.t += dt; const t = this.t, { hale, quill, ashby, marlow, hugo } = this.P, first = dt === 0, k = first ? 1 : 1 - Math.exp(-dt * 11), since = n => hurt != null && hurt < n, D = {}; if (first) this.G.updateMatrixWorld(true);
    { const f = (t % 6) / 6 * 4, i = Math.floor(f), p = Math.min(1, (f % 1) * 1.6), x = this.knives[i].x0, o = { ...POSE.sit(t) }; this.knives.forEach((g, n) => { g.rotation.z = n === i ? (1 - p) * -0.35 : 0; }); for (const [s, q] of [['R', -1], ['L', 1]]) Math.sign(x) === q ? this.ik(hale, s, x + q * 0.03, TOP + 0.13, Z + 0.04, o) : this.ik(hale, s, q * 0.17, TOP + 0.05, Z - 0.02, o); o.neck = [0.28, Math.sign(x) * 0.22, 0]; D.hale = o; } // he lines up his knives and forks
    { const cry = since(14), o = { ...POSE.sit(t, 1) }; if (cry) o.spine = [0.2 + Math.sin(t * 17) * 0.03, 0, Math.sin(t * 9) * 0.02]; this.ik(quill, 'R', -0.2, TOP + 0.04, Z, o); cry ? this.ik(quill, 'L', 0.05, 1.18, 0.24, o) : this.ik(quill, 'L', 0.03 + Math.sin(t * 2.2) * 0.03, 0.97, 0.19, o); o.neck = cry ? [0.42, 0, 0.1] : [0.02, 0.1, 0.08]; this.hanky.visible = cry && off == null; D.quill = o; } // she holds on to her necklace, and cries when it suits her
    { const stop = since(5), a = stop ? 0.6 : t * 5, o = { ...POSE.sit(t, 2) }, c = this.cup; this.sa = a; this.ik(ashby, 'L', c.x - ashby.x0 + Math.cos(a) * 0.035, TOP + 0.24, c.z + Math.sin(a) * 0.035, o); if (wave) { o.shR = [-0.3, 0, -2.0]; o.elR = [0, 0, -0.75 + Math.sin(t * 6) * 0.35]; } else this.ik(ashby, 'R', -0.16, TOP + 0.05, Z - 0.02, o); o.neck = stop ? [-0.06, 0, 0] : [0.12, 0.06, 0]; D.ashby = o; } // she stirs her tea. When somebody dies, she stops
    { const write = since(9), o = { ...POSE.sit(t, 3) }; this.ik(marlow, 'R', -0.2, 0.92, 0.38, o); write ? this.ik(marlow, 'L', 0.02 + Math.sin(t * 9) * 0.06, 1.0, 0.44, o) : this.ik(marlow, 'L', 0.3, 1.16, 0.24, o); o.neck = write ? [0.42, -0.12, 0] : [0, 0.12, 0]; this.writing = write; D.marlow = o; } // she writes everything down, and clicks her pen while she thinks
    { const away = since(12), l = !away && t % 5 < 3.2, b = l ? Math.abs(Math.sin(t * 7)) : 0, o = { ...POSE.sit(t, 4) }; if (away) { o.spine = [0.16, 0.75, 0.06]; o.neck = [0.2, 0.7, 0]; this.ik(hugo, 'L', 0.16, 1.24, 0.2, o); this.ik(hugo, 'R', -0.16, TOP + 0.05, Z - 0.08, o); } else { o.spine = [-0.1 * (l ? 1 : 0) + b * 0.07, 0, l ? Math.sin(t * 3.5) * 0.05 : 0]; o.neck = l ? [-0.32 + b * 0.12, 0, 0] : [0, -0.25, 0]; o.y = 0.5 + b * 0.025; this.ik(hugo, 'R', -0.34, 1.12 + b * 0.05, 0.3, o); this.ik(hugo, 'L', 0.2, TOP + 0.05, Z - 0.02, o); } this.away = away; D.hugo = o; } // he laughs at everything, until somebody is hurt. Then he can't look
    for (const id in this.P) {
      const P = this.P[id], gone = off == null ? 0 : Math.max(0, off - (id === 'ashby' ? 5 : 0.2)), v = id === 'ashby' ? 0.5 : 1.95, s = LEFT.includes(id) ? -1 : 1; P.root.visible = Math.abs(P.root.position.x) < 4;
      if (gone) { P.ph = (P.ph || 0) + dt * (id === 'ashby' ? 6 : 13); P.root.position.set(P.x0 + s * gone * v / K, 0, -0.32 * Math.min(1, gone * 3)); P.root.rotation.y = s * 1.35; const w = Math.sin(P.ph); P.set({ ...legs(P.ph, id === 'ashby' ? 1.4 : 4.5, 0), spine: [id === 'ashby' ? 0.08 : 0.3, 0, 0], shR: [w * 0.8, 0, -0.1], shL: [-w * 0.8, 0, 0.1], elR: [-1.1, 0, 0], elL: [-1.1, 0, 0] }, k); } else P.set(D[id], k);
    }
    this.crowd.forEach((P, i) => { const g = off == null ? 0 : off * 1.9 / K, s = i < 4 ? -1 : 1; P.root.position.x = P.x0 + s * g; P.root.position.y = P.y0 + (g ? Math.abs(Math.sin(t * 9 + i)) * 0.05 : Math.sin(t * 0.9 + i) * 0.008); if (g) P.root.rotation.y = s * 1.2; P.root.visible = Math.abs(P.root.position.x) < 4; });
    this.G.updateMatrixWorld(true); const here = off == null;
    if (here || off < 5) { this.hold(this.spoon, ashby, 'L', -0.05); this.spoon.rotation.set(Math.sin(this.sa) * 0.15, 0, -Math.cos(this.sa) * 0.15); } else this.spoon.position.set(this.cup.x + 0.03, TOP + 0.12, this.cup.z);
    this.steam.forEach((g, i) => { const u = (t * 0.35 + i / 3) % 1; g.position.set(this.cup.x + Math.sin(t * 1.7 + i * 2) * 0.03, TOP + 0.13 + u * 0.26, this.cup.z - 0.02); g.scale.setScalar(1.1 - u); g.rotation.z = Math.sin(t + i) * 0.4; });
    if (here) { this.hold(this.pad, marlow, 'R', -0.03); this.pad.position.x += 0.1; this.pad.position.z += 0.05; this.pad.rotation.set(-0.5, 0, 0.1); this.hold(this.pen, marlow, 'L', this.writing ? -0.07 : 0.0 + (Math.sin(t * 13) > 0 && t % 2.6 < 1.5 ? -0.022 : 0)); this.pen.position.z += 0.05; this.pen.rotation.set(0, 0, this.writing ? -0.5 : -0.12); this.hold(this.hanky, quill, 'L', 0.02); this.hanky.position.z += 0.06; } else { this.pen.position.y = this.pad.position.y = TOP; this.pad.rotation.x = -1.45; this.pen.rotation.z = 1.5; }
    if (here && !this.away) { this.hold(this.glass, hugo, 'R', -0.02); this.glass.position.z += 0.05; } else this.glass.position.set(SEATS.hugo / K - 0.3, TOP, Z + 0.08);
  }
  dispose() { for (const P of [...Object.values(this.P), ...this.crowd]) P.dispose(); dispose(this.scene); }
}

// The window itself. y and z: where its middle is
export class Watchers {
  constructor(place, { y = 5.35, z = -7.95, dark = false, crowd = false, turn = false } = {}) {
    const { B, M: mats, scene, env } = place; this.room = new Room({ crowd }); this.hurt = null; this.late = 1; const rt = this.rt = new THREE.WebGLRenderTarget(PW, PH, { minFilter: THREE.LinearFilter, magFilter: THREE.NearestFilter }), m = new THREE.Mesh(new THREE.PlaneGeometry(WIDE, HIGH), mat(env, { map: rt.texture, vc: false, unlit: true, fog: 0.25, tint: dark ? 0x4a382c : 0xffffff })); m.position.set(0, y, z); if (turn) m.rotation.y = Math.PI; this.mesh = m; scene.add(m);
    m.onBeforeRender = r => { if (this.late < 1 / 20) return; const long = !this.fresh || this.late > 0.4; if (long) for (let i = 0; i < 2; i++) this.room.update(0, { hurt: this.hurt, wave: this.wave }); this.room.update(long ? 0.05 : this.late, { hurt: this.hurt, off: this.off ?? null, wave: this.wave }); this.fresh = true; this.late = 0; drawInto(r, rt, this.room.scene, this.room.cam); }; // only while somebody is looking at them
    m.geometry.addEventListener('dispose', () => { this.room.dispose(); rt.dispose(); });
    for (const [a, b, w, h] of [[0, -0.93, 8.3, 0.12], [0, 0.85, 8.3, 0.12], [-4.1, -0.93, 0.12, 1.9], [4.1, -0.93, 0.12, 1.9], [-1.36, -0.93, 0.07, 1.8], [1.36, -0.93, 0.07, 1.8]]) B.box(mats.metal, a, y + b, z + (turn ? -0.05 : 0.05), w, h, 0.14, { col: [0.3, 0.32, 0.32] });
  }
  shock() { this.hurt = 0; } // somebody down there has just been killed
  run() { this.off = 0; } // the police are coming
  update(dt) { this.late += dt; if (this.hurt != null) this.hurt += dt; if (this.off != null) this.off += dt; }
}
