// Through your eyes: at the line with a dart, or against the board without one.
import { THREE, dispose, mat, clamp, YELLOW, blood } from '../../engine/gfx/core.js';
import { Builder } from '../../engine/gfx/build.js';
import { T } from '../../engine/gfx/textures.js';
import { Person, POSE, fall, falling, mixPose } from '../../engine/gfx/person.js';
import { audio } from '../../engine/audio/audio.js';
import { input } from '../../engine/input.js';
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { Pub, BZ, BY, OCHE } from './pub.js';
import { Hand } from './hand.js';
import { CAST, VOICE } from './cast.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const damp = (k, dt) => 1 - Math.exp(-k * dt), $ = id => document.getElementById(id);
const LINE = V3(0, 1.66, OCHE + 0.42); // where your eyes are when it is your turn
export const thunk = (pan = 0, g = 1) => { if (!audio.c) return; const t = audio.c.currentTime, o = audio.out(0.9 * g, pan); audio.burst(o, t, { type: 'lowpass', f: 1300, d: 0.05, g: 1 }); audio.tone(o, t, { f: 210, f2: 88, d: 0.09, g: 0.7 }); audio.burst(o, t + 0.012, { f: 2600, q: 4, d: 0.05, g: 0.16 }); };
const whoosh = (g = 1) => { if (!audio.c) return; const t = audio.c.currentTime, o = audio.out(0.3 * g); audio.burst(o, t, { f: 900, f2: 2400, q: 1.4, a: 0.05, d: 0.12, g: 0.5 }); };
export function dart(env, flight = YELLOW) { // the point is at the origin; the rest of it is behind, along +z
  const g = new THREE.Group(), B = new Builder(g), st = mat(env, { map: T.metal(), tint: 0xc8ccd4, glow: 0x18181a }), f = mat(env, { tint: flight, double: true, glow: 0x101008 }), dk = mat(env, { tint: 0x2a2624 });
  B.box(st, 0, -0.0012, 0.018, 0.0024, 0.0024, 0.036); B.box(st, 0, -0.0042, 0.062, 0.0084, 0.0084, 0.052); B.box(dk, 0, -0.002, 0.108, 0.004, 0.004, 0.04); for (const [w, h] of [[0.04, 0.0014], [0.0014, 0.04]]) B.box(f, 0, -h / 2, 0.142, w, h, 0.036); B.done(); return g;
}
function shotgun(env) { const g = new THREE.Group(), B = new Builder(g), st = mat(env, { map: T.metal(), tint: 0x7c8290, glow: 0x101216 }), wd = mat(env, { map: T.wood(), tint: 0xc07a50 }); for (const s of [-1, 1]) B.box(st, s * 0.013, -0.012, 0.42, 0.024, 0.024, 0.72); for (const s of [-1, 1]) B.box(mat(env, { tint: 0x050505, fog: 0 }), s * 0.013, -0.008, 0.7805, 0.016, 0.016, 0.002); B.box(wd, 0, -0.045, 0.2, 0.05, 0.035, 0.26); B.box(st, 0, -0.03, 0.02, 0.045, 0.06, 0.14); B.box(wd, 0, -0.07, -0.18, 0.04, 0.09, 0.3); B.done(); const fl = new THREE.Group(), m = mat(env, { map: T.glow(), unlit: true, alpha: true, add: true, vc: false, tint: 0xffd890, fog: 0, double: true }); for (const r of [0, 0.8, 1.6, 2.4]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.7), m); q.rotation.set(0, Math.PI / 2, r, 'ZYX'); fl.add(q); } fl.position.z = 0.95; fl.visible = false; g.add(fl); return { g, fl }; }

