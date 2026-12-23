// The front page: a shelf of games. Add a line to GAMES when there is a new one.
import { page } from '../engine/page.js';
import { strokes, measure } from '../engine/gfx/lettering.js';

// art: the picture on the case. key: where that game saves. wip: it goes on the [WIP] shelf until that is taken off.
const GAMES = [
  { dir: 'ping-pong', art: 'serve', name: ['One Serve,', 'One Life'], sport: 'Table tennis', note: 'Sixteen people enter a table tennis tournament. Only one of them goes home.', endings: 6, key: 'one-court-one-life-3', seen: d => d.endings, going: d => d.save },
  { dir: 'darts', art: 'dart', name: ['One Dart,', 'One Life'], sport: 'Darts', note: 'Eight people are locked in a pub. One of them killed the landlady\u2019s daughter.', endings: 5, key: 'one-dart-one-life-1', seen: d => d.ends, going: d => d.story, wip: true },
  { dir: 'blade', art: 'blade', name: ['One Blade,', 'One Life'], sport: 'Fencing', note: 'You wake up in an empty swimming pool, with a real sword. You are fighting for the person you were going to marry.', endings: 4, key: 'one-blade-one-life-1', seen: d => d.ends, going: d => d.story, wip: true },
];
const art = f => new URL(`./art/${f}`, import.meta.url).href;
const line = (s, y, size) => strokes(s, 0, y, size).map(l => 'M' + l.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')).join('');
const sign = (L, cls = '') => `<svg class="sign ${cls}" viewBox="-3 -3 ${Math.ceil(Math.max(...L.map(s => measure(s, 30)))) + 6} ${L.length * 44 - 8}" aria-hidden="true"><path d="${L.map((s, i) => line(s, i * 44, 30)).join('')}"/></svg>`;
const hash = /^#[\w%'-]+$/.test(location.hash) ? location.hash : ''; // an old bookmark with a save code in it still works
const to = g => `${g.dir}/${g.dir === 'ping-pong' ? hash : ''}`, saved = g => { try { return JSON.parse(localStorage.getItem(g.key)) || {}; } catch { return {}; } };
const label = g => g.going(saved(g)) ? 'Continue' : 'Play', progress = g => { const n = g.seen(saved(g))?.length || 0; return n ? `You have seen ${n} of the ${g.endings} endings.` : `${g.endings} endings.`; };

// Blood, in square drips, along the bottom of the picture at the top
function drips(w = 1600, seed = 5) { let a = seed, x = 0, d = `M0 0H${w}V4`; const rnd = () => (a = a * 16807 % 2147483647) / 2147483647, L = []; while (x < w) { const s = 8 + (rnd() * 4 | 0) * 4, long = rnd() < 0.24; L.push([Math.min(w, x + s), long ? 14 + rnd() * 46 : 4 + rnd() * 8]); x += s; } x = w; for (let i = L.length - 1; i >= 0; i--) { const y = Math.round(L[i][1] / 4) * 4, b = i ? L[i - 1][0] : 0; d += `H${L[i][0]}V${y}H${b}`; } return `<svg class="drips" viewBox="0 0 ${w} 64" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="${d}V0Z"/></svg>`; }

const game = g => `<a class="game" href="${to(g)}">
  <span class="stand" aria-hidden="true"><span class="disc" style="--art:url(${art(g.art + '-cover.webp')})"><i></i></span>
    <span class="box"><span class="spine">${sign([g.name.join(' ')])}</span><span class="cover"><img src="${art(g.art + '-cover.webp')}" alt="" width="600" height="800">${sign(g.name)}<b>${g.sport}</b><em></em>${g.wip ? '<u>WIP</u>' : ''}</span></span></span>
  <span class="plate"><i class="nth">Play 1st, in any order</i><strong>${g.name.join(' ')}</strong><span>${g.note}</span><small>${g.sport}. ${progress(g)}</small><span class="go">${label(g)}</span></span></a>`;
// The last game in the series. It isn't finished, so there is nothing to click on yet.
const soon = `<div class="game soon"><span class="stand" aria-hidden="true"><span class="box"><span class="spine">${sign(['One Life Too Many'])}</span><span class="cover">${sign(['One Life', 'Too Many'])}<b>Coming soon</b><em></em></span></span></span>
  <span class="plate"><i class="nth">Play 2nd</i><strong>One Life Too Many</strong><span>The last game in the series. Play the other three before this one.</span><small>Coming soon.</small></span></div>`;
const prop = (f, w, cls = '') => `<img class="prop ${cls}" src="${art(f + '.png')}" alt="" style="--w:${w}px">`;
// Every game has a shelf to itself. props: what stands on the left and on the right of each one, in turn.
const shelf = (id, games, props, tag = '') => games.length ? `<section class="shelf" ${tag ? `aria-labelledby="${id}"` : 'aria-label="Finished games"'}>${tag}${games.map((g, i) => { const [l, r] = props[i % props.length]; return `<div class="row">${l}${game(g)}${r}</div><div class="ledge"></div>`; }).join('')}</section>` : '';

const candle = `<span class="candle">${prop('candle', 100)}<i></i></span>`, top = GAMES.find(g => !g.wip);
await page('ONE LIFE', [new URL('./home.css', import.meta.url).href], `
<header><h1 aria-label="One Life">${sign(['ONE LIFE'], 'logo')}</h1><a class="btn" href="${to(top)}">${label(top)} now</a></header>
<main>
<section class="hero" aria-label="${top.name.join(' ')}"><img class="back" src="${art(top.art + '-hero.webp')}" alt="A man at a table tennis table begs for his life while an umpire points a revolver at his head."><div>
  <h2 aria-label="${top.name.join(' ')}">${sign(top.name)}</h2><p>Lose a game, and they point a gun at your head. Win, and you have to watch them do it to somebody else.</p><a class="btn" href="${to(top)}">${label(top)}</a></div>${drips()}</section>
<section class="games" id="games"><h2>Our games</h2>
<ol class="order" aria-label="The order to play them in">
  <li><b>1st</b><p><strong>Table tennis, darts and fencing</strong><span>Play these first, in any order you like.</span></p></li>
  <li><b>2nd</b><p><strong>One Life Too Many</strong><span>Play this last. It finishes the story. Coming soon.</span></p></li>
</ol>
<div class="bookcase" id="case">
${shelf('all', GAMES.filter(g => !g.wip), [[prop('books1', 292, 'tall'), prop('gun', 260, 'low')]])}
${shelf('wip', GAMES.filter(g => g.wip), [[candle, prop('books2', 300, 'tall')], [prop('books1', 292, 'tall flip'), candle]], `<div class="tag"><h3 id="wip">[WIP]</h3><p>Work in progress. You can play these, but they are still being checked.</p></div>`)}
<section class="shelf" aria-label="Coming soon"><div class="row">${prop('books2', 300, 'tall flip')}${soon}${prop('gun', 260, 'low flip')}</div><div class="ledge"></div></section>
<div class="shelf dark" aria-hidden="true"><div class="row">${prop('pint', 280, 'low')}<span class="eyes" id="eyes"><i></i><i></i></span></div><div class="ledge"></div></div>
<div class="dim" aria-hidden="true"></div>
</div></section>
</main>
<footer><p>These are horror games. People are killed in front of you, and there is a lot of blood.</p><p>You can turn down the blood and the flashes in each game\u2019s Options.</p></footer>
<div id="black" aria-hidden="true"></div>`);

// A torch. It follows the mouse, or your finger. Something at the bottom does not like it.
const box = document.getElementById('case'), eyes = document.getElementById('eyes'); let hide = 0;
function shine(x, y) { const r = box.getBoundingClientRect(); box.style.setProperty('--x', `${x - r.left}px`); box.style.setProperty('--y', `${y - r.top}px`); const e = eyes.getBoundingClientRect(); if (Math.hypot(x - e.left - e.width / 2, y - e.top) < 190) { eyes.classList.add('gone'); clearTimeout(hide); hide = setTimeout(() => eyes.classList.remove('gone'), 5000); } }
addEventListener('pointermove', e => shine(e.clientX, e.clientY)); addEventListener('pointerdown', e => shine(e.clientX, e.clientY));
if (!matchMedia('(hover: hover)').matches) { const c = () => shine(innerWidth * 0.5, innerHeight * 0.45); addEventListener('scroll', c, { passive: true }); c(); } // no mouse: the light stays in the middle of the screen as you scroll
for (const a of document.querySelectorAll('a.game')) a.addEventListener('focus', () => { const r = a.getBoundingClientRect(); if (a.matches(':focus-visible')) shine(r.left + r.width / 2, r.top + r.height * 0.4); });

// Take the disc out, and go dark.
for (const a of document.querySelectorAll('a[href]')) a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || matchMedia('(prefers-reduced-motion: reduce)').matches) return; e.preventDefault(); if (document.body.classList.contains('off')) return; a.classList.add('open'); document.body.classList.add('off'); setTimeout(() => { location.href = a.href; }, a.matches('.game') ? 950 : 550); });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); // back from a game: put the disc back, and read the saves again
