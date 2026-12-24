// The people who sent Maureen the list. This comes at the end of every story, whichever ending you get.
import { THREE, Env, mat, dispose } from '../../engine/gfx/core.js';
import { Builder } from '../../engine/gfx/build.js';
import { T } from '../../engine/gfx/textures.js';
import { Watchers, seat } from '../../engine/gfx/watchers.js';
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { wait, card, fade, speak, shot } from '../../engine/stage.js';
import { DartsView } from './view.js';
import { CODA } from './words.js';

const PITCH = { 'Old lady': 1.35, 'Young man': 1.15, 'Old man': 0.72, 'Woman with pen': 1.5, 'Crying woman': 1.62 }, SEAT = { 'Old lady': 'ashby', 'Young man': 'hugo', 'Old man': 'hale', 'Woman with pen': 'marlow', 'Crying woman': 'quill' };
const speech = (v, who, text) => { const s = 1.1 + text.length * 0.052; let n = 0; const until = v.t + s * 0.8, g = () => { if (n++ < Math.min(26, text.length / 3) && v.t < until && !v.dead) { audio.blip(PITCH[who]); setTimeout(g, 70); } }; g(); ui.sub(text, { who, ms: s * 1000 }); return s; };
// Five people at a table, having their dinner in front of a television
export class Table {
  constructor() {
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 20); this.mode = 'menu'; this.pausable = true; this.t = 0; this.grade = { sat: 0.9, shadow: [0.01, 0.005, 0], high: [1.05, 1, 0.9], vig: 0.95, grain: 0.06 }; const env = this.env = new Env({ up: 0x2a2420, down: 0x14100e, fog: 0x060404, near: 6, far: 20 }); this.scene.background = env.u.uFog.value; this.B = new Builder(this.scene); this.M = { metal: mat(env, { map: T.wood() }) };
    this.w = new Watchers(this, { y: 0, z: 0 }); this.B.done(); this.w.shock(); this.x = 0; this.to = 0; this.z = this.toZ = 7.5; this.cam.position.set(0, 0, 7.5);
  }
  look(who) { this.to = who ? seat(who) : 0; this.toZ = who ? 3.7 : 7.5; }
  say(P, who, text) { this.look(SEAT[who]); return speech(this, who, text); }
  update(dt) { this.t += dt; const k = 1 - Math.exp(-dt * 4); this.x += (this.to - this.x) * k; this.z += (this.toZ - this.z) * k; const wide = Math.min(1.37, Math.max(1, 1.78 / this.cam.aspect)), far = Math.min(1, Math.max(0, (this.z - 3.7) / 3.8)); /* all five, on a square screen too */ this.cam.position.set(this.x * 0.96, 0.02, this.z * (1 + (wide - 1) * far)); this.cam.lookAt(this.x, this.z < 5 ? -0.26 * (5 - this.z) / 1.3 : 0, 0); this.w.update(dt); this.env.sync(); }
  dispose() { this.dead = true; dispose(this.scene); }
}
// A few seconds of them in the middle of the night. first: only their shapes. After that, they are talking about her
export async function glimpse({ first = false } = {}) {
  ui.clear(); game.fade = 0; const t = new Table(); audio.music('ward', { fade: 2, g: 0.35 }); await game.show(t, 'menu'); audio.beds({ crowd: 0.04 }, 1); await card('SOMEWHERE ELSE', { sub: first ? CODA.first : '', size: 28, ms: first ? 3200 : 1800, wait: true }); await fade(1, 0.8); await wait(first ? 1.2 : 0.6);
  if (first) { audio.tick(1.6); await wait(0.25); audio.tick(1.6); await wait(3.4); } else { t.w.hurt = null; await speak(t, CODA.stop); t.look(); await wait(1.4); } audio.music(null, { fade: 1 }); await fade(0, 0.9);
}
// dead: how many people died tonight. car: whether you know whose car it was. again: whether you have seen this before
export async function coda({ dead, car, again }) {
  ui.clear(); game.fade = 0; audio.music('ward', { fade: 2, g: 0.45 }); const v = new DartsView({ foe: null, armed: false, bodies: 6, stains: 6 }); v.pausable = true; v.mode = 'menu'; v.env.light(-1.6, 2.2, -0.6, 0xffffff, 2.2, 6); v.env.light(0.8, 2.2, 2.2, 0xffffff, 2.4, 5); v.grade = { ...v.grade, sat: 0, vhs: 0.8, grain: 0.12, high: [1.05, 1.1, 1.05] }; v.say = (P, who, text) => speech(v, who, text);
  await game.show(v, 'menu'); shot(v, { from: [-2.75, 2.28, -2.7], at: [1.1, 0.45, 2.8], fov: 58, s: 1 }); await card('SOMEWHERE ELSE', { sub: CODA.where, size: 28, ms: 3600, wait: true }); ui.foot('REC   Camera 2   The Lamb'); await fade(1, 0.8); await wait(1.6); await speak(v, CODA.look); ui.foot(null); await fade(0, 0.4);
  const t = new Table(); await game.show(t, 'menu'); audio.beds({ crowd: 0.04 }, 1); await fade(1, 0.8); await wait(0.5); await speak(t, [CODA.count[dead]]); audio.tick(1.6); await wait(0.25); audio.tick(1.6); t.w.hurt = null; if (!again) await speak(t, CODA.talk); await speak(t, car ? CODA.known : CODA.unknown); await speak(t, CODA.list); t.look(); await wait(2.4); audio.music(null, { fade: 1.6 }); await fade(0, 1.4);
}
