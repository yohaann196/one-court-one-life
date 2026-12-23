// The things that happen more than once: a room, a clue, and somebody in front of a gun.
import { THREE } from '../../engine/gfx/core.js';
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, choice, fade, speak } from '../../engine/stage.js';
import { DartsView, V3 } from './view.js';
import { BZ, OCHE } from './pub.js';
import { CLUES } from './state.js';
import { CAST } from './cast.js';

export const START = { eye: V3(0, 1.6, 1.15), at: V3(0, 1.42, -2.4), fov: 48 }, S = () => game.save, knows = id => game.found.includes(id), soft = p => { p.catch(() => {}); return p; };
export async function room(o) { ui.clear(); ui.bars(false); game.fade = 0; const v = new DartsView(o); v.pausable = true; v.pose = START; v.snap = true; await game.show(v, 'match'); return v; }
export const blank = () => { game.fade = 0; return { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(), grade: {}, mode: 'menu', update() {}, dispose() {} }; };
// Something worth remembering. It goes in the pause menu, so nobody has to.
export function learn(id) {
  if (!id || knows(id)) return; game.found.push(id); game.store(); audio.paper(); const mine = game.tipping = {}; ui.tip('You found something out', `${CLUES[id]} ${input.touch ? 'Tap [Pause]' : 'Press [Esc]'} and choose \u201cWhat you know\u201d to read it again.`); game.wait(7).then(() => { if (game.tipping === mine) ui.tip(null); });
}
// Put somebody in front of the board, with Maureen on the other side of them.
export async function face(v, C, pz = 'kneel', mood = 'cry') {
  const M = v.maureen; ui.bug(null); ui.tip(null); await fade(0, 0.5); v.pull(); v.turn = true; v.zoom = 0; C.path = null; C.at(0.05, BZ + 0.62, 0.05); C.dart = false; C.pz = pz; if (pz === 'kneel') C.set({ y: 0.52 }, 1); C.shaky = 2; C.setMood(mood); C.gaze = V3(-0.5, 1.6, -0.9); M.path = null; M.at(0.95, -1.15, -2.7); M.setMood('stern'); v.mark = null; v.watch = null; v.pub.chalk(null);
  v.pose = { eye: V3(-0.55, 1.5, -0.95), at: V3(0.05, pz === 'kneel' ? 1.2 : 1.5, BZ + 0.62), fov: 42 }; v.snap = true; v.pub.watch.set(0, 1.1, BZ + 0.6); v.pub.mood('fear'); ui.bars(true); await fade(1, 0.6);
}
// They are in the middle of a sentence when it happens. They always are.
export async function shoot(v, C, name, last, { pan = -0.5, scream = 420, how = 'back' } = {}) {
  const M = v.maureen; v.turn = false; const h = v.head(C); v.pose = { ...v.pose, at: V3(0.32, h.y + 0.06, BZ + 0.7), fov: 48, k: 2 }; M.setMood('stern'); v.mark = h; C.setMood('plead'); v.say(C, name, last); await wait(0.6 + last.length * 0.045); ui.sub(null); C.talking = 0; C.setMood('fear'); v.mark = v.head(C); v.fire(C, how); ui.lens(20); v.pub.mood('cry', 'headhands'); await wait(0.4); audio.scream(scream, { dist: 0.3, pan }); audio.panic(5); await wait(3.6); v.mark = null; M.setMood('calm'); v.turn = true; v.pub.mood('fear');
}
// The other end of it. You always get to try again.
export async function youDie(v, lines, { ask } = {}) {
  const C = v.far, M = v.maureen; ui.bug(null); ui.tip(null); audio.music(null, { fade: 1 }); await fade(0, 0.4); v.pull(); v.turn = true; v.zoom = 0; if (C) { C.path = null; C.at(1.0, OCHE - 0.2, -1.9); C.pz = 'stand'; C.dart = false; C.setMood('cry'); C.gaze = V3(0, 1.3, BZ + 0.5); } M.path = null; M.at(0.3, -1.35, Math.PI); v.mark = null; v.watch = V3(0, 1.3, BZ + 0.5); v.pose = { eye: V3(0, 1.12, BZ + 0.4), at: V3(0.3, 1.5, -1.35), fov: 44 }; v.snap = true; v.pub.chalk(null); v.pub.watch.set(0, 1.1, BZ + 0.4); v.pub.mood('fear'); ui.bars(true); await fade(1, 0.5); await speak(v, lines); if (ask) await ask();
  v.turn = false; M.setMood('stern'); v.mark = V3(0, 1.14, BZ + 0.4); v.pose = { ...v.pose, at: V3(0.2, 1.46, -1.35), fov: 34 }; for (let i = 0; i < 3; i++) { audio.heart(1); await wait(0.45); } v.fire(null); ui.lens(30); v.pose = { eye: V3(0.2, 0.3, BZ + 0.4), at: V3(0.3, 1.3, -1.0), fov: 40, k: 7 }; await wait(0.22); soft(game.fadeTo(0, 0.12)); audio.thud(0, 1.2); await wait(2.2); ui.bars(false); ui.lens(0);
}
export const wasItYou = v => async () => { const k = await choice('', ['\u201cNo.\u201d', '\u201cI don\u2019t know.\u201d', '\u201cYes.\u201d']); await speak(v, [['Maureen: That\u2019s what they all say.', 'Maureen: How can you not know?', 'Maureen: Then you should have said so when I asked.'][k]]); };
export { CAST };
