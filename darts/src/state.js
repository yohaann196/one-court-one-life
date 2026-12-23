// How far you have got, and what you have found out. Kept apart from every other game in the series.
export const KEY = 'one-dart-one-life-1';
export const CHAPTERS = ['One year ago', 'The first match: Colin', 'Between matches: four left', 'The second match: Rob', 'Midnight: two left', 'The final: Marcus'];
// Which endings of the table tennis game this player has seen, oldest first. It is only ever read, never written.
export const serveEndings = () => { try { const e = JSON.parse(localStorage.getItem('one-court-one-life-3'))?.endings; return Array.isArray(e) ? e : []; } catch { return []; } };
export const LAST = CHAPTERS.length - 1;
export const ENDS = ['checkout', 'bullseye', 'wrongbed', 'bust', 'gameshot'];
// Everything you can find out, in the words the pause menu uses.
export const CLUES = {
  headlight: 'Colin was followed back to the pub that night by a car with only one working headlight.',
  police: 'The police only checked the customers\u2019 cars. They didn\u2019t check anybody else\u2019s.',
  sheep: 'Maureen drove out to look for Katie that night. She says she hit a sheep at the bend, and didn\u2019t stop.',
  barn: 'All of Rob\u2019s sheep were locked in his barn that night. There were none outside.',
  cover: 'Maureen hasn\u2019t driven since Katie died. Her car is in the car park, under a cover.',
  scarf: 'Katie was wearing a red scarf when she was hit. It has never been found.',
  stone: 'There was stone dust in the dent in your bumper. You hit a gatepost, not a person.',
  car: 'Maureen\u2019s car has a broken headlight, and Katie\u2019s red scarf is caught behind the bumper. Maureen killed Katie, and she doesn\u2019t know.',
};
export const fresh = () => ({ chapter: 0, promise: 2, cp: null });
const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', IDS = Object.keys(CLUES), FIELDS = [['v', 2], ['seen', 1], ['has', 1], ['chapter', 3], ['reach', 3], ['promise', 2], ['endings', 5], ['found', 8]]; // 25 bits, then 10 to catch typing mistakes
const sum = bits => { let h = 11; for (const c of 'LAMB' + bits) h = (h * 31 + c.charCodeAt(0)) % 1021; return h.toString(2).padStart(10, '0'); };
const mask = (all, some) => all.reduce((m, k, i) => m | (some.includes(k) ? 1 << i : 0), 0), unmask = (all, m) => all.filter((_, i) => m >> i & 1);
export function encode({ save, reach = 0, endings = [], found = [], seen = false }) {
  const d = { v: 1, seen: seen ? 1 : 0, has: save ? 1 : 0, chapter: save?.chapter || 0, reach, promise: save?.promise ?? 2, endings: mask(ENDS, endings), found: mask(IDS, found) }, bits = FIELDS.map(([k, n]) => d[k].toString(2).padStart(n, '0')).join('');
  return 'LAMB-' + (bits + sum(bits)).match(/.{5}/g).map(b => A[parseInt(b, 2)]).join('');
}
export function decode(text) {
  const m = /^LAMB\s*-?\s*([0-9A-Z]{7})$/.exec(String(text || '').trim().toUpperCase()); if (!m) return null; const chars = m[1].replace(/O/g, '0').replace(/[IL]/g, '1'); if ([...chars].some(c => !A.includes(c))) return null;
  const all = [...chars].map(c => A.indexOf(c).toString(2).padStart(5, '0')).join(''), bits = all.slice(0, 25); if (sum(bits) !== all.slice(25)) return null; const d = {}; let i = 0; for (const [k, n] of FIELDS) { d[k] = parseInt(bits.slice(i, i + n), 2); i += n; } if (d.v !== 1) return null;
  return { seen: !!d.seen, reach: Math.min(LAST, d.reach), endings: unmask(ENDS, d.endings), found: unmask(IDS, d.found), save: d.has ? { ...fresh(), chapter: Math.min(LAST, d.chapter), promise: Math.min(2, d.promise) } : null };
}
