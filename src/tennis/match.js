// The match itself: two players, one ball, the rules. No rendering in here.
import { COURT, DT, SURFACES, makeBall, stepBall, solveShot, predict, inCourt, inBox } from './physics.js';
import { Score } from './score.js';

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
export const REACH = 1.5, SWEET = 0.85, TOSS_IDEAL = 2.78;

export const NEUTRAL = { power: 23, speed: 5.4, react: 0.24, err: 0.9, flub: 0.09, aggr: 0.4, net: 0.05, slice: 0.12, lob: 0.06, drop: 0.03, serve: 32, serveErr: 0.5 };

export class Match {
  constructor(o = {}) {
    this.surf = SURFACES[o.surface || 'hard'];
    this.opp = { ...NEUTRAL, ...(o.opp || {}) };
    this.stats = { power: 0, control: 0, legs: 0, ...(o.stats || {}) };
    this.assist = o.assist ?? 1;            // 0 off, 1 normal, 2 generous
    this.rng = o.rng || Math.random;
    this.score = new Score(o.games || 3, o.server ?? 0);
    this.mirror = o.mirror || null;         // recorded shots, for the Champion
    this.multiply = !!o.multiply;           // Moss
    this.kind = !!o.kind;                   // Billie
    this.practice = !!o.practice;
    this.drag = o.nerves || 0;              // 0..1, how much the player's hands shake
    this.log = [];                          // the player's own shots, for later
    this.extras = [];
    this.events = [];
    this.ball = makeBall();
    this.p = [this.person(0, 1), this.person(1, -1)];
    this.t = 0; this.path = null; this.pathT = 0; this.strokes = 0; this.longest = 0;
    this.hold = false;                      // director can freeze play between points
    if (!this.practice) this.startPoint();
  }
  person(i, s) {
    return { i, s, x: 0, z: s * 12.6, vx: 0, vz: 0, armed: null, armT: 0, relT: -9, charge: 0, plan: null,
      swing: null, eta: 9, face: 0, mood: 'ready' };
  }
  emit(type, d = {}) { this.events.push({ type, ...d }); }
  drain() { const e = this.events; this.events = []; return e; }
  gauss() { return (this.rng() + this.rng() + this.rng() - 1.5) * 0.82; } // sd ~0.41

  // ---- points -------------------------------------------------------------------------------------------------
  startPoint(second = false) {
    const { score } = this, srv = this.p[score.server], rcv = this.p[1 - score.server], c = score.court;
    this.phase = 'ready'; this.timer = second ? 0.7 : 1.1;
    this.second = second; this.strokes = 0; this.bounces = 0; this.last = -1; this.letCord = false; this.path = null;
    this.boxX = -srv.s * c;
    srv.home = { x: srv.s * c * 0.95, z: srv.s * (COURT.HL + 0.25) };
    rcv.home = { x: this.boxX * 3.05, z: rcv.s * (COURT.HL + 0.75) };
    for (const q of this.p) { q.armed = null; q.plan = null; q.swing = null; q.charge = 0; }
    this.emit('ready', { server: score.server, second });
  }
  endPoint(w, why) {
    if (this.phase === 'dead' || this.phase === 'over') return;
    this.longest = Math.max(this.longest, this.strokes);
    this.phase = 'dead'; this.timer = 2.0;
    if (this.practice) { this.emit('dead', { why }); return; }
    // Billie will not take match point from you. She finds a reason.
    if (this.kind && w === 1 && this.score.matchPoint() === 1) { this.emit('mercy', { why }); this.next = () => this.startPoint(); return; }
    const loser = this.p[1 - w], strokes = this.strokes;
    const res = this.score.add(w);
    if (this.multiply && w === 0 && res === 'point' && this.extras.length < 5) {
      this.extras.push({ x: clamp(loser.x, -4.6, 4.6), z: Math.min(-5.2, loser.z), swing: null, cool: 0 });
      this.emit('extra', { n: this.extras.length });
    }
    this.emit('point', { w, why, res, strokes });
    if (res === 'match') { this.phase = 'over'; this.emit('match', { w }); return; }
    if (res === 'game') { this.timer = 3.0; this.next = () => { this.extras = []; this.emit('newgame'); this.startPoint(); }; this.emit('game', { w }); }
    else this.next = () => this.startPoint();
  }
  fault(why) {
    this.phase = 'dead'; this.timer = 1.3;
    if (this.second) { const s = this.score.server; this.phase = 'x'; this.emit('double'); this.endPoint(1 - s, 'double fault'); }
    else { this.emit('fault', { why }); this.next = () => this.startPoint(true); }
  }

