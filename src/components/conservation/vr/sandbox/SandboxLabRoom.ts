/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — Full Realistic Chemistry Laboratory Room (Sandbox)
 * ═══════════════════════════════════════════════════════════════════
 *  Realistic PBR chemistry laboratory featuring:
 *   - Front-center Main Full Experiment Desk
 *   - 3 Left Separated Chemical Tables with Partitions
 *     (Solvents & Indicators · Acids & Bases · Gas Soluble & Oxidizers)
 *   - 3 Right Separated Chemical Tables with Partitions
 *     (Metal Salt Solutions · Soluble Salts & Halides · Metals & Solids)
 *   - Rear Lab Station (with stainless steel sink & gooseneck tap)
 *   - 2 Partitioned Student Experiment Bays with lab stools
 *   - Interactive 3D Whiteboard on the front wall (mouse + mobile touch)
 *   - Wall Zone Stickers, Table Nameplates & Switchable Lab Lights
 * ═══════════════════════════════════════════════════════════════════
 */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import {
  addMesh,
  addPoster,
  canvasTexture,
  clockFaceTexture,
  contactShadow,
  exitSignTexture,
  firstAidTexture,
  floorTexture,
  glassMaterial,
  graniteTexture,
  plasterTexture,
  skyTexture,
  tileMaterial,
  woodTexture,
} from '../LabVisuals';
import { CATEGORY_META, PERIODIC_ELEMENTS, PERIODIC_ELEMENT_MAP } from './periodicElementsData';

export const SANDBOX_ROOM = {
  halfW: 5.0,
  backZ: -3.4,
  frontZ: 5.6,
  height: 3.15,
};

export interface LabBenchDef {
  id: string;
  label: string;
  shortLabel: string;
  cx: number;
  cz: number;
  width: number;
  depth: number;
  topY: number;
  usableMinX: number;
  usableMaxX: number;
  usableMinZ: number;
  usableMaxZ: number;
  colMinX: number;
  colMaxX: number;
  colMinZ: number;
  colMaxZ: number;
}

export const SANDBOX_BENCHES: LabBenchDef[] = [
  {
    id: 'main',
    label: 'Main Experiment Desk',
    shortLabel: 'MAIN EXPERIMENT DESK',
    cx: 0,
    cz: -0.35,
    width: 2.8,
    depth: 1.15,
    topY: 0.89,
    usableMinX: -1.24,
    usableMaxX: 1.12,
    usableMinZ: -0.82,
    usableMaxZ: 0.12,
    colMinX: -1.44,
    colMaxX: 1.44,
    colMinZ: -0.96,
    colMaxZ: 0.26,
  },
  // ── Left Separated Chemical Tables ────────────────────────────────
  {
    id: 'left-solvents',
    label: 'Solvents & Indicators Table',
    shortLabel: 'SOLVENTS & INDICATORS',
    cx: -3.35,
    cz: -1.65,
    width: 1.15,
    depth: 1.35,
    topY: 0.89,
    usableMinX: -3.82,
    usableMaxX: -2.88,
    usableMinZ: -2.22,
    usableMaxZ: -1.08,
    colMinX: -3.96,
    colMaxX: -2.74,
    colMinZ: -2.36,
    colMaxZ: -0.94,
  },
  {
    id: 'left-acids-bases',
    label: 'Acids & Bases Table',
    shortLabel: 'ACIDS & BASES',
    cx: -3.35,
    cz: -0.05,
    width: 1.15,
    depth: 1.35,
    topY: 0.89,
    usableMinX: -3.82,
    usableMaxX: -2.88,
    usableMinZ: -0.62,
    usableMaxZ: 0.52,
    colMinX: -3.96,
    colMaxX: -2.74,
    colMinZ: -0.76,
    colMaxZ: 0.66,
  },
  {
    id: 'left-gas-oxidizers',
    label: 'Gas Soluble & Oxidizers Table',
    shortLabel: 'GAS SOLUBLE & OXIDIZERS',
    cx: -3.35,
    cz: 1.55,
    width: 1.15,
    depth: 1.35,
    topY: 0.89,
    usableMinX: -3.82,
    usableMaxX: -2.88,
    usableMinZ: 0.98,
    usableMaxZ: 2.12,
    colMinX: -3.96,
    colMaxX: -2.74,
    colMinZ: 0.84,
    colMaxZ: 2.26,
  },
  // ── Right Separated Chemical Tables ───────────────────────────────
  {
    id: 'right-salts',
    label: 'Metal Salt Solutions Table',
    shortLabel: 'METAL SALT SOLUTIONS',
    cx: 3.35,
    cz: -1.65,
    width: 1.15,
    depth: 1.35,
    topY: 0.89,
    usableMinX: 2.88,
    usableMaxX: 3.82,
    usableMinZ: -2.22,
    usableMaxZ: -1.08,
    colMinX: 2.74,
    colMaxX: 3.96,
    colMinZ: -2.36,
    colMaxZ: -0.94,
  },
  {
    id: 'right-soluble',
    label: 'Soluble Salts & Halides Table',
    shortLabel: 'SOLUBLE SALTS & HALIDES',
    cx: 3.35,
    cz: -0.05,
    width: 1.15,
    depth: 1.35,
    topY: 0.89,
    usableMinX: 2.88,
    usableMaxX: 3.82,
    usableMinZ: -0.62,
    usableMaxZ: 0.52,
    colMinX: 2.74,
    colMaxX: 3.96,
    colMinZ: -0.76,
    colMaxZ: 0.66,
  },
  {
    id: 'right-metals',
    label: 'Metals & Solid Reagents Table',
    shortLabel: 'METALS & SOLID REAGENTS',
    cx: 3.35,
    cz: 1.55,
    width: 1.15,
    depth: 1.35,
    topY: 0.89,
    usableMinX: 2.88,
    usableMaxX: 3.82,
    usableMinZ: 0.98,
    usableMaxZ: 2.12,
    colMinX: 2.74,
    colMaxX: 3.96,
    colMinZ: 0.84,
    colMaxZ: 2.26,
  },
  // ── Rear Station & Partitioned Student Bays ───────────────────────
  {
    id: 'back',
    label: 'Rear Sink & Prep Bench',
    shortLabel: 'PREP & WASH STATION',
    cx: 0,
    cz: -2.65,
    width: 4.2,
    depth: 0.9,
    topY: 0.89,
    usableMinX: -0.92,
    usableMaxX: 1.95,
    usableMinZ: -3.0,
    usableMaxZ: -2.28,
    colMinX: -2.14,
    colMaxX: 2.14,
    colMinZ: -3.14,
    colMaxZ: -2.14,
  },
  {
    id: 'front-left',
    label: 'Student Bay 1',
    shortLabel: 'STUDENT BAY 1',
    cx: -2.3,
    cz: 3.45,
    width: 1.95,
    depth: 1.0,
    topY: 0.89,
    usableMinX: -3.16,
    usableMaxX: -1.44,
    usableMinZ: 3.05,
    usableMaxZ: 3.85,
    colMinX: -3.3,
    colMaxX: -1.24,
    colMinZ: 2.9,
    colMaxZ: 4.0,
  },
  {
    id: 'front-right',
    label: 'Student Bay 2',
    shortLabel: 'STUDENT BAY 2',
    cx: 2.3,
    cz: 3.45,
    width: 1.95,
    depth: 1.0,
    topY: 0.89,
    usableMinX: 1.44,
    usableMaxX: 3.16,
    usableMinZ: 3.05,
    usableMaxZ: 3.85,
    colMinX: 1.24,
    colMaxX: 3.3,
    colMinZ: 2.9,
    colMaxZ: 4.0,
  },
];

interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

const ROOM_COLLIDERS: ColliderBox[] = [
  ...SANDBOX_BENCHES.map((b) => ({
    minX: b.colMinX,
    maxX: b.colMaxX,
    minZ: b.colMinZ,
    maxZ: b.colMaxZ,
  })),
  // Partition dividers between Left tables (keep solid so player walks cleanly through aisles)
  { minX: -4.0, maxX: -2.68, minZ: -0.94, maxZ: -0.76 },
  { minX: -4.0, maxX: -2.68, minZ: 0.66, maxZ: 0.84 },
  // Partition dividers between Right tables
  { minX: 2.68, maxX: 4.0, minZ: -0.94, maxZ: -0.76 },
  { minX: 2.68, maxX: 4.0, minZ: 0.66, maxZ: 0.84 },
  // Student bay side partitions
  { minX: -1.32, maxX: -1.16, minZ: 2.86, maxZ: 4.02 },
  { minX: 1.16, maxX: 1.32, minZ: 2.86, maxZ: 4.02 },
  // Fume hood (back-left corner)
  { minX: -4.62, maxX: -3.05, minZ: -3.35, maxZ: -2.18 },
  // Glass storage cabinet (back-right corner)
  { minX: 3.05, maxX: 4.62, minZ: -3.35, maxZ: -2.38 },
];

