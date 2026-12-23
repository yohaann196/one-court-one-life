// Progress, written small enough to fit in a code you can copy down: ARLEN-7K2MQ9X4.
// The same code is kept in the page's address, so a bookmark remembers it even if the browser does not.
export const ENDS = ['let', 'walkover', 'return', 'serve', 'ends', 'retired'];
const A = '0123456789ABCDEFGHJKMNPQRSTVWXYZ', PAPERS = ['invite', 'rules', 'programme', 'pruitt', 'varga', 'moss', 'payments', 'gloves', 'marsh', 'yours'];
const FIELDS = [['v', 2], ['past', 1], ['said', 2], ['has', 1], ['chapter', 4], ['reach', 4], ['endings', 6], ['found', 10]];
const sum = (name, bits) => { let h = 7; for (const c of name + '|' + bits) h = (h * 31 + c.charCodeAt(0)) % 1021; return h.toString(2).padStart(10, '0'); };
const mask = (all, some) => all.reduce((m, k, i) => m | (some.includes(k) ? 1 << i : 0), 0), unmask = (all, m) => all.filter((_, i) => m >> i & 1);
// g: { past: { done, said }, reach, endings, save }
export function encode(g) {
  const s = g.save, d = { v: 1, past: g.past?.done ? 1 : 0, said: g.past?.said || 0, has: s ? 1 : 0, chapter: s?.chapter || 0, reach: g.reach || 0, endings: mask(ENDS, g.endings || []), found: mask(PAPERS, s?.found || []) };
  const name = s?.name || g.name || 'ARLEN', bits = FIELDS.map(([k, n]) => d[k].toString(2).padStart(n, '0')).join(''), all = bits + sum(name, bits); return name + '-' + all.match(/.{5}/g).map(b => A[parseInt(b, 2)]).join('');
}
export function decode(text) {
  const t = String(text || '').trim().toUpperCase(), m = /^([A-Z' -]{1,9})\s*-\s*([0-9A-Z]{8})$/.exec(t); if (!m) return null; const name = m[1].trim(), chars = m[2].replace(/O/g, '0').replace(/[IL]/g, '1'); if ([...chars].some(c => !A.includes(c))) return null;
  const all = [...chars].map(c => A.indexOf(c).toString(2).padStart(5, '0')).join(''), bits = all.slice(0, 30); if (sum(name, bits) !== all.slice(30)) return null; const d = {}; let i = 0; for (const [k, n] of FIELDS) { d[k] = parseInt(bits.slice(i, i + n), 2); i += n; } if (d.v !== 1) return null;
  return { name, past: { done: !!d.past, said: Math.min(2, d.said) }, reach: Math.min(9, d.reach), endings: unmask(ENDS, d.endings), save: d.has ? { name, chapter: Math.min(9, d.chapter), found: unmask(PAPERS, d.found) } : null };
}
// The one thing nobody can clear out of your head.
export const remembers = t => /CRISP|CHIP/i.test(t || '');
