/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — 3D Chemistry Sandbox: Realistic Apparatus Builders
 * ═══════════════════════════════════════════════════════════════════
 *  Borosilicate glassware, printed graduation decals, reagent bottles
 *  with ribbed screw caps and paper labels, solid reagent jars and a
 *  laboratory Bunsen burner. Built with the same PBR materials as the
 *  Conservation of Mass VR lab.
 * ═══════════════════════════════════════════════════════════════════
 */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { canvasTexture, contactShadow, glassMaterial } from '../LabVisuals';
import { populateDigitalBalance, populateFlask, rebuildFlaskLiquid } from '../ApparatusFactory';
import {
  VESSEL_TEMPLATES,
  type ChemicalCategory,
  type ChemicalDef,
  type VesselKind,
} from './sandboxChemistry';

let glowTex: THREE.CanvasTexture | null = null;

/** Soft radial glow texture shared by flames, sparks and smoke. */
export function flameGlowTexture(): THREE.CanvasTexture {
  if (glowTex) return glowTex;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.35, 'rgba(255,255,255,0.5)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  glowTex = tex;
  return tex;
}

let flameGradTex: THREE.CanvasTexture | null = null;

/** Vertical alpha gradient for flame shells: soft base, bright body, faded tip, faint streaks. */
export function flameGradientTexture(): THREE.CanvasTexture {
  if (flameGradTex) return flameGradTex;
  const w = 64;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const v = 1 - y / (h - 1);
      let a: number;
      if (v < 0.12) a = 0.3 + (v / 0.12) * 0.6;
      else if (v < 0.5) a = 0.9;
      else a = Math.max(0, 0.9 * (1 - (v - 0.5) / 0.5));
      a = Math.pow(a, 1.1);
      for (let x = 0; x < w; x++) {
        const u = x / (w - 1);
        const streak = 0.85 + 0.15 * Math.sin(u * Math.PI * 2 * 9);
        const idx = (y * w + x) * 4;
        img.data[idx] = 255;
        img.data[idx + 1] = 255;
        img.data[idx + 2] = 255;
        img.data[idx + 3] = Math.round(Math.max(0, Math.min(1, a * streak)) * 255);
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  flameGradTex = tex;
  return tex;
}

/**
 * Alive flame motion: each frame the shell bends and ripples more toward the tip,
 * so the flame licks from side to side instead of scaling as one rigid shape.
 */
export function wobbleFlame(mesh: THREE.Mesh, time: number, seed: number, strength: number): void {
  const geo = mesh.geometry;
  const data = geo.userData as { flameBase?: Float32Array; flameTop?: number };
  const pos = geo.getAttribute('position') as THREE.BufferAttribute;
  if (!data.flameBase) {
    data.flameBase = new Float32Array(pos.array as Float32Array);
    let top = 0;
    for (let i = 1; i < data.flameBase.length; i += 3) top = Math.max(top, data.flameBase[i]);
    data.flameTop = Math.max(top, 0.001);
  }
  const base = data.flameBase;
  const top = data.flameTop ?? 1;
  for (let i = 0; i < pos.count; i++) {
    const n = i * 3;
    const bx = base[n];
    const by = base[n + 1];
    const bz = base[n + 2];
    const h = Math.max(0, by / top);
    // Sway grows toward the tip. Keep the offset small next to the flame radius (about 0.012 m),
    // or the shell tears into wide sheets instead of licking from side to side.
    const bend = h * h * 0.045;
    const dx =
      (Math.sin(time * 8.5 + by * 55 + seed) * 0.45 + Math.sin(time * 15.2 + by * 120 + seed * 2.1) * 0.25) *
      strength *
      bend;
    const dz =
      (Math.cos(time * 7.3 + by * 48 + seed * 1.7) * 0.4 + Math.sin(time * 12.9 + by * 90 + seed) * 0.22) *
      strength *
      bend;
    pos.setXYZ(i, bx + dx, by, bz + dz);
  }
  pos.needsUpdate = true;
}

export interface BubbleSeed {
  x: number;
  z: number;
  phase: number;
  speed: number;
}

export interface SmokeSeed {
  x: number;
  z: number;
  phase: number;
  speed: number;
  drift: number;
}

export interface VesselVisual {
  group: THREE.Group;
  liquidMesh: THREE.Mesh;
  liquidMat: THREE.MeshPhysicalMaterial;
  meniscus: THREE.Mesh | null;
  liquidKind: 'flask' | 'round' | 'cylinder';
  liquidBaseY: number;
  liquidMaxH: number;
  liquidRadius: number;
  /** Inner glass wall radius as a function of height above the liquid base. */
  liquidWall: ((y: number) => number) | null;
  mouthY: number;
  flameY: number;
  flameScale: number;
  precipitate: THREE.Mesh;
  precipitateMat: THREE.MeshStandardMaterial;
  solidPile: THREE.Mesh;
  solidMat: THREE.MeshStandardMaterial;
  bubbles: THREE.Points;
  bubbleMat: THREE.PointsMaterial;
  bubbleSeeds: BubbleSeed[];
  flameGroup: THREE.Group;
  flameOuterMat: THREE.MeshBasicMaterial;
  flameInnerMat: THREE.MeshBasicMaterial;
  flameCoreMat: THREE.MeshBasicMaterial;
  flameGlowMat: THREE.SpriteMaterial;
  /** Flame shells that get per-frame vertex wobble. */
  flameWobble: THREE.Mesh[];
  smoke: THREE.Points;
  smokeMat: THREE.PointsMaterial;
  smokeSeeds: SmokeSeed[];
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  builtFill: number;
  swirl: number;
  footprint: number;
}

export interface BottleVisual {
  group: THREE.Group;
  capGroup: THREE.Group;
  capClosedPos: THREE.Vector3;
  capOpenPos: THREE.Vector3;
  capClosedRot: number;
  capOpenRot: number;
  liquidPivot: THREE.Group | null;
  liquidMesh: THREE.Mesh | null;
  liquidMat: THREE.MeshPhysicalMaterial | null;
  solidChunks: THREE.Mesh[];
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  stockCapacity: number;
  mouthY: number;
  footprint: number;
  isJar: boolean;
}

export interface BurnerVisual {
  group: THREE.Group;
  flameGroup: THREE.Group;
  flameOuterMat: THREE.MeshBasicMaterial;
  flameInnerMat: THREE.MeshBasicMaterial;
  flameMantleMat: THREE.MeshBasicMaterial;
  flameGlowMat: THREE.SpriteMaterial;
  /** Flame shells that get per-frame vertex wobble. */
  flameWobble: THREE.Mesh[];
  flameLight: THREE.PointLight;
  /** Gas valve wheel; turns when the gas is switched ON. */
  knob: THREE.Group;
  /** Air collar; turns with the flame control. */
  collar: THREE.Group;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  footprint: number;
  /** Height of the wire gauze above the bench (where a vessel sits). */
  topY: number;
  /** Height of the barrel mouth above the bench (base of the flame). */
  barrelTopY: number;
}

export interface LighterVisual {
  group: THREE.Group;
  flameGroup: THREE.Group;
  flameOuterMat: THREE.MeshBasicMaterial;
  flameInnerMat: THREE.MeshBasicMaterial;
  nozzleTip: THREE.Vector3;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  footprint: number;
}

export interface BalanceVisual {
  group: THREE.Group;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  footprint: number;
}

const CATEGORY_COLOR: Record<ChemicalCategory, string> = {
  Acid: '#b91c1c',
  Base: '#1d4ed8',
  Salt: '#0e7490',
  Metal: '#475569',
  Oxidizer: '#7c3aed',
  Indicator: '#0f766e',
  Solvent: '#1477a8',
};

const CATEGORY_CAP: Record<ChemicalCategory, number> = {
  Acid: 0xb91c1c,
  Base: 0x1d4ed8,
  Salt: 0x1b1d20,
  Metal: 0x475569,
  Oxidizer: 0x7c3aed,
  Indicator: 0x0f766e,
  Solvent: 0x1477a8,
};

const AMBER_LIQUIDS = new Set(['agno3', 'kmno4', 'h2o2', 'hno3']);
const AMBER_SOLIDS = new Set(['i2']);

function isNearWhite(hex: string): boolean {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  return Math.max(r, g, b) - Math.min(r, g, b) < 0.14;
}

/* ─────────────────────────── LIQUID MATERIAL ─────────────────────────── */

function liquidMaterial(color: number): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.06,
    metalness: 0,
    transmission: 0,
    ior: 1.333,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    envMapIntensity: 1.25,
    specularIntensity: 1.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    side: THREE.DoubleSide,
  });
}

