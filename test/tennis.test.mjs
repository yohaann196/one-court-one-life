import test from 'node:test';
import assert from 'node:assert/strict';
import { Score } from '../src/tennis/score.js';
import { Match } from '../src/tennis/match.js';
import { Bot } from '../src/tennis/bot.js';
import { OPPONENTS, eased } from '../src/tennis/opponents.js';
import { DT, SURFACES, COURT, makeBall, solveShot, predict } from '../src/tennis/physics.js';

export const seq = a => () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
class Friend extends Bot { input(m) { const o = super.input(m); if (m.phase === 'rally' && this.held) { this.aim = [0, 0]; o.mx = o.mz = 0; } return o; } } // hits it back down the middle
const play = (m, bot, until = () => false, limit = 900) => { const ev = []; while (m.phase !== 'over' && m.t < limit && !until(m)) { m.step(bot.input(m), DT); ev.push(...m.drain()); } return ev; };

test('scoring: love to game, deuce, advantage and back', () => {
  const s = new Score(3, 0);
  assert.equal(s.call(), 'love all'); assert.equal(s.court, 1);
  s.add(0); assert.equal(s.call(), 'fifteen love'); assert.equal(s.court, -1);
  for (const p of [0, 0, 1, 1]) s.add(p); assert.equal(s.call(), 'forty thirty');
  s.add(1); assert.equal(s.call(), 'deuce'); s.add(1); assert.equal(s.call(), 'advantage receiver'); assert.equal(s.text(1), 'Ad');
  s.add(0); assert.equal(s.call(), 'deuce'); s.add(0); assert.equal(s.add(0), 'game');
  assert.deepEqual(s.games, [1, 0]); assert.equal(s.server, 1);
});
test('scoring: match point and match', () => {
  const s = new Score(2, 0); for (let i = 0; i < 7; i++) s.add(0);
  assert.equal(s.matchPoint(), 0); assert.equal(s.add(0), 'match'); assert.equal(s.winner, 0);
});

test('the shot solver clears the net and lands where it was asked to', () => {
  const rng = seq(4);
  for (let i = 0; i < 60; i++) {
    const p = { x: (rng() - 0.5) * 8, y: 0.5 + rng(), z: 9 + rng() * 4 }, t = { x: (rng() - 0.5) * 7, z: -5 - rng() * 6 };
    const v = solveShot(p, t, { speed: 16 + rng() * 14, top: rng() * 0.7, clear: 0.3 }), path = predict(Object.assign(makeBall(), p, v), SURFACES.grass);
    assert.ok(!path.net, 'hit the net'); assert.ok(Math.hypot(path.first.x - t.x, path.first.z - t.z) < 0.6, `missed by ${Math.hypot(path.first.x - t.x, path.first.z - t.z).toFixed(2)} m`);
  }
});
test('surfaces play differently: clay sits up, grass skids', () => {
  const after = k => { const b = Object.assign(makeBall(), { x: 0, y: 1, z: 11 }), v = solveShot(b, { x: 0, z: -8 }, { speed: 24, top: 0.3 }); const p = predict(Object.assign(b, v), SURFACES[k]); return Math.max(...p.filter(q => q.n === 1).map(q => q.y)); };
  assert.ok(after('clay') > after('grass'));
});

const SURF = { pruitt: 'grass', varga: 'hard', moss: 'clay', billie: 'grass', champion: 'sand' };
for (const name in OPPONENTS) test(`a whole match against ${name} ends, inside the rules`, () => {
  for (let g = 0; g < 2; g++) {
    const rng = seq(91 + g), m = new Match({ surface: SURF[name], opp: OPPONENTS[name], games: 2, rng, multiply: name === 'moss' }), ev = play(m, new Bot({ rng, skill: 0.8 }), undefined, 1500);
    assert.equal(m.phase, 'over'); assert.equal(m.score.games[m.score.winner], 2); assert.ok(m.ball.x === m.ball.x);
    const pts = ev.filter(e => e.type === 'point').length; assert.ok(pts >= 8, 'too few points');
  }
});
test('each death makes the next attempt a little easier, to a limit', () => {
  assert.ok(eased('billie', 3).speed < OPPONENTS.billie.speed); assert.deepEqual(eased('billie', 5), eased('billie', 50)); assert.deepEqual(eased('billie', 0), OPPONENTS.billie);
});
test('Billie never takes match point', () => {
  for (let g = 0; g < 3; g++) { const rng = seq(500 + g), m = new Match({ surface: 'grass', opp: OPPONENTS.billie, games: 1, rng, kind: true }); play(m, new Bot({ rng, skill: 0 }), undefined, 900); assert.notEqual(m.score.winner, 1); }
});
test('forty strokes with Billie is there for somebody who only wants to knock up', () => {
  let found = 0; for (let g = 0; g < 6; g++) { const rng = seq(70 + g), m = new Match({ surface: 'grass', opp: OPPONENTS.billie, games: 3, rng, kind: true }); play(m, new Friend({ rng, skill: 0.7 }), q => q.strokes >= 40, 600); found += m.strokes >= 40; }
  assert.ok(found >= 4, `only ${found} of 6 matches reached forty`);
});
void COURT;
