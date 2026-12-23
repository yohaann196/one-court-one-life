// The umpire: a very small formant synthesiser. It is supposed to sound like this.
// Vowels: [F1,F2,F3,ms]. Voiced consonants likewise. Noise: {n:[centre,width], ms, v: voiced?}
const P = {
  AH: [640, 1190, 2390, 120], IH: [390, 1990, 2550, 90], IY: [270, 2290, 3010, 150], EH: [530, 1840, 2480, 110], AE: [660, 1720, 2410, 140], AA: [730, 1090, 2440, 150],
  AO: [500, 860, 2410, 170], ER: [490, 1350, 1690, 150], UW: [300, 870, 2240, 160], OW: [480, 900, 2300, 150], AW: [700, 1200, 2400, 90], EY: [430, 2100, 2650, 150], AY: [680, 1250, 2500, 90],
  L: [360, 1000, 2700, 70], R: [310, 1060, 1380, 70], N: [280, 1700, 2600, 70, 0.45], M: [280, 1000, 2200, 80, 0.45], NG: [280, 2300, 2750, 70, 0.4], W: [300, 610, 2200, 60], Y: [260, 2200, 3000, 50],
  V: { n: [2500, 3000], ms: 60, v: [250, 1100, 2100], g: 0.16 }, F: { n: [4200, 5000], ms: 95, g: 0.2 }, S: { n: [6200, 2400], ms: 110, g: 0.42 }, Z: { n: [6000, 2400], ms: 80, v: [260, 1700, 2500], g: 0.2 },
  TH: { n: [5200, 5000], ms: 80, g: 0.14 }, T: { n: [4400, 3400], ms: 28, stop: 45, g: 0.6 }, K: { n: [2200, 1600], ms: 34, stop: 50, g: 0.6 }, P: { n: [900, 1200], ms: 22, stop: 50, g: 0.5 },
  D: { n: [3800, 3400], ms: 16, stop: 26, g: 0.3 }, G: { n: [1900, 1400], ms: 18, stop: 28, g: 0.35 }, B: { n: [800, 900], ms: 12, stop: 26, g: 0.3 }, JH: { n: [3200, 2200], ms: 60, stop: 24, g: 0.35 }, SH: { n: [3000, 2000], ms: 100, g: 0.4 }, _: { n: [1000, 100], ms: 60, g: 0 },
};
const W = {
  miss: 'M IH S', marsh: 'M AA SH', number: 'N AH M B ER', will: 'W IH L', pick: 'P IH K', up: 'AH P', her: 'ER', your: 'Y AO', bat: 'B AE T', walk: 'W AO K', over: 'OW V ER',
  two: 'T UW', three: 'TH R IY', four: 'F AO R', five: 'F AY IY V', six: 'S IH K S', seven: 'S EH V EH N', load: 'L OW D', fire: 'F AY IY ER', eyes: 'AY IY Z', front: 'F R AH N T', next: 'N EH K S T', winner: 'W IH N ER', steward: 'S T UW ER D', leave: 'L IY V', table: 'T EY B AH L', properly: 'P R AA P ER L IY',
  love: 'L AH V', all: 'AO L', fifteen: 'F IH F T IY N', thirty: 'TH ER T IY', forty: 'F AO R T IY', deuce: 'D UW S', advantage: 'AE D V AA N T IH JH', server: 'S ER V ER', receiver: 'R IH S IY V ER',
  game: 'G EY M', set: 'S EH T', match: 'M AE T SH', and: 'AE N D', out: 'AW UW T', fault: 'F AO L T', net: 'N EH T', let: 'L EH T', double: 'D AH B AH L', first: 'F ER S T', second: 'S EH K AH N D', service: 'S ER V IH S',
  quiet: 'K W AY IY AH T', please: 'P L IY Z', play: 'P L EY', thank: 'TH AE NG K', you: 'Y UW', time: 'T AY IY M', sit: 'S IH T', down: 'D AW UW N', last: 'L AA S T', ball: 'B AO L', dead: 'D EH D', is: 'IH Z', the: 'TH AH', in: 'IH N', no: 'N OW', one: 'W AH N', by: 'B AY IY', again: 'AH G EH N',
};
export function speak(text, sr, { pitch = 92, rate = 1, wrong = 0 } = {}) {
  const seq = []; for (const w of text.toLowerCase().replace(/[^a-z ]/g, '').split(' ')) { if (W[w]) seq.push(...W[w].split(' '), '_'); }
  if (!seq.length) return null;
  let len = 0; const segs = seq.map((n, i) => { const p = P[n], ms = ((Array.isArray(p) ? p[3] : p.ms) + (p.stop || 0)) / rate * (i === seq.length - 2 ? 1.5 : 1); const s = { n, p, a: len, l: ms / 1000 * sr | 0 }; len += s.l; return s; });
  const out = new Float32Array(len + sr * 0.05 | 0), f = [400, 1200, 2400], z = [0, 1, 2].map(() => [0, 0]), nz = [0, 0]; let ph = 0, amp = 0, namp = 0, si = 0, drift = 0;
  const bw = [80, 110, 170], gain = [1, 0.62, 0.3];
  for (let i = 0; i < len; i++) {
    while (si < segs.length - 1 && i >= segs[si].a + segs[si].l) si++;
    const s = segs[si], p = s.p, vow = Array.isArray(p), k = (i - s.a) / s.l, tgt = vow ? p : p.v, closed = p.stop && k < p.stop / (p.stop + p.ms);
    if (tgt) for (let j = 0; j < 3; j++) f[j] += (tgt[j] * (1 + wrong * 0.12 * Math.sin(i / sr * 5 + j)) - f[j]) * (55 / sr) ;
    amp += ((vow ? (p[4] || 1) : p.v ? 0.45 : 0) - amp) * (130 / sr); namp += ((!vow && !closed ? p.g : 0) - namp) * (420 / sr);
    drift += (Math.random() - 0.5) * 0.02; drift *= 0.9995;
    ph += pitch * (1.12 - 0.26 * i / len + drift * 0.06 + wrong * 0.1 * Math.sin(i / sr * 3)) / sr; if (ph > 1) ph -= 1;
    const src = (ph < 0.6 ? Math.sin(ph / 0.6 * Math.PI) ** 2 * 2 - 0.7 : -0.7) * 0.5 + (Math.random() - 0.5) * 0.09; let v = 0;
    for (let j = 0; j < 3; j++) { const r = Math.exp(-Math.PI * bw[j] / sr), b = 2 * r * Math.cos(2 * Math.PI * f[j] / sr), y = src * (1 - r) * 2.4 + b * z[j][0] - r * r * z[j][1]; z[j][1] = z[j][0]; z[j][0] = y; v += y * gain[j]; }
    let n = 0; if (p.n) { const r = Math.exp(-Math.PI * p.n[1] / sr), b = 2 * r * Math.cos(2 * Math.PI * Math.min(p.n[0], sr * 0.45) / sr), y = (Math.random() - 0.5) + b * nz[0] - r * r * nz[1]; nz[1] = nz[0]; nz[0] = y; n = y; }
    out[i] = v * amp * 0.5 + n * namp * 0.5;
  }
  let m = 0; for (const v of out) m = Math.max(m, Math.abs(v)); if (m) for (let i = 0; i < out.length; i++) out[i] *= 0.8 / m;
  return out;
}
