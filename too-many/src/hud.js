// The things that are drawn on top of the picture: your chips, the needle, your smile, and your phone.
import { FIVE } from './games.js';
import { NAME } from './cast.js';
const $ = id => document.getElementById(id), show = (id, on) => { $(id).hidden = !on; }, el = (t, c, text) => { const e = document.createElement(t); if (c) e.className = c; if (text) e.textContent = text; return e; };
export const hud = {
  off() { for (const i of ['hud', 'warn', 'gauge', 'grin', 'cell', 'aim']) show(i, false); $('cell').className = ''; },
  // chips, or null. tells: { ashby: 'Pauline' } for the ones you have caught. strikes: how many times they have caught you
  table({ chips = null, tells = null, strikes = 0, score = null, title = 'Who will die?' } = {}) {
    const h = $('hud'), L = []; if (chips != null) { const p = el('p', 'chips'); p.append(el('i'), `${chips} chip${chips === 1 ? '' : 's'}`); L.push(p); }
    if (tells) { L.push(el('p', 't', title)); for (const id of FIVE) { const p = el('p', 't'), k = tells[id]; p.append(el('b', '', NAME[id]), ': ', k ? el('em', '', k) : '?'); L.push(p); } } if (strikes) L.push(el('p', 'bad', `Caught ${strikes} time${strikes > 1 ? 's' : ''} out of 3`));
    if (score) for (const [n, v, gone] of score) { const p = el('p', gone ? 'gone' : 't'); p.append(el('b', '', n), ` ${v}`); L.push(p); } h.replaceChildren(...L); h.hidden = !L.length;
  },
  warn(text, soon) { const w = $('warn'); w.hidden = !text; if (text) { w.textContent = text; w.className = soon ? 'soon' : ''; } },
  aim(x, y, on) { const a = $('aim'); a.hidden = x == null; if (x != null) { a.style.left = x * 100 + '%'; a.style.top = y * 100 + '%'; a.className = on ? 'on' : ''; } },
  gauge(s, label) { show('gauge', !!s); if (!s) return; const g = $('gauge'), pc = v => (v + 1) * 50 + '%', z = g.querySelector('s'), i = g.querySelector('em i'); g.querySelector('b').textContent = label; z.style.left = pc(s.lo); z.style.width = (s.hi - s.lo) * 50 + '%'; i.style.left = pc(s.x); i.className = s.ok === false ? 'off' : ''; g.querySelector('u i').style.width = Math.min(1, s.good / s.need) * 100 + '%'; },
  // Your own mouth. The two lines are where it has to stay
  grin(s) {
    show('grin', !!s); if (!s) return; const x = $('grin').querySelector('canvas').getContext('2d'), W = 260, H = 130, Y = k => 62 - k * 46, bad = s.ok === false, t = bad ? Math.sin(s.t * 40) * 1.5 : 0, k = s.x, mouth = (w, c) => { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); for (let i = 0; i <= 6; i++) { const u = i / 3 - 1, X = W / 2 + u * 84, q = Y(k) + (1 - u * u) * (18 + k * 42) + t; i ? x.lineTo(X, q) : x.moveTo(X, q); } x.stroke(); };
    x.clearRect(0, 0, W, H); x.lineCap = 'butt'; x.lineJoin = 'miter'; for (const u of [-1, 1]) { const X = W / 2 + u * 84; x.fillStyle = bad ? 'rgba(255,70,50,.3)' : 'rgba(216,240,58,.22)'; x.fillRect(X - 26, Y(s.hi) - 6, 52, Y(s.lo) - Y(s.hi) + 12); } mouth(19, '#3a0c10'); mouth(13, bad ? '#c8504a' : '#d87a70'); mouth(4, k > -0.1 ? '#f4ecdc' : '#4a1014'); x.lineWidth = 3; x.strokeStyle = bad ? '#ff5040' : '#d8f03a'; for (const u of [-1, 1]) x.strokeRect(W / 2 + u * 84 - 26, Y(s.hi) - 6, 52, Y(s.lo) - Y(s.hi) + 12);
    $('grin').querySelector('u i').style.width = Math.min(1, s.good / s.need) * 100 + '%';
  },
  // x, y: -1 to 1, y up. k: how much of the photo you have
  cell(p, k = 0, on = false, text = '', send = false) { const c = $('cell'); c.hidden = !p; if (!p) return; c.style.left = (p.x + 1) * 50 + '%'; c.style.top = (1 - p.y) * 50 + '%'; c.className = (on ? 'on ' : '') + (send ? 'send' : ''); c.querySelector('b').textContent = text; c.querySelector('u i').style.width = Math.min(1, k) * 100 + '%'; },
};
