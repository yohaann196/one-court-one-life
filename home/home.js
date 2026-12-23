// The shelf: pick a game. Add a line here when there is a new one.
import { page } from '../engine/page.js';
import { strokes, measure } from '../engine/gfx/lettering.js';
const GAMES = [
  { dir: 'ping-pong', name: ['One Serve,', 'One Life'], sport: 'Table tennis', note: 'The full story, with six endings.' },
  { dir: 'darts', name: ['One Dart,', 'One Life'], sport: 'Darts', note: 'A preview: the first match only.' },
];
const line = (s, y) => strokes(s, 0, y, 30).map(l => 'M' + l.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')).join('');
const sign = L => `<svg viewBox="-3 -3 ${Math.ceil(Math.max(...L.map(s => measure(s, 30)))) + 6} 88" aria-hidden="true"><path d="${L.map((s, i) => line(s, i * 44)).join('')}"/></svg>`;
const hash = /^#[\w%'-]+$/.test(location.hash) ? location.hash : ''; // an old bookmark with a save code in it still works
await page('One Life', [new URL('./home.css', import.meta.url).href], `<main><h1>ONE LIFE</h1><nav>${GAMES.map(g => `<a class="${g.dir}" href="${g.dir}/${g.dir === 'ping-pong' ? hash : ''}" aria-label="${g.name.join(' ')}. ${g.sport}. ${g.note}">${sign(g.name)}<b>${g.sport}</b><span>${g.note}</span></a>`).join('')}</nav></main>`);
