// The things that happen more than once: people talking while you play, trying again, a smile, and a shooting.
import { THREE } from '../../engine/gfx/core.js';
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, talk, choice, card, fade, speak, alive, run, QUIT } from '../../engine/stage.js';
import { View, V3, clamp, EYE } from './view.js';
import { UP, LINE } from './places.js';
import { CLUES, alive as living } from './state.js';
import { Steady } from './games.js';
import { CAST, NAME, num } from './cast.js';
import { TIPS, PLAY, LAST, AFTER } from './words.js';
import { hud } from './hud.js';
import * as snd from './sounds.js';
import { over } from '../../engine/onelife.js';

export const S = () => game.save, knows = id => game.found.includes(id), soft = p => { p.catch(() => {}); return p; }, ease = () => game.settings.ease || 0;
export const mark = cp => { const s = S(); s.cp = cp; game.stored = structuredClone(s); game.store(); };
export const fill = (t, o) => Array.isArray(t) ? t.map(l => fill(l, o)) : t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? _);
export async function open(place, o) { ui.clear(); hud.off(); ui.bars(false); game.fade = 0; game.rate = 1; const v = new View(place, o); await game.show(v, 'match'); return v; }
export const blank = () => { game.fade = 0; hud.off(); return { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(), grade: {}, mode: 'menu', update() {}, dispose() {} }; };
export const dark = async lines => { ui.clear(); await game.show(blank(), 'menu'); await talk(lines); };
export const at = (v, eye, look, fov = 46, o = {}) => { v.pose = { eye: V3(...eye), at: V3(...look), fov, ...o }; if (!o.k) v.snap = true; };
export const seat = (v, k) => { v.turn = false; v.base = null; v.pose = { eye: V3(...EYE), at: V3(0, 1.38, -4), fov: 58, k }; if (!k) v.snap = true; };
// Something worth remembering. It goes in the pause menu, so nobody has to.
export function learn(id) { if (!id || knows(id)) return; game.found.push(id); game.store(); audio.paper(); const mine = game.tipping = {}; ui.tip('You found something out', `${CLUES[id]} ${input.touch ? 'Tap [Pause]' : 'Press [Esc]'} and choose \u201cWhat you know\u201d to read it again.`); game.wait(8).then(() => { if (game.tipping === mine) ui.tip(null); }); }
export async function voice(v, lines) { for (const l of [].concat(lines)) { if (l.startsWith('Announcer') && !v.spoke) { v.spoke = true; snd.chime(); await wait(0.9); } if (!l.startsWith('Announcer')) v.spoke = false; await speak(v, l); } v.spoke = false; }
// k: which tip. s: how many seconds to show it for, or for ever
export const tip = (k, s) => { const mine = game.tipping = {}; if (!k) return ui.tip(null); ui.tip(TIPS[k][0], TIPS[k][input.touch ? 2 : 1]); if (s) game.wait(s).then(() => { if (game.tipping === mine) ui.tip(null); }); };
// "Try again?" Back to the title if you say no
export const retry = async ({ title, body }) => { ui.sub(null); await over(title); if (await alive(ui.menu(title, [body, PLAY.easier], PLAY.again, { panel: true }))) throw QUIT; };
// Play something until you have done it. fn(e) says if you did. e goes up every time, and makes it easier
export async function until_(fn, lost) { for (let e = ease(); ; e++) { const r = await fn(e); if (r) return r; await retry(typeof lost === 'function' ? lost() : lost); } }
// People talking while you are busy. It never makes you wait
export function banter(v, lines, { first = 1.2, gap = 0.9, loop = false } = {}) {
  let i = 0, t = first, on = true; const b = { get done() { return !on || (!loop && i >= lines.length && t <= gap); }, now(l) { lines = [...lines.slice(0, i), l, ...lines.slice(i)]; t = 0; }, stop() { if (on) { on = false; ui.sub(null); } } };
  game.run(dt => { if (v.dead || !on) return true; if (ui.busy) return false; t -= dt; if (t > 0) return false; if (i >= lines.length) { if (!loop) return true; i = 0; } const m = /^([A-Z][A-Za-z ]{1,14}): (.*)$/s.exec(lines[i++]); t = (m ? v.say(null, m[1], m[2]) : (ui.sub(lines[i - 1]), 2.4)) + gap; return false; }); return b;
}
// Where you are pointing, as a direction from your eye. It moves the circle on the screen, too
export function pointer(v, on = false, size = 1) { const k = input.touch ? 0.86 : 1, x = clamp(v.tip.x * k, -0.97, 0.97), y = clamp(v.tip.y * k, -0.95, 0.95); hud.aim(x * 0.5 + 0.5, 0.5 - y * 0.5, on, size); return v.point = V3(x, y, 0.5).unproject(v.cam).sub(v.cam.position).normalize(); }

