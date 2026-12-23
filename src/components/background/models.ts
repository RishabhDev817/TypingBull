/**
 * Low-poly models for the living background. Every model is one merged, vertex-coloured
 * geometry, so a whole forest or village costs a single draw call.
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { noise } from './sceneMath';

type Geo = THREE.BufferGeometry;

const tmp = new THREE.Color();
const tmp2 = new THREE.Color();

/** Colour a geometry, fading from `low` at its foot to `high` at its top. */
export function paint(geo: Geo, low: string, high = low): Geo {
  const g = geo.index ? geo.toNonIndexed() : geo;
  if (g !== geo) geo.dispose();
  g.deleteAttribute('uv');
  g.computeBoundingBox();
  const { min, max } = g.boundingBox!;
  const pos = g.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  tmp.set(low);
  const top = new THREE.Color(high);
  for (let i = 0; i < pos.count; i++) {
    tmp2.copy(tmp).lerp(top, (pos.getY(i) - min.y) / (max.y - min.y || 1)).toArray(colors, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return g;
}

export function merge(parts: Geo[]): Geo {
  const out = mergeGeometries(parts);
  parts.forEach((p) => p.dispose());
  return out;
}

const box = (w: number, h: number, d: number, x: number, y: number, z: number, low: string, high = low) =>
  paint(new THREE.BoxGeometry(w, h, d), low, high).translate(x, y, z);

/** A lumpy ball: an icosahedron pushed in and out by noise. */
function blob(r: number, x: number, y: number, z: number, low: string, high: string, squash = 1, lump = 0.35): Geo {
  const g = new THREE.IcosahedronGeometry(r, 1);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const k = 1 - lump / 2 + lump * noise(p.getX(i) * 2.3 + x * 5 + 20, p.getZ(i) * 2.3 + p.getY(i) * 3.1 + 20);
    p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * squash, p.getZ(i) * k);
  }
  g.computeVertexNormals();
  return paint(g, low, high).translate(x, y, z);
}

export function pine(): Geo {
  const parts = [paint(new THREE.CylinderGeometry(0.09, 0.17, 1, 6), '#5d4634', '#735741').translate(0, 0.5, 0)];
  const tiers = 6;
  for (let t = 0; t < tiers; t++) {
    const f = t / (tiers - 1);
    const g = new THREE.ConeGeometry(1.15 - 0.85 * f, 1.05 - 0.25 * f, 11, 1, true);
    const p = g.attributes.position;
    // Ragged skirt: alternate branch tips reach out and droop
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 0) continue;
      const a = Math.round((Math.atan2(p.getZ(i), p.getX(i)) / (Math.PI * 2)) * 11);
      const out = Math.abs(a) % 2 ? 1.12 : 0.78;
      p.setXYZ(i, p.getX(i) * out, p.getY(i) - (out > 1 ? 0.14 : -0.06), p.getZ(i) * out);
    }
    g.rotateY(t * 0.9);
    parts.push(paint(g, f > 0.7 ? '#4d7f5b' : '#386650', '#76a874').translate(0, 1.1 + t * 0.52, 0));
  }
  return merge(parts);
}

export function broadleaf(): Geo {
  const trunk = paint(new THREE.CylinderGeometry(0.11, 0.2, 1.5, 7), '#6b5240', '#83674f').translate(0, 0.75, 0);
  const limb = (tilt: number, x: number) =>
    paint(new THREE.CylinderGeometry(0.05, 0.09, 0.9, 5), '#7a5f49').rotateZ(tilt).translate(x, 1.55, 0);
  return merge([
    trunk, limb(0.75, -0.3), limb(-0.75, 0.3),
    blob(0.95, 0, 2.5, 0, '#5a8b4e', '#a3c47a'),
    blob(0.68, -0.75, 2.05, 0.2, '#527f49', '#93b86e'),
    blob(0.7, 0.75, 2.1, -0.15, '#527f49', '#93b86e'),
    blob(0.6, 0.15, 2.0, 0.65, '#5a8b4e', '#9dc075'),
    blob(0.55, -0.2, 3.1, -0.15, '#6d9d59', '#b3d088'),
  ]);
}

export const bush = (): Geo =>
  merge([blob(0.6, 0, 0.3, 0, '#4f7f4b', '#93b970', 0.8), blob(0.42, 0.5, 0.2, 0.15, '#4a7847', '#86ad66', 0.8), blob(0.38, -0.48, 0.2, -0.05, '#4a7847', '#8cb36a', 0.8)]);

export const rock = (): Geo => blob(0.5, 0, 0.12, 0, '#8d9397', '#c0c3c1', 0.65, 0.7);

export const cloud = (): Geo =>
  merge([[0, 0, 2.6], [2.6, -0.3, 1.9], [-2.7, -0.35, 2], [1.1, 0.9, 1.8], [-1.2, 0.8, 1.7], [4.5, -0.7, 1.2], [-4.6, -0.75, 1.2]]
    .map(([x, y, r]) => blob(r, x, y, 0, '#e3e8f0', '#ffffff', 0.62, 0.2)));

