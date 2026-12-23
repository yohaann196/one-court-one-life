// Noises that only this game makes.
import { audio } from '../../engine/audio/audio.js';
const at = fn => { if (audio.c) fn(audio.c.currentTime); }, R = (a, b) => a + Math.random() * (b - a);
export const clash = (pan = 0, g = 1) => at(t => { const o = audio.out(0.55 * g, pan), k = R(0.92, 1.1); audio.burst(o, t, { type: 'highpass', f: 3000, d: 0.03, g: 1 }); for (const [f, d, v] of [[2140, 0.5, 0.3], [3270, 0.38, 0.24], [4890, 0.26, 0.16], [1130, 0.12, 0.3]]) audio.tone(o, t, { f: f * k, d, g: v }); audio.burst(o, t + 0.02, { f: 5200 * k, q: 8, d: 0.12, g: 0.3 }); });
export const clack = (pan = 0) => at(t => { const o = audio.out(0.7, pan); audio.burst(o, t, { f: R(1100, 1400), q: 2, d: 0.05, g: 1 }); audio.tone(o, t, { f: 420, f2: 260, d: 0.06, g: 0.5 }); });
export const swish = (g = 1, pan = 0) => at(t => { const o = audio.out(0.34 * g, pan); audio.burst(o, t, { f: 1500, f2: 4200, q: 1.8, a: 0.03, d: 0.13, g: 0.7 }); });
export const scrape = () => at(t => { const o = audio.out(0.3); audio.burst(o, t, { f: 3600, f2: 5200, q: 9, a: 0.05, d: 0.5, g: 0.8 }); });
export const stab = () => at(t => { const o = audio.out(1); audio.burst(o, t, { type: 'lowpass', f: 700, f2: 180, d: 0.16, g: 1.4 }); audio.burst(o, t + 0.02, { f: 1800, q: 2, d: 0.09, g: 0.5 }); audio.tone(o, t, { f: 130, f2: 52, d: 0.16, g: 0.9 }); });
export const padlock = () => at(t => { const o = audio.out(0.7, -0.1); for (const [d, f] of [[0, 2600], [0.07, 1700]]) { audio.burst(o, t + d, { f, q: 5, d: 0.04, g: 0.9 }); audio.tone(o, t + d, { f: f * 0.6, d: 0.05, g: 0.2 }); } audio.burst(o, t + 0.09, { type: 'lowpass', f: 500, d: 0.07, g: 0.6 }); });
export const chime = () => at(t => { const o = audio.out(0.32, 0); for (const [d, f] of [[0, 784], [0.28, 659], [0.56, 523]]) { audio.tone(o, t + d, { f, d: 0.7, g: 0.35 }); audio.tone(o, t + d, { f: f * 2.01, d: 0.3, g: 0.08 }); } audio.burst(o, t + 0.02, { f: 3000, q: 0.6, d: 1.1, g: 0.035 }); });
export const taps = (g = 1, pan = 0) => at(t => { const o = audio.out(0.8 * g, pan); for (const d of [0, 0.34]) { audio.burst(o, t + d, { f: 1900, q: 6, d: 0.05, g: 0.8 }); audio.tone(o, t + d, { f: 310, f2: 170, d: 0.09, g: 0.7 }); } });
export const far = (n = 6) => { for (let i = 0; i < n; i++) setTimeout(() => clash(0.5, 0.16), i * R(260, 520)); };
export const creak = () => at(t => { const o = audio.out(0.3); audio.tone(o, t, { f: 210, f2: 150, type: 'sawtooth', a: 0.05, d: 0.35, g: 0.14 }); });
export const drop = (pan = 0.2) => at(t => { const o = audio.out(0.5, pan); for (const [d, g] of [[0, 1], [0.12, 0.6], [0.2, 0.4], [0.26, 0.25]]) for (const f of [1870, 2950, 4100]) audio.tone(o, t + d, { f: f * R(0.96, 1.04), d: 0.16, g: 0.2 * g }); });
export const cough = () => at(t => { const o = audio.out(0.16, 0); for (const d of [0, 0.26]) audio.burst(o, t + d, { f: 900, q: 1, a: 0.01, d: 0.12, g: 0.7 }); });
