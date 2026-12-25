import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import * as THREE from 'three';
import {
  SandboxScene3D,
  type SandboxPourTarget,
  type SandboxSnapshot,
} from './SandboxScene3D';
import {
  APPARATUS_ORDER,
  CHEMICAL_CATEGORIES,
  PALETTE_CHEMICALS,
  VESSEL_TEMPLATES,
  maxHeatTemp,
  type ChemicalCategory,
  type ChemicalDef,
  type VesselKind,
} from './sandboxChemistry';
import { PERIODIC_ELEMENT_MAP } from './periodicElementsData';
import { PeriodicElementInspector } from './PeriodicElementInspector';

interface SandboxVRLabProps {
  onBack: () => void;
}

interface ToastState {
  text: string;
  kind: string;
  id: number;
}

const CARRY_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.12);

const APPARATUS_ICON: Record<VesselKind, string> = {
  flask: '⚗️',
  beaker: '🥛',
  tube: '🧪',
  cylinder: '📏',
  dish: '🥣',
  watch: '🔍',
  round: '⚗️',
  funnel: '▽',
  volumetric: '⚗️',
  crucible: '🔥',
  gasjar: '🫙',
};

const KIND_ICON: Record<string, string> = {
  reaction: '⚗️',
  explosion: '💥',
  fire: '🔥',
  gas: '🫧',
  precipitate: '🧪',
  boil: '♨️',
  extinguish: '💨',
  pour: '🧴',
  clear: '🧹',
  message: 'ℹ️',
};

const KIND_COLOR: Record<string, string> = {
  reaction: 'var(--accent)',
  explosion: '#f97316',
  fire: '#ef4444',
  gas: '#a3e635',
  precipitate: '#eab308',
  boil: '#fb923c',
  extinguish: 'var(--text-muted)',
  pour: 'var(--accent)',
  clear: 'var(--text-muted)',
  message: 'var(--text-muted)',
};

function iconFor(kind: string): string {
  return KIND_ICON[kind] ?? 'ℹ️';
}

function borderFor(kind: string): string {
  return KIND_COLOR[kind] ?? 'var(--text-muted)';
}

const panelStyle: CSSProperties = {
  position: 'absolute',
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 'var(--radius-lg)',
  color: 'var(--text-primary)',
  boxShadow: 'var(--shadow-lg)',
  zIndex: 25,
};

const iconBtn: CSSProperties = {
  width: 26,
  height: 26,
  borderRadius: 7,
  border: '1px solid var(--border)',
  background: 'var(--bg-secondary)',
  color: 'var(--text-primary)',
  fontSize: '0.95rem',
  fontWeight: 800,
  cursor: 'pointer',
  lineHeight: 1,
};

const topBtn: CSSProperties = {
  height: 32,
  padding: '0 12px',
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--bg-card)',
  color: 'var(--text-primary)',
  fontSize: '0.72rem',
  fontWeight: 700,
  cursor: 'pointer',
};

const tabBtn: CSSProperties = {
  flex: 1,
  height: 34,
  borderRadius: 9,
  border: '1px solid transparent',
  background: 'transparent',
  color: 'var(--text-muted)',
  fontSize: '0.78rem',
  fontWeight: 800,
  cursor: 'pointer',
};

const tabActive: CSSProperties = {
  background: 'var(--accent-subtle)',
  border: '1px solid var(--accent)',
  color: 'var(--accent)',
};

const itemBtn: CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 9,
  width: '100%',
  padding: '8px 9px',
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--bg-secondary)',
  color: 'var(--text-primary)',
  cursor: 'pointer',
  textAlign: 'left',
};

const chipBtn: CSSProperties = {
  padding: '4px 8px',
  borderRadius: 999,
  border: '1px solid var(--border)',
  background: 'var(--bg-secondary)',
  color: 'var(--text-secondary)',
  fontSize: '0.62rem',
  fontWeight: 700,
  cursor: 'pointer',
};

const chipActive: CSSProperties = {
  background: 'var(--accent-subtle)',
  border: '1px solid var(--accent)',
  color: 'var(--accent)',
};

const actionBtn: CSSProperties = {
  flex: 1,
  minWidth: 72,
  height: 32,
  borderRadius: 8,
  border: '1px solid var(--border)',
  background: 'var(--bg-secondary)',
  color: 'var(--text-primary)',
  fontSize: '0.7rem',
  fontWeight: 700,
  cursor: 'pointer',
};

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 8px' }}>
      <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
      <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: 1 }}>{value}</div>
    </div>
  );
}

function Badge({ color, children }: { color: string; children: ReactNode }) {
  return (
    <span style={{ fontSize: '0.62rem', fontWeight: 700, color, border: `1px solid color-mix(in srgb, ${color} 45%, var(--border))`, background: `color-mix(in srgb, ${color} 12%, transparent)`, borderRadius: 999, padding: '3px 8px' }}>
      {children}
    </span>
  );
}

function PourGauge({ target, leftOffset = 324 }: { target: SandboxPourTarget; leftOffset?: number }) {
  const capacity = target.capacityMl;
  const volume = Math.max(0, Math.min(target.volumeMl, capacity));
  const frac = capacity > 0 ? volume / capacity : 0;
  const top = 26;
  const bottom = 214;
  const inner = bottom - top;
  const fill = inner * frac;
  const marks = [0, 0.25, 0.5, 0.75, 1];
  const vessel = 'M 70 26 L 120 26 L 120 206 Q 120 214 112 214 L 78 214 Q 70 214 70 206 Z';
  return (
    <div
      style={{
        position: 'absolute',
        left: leftOffset,
        bottom: 58,
        width: 214,
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '10px 12px',
        zIndex: 80,
        pointerEvents: 'none',
        color: 'var(--text-primary)',
        boxShadow: 'var(--shadow-lg)',
      }}
    >
      <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        Live Fill Gauge
      </div>
      <div style={{ fontSize: '0.82rem', fontWeight: 700, marginTop: 2 }}>{target.vesselName}</div>
      <svg viewBox="0 0 190 240" style={{ width: '100%', height: 'auto', display: 'block', marginTop: 4 }}>
        <defs>
          <clipPath id="sandbox-pour-clip">
            <path d={vessel} />
          </clipPath>
        </defs>
        <path d={vessel} fill="var(--bg-secondary)" stroke="var(--text-muted)" strokeWidth="2" />
        <rect
          x="40"
          y={bottom - fill}
          width="120"
          height={fill}
          fill={target.color}
          opacity="0.78"
          clipPath="url(#sandbox-pour-clip)"
        />
        {marks.map((m) => {
          const y = bottom - m * inner;
          return (
            <g key={m}>
              <line x1="64" y1={y} x2="126" y2={y} stroke="var(--border-hover)" strokeWidth="1" />
              <text x="132" y={y + 3} fill="var(--text-muted)" fontSize="9">
                {Math.round(m * capacity)}
              </text>
            </g>
          );
        })}
      </svg>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 2 }}>
        <span style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>{volume.toFixed(1)} mL</span>
        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>of {capacity} mL</span>
      </div>
      <div style={{ fontSize: '0.68rem', color: 'var(--accent)', marginTop: 2 }}>
        {target.sourceName}: {target.sourceAmount.toFixed(1)} {target.sourceUnit} left
      </div>
      <div style={{ fontSize: '0.68rem', fontWeight: 700, marginTop: 2, color: target.pouring ? 'var(--accent-green)' : 'var(--accent-amber)' }}>
        {target.pouring ? 'Pouring…' : 'Hold right-click or Space to pour'}
      </div>
    </div>
  );
}

