// A hand that will not keep still. The dart goes exactly where the dot is when you let go: there is no hidden luck.
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const BREATH = 1.9; // seconds you can hold yourself steady before it turns on you
export class Hand {
  constructor(nerves = 0.2, seed = Math.random() * 100) { this.nerves = nerves; this.t = seed; this.held = 0; this.k = 1; this.x = this.y = 0; this.beat = 0; this.kick = 0; this.ka = 0; this.ease = 1; }
  get rate() { return 0.95 - this.nerves * 0.42; } // seconds between heartbeats
  // Returns true on a heartbeat, so that somebody can play it.
  update(dt, holding) {
    this.t += dt; this.held = holding ? this.held + dt : 0; const over = this.held - BREATH, want = !holding ? 1 : over < 0 ? 0.44 : 0.44 + over * 0.9; this.k += (clamp(want, 0, 1.8) - this.k) * (1 - Math.exp(-dt * (holding ? 7 : 4)));
    let thump = false; this.beat -= dt; if (this.beat <= 0) { this.beat = this.rate; this.kick = 1; this.ka = this.t * 7.3; thump = true; } this.kick *= Math.exp(-dt * 9);
    const n = this.nerves, t = this.t, slow = 0.016 + n * 0.03, mid = 0.011 + n * 0.024, fast = 0.0016 + n * 0.0062, kick = (0.004 + n * 0.018) * this.kick; // a sway you can follow, a wobble you nearly can, a tremble you can't, and your own pulse
    const K = this.k * this.ease; this.x = K * (slow * (Math.sin(t * 2.2) * 0.6 + Math.sin(t * 3.7 + 1.7) * 0.4) + mid * (Math.sin(t * 6.1 + 2) * 0.6 + Math.sin(t * 8.9) * 0.4) + fast * (Math.sin(t * 41) + Math.sin(t * 57 + 2) * 0.7) + kick * Math.cos(this.ka));
    this.y = K * (slow * (Math.sin(t * 1.9 + 0.8) * 0.6 + Math.sin(t * 4.1 + 4) * 0.4) + mid * (Math.sin(t * 6.7 + 5) * 0.6 + Math.sin(t * 9.7 + 1) * 0.4) + fast * (Math.sin(t * 47 + 1) + Math.sin(t * 63) * 0.7) + kick * Math.sin(this.ka)); return thump;
  }
  get tired() { return clamp((this.held - BREATH) / 1.2); }
}
// Everybody else has to make do with the usual spread.
export const gauss = (rnd = Math.random) => { let u = 0; while (!u) u = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.2832 * rnd()); };
export const spread = nerves => 0.011 + nerves * 0.022;
export function theirs(aim, nerves, rnd) { const s = spread(nerves); return { x: aim.x + gauss(rnd) * s, y: aim.y + gauss(rnd) * s }; }
