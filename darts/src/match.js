// One match of darts, and what happens between the legs.
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, choice, fade, speak, alive, talk } from '../../engine/stage.js';
import { clamp } from '../../engine/gfx/core.js';
import { score, spot, wall, TARGET, LEGS } from './board.js';
import { theirs } from './hand.js';
import { BZ, BY, OCHE } from './pub.js';
import { V3, HAND } from './view.js';
import { thunk, glass } from './sounds.js';
import { CAST, SKILL } from './cast.js';
import { LINES, ROB, PAST } from './words.js';
import { DRILL } from './explore.js';

const pick = a => a[Math.random() * a.length | 0];
const HOLD = () => input.touch ? 'Hold [Hold] to steady your hand, and let go to throw.' : 'Hold the [mouse button] or [Space] to steady your hand, and let go to throw.';
const AIMING = () => input.touch ? 'Drag your left thumb anywhere to aim.' : 'Move the mouse to aim.';
export const aside = { eye: V3(-0.85, 1.62, 1.0), at: V3(0.2, 1.55, -2.7), fov: 42 };
const mark = V3(0.62, 0, OCHE + 0.42), rest = V3(1.0, 0, OCHE + 0.2);

// Three darts nobody is counting.
export async function practice(v) {
  v.pose = {}; v.hand.nerves = 0.12; let best = 0; for (let i = 0; i < 3; i++) {
    const [t, b] = PAST.tips[i]; ui.tip(t, i ? b : `${AIMING()} ${b} ${HOLD()}`);
    const p = await alive(v.throwing()), s = score(p.x, p.y - BY); best = Math.max(best, s.pts); await wait(0.25); ui.sub(s.label + '.', { ms: 1500 }); if (s.pts >= 25) v.far?.setMood('laugh'); await wait(1.1); v.far?.setMood('smile');
  } ui.tip(null); v.pull(); return best;
}

// Five darts at a chalk circle. Two hits or more, and your hand is steadier in the next match
export async function drill(v, who, D, { r = 0.1, spots = [[0.55, 1.95], [-0.5, 1.5], [0.6, 1.35], [-0.6, 2.0], [0.0, 1.25]], again = false } = {}) {
  v.pose = {}; v.snap = true; v.zoom = 24; v.hand.nerves = 0.24; let n = 0; await wait(0.3); ui.tip(DRILL.tip[0], `${AIMING()} ${HOLD()} ${DRILL.tip[1]}`); v.turn = false; for (let i = 0; i < 5; i++) {
    const [x, y] = spots[n % spots.length]; v.pub.chalk({ x, y, r }); const p = await alive(v.throwing()), hit = Math.hypot(p.x - x, p.y - y) < r; await wait(0.25); if (hit) n++; const l = (hit ? D.hit : D.miss)[i % 3]; who ? v.say(v.cast[who], who, l) : ui.sub(l, { ms: 1500 }); await wait(1.2); if (i === 0) ui.tip(null);
  } v.pub.chalk(null); v.pull(); v.zoom = 0; const good = n >= 2; if (good && game.save) { game.save.calm = 1; game.store(); } await talk(again && good ? [DRILL.steady] : [`You hit it ${['none of the five times', 'once', 'twice', 'three times', 'four times', 'every time'][n]}. ${good ? DRILL.steady : DRILL.shaky}`]); return n;
}

