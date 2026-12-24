// Keyboard, mouse, gamepad and touch, reduced to one small frame of intent.
const ACT = new Set(['KeyE', 'Space', 'Enter', 'KeyF']);
class Input {
  constructor() {
    this.k = new Set(); this.q = []; this.look = [0, 0]; this.mode = 'menu'; this.sens = 1; this.touch = false; this.stick = [0, 0]; this.pad = {}; this.mx = 0; this.my = 0.3;
    addEventListener('keydown', e => {
      if (e.target.tagName === 'INPUT') { if (e.code === 'Enter') this.q.push('act'); return; }
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
      if (e.repeat) return; this.k.add(e.code); this.key(e.code, true);
    });
    addEventListener('keyup', e => { this.k.delete(e.code); this.key(e.code, false); });
    addEventListener('blur', () => { this.k.clear(); this.onBlur?.(); });
    const cv = document.getElementById('view');
    addEventListener('mousemove', e => { if (!this.touch) { this.mx = (e.clientX / innerWidth - 0.5) * 2; this.my = (e.clientY / innerHeight - 0.5) * 2; this.mouse = 1; } if (document.pointerLockElement) { this.look[0] += e.movementX; this.look[1] += e.movementY; } else if (this.drag && this.mode === 'walk') { this.look[0] -= (e.clientX - this.drag[0]) * 1.6; this.look[1] -= (e.clientY - this.drag[1]) * 1.6; this.drag = [e.clientX, e.clientY]; } });
    addEventListener('pointerdown', () => { this.ptr = true; }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => { this.ptr = false; });
    cv.addEventListener('mousedown', e => {
      if (this.touch) return;
      if (this.mode === 'walk') { if (e.button === 0) this.q.push('fire'); if (!document.pointerLockElement && !document.getElementById('prompt')?.hidden) this.q.push('act'); else if (!document.pointerLockElement) { this.drag = [e.clientX, e.clientY]; try { cv.requestPointerLock()?.catch?.(() => {}); } catch { /* dragging still works */ } } else if (e.button === 0) this.q.push('act'); }
    });
    addEventListener('mouseup', () => { this.drag = null; });
    addEventListener('contextmenu', e => e.preventDefault());
    addEventListener('touchstart', () => { if (!this.touch) { this.touch = true; this.setMode(this.mode); } }, { passive: true });
    addEventListener('pointermove', e => { if (this.touch && e.pointerType === 'mouse' && (e.movementX || e.movementY)) { this.touch = false; this.setMode(this.mode); } }); // a laptop with a touch screen: go back to the mouse
    addEventListener('click', e => { if (!document.pointerLockElement && !e.target.closest('li,button,input,#doc')) this.q.push('tap'); });
    this.initTouch(cv);
  }
  key(c, on) {
    if (!on) return; if (/^(Key[WASD]|Arrow)/.test(c)) this.mouse = 0; // whichever you touched last has the bat
    if (ACT.has(c)) this.q.push('act'); if (c === 'Escape' || c === 'KeyP') this.q.push('pause'); if (c === 'Escape' || c === 'Backspace') this.q.push('back');
    if (c === 'ArrowUp' || c === 'KeyW') this.q.push('up'); if (c === 'ArrowDown' || c === 'KeyS') this.q.push('down'); if (c === 'ArrowLeft' || c === 'KeyA') this.q.push('left'); if (c === 'ArrowRight' || c === 'KeyD') this.q.push('right');
  }
  setMode(m) {
    this.mode = m; if (m !== 'walk' && document.pointerLockElement) document.exitPointerLock(); document.body.classList.toggle('playing', m === 'match'); this.stick = [0, 0]; this.free?.();
    const t = document.getElementById('touch'); t.hidden = !(this.touch && (m === 'match' || m === 'walk')); t.className = m; const pads = document.getElementById('pads');
    pads.replaceChildren(...(m === 'match' ? [['pause', 'Pause']] : [['act', 'Look'], ['pause', 'Pause']]).map(([id, label]) => { const b = document.createElement('button'); b.textContent = label; if (id === 'pause') b.className = 'wide'; b.addEventListener('pointerdown', e => { e.preventDefault(); this.q.push(id); }); return b; }));
  }
  // One thumbstick. In a match it is the bat, and it comes to wherever the thumb lands; walking, it is the left half of the screen and the right half looks.
  initTouch(cv) {
    const st = document.getElementById('stick'), nub = st.querySelector('i'), T = {}; let own = null; this.free = () => { own = null; for (const k in T) delete T[k]; st.style.cssText = ''; nub.style.transform = ''; };
    cv.addEventListener('touchstart', e => { if (!this.touch) { this.touch = true; this.setMode(this.mode); } for (const t of e.changedTouches) { const match = this.mode === 'match', l = own == null && (match || t.clientX < innerWidth * 0.45); T[t.identifier] = { x: t.clientX, y: t.clientY, ox: t.clientX, oy: t.clientY, l }; if (l) { own = t.identifier; const r = st.offsetWidth / 2; st.style.left = t.clientX - r + 'px'; st.style.top = t.clientY - r + 'px'; st.style.bottom = 'auto'; } } }, { passive: true });
    cv.addEventListener('touchmove', e => { for (const t of e.changedTouches) { const s = T[t.identifier]; if (!s) continue; if (s.l && !st.offsetWidth) { s.ox = t.clientX; s.oy = t.clientY; this.stick = [0, 0]; } else if (s.l) { // the stick is hidden while somebody is talking: start again from wherever the thumb is
        const R = st.offsetWidth * 0.42, dx = (t.clientX - s.ox) / R, dy = (t.clientY - s.oy) / R, d = Math.max(1, Math.hypot(dx, dy)); this.stick = [dx / d, dy / d]; nub.style.transform = `translate(${dx / d * R}px,${dy / d * R}px)`; } else if (this.mode === 'walk') { this.look[0] += (t.clientX - s.x) * 2.4; this.look[1] += (t.clientY - s.y) * 2.4; } s.x = t.clientX; s.y = t.clientY; } }, { passive: true });
    const end = e => { for (const t of e.changedTouches) { if (T[t.identifier]?.l) { this.stick = [0, 0]; own = null; st.style.cssText = ''; nub.style.transform = ''; } delete T[t.identifier]; } };
    cv.addEventListener('touchend', end, { passive: true }); cv.addEventListener('touchcancel', end, { passive: true });
  }
  gamepad() {
    const g = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!g) return null; const b = i => !!g.buttons[i]?.pressed, now = { act: b(0), back: b(1), pause: b(9), up: b(12) || g.axes[1] < -0.6, down: b(13) || g.axes[1] > 0.6, left: b(14) || g.axes[0] < -0.6, right: b(15) || g.axes[0] > 0.6 };
    for (const k in now) if (now[k] && !this.pad[k]) this.q.push(k); this.pad = now; this.padHeld = b(0) || b(1) || b(2) || b(3) || b(6) || b(7); const z = v => Math.abs(v) < 0.12 ? 0 : v; return { x: z(g.axes[0]), y: z(g.axes[1]), lx: z(g.axes[2] || 0), ly: z(g.axes[3] || 0), run: b(6) || b(7) };
  }
  get down() { return this.k.size > 0 || !!this.ptr || !!this.padHeld; } // holding anything at all
  // Where the hand is, on the table: metres across, metres back from the net.
  bat(f, g) {
    if (g && (g.x || g.y || g.lx || g.ly)) this.mouse = -1; const s = this.touch ? this.stick : this.mouse === -1 && g ? (Math.hypot(g.lx, g.ly) > Math.hypot(g.x, g.y) ? [g.lx, g.ly] : [g.x, g.y]) : null;
    if (s) { f.tx = s[0] * 1.02; f.tz = 1.72 + s[1] * (s[1] < 0 ? 0.7 : 0.43); f.soft = 0.75; } else if (this.mouse) { f.tx = this.mx * 1.12; f.tz = 1.55 + this.my * 0.88; } else { f.kx = f.mx; f.kz = f.mz; }
  }
  // One frame. Consumes edges.
  frame(dt) {
    const k = this.k, g = this.gamepad(), walk = this.mode === 'walk'; let x = 0, z = 0, tx = 0;
    if (k.has('KeyA')) x--; if (k.has('KeyD')) x++; if (k.has('ArrowLeft')) walk ? tx-- : x--; if (k.has('ArrowRight')) walk ? tx++ : x++; if (k.has('KeyW') || k.has('ArrowUp')) z--; if (k.has('KeyS') || k.has('ArrowDown')) z++;
    x += this.stick[0]; z += this.stick[1]; if (g) { x += g.x; z += g.y; } const d = Math.hypot(x, z); if (d > 1) { x /= d; z /= d; }
    const f = { mx: x, mz: z, q: this.q, run: k.has('ShiftLeft') || k.has('ShiftRight') || !!g?.run,
      lx: this.look[0] * 0.0022 * this.sens + tx * dt * 2.1 + (g ? g.lx * dt * 2.6 : 0), ly: this.look[1] * 0.0022 * this.sens + (g ? g.ly * dt * 1.8 : 0) };
    if (this.mode === 'match') this.bat(f, g); f.has = n => f.q.includes(n); this.q = []; this.look = [0, 0]; return f;
  }
}
export const input = new Input();
