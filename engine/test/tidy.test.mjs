import test from 'node:test';
import assert from 'node:assert/strict';
import { is, list, whole, like, settings, read } from '../tidy.js';
test('rubbish never gets through', () => {
  for (const v of [null, undefined, 5, 'x', true, [], NaN]) { assert.equal(is(v), false); assert.deepEqual(like({ a: 1 }, v), { a: 1 }); }
  assert.deepEqual(list('abc'), []); assert.deepEqual(list([1, 'a', null]), ['a']); assert.equal(whole(1e9, 6), 6); assert.equal(whole('3', 6), 0); assert.equal(whole(-2, 6), 0); assert.equal(whole(2.9, 6), 2);
  assert.deepEqual(like({ a: 1, b: [], c: { d: 1 } }, { a: 'x', b: {}, c: null, e: 7, f: {} }), { a: 1, b: [], c: { d: 1 }, e: 7 });
});
test('settings stay in range', () => { assert.deepEqual(settings({ volume: 0.8, gore: 1, calm: false }, { volume: 1e9, gore: null, calm: true, hand: 0.7, ease: 'x', junk: 5 }), { volume: 1, gore: 1, calm: true, hand: 0.7 }); });
test('a good save is not changed', () => { globalThis.localStorage = { getItem: () => '{"ends":["off"],"reach":3}' }; assert.deepEqual(read('k'), { ends: ['off'], reach: 3 }); globalThis.localStorage = { getItem: () => '{"en' }; assert.deepEqual(read('k'), {}); });
