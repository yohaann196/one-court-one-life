// The backstory. Eighteen years ago, three years ago, three weeks ago, and tonight. It is played once, and remembered.
import { game } from '../../../engine/game.js';
import { ui } from '../../../engine/ui.js';
import { audio } from '../../../engine/audio/audio.js';
import { MatchView } from '../world/matchview.js';
import { Home, Place } from '../world/home.js';
import { Causeway } from './scenes.js';
import { DOCS } from './texts.js';
import { CAST } from './cast.js';
import { clamp } from '../../../engine/gfx/core.js';
import { alive, wait, fade, talk, choice, card, speak, shot, V3, run as frames } from '../../../engine/stage.js';

const soft = p => { p.catch(() => {}); return p; };
// What you said to Danny in the kitchen, and what it turned into.
export const SAID = [
  { pick: '\u201CYou\u2019re not my brother any more.\u201D', told: 'You: I told him he wasn\u2019t my brother any more.', sorry: 'You: I told you that you weren\u2019t my brother any more. That was never true.', lines: ['You: You\u2019re not my brother any more.', 'Danny: You don\u2019t mean that, Champ.', 'You: Yes, I do.'] },
  { pick: '\u201CGet out, and don\u2019t ever come back.\u201D', told: 'You: I told him to get out and never come back.', sorry: 'You: I told you never to come back. I should never have said that.', lines: ['You: Get out, and don\u2019t ever come back.', 'Danny: Champ, please. Let me explain.', 'You: I don\u2019t want to hear it.'] },
  { pick: 'Say nothing, and open the door for him.', told: 'You: I didn\u2019t say anything to him. I just opened the door and waited for him to leave.', sorry: 'You: I threw you out without saying a single word to you. That was cruel.', lines: ['You don\u2019t say anything. You open the front door and wait.', 'Danny: You want me to go. Okay. I understand.'] },
];
// A game with somebody you know. `script(v, hits)` may return lines to stop and say; `done(v, hits, seconds)` ends it.
export async function friendly({ room, far, size = 1, people = () => {}, before = [], rally = {}, script, done, tutor, music, g = 0.7, name }) {
  const H = new Home(...room), v = new MatchView({ H, round: 0, far, name, sim: { practice: true, big: Math.max(1, game.settings.big), server: 0 } }); v.far.root.scale.setScalar(size); v.far.setMood('smile'); v.cast = { [CAST[far].full]: v.far }; people(H, v); v.hud = () => {}; v.base = 0.5; let hits = 0, t = 0; v.pausable = true; v.sim.hold = true; v.hideBall = true; v.noHand = true;
  v.h = { event(_, e) { if (e.type === 'hit' && e.i === 0 && rally[++hits]) { const [who, line] = rally[hits]; v.say(v.cast[who], who, line, 2400); } } }; game.show(v, 'match'); if (music) audio.music(music, { fade: 4, g }); soft(fade(1, 1)); v.play(0); await wait(0.6); if (before.length) await speak(v, before); v.focus = null; v.shot = null; v.on = null; v.hideBall = v.noHand = false; v.play(1); v.sim.hold = false; if (tutor) tutor(v);
  for (;;) { let L = null; await frames(dt => { t += dt; return done(v, hits, t) || !!(L = script?.(v, hits, t)); }); if (!L) break; v.play(0); v.hideBall = true; v.manual = true; v.noHand = true; await speak(v, L); v.shot = null; v.on = null; v.hideBall = v.manual = v.noHand = false; v.sim.startPoint(); v.play(1); }
  v.tutorDone = true; ui.tip(null); v.play(0); return v;
}
const light = v => { audio.hit({ power: 0.2, dist: 0.5 }); audio.tick(4); v.H.power?.(0.5); game.wait(0.12).then(() => !v.dead && v.H.power(1)); };

