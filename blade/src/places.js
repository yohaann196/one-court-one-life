// Three places: an empty swimming pool, a changing room, and a church hall on a Thursday night.
import { THREE, Env, mat } from '../../engine/gfx/core.js';
import { Builder } from '../../engine/gfx/build.js';
import { T, srand, rnd, boardTex, signTex, faceTex } from '../../engine/gfx/textures.js';
import { Person, POSE, still } from '../../engine/gfx/person.js';
import { mask } from './kit.js';
import { CAST } from './cast.js';
import { Watchers } from '../../engine/gfx/watchers.js';

const F = '"Jersey 10"', c6 = n => '#' + n.toString(16).padStart(6, '0');
class Place {
  constructor(sky) { this.scene = new THREE.Scene(); this.env = new Env(sky); this.scene.background = this.env.u.uFog.value; this.B = new Builder(this.scene); this.M = new Proxy({}, { get: (t, k) => t[k] ||= mat(this.env, { map: T[k]() }) }); this.t = 0; this.live = []; this.Y = 0; srand(41); }
  panel(tex, x, y, z, w, h, ry = 0, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(this.env, { map: tex, vc: false, ...o })); m.position.set(x, y, z); m.rotation.y = ry; this.scene.add(m); return m; }
  flat(tint, o = {}) { return mat(this.env, { tint, ...o }); }
  update(dt) { this.t += dt; for (const f of this.live) f(this.t, dt); this.env.sync(); }
}

