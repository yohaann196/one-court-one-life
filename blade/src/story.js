// The running order. One lesson, one night, seven fights, and the last person you would ever want to hurt.
import { LATER } from '../../engine/order.js';
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, until, talk, choice, card, fade, speak, alive, QUIT, begin, finish } from '../../engine/stage.js';
import { View, V3 } from './view.js';
import { sword, mask } from './kit.js';
import { Pool, Room, Club, Upstairs, SCREENS, DECK } from './places.js';
import { HOME } from './cast.js';
import { ENDS, serveLast, dartLast } from './state.js';
import { PAST, BOARD, TIPS, WAKE, DEV, FINN, ROOM, OMAR, LAYLA, NIGHT, SUBS, FINAL, CAFE } from './words.js';
import { S, knows, soft, open, dark, learn, voice, fight, after, lastWords, bridge, unlock } from './scenes.js';
import { TIP, FIRST, LOCKERS, SHOWERS, WAITING, QUEST, WALK, SNEAK, UPSTAIRS } from './explore.js';
import { prowl, visit } from './guard.js';
import { tour, sit } from '../../engine/tour.js';
import { riposte, feint, salute, touche } from './endings.js';
import { seat } from '../../engine/gfx/watchers.js';
import { taps, far, padlock, drop, clash, stab, cough, creak } from './sounds.js';
import { one, note } from '../../engine/onelife.js';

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
// A chapter is made of parts. If you stop in the middle, you start again at the part that you had got to
async function parts(...L) { const s = S(); if (s.cp && !s.at) s.at = 'fight'; for (let i = Math.max(0, L.findIndex(p => p[0] === s.at)); i < L.length; i++) { s.at = L[i][0]; game.store(); await L[i][1](); } s.at = ''; }
const seen = k => S().did.includes(k), HOWTO = () => [TIP[0], input.touch ? TIP[2] : TIP[1]], DOOR = [3.06, 1.2, 1.5], look = (W, at, o = {}) => ({ label: W.label, at, do: W.lines, ...o });
const hint = (v, [t, b], s = 11) => { ui.tip(t, b); game.wait(s).then(() => { if (game.view === v && !game.tipping) ui.tip(null); }); };
const walk = (v, id, o, T) => tour(v, { id, x: 0, z: 1.9, fast: [2.2, 3.5], solids: v.place.walls(), ...o }, T);
// What is always there: three lockers, the noticeboard, and the showers next door
const around = v => ({ 'r:lost': look(LOCKERS.lost, [-2.6, 1.4, -1.06], { r: 1.9 }), 'r:ted': look(LOCKERS.ted, [-2.6, 1.4, -0.44], { r: 1.9 }), 'r:keys': look(LOCKERS.keys, [-2.6, 1.4, -1.68], { r: 1.9 }), 'r:board': { label: ROOM.board.label, at: [1.6, 1.55, 3.37], r: 2.2, do: ROOM.board.plain }, 'r:mirror': look(SHOWERS.mirror, [1.68, 1.5, 4.9], { r: 2, look: { fov: 40 } }), 'r:window': look(SHOWERS.window, [-3.05, 1.65, 4.8], { r: 2 }), 'r:pipe': look(SHOWERS.pipe, [-3.0, 1.4, 6.0], { r: 1.8 }), 'r:bin': look(SHOWERS.bin, [0.9, 0.85, 3.98], { r: 1.9 }), 'r:tap': { ...look(SHOWERS.tap, [-0.1, 1.15, 7.12], { r: 1.8 }), do: async () => { creak(); audio.clunk(0.7); await talk(SHOWERS.tap.lines); } }, ...(v.place.clip.visible ? { 'r:drain': { label: SHOWERS.drain.label, at: [-1.3, 0.05, 6.35], r: 2, my: 0.4, do: SHOWERS.drain.before } } : {}) });
// Do something with the camera, and then go back to where you were standing
async function aside(v, fn) { const W = v.feet; await fade(0, 0.26); sit(v); try { await fn(); } finally { v.pose = null; } await fade(0, 0.26); v.feet = W; soft(fade(1, 0.35)); }
// Broom handles. Nobody can get hurt
async function practise(v, id, w, steps) {
  const P = v.cast[id], r = P.root, was = [r.position.x, r.position.z, P.ry0 ?? r.rotation.y]; await speak(v, w.lines); await aside(v, async () => {
    v.far = P; P.at(0, -0.75, 0); P.gaze = null; P.sword = sword(v.env, { plastic: true, pole: true, col: 0x8a6238 }); P.dropped = false; v.scene.add(P.sword); P.pz = 'fence'; P.setMood('grit'); v.me.z = v.me.want = 0.75; v.pose = null; v.snap = true; v.mine.visible = true; ui.tip(...w.tip); await fade(1, 0.3); await speak(v, w.go); let first = true; await alive(v.duel(id, { safe: true, steps, on(e, b) { if (e.type === 'block' && first && w.block) { first = false; P.setMood('smile'); b.hold = true; speak(v, w.block).then(() => { b.go('open', 4); b.armed = false; b.hold = false; }).catch(() => {}); } else if (e.type === 'push') P.setMood('smile'); } }));
    ui.tip(null); await wait(0.5); await fade(0, 0.3); v.lock = null; v.thrust = 0; v.mine.visible = false; P.sword.removeFromParent(); P.sword = null; P.flung = null; P.goal = null; P.pz = 'stand'; P.at(...was); P.setMood('worry'); v.far = null;
  }); await speak(v, w.done);
}
// The walk from your door to the edge of the pool
async function approach(o, things, cafe, { x = -2.2 } = {}) {
  const v = await open(new Pool(o), {}), G = v.add('Guard', -3.7, 6.9, 2.6), look2 = (W, at, r = 9) => look(W, at, { r }); G.pz = 'guard'; audio.music('ward', { fade: 3, g: 0.5 }); audio.tension(0.5); const go = tour(v, { id: 'o:', x, z: 7.1, y: DECK, fast: [2, 3], solids: v.place.solids }, { [cafe.key]: { label: WALK.cafe, at: [0, 5.3, -7.9], r: 17, my: 6.5, look: { fov: 22, k: 3 }, do: () => cafe.do(v) }, guard: { P: 'Guard', ...WALK.guard, do: WALK.guard.lines }, 'red': look2(WALK.red, [-2.2, 3.3, -7.95], 16), 'deep': look2(WALK.deep, [5.2, 0.2, 0.6], 9), ...things(look2, v), cross: { label: WALK.cross, at: [0, DECK + 0.8, 3.5], r: 2.2, quiet: true, keep: true, do: () => true } });
  soft(fade(1, 1)); hint(v, WALK.goal, 7); await go; ui.tip(null); audio.step('wood', 1); await fade(0, 0.6); sit(v);
}
const CLOSE = [[0.1, 1.6, 0.35], [0.1, 1.4, -2.2], 58];
const leave = async (v, id) => { const P = v.cast[id]; v.turn = false; v.pose = { ...WIDE, at: V3(1.0, 1.3, -0.2), k: 3 }; P.speed = 1.15; await alive(v.walk(P, 2.35, 1.5, Math.PI / 2)); audio.door(); await fade(0, 0.7); P.root.visible = false; await wait(0.4); };

