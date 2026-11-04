/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — 3D VR Laboratory
 * ═══════════════════════════════════════════════════════════════════
 *  - Top bar with yellow hamburger menu, experiment title & yellow progress bar
 *  - VirtualVigyan 3D hexagonal logo badge
 *  - VigyanBot assistant mascot with animated expressive eyes & speech bubble
 *  - First-person 3D blue nitrile glove hands (VR hands)
 *  - Left sliding drawer: Apparatus inventory checklist & reaction theory
 *  - Floating action control dock with glowing step advancement
 *  - Phone VR (Google Cardboard stereoscopic) & WebXR 6-DOF support
 *  - Strict Administrator-only visibility and security
 * ═══════════════════════════════════════════════════════════════════
 */

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { ConservationScene3D, type VRStep } from './ConservationScene3D';
import { CardboardStereoManager } from './CardboardStereoManager';
import { WebXRControllerManager } from './WebXRControllerManager';
import { labAudio } from './LabAudio';
import { useAuth } from '../../../auth/AuthContext';

interface ConservationVRLabProps {
  onBackToLab: () => void;
}

type VRMode = 'desktop' | 'cardboard' | 'webxr';

const STEP_DATA: Record<
  VRStep,
  {
    stepIndex: number;
    totalSteps: number;
    percent: number;
    title: string;
    actionLabel: string;
    botMessage: string;
    botTip: string;
    equation: string;
  }