  // ---- hitting ------------------------------------------------------------------------------------------------
  strike(i, kind, tx, tz, o) {
    const b = this.ball, q = this.p[i];
    const e = o.err || 0;
    const t = { x: tx + this.gauss() * e, z: tz + this.gauss() * e * 1.25 };
    const v = solveShot(b, t, o);
    const mis = 1 + this.gauss() * (o.mis || 0);
    Object.assign(b, { vx: v.vx, vy: v.vy * mis - (o.dump || 0), vz: v.vz * (o.dump ? 0.7 : 1), top: v.top, side: v.side });
    this.last = i; this.strokes++; this.bounces = 0; this.track();
    this.longest = Math.max(this.longest, this.strokes);
    q.armed = null; q.charge = 0; q.plan = null;
    const right = q.s > 0 ? b.x >= q.x : b.x <= q.x; // everyone here is right-handed
    if (!o.by) q.swing = { kind, t: 0, right, y: b.y };
    this.emit('hit', { i, kind, x: b.x, y: b.y, z: b.z, speed: v.speed, sweet: !!o.sweet, stretch: o.stretch || 0, strokes: this.strokes, extra: o.by });
    const other = this.p[1 - i]; other.plan = null; other.think = this.t + (other.i ? this.opp.react : 0);
  }
  track() { this.path = predict(this.ball, this.surf); this.pathT = this.t; }
  ahead(dt = 0) { // predicted sample dt from now
    if (!this.path) return null;
    const k = Math.round((this.t - this.pathT + dt) * 60);
    return this.path[clamp(k, 0, this.path.length - 1)];
  }

  // Where should player q meet the ball?
  findPlan(q, speed, react = 0, volleyZ = 0) {
    if (!this.path) return null;
    let best = null, bs = -1e9;
    const now = this.t - this.pathT;
    for (const s of this.path) {
      if (s.t < now + 0.03 || s.z * q.s < 0.4 || s.n > 1) continue;
      if (s.n === 0 && !(Math.abs(s.z) < volleyZ && s.y < 2.6 && s.y > 0.3)) continue;
      if (s.n === 1 && (s.y < 0.22 || s.y > 1.9)) continue;
      const need = Math.max(0, Math.hypot(s.x - q.x, s.z - q.z) - 0.75);
      const margin = (s.t - now - react) * speed - need;
      const sc = (margin < 0 ? margin * 6 : Math.min(margin, 1.2)) - Math.abs(s.y - 0.95) * 0.9
        - Math.max(0, Math.abs(s.z) - 13.5) * 0.35 + (s.n === 0 ? 0.35 : 0) - (s.t - now) * 0.35;
      if (sc > bs) { bs = sc; best = { ...s, margin }; }
    }
    return best;
  }