const READY = t => ({ ...POSE.stand(t), shR: [-0.55, 0, -0.12], elR: [-1.5, 0, 0] });
const AIM = (t, j = 0) => ({ spine: [0.1, 0.25, 0], shR: [-1.5 + Math.sin(t * 23) * 0.02 * j, -0.12, -0.1], elR: [-1.75 + Math.sin(t * 31) * 0.05 * j, 0, 0], haR: [-0.2, 0, 0], shL: [0.05, 0, 0.12], elL: [-0.25, 0, 0], hpR: [-0.12, 0, -0.04], hpL: [0.12, 0, 0.05] });
const LET = { spine: [0.2, 0.3, 0], shR: [-1.62, -0.12, -0.08], elR: [-0.12, 0, 0], haR: [0.5, 0, 0], shL: [0.05, 0, 0.12], elL: [-0.25, 0, 0], hpR: [-0.12, 0, -0.04], hpL: [0.12, 0, 0.05] };
const STILL = t => ({ spine: [-0.04, 0, 0], shR: [0.12, 0, -0.1], shL: [0.12, 0, 0.1], elR: [-0.06, 0, 0], elL: [-0.06, 0, 0], haR: [0.2, 0, 0], y: 0.93 + Math.sin(t * 19) * 0.002 });
const BOTH = (t, k) => mixPose({ ...POSE.stand(t), shR: [-0.5, 0.35, 0], elR: [-1.0, 0, 0], shL: [-0.65, -0.35, 0], elL: [-0.85, 0, 0] }, { spine: [0.06, 0.35, 0], shR: [-1.25, 0.35, -0.05], elR: [-0.75, 0, 0], shL: [-1.42, -0.55, 0], elL: [-0.35, 0, 0] }, k);
const POSES = { ready: READY, aim: AIM, let: () => LET, still: STILL };

