// The running order.
import { THREE, clamp, lerp, smooth } from '../gfx/core.js';
import { game, DEFAULT, SETTINGS } from '../game.js';
import { ui } from '../ui.js';
import { audio } from '../audio/audio.js';
import { input } from '../input.js';
import { MatchView } from '../world/matchview.js';
import { Hub } from '../world/hub.js';
import { Title, Causeway } from './scenes.js';
import { ROUNDS } from './rounds.js';
import { CAST, gone, looks, losers } from './cast.js';
import { DOCS, DOC_COUNT, TALK, LOOK, CORRIDOR, DAYNAMES } from './texts.js';
import { eased } from '../tennis/opponents.js';
import { Bot } from '../tennis/bot.js';
import { POSE } from '../gfx/person.js';
import { runDrills } from './drills.js';

const S = () => game.save, V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const QUIT = Symbol('quit');
let quitting = null; // set when the player leaves from the pause menu; every await below races it
const alive = p => Promise.race([p, new Promise((_, no) => { (quitting ||= []).push(no); })]);
const wait = s => alive(game.wait(s)), fade = (v, d) => alive(game.fadeTo(v, d)), talk = l => alive(ui.talk(l)), tween = (d, f, e) => alive(game.tween(d, f, e)), choice = (t, o) => alive(ui.choice(t, o)), card = (l, o) => alive(ui.card(l, o));

// ---- cutscene helper: shots you can skip ----
class Cut {
  constructor(v) { this.v = v; ui.bars(true); this.arm(); }
  arm() { ui.wait = () => { this.skip = true; }; }
  wait(s) { return alive(game.run(dt => this.skip || (s -= dt) <= 0)); }
  shot({ from, to = from, at, at2 = at, fov = 40, fov2 = fov, s = 4, ease = smooth, shake = 0 }) { if (this.skip) return Promise.resolve(); let t = 0; const v = this.v, A = V3(...from), B = V3(...to), L = V3(...at), M = V3(...at2), P = V3(), Q = V3(); v.shot = (c, now, dt) => { t += dt; const k = ease(clamp(t / s)); c.position.copy(P.lerpVectors(A, B, k)); if (shake) { c.position.x += Math.sin(now * 1.7) * shake; c.position.y += Math.sin(now * 2.3) * shake; } c.lookAt(Q.lerpVectors(L, M, k)); c.fov = lerp(fov, fov2, k); c.updateProjectionMatrix(); }; return this.wait(s); }
  end() { ui.wait = null; this.v.shot = null; ui.bars(false); ui.sub(null); ui.nocard(); }
}

// ---- matches -------------------------------------------------------------------------------------------------------
const youLook = () => CAST.you.look;
function makeView(r, extra = {}) {
  const R = ROUNDS[r], s = S(), id = R.id, lets = s.flags['lets' + r] || 0; const next = id === 'champion' ? null : CAST[id].look;
  const dead = looks(gone(Math.min(r, 4))).reverse(); if (r === 0) dead.length = 0;
  return new MatchView({ court: R.court, near: 'you', far: id, name: s.name, hooks: R.hooks, ctx: { dead: r === 4 ? looks(gone(4)).reverse() : dead, lets: s.lets, you: youLook(), next },
    sim: { opp: eased(id, lets), games: R.games * (game.settings.length ? 2 : 1), stats: s.stats, assist: game.settings.assist, nerves: Math.max(0, R.nerves - game.nerve * 0.14), mirror: id === 'champion' ? s.log : null, ...R.sim }, ...extra });
}
const HOW = [['Your serve', 'Hold a direction to aim. [J] or [Space] tosses the ball. Press it again as the ball drops into reach, when it swells. [K] is a safer spin serve.'], ['The rally', 'Run with [WASD]. As the ball comes, hold [J] to load up. While it is held, the direction keys aim. The shot plays itself when the ball arrives.'], ['Clean hits', 'A yellow ring closes on your feet. Let go of [J] just as it meets the white one, for a cleaner, faster shot.'], ['Other shots', '[K] slice, low and slow. [L] lob, over their head. [I] drop shot. Move in to the net to volley, and smash anything high.']];
const HOWT = [['Your serve', 'Drag left to aim. Tap Drive to toss, then tap again as the ball drops into reach, when it swells. Slice is a safer spin serve.'], ['The rally', 'Drag on the left to run. As the ball comes, hold Drive to load up. While it is held, the stick aims. The shot plays itself when the ball arrives.'], ['Clean hits', 'A yellow ring closes on your feet. Let go just as it meets the white one, for a cleaner, faster shot.'], ['Other shots', 'Slice is low and slow. Lob goes over their head. Drop dies at the net. Move in to volley, and smash anything high.']];
function tutor(v) { let at = -1; game.run(() => { if (v.dead || v.over) { ui.tip(null); return true; } const n = v.sim.score.total, k = n >= 7 ? 9 : n >= 5 ? 3 : n >= 3 ? 2 : v.sim.score.server === 0 && ['ready', 'serve', 'toss'].includes(v.sim.phase) && n < 2 ? 0 : 1; if (k !== at) { at = k; k > 3 ? ui.tip(null) : ui.tip(...(input.touch ? HOWT : HOW)[k]); } return false; }); }

