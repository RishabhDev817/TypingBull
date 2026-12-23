import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EFFECTS, render } from '../src/utils/soundDesign.ts';

/** Share of a sound's energy above `cutoff`, by plain DFT over up to 4096 samples from its loudest part. */
export function shareAbove(samples: Float32Array, rate: number, cutoff: number): number {
  const n = Math.min(4096, samples.length);
  let from = 0;
  let best = -1;
  for (let i = 0; i + n <= samples.length; i += Math.max(1, n >> 1)) {
    let e = 0;
    for (let k = 0; k < n; k++) e += samples[i + k] ** 2;
    if (e > best) { best = e; from = i; }
  }
  let high = 0;
  let all = 0;
  for (let b = 1; b < n / 2; b += 1) {
    let re = 0;
    let im = 0;
    for (let k = 0; k < n; k++) {
      const v = samples[from + k] * (0.5 - 0.5 * Math.cos((2 * Math.PI * k) / n));
      re += v * Math.cos((2 * Math.PI * b * k) / n);
      im -= v * Math.sin((2 * Math.PI * b * k) / n);
    }
    const e = re * re + im * im;
    all += e;
    if ((b * rate) / n > cutoff) high += e;
  }
  return high / all;
}

test('effects have no sting: almost nothing above 2 kHz, soft start and end, no clipping', () => {
  for (const [name, def] of Object.entries(EFFECTS)) {
    const s = render(def);
    assert.ok(shareAbove(s, def.rate, 2000) < 0.01, `${name}: ${shareAbove(s, def.rate, 2000)}`);
    assert.ok(Math.abs(s[0]) < 0.01 && Math.abs(s[s.length - 1]) < 0.001, `${name} clicks`);
    assert.ok(s.every((v) => Math.abs(v) < 1), `${name} clips`);
  }
});