// Up at the caf\u00e9. who: which of them to look at
const upstairs = (v, who, k, fov = 15) => { const x = who ? seat(who) : 0; at(v, [x * 0.35, DECK + 2.1, 0.4], [x, 5.28, -7.9], fov, k ? { k } : {}); };
async function first() { await parts(['', wake], ['walk', () => approach({}, () => ({}), { key: 'cafe', do: () => talk(CAFE.first) })], ['fight', dev]); }
async function wake() {
    await dark(PAST.chair); const v = await changing(['Grace', 'Omar', 'Finn']); for (const n of ['Grace', 'Omar', 'Finn']) v.cast[n].gaze = V3(0, 0.6, 1.4); at(v, [0, 0.35, 1.7], [0.1, 1.3, -1.6], 54); audio.music('ward', { fade: 4, g: 0.7 }); audio.tension(0.5); ui.lids(true); game.fade = 1; await wait(0.9); ui.lids(false); await wait(1.2); await talk(WAKE.floor); v.pose = { ...WIDE, k: 1.4 }; for (const n of ['Grace', 'Omar', 'Finn']) v.cast[n].gaze = null; await wait(1.6); await fade(0, 0.3); at(v, ...CLOSE); await fade(1, 0.3); v.turn = true; await speak(v, WAKE.hello); v.turn = false;
    sit(v); const chat = (k, o = {}) => ({ P: k, ...FIRST[k], do: FIRST[k].lines, ...o }), tv = v.place.tv[0].position, T = { Grace: chat('Grace'), Omar: chat('Omar'), Finn: chat('Finn'), ...around(v) }; const go = walk(v, 'a:', {}, { ...T, screen: { label: FIRST.screens, at: [tv.x, 1.95, tv.z], r: 2.6, look: { fov: 40 }, do: async () => { await talk(WAKE.screens); return true; } }, door: { label: FIRST.door, at: DOOR, r: 1.9, quiet: true, keep: true, do: FIRST.shut } }); hint(v, HOWTO(), 14); await go;
    ui.tip(null); await fade(0, 0.3); sit(v); at(v, ...CLOSE); await fade(1, 0.3); for (const n of ['Grace', 'Omar', 'Finn']) v.cast[n].setMood('fear'); await voice(v, WAKE.rules); v.turn = true; await speak(v, WAKE.one); v.turn = false; await fade(0, 0.6);
    if (!game.seen) await alive(ui.menu('Before you start', ['<b>Your goal is to stay alive, and to save Sam.</b> If you lose a fight, you both die.', `This story has <b>${ENDS.length} different endings</b>.`, 'Which one you get depends on what you do <b>just before the last fight</b>. The game will tell you clearly when you are making that choice, and what each choice means.', 'Between fights, <b>talk to people</b>. One of the endings needs something that you can only find out from them. Everything you find out is kept in the Pause menu.', ...(one() ? note() : ['If you lose a fight, you only have to play that fight again. You will never have to replay the whole game to see another ending.']), LATER], ['Start'], { panel: true })); game.seen = true;
    const last = walk(v, 'a:', {}, { ...T, teach: { P: 'Finn', label: FIRST.teach.label, when: () => seen('a:Finn') && !seen('a:teach'), do: () => practise(v, 'Finn', FIRST.teach, 1) }, Finn: { ...T.Finn, again: () => speak(v, seen('a:teach') ? FIRST.teach.again : FIRST.Finn.lines), when: () => !seen('a:Finn') || seen('a:teach') }, door: { label: FIRST.door, at: DOOR, r: 1.9, quiet: true, keep: true, do: () => true } }); soft(fade(1, 0.6)); hint(v, FIRST.ready, 9); await last; ui.tip(null); audio.door(); await fade(0, 0.7); sit(v);
}
async function dev() {
  const make = bridge('Dev'); let v = await make(); v.far.at(0, -1.6, 0, DECK); at(v, [0.5, DECK + 1.75, 2.0], [0, DECK + 1.0, -2.2], 58); await card('NUMBER ONE', { sub: 'against Number Five', ms: 2200, wait: true }); await fade(1, 1); await wait(0.6); if (!seen('o:cafe')) { at(v, [0.55, DECK + 1.7, 1.2], [0, 5.2, -7.9], 34, { k: 1.4 }); await wait(1.2); await talk(CAFE.first); } v.far.at(0, -0.75, 0, DECK); v.pose = null; await wait(0.7); v.far.pz = 'bow'; await wait(0.5); ui.sub(DEV.bow, { ms: 2800 }); await wait(1.4); v.far.pz = 'fence'; await wait(1.2);
  v = await fight(v, 'Dev', make, { music: 'round1', name: 'Number Five', tips: true }); await after(v); await speak(v, DEV.end); const k = await choice('He is waiting for you to answer.', DEV.ask); await lastWords(v, 'Dev', DEV.cut[k]); await fade(0, 0.3); const old = { ...v.pose }; v.place.cafe.shock(); upstairs(v, 'hugo', 0, 18); await fade(1, 0.3); await wait(0.4); await talk(CAFE.dev[0]); upstairs(v, 'marlow', 3); await talk(CAFE.dev[1]); await fade(0, 0.3); v.pose = old; v.snap = true; await fade(1, 0.3); await talk(DEV.photo[0]); await talk('Somebody has written on the back of it. \u201cYou are fighting for Grace.\u201d'); learn('photo'); await talk(DEV.photo[1]); await fade(0, 1.2); ui.bars(false);
}
// Through the window in the door, at the people upstairs
async function peek(v) {
  const C = v.place.cafe, look = (who, k) => at(v, [who ? seat(who) : 0, 30.05, who ? -14.6 : -12.6], [who ? seat(who) : 0, 29.95, -20], who ? 30 : 58, k ? { k } : {}), who = [null, 'ashby', 'hale', 'pen', 'quill', 'phone']; v.place.looking = true; v.turn = false; look(); $pane(true); try { await fade(1, 0.3); for (let i = 0; i < who.length; i++) { if (i) look(who[i], 3); await talk(CAFE.look[i]); } await fade(0, 0.3); } finally { $pane(false); v.place.looking = false; } void C;
}
async function room() {
  let v = await changing(['Grace', 'Omar', 'Finn']); audio.music('ward', { fade: 4, g: 0.7 }); audio.tension(0.6); await card('SEVEN LEFT', { ms: 2000, wait: true }); await fade(1, 0.9); v.turn = false; at(v, ...CLOSE); v.turn = true; await voice(v, FINN.back.slice(0, 4)); await speak(v, FINN.back.slice(4)); v.turn = false; at(v, WIDE.eye.toArray(), WIDE.at.toArray(), WIDE.fov, { k: 2 }); await leave(v, 'Finn');
  v.pose = WIDE; v.snap = true; await fade(1, 0.7); await wait(0.6); taps(0.55, -0.4); await wait(0.9); await talk(FINN.tap); far(9); await wait(2.4); audio.scream(330, { dist: 0.75, pan: -0.4 }); await wait(1.3); for (const n of ['Grace', 'Omar']) v.cast[n].setMood('cry'); at(v, ...CLOSE); v.turn = true; await voice(v, FINN.lost); v.turn = false;
  await fade(0, 0.4); sit(v); let told = false; const R = ROOM, tv = v.place.tv, T = {
    window: { label: R.window.label, at: [3.05, 1.6, 1.5], r: 1.9, do: async () => { await aside(v, () => peek(v)); await speak(v, CAFE.say); } }, Omar: { P: 'Omar', label: R.Omar.label, do: async () => { await speak(v, R.Omar.lines); learn(R.Omar.clue); } }, screen: { label: R.screen.label, at: [tv[0].position.x, 1.95, tv[0].position.z], r: 2.6, look: { fov: 36 }, do: async () => { soft(wait(2.2).then(cough)); await talk(R.screen.plain); } }, finn: look(WAITING.finn, [-0.8, 0.9, 3.75], { r: 1.8 }), ...around(v),
    Grace: { P: 'Grace', label: R.Grace.label, when: () => !seen('w:Grace'), do: async () => { const G = v.cast.Grace; await speak(v, R.Grace.lines); const a = await choice('Grace is waiting for you to say something.', R.Grace.ask); told = a === 0; S().told = a; if (a === 0) { G.setMood('scream'); await speak(v, R.Grace.truth); const m = tv[1].position; v.feet.face(V3(m.x, m.y, m.z), { fov: 26 }); await talk(R.Grace.truth2); learn('alive'); } else if (a === 1) { G.setMood('smile'); await speak(v, R.Grace.joke); await talk(R.Grace.joke2); } else await speak(v, R.Grace.quiet); G.setMood('worry'); } },
    teach: { P: 'Grace', label: WAITING.Grace.label, when: () => seen('w:Grace'), again: () => practise(v, 'Grace', { ...WAITING.Grace, lines: [] }, 2), do: () => practise(v, 'Grace', WAITING.Grace, 2) }, sit: { label: WAITING.sit, at: [2.6, 0.5, -0.9], r: 1.9, quiet: true, keep: true, do: async () => seen('w:Omar') || await choice(WAITING.early, [WAITING.back, WAITING.sit]) === 1 },
  };
  const go = walk(v, 'w:', { z: 1.6 }, T); soft(fade(1, 0.5)); hint(v, WAITING.goal); await go; told = S().told === 0 && seen('w:Grace'); await fade(0, 0.4); sit(v); soft(fade(1, 0.4));
  ui.tip(null); at(v, ...CLOSE); v.turn = true; await voice(v, told ? ROOM.told : ROOM.untold); await leave(v, 'Grace'); v.pose = WIDE; v.snap = true; await fade(1, 0.6); far(8); await wait(2.6); audio.scream(520, { dist: 0.75, pan: -0.4 }); await wait(1.2); v.cast.Omar.setMood('shut'); at(v, ...CLOSE); v.turn = true; await voice(v, ROOM.lost); await leave(v, 'Omar');
}
const FOUR = ['Dev', 'Finn', 'Grace', 'Luke'];
async function second() { await parts(['', omar], ['watch', watch], ['walk', () => approach({ bodies: FOUR, near: ['Omar'] }, l => ({ Dev: l(WALK.Dev, [-1.9, 0.3, -1.5]), Grace: l(WALK.Grace, [-3.4, 0.3, -0.9]), Finn: l(WALK.Finn, [3.5, 0.3, -1.1]), Omar: l(WALK.Omar, [3.1, DECK + 0.2, 4.7], 2.6) }), { key: 'cafe2', do: () => talk(CAFE.omar) })], ['fight', layla]); }
async function omar() {
    const v = await changing(['Omar']); audio.music('ward', { fade: 4, g: 0.7 }); audio.tension(0.7); const O = v.cast.Omar; O.stain(1.2); O.bloody = 0; O.setMood('numb'); await card('FOUR LEFT', { ms: 2000, wait: true }); await fade(1, 0.9); at(v, [0.45, 1.6, -1.35], [0.35, 1.5, -2.35], 42); v.turn = true; await speak(v, OMAR.back.slice(0, 2)); await speak(v, OMAR.back[2]); await talk('\u201cYou are fighting for Finn.\u201d'); await speak(v, OMAR.know); O.setMood('worry'); learn('pairs');
    v.turn = false; await fade(0, 0.3); sit(v); let asked = false, have = false; const T = { ...around(v),
      ask: { P: 'Omar', label: OMAR.ask.clip, when: () => !asked, keep: true, do: async () => { await speak(v, QUEST.ask); asked = true; ui.tip(...QUEST.goal); } }, omar: { P: 'Omar', label: () => have ? QUEST.give : seen('q:plan') ? FIRST.Omar.label : OMAR.ask.plan, when: () => asked, keep: true, quiet: () => !have && seen('q:plan'), do: async () => {
        if (!have) { if (seen('q:plan')) return speak(v, QUEST.still); S().did.push('q:plan'); return speak(v, OMAR.plan); } ui.tip(null); await speak(v, QUEST.got); const W = v.feet; sit(v, 'menu'); v.feet = W; await unlock(3); await speak(v, QUEST.open); padlock(); await voice(v, QUEST.late); learn('clip'); return 'clip'; } },
      drain: { label: SHOWERS.drain.label, at: [-1.3, 0.05, 6.35], r: 2, my: 0.4, when: () => asked && !have, keep: true, do: async () => { await talk(SHOWERS.drain.find); have = true; v.place.clip.visible = false; audio.tick(3); } }, sit: { label: WAITING.sit, at: [2.6, 0.5, -0.9], r: 1.9, quiet: true, keep: true, do: async () => await choice(OMAR.sure, ['Go back', OMAR.ask.wait]) === 1 ? 'wait' : false } }; delete T['r:drain'];
    const go = walk(v, 'q:', { x: 0.45, z: -1.2, count: false }, T); soft(fade(1, 0.4)); const k = await go; ui.tip(null); if (k !== 'clip') await voice(v, OMAR.noclip); await fade(0, 0.3); sit(v); at(v, ...CLOSE); await fade(1, 0.3); v.turn = true; await speak(v, OMAR.go); await leave(v, 'Omar');
}
async function layla() {
  const make = bridge('Layla', { bodies: FOUR, near: ['Omar'] }); let v = await make(); const P = v.far; P.setMood('cry'); at(v, [0.4, DECK + 1.7, 1.9], [0, DECK + 1.1, -1], 52); await card('NUMBER ONE', { sub: 'against Number Six', ms: 2000, wait: true }); await fade(1, 0.8); await talk(LAYLA.guard); v.pose = null; P.pz = 'fence'; v = await fight(v, 'Layla', make, { music: 'round3', name: 'Layla', known: true }); await after(v); await speak(v, LAYLA.end); const k = await choice('Layla is looking at you.', LAYLA.ask); await lastWords(v, 'Layla', LAYLA.cut[k]); await talk(LAYLA.after); await fade(0, 1.4); ui.bars(false);
}
// Through the little window in the door
async function watch() {
  const v = await open(new Pool({ bodies: ['Dev', 'Finn', 'Grace', 'Luke'] }), { foe: 'Layla' }), L = v.far, O = v.add('Omar', 0, 0.75, Math.PI, { armed: true }); $pane(true); v.mine.visible = false; O.pz = 'fence'; L.pz = 'fence'; O.stain(1.2); L.gaze = V3(0, DECK + 1.5, 0.8); O.gaze = V3(0, DECK + 1.5, -0.8); audio.music('round2', { fade: 1, g: 0.35 }); at(v, [-1.75, DECK + 1.62, 3.6], [0, DECK + 1.0, -0.1], 34);
  try {
    await fade(1, 0.6); await talk(LAYLA.watch); const swap = [[0.15, 1], [0.7, -1], [1.25, 1]]; for (const [d] of swap) { void d; clash(0, 0.6); v.spark(V3(0, DECK + 1.3, 0)); L.root.position.z += 0.12; await wait(0.5); L.root.position.z -= 0.12; await wait(0.2); } at(v, [-1.3, DECK + 1.2, 2.7], [0.05, DECK + 0.12, -0.7], 22, { k: 2.4 }); await wait(0.9); await talk(LAYLA.shoes[0]); at(v, [-1.75, DECK + 1.62, 3.6], [0, DECK + 1.0, -0.1], 30, { k: 3 }); await wait(0.4); v.let_go(O, 0.9); drop(); O.pz = 'open'; await talk(LAYLA.shoes[1]); await wait(0.3);
    L.speed = 2.6; L.root.position.z = -0.35; v.me.dir = 1; const g = L.sword; void g; stab(); audio.splat(0, 1); const c = v.chest(O); v.gore.burst(c, { x: 0, y: 0.1, z: 1 }, 130, 3.6, 0.5); v.gore.burst(c, { x: -0.3, y: 0.2, z: -0.6 }, 60, 2, 0.5); v.gore.jet(() => v.chest(O), 2.6, { x: -0.7, y: 0.3, z: -0.1 }); O.stain(1.6, 0); O.pz = 'struck'; await wait(1.5); O.pz = 'hurt'; await wait(0.9); audio.music(null, { fade: 1 }); padlock(); v.unmask(O); O.bloody = 0.1; O.setMood('smile'); L.gaze = v.head(O); O.gaze = V3(0, DECK + 1.6, -0.35); await wait(0.5); $pane(false); document.getElementById('mesh').hidden = true; at(v, [-1.35, DECK + 1.12, -0.55], [0.12, DECK + 1.02, 0.62], 44); await wait(1.7); L.pz = 'cover'; v.let_go(L, -0.6); L.setMood('scream'); await speak(v, LAYLA.dad[0]); v.die(O, 'back'); await wait(1); at(v, [-1.6, DECK + 1.25, 1.0], [0, DECK + 0.75, 0.0], 46, { k: 2 }); L.pz = 'kneel'; await speak(v, LAYLA.dad[1]); audio.sob(250); await wait(0.8); await fade(0, 0.3); v.place.cafe.shock(); upstairs(v, 'ashby'); await fade(1, 0.3); await wait(1.6); await voice(v, LAYLA.call); await fade(0, 1);
  } finally { $pane(false); }
}
const $pane = on => { document.getElementById('pane').hidden = !on; document.getElementById('mesh').hidden = on; };

