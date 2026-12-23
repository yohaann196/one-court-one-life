import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYERS, doomed, loser, wagers, settle, PAY, STAKE, Read, Steady, Snap, Egg, TRACK, FIVE } from '../src/games.js';

const DT = 1 / 60, clamp = v => Math.max(-1, Math.min(1, v));
test('somebody always comes last, and helping one person only moves it on to the next', () => {
  const walk = (round, alive) => { if (round.length === 0) { assert.equal(alive.length, 2); assert.ok(alive.includes('Amir')); return; } const [r, ...rest] = round, D = doomed(r, alive); assert.ok(D.length >= 2, `${r}: ${alive}`); for (const helped of [null, ...alive]) { const l = loser(r, alive, helped); assert.ok(l && l !== helped && l !== 'Amir', `${r} ${alive} ${helped}`); walk(rest, alive.filter(p => p !== l)); } };
  walk(['race', 'rings', 'hammer'], PLAYERS.filter(p => p !== 'Gordon'));
});
test('a bet pays what the mat says', () => { assert.equal(settle({ on: 'Ruth', kind: 'dies' }, 'Ruth'), PAY.dies); assert.equal(settle({ on: 'Ruth', kind: 'lives' }, 'Amir'), PAY.lives); assert.equal(settle({ on: 'Ruth', kind: 'lives' }, 'Ruth'), -STAKE); assert.equal(settle({ on: 'Ruth', kind: 'dies' }, 'Amir'), -STAKE); });
test('the five of them only bet on people who are still alive', () => { const go = (r, a) => { const w = wagers(r, a); assert.deepEqual(Object.keys(w).sort(), [...FIVE].sort()); for (const p of Object.values(w)) assert.ok(p === null || a.includes(p)); }; go('race', ['Pauline', 'Callum', 'Ruth', 'Sofia', 'Amir']); go('rings', ['Pauline', 'Ruth', 'Sofia', 'Amir']); go('hammer', ['Pauline', 'Sofia', 'Amir']); });
test('you have to do something to keep it steady, and anybody can', () => {
  const play = (bot, n = 400) => { let won = 0; for (let i = 0; i < n; i++) { const s = new Steady({}), L = []; let r = null; for (let t = 0; t < 60 / DT && r == null; t++) { L.push(-(s.x - (s.lo + s.hi) / 2) * 3 - s.v * 0.4); r = s.update(DT, bot ? clamp(L[Math.max(0, L.length - 10)]) : 0); } if (r?.type === 'won') won++; } return won / n; };
  const idle = play(false), bot = play(true); assert.ok(idle < 0.2, `doing nothing wins ${idle}`); assert.ok(bot > 0.8, `a slow hand wins ${bot}`);
});
test('the egg stays on if you watch it, and falls off if you do not', () => {
  const run = (hand, y) => { const e = new Egg({ rivals: [15.5, 17.5] }); for (let t = 0; t < 90 / DT; t++) { const r = e.update(DT, { x: hand ? clamp(-e.e * 1.1 - e.v * 0.35) : 0, y }); if (r?.type === 'line') break; } return e; };
  const good = run(true, 0.2), bad = run(false, 0.8); assert.ok(good.x >= TRACK && good.drops === 0, `${good.drops}`); assert.ok(bad.drops > 0);
  const j = new Egg({ jump: 5, rivals: [90] }); let said = false; for (let t = 0; t < 60 / DT; t++) { const r = j.update(DT, { x: clamp(-j.e * 1.1 - j.v * 0.35), y: 0.5 }); if (r?.type === 'jumped') { said = true; break; } } assert.ok(said && j.x < 6);
});
test('nobody can get stuck in any of the games', () => { assert.equal(typeof Read, 'function'); const s = new Snap({ at: [0, 0], r: 0.3, need: 2, steps: 0 }); let r = null, t = 0; for (; t < 20 / DT && !r; t++) r = s.update(DT, { x: s.at?.x ?? 0, y: s.at?.y ?? 0 }); assert.ok(r, 'the photo is never taken'); });
