// The page in front of the page. It says nothing about what is behind it, and loads nothing until the word is right.
// This keeps passers-by out. It is not real security: anybody who reads the source can get past it.
const WORD = 'playitagain', KEY = 'gate';
const same = t => t.toLowerCase().replace(/[^a-z0-9]/g, '') === WORD, form = document.getElementById('gate'), word = document.getElementById('word'), wrong = document.getElementById('wrong');
const enter = () => import('./page.js').catch(e => { console.error(e); form.hidden = false; wrong.textContent = 'That didn\u2019t load. Please refresh the page.'; });
let known = false; try { known = localStorage.getItem(KEY) === WORD; } catch { /* private window: it will ask every time */ }
if (known) enter(); else { form.hidden = false; word.focus(); }
form.addEventListener('submit', e => {
  e.preventDefault(); if (!same(word.value)) { wrong.textContent = 'Wrong password.'; word.select(); return; }
  try { localStorage.setItem(KEY, WORD); } catch { /* see above */ } word.blur(); form.hidden = true; enter();
});
