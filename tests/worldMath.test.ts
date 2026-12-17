import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  trackPoint,
  stationT,
  shortestTarget,
  stepIndex,
  seededRandom,
  angleBetween,
} from '../src/components/learn-world/worldMath.ts';

test('track points lie on the unit sphere and the loop closes', () => {
  for (let i = 0; i <= 40; i++) {
    const [x, y, z] = trackPoint(i / 40);
    assert.ok(Math.abs(Math.hypot(x, y, z) - 1) < 1e-9);
  }
  const a = trackPoint(0);
  const b = trackPoint(1);
  assert.ok(angleBetween(a, b) < 1e-6);
});

test('25 stations are spread out, never stacked on each other', () => {
  const n = 25;
  for (let i = 0; i < n; i++) {
    const gap = angleBetween(trackPoint(stationT(i, n)), trackPoint(stationT(i + 1, n)));
    assert.ok(gap > 0.15, `stations ${i} and ${i + 1} too close: ${gap}`);
  }
});

test('the train takes the shorter way round the loop', () => {
  assert.equal(shortestTarget(0.1, 0.3), 0.3);
  assert.ok(Math.abs(shortestTarget(0.05, 0.95) - -0.05) < 1e-9);
  assert.ok(Math.abs(shortestTarget(0.95, 0.05) - 1.05) < 1e-9);
  assert.ok(Math.abs(shortestTarget(1.3, 0.2) - 1.2) < 1e-9);
});

test('station stepping wraps at both ends', () => {
  assert.equal(stepIndex(0, 25, -1), 24);
  assert.equal(stepIndex(24, 25, 1), 0);
  assert.equal(stepIndex(3, 25, 1), 4);
  assert.equal(stepIndex(0, 0, 1), 0);
});

test('seeded random repeats and stays in 0..1', () => {
  const a = seededRandom(7);
  const b = seededRandom(7);
  for (let i = 0; i < 100; i++) {
    const v = a();
    assert.equal(v, b());
    assert.ok(v >= 0 && v < 1);
  }
});