async function intro(v, r) {
  const R = ROUNDS[r], cut = new Cut(v), far = v.far.root.position, C = CAST[R.id]; v.manual = true; v.hideBall = true; v.near.at(0.4, 13.2, Math.PI); v.near.set(POSE.stand(0), 1); v.far.at(0, r === 4 ? -12.4 : -11.8, 0); v.far.set(POSE.stand(0), 1); fade(1, 1.4).catch(() => {});
  if (r === 0) { ui.sub('Court Nine. There is a small crowd. Three.', { ms: 3600 }); await cut.shot({ from: [11, 3.4, 16], to: [9.4, 2.6, 13], at: [-3, 1, -4], s: 4.4 }); await cut.shot({ from: [-3.6, 0.9, 1.6], to: [-3.6, 1.3, 1.6], at: [-6.6, 0.6, 0], at2: [-6.6, 2.4, 0], s: 3.2 }); }
  if (r === 1) { ui.sub('Indoors. The last time anyone changed these tubes was a while ago.', { ms: 3600 }); await cut.shot({ from: [0, 5.6, 19], to: [0, 5.0, 14], at: [0, 1, -8], s: 4 }); await cut.shot({ from: [-3.4, 0.7, 2], to: [-3.4, 1.4, 2], at: [-6.6, 0.8, 0], at2: [-6.6, 3.7, 0], s: 3.4 }); await cut.shot({ from: [3.6, 1.7, -2.6], to: [4.4, 1.7, -3.4], at: [9.6, 1.4, -6], s: 3.2, fov: 30 }); }
  if (r === 2) { ui.sub('You can hear a full house. You can see two benches.', { ms: 4000 }); audio.bed('crowd', 0.3, 1); await cut.shot({ from: [-7, 2, 17], to: [-4, 1.7, 14], at: [2, 2.4, -10], s: 4.4 }); await cut.shot({ from: [-3, 0.6, 2.4], to: [-3, 1.0, 2.4], at: [-6.6, 1, 0], at2: [-6.6, 6.4, 0], s: 4 }); audio.bed('crowd', 0, 0.2); }
  if (r === 3) { ui.sub('Centre Court. Every seat is taken. Nobody is talking.', { ms: 4200 }); await cut.shot({ from: [0, 9, 25], to: [0, 5, 20], at: [0, 5, -20], at2: [0, 2, -14], s: 4.6 }); await cut.shot({ from: [5.4, 1.8, -7], to: [6.6, 2.1, -5], at: [12.5, 2.3, -3], s: 3.4, fov: 26 }); await cut.shot({ from: [-2.8, 0.5, 2.6], to: [-2.8, 0.9, 2.6], at: [-6.6, 1, 0], at2: [-6.6, 9.6, 0], s: 4 }); }
  if (r === 4) { ui.sub('The sea has gone out. There is a court.', { ms: 4000 }); await cut.shot({ from: [0, 2.0, 26], to: [0, 1.8, 20], at: [0, 1.6, 0], s: 4.6, shake: 0.02 }); await cut.shot({ from: [-4, 0.4, 3], to: [-4, 0.4, 3], at: [-6.6, 1, 0], at2: [-6.6, 34, -2], s: 4.4 }); }
  if (r === 4) { v.far.root.rotation.y = Math.PI; await cut.shot({ from: [0.9, 1.6, -8.4], to: [0.5, 1.62, -10.4], at: [far.x, 1.5, far.z], s: 3.4, fov: 34 }); v.far.root.rotation.y = 0; audio.sub(0.8, 40, 3); await cut.shot({ from: [0.4, 1.62, -10.7], to: [0.3, 1.62, -11.0], at: [far.x, 1.6, far.z], s: 2.6, fov: 34 }); }
  else { v.far.setMood(r === 0 || r === 3 ? 'smile' : r === 1 ? 'still' : 'calm'); await cut.shot({ from: [far.x + 1.5, 1.62, far.z + 2.6], to: [far.x + 0.9, 1.62, far.z + 2.3], at: [far.x, 1.45, far.z], s: 2.4, fov: 32 }); }
  if (!cut.skip) { v.far.setMood(r === 4 ? 'blank' : r === 1 ? 'still' : 'calm'); audio.clunk(0.4); ui.card(r === 4 ? [S().name, 'V ' + S().name] : [R.title, S().name + ' V ' + C.name], { size: 30, hold: true, sub: r === 4 ? 'Challenge round. The holder does not play through.' : `${R.where}. First to ${R.games * (game.settings.length ? 2 : 1)} games.` }); await cut.wait(3); }
  cut.end(); v.manual = false; v.hideBall = false; v.far.setMood(r === 4 ? 'blank' : r === 1 ? 'still' : 'calm');
}

async function match(r) {
  const s = S(), R = ROUNDS[r];
  for (let first = true; ; first = false) {
    game.fade = 0; const v = makeView(r); game.show(v, 'match'); if (first) await intro(v, r); else { fade(1, 0.8).catch(() => {}); }
    v.pausable = true; v.play(1); if (r === 0) tutor(v); v.ump('Quiet, please. ' + (r === 4 ? 'Last ball' : 'Play'), r === 4 ? 'last ball' : 'quiet please play');
    await alive(game.until(() => v.over || v.love)); v.pausable = false; ui.tip(null);
    s.log = [...s.log, ...v.sim.log].slice(-160); s.best = Math.max(s.best, v.sim.longest); game.store();
    if (v.love) return loveAll(v);
    if (v.over.w === 0) { await won[R.id](v); return 'won'; }
    s.lets++; s.flags['lets' + r] = (s.flags['lets' + r] || 0) + 1; game.store();
    if (await lost(v, r) === 'stay') return seated(v);
  }
}

