/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — Manual 3D VR Chemistry Laboratory Scene
 * ═══════════════════════════════════════════════════════════════════
 *  - Every apparatus item is picked up, moved, tilted, poured and
 *    weighed by the student. There are NO automatic step animations.
 *  - Real volumes (mL), liquid levels, sloshing, pouring streams,
 *    precipitation (BaSO4), caps that open/close and a live balance.
 *  - Realistic PBR room, apparatus and SVG wall charts (LabVisuals,
 *    ApparatusFactory), balanced daylight lighting.
 *  - Desktop free-look orbit that does not fight the guided camera
 *    or the gyroscope / Cardboard orientation updates.
 * ═══════════════════════════════════════════════════════════════════
 */

import * as THREE from 'three';
import { VRFloatingHUD } from './VRFloatingHUD';
import { VRGloveHands } from './VRGloveHands';
import { labAudio } from './LabAudio';
import { buildLabEnvironmentMap, buildLabRoom, setupLabLighting } from './LabVisuals';
import {
  createPouringStream,
  createRubberCork,
  drawBalanceDisplay,
  populateDigitalBalance,
  populateFlask,
  populateIgnitionTube,
  populateReagentBottles,
  populateTestTubeRack,
  rebuildFlaskLiquid,
} from './ApparatusFactory';

export type VRObjectId = 'bacl2' | 'na2so4' | 'tube' | 'cork' | 'flask';
export type CameraPreset = 'firstPerson' | 'bench' | 'scale';

export interface VRSceneSnapshot {
  holding: VRObjectId | null;
  tilting: boolean;
  capOpen: boolean;
  sealed: boolean;
  mixed: boolean;
  tubeInFlask: boolean;
  mass1: number | null;
  mass2: number | null;
  balanceReading: number;
  flaskVolume: number;
  tubeVolume: number;
  bacl2Volume: number;
  na2so4Volume: number;
  bacl2CapOpen: boolean;
  na2so4CapOpen: boolean;
  stepTitle: string;
  instruction: string;
  equation: string;
  doneCount: number;
  totalSteps: number;
  percent: number;
  complete: boolean;
}

const BENCH_TOP_Y = 0.89;
const BENCH_MIN_X = -1.05;
const BENCH_MAX_X = 1.05;
const BENCH_MIN_Z = -0.66;
const BENCH_MAX_Z = 0.16;
const CARRY_Y = 1.12;
const BALANCE_X = 0.60;
const BALANCE_Z = -0.20;
const PAN_TOP_Y = BENCH_TOP_Y + 0.067;
const LIQUID_DENSITY = 1.04;
const FLASK_TARE = 92.45;
const TUBE_TARE = 14.2;
const CORK_TARE = 3.1;
const BOTTLE_TARE = 42.0;
const FLASK_MAX_ML = 60;
const TUBE_CAPACITY = 10;
const BOTTLE_CAPACITY = 45;
const INITIAL_FLASK_ML = 10;
const INITIAL_BOTTLE_ML = 45;
const POUR_RATE = 3.5;
const CONTAINER_TILT_POUR = 1.15;
const FLASK_TILT_POUR = 2.5;
const MIX_TILT = 1.15;
const TOTAL_STEPS = 6;
const MIN_ZOOM = 1;
const MAX_ZOOM = 7;
const MARKER_GREEN = 0x34d399;
const MARKER_CYAN = 0x38bdf8;
const MARKER_AMBER = 0xfbbf24;
const MARKER_RED = 0xf87171;

