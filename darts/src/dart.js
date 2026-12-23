// A dart. The front page has one on its table, too.
import { THREE, mat, YELLOW } from '../../engine/gfx/core.js';
import { Builder } from '../../engine/gfx/build.js';
import { T } from '../../engine/gfx/textures.js';

export function dart(env, flight = YELLOW) { // the point is at the origin; the rest of it is behind, along +z
  const g = new THREE.Group(), B = new Builder(g), st = mat(env, { map: T.metal(), tint: 0xc8ccd4, glow: 0x18181a }), f = mat(env, { tint: flight, double: true, glow: 0x101008 }), dk = mat(env, { tint: 0x2a2624 });
  B.box(st, 0, -0.0012, 0.018, 0.0024, 0.0024, 0.036); B.box(st, 0, -0.0042, 0.062, 0.0084, 0.0084, 0.052); B.box(dk, 0, -0.002, 0.108, 0.004, 0.004, 0.04); for (const [w, h] of [[0.04, 0.0014], [0.0014, 0.04]]) B.box(f, 0, -h / 2, 0.142, w, h, 0.036); B.done(); return g;
}
