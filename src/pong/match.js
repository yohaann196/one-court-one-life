// Two players, one ball, the rules. The near player is 0 and stands at +z. Only left and right are yours to manage; stepping in and out is automatic.
import { DT, TB, makeBall, stepBall, predict, solve, solveServe, onTable } from './physics.js';
import { Score } from './score.js';
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const REACH = 0.36, IDEAL = 0.035, PERFECT = 0.05, EARLY = 0.32, LATE = 0.1;
// speed m/s sideways, react s, err m, flub chance, aggr 0..1, pace m/s, chop/drop chance
export const NEUTRAL = { speed: 2.6, react: 0.16, err: 0.09, flub: 0.08, aggr: 0.4, pace: 5.6, chop: 0.15, drop: 0.05 };

export class Match {
  constructor(o = {}) {
    this.opp = { ...NEUTRAL, ...o.opp }; this.rng = o.rng || Math.random; this.assist = o.assist ?? 1; this.score = new Score(o.games ?? 3, o.to ?? 5, o.server ?? 0);
    this.kind = !!o.kind; this.practice = !!o.practice; this.mercyLeft = o.mercy ?? 2; this.shaky = o.shaky || 0; this.events = []; this.ball = makeBall(); this.t = 0; this.hold = false; this.strokes = 0; this.longest = 0;
    this.p = [0, 1].map(i => ({ i, s: i ? -1 : 1, x: 0, v: 0, z: i ? -1.95 : 1.95, plan: null, eta: 9, swing: null, armed: null, armT: 0, tx: 0 })); this.hist = []; this.startPoint();
  }
  emit(type, d = {}) { this.events.push({ type, ...d }); }
  drain() { const e = this.events; this.events = []; return e; }
  gauss() { return (this.rng() + this.rng() + this.rng() - 1.5) * 1.15; }

  startPoint() { this.phase = 'ready'; this.timer = 0.55; this.strokes = 0; this.bounces = 0; this.last = -1; this.path = null; this.letCord = false; for (const q of this.p) { q.plan = null; q.armed = null; q.eta = 9; q.whiff = 0; } this.emit('ready', { server: this.score.server }); }
  endPoint(w, why) {
    if (this.phase === 'dead' || this.phase === 'over') return; this.longest = Math.max(this.longest, this.strokes); this.phase = 'dead'; this.timer = 1.15;
    if (this.practice) { this.emit('miss', { w, why, strokes: this.strokes }); this.score.server = 1 - w; this.next = () => this.startPoint(); return; }
    if (this.kind && w === 1 && this.mercyLeft > 0 && this.score.matchPoint() === 1) { this.mercyLeft--; this.emit('mercy', { why }); this.next = () => this.startPoint(); return; } // she will not take it. Twice.
    const strokes = this.strokes, res = this.score.add(w); this.emit('point', { w, why, res, strokes });
    if (res === 'match') { this.phase = 'over'; this.emit('match', { w }); return; }
    if (res === 'game') { this.hold = true; this.emit('game', { w }); } this.next = () => this.startPoint();
  }