// How each of them goes.
const clunks = async (v, side, n = 3) => { for (let i = 1; i <= n; i++) { audio.clunk(1, side ? -0.1 : 0.1); v.C.power(i === n ? 0.06 : 1 - i / n * 0.8, side); await wait(0.62); } };
const pair = (v) => { v.manual = true; v.hideBall = true; v.play(0); v.crowdMode = 'none'; v.near.at(0.4, 0.56, Math.PI); v.far.at(0.28, -0.56, 0); v.near.set(POSE.shake(), 1); v.far.set(POSE.shake(), 1); v.near.racket.visible = false; v.far.racket.visible = false; for (const m of v.extras) m.root.visible = true; };
const reveal = (v) => { const s = v.C.seats.find(q => q.next); if (s) s.gone = false; return s || { x: 9, y: 1, z: 0, ry: -Math.PI / 2 }; };
const following = (v) => { v.crowdMode = () => ({ x: Math.sin(0) * 0, y: 1, z: Math.sin(v.t * 2.3) * 13 }); }; // a rally that is not happening
const won = {
  async pruitt(v) {
    v.ump('Game, set and match', 'game set and match'); audio.clap(5, 2.4, 0.8); await wait(2.2); await fade(0, 0.5); const cut = new Cut(v); pair(v); v.far.setMood('smile'); fade(1, 0.5).catch(() => {}); v.shot = c => { c.position.set(3.1, 1.6, 0.5); c.lookAt(0.3, 1.25, 0); c.fov = 38; c.updateProjectionMatrix(); };
    await talk(['Pruitt: Well! That\u2019s me done. Very well played. Very well played indeed.', 'Pruitt: That last one. Was it in?']); v.far.setMood('calm'); await talk(['Pruitt: Only I didn\u2019t hear a call.', 'He hasn\u2019t let go of your hand.']); ui.wait = null;
    await fade(0, 0.5); v.near.root.visible = false; v.far.at(0, -11.6, 0); v.far.set(POSE.stand(0), 1); v.far.racket.visible = true; v.far.setMood('calm'); v.shot = c => { c.position.set(1.2, 1.7, -1); c.lookAt(0, 1.2, -11.6); c.fov = 30; c.updateProjectionMatrix(); }; await fade(1, 0.5);
    ui.sub('Thank you, Mr Pruitt.', { who: 'Umpire', ms: 2200 }); audio.say('thank you', { pitch: 84 }); await wait(2.6); ui.sub('Please take a seat.', { who: 'Umpire', ms: 2400 }); audio.say('sit down', { pitch: 80, rate: 0.8 }); await wait(2.4); audio.beds({}); await clunks(v, undefined); audio.seat(0.5, 1.2); await wait(2.4);
    v.far.root.visible = false; const q = reveal(v); following(v); v.C.power(1); audio.beds(v.C.beds, 2); v.shot = c => { c.position.set(2, 2.0, q.z + 5); c.lookAt(q.x, q.y + 1, q.z - 1); c.fov = 32; c.updateProjectionMatrix(); }; await wait(3.2);
    ui.sub('The stand is watching a very good rally.', { ms: 3200 }); await wait(3.4); await fade(0, 1.2); void cut; cut.end();
  },
  async varga(v) {
    v.ump('Game, set and match', 'game set and match'); await wait(2); const cut = new Cut(v); v.manual = true; v.hideBall = true; v.play(0); v.near.at(0, 12, Math.PI); v.near.set(POSE.stand(0), 1); const spots = [[-1, -9], [1.5, -5], [0.4, -1.4], [0.3, 1.6], [0.2, 9.6]];
    v.shot = c => { c.position.set(0.95, 1.7, 13.6); c.lookAt(0.1, 1.38, 0); c.fov = 38; c.updateProjectionMatrix(); }; for (const [x, z] of spots) { v.C.power(0.05); await wait(0.16); v.far.at(x, z, Math.atan2(-x, 12 - z)); v.far.set(POSE.rigid(), 1); v.far.setMood('still'); v.far.lookAt({ x: 0, y: 1.6, z: 14 }, 1); v.C.power(1); audio.tick(3); await wait(0.75); }
    await talk(['Varga: Thank you. I was so tired of standing.', 'Varga: It was 1974. I had a flight to catch.']); for (const s of [1, 0]) { v.C.power(0, s); audio.clunk(1); await wait(0.6); } audio.beds({}); v.far.root.visible = false; await wait(1); audio.seat(0.4); await wait(1.8);
    const q = reveal(v); for (const t of v.C.tubes) v.C.setTube(t, t.z > -14 && t.z < 0 && t.side ? 1 : 0); v.C.power(1); following(v); v.shot = c => { c.position.set(3.4, 2.2, q.z + 3.4); c.lookAt(q.x, q.y + 1.1, q.z); c.fov = 34; c.updateProjectionMatrix(); }; audio.clunk(0.5); ui.sub('This is the first time you have seen her blink.', { ms: 3400 }); await wait(3.8); await fade(0, 0.9); cut.end();
  },
  async moss(v) {
    v.ump('Game, set and match', 'game set and match'); await wait(2.2); const cut = new Cut(v); v.manual = true; v.hideBall = true; v.play(0); while (v.sim.extras.length < 4) { v.sim.extras.push({ x: -3 + v.sim.extras.length * 1.9, z: -6 - v.sim.extras.length * 1.4 }); v.addExtra(); } const all = [v.far, ...v.extras]; v.near.at(0, 12.2, Math.PI); v.near.set(POSE.stand(0), 1); for (const p of all) { p.set(POSE.stand(0), 1); p.lookAt({ x: 0, y: 1.6, z: 14 }, 1); }
    v.shot = c => { c.position.set(0, 2.0, 6); c.lookAt(0, 1.2, -8); c.fov = 44; c.updateProjectionMatrix(); }; await talk(['Moss: Which of us was that?', 'Moss: Doesn\u2019t matter. Good. Somebody tell the others.']); ui.sub('Thank you, gentlemen.', { who: 'Umpire', ms: 2200 }); audio.say('thank you', { pitch: 78, rate: 0.8 }); await wait(2.4);
    for (const p of all) { for (let i = 0; i < 12; i++) { p.snapHead = true; p.lookAt({ x: 9.6, y: 1.4, z: -5 }, 1); } } await wait(1.4); const order = [...all]; for (const p of order) { p.root.visible = false; audio.seat(0.5 - Math.random() * 0.4, 0.9); await wait(0.55); } await wait(0.4); v.C.power(0, 1); audio.clunk(1); await wait(0.7); v.C.power(0, 0); audio.clunk(1); audio.beds({}); await wait(1.5); audio.clap(16, 3.4, 0.9, 1); await wait(3.6); await fade(0, 0.2); cut.end();
  },
  async billie(v) {
    audio.beds({ wind: 0.08 }, 0.5); ui.sub('The Umpire does not call it.', { ms: 2600 }); await wait(2.8); const cut = new Cut(v); await fade(0, 0.4); pair(v); v.far.setMood('calm'); fade(1, 0.6).catch(() => {}); v.shot = c => { c.position.set(-2.4, 1.6, 1.0); c.lookAt(0.3, 1.35, -0.3); c.fov = 34; c.updateProjectionMatrix(); };
    await talk(['Billie: \u2026You hit it where I wasn\u2019t.', 'Billie: No. No, it\u2019s all right. It\u2019s just what you do, isn\u2019t it. You see the space and you hit it there. We\u2019ve been practising that since we were six.', 'Billie: I did say I wouldn\u2019t win.', 'Billie: Tell my mum it was a cruise.']); ui.wait = null; await fade(0, 0.6);
    const q = v.C.seats.find(s => s.next); v.near.root.visible = false; v.far.root.visible = false; if (q) q.gone = false; const me = { x: 0, y: 1.6, z: 8, any: true, k: 0.05 }; v.crowdMode = (s) => s.next ? me : { x: 0, y: 1, z: Math.sin(v.t * 2.3) * 13 }; v.shot = c => { c.position.set(3.5, 2.2, q.z + 4.2); c.lookAt(q.x, q.y + 1.1, q.z); c.fov = 30; c.updateProjectionMatrix(); }; audio.seat(0.4, 1.2); await wait(0.9); await fade(1, 0.8); await wait(2.6);
    ui.sub('She is the only one of them not watching the ball.', { ms: 3600 }); await wait(4); let k = 0; await tween(2.4, t => { k = t; v.C.power(1 - 0.94 * k); }); audio.clunk(1.2); await fade(0, 0.1); cut.end(); await wait(1.4);
  },
  async champion(v) {
    v.heart = 0; audio.beds({ sea: 0.3 }, 2); ui.sub('Game.', { who: 'Umpire', ms: 1500 }); audio.say('game', { pitch: 56, rate: 0.6 }); await wait(2.4); const cut = new Cut(v); v.manual = true; v.hideBall = true; v.play(0); v.near.root.visible = false; v.far.at(0, -3.2, 0); v.far.set(POSE.stand(0), 1); v.far.racket.visible = false; v.shot = c => { c.position.set(0, 1.62, 1.1); c.lookAt(0, 1.5, -3.2); c.fov = 38; c.updateProjectionMatrix(); };
    await wait(1.6); v.far.setMood('calm'); v.far.drain(0); await wait(1); await talk(['It has your face after all. It looks so relieved.', 'You: Is it you now?', 'You: Good. I\u2019ve been on for a hundred years.']); for (const s of [1, 0]) { v.C.power(0, s); audio.clunk(1.2); await wait(0.8); } await wait(1); await fade(0, 0.6); cut.end();
  },
};

