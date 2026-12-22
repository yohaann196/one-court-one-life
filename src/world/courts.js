// The five places tennis is played, and the parts they share.
import { THREE, Env, mat, color, YELLOW, clamp } from '../gfx/core.js';
import { Builder } from '../gfx/build.js';
import { T, courtTex, COURT_W, COURT_L, boardTex, signTex, rnd, srand } from '../gfx/textures.js';
import { letter } from '../gfx/lettering.js';
import { Crowd, Person, POSE } from '../gfx/person.js';
import { COURT, netHeight } from '../tennis/physics.js';

const W1 = [1, 1, 1];
export function layCourt(B, env, kind, { x = 0, z = 0, odd = 0, faded = 0, y = 0.01 } = {}) {
  const m = mat(env, { map: courtTex(kind, { odd, faded }), offset: 1 });
  B.floor(m, x - COURT_W / 2, z - COURT_L / 2, x + COURT_W / 2, z + COURT_L / 2, y, { sub: 1.7 }); return m;
}
export function addNet(B, env, { x = 0, z = 0, sag = 1, raise = 0 } = {}) {
  const net = mat(env, { map: T.net(), mesh: true, double: true }), tape = mat(env, { map: T.chalk(), double: true }), post = mat(env, { map: T.metal() }), n = 12;
  const at = i => -COURT.POST + i * COURT.POST * 2 / n, h = u => (netHeight(sag ? u : 5) + raise);
  for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1), ha = h(a), hb = h(b);
    B.quad(net, [x + a, 0.02, z], [x + b, 0.02, z], [x + b, hb - 0.05, z], [x + a, ha - 0.05, z], { u: 6, v: 7 });
    for (const s of [1, -1]) B.quad(tape, [x + a, ha - 0.07, z + 0.012 * s], [x + b, hb - 0.07, z + 0.012 * s], [x + b, hb, z + 0.012 * s], [x + a, ha, z + 0.012 * s]);
  }
  B.quad(tape, [x - 0.03, 0, z + 0.015], [x + 0.03, 0, z + 0.015], [x + 0.03, 0.9 + raise, z + 0.015], [x - 0.03, 0.9 + raise, z + 0.015]);
  for (const s of [-1, 1]) B.box(post, x + s * COURT.POST, 0, z, 0.1, 1.12 + raise, 0.1, { col: [0.5, 0.55, 0.5] });
}
// The chair. It is a different height every time you see it.
export function addChair(B, env, group, h, x = -6.6, z = 0) {
  const wood = mat(env, { map: T.wood() }), green = [0.55, 0.72, 0.66], leg = (a, b) => { const n = Math.max(1, Math.round(h / 1.6)); for (let i = 0; i < n; i++) B.box(wood, x + a * (0.5 - 0.12 * i / n), h * i / n, z + b * (0.5 - 0.12 * i / n), 0.08, h / n, 0.08, { col: green }); };
  for (const a of [-1, 1]) for (const b of [-1, 1]) leg(a, b);
  for (let y = 0.35; y < h; y += 0.38) B.box(wood, x + 0.47 - 0.1 * y / h, y, z, 0.05, 0.05, 0.86, { col: green });
  B.box(wood, x, h, z, 0.95, 0.08, 0.95, { col: green }); B.box(wood, x - 0.42, h, z, 0.07, 1.0, 0.9, { col: green });
  for (const s of [-1, 1]) B.box(wood, x, h + 0.3, z + s * 0.44, 0.8, 0.06, 0.07, { col: green });
  const u = new Person(env, { shirt: 0x23282c, shorts: 0x1a1d20, trousers: 0x1a1d20, skin: 0x8c857e, hair: 0x15171a, hairStyle: 'cap', cap: 0x15171a, long: 1, shoes: 0x101214 }, { shadow: false, racket: false });
  u.set(POSE.sit(0), 1); u.setMood('blank'); u.at(x - 0.1, z, Math.PI / 2, h - 0.4); group.add(u.root); return u;
}
// Tiered seating. dir = which way it faces: 'x+','x-','z+','z-'. Returns seat positions.
export function addStand(B, m, { x, z, len, rows, dir, y0 = 0, rise = 0.42, deep = 0.85, gap = 0.95, col = W1 }) {
  const seats = [], s = dir[1] === '+' ? -1 : 1, alongZ = dir[0] === 'x', ry = { 'x+': Math.PI / 2, 'x-': -Math.PI / 2, 'z+': 0, 'z-': Math.PI }[dir];
  for (let r = 0; r < rows; r++) {
    const off = s * (r + 0.5) * deep, y = y0 + r * rise, o = { scale: 1.5, col, sub: 4 };
    if (alongZ) { B.box(m, x + off, 0, z, deep, y + 0.4, len, o); } else B.box(m, x, 0, z + off, len, y + 0.4, deep, o);
    const n = Math.floor(len / gap); for (let i = 0; i < n; i++) { const t = -len / 2 + (i + 0.5) * gap; seats.push({ r, i, x: alongZ ? x + off - s * (deep / 2 - 0.3) : x + t, z: alongZ ? z + t : z + off - s * (deep / 2 - 0.3), y: y - 0.02, ry }); }
  }
  return seats;
}
export function addMast(B, env, group, x, z, h, { heads = 4, lit = true, tone = 0xfff2d8 } = {}) {
  const met = mat(env, { map: T.metal() }), lamp = mat(env, { unlit: true, tint: lit ? tone : 0x30343a, fog: 0.25 }), s = Math.sign(x) || 1;
  for (let y = 0; y < h; y += 2) B.box(met, x, y, z, 0.16, Math.min(2, h - y), 0.16, { col: [0.5, 0.52, 0.55] });
  B.box(met, x, h, z, 0.3, 0.12, 0.8 * heads / 2, { col: [0.4, 0.42, 0.45] });
  for (let i = 0; i < heads; i++) B.box(lamp, x - s * 0.18, h - 0.32, z + (i - (heads - 1) / 2) * 0.5, 0.12, 0.34, 0.42);
  const g = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(env, { map: T.glow(), unlit: true, alpha: true, add: true, vc: false, tint: tone, opacity: 0.55, fog: 0, double: true })); g.scale.setScalar(h * 0.95); g.position.set(x - s * 0.3, h - 0.15, z); g.renderOrder = 5; group.add(g);
  return { set(v) { lamp.uniforms.uTint.value.copy(color(v > 0.05 ? tone : 0x202428)).multiplyScalar(Math.max(0.25, v)); g.material.uniforms.uAlpha.value = 0.55 * v; g.visible = v > 0.03; }, face(c) { g.quaternion.copy(c.quaternion); }, x, z, h };
}
// The big board. draw() is called with rows of what it claims.
export function scoreboard(env, group, { x = 0, y = 2.2, z = -20.6, w = 5.2, h = 2.1, ry = 0, bg = '#16211f' } = {}) {
  const t = boardTex(256, 104, (c, W, H) => { c.fillStyle = bg; c.fillRect(0, 0, W, H); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(env, { map: t, vc: false, glow: 0x3a3a34 })); m.position.set(x, y, z); m.rotation.y = ry; group.add(m);
  t.mesh = m; t.show = (rows, foot = '') => { const k = JSON.stringify([rows, foot]); if (k === t.key) return; t.key = k; t.redraw((c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = '#8b8a7e'; c.lineWidth = 3; c.strokeRect(3, 3, W - 6, H - 6);
    rows.forEach((r, i) => { c.strokeStyle = r[3] ? '#d8f03a' : '#e6e1d1'; letter(c, r[0], 14, 16 + i * 32, 19, 2.6); c.strokeStyle = '#e6e1d1'; letter(c, String(r[1]), 196, 16 + i * 32, 19, 2.6, 'center'); letter(c, String(r[2]), 230, 16 + i * 32, 19, 2.6, 'center'); });
    c.strokeStyle = '#97968c'; if (foot) letter(c, foot, W / 2, 82, 10, 1.6, 'center'); }); };
  return t;
}
export function sky(env, group, top, mid, { z = 0 } = {}) {
  const t = boardTex(4, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, top); g.addColorStop(0.48, mid); g.addColorStop(1, mid); c.fillStyle = g; c.fillRect(0, 0, 4, 128); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(170, 16, 12), mat(env, { map: t, unlit: true, vc: false, fog: 0, double: true, depthWrite: false })); m.position.z = z; m.renderOrder = -5; group.add(m); return m;
}
function hedgeRound(B, m, X, Z, h) { const o = (l) => ({ u: l / 2, v: h / 2, sub: 4 }); B.wall(m, -X, -Z, X, -Z, 0, h, o(X * 2)); B.wall(m, X, Z, -X, Z, 0, h, o(X * 2)); B.wall(m, -X, Z, -X, -Z, 0, h, o(Z * 2)); B.wall(m, X, -Z, X, Z, 0, h, o(Z * 2)); }
export function clubhouse(B, env, x, z, s = 1, lit = 5) { // seen from outside, far away
  const wall = mat(env, { map: T.plaster() }), roof = mat(env, { map: T.concrete() }), win = mat(env, { map: T.windowLit(), unlit: true, fog: 0.45 }), dark = mat(env, { map: T.windowNight() }); srand(lit + 3);
  B.box(wall, x, 0, z, 34 * s, 7.5 * s, 9 * s, { col: [0.62, 0.62, 0.66], scale: 6 }); B.box(roof, x, 7.5 * s, z, 35 * s, 0.7 * s, 10 * s, { col: [0.35, 0.35, 0.4], scale: 6 });
  B.box(wall, x, 7.5 * s, z, 7 * s, 5 * s, 7 * s, { col: [0.6, 0.6, 0.64], scale: 6 }); B.box(roof, x, 12.5 * s, z, 7.8 * s, 0.6 * s, 7.8 * s, { col: [0.35, 0.35, 0.4], scale: 6 });
  let n = 0; for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { const wx = x + (i - 5.5) * 2.7 * s, wy = (1.3 + r * 3.3) * s, on = n < lit && rnd() < 0.4 ? (n++, 1) : 0; B.wall(on ? win : dark, wx - 0.6 * s, z + 4.7 * s, wx + 0.6 * s, z + 4.7 * s, wy, wy + 1.8 * s); }
}

