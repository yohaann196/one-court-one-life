// The room at the top of the front page. One thing from each game is lying on a table, and five people are watching you
// through a window. It is drawn by the same engine as the games.
import { THREE, Screen, Env, mat, YELLOW } from '../engine/gfx/core.js';
import { Builder } from '../engine/gfx/build.js';
import { T, srand, rnd } from '../engine/gfx/textures.js';
import { Watchers } from '../engine/gfx/watchers.js';
import { makeGun } from '../engine/gfx/gun.js';
import { sword } from '../blade/src/kit.js';
import { dart } from '../darts/src/dart.js';

const Y = 0.86, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
class Hall {
  constructor() {
    const scene = this.scene = new THREE.Scene(), env = this.env = new Env({ up: 0x2a3634, down: 0x161a1a, fog: 0x050707, near: 6, far: 17 }); scene.background = env.u.uFog.value; const B = this.B = new Builder(scene), M = this.M = new Proxy({}, { get: (t, k) => t[k] ||= mat(env, { map: T[k]() }) }); srand(9);
    B.floor(M.boards, -9, -4.2, 9, 5, 0, { u: 9, v: 6, sub: 0.8, col: [0.62, 0.6, 0.62] }); B.wall(M.tile, -9, -4.2, 9, -4.2, 0, 5, { u: 18, v: 5, sub: 0.7, col: [0.56, 0.72, 0.68] }); B.ceil(M.boards, -9, -4.2, 9, 5, 5, { u: 6, v: 4, sub: 1.4, col: [0.3, 0.3, 0.3] }); for (const x of [-6.4, 6.4]) B.box(M.concrete, x, 0, -3.9, 0.6, 5, 0.6, { col: [0.6, 0.66, 0.64], sub: 0.8 });
    this.W = new Watchers(this, { y: 2.72, z: -4.12 }); for (const x of [-2.6, 0, 2.6]) env.light(x, 2.5, -3.2, 0xffb060, 0.75, 3.4);
    // the table, and the lamp over it
    const top = new THREE.Group(); this.top = top; scene.add(top); const C = new Builder(top), felt = mat(env, { tint: 0x2c6a58 }), line = mat(env, { map: T.chalk() }), wd = M.wood; C.box(wd, 0, Y - 0.09, 0, 2.3, 0.066, 1.12, { col: [0.5, 0.4, 0.34], sub: 0.3 }); C.floor(felt, -1.12, -0.54, 1.12, 0.54, Y, { sub: 0.14 }); for (const [a, b, c, d] of [[-1.12, -0.54, 1.12, -0.515], [-1.12, 0.515, 1.12, 0.54], [-1.12, -0.54, -1.095, 0.54], [1.095, -0.54, 1.12, 0.54]]) C.floor(line, a, b, c, d, Y + 0.002, { col: [0.8, 0.8, 0.72] }); for (const x of [-1, 1]) for (const z of [-0.44, 0.44]) C.box(wd, x, 0, z, 0.08, Y - 0.06, 0.08, { col: [0.45, 0.36, 0.3] }); C.done();
    this.swing = new THREE.Group(); this.swing.position.set(0, 5.75, 0); top.add(this.swing); const L = new Builder(this.swing), mt = mat(env, { tint: 0x1c3a34, double: true }), n = 9, p = (i, r, y) => [Math.sin(i / n * 6.2832) * r, y, Math.cos(i / n * 6.2832) * r]; L.box(mt, 0, -2.5, 0, 0.016, 2.5, 0.016); for (let i = 0; i < n; i++) { L.quad(mt, p(i, 0.34, -2.76), p(i + 1, 0.34, -2.76), p(i + 1, 0.06, -2.5), p(i, 0.06, -2.5), { col: i % 2 ? [1, 1, 1] : [0.8, 0.8, 0.8] }); } L.done(); this.bulbM = mat(env, { unlit: true, tint: 0xfff0c0, fog: 0 }); this.bulb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 0), this.bulbM); this.bulb.position.y = -2.74; this.swing.add(this.bulb); this.lamp = env.light(0, 2.1, 0, 0xffdca0, 2.5, 4.2); this.low = env.light(0, 1.25, 0.9, 0xff9a60, 0.5, 2);
    this.things(); B.done(); this.next = 9; this.out = 0; this.t = 0;
  }
  put(o, x, z, y = 0, rx = 0, ry = 0, rz = 0, s = 1) { const g = new THREE.Group(); g.add(o); o.rotation.set(rx, 0, rz); g.rotation.y = ry; g.position.set(x, Y + y, z); g.scale.setScalar(s); this.top.add(g); return g; }
  things() { // bigger than life, so that you can tell what they are
    const { env } = this, flat = (map, x, z, w, r, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w), mat(env, { map, alpha: true, vc: false, offset: 4, ...o })); m.position.set(x, Y + 0.004, z); m.rotation.set(-Math.PI / 2, 0, r); this.top.add(m); }, dark = T.blob();
    const box = (fn) => { const g = new THREE.Group(), K = new Builder(g); fn(K); K.done(); return g; }, round = (K, m, R, n, col = [1, 1, 1]) => { const p = (i, [y, r]) => [Math.sin(i / n * 6.2832) * r, y, Math.cos(i / n * 6.2832) * r]; for (let j = 0; j < R.length - 1; j++) for (let i = 0; i < n; i++) K.quad(m, p(i, R[j]), p(i + 1, R[j]), p(i + 1, R[j + 1]), p(i, R[j + 1]), { col: col.map(c => c * (i % 2 ? 1 : 0.86)) }); };
    const gun = makeGun(env); flat(dark, 0.02, 0.22, 0.62, 0); this.put(gun.g, 0.16, 0.14, 0.05, 0, Math.PI + 0.35, Math.PI / 2, 2.3); // the gun
    const red = mat(env, { tint: 0xc4342c }), bat = box(K => { round(K, red, [[0, 0.001], [0, 0.2], [0.026, 0.2], [0.026, 0.001]], 12); K.box(this.M.wood, 0, 0, 0.29, 0.066, 0.034, 0.2, { col: [1.2, 1, 0.8] }); K.box(mat(env, { tint: YELLOW }), 0, -0.001, 0.36, 0.07, 0.037, 0.035); }); flat(dark, -0.72, 0.12, 0.6, 0); this.put(bat, -0.74, 0.1, 0.004, 0, 0.7); const ball = box(K => round(K, mat(env, { tint: 0xf4f0dc, glow: 0x201e18 }), [[0, 0.004], [0.012, 0.03], [0.04, 0.044], [0.068, 0.03], [0.08, 0.004]], 8)); this.ball = this.put(ball, -0.36, 0.36, 0.002);
    const sw = sword(env); this.put(sw, -0.86, -0.22, 0.08, 0.055, 1.44, 0, 1.75); flat(dark, 0, -0.26, 1.2, 0, { opacity: 0.7 }); // the sword, along the back
    const D = dart(env, 0xe83a2c); this.put(D, 0.62, 0.02, 0.0, 1.35, 0.3, 0, 2.6).rotation.x = 0; D.rotation.x = -1.3; flat(dark, 0.62, -0.02, 0.2, 0);
    const cols = [0xd8f03a, 0xf4f0e0, 0xc4342c, 0x2a2c34], chips = box(K => { for (const [x, z, n] of [[0, 0, 6], [0.13, 0.05, 4], [0.03, 0.13, 2]]) for (let i = 0; i < n; i++) { const q = new THREE.Group(), Q = new Builder(q); round(Q, mat(env, { tint: cols[(i + n) % 4] }), [[0, 0.056], [0.02, 0.056], [0.02, 0.001]], 9); Q.done(); q.position.set(x + rnd(-0.005, 0.005), i * 0.0215, z); q.rotation.y = i; K.group.add(q); } }); this.put(chips, 0.88, 0.1); flat(dark, 0.94, 0.16, 0.42, 0);
    flat(T.splat(1), -0.02, 0.02, 0.62, 1.1, { tint: 0xffffff }); flat(T.splat(2), 0.5, 0.3, 0.3, 2.1);
  }
  update(dt) {
    const t = this.t += dt; this.next -= dt; if (this.next < 0) { this.out = 0.9; this.next = 13 + Math.random() * 8; } const was = this.out > 0; this.out -= dt; if (was && this.out <= 0) this.hello = 3.4; this.hello = (this.hello || 0) - dt; this.W.wave = this.hello > 0; // the lamp goes out. When it comes back, somebody is waving at you
    const k = this.out > 0 ? (this.out > 0.78 && this.out < 0.84 ? 0.7 : 0) : Math.sin(t * 13) + Math.sin(t * 5.1) > 1.86 ? 0.72 : 1, a = Math.sin(t * 0.9) * 0.05, b = Math.sin(t * 0.71 + 1) * 0.03; this.swing.rotation.set(b, 0, a); this.lamp.on = k; this.low.on = k; const q = this.top.position; this.lamp.pos.set(q.x + Math.sin(a) * 2.8, 2.1, q.z - Math.sin(b) * 2.8); this.low.pos.set(q.x, 1.25, q.z + 0.9); this.bulbM.uniforms.uTint.value.setScalar(0.12 + k * 0.88); this.ball.position.x = -0.36 + Math.sin(t * 0.6) * 0.03; this.ball.children[0].rotation.z = -Math.sin(t * 0.6) * 0.7; this.W.update(dt); this.env.sync();
  }
}

