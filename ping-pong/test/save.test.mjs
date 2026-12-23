import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENDS, encode, decode, remembers } from '../../engine/save.js';
import { DOCS, TALK, BRIEF, LEFT, WINDOW, TEA, BED } from '../src/story/texts.js';

const g = { past: { done: true, said: 2 }, reach: 9, endings: ['let', 'retired'], save: { name: 'ARLEN', chapter: 7, found: ['rules', 'yours'] } };
test('a save code brings everything back', () => {
  const c = encode(g), d = decode(c); assert.match(c, /^ARLEN-[0-9A-Z]{8}$/); assert.deepEqual(d.past, { done: true, said: 2 }); assert.equal(d.reach, 9); assert.deepEqual(d.endings, g.endings); assert.deepEqual(d.save, g.save); assert.deepEqual(decode(' ' + c.toLowerCase() + ' '), d);
  for (const name of ["O'NEIL", 'ST JOHN', 'A-B', 'X']) assert.equal(decode(encode({ ...g, save: { ...g.save, name } })).name, name);
});
test('a code with nothing in progress still remembers the beginning and the endings', () => { const d = decode(encode({ past: { done: true, said: 0 }, reach: 7, endings: ENDS, save: null, name: 'KIM' })); assert.equal(d.save, null); assert.ok(d.past.done); assert.deepEqual(d.endings, ENDS); });
test('a mistyped code is refused', () => { const c = encode(g); let bad = 0; for (let i = 6; i < c.length; i++) for (const x of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') if (x !== c[i] && !decode(c.slice(0, i) + x + c.slice(i + 1))) bad++; assert.ok(bad > 240, `${bad} of 248 caught`); for (const t of ['', null, 'ARLEN', 'ARLEN-', 'ARLEN-!!!!!!!!']) assert.equal(decode(t), null); });
test('what Danny stole', () => { for (const t of ['crisps', 'My crisps!', 'CHIPS']) assert.ok(remembers(t)); for (const t of ['', 'money', 'coat']) assert.ok(!remembers(t)); });
test('the code covers every paper in the game', () => { const all = Object.keys(DOCS), d = decode(encode({ ...g, save: { ...g.save, found: all } })); assert.deepEqual(new Set(d.save.found), new Set(all)); });
test('six endings, all described, all reachable', () => { const s = readFileSync(new URL('../src/story/endings.js', import.meta.url), 'utf8'); for (const id of ENDS) { assert.match(s, new RegExp(`\\n  ${id}: \\{ title: '`), id); assert.match(s, new RegExp(`ending\\('${id}'`), id); } });
test('people talk in whole sentences', () => {
  const L = [...BRIEF.filter(Boolean).flat(), ...TALK.flatMap(t => Object.values(t).flat(2)), ...Object.values(LEFT), ...WINDOW, ...TEA, ...BED.flat()].map(t => t.replace(/^[A-Z][A-Za-z ]{1,14}: /, '')), S = L.flatMap(t => t.split(/(?<=[.!?])\s+/)), w = S.map(t => t.split(/\s+/).length); assert.ok(w.reduce((a, b) => a + b) / w.length > 6.5); assert.ok(w.filter(n => n <= 3).length / w.length < 0.18);
});
