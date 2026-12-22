// The ball machine. Three drills, one for each thing that can be trained.
import { MatchView } from '../world/matchview.js';
import { THREE, mat, YELLOW } from '../gfx/core.js';
import { T } from '../gfx/textures.js';
import { game } from '../game.js';
import { ui } from '../ui.js';
import { audio } from '../audio/audio.js';
import { input } from '../input.js';
import { CAST } from './cast.js';
import { solveShot, COURT } from '../tennis/physics.js';

const D = {
  power: { name: 'Serving', n: 10, text: 'Ten serves. Put them through the yellow ring. Toss with [J], hit with [J] as the ball drops into reach. Aim with the direction keys.' },
  control: { name: 'Placement', n: 12, text: 'Twelve balls. Land them in the yellow ring. Hold [J] to load, aim with the direction keys. Letting go on contact is more accurate.' },
  legs: { name: 'Footwork', n: 12, text: 'Twelve balls, all of them somewhere else. Just get there and put each one back in court.' },
};
export async function runDrills(kind, save, alive) {
  const d = D[kind], v = new MatchView({ court: 'practice', near: 'you', far: 'coyle', noFar: true, name: save.name, ctx: { dead: [], lets: 0, you: CAST.you.look }, sim: { practice: true, stats: save.stats, assist: game.settings.assist } }), s = v.sim; v.noNotes = true; s.machine = true; s.score.server = kind === 'power' ? 0 : 1; if (kind === 'power') s.drill = 'serve';
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(v.env, { map: T.ring(), unlit: true, alpha: true, vc: false, tint: YELLOW, fog: 0, offset: 4 })); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.visible = false; ring.renderOrder = 1; v.scene.add(ring);
  let hits = 0, done = 0, state = 'gap', gap = 1.2, R = 1.5, tx = 0, tz = 0; s.phase = 'x'; s.p[0].z = kind === 'power' ? 12.1 : 12.6;
  const show = () => ui.tip(d.name, `${input.touch ? d.text.replace(/\[[JK]\]/g, 'Drive').replace('the direction keys', 'the stick') : d.text} \n${hits} good. ${d.n - done} to go.`), finish = good => { if (state !== 'live') return; state = 'gap'; gap = kind === 'power' ? 1.3 : 1.0; done++; if (good) { hits++; audio.tick(6); ui.sub(['Good.', 'Yes.', 'There.', 'Again.'][hits % 4], { ms: 800, y: true }); } show(); };
  s.onPracticeBounce = (b, n, h) => { if (h === 0 && n === 1) finish(kind === 'legs' ? b.z < 0 && Math.abs(b.x) < COURT.HW + 0.1 && b.z > -COURT.HL - 0.1 : Math.hypot(b.x - tx, b.z - tz) < R); else if (h === 1 && n === 2) finish(false); };
  const feed = () => {
    state = 'live'; if (kind === 'power') { const side = done % 2 ? -1 : 1; s.score.points = [done % 2, 0]; s.startPoint(); s.p[1].home = null; tx = s.boxX * (done % 4 < 2 ? 3.1 : 1.1); tz = -5.1; R = 1.15; void side; }
    else { const wide = kind === 'legs' ? (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 1.8) : (Math.random() - 0.5) * 4, deep = kind === 'legs' && done % 4 === 3 ? 4.6 : 8.4, b = s.ball; Object.assign(b, { x: 0, y: 1, z: -10.7 }); Object.assign(b, solveShot(b, { x: wide, z: deep }, { speed: kind === 'legs' ? 20 : 17.5, top: 0.4, clear: 0.7 })); s.last = 1; s.phase = 'rally'; s.strokes = 3; s.bounces = 0; s.p[0].plan = null; s.track(); audio.clunk(0.35); audio.hit({ power: 0.1, dist: 0.8, muffled: 1 }); tx = (Math.random() < 0.5 ? -1 : 1) * (1.4 + Math.random() * 1.5); tz = -7.4 - Math.random() * 2.2; R = 1.75; }
    ring.visible = kind !== 'legs'; ring.position.set(tx, 0.03, tz); ring.scale.set(R * 2, R * 2, 1);
  };
  const tick = v.update.bind(v); let stuck = 0; v.update = (dt, i) => { tick(dt, i); if (game.paused) return; if (state === 'gap') { gap -= dt; if (gap <= 0 && done < d.n) feed(); stuck = 0; } else if (kind !== 'power' || s.phase === 'rally' || s.phase === 'dead') { stuck += dt; if (stuck > 5) finish(false); } };
  game.fade = 0; game.show(v, 'match'); v.pausable = true; v.play(1); show(); await alive(game.fadeTo(1, 0.8)); await alive(game.until(() => done >= d.n && state === 'gap')); await alive(game.wait(0.8)); ui.tip(null);
  const got = hits >= d.n * 0.6 ? 2 : hits >= d.n * 0.25 ? 1 : 0; ui.sub(`${hits} of ${d.n}. ${got === 2 ? 'Your ' + kind + ' is much better.' : got ? 'Your ' + kind + ' is a little better.' : 'Not today.'}`, { ms: 2600, y: got > 0 }); await alive(game.wait(2.6)); return got;
}
