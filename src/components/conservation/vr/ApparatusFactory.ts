/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — Realistic Laboratory Apparatus Builders
 * ═══════════════════════════════════════════════════════════════════
 *  Physically based borosilicate glass (transmission + attenuation),
 *  thick glass walls, rolled rims, printed reagent labels, ribbed
 *  screw caps, tapered rubber bung, wooden tube rack and a precision
 *  analytical balance with a glass draft shield.
 * ═══════════════════════════════════════════════════════════════════
 */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { canvasTexture, contactShadow, glassMaterial, makeCanvas, woodTexture } from './LabVisuals';

export interface FlaskHandles {
  liquidPivot: THREE.Group;
  liquidMesh: THREE.Mesh;
  meniscus: THREE.Mesh;
  particles: THREE.Points;
}

export interface TubeHandles {
  liquidPivot: THREE.Group;
  liquidMesh: THREE.Mesh;
}

export interface BottleHandles {
  group: THREE.Group;
  capGroup: THREE.Group;
  liquidPivot: THREE.Group;
  liquidMesh: THREE.Mesh;
}

export interface BalanceHandles {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
}

const FLASK_LIQUID_BASE_Y = 0.012;
const FLASK_LIQUID_HEIGHT = 0.086;

/* ─────────────────────────── LIQUIDS ─────────────────────────── */

function aqueousMaterial(color = 0xcfe9f0): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.025,
    metalness: 0,
    transmission: 0.93,
    thickness: 0.035,
    ior: 1.333,
    transparent: true,
    opacity: 1.0,
    attenuationColor: new THREE.Color(0x5fa9bf),
    attenuationDistance: 0.06,
    depthWrite: false,
    envMapIntensity: 1.05,
    specularIntensity: 1.0,
    side: THREE.DoubleSide,
  });
}

function softDotTexture(): THREE.CanvasTexture {
  return canvasTexture(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.45, 'rgba(255,255,255,0.85)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
  });
}

// Inner glass wall of the flask, measured from the liquid base (world y = 0.012).
const FLASK_INNER_WALL: Array<[number, number]> = [
  [0, 0.07],
  [0.006, 0.0725],
  [0.012, 0.0715],
  [0.050, 0.0545],
  [0.088, 0.0375],
  [0.122, 0.0245],
  [0.174, 0.023],
];

function flaskInnerRadius(localY: number): number {
  const t = FLASK_INNER_WALL;
  if (localY <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) {
    if (localY <= t[i][0]) {
      const [y0, r0] = t[i - 1];
      const [y1, r1] = t[i];
      const k = (localY - y0) / (y1 - y0);
      return r0 + (r1 - r0) * k;
    }
  }
  return t[t.length - 1][1];
}

/** Rebuilds the conical liquid volume so its surface always stays just inside the flask wall. */
export function rebuildFlaskLiquid(mesh: THREE.Mesh, meniscus: THREE.Mesh, frac: number): void {
  const f = THREE.MathUtils.clamp(frac, 0, 1);
  const h = Math.max(0.0004, FLASK_LIQUID_HEIGHT * f);
  const margin = 0.0004;
  const rAt = (hh: number) => Math.max(0.004, flaskInnerRadius(hh) - margin);
  // Open bottom: the glass base covers it. A bottom face caused a jagged edge at the rim.
  const pts: THREE.Vector2[] = [new THREE.Vector2(rAt(0), 0)];
  for (const lv of [0.004, 0.010, 0.016, 0.030, 0.054, 0.072, 0.086]) {
    if (lv < h - 0.0015) pts.push(new THREE.Vector2(rAt(lv), lv));
  }
  const rTop = rAt(h);
  // Slightly dished meniscus: the edge sits a little higher than the centre.
  // Scale it down on thin layers so it never dips below the base.
  const sag = Math.min(1, h / 0.003);
  pts.push(new THREE.Vector2(rTop, h));
  pts.push(new THREE.Vector2(rTop * 0.96, h + 0.0005 * sag));
  pts.push(new THREE.Vector2(rTop * 0.82, h + 0.0002 * sag));
  pts.push(new THREE.Vector2(rTop * 0.56, h - 0.0005 * sag));
  pts.push(new THREE.Vector2(rTop * 0.27, h - 0.0012 * sag));
  pts.push(new THREE.Vector2(0, h - 0.0014 * sag));
  mesh.geometry.dispose();
  mesh.geometry = new THREE.LatheGeometry(pts, 48);
  mesh.position.y = FLASK_LIQUID_BASE_Y;
  meniscus.position.set(0, FLASK_LIQUID_BASE_Y + h + 0.0003, 0);
  meniscus.scale.set(rTop * 0.99, rTop * 0.99, 1);
}

