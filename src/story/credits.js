// Everybody who played, in the order they left, and who put them forward. Then the people who made the parts.
import { CAST } from './cast.js';
export const SENT = { kitts: 'his flatmates', fenwick: 'her landlord', lindgren: 'his business partner', duarte: 'the rest of the band', rourke: 'a client', pelletier: 'her ex-husband', oyelaran: 'his daughter', pruitt: 'his wife', szabo: 'her running club', osei: 'her sister', abendroth: 'her son', varga: 'herself', takeda: 'her husband', moss: 'his brother' };
export const MUSIC = [['Darkest Child', 'the title'], ['Decline', 'the ward'], ['Chase Pulse', 'round one'], ['Impending Boom', 'the quarter-final'], ['Volatile Reaction', 'the semi-final'], ['At Rest', 'dawn'], ['Lost Time', 'the final'], ['Gymnop\u00e9die No. 1 (Satie)', 'this']];
const HER = { let: 'walked out', return: 'went home, once she had filled in the form', walkover: 'stayed', champion: 'shot, second in the final' };
export function credits({ id, name, you }) {
  const nm = name[0] + name.slice(1).toLowerCase(), out = [{ big: 'ONE COURT, ONE LIFE' }, { h: 'In order of leaving' }];
  for (const k in SENT) out.push({ a: CAST[k].full, b: 'put forward by ' + SENT[k] });
  const me = { a: nm, b: 'put forward by a brother', c: you }, her = { a: 'Billie Marsh', b: 'put forward by nobody', c: HER[id] }; out.push(...(id === 'champion' ? [her, me] : [me, her]));
  out.push({ h: 'Music' }, { p: 'by Kevin MacLeod, incompetech.com' }); for (const [t, w] of MUSIC) out.push({ a: '\u201C' + t + '\u201D', b: w });
  out.push({ p: 'Licensed under Creative Commons: By Attribution 4.0\ncreativecommons.org/licenses/by/4.0\nShortened, levelled and looped for this game.' }, { h: 'Made with' }, { p: 'three.js (MIT)\nJersey 10 and Old Standard TT (SIL Open Font License)' }, { p: 'Every other sound, and every picture, is worked out by your computer as you play.' }, { gap: 1 }, { p: 'Nobody at Nethersea was ever picked at random.' });
  return out;
}