// ---- the last night -----------------------------------------------------------------------------------------------
async function night() {
  for (let first = !seen('n:brief'), out = false; ; first = false) {
    const v = await changing([], { night: true }); audio.music('ward', { fade: 4, g: 0.6 }); audio.tension(0.9); if (knows('clip')) v.place.clip.visible = false; if (first) { await card('TWO LEFT', { ms: 2200, wait: true }); await fade(1, 1); await voice(v, NIGHT.brief); await talk(NIGHT.alone); S().did.push('n:brief'); await fade(0, 0.3); } sit(v); const N = NIGHT, tv = v.place.tv[0].position; void out;
    const T = { ...around(v), wall: { label: N.wall.label, at: [0, 1.5, 3.38], r: 2, do: async () => { const L = N.wall.plain; for (let i = 0; i < 5; i++) { audio.step('wood', 0.35, -0.5); await wait(0.24); } await talk(L[0]); taps(0.7, -0.4); await wait(0.9); await talk(L[1]); audio.sub(0.6); await talk(L[2]); learn('sam'); audio.clunk(0.7); await wait(0.3); audio.clunk(0.7); await talk(L[3]); audio.door(); await speak(v, L[4]); await talk(L[5]); } },
      screen: { label: N.screen.label, at: [tv.x, 1.95, tv.z], r: 2.6, look: { fov: 36 }, do: async () => { soft(wait(1.4).then(cough)); await talk(N.screen.plain); learn('loop'); } }, card: { label: N.card.label, at: [2.2, 0.05, 1.5], r: 2.1, my: 0.4, do: async () => { audio.paper(); await talk(N.card.plain); await alive(ui.doc(SUBS[{ let: 'stopped', none: 'none' }[serveLast()] || 'going'])); } },
      door: { label: knows('clip') ? SNEAK.door : FIRST.door, at: DOOR, r: 1.9, keep: true, quiet: !knows('clip'), do: async () => { if (!knows('clip')) { await talk(SNEAK.nodoor); return false; } if (!seen('n:door')) { await talk(SNEAK.pick); const W = v.feet; sit(v, 'menu'); v.feet = W; await unlock(2); S().did.push('n:door'); } await talk(SNEAK.out); return 'out'; } }, sleep: { label: N.sleep, at: [1.5, 0.2, 0.4], r: 2, quiet: true, keep: true, do: async () => seen('n:wall') || await choice('You can hear somebody moving, on the other side of the wall.', ['Go back', N.sleep]) === 1 ? 'sleep' : false } };
    const go = walk(v, 'n:', out ? { x: 2.3, z: 1.5, yaw: Math.PI / 2 } : { z: 1.4 }, T); soft(fade(1, 0.6)); if (first) hint(v, SNEAK.bed, 9); const k = await go; ui.tip(null); await fade(0, 0.8); sit(v); if (k === 'sleep') break; audio.door(); await creep(); out = true;
  } await dark(NIGHT.win);
}
// Past the guard, up the stairs, and back again
async function creep() {
  const v = await open(new Pool({ night: true, empty: true, bodies: FOUR, near: ['Omar', 'Layla'] }), {}); audio.music('ward', { fade: 2, g: 0.35 }); audio.tension(1); const G = v.add('Guard', 10, -2, 0), go = tour(v, { id: 's:', x: -2.2, z: 7.1, y: DECK, fast: [1.9, 3.4], solids: v.place.solids, count: false }, { stairs: { label: SNEAK.stairs, at: [10.95, DECK + 1.2, -6.2], r: 1.8, keep: true, do: () => 'up' }, red: look(SNEAK.red, [-2.2, DECK + 1.3, -7.95], { r: 2 }), both: look(WALK.both, [3.5, DECK + 0.2, 4.7], { r: 2.4 }), blue: { label: SNEAK.blue, at: [-2.2, DECK + 1.2, 7.97], r: 1.7, quiet: true, keep: true, do: () => 'back' } }); prowl(v, G, [[10, 6.1], [10, -6.2], [-8, -6.2], [10, -6.2], [10, 6.1], [1, 6.4]], 'caught');
  soft(fade(1, 0.8)); hint(v, SNEAK.goal, 9); let k = await go; ui.tip(null); if (k === 'up') { await fade(0, 0.7); sit(v); for (let i = 0; i < 6; i++) { audio.step('wood', 0.6); await wait(0.22); } k = await upstairsAtNight(); } if (k === 'caught') await caught(); else { await fade(0, 0.7); sit(game.view); }
}
async function caught() { const v = game.view, G = v.cast.Guard; ui.tip(null); G.path = null; G.mark = v.head({ head: v.cam }); await speak(v, SNEAK.caught.slice(0, 2)); await fade(0, 0.5); sit(v); audio.clunk(1); await dark([SNEAK.caught[2], SNEAK.once]); }
async function upstairsAtNight() {
  const v = await open(new Upstairs(), {}), U = UPSTAIRS, X = v.place.at, on = () => !v.hide, spot = (k, at, o = {}) => ({ ...look(U[k], at, { r: 1.9 }), when: on, ...o }); audio.music('ward', { fade: 2, g: 0.4 }); audio.tension(0.8); await card(U.card, { ms: 1700, wait: true });
  const go = tour(v, { id: 'u:', x: -3.2, z: -2.7, yaw: Math.PI, fast: [2, 3.2], surf: 'carpet', solids: v.place.solids }, { tea: spot('tea', [X.ashby, 0.85, 2.2]), forks: spot('forks', [X.hale, 0.82, 2.2]), book: spot('book', [X.marlow, 0.82, 2.2]), cake: spot('cake', [X.quill, 0.85, 2.2]), chair: spot('chair', [X.hugo, 0.8, 1.2]), bets: spot('bets', [-4.75, 1.6, 0.4], { r: 2.3 }), plan: spot('plan', [-4.75, 1.6, -1.6], { r: 2.3 }), menu: spot('menu', [1.4, 1.24, -1.36], { r: 2 }), doors: spot('doors', [4.72, 1.3, -0.4], { r: 2 }), phone: spot('phone', [X.phone, 0.85, 2.22], { again: false, do: async () => { await speak(v, U.phone.lines); visit(v, 'caught'); ui.tip(...U.hide); } }), down: { label: U.down, at: [-3.2, 1.2, -3.36], r: 1.7, quiet: true, keep: true, when: on, do: () => 'down' } });
  soft(fade(1, 0.8)); hint(v, U.goal, 7); return go;
}

