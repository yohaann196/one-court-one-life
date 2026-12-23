import { game } from '../../engine/game.js';
import { ui, VOICE } from '../../engine/ui.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio/audio.js';
import { begin, finish, quit, QUIT } from '../../engine/stage.js';
import { ALL, leave } from '../../engine/page.js';
import { VOICE as V } from './cast.js';
import { Title, run, friendly } from './story.js';

Object.assign(VOICE, V); game.key = 'one-dart-one-life-1'; game.nohash = true; // its own drawer: nothing here touches the other game's progress
game.store = () => { try { localStorage.setItem(game.key, JSON.stringify({ settings: game.settings, met: game.met })); } catch { /* private window */ } };
const S = game.settings, step = (k, list) => ({ value: () => list.find(l => l[0] === S[k])?.[1] ?? list[0][1], change: d => { const i = Math.max(0, list.findIndex(l => l[0] === S[k])); S[k] = list[(i + d + list.length) % list.length][0]; game.apply(); game.store(); } });
const level = k => ({ value: () => Math.round(S[k] * 100) + '%', change: d => { S[k] = +((S[k] + d * 0.1 + 1.1) % 1.1).toFixed(1); game.apply(); game.store(); } });
const options = () => ui.menu('Options', [], [{ label: 'Sound', ...level('volume') }, { label: 'Music', ...level('music') }, { label: 'Blood', ...step('gore', [[1, 'Full'], [0.35, 'Less'], [0, 'None']]) }, { label: 'Flashes', ...step('calm', [[false, 'Full'], [true, 'Reduced']]) }, 'Back'], { panel: true, back: true });
const how = () => ui.menu('How to play', [input.touch ? '<b>Aim.</b> Drag your left thumb anywhere on the screen.' : '<b>Aim.</b> Move the mouse. The arrow keys and a gamepad stick work too.', input.touch ? '<b>Throw.</b> Press and hold the Hold button to steady your hand. Let go to throw.' : '<b>Throw.</b> Hold the mouse button or <kbd>Space</kbd> to steady your hand. Let go to throw.', '<b>Your hand.</b> Holding steadies it for about two seconds, then it gets worse. The dart goes exactly where the yellow dot is when you let go.', '<b>Scoring.</b> You both start on 201, and every dart takes points off. The thin outer ring counts double, and the thin inner ring counts treble. The first to get to zero wins the leg, and two legs wins the match.', '<b>The wall.</b> Whoever loses a leg has to stand against the board while the other one throws.'], ['Back'], { panel: true, back: true });

game.pause = async () => {
  const v = game.view; if (game.paused || !v?.pausable) return; game.paused = true; const mode = input.mode, keep = ui.wait, nav = ui.nav; input.setMode('menu'); ui.nav = null; let out = false;
  for (;;) { const k = await ui.menu('Paused', [], ['Back to the game', 'How to play', 'Options', 'Quit to the title'], { panel: true, back: true }); if (k === 1) await how(); else if (k === 2) await options(); else { out = k === 3; break; } }
  game.paused = false; ui.wait = keep; ui.nav = nav; input.setMode(mode); if (out) quit();
};
async function title() {
  ui.clear(); game.fade = 0; const t = new Title(); await game.show(t, 'menu'); audio.space('room'); audio.beds({ wind: 0.2 }); audio.tension(0.8); audio.music('title', { fade: 3 }); t.start(); game.fadeTo(1, 1.8);
  for (;;) { const L = [['go', 'Start'], ...(game.met ? [['skip', 'Skip to the match']] : []), ['fun', 'Just the darts'], ['how', 'How to play'], ['opt', 'Options'], ...ALL.map(a => [a.id, a.label])], k = L[await ui.menu('', ['Darts, from the ONE LIFE series'], L.map(l => l[1]))][0]; if (k === 'all') leave(); else if (k === 'how') await how(); else if (k === 'opt') await options(); else { audio.start(); await game.fadeTo(0, 0.9); return k === 'fun' ? friendly : () => run(k === 'skip'); } }
}
async function boot() {
  await Promise.all([document.fonts.load('20px "Jersey 10"'), document.fonts.load('20px "Old Standard TT"')]).catch(() => {}); const b = document.getElementById('boot');
  try { game.init(document.getElementById('view')); } catch (e) { console.error(e); b.textContent = 'This game needs WebGL, and this browser would not start it.'; return; } Object.assign(window, { __game: game, __ui: ui, __audio: audio, __input: input });
  try { game.met = !!JSON.parse(localStorage.getItem(game.key))?.met; } catch { /* first time */ }
  const h = document.getElementById('throw'); h.addEventListener('pointerdown', e => { e.preventDefault(); h.setPointerCapture?.(e.pointerId); if (game.view) game.view.btn = true; }); for (const n of ['pointerup', 'pointercancel']) h.addEventListener(n, () => { if (game.view) game.view.btn = false; });
  b.innerHTML = '<div style="text-align:center;max-width:80vw;line-height:1.4">This is a horror game about darts.<br>People are shot in front of you, up close, with a lot of blood. They beg for their lives first.<br>It has sudden loud gunshots and flashes. Blood and flashes can be turned down in Options.<br><br><span style="color:#d8f03a">Press any key</span></div>'; await new Promise(r => { for (const e of ['keydown', 'pointerup']) addEventListener(e, r, { once: true }); }); audio.start(); ui.boot(true); ui.wait = null; input.q = [];
  for (;;) { const go = await title(); begin(); try { await go(); } catch (e) { if (e !== QUIT && !e.leave) console.error(e); } finish(); game.paused = false; }
}
addEventListener('pointerdown', () => audio.start()); addEventListener('keydown', () => audio.start());
boot();
