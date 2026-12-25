// The rules of every game, with no pictures in them, so that they can be tested.
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const PLAYERS = ['Pauline', 'Callum', 'Ruth', 'Gordon', 'Sofia', 'Amir']; // Numbers One to Six
export const ORDERS = { all: ['Pauline', 'Callum', 'Ruth', 'Gordon', 'Sofia'], race: ['Pauline', 'Callum', 'Ruth'], rings: ['Sofia', 'Callum', 'Pauline', 'Ruth'], hammer: ['Ruth', 'Sofia', 'Callum', 'Pauline'] };
// Who comes last. Constance has already decided, and if you save that one, it goes to the next
export const doomed = (round, alive) => ORDERS[round].filter(p => alive.includes(p));
export const loser = (round, alive, saved) => doomed(round, alive).find(p => p !== saved);

// ---- the taxi. One thing in the road at a time, and you have to be on the other side of it ----
export const LANE = 1.6, EDGE = 2.55, WALL = 2.95, CLOSE = { coming: 38, slow: 13, still: 24 }; // CLOSE: how fast you are coming up behind it
export class Drive {
  constructor({ len = 45, gap = [1.6, 2.3], lives = 3, ease = 0, first = 4, rnd = Math.random } = {}) { Object.assign(this, { len, gap: gap.map(g => g * (1 + ease * 0.12)), lives: lives + (ease > 0 ? 1 : 0), rnd }); this.x = -LANE; this.lean = 0; this.p = 0; this.speed = 1; this.hits = 0; this.safe = 0; this.cars = []; this.next = first; this.side = 1; this.n = 0; }
  get k() { return clamp(this.p / this.len); }
  update(dt, hand) { // hand: x steers, y (up) goes faster
    if (this.over) return null; const want = 1 + clamp(hand.y, -1, 1) * 0.28, off = Math.abs(this.x) > EDGE; this.speed += (want * (off ? 0.8 : 1) - this.speed) * (1 - Math.exp(-dt * 1.8)); this.p += dt * this.speed; this.safe -= dt; this.off = off;
    this.lean += (clamp(hand.x, -1, 1) - this.lean) * (1 - Math.exp(-dt * 9)); this.x = clamp(this.x + this.lean * 5.4 * dt, -WALL, WALL);
    while (this.next < this.p + 8 && this.next < this.len + 1) { const left = this.rnd() < (this.side > 0 ? 0.68 : 0.32), kind = !left ? (this.rnd() < 0.82 ? 'coming' : 'still') : this.rnd() < 0.62 ? 'slow' : 'still'; this.side = left ? -1 : 1; this.cars.push({ at: this.next, kind, x: this.side * LANE, id: this.n++ }); this.next += this.gap[0] + this.rnd() * (this.gap[1] - this.gap[0]); }
    let ev = null; for (const c of this.cars) { const was = c.z; c.z = (c.at - this.p) * CLOSE[c.kind]; const d = Math.abs(c.x - this.x); if (was > 0 && c.z <= 0 && !c.hit && d < 2.5) ev = { type: 'near', c }; if (!c.hit && this.safe <= 0 && Math.abs(c.z) < 2.5 && d < 1.72) { c.hit = true; this.hits++; this.safe = 1.5; this.speed = 0.45; ev = { type: 'hit', c }; if (this.hits >= this.lives) { this.over = 'crash'; return { type: 'crash', c }; } } }
    this.cars = this.cars.filter(c => c.z > -14); if (this.p >= this.len) { this.over = 'there'; return { type: 'there' }; } return ev;
  }
}