export class DartsView {
  constructor({ crowd = true, armed = true } = {}) {
    this.pub = new Pub(crowd); this.scene = this.pub.scene; this.env = this.pub.env; this.gore = this.pub.gore; this.grade = this.pub.grade; this.cam = new THREE.PerspectiveCamera(46, 1, 0.03, 40); this.eye = this.cam.position; this.eye.copy(LINE); this.look = V3(0, BY, BZ); this.t = 0; this.shake = 0; this.mode = 'match'; this.stuck = []; this.air = []; this.hand = new Hand(0.2); this.cast = {}; this.aim = { x: 0, y: 0 }; this.point = V3(0, BY, BZ); this.flash = 0;
    const C = this.far = this.add('Colin', 0.85, OCHE + 0.15, Math.PI + 0.25); C.pz = 'ready'; if (armed) { const M = this.maureen = this.add('Maureen', 1.95, 0.35, -2.2); this.gun = shotgun(this.env); this.scene.add(this.gun.g); M.raise = 0; }
    this.held = dart(this.env, 0xe0563a); this.held.visible = false; this.scene.add(this.held); this.dot = new THREE.Mesh(new THREE.RingGeometry(0.0062, 0.0098, 24), mat(this.env, { unlit: true, vc: false, tint: YELLOW, fog: 0, double: true })); this.pip = new THREE.Mesh(new THREE.CircleGeometry(0.0026, 10), this.dot.material); this.dot.add(this.pip); this.dot.visible = false; this.scene.add(this.dot);
    this.arm(); audio.space('room'); audio.beds(this.pub.beds);
  }
  add(id, x, z, ry) { const P = new Person(this.env, CAST[id].look, { racket: false }); P.id = id; P.at(x, z, ry); P.home = { x, z, ry }; P.pz = 'stand'; P.set(POSE.stand(0), 1); P.setMood('calm'); this.scene.add(P.root); this.cast[id] = P; return P; }
  arm() { // your throwing hand: a sleeve, a wrist, and three fingers round a dart. The dart points along -z
    this.mine = new THREE.Group(); const B = new Builder(this.mine), sk = mat(this.env, { tint: CAST.You.look.skin, glow: 0x140c08 }), cl = mat(this.env, { map: T.cloth(), tint: CAST.You.look.shirt });
    const tube = (m, P, n = 7, col = [1, 1, 1]) => { const at = (i, k) => { const [x, y, z, rx, ry] = P[i], a = k / n * 6.2832; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry, z]; }; for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < n; k++) B.quad(m, at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), at(i, k), { col }); const [x, y, z] = P[0]; for (let k = 0; k < n; k++) B.quad(m, at(0, k), at(0, k + 1), [x, y, z], [x, y, z], { col }); };
    const d = [0.86, 0.82, 0.8], tip = -0.052; tube(cl, [[0.03, -0.12, 0.13, 0.036, 0.034], [0.05, -0.2, 0.34, 0.05, 0.048]]); tube(sk, [[0.012, -0.05, 0.03, 0.02, 0.026], [0.016, -0.062, 0.06, 0.034, 0.03], [0.022, -0.09, 0.1, 0.028, 0.026], [0.03, -0.12, 0.14, 0.026, 0.024]], 8); // back of the hand, narrowing to the wrist
    tube(sk, [[-0.009, -0.002, tip, 0.006, 0.007], [-0.016, -0.012, tip + 0.03, 0.008, 0.009], [-0.012, -0.04, tip + 0.08, 0.012, 0.013]], 6); tube(sk, [[0.007, 0.006, tip - 0.004, 0.0065, 0.006], [0.018, 0.004, tip + 0.024, 0.008, 0.008], [0.024, -0.03, tip + 0.075, 0.011, 0.012]], 6, d); tube(sk, [[0.009, -0.01, tip - 0.002, 0.0065, 0.006], [0.028, -0.012, tip + 0.026, 0.008, 0.008], [0.032, -0.045, tip + 0.08, 0.011, 0.012]], 6, [0.78, 0.73, 0.7]); for (const [x, y] of [[0.034, -0.052], [0.03, -0.074]]) tube(sk, [[x - 0.018, y - 0.012, tip + 0.052, 0.009, 0.008], [x, y, tip + 0.04, 0.0095, 0.0095], [x + 0.004, y - 0.004, tip + 0.09, 0.011, 0.011]], 6, [0.74, 0.68, 0.66]);
    B.done(); this.md = dart(this.env); this.md.position.set(0, 0, -0.114); this.mine.add(this.md); this.mine.scale.setScalar(0.62); this.scene.add(this.mine); this.mine.visible = false;
  }
  say(P, who, text) { if (P && this.turn) this.pose = { ...this.pose, at: this.head(P).add(V3(0, -0.06, 0)), fov: 36, k: 6 }; const s = 1.1 + text.length * 0.052; if (P) P.talking = s * 0.82; const v = VOICE[who]; if (v && P) { let n = 0; const g = () => { if (n++ < Math.min(26, text.length / 3) && P.talking > 0 && !this.dead) { audio.blip(v); setTimeout(g, 70); } }; g(); } ui.sub(text, { who, ms: s * 1000 }); return s; }
  head(P = this.far) { return P.head.getWorldPosition(V3()); }

  // ---- your throw. Resolves with where it went, in the plane of the board (metres, world x and y).
  throwing({ tint = YELLOW } = {}) { this.live = true; this.armed = false; this.hand.held = 0; this.md.visible = true; this.dot.material.uniforms.uTint.value.setHex(tint, THREE.LinearSRGBColorSpace); return new Promise(r => { this.loosed = r; }); }
  get holding() { return (!input.touch && !!input.ptr) || input.k.has('Space') || input.k.has('KeyE') || input.k.has('Enter') || !!this.btn || !!input.padHeld; }
  mineTurn(dt, f) {
    const on = !!this.live && !game.paused, h = this.hand; this.dot.visible = on; this.mine.visible = on || this.follow > 0; if (this.follow > 0) this.follow -= dt; if (!on) { this.mine.position.y -= dt * 0.2; return; }
    if (input.mouse === 1 && !input.touch) { this.aim.x = input.mx; this.aim.y = -input.my; } else { const k = this.holding ? 0.5 : 0.85; this.aim.x = clamp(this.aim.x + f.mx * dt * k, -0.95, 0.95); this.aim.y = clamp(this.aim.y - f.mz * dt * k * 1.4, -0.95, 0.95); }
    const hold = this.holding; if (!hold) this.ok = true; const press = hold && this.ok; if (h.update(dt, press)) { audio.heart(0.25 + h.nerves * 0.6); } if (press && !this.was) audio.breath(true, 0.5);
    const c = this.cam; c.updateMatrixWorld(); const d = V3(this.aim.x, this.aim.y, 0.5).unproject(c).sub(c.position), q = (BZ - c.position.z) / d.z; this.point.set(c.position.x + d.x * q + h.x, c.position.y + d.y * q + h.y, BZ + 0.012); this.dot.position.copy(this.point); this.dot.scale.setScalar(1 + h.tired * 0.8 + (press ? 0 : 0.25));
    const to = this.point.clone().sub(c.position).normalize(), side = V3().crossVectors(to, V3(0, 1, 0)).normalize(), up = V3().crossVectors(side, to), back = press ? 0.03 : 0; this.mine.position.copy(c.position).addScaledVector(to, 0.62 - back).addScaledVector(side, 0.05).addScaledVector(up, -0.045); this.mine.lookAt(this.mine.position.clone().sub(to)); this.mine.rotateX(press ? 0.16 : 0.05);
    if (this.was && !press) { this.live = false; this.ok = false; this.md.visible = false; this.follow = 0.22; const p = this.point.clone(); this.dot.visible = false; whoosh(); this.fly(this.mine.position.clone(), p, 0.17).then(() => this.loosed(p)); } this.was = press && !!this.live;
  }
  // A dart through the air. It stays wherever it lands.
  fly(a, b, time = 0.2, { flight = YELLOW, stay = true, quiet = false } = {}) { const g = dart(this.env, flight), y = Math.random() * 0.12 - 0.06, x = Math.random() * 0.1; g.position.copy(a); this.scene.add(g); let t = 0; return game.run(dt => { if (this.dead) return true; t += dt; const k = clamp(t / time); g.position.lerpVectors(a, b, k); g.position.y += Math.sin(k * Math.PI) * 0.05; g.rotation.set(x * k + (1 - k) * -0.1, y * k, k * 3); if (k < 1) return false; g.position.z = b.z - 0.02; if (stay) this.stuck.push(g); else g.removeFromParent(); if (!quiet) thunk(clamp(b.x * 2, -0.8, 0.8)); return true; }); }
  pull() { for (const g of this.stuck) { g.removeFromParent(); g.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); } this.stuck = []; }
  handOf(P) { return P.j.haR.getWorldPosition(V3()); }
  // Keep still. Resolves true if the dot was between the marks when it mattered.
  steady() { return this.still.x > -0.36 && this.still.x < 0.36; }
  brace(on) { this.still = on ? { x: 0, v: 0, m: input.mx, t: Math.random() * 9 } : null; $('still').hidden = !on; }
  bracing(dt, f) { const s = this.still; if (!s) return; s.t += dt; const pull = Math.sin(s.t * 0.9) * 0.5 + Math.sin(s.t * 1.7 + 1) * 0.42 + Math.sin(s.t * 3.1) * 0.2, inp = input.mouse === 1 && !input.touch ? (input.mx - s.m) * 3.6 : f.mx * 1.5 * dt * 60 * 0.016; s.m = input.mx; s.x = clamp(s.x + pull * dt * (0.75 + this.hand.nerves * 0.7) + inp * (input.mouse === 1 && !input.touch ? 0.5 : 1), -1, 1); $('still').querySelector('i').style.left = 50 + s.x * 50 + '%'; $('still').classList.toggle('out', !this.steady()); this.hb = (this.hb || 0) - dt; if (this.hb < 0) { this.hb = 0.62; audio.heart(0.8); } }

  update(dt, f) {
    this.t += dt; this.mineTurn(dt, f); this.bracing(dt, f); for (const id in this.cast) this.body(this.cast[id], dt); this.pub.update(dt, this.cam); this.camera(dt); const b = $('throw'), on = input.touch && !!this.live && !ui.busy; if (b.hidden === on) b.hidden = !on; if (!on) this.btn = false; b.classList.toggle('on', !!this.btn);
    const P = this.far, h = this.held; h.visible = !!P.dart && !P.fall; if (h.visible) { P.root.updateMatrixWorld(true); h.position.copy(this.handOf(P)); const r = P.root.rotation.y; h.position.add(V3(Math.sin(r) * 0.07, 0.03, Math.cos(r) * 0.07)); h.rotation.set(0, r + Math.PI, 0); }
  }
  body(P, dt) {
    P.t += dt; if (P.fall) { P.live(dt); return; } P.live(dt); const r = P.root; if (P.path) { const dx = P.path.x - r.position.x, dz = P.path.z - r.position.z, d = Math.hypot(dx, dz), m = Math.min(d, dt * 1.25); if (d > 0.02) { r.position.x += dx / d * m; r.position.z += dz / d * m; const a = Math.atan2(dx, dz) - r.rotation.y; r.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7); P.ph = (P.ph || 0) + dt * 7; const s = Math.sin(P.ph); P.set({ ...POSE.stand(P.t), hpR: [-s * 0.42, 0, -0.04], hpL: [s * 0.42, 0, 0.04], knR: [Math.max(0, Math.cos(P.ph)) * 0.6, 0, 0], knL: [Math.max(0, -Math.cos(P.ph)) * 0.6, 0, 0], shR: [s * 0.3, 0, -0.1], shL: [-s * 0.3, 0, 0.1] }, 0.3); return; } const a = P.path.ry - r.rotation.y, w = Math.atan2(Math.sin(a), Math.cos(a)); r.rotation.y += w * Math.min(1, dt * 8); if (Math.abs(w) < 0.03) { const f = P.path.done; P.path = null; f(); } }
    if (P === this.maureen) { P.raise += ((this.mark ? 1 : 0) - P.raise) * damp(4, dt); if (this.mark) { const a = Math.atan2(this.mark.x - r.position.x, this.mark.z - r.position.z) - r.rotation.y; r.rotation.y += Math.atan2(Math.sin(a), Math.cos(a)) * damp(5, dt); } P.set(BOTH(P.t, P.raise), 0.25); P.lookAt(this.mark || this.watch || V3(0, 1.5, OCHE), 1); r.updateMatrixWorld(true); const a = this.handOf(P), b = P.j.haL.getWorldPosition(V3()), g = this.gun.g, d = (this.mark && P.raise > 0.4 ? this.mark.clone().sub(a) : b.clone().sub(a).add(V3(Math.sin(r.rotation.y) * 0.1, -0.12, Math.cos(r.rotation.y) * 0.1))).normalize(); g.position.lerpVectors(a, b, 0.25).add(V3(0, 0.03, 0)); g.lookAt(g.position.clone().add(d)); if (this.kick > 0) { this.kick -= dt * 4; g.position.addScaledVector(d, -this.kick * 0.1); } this.gun.fl.visible = this.fl > 0; this.fl = (this.fl || 0) - dt; return; }
    const p = POSES[P.pz] || POSE[P.pz] || POSE.stand; P.set(p(P.t, P.shaky || 0), P.pz === 'let' ? 0.5 : 0.14); if (P.shaky && P.pz !== 'let') for (const n of ['neck', 'spine']) P.j[n].rotation.z += Math.sin(P.t * 27 + n.length) * 0.006 * P.shaky; if (P.pz !== 'headhands') P.lookAt(P.gaze || V3(0, BY, BZ), 1);
  }
  walk(P, x, z, ry) { return new Promise(done => { P.path = { x, z, ry, done }; }); }
  // from the line, zoomed in to throw; or a step back, taking in the room
  camera(dt) {
    const c = this.cam; if (this.shot) { this.shot(c, this.t, dt); c.updateProjectionMatrix(); this.snap = true; return; } const p = this.pose || {}, eye = p.eye || LINE, at = p.at || V3(0, BY, BZ), fov = p.fov ?? (this.live || this.zoom ? this.zoom || 15.5 : 40), k = this.snap ? 1 : damp(p.k || 5, dt); this.snap = false; this.shake *= Math.pow(0.02, dt);
    this.eye.lerp(eye, k); this.look.lerp(at, k); c.fov += (fov - c.fov) * k; c.up.set(0, 1, 0); const j = this.shake, y = this.still ? this.still.x * 0.05 : 0; c.position.x += y * damp(8, dt); c.lookAt(this.look.x + y + (Math.random() - 0.5) * j, this.look.y + Math.sin(this.t * 1.6) * (this.live ? 0 : 0.004) + (Math.random() - 0.5) * j, this.look.z); c.updateProjectionMatrix();
  }
  // Both barrels, at somebody across the room.
  fire(P) { const m = this.gun.g.localToWorld(V3(0, 0, 0.8)), l = this.env.light(m.x, m.y, m.z, 0xffd8a0, 5, 7); this.fl = 0.08; this.kick = 1; game.wait(0.08).then(() => { l.on = 0; this.env.lights.splice(this.env.lights.indexOf(l), 1); this.env.sync(); }); this.flash = 0.6; game.run(dt => { this.flash = Math.max(0, this.flash - dt * 6); return this.dead || !this.flash; }); audio.shot({ pan: 0.3, dist: 0.02 }); audio.deafen?.(0.6); this.shake = 0.1; if (!P) return; const o = this.head(P), d = V3(o.x - m.x, 0, o.z - m.z).normalize(); audio.splat(0, 1.3); this.kill(P, d, 'back'); }
  kill(P, d = { x: 0, y: 0.1, z: 1 }, how = 'back') { const o = this.head(P); P.dart = false; P.shoot('L'); P.stain(2, 0); this.gore.shot(o, d); this.gore.burst({ x: o.x, y: o.y - 0.3, z: o.z }, { x: -d.x * 0.5, y: 0.3, z: -d.z * 0.5 + 0.3 }, 120, 5, 0.6); this.gore.jet(() => this.head(P), 2, { x: 0.4, y: 0.5, z: 0.5 }); this.paint(o); fall(P, how); let hit = false; game.run(dt => { if (this.dead) return true; if (falling(P, dt) && !hit) { hit = true; audio.thud(0, 1.2); const h = this.head(P); this.gore.pool(h.x, 0, h.z, 1.5, 11); } return P.fall.t > 5; }); }
  paint(o, n = 26, s = 0.6) { if (!blood.k) return; for (let i = 0; i < n * blood.k; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat(this.env, { map: T.splat(i % 4), alpha: true, vc: false, offset: 5, glow: 0x1c0202 })), a = Math.random() * 6.3, r = Math.random() ** 1.6 * s; m.position.set(clamp(o.x + Math.cos(a) * r, -0.93, 0.93), clamp(o.y + Math.sin(a) * r, 0.95, 2.35), BZ + 0.004 + i * 0.0004); m.rotation.z = Math.random() * 6; m.scale.setScalar(0.06 + Math.random() * 0.22); m.renderOrder = 1; this.scene.add(m); } } // up the wall behind them
  hud(on = true, note = '') { const s = this.tally; if (!on || !s) { ui.bug(null); return; } ui.bug([0, 1].map(i => ({ name: ['YOU', 'COLIN'][i], live: true, serve: s.turn === i, games: s.legs[i], points: s.p[i], risk: 0 })), note, true); this.pub.score(['YOU', s.legs[0], s.p[0]], ['COLIN', s.legs[1], s.p[1]]); }
  dispose() { this.dead = true; this.brace(false); $('throw').hidden = true; ui.bug(null); ui.lens(0); ui.lids(false); for (const id in this.cast) this.cast[id].dispose(); this.pub.dispose(); dispose(this.mine); }
}
