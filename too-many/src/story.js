// The running order. One taxi, one dinner, six players, and five people who have been watching the whole time.
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { wait, talk, choice, card, fade, speak, alive, until, QUIT, begin, finish } from '../../engine/stage.js';
import { View, V3 } from './view.js';
import { Outside, Dining, House, GLASS } from './places.js';
import { TAXI, DRINKS, FIRST_COURSE, MAIN, HAMMER, TWIST, HUNT, BET, NEEDS, PLAY, BIO, TOLD } from './words.js';
import { CAST, NAME } from './cast.js';
import { ENDS, LAST, alive as living, partner } from './state.js';
import { loser } from './games.js';
import { S, mark, knows, soft, open, dark, at, seat, voice, smile, death, clean, fill } from './scenes.js';
import { cab, crewe, drive } from './drive.js';
import { eggRace, sackRace, hoopla, hammer } from './sport.js';
import { plates } from './range.js';
import { hunt } from './hunt.js';
import { sneak } from './sneak.js';
import { off, heat, cash, wins, sunday } from './endings.js';
import { hud } from './hud.js';
import * as snd from './sounds.js';
import { one, note } from '../../engine/onelife.js';

const FIVE = Object.values(NAME), add = (v, who, x, z, ry, o = {}) => { const P = v.add(who, x, z, ry, o.y || 0, o.look); if (o.pz) P.pz = o.pz; if (o.mood) P.setMood(o.mood); return P; };
export class Title {
  constructor() { const v = this.v = new View(new Outside()); v.place.w.wave = true; this.scene = v.scene; this.cam = v.cam; this.grade = { ...v.grade, vig: 1 }; this.t = 0; const j = add(v, 'Joel', 0, -8.2, 0, { y: 0.3 }); j.stare = true; v.shot = c => { const t = this.t; c.position.set(0.4 + Math.sin(t * 0.1) * 0.3, 1.5, 9.2 - Math.sin(t * 0.07) * 0.5); c.lookAt(-1.3 + Math.sin(t * 0.09) * 0.1, 3.7, -10); c.fov = 47; }; }
  start() { ui.card(['ONE LIFE', 'TOO MANY'], { hold: true, size: 34, y: innerWidth < innerHeight ? 0.2 : 0.78, mid: 0.66, paint: 1.6 }); }
  update(dt, f) { this.t += dt; this.v.update(dt, f); } dispose() { ui.nocard(); this.v.dispose(); }
}
const dining = async (o = {}, players = living(S())) => { const v = await open(new Dining(o), { diners: true, players }); v.place.odds(v.place.list(S()), 4); return v; };
// Who do you want to bet on? You'll play as them
const pick = async who => { const k = await choice(PLAY.pick, who.map(p => fill(PLAY.row, { P: p, JOB: CAST[p].job, BIO: BIO[p] }))); snd.chip(3); return who[k]; };

// ---- the taxi ----
async function taxi() {
  await dark(TAXI.start); const v = await cab(), C = crewe(v), T = v.place; audio.music('round1', { fade: 1.5, g: 0.6 }); soft(fade(1, 1)); ui.card('ONE LIFE TOO MANY', { size: 27, ms: 2400, y: 0.36 }); await drive(v, { say: TAXI.ride, len: 38 });
  // the same road, but now somebody is dying in the back
  C.gaze = null; C.pz = 'slump'; C.setMood('fear'); audio.gasp?.(0.8); audio.music('final', { fade: 0.4, g: 0.9 }); let beat = 0; await drive(v, { say: [...TAXI.ill, ...TAXI.rush], len: 44, gap: [1.15, 1.65], fast: 27, tipAs: 'rush', ouch: null, label: 'Hospital', on(D, dt) { if ((beat -= dt) <= 0) { beat = 0.62 + D.k * 0.5; audio.heart(0.8); } } });
  hud.off(); audio.music(null, { fade: 1.5 }); await fade(0, 0.4); T.traffic([]); T.v = 0; T.in.power = 0.75; T.in.pos.set(0, 1.2, 0.2); at(v, [-0.02, 1.1, 0.02], [-0.42, 0.98, 1.1], 44); C.setMood('dead'); C.stare = true; C.k = 2; audio.beds({ wind: 0.3 }, 1); audio.breath(false, 1); await fade(1, 0.4); await wait(0.8); await talk(TAXI.dead); await alive(ui.doc(TAXI.invite)); await alive(ui.doc(TAXI.slip)); await talk(TAXI.after); await fade(0, 1);
}

