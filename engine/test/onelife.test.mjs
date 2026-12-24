// One Life mode: when you die, the save has to go, and nothing you have unlocked may go with it.
import test from 'node:test';
import assert from 'node:assert/strict';
const box = {}; globalThis.localStorage = { getItem: k => box[k] ?? null, setItem: (k, v) => { box[k] = v; } };
const node = () => ({ addEventListener() {}, querySelector: node, style: {}, classList: { toggle() {} } }); Object.assign(globalThis, { addEventListener() {}, document: { getElementById: node, createElement: node, body: node() } }); // a pretend page
const { game } = await import('../game.js'), { ui } = await import('../ui.js'), { QUIT } = await import('../stage.js'), { doom, over, finished, mode, spare, one } = await import('../onelife.js');
const saved = () => JSON.parse(box[game.key]), asked = []; let answer = 0; ui.menu = async (title, body) => { asked.push([title, ...body].join(' ')); return answer; };
const set = o => { game.nohash = true; game.next = null; game.won = false; game.endings = ['let']; game.reach = 5; game.chapters = ['a', 'b', 'c', 'The big match']; game.anew = () => ({ chapter: 0, one: true }); game.save = game.stored = { chapter: 3, name: 'ARLEN', flags: {}, found: [], one: o }; game.store(); asked.length = 0; };

test('in Normal, dying changes nothing', async () => { set(false); assert.equal(one(), false); assert.equal(doom(), false); await over('You died'); assert.equal(saved().save.chapter, 3); assert.equal(asked.length, 0); assert.deepEqual(finished(), []); assert.equal(game.won, false); });
test('in One Life, dying takes the save away at once, and keeps the rest', () => { set(true); assert.equal(doom(), true); assert.equal(saved().save, null); assert.deepEqual(saved().endings, ['let']); assert.equal(saved().reach, 5); });
test('then you can start again with one life, or stop', async () => {
  set(true); answer = 0; await assert.rejects(over('You died'), e => e === QUIT); assert.equal(saved().save, null); assert.deepEqual(game.next, { chapter: 0, one: true }); assert.match(asked[0], /The big match/);
  set(true); answer = 1; await assert.rejects(over('You died'), e => e === QUIT); assert.equal(game.next, null);
});
test('a save code never holds a One Life game, so it can\u2019t bring you back', async () => { const { decode } = await import('../save.js'); set(true); assert.equal(decode(game.code).save, null); assert.deepEqual(decode(game.code).endings, ['let']); set(false); assert.equal(decode(game.code).save.chapter, 3); });
test('reaching an ending is remembered', () => { set(true); assert.equal(finished().length, 1); game.store(); assert.equal(saved().won, true); });
test('you choose the mode, and going back is not a choice', async () => { answer = 0; assert.equal(await mode(), false); answer = 1; assert.equal(await mode(), true); answer = 2; assert.equal(await mode(), null); answer = -1; assert.equal(await mode(), null); });
test('choosing a chapter asks first if it would throw away a One Life game', async () => { set(false); assert.equal(await spare(), true); assert.equal(asked.length, 0); set(true); answer = 1; assert.equal(await spare(), false); answer = 0; assert.equal(await spare(), true); });
