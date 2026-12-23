// The rules of every small game, with no pictures in them, so that they can be tested.
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, hyp = Math.hypot;
export const PLAYERS = ['Pauline', 'Callum', 'Ruth', 'Gordon', 'Sofia', 'Amir']; // Numbers One to Six
export const ORDERS = { all: ['Pauline', 'Callum', 'Ruth', 'Gordon', 'Sofia'], race: ['Pauline', 'Callum', 'Ruth'], rings: ['Sofia', 'Callum', 'Pauline', 'Ruth'], hammer: ['Ruth', 'Sofia', 'Callum', 'Pauline'] };
// Who comes last. Constance has already decided, and if you save that one, it goes to the next.
export const doomed = (round, alive) => ORDERS[round].filter(p => alive.includes(p));
export const loser = (round, alive, helped) => doomed(round, alive).find(p => p !== helped);
// Who each of them has bet on to die. Constance is never wrong. Hugo waits, and copies you.
export function wagers(round, alive) { if (round === 'glass') return { ashby: 'Joel', marlow: 'Nina', hale: 'Pete', quill: 'Joel', hugo: null }; const [a, b = a] = doomed(round, alive); return { ashby: a, marlow: round === 'rings' ? b : a, hale: alive.includes('Callum') ? 'Callum' : b, quill: a, hugo: null }; }
export const STAKE = 2, HELP = 3, COVER = 3, PAY = { dies: 6, lives: 2 };
export const settle = (bet, dead) => (bet.on === dead) === (bet.kind === 'dies') ? PAY[bet.kind] : -STAKE;