// ---- plates. They go up, and you have to shoot them before they come down ----
export class Plates {
  constructor({ n = 18, ease = 0, rnd = Math.random } = {}) { Object.assign(this, { n, ease, rnd }); this.t = 0; this.up = []; this.thrown = 0; this.got = 0; this.shots = 0; this.next = 1.2; }
  update(dt) {
    this.t += dt; this.next -= dt; let ev = null; if (this.next <= 0 && this.thrown < this.n) {
      const k = this.thrown / this.n, two = k > 0.4 && this.rnd() < 0.45 ? 2 : 1, s = this.rnd() < 0.5 ? -1 : 1; for (let i = 0; i < two && this.thrown < this.n; i++) { const d = i ? -s : s, z = -6.5 - this.rnd() * 2.5; this.up.push({ x: d * (3.6 + this.rnd()), y: 0.6, z, vx: -d * (1.7 + this.rnd() * 1.3), vy: 6.3 + this.rnd() * 1.1, r: 0, id: this.thrown++ }); } this.next = 1.75 - k * 0.75 + this.ease * 0.1; ev = { type: 'throw', n: this.thrown }; }
    for (const p of this.up) { p.vy -= 5 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 7; if (p.y < -0.4 && !p.gone) { p.gone = true; ev = { type: 'miss', p }; } } this.up = this.up.filter(p => !p.gone); if (this.thrown >= this.n && !this.up.length) { this.over = true; return { type: 'over' }; } return ev;
  }
  // from: where your eye is. dir: where the gun is pointing (length 1). Says which plate you hit, if any
  aim(from, dir) { let best = null, m = 1; for (const p of this.up) { const d = [p.x - from[0], p.y - from[1], p.z - from[2]], L = Math.hypot(...d), a = Math.acos(clamp((d[0] * dir[0] + d[1] * dir[1] + d[2] * dir[2]) / L, -1, 1)) / (0.05 + this.ease * 0.006); if (a < m) { m = a; best = p; } } return best; }
  shoot(from, dir) { this.shots++; const p = this.aim(from, dir); if (p) { p.gone = true; this.up = this.up.filter(q => q !== p); this.got++; } return p; }
}

// ---- an egg, on a spoon. Going faster makes it harder to keep it there ----
export const TRACK = 20;
const others = (rivals, k) => { for (const r of rivals) r.x = k.len * clamp(k.t / r.T) ** (r.p || 1); };
export class Egg {
  constructor({ rivals = [15.5, 17.5], len = TRACK, jump = null, tugs = [], wobble = 1, rnd = Math.random } = {}) { Object.assign(this, { len, rnd, jump, wobble }); this.tugs = [...tugs]; this.x = 0; this.e = 0; this.v = 0; this.sp = 0; this.t = 0; this.down = 0; this.drops = 0; this.gust = 0; this.next = 0.8; this.pull = 0; this.rivals = rivals.map((T, i) => ({ T, x: 0, p: i ? 0.84 : 1 })); }
  update(dt, hand) { // hand: x tips the spoon, y (up) is how fast you go
    if (this.over) return null; this.t += dt; others(this.rivals, this); if (this.rivals.length && this.rivals.every(r => r.x >= this.len) && this.jump == null) { this.over = true; return { type: 'line', place: this.rivals.length + 1 }; }
    if (this.down > 0) { this.down -= dt; this.sp = 0; if (this.down <= 0) { this.e = 0; this.v = 0; return { type: 'up' }; } return null; }
    const want = 0.5 + clamp(hand.y * 0.5 + 0.5) * 1.75; this.sp += (want - this.sp) * (1 - Math.exp(-dt * 4)); this.x += this.sp * dt; this.next -= dt; if (this.next <= 0) { this.gust = (this.rnd() - 0.5) * 2; this.next = 0.45 + this.rnd() * 0.6; } this.gust *= Math.exp(-dt * 1.4); let ev = null;
    if (this.tugs.length && this.x > this.tugs[0]) { this.tugs.shift(); this.pull = this.rnd() < 0.5 ? -1 : 1; ev = { type: 'tug', side: this.pull }; } this.pull *= Math.exp(-dt * 2.6);
    this.v += (this.e * 2.1 + this.gust * this.sp * 2.3 * this.wobble + this.pull * 3.4 * this.wobble + clamp(hand.x, -1, 1) * 5.2) * dt; this.v *= Math.exp(-dt * 2.3); this.e += this.v * dt;
    if (this.jump != null && this.x >= this.jump) { this.jump = null; this.down = 99; this.drops++; this.pulled = true; return { type: 'jumped' }; }
    if (Math.abs(this.e) > 1) { this.down = 1.5; this.drops++; this.x = Math.max(0, this.x - 0.3); return { type: 'dropped' }; } if (this.x >= this.len) { this.over = true; return { type: 'line', place: 1 + this.rivals.filter(r => r.x >= this.len).length }; } return ev;
  }
}