// You, losing.
async function lost(v, r) {
  const cut = new Cut(v); ui.bars(false); v.manual = false; v.noNotes = true; v.hud = () => {}; audio.beds({}, 0.4); v.heart = 0; ui.sub('Game, set and match.', { who: 'Umpire', ms: 2200 }); audio.say('game set and match', { pitch: 76 }); await wait(2.4); ui.sub('Thank you. Please take a seat.', { who: 'Umpire', ms: 2600 }); audio.say('thank you', { pitch: 72, rate: 0.8 }); v.crowdMode = 'you';
  v.shot = c => { const p = v.near.root.position; c.position.lerp(V3(p.x + 1.3, 1.7, p.z + 2.9), 0.04); c.lookAt(p.x, 1.2, p.z - 3); }; await wait(1.4); if (v.C.sideDim || v.C.masts.length) { for (let i = 0; i < 3; i++) { audio.clunk(1, 0.1); v.C.power(i === 2 ? 0 : 0.6 - i * 0.3, 0); await wait(0.6); } } else await clunks(v); ui.bug(null); audio.breath(true, 1.6); await wait(1.2); await fade(0, 0.05); v.hideBall = true; audio.seat(0, 1.4); await wait(2.2);
  // the view from the stand
  const seats = v.C.seats.filter(s => !s.gone), q = seats[0] || { x: 8, y: 0.6, z: 0, ry: -Math.PI / 2 }, sx = q.x + Math.sin(q.ry) * -0.1, sy = q.y + 1.32, sz = q.z + 0.95; v.near.root.visible = false; v.C.power(1); following(v); v.shot = (c, t) => { const a = q.ry + Math.sin(v.t * 2.3) * (Math.abs(Math.sin(q.ry)) > 0.5 ? -0.62 * Math.sign(Math.sin(q.ry)) : 0.5); c.position.set(sx, sy, sz); c.lookAt(sx + Math.sin(a) * 5, sy - 0.8, sz + Math.cos(a) * 5); c.fov = 60; c.updateProjectionMatrix(); void t; }; v.grade = { ...v.grade, sat: 0.2, vig: 1.3, grain: 0.1 }; v.far.at(0, -11, 0); audio.beds({ crowd: 0.05, wind: 0.1 }, 1); await fade(1, 1.4);
  await wait(2.4); ui.sub('You can\u2019t stop following the ball.', { ms: 2800 }); await wait(3); audio.say('let', { pitch: 88 }); ui.sub('Let.', { who: 'Umpire', ms: 1500 }); await wait(1.5); ui.wait = null; v.shot && (cut.v = v);
  const k = await choice('A let has been called. The match may be replayed.', ['Stand up', 'Stay seated']); await fade(0, 0.7); cut.end(); return k ? 'stay' : 'let';
}

