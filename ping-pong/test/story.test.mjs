import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { DOCS, TALK, BRIEF } from '../src/story/texts.js';
import { SENT, MUSIC, credits } from '../src/story/credits.js';
import { CAST, DRAW, WINNERS, losers, gone, alive } from '../src/story/cast.js';

test('the draw is a proper bracket', () => {
  assert.equal(new Set(DRAW).size, 16); for (const id of DRAW) assert.ok(CAST[id].look, id);
  assert.deepEqual([0, 1, 2, 3, 4].map(n => alive(n).length), [16, 8, 4, 2, 1]);
  WINNERS.forEach((w, r) => { const prev = r ? WINNERS[r - 1] : DRAW; w.forEach((id, i) => assert.ok([prev[i * 2], prev[i * 2 + 1]].includes(id), `${id} did not play in slot ${i} of round ${r + 1}`)); });
});
test('you meet Pruitt, Varga, Moss and Billie, in that order', () => assert.deepEqual([0, 1, 2, 3].map(r => (r ? WINNERS[r - 1] : DRAW)[1]), ['pruitt', 'varga', 'moss', 'billie']));
test('everybody who loses is accounted for once', () => { assert.deepEqual([0, 1, 2, 3].map(r => losers(r).length), [8, 4, 2, 1]); assert.equal(new Set(gone(4)).size, 15); assert.ok(!gone(4).includes('you')); });

test('everybody was put forward by somebody, except Billie', () => { assert.deepEqual(new Set([...Object.keys(SENT), 'you', 'billie']), new Set(DRAW)); assert.match(DOCS.marsh.body, /nobody/); assert.match(DOCS.yours.body, /brother/); });
test('there is something to say to everybody who is left', () => TALK.forEach((t, n) => { for (const id of Object.keys(t)) assert.ok(['pell', 'abbs'].includes(id) || alive(n).includes(id), `${id} on night ${n}`); }));
test('the music is there, and credited with its licence', () => {
  const txt = readFileSync(new URL('../../engine/music/CREDITS.txt', import.meta.url), 'utf8'); for (const f of ['title', 'ward', 'round1', 'round2', 'round3', 'dawn', 'final', 'credits']) { assert.ok(existsSync(new URL(`../../engine/music/${f}.mp3`, import.meta.url)), f); assert.ok(txt.includes(f + '.mp3')); }
  const c = JSON.stringify(credits({ name: 'ARLEN', you: 'x', her: 'y' })); assert.match(c, /Kevin MacLeod/); assert.match(c, /Attribution 4\.0/); assert.equal(MUSIC.length, 8);
});
