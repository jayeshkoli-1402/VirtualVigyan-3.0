/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — Realistic Laboratory Environment (Room + Lighting)
 * ═══════════════════════════════════════════════════════════════════
 *  - Procedural PBR textures: granite bench, walnut cabinets, tiled
 *    walls, terrazzo floor, plaster walls, sky through the window.
 *  - Balanced daylight: window sun (shadow caster) + soft ceiling
 *    panels (RectAreaLight) + bounce fill. ACES tone mapping gives a
 *    natural, non-cartoon look.
 *  - SVG wall posters (periodic table, reaction charts, safety rules)
 *    are loaded from /public/lab and framed on the back, left and
 *    right walls.
 * ═══════════════════════════════════════════════════════════════════
 */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';

export const LAB_ROOM = {
  halfW: 2.45,
  backZ: -1.9,
  frontZ: 2.55,
  height: 2.85,
};

export function makeCanvas(width: number, height: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return { canvas, ctx: canvas.getContext('2d')! };
}

export function canvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options?: { srgb?: boolean; repeat?: [number, number]; anisotropy?: number }
): THREE.CanvasTexture {
  const { canvas, ctx } = makeCanvas(width, height);
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = options?.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (options?.repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeat[0], options.repeat[1]);
  }
  tex.anisotropy = options?.anisotropy ?? 8;
  return tex;
}

function rand(seedState: { s: number }): number {
  seedState.s = (seedState.s * 1664525 + 1013904223) % 4294967296;
  return seedState.s / 4294967296;
}