// ---- endings ---------------------------------------------------------------------------------------------------------
async function ending(id, title, sub, color) { if (!game.endings.includes(id)) game.endings.push(id); S().chapter = id === 'loveall' || id === 'champion' ? 0 : S().chapter; const done = id !== 'seated'; if (done) game.save = game.stored = null; game.store(); ui.clear(); await card(title, { size: 36, hold: true, sub, color, paint: 1.6 }); await wait(6); ui.nocard(); await wait(0.8); await credits(id); throw QUIT; }
async function credits(id) { const L = [['A GAME BY', 'Nobody in particular. A small club, out of season.'], ['SIXTEEN PLAYED', id === 'loveall' ? 'Sixteen went home.' : id === 'walkover' ? 'Fifteen stayed.' : 'Sixteen are seated.'], ['LOVE', 'from the French, or the Dutch, or nothing. Nobody knows. It means nothing. It means nobody has scored yet.']]; for (const [a, b] of L) { await card(a, { size: 20, ms: 4200, sub: b, wait: true }); await wait(0.4); } const n = game.endings.length; await card(n === 4 ? 'ALL FOUR' : `${n} OF 4`, { size: 16, ms: 2600, sub: n === 4 ? 'You have seen everything we have. Thank you for playing.' : 'ways it can end', wait: true }); }
async function loveAll(v) {
  v.sim.hold = true; v.hud = () => {}; ui.bug(null); audio.beds({}, 0.3); const cut = new Cut(v); v.slow = 0.35; v.flash = 0; await tween(1.6, k => { v.slow = 0.35 - 0.33 * k; }); v.frozen = true; const b = v.ball.position.clone(); v.shot = (c) => { c.position.lerp(V3(b.x + 1.6, b.y + 0.3, b.z + 4.6), 0.02); c.lookAt(b.x, b.y, b.z); }; ui.sub('Forty.', { ms: 2600 }); await wait(3.2);
  for (const s of v.C.seats) s.gone = true; ui.sub('The ball does not come down.', { ms: 3000 }); await wait(3.6); audio.beds({ sea: 0.3, wind: 0.12 }, 4); let f = 0; await tween(2.5, k => { f = k; v.flash = k * 0.9; }); game.screen.u.uFadeC.value.set(1, 0.98, 0.86); await fade(0, 0.3); v.flash = 0; cut.end(); v.manual = true; v.shot = null; v.hideBall = false; v.frozen = true; await wait(1.4); const cut2 = new Cut(v);
  v.near.at(-0.45, 13.2, 0.1); v.far.at(0.45, 13.25, -0.1); v.near.set(POSE.sit(0), 1); v.far.set(POSE.sit(0), 1); v.near.root.position.y = v.far.root.position.y = -0.38; v.near.racket.visible = v.far.racket.visible = false; v.far.setMood('smile'); v.near.setMood('smile'); v.C.umpire.root.visible = false; v.ball.position.set(0, 0.09, 13.9); v.balls = () => { v.ball.position.set(0, 0.08, 14.0); v.ball.scale.setScalar(0.07); for (const m of [...v.trail, v.ring, v.foot, v.close]) m.visible = false; v.bshadow.visible = true; v.bshadow.position.set(0, 0.026, 14.0); }; v.C.warm(1);
  v.shot = (c, t) => { c.position.set(Math.sin(t * 0.08) * 0.4, 1.12, 17.5); c.lookAt(0, 0.62, 12); c.fov = 38; c.updateProjectionMatrix(); }; await fade(1, 3); game.screen.u.uFadeC.value.set(0, 0, 0); await wait(1.5); audio.theme({ from: 25, to: 40, beat: 0.78, g: 0.4 });
  await talk(['Billie: Did we win?', 'You: I don\u2019t think anybody scored.', 'Billie: There\u2019s people on the causeway. Loads of them. In their whites.', 'Billie: That\u2019s Lorna! That\u2019s Lorna\u2014 LORNA!', 'Billie: \u2026God. My arm.', 'Billie: Same time tomorrow?']); await wait(1.6); ui.wait = null; await fade(0, 2.2); cut2.end(); await ending('loveall', 'LOVE ALL', 'The Invitational was not held again. It had been a great success.', '#d8f03a');
}
async function seated(v) { void v; ui.clear(); audio.beds({ crowd: 0.06 }, 2); await wait(1); await ending('seated', 'SPECTATOR', 'The next match is about to begin. It is always about to begin.'); }
async function walkover() {
  const c = new Causeway('away'); game.fade = 0; game.show(c, 'walk'); await fade(1, 1.6); const L = [[18, 'The road is dry. The posts are wet to the height of your chest.'], [52, 'Behind you, somebody bounces a ball. Twice, three times. The way you do before a serve.'], [92, 'Then nothing. She is waiting for you to be ready.'], [135, 'You could still hear it from here, if there was anything to hear.'], [175, 'Umpire: Walkover.']]; for (const [d, t] of L) { await alive(game.until(() => c.d > d)); if (d === 52) for (let i = 0; i < 3; i++) setTimeout(() => audio.bounce({ surf: 'grass', v: 0.5, dist: 0.9 }), i * 520); const m = /^Umpire: (.*)/.exec(t); ui.sub(m ? m[1] : t, { who: m ? 'Umpire' : '', ms: 4200 }); if (m) audio.say('game', { gain: 0.4 }); }
  await alive(game.until(() => c.d > 215)); c.held = true; await fade(0, 2.5); audio.beds({}, 2); await wait(1); await alive(ui.doc({ title: 'NETHERSEA', head: 'Lawn Tennis & Convalescent Club, est. 1911', foot: 'B. Marsh, Champion', size: 11, body: `Dear ${title(S().name)},\n\nThe Committee has watched your progress with pleasure and offers you the last place in the draw for next year's Invitational.\n\nYour room is number sixteen.\n\nI have asked them to keep it as you left it.\n\nPlease come. I only want somebody to hit with.` })); await ending('walkover', 'WALKOVER', 'You are alive. The invitation comes every October. It is in her handwriting.');
}
async function champion() {
  await card('CHAMPION', { size: 40, ms: 3800, sub: '1927  1928  1929  1930  1931  1932  1933 \u2026' }); await wait(0.6); const v = new MatchView({ court: 'nine', near: 'champion', far: 'you', name: S().name, ctx: { dead: [], lets: 0, you: youLook() }, sim: { games: 9 } }); v.manual = true; v.hideBall = true; v.near.at(0, 12.6, Math.PI); v.near.set(POSE.ready(0), 1); v.near.drain(1); v.far.at(0, -12, 0); v.far.set(POSE.stand(0), 1); v.far.setMood('calm'); v.near.setMood('blank'); game.show(v, 'menu'); const cut = new Cut(v); v.crowdMode = 'cam'; v.grade = { ...v.grade, sat: 0.35 };
  fade(1, 2).catch(() => {}); ui.sub('A year is not long. You only have to stand here.', { ms: 4200 }); await cut.shot({ from: [0.7, 1.75, 15.2], to: [0.35, 1.68, 13.7], at: [0, 1.3, -12], s: 5.5, fov: 34, fov2: 22 }); ui.sub('It\u2019s the qualifier. They look tired. It was a long drive.', { ms: 4200 }); await cut.wait(4.6); ui.sub('They look like they might be the one who just wants to knock up.', { ms: 4600 }); await cut.wait(5); ui.sub('Play.', { who: 'Umpire', ms: 1800 }); audio.say('play', { pitch: 80 }); await cut.wait(2); await fade(0, 1); cut.end(); await ending('champion', 'ONE LIFE', 'You have the only prize worth having. You will have it for as long as it takes.');
}
const title = n => n[0] + n.slice(1).toLowerCase();

