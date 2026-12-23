// Lose a game: one round. Lose another: two. Lose the match: every chamber.
import { clamp, lerp, smooth } from '../../../engine/gfx/core.js';
import { POSE, fall, falling } from '../../../engine/gfx/person.js';
import { makeGun } from '../../../engine/gfx/gun.js';
import { audio } from '../../../engine/audio/audio.js';
import { ui } from '../../../engine/ui.js';
import { game } from '../../../engine/game.js';
import { EYE } from '../world/matchview.js';
import { CAST } from './cast.js';
import { Builder } from '../../../engine/gfx/build.js';
import { mat } from '../../../engine/gfx/core.js';
import { T } from '../../../engine/gfx/textures.js';
import { wait, run, tween, shot, speak, input, V3, go, fade, alive } from '../../../engine/stage.js';

const ODDS = ['', 'One bullet. One chance in six.', 'Two bullets. Two chances in six.', '', '', '', 'Six bullets. It can\u2019t miss.'];
function glove(v, g) { const B = new Builder(g), w = mat(v.env, { map: T.linen() }), n = mat(v.env, { map: T.cloth(), tint: 0x1c2733 }); for (let i = 0; i < 3; i++) B.box(w, 0, -0.056, -0.072 - i * 0.02, 0.042, 0.078, 0.017, { col: [1 - i * 0.05, 1 - i * 0.05, 1 - i * 0.05] }); B.box(w, 0.022, -0.04, -0.056, 0.014, 0.05, 0.016); B.box(w, 0, -0.044, -0.138, 0.052, 0.066, 0.034); B.box(n, 0, -0.046, -0.27, 0.074, 0.074, 0.22); B.done(); }
// The tray. Count them.
export async function load(v, n, quick = false) {
  const H = v.H, Y = H.tray, G = makeGun(v.env); v.scene.add(G.g); G.g.position.set(Y.x + 0.02, Y.y + 0.13, Y.z - 0.02); G.g.rotation.set(Math.PI / 2, Math.PI, 0); G.open(1); G.load(0); glove(v, G.g); const key = v.env.light(Y.x - 0.3, Y.y + 0.55, Y.z + 0.4, 0xfff4e0, 1.5, 1.6); v.H.stewards[0].P.root.visible = false; const noHand = v.noHand; v.noHand = true;
  shot(v, { from: [Y.x - 0.05, Y.y + 0.235, Y.z + 0.3], to: [Y.x - 0.045, Y.y + 0.205, Y.z + 0.23], at: [Y.x - 0.012, Y.y + 0.14, Y.z - 0.1], fov: 40, s: 3 }); await wait(quick ? 0.25 : 0.5);
  for (let i = 0; i < n; i++) { audio.load(); G.load(i + 1); const q = G.rounds[i]; await tween(0.12, k => { q.position.y = 0.05 * (1 - k); }); await wait(n > 2 ? 0.13 : 0.3); } ui.sub(ODDS[n], { ms: 1600 }); await wait(0.45); go(tween(0.12, k => G.open(1 - k))); await wait(0.1); audio.shut(); await wait(0.12); audio.spin(n === 6 ? 7 : 15); await tween(0.75, k => { G.cyl.rotation.y = (1 - (1 - k) ** 2) * 17; }, k => k); await wait(0.15);
  G.g.removeFromParent(); G.g.traverse(o => { o.geometry?.dispose(); }); const i = v.env.lights.indexOf(key); v.env.lights.splice(i, 1); v.env.sync(); v.H.stewards[0].P.root.visible = true; v.noHand = noHand; v.shot = null;
}
// Anything held down closes your eyes.
const lids = (v, on = true) => { v.lidding = on; if (on) { ui.prompt(null); const f = () => { if (!v.lidding || v.dead) return true; const d = input.down && !game.paused; if (d !== v.shutEyes) { v.shutEyes = d; ui.lids(d); if (d) v.everShut = true; } return false; }; v.shutEyes = false; game.run(f); } else { v.shutEyes = false; ui.lids(false); } };
const hint = (v, s) => { if (!v.everShut) ui.tip(null), ui.sub(s, { ms: 2600 }); };
const sobbing = (v, on, rate = 1.5) => { v.sobs = on; if (!on) return; const f = CAST[v.far.id].voice; let t = 0.2; game.run(dt => { if (!v.sobs || v.dead) return true; if ((t -= dt) <= 0) { t = rate * (0.7 + Math.random() * 0.8); Math.random() < 0.7 ? audio.sob(f) : audio.breathing(0.7, 1.6); } return false; }); };

