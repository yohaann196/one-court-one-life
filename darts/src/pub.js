// The Lamb. One room, a fire, snow against the windows, and a dartboard with a lamp over it.
import { THREE, dispose, Env, mat, blood, clamp } from '../../engine/gfx/core.js';
import { Builder } from '../../engine/gfx/build.js';
import { serveLast } from './state.js';
import { T, srand, rnd, boardTex, signTex } from '../../engine/gfx/textures.js';
import { Person, POSE } from '../../engine/gfx/person.js';
import { photo } from '../../engine/gfx/photo.js';
import { Gore } from '../../engine/gfx/gore.js';
import { ORDER, R, TARGET } from './board.js';
import { CAST, SEATS } from './cast.js';
import { audio } from '../../engine/audio/audio.js';

export const DOOR = { x: -1.5, z: 4.17 };
export const BZ = -3.2, BY = 1.7, OCHE = -0.8; // the face of the board, its middle, and the line you stand behind
const S = 1 / R.edge;
export const face = () => boardTex(512, 512, (x, W) => {
  const c = W / 2, k = c * S, sec = (r0, r1, i, col) => { const a = i * Math.PI / 10 - Math.PI / 2 - Math.PI / 20, b = a + Math.PI / 10; x.fillStyle = col; x.beginPath(); x.arc(c, c, r1 * k, a, b); x.arc(c, c, r0 * k, b, a, true); x.fill(); };
  x.clearRect(0, 0, W, W); x.fillStyle = '#17181a'; x.beginPath(); x.arc(c, c, c, 0, 7); x.fill();
  for (let i = 0; i < 20; i++) { const o = i % 2; sec(R.outer, R.d0, i, o ? '#e2d6b4' : '#22201f'); sec(R.t0, R.t1, i, o ? '#2f8a56' : '#c23030'); sec(R.d0, R.d1, i, o ? '#2f8a56' : '#c23030'); }
  x.fillStyle = '#2f8a56'; x.beginPath(); x.arc(c, c, R.outer * k, 0, 7); x.fill(); x.fillStyle = '#c23030'; x.beginPath(); x.arc(c, c, R.bull * k, 0, 7); x.fill();
  x.strokeStyle = 'rgba(190,190,180,.55)'; x.lineWidth = 1.6; for (const r of [R.outer, R.t0, R.t1, R.d0, R.d1]) { x.beginPath(); x.arc(c, c, r * k, 0, 7); x.stroke(); } for (let i = 0; i < 20; i++) { const a = (i + 0.5) * Math.PI / 10; x.beginPath(); x.moveTo(c + Math.sin(a) * R.outer * k, c - Math.cos(a) * R.outer * k); x.lineTo(c + Math.sin(a) * R.d1 * k, c - Math.cos(a) * R.d1 * k); x.stroke(); }
  x.fillStyle = '#f0ead6'; x.font = '46px "Jersey 10"'; x.textAlign = 'center'; x.textBaseline = 'middle'; ORDER.forEach((n, i) => { const a = i * Math.PI / 10; x.fillText(n, c + Math.sin(a) * 0.199 * k, c - Math.cos(a) * 0.199 * k); });
});

