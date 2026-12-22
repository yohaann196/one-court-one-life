// Every texture is drawn here, small and by hand.
import { THREE } from './core.js';
import { letter } from './lettering.js';
import { COURT } from '../tennis/physics.js';

let seed = 7;
export const srand = s => { seed = s >>> 0 || 1; };
export const rnd = (a = 1, b) => { seed = seed + 0x6d2b79f5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  const v = ((t ^ t >>> 14) >>> 0) / 4294967296; return b === undefined ? v * a : a + v * (b - a); };

export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); return [c, x]; }
export function toTex(c, { linear = false, repeat = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.magFilter = linear ? THREE.LinearFilter : THREE.NearestFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = linear ? 16 : 4; t.generateMipmaps = true;
  return t;
}
export function speckle(x, w, h, amt, mono = true) {
  const d = x.getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) { const n = (rnd() - 0.5) * amt; a[i] += n; a[i + 1] += mono ? n : (rnd() - 0.5) * amt; a[i + 2] += mono ? n : (rnd() - 0.5) * amt; }
  x.putImageData(d, 0, 0);
}
function blot(x, w, h, n, col, r0, r1, a) {
  for (let i = 0; i < n; i++) {
    const px = rnd(w), py = rnd(h), r = rnd(r0, r1);
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      const g = x.createRadialGradient(px + ox, py + oy, 0, px + ox, py + oy, r);
      g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(px + ox - r, py + oy - r, r * 2, r * 2);
    }
  }
}
const cache = new Map();
const make = (name, w, h, fn, o) => { if (cache.has(name)) return cache.get(name); srand(name.length * 7919 + w); const [c, x] = canvas(w, h); fn(x, w, h); const t = toTex(c, o); t.keep = true; cache.set(name, t); return t; };

