// The clubhouse, walked in first person. Built again from scratch each day, and never quite the same size.
import { THREE, dispose, Env, mat, clamp, lerp, YELLOW, color } from '../gfx/core.js';
import { Builder, collide } from '../gfx/build.js';
import { T, rnd, srand, boardTex, photoTex, signTex, canvas, toTex, SERIF } from '../gfx/textures.js';
import { letter } from '../gfx/lettering.js';
import { Person, POSE, walkPose } from '../gfx/person.js';
import { layCourt, addNet, scoreboard, addMast, clubhouse, sky } from './courts.js';
import { CAST, DRAW, WINNERS, gone, alive } from '../story/cast.js';
import { audio } from '../audio/audio.js';
import { input } from '../input.js';
import { ui } from '../ui.js';
import { game } from '../game.js';

const LEN = { 1: [20, 22], 2: [26, 32], 3: [36, 58], 4: [48, 88] };
const WHITE = [1, 1, 1];

export class Hub {
  // o: { day, night, on: {name: fn} , name }
  constructor(o) {
    this.o = o; const { day, night } = o; this.day = day; this.night = night; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(66, 1, 0.05, 150); this.pausable = true; this.mode = 'walk';
    this.pos = { x: 0, z: 6 }; this.yaw = 0; this.pitch = 0; this.vel = { x: 0, z: 0 }; this.bob = 0; this.t = 0; this.things = []; this.people = []; this.zones = []; this.solids = []; this.ticks = []; this.triggers = []; this.L = LEN[day][night ? 1 : 0];
    this.lined = day - 1 + (night ? 0.5 : 0); this.B = new Builder(this.scene); this.B.solids = this.solids; srand(day * 100 + (night ? 7 : 0)); this.build(); this.B.done(); this.enter(this.zone()); this.grade = this.z.grade;
  }
  E(o) { return new Env(o); }
  zoneAt(env, x0, z0, x1, z1, o) { const z = { env, x0, z0, x1, z1, ...o }; this.zones.push(z); return z; }
  zone() { const p = this.pos; return this.zones.find(z => p.x >= z.x0 && p.x <= z.x1 && p.z >= z.z0 && p.z <= z.z1) || this.z || this.zones[0]; }
  enter(z) { if (z === this.z) return; this.z = z; this.scene.background = z.env.u.uFog.value; audio.beds(z.beds, 0.9); audio.space(z.space || 'hall'); this.grade = z.grade; z.on?.(); }