// ---- a sack. You have to jump again just as you land ----
export const AIR = 0.62;
export class Hop {
  constructor({ rivals = [19, 27], len = 30, tugs = [], ease = 0 } = {}) { Object.assign(this, { len }); this.win = 0.12 + ease * 0.02; this.tugs = [...tugs]; this.x = 0; this.t = 0; this.s = 'ready'; this.a = 0; this.chain = 0; this.falls = 0; this.rivals = rivals.map(T => ({ T, x: 0 })); }
  get far() { return 0.62 + this.chain * 0.17; }
  jump(late = 0) { this.s = 'air'; this.a = late; this.from = this.x; this.d = this.far; this.next = false; return { type: 'hop', chain: this.chain }; }
  // press: you have only just pressed
  update(dt, press) {
    if (this.over) return null; this.t += dt; others(this.rivals, this); if (this.rivals.length && this.rivals.every(r => r.x >= this.len)) { this.over = true; return { type: 'line', place: this.rivals.length + 1 }; }
    if (this.s === 'down') { this.a -= dt; if (this.a <= 0) { this.s = 'ready'; this.a = 0; return { type: 'up' }; } return null; }
    if (this.s === 'ready') { this.idle = (this.idle || 0) + dt; if (press) { this.idle = 0; return this.jump(); } return null; }
    this.a += dt; const left = AIR - this.a; this.x = this.from + this.d * clamp(this.a / AIR); let ev = null;
    if (press && !this.next) { if (left > this.win) { this.s = 'down'; this.a = 0.75; this.chain = 0; this.falls++; return { type: 'fell' }; } this.next = true; }
    if (left <= 0 && !this.landed) { this.landed = true; ev = { type: 'land' }; if (this.tugs.length && this.x > this.tugs[0]) { this.tugs.shift(); this.landed = false; this.s = 'down'; this.a = 0.6; this.chain = 0; return { type: 'tug' }; } }
    if (this.x >= this.len) { this.over = true; return { type: 'line', place: 1 + this.rivals.filter(r => r.x >= this.len).length }; }
    if (this.landed && this.next) { this.landed = false; this.chain = Math.min(5, this.chain + 1); return this.jump(Math.max(0, -left)); } if (this.landed && left < -this.win) { this.landed = false; this.s = 'ready'; this.chain = 0; return { type: 'slow' }; } return ev;
  }
}

// ---- three rows of pegs, which don't stay still, and as many rings as you can throw ----
export const ROWS = [{ z: -4.05, pts: 1, amp: 0.7, w: 0.85 }, { z: -4.75, pts: 2, amp: 1.15, w: 1.15 }, { z: -5.45, pts: 3, amp: 1.55, w: 1.5 }], FLY = 0.55;
export class Toss {
  constructor({ time = 28, rivals = [16, 22, 26], ease = 0, bends = [[8, 12.5, 1], [17, 22, -1]] } = {}) { Object.assign(this, { time, ease, bends }); this.t = 0; this.pts = 0; this.wait = 0; this.air = []; this.thrown = 0; this.rivals = rivals.map(n => ({ n, x: 0 })); this.pegs = ROWS.map((r, i) => ({ ...r, i, x: 0 })); }
  get bend() { const b = this.bends.find(([a, z]) => this.t > a && this.t < z); return b ? b[2] * 0.34 : 0; }
  throw(p) { if (this.wait > 0 || this.over || this.t >= this.time) return null; this.wait = 0.5; const r = { x: p.x, z: p.z, t: 0, b: this.bend, id: this.thrown++ }; this.air.push(r); return r; }
  update(dt) {
    if (this.over) return null; this.t += dt; this.wait -= dt; for (const p of this.pegs) p.x = Math.sin(this.t * p.w + p.i * 2) * p.amp; this.rivals.forEach((r, i) => { r.x = Math.floor(r.n * clamp((this.t + Math.sin(this.t * 1.7 + i * 2)) / this.time)); }); let ev = null;
    for (const r of this.air) { r.t += dt; if (r.t >= FLY && !r.done) { r.done = true; r.x1 = r.x + r.b; const p = this.pegs.find(q => Math.abs(q.z - r.z) < 0.36 && Math.abs(q.x - r.x1) < 0.28 + this.ease * 0.025); if (p) { this.pts += p.pts; ev = { type: 'on', r, p }; } else ev = { type: 'off', r }; } } this.air = this.air.filter(r => !r.done);
    if (this.t >= this.time && !this.air.length) { this.over = true; for (const r of this.rivals) r.x = r.n; this.last = this.pts <= Math.min(...this.rivals.map(r => r.n)); return { type: 'over' }; } return ev;
  }
}