// ---- the pool. The bottom of it is y = 0; the bridge and the edges are at y = 2.2. Your side is +z.
export const DECK = 2.2, EDGE = 2.35;
export class Pool extends Place {
  // bodies: who is lying at the bottom. near: who is lying at the side, by your door
  constructor({ bodies = [], near = [], night = false, crowd = false } = {}) {
    super({ up: 0x46524f, down: 0x2c3634, fog: 0x0a1110, near: 8, far: 24 }); this.Y = DECK; this.grade = { sat: 0.86, shadow: [0, 0.014, 0.012], high: [0.98, 1.05, 1.02], vig: 0.7, grain: 0.05 }; this.beds = { buzz: 0.1, drone: 0.22 };
    const { B, M, env } = this, t = [0.82, 0.96, 0.94], X = 9, Z = 4, H = 7.2, wall = (a, b, c, d, y0, y1, col = t) => { const l = Math.hypot(c - a, d - b); B.wall(M.tile, a, b, c, d, y0, y1, { u: l / 1.1, v: (y1 - y0) / 1.1, sub: 1, col }); };
    B.floor(M.tile, -X, -Z, X, Z, 0, { u: X * 1.7, v: Z * 1.7, sub: 0.8, col: [0.62, 0.86, 0.88] }); for (const z of [-2.2, 0, 2.2]) B.floor(this.flat(0x1e3c48), -X, z - 0.12, X, z + 0.12, 0.004, { sub: 1 });
    for (const [a, b, c, d] of [[X, -Z, X, Z], [-X, Z, -X, -Z]]) wall(...[a, b, c, d].map((v, i, q) => v), 0, DECK); wall(-X, -Z, X, -Z, 0, DECK); wall(X, Z, -X, Z, 0, DECK); for (const z of [-Z, Z]) B.box(this.flat(0x1f5560), 0, DECK - 0.16, z, X * 2, 0.17, 0.06);
    for (const s of [-1, 1]) { const a = s > 0 ? Z : -8, b = s > 0 ? 8 : -Z; B.floor(M.tile, -11, a, 11, b, DECK, { u: 20, v: 3.6, sub: 0.8, col: [0.78, 0.86, 0.82] }); } for (const s of [-1, 1]) B.floor(M.tile, s > 0 ? X : -11, -Z, s > 0 ? 11 : -X, Z, DECK, { u: 1.8, v: 7, sub: 1, col: [0.78, 0.86, 0.82] });
    wall(-11, -8, 11, -8, DECK, H); wall(11, 8, -11, 8, DECK, H); wall(-11, 8, -11, -8, DECK, H); wall(11, -8, 11, 8, DECK, H); B.ceil(M.concrete, -11, -8, 11, 8, H, { u: 9, v: 7, sub: 1.4, col: [0.5, 0.52, 0.52] }); for (let i = -4; i <= 4; i++) B.box(M.metal, i * 2.4, H - 0.4, 0, 0.16, 0.36, 16, { col: [0.4, 0.44, 0.44], sub: 1.4 });
    // cracks, and rust
    for (let i = 0; i < 26; i++) { const x = rnd(-9, 9), y = rnd(0.2, 1.9), m = this.panel(T.streak(), x, y, -Z + 0.02, rnd(0.2, 0.7), rnd(0.6, 1.5), 0, { alpha: true, tint: 0x3a2a1a, opacity: 0.6 }); m.renderOrder = 1; }
    this.panel(signTex('DEEP END', { bg: '#d8d4c4', fg: '#1f4650' }), 4.4, 1.35, -Z + 0.03, 1.9, 0.44); this.panel(signTex('NO RUNNING', { bg: '#8a2420', fg: '#efe8d4' }), -4.6, 3.3, -7.96, 1.9, 0.44);
    // the bridge: planks on scaffolding, with nothing at either end of it
    B.box(M.boards, 0, DECK - 0.09, 0, 1.1, 0.09, EDGE * 2, { col: [0.95, 0.8, 0.66], sub: 0.35, scale: 1.1 }); for (const z of [-EDGE, EDGE]) B.box(this.flat(0xd8b020), 0, DECK - 0.088, z * 0.975, 1.12, 0.094, 0.1); for (const z of [-2.1, -0.7, 0.7, 2.1]) for (const x of [-0.5, 0.5]) B.box(M.metal, x, 0, z, 0.06, DECK - 0.09, 0.06, { col: [0.7, 0.74, 0.76] }); for (const y of [0.8, 1.7]) for (const x of [-0.5, 0.5]) B.box(M.metal, x, y, 0, 0.05, 0.05, 4.2, { col: [0.6, 0.64, 0.66] });
    for (const s of [-1, 1]) B.box(M.boards, 1.7, DECK, s * 5.2, 0.6, 0.06, 2, { col: [0.8, 0.68, 0.56] }); // the planks you came across on, pulled back
    // the doors, one on each side
    for (const s of [-1, 1]) { this.panel(T.door(), -2.2, DECK + 1.05, s * 7.97, 1, 2.1, s > 0 ? Math.PI : 0, { tint: 0xb8d0cc }); this.panel(signTex(s > 0 ? 'BLUE' : 'RED', { w: 128, bg: s > 0 ? '#1f4a78' : '#8a2420', fg: '#efe8d4' }), -2.2, DECK + 2.36, s * 7.95, 0.8, 0.36, s > 0 ? Math.PI : 0, { glow: 0x141414 }); }
    this.cafe = new Watchers(this, { dark: night, crowd }); this.live.push((t, dt) => this.cafe.update(dt)); if (!night) for (const z of [-1.6, 1.6]) { B.box(mat(env, { unlit: true, tint: 0xf2fff8, fog: 0 }), 0, 5.35, z, 0.16, 0.06, 1.6); B.box(M.metal, 0, 5.41, z, 0.3, 0.06, 1.7); for (const q of [-0.6, 0.6]) B.box(M.metal, 0, 5.4, z + q, 0.02, 1.8, 0.02); }
    const L = [env.light(0, 5.1, -1.6, 0xeafff6, 1.7, 6.5), env.light(0, 5.1, 1.6, 0xeafff6, 1.5, 6.5), env.light(0, 3.4, -0.4, 0xdff0ea, 0.65, 4)]; env.light(0, 5, -6.6, 0xffc070, 1.5, 6); env.light(-5, 1.4, -1, 0x4fa0a0, 0.8, 5); env.light(5.5, 1.4, 0, 0x3f8a90, 0.7, 5); env.light(-2, 4.4, 6.4, 0xb0d0c8, 1.1, 5);
    this.live.push(t => { const f = Math.sin(t * 2.1) + Math.sin(t * 5.3) > 1.72 ? 0.35 : 1; L[0].on = f; L[1].on = Math.sin(t * 1.3 + 2) + Math.sin(t * 7.1) > 1.86 ? 0.5 : 1; }); B.done();
    bodies.forEach((id, i) => this.lay(id, -1.9 - (i >> 1) * 1.5 + (i % 2) * 5.4, i % 2 ? -1.1 : -1.5 + i * 0.3, 0, 0.7 + i * 1.3)); near.forEach((id, i) => this.lay(id, 1.0 + i * 0.75, 5.2, DECK, 0.12)); this.stains = [...bodies.map((_, i) => [-1.9 - (i >> 1) * 1.5 + (i % 2) * 5.4, 0, i % 2 ? -1.1 : -1.5 + i * 0.3]), ...near.map((_, i) => [1.0 + i * 0.75, DECK, 5.4])];
  }
  // Somebody who has already lost
  lay(id, x, z, y, ry) { const P = new Person(this.env, { ...CAST[id].look }, { racket: false, shadow: false }); P.setMood('dead'); P.stain(1.4, 0.2); P.set({ ...POSE.stand(1), shR: [-0.4, 0, -1.1], shL: [0.2, 0, 0.7], elR: [-0.5, 0, 0], hpR: [-0.2, 0, -0.3], knR: [0.6, 0, 0], neck: [0.1, 0.5, 0.3] }, 1); P.at(x, z, ry, y + 0.13); P.root.rotation.x = -Math.PI / 2; still(P, this.scene); }
  frighten() { this.cafe.run(); }
}

