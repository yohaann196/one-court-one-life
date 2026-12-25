// Half an hour until pudding. Four people who think that nobody is listening, two guards, and a waiter with a key.
import { game } from '../../engine/game.js';
import { ui } from '../../engine/ui.js';
import { audio } from '../../engine/audio/audio.js';
import { wait, talk, fade, speak, alive, go } from '../../engine/stage.js';
import { tour, sit } from '../../engine/tour.js';
import { clear, notice, torch } from '../../engine/guard.js';
import { inRoom, ROOMS } from './places.js';
import { HOUSE, MAIN, PLAY } from './words.js';
import { learn, knows, until_, tip, banter, ease } from './scenes.js';
import { manor, grab } from './hunt.js';
import { hud } from './hud.js';
import * as snd from './sounds.js';

const JOBS = { cases: 'key', study: 'next', Hugo: 'bills', Ines: 'notes', Victor: 'files', Margot: 'mirror' }, ALL = Object.values(JOBS).length, done = () => Object.values(JOBS).filter(knows).length;
// Where each of them stands, which way they face when they think that they're alone, and how they stand
const WHO = { Hugo: { p: [-0.72, -1.72, Math.PI], pz: 'sick', mood: 'fear', on: 'worry' }, Ines: { p: [-0.5, -1.5, Math.PI], pz: 'wash', mood: 'calm', on: 'stern' }, Victor: { p: [-1.55, -1.85, Math.PI], pz: 'guard', mood: 'stern', on: 'stern' }, Margot: { p: [0.1, -1.5, Math.PI], pz: 'preen', mood: 'cry', on: 'smile' } };
const BEAT = [[-10.4, -0.1], [10.4, 0.2], [10.4, 8.2], [-10.4, 8.2]], turnTo = (r, a, k) => { r.rotation.y += Math.atan2(Math.sin(a - r.rotation.y), Math.cos(a - r.rotation.y)) * Math.min(1, k); };
export async function sneak() {
  let lost = PLAY.seen, first = true; await until_(async e => {
    const v = await manor({ x: -11, z: 0, yaw: -Math.PI / 2, fast: [2.7, 4], fov: 64 }), P = v.place, R = P.rooms, H = ease() + e; let end = null, sus = 0, chat = first ? banter(v, MAIN.end, { first: 0.6 }) : null, last = null; if (knows('box')) { R.study.box.visible = false; } if (R.study.sheet) R.study.sheet.visible = knows('box') && !knows('next');
    // the four of them, and Joel
    for (const n in WHO) { const X = WHO[n], [x, z] = inRoom(n, X.p[0], X.p[1]), Q = v.add(n, x, z, X.p[2] + ROOMS[n][2]); Q.pz = X.pz; Q.setMood(X.mood); Q.stare = true; Q.busy = true; Q.home = Q.root.rotation.y; Q.next = 5 + Math.random() * 4; Q.s = 'away'; Q.t0 = 0; }
    const [jx, jz] = inRoom('cases', 1.95, 1.5), J = v.add('Joel', jx, jz, ROOMS.cases[2] + 0.4); J.setMood('worry'); J.pz = 'tray';
    // two guards, on opposite sides of the house. If you keep getting caught, one of them goes home
    const G = (H > 1 ? [2] : [0, 2]).map((k, i) => { const g = v.add(i ? 'Two' : 'Guard', ...BEAT[k ? 2 : 1], 0, 0, i ? { ...v.cast.Guard.look, seed: 331 } : undefined); if (i) v.arm(g); g.busy = true; g.stare = true; g.pz = 'guard'; g.setMood('stern'); g.speed = 1.35 - Math.min(3, H) * 0.08; g.i = k; g.beam = torch(v.env, v.scene, g); const go_ = () => { g.i = (g.i + 1) % 4; const [x, z] = BEAT[g.i]; g.path = { x, z, ry: g.root.rotation.y, done: go_ }; }; if (!k) { g.i = 0; g.at(-3.5, -0.1, Math.PI / 2); } else { g.i = 2; g.at(3, 8.2, -Math.PI / 2); } go_(); return g; });
    const caught = (who, text) => { if (end) return; end = 'seen'; const W = v.feet, h = v.cast[who]; hud.warn(null); chat?.stop(); v.tweak = null; W.use({ key: 'seen', keep: true, quiet: true, x: h.root.position.x, y: 1.6, z: h.root.position.z, P: h, do: async () => { audio.gasp(0.7); snd.bad(); h.setMood('stern'); await speak(v, text); return 'seen'; } }); };
    v.tweak = dt => {
      const W = v.feet; if (!W) return; for (const g of G) { g.beam(true); const p = g.root.position, d = Math.hypot(p.x - W.pos.x, p.z - W.pos.z); if ((g.b = (g.b || 0) + dt) > 0.55 && g.path) { g.b = 0; if (d < 12) audio.step('hard', Math.max(0, 1 - d / 12) * 0.8, Math.max(-1, Math.min(1, (p.x - W.pos.x) / 8))); } } if (!W.got || ui.busy || end) return;
      let warn = null, soon = false, n = 0, who = null; const p = W.pos, runs = W.speed > 3;
      for (const g of G) { const m = notice(g.root.position, g.root.rotation.y, p, P.solids, runs); if (m > n) { n = m; who = g.id; } }
      let near = null; for (const k in WHO) {
        const Q = v.cast[k], X = WHO[k], c = ROOMS[k], q = Q.root.position, d = Math.hypot(q.x - p.x, q.z - p.z), room = Math.hypot(c[0] - p.x, c[1] - p.z) < (k === 'Hugo' ? 4.6 : 3.6), see = clear(q, p, P.solids); if (room && !knows(JOBS[k])) near = k; if (!room) { if (Q.s !== 'away') { Q.s = 'away'; Q.next = 3.5; } turnTo(Q.root, Q.home, dt * 4); Q.pz = X.pz; Q.setMood(X.mood); continue; }
        Q.next -= dt; if (Q.s === 'away') { Q.pz = X.pz; turnTo(Q.root, Q.home, dt * 4); if (runs && d < 3.5 && see) Q.next = Math.min(Q.next, 0); if (Q.next <= 0) { Q.s = 'soon'; Q.next = 2.1 + H * 0.3; audio.seat?.(0, 1); audio.heart(1); } }
        if (Q.s === 'soon') { warn = HOUSE.turn.replace('{P}', k.toUpperCase()); soon = true; Q.pz = 'stand'; if (Q.next <= 0) { Q.s = 'look'; Q.next = 2.3; Q.setMood(X.on); } }
        if (Q.s === 'look') { warn = HOUSE.turn.replace('{P}', k.toUpperCase()); Q.pz = 'stand'; const a = c[2] + Math.sin(Q.next * 2.2) * 0.35; turnTo(Q.root, a, dt * 7); if (see && Q.next < 1.95) { n = Math.max(n, 2.4 - H * 0.3); who = k; } if (Q.next <= 0) { Q.s = 'away'; Q.next = 6.5 + Math.random() * 3 + H; Q.setMood(X.mood); } }
      }
      // you can hear whoever you're close to
      if (near !== last) { chat?.stop(); chat = near ? banter(v, HOUSE[near].says, { first: 0.8, gap: 1.1, loop: true }) : null; last = near; }
      sus = n ? sus + n * dt * 0.95 / (1 + H * 0.45) : Math.max(0, sus - dt * 0.6); if (sus > 0.3 && !v.said) { v.said = true; audio.gasp(0.5); audio.heart(1); } if (sus < 0.1) v.said = false; const g = G.find(q => q.id === who); for (const q of G) { if (q === g && sus > 0.3) { if (q.path) { q.was = q.path; q.path = null; } turnTo(q.root, Math.atan2(p.x - q.root.position.x, p.z - q.root.position.z), dt * 3); } else if (!q.path && q.was && sus < 0.2) { q.path = q.was; q.was = null; } }
      hud.warn(sus > 0.3 ? HOUSE.look : warn, soon && sus <= 0.3); hud.hurt(sus * 0.5); if (sus > 1) caught(who, HOUSE.who[who] || HOUSE.guard);
    };
    // what there is to do
    const photo = n => ({ at: [R[n].target[0], R[n].target[1] + 0.06, R[n].target[2]], label: HOUSE[n].label, r: 1.7, again: false, when: () => !knows(JOBS[n]), look: { fov: 34, k: 8 }, do: async () => { chat?.stop(); last = null; ui.sub(null); await wait(0.35); snd.shutter(); v.flash = 0.5; game.run(d => v.dead || (v.flash = Math.max(0, v.flash - d * 4)) === 0); await wait(0.3); await alive(ui.doc(HOUSE[n].doc)); if (HOUSE[n].then) await talk(HOUSE[n].then); learn(JOBS[n]); v.cast[n].next = Math.max(v.cast[n].next, 4); } });
    const T = {
      cases: { at: [inRoom('cases', 0, -2.24)[0], 1.2, inRoom('cases', 0, -2.24)[1]], label: HOUSE.cases.label, r: 2, do: () => talk(HOUSE.cases.plain) }, joel: { P: 'Joel', label: HOUSE.joel.label, r: 2, again: HOUSE.joel.again, do: async () => { J.pz = 'stand'; chat?.stop(); await speak(v, HOUSE.joel.lines[0]); J.setMood('stern'); chat = banter(v, HOUSE.joel.lines.slice(1), { first: 0.1, gap: 0.4 }); last = null; learn('key'); } },
      study: { at: [R.study.target[0], 0.86, R.study.target[2]], label: HOUSE.study.label, r: 1.8, again: false, when: () => !knows('next'), look: { fov: 36, k: 7 }, do: async () => { if (!knows('box')) { snd.magnet(); await talk(HOUSE.study.plain); audio.paper(); R.study.box.visible = false; learn('box'); } await alive(ui.doc(HOUSE.study.doc)); learn('next'); } }, papers: { at: [inRoom('study', 0, -2.55)[0], 1.9, inRoom('study', 0, -2.55)[1]], label: HOUSE.study.papers.label, r: 2.4, quiet: true, do: () => talk(HOUSE.study.papers.lines) },
      Hugo: photo('Hugo'), Ines: photo('Ines'), Victor: photo('Victor'), Margot: photo('Margot'), door: { at: [-6, 1.2, 9.5], label: HOUSE.door.label, r: 1.7, quiet: true, keep: true, do: () => { audio.clunk(0.7); return talk(HOUSE.door.lines); } },
      back: { at: [-11.7, 1.2, 0], label: HOUSE.back, r: 1.5, quiet: true, keep: true, do: async () => { if (done() < ALL && await alive(ui.menu(HOUSE.back, [HOUSE.sure], [HOUSE.stay, HOUSE.back], { panel: true })) !== 1) return null; end = 'home'; return 'home'; } },
    };
    audio.music('ward', { fade: 2, g: 0.6 }); audio.tension(0.4); grab(); go(fade(1, 0.6)); if (first) { first = false; ui.card('BETWEEN THE COURSES', { ms: 2000, y: 0.3 }); } tip('sneak', 11);
    const r = await tour(v, { x: -11, z: 0, yaw: -Math.PI / 2, y: 0, surf: 'wood', r: 0.24, fast: [2.7, 4], fov: 64, solids: P.solids, id: 'house-', count: () => done() < ALL ? `${HOUSE.goal}: ${HOUSE.count.replace('{N}', done()).replace('{ALL}', ALL)}` : HOUSE.back }, T); chat?.stop(); v.tweak = null; tip(null); hud.off(); await fade(0, 0.5); sit(v); return r === 'home';
  }, () => lost);
}
export { WHO, JOBS };
