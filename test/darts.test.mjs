import test from 'node:test';
import assert from 'node:assert/strict';
import { score, spot, wall, ORDER, R, TARGET } from '../darts/src/board.js';
import { Hand, theirs, BREATH } from '../darts/src/hand.js';

test('every segment is worth what it says', () => {
  assert.equal(new Set(ORDER).size, 20); for (const n of ORDER) { for (const [ring, k] of [['treble', 3], ['double', 2], ['single', 1]]) { const p = spot(n, ring); assert.equal(score(p.x, p.y).pts, n * k, `${ring} ${n}`); } }
  assert.equal(score(0, 0).pts, 50); assert.equal(score(0.015, 0).pts, 25); assert.equal(score(0, 0.2).pts, 0); assert.equal(score(0, 0.13).pts, 20); assert.equal(score(0.13, 0).pts, 6); assert.equal(score(0, -0.13).pts, 3); assert.equal(score(-0.13, 0).pts, 11);
});
test('the wall: circle, head, body, or nothing', () => {
  const h = { x: 0, y: 1.6 }, c = { x: 0.2, y: 1.64, r: 0.05 }; assert.equal(wall({ x: 0.2, y: 1.64 }, h, c), 'circle'); assert.equal(wall({ x: 0, y: 1.6 }, h, c), 'head'); assert.equal(wall({ x: 0.1, y: 1.2 }, h, c), 'body'); assert.equal(wall({ x: 0.5, y: 1.7 }, h, c), 'miss'); assert.equal(wall({ x: 0, y: 1.9 }, h, c), 'miss');
  for (const q of [c, { x: 0, y: 1.6 + 0.2, r: 0.045 }]) for (let a = 0; a < 6.3; a += 0.1) assert.equal(wall({ x: q.x + Math.cos(a) * q.r * 0.99, y: q.y + Math.sin(a) * q.r * 0.99 }, h, q), 'circle');
});
const shake = (nerves, hold) => { let s = 0, n = 0; for (let seed = 0; seed < 40; seed++) { const h = new Hand(nerves, seed * 3.1); for (let t = 0; t < 1; t += 1 / 60) h.update(1 / 60, false); for (let t = 0; t < hold; t += 1 / 60) h.update(1 / 60, true); s += Math.hypot(h.x, h.y); n++; } return s / n; };
test('holding your breath helps, and then it does not', () => { for (const n of [0.2, 0.6, 1]) { assert.ok(shake(n, 1.2) < shake(n, 0) * 0.6); assert.ok(shake(n, BREATH + 1.6) > shake(n, 1.2) * 2); } assert.ok(shake(0.9, 1.2) > shake(0.2, 1.2) * 1.5); });
test('a leg lasts a few turns each', () => {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (const [nerves, lo, hi] of [[0.35, 2.8, 4.2], [0.75, 3.8, 5.5]]) { let turns = 0; const N = 3000; for (let g = 0; g < N; g++) { let p = 0; while (p < TARGET) { turns++; for (let i = 0; i < 3 && p < TARGET; i++) { const d = theirs(spot(20), nerves, rnd); p += score(d.x, d.y).pts; } } } assert.ok(turns / N > lo && turns / N < hi, `${nerves}: ${turns / N}`); }
  assert.ok(R.t1 > R.t0);
});
