// The things that happen more than once: a round of betting, a shooting, a smile, and a photo.
import { THREE } from '../../engine/gfx/core.js';
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { input, wait, talk, choice, card, fade, speak, alive, run, go, QUIT } from '../../engine/stage.js';
import { View, V3, clamp, lerp, smooth, EYE } from './view.js';
import { UP, TOP, GLASS, LINE } from './places.js';
import { CLUES, alive as living } from './state.js';
import { Read, Steady, Snap, wagers, doomed, loser as pick, settle, STAKE, HELP } from './games.js';
import { NAME, CAST, WORD, num } from './cast.js';
import { TIPS, ROUND, FIRST, LAST, AFTER } from './words.js';
import { hud } from './hud.js';
import * as snd from './sounds.js';

export const S = () => game.save, knows = id => game.found.includes(id), soft = p => { p.catch(() => {}); return p; }, ease = () => game.settings.ease || 0;
export const mark = cp => { const s = S(); s.cp = cp; game.stored = structuredClone(s); game.store(); };
export const fill = (t, o) => Array.isArray(t) ? t.map(l => fill(l, o)) : t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? _);
export async function open(place, o) { ui.clear(); hud.off(); ui.bars(false); game.fade = 0; game.rate = 1; const v = new View(place, o); await game.show(v, 'match'); return v; }
export const blank = () => { game.fade = 0; hud.off(); return { scene: new THREE.Scene(), cam: new THREE.PerspectiveCamera(), grade: {}, mode: 'menu', update() {}, dispose() {} }; };
export const dark = async lines => { ui.clear(); await game.show(blank(), 'menu'); await talk(lines); };
export const at = (v, eye, look, fov = 46, o = {}) => { v.pose = { eye: V3(...eye), at: V3(...look), fov, ...o }; if (!o.k) v.snap = true; };
export const seat = (v, k) => { v.turn = false; v.base = null; v.pose = { eye: V3(...EYE), at: V3(0, 1.38, -4), fov: 58, k }; if (!k) v.snap = true; };
// Something worth remembering. It goes in the pause menu, so nobody has to.
export function learn(id) { if (!id || knows(id)) return; game.found.push(id); game.store(); audio.paper(); const mine = game.tipping = {}; ui.tip('You found something out', `${CLUES[id]} ${input.touch ? 'Tap [Pause]' : 'Press [Esc]'} and choose “What you know” to read it again.`); game.wait(8).then(() => { if (game.tipping === mine) ui.tip(null); }); }
export async function voice(v, lines) { for (const l of [].concat(lines)) { if (l.startsWith('Announcer') && !v.spoke) { v.spoke = true; snd.chime(); await wait(0.9); } if (!l.startsWith('Announcer')) v.spoke = false; await speak(v, l); } v.spoke = false; }
export const tip = k => { game.tipping = {}; if (!k) return ui.tip(null); ui.tip(TIPS[k][0], TIPS[k][input.touch ? 2 : 1]); };
const failed = async ({ title, body }) => { ui.sub(null); if (await alive(ui.menu(title, [body, ROUND.easier], ROUND.again, { panel: true }))) throw QUIT; };
const list = v => ({ chips: S()?.chips, tells: v.tells, strikes: v.strikes, title: v.place.labels ? 'Who will drop it?' : undefined });
export const table = (v, on = true) => (on ? hud.table(list(v)) : hud.table());