export const T = {
  plaster: () => make('plaster', 64, 64, (x, w, h) => { x.fillStyle = '#cfcab9'; x.fillRect(0, 0, w, h); blot(x, w, h, 9, '120,112,96', 6, 20, 0.16); blot(x, w, h, 4, '255,252,236', 6, 18, 0.2); speckle(x, w, h, 14); }),
  dado: () => make('dado', 64, 64, (x, w, h) => { x.fillStyle = '#4f7470'; x.fillRect(0, 0, w, h); blot(x, w, h, 7, '28,48,48', 5, 18, 0.3); speckle(x, w, h, 12); x.fillStyle = 'rgba(255,255,255,.07)'; x.fillRect(0, 0, w, 3); x.strokeStyle = 'rgba(20,34,34,.4)'; for (let i = 0; i < 5; i++) { x.beginPath(); const y = 40 + rnd(20), a = rnd(w); x.moveTo(a, y); x.lineTo(a + rnd(4, 14), y + rnd(-1, 1)); x.stroke(); } }),
  lino: () => make('lino', 64, 64, (x) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { x.fillStyle = (i + j) % 2 ? '#6d6a5f' : '#a19c8a'; x.fillRect(i * 32, j * 32, 32, 32); } blot(x, 64, 64, 8, '50,44,36', 4, 14, 0.25); x.fillStyle = 'rgba(30,26,20,.35)'; for (let i = 0; i < 2; i++) { x.fillRect(i * 32, 0, 1, 64); x.fillRect(0, i * 32, 64, 1); } speckle(x, 64, 64, 16); }),
  carpet: () => make('carpet', 64, 64, (x) => { x.fillStyle = '#4a3440'; x.fillRect(0, 0, 64, 64); x.strokeStyle = '#6a4c50'; x.lineWidth = 2; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.strokeRect(i * 16 + 4, j * 16 + 4, 8, 8); x.fillStyle = '#8a6d5a'; x.fillRect(i * 16 + 7, j * 16 + 7, 2, 2); } speckle(x, 64, 64, 26); }),
  wood: () => make('wood', 64, 64, (x) => { for (let i = 0; i < 4; i++) { const v = rnd(-10, 10); x.fillStyle = `rgb(${104 + v},${78 + v},${56 + v})`; x.fillRect(0, i * 16, 64, 16); x.fillStyle = 'rgba(24,14,8,.6)'; x.fillRect(0, i * 16, 64, 1); x.fillRect(rnd(64) | 0, i * 16, 1, 16); x.strokeStyle = 'rgba(50,30,18,.3)'; for (let k = 0; k < 3; k++) { x.beginPath(); const y = i * 16 + rnd(3, 14); x.moveTo(0, y); x.bezierCurveTo(20, y + rnd(-3, 3), 40, y + rnd(-3, 3), 64, y); x.stroke(); } } speckle(x, 64, 64, 12); }),
  tile: () => make('tile', 64, 64, (x) => { x.fillStyle = '#58645f'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = rnd(-9, 9); x.fillStyle = `rgb(${186 + v},${194 + v},${182 + v})`; x.fillRect(i * 16 + 1, j * 16 + 1, 15, 15); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(i * 16 + 1, j * 16 + 1, 15, 1); } blot(x, 64, 64, 5, '96,84,48', 4, 14, 0.25); speckle(x, 64, 64, 8); }),
  ceiling: () => make('ceiling', 64, 64, (x) => { x.fillStyle = '#b7b4a6'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 160; i++) { x.fillStyle = 'rgba(60,56,48,.4)'; x.fillRect(rnd(64) | 0, rnd(64) | 0, 1, 1); } blot(x, 64, 64, 2, '130,96,40', 8, 18, 0.3); x.fillStyle = '#7f7d72'; x.fillRect(0, 0, 64, 2); x.fillRect(0, 0, 2, 64); }),
  brick: () => make('brick', 64, 64, (x) => { x.fillStyle = '#7d827c'; x.fillRect(0, 0, 64, 64); for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const v = rnd(-10, 10); x.fillStyle = `rgb(${166 + v},${172 + v},${162 + v})`; x.fillRect(i * 16 + (j % 2) * 8 + 1, j * 8 + 1, 15, 7); } blot(x, 64, 64, 6, '60,66,60', 6, 20, 0.25); speckle(x, 64, 64, 10); }),
  concrete: () => make('concrete', 64, 64, (x) => { x.fillStyle = '#85847c'; x.fillRect(0, 0, 64, 64); blot(x, 64, 64, 10, '50,50,48', 5, 20, 0.2); blot(x, 64, 64, 5, '200,196,184', 5, 16, 0.15); speckle(x, 64, 64, 20); }),
  grass: () => make('grass', 64, 64, (x) => { x.fillStyle = '#5e6f4e'; x.fillRect(0, 0, 64, 64); blot(x, 64, 64, 10, '46,58,40', 5, 16, 0.4); for (let i = 0; i < 260; i++) { x.fillStyle = rnd() < 0.5 ? '#788661' : '#48583e'; x.fillRect(rnd(64) | 0, rnd(64) | 0, 1, 2); } }),
  sand: () => make('sand', 64, 64, (x) => { x.fillStyle = '#5f5e63'; x.fillRect(0, 0, 64, 64); for (let j = 0; j < 64; j++) { const v = Math.sin(j * 0.785 + Math.sin(j) * 0.3) * 9; x.fillStyle = `rgba(${v > 0 ? '190,186,190' : '20,20,28'},${Math.abs(v) / 60})`; x.fillRect(0, j, 64, 1); } blot(x, 64, 64, 7, '30,32,42', 5, 16, 0.3); speckle(x, 64, 64, 14); }),
  hedge: () => make('hedge', 64, 64, (x) => { x.fillStyle = '#2b352a'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 420; i++) { const v = rnd(30, 88); x.fillStyle = `rgb(${v * 0.85},${v},${v * 0.72})`; x.fillRect(rnd(64) | 0, rnd(64) | 0, 2, 1); } }),
  canvasScreen: () => make('canvasScreen', 64, 64, (x) => { x.fillStyle = '#2c4640'; x.fillRect(0, 0, 64, 64); speckle(x, 64, 64, 14); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, 0, 1, 64); x.fillRect(0, 58, 64, 6); blot(x, 64, 64, 4, '160,170,150', 4, 12, 0.12); }),
  metal: () => make('metal', 32, 32, (x) => { x.fillStyle = '#7b8583'; x.fillRect(0, 0, 32, 32); blot(x, 32, 32, 4, '110,70,40', 3, 9, 0.35); speckle(x, 32, 32, 14); }),
  cloth: () => make('cloth', 32, 32, (x) => { x.fillStyle = '#efece6'; x.fillRect(0, 0, 32, 32); speckle(x, 32, 32, 26); blot(x, 32, 32, 3, '120,112,110', 3, 9, 0.2); }),
  fence: () => make('fence', 32, 32, (x) => { x.clearRect(0, 0, 32, 32); x.strokeStyle = '#7f8a88'; x.lineWidth = 1.6; for (let i = -32; i < 64; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 32, 32); x.moveTo(i + 32, 0); x.lineTo(i, 32); x.stroke(); } const d = x.getImageData(0, 0, 32, 32); for (let i = 0; i < d.data.length; i += 4) if (d.data[i + 3] > 110) d.data.set([127, 138, 136, 255], i); else d.data.set([0, 0, 0, 0], i); x.putImageData(d, 0, 0); }),
  net: () => make('net', 32, 32, (x) => { x.clearRect(0, 0, 32, 32); x.fillStyle = '#16191a'; for (let i = 0; i < 32; i += 8) { x.fillRect(i, 0, 2, 32); x.fillRect(0, i, 32, 2); } }),
  strings: () => make('strings', 32, 32, (x) => { x.clearRect(0, 0, 32, 32); x.fillStyle = '#e8e4d2'; for (let i = 0; i < 32; i += 5) { x.fillRect(i, 0, 2, 32); x.fillRect(0, i, 32, 2); } }),
  blob: () => make('blob', 64, 64, (x) => { const g = x.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(0.6, 'rgba(0,0,0,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }, { linear: true, repeat: false }),
  streak: () => make('streak', 64, 64, (x) => { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(0,0,0,.6)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(20, 0); x.lineTo(44, 0); x.lineTo(56, 64); x.lineTo(8, 64); x.fill(); }, { linear: true, repeat: false }),
  glow: () => make('glow', 64, 64, (x) => { const g = x.createRadialGradient(32, 32, 1, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }, { linear: true, repeat: false }),
  ring: () => make('ring', 64, 64, (x) => { x.strokeStyle = '#fff'; x.lineWidth = 3.2; x.beginPath(); x.arc(32, 32, 28, 0, 7); x.stroke(); }, { linear: true, repeat: false }),
  chalk: () => make('chalk', 64, 64, (x) => { x.fillStyle = '#e9e6da'; x.fillRect(0, 0, 64, 64); blot(x, 64, 64, 8, '150,146,130', 3, 12, 0.35); speckle(x, 64, 64, 24); }),
  door: () => make('door', 64, 128, (x) => { x.fillStyle = '#5a4436'; x.fillRect(0, 0, 64, 128); x.strokeStyle = '#38281e'; x.lineWidth = 3; x.strokeRect(1, 1, 62, 126); x.lineWidth = 2; x.strokeRect(10, 10, 44, 46); x.strokeRect(10, 68, 44, 50); x.fillStyle = '#b8a070'; x.fillRect(53, 64, 6, 5); speckle(x, 64, 128, 14); }, { repeat: false }),
  locker: () => make('locker', 32, 64, (x) => { x.fillStyle = '#5d7a78'; x.fillRect(0, 0, 32, 64); x.fillStyle = '#33494a'; x.fillRect(0, 0, 1, 64); x.fillRect(31, 0, 1, 64); for (let i = 0; i < 4; i++) x.fillRect(8, 6 + i * 3, 16, 1); x.fillStyle = '#c8c8b8'; x.fillRect(25, 32, 3, 6); speckle(x, 32, 64, 14); blot(x, 32, 64, 2, '110,70,40', 2, 6, 0.4); }, { repeat: false }),
  windowDay: () => make('windowDay', 64, 64, (x) => win(x, '#aeb0be', '#8f93a4')),
  windowNight: () => make('windowNight', 64, 64, (x) => win(x, '#1b1f2c', '#10131c')),
  windowLit: () => make('windowLit', 32, 32, (x) => { x.fillStyle = '#e8cf86'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#5b4a30'; x.fillRect(15, 0, 2, 32); x.fillRect(0, 15, 32, 2); }, { repeat: false }),
  stand: () => make('stand', 32, 32, (x) => { x.fillStyle = '#74757b'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#4c4d55'; x.fillRect(0, 0, 32, 3); x.fillStyle = '#8c8d92'; x.fillRect(0, 3, 32, 2); speckle(x, 32, 32, 16); }),
};
function win(x, a, b) { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = '#d8d4c4'; for (const p of [0, 30, 60]) { x.fillRect(p, 0, 4, 64); x.fillRect(0, p, 64, 4); } }

// ---- the court --------------------------------------------------------------------------------------------------
export const COURT_W = 20, COURT_L = 40;
export function courtTex(kind, { odd = 0, faded = 0 } = {}) {
  const S = 51.2, w = 1024, h = 2048, [c, x] = canvas(w, h); srand(kind.length * 991 + odd);
  const P = { grass: ['#66774f', '#5b6c49', '90,84,54'], hard: ['#4a6f72', '#4a6f72', '30,48,52'], clay: ['#a4543a', '#a4543a', '96,40,26'], sand: ['#55555e', '#55555e', '30,32,42'], old: ['#6a7a6c', '#6a7a6c', '52,56,48'] }[kind];
  x.fillStyle = P[0]; x.fillRect(0, 0, w, h);
  const X = m => w / 2 + m * S, Z = m => h / 2 + m * S;
  if (kind === 'grass') for (let i = 0; i < 20; i++) if (i % 2) { x.fillStyle = P[1]; x.fillRect(0, i * h / 20, w, h / 20); }
  if (kind === 'hard' || kind === 'old') { x.fillStyle = kind === 'hard' ? '#35555c' : '#58695e'; x.fillRect(0, 0, w, h); x.fillStyle = P[0]; x.fillRect(X(-COURT.DW), Z(-COURT.HL), COURT.DW * 2 * S, COURT.HL * 2 * S); }
  blot(x, w, h, 60, P[2], 30, 150, 0.12); blot(x, w, h, 30, '235,230,210', 20, 110, 0.05);
  if (kind === 'grass') for (const s of [-1, 1]) for (let i = 0; i < 46; i++) { // worn baselines
    const px = X(rnd(-3.4, 3.4)), py = Z(s * rnd(11.3, 13.2)), r = rnd(18, 56), g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(142,126,88,.3)'); g.addColorStop(1, 'rgba(142,126,88,0)'); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); }
  if (kind === 'clay') { x.lineWidth = 2; for (let i = 0; i < 150; i++) { x.strokeStyle = `rgba(${rnd() < 0.5 ? '205,120,86' : '88,38,26'},.22)`; const a = X(rnd(-7, 7)), b = Z(rnd(-14, 14)); x.beginPath(); x.moveTo(a, b); x.lineTo(a + rnd(-60, 60), b + rnd(-14, 14)); x.stroke(); } }
  if (kind === 'sand') for (let j = 0; j < h; j += 4) { const v = Math.sin(j * 0.21 + Math.sin(j * 0.013) * 4); x.fillStyle = v > 0 ? `rgba(170,168,180,${v * 0.1})` : `rgba(16,18,28,${-v * 0.16})`; x.fillRect(0, j, w, 3); }
  if (kind === 'old') { x.strokeStyle = 'rgba(30,34,30,.55)'; x.lineWidth = 2; for (let i = 0; i < 16; i++) { let a = rnd(w), b = rnd(h); x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 9; k++) x.lineTo(a += rnd(-40, 40), b += rnd(-10, 50)); x.stroke(); } }
  // lines. A little wider than regulation so they survive the resolution.
  const lx = (m, a, b, t = 0.1) => { x.fillRect(X(m) - t * S / 2, Z(a), t * S, (b - a) * S); };
  const lz = (m, a, b, t = 0.16) => { x.fillRect(X(a) - 2, Z(m) - t * S / 2, (b - a) * S + 4, t * S); };
  x.fillStyle = kind === 'old' ? '#c9c8b6' : kind === 'sand' ? '#d6d4d6' : '#ece9dc'; x.globalAlpha = 1 - faded;
  for (const s of [-1, 1]) { lx(s * COURT.HW, -COURT.HL, COURT.HL); lx(s * COURT.DW, -COURT.HL, COURT.HL); lz(s * COURT.HL, -COURT.DW, COURT.DW, 0.2); lz(s * COURT.SL, -COURT.HW, COURT.HW); lx(0, s * COURT.HL - (s > 0 ? 0.3 : 0), s * COURT.HL + (s > 0 ? 0 : 0.3)); }
  lx(0, -COURT.SL, COURT.SL);
  if (odd & 1) { lz(9.1, -COURT.HW, COURT.HW); }                       // a service line that should not be there
  if (odd & 2) { lx(0, COURT.SL, COURT.HL); lx(2.05, -COURT.HL, -COURT.SL); }
  x.globalAlpha = 1;
  if (kind !== 'hard') { const d = x.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) { const n = (rnd() - 0.5) * (kind === 'sand' ? 16 : 24); a[i] += n; a[i + 1] += n; a[i + 2] += n; } x.putImageData(d, 0, 0); } else speckle(x, w, h, 12);
  return toTex(c, { linear: true, repeat: false });
}

// ---- faces --------------------------------------------------------------------------------------------------------
// The head's front half shows the middle of this texture. mood: 'calm' | 'smile' | 'blank' | 'still'
export function faceTex(f, mood = 'calm') {
  const [c, x] = canvas(64, 64); srand((f.seed || 3) * 131);
  const sk = f.skin, sh = (a) => `rgba(40,16,20,${a})`;
  x.fillStyle = sk; x.fillRect(0, 0, 64, 64);
  const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,240,220,.12)'); g.addColorStop(1, sh(0.28)); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  if (mood !== 'blank') {
    x.fillStyle = sh(mood === 'still' ? 0.5 : 0.34); x.fillRect(17, 25, 13, 10); x.fillRect(34, 25, 13, 10);           // sockets
    const eye = (ex) => { x.fillStyle = mood === 'still' ? '#f0eee6' : '#e9e4d8'; x.fillRect(ex, 28, 9, 5); x.fillStyle = f.eyes || '#1c1412'; if (mood === 'still') x.fillRect(ex + 4, 30, 2, 2); else x.fillRect(ex + 3, 28, 4, 5); x.fillStyle = sh(0.85); x.fillRect(ex, 27, 9, 1); };
    eye(19); eye(36);
    x.fillStyle = f.hair || '#3a2a20'; x.globalAlpha = 0.9; x.fillRect(18, 22, 11, 3); x.fillRect(35, 22, 11, 3); x.globalAlpha = 1;
    x.fillStyle = sh(0.22); x.fillRect(30, 26, 3, 12); x.fillStyle = sh(0.45); x.fillRect(28, 38, 8, 2);
    x.fillStyle = f.lips || 'rgba(104,34,34,.9)';
    if (mood === 'smile') { x.fillRect(23, 44, 18, 4); x.fillRect(21, 41, 3, 4); x.fillRect(40, 41, 3, 4); x.fillStyle = '#e9e4d8'; x.fillRect(24, 45, 16, 2); }
    else if (mood === 'still') { x.fillRect(26, 45, 13, 2); }
    else { x.fillRect(25, 45, 14, 3); x.fillStyle = sh(0.3); x.fillRect(27, 49, 10, 1); }
    if (f.age) { x.fillStyle = sh(0.25); x.fillRect(20, 34, 7, 1); x.fillRect(37, 34, 7, 1); x.fillRect(22, 40, 2, 5); x.fillRect(40, 40, 2, 5); x.fillRect(24, 18, 16, 1); }
    if (f.beard) { x.fillStyle = f.hair; x.globalAlpha = 0.75; x.fillRect(20, 42, 4, 14); x.fillRect(40, 42, 4, 14); x.fillRect(22, 49, 20, 9); x.fillRect(25, 42, 14, 2); x.globalAlpha = 1; }
  } else { // a thumb has been drawn across it
    x.globalAlpha = 0.5; x.fillStyle = sh(0.35); x.fillRect(18, 27, 28, 4); x.fillRect(24, 44, 16, 3); x.globalAlpha = 1;
    for (let i = 0; i < 26; i++) { x.fillStyle = i % 2 ? sh(0.12) : 'rgba(255,235,215,.12)'; x.fillRect(rnd(10, 40), rnd(16, 54), rnd(10, 26), 2); }
  }
  speckle(x, 64, 64, 14);
  return toTex(c, { repeat: false });
}

// ---- paper things -------------------------------------------------------------------------------------------------
export const SERIF = '"Old Standard TT", "Times New Roman", serif';
export function signTex(text, { w = 256, h = 64, bg = '#23413c', fg = '#e4dfcd', size = 26, weight = 4, border = true } = {}) {
  const [c, x] = canvas(w, h); x.fillStyle = bg; x.fillRect(0, 0, w, h); x.strokeStyle = fg;
  if (border) { x.lineWidth = 2; x.strokeRect(5, 5, w - 10, h - 10); }
  const L = [].concat(text), lh = size * 1.5, y0 = h / 2 - (L.length - 1) * lh / 2 - size / 2;
  L.forEach((t, i) => letter(x, t, w / 2, y0 + i * lh, size, weight, 'center')); srand(5); speckle(x, w, h, 14);
  return toTex(c, { repeat: false });
}
export function photoTex(year, { look = 0, empty = false, you = -1, n = 9, tint = '#e8dcc0' } = {}) {
  const [c, x] = canvas(96, 72); srand(year * 17);
  x.fillStyle = tint; x.fillRect(0, 0, 96, 72); x.fillStyle = '#8d8672'; x.fillRect(6, 6, 84, 52);
  x.fillStyle = '#6a6554'; x.fillRect(6, 40, 84, 18); x.fillStyle = '#a09a86'; x.fillRect(6, 6, 84, 14);
  for (let r = 0; r < 2; r++) for (let i = 0; i < n - r; i++) {
    const px = 14 + i * (70 / (n - 1)) + r * 4 + rnd(-1, 1), py = 34 + r * 9 - (r ? 0 : 6);
    if (empty) { x.fillStyle = 'rgba(40,36,28,.35)'; x.fillRect(px - 3, py + 14, 6, 1); continue; }
    x.fillStyle = '#ded8c4'; x.fillRect(px - 3, py, 6, 12); x.fillStyle = '#4c473a'; x.fillRect(px - 2, py - 6, 5, 2);
    x.fillStyle = '#c9bfa6'; x.fillRect(px - 2, py - 5, 5, 5); x.fillStyle = '#3a362b';
    if (look) x.fillRect(px + 1, py - 3, 2, 1); else { x.fillRect(px - 1, py - 3, 1, 1); x.fillRect(px + 1, py - 3, 1, 1); }
    if (you === r * 20 + i) { x.fillStyle = '#d8f03a'; x.fillRect(px - 3, py + 3, 6, 2); }
  }
  x.fillStyle = '#3a362b'; x.font = `9px ${SERIF}`; x.textAlign = 'center'; x.fillText(String(year), 48, 68); speckle(x, 96, 72, 22);
  return toTex(c, { repeat: false });
}
export function boardTex(w, h, draw) { // redrawable canvas texture
  const [c, x] = canvas(w, h), t = toTex(c, { repeat: false });
  t.redraw = (fn = draw) => { fn(x, w, h); t.needsUpdate = true; }; t.redraw(draw); return t;
}
