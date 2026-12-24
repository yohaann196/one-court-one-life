// The one guard who is on duty at night. He walks round and round with a torch, and he can see, and he can hear.
import { THREE, mat, clamp } from '../../engine/gfx/core.js';
import { audio } from '../../engine/audio/audio.js';
import { ui } from '../../engine/ui.js';
import { V3 } from './view.js';
import { VOICE } from './cast.js';
import { UPSTAIRS, SNEAK } from './explore.js';

const FAR = 7, WIDE = Math.cos(0.5), HEAR = 5;
// Can you see p from g? Only the tall boxes are in the way
export function clear(g, p, solids) { for (const s of solids) { if (!s.tall) continue; let a = 0, b = 1, ok = true; for (const [k, lo, hi] of [['x', s.x0, s.x1], ['z', s.z0, s.z1]]) { const d = p[k] - g[k]; if (Math.abs(d) < 1e-6) { if (g[k] < lo || g[k] > hi) ok = false; continue; } let t0 = (lo - g[k]) / d, t1 = (hi - g[k]) / d; if (t0 > t1) [t0, t1] = [t1, t0]; a = Math.max(a, t0); b = Math.min(b, t1); } if (ok && a < b) return false; } return true; }
// How quickly he notices you, from 0 (not at all) to about 4 a second. ry: which way he is facing
export function notice(g, ry, p, solids, running) {
  const dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz), open = clear(g, p, solids); if (d < 1.2 && open) return 4; const c = (dx * Math.sin(ry) + dz * Math.cos(ry)) / (d || 1); let n = 0; if (open && d < FAR && c > WIDE) n = 3 - 2 * d / FAR; if (running && d < HEAR) n = Math.max(n, 1.2); return n;
}
function torch(v, G) {
  const L = [v.env.light(0, 3, 0, 0xfff0c0, 1.7, 3.6), v.env.light(0, 3, 0, 0xfff0c0, 1.2, 2.6)], m = mat(v.env, { unlit: true, vc: false, alpha: true, add: true, double: true, fog: 0, tint: 0xfff0c0, opacity: 0.07 }), g = new THREE.ConeGeometry(1.5, 5.4, 10, 1, true); g.translate(0, -2.7, 0); g.rotateX(-Math.PI / 2 - 0.13); const cone = new THREE.Mesh(g, m); cone.renderOrder = 5; v.scene.add(cone);
  return on => { const r = G.root, a = r.rotation.y, s = Math.sin(a), c = Math.cos(a), h = v.Y; L[0].pos.set(r.position.x + s * 3, h + 0.7, r.position.z + c * 3); L[1].pos.set(r.position.x + s * 1.3, h + 0.9, r.position.z + c * 1.3); for (const l of L) l.on = on ? 1 : 0; cone.visible = on; cone.position.set(r.position.x + s * 0.3, h + 1.25, r.position.z + c * 0.3); cone.rotation.y = a; };
}
// Round and round. If he sees you for long enough, you stop walking about, and you get back the word in end
export function prowl(v, G, R, end) {
  let i = 0, sus = 0, said = false, beat = 0; const beam = torch(v, G), go = () => { const [x, z] = R[i++ % R.length]; G.path = { x, z, ry: G.root.rotation.y, done: go }; }; G.busy = true; G.speed = 1.45; G.pz = 'guard'; go();
  v.tweak = dt => {
    beam(true); const W = v.feet, g = G.root.position, a = G.root.rotation.y; G.gaze = V3(g.x + Math.sin(a) * 4, v.Y + 1.4, g.z + Math.cos(a) * 4); if ((beat += dt) > 0.55 && G.path) { beat = 0; const d = Math.hypot(g.x - W.pos.x, g.z - W.pos.z); if (d < 13) audio.step('hard', clamp(1 - d / 13) * 0.9, clamp((g.x - W.pos.x) / 8, -1, 1)); }
    if (!W.got || ui.busy) return; const n = notice(g, a, W.pos, v.place.solids, W.speed > 2.6); sus = n ? sus + n * dt : Math.max(0, sus - dt * 0.5); if (sus > 0.3) { const p = Math.atan2(W.pos.x - g.x, W.pos.z - g.z) - a; G.root.rotation.y += Math.atan2(Math.sin(p), Math.cos(p)) * Math.min(1, dt * 3); if (!said) { said = true; audio.gasp(0.5); audio.heart(1); } if (G.path) { G.was = G.path; G.path = null; } } else { said = false; if (!G.path && G.was) { G.path = G.was; G.was = null; } }
    v.flash = 0; ui.foot(sus > 0.3 ? SNEAK.look : null); if (sus > 1) { v.tweak = () => beam(true); W.use({ key: end, keep: true, x: g.x, y: v.Y + 1.6, z: g.z, P: G, do: () => end }); }
  };
}
const mutter = l => { const s = l.replace('Guard: ', ''); ui.sub(s, { who: 'Guard', ms: 3200 }); for (let i = 0; i < 12; i++) setTimeout(() => audio.blip(VOICE.Guard), i * 70); };
// He comes up the stairs, looks round, and goes away again. You have to be behind the counter
export function visit(v, end) {
  let t = 0, step = 0, G = null, beam = null, k = 0, gone = false; v.hide = true; const WAIT = 11, safe = p => p.z < -2.02 && p.x > -1.35 && p.x < 3.35, U = UPSTAIRS;
  v.tweak = dt => {
    const W = v.feet, p = W.pos, hid = safe(p); W.tall += ((hid && v.hide ? 0.92 : 1.6) - W.tall) * (1 - Math.exp(-dt * 7)); if (!v.hide) { if (W.tall > 1.59) v.tweak = null; return; } if (!W.got) return; t += dt; if (t < WAIT) { if ((step += dt) > 0.62) { step = 0; audio.step('wood', 0.15 + t / WAIT * 0.75, -0.3); } return; }
    if (!G) { ui.tip(null); audio.door(); G = v.add('Guard', -3.2, -2.9, 0); G.busy = true; G.pz = 'guard'; G.speed = 1.3; beam = torch(v, G); const R = [[-2.6, -0.6, 1.3], [0.6, 0.35, 2.9], [0.6, 0.35, 0.4], [-2.6, -0.6, -2.6], [-3.2, -2.9, Math.PI]], go = () => { if (k === 1) mutter(U.who[0]); if (k === 3) mutter(U.who[1]); const q = R[k++]; if (!q) { gone = true; return; } G.path = { x: q[0], z: q[1], ry: q[2], done: go }; }; go(); }
    const g = G.root.position, a = G.root.rotation.y; G.gaze = V3(g.x + Math.sin(a) * 4, 1.4, g.z + Math.cos(a) * 4); beam(true); if (gone) { audio.door(); beam(false); G.root.visible = false; v.hide = false; ui.sub(U.safe, { ms: 3600 }); W.lay(); return; } if (!hid) { v.tweak = () => beam(true); v.hide = false; W.use({ key: end, keep: true, x: g.x, y: 1.6, z: g.z, P: G, do: () => end }); }
  };
}
