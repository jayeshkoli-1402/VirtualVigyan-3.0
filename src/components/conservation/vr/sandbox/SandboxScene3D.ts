/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — 3D Chemistry Sandbox Scene (Realistic Lab)
 * ═══════════════════════════════════════════════════════════════════
 *  The same laboratory room as the Conservation of Mass VR lab, with
 *  realistic borosilicate apparatus, printed reagent bottles and a
 *  Bunsen burner. The student adds apparatus and chemicals to the
 *  bench, drags them with the pointer, opens bottle caps (E), pours
 *  with right-click or Space, and heats vessels on the burner.
 * ═══════════════════════════════════════════════════════════════════
 */

import * as THREE from 'three';
import { labAudio } from '../LabAudio';
import { buildLabEnvironmentMap } from '../LabVisuals';
import {
  SANDBOX_BENCHES,
  SANDBOX_ROOM,
  buildFullSandboxRoom,
  clampPlayerPosition,
  findBenchForDrop,
  findNearestBenchToPoint,
  setupSandboxLighting,
  type LabBenchDef,
  type SandboxLightingRig,
  type SandboxRoomHandles,
} from './SandboxLabRoom';
import { drawBalanceDisplay, populateTestTubeRack, rebuildFlaskLiquid } from '../ApparatusFactory';
import {
  buildWallLiquidGeometry,
  createBunsenBurner,
  createChemicalBottle,
  createDigitalBalance,
  createLighter,
  createProbeMeter,
  createVesselVisual,
  drawProbeMeterDisplay,
  flameGlowTexture,
  wobbleFlame,
  type BalanceVisual,
  type BottleVisual,
  type BurnerVisual,
  type LighterVisual,
  type ProbeMeterKind,
  type ProbeMeterVisual,
  type VesselVisual,
} from './SandboxApparatus';
import {
  CHEMICAL_MAP,
  VESSEL_TEMPLATES,
  addChemical,
  clearVessel,
  computeConductivity,
  createVesselState,
  describeContents,
  fillFraction,
  isEmpty,
  stirVessel,
  tickVessel,
  totalLiquid,
  totalMass,
  totalSolids,
  transferContents,
  type ChemicalDef,
  type ChemicalState,
  type SandboxEvent,
  type VesselKind,
  type VesselState,
} from './sandboxChemistry';

const BENCH_TOP_Y = 0.89;
const CARRY_Y = 1.12;
const RACK_X = -0.78;
const RACK_Z = -0.58;
const RACK_SLOTS = [-0.065, 0, 0.065];
const BALANCE_PAN_LIFT = 0.067;
const MARKER_AMBER = 0xfbbf24;
const MARKER_GREEN = 0x34d399;
const MARKER_CYAN = 0x38bdf8;
const MARKER_RED = 0xef4444;
const LIQUID_TINT_TMP = new THREE.Color();
const HSL_TMP = { h: 0, s: 0, l: 0 };
const BURNER_ORANGE = new THREE.Color(0xff8a2e);
const BURNER_BLUE = new THREE.Color(0x2f8fff);
const BURNER_INNER_WARM = new THREE.Color(0xffe2a8);
const BURNER_INNER_BLUE = new THREE.Color(0xbfe9ff);
const BURNER_LIGHT_ORANGE = new THREE.Color(0xff9a3c);
const BURNER_LIGHT_BLUE = new THREE.Color(0x5aa9ff);
const FLAME_COLOR_TMP = new THREE.Color();
const FLAME_INNER_TMP = new THREE.Color();
const FLAME_CORE_TMP = new THREE.Color();
const FLAME_WHITE = new THREE.Color(0xffffff);
const FLAME_PALE_BLUE = new THREE.Color(0xbfe8ff);
const EXPLOSION_WHITE = new THREE.Color(0xfff6dc);
const EXPLOSION_DEEP = new THREE.Color(0xff5a1f);
const BASE_FOV = 60;
const MIN_ZOOM = 1;
const MAX_ZOOM = 4;
const CAM_START = new THREE.Vector3(0, 1.40, 1.24);
const CAM_LOOK = new THREE.Vector3(0.0, 1.26, -0.35);

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export type SandboxObjectType = 'vessel' | 'bottle' | 'burner' | 'lighter' | 'balance' | ProbeMeterKind;

export interface SandboxProbeInfo {
  id: string;
  kind: ProbeMeterKind;
  name: string;
  readout: string;
  statusLabel: string;
  targetVesselName: string | null;
}

const PROBE_NAMES: Record<ProbeMeterKind, string> = {
  phmeter: 'Digital pH Meter',
  thermometer: 'Digital Thermometer',
  conductivity: 'Digital Conductivity Meter',
};

function isProbeType(type: SandboxObjectType): type is ProbeMeterKind {
  return type === 'phmeter' || type === 'thermometer' || type === 'conductivity';
}

export interface SandboxSelection {
  type: SandboxObjectType;
  id: string;
}

export interface SandboxContentInfo {
  id: string;
  name: string;
  formula: string;
  amount: number;
  unit: 'mL' | 'g';
  state: ChemicalState;
  color: string;
}

export interface SandboxVesselInfo {
  id: string;
  name: string;
  kind: VesselKind;
  capacityMl: number;
  volumeMl: number;
  solidsG: number;
  massG: number;
  temperature: number;
  /** Flame control power while the vessel is heated (0 when not heated). */
  heatPower: number;
  pH: number;
  color: string;
  contents: SandboxContentInfo[];
  precipitate: string | null;
  precipitateColor: string | null;
  gas: string | null;
  flame: string;
  flameColor: string | null;
  heatOn: boolean;
  onBurner: boolean;
  boiling: boolean;
  boilingLiquid: string | null;
  empty: boolean;
  footprint: number;
}

export interface SandboxBottleInfo {
  id: string;
  chemicalId: string;
  name: string;
  formula: string;
  state: ChemicalState;
  color: string;
  stock: number;
  capacity: number;
  unit: 'mL' | 'g';
  capOpen: boolean;
  hazard: string | null;
  category: string;
  appearance: string;
  density: number;
  meltingPoint: number | null;
  boilingPoint: number | null;
  volatility: number | null;
}

export interface SandboxPourTarget {
  vesselId: string;
  vesselName: string;
  capacityMl: number;
  volumeMl: number;
  color: string;
  sourceName: string;
  sourceAmount: number;
  sourceUnit: 'mL' | 'g';
  pouring: boolean;
}

export interface SandboxLogEntry {
  id: number;
  text: string;
  kind: string;
  vesselId: string;
}

export interface SandboxBurnerInfo {
  id: string;
  gasOn: boolean;
  lit: boolean;
  power: number;
}

export interface SandboxLighterInfo {
  id: string;
}

export interface SandboxBalanceInfo {
  id: string;
  readingG: number;
  objectName: string | null;
}

export interface SandboxSnapshot {
  vessels: SandboxVesselInfo[];
  bottles: SandboxBottleInfo[];
  hasBurner: boolean;
  burner: SandboxBurnerInfo | null;
  lighter: SandboxLighterInfo | null;
  balance: SandboxBalanceInfo | null;
  probes: SandboxProbeInfo[];
  selected: SandboxSelection | null;
  holding: SandboxSelection | null;
  pourTarget: SandboxPourTarget | null;
  lightsOn: boolean;
  log: SandboxLogEntry[];
}

interface VesselObj {
  id: string;
  state: VesselState;
  visual: VesselVisual;
  group: THREE.Group;
  displayFill: number;
  displayColor: THREE.Color;
  swirl: number;
}

interface BottleObj {
  id: string;
  def: ChemicalDef;
  stock: number;
  capacity: number;
  capOpen: boolean;
  capT: number;
  visual: BottleVisual;
  group: THREE.Group;
}

interface BurnerObj {
  id: string;
  visual: BurnerVisual;
  group: THREE.Group;
  gasOn: boolean;
  lit: boolean;
  power: number;
  flameT: number;
}

interface LighterObj {
  id: string;
  visual: LighterVisual;
  group: THREE.Group;
  igniteWarnedAt: number;
}

interface BalanceObj {
  id: string;
  visual: BalanceVisual;
  group: THREE.Group;
  displayedMass: number;
}

interface ProbeObj {
  id: string;
  kind: ProbeMeterKind;
  visual: ProbeMeterVisual;
  group: THREE.Group;
  lastDisplayKey: string;
  readout: string;
  statusLabel: string;
  targetVesselName: string | null;
}

interface DropPlan {
  x: number;
  y: number;
  z: number;
  snap: 'rack' | 'burner' | 'balance' | null;
  markerX: number;
  markerY: number;
  markerZ: number;
  markerRadius: number;
  markerColor: number;
  returnHome: boolean;
}

interface ExplosionFx {
  group: THREE.Group;
  core: THREE.Sprite;
  coreMat: THREE.SpriteMaterial;
  fireball: THREE.Sprite;
  fireballMat: THREE.SpriteMaterial;
  outerBall: THREE.Sprite;
  outerBallMat: THREE.SpriteMaterial;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  sparks: THREE.Points;
  sparkMat: THREE.PointsMaterial;
  sparkGeo: THREE.BufferGeometry;
  sparkPos: Float32Array;
  sparkVel: Float32Array;
  sparkCount: number;
  smoke: THREE.Points;
  smokeMat: THREE.PointsMaterial;
  smokeGeo: THREE.BufferGeometry;
  smokePos: Float32Array;
  smokeVel: Float32Array;
  smokeCount: number;
  t: number;
  duration: number;
  intensity: number;
}

export class SandboxScene3D {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;

  public onStateChange?: (snapshot: SandboxSnapshot) => void;
  public onMessage?: (text: string) => void;
  public onExplosion?: (intensity: number) => void;
  public onReady?: () => void;

  private readonly staticGroup = new THREE.Group();
  private readonly dynamicGroup = new THREE.Group();
  private readonly posterGroup = new THREE.Group();
  private readonly lightingRig: SandboxLightingRig;
  private roomHandles: SandboxRoomHandles | null = null;

  private renderer: THREE.WebGLRenderer | null = null;
  private staticCubeTarget: THREE.WebGLCubeRenderTarget | null = null;
  private readonly tmpColor = new THREE.Color();
  private explosionRingGeo: THREE.RingGeometry | null = null;

  private readonly vessels = new Map<string, VesselObj>();
  private readonly bottles = new Map<string, BottleObj>();
  private burner: BurnerObj | null = null;
  private lighter: LighterObj | null = null;
  private balance: BalanceObj | null = null;
  private readonly probes = new Map<ProbeMeterKind, ProbeObj>();
  private balanceObject: SandboxSelection | null = null;
  private readonly pickables: THREE.Object3D[] = [];

  private selected: SandboxSelection | null = null;
  private holding: SandboxSelection | null = null;
  private tilting = false;
  private readonly heldTargetPos = new THREE.Vector3();
  private pourTargetId: string | null = null;
  private pouringNow = false;

  private vesselSeq = 0;
  private bottleSeq = 0;
  private burnerSeq = 0;
  private lighterSeq = 0;
  private balanceSeq = 0;
  private probeSeq = 0;
  private readonly counters: Partial<Record<VesselKind, number>> = {};

  private pourStream!: THREE.Mesh;
  private pourStreamMat!: THREE.MeshPhysicalMaterial;
  private pourDrops!: THREE.Points;
  private pourDropMat!: THREE.PointsMaterial;
  private pourDropGeo!: THREE.BufferGeometry;
  private pourDropPos!: Float32Array;
  private pourDropSeeds: Array<{ t: number; speed: number; ox: number; oz: number }> = [];
  private pourRipple!: THREE.Mesh;
  private pourRippleMat!: THREE.MeshBasicMaterial;
  private readonly pourStart = new THREE.Vector3();
  private readonly pourEnd = new THREE.Vector3();
  private pourActive = false;
  private pourDropSpawn = false;
  private pourLiquid = true;
  private rack!: THREE.Group;
  private landingMarker!: THREE.Group;
  private landingMaterial!: THREE.MeshBasicMaterial;
  private targetMarker!: THREE.Group;
  private targetMaterial!: THREE.MeshBasicMaterial;

  private readonly log: SandboxLogEntry[] = [];
  private logSeq = 0;
  private lastWarnText = '';
  private lastWarnAt = 0;
  private readonly recentEventAt = new Map<string, number>();

  private readonly raycaster = new THREE.Raycaster();
  private elapsed = 0;
  private zoomFactor = 1;
  private readonly cameraLookAt = CAM_LOOK.clone();
  private shakeTime = 0;
  private shakeAmp = 0;
  private shakeActive = false;
  private readonly shakeBasePos = new THREE.Vector3();
  private readonly explosions: ExplosionFx[] = [];

  private lastSnapshotAt = 0;
  private lastSnapshotKey = '';
  private snapshotDirty = true;
  private disposed = false;

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#14110e');
    this.scene.environmentIntensity = 0.85;

    this.camera = new THREE.PerspectiveCamera(BASE_FOV, window.innerWidth / Math.max(window.innerHeight, 1), 0.02, 40);
    this.camera.position.copy(CAM_START);
    this.camera.lookAt(this.cameraLookAt);

    this.scene.add(this.staticGroup, this.dynamicGroup, this.posterGroup);

    this.lightingRig = setupSandboxLighting(this.scene);
    this.roomHandles = buildFullSandboxRoom(this.staticGroup, this.posterGroup, this.lightingRig);
    void this.roomHandles.postersReady
      .then(() => {
        if (this.disposed) return;
        this.onReady?.();
      })
      .catch((err) => {
        console.warn('Could not build the sandbox laboratory room:', err);
        this.onReady?.();
      });

    // Wooden test tube rack (static prop, same as the Conservation lab).
    this.rack = new THREE.Group();
    populateTestTubeRack(this.rack);
    this.rack.position.set(RACK_X, BENCH_TOP_Y, RACK_Z);
    this.rack.traverse((o) => {
      if (o instanceof THREE.Mesh) o.raycast = () => {};
    });
    this.dynamicGroup.add(this.rack);

    // Pouring stream: a curved liquid tube, falling droplets or grains, and a surface ripple.
    this.createPourFx();

    this.createLandingMarker();

