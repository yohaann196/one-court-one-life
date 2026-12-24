// The one guard who is on duty at night. He walks round and round with a torch, and he can see, and he can hear.
import { clamp } from '../../engine/gfx/core.js';
import { clear, notice, torch as beam_ } from '../../engine/guard.js';
import { audio } from '../../engine/audio/audio.js';
import { ui } from '../../engine/ui.js';
import { V3 } from './view.js';
import { VOICE } from './cast.js';
import { UPSTAIRS, SNEAK } from './explore.js';

export { clear, notice };
const torch = (v, G) => beam_(v.env, v.scene, G, v.Y);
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