/** Clamps player position inside room walls and pushes smoothly outside benches/partitions. */
export function clampPlayerPosition(x: number, z: number, radius = 0.32): { x: number; z: number } {
  let px = THREE.MathUtils.clamp(x, -SANDBOX_ROOM.halfW + radius + 0.1, SANDBOX_ROOM.halfW - radius - 0.1);
  let pz = THREE.MathUtils.clamp(z, SANDBOX_ROOM.backZ + radius + 0.1, SANDBOX_ROOM.frontZ - radius - 0.1);

  for (let pass = 0; pass < 2; pass++) {
    for (const box of ROOM_COLLIDERS) {
      const minX = box.minX - radius;
      const maxX = box.maxX + radius;
      const minZ = box.minZ - radius;
      const maxZ = box.maxZ + radius;
      if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
        const dLeft = px - minX;
        const dRight = maxX - px;
        const dBack = pz - minZ;
        const dFront = maxZ - pz;
        const m = Math.min(dLeft, dRight, dBack, dFront);
        if (m === dLeft) px = minX;
        else if (m === dRight) px = maxX;
        else if (m === dBack) pz = minZ;
        else pz = maxZ;
      }
    }
  }
  return { x: px, z: pz };
}

/** Finds the bench containing (x, z), or the nearest bench if over an aisle. */
export function findBenchForDrop(x: number, z: number): LabBenchDef {
  for (const b of SANDBOX_BENCHES) {
    if (x >= b.colMinX && x <= b.colMaxX && z >= b.colMinZ && z <= b.colMaxZ) {
      return b;
    }
  }
  return findNearestBenchToPoint(x, z);
}

/** Returns the closest bench to any world (x, z) point. */
export function findNearestBenchToPoint(x: number, z: number): LabBenchDef {
  let best = SANDBOX_BENCHES[0];
  let bestDistSq = Infinity;
  for (const b of SANDBOX_BENCHES) {
    const cx = THREE.MathUtils.clamp(x, b.usableMinX, b.usableMaxX);
    const cz = THREE.MathUtils.clamp(z, b.usableMinZ, b.usableMaxZ);
    const dSq = (x - cx) * (x - cx) + (z - cz) * (z - cz);
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      best = b;
    }
  }
  return best;
}

/* ─────────────────────────── LIGHTING RIG ─────────────────────────── */

export interface SandboxLightingRig {
  setLightsEnabled: (enabled: boolean) => void;
  isLightsEnabled: () => boolean;
  registerPanelMaterial: (mat: THREE.MeshStandardMaterial) => void;
  registerSwitchMesh: (rocker: THREE.Mesh, ledMat: THREE.MeshBasicMaterial) => void;
}

export function setupSandboxLighting(scene: THREE.Scene): SandboxLightingRig {
  RectAreaLightUniformsLib.init();

  const hemi = new THREE.HemisphereLight(0xfff7ec, 0x5c4f41, 0.48);
  scene.add(hemi);

  // Window daylight entering through the left windows
  const sun = new THREE.DirectionalLight(0xfff1d8, 2.65);
  sun.position.set(-6.0, 4.3, 0.4);
  sun.target.position.set(0.2, 0.9, 0.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 16;
  sun.shadow.camera.left = -5.6;
  sun.shadow.camera.right = 5.6;
  sun.shadow.camera.top = 5.4;
  sun.shadow.camera.bottom = -5.4;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 3.0;
  scene.add(sun, sun.target);

  const overhead = new THREE.DirectionalLight(0xf3f7ff, 0.58);
  overhead.position.set(0.6, 4.5, 2.6);
  overhead.target.position.set(0, 0.9, 0.4);
  scene.add(overhead, overhead.target);

  const fill = new THREE.DirectionalLight(0xdce9ff, 0.34);
  fill.position.set(4.5, 2.5, 2.4);
  scene.add(fill);

  const areaLights: THREE.RectAreaLight[] = [];
  const panelCoords: Array<[number, number]> = [
    [-2.2, -1.2],
    [2.2, -1.2],
    [0, -0.35],
    [-2.2, 2.2],
    [2.2, 2.2],
    [0, 3.6],
  ];
  for (const [px, pz] of panelCoords) {
    const panel = new THREE.RectAreaLight(0xfff6ea, 3.2, 1.25, 0.34);
    panel.position.set(px, SANDBOX_ROOM.height - 0.04, pz);
    panel.lookAt(px, 0.85, pz);
    scene.add(panel);
    areaLights.push(panel);
  }

  const panelMaterials: THREE.MeshStandardMaterial[] = [];
  let switchRocker: THREE.Mesh | null = null;
  let switchLedMat: THREE.MeshBasicMaterial | null = null;
  let lightsOn = true;

  const applyState = () => {
    for (const l of areaLights) l.intensity = lightsOn ? 3.2 : 0;
    for (const m of panelMaterials) {
      m.emissiveIntensity = lightsOn ? 1.5 : 0.02;
      m.color.setHex(lightsOn ? 0xffffff : 0x5d646e);
    }
    overhead.intensity = lightsOn ? 0.58 : 0.06;
    fill.intensity = lightsOn ? 0.34 : 0.08;
    hemi.intensity = lightsOn ? 0.48 : 0.16;
    sun.intensity = lightsOn ? 2.65 : 0.85;
    sun.color.setHex(lightsOn ? 0xfff1d8 : 0xb8cff0);
    scene.environmentIntensity = lightsOn ? 0.85 : 0.35;
    if (switchRocker) switchRocker.rotation.x = lightsOn ? -0.24 : 0.24;
    if (switchLedMat) switchLedMat.color.setHex(lightsOn ? 0x22c55e : 0xf59e0b);
  };

  return {
    setLightsEnabled(enabled: boolean) {
      lightsOn = enabled;
      applyState();
    },
    isLightsEnabled() {
      return lightsOn;
    },
    registerPanelMaterial(mat: THREE.MeshStandardMaterial) {
      panelMaterials.push(mat);
      applyState();
    },
    registerSwitchMesh(rocker: THREE.Mesh, ledMat: THREE.MeshBasicMaterial) {
      switchRocker = rocker;
      switchLedMat = ledMat;
      applyState();
    },
  };
}

/* ─────────────────────────── SHELL & CEILING ─────────────────────────── */

function addWall(
  scene: THREE.Object3D,
  mat: THREE.Material,
  width: number,
  height: number,
  x: number,
  y: number,
  z: number,
  rotY: number
): void {
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  wall.position.set(x, y, z);
  wall.rotation.y = rotY;
  wall.receiveShadow = true;
  scene.add(wall);
}

function buildShell(scene: THREE.Object3D): void {
  const { halfW, backZ, frontZ, height } = SANDBOX_ROOM;
  const roomW = halfW * 2;
  const roomD = frontZ - backZ;
  const centerZ = (backZ + frontZ) / 2;

  const floorTex = floorTexture();
  floorTex.repeat.set(4.0, 3.6);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.32, metalness: 0.02, envMapIntensity: 0.65 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, centerZ);
  floor.receiveShadow = true;
  scene.add(floor);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    new THREE.MeshStandardMaterial({ color: 0xf4f1ea, roughness: 0.92, envMapIntensity: 0.2 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, height, centerZ);
  scene.add(ceiling);

  const plaster = plasterTexture();
  plaster.repeat.set(4, 2);
  const wallMat = new THREE.MeshStandardMaterial({ map: plaster, color: 0xe9e1d3, roughness: 0.92, metalness: 0, envMapIntensity: 0.2 });
  addWall(scene, wallMat, roomW, height, 0, height / 2, backZ, 0);
  addWall(scene, wallMat, roomD, height, -halfW, height / 2, centerZ, Math.PI / 2);
  addWall(scene, wallMat, roomD, height, halfW, height / 2, centerZ, -Math.PI / 2);
  addWall(scene, wallMat, roomW, height, 0, height / 2, frontZ, Math.PI);

  const tileH = 1.56;
  addMesh(scene, new THREE.PlaneGeometry(roomW, tileH), tileMaterial(roomW / 0.34, tileH / 0.34), 0, tileH / 2, backZ + 0.008, false, true);
  const leftTiles = addMesh(scene, new THREE.PlaneGeometry(roomD, tileH), tileMaterial(roomD / 0.34, tileH / 0.34), -halfW + 0.008, tileH / 2, centerZ, false, true);
  leftTiles.rotation.y = Math.PI / 2;
  const rightTiles = addMesh(scene, new THREE.PlaneGeometry(roomD, tileH), tileMaterial(roomD / 0.34, tileH / 0.34), halfW - 0.008, tileH / 2, centerZ, false, true);
  rightTiles.rotation.y = -Math.PI / 2;
  const frontTiles = addMesh(scene, new THREE.PlaneGeometry(roomW, tileH), tileMaterial(roomW / 0.34, tileH / 0.34), 0, tileH / 2, frontZ - 0.008, false, true);
  frontTiles.rotation.y = Math.PI;

  const railMat = new THREE.MeshStandardMaterial({ map: woodTexture(), color: 0xb69571, roughness: 0.48, envMapIntensity: 0.35 });
  addMesh(scene, new RoundedBoxGeometry(roomW, 0.032, 0.028, 2, 0.006), railMat, 0, 1.566, backZ + 0.018, false, true);
  addMesh(scene, new RoundedBoxGeometry(0.028, 0.032, roomD, 2, 0.006), railMat, -halfW + 0.018, 1.566, centerZ, false, true);
  addMesh(scene, new RoundedBoxGeometry(0.028, 0.032, roomD, 2, 0.006), railMat, halfW - 0.018, 1.566, centerZ, false, true);
  addMesh(scene, new RoundedBoxGeometry(roomW, 0.032, 0.028, 2, 0.006), railMat, 0, 1.566, frontZ - 0.018, false, true);

  const skirtMat = new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.72 });
  addMesh(scene, new THREE.BoxGeometry(roomW, 0.09, 0.024), skirtMat, 0, 0.045, backZ + 0.014, false, true);
  addMesh(scene, new THREE.BoxGeometry(0.024, 0.09, roomD), skirtMat, -halfW + 0.014, 0.045, centerZ, false, true);
  addMesh(scene, new THREE.BoxGeometry(0.024, 0.09, roomD), skirtMat, halfW - 0.014, 0.045, centerZ, false, true);
  addMesh(scene, new THREE.BoxGeometry(roomW, 0.09, 0.024), skirtMat, 0, 0.045, frontZ - 0.014, false, true);
}