/** Five tapered blades; normals point up so the tuft is lit like the ground it stands on. */
export function grassTuft(): Geo {
  const pos: number[] = [];
  const col: number[] = [];
  const low = new THREE.Color('#5f9150');
  const high = new THREE.Color('#b5d184');
  for (let i = 0; i < 5; i++) {
    const a = i * 2.4;
    const [dx, dz] = [Math.cos(a), Math.sin(a)];
    const r = 0.05 + i * 0.03;
    const h = 0.34 + ((i * 7) % 5) * 0.06;
    pos.push(dx * r - dz * 0.035, 0, dz * r + dx * 0.035, dx * r + dz * 0.035, 0, dz * r - dx * 0.035, dx * (r + 0.16), h, dz * (r + 0.16));
    col.push(...low.toArray(), ...low.toArray(), ...high.toArray());
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

export const flower = (): Geo =>
  merge([
    paint(new THREE.ConeGeometry(0.018, 0.42, 3), '#6f9c58').translate(0, 0.21, 0),
    ...[0, 1, 2, 3, 4].map((i) =>
      paint(new THREE.CircleGeometry(0.075, 5), '#ffffff').rotateX(-0.9).translate(Math.cos(i * 1.257) * 0.085, 0.43, Math.sin(i * 1.257) * 0.085)),
    paint(new THREE.IcosahedronGeometry(0.045, 0), '#f0c75e').translate(0, 0.46, 0),
  ]);

/** Wings lie flat along x; the shader flaps anything away from x = 0. */
export function wings(span: number, chord: number, body: string, wing: string): Geo {
  const half = (s: number) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(
      [0, 0, -chord / 2, 0, 0, chord / 2, s * span * 0.55, 0, -chord * 0.35, 0, 0, chord / 2, s * span, 0, chord * 0.35, s * span * 0.55, 0, -chord * 0.35], 3));
    g.computeVertexNormals();
    return paint(g, wing);
  };
  return merge([half(1), half(-1), paint(new THREE.ConeGeometry(chord * 0.22, chord * 1.9, 5), body).rotateX(-Math.PI / 2)]);
}

// ─── Village ────────────────────────────────────────────────────────────

const window4 = (x: number, y: number, z: number, w = 0.42, h = 0.46) => [
  box(w + 0.12, 0.07, 0.08, x, y + h / 2 + 0.03, z, '#8b6a50'),
  box(w + 0.16, 0.08, 0.14, x, y - h / 2 - 0.04, z, '#8b6a50'),
  box(0.04, h, 0.07, x, y, z + 0.01, '#8b6a50'),
  box(w, 0.04, 0.07, x, y, z + 0.01, '#8b6a50'),
];

/** Glass is a separate geometry because it lights up in the evening. */
const pane = (x: number, y: number, z: number, w = 0.42, h = 0.46) => box(w, h, 0.05, x, y, z, '#ffffff');

export function cottage(roofLow: string, roofHigh: string): { solid: Geo; glass: Geo } {
  const gable = paint(new THREE.CylinderGeometry(1.42, 1.42, 2.5, 3), '#efe3cf').rotateX(-Math.PI / 2).rotateY(Math.PI / 2).scale(1, 0.62, 0.98).translate(0, 2.0, 0);
  const slope = (s: number) => {
    const rows: Geo[] = [box(3.24, 0.08, 1.86, 0, -0.03, 0, roofLow)];
    // Overlapping courses of shingles
    for (let i = 0; i < 5; i++) rows.push(box(3.3, 0.09, 0.42, 0, 0.045 * (i % 2), -0.74 + i * 0.36, i % 2 ? roofLow : roofHigh));
    return merge(rows).rotateX(s * 0.7).translate(0, 2.3, s * 0.72);
  };
  const solid = merge([
    box(2.9, 0.3, 2.2, 0, 0.05, 0, '#9a9890', '#b5b2a8'),
    box(2.6, 1.6, 1.9, 0, 0.95, 0, '#e9dcc6', '#f5ecdc'),
    gable, slope(1), slope(-1),
    box(3.4, 0.12, 0.2, 0, 2.86, 0, roofLow),
    ...[-1.28, 1.28].map((x) => box(0.12, 1.6, 0.12, x, 0.95, 0.95, '#8b6a50')),
    box(0.4, 1.1, 0.4, 0.85, 2.95, -0.35, '#a98a78', '#bfa190'),
    box(0.5, 0.12, 0.5, 0.85, 3.5, -0.35, '#8c7365'),
    box(0.62, 1.05, 0.08, 0, 0.72, 0.97, '#7a5a43', '#8f6c52'),
    box(0.8, 0.1, 0.4, 0, 0.16, 1.2, '#a5a297'),
    box(0.95, 0.08, 0.5, 0, 1.42, 1.15, roofLow),
    ...window4(-0.82, 1.05, 0.98), ...window4(0.82, 1.05, 0.98),
    // Window boxes
    ...[-0.82, 0.82].flatMap((x) => [-0.14, 0, 0.14].map((d) => blob(0.08, x + d, 0.8, 1.08, '#c7798b', '#e3a3ae'))),
  ]);
  return { solid, glass: merge([pane(-0.82, 1.05, 0.96), pane(0.82, 1.05, 0.96)]) };
}

