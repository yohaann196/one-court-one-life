import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYERS, doomed, loser, Drive, Plates, Egg, Hop, AIR, Toss, FLY, Swing, Steady, Foe, Gun, Shove } from '../src/games.js';
import { Field } from '../src/field.js';

const DT = 1 / 60, clamp = v => Math.max(-1, Math.min(1, v)), run = (g, f, max = 200) => { for (let t = 0; t < max; t += DT) { const r = f(g, t); if (r) return r; } return null; }, rate = (f, n = 60) => { let w = 0; for (let i = 0; i < n; i++) if (f()) w++; return w / n; };
test('somebody always comes last, and playing as one person only moves it on to the next', () => {
  const walk = (rounds, alive) => { if (!rounds.length) { assert.equal(alive.length, 2); assert.ok(alive.includes('Amir')); return; } const [r, ...rest] = rounds; for (const me of alive) { const l = loser(r, alive, me); assert.ok(l && l !== me && l !== 'Amir' && alive.includes(l)); walk(rest, alive.filter(p => p !== l)); } assert.ok(doomed(r, alive).length > 1); };
  walk(['race', 'rings', 'hammer'], PLAYERS.filter(p => p !== 'Gordon'));
});
test('the taxi gets there if you steer, and crashes if you do not', () => {
  const go = steer => { const d = new Drive({}); run(d, g => { const c = g.cars.filter(c => c.z > -3 && c.z < 45 && !c.hit).sort((a, b) => a.z - b.z)[0]; g.update(DT, { x: steer && c ? clamp((-c.x - g.x) * 0.9) : 0, y: 0 }); return g.over; }); return d.over; };
  assert.ok(rate(() => go(true) === 'there') > 0.95); assert.ok(rate(() => go(false) === 'there') < 0.1);
});
test('plates can be hit, and there is an end to them', () => { const p = new Plates({ n: 18 }), eye = [0, 1.62, 0.9]; let wait = 0; assert.ok(run(p, g => { g.update(DT); wait -= DT; const q = g.up[0]; if (q && wait < 0) { const d = [q.x - eye[0], q.y - eye[1], q.z - eye[2]], L = Math.hypot(...d); wait = 0.7; assert.ok(g.shoot(eye, d.map(v => v / L))); } return g.over; }, 90)); assert.ok(p.got > 12 && p.got <= 18); });
test('the egg stays on if you watch it, and falls off if you do not', () => {
  const go = (hand, y) => { const e = new Egg({ rivals: [36, 32], len: 54, tugs: [9, 17, 25, 33, 41, 48], wobble: 1.8 }); let place = 0; run(e, g => { const r = g.update(DT, { x: hand ? clamp(-g.e * 1.1 - g.v * 0.35) : 0, y }); if (r?.type === 'line') place = r.place; return place; }); return { e, place }; };
  assert.ok(rate(() => go(true, 0.6).place < 3) > 0.85); assert.ok(rate(() => go(false, 0.3).place < 3) < 0.1); assert.ok(go(false, 0.8).e.drops > 0);
  const j = new Egg({ jump: 5, rivals: [90] }), r = run(j, g => { const x = g.update(DT, { x: clamp(-g.e * 1.1 - g.v * 0.35), y: 0.5 }); return x?.type === 'jumped' && x; }); assert.ok(r && j.x < 6);
});
test('hopping in time wins, and pressing all the time does not', () => {
  const go = f => { const h = new Hop({ rivals: [33.5, 29.5], len: 45, tugs: [9, 21, 33] }); let place = 0; run(h, g => { const r = g.update(DT, f(g)); if (r?.type === 'line') place = r.place; return place; }); return place; };
  assert.ok(rate(() => { let aim = 0.05, was = false; return go(g => { const k = g.s === 'ready' || g.s === 'air' && !g.next && AIR - g.a < aim; if (k && !was) aim = Math.random() * 0.11; const hit = k && !was; was = k; return hit; }) < 3; }) > 0.9); let n = 0; assert.equal(go(() => n++ % 12 === 0), 3); assert.equal(go(() => false), 3);
});
test('rings land on a peg if you throw them where it is going to be', () => {
  const go = f => { const t = new Toss({ time: 31, rivals: [19, 25, 30] }); run(t, g => { if (g.wait <= 0) { const p = g.pegs[1], at = g.t + FLY; g.throw({ x: Math.sin(at * p.w + p.i * 2) * p.amp - g.bend + f(), z: p.z }); } g.update(DT); return g.over; }); assert.ok(t.over); return !t.last; };
  assert.ok(go(() => 0)); assert.ok(rate(() => go(() => (Math.random() - 0.5) * 0.9)) > 0.6); assert.ok(!go(() => 2)); const t = new Toss({ time: 1 }); run(t, g => { g.throw({ x: 0, z: 0 }); g.update(DT); return g.over; }, 9); assert.ok(t.over, 'you can keep a game going for ever by throwing');
});
test('the hammer goes up if you wait for the green part', () => {
  const go = (f, o) => { const s = new Swing({ low: 210, ...o }); run(s, g => { g.update(DT); if (f(g)) g.hit(); return g.over; }, 60); return s.over && !s.last; }; assert.ok(rate(() => go(g => Math.abs(g.x) < 0.2)) > 0.95); assert.ok(rate(() => go(g => Math.abs(g.x) > 0.9)) < 0.05);
});
test('you have to do something to keep it steady, and anybody can', () => {
  // somebody ordinary: they see it late, move slowly, and don't bother with small mistakes. late: how many seconds behind they are
  const play = (late, o) => rate(() => { const s = new Steady(o), L = []; let hand = (Math.random() - 0.5) * 1.2; const r = run(s, g => { L.push(g.x); const see = L[Math.max(0, L.length - 1 - Math.round(late * 60))]; if (Math.abs(see) > 0.12) hand = clamp(hand - Math.sign(see) * Math.min(1.1, Math.abs(see) * 1.8) * DT, -1, 1); return g.update(DT, late > 9 ? 0 : hand); }, 90); return r?.type === 'won'; }, 200);
  for (const o of [{ need: 6, pull: 0.95 }, { need: 8 }, { need: 4, bias: 0.2 }]) { assert.ok(play(0.3, o) > 0.45, 'fair'); assert.ok(play(0.45, { ...o, ease: 3 }) > 0.9, 'losing helps'); for (const ease of [0, 2, 4, 9]) assert.ok(play(10, { ...o, ease }) < 0.1, 'you can win by doing nothing'); }
});
test('a guard gives you time to get out of the way', () => {
  const f = new Foe({ rnd: () => 0 }); let t = 0; const shot = run(f, g => { t += DT; const x = g.update(DT, { sees: true, d: 4 }); return x?.type === 'shot' && x; }); assert.ok(shot.hit && t > 1.1, `${t}`); const h = new Foe({}); for (let i = 0; i < 600; i++) assert.notEqual(h.update(DT, { sees: i % 50 < 40, d: 4 })?.type, 'shot');
  const g = new Gun(); let n = 0; for (let i = 0; i < 60 * 10; i++) { g.update(DT); if (g.fire()) n++; } assert.ok(n > 15 && n < 30, `${n}`);
});
test('you can keep hold of your phone', () => {
  const go = quick => { const s = new Shove({ need: 24 }); let next = 0; run(s, (g, t) => { const f = g.foes.filter(f => f.s === 'come' || f.s === 'grab').sort((a, b) => a.d - b.d)[0]; if (f && g.front(f.a) && t > next) { g.push(f.a); next = t + quick; } g.update(DT); return g.over; }, 120); return s.w === 0; }; assert.ok(rate(() => go(0.45)) > 0.9); assert.ok(rate(() => go(5)) < 0.1);
});
test('guards can find their way round a wall', () => {
  const S = [{ x0: -3, z0: -0.2, x1: 2, z1: 0.2 }], F = new Field(S, { x0: -3, z0: -3, x1: 3, z1: 3 }), p = { x: -2, z: -2 }; F.to(-2, 2); let n = 0; while (Math.hypot(p.x + 2, p.z - 2) > 0.5 && n++ < 4000) { const q = F.next(p.x, p.z), d = Math.hypot(q.x - p.x, q.z - p.z) || 1; p.x += (q.x - p.x) / d * 0.03; p.z += (q.z - p.z) / d * 0.03; assert.ok(!(p.x > -3 && p.x < 2 && p.z > -0.2 && p.z < 0.2)); } assert.ok(n < 4000); assert.ok(F.at(-2, -2) > 6);
});
// Somebody who sees everything half a second late, and isn't a very good shot
const late = (L, s) => L[Math.max(0, L.length - 1 - Math.round(s * 60))], off = n => (Math.random() + Math.random() + Math.random() - 1.5) * n;
test('a slow player has to try more than once at the phone and hoopla, but gets there', () => {
  const phone = ease => { const s = new Shove({ need: 24, ease }), L = []; let a = 0, next = 0; run(s, (g, t) => { L.push(g.foes.filter(f => f.s === 'come' && f.d < 2 || f.s === 'grab').sort((p, q) => p.d - q.d)[0]); const f = late(L, 0.45); if (f && (f.s === 'come' || f.s === 'grab')) { a += Math.max(-1.6 * DT, Math.min(1.6 * DT, f.a - a)); if (g.front(a) && t > next) { g.push(a); next = t + 0.57; } } g.update(DT); return g.over; }, 120); return s.w === 0; };
  assert.ok(rate(() => phone(0)) < 0.7, 'not a walkover'); assert.ok(rate(() => phone(4)) > 0.8);
  const rings = ease => { const s = new Toss({ time: 31, rivals: [Math.max(5, 17 - ease * 3), 30, 35], ease }), L = []; let next = 1; run(s, (g, t) => { L.push(g.pegs[1].x); if (t > next) { next = t + 1.2; const v = (late(L, 0.45) - late(L, 0.55)) / 0.1; g.throw({ x: late(L, 0.45) + v * 0.8 - g.bend * 0.6 + off(0.2), z: g.pegs[1].z + off(0.16) }); } g.update(DT); return g.over; }); return !s.last; };
  assert.ok(rate(() => rings(0)) < 0.7, 'not a walkover'); assert.ok(rate(() => rings(3)) > 0.85);
});
