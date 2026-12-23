// The things that happen more than once: a place, a clue, a fight, and what comes after it.
import { THREE } from '../../engine/gfx/core.js';
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, talk, choice, card, fade, speak, alive, QUIT } from '../../engine/stage.js';
import { View, V3 } from './view.js';
import { Pool, DECK } from './places.js';
import { CLUES } from './state.js';
import { SIGNS, TIPS } from './words.js';
import { padlock, chime, drop } from './sounds.js';

export const S = () => game.save, knows = id => game.found.includes(id), soft = p => { p.catch(() => {}); return p; };
export async function open(place, o) { ui.clear(); ui.bars(false); game.fade = 0; game.rate = 1; const v = new View(place, o); await game.show(v, 'match'); return v; }
export const blank = () => { game.fade = 0; return { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(), grade: {}, mode: 'menu', update() {}, dispose() {} }; };
export const dark = async lines => { ui.clear(); await game.show(blank(), 'menu'); await talk(lines); };
// Something worth remembering. It goes in the pause menu, so nobody has to.
export function learn(id) {
  if (!id || knows(id)) return; game.found.push(id); game.store(); audio.paper(); const mine = game.tipping = {}; ui.tip('You found something out', `${CLUES[id]} ${input.touch ? 'Tap [Pause]' : 'Press [Esc]'} and choose \u201cWhat you know\u201d to read it again.`); game.wait(8).then(() => { if (game.tipping === mine) ui.tip(null); });
}
// The voice on the wall
export async function voice(v, lines) { for (const l of [].concat(lines)) { if (l.startsWith('Announcer') && !v.spoke) { v.spoke = true; chime(); await wait(0.9); } if (!l.startsWith('Announcer')) v.spoke = false; await speak(v, l); } v.spoke = false; }
export const say = voice;
const tipFor = k => ui.tip(TIPS[k][0], TIPS[k][input.touch && TIPS[k][2] ? 2 : 1]);

// Out on the bridge, until one of you is dead. make() builds it again if that was you.
export async function fight(v, foe, make, { music, name = foe, tips = false, known = false } = {}) {
  const s = S(); s.ease = s.ease || 0; for (;;) {
    const P = v.far; v.known = known; P.pz = 'fence'; audio.music(music, { fade: 0.6, g: 0.95 }); audio.tension(0.5); const told = new Set(); if (tips) tipFor('move'); await wait(tips ? 3 : 0.9); let blocks = 0;
    const w = await alive(v.duel(foe, { ease: s.ease, on(e, b) {
      if (tips) { if (e.type === 'wind' && !told.has('b')) { told.add('b'); tipFor('block'); } if (e.type === 'block' && ++blocks === 1) tipFor('strike'); if (e.type === 'push' && !told.has('p')) { told.add('p'); tipFor('edge'); } if (e.type === 'push' && b.pos > 1) ui.tip(null); } audio.tension(Math.min(1, 0.45 + Math.abs(b.pos) * 0.18));
      if (e.type === 'push' && b.pos > 0 && !told.has(b.pos)) { told.add(b.pos); if (foe === 'Dev' && b.pos === 2) P.shaking = 1; const l = SIGNS[foe]?.[b.pos - 1]; if (l) game.wait(0.5).then(() => { if (!v.dead && v.fighting) ui.sub(l, { ms: 3400 }); }); } if (e.type === 'hit' && b.pos < 0 && !told.has(b.pos)) { told.add(b.pos); const l = SIGNS.mine[-b.pos - 1]; if (l) ui.sub(l, { ms: 3000 }); }
    } })); ui.tip(null); ui.sub(null); P.shaking = 0; if (w === 0) { s.ease = 0; return v; }
    s.ease++; game.store(); await youDie(v); const k = await alive(ui.menu(`${name} killed you`, ['You only have to play this fight again.', s.ease > 1 ? 'It will be a little slower this time.' : 'You can also make the swords slower in Options.'], ['Fight again', 'Quit to the title'], { panel: true })); if (k) throw QUIT; v = await make(); await fade(1, 0.6);
  }
}
// The last thing you see is somebody who did not want to do it.
export async function youDie(v, { hold = 2.2 } = {}) {
  const P = v.far; audio.music(null, { fade: 0.4 }); v.mine.visible = false; const e = v.eye.clone(), z = v.me.z; v.pose = { eye: V3(0.15, v.Y + 0.28, z + 0.5), at: V3(0, v.Y + 1.35, z - 1.4), fov: 52, k: 4 }; audio.breath(false, 1); await wait(0.5); audio.thud(0, 1.3); v.shake = 0.05; P.pz = 'cover'; v.let_go(P); drop(); void e; await wait(hold); await fade(0, 1); ui.sub(null);
}
// They are down. Their mask comes off, and it is the first time you have seen their face.
export async function after(v, P = v.far, { mood = 'cry', music = true, at = -0.35 } = {}) {
  await wait(0.55); if (music) audio.music(null, { fade: 1.2 }); game.rate = 1; await fade(0, 0.35); v.lock = null; v.thrust = 0; v.mine.visible = false; v.me.want = v.me.z = 1; P.at(0, at, 0, v.Y); P.pz = 'hurt'; P.set({ y: 0.52 }, 1); P.bloody = 0.1; P.setMood(mood); v.let_go(P, 0.4); P.gaze = V3(0.05, v.Y + 1.1, at + 1.1); v.gore.pool(0.05, v.Y, at + 0.12, 0.85, 16); v.pose = { eye: V3(0.16, v.Y + 1.18, at + 1.15), at: V3(0, v.Y + 1.02, at), fov: 46 }; v.snap = true; v.turn = false; ui.bars(true); await fade(1, 0.45); await wait(0.7); padlock(); await wait(0.25); v.unmask(P); await wait(1); v.turn = true;
}
// They are always in the middle of a sentence.
export async function lastWords(v, who, text, how = 'back') { const P = v.cast[who]; v.say(P, who, text); await wait(0.7 + text.length * 0.047); ui.sub(null); v.turn = false; v.pose = { ...v.pose, at: V3(0, v.Y + 0.75, P.root.position.z - 0.3), fov: 50, k: 1.6 }; v.die(P, how); await wait(2.8); }
export const bridge = (foe, o = {}) => () => open(new Pool(o), { foe }), V = V3, YB = DECK;
export { choice, card, padlock, THREE };
