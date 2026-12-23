// The Assembly Hall. Eight tables, then four, then two, then one. Everybody plays at once.
import { THREE, Env, mat, color, YELLOW, clamp, lerp, smooth } from '../../../engine/gfx/core.js';
import { Builder } from '../../../engine/gfx/build.js';
import { T, rnd, srand, boardTex, canvas, toTex, speckle, signTex } from '../../../engine/gfx/textures.js';
import { letter } from '../../../engine/gfx/lettering.js';
import { Person, POSE, stroke, mixPose, walkPose, fall, falling, still, legs } from '../../../engine/gfx/person.js';
import { makeGun } from '../../../engine/gfx/gun.js';
import { Gore } from '../../../engine/gfx/gore.js';
import { Watchers } from '../../../engine/gfx/watchers.js';
import { TB } from '../pong/physics.js';
import { CAST, gone } from '../story/cast.js';
import { audio } from '../../../engine/audio/audio.js';
import { drawing } from '../../../engine/gfx/drawing.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
let topTex; const tableTop = () => topTex ||= (() => { const [c, x] = canvas(256, 460); srand(12); x.fillStyle = '#28504c'; x.fillRect(0, 0, 256, 460); for (let i = 0; i < 40; i++) { const a = rnd(256), b = rnd(460), r = rnd(20, 90), g = x.createRadialGradient(a, b, 0, a, b, r), q = rnd() < 0.6 ? '12,26,26' : '150,170,150'; g.addColorStop(0, `rgba(${q},.12)`); g.addColorStop(1, `rgba(${q},0)`); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); } x.strokeStyle = 'rgba(200,214,200,.09)'; for (let i = 0; i < 50; i++) { const a = rnd(256), b = rnd(460); x.beginPath(); x.moveTo(a, b); x.lineTo(a + rnd(-14, 14), b + rnd(-40, 40)); x.stroke(); } x.fillStyle = '#dcd9cb'; for (const q of [[0, 0, 5, 460], [251, 0, 5, 460], [0, 0, 256, 5], [0, 455, 256, 5], [126.5, 0, 2.6, 460]]) x.fillRect(...q); speckle(x, 256, 460, 9); const t = toTex(c, { linear: true, repeat: false }); t.keep = true; return t; })();
export function addTable(B, env, x, z, { old = false } = {}) {
  const top = mat(env, { map: tableTop(), tint: old ? 0xb8b0a0 : 0xffffff }), w = mat(env, { map: T.wood() }), m = mat(env, { map: T.metal() }), net = mat(env, { map: T.mesh(), mesh: true, double: true }), tape = mat(env, { map: T.chalk(), double: true }), H = TB.HL, W = TB.HW, Y = TB.Y;
  B.floor(top, x - W, z - H, x + W, z + H, Y, { sub: 0.4 }); B.box(w, x, Y - 0.055, z, W * 2 - 0.01, 0.05, H * 2 - 0.01, { col: [0.35, 0.42, 0.4], sub: 0.8, open: true }); for (const a of [-1, 1]) for (const b of [-1, 1]) { B.box(w, x + a * (W - 0.12), 0, z + b * (H - 0.22), 0.07, Y - 0.05, 0.07, { col: [0.5, 0.45, 0.4] }); } for (const b of [-1, 1]) B.box(w, x, 0.3, z + b * (H - 0.22), W * 2 - 0.3, 0.05, 0.04, { col: [0.45, 0.4, 0.36] });
  const N = W + 0.15, T0 = Y + TB.NET; B.quad(net, [x - N, Y + 0.004, z], [x + N, Y + 0.004, z], [x + N, T0 - 0.012, z], [x - N, T0 - 0.012, z], { u: 26, v: 2 }); for (const s of [1, -1]) B.quad(tape, [x - N, T0 - 0.018, z + 0.003 * s], [x + N, T0 - 0.018, z + 0.003 * s], [x + N, T0 + 0.004, z + 0.003 * s], [x - N, T0 + 0.004, z + 0.003 * s]); for (const s of [-1, 1]) { B.box(m, x + s * N, Y - 0.05, z, 0.03, TB.NET + 0.06, 0.04, { col: [0.6, 0.62, 0.62] }); }
}

