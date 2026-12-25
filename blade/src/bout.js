// The rules of a fight. No graphics in here, so that it can be tested.
// Everything is measured in metres on a sheet of glass in front of your eyes: x to the right, y up. Your sword's tip is always somewhere on it.
export const STEPS = 3; // how far either of you can be pushed before there is no bridge left
export const LINES = [[-0.42, 0.13], [0.42, 0.13], [-0.4, -0.22], [0.4, -0.22], [0, 0.215]]; // where they can swing
export const BLOCK = 0.15, STRIKE = 0.13, FAST = 0.75; // how close is close enough, and how fast is a swing
// wind: how long you see it coming. lunge: how long it takes to arrive. gap: the wait before it. open: how long they are off balance, at first and at the edge.
// vary: how much quicker or slower than usual a swing can be. They also speed up as the fight goes on, so it can't last for ever.
export const FOES = {
  Sam0: { wind: 1.15, lunge: 0.34, gap: [0.6, 0.9], open: [1.8, 2.4], combo: [1, 1], feint: 0, vary: 0 },
  Sam1: { wind: 0.8, lunge: 0.28, gap: [0.6, 1.1], open: [0.9, 1.7], combo: [1, 1], feint: 0, vary: 0 },
  Finn: { wind: 0.76, lunge: 0.26, gap: [0.45, 0.9], open: [1, 1.6], combo: [1, 2], feint: 0, vary: 0.15 },
  Grace: { wind: 0.6, lunge: 0.2, gap: [0.35, 0.8], open: [0.75, 1.4], combo: [1, 3], feint: 0, vary: 0.32 },
  Dev: { wind: 0.56, lunge: 0.19, gap: [0.3, 0.9], open: [0.6, 1.2], combo: [1, 3], feint: 0.1, vary: 0.36 },
  Layla: { wind: 0.56, lunge: 0.19, gap: [0.25, 0.7], open: [0.55, 1.1], combo: [1, 4], feint: 0.14, vary: 0.42 },
  Sam: { wind: 0.57, lunge: 0.19, gap: [0.25, 0.8], open: [0.55, 1.1], combo: [2, 4], feint: 0.18, vary: 0.45, clever: true },
  Guard: { wind: 0.6, lunge: 0.2, gap: [0.35, 0.5], open: [0.9, 0.9], combo: [1, 2], feint: 0, vary: 0.2 },
};
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), mix = (a, b, k) => a + (b - a) * k;

export class Bout {
  // A good hit makes them jump back. Only somebody at the very edge has nowhere to jump to, and that goes for you as well.
  // once: the first good hit is enough. ease: how many times you have lost this one. slow: from the options. steps: how much bridge there is
  constructor(foe, { ease = 0, slow = 1, steps = STEPS, rnd = Math.random, safe = false, once = false } = {}) {
    const F = FOES[foe], k = (1 + 0.14 * Math.min(8, ease)) / slow; this.F = { ...F, wind: F.wind * k, lunge: F.lunge * Math.sqrt(k), open: F.open.map(o => o * k), feint: F.feint * (ease > 1 ? 0.5 : 1) };
    this.rnd = rnd; this.steps = steps; this.safe = safe; this.once = once; this.pos = 0; this.s = 'guard'; this.t = 0; this.d = 0.9; this.a = { x: 0, y: 0 }; this.mark = { x: 0, y: -0.2 }; this.left = 0; this.last = -1; this.p = null; this.v = 0; this.hold = false; this.blocks = 0; this.hits = 0; this.n = 0;
  }
  go(s, d) { this.s = s; this.t = 0; this.d = d; }
  get k() { return Math.min(1, this.t / this.d); }
  between([a, b]) { return a + (b - a) * this.rnd(); }
  line(p) { // Somewhere other than last time. The clever ones look at where your sword is, and go for the other side.
    let L = LINES.map((l, i) => ({ x: l[0], y: l[1], i })).filter(l => l.i !== this.last); if (this.F.clever && this.rnd() < 0.7) L = L.sort((a, b) => far(b, p) - far(a, p)).slice(0, 2); const l = L[Math.min(L.length - 1, this.rnd() * L.length | 0)]; this.last = l.i; return { x: l.x, y: l.y };
  }
  wind(p, quick = 1) { this.a = this.line(p); this.tricky = this.rnd() < this.F.feint; this.n++; this.go('wind', this.F.wind * quick * (1 + this.F.vary * (this.rnd() * 2 - 1)) * Math.max(0.75, 1 - this.F.vary * 0.02 * this.n)); }
  // One frame. p: where your sword is. aim: where on their body you could hit them. Returns what happened, if anything did
  update(dt, p, aim) {
    const q = this.p || p; this.v = mix(this.v, far(p, q) / Math.max(dt, 1e-3), 0.55); this.p = { x: p.x, y: p.y }; if (aim) this.mark = aim; if (this.hold || this.s === 'over') return null; this.t += dt; const done = this.t >= this.d;
    if (this.s === 'guard') { if (done) { this.left = Math.round(this.between(this.F.combo)) - 1; this.wind(p); return { type: 'wind' }; } }
    else if (this.s === 'wind') { if (this.tricky && this.k > 0.5) { this.tricky = false; this.a = this.line(p); this.t = this.d * 0.12; return { type: 'feint' }; } if (done) { this.go('lunge', this.F.lunge); return { type: 'lunge' }; } }
    else if (this.s === 'lunge') {
      if (this.k > 0.45 && far(p, this.a) < BLOCK) { this.blocks++; if (this.left > 0) { this.left--; const was = this.a; this.wind(p, 0.82); return { type: 'block', at: was, more: true }; } this.armed = far(p, this.mark) > STRIKE * 1.15; this.go('open', mix(...this.F.open, Math.max(0, this.pos) / this.steps)); return { type: 'block', at: this.a, more: false }; }
      if (done) { this.hits++; this.left = 0; this.pos = this.safe ? Math.max(1 - this.steps, this.pos - 1) : this.pos - 1; if (this.pos <= -this.steps) { this.s = 'over'; this.w = 1; return { type: 'killed', at: this.a }; } this.go('recover', 0.75); return { type: 'hit', at: this.a }; }
    } else if (this.s === 'open') {
      const d = this.miss(q, p); if (d > STRIKE * 1.15) this.armed = true; if (this.armed && d < STRIKE && this.v > FAST) { if (this.once || this.pos >= this.steps) { this.s = 'over'; this.w = 0; return { type: 'strike', at: this.mark }; } this.pos++; this.go('recover', 0.6); return { type: 'push', at: { ...this.mark } }; } if (done) { this.go('guard', this.between(this.F.gap)); return { type: 'closed' }; }
    } else if (this.s === 'recover' && done) this.go('guard', this.between(this.F.gap));
    return null;
  }
  // How near the swing from q to p came to the mark. Fast swings cross it between two frames.
  miss(q, p) { const m = this.mark, dx = p.x - q.x, dy = p.y - q.y, l = dx * dx + dy * dy, k = l ? Math.max(0, Math.min(1, ((m.x - q.x) * dx + (m.y - q.y) * dy) / l)) : 0; return far({ x: q.x + dx * k, y: q.y + dy * k }, m); }
}
