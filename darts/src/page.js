import { page, stage, STYLE } from '../../engine/page.js';
await page('One Dart, One Life', [STYLE, new URL('../darts.css', import.meta.url).href], stage('Opening the pub&hellip;', '<div id="still" hidden aria-label="Keep the dot between the marks"><b></b><i></i></div>\n<button id="throw" hidden>Hold</button>\n'));
await import('./main.js');