// ---- the last fight -----------------------------------------------------------------------------------------------
const ALL = { bodies: FOUR, near: ['Omar', 'Layla'], crowd: true };
async function last() { await parts(['', async () => { await card('SATURDAY', { sub: 'Midday', ms: 2600, wait: true }); await approach(ALL, l => ({ both: l(WALK.both, [3.5, DECK + 0.2, 4.7], 2.4) }), { key: 'cafe3', do: async v => { await talk(FINAL.start[0]); v.place.cafe.wave = true; v.feet.face(V3(seat('ashby'), 5.28, -7.9), { fov: 13, k: 3 }); await wait(0.6); await talk(FINAL.start[1]); v.place.cafe.wave = false; } }); }], ['fight', finale]); }
async function finale() {
  const all = ALL, make = bridge('Sam', all); let v = await make(); const P = v.far; if (S().cp !== 'win') {
    P.at(0, -1.7, 0, DECK); audio.music('dawn', { fade: 3, g: 0.35 }); audio.tension(0.6); at(v, [0, DECK + 1.62, 1.1], [0, DECK + 1.15, -1.0], 48); await fade(1, 1.2); ui.bars(true); if (!seen('o:cafe3')) { v.place.cafe.wave = true; upstairs(v, 'ashby', 0, 17); await talk(FINAL.start.slice(0, 2)); v.place.cafe.wave = false; } at(v, [0, DECK + 1.62, 1.1], [0, DECK + 1.15, -1.0], 42, { k: 1.8 }); P.speed = 0.8; soft(v.walk(P, 0, -0.75, 0)); await wait(1.6); P.pz = 'loose'; await talk(FINAL.start[2]); taps(1); P.pz = 'fence'; await wait(0.8); await talk(FINAL.tap);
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