// ---- reading their faces. Gives back who you caught, and who they have bet on ----
export async function read(v, round, { looks = 3, first = false, players = living(S()) } = {}) {
  const W = wagers(round, players); for (let e = ease(); ; e++) {
    const r = new Read({ looks, ease: e, slow: 1, teach: first }), tells = v.tells = {}; v.strikes = 0; v.play = 'read'; v.turn = false; table(v); if (first) tip('read'); let told = !first; v.model = r;
    await run(dt => {
      const g = v.gazing(), x = r.update(dt, g), n = r.now; for (const k in NAME) v.cast[NAME[k]].act = n && n.id === k ? r.s : null;
      if (x) {
        if (x.type === 'habit') snd.habit(x.id); else if (x.type === 'caught') { snd.got(); tells[x.id] = W[x.id] || 'waiting for you'; ui.sub(W[x.id] ? fill(ROUND.sees[round === 'glass' ? 'glass' : 'dies'], { WHO: NAME[x.id], P: W[x.id] }) : ROUND.sees.hugo, { ms: 2300 }); if (first && Object.keys(tells).length === 1) tip(null); }
        else if (x.type === 'turn') { hud.warn('LOOK DOWN', true); audio.heart(1); if (!told) { told = true; tip('plate'); game.wait(7).then(() => { if (!v.dead && v.play === 'read') tip(null); }); } } else if (x.type === 'stare') { hud.warn('LOOK DOWN'); snd.stare(); } else if (x.type === 'strike') { hud.warn(null); snd.bad(); v.strikes = r.strikes; v.shake = 0.03; ui.sub(fill(ROUND.strike[r.strikes - 1] || '', { WHO: NAME[x.id] }), { ms: 2300 }); } else if (x.type === 'safe') { hud.warn(null); } table(v);
      }
      if (r.s === 'stare' && g === 'plate') hud.warn('STAY DOWN', true); return r.s === 'over' || r.strikes >= 3;
    }); v.play = null; hud.aim(null); hud.warn(null); tip(null); for (const k in NAME) v.cast[NAME[k]].act = null; if (r.strikes < 3) { seat(v, 5); return tells; } audio.music(null, { fade: 0.4 }); v.all = true; seat(v, 5); await wait(1.2); await fade(0, 0.4); await failed(ROUND.caught); v.all = false; await fade(1, 0.4);
  }
}
// ---- buying somebody a bit of help. Gives back who you helped, or null ----
export async function help(v, round, lines, off, bought) {
  const s = S(), L = living(s), D = doomed(round, L), next = D.find(p => p !== D[0]); await speak(v, lines); if (s.chips < HELP) { await talk(ROUND.poor); return null; } v.turn = false; seat(v, 5); const who = L.filter(p => round !== 'race' || D.includes(p)), k = await choice('', [...who.map(p => fill(ROUND.buy[round], { P: p })), ROUND.keep]); if (k >= who.length) return null; s.chips -= HELP; table(v); snd.bell(); await speak(v, fill(bought, { WHO: who[k] })); if (who[k] === D[0]) { v.cast.Constance.still = true; v.turnTo(v.cast.Constance, 30); snd.spoon(); await wait(0.5); await talk(fill(off, { NEXT: next })); v.cast.Constance.still = false; if (v.tells) { v.tells.ashby = next; table(v); } seat(v, 5); } return who[k];
}
// ---- the betting mat ----
export async function bet(v, rows, { teach = false, stake = STAKE, copies = true } = {}) {
  const s = S(); if (stake && s.chips < stake) { v.turn = true; await speak(v, ROUND.lent); s.chips += 4; s.lent = 1; v.turn = false; table(v); snd.chip(4); }
  const P = v.place, marks = {}, T = v.tells || {}; for (const k in T) if (rows.includes(T[k])) (marks[T[k]] ||= []).push(NAME[k]); P.bets(rows, marks, null); P.felt.visible = true; P.felt.position.y = TOP + 0.1; const st = v.chips(4); at(v, [0, 1.62, 1.42], [0, TOP, 0.84], 42, { k: 6 }); if (teach) tip('bet'); v.play = 'bet'; const old = v.quick; v.quick = 12; let held = 0, last = '', got = null, armed = false, was = null; hud.table({ chips: stake ? s.chips : null }); ui.wait = () => { armed = true; };
  await run(dt => { const x = v.tip.x * 0.5, z = 0.84 - v.tip.y * 0.36, on = P.over(x, z), k = on ? on.join() : ''; if (k !== was) { was = k; held = 0; if (k) snd.chip(1); } if (on) held += dt; const hot = `${k}|${input.touch && held > 0.3 ? Math.floor(held * 12) : 0}`; if (hot !== last) { last = hot; P.bets(rows, marks, on, input.touch ? clamp((held - 0.3) / 1.1) : 0); } st.position.set(x, TOP + 0.103 + (on ? 0 : 0.03), z); if (armed && !on) { armed = false; ui.wait = () => { armed = true; }; } if (on && (armed || (input.touch && held > 1.4))) { got = { on: rows[on[0]], kind: on[1], at: on }; return true; } return false; });
  ui.wait = null; v.quick = old; v.play = v.model = null; tip(null); snd.chip(3); const [bx, bz] = P.box(...got.at); st.position.set(bx, TOP + 0.104, bz); P.bets(rows, marks, got.at, 1); await wait(0.6); if (stake && got.kind === 'dies') s.bets++; if (copies) { (marks[got.on] ||= []).push('Hugo'); P.bets(rows, got.kind === 'dies' ? marks : { ...marks, [got.on]: marks[got.on].filter(n => n !== 'Hugo') }, got.at, 1); snd.chip(2); ui.sub(fill(ROUND.copies, { P: got.on }), { ms: 2400 }); } await wait(1.5); P.felt.visible = false; v.chips(0); seat(v, 5); table(v); return got;
}
export async function pay(v, b, dead) { const n = settle(b, dead), s = S(); s.chips = Math.max(0, s.chips + n); table(v); snd.chip(n > 0 ? 5 : 1); await talk(fill(n > 0 ? ROUND.win : ROUND.lose, { N: { 2: 'two', 6: 'six' }[Math.abs(n)] })); return n; }

