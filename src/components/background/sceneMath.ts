/**
 * Pure maths for the living background: time-of-day colours, terrain shape, planting and
 * per-page camera views. No three.js here, so it is testable without a GPU.
 */
import { seededRandom } from '../learn-world/worldMath.ts';

export type RGB = [number, number, number];

export interface SkyState {
  skyTop: RGB;
  skyLow: RGB;
  sun: RGB;
  sunPower: number;
  hemiSky: RGB;
  hemiGround: RGB;
  hemiPower: number;
  water: RGB;
  cloud: RGB;
  /** 0..1: stars and moon */
  stars: number;
  /** 0..1: cottage windows, fireflies */
  lamps: number;
  /** Where the sun or moon disc hangs, as a view-space slope (x right, y up). */
  discX: number;
  discY: number;
}

const hex = (h: string): RGB => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255) as RGB;

const key = (
  skyTop: string, skyLow: string, sun: string, sunPower: number, hemiSky: string, hemiGround: string,
  hemiPower: number, water: string, cloud: string, stars: number, lamps: number, discX: number, discY: number,
): SkyState => ({
  skyTop: hex(skyTop), skyLow: hex(skyLow), sun: hex(sun), sunPower, hemiSky: hex(hemiSky), hemiGround: hex(hemiGround),
  hemiPower, water: hex(water), cloud: hex(cloud), stars, lamps, discX, discY,
});

// Page text is dark from 6:00 to 19:30 and light otherwise, so those skies must stay pale and
// the night ones deep. Night is moonlit blue, never black.
const NIGHT = key('#101a3c', '#2c3b6b', '#b4c6ff', 1.35, '#7f95d8', '#26304f', 1.5, '#2b4379', '#5b6a9c', 1, 1, 0.46, 0.19);
const DAWN = key('#dcc6d6', '#fbdcc8', '#ffc9a0', 1.7, '#f3dfe6', '#7d8264', 1.7, '#b9b9cf', '#ffece2', 0, 0.35, 0.4, 0.05);
const MORNING = key('#c6e1f1', '#edf4f6', '#fff0d2', 2.3, '#e3f1fb', '#8aa06c', 1.6, '#7fb7d2', '#ffffff', 0, 0, 0.42, 0.3);
const DAY = key('#bcdcef', '#e9f3f7', '#fff6e2', 2.5, '#e4f2fc', '#8ba76f', 1.65, '#6fb0d0', '#ffffff', 0, 0, 0.44, 0.42);
const GOLDEN = key('#dccfd6', '#fbe3c6', '#ffd49a', 2.2, '#f6e6da', '#8c8a60', 1.6, '#b7b9c2', '#fff0dd', 0, 0.15, 0.46, 0.17);
const SUNSET = key('#e9bfc0', '#fdd6ae', '#ffb27a', 2.1, '#f5d3c6', '#8a7358', 1.65, '#dba79a', '#ffd9c2', 0, 0.75, 0.46, 0.075);