export class Match {
  // heckle: they try to put you off. dark: the power goes before the second leg. final: Maureen is close enough to hit
  constructor(v, { stakes = true, skill, heckle = false, dark = false, final = false } = {}) { this.v = v; this.stakes = stakes; this.foe = v.foe; this.L = LINES[v.foe]; this.flight = CAST[v.foe].flight; this.legs = [0, 0]; this.nerves = [final ? 0.36 : 0.28, skill ?? SKILL[v.foe]]; this.first = 0; this.hits = 0; this.cuts = 0; Object.assign(this, { heckle, dark, final }); }
  get state() { return { legs: [...this.legs], nerves: [...this.nerves], first: this.first, hits: this.hits, cuts: this.cuts, cold: !!this.cold, told: { ...this.told } }; }
  told = { him: false, you: false, heckle: 0, dark: false };
  show(note) { this.v.tally = { p: this.p, legs: this.legs, turn: this.turn }; this.v.hud(true, note); }
  say(list) { this.v.say(this.v.far, this.foe, pick(list)); }
  async leg() { // resolves with who won it
    const v = this.v; this.p = [TARGET, TARGET]; this.turn = this.first; this.first = 1 - this.first; if (!this.stakes) v.pub.rest(); this.show(); ui.tip('Leg ' + (this.legs[0] + this.legs[1] + 1), `Three darts each turn. Every dart takes points off your ${TARGET}. The first to get to zero wins the leg.`); let n = 0;
    for (;;) { const i = this.turn; this.show(); await (i ? this.his() : this.yours()); if (this.p[i] <= 0) { ui.tip(null); this.legs[i]++; this.show(); return i; } if (++n > 1) ui.tip(null); this.turn = 1 - i; }
  }
  // Once a turn, at the worst moment
  shout() {
    const v = this.v, C = v.far; let held = 0, done = false; const when = 0.45 + Math.random() * 0.7;
    game.run(dt => { if (done || v.dead) return true; held = v.live && v.holding ? held + dt : 0; if (held < when) return false; v.say(C, this.foe, pick(this.L.heckle)); C.setMood('scream'); if (Math.random() < 0.5) glass(0.4); audio.thud(0.4, 0.7); v.hand.kick = 2.2; v.hand.ka = Math.random() * 6; v.hand.k = Math.min(1.1, v.hand.k + 0.35); v.shake = 0.012; this.shouted = true; game.wait(1.2).then(() => { if (!v.dead) C.setMood('grit'); }); return true; }); return () => { done = true; };
  }
  async yours() {
    const v = this.v, C = v.far; C.dart = false; C.pz = 'stand'; C.gaze = null; v.pose = {}; v.zoom = 0; if (Math.hypot(C.root.position.x - rest.x, C.root.position.z - rest.z) > 0.1) v.walk(C, rest.x, rest.z, Math.PI + 0.2); let got = 0; this.shouted = false; const loud = this.heckle ? Math.random() * 3 | 0 : -1; if (this.heckle && !this.told.heckle) ui.tip('Rob is trying to put you off', 'He shouts while you are throwing, and it makes your hand jump. Wait for it to settle before you let go.');
    for (let i = 0; i < 3 && this.p[0] > 0; i++) {
      v.hand.nerves = clamp(this.nerves[0] + (this.p[1] <= 60 ? 0.14 : 0) + (this.stakes && this.legs[1] === LEGS - 1 ? 0.1 : 0)); const quiet = i === loud ? this.shout() : null, p = await alive(v.throwing()), s = score(p.x, p.y - BY); quiet?.(); if (v.pub.knock(p)) { v.stuck.pop()?.removeFromParent(); audio.say('let'); C.setMood('laugh'); await wait(0.5); ui.sub('Let. That dart doesn\u2019t count. Throw it again.', { who: 'Umpire', ms: 2600 }); await wait(2.2); C.setMood('smile'); i--; continue; } await wait(0.2); this.p[0] = Math.max(0, this.p[0] - s.pts); got += s.pts; this.show(s.label); v.zoom = 17; if (s.pts >= 40) { if (this.stakes) audio.gasp(0.5); if (Math.random() < 0.6) this.say(this.L.good); } await wait(0.55);
    }
    ui.sub(`You scored ${got}. ${this.p[0] ? this.p[0] + ' to go.' : 'You win the leg.'}`, { ms: 1500 }); await wait(1.1); v.zoom = 0; v.pull(); if (this.shouted && this.told.heckle++ === 0) { ui.tip(null); C.setMood('worry'); await speak(v, ROB.sorry); }
  }
  async his() {
    const v = this.v, C = v.far; v.pose = aside; C.gaze = null; await alive(v.walk(C, mark.x, mark.z, Math.PI + 0.16)); C.pz = 'ready'; let got = 0;
    for (let i = 0; i < 3 && this.p[1] > 0; i++) {
      C.dart = true; C.pz = 'aim'; C.shaky = this.nerves[1] * 2; await wait(0.62 + Math.random() * 0.35); C.dart = false; C.pz = 'let'; const n = clamp(this.nerves[1] + (this.p[0] <= 60 ? 0.12 : 0)), a = this.p[1] <= 50 && this.p[1] > 25 ? spot('bull') : spot(20), d = theirs(a, n), to = V3(d.x, BY + d.y, BZ); await alive(v.fly(v.handOf(C), to, 0.2, { flight: this.flight })); const s = score(d.x, d.y); this.p[1] = Math.max(0, this.p[1] - s.pts); got += s.pts; this.show(s.label); await wait(0.42);
    } C.pz = 'stand'; ui.sub(`${this.foe} scored ${got}. ${this.p[1] ? this.p[1] + ' to go.' : `${this.foe} wins the leg.`}`, { ms: 1400 }); if (Math.random() < 0.4 && this.p[1] > 0) { await wait(0.9); this.say(got > 60 ? this.L.mine : this.L.bad); } await wait(1.1); v.pull();
  }

