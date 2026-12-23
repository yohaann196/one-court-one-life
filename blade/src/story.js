// The running order. One lesson, one night, seven fights, and the last person you would ever want to hurt.
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, until, talk, choice, card, fade, speak, alive, QUIT, begin, finish } from '../../engine/stage.js';
import { View, V3 } from './view.js';
import { sword, mask } from './kit.js';
import { Pool, Room, Club, SCREENS, DECK } from './places.js';
import { HOME } from './cast.js';
import { ENDS, serveLast, dartLast } from './state.js';
import { PAST, BOARD, TIPS, WAKE, DEV, FINN, ROOM, OMAR, LAYLA, NIGHT, SUBS, FINAL, CAFE } from './words.js';
import { S, knows, soft, open, dark, learn, voice, fight, after, lastWords, bridge } from './scenes.js';
import { riposte, feint, salute, touche } from './endings.js';
import { seat } from '../../engine/gfx/watchers.js';
import { taps, far, padlock, drop, clash, stab, cough } from './sounds.js';

export const club = (o = {}) => { const d = dartLast(); return new Club({ news: BOARD.head[{ checkout: 'six', bullseye: 'six', wrongbed: 'seven', bust: 'seven', gameshot: 'seven' }[d] || 'none'], ...o }); };
export class Title {
  constructor() { const v = this.v = new View(new Pool({ night: true }), { masks: false }); this.scene = v.scene; this.cam = v.cam; this.grade = { ...v.grade, vig: 1 }; this.t = 0; const g = this.g = sword(v.env); g.position.set(0.34, DECK + 0.02, 0.9); g.rotation.set(0, 2.7, 0); v.scene.add(g); const m = mask(v.env); m.position.set(-0.2, DECK + 0.13, 0.55); m.rotation.set(-0.5, 0.5, 0); v.scene.add(m); v.shot = c => { const t = this.t; c.position.set(-0.75 + Math.sin(t * 0.12) * 0.12, DECK + 0.62, 2.35); c.lookAt(-0.62 + Math.sin(t * 0.09) * 0.05, DECK + 0.95, -3); c.fov = 50; }; }
  start() { const small = innerWidth < 700 && innerWidth > innerHeight; ui.card(['ONE BLADE,', 'ONE LIFE'], { hold: true, size: small ? 25 : 32, y: 0.2, mid: small ? 0.76 : 0.62, paint: 1.6 }); }
  update(dt, f) { this.t += dt; this.v.update(dt, f); } dispose() { ui.nocard(); this.v.dispose(); }
}
const at = (v, eye, look, fov = 46, o = {}) => { v.pose = { eye: V3(...eye), at: V3(...look), fov, ...o }; if (!o.k) v.snap = true; };

