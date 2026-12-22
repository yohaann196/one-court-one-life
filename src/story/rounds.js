// What goes wrong, and when. Each round is a set of hooks into the match view.
import { audio } from '../audio/audio.js';
import { ui } from '../ui.js';
import { game } from '../game.js';
import { clamp } from '../gfx/core.js';
import { animatePlayer } from '../gfx/person.js';
import { SAY } from './texts.js';

const chatter = (v, id) => { // lines between points
  const n = v.sim.score.total; if (v.said === n) return; const l = SAY[id]?.find(q => q[0] === n); if (l && v.sim.phase === 'ready' && v.sim.timer < 0.75) { v.said = n; v.sim.timer += 1.6; ui.sub(l[2], { who: l[1], ms: 3400 }); }
};
const after = (v, s, fn) => { let t = s; game.run(dt => { if (v.dead) return true; if ((t -= dt) > 0) return false; fn(); return true; }); };

export const ROUNDS = [
  { id: 'pruitt', court: 'nine', games: 2, title: 'ROUND ONE', where: 'Court Nine', sim: {}, nerves: 0,
    hooks: {
      tick(v) {
        chatter(v, 'pruitt'); const mp = v.sim.score.matchPoint() === 0 && v.sim.phase !== 'over'; if (mp && !v.mp) { v.mp = true; v.boardFoot = 'THANK YOU'; after(v, 0.4, () => { v.crowdMode = 'you'; }); after(v, 4, () => { v.crowdMode = 'ball'; }); }
      } } },
  { id: 'varga', court: 'shed', games: 3, title: 'QUARTER-FINAL', where: 'The Shed', sim: { server: 1 }, nerves: 0.25,
    hooks: {
      start(v) { v.farSilent = true; v.nextBlink = 0.5; v.C.tubes[3].sick = true; v.far.snapHead = true; },
      event(v, e) {
        if (e.type === 'hit' && e.i === 1) { e.muted = true; v.blink = true; } if (e.type === 'hit' && e.i === 0) v.nextBlink = Math.min(v.nextBlink, 0.12); if (e.type === 'bounce' && e.z < 0) e.muted = true;
        if (e.type === 'game') { const on = v.C.tubes.filter(t => t.on > 0 && Math.abs(t.z) > 6), n = v.sim.score.games[0] + v.sim.score.games[1]; for (const [i, t] of on.sort(() => Math.random() - 0.5).slice(0, n > 1 ? 3 : 2).entries()) after(v, 0.8 + i * 0.5, () => { v.C.setTube(t, 0); audio.clunk(0.5, t.side ? -0.2 : 0.3); }); }
        if (e.type === 'match') for (const t of v.C.tubes) t.sick = false;
      },
      tick(v, dt) { chatter(v, 'varga'); v.nextBlink -= dt; if (v.nextBlink <= 0) { v.blink = true; v.nextBlink = 0.45 + Math.random() * 0.5; } v.C.strobe = v.dark > 0 ? (game.settings.calm ? 0.88 : 0.4) : 1; v.dark = (v.dark || 0) - dt; },
      far(v, q, dt) { // she is never seen to move
        v.held = (v.held || 0) + dt; if (!v.blink && v.sim.phase === 'rally') { v.far.lookAt(v.near.root.position, 1, 2.6); return; } if (v.blink) { v.dark = 0.07; v.blink = false; }
        animatePlayer(v.far, { ...q, vx: 0, vz: 0 }, v.sim.ball, Math.max(v.held, 0.3), { plan: q.plan, still: true, tossing: v.sim.phase === 'toss' && v.sim.score.server === 1 }); v.held = 0; v.far.lookAt(v.near.root.position, 1, 2.6);
      },
      board(v, r) { const n = v.sim.score.total; if (n < 6) return r; const k = Math.floor(n / 2) % 5; if (k === 1) return [r[1], r[0]]; if (k === 2) return [{ ...r[0], points: 45 }, { ...r[1], games: 31, points: 0 }]; if (k === 3) return [{ ...r[0], name: 'VARGA' }, { ...r[1], name: 'VARGA' }]; if (k === 4) return [{ ...r[0], games: 0, points: 0 }, { ...r[1], games: 1974, points: '' }]; return r; },
      call(v, e) { if (e.res === 'point' && v.sim.score.call() === 'deuce' && !v.deuced) { v.deuced = true; v.ump('Deuce'); after(v, 1.5, () => v.ump('Deuce', 'deuce', { pitch: 74 })); after(v, 3, () => v.ump('Deuce', 'deuce', { pitch: 58, rate: 0.75, wrong: 0.5 })); return false; } },
    } },
  { id: 'moss', court: 'red', games: 3, title: 'SEMI-FINAL', where: 'The Red Court', sim: { multiply: true }, nerves: 0.5,
    hooks: {
      start(v) { v.farFps = 12; },
      event(v, e) {
        if (e.type === 'hit' && e.i === 1 && v.pre === v.sim.strokes - 1) { e.muted = true; v.pre = -1; }
        if (e.type === 'extra' && e.n === 1) after(v, 0.9, () => ui.sub('He walks back to the baseline. He is also still standing where he was.', { ms: 3600 }));
        if (e.type === 'game') after(v, 1.6, () => { v.C.power(0); audio.clunk(1); after(v, 0.55, () => { v.C.power(1); audio.clunk(0.6); }); });
        if (e.type === 'point') { v.env.u.uFogR.value.y = Math.max(58, 84 - v.sim.score.total * 1.2); v.crowdMode = v.sim.score.total > 12 ? 'you' : v.sim.score.total > 6 ? 'some' : 'ball'; }
      },
      tick(v) { // the sound of him hitting it begins to arrive before he hits it
        chatter(v, 'moss'); const s = v.sim, q = s.p[1]; if (s.phase === 'rally' && s.last === 0 && s.score.total >= 6 && !q.leave && q.plan && q.eta < 0.26 && v.pre !== s.strokes) { v.pre = s.strokes; audio.hit({ power: 0.5, pan: clamp(q.x / 7, -0.8, 0.8), dist: 0.75 }); }
      },
    } },
  { id: 'billie', court: 'centre', games: 3, title: 'THE FINAL', where: 'Centre Court', sim: { kind: true }, nerves: 0,
    hooks: {
      start(v) { v.names[1] = 'MARSH'; v.noteMax = 0.55; v.warm = 0; v.o.farLive = true; },
      event(v, e) {
        const n = v.sim.strokes;
        if (e.type === 'mercy') { v.mercies = (v.mercies || 0) + 1; v.ump('Let', 'let', { rate: 0.8 }); after(v, 1.3, () => ui.sub(['My fault. I moved. Play it again.', 'No. Hindrance. Something in my eye. Again.', 'I told you I wasn\u2019t going to win.', 'Again.'][Math.min(3, v.mercies - 1)], { who: 'Billie', ms: 2800 })); }
        if (e.type === 'hit' && n >= 8) { const L = { 8: ['Billie', 'Oh. This is a good one.'], 12: ['Billie', 'Don\u2019t stop.'], 17: ['Umpire', 'Miss Marsh. Play properly.'], 21: ['Billie', 'I am.'], 25: ['', 'People are standing up. People are leaving.'], 29: ['Umpire', 'Somebody has to\u2014'], 33: ['Billie', 'I can hear the sea. Can you hear it?'], 37: ['Billie', 'Hit it to me. Hit it to me.'] }[n]; if (L) ui.sub(L[1], { who: L[0], ms: 2400, y: L[0] === 'Billie' }); if (L?.[0] === 'Umpire') audio.say(n === 17 ? 'play play' : 'no no', { pitch: 70, wrong: 0.8 }); const S = v.C.seats, k = Math.ceil(S.length / 31); for (let i = 0, c = 0; i < S.length && c < k; i++) { const s = S[(i * 37) % S.length]; if (!s.gone) { s.gone = true; c++; } } audio.bed('crowd', 0.16 * clamp(1 - (n - 8) / 22), 0.5); }
        if (e.type === 'hit' && n === 40) { v.love = true; }
        if (e.type === 'ready' && v.emptied) { for (const s of v.C.seats) if (!s.next) s.gone = false; audio.seat(0, 1); audio.seat(0.4, 0.8); audio.bed('crowd', 0.16, 0.4); v.emptied = false; if (!v.toldBack) { v.toldBack = true; after(v, 0.6, () => ui.sub('They have all come back.', { ms: 2200 })); } }
        if (e.type === 'point' || e.type === 'mercy') v.emptied = v.sim.strokes >= 8;
      },
      tick(v, dt) { chatter(v, 'billie'); const k = v.sim.phase === 'rally' ? clamp((v.sim.strokes - 7) / 33) : 0; v.warm += (k - v.warm) * Math.min(1, dt * 1.5); v.C.warm(v.warm); v.grade.high = [1.06 + v.warm * 0.12, 1.02 + v.warm * 0.08, 0.95 - v.warm * 0.05]; },
    } },
  { id: 'champion', court: 'flat', games: 3, title: '', where: 'The Flat', sim: { server: 1 }, nerves: 0.7, voice: { pitch: 60, rate: 0.72, wrong: 0.9 },
    hooks: {
      voice: { pitch: 60, rate: 0.72, wrong: 0.9 },
      start(v) { v.names[1] = v.names[0]; v.noteWrong = 1; v.noteMax = 0.2; v.camBreath = 1; v.crowdMode = 'you'; v.unison = 1; v.boardFoot = 'ONE COURT'; v.far.setMood('blank'); v.far.drain(1); v.heart = 0.35; v.heartRate = 1.25; },
      event(v, e) { if (e.type === 'hit') audio.heart(0.7); if (e.type === 'game') { v.boardFoot = ['ONE COURT', 'ONE LIFE', 'ONE COURT', 'SIT DOWN', 'ONE LIFE'][(v.sim.score.games[0] + v.sim.score.games[1]) % 5]; } if (e.type === 'point') { v.wet = clamp(v.sim.score.total / 24); v.heartRate = 1.25 - v.wet * 0.6; } },
      tick(v, dt) { chatter(v, 'champion'); v.w = (v.w || 0) + ((v.wet || 0) - (v.w || 0)) * dt * 0.3; v.C.water(v.w); v.noRing = v.sim.score.games[0] + v.sim.score.games[1] >= 2; if (v.sim.phase === 'ready' && v.breathN !== v.sim.score.total) { v.breathN = v.sim.score.total; audio.breath(true, 0.8, 0.2); after(v, 0.9, () => audio.breath(false, 0.8, 0.2)); } },
      hud(v, r) { return { rows: [{ ...r[0], live: true }, { ...r[1], live: false }] }; },
    } },
];
export { after };
