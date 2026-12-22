// node test/balance.mjs [matches] [opponent]: bot versus opponents. Prints win rate, match length and rally length.
import { Match } from '../src/tennis/match.js';
import { Bot } from '../src/tennis/bot.js';
import { OPPONENTS } from '../src/tennis/opponents.js';
import { DT } from '../src/tennis/physics.js';
const N = Number(process.argv[2]) || 30;
export const seq = a => () => { // mulberry32
  a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a);
  t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
const SURF = { pruitt: 'grass', varga: 'hard', moss: 'clay', billie: 'grass', champion: 'sand' };
for (const name in OPPONENTS) if (!process.argv[3] || name === process.argv[3]) for (const skill of [0.2, 0.6, 1]) {
  let wins = 0, time = 0, pts = 0, strokes = 0, long = 0, unf = 0; const why = {};
  for (let g = 0; g < N; g++) {
    const rng = seq(g * 7919 + 13), m = new Match({ surface: SURF[name], opp: OPPONENTS[name], games: 3, rng, multiply: name === 'moss' }), bot = new Bot({ rng, skill });
    while (m.phase !== 'over' && m.t < 900) {
      m.step(bot.input(m), DT);
      for (const e of m.drain()) if (e.type === 'point') { pts++; strokes += e.strokes; const k = (e.w ? 'they ' : 'you ') + e.why; why[k] = (why[k] || 0) + 1; }
    }
    if (m.phase !== 'over') unf++;
    wins += m.score.winner === 0; time += m.t; long = Math.max(long, m.longest);
  }
  console.log(name.padEnd(9), 'skill', skill, 'win', (wins / N * 100).toFixed(0).padStart(3) + '%', 'min', (time / N / 60).toFixed(1), 'rally', (strokes / pts).toFixed(1), 'longest', long, unf ? 'UNFINISHED ' + unf : '',
    Object.entries(why).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${(v / pts * 100).toFixed(0)}`).join(', '));
}
