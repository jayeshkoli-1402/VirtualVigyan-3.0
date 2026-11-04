/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — 4K Photorealistic 3D VR Chemistry Laboratory Scene
 * ═══════════════════════════════════════════════════════════════════
 *  - Crystal-clear borosilicate Erlenmeyer flask (FrontSide only, no dark ring artifacts)
 *  - High-contrast cylindrical wrap labels on reagent bottles with bold readable typography
 *  - Natural hanging suspension thread (no vertical antenna artifact)
 *  - Flush rubber cork seating in flask mouth
 *  - Collision-free physical kinematics (hands never penetrate glass or cross each other)
 *  - Automatic guided camera focus that smoothly tracks active experiment steps
 *  - Real-time mobile gyroscope device-orientation sensor tracking
 * ═══════════════════════════════════════════════════════════════════
 */

import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { VRFloatingHUD } from './VRFloatingHUD';
import { VRGloveHands } from './VRGloveHands';
import { labAudio } from './LabAudio';

export type VRStep =
  | 'SETUP_FLASK'
  | 'FILL_TUBE'
  | 'SUSPEND_TUBE'
  | 'SEAL_FLASK'
  | 'WEIGH_INITIAL'
  | 'MIX_REACTANTS'
  | 'OBSERVE'
  | 'WEIGH_FINAL'
  | 'COMPLETE';

export class ConservationScene3D {
  public scene: THREE.Scene;
  public camera: THREE.PerspectiveCamera;
  public hud: VRFloatingHUD;
  public hands: VRGloveHands;

  // 3D Laboratory Objects
  public flaskGroup: THREE.Group = new THREE.Group();
  public tubeGroup: THREE.Group = new THREE.Group();
  public corkMesh!: THREE.Mesh;
  public balanceGroup: THREE.Group = new THREE.Group();
  public na2so4Bottle: THREE.Group = new THREE.Group();
  public bacl2Bottle: THREE.Group = new THREE.Group();
  public testTubeRack: THREE.Group = new THREE.Group();

  // Glassware & Liquid Meshes
  public flaskLiquidMesh!: THREE.Mesh;
  public tubeLiquidMesh!: THREE.Mesh;
  private tubeThreadLine!: THREE.Line;
  private pouringStreamMesh!: THREE.Mesh;
  private balanceCanvas!: HTMLCanvasElement;
  private balanceTexture!: THREE.CanvasTexture;

  // State Management
  public currentStep: VRStep = 'SETUP_FLASK';
  public mass1: number = 148.65;
  public mass2: number = 148.65;
  public isFlaskOnBalance: boolean = false;
  public isMixed: boolean = false;
  public isSealed: boolean = false;
  public isSuspended: boolean = false;

  // High-Precision Coordinates in World Space (Side-by-side clear visibility)
  public readonly bacl2BenchPos = new THREE.Vector3(-0.66, 0.89, -0.20);
  public readonly na2so4BenchPos = new THREE.Vector3(-0.52, 0.89, -0.20);
  public readonly tubeRackPos = new THREE.Vector3(-0.36, 0.89, -0.20);
  public readonly corkBenchPos = new THREE.Vector3(-0.24, 0.89, -0.15);
  public readonly flaskBenchPos = new THREE.Vector3(-0.10, 0.89, -0.20);
  public readonly flaskCenterPos = new THREE.Vector3(0.0, 0.89, -0.20);
  public readonly flaskScalePos = new THREE.Vector3(0.30, 0.932, -0.20);

  // Automatic Guided Camera Tracking Target
  public cameraTargetLookAt: THREE.Vector3 = new THREE.Vector3(0, 0.96, -0.20);
  private currentCameraLookAt: THREE.Vector3 = new THREE.Vector3(0, 0.96, -0.20);

  // Animation Listeners
  public onStepChange?: (step: VRStep) => void;
  private mixers: Array<() => void> = [];

  constructor() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#94a3b8');