> = {
  SETUP_FLASK: {
    stepIndex: 1,
    totalSteps: 6,
    percent: 16,
    title: 'Preparation | Conical Flask & Sodium Sulfate (Na₂SO₄)',
    actionLabel: 'Fill Ignition Tube with BaCl₂ →',
    botMessage: 'Welcome to the 3D VR Lab! Today we will verify the Law of Conservation of Mass in a closed chemical system.',
    botTip: 'The conical flask contains 10 mL of aqueous Sodium Sulfate (Na₂SO₄). Our apparatus is prepared on the bench.',
    equation: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
  },
  FILL_TUBE: {
    stepIndex: 2,
    totalSteps: 6,
    percent: 33,
    title: 'Filling & Threading | Barium Chloride (BaCl₂) Ignition Tube',
    actionLabel: 'Suspend Tube in Flask with Thread →',
    botMessage: 'Great! The ignition tube is filled with 5 mL of clear BaCl₂ solution and tied with a suspension thread.',
    botTip: 'Now carefully lower the tube into the flask. Ensure the thread holds it so the solutions do NOT mix yet!',
    equation: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
  },
  SUSPEND_TUBE: {
    stepIndex: 3,
    totalSteps: 6,
    percent: 50,
    title: 'Suspension | Placing Ignition Tube Inside Conical Flask',
    actionLabel: 'Seal Airtight with Rubber Cork →',
    botMessage: 'The tube is safely suspended inside the neck of the flask without spilling into the liquid below.',
    botTip: 'Quickly insert the rubber cork to create a hermetically sealed closed system so no matter escapes!',
    equation: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
  },
  SEAL_FLASK: {
    stepIndex: 4,
    totalSteps: 6,
    percent: 66,
    title: 'Hermetic Sealing | Corking the Closed System',
    actionLabel: 'Weigh Sealed Apparatus on Scale (M₁) →',
    botMessage: 'The system is sealed airtight! Now place the entire apparatus onto the digital analytical balance.',
    botTip: 'In a closed system, neither reactants nor gaseous products can enter or leave.',
    equation: 'BaCl₂ (aq) + Na₂SO₄ (aq) → BaSO₄ (s)↓ + 2NaCl (aq)',
  },
  WEIGH_INITIAL: {
    stepIndex: 5,
    totalSteps: 6,
    percent: 83,
    title: 'Initial Measurement | Recording Mass Before Reaction (M₁)',
    actionLabel: 'Move to Bench to Mix Reactants →',
    botMessage: 'Initial mass measured: M₁ = 148.65 g. The digital scale has locked in the reading!',
    botTip: 'Keep this number in mind. Now let us mix the two chemical solutions together.',
    equation: 'Initial Total Mass (M₁) = 148.65 g',
  },
  MIX_REACTANTS: {
    stepIndex: 5,
    totalSteps: 6,
    percent: 88,
    title: 'Chemical Reaction | Tilting & Inverting to Mix BaCl₂ + Na₂SO₄',
    actionLabel: '🔄 Invert & Swirl Flask to Mix Solutions',
    botMessage: 'Hold the flask with both hands and tilt it upside down to mix the liquids!',
    botTip: 'Watch closely as the barium cations (Ba²⁺) react with sulfate anions (SO₄²⁻) to form an insoluble precipitate.',
    equation: 'Ba²⁺ (aq) + SO₄²⁻ (aq) → BaSO₄ (s)↓ (Milky White Precipitate)',
  },
  OBSERVE: {
    stepIndex: 6,
    totalSteps: 6,
    percent: 94,
    title: 'Observation | Precipitation of Barium Sulfate (BaSO₄↓)',
    actionLabel: 'Weigh on Scale for Final Mass (M₂) →',
    botMessage: 'Look at that! An instantaneous curdy white precipitate of Barium Sulfate (BaSO₄) has precipitated!',
    botTip: 'A chemical reaction has clearly taken place. Now re-weigh the sealed flask on the scale.',
    equation: 'BaCl₂ + Na₂SO₄ → BaSO₄↓ (White Precipitate) + 2NaCl',
  },
  WEIGH_FINAL: {
    stepIndex: 6,
    totalSteps: 6,
    percent: 100,
    title: 'Final Measurement | Mass After Chemical Reaction (M₂)',
    actionLabel: 'Complete Experiment & Review Law of Conservation →',
    botMessage: 'Remarkable! Final mass M₂ = 148.65 g. M₁ exactly equals M₂! Mass is conserved!',
    botTip: 'ΔM = 0.00 g. Even though chemical bonds broke and reformed, not a single atom was destroyed or created.',
    equation: 'M₁ (148.65 g) = M₂ (148.65 g) • ΔM = 0.00 g',
  },
  COMPLETE: {
    stepIndex: 6,
    totalSteps: 6,
    percent: 100,
    title: 'Experiment Completed | Law of Conservation of Mass Verified',
    actionLabel: 'Restart 3D VR Simulation ↺',
    botMessage: 'Congratulations! You have verified Lavoisier\'s Law of Conservation of Mass in a closed system!',
    botTip: 'You have earned full marks (100/100). Click restart to explore again or switch to VR mode.',
    equation: 'Total Mass of Reactants = Total Mass of Products',
  },
};

