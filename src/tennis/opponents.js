// How each of them plays. (Who they are lives in story/script.js.)
export const OPPONENTS = {
  pruitt:   { power: 21.5, speed: 4.4, react: 0.34, err: 1.1, flub: 0.14, aggr: 0.22, net: 0.02, slice: 0.22, lob: 0.1, drop: 0.02, serve: 27, serveErr: 0.5 },
  varga:    { power: 25, speed: 4.8, react: 0.28, err: 1.0, flub: 0.11, aggr: 0.5, net: 0.22, slice: 0.12, lob: 0.04, drop: 0.05, serve: 32, serveErr: 0.52 },
  moss:     { power: 24, speed: 4.1, react: 0.34, err: 1.0, flub: 0.13, aggr: 0.42, net: 0.02, slice: 0.18, lob: 0.12, drop: 0.05, serve: 30, serveErr: 0.5 },
  billie:   { power: 27, speed: 4.9, react: 0.25, err: 0.88, flub: 0.085, aggr: 0.55, net: 0.1, slice: 0.1, lob: 0.05, drop: 0.05, serve: 34, serveErr: 0.5 },
  champion: { power: 28, speed: 5.2, react: 0.23, err: 0.82, flub: 0.07, aggr: 0.6, net: 0.05, slice: 0.12, lob: 0.06, drop: 0.05, serve: 35, serveErr: 0.48 },
};
// Each death ("let") takes the edge off, quietly.
export function eased(name, deaths) {
  const o = { ...OPPONENTS[name] }, k = Math.min(5, deaths);
  o.power *= 1 - 0.022 * k; o.speed *= 1 - 0.03 * k; o.err *= 1 + 0.07 * k; o.react += 0.02 * k; o.serve *= 1 - 0.02 * k;
  return o;
}