function buildCeilingPanels(scene: THREE.Object3D, lighting: SandboxLightingRig): void {
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xd0d4d8, roughness: 0.4, metalness: 0.35 });
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff5e4,
    emissiveIntensity: 1.5,
    roughness: 0.25,
  });
  lighting.registerPanelMaterial(lightMat);

  const coords: Array<[number, number]> = [
    [-2.2, -1.2],
    [2.2, -1.2],
    [0, -0.35],
    [-2.2, 2.2],
    [2.2, 2.2],
    [0, 3.6],
  ];
  for (const [x, z] of coords) {
    addMesh(scene, new RoundedBoxGeometry(1.36, 0.02, 0.42, 2, 0.008), frameMat, x, SANDBOX_ROOM.height - 0.012, z, false, false);
    addMesh(scene, new THREE.BoxGeometry(1.26, 0.008, 0.34), lightMat, x, SANDBOX_ROOM.height - 0.026, z, false, false);
  }
}

function buildWindows(scene: THREE.Object3D): void {
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xdedad2, roughness: 0.42, metalness: 0.15 });
  const sillMat = new THREE.MeshStandardMaterial({ color: 0xc9c3b8, roughness: 0.48 });
  const sky = new THREE.MeshBasicMaterial({ map: skyTexture(), toneMapped: false });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xeaf6ff,
    transparent: true,
    opacity: 0.14,
    roughness: 0.05,
    reflectivity: 0.9,
  });

  const w = 1.48;
  const h = 1.02;
  const d = 0.045;
  const bw = 0.055;

  for (const wz of [-0.85, 2.45]) {
    const win = new THREE.Group();
    win.position.set(-SANDBOX_ROOM.halfW + 0.014, 2.34, wz);
    win.rotation.y = Math.PI / 2;

    const skyPlane = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.05, h - 0.05), sky);
    skyPlane.position.z = 0.004;
    win.add(skyPlane);

    addMesh(win, new THREE.BoxGeometry(w, bw, d), frameMat, 0, h / 2, 0.02, true, true);
    addMesh(win, new THREE.BoxGeometry(w, bw, d), frameMat, 0, -h / 2, 0.02, true, true);
    addMesh(win, new THREE.BoxGeometry(bw, h, d), frameMat, -w / 2, 0, 0.02, true, true);
    addMesh(win, new THREE.BoxGeometry(bw, h, d), frameMat, w / 2, 0, 0.02, true, true);
    addMesh(win, new THREE.BoxGeometry(0.03, h - bw, 0.032), frameMat, 0, 0, 0.024, true, true);
    addMesh(win, new THREE.BoxGeometry(w - bw, 0.028, 0.032), frameMat, 0, 0.08, 0.024, true, true);
    addMesh(win, new RoundedBoxGeometry(w + 0.08, 0.032, 0.14, 2, 0.008), sillMat, 0, -h / 2 - 0.022, 0.06, true, true);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - bw, h - bw), glassMat);
    glass.position.z = 0.032;
    win.add(glass);

    const venetian = new THREE.MeshStandardMaterial({ color: 0xe6e0d4, roughness: 0.65 });
    for (let i = 0; i < 4; i++) {
      const slat = addMesh(win, new THREE.BoxGeometry(w - 0.07, 0.02, 0.004), venetian, 0, h / 2 - 0.06 - i * 0.034, 0.044, false, true);
      slat.rotation.x = 0.3;
    }
    scene.add(win);
  }
}

/* ─────────────────────────── LAB BENCHES, PARTITIONS & NAMEPLATES ─────────────────────────── */

function nameplateTexture(label: string, accent: string): THREE.CanvasTexture {
  return canvasTexture(512, 96, (ctx, w, h) => {
    ctx.fillStyle = '#18202c';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 14, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 31px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, w / 2 + 6, h / 2 + 2);
  });
}

function buildGraniteBench(
  scene: THREE.Object3D,
  bench: LabBenchDef,
  woodMat: THREE.Material,
  woodPanelMat: THREE.Material,
  steelMat: THREE.Material,
  darkMat: THREE.Material,
  topMat: THREE.Material,
  options?: { alongZ?: boolean; reagentRiser?: boolean; hasSink?: boolean; accentColor?: string; mainDesk?: boolean }
): void {
  const { cx, cz, width, depth } = bench;
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);

  addMesh(g, new THREE.BoxGeometry(width - 0.14, 0.075, depth - 0.14), darkMat, 0, 0.0375, 0, false, true);
  addMesh(g, new RoundedBoxGeometry(width - 0.08, 0.76, depth - 0.08, 3, 0.008), woodMat, 0, 0.455, 0);

  if (!options?.alongZ) {
    const numDoors = Math.max(2, Math.round(width / 0.65));
    const doorW = (width - 0.16) / numDoors;
    const faceZ = depth / 2 - 0.032;
    for (let i = 0; i < numDoors; i++) {
      const dx = -((numDoors - 1) / 2) * doorW + i * doorW;
      for (const side of [1, -1]) {
        addMesh(g, new RoundedBoxGeometry(doorW - 0.03, 0.6, 0.02, 3, 0.006), woodMat, dx, 0.42, side * faceZ);
        addMesh(g, new RoundedBoxGeometry(doorW - 0.13, 0.47, 0.014, 3, 0.005), woodPanelMat, dx, 0.42, side * (faceZ + 0.011));
        addMesh(g, new RoundedBoxGeometry(doorW - 0.03, 0.09, 0.02, 2, 0.006), woodMat, dx, 0.775, side * faceZ);
        const pull = addMesh(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.13, 14), steelMat, dx, 0.775, side * (faceZ + 0.034));
        pull.rotation.z = Math.PI / 2;
        addMesh(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.13, 14), steelMat, dx + doorW * 0.34 * side, 0.63, side * (faceZ + 0.034));
      }
    }
  } else {
    const numDoors = Math.max(2, Math.round(depth / 0.62));
    const doorD = (depth - 0.16) / numDoors;
    const faceX = width / 2 - 0.032;
    for (let i = 0; i < numDoors; i++) {
      const dz = -((numDoors - 1) / 2) * doorD + i * doorD;
      for (const side of [1, -1]) {
        addMesh(g, new RoundedBoxGeometry(0.02, 0.6, doorD - 0.03, 3, 0.006), woodMat, side * faceX, 0.42, dz);
        addMesh(g, new RoundedBoxGeometry(0.014, 0.47, doorD - 0.13, 3, 0.005), woodPanelMat, side * (faceX + 0.011), 0.42, dz);
        addMesh(g, new RoundedBoxGeometry(0.02, 0.09, doorD - 0.03, 2, 0.006), woodMat, side * faceX, 0.775, dz);
        const pull = addMesh(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.13, 14), steelMat, side * (faceX + 0.034), 0.775, dz);
        pull.rotation.x = Math.PI / 2;
        addMesh(g, new THREE.CylinderGeometry(0.0055, 0.0055, 0.13, 14), steelMat, side * (faceX + 0.034), 0.63, dz + doorD * 0.34 * side);
      }
    }
  }

  // Granite worktop (top surface at y = 0.89)
  const top = addMesh(g, new RoundedBoxGeometry(width, 0.06, depth, 6, 0.012), topMat, 0, 0.86, 0);
  top.castShadow = true;
  top.receiveShadow = true;

  // Reagent safety lip & desk nameplate
  const accent = options?.accentColor ?? '#38bdf8';
  const plateTex = nameplateTexture(bench.shortLabel, accent);
  const plateMat = new THREE.MeshStandardMaterial({ map: plateTex, roughness: 0.4, metalness: 0.15 });
  if (options?.reagentRiser) {
    const outerSign = cx < 0 ? -1 : 1;
    const lipX = outerSign * (width / 2 - 0.03);
    addMesh(g, new RoundedBoxGeometry(0.035, 0.055, depth - 0.06, 2, 0.006), woodMat, lipX, 0.915, 0);
    // Aisle-facing desk nameplate (PlaneGeometry ensures text always reads left-to-right)
    const plate = addMesh(
      g,
      new THREE.PlaneGeometry(0.46, 0.075),
      plateMat,
      -outerSign * (width / 2 + 0.003),
      0.858,
      0,
      false,
      true
    );
    plate.rotation.y = outerSign < 0 ? Math.PI / 2 : -Math.PI / 2;
  } else {
    addMesh(g, new THREE.PlaneGeometry(0.56, 0.08), plateMat, 0, 0.858, depth / 2 + 0.003, false, true);
  }

  // Main Experiment Desk rear safety rail & power/gas turret look
  if (options?.mainDesk) {
    addMesh(g, new RoundedBoxGeometry(width - 0.16, 0.045, 0.04, 2, 0.006), woodMat, 0, 0.91, -depth / 2 + 0.03);
    // Realistic lab gas & power service turret on back-right corner of main desk
    addMesh(g, new RoundedBoxGeometry(0.14, 0.09, 0.09, 2, 0.008), steelMat, width / 2 - 0.16, 0.935, -depth / 2 + 0.1);
    const valve = addMesh(g, new THREE.CylinderGeometry(0.012, 0.012, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.35, metalness: 0.7 }), width / 2 - 0.16, 0.94, -depth / 2 + 0.16);
    valve.rotation.x = Math.PI / 2;
  }

  // Stainless steel laboratory sink & gooseneck tap on rear bench
  if (options?.hasSink) {
    const sinkX = -1.52;
    const sinkRim = new THREE.MeshStandardMaterial({ color: 0xb7c0c8, roughness: 0.22, metalness: 0.92, envMapIntensity: 1.0 });
    const sinkBasin = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.32, metalness: 0.85 });
    addMesh(g, new RoundedBoxGeometry(0.58, 0.018, 0.48, 3, 0.006), sinkRim, sinkX, 0.896, 0.02);
    addMesh(g, new THREE.BoxGeometry(0.48, 0.01, 0.38), sinkBasin, sinkX, 0.903, 0.02, false, true);
    addMesh(g, new THREE.CylinderGeometry(0.03, 0.03, 0.006, 20), sinkRim, sinkX, 0.909, 0.02, false, true);
    addMesh(g, new THREE.CylinderGeometry(0.018, 0.024, 0.04, 16), steelMat, sinkX, 0.922, -0.19);
    addMesh(g, new THREE.CylinderGeometry(0.011, 0.011, 0.22, 14), steelMat, sinkX, 1.04, -0.19);
    const arc = addMesh(g, new THREE.TorusGeometry(0.065, 0.01, 12, 24, Math.PI), steelMat, sinkX, 1.15, -0.125);
    arc.rotation.y = Math.PI / 2;
    addMesh(g, new THREE.CylinderGeometry(0.012, 0.009, 0.035, 14), steelMat, sinkX, 1.135, -0.06);
  }

  scene.add(g);
}

