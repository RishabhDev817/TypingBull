import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAIN_LINE, stationIndexFor } from '../src/components/railway/mainLine.ts';

test('main-line pages map to their station, with or without a trailing slash', () => {
  assert.equal(stationIndexFor('/'), 0);
  assert.equal(stationIndexFor('/play/'), 3);
  assert.equal(stationIndexFor('/practice'), 4);
  assert.equal(stationIndexFor('/practice-ground'), 3);
  assert.equal(stationIndexFor('/roadmap'), MAIN_LINE.length - 1);
});

test('pages off the main line get no board', () => {
  for (const p of ['/learn/12', '/classroom/join', '/classroom/create', '/about', '/privacy', '/nope']) {
    assert.equal(stationIndexFor(p), -1, p);
  }
});
