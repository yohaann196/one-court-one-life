import { game, DEFAULT } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { ORDER, LATER } from '../../engine/order.js';
import { input } from '../../engine/input.js';
import { audio } from '../../engine/audio/audio.js';
import { run, quit, exhibition, FRIENDS, Title, CHAPTERS, HOW, HOWT, list } from './story/story.js';
import { ENDS, remembers } from '../../engine/save.js';
import { ALL, leave } from '../../engine/page.js';
import { mode, spare, note, cont, medal, spares } from '../../engine/onelife.js';
import { DOC_COUNT } from './story/texts.js';

game.key = 'one-court-one-life-3'; // the game's old name. Changing this would lose everybody's saves
const S = game.settings, pct = v => Math.round(v * 100) + '%', step = (k, list) => ({ value: () => list.find(l => l[0] === S[k])?.[1] ?? list[0][1], change: d => { const i = Math.max(0, list.findIndex(l => l[0] === S[k])); S[k] = list[(i + d + list.length) % list.length][0]; game.apply(); game.store(); } });
const range = (k, a, b, s) => ({ value: () => pct(S[k]), change: d => { let v = +(S[k] + d * s).toFixed(2); if (v > b) v = a; if (v < a) v = a; S[k] = v; game.apply(); game.store(); audio.tick(3); } });

async function options() {
  await ui.menu('Options', [], [{ label: 'Sound', ...range('volume', 0, 1, 0.1) }, { label: 'Music', ...range('music', 0, 1, 0.1) }, { label: 'Size of your bat', ...step('big', [[0, 'Normal'], [1, 'Large'], [2, 'Enormous']]) }, { label: 'Points in a game', ...step('to', [[5, '5'], [7, '7'], [11, '11']]) }, { label: 'Blood', ...step('gore', [[1, 'Full'], [0.35, 'Less'], [0, 'None']]) }, { label: 'Look speed', ...range('sens', 0.4, 2, 0.2) }, { label: 'Look up and down', ...step('invert', [[false, 'Normal'], [true, 'Inverted']]) }, { label: 'Flashes and flicker', ...step('calm', [[false, 'Full'], [true, 'Reduced']]) }, 'Back'], { panel: true, back: true });
}
async function how() { const L = (input.touch ? HOWT : HOW).map(([a, b]) => `<b>${a}.</b> ${b.replace(/\[([^\]]+)\]/g, '<kbd>$1</kbd>')}`); L.push('<b>Games.</b> First to three games. A game is five points, two clear, and sudden death at seven.'); if (!input.touch) L.push('<b>Also.</b> <kbd>WASD</kbd> or the arrow keys move the bat too, and so does the stick on a gamepad.'); await ui.menu('How to play', L, ['Back'], { panel: true, back: true }); }

