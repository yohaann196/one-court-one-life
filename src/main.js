import { game, DEFAULT } from './game.js';
import { ui } from './ui.js';
import { input } from './input.js';
import { audio } from './audio/audio.js';
import { run, quit, exhibition, Title, CHAPTERS, HOW, HOWT } from './story/story.js';
import { DOC_COUNT } from './story/texts.js';

const S = game.settings, pct = v => Math.round(v * 100) + '%', step = (k, list) => ({ value: () => list.find(l => l[0] === S[k])?.[1] ?? list[0][1], change: d => { const i = Math.max(0, list.findIndex(l => l[0] === S[k])); S[k] = list[(i + d + list.length) % list.length][0]; game.apply(); game.store(); } });
const range = (k, a, b, s) => ({ value: () => pct(S[k]), change: d => { let v = +(S[k] + d * s).toFixed(2); if (v > b) v = a; if (v < a) v = a; S[k] = v; game.apply(); game.store(); audio.tick(3); } });

async function options() {
  await ui.menu('Options', [], [{ label: 'Sound', ...range('volume', 0, 1, 0.1) }, { label: 'Music', ...range('music', 0, 1, 0.1) }, { label: 'Size of your bat', ...step('big', [[0, 'Normal'], [1, 'Large'], [2, 'Enormous']]) }, { label: 'Points in a game', ...step('to', [[5, '5'], [7, '7'], [11, '11']]) }, { label: 'Blood', ...step('gore', [[1, 'Full'], [0.35, 'Less'], [0, 'None']]) }, { label: 'Look speed', ...range('sens', 0.4, 2, 0.2) }, { label: 'Look up and down', ...step('invert', [[false, 'Normal'], [true, 'Inverted']]) }, { label: 'Flashes and flicker', ...step('calm', [[false, 'Full'], [true, 'Reduced']]) }, 'Back'], { panel: true, back: true });
}
async function how() { const L = (input.touch ? HOWT : HOW).map(([a, b]) => `<b>${a}.</b> ${b.replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>')}`); L.push('<b>Games.</b> First to three games. A game is five points, two clear, and sudden death at seven.'); if (!input.touch) L.push('<b>Also.</b> <kbd>WASD</kbd> or the arrow keys move the bat too, and so does the stick on a gamepad.'); await ui.menu('How to play', L, ['Back'], { panel: true, back: true }); }

game.pause = async () => {
  const v = game.view; if (game.paused || !v?.pausable) return; if (v.stop) { v.stop(); return; } game.paused = true; const mode = input.mode; input.setMode('menu'); const keep = ui.wait, nav = ui.nav; ui.nav = null; let leave = false;
  for (;;) { const s = game.save, st = s ? [`Papers found <b>${s.found.length} of ${DOC_COUNT}</b> &nbsp; Longest rally <b>${Math.max(s.best, v.sim?.longest || 0)}</b>`] : []; const k = await ui.menu('Paused', st, ['Back to it', 'How to play', 'Options', 'Leave for the title'], { panel: true, back: true }); if (k === 1) await how(); else if (k === 2) await options(); else { leave = k === 3; break; } }
  game.paused = false; ui.wait = keep; ui.nav = nav; input.setMode(mode); if (leave) quit();
};

async function title() {
  const t = new Title(S.gore); ui.clear(); game.fade = 0; game.save = null; await game.show(t, 'menu'); audio.space('hall'); audio.beds({ rain: 0.12, buzz: 0.08 }); audio.tension(1); audio.music('title', { fade: 3 }); t.start(); game.fadeTo(1, 1.8);
  for (;;) {
    const c = game.stored, items = []; if (c) items.push({ id: 'cont', label: `Continue: ${CHAPTERS[c.chapter]}` }); items.push({ id: 'new', label: c ? 'New entry' : 'Enter the tournament' }, { id: 'ex', label: 'Just the ping-pong' }, { id: 'how', label: 'How to play' }, { id: 'opt', label: 'Options' });
    const k = items[await ui.menu('', game.endings.length ? [`Endings seen: ${game.endings.length} of 4`] : [], items)].id;
    if (k === 'how') await how(); else if (k === 'opt') await options();
    else if (k === 'ex') { const L = ['Gerald Pruitt', 'Ilona Varga', 'Moss', 'Billie Marsh']; const p = await ui.menu('Just the ping-pong', ['Nobody gets shot. Easiest first.'], [...L, 'Back'], { panel: true, back: true }); if (p >= 0 && p < 4) { await game.fadeTo(0, 0.6); await exhibition(p); return; } }
    else {
      if (k === 'new') { if (c && await ui.menu('New entry', ['This replaces the entry you have in progress.'], ['Start again', 'Keep it'], { panel: true, back: true }) !== 0) continue; const n = (await ui.ask('Your surname', 'Block capitals, please, for the scoreboard.', c?.name || 'ARLEN', 9)).toUpperCase().replace(/[^A-Z' -]/g, '').trim().slice(0, 9) || 'ARLEN'; game.save = { ...structuredClone(DEFAULT), name: n }; } else game.save = { ...structuredClone(DEFAULT), ...c };
      await game.fadeTo(0, 1.2); audio.beds({}, 1); await run(); return;
    }
  }
}

async function boot() {
  await Promise.all([document.fonts.load('20px "Jersey 10"'), document.fonts.load('20px "Old Standard TT"')]).catch(() => {});
  try { game.init(document.getElementById('view')); } catch (e) { console.error(e); document.getElementById('boot').textContent = 'This game needs WebGL, and this browser would not start it.'; return; }
  const q = new URLSearchParams(location.search); window.__game = game; Object.assign(window, { __ui: ui, __audio: audio });
  if (q.has('ch')) { ui.boot(true); game.save = { ...structuredClone(DEFAULT), chapter: +q.get('ch'), ...JSON.parse(q.get('save') || '{}') }; await run(); } // ?ch=7 starts at a chapter
  else { const b = document.getElementById('boot'); b.innerHTML = '<div style="text-align:center;max-width:80vw;line-height:1.4">This is a horror game about table tennis.<br>People are shot in front of you, up close, with a lot of blood. They beg first.<br>It has sudden loud gunshots and flashes. Blood and flashes can be turned down in Options.<br>Headphones, if you have them. Best with a mouse, or on a tablet.<br><br><span style="color:#d8f03a">Press any key</span></div>'; await new Promise(r => { for (const e of ['keydown', 'pointerup']) addEventListener(e, r, { once: true }); }); audio.start(); ui.boot(true); ui.wait = null; input.q = []; }
  for (;;) await title();
}
addEventListener('pointerdown', () => audio.start()); addEventListener('keydown', () => audio.start());
boot();