/* ─────────────────────────── CONICAL FLASK ─────────────────────────── */

function flaskGraduationTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 640, (ctx, w) => {
    ctx.clearRect(0, 0, w, 640);
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.textAlign = 'center';
    ctx.font = 'bold 46px Arial, sans-serif';
    ctx.fillText('BOROSIL®', 256, 70);
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.fillText('250 mL', 256, 118);
    ctx.font = '22px Arial, sans-serif';
    ctx.fillText('APPROX. VOL.', 256, 150);

    const labels = ['200', '150', '100', '50'];
    ctx.textAlign = 'left';
    ctx.font = 'bold 26px Arial, sans-serif';
    labels.forEach((label, i) => {
      const y = 220 + i * 84;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(150, y);
      ctx.lineTo(276, y);
      ctx.stroke();
      ctx.fillText(label, 292, y + 10);
      // minor ticks below
      for (let k = 1; k <= 3; k++) {
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(198 + (k % 2) * 20, y + k * 21);
        ctx.lineTo(276, y + k * 21);
        ctx.stroke();
      }
    });
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(276, 196);
    ctx.lineTo(276, 570);
    ctx.stroke();
  });
}

export function populateFlask(group: THREE.Group): FlaskHandles {
  group.add(contactShadow(0.1, 0.55));

  // Liquid
  const liquidPivot = new THREE.Group();
  const liquidMat = aqueousMaterial();
  const liquidMesh = new THREE.Mesh(new THREE.BufferGeometry(), liquidMat);
  liquidMesh.renderOrder = 1;
  liquidMesh.raycast = () => {};
  const meniscusMat = new THREE.MeshPhysicalMaterial({
    color: 0xcfe9f0,
    roughness: 0.02,
    transmission: 0.9,
    thickness: 0.02,
    ior: 1.333,
    transparent: true,
    opacity: 1,
    attenuationColor: new THREE.Color(0x6fb6c8),
    attenuationDistance: 0.06,
    side: THREE.DoubleSide,
    depthWrite: false,
    envMapIntensity: 1.1,
  });
  const meniscus = new THREE.Mesh(new THREE.CircleGeometry(1, 48), meniscusMat);
  meniscus.rotation.x = -Math.PI / 2;
  meniscus.renderOrder = 1;
  meniscus.raycast = () => {};
  rebuildFlaskLiquid(liquidMesh, meniscus, 0.25);
  liquidMesh.rotation.y = Math.PI; // Keep the lathe seam at the back.
  liquidPivot.add(liquidMesh, meniscus);

  // White BaSO4 precipitate particles (shown after mixing)
  const count = 240;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const y = 0.010 + Math.random() * 0.024;
    const maxR = Math.max(0.012, 0.0715 - 0.427 * Math.max(0, y - 0.012));
    const r = Math.sqrt(Math.random()) * maxR * 0.92;
    const a = Math.random() * Math.PI * 2;
    positions[i * 3] = Math.cos(a) * r;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(a) * r;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.0048,
      map: softDotTexture(),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      alphaTest: 0.04,
      sizeAttenuation: true,
    })
  );
  particles.visible = false;
  particles.renderOrder = 2;
  particles.raycast = () => {};
  liquidPivot.add(particles);
  group.add(liquidPivot);

  // Thick-walled borosilicate glass body
  const profile = [
    // Solid thick glass base with the cavity floor at y = 0.012.
    new THREE.Vector2(0, 0.0025),
    new THREE.Vector2(0.076, 0.0025),
    new THREE.Vector2(0.076, 0.012),
    new THREE.Vector2(0.0765, 0.018),
    new THREE.Vector2(0.074, 0.024),
    new THREE.Vector2(0.057, 0.062),
    new THREE.Vector2(0.04, 0.1),
    new THREE.Vector2(0.027, 0.134),
    new THREE.Vector2(0.0255, 0.146),
    new THREE.Vector2(0.0255, 0.176),
    new THREE.Vector2(0.0285, 0.182),
    new THREE.Vector2(0.0285, 0.187),
    new THREE.Vector2(0.0255, 0.19),
    // inner wall back down
    new THREE.Vector2(0.023, 0.186),
    new THREE.Vector2(0.023, 0.146),
    new THREE.Vector2(0.0245, 0.134),
    new THREE.Vector2(0.0375, 0.1),
    new THREE.Vector2(0.0545, 0.062),
    new THREE.Vector2(0.0715, 0.024),
    new THREE.Vector2(0.0725, 0.018),
    new THREE.Vector2(0.07, 0.012),
    new THREE.Vector2(0, 0.012),
  ];
  const glassGeo = new THREE.LatheGeometry(profile, 56);
  const glassMat = glassMaterial({ thickness: 0.012, attenuation: 0xd6ece6, attenuationDistance: 0.35, roughness: 0.028 });
  const glass = new THREE.Mesh(glassGeo, glassMat);
  glass.castShadow = true;
  glass.renderOrder = 3;
  glass.rotation.y = Math.PI; // Keep the lathe seam at the back.
  group.add(glass);

  // Printed enamel graduation decal on the front of the cone
  const decalMat = new THREE.MeshStandardMaterial({
    map: flaskGraduationTexture(),
    transparent: true,
    opacity: 0.95,
    roughness: 0.5,
    metalness: 0,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const decal = new THREE.Mesh(new THREE.PlaneGeometry(0.06, 0.08), decalMat);
  decal.position.set(0, 0.088, 0.0477);
  decal.rotation.x = -0.404;
  decal.renderOrder = 4;
  decal.raycast = () => {};
  group.add(decal);

  return { liquidPivot, liquidMesh, meniscus, particles };
}

/* ─────────────────────────── IGNITION TUBE ─────────────────────────── */

function tubeMarkTexture(): THREE.CanvasTexture {
  return canvasTexture(128, 256, (ctx) => {
    ctx.clearRect(0, 0, 128, 256);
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
    ctx.save();
    ctx.translate(64, 60);
    ctx.font = 'bold 30px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('10 mL', 0, 0);
    ctx.restore();
  });
}

export function populateIgnitionTube(group: THREE.Group): TubeHandles {
  const liquidPivot = new THREE.Group();
  // Anchor the liquid at the bottom so fading volume never moves it below the glass.
  liquidPivot.position.y = 0.010;
  const liqGeo = new THREE.CylinderGeometry(0.0102, 0.0102, 0.052, 28);
  liqGeo.translate(0, 0.026, 0);
  const liquidMesh = new THREE.Mesh(liqGeo, aqueousMaterial());
  liquidMesh.renderOrder = 1;
  liquidMesh.visible = false;
  liquidMesh.raycast = () => {};
  liquidPivot.add(liquidMesh);
  group.add(liquidPivot);

  const profile = [
    new THREE.Vector2(0, 0.001),
    new THREE.Vector2(0.006, 0.0005),
    new THREE.Vector2(0.0112, 0.0035),
    new THREE.Vector2(0.013, 0.009),
    new THREE.Vector2(0.013, 0.068),
    new THREE.Vector2(0.0148, 0.07),
    new THREE.Vector2(0.0148, 0.0745),
    new THREE.Vector2(0.0128, 0.078),
    new THREE.Vector2(0.011, 0.0765),
    // inner wall
    new THREE.Vector2(0.0112, 0.07),
    new THREE.Vector2(0.0112, 0.01),
    new THREE.Vector2(0.0095, 0.0055),
    new THREE.Vector2(0.005, 0.003),
    new THREE.Vector2(0, 0.003),
  ];
  const glassGeo = new THREE.LatheGeometry(profile, 40);
  glassGeo.computeVertexNormals();
  const tubeGlass = new THREE.Mesh(
    glassGeo,
    glassMaterial({ thickness: 0.006, attenuation: 0xd9efea, attenuationDistance: 0.3, roughness: 0.03 })
  );
  tubeGlass.castShadow = true;
  tubeGlass.renderOrder = 3;
  group.add(tubeGlass);

  // Small printed volume marks on the glass
  const mark = new THREE.Mesh(
    new THREE.PlaneGeometry(0.018, 0.036),
    new THREE.MeshStandardMaterial({
      map: tubeMarkTexture(),
      transparent: true,
      roughness: 0.5,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  mark.position.set(0, 0.043, 0.0133);
  mark.renderOrder = 4;
  mark.raycast = () => {};
  group.add(mark);

  // Cotton suspension thread tied around the rim
  const threadMat = new THREE.MeshStandardMaterial({ color: 0xefe7d6, roughness: 0.95, metalness: 0 });
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.0147, 0.0009, 8, 28), threadMat);
  collar.position.y = 0.0725;
  collar.rotation.x = Math.PI / 2;
  collar.castShadow = true;
  group.add(collar);
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0147, 0.0725, 0),
    new THREE.Vector3(0.0115, 0.08, 0.0035),
    new THREE.Vector3(0.007, 0.098, 0.007),
    new THREE.Vector3(0, 0.108, 0),
    new THREE.Vector3(-0.007, 0.098, -0.007),
    new THREE.Vector3(-0.0115, 0.08, -0.0035),
    new THREE.Vector3(-0.0147, 0.0725, 0),
  ]);
  const thread = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.0007, 6, false), threadMat);
  thread.castShadow = true;
  group.add(thread);

  return { liquidPivot, liquidMesh };
}