/** Builds a realistic walnut + tempered safety glass partition separating adjacent lab tables. */
function buildTablePartition(
  scene: THREE.Object3D,
  x: number,
  z: number,
  length: number,
  rotY: number,
  woodMat: THREE.Material,
  steelMat: THREE.Material
): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.rotation.y = rotY;

  const panelGlass = glassMaterial({ tint: 0xdff2fa, roughness: 0.14, transmission: 0.72, thickness: 0.008 });
  // Lower solid walnut modesty panel (0..0.90m)
  addMesh(g, new RoundedBoxGeometry(length, 0.9, 0.055, 2, 0.006), woodMat, 0, 0.45, 0);
  // End posts rising to 1.56m
  addMesh(g, new RoundedBoxGeometry(0.055, 1.56, 0.07, 2, 0.006), woodMat, -length / 2 + 0.03, 0.78, 0);
  addMesh(g, new RoundedBoxGeometry(0.055, 1.56, 0.07, 2, 0.006), woodMat, length / 2 - 0.03, 0.78, 0);
  // Upper tempered glass divider (0.90..1.52m)
  addMesh(g, new THREE.BoxGeometry(length - 0.1, 0.58, 0.012), panelGlass, 0, 1.21, 0, false, false);
  // Brushed steel top rail
  addMesh(g, new RoundedBoxGeometry(length, 0.03, 0.05, 2, 0.005), steelMat, 0, 1.535, 0);

  scene.add(g);
}

/* ─────────────────────────── WALL STICKERS ─────────────────────────── */

function stickerTexture(title: string, subtitle: string, badge: string, accent: string): THREE.CanvasTexture {
  return canvasTexture(768, 224, (ctx, w, h) => {
    // Matte laminated vinyl sticker background
    ctx.fillStyle = '#f8f6f0';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, 26, h);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, w - 8, h - 8);

    // Top category pill
    ctx.fillStyle = accent;
    ctx.fillRect(52, 28, Math.min(w - 84, badge.length * 16 + 44), 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(badge, 70, 48);

    // Main zone heading
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 40px Arial, sans-serif';
    ctx.fillText(title, 52, 118);

    // Subtitle list
    ctx.fillStyle = '#475569';
    ctx.font = '24px Arial, sans-serif';
    ctx.fillText(subtitle, 52, 174);
  });
}

function addWallSticker(
  scene: THREE.Object3D,
  cfg: { title: string; subtitle: string; badge: string; accent: string; pos: [number, number, number]; rotY: number; width?: number; height?: number }
): void {
  const w = cfg.width ?? 1.05;
  const h = cfg.height ?? 0.31;
  const tex = stickerTexture(cfg.title, cfg.subtitle, cfg.badge, cfg.accent);
  tex.anisotropy = 8;
  const g = new THREE.Group();
  g.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
  g.rotation.y = cfg.rotY;
  // Thin vinyl plaque backing + printed sticker face
  addMesh(g, new THREE.BoxGeometry(w, h, 0.008), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45 }), 0, 0, 0.004, false, true);
  addMesh(
    g,
    new THREE.PlaneGeometry(w - 0.012, h - 0.012),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.38, metalness: 0.02 }),
    0,
    0,
    0.009,
    false,
    true
  );
  scene.add(g);
}

/* ─────────────────────────── INTERACTIVE 3D WHITEBOARD ─────────────────────────── */

export interface SandboxWhiteboardRig {
  mesh: THREE.Mesh;
  drawSegment: (u0: number, v0: number, u1: number, v1: number, color: string, size: number) => void;
  clear: () => void;
}

function drawWhiteboardHeader(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#fafbfc';
  ctx.fillRect(0, 0, w, h);
  // Subtle dry-erase sheen rule
  ctx.strokeStyle = '#e2e8f0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 88);
  ctx.lineTo(w - 42, 88);
  ctx.stroke();

  ctx.fillStyle = '#1e3a8a';
  ctx.font = 'bold 34px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('VirtualVigyan Practical Whiteboard', 46, 48);

  ctx.fillStyle = '#64748b';
  ctx.font = '20px "Segoe UI", Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('Touch or drag with mouse to write reactions & notes', w - 46, 50);
}

function buildWhiteboard(scene: THREE.Object3D, steelMat: THREE.Material): SandboxWhiteboardRig {
  const wbW = 2.38;
  const wbH = 1.18;
  const group = new THREE.Group();
  group.position.set(0, 1.98, SANDBOX_ROOM.backZ + 0.028);

  // Brushed aluminum frame
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.32, metalness: 0.78 });
  const bw = 0.042;
  addMesh(group, new RoundedBoxGeometry(wbW + bw * 2, bw, 0.036, 2, 0.006), frameMat, 0, wbH / 2 + bw / 2, 0.012);
  addMesh(group, new RoundedBoxGeometry(wbW + bw * 2, bw, 0.036, 2, 0.006), frameMat, 0, -wbH / 2 - bw / 2, 0.012);
  addMesh(group, new RoundedBoxGeometry(bw, wbH, 0.036, 2, 0.006), frameMat, -wbW / 2 - bw / 2, 0, 0.012);
  addMesh(group, new RoundedBoxGeometry(bw, wbH, 0.036, 2, 0.006), frameMat, wbW / 2 + bw / 2, 0, 0.012);

  // Marker tray along the bottom edge
  addMesh(group, new RoundedBoxGeometry(wbW * 0.72, 0.022, 0.085, 2, 0.004), steelMat, 0, -wbH / 2 - bw - 0.002, 0.048);
  // 4 dry-erase markers + felt eraser sitting on the tray
  const markerColors = [0x111827, 0x1d4ed8, 0xdc2626, 0x15803d];
  markerColors.forEach((col, i) => {
    const mx = -0.32 + i * 0.14;
    const pen = addMesh(group, new THREE.CylinderGeometry(0.008, 0.008, 0.11, 12), new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 }), mx, -wbH / 2 - bw + 0.014, 0.056);
    pen.rotation.z = Math.PI / 2;
    const cap = addMesh(group, new THREE.CylinderGeometry(0.0086, 0.0086, 0.03, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.35 }), mx + 0.045, -wbH / 2 - bw + 0.014, 0.056);
    cap.rotation.z = Math.PI / 2;
  });
  addMesh(group, new RoundedBoxGeometry(0.11, 0.026, 0.048, 2, 0.004), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 }), 0.34, -wbH / 2 - bw + 0.018, 0.052);

  // High-res drawable canvas
  const canvas = document.createElement('canvas');
  canvas.width = 1280;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  drawWhiteboardHeader(ctx, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const boardMat = new THREE.MeshPhysicalMaterial({
    map: texture,
    roughness: 0.22,
    metalness: 0.0,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    envMapIntensity: 0.45,
  });
  const mesh = addMesh(group, new THREE.PlaneGeometry(wbW, wbH), boardMat, 0, 0, 0.016, false, true);
  mesh.userData.sandboxWhiteboard = true;
  scene.add(group);

  return {
    mesh,
    drawSegment(u0: number, v0: number, u1: number, v1: number, color: string, size: number) {
      const x0 = THREE.MathUtils.clamp(u0, 0, 1) * canvas.width;
      const y0 = (1 - THREE.MathUtils.clamp(v0, 0, 1)) * canvas.height;
      const x1 = THREE.MathUtils.clamp(u1, 0, 1) * canvas.width;
      const y1 = (1 - THREE.MathUtils.clamp(v1, 0, 1)) * canvas.height;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.restore();
      texture.needsUpdate = true;
    },
    clear() {
      drawWhiteboardHeader(ctx, canvas.width, canvas.height);
      texture.needsUpdate = true;
    },
  };
}

