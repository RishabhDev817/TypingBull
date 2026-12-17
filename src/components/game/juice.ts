/**
 * Game-feel helpers shared by the canvas games: trauma-based screen shake, hit-stop and
 * the reduced-motion check. Pure functions over small state objects, so they are easy to test.
 */

export interface Trauma {
  value: number; // 0..1
  t: number;     // phase for the shake waves
}

export const createTrauma = (): Trauma => ({ value: 0, t: 0 });

export function addTrauma(s: Trauma, amount: number): void {
  s.value = Math.min(1, s.value + Math.max(0, amount));
}

/** Decay with real (unscaled) time, so the shake settles even during a hit-stop. */
export function stepTrauma(s: Trauma, realDt: number, decay = 1.6): void {
  if (s.value <= 0) return;
  s.value = Math.max(0, s.value - decay * realDt);
  s.t += realDt * 30;
  if (s.value === 0) s.t = 0;
}

/** Smooth offset from summed sines; squared trauma keeps small hits gentle. */
export function shakeOffset(s: Trauma, maxOffset: number, strength = 1): { x: number; y: number } {
  const k = s.value * s.value * strength;
  return { x: maxOffset * k * Math.sin(s.t * 1.7), y: maxOffset * 0.66 * k * Math.sin(s.t * 2.3) };
}

export interface HitStop {
  until: number; // timestamp in ms
}

export const createHitStop = (): HitStop => ({ until: 0 });

/** Overlapping stops share one deadline, so a second hit never ends the first one early. */
export function triggerHitStop(s: HitStop, now: number, durationMs: number): void {
  s.until = Math.max(s.until, now + Math.max(0, durationMs));
}

/** Multiplier for simulation time: nearly frozen during a stop, normal otherwise. */
export function hitStopScale(s: HitStop, now: number, slow = 0.05): number {
  return now < s.until ? slow : 1;
}

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Ease-out with a small overshoot, for pops (0..1 in, about 0..1.1..1 out). */
export function easeOutBack(x: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const t = Math.min(1, Math.max(0, x)) - 1;
  return 1 + c3 * t * t * t + c1 * t * t;
}
