// Driving. Too fast, at night, in the rain, on the wrong side of the road.
import { game } from '../../engine/game.js';
import { audio } from '../../engine/audio/audio.js';
import { fade, run, wait } from '../../engine/stage.js';
import { V3, Mirror } from './view.js';
import { Taxi } from './places.js';
import { Drive } from './games.js';
import { TAXI, PLAY } from './words.js';
import { open, at, tip, until_, banter } from './scenes.js';
import { hud } from './hud.js';
import * as snd from './sounds.js';

const HOME = [[0.36, 1.06, 0.12], [0.22, 0.96, -1.6]];
export async function cab(day = false) { const T = new Taxi({ day }), v = await open(T, { space: 'room' }); at(v, ...HOME, 62); v.base = V3(...HOME[0]); new Mirror(v, { x: 0.07, y: 1.235, z: -0.52, w: 0.4, h: 0.125, ry: 0.066, rx: 0.19, res: 240 }); return v; }
export const crewe = v => { const C = v.add('Crewe', -0.42, 1.1, Math.PI, -0.1); C.pz = 'sit'; C.gaze = V3(0.1, 1.1, -0.6); C.root.rotation.y = Math.PI; return C; };
// say: what people say while you're driving. You won't get there until they have finished
export async function drive(v, { say = [], len = 45, gap, tipAs = 'drive', label = '', fast = 23, lost = PLAY.crash, ouch = TAXI.crash, on, wait0 = 4.5 } = {}) {
  const T = v.place; let first = true, oops = 0; await until_(async e => {
    const D = v.model = new Drive({ len, gap, ease: e, first: first ? wait0 : 3 }); T.v = fast; T.x = D.x; v.pose.roll = 0; tip(tipAs, 6); const talk = banter(v, say, { first: first ? 1.5 : 1, gap: 0.45 }); if (!first) { at(v, ...HOME, 62); await fade(1, 0.5); } first = false; const cv = v.pose;
    await run(dt => {
      const x = D.update(dt, v.tip); T.v = fast * D.speed; T.x = D.x; T.lean = D.lean; T.traffic(D.cars); hud.bar(D.k, label); cv.eye.set(0.36 + D.lean * 0.02, 1.06, 0.12); cv.at.set(0.22 + D.lean * 0.16, 0.96, -1.6); cv.roll = -D.lean * 0.035; cv.k = 12; audio.tension(0.5 + D.k * 0.4); if (D.off) { v.shake = Math.max(v.shake, 0.014); if (Math.random() < dt * 9) audio.step('grass', 1); } on?.(D, dt);
      if (x?.type === 'near') { if (x.c.kind === 'coming') audio.horn(1.1); else if (x.c.kind === 'still') audio.clunk(0.3); } if (x?.type === 'hit' || x?.type === 'crash') { snd.whack(x.c.x < 0 ? -0.3 : 0.3); snd.break_(0, 0.7); audio.horn(1.3); v.shake = 0.12; v.flash = 0.35; game.run(d => v.dead || (v.flash = Math.max(0, v.flash - d * 2)) === 0); hud.hurt(0.6 * D.hits / D.lives); if (ouch && x.type === 'hit' && D.hits < D.lives) talk.now(ouch[oops++ % ouch.length]); }
      if (D.over === 'there') { D.over = null; D.next = Infinity; D.len = 1e9; D.home = true; } return D.over === 'crash' || (D.home && talk.done && !D.cars.length); });
    if (D.over === 'crash') { talk.stop(); tip(null); T.v = 0; v.shake = 0.25; snd.break_(0, 1.6); audio.thud(0, 1.4); cv.roll = 0.5; cv.k = 5; await wait(0.7); await fade(0, 0.3); hud.off(); T.traffic([]); return false; } hud.bar(null); hud.hurt(0); v.model = null; return true;
  }, lost);
}
