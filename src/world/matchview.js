// Your side of the table, through your own eyes.
import { THREE, dispose, mat, clamp, lerp, smooth, YELLOW, blood } from '../gfx/core.js';
import { T } from '../gfx/textures.js';
import { Person, animatePlayer, POSE } from '../gfx/person.js';
import { Hall } from './hall.js';
import { Match, IDEAL, PERFECT } from '../pong/match.js';
import { N as WORDS } from '../pong/score.js';
import { DT, TB } from '../pong/physics.js';
import { audio } from '../audio/audio.js';
import { ui } from '../ui.js';
import { CAST } from '../story/cast.js';

const cap = s => s[0].toUpperCase() + s.slice(1), V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), damp = (r, dt) => 1 - Math.pow(r, dt);
export const EYE = V3(0, 1.43, 2.58);
export class MatchView {
  // o: { round, far, name, sim, hooks, gore, settings }
  constructor(o) {
    this.o = o; this.h = o.hooks || {}; this.H = o.H || new Hall(o.round, { gore: o.gore }); this.scene = this.H.scene; this.env = this.H.env; this.gore = this.H.gore; this.sim = new Match(o.sim); this.cam = new THREE.PerspectiveCamera(50, 1, 0.03, 60); this.eye = this.cam.position; this.eye.copy(EYE); this.H.ear = this.eye; this.look = V3(0, 1, -1); this.t = this.acc = this.shake = 0; this.names = [o.name || 'YOU', CAST[o.far].name]; this.grade = { ...this.H.grade }; this.hooksOn = true;
    this.far = new Person(this.env, CAST[o.far].look); this.far.id = o.far; this.far.at(0, -1.95, 0); this.far.set(POSE.ready(0), 1); this.scene.add(this.far.root);
    const bm = mat(this.env, { unlit: true, vc: false, tint: YELLOW, fog: 0 }); this.ball = new THREE.Mesh(this.H.ballGeo, bm); this.scene.add(this.ball); this.trail = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(this.H.ballGeo, mat(this.env, { unlit: true, vc: false, tint: YELLOW, fog: 0 })); m.material.uniforms.uGhost.value = 0.6 - i * 0.07; m.visible = false; this.scene.add(m); return m; }); this.hist = [];
    const flat = (map, tint, op) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(this.env, { map, unlit: true, alpha: true, vc: false, tint, opacity: op, fog: 0, offset: 6 })); m.visible = false; m.renderOrder = 3; this.scene.add(m); return m; }; this.shadow = flat(T.blob(), 0, 0.85); this.shadow.rotation.x = -Math.PI / 2; this.ring = flat(T.ring(), 0xe6e1d1, 0.8); this.dot = flat(T.ring(), 0xe6e1d1, 0.45); for (const m of [this.ring, this.dot]) m.material.depthTest = false;
    this.arm(); this.stepD = 0; audio.space(this.H.space); audio.beds(this.H.beds); this.live = false; this.h.start?.(this); this.board();
  }
  arm() { // your hand, and what is in it
    const P = this.you = new Person(this.env, CAST.you.look, { shadow: false }), H = this.hand = P.j.haR, F = this.fore = P.j.elR; for (const n in P.parts) if (!['haR', 'elR'].includes(n)) for (const o of P.parts[n]) o.visible = false; P.head.visible = false; F.remove(H); this.scene.add(H, F); this.batP = V3(0, 0.98, 1.8); this.batB = V3(-0.3, 0.85, -0.4); this.batN = V3(0, 0, -1); H.scale.setScalar(1.05); this.scene.add(P.root); P.root.visible = false;
  }
  // ---- scoreboard ----
  risk(i) { if (this.noRisk) return 0; const l = this.sim.score.games[1 - i]; return l >= 2 ? 6 : l + 1; }
  hud(on = true) { if (!on || this.o.sim?.practice || this.noHud) { ui.bug(null); return; } const s = this.sim.score, k = this.sim.phase === 'rally' && this.sim.strokes > 5 ? `${this.sim.strokes} strokes` : ''; ui.bug([0, 1].map(i => ({ name: this.names[i], live: true, serve: s.server === i, games: s.games[i], points: s.p[i], risk: this.risk(i) })), k, this.sim.strokes > 9); this.board(); }
  board() { const s = this.sim.score; this.H.show?.([0, 1].map(i => [this.names[i], s.games[i], s.p[i], !(i && this.far.wound) && !(!i && this.youDead)]), this.foot || 'FIRST TO THREE GAMES'); }
  ump(text, voice = text, o = {}) { audio.say(voice, { pitch: 84, ...o, pan: -0.45 }); ui.sub(cap(text) + '.', { who: 'Umpire', ms: 1500 }); }
  // Someone says something, with their mouth
  say(P, who, text, ms) { const t = ms || 900 + text.length * 48; if (P) P.talking = t / 1000 * 0.85; const v = CAST[P?.id]?.voice; if (v) { let n = 0; const g = () => { if (n++ < Math.min(26, text.length / 3) && P.talking > 0) { audio.blip(v / 145); setTimeout(g, 70); } }; g(); } ui.sub(text, { who, ms: t }); return t / 1000; }

  update(dt, inp) {
    this.t += dt; const s = this.sim; if (this.bot) inp = { ...inp, ...this.bot.input(s) }; const k = this.slow ?? 1; if (this.live && !this.frozen) { this.acc += dt * k; let first = true; while (this.acc >= DT) { this.acc -= DT; s.step(first ? inp : { ...inp, pressed: null }); first = false; } for (const e of s.drain()) this.event(e); }
    this.h.tick?.(this, dt); this.H.update(dt * k, this.cam); if (this.live) this.hud(); this.bodies(dt * k); this.bat(dt); this.balls(); this.camera(dt); this.heartbeat(dt); const tense = this.live ? clamp((this.base ?? 0.22) + (s.phase === 'rally' ? s.strokes * 0.03 : 0) + (s.score.gamePoint() >= 0 ? 0.2 : 0)) : 0; this.pl = (this.pl || 0) + (tense - (this.pl || 0)) * Math.min(1, dt * 3); audio.pulse(this.noPulse || this.pl < 0.03 ? 0 : this.pl);
  }
  event(e) {
    const s = this.sim, pan = clamp((e.x || 0) / 1.4, -0.7, 0.7), far = clamp((1.8 - (e.z ?? 0)) / 9); if (this.h.event?.(this, e) === false) return;
    if (e.type === 'hit') { audio.hit({ power: clamp((e.speed - 4) / 6), pan, dist: far, kind: e.kind, sweet: e.perfect && e.i === 0 }); if (!this.noNotes && e.strokes > 1) audio.note(e.strokes, { g: clamp(0.03 + e.strokes * 0.013, 0, this.noteMax || 0.26) }); this.hist = []; if (e.i === 0) { this.punch = e.perfect ? 1 : 0.4; if (e.perfect) this.shake = 0.012; if (e.kind === 'smash') this.shake = 0.03; } else if (e.kind === 'smash') this.shake = 0.02; this.trailTint(e.top); }
    else if (e.type === 'bounce') { audio.bounce({ on: e.on, v: clamp(e.v / 5), pan, dist: far }); if (this.wet && e.on === 'table' && Math.random() < 0.5) this.gore.burst({ x: e.x, y: TB.Y + 0.02, z: e.z }, { x: 0, y: 0.6, z: 0 }, 6, 1.1, 0.7); }
    else if (e.type === 'net' || e.type === 'cord') audio.net(); else if (e.type === 'let') this.ump('Let', 'let');
    else if (e.type === 'point' && e.res === 'point') { const n = s.score.total; setTimeout(() => { if (!this.dead && this.live && s.score.total === n && !this.mute) this.call(); }, 430); }
    else if (e.type === 'game') this.gameOver = { w: e.w }; else if (e.type === 'match') this.over = { w: e.w };
  }
  call() { const c = this.sim.score.call(); this.ump(c.replace(' ', c.includes('all') ? ' ' : '\u2013'), c); }
  trailTint(top) { const c = top < -0.1 ? [0.75, 0.9, 1] : top > 0.9 ? [1, 0.6, 0.2] : [0.85, 0.94, 0.23]; for (const m of this.trail) m.material.uniforms.uTint.value.setRGB(...c); }

  bodies(dt) {
    const s = this.sim, q = s.p[1], F = this.far; if (F.fall || this.manual) { F.live(dt); return; }
    animatePlayer(F, q, this.farLook || this.ball.position, dt, { tossing: s.phase === 'toss' && s.score.server === 1, limp: this.limp || 0, stiff: s.phase === 'dead' || s.phase === 'ready' ? 0.35 : 0 }); if (this.jit) for (const n of ['haR', 'elR', 'elL', 'neck']) F.j[n].rotation.x += (Math.random() - 0.5) * 0.09 * this.jit;
    if (Math.abs(q.v) > 0.5 && this.live) { this.stepD += Math.abs(q.v) * dt; if (this.stepD > 0.5) { this.stepD = 0; audio.step('wood', 0.3, q.x / 3); } }
  }
  bat(dt) {
    const s = this.sim, q = s.p[0], P = this.batP, B = this.batB, N = this.batN, tp = V3(q.x, 0.97 + Math.sin(this.t * 2.4) * 0.006, 1.78), tb = V3(-0.25, 0.82, -0.45), tn = V3(0, -0.1, -1); let k = damp(1e-7, dt); const vis = !this.noHand; this.hand.visible = this.fore.visible = vis; if (!vis) return;
    if (s.phase === 'toss' && s.score.server === 0) { const u = clamp((s.t - s.tossT) / 0.44); tp.set(q.x + 0.18, 0.98 + 0.05 * u, 1.95 - 0.22 * smooth((u - 0.65) / 0.35)); tb.set(0.75, 0.4, -0.4); } else if (s.phase === 'serve' && s.score.server === 0) { tp.set(q.x + 0.2, 0.94, 1.9); tb.set(0.7, 0.5, -0.4); }
    else if (q.plan && q.eta < 0.4) { const p = q.plan, r = p.x >= q.x - 0.06, back = smooth(q.eta / 0.16); tp.set(lerp(q.x, clamp(p.x, q.x - 0.34, q.x + 0.34), q.armed ? 1 : 0.3) + (r ? 0.1 : -0.1) * back, lerp(p.y - 0.01, 0.95, back * 0.7), Math.min(1.85, p.z + 0.03) + 0.2 * back); tb.set(r ? 0.72 : -0.78, 0.5, -0.35); tn.set(r ? -0.15 : 0.15, -0.2, -1); }
    if (q.swing) { const w = q.swing, t = w.t, r = w.right, u = smooth(t / 0.17), f = 1 - smooth((t - 0.17) / 0.2), chop = w.kind === 'chop' || w.kind === 'drop'; if (t < 0.37) { tp.set(w.x + (r ? -0.26 : 0.2) * u * f, w.y + (chop ? -0.13 : w.kind === 'smash' ? -0.22 : 0.2) * u * f, Math.min(1.8, w.z) - 0.3 * u * f + 0.02); tb.set((r ? 0.72 : -0.78) * (1 - 0.7 * u), 0.55 + 0.3 * u, -0.45); tn.set(r ? -0.35 * u : 0.35 * u, chop ? 0.6 : -0.45 * u, -1); k = Math.max(k, t < 0.05 ? 1 : 0.6); } }
    P.lerp(tp, k); B.lerp(tb.normalize(), k * 0.8).normalize(); N.lerp(tn, k); const z = N.clone().addScaledVector(B, -N.dot(B)).normalize(), y = B.clone().negate(), x = y.clone().cross(z), h = V3().copy(P).addScaledVector(B, -0.225); if (this.jitMe) { h.x += (Math.random() - 0.5) * 0.006 * this.jitMe; h.y += (Math.random() - 0.5) * 0.006 * this.jitMe; }
    this.hand.position.copy(h); this.hand.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); const el = V3(this.eye.x + 0.3 + (h.x - this.eye.x) * 0.5, 0.74, 2.42), d = h.clone().sub(el).normalize(), y2 = d.clone().negate(), x2 = y2.clone().cross(V3(0, 0, 1)).normalize(), z2 = x2.clone().cross(y2); this.fore.position.copy(h).addScaledVector(d, -0.27); this.fore.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x2, y2, z2));
  }
  bleed() { // some of it is on you now
    if (!blood.k) return;
    for (const o of [...this.you.parts.haR, ...this.you.parts.elR, ...this.you.racket.children]) { const c = o.geometry.attributes.color; if (!c) continue; for (let i = 0; i < c.count; i++) if (Math.random() < 0.34) c.setXYZ(i, 0.42, 0.03, 0.05); c.needsUpdate = true; } this.wet = true; }
  balls() {
    const s = this.sim, b = s.ball, on = !this.hideBall && (this.live || this.showBall) && s.phase !== 'over'; this.ball.visible = on; this.shadow.visible = on; if (!on) { for (const m of [...this.trail, this.ring, this.dot]) m.visible = false; return; }
    this.ball.position.set(b.x, b.y, b.z); if (s.phase === 'serve' || s.phase === 'ready') { const i = s.score.server, p = i ? this.far.j.haL.getWorldPosition(V3()) : V3(b.x - 0.12, 0.98, 1.66); this.ball.position.copy(p); if (i) this.ball.position.y += 0.03; } const d = this.eye.distanceTo(this.ball.position); this.ball.scale.setScalar(clamp(d * 0.0062, 0.021, 0.034));
    if (s.phase === 'rally') { this.hist.unshift(this.ball.position.clone()); this.hist.length = Math.min(this.hist.length, 9); } else this.hist.length = 0; this.trail.forEach((m, i) => { const h = this.hist[i + 1]; m.visible = !!h && i < 7; if (h) { m.position.copy(h); m.scale.setScalar(this.ball.scale.x * (0.9 - i * 0.09)); } }); const over = Math.abs(b.x) < TB.HW && Math.abs(b.z) < TB.HL && b.y > TB.Y - 0.01, y = over ? TB.Y : 0, h = b.y - y; this.shadow.position.set(b.x, y + 0.006, b.z); this.shadow.scale.setScalar(0.07 + h * 0.09); this.shadow.material.uniforms.uAlpha.value = clamp(0.95 - h * 0.7);
    const q = s.p[0], P = s.phase === 'rally' && s.last === 1 && q.plan && s.assist && this.live && !this.noRing, tossing = s.phase === 'toss' && s.score.server === 0, eta = P ? q.eta - IDEAL : tossing ? 0.43 - (s.t - s.tossT) : -1; this.ring.visible = this.dot.visible = (P || tossing) && eta > -0.06 && eta < 0.75; if (this.ring.visible) { const c = P ? q.plan : { x: b.x, y: 1.0, z: 1.62 }; for (const m of [this.ring, this.dot]) { m.position.set(c.x, c.y, c.z); m.quaternion.copy(this.cam.quaternion); } this.dot.scale.setScalar(0.1); this.ring.scale.setScalar(0.1 + Math.max(0, eta) * 0.62); const hot = Math.abs(eta) < PERFECT + 0.02; this.ring.material.uniforms.uTint.value.setHex(hot ? YELLOW : 0xe6e1d1, THREE.LinearSRGBColorSpace); this.dot.material.uniforms.uTint.value.setHex(hot ? YELLOW : 0xe6e1d1, THREE.LinearSRGBColorSpace); this.dot.material.uniforms.uAlpha.value = hot ? 1 : 0.45; }
  }
  heartbeat(dt) { if (!this.heart) return; this.hb = (this.hb || 0) - dt; if (this.hb <= 0) { audio.heart(this.heart); this.hb = this.heartRate || 1; } }
  // focus: { at: () => Vector3, fov, k } leans in without leaving your own head
  camera(dt) {
    const c = this.cam; if (this.shot) { this.shot(c, this.t, dt); c.updateProjectionMatrix(); return; } const q = this.sim.p[0], f = this.focus, k = damp(0.004, dt), at = f ? f.at() : V3(q.x * 0.3, 0.97, -1.0), w = f ? damp(f.k ?? 0.02, dt) : k; this.shake *= 0.86; this.punch = (this.punch || 0) * Math.pow(0.001, dt);
    const E = f?.eye, ek = E ? damp(f.ek ?? 0.12, dt) : k, ex = E ? E[0] : q.x * 0.5, ey = E ? E[1] : EYE.y, ez = E ? E[2] : EYE.z, br = Math.sin(this.t * 1.7) * 0.006 * (1 + (this.fear || 0) * 2); this.eye.x += (ex - this.eye.x) * ek; this.eye.y += (ey + br - this.eye.y) * ek; this.eye.z += (ez - (this.punch || 0) * 0.05 - this.eye.z) * ek; this.look.lerp(at, w); c.up.set(0, 1, 0); const j = this.shake + (this.fear || 0) * 0.002; c.lookAt(this.look.x + (Math.random() - 0.5) * j, this.look.y + (Math.random() - 0.5) * j, this.look.z); c.fov += ((f?.fov ?? 50) - c.fov) * w; c.updateProjectionMatrix();
  }
  head(P = this.far) { return P.head.getWorldPosition(V3()); }
  play(on) { this.live = !!on; if (!on) { ui.bug(null); audio.pulse(0); this.pl = 0; } }
  dispose() { this.dead = true; ui.bug(null); audio.pulse(0); ui.lens(0); ui.lids(false); this.far.dispose(); this.you.dispose(); this.hand.removeFromParent(); this.fore.removeFromParent(); this.H.dispose(); dispose(this.scene); }
}
void WORDS;
