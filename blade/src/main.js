// One Blade, One Life. The title screen, the menus, and what gets saved.
import { game } from '../../engine/game.js';
import { ui, VOICE } from '../../engine/ui.js';
import { ORDER } from '../../engine/order.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio/audio.js';
import { quit } from '../../engine/stage.js';
import { is, obj, list as words, whole, read, like } from '../../engine/tidy.js';
import { ALL, leave } from '../../engine/page.js';
import { mode, spare, note, cont, medal, spares } from '../../engine/onelife.js';
import { VOICE as V } from './cast.js';
import { Title, run, friendly } from './story.js';
import { list } from './endings.js';
import { KEY, CHAPTERS, CLUES, ENDS, LAST, fresh, encode, decode } from './state.js';

Object.assign(VOICE, V); game.key = KEY; game.nohash = true; // its own drawer: nothing here touches the other games' progress
Object.assign(game, { found: [], seen: false, chapters: CHAPTERS, anew: () => ({ ...fresh(), chapter: game.seen ? 1 : 0, one: true }) });
game.store = () => { try { localStorage.setItem(game.key, JSON.stringify({ v: 2, settings: game.settings, story: game.stored, found: game.found, seen: game.seen, ends: game.endings, last: game.last, won: game.won, reach: game.reach })); } catch { /* private window: play on without saving */ } };
const code = () => encode({ save: game.stored?.one ? null : game.stored, reach: game.reach, endings: game.endings, found: game.found, seen: game.seen });
const union = (a, b) => [...new Set([...a, ...b])];
function redeem(text) { const d = decode(text); if (!d) return false; game.endings = union(game.endings, d.endings); game.found = union(game.found, d.found); game.reach = Math.max(game.reach, d.reach); game.seen ||= d.seen; if (d.save) game.stored = d.save; game.store(); return true; }
function restore() { const d = read(game.key), s = obj(d.story); game.endings = words(d.ends).filter(e => ENDS.includes(e)); game.found = words(d.found).filter(k => CLUES[k]); game.last = d.last; game.won = !!d.won; game.reach = whole(d.reach, LAST); game.seen = !!d.seen; game.stored = is(d.story) ? { ...like(fresh(), s), told: whole(s.told ?? 2, 2), chapter: whole(s.chapter, LAST), did: words(s.did), cp: typeof s.cp === 'string' ? s.cp : null } : null; game.save = null; game.settings.pace ??= 1; }

const O = game.settings, step = (k, l) => ({ value: () => l.find(q => q[0] === O[k])?.[1] ?? l[0][1], change: d => { const i = Math.max(0, l.findIndex(q => q[0] === O[k])); O[k] = l[(i + d + l.length) % l.length][0]; game.apply(); game.store(); } });
const level = k => ({ value: () => Math.round(O[k] * 100) + '%', change: d => { O[k] = +((O[k] + d * 0.1 + 1.1) % 1.1).toFixed(1); game.apply(); game.store(); } });
const options = () => ui.menu('Options', [], [{ label: 'Sound', ...level('volume') }, { label: 'Music', ...level('music') }, { label: 'How fast the swords are', ...step('pace', [[1, 'Normal'], [0.8, 'Slower'], [0.6, 'Much slower']]) }, { label: 'Blood', ...step('gore', [[1, 'Full'], [0.35, 'Less'], [0, 'None']]) }, { label: 'Flashes', ...step('calm', [[false, 'Full'], [true, 'Reduced']]) }, 'Back'], { panel: true, back: true });
const how = () => ui.menu('How to play', [input.touch ? '<b>Your sword.</b> Put your thumb anywhere on the screen, and drag. The end of your sword goes where your thumb goes.' : '<b>Your sword.</b> The end of it follows the mouse. The arrow keys and a gamepad stick work too. You don\u2019t need any buttons.', '<b>Block.</b> A red ring shows where they are going to hit you. Move the end of your sword into it before they do.', '<b>Strike.</b> After a good block, a yellow ring appears on their chest. Swing your sword through it, fast, and they will jump back one step.', '<b>The bridge.</b> When they reach the edge, they can\u2019t jump back any further, and the ring turns white. Hit them then, and you win. Every hit you take pushes you back in the same way, and if you\u2019re hit at the very edge, you die.', 'If it\u2019s too fast, make the swords slower in Options.'], ['Back'], { panel: true, back: true });
const know = () => ui.menu('What you know', game.found.length ? Object.keys(CLUES).filter(k => game.found.includes(k)).map(k => `\u2022 ${CLUES[k]}`) : ['You haven\u2019t found anything out yet. Talk to people between fights.'], ['Back'], { panel: true, back: true });
async function codes(top) {
  for (;;) { const k = await ui.menu('Save code', [`<span class="code">${code()}</span>`, 'The game saves by itself. This code is a spare copy, in case your browser data gets cleared. Write it down, or take a picture of it.', ...spares()], ['Copy the code', ...(top ? ['Enter a code'] : []), 'Back'], { panel: true, back: true });
    if (k === 0) { try { await navigator.clipboard.writeText(code()); } catch { /* it is on the screen anyway */ } continue; } if (!top || k !== 1) return; const t = await ui.ask('Enter a code', 'It looks like this: POOL-7K2MQ9X', '', 14, 'Use this code'); if (!t.trim()) continue; if (redeem(t)) { await ui.menu('Welcome back', ['Your progress has been restored.'], ['Carry on'], { panel: true }); return; } await ui.menu('That code didn\u2019t work', ['Check it against the one you wrote down, and try again.'], ['Back'], { panel: true }); }
}

