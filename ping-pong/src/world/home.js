// Before Nethersea: a garage, a school hall, a kitchen, a phone in the dark, and somebody's front door.
import { THREE, dispose, Env, mat, YELLOW } from '../../../engine/gfx/core.js';
import { Builder } from '../../../engine/gfx/build.js';
import { T, srand, rnd, boardTex, SERIF } from '../../../engine/gfx/textures.js';
import { Person, POSE } from '../../../engine/gfx/person.js';
import { Gore } from '../../../engine/gfx/gore.js';
import { addTable } from './hall.js';
import { MatchView } from './matchview.js';
import { TB } from '../pong/physics.js';
import { CAST } from '../story/cast.js';
import { audio } from '../../../engine/audio/audio.js';
import { ui } from '../../../engine/ui.js';

const LIGHT = { // up, down, fog; grade; what you can hear
  garage: [[0x7a6a58, 0x54483c, 0x2a2018], { sat: 0.95, shadow: [0.02, 0.01, 0], high: [1.08, 1.01, 0.88], vig: 0.7, grain: 0.04 }, { rain: 0.1, buzz: 0.05 }, 'room'],
  school: [[0x9a9a96, 0x6e6a62, 0x76767a], { sat: 0.9, shadow: [0.01, 0.01, 0.01], high: [1.04, 1.02, 0.96], vig: 0.6, grain: 0.04 }, { buzz: 0.06 }, 'hall'],
  kitchen: [[0x5e6066, 0x3e3c3c, 0x1c1e24], { sat: 0.65, shadow: [0, 0.006, 0.02], high: [1, 1, 1], vig: 0.8, grain: 0.05 }, { rain: 0.16, buzz: 0.06 }, 'room'],
  flat: [[0x4a4e5a, 0x343238, 0x14161e], { sat: 0.65, shadow: [0, 0.006, 0.025], high: [1, 1, 0.98], vig: 0.9, grain: 0.055 }, { rain: 0.14, buzz: 0.08 }, 'room'],
  phone: [[0x2c3242, 0x1c1e28, 0x0a0c12], { sat: 0.6, shadow: [0, 0.006, 0.03], high: [0.95, 1, 1.08], vig: 1, grain: 0.06 }, { rain: 0.2 }, 'room'],
  office: [[0x5a605d, 0x403e39, 0x141a1a], { sat: 0.7, shadow: [0, 0.014, 0.018], high: [1.05, 1.01, 0.9], vig: 0.9, grain: 0.055 }, { sea: 0.12, buzz: 0.1 }, 'room'],
  landing: [[0x7c7e86, 0x5a5858, 0x44464e], { sat: 0.75, shadow: [0.01, 0.01, 0.02], high: [1.04, 1, 0.97], vig: 0.8, grain: 0.045 }, { wind: 0.12 }, 'open'],
};
export class Home {
  constructor(kind, o = {}) {
    const [[up, down, fog], grade, beds, space] = LIGHT[kind]; this.kind = kind; this.o = o; this.scene = this.group = new THREE.Scene(); const env = this.env = new Env({ up, down, fog, near: 8, far: 30 }); this.scene.background = env.u.uFog.value; this.grade = grade; this.beds = beds; this.space = space; this.ballGeo = new THREE.IcosahedronGeometry(1, 1); this.stewards = []; this.sides = []; this.people = []; this.t = 0; srand(kind.length * 31 + 5);
    const B = this.B = new Builder(this.scene), M = new Proxy({}, { get: (t, k) => t[k] ||= mat(env, { map: T[k]() }) }); this[kind](B, M, env); B.done(); this.gore = new Gore(env, this.scene, [{ y: TB.Y, x0: -TB.HW, x1: TB.HW, z0: -TB.HL, z1: TB.HL }], 0);
  }
  panel(tex, x, y, z, w, h, ry = 0, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(this.env, { map: tex, vc: false, ...o })); m.position.set(x, y, z); m.rotation.y = ry; this.scene.add(m); return m; }
  shell(floor, low, high, x, z0, z1, h, { split = 0, tint = [1, 1, 1], ceil = 'ceiling' } = {}) {
    const { B, env } = this, M = k => mat(env, { map: T[k]() }), f = M(floor), a = M(low), b = M(high), o = (l, y) => ({ u: l / 2, v: y / 2, sub: 1, col: tint }), L = z1 - z0; B.floor(f, -x, z0, x, z1, 0, { u: x, v: L / 2, sub: 0.8 }); B.ceil(M(ceil), -x, z0, x, z1, h, { u: x, v: L / 2, sub: 1.2, col: [0.7, 0.7, 0.7] });
    for (const [p, q, r, s, l] of [[x, z1, -x, z1, x * 2], [-x, z1, -x, z0, L], [x, z0, x, z1, L], [-x, z0, x, z0, x * 2]]) { if (split) B.wall(a, p, q, r, s, 0, split, o(l, split)); B.wall(b, p, q, r, s, split, h, o(l, h - split)); }
  }
  bulb(x, y, z, power, range, tone = 0xffd8a0, h = 2.7) { const { B, env } = this; B.box(mat(env, { unlit: true, tint: 0xfff0c8, fog: 0.1 }), x, y, z, 0.09, 0.12, 0.09); B.box(mat(env, { tint: 0x222222 }), x, y + 0.12, z, 0.014, h - y - 0.12, 0.014); return env.light(x, y - 0.1, z, tone, power, range); }
  board(a, b) { return boardTex(192, 128, (c, W, H) => { c.fillStyle = '#26302e'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8e4d4'; c.font = `20px ${SERIF}`; c.fillText(a[0], 12, 36); c.fillText(b[0], 12, 84); c.strokeStyle = '#e8e4d4'; c.lineWidth = 2; for (const [n, y] of [[a[1], 22], [b[1], 70]]) for (let i = 0; i < n; i++) { const x = 100 + i * 5.5 + (i / 5 | 0) * 6; c.beginPath(); if (i % 5 === 4) { c.moveTo(x - 23, y + 14); c.lineTo(x - 2, y); } else { c.moveTo(x, y); c.lineTo(x + 1, y + 15); } c.stroke(); } }); }

  garage(B, M, env) {
    this.shell('concrete', 'brick', 'brick', 2.9, -4.1, 4.4, 2.7, { tint: [1.05, 0.86, 0.74], ceil: 'boards' }); addTable(B, env, 0, 0, { old: true }); this.key = [this.bulb(0, 2.0, 0.1, 1.7, 5.2)]; this.bulb(0, 2.2, -3, 0.9, 4);
    this.panel(this.board(['CHAMP', this.o.late ? 14 : 12], ['DANNY', this.o.late ? 5 : 3]), -1.75, 1.7, -4.07, 1.3, 0.86, 0, { glow: 0x1c1c1a }); B.box(M.wood, -1.75, 1.21, -4.04, 1.4, 0.05, 0.08);
    for (const y of [0.5, 1.15, 1.8]) B.box(M.wood, 1.7, y, -3.85, 1.7, 0.05, 0.42, { col: [0.8, 0.7, 0.6] }); for (const x of [0.88, 2.52]) B.box(M.wood, x, 0, -3.85, 0.06, 2.1, 0.42, { col: [0.7, 0.6, 0.5] }); for (let i = 0; i < 11; i++) { const y = [0.55, 1.2, 1.85][i % 3], w = rnd(0.16, 0.36); B.box(i % 2 ? M.metal : M.cloth, 1.1 + (i / 11) * 1.25, y, -3.85, w, rnd(0.14, 0.32), 0.26, { col: [[1.1, 0.5, 0.4], [0.5, 0.6, 0.8], [0.9, 0.8, 0.5], [0.5, 0.65, 0.5]][i % 4] }); }
    this.panel(T.door(), -2.87, 1.05, -2.6, 0.95, 2.1, Math.PI / 2); B.box(M.wood, 1.95, 0, -0.3, 0.36, 0.46, 0.36, { col: [0.7, 0.6, 0.5] }); // the way into the kitchen, and Dad's stool
    B.box(M.metal, -2.55, 0, 0.8, 0.5, 1.1, 1.1, { col: [1.1, 1.1, 1.15] }); B.box(M.cloth, 2.5, 0, 1.8, 0.55, 0.5, 0.8, { col: [0.5, 0.42, 0.34] }); this.panel(T.windowNight(), 2.87, 1.7, -1.6, 0.8, 0.8, -Math.PI / 2, { glow: 0x10131c });
  }
  school(B, M, env) {
    this.shell('boards', 'dado', 'plaster', 6.5, -8.5, 6, 5, { split: 1.4 }); addTable(B, env, 0, 0); for (const x of [-3.6, 3.6]) addTable(B, env, x, -3.6); this.key = [env.light(0, 3.2, 0.5, 0xfff4e0, 1.5, 7)]; env.light(-3.6, 3, -3.6, 0xfff4e0, 0.9, 6); env.light(3.6, 3, -3.6, 0xfff4e0, 0.9, 6);
    for (const s of [-1, 1]) for (const z of [-6, -2.5, 1, 4.5]) this.panel(T.windowDay(), s * 6.48, 3, z, 1.5, 2.4, -s * Math.PI / 2, { glow: 0x505058 }); this.panel(T.door(), -4.4, 1.15, -8.47, 1.5, 2.3); B.box(M.wood, 2.35, 0.4, -1.35, 0.4, 0.06, 2.2, { col: [1, 0.85, 0.65] }); for (const z of [-2.3, -0.4]) B.box(M.wood, 2.35, 0, z, 0.34, 0.4, 0.07, { col: [0.8, 0.7, 0.55] }); for (let i = 0; i < 9; i++) B.box(M.wood, 0.4 + i * 0.4, 0.4, -8.35, 0.05, 3.2, 0.05, { col: [1, 0.85, 0.65] }); for (let y = 0.6; y < 3.6; y += 0.36) B.box(M.wood, 2, y, -8.35, 3.3, 0.04, 0.04, { col: [1, 0.85, 0.65] });
  }
  kitchen(B, M, env) { this.room(B, M, env, 'lino', [1.05, 1, 0.85], true); this.panel(T.windowNight(), 0.2, 1.75, -2.47, 1.3, 1.0, 0, { glow: 0x141824 }); this.key = [this.bulb(0, 1.95, -0.4, 1.35, 4.6, 0xffe0b0, 2.5)]; for (const x of [-0.75, 0, 0.75]) B.box(M.chalk, x * 0.7, 0.77, -0.6 + Math.abs(x) * 0.2, 0.2, 0.014, 0.2, { col: [1, 1, 0.98] }); }
  flat(B, M, env) { this.room(B, M, env, 'carpet', [0.72, 0.74, 0.82], false); this.panel(T.windowNight(), 0.2, 1.75, -2.47, 1.3, 1.0, 0, { glow: 0x141824 }); this.key = [this.bulb(0.2, 1.95, -0.5, 1.0, 3.8, 0xffd9a8, 2.5)]; this.envelope(0.1, 0.775, -0.35); B.box(M.metal, 0.42, 0.77, -0.5, 0.07, 0.1, 0.07, { col: [0.9, 0.3, 0.3] }); }
  room(B, M, env, floor, tint, homely) {
    this.shell(floor, 'plaster', 'plaster', 2.4, -2.5, 2.8, 2.5, { tint }); B.box(M.wood, 0, 0.72, -0.5, 1.5, 0.05, 0.85, { col: [0.95, 0.8, 0.62], sub: 0.4 }); for (const a of [-0.66, 0.66]) for (const b of [-0.34, 0.34]) B.box(M.wood, a, 0, -0.5 + b, 0.06, 0.72, 0.06, { col: [0.8, 0.66, 0.5] }); for (const s of [-1, 1]) { B.box(M.wood, s * 1.0, 0.4, -0.55, 0.42, 0.04, 0.42, { col: [0.8, 0.66, 0.5] }); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(M.wood, s * 1.0 + a * 0.17, 0, -0.55 + b * 0.17, 0.04, 0.4, 0.04); }
    B.box(M.metal, -1.4, 0, -2.2, 1.9, 0.9, 0.55, { col: homely ? [1.4, 1.4, 1.3] : [0.8, 0.8, 0.85] }); B.box(M.wood, -1.4, 0.9, -2.2, 1.95, 0.04, 0.6, { col: [0.8, 0.7, 0.6] }); if (homely) { B.box(M.metal, -1.8, 0.94, -2.25, 0.2, 0.22, 0.2, { col: [1.5, 1.2, 0.8] }); B.box(M.wood, -1.4, 1.6, -2.3, 1.9, 0.6, 0.32, { col: [1, 0.85, 0.66] }); } this.panel(T.door(), 1.7, 1.05, -2.47, 0.95, 2.1); this.door = { x: 1.7, z: -2.3 };
  }
  phone(B, M, env) { this.shell('carpet', 'plaster', 'plaster', 2.4, -2.5, 2.8, 2.5, { tint: [0.7, 0.74, 0.86] }); this.panel(T.windowNight(), -0.7, 1.7, -2.47, 1.2, 1.4, 0, { glow: 0x1c2436 }); B.box(M.wood, 0.5, 0, -1.6, 0.7, 0.62, 0.6, { col: [0.6, 0.5, 0.42] }); B.box(M.metal, 0.5, 0.62, -1.5, 0.16, 0.02, 0.3, { col: [0.3, 0.3, 0.34] }); const s = this.screen = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.27), mat(env, { unlit: true, vc: false, tint: 0xbfd4ff, fog: 0 })); s.rotation.x = -Math.PI / 2; s.position.set(0.5, 0.645, -1.5); this.scene.add(s); this.key = [env.light(0.5, 0.95, -1.4, 0xa8c0ff, 1.5, 2.6)]; env.light(-0.7, 1.7, -1.9, 0x6878a8, 0.8, 3); }
  office(B, M, env) { this.shell('lino', 'dado', 'plaster', 2.4, -2.5, 2.8, 2.7, { split: 1.2 }); B.box(M.wood, 0, 0, -0.5, 1.6, 0.76, 0.75, { col: [0.6, 0.5, 0.42], sub: 0.4 }); this.key = [this.bulb(0, 1.95, -0.4, 1.4, 4.4, 0xffe2b4)]; const p = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), mat(env, { map: T.chalk(), vc: false, tint: 0xf0e6c8, glow: 0x1c1a12 })); p.rotation.x = -Math.PI / 2; p.position.set(0.05, 0.772, -0.35); this.scene.add(p); for (let i = 0; i < 5; i++) B.box(M.cloth, -0.5 + (i % 3) * 0.13, 0.76 + (i > 2 ? 0.05 : 0), -0.5, 0.11, 0.05, 0.2, { col: [0.6, 0.72, 0.6] }); this.panel(T.windowDay(), 1.2, 1.8, -2.47, 0.9, 1.3, 0, { glow: 0x50505c }); this.panel(T.door(), -1.4, 1.1, -2.47, 1, 2.2); }
  landing(B, M, env) { this.shell('concrete', 'brick', 'brick', 2.6, -1.4, 4, 2.9, { tint: [0.9, 0.84, 0.78], ceil: 'concrete' }); this.leaf = this.panel(T.door(), 0, 1.08, -1.37, 1.05, 2.16); this.dark = this.panel(T.blob(), 0, 1.08, -1.375, 1.05, 2.16, 0, { unlit: true, tint: 0x0c0a0a }); this.dark.material = mat(env, { unlit: true, vc: false, tint: 0x15110e }); B.box(M.cloth, 0, 0.005, -0.95, 0.95, 0.02, 0.5, { col: [0.5, 0.4, 0.3] }); this.panel(T.windowDay(), 1.6, 1.6, -1.37, 0.9, 1.1, 0, { glow: 0x40404a }); this.key = [env.light(0, 2.4, 0.4, 0xfff0dc, 1.3, 4.6)]; }
  envelope(x, y, z) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.2), mat(this.env, { map: T.chalk(), vc: false, tint: 0xf4ecd4, glow: 0x2a281c })), s = new THREE.Mesh(new THREE.PlaneGeometry(0.05, 0.05), mat(this.env, { unlit: true, vc: false, tint: YELLOW })); m.rotation.set(-Math.PI / 2, 0, 0.25); m.position.set(x, y, z); s.position.set(0.1, 0.06, 0.003); m.add(s); this.scene.add(m); }

  person(id, x, z, ry, pose = 'stand', mood = 'calm', { size = 1, y } = {}) { const P = new Person(this.env, CAST[id].look, { racket: false }); P.id = id; P.at(x, z, ry, y ?? (pose === 'sit' || pose === 'headhands' ? -0.02 : 0)); P.root.scale.setScalar(size); P.set(POSE[pose](0), 1); P.setMood(mood); this.scene.add(P.root); const q = { id, P, pose, look: null }; this.people.push(q); P.as = q; return P; }
  show() {} power(v) { this.env.u.uDim.value = v; }
  update(dt) { this.t += dt; for (const q of this.people) { const P = q.P; P.t += dt; P.live(dt); P.set(POSE[q.pose](P.t), 0.12); if (q.look && q.pose !== 'headhands') P.lookAt(typeof q.look === 'function' ? q.look() : q.look, 1); } if (this.screen) this.screen.visible = this.ring ? Math.sin(this.t * 9) > -0.4 : true; this.env.sync(); }
  dispose() { for (const q of this.people) q.P.dispose(); }
}
// Somewhere to stand and listen. Lines are spoken by whoever is in `cast`, and `shots` says where to look while they do.
export class Place {
  constructor(kind, o) { this.R = this.H = new Home(kind, o); this.scene = this.R.scene; this.env = this.R.env; this.grade = this.R.grade; this.cam = new THREE.PerspectiveCamera(46, 1, 0.03, 60); this.cam.position.set(0, 1.5, 2.2); this.cam.lookAt(0, 1.1, -0.6); this.t = 0; this.cast = {}; this.shots = {}; this.pausable = true; this.mode = 'menu'; audio.space(this.R.space); audio.beds(this.R.beds); }
  add(who, id, x, z, ry, pose, mood, o) { return this.cast[who] = this.R.person(id, x, z, ry, pose, mood, o); }
  update(dt) { this.t += dt; if (this.shot) { this.shot(this.cam, this.t, dt); this.cam.updateProjectionMatrix(); } this.R.update(dt); }
  dispose() { this.dead = true; ui.sub(null); this.R.dispose(); dispose(this.scene); }
}
Place.prototype.say = MatchView.prototype.say;
