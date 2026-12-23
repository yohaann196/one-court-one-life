// The Lamb. One room, a fire, snow against the windows, and a dartboard with a lamp over it.
import { THREE, dispose, Env, mat } from '../../engine/gfx/core.js';
import { Builder } from '../../engine/gfx/build.js';
import { T, srand, rnd, boardTex, signTex } from '../../engine/gfx/textures.js';
import { Person, POSE } from '../../engine/gfx/person.js';
import { Gore } from '../../engine/gfx/gore.js';
import { ORDER, R, TARGET } from './board.js';
import { REST } from './cast.js';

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

export class Pub {
  constructor(crowd = true) {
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
    this.bulbs = []; for (let i = 0; i < 24; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.024), mat(env, { unlit: true, vc: false, tint: [0xe03a30, 0xd8f03a, 0xf0b040, 0x60a0e0][i % 4], fog: 0 })); m.position.set(-3.3 + i * 0.287, 2.28 + Math.abs((i % 6) - 3) * 0.035, -2.08); this.scene.add(m); this.bulbs.push(m); }
    env.light(2.2, 2.1, 1.2, 0xffc880, 1.1, 4); env.light(-2.3, 2.0, -1.6, 0xffc080, 0.75, 3); env.light(2.3, 2.0, -1.6, 0xffc080, 0.75, 3); env.light(0, 2.2, OCHE + 0.6, 0xffd8a0, 1.0, 3.6); B.done(); this.gore = new Gore(env, this.scene, [], 1);
    this.crowd = crowd ? REST.map((look, i) => { const s = i < 3 ? -1 : 1, P = new Person(env, look, { racket: false }); P.at(s * 2.56, -2.38 + (i % 3) * 0.64, -s * Math.PI / 2, -0.02); P.k = i; P.set(POSE.sit(0, i), 1); P.setMood('worry'); this.scene.add(P.root); return P; }) : []; this.watch = new THREE.Vector3(0, 1.5, OCHE); this.score(['YOU', 0, TARGET], ['COLIN', 0, TARGET]);
  }
  panel(tex, x, y, z, w, h, ry = 0, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(this.env, { map: tex, vc: false, ...o })); m.position.set(x, y, z); m.rotation.y = ry; this.scene.add(m); return m; }
  score(a, b) { const k = JSON.stringify([a, b]); if (k === this.sk) return; this.sk = k; this.slate.redraw((x, W, H) => { x.fillStyle = '#20262a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ece8da'; x.font = '30px "Jersey 10"'; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.fillText(`${TARGET} to zero`, 14, 34); [a, b].forEach((r, i) => { const y = 84 + i * 50; x.textAlign = 'left'; x.fillText(r[0], 14, y); x.textAlign = 'right'; x.fillText(r[2], 178, y); x.strokeStyle = '#d8f03a'; x.lineWidth = 4; for (let n = 0; n < r[1]; n++) { x.beginPath(); x.moveTo(104 + n * 9, y - 18); x.lineTo(102 + n * 9, y); x.stroke(); } }); }); }
  // A chalk circle on the cork
  chalk(c) { this.ring.visible = !!c; if (c) { this.ring.position.set(c.x, c.y, BZ + 0.006); this.ring.scale.setScalar(c.r); } }
  mood(m, pose = 'sit') { for (const P of this.crowd) { P.setMood(m); P.want = m; P.pz = Math.random() < 0.6 ? pose : 'sit'; } }
  update(dt, cam) {
    this.t += dt; const f = Math.sin(this.t * 11) * 0.08 + Math.sin(this.t * 17.3) * 0.07; this.fire.power = 1.6 + f * 2; this.flames.forEach((m, i) => { m.scale.set(1 + f, 0.8 + 0.4 * Math.abs(Math.sin(this.t * (5 + i) + i)), 1); }); this.bulbs.forEach((m, i) => { m.visible = (this.t * 0.7 + i * 0.25) % 1 < 0.8; });
    for (const P of this.crowd) { P.t += dt; P.live(dt); P.set((POSE[P.pz] || POSE.sit)(P.t, P.k), 0.08); if (P.pz !== 'headhands') P.lookAt(this.watch, 1); } this.gore.update(dt, cam); this.env.sync();
  }
  dispose() { for (const P of this.crowd) P.dispose(); dispose(this.scene); }
}