// ---- the changing room. The screens are on the far wall, the door to the pool is on your right.
export const SCREENS = ['Sam', 'Dev', 'Layla', 'Luke'];
export class Room extends Place {
  constructor({ night = false, notice = true } = {}) {
    super({ up: night ? 0x2e3a3c : 0x55605c, down: night ? 0x1c2426 : 0x363e3b, fog: 0x0c1212, near: 6, far: 16 }); this.grade = { sat: 0.85, shadow: [0, 0.012, 0.012], high: [0.98, 1.04, 1.0], vig: 0.8, grain: 0.05 }; this.beds = { buzz: 0.12, drone: 0.12 };
    const { B, M, env } = this, X = 3.1, Z0 = -3.4, Z1 = 3.4, H = 2.75, t = [0.92, 1, 0.96]; B.floor(M.tile, -X, Z0, X, Z1, 0, { u: 9, v: 10, sub: 0.6, col: [0.62, 0.7, 0.68] }); B.ceil(M.concrete, -X, Z0, X, Z1, H, { u: 3, v: 3, sub: 0.8, col: [0.62, 0.64, 0.62] });
    for (const [a, b, c, d] of [[X, Z1, -X, Z1], [-X, Z1, -X, Z0], [X, Z0, X, Z1], [-X, Z0, X, Z0]]) { const l = Math.hypot(c - a, d - b); B.wall(M.tile, a, b, c, d, 0, H, { u: l / 0.9, v: H / 0.9, sub: 0.5, col: t }); }
    ['KIT', 'KEYS', 'LOST', 'TED', 'JO', 'PAM', 'STAN'].forEach((n, i) => { const z = -2.3 + i * 0.62; B.box(M.locker, -X + 0.24, 0, z, 0.46, 1.95, 0.6, { col: [0.86, 0.96, 0.98], sub: 0.5 }); this.panel(signTex(n, { w: 96, h: 32, size: 12, weight: 2, bg: '#e0dac4', fg: '#22302e', border: false }), -X + 0.475, 1.5, z, 0.26, 0.09, Math.PI / 2); });
    for (const [x, z, l] of [[-1.55, -1.1, 2.4], [2.6, -1.4, 2.2]]) { B.box(M.wood, x, 0.42, z, 0.36, 0.05, l, { col: [1, 0.82, 0.6], sub: 0.4 }); for (const s of [-1, 1]) B.box(M.metal, x, 0, z + s * (l / 2 - 0.15), 0.3, 0.42, 0.05); } B.box(M.metal, X - 0.06, 1.7, -1.4, 0.06, 0.06, 2.2); for (let i = 0; i < 6; i++) B.box(M.metal, X - 0.12, 1.64, -2.3 + i * 0.36, 0.1, 0.03, 0.03);
    this.panel(T.grate(), 0.2, 0.006, 0.9, 0.34, 0.34).rotation.x = -Math.PI / 2; this.panel(T.door(), X - 0.02, 1.05, 1.5, 1, 2.1, -Math.PI / 2, { tint: 0xb8d0cc }); this.panel(signTex('POOL', { w: 128, bg: '#1f4a78', fg: '#efe8d4' }), X - 0.03, 2.32, 1.5, 0.8, 0.32, -Math.PI / 2, { glow: 0x141414 }); this.pane = this.panel(T.windowLit(), X - 0.035, 1.6, 1.5, 0.4, 0.34, -Math.PI / 2, { unlit: true, tint: 0xd8f0e4 });
    if (!night) { this.cafe = new Watchers(this, { y: 30, z: -20 }); this.live.push((t, dt) => { if (this.looking) this.cafe.update(dt); }); } // what you can see through the window in the door
    if (notice) this.board(); B.box(M.metal, 0, 1.56, Z0 + 0.06, 3.5, 0.92, 0.1, { col: [0.26, 0.28, 0.3] }); this.tv = SCREENS.map((id, i) => { const tx = boardTex(96, 80, () => {}), m = this.panel(tx, -1.29 + i * 0.86, 2.02, Z0 + 0.125, 0.76, 0.66, 0, { unlit: true, fog: 0 }); m.tx = tx; m.who = id; this.panel(signTex(id.toUpperCase(), { w: 96, h: 24, size: 11, weight: 2, bg: '#15191a', fg: '#c8ccc0', border: false }), m.position.x, 1.63, Z0 + 0.125, 0.4, 0.1); return m; });
    let last = -1; this.live.push(t => { const n = Math.floor(t * 8); if (n === last) return; last = n; for (const m of this.tv) m.tx.redraw((x, W, H) => tied(x, W, H, m.who, t)); });
    const L = env.light(0, 2.5, -0.6, 0xeafff4, night ? 0.5 : 1.6, 5); B.box(mat(env, { unlit: true, tint: night ? 0x3a4a48 : 0xf2fff8, fog: 0 }), 0, H - 0.08, -0.6, 0.16, 0.05, 1.4); env.light(0, 2, -2.7, 0x9fd0e0, 0.95, 3); env.light(0.6, 2.3, 1.9, 0xdff0e4, night ? 0.32 : 0.9, 3.6); env.light(2.6, 1.7, 1.5, 0xe8fff0, 0.5, 1.8); this.live.push(t => { L.on = Math.sin(t * 1.7) + Math.sin(t * 6.1) > 1.8 ? 0.4 : 1; }); B.done();
    if (night) { const b = new Builder(this.scene); b.box(M.linen, 1.5, 0, 0.4, 0.8, 0.12, 1.9, { col: [0.6, 0.66, 0.72], sub: 0.4 }); b.done(); this.card = this.panel(boardTex(48, 32, (x, W, H) => { x.fillStyle = '#f2ead2'; x.fillRect(0, 0, W, H); x.strokeStyle = '#a08030'; x.strokeRect(3, 3, W - 6, H - 6); x.fillStyle = '#2a2420'; for (let i = 0; i < 4; i++) x.fillRect(10, 8 + i * 5, 28 - i * 4, 2); }), 2.2, 0.012, 1.5, 0.17, 0.11, 0, { glow: 0x2a2418 }); this.card.rotation.set(-Math.PI / 2, 0, 0.4); }
  }
  board() { const tx = boardTex(256, 160, (x, W, H) => { x.fillStyle = '#7a5c3a'; x.fillRect(0, 0, W, H); const paper = (a, b, w, h, r, c, L) => { x.save(); x.translate(a, b); x.rotate(r); x.fillStyle = c; x.fillRect(0, 0, w, h); x.fillStyle = '#2a2420'; x.textAlign = 'center'; L.forEach(([s, z], i) => { x.font = `${z}px ${F}`; x.fillText(s, w / 2, 18 + i * 19); }); x.restore(); }; paper(12, 14, 112, 84, -0.03, '#cfe0dc', [['SWIMMING GALA', 19], ['with thanks to', 15], ['PRUITT\u2019S', 20], ['Ask for Gerald', 16]]); paper(142, 24, 100, 100, 0.04, '#e8dfc0', [['DARTS LEAGUE', 19], ['The Anchor  1', 15], ['The Plough  2', 15], ['The Lamb  9', 16]]); paper(30, 112, 90, 32, 0.05, '#e8d060', [['NO DIVING', 19]]); }); this.notices = this.panel(tx, 1.6, 1.55, 3.37, 1.3, 0.82, Math.PI, { glow: 0x100c08 }); }
}
// What is on the screens. Everybody was filmed for about ten seconds, and then it starts again.
function tied(x, W, H, id, t) {
  const L = CAST[id].look, k = (t + SCREENS.indexOf(id) * 3.1) % 9.6, up = k > 2 && k < 3.6, cough = id === 'Sam' && k > 5.2 && k < 6 ? Math.sin(k * 26) * 2.4 : 0, sway = Math.sin(k / 9.6 * Math.PI * 4) * 1.5, hx = 48 + sway + (up ? 3 : 0), hy = (up ? 24 : 27) + Math.abs(cough);
  x.fillStyle = '#39423f'; x.fillRect(0, 0, W, H); const g = x.createRadialGradient(48, 34, 6, 48, 40, 56); g.addColorStop(0, '#96a29a'); g.addColorStop(1, '#1a2020'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.fillStyle = '#20282a'; x.fillRect(0, 66, W, 14);
  x.strokeStyle = '#15191a'; x.lineWidth = 3; x.strokeRect(34, 30, 28, 30); x.beginPath(); x.moveTo(34, 60); x.lineTo(32, 78); x.moveTo(62, 60); x.lineTo(64, 78); x.stroke(); const own = { Sam: '#3a5878', Dev: '#6a5c3a', Layla: '#7a4a5c', Luke: '#4a5a44' }[id]; x.fillStyle = own; x.beginPath(); x.moveTo(33, 62); x.lineTo(35, 41); x.quadraticCurveTo(48 + sway * 0.5, 35, 61, 41); x.lineTo(63, 62); x.fill(); x.fillStyle = '#23262c'; x.fillRect(36, 58, 10, 15); x.fillRect(50, 58, 10, 15); x.fillStyle = c6(L.shoes); x.fillRect(34, 72, 12, 5); x.fillRect(50, 72, 12, 5);
  x.fillStyle = c6(L.hair); const curly = L.hairStyle === 'curly'; x.beginPath(); x.ellipse(hx, hy - 1, curly ? 11 : 8.5, curly ? 12 : 10.5, 0, 0, 7); x.fill(); if (L.hairStyle === 'tail') x.fillRect(hx + 6, hy - 2, 4, 15); x.fillStyle = c6(L.skin); x.beginPath(); x.ellipse(hx, hy + 1.5, 6.6, 8.6, 0, 0, 7); x.fill(); if (L.beard) { x.fillStyle = c6(L.hair); x.fillRect(hx - 5, hy + 5, 10, 5); } x.fillStyle = '#15100e'; const ey = hy + (up ? -1 : 1.6); x.fillRect(hx - 4, ey, 2.4, 1.6); x.fillRect(hx + 1.6, ey, 2.4, 1.6); x.fillRect(hx - 2, hy + 6, 4, cough ? 2.4 : 1.1);
  x.strokeStyle = '#d8d0b4'; x.lineWidth = 2; for (const y of [46, 52]) { x.beginPath(); x.moveTo(33, y); x.lineTo(63, y); x.stroke(); } x.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < H; y += 3) x.fillRect(0, y, W, 1); x.fillStyle = 'rgba(220,255,240,.12)'; x.fillRect(0, (t * 34) % (H + 20) - 10, W, 7); if (k < 0.14) { x.fillStyle = 'rgba(230,240,235,.5)'; x.fillRect(0, 0, W, H); } x.fillStyle = '#d83028'; x.beginPath(); x.arc(8, 9, 2.6, 0, 7); x.fill(); x.fillStyle = '#e8ece0'; x.font = `10px ${F}`; x.textAlign = 'left'; x.fillText('LIVE', 13, 13);
}

