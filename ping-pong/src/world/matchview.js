// Your side of the table, through your own eyes.
import { THREE, dispose, mat, clamp, lerp, smooth, YELLOW, blood } from '../../../engine/gfx/core.js';
import { T } from '../../../engine/gfx/textures.js';
import { Person, animatePlayer, POSE } from '../../../engine/gfx/person.js';
import { Hall } from './hall.js';
import { Match } from '../pong/match.js';
import { DT, TB } from '../pong/physics.js';
import { audio } from '../../../engine/audio/audio.js';
import { ui } from '../../../engine/ui.js';
import { CAST } from '../story/cast.js';

const cap = s => s[0].toUpperCase() + s.slice(1), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), damp = (r, dt) => 1 - Math.pow(r, dt);
export const EYE = V3(0, 1.43, 2.58), PLAY = V3(0, 1.54, 2.86); // where your head is when it is held still, and when you are playing
const SAID = { net: 'Into the net', long: 'Too hard', wide: 'Too wide', late: 'You did not reach it' };
export class MatchView {
  // o: { round, far, name, sim, hooks, gore, settings }
  constructor(o) {
    this.o = o; this.h = o.hooks || {}; this.H = o.H || new Hall(o.round, { gore: o.gore, sign: o.sign }); this.scene = this.H.scene; this.env = this.H.env; this.gore = this.H.gore; this.sim = new Match(o.sim); this.cam = new THREE.PerspectiveCamera(50, 1, 0.03, 60); this.eye = this.cam.position; this.eye.copy(EYE); this.H.ear = this.eye; this.look = V3(0, 1, -1); this.t = this.acc = this.shake = 0; this.names = [o.name || 'YOU', CAST[o.far].name]; this.grade = { ...this.H.grade }; this.hooksOn = true;
    this.far = new Person(this.env, CAST[o.far].look); this.far.id = o.far; this.far.at(0, -1.95, 0); this.far.set(POSE.ready(0), 1); this.scene.add(this.far.root);
    const bm = mat(this.env, { unlit: true, vc: false, tint: YELLOW, fog: 0 }); this.ball = new THREE.Mesh(this.H.ballGeo, bm); this.scene.add(this.ball); this.trail = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(this.H.ballGeo, mat(this.env, { unlit: true, vc: false, tint: YELLOW, fog: 0 })); m.material.uniforms.uGhost.value = 0.6 - i * 0.07; m.visible = false; this.scene.add(m); return m; }); this.hist = [];
    const flat = (map, tint, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(this.env, { map, unlit: true, alpha: true, vc: false, tint, opacity: op, fog: 0, offset: 6 })); m.visible = false; m.renderOrder = 3; this.scene.add(m); return m; }; this.shadow = flat(T.blob(), 0, 0.85); this.shadow.rotation.x = -Math.PI / 2; this.H.shocked = k => { this.sim.shaky = Math.min(1, this.sim.shaky + k); };
    this.arm(); this.stepD = 0; audio.space(this.H.space); audio.beds(this.H.beds); this.live = false; this.h.start?.(this); this.board();
  }
  arm() { // your hand, and what is in it
    const P = this.you = new Person(this.env, CAST.you.look, { shadow: false }), H = this.hand = P.j.haR, F = this.fore = P.j.elR; for (const n in P.parts) if (!['haR', 'elR'].includes(n)) for (const o of P.parts[n]) o.visible = false; P.head.visible = false; F.remove(H); this.scene.add(H, F); this.batP = V3(0, 0.98, 1.8); this.batB = V3(-0.3, 0.85, -0.4); this.batN = V3(0, 0, -1); H.scale.setScalar(1.05); this.scene.add(P.root); P.root.visible = false;
  }
  // ---- scoreboard ----
  risk(i) { if (this.noRisk) return null; const l = this.sim.score.games[1 - i]; return l >= 2 ? 6 : l + 1; }
  hud(on = true) { if (!on || this.o.sim?.practice || this.noHud) { ui.bug(null); return; } const s = this.sim.score, k = this.fb && this.t < this.fbT ? this.fb : this.sim.phase === 'rally' && this.sim.strokes > 5 ? `${this.sim.strokes} strokes` : ''; ui.bug([0, 1].map(i => ({ name: this.names[i], live: true, serve: s.server === i, games: s.games[i], points: s.p[i], risk: this.risk(i) })), k, this.sim.strokes > 9); this.board(); }
  board() { const s = this.sim.score; this.H.show?.([0, 1].map(i => [this.names[i], s.games[i], s.p[i], !(i && this.far.wound) && !(!i && this.youDead)]), this.foot || 'FIRST TO THREE GAMES'); }
  ump(text, voice = text, o = {}) { audio.say(voice, { pitch: 84, ...o, pan: -0.45 }); ui.sub(cap(text) + '.', { who: 'Umpire', ms: 1500 }); }
  // Someone says something, with their mouth
  say(P, who, text, ms) { const t = ms || 900 + text.length * 48; if (P) P.talking = t / 1000 * 0.85; const v = CAST[P?.id]?.voice; if (v) { let n = 0; const g = () => { if (n++ < Math.min(26, text.length / 3) && P.talking > 0) { audio.blip(v / 145); setTimeout(g, 70); } }; g(); } ui.sub(text, { who, ms: t }); return t / 1000; }

  update(dt, inp) {
    this.t += dt; const s = this.sim; if (this.bot) inp = this.bot.input(s); const k = this.slow ?? 1; if (this.freeze > 0) this.freeze -= dt; else if (this.live && !this.frozen) { this.acc += dt * k; while (this.acc >= DT) { this.acc -= DT; s.step(inp); } for (const e of s.drain()) this.event(e); }
    this.h.tick?.(this, dt); this.H.update(dt * k, this.cam); if (this.live) this.hud(); this.bodies(dt * k); this.bat(dt); this.balls(); this.camera(dt); this.heartbeat(dt); const up = this.live && (s.phase === 'rally' || s.phase === 'serve') && !this.leaning; if (up !== this.up) document.body.classList.toggle('rally', this.up = up); // words go above the table while there is a ball on it
    const T = this.live ? clamp((this.base ?? 0.25) + (s.phase === 'rally' ? s.strokes * 0.035 : 0) + (s.score.gamePoint() >= 0 ? 0.25 : 0)) : 0.12; this.tense = (this.tense ?? T) + (T - (this.tense ?? T)) * Math.min(1, dt * 2); audio.tension(this.quiet ? 0 : this.tense); // the music leans in as a rally goes on
  }
  event(e) {
    const s = this.sim, pan = clamp((e.x || 0) / 1.4, -0.7, 0.7), far = clamp((1.8 - (e.z ?? 0)) / 9); if (this.h.event?.(this, e) === false) return;
    if (e.type === 'hit') { if (e.i === 0) this.hits = (this.hits || 0) + 1; audio.hit({ power: e.power, pan, dist: far, kind: e.kind, sweet: e.i === 0 && e.power > 0.55 }); this.hist = []; if (e.i === 0) { this.punch = 0.3 + e.power; if (e.kind === 'smash') { this.shake = 0.03; this.freeze = 0.05; } else if (e.power > 0.6) this.shake = 0.01; } else if (e.kind === 'smash') this.shake = 0.02; this.trailTint(e.kind === 'smash' ? 2 : e.top); }
    else if (e.type === 'bounce') { audio.bounce({ on: e.on, v: clamp(e.v / 5), pan, dist: far }); if (this.wet && e.on === 'table' && Math.random() < 0.5) this.gore.burst({ x: e.x, y: TB.Y + 0.02, z: e.z }, { x: 0, y: 0.6, z: 0 }, 6, 1.1, 0.7); }
    else if (e.type === 'net' || e.type === 'cord') audio.net(); else if (e.type === 'let') this.ump('Let', 'let'); if (e.note) { this.fb = SAID[e.note]; this.fbT = this.t + 1.3; }
    if (e.type === 'point' && e.res === 'point') { const n = s.score.total; setTimeout(() => { if (!this.dead && this.live && s.score.total === n && !this.mute) this.call(); }, 430); }
    else if (e.type === 'game') this.gameOver = { w: e.w }; else if (e.type === 'match') this.over = { w: e.w };
  }
  call() { const c = this.sim.score.call(); this.ump(c.replace(' ', c.includes('all') ? ' ' : '\u2013'), c); }
  trailTint(top) { const c = top < -0.1 ? [0.75, 0.9, 1] : top > 0.9 ? [1, 0.6, 0.2] : [0.85, 0.94, 0.23]; for (const m of this.trail) m.material.uniforms.uTint.value.setRGB(...c); }

  bodies(dt) {
    const s = this.sim, q = s.p[1], F = this.far; if (F.fall || this.manual) { F.live(dt); return; }
    animatePlayer(F, q, this.farLook || this.ball.position, dt, { tossing: s.phase === 'toss' && s.score.server === 1, limp: this.limp || 0, stiff: s.phase === 'dead' || s.phase === 'ready' ? 0.35 : 0 }); if (this.jit) for (const n of ['haR', 'elR', 'elL', 'neck']) F.j[n].rotation.x += (Math.random() - 0.5) * 0.09 * this.jit;
    if (Math.abs(q.v) > 0.5 && this.live) { this.stepD += Math.abs(q.v) * dt; if (this.stepD > 0.5) { this.stepD = 0; audio.step('wood', 0.3, q.x / 3); } }
  }
  // The bat is where your hand is. The wrist does a little acting, and that is all.
  bat(dt) {
    const s = this.sim, q = s.p[0], P = this.batP, B = this.batB, N = this.batN, vis = !this.noHand; this.hand.visible = this.fore.visible = vis; if (!vis) return; const k = damp(1e-6, dt), low = clamp((q.z - 1.95) / 0.2);
    P.set(q.x, lerp(q.y, 0.82, this.resting ? low : 0) + Math.sin(this.t * 2.4) * 0.004, q.z); const tb = V3(clamp(-0.3 - q.x * 0.45 + q.vx * 0.05, -0.85, 0.6), 0.85, clamp(-0.42 + q.vz * 0.05, -0.9, 0.2)).normalize(), tn = V3(clamp(q.vx * 0.1, -0.5, 0.5), clamp(-0.12 + q.vz * 0.07, -0.55, 0.3), -1);
    B.lerp(tb, k).normalize(); N.lerp(tn, k); const z = N.clone().addScaledVector(B, -N.dot(B)).normalize(), y = B.clone().negate(), x = y.clone().cross(z), h = V3().copy(P).addScaledVector(B, -0.225), j = (this.jitMe || 0) + s.shaky * 1.5; if (j) { h.x += (Math.random() - 0.5) * 0.006 * j; h.y += (Math.random() - 0.5) * 0.006 * j; }
    this.hand.position.copy(h); this.hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); const el = V3(this.eye.x + 0.3 + (h.x - this.eye.x) * 0.5, 0.72, Math.max(2.42, h.z + 0.2)), d = h.clone().sub(el).normalize(), y2 = d.clone().negate(), x2 = y2.clone().cross(V3(0, 0, 1)).normalize(), z2 = x2.clone().cross(y2); this.fore.position.copy(h).addScaledVector(d, -0.27); this.fore.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x2, y2, z2));
  }
  layBat(P, x, z, ry) { const m = P.racket.clone(); m.position.set(x, TB.Y + 0.014, z); m.rotation.set(-Math.PI / 2, 0, ry); m.visible = true; this.scene.add(m); return m; }
  bleed() { // some of it is on you now
    if (!blood.k) return;
    for (const o of [...this.you.parts.haR, ...this.you.parts.elR, ...this.you.racket.children]) { const c = o.geometry.attributes.color; if (!c) continue; for (let i = 0; i < c.count; i++) if (Math.random() < 0.34) c.setXYZ(i, 0.42, 0.03, 0.05); c.needsUpdate = true; } this.wet = true; }
  balls() {
    const s = this.sim, b = s.ball, on = !this.hideBall && !!(this.live || this.showBall) && s.phase !== 'over'; this.ball.visible = on; this.shadow.visible = on; if (!on) { for (const m of this.trail) m.visible = false; return; }
    this.ball.position.set(b.x, b.y, b.z); if ((s.phase === 'serve' || s.phase === 'ready') && s.score.server) { this.ball.position.copy(this.far.j.haL.getWorldPosition(V3())); this.ball.position.y += 0.03; } const d = this.eye.distanceTo(this.ball.position); this.ball.scale.setScalar(clamp(d * 0.0062, 0.021, 0.034));
    if (s.phase === 'rally') { this.hist.unshift(this.ball.position.clone()); this.hist.length = Math.min(this.hist.length, 9); } else this.hist.length = 0; this.trail.forEach((m, i) => { const h = this.hist[i + 1]; m.visible = !!h && i < 7; if (h) { m.position.copy(h); m.scale.setScalar(this.ball.scale.x * (0.9 - i * 0.09)); } }); const over = Math.abs(b.x) < TB.HW && Math.abs(b.z) < TB.HL && b.y > TB.Y - 0.01, y = over ? TB.Y : 0, h = b.y - y; this.shadow.position.set(b.x, y + 0.006, b.z); this.shadow.scale.setScalar(0.07 + h * 0.09); this.shadow.material.uniforms.uAlpha.value = clamp(0.95 - h * 0.7);
  }
  heartbeat(dt) { if (!this.heart) return; this.hb = (this.hb || 0) - dt; if (this.hb <= 0) { audio.heart(this.heart); this.hb = this.heartRate || 1; } }
  // focus: { at: () => Vector3, fov, k } leans in without leaving your own head
  camera(dt) {
    const c = this.cam; if (this.shot) { this.shot(c, this.t, dt); c.updateProjectionMatrix(); return; } const q = this.sim.p[0], f = this.focus, k = damp(0.012, dt), at = f ? f.at() : V3(q.x * 0.14, 0.93, -1.0), w = f ? damp(f.k ?? 0.02, dt) : k; this.shake *= 0.86; this.punch = (this.punch || 0) * Math.pow(0.001, dt);
    const E = f?.eye, ek = E ? damp(f.ek ?? 0.12, dt) : k, H = f || !this.live ? EYE : PLAY, ex = E ? E[0] : this.live ? q.x * 0.34 : 0, ey = E ? E[1] : H.y, ez = E ? E[2] : H.z, br = Math.sin(this.t * 1.7) * 0.006 * (1 + (this.fear || 0) * 2); this.eye.x += (ex - this.eye.x) * ek; this.eye.y += (ey + br - this.eye.y) * ek; this.eye.z += (ez - (this.punch || 0) * 0.05 - this.eye.z) * ek; this.look.lerp(at, w); c.up.set(0, 1, 0); const j = this.shake + (this.fear || 0) * 0.002; c.lookAt(this.look.x + (Math.random() - 0.5) * j, this.look.y + (Math.random() - 0.5) * j, this.look.z); c.fov += ((f?.fov ?? 50) - c.fov) * w; c.updateProjectionMatrix();
  }
  head(P = this.far) { return P.head.getWorldPosition(V3()); }
  play(on) { this.live = !!on; if (!on) ui.bug(null); }
  dispose() { this.dead = true; document.body.classList.remove('rally'); ui.bug(null); ui.lens(0); ui.lids(false); this.far.dispose(); this.you.dispose(); this.hand.removeFromParent(); this.fore.removeFromParent(); this.H.dispose(); dispose(this.scene); }
}
