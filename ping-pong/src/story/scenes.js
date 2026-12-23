// The title, and the road.
import { THREE, Env, mat, YELLOW, clamp, lerp, smooth } from '../../../engine/gfx/core.js';
import { Builder } from '../../../engine/gfx/build.js';
import { T, canvas, toTex, speckle, srand, rnd } from '../../../engine/gfx/textures.js';
import { letter } from '../../../engine/gfx/lettering.js';
import { sky, sanatorium } from '../world/outside.js';
import { Gore } from '../../../engine/gfx/gore.js';
import { TB } from '../pong/physics.js';
import { audio } from '../../../engine/audio/audio.js';

// A table, from above. Sixteen strokes. Then somebody has lost.
export class Title {
  constructor(gore = 1) {
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(36, 1, 0.02, 40); this.t = 0; this.mode = 'menu'; const env = this.env = new Env({ up: 0x3a4044, down: 0x1c1f22, fog: 0x0c0f11, near: 4, far: 16 }); this.scene.background = env.u.uFog.value; this.grade = { sat: 0.85, shadow: [0, 0.01, 0.018], high: [1.04, 1.02, 0.96], vig: 1, grain: 0.06 }; const B = new Builder(this.scene), H = TB.HL, W = TB.HW;
    const [c, x] = canvas(2048, 1140); srand(3); x.fillStyle = '#28504c'; x.fillRect(0, 0, 2048, 1140); for (let i = 0; i < 70; i++) { const a = rnd(2048), b = rnd(1140), r = rnd(40, 220), g = x.createRadialGradient(a, b, 0, a, b, r), q = rnd() < 0.6 ? '10,24,24' : '150,170,150'; g.addColorStop(0, `rgba(${q},.13)`); g.addColorStop(1, `rgba(${q},0)`); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
    x.strokeStyle = '#e4e0d0'; letter(x, 'ONE SERVE,', 1500, 330, 108, 16, 'center'); letter(x, 'ONE LIFE', 1500, 540, 108, 16, 'center'); x.fillStyle = '#e4e0d0'; x.fillRect(0, 0, 2048, 22); x.fillRect(0, 1118, 2048, 22); x.fillRect(0, 0, 22, 1140); x.fillRect(2026, 0, 22, 1140); x.fillRect(0, 565, 1038, 8); speckle(x, 2048, 1140, 18);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(H * 2, W * 2, 24, 14), mat(env, { map: toTex(c, { linear: true, repeat: false }), vc: false })); m.rotation.x = -Math.PI / 2; this.scene.add(m); B.floor(mat(env, { map: T.boards(), tint: 0x8a8478 }), -7, -6, 7, 6, -TB.Y, { u: 7, v: 6, sub: 0.7 }); const mesh = mat(env, { map: T.mesh(), mesh: true, double: true }), tape = mat(env, { map: T.chalk(), double: true }); B.quad(mesh, [0, 0, 0.9], [0, 0, -0.9], [0, 0.14, -0.9], [0, 0.14, 0.9], { u: 26, v: 2 }); B.box(tape, 0, 0.14, 0, 0.012, 0.014, 1.8); B.box(mat(env, { map: T.metal() }), 0, -0.03, 0.91, 0.04, 0.2, 0.03); B.box(mat(env, { map: T.metal() }), 0, -0.03, -0.91, 0.04, 0.2, 0.03); B.done();
    this.gore = new Gore(env, this.scene, [{ y: 0, x0: -H, x1: H, z0: -W, z1: W }], gore); this.light = env.light(-0.3, 1.7, 0.1, 0xfff0d2, 1.75, 4.2); env.light(1.2, 1.6, 0.2, 0xfff0d2, 0.9, 3.4); this.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.02, 1), mat(env, { unlit: true, vc: false, tint: YELLOW, fog: 0 })); this.scene.add(this.ball); this.sh = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.09), mat(env, { map: T.blob(), unlit: true, alpha: true, vc: false, tint: 0, offset: 3 })); this.sh.rotation.x = -Math.PI / 2; this.scene.add(this.sh); this.a = [-1.3, 0]; this.b = [1.3, 0.2]; this.n = 0; this.k = 9; this.ev = [];
  }
  start() { this.on = true; this.next = 1.2; }
  at(s, f) { this.ev.push({ s, f }); }
  update(dt) {
    this.t += dt; const c = this.cam, t = this.t, tall = c.aspect < 1, X = tall ? 0.6 : 0.02, a = tall ? 1.05 : Math.max(1, 1.7 / Math.max(1.3, c.aspect)), D = 0.62; c.position.set(X + Math.sin(t * 0.09) * 0.05, 2.15 * a, 0.95 * a + Math.sin(t * 0.13) * 0.03); c.lookAt(X + Math.sin(t * 0.07) * 0.02, 0, 0.12); for (const e of [...this.ev]) if ((e.s -= dt) <= 0) { this.ev.splice(this.ev.indexOf(e), 1); e.f(); }
    if (this.on && (this.next -= dt) <= 0) { if (this.n < 16) { this.n++; const s = this.n % 2 ? 1 : -1; audio.hit({ power: 0.3, pan: -s * 0.5, dist: 0.5 }); this.a = this.b; this.b = [s * 1.42, rnd(-0.6, 0.5)]; this.k = 0; this.next = D; this.bn = false; } else { this.n = 0; this.next = 15; this.at(2.6, () => audio.cock(0.5)); this.at(4.1, () => { audio.shot({ pan: 0.5, dist: 0.25 }); audio.splat(0.4); this.gore.burst({ x: 1.75, y: 0.55, z: 0.1 }, { x: -1, y: -0.05, z: 0.05 }, 240, 4.6, 0.42); this.light.on = 0.25; this.env.sync(); this.at(0.08, () => { this.light.on = 1; this.env.sync(); }); }); this.at(5.6, () => audio.thud(0.5)); } }
    this.k += dt / D; const k = this.k, p = this.ball.position, q = 0.7; this.ball.visible = this.sh.visible = k < 1.02 || (this.n === 0 && this.next > 0 && this.t > 4); if (k <= 1) { p.x = lerp(this.a[0], this.b[0], k); p.z = lerp(this.a[1], this.b[1], k); p.y = k < q ? 0.02 + 0.2 * (1 - k / q) + 0.75 * (k / q) * (1 - k / q) : 0.02 + 0.22 * Math.sin((k - q) / (1 - q) * 1.6); if (k > q && !this.bn) { this.bn = true; audio.bounce({ v: 0.4, pan: p.x / 3, dist: 0.4 }); } } else if (this.n === 0) { p.x += dt * 0.6 * Math.max(0, 1 - (k - 1) * 0.12); p.y = Math.max(-TB.Y + 0.02, p.y - dt * 2.4); }
    this.sh.position.set(p.x, 0.006, p.z); this.sh.visible &&= p.x < H1; this.gore.update(dt, c);
  }
}
const H1 = TB.HL;

