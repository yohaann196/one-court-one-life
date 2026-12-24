import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CLUES, CHAPTERS, ENDS, LAST, fresh, lostBy, alive, partner, mend, encode, decode, serveLast, dartLast, bladeLast } from '../src/state.js';
import * as W from '../src/words.js';
import { CAST, VOICE, NAME } from '../src/cast.js';
import { ORDERS } from '../src/games.js';
import { credits, MUSIC } from '../src/credits.js';

const src = n => readFileSync(new URL(`../src/${n}.js`, import.meta.url), 'utf8'), code = ['story', 'endings', 'scenes', 'sneak', 'hunt', 'sport', 'range', 'drive'].map(src).join('\n');
const strings = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (v && typeof v === 'object') Object.values(v).forEach(x => strings(x, out)); return out; };
const OLD = 'MOOR-FP417D6PAA'; // made with the old version
const said = strings({ ...W }), text = said.join('\n');

test('a save code brings everything back', () => {
  for (const [endings, found, save] of [[[], [], fresh(0)], [ENDS, Object.keys(CLUES), { ...fresh(6), soup: 1 }], [['heat'], ['box', 'files'], { ...fresh(6), lost: ['Gordon', 'Callum', 'Sofia', 'Ruth'] }]]) {
    const c = encode({ save, reach: LAST, endings, found, seen: true }), d = decode(c); assert.match(c, /^MOOR-[0-9A-Z]{10}$/); assert.deepEqual([...d.endings].sort(), [...endings].sort()); assert.deepEqual([...d.found].sort(), [...found].sort()); for (const k of ['chapter', 'soup', 'lost']) assert.deepEqual(d.save[k], save[k], k); assert.ok(d.seen); assert.deepEqual(decode(c.toLowerCase()), d);
  }
  assert.equal(decode(encode({ save: null, endings: ['off'] })).save, null);
});
test('a code from before the finale was rebuilt still works', () => { const d = decode(OLD); assert.equal(d.save.chapter, 6); assert.equal(d.save.soup, 1); assert.deepEqual(d.endings, ['heat']); assert.deepEqual(d.found, ['box']); });
test('a mistyped code is refused', () => {
  const c = encode({ save: fresh(4), reach: 4, endings: ['cash'], found: ['box'], seen: true }); let bad = 0, n = 0; for (let i = 5; i < c.length; i++) for (const ch of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') if (ch !== c[i]) { n++; if (decode(c.slice(0, i) + ch + c.slice(i + 1))) bad++; } assert.ok(bad / n < 0.01, `${bad} of ${n}`);
  for (const t of ['', 'MOOR', 'MOOR-', 'MOOR-0000000000', 'POOL-0000000', null]) assert.equal(decode(t), null);
});
test('a save that makes no sense is put right', () => {
  for (let ch = 0; ch <= LAST; ch++) for (const lost of [undefined, 'Amir', ['Amir', 'Ruth'], ['Ruth', 'Ruth', 'Ruth', 'Ruth'], [], ['Nobody']]) { const s = mend({ chapter: ch, lost }); assert.ok(s.lost.length >= lostBy(ch).length); assert.ok(alive(s).includes('Amir')); }
  assert.equal(alive(fresh(LAST)).length, 2); assert.equal(partner(fresh(LAST)), 'Callum');
});
test('every clue can be found, and the best ending needs all of them', () => {
  const given = new Set([...code.matchAll(/learn\(([^)]*)\)/g)].flatMap(m => [...m[1].matchAll(/'(\w+)'/g)].map(q => q[1])).filter(k => CLUES[k])); for (const k of Object.keys(CLUES)) assert.ok(given.has(k) || new RegExp(`'${k}'`).test(src('sneak')), k); assert.deepEqual(Object.keys(W.NEEDS).sort(), Object.keys(CLUES).sort());
});
test('every ending says what happened, why it is called that, and how to find it', () => {
  assert.deepEqual(Object.keys(W.ENDINGS), ENDS); assert.equal(CHAPTERS.length, LAST + 1);
  for (const id of ENDS) { const e = W.ENDINGS[id]; assert.equal(e.happened.length, 2); assert.ok(e.hint && e.term && e.title); assert.ok(code.includes(`await ending('${id}'`), id); for (const P of ['Callum', 'Pauline', 'Ruth']) { const c = credits(id, ['Gordon', 'Sofia'], P); assert.equal(c.filter(r => r.a === 'You').length, 1); assert.ok(!JSON.stringify(c).includes('undefined')); } }
  assert.ok(MUSIC.length);
});
test('everything that the five of them did comes out', () => {
  const T = strings(W.TWIST).join('\n'), H = strings(W.HOUSE).join('\n'), O = strings(W.OFF).join('\n');
  for (const re of [/NETHERSEA/, /umpire/, /THE LAMB/, /mother\u2019s own car/, /THE POOL/, /saving the other one/, /SPORTS DAY/, /CREWE\. Tablets/]) assert.match(T, re);
  for (const re of [/Three cameras/, /forty padlocks/, /your son and your daughter/, /To Maureen Tull/, /point a gun/, /medical records/, /What\u2019s your name/, /made it up/, /cheats|never loses/]) assert.match(H, re);
  for (const re of [/I wrote those letters/, /I poisoned Crewe/, /whose car it was/, /I bought the pool/, /I cheat/, /Rosie Blake/]) assert.match(O, re);
  for (const n of Object.values(NAME)) assert.ok(text.includes(n), n);
});
test('people talk in plain sentences', () => {
  assert.ok(said.length > 400); for (const s of said) { assert.doesNotMatch(s, /  |[^\n]\s$|^\s|undefined|\.\.\.|;/, s); assert.doesNotMatch(s, /['"]/, 'a straight quote: ' + s); for (const q of s.split(/(?<=[.!?])\s+|\n+/)) assert.ok(q.split(' ').length <= 30, q); }
  for (const s of said) { const m = /^([A-Z][a-z]+): /.exec(s); if (m) assert.ok(m[1] === 'You' || VOICE[m[1]], s); }
});
test('everybody who can die has something to say first', () => { for (const p of ORDERS.all) { assert.ok(W.LAST[p], p); assert.ok(CAST[p].n); } for (const r of ['race', 'rings', 'hammer']) for (const p of ORDERS[r]) assert.ok(CAST[p], p); });
test('the other three games are only looked at', () => {
  for (const f of ['story', 'endings', 'scenes', 'places', 'main', 'words', 'state', 'sneak', 'hunt', 'sport', 'range', 'drive']) assert.ok(!/one-court-one-life-3|one-dart-one-life-1|one-blade-one-life-1/.test(src(f)), f);
  globalThis.localStorage = { getItem: () => '{broken' }; for (const f of [serveLast, dartLast, bladeLast]) assert.equal(f(), 'none'); globalThis.localStorage = { getItem: k => JSON.stringify(k.includes('blade') ? { ends: ['touche', 'feint'], last: 'feint' } : {}) }; assert.equal(bladeLast(), 'feint'); assert.equal(serveLast(), 'none'); delete globalThis.localStorage;
});