// Somebody in a blazer, with a job to do.
export class Steward {
  constructor(H, id, x, z, ry) { this.H = H; this.P = new Person(H.env, CAST[id].look, { racket: false }); this.gun = makeGun(H.env); this.gun.g.position.set(0, -0.055, 0.004); this.P.j.haR.add(this.gun.g); this.home = { x, z, ry }; this.P.at(x, z, ry); this.P.set(POSE.guard(0), 1); this.P.setMood('stern'); H.group.add(this.P.root); this.k = 0; this.path = null; }
  // Where to stand so that the gun ends at a head, coming from direction `from` (radians, the way they face)
  spot(head, yaw) { const f = [Math.sin(yaw), Math.cos(yaw)], r = [-Math.cos(yaw), Math.sin(yaw)]; return { x: head.x - f[0] * 1.05 - r[0] * 0.2, z: head.z - f[1] * 1.05 - r[1] * 0.2, ry: yaw }; }
  go(x, z, ry, speed = 1.15) { return new Promise(res => { this.path = { x, z, ry, speed, res }; }); }
  aim(head) { this.head = head; }
  update(dt, t) {
    const P = this.P, r = P.root; P.t += dt; if (this.path) { const p = this.path, dx = p.x - r.position.x, dz = p.z - r.position.z, d = Math.hypot(dx, dz); if (d < 0.06) { let a = p.ry - r.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); r.rotation.y += clamp(a, -dt * 6, dt * 6); P.set(POSE.guard(P.t), 0.2); if (Math.abs(a) < 0.03) { this.path = null; p.res(); } } else { const m = Math.min(d, p.speed * dt); r.position.x += dx / d * m; r.position.z += dz / d * m; let a = Math.atan2(dx, dz) - r.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); r.rotation.y += clamp(a, -dt * 7, dt * 7); walkPose(P, dt, p.speed); this.st = (this.st || 0) + m; if (this.st > 0.62) { this.st = 0; const c = this.H.ear || r.position; audio.step('wood', 0.75 * clamp(1.3 - Math.hypot(r.position.x - c.x, r.position.z - c.z) * 0.12), clamp((r.position.x - c.x) / 4, -0.8, 0.8)); } } return; }
    this.k += ((this.head ? 1 : 0) - this.k) * Math.min(1, dt * 5); let pose = POSE.guard(P.t); if (this.head) { const s = V3(r.position.x - Math.cos(r.rotation.y) * 0.2, r.position.y + 1.41, r.position.z + Math.sin(r.rotation.y) * 0.2), d = Math.hypot(this.head.x - s.x, this.head.z - s.z), e = Math.atan2(this.head.y - s.y - 0.02, d); this.last = { ...POSE.aim(), spine: [0, 0, 0], shR: [-1.57 - e, 0, 0], elR: [0, 0, 0] }; } if (this.last && this.k > 0.01) pose = mixPose(pose, this.last, smooth(this.k)); if (this.kick > 0) { this.kick -= dt; pose = { ...pose, shR: [pose.shR[0] - Math.max(0, this.kick) * 2.2, pose.shR[1], pose.shR[2]], elR: [-Math.max(0, this.kick) * 1.4, 0, 0] }; } P.set(pose, 0.35);
    if (this.fl > 0) { this.fl -= dt; this.gun.flash.visible = this.fl > 0; this.gun.flash.rotation.y += 1; }
    P.lookAt(this.head || this.look || { x: r.position.x + Math.sin(r.rotation.y) * 4, y: 1.5, z: r.position.z + Math.cos(r.rotation.y) * 4 }, 1); void t;
  }
  muzzle() { this.gun.g.updateWorldMatrix(true, false); return this.gun.muzzle(V3()); }
  fire() { this.fl = 0.07; this.gun.flash.visible = true; this.kick = 0.3; const m = this.muzzle(); this.H.flash(m); return m; }
}

