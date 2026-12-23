// Everybody who was there, in the order they left, and then the people who made the parts.
import { CAST, PAIRS, dead } from './cast.js';
export const MUSIC = [['Darkest Child', 'the title'], ['At Rest', 'the church hall'], ['Decline', 'the changing room'], ['Chase Pulse', 'the first fight'], ['Volatile Reaction', 'the second fight'], ['Lost Time', 'the last fight'], ['Gymnop\u00e9die No. 1 (Satie)', 'this']];
const FATE = { riposte: { You: 'went home', Sam: 'went home' }, feint: { You: 'went home', Sam: 'went home, after pretending to die' }, salute: { You: 'killed by Sam', Sam: 'went home' }, touche: { Sam: 'killed by you', You: 'went home' } };
export function credits(id) {
  const out = [{ big: 'ONE BLADE, ONE LIFE' }, { h: 'In order of leaving' }]; for (const n of dead(6)) out.push({ a: CAST[n].full, b: CAST[n].job, c: 'fighting for ' + CAST[PAIRS[n]].full.split(' ')[0] }); for (const n in FATE[id]) out.push({ a: n === 'You' ? 'You' : CAST[n].full, b: n === 'You' ? 'fighting for Sam' : 'fighting for you', c: FATE[id][n] });
  out.push({ h: 'Music' }, { p: 'by Kevin MacLeod, incompetech.com' }); for (const [t, w] of MUSIC) out.push({ a: '\u201C' + t + '\u201D', b: w });
  out.push({ p: 'Licensed under Creative Commons: By Attribution 4.0\ncreativecommons.org/licenses/by/4.0\nShortened, levelled and looped for this game.' }, { h: 'Made with' }, { p: 'three.js (MIT)\nJersey 10 and Old Standard TT (SIL Open Font License)' }, { p: 'Every other sound, and every picture, is worked out by your computer as you play.' }, { p: 'Lorna Fenwick and Pruitt\u2019s Conservatories come from One Serve, One Life. The Lamb and the Hollins family come from One Dart, One Life.' }, { gap: 1 }, { p: 'Ready when you are.' }); return out;
}
