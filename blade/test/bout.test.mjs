import test from 'node:test';
import assert from 'node:assert/strict';
import { Bout, FOES, LINES, STEPS, BLOCK } from '../src/bout.js';
const seeded = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// Somebody with a mouse: reacts after `lag` seconds, and moves at `speed` metres a second
function play(foe, { lag = 0.24, speed = 3, seed = 7, wobble = 0.05, still = false, ease = 0 } = {}) {
  const rnd = seeded(seed), b = new Bout(foe, { rnd, ease }), dt = 1 / 60, p = { x: 0, y: 0 }, seen = []; let t = 0, off = { x: 0, y: 0 }, key = '';
  while (b.s !== 'over' && t < 400) {
    t += dt; let want = null; if (b.s === 'wind' || b.s === 'lunge') want = b.a; else if (b.s === 'open') want = b.mark; seen.push(want); const w = seen[Math.max(0, seen.length - 1 - Math.round(lag / dt))]; const k = w ? w.x + ',' + w.y : ''; if (k !== key) { key = k; off = { x: (rnd() - 0.5) * 2 * wobble, y: (rnd() - 0.5) * 2 * wobble }; }
    if (w && !still) { const dx = w.x + off.x - p.x, dy = w.y + off.y - p.y, d = Math.hypot(dx, dy), m = Math.min(d, speed * dt); if (d > 1e-4) { p.x += dx / d * m; p.y += dy / d * m; } } b.update(dt, p, { x: 0.02, y: -0.19 });
  }
  return { w: b.w, t, blocks: b.blocks, hits: b.hits };
}
const many = (foe, o) => Array.from({ length: 60 }, (_, i) => play(foe, { ...o, seed: 11 + i * 97 }));
test('somebody who does nothing loses, and does not wait long for it', () => { for (const f of ['Dev', 'Layla', 'Sam']) for (const r of many(f, { still: true })) { assert.equal(r.w, 1); assert.ok(r.t < 25, `${f} ${r.t}`); } });
test('each one is harder than the last, and all of them can be beaten', () => {
  const rate = (f, o) => many(f, o).filter(r => r.w === 0).length / 60, slow = { lag: 0.36, speed: 1.9, wobble: 0.1 }; const [d, l, s] = ['Dev', 'Layla', 'Sam'].map(f => rate(f, slow)); assert.ok(d >= l && l >= s - 0.02, `${d} ${l} ${s}`); assert.ok(d > 0.9, `Dev ${d}`); for (const f of ['Dev', 'Layla', 'Sam']) assert.ok(rate(f, { lag: 0.2, speed: 3.4, wobble: 0.04 }) > 0.85, f);
  assert.ok(rate('Sam', { ...slow, ease: 4 }) >= s, 'losing makes it easier');
});
test('nobody has to fight for more than about a minute', () => { for (const f of ['Dev', 'Layla', 'Sam']) { const T = many(f, {}).map(r => r.t).sort((a, b) => a - b); assert.ok(T[30] > 9 && T[30] < 60, `${f} ${T[30]}`); } });
test('holding your sword still in the middle blocks nothing', () => { for (const [x, y] of LINES) assert.ok(Math.hypot(x, y) > BLOCK + 0.05); });
test('a slow touch does not count, and a fast one does', () => { for (const [v, w] of [[0.3, undefined], [3, 0]]) { const b = new Bout('Dev'); b.go('open', 9); b.armed = true; b.pos = STEPS; let x = -0.4; b.mark = { x: 0, y: 0 }; for (let i = 0; i < 200 && b.s === 'open' && x < 0.4; i++) { x += v / 60; b.update(1 / 60, { x, y: 0 }); } assert.equal(b.w, w); } });
test('a good hit pushes them back, and only the edge is the end of it', () => { const hit = o => { const b = new Bout('Dev', o); let n = 0; for (; b.s !== 'over' && n < 9; n++) { b.go('open', 9); b.armed = true; b.mark = { x: 0, y: 0 }; b.p = null; for (let x = -0.4; x < 0.4 && b.s === 'open'; x += 0.05) b.update(1 / 60, { x, y: 0 }); } return n; }; assert.equal(hit({}), STEPS + 1); assert.equal(hit({ once: true }), 1); });
test('the lesson cannot kill you', () => { const b = new Bout('Sam0', { safe: true, rnd: seeded(5) }); for (let i = 0; i < 6000; i++) b.update(1 / 60, { x: 0, y: 0 }); assert.notEqual(b.s, 'over'); assert.ok(b.pos > -STEPS); assert.ok(FOES.Sam0.wind > FOES.Dev.wind); });
test('a slow player can win every fight by the third try', () => { const slow = { lag: 0.45, speed: 1.9, wobble: 0.08 }, wins = (f, ease) => many(f, { ...slow, ease }).filter(r => r.w === 0).length / 60; for (const f of ['Dev', 'Layla', 'Sam']) { assert.ok(wins(f, 0) > 0.5, `${f} ${wins(f, 0)}`); assert.ok(wins(f, 2) > 0.9, `${f} ${wins(f, 2)}`); } });