    // Populate the main bench, side student workstations, and both reagent tables.
    this.populateInitialLab();
    this.refreshSnapshot(true);
  }

  public initEnvironment(renderer: THREE.WebGLRenderer): void {
    this.renderer = renderer;
    try {
      this.scene.environment = buildLabEnvironmentMap(renderer);
      this.scene.environmentIntensity = 0.85;
    } catch (err) {
      console.warn('Could not initialize laboratory environment map:', err);
    }
    // Keep the real 3D static lab room visible so WASD movement has true parallax.
    this.staticGroup.visible = true;
  }

  public bakeStaticBackground(): void {
    // Kept as a no-op because the walkable room renders live static geometry.
    this.staticGroup.visible = true;
    this.dynamicGroup.visible = true;
    this.posterGroup.visible = true;
    this.camera.updateProjectionMatrix();
  }

  /** Pulsing ring on the bench (drop spot) and a second ring on the pour or ignition target. */
  private createLandingMarker(): void {
    this.landingMarker = new THREE.Group();
    this.landingMarker.visible = false;
    this.landingMarker.rotation.x = -Math.PI / 2;
    this.landingMaterial = new THREE.MeshBasicMaterial({
      color: MARKER_AMBER,
      transparent: true,
      opacity: 0.9,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.78, 1.0, 48), this.landingMaterial);
    const halo = new THREE.Mesh(new THREE.RingGeometry(1.22, 1.3, 48), this.landingMaterial);
    const dot = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), this.landingMaterial);
    ring.renderOrder = 30;
    halo.renderOrder = 30;
    dot.renderOrder = 30;
    this.landingMarker.add(ring, halo, dot);
    this.landingMarker.traverse((o) => {
      o.raycast = () => {};
    });
    this.dynamicGroup.add(this.landingMarker);

    this.targetMarker = new THREE.Group();
    this.targetMarker.visible = false;
    this.targetMarker.rotation.x = -Math.PI / 2;
    this.targetMaterial = new THREE.MeshBasicMaterial({
      color: MARKER_GREEN,
      transparent: true,
      opacity: 0.9,
      depthTest: false,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const tRing = new THREE.Mesh(new THREE.RingGeometry(0.72, 1.0, 48), this.targetMaterial);
    const tDot = new THREE.Mesh(new THREE.CircleGeometry(0.26, 24), this.targetMaterial);
    tRing.renderOrder = 31;
    tDot.renderOrder = 31;
    this.targetMarker.add(tRing, tDot);
    this.targetMarker.traverse((o) => {
      o.raycast = () => {};
    });
    this.dynamicGroup.add(this.targetMarker);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  PLACEMENT HELPERS
  // ═══════════════════════════════════════════════════════════════════

  private getObject(sel: SandboxSelection): THREE.Object3D | null {
    if (sel.type === 'vessel') return this.vessels.get(sel.id)?.group ?? null;
    if (sel.type === 'bottle') return this.bottles.get(sel.id)?.group ?? null;
    if (sel.type === 'burner') return this.burner && this.burner.id === sel.id ? this.burner.group : null;
    if (sel.type === 'lighter') return this.lighter && this.lighter.id === sel.id ? this.lighter.group : null;
    if (sel.type === 'balance') return this.balance && this.balance.id === sel.id ? this.balance.group : null;
    if (isProbeType(sel.type)) {
      const p = this.probes.get(sel.type);
      return p && p.id === sel.id ? p.group : null;
    }
    return null;
  }

  private footprintOf(sel: SandboxSelection): number {
    if (sel.type === 'vessel') return this.vessels.get(sel.id)?.visual.footprint ?? 0.07;
    if (sel.type === 'bottle') return this.bottles.get(sel.id)?.visual.footprint ?? 0.065;
    if (sel.type === 'burner') return this.burner?.visual.footprint ?? 0.062;
    if (sel.type === 'lighter') return this.lighter?.visual.footprint ?? 0.072;
    if (sel.type === 'balance') return this.balance?.visual.footprint ?? 0.15;
    if (isProbeType(sel.type)) return this.probes.get(sel.type)?.visual.footprint ?? 0.068;
    return 0.07;
  }

  private isOccupied(x: number, z: number, radius: number, self: SandboxSelection): boolean {
    if (Math.hypot(x - RACK_X, z - RACK_Z) < radius + 0.12) return true;
    for (const v of this.vessels.values()) {
      if (self.type === 'vessel' && self.id === v.id) continue;
      if (v.group.position.y > BENCH_TOP_Y + 0.05) continue;
      if (Math.hypot(x - v.group.position.x, z - v.group.position.z) < radius + v.visual.footprint + 0.012) return true;
    }
    for (const b of this.bottles.values()) {
      if (self.type === 'bottle' && self.id === b.id) continue;
      if (b.group.position.y > BENCH_TOP_Y + 0.05) continue;
      if (Math.hypot(x - b.group.position.x, z - b.group.position.z) < radius + b.visual.footprint + 0.012) return true;
    }
    if (this.burner && !(self.type === 'burner' && self.id === this.burner.id)) {
      if (this.burner.group.position.y <= BENCH_TOP_Y + 0.05) {
        if (Math.hypot(x - this.burner.group.position.x, z - this.burner.group.position.z) < radius + this.burner.visual.footprint + 0.012) {
          return true;
        }
      }
    }
    if (this.lighter && !(self.type === 'lighter' && self.id === this.lighter.id)) {
      if (this.lighter.group.position.y <= BENCH_TOP_Y + 0.05) {
        if (Math.hypot(x - this.lighter.group.position.x, z - this.lighter.group.position.z) < radius + this.lighter.visual.footprint + 0.012) {
          return true;
        }
      }
    }
    if (this.balance && !(self.type === 'balance' && self.id === this.balance.id)) {
      if (this.balance.group.position.y <= BENCH_TOP_Y + 0.05) {
        if (Math.hypot(x - this.balance.group.position.x, z - this.balance.group.position.z) < radius + this.balance.visual.footprint + 0.012) {
          return true;
        }
      }
    }
    for (const p of this.probes.values()) {
      if (self.type === p.kind && self.id === p.id) continue;
      if (p.group.position.y > BENCH_TOP_Y + 0.05) continue;
      if (Math.hypot(x - p.group.position.x, z - p.group.position.z) < radius + p.visual.footprint + 0.012) return true;
    }
    return false;
  }

  private isHiddenFromFront(x: number, z: number): boolean {
    for (const v of this.vessels.values()) {
      if (Math.abs(v.group.position.x - x) < 0.09 && v.group.position.z > z + 0.05) return true;
    }
    for (const b of this.bottles.values()) {
      if (Math.abs(b.group.position.x - x) < 0.09 && b.group.position.z > z + 0.05) return true;
    }
    if (this.burner && Math.abs(this.burner.group.position.x - x) < 0.09 && this.burner.group.position.z > z + 0.05) {
      return true;
    }
    if (this.lighter && Math.abs(this.lighter.group.position.x - x) < 0.1 && this.lighter.group.position.z > z + 0.05) {
      return true;
    }
    if (this.balance && Math.abs(this.balance.group.position.x - x) < 0.16 && this.balance.group.position.z > z + 0.05) {
      return true;
    }
    for (const p of this.probes.values()) {
      if (Math.abs(p.group.position.x - x) < 0.09 && p.group.position.z > z + 0.05) return true;
    }
    return false;
  }

  private getActiveBench(): LabBenchDef {
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
    forward.normalize();
    const tx = this.camera.position.x + forward.x * 1.15;
    const tz = this.camera.position.z + forward.z * 1.15;
    return findNearestBenchToPoint(tx, tz);
  }

  private findFreeSpotOnBench(bench: LabBenchDef, radius: number, self: SandboxSelection): { x: number; z: number } | null {
    let best: { x: number; z: number } | null = null;
    let bestDist = Infinity;
    const pad = Math.max(radius + 0.02, 0.08);
    const minX = bench.usableMinX + pad;
    const maxX = bench.usableMaxX - pad;
    const minZ = bench.usableMinZ + pad;
    const maxZ = bench.usableMaxZ - pad;
    for (let z = minZ; z <= maxZ + 0.001; z += 0.16) {
      for (let x = minX; x <= maxX + 0.001; x += 0.16) {
        if (this.isOccupied(x, z, radius, self)) continue;
        const d = Math.hypot(x - bench.cx, z - bench.cz) + (bench.id === 'main' && this.isHiddenFromFront(x, z) ? 0.5 : 0);
        if (d < bestDist) {
          bestDist = d;
          best = { x, z };
        }
      }
    }
    return best;
  }

  private findFreeSpot(radius: number, self: SandboxSelection): { x: number; z: number } | null {
    const active = this.getActiveBench();
    const spot = this.findFreeSpotOnBench(active, radius, self);
    if (spot) return spot;
    for (const b of SANDBOX_BENCHES) {
      if (b.id === active.id) continue;
      const alt = this.findFreeSpotOnBench(b, radius, self);
      if (alt) return alt;
    }
    return null;
  }

  private findNearestFreeSpotOnBench(
    bench: LabBenchDef,
    x: number,
    z: number,
    radius: number,
    self: SandboxSelection
  ): { x: number; z: number } | null {
    let best: { x: number; z: number } | null = null;
    let bestDist = Infinity;
    const pad = Math.max(radius + 0.015, 0.07);
    const minX = bench.usableMinX + pad;
    const maxX = bench.usableMaxX - pad;
    const minZ = bench.usableMinZ + pad;
    const maxZ = bench.usableMaxZ - pad;
    for (let gz = minZ; gz <= maxZ + 0.001; gz += 0.15) {
      for (let gx = minX; gx <= maxX + 0.001; gx += 0.15) {
        if (this.isOccupied(gx, gz, radius, self)) continue;
        const d = Math.hypot(gx - x, gz - z);
        if (d < bestDist) {
          bestDist = d;
          best = { x: gx, z: gz };
        }
      }
    }
    return best;
  }

  private findFreeRackSlot(selfId: string | null, preferIndex?: number): number | null {
    const order = preferIndex !== undefined ? [preferIndex, ...[0, 1, 2].filter((i) => i !== preferIndex)] : [0, 1, 2];
    for (const i of order) {
      const sx = RACK_X + RACK_SLOTS[i];
      let used = false;
      for (const v of this.vessels.values()) {
        if (v.id === selfId) continue;
        if (v.state.kind !== 'tube') continue;
        if (Math.hypot(v.group.position.x - sx, v.group.position.z - RACK_Z) < 0.02) {
          used = true;
          break;
        }
      }
      if (!used) return i;
    }
    return null;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  PUBLIC ACTIONS: ADD / REMOVE
  // ═══════════════════════════════════════════════════════════════════

  private populateInitialLab(): void {
    // 1. Front-center Main Experiment Desk
    this.addApparatus('flask', { x: -0.26, z: -0.35, silent: true, select: false });
    this.addApparatus('beaker', { x: 0.04, z: -0.35, silent: true, select: false });
    this.addBurner({ x: 0.44, z: -0.4, silent: true, select: false });
    this.addLighter({ x: 0.72, z: -0.3, silent: true, select: false });

    // Ready-to-grab digital instruments on the main bench
    this.addProbeMeter('phmeter', { x: -1.04, z: -0.14, silent: true, select: false });
    this.addProbeMeter('thermometer', { x: -0.84, z: -0.14, silent: true, select: false });
    this.addProbeMeter('conductivity', { x: 0.96, z: -0.18, silent: true, select: false });

    // 2. Extra glassware on the Rear Station & Partitioned Student Bays
    this.addApparatus('beaker', { x: -0.25, z: -2.62, silent: true, select: false });
    this.addApparatus('flask', { x: 0.25, z: -2.62, silent: true, select: false });
    this.addApparatus('beaker', { x: -2.6, z: 3.45, silent: true, select: false });
    this.addApparatus('dish', { x: -2.0, z: 3.45, silent: true, select: false });
    this.addApparatus('flask', { x: 2.0, z: 3.45, silent: true, select: false });
    this.addApparatus('cylinder', { x: 2.6, z: 3.45, silent: true, select: false });

    // 3. Arrange chemicals neatly on the 6 separated, partitioned tables
    const arrangeOnSideTable = (
      ids: string[],
      centerZ: number,
      frontX: number,
      backX: number,
      rotY: number
    ) => {
      const frontCount = Math.ceil(ids.length / 2);
      const backCount = ids.length - frontCount;
      ids.forEach((id, idx) => {
        const inFront = idx < frontCount;
        const rowIdx = inFront ? idx : idx - frontCount;
        const rowTotal = inFront ? frontCount : backCount;
        const span = Math.min(0.92, Math.max(0, (rowTotal - 1) * 0.25));
        const t = rowTotal > 1 ? rowIdx / (rowTotal - 1) - 0.5 : 0;
        const x = inFront ? frontX : backX;
        const z = centerZ + t * span;
        this.addChemical(id, { x, z, rotY, silent: true, select: false });
      });
    };

    // Left 3 tables (facing +X toward center aisle)
    arrangeOnSideTable(
      ['water', 'ethanol', 'glycerol', 'phenolphthalein', 'litmus', 'methylorange', 'universal', 'starch'],
      -1.65,
      -3.08,
      -3.56,
      Math.PI / 2
    );
    arrangeOnSideTable(['hcl', 'h2so4', 'hno3', 'naoh', 'koh', 'caoh2'], -0.05, -3.08, -3.56, Math.PI / 2);
    arrangeOnSideTable(['kmno4', 'h2o2', 'bleach', 'nh4cl', 'nahco3', 'na2co3'], 1.55, -3.08, -3.56, Math.PI / 2);

    // Right 3 tables (facing -X toward center aisle)
    arrangeOnSideTable(['cuso4', 'feso4', 'fecl2', 'fecl3', 'znso4'], -1.65, 3.08, 3.56, -Math.PI / 2);
    arrangeOnSideTable(['agno3', 'bacl2', 'pbno3', 'nacl', 'na2so4', 'ki', 'kscn'], -0.05, 3.08, 3.56, -Math.PI / 2);
    arrangeOnSideTable(['mg', 'al', 'zn', 'fe', 'cu', 'na', 'caco3', 'fe2o3', 'i2'], 1.55, 3.08, 3.56, -Math.PI / 2);
  }

  public addApparatus(
    kind: VesselKind,
    opts?: { x?: number; z?: number; silent?: boolean; select?: boolean }
  ): string {
    const tpl = VESSEL_TEMPLATES[kind];
    const id = `${kind}-${++this.vesselSeq}`;
    const count = (this.counters[kind] ?? 0) + 1;
    this.counters[kind] = count;
    const name = `${tpl.name} ${count}`;
    const state = createVesselState(id, kind, name);
    const visual = createVesselVisual(kind);
    const group = visual.group;
    group.userData.sandboxPick = { type: 'vessel', id };
    group.userData.home = new THREE.Vector3();
    group.userData.mouthY = visual.mouthY;

    let x = opts?.x;
    let z = opts?.z;
    let y = BENCH_TOP_Y;
    const activeBench = this.getActiveBench();
    if (x === undefined || z === undefined) {
      if (kind === 'tube' && activeBench.id === 'main') {
        const slot = this.findFreeRackSlot(null);
        if (slot !== null) {
          x = RACK_X + RACK_SLOTS[slot];
          z = RACK_Z;
          y = BENCH_TOP_Y + 0.014;
        }
      }
      if (x === undefined || z === undefined) {
        const spot = this.findFreeSpot(tpl.footprint, { type: 'vessel', id });
        x = spot?.x ?? activeBench.cx;
        z = spot?.z ?? activeBench.cz;
      }
    }
    group.position.set(x, y, z);
    group.userData.home.set(x, y, z);

    const obj: VesselObj = {
      id,
      state,
      visual,
      group,
      displayFill: 0,
      displayColor: new THREE.Color('#dff2ff'),
      swirl: 0,
    };
    this.vessels.set(id, obj);
    this.pickables.push(group);
    this.dynamicGroup.add(group);

    if (opts?.select !== false) this.selected = { type: 'vessel', id };
    this.updateRings();
    if (!opts?.silent) {
      this.pushLog('', `Added ${name} to ${activeBench.label}.`, 'message');
      labAudio.playGlassClink();
    }
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
    return id;
  }

  public addChemical(
    chemicalId: string,
    opts?: { x?: number; z?: number; rotY?: number; silent?: boolean; select?: boolean }
  ): string | null {
    const def = CHEMICAL_MAP[chemicalId];
    if (!def) return null;
    const activeBench = this.getActiveBench();
    for (const b of this.bottles.values()) {
      if (b.def.id === chemicalId) {
        const distFromBench = Math.hypot(
          b.group.position.x - THREE.MathUtils.clamp(b.group.position.x, activeBench.usableMinX, activeBench.usableMaxX),
          b.group.position.z - THREE.MathUtils.clamp(b.group.position.z, activeBench.usableMinZ, activeBench.usableMaxZ)
        );
        const isHeld = this.holding?.type === 'bottle' && this.holding.id === b.id;
        const isOnBalance = this.balanceObject?.type === 'bottle' && this.balanceObject.id === b.id;
        if (opts?.x === undefined && opts?.z === undefined && distFromBench > 0.35 && !isHeld && !isOnBalance) {
          const spot = this.findFreeSpotOnBench(activeBench, b.visual.footprint, { type: 'bottle', id: b.id });
          if (spot) {
            b.group.position.set(spot.x, BENCH_TOP_Y, spot.z);
            b.group.userData.home.set(spot.x, BENCH_TOP_Y, spot.z);
            const faceCamY = Math.atan2(this.camera.position.x - spot.x, this.camera.position.z - spot.z);
            b.group.rotation.set(0, faceCamY, 0);
            b.group.userData.restRotY = faceCamY;
            if (opts?.select !== false) this.selected = { type: 'bottle', id: b.id };
            this.updateRings();
            if (!opts?.silent) {
              this.pushLog('', `Brought ${def.name} (${def.formula}) to ${activeBench.label}.`, 'message');
              labAudio.playGlassClink();
            }
            this.snapshotDirty = true;
            this.refreshSnapshot(true);
            return b.id;
          }
        }
        if (opts?.select !== false) this.selected = { type: 'bottle', id: b.id };
        this.updateRings();
        if (!opts?.silent) this.pushLog('', `${def.name} is ready on the bench.`, 'message');
        this.snapshotDirty = true;
        this.refreshSnapshot(true);
        return b.id;
      }
    }

    const id = `bottle-${++this.bottleSeq}`;
    const capacity = def.state === 'liquid' ? 100 : 50;
    const visual = createChemicalBottle(def, capacity);
    const group = visual.group;
    group.userData.sandboxPick = { type: 'bottle', id };
    group.userData.home = new THREE.Vector3();
    group.userData.mouthY = visual.mouthY;

    let x = opts?.x;
    let z = opts?.z;
    if (x === undefined || z === undefined) {
      const spot = this.findFreeSpot(visual.footprint, { type: 'bottle', id });
      x = spot?.x ?? activeBench.cx;
      z = spot?.z ?? activeBench.cz;
    }
    const rotY = opts?.rotY ?? 0;
    group.position.set(x, BENCH_TOP_Y, z);
    group.rotation.y = rotY;
    group.userData.restRotY = rotY;
    group.userData.home.set(x, BENCH_TOP_Y, z);

    const obj: BottleObj = {
      id,
      def,
      stock: capacity,
      capacity,
      capOpen: false,
      capT: 0,
      visual,
      group,
    };
    this.bottles.set(id, obj);
    this.pickables.push(group);
    this.dynamicGroup.add(group);

    if (opts?.select !== false) this.selected = { type: 'bottle', id };
    this.updateRings();
    if (!opts?.silent) {
      this.pushLog('', `Added ${def.name} (${def.formula}) bottle to ${activeBench.label}.`, 'message');
      labAudio.playGlassClink();
    }
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
    return id;
  }

  public addBurner(opts?: { x?: number; z?: number; silent?: boolean; select?: boolean }): string {
    if (this.burner) {
      if (opts?.select !== false) this.selected = { type: 'burner', id: this.burner.id };
      this.updateRings();
      if (!opts?.silent) this.pushLog('', 'The Bunsen burner is already on the bench.', 'message');
      this.snapshotDirty = true;
      this.refreshSnapshot(true);
      return this.burner.id;
    }
    const id = `burner-${++this.burnerSeq}`;
    const visual = createBunsenBurner();
    const group = visual.group;
    group.userData.sandboxPick = { type: 'burner', id };
    group.userData.home = new THREE.Vector3();

    let x = opts?.x;
    let z = opts?.z;
    if (x === undefined || z === undefined) {
      const spot = this.findFreeSpot(visual.footprint, { type: 'burner', id });
      x = spot?.x ?? 0.42;
      z = spot?.z ?? -0.38;
    }
    group.position.set(x, BENCH_TOP_Y, z);
    group.userData.home.set(x, BENCH_TOP_Y, z);

    this.burner = { id, visual, group, gasOn: false, lit: false, power: 0.6, flameT: 0 };
    this.pickables.push(group);
    this.dynamicGroup.add(group);

    if (opts?.select !== false) this.selected = { type: 'burner', id };
    this.updateRings();
    if (!opts?.silent) {
      this.pushLog('', 'Added the Bunsen burner to the bench.', 'message');
      labAudio.playGlassClink();
    }
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
    return id;
  }

  public addLighter(opts?: { x?: number; z?: number; silent?: boolean; select?: boolean }): string {
    if (this.lighter) {
      if (opts?.select !== false) this.selected = { type: 'lighter', id: this.lighter.id };
      this.updateRings();
      if (!opts?.silent) this.pushLog('', 'The gas lighter is already on the bench.', 'message');
      this.snapshotDirty = true;
      this.refreshSnapshot(true);
      return this.lighter.id;
    }
    const id = `lighter-${++this.lighterSeq}`;
    const visual = createLighter();
    const group = visual.group;
    group.userData.sandboxPick = { type: 'lighter', id };
    group.userData.home = new THREE.Vector3();

    let x = opts?.x;
    let z = opts?.z;
    if (x === undefined || z === undefined) {
      const spot = this.findFreeSpot(visual.footprint, { type: 'lighter', id });
      x = spot?.x ?? 0.66;
      z = spot?.z ?? -0.28;
    }
    group.position.set(x, BENCH_TOP_Y, z);
    group.userData.home.set(x, BENCH_TOP_Y, z);

    this.lighter = { id, visual, group, igniteWarnedAt: 0 };
    this.pickables.push(group);
    this.dynamicGroup.add(group);

    if (opts?.select !== false) this.selected = { type: 'lighter', id };
    this.updateRings();
    if (!opts?.silent) {
      this.pushLog('', 'Added the gas lighter to the bench.', 'message');
      labAudio.playClick();
    }
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
    return id;
  }

  public addBalance(opts?: { x?: number; z?: number; silent?: boolean; select?: boolean }): string {
    if (this.balance) {
      if (opts?.select !== false) this.selected = { type: 'balance', id: this.balance.id };
      this.updateRings();
      if (!opts?.silent) this.pushLog('', 'The digital balance is already on the bench.', 'message');
      this.snapshotDirty = true;
      this.refreshSnapshot(true);
      return this.balance.id;
    }
    const id = `balance-${++this.balanceSeq}`;
    const visual = createDigitalBalance();
    const group = visual.group;
    group.userData.sandboxPick = { type: 'balance', id };
    group.userData.home = new THREE.Vector3();

    let x = opts?.x;
    let z = opts?.z;
    if (x === undefined || z === undefined) {
      const spot = this.findFreeSpot(visual.footprint, { type: 'balance', id });
      x = spot?.x ?? 0.7;
      z = spot?.z ?? -0.5;
    }
    group.position.set(x, BENCH_TOP_Y, z);
    group.userData.home.set(x, BENCH_TOP_Y, z);

    drawBalanceDisplay(visual.canvas, 0);
    visual.texture.needsUpdate = true;
    this.balance = { id, visual, group, displayedMass: 0 };
    this.pickables.push(group);
    this.dynamicGroup.add(group);

    if (opts?.select !== false) this.selected = { type: 'balance', id };
    this.updateRings();
    if (!opts?.silent) {
      this.pushLog('', 'Added the digital balance to the bench.', 'message');
      labAudio.playScaleBeep();
    }
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
    return id;
  }

  public addProbeMeter(
    kind: ProbeMeterKind,
    opts?: { x?: number; z?: number; silent?: boolean; select?: boolean }
  ): string {
    const existing = this.probes.get(kind);
    if (existing) {
      if (opts?.select !== false) this.selected = { type: kind, id: existing.id };
      this.updateRings();
      if (!opts?.silent) this.pushLog('', `The ${PROBE_NAMES[kind]} is ready on the bench.`, 'message');
      this.snapshotDirty = true;
      this.refreshSnapshot(true);
      return existing.id;
    }

    const id = `${kind}-${++this.probeSeq}`;
    const visual = createProbeMeter(kind);
    const group = visual.group;
    group.userData.sandboxPick = { type: kind, id };
    group.userData.home = new THREE.Vector3();

    const activeBench = this.getActiveBench();
    let x = opts?.x;
    let z = opts?.z;
    if (x === undefined || z === undefined) {
      const spot = this.findFreeSpot(visual.footprint, { type: kind, id });
      x = spot?.x ?? activeBench.cx;
      z = spot?.z ?? activeBench.cz;
    }
    group.position.set(x, BENCH_TOP_Y, z);
    group.userData.home.set(x, BENCH_TOP_Y, z);

    const obj: ProbeObj = {
      id,
      kind,
      visual,
      group,
      lastDisplayKey: '',
      readout: kind === 'phmeter' ? 'pH --.--' : kind === 'thermometer' ? '25.0 °C' : '0.00 mS',
      statusLabel: 'READY',
      targetVesselName: null,
    };
    this.probes.set(kind, obj);
    this.pickables.push(group);
    this.dynamicGroup.add(group);

    if (opts?.select !== false) this.selected = { type: kind, id };
    this.updateRings();
    if (!opts?.silent) {
      this.pushLog('', `Added ${PROBE_NAMES[kind]} to ${activeBench.label}.`, 'message');
      labAudio.playScaleBeep();
    }
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
    return id;
  }

  public removeSelected(): void {
    const sel = this.selected;
    if (!sel) return;
    if (this.holding && this.holding.type === sel.type && this.holding.id === sel.id) {
      this.holding = null;
      this.tilting = false;
      this.pourTargetId = null;
      this.pouringNow = false;
      this.pourStream.visible = false;
      this.landingMarker.visible = false;
      this.targetMarker.visible = false;
    }
    if (sel.type === 'vessel') {
      const v = this.vessels.get(sel.id);
      if (!v) return;
      if (this.balanceObject?.type === 'vessel' && this.balanceObject.id === sel.id) this.balanceObject = null;
      this.disposeObject(v.group);
      this.dynamicGroup.remove(v.group);
      this.vessels.delete(sel.id);
      const idx = this.pickables.indexOf(v.group);
      if (idx >= 0) this.pickables.splice(idx, 1);
      this.pushLog('', `Put away the ${v.state.name}.`, 'clear');
    } else if (sel.type === 'bottle') {
      const b = this.bottles.get(sel.id);
      if (!b) return;
      if (this.balanceObject?.type === 'bottle' && this.balanceObject.id === sel.id) this.balanceObject = null;
      this.disposeObject(b.group);
      this.dynamicGroup.remove(b.group);
      this.bottles.delete(sel.id);
      const idx = this.pickables.indexOf(b.group);
      if (idx >= 0) this.pickables.splice(idx, 1);
      this.pushLog('', `Put away the ${b.def.name} bottle.`, 'clear');
    } else if (sel.type === 'burner') {
      if (!this.burner) return;
      this.disposeObject(this.burner.group);
      this.dynamicGroup.remove(this.burner.group);
      const idx = this.pickables.indexOf(this.burner.group);
      if (idx >= 0) this.pickables.splice(idx, 1);
      this.burner = null;
      this.pushLog('', 'Put away the Bunsen burner.', 'clear');
    } else if (sel.type === 'lighter') {
      if (!this.lighter) return;
      this.disposeObject(this.lighter.group);
      this.dynamicGroup.remove(this.lighter.group);
      const idx = this.pickables.indexOf(this.lighter.group);
      if (idx >= 0) this.pickables.splice(idx, 1);
      this.lighter = null;
      this.pushLog('', 'Put away the gas lighter.', 'clear');
    } else if (sel.type === 'balance') {
      if (!this.balance) return;
      if (this.balanceObject) {
        const weighed = this.getObject(this.balanceObject);
        if (weighed) {
          weighed.position.set(this.balance.group.position.x, BENCH_TOP_Y, this.balance.group.position.z);
          weighed.userData.home.copy(weighed.position);
        }
        this.balanceObject = null;
      }
      this.disposeObject(this.balance.group);
      this.dynamicGroup.remove(this.balance.group);
      const idx = this.pickables.indexOf(this.balance.group);
      if (idx >= 0) this.pickables.splice(idx, 1);
      this.balance = null;
      this.pushLog('', 'Put away the digital balance.', 'clear');
    } else if (isProbeType(sel.type)) {
      const p = this.probes.get(sel.type);
      if (!p) return;
      this.disposeObject(p.group);
      this.dynamicGroup.remove(p.group);
      const idx = this.pickables.indexOf(p.group);
      if (idx >= 0) this.pickables.splice(idx, 1);
      this.probes.delete(sel.type);
      this.pushLog('', `Put away the ${PROBE_NAMES[sel.type]}.`, 'clear');
    }
    this.selected = null;
    this.updateRings();
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
  }

  public refillSelectedBottle(): void {
    const sel = this.selected?.type === 'bottle' ? this.selected : null;
    if (!sel) {
      this.warn('Select a chemical bottle to refill it.');
      return;
    }
    const b = this.bottles.get(sel.id);
    if (!b) return;
    b.stock = b.capacity;
    this.pushLog('', `Refilled the ${b.def.name} bottle.`, 'message');
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
  }

  public stirSelected(): void {
    const sel = this.selected?.type === 'vessel' ? this.selected : null;
    if (!sel) {
      this.warn('Select a vessel to stir it.');
      return;
    }
    const v = this.vessels.get(sel.id);
    if (!v) return;
    v.swirl = 1;
    const events = stirVessel(v.state);
    this.applyEvents(v.id, events);
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
  }

  public emptySelected(): void {
    const sel = this.selected?.type === 'vessel' ? this.selected : null;
    if (!sel) {
      this.warn('Select a vessel to empty it.');
      return;
    }
    const v = this.vessels.get(sel.id);
    if (!v) return;
    clearVessel(v.state);
    v.displayFill = 0;
    v.visual.builtFill = 0;
    this.pushLog('', `Emptied and rinsed the ${v.state.name}.`, 'clear');
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
  }

  /** ON/OFF switch for the burner gas. Switching off puts the flame out. */
  public setBurnerGas(on: boolean): void {
    const b = this.burner;
    if (!b) {
      this.warn('Add the Bunsen burner to the bench first.');
      return;
    }
    if (b.gasOn === on) return;
    b.gasOn = on;
    if (!on) {
      const wasLit = b.lit;
      b.lit = false;
      this.pushLog('', wasLit ? 'Bunsen burner gas OFF. The flame goes out.' : 'Bunsen burner gas OFF.', 'message');
    } else {
      this.pushLog('', 'Bunsen burner gas ON. Use the gas lighter to light it.', 'message');
    }
    labAudio.playClick();
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
  }

  public toggleBurnerGas(): void {
    const b = this.burner;
    if (!b) {
      this.warn('Add the Bunsen burner to the bench first.');
      return;
    }
    this.setBurnerGas(!b.gasOn);
  }

  /** Flame control: 0.1 = small flame, 1.0 = full heat. */
  public setBurnerPower(power: number): void {
    const b = this.burner;
    if (!b) return;
    b.power = THREE.MathUtils.clamp(power, 0.1, 1);
    this.snapshotDirty = true;
  }

  public resetAll(): void {
    this.holding = null;
    this.tilting = false;
    this.selected = null;
    this.balanceObject = null;
    this.landingMarker.visible = false;
    this.targetMarker.visible = false;
    for (const v of this.vessels.values()) {
      this.disposeObject(v.group);
      this.dynamicGroup.remove(v.group);
    }
    for (const b of this.bottles.values()) {
      this.disposeObject(b.group);
      this.dynamicGroup.remove(b.group);
    }
    if (this.burner) {
      this.disposeObject(this.burner.group);
      this.dynamicGroup.remove(this.burner.group);
    }
    if (this.lighter) {
      this.disposeObject(this.lighter.group);
      this.dynamicGroup.remove(this.lighter.group);
    }
    if (this.balance) {
      this.disposeObject(this.balance.group);
      this.dynamicGroup.remove(this.balance.group);
    }
    for (const p of this.probes.values()) {
      this.disposeObject(p.group);
      this.dynamicGroup.remove(p.group);
    }
    this.vessels.clear();
    this.bottles.clear();
    this.probes.clear();
    this.burner = null;
    this.lighter = null;
    this.balance = null;
    this.pickables.length = 0;
    this.vesselSeq = 0;
    this.bottleSeq = 0;
    this.burnerSeq = 0;
    this.lighterSeq = 0;
    this.balanceSeq = 0;
    this.probeSeq = 0;
    for (const key of Object.keys(this.counters) as VesselKind[]) delete this.counters[key];
    this.log.length = 0;
    for (const fx of this.explosions) this.removeExplosion(fx);
    this.explosions.length = 0;
    this.shakeTime = 0;
    this.shakeActive = false;
    this.pourTargetId = null;
    this.pouringNow = false;
    this.pourActive = false;
    this.pourDropSpawn = false;
    this.pourStream.visible = false;
    this.pourDrops.visible = false;
    this.pourRipple.visible = false;
    this.resetView();

    this.populateInitialLab();
    this.pushLog('', 'Sandbox reset. Walk with WASD to explore all benches and reagent tables.', 'clear');
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  PUBLIC ACTIONS: PICK / DRAG / DROP / POUR
  // ═══════════════════════════════════════════════════════════════════

  public pick(ndc: THREE.Vector2): SandboxSelection | null {
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, true);
    for (const hit of hits) {
      let o: THREE.Object3D | null = hit.object;
      while (o) {
        const sel = o.userData.sandboxPick as SandboxSelection | undefined;
        if (sel) return sel;
        o = o.parent;
      }
    }
    return null;
  }

  public pickUp(sel: SandboxSelection): boolean {
    const obj = this.getObject(sel);
    if (!obj) return false;
    this.holding = sel;
    this.tilting = false;
    this.selected = sel;
    this.heldTargetPos.copy(obj.position);
    this.updateRings();
    labAudio.playClick();
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
    return true;
  }

  public moveHeldTo(pos: THREE.Vector3): void {
    if (this.holding) this.clearBalanceForMove(this.holding);
    let tx = THREE.MathUtils.clamp(pos.x, -SANDBOX_ROOM.halfW + 0.2, SANDBOX_ROOM.halfW - 0.2);
    let tz = THREE.MathUtils.clamp(pos.z, SANDBOX_ROOM.backZ + 0.2, SANDBOX_ROOM.frontZ - 0.2);
    const dx = tx - this.camera.position.x;
    const dz = tz - this.camera.position.z;
    const maxReach = 2.8;
    const dist = Math.hypot(dx, dz);
    if (dist > maxReach) {
      const s = maxReach / dist;
      tx = THREE.MathUtils.clamp(this.camera.position.x + dx * s, -SANDBOX_ROOM.halfW + 0.2, SANDBOX_ROOM.halfW - 0.2);
      tz = THREE.MathUtils.clamp(this.camera.position.z + dz * s, SANDBOX_ROOM.backZ + 0.2, SANDBOX_ROOM.frontZ - 0.2);
    }
    this.heldTargetPos.set(tx, CARRY_Y, tz);
  }

  public tiltHeld(active: boolean): void {
    if (!this.holding) {
      this.tilting = false;
      return;
    }
    if (active) {
      if (this.holding.type === 'burner' || this.holding.type === 'balance') return;
      if (this.holding.type === 'lighter') {
        if (!this.tilting) {
          this.tilting = true;
          labAudio.playClick();
          this.snapshotDirty = true;
        }
        return;
      }
      if (this.holding.type === 'bottle') {
        const b = this.bottles.get(this.holding.id);
        if (!b) return;
        if (!b.capOpen) {
          this.warn('Open the cap first (press E).');
          return;
        }
        if (b.stock <= 0.01) {
          this.warn(`The ${b.def.name} bottle is empty.`);
          return;
        }
      } else {
        const v = this.vessels.get(this.holding.id);
        if (!v) return;
        if (isEmpty(v.state)) {
          this.warn(`The ${v.state.name} is empty.`);
          return;
        }
      }
      if (!this.tilting) {
        this.tilting = true;
        labAudio.playLiquidPour();
      }
    } else {
      this.tilting = false;
    }
    this.snapshotDirty = true;
  }

  public toggleCap(): void {
    const sel =
      this.holding?.type === 'bottle'
        ? this.holding
        : this.selected?.type === 'bottle'
          ? this.selected
          : null;
    if (!sel) {
      this.warn('Pick up a chemical bottle to open or close its cap.');
      return;
    }
    const b = this.bottles.get(sel.id);
    if (!b) return;
    b.capOpen = !b.capOpen;
    labAudio.playClick();
    this.pushLog('', `${b.def.name} bottle: cap ${b.capOpen ? 'opened' : 'closed'}.`, 'message');
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
  }

  public dropHeld(keepPosition = false): void {
    if (!this.holding) return;
    const sel = this.holding;
    const obj = this.getObject(sel);
    this.tilting = false;
    this.holding = null;
    this.pourTargetId = null;
    this.pouringNow = false;
    this.pourStream.visible = false;
    this.landingMarker.visible = false;
    this.targetMarker.visible = false;
    if (!obj) {
      this.snapshotDirty = true;
      return;
    }
    if (keepPosition) {
      const restRotY = sel.type === 'bottle' ? (obj.userData.restRotY as number | undefined) ?? 0 : 0;
      obj.rotation.set(0, restRotY, 0);
      this.snapshotDirty = true;
      this.refreshSnapshot(true);
      return;
    }
    this.clearBalanceForMove(sel);
    const plan = this.computeDropPlan(sel, this.heldTargetPos.x, this.heldTargetPos.z);
    obj.position.set(plan.x, plan.y, plan.z);
    const dropRotY =
      sel.type === 'bottle'
        ? Math.atan2(this.camera.position.x - plan.x, this.camera.position.z - plan.z)
        : 0;
    obj.rotation.set(0, dropRotY, 0);
    if (sel.type === 'bottle') obj.userData.restRotY = dropRotY;
    obj.userData.home.set(plan.x, plan.y, plan.z);
    if (plan.snap === 'balance') {
      this.balanceObject = { type: sel.type, id: sel.id };
      labAudio.playScaleBeep();
      this.pushLog('', `Placed the ${this.nameOf(sel)} on the digital balance.`, 'message');
    } else {
      if (sel.type === 'vessel' || sel.type === 'bottle') labAudio.playGlassClink();
      else labAudio.playClick();
      if (plan.snap === 'burner') {
        const b = this.burner;
        if (b && !b.gasOn) this.warn('On the tripod. Switch the burner gas ON, then light it with the lighter.');
        else if (b && !b.lit) this.warn('On the tripod. Light the burner with the gas lighter.');
        else this.pushLog('', `Placed the ${this.nameOf(sel)} on the tripod.`, 'message');
      }
    }
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
  }

  private tiltAngleFor(sel: SandboxSelection): number {
    if (sel.type === 'lighter') return 0.42;
    if (sel.type === 'bottle') return 1.15;
    if (sel.type === 'vessel') {
      const v = this.vessels.get(sel.id);
      if (!v) return 1.1;
      switch (v.state.kind) {
        case 'flask':
          return 1.35;
        case 'tube':
          return 1.25;
        case 'round':
          return 1.2;
        case 'dish':
        case 'watch':
          return 0.95;
        default:
          return 1.05;
      }
    }
    return 0;
  }

  private findPourTarget(sel: SandboxSelection, pos: THREE.Vector3): VesselObj | null {
    let best: VesselObj | null = null;
    let bestDist = Infinity;
    for (const v of this.vessels.values()) {
      if (sel.type === 'vessel' && sel.id === v.id) continue;
      const d = Math.hypot(pos.x - v.group.position.x, pos.z - v.group.position.z);
      const reach = v.state.kind === 'tube' ? 0.085 : 0.13;
      if (d < reach && d < bestDist) {
        best = v;
        bestDist = d;
      }
    }
    return best;
  }

  /** Works out where a held item lands across any lab table, including rack, tripod and balance snaps. */
  private computeDropPlan(sel: SandboxSelection, rawX: number, rawZ: number): DropPlan {
    const radius = this.footprintOf(sel);
    const bench = findBenchForDrop(rawX, rawZ);
    const margin = Math.min(radius * 0.4, 0.05);
    const x = THREE.MathUtils.clamp(rawX, bench.usableMinX + margin, bench.usableMaxX - margin);
    const z = THREE.MathUtils.clamp(rawZ, bench.usableMinZ + margin, bench.usableMaxZ - margin);
    const plan: DropPlan = {
      x,
      y: bench.topY,
      z,
      snap: null,
      markerX: x,
      markerY: bench.topY + 0.008,
      markerZ: z,
      markerRadius: radius + 0.008,
      markerColor: MARKER_AMBER,
      returnHome: false,
    };

    if (sel.type === 'vessel') {
      const v = this.vessels.get(sel.id);
      if (v && v.state.kind === 'tube' && Math.hypot(rawX - RACK_X, rawZ - RACK_Z) < 0.14) {
        let prefer = 0;
        let bestDx = Infinity;
        RACK_SLOTS.forEach((off, i) => {
          const d = Math.abs(rawX - (RACK_X + off));
          if (d < bestDx) {
            bestDx = d;
            prefer = i;
          }
        });
        const slot = this.findFreeRackSlot(sel.id, prefer);
        if (slot !== null) {
          const px = RACK_X + RACK_SLOTS[slot];
          const py = BENCH_TOP_Y + 0.014;
          return {
            x: px,
            y: py,
            z: RACK_Z,
            snap: 'rack',
            markerX: px,
            markerY: py + 0.006,
            markerZ: RACK_Z,
            markerRadius: 0.03,
            markerColor: MARKER_GREEN,
            returnHome: false,
          };
        }
      }
      if (v && this.burner && this.burner.group.position.y <= BENCH_TOP_Y + 0.05) {
        const bx = this.burner.group.position.x;
        const bz = this.burner.group.position.z;
        if (Math.hypot(rawX - bx, rawZ - bz) < 0.09) {
          const py = BENCH_TOP_Y + this.burner.visual.topY;
          return {
            x: bx,
            y: py,
            z: bz,
            snap: 'burner',
            markerX: bx,
            markerY: py + 0.005,
            markerZ: bz,
            markerRadius: 0.052,
            markerColor: MARKER_GREEN,
            returnHome: false,
          };
        }
      }
    }

    if ((sel.type === 'vessel' || sel.type === 'bottle') && this.balance && this.balance.group.position.y <= BENCH_TOP_Y + 0.05) {
      const bal = this.balance.group.position;
      if (!this.balanceObject && Math.hypot(rawX - bal.x, rawZ - bal.z) < 0.16) {
        const py = bal.y + BALANCE_PAN_LIFT;
        return {
          x: bal.x,
          y: py,
          z: bal.z,
          snap: 'balance',
          markerX: bal.x,
          markerY: py + 0.006,
          markerZ: bal.z,
          markerRadius: 0.084,
          markerColor: MARKER_GREEN,
          returnHome: false,
        };
      }
    }

    if (this.isOccupied(x, z, radius, sel)) {
      const spot = this.findNearestFreeSpotOnBench(bench, x, z, radius, sel);
      if (spot) {
        plan.x = spot.x;
        plan.z = spot.z;
      } else {
        const obj = this.getObject(sel);
        const home = obj?.userData.home as THREE.Vector3 | undefined;
        plan.x = home ? home.x : bench.cx;
        plan.z = home ? home.z : bench.cz;
        plan.y = home ? Math.max(BENCH_TOP_Y, home.y) : BENCH_TOP_Y;
        plan.returnHome = true;
        plan.markerColor = MARKER_RED;
      }
      plan.markerX = plan.x;
      plan.markerY = plan.y + 0.008;
      plan.markerZ = plan.z;
    }
    return plan;
  }

  /** Takes an item off the balance when it is dragged away. */
  private clearBalanceForMove(sel: SandboxSelection): void {
    if (!this.balanceObject) return;
    if (this.balanceObject.type === sel.type && this.balanceObject.id === sel.id) {
      this.balanceObject = null;
      this.snapshotDirty = true;
      return;
    }
    if (sel.type === 'balance') {
      const weighed = this.getObject(this.balanceObject);
      if (weighed) {
        weighed.position.y = BENCH_TOP_Y;
        weighed.userData.home.copy(weighed.position);
      }
      this.balanceObject = null;
      this.snapshotDirty = true;
    }
  }

  private nameOf(sel: SandboxSelection): string {
    if (sel.type === 'vessel') return this.vessels.get(sel.id)?.state.name ?? 'vessel';
    if (sel.type === 'bottle') return this.bottles.get(sel.id)?.def.name ?? 'bottle';
    if (sel.type === 'burner') return 'Bunsen burner';
    if (sel.type === 'lighter') return 'gas lighter';
    if (sel.type === 'balance') return 'digital balance';
    if (isProbeType(sel.type)) return PROBE_NAMES[sel.type];
    return 'apparatus';
  }

  /** Ring 1 shows where the held item will land. Ring 2 marks a pour or ignition target. */
  private updateLandingMarker(): void {
    const sel = this.holding;
    if (!sel) {
      this.landingMarker.visible = false;
      this.targetMarker.visible = false;
      return;
    }
    const pulse = 1 + Math.sin(this.elapsed * 5.5) * 0.06;
    const plan = this.computeDropPlan(sel, this.heldTargetPos.x, this.heldTargetPos.z);
    this.landingMarker.visible = true;
    this.landingMarker.position.set(plan.markerX, plan.markerY, plan.markerZ);
    this.landingMarker.scale.setScalar(plan.markerRadius * pulse);
    this.landingMaterial.color.setHex(plan.markerColor);
    this.landingMaterial.opacity = 0.8 + Math.sin(this.elapsed * 5.5) * 0.15;

    let tx: number | null = null;
    let ty = 0;
    let tz = 0;
    let tr = 0.031;
    let tc = MARKER_GREEN;
    if (sel.type === 'vessel' || sel.type === 'bottle') {
      const obj = this.getObject(sel);
      const target = obj ? this.findPourTarget(sel, obj.position) : null;
      if (target) {
        tx = target.group.position.x;
        ty = target.group.position.y + target.visual.mouthY + 0.006;
        tz = target.group.position.z;
        tr = 0.031;
        if (sel.type === 'bottle') {
          const b = this.bottles.get(sel.id);
          tc = !b || b.stock <= 0.01 ? MARKER_AMBER : b.capOpen ? MARKER_GREEN : MARKER_CYAN;
        } else {
          const src = this.vessels.get(sel.id);
          tc = src && !isEmpty(src.state) ? MARKER_GREEN : MARKER_AMBER;
        }
      }
    } else if (sel.type === 'lighter' && this.burner && this.burner.group.position.y <= BENCH_TOP_Y + 0.05) {
      const bx = this.burner.group.position.x;
      const bz = this.burner.group.position.z;
      if (Math.hypot(this.heldTargetPos.x - bx, this.heldTargetPos.z - bz) < 0.13) {
        tx = bx;
        ty = BENCH_TOP_Y + this.burner.visual.topY + 0.005;
        tz = bz;
        tr = 0.05;
        tc = this.burner.gasOn ? MARKER_GREEN : MARKER_CYAN;
      }
    } else if (isProbeType(sel.type)) {
      const target = this.findNearestVesselForProbe(this.heldTargetPos.x, this.heldTargetPos.z, 0.19);
      if (target) {
        tx = target.group.position.x;
        ty = target.group.position.y + target.visual.mouthY + 0.006;
        tz = target.group.position.z;
        tr = 0.038;
        tc = MARKER_GREEN;
      }
    }
    if (tx === null) {
      this.targetMarker.visible = false;
      return;
    }
    this.targetMarker.visible = true;
    this.targetMarker.position.set(tx, ty, tz);
    this.targetMarker.scale.setScalar(tr * (2 - pulse));
    this.targetMaterial.color.setHex(tc);
    this.targetMaterial.opacity = 0.85 + Math.sin(this.elapsed * 5.5 + 0.4) * 0.12;
  }

  private createPourFx(): void {
    this.pourStreamMat = new THREE.MeshPhysicalMaterial({
      color: 0xaad7e6,
      roughness: 0.05,
      metalness: 0,
      transmission: 0.82,
      thickness: 0.008,
      ior: 1.333,
      transparent: true,
      opacity: 0.95,
      attenuationColor: new THREE.Color(0x63b0c5),
      attenuationDistance: 0.08,
      depthWrite: false,
      envMapIntensity: 1.1,
      side: THREE.DoubleSide,
    });
    this.pourStream = new THREE.Mesh(new THREE.BufferGeometry(), this.pourStreamMat);
    this.pourStream.visible = false;
    this.pourStream.renderOrder = 4;
    this.pourStream.raycast = () => {};
    this.dynamicGroup.add(this.pourStream);

    const dropCount = 54;
    this.pourDropPos = new Float32Array(dropCount * 3);
    for (let i = 0; i < dropCount; i++) {
      this.pourDropPos[i * 3 + 1] = -10;
      this.pourDropSeeds.push({ t: Math.random() * 1.2, speed: 2.4 + Math.random() * 2.2, ox: Math.random() * 2 - 1, oz: Math.random() * 2 - 1 });
    }
    this.pourDropGeo = new THREE.BufferGeometry();
    this.pourDropGeo.setAttribute('position', new THREE.BufferAttribute(this.pourDropPos, 3));
    this.pourDropMat = new THREE.PointsMaterial({
      color: 0xaad7e6,
      map: flameGlowTexture(),
      size: 0.0065,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      sizeAttenuation: true,
      toneMapped: false,
    });
    this.pourDrops = new THREE.Points(this.pourDropGeo, this.pourDropMat);
    this.pourDrops.frustumCulled = false;
    this.pourDrops.visible = false;
    this.pourDrops.raycast = () => {};
    this.dynamicGroup.add(this.pourDrops);

    this.pourRippleMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    this.pourRipple = new THREE.Mesh(new THREE.RingGeometry(0.75, 1, 32), this.pourRippleMat);
    this.pourRipple.rotation.x = -Math.PI / 2;
    this.pourRipple.visible = false;
    this.pourRipple.raycast = () => {};
    this.dynamicGroup.add(this.pourRipple);
  }

  private updatePouring(dt: number): void {
    const prevTarget = this.pourTargetId;
    const prevPouring = this.pouringNow;
    this.pourTargetId = null;
    this.pouringNow = false;
    this.pourDropSpawn = false;
    this.pourStream.visible = false;
    this.pourActive = false;
    this.pourStep(dt);
    if (!this.pourActive) this.pourRipple.visible = false;
    this.updatePourDrops(dt);
    if (prevTarget !== this.pourTargetId || prevPouring !== this.pouringNow) this.snapshotDirty = true;
  }

  private updatePourDrops(dt: number): void {
    if (!this.pourDrops.visible && !this.pourDropSpawn) return;
    const start = this.pourStart;
    const end = this.pourEnd;
    if (this.pourDropSpawn) this.pourDrops.visible = true;
    let anyInFlight = false;
    for (let i = 0; i < this.pourDropSeeds.length; i++) {
      const seed = this.pourDropSeeds[i];
      const n = i * 3;
      if (seed.t >= 1) {
        if (!this.pourDropSpawn) {
          this.pourDropPos[n + 1] = -10;
          continue;
        }
        seed.t = 0;
        seed.ox = Math.random() * 2 - 1;
        seed.oz = Math.random() * 2 - 1;
        seed.speed = (this.pourLiquid ? 2.6 : 2.0) + Math.random() * 2.0;
      }
      seed.t = Math.min(1.05, seed.t + seed.speed * dt);
      const s = Math.min(1, seed.t);
      let x: number;
      let y: number;
      let z: number;
      if (this.pourLiquid) {
        // Droplets leave the spout, curve over, then fall into the vessel.
        const arc = Math.pow(s, 1.45);
        const back = Math.pow(1 - s, 2.2);
        x = end.x + (start.x - end.x) * back + seed.ox * 0.006 * (1 - s);
        z = end.z + (start.z - end.z) * back + seed.oz * 0.006 * (1 - s);
        y = start.y + (end.y - start.y) * arc;
      } else {
        // Solid grains drop under gravity and scatter into a small heap.
        const tx = end.x + seed.ox * 0.018;
        const tz = end.z + seed.oz * 0.018;
        x = start.x + (tx - start.x) * s;
        z = start.z + (tz - start.z) * s;
        y = start.y + (end.y - start.y) * (0.35 * s + 0.65 * s * s);
      }
      this.pourDropPos[n] = x;
      this.pourDropPos[n + 1] = y;
      this.pourDropPos[n + 2] = z;
      if (seed.t < 1) anyInFlight = true;
    }
    (this.pourDropGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    if (!this.pourDropSpawn && !anyInFlight) this.pourDrops.visible = false;
    if (this.pourRipple.visible) {
      const phase = (this.elapsed * 4.2) % 1;
      this.pourRipple.scale.setScalar(0.014 + phase * 0.024);
      this.pourRippleMat.opacity = (1 - phase) * 0.6;
    }
  }

  private pourStep(dt: number): void {
    if (!this.holding) return;
    if (this.holding.type !== 'vessel' && this.holding.type !== 'bottle') return;
    const heldObj = this.getObject(this.holding);
    if (!heldObj) return;

    const target = this.findPourTarget(this.holding, heldObj.position);
    if (!target) {
      if (this.tilting) this.warn('Hold the vessel over another vessel to pour.');
      return;
    }
    this.pourTargetId = target.id;

    if (!this.tilting) return;

    if (this.holding.type === 'bottle') {
      const b = this.bottles.get(this.holding.id);
      if (!b) return;
      if (!b.capOpen) return;
      if (b.stock <= 0.01) {
        this.warn(`The ${b.def.name} bottle is empty.`);
        return;
      }
      const isLiquid = b.def.state === 'liquid';
      const room = isLiquid ? Math.max(0, target.state.capacityMl - totalLiquid(target.state)) : 50;
      if (room <= 0.05) {
        this.warn(`The ${target.state.name} is full.`);
        return;
      }
      const rate = isLiquid ? 10 : 5;
      const amount = Math.min(rate * dt, b.stock, room);
      if (amount <= 0.0001) return;
      const events = addChemical(target.state, b.def.id, amount, { silent: true });
      b.stock = Math.max(0, b.stock - amount);
      this.applyEvents(target.id, events);
      this.pouringNow = true;
      this.showStream(heldObj, target, b.def.color, isLiquid);
      if (b.stock <= 0.01) {
        this.pushLog('', `The ${b.def.name} bottle is empty.`, 'message');
        this.tilting = false;
      }
    } else if (this.holding.type === 'vessel') {
      const src = this.vessels.get(this.holding.id);
      if (!src) return;
      if (isEmpty(src.state)) {
        this.warn(`The ${src.state.name} is empty.`);
        return;
      }
      const events = transferContents(src.state, target.state, 8 * dt, { silent: true });
      if (events.length > 0) this.applyEvents(target.id, events);
      this.pouringNow = true;
      const hasLiquid = totalLiquid(src.state) > 0.01;
      let solidColor: string | null = null;
      for (const [id, amt] of Object.entries(src.state.contents)) {
        const def = CHEMICAL_MAP[id];
        if (def?.state === 'solid' && amt > 0.05) {
          solidColor = def.color;
          break;
        }
      }
      this.showStream(heldObj, target, hasLiquid ? src.state.color : solidColor ?? src.state.color, hasLiquid);
      if (isEmpty(src.state)) {
        this.pushLog('', `The ${src.state.name} is empty.`, 'message');
        this.tilting = false;
      }
    }
    this.snapshotDirty = true;
  }

  private showStream(heldObj: THREE.Object3D, target: VesselObj, color: string, isLiquid: boolean): void {
    heldObj.updateMatrixWorld(true);
    const mouthY = (heldObj.userData.mouthY as number | undefined) ?? 0.15;
    const start = new THREE.Vector3(0, mouthY, 0);
    heldObj.localToWorld(start);
    const surfaceY =
      target.group.position.y +
      target.visual.liquidBaseY +
      Math.max(0.006, target.displayFill * target.visual.liquidMaxH);
    const floorY = target.group.position.y + target.visual.liquidBaseY + 0.008;
    const end = new THREE.Vector3(target.group.position.x, isLiquid ? surfaceY : floorY, target.group.position.z);
    this.pourStart.copy(start);
    this.pourEnd.copy(end);
    this.pourActive = true;
    this.pourDropSpawn = true;
    this.pourLiquid = isLiquid;

    const mat = this.pourStreamMat;
    mat.color.set(color);
    mat.attenuationColor.set(color);
    this.pourDropMat.color.set(color);
    this.pourDropMat.size = isLiquid ? 0.006 : 0.008;

    if (isLiquid) {
      // Smooth curved liquid stream: leaves the spout, arcs over and drops straight into the vessel.
      const dx = end.x - start.x;
      const dz = end.z - start.z;
      const p1 = new THREE.Vector3(start.x + dx * 0.05, start.y - 0.02, start.z + dz * 0.05);
      const p2 = new THREE.Vector3(start.x + dx * 0.45, start.y + (end.y - start.y) * 0.35, start.z + dz * 0.45);
      const p3 = new THREE.Vector3(end.x, end.y + 0.012, end.z);
      const curve = new THREE.CatmullRomCurve3([start, p1, p2, p3], false, 'catmullrom', 0.35);
      this.pourStream.geometry.dispose();
      const len = Math.max(0.02, start.distanceTo(end));
      const radius = THREE.MathUtils.clamp(0.0024 + 0.0007 * len, 0.0024, 0.0044);
      this.pourStream.geometry = new THREE.TubeGeometry(curve, 18, radius, 8, false);
      this.pourStream.visible = true;
    } else {
      this.pourStream.visible = false;
    }

    this.pourRipple.visible = isLiquid;
    this.pourRipple.position.set(end.x, end.y + 0.0015, end.z);
    this.pourRippleMat.color.set(color);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  CAMERA
  // ═══════════════════════════════════════════════════════════════════

  public orbitUserLook(dx: number, dy: number): void {
    const offset = this.cameraLookAt.clone().sub(this.camera.position);
    const radius = Math.max(offset.length(), 0.25);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta -= dx * 0.0032;
    spherical.phi = THREE.MathUtils.clamp(spherical.phi + dy * 0.0028, 0.45, 2.45);
    offset.setFromSpherical(spherical).setLength(radius);
    this.cameraLookAt.copy(this.camera.position).add(offset);
    this.camera.lookAt(this.cameraLookAt);
  }

  public getZoom(): number {
    return this.zoomFactor;
  }

  public zoomBy(factor: number, ndc?: THREE.Vector2): boolean {
    const prev = this.zoomFactor;
    const next = THREE.MathUtils.clamp(prev * factor, MIN_ZOOM, MAX_ZOOM);
    const zoomChanged = Math.abs(next - prev) >= 0.0005;
    const wantsAim = !!ndc && factor > 1 && zoomChanged;
    if (!zoomChanged) return false;

    let aimDir: THREE.Vector3 | null = null;
    if (wantsAim && ndc) {
      aimDir = new THREE.Vector3(ndc.x, ndc.y, 0.5)
        .unproject(this.camera)
        .sub(this.camera.position)
        .normalize();
    }

    this.zoomFactor = next;
    this.camera.fov = BASE_FOV / next;
    this.camera.updateProjectionMatrix();

    if (aimDir) {
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      const ratio = Math.max(next / prev, 1.0001);
      const k = THREE.MathUtils.clamp((ratio - 1) * 0.85, 0.03, 0.42);
      forward.lerp(aimDir, k).normalize();
      const dist = this.camera.position.distanceTo(this.cameraLookAt);
      this.cameraLookAt.copy(this.camera.position).addScaledVector(forward, dist);
      this.camera.lookAt(this.cameraLookAt);
    }
    return true;
  }

  public resetZoom(): void {
    this.zoomFactor = 1;
    this.camera.fov = BASE_FOV;
    this.camera.updateProjectionMatrix();
  }

  public resetView(): void {
    this.camera.position.copy(CAM_START);
    this.cameraLookAt.copy(CAM_LOOK);
    this.camera.lookAt(this.cameraLookAt);
    this.resetZoom();
  }

  /** Moves the player through the laboratory room using WASD / Arrow keys while carrying any held item. */
  public movePlayer(forwardInput: number, rightInput: number, delta: number, sprint = false): void {
    if (forwardInput === 0 && rightInput === 0) return;
    const dt = Math.min(Math.max(delta, 0.001), 0.05);
    const forward = new THREE.Vector3();
    this.camera.getWorldDirection(forward);
    forward.y = 0;
    if (forward.lengthSq() < 1e-6) forward.set(0, 0, -1);
    forward.normalize();
    const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();

    const move = new THREE.Vector3()
      .addScaledVector(forward, forwardInput)
      .addScaledVector(right, rightInput);
    if (move.lengthSq() < 1e-6) return;
    move.normalize();

    const speed = sprint ? 3.2 : 1.9;
    const prevX = this.camera.position.x;
    const prevZ = this.camera.position.z;
    const clamped = clampPlayerPosition(prevX + move.x * speed * dt, prevZ + move.z * speed * dt, 0.34);
    const dx = clamped.x - prevX;
    const dz = clamped.z - prevZ;
    if (Math.abs(dx) < 1e-6 && Math.abs(dz) < 1e-6) return;

    this.camera.position.x += dx;
    this.camera.position.z += dz;
    this.cameraLookAt.x += dx;
    this.cameraLookAt.z += dz;
    if (this.shakeActive) {
      this.shakeBasePos.x += dx;
      this.shakeBasePos.z += dz;
    } else {
      this.camera.lookAt(this.cameraLookAt);
    }

    if (this.holding) {
      this.heldTargetPos.x = THREE.MathUtils.clamp(
        this.heldTargetPos.x + dx,
        -SANDBOX_ROOM.halfW + 0.2,
        SANDBOX_ROOM.halfW - 0.2
      );
      this.heldTargetPos.z = THREE.MathUtils.clamp(
        this.heldTargetPos.z + dz,
        SANDBOX_ROOM.backZ + 0.2,
        SANDBOX_ROOM.frontZ - 0.2
      );
    }
  }

  public focusWhiteboard(): void {
    this.camera.position.set(0, 1.82, -1.48);
    this.cameraLookAt.set(0, 1.96, SANDBOX_ROOM.backZ + 0.03);
    this.camera.lookAt(this.cameraLookAt);
    this.resetZoom();
  }

  public focusPeriodicTable(): void {
    this.camera.position.set(3.52, 1.62, 3.72);
    this.cameraLookAt.set(SANDBOX_ROOM.halfW - 0.05, 1.62, 3.72);
    this.camera.lookAt(this.cameraLookAt);
    this.resetZoom();
  }

  public pickPeriodicElement(ndc: THREE.Vector2): number | null {
    const pt = this.roomHandles?.periodicTable;
    if (!pt || pt.hitMeshes.length === 0) return null;
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(pt.hitMeshes, false);
    const hit = hits[0];
    if (!hit) return null;
    const num = hit.object.userData.periodicElementNumber as number | undefined;
    return typeof num === 'number' ? num : null;
  }

  public setHoveredPeriodicElement(atomicNumber: number | null): void {
    this.roomHandles?.periodicTable.setHoveredElement(atomicNumber);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  LIGHTS & INTERACTIVE WHITEBOARD
  // ═══════════════════════════════════════════════════════════════════

  public isLightsEnabled(): boolean {
    return this.lightingRig.isLightsEnabled();
  }

  public setLightsEnabled(on: boolean): void {
    this.lightingRig.setLightsEnabled(on);
    if (this.renderer) {
      this.renderer.toneMappingExposure = on ? 0.96 : 0.84;
    }
    labAudio.playClick();
    this.pushLog('', `Lab lights turned ${on ? 'ON' : 'OFF (practical dim mode)'}.`, 'message');
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
  }

  public toggleLights(): boolean {
    const next = !this.lightingRig.isLightsEnabled();
    this.setLightsEnabled(next);
    return next;
  }

  public pickLightSwitch(ndc: THREE.Vector2): boolean {
    const sw = this.roomHandles?.lightSwitchMesh;
    if (!sw) return false;
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObject(sw.parent ?? sw, true);
    return hits.length > 0 && Boolean(hits[0].object.userData.sandboxLightSwitch);
  }

  public pickWhiteboardUV(ndc: THREE.Vector2): { u: number; v: number } | null {
    const wb = this.roomHandles?.whiteboard;
    if (!wb) return null;
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObject(wb.mesh, false);
    const hit = hits[0];
    if (!hit || !hit.uv) return null;
    return { u: hit.uv.x, v: hit.uv.y };
  }

  public drawWhiteboardSegment(u0: number, v0: number, u1: number, v1: number, color: string, size: number): void {
    this.roomHandles?.whiteboard.drawSegment(u0, v0, u1, v1, color, size);
  }

  public clearWhiteboard(): void {
    this.roomHandles?.whiteboard.clear();
    labAudio.playClick();
    this.pushLog('', 'Cleared the practical whiteboard.', 'message');
    this.snapshotDirty = true;
    this.refreshSnapshot(true);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  EVENTS, LOG, SNAPSHOT
  // ═══════════════════════════════════════════════════════════════════

  private pushLog(vesselId: string, text: string, kind: string): void {
    this.log.push({ id: ++this.logSeq, text, kind, vesselId });
    if (this.log.length > 14) this.log.splice(0, this.log.length - 14);
  }

  private warn(text: string): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this.lastWarnText === text && now - this.lastWarnAt < 2500) return;
    this.lastWarnText = text;
    this.lastWarnAt = now;
    this.onMessage?.(text);
    this.pushLog('', text, 'message');
  }

  private applyEvents(vesselId: string, events: SandboxEvent[]): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    for (const event of events) {
      let dup = false;
      if (event.text) {
        const last = this.recentEventAt.get(event.text) ?? -Infinity;
        dup = now - last < 1400;
        if (!dup) {
          this.recentEventAt.set(event.text, now);
          if (this.recentEventAt.size > 60) {
            for (const [key, at] of this.recentEventAt) {
              if (now - at > 5000) this.recentEventAt.delete(key);
            }
          }
        }
      }
      if (event.text && !dup) this.pushLog(vesselId, event.text, event.kind);
      if (event.kind === 'explosion') {
        const v = this.vessels.get(vesselId);
        if (v) this.spawnExplosion(v, event.intensity ?? 1, event.color);
        labAudio.playExplosion();
      } else if (dup) {
        // Skip repeated sounds while a slow pour keeps triggering the same reaction.
      } else if (event.kind === 'reaction' || event.kind === 'precipitate') {
        labAudio.playBotChime();
      } else if (event.kind === 'gas' || event.kind === 'boil' || event.kind === 'extinguish' || event.kind === 'fire') {
        labAudio.playFizz();
      }
    }
    if (events.length > 0) this.snapshotDirty = true;
  }

  private updateRings(): void {
    const held = this.holding;
    const isHeld = (type: SandboxObjectType, id: string) => held?.type === type && held.id === id;
    for (const v of this.vessels.values()) {
      v.visual.ring.visible = this.selected?.type === 'vessel' && this.selected.id === v.id && !isHeld('vessel', v.id);
    }
    for (const b of this.bottles.values()) {
      b.visual.ring.visible = this.selected?.type === 'bottle' && this.selected.id === b.id && !isHeld('bottle', b.id);
    }
    if (this.burner) {
      this.burner.visual.ring.visible =
        this.selected?.type === 'burner' && this.selected.id === this.burner.id && !isHeld('burner', this.burner.id);
    }
    if (this.lighter) {
      this.lighter.visual.ring.visible =
        this.selected?.type === 'lighter' && this.selected.id === this.lighter.id && !isHeld('lighter', this.lighter.id);
    }
    if (this.balance) {
      this.balance.visual.ring.visible =
        this.selected?.type === 'balance' && this.selected.id === this.balance.id && !isHeld('balance', this.balance.id);
    }
    for (const p of this.probes.values()) {
      p.visual.ring.visible = this.selected?.type === p.kind && this.selected.id === p.id && !isHeld(p.kind, p.id);
    }
  }

  private buildSnapshot(): SandboxSnapshot {
    const vessels: SandboxVesselInfo[] = [...this.vessels.values()].map((v) => {
      const s = v.state;
      return {
        id: v.id,
        name: s.name,
        kind: s.kind,
        capacityMl: s.capacityMl,
        volumeMl: round1(totalLiquid(s)),
        solidsG: round1(totalSolids(s)),
        massG: round1(totalMass(s)),
        temperature: Math.round(s.temperature),
        heatPower: s.heatOn ? s.heatPower : 0,
        pH: s.pH,
        color: s.color,
        contents: describeContents(s),
        precipitate: s.precipitate?.label ?? null,
        precipitateColor: s.precipitate?.color ?? null,
        gas: s.gas?.label ?? null,
        flame: s.flame,
        flameColor: s.flameColor,
        heatOn: s.heatOn,
        boiling: s.boiling,
        boilingLiquid: s.boilingLiquid ? CHEMICAL_MAP[s.boilingLiquid]?.name ?? s.boilingLiquid : null,
        onBurner:
          !(this.holding?.type === 'vessel' && this.holding.id === v.id) &&
          !!this.burner &&
          this.burner.group.position.y <= BENCH_TOP_Y + 0.05 &&
          v.group.position.y > BENCH_TOP_Y + 0.05 &&
          Math.hypot(
            v.group.position.x - this.burner.group.position.x,
            v.group.position.z - this.burner.group.position.z
          ) < 0.07,
        empty: isEmpty(s),
        footprint: v.visual.footprint,
      };
    });

    const bottles: SandboxBottleInfo[] = [...this.bottles.values()].map((b) => ({
      id: b.id,
      chemicalId: b.def.id,
      name: b.def.name,
      formula: b.def.formula,
      state: b.def.state,
      color: b.def.color,
      stock: round1(b.stock),
      capacity: b.capacity,
      unit: b.def.state === 'liquid' ? 'mL' : 'g',
      capOpen: b.capOpen,
      hazard: b.def.hazard ?? null,
      category: b.def.category,
      appearance: b.def.appearance ?? (b.def.state === 'liquid' ? 'clear, colourless solution' : 'solid reagent'),
      density: b.def.density,
      meltingPoint: b.def.meltingPoint ?? null,
      boilingPoint: b.def.boilingPoint ?? null,
      volatility: b.def.volatility ?? null,
    }));

    let pourTarget: SandboxPourTarget | null = null;
    if (this.pourTargetId) {
      const t = this.vessels.get(this.pourTargetId);
      if (t) {
        let sourceName = '';
        let sourceAmount = 0;
        let sourceUnit: 'mL' | 'g' = 'mL';
        if (this.holding?.type === 'bottle') {
          const b = this.bottles.get(this.holding.id);
          if (b) {
            sourceName = b.def.name;
            sourceAmount = round1(b.stock);
            sourceUnit = b.def.state === 'liquid' ? 'mL' : 'g';
          }
        } else if (this.holding?.type === 'vessel') {
          const v = this.vessels.get(this.holding.id);
          if (v) {
            sourceName = v.state.name;
            sourceAmount = round1(totalLiquid(v.state) + totalSolids(v.state));
            sourceUnit = 'mL';
          }
        }
        pourTarget = {
          vesselId: t.id,
          vesselName: t.state.name,
          capacityMl: t.state.capacityMl,
          volumeMl: round1(totalLiquid(t.state)),
          color: t.state.color,
          sourceName,
          sourceAmount,
          sourceUnit,
          pouring: this.pouringNow,
        };
      }
    }

    const burnerInfo: SandboxBurnerInfo | null = this.burner
      ? {
          id: this.burner.id,
          gasOn: this.burner.gasOn,
          lit: this.burner.lit,
          power: Math.round(this.burner.power * 100) / 100,
        }
      : null;
    const lighterInfo: SandboxLighterInfo | null = this.lighter ? { id: this.lighter.id } : null;
    const balanceInfo: SandboxBalanceInfo | null = this.balance
      ? {
          id: this.balance.id,
          readingG: Math.round(this.balanceMass() * 100) / 100,
          objectName: this.balanceObject ? this.nameOf(this.balanceObject) : null,
        }
      : null;
    const probesInfo: SandboxProbeInfo[] = [...this.probes.values()].map((p) => ({
      id: p.id,
      kind: p.kind,
      name: PROBE_NAMES[p.kind],
      readout: p.readout,
      statusLabel: p.statusLabel,
      targetVesselName: p.targetVesselName,
    }));

    return {
      vessels,
      bottles,
      hasBurner: !!this.burner,
      burner: burnerInfo,
      lighter: lighterInfo,
      balance: balanceInfo,
      probes: probesInfo,
      selected: this.selected ? { ...this.selected } : null,
      holding: this.holding ? { ...this.holding } : null,
      pourTarget,
      lightsOn: this.lightingRig.isLightsEnabled(),
      log: this.log.slice(-8),
    };
  }

  private refreshSnapshot(force: boolean): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!force && now - this.lastSnapshotAt < 160) return;
    const snap = this.buildSnapshot();
    const key = JSON.stringify(snap);
    if (!force && key === this.lastSnapshotKey) return;
    this.lastSnapshotKey = key;
    this.lastSnapshotAt = now;
    this.snapshotDirty = false;
    this.onStateChange?.(snap);
  }

  public emitNow(): void {
    this.refreshSnapshot(true);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  EFFECTS
  // ═══════════════════════════════════════════════════════════════════

  private spawnExplosion(v: VesselObj, intensity: number, color?: string): void {
    const s = Math.max(0.6, Math.min(1.4, intensity));
    const pos = new THREE.Vector3(
      v.group.position.x,
      v.group.position.y + v.visual.mouthY + 0.04,
      v.group.position.z
    );
    const group = new THREE.Group();
    group.position.copy(pos);

    if (!this.explosionRingGeo) this.explosionRingGeo = new THREE.RingGeometry(0.72, 1, 48);
    const ringGeo = this.explosionRingGeo;
    const base = new THREE.Color(color ?? '#ffb347');
    const glowMap = flameGlowTexture();

    // Soft billboard fireball layers: white-hot core, burning gas in the reaction
    // colour and a darker cooling shell of hot gas.
    const coreMat = new THREE.SpriteMaterial({
      map: glowMap,
      color: 0xfff8e6,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const core = new THREE.Sprite(coreMat);
    core.scale.set(0.06 * s, 0.06 * s, 1);

    const fireballMat = new THREE.SpriteMaterial({
      map: glowMap,
      color: base.clone().lerp(EXPLOSION_WHITE, 0.35),
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const fireball = new THREE.Sprite(fireballMat);
    fireball.scale.set(0.1 * s, 0.1 * s, 1);

    const outerBallMat = new THREE.SpriteMaterial({
      map: glowMap,
      color: base.clone().lerp(EXPLOSION_DEEP, 0.45),
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    });
    const outerBall = new THREE.Sprite(outerBallMat);
    outerBall.scale.set(0.14 * s, 0.14 * s, 1);

    const ringMat = new THREE.MeshBasicMaterial({
      color: base.clone().lerp(EXPLOSION_WHITE, 0.4),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.01;
    ring.scale.setScalar(0.06);
    ring.raycast = () => {};
    group.add(outerBall, fireball, core, ring);

    // Sparks fly out in all directions.
    const sparkCount = Math.round(30 + 14 * s);
    const sparkPos = new Float32Array(sparkCount * 3);
    const sparkVel = new Float32Array(sparkCount * 3);
    for (let i = 0; i < sparkCount; i++) {
      const n = i * 3;
      const theta = Math.random() * Math.PI * 2;
      const up = Math.random() * 0.9 + 0.1;
      const flat = Math.sqrt(Math.max(0, 1 - up * up));
      const speed = (0.45 + Math.random() * 0.95) * s;
      sparkVel[n] = Math.cos(theta) * flat * speed;
      sparkVel[n + 1] = up * speed + 0.15;
      sparkVel[n + 2] = Math.sin(theta) * flat * speed;
    }
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: base.clone().lerp(EXPLOSION_WHITE, 0.55),
      map: flameGlowTexture(),
      size: 0.018 + 0.008 * s,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
      toneMapped: false,
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    sparks.frustumCulled = false;
    sparks.raycast = () => {};
    group.add(sparks);

    // Dark smoke rises and spreads after the flash.
    const smokeCount = Math.round(10 + 8 * s);
    const smokePos = new Float32Array(smokeCount * 3);
    const smokeVel = new Float32Array(smokeCount * 3);
    for (let i = 0; i < smokeCount; i++) {
      const n = i * 3;
      const theta = Math.random() * Math.PI * 2;
      const rad = Math.random() * 0.03 * s;
      smokePos[n] = Math.cos(theta) * rad;
      smokePos[n + 1] = Math.random() * 0.02;
      smokePos[n + 2] = Math.sin(theta) * rad;
      smokeVel[n] = (Math.random() - 0.5) * 0.16 * s;
      smokeVel[n + 1] = 0.16 + Math.random() * 0.22;
      smokeVel[n + 2] = (Math.random() - 0.5) * 0.16 * s;
    }
    const smokeGeo = new THREE.BufferGeometry();
    smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePos, 3));
    const smokeMat = new THREE.PointsMaterial({
      color: 0x59606a,
      map: flameGlowTexture(),
      size: 0.075 + 0.02 * s,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      sizeAttenuation: true,
    });
    const smoke = new THREE.Points(smokeGeo, smokeMat);
    smoke.frustumCulled = false;
    smoke.raycast = () => {};
    group.add(smoke);

    this.dynamicGroup.add(group);
    this.explosions.push({
      group,
      core,
      coreMat,
      fireball,
      fireballMat,
      outerBall,
      outerBallMat,
      ring,
      ringMat,
      sparks,
      sparkMat,
      sparkGeo,
      sparkPos,
      sparkVel,
      sparkCount,
      smoke,
      smokeMat,
      smokeGeo,
      smokePos,
      smokeVel,
      smokeCount,
      t: 0,
      duration: 0.95 + 0.25 * s,
      intensity: s,
    });
    this.shakeBasePos.copy(this.camera.position);
    this.shakeTime = 0.55;
    this.shakeAmp = 0.016 * s;
    v.state.smoke = Math.max(v.state.smoke, 0.9);
    this.onExplosion?.(s);
  }

  private removeExplosion(fx: ExplosionFx): void {
    this.dynamicGroup.remove(fx.group);
    fx.coreMat.dispose();
    fx.fireballMat.dispose();
    fx.outerBallMat.dispose();
    fx.ringMat.dispose();
    fx.sparkMat.dispose();
    fx.sparkGeo.dispose();
    fx.smokeMat.dispose();
    fx.smokeGeo.dispose();
  }

  // ═══════════════════════════════════════════════════════════════════
  //  FRAME UPDATE
  // ═══════════════════════════════════════════════════════════════════

  public update(delta: number): void {
    if (this.disposed) return;
    const dt = Math.min(Math.max(delta, 0.001), 0.05);
    this.elapsed += dt;

    // Smooth carry + tilt of the held item.
    if (this.holding) {
      const obj = this.getObject(this.holding);
      if (obj) {
        obj.position.lerp(this.heldTargetPos, 1 - Math.exp(-18 * dt));
        const targetZ = this.tilting ? this.tiltAngleFor(this.holding) : 0;
        obj.rotation.z = damp(obj.rotation.z, targetZ, 9, dt);
        obj.rotation.x = damp(obj.rotation.x, 0, 12, dt);
        obj.rotation.y = damp(obj.rotation.y, 0, 12, dt);
      }
    }

    // Burner: vessels on the tripod heat only when the gas is ON and the flame is lit.
    const burnerOnBench = !!this.burner && this.burner.group.position.y <= BENCH_TOP_Y + 0.05;
    const burnerActive = burnerOnBench && !!this.burner && this.burner.gasOn && this.burner.lit;
    const burnerPower = this.burner?.power ?? 0.6;
    for (const v of this.vessels.values()) {
      const held = this.holding?.type === 'vessel' && this.holding.id === v.id;
      let onBurner = false;
      if (!held && burnerOnBench && this.burner) {
        const dx = v.group.position.x - this.burner.group.position.x;
        const dz = v.group.position.z - this.burner.group.position.z;
        onBurner = Math.hypot(dx, dz) < 0.07 && v.group.position.y > BENCH_TOP_Y + 0.05;
      }
      v.state.heatOn = onBurner && burnerActive;
      v.state.heatPower = burnerPower;
      if (!held) {
        const targetY = onBurner && this.burner ? BENCH_TOP_Y + this.burner.visual.topY : BENCH_TOP_Y;
        v.group.position.y = damp(v.group.position.y, targetY, 12, dt);
      }
    }

    this.updatePouring(dt);
    this.updateLighter(dt);

    let anyActive = false;
    for (const v of this.vessels.values()) {
      const events = tickVessel(v.state, dt);
      if (events.length > 0) this.applyEvents(v.id, events);
      if (
        v.state.heatOn ||
        v.state.temperature > 26 ||
        v.state.flame !== 'none' ||
        v.state.gas ||
        v.state.smoke > 0.02 ||
        v.state.boiling
      ) {
        anyActive = true;
      }
      this.updateVesselVisuals(v, dt);
    }
    for (const b of this.bottles.values()) this.updateBottleVisuals(b, dt);
    if (this.burner) this.updateBurnerVisuals(this.burner, dt);
    if (this.lighter) this.updateLighterVisuals(this.lighter);
    this.updateBalance();
    this.updateProbes();
    this.updateLandingMarker();

    this.updateExplosions(dt);
    this.updateCameraShake(dt);

    if (this.snapshotDirty || anyActive || this.holding || this.tilting) {
      this.refreshSnapshot(false);
    }
  }

  private rebuildLiquid(vis: VesselVisual, fill: number): void {
    if (vis.liquidKind === 'flask' && vis.meniscus) {
      rebuildFlaskLiquid(vis.liquidMesh, vis.meniscus, fill);
    } else if (vis.liquidWall) {
      const h = Math.max(0.0004, Math.min(1, fill) * vis.liquidMaxH);
      vis.liquidMesh.geometry.dispose();
      vis.liquidMesh.geometry = buildWallLiquidGeometry(vis.liquidWall, h);
    } else {
      vis.liquidMesh.scale.y = Math.max(0.001, fill);
    }
  }

  private updateVesselVisuals(v: VesselObj, dt: number): void {
    const s = v.state;
    const vis = v.visual;
    const liquidVol = totalLiquid(s);
    const fill = fillFraction(s);

    v.displayFill = damp(v.displayFill, fill, 9, dt);
    if (Math.abs(v.displayFill - vis.builtFill) * vis.liquidMaxH > 0.00015) {
      vis.builtFill = v.displayFill;
      this.rebuildLiquid(vis, v.displayFill);
    }
    vis.liquidMesh.visible = liquidVol > 0.01;
    this.tmpColor.set(s.color);
    v.displayColor.lerp(this.tmpColor, 1 - Math.exp(-7 * dt));
    // A transparent liquid that blends directly over the scene. It reads clearly through the glass
    // and never turns grey, because it does not fight the glass refraction pass.
    v.displayColor.getHSL(HSL_TMP);
    const quiet = HSL_TMP.l > 0.82 && HSL_TMP.s < 0.45;
    const tintH = HSL_TMP.s < 0.15 ? 0.55 : HSL_TMP.h;
    const tintS = quiet ? Math.min(HSL_TMP.s, 0.5) : Math.min(1, Math.max(HSL_TMP.s, 0.72));
    const tintL = quiet ? 0.72 : Math.max(0.32, Math.min(HSL_TMP.l, 0.5));
    LIQUID_TINT_TMP.setHSL(tintH, tintS, tintL);
    const liquidTint = LIQUID_TINT_TMP;
    const lm = vis.liquidMat;
    lm.color.copy(liquidTint);
    lm.transmission = 0;
    lm.transparent = true;
    lm.depthWrite = false;
    lm.ior = 1.333;
    lm.clearcoat = 1;
    lm.clearcoatRoughness = 0.04;
    lm.envMapIntensity = quiet ? 1.1 : 1.35;
    lm.specularIntensity = 1;
    if (s.precipitate) {
      lm.color.set(s.precipitate.color);
      lm.roughness = 0.65;
      lm.opacity = 0.97;
    } else {
      lm.roughness = 0.05;
      lm.opacity = quiet ? 0.5 : 0.88;
    }
    if (vis.meniscus) {
      const mm = vis.meniscus.material as THREE.MeshPhysicalMaterial;
      mm.color.copy(liquidTint).lerp(FLAME_WHITE, quiet ? 0.18 : 0.08);
      mm.transmission = 0;
      mm.transparent = true;
      mm.roughness = 0.02;
      mm.clearcoat = 1;
      mm.clearcoatRoughness = 0.03;
      mm.envMapIntensity = 1.5;
      mm.specularIntensity = 1;
      mm.depthWrite = false;
      mm.opacity = s.precipitate ? 0.9 : quiet ? 0.16 : 0.2;
      if (s.precipitate) mm.color.set(s.precipitate.color);
    }

    if (s.precipitate) {
      vis.precipitate.visible = true;
      vis.precipitateMat.color.set(s.precipitate.color);
    } else {
      vis.precipitate.visible = false;
    }

    let solidColor: string | null = null;
    let solidAmount = 0;
    for (const [id, amount] of Object.entries(s.contents)) {
      const def = CHEMICAL_MAP[id];
      if (def?.state === 'solid' && amount > 0.05) {
        solidColor = def.color;
        solidAmount += amount;
      }
    }
    if (solidColor) {
      vis.solidPile.visible = true;
      vis.solidMat.color.set(solidColor);
      const k = Math.min(1, solidAmount / 10);
      vis.solidPile.scale.set(0.85 + k * 0.3, 0.6 + k * 0.8, 0.85 + k * 0.3);
    } else {
      vis.solidPile.visible = false;
    }

    const bubbling = (!!s.gas || s.boiling) && liquidVol > 0.3;
    vis.bubbles.visible = bubbling;
    if (bubbling) {
      const liquidH = Math.max(0.008, v.displayFill * vis.liquidMaxH);
      const bubbleTop = liquidH + (s.gas ? 0.04 : 0.01);
      const pos = vis.bubbles.geometry.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < vis.bubbleSeeds.length; i++) {
        const seed = vis.bubbleSeeds[i];
        const y = ((seed.phase + this.elapsed * seed.speed) % 1) * bubbleTop;
        pos.setXYZ(i, seed.x, y, seed.z);
      }
      pos.needsUpdate = true;
      vis.bubbleMat.color.set(s.gas?.color ?? '#ffffff');
      vis.bubbleMat.opacity = 0.65 + Math.sin(this.elapsed * 9) * 0.15;
    }

    const burning = s.flame === 'fire' || s.flame === 'white';
    vis.flameGroup.visible = burning;
    if (burning) {
      const white = s.flame === 'white';
      if (white) {
        vis.flameOuterMat.color.copy(FLAME_WHITE);
        vis.flameInnerMat.color.copy(FLAME_PALE_BLUE);
        vis.flameCoreMat.color.copy(FLAME_WHITE);
        vis.flameGlowMat.color.copy(FLAME_PALE_BLUE);
      } else {
        FLAME_COLOR_TMP.set(s.flameColor ?? '#ff8a00');
        vis.flameOuterMat.color.copy(FLAME_COLOR_TMP);
        FLAME_INNER_TMP.copy(FLAME_COLOR_TMP).lerp(FLAME_WHITE, 0.55);
        vis.flameInnerMat.color.copy(FLAME_INNER_TMP);
        FLAME_CORE_TMP.copy(FLAME_COLOR_TMP).lerp(FLAME_WHITE, 0.85);
        vis.flameCoreMat.color.copy(FLAME_CORE_TMP);
        vis.flameGlowMat.color.copy(FLAME_INNER_TMP);
      }
      const t = this.elapsed;
      const seed = v.group.position.x * 13 + v.group.position.z * 9;
      const flick =
        1 + Math.sin(t * 12.7 + seed) * 0.07 + Math.sin(t * 21.3 + seed * 1.7) * 0.04 + Math.sin(t * 34.1 + seed) * 0.018;
      const sway = 1 + Math.sin(t * 9.1 + seed * 0.6) * 0.05;
      const fs = vis.flameScale;
      vis.flameGroup.scale.set(sway * fs, flick * fs, sway * fs);
      vis.flameGroup.rotation.y += dt * 1.8;
      vis.flameGroup.rotation.z = Math.sin(t * 7.3 + seed) * 0.05 + Math.sin(t * 15.7 + seed) * 0.02;
      for (let i = 0; i < vis.flameWobble.length; i++) {
        wobbleFlame(vis.flameWobble[i], t, seed + i * 1.3, 0.2);
      }
      vis.flameOuterMat.opacity = (white ? 0.92 : 0.86) + Math.sin(t * 17.3 + seed) * 0.04;
      vis.flameInnerMat.opacity = 0.55 + Math.sin(t * 24.1 + seed) * 0.06;
      vis.flameCoreMat.opacity = 0.65 + Math.sin(t * 29.7 + seed) * 0.07;
      vis.flameGlowMat.opacity = (0.15 + Math.sin(t * 18.9 + seed) * 0.045) * (white ? 1 : 0.85);
    }

    const smokeActive = s.smoke > 0.04 || burning || s.boiling;
    vis.smoke.visible = smokeActive;
    if (smokeActive) {
      const pos = vis.smoke.geometry.getAttribute('position') as THREE.BufferAttribute;
      const height = 0.32;
      for (let i = 0; i < vis.smokeSeeds.length; i++) {
        const seed = vis.smokeSeeds[i];
        const t = (seed.phase + this.elapsed * seed.speed) % 1;
        pos.setXYZ(i, seed.x + seed.drift * t, t * height, seed.z + seed.drift * 0.5 * t);
      }
      pos.needsUpdate = true;
      const base = Math.max(s.smoke, burning ? 0.35 : 0, s.boiling ? 0.5 : 0);
      vis.smokeMat.opacity = Math.min(0.55, base * 0.55);
    }

    const selected = this.selected?.type === 'vessel' && this.selected.id === v.id;
    const held = this.holding?.type === 'vessel' && this.holding.id === v.id;
    vis.ring.visible = selected && !held;
    if (selected && !held) {
      const pulse = 1 + Math.sin(this.elapsed * 4.5) * 0.05;
      vis.ring.scale.setScalar(pulse);
      vis.ringMat.opacity = 0.5 + Math.sin(this.elapsed * 4.5) * 0.14;
    }

    if (v.swirl > 0) {
      v.swirl = Math.max(0, v.swirl - dt * 1.8);
      vis.liquidMesh.rotation.y += dt * 7 * v.swirl;
      vis.liquidMesh.position.x = Math.sin(this.elapsed * 22) * 0.003 * v.swirl;
    } else {
      vis.liquidMesh.rotation.y = 0;
      vis.liquidMesh.position.x = 0;
    }
  }

  private updateBottleVisuals(b: BottleObj, dt: number): void {
    const vis = b.visual;
    const frac = b.capacity > 0 ? Math.max(0, Math.min(1, b.stock / b.capacity)) : 0;
    if (vis.liquidMesh) {
      vis.liquidMesh.visible = frac > 0.005;
      vis.liquidMesh.scale.y = Math.max(0.002, frac);
    }
    for (let i = 0; i < vis.solidChunks.length; i++) {
      vis.solidChunks[i].visible = i < Math.ceil(frac * vis.solidChunks.length);
    }
    b.capT = damp(b.capT, b.capOpen ? 1 : 0, 10, dt);
    vis.capGroup.position.lerpVectors(vis.capClosedPos, vis.capOpenPos, b.capT);
    vis.capGroup.rotation.z = vis.capClosedRot + (vis.capOpenRot - vis.capClosedRot) * b.capT;

    const selected = this.selected?.type === 'bottle' && this.selected.id === b.id;
    const held = this.holding?.type === 'bottle' && this.holding.id === b.id;
    vis.ring.visible = selected && !held;
    if (selected && !held) {
      const pulse = 1 + Math.sin(this.elapsed * 4.5) * 0.05;
      vis.ring.scale.setScalar(pulse);
      vis.ringMat.opacity = 0.5 + Math.sin(this.elapsed * 4.5) * 0.14;
    }
  }

  private updateBurnerVisuals(burner: BurnerObj, dt: number): void {
    const vis = burner.visual;
    const burning = burner.gasOn && burner.lit;
    burner.flameT = damp(burner.flameT, burning ? 1 : 0, 16, dt);
    vis.flameGroup.visible = burner.flameT > 0.02;
    if (vis.flameGroup.visible) {
      const power = burner.power;
      const airBlue = THREE.MathUtils.smoothstep(power, 0.3, 0.8);
      const t = this.elapsed;
      const flick =
        1 + Math.sin(t * 10.9 + 0.5) * 0.045 + Math.sin(t * 18.7 + 2.0) * 0.022 + Math.sin(t * 31.3 + 4.1) * 0.012;
      const height = (0.55 + power * 0.75) * burner.flameT * flick;
      const width = (0.78 + power * 0.32) * (0.9 + burner.flameT * 0.1) * (1 + Math.sin(t * 16.1) * 0.02);
      vis.flameGroup.scale.set(width, height, width);
      vis.flameGroup.rotation.y += dt * 1.4;
      vis.flameGroup.rotation.z = Math.sin(t * 6.3) * 0.028 + Math.sin(t * 13.9) * 0.012;
      for (let i = 0; i < vis.flameWobble.length; i++) {
        wobbleFlame(vis.flameWobble[i], t, i * 1.7 + 0.3, 0.17 + power * 0.14);
      }
      // A low air-starved flame burns orange. A hot roaring flame is blue with a pale inner cone.
      vis.flameOuterMat.color.copy(FLAME_COLOR_TMP.copy(BURNER_ORANGE).lerp(BURNER_BLUE, airBlue));
      vis.flameOuterMat.opacity = (0.52 + power * 0.22) * burner.flameT;
      vis.flameMantleMat.opacity = (1 - airBlue) * 0.55 * burner.flameT;
      vis.flameInnerMat.color.copy(FLAME_COLOR_TMP.copy(BURNER_INNER_WARM).lerp(BURNER_INNER_BLUE, airBlue));
      vis.flameInnerMat.opacity = 0.6 * burner.flameT;
      vis.flameGlowMat.color.copy(FLAME_COLOR_TMP.copy(BURNER_LIGHT_ORANGE).lerp(BURNER_LIGHT_BLUE, airBlue));
      vis.flameGlowMat.opacity = (0.16 + power * 0.14) * burner.flameT;
      vis.flameLight.color.copy(vis.flameGlowMat.color);
      const dimBoost = this.lightingRig.isLightsEnabled() ? 1 : 2.3;
      vis.flameLight.intensity = (0.3 + power * 0.45) * burner.flameT * dimBoost;
      vis.flameLight.position.y = vis.barrelTopY + 0.03 * height;
    } else {
      vis.flameLight.intensity = 0;
      vis.flameLight.position.y = vis.barrelTopY;
    }
    // The air collar turns with the flame control, the valve wheel turns with the gas.
    vis.collar.rotation.y = damp(vis.collar.rotation.y, burner.power * 2.4, 8, dt);
    vis.knob.rotation.x = damp(vis.knob.rotation.x, burner.gasOn ? 0.85 : 0, 12, dt);
    const selected = this.selected?.type === 'burner' && this.selected.id === burner.id;
    const held = this.holding?.type === 'burner' && this.holding.id === burner.id;
    vis.ring.visible = selected && !held;
    if (selected && !held) {
      const pulse = 1 + Math.sin(this.elapsed * 4.5) * 0.05;
      vis.ring.scale.setScalar(pulse);
      vis.ringMat.opacity = 0.5 + Math.sin(this.elapsed * 4.5) * 0.14;
    }
  }

  private updateLighterVisuals(lighter: LighterObj): void {
    const vis = lighter.visual;
    const using = this.holding?.type === 'lighter' && this.holding.id === lighter.id && this.tilting;
    vis.flameGroup.visible = using;
    if (using) {
      const flick = 1 + Math.sin(this.elapsed * 31) * 0.12 + Math.sin(this.elapsed * 17) * 0.06;
      vis.flameGroup.scale.set(1, flick, 1);
      vis.flameOuterMat.opacity = 0.8 + Math.sin(this.elapsed * 27) * 0.15;
    }
    const selected = this.selected?.type === 'lighter' && this.selected.id === lighter.id;
    const held = this.holding?.type === 'lighter' && this.holding.id === lighter.id;
    vis.ring.visible = selected && !held;
    if (selected && !held) {
      const pulse = 1 + Math.sin(this.elapsed * 4.5) * 0.05;
      vis.ring.scale.set(1.5 * pulse, 0.55 * pulse, 1);
      vis.ringMat.opacity = 0.5 + Math.sin(this.elapsed * 4.5) * 0.14;
    }
  }

  /** Uses the lighter flame: lights the burner when the gas is ON, and warms vessels. */
  private updateLighter(dt: number): void {
    const lighter = this.lighter;
    if (!lighter) return;
    const sel = this.holding;
    if (!sel || sel.type !== 'lighter' || sel.id !== lighter.id || !this.tilting) return;

    lighter.group.updateMatrixWorld(true);
    const tip = lighter.visual.nozzleTip.clone();
    lighter.group.localToWorld(tip);
    const px = tip.x;
    const pz = tip.z;

    if (this.burner && this.burner.group.position.y <= BENCH_TOP_Y + 0.05) {
      const bx = this.burner.group.position.x;
      const bz = this.burner.group.position.z;
      if (Math.hypot(px - bx, pz - bz) < 0.12) {
        if (this.burner.gasOn) {
          if (!this.burner.lit) {
            this.burner.lit = true;
            this.pushLog('', 'Lit the Bunsen burner with the lighter.', 'fire');
            labAudio.playFizz();
            this.snapshotDirty = true;
          }
          return;
        }
        const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
        if (now - lighter.igniteWarnedAt > 2200) {
          lighter.igniteWarnedAt = now;
          this.warn('Switch the burner gas ON first, then light it with the lighter.');
        }
      }
    }

    let nearest: VesselObj | null = null;
    let bestDist = Infinity;
    for (const v of this.vessels.values()) {
      const reach = v.state.kind === 'tube' ? 0.09 : 0.135;
      const d = Math.hypot(px - v.group.position.x, pz - v.group.position.z);
      if (d < reach && d < bestDist) {
        bestDist = d;
        nearest = v;
      }
    }
    if (nearest) nearest.state.temperature = Math.min(400, nearest.state.temperature + 130 * dt);
  }

  private balanceMass(): number {
    if (!this.balance || !this.balanceObject) return 0;
    if (this.balanceObject.type === 'vessel') {
      const v = this.vessels.get(this.balanceObject.id);
      return v ? totalMass(v.state) : 0;
    }
    if (this.balanceObject.type === 'bottle') {
      const b = this.bottles.get(this.balanceObject.id);
      if (!b) return 0;
      return b.def.state === 'liquid' ? b.stock * b.def.density : b.stock;
    }
    return 0;
  }

  private updateBalance(): void {
    const bal = this.balance;
    if (!bal) return;
    const reading = Math.round(this.balanceMass() * 100) / 100;
    if (bal.displayedMass < 0 || Math.abs(reading - bal.displayedMass) > 0.004) {
      bal.displayedMass = reading;
      drawBalanceDisplay(bal.visual.canvas, reading);
      bal.visual.texture.needsUpdate = true;
      this.snapshotDirty = true;
    }
    const selected = this.selected?.type === 'balance' && this.selected.id === bal.id;
    const held = this.holding?.type === 'balance' && this.holding.id === bal.id;
    bal.visual.ring.visible = selected && !held;
    if (selected && !held) {
      const pulse = 1 + Math.sin(this.elapsed * 4.5) * 0.05;
      bal.visual.ring.scale.setScalar(pulse);
      bal.visual.ringMat.opacity = 0.5 + Math.sin(this.elapsed * 4.5) * 0.14;
    }
  }

  private findNearestVesselForProbe(x: number, z: number, reach: number): VesselObj | null {
    let nearest: VesselObj | null = null;
    let bestDist = Infinity;
    for (const v of this.vessels.values()) {
      const d = Math.hypot(x - v.group.position.x, z - v.group.position.z);
      const effReach = reach + v.visual.footprint * 0.35;
      if (d < effReach && d < bestDist) {
        bestDist = d;
        nearest = v;
      }
    }
    return nearest;
  }

  private updateProbes(): void {
    for (const p of this.probes.values()) {
      const held = this.holding?.type === p.kind && this.holding.id === p.id;
      const reach = held ? 0.19 : 0.17;
      const target = this.findNearestVesselForProbe(p.group.position.x, p.group.position.z, reach);

      let readout: string;
      let statusLabel: string;
      const targetVesselName = target ? target.state.name : null;

      if (p.kind === 'phmeter') {
        if (target && totalLiquid(target.state) > 0.05) {
          const ph = Number.isFinite(target.state.pH) ? target.state.pH : 7;
          readout = `pH ${ph.toFixed(2)}`;
          statusLabel = ph < 6.4 ? 'ACIDIC' : ph > 7.6 ? 'ALKALINE' : 'NEUTRAL';
        } else {
          readout = 'pH --.--';
          statusLabel = target ? 'DRY' : 'READY';
        }
      } else if (p.kind === 'thermometer') {
        if (target) {
          const temp = Number.isFinite(target.state.temperature) ? target.state.temperature : 25;
          readout = `${temp.toFixed(1)} °C`;
          statusLabel = target.state.boiling
            ? 'BOILING'
            : temp >= 60
              ? 'HOT!'
              : temp >= 32
                ? 'WARM'
                : `${Math.round(temp + 273.15)} K`;
        } else {
          readout = '25.0 °C';
          statusLabel = 'AMBIENT';
        }
      } else {
        if (target) {
          const ec = computeConductivity(target.state);
          readout = `${ec.valueMs.toFixed(2)} mS`;
          statusLabel = ec.label.toUpperCase();
        } else {
          readout = '0.00 mS';
          statusLabel = 'READY';
        }
      }

      const key = `${readout}|${statusLabel}|${targetVesselName ?? ''}`;
      if (key !== p.lastDisplayKey) {
        p.lastDisplayKey = key;
        p.readout = readout;
        p.statusLabel = statusLabel;
        p.targetVesselName = targetVesselName;
        drawProbeMeterDisplay(p.visual.canvas, p.kind, readout, statusLabel, targetVesselName);
        p.visual.texture.needsUpdate = true;
        this.snapshotDirty = true;
      }

      const selected = this.selected?.type === p.kind && this.selected.id === p.id;
      p.visual.ring.visible = selected && !held;
      if (selected && !held) {
        const pulse = 1 + Math.sin(this.elapsed * 4.5) * 0.05;
        p.visual.ring.scale.setScalar(pulse);
        p.visual.ringMat.opacity = 0.5 + Math.sin(this.elapsed * 4.5) * 0.14;
      }
    }
  }

  private updateExplosions(dt: number): void {
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const fx = this.explosions[i];
      fx.t += dt;
      const k = Math.min(1, fx.t / fx.duration);
      const ease = 1 - Math.pow(1 - k, 2.2);
      const fade = 1 - k;
      // Fireball flashes at once, then expands and cools.
      const coreSize = (0.06 + ease * 0.14) * fx.intensity;
      fx.core.scale.set(coreSize, coreSize, 1);
      fx.coreMat.opacity = Math.pow(fade, 2.2);
      const ballSize = (0.1 + ease * 0.28) * fx.intensity;
      fx.fireball.scale.set(ballSize, ballSize, 1);
      fx.fireballMat.opacity = Math.pow(fade, 1.05) * 0.95;
      const outerSize = (0.14 + ease * 0.42) * fx.intensity;
      fx.outerBall.scale.set(outerSize, outerSize, 1);
      fx.outerBallMat.opacity = Math.pow(fade, 1.4) * 0.6;
      fx.ring.scale.setScalar(0.06 + ease * 0.24 * fx.intensity);
      fx.ringMat.opacity = Math.pow(fade, 1.4) * 0.45;
      // Sparks fly out and fall under gravity.
      const drag = 1 - Math.min(1, fx.t * 0.8) * 0.55;
      for (let j = 0; j < fx.sparkCount; j++) {
        const n = j * 3;
        fx.sparkPos[n] = fx.sparkVel[n] * fx.t * drag;
        fx.sparkPos[n + 1] = fx.sparkVel[n + 1] * fx.t * drag - 1.6 * fx.t * fx.t;
        fx.sparkPos[n + 2] = fx.sparkVel[n + 2] * fx.t * drag;
      }
      (fx.sparkGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      fx.sparkMat.opacity = Math.pow(fade, 0.7);
      // Smoke puffs rise slowly.
      for (let j = 0; j < fx.smokeCount; j++) {
        const n = j * 3;
        fx.smokePos[n] += fx.smokeVel[n] * dt;
        fx.smokePos[n + 1] += fx.smokeVel[n + 1] * dt;
        fx.smokePos[n + 2] += fx.smokeVel[n + 2] * dt;
      }
      (fx.smokeGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
      fx.smokeMat.opacity = Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.5;
      if (k >= 1) {
        this.removeExplosion(fx);
        this.explosions.splice(i, 1);
      }
    }
  }

  private updateCameraShake(dt: number): void {
    if (this.shakeTime > 0) {
      this.shakeActive = true;
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      const strength = this.shakeAmp * (this.shakeTime / 0.55);
      const ox = (Math.random() - 0.5) * 2 * strength;
      const oy = (Math.random() - 0.5) * 2 * strength;
      const oz = (Math.random() - 0.5) * 2 * strength;
      this.camera.position.set(this.shakeBasePos.x + ox, this.shakeBasePos.y + oy, this.shakeBasePos.z + oz);
      this.camera.lookAt(this.cameraLookAt.x + ox * 0.4, this.cameraLookAt.y + oy * 0.4, this.cameraLookAt.z);
    } else if (this.shakeActive) {
      this.shakeActive = false;
      this.camera.position.copy(this.shakeBasePos);
      this.camera.lookAt(this.cameraLookAt);
    }
  }

  private disposeObject(group: THREE.Object3D): void {
    group.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.Points) {
        o.geometry.dispose();
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (const m of mats) {
          const anyMat = m as THREE.Material & { map?: THREE.Texture | null };
          if (anyMat.map) anyMat.map.dispose();
          m.dispose();
        }
      }
    });
  }

  public dispose(): void {
    this.disposed = true;
    for (const fx of this.explosions) this.removeExplosion(fx);
    this.explosions.length = 0;
    for (const v of this.vessels.values()) this.disposeObject(v.group);
    for (const b of this.bottles.values()) this.disposeObject(b.group);
    if (this.burner) this.disposeObject(this.burner.group);
    if (this.lighter) this.disposeObject(this.lighter.group);
    if (this.balance) this.disposeObject(this.balance.group);
    for (const p of this.probes.values()) this.disposeObject(p.group);
    this.vessels.clear();
    this.bottles.clear();
    this.probes.clear();
    this.burner = null;
    this.lighter = null;
    this.balance = null;
    this.balanceObject = null;
    this.disposeObject(this.pourStream);
    this.disposeObject(this.pourDrops);
    this.disposeObject(this.pourRipple);
    this.disposeObject(this.landingMarker);
    this.disposeObject(this.targetMarker);
    this.staticCubeTarget?.dispose();
    this.explosionRingGeo?.dispose();
    this.explosionRingGeo = null;
  }
}
