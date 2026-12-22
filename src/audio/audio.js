// All sound in the game is made here, at run time.
import { speak } from './voice.js';
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
const mtof = m => 440 * 2 ** ((m - 69) / 12);

// Forty notes. One per stroke. [melody, chord] with a chord every fourth.
const MEL = [66, 74, 73, 71, 71, 74, 79, 78, 78, 69, 74, 76, 73, 76, 69, 73, 71, 76, 79, 78, 74, 78, 71, 74, 79, 78, 74, 71, 73, 76, 78, 81, 83, 79, 74, 76, 78, 76, 74, 74];
const CH = [[47, 54, 62], [43, 50, 59], [50, 57, 66], [45, 52, 61], [40, 52, 59], [47, 54, 62], [43, 55, 62], [45, 57, 64], [43, 50, 59], [38, 50, 57]];

class Audio {
  constructor() { this.vol = 0.8; this.loops = {}; this.voices = new Map(); }
  start() {
    if (this.c) { this.c.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    this.build(new C()); if (this.wantSpace) this.space(this.wantSpace); if (this.want) this.beds(this.want);
  }
  build(c) {
    this.c = c; const g = (v, to) => { const n = c.createGain(); n.gain.value = v; n.connect(to); return n; };
    this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -8; this.comp.ratio.value = 4; this.comp.attack.value = 0.002; this.comp.release.value = 0.12; 
    const lim = c.createWaveShaper(), n = 2049, cv = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1) * 2 - 1) * 2, a = Math.abs(x); cv[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.36 * Math.tanh((a - 0.6) / 0.36)); } // the loudest hits lean on this instead of clipping
    lim.curve = cv; const half = c.createGain(); half.gain.value = 0.5; this.comp.connect(half).connect(lim).connect(c.destination);
    this.master = g(this.vol, this.comp);
    this.wet = g(0.9, this.master); this.rev = c.createConvolver(); this.rev.connect(this.wet);
    this.sfx = g(1, this.master); this.sfxSend = g(0.25, this.rev); this.amb = g(0.9, this.master); this.mus = g(0.75, this.master); this.musSend = g(0.5, this.rev);
    // tape: everything musical goes through a slightly wrong transport
    this.tape = c.createDelay(0.1); this.tape.delayTime.value = 0.03; this.wow = c.createOscillator(); this.wow.frequency.value = 0.43; this.wowG = c.createGain(); this.wowG.gain.value = 0.0011; this.wow.connect(this.wowG).connect(this.tape.delayTime); this.wow.start();
    this.flut = c.createOscillator(); this.flut.frequency.value = 6.1; const fg = c.createGain(); fg.gain.value = 0.00007; this.flut.connect(fg).connect(this.tape.delayTime); this.flut.start();
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3600; this.tape.connect(lp); lp.connect(this.mus); lp.connect(this.musSend);
    this.white = this.noise(2, 0); this.brown = this.noise(4, 1); this.space('room');
  }
  noise(sec, brown) { const c = this.c, b = c.createBuffer(1, sec * c.sampleRate, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + 0.02 * w) / 1.02; d[i] = l * 3.5; } else d[i] = w; }
    if (brown) { const n = c.sampleRate * 0.2 | 0; for (let i = 0; i < n; i++) { const k = i / n; d[i] = d[i] * k + d[d.length - n + i] * (1 - k); } } return b; }
  // Impulse responses for each kind of place.
  space(name) {
    if (!this.c) { this.wantSpace = name; return; } if (this.spaceName === name) return; this.spaceName = name;
    const [sec, decay, dark, pre, send] = { room: [0.7, 5, 0.35, 0.004, 0.18], hall: [1.7, 3.6, 0.45, 0.012, 0.3], shed: [2.8, 3, 0.5, 0.02, 0.42], open: [1.1, 6, 0.75, 0.05, 0.1], fog: [2.4, 4, 0.82, 0.07, 0.2], bowl: [3.2, 3.2, 0.6, 0.09, 0.3], flat: [5, 2.4, 0.85, 0.16, 0.34] }[name];
    const c = this.c, sr = c.sampleRate, b = c.createBuffer(2, sec * sr, sr);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let l = 0; for (let i = pre * sr | 0; i < d.length; i++) { const k = i / d.length; l += ((Math.random() * 2 - 1) - l) * (1 - dark * (0.6 + 0.4 * k)); d[i] = l * Math.pow(1 - k, decay); } if (name === 'bowl' || name === 'flat' || name === 'shed') for (let e = 1; e < 4; e++) d[(pre * 2 + 0.07 * e * (1 + ch * 0.1)) * sr | 0] += 0.5 / e; }
    this.rev.buffer = b; this.sfxSend.gain.value = send;
  }
  volume(v) { this.vol = v; if (this.c) this.master.gain.setTargetAtTime(v, this.c.currentTime, 0.05); }
  duck(v, t = 0.4) { if (this.c) { this.amb.gain.setTargetAtTime(v * 0.9, this.c.currentTime, t); } }

  out(gain, pan = 0, bus = this.sfx, send = this.sfxSend, sendK = 1) { const c = this.c, g = c.createGain(); g.gain.value = gain; let n = g; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); n = p; } n.connect(bus); if (send && sendK) { const s = c.createGain(); s.gain.value = sendK; n.connect(s); s.connect(send); } return g; }
  burst(to, t, { type = 'bandpass', f = 1000, q = 1, a = 0.001, d = 0.1, g = 1, f2 = 0, buf = this.white, rate = 1 }) {
    const c = this.c, s = c.createBufferSource(); s.buffer = buf; s.playbackRate.value = rate; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + d); fl.Q.value = q; const e = c.createGain();
    e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(g * 0.006, t + a + d); e.gain.linearRampToValueAtTime(0, t + a + d + 0.03); s.connect(fl).connect(e).connect(to); s.start(t, Math.random()); s.stop(t + a + d + 0.05);
  }
  tone(to, t, { f = 440, f2 = 0, type = 'sine', a = 0.002, d = 0.2, g = 0.3, det = 0 }) {
    const c = this.c, o = c.createOscillator(), e = c.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(g * 0.006, t + a + d); e.gain.linearRampToValueAtTime(0, t + a + d + 0.03); o.connect(e).connect(to); o.start(t); o.stop(t + a + d + 0.05);
  }

  // ---- tennis. The part that has to be right. ----
  hit({ power = 0.6, pan = 0, dist = 0, kind = 'top', sweet = false, muffled = 0, delay = 0 } = {}) {
    if (!this.c) return; const t = this.c.currentTime + delay, far = clamp(dist), o = this.out((1.7 - far * 0.85) * (0.55 + power * 0.5), pan, this.sfx, this.sfxSend, 0.8 + far * 1.4), sl = kind === 'slice' || kind === 'drop';
    const dull = (1 - far * 0.35) * (1 - muffled * 0.7);
    this.tone(o, t, { f: 210 + power * 60, f2: 105, d: 0.07, g: 0.75 });                                    // the ball deforming
    this.tone(o, t, { f: 520 + power * 160, f2: 380, d: 0.045, g: 0.35, type: 'triangle' });
    this.burst(o, t, { f: (sl ? 2900 : 1750 + power * 700) * dull, q: 0.8, d: sl ? 0.07 : 0.028, g: 0.9 });      // felt on strings
    if (!muffled) for (const [f, g, d] of [[611, 0.1, 0.16], [1270, 0.045, 0.09]]) this.tone(o, t, { f: f * (1 + (Math.random() - 0.5) * 0.02), d, g: g * (sweet ? 0.6 : 1.2) });  // frame ring
    if (sweet) { this.tone(o, t, { f: 330, f2: 165, d: 0.12, g: 0.5 }); this.burst(o, t, { type: 'lowpass', f: 500, d: 0.06, g: 0.9 }); }
    if (kind === 'serve' || kind === 'smash') this.burst(o, t, { f: 1100, q: 0.6, d: 0.06, g: 0.8 });
  }
  bounce({ surf = 'hard', v = 0.5, pan = 0, dist = 0, delay = 0 } = {}) {
    if (!this.c) return; const t = this.c.currentTime + delay, far = clamp(dist), o = this.out((1.1 - far * 0.5) * (0.4 + v * 0.7), pan, this.sfx, this.sfxSend, 0.8 + far);
    const S = { grass: [120, 520, 0.05, 0.35], hard: [235, 1500, 0.03, 0.7], clay: [170, 900, 0.06, 0.6], sand: [95, 420, 0.09, 0.9] }[surf];
    this.tone(o, t, { f: S[0], f2: S[0] * 0.55, d: 0.075, g: 0.9 }); this.burst(o, t, { f: S[1], q: 0.7, d: S[2], g: S[3] }); if (surf === 'clay' || surf === 'sand') this.burst(o, t + 0.01, { type: 'highpass', f: 3000, d: 0.09, g: 0.16 }); if (surf === 'sand') this.burst(o, t + 0.02, { f: 900, f2: 300, d: 0.18, g: 0.22 });
  }
  net() { if (!this.c) return; const t = this.c.currentTime, o = this.out(0.5); this.burst(o, t, { type: 'lowpass', f: 700, d: 0.16, g: 0.8 }); this.tone(o, t, { f: 95, f2: 60, d: 0.18, g: 0.5 }); for (let i = 0; i < 4; i++) this.burst(o, t + 0.04 * i, { f: 2600, q: 3, d: 0.02, g: 0.12 }); }
  step(surf = 'lino', g = 1, pan = 0) {
    if (!this.c) return; const t = this.c.currentTime, o = this.out(0.62 * g * (0.8 + Math.random() * 0.4), pan, this.sfx, this.sfxSend, 1.2), r = 0.9 + Math.random() * 0.2;
    if (surf === 'lino' || surf === 'hard') { this.tone(o, t, { f: 130 * r, f2: 70, d: 0.05, g: 0.8 }); this.burst(o, t, { f: 1500 * r, q: 1.2, d: 0.03, g: 0.5 }); if (surf === 'hard' && Math.random() < 0.3 * g) this.burst(o, t + 0.01, { f: 3400 * r, q: 14, d: 0.09, g: 0.8, f2: 3000 }); }
    else if (surf === 'wood') { this.tone(o, t, { f: 105 * r, f2: 62, d: 0.09, g: 1 }); this.burst(o, t, { f: 700 * r, d: 0.04, g: 0.6 }); }
    else if (surf === 'carpet' || surf === 'grass') this.burst(o, t, { type: 'lowpass', f: 480 * r, d: 0.09, g: 1.1 });
    else if (surf === 'sand') { this.burst(o, t, { f: 800 * r, f2: 260, d: 0.16, g: 1 }); this.burst(o, t + 0.05, { type: 'highpass', f: 2600, d: 0.1, g: 0.22 }); }
    else { this.burst(o, t, { f: 1100 * r, d: 0.07, g: 0.9 }); this.burst(o, t + 0.03, { type: 'highpass', f: 2800, d: 0.07, g: 0.3 }); }
  }

  // ---- the building ----
  clunk(g = 1, pan = 0) { if (!this.c) return; const t = this.c.currentTime, o = this.out(0.9 * g, pan, this.sfx, this.sfxSend, 2.6); this.tone(o, t, { f: 74, f2: 38, d: 0.35, g: 1 }); this.burst(o, t, { f: 420, q: 0.8, d: 0.08, g: 0.9 }); this.burst(o, t + 0.012, { f: 2100, q: 5, d: 0.05, g: 0.35 }); this.tone(o, t, { f: 187, d: 0.5, g: 0.12 }); }
  seat(pan = 0, g = 1) { if (!this.c) return; const t = this.c.currentTime, o = this.out(0.5 * g, pan, this.sfx, this.sfxSend, 2); for (let i = 0; i < 9; i++) this.burst(o, t + i * 0.045 + Math.random() * 0.02, { f: 620 - i * 22, q: 16, d: 0.05, g: 0.7 }); this.tone(o, t + 0.45, { f: 150, f2: 82, d: 0.09, g: 0.8 }); this.burst(o, t + 0.45, { f: 900, d: 0.05, g: 0.6 }); }
  door() { if (!this.c) return; const t = this.c.currentTime, o = this.out(0.5, 0, this.sfx, this.sfxSend, 1.6); this.burst(o, t, { f: 1800, q: 6, d: 0.03, g: 0.7 }); for (let i = 0; i < 12; i++) this.burst(o, t + 0.1 + i * 0.035, { f: 330 + i * 13, q: 22, d: 0.05, g: 0.35 }); this.tone(o, t + 0.72, { f: 92, f2: 50, d: 0.2, g: 1 }); this.burst(o, t + 0.72, { f: 500, d: 0.09, g: 0.7 }); }
  tick(g = 1) { if (!this.c) return; const o = this.out(0.14 * g); this.burst(o, this.c.currentTime, { f: 2600, q: 8, d: 0.02, g: 1 }); }
  paper() { if (!this.c) return; const t = this.c.currentTime, o = this.out(0.22); for (let i = 0; i < 6; i++) this.burst(o, t + Math.random() * 0.22, { type: 'highpass', f: 2400 + Math.random() * 2500, d: 0.05, g: 0.5 }); }
  ui(k = 0) { if (!this.c) return; const o = this.out(0.13); const t = this.c.currentTime; this.tone(o, t, { f: k ? 330 : 235, f2: k ? 200 : 170, d: 0.06, g: 1 }); this.burst(o, t, { f: 1500, d: 0.014, g: 0.7 }); }
  blip(pitch = 1) { if (!this.c) return; const o = this.out(0.055, 0, this.sfx, null); this.tone(o, this.c.currentTime, { f: 170 * pitch * (0.94 + Math.random() * 0.12), d: 0.035, g: 1, type: 'triangle' }); }
  heart(g = 1) { if (!this.c) return; const t = this.c.currentTime, o = this.out(0.9 * g, 0, this.sfx, null); this.tone(o, t, { f: 62, f2: 36, d: 0.13, g: 1 }); this.tone(o, t + 0.17, { f: 52, f2: 32, d: 0.16, g: 0.75 }); }
  breath(inn = true, g = 1, pan = 0) { if (!this.c) return; const o = this.out(0.13 * g, pan); this.burst(o, this.c.currentTime, { f: inn ? 900 : 620, f2: inn ? 1500 : 380, q: 1.1, a: inn ? 0.5 : 0.18, d: inn ? 0.35 : 0.9, g: 1 }); }
  ring() { if (!this.c) return; const t = this.c.currentTime, o = this.out(0.13, 0.2, this.sfx, this.sfxSend, 2); for (const s of [0, 0.62]) for (let i = 0; i < 16; i++) for (const f of [1180, 1487]) this.tone(o, t + s + i * 0.026, { f, d: 0.05, g: 0.5 }); }
  horn(g = 1) { if (!this.c) return; const c = this.c, t = c.currentTime, o = this.out(0.34 * g, -0.3, this.amb, this.rev, 1.2); for (const [f, k] of [[58, 1], [87.4, 0.45], [116.5, 0.3], [59.1, 0.6]]) { const s = c.createOscillator(), e = c.createGain(), l = c.createBiquadFilter(); s.type = 'sawtooth'; s.frequency.setValueAtTime(f, t); s.frequency.linearRampToValueAtTime(f * 0.965, t + 3.8); l.type = 'lowpass'; l.frequency.value = 230; e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(k * 0.4, t + 0.7); e.gain.setValueAtTime(k * 0.4, t + 2.6); e.gain.linearRampToValueAtTime(0, t + 4); s.connect(l).connect(e).connect(o); s.start(t); s.stop(t + 4.1); } }
  clap(n = 30, sec = 3, g = 1, unison = 0) { // people, applauding. unison 1: exactly together
    if (!this.c) return; const t = this.c.currentTime, o = this.out(0.42 * g, 0, this.sfx, this.sfxSend, 1.8), per = 0.24;
    for (let i = 0; i < n; i++) { const f = 850 + Math.random() * 900, ph = Math.random() * per * (1 - unison), p = per * (1 + (Math.random() - 0.5) * 0.3 * (1 - unison)), end = sec * (unison ? 1 : 0.55 + Math.random() * 0.45); for (let x = ph; x < end; x += p) this.burst(o, t + x, { f, q: 1.3, d: 0.022, g: 0.5 * (1 - x / sec * 0.6) }); }
  }
  gasp(g = 1) { if (!this.c) return; const t = this.c.currentTime, o = this.out(0.3 * g, 0, this.sfx, this.sfxSend, 2); for (const f of [600, 1050, 1700]) this.burst(o, t, { f, f2: f * 1.25, q: 3, a: 0.16, d: 0.4, g: 0.5 }); }
  sigh(g = 1) { if (!this.c) return; const t = this.c.currentTime, o = this.out(0.34 * g, 0, this.sfx, this.sfxSend, 2); for (const f of [420, 760, 1300]) this.burst(o, t, { f, f2: f * 0.7, q: 3, a: 0.22, d: 0.9, g: 0.5 }); }
  sub(g = 1, f = 41, d = 5) { if (!this.c) return; const t = this.c.currentTime, o = this.out(0.5 * g, 0, this.sfx, this.sfxSend, 1); this.tone(o, t, { f, f2: f * 0.8, a: d * 0.3, d: d * 0.7, g: 1 }); this.tone(o, t, { f: f * 1.51, a: d * 0.4, d: d * 0.6, g: 0.3 }); }

  // ---- beds: buzz, sea, wind, crowd, water, shower, drone. set(name, level) fades them. ----
  bed(name, level, time = 1.2) {
    if (!this.c) return; let l = this.loops[name]; if (!l) { if (!level) return; l = this.loops[name] = this.makeBed(name); } l.gain.setTargetAtTime(level, this.c.currentTime, time / 3); l.level = level;
  }
  beds(map, time = 1.5) { this.want = map; if (!this.c) return; for (const k in this.loops) if (!(k in map)) this.bed(k, 0, time); for (const k in map) this.bed(k, map[k], time); }
  makeBed(name) {
    const c = this.c, out = c.createGain(), g = c.createGain(); g.gain.value = { drone: 0.3, sea: 0.45, crowd: 0.7, water: 0.7 }[name] || 1; out.gain.value = 0; g.connect(out); out.connect(this.amb);
    const n = (buf, type, f, q, k, rate = 1) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = rate; const fl = c.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const e = c.createGain(); e.gain.value = k; s.connect(fl).connect(e).connect(g); s.start(0, Math.random() * 2); return { s, fl, e }; };
    const o = (f, k, type = 'sine') => { const s = c.createOscillator(), e = c.createGain(); s.type = type; s.frequency.value = f; e.gain.value = k; s.connect(e).connect(g); s.start(); return { s, e }; };
    const lfo = (rate, amt, param) => { const s = c.createOscillator(), e = c.createGain(); s.frequency.value = rate; e.gain.value = amt; s.connect(e).connect(param); s.start(); };
    if (name === 'buzz') { o(100, 0.05, 'sawtooth'); o(200.4, 0.035, 'square'); const h = o(6100, 0.004); lfo(0.3, 0.003, h.e.gain); const x = n(this.white, 'bandpass', 3200, 6, 0.05); lfo(7.3, 0.03, x.e.gain); }
    else if (name === 'sea') { const a = n(this.brown, 'lowpass', 420, 0.3, 0.8), b = n(this.white, 'bandpass', 900, 0.5, 0.05); lfo(0.09, 0.5, a.e.gain); lfo(0.09, 0.04, b.e.gain); lfo(0.061, 160, a.fl.frequency); }
    else if (name === 'wind') { const a = n(this.brown, 'bandpass', 320, 2.2, 1.1), b = n(this.white, 'bandpass', 640, 9, 0.1); lfo(0.13, 130, a.fl.frequency); lfo(0.17, 0.5, a.e.gain); lfo(0.07, 220, b.fl.frequency); lfo(0.11, 0.08, b.e.gain); }
    else if (name === 'crowd') { for (const [f, r] of [[310, 0.7], [520, 0.9], [880, 1.13], [1250, 0.8]]) { const a = n(this.brown, 'bandpass', f, 3, 0.9, r * 1.6); lfo(0.8 + r, 0.5, a.e.gain); lfo(2.1 * r, f * 0.12, a.fl.frequency); } }
    else if (name === 'water') { const a = n(this.white, 'bandpass', 1400, 0.7, 0.14); lfo(0.4, 0.05, a.e.gain); n(this.brown, 'lowpass', 500, 0.5, 0.5); }
    else if (name === 'shower') { n(this.white, 'highpass', 1800, 0.4, 0.14); n(this.white, 'bandpass', 700, 0.8, 0.1); }
    else if (name === 'drone') { for (const [f, k] of [[46.2, 0.5], [46.9, 0.45], [69.6, 0.2], [92.1, 0.09], [138.9, 0.03]]) { const x = o(f, k); lfo(0.05 + Math.random() * 0.1, k * 0.5, x.e.gain); } const a = n(this.brown, 'bandpass', 200, 5, 0.6); lfo(0.04, 80, a.fl.frequency); }
    else if (name === 'tape') { n(this.white, 'highpass', 4200, 0.3, 0.05); o(50, 0.05); o(15100, 0.002); }
    else if (name === 'lamps') { o(100, 0.09, 'triangle'); o(300.7, 0.02, 'sawtooth'); const a = n(this.white, 'bandpass', 5200, 3, 0.02); lfo(11, 0.012, a.e.gain); }
    else if (name === 'high') { for (const f of [1960, 1967, 2943]) { const x = o(f, 0.016); lfo(0.1 + Math.random() * 0.2, 0.012, x.e.gain); } }
    return { gain: out.gain, level: 0 };
  }

  // ---- voices ----
  say(text, { pitch = 88, rate = 0.92, wrong = 0, gain = 1, pan = 0 } = {}) {
    if (!this.c) return 0; const key = [text, pitch, rate, wrong].join(); let b = this.voices.get(key);
    if (!b) { const d = speak(text, 22050, { pitch, rate, wrong }); if (!d) return 0; b = this.c.createBuffer(1, d.length, 22050); b.copyToChannel(d, 0); this.voices.set(key, b); }
    const c = this.c, s = c.createBufferSource(); s.buffer = b; const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 380; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2900; const pk = c.createBiquadFilter(); pk.type = 'peaking'; pk.frequency.value = 1500; pk.gain.value = 7;
    s.connect(hp).connect(pk).connect(lp).connect(this.out(1.3 * gain, pan, this.sfx, this.sfxSend, 2.4)); s.start(); return b.duration;
  }

  // ---- music ----
  piano(m, g = 0.4, pan = 0, when = 0, bend = 0) {
    if (!this.c) return; const c = this.c, t = c.currentTime + when, f = mtof(m) * 2 ** (bend / 1200), p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (p.pan) p.pan.value = pan; p.connect(this.tape);
    const D = clamp(5.2 - (m - 40) * 0.055, 1.6, 6); [[1, 1], [2.003, 0.42], [3.009, 0.2], [4.02, 0.11], [5.04, 0.05]].forEach(([h, a], i) => { if (f * h > 9000) return; this.tone(p, t, { f: f * h, a: 0.004, d: D / (1 + i * 0.7), g: a * g * 0.34 }); }); this.tone(p, t, { f: f * 1.0018, a: 0.006, d: D * 0.8, g: g * 0.17 }); this.burst(p, t, { f: 900, d: 0.03, g: g * 0.1 });
  }
  // One stroke of a rally. n counts from 1. Alternates ears, like the ball.
  note(n, { g = 0.3, wrong = 0 } = {}) {
    if (!this.c || n < 1) return; const i = (n - 1) % 40, last = n === 40, pan = n % 2 ? 0.45 : -0.45, b = wrong ? (Math.random() - 0.5) * 70 * wrong : 0;
    this.piano(MEL[i] - (wrong ? 12 : 0), g, pan, 0, b); if (i % 4 === 0) CH[i / 4 | 0].forEach((m, k) => this.piano(m, g * 0.7, -pan * 0.3, k * 0.02, b));
    if (last) [38, 45, 50, 57, 62, 66, 69, 74].forEach((m, k) => this.piano(m, g * 0.9, (k % 2 ? 1 : -1) * 0.3, 0.05 + k * 0.05));
  }
  theme({ from = 1, to = 16, beat = 0.62, g = 0.42, loop = 0, wrong = 0 } = {}) { // the title always breaks off
    this.stopTheme(); if (!this.c) return; let n = from; const tick = () => { if (n <= to) { this.note(n, { g, wrong }); n++; this.th = setTimeout(tick, beat * 1000 * (0.97 + Math.random() * 0.06)); } else if (loop) { n = from; this.th = setTimeout(tick, loop * 1000); } }; tick();
  }
  stopTheme() { clearTimeout(this.th); }
}
export const audio = new Audio();
export { MEL, CH };