// ---- the church hall
export class Club extends Place {
  constructor({ news = ['SHOOTING AT', 'THE LAMB'], dusk = false } = {}) {
    super(dusk ? { up: 0x6a5648, down: 0x40342e, fog: 0x2a1c18, near: 8, far: 22 } : { up: 0x5e564a, down: 0x3e362e, fog: 0x1a1612, near: 8, far: 22 }); this.grade = { sat: 0.95, shadow: [0.016, 0.006, 0], high: [1.08, 1.0, 0.88], vig: 0.65, grain: 0.04 }; this.beds = { wind: 0.06, buzz: 0.02 };
    const { B, M, env } = this, X = 3.8, Z0 = -5.4, Z1 = 4.4, H = 3.7, wood = [0.72, 0.5, 0.36]; B.floor(M.boards, -X, Z0, X, Z1, 0, { u: 3.6, v: 5, sub: 0.6, col: [1.1, 0.88, 0.7] }); B.ceil(M.plaster, -X, Z0, X, Z1, H, { u: 4, v: 5, sub: 0.9, col: [0.78, 0.7, 0.58] }); B.floor(this.flat(0x2c5a66), -0.75, Z0 + 1, 0.75, Z1 - 1, 0.005, { sub: 0.5 }); for (const z of [-2.6, 0, 2.6]) B.floor(M.chalk, -0.75, z - 0.03, 0.75, z + 0.03, 0.008);
    for (const [a, b, c, d] of [[X, Z1, -X, Z1], [-X, Z1, -X, Z0], [X, Z0, X, Z1], [-X, Z0, X, Z0]]) { const l = Math.hypot(c - a, d - b); B.wall(M.boards, a, b, c, d, 0, 1.1, { u: l / 1.2, v: 1, sub: 0.5, col: wood }); B.wall(M.plaster, a, b, c, d, 1.1, H, { u: l / 2, v: 1.3, sub: 0.6, col: [1, 0.9, 0.72] }); } for (const z of [-3, 0, 3]) B.box(M.wood, 0, H - 0.3, z, X * 2, 0.24, 0.2, { col: wood });
    for (const s of [-1, 1]) for (const z of [-2.8, 0.2, 3]) this.panel(dusk ? T.windowDay() : T.windowNight(), s * (X - 0.02), 2.1, z, 0.95, 1.3, -s * Math.PI / 2, dusk ? { tint: 0xffb070, glow: 0x60341a } : { glow: 0x1a2030 });
    B.box(M.boards, 0, 0, Z0 + 0.5, X * 2, 0.55, 1, { col: [0.8, 0.6, 0.46], sub: 0.6 }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B.box(M.curtain, s * (2.4 + i * 0.5), 0.55, Z0 + 0.2, 0.5, 2.9, 0.14, { col: [1.5, 0.5, 0.45] }); this.panel(signTex(['THURSDAY FENCING', 'Ask for Sam'], { size: 17, weight: 3, bg: '#23413c', h: 96 }), 0, 2.35, Z0 + 0.04, 2.3, 0.86, 0, { glow: 0x101410 });
    B.box(M.wood, -3.45, 0.85, -1.4, 0.18, 0.1, 1.6, { col: wood }); for (let i = 0; i < 7; i++) { const z = -2.05 + i * 0.21; B.box(this.flat(i % 2 ? 0xe8c83a : 0x5aa0c8), -3.4, 0.12, z, 0.02, 0.85, 0.02); B.box(this.flat(0xd84a34), -3.4, 0.95, z, 0.09, 0.03, 0.09); } for (let i = 0; i < 2; i++) { const m = mask(env, { dark: true }); m.position.set(3.35, 0.72 + 0.01, -1.6 + i * 0.4); m.rotation.y = -Math.PI / 2; this.scene.add(m); } B.box(M.wood, 3.4, 0.3, -1.4, 0.5, 0.26, 1.2, { col: wood }); for (let i = 0; i < 6; i++) { B.box(this.flat([0xb04a3a, 0x3a6a8a][i % 2]), 3.2, 0.4 + i * 0.09, 1.7, 0.42, 0.04, 0.42); B.box(this.flat([0xb04a3a, 0x3a6a8a][i % 2]), 3.4, 0.5 + i * 0.09, 1.7, 0.04, 0.4, 0.4); }
    this.board(news); const L = [[0, 3.1, -1.6], [0, 3.1, 1.6]].map(p => { B.box(mat(env, { unlit: true, tint: 0xfff0c8, fog: 0 }), p[0], p[1] + 0.1, p[2], 0.36, 0.08, 0.36); return env.light(...p, 0xffe0a8, dusk ? 0.9 : 1.7, 5.4); }); env.light(-2.4, 2.4, 2.2, 0xffd8a0, 0.9, 3.4); if (dusk) env.light(3, 2.2, 0.3, 0xff9a50, 1.7, 5); void L; B.done();
  }
  // The same page of the same newspaper that everybody in the county has read
  board(news) {
    const L = CAST.Grace.look, f = faceTex({ ...L, skin: '#d8b090', hair: '#6a4a30', seed: 12 }, 'smile'), tx = boardTex(320, 192, (x, W, H) => { x.fillStyle = '#8a683f'; x.fillRect(0, 0, W, H); x.fillStyle = '#dcd6c0'; x.save(); x.translate(20, 12); x.rotate(-0.025); x.fillRect(0, 0, 126, 164); x.fillStyle = '#1c1a18'; x.textAlign = 'center'; x.font = `17px ${F}`; x.fillText('THE MOOR POST', 63, 17); x.fillRect(6, 22, 114, 2); x.font = `25px ${F}`; news.forEach((l, i) => x.fillText(l, 63, 45 + i * 23)); x.fillStyle = '#6a6c66'; x.fillRect(10, 78, 106, 44); x.fillStyle = '#26262a'; x.fillRect(34, 92, 56, 30); x.beginPath(); x.moveTo(28, 94); x.lineTo(62, 80); x.lineTo(96, 94); x.fill(); x.fillStyle = 'rgba(28,26,24,.55)'; for (let i = 0; i < 4; i++) x.fillRect(10, 130 + i * 8, 106 - i * 13, 3); x.restore();
      x.save(); x.translate(176, 18); x.rotate(0.03); x.fillStyle = '#f0ead8'; x.fillRect(0, 0, 118, 152); x.fillStyle = '#2a2c34'; x.textAlign = 'center'; x.font = `22px ${F}`; x.fillText('IN MEMORY OF', 59, 24); x.fillStyle = '#6a4a30'; x.beginPath(); x.ellipse(59, 72, 31, 38, 0, 0, 7); x.fill(); x.save(); x.beginPath(); x.ellipse(59, 76, 22, 29, 0, 0, 7); x.clip(); x.drawImage(f.image, 31, 42, 56, 64); x.restore(); x.fillStyle = '#1c1a18'; x.font = `21px ${F}`; x.fillText('Lorna Fenwick', 59, 129); x.font = `16px ${F}`; x.fillText('Aged 26', 59, 145); x.restore(); });
    this.notices = this.panel(tx, 2.05, 1.62, 4.37, 1.7, 1.02, Math.PI, { glow: 0x1a140c });
  }
}