/* ─────────────────────────── PHYSICAL LAB SWITCHBOARD ─────────────────────────── */

function switchLabelTexture(title: string, accent: string): THREE.CanvasTexture {
  return canvasTexture(256, 76, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, w, 10);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(title, w / 2, h / 2 + 4);
  });
}

function buildPhysicalSwitchboard(scene: THREE.Object3D, lighting: SandboxLightingRig, steelMat: THREE.Material): THREE.Mesh {
  const g = new THREE.Group();
  // Mounted on a brushed-steel utility stand on the back-right corner of the Main Experiment Desk
  g.position.set(1.36, 0.89, -0.76);
  g.rotation.y = -0.26;

  const boxMat = new THREE.MeshStandardMaterial({ color: 0x1e242d, roughness: 0.45, metalness: 0.65, envMapIntensity: 0.8 });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x2a323e, roughness: 0.38, metalness: 0.45 });
  const plateMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.12 });
  const rockerMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.24, metalness: 0.05 });

  // Steel riser post & mounting flange on the granite bench
  addMesh(g, new THREE.CylinderGeometry(0.036, 0.042, 0.014, 24), steelMat, 0, 0.007, 0);
  addMesh(g, new THREE.CylinderGeometry(0.016, 0.018, 0.14, 16), steelMat, 0, 0.08, 0);

  // Switchboard metal enclosure (0.38m wide x 0.24m tall)
  const boardY = 0.24;
  addMesh(g, new RoundedBoxGeometry(0.38, 0.24, 0.056, 3, 0.008), boxMat, 0, boardY, 0);
  addMesh(g, new RoundedBoxGeometry(0.35, 0.21, 0.01, 2, 0.004), faceMat, 0, boardY, 0.026);

  // Switchboard header strip
  const headerTex = canvasTexture(512, 64, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, h - 8, w, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 28px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LAB SWITCHBOARD · 230V', w / 2, h / 2 - 2);
  });
  addMesh(g, new THREE.PlaneGeometry(0.33, 0.042), new THREE.MeshStandardMaterial({ map: headerTex, roughness: 0.4 }), 0, boardY + 0.08, 0.032, false, true);

  // 3 Physical Switch Modules: LIGHTS (interactive), HOOD, POWER
  const modules: Array<{ x: number; label: string; accent: string; ledColor: number; isLights?: boolean }> = [
    { x: -0.105, label: 'LIGHTS', accent: '#f59e0b', ledColor: 0x22c55e, isLights: true },
    { x: 0, label: 'HOOD', accent: '#14b8a6', ledColor: 0x14b8a6 },
    { x: 0.105, label: 'POWER', accent: '#38bdf8', ledColor: 0x38bdf8 },
  ];

  let lightsRocker!: THREE.Mesh;
  for (const mod of modules) {
    const plate = addMesh(g, new RoundedBoxGeometry(0.088, 0.13, 0.014, 2, 0.004), plateMat, mod.x, boardY - 0.018, 0.032);
    const rocker = addMesh(g, new RoundedBoxGeometry(0.044, 0.068, 0.02, 2, 0.004), rockerMat, mod.x, boardY - 0.012, 0.04);
    const ledMat = new THREE.MeshBasicMaterial({ color: mod.ledColor });
    addMesh(g, new THREE.BoxGeometry(0.024, 0.01, 0.008), ledMat, mod.x, boardY - 0.066, 0.04, false, false);
    const lbl = addMesh(
      g,
      new THREE.PlaneGeometry(0.082, 0.024),
      new THREE.MeshStandardMaterial({ map: switchLabelTexture(mod.label, mod.accent), roughness: 0.4 }),
      mod.x,
      boardY + 0.036,
      0.04,
      false,
      true
    );

    if (mod.isLights) {
      plate.userData.sandboxLightSwitch = true;
      rocker.userData.sandboxLightSwitch = true;
      lbl.userData.sandboxLightSwitch = true;
      lightsRocker = rocker;
      lighting.registerSwitchMesh(rocker, ledMat);
    } else {
      rocker.rotation.x = -0.22;
    }
  }

  scene.add(g);
  return lightsRocker;
}

/* ─────────────────────────── FUME HOOD, CABINET, STOOLS ─────────────────────────── */

function buildFumeHood(scene: THREE.Object3D, topMat: THREE.Material, steelMat: THREE.Material): void {
  const g = new THREE.Group();
  g.position.set(-3.84, 0, -2.76);

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xd8dce2, roughness: 0.48, metalness: 0.15, envMapIntensity: 0.4 });
  const innerMat = new THREE.MeshStandardMaterial({ color: 0xedeae2, roughness: 0.6, metalness: 0.05 });
  const darkTrim = new THREE.MeshStandardMaterial({ color: 0x2a313b, roughness: 0.55, metalness: 0.3 });

  addMesh(g, new RoundedBoxGeometry(1.36, 0.86, 0.92, 3, 0.01), bodyMat, 0, 0.43, 0);
  addMesh(g, new RoundedBoxGeometry(1.4, 0.05, 0.96, 4, 0.01), topMat, 0, 0.88, 0);
  addMesh(g, new RoundedBoxGeometry(0.62, 0.7, 0.02, 2, 0.005), bodyMat, -0.33, 0.43, 0.465);
  addMesh(g, new RoundedBoxGeometry(0.62, 0.7, 0.02, 2, 0.005), bodyMat, 0.33, 0.43, 0.465);
  addMesh(g, new THREE.CylinderGeometry(0.006, 0.006, 0.14, 12), steelMat, -0.08, 0.48, 0.49);
  addMesh(g, new THREE.CylinderGeometry(0.006, 0.006, 0.14, 12), steelMat, 0.08, 0.48, 0.49);

  addMesh(g, new THREE.BoxGeometry(0.07, 1.38, 0.9), bodyMat, -0.64, 1.59, 0);
  addMesh(g, new THREE.BoxGeometry(0.07, 1.38, 0.9), bodyMat, 0.64, 1.59, 0);
  addMesh(g, new THREE.BoxGeometry(1.22, 1.38, 0.06), innerMat, 0, 1.59, -0.42);
  addMesh(g, new RoundedBoxGeometry(1.36, 0.38, 0.94, 3, 0.01), bodyMat, 0, 2.38, 0);
  addMesh(g, new THREE.CylinderGeometry(0.16, 0.16, 0.65, 24), steelMat, 0, 2.86, -0.15);

  addMesh(
    g,
    new THREE.BoxGeometry(1.06, 0.02, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6e5, emissiveIntensity: 1.2 }),
    0,
    2.17,
    0.06,
    false,
    false
  );

  const sashGlass = glassMaterial({ tint: 0xf4fbff, roughness: 0.04, transmission: 0.85, thickness: 0.006 });
  addMesh(g, new THREE.BoxGeometry(1.18, 0.68, 0.01), sashGlass, 0, 1.72, 0.43, false, false);
  addMesh(g, new RoundedBoxGeometry(1.22, 0.036, 0.036, 2, 0.006), darkTrim, 0, 1.38, 0.435);
  addMesh(g, new RoundedBoxGeometry(0.28, 0.018, 0.04, 2, 0.005), steelMat, 0, 1.38, 0.46);

  addMesh(g, new RoundedBoxGeometry(0.22, 0.08, 0.02, 2, 0.004), darkTrim, 0.42, 2.36, 0.472);
  addMesh(g, new THREE.BoxGeometry(0.022, 0.022, 0.008), new THREE.MeshBasicMaterial({ color: 0x34d399 }), 0.35, 2.36, 0.484, false, false);

  scene.add(g);
}

function buildStorageCabinet(scene: THREE.Object3D, woodMat: THREE.Material, steelMat: THREE.Material): void {
  const g = new THREE.Group();
  g.position.set(3.84, 0, -2.86);

  addMesh(g, new RoundedBoxGeometry(1.4, 2.18, 0.56, 3, 0.01), woodMat, 0, 1.09, 0);
  const innerBack = new THREE.MeshStandardMaterial({ color: 0x3a2f27, roughness: 0.78 });
  addMesh(g, new THREE.BoxGeometry(1.26, 1.98, 0.02), innerBack, 0, 1.12, -0.23, false, true);

  const shelfY = [0.58, 1.02, 1.46, 1.88];
  const bottleColors = [0x1e90ff, 0x7b1fa2, 0xc98a2e, 0x43a047, 0xd8b470, 0x8b3a1a];
  for (let si = 0; si < shelfY.length; si++) {
    const sy = shelfY[si];
    addMesh(g, new THREE.BoxGeometry(1.26, 0.026, 0.46), woodMat, 0, sy, 0.01);
    for (let bi = 0; bi < 5; bi++) {
      const bx = -0.46 + bi * 0.23;
      const col = bottleColors[(si * 5 + bi) % bottleColors.length];
      const bMat = new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.16, transmission: 0.45, thickness: 0.04 });
      addMesh(g, new THREE.CylinderGeometry(0.036, 0.038, 0.15, 16), bMat, bx, sy + 0.09, 0.02, false, true);
      addMesh(g, new THREE.CylinderGeometry(0.018, 0.018, 0.028, 12), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 }), bx, sy + 0.18, 0.02, false, false);
    }
  }

  const doorGlass = glassMaterial({ tint: 0xf0f9ff, roughness: 0.05, transmission: 0.88, thickness: 0.005 });
  for (const side of [-1, 1]) {
    const dx = side * 0.34;
    addMesh(g, new THREE.BoxGeometry(0.58, 1.98, 0.012), doorGlass, dx, 1.12, 0.28, false, false);
    addMesh(g, new RoundedBoxGeometry(0.04, 2.02, 0.026, 2, 0.005), woodMat, dx - 0.28, 1.12, 0.28);
    addMesh(g, new RoundedBoxGeometry(0.04, 2.02, 0.026, 2, 0.005), woodMat, dx + 0.28, 1.12, 0.28);
    addMesh(g, new THREE.CylinderGeometry(0.006, 0.006, 0.16, 12), steelMat, dx - side * 0.22, 1.12, 0.305);
  }

  scene.add(g);
}