/** Thin additive selection ring with a faint outer glow. */
function createSelectionRing(radius: number): { ring: THREE.Mesh; ringMat: THREE.MeshBasicMaterial } {
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.93, radius, 64), ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.003;
  ring.renderOrder = 20;
  ring.visible = false;
  ring.raycast = () => {};
  const glowMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const glow = new THREE.Mesh(new THREE.RingGeometry(radius * 1.05, radius * 1.24, 64), glowMat);
  glow.position.z = 0.0004;
  glow.renderOrder = 19;
  glow.raycast = () => {};
  ring.add(glow);
  return { ring, ringMat };
}

/* ─────────────────────────── GRADUATION DECALS ─────────────────────────── */

function beakerMarksTexture(): THREE.CanvasTexture {
  return canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 4;
    ctx.font = 'bold 22px Arial, sans-serif';
    for (let i = 0; i < 5; i++) {
      const y = 190 - i * 32;
      ctx.beginPath();
      ctx.moveTo(36, y);
      ctx.lineTo(i % 2 === 0 ? 104 : 76, y);
      ctx.stroke();
    }
    ctx.fillText('100 mL', 106, 66);
  });
}

function tubeMarksTexture(): THREE.CanvasTexture {
  return canvasTexture(128, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
      const y = 150 + i * 20;
      ctx.beginPath();
      ctx.moveTo(28, y);
      ctx.lineTo(i % 2 === 0 ? 86 : 62, y);
      ctx.stroke();
    }
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('20 mL', 64, 60);
  });
}

function cylinderMarksTexture(): THREE.CanvasTexture {
  return canvasTexture(256, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const y = 70 + i * 28;
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(i % 2 === 0 ? 130 : 100, y);
      ctx.stroke();
    }
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('50 mL', 128, 40);
  });
}

function decalMaterial(map: THREE.CanvasTexture): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    map,
    transparent: true,
    opacity: 0.95,
    roughness: 0.5,
    metalness: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
}

/**
 * Realistic clear glass look: thin transparent body with bright Fresnel edges and sharp
 * reflections. The edge highlight is added in the fragment shader so it stays crisp at any zoom.
 */
function applyGlassLook(mat: THREE.MeshPhysicalMaterial, opacity = 0.15): THREE.MeshPhysicalMaterial {
  mat.transmission = 0;
  mat.transparent = true;
  mat.opacity = opacity;
  mat.roughness = 0.02;
  mat.metalness = 0;
  mat.ior = 1.5;
  mat.clearcoat = 1;
  mat.clearcoatRoughness = 0.02;
  mat.envMapIntensity = 1.9;
  mat.specularIntensity = 1.15;
  mat.depthWrite = false;
  mat.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `#include <opaque_fragment>
       float sbxFres = pow(1.0 - clamp(dot(normalize(vNormal), normalize(vViewPosition)), 0.0, 1.0), 2.4);
       gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.80, 0.93, 1.0), sbxFres * 0.85);
       gl_FragColor.a = clamp(gl_FragColor.a + sbxFres * 0.8, 0.0, 1.0);`
    );
  };
  mat.customProgramCacheKey = () => 'sandbox-glass-fresnel';
  return mat;
}

/* ─────────────────────────── VESSEL BUILDER ─────────────────────────── */

/** Piecewise inner-wall radius (metres, measured up from the liquid base). */
function wallFrom(pairs: Array<[number, number]>): (y: number) => number {
  return (y: number) => {
    if (y <= pairs[0][0]) return pairs[0][1];
    for (let i = 1; i < pairs.length; i++) {
      if (y <= pairs[i][0]) {
        const [y0, r0] = pairs[i - 1];
        const [y1, r1] = pairs[i];
        const k = (y - y0) / Math.max(0.0001, y1 - y0);
        return r0 + (r1 - r0) * k;
      }
    }
    return pairs[pairs.length - 1][1];
  };
}

/**
 * Liquid body that follows the inner glass wall with a small clearance, an open bottom
 * (the glass floor sits under it) and a concave meniscus on top.
 */
export function buildWallLiquidGeometry(wall: (y: number) => number, h: number): THREE.BufferGeometry {
  const margin = 0.0007;
  const rAt = (y: number) => Math.max(0.0015, wall(y) - margin);
  const height = Math.max(0.0004, h);
  const pts: THREE.Vector2[] = [new THREE.Vector2(rAt(0), 0)];
  const steps = 18;
  for (let i = 1; i <= steps; i++) {
    const y = height * (i / steps);
    pts.push(new THREE.Vector2(rAt(y), y));
  }
  const rTop = rAt(height);
  // Keep the meniscus curve small on thin layers so it never dips below the base.
  const sag = Math.min(1, height / 0.003);
  pts.push(new THREE.Vector2(rTop * 0.97, height + 0.0005 * sag));
  pts.push(new THREE.Vector2(rTop * 0.84, height + 0.0002 * sag));
  pts.push(new THREE.Vector2(rTop * 0.58, height - 0.0005 * sag));
  pts.push(new THREE.Vector2(rTop * 0.28, height - 0.0012 * sag));
  pts.push(new THREE.Vector2(0, height - 0.0014 * sag));
  return new THREE.LatheGeometry(pts, 72);
}

