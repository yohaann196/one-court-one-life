// The running order. One night, seven matches, and one person who never meant to do it.
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, talk, choice, card, fade, speak, alive, QUIT, begin, finish, shot } from '../../engine/stage.js';
import { DartsView, V3 } from './view.js';
import { Match, practice } from './match.js';
import { LEGS } from './board.js';
import { BZ, OCHE, DOOR } from './pub.js';
import { CAST, LEFT, EVERYBODY, SKILL } from './cast.js';
import { ENDS, serveLast } from './state.js';
import { PAST, OPENING, COLIN, CRACK, WATCH, FOUR, PAPER, ROB, JEAN, TWO, YARD, FINAL } from './words.js';
import { START, S, knows, soft, room, learn, face, shoot, youDie, wasItYou } from './scenes.js';
import { Yard, Drive } from './yard.js';
import { glimpse } from './coda.js';
import { checkout, bullseye, wrongbed, bust, gameshot } from './endings.js';
import { engine, bang, whistle, whimper, woof, carDoor, flap, fuse, pant } from './sounds.js';

export class Title {
  constructor() { const v = this.v = new DartsView({ foe: null, armed: false }); this.scene = v.scene; this.cam = v.cam; this.grade = v.grade; this.t = 0; v.pub.cut(); v.shot = c => { const t = this.t; c.position.set(-0.4 + Math.sin(t * 0.13) * 0.14, 1.32, 0.45); c.lookAt(-1.18 + Math.sin(t * 0.1) * 0.05, 2.02, BZ); c.fov = 44; }; }
  start() { const small = innerWidth < 700 && innerWidth > innerHeight; ui.card(['ONE DART,', 'ONE LIFE'], { hold: true, size: small ? 27 : 36, y: 0.2, mid: small ? 0.76 : 0.62, paint: 1.6 }); }
  update(dt, f) { this.t += dt; this.v.update(dt, f); } dispose() { ui.nocard(); this.v.dispose(); }
}
const lookAt = (v, C) => { v.pose = { eye: V3(0, 1.66, OCHE + 0.42), at: V3(C.root.position.x, 1.58, C.root.position.z), fov: 40 }; v.snap = true; };