/* ─────────────────────────── RUBBER CORK ─────────────────────────── */

export function createRubberCork(): THREE.Mesh {
  const bump = canvasTexture(128, 128, (ctx, w, h) => {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 2400; i++) {
      const v = Math.floor(60 + Math.random() * 140);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(Math.random() * w, Math.random() * h, 1.4, 1.4);
    }
  }, { srgb: false });
  const corkMat = new THREE.MeshStandardMaterial({
    color: 0x26282c,
    roughness: 0.92,
    metalness: 0.02,
    bumpMap: bump,
    bumpScale: 0.0025,
    envMapIntensity: 0.35,
  });
  const profile = [
    new THREE.Vector2(0, -0.018),
    new THREE.Vector2(0.0172, -0.018),
    new THREE.Vector2(0.0184, -0.0165),
    new THREE.Vector2(0.0198, -0.007),
    new THREE.Vector2(0.0225, 0.003),
    new THREE.Vector2(0.0246, 0.0095),
    new THREE.Vector2(0.0255, 0.013),
    new THREE.Vector2(0.025, 0.0162),
    new THREE.Vector2(0.0222, 0.018),
    new THREE.Vector2(0, 0.018),
  ];
  const cork = new THREE.Mesh(new THREE.LatheGeometry(profile, 40), corkMat);
  cork.castShadow = true;
  cork.receiveShadow = true;
  const emboss = new THREE.Mesh(new THREE.TorusGeometry(0.0155, 0.0009, 8, 32), corkMat);
  emboss.rotation.x = Math.PI / 2;
  emboss.position.y = 0.0176;
  cork.add(emboss);
  return cork;
}