// They lost it. n rounds. Returns 'bang' or 'click'.
export async function theirs(v, n, { bang, lines = [], after = [], how = 'right', mood = 'plead', pose = 'beg', relief = 'cry', cut = null, limp = false }) {
  const S = v.H.stewards[0], F = v.far, f = CAST[F.id].voice; v.play(0); v.manual = true; v.noHand = true; F.set(POSE.lean(0), 0.2); F.setMood(mood === 'smile' ? 'calm' : 'worry'); let P = pose === 'smile' ? 'stand' : 'lean', t = 0, held = true; const hold = game.run(dt => { t += dt; if (!held || v.dead) return true; if (F.fall) { return false; } F.t += dt; F.set(POSE[P](F.t), 0.1); F.lookAt(F.at3 || v.eye, 1); return false; });
  await wait(0.5); await load(v, n); P = pose = pose === 'smile' ? 'stand' : pose; F.setMood(mood); const near = [-0.1, 1.5, 0.35]; v.focus = { at: () => v.head().add(V3(0, -0.05, 0)), fov: 19, k: 0.03, eye: near }; const h0 = v.head(), s = S.spot(V3(h0.x, h0.y, h0.z), -Math.PI / 2), walk = S.go(s.x, s.z, s.ry, 1.15); if (mood !== 'smile') sobbing(v, true);
  await speak(v, lines); await run(() => !S.path); void walk; const head = v.head(); S.aim(head); F.at3 = { x: v.eye.x, y: v.eye.y, z: v.eye.z }; await wait(0.6); if (mood !== 'smile') { F.setMood('shut'); P = pose === 'beg' ? 'beg' : pose; } v.H.ulook = head; lids(v); hint(v, 'Hold anything down to shut your eyes.'); v.focus = { at: () => v.head().add(V3(0.13, -0.05, 0)), fov: 25, k: 0.05, eye: near }; audio.cock(0.25); v.heart = 0.7; v.heartRate = 0.7; await wait(1.0 + Math.random() * 0.8);
  if (cut) { sobbing(v, false); F.setMood('plead'); v.say(F, cut[0], cut[1], 4000); await wait(cut[2]); } S.aim(v.head()); await wait(0.12); v.heart = 0; sobbing(v, false);
  if (!bang) {
    audio.click(0.2); await wait(0.5); F.setMood(relief); P = mood === 'smile' ? 'laugh' : 'laugh'; if (mood !== 'smile') audio.sob(f, { g: 0.5 }); S.aim(null); lids(v, false); go(S.go(S.home.x, S.home.z, S.home.ry, 1.2)); if (v.shutEyes || v.everShut) { v.everShut = true; } await wait(0.9); await speak(v, after); held = false; await hold; v.H.ulook = null; F.at3 = null; v.focus = null; v.manual = false; v.noHand = false; void limp; return 'click';
  }
  const fired = S.fire(); void fired; audio.shot({ pan: 0.15, dist: 0.05 }); audio.splat(0, 1.2); ui.sub(null); v.flash = 0.5; game.run(dt => { v.flash = Math.max(0, v.flash - dt * 7); return v.flash <= 0 || v.dead; }); const o = v.head(); F.shoot('L'); v.H.watchers?.shock(); v.gore.shot(o, { x: -0.92, y: 0.15, z: 0.35 }); v.gore.burst(o, { x: -0.2, y: 0.25, z: 0.95 }, 110, 6.5, 0.3); v.gore.jet(() => v.head(), 2.2, { x: -0.7, y: 0.45, z: 0.35 }); fall(F, how); v.shake = 0.09; v.bleed(); if (!v.shutEyes) ui.lens(26); v.dying = true; held = false;
  v.focus = { at: () => v.head(), fov: 36, k: 0.0005, eye: near }; let hit = false; const down = game.run(dt => { if (v.dead) return true; if (falling(F, dt) && !hit) { hit = true; audio.thud(0, 1.2); const p = v.head(); if (how === 'table') { v.gore.pool(p.x, 0.76, p.z, 0.75, 9); game.wait(2.2).then(() => !v.dead && v.gore.pool(p.x - 0.5, 0, -1.6, 0.9, 10)); } else v.gore.pool(p.x, 0, p.z, 1.5, 11); v.shake = 0.02; } return F.fall.t > 4; }); void down;
  await wait(0.35); S.aim(null); await wait(1.0); lids(v, false); const p = v.head(); v.focus = null; const side = how === 'left' ? 1 : -1; if (how === 'table') shot(v, { from: [0.55, 1.35, 0.55], to: [0.3, 1.12, 0.1], at: [p.x, 0.8, p.z], fov: 38, fov2: 30, s: 5 }); else shot(v, { from: [side * 1.7, 1.75, -0.5], to: [side * 1.55, 1.35, -0.9], at: [p.x, 0.1, p.z], fov: 48, fov2: 36, s: 5 }); await wait(2.6); return 'bang';
}
// You lost it. The chambers are never on your side; the game just does not say so until the third time.
export async function yours(v, n, { bang, before = [], after = [], mood = 'fear' }) {
  const S = v.H.stewards[0], F = v.far; v.play(0); v.manual = true; v.noHand = true; F.setMood(mood); let held = true; game.run(dt => { if (!held || v.dead) return true; F.t += dt; F.set(POSE[bang ? 'cover' : 'stand'](F.t), 0.1); F.lookAt(v.eye, 1); return false; }); await wait(0.4); await load(v, n);
  v.fear = 1; v.eye.copy(EYE); v.look.copy(v.head()); v.focus = { at: () => v.head(), fov: 24, k: 0.05 }; const eye = v.eye.clone(), s = S.spot(eye, -Math.PI / 2); const walk = S.go(2.4, 0.9, 0, 1.5).then(() => S.go(s.x + 0.05, s.z, s.ry, 1.3)); audio.breathing(1.2, 1.3); await speak(v, before); await alive(walk); v.heart = 1; v.heartRate = 0.62;
  S.aim({ x: eye.x + 0.13, y: eye.y - 0.02, z: eye.z - 0.03 }); await wait(0.5); v.H.stewards[0].P.setMood('stern'); v.focus = { at: () => V3(eye.x + 0.8, eye.y - 0.02, eye.z - 0.42), fov: 58, k: 0.02 }; lids(v); hint(v, 'Hold anything down to shut your eyes.'); await wait(1.1); audio.breathing(1.4, 1.8); audio.cock(0.6); await wait(1.3 + Math.random() * 0.9); v.heart = 0; audio.breath(true, 1.6); await wait(0.45);
  if (!bang) { audio.click(0.5); await wait(0.3); audio.breath(false, 2.2); S.aim(null); await wait(0.6); lids(v, false); v.focus = { at: () => v.head(), fov: 24, k: 0.05 }; go(S.go(2.4, 0.9, 0, 1.4).then(() => S.go(S.home.x, S.home.z, S.home.ry, 1.2))); await wait(0.5); await speak(v, after); held = false; v.fear = 0.3; v.focus = null; v.manual = false; v.noHand = false; return 'click'; }
  // and then you are on the floor
  S.fire(); audio.shot({ pan: 0.3, dist: 0 }); v.lidding = false; ui.lids(false); ui.sub(null); audio.beds({}, 0.1); v.youDead = true; v.flash = 1; ui.lens(60); v.gore.shot(eye, { x: -0.8, y: 0.3, z: -0.6 }); game.run(dt => { v.flash = Math.max(0, v.flash - dt * 5); return v.flash <= 0 || v.dead; }); audio.scream(CAST[F.id].voice * 1.6, { dist: 0.3 }); const p0 = v.eye.clone(); let hit = false; v.gore.pool(-0.42, 0, 2.22, 1.6, 7);
  await tween(0.62, k => { const e = k * k; v.shot = c => { c.position.set(lerp(p0.x, -0.32, e), lerp(p0.y, 0.09, e), lerp(p0.z, 2.6, e)); const r = -1.42 * e; c.up.set(Math.sin(r), Math.cos(r), 0); c.lookAt(lerp(0.4, 0.0, e), lerp(1.3, 0.16, e), 0); c.fov = 62; }; if (k > 0.95 && !hit) { hit = true; audio.thud(0, 1.7); } }, k => k); await wait(1.4); ui.sub(ended[v.o.round] || 'Thank you. Next.', { who: 'Umpire', ms: 2600 }); audio.say('thank you next', { pitch: 80, gain: 0.5 }); await wait(2.2); audio.dragging(2.4); await fade(0, 2.6); return 'bang';
}
const ended = ['Thank you. The winner is Mr Pruitt.', 'Thank you. The winner is Miss Varga.', 'Thank you. The winner is Mr Moss.', 'Thank you. Miss Marsh is the champion.'];
// Somebody is taken out by the heels.
export async function takeAway(v) {
  const F = v.far, S = v.H.stewards[0], r = F.root; v.shot = null; const p = v.head(); shot(v, { from: [0.3, 1.5, 2.4], to: [0.1, 1.35, 1.7], at: [p.x * 0.5, 0.4, -2.4], at2: [-1.2, 0.5, -4.5], fov: 46, s: 5 }); if (F.fall.how === 'table') { fall(F, 'back'); F.fall.a = { ...F.pose }; F.fall.y = 0; F.fall.t = 0.2; await run(dt => { falling(F, dt); return F.fall.t > 0.95; }); audio.thud(0, 1); } S.P.root.position.set(r.position.x - 0.5, 0, r.position.z - 1.1); S.path = null; S.aim(null); const x0 = r.position.x, z0 = r.position.z; let last = 0; audio.dragging(3.4);
  await run(dt => { last += dt; const k = clamp(last / 3.6); r.position.x = lerp(x0, x0 - 1.5, k); r.position.z = lerp(z0, z0 - 3.6, k); S.P.t += dt; S.P.root.position.set(r.position.x - 0.35, 0, r.position.z - 1.0); S.P.root.rotation.y = 0.35; S.P.set(POSE.drag(S.P.t), 0.3); if (Math.floor(last * 7) !== Math.floor((last - dt) * 7)) v.gore.smear(r.position.x + 0.1, r.position.z + 0.7, 0.4 + Math.random() * 0.2, 0.5); return k >= 1; });
}
void smooth;
