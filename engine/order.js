// The order to play the series in. Every game says this on its title screen.
export const ORDER = '<b style="color:var(--yel)">Play 1st:</b> table tennis, darts and fencing, in any order.<br><b style="color:var(--yel)">Play 2nd:</b> One Life Too Many.';
// The first three games don't explain everything, and they say so: before you start, in the Pause menu, and at the end.
export const LATER = '<b>Not everything gets explained in this game.</b> You will see five people watching you, and nobody will tell you who they are. The last game, One Life Too Many, explains all of it.';
export const STILL = 'You still don\u2019t know who the five people are, or why they do this. You\u2019ll find out in the last game, One Life Too Many.';
export const GOING = { label: 'What\u2019s going on?', lines: goal => [`<b>What do I have to do?</b> ${goal}`, '<b>Who are the five people who are watching?</b> You don\u2019t find out in this game. They\u2019re in One Life Too Many, which you play last. You meet them there, and you find out why they do this and how they choose people.', '<b>Have I missed something?</b> No. If nobody has explained it, you\u2019re not supposed to know it yet.'] };
