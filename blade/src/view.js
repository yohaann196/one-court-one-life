// Through your eyes, with a sword in your hand. One class for all three places: the camera, the people, and the fight itself.
import { THREE, dispose, mat, clamp, lerp, smooth, YELLOW, blood } from '../../engine/gfx/core.js';
import { Builder } from '../../engine/gfx/build.js';
import { T, boardTex } from '../../engine/gfx/textures.js';
import { Person, POSE, fall, falling, mixPose, legs } from '../../engine/gfx/person.js';
import { Gore } from '../../engine/gfx/gore.js';
import { audio } from '../../engine/audio/audio.js';
import { input } from '../../engine/input.js';
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { near } from '../../engine/walk.js';
import { sword, mask, ring, arm, REACH } from './kit.js';
import { DECK, EDGE } from './places.js';
import { Bout, STEPS } from './bout.js';
import { CAST, VOICE } from './cast.js';
import { clash, clack, swish, scrape, stab, creak } from './sounds.js';

export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const damp = (k, dt) => 1 - Math.exp(-k * dt), $ = id => document.getElementById(id), UP = V3(0, 1, 0);
export const GLASS = 0.78, APART = 1.5, STEP = 0.5; // how far away the glass is, how far away they are, and how far one step is
const EYE = 1.62, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));