// ---- five people on a terrace, and a box of old plates ----
async function drinks() {
  const s = S(); if (!s.cp) {
    const o = await open(new Outside(), { space: 'open' }), J = add(o, 'Joel', 0, -8.2, 0, { y: 0.3 }); J.pz = 'tray'; o.place.w.wave = true; at(o, [0, 1.6, 5], [0, 5, -10], 46); audio.music('ward', { fade: 2, g: 0.7 }); soft(fade(1, 0.8)); at(o, [0, 1.62, -6.4], [0, 1.95, -8.2], 44, { k: 0.9 }); await card('MOOR HOUSE', { ms: 2200, wait: true, y: 0.3 }); o.base = V3(0, 1.62, -6.4); await speak(o, DRINKS.door[0]); J.setMood('worry'); await talk(DRINKS.door[1]); audio.door(); await fade(0, 0.4);
    if (!game.seen) { ui.clear(); await alive(ui.menu(TOLD.title, [...fill(TOLD.body.slice(0, -1), { N: ENDS.length }), ...(one() ? note() : TOLD.body.slice(-1))], ['Start'], { panel: true })); game.seen = true; } mark('bet');
  }
  const v = await open(new House('Hugo'), { space: 'open' }), P = {}; for (const [n, x, z, ry] of [['Constance', -1.55, -2.1, 0.55], ['Margot', -2.5, -2.45, 0.7], ['Hugo', 1.6, -2.15, -0.5], ['Ines', 2.45, -2.5, -0.8], ['Victor', 3.0, -1.5, -1.1]]) { P[n] = add(v, n, x, z, ry, { mood: { Victor: 'stern', Ines: 'calm' }[n] || 'smile' }); P[n].gaze = V3(0, 1.62, 0.9); } for (const x of [-2.2, 0, 2.2]) v.env.light(x, 2.3, 0.1, 0xffd8a8, 1.5, 5); const eye = [0, 1.62, 0.9]; at(v, eye, [0, 1.7, -4], 60); v.base = V3(...eye); audio.music('ward', { fade: 2, g: 0.5 }); await fade(1, 0.6); v.turn = true; await speak(v, DRINKS.meet); v.turn = false; at(v, eye, [0, 2.1, -7], 64, { k: 4 }); for (const n in P) { P[n].gaze = null; P[n].looks = 1; P[n].stare = false; P[n].gaze = V3(0, 3, -9); } await wait(0.5);
  const R = await plates(v, DRINKS.during); for (const n in P) P[n].gaze = V3(...eye); v.turnTo(P.Victor); v.turn = true; await speak(v, fill(R.got > R.n * 0.45 ? DRINKS.good : DRINKS.bad, { N: R.got, ALL: R.n })); await speak(v, DRINKS.end); await fade(0, 0.6);
}

