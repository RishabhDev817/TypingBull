/**
 * The valley behind every page: river, lake, forest, village and mountains.
 *
 * Built to be cheap: everything repeated is instanced, everything static is merged, wind and
 * particles run in shaders, shadows are redrawn only when the light moves, and the frame rate
 * is capped because the page has to blur this canvas through its glass panels.
 */
import * as THREE from 'three';
import { bridge, broadleaf, bush, cloud, cottage, fence, flower, grassTuft, merge, owl, pine, rock, windmill, wings } from './models';
import {
  WATER_LEVEL, bankDistance, mixSky, mountainHeight, noise, plant, riverX, skyAt, smoothstep, terrainHeight, viewFor,
  type Plant, type RGB, type SkyState, type View,
} from './sceneMath';
import { seededRandom } from '../learn-world/worldMath.ts';

const FRAME_MS = 1000 / 30;
const PIXEL_RATIOS = [1.5, 1.15, 0.85];
const MOTES = 28;

export interface BackgroundScene {
  /** Clock hour to show; the sky glides there. */
  setHour(hour: number): void;
  setPath(path: string): void;
  setPointer(x: number, y: number): void;
  setScroll(fraction: number): void;
  resize(): void;
  /** A correct key releases a glowing mote; every tenth in a row is a big one. */
  spark(streak: number): void;
  gust(): void;
  start(): void;
  stop(): void;
  dispose(): void;
}

const glsl = {
  noise: `
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
      return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }`,
  // One step of noise hides banding in the slow sky gradient
  dither: `gl_FragColor.rgb += (hash(gl_FragCoord.xy) - 0.5) / 255.0;`,
};