  // ---- the near player ----------------------------------------------------------------------------------------
  // inp: {mx, mz, held, pressed, released} with shot names 'top' | 'slice' | 'lob' | 'drop'
  stepNear(inp, dt) {
    const q = this.p[0], b = this.ball, maxV = 5.7 + this.stats.legs * 0.32;
    if (this.phase === 'ready' || this.phase === 'dead' || this.phase === 'over' || this.phase === 'x') {
      if (this.phase === 'ready' && q.home) {
        this.walk(q, q.home, 5.2, dt);
      } else this.push(q, inp.mx * 2.6, inp.mz * 2.6, 14, dt);
      return;
    }
    const serving = this.score.server === 0 && (!this.practice || this.drill === 'serve');
    if (this.phase === 'serve' && serving) {
      this.push(q, inp.mx * 2.2, 0, 24, dt);
      const lo = Math.min(0.25 * this.boxX * -1, 3.9 * this.boxX * -1), hi = Math.max(0.25 * this.boxX * -1, 3.9 * this.boxX * -1);
      q.x = clamp(q.x, lo, hi);
      this.holdBall(q);
      if (inp.pressed) this.toss(q);
      return;
    }
    if (this.phase === 'toss' && serving) {
      this.push(q, 0, 0, 30, dt);
      if (inp.pressed && this.t - this.tossT > 0.12) this.serveNear(inp);
      return;
    }
    // rally
    if (inp.pressed && this.last !== 0) { q.armed = inp.pressed; q.armT = this.t; q.relT = -9; }
    if (inp.released && q.armed) q.relT = this.t;
    q.charge = q.armed ? clamp((this.t - q.armT) / 0.75, 0, 1) : 0;
    const incoming = this.phase === 'rally' && this.last === 1 && this.path;
    let ax = inp.mx * maxV, az = inp.mz * maxV, acc = 34;
    q.eta = 9;
    if (incoming) {
      q.plan = this.findPlan(q, maxV, 0, Math.abs(q.z) < 7.5 ? 7 : 0);
      if (q.plan) q.eta = q.plan.t - (this.t - this.pathT);
    }
    if (q.armed) {
      ax = az = 0;
      if (incoming && q.plan && this.assist) {
        const g = this.assist === 2 ? maxV : maxV * 0.72, tx = q.plan.x - this.offset(q, q.plan), tz = q.plan.z + 0.3;
        const dx = tx - q.x, dz = tz - q.z, d = Math.hypot(dx, dz);
        if (d > 0.08) { const v = Math.min(g, d * 9); ax = dx / d * v; az = dz / d * v; }
      }
      if (this.t - q.armT > 2.6) q.armed = null;
    } else if (incoming && q.plan && this.assist === 2 && !inp.mx && !inp.mz) {
      const dx = q.plan.x - this.offset(q, q.plan) - q.x, dz = q.plan.z + 0.3 - q.z, d = Math.hypot(dx, dz);
      if (d > 0.1) { const v = Math.min(maxV * 0.8, d * 7); ax = dx / d * v; az = dz / d * v; }
    }
    this.push(q, ax, az, acc, dt);
    q.z = clamp(q.z, 0.7, 17.5); q.x = clamp(q.x, -8, 8);
    if (incoming && q.armed && this.canHit(q)) this.nearShot(q, inp);
  }
  offset(q, s) { return (s.x >= q.x ? 1 : -1) * 0.62; }
  canHit(q) {
    const b = this.ball;
    if (b.z * q.s < 0.1 || b.y > 2.75 || this.bounces > 1) return false;
    const d = Math.hypot(b.x - q.x, b.z - q.z);
    if (d > REACH) return false;
    const n = this.ahead(1 / 60), nd = Math.hypot(n.x - q.x, n.z - q.z);
    return nd >= d || (d < SWEET && (this.bounces > 0 ? b.y > 0.3 : true));
  }
  contact(q) {
    const b = this.ball, d = Math.hypot(b.x - q.x, b.z - q.z);
    return { d, stretch: clamp((d - 0.95) / (REACH - 0.95), 0, 1), run: Math.hypot(q.vx, q.vz) / 6 };
  }
  nearShot(q, inp) {
    const b = this.ball, { stretch, run } = this.contact(q), ch = q.charge, st = this.stats;
    const sweet = q.relT > 0 && this.t - q.relT < 0.17 && ch > 0.25;
    const volley = this.bounces === 0, smash = b.y > 1.9 && q.armed !== 'lob' && q.armed !== 'drop';
    let kind = q.armed;
    const pace = clamp((Math.hypot(b.vx, b.vz) - 10) / 9, 0, 1);
    let err = 0.5 + 1.5 * stretch + 0.45 * run + 0.45 * pace + (ch < 0.18 ? 0.55 : 0) + this.drag * 0.35;
    err *= 1 - st.control * 0.075; if (sweet) err *= 0.55;
    let tx = inp.mx ? inp.mx * 3.3 : clamp(-q.x * 0.25, -1, 1), tz = inp.mz < -0.3 ? -10.6 : inp.mz > 0.3 ? -7 : -9.4;
    const slow = 1 - 0.3 * stretch;
    let o = { err, mis: 0.04 + 0.13 * stretch + 0.03 * pace, sweet, stretch };
    if (smash) { kind = 'smash'; Object.assign(o, { speed: 30 + st.power + 5 * ch, top: 0.1, clear: 0.12 }); if (!inp.mz) tz = -8; }
    else if (kind === 'top') Object.assign(o, volley
      ? { speed: (17 + 7 * ch) * slow, top: -0.1, clear: 0.2 }
      : { speed: (21 + 9.5 * ch + st.power * 0.8 + (sweet ? 2 : 0)) * slow, top: 0.62 - 0.2 * ch, clear: 0.32 });
    else if (kind === 'slice') Object.assign(o, { speed: (14.5 + 5 * ch) * slow, top: -0.6, side: inp.mx * 0.12, clear: 0.18 });
    else if (kind === 'lob') { Object.assign(o, { angle: 50, top: 0.25 }); tz = -10.1; tx *= 0.8; }
    else if (kind === 'drop') { Object.assign(o, { angle: 27, top: -0.75 }); o.err += 0.12; tz = -2.7; tx *= 0.85; }
    if (volley && !smash) kind = kind === 'top' ? 'volley' : kind;
    if (this.kind && this.strokes > 7) o.err *= 0.55;       // when nobody is trying to win it is easier
    this.log.push([kind, +(tx / 3.3).toFixed(2), +(tz / -11).toFixed(2), +ch.toFixed(2)]);
    this.strike(0, kind, tx, tz, o);
  }
  holdBall(q) { const b = this.ball; b.x = q.x - 0.35 * q.s; b.y = 1.15; b.z = q.z - 0.3 * q.s; b.vx = b.vy = b.vz = 0; }
  toss(q) {
    const b = this.ball;
    Object.assign(b, { x: q.x + 0.22 * q.s, y: 1.5, z: q.z - 0.35 * q.s, vx: 0, vy: 6.1, vz: 0, top: 0, side: 0 });
    this.phase = 'toss'; this.tossT = this.t; q.mood = 'toss'; this.emit('toss', { i: q.i });
  }
  serveNear(inp) {
    const b = this.ball, st = this.stats, q = this.p[0];
    if (b.y < 1.7) return;
    const off = b.y - TOSS_IDEAL + (b.vy > 0 ? 0.55 : 0), a = Math.abs(off), sweet = a < 0.16;
    const safe = inp.pressed !== 'top';
    const wide = inp.mx ? (Math.sign(inp.mx) === Math.sign(this.boxX) ? 3.45 : 0.75) : 2.1;
    const good = clamp(1 - a / 0.9, 0, 1);
    let speed = safe ? 26 + 4 * good : lerp(28, 38 + st.power * 1.2, good) + (sweet ? 3 : 0);
    if (this.second && !safe) speed *= 0.86;
    const err = (safe ? 0.22 : 0.42) * (1 - st.control * 0.07) + (sweet ? 0 : a * 0.75) + this.drag * 0.25;
    this.log.push(['serve', Math.sign(this.boxX) * wide / 3.5, 0.5, good]);
    q.mood = 'ready';
    this.strike(0, 'serve', this.boxX * wide, -(safe ? 5.2 : 5.55), { speed, top: safe ? 0.45 : 0.1, side: safe ? 0.15 : 0, clear: 0.08, err, sweet });
    this.phase = 'rally';
  }