// A small camera with a red light on it. Somebody else paid for it
export function cctv(env, scene, x, y, z, to) {
  const g = new THREE.Group(), dk = mat(env, { tint: 0x565a60, vc: false, glow: 0x181a1c }), body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.08, 0.2), dk), lens = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.05, 10), mat(env, { tint: 0x08080a, vc: false })), arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.14, 0.03), dk), led = new THREE.Mesh(new THREE.OctahedronGeometry(0.02), mat(env, { tint: 0xff2018, unlit: true, vc: false, fog: 0 })); lens.rotation.x = Math.PI / 2; lens.position.z = 0.115; arm.position.set(0, 0.09, -0.05); led.position.set(0.034, -0.03, 0.108); g.add(body, lens, arm, led); g.position.set(x, y, z); g.lookAt(...to); g.led = led; scene.add(g); return g;
}
export class Pub {
  // names: who is sitting on the benches. bodies: how many people are lying by the door, under tablecloths
  constructor(names = [], { bodies = 0, foe = 'COLIN' } = {}) {
    this.scene = new THREE.Scene(); const env = this.env = new Env({ up: 0x54463a, down: 0x3a2e26, fog: 0x18100c, near: 7, far: 22 }); this.scene.background = env.u.uFog.value; this.t = 0; srand(77);
    this.grade = { sat: 0.95, shadow: [0.018, 0.006, 0], high: [1.08, 1, 0.86], vig: 0.8, grain: 0.045 }; this.beds = { wind: 0.16, buzz: 0.03 };
    const B = this.B = new Builder(this.scene), M = new Proxy({}, { get: (t, k) => t[k] ||= mat(env, { map: T[k]() }) }), X = 3.5, Z0 = BZ - 0.09, Z1 = 4.2, H = 2.55, wood = [0.62, 0.42, 0.3];
    B.floor(M.boards, -X, Z0, X, Z1, 0, { u: X, v: 3.7, sub: 0.5, col: [0.9, 0.72, 0.58] }); B.ceil(M.plaster, -X, Z0, X, Z1, H, { u: X, v: 3.7, sub: 0.8, col: [0.8, 0.68, 0.5] });
    for (const [a, b, c, d, l] of [[X, Z1, -X, Z1, X * 2], [-X, Z1, -X, Z0, Z1 - Z0], [X, Z0, X, Z1, Z1 - Z0], [-X, Z0, X, Z0, X * 2]]) { B.wall(M.boards, a, b, c, d, 0, 1.0, { u: l, v: 1, sub: 0.4, col: wood }); B.wall(M.plaster, a, b, c, d, 1.0, H, { u: l / 2, v: 0.8, sub: 0.4, col: [0.92, 0.76, 0.56] }); }
    for (const z of [-2.2, -0.4, 1.4, 3.2]) B.box(M.wood, 0, H - 0.18, z, X * 2, 0.18, 0.2, { col: [0.45, 0.32, 0.24], sub: 0.6 });
    // the board, on its cork
    B.box(M.boards, 0, 0.92, BZ - 0.05, 1.9, 1.5, 0.07, { col: [0.95, 0.66, 0.42], sub: 0.24 }); for (const s of [-1, 1]) B.box(M.wood, s * 0.98, 0.9, BZ - 0.04, 0.06, 1.54, 0.1, { col: wood }); for (const y of [0.88, 2.42]) B.box(M.wood, 0, y, BZ - 0.04, 2.02, 0.06, 0.1, { col: wood });
    this.disc = new THREE.Mesh(new THREE.CircleGeometry(R.edge, 40), mat(env, { map: face(), vc: false, glow: 0x0c0c0a })); this.disc.position.set(0, BY, BZ); this.scene.add(this.disc);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 28), mat(env, { unlit: true, vc: false, tint: 0xf4f0e4, double: true, fog: 0 })); this.ring.visible = false; this.scene.add(this.ring);
    B.box(mat(env, { tint: 0x23302c }), 0, 2.38, BZ + 0.62, 0.5, 0.06, 0.16); B.box(mat(env, { unlit: true, tint: 0xfff2cc, fog: 0 }), 0, 2.36, BZ + 0.62, 0.42, 0.02, 0.1); this.lamp = env.light(0, 2.2, BZ + 0.75, 0xfff0cc, 1.9, 3.4);
    B.floor(M.chalk, -0.4, OCHE + 0.32, 0.4, OCHE + 0.36, 0.006, { col: [1, 0.96, 0.8] });
    // bar on the right, fire on the left
    B.box(M.wood, 2.75, 0, 1.5, 0.6, 1.08, 3.6, { col: [0.7, 0.46, 0.32], sub: 0.4 }); B.box(M.wood, 2.68, 1.08, 1.5, 0.8, 0.05, 3.7, { col: [0.95, 0.64, 0.44], sub: 0.4 }); for (let i = 0; i < 4; i++) { B.box(M.metal, 2.62, 1.13, 0.7 + i * 0.28, 0.05, 0.26, 0.05, { col: [1.5, 1.3, 0.8] }); B.box(M.wood, 2.58, 1.36, 0.7 + i * 0.28, 0.04, 0.16, 0.05, { col: [[0.9, 0.3, 0.25], [0.3, 0.5, 0.4], [0.9, 0.8, 0.4], [0.4, 0.4, 0.7]][i] }); }
    for (const y of [1.35, 1.8]) { B.box(M.wood, X - 0.14, y, 1.5, 0.24, 0.04, 3.2, { col: wood }); for (let i = 0; i < 17; i++) { const h = rnd(0.18, 0.3); B.box(M.metal, X - 0.14, y + 0.04, 0.05 + i * 0.18, 0.075, h, 0.075, { col: [[0.5, 0.8, 0.5], [1.3, 0.8, 0.35], [1.2, 1.2, 1.1], [0.8, 0.4, 0.3]][rnd(4) | 0] }); } }
    B.box(M.brick, -X + 0.2, 0, 1.2, 0.4, H, 1.7, { col: [0.95, 0.66, 0.52], scale: 1, sub: 0.4 }); B.box(mat(env, { tint: 0x0a0706 }), -X + 0.4, 0.1, 1.2, 0.03, 0.8, 0.95); B.box(M.wood, -X + 0.46, 1.15, 1.2, 0.2, 0.08, 1.8, { col: wood }); this.flames = []; for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), mat(env, { map: T.glow(), unlit: true, alpha: true, add: true, vc: false, tint: i % 2 ? 0xffb040 : 0xff6a20, fog: 0 })); m.rotation.y = Math.PI / 2; m.position.set(-X + 0.44 + i * 0.012, 0.32, 0.88 + i * 0.16); this.scene.add(m); this.flames.push(m); } this.fire = env.light(-X + 1, 0.7, 1.2, 0xff8a3c, 1.7, 4.6);
    // tables, benches, snow, the door
    for (const s of [-1, 1]) for (const z of [-1.72]) { B.box(M.wood, s * 1.98, 0.68, z, 0.5, 0.05, 1.3, { col: [0.85, 0.58, 0.42] }); B.box(M.wood, s * 1.98, 0, z, 0.1, 0.68, 0.1, { col: wood }); for (const [a, b] of [[-0.12, -0.25], [0.14, 0.2]]) { B.box(mat(env, { tint: 0xb07020 }), s * 1.98 + a, 0.73, z + b, 0.07, 0.12, 0.07); B.box(M.chalk, s * 1.98 + a, 0.85, z + b, 0.072, 0.02, 0.072); } }
    for (const [x, z, l] of [[-2.6, -1.7, 2.0], [2.6, -1.75, 2.0]]) { B.box(M.wood, x, 0.4, z, 0.45, 0.06, l, { col: [0.75, 0.5, 0.36] }); B.box(M.wood, x, 0, z, 0.3, 0.4, l - 0.2, { col: wood }); }
    this.panel(T.door(), -1.5, 1.05, Z1 - 0.03, 1, 2.1, Math.PI); for (const [x, z, r] of [[-X + 0.02, -1.6, 1], [X - 0.02, -1.6, -1]]) { this.panel(T.windowNight(), x, 1.65, z, 0.95, 0.85, r * Math.PI / 2, { glow: 0x1a2030 }); B.box(mat(env, { tint: 0xdfe4f0, glow: 0x30343c }), x + r * 0.02, 1.2, z, 0.05, 0.13, 0.95); }
    this.panel(signTex('THE LAMB', { bg: '#3a1c18', fg: '#e8cf8a' }), -2.0, 1.95, Z0 + 0.02, 1.15, 0.3, 0, { glow: 0x100c06 }); this.slate = boardTex(192, 192, () => {}); this.panel(this.slate, 1.62, 1.72, Z0 + 0.03, 0.92, 0.92, 0, { glow: 0x141412 }); B.box(M.wood, 1.62, 1.2, Z0 + 0.03, 1.02, 0.05, 0.08, { col: wood });
    this.eyes = [cctv(env, this.scene, 3.25, 2.24, 2.2, [0, 1.6, BZ]), cctv(env, this.scene, -3.25, 2.3, BZ + 0.2, [0.6, 0.5, 2.6])]; this.nethersea(); this.bulbs = []; for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.024), mat(env, { unlit: true, vc: false, tint: [0xe03a30, 0xd8f03a, 0xf0b040, 0x60a0e0][i % 4], fog: 0 })); m.position.set(-3.3 + i * 0.287, 2.28 + Math.abs((i % 6) - 3) * 0.035, -2.08); this.scene.add(m); this.bulbs.push(m); }
    for (let i = 0; i < 8; i++) { const z = 2.32 + i * 0.17, c = [0x3a4660, 0x5a3a2c, 0x2f4a3a, 0x6a2a30, 0x4a4450, 0x8a7a50, 0x26282e, 0x59503e][i]; B.box(mat(env, { map: T.cloth(), tint: c }), -3.42, 0.86 - (i % 3) * 0.05, z, 0.13, 0.74 + (i % 3) * 0.05, 0.19); B.box(M.metal, -3.45, 1.6, z, 0.06, 0.03, 0.02); } B.box(M.wood, -3.47, 1.6, 2.92, 0.03, 0.09, 1.5, { col: [0.6, 0.42, 0.3] }); // everybody's coats
    this.tin = [2.5, 1.18, 1.25]; B.box(mat(env, { tint: 0x2a5a8a, glow: 0x080c14 }), 2.5, 1.12, 1.25, 0.24, 0.13, 0.34); B.box(M.metal, 2.5, 1.25, 1.25, 0.25, 0.02, 0.35); B.box(mat(env, { tint: 0xd8b050 }), 2.375, 1.15, 1.25, 0.005, 0.06, 0.2); // the biscuit tin
    env.light(2.2, 2.1, 1.2, 0xffc880, 1.1, 4); env.light(-2.3, 2.0, -1.6, 0xffc080, 0.75, 3); env.light(2.3, 2.0, -1.6, 0xffc080, 0.75, 3); env.light(0, 2.2, OCHE + 0.6, 0xffd8a0, 1.0, 3.6); B.done(); this.gore = new Gore(env, this.scene, [], 1);
    this.photo(); if (bodies) this.cloths(bodies); this.watch = new THREE.Vector3(0, 1.5, OCHE); this.score(['YOU', 0, TARGET], [foe, 0, TARGET]); this.power = 1;
    this.crowd = names.map((id, i) => { const [s, n] = SEATS[id], P = new Person(env, CAST[id].look, { racket: false }); P.id = id; P.seated = true; P.at(s * 2.56, -2.38 + n * 0.64, -s * Math.PI / 2, -0.02); P.k = i; P.set(POSE.sit(0, i), 1); P.setMood('worry'); this.scene.add(P.root); return P; });
  }
  // Things from the other games: an advert, a bat that somebody has hung on the wall, and a poster for a fencing club
  nethersea() {
    this.ad = boardTex(256, 160, () => {}); this.advert(serveLast() === 'let' ? 'THE NEW OWNER' : 'MARJORIE'); this.panel(this.ad, 2.72, 1.86, BZ - 0.06, 0.88, 0.55, 0, { glow: 0x141210 });
    this.panel(boardTex(160, 128, (x, W, H) => { x.fillStyle = '#d8c25a'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a2018'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '40px "Jersey 10"'; x.fillText('FENCING', W / 2, 26); x.font = '28px "Jersey 10"'; x.fillText('for children', W / 2, 54); x.fillText('Thursdays', W / 2, 80); x.fillText('Ask for Sam', W / 2, 106); }), 2.72, 1.33, BZ - 0.06, 0.5, 0.4, 0, { glow: 0x141210 });
    const g = new THREE.Group(), rub = mat(this.env, { tint: 0x9a2a2a, vc: false }), wd = mat(this.env, { map: T.wood(), vc: false }), blade = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.02, 18), rub), grip = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.13, 0.03), wd), tape = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.034), mat(this.env, { tint: 0xd8f03a, vc: false })); blade.rotation.x = Math.PI / 2; grip.position.y = -0.155; tape.position.y = -0.2; g.add(blade, grip, tape); g.position.set(-1.98, 1.62, BZ - 0.05); g.rotation.z = 0.5; this.scene.add(g);
  }
  before() { for (const g of this.eyes) g.visible = false; this.advert('GERALD'); this.shrine.visible = false; this.wick.visible = false; } // while Katie is still alive
  advert(who) { this.ad.redraw((x, W, H) => { x.fillStyle = '#e8e0c4'; x.fillRect(0, 0, W, H); x.fillStyle = '#23505a'; x.fillRect(0, 0, W, 78); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#f4eed8'; x.font = '46px "Jersey 10"'; x.fillText('PRUITT\u2019S', W / 2, 24); x.font = '38px "Jersey 10"'; x.fillText('CONSERVATORIES', W / 2, 58); x.fillStyle = '#2a2420'; x.font = '32px "Jersey 10"'; x.fillText('Ask for', W / 2, 98); x.font = '42px "Jersey 10"'; x.fillText(who, W / 2, 132); x.strokeStyle = '#2a1c14'; x.lineWidth = 8; x.strokeRect(0, 0, W, H); }); }
  // Lying on the bar, the right way up for whoever is standing at it
  newspaper(head) {
    const t = boardTex(256, 320, (x, W, H) => { x.fillStyle = '#d8d2bc'; x.fillRect(0, 0, W, H); x.fillStyle = '#1c1a18'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '30px "Jersey 10"'; x.fillText('THE MOOR POST', W / 2, 20); x.fillRect(10, 38, W - 20, 3); x.font = '40px "Jersey 10"'; head.forEach((l, i) => x.fillText(l, W / 2, 66 + i * 38)); x.fillStyle = 'rgba(28,26,24,.55)'; for (let c = 0; c < 2; c++) for (let i = 0; i < 13; i++) if (c || i > 7) x.fillRect(14 + c * 118, 176 + i * 11, 106 - (i * 37 % 30), 4); x.fillStyle = '#6a6c66'; x.fillRect(14, 174, 106, 82); x.fillStyle = '#c8c6b6'; x.fillRect(14, 216, 106, 4); x.strokeStyle = '#c01c24'; x.lineWidth = 4; x.beginPath(); x.ellipse(180, 233, 52, 12, -0.06, 0, 7); x.stroke(); }), m = this.panel(t, 2.5, 1.137, 0.05, 0.36, 0.45, 0, { glow: 0x26241e }); m.rotation.set(-Math.PI / 2, -Math.PI / 2, 0, 'YXZ'); this.paper = m.position; const l = this.env.light(2.2, 1.7, 0.05, 0xffe0b0, 0.7, 1.4); return l;
  }
  // A table tennis ball, balanced on top of the board, just above the 20
  rest() { if (!this.ball) { this.ball = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), mat(this.env, { tint: 0xf0e8a0, glow: 0x3a3810, vc: false })); this.scene.add(this.ball); } this.ball.position.set(0, BY + R.edge + 0.026, BZ + 0.02); this.ball.visible = true; this.fallen = null; }
  knock(p) { const b = this.ball; if (!b || this.fallen || Math.hypot(p.x - b.position.x, p.y - b.position.y) > 0.045) return false; this.fallen = { x: (Math.random() - 0.5) * 0.8, y: 1.2, z: 1.3 }; return true; }
  panel(tex, x, y, z, w, h, ry = 0, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(this.env, { map: tex, vc: false, ...o })); m.position.set(x, y, z); m.rotation.y = ry; this.scene.add(m); return m; }
  score(a, b) { const k = JSON.stringify([a, b]); if (k === this.sk) return; this.sk = k; this.slate.redraw((x, W, H) => { x.fillStyle = '#20262a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ece8da'; x.font = '30px "Jersey 10"'; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillText(`${TARGET} to zero`, 14, 34); [a, b].forEach((r, i) => { const y = 84 + i * 50; x.textAlign = 'left'; x.fillText(r[0], 14, y); x.textAlign = 'right'; x.fillText(r[2], 178, y); x.strokeStyle = '#d8f03a'; x.lineWidth = 4; for (let n = 0; n < r[1]; n++) { x.beginPath(); x.moveTo(104 + n * 9, y - 18); x.lineTo(102 + n * 9, y); x.stroke(); } }); }); }
  // Katie, a year ago, in a frame with a candle under it
  photo() {
    const g = this.shrine = new THREE.Group(); this.scene.add(g); g.add(photo(this.panel(null, -1.42, 1.62, BZ - 0.052, 0.3, 0.385, 0, { glow: 0x1c140c }), CAST.Katie.look, { w: 120, h: 154, back: 0xb88848, up: 0x8a7860, down: 0x86705a, sun: 0x8a6a44, turn: -0.16, eye: [0, 1.55, 1.5], at: [0, 1.5, 0], fov: 24 })); const B = new Builder(g); B.box(mat(this.env, { map: T.wood() }), -1.42, 1.4075, BZ - 0.072, 0.35, 0.425, 0.016, { col: [0.4, 0.28, 0.2] }); B.box(mat(this.env, { map: T.wood() }), -1.42, 1.3, BZ + 0.0, 0.42, 0.03, 0.16, { col: [0.62, 0.42, 0.3] }); B.box(mat(this.env, { tint: 0xe8e0cc, glow: 0x201c14 }), -1.42, 1.33, BZ + 0.02, 0.035, 0.09, 0.035); B.done(); this.wick = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.11), mat(this.env, { map: T.glow(), unlit: true, alpha: true, add: true, vc: false, tint: 0xffc060, fog: 0 })); this.wick.position.set(-1.42, 1.46, BZ + 0.05); this.scene.add(this.wick);
  }
  cloths(n) { // tablecloths, and what is under them
    if (n > 1) { const g = new THREE.Group(), b = new Builder(g), c = mat(this.env, { map: T.cloth(), tint: 0x9a5a30 }); b.box(c, 0, 0, 0, 0.42, 0.3, 0.16); b.box(c, 0, 0.17, 0.085, 0.44, 0.15, 0.02, { col: [0.7, 0.7, 0.7] }); b.box(mat(this.env, { tint: 0xe8e2d0 }), 0.08, 0.27, 0, 0.2, 0.09, 0.02); b.done(); g.position.set(-0.1, 0, 2.02); g.rotation.y = Math.PI + 0.3; this.scene.add(g); } // Len's postbag
    const cl = mat(this.env, { map: T.linen(), vc: false, tint: 0xd8d2c4 }), sh = mat(this.env, { tint: 0x2a2420, vc: false }), lump = (x, y, z, a, b, c, m = cl) => { const q = new THREE.Mesh(new THREE.SphereGeometry(1, 9, 6), m); q.position.set(x, y, z); q.scale.set(a, b, c); this.scene.add(q); return q; };
    for (let i = 0; i < n; i++) { const x = -0.8 + i * 0.59 + (i % 2) * 0.05, z = 3.05 + (i % 3) * 0.06; lump(x, 0.04, z, 0.27, 0.21, 0.8); lump(x, 0.1, z - 0.66, 0.13, 0.15, 0.16); for (const s of [-1, 1]) lump(x + s * 0.08, 0.07, z + 0.86, 0.05, 0.09, 0.07, sh); if (!blood.k) continue; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), mat(this.env, { map: T.splat(i % 4), alpha: true, vc: false, offset: 6, glow: 0x1c0202 })); p.position.set(x, 0.262, z - 0.6); p.rotation.set(-Math.PI / 2, 0, i * 1.7); p.renderOrder = 2; this.scene.add(p); }
  }
  // The snow brings the line down: one lamp, badly wired, and the fire
  cut(on = true) { this.dark = on; for (const l of this.env.lights) if (l !== this.fire && l !== this.lamp) l.on = on ? 0.1 : 1; }
  // A chalk circle on the cork
  chalk(c) { this.ring.visible = !!c; if (c) { this.ring.position.set(c.x, c.y, BZ + 0.006); this.ring.scale.setScalar(c.r); } }
  // What you would walk into. The dead are in front of the door, with a gap to get past them
  walls(bodies = 0) { const X = 3.5; return [[-X - 1, BZ - 1, X + 1, BZ + 0.02], [-X - 1, 4.2, X + 1, 5.2], [-X - 1, BZ - 1, -X, 5.2], [X, BZ - 1, X + 1, 5.2], [2.28, -0.38, X, 3.4], [-X, 0.3, -2.86, 2.1], ...[-1, 1].flatMap(s => [[s * 1.98 - 0.26, -2.38, s * 1.98 + 0.26, -1.06], [s * 2.6 - 0.24, -2.72, s * 2.6 + 0.24, -0.72]]), ...(bodies ? [[-1.12, 2.15, -0.8 + (bodies - 1) * 0.59 + 0.3, 4.05]] : [])].map(([x0, z0, x1, z1]) => ({ x0, z0, x1, z1 })); }
  // Where the head of each of them is
  lying(i) { return [-0.8 + i * 0.59 + (i % 2) * 0.05, 0.3, 2.45 + (i % 3) * 0.06]; }
  mood(m, pose = 'sit') { for (const P of this.crowd) { if (P.fall) continue; P.setMood(m); P.want = m; P.pz = Math.random() < 0.6 ? pose : 'sit'; } }
  update(dt, cam) {
    if (this.fallen) { const v = this.fallen, b = this.ball.position; v.y -= 9.8 * dt; b.x += v.x * dt; b.y += v.y * dt; b.z += v.z * dt; if (b.y < 0.03) { b.y = 0.03; if (Math.abs(v.y) > 0.5) audio.bounce({ on: 'floor', v: clamp(Math.abs(v.y) / 5) }); v.y = Math.abs(v.y) * 0.78; v.x *= 0.8; v.z *= 0.8; } }
    for (const g of this.eyes) g.led.visible = this.t % 1.6 < 1.2; this.t += dt; const f = Math.sin(this.t * 11) * 0.08 + Math.sin(this.t * 17.3) * 0.07; this.fire.power = 1.6 + f * 2; this.flames.forEach((m, i) => { m.scale.set(1 + f, 0.8 + 0.4 * Math.abs(Math.sin(this.t * (5 + i) + i)), 1); }); this.bulbs.forEach((m, i) => { m.visible = !this.dark && (this.t * 0.7 + i * 0.25) % 1 < 0.8; }); this.wick.scale.set(1, 1 + f * 2, 1); if (this.dark) { this.dip = (this.dip ?? 3) - dt; if (this.dip < -0.35) this.dip = 1.6 + Math.random() * 3.4; this.lamp.on = this.dip < 0 ? 0.24 : 0.74 + f; this.fire.power += 0.5; }
    for (const P of this.crowd) { if (P.fall) continue; P.t += dt; P.live(dt); P.set((POSE[P.pz] || POSE.sit)(P.t, P.k), 0.08); if (P.pz !== 'headhands') P.lookAt(P.gaze || this.watch, 1); } this.gore.update(dt, cam); this.env.sync();
  }
  dispose() { for (const P of this.crowd) P.dispose(); dispose(this.scene); }
}