function noise(ctx: CanvasRenderingContext2D, w: number, h: number, count: number, seed: number, colors: string[], minSize = 1, maxSize = 3): void {
  const st = { s: seed };
  for (let i = 0; i < count; i++) {
    const x = rand(st) * w;
    const y = rand(st) * h;
    const s = minSize + rand(st) * (maxSize - minSize);
    ctx.fillStyle = colors[Math.floor(rand(st) * colors.length)];
    ctx.beginPath();
    ctx.ellipse(x, y, s, s * (0.55 + rand(st) * 0.45), rand(st) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
}

/* ─────────────────────────── PBR TEXTURES ─────────────────────────── */

export function woodTexture(): THREE.CanvasTexture {
  const tex = canvasTexture(1024, 512, (ctx, w, h) => {
    const base = ctx.createLinearGradient(0, 0, 0, h);
    base.addColorStop(0, '#75512f');
    base.addColorStop(0.45, '#684628');
    base.addColorStop(1, '#5b3c22');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    const st = { s: 9421 };
    for (let i = 0; i < 230; i++) {
      const y = rand(st) * h;
      const amp = 2 + rand(st) * 8;
      const alpha = 0.05 + rand(st) * 0.2;
      ctx.strokeStyle = rand(st) > 0.35 ? `rgba(38,22,10,${alpha})` : `rgba(196,146,92,${alpha * 0.55})`;
      ctx.lineWidth = 0.6 + rand(st) * 2.2;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.3, y + amp, w * 0.65, y - amp, w, y + (rand(st) - 0.5) * 5);
      ctx.stroke();
    }
    for (let k = 0; k < 3; k++) {
      const kx = 140 + rand(st) * (w - 280);
      const ky = 90 + rand(st) * (h - 180);
      for (let r = 34; r > 2; r -= 5) {
        ctx.strokeStyle = `rgba(46,27,12,${0.1 + (34 - r) * 0.012})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.ellipse(kx, ky, r * 1.9, r * 0.62, 0.25, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    const sheen = ctx.createLinearGradient(0, 0, w, 0);
    sheen.addColorStop(0, 'rgba(255,235,205,0.05)');
    sheen.addColorStop(0.5, 'rgba(0,0,0,0)');
    sheen.addColorStop(1, 'rgba(255,235,205,0.04)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function graniteTexture(): THREE.CanvasTexture {
  const tex = canvasTexture(1024, 1024, (ctx, w, h) => {
    ctx.fillStyle = '#1c2025';
    ctx.fillRect(0, 0, w, h);
    const st = { s: 1337 };
    for (let i = 0; i < 46; i++) {
      const x = rand(st) * w;
      const y = rand(st) * h;
      const r = 90 + rand(st) * 220;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const tone = rand(st) > 0.5 ? '255,255,255' : '0,0,0';
      g.addColorStop(0, `rgba(${tone},${0.025 + rand(st) * 0.035})`);
      g.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // mineral veins
    for (let v = 0; v < 16; v++) {
      let x = rand(st) * w;
      let y = rand(st) * h;
      ctx.strokeStyle = `rgba(190,196,204,${0.05 + rand(st) * 0.09})`;
      ctx.lineWidth = 0.8 + rand(st) * 2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 26; s++) {
        x += (rand(st) - 0.45) * 46;
        y += (rand(st) - 0.5) * 40;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    const flecks = ['rgba(196,201,208,0.55)', 'rgba(140,148,158,0.6)', 'rgba(228,230,233,0.5)', 'rgba(52,58,66,0.7)', 'rgba(160,148,126,0.35)'];
    for (let i = 0; i < 11000; i++) {
      const x = rand(st) * w;
      const y = rand(st) * h;
      const s = 0.6 + rand(st) * rand(st) * 2.6;
      ctx.fillStyle = flecks[Math.floor(rand(st) * flecks.length)];
      ctx.beginPath();
      ctx.ellipse(x, y, s, s * (0.5 + rand(st) * 0.5), rand(st) * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.4, 1.05);
  return tex;
}

export function floorTexture(): THREE.CanvasTexture {
  const tex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#969083';
    ctx.fillRect(0, 0, w, h);
    const tile = 256;
    const st = { s: 8088 };
    for (let ty = 0; ty < 2; ty++) {
      for (let tx = 0; tx < 2; tx++) {
        const ox = tx * tile;
        const oy = ty * tile;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(ox + 3, oy + 3, tile - 6, tile - 6, 4);
        ctx.clip();
        const g = ctx.createLinearGradient(ox, oy, ox + tile, oy + tile);
        g.addColorStop(0, '#d4cdc0');
        g.addColorStop(0.5, '#c8c1b3');
        g.addColorStop(1, '#bdb5a6');
        ctx.fillStyle = g;
        ctx.fillRect(ox, oy, tile, tile);
        const chips = ['rgba(244,240,232,0.75)', 'rgba(176,168,154,0.7)', 'rgba(140,134,122,0.6)', 'rgba(166,178,166,0.45)', 'rgba(206,196,178,0.7)'];
        for (let i = 0; i < 420; i++) {
          const x = ox + 8 + rand(st) * (tile - 16);
          const y = oy + 8 + rand(st) * (tile - 16);
          const s = 0.8 + rand(st) * 2.6;
          ctx.fillStyle = chips[Math.floor(rand(st) * chips.length)];
          ctx.beginPath();
          const sides = 4 + Math.floor(rand(st) * 3);
          const rot = rand(st) * Math.PI;
          for (let k = 0; k < sides; k++) {
            const a = rot + (k / sides) * Math.PI * 2;
            const px = x + Math.cos(a) * s * (0.7 + rand(st) * 0.6);
            const py = y + Math.sin(a) * s * (0.7 + rand(st) * 0.6);
            if (k === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(ox + 4, oy + 4, tile - 8, tile - 8);
      }
    }
  });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3.65);
  return tex;
}

export function plasterTexture(): THREE.CanvasTexture {
  const tex = canvasTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#ece6da');
    g.addColorStop(1, '#e2dbcd');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    noise(ctx, w, h, 520, 5150, ['rgba(255,255,255,0.045)', 'rgba(120,108,90,0.035)', 'rgba(255,246,230,0.05)'], 8, 34);
    noise(ctx, w, h, 900, 7741, ['rgba(110,98,82,0.05)', 'rgba(255,255,255,0.06)'], 0.6, 1.6);
  });
  return tex;
}

function drawTiles(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  ctx.fillStyle = '#aca596';
  ctx.fillRect(0, 0, w, h);
  const t = w / 2;
  const st = { s: 4141 };
  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 2; tx++) {
      const ox = tx * t;
      const oy = ty * t;
      const g = ctx.createLinearGradient(ox, oy, ox + t, oy + t);
      g.addColorStop(0, '#f6f3eb');
      g.addColorStop(0.55, '#efeae0');
      g.addColorStop(1, '#e5dfd2');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(ox + 4, oy + 4, t - 8, t - 8, 9);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox + 10, oy + t - 12);
      ctx.lineTo(ox + 10, oy + 10);
      ctx.lineTo(ox + t - 12, oy + 10);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(150,142,128,0.28)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ox + t - 10, oy + 12);
      ctx.lineTo(ox + t - 10, oy + t - 10);
      ctx.lineTo(ox + 12, oy + t - 10);
      ctx.stroke();
      for (let i = 0; i < 70; i++) {
        ctx.fillStyle = rand(st) > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(130,120,105,0.07)';
        ctx.beginPath();
        ctx.arc(ox + 10 + rand(st) * (t - 20), oy + 10 + rand(st) * (t - 20), 0.6 + rand(st) * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

export function tileMaterial(repX: number, repY: number): THREE.MeshPhysicalMaterial {
  const map = canvasTexture(512, 512, drawTiles);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repX, repY);
  const bump = canvasTexture(512, 512, drawTiles, { srgb: false });
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(repX, repY);
  return new THREE.MeshPhysicalMaterial({
    map,
    color: 0xe8e2d7,
    bumpMap: bump,
    bumpScale: 0.018,
    roughness: 0.2,
    metalness: 0.0,
    clearcoat: 0.6,
    clearcoatRoughness: 0.16,
    envMapIntensity: 0.75,
  });
}

export function skyTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 512, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#5fa3ea');
    g.addColorStop(0.45, '#a9cffa');
    g.addColorStop(0.72, '#e6f2ff');
    g.addColorStop(0.78, '#f8fcff');
    g.addColorStop(1, '#dfe9e6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // soft clouds
    const cloud = (cx: number, cy: number, s: number) => {
      for (let i = 0; i < 9; i++) {
        const rx = cx + (i - 4) * s * 0.55;
        const ry = cy + Math.sin(i * 1.7) * s * 0.14;
        const cg = ctx.createRadialGradient(rx, ry, 0, rx, ry, s * (0.7 + (i % 3) * 0.16));
        cg.addColorStop(0, 'rgba(255,255,255,0.9)');
        cg.addColorStop(0.55, 'rgba(255,255,255,0.55)');
        cg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(rx, ry, s * 1.25, s * 0.62, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    cloud(140, 130, 52);
    cloud(390, 200, 40);
    cloud(250, 95, 30);
    // distant tree line and campus roofs
    ctx.fillStyle = '#7d9a86';
    for (let x = 0; x < w; x += 14) {
      const bump = 26 + Math.sin(x * 0.051) * 12 + Math.sin(x * 0.17) * 7;
      ctx.beginPath();
      ctx.ellipse(x, h * 0.8 - bump * 0.4, 16, bump, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#9ab09c';
    for (let x = 0; x < w; x += 11) {
      const bump = 20 + Math.sin(x * 0.09 + 1.3) * 9;
      ctx.beginPath();
      ctx.ellipse(x, h * 0.86 - bump * 0.4, 13, bump * 0.85, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#c9b9a2';
    ctx.fillRect(300, h * 0.77, 120, h * 0.24);
    ctx.fillStyle = '#a8684c';
    ctx.beginPath();
    ctx.moveTo(290, h * 0.77);
    ctx.lineTo(360, h * 0.70);
    ctx.lineTo(430, h * 0.77);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#e8f3fb';
    for (let i = 0; i < 3; i++) ctx.fillRect(316 + i * 34, h * 0.80, 20, 26);
    ctx.fillStyle = '#8b9388';
    ctx.fillRect(0, h * 0.92, w, h * 0.08);
  });
}

export function clockFaceTexture(): THREE.CanvasTexture {
  return canvasTexture(256, 256, (ctx, w) => {
    const cx = w / 2;
    ctx.fillStyle = '#f6f1e6';
    ctx.beginPath();
    ctx.arc(cx, cx, 122, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#263238';
    ctx.fillStyle = '#263238';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2;
      const major = i % 5 === 0;
      ctx.lineWidth = major ? 4.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.sin(a) * (major ? 98 : 106), cx - Math.cos(a) * (major ? 98 : 106));
      ctx.lineTo(cx + Math.sin(a) * 114, cx - Math.cos(a) * 114);
      ctx.stroke();
    }
    ctx.font = 'bold 15px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const nums = ['12', '3', '6', '9'];
    nums.forEach((n, i) => {
      const a = (i / 4) * Math.PI * 2;
      ctx.fillText(n, cx + Math.sin(a) * 78, cx - Math.cos(a) * 78);
    });
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.fillStyle = '#6b7780';
    ctx.fillText('VIGYAN LAB', cx, cx + 42);
    // hands at 10:10
    const hand = (angle: number, len: number, width: number, color: string) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, cx);
      ctx.lineTo(cx + Math.sin(angle) * len, cx - Math.cos(angle) * len);
      ctx.stroke();
    };
    hand(((10 + 10 / 60) / 12) * Math.PI * 2, 54, 7, '#1f2a37');
    hand((10 / 60) * Math.PI * 2, 82, 5, '#1f2a37');
    hand(((10 + 10 / 60) + 9) * (Math.PI * 2 / 60), 92, 2, '#b23a2e');
    ctx.fillStyle = '#c9a25c';
    ctx.beginPath();
    ctx.arc(cx, cx, 7, 0, Math.PI * 2);
    ctx.fill();
  });
}

export function firstAidTexture(): THREE.CanvasTexture {
  return canvasTexture(256, 300, (ctx, w, h) => {
    ctx.fillStyle = '#f7f5ef';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1f7a4d';
    ctx.lineWidth = 10;
    ctx.strokeRect(10, 10, w - 20, h - 20);
    ctx.fillStyle = '#1f7a4d';
    ctx.fillRect(w / 2 - 24, 62, 48, 132);
    ctx.fillRect(w / 2 - 68, 104, 136, 48);
    ctx.fillStyle = '#1f2a37';
    ctx.font = 'bold 34px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIRST AID', w / 2, 244);
    ctx.font = '15px Arial, sans-serif';
    ctx.fillStyle = '#5b6770';
    ctx.fillText('EYEWASH · SPILL KIT', w / 2, 272);
  });
}

export function exitSignTexture(): THREE.CanvasTexture {
  return canvasTexture(512, 160, (ctx, w, h) => {
    ctx.fillStyle = '#0f7a43';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#d9f7e6';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, w - 16, h - 16);
    ctx.fillStyle = '#f4fff8';
    ctx.font = 'bold 92px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('EXIT  →', w / 2, h / 2 + 6);
  });
}

/* ─────────────────────────── SHARED HELPERS ─────────────────────────── */

export function contactShadow(radius: number, opacity = 0.5): THREE.Mesh {
  const tex = canvasTexture(128, 128, (ctx) => {
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, `rgba(0,0,0,${opacity})`);
    g.addColorStop(0.45, `rgba(0,0,0,${opacity * 0.55})`);
    g.addColorStop(0.78, `rgba(0,0,0,${opacity * 0.16})`);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
  });
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.0018;
  mesh.raycast = () => {};
  mesh.renderOrder = 0;
  return mesh;
}

export function glassMaterial(options?: {
  tint?: number;
  attenuation?: number;
  attenuationDistance?: number;
  thickness?: number;
  opacity?: number;
  roughness?: number;
  transmission?: number;
}): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: options?.tint ?? 0xffffff,
    metalness: 0,
    roughness: options?.roughness ?? 0.035,
    transmission: options?.transmission ?? 1.0,
    thickness: options?.thickness ?? 0.006,
    ior: 1.52,
    opacity: options?.opacity ?? 1.0,
    transparent: true,
    attenuationColor: new THREE.Color(options?.attenuation ?? 0xdcf0ec),
    attenuationDistance: options?.attenuationDistance ?? 0.45,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
    specularIntensity: 1.0,
    envMapIntensity: 1.35,
    depthWrite: false,
    side: THREE.FrontSide,
  });
}

export function addMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  cast = true,
  receive = true
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = receive;
  parent.add(m);
  return m;
}

/* ─────────────────────────── LIGHTING ─────────────────────────── */

export function setupLabLighting(scene: THREE.Scene): void {
  RectAreaLightUniformsLib.init();

  // Soft room bounce
  const hemi = new THREE.HemisphereLight(0xfff6ea, 0x5c4e3f, 0.38);
  scene.add(hemi);

  // Window sunlight — the main shadow caster, enters from the left wall
  const sun = new THREE.DirectionalLight(0xfff0d6, 3.3);
  sun.position.set(-2.7, 2.6, -0.35);
  sun.target.position.set(0.25, 0.9, -0.25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 0.4;
  sun.shadow.camera.far = 8;
  sun.shadow.camera.left = -1.9;
  sun.shadow.camera.right = 1.9;
  sun.shadow.camera.top = 1.7;
  sun.shadow.camera.bottom = -1.7;
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.018;
  sun.shadow.radius = 3.5;
  scene.add(sun, sun.target);

  // Overhead room light — soft key from front/top
  const overhead = new THREE.DirectionalLight(0xf3f7ff, 0.5);
  overhead.position.set(0.5, 3.0, 1.7);
  overhead.target.position.set(0, 0.9, -0.2);
  scene.add(overhead, overhead.target);

  // Cool fill from the right
  const fill = new THREE.DirectionalLight(0xdbe8ff, 0.24);
  fill.position.set(2.4, 1.8, 1.8);
  scene.add(fill);

  // Recessed ceiling panels as real area lights
  const panelPositions: Array<[number, number, number]> = [
    [0, 2.8, -0.6],
    [0, 2.8, 0.8],
  ];
  for (const [x, y, z] of panelPositions) {
    const panel = new THREE.RectAreaLight(0xfff5e6, 3.8, 1.05, 0.28);
    panel.position.set(x, y, z);
    panel.lookAt(x + 0.05, 0.85, z);
    scene.add(panel);
  }
}

/* ─────────────────────────── ENVIRONMENT MAP ─────────────────────────── */

export function buildLabEnvironmentMap(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envScene = new THREE.Scene();

  const shell = new THREE.Mesh(
    new THREE.BoxGeometry(12, 7, 12),
    new THREE.MeshBasicMaterial({ color: 0x8b857b, side: THREE.BackSide })
  );
  shell.position.y = 2.2;
  envScene.add(shell);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshBasicMaterial({ color: 0x2e2a25 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.2;
  envScene.add(floor);

  const glow = (w: number, h: number, color: number, intensity: number, x: number, y: number, z: number, ry: number, rx: number) => {
    const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), side: THREE.DoubleSide });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    envScene.add(m);
  };

  // bright ceiling softboxes (cool-white)
  glow(4.6, 1.5, 0xfff8ee, 9, 0, 5.55, 0.4, 0, Math.PI / 2);
  glow(2.2, 1.2, 0xf2f7ff, 5, 0.4, 5.5, -3.2, 0, Math.PI / 2);
  // window daylight (warm) on the left wall
  glow(2.6, 2.6, 0xfff0d4, 8, -5.85, 2.7, -0.8, Math.PI / 2, 0);
  // warm bounce from the right
  glow(2.8, 2.0, 0xffe3c2, 2.2, 5.85, 2.4, 0.6, -Math.PI / 2, 0);
  // bench-level warm card in front for highlights on glass
  glow(2.6, 1.0, 0xfff6ea, 2.4, 0.6, 2.0, 5.6, Math.PI, 0);

  const target = pmrem.fromScene(envScene, 0.035);
  pmrem.dispose();
  envScene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
    else if (mat) mat.dispose();
  });
  return target.texture;
}

/* ─────────────────────────── ROOM SHELL ─────────────────────────── */

function addWall(scene: THREE.Object3D, mat: THREE.Material, width: number, height: number, x: number, y: number, z: number, rotY: number): void {
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  wall.position.set(x, y, z);
  wall.rotation.y = rotY;
  wall.receiveShadow = true;
  scene.add(wall);
}

function buildShell(scene: THREE.Object3D): void {
  const { halfW, backZ, frontZ, height } = LAB_ROOM;
  const roomW = halfW * 2;
  const roomD = frontZ - backZ;
  const centerZ = (frontZ + backZ) / 2;

  // Floor — terrazzo tiles
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    new THREE.MeshStandardMaterial({ map: floorTexture(), roughness: 0.32, metalness: 0.02, envMapIntensity: 0.65 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, centerZ);
  floor.receiveShadow = true;
  scene.add(floor);

  // Ceiling
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomD),
    new THREE.MeshStandardMaterial({ color: 0xf2eee6, roughness: 0.95, envMapIntensity: 0.2 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, height, centerZ);
  scene.add(ceiling);

  // Plaster walls
  const plaster = plasterTexture();
  const wallMat = new THREE.MeshStandardMaterial({ map: plaster, color: 0xe9e1d3, roughness: 0.92, metalness: 0, envMapIntensity: 0.2 });
  addWall(scene, wallMat, roomW, height, 0, height / 2, backZ, 0);
  addWall(scene, wallMat, roomD, height, -halfW, height / 2, centerZ, Math.PI / 2);
  addWall(scene, wallMat, roomD, height, halfW, height / 2, centerZ, -Math.PI / 2);
  addWall(scene, wallMat, roomW, height, 0, height / 2, frontZ, Math.PI);

  // Glazed tile wainscot (12 cm tiles)
  const backTiles = addMesh(scene, new THREE.PlaneGeometry(roomW, 0.66), tileMaterial(roomW / 0.34, 0.66 / 0.34), 0, 1.23, backZ + 0.008, false, true);
  backTiles.castShadow = false;
  const leftTiles = addMesh(scene, new THREE.PlaneGeometry(roomD, 1.56), tileMaterial(roomD / 0.34, 1.56 / 0.34), -halfW + 0.008, 0.78, centerZ, false, true);
  leftTiles.rotation.y = Math.PI / 2;
  const rightTiles = addMesh(scene, new THREE.PlaneGeometry(roomD, 1.56), tileMaterial(roomD / 0.34, 1.56 / 0.34), halfW - 0.008, 0.78, centerZ, false, true);
  rightTiles.rotation.y = -Math.PI / 2;
  const frontTiles = addMesh(scene, new THREE.PlaneGeometry(roomW, 1.56), tileMaterial(roomW / 0.34, 1.56 / 0.34), 0, 0.78, frontZ - 0.008, false, true);
  frontTiles.rotation.y = Math.PI;

  // Timber cap rail above the tiles
  const railMat = new THREE.MeshStandardMaterial({ color: 0x6a4c30, roughness: 0.5, metalness: 0.05 });
  addMesh(scene, new RoundedBoxGeometry(roomW, 0.032, 0.028, 2, 0.006), railMat, 0, 1.566, backZ + 0.018, false, true);
  addMesh(scene, new RoundedBoxGeometry(0.028, 0.032, roomD, 2, 0.006), railMat, -halfW + 0.018, 1.566, centerZ, false, true);
  addMesh(scene, new RoundedBoxGeometry(0.028, 0.032, roomD, 2, 0.006), railMat, halfW - 0.018, 1.566, centerZ, false, true);
  addMesh(scene, new RoundedBoxGeometry(roomW, 0.032, 0.028, 2, 0.006), railMat, 0, 1.566, frontZ - 0.018, false, true);

  // Dark skirting
  const skirtMat = new THREE.MeshStandardMaterial({ color: 0x3b352e, roughness: 0.55 });
  addMesh(scene, new THREE.BoxGeometry(roomW, 0.09, 0.024), skirtMat, 0, 0.045, backZ + 0.014, false, true);
  addMesh(scene, new THREE.BoxGeometry(0.024, 0.09, roomD), skirtMat, -halfW + 0.014, 0.045, centerZ, false, true);
  addMesh(scene, new THREE.BoxGeometry(0.024, 0.09, roomD), skirtMat, halfW - 0.014, 0.045, centerZ, false, true);
  addMesh(scene, new THREE.BoxGeometry(roomW, 0.09, 0.024), skirtMat, 0, 0.045, frontZ - 0.014, false, true);
}

/* ─────────────────────────── CEILING PANELS ─────────────────────────── */

function buildCeilingPanels(scene: THREE.Object3D): void {
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xd8d4cc, roughness: 0.5, metalness: 0.35 });
  const lightMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0xfff2dd,
    emissiveIntensity: 2.1,
    roughness: 0.35,
    toneMapped: true,
  });
  for (const z of [-0.6, 0.8, 2.1]) {
    addMesh(scene, new RoundedBoxGeometry(1.18, 0.02, 0.4, 2, 0.008), frameMat, 0, LAB_ROOM.height - 0.012, z, false, false);
    addMesh(scene, new THREE.BoxGeometry(1.1, 0.008, 0.32), lightMat, 0, LAB_ROOM.height - 0.026, z, false, false);
  }
}

/* ─────────────────────────── WINDOW ─────────────────────────── */

function buildWindow(scene: THREE.Object3D): void {
  const win = new THREE.Group();
  win.position.set(-LAB_ROOM.halfW + 0.012, 2.075, -0.68);
  win.rotation.y = Math.PI / 2;

  const sky = new THREE.Mesh(
    new THREE.PlaneGeometry(1.14, 1.09),
    new THREE.MeshBasicMaterial({ map: skyTexture(), toneMapped: false })
  );
  sky.position.z = 0.005;
  win.add(sky);

  // Soft glass sheen
  const sheenTex = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, 'rgba(255,255,255,0.38)');
    g.addColorStop(0.28, 'rgba(255,255,255,0.06)');
    g.addColorStop(0.5, 'rgba(255,255,255,0)');
    g.addColorStop(0.72, 'rgba(255,255,255,0.14)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  });
  const sheen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.14, 1.09),
    new THREE.MeshBasicMaterial({ map: sheenTex, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false })
  );
  sheen.position.z = 0.03;
  win.add(sheen);

  const frameMat = new THREE.MeshPhysicalMaterial({ color: 0xf1eee7, roughness: 0.32, metalness: 0.05, clearcoat: 0.35, clearcoatRoughness: 0.3 });
  addMesh(win, new RoundedBoxGeometry(1.33, 0.068, 0.075, 2, 0.01), frameMat, 0, 0.585, 0.035);
  addMesh(win, new RoundedBoxGeometry(1.33, 0.068, 0.075, 2, 0.01), frameMat, 0, -0.585, 0.035);
  addMesh(win, new RoundedBoxGeometry(0.068, 1.24, 0.075, 2, 0.01), frameMat, -0.635, 0, 0.035);
  addMesh(win, new RoundedBoxGeometry(0.068, 1.24, 0.075, 2, 0.01), frameMat, 0.635, 0, 0.035);
  addMesh(win, new RoundedBoxGeometry(0.046, 1.17, 0.06, 2, 0.008), frameMat, 0, 0, 0.035);
  addMesh(win, new RoundedBoxGeometry(1.17, 0.038, 0.06, 2, 0.008), frameMat, 0, 0.16, 0.035);
  // sill
  addMesh(win, new RoundedBoxGeometry(1.46, 0.05, 0.15, 2, 0.012), frameMat, 0, -0.638, 0.075);

  // Small potted plant on the sill
  const potMat = new THREE.MeshStandardMaterial({ color: 0xb46a4b, roughness: 0.8 });
  const pot = addMesh(win, new THREE.CylinderGeometry(0.042, 0.032, 0.072, 24), potMat, -0.38, -0.577, 0.11);
  pot.castShadow = false;
  addMesh(win, new THREE.CylinderGeometry(0.046, 0.046, 0.014, 24), potMat, -0.38, -0.545, 0.11, false, false);
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x4f7a4c, roughness: 0.72 });
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const leaf = addMesh(win, new THREE.SphereGeometry(0.028, 12, 10), leafMat, -0.38 + Math.cos(a) * 0.03, -0.505 + (i % 2) * 0.022, 0.11 + Math.sin(a) * 0.03, false, false);
    leaf.scale.set(0.65, 1.5, 0.3);
    leaf.rotation.set(0.25 * Math.sin(a), a, -0.45 * Math.cos(a));
  }
  scene.add(win);
}

/* ─────────────────────────── BENCH + CABINETS ─────────────────────────── */

function buildBench(scene: THREE.Object3D): void {
  const woodMat = new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.5, metalness: 0.02, envMapIntensity: 0.45 });
  const woodPanelMat = new THREE.MeshStandardMaterial({ map: woodTexture(), color: 0xd9c7b2, roughness: 0.52, metalness: 0.02, envMapIntensity: 0.4 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0xb8bfc6, roughness: 0.24, metalness: 0.95, envMapIntensity: 1.1 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x2b2622, roughness: 0.7 });

  // Toe kick + cabinet carcass
  addMesh(scene, new THREE.BoxGeometry(2.46, 0.075, 0.95), darkMat, 0, 0.0375, -0.27, false, true);
  addMesh(scene, new RoundedBoxGeometry(2.52, 0.76, 1.0, 3, 0.008), woodMat, 0, 0.455, -0.25);

  // Doors, drawers and brushed steel handles
  const doorXs = [-0.945, -0.315, 0.315, 0.945];
  for (const x of doorXs) {
    addMesh(scene, new RoundedBoxGeometry(0.6, 0.6, 0.02, 3, 0.006), woodMat, x, 0.42, 0.263);
    addMesh(scene, new RoundedBoxGeometry(0.49, 0.47, 0.014, 3, 0.005), woodPanelMat, x, 0.42, 0.274);
    addMesh(scene, new RoundedBoxGeometry(0.6, 0.09, 0.02, 2, 0.006), woodMat, x, 0.775, 0.263);
    // drawer pull
    const pull = addMesh(scene, new THREE.CylinderGeometry(0.0055, 0.0055, 0.13, 14), steelMat, x, 0.775, 0.298);
    pull.rotation.z = Math.PI / 2;
    for (const sx of [-0.048, 0.048]) {
      const post = addMesh(scene, new THREE.CylinderGeometry(0.004, 0.004, 0.028, 10), steelMat, x + sx, 0.775, 0.284);
      post.rotation.x = Math.PI / 2;
    }
    // vertical door handle
    const dHandle = addMesh(scene, new THREE.CylinderGeometry(0.0055, 0.0055, 0.13, 14), steelMat, x + 0.235, 0.63, 0.298);
    dHandle.rotation.z = 0;
    for (const sy of [-0.048, 0.048]) {
      const post = addMesh(scene, new THREE.CylinderGeometry(0.004, 0.004, 0.028, 10), steelMat, x + 0.235, 0.63 + sy, 0.284);
      post.rotation.x = Math.PI / 2;
    }
  }

  // Polished granite worktop — top surface stays at y = 0.89
  const topMat = new THREE.MeshPhysicalMaterial({
    map: graniteTexture(),
    roughness: 0.17,
    metalness: 0.0,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    envMapIntensity: 0.95,
  });
  const benchTop = addMesh(scene, new RoundedBoxGeometry(2.6, 0.06, 1.1, 6, 0.012), topMat, 0, 0.86, -0.25);
  benchTop.castShadow = true;
  benchTop.receiveShadow = true;
}

/* ─────────────────────────── POSTERS ─────────────────────────── */

interface RasterizedSvg {
  texture: THREE.CanvasTexture;
  width: number;
  height: number;
}

/** Draws an SVG into a canvas texture at the requested width. */
function rasterizeSvg(svgText: string, width: number): Promise<RasterizedSvg | null> {
  return new Promise((resolve) => {
    const vbMatch = svgText.match(/\bviewBox\s*=\s*["']\s*[\d.-]+\s+[\d.-]+\s+([\d.]+)\s+([\d.]+)\s*["']/i);
    const vbW = vbMatch ? parseFloat(vbMatch[1]) : 1600;
    const vbH = vbMatch ? parseFloat(vbMatch[2]) : 1000;
    const height = Math.max(1, Math.round(width * (vbH / Math.max(vbW, 1))));
    const scaledSvg = svgText.replace(
      /<svg\b([^>]*)>/i,
      (_m, attrs) => {
        const cleaned = attrs
          .replace(/\bwidth\s*=\s*["'][^"']*["']/gi, '')
          .replace(/\bheight\s*=\s*["'][^"']*["']/gi, '');
        return `<svg${cleaned} width="${width}" height="${height}">`;
      }
    );
    const url = URL.createObjectURL(new Blob([scaledSvg], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        resolve(null);
        return;
      }
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);
      const texture = new THREE.CanvasTexture(canvas);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 16;
      texture.minFilter = THREE.LinearMipmapLinearFilter;
      texture.magFilter = THREE.LinearFilter;
      texture.generateMipmaps = true;
      texture.needsUpdate = true;
      URL.revokeObjectURL(url);
      resolve({ texture, width, height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(null);
    };
    img.src = url;
  });
}

export function addPoster(
  scene: THREE.Object3D,
  cfg: { file: string; width: number; height: number; position: [number, number, number]; rotY?: number }
): Promise<void> {
  const group = new THREE.Group();
  group.position.set(cfg.position[0], cfg.position[1], cfg.position[2]);
  group.rotation.y = cfg.rotY ?? 0;

  const frameMat = new THREE.MeshStandardMaterial({ color: 0x2c2621, roughness: 0.5, metalness: 0.2 });
  const border = 0.034;
  const depth = 0.03;
  const zc = 0.012;
  addMesh(group, new RoundedBoxGeometry(cfg.width + border * 2, border, depth, 2, 0.006), frameMat, 0, cfg.height / 2 + border / 2, zc, false, true);
  addMesh(group, new RoundedBoxGeometry(cfg.width + border * 2, border, depth, 2, 0.006), frameMat, 0, -cfg.height / 2 - border / 2, zc, false, true);
  addMesh(group, new RoundedBoxGeometry(border, cfg.height, depth, 2, 0.006), frameMat, -cfg.width / 2 - border / 2, 0, zc, false, true);
  addMesh(group, new RoundedBoxGeometry(border, cfg.height, depth, 2, 0.006), frameMat, cfg.width / 2 + border / 2, 0, zc, false, true);
  addMesh(group, new THREE.BoxGeometry(cfg.width, cfg.height, 0.008), new THREE.MeshStandardMaterial({ color: 0xd8d1c2, roughness: 0.8 }), 0, 0, 0.004, false, true);

  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xece6da,
    roughness: 0.48,
    metalness: 0.0,
    clearcoat: 0.4,
    clearcoatRoughness: 0.22,
    envMapIntensity: 0.35,
  });
  const base = import.meta.env.BASE_URL.endsWith('/') ? import.meta.env.BASE_URL : `${import.meta.env.BASE_URL}/`;
  const poster = addMesh(group, new THREE.PlaneGeometry(cfg.width, cfg.height), mat, 0, 0, 0.015, false, true);
  poster.receiveShadow = false;
  scene.add(group);
  group.updateMatrixWorld(true);

  const coarse =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;
  // The periodic table has the smallest text, so it gets a sharper texture once at startup.
  const baseWidth = cfg.file === 'periodic-table.svg' ? (coarse ? 4096 : 6144) : 3072;
  const url = `${base}lab/${cfg.file}`;
  return fetch(url)
    .then((r) => r.text())
    .then(async (svgText) => {
      const raster = await rasterizeSvg(svgText, baseWidth);
      if (!raster) {
        console.warn(`Could not load lab poster: ${cfg.file}`);
        return;
      }
      mat.map = raster.texture;
      mat.color.set(0xffffff);
      mat.needsUpdate = true;
    })
    .catch(() => {
      console.warn(`Could not load lab poster: ${cfg.file}`);
    });
}

export type LabPosterTheme = 'conservation' | 'sandbox';

function buildPosters(scene: THREE.Object3D, theme: LabPosterTheme): Promise<void> {
  const { halfW, backZ } = LAB_ROOM;
  const backWallZ = backZ + 0.014;
  const rightChart = theme === 'sandbox' ? 'sandbox-reactions.svg' : 'reaction-chart.svg';
  const rightTypes = theme === 'sandbox' ? 'sandbox-reaction-types.svg' : 'reaction-types.svg';
  const rightSmall = theme === 'sandbox' ? 'sandbox-ph.svg' : 'conservation-mass.svg';
  // Back wall — periodic table (left) and the main reaction chart (right)
  const jobs = [
    addPoster(scene, { file: 'periodic-table.svg', width: 1.44, height: 0.9, position: [-1.66, 2.045, backWallZ] }),
    addPoster(scene, { file: rightChart, width: 1.2, height: 0.9, position: [1.47, 2.045, backWallZ] }),

    // Left wall — safety rules + apparatus chart (window sits in front of them at z=-0.68)
    addPoster(scene, { file: 'lab-safety.svg', width: 1.0, height: 0.88, position: [-(halfW - 0.014), 2.02, 0.48], rotY: Math.PI / 2 }),
    addPoster(scene, { file: 'apparatus-chart.svg', width: 0.95, height: 0.703, position: [-(halfW - 0.014), 2.02, 1.62], rotY: Math.PI / 2 }),

    // Right wall — reaction types, solubility rules and the small chart
    addPoster(scene, { file: rightTypes, width: 1.08, height: 0.746, position: [halfW - 0.014, 2.02, -1.25], rotY: -Math.PI / 2 }),
    addPoster(scene, { file: 'solubility-chart.svg', width: 0.95, height: 0.836, position: [halfW - 0.014, 2.02, -0.12], rotY: -Math.PI / 2 }),
    addPoster(scene, { file: rightSmall, width: 0.42, height: 0.48, position: [halfW - 0.014, 2.02, 0.64], rotY: -Math.PI / 2 }),
  ];
  return Promise.all(jobs).then(() => undefined);
}

/* ─────────────────────────── WALL CLOCK, FIRST AID, DOOR ─────────────────────────── */

function buildWallClock(scene: THREE.Object3D): void {
  const { halfW } = LAB_ROOM;
  const g = new THREE.Group();
  g.position.set(halfW - 0.004, 2.3, 1.15);
  g.rotation.y = -Math.PI / 2;
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x2a2d31, roughness: 0.35, metalness: 0.7 });
  const body = addMesh(g, new THREE.CylinderGeometry(0.175, 0.175, 0.035, 48), rimMat, 0, 0, 0.018, false, true);
  body.rotation.x = Math.PI / 2;
  const face = addMesh(
    g,
    new THREE.CircleGeometry(0.16, 48),
    new THREE.MeshBasicMaterial({ map: clockFaceTexture(), toneMapped: false }),
    0, 0, 0.037, false, false
  );
  face.castShadow = false;
  const rim = addMesh(g, new THREE.TorusGeometry(0.168, 0.011, 10, 48), rimMat, 0, 0, 0.038, false, false);
  rim.castShadow = false;
  scene.add(g);
}

function buildFirstAid(scene: THREE.Object3D): void {
  const { halfW } = LAB_ROOM;
  const g = new THREE.Group();
  g.position.set(halfW - 0.043, 2.02, 1.98);
  g.rotation.y = -Math.PI / 2;
  const box = new RoundedBoxGeometry(0.27, 0.33, 0.085, 3, 0.012);
  addMesh(g, box, new THREE.MeshPhysicalMaterial({ color: 0xf4f1ea, roughness: 0.35, clearcoat: 0.4 }), 0, 0, 0, true, true);
  const label = addMesh(
    g,
    new THREE.PlaneGeometry(0.225, 0.285),
    new THREE.MeshBasicMaterial({ map: firstAidTexture(), toneMapped: false }),
    0, 0, 0.044, false, false
  );
  label.castShadow = false;
  scene.add(g);
}

function buildDoor(scene: THREE.Object3D): void {
  const { frontZ } = LAB_ROOM;
  const doorMat = new THREE.MeshStandardMaterial({ map: woodTexture(), color: 0xcbb59b, roughness: 0.55, envMapIntensity: 0.35 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x3a332c, roughness: 0.5 });
  const g = new THREE.Group();
  g.position.set(0.9, 0, frontZ - 0.03);
  g.rotation.y = Math.PI;

  addMesh(g, new RoundedBoxGeometry(0.92, 2.12, 0.05, 2, 0.01), doorMat, 0, 1.06, 0, false, true);
  addMesh(g, new THREE.BoxGeometry(1.06, 0.07, 0.07), trimMat, 0, 2.155, 0, false, true);
  addMesh(g, new THREE.BoxGeometry(0.07, 2.14, 0.07), trimMat, -0.5, 1.07, 0, false, true);
  addMesh(g, new THREE.BoxGeometry(0.07, 2.14, 0.07), trimMat, 0.5, 1.07, 0, false, true);
  // inset panels
  addMesh(g, new RoundedBoxGeometry(0.7, 0.82, 0.02, 2, 0.008), new THREE.MeshStandardMaterial({ map: woodTexture(), color: 0xb9a186, roughness: 0.6 }), 0, 1.48, 0.03, false, true);
  addMesh(g, new RoundedBoxGeometry(0.7, 0.72, 0.02, 2, 0.008), new THREE.MeshStandardMaterial({ map: woodTexture(), color: 0xb9a186, roughness: 0.6 }), 0, 0.56, 0.03, false, true);
  // lever handle
  const steel = new THREE.MeshStandardMaterial({ color: 0xbfc5cb, roughness: 0.22, metalness: 0.95 });
  addMesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.018, 20), steel, 0.34, 1.04, 0.042, false, true).rotation.x = Math.PI / 2;
  addMesh(g, new RoundedBoxGeometry(0.13, 0.022, 0.022, 2, 0.008), steel, 0.28, 1.04, 0.075, false, true);
  // EXIT sign above the door
  addMesh(
    g,
    new THREE.BoxGeometry(0.5, 0.16, 0.03),
    new THREE.MeshStandardMaterial({ color: 0x0d3b25, emissive: 0x0f7a43, emissiveIntensity: 0.8, roughness: 0.4 }),
    0, 2.42, 0.05, false, false
  );
  const sign = addMesh(g, new THREE.PlaneGeometry(0.48, 0.15), new THREE.MeshBasicMaterial({ map: exitSignTexture(), toneMapped: false }), 0, 2.42, 0.067, false, false);
  sign.castShadow = false;
  scene.add(g);
}

/* ─────────────────────────── STATIC BENCH PROPS ─────────────────────────── */

function buildBeaker(): THREE.Group {
  const g = new THREE.Group();
  g.add(contactShadow(0.07, 0.45));
  const glass = glassMaterial({ thickness: 0.004, attenuation: 0xe2f3ef, attenuationDistance: 0.4 });
  const profile = [
    new THREE.Vector2(0, 0.003), new THREE.Vector2(0.032, 0.003), new THREE.Vector2(0.035, 0.006),
    new THREE.Vector2(0.035, 0.088), new THREE.Vector2(0.0375, 0.09), new THREE.Vector2(0.037, 0.094),
    new THREE.Vector2(0.034, 0.092), new THREE.Vector2(0.032, 0.088), new THREE.Vector2(0.032, 0.008),
    new THREE.Vector2(0.028, 0.006), new THREE.Vector2(0, 0.006),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(profile, 44), glass);
  body.castShadow = true;
  body.renderOrder = 2;
  g.add(body);

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0xb9ddeb, roughness: 0.03, transmission: 0.93, thickness: 0.03, ior: 1.333, transparent: true,
    attenuationColor: new THREE.Color(0x6cb6cd), attenuationDistance: 0.09, depthWrite: false, envMapIntensity: 1.0,
  });
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.0315, 0.0315, 0.044, 32), waterMat);
  water.position.y = 0.006 + 0.022;
  water.renderOrder = 1;
  g.add(water);

  const marks = canvasTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.92)';
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.lineWidth = 4;
    ctx.font = 'bold 22px Arial, sans-serif';
    for (let i = 0; i < 5; i++) {
      const y = 178 - i * 30;
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(i % 2 === 0 ? 104 : 78, y);
      ctx.stroke();
    }
    ctx.fillText('150 mL', 108, 68);
  });
  const decal = new THREE.Mesh(
    new THREE.PlaneGeometry(0.036, 0.06),
    new THREE.MeshStandardMaterial({ map: marks, transparent: true, roughness: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  decal.position.set(0, 0.056, 0.0352);
  decal.renderOrder = 3;
  decal.raycast = () => {};
  g.add(decal);
  return g;
}

function buildGraduatedCylinder(): THREE.Group {
  const g = new THREE.Group();
  g.add(contactShadow(0.065, 0.45));
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x353b42, roughness: 0.5, metalness: 0.35 });
  const base = addMesh(g, new THREE.CylinderGeometry(0.046, 0.05, 0.014, 40), baseMat, 0, 0.007, 0, true, true);
  base.receiveShadow = true;
  const glass = glassMaterial({ thickness: 0.003, attenuation: 0xe2f3ef, attenuationDistance: 0.4 });
  const profile = [
    new THREE.Vector2(0, 0.002), new THREE.Vector2(0.017, 0.002), new THREE.Vector2(0.019, 0.005),
    new THREE.Vector2(0.019, 0.24), new THREE.Vector2(0.021, 0.243), new THREE.Vector2(0.020, 0.247),
    new THREE.Vector2(0.0175, 0.244), new THREE.Vector2(0.0165, 0.24), new THREE.Vector2(0.0165, 0.006),
    new THREE.Vector2(0.013, 0.004), new THREE.Vector2(0, 0.004),
  ];
  const tube = new THREE.Mesh(new THREE.LatheGeometry(profile, 32), glass);
  tube.position.y = 0.012;
  tube.castShadow = true;
  tube.renderOrder = 2;
  g.add(tube);
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0xb9ddeb, roughness: 0.03, transmission: 0.93, thickness: 0.025, ior: 1.333, transparent: true,
    attenuationColor: new THREE.Color(0x6cb6cd), attenuationDistance: 0.09, depthWrite: false, envMapIntensity: 1.0,
  });
  const water = new THREE.Mesh(new THREE.CylinderGeometry(0.0158, 0.0158, 0.15, 24), waterMat);
  water.position.y = 0.012 + 0.006 + 0.075;
  water.renderOrder = 1;
  g.add(water);

  const marks = canvasTexture(256, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 14; i++) {
      const y = 70 + i * 28;
      ctx.beginPath();
      ctx.moveTo(60, y);
      ctx.lineTo(i % 2 === 0 ? 130 : 100, y);
      ctx.stroke();
    }
  });
  const decal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.0193, 0.0193, 0.16, 12, 1, true, -Math.PI * 0.35, Math.PI * 0.7),
    new THREE.MeshStandardMaterial({ map: marks, transparent: true, roughness: 0.5, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 })
  );
  decal.position.y = 0.012 + 0.14;
  decal.renderOrder = 3;
  decal.raycast = () => {};
  g.add(decal);
  return g;
}

function buildBenchProps(scene: THREE.Object3D): void {
  const beaker = buildBeaker();
  beaker.position.set(-1.16, 0.89, -0.55);
  scene.add(beaker);
  const cylinder = buildGraduatedCylinder();
  cylinder.position.set(1.17, 0.89, -0.58);
  scene.add(cylinder);
}

/* ─────────────────────────── ENTRY POINT ─────────────────────────── */

export function buildLabRoom(scene: THREE.Object3D, posterScene: THREE.Object3D = scene, theme: LabPosterTheme = 'conservation'): Promise<void> {
  buildShell(scene);
  buildCeilingPanels(scene);
  buildWindow(scene);
  buildBench(scene);
  buildWallClock(scene);
  buildFirstAid(scene);
  buildDoor(scene);
  buildBenchProps(scene);
  // Posters stay live so they can be re-rendered sharp when the student zooms in.
  return buildPosters(posterScene, theme);
}