  // ---- the wall ----
  // They stand there. You throw. Resolves with 'circle', 'head', 'body', and in the final, 'hand' or 'shot'.
  async wallHim() {
    const v = this.v, C = v.far, M = v.maureen, L = this.L, first = !this.told.him; this.told.him = true; ui.bug(null); await fade(0, 0.35); v.pull(); v.pose = { eye: V3(0, 1.66, OCHE + 0.42), at: V3(0, 1.55, BZ) }; v.snap = true; C.path = null; C.at(0, BZ + 0.2, 0); C.pz = 'still'; C.dart = false; C.shaky = 1.5; C.gaze = V3(0, 1.62, 0); C.setMood('fear'); v.pub.mood('fear');
    const side = this.final ? -1 : Math.random() < 0.5 ? -1 : 1, ring = { x: side * (0.235 * (C.look.wide ? 1 : 0.98)), y: BY + 0.05, r: this.foe === 'Rob' ? 0.056 : 0.062 }; v.pub.chalk(ring); if (this.final) { M.at(1.02, BZ + 0.72, -1.4); M.setMood('stern'); v.mark = v.head(C); } await fade(1, 0.35); C.setMood('fear'); await speak(v, first ? L.wall : L.again);
    v.pose = { eye: V3(0, 1.66, OCHE + 0.42), at: this.final ? V3(0.16, 1.6, BZ) : V3(0, 1.68, BZ), k: 4 }; v.hand.nerves = clamp(this.nerves[0] + (this.final ? 0.2 : 0.3));
    if (this.final) { v.second = V3(); ui.tip('One dart. Two targets', `Hit the white circle to carry on with the match. Or hit Maureen\u2019s hand, inside the red circle, to make her drop the gun. If you aim for her and miss, she will shoot you. ${HOLD()}`); } else ui.tip('Hit the white circle', `One dart. If you miss everything, you throw again. If you hit ${this.foe}, he will play worse. ${HOLD()}`);
    let res, struck; if (this.final) v.stops = p => { const e = v.eye, o = v.second, q = (o.z - e.z) / (BZ - e.z), x = e.x + (p.x - e.x) * q, y = e.y + (p.y - e.y) * q, d = Math.hypot(x - o.x, y - o.y); struck = d < HAND ? 'hand' : d < 0.34 || p.x > 0.52 ? 'near' : null; return struck === 'hand' ? V3(x, y, o.z + 0.03) : null; };
    try {
      for (let go = 0; ; go++) {
        v.zoom = this.final ? 25 : 21; struck = null; const p = await alive(v.throwing());
        if (struck === 'hand') { res = 'hand'; break; } if (struck === 'near') { res = 'shot'; break; }
        const h0 = v.head(C), e = v.eye, k = (BZ - e.z) / (h0.z - e.z), h = { x: e.x + (h0.x - e.x) * k, y: e.y + (h0.y - e.y) * k }; res = wall(p, h, ring); if (res === 'circle') { await wait(0.1); C.setMood('plead'); break; } if (res === 'miss') { await wait(0.3); this.say(L.miss); await wait(1.2); v.say(M, 'Maureen', 'You missed. Throw again.'); await wait(0.9); v.hand.nerves = clamp(v.hand.nerves + 0.06); continue; }
        const g = v.stuck.at(-1); if (g) { const q = (h0.z + 0.1 - e.z) / (BZ - e.z); g.position.set(e.x + (p.x - e.x) * q, e.y + (p.y - e.y) * q, h0.z + (res === 'head' ? 0.1 : 0.12)); C.root.updateMatrixWorld(true); (res === 'head' ? C.head : C.j.spine).attach(g); v.stuck.pop(); } this.hits++; audio.splat(0, 0.6); audio.yelp(CAST[this.foe].voice * 1.7); v.gore.burst({ x: p.x, y: p.y, z: h0.z + 0.12 }, { x: 0, y: 0.1, z: 1 }, res === 'head' ? 60 : 30, 2.2, 0.5); C.stain(res === 'head' ? 0.9 : 0.5); C.pz = res === 'head' ? 'cover' : 'stand'; C.setMood('cry'); v.shake = 0.03; this.nerves[1] = clamp(this.nerves[1] + (res === 'head' ? 0.4 : 0.22)); C.shaky = 3; break;
      }
    } finally { v.stops = null; v.second = null; ui.tip(null); }
    if (res === 'hand' || res === 'shot') return res;
    v.zoom = 30; v.pub.chalk(null); await wait(0.9); if (res === 'circle') { this.nerves[1] = clamp(this.nerves[1] + 0.05); await speak(v, L.safe); }
    else { v.pub.mood('fear', 'headhands'); await speak(v, [res === 'head' ? L.head : L.body, L.leave]); const k = await choice(`${this.foe} is staring at you.`, ['\u201cI\u2019m sorry. My hand slipped.\u201d', 'Say nothing.']); await speak(v, [k ? L.cold : L.sorry]); if (k) this.cold = true; }
    await fade(0, 0.4); v.zoom = 0; v.pull(); if (this.final) { v.mark = null; M.at(1.95, 0.35, -2.2); } C.at(rest.x, rest.z, Math.PI + 0.2); C.gaze = null; C.pz = 'stand'; C.setMood(res === 'circle' ? 'worry' : 'cry'); C.shaky = this.nerves[1] * 2; v.pub.mood('worry'); v.pose = {}; v.snap = true; await fade(1, 0.4); return res;
  }
  // You stand there. They throw.
  async wallYou() {
    const v = this.v, C = v.far, L = this.L, first = !this.told.you; this.told.you = true; ui.bug(null); await fade(0, 0.35); v.pull(); v.zoom = 0; C.path = null; C.at(0.1, OCHE + 0.42, Math.PI); C.pz = 'ready'; C.dart = true; C.gaze = V3(0, 1.66, BZ); v.pose = { eye: V3(0, 1.66, BZ + 0.26), at: V3(0.06, 1.56, OCHE + 0.4), fov: 36 }; v.snap = true; v.pub.watch.set(0, 1.5, BZ); C.setMood('worry'); await fade(1, 0.35);
    await speak(v, first ? L.brace : L.brace2); v.pose = { eye: V3(0, 1.66, BZ + 0.26), at: V3(0.06, 1.58, OCHE + 0.4), fov: 34 };
    v.hand.nerves = clamp(this.nerves[0] + 0.3); v.brace(true); ui.tip('Keep still', `${input.touch ? 'Use your left thumb' : 'Use the mouse'} to keep the dot between the marks until ${this.foe} has thrown.`); await wait(1.4); C.pz = 'aim'; C.shaky = 1.2 + this.nerves[1]; await wait(1.8 + Math.random() * 2.4); C.pz = 'let'; C.dart = false; const side = Math.random() < 0.5 ? -1 : 1, ok = v.steady(), to = V3(side * (ok ? 0.17 : 0.055), 1.69, BZ + 0.2); audio.breath(true, 0.8); await alive(v.fly(v.handOf(C), to, 0.24, { flight: this.flight, stay: false, quiet: true })); v.brace(false); ui.tip(null); thunk(side * 0.8, 1.6); v.shake = 0.05;
    if (ok) { await wait(0.5); audio.sigh(0.6); ui.sub('It hits the board, right next to your ear.', { ms: 2000 }); await wait(1.3); C.pz = 'stand'; await speak(v, L.fine); }
    else { this.cuts++; audio.splat(side * 0.6, 0.7); audio.yelp(180); ui.lens(16); v.flash = 0.3; game.run(dt => v.dead || (v.flash = Math.max(0, v.flash - dt * 2)) === 0); this.nerves[0] = clamp(this.nerves[0] + 0.1); C.pz = 'cover'; C.setMood('fear'); await wait(0.5); ui.sub('You moved, and the dart has cut your cheek open. Your hand will shake more now.', { ms: 3200 }); await wait(2.6); await speak(v, L.cut); }
    await fade(0, 0.4); C.at(rest.x, rest.z, Math.PI + 0.2); C.gaze = null; C.dart = false; C.pz = 'stand'; C.setMood('worry'); v.pub.watch.set(0, 1.5, OCHE); v.pose = {}; v.snap = true; await fade(1, 0.4); return ok;
  }
}
