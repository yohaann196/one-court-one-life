// Two players, one ball, the rules. The near player is 0 and stands at +z.
// Your bat is wherever your hand is. It hits whatever it touches, and how it was moving decides the shot. Nothing here rolls dice for you.
import { DT, TB, makeBall, stepBall, predict, solve, solveServe } from './physics.js';
import { Score } from './score.js';
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const BAT = { X: 1.1, Z0: 1.0, Z1: 2.15, REST: 1.8, R: 0.2 }; // how far it can go, and half its width (generous)
export const DOWN = 2.06; // pulled back past here, the bat is resting against your leg
const REACH = 0.27, KEY = 3.4, HOVER = { x: 0, y: 1.02, z: 1.6 };
// speed m/s sideways, react s, err m, flub chance, aggr 0..1, pace m/s, chop/drop chance
export const NEUTRAL = { speed: 2.6, react: 0.16, err: 0.09, flub: 0.08, aggr: 0.4, pace: 5.6, chop: 0.15, drop: 0.05 };

// What a swing does. l: sideways m/s, f: forwards m/s, x/h: where the ball was met, h above the table.
export function shotFor(l, f, x, h) {
  const P = Math.hypot(Math.max(0, f), 0.45 * l), raw = x * 0.3 + l * 0.21, a = Math.abs(raw), s = Math.sign(raw) || 1; let note = null;
  let tx = a < 0.45 ? a : 0.45 + 0.27 * (1 - Math.exp(-(a - 0.45) / 0.28)); if (a > 1.45) { tx = 0.84 + (a - 1.45) * 0.4; note = 'wide'; } tx *= s;
  if (P < 0.5 || f < -0.5) return { kind: 'drop', tx: tx * 0.9, tz: -0.5, speed: 3.3, top: -0.2, clear: 0.05, side: 0, P, note };
  const side = clamp(l * 0.05, -0.3, 0.3), low = clamp(1 - h / 0.24), k = clamp((P - 0.5) / 2.7);
  if (P > 3 && h > 0.24) { const over = Math.max(0, P - 7) * 0.13; if (over > 0.2) note ||= 'long'; return { kind: 'smash', tx, tz: -(1.12 + over), speed: 8 + Math.min(3, (P - 3) * 0.8), top: 0.25, clear: 0.02, side, P, note }; }
  const over = Math.max(0, P - 3.6) * 0.13 * (0.35 + 0.65 * low); if (over > 0.2) note ||= 'long';
  return { kind: 'drive', tx, tz: -(0.9 + 0.25 * k + over), speed: 4.5 + 2.9 * k + Math.min(0.8, Math.max(0, P - 3.2) * 0.3), top: 0.45 + 0.35 * k, clear: 0.045, side, P, note };
}

export class Match {
  constructor(o = {}) {
    this.opp = { ...NEUTRAL, ...o.opp }; this.rng = o.rng || Math.random; this.big = o.big ?? 0; this.score = new Score(o.games ?? 3, o.to ?? 5, o.server ?? 0);
    this.kind = !!o.kind; this.practice = !!o.practice; this.mercyLeft = o.mercy ?? 2; this.shaky = 0; this.events = []; this.ball = makeBall(); this.t = 0; this.hold = false; this.strokes = 0; this.longest = 0;
    this.p = [{ i: 0, s: 1, x: 0, y: 0.93, z: BAT.REST, v: 0, vx: 0, vz: 0, sx: 0, sz: 0, kx: 0, kz: 0, plan: null, eta: 9, swing: null, down: 0 }, { i: 1, s: -1, x: 0, v: 0, z: -1.95, plan: null, eta: 9, swing: null }]; this.startPoint();
  }
  emit(type, d = {}) { this.events.push({ type, ...d }); }
  drain() { const e = this.events; this.events = []; return e; }
  gauss() { return (this.rng() + this.rng() + this.rng() - 1.5) * 1.15; }
  get heat() { return 1 + (this.practice ? 0 : Math.min(0.42, this.strokes * 0.016)); } // every stroke is a little faster than the last