// ---- the clubhouse ---------------------------------------------------------------------------------------------------
const LOSTNAMES = d => losers(d - 1).filter(x => x !== 'you').map(i => CAST[i].full);
function hub(day, night) {
  const s = S(), key = 'd' + day + (night ? 'n' : ''); let done; const finished = new Promise(r => { done = r; }); const on = {}; const said = {};
  const h = new Hub({ day, night, name: s.name, docs: true, on });
  Object.assign(on, {
    say: l => talk(l),
    async doc(id) { await alive(ui.doc(DOCS[id])); if (!s.found.includes(id)) { const n = game.nerve; s.found.push(id); game.store(); if (game.nerve > n) { ui.sub('Your hands feel steadier.', { ms: 2800, y: true }); } } },
    async talk(id, p) { if (night && id === 'pell') { p.turned = false; await talk(['Mrs Pell: Goodnight, dear.', 'Her back is to you. She is writing in the register. She has been writing for some time.']); p.turned = true; return; } const T = TALK[day][id] || [['They are looking at their plate.']], n = said[id] = said[id] ?? 0; const lines = T[Math.min(n, T.length - 1)]; said[id]++; if (id === 'varga' && day === 1) { p.P.setMood('still'); } await talk(lines); if (id === 'takeda' && day === 1) s.flags.lines = 1; },
    async look(id) { if (id === 'phone') { audio.ui(1); if (day === 1) { audio.piano(66, 0.25); setTimeout(() => audio.piano(74, 0.2), 700); setTimeout(() => audio.piano(73, 0.2), 1400); } if (day === 2) for (let i = 0; i < 6; i++) setTimeout(() => (i % 2 ? audio.bounce({ dist: 1, v: 0.4 }) : audio.hit({ dist: 1, power: 0.2 })), i * 600); if (day === 3) audio.breath(true, 1.5); if (h.ringing) { h.ringing = false; clearInterval(h.ri); await talk(['A woman\u2019s voice, hoarse, very close to the receiver.', '\u201C\u2026thirty-six. Thirty-seven. Thirty-eight. Thirty-nine\u2014\u201D', 'A ball bouncing. Once. Twice.', '\u201COh,\u201D says the voice. \u201COh, Tom. We were nearly there.\u201D']); return; } if (day === 4) audio.say('love all', { gain: 0.5, pitch: 120 }); } if (id === 'clock') { audio.tick(2); } if (id === 'register' && day >= 2) audio.paper(); if (id === 'mirror' && day >= 3) audio.breath(true, 0.8, 0); await talk(LOOK[id][day]); },
    async draw() { const l = night || day > 1 ? LOSTNAMES(night ? day : day - 1) : []; const n = [16, 8, 4, 2, 1][night ? day : day - 1]; await talk(day === 1 && !night ? ['The draw. Sixteen names, painted by hand in yellow.', `${title(s.name)} plays Pruitt. If you win: Varga or Oyelaran. Billie Marsh is in the other half.`] : day === 4 && night ? ['One name left in yellow. It\u2019s yours.', 'CHAMPION: they have finished painting it.'] : [`${n} left. ${l.slice(0, 3).join(', ')}${l.length > 3 ? ' and the rest' : ''}: crossed out. The yellow has been scraped off each of them, very carefully, with a blade.`]); },
    async photo(y) { const L = { 1927: '1927. A woman holding a cup as though it might bite. Nobody in the stand behind her is looking at the camera.', 1938: '1938. Finalists. The one on the left has your haircut.', 1951: '1951. The stand is fuller.', 1974: '1974. There is a tall woman at the edge, blurred. Every other face is sharp.', 2017: '2017. The stand goes back further than the lens can hold.' }; await talk([(L[y] || `${y}. Two players, one umpire. The chair is out of frame.`) + (day >= 3 && !(night && day === 4) ? ' They are all looking to their left. So is everybody in the next one.' : '') + (day === 4 && night ? ' There is nobody in it.' : '')]); },
    corridor() { ui.sub(night && day === 1 ? 'You don\u2019t remember it being this quiet.' : CORRIDOR[day], { ms: 3800 }); },
    async front() { if (day === 4 && !night) { const k = await choice('The tide is out. The road is dry all the way to the mainland. Billie would be given a walkover.', ['Stay', 'Leave Nethersea']); if (k === 1) { await fade(0, 1); done('walkover'); } return; } if (day === 4 && night) { audio.door(); await fade(0, 1); done('flat'); return; } await talk(['The front door. Through the glass, where the road was, there is only water.']); },
    async bed() { if (night) { const k = await choice('', ['Sleep', 'Not yet']); if (k === 0) { await fade(0, 1.6); done('sleep'); } } else await talk([day >= 3 ? 'The bed. There is a white line painted across the carpet beside it. It is dry.' : 'It is a good bed.']); },
    async window() { await talk([night ? ['', 'Out on the terrace somebody is painting a line by floodlight. He walks backwards. He does not look round.', 'There\u2019s a rally going on out there. You can hear it. The court is empty.', 'Forty yards off, the practice court. It was sixty yards off yesterday.', 'The court is right outside.'][day] : ['', 'Fog. A court. A post where the road begins.', 'Fog. The court seems nearer than the fog ought to allow.', 'You could reach out and touch the net.', 'Clear, for once. You can see the road.'][day]]); },
    async tape() { if (!night) { await talk(['The television is off. It is warm.']); return; } if (day === 4) { await talk(['The tape is labelled with today\u2019s date and the word LAST. The machine will not take it.']); return; } await tape(h, day); },
    async machine() { if (night) { await talk([['', 'It is switched off at the wall. It is pointing at you.', 'It is full. You heard it run dry this afternoon.', 'You put your hand on it. It is breathing, or it is cooling down.', 'It is empty.'][day]]); return; } if (day === 4) { await talk(['There is nothing left to practise.']); return; } const u = s.flags['drill' + day] || 0; if (u >= 2) { await talk(['The machine is empty and the light is going. That\u2019s enough for today.']); return; } const k = await choice(`The ball machine. ${2 - u} ${u ? 'basket' : 'baskets'} left today.`, [`Serving  (Power ${s.stats.power})`, `Placement  (Control ${s.stats.control})`, `Footwork  (Legs ${s.stats.legs})`, 'Leave it']); if (k === 3) return; s.flags['drill' + day] = u + 1; done(['drill', ['power', 'control', 'legs'][k]]); },
    async players() { if (night) { await talk(['Locked. On the other side somebody is folding chairs. Or unfolding them.']); return; } if (day === 1 && !s.flags.drill1) { const k = await choice('You haven\u2019t warmed up. There is a ball machine on the terrace, at the far end of the corridor.', ['Play the match anyway', 'Go and practise first']); if (k) return; } const k = await choice(['', 'Round one. Gerald Pruitt.', 'Quarter-final. Ilona Varga.', 'Semi-final. T. Moss.', 'The final. Billie is lacing her shoes and not looking up.'][day], ['Walk out', 'Not yet']); if (k === 0) { audio.door(); await fade(0, 0.8); done('match'); } },
    terrace() { if (!on.t1) { on.t1 = 1; if (night) ui.sub(['', 'One ball. Nobody.', 'Somebody has been serving. The balls are all on the one side.', 'The net is higher than it was.', ''][day], { ms: 3400 }); else if (day === 1) ui.sub('The practice court. The sea is behind the fog somewhere, breathing.', { ms: 3600 }); } },
    ward() { if (!on.w1) { on.w1 = 1; ui.sub('WARD TWO. Twelve beds, made.', { ms: 3200 }); } },
    tick: haunt(day, night, s),
  });
  h.finished = finished; return h;
}
// Things that happen while you are only walking about.
function haunt(day, night, s) {
  let t = 0, next = 9, rally = 0, side = 0; return (h, dt) => {
    t += dt; const c = h.z === h.zones[1];
    if (night && day === 2 && !h.rang && h.pos.z > -h.L * 0.5 && t > 7) { h.rang = h.ringing = true; const go = () => { if (h.ringing && game.view === h) audio.ring(); else clearInterval(h.ri); }; go(); h.ri = setInterval(go, 3200); ui.sub('In the lobby, the telephone is ringing.', { ms: 3000 }); }
    if (h.z.env !== h.out && day >= 1 && (night || day > 1)) { rally -= dt; if (rally <= 0 && (h.rl ??= 6 + day * 3) > 0) { h.rl--; side ^= 1; audio.hit({ power: 0.2, dist: 1, pan: side ? 0.4 : -0.4, muffled: 0.8 }); setTimeout(() => audio.bounce({ surf: 'hard', dist: 1, v: 0.35, pan: side ? -0.3 : 0.3 }), 620); rally = 1.15; if (h.rl === 0) rally = 24; } else if (rally <= 0) { h.rl = 5 + Math.random() * 12 | 0; rally = 1; } }
    if ((next -= dt) > 0) return; next = 16 + Math.random() * 20; const r = Math.random();
    if (r < 0.35) audio.horn(night ? 0.8 : 0.6); else if (night && c && r < 0.6) { h.cut = 0; audio.clunk(0.8); setTimeout(() => { h.cut = 1; audio.clunk(0.5); figure(h, day); }, 900); } else if (night && r < 0.8) audio.seat(Math.random() * 1.4 - 0.7, 0.4); else if (day > 1) audio.step('lino', 0.35, Math.random() < 0.5 ? -0.8 : 0.8); void s;
  };
}
// Somebody at the far end, facing the wall. Gone the next time the lights blink.
function figure(h, day) { if (day < 2 || h.fig && !h.fig.over) { if (h.fig && !h.fig.over) { h.fig.p.P.root.visible = false; h.fig.over = true; } return; } if (h.fig) return; const z = Math.max(-h.L + 2, h.pos.z - 17), id = day === 2 ? 'pruitt' : day === 3 ? 'varga' : null; if (!id || h.pos.z < -h.L + 10) return; const p = h.person(h.zones[1].env, id, 0.7, z, Math.PI, 'rigid', { talk: false, solid: false, turned: true }); p.P.drain(1); h.fig = { p }; }

