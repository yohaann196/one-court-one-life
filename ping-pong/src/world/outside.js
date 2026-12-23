// Bits of the outside, seen from the road.
import { THREE, mat } from '../../../engine/gfx/core.js';
import { T, boardTex, rnd, srand } from '../../../engine/gfx/textures.js';
export function sky(env, group, top, mid, { z = 0 } = {}) {
  const t = boardTex(4, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, top); g.addColorStop(0.48, mid); g.addColorStop(1, mid); c.fillStyle = g; c.fillRect(0, 0, 4, 128); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(170, 16, 12), mat(env, { map: t, unlit: true, vc: false, fog: 0, double: true, depthWrite: false })); m.position.z = z; m.renderOrder = -5; group.add(m); return m;
}
export function sanatorium(B, env, x, z, s = 1, lit = 5) {
  const wall = mat(env, { map: T.plaster() }), roof = mat(env, { map: T.concrete() }), win = mat(env, { map: T.windowLit(), unlit: true, fog: 0.45 }), dark = mat(env, { map: T.windowNight() }); srand(lit + 3);
  B.box(wall, x, 0, z, 34 * s, 7.5 * s, 9 * s, { col: [0.62, 0.62, 0.66], scale: 6 }); B.box(roof, x, 7.5 * s, z, 35 * s, 0.7 * s, 10 * s, { col: [0.35, 0.35, 0.4], scale: 6 });
  B.box(wall, x, 7.5 * s, z, 7 * s, 5 * s, 7 * s, { col: [0.6, 0.6, 0.64], scale: 6 }); B.box(roof, x, 12.5 * s, z, 7.8 * s, 0.6 * s, 7.8 * s, { col: [0.35, 0.35, 0.4], scale: 6 });
  let n = 0; for (let r = 0; r < 2; r++) for (let i = 0; i < 12; i++) { const wx = x + (i - 5.5) * 2.7 * s, wy = (1.3 + r * 3.3) * s, on = n < lit && rnd() < 0.4 ? (n++, 1) : 0; B.wall(on ? win : dark, wx - 0.6 * s, z + 4.7 * s, wx + 0.6 * s, z + 4.7 * s, wy, wy + 1.8 * s); }
}