/* ─────────────────────────── REAGENT BOTTLES ─────────────────────────── */

interface BottleCfg {
  id: 'bacl2' | 'na2so4';
  formula: string;
  fullName: string;
  molarity: string;
  netVolume: string;
  themeColor: string;
  capColor: number;
  amber: boolean;
  hazard: string;
  hazardLabel: string;
}

function bottleLabelTexture(cfg: BottleCfg): THREE.CanvasTexture {
  return canvasTexture(1024, 640, (ctx, w, h) => {
    ctx.fillStyle = '#f6f2e8';
    ctx.fillRect(0, 0, w, h);
    // paper fibres
    for (let i = 0; i < 1400; i++) {
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.25)' : 'rgba(120,105,85,0.05)';
      ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    // header band
    ctx.fillStyle = cfg.themeColor;
    ctx.fillRect(0, 0, w, 86);
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 33px Arial, sans-serif';
    ctx.fillText('VIRTUALVIGYAN LABS  ·  ANALYTICAL REAGENT', 512, 56);
    // accent strip
    ctx.fillStyle = cfg.themeColor;
    ctx.fillRect(0, 86, w, 8);
    // formula (centred on the front-facing part of the label)
    ctx.textAlign = 'center';
    ctx.fillStyle = '#12202b';
    ctx.font = 'bold 132px Arial, sans-serif';
    ctx.fillText(cfg.formula, 512, 278);
    // name
    ctx.fillStyle = '#24333f';
    ctx.font = 'bold 48px Arial, sans-serif';
    ctx.fillText(cfg.fullName, 512, 348);
    // molarity
    ctx.fillStyle = cfg.themeColor;
    ctx.font = 'bold 32px Consolas, monospace';
    ctx.fillText(cfg.molarity, 512, 410);
    // divider
    ctx.strokeStyle = '#c9c1b0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(248, 446);
    ctx.lineTo(776, 446);
    ctx.stroke();

    // hazard diamond (GHS style) on the right
    const hx = 884;
    const hy = 244;
    const s = 80;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#c0241c';
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.rect(-s, -s, s * 2, s * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#12202b';
    ctx.textAlign = 'center';
    ctx.font = 'bold 92px Arial, sans-serif';
    ctx.fillText(cfg.hazard, hx, hy + 32);
    ctx.fillStyle = '#b91c1c';
    ctx.font = 'bold 24px Arial, sans-serif';
    ctx.fillText(cfg.hazardLabel, hx, 404);

    // big molarity badge for the non-hazardous reagent
    if (cfg.id === 'na2so4') {
      ctx.fillStyle = '#e3f1f4';
      ctx.beginPath();
      ctx.arc(hx, hy + 18, 58, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = cfg.themeColor;
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.fillStyle = cfg.themeColor;
      ctx.font = 'bold 38px Consolas, monospace';
      ctx.fillText('0.1 M', hx, hy + 30);
      ctx.fillStyle = '#0e7490';
      ctx.font = 'bold 24px Arial, sans-serif';
      ctx.fillText('AQUEOUS', hx, 404);
    }

    // bottom facts
    ctx.textAlign = 'center';
    ctx.fillStyle = '#1f2a37';
    ctx.font = 'bold 30px Consolas, monospace';
    ctx.fillText(`NET  ${cfg.netVolume}   ·   ${cfg.id === 'bacl2' ? 'LOT VV-2411-B' : 'LOT VV-2411-S'}`, 512, 508);
    ctx.fillStyle = '#4b5563';
    ctx.font = '24px Arial, sans-serif';
    ctx.fillText('Store tightly closed in a cool, dry place.', 512, 556);
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.font = 'bold 15px Consolas, monospace';
    ctx.fillText('FOR LABORATORY USE ONLY  ·  NOT FOR DRUG USE', 512, 598);
    ctx.fillStyle = cfg.themeColor;
    ctx.fillRect(0, h - 12, w, 12);
  });
}

function createScrewCap(color: number, radius = 0.027, height = 0.03): THREE.Group {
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
  // vertical grip ribs
  const ribCount = 26;
  const ribGeo = new THREE.BoxGeometry(0.0016, height * 0.66, 0.0022);
  for (let i = 0; i < ribCount; i++) {
    const a = (i / ribCount) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, mat);
    rib.position.set(Math.sin(a) * (radius + 0.0002), height * 0.47, Math.cos(a) * (radius + 0.0002));
    rib.rotation.y = a;
    group.add(rib);
  }
  // tamper band + embossed top ring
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

function createReagentBottle(cfg: BottleCfg): BottleHandles {
  const group = new THREE.Group();
  group.add(contactShadow(0.075, 0.5));

  // Thick-walled bottle profile (outer wall -> mouth -> inner wall)
  const profile = [
    new THREE.Vector2(0, 0.003),
    new THREE.Vector2(0.03, 0.003),
    new THREE.Vector2(0.038, 0.0045),
    new THREE.Vector2(0.043, 0.009),
    new THREE.Vector2(0.044, 0.016),
    new THREE.Vector2(0.044, 0.092),
    new THREE.Vector2(0.0435, 0.101),
    new THREE.Vector2(0.041, 0.11),
    new THREE.Vector2(0.036, 0.119),
    new THREE.Vector2(0.029, 0.127),
    new THREE.Vector2(0.023, 0.133),
    new THREE.Vector2(0.021, 0.138),
    new THREE.Vector2(0.021, 0.149),
    new THREE.Vector2(0.0235, 0.151),
    new THREE.Vector2(0.0235, 0.154),
    new THREE.Vector2(0.021, 0.156),
    // inner wall going back down
    new THREE.Vector2(0.0188, 0.155),
    new THREE.Vector2(0.0188, 0.138),
    new THREE.Vector2(0.0208, 0.133),
    new THREE.Vector2(0.0268, 0.1265),
    new THREE.Vector2(0.0338, 0.1185),
    new THREE.Vector2(0.0388, 0.1095),
    new THREE.Vector2(0.041, 0.101),
    new THREE.Vector2(0.0413, 0.092),
    new THREE.Vector2(0.0413, 0.018),
    new THREE.Vector2(0.038, 0.011),
    new THREE.Vector2(0.03, 0.007),
    new THREE.Vector2(0.006, 0.006),
    new THREE.Vector2(0, 0.006),
  ];
  const bodyMat = cfg.amber
    ? glassMaterial({
        tint: 0xe8a35d,
        attenuation: 0x8a3e0b,
        attenuationDistance: 0.035,
        thickness: 0.02,
        roughness: 0.055,
        transmission: 0.94,
      })
    : glassMaterial({
        tint: 0xffffff,
        attenuation: 0xdaf0ec,
        attenuationDistance: 0.4,
        thickness: 0.008,
        roughness: 0.04,
      });
  const bodyGeo = new THREE.LatheGeometry(profile, 48);
  bodyGeo.computeVertexNormals();
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  body.renderOrder = 3;
  group.add(body);

  // Inner liquid column — anchored above the rounded base, inside the inner glass wall
  const liquidPivot = new THREE.Group();
  liquidPivot.position.y = 0.0195;
  const liqGeo = new THREE.CylinderGeometry(0.0398, 0.0398, 0.0745, 36);
  liqGeo.translate(0, 0.03725, 0);
  const liquidMesh = new THREE.Mesh(liqGeo, aqueousMaterial(0xcfe9f0));
  liquidMesh.renderOrder = 1;
  liquidMesh.raycast = () => {};
  liquidPivot.add(liquidMesh);
  group.add(liquidPivot);

  // Ribbed screw cap (moved aside when the cap is opened)
  const capGroup = createScrewCap(cfg.capColor);
  capGroup.position.set(0, 0.155, 0);
  group.add(capGroup);

  // Printed paper label wrapped around the body
  const labelTex = bottleLabelTexture(cfg);
  labelTex.anisotropy = 8;
  const label = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0446, 0.0446, 0.078, 44, 1, true, -Math.PI * 0.46, Math.PI * 0.92),
    new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.62, metalness: 0, envMapIntensity: 0.3, side: THREE.DoubleSide })
  );
  label.position.y = 0.058;
  label.castShadow = false;
  group.add(label);

  return { group, capGroup, liquidPivot, liquidMesh };
}