function buildLabStool(scene: THREE.Object3D, x: number, z: number, steelMat: THREE.Material): void {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  g.add(contactShadow(0.28, 0.35));

  const seatMat = new THREE.MeshStandardMaterial({ color: 0x262a30, roughness: 0.48, metalness: 0.06 });
  addMesh(g, new THREE.CylinderGeometry(0.165, 0.16, 0.05, 24), seatMat, 0, 0.61, 0);
  addMesh(g, new THREE.CylinderGeometry(0.02, 0.024, 0.42, 14), steelMat, 0, 0.39, 0);
  const footRing = addMesh(g, new THREE.TorusGeometry(0.15, 0.009, 10, 28), steelMat, 0, 0.2, 0);
  footRing.rotation.x = Math.PI / 2;

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const leg = addMesh(g, new THREE.CylinderGeometry(0.011, 0.01, 0.44, 10), steelMat, Math.cos(a) * 0.1, 0.2, Math.sin(a) * 0.1);
    leg.rotation.z = -Math.cos(a) * 0.44;
    leg.rotation.x = Math.sin(a) * 0.44;
  }
  scene.add(g);
}

/* ─────────────────────────── WALL DETAILS & POSTERS ─────────────────────────── */

function buildWallClock(scene: THREE.Object3D): void {
  const { halfW } = SANDBOX_ROOM;
  const group = new THREE.Group();
  group.position.set(halfW - 0.022, 2.6, 3.72);
  group.rotation.y = -Math.PI / 2;

  const rimMat = new THREE.MeshStandardMaterial({ color: 0x2b3137, roughness: 0.35, metalness: 0.7, envMapIntensity: 0.9 });
  const rim = addMesh(group, new THREE.TorusGeometry(0.18, 0.016, 16, 48), rimMat, 0, 0, 0.012);
  rim.castShadow = true;
  const face = addMesh(
    group,
    new THREE.CircleGeometry(0.175, 48),
    new THREE.MeshStandardMaterial({ map: clockFaceTexture(), roughness: 0.55 }),
    0,
    0,
    0.008,
    false,
    true
  );
  face.receiveShadow = false;
  scene.add(group);
}

function buildFirstAid(scene: THREE.Object3D): void {
  const { halfW } = SANDBOX_ROOM;
  const group = new THREE.Group();
  group.position.set(halfW - 0.04, 1.72, 5.14);
  group.rotation.y = -Math.PI / 2;

  const boxMat = new THREE.MeshStandardMaterial({ color: 0xebe8df, roughness: 0.45, metalness: 0.1 });
  addMesh(group, new RoundedBoxGeometry(0.32, 0.38, 0.1, 3, 0.012), boxMat, 0, 0, 0);
  addMesh(group, new THREE.PlaneGeometry(0.28, 0.33), new THREE.MeshStandardMaterial({ map: firstAidTexture(), roughness: 0.5 }), 0, 0, 0.052, false, true);
  scene.add(group);
}

function buildExitDoor(scene: THREE.Object3D): void {
  const { frontZ } = SANDBOX_ROOM;
  const group = new THREE.Group();
  group.position.set(0, 0, frontZ - 0.015);
  group.rotation.y = Math.PI;

  const doorMat = new THREE.MeshStandardMaterial({ map: woodTexture(), color: 0xc5a882, roughness: 0.52, envMapIntensity: 0.35 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x3b3530, roughness: 0.55 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xc2c8ce, roughness: 0.25, metalness: 0.9 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0xdff0f8, transparent: true, opacity: 0.28, roughness: 0.08 });

  addMesh(group, new THREE.BoxGeometry(1.78, 2.26, 0.06), frameMat, 0, 1.13, 0.01, false, true);
  for (const side of [-1, 1]) {
    addMesh(group, new THREE.BoxGeometry(0.81, 2.18, 0.04), doorMat, side * 0.42, 1.09, 0.024, false, true);
    addMesh(group, new THREE.PlaneGeometry(0.24, 0.62), glass, side * 0.42, 1.56, 0.046, false, false);
    addMesh(group, new THREE.CylinderGeometry(0.01, 0.01, 0.14, 12), steelMat, side * 0.08, 1.02, 0.068);
  }
  addMesh(group, new THREE.BoxGeometry(0.46, 0.15, 0.03), new THREE.MeshBasicMaterial({ map: exitSignTexture(), toneMapped: false }), 0, 2.45, 0.025, false, false);

  scene.add(group);
}

function buildWallStickers(scene: THREE.Object3D): void {
  const { halfW, backZ } = SANDBOX_ROOM;
  const leftX = -halfW + 0.014;
  const rightX = halfW - 0.014;

  // Left wall — above the 3 separated Left Chemical Tables
  addWallSticker(scene, {
    title: 'CHEMICALS · SOLVENTS & INDICATORS',
    subtitle: 'Water · Ethanol · Glycerol · Phenolphthalein · Litmus · Universal',
    badge: 'STATION L1 · CHEMICALS',
    accent: '#0284c7',
    pos: [leftX, 1.32, -1.65],
    rotY: Math.PI / 2,
  });
  addWallSticker(scene, {
    title: 'CHEMICALS · ACIDS & BASES',
    subtitle: 'HCl · H₂SO₄ · HNO₃ · NaOH · KOH · Lime Water',
    badge: 'STATION L2 · CORROSIVE / CAUSTIC',
    accent: '#dc2626',
    pos: [leftX, 1.32, -0.05],
    rotY: Math.PI / 2,
  });
  addWallSticker(scene, {
    title: 'GAS SOLUBLE & VOLATILE REAGENTS',
    subtitle: 'H₂O₂ (O₂) · Bleach (Cl₂) · NH₄Cl (NH₃) · Carbonates (CO₂) · KMnO₄',
    badge: 'STATION L3 · GAS SOLUBLE ZONE',
    accent: '#059669',
    pos: [leftX, 1.32, 1.55],
    rotY: Math.PI / 2,
  });

  // Right wall — above the 3 separated Right Chemical Tables
  addWallSticker(scene, {
    title: 'CHEMICALS · METAL SALT SOLUTIONS',
    subtitle: 'CuSO₄ · FeSO₄ · FeCl₂ · FeCl₃ · ZnSO₄',
    badge: 'STATION R1 · AQUEOUS SALTS',
    accent: '#2563eb',
    pos: [rightX, 1.32, -1.65],
    rotY: -Math.PI / 2,
  });
  addWallSticker(scene, {
    title: 'SOLUBLE SALTS & HALIDES',
    subtitle: 'AgNO₃ · BaCl₂ · Pb(NO₃)₂ · NaCl · Na₂SO₄ · KI · KSCN',
    badge: 'STATION R2 · WATER SOLUBLE',
    accent: '#7c3aed',
    pos: [rightX, 1.32, -0.05],
    rotY: -Math.PI / 2,
  });
  addWallSticker(scene, {
    title: 'REACTIVE METALS & SOLID REAGENTS',
    subtitle: 'Mg · Al · Zn · Fe · Cu · Na · CaCO₃ · Fe₂O₃ · I₂',
    badge: 'STATION R3 · SOLIDS & METALS',
    accent: '#d97706',
    pos: [rightX, 1.32, 1.55],
    rotY: -Math.PI / 2,
  });

  // Back wall zone stickers above Fume Hood & Cabinet
  addWallSticker(scene, {
    title: 'FUME HOOD · GAS EXHAUST',
    subtitle: 'Ventilation active for Cl₂, NH₃ & volatile vapors',
    badge: 'VENTILATION BAY',
    accent: '#0d9488',
    pos: [-3.84, 2.75, backZ + 0.014],
    rotY: 0,
    width: 1.15,
    height: 0.28,
  });
  addWallSticker(scene, {
    title: 'REAGENT STOCK CABINET',
    subtitle: 'Reserve chemical solutions & dry reagents',
    badge: 'STORAGE',
    accent: '#4f46e5',
    pos: [3.84, 2.55, backZ + 0.014],
    rotY: 0,
    width: 1.15,
    height: 0.28,
  });
}

