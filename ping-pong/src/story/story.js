// The running order.
import { clamp } from '../../../engine/gfx/core.js';
import { game } from '../../../engine/game.js';
import { ui } from '../../../engine/ui.js';
import { audio } from '../../../engine/audio/audio.js';
import { input } from '../../../engine/input.js';
import { MatchView } from '../world/matchview.js';
import { Ward, WardRoom } from '../world/ward.js';
import { POSE } from '../../../engine/gfx/person.js';
import { Home } from '../world/home.js';
import { Title } from './scenes.js';
import { past, SAID } from './past.js';
import { blank, bothDown, walkover, returned, champion, list } from './endings.js';
import { ROUNDS } from './rounds.js';
import { theirs, yours, takeAway } from './execute.js';
import { CAST, losers } from './cast.js';
import { BRIEF, BED, DOCS, TALK, LEFT, WINDOW, TEA } from './texts.js';
import { eased } from '../pong/opponents.js';
import { QUIT, begin, finish, quit, alive, wait, until, fade, talk, choice, card, run as frames, speak, shot, V3, go } from '../../../engine/stage.js';
import { doom, over } from '../../../engine/onelife.js';

const S = () => game.save, named = n => n[0] + n.slice(1).toLowerCase(), soft = p => { p.catch(() => {}); return p; };
export const CHAPTERS = ['Before the tournament', 'Arriving at Nethersea', 'Round one: Pruitt', 'Between matches: eight left', 'Quarter-final: Varga', 'Between matches: four left', 'Semi-final: Moss', 'The last morning', 'The final: Billie', 'The winner\u2019s form'];
const RULE = [['Swinging', 'Touch the ball and you have hit it. How you were moving decides the rest. Swing left and it goes left. Swing hard and it goes hard. Barely move and it drops just over the net.'], ['Too much', 'A wild swing at a low ball goes long. Wait for a high one, and then hit it as hard as you like.']];
export const HOW = [['Your bat', 'The bat goes where the mouse goes: left, right, towards the net and back. That is the only control there is.'], ['Serving', 'Pull back, then swing through the ball.'], ...RULE];
export const HOWT = [['Your bat', 'Put a thumb down anywhere. That is your stick, and the bat goes where it goes: left, right, towards the net and back. That is the only control there is.'], ['Serving', 'Pull back, then push through the ball.'], ...RULE];
const fill = d => ({ ...d, body: d.body.replaceAll('{ME}', d.title === 'ENTRY FORM' ? named(S().name) : S().name) }), read = async id => { await alive(ui.doc(fill(DOCS[id]))); const f = S().found; if (!f.includes(id)) { f.push(id); game.store(); } };
function tutor(v, seq) { let at = -1; game.run(() => { if (v.dead || v.tutorDone || !v.live && at >= 0) { ui.tip(null); return !!(v.dead || v.tutorDone); } const k = seq(v); if (k !== at) { at = k; k < 0 || k > 3 ? ui.tip(null) : ui.tip(...(input.touch ? HOWT : HOW)[k]); } return false; }); }
const lesson = n => v => { const s = v.sim, h = v.hits || 0; return s.phase === 'serve' && s.score.server === 0 && h < 3 ? 1 : h < 2 ? 0 : h < 7 ? 2 : h < n ? 3 : 9; };