// ---- Thursday ----------------------------------------------------------------------------------------------------
async function past() {
  const v = await open(club(), { masks: false, plastic: true }), P = v.add('Sam', 0, -0.75, 0, { armed: true, look: HOME }); v.far = P; P.pz = 'loose'; P.setMood('smile'); at(v, [0, 1.62, 0.75], [0, 1.5, -0.75], 44); audio.music('dawn', { fade: 3, g: 0.6 }); audio.tension(1);
  await card('THURSDAY', { sub: 'The fencing club, in the church hall', ms: 3000, wait: true }); await fade(1, 1.2); v.turn = true; await speak(v, PAST.hello); v.turn = false;
  if (await choice('Sam is holding out a plastic sword for you.', PAST.ask)) { await fade(0, 0.3); at(v, [2.0, 1.62, 3.05], [2.05, 1.62, 4.37], 42); await fade(1, 0.3); await talk([BOARD.pub[dartLast()] || BOARD.pub.none, BOARD.owner, BOARD.lorna]); await fade(0, 0.3); at(v, [0, 1.62, 0.75], [0, 1.5, -0.75], 44); P.setMood('worry'); await fade(1, 0.3); v.turn = true; await speak(v, PAST.girls); v.turn = false; }
  P.setMood('smile'); v.turn = true; await speak(v, PAST.taps.slice(0, 2)); v.turn = false; at(v, [0, 1.62, 0.75], [0, 1.35, -0.75], 54, { k: 4 }); P.pz = 'fence'; await wait(0.5); taps(1); await wait(0.9); await speak(v, PAST.taps[2]);
  // three goes at each half of it
  v.mine.visible = true; v.pose = null; await speak(v, PAST.one); const tip = k => ui.tip(TIPS[k][0], TIPS[k][input.touch && TIPS[k][2] ? 2 : 1]); tip('move'); await wait(3.4); tip('block'); let first = true, n = 0;
  const lesson = foe => v.duel(foe, { safe: true, steps: 1, on(e, b) {
    const stop = (lines, then) => { b.hold = true; (async () => { await speak(v, lines); then(); b.hold = false; })().catch(() => {}); };
    if (e.type === 'block' && first) { first = false; P.setMood('laugh'); stop(PAST.two, () => { tip('strike'); P.setMood('smile'); b.go('open', 5); b.armed = false; }); } else if (e.type === 'push') { P.setMood('laugh'); stop(PAST.three, () => { P.setMood('smile'); tip('edge'); }); } else if (e.type === 'hit' && n++ < 3) ui.sub(['Too slow! Try again.', 'Look for the red ring.', 'Nearly!'][n - 1], { who: 'Sam', ms: 1600 }); else if (e.type === 'closed' && !first) tip('strike');
  } });
  await alive(lesson('Sam0')); ui.tip(null); await wait(0.5); v.lock = null; v.thrust = 0; P.pz = 'struck'; P.setMood('shut'); await wait(0.4); v.mine.visible = false; at(v, [0, 1.5, 0.85], [0, 1.1, -0.75], 50, { k: 4 }); v.let_go(P); await speak(v, PAST.dies[0]); P.pz = 'kneel'; audio.thud(0, 0.7); await wait(0.9); await speak(v, PAST.dies[1]); P.setMood('laugh'); P.pz = 'stand'; at(v, [0, 1.62, 0.75], [0, 1.5, -0.75], 44, { k: 4 }); await wait(0.5); await speak(v, PAST.dies[2]); P.dropped = false; P.pz = 'trick'; v.pose = { ...v.pose, at: V3(0.15, 1.35, -0.75), fov: 50 }; await speak(v, PAST.dies[3]); learn('trick');
  P.pz = 'fence'; v.pose = null; v.mine.visible = true; P.setMood('grit'); await wait(0.6); taps(1); ui.sub('Ready when you are.', { who: 'Sam', ms: 1500 }); await wait(1.7); ui.tip(null); const pace = await alive(v.duel('Sam1', { steps: 2, on(e) { if (e.type === 'push') P.setMood('laugh'); } })); await wait(0.6); v.lock = null; v.thrust = 0; v.mine.visible = false; P.pz = 'loose'; P.setMood('laugh'); P.at(0, -0.75, 0); v.me.want = v.me.z = 0.75; at(v, [0, 1.62, 0.75], [0, 1.5, -0.75], 42, { k: 5 }); await speak(v, pace ? PAST.lost : PAST.won);
  P.setMood('smile'); v.let_go(P); P.pz = 'open'; v.turn = true; await speak(v, PAST.last); v.turn = false; P.speed = 0.7; soft(v.walk(P, 0, 0.1, 0)); await wait(0.9); P.path = null; P.pz = 'open'; at(v, [0, 1.62, 0.75], [0, 1.6, 0.1], 38, { k: 4 }); const k = await choice('', PAST.love); await speak(v, PAST.loved[k]); await speak(v, PAST.after[0]); await fade(0, 1.6); audio.music(null, { fade: 1.6 }); await dark([PAST.after[1]]); audio.panic(3); audio.thud(0, 1.2); await dark([PAST.after[2]]); await dark([PAST.after[3]]); await wait(0.6);
}