function buildSandboxPosters(scene: THREE.Object3D): Promise<void> {
  const { halfW, backZ } = SANDBOX_ROOM;
  const backWallZ = backZ + 0.014;

  const jobs = [
    // Back wall flanking the central interactive whiteboard
    addPoster(scene, { file: 'periodic-table.svg', width: 1.48, height: 0.92, position: [-2.18, 2.02, backWallZ] }),
    addPoster(scene, { file: 'sandbox-reactions.svg', width: 1.34, height: 0.92, position: [2.14, 2.02, backWallZ] }),
    // Left wall (between windows & stations)
    addPoster(scene, { file: 'lab-safety.svg', width: 1.05, height: 0.9, position: [-(halfW - 0.014), 2.18, 0.72], rotY: Math.PI / 2 }),
    addPoster(scene, { file: 'apparatus-chart.svg', width: 1.04, height: 0.78, position: [-(halfW - 0.014), 2.18, 4.1], rotY: Math.PI / 2 }),
    // Right wall (above the wall stickers)
    addPoster(scene, { file: 'sandbox-reaction-types.svg', width: 1.18, height: 0.82, position: [halfW - 0.014, 2.25, -1.55], rotY: -Math.PI / 2 }),
    addPoster(scene, { file: 'solubility-chart.svg', width: 1.06, height: 0.92, position: [halfW - 0.014, 2.25, -0.05], rotY: -Math.PI / 2 }),
    addPoster(scene, { file: 'sandbox-ph.svg', width: 0.82, height: 0.92, position: [halfW - 0.014, 2.25, 1.38], rotY: -Math.PI / 2 }),
  ];
  return Promise.all(jobs).then(() => undefined);
}

/* ─────────────────────────── ENTRY POINT ─────────────────────────── */

/* ─────────────────────────── 3D INTERACTIVE PERIODIC TABLE BOX ─────────────────────────── */

export interface SandboxPeriodicRig {
  hitMeshes: THREE.Object3D[];
  setHoveredElement: (atomicNumber: number | null) => void;
}

function buildPeriodicAtlasTexture(): THREE.CanvasTexture {
  return canvasTexture(2048, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#0c1322';
    ctx.fillRect(0, 0, w, h);

    const cellW = w / 18;
    const cellH = h / 9;

    for (const el of PERIODIC_ELEMENTS) {
      const x = (el.col - 1) * cellW;
      const y = (el.row - 1) * cellH;
      const pad = 4;
      const cw = cellW - pad * 2;
      const ch = cellH - pad * 2;
      const cat = CATEGORY_META[el.category];

      // Dark upper showcase recess behind the 3D physical specimen
      ctx.fillStyle = '#070b14';
      ctx.fillRect(x + pad, y + pad, cw, ch);

      // Coloured category header strip & lower nameplate band
      ctx.fillStyle = cat.bg;
      ctx.fillRect(x + pad, y + pad + ch * 0.54, cw, ch * 0.46);
      ctx.fillStyle = cat.color;
      ctx.fillRect(x + pad, y + pad, cw, 4);

      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + pad, y + pad, cw, ch);

      // Atomic number (top-left)
      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'bold 17px Arial, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(String(el.number), x + pad + 6, y + pad + 6);

      // Phase / Flame / Hazard indicator dot (top-right)
      if (el.flameTest) {
        ctx.fillStyle = el.flameTest.hex;
        ctx.beginPath();
        ctx.arc(x + pad + cw - 11, y + pad + 13, 5, 0, Math.PI * 2);
        ctx.fill();
      } else if (el.phase === 'Gas') {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(x + pad + cw - 11, y + pad + 13, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else if (el.hazards.includes('radioactive')) {
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(x + pad + cw - 11, y + pad + 13, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bold Element Symbol & Name on lower band
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(el.symbol, x + pad + cw / 2, y + pad + ch * 0.71);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 11px Arial, sans-serif';
      const shortName = el.name.length > 12 ? `${el.name.slice(0, 11)}…` : el.name;
      ctx.fillText(shortName, x + pad + cw / 2, y + pad + ch * 0.9);
    }
  });
}

function buildPeriodicTableCabinet(
  scene: THREE.Object3D,
  woodMat: THREE.Material,
  steelMat: THREE.Material,
  lighting: SandboxLightingRig
): SandboxPeriodicRig {
  const { halfW } = SANDBOX_ROOM;
  const cabinet = new THREE.Group();
  cabinet.position.set(halfW - 0.06, 1.62, 3.72);
  cabinet.rotation.y = -Math.PI / 2;

  const cabW = 2.12;
  const cabH = 1.24;
  const cabD = 0.12;

  // Outer walnut-slate shadow-box cabinet frame & backing
  const darkSlateMat = new THREE.MeshStandardMaterial({ color: 0x101726, roughness: 0.55, metalness: 0.15 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x2a3342, roughness: 0.35, metalness: 0.72 });
  addMesh(cabinet, new THREE.BoxGeometry(cabW, cabH, 0.024), darkSlateMat, 0, 0, -cabD / 2 + 0.012, true, true);

  // Outer frame walls (top, bottom, left, right)
  addMesh(cabinet, new RoundedBoxGeometry(cabW + 0.06, 0.055, cabD + 0.02, 2, 0.008), woodMat, 0, cabH / 2 + 0.018, 0, true, true);
  addMesh(cabinet, new RoundedBoxGeometry(cabW + 0.06, 0.055, cabD + 0.02, 2, 0.008), woodMat, 0, -cabH / 2 - 0.018, 0, true, true);
  addMesh(cabinet, new RoundedBoxGeometry(0.055, cabH + 0.04, cabD + 0.02, 2, 0.008), woodMat, -cabW / 2 - 0.018, 0, 0, true, true);
  addMesh(cabinet, new RoundedBoxGeometry(0.055, cabH + 0.04, cabD + 0.02, 2, 0.008), woodMat, cabW / 2 + 0.018, 0, 0, true, true);
  addMesh(cabinet, new THREE.BoxGeometry(cabW + 0.02, 0.016, cabD + 0.026), trimMat, 0, cabH / 2 - 0.008, 0.002, false, false);
  addMesh(cabinet, new THREE.BoxGeometry(cabW + 0.02, 0.016, cabD + 0.026), trimMat, 0, -cabH / 2 + 0.008, 0.002, false, false);

  // Top warm LED gallery bar inside cabinet
  const ledStripMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xe0f2fe,
    emissiveIntensity: 1.25,
    roughness: 0.2,
  });
  lighting.registerPanelMaterial(ledStripMat);
  addMesh(cabinet, new THREE.BoxGeometry(cabW - 0.08, 0.014, 0.022), ledStripMat, 0, cabH / 2 - 0.026, 0.022, false, false);

  // Top header plaque inside the showcase
  const headerTex = canvasTexture(1024, 96, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, h - 8, w, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('3D PERIODIC TABLE OF THE ELEMENTS  ·  CLICK ANY SPECIMEN', w / 2, h / 2 - 3);
  });
  addMesh(
    cabinet,
    new THREE.PlaneGeometry(1.76, 0.095),
    new THREE.MeshBasicMaterial({ map: headerTex }),
    0,
    cabH / 2 - 0.09,
    -cabD / 2 + 0.028,
    false,
    false
  );

  // Shared geometries & materials for 118 3D shadow-box compartments + specimens
  const atlasTex = buildPeriodicAtlasTexture();
  atlasTex.anisotropy = 4;
  const faceMat = new THREE.MeshStandardMaterial({ map: atlasTex, roughness: 0.42, metalness: 0.08 });
  const cubbyShellGeo = new THREE.BoxGeometry(0.096, 0.096, 0.024);
  const cubbyShellMat = new THREE.MeshStandardMaterial({ color: 0x1a2334, roughness: 0.45, metalness: 0.3 });
  const ingotGeo = new THREE.BoxGeometry(0.028, 0.018, 0.022);
  const crystalGeo = new THREE.OctahedronGeometry(0.014, 0);
  const ampouleGlassGeo = new THREE.CylinderGeometry(0.0085, 0.0085, 0.032, 12);
  const ampouleCoreGeo = new THREE.CylinderGeometry(0.0055, 0.0055, 0.025, 10);
  const ampouleCapGeo = new THREE.CylinderGeometry(0.009, 0.009, 0.004, 12);
  const vialLiquidGeo = new THREE.CylinderGeometry(0.0068, 0.0068, 0.018, 12);
  const glassTubeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe6f4fa,
    transparent: true,
    opacity: 0.42,
    roughness: 0.08,
    metalness: 0,
  });

  const colorMatCache = new Map<string, THREE.MeshStandardMaterial>();
  const getSpecimenMat = (hex: string, opts: { metal?: boolean; glow?: boolean }) => {
    const key = `${hex}|${opts.metal ? 'm' : 's'}|${opts.glow ? 'g' : 'n'}`;
    let mat = colorMatCache.get(key);
    if (!mat) {
      mat = new THREE.MeshStandardMaterial({
        color: hex,
        roughness: opts.metal ? 0.22 : opts.glow ? 0.25 : 0.42,
        metalness: opts.metal ? 0.86 : 0.08,
        emissive: opts.glow ? new THREE.Color(hex) : new THREE.Color(0x000000),
        emissiveIntensity: opts.glow ? 0.65 : 0,
      });
      colorMatCache.set(key, mat);
    }
    return mat;
  };

  const stepX = 0.106;
  const stepY = 0.104;
  const originX = -8.5 * stepX;
  const originY = 3.85 * stepY;

  const hitMeshes: THREE.Object3D[] = [];
  const elementCenters = new Map<number, THREE.Vector3>();

  for (const el of PERIODIC_ELEMENTS) {
    const px = originX + (el.col - 1) * stepX;
    const fBlockOffset = el.row >= 8 ? 0.036 : 0;
    const py = originY - (el.row - 1) * stepY - fBlockOffset;

    // Shadow-box 3D compartment base
    const cubby = addMesh(cabinet, cubbyShellGeo, cubbyShellMat, px, py, -cabD / 2 + 0.034, false, true);
    cubby.userData.periodicElementNumber = el.number;
    hitMeshes.push(cubby);
    elementCenters.set(el.number, new THREE.Vector3(px, py, -cabD / 2 + 0.048));

    // UV-mapped crisp element faceplate from shared atlas
    const u0 = (el.col - 1) / 18;
    const u1 = el.col / 18;
    const v0 = 1 - el.row / 9;
    const v1 = 1 - (el.row - 1) / 9;
    const plateGeo = new THREE.PlaneGeometry(0.092, 0.092);
    const uvAttr = plateGeo.attributes.uv;
    uvAttr.setXY(0, u0, v1);
    uvAttr.setXY(1, u1, v1);
    uvAttr.setXY(2, u0, v0);
    uvAttr.setXY(3, u1, v0);
    uvAttr.needsUpdate = true;

    const plate = addMesh(cabinet, plateGeo, faceMat, px, py, -cabD / 2 + 0.047, false, false);
    plate.userData.periodicElementNumber = el.number;
    hitMeshes.push(plate);

    // Physical 3D mini specimen protruding in upper pocket of cubby
    const specX = px;
    const specY = py + 0.012;
    const specZ = -cabD / 2 + 0.062;

    if (el.phase === 'Gas') {
      const glowHex = el.gasInfo?.tubeGlowHex ?? el.color;
      const ampGroup = new THREE.Group();
      ampGroup.position.set(specX, specY, specZ);
      ampGroup.rotation.z = Math.PI / 2;
      const core = addMesh(ampGroup, ampouleCoreGeo, getSpecimenMat(glowHex, { glow: true }), 0, 0, 0, false, false);
      const glass = addMesh(ampGroup, ampouleGlassGeo, glassTubeMat, 0, 0, 0, false, false);
      addMesh(ampGroup, ampouleCapGeo, steelMat, 0, 0.016, 0, false, false);
      addMesh(ampGroup, ampouleCapGeo, steelMat, 0, -0.016, 0, false, false);
      core.userData.periodicElementNumber = el.number;
      glass.userData.periodicElementNumber = el.number;
      hitMeshes.push(core, glass);
      cabinet.add(ampGroup);
    } else if (el.phase === 'Liquid') {
      const vialGroup = new THREE.Group();
      vialGroup.position.set(specX, specY, specZ);
      const liq = addMesh(
        vialGroup,
        vialLiquidGeo,
        getSpecimenMat(el.color, { metal: el.number === 80 }),
        0,
        -0.004,
        0,
        false,
        false
      );
      const glass = addMesh(vialGroup, ampouleGlassGeo, glassTubeMat, 0, 0, 0, false, false);
      addMesh(vialGroup, ampouleCapGeo, steelMat, 0, 0.016, 0, false, false);
      liq.userData.periodicElementNumber = el.number;
      glass.userData.periodicElementNumber = el.number;
      hitMeshes.push(liq, glass);
      cabinet.add(vialGroup);
    } else if (el.category === 'nonmetal' || el.category === 'halogen' || el.category === 'metalloid') {
      const crystal = addMesh(
        cabinet,
        crystalGeo,
        getSpecimenMat(el.color, { metal: el.category === 'metalloid' }),
        specX,
        specY,
        specZ,
        false,
        false
      );
      crystal.rotation.set(0.45, 0.6, 0.2);
      crystal.userData.periodicElementNumber = el.number;
      hitMeshes.push(crystal);
    } else {
      const ingot = addMesh(
        cabinet,
        ingotGeo,
        getSpecimenMat(el.color, { metal: true }),
        specX,
        specY,
        specZ,
        false,
        false
      );
      ingot.rotation.set(0.18, -0.32, 0.08);
      ingot.userData.periodicElementNumber = el.number;
      hitMeshes.push(ingot);
    }
  }

  // Interactive 3D hover highlight ring that snaps onto aimed element
  const highlightGroup = new THREE.Group();
  highlightGroup.visible = false;
  const hlMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, toneMapped: false });
  const barHGeo = new THREE.BoxGeometry(0.104, 0.007, 0.016);
  const barVGeo = new THREE.BoxGeometry(0.007, 0.104, 0.016);
  addMesh(highlightGroup, barHGeo, hlMat, 0, 0.049, 0.01, false, false);
  addMesh(highlightGroup, barHGeo, hlMat, 0, -0.049, 0.01, false, false);
  addMesh(highlightGroup, barVGeo, hlMat, -0.049, 0, 0.01, false, false);
  addMesh(highlightGroup, barVGeo, hlMat, 0.049, 0, 0.01, false, false);
  highlightGroup.traverse((o) => {
    o.raycast = () => {};
  });
  cabinet.add(highlightGroup);

  scene.add(cabinet);

  return {
    hitMeshes,
    setHoveredElement(atomicNumber: number | null) {
      if (atomicNumber === null || !PERIODIC_ELEMENT_MAP[atomicNumber]) {
        highlightGroup.visible = false;
        return;
      }
      const center = elementCenters.get(atomicNumber);
      if (!center) {
        highlightGroup.visible = false;
        return;
      }
      highlightGroup.position.copy(center);
      highlightGroup.visible = true;
    },
  };
}

