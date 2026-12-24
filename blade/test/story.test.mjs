import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { serveLast, dartLast, CLUES, CHAPTERS, ENDS, LAST, fresh, encode, decode } from '../src/state.js';
import * as W from '../src/words.js';
import * as X from '../src/explore.js';
import { CAST, VOICE, PAIRS, FIGHTS, dead } from '../src/cast.js';
import { credits, MUSIC } from '../src/credits.js';

const src = n => readFileSync(new URL(`../src/${n}.js`, import.meta.url), 'utf8'), code = ['story', 'endings', 'scenes'].map(src).join('\n');
const strings = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(x => strings(x, out)); return out; };
const said = strings({ ...W, X: { ...X } });

test('a save code brings everything back', () => {
  for (const [endings, found, chapter, told, seen] of [[[], [], 0, 2, false], [ENDS, Object.keys(CLUES), LAST, 0, true], [['feint'], ['clip', 'sam'], 3, 1, true]]) {
    const c = encode({ save: { ...fresh(), chapter, told }, reach: LAST, endings, found, seen }), d = decode(c); assert.match(c, /^POOL-[0-9A-Z]{7}$/); assert.deepEqual([...d.endings].sort(), [...endings].sort()); assert.deepEqual([...d.found].sort(), [...found].sort()); assert.equal(d.save.chapter, chapter); assert.equal(d.save.told, told); assert.equal(d.seen, seen); assert.equal(d.reach, LAST); assert.deepEqual(decode(c.toLowerCase().replace('-', ' ')), d);
  }
  assert.equal(decode(encode({ save: null, endings: ['feint'] })).save, null);
});
test('a mistyped code is refused', () => {
  const c = encode({ save: { ...fresh(), chapter: 4 }, reach: 4, endings: ['feint'], found: ['clip'], seen: true }); let let_in = 0, n = 0; for (let i = 5; i < c.length; i++) for (const ch of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') if (ch !== c[i]) { n++; if (decode(c.slice(0, i) + ch + c.slice(i + 1))) let_in++; } assert.ok(let_in / n < 0.01, `${let_in} of ${n}`);
  for (const t of ['', 'POOL', 'POOL-', 'POOL-0000000', 'LAMB-0000000', null]) assert.equal(decode(t), null);
});
test('every clue can be found, and every clue is real', () => {
  const given = new Set([...code.matchAll(/learn\('(\w+)'\)/g)].map(m => m[1]).concat(Object.values(W.ROOM).map(r => r?.clue)).filter(Boolean)); assert.deepEqual([...given].sort(), Object.keys(CLUES).sort());
  for (const m of code.matchAll(/knows\('(\w+)'\)/g)) assert.ok(CLUES[m[1]], m[1]);
});
test('every ending says what happened, why it is called that, and how to find it', () => {
  assert.deepEqual(Object.keys(W.ENDINGS), ENDS); assert.equal(CHAPTERS.length, LAST + 1); for (const id of ENDS) { const e = W.ENDINGS[id]; assert.equal(e.happened.length, 2); assert.ok(e.hint && e.term && e.title); assert.ok(code.includes(`await ending('${id}')`)); assert.equal(credits(id).filter(r => r.a === 'You').length, 1); assert.ok(!e.hint.includes('yellow')); }
});
test('people talk in plain sentences', () => {
  assert.ok(said.length > 200); for (const s of said) { assert.doesNotMatch(s, /  |[^\n]\s$|^\s|undefined|\.\.\.|;/, s); assert.doesNotMatch(s, /['"]/, 'a straight quote: ' + s); for (const q of s.split(/(?<=[.!?])\s+/)) assert.ok(q.split(' ').length <= 30, q); }
  for (const s of said) { const m = /^([A-Z][a-z]+): /.exec(s); if (m) assert.ok(VOICE[m[1]], s); }
});
test('everybody is fighting somebody for somebody, and only one person is ever left', () => {
  const P = Object.keys(CAST).filter(n => CAST[n].n); assert.deepEqual(P.map(n => CAST[n].n).sort(), [1, 2, 3, 4, 5, 6, 7, 8]); for (const n of P) { assert.equal(PAIRS[PAIRS[n]], n); assert.notEqual(CAST[n].side, CAST[PAIRS[n]].side); assert.ok(VOICE[n]); }
  const gone = new Set(); for (const [w, l] of FIGHTS) { assert.ok(!gone.has(w) && !gone.has(l), `${w} and ${l}`); assert.notEqual(CAST[w].side, CAST[l].side); gone.add(l); } assert.deepEqual(P.filter(n => !gone.has(n)).sort(), ['Sam', 'You']); assert.equal(dead(6).length, 6); assert.ok(MUSIC.length);
});
test('the other two games are only borrowed from', () => {
  for (const f of ['story', 'endings', 'scenes', 'places', 'main', 'words', 'explore']) assert.ok(!/one-court-one-life-3|one-dart-one-life-1/.test(src(f)), f); assert.ok(!src('state').includes('setItem'));
  for (const id of ['checkout', 'bullseye', 'wrongbed', 'bust', 'gameshot', 'none']) assert.ok(W.BOARD.pub[id]);
  globalThis.localStorage = { getItem: () => '{broken' }; assert.equal(serveLast(), 'none'); globalThis.localStorage = { getItem: k => JSON.stringify(k.includes('dart') ? { ends: ['bust', 'checkout'], last: 'bust' } : { endings: ['serve', 'let'] }) }; assert.equal(serveLast(), 'let'); assert.equal(dartLast(), 'bust'); delete globalThis.localStorage; assert.equal(dartLast(), 'none');
});
