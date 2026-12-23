/**
 * Every synthesised sound on the site, as plain maths so it can be tested without speakers.
 *
 * House rules, so nothing stings: energy stays below about 2 kHz (the ear is most sensitive at
 * 2-5 kHz), every sound eases in instead of starting with a click, and every one fades to silence.
 */
export interface SoundDef {
  seconds: number;
  rate: number;
  volume: number;
  /** Fresh generator; call it once per sample, in order. */
  make: () => (t: number) => number;
}

const TAU = Math.PI * 2;

/** One warm note: a sine with a little of its first two overtones, eased in and out. */
const note = (freq: number, start: number, amp: number, decay: number, attack = 0.012) => (t: number) => {
  const x = t - start;
  if (x <= 0) return 0;
  const swell = Math.min(1, x / attack);
  const phase = TAU * freq * x;
  return amp * swell * swell * (3 - 2 * swell) * Math.exp(-decay * x) * (Math.sin(phase) + 0.16 * Math.sin(2 * phase) + 0.04 * Math.sin(3 * phase));
};

/** A sine gliding between two pitches without the warble of a naive sweep. */
const glide = (from: number, to: number, seconds: number, amp: number, decay: number) => {
  let phase = 0;
  let last = 0;
  return (t: number) => {
    phase += TAU * (from + (to - from) * Math.min(1, t / seconds)) * (t - last);
    last = t;
    return amp * Math.min(1, t / 0.012) * Math.exp(-decay * t) * Math.sin(phase);
  };
};

/** Soft noise, like felt or wind: white noise through two gentle low-pass stages. */
const hush = (cutoff: number, rate: number, seed = 1) => {
  const k = 1 - Math.exp((-TAU * cutoff) / rate);
  let s = seed;
  let a = 0;
  let b = 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) | 0;
    a += k * (s / 2147483648 - a);
    b += k * (a - b);
    return b;
  };
};

const RATE = 22050;
const chime = (seconds: number, volume: number, notes: Array<[freq: number, start: number, amp: number]>, decay: number, attack?: number): SoundDef => ({
  seconds, volume, rate: RATE,
  make: () => {
    const all = notes.map(([f, s, a]) => note(f, s, a, decay, attack));
    return (t) => all.reduce((sum, n) => sum + n(t), 0);
  },
});

/** A muffled key press: a low knock with a breath of felt. */
const key = (from: number, to: number, decay: number, seconds: number, volume: number): SoundDef => ({
  seconds, volume, rate: RATE,
  make: () => {
    const knock = glide(from, to, 0.03, 0.6, decay);
    const felt = hush(700, RATE);
    return (t) => knock(t) + felt() * 1.4 * Math.min(1, t / 0.003) * Math.exp(-decay * 1.6 * t);
  },
});

// Notes from one key (C major pentatonic), so sounds that overlap still agree
const [C3, G3, A3, C4, D4, E4, G4, A4, C5] = [130.81, 196, 220, 261.63, 293.66, 329.63, 392, 440, 523.25];

export const EFFECTS = {
  click: key(330, 230, 70, 0.08, 0.4),
  clack: key(210, 150, 48, 0.11, 0.45),
  error: chime(0.3, 0.38, [[G3, 0, 0.45], [174.61, 0.07, 0.4]], 15),
  hoverPop: chime(0.12, 0.22, [[E4, 0, 0.45]], 42, 0.006),
  starEarn: chime(0.55, 0.26, [[G4, 0, 0.35], [C5, 0.07, 0.35]], 9),
  streak: chime(0.8, 0.32, [[C4, 0, 0.35], [G4, 0.1, 0.35]], 6),
  levelUnlock: chime(0.9, 0.34, [[D4, 0, 0.3], [G4, 0.1, 0.3], [A4, 0.2, 0.3]], 6),
  lessonComplete: chime(1.4, 0.38, [[C4, 0, 0.28], [E4, 0.12, 0.28], [G4, 0.24, 0.28], [C5, 0.36, 0.28]], 4),
  victory: chime(2.4, 0.42, [[C3, 0, 0.25], [C4, 0, 0.22], [E4, 0.14, 0.22], [G4, 0.28, 0.22], [C5, 0.42, 0.24]], 2.4, 0.03),
  gameJump: { seconds: 0.22, rate: RATE, volume: 0.32, make: () => glide(220, 390, 0.12, 0.45, 14) },
  gameFall: { seconds: 0.5, rate: RATE, volume: 0.34, make: () => glide(330, 165, 0.35, 0.45, 6) },
  gameOver: chime(1.8, 0.4, [[C3, 0, 0.3], [155.56, 0.05, 0.25], [G3, 0.1, 0.22]], 2.4, 0.05),
} satisfies Record<string, SoundDef>;

/**
 * A slow breath of wind under a quiet pad. Pad notes and swells all fit the loop a whole number
 * of times and the wind is cross-faded into its own start, so there is no seam to hear.
 */
const ambience = (chord: number[], windCutoff: number, wind: number, pad: number): SoundDef => {
  const seconds = 20;
  const rate = 8000;
  const fit = (f: number) => Math.round(f * seconds) / seconds;
  return {
    seconds, rate, volume: 0.11,
    make: () => {
      const breeze = hush(windCutoff, rate, 7);
      const count = seconds * rate;
      const blend = rate * 4;
      const raw = Float32Array.from({ length: count + blend }, breeze);
      let i = 0;
      return (t) => {
        const x = Math.min(1, i / blend);
        // Equal-power cross-fade: the tail that ran past the end melts into the beginning
        const air = raw[i] * Math.sin((x * Math.PI) / 2) + (i < blend ? raw[count + i] * Math.cos((x * Math.PI) / 2) : 0);
        i++;
        const gust = 0.62 + 0.25 * Math.sin((TAU * t) / 10) + 0.13 * Math.sin((TAU * 3 * t) / 20 + 1.3);
        let tone = 0;
        chord.forEach((f, n) => {
          const swell = 0.5 + 0.5 * Math.sin((TAU * (1 + (n % 2)) * t) / 20 + n * 1.9);
          tone += (Math.sin(TAU * fit(f) * t) * swell * swell) / (1 + n * 0.35);
        });
        return air * gust * wind + tone * pad;
      };
    },
  };
};

export const AMBIENCE = {
  day: ambience([A3 / 2, G3, C4, E4, G4], 280, 0.9, 0.05),
  night: ambience([87.31, C3, 174.61, A3, C4], 240, 1, 0.05),
} satisfies Record<string, SoundDef>;

/** Samples for one sound, with the last few milliseconds eased to zero unless it loops. */
export function render(def: SoundDef, loop = false): Float32Array {
  const next = def.make();
  const count = Math.floor(def.seconds * def.rate);
  const tail = Math.floor(def.rate * 0.012);
  return Float32Array.from({ length: count }, (_, i) => next(i / def.rate) * (loop ? 1 : Math.min(1, (count - 1 - i) / tail)));
}
