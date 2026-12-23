// Sixteen beds and a table. The practice table is at the origin, so the same room will do to walk about in and to play in.
import { THREE, dispose, Env, mat, clamp, YELLOW } from '../../../engine/gfx/core.js';
import { Builder, collide } from '../../../engine/gfx/build.js';
import { T, srand, rnd, boardTex, signTex, canvas, toTex, SERIF } from '../../../engine/gfx/textures.js';
import { letter } from '../../../engine/gfx/lettering.js';
import { Person, POSE } from '../../../engine/gfx/person.js';
import { Gore } from '../../../engine/gfx/gore.js';
import { addTable } from './hall.js';
import { TB } from '../pong/physics.js';
import { CAST, DRAW, WINNERS, gone, alive } from '../story/cast.js';
import { audio } from '../../../engine/audio/audio.js';
import { ui } from '../../../engine/ui.js';
import { game } from '../../../engine/game.js';
import { drawing } from '../../../engine/gfx/drawing.js';

const X = 4.2, Z0 = -4.6, Z1 = 19.4, BZ = i => 4.6 + i * 1.8; // beds: eight a side
export const bedOf = id => { const i = DRAW.indexOf(id), k = id === 'you' ? 0 : i; return { x: k % 2 ? X - 1.05 : -(X - 1.05), z: BZ(k >> 1), s: k % 2 ? 1 : -1 }; };
// Where everybody is, each time you come back. [x, z, facing, pose, mood]; null means on their own bed
const AT = [
  { pruitt: [-0.95, 8.2, Math.PI / 2, 'sit', 'smile'], kitts: [0.95, 9.4, -Math.PI / 2, 'sit', 'laugh'], oyelaran: [0.95, 8.2, -Math.PI / 2, 'sit', 'smile'], fenwick: [-0.95, 9.4, Math.PI / 2, 'sit', 'calm'], rourke: [1.5, 17.6, 2.6, 'stand', 'worry'], billie: [-0.2, -2.2, 0, 'stand', 'smile'] },
  { szabo: [-3.3, 12.6, -Math.PI / 2, 'stand', 'fear'], moss: [0.95, 8.2, -Math.PI / 2, 'headhands', 'numb'], billie: [-1.2, -1.25, 2.65, 'stand', 'cry'] },
  { billie: [-0.95, 8.2, Math.PI / 2, 'headhands', 'numb'], moss: [1.6, 17.4, 0.4, 'stand', 'grit'] },
  { billie: [-1.2, -1.25, 2.65, 'stand', 'numb'] },
];
const MOOD = [{}, { varga: 'cry', osei: 'fear', takeda: 'worry', abendroth: 'numb' }, { takeda: 'numb' }, {}];
const POSES = [{}, { osei: 'headhands', varga: 'sit', abendroth: 'sit' }, { takeda: 'sit' }, {}];

