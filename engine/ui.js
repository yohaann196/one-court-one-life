// Words on the screen.
import { blood } from './gfx/core.js';
import { letter, measure, strokes } from './gfx/lettering.js';
import { SERIF, srand, speckle, rnd } from './gfx/textures.js';
import { audio } from './audio/audio.js';
import { input } from './input.js';

const $ = id => document.getElementById(id);
const el = (t, props = {}, ...kids) => { const e = Object.assign(document.createElement(t), props); e.append(...kids); return e; };
export const VOICE = { 'Mrs Pell': 1.5, Billie: 1.7, Bee: 1.9, Danny: 1.25, Mum: 1.45, Dad: 0.85, Abbs: 0.9, Player: 1, Pruitt: 0.9, Varga: 1.45, Moss: 0.95, Kitts: 1.05, Takeda: 1.6, Rourke: 0.8, Osei: 1.4, Szabo: 1.55, Duarte: 1, Abendroth: 1.35, Fenwick: 1.75, Lindgren: 0.95, Oyelaran: 0.85, Pelletier: 1.6, You: 1.2 };

export const ui = {
  wait: null, // resolver for whatever currently wants the 'act' key
  bars(on) { $('bars').classList.toggle('on', on); },
  boot(done) { if (done) $('boot').remove(); },

  // ---- scoreboard: rows = [{name, live, serve, games, points}] , note
  bug(rows, note, noteY) {
    const b = $('bug'); if (!rows) { b.hidden = true; return; } b.hidden = false; const key = JSON.stringify([rows, note, noteY]); if (this.bugKey === key) return; this.bugKey = key;
    b.replaceChildren(...rows.map(r => el('div', { className: 'r' }, el('i', { className: 's' + (r.serve ? ' on' : '') }), el('span', { className: 'n' + (r.live ? ' live' : ''), textContent: r.name }), el('b', { textContent: r.games }), el('b', { className: 'p', textContent: r.points }), ...(r.risk === null ? [] : [el('u', { title: `${r.risk} of 6 chambers` }, ...Array.from({ length: 6 }, (_, i) => el('i', { className: i < r.risk ? 'on' : '' })))]))));
    if (note) b.append(el('div', { className: 'c' + (noteY ? ' y' : ''), textContent: note }));
  },
  tip(title, body) { const t = $('tip'); if (!title) { t.hidden = true; return; } t.hidden = false; t.replaceChildren(el('h3', { textContent: title })); const p = el('p'); body.split(/(\[[^\]]+\])/).forEach(s => p.append(s[0] === '[' ? el('kbd', { textContent: s.slice(1, -1) }) : s)); t.append(p); },
  prompt(text) { const p = $('prompt'); if (!text) { p.hidden = true; return; } if (this.pt !== text || p.hidden) { this.pt = text; p.replaceChildren(el('kbd', { textContent: input.touch ? 'Look' : 'E' }), ' ' + text); } p.hidden = false; },

  foot(text) { const f = $('foot'); f.hidden = !text; f.textContent = text || ''; },

  // ---- eyelids, and whatever is on the front of your eyes
  lids(on) { $('lids').classList.toggle('on', !!on); },
  lens(n) { // n drops of somebody else. 0 wipes it
    n = Math.round(n * blood.k); const c = $('lens'), x = c.getContext('2d'); if (!n) { cancelAnimationFrame(this.lf); this.lf = 0; this.ld = []; c.hidden = true; return; }
    const h = 270, w = c.width = Math.round(h * innerWidth / innerHeight); c.height = h; c.hidden = false; this.ld ||= []; for (let i = 0; i < n; i++) { const r = Math.random() ** 3 * 13 + 1.2; this.ld.push({ x: Math.random() * w, y: Math.random() * h * 0.95, r, v: r > 5 ? 5 + Math.random() * 16 : 0, l: 0, b: Array.from({ length: 7 }, () => [Math.random() * 6.3, 0.5 + Math.random() * 0.8, Math.random() * 0.55]) }); }
    const t0 = performance.now(), dur = 5200; let last = t0; cancelAnimationFrame(this.lf); const f = now => { const dt = Math.min(0.05, (now - last) / 1000), k = Math.min(1, (now - t0) / dur); last = now; x.clearRect(0, 0, w, h); x.globalAlpha = k < 0.6 ? 0.9 : 0.9 * (1 - (k - 0.6) / 0.4); for (const d of this.ld) { d.l += d.v * dt * (1 - k * 0.6); x.fillStyle = '#7a060b'; if (d.l > 1) { x.fillRect(d.x - d.r * 0.22, d.y, d.r * 0.44, d.l + d.r * 0.4); x.beginPath(); x.arc(d.x, d.y + d.l, d.r * 0.42, 0, 7); x.fill(); } x.beginPath(); x.arc(d.x, d.y, d.r, 0, 7); for (const [a, q, s] of d.b) { const e = d.r * (0.8 + q); x.moveTo(d.x + Math.cos(a) * e, d.y + Math.sin(a) * e); x.arc(d.x + Math.cos(a) * e, d.y + Math.sin(a) * e, d.r * s, 0, 7); } x.fill(); x.fillStyle = 'rgba(200,40,44,.55)'; if (d.r > 3) x.fillRect(d.x - d.r * 0.4, d.y - d.r * 0.5, d.r * 0.45, d.r * 0.2); } if (k < 1) this.lf = requestAnimationFrame(f); else this.lens(0); }; this.lf = requestAnimationFrame(f);
  },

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
    if (document.pointerLockElement) document.exitPointerLock(); // you need the mouse to choose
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
  async ask(title, note, value, max, ok1 = 'Sign') { const m = $('menu'), i = el('input', { value, maxLength: max, spellcheck: false, autocomplete: 'off' }); i.setAttribute('aria-label', title); m.className = 'panel'; m.hidden = false; const ok = el('ul'); m.replaceChildren(el('h2', { textContent: title }), el('p', { textContent: note }), i, ok); setTimeout(() => { i.focus(); i.select(); }, 50); await this.list(ok, [ok1]); m.hidden = true; return i.value; },

  // ---- court-line lettering, painted on screen. lines: strings
  async card(lines, { ms = 2600, sub = '', size = 34, weight = 3.4, y = 0.42, paint = 0.7, color = '#e6e1d1', hold = false, wait = false, subY = false, mid = 0.5 } = {}) {
    const c = $('card'), h = 270, w = Math.round(h * innerWidth / innerHeight), x = c.getContext('2d'); lines = [].concat(lines); c.width = w; c.height = h; c.hidden = false; const tok = this.ct = {};
    let s = size; for (const l of lines) s = Math.min(s, size * (w * Math.min(0.86, Math.min(mid, 1 - mid) * 1.92)) / measure(l, size)); const lh = s * 1.55, y0 = h * y - (lines.length - 1) * lh / 2 - s / 2;
    const segs = lines.flatMap((l, i) => strokes(l, w * mid - measure(l, s) / 2, y0 + i * lh, s)), len = p => p.slice(1).reduce((a, q, i) => a + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0), tot = segs.reduce((a, p) => a + len(p), 0); const T = $('cardtext'); T.hidden = !sub; T.textContent = sub; T.className = subY ? 'y' : '';
    const t0 = performance.now(); await new Promise(res => { const f = () => { if (this.ct !== tok) return res(); let k = paint ? Math.min(1, (performance.now() - t0) / 1000 / paint) : 1, left = tot * k; x.clearRect(0, 0, w, h); x.strokeStyle = color; x.lineWidth = weight * s / 34; x.lineCap = 'square'; for (const p of segs) { if (left <= 0) break; x.beginPath(); x.moveTo(...p[0]); for (let i = 1; i < p.length && left > 0; i++) { const d = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), q = Math.min(1, left / d); x.lineTo(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * q, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * q); left -= d; } x.stroke(); } k < 1 ? requestAnimationFrame(f) : res(); }; f(); });
    if (hold) return; await new Promise(r => { const t = setTimeout(r, ms); if (wait) this.wait = () => { clearTimeout(t); r(); }; }); if (this.ct === tok) this.nocard();
  },
  nocard() { $('card').hidden = true; $('cardtext').hidden = true; this.ct = null; },

  // ---- how it ended: which one it was, what happened, and why it is called that
  async ending({ n, total, title, happened, term, more }) {
    const c = $('ending'); this.busy = true; c.replaceChildren(el('div', {}, el('h3', { textContent: `Ending ${n} of ${total}` }), el('h1', { textContent: title }), ...happened.map(t => el('p', { textContent: t })), el('p', { className: 'term', textContent: term }), ...(more ? [el('p', { className: 'more', textContent: more })] : []), el('span', { textContent: input.touch ? 'Tap to continue' : 'Press any key to continue' }))); c.hidden = false; c.onclick = () => this.act();
    await new Promise(r => setTimeout(r, 1500)); await new Promise(r => { this.wait = r; }); c.hidden = true; this.busy = false;
  },

  // ---- the credits. Going up. Any key hurries them along.
  async credits(blocks) {
    const c = $('credits'), box = el('div'); let k = 1; this.busy = true; box.append(...blocks.map(b => b.big ? el('h1', { textContent: b.big }) : b.h ? el('h2', { textContent: b.h }) : b.p ? el('p', { textContent: b.p }) : b.gap ? el('p', { className: 'gap' }) : el('div', { className: 'who' }, el('b', { textContent: b.a }), el('span', { textContent: b.b }), ...(b.c ? [el('em', { textContent: b.c })] : [])))); c.replaceChildren(box); c.hidden = false;
    const H = innerHeight, L = box.offsetHeight, v = H / 11; let y = H, last = performance.now(); const arm = () => { this.wait = () => { k = k === 1 ? 7 : 1; arm(); }; }; arm(); c.onclick = () => this.act();
    await new Promise(r => { const f = now => { const dt = Math.min(0.05, (now - last) / 1000); last = now; y -= v * dt * k; box.style.transform = `translateY(${y}px)`; if (c.hidden) return r(); if (y > (H - 0) / 2 - L) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); });
    let go; const t = setTimeout(() => go(), 3200); await new Promise(r => { go = r; this.wait = () => { clearTimeout(t); r(); }; }); this.wait = null; c.hidden = true; this.busy = false;
  },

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
  clear() { for (const i of ['credits', 'ending', 'bug', 'tip', 'prompt', 'sub', 'talk', 'doc', 'menu']) $(i).hidden = true; this.nocard(); this.bars(false); this.lids(false); this.lens(0); this.wait = null; this.nav = null; this.busy = false; },
};