  // ---- construction ----
  mats(env) { const m = {}; return new Proxy(m, { get: (t, k) => t[k] ||= mat(env, { map: T[k]() }) }); }
  room(M, x0, z0, x1, z1, h, { floor = 'lino', wall = 'plaster', dado = 'dado', ceil = 'ceiling', dh = 1.15, open = [], fs = 1 }) {
    const B = this.B, w = x1 - x0, d = z1 - z0; B.floor(M[floor], x0, z0, x1, z1, 0, { u: w / 2 * fs, v: d / 2 * fs, sub: 1.5 }); if (ceil) B.ceil(M[ceil], x0, z0, x1, z1, h, { u: w / 1.2, v: d / 1.2, sub: 1.8 });
    const seg = (a, b, y0, y1, m, side, us) => { const o = { u: Math.abs(b - a) / 2, v: (y1 - y0) / 2, sub: 1.4, u0: a / 2 }; if (side === 'n') B.wall(m, a, z0, b, z0, y0, y1, o); if (side === 's') B.wall(m, b, z1, a, z1, y0, y1, o); if (side === 'w') B.wall(m, x0, b, x0, a, y0, y1, o); if (side === 'e') B.wall(m, x1, a, x1, b, y0, y1, o); void us; };
    for (const s of ['n', 's', 'w', 'e']) {
      const [a, b] = s === 'n' || s === 's' ? [x0, x1] : [z0, z1], cuts = open.filter(o => o.s === s).map(o => [o.at - (o.w || 1.3) / 2, o.at + (o.w || 1.3) / 2, o.h || 2.15]).sort((p, q) => p[0] - q[0]); let at = a;
      const solid = (p, q) => { const t = 0.2; if (s === 'n') B.solid(p, z0 - t, q, z0); if (s === 's') B.solid(p, z1, q, z1 + t); if (s === 'w') B.solid(x0 - t, p, x0, q); if (s === 'e') B.solid(x1, p, x1 + t, q); };
      const full = (p, q) => { if (q - p < 0.01) return; seg(p, q, -0.05, dh, M[dado], s); seg(p, q, dh, h + 0.06, M[wall], s); solid(p, q); };
      for (const [p, q, oh] of cuts) { full(at, p); if (oh < h) seg(p, q, oh, h + 0.06, M[wall], s); at = q; } full(at, b);
    }
  }
  frame(M, x, z, along, w = 1.3, h = 2.15) { // door surround
    const B = this.B, c = [0.62, 0.5, 0.42]; for (const s of [-1, 1]) along === 'x' ? B.box(M.wood, x + s * (w / 2), 0, z, 0.1, h, 0.28, { col: c }) : B.box(M.wood, x, 0, z + s * (w / 2), 0.28, h, 0.1, { col: c }); along === 'x' ? B.box(M.wood, x, h - 0.02, z, w + 0.2, 0.1, 0.28, { col: c }) : B.box(M.wood, x, h - 0.02, z, 0.28, 0.1, w + 0.2, { col: c });
  }
  panel(env, tex, x, y, z, w, h, ry, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(env, { map: tex, vc: false, ...o })); m.position.set(x, y, z); m.rotation.y = ry; this.scene.add(m); return m; }
  tube(env, M, x, y, z, along = 'z', power = 0.85, tone = 0xeafff2, range = 6.5) { const m = mat(env, { unlit: true, tint: tone, fog: 0.2 }); along === 'z' ? this.B.box(m, x, y - 0.1, z, 0.12, 0.06, 1.3) : this.B.box(m, x, y - 0.1, z, 1.3, 0.06, 0.12); along === 'z' ? this.B.box(M.metal, x, y - 0.05, z, 0.26, 0.05, 1.45) : this.B.box(M.metal, x, y - 0.05, z, 1.45, 0.05, 0.26); const l = env.light(x, y - 0.35, z, tone, power, range); l.tube = m; l.base = color(tone); return l; }
  // The mirror is a real one: the room drawn again from behind the glass. Whoever is in it runs a little late.
  looking(env, B, M) {
    const x = 10.38, y = 1.6, z = -9.6, w = 0.9, h = 1.15, rt = new THREE.WebGLRenderTarget(72, 92, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    const q = this.panel(env, rt.texture, x, y, z, w, h, -Math.PI / 2, { unlit: true, tint: 0xc4d2cc, fog: 0 }); q.material.uniforms.uUvT.value.set(-1, 1, 1, 0);
    for (const s of [-1, 1]) { B.box(M.metal, x, y - h / 2 - 0.04, z + s * (w / 2 + 0.02), 0.05, h + 0.08, 0.05); B.box(M.metal, x, y + s * (h / 2 + 0.02) - 0.025, z, 0.05, 0.05, w + 0.08); }
    const P = new Person(env, CAST.you.look, { racket: false }), cam = new THREE.PerspectiveCamera(), past = [], late = [0, 0, 0.1, 0.55, 1.3][this.day]; P.root.visible = false; this.scene.add(P.root); cam.rotation.set(0, Math.PI / 2, 0); this.glass = { rt, P };
    this.ticks.push((t, dt) => {
      const p = this.pos, d = x - p.x; past.push([t, p.x, p.z, this.yaw]); while (past.length > 2 && past[1][0] <= t - late) past.shift();
      if (this.z.env !== env || d > 6.5 || d < 0.05 || !this.seen(x, y, z)) return;
      const [, px, pz, yaw] = past[0]; P.at(Math.min(px, x - 0.3), pz, yaw + Math.PI); P.t += dt; P.set(POSE.stand(P.t, 1), 1); P.lookAt({ x: x + d, y: 1.6, z: p.z }, 1);
      const n = d, f = 40, k = 0.05 / n, l = -(z + w / 2 - p.z) * k, r = -(z - w / 2 - p.z) * k, e = 1.62; cam.position.set(x + d, e, p.z); cam.projectionMatrix.makePerspective(l * n / 0.05, r * n / 0.05, (y + h / 2 - e), (y - h / 2 - e), n, f); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld();
      const R = game.screen.r, bg = this.scene.background; P.root.visible = true; q.visible = false; R.setRenderTarget(rt); R.render(this.scene, cam); R.setRenderTarget(null); P.root.visible = false; q.visible = true; this.scene.background = bg;
    });
  }
  thing(x, y, z, label, fn, o = {}) { const t = { x, y, z, label, fn, r: 2.1, ...o }; this.things.push(t); return t; }
  paper(env, x, y, z, id, { ry = 0, flat = true, label = 'Read' } = {}) { // a document. The yellow corner is how you spot them
    if (!this.o.docs) return; const M = mat(env, { map: T.chalk(), glow: 0x222018 }), Y = mat(env, { unlit: true, tint: YELLOW }), g = new THREE.Group(); const a = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), mat(env, { map: T.chalk(), vc: false, tint: 0xf0e6c8, glow: 0x1c1a12 })), b = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.075), mat(env, { unlit: true, vc: false, tint: YELLOW })); b.position.set(0.082, 0.122, 0.004); g.add(a, b); void M; void Y; g.position.set(x, y, z); g.rotation.y = ry; if (flat) g.rotation.set(-Math.PI / 2, 0, ry); this.scene.add(g);
    const seen = () => { b.visible = !game.save.found.includes(id); }; seen(); this.thing(x, y, z, label, async () => { await this.o.on.doc(id); seen(); });
  }
  person(env, id, x, z, ry, pose = 'stand', o = {}) { const P = new Person(env, CAST[id].look, { racket: !!o.racket }); P.at(x, z, ry, o.y || 0); P.set(POSE[pose](0), 1); this.scene.add(P.root); const p = { id, P, pose, x, z, ry, ...o }; this.people.push(p); if (o.solid !== false) this.solids.push({ x0: x - 0.25, z0: z - 0.25, x1: x + 0.25, z1: z + 0.25 }); if (o.talk !== false) p.thing = this.thing(x, pose === 'sit' ? 1.15 : 1.5, z, 'Talk', () => this.o.on.talk(id, p), { r: 2.4 }); return p; }
  chalk(env, x0, z0, x1, z1) { this.cm ||= new Map(); let m = this.cm.get(env); if (!m) this.cm.set(env, m = mat(env, { map: T.chalk(), offset: 2 })); this.B.floor(m, x0, z0, x1, z1, 0.012, { u: Math.max(1, (x1 - x0)), v: Math.max(1, (z1 - z0)), sub: 2 }); }

  build() {
    const { day, night, L } = this, B = this.B, n = day - 1, dead = gone(night ? day : n), left = alive(night ? day : n), dim = night ? 0.55 : 1, last = day === 4 && night;
    const inside = o => this.E({ up: night ? 0x23282b : 0x6b6a62, down: night ? 0x171a1c : 0x45423b, fog: night ? 0x07090b : 0x2c302f, near: night ? 3 : 8, far: night ? 26 : 46, ...o });
    const gDay = { sat: 0.8, shadow: [0.01, 0.015, 0.02], high: [1.03, 1.02, 0.95], vig: 0.7, grain: 0.045 }, gNight = { sat: 0.62, shadow: [0, 0.012, 0.022], high: [0.95, 1.03, 1.0], vig: 1.05, grain: 0.085 }, G = night ? gNight : gDay;

    // ---- lobby
    const lob = inside(), ML = this.mats(lob); this.zoneAt(lob, -5.2, 0, 5.2, 8.3, { grade: G, surf: 'carpet', beds: night ? { wind: 0.12, sea: 0.12 } : { buzz: 0.12, sea: 0.08 }, space: 'hall' });
    this.room(ML, -5, 0.1, 5, 8, 3.4, { floor: 'carpet', dado: 'wood', open: [{ s: 'n', at: 0, w: 1.9 }] }); this.frame(ML, 0, 0, 'x', 1.9);
    this.tube(lob, ML, -2.2, 3.4, 3.8, 'x', 1.15 * dim, 0xfff0cf, 7.5); const lb = this.tube(lob, ML, 2.2, 3.4, 3.8, 'x', last ? 0.25 : 1.15 * dim, 0xfff0cf, 7.5); void lb;
    B.box(ML.wood, 3.6, 0, 3, 0.7, 1.05, 3, { solid: 1, scale: 1.2, sub: 0.8 }); B.box(ML.wood, 3.55, 1.05, 3, 0.95, 0.06, 3.2, { col: [1.2, 1.1, 1] });
    this.thing(3.4, 1.15, 2.1, 'The register', () => this.o.on.look('register')); B.box(ML.chalk, 3.45, 1.11, 2.1, 0.32, 0.04, 0.42); B.box(ML.metal, 3.5, 1.11, 3.9, 0.2, 0.12, 0.28, { col: [0.2, 0.2, 0.22] }); this.phone = this.thing(3.5, 1.2, 3.9, 'The telephone', () => this.o.on.look('phone'));
    if (!last) this.person(lob, 'pell', 4.35, 3, -Math.PI / 2, 'stand', { turned: night });
    // the draw
    const dt = boardTex(256, 192, (c, W, H) => this.drawBoard(c, W, H, night ? day : n)); this.panel(lob, dt, -4.93, 1.75, 4, 2.7, 2.02, Math.PI / 2, { glow: 0x202020 }); this.thing(-4.8, 1.7, 4, 'The draw', () => this.o.on.draw(), { r: 3 });
    // clock, cabinet
    const ck = boardTex(64, 64, c => { c.fillStyle = '#dcd6c2'; c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fill(); c.lineWidth = 3; c.strokeStyle = '#2a241c'; c.stroke(); const h = (a, l, w) => { c.lineWidth = w; c.beginPath(); c.moveTo(32, 32); c.lineTo(32 + Math.sin(a) * l, 32 - Math.cos(a) * l); c.stroke(); }; const mi = day === 4 ? 11 : 10; h((5 + mi / 60) / 12 * 6.283, 14, 4); h(mi / 60 * 6.283, 23, 2.5); });
    this.panel(lob, ck, 0, 2.75, 0.14, 0.6, 0.6, 0, { cut: true }); this.thing(0, 2.5, 0.2, 'The clock', () => this.o.on.look('clock'), { r: 3.2 });
    B.box(ML.wood, -3.2, 0, 0.45, 2.2, 1.0, 0.5, { solid: 1, col: [0.8, 0.7, 0.65] }); B.box(ML.metal, -3.2, 1.0, 0.45, 0.2, 0.34, 0.2, { col: [1.5, 1.35, 0.8] }); const yb = mat(lob, { unlit: true, tint: 0x9aa83a }); for (let i = 0; i < 6; i++) if (i !== 2 && !(day === 4 && i === 4)) B.box(yb, -4.1 + i * 0.36, 1.04, 0.45, 0.07, 0.07, 0.07); this.thing(-3.2, 1.1, 0.45, 'The cabinet', () => this.o.on.look('cabinet'));
    B.box(ML.metal, 1.9, 0, 0.42, 0.7, 1.3, 0.35, { solid: 1, col: [0.6, 0.6, 0.62] }); this.paper(lob, 1.9, 1.2, 0.62, 'programme', { flat: false, label: 'A programme' });
    if (day === 4) { this.paper(lob, -4.5, 1.1, 5.6, 'champ', { ry: 0.3, label: 'Behind the board' }); B.box(ML.wood, -4.6, 0, 5.6, 0.6, 1.08, 0.5, { solid: 1 }); }
    const fd = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 2.4), mat(lob, { map: T.door(), vc: false })); fd.position.set(0, 1.2, 7.97); fd.rotation.y = Math.PI; this.scene.add(fd); this.thing(0, 1.3, 7.8, 'The front door', () => this.o.on.front(), { r: 2.4 });
    for (const x of [-3, 3]) this.panel(lob, night ? T.windowNight() : T.windowDay(), x, 1.7, 7.97, 1.5, 1.7, Math.PI, { glow: night ? 0 : 0x606068 });
    B.box(ML.carpet, -2.6, 0, 6.9, 2.0, 0.42, 0.7, { solid: 1, col: [0.8, 0.9, 0.9] }); B.box(ML.carpet, -2.6, 0.42, 7.2, 2.0, 0.45, 0.15, { col: [0.8, 0.9, 0.9] }); if (day === 1 && !night) this.person(lob, 'billie', -2.9, 6.72, Math.PI, 'sit', { y: 0, solid: false });

    // ---- corridor
    const cor = inside({ far: night ? 30 : 52 }), MC = this.mats(cor); this.zoneAt(cor, -1.45, -L, 1.45, 0, { grade: G, surf: 'lino', beds: night ? { buzz: 0.45, drone: 0.05 * day } : { buzz: 0.4 }, space: 'hall' });
    const zD = -5.5, zK = -6.5, zR = -L + 6, zW = -L + 5; this.room(MC, -1.3, -L, 1.3, 0, 2.7, { open: [{ s: 's', at: 0, w: 1.9 }, { s: 'n', at: 0, w: 1.9 }, { s: 'w', at: zD }, { s: 'e', at: zK }, { s: 'w', at: zR }, { s: 'e', at: zW }] });
    this.ctubes = []; const nT = Math.min(15, Math.round(L / 5)); for (let i = 0; i < nT; i++) { const out = night && (i * 7 + day) % (6 - day) === 1; const l = this.tube(cor, MC, 0, 2.7, -(i + 0.5) * L / nT, 'z', out ? 0 : (night ? 0.72 : 0.9), 0xe6fff0, Math.max(6, L / nT * 1.25)); l.sick = !out && (night ? i % 3 === 1 : i === nT - 2); l.dead = out; this.ctubes.push(l); }
    for (const [x, z] of [[-1.4, zD], [1.4, zK], [-1.4, zR], [1.4, zW]]) this.frame(MC, x, z, 'z'); this.frame(MC, 0, -L, 'x', 1.9);
    const years = [1927, 1934, 1938, 1951, 1958, 1966, 1974, 1983, 1991, 1999, 2008, 2017]; years.forEach((y, i) => { const z = -10 - i * Math.max(1.6, (L - 20) / 11); if (z < -L + 9 && i > 3) return; if (Math.abs(z - zR) < 1.1 || z < -L + 1) return; const w = i % 2 ? 1 : -1; if (w < 0 && Math.abs(z - zR) < 1.2 || w > 0 && Math.abs(z - zW) < 1.2) return; const m = this.panel(cor, photoTex(y, { look: day >= 3 ? 1 : 0, empty: last, you: day >= 2 && [1938, 1951, 1974].includes(y) ? (y * 3) % 9 : -1 }), w * 1.285, 1.62, z, 0.62, 0.46, -w * Math.PI / 2, { glow: 0x14140f }); void m; this.thing(w * 1.25, 1.6, z, 'Photograph', () => this.o.on.photo(y), { r: 1.7 }); });
    this.triggers.push({ x0: -1.3, x1: 1.3, z0: -L * 0.6 - 1, z1: -L * 0.6, fn: () => this.o.on.corridor() });

    // ---- dining room
    const din = inside({ far: 40 }), MD = this.mats(din); this.zoneAt(din, -14, -12, -1.45, -2.8, { grade: G, surf: 'wood', beds: night ? { wind: 0.12 } : { buzz: 0.08, crowd: day === 1 ? 0.12 : 0 }, space: 'hall' });
    this.room(MD, -13.6, -12, -1.5, -3, 3.2, { floor: 'wood', dado: 'wood', open: [{ s: 'e', at: zD }] }); for (const x of [-10.5, -7.5, -4.5]) this.tube(din, MD, x, 3.2, -7.5, 'x', (night ? 0.75 : 1.05) * (last ? 0.5 : 1), 0xffe9bc, 7.5); for (const x of [-11.5, -8.5, -5.5]) this.panel(din, night ? T.windowNight() : T.windowDay(), x, 1.8, -11.97, 1.4, 1.7, 0, { glow: night ? 0 : 0x606068 });
    const placed = left.length, seated = left.filter(p => p !== 'you' && p !== 'billie'); let seat = 0; const say = [];
    if (day < 4) for (let t = 0; t < 4; t++) { const tx = -11.3 + (t % 2) * 5, tz = t < 2 ? -9.6 : -5.4; B.box(MD.chalk, tx, 0.7, tz, 1.7, 0.06, 1.1, { solid: 1, col: [0.95, 0.93, 0.88] }); B.box(MD.wood, tx, 0, tz, 0.2, 0.7, 0.2);
      for (let c = 0; c < 4; c++) { const cx = tx + (c % 2 ? 0.45 : -0.45), s = c < 2 ? 1 : -1, cz = tz + s * 0.85, set = seat < placed; if (set) { B.box(MD.wood, cx, 0.42, cz, 0.42, 0.05, 0.42); B.box(MD.wood, cx, 0.45, cz + s * 0.2, 0.42, 0.55, 0.05); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(MD.wood, cx + a * 0.17, 0, cz + b * 0.17, 0.05, 0.42, 0.05); B.box(MD.chalk, cx, 0.77, tz + s * 0.33, 0.24, 0.015, 0.24, { col: [1.15, 1.15, 1.1] }); const who = !night && seated[seat]; if (who) say.push([who, cx, cz, s > 0 ? Math.PI : 0]); } seat++; } }
    for (const [w, x, z, r] of say) this.person(din, w, x, z + (r ? 0.02 : -0.02), r, 'sit', { solid: false });
    if (day === 4) { addNet(B, din, { x: -7.5, z: -7.5 }); B.solid(-12.6, -7.6, -2.5, -7.4); }
    if (night && day === 2) this.thing(-11.3, 1, -9.6, 'Eight places', () => this.o.on.say(['Eight places are laid for breakfast. Somebody has already done it.', 'No. Four. You counted the reflections.']));

    // ---- locker room
    const lok = inside({ up: night ? 0x1b2224 : 0x5a625e }), MK = this.mats(lok); this.zoneAt(lok, 1.45, -11.2, 10.6, -3.8, { grade: { ...G, shadow: [0, 0.02, 0.022] }, surf: 'hard', beds: { shower: day < 4 ? 0.16 : 0, buzz: 0.35 }, space: 'shed' });
    this.room(MK, 1.5, -11, 10.4, -4, 2.9, { floor: 'tile', wall: 'tile', dado: 'tile', open: [{ s: 'w', at: zK }] }); for (const x of [3.6, 8]) { const l = this.tube(lok, MK, x, 2.9, -7.5, 'x', 0.95 * dim, 0xdffff2, 7); if (x > 5) { l.sick = true; this.ctubes.push(l); } }
    const lg = mat(lok, { map: T.locker() }), tag = (id, x, z, ry) => { const [c, q] = canvas(64, 16); q.fillStyle = '#d8d0b8'; q.fillRect(0, 0, 64, 16); const out = dead.includes(id); q.fillStyle = '#2a241c'; q.font = `11px ${SERIF}`; q.textAlign = 'center'; q.fillText(id === 'you' ? this.o.name : CAST[id].name, 32, 12); if (!out) { q.fillStyle = '#d8f03a'; q.fillRect(0, 0, 3, 16); } this.panel(lok, toTex(c, { repeat: false }), x, 1.62, z, 0.4, 0.1, ry, { glow: 0x141410 }); };
    DRAW.forEach((id, i) => { const back = i < 8, x = 2.6 + (i % 8) * 0.62, z = back ? -10.75 : -4.25; const c = dead.includes(id) ? [0.55, 0.56, 0.58] : WHITE; B.wall(lg, ...(back ? [x - 0.3, -10.5, x + 0.3, -10.5] : [x + 0.3, -4.5, x - 0.3, -4.5]), 0, 1.95, { col: c }); tag(id, x, back ? -10.49 : -4.51, back ? 0 : Math.PI); void z; }); B.box(MK.metal, 4.77, 0, -10.76, 5, 1.94, 0.5, { col: [0.5, 0.55, 0.55] }); B.box(MK.metal, 4.77, 0, -4.24, 5, 1.94, 0.5, { col: [0.5, 0.55, 0.55] }); B.solid(2.2, -11, 7.3, -10.45); B.solid(2.2, -4.55, 7.3, -4);
    B.box(MK.wood, 4.8, 0.4, -7.5, 3.6, 0.07, 0.42, { solid: 1 }); for (const x of [3.3, 6.3]) B.box(MK.metal, x, 0, -7.5, 0.08, 0.4, 0.3); this.looking(lok, B, MK); this.thing(10.3, 1.5, -9.6, 'The mirror', () => this.o.on.look('mirror'));
    this.thing(9.2, 1.2, -10.8, 'The shower', () => this.o.on.look('shower')); B.box(MK.metal, 9.2, 2.1, -10.9, 0.2, 0.08, 0.25); if (day === 3) { const w = mat(lok, { map: T.chalk() }); for (const s of [-0.12, 0.12]) B.box(w, 9.2 + s, 0, -10.6, 0.12, 0.1, 0.3); }
    const rt = signTex(['RULES'], { w: 96, h: 96, bg: '#d8d0b8', fg: '#2a241c', size: 14, weight: 2 }); this.panel(lok, rt, 1.53, 1.6, -9.2, 0.6, 0.7, Math.PI / 2); this.paper(lok, 1.56, 1.6, -9.2, 'rules', { flat: false, ry: Math.PI / 2, label: 'The rules' });
    if (day >= 2) this.paper(lok, 5.4, 0.49, -7.5, 'edith', { ry: 0.4, label: 'A letter' }); if (day >= 2) { B.box(mat(lok, { map: T.cloth(), tint: 0xd8cfae }), 4.1, 0.47, -7.5, 0.5, 0.05, 0.3); this.thing(4.1, 0.6, -7.5, 'A towel', () => this.o.on.say(['A towel, folded. PRUITT\u2019S CONSERVATORIES. It is damp.'])); }
    const pd = this.panel(lok, T.door(), 10.37, 1.1, -6, 1.2, 2.2, -Math.PI / 2); void pd; this.panel(lok, signTex(['PLAYERS'], { w: 128, h: 32, size: 14, weight: 2.4 }), 10.36, 2.42, -6, 1.1, 0.28, -Math.PI / 2, { glow: night ? 0 : 0x303030 }); this.thing(10.3, 1.2, -6, night ? 'Players' : 'Go to your match', () => this.o.on.players(), { r: 2.4 });
    if (day === 4 && !night) this.person(lok, 'billie', 4.2, -7.42, 0, 'sit', { solid: false, y: -0.04 });

    // ---- room sixteen
    const rm = inside({ up: night ? 0x20201f : 0x605c54 }), MR = this.mats(rm), rx0 = -6.6, rz0 = zR - 2.4, rz1 = zR + 2.2; this.zoneAt(rm, rx0 - 0.2, rz0 - 0.2, -1.45, rz1 + 0.2, { grade: { ...G, high: [1.05, 1, 0.92] }, surf: 'carpet', beds: { wind: 0.14, sea: 0.1 }, space: 'room' });
    this.room(MR, rx0, rz0, -1.5, rz1, 2.6, { floor: 'carpet', open: [{ s: 'e', at: zR }] }); rm.light(-5.9, 1.25, rz1 - 0.5, 0xffc98a, 1.25, 5.2); const sh = mat(rm, { unlit: true, tint: 0xffd9a0 }); B.box(sh, -5.9, 1.0, rz1 - 0.45, 0.26, 0.26, 0.26); B.box(MR.wood, -5.9, 0, rz1 - 0.45, 0.5, 0.62, 0.5, { solid: 1 }); B.box(MR.metal, -5.9, 0.62, rz1 - 0.45, 0.06, 0.4, 0.06);
    B.box(MR.metal, -5.0, 0.25, rz1 - 0.55, 0, 0, 0); const bz = rz0 + 0.65; B.box(MR.metal, -5.4, 0.2, bz, 2.1, 0.12, 1.0, { solid: 1, col: [0.7, 0.7, 0.7] }); B.box(MR.chalk, -5.4, 0.32, bz, 2.0, 0.2, 0.95, { col: [0.95, 0.93, 0.9] }); B.box(MR.cloth, -5.0, 0.5, bz, 1.25, 0.06, 0.99, { col: [0.5, 0.6, 0.58] }); B.box(MR.chalk, -6.15, 0.5, bz, 0.4, 0.1, 0.65); B.box(MR.metal, -6.45, 0.2, bz, 0.05, 0.9, 1, { col: [0.7, 0.7, 0.7] }); this.thing(-5.0, 0.6, bz, night ? 'Sleep' : 'The bed', () => this.o.on.bed(), { r: 2.5 });
    if (day >= 3) this.paper(rm, -4.35, 0.06, bz + 0.62, 'bed', { ry: 0.5, label: 'Something under the bed' });
    this.panel(rm, night ? T.windowNight() : T.windowDay(), rx0 + 0.02, 1.5, zR, 1.2, 1.3, Math.PI / 2, { glow: night ? 0x05060a : 0x606068 }); this.thing(rx0 + 0.1, 1.5, zR, 'The window', () => this.o.on.window());
    B.box(MR.wood, -2.6, 0, rz1 - 0.35, 0.9, 0.7, 0.5, { solid: 1 }); B.box(MR.metal, -2.6, 0.7, rz1 - 0.35, 0.6, 0.48, 0.44, { col: [0.3, 0.3, 0.32] }); this.tv = mat(rm, { unlit: true, tint: night ? 0x7c8a9a : 0x15181a }); B.wall(this.tv, -2.38, rz1 - 0.58, -2.82, rz1 - 0.58, 0.78, 1.1); this.thing(-2.6, 1.0, rz1 - 0.5, night ? 'A tape has been left' : 'The television', () => this.o.on.tape(), { r: 2.2 }); if (night) { const tl = rm.light(-2.6, 1.0, rz1 - 1, 0x8fa6c8, 0.7, 3.4); this.ticks.push(t => { const f = 0.75 + 0.25 * Math.sin(t * 23) * Math.sin(t * 7); tl.on = f; rm.sync(); }); }

    // ---- ward two
    const wx1 = 17, wz0 = zW - 3.6, wz1 = zW + 3.4, open = day >= 3; const wd = inside({ far: night ? 26 : 38, up: night ? 0x262c33 : 0x5d6064 }), MW = this.mats(wd); this.zoneAt(wd, 1.45, wz0 - 0.2, wx1 + 0.2, wz1 + 0.2, { grade: { ...G, sat: 0.5 }, surf: 'lino', beds: { wind: 0.2, high: 0.25 }, space: 'shed', on: () => this.o.on.ward?.() });
    if (open) {
      this.room(MW, 1.5, wz0, wx1, wz1, 3.4, { wall: 'tile', dado: 'tile', open: [{ s: 'w', at: zW }] }); this.tube(wd, MW, 5, 3.4, zW, 'x', night ? 0.6 : 0.7, 0xdff0ff, 9); this.tube(wd, MW, 13.5, 3.4, zW, 'x', night ? 0.7 : 0.7, 0xdff0ff, 9);
      for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const x = 3.6 + i * 2.4, z = s < 0 ? wz0 + 1.1 : wz1 - 1.1; B.box(MW.metal, x, 0.4, z, 0.9, 0.06, 2, { solid: 1, col: [0.8, 0.82, 0.8] }); B.box(MW.chalk, x, 0.46, z, 0.86, 0.12, 1.9, { col: [0.86, 0.86, 0.84] }); B.box(MW.metal, x, 0, z + s * 1.0, 0.9, 1.15, 0.05, { col: [0.8, 0.82, 0.8] }); B.box(MW.chalk, x, 0.58, z + s * 0.7, 0.6, 0.1, 0.35); for (const a of [-0.4, 0.4]) B.box(MW.metal, x + a, 0, z - s * 0.95, 0.05, 0.4, 0.05); }
      for (let i = 0; i < 3; i++) this.panel(wd, night ? T.windowNight() : T.windowDay(), 5 + i * 4, 2.1, wz1 - 0.02, 1.3, 1.7, Math.PI, { glow: night ? 0 : 0x50505a });
      B.box(MW.wood, 2.2, 0, wz0 + 0.6, 0.9, 0.78, 0.7, { solid: 1 }); this.paper(wd, 2.2, 0.8, wz0 + 0.6, 'matron', { ry: 0.2, label: 'A ledger' }); this.paper(wd, 15.6, 0.6, wz0 + 0.95, 'penhale', { ry: -0.3, label: 'A typescript' });
      const tl = boardTex(192, 96, (c) => { c.clearRect(0, 0, 192, 96); c.strokeStyle = '#3a3a3a'; c.lineWidth = 1.5; for (let i = 0; i < 40; i++) { const x = 14 + (i % 20) * 8 + (i % 20 / 5 | 0) * 5, y = 18 + (i / 20 | 0) * 34; c.beginPath(); if (i % 5 === 4) { c.moveTo(x - 35, y + 20); c.lineTo(x + 1, y + 2); } else { c.moveTo(x, y); c.lineTo(x + rnd(-1, 1), y + 22); } c.stroke(); } }); this.panel(wd, tl, wx1 - 0.02, 1.5, wz1 - 1.6, 1.6, 0.8, -Math.PI / 2, { cut: true }); this.paper(wd, wx1 - 0.05, 0.95, wz1 - 1.6, 'tally', { flat: false, ry: -Math.PI / 2, label: 'Pencil marks' });
    } else { this.panel(cor, T.door(), 1.33, 1.08, zW, 1.3, 2.16, -Math.PI / 2, { tint: 0xc8d0cc }); this.solids.push({ x0: 1.3, z0: zW - 0.7, x1: 1.6, z1: zW + 0.7 }); this.panel(cor, signTex(['WARD TWO'], { w: 128, h: 32, size: 13, weight: 2.2, bg: '#d8d4c4', fg: '#4a5a58' }), 1.29, 2.38, zW, 1, 0.25, -Math.PI / 2); this.thing(1.25, 1.2, zW, 'A door', () => this.o.on.say(['Painted shut. Under the paint you can feel the letters of a sign.'])); }
    this.panel(cor, signTex(['16'], { w: 48, h: 32, size: 16, weight: 2.6 }), -1.285, 2.36, zR, 0.42, 0.28, Math.PI / 2, { glow: 0x202020 });

    this.terrace(night, day, L, n, last);
    // ---- the lines come indoors
    const q = this.lined, w = 0.06; if (q >= 1) { for (const x of [-0.95, 0.95]) this.chalk(cor, x - w / 2, -L, x + w / 2, q >= 1.5 ? 0 : -L * 0.35); }
    if (q >= 2) { this.chalk(lob, -3.0, 0.1, -3.0 + w, 7.9); this.chalk(lob, 2.6, 0.1, 2.6 + w, 7.9); this.chalk(lob, -3, 5.5, 2.6, 5.5 + 0.08); this.chalk(din, -13.5, -4.4, -1.5, -4.34); this.chalk(din, -13.5, -10.9, -1.5, -10.84); this.chalk(din, -7.55, -11, -7.49, -4.4); }
    if (q >= 2.5) { this.chalk(rm, rx0, rz0 + 1.45, -1.5, rz0 + 1.51); this.chalk(rm, -3.9, rz0, -3.84, rz0 + 1.45); this.chalk(lob, -0.03, 0, 0.03, 5.5); for (let z = -6; z > -L + 2; z -= 6.4) this.chalk(cor, -0.95, z, 0.95, z + 0.06); }
    if (q >= 3) { this.chalk(lok, 1.5, -8.9, 10.4, -8.84); this.chalk(lok, 7.8, -10.9, 7.86, -4.1); this.chalk(cor, -0.03, -L, 0.03, 0); if (open) this.chalk(wd, 1.5, zW - 0.03, wx1, zW + 0.03); }

    // ---- where you are standing
    if (night) { this.pos = { x: 9.6, z: -6 }; this.yaw = Math.PI / 2; } else if (day === 1) { this.pos = { x: 0, z: 7.0 }; this.yaw = 0; } else { this.pos = { x: -3.4, z: zR }; this.yaw = -Math.PI / 2; }
    this.zR = zR;
  }

  // ---- the terrace: the practice court
  terrace(night, day, L, n, last) {
    const B = this.B, env = this.out = this.E(night ? { up: 0x343849, down: 0x1d1f27, fog: 0x151824, near: 7, far: 46 } : { up: 0xaaa8b4, down: 0x625f5a, sun: 0x24221c, fog: 0x9a99a8, near: 12, far: 66 }), M = this.mats(env), z0 = -L - 46, cz = -L - 23;
    this.cz = cz; const Z = this.zoneAt(env, -40, z0 - 20, 40, -L, { grade: night ? { sat: 0.6, shadow: [0, 0.008, 0.03], high: [0.96, 1, 1.05], vig: 1, grain: 0.08 } : { sat: 0.8, shadow: [0.02, 0.02, 0.045], high: [1.03, 1.01, 0.95], vig: 0.6, grain: 0.035 }, surf: 'grit', beds: { sea: 0.3, wind: 0.3 }, space: night ? 'fog' : 'open', on: () => this.o.on.terrace?.() }); void Z;
    if (!night) sky(env, this.scene, '#84849a', '#9a99a8', { z: cz }); B.floor(M.concrete, -14, z0, 14, -L, -0.07, { u: 14, v: 23, sub: 2 }); B.floor(M.grass, -60, z0 - 60, 60, z0, -0.2, { u: 60, v: 30, sub: 8 }); B.floor(M.grass, -60, z0, -14, 10 - L, -0.2, { u: 23, v: 28, sub: 8 }); B.floor(M.grass, 14, z0, 60, 10 - L, -0.2, { u: 23, v: 28, sub: 8 });
    layCourt(B, env, 'old', { z: cz, odd: [0, 0, 1, 3, 3][day], faded: day === 4 ? 0 : 0.25 }); if (!last) { addNet(B, env, { z: cz, raise: day === 3 ? 0.22 : 0 }); B.solid(-5.1, cz - 0.1, 5.1, cz + 0.1); }
    const f = mat(env, { map: T.fence(), mesh: true, double: true }); B.wall(f, -12, z0 + 3, 12, z0 + 3, 0, 3.4, { u: 34, v: 4.8, sub: 5 }); B.wall(f, -12, -L - 2, -12, z0 + 3, 0, 3.4, { u: 58, v: 4.8, sub: 5 }); B.wall(f, 12, z0 + 3, 12, -L - 2, 0, 3.4, { u: 58, v: 4.8, sub: 5 }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) B.box(M.metal, s * 12, 0, z0 + 3 + i * 5.1, 0.08, 3.5, 0.08);
    B.solid(-13, z0 + 2.6, 13, z0 + 3); B.solid(-12.4, z0, -12, -L); B.solid(12, z0, 12.4, -L); // back wall of the building
    const ht = 6; for (const [a, b] of [[-26, -0.95], [0.95, 26]]) { B.wall(M.brick, b, -L - 0.12, a, -L - 0.12, 0, ht, { u: 12, v: 3, sub: 3 }); } B.wall(M.brick, 0.95, -L - 0.12, -0.95, -L - 0.12, 2.15, ht, { u: 1, v: 2 }); B.solid(-14, -L - 0.3, -0.95, -L); B.solid(0.95, -L - 0.3, 14, -L);
    for (const x of [-9, -5, 5, 9]) this.panel(env, night ? (x === -5 && day < 4 ? T.windowLit() : T.windowNight()) : T.windowDay(), x, 2, -L - 0.14, 1.4, 1.7, Math.PI, { unlit: night && x === -5 && day < 4 });
    const ln = env.light(0, 3, -L - 1.5, 0xffe2b0, night ? 1.2 : 0.2, 9); void ln; if (night) { const m = addMast(B, env, this.scene, 9.5, cz + 6, 7, { heads: 2, tone: 0xe8efff }); const l = env.light(8, 6.6, cz + 5, 0xd4e2ff, last ? 0 : 1.9, 27); if (last) m.set(0); this.mast = { m, l }; this.ticks.push(() => m.face(this.cam)); }
    // the ball machine
    const mx = 1.4, mz = cz - 9.5; this.machine = new THREE.Group(); const mb = new Builder(this.machine), g = [0.55, 0.75, 0.7]; mb.box(M.metal, 0, 0.25, 0, 0.7, 0.8, 0.6, { col: g }); mb.box(M.metal, 0, 1.05, 0, 0.9, 0.35, 0.8, { col: [0.45, 0.6, 0.58] }); mb.box(M.metal, 0, 0.62, 0.45, 0.2, 0.2, 0.5, { col: [0.2, 0.22, 0.22] }); for (const s of [-1, 1]) mb.box(M.metal, s * 0.36, 0, 0, 0.08, 0.4, 0.4, { col: [0.15, 0.15, 0.15] }); const y = mat(env, { unlit: true, tint: night ? 0x8c9c2c : YELLOW }); srand(4); for (let i = 0; i < 9; i++) mb.box(y, -0.3 + (i % 3) * 0.28 + rnd(-0.04, 0.04), 1.38, -0.24 + (i / 3 | 0) * 0.24, 0.1, 0.09, 0.1); mb.done(); this.machine.position.set(mx, 0, mz); this.scene.add(this.machine); B.solid(mx - 0.5, mz - 0.5, mx + 0.5, mz + 0.5); this.thing(mx, 1, mz, 'The ball machine', () => this.o.on.machine(), { r: 2.6 });
    if (!night) { this.panel(env, signTex(['PRACTICE'], { w: 128, h: 32, size: 14, weight: 2.4 }), 0, 2.45, -L - 0.16, 1.3, 0.32, Math.PI); }
    B.box(M.wood, -8.5, 0, cz + 1, 0.5, 0.45, 2.2, { solid: 1 }); if (day >= 2) this.paper(env, -8.5, 0.47, cz + 0.4, 'coyle', { ry: 0.2, label: 'A notebook' });
    // the terrace scoreboard rewrites itself while you are not looking
    this.board = scoreboard(env, this.scene, { x: 0, y: 3.3, z: z0 + 3.2, w: 5, h: 2 }); this.boardN = 0; const nm = this.o.name; const S = [[['HOME', 0, 0, 1], ['VISITOR', 0, 0]], [[nm, 0, 0, 1], ['VISITOR', 0, 0]], [[nm, 0, 40, 1], [nm, 0, 40]], [['SIT', '', ''], ['DOWN', '', '']], [['LOVE', 0, 40, 1], ['ALL', 0, 40, 1]], [[nm, 97, 0], [nm, 97, 0]]]; this.boardShow = () => { const k = (this.boardN + (day - 1) * 1) % S.length; this.board.show(S[k], day === 4 ? 'IT HAS ALWAYS BEEN THIS ONE' : 'NETHERSEA'); }; this.boardShow();
    // night: one ball, rolling, with nobody to have rolled it
    this.roll = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 1), mat(env, { unlit: true, vc: false, tint: YELLOW, fog: 0.3 })); this.roll.position.set(-7, 0.055, cz + 5); this.roll.visible = night || day === 2; this.scene.add(this.roll);
    if (day === 3 && !night) this.person(env, 'billie', -7.4, cz + 1.3, Math.PI / 2, 'stand', { racket: true }); if (night && day < 4) { this.coyle = this.person(env, 'coyle', 3, cz - 6, Math.PI, 'carry', { talk: false, solid: false }); const c = new THREE.Group(), cb = new Builder(c); cb.box(M.metal, 0, 0.1, 0.75, 0.4, 0.35, 0.5, { col: [0.6, 0.4, 0.35] }); cb.box(M.metal, 0, 0.0, 0.75, 0.2, 0.2, 0.6, { col: [0.2, 0.2, 0.2] }); for (const s of [-0.17, 0.17]) cb.quad(M.metal, [s - 0.02, 0.4, 0.6], [s + 0.02, 0.4, 0.6], [s + 0.02, 0.95, 0.25], [s - 0.02, 0.95, 0.25]); cb.done(); this.coyle.P.root.add(c); }
  }

  drawBoard(c, W, H, played) {
    c.fillStyle = '#1d322e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8b8a7e'; c.lineWidth = 2; c.strokeRect(3, 3, W - 6, H - 6); const cols = [DRAW, ...WINNERS.slice(0, 3), WINNERS[3]], out = new Set(gone(played)), X = [10, 82, 136, 184, 222], name = id => id === 'you' ? this.o.name : CAST[id].name;
    for (let r = 0; r <= Math.min(played, 4); r++) { const list = cols[r], step = (H - 26) / list.length; list.forEach((id, i) => { const y = 16 + step * (i + 0.5), o = out.has(id); c.strokeStyle = o ? '#7d8078' : '#d8f03a'; const s = r ? 5 : 6; letter(c, r ? name(id).slice(0, 5) : name(id), X[r], y - s / 2, s, 1); if (o && r === 0) { c.strokeStyle = '#c9c5b4'; c.lineWidth = 1; c.beginPath(); c.moveTo(X[r] - 2, y); c.lineTo(X[r] + name(id).length * 6 + 3, y); c.stroke(); } if (r < 4) { c.strokeStyle = 'rgba(200,196,180,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(X[r] + (r ? 34 : 62), y); c.lineTo(X[r + 1] - 5, y); c.stroke(); } }); }
    c.strokeStyle = '#97968c'; const nm = this.o.name, k = [0, 2, 4, 9, 9][this.day] ?? 0; letter(c, 'CHAMPION: ' + (nm.slice(0, k) + '-'.repeat(Math.max(0, nm.length - k))), W - 10, 7, 5, 0.9, 'right');
  }

  // ---- every frame ----
  update(dt, inp) {
    this.t += dt; const busy = ui.busy || this.lock, p = this.pos; if (!busy) { this.yaw -= inp.lx; this.pitch = clamp(this.pitch - inp.ly * (game.settings.invert ? -1 : 1), -1.2, 1.2); }
    const sp = (inp.run ? 4.3 : 2.7), s = Math.sin(this.yaw), c = Math.cos(this.yaw), wx = busy ? 0 : (inp.mx * c + inp.mz * s) * sp, wz = busy ? 0 : (-inp.mx * s + inp.mz * c) * sp, k = 1 - Math.pow(0.0008, dt); this.vel.x += (wx - this.vel.x) * k; this.vel.z += (wz - this.vel.z) * k; const ox = p.x, oz = p.z; p.x += this.vel.x * dt; p.z += this.vel.z * dt; collide(p, 0.28, this.solids);
    const d = Math.hypot(p.x - ox, p.z - oz); this.bob += d; if ((this.sd = (this.sd || 0) + d) > (inp.run ? 1.05 : 0.8)) { this.sd = 0; audio.step(this.z.surf, 0.8, (this.foot = -(this.foot || 0.15))); this.steps = (this.steps || 0) + 1; if (this.night && this.day >= 2 && this.z === this.zones[1] && this.steps % 9 === 0) setTimeout(() => audio.step('lino', 0.5, 0.1), 300); }
    const z = this.zone(); if (z !== this.z) this.enter(z); const h = 1.62 + Math.sin(this.bob * 3.9) * 0.022; this.cam.position.set(p.x, h, p.z); this.cam.rotation.set(this.pitch, this.yaw, Math.sin(this.bob * 1.95) * 0.004, 'YXZ');
    for (const t of this.triggers) if (!t.done && p.x > t.x0 && p.x < t.x1 && p.z > t.z0 && p.z < t.z1) { t.done = true; t.fn(); }
    this.lights(dt); this.folk(dt); this.outside(dt); for (const f of this.ticks) f(this.t, dt); this.o.on.tick?.(this, dt);
    // what are you looking at?
    let best = null, bs = 0; const fx = -s * Math.cos(this.pitch), fy = Math.sin(this.pitch), fz = -c * Math.cos(this.pitch); if (!busy) for (const t of this.things) { if (t.off) continue; const dx = t.x - p.x, dy = t.y - h, dz = t.z - p.z, L = Math.hypot(dx, dy, dz); if (L > t.r + 0.4) continue; const a = (dx * fx + dy * fy + dz * fz) / L; if (a > 0.8 && a - L * 0.05 > bs) { bs = a - L * 0.05; best = t; } }
    ui.prompt(best && !busy ? best.label : null); if (best && inp.has('act') && !busy) { ui.prompt(null); this.acting(best); }
  }
  async acting(t) { this.lock = true; audio.ui(1); try { await t.fn(); } finally { this.lock = false; } }
  lights() { const calm = game.settings.calm; for (const l of this.ctubes) { let on = l.dead ? 0 : 1; if (l.sick) on = calm ? 0.8 : (Math.sin(this.t * 29 + l.pos.z) + Math.sin(this.t * 13.7 + l.pos.z * 3) > 0.9 ? 0.2 : 1); l.on = on * (this.cut ?? 1); l.tube.uniforms.uTint.value.copy(l.base).multiplyScalar(0.1 + 0.9 * l.on); } for (const z of this.zones) z.env.sync(); }
  folk(dt) {
    const me = { x: this.pos.x, y: 1.6, z: this.pos.z }; for (const q of this.people) { const P = q.P, d = Math.hypot(q.x - me.x, q.z - me.z); if (d > 26) continue; P.t += dt; if (q.walk) { walkPose(P, dt, q.walk); } else P.set((POSE[q.pose] || POSE.stand)(P.t, q.x), 0.1); if (q === this.coyle) continue;
      const turn = q.turned || (this.night && q.id === 'pell'); if (turn) continue; P.lookAt(d < 5 || (q.id === 'moss' && d < 9) ? me : { x: q.x + Math.sin(q.ry) * 3, y: 1.4, z: q.z + Math.cos(q.ry) * 3 }, 1); }
  }
  seen(x, y, z) { const v = this.sv ||= new THREE.Vector3(); v.set(x, y, z).project(this.cam); return v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.1; }
  outside(dt) {
    if (this.z.env !== this.out) return; const s = this.seen(0, 3.3, this.cz - 19.8) && this.pos.z - this.cz < 26; if (s) this.saw = true; else if (this.saw) { this.saw = false; this.boardN++; this.boardShow(); }
    if (this.roll.visible) { const r = this.roll.position; r.x += dt * 0.34; if (r.x > 8) r.x = -8; r.y = 0.055; this.rt = (this.rt || 0) + dt; }
    if (this.night) { if (!this.seen(1.4, 0.8, this.cz - 9.5)) this.machine.rotation.y = Math.atan2(this.pos.x - 1.4, this.pos.z - (this.cz - 9.5)); if (this.coyle) { const q = this.coyle, dx = q.x - this.pos.x, dz = q.z - this.pos.z, d = Math.hypot(dx, dz) || 1; q.walk = 0.5; q.z += dt * 0.4 * (q.dir ||= 1); if (Math.abs(q.z - this.cz) > 11.5) { q.dir *= -1; } if (d < 7) { q.x += dx / d * dt * 1.5; q.z += dz / d * dt * 1.5; q.x = clamp(q.x, -11, 11); q.z = clamp(q.z, this.cz - 19, this.cz + 12); q.walk = 1; } q.P.at(q.x, q.z, d < 7 ? Math.atan2(dx, dz) : (q.dir > 0 ? 0 : Math.PI)); } }
  }
  dispose() { ui.prompt(null); this.glass?.rt.dispose(); this.glass?.P.dispose(); for (const q of this.people) q.P.dispose(); dispose(this.scene); }
}
export { lerp, input };