export class WardRoom {
  constructor(n, o = {}) {
    this.n = n; this.o = o; this.scene = this.group = new THREE.Scene(); const dawn = n === 3, env = this.env = new Env({ up: dawn ? 0x74727a : 0x5a605d, down: dawn ? 0x504c4c : 0x403e39, fog: dawn ? 0x3a3a44 : 0x141a1a, near: 9, far: 34 }); this.scene.background = env.u.uFog.value; this.grade = dawn ? { sat: 0.75, shadow: [0.015, 0.01, 0.03], high: [1.06, 1, 0.96], vig: 0.7, grain: 0.05 } : { sat: 0.75, shadow: [0, 0.014, 0.018], high: [1.05, 1.01, 0.9], vig: 0.8, grain: 0.055 };
    this.beds = n === 3 ? { wind: 0.12, sea: 0.16 } : { rain: 0.24, buzz: 0.12, sea: 0.06 }; this.space = 'room'; this.ballGeo = new THREE.IcosahedronGeometry(1, 1); this.ballMat = mat(env, { unlit: true, vc: false, tint: YELLOW, fog: 0.2 }); this.stewards = []; this.sides = []; this.things = []; this.people = []; this.solids = []; this.t = 0; this.B = new Builder(this.scene); this.B.solids = this.solids; srand(60 + n); this.build(); this.B.done(); this.gore = new Gore(env, this.scene, [{ y: TB.Y, x0: -TB.HW, x1: TB.HW, z0: -TB.HL, z1: TB.HL }], 0);
  }
  thing(x, y, z, label, key, o = {}) { const t = { x, y, z, label, key, r: 2, ...o }; this.things.push(t); return t; }
  panel(tex, x, y, z, w, h, ry, o = {}) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(this.env, { map: tex, vc: false, ...o })); m.position.set(x, y, z); m.rotation.y = ry; this.scene.add(m); return m; }
  paper(id, x, y, z, { ry = 0, flat = true, label = 'Read' } = {}) { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.32), mat(this.env, { map: T.chalk(), vc: false, tint: 0xf0e6c8, glow: 0x1c1a12 })), b = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.075), mat(this.env, { unlit: true, vc: false, tint: YELLOW })); b.position.set(0.082, 0.122, 0.004); g.add(a, b); g.position.set(x, y, z); if (flat) g.rotation.set(-Math.PI / 2, 0, ry); else g.rotation.y = ry; this.scene.add(g); this.thing(x, y, z, label, 'doc', { id, corner: b }); }
  lamp(x, y, z, power, range, tone = 0xffe2b4) { const { B, env } = this, sh = mat(env, { tint: 0x31463e, double: true }), bulb = mat(env, { unlit: true, tint: 0xfff0c8, fog: 0.1 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, b = a + Math.PI / 2, p = (q, r, h) => [x + Math.cos(q) * r, h, z + Math.sin(q) * r]; B.quad(sh, p(a, 0.34, y - 0.12), p(b, 0.34, y - 0.12), p(b, 0.08, y + 0.1), p(a, 0.08, y + 0.1)); } B.box(bulb, x, y - 0.12, z, 0.13, 0.06, 0.13); B.box(sh, x, y + 0.1, z, 0.015, 3.6 - y, 0.015); return env.light(x, y - 0.15, z, tone, power, range); }
  build() {
    const { B, env, n } = this, M = new Proxy({}, { get: (t, k) => t[k] ||= mat(env, { map: T[k]() }) }), L = Z1 - Z0, h = 3.6, o = (l, y) => ({ u: l / 2, v: y / 2, sub: 1.5 }), dead = new Set(gone(n)), dawn = n === 3;
    B.floor(M.lino, -X, Z0, X, Z1, 0, { u: 6, v: 17, sub: 1 }); B.ceil(M.ceiling, -X, Z0, X, Z1, h, { u: 7, v: 20, sub: 1.8, col: [0.7, 0.72, 0.7] });
    for (const [a, b, c, d, l] of [[X, Z1, -X, Z1, X * 2], [-X, Z1, -X, Z0, L], [X, Z0, X, Z1, L], [-X, Z0, X, Z0, X * 2]]) { B.wall(M.dado, a, b, c, d, 0, 1.25, o(l, 1.25)); B.wall(M.plaster, a, b, c, d, 1.25, h, o(l, h - 1.25)); }
    this.solids.push({ x0: -X - 1, z0: Z0 - 1, x1: X + 1, z1: Z0 }, { x0: -X - 1, z0: Z1, x1: X + 1, z1: Z1 + 1 }, { x0: -X - 1, z0: Z0, x1: -X, z1: Z1 }, { x0: X, z0: Z0, x1: X + 1, z1: Z1 });
    addTable(B, env, 0, 0, { old: true }); this.solids.push({ x0: -0.85, z0: -1.45, x1: 0.85, z1: 1.45 }); this.key = [this.lamp(0, 2.3, 0.5, dawn ? 0.9 : 1.35, 5.4)]; const w = dawn ? 0.55 : 1; for (const z of [5.5, 9, 13, 17]) this.lamp(0, 2.6, z, 1.1 * w, 5.8);
    for (let i = 0; i < 16; i++) this.bed(M, i, dead);
    for (const s of [-1, 1]) for (const z of [-2, 5.5, 9.1, 12.7, 16.3]) { this.panel(dawn ? T.windowDay() : T.windowNight(), s * (X - 0.02), 2.35, z, 1.0, 1.7, -s * Math.PI / 2, { glow: dawn ? 0x707078 : 0x0a0d14 }); if (dawn && z > 0) env.light(s * (X - 0.6), 2.1, z, 0xc8c4e0, 0.5, 4); } this.thing(-X, 2, 12.7, 'The window', 'window', { r: 3 });
    // the long table, with a cup for everybody
    B.box(M.wood, 0, 0.7, 8.8, 0.95, 0.05, 2.9, { col: [0.75, 0.66, 0.6], sub: 0.7 }); for (const a of [-0.4, 0.4]) for (const b of [-1.3, 1.3]) B.box(M.wood, a, 0, 8.8 + b, 0.07, 0.7, 0.07); this.solids.push({ x0: -0.55, z0: 7.3, x1: 0.55, z1: 10.3 }); for (const s of [-1, 1]) for (const z of [8.2, 9.4]) { B.box(M.wood, s * 0.95, 0.4, z, 0.42, 0.04, 0.42); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(M.wood, s * 0.95 + a * 0.17, 0, z + b * 0.17, 0.04, 0.4, 0.04); } const left = alive(n).length; for (let i = 0; i < 16; i++) { const x = (i % 2 ? 0.3 : -0.3), z = 7.6 + (i >> 1) * 0.34, up = i < left; B.box(M.chalk, x, 0.75, z, 0.075, 0.075, 0.075, { col: up ? [1.1, 1.1, 1.05] : [0.5, 0.52, 0.5] }); if (up) B.box(M.chalk, x, 0.75, z, 0.13, 0.01, 0.13); }
    B.box(M.wood, 3.6, 0, 1.7, 0.9, 0.85, 0.6, { solid: 1, col: [0.6, 0.55, 0.5] }); B.box(M.metal, 3.65, 0.85, 1.7, 0.28, 0.42, 0.28, { col: [1.5, 1.35, 1.1] }); B.box(M.metal, 3.65, 1.27, 1.7, 0.16, 0.06, 0.16, { col: [1.3, 1.2, 1] }); B.box(M.metal, 3.47, 0.93, 1.7, 0.1, 0.03, 0.03); this.thing(3.6, 1.1, 1.7, 'Tea', 'tea'); if (!this.o.knock) this.person('abbs', 2.9, -3.7, -0.5, 'stand', 'stern'); this.person('pell', 3.3, 2.7, -1.9, 'stand', 'calm');
    // doors
    this.panel(T.door(), 0, 1.15, Z0 + 0.02, 1.3, 2.3, 0); this.panel(signTex(['HALL'], { w: 96, h: 32, size: 15, weight: 2.4 }), 0, 2.55, Z0 + 0.02, 0.9, 0.3, 0, { glow: 0x282828 }); this.thing(0, 1.3, Z0, 'Go through to the hall', 'hall', { r: 2.7 }); this.panel(T.door(), 0, 1.2, Z1 - 0.02, 1.6, 2.4, Math.PI); this.thing(0, 1.3, Z1, 'The front door', 'front', { r: 2.3 }); if (dawn) env.light(0, 1.2, Z1 - 1, 0xe0dcf0, 0.8, 4);
    const bd = boardTex(256, 192, (c, W, H) => this.draw(c, W, H)); this.panel(bd, -2.4, 1.75, Z0 + 0.03, 2.2, 1.65, 0, { glow: 0x2a2a28 }); this.thing(-2.4, 1.7, Z0, 'The draw', 'draw', { r: 3 }); env.light(-2.4, 2.4, Z0 + 1.2, 0xfff0d8, 0.8, 3); this.panel(signTex(['RULES'], { w: 96, h: 96, bg: '#d8d0b8', fg: '#2a241c', size: 14, weight: 2 }), 1.6, 1.6, Z0 + 0.02, 0.5, 0.6, 0); this.paper('rules', 1.6, 1.6, Z0 + 0.04, { flat: false, label: 'The rules' });
    this.paper('programme', 0.1, 0.755, 7.45, { ry: 0.3, label: 'Something under the cups' });
    if (n >= 1) { this.paper('pruitt', 3.3, 0.62, BZ(0) + 0.3, { ry: 1.2, label: 'In Pruitt\u2019s tin' }); this.paper('varga', -2.95, 0.64, BZ(1) + 0.34, { ry: 0.5, label: 'Folded very small' }); }
    if (n >= 2) { this.paper('payments', 3.35, 0.87, 1.55, { ry: 0.3, label: 'A ledger' }); this.paper('gloves', 1.1, 0.02, Z0 + 0.8, { ry: 0.7, label: 'A white glove' }); this.paper('moss', -3.2, 1.0, Z0 + 0.05, { flat: false, label: 'Behind the draw' }); }
    if (n >= 3) this.paper('marsh', -2.5, 0.64, BZ(4) + 0.1, { ry: -0.4, label: 'On Billie\u2019s bed' });
    if (n) { const sm = mat(env, { map: T.smear(), alpha: true, offset: 3, tint: 0x4a0a0c }); for (let i = 0; i < n * 3; i++) { const x = rnd(-0.5, 0.5), z = Z0 + 0.6 + i * 0.5; B.quad(sm, [x - 0.12, 0.008, z + 0.4], [x + 0.12, 0.008, z + 0.4], [x + 0.12, 0.008, z - 0.4], [x - 0.12, 0.008, z - 0.4]); } } // shoes
    for (const id of alive(n)) { if (id === 'you' || (id === 'billie' && this.o.knock)) continue; const a = AT[n][id], b = bedOf(id); if (n === 0 && ['duarte', 'lindgren', 'pelletier', 'abendroth', 'szabo', 'takeda'].includes(id) && !a) { this.person(id, b.x - b.s * 0.75, b.z + 0.05, -b.s * Math.PI / 2, 'sit', 'calm', { talk: false }); continue; } a ? this.person(id, a[0], a[1], a[2], a[3], a[4], { sat: a[3] === 'sit' || a[3] === 'headhands' }) : this.person(id, b.x - b.s * 0.75, b.z + 0.05, -b.s * Math.PI / 2, POSES[n][id] || 'sit', MOOD[n][id] || 'calm', { sat: true }); }
    if (n === 1) { const b = bedOf('varga'); this.panel(drawing(), b.x - b.s * 0.55, 0.63, b.z - 0.35, 0.3, 0.22, 0).rotation.set(-Math.PI / 2, 0, b.s * 0.8); }
    if (!this.o.knock) this.thing(0, 0.9, 0.9, 'Play with Billie', 'knock', { r: 2.3, off: n === 2 });
  }
  bed(M, i, dead) {
    const { B, env } = this, s = i % 2 ? 1 : -1, x = s * (X - 1.05), z = BZ(i >> 1), id = i === 0 ? 'you' : DRAW.slice(1)[i - 1], out = dead.has(id), c = [0.8, 0.84, 0.82]; B.box(M.metal, x, 0.36, z, 2.0, 0.05, 0.92, { solid: 1, col: c }); for (const a of [-1, 1]) for (const b of [-1, 1]) B.box(M.metal, x + a * 0.98, 0, z + b * 0.43, 0.045, a * s > 0 ? 1.05 : 0.72, 0.045, { col: c }); for (const a of [-1, 1]) { B.box(M.metal, x + a * 0.98, a * s > 0 ? 1.0 : 0.68, z, 0.04, 0.04, 0.9, { col: c }); for (const q of [-0.2, 0, 0.2]) B.box(M.metal, x + a * 0.98, 0.4, z + q, 0.02, a * s > 0 ? 0.6 : 0.3, 0.02, { col: c }); }
    if (out) { B.box(M.cloth, x, 0.41, z, 1.92, 0.12, 0.86, { col: [0.62, 0.6, 0.54] }); B.box(M.linen, x + s * 0.7, 0.53, z, 0.4, 0.06, 0.5, { col: [0.8, 0.8, 0.76] }); const q = mat(env, { map: T.cloth(), tint: CAST[id].look.shirt }); B.box(q, x - s * 0.3, 0.53, z + 0.12, 0.42, 0.06, 0.32); B.box(M.wood, x - s * 0.25, 0.53, z - 0.24, 0.22, 0.03, 0.16, { col: [0.7, 0.6, 0.5] }); this.thing(x - s * 0.5, 0.65, z, CAST[id].full, 'left', { id, r: 1.7 }); }
    else { B.box(M.linen, x, 0.41, z, 1.94, 0.17, 0.88); B.box(M.cloth, x - s * 0.32, 0.45, z, 1.3, 0.15, 0.93, { col: [0.42, 0.52, 0.52] }); B.box(M.linen, x + s * 0.7, 0.58, z, 0.42, 0.1, 0.56); if (id === 'you') this.thing(x - s * 0.4, 0.65, z, 'Your bed', 'bed', { r: 1.7 }); }
    const [k, q] = canvas(64, 20); q.fillStyle = '#d8d0b8'; q.fillRect(0, 0, 64, 20); q.fillStyle = '#2a241c'; q.font = `11px ${SERIF}`; q.textAlign = 'center'; q.fillText(id === 'you' ? this.o.name || 'YOU' : CAST[id].name, 32, 14); if (out) { q.fillStyle = '#8a1a1e'; q.fillRect(3, 9, 58, 2); } this.panel(toTex(k, { repeat: false }), x - s * 1.01, 0.55, z, 0.42, 0.13, -s * Math.PI / 2, { glow: 0x1a1a14 });
  }
  person(id, x, z, ry, pose, mood, o = {}) { const P = new Person(this.env, CAST[id].look, { racket: id === 'billie' && pose === 'stand' }); P.at(x, z, ry, o.sat || pose === 'sit' ? -0.02 : 0); P.set(POSE[pose](0), 1); P.setMood(mood); P.id = id; if (this.n && id !== 'pell' && id !== 'abbs') P.stain(0.55); this.scene.add(P.root); this.people.push({ id, P, pose, x, z, ry }); this.solids.push({ x0: x - 0.22, z0: z - 0.22, x1: x + 0.22, z1: z + 0.22 }); if (o.talk !== false) this.thing(x, pose === 'stand' ? 1.55 : 1.15, z, 'Talk', 'talk', { id, P, r: 2.2 }); }
  draw(c, W, H) {
    const n = this.n; c.fillStyle = '#1d322e'; c.fillRect(0, 0, W, H); c.strokeStyle = '#8b8a7e'; c.lineWidth = 2; c.strokeRect(3, 3, W - 6, H - 6); const cols = [DRAW, ...WINNERS], out = new Set(gone(n)), XS = [10, 86, 142, 190, 226], name = id => id === 'you' ? this.o.name || 'YOU' : CAST[id].name;
    for (let r = 0; r <= n; r++) { const list = cols[r], step = (H - 20) / list.length; list.forEach((id, i) => { const y = 10 + step * (i + 0.5), o = out.has(id); c.strokeStyle = o ? '#8a2a2e' : '#d8f03a'; const s = r ? 5.5 : 6.5; letter(c, r ? name(id).slice(0, 6) : name(id), XS[r], y - s / 2, s, 1.1); if (o && r === 0) { c.strokeStyle = '#a4262c'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(XS[r] - 2, y + rnd(-1, 1)); c.lineTo(XS[r] + name(id).length * 6.5 + 4, y + rnd(-1, 1)); c.stroke(); } if (r < 4) { c.strokeStyle = 'rgba(200,196,180,.35)'; c.lineWidth = 1; c.beginPath(); c.moveTo(XS[r] + (r ? 38 : 68), y); c.lineTo(XS[r + 1] - 5, y); c.stroke(); } }); }
  }
  show() {} power(v) { this.env.u.uDim.value = v; }
  update(dt) { this.t += dt; const me = this.ear || { x: 0, z: 3 }; for (const q of this.people) { const P = q.P; P.live(dt); P.t += dt; P.set((POSE[q.pose] || POSE.stand)(P.t, q.x), 0.1); if (q.pose === 'headhands') continue; const d = Math.hypot(q.x - me.x, q.z - me.z); if (q.pose === 'stand' && this.ear) { const r = P.root.rotation, e = (d < 2.7 ? Math.atan2(me.x - q.x, me.z - q.z) : q.ry) - r.y; r.y += Math.atan2(Math.sin(e), Math.cos(e)) * Math.min(1, dt * 4); } // they turn round to talk to you
    P.lookAt(d < 3.4 ? { x: me.x, y: 1.6, z: me.z } : { x: q.x + Math.sin(q.ry) * 3, y: this.n ? 0.5 : 1.3, z: q.z + Math.cos(q.ry) * 3 }, 1); } if (this.n === 1 || this.n === 2) { this.sb = (this.sb ?? 6) - dt; if (this.sb < 0 && !this.o.knock) { this.sb = 5 + Math.random() * 9; const q = this.people.filter(p => p.id !== 'pell' && p.id !== 'abbs')[Math.random() * (this.people.length - 2) | 0]; if (q) audio.sob(CAST[q.id].voice, { pan: clamp((q.x - me.x) / 4, -0.8, 0.8), dist: clamp(Math.hypot(q.x - me.x, q.z - me.z) / 12, 0.2, 0.9) }); } } this.env.sync(); }
  dispose() { for (const q of this.people) q.P.dispose(); }
}
// Walking about in it.
export class Ward {
  constructor(n, o) { this.R = new WardRoom(n, o); this.o = o; this.n = n; this.scene = this.R.scene; this.grade = this.R.grade; this.cam = new THREE.PerspectiveCamera(64, 1, 0.05, 60); this.pausable = true; this.mode = 'walk'; this.pos = n ? { x: 0, z: -3.6 } : { x: 0, z: 18.2 }; this.yaw = n ? Math.PI : 0; this.pitch = -0.03; this.vel = { x: 0, z: 0 }; this.bob = 0; this.t = 0; audio.space('room'); audio.beds(this.R.beds); for (const t of this.R.things) if (t.corner) t.corner.visible = !o.found.includes(t.id); }
  pell(near) { // she meets you where you come in
    const q = this.R.people.find(p => p.id === 'pell'), s = this.n ? 1 : -1; this.pellAt ??= { x: q.x, z: q.z, ry: q.ry }; Object.assign(q, near ? { x: this.pos.x + 0.35, z: this.pos.z + s * 1.75, ry: this.n ? Math.PI : 0 } : this.pellAt); q.P.at(q.x, q.z, q.ry); if (near) { this.yaw = this.n ? Math.PI : 0; this.pitch = -0.08; }
  }
  update(dt, inp) {
    this.t += dt; const busy = ui.busy || this.lock, p = this.pos; if (!busy) { this.yaw -= inp.lx; this.pitch = clamp(this.pitch - inp.ly * (game.settings.invert ? -1 : 1), -1.2, 1.2); }
    const sp = inp.run ? 4 : 2.6, s = Math.sin(this.yaw), c = Math.cos(this.yaw), wx = busy ? 0 : (inp.mx * c + inp.mz * s) * sp, wz = busy ? 0 : (-inp.mx * s + inp.mz * c) * sp, k = 1 - Math.pow(0.0008, dt); this.vel.x += (wx - this.vel.x) * k; this.vel.z += (wz - this.vel.z) * k; const ox = p.x, oz = p.z; p.x += this.vel.x * dt; p.z += this.vel.z * dt; collide(p, 0.26, this.R.solids); const d = Math.hypot(p.x - ox, p.z - oz); this.bob += d; if ((this.sd = (this.sd || 0) + d) > 0.8) { this.sd = 0; audio.step('lino', 0.8, this.foot = -(this.foot || 0.15)); }
    const h = 1.6 + Math.sin(this.bob * 3.9) * 0.022; this.cam.position.set(p.x, h, p.z); this.cam.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); this.R.ear = p; this.R.update(dt); let best = null, bs = 0; const fx = -s * Math.cos(this.pitch), fy = Math.sin(this.pitch), fz = -c * Math.cos(this.pitch);
    if (!busy) for (const t of this.R.things) { if (t.off) continue; const dx = t.x - p.x, dy = t.y - h, dz = t.z - p.z, L = Math.hypot(dx, dy, dz); if (L > t.r + 0.4) continue; const a = (dx * fx + dy * fy + dz * fz) / L; if (a > 0.8 && a - L * 0.05 > bs) { bs = a - L * 0.05; best = t; } } ui.prompt(best && !busy ? best.label : null); if (best && inp.has('act') && !busy) { ui.prompt(null); this.act(best); }
  }
  async act(t) { this.lock = true; audio.ui(1); try { await this.o.on(t, this); if (t.corner) t.corner.visible = !this.o.found.includes(t.id); } finally { this.lock = false; } }
  dispose() { ui.prompt(null); this.R.dispose(); dispose(this.scene); }
}
void YELLOW;
