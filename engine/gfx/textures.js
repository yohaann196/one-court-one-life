// Every texture is drawn here, small and by hand.
import { THREE } from './core.js';
import { letter } from './lettering.js';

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
  // ---- the hall ----
  boards: () => make('boards', 128, 128, (x) => { for (let i = 0; i < 8; i++) { const v = rnd(-7, 7); x.fillStyle = `rgb(${88 + v},${74 + v},${60 + v})`; x.fillRect(0, i * 16, 128, 16); x.fillStyle = 'rgba(16,10,8,.75)'; x.fillRect(0, i * 16, 128, 1); x.fillRect((i * 53 + 20) % 128, i * 16, 1, 16); x.strokeStyle = 'rgba(40,26,18,.35)'; for (let k = 0; k < 3; k++) { x.beginPath(); const y = i * 16 + rnd(3, 14); x.moveTo(0, y); x.bezierCurveTo(40, y + rnd(-3, 3), 80, y + rnd(-3, 3), 128, y); x.stroke(); } } blot(x, 128, 128, 5, '50,16,14', 10, 34, 0.22); blot(x, 128, 128, 6, '190,176,150', 10, 26, 0.1); speckle(x, 128, 128, 12); }),
  baize: () => make('baize', 32, 32, (x) => { x.fillStyle = '#27463c'; x.fillRect(0, 0, 32, 32); speckle(x, 32, 32, 22); }),
  curtain: () => make('curtain', 64, 32, (x) => { for (let i = 0; i < 64; i++) { const v = Math.sin(i * 0.39) * 16 + Math.sin(i * 0.98) * 6; x.fillStyle = `rgb(${54 + v * 0.7},${66 + v},${62 + v})`; x.fillRect(i, 0, 1, 32); } speckle(x, 64, 32, 10); }),
  grate: () => make('grate', 32, 32, (x) => { x.fillStyle = '#4c5150'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#0c0e0e'; for (let i = 0; i < 5; i++) x.fillRect(4, 4 + i * 5, 24, 3); speckle(x, 32, 32, 14); }, { repeat: false }),
  linen: () => make('linen', 32, 32, (x) => { x.fillStyle = '#d5d2c4'; x.fillRect(0, 0, 32, 32); x.fillStyle = 'rgba(80,80,90,.12)'; for (let i = 0; i < 32; i += 6) x.fillRect(i, 0, 1, 32); blot(x, 32, 32, 3, '110,96,70', 3, 9, 0.2); speckle(x, 32, 32, 12); }),
  mesh: () => make('mesh', 32, 32, (x) => { x.clearRect(0, 0, 32, 32); x.fillStyle = '#20302c'; for (let i = 0; i < 32; i += 8) { x.fillRect(i, 0, 3, 32); x.fillRect(0, i, 32, 3); } }),
  // ---- what comes out of people ----
  splat: (k = 0) => make('splat' + 'abcd'[k], 64, 64, (x) => { srand(40 + k * 17); const R = (a, b, r, s = 1, t = 0) => { x.fillStyle = `rgb(${rnd(74, 122) | 0},${rnd(2, 10) | 0},${rnd(6, 14) | 0})`; x.beginPath(); x.ellipse(a, b, r, r * s, t, 0, 7); x.fill(); }; if (k < 3) { for (let i = 0; i < 16; i++) R(32 + rnd(-7, 7), 32 + rnd(-7, 7), rnd(4, 10), rnd(0.6, 1)); for (let i = 0; i < 34; i++) { const t = rnd(6.3), d = rnd(11, 29); R(32 + Math.cos(t) * d, 32 + Math.sin(t) * d, rnd(0.6, 2.6), rnd(0.3, 0.9), t); } for (let i = 0; i < 9; i++) { const t = rnd(6.3); for (let d = 8; d < 24; d += 2) R(32 + Math.cos(t) * d, 32 + Math.sin(t) * d, 3 - d * 0.1); } } else for (let i = 0; i < 26; i++) R(rnd(8, 56), rnd(6, 58), rnd(0.8, 3), rnd(0.7, 1.3)); }, { repeat: false }),
  pool: () => make('pool', 128, 128, (x) => { for (let a = 0; a < 6.3; a += 0.05) { const r = 46 + Math.sin(a * 3 + 1) * 6 + Math.sin(a * 5) * 4 + Math.sin(a * 11) * 2; x.fillStyle = '#4a0508'; x.beginPath(); x.moveTo(64, 64); x.arc(64, 64, r, a, a + 0.08); x.fill(); } const g = x.createRadialGradient(56, 54, 3, 64, 64, 46); g.addColorStop(0, 'rgba(150,20,24,.7)'); g.addColorStop(0.7, 'rgba(90,8,12,.35)'); g.addColorStop(1, 'rgba(40,2,4,0)'); x.globalCompositeOperation = 'source-atop'; x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.fillStyle = 'rgba(255,220,210,.5)'; x.fillRect(42, 40, 20, 3); x.fillRect(38, 45, 8, 2); x.fillRect(70, 78, 12, 2); }, { repeat: false }),
  smear: () => make('smear', 64, 64, (x) => { for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${rnd(70, 116) | 0},6,10,${rnd(0.35, 0.9)})`; x.fillRect(rnd(14, 48), rnd(-10, 50), rnd(1, 4), rnd(10, 40)); } }, { repeat: false }),
  stand: () => make('stand', 32, 32, (x) => { x.fillStyle = '#74757b'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#4c4d55'; x.fillRect(0, 0, 32, 3); x.fillStyle = '#8c8d92'; x.fillRect(0, 3, 32, 2); speckle(x, 32, 32, 16); }),
};
function win(x, a, b) { const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = '#d8d4c4'; for (const p of [0, 30, 60]) { x.fillRect(p, 0, 4, 64); x.fillRect(0, p, 64, 4); } }

// ---- faces --------------------------------------------------------------------------------------------------------
// b: brows (1 = inner ends up, frightened; -1 = down) e: eye opening p: pupil size m: mouth t: tears s: sweat
export const MOODS = {
  calm: { b: 0.05, e: 0.8, p: 1, m: 'flat' }, smile: { b: 0.15, e: 0.7, p: 1, m: 'smile' }, laugh: { b: 0.4, e: 0.3, p: 1, m: 'laugh' }, stern: { b: -0.5, e: 0.55, p: 0.9, m: 'flat' }, grit: { b: -0.7, e: 0.65, p: 0.8, m: 'grit', s: 1 }, numb: { b: 0.2, e: 0.5, p: 1.1, m: 'flat', t: 1 },
  worry: { b: 0.7, e: 0.95, p: 0.85, m: 'part', s: 1 }, fear: { b: 1, e: 1.25, p: 0.6, m: 'part', s: 1 }, plead: { b: 1.25, e: 1.1, p: 0.75, m: 'open', t: 1, s: 1 }, cry: { b: 1.3, e: 0.3, p: 1, m: 'wail', t: 2 }, shut: { b: 1.1, e: 0, p: 0, m: 'grit', t: 2 }, scream: { b: 1.1, e: 1.4, p: 0.5, m: 'scream', s: 1 },
  dead: { b: 0.3, e: 0.65, p: 1.5, m: 'slack', up: 1, dead: 1 },
};
// wound: which temple it went in at, 'R' or 'L'. blood: 0..1, somebody else's.
export function faceTex(f, mood = 'calm', { wound = null, blood = 0, talk = false } = {}) {
  const [c, x] = canvas(128, 128), M = MOODS[mood] || MOODS.calm; srand((f.seed || 3) * 131); x.scale(2, 2); const sh = a => `rgba(40,12,18,${a})`, R = (a, b, w, h) => x.fillRect(a, b, w, h), P = (...q) => { x.beginPath(); q.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
  x.fillStyle = f.skin; R(0, 0, 64, 64); if (M.dead) { x.fillStyle = 'rgba(150,160,170,.4)'; R(0, 0, 64, 64); }
  const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,240,220,.14)'); g.addColorStop(0.55, 'rgba(0,0,0,0)'); g.addColorStop(1, sh(0.35)); x.fillStyle = g; R(0, 0, 64, 64);
  x.fillStyle = sh(0.14); P([14, 34], [22, 38], [24, 50], [14, 46]); P([50, 34], [42, 38], [40, 50], [50, 46]); if (M.t || mood === 'scream') { x.fillStyle = 'rgba(190,50,50,.2)'; R(17, 26, 13, 12); R(34, 26, 13, 12); R(28, 34, 8, 6); }
  x.fillStyle = sh(M.dead ? 0.45 : 0.26); P([16, 25], [30, 25], [31, 33], [17, 34]); P([34, 25], [48, 25], [47, 34], [33, 33]);
  const e = M.e * 3.1; for (const s of [-1, 1]) { const cx = 32 + s * 9, y = 29.8; if (e < 0.4) { x.fillStyle = sh(0.9); P([cx - 5, y], [cx + 5, y], [cx + 4, y + 1.2], [cx - 4, y + 1.2]); x.fillStyle = sh(0.4); for (let i = 0; i < 3; i++) R(cx + s * (4 + i), y - 1 + i, 2, 0.5); continue; }
    x.fillStyle = M.t ? '#e8d6cf' : '#ece7dc'; P([cx - 5, y + 0.4], [cx - 2.5, y - e], [cx + 2.5, y - e], [cx + 5, y + 0.4], [cx + 2.5, y + e * 0.8], [cx - 2.5, y + e * 0.8]); const r = 1.9 * M.p, py = y + (M.up ? -e * 0.55 : 0); x.save(); x.beginPath(); x.rect(cx - 5, y - e, 10, e * 1.8); x.clip(); x.fillStyle = f.eyes || '#3c2a1e'; x.beginPath(); x.arc(cx, py, Math.max(1.6, r + 0.5), 0, 7); x.fill(); x.fillStyle = '#0b0708'; x.beginPath(); x.arc(cx, py, r * 0.75, 0, 7); x.fill(); x.restore(); if (!M.dead) { x.fillStyle = '#fff'; R(cx - 1.4, y - 1.4, 1, 1); }
    x.fillStyle = sh(0.9); P([cx - 5.4, y + 0.4], [cx - 2.6, y - e - 0.3], [cx + 2.6, y - e - 0.3], [cx + 5.4, y + 0.4], [cx + 2.4, y - e + 0.8], [cx - 2.4, y - e + 0.8]); x.fillStyle = sh(0.3); R(cx - 3, y + e * 0.8 + 0.8, 6, 0.7); }
  x.fillStyle = f.hair === '#000000' ? '#111' : f.hair || '#3a2a20'; x.globalAlpha = 0.92; for (const s of [-1, 1]) { const y = 22.6 - (M.e > 1 ? 1.3 : 0), i = -M.b * 2.6, o = M.b * 1.6; P([32 + s * 3.6, y + i], [32 + s * 15, y + o - 0.6], [32 + s * 15, y + o + 1], [32 + s * 3.6, y + i + 2.2]); } x.globalAlpha = 1;
  if (M.b > 0.6) { x.fillStyle = sh(0.3); for (let i = 0; i < 3; i++) R(26 + i, 13 + i * 2.1, 12 - i * 2, 0.7); } if (M.b < -0.4) { x.fillStyle = sh(0.4); R(30.4, 20, 0.8, 4); R(33, 20, 0.8, 4); }
  x.fillStyle = sh(0.2); P([31, 26], [33, 26], [35, 38], [29, 38]); x.fillStyle = 'rgba(255,235,215,.18)'; R(31.4, 27, 1.2, 9); x.fillStyle = sh(0.6); R(28.6, 38, 2.2, 1.2); R(33.2, 38, 2.2, 1.2); x.fillStyle = sh(0.2); R(27.6, 36.6, 1, 2.4); R(35.6, 36.6, 1, 2.4);
  const lip = f.lips || 'rgba(134,62,58,.95)', in_ = '#2a0a0c', T_ = '#e4decd'; let m = M.m; if (talk) m = { flat: 'open', smile: 'laugh', part: 'open', open: 'part', grit: 'open', wail: 'open', scream: 'open', laugh: 'smile' }[m] || m;
  const mouth = (w, h, y, curve = 0, teeth = 0) => { x.fillStyle = lip; P([32 - w - 1, y - curve], [32 - w * 0.4, y - h - 1.1], [32 + w * 0.4, y - h - 1.1], [32 + w + 1, y - curve], [32 + w * 0.5, y + h + 1.6], [32 - w * 0.5, y + h + 1.6]); x.fillStyle = in_; P([32 - w, y - curve], [32 - w * 0.4, y - h], [32 + w * 0.4, y - h], [32 + w, y - curve], [32 + w * 0.5, y + h], [32 - w * 0.5, y + h]); if (teeth) { x.fillStyle = T_; P([32 - w * 0.7, y - h * 0.55 - curve * 0.4], [32 - w * 0.4, y - h], [32 + w * 0.4, y - h], [32 + w * 0.7, y - h * 0.55 - curve * 0.4], [32 + w * 0.5, y - h + teeth], [32 - w * 0.5, y - h + teeth]); } };
  if (m === 'flat') { x.fillStyle = lip; P([25, 45.4], [30, 44.4], [32, 45], [34, 44.4], [39, 45.4], [35, 47.6], [29, 47.6]); x.fillStyle = in_; R(25.5, 45.5, 13, 0.7); } else if (m === 'part') mouth(5.5, 1.1, 46.2, -1, 0.9); else if (m === 'open') mouth(5.2, 3, 47, -0.8, 1.5); else if (m === 'scream') mouth(6.2, 6.4, 49, 0, 2); else if (m === 'wail') { mouth(8, 3.4, 47.6, -3, 1.8); } else if (m === 'laugh') mouth(8, 3, 46.4, 2.6, 2.4); else if (m === 'slack') mouth(4.6, 2.6, 48, -1, 0);
  else if (m === 'smile') { x.fillStyle = in_; P([22, 43], [32, 46], [42, 43], [38, 47.4], [32, 48.6], [26, 47.4]); x.fillStyle = T_; P([24.5, 44.2], [32, 46.4], [39.5, 44.2], [37, 46.8], [32, 47.6], [27, 46.8]); }
  else if (m === 'grit') { x.fillStyle = in_; P([23, 47.5], [27, 43.8], [37, 43.8], [41, 47.5], [37, 49], [27, 49]); x.fillStyle = T_; R(26, 44.6, 12, 3.8); x.fillStyle = sh(0.6); for (let i = 1; i < 6; i++) R(26 + i * 2, 44.6, 0.5, 3.8); R(26, 46.3, 12, 0.6); }
  x.fillStyle = sh(0.25); if (['smile', 'laugh', 'wail', 'grit', 'scream'].includes(m)) { P([22, 39], [23, 39], [20.6, 48], [19.6, 47]); P([42, 39], [41, 39], [43.4, 48], [44.4, 47]); } R(28, 51.5, 8, 0.8);
  if (f.age) { x.fillStyle = sh(0.26); for (const s of [-1, 1]) { R(32 + s * 9 - 4, 34.6, 8, 0.7); R(32 + s * 9 - 3, 36, 6, 0.6); R(32 + s * 9.5 - 0.5, 40, 0.9, 7); for (let i = 0; i < 3; i++) R(32 + s * 16 - 1.5, 27 + i * 2, 3, 0.5); } R(23, 15, 18, 0.7); R(25, 18, 14, 0.7); }
  if (f.beard) { x.fillStyle = f.hair; for (let i = 0; i < 700; i++) { const a = rnd(18, 46), b = rnd(39, 60), in2 = a > 24 && a < 40 && b > 43 && b < 50; if (!in2 && (b > 48 || a < 24 || a > 40 || b < 43)) R(a, b, 0.6, 1.3); } }
  if (M.s) for (let i = 0; i < 16; i++) { const a = rnd(16, 48), b = rnd(10, 22); x.fillStyle = 'rgba(255,255,255,.75)'; R(a, b, 0.6, 0.9); }
  if (M.t) for (const s of [-1, 1]) for (let k = 0; k < M.t; k++) { const a = 32 + s * (7 + k * 5); x.fillStyle = 'rgba(214,236,255,.6)'; let px = a; for (let y = 33; y < 45 + rnd(4, 14); y += 1) { px += rnd(-0.25, 0.25); R(px, y, 0.9, 1); } x.fillStyle = '#fff'; R(px - 0.2, 50, 1.2, 1.4); }
  const run = (a, b, l, w) => { let px = a; for (let y = b; y < b + l; y++) { px += rnd(-0.4, 0.4); x.fillStyle = `rgb(${rnd(92, 128) | 0},${rnd(4, 14) | 0},${rnd(8, 16) | 0})`; R(px - w / 2, y, w, 1.1); w *= 0.985; } };
  if (blood) for (let i = 0; i < 60 * blood; i++) { x.fillStyle = `rgb(${rnd(96, 140) | 0},8,12)`; const r = rnd(0.3, 1.5); x.beginPath(); x.ellipse(rnd(12, 52), rnd(8, 60), r, r * rnd(1, 1.7), 0, 0, 7); x.fill(); if (r > 1.2) run(rnd(14, 50), rnd(20, 40), rnd(4, 12), 0.8); }
  if (wound) { const a = wound === 'R' ? 13 : 51, s = wound === 'R' ? 1 : -1; x.fillStyle = '#5a0a0c'; for (let i = 0; i < 14; i++) { const t = rnd(6.3), r = rnd(2, 6); x.beginPath(); x.arc(a + Math.cos(t) * r, 20 + Math.sin(t) * r, rnd(0.6, 2.2), 0, 7); x.fill(); } x.fillStyle = '#a01418'; x.beginPath(); x.arc(a, 20, 3.4, 0, 7); x.fill(); x.fillStyle = '#120203'; x.beginPath(); x.arc(a, 20, 2.1, 0, 7); x.fill(); run(a, 22, 40, 3.4); run(a + s * 3, 22, 30, 2); run(a + s * 7, 25, 26, 1.4); run(30.4, 40, 14, 1.6); run(34, 40, 9, 1.4); run(29, 50, 12, 1.4); x.fillStyle = 'rgba(110,8,12,.55)'; R(wound === 'R' ? 34 : 15, 27, 13, 7); }
  speckle(x, 128, 128, 10);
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