// ---- in the changing room -----------------------------------------------------------------------------------------
const SEAT = { Grace: [-1.3, -1.35, 0.55], Omar: [0.35, -2.35, 0.1], Finn: [1.75, -1.15, -0.55] }, WIDE = { eye: V3(0, 1.6, 2.7), at: V3(0, 1.35, -1.6), fov: 62 };
async function changing(who, o = {}) { const v = await open(new Room(o), {}); for (const id of who) { const [x, z, r] = SEAT[id], P = v.add(id, x, z, r); P.setMood('worry'); } v.pose = WIDE; v.snap = true; return v; }
async function near(v, id) {
  await fade(0, 0.26); v.turn = false; const T = v.place; if (id === 'screen') { const m = T.tv[SCREENS.indexOf('Sam')].position; at(v, [m.x + 0.05, 1.86, m.z + 0.95], [m.x, 2.0, m.z], 46); } else if (id === 'board') at(v, [1.5, 1.6, 2.35], [1.6, 1.55, 3.37], 46); else if (id === 'wall') at(v, [-0.9, 1.5, 2.75], [-1.3, 1.5, 3.4], 52); else if (id === 'card') at(v, [2.2, 0.75, 1.72], [2.2, 0, 1.48], 34); else { const P = v.cast[id], r = P.root.rotation.y, p = P.root.position; P.gaze = V3(p.x + Math.sin(r) * 0.98, 1.6, p.z + Math.cos(r) * 0.98); v.pose = { eye: P.gaze.clone(), at: v.head(P), fov: 40 }; v.snap = true; } await fade(1, 0.26);
}
const CLOSE = [[0.1, 1.6, 0.35], [0.1, 1.4, -2.2], 58];
const back = async v => { await fade(0, 0.26); v.turn = false; for (const id in v.cast) v.cast[id].gaze = null; v.pose = WIDE; v.snap = true; await fade(1, 0.26); };
const leave = async (v, id) => { const P = v.cast[id]; v.turn = false; v.pose = { ...WIDE, at: V3(1.0, 1.3, -0.2), k: 3 }; P.speed = 1.15; await alive(v.walk(P, 2.35, 1.5, Math.PI / 2)); audio.door(); await fade(0, 0.7); P.root.visible = false; await wait(0.4); };