// Your progress as a code, for when the browser forgets.
async function codes(top = true) {
  for (;;) {
    const k = await ui.menu('Save code', [`<span class="code">${game.code}</span>`, 'The game saves by itself. This code is a spare copy, in case your browser data gets cleared. Write it down, or take a picture of it.', 'The code is also in the address of this page, so a bookmark will remember it too.', ...spares()], ['Copy the code', ...(top ? ['Enter a code'] : []), 'Back'], { panel: true, back: true });
    if (k === 0) { try { await navigator.clipboard.writeText(game.code); } catch { /* it is on the screen anyway */ } continue; } if (top && k === 1) { if (await enter()) return true; continue; } return false;
  }
}
async function enter() { const t = await ui.ask('Enter a code', 'It looks like this: ARLEN-7K2MQ9X4', '', 18, 'Use this code'); if (!t.trim()) return false; if (game.redeem(t)) { await ui.menu('Welcome back', ['Your progress has been restored.'], ['Carry on'], { panel: true }); return true; } await ui.menu('That code didn\u2019t work', ['Check it against the one you wrote down, and try again.'], ['Back'], { panel: true }); return false; }
// Nothing is stored here. Either this is somebody new, or somebody whose browser has been wiped.
async function before() { // returns true to go on into the story
  if (await ui.menu('Have you played before?', ['We can\u2019t find any saved progress in this browser.'], ['No, this is my first time', 'Yes, I have'], { panel: true }) === 0) return true;
  const t = await ui.ask('Welcome back', 'Type your save code. If you don\u2019t have it, answer this instead: what did Danny always steal from you?', '', 18, 'Continue'); if (remembers(t)) { game.past.done = true; game.store(); await ui.menu('That\u2019s right', ['You won\u2019t have to play the beginning again.'], ['Carry on'], { panel: true }); return true; } if (game.redeem(t)) { await ui.menu('Welcome back', ['Your progress has been restored.'], ['Carry on'], { panel: true }); return false; }
  await ui.menu('That didn\u2019t work', ['That isn\u2019t one of our codes, and it isn\u2019t the answer.'], ['Back'], { panel: true }); return false;
}
game.chapters = CHAPTERS; game.anew = () => ({ ...structuredClone(DEFAULT), name: game.name || 'ARLEN', one: true });
const from = chapter => ({ ...structuredClone(DEFAULT), name: game.name || 'ARLEN', found: chapter > 7 ? ['yours'] : [], chapter, flags: { taught: 1, ...(chapter > 1 ? { knocked: 1 } : {}), ...(chapter > 2 ? { known: 1 } : {}) } });

game.pause = async () => {
  const v = game.view; if (game.paused || !v?.pausable) return; if (v.stop) { v.stop(); return; } game.paused = true; const mode = input.mode; input.setMode('menu'); const keep = ui.wait, nav = ui.nav; ui.nav = null; let out = false;
  for (;;) { const s = game.save, st = s ? [`Papers found <b>${s.found.length} of ${DOC_COUNT}</b> &nbsp; Longest rally <b>${Math.max(s.best, v.sim?.longest || 0)}</b>`] : []; const k = await ui.menu('Paused', [...note(), ...st], ['Back to the game', 'How to play', 'Options', 'Save code', 'Save and quit to the title'], { panel: true, back: true }); if (k === 1) await how(); else if (k === 2) await options(); else if (k === 3) await codes(false); else { out = k === 4; break; } }
  game.paused = false; ui.wait = keep; ui.nav = nav; input.setMode(mode); if (out) quit();
};

