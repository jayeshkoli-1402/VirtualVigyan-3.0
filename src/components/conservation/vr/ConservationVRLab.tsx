/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — 3D VR Laboratory (Manual Interaction)
 * ═══════════════════════════════════════════════════════════════════
 *  The student performs every practical step by hand:
 *  - Drag apparatus to pick it up, move it and drop it on the bench,
 *    into the flask or onto the digital balance.
 *  - Open / close reagent bottle caps, tilt and pour any amount.
 *  - Desktop: drag empty space to look around, right-drag or Space
 *    to tilt & pour, E to open/close the cap.
 *  - Cardboard: gaze to aim, dwell 1 s to pick up / put down, tap to pour.
 *  - WebXR: trigger to pick up / place, grip (squeeze) to tilt & pour.
 * ═══════════════════════════════════════════════════════════════════
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ConservationScene3D,
  type CameraPreset,
  type VRObjectId,
  type VRSceneSnapshot,
} from './ConservationScene3D';
import { CardboardStereoManager } from './CardboardStereoManager';
import { WebXRControllerManager } from './WebXRControllerManager';
import { labAudio } from './LabAudio';
import { useAuth } from '../../../auth/AuthContext';

interface ConservationVRLabProps {
  onBackToLab: () => void;
}

type VRMode = 'desktop' | 'cardboard' | 'webxr';
type DragMode = 'none' | 'look' | 'carry';

const CARRY_PLANE = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.12);
const SCREEN_CENTER = new THREE.Vector2(0, 0);

const DEFAULT_SNAPSHOT: VRSceneSnapshot = {
  holding: null,
  tilting: false,
  capOpen: false,
  sealed: false,
  mixed: false,
  tubeInFlask: false,
  mass1: null,
  mass2: null,
  balanceReading: 0,
  flaskVolume: 10,
  tubeVolume: 0,
  bacl2Volume: 45,
  na2so4Volume: 45,
  bacl2CapOpen: false,
  na2so4CapOpen: false,
  stepTitle: 'Step 1 · Fill the ignition tube',
  instruction: 'Pick up the BaCl₂ bottle and drag it over the ignition tube. Open the cap (E), then hold right-click or Space to pour about 5 mL.',
  equation: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
  doneCount: 0,
  totalSteps: 6,
  percent: 0,
  complete: false,
};

