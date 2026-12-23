import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MODE_HOUR, WATER_LEVEL, CLEARINGS, bankDistance, plant, riverX, skyAt, terrainHeight, viewFor, type RGB,
} from '../src/components/background/sceneMath.ts';

const luminance = (c: RGB) => {
  const [r, g, b] = c.map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
// --color-direct-subtext, the lightest text that sits straight on the sky
const LIGHT_UI_TEXT = luminance([0x47 / 255, 0x55 / 255, 0x69 / 255]);
const DARK_UI_TEXT = luminance([0xcb / 255, 0xd5 / 255, 0xe1 / 255]);

test('page text stays readable on the sky at every hour', () => {
  for (let h = 0; h < 24; h += 0.25) {
    // Same switch as ThemeContext: light page from 6:00 to 19:30
    const text = h >= 6 && h < 19.5 ? LIGHT_UI_TEXT : DARK_UI_TEXT;
    const sky = skyAt(h);
    if (Math.abs(h - 6) < 0.3 || Math.abs(h - 19.5) < 0.3) continue; // the few minutes the theme flips
    for (const c of [sky.skyTop, sky.skyLow]) assert.ok(contrast(luminance(c), text) >= 4.5, `hour ${h}: ${contrast(luminance(c), text).toFixed(2)}`);
  }
});

test('night is moonlit blue, not black, with stars and lamps on', () => {
  const night = skyAt(MODE_HOUR.night);
  assert.ok(night.skyTop[2] > 0.2 && night.skyTop[2] > night.skyTop[0] * 2);
  assert.equal(night.stars, 1);
  assert.equal(night.lamps, 1);
  assert.equal(skyAt(MODE_HOUR.day).stars, 0);
  assert.equal(skyAt(MODE_HOUR.evening).stars, 0);
});

test('the clock wraps without a jump', () => {
  assert.deepEqual(skyAt(24), skyAt(0));
  assert.deepEqual(skyAt(-1), skyAt(23));
});

test('the river bed is under water and nothing grows in it or on a house', () => {
  for (let z = -40; z <= 20; z++) assert.ok(terrainHeight(riverX(z), z) < WATER_LEVEL);
  const trees = plant({ count: 120, seed: 5, x: [-40, 40], z: [-30, 6], scale: [1, 2], minBank: 1.7 });
  assert.equal(trees.length, 120);
  for (const t of trees) {
    assert.ok(bankDistance(t.x, t.z) >= 1.7);
    assert.ok(CLEARINGS.every(([x, z, r]) => Math.hypot(t.x - x, t.z - z) >= r));
  }
  assert.deepEqual(trees, plant({ count: 120, seed: 5, x: [-40, 40], z: [-30, 6], scale: [1, 2], minBank: 1.7 }));
});

test('pages get their own view, always above ground; unknown pages use the home view', () => {
  assert.notDeepEqual(viewFor('/play/'), viewFor('/'));
  assert.deepEqual(viewFor('/practice-ground/'), viewFor('/practice'));
  assert.deepEqual(viewFor('/nope'), viewFor('/'));
  for (const p of ['/', '/typing-test', '/practice', '/play', '/classroom', '/guidelines', '/roadmap', '/articles']) {
    const v = viewFor(p);
    assert.ok(v.y > terrainHeight(v.x, v.z) + 2, p);
  }
});