// ---- matches ----
function view(r, extra = {}) { const R = ROUNDS[r], s = S(), d = s?.flags['lost' + r] || 0; return new MatchView({ round: r, far: R.id, name: s?.name, hooks: R.hooks, gore: game.settings.gore, sim: { opp: eased(R.id, d), games: 3, to: game.settings.to, server: R.server, big: game.settings.big, kind: R.kind, mercy: 2 }, ...extra }); }
async function intro(v, r) {
  const R = ROUNDS[r], F = v.far, [mood, line] = R.intro; v.sim.hold = true; v.manual = true; v.noHand = true; v.hideBall = true; let on = true; game.run(dt => { if (!on || v.dead) return true; F.t += dt; F.set(POSE.stand(F.t), 0.1); F.lookAt(v.eye, 1); return false; }); F.setMood(mood); ui.bars(true); let skip = false; const hold = s => frames(dt => skip || (s -= dt) <= 0), arm = () => { ui.wait = () => { skip = true; }; }; arm(); soft(fade(1, 1.2)); audio.door();
  ui.sub(['This is the hall. There are eight tables, and you are playing on table one.', 'There are four tables left. They have washed the floor, but you can still see the blood.', 'There are only two tables left now.', 'There is one table left. This is the final.'][r], { ms: 4200 });
  if (!skip) shot(v, { from: [[2.6, 2.3, 6], [-2.8, 2.2, 6], [2.2, 2.1, 6], [0, 2.4, 6]][r], to: [[1.4, 1.9, 4.4], [-1.4, 1.9, 4.4], [1.0, 1.8, 4.6], [0, 1.9, 4.2]][r], at: [0, 0.9, -5], s: 4.6, fov: 58 }); await hold(4.4);
  if (r && !skip) { shot(v, { from: [r === 1 ? -3 : -2.6, 2.1, -6.4], to: [r === 1 ? 1.2 : 2.6, 2.1, -6.6], at: [r === 1 ? -3 : -2.4, 1.75, -10.4], at2: [r === 1 ? 2 : 2.4, 1.75, -10.4], s: 5, fov: 40 }); ui.sub(['', 'They have put the dead players in chairs along the stage, as if they were an audience.', 'There are twelve of them up there now.', 'Gerald, Ilona, Thomas, and everybody else. All fourteen of them.'][r], { ms: 4200 }); await hold(4.8); }
  if (!r && !skip) { shot(v, { from: [0.6, 3.1, -1.4], to: [-0.2, 3.1, -3.4], at: [0, 3.7, -9.5], s: 5, fov: 42 }); ui.sub('There\u2019s a window above the stage. Five people are sitting behind the glass, having their dinner.', { ms: 4400 }); await hold(4.8); }
  if (!skip) { shot(v, { from: [0.9, 1.45, 0.9], to: [1.1, 1.42, 0.62], at: [2.0, 1.12, -0.5], s: 3, fov: 34 }); if (r === 0) ui.sub('The steward next to your table is holding a gun. It must be a starting pistol.', { ms: 3000 }); await hold(r ? 1.7 : 3); }
  v.shot = null; v.eye.set(0, 1.43, 2.58); v.look.copy(v.head()); v.focus = { at: () => v.head().add(V3(0, -0.06, 0)), fov: 26, k: 0.001 }; v.cam.fov = 27; ui.wait = null; if (!S().flags['met' + r]) await speak(v, [line]); S().flags['met' + r] = 1; arm(); skip = false;
  v.focus = null; audio.clunk(0.5); soft(ui.card([R.title, S().name + ' V ' + CAST[R.id].name], { size: 30, hold: true, sub: `${R.left} The first to win three games wins the match.` })); await hold(2.8); ui.nocard(); ui.wait = null; ui.bars(false); on = false; v.manual = false; v.noHand = false; v.hideBall = false;
}
const TRACK = ['round1', 'round2', 'round3', 'final'];
// Where you had got to in this match, so that nobody ever has to play a finished game again.
function resume(v, r, cp) {
  const c = v.sim.score, n = cp.games[0] + cp.games[1]; c.games = [...cp.games]; c.total = cp.total; c.first = c.server = (ROUNDS[r].server + n) % 2; v.known = cp.known; v.offers = 0; v.sim.startPoint(); if (r && cp.games[0]) v.crying = true;
  if (r === 0 && v.known) { v.base = 0.34; v.far.setMood('fear'); const K = v.H.sides[1]; K.on = false; K.over = true; K.P[1].root.visible = false; } if (r === 1 && v.known) { const Z = v.H.sides[2]; Z.on = false; Z.over = true; Z.P[1].root.visible = false; v.far.setMood('fear'); } if (r === 2 && v.known) { v.limp = 1; v.sim.opp.speed *= 0.74; v.sim.opp.flub *= 1.15; v.far.setMood('cry'); v.crying = true; } v.board();
}
async function match(r) {
  const R = ROUNDS[r], s = S(); let cp = s.flags.cp?.r === r ? s.flags.cp : null;
  for (let first = !cp; ; first = false) {
    game.fade = 0; const v = view(r); if (cp) resume(v, r, cp); game.show(v, 'match'); if (first) await intro(v, r); else { v.sim.hold = true; soft(fade(1, 0.8)); }
    v.pausable = true; v.play(1); if (r === 0 && !s.flags.taught) tutor(v, q => q.known ? 9 : lesson(12)(q)); if (r || v.known) audio.music(TRACK[r], { fade: 5 }); if (cp) ui.sub(`Games: ${named(s.name)} ${cp.games[0]}, ${R.who} ${cp.games[1]}.`, { ms: 2600 }); else v.ump('Quiet, please. Love all. Play', 'quiet please love all play'); await wait(1.4); v.sim.hold = false;
    let res; for (;;) { await until(() => (v.over || v.gameOver) && !v.busy && !v.leaning && !v.offering || v.down); if (v.down) return bothDown(v);
      const w = (v.over || v.gameOver).w, last = !!v.over, n = last ? 6 : v.sim.score.games[w], k = last ? 2 : n - 1; v.gameOver = null; v.pausable = true; ui.tip(null); if ((v.hits || 0) > 6) s.flags.taught = 1; s.best = Math.max(s.best, v.sim.longest); game.store(); v.ump(last ? 'Game. And match' : 'Game', last ? 'game and match' : 'game'); audio.music(null, { fade: 1.6 }); await wait(1.1);
      if (w === 0) { const P = R.pull[k], bang = last || (!P.never && Math.random() < n / 6), dead = await theirs(v, n, { ...P, bang }); if (dead === 'bang') { res = 'won'; if (!last) { v.ump('Game, match', 'game and match'); } break; } if (R.between) await R.between(v); }
      else { const Y = R.you[k] || { mood: 'numb', before: R.lost }; if (last) doom(); const out = await yours(v, n, { ...Y, bang: last }); if (out === 'bang') { res = 'lost'; break; } }
      cp = s.flags.cp = { r, games: [...v.sim.score.games], total: v.sim.score.total, known: !!v.known }; game.store(); v.play(1); if (r || v.known) audio.music(TRACK[r], { fade: 4 }); audio.beds(v.H.beds, 0.6); v.ump('Play', 'play'); await wait(0.5); v.sim.hold = false; }
    if (res === 'won') { s.flags.known = 1; delete s.flags.cp; await won(v, r); return 'won'; }
    v.pausable = false; s.deaths++; s.flags['lost' + r] = (s.flags['lost' + r] || 0) + 1; game.store(); v.shot = null; ui.lens(0); await wait(0.8); if (s.one && r === 3) { game.show(blank(), 'menu'); await returned(); } await over(`You lost to ${R.who}, and you were shot`);
    const c = await choice(r === 3 ? 'You lost the final, and you were shot. Billie is the champion.' : `You lost the match to ${R.who}, and you were shot. Do you want to try again?`, ['Play the last game again', 'Start the match again', r === 3 ? 'Let the story end here' : 'Stop for now']); if (c === 2) { if (r === 3) { game.show(blank(), 'menu'); await returned(); } throw QUIT; } if (c === 1) { cp = null; delete s.flags.cp; game.store(); }
  }
}
async function won(v, r) {
  await takeAway(v); const nm = ['Pruitt', 'Varga', 'Moss', 'Marsh'][r]; ui.sub('Thank you. Next.', { who: 'Umpire', ms: 2200 }); audio.say('thank you next', { pitch: 82 }); await wait(1.0);
  if (r === 3) { v.sim.hold = true; await wait(1.6); await fade(0, 2); return; }
  shot(v, { from: [-2.6, 1.7, -6.4], to: [-3.4, 1.9, -7.4], at: [-4.35, 3.0, -9.5], s: 3, fov: 40 }); v.foot = `${nm.toUpperCase()} IS OUT`.slice(0, 34); v.H.bk = ''; v.board(); await wait(2.6); await fade(0, 1.4);
}