  // ---- the far player -----------------------------------------------------------------------------------------
  stepFar(dt) {
    const q = this.p[1], o = this.opp, b = this.ball;
    const gentle = this.kind && this.strokes > 7;
    const spd = gentle ? 7.8 : o.speed;
    if (this.phase === 'ready' || this.phase === 'serve' || this.phase === 'toss') {
      if (q.home) this.walk(q, q.home, 4.6, dt);
      if (this.score.server === 1) {
        if (this.phase === 'serve') {
          this.holdBall(q);
          if (this.t > this.serveAt) this.toss(q);
        } else if (this.phase === 'toss' && b.vy < 0 && b.y < TOSS_IDEAL) this.serveFar();
      }
      return;
    }
    if (this.phase !== 'rally') { this.push(q, 0, 0, 10, dt); return; }
    if (this.last === 0) {
      if (this.t >= (q.think || 0) && !q.plan) {
        const f = this.path.first, out = f && !this.path.net && (this.strokes === 1
          ? !inBox(f.x, f.z, -1, this.boxX) : !inCourt(f.x, f.z, -1));
        const far = f && (Math.abs(f.x) > COURT.HW + 0.2 || Math.abs(f.z) > COURT.HL + 0.25);
        q.leave = (out && far && this.rng() < 0.92 && !gentle) || this.path.net;
        q.plan = this.findPlan(q, spd, 0, this.strokes > 1 && Math.abs(q.z) < 7 ? 6.5 : 0) || { x: q.x, z: q.z, t: 9 };
      }
      if (q.plan) {
        const off = (q.plan.x <= q.x ? -1 : 1) * 0.62;
        this.walk(q, { x: q.plan.x - off, z: q.plan.z - 0.3 }, spd, dt);
        q.eta = q.plan.t - (this.t - this.pathT);
      } else this.push(q, 0, 0, 10, dt);
      if (this.strokes === 1 && this.bounces === 0) return;  // must let a serve bounce
      if (!q.leave && this.canHit(q)) this.farShot(q);
    } else {
      q.eta = 9;
      const rush = q.rush;
      this.walk(q, { x: clamp(b.x * 0.18, -1, 1), z: rush ? -3.6 : -12.4 }, spd * 0.85, dt);
    }
  }
  serveFar() {
    const o = this.opp, safe = this.second, r = this.rng();
    if (this.kind && this.score.matchPoint() === 1) { // she throws it into the net and does not look at you
      this.strike(1, 'serve', this.boxX * 2, 5, { speed: 24, clear: 0.05, dump: 5 }); this.phase = 'rally'; return;
    }
    const wide = r < 0.4 ? 0.85 : r < 0.7 ? 3.3 : 2.1;
    this.strike(1, 'serve', this.boxX * wide, 5.35, { speed: safe ? o.serve * 0.8 : o.serve, top: safe ? 0.4 : 0.12, clear: 0.1, err: safe ? o.serveErr * 0.45 : o.serveErr });
    this.p[1].rush = this.rng() < o.net * 1.2;
    this.phase = 'rally';
  }
  farShot(q, by) {
    const o = this.opp, b = this.ball, near = this.p[0];
    let { stretch, run } = by ? { stretch: 0.35, run: 0 } : this.contact(q);
    if (this.kind && this.score.matchPoint() === 1 && this.strokes < 8) {
      this.strike(1, 'top', near.x, 6, { speed: 20, clear: 0.1, dump: 6 }); return;
    }
    if (this.kind && this.strokes > 7) { // keep it alive. A little further each time, so it costs something.
      const spread = 0.9 + Math.min(1.7, (this.strokes - 8) * 0.055);
      const x = clamp(near.x + (this.rng() < 0.5 ? -1 : 1) * spread * (0.5 + this.rng() * 0.8), -3.2, 3.2);
      this.strike(1, 'top', x, 8.6 + this.rng() * 1.2, { speed: 19.5 + this.rng() * 2, top: 0.5, clear: 0.6, err: 0.1 }); return;
    }
    const smash = b.y > 1.95, volley = this.bounces === 0;
    const away = near.x > 0.4 ? -1 : near.x < -0.4 ? 1 : (this.rng() < 0.5 ? -1 : 1);
    let kind = 'top', tx, tz = 9.2 + this.rng() * 1.2, sh;
    const bold = this.rng() < o.aggr * (1 - stretch);
    tx = bold ? away * (2.8 + this.rng() * 0.6) : (this.rng() * 2 - 1) * 2.8;
    // Pace, depth and running all make them worse. That is the whole of tennis.
    const pace = clamp((Math.hypot(b.vx, b.vz) - 9) / 9, 0, 1), deep = clamp((Math.abs(b.z) - 10.5) / 4, 0, 1);
    const press = clamp(0.45 * pace + 0.25 * deep + 0.75 * stretch + 0.35 * run, 0, 1.6);
    const err = o.err * (0.7 + 1.5 * press + (bold ? 0.35 : 0));
    const flub = this.rng() < o.flub * (0.4 + 2.2 * press);
    let c = { err, mis: 0.04 + 0.1 * press, stretch, by };
    const r = this.rng(), nearNet = near.z < 6.5;
    if (this.mirror && this.mirror.length > 12) { // the Champion remembers
      const m = this.mirror[Math.floor(this.rng() * this.mirror.length)];
      if (m[0] !== 'serve') { kind = m[0] === 'volley' || m[0] === 'smash' ? 'top' : m[0]; tx = -m[1] * 3.3; tz = m[2] * 11; }
      if (Math.abs(m[1]) < 0.2) tx = away * 1.8;
    } else if (nearNet && r < 0.35 + o.lob) kind = 'lob';
    else if (stretch > 0.55 && r < 0.45) kind = r < 0.2 ? 'lob' : 'slice';
    else if (r < o.slice) kind = 'slice';
    else if (r < o.slice + o.lob) kind = 'lob';
    else if (r < o.slice + o.lob + o.drop && Math.abs(b.z) < 12) kind = 'drop';
    if (smash) { kind = 'smash'; sh = { speed: o.power * 1.25, top: 0.1, clear: 0.15 }; tx = away * 2.8; tz = 8; }
    else if (kind === 'top') sh = { speed: (volley ? o.power * 0.78 : o.power * (0.92 + this.rng() * 0.16) * (bold ? 1.06 : 1)) * (1 - 0.28 * stretch), top: volley ? 0 : 0.5, clear: 0.35 };
    else if (kind === 'slice') sh = { speed: 17, top: -0.55, clear: 0.22 };
    else if (kind === 'lob') { sh = { angle: 50, top: 0.2 }; tz = 10; }
    else { sh = { angle: 27, top: -0.7 }; tz = 2.8; }
    if (volley && kind === 'top') kind = 'volley';
    if (flub) { if (this.rng() < 0.45) sh.dump = 1.6 + this.rng() * 2; else tz += 3.2 + this.rng() * 2; }
    q.rush = Math.abs(b.z) < 9 && this.rng() < 0.25 + o.net;
    this.strike(1, kind, tx, tz, { ...c, ...sh });
  }

