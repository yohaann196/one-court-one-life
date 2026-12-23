// Everybody who played, in the order they left, and who put them forward. Then the people who made the parts.
import { CAST } from './cast.js';
export const SENT = { kitts: 'his flatmates', fenwick: 'her landlord', lindgren: 'his business partner', duarte: 'the rest of the band', rourke: 'a client', pelletier: 'her ex-husband', oyelaran: 'his daughter', pruitt: 'his wife', szabo: 'her running club', osei: 'her sister', abendroth: 'her son', varga: 'herself', takeda: 'her husband', moss: 'his brother' };
export const MUSIC = [['Darkest Child', 'the title'], ['Decline', 'the kitchen, and the ward'], ['Chase Pulse', 'round one'], ['Impending Boom', 'the quarter-final'], ['Volatile Reaction', 'the semi-final'], ['At Rest', 'home, and dawn'], ['Lost Time', 'the final'], ['Gymnop\u00e9die No. 1 (Satie)', 'this']];
export function credits({ name, you, her, champion }) {
  const nm = name[0] + name.slice(1).toLowerCase(), out = [{ big: 'ONE SERVE, ONE LIFE' }, { h: 'In order of leaving' }];
  for (const k in SENT) out.push({ a: CAST[k].full, b: 'put forward by ' + SENT[k] });
  const me = { a: nm, b: 'put forward by Danny, a brother', c: you }, bil = { a: 'Billie Marsh', b: 'put forward by nobody', c: her }; out.push(...(champion ? [bil, me] : [me, bil]));
  out.push({ h: 'Music' }, { p: 'by Kevin MacLeod, incompetech.com' }); for (const [t, w] of MUSIC) out.push({ a: '\u201C' + t + '\u201D', b: w });
  out.push({ p: 'Licensed under Creative Commons: By Attribution 4.0\ncreativecommons.org/licenses/by/4.0\nShortened, levelled and looped for this game.' }, { h: 'Made with' }, { p: 'three.js (MIT)\nJersey 10 and Old Standard TT (SIL Open Font License)' }, { p: 'Every other sound, and every picture, is worked out by your computer as you play.' }, { p: 'Katie Tull, The Lamb and The Moor Post come from One Dart, One Life. Haddad Locksmiths comes from One Blade, One Life.' }, { gap: 1 }, { p: 'Nobody at Nethersea was ever picked at random.' });
  return out;
}
