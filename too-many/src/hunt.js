// Running through the house with a gun, while the guards come after you. And later, the other way round.
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, fade, run } from '../../engine/stage.js';
import { Walker } from '../../engine/walk.js';
import { clear } from '../../engine/guard.js';
import { V3, clamp } from './view.js';
import { House } from './places.js';
import { Foe, Gun } from './games.js';
import { Field } from './field.js';
import { CAST } from './cast.js';
import { PLAY, HUNT, OFF } from './words.js';
import { open, tip, until_, banter, ease, fill } from './scenes.js';
import { trigger, bullets, kill } from './range.js';
import { hud } from './hud.js';
import * as snd from './sounds.js';

export const DOOR = { x: -6, z: 9 }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// Take hold of the mouse, if the browser will let us. If it won't, the first click does it
export const grab = () => { if (input.touch) return; try { document.getElementById('view').requestPointerLock()?.catch?.(() => {}); } catch { /* the first click does it */ } };
export async function manor(o = {}) { const v = await open(new House('manor'), { space: 'hall' }); v.gore.flats = [{ y: 0, x0: -12, x1: 18, z0: -7, z1: 10 }]; const W = v.feet = new Walker({ y: 0, surf: 'wood', r: 0.24, fast: [3.7, 4.5], fov: 68, solids: v.place.solids, ...o }); input.setMode('walk'); v.W = W; return v; }
// Each one is [where they come from, when]. They come out of the rooms, or round a corner, and never out of thin air
const ZONES = [
  { on: p => p.x > -9.5, from: [[-6, -2.8], [0, -2.6]] }, { on: p => p.x > -4.4, from: [[6, -2.6], [10.6, 2.6]] }, { on: p => p.x > 1.4, from: [[10.6, 3.6], [10.2, 4.6]] },
  { on: p => p.x > 8.4 || p.z > 3.2, from: [[14, 4.1], [7.2, 8.2], [1.5, 8.6]] }, { on: p => p.z > 6 && p.x < 8.6, from: [[6, 4.6], [0, 5.2], [-1.6, 8]] }, { on: p => p.z > 6 && p.x < 1.8, from: [[-10.6, 6], [-10.4, 8.4]] },
];
// The guards: where they walk, when they shoot, and what happens when you shoot them
export class Pack {
  constructor(v, { hard = 0, speed = 2.3 } = {}) { this.v = v; this.F = []; this.gun = new Gun(); this.hurt = 0; this.calm = 9; this.field = new Field(v.place.solids); this.t = 0; this.n = 0; this.max = hard > 2 ? 2 : hard > 0 ? 3 : 4; this.hard = hard; this.speed = speed; this.queue = []; this.kills = 0; v.weapon(); v.mine.G.load(6); }
  add([x, z]) { this.queue.push([x, z]); }
  update(dt) {
    const v = this.v, W = v.feet, me = W.pos, c = v.cam.position, S = v.place.solids; if ((this.t -= dt) <= 0) { this.t = 0.3; this.field.to(me.x, me.z); } const live = this.F.filter(f => f.s !== 'dead');
    if (this.queue.length && live.length < this.max) { const [x, z] = this.queue.shift(), P = v.add(`G${this.n++}`, x, z, Math.atan2(me.x - x, me.z - z), 0, CAST.Guard.look); v.arm(P); P.setMood('grit'); P.stare = true; const f = new Foe({ ease: this.hard, speed: this.speed, quick: 0.95 }); f.P = P; f.hp = this.hard > 1 ? 1 : 2; f.keep = 3 + Math.random() * 3; this.F.push(f); live.push(f); }
    const d = v.cam.getWorldDirection(V3()); let best = null, m = 1; for (const f of live) { const h = v.head(f.P); for (const y of [0, -0.35, -0.7]) { const q = h.clone().add(V3(0, y, 0)).sub(c), L = q.length(), a = Math.acos(clamp(q.dot(d) / L, -1, 1)), w = Math.atan((y ? 0.24 : 0.17) / L) + (input.touch ? 0.05 : 0.014); if (a / w < m && clear(me, f.P.root.position, S)) { m = a / w; best = f; f.top = y === 0; } } }
    this.best = best; if (trigger(v, this.gun, dt, best, v.fired) && best) { best.hp -= best.top || input.touch ? 2 : 1; if (best.hp <= 0) { kill(v, best, d); this.kills++; } else { v.gore.shot(v.head(best.P).add(V3(0, -0.4, 0)), V3(d.x, 0.1, d.z)); audio.yelp(CAST.Guard.voice, { dist: 0.3 }); best.s = 'rest'; best.t = 0; best.P.mark = null; } } let hot = 0, side = null, by = null;
    for (const f of live) {
      if (f.s === 'dead') continue; const P = f.P, r = P.root, p = r.position, dx = me.x - p.x, dz = me.z - p.z, D = Math.hypot(dx, dz), sees = clear(p, me, S), x = f.update(dt, { sees, d: D, fast: W.speed || 0 }); if (x?.type === 'aim') audio.cock(clamp(dx / 6, -1, 1)); if (x?.type === 'shot') { P.fl = 0.07; audio.shot({ dist: clamp(D / 14, 0.05, 0.6) }); if (x.hit) { this.hurt++; this.calm = 0; v.shake = 0.07; audio.splat(0, 0.5); if (this.hurt === 2) ui.sub(PLAY.hurt, { ms: 1800 }); by = p; } }
      const go = f.s === 'come' && !(sees && D < f.keep); if (go) { const q = this.field.next(p.x, p.z), a = Math.atan2(q.x - p.x, q.z - p.z); let s = f.speed * dt; for (const g of live) if (g !== f && g.s !== 'dead') { const u = p.x - g.P.root.position.x, w = p.z - g.P.root.position.z, L = Math.hypot(u, w); if (L < 0.7 && L > 0.01 && this.F.indexOf(g) < this.F.indexOf(f)) s *= 0.25; } p.x += Math.sin(a) * s; p.z += Math.cos(a) * s; r.rotation.y += wrap(a - r.rotation.y) * Math.min(1, dt * 9); P.run = 0.55; } else { P.run = null; r.rotation.y += wrap(Math.atan2(dx, dz) - r.rotation.y) * Math.min(1, dt * 8); P.pz = 'guard'; }
      P.mark = f.s === 'aim' || f.s === 'rest' && f.t < 0.3 ? V3(c.x, c.y - 0.05, c.z) : null; if (f.s === 'aim' && f.k > hot) { hot = f.k; const w = wrap(Math.atan2(p.x - c.x, p.z - c.z) - Math.atan2(d.x, d.z)); side = Math.abs(w) < 0.6 ? null : w > 0 ? '\u2190' : '\u2192'; }
    }
    this.calm += dt; if (this.calm > 4.5 && this.hurt) { this.hurt--; this.calm = 2.5; } hud.hurt(this.hurt * 0.3 + hot * 0.14); hud.cross(true, !!best, hot); hud.warn(side, true); hud.table({ score: [['Bullets', bullets(this.gun), this.gun.load > 0 ? 'low' : 'you']] }); audio.tension(0.7 + Math.min(0.3, hot)); if (Math.random() < dt * this.hurt * 0.9) audio.heart(0.9);
    if (this.hurt > 3 + Math.min(2, this.hard)) return by || { x: me.x + 1, z: me.z }; return null;
  }
}
// ---- get out of the house ----
export async function hunt(say) {
  let half = false, first = true, slow = 0, kept = 0; await until_(async e => {
    const v = await manor(half ? { x: 10.4, z: 3, yaw: Math.PI } : { x: -11, z: 0, yaw: -Math.PI / 2 }), W = v.feet, hard = ease() + e, K = v.model = new Pack(v, { hard }), Z = half ? ZONES.slice(3) : [...ZONES]; v.place.block(true); if (half) K.add([10.4, 8.4]); const home = new Field(v.place.solids); home.to(DOOR.x, DOOR.z); const far = home.at(-11, 0); W.got = () => {}; W.things = []; v.goal = home; grab(); audio.music('final', { fade: 0.4, g: 0.9 }); go(fade(1, 0.4)); if (first) ui.card(HUNT.card, { ms: 1300, size: 60, paint: 0.1 }); tip('hunt', 9); const talk = banter(v, first ? say : say.slice(4), { first: 2.5, gap: 2.2 }); first = false; let shot = null, bolt = kept, more = 0, t = 0, told = false; slow = 0;
    await run(dt => {
      const p = W.pos; t += dt; while (Z.length && (Z[0].on(p) || !K.n && t > 5)) for (const q of Z.shift().from) K.add(q); if (!half && p.x > 9 && p.z > 1.8) half = true; shot = K.update(dt); if (shot) return true; const by = Math.hypot(p.x - DOOR.x, p.z - 9.6) < 1.7; if (!by) { if (!bolt) hud.bar(1 - home.at(p.x, p.z) / far, HUNT.goal); else { hud.bar(bolt / 3, HUNT.back, true); } return false; }
      // three bolts, and you can't let go of them until they're open
      if (!told) { told = true; tip('bolts', 6); if (!bolt) talk.now(HUNT.locked); } const n = Math.floor(bolt); bolt += dt * (0.2 + hard * 0.015); if (Math.floor(bolt) !== n) { kept = Math.min(2, Math.floor(bolt)); audio.clunk(1); v.shake = 0.02; } hud.bar(bolt / 3, fill(HUNT.bolts, { N: Math.min(3, Math.floor(bolt) + 1) })); if ((more -= dt) <= 0 && K.F.filter(f => f.s !== 'dead').length + K.queue.length < 2) { more = 3.2; K.add([[0, 5.2], [-10.6, 5], [6, 5]][slow++ % 3]); } return bolt >= 3;
    }); talk.stop(); tip(null); if (!shot) { hud.off(); v.mine.low = true; W.got = null; for (const f of K.F) if (f.s !== 'dead') { f.P.root.visible = false; } snd.magnet(); return true; } await fall(v, shot); return false;
  }, PLAY.shot);
}
const go = p => { p.catch(() => {}); return p; };
// You've been shot. You go down, and you look at whoever did it
async function fall(v, by) { const W = v.feet; W.got = null; hud.off(); if (v.mine) v.mine.on = v.mine.g.visible = false; audio.music(null, { fade: 0.4 }); ui.lens(20); audio.thud(0, 1.2); W.face(V3(by.x, 1.4, by.z), { from: V3(W.pos.x, 0.35, W.pos.z), fov: 60, k: 6 }); await wait(1.1); audio.shot({ dist: 0.05 }); game.fade = 0; await wait(0.8); ui.lens(0); }
// ---- she's getting away ----
const ROUTE = [[-4, 0], [8, 0.2], [10.4, 1.4], [10.4, 7.4], [9, 8.2], [-5, 8.2], [-6, 8.9]];
export async function chase() {
  let first = true; return until_(async e => {
    const v = await manor({ x: -11.2, z: 0, yaw: -Math.PI / 2, fast: [4, 4.5] }), W = v.feet, hard = ease() + e, K = v.model = new Pack(v, { hard: hard + 1 }), C = v.add('Constance', -4.5, 0, Math.PI / 2, 0); v.place.block(true); K.max = 2; C.setMood('fear'); C.stare = true; C.gaze = null; W.got = () => {}; W.things = []; v.goal = null; grab(); audio.music('final', { fade: 0.3, g: 1 }); go(fade(1, 0.25)); tip('chase', 6); if (first) ui.card('RUN', { ms: 900, size: 60, paint: 0.1 }); first = false; const talk = banter(v, OFF.flee, { first: 1.5, gap: 2 }), Q = [[p => p.x > -2, [6, -2.6]], [p => p.x > 5.5, [10.6, 5]], [p => p.z > 4, [6, 5]], [p => p.z > 6.6 && p.x < 7, [0, 5]]]; let i = 1, t = 0, out = null;
    await run(dt => {
      t += dt; const p = W.pos, c = C.root.position, q = ROUTE[i], a = Math.atan2(q[0] - c.x, q[1] - c.z), s = Math.max(2.75, 3.75 - t * 0.055 - hard * 0.12); c.x += Math.sin(a) * s * dt; c.z += Math.cos(a) * s * dt; C.root.rotation.y += wrap(a - C.root.rotation.y) * Math.min(1, dt * 8); C.run = 0.62; if (Math.hypot(q[0] - c.x, q[1] - c.z) < 0.35 && ++i >= ROUTE.length) { out = 'gone'; return true; } while (Q.length && Q[0][0](p)) K.add(Q.shift()[1]); const shot = K.update(dt), d = Math.hypot(p.x - c.x, p.z - c.z); hud.bar(1 - clamp(d / 16), 'Constance'); if (shot) { out = shot; return true; } if (d < 1.15) { out = 'got'; return true; } return false;
    }); talk.stop(); tip(null); hud.off(); if (out === 'got') { v.mine.low = true; W.got = null; C.run = null; C.path = null; for (const f of K.F) if (f.s !== 'dead') { f.P.run = null; f.P.mark = null; f.P.root.visible = false; } return { v, C }; } if (out === 'gone') { v.why = PLAY.away; last = PLAY.away; audio.door(); await wait(0.5); await fade(0, 0.4); return null; } last = PLAY.shot; await fall(v, out); return null;
  }, () => last);
}
let last = PLAY.shot;