export function windmill(): { solid: Geo; glass: Geo; sails: Geo } {
  const solid = merge([
    paint(new THREE.CylinderGeometry(1.5, 1.65, 0.8, 10), '#96948c', '#b3b0a6').translate(0, 0.3, 0),
    paint(new THREE.CylinderGeometry(0.92, 1.42, 4.6, 10), '#e8dcc8', '#f7efe1').translate(0, 3, 0),
    paint(new THREE.CylinderGeometry(1.75, 1.75, 0.12, 10), '#8b6a50').translate(0, 1.7, 0),
    ...Array.from({ length: 10 }, (_, i) => box(0.06, 0.45, 0.06, Math.cos(i * 0.628) * 1.68, 1.95, Math.sin(i * 0.628) * 1.68, '#8b6a50')),
    paint(new THREE.ConeGeometry(1.2, 1.25, 10), '#a65f48', '#c98166').translate(0, 5.9, 0),
    box(0.75, 1.2, 0.12, 0, 0.75, 1.52, '#7a5a43', '#8f6c52'),
    ...window4(0, 3.1, 1.17, 0.4, 0.5),
  ]);
  const arm = (i: number) => {
    const parts = [box(0.1, 3.5, 0.08, 0, 1.75, 0, '#7a5a43'), box(0.62, 2.7, 0.03, 0.34, 2, 0, '#efe6d6', '#fbf6ec')];
    for (let r = 0; r < 6; r++) parts.push(box(0.68, 0.05, 0.06, 0.34, 0.68 + r * 0.53, 0.02, '#8b6a50'));
    return merge(parts).rotateZ((i * Math.PI) / 2);
  };
  const hub = paint(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 8), '#6b4d39').rotateX(Math.PI / 2);
  return { solid, glass: pane(0, 3.1, 1.14, 0.4, 0.5), sails: merge([arm(0), arm(1), arm(2), arm(3), hub]) };
}

export function bridge(length: number): Geo {
  const n = 17;
  const rise = (t: number) => 0.75 * Math.cos(t * Math.PI);
  const parts: Geo[] = [];
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n - 0.5;
    const drop = rise(t + 0.5 / n) - rise(t - 0.5 / n);
    const run = Math.hypot(length / n, drop);
    /** A piece that follows the arch at this step. */
    const along = (w: number, h: number, d: number, y: number, z: number, low: string) =>
      paint(new THREE.BoxGeometry(w, h, d), low).rotateZ(Math.atan2(drop, length / n)).translate(t * length, rise(t) + y, z);
    parts.push(along(run * 0.86, 0.09, 1.5, 0, 0, i % 2 ? '#a88762' : '#987655'));
    for (const z of [-0.72, 0.72]) {
      parts.push(along(run * 1.03, 0.08, 0.08, 0.72, z, '#86684c'), along(run * 1.03, 0.05, 0.05, 0.4, z, '#86684c'), along(run * 1.03, 0.14, 0.1, -0.1, z, '#7a5d43'));
      if (i % 4 === 0) parts.push(box(0.11, 0.9, 0.11, t * length, rise(t) + 0.36, z, '#775a41'));
    }
  }
  return merge(parts);
}

export function fence(posts: number): Geo {
  const parts: Geo[] = [];
  for (let i = 0; i < posts; i++) parts.push(box(0.09, 0.62, 0.09, i * 0.8, 0.28, 0, '#8d7259', '#a88b6e'));
  for (const y of [0.24, 0.46]) parts.push(box((posts - 1) * 0.8, 0.06, 0.05, ((posts - 1) * 0.8) / 2, y, 0.05, '#a88b6e'));
  return merge(parts);
}

/** The night owl on the cottage roof; its eyes go with the window glass. */
export const owl = (): { solid: Geo; glass: Geo } => ({
  solid: merge([
    blob(0.2, 0, 0.22, 0, '#6b5a4c', '#8b7765', 1.35, 0.1),
    paint(new THREE.ConeGeometry(0.05, 0.12, 4), '#5c4c40').translate(-0.1, 0.52, 0),
    paint(new THREE.ConeGeometry(0.05, 0.12, 4), '#5c4c40').translate(0.1, 0.52, 0),
    paint(new THREE.ConeGeometry(0.03, 0.08, 4), '#d9a24a').rotateX(2).translate(0, 0.3, 0.2),
  ]),
  glass: merge([-0.075, 0.075].map((x) => paint(new THREE.IcosahedronGeometry(0.045, 0), '#ffffff').translate(x, 0.37, 0.16))),
});
