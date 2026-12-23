// How far you have got, and what you have found out. Kept apart from every other game in the series.
import { ORDERS, PLAYERS } from './games.js';
export const KEY = 'one-life-too-many-1';
export const CHAPTERS = ['The taxi', 'Drinks', 'The first course', 'The main course', 'Between the courses', 'Dessert', 'The last bet'];
export const LAST = CHAPTERS.length - 1;
export const ENDS = ['off', 'heat', 'cash', 'wins'];
export { serveLast, dartLast, bladeLast } from '../../engine/others.js'; // how the other three games last ended for this player
// Everything you can find out, in the words the pause menu uses.
export const CLUES = {
  key: 'Joel was in the race with Rosie. She came back to help him, and that\u2019s why she came last. He has a key to the gym, and he will use it if you tell him to.',
  box: 'Constance cheats. She has a black box that decides who comes last. Ines doesn\u2019t know.',
  next: 'Hugo is on Constance\u2019s list of players for next year. He has run out of money, and he thinks that they\u2019re his friends.',
  bills: 'Hugo paid for everything: the guns, the swimming pool, and the cameras at The Lamb.',
  notes: 'Ines knew that Katie Tull was killed by her own mother\u2019s car. She told Constance, and nobody else. She can\u2019t stand being wrong.',
  files: 'Victor thinks that every player has done something wrong. But Rosie couldn\u2019t drive, so his file about her was made up.',
  mirror: 'Margot practises how to cry. She finds the players through her charity, and she never asks what they\u2019re called.',
};
export const fresh = (chapter = 0) => ({ chapter, cp: null, chips: 8, soup: 0, bets: 0, lent: 0, lost: lostBy(chapter), ease: 0 });
// Who would have died by the start of each chapter, if you never helped anybody
export function lostBy(ch) { const lost = []; if (ch > 2) lost.push('Gordon', 'Pauline'); if (ch > 3) lost.push('Sofia'); if (ch > 5) lost.push('Ruth'); return lost; }
export const alive = s => PLAYERS.filter(p => !s.lost.includes(p));
export const partner = s => alive(s).find(p => p !== 'Amir') || 'Callum';
// What has to have happened before a chapter can start. A save that makes no sense goes back to the usual story.
export function mend(s) { const want = lostBy(s.chapter).length, ok = Array.isArray(s.lost) && s.lost.length >= want && s.lost.every(p => ORDERS.all.includes(p)) && !s.lost.includes('Amir') && new Set(s.lost).size === s.lost.length; return { ...fresh(s.chapter), ...s, lost: ok ? s.lost.slice(0, Math.max(want, s.cp ? s.lost.length : want)) : lostBy(s.chapter) }; }
const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', IDS = Object.keys(CLUES), DIE = ORDERS.all; // 0 is nobody
const FIELDS = [['v', 2], ['seen', 1], ['has', 1], ['chapter', 3], ['reach', 3], ['endings', 4], ['found', 7], ['chips', 5], ['soup', 1], ['bets', 2], ['lent', 1], ['l1', 3], ['l2', 3], ['l3', 3], ['pad', 1]]; // 40 bits, then 10 to catch typing mistakes
const sum = bits => { let h = 11; for (const c of 'MOOR' + bits) h = (h * 31 + c.charCodeAt(0)) % 1021; return h.toString(2).padStart(10, '0'); };
const mask = (all, some) => all.reduce((m, k, i) => m | (some.includes(k) ? 1 << i : 0), 0), unmask = (all, m) => all.filter((_, i) => m >> i & 1);
export function encode({ save, reach = 0, endings = [], found = [], seen = false }) {
  const L = (save?.lost || []).filter(p => p !== 'Gordon'), n = i => L[i] ? DIE.indexOf(L[i]) + 1 : 0;
  const d = { v: 1, seen: seen ? 1 : 0, has: save ? 1 : 0, chapter: save?.chapter || 0, reach, endings: mask(ENDS, endings), found: mask(IDS, found), chips: Math.min(31, save?.chips ?? 8), soup: save?.soup || 0, bets: Math.min(3, save?.bets || 0), lent: save?.lent ? 1 : 0, l1: n(0), l2: n(1), l3: n(2), pad: 0 };
  const bits = FIELDS.map(([k, w]) => d[k].toString(2).padStart(w, '0')).join(''); return 'MOOR-' + (bits + sum(bits)).match(/.{5}/g).map(b => A[parseInt(b, 2)]).join('');
}
export function decode(text) {
  const m = /^M[O0][O0]R\s*-?\s*([0-9A-Z]{10})$/.exec(String(text || '').trim().toUpperCase()); if (!m) return null; const chars = m[1].replace(/O/g, '0').replace(/[IL]/g, '1'); if ([...chars].some(c => !A.includes(c))) return null;
  const all = [...chars].map(c => A.indexOf(c).toString(2).padStart(5, '0')).join(''), bits = all.slice(0, 40); if (sum(bits) !== all.slice(40)) return null; const d = {}; let i = 0; for (const [k, n] of FIELDS) { d[k] = parseInt(bits.slice(i, i + n), 2); i += n; } if (d.v !== 1) return null;
  const chapter = Math.min(LAST, d.chapter), lost = [d.l1, d.l2, d.l3].map(q => DIE[q - 1]).filter(Boolean); if (chapter > 2) lost.unshift('Gordon');
  return { seen: !!d.seen, reach: Math.min(LAST, d.reach), endings: unmask(ENDS, d.endings), found: unmask(IDS, d.found), save: d.has ? mend({ ...fresh(chapter), chips: d.chips, soup: d.soup, bets: d.bets, lent: d.lent, lost }) : null };
}