// Another table, another two people. A match you only half see.
class Side {
  constructor(H, x, z, near, far, steward) {
    this.H = H; this.x = x; this.z = z; this.st = steward; this.ids = [near, far]; this.P = [near, far].map((id, i) => { const P = new Person(H.env, CAST[id].look); P.id = id; P.at(x, z + (i ? -1.95 : 1.95), i ? 0 : Math.PI); P.set(POSE.ready(0), 1); H.group.add(P.root); return P; }); this.ball = new THREE.Mesh(H.ballGeo, H.ballMat); this.ball.scale.setScalar(0.026); H.group.add(this.ball);
    this.k = 1; this.who = 0; this.a = [0, 0]; this.d = 0.6; this.on = true; this.wait = rnd(0.2, 1.4); this.n = 0; this.pose = [null, null]; this.sw = [9, 9]; this.t = rnd(9); this.mood = ['calm', 'calm'];
  }
  pan() { const c = this.H.ear || { x: 0, z: 2.5 }; return [clamp((this.x - c.x) / 5, -0.8, 0.8), clamp(Math.hypot(this.x - c.x, this.z - c.z) / 11, 0.35, 0.95)]; }
  update(dt) {
    this.t += dt; const [pan, dist] = this.pan();
    if (this.on) { if (this.wait > 0) { this.wait -= dt; this.ball.visible = false; } else { this.ball.visible = true; this.k += dt / this.d; if (this.k >= 1) { if (this.n > 2 && Math.random() < 0.13) { this.n = 0; this.wait = 1.3 + Math.random(); this.k = 1; } else { this.n++; this.k = 0; this.d = 0.46 + Math.random() * 0.18; this.a = [this.a[1], (Math.random() * 2 - 1) * 0.55]; this.sw[this.who] = 0; this.who ^= 1; audio.hit({ pan, dist, power: 0.3 }); this.bn = false; } } const s = this.who ? 1 : -1, k = this.k, p = 0.68; if (k > p && !this.bn) { this.bn = true; audio.bounce({ pan, dist, v: 0.3 }); } this.ball.position.set(this.x + lerp(this.a[0], this.a[1], k), k < p ? 0.98 - 0.2 * (k / p) ** 2 + 0.32 * (k / p) * (1 - k / p) : 0.78 + 0.22 * Math.sin((k - p) / (1 - p) * 1.75), this.z + s * lerp(1.62, -1.62, k)); } } else this.ball.visible = false;
    this.P.forEach((P, i) => { if (P.fall) { if (falling(P, dt)) this.down(P); return; } P.live(dt); P.t += dt; if (P.gone) return; const tx = this.on ? this.a[this.who === i ? 0 : 1] * (i ? 1 : 1) : 0, r = P.root.position; if (!this.pose[i]) { const x = this.x + (this.who === i ? this.a[1] : tx * 0.3) * 0.8, v = clamp((x - r.x) * 5, -2, 2); r.x += v * dt; this.sw[i] += dt; let q = POSE.ready(P.t); const s = this.sw[i]; if (Math.abs(v) > 0.5) q = { ...q, ...legs(P.t * 9, 0, v, 0.08) }; if (s < 0.3) q = { ...q, ...stroke('drive', i % 2 === 0, smooth(s / 0.2)) }; else if (this.who === i && this.k > 0.5) q = { ...q, ...stroke('drive', i % 2 === 0, -1) }; P.set(q, 0.3); P.lookAt(this.ball.position, 1); } else { P.set(this.pose[i](P.t), 0.12); if (P.look3) P.lookAt(P.look3, 1); } });
  }
  react(i, pose, mood) { this.pose[i] = pose ? POSE[pose] : null; this.P[i].setMood(mood); }
  down(P) { const h = P.head.getWorldPosition(V3()); audio.thud(...this.pan()); this.H.gore.pool(h.x, 0, h.z, 1.1, 12); }
  // Somebody over there has lost a game. n: rounds in the gun. bang: whether it matters.
  async gun(i, bang, game, { quick = false } = {}) {
    if (this.over) return; this.on = false; const P = this.P[i], O = this.P[1 - i], S = this.st, [pan, dist] = this.pan(), w = s => game.wait(s); this.react(i, quick ? 'stand' : 'beg', quick ? 'smile' : 'plead'); this.react(1 - i, 'stand', quick ? 'calm' : 'worry'); const head = () => P.head.getWorldPosition(V3()); if (!quick) for (let k = 0; k < 3; k++) game.wait(k * 0.9).then(() => audio.sob(CAST[P.id].voice || 190, { pan, dist: dist * 0.8 }));
    const side = S.P.root.position.x < P.root.position.x ? 1 : -1, yaw = side * Math.PI / 2, s = S.spot(head(), yaw); P.look3 = null; await S.go(s.x, s.z, s.ry, 1.7); S.aim(head()); await w(quick ? 0.45 : 1.1); audio.cock(pan); await w(quick ? 0.35 : 0.8);
    if (bang) { this.over = true; this.kill(i, side); this.react(1 - i, 'cover', 'scream'); await w(1.6); } else { audio.click(pan); this.react(i, 'laugh', 'cry'); await w(1.4); } S.aim(null); await S.go(S.home.x, S.home.z, S.home.ry, 1.1); if (!bang) { this.react(0, null, 'fear'); this.react(1, null, 'fear'); this.wait = 0.8; this.k = 1; this.on = true; } else this.react(1 - i, 'cover', 'cry');
  }
  kill(i, side) { this.H.watchers.shock(); const P = this.P[i], [pan, dist] = this.pan(), S = this.st; S.fire(); audio.shot({ pan, dist: dist * 0.35 }); audio.splat(pan, 0.8); const h = P.head.getWorldPosition(V3()), toward = P.root.rotation.y ? side : -side; P.shoot(toward > 0 ? 'L' : 'R'); this.H.gore.shot(h, { x: side, y: 0.12, z: 0.05 }); this.H.gore.jet(() => P.head.getWorldPosition(V3()), 1.6, { x: side * 0.8, y: 0.3, z: 0 }); this.P[1 - i].stain(0.7); fall(P, side > 0 === (P.root.rotation.y === 0) ? 'left' : 'right'); }
}