const KEYFRAMES: Array<[number, SkyState]> = [
  [0, NIGHT], [5.6, NIGHT], [6.1, DAWN], [7.6, MORNING], [12, DAY], [15.8, DAY],
  [17, GOLDEN], [18.2, SUNSET], [19.35, SUNSET], [19.65, NIGHT], [24, NIGHT],
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function mixSky(a: SkyState, b: SkyState, t: number): SkyState {
  const out = {} as Record<string, number | RGB>;
  for (const k of Object.keys(a) as Array<keyof SkyState>) {
    const x = a[k];
    const y = b[k];
    out[k] = typeof x === 'number' ? mix(x, y as number, t) : (x.map((v, i) => mix(v, (y as RGB)[i], t)) as RGB);
  }
  return out as unknown as SkyState;
}

/** Sky for any clock hour; hours outside 0..24 wrap. */
export function skyAt(hour: number): SkyState {
  const h = ((hour % 24) + 24) % 24;
  const i = KEYFRAMES.findIndex(([at], n) => h >= at && h <= KEYFRAMES[n + 1][0]);
  const [h0, a] = KEYFRAMES[i];
  const [h1, b] = KEYFRAMES[i + 1];
  return mixSky(a, b, (h - h0) / (h1 - h0));
}

/** The hour each fixed theme mode shows; Live sky uses the real clock. */
export const MODE_HOUR = { day: 12, evening: 18.4, night: 0 } as const;

// ─── Terrain ────────────────────────────────────────────────────────────

const hash = (x: number, z: number) => {
  let n = Math.imul(x, 374761393) + Math.imul(z, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
};

const smooth = (t: number) => t * t * (3 - 2 * t);
export const smoothstep = (a: number, b: number, v: number) => smooth(Math.min(1, Math.max(0, (v - a) / (b - a))));

/** Smooth value noise, 0..1. */
export function noise(x: number, z: number): number {
  const xi = Math.floor(x);
  const zi = Math.floor(z);
  const u = smooth(x - xi);
  const v = smooth(z - zi);
  return mix(mix(hash(xi, zi), hash(xi + 1, zi), u), mix(hash(xi, zi + 1), hash(xi + 1, zi + 1), u), v);
}

export const WATER_LEVEL = -0.5;

/** The river winds from the foreground into a lake below the mountains. */
export const riverX = (z: number) => 3.6 * Math.sin(z * 0.13 + 0.9) + 1.2 * Math.sin(z * 0.31);
export const riverHalfWidth = (z: number) => 1.7 + 11 * smoothstep(-16, -30, z);

/** 0 in the river bed, 1 and above on dry land. */
export const bankDistance = (x: number, z: number) => Math.abs(x - riverX(z)) / riverHalfWidth(z);

export function terrainHeight(x: number, z: number): number {
  const meadow = (noise(x * 0.16 + 40, z * 0.16) - 0.5) * 0.9 + (noise(x * 0.5, z * 0.5) - 0.5) * 0.22;
  const hills = smoothstep(13, 34, Math.abs(x)) * (3 + 4 * noise(x * 0.09, z * 0.09 + 9));
  const land = meadow + hills + 0.25;
  return mix(-1.5, land, smoothstep(0.55, 1.55, bankDistance(x, z)));
}

/** Ridged peaks behind the lake. */
export function mountainHeight(x: number, z: number): number {
  const ridge = (f: number, o: number) => 1 - Math.abs(noise(x * f + o, z * f + o) * 2 - 1);
  const shape = 0.62 * ridge(0.034, 7) + 0.27 * ridge(0.085, 31) + 0.11 * ridge(0.21, 3);
  const band = smoothstep(-44, -66, z);
  return -2 + band * (4 + 24 * shape ** 2.1);
}

// ─── Planting ───────────────────────────────────────────────────────────

export interface Plant {
  x: number;
  y: number;
  z: number;
  scale: number;
  turn: number;
  /** 0..1, for colour variation */
  tint: number;
}

/** Clearings around the cottages and windmill: [x, z, radius]. */
export const CLEARINGS: Array<[number, number, number]> = [
  [10.5, -6, 3.4], [9.2, -2, 2.6], [8.2, 2, 2.2], [-9.5, -9, 3.2], [-8, -5, 2.6], [-6.6, -1, 2.2], [17, -17, 3.6], [15, -12, 3],
];

export interface PlantRule {
  count: number;
  seed: number;
  x: [number, number];
  z: [number, number];
  scale: [number, number];
  minBank: number;
  /** Keep this half-width of the middle free in front of the camera. */
  openMiddle?: number;
  /** Higher = grows in tighter groves. */
  groves?: number;
}

/** Same rule, same landscape on every visit. */
export function plant(rule: PlantRule): Plant[] {
  const rand = seededRandom(rule.seed);
  const out: Plant[] = [];
  for (let tries = 0; out.length < rule.count && tries < rule.count * 40; tries++) {
    const x = mix(rule.x[0], rule.x[1], rand());
    const z = mix(rule.z[0], rule.z[1], rand());
    const roll = rand();
    if (bankDistance(x, z) < rule.minBank) continue;
    if (rule.openMiddle && z > -14 && Math.abs(x) < rule.openMiddle) continue;
    if (CLEARINGS.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r)) continue;
    if (rule.groves && noise(x * 0.14 + rule.seed, z * 0.14) < rule.groves * roll) continue;
    out.push({ x, z, y: terrainHeight(x, z), scale: mix(rule.scale[0], rule.scale[1], rand()), turn: rand() * Math.PI * 2, tint: rand() });
  }
  return out;
}

// ─── Views ──────────────────────────────────────────────────────────────

export interface View {
  x: number;
  y: number;
  z: number;
  /** Look direction: turn in radians (positive = right) and rise as a slope. */
  turn: number;
  rise: number;
}

const HOME: View = { x: 0, y: 5.2, z: 17, turn: 0.02, rise: 0.015 };

/** Each section looks at the same valley from its own spot, longest prefix first. */
const VIEWS: Array<[string, View]> = [
  ['/typing-test', { x: 2.5, y: 4.6, z: 12, turn: -0.06, rise: 0.03 }],
  ['/practice', { x: -5, y: 5.6, z: 14, turn: 0.16, rise: 0.02 }],
  ['/play', { x: 4, y: 5, z: 15, turn: -0.17, rise: 0.02 }],
  ['/classroom', { x: 4, y: 4.4, z: 11, turn: 0.2, rise: 0.02 }],
  ['/guidelines', { x: -4, y: 4.6, z: 13, turn: -0.18, rise: 0.02 }],
  ['/roadmap', { x: 0, y: 8, z: 20, turn: 0.05, rise: -0.05 }],
  ['/articles', { x: -2, y: 5.6, z: 18, turn: -0.12, rise: 0.01 }],
];

export const viewFor = (path: string): View => VIEWS.find(([p]) => path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}-`))?.[1] ?? HOME;
