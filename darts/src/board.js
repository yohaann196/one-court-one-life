// The board, and what a dart is worth. Pure arithmetic: metres from the middle, x right, y up.
export const ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];
export const R = { bull: 0.009, outer: 0.02, t0: 0.093, t1: 0.109, d0: 0.155, d1: 0.171, edge: 0.225 }; // the rings are a little kinder than real ones
export const TARGET = 201, LEGS = 2;
export function score(x, y) {
  const r = Math.hypot(x, y); if (r <= R.bull) return { pts: 50, label: 'Bullseye, 50', ring: 'bull' }; if (r <= R.outer) return { pts: 25, label: 'Outer bull, 25', ring: 'outer' }; if (r > R.d1) return { pts: 0, label: 'Missed', ring: 'miss' };
  const a = (Math.atan2(x, y) + Math.PI * 2 + Math.PI / 20) % (Math.PI * 2), n = ORDER[Math.floor(a / (Math.PI / 10)) % 20];
  if (r >= R.t0 && r <= R.t1) return { pts: n * 3, label: `Treble ${n}, ${n * 3}`, ring: 'treble', n }; if (r >= R.d0) return { pts: n * 2, label: `Double ${n}, ${n * 2}`, ring: 'double', n }; return { pts: n, label: `${n}`, ring: 'single', n };
}
// The middle of a segment, for anybody who has to aim at one.
export function spot(n, ring = 'treble') { if (n === 'bull') return { x: 0, y: 0 }; const a = ORDER.indexOf(n) * Math.PI / 10, r = ring === 'treble' ? (R.t0 + R.t1) / 2 : ring === 'double' ? (R.d0 + R.d1) / 2 : 0.13; return { x: Math.sin(a) * r, y: Math.cos(a) * r }; }

// Somebody is standing in front of the board. h: the middle of their head; c: the chalk circle. What does a dart at p hit?
export const HEAD = { w: 0.098, h: 0.135 };
export function wall(p, h, c) {
  if (Math.hypot(p.x - c.x, p.y - c.y) <= c.r) return 'circle'; const dx = (p.x - h.x) / HEAD.w, dy = (p.y - h.y) / HEAD.h; if (dx * dx + dy * dy <= 1) return 'head';
  if (p.y < h.y - 0.1 && p.y > h.y - 0.22 && Math.abs(p.x - h.x) < 0.06) return 'body'; if (p.y <= h.y - 0.2 && p.y > h.y - 1 && Math.abs(p.x - h.x) < 0.27) return 'body'; return 'miss';
}