// Who sits at the other tables, by round. [x, z, near, far, steward index]
export const LAYOUT = [
  [[-3.5, 0, 'billie', 'fenwick', 1], [3.5, 0, 'abendroth', 'kitts', 2], [0, -5.3, 'varga', 'oyelaran', 3], [-3.7, -5.3, 'moss', 'lindgren', 3], [3.7, -5.3, 'szabo', 'pelletier', 4], [-7.2, -1.6, 'osei', 'duarte', 1], [7.2, -1.6, 'takeda', 'rourke', 2]],
  [[-3.5, 0, 'billie', 'osei', 1], [3.5, 0, 'moss', 'abendroth', 2], [0, -5.3, 'takeda', 'szabo', 3]],
  [[-3.5, 0, 'billie', 'takeda', 1]],
  [],
];
export class Hall {
  constructor(round, o = {}) {
    this.round = round; this.sign = o.sign; const g = this.group = this.scene = new THREE.Scene(), env = this.env = new Env({ up: [0x6e7476, 0x666c70, 0x62666e, 0x6a6e70][round], down: [0x4c4c4a, 0x484848, 0x434346, 0x484848][round], fog: 0x12171a, near: 9, far: 30 }); g.background = env.u.uFog.value; this.B = new Builder(g); this.t = 0;
    this.grade = { sat: 0.72, shadow: [0.0, 0.012, 0.018], high: [1.05, 1.02, 0.95], vig: 0.75, grain: 0.05 }; this.beds = { buzz: 0.18, rain: [0.14, 0.2, 0.3, 0.08][round] }; this.space = 'hall'; this.lamps = []; this.ballGeo = new THREE.IcosahedronGeometry(1, 1); this.ballMat = mat(env, { unlit: true, vc: false, tint: YELLOW, fog: 0.2 });
    this.build(); const flats = [{ y: TB.Y, x0: -TB.HW, x1: TB.HW, z0: -TB.HL, z1: TB.HL }, ...LAYOUT[round].map(([x, z]) => ({ y: TB.Y, x0: x - TB.HW, x1: x + TB.HW, z0: z - TB.HL, z1: z + TB.HL })), { y: 0.8, x0: -9.5, x1: 9.5, z0: -13, z1: -9.4 }];
    this.gore = new Gore(env, g, flats, o.gore ?? 1); this.stewards = [new Steward(this, 'steward1', 2.0, -0.5, -Math.PI / 2)]; const need = Math.max(-1, ...LAYOUT[round].map(l => l[4])); for (let i = 1; i <= need; i++) this.stewards.push(new Steward(this, ['', 'steward2', 'steward3', 'steward2', 'steward3'][i], ...[0, [-5.3, -0.4, 1.57], [5.3, -0.4, -1.57], [-1.9, -5.6, 1.57], [1.9, -5.6, 1.57]][i]));
    this.sides = LAYOUT[round].map(([x, z, a, b, s]) => new Side(this, x, z, a, b, this.stewards[s])); this.seat(gone(round)); this.old(gone(round).length); this.B.done(); this.fx = env.light(0, -9, 0, 0xffe0a0, 0, 7);
  }
  // The people who pay to watch: a window above the stage. They are there in every round, having their dinner
  upstairs() { const G = new THREE.Group(), B = new Builder(G), W = this.watchers = new Watchers({ B, M: this.M, scene: G, env: this.env }, { y: 0, z: 0 }); B.done(); G.scale.setScalar(0.72); G.position.set(0, 3.98, -9.5); this.scene.add(G); W.group = G; W.mesh.material.uniforms.uTint.value.set(0xb8a888); }
  build() {
    const { B, env, group: g } = this, X = 9.6, Z0 = -9.4, Z1 = 6.5, h = 4.9, M = this.M = new Proxy({}, { get: (t, k) => t[k] ||= mat(env, { map: T[k]() }) }), o = (l, y) => ({ u: l / 2, v: y / 2, sub: 1.6 });
    B.floor(M.boards, -X, Z0, X, Z1, 0, { u: 9, v: 8, sub: 0.9 }); B.ceil(M.ceiling, -X, -13, X, Z1, h, { u: 14, v: 15, sub: 2, col: [0.5, 0.55, 0.55] }); for (let z = -8; z < 6; z += 3.5) B.box(M.wood, 0, h - 0.3, z, X * 2, 0.3, 0.22, { col: [0.4, 0.4, 0.38], scale: 1.5, sub: 2 });
    for (const [a, b, c, d, l] of [[X, Z1, -X, Z1, X * 2], [-X, Z1, -X, -13, 19.5], [X, -13, X, Z1, 19.5], [-X, -13, X, -13, X * 2]]) { B.wall(M.dado, a, b, c, d, 0, 1.5, o(l, 1.5)); B.wall(M.plaster, a, b, c, d, 1.5, h, { ...o(l, h - 1.5), col: [0.82, 0.86, 0.84] }); } B.box(M.wood, 0, 1.48, -12.97, X * 2, 0.07, 0.05, { col: [0.5, 0.42, 0.38] });
    for (const s of [-1, 1]) for (const z of [-6.8, -2.6, 1.6]) { const x = s * (X - 0.02), w = 1.3, a = s > 0 ? z - w / 2 : z + w / 2, b = s > 0 ? z + w / 2 : z - w / 2; B.wall(M.windowNight, x, a, x, b, 1.9, 4.2, { u: 1, v: 2 }); B.box(M.wood, x, 1.84, z, 0.14, 0.07, w + 0.2, { col: [0.7, 0.68, 0.62] }); } // tall windows
    for (const s of [-1, 1]) { B.wall(M.door, 0.02 + (s > 0 ? 1.1 : 0), Z1 - 0.02, 0.02 + (s > 0 ? 0 : -1.1), Z1 - 0.02, 0, 2.3); }
    B.box(M.boards, 0, 0, -11.2, X * 2, 0.8, 3.6, { scale: 2, sub: 1.6, col: [0.9, 0.85, 0.8] }); const cu = mat(env, { map: T.curtain(), double: true }); for (const s of [-1, 1]) B.quad(cu, [s * X, 0.8, -9.7], [s * 5.6, 0.8, -9.8], [s * 5.9, h, -9.7], [s * X, h, -9.7], { u: 2, v: 1, sub: 1 }); B.wall(cu, -X, -12.9, X, -12.9, 0.8, h, { u: 9, v: 1, sub: 1.6, col: [0.6, 0.62, 0.62] }); B.quad(cu, [-X, 4.1, -9.6], [X, 4.1, -9.6], [X, h, -9.6], [-X, h, -9.6], { u: 9, v: 0.4, sub: 1.6 });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 0.62), mat(env, { map: signTex(this.sign || 'NETHERSEA INVITATIONAL', { w: 512, h: 50, size: 22, weight: 3.2, border: false, bg: '#1b2c2a' }), vc: false })); sign.position.set(0, 2.86, -9.55); this.upstairs(); g.add(sign);
    this.board = boardTex(256, 104, () => {}); const bd = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.06), mat(env, { map: this.board, vc: false, glow: 0x3c3c36 })); bd.position.set(-4.35, 3.1, -9.52); g.add(bd); B.box(M.wood, -4.35, 2.5, -9.6, 2.75, 1.2, 0.06, { col: [0.4, 0.42, 0.4] });
    for (const [x, z] of [[0, 0], ...LAYOUT[this.round]]) { addTable(B, env, x, z); this.lamp(x, z, x === 0 && z === 0); B.quad(mat(env, { map: T.grate(), offset: 2 }), [x - 0.22, 0.004, z - 1.98], [x + 0.22, 0.004, z - 1.98], [x + 0.22, 0.004, z - 2.42], [x - 0.22, 0.004, z - 2.42]); }
    for (const [x, z] of [[-1.8, -2.6], [1.8, -2.6]]) B.box(M.baize, x, 0, z, 1.1, 0.62, 0.04, { col: [0.8, 0.9, 0.85], sub: 0.6 }); // surrounds
    // the umpire, and the tray
    const uh = [0.35, 0.7, 1.2, 2.1][this.round], ux = -1.75, w = M.wood, c = [0.5, 0.62, 0.58]; for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(w, ux + a * 0.24, 0, b * 0.24, 0.05, uh + 0.45, 0.05, { col: c }); B.box(w, ux, uh + 0.42, 0, 0.56, 0.05, 0.56, { col: c }); B.box(w, ux - 0.26, uh + 0.45, 0, 0.05, 0.6, 0.5, { col: c }); for (let y = 0.25; y < uh + 0.3; y += 0.3) B.box(w, ux + 0.25, y, 0, 0.04, 0.04, 0.5, { col: c });
    const u = this.umpire = new Person(env, CAST.umpire.look, { racket: false, shadow: false }); u.set(POSE.sit(0), 1); u.setMood('stern'); u.at(ux - 0.04, 0, Math.PI / 2, uh - 0.03); g.add(u.root);
    B.box(M.wood, 1.7, 0, 0.35, 0.5, 0.72, 0.36, { col: [0.55, 0.5, 0.46], sub: 0.5 }); B.box(M.linen, 1.7, 0.72, 0.35, 0.54, 0.012, 0.4); this.tray = V3(1.7, 0.74, 0.35);
  }
  lamp(x, z, mine) { const { B, env } = this, sh = mat(env, { tint: 0x2c4a40, double: true }), y = 2.55, bulb = mat(env, { unlit: true, tint: 0xfff0c8, fog: 0.1 }); for (const s of [-0.7, 0.7]) { B.quad(sh, [x - 0.3, y - 0.12, z + s + 0.3], [x + 0.3, y - 0.12, z + s + 0.3], [x + 0.08, y + 0.08, z + s], [x - 0.08, y + 0.08, z + s]); B.quad(sh, [x + 0.3, y - 0.12, z + s - 0.3], [x - 0.3, y - 0.12, z + s - 0.3], [x - 0.08, y + 0.08, z + s], [x + 0.08, y + 0.08, z + s]); B.quad(sh, [x + 0.3, y - 0.12, z + s + 0.3], [x + 0.3, y - 0.12, z + s - 0.3], [x + 0.08, y + 0.08, z + s], [x + 0.08, y + 0.08, z + s - 0.01]); B.quad(sh, [x - 0.3, y - 0.12, z + s - 0.3], [x - 0.3, y - 0.12, z + s + 0.3], [x - 0.08, y + 0.08, z + s - 0.01], [x - 0.08, y + 0.08, z + s]); B.box(bulb, x, y - 0.11, z + s, 0.14, 0.05, 0.14); B.box(sh, x, y + 0.08, z + s, 0.015, 2.1, 0.015); } if (mine) { this.key = [env.light(x, y - 0.1, z + 1.1, 0xfff0d2, 1.2, 5), env.light(x, y - 0.1, z - 1.2, 0xfff0d2, 1.5, 5)]; } else this.lamps.push(env.light(x, y - 0.1, z - 0.3, 0xfff0d2, 1.35, 4.8)); }
  dim(v) { for (const l of [...this.lamps]) l.on = v; this.env.sync(); }
  // Day comes in at the windows, and the floor is only a floor.
  morning() { const w = this.M.windowNight.uniforms, u = this.env.u; w.map.value = T.windowDay(); w.uGlow.value.setRGB(0.42, 0.42, 0.45); u.uFog.value.setRGB(0.34, 0.33, 0.36); u.uUp.value.setRGB(0.47, 0.45, 0.46); u.uDn.value.setRGB(0.32, 0.3, 0.28); this.power(1.1); this.gore.wash(); for (const s of [-1, 1]) for (const z of [-6.8, -2.6, 1.6]) this.env.light(s * 8.6, 2.9, z, 0xe8e2f0, 0.7, 6); this.env.light(2.4, 2.4, 3.8, 0xffecd0, 0.8, 5); }
  power(v) { this.env.u.uDim.value = v; }
  flash(p) { this.shocked?.(Math.hypot(p.x, p.z) < 3 ? 1 : 0.55); this.fx.pos.copy(p); this.fx.power = 3.4; this.fx.on = 1; this.ft = 0.09; this.env.sync(); }
  picture(x, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.125), mat(this.env, { map: drawing(), vc: false, glow: 0x303028, double: true })); m.position.set(x, TB.Y + 0.065, z); m.rotation.set(-0.25, 0.25, 0); this.scene.add(m); return m; }
  // The ones who have already lost. Somebody has sat them up.
  seat(ids) { const w = mat(this.env, { map: T.wood() }); this.dead = {}; ids.forEach((id, i) => { const row = i < 8 ? 0 : 1, n = row ? ids.length - 8 : Math.min(8, ids.length), k = row ? i - 8 : i, x = (k - (n - 1) / 2) * 0.92, z = row ? -11.7 : -10.4, y = 0.8 + row * 0.3; this.B.box(w, x, y, z - 0.03, 0.44, 0.44, 0.42, { col: [0.5, 0.46, 0.42] }); this.B.box(w, x, y + 0.44, z - 0.22, 0.42, 0.5, 0.04, { col: [0.5, 0.46, 0.42] }); const P = new Person(this.env, CAST[id].look, { racket: false, shadow: false }); P.at(x, z, 0, y - 0.02); P.shoot(i % 2 ? 'L' : 'R'); P.set({ ...POSE.slump(0, i), neck: [0, 0, 0] }, 1); const nk = POSE.slump(0, i).neck; P.j.neck.rotation.set(nk[0] * 0.6, nk[1], nk[2]); this.scene.add(P.root); this.dead[id] = still(P, this.scene); }); if (ids.length > 8) this.B.box(w, 0, 0.8, -11.8, 9, 0.3, 1.1, { col: [0.45, 0.42, 0.4], scale: 1 }); }
  // Whatever would not scrub out.
  old(n) { srand(n * 7 + 3); const G = this.gore; for (let i = 0; i < n; i++) { const [x, z] = i % 4 === 0 ? [0, -2.1] : i % 4 === 1 ? [-3.5, -2] : i % 4 === 2 ? [3.5, -2] : [0, -7.4]; for (let k = 0; k < 6; k++) G.stamp(x + rnd(-0.8, 0.8), 0, z + rnd(-0.7, 0.5), rnd(0.15, 0.6)); for (let k = 0; k < 7; k++) G.smear(x * (1 - k * 0.1), z - k * 0.42, rnd(-0.2, 0.2), 0.45); } if (n) { for (let k = 0; k < 5 + n; k++) G.stamp(rnd(-0.6, 0.6), TB.Y, rnd(-1.3, -0.3), rnd(0.04, 0.17), 3); } }
  show(rows, foot) { const k = JSON.stringify([rows, foot]); if (k === this.bk) return; this.bk = k; this.board.redraw((c, W, H) => { c.fillStyle = '#16211f'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8b8a7e'; c.lineWidth = 3; c.strokeRect(3, 3, W - 6, H - 6); rows.forEach((r, i) => { c.strokeStyle = r[3] ? '#d8f03a' : '#7c2226'; letter(c, r[0], 14, 16 + i * 32, 19, 2.6); c.strokeStyle = '#e6e1d1'; letter(c, String(r[1]), 196, 16 + i * 32, 19, 2.6, 'center'); letter(c, String(r[2]), 232, 16 + i * 32, 19, 2.6, 'center'); }); c.strokeStyle = '#97968c'; letter(c, foot, W / 2, 83, 9, 1.5, 'center'); }); }
  update(dt, cam) { this.t += dt; this.watchers?.update(dt); for (const s of this.sides) s.update(dt); for (const s of this.stewards) s.update(dt, this.t); if (this.udead) this.umpire.set({ ...POSE.slump(0, 1), neck: [-0.5, 0.1, -0.5] }, 0.25); else { this.umpire.set(POSE.sit(this.t), 0.2); this.umpire.live(dt); if (this.ulook) this.umpire.lookAt(this.ulook, 1); } if (this.ft > 0) { this.ft -= dt; this.fx.on = this.ft > 0 ? 1 : 0; this.env.sync(); } this.gore.update(dt, cam); }
  dispose() { this.umpire.dispose(); for (const s of this.stewards) s.P.dispose(); for (const s of this.sides) for (const P of s.P) P.dispose(); }
}
void color; void fall;