  startPoint() { this.phase = 'ready'; this.timer = 0.5; this.strokes = 0; this.bounces = 0; this.last = -1; this.path = null; this.letCord = false; this.note = null; for (const q of this.p) { q.plan = null; q.eta = 9; } this.emit('ready', { server: this.score.server }); }
  endPoint(w, why) {
    if (this.phase === 'dead' || this.phase === 'over') return; this.longest = Math.max(this.longest, this.strokes); this.phase = 'dead'; this.timer = 1.05; const mine = this.last === 0 && w === 1, note = mine && (why === 'out' || why === 'fault') ? this.note || 'long' : mine && why === 'net' ? 'net' : this.last === 1 && w === 1 ? 'late' : null;
    if (this.practice) { this.emit('miss', { w, why, note, strokes: this.strokes }); this.score.server = 1 - w; this.next = () => this.startPoint(); return; }
    if (this.kind && w === 1 && this.mercyLeft > 0 && this.score.matchPoint() === 1) { this.mercyLeft--; this.emit('mercy', { why }); this.next = () => this.startPoint(); return; } // she will not take it. Twice.
    const strokes = this.strokes, res = this.score.add(w); this.emit('point', { w, why, note, res, strokes });
    if (res === 'match') { this.phase = 'over'; this.emit('match', { w }); return; }
    if (res === 'game') { this.hold = true; this.emit('game', { w }); } this.next = () => this.startPoint();
  }

  // The ball has been struck with velocity v.
  sent(i, kind, v, power = 0.5) {
    const b = this.ball; Object.assign(b, { vx: v.vx, vy: v.vy, vz: v.vz, top: v.top, side: v.side }); this.last = i; this.strokes++; this.bounces = 0; this.longest = Math.max(this.longest, this.strokes); this.path = predict(b); this.pathT = this.t; for (const q of this.p) { q.plan = null; q.eta = 9; }
    this.p[1].think = this.t + this.opp.react * (0.7 + 0.6 * this.rng()); this.p[1].judged = false;
    this.emit('hit', { i, kind, x: b.x, y: b.y, z: b.z, speed: v.speed, power, strokes: this.strokes, top: v.top });
  }
  get need() { return this.strokes === 1 ? 2 : 1; } // bounces before it may be hit
  // Where the ball will be when it reaches depth z, after its bounce. {t (from now), x, y, z} or null
  meet(z) { const P = this.path; if (!P || P.net) return null; const T = this.t - this.pathT, s = Math.sign(z); for (const a of P) if (a.n >= this.need && a.z * s >= Math.abs(z)) return a.n > this.need ? null : { t: a.t - T, x: a.x, y: a.y, z: a.z }; return null; }

