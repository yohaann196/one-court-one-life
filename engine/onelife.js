// One Life mode. If you die, the story is over. Everything you have already unlocked is kept.
// Each game sets game.chapters (what its chapters are called) and game.anew (a new One Life save).
import { game } from './game.js';
import { ui } from './ui.js';
import { alive, QUIT } from './stage.js';

const NOTE = '<b>You are in One Life mode.</b> If you die, the story is over.', PANEL = { panel: true, back: true };
export const one = () => !!game.save?.one, note = () => one() ? [NOTE] : [];
// Asked at the start of every new game. null means you changed your mind
export async function mode() { const k = await ui.menu('How do you want to play?', ['<b>Normal.</b> If you die, you only have to play that part again.', '<b>One Life.</b> If you die, the story is over, and you have to start again from the beginning.'], ['Normal', 'One Life', 'Back'], PANEL); return k === 0 || k === 1 ? k === 1 : null; }
// Choosing a chapter replaces the game in progress, so say so first
export const spare = async () => !game.stored?.one || await ui.menu('You have a One Life game in progress', ['If you choose a chapter, you will lose that game.'], ['Choose a chapter anyway', 'Cancel'], PANEL) === 0;
// You have died. The save goes at once, so closing the page doesn't bring you back
export function doom() { if (!one()) return false; game.stored = null; game.store(); return true; }
// Call this before asking "Try again?". It never comes back if you only had one life
export async function over(title) {
  if (!doom()) return; const c = game.save.chapter;
  if (await alive(ui.menu(title, ['You had one life, and now the story is over.', `You got as far as <b>${game.chapters[c]}</b>.`, ...(c > 1 ? ['You can still play that chapter in Normal mode. Go to the title, and pick \u201cChoose a chapter\u201d.'] : [])], ['Start again with one life', 'Quit to the title'], { panel: true })) === 0) game.next = game.anew(); throw QUIT;
}
// You have reached an ending. Gives back what to say about it
export const finished = () => { if (!one()) return []; game.won = true; return ['<b>You finished the story in One Life mode.</b>']; };
export const cont = c => `Continue${c.one ? ' with one life' : ''}: `, medal = () => game.won ? ['You have finished it in One Life mode'] : [];
export const spares = () => game.stored?.one ? ['A One Life game isn\u2019t kept in the code. The endings you\u2019ve seen are.'] : [];
