import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { gsap } from 'gsap';
import { Lock } from 'lucide-react';
import { trackPoint, stationT, shortestTarget, seededRandom, type Vec3 } from './worldMath';

export interface WorldStation {
  id: string;
  label: string;
  color: string;
  unlocked: boolean;
}

export type WorldTheme = 'day' | 'evening' | 'night';

/** Light, sky and window colours for day and night. The planet keeps its own colours. */
const THEMES = {
  day: { hemiSky: 0xfff6e8, hemiGround: 0x7a9a6a, hemi: 1.45, sun: 0xfff1d6, sunI: 2.3, glow: 0xffffff, glowO: 0.18, window: 0xcfe3ec, cloud: 0xffffff, cloudO: 0.95, stars: false },
  evening: { hemiSky: 0xffc7a3, hemiGround: 0x5a4060, hemi: 1.3, sun: 0xff9f66, sunI: 1.9, glow: 0xff9a70, glowO: 0.12, window: 0xffcf66, cloud: 0xffc2a8, cloudO: 0.85, stars: false },
  night: { hemiSky: 0xa4b4e6, hemiGround: 0x2a2a52, hemi: 1.25, sun: 0xc8d4ff, sunI: 1.5, glow: 0x9aa8ff, glowO: 0.1, window: 0xffcf66, cloud: 0x9aa3c7, cloudO: 0.55, stars: true },
} as const;

interface KeyboardWorld3DProps {
  stations: WorldStation[];
  selected: number;
  theme: WorldTheme;
  reducedMotion: boolean;
  onSelect: (index: number) => void;
  onDepart?: () => void;
  onArrive?: () => void;
  /** Called when WebGL cannot start, so the page can show the 2D map instead. */
  onUnsupported?: () => void;
}

const TRACK_R = 1.03;
const TRACK_SAMPLES = 300;
const CAMERA_DIST = 3.7;
const LOCKED_ROOF = '#64748b';

const v3 = (p: Vec3, r = 1) => new THREE.Vector3(p[0] * r, p[1] * r, p[2] * r);

/** Height of the ground at a point on the unit sphere: gentle low-poly hills. */
function terrainHeight(x: number, y: number, z: number) {
  return (
    0.045 * Math.sin(3.1 * x + 1.3) * Math.sin(2.7 * y + 0.4) * Math.sin(3.3 * z + 2.1) +
    0.025 * Math.sin(7.3 * x + 2.2) * Math.sin(6.1 * z + 0.7) +
    0.015 * Math.sin(11.0 * y + 1.7)
  );
}

/** Orientation for an object standing on the sphere at `up`, facing along `forward`. */
function basisQuaternion(up: THREE.Vector3, forward: THREE.Vector3) {
  const side = new THREE.Vector3().crossVectors(up, forward).normalize();
  const fwd = new THREE.Vector3().crossVectors(side, up).normalize();
  const m = new THREE.Matrix4().makeBasis(side, up, fwd);
  return new THREE.Quaternion().setFromRotationMatrix(m);
}