// ---- One year ago -------------------------------------------------------------------------------------------------
async function past() {
  const v = await room({ foe: 'Katie', armed: false, crowd: EVERYBODY }), K = v.far, M = v.add('Maureen', 2.1, -0.35, -1.7); v.pub.before(); M.setMood('smile'); M.gaze = V3(0.8, 1.5, -0.9); v.pub.mood('smile'); for (const [n, m] of [['Marcus', 'laugh'], ['Rob', 'laugh'], ['Jean', 'smile']]) v.cast[n].setMood(m); K.at(1.0, OCHE - 0.1, -1.2); K.pz = 'stand'; K.setMood('smile'); K.gaze = V3(0, 1.66, OCHE + 0.42); lookAt(v, K); audio.beds({ wind: 0.1, crowd: 0.1 }); audio.tension(1); audio.music('dawn', { fade: 3, g: 0.55 });
  await card('NEW YEAR\u2019S EVE', { sub: 'The Lamb, a pub on the moor.\nOne year ago.', ms: 3400, wait: true }); await fade(1, 1.4); await speak(v, PAST.hello); K.gaze = null; v.pub.watch.set(0, 1.5, OCHE); v.walk(K, 1.0, OCHE + 0.2, Math.PI + 0.2); const best = await practice(v);
  K.path = null; K.at(1.0, OCHE - 0.1, -1.2); K.gaze = V3(0, 1.66, OCHE + 0.42); lookAt(v, K); K.setMood('laugh'); await speak(v, best >= 25 ? PAST.good : PAST.bad); K.setMood('smile'); v.turn = true; await speak(v, PAST.leaving); const k = await choice('', PAST.ask); await speak(v, [PAST.answer[k]]); v.turn = false; K.speed = 1.5; K.gaze = null; v.pose = { eye: V3(0.3, 1.62, -0.9), at: V3(-1.3, 1.35, 4), fov: 44, k: 2.4 }; await alive(v.walk(K, DOOR.x, DOOR.z - 0.55, 0)); audio.door(); await wait(0.5); await fade(0, 1.2); audio.music(null, { fade: 1.5 });
  const d = new Drive(); await game.show(d, 'menu'); const e = engine(); try { soft(fade(1, 1)); await wait(1.4); ui.sub('You drove home anyway.', { ms: 3200 }); await wait(4.6); d.v = 6; d.jolt = 0.7; bang(); audio.thud(0, 1.3); await wait(0.16); game.fade = 0; } finally { e.stop(); } audio.beds({ wind: 0.12 }); await wait(1.4); await talk(PAST.after); await opening();
}
async function opening() {
  const v = await room({ crowd: LEFT.one }), M = v.maureen, C = v.far; M.at(0, BZ + 0.85, 0); C.at(0.92, -1.3, -2.7); C.pz = 'stand'; C.gaze = V3(0, 1.6, BZ + 0.85); C.setMood('worry'); v.watch = V3(0, 1.6, 0.75); v.pub.watch.set(0, 1.6, BZ + 0.85); audio.beds(v.pub.beds); audio.music('ward', { fade: 4, g: 0.6 }); audio.tension(0.25);
  await card('ONE YEAR LATER', { sub: 'The Lamb. New Year\u2019s Eve, twenty to ten at night.\nMaureen said it was a party, so that everybody could remember Katie.', ms: 5200, wait: true }); ui.bars(true); await fade(1, 1.6); await wait(0.6); M.setMood('stern'); await speak(v, OPENING.one.slice(0, 5)); v.turn = true; await speak(v, OPENING.one.slice(5)); v.turn = false; v.pose = { ...START, fov: 58 }; v.pub.mood('fear'); await wait(2.2); await talk(OPENING.nobody); v.pose = START; await wait(0.3); v.turn = true; await speak(v, OPENING.two); v.turn = false; await fade(0, 0.7); ui.bars(false);
  if (!game.seen) await alive(ui.menu('Before you start', [`This story has <b>${ENDS.length} different endings</b>.`, 'Which one you get depends on what you do <b>after midnight</b>, just before the final match, and during it. The game will tell you clearly when you are making one of those choices.', 'Between matches, <b>talk to people</b>. What they tell you will help you work out who killed Katie. Everything you find out is kept in the Pause menu.', 'You will never have to replay the whole game to see another ending.'], ['Start'], { panel: true }));
  game.seen = true;
}

// ---- matches ------------------------------------------------------------------------------------------------------
const put = (m, c) => { m.legs = [...c.legs]; m.nerves = [...c.nerves]; m.first = c.first; m.hits = c.hits; m.cuts = c.cuts; m.cold = c.cold; m.told = { ...c.told }; };
// Plays until somebody has won. make() builds the room again if you die and want another go.
async function contest(v, make, opts, music) {
  const s = S(), m = new Match(v, opts), again = async (label, st, note = 'You only have to play this leg again. Everything before it is saved.') => { const k = await alive(ui.menu('Maureen shot you', [note], [label, 'Quit to the title'], { panel: true })); if (k) throw QUIT; m.v = v = await make(); put(m, st); v.pose = {}; v.snap = true; v.far.setMood(m.hits ? 'cry' : 'worry'); if (m.hits) v.far.stain(0.9); if (m.told.dark) v.pub.cut(); audio.music(music, { fade: 2, g: 0.75 }); audio.tension(0.6); await fade(1, 0.7); };
  if (s.cp) { put(m, s.cp); if (m.hits) { v.far.stain(0.9); v.far.setMood('cry'); } if (m.told.dark) v.pub.cut(); } audio.music(music, { fade: 3, g: 0.75 }); audio.tension(0.35 + 0.2 * (m.legs[0] + m.legs[1]));
  for (let lost = 0; ;) {
    if (m.dark && m.legs[0] + m.legs[1] > 0 && !m.told.dark) { m.told.dark = true; fuse(); v.pub.cut(); audio.beds({ wind: 0.26 }, 0.4); audio.gasp(0.8); await wait(1.4); await speak(v, ROB.dark); }
    const st = s.cp = m.state; game.store(); const w = await m.leg(); audio.tension(0.35 + 0.2 * (m.legs[0] + m.legs[1]));
    if (m.legs[w] < LEGS) { await wait(0.5); if (w === 1) await m.wallYou(); else for (;;) { const keep = m.state, r = await m.wallHim(); if (r === 'hand') return { v, m, hand: true }; if (r !== 'shot') break; v.far.setMood('scream'); await wait(0.3); await youDie(v, ['Maureen: Did you just throw that at me?']); await again('Throw that dart again', keep, 'You only have to throw that one dart again.'); } v.zoom = 0; continue; }
    if (w === 0) { s.cp = null; return { v, m }; }
    await youDie(v, ['Maureen: Was it you?'], { ask: wasItYou(v) }); st.nerves[1] = Math.min(1.1, SKILL[v.foe] + 0.12 * ++lost + (st.nerves[1] - SKILL[v.foe] > 0.1 ? 0.2 : 0)); await again('Play the leg again', st);
  }
}
const colinRoom = () => room({ crowd: LEFT.one }), robRoom = () => room({ foe: 'Rob', crowd: ['Jean', 'Marcus'], bodies: 4, stains: 4 }), lastRoom = () => room({ foe: 'Marcus', bodies: 6, stains: 6 });
const atLine = (v, mood = 'worry') => { const C = v.far; v.maureen.at(1.95, 0.35, -2.2); v.watch = null; C.at(1.0, OCHE - 0.1, -1.2); C.pz = 'stand'; C.gaze = V3(0, 1.66, OCHE + 0.42); C.setMood(mood); v.pub.watch.set(0.4, 1.5, OCHE); lookAt(v, C); };
const toLine = v => { v.far.gaze = null; v.pub.watch.set(0, 1.5, OCHE); v.pose = {}; v.walk(v.far, 1.0, OCHE + 0.2, Math.PI + 0.2); };

