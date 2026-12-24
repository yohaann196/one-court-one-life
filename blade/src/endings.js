// Four ways it can end. Each one says what happened, in plain words, and then why it is called that.
import { STILL } from '../../engine/order.js';
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { wait, talk, choice, card, fade, speak, alive, QUIT } from '../../engine/stage.js';
import { V3 } from './view.js';
import { DECK } from './places.js';
import { HOME } from './cast.js';
import { ENDS, fresh } from './state.js';
import { ENDINGS, LIST, RIPOSTE, FEINT, SALUTE, TOUCHE } from './words.js';
import { S, blank, open, voice, after, lastWords } from './scenes.js';
import { club } from './story.js';
import { credits } from './credits.js';
import { taps, padlock, clash, stab, drop } from './sounds.js';
import { doom, over, finished } from '../../engine/onelife.js';

export const list = () => ENDS.map((id, i) => game.endings.includes(id) ? `<b>${i + 1}. ${ENDINGS[id].title}</b>` : `${i + 1}. Not seen yet. <i>${ENDINGS[id].hint}</i>`);
async function ending(id) {
  const did = finished(), E = ENDINGS[id], total = ENDS.length, keep = { told: S().told }; game.endings = [...game.endings.filter(e => e !== id), id]; game.last = id; game.reach = ENDS.length + 1; game.save = game.stored = null; game.store(); ui.clear(); await game.show(blank(), 'menu'); audio.beds({}, 1); audio.tension(1); audio.music('credits', { fade: 3, once: true });
  await alive(ui.ending({ n: ENDS.indexOf(id) + 1, total, title: E.title, happened: E.happened, term: E.term, more: STILL })); await wait(0.4); await alive(ui.credits(credits(id))); const n = game.endings.length;
  const opts = [['Go back to the last fight', { ...fresh(), ...keep, chapter: 5 }], ...(game.found.includes('clip') ? [] : [['Go back and talk to Omar', { ...fresh(), ...keep, chapter: 3 }]]), ['Go back to the last night', { ...fresh(), ...keep, chapter: 4 }], ['Finish', null]], k = await alive(ui.menu(n === total ? 'You have seen every ending' : `You have seen ${n} of the ${total} endings`, [...did, ...list(), n === total ? 'Thank you for playing.' : 'You don\u2019t have to play the whole game again to see the others.'], opts.map(o => o[0]), { panel: true })); game.next = opts[k][1]; audio.music(null, { fade: 3 }); throw QUIT;
}
// The church hall again, a while later
async function hall(title, sub, sam = true, mood = 'smile') { const v = await open(club({ dusk: true }), { masks: false, plastic: true }); if (sam) { const P = v.far = v.add('Sam', 0, -0.75, 0, { armed: true, look: HOME }); P.pz = 'loose'; P.setMood(mood); } v.pose = { eye: V3(0, 1.62, 0.75), at: V3(0, 1.5, -0.75), fov: 44 }; v.snap = true; audio.music('dawn', { fade: 4, g: 0.75 }); audio.tension(1); await card(title, { size: 26, sub, ms: 3400, wait: true }); await fade(1, 1.6); return v; }