export function createVesselVisual(kind: VesselKind): VesselVisual {
  const tpl = VESSEL_TEMPLATES[kind];
  const group = new THREE.Group();
  const glassMat = applyGlassLook(glassMaterial({ thickness: 0.012, attenuation: 0xd8efef, attenuationDistance: 0.35, roughness: 0.02 }), 0.06);

  let ringRadius = 0.06;
  let liquidMat: THREE.MeshPhysicalMaterial;
  let liquidMesh: THREE.Mesh;
  let meniscus: THREE.Mesh | null = null;
  let liquidKind: VesselVisual['liquidKind'] = 'cylinder';
  let liquidBaseY = 0.006;
  let liquidMaxH = 0.08;
  let liquidRadius = 0.04;
  let liquidWall: ((y: number) => number) | null = null;
  let mouthY = tpl.height;
  let flameY = tpl.height + 0.02;
  let precipRadius = 0.03;

  const addGlass = (geo: THREE.BufferGeometry, y = 0, x = 0, z = 0): THREE.Mesh => {
    const mesh = new THREE.Mesh(geo, glassMat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.renderOrder = 3;
    group.add(mesh);
    return mesh;
  };

  if (kind === 'flask') {
    const handles = populateFlask(group);
    // Use the same glass material as the other sandbox vessels so all glassware looks consistent.
    group.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && mesh.renderOrder === 3 && (mesh.material as THREE.MeshPhysicalMaterial)?.isMeshPhysicalMaterial) {
        (mesh.material as THREE.Material).dispose();
        mesh.material = glassMat;
      }
    });
    liquidMesh = handles.liquidMesh;
    meniscus = handles.meniscus;
    handles.particles.visible = false;
    rebuildFlaskLiquid(liquidMesh, meniscus, 0);
    liquidMat = liquidMesh.material as THREE.MeshPhysicalMaterial;
    liquidKind = 'flask';
    liquidBaseY = 0.012;
    liquidMaxH = 0.086;
    liquidRadius = 0.055;
    mouthY = 0.19;
    flameY = 0.21;
    precipRadius = 0.05;
    ringRadius = 0.08;
  } else {
    liquidMat = liquidMaterial(0xcfe9f0);

    if (kind === 'beaker') {
      group.add(contactShadow(0.075, 0.5));
      const profile = [
        new THREE.Vector2(0, 0.0040), new THREE.Vector2(0.036, 0.0040), new THREE.Vector2(0.0400, 0.0055),
        new THREE.Vector2(0.0422, 0.0100), new THREE.Vector2(0.0428, 0.0600), new THREE.Vector2(0.0434, 0.0960),
        new THREE.Vector2(0.0446, 0.1005), new THREE.Vector2(0.0462, 0.1042), new THREE.Vector2(0.0468, 0.1062),
        new THREE.Vector2(0.0458, 0.1072), new THREE.Vector2(0.0442, 0.1068), new THREE.Vector2(0.0432, 0.1045),
        new THREE.Vector2(0.0418, 0.1000), new THREE.Vector2(0.0412, 0.0960), new THREE.Vector2(0.0405, 0.0600),
        new THREE.Vector2(0.0402, 0.0110), new THREE.Vector2(0.0365, 0.0072), new THREE.Vector2(0, 0.0072),
      ];
      addGlass(new THREE.LatheGeometry(profile, 72));
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.038, 0.068), decalMaterial(beakerMarksTexture()));
      decal.position.set(0, 0.055, 0.0434);
      decal.renderOrder = 4;
      decal.raycast = () => {};
      group.add(decal);
      liquidWall = wallFrom([[0, 0.0398], [0.088, 0.0410]]);
      liquidRadius = 0.0405;
      liquidBaseY = 0.0072;
      liquidMaxH = 0.0888;
      mouthY = 0.1072;
      flameY = 0.12;
      precipRadius = 0.036;
      ringRadius = 0.054;
    } else if (kind === 'tube') {
      group.add(contactShadow(0.028, 0.45));
      const profile = [
        new THREE.Vector2(0, 0.0012), new THREE.Vector2(0.0065, 0.0020), new THREE.Vector2(0.0098, 0.0055),
        new THREE.Vector2(0.0112, 0.0120), new THREE.Vector2(0.0112, 0.1200), new THREE.Vector2(0.0126, 0.1245),
        new THREE.Vector2(0.0134, 0.1275), new THREE.Vector2(0.0126, 0.1300), new THREE.Vector2(0.0112, 0.1298),
        new THREE.Vector2(0.0100, 0.1265), new THREE.Vector2(0.0100, 0.0140), new THREE.Vector2(0.0082, 0.0075),
        new THREE.Vector2(0.0055, 0.0045), new THREE.Vector2(0, 0.0045),
      ];
      addGlass(new THREE.LatheGeometry(profile, 48));
      const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.013, 0.042), decalMaterial(tubeMarksTexture()));
      decal.position.set(0, 0.075, 0.0114);
      decal.renderOrder = 4;
      decal.raycast = () => {};
      group.add(decal);
      liquidWall = wallFrom([[0, 0.0098], [0.115, 0.0098]]);
      liquidRadius = 0.0098;
      liquidBaseY = 0.0045;
      liquidMaxH = 0.114;
      mouthY = 0.13;
      flameY = 0.15;
      precipRadius = 0.0085;
      ringRadius = 0.02;
    } else if (kind === 'cylinder') {
      group.add(contactShadow(0.06, 0.5));
      const baseMat = new THREE.MeshStandardMaterial({ color: 0x353b42, roughness: 0.5, metalness: 0.35 });
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.049, 0.012, 40), baseMat);
      base.position.y = 0.006;
      base.castShadow = true;
      base.receiveShadow = true;
      group.add(base);
      const profile = [
        new THREE.Vector2(0, 0.002), new THREE.Vector2(0.014, 0.002), new THREE.Vector2(0.0178, 0.005),
        new THREE.Vector2(0.0188, 0.010), new THREE.Vector2(0.0188, 0.234), new THREE.Vector2(0.0196, 0.238),
        new THREE.Vector2(0.0212, 0.241), new THREE.Vector2(0.0214, 0.2445), new THREE.Vector2(0.0204, 0.2462),
        new THREE.Vector2(0.0190, 0.2455), new THREE.Vector2(0.0178, 0.240), new THREE.Vector2(0.0166, 0.234),
        new THREE.Vector2(0.0166, 0.010), new THREE.Vector2(0.0135, 0.0045), new THREE.Vector2(0, 0.0045),
      ];
      addGlass(new THREE.LatheGeometry(profile, 64), 0.012);
      const decal = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0191, 0.0191, 0.19, 12, 1, true, -Math.PI * 0.35, Math.PI * 0.7),
        decalMaterial(cylinderMarksTexture())
      );
      decal.position.y = 0.152;
      decal.renderOrder = 4;
      decal.raycast = () => {};
      group.add(decal);
      liquidWall = wallFrom([[0, 0.0163], [0.228, 0.0163]]);
      liquidRadius = 0.0163;
      liquidBaseY = 0.0165;
      liquidMaxH = 0.226;
      mouthY = 0.259;
      flameY = 0.275;
      precipRadius = 0.014;
      ringRadius = 0.056;
    } else if (kind === 'dish') {
      group.add(contactShadow(0.085, 0.5));
      const profile = [
        new THREE.Vector2(0, 0.004), new THREE.Vector2(0.045, 0.004), new THREE.Vector2(0.062, 0.014),
        new THREE.Vector2(0.074, 0.034), new THREE.Vector2(0.076, 0.042), new THREE.Vector2(0.072, 0.042),
        new THREE.Vector2(0.068, 0.034), new THREE.Vector2(0.058, 0.018), new THREE.Vector2(0.042, 0.008),
        new THREE.Vector2(0, 0.008),
      ];
      addGlass(new THREE.LatheGeometry(profile, 64));
      liquidWall = wallFrom([[0, 0.040], [0.010, 0.055], [0.022, 0.065], [0.030, 0.068]]);
      liquidRadius = 0.046;
      liquidBaseY = 0.008;
      liquidMaxH = 0.03;
      mouthY = 0.042;
      flameY = 0.06;
      precipRadius = 0.036;
      ringRadius = 0.082;
    } else if (kind === 'watch') {
      group.add(contactShadow(0.075, 0.45));
      const profile = [
        new THREE.Vector2(0, 0.002), new THREE.Vector2(0.03, 0.002), new THREE.Vector2(0.052, 0.007),
        new THREE.Vector2(0.064, 0.016), new THREE.Vector2(0.066, 0.02), new THREE.Vector2(0.063, 0.02),
        new THREE.Vector2(0.051, 0.011), new THREE.Vector2(0.03, 0.005), new THREE.Vector2(0, 0.005),
      ];
      addGlass(new THREE.LatheGeometry(profile, 64));
      liquidWall = wallFrom([[0, 0.034], [0.006, 0.051], [0.013, 0.061]]);
      liquidRadius = 0.048;
      liquidBaseY = 0.005;
      liquidMaxH = 0.014;
      mouthY = 0.02;
      flameY = 0.04;
      precipRadius = 0.036;
      ringRadius = 0.072;
    } else if (kind === 'crucible') {
      group.add(contactShadow(0.04, 0.45));
      const porcelain = new THREE.MeshStandardMaterial({ color: 0xf2efe8, roughness: 0.55, metalness: 0.02, envMapIntensity: 0.7 });
      const profile = [
        new THREE.Vector2(0, 0.002), new THREE.Vector2(0.018, 0.002), new THREE.Vector2(0.024, 0.006),
        new THREE.Vector2(0.029, 0.034), new THREE.Vector2(0.033, 0.048), new THREE.Vector2(0.0345, 0.054),
        new THREE.Vector2(0.0315, 0.054), new THREE.Vector2(0.028, 0.042), new THREE.Vector2(0.022, 0.009),
        new THREE.Vector2(0.016, 0.006), new THREE.Vector2(0, 0.006),
      ];
      const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 48), porcelain);
      body.castShadow = true;
      body.renderOrder = 3;
      group.add(body);
      liquidWall = wallFrom([[0, 0.016], [0.004, 0.021], [0.034, 0.027], [0.040, 0.029]]);
      liquidRadius = 0.019;
      liquidBaseY = 0.008;
      liquidMaxH = 0.036;
      mouthY = 0.054;
      flameY = 0.06;
      precipRadius = 0.015;
      ringRadius = 0.04;
    } else if (kind === 'funnel') {
      group.add(contactShadow(0.03, 0.35));
      const profile = [
        new THREE.Vector2(0, 0), new THREE.Vector2(0.005, 0), new THREE.Vector2(0.005, 0.06),
        new THREE.Vector2(0.012, 0.072), new THREE.Vector2(0.045, 0.14), new THREE.Vector2(0.048, 0.146),
        new THREE.Vector2(0.0455, 0.147), new THREE.Vector2(0.041, 0.14), new THREE.Vector2(0.01, 0.074),
        new THREE.Vector2(0.0035, 0.062), new THREE.Vector2(0.0035, 0.004), new THREE.Vector2(0, 0.004),
      ];
      addGlass(new THREE.LatheGeometry(profile, 64));
      liquidWall = wallFrom([[0, 0.010], [0.030, 0.026]]);
      liquidRadius = 0.016;
      liquidBaseY = 0.074;
      liquidMaxH = 0.034;
      mouthY = 0.146;
      flameY = 0.15;
      precipRadius = 0.01;
      ringRadius = 0.05;
    } else if (kind === 'volumetric') {
      group.add(contactShadow(0.06, 0.5));
      const profile = [
        new THREE.Vector2(0, 0.004), new THREE.Vector2(0.03, 0.004), new THREE.Vector2(0.042, 0.012),
        new THREE.Vector2(0.05, 0.032), new THREE.Vector2(0.05, 0.048), new THREE.Vector2(0.044, 0.068),
        new THREE.Vector2(0.03, 0.085), new THREE.Vector2(0.016, 0.098), new THREE.Vector2(0.012, 0.11),
        new THREE.Vector2(0.012, 0.188), new THREE.Vector2(0.0145, 0.193), new THREE.Vector2(0.0125, 0.196),
        new THREE.Vector2(0.0095, 0.193), new THREE.Vector2(0.0095, 0.11), new THREE.Vector2(0.013, 0.098),
        new THREE.Vector2(0.027, 0.085), new THREE.Vector2(0.041, 0.068), new THREE.Vector2(0.047, 0.048),
        new THREE.Vector2(0.047, 0.034), new THREE.Vector2(0.04, 0.014), new THREE.Vector2(0.028, 0.008),
        new THREE.Vector2(0, 0.008),
      ];
      addGlass(new THREE.LatheGeometry(profile, 72));
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.0124, 0.0009, 6, 24), glassMat);
      band.rotation.x = Math.PI / 2;
      band.position.y = 0.15;
      band.renderOrder = 3;
      group.add(band);
      liquidWall = wallFrom([[0, 0.034], [0.018, 0.0455], [0.038, 0.0460], [0.058, 0.040], [0.075, 0.026], [0.088, 0.013], [0.098, 0.0092]]);
      liquidRadius = 0.03;
      liquidBaseY = 0.01;
      liquidMaxH = 0.088;
      mouthY = 0.196;
      flameY = 0.21;
      precipRadius = 0.022;
      ringRadius = 0.058;
    } else if (kind === 'gasjar') {
      group.add(contactShadow(0.065, 0.5));
      const profile = [
        new THREE.Vector2(0, 0.004), new THREE.Vector2(0.044, 0.004), new THREE.Vector2(0.05, 0.012),
        new THREE.Vector2(0.05, 0.15), new THREE.Vector2(0.048, 0.152), new THREE.Vector2(0.055, 0.158),
        new THREE.Vector2(0.052, 0.162), new THREE.Vector2(0.045, 0.156), new THREE.Vector2(0.047, 0.15),
        new THREE.Vector2(0.047, 0.012), new THREE.Vector2(0.041, 0.008), new THREE.Vector2(0, 0.008),
      ];
      addGlass(new THREE.LatheGeometry(profile, 72));
      liquidWall = wallFrom([[0, 0.046], [0.138, 0.046]]);
      liquidRadius = 0.045;
      liquidBaseY = 0.008;
      liquidMaxH = 0.138;
      mouthY = 0.16;
      flameY = 0.175;
      precipRadius = 0.04;
      ringRadius = 0.06;
    } else {
      // Round flask: spherical body with a short neck.
      group.add(contactShadow(0.08, 0.5));
      const sphere = addGlass(new THREE.SphereGeometry(0.058, 64, 44), 0.062);
      sphere.castShadow = true;
      addGlass(new THREE.CylinderGeometry(0.018, 0.018, 0.06, 24, 1, true), 0.14);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.003, 10, 32), glassMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.17;
      rim.renderOrder = 3;
      group.add(rim);
      liquidKind = 'round';
      liquidWall = (y: number) => {
        const wy = 0.0085 + y - 0.062;
        const dy = Math.max(-0.0535, Math.min(0.0535, wy));
        return Math.sqrt(Math.max(0.000001, 0.0535 * 0.0535 - dy * dy));
      };
      liquidRadius = 0.05;
      liquidBaseY = 0.0085;
      liquidMaxH = 0.1;
      mouthY = 0.17;
      flameY = 0.19;
      precipRadius = 0.043;
      ringRadius = 0.066;
    }

    liquidMesh = new THREE.Mesh(buildWallLiquidGeometry(liquidWall ?? (() => liquidRadius), 0), liquidMat);
    liquidMesh.position.y = liquidBaseY;
    liquidMesh.renderOrder = 1;
    liquidMesh.raycast = () => {};
    liquidMesh.rotation.y = Math.PI;
    group.add(liquidMesh);
  }

  // Precipitate layer at the bottom of the vessel.
  const precipitateMat = new THREE.MeshStandardMaterial({ color: '#f5f5f5', roughness: 0.9, metalness: 0 });
  const precipitate = new THREE.Mesh(new THREE.CylinderGeometry(precipRadius, precipRadius, 0.008, 24), precipitateMat);
  precipitate.position.y = liquidBaseY + 0.004;
  precipitate.renderOrder = 1;
  precipitate.visible = false;
  precipitate.raycast = () => {};
  group.add(precipitate);

  // Undissolved solid pile.
  const solidMat = new THREE.MeshStandardMaterial({ color: '#b8bcc2', roughness: 0.75, metalness: 0.2 });
  const pileH = Math.min(0.02, Math.max(0.008, liquidMaxH * 0.5));
  const solidPile = new THREE.Mesh(new THREE.ConeGeometry(liquidRadius * 0.5, pileH, 16), solidMat);
  solidPile.position.y = liquidBaseY + pileH / 2;
  solidPile.renderOrder = 1;
  solidPile.visible = false;
  solidPile.raycast = () => {};
  group.add(solidPile);

  // Gas bubbles.
  const bubbleCount = 24;
  const bubbleSeeds: BubbleSeed[] = [];
  const bubblePositions = new Float32Array(bubbleCount * 3);
  for (let i = 0; i < bubbleCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.sqrt(Math.random()) * liquidRadius * 0.75;
    bubbleSeeds.push({
      x: Math.cos(angle) * rad,
      z: Math.sin(angle) * rad,
      phase: Math.random(),
      speed: 0.45 + Math.random() * 0.55,
    });
  }
  const bubbleGeo = new THREE.BufferGeometry();
  bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePositions, 3));
  const bubbleMat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: kind === 'tube' ? 0.006 : 0.009,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const bubbles = new THREE.Points(bubbleGeo, bubbleMat);
  bubbles.position.y = liquidBaseY;
  bubbles.visible = false;
  bubbles.raycast = () => {};
  group.add(bubbles);

  // Flame.
  const flameScale = THREE.MathUtils.clamp(tpl.footprint / 0.075, 0.55, 1.1);
  const flameGroup = new THREE.Group();
  flameGroup.position.y = flameY;
  flameGroup.visible = false;
  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: 0xff6a00,
    map: flameGradientTexture(),
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const flameInnerMat = new THREE.MeshBasicMaterial({
    color: 0xffe08a,
    map: flameGradientTexture(),
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const flameCoreMat = new THREE.MeshBasicMaterial({
    color: 0xfff3d6,
    map: flameGradientTexture(),
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
  const flameGlowMat = new THREE.SpriteMaterial({
    map: flameGlowTexture(),
    color: 0xffa040,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  // Teardrop flame: a soft outer body, a bright inner tongue and a white-hot core.
  const outerProfile = [
    new THREE.Vector2(0.0005, 0),
    new THREE.Vector2(0.013, 0.012),
    new THREE.Vector2(0.026, 0.038),
    new THREE.Vector2(0.031, 0.065),
    new THREE.Vector2(0.027, 0.09),
    new THREE.Vector2(0.017, 0.112),
    new THREE.Vector2(0.006, 0.126),
    new THREE.Vector2(0.0004, 0.132),
  ];
  const flameOuter = new THREE.Mesh(new THREE.LatheGeometry(outerProfile, 20), flameOuterMat);
  flameOuter.raycast = () => {};
  const innerProfile = [
    new THREE.Vector2(0.0004, 0),
    new THREE.Vector2(0.007, 0.008),
    new THREE.Vector2(0.014, 0.026),
    new THREE.Vector2(0.015, 0.045),
    new THREE.Vector2(0.011, 0.064),
    new THREE.Vector2(0.004, 0.076),
    new THREE.Vector2(0.0003, 0.08),
  ];
  const flameInner = new THREE.Mesh(new THREE.LatheGeometry(innerProfile, 16), flameInnerMat);
  flameInner.position.y = 0.006;
  flameInner.raycast = () => {};
  const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.0085, 0.045, 12, 1, true), flameCoreMat);
  flameCore.position.y = 0.028;
  flameCore.raycast = () => {};
  const flameGlow = new THREE.Sprite(flameGlowMat);
  flameGlow.position.y = 0.055;
  flameGlow.scale.set(0.16, 0.17, 1);
  flameGlow.raycast = () => {};
  flameGroup.add(flameOuter, flameInner, flameCore, flameGlow);
  group.add(flameGroup);

  // Smoke.
  const smokeCount = 22;
  const smokeSeeds: SmokeSeed[] = [];
  const smokePositions = new Float32Array(smokeCount * 3);
  for (let i = 0; i < smokeCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const rad = Math.random() * Math.max(0.02, liquidRadius * 0.6);
    smokeSeeds.push({
      x: Math.cos(angle) * rad,
      z: Math.sin(angle) * rad,
      phase: Math.random(),
      speed: 0.35 + Math.random() * 0.35,
      drift: (Math.random() - 0.5) * 0.04,
    });
  }
  const smokeGeo = new THREE.BufferGeometry();
  smokeGeo.setAttribute('position', new THREE.BufferAttribute(smokePositions, 3));
  const smokeMat = new THREE.PointsMaterial({
    color: 0xaab2bd,
    size: 0.04,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const smoke = new THREE.Points(smokeGeo, smokeMat);
  smoke.position.y = flameY;
  smoke.visible = false;
  smoke.raycast = () => {};
  group.add(smoke);

  // Soft selection ring sized to the vessel base.
  const { ring, ringMat } = createSelectionRing(ringRadius);
  group.add(ring);

  return {
    group,
    liquidMesh,
    liquidMat,
    meniscus,
    liquidKind,
    liquidBaseY,
    liquidMaxH,
    liquidRadius,
    liquidWall,
    mouthY,
    flameY,
    flameScale,
    precipitate,
    precipitateMat,
    solidPile,
    solidMat,
    bubbles,
    bubbleMat,
    bubbleSeeds,
    flameGroup,
    flameOuterMat,
    flameInnerMat,
    flameCoreMat,
    flameGlowMat,
    flameWobble: [flameOuter, flameInner, flameCore],
    smoke,
    smokeMat,
    smokeSeeds,
    ring,
    ringMat,
    builtFill: 0,
    swirl: 0,
    footprint: tpl.footprint,
  };
}

/* ─────────────────────────── REAGENT BOTTLES ─────────────────────────── */

function bottleLabelTexture(def: ChemicalDef, capacity: number): THREE.CanvasTexture {
  const theme = CATEGORY_COLOR[def.category];
  const unit = def.state === 'liquid' ? 'mL' : 'g';
  return canvasTexture(1024, 640, (ctx, w, h) => {
    ctx.fillStyle = '#f7f5ef';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = theme;
    ctx.fillRect(0, 0, w, 112);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.fillText('LABORATORY REAGENT', 48, 70);
    ctx.textAlign = 'right';
    ctx.font = 'bold 26px Arial, sans-serif';
    ctx.fillText('VIRTUALVIGYAN', w - 48, 68);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#123b3a';
    ctx.font = 'bold 150px Arial, sans-serif';
    ctx.fillText(def.formula, w / 2, 262);

    ctx.fillStyle = '#1f2a37';
    const nameSize = def.name.length > 20 ? 40 : 48;
    ctx.font = `bold ${nameSize}px Arial, sans-serif`;
    ctx.fillText(def.name, w / 2, 348);

    ctx.fillStyle = theme;
    ctx.font = 'bold 30px Consolas, monospace';
    ctx.fillText(
      def.state === 'liquid' ? `AQUEOUS SOLUTION · ${capacity} mL` : `SOLID REAGENT · ${capacity} g`,
      w / 2,
      408
    );

    if (def.hazard) {
      ctx.fillStyle = '#fee2e2';
      ctx.beginPath();
      ctx.roundRect(64, 444, 896, 84, 14);
      ctx.fill();
      ctx.strokeStyle = '#b91c1c';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#b91c1c';
      ctx.font = 'bold 36px Arial, sans-serif';
      ctx.fillText(`!  ${def.hazard.toUpperCase()}`, w / 2, 498);
    } else {
      ctx.fillStyle = '#e8f4f2';
      ctx.beginPath();
      ctx.roundRect(64, 444, 896, 84, 14);
      ctx.fill();
      ctx.fillStyle = '#0e6f6b';
      ctx.font = 'bold 34px Arial, sans-serif';
      ctx.fillText('LABORATORY GRADE · HANDLE WITH CARE', w / 2, 498);
    }

    ctx.fillStyle = '#1f2a37';
    ctx.font = 'bold 28px Consolas, monospace';
    ctx.fillText(`NET ${capacity} ${unit}  ·  LOT VV-26-${def.id.toUpperCase().slice(0, 4)}`, w / 2, 574);
    ctx.fillStyle = '#4b5563';
    ctx.font = '24px Arial, sans-serif';
    ctx.fillText('Store tightly closed in a cool, dry place.', w / 2, 612);
    ctx.fillStyle = theme;
    ctx.fillRect(0, h - 12, w, 12);
  });
}

function createScrewCap(color: number, radius: number, height: number): THREE.Group {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.06, envMapIntensity: 0.55 });
  const profile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius - 0.002, 0),
    new THREE.Vector2(radius, 0.0025),
    new THREE.Vector2(radius, height - 0.0035),
    new THREE.Vector2(radius - 0.0015, height - 0.0008),
    new THREE.Vector2(radius - 0.004, height),
    new THREE.Vector2(0, height),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), mat);
  body.castShadow = true;
  group.add(body);
  const ribCount = 26;
  const ribGeo = new THREE.BoxGeometry(0.0016, height * 0.66, 0.0022);
  for (let i = 0; i < ribCount; i++) {
    const a = (i / ribCount) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, mat);
    rib.position.set(Math.sin(a) * (radius + 0.0002), height * 0.47, Math.cos(a) * (radius + 0.0002));
    rib.rotation.y = a;
    group.add(rib);
  }
  const band = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.0004, 0.0012, 6, 36), mat);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.0045;
  group.add(band);
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.52, 0.0009, 6, 28), mat);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = height + 0.0002;
  group.add(topRing);
  return group;
}

