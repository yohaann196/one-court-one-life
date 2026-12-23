// Things a script can wait for, all of which give up at once if the player leaves.
import { THREE, clamp, lerp, smooth } from './gfx/core.js';
import { game } from './game.js';
import { ui } from './ui.js';
import { input } from './input.js';
export const QUIT = Symbol('quit'); let quitting = null;
export const begin = () => { quitting = []; }, finish = () => { quitting = null; game.tasks.clear(); }, quit = () => { for (const f of quitting || []) f(QUIT); };
globalThis.addEventListener?.('unhandledrejection', e => { if (e.reason === QUIT) e.preventDefault(); }); // something that nobody was waiting for stopped when you quit. That's fine
export const alive = p => Promise.race([p, new Promise((_, no) => { (quitting ||= []).push(no); })]);
export const wait = s => alive(game.wait(s)), until = f => alive(game.until(f)), fade = (v, d) => alive(game.fadeTo(v, d)), talk = l => alive(ui.talk(l)), tween = (d, f, e) => alive(game.tween(d, f, e)), choice = (t, o) => alive(ui.choice(t, o)), card = (l, o) => alive(ui.card(l, o)), run = f => alive(game.run(f));
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const go = p => { p.catch(e => { if (e !== QUIT) console.error(e); }); return p; }; // let it run on its own
// A held shot: camera from -> to, looking at -> at2
export function shot(v, { from, to = from, at, at2 = at, fov = 40, fov2 = fov, s = 4, roll = 0, ease = smooth, shake = 0 }) { let t = 0; const A = V3(...from), B = V3(...to), L = V3(...at), M = V3(...at2), Q = V3(); v.shot = (c, now, dt) => { t += dt; const k = ease(clamp(t / s)); c.position.lerpVectors(A, B, k); if (shake) { c.position.x += Math.sin(now * 1.7) * shake; c.position.y += Math.sin(now * 2.3) * shake; } c.up.set(Math.sin(roll), Math.cos(roll), 0); c.lookAt(Q.lerpVectors(L, M, k)); c.fov = lerp(fov, fov2, k); }; }
// Lines with a mouth behind them. A key moves on.
export async function speak(v, lines, { P = v.far } = {}) { for (const raw of [].concat(lines)) { const m = /^([A-Z][A-Za-z ]{1,14}): (.*)$/s.exec(raw), who = m ? m[1] : '', text = m ? m[2] : raw; let s = who === 'Umpire' ? (ui.sub(text, { who, ms: 900 + text.length * 48 }), 0.9 + text.length * 0.045) : v.say(v.cast?.[who] || (who && who !== 'You' && P ? P : null), who, text), skip = false; const cut = v.shots?.[who]; if (cut && v.on !== who) { v.on = who; shot(v, cut); } ui.wait = () => { skip = true; }; await run(dt => skip || (s -= dt) <= 0); ui.wait = null; } ui.sub(null); }
export { input };
