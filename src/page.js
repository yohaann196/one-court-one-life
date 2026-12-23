// The game's own page, put in place once the gate has let you through.
const css = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: new URL('../style.css', import.meta.url).href });
await new Promise((ok, no) => { css.onload = ok; css.onerror = no; document.head.append(css); });
document.getElementById('plain')?.remove(); document.title = 'One Serve, One Life';
document.head.append(Object.assign(document.createElement('meta'), { name: 'theme-color', content: '#0b0d0e' }));
document.body.innerHTML = `<canvas id="view" aria-label="Game view"></canvas>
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
<div id="boot">Setting out the tables&hellip;</div>`;
await import('./main.js');
