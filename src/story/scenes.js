// Places that are neither the club nor a match: the title, the causeway.
import { THREE, Env, mat, YELLOW, clamp, lerp, smooth } from '../gfx/core.js';
import { Builder } from '../gfx/build.js';
import { T, canvas, toTex, speckle, srand, rnd, boardTex } from '../gfx/textures.js';
import { letter } from '../gfx/lettering.js';
import { clubhouse, addMast, sky, addNet } from '../world/courts.js';
import { audio } from '../audio/audio.js';

export class Title {
  constructor(seen = 0) {
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(34, 1, 0.1, 200); this.t = 0; this.mode = 'menu';
    const env = this.env = new Env({ up: 0x34384a, down: 0x1c1d24, fog: 0x14161f, near: 24, far: 74 }); this.scene.background = env.u.uFog.value; this.grade = { sat: 0.9, shadow: [0, 0.006, 0.02], high: [1.02, 1.02, 1], vig: 0.9, grain: 0.06 }; const B = new Builder(this.scene);
    const [c, x] = canvas(2048, 1024); srand(3); x.fillStyle = '#46645f'; x.fillRect(0, 0, 2048, 1024); for (let i = 0; i < 60; i++) { const a = rnd(2048), b = rnd(1024), r = rnd(40, 200), g = x.createRadialGradient(a, b, 0, a, b, r), q = rnd() < 0.6 ? '20,34,34' : '170,180,160'; g.addColorStop(0, `rgba(${q},.13)`); g.addColorStop(1, `rgba(${q},0)`); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); }
    x.strokeStyle = '#e4e0d0'; letter(x, 'ONE COURT,', 1024, 250, 200, 21, 'center'); letter(x, 'ONE LIFE', 1024, 560, 200, 21, 'center'); x.fillStyle = '#e4e0d0'; x.fillRect(0, 858, 2048, 15); x.fillRect(1018, 836, 13, 24); x.fillRect(60, 0, 11, 866); x.fillRect(1977, 0, 11, 866); x.fillRect(200, 0, 11, 866); x.fillRect(1837, 0, 11, 866); speckle(x, 2048, 1024, 22);
    const m = mat(env, { map: toTex(c, { linear: true, repeat: false }) }); B.floor(m, -16, -8, 16, 8, 0, { sub: 1 }); B.floor(mat(env, { map: T.concrete(), tint: 0x50605e }), -60, -60, 60, 30, -0.5, { u: 40, v: 30, sub: 5 }); addNet(B, env, { z: -9.5 }); B.done();
    env.light(-7, 6, -3, 0xe8f0ff, 2.1, 17); env.light(7, 6, 1, 0xe8f0ff, 2.0, 17); this.lamp = env.lights[1]; this.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), mat(env, { unlit: true, vc: false, tint: YELLOW, fog: 0 })); this.scene.add(this.ball);
    this.sh = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.6), mat(env, { map: T.blob(), unlit: true, alpha: true, vc: false, tint: 0, offset: 3 })); this.sh.rotation.x = -Math.PI / 2; this.scene.add(this.sh); this.a = [-7, -1.2]; this.b = [7, 1]; this.n = 0; this.k = 1; this.end = 0; void seen;
  }
  start() { if (this.on) return; this.on = true; this.next = 0.8; }
  update(dt) {
    this.t += dt; const c = this.cam, t = this.t, far = Math.max(1, 1.78 / Math.max(1.3, c.aspect)); c.position.set(Math.sin(t * 0.07) * 1.2, (17.5 + Math.sin(t * 0.11) * 0.3) * far, 17.5 * far); c.lookAt(Math.sin(t * 0.05) * 0.5, 0, 1.6); this.lamp.on = Math.sin(t * 23) + Math.sin(t * 9.1) > 1.72 ? 0.35 : 1; this.env.sync();
    if (this.on && (this.next -= dt) <= 0) { // sixteen notes, sixteen strokes. Then it always stops
      if (this.n < 16) { this.n++; audio.note(this.n, { g: 0.42 }); audio.hit({ power: 0.25, pan: this.n % 2 ? 0.5 : -0.5, dist: 0.9 }); this.a = this.b; this.b = [(this.n % 2 ? -1 : 1) * rnd(5.4, 7.4), rnd(-3.4, 3.4)]; this.k = 0; this.next = 1.02; this.bn = false; } else { this.n = 0; this.next = 9; this.end = 0.001; }
    }
    this.k += dt / 1.02; const k = this.k, p = this.ball.position; if (k <= 1) { this.end = 0; p.x = lerp(this.a[0], this.b[0], k); p.z = lerp(this.a[1], this.b[1], k); const q = 0.72, y0 = k < q ? 4 * (k / q) * (1 - k / q) * 1.7 + 0.9 * (1 - k / q) : 4 * ((k - q) / 0.56) * (1 - (k - q) / 0.56) * 0.9; p.y = Math.max(0.13, y0); if (k > q && !this.bn) { this.bn = true; audio.bounce({ v: 0.4, pan: p.x / 9, dist: 0.7 }); } } else { this.end += dt; p.y = Math.max(0.13, Math.abs(Math.sin(this.end * 7)) * 0.7 * Math.exp(-this.end * 2)); if (this.end < 5) { p.x += (this.b[0] > 0 ? 0.5 : -0.5) * dt * (1 - this.end / 5); } }
    this.sh.position.set(p.x, 0.02, p.z); this.sh.scale.setScalar(1 + p.y * 0.3);
  }
}

