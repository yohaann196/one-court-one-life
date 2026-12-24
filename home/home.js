// The front page. Add a line to GAMES when there is a new one.
import { page } from '../engine/page.js';
import { is, list, read } from '../engine/tidy.js';
import { strokes, measure } from '../engine/gfx/lettering.js';

// last: it goes on the shelf below, because you play it after the others. time: minutes for one playthrough, at reading speed.
// art: the picture on the case. key: where that game saves.
const GAMES = [
  { dir: 'ping-pong', art: 'serve', name: ['One Serve,', 'One Life'], sport: 'Table tennis', note: 'Sixteen people enter a table tennis tournament. Only one of them goes home.', time: 35, endings: 6, key: 'one-court-one-life-3', seen: d => d.endings, going: d => d.save },
  { dir: 'darts', art: 'dart', name: ['One Dart,', 'One Life'], sport: 'Darts', note: 'Eight people are locked in a pub. One of them killed the landlady\u2019s daughter.', time: 35, endings: 5, key: 'one-dart-one-life-1', seen: d => d.ends, going: d => d.story },
  { dir: 'blade', art: 'blade', name: ['One Blade,', 'One Life'], sport: 'Fencing', note: 'You wake up in an empty swimming pool, with a real sword. You are fighting for the person you were going to marry.', time: 35, endings: 4, key: 'one-blade-one-life-1', seen: d => d.ends, going: d => d.story },
  { dir: 'too-many', art: 'many', name: ['One Life', 'Too Many'], sport: 'Betting', note: 'You are having dinner with five people who bet on who will die. They think that you are one of them.', time: 30, endings: 4, key: 'one-life-too-many-1', seen: d => d.ends, going: d => d.story, last: true },
];
const art = f => new URL(`./art/${f}`, import.meta.url).href;
const line = (s, y, size) => strokes(s, 0, y, size).map(l => 'M' + l.map(p => p.map(n => n.toFixed(1)).join(' ')).join('L')).join('');
const sign = (L, cls = '') => `<svg class="sign ${cls}" viewBox="-3 -3 ${Math.ceil(Math.max(...L.map(s => measure(s, 30)))) + 6} ${L.length * 44 - 8}" aria-hidden="true"><path d="${L.map((s, i) => line(s, i * 44, 30)).join('')}"/></svg>`;
const hash = /^#[\w%'-]+$/.test(location.hash) && !document.getElementById(location.hash.slice(1)) && !['#games', '#ads', '#who', '#how', '#know'].includes(location.hash) ? location.hash : ''; // an old bookmark with a save code in it still works
const to = g => `${g.dir}/${g.dir === 'ping-pong' ? hash : ''}`, saved = g => read(g.key), on = g => is(g.going(saved(g)));
const done = g => Math.min(g.endings, new Set(list(g.seen(saved(g)))).size), label = g => on(g) ? 'Continue' : done(g) ? 'Play again' : 'Play free', words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
const total = GAMES.reduce((n, g) => n + g.endings, 0), found = GAMES.reduce((n, g) => n + done(g), 0), hours = GAMES.reduce((n, g) => n + g.time, 0) / 60, first = GAMES.filter(g => !g.last), last = GAMES.filter(g => g.last);
const next = GAMES.find(on) || GAMES.find(g => !done(g)) || GAMES[0]; // what the big button opens

// Blood, in square drips, along the bottom of the picture at the top
function drips(w = 1600, seed = 5) { let a = seed, x = 0, d = `M0 0H${w}V4`; const rnd = () => (a = a * 16807 % 2147483647) / 2147483647, L = []; while (x < w) { const s = 8 + (rnd() * 4 | 0) * 4, long = rnd() < 0.24; L.push([Math.min(w, x + s), long ? 14 + rnd() * 46 : 4 + rnd() * 8]); x += s; } x = w; for (let i = L.length - 1; i >= 0; i--) { const y = Math.round(L[i][1] / 4) * 4, b = i ? L[i - 1][0] : 0; d += `H${L[i][0]}V${y}H${b}`; } return `<svg class="drips" viewBox="0 0 ${w} 64" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path d="${d}V0Z"/></svg>`; }

const pips = g => `<span class="pips"><span aria-hidden="true">${Array.from({ length: g.endings }, (_, i) => `<i${i < done(g) ? ' class="on"' : ''}></i>`).join('')}</span><small>${done(g) ? `You have seen ${done(g)} of ${g.endings} endings` : `${g.endings} endings`}</small></span>`;
const box = g => `<span class="stand" aria-hidden="true"><span class="disc" style="--art:url(${art(g.art + '-cover.webp')})"><i></i></span>
    <span class="box"><span class="spine">${sign([g.name.join(' ')])}</span><span class="cover"><img src="${art(g.art + '-cover.webp')}" alt="" width="600" height="800" loading="lazy">${sign(g.name)}<b>${g.sport}</b><em></em></span></span></span>`;