export function createScene(container: HTMLElement, hour: number, path: string): BackgroundScene {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'low-power' });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(0xffffff, 30, 210);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(50, 1, 0.3, 400);

  const u = {
    time: { value: 0 }, gust: { value: 0 }, flare: { value: 0 }, dpr: { value: 1 },
    top: { value: new THREE.Color() }, low: { value: new THREE.Color() }, sun: { value: new THREE.Color() },
    water: { value: new THREE.Color() }, cloud: { value: new THREE.Color() },
    stars: { value: 0 }, lamps: { value: 0 }, disc: { value: new THREE.Vector2() },
  };

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const keep = <M extends THREE.Material>(m: M): M => { materials.push(m); return m; };

  // ─── Lights ───
  const hemi = new THREE.HemisphereLight();
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.05;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 24, bottom: -20, near: 5, far: 110 });
  sun.target.position.set(0, 0, -4);
  scene.add(hemi, sun, sun.target);

  // ─── Materials ───
  /** Flat-shaded vertex colours; `bend` is GLSL for how far a point leans, from its local position. */
  const solid = (bend?: string, evenLight = false) => {
    const m = keep(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: !evenLight, side: evenLight ? THREE.DoubleSide : THREE.FrontSide, shadowSide: THREE.DoubleSide }));
    if (bend) {
      m.onBeforeCompile = (s) => {
        s.uniforms.uTime = u.time;
        s.uniforms.uGust = u.gust;
        s.vertexShader = `uniform float uTime, uGust;\n${s.vertexShader}`.replace('#include <begin_vertex>', `#include <begin_vertex>
          vec3 at = instanceMatrix[3].xyz;
          float wave = sin(uTime * 1.3 + at.x * 0.35 + at.z * 0.28) + 0.45 * sin(uTime * 2.9 + at.x * 1.7 + at.z);
          float lean = (${bend}) * (wave * (1.0 + uGust * 1.6) + uGust * 1.4);
          transformed.x += lean; transformed.z += lean * 0.35;`);
        if (evenLight) {
          // Two-sided blades keep their upward normal, so their backs are not dark
          s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>',
            THREE.ShaderChunk.normal_fragment_begin.replace(/gl_FrontFacing \? 1\.0 : - ?1\.0/, '1.0'));
        }
      };
      m.customProgramCacheKey = () => `${bend}|${evenLight}`;
    }
    return m;
  };

  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, cast = false, receive = false) => {
    geometries.push(geo);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = cast;
    mesh.receiveShadow = receive;
    scene.add(mesh);
    return mesh;
  };

  const matrix = new THREE.Object3D();
  const color = new THREE.Color();
  const forest = (geo: THREE.BufferGeometry, mat: THREE.Material, plants: Plant[], tint: (p: Plant) => THREE.Color, cast: boolean) => {
    geometries.push(geo);
    const mesh = new THREE.InstancedMesh(geo, mat, plants.length);
    plants.forEach((p, i) => {
      matrix.position.set(p.x, p.y - 0.05, p.z);
      matrix.rotation.set(0, p.turn, 0);
      matrix.scale.set(p.scale, p.scale * (0.9 + p.tint * 0.25), p.scale);
      matrix.updateMatrix();
      mesh.setMatrixAt(i, matrix.matrix);
      mesh.setColorAt(i, tint(p));
    });
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    scene.add(mesh);
    return mesh;
  };

  // ─── Sky ───
  const sky = add(new THREE.SphereGeometry(300, 24, 16), keep(new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uTop: u.top, uLow: u.low, uSun: u.sun, uStars: u.stars, uDisc: u.disc },
    vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vDir; uniform vec3 uTop, uLow, uSun; uniform float uStars; uniform vec2 uDisc; ${glsl.noise}
      void main(){
        vec3 d = normalize(vDir);
        vec3 c = mix(uLow, uTop, pow(clamp(d.y / 0.5, 0.0, 1.0), 0.7));
        if (d.z < 0.0) {
          vec2 p = d.xy / -d.z - uDisc;
          float r = length(p);
          c += uSun * (0.16 * exp(-r * r * 9.0) + 0.14 * exp(-r * r * 90.0)) * mix(1.0, 0.7, uStars);
          float disc = smoothstep(0.034, 0.031, r);
          float maria = 0.86 + 0.14 * smoothstep(0.35, 0.6, vnoise(p * 70.0 + 4.0));
          vec3 face = mix(mix(uSun, vec3(1.0), 0.6), vec3(0.87, 0.9, 0.98) * maria, uStars);
          c = mix(c, face, disc * mix(0.85, 0.95, uStars));
        }
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        ${glsl.dither}
      }`,
  })));
  // Near to far (plants, village, land, water, sky), so covered pixels are never shaded
  sky.renderOrder = 4;
  sky.frustumCulled = false;

  // ─── Particles: stars, fireflies, chimney smoke, typing motes ───
  const points = (count: number, fill: (i: number) => number[], vertex: string, fragment: string, uniforms: Record<string, THREE.IUniform>, order = 5) => {
    const geo = new THREE.BufferGeometry();
    const data = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const v = fill(i);
      data.set(v.slice(0, 3), i * 3);
      seed[i] = v[3];
    }
    geo.setAttribute('position', new THREE.BufferAttribute(data, 3));
    geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    geometries.push(geo);
    const mat = keep(new THREE.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { uTime: u.time, uDpr: u.dpr, uStars: u.stars, ...uniforms },
      vertexShader: `attribute float aSeed; uniform float uTime, uDpr, uStars, uFlare; varying float vA; void main(){ vec3 p = position; float size = 1.0; ${vertex}
        vec4 mv = modelViewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv; gl_PointSize = size * uDpr; }`,
      fragmentShader: `varying float vA; uniform float uStars; uniform vec3 uColor; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0 || vA < 0.004) discard; ${fragment}
        #include <colorspace_fragment>
      }`,
    }));
    const mesh = new THREE.Points(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = order;
    scene.add(mesh);
    return mesh;
  };

  const rand = seededRandom(77);
  const starField = points(420, () => {
    const a = (rand() - 0.5) * 2.4;
    const h = 0.03 + rand() ** 1.4 * 0.75;
    return [Math.sin(a) * 280, h * 280, -Math.cos(a) * 280, rand()];
  }, `size = 1.1 + aSeed * aSeed * 2.3; vA = uStars * (0.45 + 0.4 * aSeed + 0.15 * sin(uTime * (0.6 + aSeed * 1.8) + aSeed * 40.0));`,
  `gl_FragColor = vec4(uColor, vA * smoothstep(1.0, 0.2, r));`, { uColor: { value: new THREE.Color('#e8eeff') } }, -1);

  const fireflies = points(46, () => [(rand() - 0.5) * 34, 0.5 + rand() * 2.8, 11 - rand() * 17, rand()],
    `p += vec3(sin(uTime * 0.35 + aSeed * 50.0), 0.6 * sin(uTime * 0.5 + aSeed * 31.0), cos(uTime * 0.3 + aSeed * 70.0)) * 0.9;
     float d = -(modelViewMatrix * vec4(p, 1.0)).z; size = clamp(150.0 / max(d, 1.0), 5.0, 24.0) * (1.0 + uFlare);
     vA = uStars * pow(0.5 + 0.5 * sin(uTime * (0.8 + aSeed) + aSeed * 90.0), 2.0);`,
    `gl_FragColor = vec4(uColor, vA * (0.9 * smoothstep(0.32, 0.12, r) + 0.35 * pow(1.0 - r, 2.0)));`,
    { uColor: { value: new THREE.Color('#ffe08a') }, uFlare: u.flare });

  const moteColor = { value: new THREE.Color() };
  const motes = points(MOTES, () => [0, 0, 0, -99],
    `float age = (uTime - aSeed) / 2.3; float life = clamp(age, 0.0, 1.0); float big = fract(position.x * 7.13);
     p.y += life * (2.0 - life) * 3.2; p.x += sin(life * 5.0 + big * 6.0) * 0.5; size = 15.0 + 8.0 * big;
     vA = age >= 1.0 ? 0.0 : smoothstep(0.0, 0.12, life) * (1.0 - smoothstep(0.45, 1.0, life));`,
    `gl_FragColor = vec4(uColor, vA * (0.95 * smoothstep(0.4, 0.15, r) + 0.4 * pow(1.0 - r, 2.0)));`, { uColor: moteColor });

  // ─── Land ───
  const LOW = new THREE.Color('#7fab62');
  const HIGH = new THREE.Color('#a9c77d');
  const SAND = new THREE.Color('#d8c69c');
  const BED = new THREE.Color('#7c8a72');
  const WOODS = new THREE.Color('#5f8f5a');
  const grid = (x0: number, x1: number, z0: number, z1: number, nx: number, nz: number, h: (x: number, z: number) => number, tone?: (x: number, y: number, z: number, slope: number) => THREE.Color) => {
    const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
    g.deleteAttribute('uv');
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i)));
    if (!tone) return g;
    g.computeVertexNormals();
    const colors = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) tone(p.getX(i), p.getY(i), p.getZ(i), g.attributes.normal.getY(i)).toArray(colors, i * 3);
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    return g;
  };

  const ground = solid();
  add(grid(-62, 62, -46, 24, 124, 78, terrainHeight, (x, y, z) => {
    const patch = noise(x * 0.35 + 3, z * 0.35);
    color.copy(LOW).lerp(HIGH, patch).lerp(WOODS, smoothstep(10, 26, Math.abs(x)) * 0.55);
    color.lerp(SAND, smoothstep(0.32, -0.12, y) * smoothstep(1.9, 1.2, bankDistance(x, z)));
    return color.lerp(BED, smoothstep(WATER_LEVEL, WATER_LEVEL - 0.7, y));
  }), ground, false, true).renderOrder = 1;

  const peaks = solid();
  const ROCK = new THREE.Color('#8795a3');
  const ROCK_DARK = new THREE.Color('#64748a');
  const SNOW = new THREE.Color('#f4f7fa');
  const FOOT = new THREE.Color('#64895f');
  add(grid(-150, 150, -112, -42, 120, 28, mountainHeight, (x, y, z, slope) => {
    color.copy(ROCK_DARK).lerp(ROCK, noise(x * 0.3, z * 0.3)).lerp(FOOT, smoothstep(7, 1, y + 3 * noise(x * 0.2, z * 0.2)));
    return color.lerp(SNOW, smoothstep(15, 17, y + 5 * noise(x * 0.3 + 9, z * 0.3)) * smoothstep(0.3, 0.55, slope));
  }), peaks).renderOrder = 3;

  // ─── Water ───
  const waterGeo = grid(-62, 62, -62, 24, 88, 60, () => WATER_LEVEL);
  const wp = waterGeo.attributes.position;
  waterGeo.setAttribute('aDepth', new THREE.BufferAttribute(Float32Array.from({ length: wp.count }, (_, i) =>
    wp.getZ(i) < -45 ? 1 : WATER_LEVEL - terrainHeight(wp.getX(i), wp.getZ(i))), 1));
  add(waterGeo, keep(new THREE.ShaderMaterial({
    uniforms: { uTime: u.time, uWater: u.water, uLow: u.low, uTop: u.top, uSun: u.sun, uDisc: u.disc, uGust: u.gust },
    vertexShader: `attribute float aDepth; varying vec3 vW; varying float vDepth; void main(){ vW = position; vDepth = aDepth; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `varying vec3 vW; varying float vDepth; uniform float uTime, uGust; uniform vec3 uWater, uLow, uTop, uSun; uniform vec2 uDisc; ${glsl.noise}
      void main(){
        vec2 q = vW.xz * vec2(1.1, 1.9);
        float e = 0.18, t = uTime * 0.45;
        float a = vnoise(q + t) + 0.5 * vnoise(q * 2.3 - t * 1.4);
        float bx = vnoise(q + vec2(e, 0) + t) + 0.5 * vnoise((q + vec2(e, 0)) * 2.3 - t * 1.4);
        float bz = vnoise(q + vec2(0, e) + t) + 0.5 * vnoise((q + vec2(0, e)) * 2.3 - t * 1.4);
        vec3 toEye = cameraPosition - vW;
        float far = length(toEye);
        toEye /= far;
        float calm = 0.16 * (1.0 + uGust) / (1.0 + far * 0.035);
        vec3 n = normalize(vec3((a - bx) * calm / e, 1.0, (a - bz) * calm / e));
        vec3 r = reflect(-toEye, n);
        float fres = 0.12 + 0.88 * pow(1.0 - max(dot(toEye, n), 0.0), 3.0);
        vec3 mirror = mix(uLow, uTop, clamp(r.y * 1.8, 0.0, 1.0));
        vec3 c = mix(uWater * mix(1.12, 0.86, smoothstep(0.0, 0.9, vDepth)), mirror, fres * 0.75);
        vec2 g = r.xy / max(-r.z, 0.05) - uDisc;
        c += uSun * 0.5 * exp(-(g.x * g.x * 26.0 + g.y * g.y * 5.0)) * smoothstep(0.75, 1.1, a);
        float shore = smoothstep(0.16, 0.0, vDepth + 0.05 * sin(uTime * 0.9 + vW.x * 2.0 + vW.z * 3.0));
        c = mix(c, uLow, shore * 0.55);
        c = mix(c, uLow, smoothstep(30.0, 210.0, far));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  }))).renderOrder = 2;

  // ─── Plants ───
  const green = (p: Plant) => color.setHSL(0.27 + p.tint * 0.09, 0.32, 0.8 + p.tint * 0.12);
  const autumn = (p: Plant) => (p.tint > 0.86 ? color.set('#ffcf9a') : color.setHSL(0.2 + p.tint * 0.1, 0.4, 0.82 + p.tint * 0.1));
  const sway = 'position.y * position.y * 0.006';
  forest(pine(), solid(sway), [
    ...plant({ count: 190, seed: 5, x: [-46, 46], z: [-40, 6], scale: [0.85, 1.75], minBank: 1.7, openMiddle: 7.5, groves: 0.85 }),
    ...plant({ count: 14, seed: 23, x: [-19, 19], z: [2, 9], scale: [1.25, 1.7], minBank: 2, openMiddle: 11 }),
  ], green, true);
  forest(broadleaf(), solid(sway), plant({ count: 58, seed: 11, x: [-30, 30], z: [-30, 7], scale: [0.8, 1.35], minBank: 1.8, openMiddle: 6.5, groves: 0.7 }), autumn, true);
  forest(bush(), solid('position.y * 0.012'), plant({ count: 90, seed: 31, x: [-26, 26], z: [-24, 14], scale: [0.6, 1.3], minBank: 1.6, openMiddle: 4 }), green, true);
  forest(rock(), solid(), plant({ count: 80, seed: 41, x: [-22, 22], z: [-26, 15], scale: [0.25, 1.1], minBank: 1.05 }).filter((p) => bankDistance(p.x, p.z) < 2.4 || p.tint > 0.8),
    (p) => color.setScalar(0.82 + p.tint * 0.18), true);
  const grass = forest(grassTuft(), solid('position.y * position.y * 0.2', true),
    plant({ count: 6500, seed: 53, x: [-21, 21], z: [-7, 15.5], scale: [0.55, 1.25], minBank: 1.45 }), green, false);
  const PETALS = ['#ffffff', '#ffe2a8', '#f7c6cf', '#d9cdf2', '#ffd0b0'].map((c) => new THREE.Color(c));
  forest(flower(), solid('position.y * position.y * 0.25', true),
    plant({ count: 520, seed: 67, x: [-20, 20], z: [-4, 14], scale: [0.7, 1.2], minBank: 1.5, groves: 0.9 }), (p) => PETALS[Math.floor(p.tint * 4.99)], false);

  // ─── Village ───
  const place = (g: THREE.BufferGeometry, x: number, z: number, turn: number, scale = 1, lift = 0) =>
    g.scale(scale, scale, scale).rotateY(turn).translate(x, terrainHeight(x, z) + lift, z);
  const houses = [
    { ...cottage('#a65f48', '#bd7459'), x: 10.5, z: -6, turn: -0.42 },
    { ...cottage('#5f7788', '#738c9c'), x: -9.5, z: -9, turn: 0.45 },
  ];
  const mill = windmill();
  const bird = owl();
  const MILL = { x: 17, z: -17, turn: -0.5, scale: 1.5 };
  const ridge = (g: THREE.BufferGeometry) => place(g.translate(-0.7, 2.92, 0), 10.5, -6, -0.42);
  const built = solid();
  add(merge([
    ...houses.map((h) => place(h.solid, h.x, h.z, h.turn)),
    place(mill.solid, MILL.x, MILL.z, MILL.turn, MILL.scale),
    place(bridge(6.6), riverX(1), 1, 0.12, 1, 0.92),
    place(fence(6), 6.6, -2.6, 0.12), place(fence(5), -8.3, -5.6, -0.2),
    ridge(bird.solid),
  ]), built, true, true);

  const glass = keep(new THREE.MeshBasicMaterial());
  add(merge([...houses.map((h) => place(h.glass, h.x, h.z, h.turn)), place(mill.glass, MILL.x, MILL.z, MILL.turn, MILL.scale), ridge(bird.glass)]), glass);

  const sails = add(mill.sails, built, false, true);
  sails.position.set(MILL.x + Math.sin(MILL.turn) * 2, terrainHeight(MILL.x, MILL.z) + 5.1 * MILL.scale, MILL.z + Math.cos(MILL.turn) * 2);
  sails.rotation.y = MILL.turn;
  sails.scale.setScalar(MILL.scale * 0.92);

  points(16, (i) => {
    const h = houses[i % 2];
    // Chimney top, turned with its cottage
    const [cx, cz] = [0.85, -0.35];
    return [h.x + cx * Math.cos(h.turn) + cz * Math.sin(h.turn), terrainHeight(h.x, h.z) + 3.65, h.z - cx * Math.sin(h.turn) + cz * Math.cos(h.turn), Math.floor(i / 2) / 8];
  }, `float age = fract(uTime * 0.085 + aSeed); p += vec3(age * 1.5 + 0.2 * sin(age * 7.0 + position.x), age * 3.0, 0.0);
      float d = -(modelViewMatrix * vec4(p, 1.0)).z; size = (260.0 + 760.0 * age) / d; vA = smoothstep(0.0, 0.1, age) * (1.0 - age) * 0.34;`,
  `gl_FragColor = vec4(uColor, vA * smoothstep(1.0, 0.15, r));`, { uColor: u.cloud }, 4);

  // ─── Clouds ───
  const cloudMat = keep(new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false, emissiveIntensity: 0.62 }));
  const cloudGeo = cloud();
  geometries.push(cloudGeo);
  const drift = Array.from({ length: 10 }, (_, i) => ({ x: (i / 10) * 220 - 110 + rand() * 12, y: 21 + rand() * 24, z: -78 - rand() * 40, s: 0.8 + rand() * 1.1, turn: rand() > 0.5 ? Math.PI : 0 }));
  const clouds = new THREE.InstancedMesh(cloudGeo, cloudMat, drift.length);
  clouds.frustumCulled = false;
  clouds.renderOrder = 3;
  scene.add(clouds);

  // ─── Birds and butterflies ───
  const flapping = (geo: THREE.BufferGeometry, count: number, speed: number, amount: number) => {
    geometries.push(geo);
    const mat = keep(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = u.time;
      s.vertexShader = `uniform float uTime;\n${s.vertexShader}`.replace('#include <begin_vertex>',
        `#include <begin_vertex>\ntransformed.y += abs(position.x) * ${amount.toFixed(2)} * sin(uTime * ${speed.toFixed(1)} + float(gl_InstanceID) * 1.9);`);
    };
    mat.customProgramCacheKey = () => `flap${speed}`;
    const mesh = new THREE.InstancedMesh(geo, mat, count);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  const birds = flapping(wings(0.75, 0.42, '#6d5f58', '#8d7d72'), 7, 7.5, 0.75);
  const butterflies = flapping(wings(0.15, 0.17, '#5a4a40', '#ffffff'), 9, 15, 1.5);
  for (let i = 0; i < 9; i++) butterflies.setColorAt(i, PETALS[1 + (i % 4)]);
  let flockAt = 4;
  let flockY = 11;

  // ─── State ───
  let target = skyAt(hour);
  let now: SkyState = target;
  let settled = false;
  let shadowAt = NaN;
  let goal: View = viewFor(path);
  const eye = { ...goal };
  let pointerX = 0;
  let pointerY = 0;
  let scroll = 0;
  let gustPower = 0;
  let moteSlot = 0;
  let lastMote = -1;

  const set = (c: THREE.Color, [r, g, b]: RGB) => c.setRGB(r, g, b, THREE.SRGBColorSpace);
  const DAY_GLASS = new THREE.Color('#9db4c0');
  const LAMP = new THREE.Color('#ffd58a');
  const POLLEN = new THREE.Color('#e8a33a');
  const GLOW = new THREE.Color('#ffe9a3');

  const applySky = (s: SkyState) => {
    set(u.top.value, s.skyTop);
    set(u.low.value, s.skyLow);
    set(u.sun.value, s.sun);
    set(u.water.value, s.water);
    set(u.cloud.value, s.cloud);
    u.stars.value = s.stars;
    u.lamps.value = s.lamps;
    u.disc.value.set(s.discX, s.discY);
    fog.color.copy(u.low.value);
    set(hemi.color, s.hemiSky);
    set(hemi.groundColor, s.hemiGround);
    hemi.intensity = s.hemiPower;
    sun.color.copy(u.sun.value);
    sun.intensity = s.sunPower;
    cloudMat.color.copy(u.cloud.value).multiplyScalar(0.55);
    cloudMat.emissive.copy(u.cloud.value);
    // Headings sit in front of the peaks: moonlit snow must stay darker than light text
    peaks.color.setScalar(1 - 0.6 * s.stars);
    glass.color.copy(DAY_GLASS).lerp(LAMP, s.lamps);
    moteColor.value.copy(POLLEN).lerp(GLOW, s.stars);
    starField.visible = fireflies.visible = s.stars > 0.01;
    butterflies.visible = s.stars < 0.5;
    // Light comes from the disc's side but in front of the scene, so faces towards us stay lit
    sun.position.set(0.7, 0.42 + 1.7 * s.discY, 0.62).normalize().multiplyScalar(55).add(sun.target.position);
    if (!(Math.abs(s.discY - shadowAt) < 0.004)) {
      shadowAt = s.discY;
      renderer.shadowMap.needsUpdate = true;
    }
  };

  const animate = (time: number, dt: number) => {
    u.time.value = time;
    const ease = (rate: number) => 1 - Math.exp(-dt * rate);

    if (!settled) {
      now = mixSky(now, target, ease(1.8));
      if (Math.abs(now.discY - target.discY) + Math.abs(now.stars - target.stars) + Math.abs(now.hemiPower - target.hemiPower) + Math.abs(now.skyTop[0] - target.skyTop[0]) < 0.004) {
        now = target;
        settled = true;
      }
      applySky(now);
    }

    gustPower *= Math.exp(-dt * 0.9);
    u.gust.value += (gustPower - u.gust.value) * ease(4);
    u.flare.value *= Math.exp(-dt * 2.5);

    const k = ease(1.6);
    eye.x += (goal.x + pointerX * 0.9 - eye.x) * k;
    eye.y += (goal.y - pointerY * 0.4 + scroll * 1.2 - eye.y) * k;
    eye.z += (goal.z - eye.z) * k;
    eye.turn += (goal.turn + pointerX * 0.03 - eye.turn) * k;
    eye.rise += (goal.rise - scroll * 0.06 - eye.rise) * k;
    camera.position.set(eye.x, eye.y, eye.z);
    camera.lookAt(eye.x + Math.sin(eye.turn), eye.y + eye.rise, eye.z - Math.cos(eye.turn));
    sky.position.copy(camera.position);
    starField.position.copy(camera.position);

    sails.rotation.z = -time * 0.32;

    drift.forEach((c, i) => {
      matrix.position.set(((((c.x + time * 0.35 * c.s + 130) % 260) + 260) % 260) - 130, c.y, c.z);
      matrix.rotation.set(0, c.turn, 0);
      matrix.scale.set(c.s * 1.25, c.s, c.s);
      matrix.updateMatrix();
      clouds.setMatrixAt(i, matrix.matrix);
    });
    clouds.instanceMatrix.needsUpdate = true;

    // A flock crosses the valley, then the sky rests for a while
    const f = (time - flockAt) / 26;
    if (f > 1) {
      flockAt = time + 14 + Math.random() * 20;
      flockY = 9 + Math.random() * 5;
    }
    birds.visible = f > 0 && f < 1 && now.stars < 0.5;
    if (birds.visible) {
      for (let i = 0; i < 7; i++) {
        const row = Math.ceil(i / 2);
        const side = i % 2 ? 1 : -1;
        matrix.position.set(-40 + f * 80 - row * 1.5, flockY + Math.sin(time * 0.8 + i) * 0.25 + f * 2, -24 + side * row * 1.2);
        matrix.rotation.set(0, -Math.PI / 2, 0);
        matrix.scale.setScalar(1);
        matrix.updateMatrix();
        birds.setMatrixAt(i, matrix.matrix);
      }
      birds.instanceMatrix.needsUpdate = true;
    }

    if (butterflies.visible) {
      for (let i = 0; i < 9; i++) {
        const t = time * (0.22 + i * 0.013) + i * 9.1;
        const x = (i - 4) * 3.4 + Math.sin(t) * 2.2 + Math.sin(t * 2.7) * 0.5;
        const z = 7 + Math.cos(t * 0.8 + i) * 3;
        matrix.position.set(x, Math.max(terrainHeight(x, z), 0) + 0.9 + 0.5 * Math.sin(t * 3.1), z);
        matrix.rotation.set(0.4, t * 1.3, 0);
        matrix.scale.setScalar(1);
        matrix.updateMatrix();
        butterflies.setMatrixAt(i, matrix.matrix);
      }
      butterflies.instanceMatrix.needsUpdate = true;
    }
  };

  // ─── Frame loop with a cap and a quality ladder ───
  let quality = 0;
  let slowFrames = 0;
  let raf = 0;
  let last = 0;
  let clock = 0;

  const resize = () => {
    u.dpr.value = Math.min(window.devicePixelRatio, PIXEL_RATIOS[quality]);
    renderer.setPixelRatio(u.dpr.value);
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  };

  const draw = (ms: number) => {
    animate(clock, ms / 1000);
    renderer.render(scene, camera);
  };

  const frame = (t: number) => {
    raf = requestAnimationFrame(frame);
    const gap = t - last;
    // A full-screen game covers the scene: nothing to draw
    if (gap < FRAME_MS - 3 || document.body.classList.contains('scene-covered')) return;
    last = t;
    const ms = Math.min(gap, 100);
    clock += ms / 1000;
    draw(ms);
    // Consistently late frames mean a weak GPU, but only in the focused window: browsers slow down covered ones
    slowFrames = gap > 48 && gap < 250 && document.hasFocus() ? slowFrames + 1 : Math.max(0, slowFrames - 1);
    if (slowFrames > 25 && quality < PIXEL_RATIOS.length - 1) {
      quality++;
      slowFrames = 0;
      if (quality === PIXEL_RATIOS.length - 1) grass.count = Math.floor(grass.count / 2);
      resize();
    }
  };

  resize();
  applySky(now);
  settled = true;
  // Draw before the browser paints, so the canvas never shows up black, then fade in over the CSS sky
  draw(0);
  container.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 700, easing: 'ease-out' });

  return {
    setHour(h) {
      target = skyAt(h);
      settled = false;
    },
    setPath(p) { goal = viewFor(p); },
    setPointer(x, y) { pointerX = x; pointerY = y; },
    setScroll(f) { scroll = f; },
    resize,
    spark(streak) {
      if (clock - lastMote < 0.055) return; // very fast typing: skip some
      lastMote = clock;
      const big = streak > 0 && streak % 10 === 0;
      const pos = motes.geometry.attributes.position as THREE.BufferAttribute;
      const born = motes.geometry.attributes.aSeed as THREE.BufferAttribute;
      const side = (Math.random() - 0.5) * 15;
      pos.setXYZ(moteSlot, eye.x + side, eye.y - 3.4 + Math.random() * 1.6, eye.z - 11);
      born.setX(moteSlot, clock);
      pos.needsUpdate = born.needsUpdate = true;
      moteSlot = (moteSlot + 1) % MOTES;
      if (big) u.flare.value = 1.4;
    },
    gust() { gustPower = 1; },
    start() {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    },
    stop() { cancelAnimationFrame(raf); },
    dispose() {
      cancelAnimationFrame(raf);
      scene.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      sun.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
