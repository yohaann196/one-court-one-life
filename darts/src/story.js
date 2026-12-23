// The first night's first match. Everybody here is a grown-up, and one of them killed Katie Tull.
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, talk, choice, card, fade, speak, alive } from '../../engine/stage.js';
import { DartsView, V3 } from './view.js';
import { Match, practice } from './match.js';
import { LEGS } from './board.js';
import { BZ, OCHE } from './pub.js';

const START = { eye: V3(0, 1.6, 1.15), at: V3(0, 1.42, -2.4), fov: 48 };
export class Title {
  constructor() { const v = this.v = new DartsView({ crowd: false, armed: false }); this.scene = v.scene; this.cam = v.cam; this.grade = v.grade; v.far.root.visible = false; v.far.shadow.visible = false; this.t = 0; v.shot = c => { const t = this.t; c.position.set(-0.55 + Math.sin(t * 0.13) * 0.12, 1.55, -0.9); c.lookAt(-0.42 + Math.sin(t * 0.1) * 0.05, 1.98, BZ); c.fov = 40; }; }
  start() { ui.card(['ONE DART,', 'ONE LIFE'], { hold: true, size: 40, y: 0.24, paint: 1.6 }); }
  update(dt, f) { this.t += dt; this.v.update(dt, f); } dispose() { ui.nocard(); this.v.dispose(); }
}
const stage = async () => { ui.clear(); game.fade = 0; const v = new DartsView(); v.pausable = true; v.pose = START; v.snap = true; await game.show(v, 'match'); return v; };