  // inp: { tx, tz } where your hand is, or { kx, kz } -1..1 from keys; soft scales a thumbstick's flick
  near(inp, dt) {
    const q = this.p[0], b = this.ball, ox = q.x, oz = q.z, n = this.shaky, w = this.t * 9;
    if (inp.tx != null) { q.kx = q.kz = 0; q.hx = q.hx ?? q.x; q.hz = q.hz ?? q.z; const k = 0.38; q.hx += (clamp(inp.tx, -BAT.X, BAT.X) - q.hx) * k; q.hz += (clamp(inp.tz, BAT.Z0, BAT.Z1) - q.hz) * k; }
    else { const a = 34 * dt; q.kx += clamp((inp.kx || 0) * KEY - q.kx, -a, a); q.kz += clamp((inp.kz || 0) * KEY - q.kz, -a, a); q.hx = clamp((q.hx ?? q.x) + q.kx * dt, -BAT.X, BAT.X); q.hz = clamp((q.hz ?? q.z) + q.kz * dt, BAT.Z0, BAT.Z1); if (!inp.kz && !q.kz && q.hz < BAT.REST) q.hz += Math.min(BAT.REST - q.hz, dt * 1.6); }
    q.x = q.hx + n * 0.07 * (Math.sin(w * 1.3) + Math.sin(w * 2.9 + 1)); q.z = q.hz + n * 0.03 * Math.sin(w * 2.1); // after a gunshot, your hands are not altogether yours
    const g = inp.soft ?? 1, rx = (q.x - ox) / dt * g, rz = (q.z - oz) / dt * g, c = 0.24; q.vx += (rx - q.vx) * c; q.vz += (rz - q.vz) * c; q.v = q.vx; if (Math.hypot(q.vx, q.vz) >= Math.hypot(q.sx, q.sz)) { q.sx = q.vx; q.sz = q.vz; } else { q.sx *= 0.9; q.sz *= 0.9; } q.down = q.z > DOWN ? q.down + dt : 0;
    const mine = this.phase === 'rally' && this.last === 1, m = q.plan = mine ? this.meet(Math.max(q.z, 1.05)) : null; q.eta = m ? m.t : 9;
    const y = this.phase === 'serve' && this.score.server === 0 ? HOVER.y : mine && this.bounces >= this.need && b.z > q.z - 0.6 ? clamp(b.y, 0.45, 1.6) : m && m.t < 0.4 ? clamp(m.y, 0.6, 1.5) : 0.95; q.y += (y - q.y) * Math.min(1, dt * (mine && b.z > q.z - 0.6 ? 40 : 11)); // height looks after itself
    const R = BAT.R + this.big * 0.07, lo = Math.min(ox, q.x) - R, hi = Math.max(ox, q.x) + R;
    if (this.phase === 'serve' && this.score.server === 0) { b.x = HOVER.x; b.z = HOVER.z; b.y = HOVER.y + Math.sin(this.t * 3.2) * 0.03; b.vx = b.vy = b.vz = 0; if (oz > b.z && q.z <= b.z + 0.02 && -q.sz > 0.35 && b.x > lo - 0.08 && b.x < hi + 0.08) this.serveNear(q); return; }
    if (mine && this.bounces === this.need && b.z >= q.z - 0.04 && b.z <= q.z + 0.24 && b.x > lo && b.x < hi && b.y > 0.3) this.strike(q);
  }
  strike(q) {
    const b = this.ball, s = shotFor(q.sx, -q.sz, b.x, b.y - TB.Y), sp = s.kind === 'drop' ? s.speed : s.speed * (1 + (this.heat - 1) * 0.6), v = solve(b, { x: s.tx, z: s.tz }, { ...s, speed: this.practice ? Math.min(sp, 6.4) : sp }); this.note = s.note; this.sent(0, s.kind, v, clamp(s.P / 4.5));
  }
  serveNear(q) {
    const b = this.ball, s = shotFor(q.sx, -q.sz, 0, 0.3), k = clamp((s.P - 0.4) / 3.2), v = solveServe(b.x, HOVER.z, 0.98, { x: s.tx, z: -(0.85 + 0.3 * k) }, { speed: 4.3 + 1.3 * k, top: 0.5 }); b.y = v.y; this.phase = 'rally'; this.note = s.note; this.emit('serving'); this.sent(0, 'serve', v, 0.3 + 0.5 * k);
  }

