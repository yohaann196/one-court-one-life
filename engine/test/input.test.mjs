// The thumbstick, with a pretend page around it.
import test from 'node:test';
import assert from 'node:assert/strict';
const on = {}, node = (more = {}) => ({ hidden: false, className: '', style: {}, offsetWidth: 100, on: {}, addEventListener(n, f) { (this.on[n] ||= []).push(f); }, replaceChildren() {}, classList: { toggle() {} }, ...more });
const nub = node(), stick = node({ querySelector: () => nub }), E = { view: node(), touch: node(), pads: node(), stick };
Object.assign(globalThis, { innerWidth: 1000, innerHeight: 700, addEventListener: (n, f) => { (on[n] ||= []).push(f); }, document: { getElementById: i => E[i], createElement: () => node(), body: node(), pointerLockElement: null, exitPointerLock() {} } });
Object.defineProperty(globalThis, 'navigator', { value: { getGamepads: () => [] }, configurable: true });
const { input } = await import('../input.js'), fire = (n, x, y) => { for (const f of E.view.on[n]) f({ changedTouches: [{ identifier: 1, clientX: x, clientY: y }] }); };

test('the stick follows a thumb', () => {
  input.setMode('match'); fire('touchstart', 300, 400); assert.equal(input.touch, true); fire('touchmove', 342, 400); assert.deepEqual(input.stick, [1, 0]); fire('touchend', 342, 400); assert.deepEqual(input.stick, [0, 0]);
});
test('a thumb that moves while the stick is hidden never breaks the bat', () => {
  input.setMode('match'); fire('touchstart', 300, 400); stick.offsetWidth = 0; for (const x of [300, 310, 340]) { fire('touchmove', x, 400); const f = input.frame(1 / 60); assert.ok([f.tx, f.tz, f.mx, f.mz].every(Number.isFinite)); }
  stick.offsetWidth = 100; fire('touchmove', 340, 400); assert.deepEqual(input.stick, [0, 0]); fire('touchmove', 361, 400); assert.equal(input.stick[0], 0.5); fire('touchend', 361, 400);
});
test('a real mouse takes over again after a tap on a touch screen', () => {
  input.touch = true; for (const f of on.pointermove) f({ pointerType: 'touch', movementX: 5, movementY: 0 }); assert.equal(input.touch, true); for (const f of on.pointermove) f({ pointerType: 'mouse', movementX: 5, movementY: 0 }); assert.equal(input.touch, false);
});