// Returns false when this browser can't draw it. Then the picture behind it stays.
export function hero(canvas) {
  let S; const box = canvas.parentElement, size = () => [Math.max(2, box.clientWidth), Math.max(2, box.clientHeight)]; try { S = new Screen(canvas, { size, lines: 330 }); } catch { return false; } S.u.uFade.value = 1; S.grade({ sat: 0.95, grain: 0.05, vig: 0.5, shadow: [0, 0.004, 0.006], high: [1.06, 1, 0.92], jitter: 1 });
  const H = new Hall(), cam = new THREE.PerspectiveCamera(40, 1, 0.1, 40), m = { x: 0, y: 0, px: 0, py: 0 }; let last = 0, on = true, seen = true, dead = false; new ResizeObserver(() => S.resize()).observe(box);
  addEventListener('pointermove', e => { m.x = e.clientX / innerWidth * 2 - 1; m.y = e.clientY / innerHeight * 2 - 1; }, { passive: true }); new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(box); canvas.addEventListener('webglcontextlost', () => { dead = true; canvas.classList.remove('on'); });
  // tall: a phone. You can't see the whole window at once, so the view goes slowly along it
  const frame = now => { if (dead) return; requestAnimationFrame(frame); if (!seen || document.hidden || now - last < 31) return; const dt = Math.min(0.1, (now - last) / 1000); last = now; const A = S.aspect, tall = A < 1.05, k = 1 - Math.exp(-dt * 3); m.px += (m.x - m.px) * k; m.py += (m.y - m.py) * k;
    H.top.position.set(tall ? 0 : Math.min(1.15, 0.5 * A - 0.2), 0, tall ? 0.75 : 1.25); H.top.rotation.y = tall ? 0 : -0.16; H.update(dt); const s = tall ? Math.sin(H.t * 0.16) * 1.5 : 0; cam.fov = tall ? 56 : A < 1.5 ? 46 : 40; cam.position.set(s * 0.5 + m.px * 0.22, 2.12 - m.py * 0.12, tall ? 3.7 : 4.9); cam.lookAt(V3(s, tall ? 1.6 : 1.72, -2)); if (cam.aspect !== A || cam.f !== cam.fov) { cam.aspect = A; cam.f = cam.fov; cam.updateProjectionMatrix(); }
    S.render(H.scene, cam, H.t); if (on) { on = false; canvas.classList.add('on'); } };
  requestAnimationFrame(frame); return H;
}
