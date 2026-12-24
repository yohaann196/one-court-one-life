// Walking about: what you are looking at, what you can get to, and who can see you.
import test from 'node:test';
import assert from 'node:assert/strict';
const node = () => new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : t[k] ?? node(), apply: () => node(), set: () => true }); globalThis.document = node(); globalThis.addEventListener ??= () => {}; globalThis.window ??= globalThis; // these only do sums, but the files that they are in expect a page
const { best, reach } = await import('../walk.js'), { clear, notice } = await import('../../blade/src/guard.js'), { LATER, STILL, GOING } = await import('../order.js');

const eye = [0, 1.6, 0], ahead = [0, 0, -1], box = (x0, z0, x1, z1, tall) => ({ x0, z0, x1, z1, tall });
test('you pick up the thing you are looking at', () => {
  const door = { x: 0, y: 1.6, z: -1.8 }, cup = { x: 0.5, y: 1.4, z: -1.2 }, behind = { x: 0, y: 1.6, z: 1 }, far = { x: 0, y: 1.6, z: -4 };
  assert.equal(best([behind, far], eye, ahead), null); assert.equal(best([cup, door, behind], eye, ahead), door); assert.equal(best([cup, { ...door, off: true }], eye, ahead), cup); assert.equal(best([{ ...far, r: 5 }], eye, ahead).z, -4);
  const window = { x: 0, y: 2.6, z: -7, r: 17 }, body = { x: 0, y: 1.7, z: -1.6 }; assert.equal(best([body, window], eye, ahead), body); assert.equal(best([body, window], eye, [0, 0.142, -0.99]), window); // looking up at the caf\u00e9 is not the same as looking at what is in front of you
});
test('you can tell when something is out of reach', () => {
  const cup = { x: 0, y: 1, z: -4, r: 1.5 }, room = [box(-3, -6, -2.9, 1), box(2.9, -6, 3, 1), box(-3, 0.9, 3, 1), box(-3, -6, 3, -5.9)]; assert.deepEqual(reach(room, { x: 0, z: 0 }, [cup]), []); assert.deepEqual(reach([...room, box(-3, -1.6, 3, -1.5)], { x: 0, z: 0 }, [cup]), [cup]); assert.deepEqual(reach([...room, box(-3, -1.6, 1.6, -1.5)], { x: 0, z: 0 }, [cup]), []);
});
test('the guard can see you, hear you, and miss you', () => {
  const g = { x: 0, z: 0 }, at = (x, z) => ({ x, z }), crate = [box(-0.5, 2, 0.5, 3, true)], bench = [box(-0.5, 2, 0.5, 3)]; // he is facing +z
  assert.ok(notice(g, 0, at(0, 4), [], false) > 1); assert.equal(notice(g, 0, at(0, 4), crate, false), 0); assert.ok(notice(g, 0, at(0, 4), bench, false) > 1); assert.equal(notice(g, 0, at(0, 9), [], true), 0); assert.equal(notice(g, 0, at(0, -3), [], false), 0); assert.ok(notice(g, 0, at(0, -3), [], true) > 0); assert.ok(notice(g, 0, at(0, -1), [], false) > 3); assert.equal(notice(g, 0, at(3, 3), [], false), 0);
  assert.ok(notice(g, 0, at(0, 2), [], false) > notice(g, 0, at(0, 6), [], false)); assert.equal(clear(at(-2, 2.5), at(2, 2.5), crate), false); assert.equal(clear(at(-2, 3.5), at(2, 3.5), crate), true);
});
test('all three games say what is not explained, and where it is', () => { for (const t of [LATER, STILL, GOING.lines('').join(' ')]) assert.match(t, /last.*One Life Too Many|One Life Too Many.*last/); });