// ---- the ward ----
async function ward(n) {
  const s = S(), said = {}; let done; const finished = new Promise(r => { done = r; }), at = { cur: null };
  const on = async (t, W) => {
    const k = t.key;
    if (k === 'doc') { await read(t.id); return; }
    if (k === 'talk') { const T = TALK[n][t.id] || [['They don\u2019t want to talk.']], i = said[t.id] = said[t.id] ?? 0; said[t.id]++; if (t.P) { const m = t.P.mood; soft(talk(T[Math.min(i, T.length - 1)])); await until(() => { if (t.P) t.P.talking = ui.busy ? 0.3 : 0; return !ui.busy; }); void m; } if (n === 3 && t.id === 'billie' && i === 0) { await read('yours'); await wait(0.3); await talk(['You: Danny did this.', 'Billie: I kept trying to find a good moment to tell you. There wasn\u2019t one.', (SAID[game.past.said] || SAID[0]).told, 'Billie: Whatever you said to him, that doesn\u2019t make this your fault.']); } if (n === 0 && t.id === 'billie' && !s.flags.knocked) W.knockNow = true; if (W.knockNow) { W.knockNow = false; await on({ key: 'knock' }, W); } return; }
    if (k === 'left') { await talk([LEFT[t.id]]); if (t.id === 'pruitt') audio.sigh?.(0.5); return; }
    if (k === 'tea') { audio.tick(2); await talk([TEA[n]]); return; } if (k === 'window') { await talk([WINDOW[n]]); return; } if (k === 'bed') { await talk(BED[n]); return; }
    if (k === 'draw') { const L = losers(n - 1 < 0 ? 0 : n - 1).filter(x => x !== 'you').map(i => CAST[i].full); await talk(n === 0 ? ['This board shows who plays who. There are sixteen names on it.', `You play Gerald Pruitt first. If you win, you play either Varga or Oyelaran. You can only meet Billie Marsh in the final.`] : [`There are ${[16, 8, 4, 2][n]} players left. ${L.length > 2 ? L.slice(0, 3).join(', ') + (L.length > 3 ? ' and the others' : '') : L.join(' and ')} have been crossed out in red.`, ['', 'Your next match is against Ilona Varga.', 'Your next match is against Thomas Moss.', 'You play Billie in the final.'][n]]); return; }
    if (n === 3 && (k === 'front' || k === 'hall') && !s.found.includes('yours')) { await talk(['Billie: Wait! Please don\u2019t go anywhere until I\u2019ve talked to you.']); await on({ key: 'talk', id: 'billie', P: W.R.people.find(p => p.id === 'billie')?.P }, W); return; }
    if (k === 'front') { if (n < 3) { audio.clunk(0.3); await talk([n ? 'It\u2019s locked. There are scratches all around the handle, where people have tried to get out.' : 'It locked behind you when you came in. The road is under water now, so there\u2019s nowhere to go.']); return; } const c = await choice('Billie has offered to be shot in your place, so they will let you go. If you leave now, you will live, and she will die. This will end the story.', ['Stay', 'Go home, and let Billie die']); if (c === 1) { audio.door(); await fade(0, 1.2); done('walkover'); } return; }
    if (k === 'knock') { if (n === 3) { const c = await choice('Billie wants to play one last friendly game with you, like you used to.', ['Play with her', 'Not now']); if (c) return; } await fade(0, 0.5); done('knock'); return; }
    if (k === 'hall') { if (n === 0 && !s.flags.knocked) { const c = await choice('You haven\u2019t played for years. Billie is at the practice table, just behind you.', ['Practise first', 'Go straight to the match']); if (c === 0) { await fade(0, 0.5); done('knock'); return; } } const c = await choice(['Your first match is against Gerald Pruitt. Are you ready?', 'The quarter-final is against Ilona Varga. Are you ready?', 'The semi-final is against Thomas Moss. Are you ready?', 'You are about to play Billie in the final. Are you ready?'][n], ['Go through to the hall', 'Not yet']); if (c === 0) { audio.door(); await fade(0, 0.9); done('match'); } }
  };
  game.fade = 0; const w = new Ward(n, { name: s.name, found: s.found, on }); if (s.flags.at === n) { w.pos = { x: 1.6, z: 2.4 }; w.yaw = 0.6; } game.show(w, 'walk'); audio.tension(1); audio.music(n === 3 ? 'dawn' : 'ward', { fade: 4, g: 0.8 }); w.lock = true; if (s.flags.at !== n) { await card(['NETHERSEA', 'EIGHT LEFT', 'FOUR LEFT', 'TWO LEFT'][n], { size: 34, ms: 2300, sub: ['Eight o\u2019clock', 'Ten o\u2019clock', 'One in the morning', 'Ten past five'][n] }); } if (BRIEF[n] && s.flags.brief !== n) w.pell(true); await wait(0.1); soft(fade(1, 1.2)); if (BRIEF[n] && s.flags.brief !== n) { await talk(BRIEF[n]); s.flags.brief = n; game.store(); await fade(0, 0.5); w.pell(false); soft(fade(1, 0.8)); } w.lock = false;
  if (s.flags.at !== n) { if (n === 0) { ui.tip('Looking around', input.touch ? 'Drag on the left to walk, and on the right to look around. Tap Look to talk to people and look at things. Somebody is waiting for you at the practice table, at the far end.' : 'WASD to walk, and the mouse to look around. Click the picture to lock the mouse. Press E to talk to people and look at things. Somebody is waiting for you at the practice table, at the far end.'); let tt = 0; game.run(dt => (tt += dt) > 15 || w.bob > 9 || game.view !== w).then(() => { if (game.view === w) ui.tip(null); }); } else ui.sub(['', 'Next door, you can hear them washing the floor.', 'Nobody in here is talking any more.', 'It\u2019s morning, and it has stopped raining.'][n], { ms: 3600 }); } s.flags.at = n; game.store(); at.cur = w; const r = await alive(finished); ui.tip(null); ui.sub(null); return r;
}
// Hitting it to somebody who hits it back.
async function knock(n) {
  const s = S(), H = new WardRoom(n, { name: s.name, knock: true }), v = new MatchView({ H, round: n, far: 'billie', name: s.name, sim: { practice: true, big: game.settings.big, server: 0 } }); if (n) { v.far.stain(0.5); v.bleed(); v.wet = false; } v.far.setMood(n ? 'worry' : 'smile'); game.show(v, 'match'); v.pausable = true; v.base = 0.6; let hits = 0, best = 0, out = false; const L = n === 0 ? { 3: 'That\u2019s it! Just put your bat in front of the ball.', 7: 'Now swing it. If you swing left, the ball goes left.', 12: 'Look at you! You can definitely still play.' } : n === 1 ? { 3: 'I just want to listen to the ball for a bit.', 9: 'This is helping. Thank you.' } : { 4: 'This is just like Tuesdays and Thursdays.', 10: 'You were always better than me. It was so annoying.', 18: 'I wish we could do this all day.' };
  v.h = { event(_, e) { if (e.type === 'hit') { if (e.i === 0) hits++; const n2 = v.sim.strokes; if (n2 > best) { best = n2; } ui.bug([], `${n2} ${n2 === 1 ? 'stroke' : 'strokes'} \u00a0 best ${Math.max(best, s.best)}`, n2 >= 12); if (e.i === 0 && L[hits]) { v.far.talking = 1; ui.sub(L[hits], { who: 'Billie', ms: 2400 }); delete L[hits]; } } if (e.type === 'miss') { v.far.talking = 0.6; if (Math.random() < 0.5) ui.sub(['Sorry, that was my fault.', 'Let\u2019s go again.', 'Your turn.', 'Ooh, that was close!'][Math.random() * 4 | 0], { who: 'Billie', ms: 1300 }); } } }; v.hud = () => {}; soft(fade(1, 0.7)); v.play(1); if (!s.flags.taught) tutor(v, lesson(14));
  ui.quit = () => { out = true; }; ui.foot(input.touch ? 'Tap Pause to stop' : 'Esc to stop'); v.stop = () => { out = true; }; await until(() => out); ui.foot(null); v.tutorDone = true; s.best = Math.max(s.best, best); s.flags.knocked = 1; game.store(); v.play(0); v.focus = { at: () => v.head(), fov: 30, k: 0.02 }; await speak(v, [n === 0 ? 'Billie: You\u2019re good enough to win this. Please, just win, okay?' : n === 1 ? 'Billie: Thank you. My hands have nearly stopped shaking.' : 'Billie: Whatever happens in there, I\u2019m glad we got to play like that again.']); await fade(0, 0.6);
}

