// One match of darts, and what happens between the legs.
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, choice, fade, speak, alive } from '../../engine/stage.js';
import { clamp } from '../../engine/gfx/core.js';
import { score, spot, wall, TARGET, LEGS } from './board.js';
import { theirs } from './hand.js';
import { BZ, BY, OCHE } from './pub.js';
import { V3, thunk } from './view.js';

const pick = a => a[Math.random() * a.length | 0];
const HOLD = () => input.touch ? 'Hold [Hold] to steady your hand, and let go to throw.' : 'Hold the [mouse button] or [Space] to steady your hand, and let go to throw.';
const AIMING = () => input.touch ? 'Drag your left thumb anywhere to aim.' : 'Move the mouse to aim.';
export const aside = { eye: V3(-0.85, 1.62, 1.0), at: V3(0.2, 1.55, -2.7), fov: 42 };
const mark = V3(0.62, 0, OCHE + 0.42), rest = V3(1.0, 0, OCHE + 0.2);

// Three darts nobody is counting.
export async function practice(v) {
  v.pose = {}; v.hand.nerves = 0.12; let best = 0; for (let i = 0; i < 3; i++) {
    ui.tip(['Aim', 'Steady your hand', 'One more'][i], [`${AIMING()} The dart goes exactly where the yellow dot is. ${HOLD()}`, 'Your hand shakes. Holding steadies it for about two seconds. If you hold for too long, it gets worse.', 'The best score with one dart is 60: the small red block under the 20 at the top.'][i]);
    const p = await alive(v.throwing()), s = score(p.x, p.y - BY); best = Math.max(best, s.pts); await wait(0.25); ui.sub(s.label + '.', { ms: 1500 }); await wait(1.1);
  } ui.tip(null); v.pull(); return best;
}

export class Match {
  constructor(v, { stakes = true, skill = 0.35 } = {}) { this.v = v; this.stakes = stakes; this.legs = [0, 0]; this.nerves = [0.28, skill]; this.first = 0; this.hits = 0; this.cuts = 0; }
  show(note) { this.v.tally = { p: this.p, legs: this.legs, turn: this.turn }; this.v.hud(true, note); }
  async leg() { // resolves with who won it
    const v = this.v; this.p = [TARGET, TARGET]; this.turn = this.first; this.first = 1 - this.first; this.show(); ui.tip('Leg ' + (this.legs[0] + this.legs[1] + 1), `Three darts each turn. Every dart takes points off your ${TARGET}. The first to get to zero wins the leg.`); let n = 0;
    for (;;) { const i = this.turn; this.show(); await (i ? this.his() : this.yours()); if (this.p[i] <= 0) { ui.tip(null); this.legs[i]++; this.show(); return i; } if (++n > 1) ui.tip(null); this.turn = 1 - i; }
  }
  async yours() {
    const v = this.v, C = v.far; C.dart = false; C.pz = 'stand'; C.gaze = null; v.pose = {}; v.zoom = 0; if (Math.hypot(C.root.position.x - rest.x, C.root.position.z - rest.z) > 0.1) v.walk(C, rest.x, rest.z, Math.PI + 0.2); let got = 0;
    for (let i = 0; i < 3 && this.p[0] > 0; i++) { v.hand.nerves = clamp(this.nerves[0] + (this.p[1] <= 60 ? 0.14 : 0) + (this.stakes && this.legs[1] === LEGS - 1 ? 0.1 : 0)); const p = await alive(v.throwing()), s = score(p.x, p.y - BY); await wait(0.2); this.p[0] = Math.max(0, this.p[0] - s.pts); got += s.pts; this.show(s.label); v.zoom = 17; if (s.pts >= 40) { audio.gasp(0.5); if (Math.random() < 0.6) v.say(C, 'Colin', pick(['Good dart.', 'Oh, that\u2019s lovely.', 'You\u2019ve played before.'])); } await wait(0.55); }
    ui.sub(`You scored ${got}. ${this.p[0] ? this.p[0] + ' to go.' : 'That\u2019s the leg.'}`, { ms: 1500 }); await wait(1.1); v.zoom = 0; v.pull();
  }
  async his() {
    const v = this.v, C = v.far; v.pose = aside; C.gaze = null; await alive(v.walk(C, mark.x, mark.z, Math.PI + 0.16)); C.pz = 'ready'; let got = 0;
    for (let i = 0; i < 3 && this.p[1] > 0; i++) {
      C.dart = true; C.pz = 'aim'; C.shaky = this.nerves[1] * 2; await wait(0.62 + Math.random() * 0.35); C.dart = false; C.pz = 'let'; const n = clamp(this.nerves[1] + (this.p[0] <= 60 ? 0.12 : 0)), a = this.p[1] <= 50 && this.p[1] > 25 ? spot('bull') : spot(20), d = theirs(a, n), to = V3(d.x, BY + d.y, BZ); await alive(v.fly(v.handOf(C), to, 0.2, { flight: 0xe0563a })); const s = score(d.x, d.y); this.p[1] = Math.max(0, this.p[1] - s.pts); got += s.pts; this.show(s.label); await wait(0.42);
    } C.pz = 'stand'; ui.sub(`Colin scored ${got}. ${this.p[1] ? this.p[1] + ' to go.' : 'That\u2019s his leg.'}`, { ms: 1400 }); if (Math.random() < 0.4 && this.p[1] > 0) { await wait(0.9); v.say(C, 'Colin', got > 60 ? pick(['Why can\u2019t I play like that on Thursdays?', 'I\u2019m sorry. I\u2019m really sorry.']) : pick(['My hands won\u2019t stop.', 'Come on, Colin.', 'I can\u2019t feel my fingers.'])); } await wait(1.1); v.pull();
  }

