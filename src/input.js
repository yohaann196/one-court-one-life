// Keyboard, mouse, gamepad and touch, reduced to one small frame of intent.
const SHOT = { KeyJ: 'drive', Space: 'drive', KeyZ: 'drive', KeyK: 'chop', KeyX: 'chop', KeyL: 'drop', KeyC: 'drop' };
const ACT = new Set(['KeyE', 'Space', 'Enter', 'KeyJ', 'KeyZ']);
class Input {
  constructor() {
    this.k = new Set(); this.q = []; this.look = [0, 0]; this.mode = 'menu'; this.sens = 1; this.touch = false; this.stick = [0, 0]; this.pad = {}; this.shots = [];
    addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') { if (e.code === 'Enter') this.q.push('act'); return; }
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      if (e.repeat) return; this.k.add(e.code); this.key(e.code, true);
    });
    addEventListener('keyup', e => { this.k.delete(e.code); this.key(e.code, false); });
    addEventListener('blur', () => { this.k.clear(); for (const s of [...this.shots]) this.shot(s, false); this.onBlur?.(); });
    const cv = document.getElementById('view');
    addEventListener('mousemove', e => { if (!this.touch) { this.mx = (e.clientX / innerWidth - 0.5) * 2; this.mouse = performance.now(); } if (document.pointerLockElement) { this.look[0] += e.movementX; this.look[1] += e.movementY; } else if (this.drag && this.mode === 'walk') { this.look[0] -= (e.clientX - this.drag[0]) * 1.6; this.look[1] -= (e.clientY - this.drag[1]) * 1.6; this.drag = [e.clientX, e.clientY]; } });
    addEventListener('pointerdown', () => { this.ptr = true; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { this.ptr = false; });
    cv.addEventListener('mousedown', e => {
      if (this.touch) return;
      if (this.mode === 'match') this.shot(e.button === 2 ? 'chop' : e.button === 1 ? 'drop' : 'drive', true);
      else if (this.mode === 'walk') { if (!document.pointerLockElement) { this.drag = [e.clientX, e.clientY]; try { cv.requestPointerLock()?.catch?.(() => {}); } catch { /* dragging still works */ } } else if (e.button === 0) this.q.push('act'); }
    });
    addEventListener('mouseup', e => { this.drag = null; if (this.mode === 'match') this.shot(e.button === 2 ? 'chop' : e.button === 1 ? 'drop' : 'drive', false); });
    addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('touchstart', () => { if (!this.touch) { this.touch = true; this.setMode(this.mode); } }, { passive: true });
    addEventListener('click', e => { if (!document.pointerLockElement && !e.target.closest('li,button,input,#doc')) this.q.push('tap'); });
    this.initTouch(cv);
  }
  key(c, on) {
    if (this.mode === 'match' && SHOT[c]) this.shot(SHOT[c], on);
    if (['KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight'].includes(c) && on) this.mouse = 0; if (!on) return;
    if (ACT.has(c)) this.q.push('act'); if (c === 'Escape' || c === 'KeyP') this.q.push('pause'); if (c === 'Escape' || c === 'Backspace') this.q.push('back');
    if (c === 'ArrowUp' || c === 'KeyW') this.q.push('up'); if (c === 'ArrowDown' || c === 'KeyS') this.q.push('down'); if (c === 'ArrowLeft' || c === 'KeyA') this.q.push('left'); if (c === 'ArrowRight' || c === 'KeyD') this.q.push('right');
  }
  shot(s, on) { if (on) { if (!this.shots.includes(s)) { this.shots.push(s); this.pressed = s; } } else if (this.shots.includes(s)) { this.shots = this.shots.filter(x => x !== s); this.released = s; } }
  setMode(m) {
    this.mode = m; if (m !== 'walk' && document.pointerLockElement) document.exitPointerLock(); if (m !== 'match') this.shots = [];
    const t = document.getElementById('touch'); t.hidden = !(this.touch && (m === 'match' || m === 'walk')); const pads = document.getElementById('pads');
    pads.replaceChildren(...(m === 'match' ? [['pause', 'Pause'], ['drop', 'Drop'], ['chop', 'Chop'], ['drive', 'Drive']] : [['act', 'Look'], ['pause', 'Pause']]).map(([id, label]) => {
      const b = document.createElement('button'); b.textContent = label; if (m === 'match' && (id === 'pause' || id === 'drive')) b.className = id === 'pause' ? 'wide' : 'big';
      const f = on => e => { e.preventDefault(); b.classList.toggle('on', on && id !== 'pause'); if (id === 'act' || id === 'pause') { if (on) this.q.push(id); } else this.shot(id, on); };
      b.addEventListener('pointerdown', f(true)); b.addEventListener('pointerup', f(false)); b.addEventListener('pointercancel', f(false)); return b;
    }));
  }
  initTouch(cv) {
    const nub = document.querySelector('#stick i'), T = {};
    cv.addEventListener('touchstart', e => { for (const t of e.changedTouches) T[t.identifier] = { x: t.clientX, y: t.clientY, ox: t.clientX, oy: t.clientY, l: t.clientX < innerWidth * 0.45 }; }, { passive: true });
    cv.addEventListener('touchmove', e => { for (const t of e.changedTouches) { const s = T[t.identifier]; if (!s) continue; if (s.l) { const dx = (t.clientX - s.ox) / 52, dy = (t.clientY - s.oy) / 52, d = Math.max(1, Math.hypot(dx, dy)); this.stick = [dx / d, dy / d]; nub.style.transform = `translate(${dx / d * 40}px,${dy / d * 40}px)`; } else { this.look[0] += (t.clientX - s.x) * 2.4; this.look[1] += (t.clientY - s.y) * 2.4; } s.x = t.clientX; s.y = t.clientY; } }, { passive: true });
    const end = e => { for (const t of e.changedTouches) { if (T[t.identifier]?.l) { this.stick = [0, 0]; nub.style.transform = ''; } delete T[t.identifier]; } };
    cv.addEventListener('touchend', end, { passive: true }); cv.addEventListener('touchcancel', end, { passive: true });
  }
  gamepad() {
    const g = navigator.getGamepads?.()[0]; if (!g) return null; const b = i => !!g.buttons[i]?.pressed, now = { drive: b(0) || b(7), chop: b(2) || b(6), drop: b(1), pause: b(9), up: b(12) || g.axes[1] < -0.6, down: b(13) || g.axes[1] > 0.6, left: b(14) || g.axes[0] < -0.6, right: b(15) || g.axes[0] > 0.6 };
    for (const k in now) if (now[k] !== !!this.pad[k]) { if (this.mode === 'match' && ['drive', 'chop', 'drop'].includes(k)) this.shot(k, now[k]); if (now[k]) this.q.push(k === 'drive' ? 'act' : k === 'drop' ? 'back' : k); }
    this.pad = now; this.padHeld = now.drive || now.chop || now.drop; const z = v => Math.abs(v) < 0.2 ? 0 : v; return { x: z(g.axes[0]), y: z(g.axes[1]), lx: z(g.axes[2] || 0), ly: z(g.axes[3] || 0), run: b(6) || b(7) };
  }
  get down() { return this.k.size > 0 || !!this.ptr || !!this.padHeld; } // holding anything at all
  // One frame. Consumes edges.
  frame(dt) {
    const k = this.k, g = this.gamepad(), walk = this.mode === 'walk'; let x = 0, z = 0, tx = 0;
    if (k.has('KeyA')) x--; if (k.has('KeyD')) x++; if (k.has('ArrowLeft')) walk ? tx-- : x--; if (k.has('ArrowRight')) walk ? tx++ : x++; if (k.has('KeyW') || k.has('ArrowUp')) z--; if (k.has('KeyS') || k.has('ArrowDown')) z++;
    x += this.stick[0]; z += this.stick[1]; if (g) { x += g.x; z += g.y; } const d = Math.hypot(x, z); if (d > 1) { x /= d; z /= d; }
    let bat = null; if (this.mode === 'match') { if (this.mouse) bat = this.mx * 1.25; else if (this.touch) bat = this.stick[0] * 1.15; const w = bat ?? 0; this.fl = (this.fl || 0) * 0.8 + (w - (this.lb ?? w)) / Math.max(dt, 0.005) * 0.2; this.lb = w; if (this.touch) z = 0; x = Math.abs(x) < 0.25 ? 0 : x; z = Math.abs(z) < 0.25 ? 0 : z; }
    const f = { tx: bat, fx: this.fl || 0, mx: x, mz: z, held: this.shots.at(-1) || null, pressed: this.pressed || null, released: this.released || null, q: this.q, run: k.has('ShiftLeft') || k.has('ShiftRight') || !!g?.run,
      lx: this.look[0] * 0.0022 * this.sens + tx * dt * 2.1 + (g ? g.lx * dt * 2.6 : 0), ly: this.look[1] * 0.0022 * this.sens + (g ? g.ly * dt * 1.8 : 0) };
    f.has = n => f.q.includes(n); this.q = []; this.pressed = this.released = null; this.look = [0, 0]; return f;
  }
}
export const input = new Input();
