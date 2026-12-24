// The loop, game-time waits, fades, and saved state.
import { Screen, dispose, clamp, smooth, lerp, blood } from './gfx/core.js';
import { input } from './input.js';
import { ui } from './ui.js';
import { audio } from './audio/audio.js';
import { ENDS, encode, decode } from './save.js';
import { is, obj, list, whole, read, like, settings } from './tidy.js';

export const DEFAULT = { chapter: 0, name: 'ARLEN', found: [], deaths: 0, flags: {}, best: 0, one: false }; // one: only one life
export const SETTINGS = { volume: 0.8, music: 0.7, sens: 1, big: 0, invert: false, calm: false, to: 5, gore: 1 };
const story = v => { if (!is(v)) return null; const s = like(DEFAULT, v), c = s.flags.cp; s.chapter = whole(s.chapter, 9); s.found = list(s.found); if (!/^[A-Z' -]{1,9}$/.test(s.name)) s.name = 'ARLEN'; if (c && !(is(c) && Array.isArray(c.games) && c.games.length === 2 && [...c.games, c.r, c.total].every(Number.isInteger))) { s.flags = { ...s.flags }; delete s.flags.cp; } return s; };

export const game = {
  key: 'one-life', // where progress is stored. Each game sets its own before calling init
  save: null, past: { done: false, step: 0, said: 0 }, reach: 0, next: null, settings: { ...SETTINGS }, endings: [], view: null, time: 0, tasks: new Set(), paused: false, fade: 0,
  init(canvas) {
    let d = read(this.key); this.fresh = !d.save && !d.endings?.length && !d.past; if (this.fresh) { let h = null; try { h = decode(decodeURIComponent(location.hash.slice(1))); } catch { /* not one of ours */ } if (h) { d = { ...d, ...h }; this.fresh = false; } }
    this.settings = Object.assign(this.settings, settings(SETTINGS, d.settings)); this.adopt(d); try { navigator.storage?.persist?.().catch(() => {}); } catch { /* it was only a polite request */ } this.screen = new Screen(canvas); this.apply();
    let last = performance.now(); const loop = now => { requestAnimationFrame(loop); const dt = Math.min(0.05, (now - last) / 1000); last = now; this.tick(dt); }; requestAnimationFrame(loop);
    input.onBlur = () => { if (this.view?.pausable && !this.paused) this.pause?.(); };
  },
  apply() { blood.k = this.settings.gore; audio.volume(this.settings.volume); audio.musicVolume(this.settings.music); input.sens = this.settings.sens; },
  // Take on progress from storage, from the address, or from a code somebody typed in.
  adopt(d) { const save = story(d.save); this.last = d.last ?? this.last; this.won ||= !!d.won; this.endings = [...new Set(list(d.endings).map(e => e === 'champion' ? 'serve' : e))].filter(e => ENDS.includes(e)); this.past = { ...like({ step: 0, said: 0 }, d.past), done: !!obj(d.past).done }; this.stored = save && { ...structuredClone(DEFAULT), ...save }; if (save && !is(d.save.flags)) { const c = save.chapter; this.stored.flags = { taught: 1, ...(c > 1 ? { knocked: 1 } : {}), ...(c > 2 ? { known: 1 } : {}) }; } this.name = story({ name: d.name || save?.name })?.name; this.reach = Math.max(whole(d.reach, 9), save?.chapter || 0, this.endings.length ? 7 : 0); if (this.endings.some(e => ['serve', 'ends', 'retired'].includes(e))) this.reach = 9; },
  // Nothing already seen is ever taken away by a code.
  redeem(text) { const h = decode(text); if (!h) return false; this.adopt({ name: h.name, past: h.past.done ? h.past : this.past, endings: [...this.endings, ...h.endings], reach: Math.max(h.reach, this.reach), save: h.save || this.stored }); this.store(); return true; },
  get code() { return encode({ past: this.past, reach: this.reach, endings: this.endings, save: this.stored?.one ? null : this.stored, name: this.name }); },
  store() {
    try { localStorage.setItem(this.key, JSON.stringify({ save: this.stored, settings: this.settings, endings: this.endings, past: this.past, reach: this.reach, last: this.last, won: this.won, name: this.name })); } catch { /* private window: play on without saving */ }
    if (this.past.done && !this.nohash) try { history.replaceState(null, '', '#' + encodeURIComponent(this.code)); } catch { /* in a frame that will not have it */ }
  },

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