// ---- keeping your face still ----
export async function smile(v, { need = 5, hard = 1 } = {}) {
  for (let e = ease(), n = 0; ; e++, n++) {
    const s = new Steady({ need, ease: e, pull: 0.92 * hard, bias: -0.5, lo: -0.28, hi: 0.32, slack: 1.8 }); v.turn = false; v.all = true; tip('smile'); const order = ['Hugo', 'Constance', 'Victor', 'Ines', 'Margot']; let i = -1; let next = 0; v.model = s;
    await run(dt => { next -= dt; if (next <= 0) { i = (i + 1) % 5; next = 1.35; v.turnTo(v.cast[order[i]], 34); v.pose.k = 3; } const x = s.update(dt, v.tip.y * 1.25); hud.grin(s); audio.tension(0.5 + s.bad * 0.3); if (s.ok === false && Math.random() < dt * 3) audio.heart(0.8); return !!x; }); hud.grin(null); tip(null); v.all = false; if (s.w === 0) { seat(v, 4); return; } snd.bad(); await fade(0, 0.3); await failed(ROUND.slip); await fade(1, 0.3);
  }
}
// ---- a needle, and somebody who is pulling it the other way. 0: you won ----
export async function steady(v, k, label, o = {}) { const s = new Steady({ ease: ease() + (o.extra || 0), ...o }); v.model = s; tip(k); await run(dt => { const x = s.update(dt, v.tip.x * 1.25); hud.gauge(s, label); o.on?.(s, dt); return !!x; }); hud.gauge(null); tip(null); return s.w; }
// ---- taking a photo of something, without being seen. where: a place in the world ----
export async function snap(v, where, { steps = 2, need = 2.2, onSteps, text = 'HOLD IT STILL' } = {}) {
  for (let e = ease(); ; e++) {
    v.cam.updateMatrixWorld(); const q = V3(...where).project(v.cam), s = new Snap({ at: [clamp(q.x, -0.8, 0.8), clamp(q.y, -0.35, 0.6)], steps, need, ease: e }); v.model = s; tip('snap');
    await run(dt => { const p = { x: v.tip.x, y: v.tip.y }, x = s.update(dt, p); if (x) { if (x.type === 'steps') { hud.warn('SOMEBODY IS COMING', true); for (let i = 0; i < 4; i++) setTimeout(() => { if (!v.dead) snd.heel(0.6 - i * 0.15, 0.5 + i * 0.2); }, i * 290); onSteps?.('steps'); } else if (x.type === 'look') { hud.warn('HIDE YOUR PHONE'); snd.stare(); onSteps?.('look'); } else if (x.type === 'clear') { hud.warn(null); onSteps?.('clear'); } else if (x.type === 'strike') { hud.warn(null); snd.bad(); v.shake = 0.03; ui.sub('Somebody nearly saw your phone.', { ms: 2000 }); onSteps?.('clear'); } } hud.cell(p, s.k / s.need, s.on, p.y < -0.62 ? '' : s.on ? text : 'FIND THE PAPER'); return s.w !== undefined || s.strikes >= 3; }); hud.warn(null); hud.cell(null); tip(null); if (s.w === 0) { snd.shutter(); v.flash = 0.35; game.run(dt => v.dead || (v.flash = Math.max(0, v.flash - dt * 3)) === 0); await wait(0.5); return; } await fade(0, 0.4); await failed(ROUND.seen); await fade(1, 0.4);
  }
}