export const KeyboardWorld3D: React.FC<KeyboardWorld3DProps> = ({
  stations,
  selected,
  theme,
  reducedMotion,
  onSelect,
  onDepart,
  onArrive,
  onUnsupported,
}) => {
  const hostRef = useRef<HTMLDivElement>(null);
  const labelRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Live values the render loop reads without restarting the scene
  const live = useRef({ selected, theme, reducedMotion, onSelect, onDepart, onArrive, onUnsupported });
  live.current = { selected, theme, reducedMotion, onSelect, onDepart, onArrive, onUnsupported };
  const api = useRef<{ travelTo: (i: number) => void; recolor: (s: WorldStation[]) => void; setTheme: (t: WorldTheme) => void } | null>(null);

  const n = stations.length;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch {
      live.current.onUnsupported?.();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    host.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.rotateSpeed = 0.55;
    controls.minDistance = 2.1;
    controls.maxDistance = 5.5;
    controls.zoomSpeed = 0.6;

    // ── Light and sky ────────────────────────────────────────────
    const hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, 1);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xffffff, 1);
    scene.add(sun);
    // The sun rides with the camera so the side being looked at is always lit
    camera.add(sun);
    sun.position.set(2.5, 2.2, 1.5);
    scene.add(camera);

    const rand = seededRandom(1984);
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(600 * 3);
    for (let i = 0; i < 600; i++) {
      const d = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(18 + rand() * 6);
      starPos.set([d.x, d.y, d.z], i * 3);
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfff4e0, size: 0.06, sizeAttenuation: true }));
    scene.add(stars);

    const glowMat = new THREE.MeshBasicMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false });
    const glow = new THREE.Mesh(new THREE.SphereGeometry(1.16, 48, 32), glowMat);
    scene.add(glow);

    // ── Railway curve ────────────────────────────────────────────
    const trackDirs: THREE.Vector3[] = [];
    for (let i = 0; i < TRACK_SAMPLES; i++) trackDirs.push(v3(trackPoint(i / TRACK_SAMPLES)));
    const curve = new THREE.CatmullRomCurve3(trackDirs.map(d => d.clone().multiplyScalar(TRACK_R)), true);
    const pointAt = (t: number) => curve.getPoint(((t % 1) + 1) % 1);
    const tangentAt = (t: number) => curve.getTangent(((t % 1) + 1) % 1);

    const nearTrack = (dir: THREE.Vector3, limit: number) => {
      for (const d of trackDirs) if (d.dot(dir) > Math.cos(limit)) return true;
      return false;
    };

    // ── Planet: low-poly sphere with hills, lakes and flattened ground along the track ──
    const planetGeo = new THREE.IcosahedronGeometry(1, 4);
    const pos = planetGeo.getAttribute('position') as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const WATER = -0.012;
    const dir = new THREE.Vector3();
    const heights = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) {
      dir.fromBufferAttribute(pos, i).normalize();
      let h = terrainHeight(dir.x, dir.y, dir.z);
      if (nearTrack(dir, 0.07)) h = Math.max(h, 0.0) * 0.25 + 0.01;
      h = Math.max(h, WATER);
      heights[i] = h;
      pos.setXYZ(i, dir.x * (1 + h), dir.y * (1 + h), dir.z * (1 + h));
    }
    const c = new THREE.Color();
    const palette = {
      water: new THREE.Color('#4fb3d9'),
      sand: new THREE.Color('#ead7a4'),
      grassA: new THREE.Color('#86c95b'),
      grassB: new THREE.Color('#68b24c'),
      rock: new THREE.Color('#a39a8f'),
      snow: new THREE.Color('#f5f1e8'),
    };
    for (let f = 0; f < pos.count; f += 3) {
      const h = (heights[f] + heights[f + 1] + heights[f + 2]) / 3;
      if (h <= WATER + 0.001) c.copy(palette.water);
      else if (h < -0.003) c.copy(palette.sand);
      else if (h < 0.035) c.copy(rand() > 0.5 ? palette.grassA : palette.grassB);
      else if (h < 0.055) c.copy(palette.rock);
      else c.copy(palette.snow);
      for (let k = 0; k < 3; k++) colors.set([c.r, c.g, c.b], (f + k) * 3);
    }
    planetGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    planetGeo.computeVertexNormals();
    const planet = new THREE.Mesh(planetGeo, new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.9 }));
    scene.add(planet);

    // ── Rails and sleepers ───────────────────────────────────────
    const railMat = new THREE.MeshStandardMaterial({ color: 0x5b4636, roughness: 0.6, metalness: 0.3 });
    for (const offset of [-0.012, 0.012]) {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < TRACK_SAMPLES; i++) {
        const t = i / TRACK_SAMPLES;
        const p = pointAt(t);
        const side = new THREE.Vector3().crossVectors(p.clone().normalize(), tangentAt(t)).normalize();
        pts.push(p.add(side.multiplyScalar(offset)).multiplyScalar(1.003));
      }
      const railCurve = new THREE.CatmullRomCurve3(pts, true);
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(railCurve, 600, 0.0032, 5, true), railMat));
    }
    const TIES = 360;
    const ties = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.042, 0.005, 0.011),
      new THREE.MeshStandardMaterial({ color: 0x8a5a3b, roughness: 0.95 }),
      TIES,
    );
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < TIES; i++) {
      const t = i / TIES;
      const p = pointAt(t);
      m4.compose(p, basisQuaternion(p.clone().normalize(), tangentAt(t)), new THREE.Vector3(1, 1, 1));
      ties.setMatrixAt(i, m4);
    }
    scene.add(ties);

    // ── Stations ─────────────────────────────────────────────────
    const stationDirs: THREE.Vector3[] = [];
    const roofMats: THREE.MeshStandardMaterial[] = [];
    const hitMeshes: THREE.Object3D[] = [];
    const houseGeo = new THREE.BoxGeometry(0.06, 0.045, 0.045);
    const roofGeo = new THREE.ConeGeometry(0.052, 0.038, 4);
    roofGeo.rotateY(Math.PI / 4);
    const platformGeo = new THREE.BoxGeometry(0.11, 0.008, 0.06);
    const houseMat = new THREE.MeshStandardMaterial({ color: 0xf3e6cf, roughness: 0.8 });
    const platformMat = new THREE.MeshStandardMaterial({ color: 0xcdbfa8, roughness: 0.9 });
    const windowMat = new THREE.MeshBasicMaterial();
    const windowGeo = new THREE.BoxGeometry(0.014, 0.014, 0.002);

    stations.forEach((s, i) => {
      const t = stationT(i, stations.length);
      const p = pointAt(t);
      const up = p.clone().normalize();
      const tangent = tangentAt(t);
      const side = new THREE.Vector3().crossVectors(up, tangent).normalize();
      const g = new THREE.Group();
      g.position.copy(up.clone().multiplyScalar(1.012).add(side.multiplyScalar(i % 2 === 0 ? 0.055 : -0.055)));
      g.quaternion.copy(basisQuaternion(up, tangent));
      const platform = new THREE.Mesh(platformGeo, platformMat);
      const house = new THREE.Mesh(houseGeo, houseMat);
      house.position.y = 0.026;
      const roofMat = new THREE.MeshStandardMaterial({ color: s.unlocked ? s.color : LOCKED_ROOF, roughness: 0.7, flatShading: true });
      const roof = new THREE.Mesh(roofGeo, roofMat);
      roof.position.y = 0.067;
      roof.scale.set(1.25, 1, 1);
      const win = new THREE.Mesh(windowGeo, windowMat);
      win.position.set(0, 0.026, i % 2 === 0 ? -0.0235 : 0.0235);
      g.add(platform, house, roof, win);
      g.traverse(o => { o.userData.station = i; });
      hitMeshes.push(g);
      roofMats.push(roofMat);
      stationDirs.push(up);
      scene.add(g);
    });

    // Pulsing ring that marks the selected station
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.075, 0.09, 32),
      new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }),
    );
    scene.add(ring);
    const placeRing = (i: number) => {
      const up = stationDirs[i];
      if (!up) return;
      ring.position.copy(hitMeshes[i].position).add(up.clone().multiplyScalar(0.006));
      ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), up);
    };

    // ── Trees, rocks and clouds ──────────────────────────────────
    const TREES = 320;
    const trees = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.022, 0.065, 6).translate(0, 0.032, 0),
      new THREE.MeshStandardMaterial({ roughness: 0.85, flatShading: true }),
      TREES,
    );
    const treeColors = [new THREE.Color('#2f8f4e'), new THREE.Color('#3fa45b'), new THREE.Color('#25734a'), new THREE.Color('#5aa83e')];
    let placed = 0;
    for (let tries = 0; placed < TREES && tries < 6000; tries++) {
      const d = new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize();
      const h = terrainHeight(d.x, d.y, d.z);
      if (h < -0.005 || h > 0.05 || nearTrack(d, 0.11)) continue;
      const s = 0.7 + rand() * 0.8;
      m4.compose(
        d.clone().multiplyScalar(1 + h - 0.002),
        new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d),
        new THREE.Vector3(s, s, s),
      );
      trees.setMatrixAt(placed, m4);
      trees.setColorAt(placed, treeColors[Math.floor(rand() * treeColors.length)]);
      placed++;
    }
    trees.count = placed;
    scene.add(trees);

    const ROCKS = 50;
    const rocks = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(0.018, 0),
      new THREE.MeshStandardMaterial({ color: 0x9c948a, roughness: 1, flatShading: true }),
      ROCKS,
    );
    for (let i = 0; i < ROCKS; i++) {
      const d = new THREE.Vector3(rand() * 2 - 1, rand() * 2 - 1, rand() * 2 - 1).normalize();
      const s = 0.5 + rand() * 1.2;
      m4.compose(d.clone().multiplyScalar(1 + Math.max(terrainHeight(d.x, d.y, d.z), WATER)), new THREE.Quaternion(), new THREE.Vector3(s, s * 0.7, s));
      rocks.setMatrixAt(i, m4);
    }
    scene.add(rocks);

    const clouds = new THREE.Group();
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, transparent: true, opacity: 0.92 });
    const puffGeo = new THREE.IcosahedronGeometry(0.05, 0);
    for (let i = 0; i < 9; i++) {
      const cg = new THREE.Group();
      for (let k = 0; k < 3; k++) {
        const puff = new THREE.Mesh(puffGeo, cloudMat);
        puff.position.set((k - 1) * 0.055, rand() * 0.02, rand() * 0.02);
        puff.scale.setScalar(0.8 + rand() * 0.6);
        cg.add(puff);
      }
      const d = new THREE.Vector3(rand() * 2 - 1, (rand() * 2 - 1) * 0.8, rand() * 2 - 1).normalize();
      cg.position.copy(d.multiplyScalar(1.24 + rand() * 0.1));
      cg.lookAt(0, 0, 0);
      clouds.add(cg);
    }
    scene.add(clouds);

    // ── Train: engine plus one carriage ──────────────────────────
    const makeCar = (body: number, isEngine: boolean) => {
      const g = new THREE.Group();
      const mat = new THREE.MeshStandardMaterial({ color: body, roughness: 0.55, flatShading: true });
      const dark = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.008, 0.07), dark);
      base.position.y = 0.008;
      g.add(base);
      if (isEngine) {
        const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.045, 10), mat);
        boiler.rotation.x = Math.PI / 2;
        boiler.position.set(0, 0.025, 0.01);
        const cab = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.034, 0.024), mat);
        cab.position.set(0, 0.03, -0.022);
        const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.005, 0.028), dark);
        cabRoof.position.set(0, 0.049, -0.022);
        const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.016, 8), dark);
        chimney.position.set(0, 0.044, 0.024);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.0045, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff3b0 }));
        lamp.position.set(0, 0.026, 0.034);
        g.add(boiler, cab, cabRoof, chimney, lamp);
      } else {
        const box = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.03, 0.062), mat);
        box.position.y = 0.027;
        const roof = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.005, 0.066), dark);
        roof.position.y = 0.044;
        const windows = new THREE.Mesh(new THREE.BoxGeometry(0.0335, 0.01, 0.046), new THREE.MeshBasicMaterial({ color: 0xffe08a }));
        windows.position.y = 0.031;
        g.add(box, roof, windows);
      }
      scene.add(g);
      return g;
    };
    const engine = makeCar(0xf59e0b, true);
    const carriage = makeCar(0x14b8a6, false);
    const CAR_GAP = 0.0135;

    const steam: { mesh: THREE.Mesh; life: number; dir: THREE.Vector3 }[] = [];
    const steamGeo = new THREE.IcosahedronGeometry(0.012, 0);
    for (let i = 0; i < 10; i++) {
      const mesh = new THREE.Mesh(steamGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, flatShading: true, depthWrite: false }));
      mesh.visible = false;
      scene.add(mesh);
      steam.push({ mesh, life: 0, dir: new THREE.Vector3() });
    }
    let steamTimer = 0;

    const state = { t: stationT(live.current.selected, stations.length), riding: false, current: live.current.selected };
    const placeCar = (car: THREE.Group, t: number) => {
      const p = pointAt(t);
      car.position.copy(p);
      car.quaternion.copy(basisQuaternion(p.clone().normalize(), tangentAt(t)));
    };
    const placeTrain = () => {
      placeCar(engine, state.t);
      placeCar(carriage, state.t - CAR_GAP);
    };

    // ── Camera ───────────────────────────────────────────────────
    // View each station from a little "south" of straight overhead, so buildings show their sides
    const viewDirFor = (up: THREE.Vector3) => up.clone().add(new THREE.Vector3(0, -0.35, 0)).normalize();
    camera.position.copy(viewDirFor(stationDirs[state.current] ?? new THREE.Vector3(0, 0, 1)).multiplyScalar(CAMERA_DIST));
    controls.update();
    placeTrain();
    placeRing(state.current);

    let tween: gsap.core.Tween | null = null;
    const travelTo = (i: number) => {
      if (i === state.current && !state.riding) return;
      tween?.kill();
      const from = state.t;
      const to = shortestTarget(from, stationT(i, stations.length));
      const distance = Math.abs(to - from);
      state.current = i;
      placeRing(i);
      const startCam = camera.position.clone();
      const camDist = startCam.length();
      const endDir = viewDirFor(stationDirs[i]);
      if (live.current.reducedMotion || distance < 1e-6) {
        state.t = to;
        placeTrain();
        camera.position.copy(endDir.multiplyScalar(camDist));
        live.current.onArrive?.();
        return;
      }
      state.riding = true;
      controls.enabled = false;
      live.current.onDepart?.();
      const startDir = startCam.clone().normalize();
      const anim = { k: 0 };
      tween = gsap.to(anim, {
        k: 1,
        duration: Math.min(4, 1.2 + distance * 7),
        ease: 'power2.inOut',
        onUpdate: () => {
          state.t = from + (to - from) * anim.k;
          placeTrain();
          // Follow the train, then settle on the station view
          const trainDir = viewDirFor(pointAt(state.t).normalize());
          const settle = Math.max(0, (anim.k - 0.75) / 0.25);
          const follow = trainDir.lerp(endDir, settle).normalize();
          const lead = Math.min(1, anim.k * 4);
          camera.position.copy(startDir.clone().lerp(follow, lead).normalize().multiplyScalar(camDist));
        },
        onComplete: () => {
          state.riding = false;
          controls.enabled = true;
          live.current.onArrive?.();
        },
      });
    };
    const setTheme = (t: WorldTheme) => {
      const th = THEMES[t];
      hemi.color.set(th.hemiSky);
      hemi.groundColor.set(th.hemiGround);
      hemi.intensity = th.hemi;
      sun.color.set(th.sun);
      sun.intensity = th.sunI;
      glowMat.color.set(th.glow);
      glowMat.opacity = th.glowO;
      windowMat.color.set(th.window);
      cloudMat.color.set(th.cloud);
      cloudMat.opacity = th.cloudO;
      stars.visible = th.stars;
    };
    setTheme(live.current.theme);
    const recolor = (list: WorldStation[]) => {
      list.forEach((s, i) => roofMats[i]?.color.set(s.unlocked ? s.color : LOCKED_ROOF));
    };
    api.current = { travelTo, recolor, setTheme };

    // ── Picking ──────────────────────────────────────────────────
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const pick = (ev: PointerEvent): number | null => {
      const r = renderer.domElement.getBoundingClientRect();
      ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects([planet, ...hitMeshes], true)[0];
      const idx = hit?.object.userData.station;
      return typeof idx === 'number' ? idx : null;
    };
    let downAt: { x: number; y: number } | null = null;
    const onDown = (ev: PointerEvent) => { downAt = { x: ev.clientX, y: ev.clientY }; };
    const onUp = (ev: PointerEvent) => {
      if (!downAt || Math.hypot(ev.clientX - downAt.x, ev.clientY - downAt.y) > 6) return;
      downAt = null;
      const idx = pick(ev);
      if (idx !== null) live.current.onSelect(idx);
    };
    const onMove = (ev: PointerEvent) => {
      if (ev.buttons) return;
      renderer.domElement.style.cursor = pick(ev) !== null ? 'pointer' : 'grab';
    };
    renderer.domElement.addEventListener('pointerdown', onDown);
    renderer.domElement.addEventListener('pointerup', onUp);
    renderer.domElement.addEventListener('pointermove', onMove);

    // ── Size, visibility and the render loop ─────────────────────
    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = w / h;
      // Pull back on narrow screens so the whole planet still fits
      camera.fov = w / h < 0.8 ? 52 : 38;
      // On wide screens the station panel covers the right side: centre the planet in the space left of it
      if (w >= 768) camera.setViewOffset(w, h, 170, 0, w, h);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(host);

    const clock = new THREE.Clock();
    const camDir = new THREE.Vector3();
    const proj = new THREE.Vector3();
    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(clock.getDelta(), 0.05);
      if (!visible) return;
      const motion = !live.current.reducedMotion;
      if (motion) clouds.rotation.y += dt * 0.02;

      // Steam while the train is moving
      if (state.riding && motion) {
        steamTimer -= dt;
        if (steamTimer <= 0) {
          steamTimer = 0.12;
          const free = steam.find(s => s.life <= 0);
          if (free) {
            const up = engine.position.clone().normalize();
            free.life = 1;
            free.dir.copy(up);
            free.mesh.position.copy(engine.localToWorld(new THREE.Vector3(0, 0.055, 0.024)));
            free.mesh.visible = true;
          }
        }
      }
      for (const s of steam) {
        if (s.life <= 0) continue;
        s.life -= dt * 0.9;
        s.mesh.position.addScaledVector(s.dir, dt * 0.05);
        s.mesh.scale.setScalar(1 + (1 - s.life) * 2.2);
        (s.mesh.material as THREE.MeshStandardMaterial).opacity = Math.max(0, s.life) * 0.85;
        if (s.life <= 0) s.mesh.visible = false;
      }

      controls.update();
      renderer.render(scene, camera);

      // Station labels follow their buildings; hide the ones on the far side
      camDir.copy(camera.position).normalize();
      const w = host.clientWidth;
      const h = host.clientHeight;
      for (let i = 0; i < hitMeshes.length; i++) {
        const el = labelRefs.current[i];
        if (!el) continue;
        const facing = stationDirs[i].dot(camDir);
        if (facing < 0.5) {
          el.style.visibility = 'hidden';
          continue;
        }
        proj.copy(hitMeshes[i].position).addScaledVector(stationDirs[i], 0.11).project(camera);
        el.style.visibility = 'visible';
        el.style.opacity = String(Math.min(1, (facing - 0.5) * 5));
        el.style.transform = `translate(-50%, -100%) translate(${((proj.x + 1) / 2) * w}px, ${((1 - proj.y) / 2) * h}px)`;
      }
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      tween?.kill();
      ro.disconnect();
      io.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('pointerup', onUp);
      renderer.domElement.removeEventListener('pointermove', onMove);
      controls.dispose();
      scene.traverse(o => {
        const mesh = o as THREE.Mesh;
        mesh.geometry?.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach(x => x.dispose());
        else mat?.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
      api.current = null;
    };
    // The scene is built once per station count; selection and colours update through `api`
  }, [n]);

  useEffect(() => { api.current?.travelTo(selected); }, [selected]);
  useEffect(() => { api.current?.recolor(stations); }, [stations]);
  useEffect(() => { api.current?.setTheme(theme); }, [theme]);

  return (
    <div ref={hostRef} className="absolute inset-0 overflow-hidden" style={{ cursor: 'grab' }}>
      {stations.map((s, i) => (
        <button
          key={s.id}
          ref={el => { labelRefs.current[i] = el; }}
          type="button"
          onClick={() => onSelect(i)}
          aria-label={s.label}
          aria-current={i === selected ? 'true' : undefined}
          className={`absolute left-0 top-0 flex items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium shadow-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
            i === selected
              ? 'bg-amber-400 text-slate-950'
              : s.unlocked
              ? 'bg-white/90 text-slate-800 hover:bg-white dark:bg-slate-950/80 dark:text-slate-100 dark:hover:bg-slate-900'
              : 'bg-white/70 text-slate-500 hover:bg-white/90 dark:bg-slate-950/60 dark:text-slate-400 dark:hover:bg-slate-900'
          }`}
          style={{ visibility: 'hidden', willChange: 'transform' }}
        >
          {s.unlocked
            ? <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.color }} />
            : <Lock aria-hidden="true" className="h-3 w-3 shrink-0" strokeWidth={1.75} />}
          {s.label}
        </button>
      ))}
    </div>
  );
};