export class View {
  constructor(place, { foe = null, plastic = false, masks = true, poles = false } = {}) { this.poles = poles; plastic ||= poles; // poles: broom handles
    this.place = place; this.scene = place.scene; this.env = place.env; this.grade = place.grade; this.Y = place.Y; this.cam = new THREE.PerspectiveCamera(56, 1, 0.03, 60); this.t = 0; this.mode = 'match'; this.shake = 0; this.flash = 0; this.cast = {}; this.plastic = plastic; this.masks = masks; this.pausable = true;
    this.gore = new Gore(this.env, this.scene, this.Y ? [{ y: DECK, x0: -0.55, x1: 0.55, z0: -EDGE, z1: EDGE }, { y: DECK, x0: -11, x1: 11, z0: 4, z1: 8 }, { y: DECK, x0: -11, x1: 11, z0: -8, z1: -4 }] : [], 1); if (blood.k) for (const [x, y, z] of place.stains || []) { this.gore.stamp(x, y, z, 1.5, 0); this.gore.stamp(x + 0.3, y, z + 0.3, 0.9, 1); }
    this.me = { z: APART / 2, want: APART / 2, dir: 1 }; this.eye = V3(0, this.Y + EYE, this.me.z); this.look = V3(0, this.Y + 1.4, -1); this.pose = null; this.snap = true; this.tip = { x: 0.1, y: -0.1 }; this.raw = { x: 0.1, y: -0.1 }; this.thrust = 0; this.sway = 0;
    this.red = ring(this.env, 0xff2c22, 0.8); this.red2 = ring(this.env, 0xff6a58, 0.93); this.yel = ring(this.env, YELLOW, 0.82); this.dot = ring(this.env, YELLOW, 0); this.dot.scale.setScalar(0.0085); for (const m of [this.red, this.red2, this.yel, this.dot]) this.scene.add(m); this.sparks = Array.from({ length: 22 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.004, 0.03), mat(this.env, { unlit: true, vc: false, tint: 0xffe08a, fog: 0, double: true })); m.visible = false; this.scene.add(m); return m; });
    this.arm(); if (foe) this.far = this.add(foe, 0, -APART / 2, 0, { armed: true }); audio.space(this.Y ? 'shed' : 'room'); audio.beds(place.beds); $('mesh').hidden = !masks;
  }
  // masked: 'dark' on the bridge, 'wire' in the changing room, or nothing
  add(id, x, z, ry = 0, { armed = false, masked = this.masks ? (this.Y ? 'dark' : 'wire') : null, y = this.Y, look } = {}) {
    const L = { ...CAST[id].look, ...look }, P = new Person(this.env, L, { racket: false }); P.id = id; P.at(x, z, ry, y); P.pz = 'stand'; P.set(POSE.stand(0), 1); P.setMood('calm'); P.tipAt = V3(0, y + 1.2, z + 0.6); this.scene.add(P.root); this.cast[id] = P;
    if (id === 'Guard') arm(P, this.env); else if (masked) { this.number(P); P.mask = mask(this.env, { dark: masked === 'dark', big: L.hairStyle === 'curly' ? 1.1 : 1 }); P.j.neck.add(P.mask); } if (armed) { P.sword = sword(this.env, { plastic: this.plastic, pole: this.poles, col: this.poles ? 0x8a6238 : 0x5aa0c8 }); this.scene.add(P.sword); } return P;
  }
  number(P) { // front and back, in the colour of your side of the pool
    const c = CAST[P.id], t = boardTex(48, 48, (x, W, H) => { x.fillStyle = c.side === 'red' ? '#a8241e' : '#22558a'; x.fillRect(0, 0, W, H); x.fillStyle = '#f0ead8'; x.font = '46px "Jersey 10"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(c.n, W / 2 + 1, H / 2 + 2); }), m = mat(this.env, { map: t, vc: false }), W = P.look.wide || 1; for (const s of [1, -1]) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.15), m); q.position.set(0, 0.3, s * 0.122 * W); q.rotation.set(s > 0 ? -0.05 : 0.05, s > 0 ? 0 : Math.PI, 0); P.j.spine.add(q); }
  }
  arm() { // a white sleeve, a glove, and what you are holding
    this.mine = new THREE.Group(); const own = this.plastic && !this.poles ? 0x7a4a3a : 0xd9d6cc, sl = mat(this.env, { map: T.cloth(), tint: own }), gl = mat(this.env, { map: T.cloth(), tint: this.plastic && !this.poles ? CAST.You.look.skin : 0xb8b09a }), B = new Builder(this.mine);
    const tube = (m, P, n = 7) => { const at = (i, k) => { const [x, y, z, r] = P[i], a = k / n * 6.2832; return [x + Math.cos(a) * r, y + Math.sin(a) * r, z]; }; for (let i = 0; i + 1 < P.length; i++) for (let k = 0; k < n; k++) B.quad(m, at(i + 1, k), at(i + 1, k + 1), at(i, k + 1), at(i, k), { col: k % 2 ? [1, 1, 1] : [0.9, 0.9, 0.9] }); const [x, y, z] = P[0]; for (let k = 0; k < n; k++) B.quad(m, at(0, k), at(0, k + 1), [x, y, z], [x, y, z]); };
    tube(gl, [[0, -0.004, 0.012, 0.026], [0.002, -0.006, -0.03, 0.04], [0.006, -0.012, -0.08, 0.037], [0.012, -0.022, -0.13, 0.03]], 8); for (let i = 0; i < 4; i++) B.box(gl, -0.03, -0.022 + (i % 2) * 0.003, 0.004 - i * 0.022, 0.024, 0.03, 0.019, { col: [0.84, 0.84, 0.84] }); tube(sl, [[0.012, -0.022, -0.12, 0.041], [0.035, -0.06, -0.26, 0.05], [0.09, -0.15, -0.5, 0.062]]); B.done(); this.steel = sword(this.env, { plastic: this.plastic, pole: this.poles, ...(this.poles ? { col: 0x9a7044 } : {}) }); this.mine.add(this.steel); this.mine.scale.setScalar(1); this.scene.add(this.mine); this.mine.visible = false;
  }
  head(P = this.far) { return P.head.getWorldPosition(V3()); }
  chest(P = this.far) { return P.j.spine.localToWorld(V3(0, 0.28, 0.1)); }
  hand(P) { return P.j.haR.getWorldPosition(V3()); }
  get right() { return V3(this.me.dir, 0, 0); }
  get fwd() { return V3(0, 0, -this.me.dir); }
  // A point on the glass in front of your eyes, out in the world. deep: how much further away than the glass
  glass(x, y, deep = 0) { const d = GLASS + deep, k = d / GLASS; return V3(this.eye.x, this.eye.y, this.eye.z).addScaledVector(this.fwd, d).addScaledVector(this.right, x * k).addScaledVector(UP, y * k); }
  onGlass(p) { const d = p.clone().sub(this.eye), f = Math.max(0.1, d.dot(this.fwd)), k = GLASS / f; return { x: d.dot(this.right) * k, y: d.y * k }; }
  say(P, who, text) {
    if (who === 'Announcer') P = null; if (who === 'Guard') P = this.cast.Guard || null; if (P && this.feet) this.feet.face(() => this.head(P).add(V3(0, -0.05, 0)), { fov: near(this.feet, P), k: 5 }); else if (P && this.turn) this.pose = { ...this.pose, at: this.head(P).add(V3(0, -0.05, 0)), fov: 38, k: 6 }; const s = 1.1 + text.length * 0.052; if (P) P.talking = s * 0.82; const v = VOICE[who]; if (v && who !== 'You') { let n = 0; const until = this.t + s * 0.8, g = () => { if (n++ < Math.min(26, text.length / 3) && this.t < until && !this.dead) { audio.blip(v); setTimeout(g, 70); } }; g(); } ui.sub(text, { who, ms: s * 1000 }); return s;
  }

  // ---- the fight ----
  // Resolves with 0 if you won, 1 if they did. on(e) hears about everything that happens.
  duel(foe, { ease = 0, safe = false, steps = STEPS, on = () => {}, live = true, dir = 1, once = false, mid = 0 } = {}) { // mid: the middle of the fight, along the bridge
    const slow = game.settings.pace ?? 1, b = this.bout = new Bout(foe, { ease, safe, steps, slow, once }); this.me.dir = dir; this.fighting = true; this.mine.visible = true; this.mustEase = this.pose ? 0.6 : 0; this.pose = null; b.hold = !live; this.edge(safe || steps < STEPS ? null : 0); let hush = 0;
    return game.run(dt => {
      if (this.dead) return true; if (this.mustEase > 0) { this.mustEase -= dt; return false; } const P = this.far, m = this.onGlass(this.chest(P)), e = b.update(dt, this.tip, m); if (e) { this.happen(e, b); on(e, b); } this.me.want = mid + dir * (APART / 2 - b.pos * STEP); P.goal = mid - dir * (APART / 2 + b.pos * STEP); hush = 0; this.edge(this.track == null ? null : b.pos);
      const o = b.s, near = o === 'wind' || o === 'lunge'; for (const r of [this.red, this.red2]) r.visible = near; if (near) { const q = this.glass(b.a.x, b.a.y); this.red.position.copy(q); this.red2.position.copy(q); this.red.scale.setScalar(0.082); const k = o === 'wind' ? b.k * b.F.wind / (b.F.wind + b.F.lunge) : (b.F.wind + b.k * b.F.lunge) / (b.F.wind + b.F.lunge); this.red2.scale.setScalar(0.082 + 0.17 * (1 - k)); this.red.material.uniforms.uTint.value.setHex(o === 'lunge' ? 0xff0c04 : 0xe04038, THREE.LinearSRGBColorSpace); } this.yel.visible = o === 'open'; this.yel.material.uniforms.uTint.value.setHex(b.once || b.pos >= b.steps ? 0xffffff : YELLOW, THREE.LinearSRGBColorSpace); if (this.yel.visible) { const q = this.glass(m.x, m.y); this.yel.position.copy(q); this.yel.scale.setScalar(0.092 + 0.04 * Math.abs(Math.sin(this.t * 9)) * (1 - b.k) - 0.03 * b.k); }
      return o === 'over';
    }).then(() => { for (const r of [this.red, this.red2, this.yel]) r.visible = false; this.fighting = false; this.edge(null); void hush; return b.w; });
  }
  happen(e, b) {
    const x = e.at ? clamp(e.at.x * 1.6, -0.8, 0.8) : 0;
    if (e.type === 'wind') scrape(); else if (e.type === 'lunge') { swish(1, x); audio.breath(true, 0.4, x); }
    else if (e.type === 'block') { this.plastic ? clack(x) : clash(x); this.spark(this.glass(e.at.x, e.at.y)); this.shake = 0.014; this.slow(0.2, 0.055); this.far.flung = { x: e.at.x, y: e.at.y, t: 0 }; }
    else if (e.type === 'push') { this.plastic ? clack() : clash(0, 1.1); this.spark(this.glass(e.at.x, e.at.y, 0.25)); this.shake = 0.022; this.slow(0.25, 0.08); this.far.jump = 0.35; audio.step('wood', 1.3, 0); creak(); audio.yelp?.(CAST[this.far.id].voice * 1.1, { g: 0.16, dist: 0.25 }); }
    else if (e.type === 'hit' || e.type === 'killed') { this.plastic ? clack(x) : stab(); this.shake = 0.06; this.flash = this.plastic ? 0.12 : 0.3; game.run(dt => this.dead || (this.flash = Math.max(0, this.flash - dt * 2)) === 0); this.sway = -e.at.x * 0.3; if (!this.plastic) { ui.lens(9); audio.splat(x, 0.5); audio.breath(false, 1); } }
    else if (e.type === 'strike') { swish(1.2); this.hit(); }
  }
  slow(rate, s) { game.rate = rate; setTimeout(() => { if (game.rate === rate) game.rate = 1; }, s * 1000 / Math.max(rate, 0.2)); }
  // Straight through
  hit(P = this.far, { deep = 1, under = false } = {}) { this.plastic ? clack() : stab(); this.lock = under ? P.j.spine.localToWorld(V3(0.26, 0.26, 0.06)) : this.chest(P); this.thrust = deep; this.shake = 0.03; P.pz = 'struck'; P.flung = null; if (this.plastic) return; const o = this.lock.clone(), d = V3(0, 0.1, 0).addScaledVector(this.fwd, -1); audio.splat(0, 1.1); this.gore.burst(o, d, under ? 40 : 130, 3.4, 0.6); if (!under) { this.gore.burst(o, { x: -d.x, y: 0.1, z: -d.z }, 90, 4, 0.4); this.gore.jet(() => this.chest(P), 2.4, { x: 0.15, y: 0.25, z: this.me.dir * 0.6 }); } P.stain(under ? 0.7 : 1.3, 0.05); ui.lens(under ? 4 : 14); this.slow(0.22, 0.5); }
  spark(o) { this.sparks.forEach((m, i) => { m.visible = true; m.position.copy(o); m.v = V3((Math.random() - 0.5) * 2.6, Math.random() * 1.8 - 0.3, (Math.random() - 0.5) * 2.6); m.life = 0.16 + Math.random() * 0.24; m.scale.setScalar(this.plastic ? 0 : 1); void i; }); }
  edge(p) { const e = $('edge'); this.track = p; e.hidden = p == null; if (p != null) { const k = clamp((p + STEPS) / (STEPS * 2)); e.querySelector('i').style.left = k * 100 + '%'; if (this.far) e.querySelector('span').textContent = CAST[this.far.id] && this.known ? this.far.id : 'Them'; } }
  // Wait for a fast swing through one particular place
  slice(where) { this.fighting = true; this.mine.visible = true; this.pose = null; let was = null; this.yel.visible = true; return game.run(dt => { if (this.dead) return true; const m = this.onGlass(where()), p = { ...this.tip }, d = Math.hypot(p.x - m.x, p.y - m.y); this.yel.position.copy(this.glass(m.x, m.y)); this.yel.scale.setScalar(0.08 + 0.012 * Math.sin(this.t * 7)); const v = was ? Math.hypot(p.x - was.x, p.y - was.y) / Math.max(dt, 1e-3) : 0; if (d > 0.16) this.ready = true; const mid = was ? Math.hypot((p.x + was.x) / 2 - m.x, (p.y + was.y) / 2 - m.y) : 9; was = p; if (this.ready && v > 0.7 && Math.min(d, mid) < 0.1) return true; return false; }).then(() => { this.yel.visible = false; this.fighting = false; }); }

  aim(dt, f) { // where the end of your sword is
    if (this.lowered) { this.tip.x += (0.12 - this.tip.x) * damp(4, dt); this.tip.y += (-0.52 - this.tip.y) * damp(4, dt); return; }
    if (input.mouse === 1 && !input.touch) { this.raw.x = input.mx * 0.62; this.raw.y = -input.my * 0.4 - 0.03; } else { this.raw.x = f.mx * 0.54; this.raw.y = -f.mz * 0.36 - 0.03; } const k = damp(this.fighting ? 26 : 9, dt); this.tip.x += (this.raw.x - this.tip.x) * k; this.tip.y += (this.raw.y - this.tip.y) * k;
  }
  mySword(dt) {
    const m = this.mine; this.dot.visible = this.fighting; if (!m.visible) return; const { x, y } = this.tip, hang = this.fighting || this.lock || this.ready_ ? 0 : 1; this.hang = lerp(this.hang ?? hang, hang, damp(5, dt)); let to = this.glass(x, y), h = this.glass(0.17 + x * 0.3, -0.29 + y * 0.28 - this.hang * 0.16, -0.36); this.dot.position.copy(to);
    if (this.lock) { this.lk = (this.lk || 0) + (this.thrust - (this.lk || 0)) * damp(20, dt); const d = this.lock.clone().sub(h).normalize(); to = to.lerp(this.lock.clone().addScaledVector(d, 0.25), this.lk); const D = h.distanceTo(this.lock); h.addScaledVector(d, Math.max(0, D - REACH + 0.18) * this.lk); } else this.lk = 0; const L = h.distanceTo(to); m.position.copy(h); m.lookAt(to); this.steel.scale.z = this.lock ? 1 : clamp(L / REACH, 0.5, 1); if (this.salute) { const s = smooth(this.salute); m.position.lerp(this.glass(0.02, -0.26, -0.34), s); const q = m.quaternion.clone(); m.lookAt(m.position.clone().add(V3(0, 1, 0)).addScaledVector(this.fwd, 0.12)); m.quaternion.slerpQuaternions(q, m.quaternion.clone(), s); }
  }
  update(dt, f) {
    this.t += dt; this.aim(dt, f); const k = damp(7, dt); this.me.z += (this.me.want - this.me.z) * k; this.sway *= 1 - damp(4, dt); this.place.update(dt); if (this.feet) { this.feet.update(dt, f, this.cam); this.eye.copy(this.cam.position); this.snap = true; this.tweak?.(dt, f); } else this.camera(dt); for (const id in this.cast) this.body(this.cast[id], dt); this.mySword(dt); for (const r of [this.red, this.red2, this.yel, this.dot]) if (r.visible) r.quaternion.copy(this.cam.quaternion);
    for (const m of this.sparks) if (m.visible) { m.life -= dt; m.v.y -= 6 * dt; m.position.addScaledVector(m.v, dt); m.lookAt(this.cam.position); m.rotateZ(Math.atan2(m.v.y, m.v.x) + 1.57); if (m.life < 0) m.visible = false; } this.gore.update(dt, this.cam);
  }
  // Their arm, straight at something. Good enough that the sword can do the rest.
  reach(P, to, bend = 0) { const r = P.root, s = P.j.shR.getWorldPosition(V3()), d = to.clone().sub(s).applyAxisAngle(UP, -r.rotation.y).normalize(), sp = P.cur.spine; return { shR: [-(Math.PI / 2 + Math.asin(clamp(d.y, -1, 1))) - sp[0] + bend * 0.35, Math.atan2(d.x, d.z) - sp[1], 0], elR: [-bend, 0, 0] }; }
  body(P, dt) {
    P.t += dt; if (P.gone) { if (P.fall && P.fall.t < 6 && falling(P, dt)) { audio.thud(0, 1); const h = this.head(P); this.gore.pool(h.x, P.root.position.y, h.z + 0.3, 1.0, 10); } this.put(P, dt); return; } P.live(dt); const r = P.root;
    if (P.path) { const dx = P.path.x - r.position.x, dz = P.path.z - r.position.z, d = Math.hypot(dx, dz), v = P.speed || 1.25, m = Math.min(d, dt * v); if (d > 0.02) { r.position.x += dx / d * m; r.position.z += dz / d * m; r.rotation.y += wrap(Math.atan2(dx, dz) - r.rotation.y) * Math.min(1, dt * 7); P.ph = (P.ph || 0) + dt * 7 * Math.sqrt(v / 1.25); P.set({ ...POSE.stand(P.t), ...legs(P.ph, v * 1.7, 0) }, 0.3); this.put(P, dt); return; } const w = wrap(P.path.ry - r.rotation.y); r.rotation.y += w * Math.min(1, dt * 8); if (Math.abs(w) < 0.03) { const g = P.path.done; P.path = null; g(); } }
    if (P === this.far && this.bout && this.fighting && this.bout.s !== 'over') { this.fencer(P, dt); return; }
    const p = P.pz === 'struck' ? { ...POSE.stand(P.t), y: 0.86, spine: [0.35 + Math.sin(P.t * 11) * 0.02, 0, 0.06], shR: [-0.5, 0, -0.5], elR: [-0.5, 0, 0], shL: [-0.95, -0.6, 0], elL: [-1.7, 0, 0], hpR: [-0.3, 0, -0.06], knR: [0.5, 0, 0], hpL: [-0.2, 0, 0.1], knL: [0.45, 0, 0] } : P.pz === 'hurt' ? { ...POSE.kneel(P.t), spine: [0.2 + Math.sin(P.t * 3) * 0.02, 0, 0.06], shR: [-0.6, 0.5, 0], elR: [-1.6, 0, 0], shL: [-0.4, 0, 0.35], elL: [-0.5, 0, 0] } : P.pz === 'fence' ? this.stance(P) : P.pz === 'bow' ? { ...POSE.stand(P.t), spine: [0.75, 0, 0], shL: [-0.4, -0.4, 0], elL: [-1.4, 0, 0] } : P.pz === 'open' ? { ...POSE.stand(P.t), shR: [-0.6, 0, -0.9], shL: [-0.6, 0, 0.9], elR: [-0.2, 0, 0], elL: [-0.2, 0, 0] } : P.pz === 'salute' ? { ...POSE.stand(P.t), shR: [-0.8, 0.3, -0.1], elR: [-1.9, 0, 0] } : P.pz === 'trick' ? { ...this.stance(P), shL: [0, 0, 1.5], elL: [0, 0, 0.2] } : P.pz === 'loose' ? { ...POSE.stand(P.t), shR: [-0.35, 0, -0.22], elR: [-0.35, 0, 0] } : (POSE[P.pz] || POSE.stand)(P.t, P.k || 0); let q = p; if (P.gun && P.mark) q = { ...POSE.aim(), ...this.reach(P, P.mark) }; P.set(q, P.pz === 'struck' ? 0.4 : 0.13); if (P.pz !== 'headhands' && P.pz !== 'struck') P.lookAt(P.gaze || this.eye, 1); if (P.fl > 0) { P.fl -= dt; P.gun.flash.visible = P.fl > 0; } this.put(P, dt);
  }
  stance(P) { const b = Math.sin(P.t * 5.2) * 0.013; return { y: 0.84 + b, spine: [0.16, 0.42, 0], shR: [-1.15, -0.2, -0.05], elR: [-0.55, 0, 0], shL: [0.45, 0, 0.62], elL: [-1.5, 0, 0], hpR: [-0.62, 0.25, -0.1], knR: [0.72, 0, 0], hpL: [0.28, -0.4, 0.22], knL: [0.6, 0, 0], anL: [-0.5, 0, 0] }; }
  // What they are doing, drawn from what the rules say they are doing
  fencer(P, dt) {
    const b = this.bout, dir = this.me.dir, r = P.root, goal = P.goal ?? -dir * APART / 2, k = b.k, s = b.s; let lean = 0, pose = this.stance(P), tip, blend = 0.25; const at = this.glass(b.a.x, b.a.y), out = Math.sign(b.a.x || 0.4) * dir;
    if (s === 'wind') { const e = smooth(k * 1.6); tip = this.glass(b.a.x * 1.3, b.a.y * 1.2 + 0.16, 0.18).lerp(this.glass(b.a.x, b.a.y, 0.12), e * 0.5); lean = -0.1 * e; pose = { ...pose, spine: [0.02, 0.42 - out * 0.25 * e, 0], ...this.reach(P, this.glass(b.a.x * 1.7, b.a.y + 0.05, 0.4), 1.35) }; }
    else if (s === 'lunge') { const e = k * k; tip = this.glass(b.a.x, b.a.y, 0.12).lerp(at.clone().lerp(this.eye, 0.55), e); lean = 0.34 * e; blend = 0.55; pose = { ...pose, y: 0.74, spine: [0.34, 0.2, 0], ...this.reach(P, at, 0.15 * (1 - e)), hpR: [-1.0, 0.2, -0.1], knR: [0.9, 0, 0], hpL: [0.65, -0.3, 0.2], knL: [0.1, 0, 0] }; }
    else if (s === 'open') { const e = 1 - smooth((k - 0.75) * 4); P.flung ||= { x: b.a.x, y: b.a.y }; tip = this.glass(P.flung.x * 2.4 + Math.sin(P.t * 9) * 0.03, P.flung.y * 1.6 + 0.12, 0.5); lean = -0.16 * e; blend = 0.35; const L = { Dev: { shL: [-1.35, 0.25, 0.1], elL: [-0.9, 0, 0] }, Layla: { shL: [-1.5, -0.5, 0], elL: [-2.1, 0, 0] } }[P.id] || { shL: [0.2, 0, 1.3], elL: [-0.4, 0, 0] }; pose = { ...pose, y: 0.88, spine: [-0.2 * e, 0.05 - out * 0.35 * e, Math.sin(P.t * 8) * 0.05], ...this.reach(P, tip, 0.2), ...L }; }
    else if (P.jump > 0) { P.jump -= dt; tip = this.glass(-0.15, -0.05, 0.3); lean = -0.1; blend = 0.5; pose = { ...pose, y: 0.78, spine: [0.45, 0.1, 0.1], ...this.reach(P, tip, 0.9), shL: [-0.7, 0, 0.9], elL: [-0.6, 0, 0] }; }
    else { tip = this.glass(0.05 + Math.sin(P.t * 2.3) * 0.07, -0.1 + Math.sin(P.t * 3.1) * 0.045, 0.1); pose = { ...pose, ...this.reach(P, this.glass(-0.24, -0.62, 0.35), 0.5) }; if (P.flung && s === 'wind') P.flung = null; } if (s !== 'open') P.flung = null;
    const want = goal + dir * lean, v = (want - r.position.z) * damp(s === 'lunge' ? 26 : 8, dt); r.position.z += v; r.position.x += (0 - r.position.x) * damp(8, dt); const sp = Math.abs(v) / Math.max(dt, 1e-3); if (sp > 0.45 && s !== 'lunge') { P.ph = (P.ph || 0) + dt * 13; const g = Math.sin(P.ph) * 0.3; pose.hpR = [pose.hpR[0] - g, pose.hpR[1], pose.hpR[2]]; pose.hpL = [pose.hpL[0] + g, pose.hpL[1], pose.hpL[2]]; } r.rotation.y += wrap((dir > 0 ? 0 : Math.PI) - r.rotation.y) * damp(9, dt);
    P.set(pose, blend); P.lookAt(P.id === 'Layla' && b.s === 'guard' && Math.sin(P.t * 1.4) > 0.55 ? V3(1.2, this.Y + 0.4, 5) : this.eye, 1); if (P.shaking) P.j.neck.rotation.y += Math.sin(P.t * 9) * 0.3 * P.shaking; r.updateMatrixWorld(true); P.tipAt.lerp(tip, damp(s === 'lunge' ? 40 : 14, dt)); this.put(P, dt, true);
  }
  put(P, dt, aimed) { // their sword goes wherever their hand does
    const g = P.sword; if (!g || P.dropped) return; P.root.updateMatrixWorld(true); const h = this.hand(P), a = P.root.rotation.y; g.position.copy(h); if (!aimed) { const f = V3(Math.sin(a), 0, Math.cos(a)), t = P.pz === 'fence' || P.pz === 'trick' ? h.clone().addScaledVector(f, 1).add(V3(0, 0.08, 0)) : P.pz === 'salute' ? h.clone().add(V3(0, 1, 0)).addScaledVector(f, 0.1) : h.clone().addScaledVector(f, 0.55).add(V3(0, -0.75, 0)); P.tipAt.lerp(t, damp(9, dt)); } g.lookAt(P.tipAt);
  }
  let_go(P = this.far, x = 0.35) { if (!P.sword || P.dropped) return; P.dropped = true; const g = P.sword, a = g.position.clone(), q = g.quaternion.clone(), e = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 1.1, 0)); let t = 0; game.run(dt => { t += dt / 0.4; const k = Math.min(1, t); g.position.set(a.x + (x - a.x) * k, lerp(a.y, this.Y + 0.06, k * k), a.z); g.quaternion.slerpQuaternions(q, e, k); return this.dead || k >= 1; }); }
  walk(P, x, z, ry) { return new Promise(done => { P.path = { x, z, ry, done }; }); }
  // Off it comes
  unmask(P = this.far) { const m = P.mask; if (!m) return; P.mask = null; this.scene.attach(m); const v = V3(0.5, 1.3, 0.35 * this.me.dir); let t = 0; game.run(dt => { if (this.dead) return true; t += dt; v.y -= 9.8 * dt; m.position.addScaledVector(v, dt); m.rotation.x += dt * 5; m.rotation.z += dt * 3; if (m.position.y < this.Y + 0.1) { m.position.y = this.Y + 0.1; if (v.y < -1) audio.thud(0.3, 0.4); v.y *= -0.3; v.x *= 0.5; v.z *= 0.5; } return t > 2.5; }); }
  gun(P, at) { P.mark = at; }
  shotAt() { audio.shot({ dist: 0.02 }); audio.deafen?.(0.6); this.flash = 0.6; this.shake = 0.1; game.run(dt => this.dead || (this.flash = Math.max(0, this.flash - dt * 6)) === 0); }
  camera(dt) {
    const c = this.cam; this.shake *= Math.pow(0.02, dt); const j = this.shake; if (this.shot) { this.shot(c, this.t, dt); this.eye.copy(c.position); c.updateProjectionMatrix(); this.snap = true; return; } const p = this.pose, d = this.me.dir, eye = p?.eye || V3(this.sway * 0.12, this.Y + EYE + Math.sin(this.t * 5) * 0.004, this.me.z - (this.lock ? this.thrust * 0.18 * d : 0)), at = p?.at || eye.clone().add(V3(0, 0, -d)), fov = p?.fov ?? 58, k = this.snap ? 1 : damp(p?.k || (this.fighting ? 16 : 6), dt); this.snap = false;
    this.eye.lerp(eye, k); this.look.lerp(at, k); if (this.fighting && k < 1) this.look.z = this.eye.z - d; c.position.copy(this.eye); c.fov += (fov - c.fov) * k; c.up.set(this.sway * 0.5, 1, 0); c.lookAt(this.look.x + (Math.random() - 0.5) * j, this.look.y + Math.sin(this.t * 1.6) * 0.003 + (Math.random() - 0.5) * j, this.look.z); c.updateProjectionMatrix();
  }
  // The last of somebody
  die(P = this.far, how = 'back') { P.gone = true; P.talking = 0; P.setMood('dead'); fall(P, how); }
  dispose() { this.dead = true; game.rate = 1; $('edge').hidden = true; $('mesh').hidden = true; $('mesh').classList.remove('off'); ui.lens(0); ui.lids(false); for (const id in this.cast) this.cast[id].dispose(); dispose(this.scene); }
}