// The road across. kind: 'drive' (arrival), 'away' (leaving, morning)
export class Causeway {
  constructor(kind) {
    this.kind = kind; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(kind === 'drive' ? 58 : 64, 1, 0.05, 260); this.t = 0; this.d = 0; this.x = 0; this.yaw = 0; this.pitch = 0; this.pausable = kind !== 'drive'; this.mode = 'walk'; const night = kind === 'out', away = kind === 'away';
    const env = this.env = new Env(night ? { up: 0x5a6278, down: 0x363b4a, fog: 0x1a1f2c, near: 7, far: 70 } : away ? { up: 0xa8a6b4, down: 0x67656a, fog: 0xb0aab4, near: 6, far: 62 } : { up: 0x565768, down: 0x34343e, fog: 0x4b4b5b, near: 6, far: 58 }); this.scene.background = env.u.uFog.value;
    this.grade = night ? { sat: 0.55, shadow: [0, 0.008, 0.03], high: [0.95, 0.99, 1.08], vig: 0.95, grain: 0.07 } : { sat: 0.72, shadow: [0.015, 0.015, 0.04], high: [1.02, 1, 0.97], vig: 0.8, grain: away ? 0.03 : 0.07 }; const B = new Builder(this.scene), N = 260; this.len = N;
    if (!night) sky(env, this.scene, away ? '#8f8ba0' : '#2f3040', away ? '#b0aab4' : '#4b4b5b', { z: -60 }); B.floor(mat(env, { map: T.sand() }), -70, -N - 60, 70, 20, -0.3, { u: 50, v: 120, sub: 9 }); B.floor(mat(env, { map: T.concrete(), tint: 0x9a968e }), -2.1, -N - 30, 2.1, 20, 0, { u: 2, v: 150, sub: 4 }); for (const s of [-1, 1]) B.box(mat(env, { map: T.concrete() }), s * 2.2, -0.3, -N / 2, 0.2, 0.42, N + 80, { sub: 6, scale: 2, col: [0.6, 0.6, 0.62] });
    const w = mat(env, { map: T.wood() }); srand(9); for (let z = 6; z > -N; z -= 7) for (const s of [-1, 1]) { B.box(w, s * 2.9 + rnd(-0.1, 0.1), -0.3, z, 0.16, 1.9 + rnd(0.3), 0.16, { col: [0.5, 0.48, 0.48] }); B.box(w, s * 2.9, 1.25, z, 0.19, 0.16, 0.19, { col: [1.7, 1.65, 1.5] }); }
    if (kind === 'drive') { sanatorium(B, env, 0, -N + 4, 1.1, 5); this.env.light(0, 0.8, -4, 0xfff0c8, 1.5, 20); this.sea = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat(env, { unlit: true, alpha: true, vc: false, tint: 0x3c3d4c, opacity: 0.8 })); this.sea.rotation.x = -Math.PI / 2; this.sea.position.set(0, -0.2, -100); this.sea.renderOrder = 2; this.scene.add(this.sea); this.dash = new THREE.Group(); const D = new Builder(this.dash), dk = mat(env, { unlit: true, tint: 0x0b0c0f, fog: 0 }); D.box(dk, 0, -0.62, -0.75, 2.6, 0.3, 0.5); for (const s of [-1, 1]) D.box(dk, s * 0.8, -0.5, -0.8, 0.09, 1.4, 0.08); // the car: dashboard, pillars, roof, mirror
       D.box(dk, 0, 0.385, -0.8, 2.6, 0.4, 0.1); D.box(dk, 0.3, 0.27, -0.78, 0.32, 0.085, 0.04); D.box(dk, 0.3, 0.34, -0.78, 0.03, 0.08, 0.03); D.done(); this.scene.add(this.dash); }
    B.done(); audio.space(night ? 'flat' : 'open'); audio.beds(kind === 'drive' ? { sea: 0.4, wind: 0.2, drone: 0.05 } : { sea: 0.5, wind: 0.35, ...(night ? { drone: 0.1 } : {}) });
  }
  update(dt, inp) {
    this.t += dt; const c = this.cam, k = this.kind; if (k === 'drive') { this.d += dt * (this.v ??= 8.5); const j = Math.sin(this.t * 17) * 0.006 + Math.sin(this.t * 5.3) * 0.012; c.position.set(Math.sin(this.t * 0.4) * 0.12, 1.25 + j, 4 - this.d); c.rotation.set(0.02, Math.sin(this.t * 0.31) * 0.03, j * 0.4); this.dash.position.copy(c.position); this.dash.rotation.copy(c.rotation); this.env.lights[0].pos.set(0, 0.9, -this.d - 4); this.env.sync(); return; }
    if (!this.held) { this.yaw = clamp(this.yaw - inp.lx, -1.9, 1.9); this.pitch = clamp(this.pitch - inp.ly, -0.8, 0.8); const sp = inp.run ? 5 : 3.4, f = -inp.mz * Math.cos(this.yaw) - inp.mx * Math.sin(-this.yaw), s = inp.mx * Math.cos(this.yaw) + inp.mz * Math.sin(this.yaw); this.vd = (this.vd || 0) + (f * sp - (this.vd || 0)) * Math.min(1, dt * 7); this.d = Math.max(0, this.d + this.vd * dt); this.x = clamp(this.x + s * sp * 0.7 * dt, -1.6, 1.6); this.st = (this.st || 0) + Math.abs(this.vd) * dt; if (this.st > 0.85) { this.st = 0; audio.step('grit', 0.8, this.ft = -(this.ft || 0.12)); } }
    c.position.set(this.x, 1.62 + Math.sin(this.d * 3.7) * 0.022, 4 - this.d); c.rotation.set(this.pitch, this.yaw, 0, 'YXZ');
  }
}
void smooth;
