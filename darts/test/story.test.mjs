import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { serveLast, CLUES, CHAPTERS, ENDS, LAST, fresh, encode, decode } from '../src/state.js';
import * as W from '../src/words.js';
import * as X from '../src/explore.js';
import { CAST, SEATS, SKILL, LEFT, VOICE } from '../src/cast.js';
import { credits, MUSIC } from '../src/credits.js';

const src = n => readFileSync(new URL(`../src/${n}.js`, import.meta.url), 'utf8'), code = ['story', 'endings', 'scenes', 'match'].map(src).join('\n');
const strings = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (typeof v === 'function') { strings(v(true), out); strings(v(false), out); } else if (v && typeof v === 'object') Object.values(v).forEach(x => strings(x, out)); return out; };
const said = [...strings({ ...W, X: { ...X } }), ...[...code.matchAll(/'((?:You|Maureen|Marcus|Colin|Rob|Jean|Katie|Gemma|Len|Anita): (?:[^'\\]|\\.)*)'/g)].map(m => JSON.parse('"' + m[1].replace(/"/g, '\\"') + '"'))];

test('a save code brings everything back', () => {
  for (const [endings, found, chapter, promise, seen] of [[[], [], 0, 2, false], [ENDS, Object.keys(CLUES), LAST, 0, true], [['bust', 'checkout'], ['car', 'barn'], 3, 1, true]]) {
    const c = encode({ save: { ...fresh(), chapter, promise }, reach: LAST, endings, found, seen }), d = decode(c); assert.match(c, /^LAMB-[0-9A-Z]{7}$/); assert.deepEqual([...d.endings].sort(), [...endings].sort()); assert.deepEqual([...d.found].sort(), [...found].sort()); assert.equal(d.save.chapter, chapter); assert.equal(d.save.promise, promise); assert.equal(d.seen, seen); assert.equal(d.reach, LAST); assert.deepEqual(decode(c.toLowerCase().replace('-', ' ')), d);
  }
  assert.equal(decode(encode({ save: null, endings: ['bust'] })).save, null);
});
test('a mistyped code is refused', () => {
  const c = encode({ save: { ...fresh(), chapter: 4 }, reach: 4, endings: ['bust'], found: ['car'], seen: true }); let let_in = 0, n = 0; for (let i = 5; i < c.length; i++) for (const ch of '0123456789ABCDEFGHJKMNPQRSTVWXYZ') if (ch !== c[i]) { n++; if (decode(c.slice(0, i) + ch + c.slice(i + 1))) let_in++; } assert.ok(let_in / n < 0.01, `${let_in} of ${n}`);
  for (const t of ['', 'LAMB', 'LAMB-', 'LAMB-0000000', 'hello', null, 'LAMB-!!!!!!!']) assert.equal(decode(t), null);
});
test('every clue can be found, and every clue is real', () => {
  const given = new Set([...code.matchAll(/learn\('(\w+)'\)/g)].map(m => m[1]).concat(Object.values(W.FOUR).map(f => f.clue), W.WATCH.map(w => w.clue)).filter(Boolean)); assert.deepEqual([...given].sort(), Object.keys(CLUES).sort());
  for (const m of code.matchAll(/knows\('(\w+)'\)/g)) assert.ok(CLUES[m[1]], m[1]);
});
test('every ending says what happened, why it is called that, and how to find it', () => {
  assert.deepEqual(Object.keys(W.ENDINGS), ENDS); assert.equal(CHAPTERS.length, LAST + 1); for (const id of ENDS) { const e = W.ENDINGS[id]; for (const k of [true, false]) for (const p of e.happened(k)) assert.ok(p && p.length > 20, id); assert.ok(e.hint && e.term && e.title); assert.ok(code.includes(`await ending('${id}')`)); const c = credits(id); assert.equal(c.filter(r => r.a === 'You').length, 1); }
});
test('nobody is told who killed Katie before they have found out', () => { for (const id of ENDS.slice(1)) assert.doesNotMatch(W.ENDINGS[id].happened(false).join(' '), /own car|own daughter|Maureen\u2019s car/); for (const id of ENDS) assert.doesNotMatch(W.ENDINGS[id].hint, /scarf|Maureen\u2019s car|own car/); });
test('people talk in plain sentences', () => {
  assert.ok(said.length > 250); for (const s of said) { assert.doesNotMatch(s, /  |\s$|^\s|undefined|\.\.\.|;/, s); assert.doesNotMatch(s, /['"]/, 'a straight quote: ' + s); for (const q of s.split(/(?<=[.!?])\s+/)) assert.ok(q.split(' ').length <= 30, q); }
  for (const s of said) { const m = /^([A-Z][a-z]+): /.exec(s); if (m) assert.ok(CAST[m[1]] || m[1] === 'You', s); }
});
test('everybody is somewhere', () => {
  for (const id of Object.keys(CAST)) { assert.ok(VOICE[id]); if (id !== 'You') assert.ok(CAST[id].full && CAST[id].job); } for (const l of Object.values(LEFT)) for (const p of l) assert.ok(SEATS[p]); for (const p of ['Colin', 'Rob', 'Marcus']) { const L = W.LINES[p]; assert.ok(SKILL[p] && CAST[p].flight); for (const k of ['good', 'mine', 'bad', 'wall', 'again', 'safe', 'miss', 'brace', 'brace2', 'fine', 'cut']) assert.ok(L[k].length, p + k); for (const k of ['head', 'body', 'leave', 'sorry', 'cold']) assert.ok(L[k], p + k); }
  assert.ok(SKILL.Colin > SKILL.Rob && SKILL.Rob > SKILL.Marcus && SKILL.Marcus > SKILL.Jean); assert.equal(MUSIC.length, 7);
});
test('the other games are only borrowed from, and nobody dead turns up', () => {
  assert.deepEqual(Object.keys(W.PAPER.news).sort(), ['ends', 'let', 'none', 'retired', 'return', 'serve', 'walkover']);
  for (const [id, n] of Object.entries(W.PAPER.news)) { const t = n.says.join(' '); assert.ok(n.head.length <= 3 && n.head.every(l => l.length <= 16)); assert.ok(t.includes('Lorna Fenwick') && t.includes('Nethersea'), id); assert.equal(t.includes('the building was empty'), id !== 'let', id); } // the truth always gets out, but only LET puts a stop to it
  for (const f of ['story', 'endings', 'scenes', 'match', 'main', 'cast', 'words', 'explore', 'credits', 'state']) assert.doesNotMatch(src(f), /Billie|one-court-one-life-3/, f);
  for (const k of ['good', 'mine', 'bad']) assert.ok(W.LINES.Katie[k].length); assert.ok(SKILL.Katie < SKILL.Marcus && SKILL.Katie > SKILL.Jean && CAST.Katie.flight);
  const after = d => { globalThis.localStorage = { getItem: () => typeof d === 'string' ? d : JSON.stringify(d) }; return serveLast(); };
  assert.equal(after('{broken'), 'none'); assert.equal(after({ endings: ['serve', 'let'] }), 'let'); assert.equal(after({ endings: ['serve', 'let'], last: 'serve' }), 'serve'); assert.equal(after({ endings: [] }), 'none'); delete globalThis.localStorage; assert.equal(serveLast(), 'none');
});
