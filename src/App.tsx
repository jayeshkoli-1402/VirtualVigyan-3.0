import React, { useReducer, useState, useCallback, useEffect, useRef } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  pointerWithin,
  rectIntersection,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { CollisionDetection, DragStartEvent, DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import {
  titrationReducer,
  initialState,
  Step,
  STEP_ORDER,
  STEP_LABELS,
  DRAG_ITEMS,
  DROP_ZONES,
  isTitrationAnimating,
} from './engine/titrationState';
import { canMarkEndpoint, canDropOnZone, canDispensePipette } from './engine/validation';
import { getEquivalenceVolumeMl } from './engine/chemistryRules';
import Toolbox from './components/Toolbox';
import LabBench from './components/LabBench';
import InstructionsPanel from './components/InstructionsPanel';
import CalculationForm from './components/CalculationForm';
import ResultsScreen from './components/ResultsScreen';
import ExperimentSelector from './components/ExperimentSelector';
import ConservationExperiment from './components/conservation/ConservationExperiment';
import SandboxVRLab from './components/conservation/vr/sandbox/SandboxVRLab';
import GenericLab from './components/GenericLab/GenericLab';
import { getExperimentById } from './experiments';
import { AuthProvider, useAuth } from './auth/AuthContext';
import AuthModal from './components/auth/AuthModal';
import { AuthPage } from './components/auth/AuthPage';
import AdminPanel from './components/admin/AdminPanel';
import TeacherDashboard from './components/teacher/TeacherDashboard';
import { AppSidebar, type NavItem } from './components/layout/AppSidebar';
import { TopHeader } from './components/layout/TopHeader';
import { MyClassesView } from './components/student/MyClassesView';
import { JoinLabModal } from './components/student/JoinLabModal';
import { LabFloatingHUD } from './components/leaderboard/LabFloatingHUD';
import { LabLeaderboardModal } from './components/leaderboard/LabLeaderboardModal';
import type { PrivateLab, PrivateLabContext } from './types/privateLab';
import { TheoryNotesView } from './components/home/TheoryNotesView';
import { ProgressView } from './components/home/ProgressView';
import { SettingsModal } from './components/home/SettingsModal';
import { AboutModal } from './components/home/AboutModal';
import { HowItWorksModal } from './components/home/HowItWorksModal';
import { StudentProfileSetupModal } from './components/auth/StudentProfileSetupModal';
import LandingPage from './components/landing/LandingPage';
import { VirtualVigyanLogo } from './components/common/VirtualVigyanLogo';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { LanguageSelector } from './components/common/LanguageSelector';
import { getLocalizedExperimentTitle } from './i18n/experimentTranslations';
import ExperimentSafetyModal from './components/common/ExperimentSafetyModal';
import ExitConfirmationModal from './components/common/ExitConfirmationModal';
import ResetConfirmationModal from './components/common/ResetConfirmationModal';
import { ChatbotEmbed } from './components/common/ChatbotEmbed';
import { parseAppRoute, buildPathForRoute } from './utils/appRoute';

type ActiveExperiment = 'select' | 'auth' | 'admin' | 'teacher' | 'titration' | 'conservation' | 'conservation-vr' | string;

const AppContent: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const { t, language } = useLanguage();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<'login' | 'register'>('login');
  const [authRole, setAuthRole] = useState<'student' | 'teacher'>('student');
  const isDevVR = typeof window !== 'undefined' && import.meta.env.DEV && new URLSearchParams(window.location.search).has('vr');
  const [initialRoute] = useState(() =>
    typeof window !== 'undefined'
      ? parseAppRoute(window.location.pathname, window.location.search, import.meta.env.DEV)
      : { showLanding: true, activeExperiment: 'select', activeTab: 'experiments' as NavItem, isValid: true },
  );
  const [showLanding, setShowLanding] = useState<boolean>(initialRoute.showLanding);
  const [activeExperiment, setActiveExperiment] = useState<ActiveExperiment>(initialRoute.activeExperiment);
  const [activeTab, setActiveTab] = useState<NavItem>(initialRoute.activeTab);
  const prevRouteStateRef = useRef({
    showLanding: initialRoute.showLanding,
    activeExperiment: initialRoute.activeExperiment,
    activeTab: initialRoute.activeTab,
  });
  const shouldReplaceUrlRef = useRef(false);
  const [headerSafetyModalOpen, setHeaderSafetyModalOpen] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [labResetNonce, setLabResetNonce] = useState(0);

  // When user is on the dedicated auth page and successfully logs in, route them to their role
  useEffect(() => {
    if (user && activeExperiment === 'auth') {
      setShowLanding(false);
      if (user.role === 'admin') {
        setActiveExperiment('admin');
      } else if (user.role === 'teacher') {
        setActiveExperiment('teacher');
      } else {
        setActiveExperiment('select');
        setActiveTab('experiments');
      }
    }
  }, [user, activeExperiment]);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [aboutModalOpen, setAboutModalOpen] = useState(false);
  const [howItWorksModalOpen, setHowItWorksModalOpen] = useState(false);
  const [profileSetupOpen, setProfileSetupOpen] = useState(false);
  const [joinLabModalOpen, setJoinLabModalOpen] = useState(false);
  const [lockedLabNotice, setLockedLabNotice] = useState<string | null>(null);
  const [hudLeaderboardModalOpen, setHudLeaderboardModalOpen] = useState(false);
  const [activePrivateLabContext, setActivePrivateLabContext] = useState<PrivateLabContext | null>(() => {
    try {
      const stored = sessionStorage.getItem('vv_active_private_lab_context');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [state, dispatch] = useReducer(titrationReducer, initialState);
  const [mistakeMessage, setMistakeMessage] = useState<string | null>(null);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [activeDropZone, setActiveDropZone] = useState<string | null>(null);
  const [shakeItem, setShakeItem] = useState<string | null>(null);

  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  // Theme support (light / dark)
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    return (localStorage.getItem('vv_theme') as 'light' | 'dark') || 'dark';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('vv_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => (prev === 'light' ? 'dark' : 'light'));
  };

  // Synchronize URL pathname when user navigates in-app, keeping initial/refreshed query, hash & invalid fallback URLs intact
  useEffect(() => {
    const prev = prevRouteStateRef.current;
    const stateChanged =
      prev.showLanding !== showLanding ||
      prev.activeExperiment !== activeExperiment ||
      prev.activeTab !== activeTab;

    prevRouteStateRef.current = { showLanding, activeExperiment, activeTab };

    if (!stateChanged) {
      shouldReplaceUrlRef.current = false;
      return;
    }

    const useReplace = shouldReplaceUrlRef.current;
    shouldReplaceUrlRef.current = false;

    const currentParsed = parseAppRoute(window.location.pathname, window.location.search, import.meta.env.DEV);
    const matchesCurrentUrl =
      currentParsed.isValid &&
      currentParsed.showLanding === showLanding &&
      currentParsed.activeExperiment === activeExperiment &&
      currentParsed.activeTab === activeTab;
    if (matchesCurrentUrl) return;

    const targetPath = buildPathForRoute(showLanding, activeExperiment, activeTab);
    if (window.location.pathname !== targetPath) {
      if (useReplace) {
        window.history.replaceState(null, '', targetPath);
      } else {
        window.history.pushState(null, '', targetPath);
      }
    }
  }, [showLanding, activeExperiment, activeTab]);

  // Restore route state when navigating via browser Back / Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const nextRoute = parseAppRoute(window.location.pathname, window.location.search, import.meta.env.DEV);
      prevRouteStateRef.current = {
        showLanding: nextRoute.showLanding,
        activeExperiment: nextRoute.activeExperiment,
        activeTab: nextRoute.activeTab,
      };
      setExitModalOpen(false);
      setResetModalOpen(false);
      setShowLanding(nextRoute.showLanding);
      setActiveExperiment((prev) => {
        if (prev === 'titration' && nextRoute.activeExperiment !== 'titration') {
          dispatch({ type: 'RESET' });
        }
        return nextRoute.activeExperiment;
      });
      setActiveTab(nextRoute.activeTab);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (activePrivateLabContext) {
      sessionStorage.setItem('vv_active_private_lab_context', JSON.stringify(activePrivateLabContext));
    } else {
      sessionStorage.removeItem('vv_active_private_lab_context');
    }
  }, [activePrivateLabContext]);

  // Ensure teachers are never kept on the student-only 'classes' tab
  useEffect(() => {
    if (user?.role === 'teacher' && activeTab === 'classes') {
      setActiveTab('teacher');
      setActiveExperiment('teacher');
    }
  }, [user?.role, activeTab]);

  // Restrict Progress, Skill Tree & Badges exclusively to student accounts
  useEffect(() => {
    if (authLoading) return;
    if (activeTab === 'progress' && user?.role !== 'student') {
      shouldReplaceUrlRef.current = true;
      if (user?.role === 'teacher') {
        setActiveTab('teacher');
        setActiveExperiment('teacher');
      } else {
        setActiveTab('experiments');
        setActiveExperiment('select');
      }
    }
  }, [authLoading, user?.role, activeTab]);

  // SECURITY: Wait for auth initialization before redirecting unauthorized role routes on reload
  useEffect(() => {
    if (authLoading) return;
    if (activeExperiment === 'admin' && user?.role !== 'admin') {
      shouldReplaceUrlRef.current = true;
      setActiveExperiment('select');
      setActiveTab('experiments');
    }
    if (activeExperiment === 'teacher' && user?.role !== 'teacher' && user?.role !== 'admin') {
      shouldReplaceUrlRef.current = true;
      setActiveExperiment('select');
      setActiveTab('experiments');
    }
    if (activeExperiment === 'conservation-vr' && user?.role !== 'admin' && !isDevVR) {
      shouldReplaceUrlRef.current = true;
      setActiveExperiment('select');
      setActiveTab('experiments');
    }
  }, [activeExperiment, user?.role, authLoading, isDevVR]);

  // Automatically open pre-lab Safety Briefing when entering an experiment
  useEffect(() => {
    const isActualExperiment =
      !showLanding &&
      activeExperiment !== 'select' &&
      activeExperiment !== 'admin' &&
      activeExperiment !== 'teacher' &&
      activeExperiment !== 'auth';

    if (isActualExperiment) {
      setHeaderSafetyModalOpen(true);
    } else {
      setHeaderSafetyModalOpen(false);
    }
  }, [activeExperiment, showLanding]);

  // Warn when user attempts to exit platform (close tab, reload page, navigate away) during an experiment
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      const isActualExperiment =
        !showLanding &&
        activeExperiment !== 'select' &&
        activeExperiment !== 'admin' &&
        activeExperiment !== 'teacher' &&
        activeExperiment !== 'auth';

      if (isActualExperiment) {
        e.preventDefault();
        e.returnValue = '';
        return '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [activeExperiment, showLanding]);

  // dnd-kit sensors: pointer (mouse) + touch
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: { distance: 5 },
  });
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: { delay: 100, tolerance: 5 },
  });
  const sensors = useSensors(pointerSensor, touchSensor);

  // Prefer exact cursor pointer hit-testing over dropzones, falling back to rect intersection
  const titrationCollisionDetection: CollisionDetection = useCallback((args) => {
    const pointerCollisions = pointerWithin(args);
    if (pointerCollisions.length > 0) {
      return pointerCollisions;
    }
    return rectIntersection(args);
  }, []);

  // Responsive
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  // Clear mistake messages after delay
  useEffect(() => {
    if (mistakeMessage) {
      const timer = setTimeout(() => setMistakeMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [mistakeMessage]);

  // ── Drag handlers ──
  const handleDragStart = useCallback((event: DragStartEvent) => {
    if (isTitrationAnimating(state)) return;
    setActiveDragId(event.active.id as string);
    setMistakeMessage(null);
  }, [state]);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    setActiveDropZone(event.over ? (event.over.id as string) : null);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveDragId(null);
      setActiveDropZone(null);

      if (!over) return;
      if (isTitrationAnimating(state)) return;

      const itemId = active.id as string;
      const zoneId = over.id as string;

      // Validate the drop
      const validation = canDropOnZone(itemId, zoneId);
      if (!validation.allowed) {
        setMistakeMessage(validation.message);
        // Shake animation
        setShakeItem(itemId);
        setTimeout(() => setShakeItem(null), 500);
        return;
      }

      // ── Handle valid drops by zone ──

      // Retort Stand → bench
      if (zoneId === DROP_ZONES.STAND && itemId === DRAG_ITEMS.RETORT_STAND) {
        if (state.standPlaced) {
          setMistakeMessage('The retort stand is already placed on the bench.');
          return;
        }
        dispatch({ type: 'PLACE_STAND' });
        return;
      }

      // White Tile → stand base
      if (zoneId === DROP_ZONES.BASE && itemId === DRAG_ITEMS.WHITE_TILE) {
        if (state.tilePlaced) {
          setMistakeMessage('The white porcelain tile is already placed on the stand base.');
          return;
        }
        dispatch({ type: 'PLACE_TILE' });
        return;
      }

      // Flask → base (after white tile)
      if (zoneId === DROP_ZONES.BASE && itemId === DRAG_ITEMS.FLASK) {
        if (!state.tilePlaced) {
          setMistakeMessage('Place the White Porcelain Tile on the stand base first for clear faint-pink endpoint contrast.');
          return;
        }
        if (state.flaskPlaced) {
          setMistakeMessage('The 250 mL conical flask is already placed below the burette.');
          return;
        }
        dispatch({ type: 'PLACE_FLASK' });
        return;
      }

      // Burette → clamp
      if (zoneId === DROP_ZONES.CLAMP && itemId === DRAG_ITEMS.BURETTE) {
        if (state.buretteMounted) {
          setMistakeMessage('The 50 mL burette is already clamped vertically on the retort stand.');
          return;
        }
        dispatch({ type: 'MOUNT_BURETTE' });
        return;
      }

      // Wash Bottle → Flask (distilled water rinse)
      if (zoneId === DROP_ZONES.FLASK_ZONE && itemId === DRAG_ITEMS.WASH_BOTTLE) {
        if (state.flaskRinsed) {
          setMistakeMessage('The conical flask has already been rinsed with distilled water.');
          return;
        }
        dispatch({ type: 'RINSE_FLASK_START' });
        setTimeout(() => dispatch({ type: 'RINSE_FLASK_END' }), 1200);
        return;
      }

      // Small Beaker → Bench
      if (zoneId === DROP_ZONES.BEAKER_BENCH_ZONE && itemId === DRAG_ITEMS.BEAKER) {
        if (!state.flaskRinsed) {
          setMistakeMessage('Rinse the conical flask with the Distilled Water Wash Bottle first.');
          return;
        }
        if (state.beakerPlaced) {
          setMistakeMessage('The small beaker is already placed on the bench.');
          return;
        }
        dispatch({ type: 'PLACE_BEAKER' });
        return;
      }

      // Unknown HCl bottle → Small Beaker mouth
      if (zoneId === DROP_ZONES.BEAKER_MOUTH_ZONE && itemId === DRAG_ITEMS.HCL_BOTTLE) {
        if (!state.beakerPlaced) {
          setMistakeMessage('Place the Small Beaker on the bench first before pouring the HCl sample.');
          return;
        }
        if (state.beakerHasHcl) {
          setMistakeMessage('The small beaker already contains the unknown HCl sample.');
          return;
        }
        dispatch({ type: 'POUR_HCL_BEAKER_START' });
        setTimeout(() => dispatch({ type: 'POUR_HCL_BEAKER_END' }), 1300);
        return;
      }

      // Legacy HCl Stock bottle → Bench (compatibility)
      if (zoneId === DROP_ZONES.HCL_BENCH_ZONE && itemId === DRAG_ITEMS.HCL_BOTTLE) {
        dispatch({ type: 'PLACE_HCL' });
        return;
      }

      // Volumetric Pipette → HCl Sample Beaker (Step 1: measure 25.0 mL HCl to calibration mark)
      if (zoneId === DROP_ZONES.BEAKER_MOUTH_ZONE && itemId === DRAG_ITEMS.PIPETTE) {
        if (!state.beakerHasHcl) {
          setMistakeMessage('Pour the unknown HCl sample into the small beaker first.');
          return;
        }
        if (state.pipetteFilled) {
          setMistakeMessage('25.0 mL HCl is already measured! Now drag the 25 mL Volumetric Pipette onto the Conical Flask.');
          return;
        }
        if (state.acidMeasured) {
          setMistakeMessage('25.0 mL HCl has already been measured and transferred into the conical flask.');
          return;
        }
        dispatch({ type: 'FILL_PIPETTE_START' });
        setTimeout(() => dispatch({ type: 'FILL_PIPETTE_END' }), 1500);
        return;
      }

      // Pipette → HCl bottle (compatibility)
      if (zoneId === DROP_ZONES.HCL_BOTTLE_ZONE && itemId === DRAG_ITEMS.PIPETTE) {
        if (state.pipetteFilled) {
          setMistakeMessage('Pipette is already filled with 25.0 mL HCl.');
          return;
        }
        dispatch({ type: 'FILL_PIPETTE_START' });
        setTimeout(() => dispatch({ type: 'FILL_PIPETTE_END' }), 1500);
        return;
      }

      // Volumetric Pipette → Conical Flask (Step 2: transfer measured 25.0 mL HCl)
      if (zoneId === DROP_ZONES.FLASK_ZONE && itemId === DRAG_ITEMS.PIPETTE) {
        if (state.acidMeasured) {
          setMistakeMessage('25.0 mL HCl has already been transferred into the conical flask.');
          return;
        }
        const check = canDispensePipette(state.pipetteFilled);
        if (!check.allowed) {
          setMistakeMessage(check.message);
          return;
        }
        dispatch({ type: 'DISPENSE_PIPETTE_START' });
        setTimeout(() => dispatch({ type: 'DISPENSE_PIPETTE_END' }), 1650);
        return;
      }

      // NaOH bottle → burette top opening (direct fill to 0.00 mL initial reading)
      if (zoneId === DROP_ZONES.BURETTE_TOP && itemId === DRAG_ITEMS.NAOH_BOTTLE) {
        if (!state.buretteMounted) {
          setMistakeMessage('Mount the 50 mL burette onto the retort stand clamp first.');
          return;
        }
        if (state.buretteFilled) {
          setMistakeMessage('The burette is already filled with 0.100 M NaOH to 0.00 mL.');
          return;
        }
        dispatch({ type: 'FILL_BURETTE_START' });
        setTimeout(() => dispatch({ type: 'FILL_BURETTE_END' }), 1500);
        return;
      }

      // Indicator → flask (Animate 2–3 drops into flask; remains colourless)
      if (zoneId === DROP_ZONES.FLASK_ZONE && itemId === DRAG_ITEMS.INDICATOR) {
        if (!state.acidMeasured) {
          setMistakeMessage('Transfer 25.0 mL HCl into the conical flask before adding phenolphthalein indicator.');
          return;
        }
        if (!state.buretteFilled || !state.bubbleRemoved) {
          setMistakeMessage('Finish filling the burette and removing air bubbles from the tip before adding indicator.');
          return;
        }
        if (state.hasIndicator) {
          setMistakeMessage('2–3 drops of phenolphthalein indicator have already been added.');
          return;
        }
        dispatch({ type: 'ADD_INDICATOR_START' });
        setTimeout(() => dispatch({ type: 'ADD_INDICATOR_END' }), 2000);
        return;
      }
    },
    [state, dispatch]
  );

  // ── Mark Endpoint validation ──
  const handleMarkEndpoint = useCallback(() => {
    const eqMl = getEquivalenceVolumeMl(state.unknownHclMolarity, state.naohMolarity);
    const result = canMarkEndpoint(state.volumeAdded, eqMl, state.pinkPersisted30s);
    if (!result.allowed) {
      setMistakeMessage(result.message);
      return;
    }
    if (result.message) {
      setMistakeMessage(result.message);
    }
    dispatch({ type: 'MARK_ENDPOINT' });
  }, [state.volumeAdded, state.unknownHclMolarity, state.naohMolarity, state.pinkPersisted30s, dispatch]);

  const handleLaunchPrivateExperiment = (experimentId: string, lab: PrivateLab, attemptNumber: number) => {
    if (lab.isLocked && user?.role !== 'teacher' && user?.role !== 'admin') {
      setLockedLabNotice(
        `This classroom lab (${lab.title}) is currently locked by your teacher. You can begin the practical once the teacher unlocks it.`
      );
      return;
    }
    setActivePrivateLabContext({ lab, attemptNumber });
    if (experimentId === 'titration') {
      setActiveExperiment('titration');
      dispatch({ type: 'RESET' });
      dispatch({ type: 'START_EXPERIMENT' });
    } else if (experimentId === 'conservation' || experimentId === 'conservation-of-mass') {
      setActiveExperiment('conservation-of-mass');
    } else {
      setActiveExperiment(experimentId);
    }
  };

  const handleSelectExperiment = (id: 'titration' | 'conservation' | 'conservation-of-mass') => {
    setActivePrivateLabContext(null);
    if (id === 'conservation') {
      setActiveExperiment('conservation-of-mass');
    } else {
      setActiveExperiment(id);
    }
    if (id === 'titration') {
      dispatch({ type: 'RESET' });
      dispatch({ type: 'START_EXPERIMENT' });
    }
  };

  const handleBackToSelector = () => {
    setActiveExperiment('select');
    setActivePrivateLabContext(null);
    sessionStorage.removeItem('vv_active_private_lab_context');
    dispatch({ type: 'RESET' });
  };

  const handleExitRequest = () => {
    const isActualExperiment =
      !showLanding &&
      activeExperiment !== 'select' &&
      activeExperiment !== 'admin' &&
      activeExperiment !== 'teacher' &&
      activeExperiment !== 'auth';

    if (isActualExperiment) {
      setExitModalOpen(true);
    } else {
      handleBackToSelector();
    }
  };

  const handleConfirmReset = () => {
    setResetModalOpen(false);
    if (activeExperiment === 'titration') {
      dispatch({ type: 'RESET' });
      dispatch({ type: 'START_EXPERIMENT' });
    } else {
      setLabResetNonce((prev) => prev + 1);
    }
  };

  const currentStepIndex = STEP_ORDER.indexOf(state.step);
  const showFullLab = activeExperiment === 'titration' && state.step !== Step.SELECT && state.step !== Step.CALCULATION && state.step !== Step.RESULTS;

  // Drag overlay label
  const getDragLabel = (id: string) => {
    const labels: Record<string, { icon: string; label: string }> = {
      [DRAG_ITEMS.RETORT_STAND]: { icon: '🏗️', label: t('apparatus.retortStand', 'Retort Stand & Clamp') },
      [DRAG_ITEMS.WHITE_TILE]: { icon: '⬜', label: t('apparatus.whiteTile', 'White Porcelain Tile') },
      [DRAG_ITEMS.BURETTE]: { icon: '🧪', label: t('apparatus.burette', '50 mL Calibrated Burette') },
      [DRAG_ITEMS.FLASK]: { icon: '⚗️', label: t('apparatus.flask', '250 mL Conical Flask') },
      [DRAG_ITEMS.WASH_BOTTLE]: { icon: '💦', label: t('apparatus.washBottle', 'Wash Bottle (Distilled H₂O)') },
      [DRAG_ITEMS.BEAKER]: { icon: '🥛', label: t('apparatus.smallBeaker', 'Small Beaker (HCl Sample)') },
      [DRAG_ITEMS.PIPETTE]: { icon: '💉', label: t('apparatus.pipette', '25 mL Volumetric Pipette') },
      [DRAG_ITEMS.PIPETTE_FILLER]: { icon: '🔴', label: t('apparatus.pipetteFiller', 'Pipette Filler Bulb') },
      [DRAG_ITEMS.FUNNEL]: { icon: '🔻', label: t('apparatus.funnel', 'Burette Filling Funnel') },
      [DRAG_ITEMS.HCL_BOTTLE]: { icon: '🧴', label: t('apparatus.unknownHclBottle', 'Unknown HCl Solution') },
      [DRAG_ITEMS.NAOH_BOTTLE]: { icon: '🫧', label: t('apparatus.naohBottle', '0.100 M NaOH (Standard)') },
      [DRAG_ITEMS.INDICATOR]: { icon: '💧', label: t('apparatus.indicator', 'Phenolphthalein Dropper') },
    };
    return labels[id] || { icon: '📦', label: id };
  };

  // Get experiment-specific header info
  const getHeaderInfo = () => {
    if (activePrivateLabContext) {
      const expTitle = getExperimentById(activeExperiment)?.title || (activeExperiment === 'titration' ? 'Acid-Base Titration' : activeExperiment === 'conservation' ? 'Conservation of Mass' : activeExperiment);
      return {
        subtitle: `🏫 ${activePrivateLabContext.lab.title} — ${expTitle}`,
        color: '#0284c7',
      };
    }
    if (activeExperiment === 'admin') {
      return { subtitle: t('nav.adminPanel', '🛡️ Admin & Moderator Command Center'), color: '#7c3aed' };
    }
    if (activeExperiment === 'teacher') {
      return { subtitle: t('nav.teacherPortal', '👨‍🏫 Teacher & Faculty Portal'), color: '#0284c7' };
    }
    if (activeExperiment === 'conservation' || activeExperiment === 'conservation-of-mass') {
      return { subtitle: getLocalizedExperimentTitle('conservation-of-mass', language, 'Conservation of Mass'), color: '#059669' };
    }
    if (activeExperiment === 'conservation-vr') {
      return { subtitle: `🥽 ${getLocalizedExperimentTitle('conservation-of-mass', language, 'Conservation of Mass')} (3D VR Lab)`, color: '#059669' };
    }
    if (activeExperiment === 'titration') {
      return { subtitle: getLocalizedExperimentTitle('titration', language, 'Acid-Base Titration'), color: '#2563eb' };
    }
    if (activeExperiment !== 'select') {
      const engineExp = getExperimentById(activeExperiment);
      if (engineExp) {
        return { subtitle: getLocalizedExperimentTitle(activeExperiment, language, engineExp.title), color: engineExp.themeColor };
      }
    }
    return { subtitle: t('brand.tagline', 'Interactive Chemistry Lab'), color: '#2563eb' };
  };

  const headerInfo = getHeaderInfo();

  const handleNavigateToAuth = (role: 'student' | 'teacher' = 'student') => {
    setAuthRole(role);
    setActiveExperiment('auth');
  };

  // ── 1. Landing Page (Always the direct opening screen for the platform) ──
  if (showLanding) {
    return (
      <>
        <LandingPage
          onEnterApp={() => {
            setShowLanding(false);
            setActiveTab('experiments');
            setActiveExperiment('select');
          }}
          onOpenLogin={() => {
            setAuthModalTab('login');
            setAuthModalOpen(true);
          }}
          onOpenTeacherPortal={() => {
            setShowLanding(false);
            setActiveTab('teacher');
            setActiveExperiment('teacher');
          }}
          onStartExperiment={(expId?: string) => {
            setShowLanding(false);
            if (expId) {
              if (expId === 'titration') handleSelectExperiment('titration');
              else if (expId === 'conservation') handleSelectExperiment('conservation');
              else setActiveExperiment(expId);
            } else {
              setActiveExperiment('select');
              setActiveTab('experiments');
            }
          }}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          initialTab={authModalTab}
          onOpenProfileSetup={() => {
            setShowLanding(false);
            setActiveExperiment('select');
            setActiveTab('experiments');
            setProfileSetupOpen(true);
          }}
          onRoleRedirect={(role) => {
            setShowLanding(false);
            if (role === 'admin') {
              setActiveExperiment('admin');
            } else if (role === 'teacher') {
              setActiveExperiment('teacher');
            } else {
              setActiveExperiment('select');
              setActiveTab('experiments');
            }
          }}
        />
        <StudentProfileSetupModal
          isOpen={profileSetupOpen}
          onClose={() => setProfileSetupOpen(false)}
        />
      </>
    );
  }

  // ── 2. Dedicated Authentication Page (Student & Teacher Login) ──
  if (activeExperiment === 'auth') {
    return (
      <AuthPage
        initialRole={authRole}
        theme={theme}
        onToggleTheme={toggleTheme}
        onBackToLab={() => {
          setShowLanding(true);
          setActiveExperiment('select');
          setActiveTab('experiments');
        }}
        onRoleRedirect={(role) => {
          setShowLanding(false);
          if (role === 'admin') {
            setActiveExperiment('admin');
          } else if (role === 'teacher') {
            setActiveExperiment('teacher');
          } else {
            setActiveExperiment('select');
            setActiveTab('experiments');
          }
        }}
        onOpenProfileSetup={() => {
          setShowLanding(false);
          setActiveExperiment('select');
          setActiveTab('experiments');
          setProfileSetupOpen(true);
        }}
      />
    );
  }

  // If in 'select' mode, render the full new Dashboard shell matching the user's mockup
  if (activeExperiment === 'select') {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--bg-primary)' }}>
        {/* ── Left Navigation Sidebar ── */}
        <AppSidebar
          activeTab={activeTab}
          onSelectTab={(tab) => {
            if (tab === 'home') {
              setShowLanding(true);
              setActiveExperiment('select');
            } else if (tab === 'settings') {
              setSettingsModalOpen(true);
            } else if (tab === 'about') {
              setAboutModalOpen(true);
            } else if (tab === 'teacher') {
              setActiveTab('teacher');
              setActiveExperiment('teacher');
            } else if (tab === 'admin') {
              setActiveTab('admin');
              setActiveExperiment('admin');
            } else if (tab === 'sandbox') {
              setActiveExperiment('sandbox-vr');
            } else if (tab === 'auth') {
              handleNavigateToAuth('student');
            } else {
              setActiveTab(tab);
              setActiveExperiment('select');
            }
          }}
          onReturnToLanding={() => {
            setShowLanding(true);
            setActiveExperiment('select');
          }}
          onNavigateToAuth={handleNavigateToAuth}
          onOpenProfileSetup={() => setProfileSetupOpen(true)}
          isMobile={isMobile}
          isOpenMobile={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
        />

        {/* ── Main Workspace Area ── */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, height: '100vh', overflowY: 'auto' }}>
          {/* Top Header */}
          <TopHeader
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            theme={theme}
            onToggleTheme={toggleTheme}
            onOpenAuthModal={() => {
              handleNavigateToAuth('student');
            }}
            onNavigateToAuth={handleNavigateToAuth}
            onOpenAdminPanel={() => setActiveExperiment('admin')}
            onOpenJoinLab={user?.role === 'student' ? () => setJoinLabModalOpen(true) : undefined}
            isMobile={isMobile}
            onToggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            onOpenSettings={() => setSettingsModalOpen(true)}
          />

          {/* Views */}
          <main style={{ flex: 1, padding: isMobile ? '20px 16px' : '32px 36px', boxSizing: 'border-box' }}>
            {activeTab === 'experiments' || activeTab === 'home' ? (
              <ExperimentSelector
                showHeroBanner={false}
                onSelectExperiment={handleSelectExperiment}
                onSelectEngineExperiment={(id) => {
                  setActivePrivateLabContext(null);
                  setActiveExperiment(id);
                }}
                onSelectVR={() => setActiveExperiment('conservation-vr')}
                onGoToNotes={() => setActiveTab('theory-notes')}
                onOpenHowItWorks={() => setHowItWorksModalOpen(true)}
                externalSearchQuery={searchQuery}
              />
            ) : activeTab === 'classes' ? (
              <MyClassesView
                onLaunchPrivateExperiment={handleLaunchPrivateExperiment}
                onOpenTeacherPortal={() => {
                  setActiveTab('teacher');
                  setActiveExperiment('teacher');
                }}
              />
            ) : activeTab === 'theory-notes' ? (
              <TheoryNotesView
                onBackToHome={() => setActiveTab('experiments')}
                onLaunchExperiment={(id) => {
                  if (id === 'titration') handleSelectExperiment('titration');
                  else if (id === 'conservation' || id === 'conservation-of-mass') setActiveExperiment('conservation-of-mass');
                  else setActiveExperiment(id);
                }}
              />
            ) : activeTab === 'progress' ? (
              <ProgressView
                onBackToHome={() => setActiveTab('experiments')}
                onNavigateToAuth={() => handleNavigateToAuth('student')}
                onLaunchExperiment={(id) => {
                  if (id === 'titration') handleSelectExperiment('titration');
                  else if (id === 'conservation' || id === 'conservation-of-mass') setActiveExperiment('conservation-of-mass');
                  else setActiveExperiment(id);
                }}
              />
            ) : null}
          </main>
        </div>

        {/* Global Modals */}
        <SettingsModal
          isOpen={settingsModalOpen}
          onClose={() => setSettingsModalOpen(false)}
          theme={theme}
          onToggleTheme={toggleTheme}
          onOpenProfileEditor={() => {
            setSettingsModalOpen(false);
            setProfileSetupOpen(true);
          }}
        />
        <AboutModal
          isOpen={aboutModalOpen}
          onClose={() => setAboutModalOpen(false)}
        />
        <HowItWorksModal
          isOpen={howItWorksModalOpen}
          onClose={() => setHowItWorksModalOpen(false)}
          onStartExploring={() => {
            setActiveTab('experiments');
            const section = document.getElementById('browse-experiments-section');
            section?.scrollIntoView({ behavior: 'smooth' });
          }}
        />
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          initialTab={authModalTab}
          onOpenProfileSetup={() => setProfileSetupOpen(true)}
          onRoleRedirect={(role) => {
            if (role === 'admin') setActiveExperiment('admin');
            else if (role === 'teacher') setActiveExperiment('teacher');
            else setActiveExperiment('select');
          }}
        />
        <StudentProfileSetupModal
          isOpen={profileSetupOpen}
          onClose={() => setProfileSetupOpen(false)}
        />
        <JoinLabModal
          isOpen={joinLabModalOpen}
          onClose={() => setJoinLabModalOpen(false)}
          onJoinedSuccess={() => {
            setActiveTab('classes');
          }}
        />
      </div>
    );
  }

  // ── When in active experiment mode (simulation, teacher, or admin) ──
  return (
    <div style={{ height: '100vh', maxHeight: '100vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)' }}>
      {/* ── Laboratory Top Header ── */}
      <header
        style={{
          padding: '0 20px',
          height: 54,
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--bg-card)',
          color: 'var(--text-primary)',
          position: 'sticky',
          top: 0,
          zIndex: 100,
          boxShadow: 'var(--shadow-xs)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            id="btn-back-to-selector"
            onClick={handleExitRequest}
            style={{
              all: 'unset',
              cursor: 'pointer',
              fontSize: '0.8125rem',
              fontWeight: 600,
              color: '#2563eb',
              padding: '6px 14px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#2563eb';
              e.currentTarget.style.transform = 'translateX(-2px)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.transform = 'translateX(0)';
            }}
          >
            {t('lab.backToDashboard', '← Back to Dashboard')}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <VirtualVigyanLogo size={28} />
            <div>
              <h1
                style={{
                  fontSize: '0.9375rem',
                  fontWeight: 700,
                  fontFamily: 'var(--font-heading)',
                  lineHeight: 1.2,
                  color: 'var(--text-primary)',
                  margin: 0,
                }}
              >
                VirtualVigyan Lab
              </h1>
              <p
                style={{
                  fontSize: '0.66rem',
                  color: 'var(--text-muted)',
                  fontWeight: 600,
                  margin: 0,
                }}
              >
                {headerInfo.subtitle}
              </p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Step progress indicator — titration */}
          {activeExperiment === 'titration' && state.step !== Step.SELECT && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginRight: 8 }}>
              {STEP_ORDER.map((step, i) => {
                const isCompleted = i < currentStepIndex;
                const isCurrent = i === currentStepIndex;
                return (
                  <div
                    key={step}
                    title={STEP_LABELS[step]}
                    style={{
                      width: isCurrent ? 18 : 6,
                      height: 6,
                      borderRadius: 3,
                      background: isCompleted
                        ? 'var(--accent-teal)'
                        : isCurrent
                          ? 'var(--accent)'
                          : 'var(--border)',
                      transition: 'all 0.3s ease',
                    }}
                  />
                );
              })}
            </div>
          )}

          {/* Safety Center Header Button */}
          {activeExperiment !== 'select' && activeExperiment !== 'admin' && activeExperiment !== 'teacher' && activeExperiment !== 'auth' && (
            <button
              id="btn-top-safety-center"
              onClick={() => setHeaderSafetyModalOpen(true)}
              title={t('safety.subtitle', 'Essential precautions & laboratory safety guidance')}
              aria-label={t('safety.buttonAria', 'Open Experiment Safety Center')}
              style={{
                all: 'unset',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontSize: '0.76rem',
                fontWeight: 700,
                color: '#d97706',
                background: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.35)',
                padding: '5px 11px',
                borderRadius: 'var(--radius-md)',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(245, 158, 11, 0.22)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(245, 158, 11, 0.12)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <span>🛡️</span>
              <span>{t('safety.buttonLabel', 'Safety')}</span>
            </button>
          )}

          {/* Reset Experiment Header Button */}
          {activeExperiment !== 'select' && activeExperiment !== 'admin' && activeExperiment !== 'teacher' && activeExperiment !== 'auth' && (
            <button
              id="btn-top-reset-lab"
              onClick={() => setResetModalOpen(true)}
              title={t('lab.resetExperiment', 'Reset Experiment')}
              aria-label={t('lab.resetExperiment', 'Reset Experiment')}
              style={{
                all: 'unset',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                fontSize: '0.76rem',
                fontWeight: 700,
                color: '#d97706',
                background: 'rgba(245, 158, 11, 0.12)',
                border: '1px solid rgba(245, 158, 11, 0.35)',
                padding: '5px 11px',
                borderRadius: 'var(--radius-md)',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(245, 158, 11, 0.22)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(245, 158, 11, 0.12)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <span>🔄</span>
              <span>{t('lab.resetLab', 'Reset')}</span>
            </button>
          )}

          {/* Language Selector */}
          <LanguageSelector variant="pill" />

          {/* Theme toggle */}
          <button
            id="btn-toggle-theme-lab"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            style={{
              all: 'unset',
              cursor: 'pointer',
              width: 32,
              height: 32,
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.9rem',
              background: 'var(--bg-secondary)',
            }}
          >
            {theme === 'dark' ? '🌙' : '☀️'}
          </button>
        </div>
      </header>

      {/* Main Experiment Content */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          height: 'calc(100vh - 54px)',
          overflowY: (activeExperiment === 'teacher' || activeExperiment === 'admin' || activeExperiment === 'select') ? 'auto' : 'hidden',
          overflowX: 'hidden',
        }}
      >
        {/* Loading indicator while auth session restores on protected routes */}
        {authLoading && (
          activeExperiment === 'admin' ||
          activeExperiment === 'teacher' ||
          (activeExperiment === 'conservation-vr' && !isDevVR)
        ) && (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            Restoring session...
          </div>
        )}

        {/* Admin Command Center (SECURITY: Guarded by user.role === 'admin') */}
        {activeExperiment === 'admin' && user?.role === 'admin' && (
          <AdminPanel
            onLaunchExperiment={(id) => setActiveExperiment(id)}
            onViewAsStudent={() => setActiveExperiment('select')}
          />
        )}

        {/* Teacher Dashboard (SECURITY: Guarded by teacher/admin role) */}
        {activeExperiment === 'teacher' && (user?.role === 'teacher' || user?.role === 'admin') && (
          <TeacherDashboard
            onLaunchExperiment={(id) => setActiveExperiment(id)}
            onNavigateToAuth={handleNavigateToAuth}
          />
        )}

        {/* Experiment Selector */}
        {activeExperiment === 'select' && (
          <ExperimentSelector
            onSelectExperiment={handleSelectExperiment}
            onSelectEngineExperiment={(id) => setActiveExperiment(id)}
            onSelectVR={() => setActiveExperiment('conservation-vr')}
          />
        )}

        {/* Engine-driven Experiments (New Architecture) */}
        {activeExperiment !== 'select' && activeExperiment !== 'admin' && activeExperiment !== 'teacher' && activeExperiment !== 'titration' && activeExperiment !== 'conservation' && activeExperiment !== 'conservation-of-mass' && activeExperiment !== 'conservation-vr' && activeExperiment !== 'sandbox-vr' && (() => {
          const engineConfig = getExperimentById(activeExperiment);
          return engineConfig ? (
            <GenericLab
              key={`${activeExperiment}-${labResetNonce}`}
              config={engineConfig}
              onBackToSelector={handleBackToSelector}
              privateLabContext={activePrivateLabContext || undefined}
            />
          ) : null;
        })()}

        {/* Conservation Experiment (2D Lab) */}
        {(activeExperiment === 'conservation' || activeExperiment === 'conservation-of-mass') && (
          <ConservationExperiment
            key={`conservation-${labResetNonce}`}
            onBackToSelector={handleBackToSelector}
            privateLabContext={activePrivateLabContext || undefined}
          />
        )}

        {/* Conservation Experiment (3D VR Mode) - STRICTLY ADMIN-ONLY (or dev with ?vr=1) */}
        {activeExperiment === 'conservation-vr' && (user?.role === 'admin' || isDevVR) && (
          <ConservationExperiment
            key={`conservation-vr-${labResetNonce}`}
            initialVRMode={true}
            onBackToSelector={handleBackToSelector}
            privateLabContext={activePrivateLabContext || undefined}
          />
        )}

        {/* 3D Chemistry Sandbox */}
        {activeExperiment === 'sandbox-vr' && (
          <SandboxVRLab
            key={`sandbox-vr-${labResetNonce}`}
            onBack={handleBackToSelector}
          />
        )}

        {/* Titration Experiment */}
        {activeExperiment === 'titration' && (
          <DndContext
            sensors={sensors}
            collisionDetection={titrationCollisionDetection}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDragEnd={handleDragEnd}
          >
            {/* CALCULATION screen */}
            {state.step === Step.CALCULATION && (
              <div style={{ flex: 1, height: '100%', minHeight: 0, overflowY: 'auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: 20 }}>
                <div style={{ maxWidth: 620, width: '100%', paddingBottom: 40 }}>
                  <CalculationForm
                    markedVolume={state.titreVolume ?? state.endpointMarkedAt ?? 0}
                    initialReading={state.initialBuretteReading}
                    finalReading={state.finalBuretteReading ?? (state.initialBuretteReading + (state.endpointMarkedAt ?? 0))}
                    naohMolarity={state.naohMolarity}
                    unknownHclMolarity={state.unknownHclMolarity}
                    pinkPersisted30s={state.pinkPersisted30s}
                    hasIndicator={state.hasIndicator}
                    endpointMarked={state.endpointMarkedAt !== null}
                    unswirledMistakeCount={state.mistakes.filter((m) => m.toLowerCase().includes('swirl')).length}
                    savedCalculationSteps={state.calculationSteps}
                    savedVivaSummary={state.vivaSummary}
                    dispatch={dispatch}
                  />
                </div>
              </div>
            )}

            {/* RESULTS screen */}
            {state.step === Step.RESULTS && (
              <div style={{ flex: 1, height: '100%', minHeight: 0, overflowY: 'auto', padding: 20 }}>
                <ResultsScreen
                  state={state}
                  dispatch={dispatch}
                  privateLabContext={activePrivateLabContext || undefined}
                />
              </div>
            )}

            {/* Three-panel lab layout */}
            {showFullLab && (
              <div
                style={{
                  flex: 1,
                  display: 'grid',
                  gridTemplateColumns: isMobile
                    ? '1fr'
                    : `${leftCollapsed ? '48px' : '210px'} 1fr ${rightCollapsed ? '48px' : '280px'}`,
                  gap: 0,
                  minHeight: 0,
                  height: '100%',
                  overflow: 'hidden',
                  transition: 'grid-template-columns 0.2s ease',
                }}
              >
                {/* Left: Toolbox */}
                <div
                  style={{
                    borderRight: isMobile ? 'none' : '1px solid var(--border)',
                    borderBottom: isMobile ? '1px solid var(--border)' : 'none',
                    background: 'var(--bg-card)',
                    order: isMobile ? 1 : 0,
                    height: '100%',
                    minHeight: 0,
                    overflowY: 'auto',
                  }}
                >
                  <Toolbox
                    state={state}
                    isCollapsed={leftCollapsed}
                    onToggleCollapse={() => setLeftCollapsed(!leftCollapsed)}
                  />
                </div>

                {/* Center: Lab bench */}
                <div
                  style={{
                    display: 'flex',
                    padding: 8,
                    order: isMobile ? 0 : 1,
                    background: 'var(--bg-secondary)',
                    height: '100%',
                    minHeight: 0,
                    overflow: 'hidden',
                  }}
                >
                  <LabBench
                    state={state}
                    dispatch={dispatch}
                    activeDropZone={activeDropZone}
                    onMarkEndpoint={handleMarkEndpoint}
                  />
                </div>

                {/* Right: Instructions */}
                <div
                  style={{
                    borderLeft: isMobile ? 'none' : '1px solid var(--border)',
                    borderTop: isMobile ? '1px solid var(--border)' : 'none',
                    background: 'var(--bg-card)',
                    order: 2,
                    height: '100%',
                    minHeight: 0,
                    overflowY: 'auto',
                  }}
                >
                  <InstructionsPanel
                    state={state}
                    dispatch={dispatch}
                    mistakeMessage={mistakeMessage}
                    isCollapsed={rightCollapsed}
                    onToggleCollapse={() => setRightCollapsed(!rightCollapsed)}
                  />
                </div>
              </div>
            )}

            {/* Drag overlay (ghost while dragging) */}
            <DragOverlay>
              {activeDragId ? (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-card)',
                    border: '1.5px solid var(--accent)',
                    opacity: 0.95,
                    cursor: 'grabbing',
                    boxShadow: 'var(--shadow-lg)',
                    animation: shakeItem === activeDragId ? 'shake 0.3s ease' : undefined,
                  }}
                >
                  <span style={{ fontSize: 18 }}>{getDragLabel(activeDragId).icon}</span>
                  <span
                    style={{
                      fontSize: '0.8125rem',
                      fontWeight: 600,
                      color: 'var(--accent)',
                    }}
                  >
                    {getDragLabel(activeDragId).label}
                  </span>
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        )}
      </main>

      {/* Global Authentication & Registration Modal */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authModalTab}
        onOpenProfileSetup={() => setProfileSetupOpen(true)}
        onRoleRedirect={(role) => {
          setShowLanding(false);
          if (role === 'admin') {
            setActiveExperiment('admin');
          } else if (role === 'teacher') {
            setActiveExperiment('teacher');
          } else {
            setActiveExperiment('select');
            setActiveTab('experiments');
          }
        }}
      />
      <StudentProfileSetupModal
        isOpen={profileSetupOpen}
        onClose={() => setProfileSetupOpen(false)}
      />

      {/* Global Laboratory Safety Center Modal */}
      <ExperimentSafetyModal
        isOpen={headerSafetyModalOpen}
        onClose={() => setHeaderSafetyModalOpen(false)}
        experimentId={activeExperiment === 'conservation-vr' || activeExperiment === 'conservation-of-mass' ? 'conservation-of-mass' : activeExperiment}
        experimentTitle={headerInfo.subtitle}
      />

      {/* Exit Experiment Confirmation Modal */}
      <ExitConfirmationModal
        isOpen={exitModalOpen}
        onConfirm={() => {
          setExitModalOpen(false);
          handleBackToSelector();
        }}
        onCancel={() => setExitModalOpen(false)}
      />

      {/* Reset Experiment Global Confirmation Modal */}
      <ResetConfirmationModal
        isOpen={resetModalOpen}
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModalOpen(false)}
      />

      {/* Floating Lab In-Session Leaderboard Status HUD */}
      {activePrivateLabContext && !showLanding && activeExperiment !== 'select' && activeExperiment !== 'admin' && activeExperiment !== 'teacher' && activeExperiment !== 'auth' && (
        <LabFloatingHUD
          lab={activePrivateLabContext.lab}
          currentUserEmail={user?.email}
          onOpenFullLeaderboard={() => setHudLeaderboardModalOpen(true)}
        />
      )}

      {/* In-Session Lab Full Leaderboard Modal */}
      {activePrivateLabContext && hudLeaderboardModalOpen && (
        <LabLeaderboardModal
          isOpen={hudLeaderboardModalOpen}
          lab={activePrivateLabContext.lab}
          onClose={() => setHudLeaderboardModalOpen(false)}
          currentUserEmail={user?.email}
          currentUserRole={user?.role}
        />
      )}

      {/* Locked Lab Notification Modal */}
      {lockedLabNotice && (
        <div
          role="dialog"
          aria-modal="true"
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
            animation: 'fadeIn 0.2s ease-out',
          }}
        >
          <div
            className="clay-card animate-scale-up"
            style={{
              maxWidth: 440,
              width: '100%',
              background: 'var(--bg-card)',
              borderRadius: 18,
              padding: '24px 28px',
              border: '1.5px solid rgba(239, 68, 68, 0.4)',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)',
              textAlign: 'center',
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(239, 68, 68, 0.12)',
                color: '#ef4444',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32,
                margin: '0 auto 16px',
                border: '1px solid rgba(239, 68, 68, 0.3)',
              }}
            >
              🔒
            </div>

            <h3 style={{ margin: '0 0 8px', fontSize: '1.25rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              Lab Locked by Teacher
            </h3>

            <p style={{ margin: '0 0 20px', fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
              {lockedLabNotice}
            </p>

            <button
              onClick={() => setLockedLabNotice(null)}
              style={{
                width: '100%',
                padding: '12px 18px',
                borderRadius: 10,
                background: 'linear-gradient(135deg, #0284c7, #2563eb)',
                color: '#ffffff',
                border: 'none',
                fontWeight: 700,
                fontSize: '0.88rem',
                cursor: 'pointer',
                boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)',
              }}
            >
              Understand & Return
            </button>
          </div>
        </div>
      )}

      {/* AnyConcept AI Chatbot Integration (Experimental Admin-Only Feature) */}
      <ChatbotEmbed
        activeExperiment={activeExperiment}
        theme={theme}
        isAdmin={user?.role === 'admin'}
      />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