export function createChemicalBottle(def: ChemicalDef, capacity: number): BottleVisual {
  const group = new THREE.Group();
  const isJar = def.state === 'solid';
  const capColor = CATEGORY_CAP[def.category];
  let capGroup: THREE.Group;
  let capClosedPos: THREE.Vector3;
  let capOpenPos: THREE.Vector3;
  let liquidPivot: THREE.Group | null = null;
  let liquidMesh: THREE.Mesh | null = null;
  let liquidMat: THREE.MeshPhysicalMaterial | null = null;
  const solidChunks: THREE.Mesh[] = [];
  let mouthY: number;
  let footprint: number;

  if (!isJar) {
    group.add(contactShadow(0.075, 0.5));
    const profile = [
      new THREE.Vector2(0, 0.003), new THREE.Vector2(0.03, 0.003), new THREE.Vector2(0.038, 0.0045),
      new THREE.Vector2(0.043, 0.009), new THREE.Vector2(0.044, 0.016), new THREE.Vector2(0.044, 0.092),
      new THREE.Vector2(0.0435, 0.101), new THREE.Vector2(0.041, 0.11), new THREE.Vector2(0.036, 0.119),
      new THREE.Vector2(0.029, 0.127), new THREE.Vector2(0.023, 0.133), new THREE.Vector2(0.021, 0.138),
      new THREE.Vector2(0.021, 0.149), new THREE.Vector2(0.0235, 0.151), new THREE.Vector2(0.0235, 0.154),
      new THREE.Vector2(0.021, 0.156),
      new THREE.Vector2(0.0188, 0.155), new THREE.Vector2(0.0188, 0.138), new THREE.Vector2(0.0208, 0.133),
      new THREE.Vector2(0.0268, 0.1265), new THREE.Vector2(0.0338, 0.1185), new THREE.Vector2(0.0388, 0.1095),
      new THREE.Vector2(0.041, 0.101), new THREE.Vector2(0.0413, 0.092), new THREE.Vector2(0.0413, 0.018),
      new THREE.Vector2(0.038, 0.011), new THREE.Vector2(0.03, 0.007), new THREE.Vector2(0.006, 0.006),
      new THREE.Vector2(0, 0.006),
    ];
    const amber = AMBER_LIQUIDS.has(def.id);
    const bodyMat = amber
      ? applyGlassLook(
          glassMaterial({
            tint: 0xe8a35d,
            attenuation: 0x8a3e0b,
            attenuationDistance: 0.035,
            thickness: 0.02,
            roughness: 0.055,
            transmission: 0.94,
          }),
          0.28
        )
      : applyGlassLook(
          glassMaterial({
            tint: 0xffffff,
            attenuation: 0xdaf0ec,
            attenuationDistance: 0.4,
            thickness: 0.008,
            roughness: 0.04,
          }),
          0.1
        );
    const bodyGeo = new THREE.LatheGeometry(profile, 48);
    bodyGeo.computeVertexNormals();
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    body.renderOrder = 3;
    group.add(body);

    liquidPivot = new THREE.Group();
    liquidPivot.position.y = 0.0195;
    const liqGeo = new THREE.CylinderGeometry(0.0398, 0.0398, 0.0745, 36);
    liqGeo.translate(0, 0.03725, 0);
    const color = isNearWhite(def.color) ? 0xcfe9f0 : new THREE.Color(def.color).getHex();
    liquidMat = liquidMaterial(color);
    liquidMesh = new THREE.Mesh(liqGeo, liquidMat);
    liquidMesh.renderOrder = 1;
    liquidMesh.raycast = () => {};
    liquidPivot.add(liquidMesh);
    group.add(liquidPivot);

    capGroup = createScrewCap(capColor, 0.027, 0.03);
    capGroup.position.set(0, 0.155, 0);
    group.add(capGroup);

    const labelTex = bottleLabelTexture(def, capacity);
    labelTex.anisotropy = 8;
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0446, 0.0446, 0.078, 44, 1, true, -Math.PI * 0.46, Math.PI * 0.92),
      new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.62, metalness: 0, envMapIntensity: 0.3, side: THREE.DoubleSide })
    );
    label.position.y = 0.058;
    label.castShadow = false;
    group.add(label);

    capClosedPos = new THREE.Vector3(0, 0.155, 0);
    capOpenPos = new THREE.Vector3(0.066, 0.126, 0.02);
    mouthY = 0.156;
    footprint = 0.07;
  } else {
    group.add(contactShadow(0.07, 0.5));
    const profile = [
      new THREE.Vector2(0, 0.003), new THREE.Vector2(0.03, 0.003), new THREE.Vector2(0.038, 0.005),
      new THREE.Vector2(0.042, 0.01), new THREE.Vector2(0.042, 0.085), new THREE.Vector2(0.04, 0.095),
      new THREE.Vector2(0.034, 0.104), new THREE.Vector2(0.03, 0.108), new THREE.Vector2(0.03, 0.112),
      new THREE.Vector2(0.032, 0.114), new THREE.Vector2(0.032, 0.118), new THREE.Vector2(0.029, 0.12),
      new THREE.Vector2(0.027, 0.119), new THREE.Vector2(0.027, 0.108), new THREE.Vector2(0.031, 0.103),
      new THREE.Vector2(0.037, 0.094), new THREE.Vector2(0.039, 0.085), new THREE.Vector2(0.039, 0.012),
      new THREE.Vector2(0.035, 0.008), new THREE.Vector2(0.028, 0.006), new THREE.Vector2(0, 0.006),
    ];
    const amber = AMBER_SOLIDS.has(def.id);
    const bodyMat = amber
      ? applyGlassLook(
          glassMaterial({
            tint: 0xe8a35d,
            attenuation: 0x8a3e0b,
            attenuationDistance: 0.035,
            thickness: 0.02,
            roughness: 0.055,
            transmission: 0.94,
          }),
          0.28
        )
      : applyGlassLook(
          glassMaterial({
            tint: 0xffffff,
            attenuation: 0xdaf0ec,
            attenuationDistance: 0.4,
            thickness: 0.008,
            roughness: 0.04,
          }),
          0.1
        );
    const bodyGeo = new THREE.LatheGeometry(profile, 48);
    bodyGeo.computeVertexNormals();
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.castShadow = true;
    body.renderOrder = 3;
    group.add(body);

    const chunkCount = 12;
    const isMetal = def.category === 'Metal';
    const chunkSize = isMetal ? 0.009 : 0.006;
    for (let i = 0; i < chunkCount; i++) {
      const mat = new THREE.MeshStandardMaterial({
        color: def.color,
        roughness: isMetal ? 0.35 : 0.85,
        metalness: isMetal ? 0.75 : 0.05,
      });
      const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(chunkSize, 0), mat);
      const a = Math.random() * Math.PI * 2;
      const r = Math.sqrt(Math.random()) * 0.024;
      chunk.position.set(Math.cos(a) * r, 0.014 + Math.random() * 0.05, Math.sin(a) * r);
      chunk.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      chunk.castShadow = false;
      group.add(chunk);
      solidChunks.push(chunk);
    }

    capGroup = createScrewCap(capColor, 0.034, 0.026);
    capGroup.position.set(0, 0.118, 0);
    group.add(capGroup);

    const labelTex = bottleLabelTexture(def, capacity);
    labelTex.anisotropy = 8;
    const label = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0426, 0.0426, 0.06, 44, 1, true, -Math.PI * 0.46, Math.PI * 0.92),
      new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.62, metalness: 0, envMapIntensity: 0.3, side: THREE.DoubleSide })
    );
    label.position.y = 0.05;
    label.castShadow = false;
    group.add(label);

    capClosedPos = new THREE.Vector3(0, 0.118, 0);
    capOpenPos = new THREE.Vector3(0.07, 0.09, 0.02);
    mouthY = 0.12;
    footprint = 0.065;
  }

  const { ring, ringMat } = createSelectionRing(footprint * 0.78);
  group.add(ring);

  return {
    group,
    capGroup,
    capClosedPos,
    capOpenPos,
    capClosedRot: 0,
    capOpenRot: -1.0,
    liquidPivot,
    liquidMesh,
    liquidMat,
    solidChunks,
    ring,
    ringMat,
    stockCapacity: capacity,
    mouthY,
    footprint,
    isJar,
  };
}