async function title() {
  const t = new Title(S.gore); ui.clear(); game.fade = 0; game.save = null; await game.show(t, 'menu'); audio.space('hall'); audio.beds({ rain: 0.12, buzz: 0.08 }); audio.tension(1); audio.music('title', { fade: 3 }); t.start(); game.fadeTo(1, 1.8);
  for (;;) {
    const c = game.stored, items = []; if (c) items.push({ id: 'cont', label: `${cont(c)}${CHAPTERS[game.past.done ? c.chapter || 1 : 0]}` }); items.push({ id: 'new', label: c || game.past.done || game.endings.length ? 'New game' : 'Start' }); if (game.reach > 1) items.push({ id: 'ch', label: 'Choose a chapter' }); if (game.endings.length) items.push({ id: 'end', label: 'Endings' }); items.push({ id: 'ex', label: 'Just the ping-pong' }, { id: 'how', label: 'How to play' }, { id: 'opt', label: 'Options' }, { id: 'code', label: 'Save code' }, ...ALL);
    const k = items[await ui.menu('', ['Table tennis, from the ONE LIFE series', ORDER, ...(game.endings.length ? [`You have seen ${game.endings.length} of the ${ENDS.length} endings`] : []), ...medal()], items)].id;
    if (k === 'all') leave(); else if (k === 'how') await how(); else if (k === 'opt') await options(); else if (k === 'code') await codes();
    else if (k === 'end') await ui.menu('Endings', list(), ['Back'], { panel: true, back: true });
    else if (k === 'ch') { const L = CHAPTERS.slice(1, game.reach + 1), i = await ui.menu('Choose a chapter', ['You can go back to any chapter that you have already reached.'], [...L, 'Back'], { panel: true, back: true }); if (i >= 0 && i < L.length && await spare()) { game.save = from(i + 1); await game.fadeTo(0, 1.2); audio.beds({}, 1); await run(); return; } }
    else if (k === 'ex') { const p = await ui.menu('Just the ping-pong', ['A friendly game at home or at school, years before any of this happened. Nobody gets shot. The easiest player is at the top.'], [...FRIENDS.map(f => f.label), 'Back'], { panel: true, back: true }); if (p >= 0 && p < FRIENDS.length) { await game.fadeTo(0, 0.6); await exhibition(p); return; } }
    else {
      if (k === 'new') { if (game.fresh && !game.past.done && !game.past.step && !await before()) { game.fresh = false; continue; } game.fresh = false; if (c && await ui.menu('New game', ['This will replace the game you have in progress. You will keep the endings you have seen, and you won\u2019t have to play the beginning again.'], ['Start a new game', 'Cancel'], { panel: true, back: true }) !== 0) continue; const one = await mode(); if (one === null) continue; const n = (await ui.ask('Your surname', 'This is the name that goes on the scoreboard.', c?.name || game.name || 'ARLEN', 9, 'Continue')).toUpperCase().replace(/[^A-Z' -]/g, '').trim().slice(0, 9) || 'ARLEN'; game.name = n; game.save = { ...structuredClone(DEFAULT), name: n, one };
        if (!game.endings.length) await ui.menu('Before you start', ['<b>Your goal is to stay alive.</b> If you lose a match, you get shot.', `This story has <b>${ENDS.length} different endings</b>.`, 'Which one you get depends on what you do near the end: on <b>the last morning</b>, and in <b>the final match</b>. The game will tell you clearly when you are making one of those choices.', 'After your first ending, you can go straight back to the last morning and try another one. You will never have to replay the whole game.', ...(one ? ['<b>You are in One Life mode.</b> If you die before then, the story is over.'] : []), LATER], ['Start'], { panel: true }); } else game.save = { ...structuredClone(DEFAULT), ...c };
      await game.fadeTo(0, 1.2); audio.beds({}, 1); await run(); return;
    }
  }
}

async function boot() {
  await Promise.all([document.fonts.load('20px "Jersey 10"'), document.fonts.load('20px "Old Standard TT"')]).catch(() => {});
  try { game.init(document.getElementById('view')); } catch (e) { console.error(e); document.getElementById('boot').textContent = 'This game needs WebGL, and this browser would not start it.'; return; }
  const q = new URLSearchParams(location.search); window.__game = game; Object.assign(window, { __ui: ui, __audio: audio });
  if (q.has('ch')) { ui.boot(true); game.nohash = true; if (!q.has('past')) game.past = { done: true, step: 0, said: 0 }; else game.past = { done: false, step: +q.get('past'), said: 0 }; game.save = { ...structuredClone(DEFAULT), chapter: +q.get('ch'), ...JSON.parse(q.get('save') || '{}') }; await run(); } // ?ch=7 starts at a chapter
  else { const b = document.getElementById('boot'); b.innerHTML = '<div style="text-align:center;max-width:80vw;line-height:1.4">This is a horror game about table tennis.<br>People are shot in front of you, up close, with a lot of blood. They beg for their lives first.<br>It has sudden loud gunshots and flashes. Blood and flashes can be turned down in Options.<br>Headphones, if you have them. Best with a mouse, or on a tablet.<br><br><span style="color:#d8f03a">Press any key</span></div>'; await new Promise(r => { for (const e of ['keydown', 'pointerup']) addEventListener(e, r, { once: true }); }); audio.start(); ui.boot(true); ui.wait = null; input.q = []; }
  for (;;) { if (game.next) { game.save = { ...structuredClone(DEFAULT), ...game.next }; game.next = null; await run(); } else await title(); }
}
addEventListener('pointerdown', () => audio.start()); addEventListener('keydown', () => audio.start());
boot();
