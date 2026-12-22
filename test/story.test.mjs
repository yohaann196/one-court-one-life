import test from 'node:test';
import assert from 'node:assert/strict';
import { CAST, DRAW, WINNERS, losers, gone, alive } from '../src/story/cast.js';

test('the draw is a proper bracket', () => {
  assert.equal(new Set(DRAW).size, 16); for (const id of DRAW) assert.ok(CAST[id].look, id);
  assert.deepEqual([0, 1, 2, 3, 4].map(n => alive(n).length), [16, 8, 4, 2, 1]);
  WINNERS.forEach((w, r) => { const prev = r ? WINNERS[r - 1] : DRAW; w.forEach((id, i) => assert.ok([prev[i * 2], prev[i * 2 + 1]].includes(id), `${id} did not play in slot ${i} of round ${r + 1}`)); });
});
test('you meet Pruitt, Varga, Moss and Billie, in that order', () => assert.deepEqual([0, 1, 2, 3].map(r => (r ? WINNERS[r - 1] : DRAW)[1]), ['pruitt', 'varga', 'moss', 'billie']));
test('everybody who loses is accounted for once', () => { assert.deepEqual([0, 1, 2, 3].map(r => losers(r).length), [8, 4, 2, 1]); assert.equal(new Set(gone(4)).size, 15); assert.ok(!gone(4).includes('you')); });
