// Things people wear and carry: a sword, a mask with a padlock on it, and a guard with a gun.
import { THREE, mat, YELLOW } from '../../engine/gfx/core.js';
import { Builder } from '../../engine/gfx/build.js';
import { T, canvas, toTex } from '../../engine/gfx/textures.js';
import { makeGun } from '../../engine/gfx/gun.js';

export const REACH = 0.86; // from the hand to the point
// The hand is at the origin, and the blade runs along +z.
export function sword(env, { plastic = false, col, pole = false } = {}) {
  const g = new THREE.Group(), B = new Builder(g), st = plastic ? mat(env, { tint: col || 0xe8c83a }) : mat(env, { map: T.metal(), tint: 0xe2e8f2, glow: 0x34383e }), gd = mat(env, plastic ? { tint: 0xd84a34 } : { map: T.metal(), tint: 0xb8bcc4, glow: 0x141618, double: true }), gr = mat(env, { tint: 0x241c1a });
  const w0 = plastic ? 0.011 : 0.0062, w1 = plastic ? 0.009 : 0.0028, p = (x, y, z) => [x, y, z]; for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2, b = a + Math.PI / 2, c = Math.cos(a), s = Math.sin(a), d = Math.cos(b), e = Math.sin(b); B.quad(st, p(c * w0, s * w0, 0.03), p(d * w0, e * w0, 0.03), p(d * w1, e * w1, REACH), p(c * w1, s * w1, REACH), { col: i % 2 ? [1, 1, 1] : [0.72, 0.75, 0.8] }); }
  const n = 9, ring = (z, r, k) => { const a = k / n * 6.2832; return [Math.cos(a) * r, Math.sin(a) * r, z]; }; if (!pole) for (let k = 0; k < n; k++) { B.quad(gd, ring(0.05, 0.012, k), ring(0.05, 0.012, k + 1), ring(0.012, 0.058, k + 1), ring(0.012, 0.058, k), { col: k % 2 ? [1, 1, 1] : [0.8, 0.8, 0.82] }); } B.box(gr, 0, -0.011, -0.05, 0.022, 0.022, 0.12); B.box(gd, 0, -0.014, -0.118, 0.028, 0.028, 0.02); B.done(); return g;
}
let thin; const wires = () => thin ||= (() => { const [c, x] = canvas(32, 32); x.clearRect(0, 0, 32, 32); x.fillStyle = '#39443f'; for (let i = 0; i < 32; i += 8) { x.fillRect(i, 0, 1.3, 32); x.fillRect(0, i, 32, 1.3); } const t = toTex(c); t.keep = true; return t; })();
// You can see in through the wire when you are close. Out on the bridge the lights are too bright.
export function mask(env, { dark = true, big = 1 } = {}) {
  const g = new THREE.Group(), front = new THREE.SphereGeometry(1, 12, 9, 0, Math.PI), wire = mat(env, { map: dark ? T.mesh() : wires(), mesh: true, vc: false, double: true }), add = (geo, m, s, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.scale.set(...s); q.position.set(0, y, z); g.add(q); return q; }; wire.uniforms.uUvT.value.set(6, 5, 0, 0);
  const W = 0.128 * big, H = 0.17, D = 0.15; if (dark) add(front, mat(env, { tint: 0x14181a, vc: false }), [W * 0.97, H * 0.97, D * 0.96]); add(front, wire, [W, H, D]); const cloth = mat(env, { map: T.cloth(), vc: false, tint: 0xe4e0d4 }); const rim = add(new THREE.TorusGeometry(1, 0.075, 5, 16), cloth, [W, H, 0.14]); rim.position.z = -0.002; add(new THREE.CylinderGeometry(0.62, 0.95, 1, 9, 1, true, -Math.PI / 2, Math.PI), mat(env, { map: T.cloth(), vc: false, tint: 0xd4d0c4, double: true }), [0.125, 0.12, 0.125], -0.19, 0.012);
  const B = new Builder(g), br = mat(env, { map: T.metal(), tint: 0xf0c050, glow: 0x201804 }), st = mat(env, { tint: 0x2a2c30 }); B.box(st, 0, -0.012, -0.135, W * 2, 0.026, 0.012); for (const s of [-1, 1]) B.box(st, s * W, -0.012, -0.07, 0.012, 0.026, 0.14); B.box(br, 0, -0.055, -0.152, 0.042, 0.042, 0.02); B.done(); g.position.set(0, 0.168, 0.012); return g;
}
export function arm(P, env) { const gun = makeGun(env); gun.g.position.set(0, -0.055, 0.004); P.j.haR.add(gun.g); P.gun = gun; return gun; }
// A circle on the glass in front of you. Nothing is ever in the way of it.
export function ring(env, col = YELLOW, r0 = 0.84) { const m = mat(env, { unlit: true, vc: false, tint: col, fog: 0, double: true, alpha: true }); m.depthTest = false; const q = new THREE.Mesh(new THREE.RingGeometry(r0, 1, 30), m); q.renderOrder = 9; q.visible = false; return q; }