const ConservationVRLab: React.FC<ConservationVRLabProps> = ({ onBackToLab }) => {
  const { user } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const [vrMode, setVrMode] = useState<VRMode>('desktop');
  const [isXRSupported, setIsXRSupported] = useState(false);
  const [statusToast, setStatusToast] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [cameraMode, setCameraMode] = useState<'firstPerson' | 'bench' | 'scale'>('firstPerson');
  const [currentStep, setCurrentStep] = useState<VRStep>('SETUP_FLASK');
  const [botSpeech, setBotSpeech] = useState<string>(STEP_DATA.SETUP_FLASK.botMessage);
  const [phoneGyroActive, setPhoneGyroActive] = useState(false);

  const scene3DRef = useRef<ConservationScene3D | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const cardboardRef = useRef<CardboardStereoManager | null>(null);
  const webxrRef = useRef<WebXRControllerManager | null>(null);

  // Mouse Raycast tracking for Desktop 3D
  const raycaster = useRef(new THREE.Raycaster());
  const mouse = useRef(new THREE.Vector2());
  const isDragging = useRef(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });

  // Update bot speech when step changes
  useEffect(() => {
    const data = STEP_DATA[currentStep];
    setBotSpeech(data.botMessage);
  }, [currentStep]);

  // Audio mute toggle sync
  useEffect(() => {
    labAudio.enabled = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (!containerRef.current) return;

    // Check WebXR capability
    if ('xr' in navigator) {
      navigator.xr?.isSessionSupported('immersive-vr').then((supported) => {
        setIsXRSupported(supported);
      }).catch(() => setIsXRSupported(false));
    }

    // Initialize Three.js WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.5)); // 4K crisp supersampling
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap; // Ultra-smooth realistic soft contact shadows
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.xr.enabled = true;
    rendererRef.current = renderer;

    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.left = '0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.outline = 'none';

    containerRef.current.appendChild(renderer.domElement);

    // Initialize 3D Scene
    const scene3D = new ConservationScene3D();
    scene3D.initEnvironment(renderer);
    scene3DRef.current = scene3D;

    // Bind step callback
    scene3D.onStepChange = (step) => {
      setCurrentStep(step);
    };

    // Initialize Phone VR Cardboard Manager
    const cardboard = new CardboardStereoManager(renderer, scene3D.scene, scene3D.camera);
    cardboardRef.current = cardboard;

    // Initialize WebXR Controller Manager
    const webxr = new WebXRControllerManager(renderer, scene3D.scene);
    webxrRef.current = webxr;

    webxr.onSelect((controllerRay) => {
      const intersects = controllerRay.intersectObject(scene3D.hud.mesh);
      if (intersects.length > 0 && intersects[0].uv) {
        scene3D.hud.checkClick(intersects[0].uv);
      } else {
        scene3D.triggerNextAction();
      }
    });

    // ── Gaze Reticle Raycaster for Phone VR ──
    const gazeRaycaster = new THREE.Raycaster();
    let gazeDwell = 0;

    // ── Animation Loop ──
    let isRunning = true;
    let clock = new THREE.Clock();

    const animate = () => {
      if (!isRunning) return;

      const delta = clock.getDelta();
      scene3D.update(delta);

      if (vrMode === 'cardboard') {
        cardboard.updateOrientation();
        gazeRaycaster.setFromCamera(new THREE.Vector2(0, 0), scene3D.camera);
        const hudHits = gazeRaycaster.intersectObject(scene3D.hud.mesh);

        if (hudHits.length > 0) {
          gazeDwell += 0.016;
          const progress = Math.min(gazeDwell / 1.2, 1.0);
          cardboard.drawReticle(progress, true);

          if (progress >= 1.0) {
            gazeDwell = 0;
            if (hudHits[0].uv) {
              scene3D.hud.checkClick(hudHits[0].uv);
            }
          }
        } else {
          gazeDwell = Math.max(0, gazeDwell - 0.05);
          cardboard.drawReticle(0, false);
        }

        cardboard.renderStereo();
      } else if (renderer.xr.isPresenting) {
        renderer.render(scene3D.scene, scene3D.camera);
      } else {
        if (phoneGyroActive && cardboardRef.current) {
          cardboardRef.current.updateOrientation();
        }
        renderer.render(scene3D.scene, scene3D.camera);
      }
    };

    renderer.setAnimationLoop(animate);

    const handleResize = () => {
      if (!renderer || !scene3D) return;
      scene3D.camera.aspect = window.innerWidth / window.innerHeight;
      scene3D.camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      isRunning = false;
      renderer.setAnimationLoop(null);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      cardboard.dispose();
      scene3D.dispose();
      if (containerRef.current && renderer.domElement) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, [vrMode]);

  // Camera presets
  const applyCameraPreset = (mode: 'firstPerson' | 'bench' | 'scale') => {
    if (!scene3DRef.current) return;
    setCameraMode(mode);
    labAudio.playClick();

    const cam = scene3DRef.current.camera;
    if (mode === 'firstPerson') {
      cam.position.set(0, 1.20, 0.44);
      cam.lookAt(0, 0.96, -0.22);
      scene3DRef.current.hands.group.visible = true;
    } else if (mode === 'bench') {
      cam.position.set(0, 1.15, 0.32);
      cam.lookAt(0, 0.96, -0.22);
      scene3DRef.current.hands.group.visible = false;
    } else if (mode === 'scale') {
      cam.position.set(0.32, 1.14, 0.12);
      cam.lookAt(0.32, 0.94, -0.22);
      scene3DRef.current.hands.group.visible = false;
    }
  };

  const handleTriggerAction = () => {
    if (scene3DRef.current) {
      scene3DRef.current.triggerNextAction();
    }
  };

  const handleReset = () => {
    if (scene3DRef.current) {
      labAudio.playClick();
      scene3DRef.current.resetScene();
      scene3DRef.current.currentStep = 'SETUP_FLASK';
      scene3DRef.current.updateHUDForStep();
      setCurrentStep('SETUP_FLASK');
      showToast('Experiment reset to Step 1.');
    }
  };

  const showToast = (msg: string) => {
    setStatusToast(msg);
    setTimeout(() => setStatusToast(null), 3800);
  };

  // VR & Phone Gyro Mode Switchers
  const togglePhoneGyro = async () => {
    if (!cardboardRef.current) return;
    if (phoneGyroActive) {
      setPhoneGyroActive(false);
      showToast('Touch/Mouse drag navigation active.');
    } else {
      const granted = await cardboardRef.current.enableGyro();
      if (granted) {
        setPhoneGyroActive(true);
        showToast('🧭 Phone Gyroscope Active! Move and tilt your phone to look around the lab.');
      }
    }
  };

  const enterPhoneCardboardVR = async () => {
    if (!cardboardRef.current) return;
    const granted = await cardboardRef.current.enableGyro();
    if (granted) {
      setVrMode('cardboard');
      setPhoneGyroActive(true);
      showToast('📱 Phone VR Active! Insert phone into Google Cardboard. Gaze at buttons or tap screen to interact.');
      try {
        if (containerRef.current?.requestFullscreen) {
          await containerRef.current.requestFullscreen();
        }
      } catch {}
    }
  };

  const enterWebXR = async () => {
    if (!rendererRef.current) return;
    try {
      const session = await navigator.xr?.requestSession('immersive-vr', {
        optionalFeatures: ['local-floor', 'bounded-floor', 'hand-tracking'],
      });
      if (session) {
        await rendererRef.current.xr.setSession(session);
        setVrMode('webxr');
        session.addEventListener('end', () => setVrMode('desktop'));
      }
    } catch (err) {
      console.warn('Could not enter WebXR session', err);
      showToast('WebXR VR headset not detected. Operating in Desktop 3D Mode.');
    }
  };

  // Desktop Mouse Orbit & Pointer
  const handlePointerDown = (e: React.PointerEvent) => {
    isDragging.current = true;
    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || !scene3DRef.current || vrMode !== 'desktop') return;

    const deltaX = e.clientX - previousMousePosition.current.x;
    const deltaY = e.clientY - previousMousePosition.current.y;

    scene3DRef.current.camera.rotation.y -= deltaX * 0.0025;
    scene3DRef.current.camera.rotation.x -= deltaY * 0.0018;
    scene3DRef.current.camera.rotation.x = Math.max(-0.85, Math.min(0.2, scene3DRef.current.camera.rotation.x));

    previousMousePosition.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = () => {
    isDragging.current = false;
  };

  const handleClick = (e: React.MouseEvent) => {
    if (!scene3DRef.current) return;

    if (vrMode === 'cardboard') {
      scene3DRef.current.triggerNextAction();
      return;
    }

    mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.current.y = -(e.clientY / window.innerHeight) * 2 + 1;

    raycaster.current.setFromCamera(mouse.current, scene3DRef.current.camera);

    // Check HUD button hit
    const hudHits = raycaster.current.intersectObject(scene3DRef.current.hud.mesh);
    if (hudHits.length > 0 && hudHits[0].uv) {
      const handled = scene3DRef.current.hud.checkClick(hudHits[0].uv);
      if (handled) return;
    }

    // Check 3D apparatus hits
    const apparatusHits = raycaster.current.intersectObjects(
      [
        scene3DRef.current.flaskGroup,
        scene3DRef.current.tubeGroup,
        scene3DRef.current.corkMesh,
        scene3DRef.current.balanceGroup,
        scene3DRef.current.bacl2Bottle,
        scene3DRef.current.na2so4Bottle,
      ],
      true
    );

    if (apparatusHits.length > 0) {
      scene3DRef.current.triggerNextAction();
    }
  };

  const stepMeta = STEP_DATA[currentStep];

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onClick={handleClick}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: '#f1f5f9',
        touchAction: 'none',
        userSelect: 'none',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      {/* ══════════════════════════════════════════════════════════════ */}
      {/* ── 1. VIRTUALVIGYAN TOP HEADER BAR ── */}
      {/* ══════════════════════════════════════════════════════════════ */}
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
        {/* Left: Yellow Hamburger & Arrow Drawer Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* VirtualVigyan Yellow Circular Hamburger Button */}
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
              background: '#f59e0b', // Amber-yellow
              border: 'none',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 4,
              boxShadow: '0 2px 8px rgba(245, 158, 11, 0.4)',
              transition: 'transform 0.15s ease',
            }}
          >
            <span style={{ width: 18, height: 2.5, background: '#0f172a', borderRadius: 2 }} />
            <span style={{ width: 18, height: 2.5, background: '#0f172a', borderRadius: 2 }} />
            <span style={{ width: 18, height: 2.5, background: '#0f172a', borderRadius: 2 }} />
          </button>

          {/* Yellow Chevron Button */}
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

          {/* Experiment Title */}
          <div style={{ marginLeft: 6 }}>
            <h1
              style={{
                fontSize: '0.92rem',
                fontWeight: 700,
                color: '#ffffff',
                margin: 0,
                letterSpacing: '-0.01em',
              }}
            >
              Law of Conservation of Mass | Chemical Reaction in a Closed System
            </h1>
            <span style={{ fontSize: '0.72rem', color: '#94a3b8', fontWeight: 500 }}>
              Class 9 NCERT Practical • BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl
            </span>
          </div>
        </div>

        {/* Center: Progress Bar (integrated directly on top) */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            width: 280,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: 3 }}>
            <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#f59e0b' }}>
              STEP {stepMeta.stepIndex} OF {stepMeta.totalSteps}
            </span>
            <span style={{ fontSize: '0.68rem', fontWeight: 800, color: '#ffffff' }}>
              {stepMeta.percent}%
            </span>
          </div>
          {/* Progress Track */}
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
                width: `${stepMeta.percent}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                borderRadius: 4,
                transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 0 10px rgba(245, 158, 11, 0.7)',
              }}
            />
          </div>
        </div>

        {/* Right: Actions, Sound Toggle & 3D Hexagon Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {/* Admin Exclusive Badge */}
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

          {/* Sound Toggle */}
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

          {/* Exit / Return Button */}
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
              transition: 'all 0.15s ease',
            }}
          >
            Exit 3D Lab
          </button>

          {/* VirtualVigyan 3D Geometric Cube / Logo Badge */}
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
              cursor: 'default',
            }}
          >
            <span style={{ fontSize: 18 }}>⬡</span>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* ── 2. LEFT SLIDING APPARATUS DRAWER ── */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div
        style={{
          position: 'absolute',
          top: 58,
          left: 0,
          bottom: 0,
          width: 320,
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
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 800, color: '#f8fafc', margin: 0 }}>
            🧰 Apparatus & Chemical Inventory
          </h3>
          <button
            onClick={() => setDrawerOpen(false)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#94a3b8',
              cursor: 'pointer',
              fontSize: '1rem',
            }}
          >
            ✕
          </button>
        </div>

        {/* Apparatus Checklist */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
          {[
            { name: 'Borosilicate Conical Flask (100 mL)', icon: '⚗️', status: 'Ready on bench' },
            { name: 'Sodium Sulfate Solution (Na₂SO₄ 5%)', icon: '🧴', status: 'In flask' },
            { name: 'Glass Ignition Tube with Thread', icon: '🧪', status: currentStep === 'SETUP_FLASK' ? 'In stand' : 'Suspended' },
            { name: 'Barium Chloride Solution (BaCl₂ 5%)', icon: '🧴', status: currentStep === 'SETUP_FLASK' ? 'In bottle' : 'In tube' },
            { name: 'Airtight Rubber Cork Stopper', icon: '🔌', status: scene3DRef.current?.isSealed ? 'Sealed' : 'Bench' },
            { name: 'Digital Analytical Balance (±0.01 g)', icon: '⚖️', status: 'Calibrated' },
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
              <span style={{ fontSize: '0.68rem', color: '#38bdf8', fontWeight: 700 }}>
                {item.status}
              </span>
            </div>
          ))}
        </div>

        {/* Chemical Equation Card */}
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
            Double displacement precipitation reaction. White insoluble Barium Sulfate precipitate forms while mass remains conserved.
          </div>
        </div>

        {/* Camera Views Quick Switch */}
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 8 }}>
            Camera Angle Presets
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              onClick={() => applyCameraPreset('firstPerson')}
              style={{
                flex: 1,
                padding: '8px 0',
                borderRadius: 8,
                background: cameraMode === 'firstPerson' ? '#0ea5e9' : 'rgba(30, 41, 59, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                color: '#ffffff',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              VR View
            </button>
            <button
              onClick={() => applyCameraPreset('bench')}
              style={{
                flex: 1,
                padding: '8px 0',
                borderRadius: 8,
                background: cameraMode === 'bench' ? '#0ea5e9' : 'rgba(30, 41, 59, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                color: '#ffffff',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Bench
            </button>
            <button
              onClick={() => applyCameraPreset('scale')}
              style={{
                flex: 1,
                padding: '8px 0',
                borderRadius: 8,
                background: cameraMode === 'scale' ? '#0ea5e9' : 'rgba(30, 41, 59, 0.8)',
                border: '1px solid rgba(148, 163, 184, 0.2)',
                color: '#ffffff',
                fontSize: '0.74rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Scale
            </button>
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* ── 3. VIGYANBOT FLOATING ASSISTANT (BOTTOM-LEFT) ── */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div
        style={{
          position: 'absolute',
          bottom: 24,
          left: 24,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 14,
          zIndex: 80,
          pointerEvents: 'auto',
          maxWidth: 480,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Animated Cute VigyanBot Mascot Avatar */}
        <div
          onClick={() => {
            labAudio.playBotChime();
            showToast(stepMeta.botTip);
          }}
          title="Click VigyanBot for hints & explanation!"
          style={{
            width: 72,
            height: 82,
            position: 'relative',
            cursor: 'pointer',
            filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.35))',
            flexShrink: 0,
            animation: 'floatBot 3s ease-in-out infinite',
          }}
        >
          {/* Robot Head Shell */}
          <div
            style={{
              width: 66,
              height: 52,
              borderRadius: '26px 26px 18px 18px',
              background: 'linear-gradient(145deg, #ffffff, #e2e8f0)',
              border: '2px solid #38bdf8',
              boxShadow: 'inset 0 -2px 6px rgba(0,0,0,0.1)',
              position: 'relative',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* Robot Face Screen */}
            <div
              style={{
                width: 50,
                height: 34,
                borderRadius: 14,
                background: '#090d16',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-around',
                padding: '0 8px',
                boxSizing: 'border-box',
              }}
            >
              {/* Left Eye: Animated Cyan Curve */}
              <div
                style={{
                  width: 10,
                  height: 6,
                  borderRadius: '10px 10px 0 0',
                  background: '#38bdf8',
                  boxShadow: '0 0 8px #38bdf8',
                }}
              />
              {/* Right Eye: Animated Cyan Curve */}
              <div
                style={{
                  width: 10,
                  height: 6,
                  borderRadius: '10px 10px 0 0',
                  background: '#38bdf8',
                  boxShadow: '0 0 8px #38bdf8',
                }}
              />
            </div>
          </div>

          {/* Robot Collar & Body */}
          <div
            style={{
              width: 44,
              height: 24,
              background: 'linear-gradient(145deg, #ffffff, #cbd5e1)',
              borderRadius: '6px 6px 16px 16px',
              margin: '-2px auto 0',
              border: '1.5px solid #0284c7',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {/* VirtualVigyan Logo badge on chest */}
            <span style={{ fontSize: 8.5, fontWeight: 900, color: '#0284c7', letterSpacing: '0.04em' }}>VIGYAN</span>
          </div>
        </div>

        {/* VigyanBot Speech Balloon */}
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.92)',
            border: '1.5px solid #38bdf8',
            borderRadius: '18px 18px 18px 4px',
            padding: '12px 18px',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.4)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#38bdf8', textTransform: 'uppercase' }}>
              VigyanBot AI Assistant
            </span>
            <span style={{ fontSize: '0.65rem', color: '#94a3b8' }}>• Interactive Guide</span>
          </div>
          <p
            style={{
              fontSize: '0.85rem',
              color: '#f8fafc',
              margin: '0 0 6px',
              lineHeight: 1.45,
              fontWeight: 500,
            }}
          >
            {botSpeech}
          </p>
          <div style={{ fontSize: '0.74rem', color: '#cbd5e1', fontStyle: 'italic', opacity: 0.85 }}>
            💡 {stepMeta.botTip}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* ── 4. FLOATING ACTION CONTROLS DOCK (BOTTOM-CENTER) ── */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div
        style={{
          position: 'absolute',
          bottom: 24,
          left: '50%',
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          background: 'rgba(15, 23, 42, 0.92)',
          padding: '8px 14px',
          borderRadius: 36,
          border: '1px solid rgba(255, 255, 255, 0.15)',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.45)',
          zIndex: 80,
          pointerEvents: 'auto',
          backdropFilter: 'blur(10px)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Reset Simulation Button */}
        <button
          onClick={handleReset}
          title="Reset Experiment to Step 1"
          style={{
            width: 38,
            height: 38,
            borderRadius: '50%',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#cbd5e1',
            cursor: 'pointer',
            fontSize: '1rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          ↺
        </button>

        {/* Primary Step Action Button (Glowing) */}
        <button
          id="btn-vr-step-action"
          onClick={handleTriggerAction}
          style={{
            padding: '10px 24px',
            borderRadius: 24,
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            border: 'none',
            color: '#0f172a',
            fontSize: '0.88rem',
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            boxShadow: '0 4px 18px rgba(245, 158, 11, 0.45)',
            letterSpacing: '0.01em',
            transition: 'transform 0.1s ease, box-shadow 0.15s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.02)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
          }}
        >
          <span>👉</span>
          <span>{stepMeta.actionLabel}</span>
        </button>
      </div>

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* ── 5. VR HARDWARE LAUNCHER (BOTTOM-RIGHT) ── */}
      {/* ══════════════════════════════════════════════════════════════ */}
      <div
        style={{
          position: 'absolute',
          bottom: 24,
          right: 24,
          display: 'flex',
          gap: 10,
          zIndex: 80,
          pointerEvents: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile 360° Gyroscope Sensor Button */}
        <button
          onClick={togglePhoneGyro}
          title="Toggle Mobile 360° Gyroscope Motion Sensor Tracking"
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

        {/* Phone VR Cardboard */}
        <button
          onClick={enterPhoneCardboardVR}
          title="Launch 360° Phone VR Stereoscopic Mode for Google Cardboard"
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
          <span>Cardboard VR</span>
        </button>

        {/* WebXR Headset */}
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

      {/* ══════════════════════════════════════════════════════════════ */}
      {/* ── 6. FLOATING TOAST NOTIFICATION ── */}
      {/* ══════════════════════════════════════════════════════════════ */}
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
            fontSize: '0.86rem',
            fontWeight: 700,
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.45)',
            zIndex: 110,
            animation: 'fadeIn 0.2s ease-out',
            pointerEvents: 'none',
          }}
        >
          {statusToast}
        </div>
      )}

      {/* Google Cardboard Split Screen Line */}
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