// ---- keeping your face still ----
export async function smile(v, { need = 5, hard = 1, say = [], who = ['Hugo', 'Constance', 'Victor', 'Ines', 'Margot'] } = {}) {
  await until_(async e => {
    const s = new Steady({ need, ease: e, pull: 0.92 * hard, bias: -0.5, lo: -0.28, hi: 0.32, slack: 1.8 }); v.turn = false; v.all = true; tip('smile', 7); let i = -1, next = 0; v.model = s; const chat = banter(v, say, { first: 0.4, gap: 0.7 });
    await run(dt => { next -= dt; if (next <= 0 && !v.held_) { i = (i + 1) % who.length; next = 1.35; v.turnTo(v.cast[who[i]], who[i] === who[0] && who.length < 5 ? 44 : 34); v.pose.k = 3; } const x = s.update(dt, v.tip.y * 1.25); hud.grin(s); audio.tension(0.5 + s.bad * 0.3); if (s.ok === false && Math.random() < dt * 3) audio.heart(0.8); return !!x; }); chat.stop(); v.model = null; hud.grin(null); tip(null); v.all = false; if (s.w === 0) { seat(v, 4); return true; } snd.bad(); await fade(0, 0.3); soft(fade(1, 0.3)); return false;
  }, PLAY.slip);
}
// ---- a needle, and somebody who is pulling it the other way. 0: you won ----
export async function steady(v, k, label, o = {}) { const s = new Steady({ ease: ease() + (o.extra || 0), ...o }); v.model = s; tip(k); await run(dt => { const x = s.update(dt, v.tip.x * 1.25); hud.gauge(s, label); o.on?.(s, dt); return !!x; }); v.model = null; hud.gauge(null); tip(null); return s.w; }

// ---- the people in the gym, from the table ----
export const others = (v, who, z = -8.7) => { for (const n of living(S())) if (n !== who) { const P = v.cast[n]; if (!P || P.gone) continue; P.run = null; P.pz = 'stand'; soft(v.walk(P, LINE(CAST[n].n - 1)[0], z, 0, 1.8)); } };
// In front of the glass, on their knees, in the middle of a sentence
export async function death(v, who, { after = true } = {}) {
  const P = v.cast[who], s = S(); ui.sub(null); snd.chime(); v.say(null, 'Announcer', fill(PLAY.last, { NUM: num(who) }).replace('Announcer: ', '')); audio.music(null, { fade: 1.5 }); others(v, who, -8.9); P.run = null; P.setMood('fear'); const G = v.cast.Guard || v.add('Guard', 4.7, -4.6, -Math.PI / 2, UP); G.setMood('stern'); G.pz = 'guard'; G.mark = null; G.at(-3.2, -4.6, Math.PI / 2, UP); P.path = null; P.at(0, -4.5, 0, UP); P.gaze = null; soft(v.walk(P, 0, -3.85, 0, 1.6)); soft(v.walk(G, -0.95, -3.95, Math.PI / 2, 1.8));
  v.pose = { eye: V3(0.2, 1.74, -2.3), at: V3(0, 1.88, -3.85), fov: 48, k: 5 }; await wait(1.9); ui.sub(null); P.pz = 'kneel'; P.setMood('cry'); v.pose = { ...v.pose, eye: V3(0.12, 1.62, -2.62), at: V3(0, 1.5, -3.85), fov: 44, k: 3 }; audio.thud(0, 0.4); await wait(0.9); audio.sob(CAST[who].voice, { pan: 0 });
  await alive(game.until(() => !G.path)); v.gun(G, v.head(P)); audio.cock(-0.3); const t = LAST[who]; v.say(P, who, t); await wait(0.6 + t.length * 0.045); ui.sub(null); const h = v.head(P); G.fl = 0.07; v.shotAt(); P.shoot('R'); v.gore.shot(h, V3(0.8, 0.15, 0.6)); v.place.splash(0.36, 1.62, 1.15); v.place.splash(0.05, 1.45, 0.7); v.place.splash(0.8, 1.9, 0.6); audio.splat(0.1, 1.2); v.die(P, 'left'); await wait(0.5); audio.panic(3, 0.6); for (const n of living(s)) if (n !== who && v.cast[n]) { v.cast[n].pz = 'cover'; v.cast[n].setMood('scream'); } G.mark = null; s.lost.push(who); await wait(1.5); G.pz = 'guard';
  soft(v.walk(G, 4.7, -5.2, 0, 1.6)); for (const n of living(s)) if (v.cast[n]) { v.cast[n].setMood('cry'); v.cast[n].pz = 'beg'; } seat(v, 3); await wait(0.4); if (after) { v.turn = true; await speak(v, AFTER[who]); v.turn = false; seat(v, 4); }
}
// The same thing, but it's you
export async function dead(v, from, name) {
  audio.music(null, { fade: 0.4 }); hud.off(); tip(null); const c = v.cam.position.clone(), G = v.add('Boss', from[0], from[2], 0, from[1], CAST.Guard.look); v.arm(G); G.setMood('stern'); G.root.rotation.y = Math.atan2(c.x - from[0], c.z - from[2]); G.mark = c.clone().add(V3(0, -0.03, 0)); v.pose = { eye: c, at: V3(from[0], from[1] + 1.55, from[2]), fov: 50, k: 9, still: true }; if (name) v.say(null, 'Announcer', fill(PLAY.last, { NUM: num(name) }).replace('Announcer: ', '')); audio.cock(0); audio.heart(1); await wait(1.7); ui.sub(null); G.fl = 0.07; v.shotAt(); ui.lens(26); audio.splat(0, 1); await wait(0.12); game.fade = 0; await wait(0.5); audio.thud(0, 1.2); await wait(0.9); ui.lens(0);
}
export const clean = v => { for (const n in v.cast) { const P = v.cast[n]; if (CAST[n]?.n && P.gone) P.root.visible = false; if (CAST[n]?.n && !P.gone) { P.pz = 'stand'; P.setMood('fear'); } } };
export const all = v => Object.values(NAME).map(n => v.cast[n]);
export { choice, card, THREE };