// ---- reading faces: one thing happens at a time, and you have to be looking at it, or not
export const FIVE = ['ashby', 'hugo', 'marlow', 'hale', 'quill'], HOLD = { ashby: 1.9, hugo: 1.9, marlow: 2.0, hale: 1.9, quill: 2.0 };
export class Read {
  constructor({ looks = 3, ease = 0, slow = 1, rnd = Math.random, teach = false } = {}) {
    this.t = 0; this.caught = []; this.strikes = 0; this.i = -1; this.s = 'gap'; this.left = teach ? 0.6 : 1.4; this.k = 0; this.held = 0; this.bad = 0; this.k0 = (1 + ease * 0.2) / slow; const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    let q = mix(FIVE).map(id => ({ id, type: 'habit' })); q.push({ id: 'ashby', type: 'habit', again: 1 }, ...mix(FIVE.filter(i => i !== 'ashby')).slice(0, 2).map(id => ({ id, type: 'habit', again: 1 }))); const L = mix(FIVE).slice(0, looks).map(id => ({ id, type: 'look' })); L.forEach((l, i) => q.splice(2 + i * 3, 0, l)); this.q = q; this.rnd = rnd;
  }
  get now() { return this.s === 'gap' || this.s === 'over' ? null : this.q[this.i]; }
  // gaze: whose face you are looking at, 'plate', or null. Says what just happened, if anything did
  update(dt, gaze) {
    this.t += dt; if (this.s === 'over') return null; this.left -= dt; const e = this.q[this.i];
    if (this.s === 'gap') { if (this.left > 0) return null; do this.i++; while (this.q[this.i]?.again && this.caught.includes(this.q[this.i].id)); const n = this.q[this.i]; if (!n) { this.s = 'over'; return { type: 'over' }; } this.held = this.bad = 0; this.s = n.type === 'look' ? 'turn' : 'habit'; this.left = this.span = n.type === 'look' ? 0.95 * this.k0 : HOLD[n.id] * this.k0; return { type: this.s, id: n.id }; }
    this.k = 1 - clamp(this.left / this.span);
    if (this.s === 'habit') { if (gaze === e.id) { this.held += dt; if (this.held >= 0.16) { this.gap(); this.caught.push(e.id); return { type: 'caught', id: e.id }; } } if (this.left <= 0) { this.gap(); return { type: 'missed', id: e.id }; } }
    else if (this.s === 'turn') { if (this.left <= 0) { this.s = 'stare'; this.left = this.span = 1.5; this.k = 0; return { type: 'stare', id: e.id }; } }
    else if (this.s === 'stare') { if (gaze !== 'plate') { this.bad += dt; if (this.bad > 0.3 * this.k0) { this.strikes++; this.gap(1); return { type: 'strike', id: e.id }; } } if (this.left <= 0) { this.gap(); return { type: 'safe', id: e.id }; } }
    return null;
  }
  gap(x = 0) { this.s = 'gap'; this.left = 0.55 + this.rnd() * 0.5 + x; }
}
// ---- keeping something in the middle: a smile, a needle, a gun. Something is always pulling it away
export class Steady {
  constructor({ need = 5, slack = 1.6, lo = -0.3, hi = 0.3, pull = 1, bias = 0, ease = 0, rnd = Math.random } = {}) { Object.assign(this, { need, lo, hi, rnd, bias }); this.slack = slack + ease * 0.7; this.pull = pull * (1 - Math.min(0.5, ease * 0.14)); this.x = (lo + hi) / 2; this.v = 0; this.t = this.good = this.bad = 0; this.jerk = 0; this.next = 0.9; this.w = undefined; }
  update(dt, hand) {
    if (this.w !== undefined) return null; this.t += dt; this.next -= dt; if (this.next <= 0) { this.jerk = (this.rnd() < 0.5 - this.bias * 0.3 ? 1 : -1) * (0.5 + this.rnd() * 0.5); this.next = 0.7 + this.rnd() * 0.7; } this.jerk *= Math.exp(-dt * 2.2);
    const f = (this.bias + this.jerk * 1.25 + Math.sin(this.t * 1.9) * 0.3) * this.pull; this.v += ((f + clamp(hand, -1, 1) * 1.7) - this.v) * (1 - Math.exp(-dt * 9)); this.x = clamp(this.x + this.v * dt, -1, 1); this.ok = this.x > this.lo && this.x < this.hi;
    if (this.ok) this.good += dt; else this.bad += dt; if (this.good >= this.need) { this.w = 0; return { type: 'won' }; } if (this.bad >= this.slack) { this.w = 1; return { type: 'lost' }; } return null;
  }
}
// ---- a photo that you must not be seen taking. p is where your phone is. Low down, it is hidden
export const HIDE = -0.62;
export class Snap {
  constructor({ at = [0, 0], r = 0.24, need = 2.4, steps = 2, ease = 0, move = false, rnd = Math.random } = {}) { Object.assign(this, { r, need, rnd, move }); this.at = { x: at[0], y: at[1] }; this.home = { ...this.at }; this.k = 0; this.t = 0; this.s = 'clear'; this.wait = 1 + rnd() * 0.4; this.n = steps; this.strikes = 0; this.bad = 0; this.ease = ease; }
  update(dt, p) {
    if (this.w !== undefined) return null; this.t += dt; if (this.move) { this.at.x = this.home.x + Math.sin(this.t * 0.9) * 0.5; this.at.y = this.home.y + Math.sin(this.t * 1.37 + 1) * 0.3; } const down = p.y < HIDE; this.on = !down && hyp(p.x - this.at.x, p.y - this.at.y) < this.r;
    if (this.n > 0) { this.wait -= dt; if (this.wait <= 0) { if (this.s === 'clear') { this.s = 'steps'; this.wait = 1.05 + this.ease * 0.25; return { type: 'steps' }; } if (this.s === 'steps') { this.s = 'look'; this.wait = 1.3; this.bad = 0; return { type: 'look' }; } this.s = 'clear'; this.n--; this.wait = 1.1 + this.rnd() * 0.6; return { type: 'clear' }; } }
    if (this.s === 'look' && !down) { this.bad += dt; if (this.bad > 0.25) { this.strikes++; this.s = 'clear'; this.n--; this.wait = 1.4; this.k = Math.max(0, this.k - this.need * 0.35); return { type: 'strike' }; } }
    if (this.on) this.k += dt; if (this.k >= this.need) { this.w = 0; return { type: 'won' }; } return null;
  }
}
// ---- an egg, on a spoon. Going faster makes it harder to keep it there
export const TRACK = 20;
export class Egg {
  constructor({ rivals = [15.5, 17.5], jump = null, wobble = 1, rnd = Math.random } = {}) { this.x = 0; this.e = 0; this.v = 0; this.sp = 0; this.t = 0; this.down = 0; this.drops = 0; this.rnd = rnd; this.jump = jump; this.wobble = wobble; this.gust = 0; this.next = 0.8; this.rivals = rivals.map(T => ({ T, x: 0 })); }
  update(dt, hand) { // hand: x tips the spoon, y (up) is how fast you go
    if (this.over) return null; this.t += dt; for (const r of this.rivals) r.x = TRACK * clamp(this.t / r.T);
    if (this.down > 0) { this.down -= dt; this.sp = 0; if (this.down <= 0) { this.e = 0; this.v = 0; return { type: 'up' }; } return null; }
    const want = 0.5 + clamp(hand.y * 0.5 + 0.5) * 1.55; this.sp += (want - this.sp) * (1 - Math.exp(-dt * 4)); this.x += this.sp * dt; this.next -= dt; if (this.next <= 0) { this.gust = (this.rnd() - 0.5) * 2; this.next = 0.45 + this.rnd() * 0.6; } this.gust *= Math.exp(-dt * 1.4);
    this.v += (this.e * 2.1 + this.gust * this.sp * 2.3 * this.wobble + clamp(hand.x, -1, 1) * 5.2) * dt; this.v *= Math.exp(-dt * 2.3); this.e += this.v * dt;
    if (this.jump != null && this.x >= this.jump) { this.jump = null; this.down = 99; this.drops++; this.pulled = true; return { type: 'jumped' }; }
    if (Math.abs(this.e) > 1) { this.down = 1.5; this.drops++; this.x = Math.max(0, this.x - 0.3); return { type: 'dropped' }; } if (this.x >= TRACK) { this.over = true; return { type: 'line', place: 1 + this.rivals.filter(r => r.x >= TRACK).length }; } return null;
  }
}
