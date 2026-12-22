// The game's own alphabet: every letter is made of court markings. Grid is 4 wide, 6 tall; "xy" digit pairs, | lifts the brush.
const G = {
  A: '06 00 40 46|03 43', B: '00 06 46 43 03|00 30 33', C: '40 00 06 46', D: '00 30 42 44 36 06 00', E: '40 00 06 46|03 33', F: '40 00 06|03 33',
  G: '40 00 06 46 43 23', H: '00 06|40 46|03 43', I: '00 06', J: '40 46 06 04', K: '00 06|40 03 46', L: '00 06 46', M: '06 00 23 40 46', N: '06 00 46 40',
  O: '00 40 46 06 00', P: '06 00 40 43 03', Q: '00 40 46 06 00|24 57', R: '06 00 40 43 03|23 46', S: '40 00 03 43 46 06', T: '00 40|20 26', U: '00 06 46 40',
  V: '00 26 40', W: '00 16 22 36 40', X: '00 46|40 06', Y: '00 23 40|23 26', Z: '00 40 06 46',
  0: '00 40 46 06 00', 1: '01 10 16', 2: '00 40 43 03 06 46', 3: '00 40 46 06|13 43', 4: '00 03 43|40 46', 5: '40 00 03 43 46 06', 6: '40 00 06 46 43 03',
  7: '00 40 46', 8: '00 40 46 06 00|03 43', 9: '43 03 00 40 46 06', ',': '05 07', '.': '05 06', "'": '00 01', '-': '03 33', ':': '01 02|04 05', '?': '00 40 43 23 24|25 26', '!': '00 04|05 06',
};
const width = c => c === ' ' ? 2.6 : !G[c] ? 0 : Math.max(...G[c].split(/[ |]/).map(p => +p[0])) + 1.7;
export const measure = (s, size) => ([...s.toUpperCase()].reduce((a, c) => a + width(c), 0) - 1.7) * size / 6;

// Segments in units where the cap height is `size`, starting at x,y (top left).
export function strokes(s, x, y, size) {
  const k = size / 6, out = [];
  for (const c of s.toUpperCase()) {
    if (G[c]) for (const part of G[c].split('|')) out.push(part.split(' ').map(p => [x + +p[0] * k, y + +p[1] * k]));
    x += width(c) * k;
  }
  return out;
}
export function letter(ctx, s, x, y, size, weight, align = 'left') {
  if (align === 'center') x -= measure(s, size) / 2; else if (align === 'right') x -= measure(s, size);
  ctx.lineWidth = weight; ctx.lineCap = 'square'; ctx.lineJoin = 'miter';
  for (const l of strokes(s, x, y, size)) { ctx.beginPath(); l.forEach((p, i) => i ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.stroke(); }
}