const plate = g => `<span class="plate"><strong>${g.name.join(' ')}</strong><span class="facts"><span>${g.sport}</span><span class="time">About ${g.time} minutes</span></span><span class="note">${g.note}</span>${pips(g)}<span class="go">${label(g)}</span></span>`;
const prop = (f, w, cls = '') => `<img class="prop ${cls}" src="${art(f + '.png')}" alt="" loading="lazy" style="--w:${w}px">`, step = (n, name, text) => `<div class="step"><b>${n}</b><h3>${name}</h3><p>${text}</p></div>`;
const candle = `<span class="candle">${prop('candle', 100)}<i></i></span>`, tile = (f, alt, h, p) => `<li><img src="${art(f + '.webp')}" alt="${alt}" width="640" height="400" loading="lazy"><h3>${h}</h3><p>${p}</p></li>`, ask = (q, a) => `<details><summary>${q}</summary><p>${a}</p></details>`;

// Yellow tape, going past for ever
const tape = (L, cls = '') => `<div class="tape ${cls}" aria-hidden="true"><div>${`<span>${L.map(t => `<b>${t}</b>`).join('')}</span>`.repeat(4)}</div></div>`;
// Adverts, stuck to a wall. The strips along the bottom come off if you touch them
const ADS = [
  { g: 0, head: ['PLAYERS', 'WANTED'], text: 'Table tennis tournament at Nethersea. Sixteen players. The winner gets to go home.', small: 'Please don\u2019t tell anybody where you\u2019re going.' },
  { g: 1, head: ['DARTS', 'NIGHT'], text: 'New Year\u2019s Eve at The Lamb, nine o\u2019clock. Everybody who was here last year has to come.', small: 'The doors will be locked at half past nine.' },
  { g: 2, head: ['LEARN', 'TO FENCE'], text: 'Eight people, four bridges and one empty swimming pool. We give you the sword and the mask.', small: 'You can\u2019t take the mask off.' },
  { g: 3, head: ['DINNER', 'FOR SIX'], text: 'A quiet evening with good friends. There will be soup, steak and betting.', small: 'Please don\u2019t ask what we\u2019re betting on.' },
];
const advert = ({ g, head, text, small }) => `<li><a class="ad ad${g}" href="${to(GAMES[g])}"><i class="pin"></i>${sign(head)}<span class="print"><img src="${art(`ad-${GAMES[g].art}.webp`)}" alt="" width="480" height="360" loading="lazy"><strong>Free entry</strong></span><p>${text}</p><small>${small}</small><span class="cta">Play ${GAMES[g].name.join(' ')}</span><span class="strips" aria-hidden="true">${'<i>FREE</i>'.repeat(7)}</span></a></li>`;