// ---- soup, and an egg-and-spoon race ----
const G1 = ['Gordon', 'Sofia', 'Amir'], G2 = ['Pauline', 'Callum', 'Ruth'];
async function first() {
  const s = S(), F = FIRST_COURSE; if (s.cp !== 'two') {
    let v = await dining({}); seat(v); audio.music('round1', { fade: 2, g: 0.35 }); soft(fade(1, 0.8)); at(v, [0, 1.3, 1.5], [0, 0.8, 0.9], 48); await card('THE FIRST COURSE', { ms: 1700, wait: true, y: 0.3 }); const k = await choice(F.soup, F.eat); s.soup = k ? 0 : 1; v.turn = true; await speak(v, k ? F.left : F.ate); v.turn = false;
    v.place.want = 1; snd.magnet(); at(v, [0.5, 1.6, 0.2], [0, 1.6, -7], 52, { k: 2 }); await wait(1.2); await talk(F.open[0]); v.turn = true; await speak(v, F.open.slice(1)); v.turn = false; at(v, [0.5, 1.6, 0.2], [0, 1.6, -7], 46, { k: 3 }); await voice(v, F.rules); await fade(0, 0.4);
    await eggRace('Sofia', G1, F.eggs, F.fell); v = await dining({ curtain: false }); seat(v); await fade(1, 0.4); await death(v, 'Gordon', { after: false }); v.place.odds(v.place.list(s), 4); await smile(v, { need: 7, hard: 0.9, say: F.smiled }); mark('two'); await fade(0, 0.5);
  }
  let v = await dining({ curtain: false, blood: 3 }); seat(v); await fade(1, 0.5); at(v, [0.4, 1.6, 0], [0, 1.6, -7], 48, { k: 3 }); await voice(v, F.two[0]); v.turn = true; await speak(v, F.two.slice(1)); v.turn = false; at(v, [0.4, 1.6, 0], [0, 1.6, -7], 44, { k: 3 }); const A = living(s).filter(n => G2.includes(n)), me = await pick(A), last = loser('race', living(s), me); await fade(0, 0.4); await sackRace(me, A, F.sacks);
  v = await dining({ curtain: false, blood: 3 }); seat(v); await fade(1, 0.4); await death(v, last); await fade(0, 0.8);
}

// ---- beef, and the hoopla ----
async function second() {
  const s = S(), M = MAIN; let v = await dining({ curtain: false, blood: 5, food: 'beef' }); audio.music('round2', { fade: 2, g: 0.35 }); if (s.cp !== 'game') {
    at(v, [0.4, 1.55, -0.6], [0.2, 1.6, GLASS], 50); soft(fade(1, 0.8)); const A = v.cast.Amir; soft(v.walk(A, 0.75, -3.62, 0, 2.2)); soft(card('THE MAIN COURSE', { ms: 2600, wait: true, y: 0.3, sub: M.plate })); at(v, [0.55, 1.6, -0.9], [0.75, 1.95, -3.62], 46, { k: 3 }); await alive(until(() => !A.path)); A.pz = 'glass'; const near = () => at(v, [0.62, 1.66, -1.7], [0.75, 1.98, -3.62], 40, { k: 4 }); near(); await speak(v, M.amir); A.pz = 'stand'; soft(v.walk(A, 2.75, -8.2, 0, 1.4));
    // Victor and his gun
    seat(v, 4); v.all = true; const V = v.cast.Victor; V.seat = false; v.p.fork.visible = false; V.setMood('stern'); V.pz = 'guard'; v.arm(V); V.at(-1.05, 1.2, 0.9); await wait(0.1); at(v, [0, 1.24, 1.62], [-0.8, 1.45, 1.3], 50, { k: 6 }); V.mark = V3(0, 1.24, 1.62); audio.cock(-0.4); await wait(0.7); await smile(v, { need: 9, hard: 1.05, say: M.fake, who: ['Victor', 'Victor', 'Constance', 'Victor'] }); V.mark = null; V.gun.g.visible = false; const [x, z, ry] = [-1.46, 0.3, Math.PI / 2]; V.at(x, z, ry, 0); V.seat = true; v.all = false; v.turn = true; await speak(v, M.pass); v.turn = false; mark('game');
  } else { seat(v); await fade(1, 0.6); }
  at(v, [0.4, 1.6, 0], [0, 1.6, -7], 48, { k: 3 }); await voice(v, M.four); at(v, [0.4, 1.6, 0], [0, 1.6, -7], 44, { k: 3 }); const A = living(s), me = await pick(A), last = loser('rings', A, me); await fade(0, 0.4); await hoopla(me, A, M.rings);
  v = await dining({ curtain: false, blood: 5, food: 'beef' }); seat(v); await fade(1, 0.4); await death(v, last); await fade(0, 0.7);
}

async function between() { await sneak(); }

