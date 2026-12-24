import { page, stage, STYLE } from '../../engine/page.js';
await page('One Life Too Many', [STYLE, new URL('../too-many.css', import.meta.url).href], stage('Starting the car&hellip;', `<div id="warn" hidden aria-hidden="true"></div>
<div id="hud" hidden></div>
<div id="gauge" hidden><b></b><em><s></s><i></i></em><u><i></i></u></div>
<div id="grin" hidden><canvas width="260" height="130" aria-label="Your smile"></canvas><u><i></i></u></div>
<div id="aim" hidden aria-hidden="true"></div>
<div id="cell" hidden><div><b></b><u><i></i></u></div></div>
<div id="bar" hidden><b></b><u><i></i></u></div>
<div id="beat" hidden aria-hidden="true"><i></i><s></s></div>
<div id="cross" hidden aria-hidden="true"><i></i></div>
<div id="hurt" hidden aria-hidden="true"></div>
`));
await import('./main.js');
