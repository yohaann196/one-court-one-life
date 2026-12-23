// Puts a page in place once the gate has let you through, and the parts of it that every game shares.
const HUB = '../';
export const ALL = globalThis.__alone ? [] : [{ id: 'all', label: 'All games' }]; // the last line of every title menu
export const leave = () => { location.href = HUB; };

export async function page(title, css, body) {
  await Promise.all(css.map(href => new Promise((ok, no) => document.head.append(Object.assign(document.createElement('link'), { rel: 'stylesheet', href, onload: ok, onerror: no })))));
  document.getElementById('plain')?.remove(); document.title = title; document.querySelector('link[rel=icon]')?.setAttribute('href', new URL('../home/art/icon.svg', import.meta.url).href);
  document.head.append(Object.assign(document.createElement('meta'), { name: 'theme-color', content: '#0b0d0e' })); document.body.innerHTML = body;
}
// Everything the engine's screens and menus are drawn into. `extra` is for a game's own controls.
export const stage = (boot, extra = '') => `<canvas id="view" aria-label="Game view"></canvas>
<div id="bars" aria-hidden="true"><i></i><i></i></div>
<div id="bug" hidden></div>
<div id="tip" hidden></div>
<div id="prompt" hidden></div>
<canvas id="lens" hidden aria-hidden="true"></canvas>
<div id="foot" hidden></div>
<div id="lids" aria-hidden="true"><i></i><i></i></div>
<canvas id="card" hidden></canvas>
<div id="cardtext" hidden></div>
<div id="sub" role="status" hidden></div>
<div id="talk" hidden></div>
<div id="doc" hidden><canvas></canvas><p></p></div>
<div id="menu" hidden></div>
<div id="credits" hidden></div>
<div id="ending" hidden></div>
<div id="touch" hidden><div id="stick"><i></i></div><div id="pads"></div></div>
${extra}<div id="boot">${boot}</div>`;
export const STYLE = new URL('./style.css', import.meta.url).href;