// ---- trifle, a hammer, and the last event ----
async function third() {
  const s = S(); let v; if (s.cp !== 'twist' && s.cp !== 'hunt') {
    v = await dining({ curtain: false, blood: 6, food: 'trifle' }); seat(v); audio.music('round3', { fade: 2, g: 0.35 }); soft(fade(1, 0.8)); ui.card('DESSERT', { ms: 1700, y: 0.3 }); v.turn = true; await speak(v, HAMMER.back[0]); v.turn = false; at(v, [0.4, 1.6, 0], [0, 1.6, -7], 46, { k: 3 }); await voice(v, HAMMER.back[1]); if (knows('box')) await talk(HAMMER.box); const A = living(s), me = await pick(A), last = loser('hammer', A, me); await fade(0, 0.4); await hammer(me, A, ['Callum', 'Amir'].includes(me) ? HAMMER.during.map((l, i) => i === 1 ? HAMMER.him : l) : HAMMER.during, knows('box'));
    v = await dining({ curtain: false, blood: 6, food: 'trifle' }); seat(v); await fade(1, 0.4); await death(v, last); mark('twist');
  } else if (s.cp === 'twist') { v = await dining({ curtain: false, blood: 6, food: 'trifle' }); seat(v); await fade(1, 0.8); }
  if (s.cp === 'twist') {
    // They have stopped looking at the glass
    audio.music(null, { fade: 1 }); clean(v); await wait(0.3); for (const n of ['Hugo', 'Ines', 'Victor', 'Margot', 'Constance']) { const P = v.cast[n]; P.gaze = v.eye; P.still = true; P.mien = n === 'Victor' ? 'stern' : 'smile'; v.turnTo(P, 34); audio.thud(0, 0.3); await wait(0.5); } v.hush = true; seat(v, 3); v.all = true; audio.music('final', { fade: 3, g: 0.45 }); v.turn = true; await speak(v, TWIST.one); await speak(v, s.soup ? TWIST.soup.ate : TWIST.soup.left); await speak(v, TWIST.two); await alive(ui.doc(TWIST.doc)); await speak(v, HUNT.start); mark('hunt'); await fade(0, 0.3);
  }
  await hunt(HUNT.says); const o = game.view, W = o.feet; W.put(-6, 7.9, Math.PI); o.place.env.light(-6, 2, 8.6, 0xfff0d0, 1.4, 3); W.face(V3(-6, 1.25, 9.6), { fov: 60, k: 5 }); snd.chime(); await wait(0.7); await speak(o, fill(HUNT.door, { P: partner(s) })); o.mine.low = true; audio.clunk(1); await fade(0, 0.8);
}

// ---- what would you like to do? ----
async function final() {
  const s = S(), P = partner(s), v = await dining({ curtain: false, blood: 6, food: 'trifle' }); v.all = true; for (const n of living(s)) v.cast[n].setMood('cry'); add(v, 'Joel', -2.6, 1.6, 2.2, { mood: 'worry' }); v.place.odds(v.place.list(s), 1, 'YOU'); seat(v); audio.music('final', { fade: 3, g: 0.45 }); audio.tension(0.25); soft(fade(1, 0.8)); ui.card('THE LAST BET', { ms: 1700, y: 0.3 }); v.turn = true; await speak(v, BET.left.slice(0, 2)); v.turn = false; seat(v, 4); await talk(BET.left[2]);
  const miss = [...new Set(Object.keys(NEEDS).filter(k => !knows(k)).map(k => NEEDS[k]))], ok = !miss.length, fmt = miss.length > 1 ? miss.slice(0, -1).join(', ') + ' and ' + miss.at(-1) : miss[0], k = await choice(BET.prompt, [{ label: ok ? BET.off : fill(BET.need, { WHO: fmt }), off: !ok }, BET.doors, fill(BET.cash, { P }), BET.all]); ui.sub(null); await [off, heat, cash, wins][k](v, P);
}
const CH = [taxi, drinks, first, second, between, third, final];
const over = () => { finish(); audio.music(null, { fade: 1.5 }); audio.beds({}, 0.6); ui.clear(); hud.off(); game.fade = 0; game.rate = 1; game.paused = false; };
export async function run() {
  begin(); try { for (;;) { const s = S(); game.reach = Math.max(game.reach, s.chapter); mark(s.cp); await CH[s.chapter](); s.chapter++; s.cp = null; } } catch (e) { if (e !== QUIT) { console.error(e); window.__err = e; } } finally { over(); }
}
export async function free() { begin(); try { await sunday(); } catch (e) { if (e !== QUIT) { console.error(e); window.__err = e; } } finally { over(); } }
export { LAST, FIVE };