// ---- the people in the gym ----
export const others = (v, who, z = -8.7) => { for (const n of living(S())) if (n !== who) { const P = v.cast[n]; if (!P || P.gone) continue; v.noSpoon(P); P.run = null; P.pz = 'stand'; soft(v.walk(P, LINE(CAST[n].n - 1)[0], z, 0, 1.8)); } };
// In front of the glass, on their knees, in the middle of a sentence
export async function death(v, who, { lines = [], quick = false } = {}) {
  const P = v.cast[who], s = S(); ui.sub(null); hud.table(); await voice(v, fill(ROUND.last, { NUM: num(who) })); audio.music(null, { fade: 1.5 }); others(v, who); v.noSpoon(P); P.run = null; P.pz = 'stand'; P.setMood('fear'); const G = v.cast.Guard || v.add('Guard', 4.7, -4.6, -Math.PI / 2, UP); G.root.visible = true; G.setMood('stern'); G.pz = 'guard'; G.mark = null; G.at(4.7, -5.2, -Math.PI / 2, UP); at(v, [0.35, 1.72, -2.35], [0.1, 1.5, -4.2], 60, { k: 3 }); P.gaze = null; await alive(v.walk(P, 0, -3.85, 0, 1.7)); v.pose = { ...v.pose, at: V3(0, 1.72, -3.85), fov: 46 }; if (FIRST[who]) { P.setMood('plead'); await speak(v, FIRST[who]); } if (lines.length) await speak(v, lines); soft(v.walk(G, -0.95, -3.95, Math.PI / 2, 2)); P.pz = 'kneel'; P.setMood('cry'); v.pose = { ...v.pose, eye: V3(0.12, 1.62, -2.62), at: V3(0, 1.5, -3.85), fov: 44, k: 3 }; audio.thud(0, 0.4); await wait(1.4); if (!quick) audio.sob(CAST[who].voice, { pan: 0 });
  await alive(game.until(() => !G.path)); v.gun(G, v.head(P)); audio.cock(-0.3); const t = LAST[who]; v.say(P, who, t); await wait(0.75 + t.length * 0.05); ui.sub(null); const h = v.head(P); G.fl = 0.07; v.shotAt(); P.shoot('R'); v.gore.shot(h, V3(0.8, 0.15, 0.6)); v.place.splash(0.36, 1.62, 1.15); v.place.splash(0.05, 1.45, 0.7); v.place.splash(0.8, 1.9, 0.6); audio.splat(0.1, 1.2); v.die(P, 'left'); await wait(0.5); if (Math.random() < 1) audio.panic(3, 0.6); for (const n of living(s)) if (n !== who && v.cast[n]) { v.cast[n].pz = 'cover'; v.cast[n].setMood('scream'); } G.mark = null; s.lost.push(who); await wait(2.4); G.pz = 'guard';
  soft(v.walk(G, 4.7, -5.2, 0, 1.6)); for (const n of living(s)) if (v.cast[n]) { v.cast[n].setMood('cry'); v.cast[n].pz = 'beg'; } seat(v, 2.4); await wait(0.9); if (AFTER[who]) { v.turn = true; await speak(v, AFTER[who]); v.turn = false; } seat(v, 4); table(v);
}
export const clean = v => { for (const n in v.cast) { const P = v.cast[n]; if (CAST[n].n && P.gone) P.root.visible = false; if (CAST[n].n && !P.gone) { P.pz = 'stand'; P.setMood('fear'); } } };