async function garage(tutor) {
  await card('THE GARAGE', { size: 34, ms: 4200, sub: 'Eighteen years ago.\nYou are fourteen. Your little brother Danny is eleven.', wait: true }); let let1 = false;
  const v = await friendly({ room: ['garage'], far: 'danny', size: 0.86, music: 'dawn', name: game.save.name, tutor,
    people(H, v) { const D = v.cast.Dad = H.person('dad', 1.95, -0.3, -Math.PI / 2, 'sit', 'smile', { y: 0.04 }); D.as.look = () => v.ball.position; v.shots = { Dad: { from: [0.5, 1.4, 1.4], to: [0.6, 1.4, 1.2], at: [1.9, 1.2, -0.3], fov: 40, s: 5 }, Danny: { from: [0.15, 1.42, 1.5], to: [0.1, 1.4, 1.25], at: [0, 1.22, -1.95], fov: 38, s: 5 }, You: { from: [0.15, 1.42, 1.5], at: [0, 1.22, -1.95], fov: 38 } }; },
    before: ['Danny: Come on, Champ! You said we could have one more game, and that was an hour ago!', 'Dad: Hold your horses, Danny. Not everybody\u2019s as quick as you.', 'Danny: The loser does the washing-up. I already told Mum it won\u2019t be me.'],
    rally: { 2: ['Danny', 'That was a lucky shot!'], 4: ['Danny', 'I\u2019m letting you win, by the way.'], 9: ['Dad', 'Lovely shot! Did you see that, Danny?'], 12: ['Danny', 'You\u2019re so annoying!'] },
    script(v, hits, t) { if (let1 || hits < 5 && t < 40) return null; let1 = true; light(v); return ['Danny: That hit the light! It doesn\u2019t count! I would have got that!', 'Dad: He\u2019s right. That one\u2019s a let.', 'You: What\u2019s a let?', 'Dad: It\u2019s when something goes wrong, but it\u2019s nobody\u2019s fault. The point doesn\u2019t count, and you both play it again.', 'Danny: See? It\u2019s nobody\u2019s fault, Champ. Play it again!']; },
    done: (v, hits, t) => let1 && (hits >= 14 || t > 95) });
  const M = v.cast.Mum = v.H.person('mum', -2.2, -2.6, Math.PI / 2 - 0.5, 'stand', 'smile'); M.as.look = v.eye; audio.door(); v.shots = { ...v.shots, Mum: { from: [0.3, 1.5, 0.6], to: [0.1, 1.5, 0.3], at: [-2.2, 1.4, -2.6], fov: 38, s: 5 } }; v.manual = true; v.noHand = true; v.hideBall = true;
  await speak(v, ['Mum: Dinner\u2019s on the table! And nobody is allowed to argue about the score until they\u2019ve eaten something!', 'Danny: I was winning, though.', 'Dad: You were losing by nine games, son.', 'You: Danny, are those my crisps?', 'Danny: They were your crisps. Sorry, Champ. I\u2019ll pay you back.']); await fade(0, 1.4);
}
async function school() {
  await card('TUESDAY', { size: 34, ms: 3600, sub: 'The same year.\nDoubles practice at school.', wait: true });
  const v = await friendly({ room: ['school'], far: 'bee', size: 0.95, music: 'dawn', name: game.save.name,
    people(H, v) { const D = v.cast.Danny = H.person('dannycoat', 2.3, -1.2, -Math.PI / 2, 'sit', 'smile', { size: 0.86, y: 0.02 }); D.as.look = () => v.ball.position; v.shots = { Danny: { from: [0.6, 1.3, 0.5], to: [0.75, 1.25, 0.2], at: [2.3, 1.0, -1.2], fov: 40, s: 6 }, Bee: { from: [0.2, 1.42, 1.3], to: [0.1, 1.4, 1.0], at: [0, 1.28, -1.95], fov: 34, s: 6 }, You: { from: [0.6, 1.3, 0.5], at: [2.3, 1.0, -1.2], fov: 42 } }; v.shots[''] = v.shots.Bee; v.far.setMood('calm'); },
    before: ['Danny: I didn\u2019t come to watch you. Mum says I have to walk home with you.', 'You: Is that Dad\u2019s coat?', 'Danny: It\u2019s got bigger pockets than mine.', 'Your doubles partner is waiting to start. She wears braces, and she hardly ever talks. Everyone calls her Bee.'],
    rally: { 3: ['Bee', 'Sorry!'], 6: ['Bee', 'Good shot.'], 9: ['Danny', 'This is taking ages!'] }, done: (v, hits, t) => hits >= 9 || t > 60 });
  v.manual = true; v.noHand = true; v.hideBall = true; v.far.setMood('smile'); v.shots.You = v.shots.Bee; await speak(v, ['You: You\u2019ve got a really good backhand, Bee.', 'Bee: Oh! Thank you.', 'Bee: Will you be here on Thursday?', 'You: I\u2019m always here on Thursday.']); v.shots.You = v.shots.Danny;
  await speak(v, ['Danny: She must like you. I\u2019ve never heard her say that much to anybody.', 'You: Danny, are you eating my crisps again?', 'Danny: I\u2019ll pay you back, Champ. I promise.', 'You: You always say that.']); await fade(0, 1.4);
}
async function kitchen() {
  audio.music(null, { fade: 2 }); await card('THE KITCHEN', { size: 34, ms: 4200, sub: 'Three years ago.\nThe day after Dad\u2019s funeral.', wait: true }); const v = new Place('kitchen'), eye = V3(0, 1.5, 1.6);
  const M = v.add('Mum', 'mumnow', -1.0, -0.55, Math.PI / 2 - 0.5, 'sit', 'numb'), D = v.add('Danny', 'dannynow', 1.15, -1.45, -0.35, 'stand', 'worry'); M.as.look = D.as.look = eye;
  v.shots = { Mum: { from: [0.35, 1.32, 0.9], to: [0.25, 1.3, 0.75], at: [-1.0, 1.08, -0.55], fov: 36, s: 7 }, Danny: { from: [0.1, 1.5, 0.7], to: [0.2, 1.5, 0.45], at: [1.15, 1.42, -1.45], fov: 34, s: 7 } }; shot(v, { from: [0, 1.7, 2.5], to: [0, 1.6, 2.1], at: [0, 1.05, -0.8], fov: 50, s: 8 });
  game.fade = 0; game.show(v, 'menu'); soft(fade(1, 1.4)); audio.music('ward', { fade: 5, g: 0.7 }); await wait(1.8);
  await speak(v, ['Mum: The funeral director rang this morning. He says that nobody has paid him.', 'You: That can\u2019t be right. You gave Danny the money for it. It was six thousand pounds.']); D.setMood('plead');
  await speak(v, ['Danny: I was going to double it. Somebody gave me a tip on a horse. I was going to pay for everything and surprise you both.', 'You: You gambled it.', 'Danny: I can fix this. I just need a couple of weeks.', 'You: That was for Dad\u2019s funeral, Danny. Mum saved up for two years.', 'Danny: I know. I\u2019m sorry. I\u2019ll pay you back, Champ. I promise.', 'You: You never pay anybody back!', 'Mum: Please don\u2019t do this now. Sit down, both of you, and eat something.']);
  const c = game.past.said = await choice('Danny is waiting for you to say something.', SAID.map(s => s.pick)); game.store(); if (c === 0) audio.sigh?.(0.4); await speak(v, SAID[c].lines); D.setMood('cry'); await speak(v, ['Danny: I\u2019m sorry, Mum.']); audio.door(); await fade(0, 0.5); D.root.visible = false; v.on = null; await wait(0.8); M.as.pose = 'headhands'; soft(fade(1, 0.8));
  await speak(v, ['Mum: He\u2019s still your brother, love, whatever he\u2019s done.']); await fade(0, 1.4); await talk(['You paid for the funeral yourself. After that, you stopped answering when Danny rang.']);
}
async function messages() {
  await card('VOICEMAIL', { size: 34, ms: 3400, sub: 'Danny kept ringing.', wait: true }); const v = new Place('phone'); shot(v, { from: [0.2, 1.35, 0.3], to: [0.36, 1.2, -0.45], at: [0.45, 0.72, -1.55], fov: 44, s: 60 }); game.fade = 0; game.show(v, 'menu'); soft(fade(1, 1.4)); await wait(0.8); const beep = async () => { audio.blip(3); await wait(0.5); };
  for (const m of [
    ['Three years ago, in March.', 'Danny: Hi, Champ, it\u2019s me. Guess what? I\u2019ve got a job! It\u2019s a real one, in a warehouse. I\u2019ll send you the first hundred pounds on Friday. Ring me back!'],
    ['Two years ago, in June.', 'Danny: It\u2019s me again. The job didn\u2019t work out. I walked past our old school today and thought about you, so I bought some crisps in your honour. Anyway, ring me if you feel like it.'],
    ['Last year, on Christmas Day.', 'Danny: Happy Christmas, Champ. Mum says you\u2019re coming over at two, so I\u2019ll leave at one. That way you won\u2019t have to see me.', 'Danny: I miss you. That\u2019s all I wanted to say.'],
    ['Three weeks ago, at four in the morning.', 'Danny: Champ, are you awake? I\u2019m in trouble. I owe some people a lot of money, and they know where Mum lives.', 'Danny: Somebody has offered me a way to pay it all back. I really don\u2019t want to do it.', 'Danny: Do you still play table tennis?', 'Danny: Never mind. It doesn\u2019t matter. Forget I rang. I\u2019m sorry, Champ.']]) { await beep(); await talk(m); await wait(0.4); }
  if (await choice('That was the last message. Do you want to ring him back?', ['Ring him back', 'Not tonight']) === 0) { v.R.ring = true; for (let i = 0; i < 3; i++) { audio.blip(1.6); await wait(0.25); audio.blip(1.6); await wait(1.1); } v.R.ring = false; await talk(['It rings for a long time, but he doesn\u2019t pick up. You don\u2019t leave a message.']); } else await talk(['You put the phone face down and go back to bed.']);
  await fade(0, 1.4);
}
async function drive() {
  audio.music(null, { fade: 3 }); await card('THE INVITATION', { size: 34, ms: 3000, sub: 'Three weeks later. Tonight.', wait: true }); const c = new Causeway('drive'); c.v = 3.4; game.run(() => { if (c.dead || game.view !== c) return true; c.v = clamp((222 - c.d) * 0.2, 0, c.go || 3.4); return false; }); game.fade = 0; game.show(c, 'menu'); soft(fade(1, 2.4)); await wait(1.8); await alive(ui.doc(DOCS.invite)); if (!game.save.found.includes('invite')) game.save.found.push('invite'); await wait(0.8);
  await talk(['You don\u2019t know who put your name forward. But fifty thousand pounds would mend Mum\u2019s roof, and pay back everything Danny ever took.', 'Radio: The police still haven\u2019t found the driver who killed Katie Tull. She was twenty-two. She was hit by a car on New Year\u2019s Eve, on her way home from a pub called The Lamb.', 'Radio: Constance Ashby, who owns The Moor Post, is offering ten thousand pounds to anybody who knows who did it.', 'You turn the radio off.']); await wait(0.6); for (let i = 0; i < 2; i++) { audio.blip(2.4); await wait(0.2); audio.blip(2.4); await wait(0.9); }
  await talk(['Mum: Hello, love. Are you driving? Put me on speaker.', 'You: I\u2019m nearly there. It\u2019s a table tennis tournament, Mum. Can you believe it?', 'Mum: Your dad would have loved that.', 'Mum: Will you ring Danny for me? He sounded terrible on the phone last night. He kept asking me if you\u2019d left yet.', 'You: I\u2019ll think about it.', 'Mum: He\u2019s the only brother you\u2019ve got. And eat something before you play!', 'You: I will. Mum? You\u2019re breaking up.', 'The signal has gone. Behind you, the sea is starting to cover the road.']); c.go = 16; await wait(2.2); await fade(0, 1.6); audio.door();
}
const SCENES = [garage, school, kitchen, messages, drive];
// Picks up at whichever scene you had got to. Once it is done, it is done.
export async function past(tutor) { for (let i = game.past.step; i < SCENES.length; i++) { game.past.step = i; game.store(); await SCENES[i](tutor); } game.past.done = true; game.past.step = 0; game.store(); }