  hit(i, kind, tx, tz, o) {
    const b = this.ball, q = this.p[i], heat = 1 + Math.min(0.26, this.strokes * 0.011) * (this.gentle ? 0 : 1), t = { x: tx + this.gauss() * (o.err || 0), z: tz + this.gauss() * (o.err || 0) * 1.3 };
    const v = solve(b, t, { ...o, speed: o.speed * heat }); if (o.dump) { v.vy -= o.dump; v.vz *= 0.92; } if (o.long) { v.vz *= 1 + o.long; }
    Object.assign(b, { vx: v.vx, vy: v.vy, vz: v.vz, top: v.top, side: v.side }); q.swing = { kind, t: 0, right: q.s > 0 ? b.x >= q.x - 0.05 : b.x <= q.x + 0.05, y: b.y, x: b.x, z: b.z };
    this.sent(i, kind, v, o);
  }
  sent(i, kind, v, o = {}) {
    const b = this.ball; this.last = i; this.strokes++; this.bounces = 0; this.longest = Math.max(this.longest, this.strokes); this.path = predict(b); this.pathT = this.t; for (const q of this.p) { q.plan = null; q.armed = null; q.eta = 9; }
    const r = this.p[1 - i]; r.think = this.t + (r.i ? this.opp.react * (0.7 + 0.6 * this.rng()) : 0); r.judged = false;
    this.emit('hit', { i, kind, x: b.x, y: b.y, z: b.z, speed: v.speed, perfect: !!o.perfect, q: o.q ?? 0.5, strokes: this.strokes, top: v.top });
  }
  // The moment to meet it: after one bounce, off the end of the table, or over it if it is dying short.
  plan(s) {
    const P = this.path; if (!P || P.net) return null; const own = P.filter(a => a.n === (this.strokes === 1 ? 2 : 1) && a.z * s > 0); if (!own.length) return null; const second = P.find(a => a.n === own[0].n + 1), lim = second ? own[0].t + (second.t - own[0].t) * 0.72 : 9;
    let b = null; for (const a of own) { if (a.t > lim) break; b = a; if (Math.abs(a.z) >= 1.56) break; if (a.y < TB.Y + 0.03 && Math.abs(a.z) > TB.HL) break; } return b && { ...b };
  }
  // inp: { mx, mz, tx (absolute target or null), pressed, held, fx (recent sideways flick, m/s) }
  near(inp, dt) {
    const q = this.p[0], ph = this.phase, b = this.ball, serve = this.score.server === 0;
    if (ph === 'serve' && serve) { this.slide(q, inp, dt, 0.6); b.x = q.x; b.y = 1.0; b.z = 1.62; b.vx = b.vy = b.vz = 0; if (inp.pressed) { this.phase = 'toss'; this.tossT = this.t; this.serveKind = inp.pressed; b.vy = 2.15; this.serveQ = 0.45; this.emit('toss', { i: 0 }); } return; }
    if (ph === 'toss' && serve) { if (inp.pressed && this.t - this.tossT > 0.1) { this.serveQ = 1 - clamp(Math.abs(this.t - this.tossT - 0.43) / 0.16); } if (this.t - this.tossT > 0.44) this.serveNear(inp); return; }
    if (ph !== 'rally') { this.slide(q, inp, dt); return; }
    if (inp.pressed && this.last !== 0) { q.armed = inp.pressed; q.armT = this.t; }
    const coming = this.last === 1 && this.path; q.plan = coming ? q.plan || this.plan(1) : null; q.eta = q.plan ? q.plan.t - (this.t - this.pathT) : 9;
    const near = q.plan && Math.abs(q.plan.x - q.x) < 0.5;
    if (q.armed && q.plan && this.assist) { const g = this.assist === 2 ? 5.5 : 2.6; this.toward(q, inp.tx != null ? inp.tx * 0.35 + q.plan.x * 0.65 : q.plan.x, inp.tx != null ? 9 : g, dt); }
    else if (this.assist === 2 && q.plan && !inp.mx && inp.tx == null) this.toward(q, q.plan.x, 2.4, dt); else { this.slide(q, inp, dt); if (near && this.assist && !inp.mx && inp.tx == null) this.toward(q, q.plan.x, 0.9, dt); }
    if (!q.plan) return; if (q.armed && q.eta > EARLY) { if (inp.held !== q.armed) q.armed = null; return; }
    if (q.armed && q.eta <= 0) { const err = Math.abs(this.t - q.armT + q.eta - IDEAL); if (q.eta < -LATE || this.bounces > (this.strokes === 1 ? 2 : 1)) return; this.nearShot(q, inp, err); }
  }
  slide(q, inp, dt, lim = 1.35) { if (inp.tx != null) this.toward(q, inp.tx, 9, dt); else { const v = (inp.mx || 0) * 3.5, d = v - q.v; q.v += clamp(d, -42 * dt, 42 * dt); q.x += q.v * dt; } q.x = clamp(q.x, -lim, lim); }
  toward(q, x, v, dt) { const d = x - q.x, m = v * dt; const o = q.x; q.x += clamp(d, -m, m); q.v = (q.x - o) / dt; }
  nearShot(q, inp, late) {
    const b = this.ball, dx = Math.abs(b.x - q.x); if (dx > REACH) { q.armed = null; q.swing = { kind: 'drive', t: 0, right: b.x > q.x, y: b.y, x: q.x + Math.sign(b.x - q.x) * 0.3, z: b.z }; this.emit('whiff'); return; }
    const perfect = late < PERFECT, Q = clamp(1 - (late - PERFECT) / 0.24), stretch = clamp((dx - 0.2) / 0.16), high = b.y > TB.Y + 0.4, spin = b.top; let kind = q.armed;
    let ax = inp.mx || 0, az = inp.mz || 0; if (inp.tx != null) { ax = clamp((inp.fx || 0) * 0.55, -1, 1); if (Math.abs(ax) < 0.14) ax = clamp(-q.x * 0.35, -0.3, 0.3); } else if (!ax) ax = clamp(-q.x * 0.3, -0.25, 0.25);
    let err = 0.035 + 0.1 * (1 - Q) + 0.07 * stretch + this.shaky * 0.03, tx = ax * 0.6, tz = -(az < -0.3 ? 1.18 : az > 0.3 ? 0.72 : 1.02), o = { err, perfect, q: Q };
    if (kind === 'drive') { if (high) { kind = 'smash'; Object.assign(o, { speed: 9.2 + 2 * Q, top: 0.25, clear: 0.02 }); } else { Object.assign(o, { speed: 5.3 + 2.1 * Q + (perfect ? 0.6 : 0) - stretch, top: 0.7, clear: 0.045 }); if (spin < -0.12 && !perfect && this.rng() < 0.42 * (1 - Q) + 0.12) o.dump = 0.6 + this.rng() * 0.5; } }
    else if (kind === 'chop') { Object.assign(o, { speed: 4.1 + 0.4 * Q, top: -0.55, clear: spin > 0.2 && Q < 0.6 ? 0.42 : 0.035, side: ax * 0.25 }); }
    else { Object.assign(o, { speed: 3.3, top: -0.35, clear: 0.03 + 0.12 * (1 - Q) }); tz = -0.42; o.err *= 0.7; }
    if (this.kind && this.strokes > 7) o.err *= 0.5; if (this.gentle) o.speed = Math.min(o.speed, 5.6);
    this.hit(0, kind, tx, tz, o);
  }
  serveNear(inp) {
    const q = this.p[0], b = this.ball, k = this.serveKind, Q = clamp(this.serveQ), chop = k !== 'drive'; let ax = inp.mx || 0; if (inp.tx != null) ax = clamp((inp.fx || 0) * 0.5, -1, 1);
    const t = { x: ax * 0.6 + this.gauss() * 0.03, z: k === 'drop' ? -0.5 : -(chop ? 0.85 : 1.1) + this.gauss() * 0.04 }, v = solveServe(q.x, 1.62, 0.98, t, { speed: (chop ? 4.2 : 4.9) + Q * 0.7, top: chop ? -0.5 : 0.55 }); Object.assign(b, { x: q.x, z: 1.62, ...v }); q.swing = { kind: 'serve', t: 0, right: true, y: b.y, x: b.x, z: b.z }; this.phase = 'rally'; this.sent(0, 'serve', v, { q: Q, perfect: Q > 0.7 });
  }
  far(dt) {
    const q = this.p[1], o = this.opp, b = this.ball, ph = this.phase, serve = this.score.server === 1;
    if (ph === 'serve' && serve) { this.toward(q, 0, 1.6, dt); b.x = q.x; b.y = 1.0; b.z = -1.62; if (this.t > this.serveAt) { this.phase = 'toss'; this.tossT = this.t; b.vy = 2.15; this.emit('toss', { i: 1 }); } return; }
    if (ph === 'toss' && serve) { if (this.t - this.tossT > 0.44) { const chop = this.rng() < o.chop + 0.1, t = { x: (this.rng() * 2 - 1) * 0.55, z: this.gentle || this.kind ? 0.95 : 0.7 + this.rng() * 0.45 }, v = solveServe(q.x, -1.62, -0.98, t, { speed: 4.1 + this.rng() * 0.5 + (o.pace - 5.4) * 0.35, top: chop ? -0.5 : 0.45 }); Object.assign(b, { x: q.x, z: -1.62, ...v }); q.swing = { kind: 'serve', t: 0, right: true, y: b.y, x: b.x, z: b.z }; this.phase = 'rally'; this.sent(1, 'serve', v); } return; }
    if (ph !== 'rally') { this.toward(q, 0, 0.8, dt); return; }
    if (this.last !== 0) { this.toward(q, clamp(b.x * 0.15, -0.2, 0.2), o.speed * 0.6, dt); q.eta = 9; return; }
    if (this.t < q.think) return; q.plan ||= this.plan(-1); if (!q.plan) return; q.eta = q.plan.t - (this.t - this.pathT); const sp = this.gentle ? 4.2 : o.speed; this.toward(q, q.plan.x, sp, dt);
    if (q.eta <= 0 && !q.judged) { q.judged = true; if (Math.abs(q.x - b.x) > REACH + 0.04 && !this.gentle) { q.swing = { kind: 'drive', t: 0, right: b.x < q.x, y: b.y, x: q.x + Math.sign(b.x - q.x) * 0.3, z: b.z }; this.emit('beaten'); return; } this.farShot(q); }
  }
  get gentle() { return this.practice || (this.kind && this.strokes > 7); }
  farShot(q) {
    const b = this.ball, o = this.opp, near = this.p[0], pace = clamp((Math.hypot(b.vx, b.vz) - 4.5) / 5), stretch = clamp((Math.abs(b.x - q.x) - 0.15) / 0.22), high = b.y > TB.Y + 0.42, spin = b.top;
    if (this.gentle) { const w = 0.2 + Math.min(0.32, Math.max(0, this.strokes - 8) * 0.01); this.hit(1, 'drive', clamp(near.x + (this.rng() * 2 - 1) * w, -0.55, 0.55), 1.0 + this.rng() * 0.15, { speed: 4.9 + Math.min(1.1, this.strokes * 0.03), top: 0.45, clear: 0.1, err: 0.03 }); return; }
    if (this.kind && this.mercyLeft > 0 && this.score.matchPoint() === 1) { this.hit(1, 'drive', 0, 1, { speed: 5, dump: 1.4 }); return; }
    const press = 0.5 * pace + 0.6 * stretch + (spin < -0.12 ? 0.3 : 0), bold = this.rng() < o.aggr * (1 - 0.6 * press), away = near.x > 0.08 ? -1 : near.x < -0.08 ? 1 : this.rng() < 0.5 ? -1 : 1, tx = bold ? away * (0.42 + this.rng() * 0.22) : (this.rng() * 2 - 1) * 0.42; let r = this.rng(), k = 'drive', s, tz = 0.95 + this.rng() * 0.25; const err = o.err * (0.6 + 1.1 * press + (bold ? 0.25 : 0));
    if (high) { k = 'smash'; s = { speed: o.pace * 1.5, top: 0.25, clear: 0.03 }; } else if (r < o.drop) { k = 'drop'; s = { speed: 3.3, top: -0.35, clear: 0.05 }; tz = 0.45; } else if (r < o.drop + o.chop + stretch * 0.25) { k = 'chop'; s = { speed: 4.2, top: -0.5, clear: spin > 0.2 ? 0.05 + this.rng() * 0.38 : 0.04 }; } else s = { speed: o.pace * (0.9 + this.rng() * 0.25) * (1 - 0.18 * stretch), top: 0.6, clear: 0.05 };
    s.err = err; if (this.rng() < o.flub * (0.35 + 1.9 * press)) { if (this.rng() < 0.5) s.dump = 0.7 + this.rng() * 0.6; else s.long = 0.18 + this.rng() * 0.2; } this.hit(1, k, tx, tz, s);
  }
  step(inp, dt = DT) {
    this.t += dt; for (const q of this.p) if (q.swing && (q.swing.t += dt) > 0.5) q.swing = null; this.near(inp, dt); this.far(dt); const b = this.ball, ph = this.phase;
    if (ph === 'ready') { const s = this.score.server; b.x = this.p[s].x; b.y = 1.0; b.z = s ? -1.62 : 1.62; b.vx = b.vy = b.vz = 0; b.top = b.side = 0; if (!this.hold && (this.timer -= dt) <= 0) { this.phase = 'serve'; this.serveAt = this.t + 0.55 + this.rng() * 0.35; this.emit('serve', { i: s }); } }
    else if (ph === 'toss') { b.vy -= 9.81 * dt; b.y += b.vy * dt; } else if (ph === 'rally') this.fly(dt); else if (ph === 'dead') { this.fly(dt); if (!this.hold && (this.timer -= dt) <= 0) this.next(); } else if (ph === 'over') this.fly(dt);
  }
  fly(dt) {
    const b = this.ball, live = this.phase === 'rally', e = stepBall(b, dt), h = this.last, hs = h ? -1 : 1; if (e === 'table' || e === 'floor') { if (Math.abs(b.vy) > 0.4) this.emit('bounce', { on: e, x: b.x, z: b.z, v: Math.abs(b.vy), dead: !live }); } else if (e) this.emit(e, { x: b.x });
    if (!live) return; if (e === 'cord') { this.path = predict(b); this.pathT = this.t; for (const q of this.p) q.plan = null; if (this.strokes === 1) this.letCord = true; } if (e === 'net') { this.netted = true; this.endPoint(1 - h, 'net'); return; }
    if (e === 'table') { const own = b.z * hs > 0; this.bounces++; if (this.strokes === 1) { if (this.bounces === 1) { if (!own) this.endPoint(1 - h, 'fault'); return; } if (this.bounces === 2) { if (own) this.endPoint(1 - h, 'fault'); else if (this.letCord) { this.phase = 'dead'; this.timer = 0.9; this.emit('let'); this.next = () => this.startPoint(); } return; } this.endPoint(h, 'ace'); return; } if (own) this.endPoint(1 - h, 'net'); else if (this.bounces > 1) this.endPoint(h, 'winner'); return; }
    if (e === 'floor' || Math.abs(b.z) > 5) { const need = this.strokes === 1 ? 2 : 1; this.endPoint(this.bounces >= need ? h : 1 - h, this.bounces >= need ? 'winner' : 'out'); }
  }
}
void onTable;