async function first() {
  let v = await colinRoom(); if (!S().cp) {
    atLine(v); await fade(1, 0.7); await speak(v, COLIN.hello); const left = new Set(['night', 'good']); for (;;) { const O = [...left], k = O[await choice('Colin is waiting for you to say something.', [...O.map(o => COLIN.ask[o][0]), 'Start the match.'])]; if (!k) break; left.delete(k); await speak(v, COLIN.ask[k][1]); if (k === 'night') learn('headlight'); }
    toLine(v); await speak(v, COLIN.go);
  } else { v.pose = {}; v.snap = true; await fade(1, 0.7); }
  const r = await contest(v, colinRoom, {}, 'round2'); v = r.v; await colinEnd(v, r.m); for (const w of WATCH) await watch(w);
}
async function colinEnd(v, m) {
  const C = v.far; audio.music(null, { fade: 1.5 }); await face(v, C); await speak(v, ['Maureen: Was it you, Colin?', 'Colin: No. I swear on my life, Maureen. I used to give Katie a lift to school every morning. She sat right at the front.', 'Colin: She used to save me the last biscuit.']);
  await speak(v, m.cold ? ['Colin: You. You hit me with a dart, and you didn\u2019t even say sorry. But I haven\u2019t got anybody else to ask.', 'Colin: My dog\u2019s in my car.'] : ['Colin: Listen. Please. My dog\u2019s in my car.']); await speak(v, ['Colin: Her name\u2019s Peggy. She\u2019s scared of fireworks. Somebody has to sit with her at midnight. Will you do it?']);
  const k = S().promise = await choice('Colin is waiting for you to answer.', ['\u201cI\u2019ll sit with her. I promise.\u201d', '\u201cI\u2019m sorry, Colin.\u201d', 'Say nothing.']); game.store();
  await shoot(v, C, 'Colin', ['She likes it if you cover her ears. Just cover her ears, and tell her\u2014', 'Then leave the window open a bit. So that she can\u2014', 'Please. She\u2019s only little. She won\u2019t understand why I\u2014'][k]);
  await speak(v, ['Maureen: There\u2019s a receipt in his coat, from the petrol station in town. It\u2019s from a year ago tonight, at half past eleven.', 'You: What does that mean?', 'Maureen: That\u2019s when Katie was hit. He was five miles away. It wasn\u2019t him.', 'You: So you shot him for nothing.']); await wait(0.6); v.maureen.setMood('cry'); await talk(CRACK.letter); await speak(v, CRACK.read); await wait(0.4); v.maureen.setMood('stern'); v.watch = V3(-0.5, 1.6, -0.75); await wait(0.9); await speak(v, ['Maureen: Then it was one of the rest of you. Who\u2019s next?']); await wait(0.4); await fade(0, 1.4); ui.bars(false); await glimpse({ first: true }); if (k === 0) await card('PEGGY', { sub: 'You promised.', ms: 2400, y: 0.4, wait: true });
}
// Somebody else's match. You only see the end of it.
async function watch(w) {
  const n = WATCH.indexOf(w), dead = ['Colin', ...WATCH.slice(0, n).map(q => q.lost)], v = await room({ foe: w.lost, crowd: EVERYBODY.filter(p => !dead.includes(p) && p !== w.won && p !== w.lost), bodies: dead.length, stains: dead.length }), W = v.add(w.won, -1.45, -1.62, 2.4); W.setMood('cry'); W.gaze = V3(0.05, 1.1, BZ + 0.6); v.pub.score([w.won.toUpperCase(), 2, 0], [w.lost.toUpperCase(), n ? 1 : 0, [87, 24, 41][n]]); audio.music('ward', { fade: 3, g: 0.5 }); audio.tension(0.3); await card([w.sub.replace('.', '').toUpperCase()], { size: 24, ms: 1500, wait: true, paint: 0.4 });
  await face(v, v.far, w.pz); await speak(v, w.lines); await shoot(v, v.far, w.lost, w.cut, { pan: n % 2 ? 0.5 : -0.5, scream: 380 + n * 50 }); if (w.after.length) await speak(v, w.after); if (w.clue) { learn(w.clue); await wait(2.6); } await fade(0, 1); ui.bars(false);
}
async function second() {
  let v = await robRoom(); if (!S().cp) { atLine(v, 'grit'); await fade(1, 0.7); await speak(v, ROB.hello); toLine(v); } else { v.pose = {}; v.snap = true; await fade(1, 0.7); }
  const r = await contest(v, robRoom, { heckle: true, dark: true }, 'round3'); v = r.v; const C = v.far, M = v.maureen; audio.music(null, { fade: 1.5 }); await face(v, C); await speak(v, ROB.end); const k = await choice('Rob is looking at you.', ROB.ask); M.setMood('stern'); await speak(v, [ROB.answer[k]]);
  // he runs for it
  v.turn = false; C.shaky = 0; C.setMood('scream'); C.gaze = null; C.speed = 3.1; v.say(C, 'Rob', ROB.run); v.pose = { eye: V3(0.75, 1.62, -1.5), at: V3(DOOR.x, 1.35, DOOR.z), fov: 52, k: 5 }; const gone = v.walk(C, DOOR.x, DOOR.z - 0.42, 0); M.at(1.35, -1.9, 0); const track = game.run(() => { if (v.dead || C.fall) return true; v.mark = v.head(C); return false; }); await alive(gone); ui.sub(null); C.pz = 'beg'; audio.clunk(1); C.root.rotation.y = 0; audio.thud(0, 0.8); await wait(0.42); audio.clunk(1); await wait(0.3); const h = v.head(C); v.fire(C, 'front', false); v.paintDoor(h); await track; ui.lens(6); v.pub.mood('cry', 'headhands'); await wait(0.4); audio.scream(470, { dist: 0.4, pan: 0.4 }); audio.panic(4); await wait(3.2); v.mark = null; v.pose = { eye: V3(0, 1.6, 0.2), at: V3(1.35, 1.5, -1.9), fov: 40, k: 3 }; await wait(0.8); await speak(v, ROB.after); await fade(0, 1.4); ui.bars(false); await jean();
}
async function jean() {
  const v = await room({ foe: 'Jean', bodies: 5, stains: 5 }), J = v.far, M = v.maureen, W = v.add('Marcus', -1.3, -1.45, 2.3); v.pub.cut(false); audio.music('ward', { fade: 3, g: 0.55 }); audio.tension(0.35); W.setMood('worry'); W.gaze = V3(0.6, 1.5, -0.7); J.at(0.62, OCHE + 0.42, Math.PI + 0.16); J.pz = 'ready'; J.setMood('calm'); v.pose = { eye: V3(-0.85, 1.62, 1.0), at: V3(0.2, 1.55, -2.7), fov: 46 }; v.snap = true; v.tally = { p: [18, 1], legs: [1, 1], turn: 1 }; v.pub.score(['MARCUS', 1, 18], ['JEAN', 1, 1]);
  await card('JEAN AGAINST MARCUS', { size: 24, ms: 1700, wait: true, paint: 0.4 }); ui.bars(true); await fade(1, 0.8); await speak(v, JEAN.one); J.dart = true; J.pz = 'aim'; J.shaky = 0; await wait(1.5); J.dart = false; J.pz = 'let'; await alive(v.fly(v.handOf(J), V3(0.62, 1.95, BZ + 0.005), 0.22, { flight: CAST.Jean.flight })); audio.gasp(0.7); await wait(0.9); J.pz = 'stand'; v.turn = true; W.gaze = v.head(J); J.setMood('smile'); await speak(v, JEAN.miss);
  await face(v, J, 'stand', 'calm'); J.shaky = 0; await speak(v, JEAN.end); v.mark = v.head(J); await wait(1); M.setMood('worry'); v.mark = null; await wait(1.3); await shoot(v, J, 'Jean', JEAN.cut, { scream: 300 }); W.setMood('scream'); M.setMood('worry'); await wait(1.2); M.setMood('cry'); W.setMood('cry'); v.turn = true; await speak(v, CRACK.jean); v.turn = false; await wait(0.5); await fade(0, 1.6); ui.bars(false); await glimpse();
}