// Up at the caf\u00e9. who: which of them to look at
const upstairs = (v, who, k, fov = 15) => { const x = who ? seat(who) : 0; at(v, [x * 0.35, DECK + 2.1, 0.4], [x, 5.28, -7.9], fov, k ? { k } : {}); };
async function first() {
  const make = bridge('Dev'); let v; if (!S().cp) {
    await dark(PAST.chair); v = await changing(['Grace', 'Omar', 'Finn']); for (const n of ['Grace', 'Omar', 'Finn']) v.cast[n].gaze = V3(0, 0.6, 1.4); at(v, [0, 0.35, 1.7], [0.1, 1.3, -1.6], 54); audio.music('ward', { fade: 4, g: 0.7 }); audio.tension(0.5); ui.lids(true); game.fade = 1; await wait(0.9); ui.lids(false); await wait(1.2); await talk(WAKE.floor); v.pose = { ...WIDE, k: 1.4 }; for (const n of ['Grace', 'Omar', 'Finn']) v.cast[n].gaze = null; await wait(1.6); await fade(0, 0.3); at(v, ...CLOSE); await fade(1, 0.3); v.turn = true; await speak(v, WAKE.hello); v.turn = false;
    at(v, [0, 1.75, -0.9], [0, 2.0, -3.3], 62, { k: 2 }); await wait(1); await talk(WAKE.screens[0]); await near(v, 'screen'); await talk(WAKE.screens.slice(1)); await back(v); for (const n of ['Grace', 'Omar', 'Finn']) v.cast[n].setMood('fear'); await voice(v, WAKE.rules); at(v, ...CLOSE); v.turn = true; await speak(v, WAKE.one); v.turn = false; await fade(0, 1);
    if (!game.seen) await alive(ui.menu('Before you start', [`This story has <b>${ENDS.length} different endings</b>.`, 'Which one you get depends on what you do <b>just before the last fight</b>. The game will tell you clearly when you are making that choice, and what each choice means.', 'Between fights, <b>talk to people</b>. One of the endings needs something that you can only find out from them. Everything you find out is kept in the Pause menu.', 'If you lose a fight, you only have to play that fight again. You will never have to replay the whole game to see another ending.'], ['Start'], { panel: true })); game.seen = true; S().cp = 'fight'; game.store();
  }
  v = await make(); v.far.at(0, -1.6, 0, DECK); at(v, [0.5, DECK + 1.75, 2.0], [0, DECK + 1.0, -2.2], 58); await card('NUMBER ONE', { sub: 'against Number Five', ms: 2200, wait: true }); await fade(1, 1); await wait(0.6); at(v, [0.55, DECK + 1.7, 1.2], [0, 5.2, -7.9], 34, { k: 1.4 }); await wait(1.2); await talk(CAFE.first); v.far.at(0, -0.75, 0, DECK); v.pose = null; await wait(0.7); v.far.pz = 'bow'; await wait(0.5); ui.sub(DEV.bow, { ms: 2800 }); await wait(1.4); v.far.pz = 'fence'; await wait(1.2);
  v = await fight(v, 'Dev', make, { music: 'round1', name: 'Number Five', tips: true }); await after(v); await speak(v, DEV.end); const k = await choice('He is waiting for you to answer.', DEV.ask); await lastWords(v, 'Dev', DEV.cut[k]); await fade(0, 0.3); const seen = { ...v.pose }; v.place.cafe.shock(); upstairs(v, 'hugo', 0, 18); await fade(1, 0.3); await wait(0.4); await talk(CAFE.dev[0]); upstairs(v, 'marlow', 3); await talk(CAFE.dev[1]); await fade(0, 0.3); v.pose = seen; v.snap = true; await fade(1, 0.3); await talk(DEV.photo[0]); await talk('Somebody has written on the back of it. \u201cYou are fighting for Grace.\u201d'); learn('photo'); await talk(DEV.photo[1]); await fade(0, 1.2); ui.bars(false);
}
// Through the window in the door, at the people upstairs
async function peek(v) {
  const C = v.place.cafe, look = (who, k) => at(v, [who ? seat(who) : 0, 30.05, who ? -14.6 : -12.6], [who ? seat(who) : 0, 29.95, -20], who ? 30 : 58, k ? { k } : {}), who = [null, 'ashby', 'hale', 'pen', 'quill', 'phone']; await fade(0, 0.26); v.place.looking = true; v.turn = false; look(); $pane(true); try { await fade(1, 0.3); for (let i = 0; i < who.length; i++) { if (i) look(who[i], 3); await talk(CAFE.look[i]); } await fade(0, 0.3); } finally { $pane(false); v.place.looking = false; } void C;
  at(v, ...CLOSE); await fade(1, 0.3); v.turn = true; await speak(v, CAFE.say); await back(v);
}
async function room() {
  let v = await changing(['Grace', 'Omar', 'Finn']); audio.music('ward', { fade: 4, g: 0.7 }); audio.tension(0.6); await card('SEVEN LEFT', { ms: 2000, wait: true }); await fade(1, 0.9); v.turn = false; at(v, ...CLOSE); v.turn = true; await voice(v, FINN.back.slice(0, 4)); await speak(v, FINN.back.slice(4)); v.turn = false; at(v, WIDE.eye.toArray(), WIDE.at.toArray(), WIDE.fov, { k: 2 }); await leave(v, 'Finn');
  v.pose = WIDE; v.snap = true; await fade(1, 0.7); await wait(0.6); taps(0.55, -0.4); await wait(0.9); await talk(FINN.tap); far(9); await wait(2.4); audio.scream(330, { dist: 0.75, pan: -0.4 }); await wait(1.3); for (const n of ['Grace', 'Omar']) v.cast[n].setMood('cry'); at(v, ...CLOSE); v.turn = true; await voice(v, FINN.lost); v.turn = false;
  const left = new Set(['window', 'Grace', 'Omar', 'screen', 'board']); let told = false; for (;;) {
    const O = [...left], k = O[await choice(left.size ? 'You have a few minutes.' : 'You have talked to everybody.', [...O.map(o => ROOM[o].label), ROOM.wait])]; if (!k) { if (left.has('Omar') && await choice('You haven\u2019t talked to Omar yet.', ['Go back', ROOM.wait]) === 0) continue; break; } left.delete(k); if (k === 'window') { await peek(v); continue; } await near(v, k); const R = ROOM[k]; if (R.plain) { if (k === 'screen') soft(wait(2.2).then(cough)); await talk(R.plain); } else { v.turn = true; await speak(v, R.lines); if (R.clue) learn(R.clue); }
    if (k === 'Grace') { const a = await choice('Grace is waiting for you to say something.', R.ask); told = a === 0; S().told = a; if (a === 0) { v.cast.Grace.setMood('scream'); await speak(v, R.truth); v.turn = false; await fade(0, 0.25); const m = v.place.tv[1].position; at(v, [m.x + 0.05, 1.86, m.z + 0.95], [m.x, 2.0, m.z], 46); await fade(1, 0.25); await talk(R.truth2); learn('alive'); } else if (a === 1) { v.cast.Grace.setMood('smile'); await speak(v, R.joke); await talk(R.joke2); } else await speak(v, R.quiet); v.cast.Grace.setMood('worry'); } await back(v);
  }
  ui.tip(null); at(v, ...CLOSE); v.turn = true; await voice(v, told ? ROOM.told : ROOM.untold); await leave(v, 'Grace'); v.pose = WIDE; v.snap = true; await fade(1, 0.6); far(8); await wait(2.6); audio.scream(520, { dist: 0.75, pan: -0.4 }); await wait(1.2); v.cast.Omar.setMood('shut'); at(v, ...CLOSE); v.turn = true; await voice(v, ROOM.lost); await leave(v, 'Omar');
}
async function second() {
  const make = bridge('Layla', { bodies: ['Dev', 'Finn', 'Grace', 'Luke'], near: ['Omar'] }); let v; if (!S().cp) {
    v = await changing(['Omar']); audio.music('ward', { fade: 4, g: 0.7 }); audio.tension(0.7); const O = v.cast.Omar; O.stain(1.2); O.bloody = 0; O.setMood('numb'); await card('FOUR LEFT', { ms: 2000, wait: true }); await fade(1, 0.9); await near(v, 'Omar'); v.turn = true; await speak(v, OMAR.back.slice(0, 2)); await speak(v, OMAR.back[2]); await talk('\u201cYou are fighting for Finn.\u201d'); await speak(v, OMAR.know); O.setMood('worry'); learn('pairs');
    const A = new Map([['clip', OMAR.ask.clip], ['plan', OMAR.ask.plan]]); for (;;) { const K = [...A.keys(), 'wait'], k = K[await choice('Omar is thinking.', K.map(q => q === 'wait' ? OMAR.ask.wait : A.get(q)))]; if (k === 'wait') { if (A.has('clip') && await choice(OMAR.sure, ['Go back', OMAR.ask.wait]) === 0) continue; break; } A.delete(k); v.turn = true; if (k === 'plan') await speak(v, OMAR.plan); else { await speak(v, OMAR.clip.slice(0, 6)); padlock(); await voice(v, OMAR.clip.slice(6)); learn('clip'); A.set('done', 1); break; } }
    v.turn = true; if (!A.has('done')) await voice(v, OMAR.noclip); await speak(v, OMAR.go); await leave(v, 'Omar'); await watch(); S().cp = 'fight'; game.store();
  }
  v = await make(); const P = v.far; P.setMood('cry'); at(v, [0.4, DECK + 1.7, 1.9], [0, DECK + 1.1, -1], 52); await card('NUMBER ONE', { sub: 'against Number Six', ms: 2000, wait: true }); await fade(1, 0.8); await talk(LAYLA.guard); v.pose = null; P.pz = 'fence'; v = await fight(v, 'Layla', make, { music: 'round3', name: 'Layla', known: true }); await after(v); await speak(v, LAYLA.end); const k = await choice('Layla is looking at you.', LAYLA.ask); await lastWords(v, 'Layla', LAYLA.cut[k]); await talk(LAYLA.after); await fade(0, 1.4); ui.bars(false);
}
// Through the little window in the door
async function watch() {
  const v = await open(new Pool({ bodies: ['Dev', 'Finn', 'Grace', 'Luke'] }), { foe: 'Layla' }), L = v.far, O = v.add('Omar', 0, 0.75, Math.PI, { armed: true }); $pane(true); v.mine.visible = false; O.pz = 'fence'; L.pz = 'fence'; O.stain(1.2); L.gaze = V3(0, DECK + 1.5, 0.8); O.gaze = V3(0, DECK + 1.5, -0.8); audio.music('round2', { fade: 1, g: 0.35 }); at(v, [-1.75, DECK + 1.62, 3.6], [0, DECK + 1.0, -0.1], 34);
  try {
    await fade(1, 0.6); await talk(LAYLA.watch); const swap = [[0.15, 1], [0.7, -1], [1.25, 1]]; for (const [d] of swap) { void d; clash(0, 0.6); v.spark(V3(0, DECK + 1.3, 0)); L.root.position.z += 0.12; await wait(0.5); L.root.position.z -= 0.12; await wait(0.2); } at(v, [-1.3, DECK + 1.2, 2.7], [0.05, DECK + 0.12, -0.7], 22, { k: 2.4 }); await wait(0.9); await talk(LAYLA.shoes[0]); at(v, [-1.75, DECK + 1.62, 3.6], [0, DECK + 1.0, -0.1], 30, { k: 3 }); await wait(0.4); v.let_go(O, 0.9); drop(); O.pz = 'open'; await talk(LAYLA.shoes[1]); await wait(0.3);
    L.speed = 2.6; L.root.position.z = -0.35; v.me.dir = 1; const g = L.sword; void g; stab(); audio.splat(0, 1); const c = v.chest(O); v.gore.burst(c, { x: 0, y: 0.1, z: 1 }, 130, 3.6, 0.5); v.gore.burst(c, { x: -0.3, y: 0.2, z: -0.6 }, 60, 2, 0.5); v.gore.jet(() => v.chest(O), 2.6, { x: -0.7, y: 0.3, z: -0.1 }); O.stain(1.6, 0); O.pz = 'struck'; await wait(1.5); O.pz = 'hurt'; await wait(0.9); audio.music(null, { fade: 1 }); padlock(); v.unmask(O); O.bloody = 0.1; O.setMood('smile'); L.gaze = v.head(O); O.gaze = V3(0, DECK + 1.6, -0.35); await wait(0.5); $pane(false); document.getElementById('mesh').hidden = true; at(v, [-1.35, DECK + 1.12, -0.55], [0.12, DECK + 1.02, 0.62], 44); await wait(1.7); L.pz = 'cover'; v.let_go(L, -0.6); L.setMood('scream'); await speak(v, LAYLA.dad[0]); v.die(O, 'back'); await wait(1); at(v, [-1.6, DECK + 1.25, 1.0], [0, DECK + 0.75, 0.0], 46, { k: 2 }); L.pz = 'kneel'; await speak(v, LAYLA.dad[1]); audio.sob(250); await wait(0.8); await fade(0, 0.3); v.place.cafe.shock(); upstairs(v, 'ashby'); await fade(1, 0.3); await wait(0.7); await talk(CAFE.omar[0]); await until(() => v.place.cafe.hurt > 5.2); await talk(CAFE.omar[1]); await voice(v, LAYLA.call); await fade(0, 1);
  } finally { $pane(false); }
}
const $pane = on => { document.getElementById('pane').hidden = !on; document.getElementById('mesh').hidden = on; };

