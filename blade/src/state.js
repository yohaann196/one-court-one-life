// How far you have got, and what you have found out. Kept apart from every other game in the series.
export const KEY = 'one-blade-one-life-1';
export const CHAPTERS = ['Thursday: the lesson', 'The first fight', 'The changing room', 'The second fight', 'The last night', 'The last fight'];
export const LAST = CHAPTERS.length - 1;
export const ENDS = ['riposte', 'feint', 'salute', 'touche'];
// How the other two games last ended for this player. Only ever read, never written.
const peek = (key, list) => { try { const d = JSON.parse(localStorage.getItem(key)) || {}, e = Array.isArray(d[list]) ? d[list] : []; return e.includes(d.last) ? d.last : e.at(-1) || 'none'; } catch { return 'none'; } };
export const serveLast = () => peek('one-court-one-life-3', 'endings'), dartLast = () => peek('one-dart-one-life-1', 'ends');
// Everything you can find out, in the words the pause menu uses.
export const CLUES = {
  trick: 'Sam can pretend to be stabbed. The sword goes under one arm, and it looks real from the front.',
  photo: 'Dev had a photo in his pocket. On the back, it said that he was fighting for Grace.',
  alive: 'Grace could still see Dev moving on her screen, after he was dead.',
  shoes: 'Omar bought his daughter Layla a pair of yellow trainers for her birthday. She wears them every day.',
  pairs: 'They took people who love each other, and put one of them on each side of the pool. Everybody is fighting to save somebody who is already out there.',
  clip: 'You can open the padlock on your mask with the hair clip that Omar gave you.',
  loop: 'The video of Sam in the chair was filmed before the first fight. It keeps starting again.',
  sam: 'Sam always taps the floor twice before a fight. The last person on the other side does the same thing. It\u2019s Sam.',
};
export const fresh = () => ({ chapter: 0, told: 2, cp: null });
const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', IDS = Object.keys(CLUES), FIELDS = [['v', 2], ['seen', 1], ['has', 1], ['chapter', 3], ['reach', 3], ['told', 2], ['endings', 4], ['found', 8], ['pad', 1]]; // 25 bits, then 10 to catch typing mistakes
const sum = bits => { let h = 11; for (const c of 'POOL' + bits) h = (h * 31 + c.charCodeAt(0)) % 1021; return h.toString(2).padStart(10, '0'); };
const mask = (all, some) => all.reduce((m, k, i) => m | (some.includes(k) ? 1 << i : 0), 0), unmask = (all, m) => all.filter((_, i) => m >> i & 1);
export function encode({ save, reach = 0, endings = [], found = [], seen = false }) {
  const d = { v: 1, seen: seen ? 1 : 0, has: save ? 1 : 0, chapter: save?.chapter || 0, reach, told: save?.told ?? 2, endings: mask(ENDS, endings), found: mask(IDS, found), pad: 0 }, bits = FIELDS.map(([k, n]) => d[k].toString(2).padStart(n, '0')).join('');
  return 'POOL-' + (bits + sum(bits)).match(/.{5}/g).map(b => A[parseInt(b, 2)]).join('');
}
export function decode(text) {
  const m = /^P[O0][O0]L\s*-?\s*([0-9A-Z]{7})$/.exec(String(text || '').trim().toUpperCase()); if (!m) return null; const chars = m[1].replace(/O/g, '0').replace(/[IL]/g, '1'); if ([...chars].some(c => !A.includes(c))) return null;
  const all = [...chars].map(c => A.indexOf(c).toString(2).padStart(5, '0')).join(''), bits = all.slice(0, 25); if (sum(bits) !== all.slice(25)) return null; const d = {}; let i = 0; for (const [k, n] of FIELDS) { d[k] = parseInt(bits.slice(i, i + n), 2); i += n; } if (d.v !== 1) return null;
  return { seen: !!d.seen, reach: Math.min(LAST, d.reach), endings: unmask(ENDS, d.endings), found: unmask(IDS, d.found), save: d.has ? { ...fresh(), chapter: Math.min(LAST, d.chapter), told: Math.min(2, d.told) } : null };
}
