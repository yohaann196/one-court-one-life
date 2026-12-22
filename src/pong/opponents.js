// How each of them plays. Fear is applied on top, by the round.
export const OPPONENTS = {
  pruitt: { speed: 1.75, react: 0.24, err: 0.12, flub: 0.16, aggr: 0.25, pace: 5.0, chop: 0.22, drop: 0.03 },
  varga:  { speed: 2.2, react: 0.18, err: 0.1, flub: 0.1, aggr: 0.45, pace: 5.7, chop: 0.16, drop: 0.07 },
  moss:   { speed: 2.4, react: 0.17, err: 0.1, flub: 0.09, aggr: 0.62, pace: 6.4, chop: 0.06, drop: 0.04 },
  billie: { speed: 2.6, react: 0.16, err: 0.09, flub: 0.08, aggr: 0.5, pace: 6.1, chop: 0.14, drop: 0.08 },
};
export function eased(id, deaths = 0) { const o = { ...OPPONENTS[id] }, k = Math.min(5, deaths); o.speed *= 1 - 0.045 * k; o.pace *= 1 - 0.025 * k; o.flub *= 1 + 0.18 * k; o.err *= 1 + 0.08 * k; return o; }