async function opening(v) {
  const M = v.maureen, C = v.far; M.at(0, BZ + 0.85, 0); M.home = null; C.at(0.92, -1.3, -2.7); C.pz = 'stand'; C.gaze = V3(0, 1.6, BZ + 0.85); C.setMood('worry'); v.watch = V3(0, 1.6, 0.75); v.pub.watch.set(0, 1.6, BZ + 0.85); ui.bars(true); audio.music('ward', { fade: 4, g: 0.6 }); audio.tension(0.25);
  await alive(ui.card('NEW YEAR\u2019S EVE', { sub: 'The Lamb. A pub on the moor, twenty to ten at night.\nThe snow has closed the road.', ms: 3600, wait: true })); await fade(1, 1.6); await wait(0.6); M.setMood('stern');
  await speak(v, ['Maureen: I\u2019ve locked the doors. So you may as well sit down and listen.', 'Maureen: A year ago tonight, my daughter Katie walked home from this pub. She was twenty-two.', 'Maureen: Somebody hit her with their car on Lamb Lane, and drove off. She lay there for forty minutes before she died.', 'Maureen: The police never found out who did it. But only eight people drove down that lane that night. I\u2019ve spent a whole year finding out who they were.', 'Maureen: It was the eight of you. That\u2019s why I invited you here.']);
  C.gaze = V3(0, 1.6, BZ + 0.85); await speak(v, ['Colin: Maureen, love. Put the gun down, and let\u2019s talk about this.', 'Maureen: One of you killed my daughter. If that person admits it now, everybody else can go home.']); v.pose = { ...START, fov: 58 }; v.pub.mood('fear'); await wait(2.6);
  await alive(talk(['Nobody says anything.', 'You drove home down Lamb Lane that night. You\u2019d been drinking, and you don\u2019t remember any of it.', 'In the morning there was a dent in your front bumper. You paid a garage to fix it, and you\u2019ve never told anybody.']));
  await speak(v, ['Maureen: No? All right. Then we\u2019ll play darts. Katie loved darts.', 'Maureen: Two of you will play at a time. The winner stays alive. I shoot the loser.', 'Maureen: We\u2019ll carry on until only one of you is left. By then I\u2019ll have shot seven people, so I\u2019ll almost certainly have shot the right one.', 'Maureen: Colin, you\u2019re playing first. And you\u2019re playing against him.']);
  await fade(0, 0.7); ui.bars(false); M.at(1.95, 0.35, -2.2); v.watch = null; C.at(1.0, OCHE - 0.1, -1.2); C.gaze = V3(0, 1.66, OCHE + 0.42); C.setMood('worry'); v.pub.watch.set(0.4, 1.5, OCHE); v.pose = { eye: V3(0, 1.66, OCHE + 0.42), at: V3(1.0, 1.58, OCHE - 0.1), fov: 40 }; v.snap = true; await fade(1, 0.7);
}
async function colin(v) {
  await speak(v, ['Colin: Hello. We\u2019ve met, haven\u2019t we? I\u2019m Colin. I drive the school bus.', 'Colin: It wasn\u2019t me, by the way. I expect everybody\u2019s going to say that.']); const asked = new Set();
  for (;;) { const O = [['night', 'Ask him what he remembers about that night.'], ['good', 'Ask him if he\u2019s any good at darts.'], ['go', 'Start the match.']].filter(o => !asked.has(o[0])), k = O[await choice('Colin is waiting for you to say something.', O.map(o => o[1]))][0]; if (k === 'go') break; asked.add(k);
    if (k === 'night') { await speak(v, ['Colin: I left at about twenty to twelve. I drove slowly, because of the ice. I never saw anybody walking.', 'Colin: But there was a car behind me, and it only had one headlight working. I told the police. They never found it.']); await alive(talk(['Both of your headlights were working. At least, you think they were.'])); (game.found ||= new Set()).add('headlight'); }
    else await speak(v, ['Colin: I\u2019ve been in the Thursday team for thirty-one years.', 'Colin: We\u2019ve come last in twenty-eight of them.']);
  }
  await speak(v, ['Maureen: You can have three practice darts. I want it to be fair.']); v.far.gaze = null; v.pub.watch.set(0, 1.5, OCHE); v.walk(v.far, 1.0, OCHE + 0.2, Math.PI + 0.2);
}
async function hisEnd(v, m) {
  const C = v.far, M = v.maureen; ui.bug(null); audio.music(null, { fade: 1.5 }); await fade(0, 0.5); v.pull(); v.turn = true; v.zoom = 0; C.path = null; C.at(0.05, BZ + 0.62, 0.05); C.dart = false; C.pz = 'kneel'; C.set({ y: 0.52 }, 1); C.shaky = 2; C.setMood('cry'); C.gaze = V3(-0.5, 1.6, -0.9); M.at(0.95, -1.15, -2.7); v.watch = null; v.pose = { eye: V3(-0.55, 1.5, -0.95), at: V3(0.05, 1.2, BZ + 0.62), fov: 42 }; v.snap = true; v.pub.watch.set(0, 1.1, BZ + 0.6); v.pub.mood('fear'); ui.bars(true); await fade(1, 0.6);
  await speak(v, ['Maureen: Was it you, Colin?', 'Colin: No. I swear on my life, Maureen. I used to give Katie a lift to school every morning. She sat right at the front.', 'Colin: She used to save me the last biscuit.']);
  await speak(v, m.cold ? ['Colin: You. You stuck a dart in me and you didn\u2019t even say sorry. But I haven\u2019t got anybody else to ask.', 'Colin: My dog\u2019s in the car.'] : ['Colin: Listen. Please. My dog\u2019s in the car.']); await speak(v, ['Colin: Her name\u2019s Peggy. She\u2019s scared of the fireworks. Somebody has to sit with her at midnight. Will you do it?']);
  const k = await choice('Colin is waiting for you to answer.', ['\u201cI\u2019ll sit with her. I promise.\u201d', '\u201cI\u2019m sorry, Colin.\u201d', 'Say nothing.']); v.turn = false; v.pose = { ...v.pose, at: V3(0.32, 1.26, BZ + 0.7), fov: 48, k: 2 }; M.setMood('stern'); v.mark = v.head(C); C.setMood('plead');
  const last = ['She likes it if you hold her ears. Just hold her ears, and tell her\u2014', 'Then leave the window open a bit. So that she can\u2014', 'Please. She\u2019s only little. She won\u2019t understand why I\u2014'][k]; v.say(C, 'Colin', last); await wait(0.6 + last.length * 0.045); ui.sub(null); C.talking = 0; C.setMood('fear'); v.mark = v.head(C); v.fire(C); ui.lens(22); v.pub.mood('cry', 'headhands'); await wait(0.4); audio.scream(420, { dist: 0.3, pan: -0.5 }); audio.panic(5); await wait(4.2); v.mark = null; M.setMood('calm');
  v.turn = true; await speak(v, ['Maureen: There\u2019s a receipt in his coat, from the petrol station in town. It\u2019s from a year ago tonight, at ten to twelve.', 'You: What does that mean?', 'Maureen: Katie was hit at midnight. Colin was already in town by then. It wasn\u2019t him.', 'You: So you shot him for nothing.']); await wait(0.8); M.setMood('stern'); v.watch = V3(-0.5, 1.6, -0.75); await wait(0.9); await speak(v, ['Maureen: Then it was one of you. Who\u2019s playing next?']); await wait(0.5); await fade(0, 1.6); if (k === 0) await alive(ui.card('PEGGY', { sub: 'You promised.', ms: 2600, y: 0.4 })); ui.bars(false); return k;
}
async function yourEnd(v) { // and then you try again, from the leg you just lost
  const C = v.far, M = v.maureen; ui.bug(null); audio.music(null, { fade: 1 }); await fade(0, 0.4); v.pull(); v.turn = true; v.zoom = 0; C.path = null; C.at(1.0, OCHE - 0.2, -1.9); C.pz = 'stand'; C.dart = false; C.setMood('cry'); M.at(0.3, -1.35, Math.PI); C.gaze = V3(0, 1.3, BZ + 0.5); v.watch = V3(0, 1.3, BZ + 0.5); v.pose = { eye: V3(0, 1.12, BZ + 0.4), at: V3(0.3, 1.5, -1.35), fov: 44 }; v.snap = true; v.pub.watch.set(0, 1.1, BZ + 0.4); v.pub.mood('fear'); ui.bars(true); await fade(1, 0.5);
  await speak(v, ['Maureen: Was it you?']); const k = await choice('', ['\u201cNo.\u201d', '\u201cI don\u2019t know.\u201d', '\u201cYes.\u201d']); await speak(v, [['Maureen: They all say that.', 'Maureen: How can you not know?', 'Maureen: Then you should have said so when I asked.'][k]]); v.turn = false; M.setMood('stern'); v.mark = V3(0, 1.14, BZ + 0.4); v.pose = { ...v.pose, at: V3(0.2, 1.46, -1.35), fov: 34 }; for (let i = 0; i < 3; i++) { audio.heart(1); await wait(0.45); } v.fire(null); ui.lens(30); v.pose = { eye: V3(0.2, 0.3, BZ + 0.4), at: V3(0.3, 1.3, -1.0), fov: 40, k: 7 }; await wait(0.22); game.fadeTo(0, 0.12); audio.thud(0, 1.2); await wait(2.2); ui.bars(false); ui.lens(0);
}
// skip: you have already sat through the beginning once
export async function run(skip = false) {
  skipped = skip; let v = await stage(); audio.start(); if (skip) { v.pose = {}; v.snap = true; v.far.setMood('worry'); await fade(1, 0.8); } else { await opening(v); await colin(v); game.met = true; game.store(); await practice(v); } await speak(v, [skip ? 'Maureen: Whoever wins two legs wins the match. You can start.' : 'Maureen: That\u2019s your three practice darts. Whoever wins two legs wins the match. You can start.']); audio.music('round2', { fade: 3, g: 0.75 }); audio.tension(0.5); v = await play(v, new Match(v), { opened: true }); return end(v);
}
let seen = {}, skipped = false;
async function play(v, m) {
  const told = { him: false, you: false }; for (;;) {
    const before = { legs: [...m.legs], nerves: [...m.nerves], first: m.first }, w = await m.leg(); audio.tension(0.35 + 0.2 * (m.legs[0] + m.legs[1]));
    if (m.legs[w] < LEGS) { await wait(0.5); if (w === 0) { await m.wallHim(!told.him); told.him = true; } else { await m.wallYou(!told.you); told.you = true; } v.zoom = 0; continue; }
    if (w === 0) { seen = { hits: m.hits, cuts: m.cuts, promise: await hisEnd(v, m) }; return v; }
    await yourEnd(v); await ui.menu('Maureen shot you', ['You can play that leg again. Nothing before it has changed.'], ['Play the leg again', 'Quit to the title'], { panel: true }).then(k => { if (k) throw Object.assign(new Error('leave'), { leave: true }); });
    const n = await stage(); m.v = v = n; Object.assign(m, before); n.pose = {}; n.snap = true; n.far.setMood(m.hits ? 'cry' : 'worry'); if (m.hits) n.far.stain(0.9); audio.music('round2', { fade: 2, g: 0.75 }); audio.tension(0.6); await fade(1, 0.7);
  }
}
async function end() {
  audio.music('dawn', { fade: 3, g: 0.7 }); ui.clear(); input.setMode('menu'); await alive(ui.menu('That\u2019s the end of the prototype', [`Colin is dead. ${['You promised to sit with his dog at midnight.', 'You told him you were sorry.', 'You didn\u2019t answer him.'][seen.promise]}`, ...(game.found?.has('headlight') ? ['You found a clue: <b>the car behind Colin only had one headlight.</b>'] : skipped ? [] : ['<b>You missed a clue.</b> Colin remembers something about that night, if you ask him.']), 'In the full game there would be six more people, more clues, and a different ending depending on who you accuse, who you save, and whether you own up.'], ['Back to the title'], { panel: true }));
}
// No gun, no landlady, nobody has to stand against anything.
export async function friendly() {
  ui.clear(); game.fade = 0; const v = new DartsView({ crowd: false, armed: false }); v.pausable = true; await game.show(v, 'match'); v.pose = {}; v.snap = true; audio.music('dawn', { fade: 3, g: 0.6 }); audio.tension(1); v.far.at(1.0, OCHE + 0.2, Math.PI + 0.2); v.far.setMood('smile'); await fade(1, 0.8); await speak(v, ['Colin: Just a friendly one. First to two legs.']); const m = new Match(v, { stakes: false, skill: 0.3 }); while (Math.max(...m.legs) < LEGS) await m.leg(); await speak(v, [m.legs[0] > m.legs[1] ? 'Colin: Well played. I\u2019ve lost again. I\u2019m used to it.' : 'Colin: I won? I never win. Do you want to go again?']); input.setMode('menu'); await fade(0, 0.8);
}