    // 4K Camera: Framed close-up with 46° FOV
    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.05, 100);
    this.camera.position.set(0, 1.20, 0.44);
    this.camera.lookAt(this.currentCameraLookAt);

    // In-World 3D HUD
    this.hud = new VRFloatingHUD();
    this.hud.mesh.position.set(0, 1.48, -0.95);
    this.scene.add(this.hud.mesh);

    // First-person blue nitrile glove hands (VR hands)
    this.hands = new VRGloveHands();
    this.camera.add(this.hands.group);
    this.scene.add(this.camera);

    this.setupLighting();
    this.buildLabEnvironment();
    this.buildDigitalBalance();
    this.buildConicalFlask();
    this.buildIgnitionTube();
    this.buildRubberCork();
    this.buildReagentBottles();
    this.buildTestTubeRack();
    this.buildPouringStream();

    this.updateHUDForStep();
  }

  public initEnvironment(renderer: THREE.WebGLRenderer) {
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      pmremGenerator.compileEquirectangularShader();
      const envTexture = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
      this.scene.environment = envTexture;
    } catch (e) {
      console.warn('Could not initialize RoomEnvironment:', e);
    }
  }

  // ── 1. Lighting Setup ──
  private setupLighting() {
    const ambient = new THREE.AmbientLight(0xffffff, 0.42);
    this.scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
    keyLight.position.set(0.6, 2.8, 0.8);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 4.5;
    keyLight.shadow.camera.left = -1.2;
    keyLight.shadow.camera.right = 1.2;
    keyLight.shadow.camera.top = 1.2;
    keyLight.shadow.camera.bottom = -1.2;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.radius = 2.2;
    this.scene.add(keyLight);

    const windowLight = new THREE.DirectionalLight(0xfef08a, 0.35);
    windowLight.position.set(3.5, 2.0, -0.3);
    this.scene.add(windowLight);

    const fillLight = new THREE.DirectionalLight(0x38bdf8, 0.25);
    fillLight.position.set(-2.5, 1.8, 0.5);
    this.scene.add(fillLight);
  }

  // ── 2. Clean Laboratory Room Environment ──
  private buildLabEnvironment() {
    const doodleTexture = this.generateScienceDoodleTexture();
    doodleTexture.anisotropy = 16;
    const wallGeo = new THREE.PlaneGeometry(9, 4.5);
    const wallMat = new THREE.MeshStandardMaterial({
      map: doodleTexture,
      roughness: 0.55,
      metalness: 0.05,
    });
    const backWall = new THREE.Mesh(wallGeo, wallMat);
    backWall.position.set(0, 2.1, -1.85);
    this.scene.add(backWall);

    const rightWallGeo = new THREE.PlaneGeometry(6, 4.5);
    const rightWallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 });
    const rightWall = new THREE.Mesh(rightWallGeo, rightWallMat);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.position.set(3.8, 2.1, 0);
    this.scene.add(rightWall);

    const leftWallGeo = new THREE.PlaneGeometry(6, 4.5);
    const leftWallMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.6 });
    const leftWall = new THREE.Mesh(leftWallGeo, leftWallMat);
    leftWall.rotation.y = Math.PI / 2;
    leftWall.position.set(-3.8, 2.1, 0);
    this.scene.add(leftWall);

    const floorGeo = new THREE.PlaneGeometry(9, 6);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.30, metalness: 0.1 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.set(0, 0, 0);
    floor.receiveShadow = true;
    this.scene.add(floor);

    // High-Contrast Charcoal Epoxy Laboratory Countertop
    const benchTopTex = this.generateEpoxyCountertopTexture();
    benchTopTex.anisotropy = 16;

    const benchGeo = new THREE.BoxGeometry(2.6, 0.08, 1.1);
    const benchMat = new THREE.MeshStandardMaterial({
      map: benchTopTex,
      color: 0x1e293b,
      roughness: 0.22,
      metalness: 0.12,
    });
    const bench = new THREE.Mesh(benchGeo, benchMat);
    bench.position.set(0, 0.85, -0.25);
    bench.receiveShadow = true;
    this.scene.add(bench);

    const trimGeo = new THREE.BoxGeometry(2.62, 0.024, 0.024);
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.25, metalness: 0.4 });
    const trim = new THREE.Mesh(trimGeo, trimMat);
    trim.position.set(0, 0.88, 0.30);
    this.scene.add(trim);
  }

  private generateEpoxyCountertopTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, 1024, 1024);

    for (let i = 0; i < 4000; i++) {
      const x = Math.random() * 1024;
      const y = Math.random() * 1024;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.12)';
      ctx.fillRect(x, y, 1.5, 1.5);
    }

    ctx.strokeStyle = 'rgba(2, 132, 199, 0.35)';
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, 992, 992);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  private createContactShadow(radius: number, opacity: number = 0.45): THREE.Mesh {
    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, `rgba(0, 0, 0, ${opacity})`);
    grad.addColorStop(0.5, `rgba(0, 0, 0, ${opacity * 0.5})`);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    const tex = new THREE.CanvasTexture(canvas);
    const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.002;
    return mesh;
  }

  // ── 3. Digital Analytical Weighing Balance ──
  private buildDigitalBalance() {
    const group = this.balanceGroup;
    group.position.copy(this.flaskScalePos);
    group.position.y = 0.89;

    const shadow = this.createContactShadow(0.18, 0.65);
    group.add(shadow);

    const baseGeo = new THREE.BoxGeometry(0.28, 0.055, 0.30);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.1 });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = 0.0275;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const panGeo = new THREE.CylinderGeometry(0.088, 0.088, 0.012, 48);
    const panMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.16,
      metalness: 0.95,
    });
    const pan = new THREE.Mesh(panGeo, panMat);
    pan.position.y = 0.061;
    pan.castShadow = true;
    pan.receiveShadow = true;
    group.add(pan);

    const pillarGeo = new THREE.CylinderGeometry(0.004, 0.004, 0.22, 16);
    const pillarMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.92, roughness: 0.1 });
    [
      [-0.11, -0.11],
      [0.11, -0.11],
      [-0.11, 0.11],
      [0.11, 0.11],
    ].forEach(([cx, cz]) => {
      const pillar = new THREE.Mesh(pillarGeo, pillarMat);
      pillar.position.set(cx, 0.165, cz);
      pillar.castShadow = true;
      group.add(pillar);
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.32,
      transmission: 0.95,
      roughness: 0.02,
      ior: 1.5,
      side: THREE.FrontSide,
      depthWrite: false,
    });

    const sideGlassGeo = new THREE.PlaneGeometry(0.22, 0.21);
    const leftGlass = new THREE.Mesh(sideGlassGeo, glassMat);
    leftGlass.rotation.y = Math.PI / 2;
    leftGlass.position.set(-0.11, 0.165, 0);
    group.add(leftGlass);

    const rightGlass = new THREE.Mesh(sideGlassGeo, glassMat);
    rightGlass.rotation.y = -Math.PI / 2;
    rightGlass.position.set(0.11, 0.165, 0);
    group.add(rightGlass);

    const backGlass = new THREE.Mesh(sideGlassGeo, glassMat);
    backGlass.position.set(0, 0.165, -0.11);
    group.add(backGlass);

    const topGlassGeo = new THREE.PlaneGeometry(0.22, 0.22);
    const topGlass = new THREE.Mesh(topGlassGeo, glassMat);
    topGlass.rotation.x = Math.PI / 2;
    topGlass.position.set(0, 0.27, 0);
    group.add(topGlass);

    // Green LCD Screen
    this.balanceCanvas = document.createElement('canvas');
    this.balanceCanvas.width = 512;
    this.balanceCanvas.height = 144;
    this.balanceTexture = new THREE.CanvasTexture(this.balanceCanvas);
    this.balanceTexture.anisotropy = 16;
    this.updateBalanceDisplay(0.0);

    const displayGeo = new THREE.PlaneGeometry(0.14, 0.038);
    const displayMat = new THREE.MeshBasicMaterial({ map: this.balanceTexture });
    const display = new THREE.Mesh(displayGeo, displayMat);
    display.position.set(0, 0.028, 0.151);
    group.add(display);

    [-0.08, 0.08].forEach((bx, idx) => {
      const btnGeo = new THREE.BoxGeometry(0.022, 0.012, 0.01);
      const btnMat = new THREE.MeshStandardMaterial({
        color: idx === 0 ? 0x0284c7 : 0x10b981,
        roughness: 0.3,
      });
      const btn = new THREE.Mesh(btnGeo, btnMat);
      btn.position.set(bx, 0.028, 0.151);
      group.add(btn);
    });

    this.scene.add(group);
  }

  public updateBalanceDisplay(mass: number) {
    const ctx = this.balanceCanvas.getContext('2d')!;
    ctx.fillStyle = '#022c22';
    ctx.fillRect(0, 0, 512, 144);

    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 128);

    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 72px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`${mass.toFixed(2)} g`, 256, 96);

    this.balanceTexture.needsUpdate = true;
  }

  // ── 4. Photorealistic Borosilicate Erlenmeyer Conical Flask ──
  // (FrontSide glass profile with clean normals: NO black ring or smudge artifacts!)
  private buildConicalFlask() {
    const group = this.flaskGroup;
    group.position.copy(this.flaskBenchPos);

    const shadow = this.createContactShadow(0.09, 0.55);
    group.add(shadow);

    // Smooth outer lathe profile with subtle rim curve
    const points: THREE.Vector2[] = [
      new THREE.Vector2(0, 0.003),
      new THREE.Vector2(0.040, 0.002),
      new THREE.Vector2(0.070, 0.005),
      new THREE.Vector2(0.075, 0.018), // Smooth rounded outer base
      new THREE.Vector2(0.027, 0.138), // Continuous conical body
      new THREE.Vector2(0.025, 0.180), // Cylindrical neck
      new THREE.Vector2(0.028, 0.186), // Flared beaded lip
      new THREE.Vector2(0.027, 0.189), // Top mouth rim
      new THREE.Vector2(0.024, 0.188),
    ];

    // 1. Liquid inside Flask (Rendered FIRST with renderOrder 1 so it is 100% visible through glass)
    const liquidPoints: THREE.Vector2[] = [
      new THREE.Vector2(0, 0.005),
      new THREE.Vector2(0.040, 0.005),
      new THREE.Vector2(0.066, 0.008),
      new THREE.Vector2(0.056, 0.060), // Meniscus outer rim
      new THREE.Vector2(0.052, 0.058), // Curved meniscus surface
      new THREE.Vector2(0, 0.056),
    ];

    const liquidGeo = new THREE.LatheGeometry(liquidPoints, 48);
    const liquidMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7, // Vibrant cyan-blue aqueous Na2SO4 solution
      transparent: true,
      opacity: 0.82,
      roughness: 0.15,
      metalness: 0.05,
      depthWrite: true,
    });

    this.flaskLiquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
    this.flaskLiquidMesh.renderOrder = 1;
    group.add(this.flaskLiquidMesh);

    // Liquid surface meniscus disc
    const meniscusGeo = new THREE.CircleGeometry(0.055, 36);
    const meniscusMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.75,
      roughness: 0.1,
    });
    const meniscus = new THREE.Mesh(meniscusGeo, meniscusMat);
    meniscus.rotation.x = -Math.PI / 2;
    meniscus.position.y = 0.058;
    this.flaskLiquidMesh.add(meniscus);

    // 2. Borosilicate Glass Flask (Rendered SECOND with renderOrder 2 on top of liquid)
    const latheGeo = new THREE.LatheGeometry(points, 48);
    latheGeo.computeVertexNormals();

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1.0,
      transmission: 0.96,
      roughness: 0.03,
      metalness: 0.0,
      ior: 1.52,
      thickness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      specularIntensity: 1.2,
      specularColor: new THREE.Color(0xffffff),
      attenuationColor: new THREE.Color(0xf0fdfa),
      attenuationDistance: 0.5,
      side: THREE.FrontSide, // FrontSide only: completely eliminates dark internal reflection rings!
      depthWrite: false,
    });

    const flaskGlass = new THREE.Mesh(latheGeo, glassMat);
    flaskGlass.castShadow = true;
    flaskGlass.renderOrder = 2;
    group.add(flaskGlass);

    // 3. Clean white enamel graduation markings patch
    const decalTex = this.generateFlaskGraduationTexture();
    decalTex.anisotropy = 16;

    const decalGeo = new THREE.PlaneGeometry(0.062, 0.095);
    const decalMat = new THREE.MeshBasicMaterial({
      map: decalTex,
      transparent: true,
      opacity: 0.90,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    });
    const decalMesh = new THREE.Mesh(decalGeo, decalMat);
    decalMesh.position.set(0, 0.078, 0.052);
    decalMesh.rotation.x = -0.26; // Match cone slope angle
    decalMesh.renderOrder = 3;
    group.add(decalMesh);

    this.scene.add(group);
  }

  private generateFlaskGraduationTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, 512, 512);

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;

    ctx.font = 'bold 32px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('BOROSIL®', 256, 90);

    ctx.font = '22px sans-serif';
    ctx.fillText('250 mL', 256, 125);
    ctx.fillText('APPROX.', 256, 150);

    const marks = [
      { y: 220, ml: '200' },
      { y: 290, ml: '150' },
      { y: 360, ml: '100' },
      { y: 430, ml: '50' },
    ];

    ctx.font = 'bold 24px monospace';
    ctx.textAlign = 'left';

    marks.forEach((m) => {
      ctx.beginPath();
      ctx.moveTo(170, m.y);
      ctx.lineTo(260, m.y);
      ctx.stroke();

      ctx.fillText(`${m.ml} mL`, 275, m.y + 8);

      ctx.beginPath();
      ctx.moveTo(210, m.y + 35);
      ctx.lineTo(250, m.y + 35);
      ctx.stroke();
    });

    const tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  // ── 5. Realistic Test Tube Ignition Tube with Natural Hanging Thread ──
  private buildIgnitionTube() {
    const group = this.tubeGroup;
    group.position.copy(this.tubeRackPos);

    const shadow = this.createContactShadow(0.04, 0.45);
    group.add(shadow);

    const points: THREE.Vector2[] = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.007, 0.002),
      new THREE.Vector2(0.012, 0.008),
      new THREE.Vector2(0.013, 0.014),
      new THREE.Vector2(0.013, 0.076),
      new THREE.Vector2(0.015, 0.078),
      new THREE.Vector2(0.014, 0.080),
      new THREE.Vector2(0.011, 0.076),
      new THREE.Vector2(0.011, 0.014),
      new THREE.Vector2(0.006, 0.004),
      new THREE.Vector2(0, 0.002),
    ];

    const tubeGeo = new THREE.LatheGeometry(points, 32);
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1.0,
      transmission: 0.96,
      roughness: 0.03,
      ior: 1.51,
      side: THREE.FrontSide,
      depthWrite: false,
    });

    const tube = new THREE.Mesh(tubeGeo, glassMat);
    tube.castShadow = true;
    group.add(tube);

    // Liquid in Tube
    const tubeLiquidGeo = new THREE.CylinderGeometry(0.010, 0.010, 0.052, 24);
    const tubeLiquidMat = new THREE.MeshPhysicalMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.85,
      transmission: 0.75,
      roughness: 0.05,
    });
    this.tubeLiquidMesh = new THREE.Mesh(tubeLiquidGeo, tubeLiquidMat);
    this.tubeLiquidMesh.position.y = 0.038;
    this.tubeLiquidMesh.scale.y = 0;
    group.add(this.tubeLiquidMesh);

    // Tied thread collar around tube neck
    const threadCollarGeo = new THREE.TorusGeometry(0.014, 0.0012, 8, 24);
    const threadMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const collar = new THREE.Mesh(threadCollarGeo, threadMat);
    collar.position.y = 0.074;
    collar.rotation.x = Math.PI / 2;
    group.add(collar);

    const knotGeo = new THREE.SphereGeometry(0.003, 8, 8);
    const knot = new THREE.Mesh(knotGeo, threadMat);
    knot.position.set(0.014, 0.074, 0);
    group.add(knot);

    // Realistic suspension thread: hangs naturally as a loop (NO 20cm antenna artifact!)
    const threadPoints = [
      new THREE.Vector3(0.014, 0.074, 0),
      new THREE.Vector3(0.010, 0.098, 0),
      new THREE.Vector3(0, 0.108, 0),
      new THREE.Vector3(-0.010, 0.098, 0),
      new THREE.Vector3(-0.014, 0.074, 0),
    ];
    const threadGeo = new THREE.BufferGeometry().setFromPoints(threadPoints);
    this.tubeThreadLine = new THREE.Line(threadGeo, new THREE.LineBasicMaterial({ color: 0xf8fafc, linewidth: 2 }));
    group.add(this.tubeThreadLine);

    this.scene.add(group);
  }

  // ── 6. Vulcanized Rubber Cork Stopper ──
  private buildRubberCork() {
    const corkGeo = new THREE.CylinderGeometry(0.026, 0.021, 0.034, 32);
    const corkMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.85,
      metalness: 0.02,
    });
    this.corkMesh = new THREE.Mesh(corkGeo, corkMat);
    this.corkMesh.position.copy(this.corkBenchPos);
    this.corkMesh.castShadow = true;

    const shadow = this.createContactShadow(0.035, 0.5);
    this.corkMesh.add(shadow);

    const ridgeGeo = new THREE.TorusGeometry(0.024, 0.002, 8, 32);
    const ridge = new THREE.Mesh(ridgeGeo, corkMat);
    ridge.position.y = 0.016;
    ridge.rotation.x = Math.PI / 2;
    this.corkMesh.add(ridge);

    this.scene.add(this.corkMesh);
  }

  // ── 7. Reagent Chemical Glass Bottles (Cylindrical Wrap Labels & Crystal-Clear Text) ──
  private buildReagentBottles() {
    // Na₂SO₄ Bottle
    this.na2so4Bottle = this.createReagentBottle({
      formula: 'Na₂SO₄',
      fullName: 'Sodium Sulfate',
      molarity: '0.1 M Aqueous',
      glassColor: 0xffffff,
      transmission: 0.85,
      capColor: 0x0284c7,
      themeColor: '#0284c7',
    });
    this.na2so4Bottle.position.copy(this.na2so4BenchPos);
    this.scene.add(this.na2so4Bottle);

    // BaCl₂ Bottle
    this.bacl2Bottle = this.createReagentBottle({
      formula: 'BaCl₂',
      fullName: 'Barium Chloride',
      molarity: '0.1 M Aqueous',
      glassColor: 0x9a3412, // Amber glass
      transmission: 0.70,
      capColor: 0x0f172a,
      themeColor: '#d97706',
      isToxic: true,
    });
    this.bacl2Bottle.position.copy(this.bacl2BenchPos);
    this.scene.add(this.bacl2Bottle);
  }

  private createReagentBottle(cfg: {
    formula: string;
    fullName: string;
    molarity: string;
    glassColor: number;
    transmission: number;
    capColor: number;
    themeColor: string;
    isToxic?: boolean;
  }): THREE.Group {
    const group = new THREE.Group();

    const shadow = this.createContactShadow(0.06, 0.55);
    group.add(shadow);

    const points: THREE.Vector2[] = [
      new THREE.Vector2(0, 0.002),
      new THREE.Vector2(0.038, 0.002),
      new THREE.Vector2(0.042, 0.008),
      new THREE.Vector2(0.042, 0.105),
      new THREE.Vector2(0.036, 0.125),
      new THREE.Vector2(0.020, 0.135),
      new THREE.Vector2(0.019, 0.155),
    ];

    const bottleGeo = new THREE.LatheGeometry(points, 36);
    const bottleMat = new THREE.MeshPhysicalMaterial({
      color: cfg.glassColor,
      transparent: true,
      opacity: 0.85,
      transmission: cfg.transmission,
      roughness: 0.08,
      ior: 1.52,
      side: THREE.FrontSide,
    });
    const body = new THREE.Mesh(bottleGeo, bottleMat);
    body.castShadow = true;
    group.add(body);

    const capGeo = new THREE.CylinderGeometry(0.023, 0.023, 0.026, 32);
    const capMat = new THREE.MeshStandardMaterial({ color: cfg.capColor, roughness: 0.40 });
    const cap = new THREE.Mesh(capGeo, capMat);
    cap.position.y = 0.155;
    cap.castShadow = true;
    group.add(cap);

    // High-Resolution 1024x512 Label Canvas wrapped directly onto the bottle cylinder
    const labelCanvas = document.createElement('canvas');
    labelCanvas.width = 1024;
    labelCanvas.height = 512;
    const ctx = labelCanvas.getContext('2d')!;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 1024, 512);

    // Colored top header bar
    ctx.fillStyle = cfg.themeColor;
    ctx.fillRect(0, 0, 1024, 56);

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 8;
    ctx.strokeRect(12, 12, 1000, 488);

    // BOLD Large Formula
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 112px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(cfg.formula, 512, 210);

    // Chemical Full Name
    ctx.fillStyle = '#1e293b';
    ctx.font = 'bold 52px sans-serif';
    ctx.fillText(cfg.fullName, 512, 290);

    // Concentration Badge
    ctx.fillStyle = cfg.themeColor;
    ctx.font = 'bold 40px monospace';
    ctx.fillText(cfg.molarity, 512, 360);

    // GHS Hazard Badge
    if (cfg.isToxic) {
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText('⚠️ TOXIC / HARMFUL', 512, 440);
    } else {
      ctx.fillStyle = '#0284c7';
      ctx.font = 'bold 36px sans-serif';
      ctx.fillText('NCERT CLASS 9 PRACTICAL', 512, 440);
    }

    const labelTex = new THREE.CanvasTexture(labelCanvas);
    labelTex.anisotropy = 16;
    labelTex.minFilter = THREE.LinearMipmapLinearFilter;

    // Curved cylindrical wrap decal directly on the bottle surface
    const labelGeo = new THREE.CylinderGeometry(0.0425, 0.0425, 0.075, 36, 1, true, -Math.PI * 0.40, Math.PI * 0.80);
    const labelMat = new THREE.MeshBasicMaterial({
      map: labelTex,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const labelMesh = new THREE.Mesh(labelGeo, labelMat);
    labelMesh.position.y = 0.065;
    group.add(labelMesh);

    return group;
  }

  // ── 8. Laboratory Test Tube Rack ──
  private buildTestTubeRack() {
    const group = this.testTubeRack;
    group.position.copy(this.tubeRackPos);

    const shadow = this.createContactShadow(0.12, 0.5);
    group.add(shadow);

    const baseGeo = new THREE.BoxGeometry(0.18, 0.015, 0.09);
    const rackMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const base = new THREE.Mesh(baseGeo, rackMat);
    base.position.y = 0.008;
    base.castShadow = true;
    base.receiveShadow = true;
    group.add(base);

    const topGeo = new THREE.BoxGeometry(0.18, 0.012, 0.09);
    const top = new THREE.Mesh(topGeo, rackMat);
    top.position.y = 0.075;
    top.castShadow = true;
    group.add(top);

    [-0.08, 0.08].forEach((px) => {
      const pillarGeo = new THREE.CylinderGeometry(0.005, 0.005, 0.075, 16);
      const pillar = new THREE.Mesh(pillarGeo, rackMat);
      pillar.position.set(px, 0.038, 0);
      pillar.castShadow = true;
      group.add(pillar);
    });

    const holeMat = new THREE.MeshBasicMaterial({ color: 0x0f172a });
    [-0.05, 0, 0.05].forEach((hx) => {
      const holeGeo = new THREE.CircleGeometry(0.015, 20);
      const hole = new THREE.Mesh(holeGeo, holeMat);
      hole.rotation.x = -Math.PI / 2;
      hole.position.set(hx, 0.082, 0);
      group.add(hole);
    });

    this.scene.add(group);
  }

  private buildPouringStream() {
    const streamGeo = new THREE.CylinderGeometry(0.002, 0.005, 0.14, 16);
    const streamMat = new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.85,
      transmission: 0.8,
      roughness: 0.04,
    });
    this.pouringStreamMesh = new THREE.Mesh(streamGeo, streamMat);
    this.pouringStreamMesh.visible = false;
    this.scene.add(this.pouringStreamMesh);
  }

  private generateScienceDoodleTexture(): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, 1024, 512);

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 3.0;

    const drawFlask = (x: number, y: number, s: number) => {
      ctx.beginPath();
      ctx.moveTo(x - 8 * s, y - 25 * s);
      ctx.lineTo(x + 8 * s, y - 25 * s);
      ctx.lineTo(x + 8 * s, y - 10 * s);
      ctx.lineTo(x + 25 * s, y + 20 * s);
      ctx.lineTo(x - 25 * s, y + 20 * s);
      ctx.lineTo(x - 8 * s, y - 10 * s);
      ctx.closePath();
      ctx.stroke();
    };

    drawFlask(160, 160, 1.4);
    drawFlask(520, 360, 1.2);
    drawFlask(880, 150, 1.5);

    ctx.fillStyle = '#0284c7';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl', 260, 80);
    ctx.fillText('m₁ = m₂ (Mass is Conserved)', 580, 470);
    ctx.fillText('E = mc²', 70, 80);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  // ═══════════════════════════════════════════════════════════════════
  //  PHYSICAL STEP TRANSITIONS & ANIMATIONS (Collision-Free)
  // ═══════════════════════════════════════════════════════════════════

  private worldToHandSpace(worldPos: THREE.Vector3): THREE.Vector3 {
    this.camera.updateMatrixWorld();
    this.hands.group.updateMatrixWorld();
    return this.hands.group.worldToLocal(worldPos.clone());
  }

  public triggerNextAction() {
    if (this.hands.isInteracting) return;

    switch (this.currentStep) {
      case 'SETUP_FLASK':
        labAudio.playClick();
        // Camera smoothly focuses on the reagent bottles & rack
        this.cameraTargetLookAt.set(-0.36, 0.96, -0.20);
        {
          const reachInCam = this.worldToHandSpace(this.bacl2BenchPos);
          const pourAboveTube = this.tubeRackPos.clone();
          pourAboveTube.y += 0.16;
          pourAboveTube.x += 0.04;
          const pourInCam = this.worldToHandSpace(pourAboveTube);

          const origBottlePos = this.bacl2Bottle.position.clone();

          this.hands.animatePickAndPour({
            reachTargetInCam: reachInCam,
            pourTargetInCam: pourInCam,
            onGrip: () => {},
            onPourStart: () => {
              labAudio.playLiquidPour();
              this.pouringStreamMesh.visible = true;
              this.pouringStreamMesh.position.set(this.tubeRackPos.x, this.tubeRackPos.y + 0.10, this.tubeRackPos.z);

              let pourFrame = 0;
              const fillStep = () => {
                pourFrame++;
                const fillP = Math.min(pourFrame / 25, 1.0);
                this.tubeLiquidMesh.scale.y = fillP;
                if (fillP < 1.0) requestAnimationFrame(fillStep);
              };
              fillStep();
            },
            onPourEnd: () => {
              this.pouringStreamMesh.visible = false;
            },
            onBottleMove: (handLocalPos, rotZ) => {
              const worldHand = this.hands.group.localToWorld(handLocalPos.clone());
              this.bacl2Bottle.position.copy(worldHand);
              this.bacl2Bottle.rotation.z = rotZ;
            },
            onRelease: () => {
              this.bacl2Bottle.position.copy(origBottlePos);
              this.bacl2Bottle.rotation.z = 0;
            },
            onComplete: () => {
              this.currentStep = 'FILL_TUBE';
              this.updateHUDForStep();
              if (this.onStepChange) this.onStepChange(this.currentStep);
            },
          });
        }
        break;

      case 'FILL_TUBE':
        labAudio.playClick();
        // Camera smoothly glides to center on the conical flask
        this.cameraTargetLookAt.set(-0.10, 0.96, -0.20);
        {
          const tubeRackInCam = this.worldToHandSpace(this.tubeRackPos);
          const flaskMouthWorld = this.flaskBenchPos.clone();
          flaskMouthWorld.y += 0.188;
          const flaskMouthInCam = this.worldToHandSpace(flaskMouthWorld);

          this.hands.animateSuspendTube({
            tubeRackInCam,
            flaskMouthInCam,
            onGripThread: () => {},
            onMoveTube: (handLocalPos) => {
              const worldHand = this.hands.group.localToWorld(handLocalPos.clone());
              this.tubeGroup.position.set(worldHand.x, worldHand.y - 0.08, worldHand.z);
            },
            onRelease: () => {
              this.tubeGroup.position.set(this.flaskBenchPos.x, this.flaskBenchPos.y + 0.08, this.flaskBenchPos.z);
              this.isSuspended = true;
              labAudio.playGlassClink();
            },
            onComplete: () => {
              this.currentStep = 'SUSPEND_TUBE';
              this.updateHUDForStep();
              if (this.onStepChange) this.onStepChange(this.currentStep);
            },
          });
        }
        break;

      case 'SUSPEND_TUBE':
        labAudio.playClick();
        {
          const corkBenchInCam = this.worldToHandSpace(this.corkBenchPos);
          const flaskMouthWorld = this.flaskBenchPos.clone();
          flaskMouthWorld.y += 0.188;
          const flaskMouthInCam = this.worldToHandSpace(flaskMouthWorld);

          this.hands.animateSealCork({
            corkBenchInCam,
            flaskMouthInCam,
            onGripCork: () => {},
            onMoveCork: (handLocalPos) => {
              const worldHand = this.hands.group.localToWorld(handLocalPos.clone());
              this.corkMesh.position.set(worldHand.x, worldHand.y - 0.02, worldHand.z);
            },
            onPressCork: () => {
              // Flush seating in mouth (halfway inside neck, resting on rim)
              this.corkMesh.position.set(this.flaskBenchPos.x, this.flaskBenchPos.y + 0.188, this.flaskBenchPos.z);
              this.isSealed = true;
              labAudio.playGlassClink();
            },
            onRelease: () => {},
            onComplete: () => {
              this.currentStep = 'SEAL_FLASK';
              this.updateHUDForStep();
              if (this.onStepChange) this.onStepChange(this.currentStep);
            },
          });
        }
        break;

      case 'SEAL_FLASK':
        labAudio.playClick();
        // Camera smoothly pans towards the digital balance
        this.cameraTargetLookAt.set(0.30, 0.96, -0.20);
        {
          const fromInCam = this.worldToHandSpace(this.flaskBenchPos);
          const toInCam = this.worldToHandSpace(this.flaskScalePos);

          this.hands.animatePickAndCarryFlask({
            fromInCam,
            toInCam,
            onGrip: () => {},
            onMoveFlask: (flaskLocalPos) => {
              const worldFlask = this.hands.group.localToWorld(flaskLocalPos.clone());
              this.flaskGroup.position.copy(worldFlask);
              this.tubeGroup.position.set(worldFlask.x, worldFlask.y + 0.08, worldFlask.z);
              this.corkMesh.position.set(worldFlask.x, worldFlask.y + 0.188, worldFlask.z);
            },
            onPlace: () => {
              this.flaskGroup.position.copy(this.flaskScalePos);
              this.tubeGroup.position.set(this.flaskScalePos.x, this.flaskScalePos.y + 0.08, this.flaskScalePos.z);
              this.corkMesh.position.set(this.flaskScalePos.x, this.flaskScalePos.y + 0.188, this.flaskScalePos.z);
              this.isFlaskOnBalance = true;
              this.updateBalanceDisplay(this.mass1);
              labAudio.playScaleBeep();
            },
            onComplete: () => {
              this.currentStep = 'WEIGH_INITIAL';
              this.updateHUDForStep();
              if (this.onStepChange) this.onStepChange(this.currentStep);
            },
          });
        }
        break;

      case 'WEIGH_INITIAL':
        labAudio.playClick();
        // Camera glides back to center workbench
        this.cameraTargetLookAt.set(0.0, 0.96, -0.20);
        {
          const fromInCam = this.worldToHandSpace(this.flaskScalePos);
          const toInCam = this.worldToHandSpace(this.flaskCenterPos);

          this.hands.animatePickAndCarryFlask({
            fromInCam,
            toInCam,
            onGrip: () => {},
            onMoveFlask: (flaskLocalPos) => {
              const worldFlask = this.hands.group.localToWorld(flaskLocalPos.clone());
              this.flaskGroup.position.copy(worldFlask);
              this.tubeGroup.position.set(worldFlask.x, worldFlask.y + 0.08, worldFlask.z);
              this.corkMesh.position.set(worldFlask.x, worldFlask.y + 0.188, worldFlask.z);
            },
            onPlace: () => {
              this.flaskGroup.position.copy(this.flaskCenterPos);
              this.tubeGroup.position.set(this.flaskCenterPos.x, this.flaskCenterPos.y + 0.08, this.flaskCenterPos.z);
              this.corkMesh.position.set(this.flaskCenterPos.x, this.flaskCenterPos.y + 0.188, this.flaskCenterPos.z);
              this.isFlaskOnBalance = false;
              this.updateBalanceDisplay(0.0);
            },
            onComplete: () => {
              this.currentStep = 'MIX_REACTANTS';
              this.updateHUDForStep();
              if (this.onStepChange) this.onStepChange(this.currentStep);
            },
          });
        }
        break;

      case 'MIX_REACTANTS':
        labAudio.playLiquidPour();
        this.cameraTargetLookAt.set(0.0, 0.96, -0.20);
        {
          const flaskInCam = this.worldToHandSpace(this.flaskCenterPos);

          this.hands.animateTwoHandedInvertAndSwirl({
            flaskInCam,
            onGrip: () => {},
            onRotateFlask: (angleZ, liftY) => {
              this.flaskGroup.position.y = this.flaskCenterPos.y + liftY;
              this.flaskGroup.rotation.z = angleZ;

              this.tubeGroup.position.y = this.flaskGroup.position.y + 0.08 * Math.cos(angleZ);
              this.tubeGroup.position.x = this.flaskCenterPos.x - 0.08 * Math.sin(angleZ);
              this.tubeGroup.rotation.z = angleZ;

              this.corkMesh.position.y = this.flaskGroup.position.y + 0.188 * Math.cos(angleZ);
              this.corkMesh.position.x = this.flaskCenterPos.x - 0.188 * Math.sin(angleZ);
              this.corkMesh.rotation.z = angleZ;
            },
            onInvertReaction: () => {
              this.tubeLiquidMesh.scale.y = 0;

              const mat = this.flaskLiquidMesh.material as THREE.MeshPhysicalMaterial;
              mat.color.set('#f8fafc');
              mat.opacity = 0.98;
              mat.transmission = 0.05;
              mat.roughness = 0.55;
              this.isMixed = true;
              labAudio.playGlassClink();
            },
            onComplete: () => {
              this.flaskGroup.rotation.z = 0;
              this.tubeGroup.rotation.z = 0;
              this.corkMesh.rotation.z = 0;
              this.currentStep = 'OBSERVE';
              this.updateHUDForStep();
              if (this.onStepChange) this.onStepChange(this.currentStep);
            },
          });
        }
        break;

      case 'OBSERVE':
        labAudio.playClick();
        this.cameraTargetLookAt.set(0.30, 0.96, -0.20);
        {
          const fromInCam = this.worldToHandSpace(this.flaskCenterPos);
          const toInCam = this.worldToHandSpace(this.flaskScalePos);

          this.hands.animatePickAndCarryFlask({
            fromInCam,
            toInCam,
            onGrip: () => {},
            onMoveFlask: (flaskLocalPos) => {
              const worldFlask = this.hands.group.localToWorld(flaskLocalPos.clone());
              this.flaskGroup.position.copy(worldFlask);
              this.tubeGroup.position.set(worldFlask.x, worldFlask.y + 0.08, worldFlask.z);
              this.corkMesh.position.set(worldFlask.x, worldFlask.y + 0.188, worldFlask.z);
            },
            onPlace: () => {
              this.flaskGroup.position.copy(this.flaskScalePos);
              this.tubeGroup.position.set(this.flaskScalePos.x, this.flaskScalePos.y + 0.08, this.flaskScalePos.z);
              this.corkMesh.position.set(this.flaskScalePos.x, this.flaskScalePos.y + 0.188, this.flaskScalePos.z);
              this.isFlaskOnBalance = true;
              this.updateBalanceDisplay(this.mass2);
              labAudio.playScaleBeep();
              labAudio.playBotChime();
            },
            onComplete: () => {
              this.currentStep = 'WEIGH_FINAL';
              this.updateHUDForStep();
              if (this.onStepChange) this.onStepChange(this.currentStep);
            },
          });
        }
        break;

      case 'WEIGH_FINAL':
        labAudio.playBotChime();
        this.currentStep = 'COMPLETE';
        this.updateHUDForStep();
        if (this.onStepChange) this.onStepChange(this.currentStep);
        break;

      case 'COMPLETE':
        this.resetScene();
        this.currentStep = 'SETUP_FLASK';
        this.updateHUDForStep();
        if (this.onStepChange) this.onStepChange(this.currentStep);
        break;
    }
  }

  public updateHUDForStep() {
    switch (this.currentStep) {
      case 'SETUP_FLASK':
        this.hud.renderHUD({
          stepTitle: 'Step 1: Set Up & Fill Ignition Tube',
          instruction: 'Conical flask contains 10 mL Na₂SO₄ solution. Fill ignition tube with 5 mL BaCl₂ solution.',
          reaction: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
          actionButton: { label: 'Fill Ignition Tube with BaCl₂ →', action: () => this.triggerNextAction() },
        });
        break;

      case 'FILL_TUBE':
        this.hud.renderHUD({
          stepTitle: 'Step 2: Suspend Tube in Flask',
          instruction: 'Ignition tube is filled with BaCl₂. Carefully suspend it inside the flask neck with thread.',
          reaction: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
          actionButton: { label: 'Suspend Tube in Flask with Thread →', action: () => this.triggerNextAction() },
        });
        break;

      case 'SUSPEND_TUBE':
        this.hud.renderHUD({
          stepTitle: 'Step 3: Seal Flask Airtight',
          instruction: 'Tube is safely suspended without spilling. Insert the rubber cork to seal closed system.',
          reaction: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
          actionButton: { label: 'Seal Flask with Rubber Cork →', action: () => this.triggerNextAction() },
        });
        break;

      case 'SEAL_FLASK':
        this.hud.renderHUD({
          stepTitle: 'Step 4: Record Initial Mass (M₁)',
          instruction: 'System is hermetically sealed. Place on digital balance to record initial mass M₁.',
          reaction: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
          actionButton: { label: 'Place Sealed Flask on Scale (Weigh M₁) →', action: () => this.triggerNextAction() },
        });
        break;

      case 'WEIGH_INITIAL':
        this.hud.renderHUD({
          stepTitle: 'Step 5: Move to Bench to Mix',
          instruction: `Initial mass recorded: M₁ = ${this.mass1.toFixed(2)} g. Move flask to center bench to mix.`,
          reaction: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
          mass1: this.mass1,
          actionButton: { label: 'Move to Bench to Mix Reactants →', action: () => this.triggerNextAction() },
        });
        break;

      case 'MIX_REACTANTS':
        this.hud.renderHUD({
          stepTitle: 'Step 6: Invert & Swirl Flask',
          instruction: 'Invert and swirl the flask to mix BaCl₂ with Na₂SO₄ and trigger the chemical reaction.',
          reaction: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
          mass1: this.mass1,
          actionButton: { label: '🔄 Invert & Swirl Flask to Mix Solutions', action: () => this.triggerNextAction() },
        });
        break;

      case 'OBSERVE':
        this.hud.renderHUD({
          stepTitle: 'Step 7: Observe White Precipitate',
          instruction: 'Curdy white precipitate of BaSO₄ has formed! Now re-weigh the sealed flask on the scale.',
          reaction: 'BaCl₂ + Na₂SO₄ → BaSO₄↓ (White Precipitate) + 2NaCl',
          mass1: this.mass1,
          actionButton: { label: 'Place on Scale for Final Mass (M₂) →', action: () => this.triggerNextAction() },
        });
        break;

      case 'WEIGH_FINAL':
        this.hud.renderHUD({
          stepTitle: 'Step 8: Final Mass (M₂)',
          instruction: `Final mass M₂ = ${this.mass2.toFixed(2)} g. M₁ equals M₂! Total mass is perfectly conserved.`,
          reaction: 'Law Verified: Total Mass Before = Total Mass After',
          mass1: this.mass1,
          mass2: this.mass2,
          actionButton: { label: 'Complete Experiment & Review Score →', action: () => this.triggerNextAction() },
        });
        break;

      case 'COMPLETE':
        this.hud.renderHUD({
          stepTitle: '🎉 Law of Conservation of Mass Verified!',
          instruction: `M₁ (${this.mass1.toFixed(2)} g) = M₂ (${this.mass2.toFixed(2)} g). ΔM = 0.00 g. 100/100 Points!`,
          reaction: 'Total Mass of Reactants = Total Mass of Products',
          mass1: this.mass1,
          mass2: this.mass2,
          actionButton: { label: 'Restart 3D VR Simulation ↺', action: () => this.triggerNextAction() },
        });
        break;
    }
  }

  public resetScene() {
    this.flaskGroup.position.copy(this.flaskBenchPos);
    this.flaskGroup.rotation.set(0, 0, 0);

    this.tubeGroup.position.copy(this.tubeRackPos);
    this.tubeGroup.rotation.set(0, 0, 0);
    this.tubeLiquidMesh.scale.y = 0;

    this.corkMesh.position.copy(this.corkBenchPos);
    this.corkMesh.rotation.set(0, 0, 0);

    this.bacl2Bottle.position.copy(this.bacl2BenchPos);
    this.bacl2Bottle.rotation.set(0, 0, 0);

    this.na2so4Bottle.position.copy(this.na2so4BenchPos);
    this.na2so4Bottle.rotation.set(0, 0, 0);

    const flaskMat = this.flaskLiquidMesh.material as THREE.MeshPhysicalMaterial;
    flaskMat.color.set('#38bdf8');
    flaskMat.opacity = 0.88;
    flaskMat.transmission = 0.72;
    flaskMat.roughness = 0.04;

    this.isFlaskOnBalance = false;
    this.isMixed = false;
    this.isSealed = false;
    this.isSuspended = false;
    this.updateBalanceDisplay(0.0);
    this.hands.resetToRest();
    this.cameraTargetLookAt.set(0, 0.96, -0.20);
  }

  public update(delta: number = 0.016) {
    this.hands.update(delta);

    // Smoothly ease camera lookAt towards active focus target
    this.currentCameraLookAt.lerp(this.cameraTargetLookAt, delta * 3.0);
    this.camera.lookAt(this.currentCameraLookAt);

    for (const fn of this.mixers) fn();
  }

  public dispose() {
    this.hud.dispose();
  }
}