// ---- a hammer. Three swings, and a needle that you have to stop in the middle ----
export class Swing {
  constructor({ low = 195, ease = 0, box = false, rnd = Math.random } = {}) { Object.assign(this, { low: low - ease * 18, box, rnd }); this.ph = -1.5; this.n = 0; this.got = []; this.w = 2.5 - ease * 0.15; this.jolt = 1.6; this.lo = -0.17; this.hi = 0.17; this.x = -1; }
  get pts() { return this.got.reduce((a, b) => a + b, 0); }
  update(dt) { if (this.over) return null; let ev = null; this.jolt -= dt; if (!this.box && this.jolt <= 0) { this.jolt = 1.1 + this.rnd() * 1.1; this.ph += 0.55; ev = { type: 'jolt' }; } this.ph += dt * (this.w + this.n * 0.45) * (this.box ? 0.78 : 1); this.x = Math.sin(this.ph); this.ok = this.x > this.lo && this.x < this.hi; return ev; }
  hit() { const p = Math.round(clamp(1.08 - Math.abs(this.x) * 0.95) * 100); this.got.push(p); this.n++; if (this.n >= 3) { this.over = true; this.last = this.pts <= this.low; } return p; }
}

// ---- keeping something in the middle: a smile, or a gun. It goes where your hand goes, and something slowly pulls it away ----
const START = 1.2; // seconds before being outside counts against you
export class Steady {
  constructor({ need = 5, slack = 2.8, lo = -0.36, hi = 0.36, pull = 1, bias = 0, ease = 0, rnd = Math.random } = {}) { Object.assign(this, { need, lo, hi, rnd, bias }); this.slack = Math.min(slack + Math.min(4, ease) * 0.4, need * 0.85); this.pull = pull * (1 - Math.min(0.24, ease * 0.08)); this.x = (lo + hi) / 2; this.t = this.good = this.bad = this.off = this.to = 0; this.next = 0.5; this.way = rnd() < 0.5 - bias ? -1 : 1; this.w = undefined; }
  update(dt, hand) {
    if (this.w !== undefined) return null; this.t += dt; this.next -= dt; if (this.next <= 0) { this.to = this.way * (0.62 + this.rnd() * 0.18) * this.pull; this.way = this.rnd() < 0.75 ? -this.way : this.way; this.next = 1.9 + this.rnd() * 1.1; }
    this.off += (this.to - this.off) * (1 - Math.exp(-dt * 1.8)); this.x += (clamp(clamp(hand, -1, 1) + this.off, -1, 1) - this.x) * (1 - Math.exp(-dt * 12)); this.ok = this.x > this.lo && this.x < this.hi;
    if (this.ok) { this.good += dt; this.bad = Math.max(0, this.bad - dt * 0.4); } else if (this.t > START) this.bad += dt; if (this.good >= this.need) { this.w = 0; return { type: 'won' }; } if (this.bad >= this.slack) { this.w = 1; return { type: 'lost' }; } return null;
  }
}