export function populateReagentBottles(): { bacl2: BottleHandles; na2so4: BottleHandles } {
  const bacl2 = createReagentBottle({
    id: 'bacl2',
    formula: 'BaCl₂',
    fullName: 'Barium Chloride',
    molarity: '0.1 M AQUEOUS SOLUTION',
    netVolume: '45 mL',
    themeColor: '#a85a12',
    capColor: 0x1b1d20,
    amber: true,
    hazard: '!',
    hazardLabel: 'TOXIC · HARMFUL',
  });
  const na2so4 = createReagentBottle({
    id: 'na2so4',
    formula: 'Na₂SO₄',
    fullName: 'Sodium Sulfate',
    molarity: '0.1 M AQUEOUS SOLUTION',
    netVolume: '45 mL',
    themeColor: '#0e7490',
    capColor: 0x1477a8,
    amber: false,
    hazard: '',
    hazardLabel: '',
  });
  return { bacl2, na2so4 };
}

/* ─────────────────────────── TEST TUBE RACK ─────────────────────────── */

export function populateTestTubeRack(group: THREE.Group): void {
  group.add(contactShadow(0.13, 0.5));
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.5, metalness: 0.02, envMapIntensity: 0.45 });
  const innerWoodMat = new THREE.MeshStandardMaterial({ map: woodTexture(), color: 0xd6c2aa, roughness: 0.52, envMapIntensity: 0.4 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0x7d6845, roughness: 0.35, metalness: 0.8, envMapIntensity: 0.9 });

  const base = new THREE.Mesh(new RoundedBoxGeometry(0.21, 0.014, 0.095, 3, 0.004), woodMat);
  base.position.y = 0.007;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const top = new THREE.Mesh(new RoundedBoxGeometry(0.21, 0.011, 0.095, 3, 0.003), woodMat);
  top.position.y = 0.0865;
  top.castShadow = true;
  top.receiveShadow = true;
  group.add(top);

  for (const px of [-0.092, 0.092]) {
    for (const pz of [-0.0365, 0.0365]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.0065, 0.0072, 0.074, 14), innerWoodMat);
      post.position.set(px, 0.046, pz);
      post.castShadow = true;
      group.add(post);
    }
  }

  // Three bored holes with brass grommets
  const holeMat = new THREE.MeshBasicMaterial({ color: 0x120f0c });
  const holeXs = [-0.065, 0, 0.065];
  for (const hx of holeXs) {
    const hole = new THREE.Mesh(new THREE.CircleGeometry(0.0148, 24), holeMat);
    hole.rotation.x = -Math.PI / 2;
    hole.position.set(hx, 0.0923, 0);
    group.add(hole);
    const grommet = new THREE.Mesh(new THREE.TorusGeometry(0.0152, 0.0018, 8, 28), brassMat);
    grommet.rotation.x = Math.PI / 2;
    grommet.position.set(hx, 0.0926, 0);
    group.add(grommet);
  }
}

