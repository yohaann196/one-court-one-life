// The same five people are behind all three games. Each game has to leave enough clues for somebody to work it out later.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { LIST, CAFE, RIPOSTE, ENDINGS as BLADE } from '../../blade/src/words.js';
import { CODA, ENDINGS as DARTS } from '../../darts/src/words.js';
import { ORDER } from '../order.js';

const root = new URL('../../', import.meta.url), walk = d => readdirSync(d).flatMap(f => statSync(new URL(f, d)).isDirectory() ? walk(new URL(f + '/', d)) : f.endsWith('.js') ? [readFileSync(new URL(f, d), 'utf8')] : []);
const said = g => walk(new URL(g + '/src/', root)).join('\n').replace(/\\u([0-9a-f]{4})/g, (m, h) => String.fromCharCode(parseInt(h, 16))), GAMES = ['ping-pong', 'darts', 'blade'], letters = s => [...s.toLowerCase().replace(/[^a-z]/g, '')].sort().join('');
const FAKE = { 'Constance Ashby': 'Nancy Beth Casso', 'Hugo Lane': 'Noel Haug', 'Ines Marlow': 'Lewis Moran', 'Victor Hale': 'Olive Chart', 'Margot Quill': 'Marq Guillot' };

test('the names on the list are the real names, mixed up', () => { for (const [real, fake] of Object.entries(FAKE)) { assert.equal(letters(real), letters(fake), real); assert.ok(LIST.body.includes(fake.toUpperCase()), fake); assert.ok(!LIST.body.toLowerCase().includes(real.toLowerCase()), real); } });
test('every one of the five turns up in all three games', () => {
  const HABIT = { ashby: /stir/i, hugo: /laugh/i, marlow: /pen\b/, hale: /straight|deserve/i, quill: /cried|crying/i }; for (const g of GAMES) for (const [who, re] of Object.entries(HABIT)) assert.match(said(g), re, `${who} in ${g}`);
  for (const g of ['ping-pong', 'darts']) for (const n of ['Constance Ashby', 'Hugo', 'Dr Marlow', 'Victor Hale', 'Margot Quill']) assert.ok(said(g).includes(n), `${n} in ${g}`);
});
test('nobody in the story ever works out who they are', () => { for (const n of Object.keys(FAKE)) for (const t of [...CODA.known, ...CODA.unknown, ...CODA.talk, ...CODA.list, ...CAFE.look, ...CAFE.say, ...Object.values(BLADE).flatMap(e => e.happened), ...Object.values(DARTS).flatMap(e => [...e.happened(true), ...e.happened(false)])]) assert.ok(!t.includes(n), t); assert.match(RIPOSTE.end.join(' '), /nobody with those names exists/); });
test('Maureen was pushed into it, and so was the umpire', () => { for (const e of Object.values(DARTS)) for (const k of [true, false]) assert.match(e.happened(k).join(' '), /sent Maureen the list/); assert.match(said('ping-pong'), /They\u2019ve got my son/); assert.doesNotMatch(CODA.unknown.join(' '), /own car|Maureen/); });
test('in darts, it is not Maureen\u2019s idea, and she says so', () => { assert.match(said('darts'), /It wasn\u2019t my idea/); assert.match(said('darts'), /Whose idea was this, Maureen/); assert.match(said('darts'), /glimpse\(\)/); });
test('every game says which order to play them in', () => { assert.match(ORDER, /1st.*any order.*2nd.*One Life Too Many/s); for (const g of [...GAMES, 'too-many']) assert.match(said(g), /series', ORDER,/, g); });
test('the first three games say what your goal is, and that the last game explains the rest', () => { for (const g of GAMES) { const t = said(g); assert.match(t, /'Before you start', \['<b>Your goal is to stay alive/, g); assert.match(t, /, LATER\], \['Start'\]/, g); assert.match(t, /more: STILL/, g); assert.doesNotMatch(t, /What.{1,6}s going on\?'/, g); } });
