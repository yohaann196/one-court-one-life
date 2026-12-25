// Shooting from where you are standing: first at plates, and much later on, at people who are shooting back.
import { THREE, mat } from '../../engine/gfx/core.js';
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, fade, run } from '../../engine/stage.js';
import { V3, clamp, widen } from './view.js';
import { Plates, Foe, Gun } from './games.js';
import { CAST } from './cast.js';
import { PLAY } from './words.js';
import { at, tip, until_, banter, pointer, ease } from './scenes.js';
import { hud } from './hud.js';
import * as snd from './sounds.js';

const bullets = g => g.load > 0 ? PLAY.load : `${g.n} / 6`;
// Pull the trigger, if you can. On a tablet, the gun fires by itself when it's pointing at something
export function trigger(v, g, dt, on, want) { if (g.update(dt) === 'ready') { v.mine.low = false; audio.cock(0.1); v.mine.G.load(6); } v.auto = on ? (v.auto || 0) + dt : 0; if (!(input.touch ? v.auto > 0.12 : want) || !g.fire()) return false; v.bang(); if (g.load > 0) { v.mine.low = true; audio.clunk(0.4); } return true; }

// ---- plates, thrown off the end of the terrace ----
export async function plates(v, say) {
  const P = v.model = new Plates({ n: 24, ease: ease() }), G = new Gun(), M = new Map(), mt = mat(v.env, { tint: 0xfffaf0, glow: 0x8a8478, vc: false, double: true }), rim = mat(v.env, { tint: 0x3a5a9a, glow: 0x10182c, vc: false, double: true }), geo = new THREE.CylinderGeometry(0.25, 0.16, 0.04, 14), rg = new THREE.TorusGeometry(0.24, 0.02, 4, 16), tri = new THREE.TetrahedronGeometry(0.085), bits = [];
  v.weapon(); v.quick = 26; tip('plates'); const talk = banter(v, say, { first: 1.6, gap: 1.2 }); audio.music('round1', { fade: 1, g: 0.6 }); let tipped = true;
  await run(dt => {
    const d = pointer(v, false), eye = v.cam.position, on = P.aim(eye.toArray(), d.toArray()); hud.aim((v.tip.x * (input.touch ? 0.86 : 1)) * 0.5 + 0.5, 0.5 - v.tip.y * (input.touch ? 0.86 : 1) * 0.5, !!on, G.load > 0 ? 0.6 : 1);
    if (trigger(v, G, dt, on, v.hit)) { const p = P.shoot(eye.toArray(), d.toArray()); if (p) { snd.break_(clamp(p.x / 5, -0.8, 0.8), 0.8); snd.got(); for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(tri, mt); m.position.set(p.x, p.y, p.z); m.u = V3(p.vx + (Math.random() - 0.5) * 6, p.vy + Math.random() * 3, (Math.random() - 0.5) * 6); v.scene.add(m); bits.push(m); } } if (tipped) { tipped = false; tip(null); } }
    const x = P.update(dt); if (x?.type === 'throw') audio.ball?.('serve', 0, 0.6); for (const p of P.up) { let m = M.get(p); if (!m) { m = new THREE.Group(); const a = new THREE.Mesh(geo, mt), b = new THREE.Mesh(rg, rim); b.rotation.x = Math.PI / 2; b.position.y = 0.02; m.add(a, b); v.scene.add(m); M.set(p, m); } m.position.set(p.x, p.y, p.z); m.rotation.set(1.15 + Math.sin(p.r) * 0.35, p.r, 0); } for (const [p, m] of M) if (!P.up.includes(p)) { m.removeFromParent(); M.delete(p); }
    for (const b of bits) { b.u.y -= 9 * dt; b.position.addScaledVector(b.u, dt); b.rotation.x += dt * 9; b.rotation.z += dt * 7; if (b.position.y < -1) b.visible = false; } hud.table({ score: [['Plates', `${P.got} / ${P.n}`, 'you'], ['Bullets', bullets(G), G.load > 0 ? 'low' : 't']] }); return P.over && (P.done = (P.done || 0) + dt) > 0.8;
  }); talk.stop(); tip(null); hud.off(); v.mine.low = true; v.quick = 0; v.model = null; return P;
}