// ---- the last night -----------------------------------------------------------------------------------------------
async function night() {
  let v = await changing([], { night: true }); audio.music('ward', { fade: 4, g: 0.6 }); audio.tension(0.9); await card('TWO LEFT', { ms: 2200, wait: true }); await fade(1, 1); await voice(v, NIGHT.brief); await talk(NIGHT.alone); const left = new Set(['wall', 'screen', 'card', ...(knows('clip') ? ['clip'] : [])]);
  for (;;) {
    const O = [...left], k = O[await choice(left.size ? 'You can\u2019t sleep.' : 'There\u2019s nothing else to do.', [...O.map(o => NIGHT[o].label), NIGHT.sleep])]; if (!k) { if (left.has('wall') && await choice('You can hear somebody moving, on the other side of the wall.', ['Go back', NIGHT.sleep]) === 0) continue; break; } left.delete(k); if (k !== 'clip') await near(v, k); const L = NIGHT[k].plain;
    if (k === 'wall') { for (let i = 0; i < 5; i++) { audio.step('wood', 0.35, -0.5); await wait(0.24); } await talk(L[0]); taps(0.7, -0.4); await wait(0.9); await talk(L[1]); audio.sub(0.6); await talk(L[2]); learn('sam'); audio.clunk(0.7); await wait(0.3); audio.clunk(0.7); await talk(L[3]); audio.door(); await speak(v, L[4]); await talk(L[5]); }
    else if (k === 'card') { audio.paper(); await talk(L); await alive(ui.doc(SUBS[{ let: 'stopped', none: 'none' }[serveLast()] || 'going'])); } else if (k === 'clip') { await talk(L[0].replace(' It clicks open.', '')); padlock(); await talk('It clicks open.'); await wait(0.3); padlock(); await talk(L[1]); } else { soft(wait(1.4).then(cough)); await talk(L); if (k === 'screen') learn('loop'); } if (k !== 'clip') await back(v);
  }
  ui.tip(null); await fade(0, 0.8); await dark(NIGHT.win);
}

