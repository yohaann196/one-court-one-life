// The loop, game-time waits, fades, and saved state.
import { Screen, dispose, clamp, smooth, lerp } from './gfx/core.js';
import { input } from './input.js';
import { ui } from './ui.js';
import { audio } from './audio/audio.js';

const KEY = 'one-court-one-life';
export const DEFAULT = { chapter: 0, name: 'ARLEN', stats: { power: 0, control: 0, legs: 0 }, found: [], lets: 0, log: [], flags: {}, best: 0 };
export const SETTINGS = { volume: 0.8, sens: 1, assist: 1, invert: false, calm: false, length: 0 };
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };

export const game = {
  save: null, settings: { ...SETTINGS }, endings: [], view: null, time: 0, tasks: new Set(), paused: false, fade: 0,
  init(canvas) {
    const d = load(); Object.assign(this.settings, d.settings); this.endings = d.endings || []; this.stored = d.save || null; this.screen = new Screen(canvas); this.apply();
    let last = performance.now(); const loop = now => { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; this.tick(dt); }; requestAnimationFrame(loop);
    input.onBlur = () => { if (this.view?.pausable && !this.paused) this.pause?.(); };
  },
  apply() { audio.volume(this.settings.volume); input.sens = this.settings.sens; },
  store() { try { localStorage.setItem(KEY, JSON.stringify({ save: this.stored, settings: this.settings, endings: this.endings })); } catch { /* private window: play on without saving */ } },
  get nerve() { return Math.min(5, Math.floor((this.save?.found.length || 0) * 0.65)); },

  tick(dt) {
    const f = input.frame(dt); for (const k of f.q) { if (ui.nav && k !== 'act' && k !== 'pause') ui.nav(k); else if (k === 'act') ui.act(); else if (k === 'tap' && !ui.nav && !ui.act() && input.touch && input.mode === 'walk') f.q.push('act'); } if (this.paused) return this.draw(0);
    if (f.has('pause') && this.view?.pausable && !ui.nav && !ui.busy) { this.pause(); return; }
    dt *= this.rate || 1; this.time += dt; for (const t of [...this.tasks]) t(dt); this.view?.update(dt, f); this.draw(dt);
  },
  draw() { const v = this.view, s = this.screen; if (!v) return; const g = { ...v.grade }; if (this.settings.calm) { g.vhs = Math.min(0.25, g.vhs || 0); g.warp = 0; g.split = 0; } s.grade(g); s.u.uFade.value = this.fade; s.u.uFlash.value = this.settings.calm ? 0 : v.flash || 0; s.render(v.scene, v.cam, this.time); },

  // ---- things a script can wait for. All run on game time, so pausing pauses them. ----
  run(fn) { return new Promise(res => { const t = dt => { if (fn(dt)) { this.tasks.delete(t); res(); } }; this.tasks.add(t); }); },
  wait(s) { return this.run(dt => (s -= dt) <= 0); },
  until(fn) { return this.run(() => fn()); },
  tween(d, fn, ease = smooth) { let t = 0; return this.run(dt => { t += dt; const k = clamp(t / d); fn(ease(k)); return k >= 1; }); },
  fadeTo(v, d = 0.8) { const a = this.fade, me = this.fading = {}; return d ? this.tween(d, k => { if (this.fading === me) this.fade = lerp(a, v, k); }) : (this.fade = v, Promise.resolve()); }, // the newest fade wins
  // Skippable stretch of cutscene: resolves early if the player holds back.
  async show(view, mode) { const old = this.view; this.view = view; if (old && old !== view) old.dispose ? old.dispose() : dispose(old.scene); input.setMode(mode || view.mode || 'menu'); },
};