// ---- guards, coming in through the doors while you stand still ----
// spots: [[x, z]] where each one stops. from: where they come in
export async function stand(v, { from, spots, say = [], eye, look, lost }) {
  // Nobody stops where you can't see them. On a narrow screen, they stand closer together
  const wide = Math.max(...spots.map(([x, z]) => Math.abs(x - eye[0]) / (z - eye[2]))), place = ([x, z]) => { const f = widen(60, v.cam.aspect), k = Math.min(1, Math.tan(f * Math.PI / 360) * v.cam.aspect * 0.78 / wide); return [eye[0] + (x - eye[0]) * k, z]; };
  let E = 0, saved = 0; await until_(async e => {
    if (E++) await fade(1, 0.3); const G = new Gun(), F = [], R = ease() + e; let hurt = 0, calm = 0, out = 0, next = 0.4, i = saved, tipped = true; v.weapon(); v.mine.low = false; v.mine.G.load(6); v.quick = 26; tip('stand'); const talk = banter(v, say, { first: 1.5, gap: 1.4 }); at(v, eye, look, 60); v.model = { foes_: F }; let dead = false;
    await run(dt => {
      next -= dt; const live = F.filter(f => f.s !== 'dead'); if (i < spots.length && next <= 0 && live.length < (R < 2 && i > 5 ? 3 : R > 3 ? 1 : 2)) { const P = v.add(`G${E}_${i}`, from[0] + (i % 2 ? 0.5 : -0.5), from[1], 0, 0, CAST.Guard.look); v.arm(P); P.setMood('grit'); const f = new Foe({ ease: R, quick: 1.1 }); f.P = P; P.speed = 3.4; const [sx, sz] = place(spots[i]); P.path = { x: sx, z: sz, ry: Math.atan2(eye[0] - sx, eye[2] - sz), done: () => { f.set = true; P.path = null; } }; F.push(f); if (i === 0 || i % 2 === 0) audio.door(); i++; next = 1.5; }
      const d = pointer(v), c = v.cam.position; let best = null, m = 0.085; for (const f of F) { if (f.s === 'dead') continue; const h = v.head(f.P); for (const [y, w] of [[0, 1], [-0.35, 0.8], [-0.7, 0.8]]) { const a = Math.acos(clamp(h.clone().add(V3(0, y, 0)).sub(c).normalize().dot(d), -1, 1)) * w; if (a < m) { m = a; best = f; f.top = y === 0; } } } const kx = input.touch ? 0.86 : 1; hud.aim(v.tip.x * kx * 0.5 + 0.5, 0.5 - v.tip.y * kx * 0.5, !!best, G.load > 0 ? 0.6 : 1);
      if (trigger(v, G, dt, best, v.hit) && best) { kill(v, best, d); if (tipped) { tipped = false; tip(null); } } let hot = 0; for (const f of F) { const x = f.update(dt, { sees: f.set, d: 4 }); if (f.s === 'aim') { v.gun(f.P, V3(c.x, c.y - 0.04, c.z)); hot = Math.max(hot, f.k); } else if (f.s !== 'dead' && f.s !== 'rest') f.P.mark = null; if (x?.type === 'aim') audio.cock(clamp(f.P.root.position.x / 4, -1, 1)); if (x?.type === 'shot') { f.P.fl = 0.07; audio.shot({ dist: 0.15 }); if (x.hit) { hurt++; calm = 0; v.shake = 0.09; audio.splat(0, 0.6); if (hurt > 3 + Math.min(2, R)) dead = f; } } }
      calm += dt; if (calm > 3 && hurt) { hurt--; calm = 1.5; } hud.hurt(hurt * 0.26 + hot * 0.12); hud.warn(hot > 0.45 ? '!' : null, true); hud.table({ score: [['Bullets', bullets(G), G.load > 0 ? 'low' : 'you'], ['Guards', spots.length - saved - F.filter(f => f.s === 'dead').length, 't']] }); audio.tension(1); if (dead) return true; return i >= spots.length && F.every(f => f.s === 'dead') && (out += dt) > 0.9;
    }); talk.stop(); hud.off(); tip(null); v.quick = 0; v.model = null; for (const f of F) f.P.mark = null; if (!dead) { hud.hurt(0); return true; } saved = Math.min(spots.length - 3, saved + F.filter(f => f.s === 'dead').length); ui.lens(24); audio.thud(0, 1.2); game.fade = 0; await wait(1); ui.lens(0); for (const f of F) { f.P.root.visible = false; f.P.gone = true; } return false;
  }, lost || PLAY.shot);
}
// Somebody goes down
export function kill(v, f, d) { const P = f.P, h = v.head(P); f.s = 'dead'; P.path = null; P.run = null; P.mark = null; if (f.top) P.shoot('R'); else h.y -= 0.4; v.gore.shot(h, V3(d.x, 0.15, d.z)); audio.splat(0, 0.9); P.setMood('dead'); v.die(P, Math.random() < 0.5 ? 'back' : 'left'); if (P.gun) P.gun.g.visible = false; }
export { bullets };