// ---- the last fight -----------------------------------------------------------------------------------------------
async function last() {
  const all = { bodies: ['Dev', 'Finn', 'Grace', 'Luke'], near: ['Omar', 'Layla'], crowd: true }, make = bridge('Sam', all); let v = await make(); const P = v.far; if (S().cp !== 'win') {
    P.at(0, -1.7, 0, DECK); at(v, [0.6, DECK + 1.75, 2.0], [0, 5.0, -7.9], 44); audio.music('dawn', { fade: 3, g: 0.35 }); audio.tension(0.6); await card('SATURDAY', { sub: 'Midday', ms: 2600, wait: true }); await fade(1, 1.2); ui.bars(true); await talk(FINAL.start[0]); v.place.cafe.wave = true; upstairs(v, 'ashby', 2, 17); await wait(0.5); await talk(FINAL.start[1]); v.place.cafe.wave = false; at(v, [0, DECK + 1.62, 1.1], [0, DECK + 1.15, -1.0], 42, { k: 1.8 }); P.speed = 0.8; soft(v.walk(P, 0, -0.75, 0)); await wait(1.6); P.pz = 'loose'; await talk(FINAL.start[2]); taps(1); P.pz = 'fence'; await wait(0.8); await talk(FINAL.tap);
    for (;;) { const O = [[knows('clip') ? FINAL.mask : FINAL.nomask, riposte], [FINAL.tapback, feint], [FINAL.lose, salute], [FINAL.win, null]], k = O[await choice(FINAL.prompt, O.map(o => o[0]))]; if (k[1] === riposte && !knows('clip')) { await talk(['You pull at the mask, but the padlock holds.', 'Omar could have shown you how to open it. To see this ending, go back to the chapter called \u201cThe second fight\u201d, and ask him.']); continue; } if (k[1]) return k[1](v, make); break; }
    S().cp = 'win'; game.store(); ui.bars(false); v.pose = null; await wait(0.6);
  } else { P.pz = 'fence'; v.pose = null; v.snap = true; await fade(1, 0.7); }
  v = await fight(v, 'Sam', make, { music: 'final', name: 'Sam', known: true }); return touche(v);
}