/* ─────────────────────────── DIGITAL BALANCE ─────────────────────────── */

function brushedMetalTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 512, (ctx, w) => {
    const cx = w / 2;
    const g = ctx.createRadialGradient(cx, cx, 12, cx, cx, cx);
    g.addColorStop(0, '#e4e8ec');
    g.addColorStop(0.55, '#c8cfd5');
    g.addColorStop(1, '#aab3ba');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, w);
    for (let r = 10; r < 250; r += 3.2) {
      ctx.strokeStyle = r % 9 < 4 ? 'rgba(255,255,255,0.22)' : 'rgba(40,48,56,0.13)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cx, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    const sheen = ctx.createLinearGradient(0, 0, w, w);
    sheen.addColorStop(0, 'rgba(255,255,255,0.35)');
    sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
    sheen.addColorStop(0.62, 'rgba(255,255,255,0.22)');
    sheen.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, w);
  });
}

export function drawBalanceDisplay(canvas: HTMLCanvasElement, mass: number): void {
  const ctx = canvas.getContext('2d')!;
  const w = canvas.width;
  const h = canvas.height;
  // LCD background
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#123f2e');
  bg.addColorStop(0.5, '#0c3023');
  bg.addColorStop(1, '#08231a');
  ctx.fillStyle = '#050d0a';
  ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(6, 6, w - 12, h - 12, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,211,153,0.22)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // top status row
  ctx.fillStyle = '#8fe3c4';
  ctx.textAlign = 'left';
  ctx.font = 'bold 22px Consolas, monospace';
  ctx.fillText('VIGYAN  AB-224', 24, 36);
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px Consolas, monospace';
  ctx.fillText('d = 0.01 g', w - 24, 36);

  // stability / tare indicators
  ctx.textAlign = 'left';
  ctx.fillStyle = '#34d399';
  ctx.beginPath();
  ctx.moveTo(24, 82);
  ctx.lineTo(40, 82);
  ctx.lineTo(32, 94);
  ctx.closePath();
  ctx.fill();
  ctx.font = 'bold 17px Consolas, monospace';
  ctx.fillText('STABLE', 48, 94);
  ctx.fillStyle = 'rgba(143,227,196,0.4)';
  ctx.fillText('TARE', 24, 126);
  ctx.fillText('NET', 96, 126);

  // main readout
  const value = mass.toFixed(2);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#7df0c4';
  ctx.shadowColor = 'rgba(125,240,196,0.55)';
  ctx.shadowBlur = 12;
  ctx.font = 'bold 92px Consolas, monospace';
  ctx.fillText(value, w - 62, 132);
  ctx.shadowBlur = 0;
  ctx.font = 'bold 44px Consolas, monospace';
  ctx.fillText('g', w - 20, 132);

  // glass reflection
  const glass = ctx.createLinearGradient(0, 0, w, h);
  glass.addColorStop(0, 'rgba(255,255,255,0.07)');
  glass.addColorStop(0.35, 'rgba(255,255,255,0)');
  ctx.fillStyle = glass;
  ctx.fillRect(6, 6, w - 12, h - 12);
}