// The road across. kind: 'drive' (arrival), 'out' (walking to the Flat, night), 'away' (leaving, morning)
export class Causeway {
  constructor(kind) {
    this.kind = kind; this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(kind === 'drive' ? 58 : 64, 1, 0.05, 260); this.t = 0; this.d = 0; this.x = 0; this.yaw = 0; this.pitch = 0; this.pausable = kind !== 'drive'; this.mode = 'walk'; const night = kind === 'out', away = kind === 'away';
    const env = this.env = new Env(night ? { up: 0x5a6278, down: 0x363b4a, fog: 0x1a1f2c, near: 7, far: 70 } : away ? { up: 0xa8a6b4, down: 0x67656a, fog: 0xb0aab4, near: 6, far: 62 } : { up: 0x565768, down: 0x34343e, fog: 0x4b4b5b, near: 6, far: 58 }); this.scene.background = env.u.uFog.value;
    this.grade = night ? { sat: 0.55, shadow: [0, 0.008, 0.03], high: [0.95, 0.99, 1.08], vig: 0.95, grain: 0.07 } : { sat: 0.72, shadow: [0.015, 0.015, 0.04], high: [1.02, 1, 0.97], vig: 0.8, grain: away ? 0.03 : 0.07 }; const B = new Builder(this.scene), N = 260; this.len = N;
    if (!night) sky(env, this.scene, away ? '#8f8ba0' : '#2f3040', away ? '#b0aab4' : '#4b4b5b', { z: -60 }); B.floor(mat(env, { map: T.sand() }), -70, -N - 60, 70, 20, -0.3, { u: 50, v: 120, sub: 9 }); B.floor(mat(env, { map: T.concrete(), tint: 0x9a968e }), -2.1, -N - 30, 2.1, 20, 0, { u: 2, v: 150, sub: 4 }); for (const s of [-1, 1]) B.box(mat(env, { map: T.concrete() }), s * 2.2, -0.3, -N / 2, 0.2, 0.42, N + 80, { sub: 6, scale: 2, col: [0.6, 0.6, 0.62] });
    const w = mat(env, { map: T.wood() }); srand(9); for (let z = 6; z > -N; z -= 7) for (const s of [-1, 1]) { B.box(w, s * 2.9 + rnd(-0.1, 0.1), -0.3, z, 0.16, 1.9 + rnd(0.3), 0.16, { col: [0.5, 0.48, 0.48] }); B.box(w, s * 2.9, 1.25, z, 0.19, 0.16, 0.19, { col: [1.7, 1.65, 1.5] }); }
    if (kind === 'drive') { clubhouse(B, env, 0, -N + 4, 1.1, 5); this.env.light(0, 0.8, -4, 0xfff0c8, 1.5, 20); this.sea = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), mat(env, { unlit: true, alpha: true, vc: false, tint: 0x3c3d4c, opacity: 0.8 })); this.sea.rotation.x = -Math.PI / 2; this.sea.position.set(0, -0.2, -100); this.sea.renderOrder = 2; this.scene.add(this.sea); this.dash = new THREE.Group(); const D = new Builder(this.dash), dk = mat(env, { unlit: true, tint: 0x0b0c0f, fog: 0 }); D.box(dk, 0, -0.62, -0.75, 2.6, 0.3, 0.5); D.box(dk, -0.98, -0.5, -0.8, 0.08, 1.4, 0.08); D.box(dk, 0.98, -0.5, -0.8, 0.08, 1.4, 0.08); D.box(dk, 0, 0.46, -0.8, 2.4, 0.3, 0.1); D.box(dk, 0.08, 0.3, -0.78, 0.34, 0.1, 0.04); D.done(); this.scene.add(this.dash); }
    if (night) { for (const x of [-8, 8]) for (const z of [0, -18]) { const m = addMast(B, env, this.scene, x, -N - 12 + z, 11, { heads: 3, tone: 0xe6f0ff }); (this.masts ||= []).push(m); } }
    B.done(); audio.space(night ? 'flat' : 'open'); audio.beds(kind === 'drive' ? { sea: 0.4, wind: 0.2, drone: 0.05 } : { sea: 0.5, wind: 0.35, ...(night ? { drone: 0.1 } : {}) });
  }
  update(dt, inp) {
    this.t += dt; const c = this.cam, k = this.kind; if (k === 'drive') { this.d += dt * (this.v ??= 8.5); const j = Math.sin(this.t * 17) * 0.006 + Math.sin(this.t * 5.3) * 0.012; c.position.set(Math.sin(this.t * 0.4) * 0.12, 1.25 + j, 4 - this.d); c.rotation.set(0.02, Math.sin(this.t * 0.31) * 0.03, j * 0.4); this.dash.position.copy(c.position); this.dash.rotation.copy(c.rotation); this.env.lights[0].pos.set(0, 0.9, -this.d - 4); this.env.sync(); return; }
    if (!this.held) { this.yaw = clamp(this.yaw - inp.lx, -1.9, 1.9); this.pitch = clamp(this.pitch - inp.ly, -0.8, 0.8); const sp = inp.run ? 5 : 3.4, f = -inp.mz * Math.cos(this.yaw) - inp.mx * Math.sin(-this.yaw), s = inp.mx * Math.cos(this.yaw) + inp.mz * Math.sin(this.yaw); this.vd = (this.vd || 0) + (f * sp - (this.vd || 0)) * Math.min(1, dt * 7); this.d = Math.max(0, this.d + this.vd * dt); this.x = clamp(this.x + s * sp * 0.7 * dt, -1.6, 1.6); this.st = (this.st || 0) + Math.abs(this.vd) * dt; if (this.st > 0.85) { this.st = 0; audio.step('grit', 0.8, this.ft = -(this.ft || 0.12)); } }
    c.position.set(this.x, 1.62 + Math.sin(this.d * 3.7) * 0.022, 4 - this.d); c.rotation.set(this.pitch, this.yaw, 0, 'YXZ'); for (const m of this.masts || []) m.face(c);
  }
}
void smooth; void boardTex;
