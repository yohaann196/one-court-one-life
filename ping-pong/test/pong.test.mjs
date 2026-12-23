import test from 'node:test';
import assert from 'node:assert/strict';
import { Score } from '../src/pong/score.js';
import { Match, BAT, DOWN, shotFor } from '../src/pong/match.js';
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
// Feed the player one ball down the middle, and meet it with a given swing. Returns the shot.
const meet = (l, f, seed = 1, x = 0) => {
  const m = new Match({ rng: seq(seed), practice: true, server: 1 }); let q = 0, h = null, tx = x, tz = 1.95; m.far = () => {}; m.phase = 'rally'; m.score.server = 1; m.strokes = 1; Object.assign(m.ball, { x: 0, y: 1, z: -1.6, ...solve({ x: 0, y: 1, z: -1.6 }, { x: 0, z: 0.9 }, { speed: 5 }) }); m.sent(1, 'drive', solve({ x: 0, y: 1, z: -1.6 }, { x: 0, z: 0.9 }, { speed: 5 }));
  for (let i = 0; i < 300 && !h; i++) { const c = m.meet(1.6); if (c && c.t < 0.09) q = 1; if (q) { tx += l / 120; tz -= f / 120; } else tx = x - l * 0.09; m.step({ tx, tz: q ? tz : 1.95 }); h = m.drain().find(e => e.type === 'hit' && e.i === 0); } return !h ? null : { ...h, vx: m.ball.vx, vz: m.ball.vz, first: m.path.first };
};
test('touch it and you have hit it; do not, and you have not', () => { assert.ok(meet(0, 2)); assert.equal(meet(0, 2, 1, 0.8), null); });
test('swing left and it goes left, swing right and it goes right', () => { assert.ok(meet(-3, 2).first.x < -0.25); assert.ok(meet(3, 2).first.x > 0.25); assert.ok(Math.abs(meet(0, 2).first.x) < 0.1); });
test('a harder swing is a faster ball, and barely moving is a soft one', () => { const a = meet(0, 0), b = meet(0, 1.6), c = meet(0, 3.4); assert.equal(a.kind, 'drop'); assert.ok(a.speed < b.speed && b.speed < c.speed, [a, b, c].map(q => q.speed).join()); });
test('your own shots have no luck in them', () => assert.deepEqual(meet(-2, 2.5, 1), meet(-2, 2.5, 99)));
test('too much is too much: a wild swing at a low ball goes long, and the same swing at a high one does not', () => { assert.ok(-shotFor(0, 6, 0, 0.05).tz > TB.HL); assert.ok(-shotFor(0, 6, 0, 0.5).tz < TB.HL); assert.ok(Math.abs(shotFor(9, 2, 0, 0.3).tx) > TB.HW); });
test('the bat goes where the hand goes', () => { const m = new Match({ rng: seq(1) }); for (let i = 0; i < 12; i++) m.step({ tx: 0.7, tz: 1.3 }); assert.ok(Math.abs(m.p[0].x - 0.7) < 0.01 && Math.abs(m.p[0].z - 1.3) < 0.01); for (let i = 0; i < 60; i++) m.step({ tx: 9, tz: 9 }); assert.equal(m.p[0].x.toFixed(2), BAT.X.toFixed(2)); assert.ok(m.p[0].z > DOWN && m.p[0].down > 0.2); });
test('keys move it too', () => { const m = new Match({ rng: seq(1) }); for (let i = 0; i < 40; i++) m.step({ kx: -1, kz: 0 }); assert.ok(m.p[0].x < -0.6); });
test('rallies speed up', () => { const m = new Match({ rng: seq(1) }); m.strokes = 1; const a = m.heat; m.strokes = 20; assert.ok(m.heat > a + 0.2); });
test('Billie throws away match point twice, and then cannot', () => {
  const rng = seq(8), b = new Bot({ rng }), aside = { input: m => { const i = b.input(m); return m.phase === 'serve' && m.score.server === 0 ? i : { tx: 1.1, tz: 2.1 }; } }, m = new Match({ opp: OPPONENTS.billie, rng, kind: true }), ev = play(m, aside); assert.equal(ev.filter(e => e.type === 'mercy').length, 2); assert.equal(m.score.winner, 1);
});
test('somebody who has put her bat down does not hit it back', () => { const rng = seq(4), b = new Bot({ rng }), m = new Match({ opp: OPPONENTS.billie, rng, kind: true }); m.away = true; const ev = play(m, b, q => q.score.total > 0, 30); const p = ev.find(e => e.type === 'point'); assert.equal(p.w, 0); assert.equal(p.strokes, 1); });