// ---- a guard with a gun. He comes towards you, stops, aims, and shoots. Keep moving, or get behind something ----
export const SEE = 12;
export class Foe {
  constructor({ ease = 0, rnd = Math.random, speed = 2.1, quick = 1 } = {}) { Object.assign(this, { rnd, speed }); this.s = 'come'; this.t = 0; this.need = (1.25 + ease * 0.22) / quick; this.rest = 0.55 + ease * 0.15; this.wait = 0; }
  // sees: is there anything between you? d: how far away you are. fast: how quickly you are moving
  update(dt, { sees, d, fast = 0 }) {
    if (this.s === 'dead') return null; this.t += dt; if (this.s === 'come') { this.wait -= dt; if (sees && d < SEE && this.wait <= 0) { this.s = 'aim'; this.t = 0; return { type: 'aim' }; } return null; }
    if (this.s === 'aim') { if (!sees) { this.s = 'come'; this.wait = 0.25; return { type: 'lose' }; } if (this.t >= this.need) { this.s = 'rest'; this.t = 0; return { type: 'shot', hit: this.rnd() < clamp(1.05 - fast * 0.14 - Math.max(0, d - 5) * 0.05, 0.25, 0.95) }; } return null; }
    if (this.t > this.rest) { this.s = 'come'; this.wait = 0.35; } return null;
  }
  get k() { return this.s === 'aim' ? clamp(this.t / this.need) : 0; }
}
// Your gun: six shots, and then you have to load it
export class Gun {
  constructor() { this.n = 6; this.wait = 0; this.load = 0; }
  update(dt) { this.wait -= dt; if (this.load > 0) { this.load -= dt; if (this.load <= 0) { this.n = 6; return 'ready'; } } return null; }
  fire() { if (this.wait > 0 || this.load > 0) return false; this.wait = 0.34; this.n--; if (this.n <= 0) this.load = 1.15; return true; }
}

// ---- four of them want your phone. Push them away ----
export class Shove {
  constructor({ need = 26, ease = 0, who = ['Hugo', 'Ines', 'Margot', 'Constance'], rnd = Math.random } = {}) { Object.assign(this, { need, rnd, ease }); this.k = 0; this.t = 0; this.held = 0; this.wait = 0; this.foes = who.map((id, i) => ({ id, a: [0.62, 0.22, -0.62, -0.2][i], d: 3.4, s: 'wait', t: 0.8 + i * 1.5, v: { Hugo: 1.15, Ines: 1.35, Margot: 1, Constance: 0.62 }[id] || 1 })); }
  update(dt) {
    if (this.over) return null; this.t += dt; this.wait -= dt; let ev = null, n = 0; const up = 1.05 + this.k / this.need * 0.55 - this.ease * 0.09;
    for (const f of this.foes) { if (f.s === 'wait') { f.t -= dt; if (f.t <= 0) f.s = 'come'; } else if (f.s === 'come') { f.d = Math.max(0.78, f.d - f.v * up * dt); if (f.d <= 0.78) { f.s = 'grab'; ev = { type: 'grab', f }; } } else if (f.s === 'grab') n++; else if (f.s === 'back') { f.d = Math.min(3.4, f.d + 4.2 * dt); if (f.d >= f.to) { f.s = 'wait'; f.t = 0.35 + this.rnd() * 0.9; } } }
    if (n) { this.held += dt * n; if (this.held > 1.6 + this.ease * 0.4) { this.over = true; this.w = 1; return { type: 'lost' }; } } else { this.k += dt; this.held = Math.max(0, this.held - dt * 0.5); if (this.k >= this.need) { this.over = true; this.w = 0; return { type: 'won' }; } } return ev;
  }
  // a: where you are facing. The nearest one in front of you
  front(a) { return this.foes.filter(f => (f.s === 'come' || f.s === 'grab') && f.d < 1.5 && Math.abs(f.a - a) < 0.3).sort((p, q) => p.d - q.d)[0] || null; }
  push(a) { if (this.wait > 0) return null; const f = this.front(a); this.wait = f ? 0.24 : 0.4; if (f) { f.s = 'back'; f.to = 2.3 + this.rnd() * 1.1; } return f; }
}