const ConservationVRLab: React.FC<ConservationVRLabProps> = ({ onBackToLab }) => {
  const { user } = useAuth();

  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const scene3DRef = useRef<ConservationScene3D | null>(null);
  const cardboardRef = useRef<CardboardStereoManager | null>(null);
  const webxrRef = useRef<WebXRControllerManager | null>(null);

  // Mode is kept in a ref so changing it NEVER rebuilds the renderer or scene.
  const vrModeRef = useRef<VRMode>('desktop');
  const phoneGyroRef = useRef(false);
  const dragModeRef = useRef<DragMode>('none');
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const raycasterRef = useRef(new THREE.Raycaster());
  const ndcRef = useRef(new THREE.Vector2());
  const toastTimerRef = useRef<number | null>(null);

  const [vrMode, setVrMode] = useState<VRMode>('desktop');
  const [phoneGyroActive, setPhoneGyroActive] = useState(false);
  const [isXRSupported, setIsXRSupported] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameraMode, setCameraMode] = useState<CameraPreset>('firstPerson');
  const [zoomPct, setZoomPct] = useState(100);
  const [snapshot, setSnapshot] = useState<VRSceneSnapshot>(DEFAULT_SNAPSHOT);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [isSceneLoading, setIsSceneLoading] = useState(true);
  const [controlDevice, setControlDevice] = useState<'desktop' | 'webxr' | 'cardboard'>('desktop');
  const [controlsCollapsed, setControlsCollapsed] = useState(false);

  const showToast = useCallback((msg: string) => {
    setStatusToast(msg);
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setStatusToast(null), 3600);
  }, []);

  useEffect(() => {
    labAudio.enabled = soundEnabled;
  }, [soundEnabled]);

  // ── One-time renderer / scene / interaction setup (deferred 1 frame so loading screen paints immediately) ──
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if ('xr' in navigator) {
      navigator.xr
        ?.isSessionSupported('immersive-vr')
        .then((supported) => setIsXRSupported(supported))
        .catch(() => setIsXRSupported(false));
    }

    let disposed = false;
    let cleanupScene: (() => void) | null = null;

    const initTimer = window.setTimeout(() => {
      if (disposed) return;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 0.96;
      renderer.xr.enabled = true;
      rendererRef.current = renderer;

      const canvas = renderer.domElement;
      canvas.style.position = 'absolute';
      canvas.style.inset = '0';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.style.display = 'block';
      canvas.style.outline = 'none';
      canvas.style.touchAction = 'none';
      container.appendChild(canvas);

      const scene3D = new ConservationScene3D();
      scene3D.initEnvironment(renderer);
      scene3DRef.current = scene3D;

      scene3D.onStateChange = (snap) => setSnapshot(snap);
      scene3D.onMessage = (msg) => showToast(msg);

      const cardboard = new CardboardStereoManager(renderer, scene3D.scene, scene3D.camera);
      cardboardRef.current = cardboard;

      const webxr = new WebXRControllerManager(renderer, scene3D.scene);
      webxrRef.current = webxr;

    // WebXR: trigger = pick up / put down, squeeze = tilt & pour
    webxr.onSelectStart((ray) => {
      const hudHits = ray.intersectObject(scene3D.hud.mesh);
      if (hudHits.length > 0 && hudHits[0].uv && scene3D.hud.checkClick(hudHits[0].uv)) return;
      if (scene3D.isHolding()) {
        scene3D.tiltHeld(false);
        scene3D.dropHeld();
        return;
      }
      const hits = ray.intersectObjects(scene3D.getGrabbables(), true);
      for (const hit of hits) {
        const id = hit.object.userData.vrId as VRObjectId | undefined;
        if (id && scene3D.pickUp(id)) break;
      }
    });
    webxr.onSelectEnd(() => {});
    webxr.onSqueezeStart(() => scene3D.tiltHeld(true));
    webxr.onSqueezeEnd(() => scene3D.tiltHeld(false));

    scene3D.emitNow();

    const gazeRaycaster = new THREE.Raycaster();
    let gazeDwell = 0;
    let gazeTargetKey = '';
    const clock = new THREE.Clock();
    let running = true;

    const animate = () => {
      if (!running) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const mode = vrModeRef.current;

      if (renderer.xr.isPresenting) {
        cardboard.reticleMesh.visible = false;
        webxr.pollGamepad(
          delta,
          () => scene3D.toggleCap(),
          (dx, dy) => scene3D.orbitUserLook(dx, dy)
        );
        if (scene3D.isHolding()) {
          const controller = webxr.controller1;
          controller.updateWorldMatrix(true, false);
          const p = new THREE.Vector3(0, 0, -0.42).applyMatrix4(controller.matrixWorld);
          scene3D.moveHeldTo(p);
        }
      } else if (mode === 'cardboard' && scene3D.isHolding()) {
        // In Cardboard mode the held item floats below the gaze and follows the head.
        scene3D.camera.updateMatrixWorld(true);
        const p = scene3D.camera.localToWorld(new THREE.Vector3(0, -0.11, -0.58));
        scene3D.moveHeldTo(p);
      }

      scene3D.update(delta);

      if (renderer.xr.isPresenting) {
        renderer.render(scene3D.scene, scene3D.camera);
        return;
      }

      if (mode === 'cardboard') {
        cardboard.reticleMesh.visible = true;
        cardboard.updateOrientation();
        gazeRaycaster.setFromCamera(SCREEN_CENTER, scene3D.camera);
        const hudHits = gazeRaycaster.intersectObject(scene3D.hud.mesh);
        const holdingNow = scene3D.isHolding();
        let targetKey = '';
        let hover = false;
        let hoveredId: VRObjectId | undefined;

        if (hudHits.length > 0) {
          targetKey = 'hud';
          hover = true;
        } else if (holdingNow) {
          targetKey = 'drop';
          hover = true;
        } else {
          const objHits = gazeRaycaster.intersectObjects(scene3D.getGrabbables(), true);
          hoveredId = objHits.length > 0 ? (objHits[0].object.userData.vrId as VRObjectId | undefined) : undefined;
          if (hoveredId) {
            targetKey = `obj:${hoveredId}`;
            hover = true;
          }
        }

        if (targetKey && targetKey === gazeTargetKey) {
          gazeDwell += delta;
        } else if (targetKey) {
          gazeTargetKey = targetKey;
          gazeDwell = 0;
        } else {
          gazeTargetKey = '';
          gazeDwell = Math.max(0, gazeDwell - delta * 2);
        }

        const progress = Math.min(gazeDwell / 1.1, 1);
        cardboard.drawReticle(progress, hover);

        if (progress >= 1) {
          gazeDwell = 0;
          gazeTargetKey = '';
          if (hudHits.length > 0 && hudHits[0].uv) {
            scene3D.hud.checkClick(hudHits[0].uv);
          } else if (holdingNow) {
            scene3D.tiltHeld(false);
            scene3D.dropHeld();
          } else if (hoveredId) {
            scene3D.pickUp(hoveredId);
          }
        }

        cardboard.renderStereo();
        return;
      }

      if (phoneGyroRef.current) {
        cardboard.updateOrientation();
      }
      // The gaze reticle belongs to Cardboard mode only.
      cardboard.reticleMesh.visible = false;
      renderer.render(scene3D.scene, scene3D.camera);
    };

    renderer.setAnimationLoop(animate);

    const handleResize = () => {
      const s = scene3DRef.current;
      const r = rendererRef.current;
      if (!s || !r) return;
      s.camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      s.camera.updateProjectionMatrix();
      r.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      if (e.code === 'Space') {
        e.preventDefault();
        scene3D.tiltHeld(true);
      } else if (e.code === 'KeyE') {
        scene3D.toggleCap();
      } else if (e.code === 'Equal' || e.code === 'NumpadAdd') {
        e.preventDefault();
        if (scene3D.zoomBy(1.2)) setZoomPct(Math.round(scene3D.getZoom() * 100));
      } else if (e.code === 'Minus' || e.code === 'NumpadSubtract') {
        e.preventDefault();
        if (scene3D.zoomBy(1 / 1.2)) setZoomPct(Math.round(scene3D.getZoom() * 100));
      } else if (e.code === 'Digit0') {
        scene3D.resetZoom();
        setZoomPct(100);
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        scene3D.tiltHeld(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Wheel zoom toward the pointer position (works over any part of the lab).
    const handleWheel = (e: WheelEvent) => {
      if (e.target !== renderer.domElement) return;
      if (vrModeRef.current !== 'desktop') return;
      e.preventDefault();
      const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      const factor = Math.exp(-THREE.MathUtils.clamp(delta, -140, 140) * 0.0014);
      const rect = container.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      if (scene3D.zoomBy(factor, ndc)) {
        setZoomPct(Math.round(scene3D.getZoom() * 100));
      }
    };
      container.addEventListener('wheel', handleWheel, { passive: false });

      // Dismiss loading overlay once scene & first frame are initialized
      requestAnimationFrame(() => {
        if (!disposed) setIsSceneLoading(false);
      });

      cleanupScene = () => {
        running = false;
        renderer.setAnimationLoop(null);
        window.removeEventListener('resize', handleResize);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
        container.removeEventListener('wheel', handleWheel);
        if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
        webxr.dispose();
        cardboard.dispose();
        scene3D.dispose();
        renderer.dispose();
        if (canvas.parentElement === container) {
          container.removeChild(canvas);
        }
      };
    }, 45);

    return () => {
      disposed = true;
      window.clearTimeout(initTimer);
      cleanupScene?.();
    };
  }, [showToast]);

  // ── Pointer helpers ────────────────────────────────────────────────
  const setNdcFromClient = (clientX: number, clientY: number): void => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    ndcRef.current.set(
      ((clientX - rect.left) / rect.width) * 2 - 1,
      -((clientY - rect.top) / rect.height) * 2 + 1
    );
  };

  const moveCarryTarget = (clientX: number, clientY: number): void => {
    const s = scene3DRef.current;
    const r = rendererRef.current;
    if (!s || !r) return;
    setNdcFromClient(clientX, clientY);
    raycasterRef.current.setFromCamera(ndcRef.current, s.camera);
    const point = new THREE.Vector3();
    if (raycasterRef.current.ray.intersectPlane(CARRY_PLANE, point)) {
      s.moveHeldTo(point);
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const s = scene3DRef.current;
    const r = rendererRef.current;
    if (!s || !r) return;
    if (e.target !== r.domElement) return;
    if (vrModeRef.current !== 'desktop') return;

    if (e.button === 2) {
      e.preventDefault();
      if (s.isHolding()) s.tiltHeld(true);
      return;
    }
    if (e.button !== 0) return;

    e.currentTarget.setPointerCapture(e.pointerId);
    setNdcFromClient(e.clientX, e.clientY);
    raycasterRef.current.setFromCamera(ndcRef.current, s.camera);
    const hits = raycasterRef.current.intersectObjects(s.getGrabbables(), true);
    const id = hits.length > 0 ? (hits[0].object.userData.vrId as VRObjectId | undefined) : undefined;

    if (id && s.pickUp(id)) {
      dragModeRef.current = 'carry';
      r.domElement.style.cursor = 'grabbing';
      moveCarryTarget(e.clientX, e.clientY);
      return;
    }

    dragModeRef.current = 'look';
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    r.domElement.style.cursor = 'move';
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const s = scene3DRef.current;
    const r = rendererRef.current;
    if (!s || !r) return;

    if (dragModeRef.current === 'carry') {
      moveCarryTarget(e.clientX, e.clientY);
      return;
    }
    if (dragModeRef.current === 'look') {
      if (phoneGyroRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      s.orbitUserLook(dx, dy);
      return;
    }

    if (e.target !== r.domElement || vrModeRef.current !== 'desktop') return;
    setNdcFromClient(e.clientX, e.clientY);
    raycasterRef.current.setFromCamera(ndcRef.current, s.camera);
    const hits = raycasterRef.current.intersectObjects(s.getGrabbables(), true);
    r.domElement.style.cursor = hits.length > 0 ? 'grab' : 'default';
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    const s = scene3DRef.current;
    const r = rendererRef.current;
    if (!s || !r) return;

    if (e.button === 2) {
      s.tiltHeld(false);
      return;
    }

    if (dragModeRef.current === 'carry') {
      s.tiltHeld(false);
      s.dropHeld();
      dragModeRef.current = 'none';
      r.domElement.style.cursor = 'default';
      return;
    }
    if (dragModeRef.current === 'look') {
      dragModeRef.current = 'none';
      r.domElement.style.cursor = 'default';
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    const s = scene3DRef.current;
    const r = rendererRef.current;
    if (!s || !r) return;
    if (vrModeRef.current !== 'cardboard') return;
    if (e.target !== r.domElement) return;

    if (s.isHolding()) {
      s.toggleTilt();
      return;
    }
    raycasterRef.current.setFromCamera(SCREEN_CENTER, s.camera);
    const hits = raycasterRef.current.intersectObjects(s.getGrabbables(), true);
    for (const hit of hits) {
      const id = hit.object.userData.vrId as VRObjectId | undefined;
      if (id && s.pickUp(id)) break;
    }
  };

  // ── Mode switches (do NOT rebuild the scene) ───────────────────────
  const togglePhoneGyro = async () => {
    if (!cardboardRef.current) return;
    if (phoneGyroRef.current) {
      phoneGyroRef.current = false;
      setPhoneGyroActive(false);
      showToast('Touch / mouse look navigation active.');
    } else {
      const granted = await cardboardRef.current.enableGyro();
      if (granted) {
        phoneGyroRef.current = true;
        setPhoneGyroActive(true);
        showToast('🧭 Phone gyroscope active. Move your phone to look around the lab.');
      }
    }
  };

  const enterPhoneCardboardVR = async () => {
    if (vrModeRef.current === 'cardboard') {
      vrModeRef.current = 'desktop';
      setVrMode('desktop');
      phoneGyroRef.current = false;
      setPhoneGyroActive(false);
      if (rendererRef.current) {
        rendererRef.current.setViewport(0, 0, window.innerWidth, window.innerHeight);
      }
      if (document.fullscreenElement) {
        try {
          await document.exitFullscreen();
        } catch {
          // Optional
        }
      }
      showToast('Returned to Desktop 3D View.');
      return;
    }
    if (!cardboardRef.current) return;
    const granted = await cardboardRef.current.enableGyro();
    if (!granted) {
      showToast('Gyroscope permission was not given. Desktop drag look stays active.');
      return;
    }
    phoneGyroRef.current = true;
    setPhoneGyroActive(true);
    vrModeRef.current = 'cardboard';
    setVrMode('cardboard');
    dragModeRef.current = 'none';
    showToast('📱 Phone VR active. Aim by looking: dwell 1 s to pick up / put down, tap to tilt & pour.');
    try {
      if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Fullscreen optional
    }
  };

  const enterWebXR = async () => {
    const renderer = rendererRef.current;
    if (!renderer) return;
    try {
      const session = await navigator.xr?.requestSession('immersive-vr', {
        optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'],
      });
      if (session) {
        await renderer.xr.setSession(session);
        vrModeRef.current = 'webxr';
        setVrMode('webxr');
        session.addEventListener('end', () => {
          vrModeRef.current = 'desktop';
          setVrMode('desktop');
        });
      }
    } catch (err) {
      console.warn('Could not enter WebXR session', err);
      showToast('WebXR headset not detected. Staying in desktop 3D mode.');
    }
  };

  const applyPreset = (preset: CameraPreset) => {
    scene3DRef.current?.applyCameraPreset(preset);
    setCameraMode(preset);
    setZoomPct(100);
    labAudio.playClick();
  };

  const handleZoomStep = (factor: number) => {
    const s = scene3DRef.current;
    if (!s) return;
    if (s.zoomBy(factor)) {
      setZoomPct(Math.round(s.getZoom() * 100));
      labAudio.playClick();
    }
  };

  const handleZoomReset = () => {
    const s = scene3DRef.current;
    if (!s) return;
    s.resetZoom();
    setZoomPct(100);
    labAudio.playClick();
  };

  const handleReset = () => {
    const s = scene3DRef.current;
    if (!s) return;
    s.resetScene();
    labAudio.playClick();
    setCameraMode('firstPerson');
    setZoomPct(100);
    dragModeRef.current = 'none';
    showToast('Experiment reset to the starting bench.');
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onClick={handleClick}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#c9d4e0',
        touchAction: 'none',
        userSelect: 'none',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* ── 1. TOP HEADER BAR ── */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 58,
          background: 'rgba(15, 23, 42, 0.94)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 16px',
          zIndex: 100,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.25)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0, flex: '1 1 auto' }}>
          <button
            id="btn-vr-menu"
            onClick={(e) => {
              e.stopPropagation();
              setDrawerOpen(!drawerOpen);
              labAudio.playClick();
            }}
            title="Toggle Apparatus & Experiment Drawer"
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: '#f59e0b',
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.4)',
            }}
          >
            <span style={{ width: 18, height: 2.5, background: '#0f172a', borderRadius: 2 }} />
            <span style={{ width: 18, height: 2.5, background: '#0f172a', borderRadius: 2 }} />
            <span style={{ width: 18, height: 2.5, background: '#0f172a', borderRadius: 2 }} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setDrawerOpen(!drawerOpen);
              labAudio.playClick();
            }}
            title="Expand Drawer"
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'rgba(245, 158, 11, 0.18)',
              border: '1.5px solid #f59e0b',
              color: '#f59e0b',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.9rem',
              fontWeight: 800,
            }}
          >
            {drawerOpen ? '◀' : '▶'}
          </button>
          <div style={{ marginLeft: 6, minWidth: 0 }}>
            <h1 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#ffffff', margin: 0, letterSpacing: '-0.01em', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Law of Conservation of Mass | Chemical Reaction in a Closed System
            </h1>
            <span style={{ display: 'block', fontSize: '0.72rem', color: '#94a3b8', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              Class 9 NCERT Practical • BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl
            </span>
          </div>
        </div>

        {/* Progress bar (desktop centered, compact on small screens) */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: 'clamp(130px, 24vw, 260px)',
            margin: '0 8px',
            flexShrink: 1,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: 3 }}>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#f59e0b' }}>
              {snapshot.complete
                ? 'EXPERIMENT COMPLETE'
                : `STEP ${Math.min(snapshot.doneCount + 1, snapshot.totalSteps)} OF ${snapshot.totalSteps}`}
            </span>
            <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#ffffff' }}>{snapshot.percent}%</span>
          </div>
          <div
            style={{
              width: '100%',
              height: 7,
              background: 'rgba(255, 255, 255, 0.15)',
              borderRadius: 4,
              overflow: 'hidden',
              boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.3)',
            }}
          >
            <div
              style={{
                width: `${snapshot.percent}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                borderRadius: 4,
                transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 0 10px rgba(245, 158, 11, 0.7)',
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              borderRadius: 20,
              background: 'rgba(124, 58, 237, 0.25)',
              border: '1px solid rgba(139, 92, 246, 0.5)',
              color: '#c4b5fd',
              fontSize: '0.72rem',
              fontWeight: 700,
            }}
          >
            <span>🛡️</span>
            <span>Admin Exclusive VR ({user?.name || 'Admin'})</span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setSoundEnabled(!soundEnabled);
              labAudio.playClick();
            }}
            title={soundEnabled ? 'Mute Sound Effects' : 'Enable Sound Effects'}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: soundEnabled ? 'rgba(255,255,255,0.1)' : 'rgba(239, 68, 68, 0.2)',
              border: '1px solid rgba(255,255,255,0.2)',
              color: '#ffffff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.85rem',
            }}
          >
            {soundEnabled ? '🔊' : '🔇'}
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onBackToLab();
            }}
            style={{
              padding: '6px 14px',
              borderRadius: 8,
              background: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#fca5a5',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            Exit 3D Lab
          </button>
          <div
            title="VirtualVigyan 3D Virtual Laboratory"
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #0ea5e9, #6366f1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 2px 10px rgba(14, 165, 233, 0.4)',
            }}
          >
            <span style={{ fontSize: 18 }}>⬡</span>
          </div>
        </div>
      </div>

      {/* ── 2. LEFT SLIDING DRAWER ── */}
      <div
        style={{
          position: 'absolute',
          top: 58,
          left: 0,
          bottom: 0,
          width: 330,
          background: 'rgba(15, 23, 42, 0.96)',
          borderRight: '1px solid rgba(255, 255, 255, 0.12)',
          zIndex: 90,
          transform: drawerOpen ? 'translateX(0)' : 'translateX(-100%)',
          transition: 'transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: '8px 0 32px rgba(0, 0, 0, 0.35)',
          padding: 20,
          boxSizing: 'border-box',
          overflowY: 'auto',
          backdropFilter: 'blur(12px)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            🧰 Apparatus & Chemical Inventory
          </h3>
          <button
            onClick={() => setDrawerOpen(false)}
            style={{ background: 'transparent', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '1rem' }}
          >
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
          {[
            { name: 'Conical Flask (250 mL)', icon: '⚗️', status: `${snapshot.flaskVolume.toFixed(1)} mL${snapshot.mixed ? ' • BaSO₄' : ''}` },
            { name: 'Na₂SO₄ Bottle', icon: '🧴', status: `${snapshot.na2so4Volume.toFixed(1)} mL • ${snapshot.na2so4CapOpen ? 'Open' : 'Closed'}` },
            { name: 'Ignition Tube', icon: '🧪', status: `${snapshot.tubeVolume.toFixed(1)} mL • ${snapshot.tubeInFlask ? 'In flask' : 'Rack'}` },
            { name: 'BaCl₂ Bottle', icon: '🧴', status: `${snapshot.bacl2Volume.toFixed(1)} mL • ${snapshot.bacl2CapOpen ? 'Open' : 'Closed'}` },
            { name: 'Rubber Cork', icon: '🔌', status: snapshot.sealed ? 'Sealed' : 'Bench' },
            { name: 'Digital Balance', icon: '⚖️', status: `${snapshot.balanceReading.toFixed(2)} g` },
          ].map((item, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 12px',
                borderRadius: 8,
                background: 'rgba(30, 41, 59, 0.7)',
                border: '1px solid rgba(148, 163, 184, 0.15)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 16 }}>{item.icon}</span>
                <span style={{ fontSize: '0.78rem', color: '#e2e8f0', fontWeight: 600 }}>{item.name}</span>
              </div>
              <span style={{ fontSize: '0.68rem', color: '#38bdf8', fontWeight: 700 }}>{item.status}</span>
            </div>
          ))}
        </div>

        <div
          style={{
            padding: 14,
            borderRadius: 12,
            background: 'rgba(2, 132, 199, 0.12)',
            border: '1px solid rgba(2, 132, 199, 0.3)',
            marginBottom: 20,
          }}
        >
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase', marginBottom: 4 }}>
            Scientific Stoichiometry
          </div>
          <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#ffffff', fontFamily: 'monospace' }}>
            BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl
          </div>
          <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 6, lineHeight: 1.4 }}>
            Double displacement precipitation. The white BaSO₄ precipitate forms inside the closed flask while the total mass stays the same.
          </div>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 8 }}>
            Camera Angle Presets
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {([['firstPerson', 'VR View'], ['bench', 'Bench'], ['scale', 'Scale']] as Array<[CameraPreset, string]>).map(([id, label]) => (
              <button
                key={id}
                onClick={() => applyPreset(id)}
                style={{
                  flex: 1,
                  padding: '8px 0',
                  borderRadius: 8,
                  background: cameraMode === id ? '#0ea5e9' : 'rgba(30, 41, 59, 0.8)',
                  border: '1px solid rgba(148, 163, 184, 0.2)',
                  color: '#ffffff',
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 8 }}>
            How To Work The Lab
          </div>
          <div style={{ fontSize: '0.72rem', color: '#cbd5e1', lineHeight: 1.6 }}>
            <div>🖱️ <strong>Pick up:</strong> press on an apparatus and drag it.</div>
            <div>🫗 <strong>Pour:</strong> hold right-click or Space while carrying. Release to stop at any amount.</div>
            <div>🔓 <strong>Cap:</strong> press E while holding a reagent bottle.</div>
            <div>👁️ <strong>Look:</strong> drag empty space to orbit the camera.</div>
            <div>🔍 <strong>Zoom:</strong> scroll over any area, or use the ＋ / － buttons on the right. Press 0 to reset zoom.</div>
            <div>⚖️ <strong>Weigh:</strong> drop any apparatus onto the balance pan.</div>
            <div>🥽 <strong>WebXR:</strong> trigger = pick / place, grip = tilt &amp; pour.</div>
            <div>📱 <strong>Cardboard:</strong> look to aim, dwell 1 s = pick / place, tap = pour.</div>
          </div>
        </div>
      </div>

      {/* ── 3D / VR LAB LOADING OVERLAY ── */}
      {isSceneLoading && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 200,
            background: 'radial-gradient(circle at 50% 42%, #132033 0%, #090d16 100%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 16,
            color: '#f8fafc',
          }}
        >
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: '50%',
              border: '3px solid rgba(56, 189, 248, 0.2)',
              borderTopColor: '#38bdf8',
              animation: 'spin 0.9s linear infinite',
            }}
          />
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.05rem', fontWeight: 800, letterSpacing: '0.02em', color: '#f8fafc' }}>
              Loading 3D / VR Chemistry Lab…
            </div>
            <div style={{ fontSize: '0.78rem', color: '#94a3b8', marginTop: 4 }}>
              Initializing WebGL shaders, apparatus &amp; high-resolution wall charts
            </div>
          </div>
        </div>
      )}

      {/* ── 3. TRANSPARENT TOP-LEFT DEVICE CONTROLS & STEP PANEL ── */}
      <div
        style={{
          position: 'absolute',
          top: 66,
          left: 16,
          width: controlsCollapsed ? 'auto' : 292,
          background: 'rgba(15, 23, 42, 0.42)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          borderRadius: 14,
          padding: controlsCollapsed ? '7px 12px' : '10px 12px',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 8px 24px rgba(0, 0, 0, 0.24)',
          zIndex: 80,
          pointerEvents: 'auto',
          color: '#f8fafc',
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Controls &amp; Guide
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              onClick={handleReset}
              title="Reset Experiment to Step 1"
              style={{
                padding: '3px 8px',
                borderRadius: 8,
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#e2e8f0',
                fontSize: '0.68rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ↻ Reset
            </button>
            <button
              onClick={() => setControlsCollapsed((prev) => !prev)}
              style={{
                padding: '3px 7px',
                borderRadius: 8,
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#cbd5e1',
                fontSize: '0.68rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {controlsCollapsed ? 'Show' : 'Hide'}
            </button>
          </div>
        </div>

        {!controlsCollapsed && (
          <>
            <div style={{ display: 'flex', gap: 4, marginTop: 8, marginBottom: 8 }}>
              {([
                { id: 'desktop', label: 'Mouse & KB' },
                { id: 'webxr', label: 'VR Controllers' },
                { id: 'cardboard', label: 'Phone / Gyro' },
              ] as const).map((dev) => (
                <button
                  key={dev.id}
                  onClick={() => setControlDevice(dev.id)}
                  style={{
                    flex: 1,
                    padding: '4px 6px',
                    borderRadius: 7,
                    border: controlDevice === dev.id ? '1px solid #38bdf8' : '1px solid rgba(255, 255, 255, 0.12)',
                    background: controlDevice === dev.id ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255, 255, 255, 0.05)',
                    color: controlDevice === dev.id ? '#e0f2fe' : '#cbd5e1',
                    fontSize: '0.66rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {dev.label}
                </button>
              ))}
            </div>

            <div style={{ fontSize: '0.7rem', lineHeight: 1.5, color: '#e2e8f0', display: 'flex', flexDirection: 'column', gap: 2 }}>
              {controlDevice === 'desktop' && (
                <>
                  <div>• <strong>Left-Drag:</strong> Pick up &amp; move apparatus</div>
                  <div>• <strong>Left-Drag (empty):</strong> Look around lab</div>
                  <div>• <strong>Right-Drag / Space:</strong> Tilt &amp; pour held item</div>
                  <div>• <strong>E Key:</strong> Open / close bottle cap</div>
                  <div>• <strong>Scroll / + −:</strong> Zoom &amp; inspect</div>
                </>
              )}
              {controlDevice === 'webxr' && (
                <>
                  <div>• <strong>Trigger:</strong> Point &amp; grab / release apparatus</div>
                  <div>• <strong>Grip / Squeeze:</strong> Tilt &amp; pour held bottle</div>
                  <div>• <strong>A / X Button:</strong> Open / close cap or cork</div>
                  <div>• <strong>Thumbstick:</strong> Rotate &amp; adjust camera view</div>
                </>
              )}
              {controlDevice === 'cardboard' && (
                <>
                  <div>• <strong>Head / Gyro:</strong> 360° orientation look</div>
                  <div>• <strong>Gaze Dwell (1s):</strong> Pick up or place apparatus</div>
                  <div>• <strong>Screen Tap:</strong> Tilt &amp; pour held bottle</div>
                </>
              )}
            </div>

            <div
              style={{
                marginTop: 8,
                paddingTop: 7,
                borderTop: '1px solid rgba(255, 255, 255, 0.12)',
                fontSize: '0.69rem',
                color: '#bae6fd',
                lineHeight: 1.4,
              }}
            >
              <strong>{snapshot.stepTitle}:</strong> {snapshot.instruction}
            </div>
            {snapshot.complete && snapshot.mass1 !== null && snapshot.mass2 !== null && (
              <div
                style={{
                  marginTop: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'rgba(16, 185, 129, 0.2)',
                  border: '1px solid rgba(52, 211, 153, 0.45)',
                  fontSize: '0.7rem',
                  color: '#ecfdf5',
                }}
              >
                <div style={{ fontWeight: 800, color: '#34d399', marginBottom: 2 }}>
                  ✅ Law of Conservation of Mass Verified
                </div>
                <div style={{ fontFamily: 'monospace' }}>
                  M₁ = {snapshot.mass1.toFixed(2)} g • M₂ = {snapshot.mass2.toFixed(2)} g • ΔM = {Math.abs(snapshot.mass2 - snapshot.mass1).toFixed(2)} g
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── 4b. ZOOM CONTROLS (RIGHT EDGE, DESKTOP) ── */}
      {vrMode === 'desktop' && (
        <div
          style={{
            position: 'absolute',
            top: '50%',
            right: 20,
            transform: 'translateY(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
            padding: 6,
            borderRadius: 24,
            background: 'rgba(15, 23, 42, 0.88)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.35)',
            zIndex: 80,
            pointerEvents: 'auto',
            backdropFilter: 'blur(8px)',
          }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => handleZoomStep(1.2)}
            title="Zoom in — or scroll up over any area"
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              color: '#f8fafc',
              cursor: 'pointer',
              fontSize: '1.15rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            ＋
          </button>
          <button
            onClick={handleZoomReset}
            title="Reset zoom (0)"
            style={{
              width: 40,
              height: 30,
              borderRadius: 15,
              background: 'rgba(255, 255, 255, 0.06)',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              color: zoomPct > 100 ? '#38bdf8' : '#cbd5e1',
              cursor: 'pointer',
              fontSize: '0.64rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {zoomPct}%
          </button>
          <button
            onClick={() => handleZoomStep(1 / 1.2)}
            title="Zoom out — or scroll down over any area"
            style={{
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.08)',
              border: 'none',
              color: '#f8fafc',
              cursor: 'pointer',
              fontSize: '1.15rem',
              fontWeight: 800,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            －
          </button>
        </div>
      )}

      {/* ── 5. VR HARDWARE LAUNCHER (BOTTOM-RIGHT, RESPONSIVE) ── */}
      <div
        style={{
          position: 'absolute',
          bottom: 14,
          right: 14,
          left: 14,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'flex-end',
          gap: 8,
          zIndex: 80,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8, pointerEvents: 'auto' }}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
        >
        <button
          onClick={togglePhoneGyro}
          title="Toggle Mobile 360° Gyroscope Head Tracking"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 16px',
            borderRadius: 16,
            background: phoneGyroActive ? '#10b981' : 'rgba(15, 23, 42, 0.9)',
            border: `1.5px solid ${phoneGyroActive ? '#10b981' : '#334155'}`,
            color: '#ffffff',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: phoneGyroActive ? '0 0 16px rgba(16, 185, 129, 0.4)' : '0 4px 14px rgba(0,0,0,0.3)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <span>🧭</span>
          <span>{phoneGyroActive ? 'Gyro 360° On' : 'Phone Gyro'}</span>
        </button>

        <button
          onClick={enterPhoneCardboardVR}
          title={vrMode === 'cardboard' ? 'Exit Cardboard VR Mode' : 'Launch 360° Phone VR Stereoscopic Mode for Google Cardboard'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 16px',
            borderRadius: 16,
            background: vrMode === 'cardboard' ? '#0d9488' : 'rgba(15, 23, 42, 0.9)',
            border: '1.5px solid #0d9488',
            color: '#ffffff',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(13, 148, 136, 0.3)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <span>📱</span>
          <span>{vrMode === 'cardboard' ? 'Exit Cardboard' : 'Cardboard VR'}</span>
        </button>

        <button
          onClick={enterWebXR}
          title="Launch 6-DOF Motion Controller VR for Meta Quest & Pico"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '10px 16px',
            borderRadius: 16,
            background: vrMode === 'webxr' ? '#2563eb' : 'rgba(15, 23, 42, 0.9)',
            border: '1.5px solid #2563eb',
            color: '#ffffff',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: '0 4px 14px rgba(37, 99, 235, 0.3)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <span>🥽</span>
          <span>{isXRSupported ? 'Enter Meta Quest' : 'WebXR VR'}</span>
        </button>
        </div>
      </div>

      {/* ── 6. FLOATING TOAST ── */}
      {statusToast && (
        <div
          style={{
            position: 'absolute',
            top: 76,
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(15, 23, 42, 0.96)',
            border: '1.5px solid #f59e0b',
            color: '#ffffff',
            padding: '10px 22px',
            borderRadius: 24,
            fontSize: '0.84rem',
            fontWeight: 700,
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.45)',
            zIndex: 110,
            pointerEvents: 'none',
            maxWidth: '70vw',
            textAlign: 'center',
          }}
        >
          {statusToast}
        </div>
      )}

      {/* Cardboard split screen line */}
      {vrMode === 'cardboard' && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            width: 2,
            background: 'rgba(255, 255, 255, 0.4)',
            pointerEvents: 'none',
            zIndex: 99,
          }}
        />
      )}
    </div>
  );
};

export default ConservationVRLab;