// ---- courts -------------------------------------------------------------------------------------------------------
// ctx: { dead: [looks of people who have lost], lets: number of your own deaths, you: look }
// Each returns { scene, env, surface, grade, beds, space, crowd, seats, umpire, board, power(side, v), masts, tick(t, dt), cam }
export function buildCourt(id, ctx) {
  const scene = new THREE.Scene(), C = { id, scene, masts: [], ticks: [], cam: { y: 6.3, back: 10, fov: 34, look: 0.8 } }, B = new Builder(scene);
  FNS[id](C, B, scene, ctx); B.done(); scene.background = C.bg || C.env.u.uFog.value;
  C.tick = (t, dt) => { for (const f of C.ticks) f(t, dt); }; return C;
}
function seatPeople(C, env, all, ctx, { first = 0, spread = 1, extra = [], standing = false } = {}) {
  // dead first, then your own, wearing your shirt, then whoever else has always been there
  const lets = Array.from({ length: Math.min(12, ctx.lets || 0) }, () => ({ shirt: ctx.you.shirt, hair: ctx.you.hair, skin: 0xcfc4bc, you: true }));
  // ...and one empty place, for whoever loses today
  const next = ctx.next ? [{ shirt: ctx.next.shirt, hair: ctx.next.hair, skin: ctx.next.skin, next: true, gone: true }] : [];
  const who = [...next, ...ctx.dead.map(d => ({ shirt: d.shirt, hair: d.hair, skin: d.skin, id: d.id })), ...lets, ...extra], out = [];
  who.forEach((w, i) => { const s = all[(first + i * spread) % all.length]; if (s && !s.used) { s.used = 1; out.push({ ...s, ...w }); } });
  C.crowd = new Crowd(env, out, { standing }); C.scene.add(C.crowd.group); C.seats = out; return out;
}
const FNS = {
  // The terrace, by day, for drills.
  practice(C, B, g) {
    const env = C.env = new Env({ up: 0xaaa8b4, down: 0x625f5a, sun: 0x24221c, fog: 0x9a99a8, near: 22, far: 80 }); C.surface = 'hard'; C.cam.y = 6; C.grade = { sat: 0.8, shadow: [0.02, 0.02, 0.045], high: [1.03, 1.01, 0.95], vig: 0.6, grain: 0.035 }; C.beds = { sea: 0.3, wind: 0.3 }; C.space = 'open';
    sky(env, g, '#84849a', '#9a99a8'); B.floor(mat(env, { map: T.concrete() }), -14, -30, 14, 40, -0.06, { u: 14, v: 35, sub: 3 }); B.floor(mat(env, { map: T.grass() }), -60, -90, 60, 40, -0.25, { u: 60, v: 65, sub: 6 }); layCourt(B, env, 'old', { faded: 0.15 }); addNet(B, env);
    const f = mat(env, { map: T.fence(), mesh: true, double: true }), M = mat(env, { map: T.metal() }); B.wall(f, -12, -20, 12, -20, 0, 3.4, { u: 34, v: 4.8, sub: 5 }); B.wall(f, -12, 24, -12, -20, 0, 3.4, { u: 62, v: 4.8, sub: 5 }); B.wall(f, 12, -20, 12, 24, 0, 3.4, { u: 62, v: 4.8, sub: 5 }); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) B.box(M, s * 12, 0, -20 + i * 5.1, 0.08, 3.5, 0.08);
    const c = [0.55, 0.75, 0.7]; B.box(M, 0, 0.25, -11.5, 0.7, 0.8, 0.6, { col: c }); B.box(M, 0, 1.05, -11.5, 0.9, 0.35, 0.8, { col: [0.45, 0.6, 0.58] }); B.box(M, 0, 0.62, -11.05, 0.2, 0.2, 0.5, { col: [0.2, 0.22, 0.22] }); const y = mat(env, { unlit: true, tint: YELLOW }); for (let i = 0; i < 9; i++) B.box(y, -0.3 + (i % 3) * 0.28, 1.38, -11.74 + (i / 3 | 0) * 0.24, 0.1, 0.09, 0.1);
    clubhouse(B, env, 0, -70, 1, 2); C.power = () => {};
  },
  // Round one. Nothing is wrong here.
  nine(C, B, g, ctx) {
    const env = C.env = new Env({ up: 0xb9b7c2, down: 0x6a685f, sun: 0x3d3a30, sunDir: [0.4, 0.8, 0.5], fog: 0xa5a4b3, near: 26, far: 105 });
    C.surface = 'grass'; C.grade = { sat: 0.82, shadow: [0.02, 0.02, 0.05], high: [1.03, 1.01, 0.95], vig: 0.6, grain: 0.035 }; C.beds = { wind: 0.25, sea: 0.12 }; C.space = 'open';
    sky(env, g, '#7f7f95', '#a5a4b3'); B.floor(mat(env, { map: T.grass() }), -60, -90, 60, 60, -0.12, { u: 60, v: 75, sub: 5 });
    layCourt(B, env, 'grass'); addNet(B, env); C.umpire = addChair(B, env, g, 1.7); hedgeRound(B, mat(env, { map: T.hedge() }), 13, 21.5, 2.9);
    clubhouse(B, env, 4, -62, 1.15, 4); const wood = mat(env, { map: T.wood() }); const seats = addStand(B, wood, { x: 9.4, z: -2, len: 12, rows: 3, dir: 'x-' });
    C.board = scoreboard(env, g, { x: -4.5, z: -21.2, y: 2.3, w: 4.4, h: 1.8 }); B.box(wood, -4.5, 0, -21.35, 4.7, 3.35, 0.15, { scale: 1 });
    for (const z of [-3.2, 3.2]) B.box(wood, -6.7, 0, z, 0.5, 0.42, 1.5, { scale: 1 });
    B.box(mat(env, { map: T.metal() }), 10.5, 0, -16, 0.09, 7, 0.09); B.box(mat(env, { tint: 0xc9c4b0 }), 11.1, 6.1, -16, 1.1, 0.7, 0.02);
    seatPeople(C, env, seats.filter(s => s.r === 1), ctx, { first: 1, spread: 3, extra: [{ shirt: 0x6d7478, hair: 0x9a968c }, { shirt: 0x5e5148, hair: 0x2c2622 }, { shirt: 0xb0aca0, hair: 0x6b5a48, odd: true }] });
    C.power = v => { env.u.uDim.value = v; };
  },
  // The Shed. Fluorescent tubes, one less every game.
  shed(C, B, g, ctx) {
    const env = C.env = new Env({ up: 0x2b3336, down: 0x1c2224, fog: 0x0f1517, near: 18, far: 70 });
    C.surface = 'hard'; C.grade = { sat: 0.72, shadow: [0.0, 0.025, 0.025], high: [0.96, 1.04, 0.98], vig: 0.85, grain: 0.06 }; C.beds = { buzz: 0.9, wind: 0.05 }; C.space = 'shed';
    const X = 11, Z = 22, br = mat(env, { map: T.brick() }), mt = mat(env, { map: T.metal() }), flr = mat(env, { map: T.concrete() });
    B.floor(flr, -X, -Z, X, Z, -0.06, { u: 10, v: 20, sub: 2 }); layCourt(B, env, 'hard'); addNet(B, env); C.umpire = addChair(B, env, g, 2.9);
    const o = (l, h) => ({ u: l / 2, v: h / 2, sub: 2.4 }), dk = (l, h) => ({ u: l / 3, v: h / 3, sub: 3.5, col: [0.6, 0.66, 0.68] });
    for (const [a, b, c, d, l] of [[-X, -Z, X, -Z, 22], [X, Z, -X, Z, 22], [-X, Z, -X, -Z, 44], [X, -Z, X, Z, 44]]) { B.wall(br, a, b, c, d, 0, 3, o(l, 3)); B.wall(mt, a, b, c, d, 3, 6.5, dk(l, 3.5)); }
    B.quad(mt, [-X, 6.5, -Z], [0, 9, -Z], [0, 9, Z], [-X, 6.5, Z], { u: 5, v: 14, sub: 3.5, col: [0.4, 0.44, 0.46] }); B.quad(mt, [0, 9, -Z], [X, 6.5, -Z], [X, 6.5, Z], [0, 9, Z], { u: 5, v: 14, sub: 3.5, col: [0.4, 0.44, 0.46] });
    B.quad(mt, [-X, 6.5, -Z], [X, 6.5, -Z], [0, 9, -Z], [0, 9, -Z], { col: [0.4, 0.44, 0.46] });
    B.wall(mat(env, { map: T.canvasScreen() }), -8, -Z + 0.1, 8, -Z + 0.1, 0, 2.9, { u: 6, v: 1, sub: 2 });
    for (let z = -20; z <= 20; z += 5) { B.box(mt, 0, 6.6, z, X * 2, 0.18, 0.18, { col: [0.45, 0.5, 0.5], scale: 2, sub: 3 }); }
    C.tubes = []; for (const z of [-17, -10.5, -4, 4, 10.5, 17]) for (const x of [-4.6, 4.6]) { const m = mat(env, { unlit: true, tint: 0xe9fff4, fog: 0.2 }); B.box(m, x, 6.2, z, 0.18, 0.09, 3.2); B.box(mt, x, 6.3, z, 0.4, 0.08, 3.4, { col: [0.5, 0.55, 0.55] }); C.tubes.push({ l: env.light(x, 5.9, z, 0xdcfff0, 1.15, 13.5), m, on: 1, side: z > 0 ? 0 : 1, z }); }
    C.setTube = (t, v) => { t.on = v; }; C.strobe = 1;
    C.ticks.push(tm => { for (const t of C.tubes) { const fl = t.sick ? (Math.sin(tm * 31 + t.z) + Math.sin(tm * 17.3) > 0.7 ? 0.25 : 1) : 1; t.l.on = t.on * fl * C.strobe * (C.sideDim?.[t.side] ?? 1); t.m.uniforms.uTint.value.setRGB(0.12 + 0.8 * t.l.on, 0.15 + 0.85 * t.l.on, 0.15 + 0.8 * t.l.on); } env.sync(); });
    C.power = (v, side) => { C.sideDim ||= [1, 1]; if (side === undefined) C.sideDim = [v, v]; else C.sideDim[side] = v; };
    C.board = scoreboard(env, g, { x: 0, z: -Z + 0.25, y: 4.6 }); // gallery behind a rail
    const seats = addStand(B, flr, { x: 8.7, z: -4, len: 22, rows: 2, dir: 'x-', y0: 0.2, deep: 0.9 }); seatPeople(C, env, seats, ctx, { first: 3, spread: 2 });
  },
  // The Red Court. Clay, night, fog.
  red(C, B, g, ctx) {
    const env = C.env = new Env({ up: 0x3a3846, down: 0x2a262e, fog: 0x393643, near: 20, far: 84 });
    C.surface = 'clay'; C.grade = { sat: 1, shadow: [0.02, 0.015, 0.05], high: [1.05, 0.98, 0.92], vig: 0.95, grain: 0.07 }; C.beds = { lamps: 0.7, sea: 0.2, wind: 0.12 }; C.space = 'fog'; C.cam.y = 6;
    B.floor(mat(env, { map: T.concrete(), tint: 0x9a5a46 }), -40, -50, 40, 40, -0.1, { u: 30, v: 34, sub: 3 }); layCourt(B, env, 'clay'); addNet(B, env); C.umpire = addChair(B, env, g, 5.2);
    const f = mat(env, { map: T.fence(), mesh: true, double: true }), sc = mat(env, { map: T.canvasScreen() }), P = mat(env, { map: T.metal() });
    for (const [a, b, c, d, l] of [[-12.5, -21, 12.5, -21, 25], [-12.5, 21, -12.5, -21, 42], [12.5, -21, 12.5, 21, 42]]) B.wall(f, a, b, c, d, 0, 4, { u: l * 1.4, v: 5.6, sub: 5 });
    B.wall(sc, -9, -20.9, 9, -20.9, 0, 2.2, { u: 7, v: 1, sub: 2.5 }); for (let x = -12.5; x <= 12.5; x += 5) B.box(P, x, 0, -21.05, 0.1, 4.1, 0.1);
    for (const [x, z] of [[-9.6, -12.5], [9.6, -12.5], [-9.6, 12.5], [9.6, 12.5]]) { const m = addMast(B, env, g, x, z, 8.2, { tone: 0xffe2b8 }); m.side = z > 0 ? 0 : 1; m.l = env.light(x * 0.86, 7.8, z * 0.9, 0xffd9a8, 2.2, 25); C.masts.push(m); }
    C.power = (v, side) => { for (const m of C.masts) if (side === undefined || m.side === side) { m.l.on = v; m.set(v); } env.sync(); };
    C.board = scoreboard(env, g, { x: 0, z: -20.8, y: 3.4, w: 4.8, h: 1.95 });
    const seats = [...addStand(B, P, { x: 9.2, z: -5, len: 15, rows: 2, dir: 'x-', col: [0.55, 0.5, 0.55] }), ...addStand(B, P, { x: -9.4, z: -8, len: 9, rows: 2, dir: 'x+', col: [0.55, 0.5, 0.55] })]; seatPeople(C, env, seats, ctx, { first: 2, spread: 2 });
  },
  // Centre Court. Everyone has come.
  centre(C, B, g, ctx) {
    const env = C.env = new Env({ up: 0xc0b8c4, down: 0x6f6a64, sun: 0x5c4c34, sunDir: [-0.7, 0.5, 0.3], fog: 0xb9afbb, near: 34, far: 120 });
    C.surface = 'grass'; C.grade = { sat: 0.95, shadow: [0.015, 0.01, 0.03], high: [1.06, 1.02, 0.95], vig: 0.45, grain: 0.02 }; C.beds = { crowd: 0.16, wind: 0.08 }; C.space = 'bowl'; C.cam.y = 6.4;
    sky(env, g, '#8d86a4', '#d9c7b8'); B.floor(mat(env, { map: T.grass() }), -14, -26, 14, 30, -0.1, { u: 18, v: 32, sub: 3 }); layCourt(B, env, 'grass'); addNet(B, env); C.umpire = addChair(B, env, g, 8.5);
    const m = mat(env, { map: T.stand() }), sc = mat(env, { map: T.canvasScreen() });
    for (const [a, b, c, d] of [[-11, -21, 11, -21], [-11, 26, -11, -21], [11, -21, 11, 26]]) B.wall(sc, a, b, c, d, 0, 1.25, { u: 12, v: 1, sub: 4 });
    const seats = [...addStand(B, m, { x: 11.05, z: -1, len: 44, rows: 9, dir: 'x-', y0: 0.9, rise: 0.55, deep: 1.05, gap: 1.12 }), ...addStand(B, m, { x: -11.05, z: -1, len: 44, rows: 9, dir: 'x+', y0: 0.9, rise: 0.55, deep: 1.05, gap: 1.12 }), ...addStand(B, m, { x: 0, z: -21.05, len: 24, rows: 9, dir: 'z+', y0: 0.9, rise: 0.55, deep: 1.05, gap: 1.12 })];
    B.box(m, 21.5, 0, -1, 1, 8.4, 46, { scale: 2 }); B.box(m, -21.5, 0, -1, 1, 8.4, 46, { scale: 2 }); B.box(m, 0, 0, -31.3, 44, 8.4, 1, { scale: 2 });
    C.board = scoreboard(env, g, { x: 0, z: -20.7, y: 2.55, w: 5, h: 2 }); srand(26);
    const front = seats.filter(s => s.r < 2 && s.x > 9 && Math.abs(s.z + 2) < 12), used = new Set();
    const G = [0xb8b2ac, 0xa8a6ac, 0x9aa0a4, 0xc4bcae, 0x8f8a94, 0xa79c90]; C.front = front; seatPeople(C, env, front, ctx, { first: 4, spread: 1 }); g.remove(C.crowd.group); const near = C.seats; for (const s of near) used.add(s.x + ',' + s.z);
    const rest = seats.filter(s => !used.has(s.x + ',' + s.z) && rnd() < 0.86).map(s => ({ ...s, far: true, shirt: G[rnd(6) | 0], hair: [0x4c4540, 0x6a625c, 0x857c74, 0x35302e][rnd(4) | 0], skin: 0xc4b9b2 })); C.crowd = new Crowd(env, [...near, ...rest]); C.seats = C.crowd.seats; g.add(C.crowd.group);
    C.power = v => { env.u.uDim.value = v; }; C.warm = k => { env.u.uSunC.value.setRGB(0.36 + 0.5 * k, 0.3 + 0.42 * k, 0.2 + 0.02 * k); env.u.uFog.value.setRGB(0.72 + 0.2 * k, 0.69 + 0.2 * k, 0.73 - 0.16 * k); };
  },
  // The Flat. The sea has gone out. There is a court.
  flat(C, B, g, ctx) {
    const env = C.env = new Env({ up: 0x2e323e, down: 0x1d1f28, fog: 0x11141d, near: 16, far: 78 });
    C.surface = 'sand'; C.grade = { sat: 0.55, shadow: [0.0, 0.008, 0.03], high: [0.95, 0.99, 1.08], vig: 1.05, grain: 0.08 }; C.beds = { sea: 0.35, wind: 0.3, drone: 0.12 }; C.space = 'flat'; C.cam.y = 5.7;
    B.floor(mat(env, { map: T.sand() }), -90, -90, 90, 60, -0.09, { u: 60, v: 50, sub: 4 }); layCourt(B, env, 'sand'); addNet(B, env); C.umpire = addChair(B, env, g, 60);
    for (const [x, z] of [[-9.8, -11], [9.8, -11], [-9.8, 11], [9.8, 11]]) { const m = addMast(B, env, g, x, z, 7.6, { heads: 2, tone: 0xe6f0ff }); m.side = z > 0 ? 0 : 1; m.l = env.light(x * 0.85, 7.2, z * 0.92, 0xd4e2ff, z < 0 ? 2.5 : 1.9, 25); C.masts.push(m); // reflections on the wet
      const r = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 11), mat(env, { map: T.glow(), unlit: true, alpha: true, add: true, vc: false, tint: 0xaab8d8, opacity: 0.22, fog: 0.5 })); r.rotation.x = -Math.PI / 2; r.position.set(x * 0.97, 0.03, z + 2.6); g.add(r); m.r = r; }
    C.power = (v, side) => { for (const m of C.masts) if (side === undefined || m.side === side) { m.l.on = v; m.set(v); m.r.visible = v > 0.1; } env.sync(); };
    const post = mat(env, { map: T.wood() }); for (let i = 0; i < 14; i++) B.box(post, 13 + i * 0.4, 0, 26 - i * 6, 0.22, 2.6, 0.22, { col: [0.4, 0.4, 0.45] });
    const seats = []; srand(11); for (let r = 0; r < 5; r++) for (let i = 0; i < 17; i++) { const z = -19 + i * 1.95 + (r % 2) * 0.9 + rnd(-0.2, 0.2); for (const s of [-1, 1]) if (!(s < 0 && Math.abs(z) < 1.6 && r < 1)) seats.push({ x: s * (10.6 + r * 1.35), z, y: -0.05, ry: -s * Math.PI / 2, r }); }
    for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) seats.push({ x: -10.5 + i * 1.9 + (r % 2) * 0.9, z: -20.5 - r * 1.4, y: -0.05, ry: 0, r });
    const near = seats.filter(s => s.r === 0 && s.x > 0), G = [0x6e7078, 0x5f626c, 0x787880, 0x54565e]; near.sort((a, b) => Math.abs(a.z + 2) - Math.abs(b.z + 2)); seatPeople(C, env, near, ctx, { standing: true }); g.remove(C.crowd.group);
    const used = new Set(C.seats.map(s => s.x + ',' + s.z)); C.crowd = new Crowd(env, [...C.seats, ...seats.filter(s => !used.has(s.x + ',' + s.z)).map(s => ({ ...s, far: true, shirt: G[rnd(4) | 0], hair: 0x2a2a30, skin: 0x8f8f98 }))], { standing: true }); C.seats = C.crowd.seats; g.add(C.crowd.group);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 200, 1, 1), mat(env, { unlit: true, alpha: true, vc: false, tint: 0x11151f, opacity: 0.0, fog: 1 })); water.rotation.x = -Math.PI / 2; water.position.y = 0.05; water.renderOrder = 3; g.add(water);
    C.water = k => { water.visible = k > 0; water.position.y = 0.03 + k * 0.32; water.material.uniforms.uAlpha.value = clamp(k * 1.4, 0, 0.62); }; C.water(0);
    C.board = scoreboard(env, g, { x: 0, z: -19.4, y: 3.1, w: 4.8, h: 1.95 }); B.box(post, -2.2, 0, -19.5, 0.14, 2.2, 0.14); B.box(post, 2.2, 0, -19.5, 0.14, 2.2, 0.14);
  },
};
export { YELLOW, POSE, signTex };
