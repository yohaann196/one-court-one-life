// Words on the screen.
import { letter, measure, strokes } from './gfx/lettering.js';
import { SERIF, srand, speckle, rnd } from './gfx/textures.js';
import { audio } from './audio/audio.js';
import { input } from './input.js';

const $ = id => document.getElementById(id);
const el = (t, props = {}, ...kids) => { const e = Object.assign(document.createElement(t), props); e.append(...kids); return e; };
const VOICE = { 'Mrs Pell': 1.5, Billie: 1.75, Pruitt: 0.95, Varga: 1.4, Moss: 0.8, Coyle: 0.7, Kitts: 1.3, Takeda: 1.25, Rourke: 0.85, Osei: 1, Szabo: 1.6, Duarte: 1.1, You: 1.2 };

export const ui = {
  wait: null, // resolver for whatever currently wants the 'act' key
  bars(on) { $('bars').classList.toggle('on', on); },
  boot(done) { if (done) $('boot').remove(); },

  // ---- scoreboard: rows = [{name, live, serve, games, points}] , note
  bug(rows, note, noteY) {
    const b = $('bug'); if (!rows) { b.hidden = true; return; } b.hidden = false; const key = JSON.stringify([rows, note, noteY]); if (this.bugKey === key) return; this.bugKey = key;
    b.replaceChildren(...rows.map(r => el('div', { className: 'r' }, el('i', { className: 's' + (r.serve ? ' on' : '') }), el('span', { className: 'n' + (r.live ? ' live' : ''), textContent: r.name }), el('b', { textContent: r.games }), el('b', { className: 'p', textContent: r.points }))));
    if (note) b.append(el('div', { className: 'c' + (noteY ? ' y' : ''), textContent: note }));
  },
  tip(title, body) { const t = $('tip'); if (!title) { t.hidden = true; return; } t.hidden = false; t.replaceChildren(el('h3', { textContent: title })); const p = el('p'); body.split(/(\[[^\]]+\])/).forEach(s => p.append(s[0] === '[' ? el('kbd', { textContent: s.slice(1, -1) }) : s)); t.append(p); },
  prompt(text) { const p = $('prompt'); if (!text) { p.hidden = true; return; } if (this.pt !== text || p.hidden) { this.pt = text; p.replaceChildren(el('kbd', { textContent: input.touch ? 'Look' : 'E' }), ' ' + text); } p.hidden = false; },

  // ---- timed subtitle, does not block
  sub(text, { who = '', ms = 0, y = false } = {}) {
    const s = $('sub'); clearTimeout(this.st); if (!text) { s.hidden = true; return Promise.resolve(); }
    s.hidden = false; s.className = y ? 'y' : ''; s.replaceChildren(...(who ? [el('em', { textContent: who })] : []), text); const t = ms || 1300 + text.length * 52;
    return new Promise(r => { this.st = setTimeout(() => { s.hidden = true; r(); }, t); });
  },
  act() { const w = this.wait; if (w) { this.wait = null; w(); return true; } return false; },

  // ---- conversation. lines: ['Billie: text', 'plain text']
  async talk(lines) {
    const t = $('talk'); this.busy = true;
    for (const raw of [].concat(lines)) {
      const m = /^([A-Z][A-Za-z ]{1,14}): (.*)$/s.exec(raw), who = m ? m[1] : '', text = m ? m[2] : raw, body = el('div'); t.hidden = false; t.replaceChildren(...(who ? [el('em', { textContent: who })] : []), body);
      let i = 0, skip = false; const v = VOICE[who] || 1.1; this.wait = () => { skip = true; };
      while (i < text.length && !skip) { i++; body.textContent = text.slice(0, i); if (who && i % 3 === 1 && text[i] !== ' ') audio.blip(v); await new Promise(r => setTimeout(r, /[.,?!]/.test(text[i - 1]) && text[i] === ' ' ? 170 : 24)); }
      body.textContent = text; t.append(el('i', { className: 'more' })); await new Promise(r => { this.wait = r; });
    }
    t.hidden = true; this.busy = false;
  },
  // ---- a list. items: strings or {label, value, off, change(dir)}. Resolves with the index, or -1 on back.
  list(ul, items, { back = false, start = 0 } = {}) {
    return new Promise(res => {
      let at = start; const draw = () => { ul.replaceChildren(...items.map((it, i) => { const o = typeof it === 'string' ? { label: it } : it, li = el('li', { className: (i === at ? 'on' : '') + (o.off ? ' off' : '') }, el('span', { textContent: o.label })); if (o.value) li.append(el('span', { textContent: o.value() })); li.onpointerenter = () => { if (at !== i) { at = i; audio.ui(); [...ul.children].forEach((c, k) => c.classList.toggle('on', k === at)); } }; li.onclick = () => { at = i; pick(); }; return li; })); };
      const pick = () => { const o = items[at]; if (o.off) return; audio.ui(1); if (o.change) { o.change(1); draw(); return; } done(at); };
      const done = v => { this.nav = null; this.wait = null; res(v); };
      const arm = () => { this.wait = () => { pick(); if (this.nav) arm(); }; };
      this.nav = k => { if (k === 'up' || k === 'down') { do at = (at + (k === 'up' ? -1 : 1) + items.length) % items.length; while (items[at].off); audio.ui(); draw(); ul.children[at].scrollIntoView({ block: 'nearest' }); } else if ((k === 'left' || k === 'right') && items[at].change) { items[at].change(k === 'left' ? -1 : 1); audio.ui(); draw(); } else if (k === 'back' && back) done(-1); };
      while (items[at]?.off) at++; draw(); arm();
    });
  },
  async choice(text, opts) { this.sub(null); const t = $('talk'), ul = el('ul'); this.busy = true; t.hidden = false; t.replaceChildren(...(text ? [el('div', { textContent: text })] : []), ul); const i = await this.list(ul, opts); t.hidden = true; this.busy = false; return i; },
  async menu(title, html, items, { panel = false, back = false, start = 0 } = {}) { const m = $('menu'), ul = el('ul'); m.className = panel ? 'panel' : ''; m.hidden = false; m.replaceChildren(...(title ? [el('h2', { textContent: title })] : [])); for (const h of html || []) m.append(el('p', { innerHTML: h })); m.append(ul); const i = await this.list(ul, items, { back, start }); m.hidden = true; return i; },
  async ask(title, note, value, max) { const m = $('menu'), i = el('input', { value, maxLength: max, spellcheck: false, autocomplete: 'off' }); i.setAttribute('aria-label', title); m.className = 'panel'; m.hidden = false; const ok = el('ul'); m.replaceChildren(el('h2', { textContent: title }), el('p', { textContent: note }), i, ok); setTimeout(() => { i.focus(); i.select(); }, 50); await this.list(ok, ['Sign']); m.hidden = true; return i.value; },

  // ---- court-line lettering, painted on screen. lines: strings
  async card(lines, { ms = 2600, sub = '', size = 34, weight = 3.4, y = 0.42, paint = 0.7, color = '#e6e1d1', hold = false, wait = false, subY = false } = {}) {
    const c = $('card'), h = 270, w = Math.round(h * innerWidth / innerHeight), x = c.getContext('2d'); lines = [].concat(lines); c.width = w; c.height = h; c.hidden = false; const tok = this.ct = {};
    let s = size; for (const l of lines) s = Math.min(s, size * (w * 0.86) / measure(l, size)); const lh = s * 1.55, y0 = h * y - (lines.length - 1) * lh / 2 - s / 2;
    const segs = lines.flatMap((l, i) => strokes(l, w / 2 - measure(l, s) / 2, y0 + i * lh, s)), len = p => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0), tot = segs.reduce((a, p) => a + len(p), 0); const T = $('cardtext'); T.hidden = !sub; T.textContent = sub; T.className = subY ? 'y' : '';
    const t0 = performance.now(); await new Promise(res => { const f = () => { if (this.ct !== tok) return res(); let k = paint ? Math.min(1, (performance.now() - t0) / 1000 / paint) : 1, left = tot * k; x.clearRect(0, 0, w, h); x.strokeStyle = color; x.lineWidth = weight * s / 34; x.lineCap = 'square'; for (const p of segs) { if (left <= 0) break; x.beginPath(); x.moveTo(...p[0]); for (let i = 1; i < p.length && left > 0; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), q = Math.min(1, left / d); x.lineTo(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * q, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * q); left -= d; } x.stroke(); } k < 1 ? requestAnimationFrame(f) : res(); }; f(); });
    if (hold) return; await new Promise(r => { const t = setTimeout(r, ms); if (wait) this.wait = () => { clearTimeout(t); r(); }; }); if (this.ct === tok) this.nocard();
  },
  nocard() { $('card').hidden = true; $('cardtext').hidden = true; this.ct = null; },

  // ---- a document: set in type, at document-texture resolution
  async doc(d) {
    const W = 250, H = 330, c = $('doc').querySelector('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H; this.busy = true; audio.paper();
    const pages = []; const ital = d.hand; const font = (s, i) => `${i ? 'italic ' : ''}${s}px ${SERIF}`; const size = d.size || 12; await Promise.all([document.fonts.load(font(12)), document.fonts.load(font(12, 1))]).catch(() => {});
    x.font = font(size, ital); const rows = []; for (const para of d.body.split('\n')) { if (!para) { rows.push(''); continue; } let l = ''; for (const w of para.split(' ')) { if (x.measureText(l + ' ' + w).width > W - 48 && l) { rows.push(l); l = w; } else l = l ? l + ' ' + w : w; } rows.push(l); }
    const lh = Math.round(size * 1.3), first = d.title ? 74 : 34, per = Math.floor((H - first - 36) / lh); while (rows.length) { let n = per; pages.push(rows.splice(0, n)); if (rows[0] === '') rows.shift(); }
    $('doc').hidden = false; $('doc').querySelector('p').textContent = [d.title, d.body, d.foot].filter(Boolean).join('. '); $('doc').onclick = () => this.act();
    for (let p = 0; p < pages.length; p++) {
      srand((d.title || d.body).length * 77 + p); x.globalAlpha = 1; x.fillStyle = d.paper || '#d9d0b8'; x.fillRect(0, 0, W, H); for (let i = 0; i < 9; i++) { const a = rnd(W), b = rnd(H), r = rnd(20, 90), g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, 'rgba(120,92,52,.13)'); g.addColorStop(1, 'rgba(120,92,52,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
      x.fillStyle = 'rgba(70,50,30,.12)'; x.fillRect(0, H / 2 | 0, W, 1); speckle(x, W, H, 16); x.fillStyle = x.strokeStyle = d.ink || '#2a241c'; x.textAlign = 'left';
      if (d.title && !p) { x.lineWidth = 1; letter(x, d.title, W / 2, 26, Math.min(15, 15 * (W - 50) / measure(d.title, 15)), 1.6, 'center'); if (d.head) { x.font = font(10, 1); x.textAlign = 'center'; x.fillText(d.head, W / 2, 57); x.textAlign = 'left'; } x.fillRect(24, 63, W - 48, 1); }
      x.font = font(size, ital); pages[p].forEach((l, i) => x.fillText(l, 24, (p ? 34 : first) + 12 + i * lh)); x.font = font(10, 1); x.textAlign = 'right'; if (d.foot && p === pages.length - 1) x.fillText(d.foot, W - 24, H - 16); if (p < pages.length - 1) x.fillText('over', W - 24, H - 16);
      if (d.mark) d.mark(x, W, H, p); await new Promise(r => { this.wait = r; }); audio.paper();
    }
    $('doc').hidden = true; this.busy = false;
  },
  clear() { for (const i of ['bug', 'tip', 'prompt', 'sub', 'talk', 'doc', 'menu']) $(i).hidden = true; this.nocard(); this.bars(false); this.wait = null; this.nav = null; this.busy = false; },
};
