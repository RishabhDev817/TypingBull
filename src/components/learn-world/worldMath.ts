/**
 * Keyboard World geometry: pure maths shared by the 3D scene and its tests.
 * The railway is one closed loop that winds around a unit sphere.
 */

export type Vec3 = [number, number, number];

/** How far the loop swings north and south of the equator, in radians. */
const WAVE_AMPLITUDE = 0.42;
/** How many north-south swings the loop makes in one lap. */
const WAVE_COUNT = 3;

/** Point on the unit sphere at loop position t (0..1, wraps). */
export function trackPoint(t: number): Vec3 {
  const theta = ((t % 1) + 1) % 1 * Math.PI * 2;
  const lat = WAVE_AMPLITUDE * Math.sin(WAVE_COUNT * theta);
  const c = Math.cos(lat);
  return [c * Math.cos(theta), Math.sin(lat), c * Math.sin(theta)];
}

/** Loop position of station i out of n, evenly spaced around the lap. */
export function stationT(i: number, n: number): number {
  return n <= 0 ? 0 : i / n;
}

/**
 * Loop position to animate to when travelling from `from` to `to`:
 * the train takes the shorter way round, so the result may leave 0..1.
 */
export function shortestTarget(from: number, to: number): number {
  let delta = (to - from) % 1;
  if (delta > 0.5) delta -= 1;
  if (delta < -0.5) delta += 1;
  return from + delta;
}

/** Index of the next or previous station, wrapping at the ends. */
export function stepIndex(i: number, n: number, dir: 1 | -1): number {
  return n <= 0 ? 0 : (i + dir + n) % n;
}

/** Small deterministic random generator, so the world looks the same on every visit. */
export function seededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let r = Math.imul(s ^ (s >>> 15), 1 | s);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** Shortest angle on the sphere between two unit vectors, in radians. */
export function angleBetween(a: Vec3, b: Vec3): number {
  const dot = a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  return Math.acos(Math.min(1, Math.max(-1, dot)));
}
