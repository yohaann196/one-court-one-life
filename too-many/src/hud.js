// The things that are drawn on top of the picture: scores, needles, your smile, your phone, and how badly you're hurt.
const $ = id => document.getElementById(id), show = (id, on) => { const e = $(id); if (e.hidden === !!on) e.hidden = !on; }, el = (t, c, text) => { const e = document.createElement(t); if (c) e.className = c; if (text) e.textContent = text; return e; }, pc = v => (v + 1) * 50 + '%';
let key = '';
export const hud = {
  off() { for (const i of ['hud', 'warn', 'gauge', 'grin', 'cell', 'aim', 'bar', 'beat', 'hurt', 'cross']) show(i, false); $('cell').className = ''; key = ''; },
  // score: [[name, number, how]]. how: 'you', 'low' for whoever is losing, or 'gone'
  table({ score = null, note = '' } = {}) { const k = JSON.stringify([score, note]); if (k === key) return; key = k; const L = []; for (const [n, v, how] of score || []) { const p = el('p', how || 't'); p.append(el('b', '', n), ` ${v}`); L.push(p); } if (note) L.push(el('p', 'note', note)); $('hud').replaceChildren(...L); show('hud', L.length); },
  warn(text, soon) { const w = $('warn'); show('warn', !!text); if (text) { if (w.textContent !== text) w.textContent = text; w.className = soon ? 'soon' : ''; } },
  // The circle that shows where you are pointing. size: 1 is normal
  aim(x, y, on, size = 1) { const a = $('aim'); show('aim', x != null); if (x != null) { a.style.left = x * 100 + '%'; a.style.top = y * 100 + '%'; a.style.transform = `scale(${size})`; a.className = on ? 'on' : ''; } },
  cross(on, hot, k = 0) { show('cross', on); if (on) { $('cross').className = hot ? 'on' : ''; $('cross').style.setProperty('--k', k); } },
  // s: { x, lo, hi, ok, good, need }
  gauge(s, label) { show('gauge', !!s); if (!s) return; const g = $('gauge'), z = g.querySelector('s'), i = g.querySelector('em i'); g.querySelector('b').textContent = label; z.style.left = pc(s.lo); z.style.width = (s.hi - s.lo) * 50 + '%'; i.style.left = pc(s.x); i.className = s.ok === false ? 'off' : ''; const u = g.querySelector('u'); u.hidden = !s.need; if (s.need) u.querySelector('i').style.width = Math.min(1, s.good / s.need) * 100 + '%'; },
  // How far there is to go
  bar(k, label = '', red = false) { show('bar', k != null); if (k == null) return; const b = $('bar'); if (b.firstChild.textContent !== label) b.firstChild.textContent = label; b.className = red ? 'red' : ''; b.querySelector('u i').style.width = Math.max(0, Math.min(1, k)) * 100 + '%'; },
  // A ring that closes in on a circle. k: 1 is wide open, 0 is now
  beat(k, how = '') { show('beat', k != null); if (k == null) return; const b = $('beat'); b.className = how; b.querySelector('i').style.transform = `scale(${1 + Math.max(-0.25, k) * 2.1})`; },
  hurt(k) { show('hurt', k > 0.01); $('hurt').style.opacity = Math.min(1, k); },
  // Your own mouth. The two lines are where it has to stay
  grin(s) {
    show('grin', !!s); if (!s) return; const x = $('grin').querySelector('canvas').getContext('2d'), W = 260, H = 130, Y = k => 62 - k * 46, bad = s.ok === false, t = bad ? Math.sin(s.t * 40) * 1.5 : 0, k = s.x, mouth = (w, c) => { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); for (let i = 0; i <= 6; i++) { const u = i / 3 - 1, X = W / 2 + u * 84, q = Y(k) + (1 - u * u) * (18 + k * 42) + t; i ? x.lineTo(X, q) : x.moveTo(X, q); } x.stroke(); };
    x.clearRect(0, 0, W, H); x.lineCap = 'butt'; x.lineJoin = 'miter'; for (const u of [-1, 1]) { const X = W / 2 + u * 84; x.fillStyle = bad ? 'rgba(255,70,50,.3)' : 'rgba(216,240,58,.22)'; x.fillRect(X - 26, Y(s.hi) - 6, 52, Y(s.lo) - Y(s.hi) + 12); } mouth(19, '#3a0c10'); mouth(13, bad ? '#c8504a' : '#d87a70'); mouth(4, k > -0.1 ? '#f4ecdc' : '#4a1014'); x.lineWidth = 3; x.strokeStyle = bad ? '#ff5040' : '#d8f03a'; for (const u of [-1, 1]) x.strokeRect(W / 2 + u * 84 - 26, Y(s.hi) - 6, 52, Y(s.lo) - Y(s.hi) + 12);
    if (bad) { const d = k > s.hi ? 1 : -1, y = 65 + Math.sin(s.t * 9) * 5; x.fillStyle = '#d8f03a'; x.beginPath(); x.moveTo(W / 2, y + d * 20); x.lineTo(W / 2 - 20, y - d * 8); x.lineTo(W / 2 + 20, y - d * 8); x.fill(); } // which way to move
    $('grin').querySelector('u i').style.width = Math.min(1, s.good / s.need) * 100 + '%';
  },
  // Your phone. x, y: -1 to 1, y up. k: how much of it is done
  cell(p, k = 0, on = false, text = '', send = false) { const c = $('cell'); show('cell', !!p); if (!p) return; c.style.left = (p.x + 1) * 50 + '%'; c.style.top = (1 - p.y) * 50 + '%'; c.className = (on ? 'on ' : '') + (send ? 'send' : ''); c.querySelector('b').textContent = text; c.querySelector('u i').style.width = Math.min(1, k) * 100 + '%'; },
};