// ---- between matches ----------------------------------------------------------------------------------------------
async function near(v, id) { // go and stand in front of somebody
  await fade(0, 0.28); v.turn = false; if (id === 'paper') { const p = v.pub.paper; v.pose = { eye: V3(p.x - 0.3, p.y + 0.5, p.z), at: V3(p.x + 0.02, p.y, p.z), fov: 46 }; } else if (id === 'photo') { v.pose = { eye: V3(-1.0, 1.62, BZ + 1.1), at: V3(-1.42, 1.58, BZ), fov: 34 }; } else if (id === 'camera') { v.pose = { eye: V3(1.7, 1.62, 0.5), at: V3(3.2, 2.14, 2.15), fov: 28 }; } else { const P = v.cast[id], p = P.root.position, h = v.head(P), s = Math.sign(p.x); P.gaze = P.seated ? V3(s * 1.4, 1.42, p.z + 0.12) : V3(p.x + Math.sin(P.root.rotation.y) * 1.15, 1.6, p.z + Math.cos(P.root.rotation.y) * 1.15); if (P === v.maureen) v.watch = P.gaze; v.pose = { eye: P.gaze.clone(), at: h.add(V3(0, -0.06, 0)), fov: 38 }; } v.snap = true; await fade(1, 0.28);
}
const WIDE = { eye: V3(0, 1.62, 1.0), at: V3(0, 1.3, -2.6), fov: 60 };
async function between() {
  let v = await room({ foe: null, crowd: LEFT.two, bodies: 4, stains: 4 }); const left = new Set(['Rob', 'Jean', 'Marcus', 'Maureen', 'photo', 'paper', 'camera']), news = PAPER.news[serveLast()] || PAPER.news.none, L = { ...FOUR, paper: { label: PAPER.label, plain: news.says } }; v.pub.newspaper(news.head); v.pub.score(['ROB', 2, 0], ['GEMMA', 1, 41]); v.maureen.at(1.2, -2.0, -0.5); v.watch = V3(0, 1.6, 0.4); audio.music('ward', { fade: 3, g: 0.8 }); audio.tension(0.9); v.pose = { eye: V3(-0.5, 1.75, 0.3), at: V3(0.6, 0.2, 3.2), fov: 54 }; v.snap = true;
  await card('FOUR LEFT', { sub: 'Twenty to eleven', ms: 2200, wait: true }); await fade(1, 1); ui.sub('They\u2019ve put the dead by the door, and covered them with tablecloths.', { ms: 3800 }); await wait(3.6); v.pose = { ...WIDE, k: 2 }; await wait(1.6);
  for (;;) { v.turn = false; v.pose = WIDE; v.watch = V3(0, 1.6, 0.4); const O = [...left], k = O[await choice(left.size ? 'You have ten minutes before the next match.' : 'You have talked to everybody.', [...O.map(o => L[o].label), 'Start the match against Rob'])]; if (!k) break; left.delete(k); const T = L[k]; await near(v, k); if (T.plain) { await talk(T.plain); if (k === 'paper') { await near(v, 'Jean'); await speak(v, PAPER.jean); await near(v, 'paper'); await talk(PAPER.advert); await near(v, 'Jean'); await speak(v, PAPER.ashby); } else if (T.who) { await near(v, T.who); await speak(v, T.then); } } else await speak(v, T.lines); if (T.ask) { const a = await choice('', T.ask); await speak(v, [T.answer[a], ...T.then]); } if (T.clue) learn(T.clue); await fade(0, 0.28); v.pose = WIDE; v.snap = true; await fade(1, 0.28); }
  ui.tip(null); await fade(0, 0.8);
}
async function midnight() {
  const done = new Set(); let here = null, out = 0; for (let first = true; ; first = false) {
    if (!here) { here = await room({ foe: null, crowd: ['Marcus'], bodies: 6, stains: 6 }); here.pub.score(['MARCUS', 2, 0], ['JEAN', 1, 1]); here.maureen.at(-1.3, BZ + 0.95, Math.PI); here.watch = V3(-1.42, 1.6, BZ); audio.beds(here.pub.beds); audio.music('ward', { fade: 3, g: 0.8 }); audio.tension(0.9); here.pose = WIDE; here.snap = true; if (first) { await card('TWO LEFT', { sub: 'Ten to twelve', ms: 2200, wait: true }); await fade(1, 1); here.turn = true; await speak(here, TWO.brief); here.turn = false; } else await fade(1, 0.8); }
    const v = here; v.pose = WIDE; v.watch = V3(-1.42, 1.6, BZ); const O = []; if (!done.has('Marcus')) O.push(['Marcus', TWO.Marcus.label]); if (!done.has('dog')) O.push(['dog', TWO.dog[S().promise === 0 ? 0 : 1]]); else if (!knows('car')) O.push(['car', 'Go back out, and look at Maureen\u2019s car']); if (!done.has('Maureen')) O.push(['Maureen', knows('sheep') ? TWO.Maureen.label : FOUR.Maureen.label]); if (!done.has('list')) O.push(['list', TWO.list.label]); if (!knows('scarf') && !done.has('photo')) O.push(['photo', FOUR.photo.label]); O.push(['go', 'Start the final against Marcus']);
    const k = O[await choice(out ? 'It\u2019s after midnight.' : 'It\u2019s nearly midnight.', O.map(o => o[1]))][0];
    if (k === 'go') { if (!done.has('dog') && !knows('car') && await choice(TWO.alone, ['Go back', 'Start the final anyway']) === 0) continue; break; }
    if (k === 'dog' || k === 'car') { ui.tip(null); if (k === 'dog') { await near(v, 'Maureen'); await speak(v, [TWO.asked[S().promise === 0 ? 0 : 1], ...TWO.ok]); done.add('dog'); } audio.door(); await fade(0, 0.8); here = null; out++; await yard(k === 'car'); continue; }
    done.add(k); await near(v, k === 'list' ? 'Maureen' : k); if (k === 'list') { const n = TWO.list.lines.findIndex(l => l.startsWith('Maureen looks')), look = v.watch; v.maureen.setMood('worry'); await speak(v, TWO.list.lines.slice(0, n)); v.watch = V3(3.2, 2.14, 2.15); await speak(v, TWO.list.lines[n]); v.maureen.setMood('cry'); v.watch = look; await speak(v, TWO.list.lines.slice(n + 1)); v.maureen.setMood('stern'); } else if (k === 'Marcus') { await speak(v, TWO.Marcus.lines); await talk(TWO.Marcus.plain); await speak(v, TWO.plan); S().plan = true; learn('stone'); } else if (k === 'photo') { await talk(FOUR.photo.plain); learn('scarf'); } else if (knows('sheep')) await speak(v, TWO.Maureen.lines); else { await speak(v, FOUR.Maureen.lines); learn('sheep'); } await fade(0, 0.28); v.pose = WIDE; v.snap = true; await fade(1, 0.28);
  }
  ui.tip(null); await fade(0, 0.8);
}
// Fireworks, and somebody who needs you.
async function yard(back) {
  let y; const rover = async () => { y.shot = null; y.snow.dry = null; y.bus.visible = true; if (y.inner) y.inner.visible = false; shot(y, { from: [5.6, 1.6, 3.4], to: [5.1, 1.45, 2.5], at: [4.0, 0.9, -1.4], fov: 46, s: 5 }); await fade(1, 0.8); const L = [YARD.end[1], knows('cover') ? YARD.known : YARD.unknown]; await talk(back ? [L[1]] : L); if (await choice('', YARD.ask)) return; flap(); y.uncover(); await wait(1.7); shot(y, { from: [5.1, 1.45, 2.5], to: [4.95, 0.95, 0.95], at: [4.0, 0.9, -1.4], at2: [4.5, 0.62, -0.35], fov: 46, fov2: 40, s: 2.6 }); await wait(2.2); await talk([YARD.look[0]]); shot(y, { from: [4.95, 0.95, 0.95], to: [4.72, 0.55, 0.62], at: [4.5, 0.62, -0.35], at2: [4.47, 0.3, -0.25], fov: 40, fov2: 34, s: 2 }); audio.music(null, { fade: 2 }); await wait(1.7); await talk(YARD.look.slice(1)); audio.sub(0.8); shot(y, { from: [4.72, 0.55, 0.62], to: [4.9, 1.3, 2.2], at: [4.47, 0.3, -0.25], at2: [4.1, 0.75, -0.6], fov: 34, fov2: 44, s: 9 }); await talk(knows('sheep') ? YARD.sheep : YARD.nosheep); learn('car'); await wait(2.4); shot(y, { from: [4.9, 1.3, 2.2], to: [5.7, 1.5, 0.4], at: [4.1, 0.75, -0.6], at2: [5.2, 3.3, -6.7], fov: 44, fov2: 20, s: 2.6 }); await wait(2.4); await talk(YARD.camera); };
  if (back) { y = new Yard(); await game.show(y, 'menu'); audio.music('ward', { fade: 2, g: 0.4 }); await rover(); await fade(0, 1); return; }
  y = new Yard({ inside: true }); await game.show(y, 'menu'); audio.music('dawn', { fade: 4, g: 0.45 }); audio.tension(0.8); carDoor(); shot(y, { from: [0.84, 1.3, -2.62], to: [0.86, 1.29, -2.56], at: [1.62, 1.12, -2.1], fov: 60, s: 12 }); await card('MIDNIGHT', { sub: 'Colin\u2019s car', ms: 2200, wait: true }); await fade(1, 1.2); whimper(); y.dogLook = 0.2; await talk(YARD.first);
  let down = false; const on = e => { if (!e.repeat && (e.type !== 'keydown' || ['Space', 'KeyE', 'Enter'].includes(e.code))) down = true; }, off = () => { down = false; }; for (const n of ['pointerdown', 'keydown']) addEventListener(n, on); for (const n of ['pointerup', 'pointercancel', 'keyup', 'blur']) addEventListener(n, off); const calm = game.run(() => { y.holding = down || !!input.padHeld; return y.dead || y.calm; });
  try { ui.tip('Cover her ears', `${YARD.tip} ${input.touch ? 'Touch anywhere, and hold.' : 'Hold the [mouse button] or [Space].'}`); await wait(1.2); let ok = 0; for (let n = 0; n < 9 && ok < 5; n++) { const x = 9 + Math.random() * 15; whistle(0.3); await wait(1.25); y.burst(x, 8 + Math.random() * 5, 25); await wait(0.12); if (y.holding) { ui.sub(YARD.good[ok++], { who: 'You', ms: 1700 }); const f = y.fear; game.run(dt => { y.fear = Math.max(f - 0.19, y.fear - dt * 0.3); return y.dead || y.fear <= f - 0.19; }); if (ok === 1) ui.tip(null); } else { whimper(); y.fear = Math.min(1, y.fear + 0.1); } if (Math.random() < 0.5) { await wait(0.3); y.burst(x + 5 - Math.random() * 10, 8 + Math.random() * 5, 27); } await wait(1.5 + Math.random() * 0.8); } }
  finally { y.calm = true; ui.tip(null); for (const n of ['pointerdown', 'keydown']) removeEventListener(n, on); for (const n of ['pointerup', 'pointercancel', 'keyup', 'blur']) removeEventListener(n, off); }
  await calm; y.holding = false; y.fear = 0; pant(); y.dogLook = -0.35; await wait(1.2); await talk([YARD.end[0]]); woof(); await talk([YARD.ball]); S().dog = true; game.store(); await wait(0.6); carDoor(0.7); await fade(0, 0.8); await rover(); await fade(0, 1);
}