export function populateDigitalBalance(group: THREE.Group): BalanceHandles {
  group.add(contactShadow(0.19, 0.6));

  const graphite = new THREE.MeshPhysicalMaterial({
    color: 0x23272d,
    roughness: 0.4,
    metalness: 0.5,
    clearcoat: 0.35,
    clearcoatRoughness: 0.3,
    envMapIntensity: 0.8,
  });
  const steel = new THREE.MeshStandardMaterial({ color: 0xb9c0c6, roughness: 0.26, metalness: 0.95, envMapIntensity: 1.15 });
  const darkSteel = new THREE.MeshStandardMaterial({ color: 0x777f87, roughness: 0.35, metalness: 0.9, envMapIntensity: 1.0 });

  // Base housing
  const base = new THREE.Mesh(new RoundedBoxGeometry(0.28, 0.056, 0.3, 5, 0.012), graphite);
  base.position.y = 0.028;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);
  const deck = new THREE.Mesh(new RoundedBoxGeometry(0.27, 0.007, 0.29, 3, 0.003), darkSteel);
  deck.position.y = 0.0575;
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);
  // rubber feet
  for (const [fx, fz] of [[-0.115, -0.125], [0.115, -0.125], [-0.115, 0.125], [0.115, 0.125]]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.006, 16), new THREE.MeshStandardMaterial({ color: 0x111214, roughness: 0.9 }));
    foot.position.set(fx, 0.003, fz);
    group.add(foot);
  }

  // Weighing pan — floor sits at local y = 0.067
  const panMat = new THREE.MeshStandardMaterial({
    map: brushedMetalTexture(),
    color: 0xffffff,
    roughness: 0.22,
    metalness: 1.0,
    envMapIntensity: 1.25,
  });
  const panSupport = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.012, 28), darkSteel);
  panSupport.position.y = 0.058;
  group.add(panSupport);
  const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.005, 64), panMat);
  pan.position.y = 0.0645;
  pan.castShadow = true;
  pan.receiveShadow = true;
  group.add(pan);
  const panRim = new THREE.Mesh(new THREE.TorusGeometry(0.0855, 0.0018, 10, 64), steel);
  panRim.rotation.x = Math.PI / 2;
  panRim.position.y = 0.0672;
  group.add(panRim);

  // Glass draft shield (front stays open so the flask can be placed by hand)
  const chamberGlass = new THREE.MeshPhysicalMaterial({
    color: 0xf2fbf8,
    roughness: 0.025,
    metalness: 0,
    transmission: 0.95,
    thickness: 0.004,
    ior: 1.5,
    transparent: true,
    opacity: 1,
    attenuationColor: new THREE.Color(0xd2ebe4),
    attenuationDistance: 0.5,
    clearcoat: 1,
    clearcoatRoughness: 0.02,
    envMapIntensity: 1.4,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const hw = 0.116;
  const glassH = 0.236;
  const glassY = 0.18;
  const paneGeo = new THREE.PlaneGeometry(hw * 2, glassH);
  const leftGlass = new THREE.Mesh(paneGeo, chamberGlass);
  leftGlass.rotation.y = Math.PI / 2;
  leftGlass.position.set(-hw, glassY, 0);
  leftGlass.renderOrder = 2;
  group.add(leftGlass);
  const rightGlass = new THREE.Mesh(paneGeo, chamberGlass);
  rightGlass.rotation.y = -Math.PI / 2;
  rightGlass.position.set(hw, glassY, 0);
  rightGlass.renderOrder = 2;
  group.add(rightGlass);
  const backGlass = new THREE.Mesh(paneGeo, chamberGlass);
  backGlass.position.set(0, glassY, -hw);
  backGlass.renderOrder = 2;
  group.add(backGlass);
  const topGlass = new THREE.Mesh(new THREE.PlaneGeometry(hw * 2, hw * 2), chamberGlass);
  topGlass.rotation.x = Math.PI / 2;
  topGlass.position.set(0, 0.3, 0);
  topGlass.renderOrder = 2;
  group.add(topGlass);

  // Brushed metal frame for the draft shield
  for (const [px, pz] of [[-hw, -hw], [hw, -hw], [-hw, hw], [hw, hw]]) {
    const post = new THREE.Mesh(new RoundedBoxGeometry(0.009, 0.248, 0.009, 2, 0.0025), steel);
    post.position.set(px, 0.184, pz);
    post.castShadow = true;
    group.add(post);
  }
  for (const y of [0.064, 0.306]) {
    for (const z of [-hw, hw]) {
      const rail = new THREE.Mesh(new RoundedBoxGeometry(hw * 2 + 0.01, 0.008, 0.01, 2, 0.0025), steel);
      rail.position.set(0, y, z);
      rail.castShadow = true;
      group.add(rail);
    }
    for (const x of [-hw, hw]) {
      const rail = new THREE.Mesh(new RoundedBoxGeometry(0.01, 0.008, hw * 2 + 0.01, 2, 0.0025), steel);
      rail.position.set(x, y, 0);
      rail.castShadow = true;
      group.add(rail);
    }
  }
  // top handle
  const handle = new THREE.Mesh(new RoundedBoxGeometry(0.014, 0.01, 0.085, 2, 0.004), steel);
  handle.position.set(0, 0.314, 0.055);
  group.add(handle);
  for (const hz of [0.035, 0.075]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.012, 10), steel);
    post.position.set(0, 0.308, hz);
    group.add(post);
  }

  // Front control panel with back-lit LCD
  const bezel = new THREE.Mesh(new RoundedBoxGeometry(0.196, 0.045, 0.006, 3, 0.004), new THREE.MeshStandardMaterial({ color: 0x0e1115, roughness: 0.3, metalness: 0.2 }));
  bezel.position.set(0, 0.031, 0.151);
  group.add(bezel);

  const { canvas } = makeCanvas(512, 160);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  drawBalanceDisplay(canvas, 0);
  texture.needsUpdate = true;
  const display = new THREE.Mesh(
    new THREE.PlaneGeometry(0.136, 0.036),
    new THREE.MeshBasicMaterial({ map: texture, toneMapped: false })
  );
  display.position.set(-0.022, 0.031, 0.1546);
  group.add(display);

  // Membrane keys
  const keyColors = [0x39434f, 0x2f7d6b, 0x39434f, 0x8a5a12];
  keyColors.forEach((color, i) => {
    const key = new THREE.Mesh(
      new RoundedBoxGeometry(0.012, 0.0075, 0.004, 2, 0.002),
      new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.1 })
    );
    key.position.set(0.062 + i * 0.0165, 0.031, 0.1546);
    group.add(key);
  });

  return { canvas, texture };
}

/* ─────────────────────────── POURING STREAM ─────────────────────────── */

export function createPouringStream(): THREE.Mesh {
  const geo = new THREE.CylinderGeometry(0.0016, 0.0042, 0.14, 14);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xaad7e6,
    roughness: 0.03,
    transmission: 0.92,
    thickness: 0.01,
    ior: 1.333,
    transparent: true,
    opacity: 1,
    attenuationColor: new THREE.Color(0x63b0c5),
    attenuationDistance: 0.08,
    depthWrite: false,
    envMapIntensity: 1.1,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.visible = false;
  mesh.raycast = () => {};
  mesh.renderOrder = 4;
  return mesh;
}