const STEPS = [null, 0, 'm0', 1, 'm1', 2, 'm2', 3, 'm3', champion];
export async function run() {
  begin(); try {
    const s0 = S(); if (!game.past.done) { game.stored = s0; game.name = s0.name; await past(v => tutor(v, lesson(12))); s0.flags.taught = 1; }
    for (;;) { const s = S(), st = STEPS[s.chapter]; if (s.chapter > game.reach) game.reach = s.chapter; game.name = s.name; game.stored = s; game.store(); ui.clear(); if (!st && st !== 0) { s.chapter++; continue; }
      if (typeof st === 'function') await st(); else if (typeof st === 'string') await match(+st[1]); else { for (;;) { const r = await ward(st); if (r === 'knock') { await knock(st); continue; } if (r === 'walkover') await walkover(); break; } } s.chapter++; }
  } catch (e) { if (e !== QUIT) { console.error(e); window.__err = e; } } finally { finish(); audio.music(null, { fade: 1.5 }); audio.beds({}, 0.6); ui.quit = null; ui.foot(null); ui.clear(); ui.nocard(); game.screen.u.uFadeC.value.set(0, 0, 0); game.fade = 0; game.rate = 1; }
}
// The same people, before anybody gave anybody a gun.
// Just the ping-pong: people you knew, years before any of it. Whoever isn't playing calls the score.
export const FRIENDS = [
  { id: 'mum', label: 'Mum', calls: 'Dad', hello: 'I haven\u2019t played since before you were born. Be nice.', rally: ['Oh, I got it back!', 'Not so hard!', 'Your dinner\u2019s going to burn.', 'I used to be quite good at this.', 'My knees aren\u2019t what they were.'], won: 'Did I win? I actually won!', lost: 'Well played, love. Now come and eat something.' },
  { id: 'danny', label: 'Danny, your little brother', calls: 'Dad', hello: 'The loser does the washing-up!', rally: ['That was a lucky shot!', 'I\u2019m letting you win, by the way.', 'You\u2019re so annoying!', 'Dad, are you watching?', 'I nearly had that!'], won: 'I won! Have fun with the washing-up, Champ!', lost: 'That wasn\u2019t fair. Play me again.' },
  { id: 'bee', label: 'Bee, your doubles partner at school', calls: 'Danny', hello: 'Is it all right if I serve second?', rally: ['Sorry!', 'Good shot.', 'I nearly missed that one.', 'I\u2019ve been practising.', 'You always go left.'], won: 'Sorry! I didn\u2019t mean to win.', lost: 'You\u2019re really good. Will you be here on Thursday?' },
  { id: 'dad', label: 'Dad', calls: 'Danny', hello: 'Take your time. I\u2019m not going anywhere.', rally: ['Lovely shot!', 'Watch the ball, not me.', 'That\u2019s it. Keep going.', 'Where did you learn that?', 'I felt that one in my back.'], won: 'Bad luck. You nearly had me there.', lost: 'You beat me fair and square. I\u2019m proud of you.' },
];
export async function exhibition(r) {
  const F = FRIENDS[r], school = F.id === 'bee', boy = F.id === 'danny', H = new Home(school ? 'school' : 'garage'), who = CAST[F.id].full; let n = 0, i = 0;
  begin(); try {
    game.save = null; const v = new MatchView({ H, round: 0, far: F.id, name: 'YOU', gore: 0, hooks: { event(_, e) { if (e.type === 'hit' && e.i === 0 && ++n % 14 === 5) v.say(v.far, who, F.rally[i++ % F.rally.length], 1500); } }, sim: { opp: eased(F.id, 0), games: 3, to: game.settings.to, big: game.settings.big, server: 0 } });
    v.far.root.scale.setScalar(boy ? 0.86 : school ? 0.95 : 1); v.far.setMood('smile'); v.noRisk = true; v.base = 0.4; const C = H.person(school ? 'dannycoat' : F.calls.toLowerCase(), school ? 2.3 : 1.95, school ? -1.2 : -0.3, -Math.PI / 2, 'sit', 'smile', { size: F.calls === 'Danny' ? 0.86 : 1, y: 0.03 }); C.as.look = () => v.ball.position; v.ump = text => { v.say(C, F.calls, text[0].toUpperCase() + text.slice(1) + '.', 1500); };
    game.fade = 0; game.show(v, 'match'); v.pausable = true; v.sim.hold = true; v.noHand = true; v.play(0); audio.music('dawn', { fade: 3, g: 0.7 }); soft(fade(1, 0.8)); await wait(0.8); await speak(v, [`${who}: ${F.hello}`], { P: v.far }); v.noHand = false; v.play(1); v.sim.hold = false; if (!game.stored) tutor(v, lesson(12)); v.ump('Love all. Play');
    for (;;) { await until(() => v.over || v.gameOver); if (v.over) break; v.ump('Game'); v.gameOver = null; await wait(1.6); v.sim.hold = false; }
    v.tutorDone = true; const won = !v.over.w; v.far.setMood(won ? 'smile' : 'laugh'); v.noHand = true; v.play(0); await wait(0.6); await speak(v, [`${who}: ${won ? F.lost : F.won}`], { P: v.far }); await card(won ? 'YOU WIN' : CAST[F.id].name + ' WINS', { size: 34, ms: 3200, sub: v.sim.score.games.join(' \u2013 '), wait: true }); await fade(0, 0.8);
  } catch (e) { if (e !== QUIT) throw e; } finally { finish(); ui.clear(); audio.music(null, { fade: 1.5 }); audio.beds({}, 0.5); }
}
export { quit, Title, list };
void clamp; void go;