// ---- the final ----------------------------------------------------------------------------------------------------
async function last() {
  let v = await lastRoom(); const C = v.far, M = v.maureen; if (!S().cp) {
    if (!S().plan) { atLine(v); v.maureen.at(-1.3, BZ + 0.95, Math.PI); v.watch = V3(-1.42, 1.6, BZ); await card('THE FINAL', { sub: 'Ten past twelve', ms: 2200, wait: true }); await fade(1, 0.8); await speak(v, TWO.plan); S().plan = true; game.store(); await fade(0, 0.5); } else await card('THE FINAL', { sub: 'Ten past twelve', ms: 2200, wait: true });
    M.at(0, BZ + 0.85, 0); C.at(0.92, -1.3, -2.7); C.pz = 'stand'; C.gaze = V3(0, 1.6, BZ + 0.85); C.setMood('worry'); v.watch = V3(0, 1.6, 0.75); v.pose = START; v.snap = true; M.setMood('stern'); audio.music('ward', { fade: 3, g: 0.6 }); audio.tension(0.3); ui.bars(true); await fade(1, 1); v.turn = true; await speak(v, FINAL.ask); v.turn = false; v.pose = START;
    const O = [...(knows('car') ? [['truth', checkout]] : []), ['me', bust], ['him', wrongbed], ['none', null]], k = O[await choice(FINAL.prompt, O.map(o => FINAL[o[0]]))]; v.turn = true; if (k[1]) return k[1](v); await speak(v, FINAL.go); v.turn = false; await fade(0, 0.5); ui.bars(false); atLine(v); toLine(v); v.snap = true; await fade(1, 0.6);
  } else { v.pose = {}; v.snap = true; await fade(1, 0.7); }
  const r = await contest(v, lastRoom, { final: true }, 'final'); return r.hand ? bullseye(r.v) : gameshot(r.v, r.m);
}

