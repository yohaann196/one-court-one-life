// A match you can see and hear: wires the simulation to the court, the bodies, the camera and the speakers.
import { THREE, dispose, mat, clamp, lerp, color, YELLOW } from '../gfx/core.js';
import { T } from '../gfx/textures.js';
import { Person, animatePlayer, stroke, POSE } from '../gfx/person.js';
import { buildCourt } from './courts.js';
import { Match } from '../tennis/match.js';
import { DT, COURT } from '../tennis/physics.js';
import { audio } from '../audio/audio.js';
import { ui } from '../ui.js';
import { CAST } from '../story/cast.js';

const cap = s => s[0].toUpperCase() + s.slice(1);
const WHY = { out: 'Out', net: 'Net' };

export class MatchView {
  // o: { court, near, far (cast ids), sim (Match options), ctx, hooks, settings, name }
  constructor(o) {
    this.o = o; this.h = o.hooks || {}; this.C = buildCourt(o.court, o.ctx); this.scene = this.C.scene; this.env = this.C.env; this.sim = new Match({ surface: this.C.surface, ...o.sim });
    this.cam = new THREE.PerspectiveCamera(this.C.cam.fov, 1, 0.1, 260); this.t = 0; this.acc = 0; this.shake = 0; this.live = false; this.shot = null; this.crowdMode = 'ball'; this.names = [o.name || 'YOU', CAST[o.far]?.name ?? '']; this.grade = { ...this.C.grade };
    this.near = new Person(this.env, o.nearLook || CAST[o.near || 'you'].look); this.far = new Person(this.env, o.farLook || CAST[o.far].look); this.scene.add(this.near.root, this.far.root); if (o.noFar) this.far.root.visible = false;
    const bm = this.ballMat = mat(this.env, { unlit: true, vc: false, tint: YELLOW, fog: 0 }); this.ball = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), bm); this.scene.add(this.ball);
    this.trail = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(this.ball.geometry, mat(this.env, { unlit: true, vc: false, tint: YELLOW, fog: 0 })); m.material.uniforms.uGhost.value = 0.55 - i * 0.07; m.visible = false; this.scene.add(m); return m; }); this.hist = [];
    const flat = (map, tint, op, add) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(this.env, { map, unlit: true, alpha: true, vc: false, tint, opacity: op, fog: 0, offset: 3, add })); m.rotation.x = -Math.PI / 2; m.position.y = 0.025; m.renderOrder = 1; m.visible = false; this.scene.add(m); return m; };
    this.bshadow = flat(T.blob(), 0, 0.9); this.ring = flat(T.ring(), YELLOW, 0.5); this.foot = flat(T.ring(), 0xe6e1d1, 0.35); this.close = flat(T.ring(), YELLOW, 0.8);
    this.marks = Array.from({ length: 28 }, () => flat(T.blob(), { clay: 0x5a2418, sand: 0x0c0d12, grass: 0x3e4a30, hard: 0x182628 }[this.C.surface], { clay: 0.75, sand: 0.8, grass: 0.35, hard: 0.18 }[this.C.surface])); this.mi = 0;
    this.streaks = this.C.masts.length ? [this.near, this.far].flatMap(p => this.C.masts.map(m => { const s = flat(T.streak(), 0, 0.5); s.p = p; s.m = m; return s; })) : [];
    this.extras = []; this.stepD = [0, 0]; audio.space(this.C.space); audio.beds(this.C.beds); this.play(0); this.h.start?.(this);
  }
  // ---- scoreboard: what it says is up to the round ----
  rows() { const s = this.sim.score; return [0, 1].map(i => ({ name: this.names[i], live: i === 0 || !!this.o.farLive, serve: s.server === i && !s.practice, games: s.games[i], points: s.winner >= 0 ? '' : s.text(i) })); }
  hud(on = true) { if (!on || this.sim.practice) return ui.bug(null); let r = this.rows(), note = this.sim.strokes > 9 && this.sim.phase === 'rally' ? this.sim.strokes + ' strokes' : this.sim.second && ['ready', 'serve', 'toss'].includes(this.sim.phase) ? 'Second service' : ''; const w = this.h.hud?.(this, r, note); if (w) { r = w.rows || r; note = w.note ?? note; } ui.bug(r, note, w?.y ?? this.sim.strokes > 9); const b = this.h.board?.(this, r) || r; this.C.board?.show(b.map(q => [q.name, q.games, q.points === '\u2013' ? '-' : String(q.points).toUpperCase(), q.live]), this.boardFoot || 'NETHERSEA'); }
  ump(text, voice = text, o = {}) { audio.say(voice, { ...(this.h.voice || {}), ...o }); ui.sub(cap(text) + '.', { who: 'Umpire', ms: 1700 }); }

  update(dt, inp) {
    if (this.bot) inp = this.bot.input(this.sim);
    this.t += dt; const s = this.sim; this.slow = this.slow ?? 1; const k = this.o.speed || 1;
    if (this.live && !this.frozen) { this.acc += dt * k * this.slow; let first = true; while (this.acc >= DT) { this.acc -= DT; s.step(first ? inp : { ...inp, pressed: null, released: null }); first = false; } for (const e of s.drain()) this.event(e); }
    this.h.tick?.(this, dt); this.C.tick(this.t, dt); if (this.live) this.hud(); this.bodies(dt); this.balls(dt); this.crowd(dt); this.camera(dt); this.steps(dt); this.heartbeat(dt);
  }
  event(e) {
    const s = this.sim, b = s.ball, pan = clamp((e.x || 0) / 7, -0.8, 0.8); if (this.h.event?.(this, e) === false) return; const far = z => clamp((9 - z) / 26);
    if (e.type === 'hit') { if (!e.muted) audio.hit({ power: clamp((e.speed - 14) / 20), pan, dist: far(e.z), kind: e.kind, sweet: e.sweet, muffled: e.muffled || 0 }); if (!this.noNotes && e.strokes > 2) audio.note(e.strokes, { g: clamp(0.02 + e.strokes * 0.012, 0, this.noteMax || 0.24), wrong: this.noteWrong || 0 }); this.hist = []; if (e.sweet) this.shake = 0.05; }
    else if (e.type === 'bounce') { if (!e.muted) audio.bounce({ surf: this.C.surface, v: clamp((e.v + e.vy) / 24), pan, dist: far(e.z) }); if (!e.dead || Math.abs(e.vy) > 1) { const m = this.marks[this.mi++ % this.marks.length]; m.visible = true; m.position.set(e.x, 0.021, e.z); m.scale.set(0.12, 0.12 + e.v * 0.014, 1); } }
    else if (e.type === 'net') audio.net(); else if (e.type === 'cord') audio.net();
    else if (e.type === 'fault') this.ump(e.why === 'net' ? 'Fault' : 'Fault', 'fault'); else if (e.type === 'double') this.ump('Double fault'); else if (e.type === 'let') this.ump('Let. ' + (s.second ? 'Second' : 'First') + ' service', 'let ' + (s.second ? 'second' : 'first') + ' service');
    else if (e.type === 'point') { const long = e.strokes > 9; if (WHY[e.why] && e.why !== 'net') this.ump('Out'); if (!this.noApplause && e.w === 0 && (e.why === 'winner' || e.why === 'ace' || long)) audio.clap(Math.min(26, 3 + (this.C.seats?.length || 0)), 2, 0.7, this.unison || 0); if (e.res !== 'match') setTimeout(() => { if (!this.dead && this.live) this.call(e); }, e.why === 'out' ? 1250 : 700); }
    else if (e.type === 'match') { this.over = { w: e.w }; }
    else if (e.type === 'extra') this.addExtra(); else if (e.type === 'newgame') { for (const x of this.extras) x.root.visible = false; this.extras.length = 0; }
  }
  call(e) { const s = this.sim.score; if (this.h.call?.(this, e) === false) return; if (e.res === 'game') { const g = s.games, n = ['love', 'one', 'two', 'three', 'four', 'five'][Math.max(...g)] || ''; this.ump(`Game. ${g[0] === g[1] ? `Games are ${g[0]} all` : `${g[0]} \u2013 ${g[1]}`}`, 'game ' + n); } else this.ump(s.call().replace(' ', '\u2013').replace('–server', ', server').replace('–receiver', ', receiver').replace('–all', ' all'), s.call()); }

  bodies(dt) {
    const s = this.sim, b = s.ball, [p, q] = s.p; if (this.manual) return;
    animatePlayer(this.near, p, b, dt, { tossing: s.phase === 'toss' && s.score.server === 0, plan: p.plan }); this.near.lookAt(b, 0.9);
    if (this.h.far) this.h.far(this, q, dt); else { animatePlayer(this.far, q, b, dt, { tossing: s.phase === 'toss' && s.score.server === 1, plan: q.plan, fps: this.farFps || 0 }); this.far.lookAt(this.farLook || b, 1); }
    this.extras.forEach((P, i) => { const x = s.extras[i]; if (!x) return; let pose = POSE.ready(this.t + i), k = 0.2; if (x.swing && x.swing.t < 0.45) { pose = { ...pose, ...stroke('top', x.swing.right, clamp(x.swing.t / 0.28), x.swing.y) }; k = 0.8; } P.set(pose, k); P.lookAt(this.farLook || b, 1); });
    for (const m of this.streaks) { const r = m.p.root.position, a = Math.atan2(r.x - m.m.x, r.z - m.m.z); m.visible = m.p.root.visible && m.m.l.on > 0.1 && !m.p.noShadow; m.scale.set(0.75, 2.1, 1); m.position.set(r.x + Math.sin(a) * 1.0, 0.022, r.z + Math.cos(a) * 1.0); m.rotation.set(-Math.PI / 2, 0, a); }
  }
  addExtra() { const e = this.sim.extras.at(-1); if (!e) return; const P = new Person(this.env, CAST[this.o.far].look); P.at(e.x, e.z, 0); P.set(POSE.ready(0), 1); P.setMood('still'); this.scene.add(P.root); this.extras.push(P); }
  balls() {
    const s = this.sim, b = s.ball, on = !this.hideBall; this.ball.visible = on; if (!on) { for (const m of [...this.trail, this.bshadow, this.ring, this.foot, this.close]) m.visible = false; return; }
    this.ball.position.set(b.x, Math.max(b.y, 0.07), b.z); const d = this.cam.position.distanceTo(this.ball.position), sweet = s.phase === 'toss' && s.score.server === 0 && b.vy < 0 && Math.abs(b.y - 2.78) < 0.22; this.ball.scale.setScalar(clamp(d * 0.0052, 0.055, 0.15) * (sweet ? 1.7 : 1));
    if (s.phase === 'rally') { this.hist.unshift(this.ball.position.clone()); this.hist.length = Math.min(this.hist.length, 16); } else this.hist.length = 0; this.trail.forEach((m, i) => { const h = this.hist[(i + 1) * 2]; m.visible = !!h; if (h) { m.position.copy(h); m.scale.setScalar(this.ball.scale.x * (0.85 - i * 0.09)); } });
    this.bshadow.visible = true; this.bshadow.position.set(b.x, 0.026, b.z); const z = 0.3 + b.y * 0.05; this.bshadow.scale.set(z, z, 1);
    const p = s.p[0], in1 = s.phase === 'rally' && s.last === 1 && s.path, f = in1 && s.path.first; this.ring.visible = !!(f && s.bounces === 0 && s.assist && f.z > 0 && !this.noRing && this.live); if (this.ring.visible) { this.ring.position.set(f.x, 0.03, f.z); const r = 0.55 + 0.1 * Math.sin(this.t * 14); this.ring.scale.set(r, r, 1); }
    const arm = this.live && s.phase === 'rally' && p.armed; this.foot.visible = !!arm; this.close.visible = !!(arm && p.eta < 1.4); if (arm) { const g = 1.0 + p.charge * 0.1; this.foot.position.set(p.x, 0.028, p.z); this.foot.scale.set(g, g, 1); this.foot.material.uniforms.uAlpha.value = 0.3 + 0.5 * p.charge; const c = g + Math.max(0, p.eta) * 2.4; this.close.position.copy(this.foot.position); this.close.scale.set(c, c, 1); }
  }
  crowd() { // heads
    const c = this.C.crowd; if (!c) return; const b = this.sim.ball, m = this.crowdMode, near = this.near.root.position, U = this.lookB ||= new THREE.Vector3(); U.lerp(this.ball.position, 0.25);
    if (typeof m === 'function') { c.update(m); return; } const P = { x: near.x, y: 1.4, z: near.z, any: true }, cam = { x: this.cam.position.x, y: this.cam.position.y, z: this.cam.position.z, any: true };
    c.update((s, i) => m === 'none' ? null : m === 'you' ? P : m === 'cam' ? cam : s.odd ? P : m === 'some' && i % 3 === 0 ? P : s.lookAt || U); void b;
  }
  steps(dt) { const s = this.sim; if (!this.live) return; s.p.forEach((q, i) => { if (i && (this.farSilent || this.o.noFar)) return; const v = Math.hypot(q.vx, q.vz); if (v < 0.6) return; this.stepD[i] += v * dt; if (this.stepD[i] > 0.95) { this.stepD[i] = 0; audio.step({ grass: 'grass', hard: 'hard', clay: 'grit', sand: 'sand' }[this.C.surface], (i ? 0.3 : 0.75) * clamp(v / 5, 0.4, 1), q.x / 8); } }); }
  heartbeat(dt) { if (!this.heart) return; this.hb = (this.hb || 0) - dt; if (this.hb <= 0) { audio.heart(this.heart); this.hb = this.heartRate || 1; } }
  camera(dt) {
    const c = this.cam, s = this.sim, p = s.p[0], K = this.C.cam; if (this.shot) { this.shot(c, this.t, dt); return; }
    const x = p.x * 0.55, z = Math.max(p.z, 8.5) + K.back, tx = p.x * 0.4 + clamp(s.ball.x, -5, 5) * 0.12, l = this.cl ||= { x, z, tx, y: K.y }; const k = 1 - Math.pow(0.02, dt); l.x += (x - l.x) * k; l.z += (z - l.z) * k * 0.7; l.tx += (tx - l.tx) * k; l.y += (K.y - l.y) * k; this.shake *= 0.86;
    const br = this.camBreath || 0, wob = Math.sin(this.t * 1.1) * 0.05 * br; c.position.set(l.x + (Math.random() - 0.5) * this.shake + Math.sin(this.t * 0.53) * 0.12 * br, l.y + (Math.random() - 0.5) * this.shake + wob, l.z); c.lookAt(l.tx, 0.6, K.look); if (c.fov !== K.fov) { c.fov = K.fov; c.updateProjectionMatrix(); }
  }
  play(on) { this.live = !!on; if (!on) ui.bug(null); }
  dispose() { this.dead = true; ui.bug(null); this.near.dispose(); this.far.dispose(); this.extras.forEach(e => e.dispose()); dispose(this.scene); }
}
export { COURT, lerp, color };
