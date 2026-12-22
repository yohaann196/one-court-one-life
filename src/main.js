import { game, DEFAULT, SETTINGS } from './game.js';
import { ui } from './ui.js';
import { input } from './input.js';
import { audio } from './audio/audio.js';
import { run, quit, exhibition, Title, CHAPTERS, HOW, HOWT } from './story/story.js';
import { ROUNDS } from './story/rounds.js';

const S = game.settings, pct = v => Math.round(v * 100) + '%', step = (k, list) => ({ value: () => list.find(l => l[0] === S[k])?.[1] ?? list[0][1], change: d => { const i = Math.max(0, list.findIndex(l => l[0] === S[k])); S[k] = list[(i + d + list.length) % list.length][0]; game.apply(); game.store(); } });
const range = (k, a, b, s) => ({ value: () => pct(S[k]), change: d => { let v = +(S[k] + d * s).toFixed(2); if (v > b) v = a; if (v < a) v = a; S[k] = v; game.apply(); game.store(); audio.tick(3); } });

async function options() {
  await ui.menu('Options', [], [{ label: 'Sound', ...range('volume', 0, 1, 0.1) }, { label: 'Help reaching the ball', ...step('assist', [[1, 'Normal'], [2, 'Generous'], [0, 'None']]) }, { label: 'Matches', ...step('length', [[0, 'Short'], [1, 'Long']]) }, { label: 'Look speed', ...range('sens', 0.4, 2, 0.2) }, { label: 'Look up and down', ...step('invert', [[false, 'Normal'], [true, 'Inverted']]) }, { label: 'Flicker and tape damage', ...step('calm', [[false, 'Full'], [true, 'Reduced']]) }, 'Back'], { panel: true, back: true });
}
async function how() { const L = (input.touch ? HOWT : HOW).map(([a, b]) => `<b>${a}.</b> ${b.replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>')}`); if (!input.touch) L.push('<b>Also.</b> Mouse buttons drive and slice. <kbd>Z X C V</kbd> work as the four shots. Gamepads work.'); await ui.menu('How to play', L, ['Back'], { panel: true, back: true }); }

game.pause = async () => {
  if (game.paused || !game.view?.pausable) return; game.paused = true; const mode = input.mode; input.setMode('menu'); const keep = ui.wait, nav = ui.nav; ui.nav = null; let leave = false;
  for (;;) { const s = game.save, st = s ? [`Power <b>${s.stats.power}</b> &nbsp; Control <b>${s.stats.control}</b> &nbsp; Legs <b>${s.stats.legs}</b> &nbsp; Nerve <b>${game.nerve}</b>`, `Papers found <b>${s.found.length} of 10</b> &nbsp; Longest rally <b>${s.best}</b>`] : []; const k = await ui.menu('Paused', st, ['Back to it', 'How to play', 'Options', 'Leave for the title'], { panel: true, back: true }); if (k === 1) await how(); else if (k === 2) await options(); else { leave = k === 3; break; } }
  game.paused = false; ui.wait = keep; ui.nav = nav; input.setMode(mode); if (leave) quit();
};

async function title() {
  const t = new Title(); ui.clear(); game.fade = 0; game.save = null; await game.show(t, 'menu'); audio.space('fog'); audio.beds({ wind: 0.14, sea: 0.16, lamps: 0.25 }); t.start(); game.fadeTo(1, 1.8);
  for (;;) {
    const c = game.stored, items = []; if (c) items.push({ id: 'cont', label: `Continue: ${CHAPTERS[c.chapter]}` }); items.push({ id: 'new', label: c ? 'New entry' : 'Enter the tournament' }, { id: 'ex', label: 'Just tennis' }, { id: 'how', label: 'How to play' }, { id: 'opt', label: 'Options' });
    const k = items[await ui.menu('', game.endings.length ? [`Endings seen: ${game.endings.length} of 4`] : [], items)].id;
    if (k === 'how') await how(); else if (k === 'opt') await options();
    else if (k === 'ex') { const n = game.endings.length ? 5 : Math.max(1, Math.min(5, Math.ceil((c?.chapter || 0) / 3))); const L = ROUNDS.slice(0, n).map((r, i) => [`${r.where}: ${['Pruitt', 'Varga', 'Moss', 'Billie', 'yourself'][i]}`, i]); const p = await ui.menu('Just tennis', ['Anyone you have met in the tournament.'], [...L.map(l => l[0]), 'Back'], { panel: true, back: true }); if (p >= 0 && p < L.length) { await game.fadeTo(0, 0.6); await exhibition(L[p][1]); return; } }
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
  if (q.has('ch')) { ui.boot(true); game.save = { ...structuredClone(DEFAULT), chapter: +q.get('ch'), flags: { arrived: 1 }, ...JSON.parse(q.get('save') || '{}') }; await run(); } // ?ch=7 starts at a chapter
  else { const b = document.getElementById('boot'); b.innerHTML = '<div style="text-align:center;max-width:80vw;line-height:1.4">This is a tennis game. It is also a horror game.<br>It has flickering light, death, and long silences. Options can calm the flicker.<br>Headphones, if you have them.<br><br><span style="color:#d8f03a">Press any key</span></div>'; await new Promise(r => { for (const e of ['keydown', 'pointerup']) addEventListener(e, r, { once: true }); }); audio.start(); ui.boot(true); ui.wait = null; input.q = []; }
  for (;;) await title();
}
addEventListener('pointerdown', () => audio.start()); addEventListener('keydown', () => audio.start());
void SETTINGS; boot();