await page('ONE LIFE', [new URL('./home.css', import.meta.url).href], `
<a class="skip" href="#games">Go to the games</a>
<header><h1 aria-label="One Life">${sign(['ONE LIFE'], 'logo')}</h1><nav aria-label="On this page"><a href="#games">Games</a><a href="#who">What\u2019s going on?</a><a href="#how">How it works</a><a href="#know">Before you play</a></nav><a class="btn" href="${to(next)}">${label(next)}</a></header>
<main>
<section class="hero" aria-label="One Life"><div class="room" aria-hidden="true"><img src="${art('room.webp')}" alt="" width="1280" height="720"><canvas id="room"></canvas></div><div class="say">
  <h2 aria-label="One Life">${sign(['ONE LIFE'])}</h2><p>${words[GAMES.length]} short horror games about sport. If you lose, they kill you. If you win, you have to watch them kill somebody else.</p>
  <ul class="free"><li><b>Free</b></li><li>Plays in your browser</li><li>Nothing to install</li></ul>
  <a class="btn" href="${to(next)}">${label(next)}: ${next.name.join(' ')}</a><small>${words[GAMES.length]} games, ${total} endings and about ${hours % 1 > 0.2 && hours % 1 < 0.8 ? `${Math.floor(hours)}\u00bd` : Math.round(hours)} hours of story.</small></div>${drips()}</section>

${tape(['FREE', 'NO DOWNLOAD', 'NO ACCOUNT', 'PLAYS IN YOUR BROWSER', 'ONE LIFE EACH'])}

<section class="games" id="games"><h2>The games</h2>${found ? `<p class="found"><span style="--n:${found / total}"></span>You have seen ${found} of the ${total} endings.</p>` : ''}
<div class="bookcase" id="case">
<div class="shelf"><div class="top">${step('1st', 'Table tennis, darts and fencing', 'Play these first, in any order you like.')}</div>
<ul class="row three">${first.map(g => `<li><a class="game" href="${to(g)}">${box(g)}${plate(g)}</a></li>`).join('')}</ul><div class="ledge"></div></div>
<div class="shelf"><div class="top last">${step('2nd', 'One Life Too Many', 'Play this last. It finishes the story of the other three.')}</div>
<div class="row one">${prop('books1', 292, 'tall')}${last.map(g => `<a class="game wide" href="${to(g)}">${box(g)}${plate(g)}</a>`).join('')}${candle}</div><div class="ledge blood"></div></div>
<div class="shelf dark" aria-hidden="true"><div class="row">${prop('pint', 280, 'low')}<span class="eyes" id="eyes"><i></i><i></i></span>${prop('gun', 260, 'low')}</div><div class="ledge"></div></div>
<div class="dim" aria-hidden="true"></div>
</div></section>

<section class="ads" id="ads"><h2>You\u2019re invited</h2><p class="lead">Somebody has been putting these up around town. It\u2019s free to enter, and you can start right now.</p><ul class="wall">${ADS.map(advert).join('')}</ul></section>

<section class="who" id="who"><div class="pane"><img src="${art('window.webp')}" alt="Five people are eating dinner behind a window. There is a sixth chair, with nobody in it, and a telephone." width="1200" height="300" loading="lazy"><i></i></div>
<h2>Who are they?</h2><p class="lead">You will see these five people in every game. They\u2019re always watching, and nobody will tell you who they are. That\u2019s on purpose.</p>
<ol><li><h3>For now, just stay alive</h3><p>In the first three games, your only goal is to survive. You don\u2019t have to work out who is behind it.</p></li><li><h3>Look around</h3><p>Between matches you can walk about, talk to people and open things. You\u2019ll find small clues about the five of them.</p></li><li><h3>Then find out everything</h3><p>One Life Too Many, the last game, puts you at their table. It explains who they are, why they do this, and how they choose people.</p></li></ol></section>

<section class="how" id="how"><h2>How it works</h2><ul>
${tile('how-play', 'A sword fight, seen through your own eyes. A red circle shows where the next hit is coming from.', 'Play', 'Everything follows your mouse. On a phone or a tablet, you only need one thumb. Every game teaches you as you go.')}
${tile('how-lose', 'A man begs for his life while an umpire points a revolver at his head.', 'Don\u2019t lose', 'Somebody dies after every match. If it\u2019s you, you can try again from that match. You never have to start the whole game again.')}
${tile('how-end', 'Somebody in a mask is waiting for you. Five people are watching from a window behind them.', 'Choose how it ends', 'What you do in the last chapter decides which ending you get. The game tells you before you make that choice.')}
</ul></section>

<section class="know" id="know"><h2>Before you play</h2>
<p class="warn"><strong>These games are violent, and they are not for children.</strong> People beg for their lives and are killed in front of you, and there is a lot of blood. You can turn down the blood and the flashes in Options.</p>
${ask('Is it really free?', 'Yes, all of it. You don\u2019t pay for anything, you don\u2019t make an account, and there are no real adverts.')}
${ask('What can I play on?', 'Any computer, tablet or phone with an up-to-date browser. There is nothing to install. On a phone, turn it sideways.')}
${ask('Which one should I start with?', 'Table tennis, darts or fencing. They have different characters and different stories, so the order doesn\u2019t matter. Keep One Life Too Many for last, because it gives away the endings of the others.')}
${ask('How long does it take?', `${GAMES.map(g => `${g.name.join(' ')} takes about ${g.time} minutes.`).join(' ')} That is for one ending. You can go back to any chapter to see the others.`)}
${ask('Why doesn\u2019t the story explain everything?', 'Because the first three games are told by people who don\u2019t know what\u2019s going on. If something isn\u2019t explained, you haven\u2019t missed it. One Life Too Many answers it.')}
${ask('Does it save?', 'Yes. Each game saves by itself, in this browser. To carry on somewhere else, copy the save code from that game\u2019s first menu.')}
${ask('Do I need sound?', 'You can play without it, but the games are much better with headphones.')}
</section>
<section class="end" id="end">${tape(['FREE', 'PLAYS IN YOUR BROWSER', 'NOTHING TO INSTALL', 'WHAT HAVE YOU GOT TO LOSE?'], 'back')}<h2>It\u2019s free. What have you got to lose?</h2><a class="btn" href="${to(next)}">${label(next)}: ${next.name.join(' ')}</a></section>
</main>
<footer>${sign(['ONE LIFE'], 'logo')}<p>Music by <a href="https://incompetech.com" rel="noopener">Kevin MacLeod</a>, used under <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">Creative Commons: By Attribution 4.0</a>. The pieces were shortened and looped.</p><p>Made with <a href="https://threejs.org" rel="noopener">Three.js</a>. The typefaces are Jersey 10 and Old Standard TT.</p><p>Everybody in these games is made up.</p></footer>
<div id="black" aria-hidden="true"></div>`);

