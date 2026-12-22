// node test/balance.mjs : bots of three abilities against everybody.
import { Match } from '../src/pong/match.js'; import { Bot } from '../src/pong/bot.js'; import { OPPONENTS, eased } from '../src/pong/opponents.js';
const seq = a => () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
for (const id in OPPONENTS) for (const skill of [0.35, 0.6, 0.85]) { let w = 0, s = 0, n = 0, t = 0; const why = {}, N = 40;
  for (let g = 0; g < N; g++) { const rng = seq(g * 31 + 5), m = new Match({ opp: eased(id), rng }), b = new Bot({ rng, skill }); while (m.phase !== 'over' && m.t < 1500) { m.hold = false; m.step(b.input(m)); for (const e of m.drain()) if (e.type === 'point') { n++; s += e.strokes; const k = (e.w ? 'far' : 'near') + ' ' + e.why; why[k] = (why[k] || 0) + 1; } } w += m.score.winner === 0; t += m.t; }
  console.log(id.padEnd(7), skill, 'win', (w / N * 100 | 0) + '%', 'strokes', (s / n).toFixed(1), 'pts', (n / N).toFixed(0), 'mins', (t / N / 60).toFixed(1), Object.entries(why).map(([k, v]) => k + ' ' + (v / n * 100 | 0)).join(', ')); }