const STEPS = [past, first, room, second, night, last];
export async function run() {
  begin(); try {
    for (;;) { const s = S(); if (s.chapter > game.reach) game.reach = s.chapter; game.stored = s; game.store(); ui.clear(); await STEPS[s.chapter](); s.chapter++; s.cp = null; s.ease = 0; }
  } catch (e) { if (e !== QUIT) { console.error(e); window.__err = e; } } finally { finish(); audio.music(null, { fade: 1.5 }); audio.beds({}, 0.6); ui.quit = null; ui.foot(null); ui.clear(); game.fade = 0; game.rate = 1; game.paused = false; }
}
// Plastic swords, in the church hall. Nobody gets hurt.
export async function friendly(pace) {
  begin(); try {
    for (;;) { const v = await open(club(), { masks: false, plastic: true }), P = v.far = v.add('Sam', 0, -0.75, 0, { armed: true, look: HOME }); P.setMood('smile'); P.pz = 'fence'; audio.music('dawn', { fade: 3, g: 0.6 }); audio.tension(1); v.mine.visible = true; await fade(1, 0.8); taps(1); ui.sub('Ready when you are.', { who: 'Sam', ms: 1600 }); await wait(1.8); const w = await alive(v.duel(pace, { on(e) { P.setMood(e.type === 'push' ? 'laugh' : 'smile'); } })); await wait(0.7); P.setMood('laugh'); await card(w ? 'SAM WINS' : 'YOU WIN', { size: 34, ms: 2600, wait: true }); await fade(0, 0.6); if (await alive(ui.menu(w ? 'Sam wins' : 'You win', [], ['Play again', 'Back to the title'], { panel: true }))) break; }
  } catch (e) { if (e !== QUIT) throw e; } finally { finish(); ui.clear(); audio.music(null, { fade: 1.5 }); audio.beds({}, 0.5); game.paused = false; game.rate = 1; }
}