  // ---- the wall ----
  // He stands there. You throw.
  async wallHim(first) {
    const v = this.v, C = v.far; ui.bug(null); await fade(0, 0.35); v.pull(); v.pose = { eye: V3(0, 1.66, OCHE + 0.42), at: V3(0, 1.55, BZ) }; v.snap = true; C.path = null; C.at(0, BZ + 0.2, 0); C.pz = 'still'; C.dart = false; C.shaky = 1.5; C.gaze = V3(0, 1.62, 0); C.setMood('fear'); v.pub.mood('fear'); const side = Math.random() < 0.5 ? -1 : 1, ring = { x: side * 0.235, y: BY + 0.05, r: 0.062 }; v.pub.chalk(ring); await fade(1, 0.35); C.setMood('fear');
    if (first) await speak(v, ['Maureen: Colin lost that leg, so he stands against the board. You throw one dart into the white circle.', 'Maureen: Katie was scared before she died. Now he knows how that feels.', 'Colin: Take your time. Please. Don\u2019t listen to her, just take your time.']); else await speak(v, ['Colin: Please be careful, like last time.']);
    v.pose = { eye: V3(0, 1.66, OCHE + 0.42), at: V3(0, 1.68, BZ), k: 4 }; v.hand.nerves = clamp(this.nerves[0] + 0.3); ui.tip('Hit the white circle', `One dart. If you miss everything, you throw again. If you hit Colin, he will play worse. ${HOLD()}`); let res;
    for (let go = 0; ; go++) {
      v.zoom = 21; const p = await alive(v.throwing()), h0 = v.head(C), e = v.eye, k = (BZ - e.z) / (h0.z - e.z), h = { x: e.x + (h0.x - e.x) * k, y: e.y + (h0.y - e.y) * k }; res = wall(p, h, ring); if (res === 'circle') { await wait(0.1); C.setMood('plead'); break; } if (res === 'miss') { await wait(0.3); v.say(C, 'Colin', pick(['Oh God. Oh God.', 'Was that it? Is it over?', 'I felt the air move.'])); await wait(1.2); v.say(v.maureen, 'Maureen', 'You missed. Throw again.'); await wait(0.9); v.hand.nerves = clamp(v.hand.nerves + 0.06); continue; }
      const g = v.stuck.at(-1); if (g) { const q = (h0.z + 0.1 - e.z) / (BZ - e.z); g.position.set(e.x + (p.x - e.x) * q, e.y + (p.y - e.y) * q, h0.z + (res === 'head' ? 0.1 : 0.12)); C.root.updateMatrixWorld(true); (res === 'head' ? C.head : C.j.spine).attach(g); v.stuck.pop(); } this.hits++; audio.splat(0, 0.6); audio.yelp(210); v.gore.burst({ x: p.x, y: p.y, z: h0.z + 0.12 }, { x: 0, y: 0.1, z: 1 }, res === 'head' ? 60 : 30, 2.2, 0.5); C.stain(res === 'head' ? 0.9 : 0.5); C.pz = res === 'head' ? 'cover' : 'stand'; C.setMood('cry'); v.shake = 0.03; this.nerves[1] = clamp(this.nerves[1] + (res === 'head' ? 0.4 : 0.22)); C.shaky = 3; break;
    }
    ui.tip(null); v.zoom = 30; v.pub.chalk(null); await wait(0.9); if (res === 'circle') { this.nerves[1] = clamp(this.nerves[1] + 0.05); await speak(v, ['Colin: Thank you. Thank you. Oh, thank you.']); }
    else { v.pub.mood('fear', 'headhands'); await speak(v, [res === 'head' ? 'Colin: It\u2019s in my face. It\u2019s in my face! Get it out!' : 'Colin: You hit me! It\u2019s gone right in!', 'Maureen: Leave the dart where it is, Colin. You can still play.']); const k = await choice('Colin is staring at you.', ['\u201cI\u2019m sorry. My hand slipped.\u201d', 'Say nothing.']); await speak(v, [k ? 'Colin: You did that on purpose, didn\u2019t you?' : 'Colin: I know. I know it did. It\u2019s all right.']); if (k) this.cold = true; }
    await fade(0, 0.4); v.zoom = 0; v.pull(); C.at(rest.x, rest.z, Math.PI + 0.2); C.gaze = null; C.pz = 'stand'; C.setMood(res === 'circle' ? 'worry' : 'cry'); C.shaky = this.nerves[1] * 2; v.pub.mood('worry'); v.pose = {}; v.snap = true; await fade(1, 0.4); return res;
  }
  // You stand there. He throws.
  async wallYou(first) {
    const v = this.v, C = v.far; ui.bug(null); await fade(0, 0.35); v.pull(); v.zoom = 0; C.path = null; C.at(0.1, OCHE + 0.42, Math.PI); C.pz = 'ready'; C.dart = true; C.gaze = V3(0, 1.66, BZ); v.pose = { eye: V3(0, 1.66, BZ + 0.26), at: V3(0.06, 1.56, OCHE + 0.4), fov: 36 }; v.snap = true; v.pub.watch.set(0, 1.5, BZ); C.setMood('worry'); await fade(1, 0.35);
    if (first) await speak(v, ['Maureen: You lost that leg, so you stand against the board. Colin throws one dart into the circle next to your head.', 'Maureen: Katie was scared before she died. Now you\u2019ll know how that feels.']); await speak(v, [first ? 'Colin: Don\u2019t move. Whatever you do, don\u2019t move, and I won\u2019t hit you.' : 'Colin: Keep still again, and I won\u2019t hit you.']); v.pose = { eye: V3(0, 1.66, BZ + 0.26), at: V3(0.06, 1.58, OCHE + 0.4), fov: 34 };
    v.hand.nerves = clamp(this.nerves[0] + 0.3); v.brace(true); ui.tip('Keep still', `${input.touch ? 'Use your left thumb' : 'Use the mouse'} to keep the dot between the marks until he has thrown.`); await wait(1.4); C.pz = 'aim'; C.shaky = 1.2 + this.nerves[1]; await wait(1.8 + Math.random() * 2.4); C.pz = 'let'; C.dart = false; const side = Math.random() < 0.5 ? -1 : 1, ok = v.steady(), to = V3(side * (ok ? 0.17 : 0.055), 1.69, BZ + 0.2); audio.breath(true, 0.8); await alive(v.fly(v.handOf(C), to, 0.24, { flight: 0xe0563a, stay: false, quiet: true })); v.brace(false); ui.tip(null); thunk(side * 0.8, 1.6); v.shake = 0.05;
    if (ok) { await wait(0.5); audio.sigh(0.6); ui.sub('It hits the board next to your ear.', { ms: 2000 }); await wait(1.3); C.pz = 'stand'; await speak(v, ['Colin: You\u2019re all right. You\u2019re all right. I didn\u2019t hit you.']); }
    else { this.cuts++; audio.splat(side * 0.6, 0.7); audio.yelp(180); ui.lens(16); v.flash = 0.3; game.run(dt => (v.flash = Math.max(0, v.flash - dt * 2)) === 0); this.nerves[0] = clamp(this.nerves[0] + 0.12); C.pz = 'cover'; C.setMood('fear'); await wait(0.5); ui.sub('You moved. The dart has cut your cheek open. Your hand will shake more now.', { ms: 3200 }); await wait(2.6); await speak(v, ['Colin: You moved! I told you not to move! I\u2019m so sorry.']); }
    await fade(0, 0.4); C.at(rest.x, rest.z, Math.PI + 0.2); C.gaze = null; C.dart = false; C.pz = 'stand'; C.setMood('worry'); v.pub.watch.set(0, 1.5, OCHE); v.pose = {}; v.snap = true; await fade(1, 0.4); return ok;
  }
}