/* ─────────────────────────── BUNSEN BURNER ─────────────────────────── */

export function createBunsenBurner(): BurnerVisual {
  const group = new THREE.Group();
  group.add(contactShadow(0.08, 0.45));

  const castIron = new THREE.MeshStandardMaterial({ color: 0x262b31, roughness: 0.52, metalness: 0.55, envMapIntensity: 0.85 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xb9c0c6, roughness: 0.26, metalness: 0.95, envMapIntensity: 1.05 });
  const brass = new THREE.MeshStandardMaterial({ color: 0x9a8a63, roughness: 0.3, metalness: 0.9, envMapIntensity: 1.0 });
  const collarMat = new THREE.MeshStandardMaterial({ color: 0x8d949b, roughness: 0.36, metalness: 0.9, envMapIntensity: 1.0, side: THREE.DoubleSide });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x22262b, roughness: 0.9, metalness: 0.05 });
  const ceramicMat = new THREE.MeshStandardMaterial({ color: 0xd9d3c5, roughness: 0.75, metalness: 0.02 });
  const gaugeMat = new THREE.MeshStandardMaterial({ color: 0x737b84, roughness: 0.6, metalness: 0.5 });

  // Heavy cast base.
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.048, 0.012, 44), castIron);
  foot.position.y = 0.006;
  foot.castShadow = true;
  foot.receiveShadow = true;
  group.add(foot);
  const footStep = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.04, 0.007, 44), castIron);
  footStep.position.y = 0.0155;
  footStep.castShadow = true;
  group.add(footStep);

  // Gas inlet pipe, hose clamp and rubber hose.
  const inlet = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.036, 16), brass);
  inlet.rotation.x = Math.PI / 2;
  inlet.position.set(0, 0.021, -0.03);
  inlet.castShadow = true;
  group.add(inlet);
  const hoseClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.0064, 0.0064, 0.007, 16), steel);
  hoseClamp.rotation.x = Math.PI / 2;
  hoseClamp.position.set(0, 0.021, -0.047);
  group.add(hoseClamp);
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.021, -0.05),
    new THREE.Vector3(0.006, 0.012, -0.064),
    new THREE.Vector3(0.03, 0.0055, -0.078),
    new THREE.Vector3(0.064, 0.0055, -0.072),
  ]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 24, 0.0038, 8, false), rubber);
  hose.castShadow = true;
  group.add(hose);

  // Vertical barrel (chimney) with a brass base nut.
  const barrelTopY = 0.097;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0092, 0.0098, 0.078, 32), steel);
  barrel.position.y = barrelTopY - 0.039;
  barrel.castShadow = true;
  group.add(barrel);
  const baseNut = new THREE.Mesh(new THREE.CylinderGeometry(0.0125, 0.0125, 0.007, 28), brass);
  baseNut.position.y = 0.023;
  baseNut.castShadow = true;
  group.add(baseNut);

  // Rotating air collar with six air holes.
  const collar = new THREE.Group();
  collar.position.y = 0.038;
  const collarBody = new THREE.Mesh(new THREE.CylinderGeometry(0.0142, 0.0142, 0.02, 32, 1, true), collarMat);
  collarBody.castShadow = true;
  collar.add(collarBody);
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x090b0d });
  for (let i = 0; i < 6; i++) {
    const holder = new THREE.Group();
    holder.rotation.y = (i / 6) * Math.PI * 2;
    const hole = new THREE.Mesh(new THREE.CylinderGeometry(0.0023, 0.0023, 0.0026, 10), holeMat);
    hole.rotation.z = Math.PI / 2;
    hole.position.set(0.0142, 0.001, 0);
    holder.add(hole);
    collar.add(holder);
  }
  const collarRim = new THREE.Mesh(new THREE.TorusGeometry(0.0142, 0.0013, 10, 32), brass);
  collarRim.rotation.x = Math.PI / 2;
  collarRim.position.y = 0.01;
  collar.add(collarRim);
  group.add(collar);

  // Gas valve wheel on the right of the base.
  const valveStem = new THREE.Mesh(new THREE.CylinderGeometry(0.0036, 0.0036, 0.022, 14), brass);
  valveStem.rotation.z = Math.PI / 2;
  valveStem.position.set(0.05, 0.019, 0.004);
  valveStem.castShadow = true;
  group.add(valveStem);
  const knob = new THREE.Group();
  knob.position.set(0.062, 0.019, 0.004);
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.007, 28), gaugeMat);
  wheel.rotation.z = Math.PI / 2;
  wheel.castShadow = true;
  knob.add(wheel);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.009, 20), steel);
  hub.rotation.z = Math.PI / 2;
  knob.add(hub);
  const valveMark = new THREE.Mesh(new THREE.BoxGeometry(0.0076, 0.0018, 0.015), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
  valveMark.position.x = 0.0037;
  knob.add(valveMark);
  group.add(knob);

  // Tripod stand and wire gauze. The +X side stays open for the valve.
  const tripodMat = new THREE.MeshStandardMaterial({ color: 0x30363d, roughness: 0.4, metalness: 0.85, envMapIntensity: 0.95 });
  for (const deg of [60, 180, 300]) {
    const a = (deg * Math.PI) / 180;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.0024, 0.0028, 0.096, 12), tripodMat);
    leg.position.set(Math.cos(a) * 0.049, 0.052, Math.sin(a) * 0.049);
    leg.castShadow = true;
    group.add(leg);
    const footPad = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.003, 12), tripodMat);
    footPad.position.set(Math.cos(a) * 0.049, 0.0015, Math.sin(a) * 0.049);
    group.add(footPad);
  }
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.047, 0.0026, 12, 48), tripodMat);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = 0.098;
  topRing.castShadow = true;
  group.add(topRing);
  const gauze = new THREE.Mesh(
    new THREE.BoxGeometry(0.096, 0.0022, 0.096),
    new THREE.MeshStandardMaterial({ color: 0x7d858c, roughness: 0.55, metalness: 0.75, envMapIntensity: 0.9 })
  );
  gauze.position.y = 0.1012;
  gauze.castShadow = true;
  gauze.receiveShadow = true;
  group.add(gauze);
  const ceramic = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.0016, 32), ceramicMat);
  ceramic.position.y = 0.1028;
  ceramic.receiveShadow = true;
  group.add(ceramic);
  const topY = 0.1036;

  // Blue Bunsen flame: translucent outer cone, bright inner cone and glow.
  const flameGroup = new THREE.Group();
  flameGroup.position.y = barrelTopY;
  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: 0x2f8fff,
    map: flameGradientTexture(),
    transparent: true,
    opacity: 0.5,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const flameInnerMat = new THREE.MeshBasicMaterial({
    color: 0xbfe9ff,
    map: flameGradientTexture(),
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const flameMantleMat = new THREE.MeshBasicMaterial({
    color: 0xff9a3c,
    map: flameGradientTexture(),
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const flameGlowMat = new THREE.SpriteMaterial({
    map: flameGlowTexture(),
    color: 0x5aa9ff,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
  });
  // Detailed Bunsen flame: blue outer cone, bright inner cone, an orange luminous
  // mantle for a low air-starved flame, and a soft glow.
  const outerProfile = [
    new THREE.Vector2(0.0003, 0),
    new THREE.Vector2(0.005, 0.004),
    new THREE.Vector2(0.0095, 0.014),
    new THREE.Vector2(0.0118, 0.026),
    new THREE.Vector2(0.0105, 0.04),
    new THREE.Vector2(0.007, 0.051),
    new THREE.Vector2(0.003, 0.059),
    new THREE.Vector2(0.0003, 0.062),
  ];
  const outer = new THREE.Mesh(new THREE.LatheGeometry(outerProfile, 24), flameOuterMat);
  outer.raycast = () => {};
  const mantleProfile = [
    new THREE.Vector2(0.0003, 0),
    new THREE.Vector2(0.0055, 0.004),
    new THREE.Vector2(0.0102, 0.014),
    new THREE.Vector2(0.0128, 0.026),
    new THREE.Vector2(0.0114, 0.039),
    new THREE.Vector2(0.0076, 0.05),
    new THREE.Vector2(0.0032, 0.057),
    new THREE.Vector2(0.0003, 0.059),
  ];
  const mantle = new THREE.Mesh(new THREE.LatheGeometry(mantleProfile, 24), flameMantleMat);
  mantle.raycast = () => {};
  const innerProfile = [
    new THREE.Vector2(0.0003, 0),
    new THREE.Vector2(0.003, 0.003),
    new THREE.Vector2(0.0055, 0.011),
    new THREE.Vector2(0.0048, 0.019),
    new THREE.Vector2(0.0024, 0.026),
    new THREE.Vector2(0.0003, 0.028),
  ];
  const inner = new THREE.Mesh(new THREE.LatheGeometry(innerProfile, 16), flameInnerMat);
  inner.raycast = () => {};
  const flameGlow = new THREE.Sprite(flameGlowMat);
  flameGlow.position.y = 0.02;
  flameGlow.scale.set(0.085, 0.075, 1);
  flameGlow.raycast = () => {};
  flameGroup.add(outer, mantle, inner, flameGlow);
  flameGroup.visible = false;
  group.add(flameGroup);
  // Keep the flame light outside the hidden flame group. Its light count must not
  // change at ignition, or Three.js recompiles every material shader (long freeze).
  const flameLight = new THREE.PointLight(0x5aa9ff, 0, 0.7, 2);
  flameLight.position.set(0, barrelTopY, 0);
  group.add(flameLight);

  const { ring, ringMat } = createSelectionRing(0.066);
  group.add(ring);

  return {
    group,
    flameGroup,
    flameOuterMat,
    flameInnerMat,
    flameMantleMat,
    flameGlowMat,
    flameWobble: [outer, mantle, inner],
    flameLight,
    knob,
    collar,
    ring,
    ringMat,
    footprint: 0.062,
    topY,
    barrelTopY,
  };
}

/* ─────────────────────────── GAS LIGHTER ─────────────────────────── */

export function createLighter(): LighterVisual {
  const group = new THREE.Group();
  group.add(contactShadow(0.06, 0.35));

  const body = new THREE.MeshPhysicalMaterial({ color: 0x1d4ed8, roughness: 0.38, metalness: 0.1, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.9 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.6, metalness: 0.2 });
  const steel = new THREE.MeshStandardMaterial({ color: 0xc2c8ce, roughness: 0.24, metalness: 0.95, envMapIntensity: 1.1 });
  const triggerMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.1 });

  // Handle on the +X side, long metal nozzle on the -X side.
  const handle = new THREE.Mesh(new RoundedBoxGeometry(0.078, 0.018, 0.02, 4, 0.006), body);
  handle.position.set(0.062, 0.011, 0);
  handle.castShadow = true;
  handle.receiveShadow = true;
  group.add(handle);
  const endCap = new THREE.Mesh(new RoundedBoxGeometry(0.008, 0.016, 0.018, 2, 0.003), dark);
  endCap.position.set(0.103, 0.011, 0);
  endCap.castShadow = true;
  group.add(endCap);
  const trigger = new THREE.Mesh(new RoundedBoxGeometry(0.016, 0.005, 0.012, 2, 0.002), triggerMat);
  trigger.position.set(0.05, 0.022, 0);
  trigger.castShadow = true;
  group.add(trigger);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.012, 20), dark);
  neck.rotation.z = Math.PI / 2;
  neck.position.set(0.019, 0.013, 0);
  neck.castShadow = true;
  group.add(neck);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0038, 0.105, 16), steel);
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(-0.0335, 0.013, 0);
  nozzle.castShadow = true;
  group.add(nozzle);
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0042, 0.012, 18), steel);
  head.rotation.z = Math.PI / 2;
  head.position.set(-0.093, 0.013, 0);
  head.castShadow = true;
  group.add(head);
  const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0028, 0.0032, 0.006, 14), dark);
  tip.rotation.z = Math.PI / 2;
  tip.position.set(-0.101, 0.013, 0);
  group.add(tip);
  const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.0009, 0.0009, 0.011, 8), steel);
  prong.rotation.z = Math.PI / 2;
  prong.position.set(-0.1, 0.018, 0);
  group.add(prong);

  const flameGroup = new THREE.Group();
  flameGroup.position.set(-0.107, 0.014, 0);
  flameGroup.rotation.z = Math.PI / 2;
  const flameOuterMat = new THREE.MeshBasicMaterial({
    color: 0xffb347,
    map: flameGradientTexture(),
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const flameInnerMat = new THREE.MeshBasicMaterial({
    color: 0xbfe9ff,
    map: flameGradientTexture(),
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    toneMapped: false,
    side: THREE.DoubleSide,
  });
  const outer = new THREE.Mesh(new THREE.ConeGeometry(0.0065, 0.026, 12, 1, true), flameOuterMat);
  outer.position.y = 0.013;
  outer.raycast = () => {};
  const inner = new THREE.Mesh(new THREE.ConeGeometry(0.003, 0.013, 10, 1, true), flameInnerMat);
  inner.position.y = 0.0065;
  inner.raycast = () => {};
  flameGroup.add(outer, inner);
  flameGroup.visible = false;
  group.add(flameGroup);

  const { ring, ringMat } = createSelectionRing(0.07);
  ring.scale.set(1.5, 0.55, 1);
  group.add(ring);

  return {
    group,
    flameGroup,
    flameOuterMat,
    flameInnerMat,
    nozzleTip: new THREE.Vector3(-0.107, 0.014, 0),
    ring,
    ringMat,
    footprint: 0.072,
  };
}

/* ─────────────────────────── DIGITAL BALANCE ─────────────────────────── */

export function createDigitalBalance(): BalanceVisual {
  const group = new THREE.Group();
  const { canvas, texture } = populateDigitalBalance(group);

  const { ring, ringMat } = createSelectionRing(0.175);
  ring.position.y = 0.004;
  group.add(ring);

  return { group, canvas, texture, ring, ringMat, footprint: 0.15 };
}

/* ─────────────────────────── HANDHELD DIGITAL PROBE METERS ─────────────────────────── */

export type ProbeMeterKind = 'phmeter' | 'thermometer' | 'conductivity';

export interface ProbeMeterVisual {
  kind: ProbeMeterKind;
  group: THREE.Group;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  ring: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  footprint: number;
}

const PROBE_THEME: Record<
  ProbeMeterKind,
  { title: string; accent: string; screenBg: string; ledHex: number }
> = {
  phmeter: { title: 'DIGITAL pH METER', accent: '#38bdf8', screenBg: '#0b2538', ledHex: 0x38bdf8 },
  thermometer: { title: 'DIGITAL THERMOMETER', accent: '#fb923c', screenBg: '#2b1908', ledHex: 0xfb923c },
  conductivity: { title: 'EC CONDUCTIVITY', accent: '#a78bfa', screenBg: '#1d1438', ledHex: 0xa78bfa },
};

export function drawProbeMeterDisplay(
  canvas: HTMLCanvasElement,
  kind: ProbeMeterKind,
  readout: string,
  statusLabel: string,
  sampleName: string | null
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const theme = PROBE_THEME[kind];
  const w = canvas.width;
  const h = canvas.height;

  ctx.fillStyle = theme.screenBg;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  ctx.fillStyle = theme.accent;
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(theme.title, 12, 10);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 14px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(statusLabel, w - 12, 11);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 42px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(readout, w / 2, h / 2 + 4);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 14px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  ctx.fillText(sampleName ? `Sample: ${sampleName}` : 'Hold near any vessel to read', w / 2, h - 8);
}

export function createProbeMeter(kind: ProbeMeterKind): ProbeMeterVisual {
  const theme = PROBE_THEME[kind];
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.36, metalness: 0.25 });
  const accentMat = new THREE.MeshStandardMaterial({ color: theme.accent, roughness: 0.3, metalness: 0.2 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.2, metalness: 0.9 });
  const tipMat = new THREE.MeshStandardMaterial({
    color: kind === 'phmeter' ? 0x7dd3fc : kind === 'thermometer' ? 0xfdba74 : 0xc4b5fd,
    roughness: 0.18,
    metalness: 0.45,
  });

  // Angled benchtop/handheld meter chassis
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.022, 0.01);
  headGroup.rotation.x = -0.34;

  const chassis = new THREE.Mesh(new RoundedBoxGeometry(0.072, 0.024, 0.114, 3, 0.006), bodyMat);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  headGroup.add(chassis);

  // Colored collar stripe at probe jack
  const collar = new THREE.Mesh(new RoundedBoxGeometry(0.068, 0.026, 0.014, 2, 0.004), accentMat);
  collar.position.set(0, 0, -0.048);
  headGroup.add(collar);

  // Backlit LCD display screen
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  drawProbeMeterDisplay(
    canvas,
    kind,
    kind === 'phmeter' ? 'pH --.--' : kind === 'thermometer' ? '25.0 °C' : '0.00 mS',
    'READY',
    null
  );
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.06, 0.044),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
  );
  screen.rotation.x = -Math.PI / 2;
  screen.position.set(0, 0.0126, -0.006);
  headGroup.add(screen);

  // Keypad indicator buttons below LCD
  for (let i = -1; i <= 1; i++) {
    const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 0.004, 12), i === 0 ? accentMat : steelMat);
    btn.position.set(i * 0.018, 0.013, 0.034);
    headGroup.add(btn);
  }

  // Power LED
  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.003, 10, 8),
    new THREE.MeshBasicMaterial({ color: theme.ledHex, toneMapped: false })
  );
  led.position.set(0.026, 0.013, -0.036);
  headGroup.add(led);

  // Stainless steel sensor stem extending forward-downward for easy dipping
  const probeRod = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0028, 0.092, 12), steelMat);
  probeRod.rotation.x = Math.PI / 2 + 0.12;
  probeRod.position.set(0, -0.006, -0.096);
  probeRod.castShadow = true;
  headGroup.add(probeRod);

  const sensorTip = new THREE.Mesh(new THREE.SphereGeometry(0.0052, 12, 10), tipMat);
  sensorTip.position.set(0, -0.011, -0.142);
  headGroup.add(sensorTip);

  group.add(headGroup);

  const { ring, ringMat } = createSelectionRing(0.088);
  ring.position.y = 0.004;
  group.add(ring);

  return { kind, group, canvas, texture, ring, ringMat, footprint: 0.068 };
}