async function tape(h, day) {
  await fade(0, 0.5); const R = ROUNDS[day - 1]; h.lock = true; const old = h.dispose; h.dispose = () => {}; const v = new MatchView({ court: R.court, near: 'you', far: R.id, name: S().name, hooks: {}, ctx: { dead: looks(gone(day - 1)), lets: S().lets, you: youLook() }, sim: { games: 9, opp: eased(R.id, 0) } }); v.bot = new Bot({ skill: 0.8 }); v.noNotes = true; v.noApplause = true; v.hud = () => {}; v.call = () => {}; v.ump = () => {}; v.play(1); v.noRing = true; v.grade = { ...v.grade, vhs: 1, sat: 0.45, vig: 1.1, grain: 0.14 }; audio.beds({ tape: 0.8 });
  const P = [[11.5, 4.4, 19], [-10.4, 5.6, 20], [10.8, 5, 19]][day - 1]; let z = 0; v.shot = (c, t) => { c.position.set(P[0], P[1], P[2]); c.lookAt(Math.sin(t * 0.3) * 0.5, 0.8, 1 - z * 4); c.fov = 40 - z * 27; c.updateProjectionMatrix(); }; game.show(v, 'menu'); ui.sub(['', 'ROUND ONE', 'QUARTER-FINAL', 'SEMI-FINAL'][day] + '. Today\u2019s date.', { ms: 3200 }); await fade(1, 0.4); await wait(9); ui.sub(['', 'Whoever is holding the camera is behind the fence. There was nobody behind the fence.', 'You don\u2019t remember a camera. You don\u2019t remember winning that point.', 'This is a different match. You lose this one.'][day], { ms: 4400 }); await wait(4.6); v.crowdMode = 'cam'; v.sim.hold = true; await tween(3.2, k => { z = k; v.slow = 1 - k * 0.98; v.near.lookAt(v.cam.position, 1, 3.1); v.near.snapHead = true; }); v.manual = true; for (let i = 0; i < 30; i++) v.near.lookAt(v.cam.position, 1, 3.1); await wait(1.1); audio.tick(4); game.fade = 0; await wait(0.7); h.dispose = old; h.lock = false; await alive(game.show(h, 'walk')); h.z = null; h.enter(h.zone()); await fade(1, 0.6);
}

