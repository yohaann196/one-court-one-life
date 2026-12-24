import { page, stage, STYLE } from '../../engine/page.js';
await page('One Blade, One Life', [STYLE, new URL('../blade.css', import.meta.url).href], stage('Filling the pool&hellip;', '<div id="mesh" hidden aria-hidden="true"></div>\n<div id="pane" hidden aria-hidden="true"></div>\n<div id="edge" hidden aria-label="Where you are on the bridge"><b>You</b><em><i></i></em><span></span></div>\n<div id="lock" hidden aria-hidden="true"><b></b><i></i><span><em></em><em></em><em></em></span></div>\n'));
await import('./main.js');