  toward(q, x, v, dt) { const d = x - q.x, m = v * dt, o = q.x; q.x += clamp(d, -m, m); q.v = (q.x - o) / dt; }
  // The moment for the far player to meet it: after one bounce, off the end of the table, or over it if it is dying short.
  plan(s) {
    const P = this.path; if (!P || P.net) return null; const own = P.filter(a => a.n === this.need && a.z * s > 0); if (!own.length) return null; const second = P.find(a => a.n === own[0].n + 1), lim = second ? own[0].t + (second.t - own[0].t) * 0.72 : 9;
    let b = null; for (const a of own) { if (a.t > lim) break; b = a; if (Math.abs(a.z) >= 1.56) break; if (a.y < TB.Y + 0.03 && Math.abs(a.z) > TB.HL) break; } return b && { ...b };
  }
  far(dt) {
    const q = this.p[1], o = this.opp, b = this.ball, ph = this.phase, serve = this.score.server === 1; if (this.away) return; // she has put it down
    if (ph === 'serve' && serve) { this.toward(q, 0, 1.6, dt); b.x = q.x; b.y = 1.0; b.z = -1.62; if (this.t > this.serveAt) { this.phase = 'toss'; this.tossT = this.t; b.vy = 2.15; this.emit('toss', { i: 1 }); } return; }
    if (ph === 'toss' && serve) { if (this.t - this.tossT > 0.44) { const chop = this.rng() < o.chop + 0.1, t = { x: (this.rng() * 2 - 1) * (this.practice ? 0.25 : 0.5), z: this.practice ? 0.95 : 0.8 + this.rng() * 0.35 }, v = solveServe(q.x, -1.62, -0.98, t, { speed: 4.0 + this.rng() * 0.4 + (o.pace - 5.4) * 0.3, top: chop ? -0.5 : 0.45 }); Object.assign(b, { x: q.x, y: v.y, z: -1.62 }); q.swing = { kind: 'serve', t: 0, right: true, y: b.y, x: b.x, z: b.z }; this.phase = 'rally'; this.sent(1, 'serve', v, 0.4); } return; }
    if (ph !== 'rally') { this.toward(q, 0, 0.8, dt); return; }
    if (this.last !== 0) { this.toward(q, clamp(b.x * 0.15, -0.2, 0.2), o.speed * 0.6, dt); q.eta = 9; return; }
    if (this.t < q.think) return; q.plan ||= this.plan(-1); if (!q.plan) return; q.eta = q.plan.t - (this.t - this.pathT); this.toward(q, q.plan.x, this.practice ? 4.2 : o.speed * (q.plan.z > -1.3 ? 0.8 : 1), dt);
    if (q.eta <= 0 && !q.judged) { q.judged = true; if (Math.abs(q.x - b.x) > REACH + 0.04 && !this.practice) { q.swing = { kind: 'drive', t: 0, right: b.x < q.x, y: b.y, x: q.x + Math.sign(b.x - q.x) * 0.3, z: b.z }; this.emit('beaten'); return; } this.farShot(q); }
  }
  farHit(q, kind, tx, tz, o) {
    const b = this.ball, v = solve(b, { x: tx + this.gauss() * (o.err || 0), z: tz + this.gauss() * (o.err || 0) * 1.3 }, { ...o, speed: o.speed * this.heat }); if (o.dump) { v.vy -= o.dump; v.vz *= 0.92; } if (o.long) v.vz *= 1 + o.long;
    q.swing = { kind, t: 0, right: b.x <= q.x + 0.05, y: b.y, x: b.x, z: b.z }; this.sent(1, kind, v, clamp((v.speed - 4) / 6));
  }
  farShot(q) {
    const b = this.ball, o = this.opp, near = this.p[0], pace = clamp((Math.hypot(b.vx, b.vz) - 4.5) / 5), stretch = clamp((Math.abs(b.x - q.x) - 0.15) / 0.22), high = b.y > TB.Y + 0.42, spin = b.top;
    if (this.practice) { const w = 0.2 + Math.min(0.32, Math.max(0, this.strokes - 8) * 0.01); this.farHit(q, 'drive', clamp(near.x * 0.5 + (this.rng() * 2 - 1) * w, -0.5, 0.5), 1.0 + this.rng() * 0.12, { speed: 4.7, top: 0.4, clear: 0.1, err: 0.03 }); return; }
    if (this.kind && this.mercyLeft > 0 && this.score.matchPoint() === 1) { this.farHit(q, 'drive', 0, 1, { speed: 5, dump: 1.4 }); return; }
    const press = 0.5 * pace + 0.6 * stretch + (spin < -0.12 ? 0.12 : 0), bold = this.rng() < o.aggr * (1 - 0.6 * press), away = near.x > 0.08 ? -1 : near.x < -0.08 ? 1 : this.rng() < 0.5 ? -1 : 1, tx = bold ? away * (0.4 + this.rng() * 0.24) : (this.rng() * 2 - 1) * 0.42; let r = this.rng(), k = 'drive', s, tz = 0.95 + this.rng() * 0.25; const err = o.err * (0.6 + 1.1 * press + (bold ? 0.25 : 0));
    if (high) { k = 'smash'; s = { speed: o.pace * 1.4, top: 0.25, clear: 0.03 }; } else if (r < o.drop) { k = 'drop'; s = { speed: 3.3, top: -0.35, clear: 0.05 }; tz = 0.6; } else if (r < o.drop + o.chop + stretch * 0.25) { k = 'chop'; s = { speed: 4.2, top: -0.5, clear: spin > 0.2 ? 0.05 + this.rng() * 0.38 : 0.04 }; } else s = { speed: o.pace * (0.9 + this.rng() * 0.25) * (1 - 0.18 * stretch), top: 0.6, clear: 0.05 };
    s.err = err; const tired = 1 + Math.max(0, this.strokes - 6) * 0.05; if (this.rng() < o.flub * (0.35 + 1.9 * press) * tired) { if (this.rng() < 0.5) s.dump = 0.7 + this.rng() * 0.6; else s.long = 0.18 + this.rng() * 0.2; } this.farHit(q, k, tx, tz, s);
  }
  step(inp, dt = DT) {
    this.t += dt; const f = this.p[1]; if (f.swing && (f.swing.t += dt) > 0.5) f.swing = null; if (this.shaky) this.shaky = Math.max(0, this.shaky - dt * 0.13); this.near(inp, dt); this.far(dt); const b = this.ball, ph = this.phase;
    if (ph === 'ready') { const s = this.score.server; b.x = s ? this.p[1].x : HOVER.x; b.y = s ? 1.0 : HOVER.y; b.z = s ? -1.62 : HOVER.z; b.vx = b.vy = b.vz = 0; b.top = b.side = 0; if (!this.hold && (this.timer -= dt) <= 0) { this.phase = 'serve'; this.serveT = this.t; this.serveAt = this.t + 0.5 + this.rng() * 0.35; this.emit('serve', { i: s }); } }
    else if (ph === 'toss') { b.vy -= 9.81 * dt; b.y += b.vy * dt; } else if (ph === 'rally') this.fly(dt); else if (ph === 'dead') { this.fly(dt); if (!this.hold && (this.timer -= dt) <= 0) this.next(); } else if (ph === 'over') this.fly(dt);
  }
  fly(dt) {
    const b = this.ball, live = this.phase === 'rally', e = stepBall(b, dt), h = this.last, hs = h ? -1 : 1; if (e === 'table' || e === 'floor') { if (Math.abs(b.vy) > 0.4) this.emit('bounce', { on: e, x: b.x, z: b.z, v: Math.abs(b.vy), dead: !live }); } else if (e) this.emit(e, { x: b.x });
    if (!live) return; if (e === 'cord') { this.path = predict(b); this.pathT = this.t; for (const q of this.p) q.plan = null; if (this.strokes === 1) this.letCord = true; } if (e === 'net') { this.endPoint(1 - h, 'net'); return; }
    if (e === 'table') { const own = b.z * hs > 0; this.bounces++; if (this.strokes === 1) { if (this.bounces === 1) { if (!own) this.endPoint(1 - h, 'fault'); return; } if (this.bounces === 2) { if (own) this.endPoint(1 - h, 'fault'); else if (this.letCord) { this.phase = 'dead'; this.timer = 0.9; this.emit('let'); this.next = () => this.startPoint(); } return; } this.endPoint(h, 'ace'); return; } if (own) this.endPoint(1 - h, 'net'); else if (this.bounces > 1) this.endPoint(h, 'winner'); return; }
    if (e === 'floor' || Math.abs(b.z) > 5) { this.endPoint(this.bounces >= this.need ? h : 1 - h, this.bounces >= this.need ? 'winner' : 'out'); }
  }
}
