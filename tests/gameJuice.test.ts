import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createTrauma, addTrauma, stepTrauma, shakeOffset,
  createHitStop, triggerHitStop, hitStopScale, easeOutBack,
} from '../src/components/game/juice.ts';
import { applyBufferedKeys } from '../src/components/game/lilypad/typingBuffer.ts';

test('trauma caps at 1 and settles to rest within 1/decay seconds', () => {
  const s = createTrauma();
  addTrauma(s, 0.7);
  addTrauma(s, 0.7);
  assert.equal(s.value, 1);
  for (let i = 0; i < 40; i++) stepTrauma(s, 1 / 60, 1.6); // 0.67 s > 1/1.6 s
  assert.equal(s.value, 0);
  assert.deepEqual(shakeOffset(s, 12), { x: 0, y: 0 });
});

test('shake is zero at full strength 0 (reduced motion)', () => {
  const s = createTrauma();
  addTrauma(s, 1);
  stepTrauma(s, 0.01);
  const o = shakeOffset(s, 12, 0);
  assert.equal(Math.abs(o.x) + Math.abs(o.y), 0);
});

test('overlapping hit-stops share one deadline and time returns to normal', () => {
  const h = createHitStop();
  triggerHitStop(h, 1000, 100);
  triggerHitStop(h, 1030, 40); // shorter second hit must not end the first early
  assert.equal(hitStopScale(h, 1090), 0.05);
  assert.equal(hitStopScale(h, 1100), 1);
});

test('easeOutBack starts at 0, overshoots, ends at 1', () => {
  assert.ok(Math.abs(easeOutBack(0)) < 1e-9);
  assert.ok(easeOutBack(0.7) > 1);
  assert.equal(easeOutBack(1), 1);
});

test('buffered keys finish the word and keep the rest for the next one', () => {
  const r = applyBufferedKeys('frog', '', ['f', 'r', 'x', 'o', 'g', 'l', 'i']);
  assert.equal(r.typed, 'frog');
  assert.equal(r.correct, 4);
  assert.equal(r.total, 5);
  assert.deepEqual(r.missed, ['o']);
  assert.deepEqual(r.expected, ['f', 'r', 'o', 'o', 'g']);
  assert.deepEqual(r.rest, ['l', 'i']);
});

test('buffered keys are case-insensitive and stop at a partial word', () => {
  const r = applyBufferedKeys('Lily', '', ['l', 'I']);
  assert.equal(r.typed, 'lI');
  assert.deepEqual(r.rest, []);
});
