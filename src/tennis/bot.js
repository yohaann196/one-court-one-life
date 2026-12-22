// Plays the near end through the same inputs a person has. Used by tests, tapes and the title screen.
export class Bot {
  constructor(o = {}) { this.rng = o.rng || Math.random; this.skill = o.skill ?? 0.6; this.held = null; this.aim = [0, 0]; }
  // a person needs a moment to read the shot, and does not run to exactly the right place
  lag(m) {
    if (this.lagFor !== m.strokes) { this.lagFor = m.strokes; this.lagV = 0.5 - 0.28 * this.skill + this.rng() * 0.15; this.off = (this.rng() - 0.5) * (1.6 - this.skill); }
    return this.lagV;
  }
  input(m) {
    const q = m.p[0], out = { mx: 0, mz: 0, held: this.held, pressed: null, released: null };
    if (m.phase === 'serve' && m.score.server === 0) {
      if (m.t > (this.next || 0)) { out.pressed = 'top'; this.next = m.t + 0.3; this.aim = [Math.sign(this.rng() - 0.5), 0]; }
      return out;
    }
    if (m.phase === 'toss' && m.score.server === 0) {
      if (m.ball.vy < 0 && m.ball.y < 2.78 + (this.rng() - 0.3) * 0.4 * (1 - this.skill)) { out.pressed = m.second ? 'slice' : 'top'; out.mx = this.aim[0]; this.next = m.t + 1; }
      return out;
    }
    if (m.phase !== 'rally') { this.held = null; return out; }
    if (m.last === 1 && q.plan && m.t - m.pathT < this.lag(m)) return out;
    if (m.last === 1 && q.plan) {
      const f = m.path?.first;
      if (f && m.strokes > 1 && (Math.abs(f.x) > 4.4 || Math.abs(f.z) > 12.2)) return out;
      if (this.held && !q.armed) this.held = null;
      if (!this.held && q.eta < 0.35 + 0.45 * this.skill) {
        const r = this.rng();
        this.held = out.pressed = r < 0.78 ? 'top' : r < 0.92 ? 'slice' : r < 0.97 ? 'lob' : 'drop';
        this.aim = [this.rng() < 0.35 ? 0 : (m.p[1].x > 0 ? -1 : 1) * (this.rng() < 0.45 + 0.35 * this.skill ? 1 : -1), 0];
        this.rel = this.rng() < this.skill * 0.6 ? 0.08 : -1;
      }
      if (this.held) { [out.mx, out.mz] = this.aim; if (q.eta < this.rel && q.relT < 0) out.released = this.held; }
      else {
        const dx = q.plan.x - q.x - Math.sign(q.plan.x - q.x) * 0.6 + this.off, dz = q.plan.z + 0.3 - q.z;
        out.mx = Math.abs(dx) > 0.2 ? Math.sign(dx) : 0; out.mz = Math.abs(dz) > 0.2 ? Math.sign(dz) : 0;
      }
    } else {
      this.held = null;
      const dx = -q.x, dz = 12.4 - q.z;
      out.mx = Math.abs(dx) > 0.4 ? Math.sign(dx) : 0; out.mz = Math.abs(dz) > 0.4 ? Math.sign(dz) : 0;
    }
    return out;
  }
}