// The room at the top is drawn live, unless you have asked for less movement. The picture is there until it's ready.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!calm) import('./hero.js').then(m => m.hero(document.getElementById('room'))).catch(e => console.warn(e));
if (location.hash && !hash) document.fonts.ready.then(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' }));

// A torch. It follows the mouse, or your finger. Something at the bottom does not like it.
const shelves = document.getElementById('case'), eyes = document.getElementById('eyes'); let hide = 0;
function shine(x, y) { const r = shelves.getBoundingClientRect(); shelves.style.setProperty('--x', `${x - r.left}px`); shelves.style.setProperty('--y', `${y - r.top}px`); const e = eyes.getBoundingClientRect(); if (Math.hypot(x - e.left - e.width / 2, y - e.top) < 190) { eyes.classList.add('gone'); clearTimeout(hide); hide = setTimeout(() => eyes.classList.remove('gone'), 5000); } }
addEventListener('pointermove', e => shine(e.clientX, e.clientY)); addEventListener('pointerdown', e => shine(e.clientX, e.clientY));
if (!matchMedia('(hover: hover)').matches) { const c = () => shine(innerWidth * 0.5, innerHeight * 0.45); addEventListener('scroll', c, { passive: true }); c(); } // no mouse: the light stays in the middle of the screen as you scroll
for (const a of document.querySelectorAll('a.game')) a.addEventListener('focus', () => { const r = a.getBoundingClientRect(); if (a.matches(':focus-visible')) shine(r.left + r.width / 2, r.top + r.height * 0.4); });

// Take the disc out, and go dark.
for (const a of document.querySelectorAll('a.game, a.btn, a.ad')) a.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || calm) return; e.preventDefault(); if (document.body.classList.contains('off')) return; a.classList.add('open'); document.body.classList.add('off'); setTimeout(() => { location.href = a.href; }, a.matches('.game') ? 950 : 550); });
addEventListener('pageshow', e => { if (e.persisted) location.reload(); }); // back from a game: put the disc back, and read the saves again

// Things come on like old lights as you get to them. The tape and the lights stop when you can't see them.
const lit = new IntersectionObserver(L => { for (const e of L) { e.target.classList.toggle('seen', e.isIntersecting); if (e.isIntersecting) e.target.classList.add('lit'); } }, { rootMargin: '0px 0px -12% 0px' }); for (const e of document.querySelectorAll('main > section:not(.hero), .tape, .wall li')) lit.observe(e);
// Pull a strip off
for (const i of document.querySelectorAll('.strips i')) i.addEventListener('pointerenter', () => { if (!calm) i.classList.add('torn'); });
// Click on the wall, and you leave a hole in it
if (!calm) addEventListener('pointerdown', e => {
  if (e.button || e.pointerType !== 'mouse' || !(e.target instanceof Element) || e.target.closest('a, button, summary, details, header, footer, .plate')) return; const h = document.createElement('i'), a = Math.random() * 360, crack = Array.from({ length: 9 }, (_, i) => { const t = (i + Math.random() * 0.7) * 40, r = 12 + Math.random() * 26, m = r * 0.5, c = x => Math.cos(x * Math.PI / 180), q = x => Math.sin(x * Math.PI / 180); return `M${(c(t) * 6).toFixed(1)} ${(q(t) * 6).toFixed(1)}L${(c(t + 9) * m).toFixed(1)} ${(q(t + 9) * m).toFixed(1)}L${(c(t - 4) * r).toFixed(1)} ${(q(t - 4) * r).toFixed(1)}`; }).join('');
  h.className = 'hole'; h.innerHTML = `<svg viewBox="-42 -42 84 84"><path d="${crack}"/><circle r="7"/><circle r="4" class="in"/></svg>`; h.style.cssText = `left:${e.pageX}px;top:${e.pageY}px;--a:${a}deg`; document.body.append(h); const L = document.querySelectorAll('.hole'); if (L.length > 6) L[0].remove(); // six shots
  document.body.classList.remove('shot'); void document.body.offsetWidth; document.body.classList.add('shot');
});