// ---- 1. You take off your mask ----
export async function riposte(v, make) {
  audio.music(null, { fade: 1.5 }); await talk(RIPOSTE.off); padlock(); document.getElementById('mesh').classList.add('off'); await wait(0.9); const P = v.far; P.pz = 'loose'; v.pose = { eye: V3(0, DECK + 1.62, 1.1), at: V3(0, DECK + 1.3, -0.75), fov: 40, k: 3 }; await voice(v, RIPOSTE.stop); P.pz = 'stand'; await talk(RIPOSTE.sees); await voice(v, RIPOSTE.both);
  for (let ease = 0; ; ease++) { // round you go
    ui.bars(false); v.cast.Sam.root.position.set(0, DECK, -0.75); const G = v.cast.Guard || v.add('Guard', 0, 2.25, Math.PI); G.at(0, 2.25, Math.PI, DECK); G.setMood('stern'); G.pz = 'guard'; v.far = G; v.pose = null; v.me.dir = -1; v.me.want = v.me.z = 0.75; v.mine.visible = true; v.snap = true; audio.music('final', { fade: 0.4, g: 0.95 }); audio.tension(1); ui.tip('Turn round!', RIPOSTE.turn); const w = await alive(v.duel('Guard', { ease, steps: 1, dir: -1, once: true, mid: 1.5 })); ui.tip(null);
    if (w === 0) break; doom(); v.shotAt(); G.fl = 0.07; ui.lens(24); await wait(0.25); game.fade = 0; audio.thud(0, 1.2); await wait(1.4); await over(RIPOSTE.again); if (await alive(ui.menu(RIPOSTE.again, ['You only have to try this part again.'], ['Try again', 'Quit to the title'], { panel: true }))) throw QUIT; v = await make(); document.getElementById('mesh').hidden = true; v.cast.Sam.pz = 'fence'; await fade(1, 0.4);
  }
  const G = v.cast.Guard; G.mark = null; await wait(0.7); v.lock = null; v.thrust = 0; G.pz = 'hurt'; await wait(0.3); v.die(G, 'back'); clash(-0.5, 0.7); stab(); audio.scream(260, { dist: 0.3 }); ui.sub(RIPOSTE.sam, { ms: 3200 }); await wait(2.6); await fade(0, 0.6); audio.music(null, { fade: 2 }); G.root.visible = false;
  const P2 = v.cast.Sam; v.far = P2; v.me.dir = 1; v.mine.visible = false; P2.at(0, -0.3, 0, DECK); P2.stain(0.8); P2.pz = 'stand'; P2.dropped = false; P2.pz = 'loose'; v.pose = { eye: V3(0, DECK + 1.62, 0.75), at: V3(0, DECK + 1.52, -0.3), fov: 40 }; v.snap = true; await fade(1, 0.6); await talk(RIPOSTE.open); padlock(); await wait(0.2); v.unmask(P2); P2.setMood('cry'); await wait(1); audio.music('dawn', { fade: 3, g: 0.7 }); v.turn = true; await speak(v, RIPOSTE.meet); await speak(v, RIPOSTE.face.slice(0, 5)); v.turn = false; v.place.frighten(); v.pose = { eye: V3(0.3, DECK + 1.6, 1.4), at: V3(0, 5.3, -7.9), fov: 32, k: 2 }; audio.panic(5); await talk(RIPOSTE.face[5]); v.pose = { ...v.pose, at: V3(-0.67, 5.28, -7.9), fov: 17 }; await talk(RIPOSTE.face[6]); await wait(1.6); await fade(0, 1.6);
  const h = await hall('TWO MONTHS LATER', 'The church hall. A Thursday.'); h.turn = true; await speak(h, RIPOSTE.end); await alive(ui.doc(LIST)); await speak(h, RIPOSTE.after); h.turn = false; h.pose = null; h.mine.visible = true; h.far.pz = 'fence'; await wait(0.7); taps(1); await speak(h, RIPOSTE.tap); await wait(0.9); await fade(0, 2.4); await ending('riposte');
}
// ---- 2. You tap the floor ----
export async function feint(v) {
  const P = v.far; taps(1); await talk(FEINT.you); P.pz = 'loose'; audio.music(null, { fade: 2 }); await wait(1); await talk(FEINT.still[0]); taps(1); await wait(0.6); P.pz = 'trick'; await talk(FEINT.still[1]); ui.bars(false); v.pose = null; v.me.want = 0.62; ui.tip(...FEINT.tip); const under = () => P.j.spine.localToWorld(V3(0.27, 0.27, 0.06)); await alive(v.slice(under)); ui.tip(null); v.hit(P, { under: true }); await wait(0.7); P.pz = 'struck'; await wait(0.9);
  v.lock = null; v.thrust = 0; v.mine.visible = false; audio.yelp(300); P.pz = 'hurt'; v.let_go(P); await wait(0.7); P.gone = true; P.setMood('dead'); P.mask && padlock(); v.unmask(P); v.pose = { eye: V3(0.3, DECK + 1.3, 1.0), at: V3(0, DECK + 0.4, -1.2), fov: 48, k: 2.4 }; v.die(P, 'back'); await wait(2.2); await voice(v, FEINT.won); const G = v.add('Guard', 1.0, 4.6, Math.PI); G.setMood('stern'); await speak(v, FEINT.guard.slice(0, 2)); await voice(v, FEINT.guard.slice(2)); await fade(0, 1.4);
  audio.music('dawn', { fade: 4, g: 0.6 }); ui.clear(); await talk(['You carry Sam out through the front door. Nobody stops you.']); await speak(v, FEINT.whisper[0]); await speak(v, FEINT.whisper.slice(1)); await wait(0.6); const h = await hall('ONE WEEK LATER', 'The church hall', true, 'worry'); h.turn = true; await speak(h, FEINT.end.slice(0, 5)); h.far.setMood('smile'); await speak(h, FEINT.end.slice(5)); await wait(0.8); await fade(0, 2.4); await ending('feint');
}
// ---- 3. You let Sam win ----
export async function salute(v) {
  const P = v.far; ui.bars(false); v.pose = null; v.mine.visible = true; await wait(0.6); game.run(dt => { v.salute = Math.min(1, (v.salute || 0) + dt * 1.8); return v.dead || v.salute >= 1; }); await talk(SALUTE.you); await alive(game.run(dt => { v.salute -= dt * 1.4; return v.salute <= 0; })); v.salute = 0; audio.music('final', { fade: 1, g: 0.6 }); P.pz = 'fence'; await wait(1); v.lowered = true;
  await alive(v.duel('Sam', { steps: 1 })); audio.music(null, { fade: 0.6 }); await wait(0.4); audio.splat(0, 1); v.mine.visible = false; v.pose = { eye: V3(0.12, DECK + 0.32, 1.2), at: V3(0, DECK + 1.35, -0.4), fov: 50, k: 4 }; await wait(0.5); audio.thud(0, 1.3); v.shake = 0.05; await voice(v, SALUTE.hit[0]); await talk(SALUTE.hit[1]); padlock(); document.getElementById('mesh').classList.add('off'); v.unmask(P); P.setMood('calm'); await wait(0.9);
  P.setMood('fear'); v.let_go(P); drop(); audio.music('dawn', { fade: 4, g: 0.6 }); await wait(0.5); await speak(v, SALUTE.sees[0]); P.speed = 1.5; await alive(v.walk(P, 0, 0.35, 0)); P.pz = 'kneel'; P.gaze = V3(0.1, DECK + 0.32, 1.15); P.setMood('cry'); v.pose = { eye: V3(0.12, DECK + 0.34, 1.2), at: V3(0, DECK + 1.08, 0.35), fov: 52, k: 3 }; await speak(v, SALUTE.sees[1]); const k = await choice('', SALUTE.ask); await speak(v, SALUTE.says[k]); await speak(v, SALUTE.last); audio.sob(210); ui.lids(true); await wait(1.4); await fade(0, 1.6);
  const h = await hall('NEXT THURSDAY', 'The church hall', true, 'numb'); h.pose = { eye: V3(1.9, 1.7, 2.9), at: V3(0, 1.1, -0.75), fov: 42 }; h.snap = true; h.far.gaze = V3(0, 1.6, 0.75); await talk(SALUTE.end[0]); h.far.pz = 'fence'; await wait(0.8); taps(1); await talk(SALUTE.end[1]); await wait(1.8); await fade(0, 2.8); await ending('salute');
}
// ---- 4. You win ----
export async function touche(v) {
  const P = v.far; await wait(0.6); await after(v, P, { mood: 'worry' }); await voice(v, TOUCHE.off[0]); await talk(TOUCHE.off[1]); document.getElementById('mesh').classList.add('off'); padlock(); audio.music('dawn', { fade: 4, g: 0.6 }); await wait(0.8); P.setMood('cry'); await speak(v, TOUCHE.end[0]); P.setMood('smile'); await speak(v, TOUCHE.end[1]); const k = await choice('Sam is looking at you.', TOUCHE.ask); P.setMood('cry'); await speak(v, TOUCHE.says[k]); P.setMood('smile'); await lastWords(v, 'Sam', TOUCHE.last[0].slice(5)); await wait(1); await voice(v, TOUCHE.won); await fade(0, 2); ui.bars(false);
  const h = await hall('NEXT THURSDAY', 'The church hall', false); h.pose = { eye: V3(0, 1.62, 2.7), at: V3(0, 1.75, -4), fov: 48 }; h.snap = true; await talk(TOUCHE.after); await wait(1.2); await fade(0, 2.8); await ending('touche');
}
