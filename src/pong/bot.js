// Plays the near side: tests, balancing, and the tape on the title.
export class Bot {
  constructor({ rng = Math.random, skill = 0.7, wild = 1 } = {}) { Object.assign(this, { rng, skill, wild }); }
  input(m) {
    const q = m.p[0], o = { mx: 0, mz: 0, tx: null, fx: 0, pressed: null, held: null };
    if (m.phase === 'serve' && m.score.server === 0) { if (!this.sv) this.sv = m.t + 0.3; if (m.t > this.sv) { o.pressed = 'drive'; this.sv = 0; } return o; }
    if (m.phase === 'toss') { o.mx = this.ax || 0; return o; } if (m.phase !== 'rally' || !q.plan) { if (m.phase === 'rally' && Math.abs(q.x) > 0.1) o.mx = -Math.sign(q.x) * 0.6; this.n = -1; return o; }
    if (this.n !== m.strokes) { this.n = m.strokes; this.at = 0.035 + (this.rng() + this.rng() + this.rng() - 1.5) * 0.3 * (1.15 - this.skill); this.ax = this.wild ? [-1, 0, 1][this.rng() * 3 | 0] : 0; this.kind = this.rng() < 0.15 * this.wild ? 'chop' : 'drive'; this.seen = m.t + 0.22 - this.skill * 0.08; }
    if (q.armed) { o.mx = this.ax; o.held = q.armed; return o; } const d = q.plan.x - q.x; if (m.t > this.seen && Math.abs(d) > 0.06) o.mx = Math.sign(d); if (q.eta <= this.at) { o.pressed = this.kind; } return o;
  }
}