function damp(current: number, target: number, lambda: number, dt: number): number {
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

export class ConservationScene3D {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public hud: VRFloatingHUD;
  public hands: VRGloveHands;

  public flaskGroup = new THREE.Group();
  public tubeGroup = new THREE.Group();
  public corkMesh!: THREE.Mesh;
  public balanceGroup = new THREE.Group();
  public na2so4Bottle: THREE.Group = new THREE.Group();
  public bacl2Bottle: THREE.Group = new THREE.Group();
  public testTubeRack = new THREE.Group();

  // The static room is baked once into a cube background; only dynamic apparatus is drawn per frame.
  private readonly staticGroup = new THREE.Group();
  private readonly dynamicGroup = new THREE.Group();

  public onStateChange?: (snapshot: VRSceneSnapshot) => void;
  public onMessage?: (text: string) => void;
  public userLookActive = false;

  private readonly flaskBenchPos = new THREE.Vector3(0.22, BENCH_TOP_Y, -0.22);
  private readonly bacl2BenchPos = new THREE.Vector3(-0.44, BENCH_TOP_Y, -0.22);
  private readonly na2so4BenchPos = new THREE.Vector3(-0.62, BENCH_TOP_Y, -0.22);
  private readonly corkBenchPos = new THREE.Vector3(0.0, BENCH_TOP_Y + 0.018, -0.10);
  private readonly tubeRackPos = new THREE.Vector3(-0.22, BENCH_TOP_Y, -0.16);
  private readonly tubeStartPos = new THREE.Vector3(-0.22, BENCH_TOP_Y + 0.014, -0.16);

  private flaskLiquidPivot = new THREE.Group();
  private flaskLiquidMesh!: THREE.Mesh;
  private flaskMeniscus!: THREE.Mesh;
  private flaskParticles!: THREE.Points;
  private flaskLiquidFrac = -1;
  private tubeLiquidPivot = new THREE.Group();
  private tubeLiquidMesh!: THREE.Mesh;
  private na2so4CapGroup!: THREE.Group;
  private bacl2CapGroup!: THREE.Group;
  private na2so4LiquidPivot!: THREE.Group;
  private na2so4LiquidMesh!: THREE.Mesh;
  private bacl2LiquidPivot!: THREE.Group;
  private bacl2LiquidMesh!: THREE.Mesh;
  private pouringStreamMesh!: THREE.Mesh;
  private balanceCanvas!: HTMLCanvasElement;
  private balanceTexture!: THREE.CanvasTexture;
  private landingMarker!: THREE.Group;
  private landingMaterial!: THREE.MeshBasicMaterial;
  private renderer: THREE.WebGLRenderer | null = null;
  private cubeCamera: THREE.CubeCamera | null = null;
  private staticCubeTarget: THREE.WebGLCubeRenderTarget | null = null;
  private disposed = false;

  private objects!: Record<VRObjectId, THREE.Object3D>;

  // Lab state
  private holding: VRObjectId | null = null;
  private tilting = false;
  private heldTargetPos = new THREE.Vector3();
  private caps: Record<'bacl2' | 'na2so4', boolean> = { bacl2: false, na2so4: false };
  private flaskVol = INITIAL_FLASK_ML;
  private hasSulfateInFlask = true;
  private tubeBacl2Ml = 0;
  private tubeOtherMl = 0;
  private bacl2Vol = INITIAL_BOTTLE_ML;
  private na2so4Vol = INITIAL_BOTTLE_ML;
  private tubeInFlask = false;
  private isSealed = false;
  private isMixed = false;
  private balanceObject: VRObjectId | null = null;
  private mass1: number | null = null;
  private mass2: number | null = null;
  private displayedBalanceMass = -1;
  private filled = false;
  private suspended = false;

  // Camera
  private readonly baseFov = 60;
  private zoomFactor = 1;
  private cameraTargetLookAt = new THREE.Vector3(0.02, 1.26, -0.30);
  private currentCameraLookAt = new THREE.Vector3(0.02, 1.26, -0.30);

  // Timing / effects
  private elapsed = 0;
  private lastSnapshotKey = '';
  private lastEmitAt = 0;
  private lastWarnText = '';
  private lastWarnAt = 0;
  private prevPositions = new Map<VRObjectId, THREE.Vector3>();
  private velocities = new Map<VRObjectId, THREE.Vector2>();

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#14110e');
    this.scene.environmentIntensity = 0.85;

    this.camera = new THREE.PerspectiveCamera(60, window.innerWidth / Math.max(window.innerHeight, 1), 0.02, 40);
    this.camera.position.set(0, 1.34, 1.02);
    this.camera.lookAt(this.currentCameraLookAt);

    this.scene.add(this.staticGroup, this.dynamicGroup);

    this.hud = new VRFloatingHUD();
    this.hud.mesh.position.set(0, 1.88, -1.45);
    this.hud.mesh.rotation.x = 0.05;
    this.hud.mesh.scale.setScalar(0.78);
    this.dynamicGroup.add(this.hud.mesh);

    this.hands = new VRGloveHands();
    // First-person glove hands looked toy-like in desktop view; real WebXR
    // controllers and the Cardboard reticle give the VR interaction cues.
    this.hands.group.visible = false;
    this.camera.add(this.hands.group);
    this.scene.add(this.camera);

    setupLabLighting(this.scene);
    void buildLabRoom(this.staticGroup).then(() => {
      if (this.disposed) return;
      this.bakeStaticBackground();
    });

    // Conical flask
    const flask = populateFlask(this.flaskGroup);
    this.flaskLiquidPivot = flask.liquidPivot;
    this.flaskLiquidMesh = flask.liquidMesh;
    this.flaskMeniscus = flask.meniscus;
    this.flaskParticles = flask.particles;
    this.flaskGroup.position.copy(this.flaskBenchPos);
    this.dynamicGroup.add(this.flaskGroup);
    this.finalizeObject(this.flaskGroup, 'flask');

    // Ignition tube
    const tube = populateIgnitionTube(this.tubeGroup);
    this.tubeLiquidPivot = tube.liquidPivot;
    this.tubeLiquidMesh = tube.liquidMesh;
    this.tubeGroup.position.copy(this.tubeStartPos);
    this.dynamicGroup.add(this.tubeGroup);
    this.finalizeObject(this.tubeGroup, 'tube');

    // Rubber cork
    this.corkMesh = createRubberCork();
    this.corkMesh.position.copy(this.corkBenchPos);
    this.dynamicGroup.add(this.corkMesh);
    this.finalizeObject(this.corkMesh, 'cork');

    // Reagent bottles
    const bottles = populateReagentBottles();
    this.bacl2Bottle = bottles.bacl2.group;
    this.bacl2CapGroup = bottles.bacl2.capGroup;
    this.bacl2LiquidPivot = bottles.bacl2.liquidPivot;
    this.bacl2LiquidMesh = bottles.bacl2.liquidMesh;
    this.bacl2Bottle.position.copy(this.bacl2BenchPos);
    this.dynamicGroup.add(this.bacl2Bottle);
    this.finalizeObject(this.bacl2Bottle, 'bacl2');

    this.na2so4Bottle = bottles.na2so4.group;
    this.na2so4CapGroup = bottles.na2so4.capGroup;
    this.na2so4LiquidPivot = bottles.na2so4.liquidPivot;
    this.na2so4LiquidMesh = bottles.na2so4.liquidMesh;
    this.na2so4Bottle.position.copy(this.na2so4BenchPos);
    this.dynamicGroup.add(this.na2so4Bottle);
    this.finalizeObject(this.na2so4Bottle, 'na2so4');

    // Wooden rack
    populateTestTubeRack(this.testTubeRack);
    this.testTubeRack.position.copy(this.tubeRackPos);
    this.staticGroup.add(this.testTubeRack);

    // Analytical balance
    const balance = populateDigitalBalance(this.balanceGroup);
    this.balanceCanvas = balance.canvas;
    this.balanceTexture = balance.texture;
    this.balanceGroup.position.set(BALANCE_X, BENCH_TOP_Y, BALANCE_Z);
    this.dynamicGroup.add(this.balanceGroup);

    // Pouring stream
    this.pouringStreamMesh = createPouringStream();
    this.dynamicGroup.add(this.pouringStreamMesh);

    // Landing point marker shown while an apparatus is carried
    this.createLandingMarker();

    this.objects = {
      bacl2: this.bacl2Bottle,
      na2so4: this.na2so4Bottle,
      tube: this.tubeGroup,
      cork: this.corkMesh,
      flask: this.flaskGroup,
    };

    for (const id of ['flask', 'tube', 'bacl2', 'na2so4'] as VRObjectId[]) {
      this.prevPositions.set(id, this.objects[id].position.clone());
      this.velocities.set(id, new THREE.Vector2());
    }

    this.updateBalanceDisplay(0);
    this.updateLiquidVisuals(0.016);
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
    if (!this.staticCubeTarget) {
      const coarse = typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
      const size = coarse ? 1024 : 2048;
      const target = new THREE.WebGLCubeRenderTarget(size, {
        type: THREE.HalfFloatType,
        generateMipmaps: false,
        minFilter: THREE.LinearFilter,
        magFilter: THREE.LinearFilter,
      });
      // Linear HDR cube: tone mapping and sRGB output are applied when it is shown as the background.
      target.texture.colorSpace = THREE.LinearSRGBColorSpace;
      this.staticCubeTarget = target;
      this.cubeCamera = new THREE.CubeCamera(0.05, 30, target);
    }
    this.bakeStaticBackground();
  }

  /**
   * Renders the static room once from the current camera position into a cube background,
   * then hides the static meshes so only the live apparatus is rendered each frame.
   */
  public bakeStaticBackground(): void {
    const renderer = this.renderer;
    const target = this.staticCubeTarget;
    const cubeCamera = this.cubeCamera;
    if (!renderer || !target || !cubeCamera) return;

    const cam = this.camera;
    cam.updateMatrixWorld(true);
    cubeCamera.position.copy(cam.position);

    const prevBackground = this.scene.background;
    const dynamicVisible = this.dynamicGroup.visible;
    const cameraChildren = cam.children.map((child) => ({ child, visible: child.visible }));
    for (const entry of cameraChildren) entry.child.visible = false;
    this.dynamicGroup.visible = false;
    this.staticGroup.visible = true;
    this.scene.background = null;

    let ok = false;
    try {
      cubeCamera.update(renderer, this.scene);
      ok = true;
    } catch (err) {
      console.warn('Could not bake laboratory background:', err);
    }

    for (const entry of cameraChildren) entry.child.visible = entry.visible;
    this.dynamicGroup.visible = dynamicVisible;
    this.staticGroup.visible = !ok;
    this.scene.background = ok ? target.texture : prevBackground;
    cam.updateProjectionMatrix();
  }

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
  }

  private finalizeObject(group: THREE.Object3D, id: VRObjectId): void {
    group.traverse((o) => {
      o.userData.vrId = id;
      if (o instanceof THREE.Points || o instanceof THREE.Line) {
        o.raycast = () => {};
      }
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  //  PUBLIC INTERACTION API (manual, no automatic steps)
  // ═══════════════════════════════════════════════════════════════════

  public getGrabbables(): THREE.Object3D[] {
    return [this.flaskGroup, this.tubeGroup, this.corkMesh, this.bacl2Bottle, this.na2so4Bottle];
  }

  public isHolding(): boolean {
    return this.holding !== null;
  }

  public isTilting(): boolean {
    return this.tilting;
  }

  public pickUp(id: VRObjectId): boolean {
    if (this.holding) return false;
    if (id === 'tube' && this.tubeInFlask) return false;
    const obj = this.objects[id];
    if (this.balanceObject === id) this.balanceObject = null;
    if (id === 'cork' && this.isSealed) this.isSealed = false;
    this.holding = id;
    this.tilting = false;
    this.heldTargetPos.copy(obj.position);
    labAudio.playClick();
    this.refreshSnapshot(true);
    return true;
  }

  public moveHeldTo(pos: THREE.Vector3): void {
    if (!this.holding) return;
    this.heldTargetPos.set(
      THREE.MathUtils.clamp(pos.x, BENCH_MIN_X, BENCH_MAX_X),
      THREE.MathUtils.clamp(pos.y, BENCH_TOP_Y + 0.05, CARRY_Y + 0.16),
      THREE.MathUtils.clamp(pos.z, BENCH_MIN_Z, BENCH_MAX_Z)
    );
  }

  public tiltHeld(active: boolean): void {
    if (!this.holding) {
      this.tilting = false;
      return;
    }
    if (this.tilting === active) return;
    if (active) {
      if (this.holding === 'bacl2' || this.holding === 'na2so4') {
        if (!this.caps[this.holding]) {
          this.warn('Open the bottle cap first (press E or the Cap button).');
          return;
        }
      }
      this.tilting = true;
      labAudio.playLiquidPour();
    } else {
      this.tilting = false;
    }
    this.refreshSnapshot(true);
  }

  public toggleTilt(): void {
    this.tiltHeld(!this.tilting);
  }

  public toggleCap(): void {
    const id = this.holding;
    if (id !== 'bacl2' && id !== 'na2so4') {
      this.warn('Pick up a reagent bottle to open or close its cap.');
      return;
    }
    this.caps[id] = !this.caps[id];
    labAudio.playClick();
    this.notify(this.caps[id] ? `${id === 'bacl2' ? 'BaCl₂' : 'Na₂SO₄'} bottle opened.` : 'Bottle cap closed.');
    this.refreshSnapshot(true);
  }

  public dropHeld(): void {
    const id = this.holding;
    if (!id) return;
    const obj = this.objects[id];
    const flaskPos = this.flaskGroup.position;
    const overFlask = Math.hypot(this.heldTargetPos.x - flaskPos.x, this.heldTargetPos.z - flaskPos.z) < 0.17;
    const overBalance = Math.hypot(this.heldTargetPos.x - BALANCE_X, this.heldTargetPos.z - BALANCE_Z) < 0.16;
    const x = THREE.MathUtils.clamp(this.heldTargetPos.x, BENCH_MIN_X, BENCH_MAX_X);
    const z = THREE.MathUtils.clamp(this.heldTargetPos.z, BENCH_MIN_Z, BENCH_MAX_Z);

    this.holding = null;
    this.tilting = false;
    obj.rotation.set(0, 0, 0);

    if (id === 'tube' && overFlask) {
      if (this.isSealed) {
        this.notify('Remove the cork before placing the ignition tube.');
      } else if (this.tubeBacl2Ml < 4.0) {
        this.notify(`Fill the ignition tube with ~5 mL BaCl₂ first (${this.tubeBacl2Ml.toFixed(1)} mL filled).`);
      } else {
        this.tubeInFlask = true;
        this.suspended = true;
        this.placeOnBench(obj, id, x, z);
        this.syncFlaskAttachments();
        labAudio.playGlassClink();
        this.notify('Ignition tube suspended inside the conical flask.');
        this.refreshSnapshot(true);
        return;
      }
    }

    if (id === 'cork' && overFlask) {
      if (!this.tubeInFlask) {
        this.warn('Suspend the filled BaCl₂ ignition tube inside the flask before sealing with the rubber cork.');
      } else {
        this.isSealed = true;
        this.syncFlaskAttachments();
        labAudio.playGlassClink();
        this.notify('Flask sealed airtight with the rubber cork.');
        this.refreshSnapshot(true);
        return;
      }
    }

    if (overBalance) {
      if (this.balanceObject !== null) {
        this.notify('The balance pan is already occupied.');
      } else {
        this.balanceObject = id;
        obj.position.set(BALANCE_X, id === 'cork' ? PAN_TOP_Y + 0.018 : PAN_TOP_Y, BALANCE_Z);
        obj.rotation.set(0, 0, 0);
        this.syncFlaskAttachments();
        labAudio.playScaleBeep();
        this.notify('Placed on the digital balance.');
        this.refreshSnapshot(true);
        return;
      }
    }

    this.placeOnBench(obj, id, x, z);
    if (id === 'flask') this.syncFlaskAttachments();
    labAudio.playGlassClink();
    this.refreshSnapshot(true);
  }

  private placeOnBench(obj: THREE.Object3D, id: VRObjectId, x: number, z: number): void {
    const y = id === 'cork' ? BENCH_TOP_Y + 0.018 : BENCH_TOP_Y;
    obj.position.set(x, y, z);
    obj.rotation.set(0, 0, 0);
  }

  private syncFlaskAttachments(): void {
    const f = this.flaskGroup;
    if (this.tubeInFlask) {
      const p = new THREE.Vector3(0.002, 0.086, 0).applyQuaternion(f.quaternion).add(f.position);
      this.tubeGroup.position.copy(p);
      this.tubeGroup.quaternion.copy(f.quaternion);
    }
    if (this.isSealed) {
      const p = new THREE.Vector3(0, 0.186, 0).applyQuaternion(f.quaternion).add(f.position);
      this.corkMesh.position.copy(p);
      this.corkMesh.quaternion.copy(f.quaternion);
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  //  CAMERA
  // ═══════════════════════════════════════════════════════════════════

  public orbitUserLook(dx: number, dy: number): void {
    this.userLookActive = true;
    const offset = this.currentCameraLookAt.clone().sub(this.camera.position);
    const radius = Math.max(offset.length(), 0.25);
    const spherical = new THREE.Spherical().setFromVector3(offset);
    spherical.theta -= dx * 0.0032;
    spherical.phi = THREE.MathUtils.clamp(spherical.phi + dy * 0.0028, 0.45, 2.45);
    offset.setFromSpherical(spherical).setLength(radius);
    this.currentCameraLookAt.copy(this.camera.position).add(offset);
    this.camera.lookAt(this.currentCameraLookAt);
  }

  /** Current magnification (1 = normal view, 3 = maximum zoom). */
  public getZoom(): number {
    return this.zoomFactor;
  }

  /**
   * Zooms the view by a factor. When a pointer position (NDC) is given, the view
   * also turns toward that screen point, so the student can zoom into any area.
   */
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
    this.camera.fov = this.baseFov / next;
    this.camera.updateProjectionMatrix();
    this.userLookActive = true;

    if (aimDir) {
      // Smoothly turn toward the pointed area proportionally to the zoom step
      const forward = new THREE.Vector3();
      this.camera.getWorldDirection(forward);
      const ratio = Math.max(next / prev, 1.0001);
      const k = THREE.MathUtils.clamp((ratio - 1) * 0.85, 0.03, 0.42);
      forward.lerp(aimDir, k).normalize();
      const dist = this.camera.position.distanceTo(this.currentCameraLookAt);
      this.currentCameraLookAt.copy(this.camera.position).addScaledVector(forward, dist);
      this.camera.lookAt(this.currentCameraLookAt);
      this.userLookActive = true;
    }
    return zoomChanged || aimDir !== null;
  }

  public resetZoom(): void {
    this.zoomFactor = 1;
    this.camera.fov = this.baseFov;
    this.camera.updateProjectionMatrix();
  }

  public applyCameraPreset(preset: CameraPreset): void {
    const cam = this.camera;
    if (preset === 'firstPerson') {
      cam.position.set(0, 1.34, 1.02);
      this.cameraTargetLookAt.set(0.02, 1.26, -0.30);
    } else if (preset === 'bench') {
      cam.position.set(0, 1.48, 1.16);
      this.cameraTargetLookAt.set(0.02, 1.14, -0.25);
    } else {
      cam.position.set(BALANCE_X, 1.26, 0.42);
      this.cameraTargetLookAt.set(BALANCE_X, 1.02, -0.22);
    }
    this.zoomFactor = 1;
    cam.fov = this.baseFov;
    cam.updateProjectionMatrix();
    this.userLookActive = false;
    this.currentCameraLookAt.copy(this.cameraTargetLookAt);
    cam.lookAt(this.currentCameraLookAt);
    cam.updateMatrixWorld(true);
    // The baked room background depends on the camera position, so rebuild it for the new preset.
    this.bakeStaticBackground();
  }

  // ═══════════════════════════════════════════════════════════════════
  //  POURING, MIXING, SPILLING
  // ═══════════════════════════════════════════════════════════════════

  private get tubeVol(): number {
    return this.tubeBacl2Ml + this.tubeOtherMl;
  }

  private updatePouring(dt: number): void {
    this.pouringStreamMesh.visible = false;
    const id = this.holding;
    if (!id || !this.tilting) return;
    const obj = this.objects[id];

    if (id === 'flask') {
      if (obj.rotation.z > MIX_TILT) {
        if (this.isSealed && this.tubeInFlask && !this.isMixed && this.tubeBacl2Ml >= 4.0) {
          this.mixWithTube();
        } else if (!this.isSealed && (this.flaskVol > 0.05 || (this.tubeInFlask && this.tubeVol > 0.05))) {
          const amt = Math.min(POUR_RATE * dt, this.flaskVol);
          this.flaskVol -= amt;
          if (this.flaskVol <= 0.02) {
            this.flaskVol = 0;
            this.hasSulfateInFlask = false;
          }
          if (this.tubeInFlask && this.tubeVol > 0.05) {
            const tAmt = Math.min(POUR_RATE * dt, this.tubeVol);
            this.consumeSource('tube', tAmt);
          }
          this.showStream(obj, new THREE.Vector3(obj.position.x, BENCH_TOP_Y + 0.002, obj.position.z), '#aad7e6');
          this.warn('Open vessel tilted! Liquid spilled — seal with the cork before mixing to conserve total mass.');
        }
      }
      return;
    }

    if ((id === 'bacl2' || id === 'na2so4') && !this.caps[id]) return;

    const available = id === 'bacl2' ? this.bacl2Vol : id === 'na2so4' ? this.na2so4Vol : this.tubeVol;
    if (available <= 0.01) return;

    const target = this.findPourTarget(obj.position, id);
    let amount = Math.min(POUR_RATE * dt, available);

    if (target === 'tube') {
      if (id === 'na2so4') {
        this.warn('Pour BaCl₂ into the ignition tube — the conical flask already holds 10 mL Na₂SO₄.');
        return;
      }
      const space = TUBE_CAPACITY - this.tubeVol;
      if (space <= 0.01) {
        this.warn('The ignition tube is full.');
        return;
      }
      amount = Math.min(amount, space);
      if (id === 'bacl2') this.tubeBacl2Ml += amount;
      this.consumeSource(id, amount);
      if (this.tubeBacl2Ml >= 4.0) this.filled = true;
      this.showStream(obj, this.tubeMouthWorld(), '#aad7e6');
      return;
    }

    if (target === 'flask') {
      const space = FLASK_MAX_ML - this.flaskVol;
      if (space <= 0.01) {
        this.warn('The conical flask is full.');
        return;
      }
      amount = Math.min(amount, space);
      const tubeVolBefore = this.tubeVol;
      const bacl2Moved = id === 'bacl2' ? amount : id === 'na2so4' ? 0 : tubeVolBefore > 0 ? this.tubeBacl2Ml * (amount / tubeVolBefore) : 0;
      this.flaskVol += amount;
      this.consumeSource(id, amount);
      if (bacl2Moved > 0.002 && this.hasSulfateInFlask && !this.isMixed) {
        this.markMixed();
      }
      this.showStream(obj, this.flaskMouthWorld(), '#aad7e6');
      return;
    }

    // Spill on the bench
    amount = Math.min(amount, available);
    this.consumeSource(id, amount);
    this.showStream(obj, new THREE.Vector3(obj.position.x, BENCH_TOP_Y + 0.002, obj.position.z), '#aad7e6');
    this.warn('Nothing is under the stream — liquid is spilling on the bench.');
  }

  private findPourTarget(pos: THREE.Vector3, heldId: VRObjectId): 'tube' | 'flask' | null {
    let best: 'tube' | 'flask' | null = null;
    let bestD = Infinity;
    if (heldId !== 'tube' && !this.tubeInFlask) {
      const d = Math.hypot(pos.x - this.tubeGroup.position.x, pos.z - this.tubeGroup.position.z);
      if (d < 0.105 && d < bestD) {
        best = 'tube';
        bestD = d;
      }
    }
    if (heldId !== 'flask' && !this.isSealed) {
      const d = Math.hypot(pos.x - this.flaskGroup.position.x, pos.z - this.flaskGroup.position.z);
      if (d < 0.17 && d < bestD) {
        best = 'flask';
        bestD = d;
      }
    }
    return best;
  }

  private consumeSource(id: VRObjectId, amount: number): void {
    if (id === 'bacl2') {
      this.bacl2Vol = Math.max(0, this.bacl2Vol - amount);
    } else if (id === 'na2so4') {
      this.na2so4Vol = Math.max(0, this.na2so4Vol - amount);
    } else if (id === 'tube') {
      const before = this.tubeVol;
      if (before <= 0) return;
      const f = Math.max(0, (before - amount) / before);
      this.tubeBacl2Ml *= f;
      this.tubeOtherMl *= f;
    }
  }

  private tubeMouthWorld(): THREE.Vector3 {
    this.tubeGroup.updateWorldMatrix(true, false);
    return this.tubeGroup.localToWorld(new THREE.Vector3(0, 0.078, 0));
  }

  private flaskMouthWorld(): THREE.Vector3 {
    this.flaskGroup.updateWorldMatrix(true, false);
    return this.flaskGroup.localToWorld(new THREE.Vector3(0, 0.188, 0));
  }

  private showStream(source: THREE.Object3D, end: THREE.Vector3, color: string): void {
    source.updateWorldMatrix(true, false);
    const localSpout = source === this.flaskGroup
      ? new THREE.Vector3(0, 0.188, 0)
      : source === this.tubeGroup
        ? new THREE.Vector3(0, 0.078, 0)
        : new THREE.Vector3(0, 0.156, 0);
    const start = source.localToWorld(localSpout);
    const dir = end.clone().sub(start);
    const len = Math.max(dir.length(), 0.015);
    const mat = this.pouringStreamMesh.material as THREE.MeshPhysicalMaterial;
    mat.color.set(color);
    this.pouringStreamMesh.visible = true;
    this.pouringStreamMesh.position.copy(start).addScaledVector(dir, 0.5);
    const wob = 1 + Math.sin(this.elapsed * 26) * 0.18;
    this.pouringStreamMesh.scale.set(wob, len / 0.14, wob);
    this.pouringStreamMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  }

  private mixWithTube(): void {
    const transferred = this.tubeVol;
    this.flaskVol += transferred;
    this.tubeBacl2Ml = 0;
    this.tubeOtherMl = 0;
    this.isMixed = true;
    labAudio.playLiquidPour();
    labAudio.playBotChime();
    if (this.mass1 === null) {
      this.notify('BaSO₄ precipitate formed, but M₁ was not recorded first. Reset and repeat in order.');
    } else {
      this.notify('White BaSO₄ precipitate forms! The sealed system still has the same mass.');
    }
    this.refreshSnapshot(true);
  }

  private markMixed(): void {
    if (this.isMixed) return;
    this.isMixed = true;
    labAudio.playBotChime();
    if (this.mass1 === null) {
      this.notify('BaSO₄ precipitate formed. M₁ was not recorded — reset and repeat in order.');
    } else {
      this.notify('BaSO₄ precipitate formed in the flask.');
    }
    this.refreshSnapshot(true);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  VISUALS: liquids, slosh, caps, balance
  // ═══════════════════════════════════════════════════════════════════

  private updateLiquidVisuals(dt: number): void {
    const fr = THREE.MathUtils.clamp(this.flaskVol / FLASK_MAX_ML, 0, 1);
    const showFlask = fr > 0.002;
    this.flaskLiquidMesh.visible = showFlask;
    this.flaskMeniscus.visible = showFlask;
    if (showFlask && Math.abs(fr - this.flaskLiquidFrac) > 0.002) {
      this.flaskLiquidFrac = fr;
      rebuildFlaskLiquid(this.flaskLiquidMesh, this.flaskMeniscus, fr);
    }
    const fmat = this.flaskLiquidMesh.material as THREE.MeshPhysicalMaterial;
    const mmat = this.flaskMeniscus.material as THREE.MeshPhysicalMaterial;
    if (this.isMixed) {
      fmat.color.set(0xeef0e9);
      fmat.opacity = 0.98;
      fmat.transmission = 0.03;
      fmat.roughness = 0.72;
      fmat.attenuationColor.set(0xd6d8d0);
      fmat.attenuationDistance = 0.01;
    } else {
      fmat.color.set(0xcfe9f0);
      fmat.opacity = 1.0;
      fmat.transmission = 0.93;
      fmat.roughness = 0.025;
      fmat.attenuationColor.set(0x5fa9bf);
      fmat.attenuationDistance = 0.06;
    }
    mmat.color.copy(fmat.color);
    mmat.transmission = fmat.transmission;
    mmat.roughness = fmat.roughness;
    mmat.opacity = fmat.opacity;
    this.flaskParticles.visible = this.isMixed;
    if (this.isMixed) this.flaskParticles.rotation.y += dt * 0.5;
    this.applySlosh(this.flaskGroup, this.flaskLiquidPivot, this.velocities.get('flask'), dt);

    const tr = THREE.MathUtils.clamp(this.tubeVol / TUBE_CAPACITY, 0, 1);
    this.tubeLiquidMesh.visible = tr > 0.003;
    this.tubeLiquidMesh.scale.y = Math.max(tr, 0.003);
    this.applySlosh(this.tubeGroup, this.tubeLiquidPivot, this.velocities.get('tube'), dt);

    const b1 = THREE.MathUtils.clamp(this.bacl2Vol / BOTTLE_CAPACITY, 0, 1);
    this.bacl2LiquidMesh.visible = b1 > 0.003;
    this.bacl2LiquidMesh.scale.y = Math.max(b1, 0.003);
    this.applySlosh(this.bacl2Bottle, this.bacl2LiquidPivot, this.velocities.get('bacl2'), dt);

    const b2 = THREE.MathUtils.clamp(this.na2so4Vol / BOTTLE_CAPACITY, 0, 1);
    this.na2so4LiquidMesh.visible = b2 > 0.003;
    this.na2so4LiquidMesh.scale.y = Math.max(b2, 0.003);
    this.applySlosh(this.na2so4Bottle, this.na2so4LiquidPivot, this.velocities.get('na2so4'), dt);

    this.animateCap(this.bacl2CapGroup, this.caps.bacl2, dt);
    this.animateCap(this.na2so4CapGroup, this.caps.na2so4, dt);
  }

  private applySlosh(obj: THREE.Object3D, pivot: THREE.Group, vel: THREE.Vector2 | undefined, dt: number): void {
    // Keep the tilt tiny so the liquid body can never poke through the glass wall.
    const targetZ = -obj.rotation.z * 0.8 - (vel ? vel.x : 0) * 0.45;
    const targetX = -obj.rotation.x * 0.8 + (vel ? vel.y : 0) * 0.45;
    pivot.rotation.z = damp(pivot.rotation.z, THREE.MathUtils.clamp(targetZ, -0.01, 0.01), 10, dt);
    pivot.rotation.x = damp(pivot.rotation.x, THREE.MathUtils.clamp(targetX, -0.01, 0.01), 10, dt);
  }

  private animateCap(capGroup: THREE.Group, open: boolean, dt: number): void {
    const target = open ? new THREE.Vector3(0.066, 0.126, 0.02) : new THREE.Vector3(0, 0.155, 0);
    capGroup.position.lerp(target, 1 - Math.exp(-10 * dt));
    capGroup.rotation.z = damp(capGroup.rotation.z, open ? -1.0 : 0, 10, dt);
  }

  private balanceMass(): number {
    const id = this.balanceObject;
    if (!id) return 0;
    if (id === 'flask') {
      let mass = FLASK_TARE + this.flaskVol * LIQUID_DENSITY;
      if (this.tubeInFlask) mass += TUBE_TARE + this.tubeVol * LIQUID_DENSITY;
      if (this.isSealed) mass += CORK_TARE;
      return mass;
    }
    if (id === 'tube') return TUBE_TARE + this.tubeVol * LIQUID_DENSITY;
    if (id === 'cork') return CORK_TARE;
    if (id === 'bacl2') return BOTTLE_TARE + this.bacl2Vol * LIQUID_DENSITY;
    return BOTTLE_TARE + this.na2so4Vol * LIQUID_DENSITY;
  }

  private updateBalance(): void {
    const reading = Math.round(this.balanceMass() * 100) / 100;
    if (this.displayedBalanceMass < 0 || Math.abs(reading - this.displayedBalanceMass) > 0.004) {
      this.displayedBalanceMass = reading;
      this.updateBalanceDisplay(reading);
    }
    if (this.balanceObject === 'flask' && this.isSealed && this.tubeInFlask && this.holding !== 'flask') {
      if (!this.isMixed && this.mass1 === null && this.tubeBacl2Ml >= 4.0) {
        this.mass1 = reading;
        this.notify(`Initial mass M₁ = ${reading.toFixed(2)} g recorded.`);
        this.refreshSnapshot(true);
      } else if (this.isMixed && this.mass2 === null && this.mass1 !== null) {
        this.mass2 = reading;
        labAudio.playBotChime();
        this.notify(`Final mass M₂ = ${reading.toFixed(2)} g. ΔM = ${Math.abs(this.mass1 - reading).toFixed(2)} g.`);
        this.refreshSnapshot(true);
      }
    }
  }

  public updateBalanceDisplay(mass: number): void {
    drawBalanceDisplay(this.balanceCanvas, mass);
    this.balanceTexture.needsUpdate = true;
  }

  /** Shows a small pulsing ring + dot at the spot where the held apparatus would land. */
  private updateLandingMarker(): void {
    const id = this.holding;
    if (!id) {
      this.landingMarker.visible = false;
      return;
    }
    const hx = this.heldTargetPos.x;
    const hz = this.heldTargetPos.z;
    const flaskPos = this.flaskGroup.position;
    const overFlask = Math.hypot(hx - flaskPos.x, hz - flaskPos.z) < 0.17;
    const overBalance = Math.hypot(hx - BALANCE_X, hz - BALANCE_Z) < 0.16;
    const bx = THREE.MathUtils.clamp(hx, BENCH_MIN_X, BENCH_MAX_X);
    const bz = THREE.MathUtils.clamp(hz, BENCH_MIN_Z, BENCH_MAX_Z);
    const flaskMouth = this.flaskMouthWorld();
    const tubeMouth = this.tubeMouthWorld();
    const panFree = this.balanceObject === null;
    const isBottle = id === 'bacl2' || id === 'na2so4';
    const pourTarget = isBottle && !this.tilting ? this.findPourTarget(this.heldTargetPos, id) : null;
    const capOpen = isBottle ? this.caps[id as 'bacl2' | 'na2so4'] : false;

    let x = bx;
    let y = BENCH_TOP_Y + 0.008;
    let z = bz;
    let radius = 0.032;
    let color = MARKER_AMBER;

    if (id === 'tube' && overFlask) {
      x = flaskMouth.x;
      y = flaskMouth.y + 0.006;
      z = flaskMouth.z;
      radius = 0.03;
      color = !this.isSealed && this.tubeBacl2Ml >= 4.0 ? MARKER_GREEN : MARKER_RED;
    } else if (id === 'cork' && overFlask) {
      x = flaskMouth.x;
      y = flaskMouth.y + 0.006;
      z = flaskMouth.z;
      radius = 0.03;
      color = this.tubeInFlask ? MARKER_GREEN : MARKER_AMBER;
    } else if (pourTarget === 'tube') {
      x = tubeMouth.x;
      y = tubeMouth.y + 0.006;
      z = tubeMouth.z;
      radius = 0.019;
      color = capOpen ? MARKER_GREEN : MARKER_CYAN;
    } else if (pourTarget === 'flask') {
      x = flaskMouth.x;
      y = flaskMouth.y + 0.006;
      z = flaskMouth.z;
      radius = 0.03;
      color = capOpen ? MARKER_GREEN : MARKER_CYAN;
    } else if (overBalance) {
      if (panFree) {
        x = BALANCE_X;
        y = PAN_TOP_Y + 0.012;
        z = BALANCE_Z;
        radius = 0.078;
        color = MARKER_GREEN;
      } else {
        radius = id === 'flask' ? 0.072 : id === 'cork' ? 0.03 : id === 'tube' ? 0.03 : 0.048;
      }
    } else {
      radius = id === 'flask' ? 0.072 : id === 'cork' ? 0.03 : id === 'tube' ? 0.03 : 0.048;
    }

    this.landingMarker.visible = true;
    this.landingMarker.position.set(x, y, z);
    const pulse = 1 + Math.sin(this.elapsed * 5.5) * 0.06;
    this.landingMarker.scale.setScalar(radius * pulse);
    this.landingMaterial.color.setHex(color);
    this.landingMaterial.opacity = 0.8 + Math.sin(this.elapsed * 5.5) * 0.15;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  STATE SNAPSHOT
  // ═══════════════════════════════════════════════════════════════════

  private computeSteps(): Array<{ title: string; instruction: string; done: boolean }> {
    return [
      {
        title: 'Step 1 · Fill the ignition tube',
        instruction: 'Pick up the BaCl₂ bottle and drag it over the ignition tube. Open the cap (E), then hold right-click or Space to pour about 5 mL.',
        done: this.filled || this.tubeBacl2Ml >= 4.0 || this.isMixed,
      },
      {
        title: 'Step 2 · Suspend the tube in the flask',
        instruction: 'Drag the filled ignition tube and drop it into the mouth of the conical flask.',
        done: this.suspended || this.isMixed,
      },
      {
        title: 'Step 3 · Seal the closed system',
        instruction: 'Drag the rubber cork and drop it onto the mouth of the conical flask.',
        done: this.isSealed && (this.suspended || this.tubeInFlask),
      },
      {
        title: 'Step 4 · Weigh before the reaction (M₁)',
        instruction: 'Drag the sealed flask onto the pan of the digital balance and read M₁.',
        done: this.mass1 !== null,
      },
      {
        title: 'Step 5 · Mix the reactants',
        instruction: 'Drag the sealed flask and hold right-click or Space to tilt it upside down. Watch for the white BaSO₄ precipitate.',
        done: this.isMixed,
      },
      {
        title: 'Step 6 · Weigh after the reaction (M₂)',
        instruction: 'Place the sealed flask back on the balance. Compare M₂ with M₁.',
        done: this.mass2 !== null && this.mass1 !== null && this.isMixed,
      },
    ];
  }

  private buildSnapshot(): VRSceneSnapshot {
    const steps = this.computeSteps();
    const doneCount = steps.filter((s) => s.done).length;
    const complete = doneCount === TOTAL_STEPS;
    const percent = Math.round((doneCount / TOTAL_STEPS) * 100);

    let stepTitle: string;
    let instruction: string;
    if (this.isMixed && this.mass1 === null) {
      stepTitle = 'Repeat the practical in order';
      instruction = 'You mixed the reactants before weighing the sealed flask (M₁). Press ↺ Reset and repeat the steps in order.';
    } else if (complete) {
      stepTitle = 'Experiment complete · Law verified';
      instruction = `M₁ = ${(this.mass1 ?? 0).toFixed(2)} g and M₂ = ${(this.mass2 ?? 0).toFixed(2)} g. ΔM = 0.00 g. Mass is conserved in a closed system.`;
    } else {
      const current = steps.find((s) => !s.done) ?? steps[steps.length - 1];
      stepTitle = current.title;
      instruction = current.instruction;
    }

    const equation = complete && this.mass1 !== null && this.mass2 !== null
      ? `M₁ (${this.mass1.toFixed(2)} g) = M₂ (${this.mass2.toFixed(2)} g) • ΔM = ${Math.abs(this.mass1 - this.mass2).toFixed(2)} g`
      : 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)';

    const capOpen = (this.holding === 'bacl2' && this.caps.bacl2) || (this.holding === 'na2so4' && this.caps.na2so4);

    return {
      holding: this.holding,
      tilting: this.tilting,
      capOpen,
      sealed: this.isSealed,
      mixed: this.isMixed,
      tubeInFlask: this.tubeInFlask,
      mass1: this.mass1,
      mass2: this.mass2,
      balanceReading: Math.round(this.balanceMass() * 100) / 100,
      flaskVolume: Math.round(this.flaskVol * 10) / 10,
      tubeVolume: Math.round(this.tubeVol * 10) / 10,
      bacl2Volume: Math.round(this.bacl2Vol * 10) / 10,
      na2so4Volume: Math.round(this.na2so4Vol * 10) / 10,
      bacl2CapOpen: this.caps.bacl2,
      na2so4CapOpen: this.caps.na2so4,
      stepTitle,
      instruction,
      equation,
      doneCount,
      totalSteps: TOTAL_STEPS,
      percent,
      complete,
    };
  }

  private updateHud(snap: VRSceneSnapshot): void {
    let actionButton: { label: string; action: () => void } | null = null;
    if (snap.holding === 'bacl2' || snap.holding === 'na2so4') {
      actionButton = { label: snap.capOpen ? '🔒 Close Cap (E)' : '🔓 Open Cap (E)', action: () => this.toggleCap() };
    } else if (snap.holding) {
      actionButton = { label: snap.tilting ? 'Tilt & Pour (on)' : 'Tilt & Pour', action: () => this.toggleTilt() };
    }
    this.hud.renderHUD({
      stepTitle: snap.stepTitle,
      instruction: snap.instruction,
      reaction: snap.equation,
      mass1: snap.mass1,
      mass2: snap.mass2,
      actionButton,
    });
  }

  private refreshSnapshot(force: boolean): void {
    const snap = this.buildSnapshot();
    const key = JSON.stringify(snap);
    if (!force && key === this.lastSnapshotKey) return;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (!force && now - this.lastEmitAt < 100) return;
    this.lastSnapshotKey = key;
    this.lastEmitAt = now;
    this.onStateChange?.(snap);
    this.updateHud(snap);
  }

  public emitNow(): void {
    this.refreshSnapshot(true);
  }

  private notify(text: string): void {
    this.onMessage?.(text);
  }

  private warn(text: string): void {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (this.lastWarnText === text && now - this.lastWarnAt < 2500) return;
    this.lastWarnText = text;
    this.lastWarnAt = now;
    this.notify(text);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  UPDATE LOOP
  // ═══════════════════════════════════════════════════════════════════

  public update(delta: number): void {
    const dt = Math.min(Math.max(delta, 0.001), 0.05);
    this.elapsed += dt;

    // Smooth carry + tilt of the held item
    if (this.holding) {
      const obj = this.objects[this.holding];
      obj.position.lerp(this.heldTargetPos, 1 - Math.exp(-18 * dt));
      const targetZ = this.tilting ? (this.holding === 'flask' ? FLASK_TILT_POUR : CONTAINER_TILT_POUR) : 0;
      obj.rotation.z = damp(obj.rotation.z, targetZ, 9, dt);
      obj.rotation.x = damp(obj.rotation.x, 0, 12, dt);
      obj.rotation.y = damp(obj.rotation.y, 0, 12, dt);
    }

    // Attached tube / cork follow the flask
    if (this.tubeInFlask || this.isSealed) this.syncFlaskAttachments();

    this.updatePouring(dt);

    // Track velocities for liquid sloshing
    for (const id of ['flask', 'tube', 'bacl2', 'na2so4'] as VRObjectId[]) {
      const p = this.objects[id].position;
      const prev = this.prevPositions.get(id);
      if (prev) {
        const v = this.velocities.get(id);
        if (v) {
          v.set(
            THREE.MathUtils.clamp((p.x - prev.x) / dt, -3, 3),
            THREE.MathUtils.clamp((p.z - prev.z) / dt, -3, 3)
          );
        }
        prev.copy(p);
      }
    }

    this.updateLiquidVisuals(dt);
    this.updateBalance();
    this.updateLandingMarker();

    // Hand pose feedback
    if (this.holding) {
      this.hands.setFingerCurl(false, 0.8);
      this.hands.setFingerCurl(true, this.holding === 'flask' ? 0.8 : 0.35);
    } else {
      this.hands.setFingerCurl(false, 0.35);
      this.hands.setFingerCurl(true, 0.35);
    }
    this.hands.update(dt);

    // Guided camera only when the user is not looking around manually
    if (!this.userLookActive) {
      this.currentCameraLookAt.lerp(this.cameraTargetLookAt, 1 - Math.exp(-4 * dt));
      this.camera.lookAt(this.currentCameraLookAt);
    }

    this.refreshSnapshot(false);
  }

  public resetScene(): void {
    this.holding = null;
    this.tilting = false;
    this.caps = { bacl2: false, na2so4: false };
    this.flaskVol = INITIAL_FLASK_ML;
    this.hasSulfateInFlask = true;
    this.tubeBacl2Ml = 0;
    this.tubeOtherMl = 0;
    this.bacl2Vol = INITIAL_BOTTLE_ML;
    this.na2so4Vol = INITIAL_BOTTLE_ML;
    this.tubeInFlask = false;
    this.isSealed = false;
    this.isMixed = false;
    this.balanceObject = null;
    this.mass1 = null;
    this.mass2 = null;
    this.displayedBalanceMass = -1;
    this.filled = false;
    this.suspended = false;
    this.flaskLiquidFrac = -1;

    const resetAt = (id: VRObjectId, pos: THREE.Vector3) => {
      const o = this.objects[id];
      o.position.copy(pos);
      o.rotation.set(0, 0, 0);
    };
    resetAt('flask', this.flaskBenchPos);
    resetAt('tube', this.tubeStartPos);
    resetAt('cork', this.corkBenchPos);
    resetAt('bacl2', this.bacl2BenchPos);
    resetAt('na2so4', this.na2so4BenchPos);

    this.bacl2CapGroup.position.set(0, 0.155, 0);
    this.bacl2CapGroup.rotation.z = 0;
    this.na2so4CapGroup.position.set(0, 0.155, 0);
    this.na2so4CapGroup.rotation.z = 0;
    this.pouringStreamMesh.visible = false;
    this.pouringStreamMesh.rotation.set(0, 0, 0);
    this.flaskLiquidPivot.rotation.set(0, 0, 0);
    this.tubeLiquidPivot.rotation.set(0, 0, 0);
    this.bacl2LiquidPivot.rotation.set(0, 0, 0);
    this.na2so4LiquidPivot.rotation.set(0, 0, 0);

    for (const [id, p] of this.prevPositions) {
      p.copy(this.objects[id].position);
      const v = this.velocities.get(id);
      if (v) v.set(0, 0);
    }

    this.hands.resetToRest();
    this.updateBalanceDisplay(0);
    this.updateLiquidVisuals(0.016);
    this.applyCameraPreset('firstPerson');
    this.lastWarnText = '';
    this.refreshSnapshot(true);
  }

  public dispose(): void {
    this.disposed = true;
    this.staticCubeTarget?.dispose();
    this.staticCubeTarget = null;
    this.cubeCamera = null;
    this.renderer = null;
    this.hud.dispose();
    this.scene.traverse((o) => {
      const anyObj = o as unknown as { geometry?: THREE.BufferGeometry; material?: THREE.Material | THREE.Material[] };
      if (anyObj.geometry) anyObj.geometry.dispose();
      if (Array.isArray(anyObj.material)) anyObj.material.forEach((m) => m.dispose());
      else if (anyObj.material) anyObj.material.dispose();
    });
  }
}