// ---- there and back, with an egg on a spoon ----
export async function race(v, ids, last, { cheer = [], drops = [3.6, 8.6], fell = null, music = 'round1' } = {}) {
  const X0 = -3.3, X1 = 3.3, L = X1 - X0; ids.forEach((n, i) => { const P = v.cast[n]; P.path = null; P.at(X0, -4.72 - i * 0.95, Math.PI / 2, UP); v.spoon(P); P.pz = 'hold'; P.setMood('worry'); P.gaze = V3(5, UP + 1.5, P.root.position.z); }); for (const n of living(S())) if (!ids.includes(n)) { v.cast[n].path = null; v.cast[n].at(-2.4 + CAST[n].n * 0.8, -9.3, 0, UP); v.cast[n].pz = 'stand'; } const ahead = ids.filter(n => n !== last), T = { [ahead[0]]: 11.4, [ahead[1]]: 12.2, [last]: 10.2 }, down = 2.1; let t = -3.2, done = false, said = 0, over = false; at(v, [0.6, 1.7, -2.25], [-2.4, 1.35, -5.4], 58); audio.music(music, { fade: 0.4, g: 0.9 }); audio.tension(0.4); const state = {}, X = {};
  await run(dt => { const o = t; t += dt; if (o < 0 && t >= 0) { snd.whistle(); for (const n of ids) v.cast[n].setMood('grit'); }
    for (const n of ids) { const P = v.cast[n]; let m = Math.max(0, t), stop = false; if (n === last) for (const [i, d] of drops.entries()) { const w = i === drops.length - 1 && fell ? 99 : down; if (t > d) { m -= Math.min(t - d, w); if (t < d + w) stop = true; if (!state[d]) { state[d] = 1; snd.egg((X[n] || 0) / 5); audio.yelp(CAST[n].voice * 1.2, { dist: 0.3, g: 0.3 }); if (i === drops.length - 1 && fell) ui.sub(fell, { ms: 2600 }); } } } const k = clamp(m / T[n]), d = k * 2, back = d > 1, x = X0 + (back ? 2 - d : d) * L; X[n] = x; P.root.position.x = x; const want = k >= 1 ? 0 : back ? -Math.PI / 2 : Math.PI / 2; P.root.rotation.y += Math.atan2(Math.sin(want - P.root.rotation.y), Math.cos(want - P.root.rotation.y)) * Math.min(1, dt * 8); P.gaze = null; if (t < 0 || k >= 1) { P.run = null; P.pz = 'hold'; if (k >= 1) P.setMood('cry'); } else if (stop) { P.run = null; P.pz = fell && t > drops.at(-1) ? 'kneel' : 'stoop'; P.setMood('fear'); P.egg.visible = false; } else { P.run = 0.75; P.egg.visible = true; P.setMood('grit'); } }
    const lead = Math.max(...ids.map(n => clamp((n === last ? Math.max(0, t) - drops.filter(d => t > d).reduce((a, d) => a + Math.min(t - d, down), 0) : Math.max(0, t)) / T[n]))), f = drops.some(d => t > d && t < d + 1.6) ? X[last] : ids.reduce((a, n) => a + X[n], 0) / ids.length; v.pose = { eye: V3(0.2 + f * 0.25, 1.7, -2.3), at: V3(f * 0.92, 1.35, -5.3), fov: drops.some(d => t > d && t < d + 1.6) ? 40 : 56, k: 3 }; audio.tension(0.35 + lead * 0.6); if (cheer[said] && t > 2 + said * 4.4) v.say(v.cast[cheer[said].split(':')[0]], cheer[said].split(':')[0], cheer[said++].replace(/^\w+: /, '')); if (!over && t > 12.3) { over = true; snd.whistle(); done = t; } return over && t > done + 1.3; });
  for (const n of ids) { v.cast[n].run = null; v.cast[n].gaze = null; } audio.tension(0.6);
}
// ---- three rings each ----
const ringOf = (v, col) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.016, 5, 14), v.place.flat(col, { vc: false, glow: 0x181008 })); v.scene.add(m); return m; };
const fly = (v, m, a, b, { h = 1.0, s = 0.85, bend = null } = {}) => game.run((() => { let t = 0; return dt => { if (v.dead) return true; t += dt; const k = clamp(t / s), p = a.clone().lerp(b, k); p.y += Math.sin(k * Math.PI) * h * 0.6; if (bend && k > 0.72) p.x += smooth((k - 0.72) / 0.28) * bend; m.position.copy(p); m.rotation.set(Math.PI / 2 + (1 - k) * 0.5, 0, t * 9); return k >= 1; }; })());
export async function hoopla(v, last, helped) {
  const L = living(S()), P = v.place; P.pegs.visible = true; const X = i => -1.2 + i * (2.4 / Math.max(1, L.length - 1)), ax = i => P.pegs.position.x + X(i), score = L.map(() => 0), show = () => hud.table({ score: L.map((n, i) => [n, score[i]]) }); L.forEach((n, i) => { const Q = v.cast[n]; Q.path = null; Q.at(ax(i), -6.7, 0, UP); Q.pz = 'throw'; Q.setMood('grit'); Q.gaze = V3(ax(i), UP + 0.4, -4.5); }); at(v, [0.5, 1.95, -2.2], [0, 1.0, -5.4], 58); show(); audio.music('round2', { fade: 0.4, g: 0.9 }); audio.tension(0.5); await wait(1.4);
  const make = { [last]: [0, 1, 0] }, shape = [[1, 1, 0], [1, 0, 1], [0, 1, 1]]; let q = 0; for (const n of L) if (n !== last) make[n] = shape[q++ % 3]; if (helped && make[helped] && helped !== last) make[helped] = [...make[helped], 1];
  const toss = async (i, r, slow) => { const n = L[i], Q = v.cast[n], ok = make[n][r]; Q.k = 0; await wait(0.12); Q.k = 1; audio.step('wood', 0.3, X(i) / 2); const m = ringOf(v, [0xd83a30, 0xe8c840, 0x3a7ad0, 0x4aa058][i]), a = V3(ax(i), UP + 1.35, -6.3), on = V3(ax(i), UP + 0.16 + score[i] * 0.035, -4.5), miss = V3(ax(i) + (r % 2 ? 0.3 : -0.3), UP + 0.02, -4.1 - r * 0.12); await alive(fly(v, m, a, slow ? V3(ax(i), UP + 0.5, -4.5) : ok ? on : miss, { s: slow ? 1.5 : 0.8, bend: slow ? 0.55 : null })); if (slow) { snd.magnet(); const p = m.position.clone(); await alive(fly(v, m, p, V3(p.x + 0.12, UP + 0.02, -4.2), { h: 0, s: 0.3 })); } snd.peg(X(i) / 2, !!ok); if (ok) { score[i]++; show(); Q.setMood('worry'); } else Q.setMood('fear'); };
  for (let r = 0; r < 4; r++) { const J = []; L.forEach((n, i) => { if (make[n][r] == null || (n === last && r === 2)) return; J.push((async () => { await wait(i * 0.45); await toss(i, r); })()); }); await Promise.all(J.map(soft)); if (J.length) await wait(0.5); audio.tension(0.6 + r * 0.1); }
  const i = L.indexOf(last); at(v, [ax(i) + 0.35, 1.75, -2.6], [ax(i), 1.15, -5.4], 44, { k: 3 }); v.cast[last].setMood('plead'); await wait(1.1); await toss(i, 2, true); v.cast[last].setMood('cry'); await wait(0.6);
}
// ---- as hard as you can ----
export const mallet = v => { const g = new THREE.Group(), w = v.place.flat(0x8a5a34, { vc: false }), a = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.85, 7), w), h = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.26, 10), v.place.flat(0x5a3420, { vc: false })); a.position.y = -0.3; h.position.y = -0.74; h.rotation.x = Math.PI / 2; g.add(a, h); return g; };
export async function strongman(v, last, helped, during) {
  const L = living(S()), P = v.place, T = P.tower; T.visible = true; const order = [...L.filter(n => n !== last), last], got = {}, top = { [order[0]]: 71, [order[1]]: 64, [last]: 38 }; if (helped && helped !== last) top[helped] = 93; const show = () => hud.table({ score: order.map(n => [n, got[n] ?? '...'.slice(0, 0)]) }); L.forEach((n, i) => { const Q = v.cast[n]; Q.path = null; Q.at(2.2 + i * 0.8, -7.4, -0.6, UP); Q.pz = 'stand'; Q.setMood('fear'); }); at(v, [0.75, 1.9, -2.3], [0, 1.75, -6], 58); audio.music('round3', { fade: 0.4, g: 0.9 }); audio.tension(0.5); show(); const ham = mallet(v); ham.rotation.x = 0; await wait(1.2);
  for (const n of order) { const Q = v.cast[n], bad = n === last; await alive(v.walk(Q, -0.85, -5.62, Math.PI / 2, 1.9)); Q.j.haR.add(ham); Q.pz = 'hammer'; Q.setMood(bad ? 'plead' : 'grit'); Q.gaze = V3(0, UP + 0.2, -5.65); v.pose = { eye: V3(0.6, 1.8, -2.5), at: V3(0, 1.7, -6), fov: 54, k: 3 }; await wait(0.9); if (during?.[n]) await during[n](); Q.pz = 'swing'; Q.k = 0; await wait(0.55); Q.k = 1; audio.yelp(CAST[n].voice, { g: 0.3, dist: 0.2 }); await wait(0.13); snd.whack(); v.shake = 0.03; const H = top[n], y = k => 0.34 + k / 100 * 2.95; let t = 0, jerk = false; await run(dt => { t += dt; let k = H * (1 - (1 - clamp(t / 0.75)) ** 2); if (bad) { k = 82 * (1 - (1 - clamp(t / 0.8)) ** 2); if (k > H) { k = H; if (!jerk) { jerk = true; snd.magnet(); } } } P.puck.position.y = y(k); got[n] = Math.round(k); show(); return t > 0.95; }); if (H > 90) snd.bell(); Q.setMood(bad ? 'cry' : 'worry'); await wait(1.0); t = 0; const from = P.puck.position.y; go(alive(game.run(dt => { t += dt; P.puck.position.y = lerp(from, 0.34, clamp(t / 0.4)); return v.dead || t > 0.4; }))); if (!bad) { ham.removeFromParent(); Q.pz = 'stand'; Q.gaze = null; soft(v.walk(Q, -2.6 - order.indexOf(n) * 0.8, -7.4, 0.6, 1.7)); await wait(0.7); } } ham.removeFromParent();
}
export { choice, card, THREE, pick, GLASS, WORD };