  // ---- movement -----------------------------------------------------------------------------------------------
  push(q, vx, vz, acc, dt) {
    const dx = vx - q.vx, dz = vz - q.vz, d = Math.hypot(dx, dz), m = acc * dt;
    if (d > m) { q.vx += dx / d * m; q.vz += dz / d * m; } else { q.vx = vx; q.vz = vz; }
    q.x += q.vx * dt; q.z += q.vz * dt;
  }
  walk(q, to, spd, dt) {
    const dx = to.x - q.x, dz = to.z - q.z, d = Math.hypot(dx, dz), v = Math.min(spd, d * 7);
    if (d < 0.02) this.push(q, 0, 0, 40, dt); else this.push(q, dx / d * v, dz / d * v, 30, dt);
  }

  // ---- one tick -----------------------------------------------------------------------------------------------
  step(inp, dt = DT) {
    this.t += dt;
    for (const q of this.p) if (q.swing && (q.swing.t += dt) > 0.75) q.swing = null;
    for (const x of this.extras) { x.cool -= dt; if (x.swing && (x.swing.t += dt) > 0.75) x.swing = null; }
    this.stepNear(inp, dt);
    if (!this.practice || this.machine == null) this.stepFar(dt);
    const b = this.ball;
    if (this.phase === 'ready') {
      this.holdBall(this.p[this.score.server]);
      if (!this.hold) this.timer -= dt;
      const s = this.p[this.score.server];
      if (this.timer <= 0 && Math.hypot(s.x - s.home.x, s.z - s.home.z) < 0.3) {
        this.phase = 'serve'; this.serveAt = this.t + 0.8 + this.rng() * 0.5; this.emit('serve', { i: this.score.server, second: this.second });
      }
    } else if (this.phase === 'dead' && !this.practice) {
      this.fly(dt, true);
      if (!this.hold) this.timer -= dt;
      if (this.timer <= 0) this.next();
    } else if (this.phase === 'toss') {
      b.vy -= 9.81 * dt; b.y += b.vy * dt;
      if (b.y < 1.2) { this.phase = 'serve'; this.p[this.score.server].mood = 'ready'; this.serveAt = this.t + 1; }
    } else if (this.phase === 'rally' || (this.practice && this.phase === 'dead')) this.fly(dt, this.phase === 'dead');
    else if (this.phase === 'over') this.fly(dt, true);
  }
  fly(dt, dead) {
    const b = this.ball, e = stepBall(b, this.surf, dt);
    if (dead && b.vy === 0) { b.vx *= 1 - 1.2 * dt; b.vz *= 1 - 1.2 * dt; }
    if (e === 'bounce' && Math.abs(b.vy) + Math.hypot(b.vx, b.vz) > 0.8) this.emit('bounce', { x: b.x, z: b.z, v: Math.hypot(b.vx, b.vz), vy: b.vy, dead });
    if (e === 'net' || e === 'cord') this.emit(e, { x: b.x, y: b.y });
    if (dead) return;
    if (e === 'cord') { this.track(); if (this.strokes === 1) this.letCord = true; }
    if (e === 'bounce') this.onBounce(b);
    if (this.phase === 'rally' && this.last === 0 && this.multiply) this.checkExtras();
    if (this.phase === 'rally' && (Math.abs(b.z) > 24 || Math.abs(b.x) > 14)) this.endPoint(this.bounces ? this.last : 1 - this.last, this.bounces ? 'winner' : 'out');
  }
  checkExtras() {
    const b = this.ball;
    if (this.strokes === 1 && this.bounces === 0) return;
    for (let k = 0; k < this.extras.length; k++) {
      const x = this.extras[k];
      if (x.cool > 0 || b.z > -1 || b.y > 2.3) continue;
      if (Math.hypot(b.x - x.x, b.z - x.z) < 1.0) {
        x.swing = { kind: 'top', t: 0, right: b.x <= x.x, y: b.y }; x.cool = 1.2;
        this.farShot(this.p[1], k + 1); return;
      }
    }
  }
  onBounce(b) {
    const h = this.last, hs = this.p[h].s;
    if (this.practice && this.onPracticeBounce) { this.bounces++; this.onPracticeBounce(b, this.bounces, h); return; }
    if (this.bounces === 0) {
      if (this.strokes === 1) {
        const ok = inBox(b.x, b.z, -hs, this.boxX);
        if (ok && this.letCord) { this.phase = 'dead'; this.timer = 1.3; this.emit('let'); this.next = () => this.startPoint(this.second); return; }
        if (!ok) { this.fault(b.z * hs > 0 ? 'net' : 'out'); return; }
      } else if (!inCourt(b.x, b.z, -hs)) { this.endPoint(1 - h, b.z * hs > 0 ? 'net' : 'out'); return; }
      this.bounces = 1; this.emit('in', { x: b.x, z: b.z });
    } else {
      this.bounces++;
      this.endPoint(h, this.strokes === 1 ? 'ace' : 'winner');
    }
  }
}
