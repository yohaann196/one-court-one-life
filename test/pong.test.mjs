import test from 'node:test';
import assert from 'node:assert/strict';
import { Score } from '../src/pong/score.js';
import { Match } from '../src/pong/match.js';
import { Bot } from '../src/pong/bot.js';
import { OPPONENTS, eased } from '../src/pong/opponents.js';
import { TB, makeBall, solve, solveServe, predict } from '../src/pong/physics.js';
export const seq = a => () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const play = (m, b, until = () => false, limit = 1500) => { const ev = []; while (m.phase !== 'over' && m.t < limit && !until(m)) { m.hold = false; m.step(b.input(m)); ev.push(...m.drain()); } return ev; };

test('scoring: two clear, sudden at seven, serve swaps every two', () => {
  const s = new Score(3, 5, 0); assert.equal(s.call(), 'love all'); s.add(0); assert.equal(s.server, 0); assert.equal(s.call(), 'one love'); s.add(0); assert.equal(s.server, 1); assert.equal(s.call(), 'love two');
  for (const p of [1, 1, 1, 0, 1, 0]) s.add(p); assert.deepEqual(s.p, [4, 4]); assert.equal(s.gamePoint(), -1); s.add(0); assert.equal(s.gamePoint(), 0); assert.equal(s.add(0), 'game'); assert.deepEqual(s.games, [1, 0]); assert.equal(s.server, 1);
  for (let g = 0; g < 2; g++) for (let i = 0; i < 5; i++) s.add(0); assert.equal(s.winner, 0);
});
test('a shot lands where it was sent, over the net', () => {
  const r = seq(3); for (let i = 0; i < 200; i++) { const p = { x: r() - 0.5, y: 0.85 + r() * 0.3, z: 1.6 }, t = { x: r() - 0.5, z: -0.6 - r() * 0.6 }, v = solve(p, t, { speed: 4 + r() * 5, top: r() * 1.2 - 0.5, side: r() * 0.4 - 0.2 }), P = predict({ ...makeBall(), ...p, ...v }); assert.ok(!P.net); assert.ok(Math.hypot(P.first.x - t.x, P.first.z - t.z) < 0.12); }
});
test('a serve bounces once on each side', () => {
  for (const s of [1, -1]) for (const top of [-0.5, 0, 0.55]) for (const sp of [4.1, 5, 5.7]) { const v = solveServe(0.1, s * 1.62, s * 0.98, { x: 0.3, z: -s * 0.9 }, { speed: sp, top }), P = predict({ ...makeBall(), x: 0.1, z: s * 1.62, ...v }); assert.ok(!P.net, `net ${s} ${top} ${sp}`); assert.ok(P.first.z * s > 0); const b2 = P.find(a => a.n === 2); assert.ok(b2 && b2.z * s < 0 && Math.abs(b2.z + s * 0.9) < 0.15); assert.ok(v.y > 0.8 && v.y < 1.6, 'launch height ' + v.y); }
});
for (const id in OPPONENTS) test(`a match against ${id} finishes inside the rules`, () => {
  for (let g = 0; g < 4; g++) { const rng = seq(90 + g), m = new Match({ opp: OPPONENTS[id], rng }), ev = play(m, new Bot({ rng, skill: 0.7 })); assert.equal(m.phase, 'over'); assert.equal(m.score.games[m.score.winner], 3); assert.ok(ev.filter(e => e.type === 'game').length >= 2); }
});
test('losing makes them a little easier, to a limit', () => { assert.ok(eased('moss', 3).speed < OPPONENTS.moss.speed); assert.deepEqual(eased('moss', 5), eased('moss', 40)); });
test('Billie throws away match point twice, and then cannot', () => {
  const rng = seq(8), still = { input: m => ({ pressed: m.phase === 'serve' ? 'drive' : null }) }, m = new Match({ opp: OPPONENTS.billie, rng, kind: true }), ev = play(m, still); assert.equal(ev.filter(e => e.type === 'mercy').length, 2); assert.equal(m.score.winner, 1);
});
test('forty strokes with Billie is there for somebody who only wants to keep it going', () => {
  let n = 0; for (let g = 0; g < 8; g++) { const rng = seq(60 + g), m = new Match({ opp: OPPONENTS.billie, rng, kind: true }); play(m, new Bot({ rng, skill: 0.6, wild: 0 }), q => q.strokes >= 40); n += m.strokes >= 40; } assert.ok(n >= 6, `${n} of 8`);
});
void TB;