async function day(n, night) {
  const s = S(); let start = true, spot = null;
  for (;;) {
    game.fade = 0; const h = hub(n, night); if (spot) { h.pos = { x: 1.3, z: h.cz - 7 }; h.yaw = 0; h.enter(h.zone()); spot = null; } game.show(h, 'walk'); h.lock = true;
    if (start) { if (!night) { audio.beds({}, 0.3); if (n > 1) await wait(0.6); await card(DAYNAMES[n], { size: 40, ms: 2800, sub: ['', '16 in the draw', '8 in the draw', '4 in the draw', '2 in the draw'][n], subY: true }); } h.z = null; h.enter(h.zone()); }
    await fade(1, 1.2); h.lock = false;
    if (start) { const L = night ? ['', 'Your room is number sixteen. End of the corridor.', 'Your room is at the end of the corridor.', 'Your room is at the end. It must be.', 'There is a line painted on the floor. It goes to the front door.'][n] : ['', '', 'The players\u2019 door is in the locker room. Your match is whenever you walk through it.', '', ''][n]; if (L) ui.sub(L, { ms: 4200 }); if (n === 1 && !night) { ui.tip('Looking around', input.touch ? 'Drag left to walk and right to look. Tap Look on anything that has a name. The players\u2019 door is in the locker room, first right.' : '[WASD] to walk, mouse or arrow keys to look. Click the picture to hold the mouse. [E] on anything that has a name. Your match is through the players\u2019 door in the locker room.'); let tt = 0; game.run(dt => (tt += dt) > 16 || h.bob > 7 || game.view !== h).then(() => { if (game.view === h) ui.tip(null); }); } }
    start = false; const r = await alive(h.finished); ui.tip(null); ui.sub(null); clearInterval(h.ri);
    if (Array.isArray(r)) { await fade(0, 0.6); const got = await alive(runDrills(r[1], s, alive)); s.stats[r[1]] = clamp(s.stats[r[1]] + got, 0, 5); game.store(); await fade(0, 0.5); spot = true; continue; } return r;
  }
}

async function arrive() {
  const s = S(); ui.clear(); await alive(ui.doc({ ...DOCS.invite })); if (!s.found.includes('invite')) s.found.push('invite'); const c = new Causeway('drive'); game.fade = 0; game.show(c, 'menu'); c.shot = 1; const cut = new Cut(c); await fade(1, 2); const L = [[1.2, 'Four hours. The last hour had no other cars in it.', 4.2], [6.2, 'The causeway is passable for two hours. The sea is punctual.', 4.4], [12.5, 'You have never won anything bigger than a county plate.', 4], [18.5, 'They wrote to you by name.', 3.4]]; let i = 0; await alive(game.run(() => { if (cut.skip) return true; if (i < L.length && c.t > L[i][0]) { ui.sub(L[i][1], { ms: L[i][2] * 1000 }); i++; } if (c.t > 14 && !c.hn) { c.hn = 1; audio.horn(1); } return c.t > 23.5; }));
  ui.sub(null); await fade(0, 1.2); cut.end(); audio.door(); await wait(1); await card(['NETHERSEA'], { size: 30, ms: 2600, sub: 'Lawn Tennis & Convalescent Club' }); }
async function flat() {
  const c = new Causeway('out'); game.fade = 0; game.show(c, 'walk'); await fade(1, 2); const L = [[10, 'The tide has gone out much further than it should.'], [50, 'There are lamps, where the sea was.'], [100, 'You can hear them all sitting down. No. Standing up.'], [160, 'You know how this one plays. You have been showing it all week.'], [215, 'One court.']]; for (const [d, t] of L) { await alive(game.until(() => c.d > d)); ui.sub(t, { ms: 4200 }); if (d === 100) audio.clap(30, 0.3, 0.5, 1); } await alive(game.until(() => c.d > 252)); c.held = true; audio.sub(1, 38, 4); await fade(0, 1.4); await wait(0.8); }

// ---- running order ---------------------------------------------------------------------------------------------------
export const CHAPTERS = ['Monday', 'Round one', 'Monday night', 'Tuesday', 'Quarter-final', 'Tuesday night', 'Wednesday', 'Semi-final', 'Wednesday night', 'Thursday', 'The final', 'Thursday night', 'The Flat', 'Champion'];
export async function run() {
  const s = S(); quitting = []; try {
    for (;;) {
      game.stored = s; game.store(); const c = s.chapter, n = Math.floor(c / 3) + 1, k = c % 3; let r;
      if (c === 0) { if (!s.flags.arrived) { await arrive(); s.flags.arrived = 1; } r = await day(1); } else if (c === 12) { await flat(); r = await match(4); } else if (c === 13) { await champion(); } else if (k === 0) r = await day(n); else if (k === 1) r = await match(n - 1); else r = await day(n, true);
      if (r === 'walkover') await walkover(); s.chapter++;
    }
  } catch (e) { if (e !== QUIT) throw e; } finally { quitting = null; game.tasks.clear(); ui.clear(); audio.stopTheme(); game.rate = 1; }
}
export const quit = () => { for (const f of quitting || []) f(QUIT); };
export async function exhibition(r) { // just tennis
  quitting = []; const keep = game.save; game.save ||= structuredClone(DEFAULT); try { const v = makeView(r, r === 4 ? {} : { hooks: r === 1 || r === 2 ? ROUNDS[r].hooks : {} }); if (r === 3) v.sim.kind = false; game.fade = 0; game.show(v, 'match'); v.pausable = true; v.play(1); await fade(1, 0.8); tutor(v); await alive(game.until(() => v.over)); await wait(1.4); await card(v.over.w ? 'DEFEAT' : 'VICTORY', { ms: 2600, sub: `Longest rally: ${v.sim.longest}` }); await fade(0, 0.7); } catch (e) { if (e !== QUIT) throw e; } finally { quitting = null; game.save = keep; game.tasks.clear(); ui.clear(); }
}
export { Title, DOC_COUNT, SETTINGS, HOW, HOWT };