const STEPS = [past, first, between, second, midnight, last];
export async function run() {
  begin(); try {
    for (;;) { const s = S(); if (s.chapter > game.reach) game.reach = s.chapter; game.stored = s; game.store(); ui.clear(); await STEPS[s.chapter](); s.chapter++; s.cp = null; }
  } catch (e) { if (e !== QUIT) { console.error(e); window.__err = e; } } finally { finish(); audio.music(null, { fade: 1.5 }); audio.beds({}, 0.6); ui.quit = null; ui.foot(null); ui.clear(); game.fade = 0; game.rate = 1; game.paused = false; }
}
// An ordinary night, before any of it happened. No gun, and nobody has to stand against anything.
export const FRIENDS = ['Colin', 'Rob', 'Marcus', 'Katie', 'Jean'];
export async function friendly(foe = 'Colin') {
  begin(); try {
    const v = await room({ foe, crowd: EVERYBODY.filter(p => p !== foe), armed: false }); v.pub.before(); v.pub.mood('smile'); v.pose = {}; v.snap = true; audio.music('dawn', { fade: 3, g: 0.6 }); audio.tension(1); v.far.at(1.0, OCHE + 0.2, Math.PI + 0.2); v.far.setMood('smile'); await fade(1, 0.8); const m = new Match(v, { stakes: false }); m.nerves[0] = 0.18; while (Math.max(...m.legs) < LEGS) { const w = await m.leg(); if (m.legs[w] < LEGS) { ui.sub(`Legs: you ${m.legs[0]}, ${foe} ${m.legs[1]}.`, { ms: 2000 }); await wait(1.2); } }
    const won = m.legs[0] > m.legs[1]; v.far.setMood(won ? 'smile' : 'laugh'); await wait(0.5); await card(won ? 'YOU WIN' : foe.toUpperCase() + ' WINS', { size: 34, ms: 3200, sub: `${m.legs[0]} \u2013 ${m.legs[1]}`, wait: true }); await fade(0, 0.8);
  } catch (e) { if (e !== QUIT) throw e; } finally { finish(); ui.clear(); audio.music(null, { fade: 1.5 }); audio.beds({}, 0.5); game.paused = false; }
}
