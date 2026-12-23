// A hand for the near side: tests, balancing, and the recording. It moves the bat about, like anybody.
import { BAT } from './match.js';
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export class Bot {
  constructor({ rng = Math.random, skill = 0.7, wild = 1 } = {}) { Object.assign(this, { rng, skill, wild, x: 0, z: BAT.REST, n: -9, t: 0 }); }
  g() { return this.rng() + this.rng() + this.rng() - 1.5; }
  input(m) {
    const dt = this.t ? clamp(m.t - this.t, 0, 0.05) : 0; this.t = m.t; const mv = (x, z, v) => { const dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz), s = Math.min(d, v * dt); if (d) { this.x += dx / d * s; this.z += dz / d * s; } }, out = () => ({ tx: this.x, tz: this.z });
    const swing = () => { this.x += this.l * dt; this.z = Math.max(BAT.Z0, this.z - this.f * dt); }, pick = () => { const r = this.rng(), w = this.wild, a = this.skill; this.f = r < 0.12 * w ? 0.1 : 1.4 + this.rng() * (1 + 1.6 * a) * (0.3 + 0.7 * w); this.l = this.rng() < 0.7 * w ? (this.rng() < 0.5 ? -1 : 1) * (1 + this.rng() * 2.4 * a) : 0; this.l += this.g() * 1.1 * (1.1 - a); this.f += this.g() * 1.6 * (1.1 - a); };
    if (this.peace && m.away) { mv(0, 2.15, 1.6); return out(); } // put it down
    if (m.phase === 'serve' && m.score.server === 0) { if (!this.sv) { this.sv = m.t + 0.5; pick(); this.f = 2; this.l *= 0.6; } if (m.t > this.sv) swing(); else mv(-this.l * 0.12, 1.95, 2.5); return out(); } this.sv = 0;
    if (m.phase !== 'rally' || m.last !== 1) { mv(0, 1.85, 2.6); this.n = -9; return out(); }
    if (this.n !== m.strokes) { this.n = m.strokes; pick(); this.seen = m.t + 0.26 - this.skill * 0.12 + this.rng() * 0.06; this.ex = this.g() * 0.3 * (1.12 - this.skill); this.et = this.g() * 0.1 * (1.1 - this.skill); }
    if (m.t < this.seen) return out(); const c = m.meet(1.55) || m.meet(1.2); if (!c) { mv(m.ball.x, clamp(m.ball.z, 1.05, 1.9), 3); return out(); }
    const lead = 0.085 + this.et; if (c.t > lead) { mv(c.x + this.ex - this.l * 0.07, 1.8, 2.2 + 1.9 * this.skill); } else swing(); return out();
  }
}