export interface SandboxRoomHandles {
  whiteboard: SandboxWhiteboardRig;
  lightSwitchMesh: THREE.Mesh;
  periodicTable: SandboxPeriodicRig;
  postersReady: Promise<void>;
}

export function buildFullSandboxRoom(
  scene: THREE.Object3D,
  posterScene: THREE.Object3D,
  lighting: SandboxLightingRig
): SandboxRoomHandles {
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.5, metalness: 0.02, envMapIntensity: 0.45 });
  const woodPanelMat = new THREE.MeshStandardMaterial({ map: woodTexture(), color: 0xd9c7b2, roughness: 0.52, metalness: 0.02, envMapIntensity: 0.4 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xb8bfc6, roughness: 0.24, metalness: 0.95, envMapIntensity: 1.1 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2622, roughness: 0.7 });
  const topMat = new THREE.MeshPhysicalMaterial({
    map: graniteTexture(),
    roughness: 0.17,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    envMapIntensity: 0.95,
  });

  buildShell(scene);
  buildCeilingPanels(scene, lighting);
  buildWindows(scene);

  const benchAccents: Record<string, string> = {
    main: '#0ea5e9',
    'left-solvents': '#0284c7',
    'left-acids-bases': '#dc2626',
    'left-gas-oxidizers': '#059669',
    'right-salts': '#2563eb',
    'right-soluble': '#7c3aed',
    'right-metals': '#d97706',
    back: '#14b8a6',
    'front-left': '#38bdf8',
    'front-right': '#38bdf8',
  };

  for (const bench of SANDBOX_BENCHES) {
    const alongZ = bench.id.startsWith('left-') || bench.id.startsWith('right-');
    buildGraniteBench(scene, bench, woodMat, woodPanelMat, steelMat, darkMat, topMat, {
      alongZ,
      reagentRiser: alongZ,
      hasSink: bench.id === 'back',
      mainDesk: bench.id === 'main',
      accentColor: benchAccents[bench.id] ?? '#38bdf8',
    });
  }

  // Partitions separating every Left and Right table
  buildTablePartition(scene, -3.35, -0.85, 1.26, 0, woodMat, steelMat);
  buildTablePartition(scene, -3.35, 0.75, 1.26, 0, woodMat, steelMat);
  buildTablePartition(scene, 3.35, -0.85, 1.26, 0, woodMat, steelMat);
  buildTablePartition(scene, 3.35, 0.75, 1.26, 0, woodMat, steelMat);

  // Partitions separating the Front Student Bays
  buildTablePartition(scene, -1.24, 3.45, 1.12, Math.PI / 2, woodMat, steelMat);
  buildTablePartition(scene, 1.24, 3.45, 1.12, Math.PI / 2, woodMat, steelMat);

  buildFumeHood(scene, topMat, steelMat);
  buildStorageCabinet(scene, woodMat, steelMat);

  buildLabStool(scene, -2.7, 4.3, steelMat);
  buildLabStool(scene, -1.9, 4.3, steelMat);
  buildLabStool(scene, 1.9, 4.3, steelMat);
  buildLabStool(scene, 2.7, 4.3, steelMat);
  buildLabStool(scene, 0.65, -1.88, steelMat);

  buildWallClock(scene);
  buildFirstAid(scene);
  buildExitDoor(scene);
  buildWallStickers(scene);

  const whiteboard = buildWhiteboard(scene, steelMat);
  const lightSwitchMesh = buildPhysicalSwitchboard(scene, lighting, steelMat);
  const periodicTable = buildPeriodicTableCabinet(scene, woodMat, steelMat, lighting);
  const postersReady = buildSandboxPosters(posterScene);

  return { whiteboard, lightSwitchMesh, periodicTable, postersReady };
}