game.pause = async () => {
  const v = game.view; if (game.paused || !v?.pausable) return; game.paused = true; const mode = input.mode, keep = ui.wait, nav = ui.nav; input.setMode('menu'); ui.nav = null; let out = false;
  const L = [['back', 'Back to the game'], ...(game.save ? [['know', 'What you know']] : []), ['how', 'How to play'], ['opt', 'Options'], ...(game.save ? [['code', 'Save code']] : []), ['quit', game.save ? 'Save and quit to the title' : 'Quit to the title']];
  for (;;) { const k = L[await ui.menu('Paused', note(), L.map(l => l[1]), { panel: true, back: true })]?.[0]; if (k === 'know') await know(); else if (k === 'how') await how(); else if (k === 'opt') await options(); else if (k === 'code') await codes(false); else { out = k === 'quit'; break; } }
  game.paused = false; ui.wait = keep; ui.nav = nav; input.setMode(mode); if (out) quit();
};
const start = async (save, go = run) => { audio.start(); game.save = save; await game.fadeTo(0, 0.9); ui.nocard(); audio.beds({}, 1); await go(); };
async function title() {
  ui.clear(); game.fade = 0; game.save = null; const t = new Title(); await game.show(t, 'menu'); audio.space('room'); audio.beds({ wind: 0.2 }); audio.tension(0.8); audio.music('title', { fade: 3 }); t.start(); game.fadeTo(1, 1.8);
  for (;;) {
    const c = game.stored, L = []; if (c) L.push(['cont', `${cont(c)}${CHAPTERS[c.chapter]}`]); L.push(['new', c || game.seen ? 'New game' : 'Start']); if (game.reach > 0) L.push(['ch', 'Choose a chapter']); if (game.endings.length) L.push(['end', 'Endings']); L.push(['fun', 'Just the fencing'], ['how', 'How to play'], ['opt', 'Options'], ['code', 'Save code'], ...ALL.map(a => [a.id, a.label]));
    const k = L[await ui.menu('', ['Fencing, from the ONE LIFE series', ORDER, ...(game.endings.length ? [`You have seen ${game.endings.length} of the ${ENDS.length} endings`] : []), ...medal()], L.map(l => l[1]))][0];
    if (k === 'all') leave(); else if (k === 'how') await how(); else if (k === 'opt') await options(); else if (k === 'code') await codes(true); else if (k === 'end') await ui.menu('Endings', list(), ['Back'], { panel: true, back: true });
    else if (k === 'ch') { const C = CHAPTERS.slice(0, game.reach + 1), i = await ui.menu('Choose a chapter', ['You can go back to any chapter that you have already reached.'], [...C, 'Back'], { panel: true, back: true }); if (i >= 0 && i < C.length && await spare()) return start({ ...fresh(), told: c?.told ?? 2, chapter: i }); }
    else if (k === 'fun') { const L = [['A gentle lesson', 'Sam1'], ['A proper fight', 'Layla'], ['As fast as Sam can go', 'Sam']], i = await ui.menu('Just the fencing', ['An ordinary Thursday at the club, before any of this happened. It\u2019s only you and Sam, with plastic swords. Nobody gets hurt.'], [...L.map(l => l[0]), 'Back'], { panel: true, back: true }); if (i >= 0 && i < L.length) return start(null, () => friendly(L[i][1])); }
    else if (k === 'cont') return start(c);
    else { if (c && await ui.menu('New game', ['This will replace the game you have in progress. You will keep the endings you have seen, and everything that you have found out.'], ['Start a new game', 'Cancel'], { panel: true, back: true }) !== 0) continue; const one = await mode(); if (one === null) continue; let at = 0; if (game.seen) { const i = await ui.menu('You\u2019ve seen the beginning', ['You can skip it, and go straight to the changing room.'], ['Skip to the changing room', 'Watch it again', 'Back'], { panel: true, back: true }); if (i < 0 || i === 2) continue; at = i ? 0 : 1; } return start({ ...fresh(), chapter: at, one }); }
  }
}
async function boot() {
  await Promise.all([document.fonts.load('20px "Jersey 10"'), document.fonts.load('20px "Old Standard TT"')]).catch(() => {}); const b = document.getElementById('boot');
  try { game.init(document.getElementById('view')); } catch (e) { console.error(e); b.textContent = 'This game needs WebGL, and this browser would not start it.'; return; } restore(); Object.assign(window, { __game: game, __ui: ui, __audio: audio, __input: input });
  const q = new URLSearchParams(location.search); if (q.has('ch')) { ui.boot(true); game.found = Object.keys(CLUES).filter(k => (q.get('know') || '').split(',').includes(k)); game.seen = true; game.save = { ...fresh(), chapter: Math.min(LAST, +q.get('ch') || 0), ...JSON.parse(q.get('save') || '{}') }; await run(); } // ?ch=4 starts at a chapter
  else { b.innerHTML = '<div style="text-align:center;max-width:80vw;line-height:1.4">This is a horror game about fencing.<br>People are killed with swords, up close, with a lot of blood. You are the one who does it.<br>It has sudden loud noises and flashes. Blood and flashes can be turned down in Options.<br>Headphones, if you have them. Best with a mouse, or on a tablet.<br><br><span style="color:#d8f03a">Press any key</span></div>'; await new Promise(r => { for (const e of ['keydown', 'pointerup']) addEventListener(e, r, { once: true }); }); audio.start(); ui.boot(true); ui.wait = null; input.q = []; }
  for (;;) { if (game.next) { game.save = { ...fresh(), ...game.next }; game.next = null; await run(); } else await title(); }
}
addEventListener('pointerdown', () => audio.start()); addEventListener('keydown', () => audio.start());
boot();