export default function SandboxVRLab({ onBack }: SandboxVRLabProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<SandboxScene3D | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const dragModeRef = useRef<'none' | 'carry' | 'look' | 'draw'>('none');
  const dragStartRef = useRef({ x: 0, y: 0, moved: false });
  const pendingElementRef = useRef<number | null>(null);
  const lastBoardUVRef = useRef<{ u: number; v: number } | null>(null);
  const boardBrushRef = useRef({ color: '#111827', size: 6 });
  const rightPourRef = useRef(false);
  const spacePourRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const raycasterRef = useRef(new THREE.Raycaster());
  const ndcRef = useRef(new THREE.Vector2());
  const toastTimerRef = useRef<number | null>(null);

  const [snapshot, setSnapshot] = useState<SandboxSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'apparatus' | 'chemicals'>('apparatus');
  const [category, setCategory] = useState<ChemicalCategory | 'All'>('All');
  const [showApparatusBar, setShowApparatusBar] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [boardBarOpen, setBoardBarOpen] = useState(false);
  const [boardColor, setBoardColor] = useState('#111827');
  const [boardEraser, setBoardEraser] = useState(false);
  const [query, setQuery] = useState('');
  const [hoveredElementNum, setHoveredElementNum] = useState<number | null>(null);
  const [selectedElementNum, setSelectedElementNum] = useState<number | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [flash, setFlash] = useState(0);
  const [zoomPct, setZoomPct] = useState(100);

  useEffect(() => {
    boardBrushRef.current = {
      color: boardEraser ? '#fafbfc' : boardColor,
      size: boardEraser ? 32 : 6,
    };
  }, [boardColor, boardEraser]);

  const showToast = useCallback((text: string) => {
    setToast({ text, kind: 'message', id: Date.now() });
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const selected = snapshot?.selected ?? null;
  const selectedVessel = selected?.type === 'vessel' ? snapshot?.vessels.find((v) => v.id === selected.id) ?? null : null;
  const selectedBottle = selected?.type === 'bottle' ? snapshot?.bottles.find((b) => b.id === selected.id) ?? null : null;
  const selectedBurner = selected?.type === 'burner' ? snapshot?.burner ?? null : null;
  const selectedLighter = selected?.type === 'lighter' ? snapshot?.lighter ?? null : null;
  const selectedBalance = selected?.type === 'balance' ? snapshot?.balance ?? null : null;
  const selectedProbe =
    snapshot?.probes?.find((p) => selected && p.kind === selected.type && p.id === selected.id) ?? null;

  const onBench = useMemo(() => new Set(snapshot?.bottles.map((b) => b.chemicalId) ?? []), [snapshot?.bottles]);
  const apparatusCounts = useMemo(() => {
    const counts: Partial<Record<VesselKind, number>> = {};
    for (const v of snapshot?.vessels ?? []) counts[v.kind] = (counts[v.kind] ?? 0) + 1;
    return counts;
  }, [snapshot?.vessels]);
  const searchTerm = query.trim().toLowerCase();
  const matchesSearch = useCallback(
    (...fields: string[]) => fields.some((f) => f.toLowerCase().includes(searchTerm)),
    [searchTerm]
  );
  const filteredChemicals = useMemo(
    () =>
      PALETTE_CHEMICALS.filter((c) => {
        if (searchTerm) return matchesSearch(c.name, c.formula, c.id, c.category);
        return category === 'All' || c.category === category;
      }),
    [category, searchTerm, matchesSearch]
  );
  const matchingApparatusKinds = useMemo(
    () =>
      APPARATUS_ORDER.filter((k) => {
        if (!searchTerm) return true;
        const tpl = VESSEL_TEMPLATES[k];
        return matchesSearch(tpl.name, tpl.description, k);
      }),
    [searchTerm, matchesSearch]
  );
  const showBurnerResult = !searchTerm || matchesSearch('bunsen burner', 'tripod', 'gas', 'flame');
  const showLighterResult = !searchTerm || matchesSearch('gas lighter', 'ignite', 'flame');
  const showBalanceResult = !searchTerm || matchesSearch('digital balance', 'weigh', 'mass');
  const digitalProbeMeta = [
    { kind: 'phmeter' as const, icon: '🧪', name: 'Digital pH Meter', desc: 'Reads live pH (0–14) near any vessel', keys: 'digital ph meter acid base probe' },
    { kind: 'thermometer' as const, icon: '🌡️', name: 'Digital Thermometer', desc: 'Live temperature probe (°C / K)', keys: 'digital thermometer temperature heat' },
    { kind: 'conductivity' as const, icon: '⚡', name: 'Digital Conductivity Meter', desc: 'Tests ionic electrolytes (mS/cm)', keys: 'digital conductivity meter ec ions' },
  ];
  const matchingDigitalProbes = digitalProbeMeta.filter(
    (d) => !searchTerm || matchesSearch(d.name, d.desc, d.keys)
  );

  // ── Scene lifecycle (deferred 1 frame so loading screen paints immediately) ──
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let disposed = false;
    let cleanupScene: (() => void) | null = null;

    const initTimer = window.setTimeout(() => {
      if (disposed) return;

      let raf = 0;
      let running = true;
      let lastHoverCheck = 0;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1));
      renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.96;
      rendererRef.current = renderer;

      const canvas = renderer.domElement;
      canvas.style.position = 'absolute';
      canvas.style.inset = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvas.style.outline = 'none';
      canvas.style.touchAction = 'none';
      canvas.style.cursor = 'default';
      container.appendChild(canvas);

      const scene3D = new SandboxScene3D();
      sceneRef.current = scene3D;
      scene3D.initEnvironment(renderer);
      renderer.compile(scene3D.scene, scene3D.camera);
      scene3D.onStateChange = (snap) => {
        if (!disposed) setSnapshot(snap);
      };
      scene3D.onMessage = (text) => {
        if (!disposed) showToast(text);
      };
      scene3D.onExplosion = () => {
        if (disposed) return;
        setFlash(1);
        window.setTimeout(() => {
          if (!disposed) setFlash(0);
        }, 420);
      };
      scene3D.onReady = () => {
        if (!disposed) setLoading(false);
      };
      scene3D.emitNow();

    const updateNdc = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      ndcRef.current.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
    };

    const moveCarryTarget = (clientX: number, clientY: number) => {
      updateNdc(clientX, clientY);
      raycasterRef.current.setFromCamera(ndcRef.current, scene3D.camera);
      const point = new THREE.Vector3();
      if (raycasterRef.current.ray.intersectPlane(CARRY_PLANE, point)) {
        scene3D.moveHeldTo(point);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 2) {
        rightPourRef.current = true;
        scene3D.tiltHeld(true);
        return;
      }
      if (e.button !== 0) return;
      updateNdc(e.clientX, e.clientY);
      const hit = scene3D.pick(ndcRef.current);
      if (hit) {
        scene3D.pickUp(hit);
        dragModeRef.current = 'carry';
        dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
        canvas.style.cursor = 'grabbing';
      } else if (scene3D.pickLightSwitch(ndcRef.current)) {
        scene3D.toggleLights();
        dragModeRef.current = 'none';
        return;
      } else {
        const wbUV = scene3D.pickWhiteboardUV(ndcRef.current);
        if (wbUV) {
          dragModeRef.current = 'draw';
          lastBoardUVRef.current = wbUV;
          const brush = boardBrushRef.current;
          scene3D.drawWhiteboardSegment(wbUV.u, wbUV.v, wbUV.u, wbUV.v, brush.color, brush.size);
          setBoardBarOpen(true);
          canvas.style.cursor = 'crosshair';
        } else {
          pendingElementRef.current = scene3D.pickPeriodicElement(ndcRef.current);
          dragModeRef.current = 'look';
          dragStartRef.current = { x: e.clientX, y: e.clientY, moved: false };
          canvas.style.cursor = pendingElementRef.current !== null ? 'pointer' : 'move';
          lastPointerRef.current = { x: e.clientX, y: e.clientY };
        }
      }
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (dragModeRef.current === 'carry') {
        if (!dragStartRef.current.moved) {
          const dist = Math.hypot(e.clientX - dragStartRef.current.x, e.clientY - dragStartRef.current.y);
          if (dist < 4) return;
          dragStartRef.current.moved = true;
        }
        moveCarryTarget(e.clientX, e.clientY);
        if ((e.buttons & 2) !== 0 && !rightPourRef.current) {
          rightPourRef.current = true;
          scene3D.tiltHeld(true);
        }
      } else if (dragModeRef.current === 'draw') {
        updateNdc(e.clientX, e.clientY);
        const wbUV = scene3D.pickWhiteboardUV(ndcRef.current);
        if (wbUV) {
          const prev = lastBoardUVRef.current ?? wbUV;
          const brush = boardBrushRef.current;
          scene3D.drawWhiteboardSegment(prev.u, prev.v, wbUV.u, wbUV.v, brush.color, brush.size);
          lastBoardUVRef.current = wbUV;
        } else {
          lastBoardUVRef.current = null;
        }
      } else if (dragModeRef.current === 'look') {
        if (!dragStartRef.current.moved) {
          const movedDist = Math.hypot(e.clientX - dragStartRef.current.x, e.clientY - dragStartRef.current.y);
          if (movedDist >= 5) {
            dragStartRef.current.moved = true;
            pendingElementRef.current = null;
          }
        }
        const dx = e.clientX - lastPointerRef.current.x;
        const dy = e.clientY - lastPointerRef.current.y;
        lastPointerRef.current = { x: e.clientX, y: e.clientY };
        scene3D.orbitUserLook(dx, dy);
      } else {
        const now = performance.now();
        if (now - lastHoverCheck < 60) return;
        lastHoverCheck = now;
        updateNdc(e.clientX, e.clientY);
        const hit = scene3D.pick(ndcRef.current);
        if (hit) {
          scene3D.setHoveredPeriodicElement(null);
          setHoveredElementNum(null);
          canvas.style.cursor = 'grab';
        } else if (scene3D.pickLightSwitch(ndcRef.current)) {
          scene3D.setHoveredPeriodicElement(null);
          setHoveredElementNum(null);
          canvas.style.cursor = 'pointer';
        } else if (scene3D.pickWhiteboardUV(ndcRef.current)) {
          scene3D.setHoveredPeriodicElement(null);
          setHoveredElementNum(null);
          canvas.style.cursor = 'crosshair';
        } else {
          const elNum = scene3D.pickPeriodicElement(ndcRef.current);
          scene3D.setHoveredPeriodicElement(elNum);
          setHoveredElementNum(elNum);
          canvas.style.cursor = elNum !== null ? 'pointer' : 'default';
        }
      }
    };

    const endCarry = () => {
      if (dragModeRef.current === 'carry') {
        scene3D.tiltHeld(false);
        rightPourRef.current = false;
        scene3D.dropHeld(!dragStartRef.current.moved);
      } else if (dragModeRef.current === 'look' && !dragStartRef.current.moved && pendingElementRef.current !== null) {
        setSelectedElementNum(pendingElementRef.current);
      }
      pendingElementRef.current = null;
      lastBoardUVRef.current = null;
      dragModeRef.current = 'none';
      canvas.style.cursor = 'default';
    };

    const onPointerUp = (e: PointerEvent) => {
      if (e.button === 2) {
        rightPourRef.current = false;
        if (!spacePourRef.current) scene3D.tiltHeld(false);
        return;
      }
      if (e.button !== 0) return;
      endCarry();
      try {
        if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    };

    const onPointerCancel = () => endCarry();
    const onContextMenu = (e: Event) => e.preventDefault();

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      updateNdc(e.clientX, e.clientY);
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      if (scene3D.zoomBy(factor, ndcRef.current)) {
        setZoomPct(Math.round(scene3D.getZoom() * 100));
      }
    };

    const pressedKeys = new Set<string>();

    const onBlur = () => {
      pressedKeys.clear();
      spacePourRef.current = false;
      if (!rightPourRef.current) scene3D.tiltHeld(false);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const targetTag = (e.target as HTMLElement | null)?.tagName;
      if (targetTag === 'INPUT' || targetTag === 'TEXTAREA' || targetTag === 'SELECT') return;

      if (
        e.code === 'KeyW' ||
        e.code === 'KeyA' ||
        e.code === 'KeyS' ||
        e.code === 'KeyD' ||
        e.code === 'ArrowUp' ||
        e.code === 'ArrowDown' ||
        e.code === 'ArrowLeft' ||
        e.code === 'ArrowRight' ||
        e.code === 'ShiftLeft' ||
        e.code === 'ShiftRight'
      ) {
        if (e.code.startsWith('Arrow')) e.preventDefault();
        pressedKeys.add(e.code);
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (!spacePourRef.current) {
          spacePourRef.current = true;
          scene3D.tiltHeld(true);
        }
      } else if (e.code === 'KeyE') {
        scene3D.toggleCap();
      } else if (e.code === 'KeyR') {
        scene3D.resetView();
        setZoomPct(100);
      } else if (e.code === 'Equal' || e.code === 'NumpadAdd') {
        if (scene3D.zoomBy(1.18)) setZoomPct(Math.round(scene3D.getZoom() * 100));
      } else if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
        if (scene3D.zoomBy(1 / 1.18)) setZoomPct(Math.round(scene3D.getZoom() * 100));
      } else if (e.code === 'Digit0') {
        scene3D.resetZoom();
        setZoomPct(100);
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      pressedKeys.delete(e.code);
      if (e.code === 'Space') {
        spacePourRef.current = false;
        if (!rightPourRef.current) scene3D.tiltHeld(false);
      }
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      renderer.setSize(w, h);
      scene3D.camera.aspect = w / Math.max(h, 1);
      scene3D.camera.updateProjectionMatrix();
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('pointercancel', onPointerCancel);
    canvas.addEventListener('contextmenu', onContextMenu);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    const animate = () => {
      if (!running) return;
      raf = requestAnimationFrame(animate);
      const dt = clock.getDelta();
      const fwd =
        (pressedKeys.has('KeyW') || pressedKeys.has('ArrowUp') ? 1 : 0) -
        (pressedKeys.has('KeyS') || pressedKeys.has('ArrowDown') ? 1 : 0);
      const rgt =
        (pressedKeys.has('KeyD') || pressedKeys.has('ArrowRight') ? 1 : 0) -
        (pressedKeys.has('KeyA') || pressedKeys.has('ArrowLeft') ? 1 : 0);
      const sprint = pressedKeys.has('ShiftLeft') || pressedKeys.has('ShiftRight');
      if (fwd !== 0 || rgt !== 0) {
        scene3D.movePlayer(fwd, rgt, dt, sprint);
      }
      scene3D.update(dt);
      renderer.render(scene3D.scene, scene3D.camera);
    };
      animate();

      cleanupScene = () => {
        running = false;
        cancelAnimationFrame(raf);
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerup', onPointerUp);
        canvas.removeEventListener('pointercancel', onPointerCancel);
        canvas.removeEventListener('contextmenu', onContextMenu);
        canvas.removeEventListener('wheel', onWheel);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        window.removeEventListener('blur', onBlur);
        window.removeEventListener('resize', onResize);
        scene3D.dispose();
        renderer.dispose();
        if (canvas.parentElement === container) container.removeChild(canvas);
        sceneRef.current = null;
        rendererRef.current = null;
      };
    }, 45);

    return () => {
      disposed = true;
      window.clearTimeout(initTimer);
      cleanupScene?.();
    };
  }, [showToast]);

  const addApparatus = (kind: VesselKind) => {
    sceneRef.current?.addApparatus(kind);
  };
  const addBurner = () => {
    sceneRef.current?.addBurner();
  };
  const addLighter = () => {
    sceneRef.current?.addLighter();
  };
  const addBalance = () => {
    sceneRef.current?.addBalance();
  };
  const addProbeMeter = (kind: 'phmeter' | 'thermometer' | 'conductivity') => {
    sceneRef.current?.addProbeMeter(kind);
  };
  const toggleBurnerGas = () => {
    sceneRef.current?.toggleBurnerGas();
  };
  const setBurnerPower = (power: number) => {
    sceneRef.current?.setBurnerPower(power);
  };
  const addChemical = (id: string) => {
    sceneRef.current?.addChemical(id);
  };
  const toggleCap = () => {
    sceneRef.current?.toggleCap();
  };
  const refill = () => {
    sceneRef.current?.refillSelectedBottle();
  };
  const removeSelected = () => {
    sceneRef.current?.removeSelected();
  };
  const stir = () => {
    sceneRef.current?.stirSelected();
  };
  const empty = () => {
    sceneRef.current?.emptySelected();
  };
  const resetLab = () => {
    sceneRef.current?.resetAll();
    setZoomPct(100);
  };
  const resetView = () => {
    sceneRef.current?.resetView();
    setZoomPct(100);
  };
  const zoomIn = () => {
    const scene3D = sceneRef.current;
    if (scene3D && scene3D.zoomBy(1.18)) setZoomPct(Math.round(scene3D.getZoom() * 100));
  };
  const zoomOut = () => {
    const scene3D = sceneRef.current;
    if (scene3D && scene3D.zoomBy(1 / 1.18)) setZoomPct(Math.round(scene3D.getZoom() * 100));
  };
  const openWhiteboardFocus = () => {
    sceneRef.current?.focusWhiteboard();
    setZoomPct(100);
    setBoardBarOpen(true);
  };
  const openPeriodicTableFocus = () => {
    sceneRef.current?.focusPeriodicTable();
    setZoomPct(100);
    showToast('Right Wall: 3D Periodic Table Display Box — click any element specimen to inspect!');
  };
  const clearWhiteboard = () => {
    sceneRef.current?.clearWhiteboard();
  };

  const chemicalRow = (c: ChemicalDef, on: boolean) => (
    <button
      key={c.id}
      onClick={() => addChemical(c.id)}
      style={{
        ...itemBtn,
        border: `1px solid ${on ? 'var(--accent)' : 'var(--border)'}`,
        background: on ? 'var(--accent-subtle)' : 'var(--bg-secondary)',
      }}
    >
      <span
        style={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          background: c.color,
          border: '1px solid var(--border-hover)',
          flexShrink: 0,
        }}
      />
      <span style={{ flex: 1, textAlign: 'left' }}>
        <span style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700 }}>{c.name}</span>
        <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>
          {c.formula} · {c.appearance ?? (c.state === 'liquid' ? 'solution' : 'solid')}
        </span>
      </span>
      <span style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--accent)' }}>
        {on ? 'Bring' : '+ Add'}
      </span>
    </button>
  );
  const apparatusResultCount =
    matchingApparatusKinds.length +
    matchingDigitalProbes.length +
    (showBurnerResult ? 1 : 0) +
    (showLighterResult ? 1 : 0) +
    (showBalanceResult ? 1 : 0);
  const totalResultCount = apparatusResultCount + filteredChemicals.length;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#0b1220',
        overflow: 'hidden',
        userSelect: 'none',
        fontFamily: 'var(--font-sans)',
        color: 'var(--text-primary)',
      }}
    >
      <div ref={containerRef} style={{ position: 'absolute', inset: 0 }} />

      {/* Top bar */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 58,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          background: 'var(--bg-card)',
          borderBottom: '1px solid var(--border)',
          zIndex: 30,
          pointerEvents: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'var(--accent)',
              color: '#ffffff',
              fontFamily: 'var(--font-heading)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.1rem',
            }}
          >
            ⚗️
          </div>
          <div>
            <div style={{ fontSize: '1rem', fontWeight: 800, letterSpacing: '0.01em', fontFamily: 'var(--font-heading)', color: 'var(--text-primary)' }}>3D Chemistry Sandbox</div>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>VirtualVigyan Lab · Realistic apparatus · Mix anything</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, pointerEvents: 'auto', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
          <button
            onClick={() => setShowApparatusBar((prev) => !prev)}
            style={{
              ...topBtn,
              background: showApparatusBar ? 'var(--accent-subtle)' : 'var(--bg-card)',
              border: `1px solid ${showApparatusBar ? 'var(--accent)' : 'var(--border)'}`,
              color: showApparatusBar ? 'var(--accent)' : 'var(--text-primary)',
            }}
            title="Show or hide the apparatus & chemicals bar"
          >
            {showApparatusBar ? '🧪 Hide Apparatus' : '🧪 Show Apparatus'}
          </button>
          <button
            onClick={openWhiteboardFocus}
            style={{
              ...topBtn,
              background: boardBarOpen ? 'var(--accent-subtle)' : 'var(--bg-card)',
              border: `1px solid ${boardBarOpen ? 'var(--accent)' : 'var(--border)'}`,
              color: boardBarOpen ? 'var(--accent)' : 'var(--text-primary)',
            }}
            title="Focus and write on the lab whiteboard (works with mouse or touch)"
          >
            ✏️ Whiteboard
          </button>
          <button
            onClick={openPeriodicTableFocus}
            style={{
              ...topBtn,
              background: selectedElementNum !== null ? 'var(--accent-subtle)' : 'var(--bg-card)',
              border: `1px solid ${selectedElementNum !== null ? 'var(--accent)' : 'var(--border)'}`,
              color: selectedElementNum !== null ? 'var(--accent)' : 'var(--text-primary)',
            }}
            title="Walk to the 3D Periodic Table Display Box on the right wall"
          >
            ⚛️ Periodic Table
          </button>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 4,
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '3px 6px',
            }}
          >
            <button onClick={zoomOut} style={iconBtn} title="Zoom out (-)">
              −
            </button>
            <span style={{ minWidth: 46, textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent)' }}>
              {zoomPct}%
            </span>
            <button onClick={zoomIn} style={iconBtn} title="Zoom in (+)">
              +
            </button>
          </div>
          <button onClick={resetView} style={topBtn} title="Reset camera (R)">
            Reset view
          </button>
          <button onClick={resetLab} style={topBtn} title="Reset the sandbox">
            Reset lab
          </button>
          <button
            onClick={onBack}
            style={{ ...topBtn, background: 'var(--accent)', border: '1px solid var(--accent)', color: '#ffffff' }}
          >
            ← Back
          </button>
        </div>
      </div>

      {/* Left panel (toggleable via one button) */}
      {showApparatusBar && (
        <div
          style={{
            ...panelStyle,
            left: 12,
            top: 68,
            bottom: 12,
            width: 300,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
          }}
        >
          <div style={{ padding: '8px 8px 0' }}>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search chemicals or apparatus…"
              aria-label="Search chemicals or apparatus"
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '8px 10px',
                borderRadius: 9,
                border: '1px solid var(--border)',
                background: 'var(--bg-secondary)',
                color: 'var(--text-primary)',
                fontSize: '0.74rem',
                outline: 'none',
              }}
            />
          </div>
        <div style={{ display: 'flex', padding: 8, gap: 6, borderBottom: '1px solid var(--border)' }}>
          <button onClick={() => setTab('apparatus')} style={{ ...tabBtn, ...(tab === 'apparatus' ? tabActive : {}) }}>
            Apparatus
          </button>
          <button onClick={() => setTab('chemicals')} style={{ ...tabBtn, ...(tab === 'chemicals' ? tabActive : {}) }}>
            Chemicals
          </button>
        </div>

        {searchTerm ? (
          <div style={{ overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
              {totalResultCount} result{totalResultCount === 1 ? '' : 's'} for “{query.trim()}”
            </div>
            {apparatusResultCount > 0 && (
              <div style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                Apparatus
              </div>
            )}
            {showBurnerResult && (
              <button onClick={addBurner} style={itemBtn}>
                <span style={{ fontSize: '1.25rem', width: 30, textAlign: 'center' }}>🔥</span>
                <span style={{ flex: 1, textAlign: 'left' }}>
                  <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700 }}>
                    Bunsen Burner{snapshot?.hasBurner ? ' · 1' : ''}
                  </span>
                  <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                    Tripod burner · gas switch · flame control
                  </span>
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)' }}>
                  {snapshot?.hasBurner ? 'Select' : '+ Add'}
                </span>
              </button>
            )}
            {showLighterResult && (
              <button onClick={addLighter} style={itemBtn}>
                <span style={{ fontSize: '1.25rem', width: 30, textAlign: 'center' }}>🪔</span>
                <span style={{ flex: 1, textAlign: 'left' }}>
                  <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700 }}>
                    Gas Lighter{snapshot?.lighter ? ' · 1' : ''}
                  </span>
                  <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                    Lights the burner and warms samples
                  </span>
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)' }}>
                  {snapshot?.lighter ? 'Select' : '+ Add'}
                </span>
              </button>
            )}
            {showBalanceResult && (
              <button onClick={addBalance} style={itemBtn}>
                <span style={{ fontSize: '1.25rem', width: 30, textAlign: 'center' }}>⚖️</span>
                <span style={{ flex: 1, textAlign: 'left' }}>
                  <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700 }}>
                    Digital Balance{snapshot?.balance ? ' · 1' : ''}
                  </span>
                  <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                    Weighs vessels and bottles (±0.01 g)
                  </span>
                </span>
                <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)' }}>
                  {snapshot?.balance ? 'Select' : '+ Add'}
                </span>
              </button>
            )}
            {matchingDigitalProbes.map((dp) => {
              const active = snapshot?.probes?.some((p) => p.kind === dp.kind);
              return (
                <button key={`search-${dp.kind}`} onClick={() => addProbeMeter(dp.kind)} style={itemBtn}>
                  <span style={{ fontSize: '1.25rem', width: 30, textAlign: 'center' }}>{dp.icon}</span>
                  <span style={{ flex: 1, textAlign: 'left' }}>
                    <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700 }}>
                      {dp.name}{active ? ' · 1' : ''}
                    </span>
                    <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>{dp.desc}</span>
                  </span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)' }}>
                    {active ? 'Select' : '+ Add'}
                  </span>
                </button>
              );
            })}
            {matchingApparatusKinds.map((kind) => {
              const tpl = VESSEL_TEMPLATES[kind];
              const count = apparatusCounts[kind] ?? 0;
              return (
                <button key={`search-${kind}`} onClick={() => addApparatus(kind)} style={itemBtn}>
                  <span style={{ fontSize: '1.25rem', width: 30, textAlign: 'center' }}>{APPARATUS_ICON[kind]}</span>
                  <span style={{ flex: 1, textAlign: 'left' }}>
                    <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700 }}>
                      {tpl.name}
                      {count > 0 ? ` · ${count}` : ''}
                    </span>
                    <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>{tpl.description}</span>
                  </span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)' }}>+ Add</span>
                </button>
              );
            })}
            {filteredChemicals.length > 0 && (
              <div style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.06em', textTransform: 'uppercase', marginTop: 4 }}>
                Chemicals
              </div>
            )}
            {filteredChemicals.map((c) => chemicalRow(c, onBench.has(c.id)))}
            {totalResultCount === 0 && (
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                No chemical or apparatus matches “{query.trim()}”. Try another name or formula.
              </div>
            )}
          </div>
        ) : tab === 'apparatus' ? (
          <div style={{ overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
              Click to add apparatus to the bench. Drag it to move. The ring shows where it will land. Switch the burner gas
              ON, then light it with the lighter.
            </div>
            <button onClick={addBurner} style={itemBtn}>
              <span style={{ fontSize: '1.25rem', width: 30, textAlign: 'center' }}>🔥</span>
              <span style={{ flex: 1, textAlign: 'left' }}>
                <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700 }}>
                  Bunsen Burner{snapshot?.hasBurner ? ' · 1' : ''}
                </span>
                <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>Tripod burner · gas switch · flame control</span>
              </span>
              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)' }}>
                {snapshot?.hasBurner ? 'Select' : '+ Add'}
              </span>
            </button>
            <button onClick={addLighter} style={itemBtn}>
              <span style={{ fontSize: '1.25rem', width: 30, textAlign: 'center' }}>🪔</span>
              <span style={{ flex: 1, textAlign: 'left' }}>
                <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700 }}>
                  Gas Lighter{snapshot?.lighter ? ' · 1' : ''}
                </span>
                <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>Lights the burner and warms samples</span>
              </span>
              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)' }}>
                {snapshot?.lighter ? 'Select' : '+ Add'}
              </span>
            </button>
            <button onClick={addBalance} style={itemBtn}>
              <span style={{ fontSize: '1.25rem', width: 30, textAlign: 'center' }}>⚖️</span>
              <span style={{ flex: 1, textAlign: 'left' }}>
                <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700 }}>
                  Digital Balance{snapshot?.balance ? ' · 1' : ''}
                </span>
                <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>Weighs vessels and bottles (±0.01 g)</span>
              </span>
              <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)' }}>
                {snapshot?.balance ? 'Select' : '+ Add'}
              </span>
            </button>
            {digitalProbeMeta.map((dp) => {
              const active = snapshot?.probes?.some((p) => p.kind === dp.kind);
              return (
                <button key={dp.kind} onClick={() => addProbeMeter(dp.kind)} style={itemBtn}>
                  <span style={{ fontSize: '1.25rem', width: 30, textAlign: 'center' }}>{dp.icon}</span>
                  <span style={{ flex: 1, textAlign: 'left' }}>
                    <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700 }}>
                      {dp.name}{active ? ' · 1' : ''}
                    </span>
                    <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>{dp.desc}</span>
                  </span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)' }}>
                    {active ? 'Select' : '+ Add'}
                  </span>
                </button>
              );
            })}
            {APPARATUS_ORDER.map((kind) => {
              const tpl = VESSEL_TEMPLATES[kind];
              const count = apparatusCounts[kind] ?? 0;
              return (
                <button key={kind} onClick={() => addApparatus(kind)} style={itemBtn}>
                  <span style={{ fontSize: '1.25rem', width: 30, textAlign: 'center' }}>{APPARATUS_ICON[kind]}</span>
                  <span style={{ flex: 1, textAlign: 'left' }}>
                    <span style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700 }}>
                      {tpl.name}
                      {count > 0 ? ` · ${count}` : ''}
                    </span>
                    <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>{tpl.description}</span>
                  </span>
                  <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)' }}>+ Add</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', flex: 1, minHeight: 0 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 4,
                padding: '8px 10px',
                borderBottom: '1px solid var(--border)',
              }}
            >
              {(['All', ...CHEMICAL_CATEGORIES] as const).map((c) => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  style={{ ...chipBtn, ...(category === c ? chipActive : {}) }}
                >
                  {c}
                </button>
              ))}
            </div>
            <div style={{ overflowY: 'auto', padding: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                All chemicals are arranged on the side Reagent Tables—walk over with WASD to pick them up, or click a
                chemical below to bring it to your bench.
              </div>
              {filteredChemicals.map((c) => {
                const on = onBench.has(c.id);
                return (
                  <button
                    key={c.id}
                    onClick={() => addChemical(c.id)}
                    style={{
                      ...itemBtn,
                      border: `1px solid ${on ? 'var(--accent)' : 'var(--border)'}`,
                      background: on ? 'var(--accent-subtle)' : 'var(--bg-secondary)',
                    }}
                  >
                    <span
                      style={{
                        width: 18,
                        height: 18,
                        borderRadius: '50%',
                        background: c.color,
                        border: '1px solid var(--border-hover)',
                        flexShrink: 0,
                      }}
                    />
                    <span style={{ flex: 1, textAlign: 'left' }}>
                      <span style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700 }}>{c.name}</span>
                      <span style={{ display: 'block', fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                        {c.formula} · {c.appearance ?? (c.state === 'liquid' ? 'solution' : 'solid')}
                      </span>
                    </span>
                    <span style={{ fontSize: '0.62rem', fontWeight: 800, color: 'var(--accent)' }}>
                      {on ? 'Bring' : '+ Add'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
      )}

      {/* Right panel (toggleable via eye button) */}
      {showRightPanel ? (
      <div
        style={{
          ...panelStyle,
          right: 12,
          top: 68,
          width: 286,
          maxHeight: 'calc(100% - 80px)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}
      >
        <button
          onClick={() => setShowRightPanel(false)}
          title="Hide manual & inspector"
          aria-label="Hide manual & inspector"
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 28,
            height: 28,
            borderRadius: 8,
            border: '1px solid var(--border)',
            background: 'var(--bg-secondary)',
            color: 'var(--text-secondary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.88rem',
            cursor: 'pointer',
            zIndex: 4,
          }}
        >
          👁️
        </button>
        <div style={{ overflowY: 'auto', padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {selectedVessel ? (
            <>
              <div>
                <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Selected vessel
                </div>
                <div style={{ fontSize: '1.02rem', fontWeight: 800, marginTop: 2 }}>{selectedVessel.name}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  {selectedVessel.capacityMl} mL · {selectedVessel.kind === 'flask' ? 'conical flask' : selectedVessel.kind}
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                <Stat label="Liquid" value={`${selectedVessel.volumeMl.toFixed(1)} mL`} />
                <Stat label="Solids" value={`${selectedVessel.solidsG.toFixed(1)} g`} />
                <Stat label="Mass" value={`${selectedVessel.massG.toFixed(2)} g`} />
                <Stat label="Temperature" value={`${selectedVessel.temperature} °C`} />
                <Stat label="pH" value={selectedVessel.pH.toFixed(1)} />
                <Stat
                  label="State"
                  value={
                    selectedVessel.boiling
                      ? `Boiling · ${Math.round(selectedVessel.heatPower * 100)}%`
                      : selectedVessel.heatOn
                      ? `Heating · ${Math.round(selectedVessel.heatPower * 100)}%`
                      : selectedVessel.onBurner
                        ? 'On tripod'
                        : selectedVessel.empty
                          ? 'Empty'
                          : 'Ready'
                  }
                />
              </div>
              {selectedVessel.contents.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: '0.66rem',
                      fontWeight: 800,
                      color: 'var(--text-muted)',
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      marginBottom: 4,
                    }}
                  >
                    Contents
                  </div>
                  {selectedVessel.contents.map((c) => (
                    <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.72rem', padding: '2px 0' }}>
                      <span
                        style={{
                          width: 10,
                          height: 10,
                          borderRadius: '50%',
                          background: c.color,
                          border: '1px solid var(--border-hover)',
                        }}
                      />
                      <span style={{ flex: 1 }}>{c.name}</span>
                      <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                        {c.amount.toFixed(1)} {c.unit}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {(selectedVessel.precipitate || selectedVessel.gas || selectedVessel.flame !== 'none' || selectedVessel.boiling) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                  {selectedVessel.precipitate && <Badge color="#b45309">Precipitate: {selectedVessel.precipitate}</Badge>}
                  {selectedVessel.gas && <Badge color="#4d7f0b">Gas: {selectedVessel.gas}</Badge>}
                  {selectedVessel.boiling && (
                    <Badge color="#0891b2">Boiling: {selectedVessel.boilingLiquid ?? 'liquid'}</Badge>
                  )}
                  {selectedVessel.flame !== 'none' && (
                    <Badge color={selectedVessel.flameColor ?? '#f97316'}>Flame: {selectedVessel.flame}</Badge>
                  )}
                </div>
              )}
              <div style={{ fontSize: '0.68rem', color: selectedVessel.heatOn ? 'var(--accent-amber)' : 'var(--text-muted)', lineHeight: 1.45 }}>
                {selectedVessel.heatOn
                  ? `Heating on the Bunsen burner at ${Math.round(selectedVessel.heatPower * 100)}% flame (up to about ${Math.round(maxHeatTemp(selectedVessel.heatPower))} °C).`
                  : selectedVessel.onBurner
                    ? 'On the tripod. Switch the burner gas ON and light it with the gas lighter.'
                    : 'Drag this vessel onto the burner tripod to heat it. Drag it over another vessel and hold right-click or Space to pour.'}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={stir} style={actionBtn}>
                  Stir
                </button>
                <button onClick={empty} style={actionBtn}>
                  Empty
                </button>
                <button
                  onClick={removeSelected}
                  style={{ ...actionBtn, color: 'var(--accent-red)', border: '1px solid color-mix(in srgb, var(--accent-red) 45%, transparent)' }}
                >
                  Put away
                </button>
              </div>
            </>
          ) : selectedBottle ? (
            <>
              <div>
                <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Selected chemical
                </div>
                <div style={{ fontSize: '1.02rem', fontWeight: 800, marginTop: 2 }}>{selectedBottle.name}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--accent)' }}>
                  {selectedBottle.formula} · {selectedBottle.appearance}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 6 }}>
                  <Badge color="#6b7280">Density {selectedBottle.density.toFixed(2)} g/cm³</Badge>
                  {selectedBottle.boilingPoint !== null && (
                    <Badge color="#0891b2">Boils at {selectedBottle.boilingPoint} °C</Badge>
                  )}
                  {selectedBottle.meltingPoint !== null && (
                    <Badge color="#0891b2">Melts at {selectedBottle.meltingPoint} °C</Badge>
                  )}
                  {selectedBottle.volatility !== null && selectedBottle.state === 'liquid' && (
                    <Badge color="#7c3aed">Evaporation ×{selectedBottle.volatility}</Badge>
                  )}
                </div>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                  <span>Stock</span>
                  <span style={{ fontWeight: 800, color: 'var(--text-primary)' }}>
                    {selectedBottle.stock.toFixed(1)} / {selectedBottle.capacity} {selectedBottle.unit}
                  </span>
                </div>
                <div style={{ height: 8, borderRadius: 999, background: 'var(--border)', overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.max(0, Math.min(100, (selectedBottle.stock / selectedBottle.capacity) * 100))}%`,
                      background: 'var(--accent)',
                    }}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <Badge color={selectedBottle.capOpen ? 'var(--accent-green)' : 'var(--text-muted)'}>
                  Cap {selectedBottle.capOpen ? 'open' : 'closed'}
                </Badge>
                {selectedBottle.hazard && <Badge color="#dc2626">{selectedBottle.hazard}</Badge>}
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                Hold the bottle, press <b style={{ color: 'var(--text-primary)' }}>E</b> to open the cap, then hold{' '}
                <b style={{ color: 'var(--text-primary)' }}>right-click</b> or <b style={{ color: 'var(--text-primary)' }}>Space</b> over a vessel
                to pour.
              </div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                <button onClick={toggleCap} style={actionBtn}>
                  {selectedBottle.capOpen ? 'Close cap (E)' : 'Open cap (E)'}
                </button>
                <button onClick={refill} style={actionBtn}>
                  Refill
                </button>
                <button
                  onClick={removeSelected}
                  style={{ ...actionBtn, color: 'var(--accent-red)', border: '1px solid color-mix(in srgb, var(--accent-red) 45%, transparent)' }}
                >
                  Put away
                </button>
              </div>
            </>
          ) : selectedBurner ? (
            <>
              <div>
                <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Selected apparatus
                </div>
                <div style={{ fontSize: '1.02rem', fontWeight: 800, marginTop: 2 }}>Bunsen Burner</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Tripod burner · gas switch · flame control</div>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                <Badge color={selectedBurner.gasOn ? 'var(--accent-green)' : 'var(--text-muted)'}>Gas {selectedBurner.gasOn ? 'ON' : 'OFF'}</Badge>
                <Badge color={selectedBurner.lit ? '#c2410c' : 'var(--text-muted)'}>
                  {selectedBurner.lit ? 'Flame lit' : 'Not lit'}
                </Badge>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '8px 10px',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--text-primary)' }}>Gas ON / OFF</div>
                  <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                    {selectedBurner.gasOn ? 'Gas is flowing' : 'Gas is closed'}
                  </div>
                </div>
                <button
                  role="switch"
                  aria-checked={selectedBurner.gasOn}
                  aria-label="Burner gas switch"
                  title="Turn the burner gas on or off"
                  onClick={toggleBurnerGas}
                  style={{
                    position: 'relative',
                    width: 58,
                    height: 28,
                    borderRadius: 999,
                    border: `1px solid ${selectedBurner.gasOn ? 'var(--accent-green)' : 'var(--border-hover)'}`,
                    background: selectedBurner.gasOn ? 'var(--accent-green)' : 'var(--bg-inset)',
                    cursor: 'pointer',
                    flexShrink: 0,
                    padding: 0,
                  }}
                >
                  <span
                    style={{
                      position: 'absolute',
                      top: 3,
                      left: selectedBurner.gasOn ? 33 : 3,
                      width: 20,
                      height: 20,
                      borderRadius: '50%',
                      background: selectedBurner.gasOn ? '#ffffff' : 'var(--text-muted)',
                      transition: 'left 0.15s ease',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.25)',
                    }}
                  />
                  <span
                    style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: selectedBurner.gasOn ? 'flex-start' : 'flex-end',
                      padding: '0 8px',
                      fontSize: '0.58rem',
                      fontWeight: 800,
                      color: selectedBurner.gasOn ? '#ffffff' : 'var(--text-secondary)',
                      pointerEvents: 'none',
                    }}
                  >
                    {selectedBurner.gasOn ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-secondary)', marginBottom: 4 }}>
                  <span>Flame control</span>
                  <span style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{Math.round(selectedBurner.power * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={5}
                  value={Math.round(selectedBurner.power * 100)}
                  aria-label="Flame control"
                  onChange={(e) => setBurnerPower(Number(e.target.value) / 100)}
                  style={{ width: '100%', accentColor: 'var(--accent)', cursor: 'pointer' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.58rem', color: 'var(--text-muted)' }}>
                  <span>Low</span>
                  <span>High</span>
                </div>
                <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 4 }}>
                  Max temperature at this setting: about {Math.round(maxHeatTemp(selectedBurner.power))} °C
                </div>
              </div>
              <div style={{ fontSize: '0.68rem', color: selectedBurner.lit ? 'var(--accent-amber)' : 'var(--text-muted)', lineHeight: 1.45 }}>
                {!selectedBurner.gasOn
                  ? 'Switch the gas ON, then light the burner with the gas lighter.'
                  : selectedBurner.lit
                    ? 'Burning. Drag a vessel onto the tripod to heat it. Slide the flame control to change the heat.'
                    : 'Gas is ON. Pick up the gas lighter and hold right-click or Space over the burner to light it.'}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={removeSelected}
                  style={{ ...actionBtn, color: 'var(--accent-red)', border: '1px solid color-mix(in srgb, var(--accent-red) 45%, transparent)' }}
                >
                  Put away
                </button>
              </div>
            </>
          ) : selectedLighter ? (
            <>
              <div>
                <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Selected apparatus
                </div>
                <div style={{ fontSize: '1.02rem', fontWeight: 800, marginTop: 2 }}>Gas Lighter</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Long-reach lab gas lighter</div>
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                Pick up the lighter and hold it near the burner with the gas ON. Hold{' '}
                <b style={{ color: 'var(--text-primary)' }}>right-click</b> or <b style={{ color: 'var(--text-primary)' }}>Space</b> to make a flame and
                light the burner. You can also hold it under a vessel to warm it.
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={removeSelected}
                  style={{ ...actionBtn, color: 'var(--accent-red)', border: '1px solid color-mix(in srgb, var(--accent-red) 45%, transparent)' }}
                >
                  Put away
                </button>
              </div>
            </>
          ) : selectedBalance ? (
            <>
              <div>
                <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Selected apparatus
                </div>
                <div style={{ fontSize: '1.02rem', fontWeight: 800, marginTop: 2 }}>Digital Balance</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Precision balance · ±0.01 g</div>
              </div>
              <div
                style={{
                  background: 'var(--bg-inset)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  textAlign: 'right',
                }}
              >
                <div style={{ fontFamily: 'Consolas, monospace', fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-green)', letterSpacing: '0.02em' }}>
                  {selectedBalance.readingG.toFixed(2)} g
                </div>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', textAlign: 'left' }}>
                  {selectedBalance.objectName ? `Weighing: ${selectedBalance.objectName}` : 'Pan is empty'}
                </div>
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                Drag a vessel or a bottle onto the balance pan. The reading shows the mass of its contents. Drag it off or
                pick it up to weigh something else.
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={removeSelected}
                  style={{ ...actionBtn, color: 'var(--accent-red)', border: '1px solid color-mix(in srgb, var(--accent-red) 45%, transparent)' }}
                >
                  Put away
                </button>
              </div>
            </>
          ) : selectedProbe ? (
            <>
              <div>
                <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  Digital lab instrument
                </div>
                <div style={{ fontSize: '1.02rem', fontWeight: 800, marginTop: 2 }}>{selectedProbe.name}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                  {selectedProbe.kind === 'phmeter'
                    ? 'Glass electrode · 0.00–14.00 pH'
                    : selectedProbe.kind === 'thermometer'
                      ? 'Stainless stem sensor · °C / K'
                      : 'Platinum cell · mS/cm conductivity'}
                </div>
              </div>
              <div
                style={{
                  background: 'var(--bg-inset)',
                  border: '1px solid var(--border)',
                  borderRadius: 10,
                  padding: '10px 12px',
                  textAlign: 'right',
                }}
              >
                <div
                  style={{
                    fontFamily: 'Consolas, monospace',
                    fontSize: '1.45rem',
                    fontWeight: 800,
                    color: 'var(--text-primary)',
                    letterSpacing: '0.02em',
                  }}
                >
                  {selectedProbe.readout}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.64rem', color: 'var(--accent)', marginTop: 2 }}>
                  <span>{selectedProbe.targetVesselName ? `Sample: ${selectedProbe.targetVesselName}` : 'No vessel nearby'}</span>
                  <span style={{ fontWeight: 800 }}>{selectedProbe.statusLabel}</span>
                </div>
              </div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', lineHeight: 1.45 }}>
                Drag this digital device over or beside any beaker, flask, or test tube—the live LCD screen updates automatically as reactions happen.
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={removeSelected}
                  style={{ ...actionBtn, color: 'var(--accent-red)', border: '1px solid color-mix(in srgb, var(--accent-red) 45%, transparent)' }}
                >
                  Put away
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--accent)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                How to use the sandbox
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                <b style={{ color: 'var(--text-primary)' }}>1.</b> Walk around the laboratory with <b style={{ color: 'var(--text-primary)' }}>WASD</b>{' '}
                (or Arrow keys; hold <b style={{ color: 'var(--text-primary)' }}>Shift</b> to move faster) and drag empty space to look.
                <br />
                <b style={{ color: 'var(--text-primary)' }}>2.</b> Pick up chemicals from the side Reagent Tables (or add from the left
                panel) and carry them while walking to any experiment table.
                <br />
                <b style={{ color: 'var(--text-primary)' }}>3.</b> Hold a bottle, press <b style={{ color: 'var(--text-primary)' }}>E</b> to open the cap.
                <br />
                <b style={{ color: 'var(--text-primary)' }}>4.</b> Hold it over a vessel and hold{' '}
                <b style={{ color: 'var(--text-primary)' }}>right-click</b> or <b style={{ color: 'var(--text-primary)' }}>Space</b> to pour.
                <br />
                <b style={{ color: 'var(--text-primary)' }}>5.</b> Select the burner, switch the gas{' '}
                <b style={{ color: 'var(--text-primary)' }}>ON</b>, then hold the lighter over it and hold right-click or Space to light it.
                <br />
                <b style={{ color: 'var(--text-primary)' }}>6.</b> Drag a vessel onto the tripod to heat it, or onto the balance pan to weigh it.
                <br />
                <b style={{ color: 'var(--text-primary)' }}>7.</b> Click the <b style={{ color: 'var(--text-primary)' }}>LIGHTS</b> switch on the
                physical switchboard (right corner of the Main Desk) to turn lab lights ON/OFF.
                <br />
                <b style={{ color: 'var(--text-primary)' }}>8.</b> Use the mouse wheel to zoom, and press <b style={{ color: 'var(--text-primary)' }}>R</b>{' '}
                to reset your view.
              </div>
            </>
          )}
        </div>

        {/* Reaction log */}
        <div
          style={{
            borderTop: '1px solid var(--border)',
            padding: '10px 14px',
            maxHeight: 190,
            overflowY: 'auto',
            background: 'var(--bg-secondary)',
          }}
        >
          <div
            style={{
              fontSize: '0.62rem',
              fontWeight: 800,
              color: 'var(--text-muted)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              marginBottom: 6,
            }}
          >
            Reaction log
          </div>
          {snapshot && snapshot.log.length > 0 ? (
            snapshot.log
              .slice()
              .reverse()
              .map((entry) => (
                <div
                  key={entry.id}
                  style={{
                    display: 'flex',
                    gap: 6,
                    fontSize: '0.68rem',
                    lineHeight: 1.4,
                    padding: '3px 0',
                    color: 'var(--text-secondary)',
                    borderLeft: `3px solid ${borderFor(entry.kind)}`,
                    paddingLeft: 7,
                    marginBottom: 3,
                  }}
                >
                  <span>{iconFor(entry.kind)}</span>
                  <span>{entry.text}</span>
                </div>
              ))
          ) : (
            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>No reactions yet. Add chemicals and start mixing.</div>
          )}
        </div>
      </div>
      ) : (
        <button
          onClick={() => setShowRightPanel(true)}
          title="Show manual & inspector"
          aria-label="Show manual & inspector"
          style={{
            position: 'absolute',
            top: 68,
            right: 12,
            height: 36,
            padding: '0 12px',
            borderRadius: 12,
            border: '1px solid var(--border)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.78rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: 'var(--shadow-md)',
            zIndex: 25,
          }}
        >
          <span>👁️</span>
          <span>Show Manual</span>
        </button>
      )}

      {/* Pour gauge */}
      {snapshot?.pourTarget && <PourGauge target={snapshot.pourTarget} leftOffset={showApparatusBar ? 324 : 16} />}

      {/* Whiteboard Marker Toolbar (appears when touching/drawing on whiteboard or clicking Whiteboard) */}
      {boardBarOpen && (
        <div
          style={{
            position: 'absolute',
            bottom: 54,
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '7px 12px',
            zIndex: 35,
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <span style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent)', marginRight: 2 }}>
            ✏️ Whiteboard:
          </span>
          {[
            { label: 'Black', hex: '#111827' },
            { label: 'Blue', hex: '#1d4ed8' },
            { label: 'Red', hex: '#dc2626' },
            { label: 'Green', hex: '#15803d' },
          ].map((m) => {
            const active = !boardEraser && boardColor === m.hex;
            return (
              <button
                key={m.hex}
                onClick={() => {
                  setBoardEraser(false);
                  setBoardColor(m.hex);
                }}
                title={`${m.label} marker`}
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  background: m.hex,
                  border: active ? '2.5px solid var(--accent)' : '2px solid var(--border-hover)',
                  cursor: 'pointer',
                  boxShadow: active ? '0 0 0 2px var(--accent-subtle)' : 'none',
                }}
              />
            );
          })}
          <button
            onClick={() => setBoardEraser((prev) => !prev)}
            style={{
              ...topBtn,
              height: 26,
              padding: '0 9px',
              fontSize: '0.66rem',
              background: boardEraser ? 'var(--accent-subtle)' : 'var(--bg-secondary)',
              border: `1px solid ${boardEraser ? 'var(--accent)' : 'var(--border)'}`,
            }}
          >
            🧽 Eraser
          </button>
          <button
            onClick={clearWhiteboard}
            style={{
              ...topBtn,
              height: 26,
              padding: '0 9px',
              fontSize: '0.66rem',
              color: 'var(--accent-red)',
              border: '1px solid color-mix(in srgb, var(--accent-red) 45%, transparent)',
            }}
          >
            Clear
          </button>
          <button
            onClick={() => {
              setBoardBarOpen(false);
              resetView();
            }}
            style={{
              ...topBtn,
              height: 26,
              padding: '0 9px',
              fontSize: '0.66rem',
              color: 'var(--text-secondary)',
            }}
          >
            Done
          </button>
        </div>
      )}

      {/* Bottom hint */}
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 999,
          padding: '7px 16px',
          fontSize: '0.68rem',
          color: 'var(--text-secondary)',
          zIndex: 24,
          pointerEvents: 'none',
          whiteSpace: 'nowrap',
          boxShadow: 'var(--shadow-sm)',
        }}
      >
        WASD / Arrows to walk · Touch/drag Whiteboard to write · Click LIGHTS on the desk switchboard · Drag items to move · E cap · Space/Right-click pour
      </div>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: 'absolute',
            top: 70,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderLeft: `4px solid ${borderFor(toast.kind)}`,
            borderRadius: 'var(--radius-md)',
            padding: '10px 16px',
            zIndex: 60,
            maxWidth: 520,
            fontSize: '0.8rem',
            color: 'var(--text-primary)',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          {toast.text}
        </div>
      )}

      {/* Explosion flash */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 40,
          background:
            'radial-gradient(circle at 50% 55%, rgba(255,214,120,0.55), rgba(255,120,40,0.18) 45%, transparent 75%)',
          opacity: flash,
          transition: 'opacity 0.4s ease',
        }}
      />

      {/* 3D Periodic Table Hover Tooltip */}
      {hoveredElementNum !== null && selectedElementNum === null && PERIODIC_ELEMENT_MAP[hoveredElementNum] && (() => {
        const el = PERIODIC_ELEMENT_MAP[hoveredElementNum];
        return (
          <div
            style={{
              position: 'absolute',
              bottom: 52,
              left: '50%',
              transform: 'translateX(-50%)',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '7px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              fontSize: '0.76rem',
              color: 'var(--text-primary)',
              pointerEvents: 'none',
              zIndex: 34,
              boxShadow: 'var(--shadow-md)',
            }}
          >
            <span style={{ fontWeight: 900, color: 'var(--accent)' }}>#{el.number} {el.symbol}</span>
            <span style={{ fontWeight: 700 }}>{el.name}</span>
            <span style={{ color: 'var(--text-muted)' }}>· {el.phase}</span>
            {el.flameTest && (
              <span style={{ color: el.flameTest.hex, fontWeight: 700 }}>· 🔥 {el.flameTest.label}</span>
            )}
            <span style={{ color: 'var(--accent)', fontWeight: 700 }}>· Click to inspect</span>
          </div>
        );
      })()}

      {/* 3D Periodic Table Specimen Inspector Modal */}
      {selectedElementNum !== null && PERIODIC_ELEMENT_MAP[selectedElementNum] && (
        <PeriodicElementInspector
          element={PERIODIC_ELEMENT_MAP[selectedElementNum]}
          onClose={() => setSelectedElementNum(null)}
          onSelectElement={(num) => setSelectedElementNum(num)}
          onAddToBench={(chemId, elName) => {
            addChemical(chemId);
            showToast(`Added ${elName} (${chemId}) specimen reagent to your active bench!`);
          }}
        />
      )}

      {/* Loading overlay */}
      {loading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'var(--bg-primary)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            zIndex: 100,
          }}
        >
          <div
            style={{
              width: 42,
              height: 42,
              borderRadius: '50%',
              border: '4px solid var(--border)',
              borderTopColor: 'var(--accent)',
              animation: 'spin 1s linear infinite',
            }}
          />
          <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>Building the laboratory…</div>
          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Loading apparatus, posters and lighting</div>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      )}
    </div>
  );
}
