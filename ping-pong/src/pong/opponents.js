// How each of them plays. Fear is applied on top, by the round.
export const OPPONENTS = {
  pruitt: { speed: 0.8, react: 0.24, err: 0.11, flub: 0.12, aggr: 0.2, pace: 4.7, chop: 0.2, drop: 0.03 },
  varga:  { speed: 1.08, react: 0.18, err: 0.09, flub: 0.075, aggr: 0.36, pace: 5.3, chop: 0.16, drop: 0.07 },
  moss:   { speed: 1.18, react: 0.17, err: 0.1, flub: 0.1, aggr: 0.5, pace: 5.9, chop: 0.06, drop: 0.04 },
  billie: { speed: 1.32, react: 0.16, err: 0.08, flub: 0.08, aggr: 0.45, pace: 5.9, chop: 0.14, drop: 0.08 },
  // Family and friends, years before any of it. Only in "Just the ping-pong".
  mum:    { speed: 0.78, react: 0.25, err: 0.11, flub: 0.13, aggr: 0.15, pace: 4.6, chop: 0.2, drop: 0.03 },
  danny:  { speed: 1.0, react: 0.19, err: 0.1, flub: 0.1, aggr: 0.45, pace: 5.1, chop: 0.08, drop: 0.05 },
  bee:    { speed: 1.15, react: 0.17, err: 0.085, flub: 0.09, aggr: 0.32, pace: 5.3, chop: 0.14, drop: 0.06 },
  dad:    { speed: 1.28, react: 0.16, err: 0.08, flub: 0.085, aggr: 0.42, pace: 5.6, chop: 0.16, drop: 0.08 },
};
export function eased(id, deaths = 0) { const o = { ...OPPONENTS[id] }, k = Math.min(5, deaths); o.speed *= 1 - 0.07 * k; o.pace *= 1 - 0.042 * k; o.flub *= 1 + 0.32 * k; o.err *= 1 + 0.08 * k; return o; }
