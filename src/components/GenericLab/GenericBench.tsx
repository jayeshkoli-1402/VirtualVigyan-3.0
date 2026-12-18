/**
 * ═══════════════════════════════════════════════════════════════════
 *  GenericBench — Config-driven lab bench with drop zones
 * ═══════════════════════════════════════════════════════════════════
 */

import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { ExperimentConfig, ExperimentState, ExperimentAction, DropZoneConfig, ApparatusConfig } from '../../engine/experimentConfig';
import { getApparatusComponent } from '../../apparatus';
import { getSolutionColor } from '../../engine/chemistryLib';
import { evaluateCondition, createInitialVesselMixture } from '../../engine/experimentRunner';
import { validateDrop } from '../../engine/validationEngine';
import { getChemicalSpecies } from '../../engine/chemicalDatabase';
import { FluidDynamicsLayer } from './FluidDynamicsLayer';
import { ChemicalInspectorModal, type VesselInspectionItem } from './ChemicalInspectorModal';
import { createEmptyMixture } from '../../engine/stoichiometrySolver';
import { useLanguage } from '../../i18n/LanguageContext';

type GenericBenchProps = {
  config: ExperimentConfig;
  state: ExperimentState;
  dispatch: React.Dispatch<ExperimentAction>;
  activeDropZone: string | null;
  activeDragId?: string | null;
  selectedToolId?: string | null;
  onSelectTool?: (id: string) => void;
  onBenchDropAttempt?: (itemId: string, zoneId: string) => void;
};

const GenericBench: React.FC<GenericBenchProps> = ({
  config,
  state,
  dispatch,
  activeDropZone,
  activeDragId = null,
  selectedToolId = null,
  onSelectTool,
  onBenchDropAttempt,
}) => {
  const { t, tDynamic } = useLanguage();
  const [isSwirling, setIsSwirling] = React.useState(false);
  const [isStirring, setIsStirring] = React.useState(false);
  const [stopcockOpen, setStopcockOpen] = React.useState(0);
  const burnerIntensity = state.variables['burnerIntensity'] ?? 1;
  const thermometerOffsetY = state.variables['thermometerOffsetY'] ?? 0;

  // Persisted state to show/hide the dark workbench table surface
  const [showTableSurface, setShowTableSurface] = React.useState<boolean>(() => {
    const stored = localStorage.getItem('vv_show_bench_table');
    return stored !== null ? stored === 'true' : true;
  });

  // Track which placed apparatus is currently hovered to show its title tag cleanly only on hover
  const [hoveredApparatusId, setHoveredApparatusId] = React.useState<string | null>(null);

  const handleToggleTable = React.useCallback(() => {
    setShowTableSurface((prev) => {
      const next = !prev;
      localStorage.setItem('vv_show_bench_table', String(next));
      return next;
    });
  }, []);

  // Sync with state.variables.stopcockOpen if updated by reducer
  React.useEffect(() => {
    if (state.variables.stopcockOpen !== undefined && state.variables.stopcockOpen !== stopcockOpen) {
      setStopcockOpen(state.variables.stopcockOpen);
    }
  }, [state.variables.stopcockOpen, stopcockOpen]);

  // Sync swirling state to global experiment state flags so engine tracks mixing technique
  const handleToggleSwirling = React.useCallback(() => {
    setIsSwirling(prev => {
      const next = !prev;
      dispatch({ type: 'SET_FLAG', payload: { flag: 'swirling', value: next } });
      return next;
    });
  }, [dispatch]);

  // Reset swirling on step transitions
  React.useEffect(() => {
    setIsSwirling(false);
    dispatch({ type: 'SET_FLAG', payload: { flag: 'swirling', value: false } });
  }, [state.currentStepIndex, dispatch]);

  // Pre-titration swirl guidance prompt condition
  const currentStep = config.steps[state.currentStepIndex];
  const isWaterAlkalinityTitration =
    config.id === 'water-alkalinity' &&
    ((currentStep?.id === 'phenolphthalein-titration' &&
      Boolean(state.flags['phenolphthaleinAdded']) &&
      !state.flags['pEndpointReached']) ||
     (currentStep?.id === 'methyl-orange-titration' &&
      Boolean(state.flags['methylOrangeAdded']) &&
      !state.flags['mEndpointReached']));

  const isWaterAcidityTitration =
    config.id === 'water-acidity' &&
    ((currentStep?.id === 'part-a-titration' &&
      Boolean(state.flags['methylOrangeAdded']) &&
      !state.flags['moEndpointReached']) ||
     (currentStep?.id === 'part-b-titration' &&
      Boolean(state.flags['phenolphthaleinAdded']) &&
      !state.flags['phenolEndpointReached']));

  const isAcidValueTitration =
    config.id === 'acid-value-oil' &&
    currentStep?.id === 'titrate-koh' &&
    Boolean(state.flags['indicatorAdded']) &&
    !state.flags['endpointPink'];

  const isWinklerTitration =
    config.id === 'dissolved-oxygen-winkler' &&
    currentStep?.id === 'titrate-do' &&
    Boolean(state.flags['aliquotTransferred']) &&
    !(Boolean(state.flags['paleYellowReached']) && !state.flags['starchAdded']) &&
    !state.flags['endpointColorless'];

  const showSwirlPrompt = (isWaterAlkalinityTitration || isWaterAcidityTitration || isAcidValueTitration || isWinklerTitration) && !isSwirling && stopcockOpen === 0;

  // Burette presence and liquid fill detection (Universal across all practicals; gated until placed for water-acidity / acid-value-oil / dissolved-oxygen-winkler)
  const hasBurette = (config.id === 'water-acidity' || config.id === 'acid-value-oil' || config.id === 'dissolved-oxygen-winkler')
    ? Boolean(state.flags['burettePlaced'] || Object.keys(state.placedApparatus).some(id => id.includes('burette')))
    : Boolean(
        config.apparatus.some(a => a.component === 'Burette') ||
        config.bench.backgroundElements?.some(b => b.component === 'Burette' || b.component === 'BuretteStand') ||
        Object.keys(state.placedApparatus).some(id => id.includes('burette')) ||
        config.steps.some(s => s.id === 'titrating' || s.id.includes('titrat'))
      );

  // Swirlable vessel presence (Conical flask, reaction flask, test tube, beaker, or active titration)
  const hasSwirlableApparatus = (config.id === 'water-acidity' || config.id === 'acid-value-oil' || config.id === 'dissolved-oxygen-winkler')
    ? Boolean(state.flags['flaskPlaced'] || Object.keys(state.placedApparatus).some(id => id.includes('flask')))
    : Boolean(
        hasBurette ||
        config.apparatus.some(a => ['ConicalFlask', 'Flask', 'TestTube', 'Beaker'].includes(a.component)) ||
        Object.keys(state.placedApparatus).some(id => ['flask', 'beaker', 'tube'].some(k => id.toLowerCase().includes(k)))
      );

  // Magnetic stirrer presence (Stirrer plate in apparatus, bench background, or placed items)
  const hasMagneticStirrer = Boolean(
    config.apparatus.some(a => a.component === 'MagneticStirrer') ||
    config.bench.backgroundElements?.some(b => b.component === 'MagneticStirrer') ||
    Object.keys(state.placedApparatus).some(id => id.toLowerCase().includes('stirrer'))
  );

  const isBuretteFilled = Boolean(
    hasBurette && (
      state.flags.buretteFilled === true ||
      state.flags['burette-filled'] === true ||
      ((state.apparatusProps['burette']?.liquidLevel as number ?? 0) > 0)
    ) &&
    state.flags.buretteFilled !== false &&
    state.flags['burette-filled'] !== false
  );

  // Auto-hiding warning state when user attempts to use burette without filling
  const [showBuretteEmptyWarning, setShowBuretteEmptyWarning] = React.useState(false);
  const emptyWarningTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerBuretteEmptyWarning = React.useCallback(() => {
    setShowBuretteEmptyWarning(true);
    if (emptyWarningTimerRef.current) {
      clearTimeout(emptyWarningTimerRef.current);
    }
    emptyWarningTimerRef.current = setTimeout(() => {
      setShowBuretteEmptyWarning(false);
    }, 4000);
  }, []);

  // Cleanup warning timer on unmount
  React.useEffect(() => {
    return () => {
      if (emptyWarningTimerRef.current) {
        clearTimeout(emptyWarningTimerRef.current);
      }
    };
  }, []);

  // Hide empty warning immediately if burette gets filled
  React.useEffect(() => {
    if (isBuretteFilled) {
      setShowBuretteEmptyWarning(false);
      if (emptyWarningTimerRef.current) {
        clearTimeout(emptyWarningTimerRef.current);
      }
    }
  }, [isBuretteFilled]);

  // Listen for burette empty click / action attempts
  React.useEffect(() => {
    const handleEmptyClick = () => {
      triggerBuretteEmptyWarning();
    };
    window.addEventListener('burette_empty_click', handleEmptyClick);
    return () => window.removeEventListener('burette_empty_click', handleEmptyClick);
  }, [triggerBuretteEmptyWarning]);

  // Listen for burette stopcock rotation events from SVG interactive cork handles
  React.useEffect(() => {
    const handler = (e: Event) => {
      const custom = e as CustomEvent<{ open: number; id: string }>;
      if (typeof custom.detail?.open === 'number') {
        if (!hasBurette || !isBuretteFilled) {
          setStopcockOpen(0);
          if (custom.detail.open > 0) {
            triggerBuretteEmptyWarning();
          }
          return;
        }
        const newOpen = custom.detail.open;
        setStopcockOpen(newOpen);
        dispatch({ type: 'SET_STOPCOCK', payload: { apparatusId: 'burette', openAmount: newOpen } });
      }
    };
    window.addEventListener('burette_stopcock_change', handler);
    return () => window.removeEventListener('burette_stopcock_change', handler);
  }, [dispatch, hasBurette, isBuretteFilled, triggerBuretteEmptyWarning]);

  // Keep latest state & interactions in refs so flow interval does not recreate every 100ms
  const latestStateRef = React.useRef(state);
  latestStateRef.current = state;
  const latestInteractionsRef = React.useRef(config.interactions);
  latestInteractionsRef.current = config.interactions;

  // Continuous flow animation and titration variable advancement when stopcock is open
  React.useEffect(() => {
    if (!hasBurette || !isBuretteFilled || stopcockOpen <= 0) return;

    const interval = setInterval(() => {
      dispatch({ type: 'TICK_FLOW', payload: { deltaMs: 100 } });

      const currentState = latestStateRef.current;
      // If there's an active titration interaction in config, trigger titration effects
      for (const inter of latestInteractionsRef.current) {
        if (inter.trigger.type === 'drop' && (inter.trigger.source === 'burette' || inter.trigger.source === 'micro-burette')) {
          const conditionsMet = !inter.conditions || inter.conditions.every(c => evaluateCondition(c, currentState));
          if (conditionsMet && inter.completesAction && !currentState.completedActions.includes(inter.completesAction)) {
            dispatch({ type: 'DROP_ITEM', payload: { itemId: inter.trigger.source, zoneId: inter.trigger.target } });
          }
        }
      }
    }, 100);

    return () => clearInterval(interval);
  }, [stopcockOpen, dispatch, hasBurette, isBuretteFilled]);

  // Responsive scale factor for desktop & tablet
  const benchContainerRef = React.useRef<HTMLDivElement | null>(null);
  const [benchWidth, setBenchWidth] = React.useState(0);
  const [benchHeight, setBenchHeight] = React.useState(0);
  const [windowWidth, setWindowWidth] = React.useState(
    typeof window !== 'undefined' ? window.innerWidth : 1200
  );
  const [windowHeight, setWindowHeight] = React.useState(
    typeof window !== 'undefined' ? window.innerHeight : 760
  );
  React.useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      setWindowHeight(window.innerHeight);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  React.useEffect(() => {
    const el = benchContainerRef.current;
    if (!el) return;
    const updateDimensions = () => {
      if (el.clientWidth > 0) setBenchWidth(el.clientWidth);
      if (el.clientHeight > 0) setBenchHeight(el.clientHeight);
    };
    updateDimensions();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => updateDimensions());
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const fallbackBenchWidth = Math.max(360, windowWidth < 900 ? windowWidth - 24 : windowWidth - 486);
  const effectiveBenchWidth = benchWidth > 0 ? benchWidth : fallbackBenchWidth;
  const fallbackBenchHeight = Math.max(420, windowHeight - 160);
  const effectiveBenchHeight = benchHeight > 0 ? benchHeight : fallbackBenchHeight;

  const benchScale =
    config.id === 'properties-acids-bases' || config.id === 'properties-acetic-acid' || config.id === 'soap-cleaning-action'
      ? Math.max(0.45, Math.min(2.2, effectiveBenchWidth / 640))
      : config.id === 'reactivity-of-metals'
        ? Math.max(0.55, Math.min(1.65, effectiveBenchWidth / 640))
        : config.id === 'chloride-mohr-method'
          ? Math.max(0.58, Math.min(1.38, Math.min(effectiveBenchWidth / 680, effectiveBenchHeight / 560)))
          : config.id === 'ph-metric-titration' || config.id === 'conductometric-titration'
            ? Math.max(0.55, Math.min(1.25, Math.min(effectiveBenchWidth / 680, effectiveBenchHeight / 540)))
          : config.id === 'water-acidity' || config.id === 'acid-value-oil'
            ? Math.max(0.65, Math.min(1.35, Math.min(effectiveBenchWidth / 560, effectiveBenchHeight / 500)))
      : config.id === 'ph-common-samples'
        ? windowWidth < 768
          ? 0.68
          : windowWidth < 1050
            ? 1.1
            : windowWidth < 1280
              ? 1.45
              : 1.7
        : windowWidth < 768
          ? 1.15
          : windowWidth < 1200
            ? 1.45
            : 1.7;

  // Shift the entire Water Alkalinity / Winkler experimental assembly downward together so the
  // top of the burette (opening, 0 mL mark, and scale) is never clipped while keeping
  // apparatus sizes, proportions, and alignment completely unchanged.
  const waterAlkalinityStageOffsetY = React.useMemo(() => {
    if (config.id !== 'water-alkalinity' && config.id !== 'dissolved-oxygen-winkler') return 0;
    const standHalfSpan = 140 * 1.15 * benchScale;
    const buretteTopEdge = 0.32 * effectiveBenchHeight - 140 * benchScale;
    const standTopEdge = 0.38 * effectiveBenchHeight - standHalfSpan;
    const assemblyTop = Math.min(buretteTopEdge, standTopEdge);

    const standBottomEdge = 0.38 * effectiveBenchHeight + standHalfSpan;
    const flaskBottomEdge = 0.64 * effectiveBenchHeight + 56 * benchScale;
    const bodBottomEdge = config.id === 'dissolved-oxygen-winkler'
      ? 0.58 * effectiveBenchHeight + 87.5 * benchScale
      : 0;
    const stopwatchBottomEdge = config.id === 'dissolved-oxygen-winkler'
      ? 0.70 * effectiveBenchHeight + 68 * 0.85 * benchScale
      : 0;
    const assemblyBottom = Math.max(standBottomEdge, flaskBottomEdge, bodBottomEdge, stopwatchBottomEdge);

    const desiredTopMargin = 26;
    const minBottomMargin = 18;
    const minShiftToClearTop = Math.max(0, desiredTopMargin - assemblyTop);
    const comfortableShift = effectiveBenchHeight * 0.09;
    const maxSafeShift = Math.max(0, effectiveBenchHeight - minBottomMargin - assemblyBottom);

    return Math.round(Math.min(Math.max(minShiftToClearTop, comfortableShift), maxSafeShift));
  }, [config.id, effectiveBenchHeight, benchScale]);



  // Compute current solution color
  const solutionColor = getSolutionColor(
    config.chemistry.colorModel,
    state.variables,
    state.flags,
    config.chemistry.colorModelArgs,
  );

  // Determine primary reaction vessel (flask, beaker, viscometer, etc.)
  const vesselComponents = [
    'ConicalFlask',
    'Beaker',
    'BODBottle',
    'TestTube',
    'VolumetricFlask',
    'MeasuringCylinder',
    'OstwaldViscometer',
    'Viscometer',
    'SpecificGravityBottle',
    'SeparatingFunnel',
    'Calorimeter',
  ];

  // Prioritize placed vessel on workbench; fallback to config apparatus
  const placedVesselId = Object.keys(state.placedApparatus).find(id => {
    const app = config.apparatus.find(a => a.id === id);
    return app && vesselComponents.includes(app.component);
  });
  const configVessel = config.apparatus.find(a => vesselComponents.includes(a.component));
  const primaryVesselId = placedVesselId ?? configVessel?.id ?? 'flask';

  // Find all apparatus that hold liquid or chemicals
  const allVesselConfigs = config.apparatus.filter(a => {
    const comp = a.component.toLowerCase();
    return comp.includes('beaker') || comp.includes('flask') || comp.includes('tube') || comp.includes('bottle') || comp.includes('cylinder') || comp.includes('burette');
  });

  const vesselsList: VesselInspectionItem[] = allVesselConfigs.map(a => {
    const isPlaced = Boolean(state.placedApparatus[a.id]);
    const mixture = state.vesselMixtures?.[a.id] ?? createInitialVesselMixture(a, config, state.variables);
    const dynamicProps = state.apparatusProps[a.id] ?? {};
    const label = (dynamicProps.label as string) || a.label;

    let chemicalSummary = '';
    let physicalState = '';
    const isBeakerA = a.id.includes('solution') || a.id.includes('beaker-a') || a.id === 'beaker-1';
    const isBeakerB = a.id.includes('suspension') || a.id.includes('beaker-b') || a.id === 'beaker-2';
    const isBeakerC = a.id.includes('colloid') || a.id.includes('beaker-c') || a.id === 'beaker-3';

    if (isBeakerA) {
      const hasWater = state.flags['hasWaterA'] || state.completedActions.includes('water-added-a');
      const hasSalt = state.flags['hasSalt'] || state.completedActions.includes('solute-added-a');
      const stirred = state.flags['stirredA'] || state.completedActions.includes('stirred-a');
      if (hasSalt && stirred) {
        chemicalSummary = 'Water (50 mL) + Sodium Chloride (NaCl 0.5 g). Fully dissociated Na⁺ & Cl⁻ ions.';
        physicalState = 'True Solution (<1 nm particles). Completely transparent and homogeneous; invisible 650 nm laser path.';
      } else if (hasWater && hasSalt) {
        chemicalSummary = 'Water (50 mL) + Undissolved Salt crystals (NaCl).';
        physicalState = 'Dissolution in progress; needs stirring.';
      } else if (hasWater) {
        chemicalSummary = 'Distilled Water (H₂O, 50 mL).';
        physicalState = 'Pure solvent, clear liquid.';
      } else {
        chemicalSummary = 'Empty vessel.';
        physicalState = 'Clean borosilicate glass.';
      }
    } else if (isBeakerB) {
      const hasWater = state.flags['hasWaterB'] || state.completedActions.includes('water-added-b');
      const hasSoil = state.flags['hasSoil'] || state.completedActions.includes('solute-added-b');
      const stirred = state.flags['stirredB'] || state.completedActions.includes('stirred-b');
      if (hasSoil && stirred) {
        chemicalSummary = 'Water (50 mL) + Fine Garden Soil / Sand grains.';
        physicalState = 'Suspension (>1000 nm particles). Coarse mud sediment gradually settling at bottom; opaque and blocks laser beam.';
      } else if (hasWater && hasSoil) {
        chemicalSummary = 'Water (50 mL) + Soil resting at bottom.';
        physicalState = 'Heterogeneous mixture; unmixed sediment.';
      } else if (hasWater) {
        chemicalSummary = 'Distilled Water (H₂O, 50 mL).';
        physicalState = 'Pure solvent, clear liquid.';
      } else {
        chemicalSummary = 'Empty vessel.';
        physicalState = 'Clean borosilicate glass.';
      }
    } else if (isBeakerC) {
      const hasWater = state.flags['hasWaterC'] || state.completedActions.includes('water-added-c');
      const hasStarch = state.flags['hasStarch'] || state.completedActions.includes('solute-added-c');
      const stirred = state.flags['stirredC'] || state.completedActions.includes('stirred-c');
      if (hasStarch && stirred) {
        chemicalSummary = 'Water (50 mL) + Soluble Starch macromolecules (Amylose & Amylopectin).';
        physicalState = 'Colloid (1–1000 nm particles). Stable translucent sol; scatters 650 nm light brilliantly (Tyndall Effect).';
      } else if (hasWater && hasStarch) {
        chemicalSummary = 'Water (50 mL) + Starch paste resting at bottom.';
        physicalState = 'Colloidal dispersion in progress; needs stirring.';
      } else if (hasWater) {
        chemicalSummary = 'Distilled Water (H₂O, 50 mL).';
        physicalState = 'Pure solvent, clear liquid.';
      } else {
        chemicalSummary = 'Empty vessel.';
        physicalState = 'Clean borosilicate glass.';
      }
    } else if (config.id === 'reactivity-of-metals' && a.component === 'TestTube') {
      const immersed = dynamicProps.immersedMetal as 'al' | 'zn' | 'fe' | 'cu' | undefined;
      const deposited = dynamicProps.depositMetal as 'zn' | 'fe' | 'cu' | undefined;
      const latestEvent = mixture.recentEvents?.[0];
      const liqLevel = Number(dynamicProps.liquidLevel ?? 0);

      if (liqLevel <= 0 || mixture.volumeMl <= 0.1) {
        chemicalSummary = 'Clean, rinsed empty test tube.';
        physicalState = 'Ready for fresh salt solution.';
      } else {
        const aqueousIds = Object.entries(mixture.moles)
          .filter(([id, m]) => m > 1e-6 && id !== 'h2o' && !['al', 'zn', 'fe', 'cu'].includes(id))
          .map(([id]) => getChemicalSpecies(id)?.formula ?? id);
        const stripLabelMap: Record<string, string> = {
          al: 'Aluminium strip (Al)',
          zn: 'Zinc strip (Zn)',
          fe: 'Iron strip/nail (Fe)',
          cu: 'Copper strip (Cu)',
        };
        const depositLabelMap: Record<string, string> = {
          cu: 'reddish-brown Copper (Cu) metallic deposit',
          fe: 'dark-grey Iron (Fe) metallic deposit',
          zn: 'dark-grey Zinc (Zn) metallic deposit',
        };
        const aqText = aqueousIds.length > 0 ? aqueousIds.join(' + ') : label;
        const metalText = immersed ? ` + immersed ${stripLabelMap[immersed]}` : '';
        const depositText = deposited ? ` with ${depositLabelMap[deposited]}` : '';
        chemicalSummary = `${aqText} (${mixture.volumeMl.toFixed(0)} mL)${metalText}${depositText}.`;
        physicalState = latestEvent
          ? `Displacement completed (${latestEvent.equation}); no gas bubbles.`
          : immersed
            ? 'No displacement reaction observed; solution and metal surface unchanged.'
            : `Fresh aqueous salt solution (${mixture.volumeMl.toFixed(0)} mL), ready for metal testing.`;
      }
    } else {
      const activeSolutes = Object.entries(mixture.moles)
        .filter(([id, m]) => m > 1e-6 && id !== 'h2o');
      const activePrecipitates = Object.entries(mixture.precipitateGrams || {})
        .filter(([, g]) => g > 0.001);
      const hasLiquidWater = (mixture.moles['h2o'] ?? 0) > 0.001;
      const allNonGasSolid = activeSolutes.length > 0 && activeSolutes.every(([id]) => {
        const s = getChemicalSpecies(id);
        return s?.stateAtRoomTemp === 'solid' || s?.stateAtRoomTemp === 'gas';
      });

      if (activeSolutes.length > 0 || activePrecipitates.length > 0) {
        const descriptions = activeSolutes
          .filter(([id]) => {
            const s = getChemicalSpecies(id);
            return !(s?.stateAtRoomTemp === 'solid' && mixture.precipitateGrams?.[id]);
          })
          .map(([id, m]) => {
            const spec = getChemicalSpecies(id);
            const name = spec?.name ?? id;
            const formula = spec?.formula ? `(${spec.formula})` : '';
            if (spec?.stateAtRoomTemp === 'solid' && !hasLiquidWater) {
              const grams = (m * spec.molarMass).toFixed(2);
              return `${name} ${formula} ${grams} g`.trim();
            }
            if (spec?.stateAtRoomTemp === 'gas') {
              return `${name} ${formula} (evolved gas)`.trim();
            }
            const concM = mixture.volumeMl > 0 ? (m / (mixture.volumeMl / 1000)).toFixed(2) + ' M' : '';
            return `${name} ${formula} ${concM}`.trim();
          });

        for (const [pptId, pptGrams] of activePrecipitates) {
          const pptSpec = getChemicalSpecies(pptId);
          const pptName = pptSpec?.name ?? pptId;
          const pptFormula = pptSpec?.formula ? `(${pptSpec.formula})` : '';
          descriptions.push(`${pptName} ${pptFormula} ${pptGrams.toFixed(2)} g↓`.trim());
        }

        chemicalSummary = descriptions.join(' + ');
        if (mixture.volumeMl > 0 && hasLiquidWater) {
          chemicalSummary += ` (${mixture.volumeMl.toFixed(0)} mL)`;
        }
      } else if (mixture.volumeMl > 0) {
        chemicalSummary = `Distilled Water (H₂O, ${mixture.volumeMl.toFixed(0)} mL). Neutral solvent.`;
      } else {
        chemicalSummary = 'Clean, dry apparatus. Ready for reagents.';
      }

      if (hasLiquidWater && mixture.volumeMl > 0) {
        const ph = mixture.pH;
        const phDesc = ph < 6.9 ? 'Acidic' : ph > 7.1 ? 'Alkaline' : 'Neutral';
        const pptDesc = activePrecipitates.length > 0 ? ', solid precipitate present' : '';
        physicalState = `Aqueous liquid phase (pH ${ph.toFixed(2)} ${phDesc}, ${mixture.temperatureC.toFixed(1)} °C${pptDesc})`;
      } else if (allNonGasSolid || activePrecipitates.length > 0) {
        physicalState = `Solid crystalline/powder phase (Dry, ${mixture.temperatureC.toFixed(1)} °C)`;
      } else if (mixture.volumeMl > 0) {
        const ph = mixture.pH;
        const phDesc = ph < 6.9 ? 'Acidic' : ph > 7.1 ? 'Alkaline' : 'Neutral';
        physicalState = `Aqueous liquid phase (pH ${ph.toFixed(2)} ${phDesc}, ${mixture.temperatureC.toFixed(1)} °C)`;
      } else {
        physicalState = 'Empty / Dry';
      }
    }

    return {
      id: a.id,
      label,
      component: a.component,
      isPlaced,
      mixture,
      chemicalSummary,
      physicalState,
      volumeMl: mixture.volumeMl > 0 ? mixture.volumeMl : ((dynamicProps.liquidLevel as number ?? 0) * 100),
      ph: mixture.pH,
    };
  });

  const hasBottomBarContent = Boolean(
    hasSwirlableApparatus ||
    hasMagneticStirrer ||
    hasBurette ||
    (primaryVesselId && Boolean(config?.chemistry?.reaction)) ||
    showSwirlPrompt ||
    Boolean(state.flags.buretteEmpty || (!state.flags.buretteFilled && hasBurette && ((state.apparatusProps['burette']?.liquidLevel as number ?? 0) <= 0.02))) ||
    stopcockOpen > 0
  );

  return (
    <div
      ref={benchContainerRef}
      style={{
        flex: 1,
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
        background: 'radial-gradient(ellipse at 50% 30%, var(--bg-card) 0%, var(--bg-inset) 60%, var(--bg-secondary) 100%)',
        border: '1px solid var(--border)',
        overflow: 'hidden',
        minHeight:
          config.id === 'reactivity-of-metals' && windowWidth < 768
            ? 380
            : config.id === 'ph-metric-titration' || config.id === 'conductometric-titration' || config.id === 'chloride-mohr-method'
              ? windowWidth < 768
                ? 420
                : 0
              : 520,
      }}
    >
      {/* ── Realistic Lab Workbench Table Surface ── */}
      {showTableSurface && (
        <div
          id="bench-table-surface"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '28%',
            background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
            borderTop: '2px solid rgba(255, 255, 255, 0.2)',
            boxShadow: 'inset 0 8px 16px rgba(0, 0, 0, 0.4)',
            zIndex: 1,
            animation: 'fadeIn 0.25s ease-out',
          }}
        >
          {/* Tabletop depth / glossy reflection plane */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '20px',
              background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.02) 100%)',
              borderBottom: '1px solid rgba(0, 0, 0, 0.4)',
            }}
          />

          {/* Specular front edge highlight */}
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'linear-gradient(90deg, transparent 5%, rgba(255, 255, 255, 0.3) 25%, rgba(255, 255, 255, 0.6) 50%, rgba(255, 255, 255, 0.3) 75%, transparent 95%)',
            }}
          />

          {/* Cabinet / Drawer Grooves on table apron */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-around',
              alignItems: 'center',
              height: '100%',
              paddingTop: '20px',
              opacity: 0.15,
              pointerEvents: 'none',
            }}
          >
            <div style={{ width: '28%', height: '55%', border: '1px solid #94a3b8', borderRadius: 4, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <div style={{ width: '30%', height: 4, background: '#94a3b8', borderRadius: 2 }} />
            </div>
            <div style={{ width: '28%', height: '55%', border: '1px solid #94a3b8', borderRadius: 4, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <div style={{ width: '30%', height: 4, background: '#94a3b8', borderRadius: 2 }} />
            </div>
            <div style={{ width: '28%', height: '55%', border: '1px solid #94a3b8', borderRadius: 4, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <div style={{ width: '30%', height: 4, background: '#94a3b8', borderRadius: 2 }} />
            </div>
          </div>
        </div>
      )}

      {/* ── High-Fidelity Fluid Dynamics & Pouring Physics Simulation ── */}
      <div
        style={
          waterAlkalinityStageOffsetY
            ? {
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                zIndex: 25,
                transform: `translateY(${waterAlkalinityStageOffsetY}px)`,
              }
            : { display: 'contents' }
        }
      >
        <FluidDynamicsLayer
          config={config}
          state={state}
          solutionColor={solutionColor}
          benchScale={benchScale}
        />
      </div>

      {/* ── Active Reaction Observation Banner (Positioned in top-left empty space) ── */}
      {config.steps[state.currentStepIndex]?.id === 'observe' && (
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: 14,
            zIndex: 30,
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(240, 249, 255, 0.98))',
            border: '1.5px solid #0284c7',
            borderRadius: 'var(--radius-lg)',
            padding: '10px 16px',
            boxShadow: '0 10px 25px -5px rgba(2, 132, 199, 0.25), 0 4px 10px rgba(0, 0, 0, 0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            animation: 'fadeIn 0.3s ease-out',
            maxWidth: '360px',
          }}
        >
          <div
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              background: 'rgba(2, 132, 199, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 18,
              flexShrink: 0,
            }}
          >
            🫧
          </div>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {tDynamic('Reaction Active • Vigorous Effervescence')}
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
              {tDynamic('H₂ gas bubbles are rapidly evolving. Zinc dissolves forming ZnSO₄ solution.')}
            </div>
          </div>
          {config.steps[state.currentStepIndex]?.advanceMode === 'button' && (
            <button
              id="btn-bench-advance"
              className="btn-primary"
              onClick={() => {
                dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'advance-step' } });
                dispatch({ type: 'ADVANCE_STEP' });
              }}
              style={{
                fontSize: '0.75rem',
                padding: '6px 14px',
                whiteSpace: 'nowrap',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
              }}
            >
              {t('common.continue')} →
            </button>
          )}
        </div>
      )}

      {/* ── Stability & Settling Observation Banner (True Solution, Suspension & Colloid) ── */}
      {config.steps[state.currentStepIndex]?.id === 'observe-stability' && (
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: 14,
            zIndex: 30,
            background: 'linear-gradient(135deg, rgba(254, 243, 199, 0.98), rgba(255, 255, 255, 0.98))',
            border: '1.5px solid #d97706',
            borderRadius: 'var(--radius-lg)',
            padding: '10px 16px',
            boxShadow: '0 10px 25px -5px rgba(217, 119, 6, 0.25), 0 4px 10px rgba(0, 0, 0, 0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            animation: 'fadeIn 0.3s ease-out',
            maxWidth: '460px',
          }}
        >
          <div style={{ fontSize: 20 }}>⏳</div>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#b45309', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {state.flags['stabilityObserved']
                ? tDynamic('Settling Observed • Suspension is Unstable')
                : tDynamic('Step 4: Leave Mixtures Undisturbed')}
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
              {state.flags['stabilityObserved']
                ? tDynamic('Soil particles in Beaker B have settled into mud sediment. Beakers A & C remain uniform and stable.')
                : tDynamic('Allow mixtures to stand undisturbed for 5 minutes to test stability.')}
            </div>
          </div>
          {!state.flags['stabilityObserved'] ? (
            <button
              id="btn-bench-settle-action"
              className="btn-primary"
              onClick={() => {
                dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'observe-settling' } });
              }}
              style={{
                fontSize: '0.75rem',
                padding: '6px 14px',
                whiteSpace: 'nowrap',
                background: 'linear-gradient(135deg, #d97706, #b45309)',
                boxShadow: '0 4px 12px rgba(217, 119, 6, 0.3)',
              }}
            >
              ⏳ {tDynamic('Wait 5 Mins (Let Settle)')}
            </button>
          ) : (
            <button
              id="btn-bench-proceed-stability"
              className="btn-primary"
              onClick={() => {
                dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'advance-step' } });
                dispatch({ type: 'ADVANCE_STEP' });
              }}
              style={{
                fontSize: '0.75rem',
                padding: '6px 14px',
                whiteSpace: 'nowrap',
                background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
                boxShadow: '0 4px 12px rgba(37, 99, 235, 0.3)',
              }}
            >
              {config.id === 'true-solution-colloid-suspension' ? tDynamic('Filtration Test') : tDynamic('Tyndall Test')} →
            </button>
          )}
        </div>
      )}

      {/* ── Pop Sound Verified Banner (Positioned in top-left empty space) ── */}
      {state.flags['popSoundHeard'] && config.steps[state.currentStepIndex]?.id === 'test-gas' && (
        <div
          style={{
            position: 'absolute',
            top: 14,
            left: 14,
            zIndex: 30,
            background: 'linear-gradient(135deg, rgba(254, 242, 242, 0.98), rgba(255, 255, 255, 0.98))',
            border: '1.5px solid #ef4444',
            borderRadius: 'var(--radius-lg)',
            padding: '10px 16px',
            boxShadow: '0 10px 25px -5px rgba(239, 68, 68, 0.25), 0 4px 10px rgba(0, 0, 0, 0.08)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            animation: 'fadeIn 0.3s ease-out',
            maxWidth: '360px',
          }}
        >
          <div style={{ fontSize: 20 }}>💥</div>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {tDynamic('POP Sound Observed • H₂ Gas Confirmed!')}
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
              {tDynamic('Hydrogen burns rapidly with a characteristic pop sound.')}
            </div>
          </div>
          <button
            id="btn-bench-proceed"
            className="btn-primary"
            onClick={() => {
              dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'advance-step' } });
              dispatch({ type: 'ADVANCE_STEP' });
            }}
            style={{
              fontSize: '0.75rem',
              padding: '6px 14px',
              whiteSpace: 'nowrap',
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
            }}
          >
            {t('bench.proceedToQuestions')}
          </button>
        </div>
      )}

      {/* ── Winkler DO: Stopper, Invert/Shake, 5-Min Settling, Acidification & 200 mL Aliquot Transfer Banner ── */}
      {config.id === 'dissolved-oxygen-winkler' &&
        (currentStep?.id === 'stopper-mix-settle' || currentStep?.id === 'acidification' || currentStep?.id === 'aliquot-transfer') && (() => {
        const isStep6 = currentStep.id === 'stopper-mix-settle';
        const isStep7 = currentStep.id === 'acidification';
        const isStep8 = currentStep.id === 'aliquot-transfer';
        const stoppered = Boolean(state.flags['bodStoppered']);
        const shaken = Boolean(state.flags['bodShaken']);
        const timing = Boolean(state.flags['timerRunning']);
        const settled = Boolean(state.flags['precipitateSettled']);
        const unstoppered = Boolean(state.flags['bodUnstoppered']);
        const acidified = Boolean(state.flags['acidified']);
        const restoppered = Boolean(state.flags['bodRestoppered']);
        const liberated = Boolean(state.flags['iodineLiberated']);
        const cylinderPlaced = Boolean(state.flags['cylinderPlaced']);
        const aliquotMeasured = Boolean(state.flags['aliquotMeasured']);
        const flaskPlaced = Boolean(state.flags['flaskPlaced']);
        const aliquotTransferred = Boolean(state.flags['aliquotTransferred']);
        const isAnim = Boolean(
          state.animations['isShakingBOD'] ||
          state.animations['isMixingAcidified'] ||
          state.animations['isAcidifying'] ||
          state.animations['isPouring']
        );
        const timerSecs = Math.min(300, Math.round(Number(state.variables['_timerSeconds'] ?? 0)));
        const mm = Math.floor(timerSecs / 60).toString().padStart(2, '0');
        const ss = (timerSecs % 60).toString().padStart(2, '0');
        const stepComplete = (isStep6 && settled) || (isStep7 && liberated) || (isStep8 && aliquotTransferred);

        return (
          <div
            id="winkler-fixation-banner"
            style={{
              position: 'absolute',
              top: 14,
              left: 14,
              zIndex: 30,
              background: 'linear-gradient(135deg, rgba(240, 249, 255, 0.98), rgba(255, 255, 255, 0.98))',
              border: `1.5px solid ${stepComplete ? '#059669' : '#0284c7'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '10px 14px',
              boxShadow: '0 10px 25px -5px rgba(2, 132, 199, 0.22)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              maxWidth: 490,
            }}
          >
            <div style={{ fontSize: 20 }}>
              {isStep6
                ? (settled ? '✅' : timing ? '⏱️' : shaken ? '🧪' : stoppered ? '🔄' : '🔒')
                : isStep7
                  ? (liberated ? '✅' : restoppered ? '🔄' : acidified ? '🔒' : unstoppered ? '💧' : '🔓')
                  : (aliquotTransferred ? '✅' : flaskPlaced ? '⚗️' : aliquotMeasured ? '📏' : cylinderPlaced ? '🫗' : '📏')}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: stepComplete ? '#059669' : '#0369a1', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {isStep6
                  ? settled
                    ? tDynamic('Precipitate Settled (05:00 Complete)')
                    : timing
                      ? tDynamic(`Settling Floc • ${mm}:${ss} / 05:00`)
                      : shaken
                        ? tDynamic('Mixed • Ready for 5-Min Settling')
                        : stoppered
                          ? tDynamic('Stoppered • Invert & Shake Bottle')
                          : tDynamic('Step 6 • Tightly Stopper BOD Bottle')
                  : isStep7
                    ? liberated
                      ? tDynamic('I₂ Liberated • Precipitate Dissolved')
                      : restoppered
                        ? tDynamic('Stopper Replaced • Gently Mix')
                        : acidified
                          ? tDynamic('Acid Added • Replace Stopper')
                          : unstoppered
                            ? tDynamic('Stopper Removed • Add 2 mL Conc. H₂SO₄')
                            : tDynamic('Step 7 • Remove BOD Bottle Stopper')
                    : aliquotTransferred
                      ? tDynamic('200 mL Aliquot Ready in Conical Flask')
                      : flaskPlaced
                        ? tDynamic('Empty Flask Placed • Transfer 200 mL')
                        : aliquotMeasured
                          ? tDynamic('200 mL Measured • Place Conical Flask')
                          : cylinderPlaced
                            ? tDynamic('Cylinder Placed • Measure 200 mL Aliquot')
                            : tDynamic('Step 8 • Place 250 mL Measuring Cylinder')}
              </div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                {isStep6
                  ? settled
                    ? tDynamic('Brown MnO(OH)₂ has settled to the lower portion. Click Continue to acidify.')
                    : timing
                      ? tDynamic('Brown MnO(OH)₂ precipitate is settling toward the lower portion of the bottle...')
                      : shaken
                        ? tDynamic('Start the 5-minute settling timer (or click the Stopwatch on the bench).')
                        : stoppered
                          ? tDynamic('Invert and shake the stoppered BOD bottle to mix MnSO₄ and Alkaline KI thoroughly.')
                          : tDynamic('Seat the ground-glass stopper firmly without trapping air bubbles.')
                  : isStep7
                    ? liberated
                      ? tDynamic('Brown precipitate dissolved completely, liberating clear golden-brown I₂.')
                      : restoppered
                        ? tDynamic('Gently mix the stoppered BOD bottle until all brown precipitate dissolves.')
                        : acidified
                          ? tDynamic('Replace the glass stopper before mixing the acidified solution.')
                          : unstoppered
                            ? tDynamic('Drag 2 mL Conc. H₂SO₄ dropper down the neck of the open BOD bottle.')
                            : tDynamic('Remove the BOD bottle stopper first before adding concentrated H₂SO₄.')
                    : aliquotTransferred
                      ? tDynamic('200 mL liberated I₂ transferred (~100 mL remains in BOD bottle). Click Continue to titrate.')
                      : flaskPlaced
                        ? tDynamic('Pour the measured 200 mL I₂ solution from the cylinder into the conical flask.')
                        : aliquotMeasured
                          ? tDynamic('200 mL mark reached in cylinder. Drag the empty 250 mL Conical Flask onto the bench.')
                          : cylinderPlaced
                            ? tDynamic('Pour 200 mL liberated I₂ solution from the BOD bottle into the measuring cylinder.')
                            : tDynamic('Drag the clean 250 mL Measuring Cylinder from the toolbox onto the bench.')}
              </div>
            </div>

            {isStep6 && !stoppered && (
              <button
                type="button"
                id="btn-winkler-stopper"
                className="btn-primary"
                disabled={isAnim}
                onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'stopper-bod' } })}
                style={{ fontSize: '0.74rem', padding: '6px 12px', whiteSpace: 'nowrap' }}
              >
                🔒 {tDynamic('Stopper Bottle')}
              </button>
            )}
            {isStep6 && stoppered && !shaken && (
              <button
                type="button"
                id="btn-winkler-shake"
                className="btn-primary"
                disabled={isAnim}
                onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'shake-bod' } })}
                style={{ fontSize: '0.74rem', padding: '6px 12px', whiteSpace: 'nowrap' }}
              >
                🔄 {tDynamic(isAnim ? 'Shaking...' : 'Invert & Shake')}
              </button>
            )}
            {isStep6 && shaken && !timing && !settled && (
              <button
                type="button"
                id="btn-winkler-settle"
                className="btn-primary"
                onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'start-settling-timer' } })}
                style={{ fontSize: '0.74rem', padding: '6px 12px', whiteSpace: 'nowrap', background: 'linear-gradient(135deg, #0284c7, #0369a1)' }}
              >
                ⏱️ {tDynamic('Start 5-Min Timer')}
              </button>
            )}
            {isStep7 && !unstoppered && (
              <button
                type="button"
                id="btn-winkler-unstopper"
                className="btn-primary"
                disabled={isAnim}
                onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'unstopper-bod' } })}
                style={{ fontSize: '0.74rem', padding: '6px 12px', whiteSpace: 'nowrap' }}
              >
                🔓 {tDynamic('Remove Stopper')}
              </button>
            )}
            {isStep7 && acidified && !restoppered && (
              <button
                type="button"
                id="btn-winkler-restopper"
                className="btn-primary"
                disabled={isAnim}
                onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'restopper-bod' } })}
                style={{ fontSize: '0.74rem', padding: '6px 12px', whiteSpace: 'nowrap' }}
              >
                🔒 {tDynamic('Replace Stopper')}
              </button>
            )}
            {isStep7 && restoppered && !liberated && (
              <button
                type="button"
                id="btn-winkler-mix-acid"
                className="btn-primary"
                disabled={isAnim}
                onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'mix-acidified' } })}
                style={{ fontSize: '0.74rem', padding: '6px 12px', whiteSpace: 'nowrap', background: 'linear-gradient(135deg, #d97706, #b45309)' }}
              >
                🔄 {tDynamic(isAnim ? 'Mixing...' : 'Gently Mix')}
              </button>
            )}
            {isStep8 && cylinderPlaced && !aliquotMeasured && (
              <button
                type="button"
                id="btn-winkler-pour-cylinder"
                className="btn-primary"
                disabled={isAnim}
                onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'pour-bod-to-cylinder' } })}
                style={{ fontSize: '0.74rem', padding: '6px 12px', whiteSpace: 'nowrap', background: 'linear-gradient(135deg, #d97706, #b45309)' }}
              >
                🫗 {tDynamic(isAnim ? 'Pouring 200 mL...' : 'Pour 200 mL to Cylinder')}
              </button>
            )}
            {isStep8 && aliquotMeasured && flaskPlaced && !aliquotTransferred && (
              <button
                type="button"
                id="btn-winkler-pour-flask"
                className="btn-primary"
                disabled={isAnim}
                onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'pour-cylinder-to-flask' } })}
                style={{ fontSize: '0.74rem', padding: '6px 12px', whiteSpace: 'nowrap', background: 'linear-gradient(135deg, #d97706, #b45309)' }}
              >
                ⚗️ {tDynamic(isAnim ? 'Transferring...' : 'Pour 200 mL to Flask')}
              </button>
            )}
          </div>
        );
      })()}

      {/* ── Acid Value Oil: Water Bath Warm & Cool Control Banner ── */}
      {config.id === 'acid-value-oil' && currentStep?.id === 'warm-and-cool' && Boolean(state.flags['waterBathPlaced']) && !state.flags['sampleWarmed'] && (
        <div
          id="acid-value-warm-bath-banner"
          style={{
            position: 'absolute',
            top: 14,
            left: 14,
            zIndex: 30,
            background: 'linear-gradient(135deg, rgba(255, 247, 237, 0.98), rgba(255, 255, 255, 0.98))',
            border: '1.5px solid #ea580c',
            borderRadius: 'var(--radius-lg)',
            padding: '10px 16px',
            boxShadow: '0 10px 25px -5px rgba(234, 88, 12, 0.22)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            maxWidth: 420,
          }}
        >
          <div style={{ fontSize: 20 }}>♨️</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, color: '#c2410c', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {tDynamic('Water Bath Ready • Dissolve Free Fatty Acids')}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
              {tDynamic('Warm oil–ethanol gently to 60 °C to extract FFAs, then cool to 25 °C.')}
            </div>
          </div>
          <button
            type="button"
            id="btn-warm-cool-oil-bath"
            className="btn-primary"
            onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'warm-sample' } })}
            style={{
              fontSize: '0.74rem',
              padding: '6px 12px',
              whiteSpace: 'nowrap',
              background: 'linear-gradient(135deg, #ea580c, #d97706)',
              boxShadow: '0 4px 12px rgba(234, 88, 12, 0.3)',
            }}
          >
            ♨️ {tDynamic('Warm (60 °C) & Cool')}
          </button>
        </div>
      )}

      {/* ── Viscometry Cleaning & Draining Banner (Step 2) ── */}
      {config.steps[state.currentStepIndex]?.id === 'clean' && (() => {
        const hasChromic = !!state.flags['cleanedChromic'] && ((state.apparatusProps['viscometer']?.liquidLevel as number ?? 0) > 0);
        const isDrained = !!state.flags['chromicDrained'];
        const isCleanedAndDry = !!state.flags['isCleanedAndDry'];

        if (!hasChromic && !isDrained && !isCleanedAndDry) return null;

        return (
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 30,
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(240, 249, 255, 0.98))',
              border: `1.5px solid ${isCleanedAndDry ? '#10b981' : hasChromic ? '#ea580c' : '#0284c7'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '8px 16px',
              boxShadow: '0 10px 25px -5px rgba(2, 132, 199, 0.25), 0 4px 10px rgba(0, 0, 0, 0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              animation: 'fadeIn 0.3s ease-out',
              maxWidth: '92%',
            }}
          >
            <div style={{ fontSize: 18 }}>
              {isCleanedAndDry ? '✅' : hasChromic ? '🧪' : '💨'}
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: isCleanedAndDry ? '#059669' : hasChromic ? '#ea580c' : '#0284c7', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {isCleanedAndDry ? tDynamic('Viscometer Cleaned & Dried') : hasChromic ? tDynamic('Chromic Acid Wash') : tDynamic('Ready For Acetone Rinse')}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                {isCleanedAndDry
                  ? tDynamic('Viscometer is thoroughly cleaned, dry, and ready for test liquid introduction.')
                  : hasChromic
                    ? tDynamic('Viscometer washed with chromic acid. Click below to drain it into the waste jar.')
                    : tDynamic('Chromic acid drained! Now pour Acetone into the broad limb to rinse and dry completely.')}
              </div>
            </div>

            {/* Drain Chromic Acid to Waste Button */}
            {hasChromic && !isCleanedAndDry && (
              <button
                id="btn-drain-chromic"
                className="btn-primary"
                onClick={() => {
                  dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'drain-chromic' } });
                }}
                style={{
                  fontSize: '0.75rem',
                  padding: '6px 14px',
                  whiteSpace: 'nowrap',
                  background: 'linear-gradient(135deg, #ea580c, #c2410c)',
                  boxShadow: '0 4px 12px rgba(234, 88, 12, 0.35)',
                }}
              >
                {t('bench.drainChromic')}
              </button>
            )}
          </div>
        );
      })()}

      {/* ── Viscometry Capillary Flow & Timing Banner ── */}
      {(config.steps[state.currentStepIndex]?.id === 'flow-timing' || config.steps[state.currentStepIndex]?.id === 'water-reference') && (() => {
        const stepId = config.steps[state.currentStepIndex]?.id;
        const isTiming = !!state.flags['timerRunning'];
        const isSample = stepId === 'flow-timing';
        const isCleared = isSample || !!state.flags['viscoCleared'];
        const isCompleted = isSample ? !!state.flags['sampleTimed'] : !!state.flags['waterTimed'];
        const readyAtC = isSample
          ? !!state.flags['suckedAboveMark']
          : (isCleared && !!state.flags['waterIntroduced'] && !!state.flags['suckedAboveMark']);

        const sampleTime = (state.variables['flowTimeSample'] ?? state.variables['_timerSeconds'] ?? 0) as number;
        const waterTime = (state.variables['flowTimeWater'] ?? state.variables['_timerSeconds'] ?? 0) as number;
        const currentTime = isSample ? sampleTime : waterTime;
        const rawProgress = (state.variables['_flowProgress'] ?? 0) as number;
        const flowProg = rawProgress;
        const bulbBProg = Math.max(0, Math.min(1, flowProg));
        const isBelowD = flowProg >= 1.0;
        const isBalanced = flowProg >= 1.5;

        let statusText = '';
        if (isSample) {
          if (isTiming) {
            statusText = isBalanced
              ? `Hydrostatic balance reached at ${sampleTime.toFixed(1)} s! Both limbs equalized. Press Stop Timing.`
              : isBelowD
                ? `Timing Liquid A: ${sampleTime.toFixed(1)} s. Meniscus reached Mark D! Press Stop Timing to record efflux time.`
                : `Timing Liquid A: ${sampleTime.toFixed(1)} s (${Math.round(bulbBProg * 100)}% through Bulb B). Meniscus flowing C → D. Stop once meniscus reaches Mark D.`;
          } else if (isCompleted || sampleTime > 0) {
            statusText = isCompleted
              ? isBalanced
                ? `Both sides balanced at hydrostatic equilibrium (${sampleTime.toFixed(1)} s). You can restart from Mark C, or continue to water reference.`
                : `Liquid A efflux completed to Mark D (${sampleTime.toFixed(1)} s). You can restart from Mark C, or continue to water reference.`
              : `Liquid has not reached Mark D yet (${sampleTime.toFixed(1)} s, ${Math.round(bulbBProg * 100)}% through Bulb B). Resume the flow and continue timing.`;
          } else {
            statusText = 'Liquid A ready above Mark C. Start the stopwatch to begin timing.';
          }
        } else {
          if (!isCleared) {
            statusText = 'Drain Liquid A from viscometer before introducing distilled water.';
          } else if (!state.flags['waterIntroduced']) {
            statusText = 'Introduce distilled water into the broad limb.';
          } else if (!state.flags['suckedAboveMark']) {
            statusText = 'Attach suction tube to capillary limb to draw water above Mark C.';
          } else if (isTiming) {
            statusText = isBalanced
              ? `Hydrostatic balance reached at ${waterTime.toFixed(1)} s! Both limbs equalized. Press Stop Timing.`
              : isBelowD
                ? `Timing Distilled Water: ${waterTime.toFixed(1)} s. Meniscus reached Mark D! Press Stop Timing to record efflux time.`
                : `Timing Distilled Water: ${waterTime.toFixed(1)} s (${Math.round(bulbBProg * 100)}% through Bulb B). Meniscus flowing C → D. Stop once meniscus reaches Mark D.`;
          } else if (isCompleted || waterTime > 0) {
            statusText = isCompleted
              ? isBalanced
                ? `Both sides balanced at hydrostatic equilibrium (${waterTime.toFixed(1)} s). You can restart from Mark C, or continue to calculations.`
                : `Water efflux completed to Mark D (${waterTime.toFixed(1)} s). You can restart from Mark C, or continue to calculations.`
              : `Liquid has not reached Mark D yet (${waterTime.toFixed(1)} s, ${Math.round(bulbBProg * 100)}% through Bulb B). Resume the flow and continue timing.`;
          } else {
            statusText = 'Water ready above Mark C. Start the stopwatch to begin timing.';
          }
        }

        const handleStop = () => {
          const elementId = isSample ? 'stop-sample-flow' : 'stop-water-flow';
          dispatch({ type: 'CLICK_ELEMENT', payload: { elementId } });
        };

        const handleStart = () => {
          const elementId = isSample ? 'start-sample-flow' : 'start-water-flow';
          dispatch({ type: 'CLICK_ELEMENT', payload: { elementId } });
        };

        return (
          <div
            style={{
              position: 'absolute',
              top: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 30,
              background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.98), rgba(240, 249, 255, 0.98))',
              border: `1.5px solid ${isTiming ? '#059669' : isCompleted ? '#10b981' : currentTime > 0 ? '#f59e0b' : '#0284c7'}`,
              borderRadius: 'var(--radius-lg)',
              padding: '8px 16px',
              boxShadow: '0 10px 25px -5px rgba(2, 132, 199, 0.25), 0 4px 10px rgba(0, 0, 0, 0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              animation: 'fadeIn 0.3s ease-out',
              maxWidth: '92%',
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                background: isTiming ? 'rgba(16, 185, 129, 0.15)' : 'rgba(2, 132, 199, 0.12)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
                flexShrink: 0,
              }}
            >
              {isTiming ? '⏱️' : (isCompleted || currentTime > 0) ? '✅' : '🧪'}
            </div>
            <div>
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: isTiming ? '#059669' : '#0284c7', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {isTiming ? tDynamic('Capillary Flow Active • Stopwatch Running') : tDynamic('Viscometer Flow Measurement')}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.3 }}>
                {tDynamic(statusText)}
              </div>
            </div>

            {/* Drain & Clear Viscometer button (Student control before water) */}
            {!isSample && !isCleared && (
              <button
                id="btn-drain-viscometer"
                className="btn-primary"
                onClick={() => {
                  dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'drain-viscometer' } });
                }}
                style={{
                  fontSize: '0.75rem',
                  padding: '6px 14px',
                  whiteSpace: 'nowrap',
                  background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                  boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)',
                }}
              >
                {t('bench.drainLiquidA')}
              </button>
            )}

            {/* Initial Start Timing Button */}
            {!isTiming && !isCompleted && currentTime === 0 && readyAtC && (
              <button
                id={isSample ? 'btn-start-sample-flow' : 'btn-start-water-flow'}
                className="btn-primary"
                onClick={handleStart}
                style={{
                  fontSize: '0.75rem',
                  padding: '6px 14px',
                  whiteSpace: 'nowrap',
                  background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                  boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)',
                }}
              >
                {t('bench.startTiming')}
              </button>
            )}

            {/* Stop Timing Button (Student Can Stop At Any Moment) */}
            {isTiming && (
              <button
                id={isSample ? 'btn-stop-sample-flow' : 'btn-stop-water-flow'}
                className="btn-primary"
                onClick={handleStop}
                style={{
                  fontSize: '0.75rem',
                  padding: '6px 14px',
                  whiteSpace: 'nowrap',
                  background: 'linear-gradient(135deg, #dc2626, #991b1b)',
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.35)',
                }}
              >
                {t('bench.stopTiming')}
              </button>
            )}

            {/* Resume Dropping Button (Student can stop and continue from where they left off, all the way to balance) */}
            {!isTiming && (isCompleted || currentTime > 0) && readyAtC && flowProg < 1.5 && (
              <button
                id={isSample ? 'btn-resume-sample-flow' : 'btn-resume-water-flow'}
                className="btn-primary"
                onClick={handleStart}
                style={{
                  fontSize: '0.75rem',
                  padding: '6px 14px',
                  whiteSpace: 'nowrap',
                  background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                  boxShadow: '0 4px 12px rgba(2, 132, 199, 0.3)',
                }}
              >
                ▶ {t('bench.resumeDropping', 'Resume Dropping')}
              </button>
            )}

            {/* Option to Restart from Mark C if student wants another attempt */}
            {!isTiming && (isCompleted || currentTime > 0) && (
              <button
                id={isSample ? 'btn-retry-sample-flow' : 'btn-retry-water-flow'}
                onClick={() => {
                  const elementId = isSample ? 'retry-sample-flow' : 'retry-water-flow';
                  dispatch({ type: 'CLICK_ELEMENT', payload: { elementId } });
                }}
                style={{
                  fontSize: '0.75rem',
                  padding: '6px 12px',
                  whiteSpace: 'nowrap',
                  background: 'rgba(255, 255, 255, 0.95)',
                  border: '1px solid #cbd5e1',
                  borderRadius: 'var(--radius-md)',
                  color: '#475569',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                ↺ {t('bench.restartMarkC', 'Restart from Mark C')}
              </button>
            )}

            {/* Continue button after student stops timing */}
            {!isTiming && isCompleted && (
              <button
                id="btn-bench-advance"
                className="btn-primary"
                onClick={() => {
                  dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'advance-step' } });
                  dispatch({ type: 'ADVANCE_STEP' });
                }}
                style={{
                  fontSize: '0.75rem',
                  padding: '6px 14px',
                  whiteSpace: 'nowrap',
                  background: 'linear-gradient(135deg, #059669, #047857)',
                  boxShadow: '0 4px 12px rgba(5, 150, 105, 0.3)',
                }}
              >
                {isSample ? t('bench.continueWaterRef', 'Continue to Water Reference →') : t('bench.continueCalcs', 'Continue to Calculations →')}
              </button>
            )}
          </div>
        );
      })()}

      {/* ── Filtration Station & Residue vs Filtrate Observation Toolbar (True Solution, Suspension & Colloid) ── */}
      {config.id === 'true-solution-colloid-suspension' && config.steps[state.currentStepIndex]?.id === 'test-filtration' && (() => {
        const activeFilter = state.flags['filterTargetAll']
          ? 'all'
          : state.flags['filterTargetA']
            ? 'a'
            : state.flags['filterTargetB']
              ? 'b'
              : state.flags['filterTargetC']
                ? 'c'
                : (state.flags['filteredC'] ? 'c' : state.flags['filteredB'] ? 'b' : state.flags['filteredA'] ? 'a' : 'none');
        const filteredA = Boolean(state.flags['filteredA'] || state.completedActions.includes('filtered-a'));
        const filteredB = Boolean(state.flags['filteredB'] || state.completedActions.includes('filtered-b'));
        const filteredC = Boolean(state.flags['filteredC'] || state.completedActions.includes('filtered-c'));
        const allFiltered = filteredA && filteredB && filteredC;

        const handleFilter = (targetId: 'a' | 'b' | 'c' | 'all') => {
          dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: `btn-filter-${targetId}` } });
        };

        const renderFunnelPreview = (sample: 'a' | 'b' | 'c') => {
          const isB = sample === 'b';
          const isC = sample === 'c';
          const filtrateColor = isC ? 'rgba(226, 232, 240, 0.85)' : isB ? 'rgba(214, 228, 240, 0.65)' : 'rgba(224, 242, 254, 0.55)';
          const badge = sample === 'a' ? 'A: True Solution' : isB ? 'B: Suspension' : 'C: Colloid';
          return (
            <div key={sample} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <svg width="78" height="84" viewBox="0 0 80 86" fill="none">
                {/* Filter Funnel Cone & Filter Paper */}
                <polygon points="14,10 66,10 44,40 36,40" fill="rgba(255,255,255,0.92)" stroke="#94a3b8" strokeWidth="1.2" />
                <path d="M 36 40 L 36 58 L 44 55 L 44 40 Z" fill="rgba(226,232,240,0.8)" stroke="#94a3b8" strokeWidth="1" />
                {/* Mud residue trapped on filter paper ONLY for Suspension (Beaker B) */}
                {isB && (
                  <g id={`filter-residue-${sample}`}>
                    <path d="M 24 19 Q 40 28 56 19 L 44 38 L 36 38 Z" fill="#6d3911" opacity="0.92" />
                    <circle cx="34" cy="24" r="1.8" fill="#3e1d08" />
                    <circle cx="43" cy="27" r="2.0" fill="#2b1404" />
                    <circle cx="48" cy="22" r="1.5" fill="#432107" />
                  </g>
                )}
                {/* Dripping filtrate drop */}
                <ellipse cx="40" cy="61" rx="2" ry="3" fill={filtrateColor} />
                {/* Lower filtrate collection beaker */}
                <rect x="24" y="64" width="32" height="19" rx="2" fill="rgba(255,255,255,0.22)" stroke="#94a3b8" strokeWidth="1.1" />
                <rect x="25" y="70" width="30" height="12" rx="1" fill={filtrateColor} />
              </svg>
              <span style={{ fontSize: '0.66rem', fontWeight: 700, color: isB ? '#fdba74' : '#cbd5e1' }}>
                {tDynamic(badge)}
              </span>
              <span style={{ fontSize: '0.62rem', color: isB ? '#fb923c' : '#86efac', fontWeight: 600 }}>
                {isB ? tDynamic('Mud Residue Left') : tDynamic('No Residue')}
              </span>
            </div>
          );
        };

        return (
          <div
            id="filtration-observation-banner"
            style={{
              position: 'absolute',
              top: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 35,
              background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.96))',
              border: '1.5px solid rgba(56, 189, 248, 0.45)',
              borderRadius: 14,
              padding: '10px 16px',
              boxShadow: '0 12px 32px rgba(2, 132, 199, 0.25), 0 4px 14px rgba(0, 0, 0, 0.55)',
              backdropFilter: 'blur(12px)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              maxWidth: '94%',
              color: '#f8fafc',
              animation: 'fadeIn 0.3s ease-out',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 18 }}>🧪</span>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#38bdf8' }}>
                    {tDynamic('Filtration Through Filter Paper (Pore Separation Test)')}
                  </div>
                  <div style={{ fontSize: '0.73rem', color: '#94a3b8' }}>
                    {tDynamic('Drag the Filter Funnel onto each beaker or select below to compare residue vs filtrate.')}
                  </div>
                </div>
              </div>
              {allFiltered && (
                <button
                  id="btn-advance-from-filtration"
                  onClick={() => {
                    dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'advance-step' } });
                    dispatch({ type: 'ADVANCE_STEP' });
                  }}
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '7px 14px',
                    borderRadius: 8,
                    border: 'none',
                    cursor: 'pointer',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: '#ffffff',
                    boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span>{tDynamic('Proceed to Tyndall Test')}</span>
                  <span>➔</span>
                </button>
              )}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                id="btn-filter-a"
                onClick={() => handleFilter('a')}
                style={{
                  fontSize: '0.74rem', fontWeight: 600, padding: '5px 11px', borderRadius: 6, cursor: 'pointer',
                  border: activeFilter === 'a' ? '1.5px solid #38bdf8' : '1px solid rgba(255,255,255,0.16)',
                  background: activeFilter === 'a' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255,255,255,0.06)',
                  color: activeFilter === 'a' ? '#7dd3fc' : '#e2e8f0',
                  display: 'flex', alignItems: 'center', gap: 5,
                }}
              >
                <span>{filteredA ? '✅' : '⚪'}</span>
                <span>{tDynamic('Beaker A (Salt)')}</span>
              </button>
              <button
                id="btn-filter-b"
                onClick={() => handleFilter('b')}
                style={{
                  fontSize: '0.74rem', fontWeight: 600, padding: '5px 11px', borderRadius: 6, cursor: 'pointer',
                  border: activeFilter === 'b' ? '1.5px solid #38bdf8' : '1px solid rgba(255,255,255,0.16)',
                  background: activeFilter === 'b' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255,255,255,0.06)',
                  color: activeFilter === 'b' ? '#7dd3fc' : '#e2e8f0',
                  display: 'flex', alignItems: 'center', gap: 5,
                }}
              >
                <span>{filteredB ? '✅' : '⚪'}</span>
                <span>{tDynamic('Beaker B (Soil)')}</span>
              </button>
              <button
                id="btn-filter-c"
                onClick={() => handleFilter('c')}
                style={{
                  fontSize: '0.74rem', fontWeight: 600, padding: '5px 11px', borderRadius: 6, cursor: 'pointer',
                  border: activeFilter === 'c' ? '1.5px solid #38bdf8' : '1px solid rgba(255,255,255,0.16)',
                  background: activeFilter === 'c' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(255,255,255,0.06)',
                  color: activeFilter === 'c' ? '#7dd3fc' : '#e2e8f0',
                  display: 'flex', alignItems: 'center', gap: 5,
                }}
              >
                <span>{filteredC ? '✅' : '⚪'}</span>
                <span>{tDynamic('Beaker C (Starch)')}</span>
              </button>
              <button
                id="btn-filter-all"
                onClick={() => handleFilter('all')}
                style={{
                  fontSize: '0.74rem', fontWeight: 600, padding: '5px 11px', borderRadius: 6, cursor: 'pointer',
                  border: activeFilter === 'all' ? '1.5px solid #10b981' : '1px solid rgba(16,185,129,0.35)',
                  background: activeFilter === 'all' ? 'rgba(16, 185, 129, 0.22)' : 'rgba(16,185,129,0.08)',
                  color: activeFilter === 'all' ? '#6ee7b7' : '#a7f3d0',
                  display: 'flex', alignItems: 'center', gap: 5,
                }}
              >
                <span>🔬</span>
                <span>{tDynamic('Compare All 3 Filtrations')}</span>
              </button>
            </div>

            {activeFilter !== 'none' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '6px 10px', borderRadius: 8, background: 'rgba(0,0,0,0.35)', borderLeft: '3px solid #38bdf8', flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  {activeFilter === 'all' ? (['a', 'b', 'c'] as const).map(renderFunnelPreview) : renderFunnelPreview(activeFilter as 'a' | 'b' | 'c')}
                </div>
                <div style={{ flex: 1, minWidth: 190, fontSize: '0.72rem', lineHeight: 1.45, color: '#cbd5e1' }}>
                  {activeFilter === 'a' && tDynamic('Beaker A (Salt True Solution): Dissolved Na⁺ and Cl⁻ ions (<1 nm) pass straight through filter paper pores — clear filtrate, zero residue.')}
                  {activeFilter === 'b' && tDynamic('Beaker B (Soil Suspension): Coarse soil particles (>1000 nm) cannot pass through filter paper pores — dark brown mud residue remains on paper while filtrate becomes clear.')}
                  {activeFilter === 'c' && tDynamic('Beaker C (Starch Colloid): Colloidal particles (1–1000 nm) pass completely through ordinary filter paper pores — translucent milky filtrate, zero residue.')}
                  {activeFilter === 'all' && tDynamic('Filtration Summary: Only Suspension (Beaker B) leaves solid mud residue on filter paper. Both True Solution (A) and Colloid (C) pass completely through without residue!')}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* ── Tyndall Effect Laser Scattering & Real-World Optics Observation Toolbar ── */}
      {config.steps[state.currentStepIndex]?.id === 'test-tyndall' && (() => {
        const activeTarget = state.flags['tyndallTargetAll']
          ? 'all'
          : state.flags['tyndallTargetA']
            ? 'a'
            : state.flags['tyndallTargetB']
              ? 'b'
              : state.flags['tyndallTargetC']
                ? 'c'
                : (state.flags['tyndallTestedC'] ? 'c' : state.flags['tyndallTestedB'] ? 'b' : state.flags['tyndallTestedA'] ? 'a' : 'none');
        const testedA = Boolean(state.flags['tyndallTestedA'] || state.completedActions.includes('tested-tyndall-a'));
        const testedB = Boolean(state.flags['tyndallTestedB'] || state.completedActions.includes('tested-tyndall-b'));
        const testedC = Boolean(state.flags['tyndallTestedC'] || state.completedActions.includes('tested-tyndall-c'));
        const allTested = testedA && testedB && testedC;

        const handleTarget = (targetId: 'a' | 'b' | 'c' | 'all') => {
          dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: `btn-tyndall-${targetId}` } });
        };

        const handleAdvance = () => {
          dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'advance-step' } });
          dispatch({ type: 'ADVANCE_STEP' });
        };

        return (
          <div
            id="tyndall-observation-banner"
            style={{
              position: 'absolute',
              top: 14,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 35,
              background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.96), rgba(30, 41, 59, 0.96))',
              border: '1.5px solid rgba(239, 68, 68, 0.45)',
              borderRadius: 14,
              padding: '10px 18px',
              boxShadow: '0 12px 32px rgba(220, 38, 38, 0.25), 0 4px 14px rgba(0, 0, 0, 0.55)',
              backdropFilter: 'blur(12px)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              maxWidth: '94%',
              color: '#f8fafc',
              animation: 'fadeIn 0.3s ease-out',
            }}
          >
            {/* Header row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 18, filter: 'drop-shadow(0 0 6px #ef4444)' }}>🔴</span>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#f87171' }}>
                    {tDynamic('650 nm Laser Scattering & Tyndall Effect')}
                  </div>
                  <div style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                    {tDynamic('Aim the ruby laser at each beaker to observe beam path visibility across different particle sizes.')}
                  </div>
                </div>
              </div>

              {/* Ready to Advance CTA Button (User Controls When To Proceed) */}
              {allTested && (
                <button
                  id="btn-advance-from-tyndall"
                  onClick={handleAdvance}
                  style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '7px 16px',
                    borderRadius: 8,
                    border: 'none',
                    cursor: 'pointer',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: '#ffffff',
                    boxShadow: '0 4px 14px rgba(16, 185, 129, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    transition: 'all 0.2s ease',
                  }}
                >
                  <span>{tDynamic('Proceed to Analysis')}</span>
                  <span>➔</span>
                </button>
              )}
            </div>

            {/* Interactive Target Selector Buttons */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                id="btn-shine-a"
                onClick={() => handleTarget('a')}
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  padding: '5px 12px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  border: activeTarget === 'a' ? '1.5px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.15)',
                  background: activeTarget === 'a' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.06)',
                  color: activeTarget === 'a' ? '#fca5a5' : '#e2e8f0',
                  boxShadow: activeTarget === 'a' ? '0 0 10px rgba(239, 68, 68, 0.3)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>{testedA ? '✅' : '⚪'}</span>
                <span>{tDynamic('Beaker A (True Solution)')}</span>
              </button>

              <button
                id="btn-shine-b"
                onClick={() => handleTarget('b')}
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  padding: '5px 12px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  border: activeTarget === 'b' ? '1.5px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.15)',
                  background: activeTarget === 'b' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.06)',
                  color: activeTarget === 'b' ? '#fca5a5' : '#e2e8f0',
                  boxShadow: activeTarget === 'b' ? '0 0 10px rgba(239, 68, 68, 0.3)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>{testedB ? '✅' : '⚪'}</span>
                <span>{tDynamic('Beaker B (Suspension)')}</span>
              </button>

              <button
                id="btn-shine-c"
                onClick={() => handleTarget('c')}
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  padding: '5px 12px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  border: activeTarget === 'c' ? '1.5px solid #ef4444' : '1px solid rgba(255, 255, 255, 0.15)',
                  background: activeTarget === 'c' ? 'rgba(239, 68, 68, 0.25)' : 'rgba(255, 255, 255, 0.06)',
                  color: activeTarget === 'c' ? '#fca5a5' : '#e2e8f0',
                  boxShadow: activeTarget === 'c' ? '0 0 10px rgba(239, 68, 68, 0.3)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>{testedC ? '✅' : '⚪'}</span>
                <span>{tDynamic('Beaker C (Colloid)')}</span>
              </button>

              <button
                id="btn-shine-all"
                onClick={() => handleTarget('all')}
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  padding: '5px 12px',
                  borderRadius: 6,
                  cursor: 'pointer',
                  border: activeTarget === 'all' ? '1.5px solid #38bdf8' : '1px solid rgba(56, 189, 248, 0.3)',
                  background: activeTarget === 'all' ? 'rgba(56, 189, 248, 0.22)' : 'rgba(56, 189, 248, 0.08)',
                  color: activeTarget === 'all' ? '#7dd3fc' : '#bae6fd',
                  boxShadow: activeTarget === 'all' ? '0 0 10px rgba(56, 189, 248, 0.3)' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <span>🔬</span>
                <span>{tDynamic('Compare All 3 Side-by-Side')}</span>
              </button>
            </div>

            {/* Scientific Observation Insight Box */}
            <div
              style={{
                fontSize: '0.72rem',
                lineHeight: 1.4,
                padding: '6px 10px',
                borderRadius: 6,
                background: 'rgba(0, 0, 0, 0.35)',
                borderLeft: '3px solid #ef4444',
                color: '#cbd5e1',
              }}
            >
              {activeTarget === 'a' && (
                <span>
                  {tDynamic('Beaker A (True Solution, <1 nm): Dissolved ions are smaller than light wavelength — the laser path through the liquid is completely invisible.')}
                </span>
              )}
              {activeTarget === 'b' && (
                <span>
                  {tDynamic('Beaker B (Suspension, >1000 nm): Coarse mud particles block and diffusely extinguish the laser beam — zero light emerges across the liquid.')}
                </span>
              )}
              {activeTarget === 'c' && (
                <span>
                  {tDynamic('Beaker C (Colloid, 1–1000 nm): Intermediate starch particles scatter light in all directions (Tyndall Effect), producing a luminous red beam cone.')}
                </span>
              )}
              {activeTarget === 'all' && (
                <span>
                  {tDynamic('Comparative Observation: Identical 650 nm laser light is invisible in True Solution (<1 nm), extinguished in Suspension (>1000 nm), and scattered as a glowing Tyndall cone in Colloid (1–1000 nm).')}
                </span>
              )}
              {activeTarget === 'none' && (
                <span>
                  {tDynamic('Select any beaker above or drag the Laser Pointer from the tray onto a beaker to test.')}
                </span>
              )}
            </div>
          </div>
        );
      })()}

      {/* Workspace stage wrapper for unified vertical positioning */}
      <div
        id={config.id === 'water-alkalinity' ? 'water-alkalinity-stage' : undefined}
        style={
          waterAlkalinityStageOffsetY
            ? {
                position: 'absolute',
                inset: 0,
                zIndex: 10,
                transform: `translateY(${waterAlkalinityStageOffsetY}px)`,
              }
            : { display: 'contents' }
        }
      >
      {/* Background elements (retort stand, etc. - dimmed for glassware focus) */}
      {config.bench.backgroundElements?.map((elem, i) => {
        const Component = getApparatusComponent(elem.component);
        if (!Component) return null;
        const isStand = elem.component === 'RetortStand' || elem.component === 'Tripod';
        const elemProps = elem.props as Record<string, unknown> | undefined;
        const customOpacity = typeof elemProps?.opacity === 'number' ? elemProps.opacity : undefined;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: `${elem.position.x}%`,
              top: `${elem.position.y}%`,
              transform: `translate(-50%, -50%) scale(${(elem.scale ?? 1) * benchScale})`,
              zIndex: elem.component === 'BuretteStand' ? 12 : 2,
              opacity: customOpacity ?? (isStand ? 0.55 : (elem.component === 'BuretteStand' ? 1 : 0.95)),
              filter: isStand ? 'drop-shadow(0 3px 6px rgba(0,0,0,0.18))' : 'drop-shadow(0 10px 10px rgba(0,0,0,0.25))',
              pointerEvents: elem.component === 'Stopwatch' || elem.component === 'BunsenBurner' ? 'auto' : 'none',
              transition: 'opacity 0.3s ease',
            }}
          >
            <Component
              id={`bg-${elem.component}-${i}`}
              flags={{ ...state.flags, isLit: state.flags['burnerLit'] ?? false, burnerLit: state.flags['burnerLit'] ?? false, isTitrating: stopcockOpen > 0 || state.flags['isTitrating'] }}
              variables={{ ...state.variables, stopcockOpen, burnerIntensity }}
              extraProps={{
                stopcockOpen,
                burnerIntensity,
                isLit: state.flags['burnerLit'] ?? false,
                burnerLit: state.flags['burnerLit'] ?? false,
                onSetStopcock: (val: number) => {
                  setStopcockOpen(val);
                  dispatch({ type: 'SET_STOPCOCK', payload: { apparatusId: 'burette', openAmount: val } });
                },
                onSetBurnerIntensity: (val: number) => {
                  dispatch({ type: 'SET_VARIABLE', payload: { key: 'burnerIntensity', value: val } });
                },
                onToggleBurner: () => {
                  const currentLit = state.flags['burnerLit'] ?? false;
                  if (config.id === 'melting-ice-boiling-water' && !currentLit && !state.flags['iceAdded']) {
                    dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'ignite-burner' } });
                    return;
                  }
                  dispatch({ type: 'SET_FLAG', payload: { flag: 'burnerLit', value: !currentLit } });
                  dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: !currentLit ? 'ignite-burner' : 'stop-burner' } });
                },
                onToggleStopwatch: () => {
                  const stepId = config.steps[state.currentStepIndex]?.id;
                  if (stepId === 'flow-timing') {
                    if (state.flags['timerRunning']) {
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'stop-sample-flow' } });
                    } else if (state.flags['suckedAboveMark']) {
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'start-sample-flow' } });
                    }
                  } else if (stepId === 'water-reference') {
                    if (state.flags['timerRunning']) {
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'stop-water-flow' } });
                    } else if (state.flags['viscoCleared'] && state.flags['waterIntroduced'] && state.flags['suckedAboveMark']) {
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'start-water-flow' } });
                    }
                  } else if (config.id === 'dissolved-oxygen-winkler' && stepId === 'stopper-mix-settle') {
                    if (!state.flags['timerRunning'] && !state.flags['precipitateSettled']) {
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'start-settling-timer' } });
                    }
                  }
                },
              }}
              {...(elem.props as Record<string, unknown>)}
              {...(config.id === 'acid-value-oil' && elem.component === 'DigitalBalance'
                ? {
                    massGrams: state.flags['oilWeighed'] ? 5.0 : 0.0,
                    label: state.flags['oilWeighed'] ? 'Balance (5.00 g Oil)' : 'Analytical Balance',
                  }
                : {})}
            />
          </div>
        );
      })}

      {/* Drop zones */}
      {config.dropZones.map(zone => {
        // Check visibility condition
        if (zone.visibleWhen && !evaluateCondition(zone.visibleWhen, state)) {
          return null;
        }

        let isDragCompatible = Boolean(activeDragId && zone.accepts?.includes(activeDragId));

        if (isDragCompatible && activeDragId && (config.id === 'properties-acids-bases' || config.id === 'properties-acetic-acid' || config.id === 'soap-cleaning-action' || config.id === 'conductometric-titration' || config.id === 'chloride-mohr-method' || config.id === 'dissolved-oxygen-winkler')) {
          const dropValidation = validateDrop(config, state, activeDragId, zone.id);
          if (dropValidation && !dropValidation.allowed) {
            isDragCompatible = false;
          } else {
            const matchingInteractions = config.interactions.filter(
              inter => inter.trigger.type === 'drop' && inter.trigger.source === activeDragId && inter.trigger.target === zone.id
            );
            if (matchingInteractions.length > 0) {
              const hasRunnableInteraction = matchingInteractions.some(inter => {
                const condOk = !inter.conditions || inter.conditions.every(c => evaluateCondition(c, state));
                const guardBlocked = inter.guard ? evaluateCondition(inter.guard.condition, state) : false;
                return condOk && !guardBlocked;
              });
              if (!hasRunnableInteraction) {
                isDragCompatible = false;
              }
            }
          }
        }

        return (
          <DropZone
            key={zone.id}
            zone={zone}
            isActive={activeDropZone === zone.id}
            isDragCompatible={isDragCompatible}
            activeDragId={activeDragId}
            state={state}
            config={config}
            solutionColor={solutionColor}
            benchScale={benchScale}
            onZoneClick={
              selectedToolId === 'glass-rod' && onBenchDropAttempt && zone.accepts?.includes('glass-rod')
                ? () => onBenchDropAttempt('glass-rod', zone.id)
                : undefined
            }
          />
        );
      })}

      {/* Placed apparatus - Glassware, Beakers & Flasks in FRONT with high visual priority */}
      {Object.entries(state.placedApparatus).map(([apparatusId, zoneId]) => {
        const apparatusConfig = config.apparatus.find(a => a.id === apparatusId);
        const zone = config.dropZones.find(z => z.id === zoneId);
        if (!apparatusConfig || !zone) return null;

        const Component = getApparatusComponent(apparatusConfig.component);
        if (!Component) return null;

        const dynamicProps = {
          ...(apparatusConfig.initialProps ?? {}),
          ...(state.apparatusProps[apparatusId] ?? {}),
        };
        const isTargetSwirling =
          (isSwirling && (apparatusConfig.component === 'ConicalFlask' || apparatusConfig.component === 'Beaker' || apparatusConfig.component === 'TestTube')) ||
          (apparatusConfig.component === 'BODBottle' && Boolean(state.animations['isShakingBOD'] || state.animations['isMixingAcidified']));

        // Glassware and reaction vessels (Beakers, Flasks, Evaporating Dish) have priority foreground z-index over stands
        const isBurette = apparatusConfig.component === 'Burette' || apparatusConfig.component === 'BuretteStand';
        const isVessel = ['ConicalFlask', 'Beaker', 'BODBottle', 'TestTube', 'VolumetricFlask', 'EvaporatingDish'].includes(apparatusConfig.component);
        const isTool = ['Dropper', 'Pipette', 'Matchstick', 'ReagentBottle', 'GlassRod', 'IronNail', 'Thermometer', 'ConductivityCell', 'GlassElectrode'].includes(apparatusConfig.component);
        const isInstrument = ['ConductivityBridge', 'PHMeter'].includes(apparatusConfig.component);
        const isBath = apparatusConfig.component === 'WaterBath';
        const isStirrer = apparatusConfig.component === 'MagneticStirrer';
        const isHardware = ['RetortStand', 'Tripod', 'WireGauze', 'TestTubeStand', 'DigitalBalance'].includes(apparatusConfig.component);
        const isBurner = apparatusConfig.component === 'BunsenBurner';
        const apparatusZIndex = isTool
          ? 25
          : isBurette
            ? 20
            : isVessel
              ? 18
              : isInstrument
                ? 15
                : isBath
                  ? 14
                  : isHardware
                    ? 13
                    : isStirrer || isBurner
                      ? 12
                      : 10;

        const isAnimationTarget =
          !state.activeAnimation?.targetZoneId ||
          state.activeAnimation.targetZoneId === zoneId ||
          (state.activeAnimation.targetZoneId === 'beaker-a-mouth' && (apparatusId.includes('solution') || apparatusId.includes('beaker-a'))) ||
          (state.activeAnimation.targetZoneId === 'beaker-b-mouth' && (apparatusId.includes('suspension') || apparatusId.includes('beaker-b'))) ||
          (state.activeAnimation.targetZoneId === 'beaker-c-mouth' && (apparatusId.includes('colloid') || apparatusId.includes('beaker-c')));

        const isApparatusStirring = Boolean(
          (isStirring && hasMagneticStirrer) ||
          (Boolean(state.animations['isStirring'] || state.flags['isStirring']) && isAnimationTarget)
        );

        return (
          <div
            key={`placed-${apparatusId}`}
            onMouseEnter={() => setHoveredApparatusId(apparatusId)}
            onMouseLeave={() => setHoveredApparatusId(null)}
            onClick={() => {
              if (
                config.id === 'dissolved-oxygen-winkler' &&
                !Object.values(state.animations).some(Boolean)
              ) {
                if (apparatusId === 'bod-bottle') {
                  if (currentStep?.id === 'stopper-mix-settle') {
                    if (!state.flags['bodStoppered']) {
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'stopper-bod' } });
                      return;
                    }
                    if (!state.flags['bodShaken']) {
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'shake-bod' } });
                      return;
                    }
                  } else if (currentStep?.id === 'acidification') {
                    if (!state.flags['bodUnstoppered']) {
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'unstopper-bod' } });
                      return;
                    }
                    if (state.flags['acidified'] && !state.flags['bodRestoppered']) {
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'restopper-bod' } });
                      return;
                    }
                    if (state.flags['bodRestoppered'] && !state.flags['iodineLiberated']) {
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'mix-acidified' } });
                      return;
                    }
                  } else if (
                    currentStep?.id === 'aliquot-transfer' &&
                    state.flags['cylinderPlaced'] &&
                    !state.flags['aliquotMeasured']
                  ) {
                    dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'pour-bod-to-cylinder' } });
                    return;
                  }
                } else if (
                  apparatusId === 'measuring-cylinder' &&
                  currentStep?.id === 'aliquot-transfer' &&
                  state.flags['aliquotMeasured'] &&
                  state.flags['flaskPlaced'] &&
                  !state.flags['aliquotTransferred']
                ) {
                  dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'pour-cylinder-to-flask' } });
                  return;
                }
              }
              if (
                config.id === 'acid-value-oil' &&
                apparatusId === 'water-bath' &&
                currentStep?.id === 'warm-and-cool' &&
                !state.flags['sampleWarmed']
              ) {
                dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'warm-sample' } });
                return;
              }
              if (
                config.id === 'properties-acetic-acid' &&
                apparatusId === 'tube-acetic' &&
                currentStep?.id === 'test-odour' &&
                !state.flags['odourNoted'] &&
                !Object.values(state.animations).some(Boolean)
              ) {
                dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'waft-odour' } });
                return;
              }
              if (selectedToolId === 'glass-rod' && onBenchDropAttempt) {
                if (apparatusId === 'white-tile') {
                  onBenchDropAttempt('glass-rod', 'tile-zone');
                } else if (apparatusId.startsWith('tube-')) {
                  onBenchDropAttempt('glass-rod', `${apparatusId}-mouth`);
                }
              }
            }}
            style={{
              position: 'absolute',
              left: `${zone.position.x}%`,
              top: `${zone.position.y}%`,
              transform: `translate(-50%, -50%) scale(${benchScale})`,
              animation: config.id === 'properties-acids-bases' ? 'apparatusDropIn 0.32s cubic-bezier(0.22, 1, 0.36, 1)' : 'fadeIn 0.3s ease-out',
              filter: isVessel
                ? 'drop-shadow(0 14px 18px rgba(0,0,0,0.30)) drop-shadow(0 2px 8px rgba(59,130,246,0.18))'
                : 'drop-shadow(0 14px 14px rgba(0,0,0,0.25))',
              zIndex: apparatusZIndex,
              transition: 'transform 0.2s ease',
              cursor: config.id === 'mixture-compound-iron-sulphur' && apparatusId === 'boiling-tube' ? 'default' : 'pointer',
              pointerEvents: config.id === 'mixture-compound-iron-sulphur' && apparatusId === 'boiling-tube' ? 'none' : undefined,
            }}
          >
            <div
              style={{
                animation: isTargetSwirling ? 'innerApparatusSwirl 0.8s ease-in-out infinite' : undefined,
                transformOrigin: '50% 88%',
                display: 'inline-block',
              }}
            >
              <Component
                id={apparatusId}
                dispatch={dispatch}
                liquidColor={(dynamicProps.liquidColor as string | undefined) ?? solutionColor}
                flags={{
                  ...state.flags,
                  ...state.animations,
                  swirling: isSwirling,
                  stirring: isApparatusStirring,
                  isTitrating: stopcockOpen > 0 || state.flags['isTitrating'],
                  isObserveStabilityStep: config.steps[state.currentStepIndex]?.id === 'observe-stability',
                }}
                variables={{ ...state.variables, stopcockOpen, thermometerOffsetY }}
                extraProps={{
                  stopcockOpen,
                  thermometerOffsetY,
                  onSetThermometerOffsetY: (y: number) => {
                    dispatch({ type: 'SET_VARIABLE', payload: { key: 'thermometerOffsetY', value: y } });
                  },
                  currentStepId: config.steps[state.currentStepIndex]?.id,
                  onSetStopcock: (val: number) => {
                    setStopcockOpen(val);
                    dispatch({ type: 'SET_STOPCOCK', payload: { apparatusId: 'burette', openAmount: val } });
                  },
                  isLit: state.flags['burnerLit'] ?? false,
                  burnerLit: state.flags['burnerLit'] ?? false,
                  burnerIntensity,
                  onSetBurnerIntensity: (val: number) => {
                    dispatch({ type: 'SET_VARIABLE', payload: { key: 'burnerIntensity', value: val } });
                  },
                  onToggleBurner: () => {
                    const currentLit = state.flags['burnerLit'] ?? false;
                    dispatch({ type: 'SET_FLAG', payload: { flag: 'burnerLit', value: !currentLit } });
                    dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: !currentLit ? 'ignite-burner' : 'stop-burner' } });
                  },
                }}
                {...dynamicProps}
                label={
                  typeof dynamicProps.shortLabel === 'string' && dynamicProps.shortLabel.length > 0
                    ? dynamicProps.shortLabel
                    : apparatusConfig.component === 'TestTube' &&
                        typeof dynamicProps.label === 'string' &&
                        dynamicProps.label.length <= 3
                      ? dynamicProps.label
                      : ''
                }
              />
            </div>

            {/* Clean, Floating Apparatus Title Badge Shown ONLY on Hover */}
            {apparatusConfig.label && !config.hidePlacedApparatusLabels && apparatusConfig.showPlacedLabel !== false && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: '50%',
                  transform: hoveredApparatusId === apparatusId
                    ? 'translateX(-50%) translateY(6px)'
                    : 'translateX(-50%) translateY(14px)',
                  opacity: hoveredApparatusId === apparatusId ? 1 : 0,
                  whiteSpace: 'nowrap',
                  zIndex: 35,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 5,
                  pointerEvents: 'none',
                  transition: 'opacity 0.2s cubic-bezier(0.4, 0, 0.2, 1), transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '0.64rem',
                    fontWeight: 700,
                    color: '#0f172a',
                    background: 'rgba(255, 255, 255, 0.98)',
                    padding: '3px 10px',
                    borderRadius: 12,
                    border: '1.5px solid rgba(59, 130, 246, 0.45)',
                    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
                    letterSpacing: '0.02em',
                  }}
                >
                  <span>{apparatusConfig.icon}</span>
                  <span>{tDynamic((dynamicProps.label as string) || apparatusConfig.label)}</span>
                </span>
              </div>
            )}
          </div>
        );
      })}

      {/* ── CO₂ Gas Delivery Tube Bridge (Tube E / Tube 3 → Lime Water Beaker) ── */}
      {(config.id === 'properties-acids-bases' || config.id === 'properties-acetic-acid') && Boolean(state.flags['co2PassedToLimewater'] || state.animations['isPassingCO2']) && (() => {
        const isAcetic = config.id === 'properties-acetic-acid';
        const srcX = isAcetic ? 311 : 495;
        const dstX = isAcetic ? 820 : 760;
        const tubePath = `M ${srcX} 270 L ${srcX} 165 Q ${srcX} 150 ${srcX + 15} 150 L ${dstX - 15} 150 Q ${dstX} 150 ${dstX} 165 L ${dstX} 412`;
        return (
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 1000 600"
            preserveAspectRatio="none"
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 22,
              animation: 'fadeIn 0.25s ease-out',
            }}
          >
            {/* Rubber cork on CO₂ reaction tube */}
            <rect x={srcX - 11} y="264" width="22" height="12" rx="3" fill="#475569" stroke="#1e293b" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            {/* Bent glass delivery tube outer wall */}
            <path
              d={tubePath}
              fill="none"
              stroke="rgba(148, 163, 184, 0.85)"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d={tubePath}
              fill="none"
              stroke="rgba(224, 242, 254, 0.72)"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
            {/* Travelling CO₂ gas bubbles along the delivery tube while CO₂ is bubbling into lime water */}
            {Boolean(state.animations['isPassingCO2']) && (
              <g>
                {[0, 0.32, 0.64, 0.96, 1.28].map((delay, idx) => (
                  <circle key={idx} r="4.2" fill="rgba(255, 255, 255, 0.95)" stroke="#38bdf8" strokeWidth="1.2">
                    <animateMotion
                      dur="1.5s"
                      begin={`${delay}s`}
                      repeatCount="indefinite"
                      path={tubePath}
                    />
                    <animate
                      attributeName="opacity"
                      values="0;1;1;0.2"
                      keyTimes="0;0.1;0.88;1"
                      dur="1.5s"
                      begin={`${delay}s`}
                      repeatCount="indefinite"
                    />
                  </circle>
                ))}
              </g>
            )}
          </svg>
        );
      })()}
      {(config.id === 'properties-acids-bases' || config.id === 'properties-acetic-acid') && (
        <style>{`
          @keyframes apparatusDropIn {
            0% {
              opacity: 0;
              transform: translate(-50%, calc(-50% - 18px)) scale(${benchScale * 0.94});
            }
            100% {
              opacity: 1;
              transform: translate(-50%, -50%) scale(${benchScale});
            }
          }
        `}</style>
      )}

      {/* ── Fluid Dynamics & Pouring Physics Simulation Layer ── */}
      <FluidDynamicsLayer
        config={config}
        state={state}
        solutionColor={solutionColor}
        benchScale={benchScale}
      />
      </div>

      {/* ── Interactive Workbench Action Bar (Shake / Swirl, Stirrer & Burette Cork Tap) ── */}
      {hasBottomBarContent && (
        <div
          id="generic-bench-action-toolbar"
          style={{
            position: 'absolute',
            bottom: 12,
            left: 12,
            zIndex: 35,
            display: 'flex',
            flexWrap: 'wrap',
            maxWidth: 'calc(100% - 24px)',
            gap: 6,
            background: 'var(--bg-card)',
            backdropFilter: 'blur(12px)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '4px 6px',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        {/* Pre-titration swirl prompt when user has not started swirling before titration */}
        {showSwirlPrompt && (
          <div
            id="swirl-pre-titration-prompt"
            style={{
              position: 'absolute',
              bottom: 'calc(100% + 8px)',
              left: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.75rem',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              background: '#fffbeb',
              border: '1px solid #f59e0b',
              color: '#92400e',
              boxShadow: '0 4px 12px rgba(245, 158, 11, 0.25)',
              pointerEvents: 'none',
              zIndex: 40,
            }}
          >
            <span style={{ fontSize: '0.85rem' }}>💡</span>
            <span>{t('bench.preTitrationSwirl')}</span>
          </div>
        )}

        {/* Real-time titration technique guidance banners */}
        {showBuretteEmptyWarning && !isBuretteFilled && (
          <div
            id="titration-burette-empty-warning"
            className="animate-fade-in"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.74rem',
              fontWeight: 800,
              background: 'rgba(239, 68, 68, 0.16)',
              border: '1.5px solid #ef4444',
              color: '#dc2626',
              boxShadow: '0 2px 8px rgba(239, 68, 68, 0.2)',
            }}
          >
            <span>⚠️</span>
            <span>Burette Empty: Drag titrant bottle to top of burette to refill to 0.00 mL!</span>
          </div>
        )}

        {stopcockOpen >= 0.75 && (
          <div
            id="titration-fast-flow-warning"
            className="animate-fade-in"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 10px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.72rem',
              fontWeight: 700,
              background: 'rgba(239, 68, 68, 0.12)',
              border: '1px solid rgba(239, 68, 68, 0.4)',
              color: '#dc2626',
            }}
          >
            <span>⚠️</span>
            <span>Fast Flow: Reduce rate near endpoint to avoid overshooting!</span>
          </div>
        )}

        {stopcockOpen > 0 && !isSwirling && (
          <div
            id="titration-unswirled-warning"
            className="animate-fade-in"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '5px 10px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.72rem',
              fontWeight: 700,
              background: 'rgba(245, 158, 11, 0.12)',
              border: '1px solid rgba(245, 158, 11, 0.4)',
              color: '#b45309',
            }}
          >
            <span>💡</span>
            <span>Swirl flask continuously while dispensing!</span>
          </div>
        )}

        {/* Shake / Swirl Flask button (Only for experiments with swirlable glassware or active titrations) */}
        {hasSwirlableApparatus && (
          <button
            type="button"
            id="btn-generic-shake-flask"
            onClick={handleToggleSwirling}
            title="Continuously shake & swirl the conical flask for thorough mixing"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '5px 10px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.72rem',
              fontWeight: 600,
              cursor: 'pointer',
              border: isSwirling ? '1px solid var(--primary)' : '1px solid var(--border)',
              background: isSwirling ? 'var(--primary)' : 'var(--bg-secondary)',
              color: isSwirling ? '#ffffff' : 'var(--text-secondary)',
              boxShadow: isSwirling ? '0 2px 8px rgba(79, 70, 229, 0.35)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <span style={{ fontSize: '0.85rem', display: 'inline-block', animation: isSwirling ? 'spinBarRapid 1s linear infinite' : 'none' }}>🔄</span>
            <span>{isSwirling ? t('bench.swirlingOn') : `${t('lab.shake')} / ${t('lab.swirling')}`}</span>
          </button>
        )}

        {/* Magnetic Stirrer Toggle (Only for experiments with a magnetic stirrer plate) */}
        {hasMagneticStirrer && (
          <button
            type="button"
            id="btn-generic-toggle-stirrer"
            onClick={() => {
              const next = !isStirring;
              setIsStirring(next);
              dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'magnetic-stirrer' } });
              dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'stir-solution' } });
            }}
            title="Turn magnetic stirrer motor ON or OFF"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 5,
              padding: '5px 10px',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.72rem',
              fontWeight: 600,
              cursor: 'pointer',
              border: isStirring ? '1px solid #0284c7' : '1px solid var(--border)',
              background: isStirring ? '#0284c7' : 'var(--bg-secondary)',
              color: isStirring ? '#ffffff' : 'var(--text-secondary)',
              boxShadow: isStirring ? '0 2px 8px rgba(2, 132, 199, 0.35)' : 'none',
              transition: 'all 0.15s ease',
            }}
          >
            <span style={{ fontSize: '0.85rem' }}>🧲</span>
            <span>{isStirring ? t('bench.stirrerRun') : t('bench.stirrerPlate')}</span>
          </button>
        )}

        {/* Burette Titration Controls (Only for experiments featuring a burette) */}
        {hasBurette && (
          <>
            {/* Single Drop Dispense (+0.05 mL) for precise titration endpoint control */}
            <button
              type="button"
              id="btn-generic-single-drop"
              onClick={() => {
                if (!isBuretteFilled) {
                  window.dispatchEvent(new CustomEvent('burette_empty_click'));
                  return;
                }
                dispatch({ type: 'ADD_SINGLE_DROP', payload: { dropVolumeMl: 0.05 } });
              }}
              title="Dispense exactly 1 drop (0.05 mL) — essential for finding the exact titration endpoint without overshooting!"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 10px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.72rem',
                fontWeight: 700,
                cursor: 'pointer',
                border: '1px solid #0284c7',
                background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.12), rgba(3, 105, 161, 0.20))',
                color: '#0284c7',
                boxShadow: '0 2px 6px rgba(2, 132, 199, 0.18)',
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{ fontSize: '0.85rem' }}>💧</span>
              <span>{t('bench.singleDrop')}</span>
            </button>

            {/* Burette Cork / Stopcock Quick Step Tap Button */}
            <button
              type="button"
              id="btn-generic-tap-cork"
              onClick={() => {
                if (!isBuretteFilled) {
                  window.dispatchEvent(new CustomEvent('burette_empty_click'));
                  return;
                }
                let nextOpen = 0;
                if (stopcockOpen === 0) nextOpen = 0.15;
                else if (stopcockOpen < 0.25) nextOpen = 0.35;
                else if (stopcockOpen < 0.50) nextOpen = 0.65;
                else nextOpen = 0;
                setStopcockOpen(nextOpen);
                dispatch({ type: 'SET_STOPCOCK', payload: { apparatusId: 'burette', openAmount: nextOpen } });
              }}
              title="Click to cycle burette flow rate: Closed → Fine Drip (15%) → Slow Drops (35%) → Stream (65%) → Closed"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 10px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: stopcockOpen > 0 ? '1px solid #2563eb' : '1px solid var(--border)',
                background: stopcockOpen > 0 ? '#2563eb' : 'var(--bg-secondary)',
                color: stopcockOpen > 0 ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: stopcockOpen > 0 ? '0 2px 8px rgba(37, 99, 235, 0.35)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <span style={{ fontSize: '0.85rem' }}>🚰</span>
              <span>
                {stopcockOpen === 0
                  ? t('lab.tapClosed')
                  : stopcockOpen <= 0.20
                  ? `${t('lab.slowDrop')} (15%)`
                  : stopcockOpen <= 0.45
                  ? `${t('lab.fastDrop')} (35%)`
                  : `${t('lab.rapidFlow')}: ${Math.round(stopcockOpen * 100)}%`}
              </span>
            </button>
          </>
        )}

        {/* Reaction & Stoichiometry Inspector Button */}
        <button
          type="button"
          id="btn-generic-inspect-chemistry"
          onClick={() => {
            const firstVessel = vesselsList[0]?.id ?? primaryVesselId;
            dispatch({ type: 'INSPECT_VESSEL', payload: { vesselId: firstVessel } });
          }}
          title={t('bench.inspectAllApparatus', 'Inspect all apparatus and chemicals on the bench')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '5px 12px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: '1px solid #6366f1',
            background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(79, 70, 229, 0.22))',
            color: '#4f46e5',
            boxShadow: '0 2px 8px rgba(99, 102, 241, 0.20)',
            transition: 'all 0.15s ease',
          }}
        >
          <span style={{ fontSize: '0.85rem' }}>🧪</span>
          <span>{t('bench.inspectApparatus', 'Inspect Apparatus & Chemicals')}</span>
        </button>
      </div>
      )}

      {/* Properties of Acetic Acid: Interactive Waft Vapour Pill & CO₂ Reaction Equation Card */}
      {config.id === 'properties-acetic-acid' && (() => {
        const stepId = currentStep?.id;
        const isAnimatingNow = Object.values(state.animations).some(Boolean);
        return (
          <>
            {stepId === 'test-odour' && !state.flags['odourNoted'] && (
              <div
                style={{
                  position: 'absolute',
                  top: '14%',
                  left: '26%',
                  transform: 'translate(-50%, 0)',
                  zIndex: 28,
                }}
              >
                <button
                  type="button"
                  id="btn-waft-odour"
                  disabled={isAnimatingNow}
                  onClick={() => {
                    if (isAnimatingNow) return;
                    dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'waft-odour' } });
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '9px 18px',
                    borderRadius: 999,
                    border: '1.5px solid #10b981',
                    background: isAnimatingNow
                      ? 'linear-gradient(135deg, #047857, #065f46)'
                      : 'linear-gradient(135deg, #10b981, #059669)',
                    color: '#ffffff',
                    fontSize: '0.82rem',
                    fontWeight: 700,
                    cursor: isAnimatingNow ? 'not-allowed' : 'pointer',
                    opacity: isAnimatingNow ? 0.8 : 1,
                    boxShadow: '0 6px 18px rgba(16, 185, 129, 0.36)',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>👃</span>
                  <span>{tDynamic(isAnimatingNow ? 'Wafting Vapours Safely...' : 'Waft Vapour Safely')}</span>
                </button>
              </div>
            )}

            {stepId === 'test-nahco3' && Boolean(state.flags['nahco3Reacted']) && (
              <div
                id="acetic-nahco3-equation-banner"
                style={{
                  position: 'absolute',
                  top: 12,
                  left: '50%',
                  transform: 'translateX(-50%)',
                  zIndex: 26,
                  background: 'rgba(15, 23, 42, 0.94)',
                  border: '1.5px solid rgba(16, 185, 129, 0.5)',
                  borderRadius: 12,
                  padding: '8px 14px',
                  color: '#f8fafc',
                  fontSize: '0.74rem',
                  fontWeight: 600,
                  boxShadow: '0 8px 20px rgba(0,0,0,0.28)',
                  textAlign: 'center',
                  maxWidth: '92%',
                }}
              >
                <div style={{ fontFamily: 'var(--font-mono)', color: '#6ee7b7', fontWeight: 700 }}>
                  CH₃COOH(aq) + NaHCO₃(s) → CH₃COONa(aq) + H₂O(l) + CO₂(g)↑
                </div>
                {Boolean(state.flags['limewaterMilky']) && (
                  <div style={{ fontFamily: 'var(--font-mono)', color: '#bae6fd', fontWeight: 700, marginTop: 3 }}>
                    Ca(OH)₂(aq) + CO₂(g) → CaCO₃(s)↓ + H₂O(l) (Lime water turns milky)
                  </div>
                )}
              </div>
            )}
          </>
        );
      })()}

      {/* Cleaning Action of Soap: Dropwise Soap Controls (+1/+5 Drops), Live Counters & Shake HUD */}
      {config.id === 'soap-cleaning-action' && (() => {
        const stepId = currentStep?.id;
        if (stepId === 'calculation' || stepId === 'results') return null;

        const softWaterFilled = Boolean(state.flags['softWaterFilled']);
        const hardWaterFilled = Boolean(state.flags['hardWaterFilled']);
        if (!softWaterFilled && !hardWaterFilled && stepId !== 'test-soft-water' && stepId !== 'test-hard-water') {
          return null;
        }

        const dropsSoft = Math.round(state.variables['dropsSoft'] ?? 0);
        const dropsHard = Math.round(state.variables['dropsHard'] ?? 0);
        const softCorked = Boolean(state.flags['softCorked']);
        const hardCorked = Boolean(state.flags['hardCorked']);
        const softDone = Boolean(state.flags['softLatherComplete']);
        const hardDone = Boolean(state.flags['hardLatherComplete']);
        const hardScumFormed = Boolean(state.flags['scumObserved']);
        const isAnimatingNow = Object.values(state.animations).some(Boolean);

        const activeTube: 'soft' | 'hard' | null =
          stepId === 'test-soft-water' && !softDone
            ? 'soft'
            : stepId === 'test-hard-water' && !hardDone
              ? 'hard'
              : null;

        const isCorked = activeTube === 'soft' ? softCorked : activeTube === 'hard' ? hardCorked : false;
        const activeDrops = activeTube === 'soft' ? dropsSoft : activeTube === 'hard' ? dropsHard : 0;
        const maxDrops = activeTube === 'soft' ? 10 : 30;
        const targetMouthZone = activeTube === 'soft' ? 'tube-soft-mouth' : 'tube-hard-mouth';
        const fiveDropId = activeTube === 'soft' ? 'add-soap-5-soft' : 'add-soap-5-hard';
        const shakeId = activeTube === 'soft' ? 'shake-soft-tube' : 'shake-hard-tube';

        const triggerDrop = (itemId: string) => {
          if (isAnimatingNow) return;
          if (onBenchDropAttempt) {
            onBenchDropAttempt(itemId, targetMouthZone);
          } else {
            dispatch({ type: 'DROP_ITEM', payload: { itemId, zoneId: targetMouthZone } });
          }
        };

        return (
          <div
            id="soap-cleaning-hud"
            style={{
              position: 'absolute',
              top: 10,
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 28,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 6,
              maxWidth: '94%',
            }}
          >
            {/* Live Dual Drop Counter Strip */}
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                padding: '7px 12px',
                borderRadius: 12,
                background: 'rgba(15, 23, 42, 0.92)',
                border: '1px solid rgba(148, 163, 184, 0.35)',
                boxShadow: '0 8px 22px rgba(0, 0, 0, 0.25)',
                color: '#f8fafc',
                fontSize: '0.73rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '3px 9px',
                  borderRadius: 8,
                  background: softDone ? 'rgba(16, 185, 129, 0.18)' : 'rgba(56, 189, 248, 0.14)',
                  border: `1px solid ${softDone ? 'rgba(16, 185, 129, 0.5)' : 'rgba(56, 189, 248, 0.35)'}`,
                }}
              >
                <span style={{ fontWeight: 700, color: '#7dd3fc' }}>{tDynamic('Tube A (Soft)')}:</span>
                <span id="hud-drops-soft" style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#ffffff' }}>
                  {dropsSoft} {dropsSoft === 1 ? tDynamic('drop') : tDynamic('drops')}
                </span>
                {softDone && <span style={{ color: '#6ee7b7', fontWeight: 700 }}>✓ {tDynamic('Stable Lather')}</span>}
                {!softDone && softCorked && <span style={{ color: '#fde68a', fontWeight: 600 }}>{tDynamic('Corked')}</span>}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '3px 9px',
                  borderRadius: 8,
                  background: hardDone
                    ? 'rgba(16, 185, 129, 0.18)'
                    : hardScumFormed
                      ? 'rgba(245, 158, 11, 0.16)'
                      : 'rgba(148, 163, 184, 0.14)',
                  border: `1px solid ${
                    hardDone
                      ? 'rgba(16, 185, 129, 0.5)'
                      : hardScumFormed
                        ? 'rgba(245, 158, 11, 0.45)'
                        : 'rgba(148, 163, 184, 0.3)'
                  }`,
                }}
              >
                <span style={{ fontWeight: 700, color: '#fcd34d' }}>{tDynamic('Tube B (Hard)')}:</span>
                <span id="hud-drops-hard" style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#ffffff' }}>
                  {dropsHard} {dropsHard === 1 ? tDynamic('drop') : tDynamic('drops')}
                </span>
                {hardDone ? (
                  <span style={{ color: '#6ee7b7', fontWeight: 700 }}>✓ {tDynamic('Lather + Scum')}</span>
                ) : hardScumFormed ? (
                  <span style={{ color: '#fde68a', fontWeight: 600 }}>{tDynamic('Curdy Scum')}</span>
                ) : null}
              </div>
            </div>

            {/* Interactive Dropwise & Shake Controls for Active Tube */}
            {activeTube && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  padding: '5px 10px',
                  borderRadius: 999,
                  background: 'rgba(15, 23, 42, 0.90)',
                  border: '1px solid rgba(56, 189, 248, 0.35)',
                  boxShadow: '0 6px 18px rgba(0, 0, 0, 0.22)',
                }}
              >
                {!isCorked ? (
                  <>
                    <button
                      type="button"
                      id={`btn-soap-1drop-${activeTube}`}
                      disabled={isAnimatingNow || activeDrops >= maxDrops}
                      onClick={() => triggerDrop('soap-dropper')}
                      style={{
                        padding: '5px 11px',
                        borderRadius: 999,
                        border: '1px solid #38bdf8',
                        background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                        color: '#ffffff',
                        fontSize: '0.73rem',
                        fontWeight: 700,
                        cursor: isAnimatingNow || activeDrops >= maxDrops ? 'not-allowed' : 'pointer',
                        opacity: isAnimatingNow || activeDrops >= maxDrops ? 0.55 : 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      +1 {tDynamic('Drop Soap')}
                    </button>
                    <button
                      type="button"
                      id={`btn-soap-5drops-${activeTube}`}
                      disabled={isAnimatingNow || activeDrops + 5 > maxDrops}
                      onClick={() => {
                        if (isAnimatingNow || activeDrops + 5 > maxDrops) return;
                        dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: fiveDropId } });
                      }}
                      style={{
                        padding: '5px 11px',
                        borderRadius: 999,
                        border: '1px solid #818cf8',
                        background: 'linear-gradient(135deg, #4f46e5, #4338ca)',
                        color: '#ffffff',
                        fontSize: '0.73rem',
                        fontWeight: 700,
                        cursor: isAnimatingNow || activeDrops + 5 > maxDrops ? 'not-allowed' : 'pointer',
                        opacity: isAnimatingNow || activeDrops + 5 > maxDrops ? 0.55 : 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      +5 {tDynamic('Drops Soap')}
                    </button>
                    {activeDrops > 0 && (
                      <button
                        type="button"
                        id={`btn-soap-cork-${activeTube}`}
                        disabled={isAnimatingNow}
                        onClick={() => triggerDrop('rubber-cork')}
                        style={{
                          padding: '5px 11px',
                          borderRadius: 999,
                          border: '1px solid #f59e0b',
                          background: 'linear-gradient(135deg, #d97706, #b45309)',
                          color: '#ffffff',
                          fontSize: '0.73rem',
                          fontWeight: 700,
                          cursor: isAnimatingNow ? 'not-allowed' : 'pointer',
                          opacity: isAnimatingNow ? 0.55 : 1,
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {tDynamic('Cork Tube')}
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    id={`btn-soap-shake-${activeTube}`}
                    disabled={isAnimatingNow}
                    onClick={() => {
                      if (isAnimatingNow) return;
                      dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: shakeId } });
                    }}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 999,
                      border: '1px solid #10b981',
                      background: isAnimatingNow
                        ? 'linear-gradient(135deg, #047857, #065f46)'
                        : 'linear-gradient(135deg, #10b981, #059669)',
                      color: '#ffffff',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      cursor: isAnimatingNow ? 'not-allowed' : 'pointer',
                      opacity: isAnimatingNow ? 0.75 : 1,
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {isAnimatingNow
                      ? tDynamic('Shaking Test Tube...')
                      : `${tDynamic('Shake')} ${activeTube === 'soft' ? tDynamic('Tube A (Soft)') : tDynamic('Tube B (Hard)')}`}
                  </button>
                )}
              </div>
            )}

            {/* Calcium Stearate Scum Chemical Equation Banner */}
            {(stepId === 'test-hard-water' || hardDone) && (hardScumFormed || dropsHard > 0) && (
              <div
                id="soap-scum-equation-banner"
                style={{
                  background: 'rgba(15, 23, 42, 0.92)',
                  border: '1px solid rgba(245, 158, 11, 0.45)',
                  borderRadius: 10,
                  padding: '5px 12px',
                  color: '#fde68a',
                  fontSize: '0.7rem',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  textAlign: 'center',
                }}
              >
                2C₁₇H₃₅COONa + CaCl₂ → Ca(C₁₇H₃₅COO)₂↓ ({tDynamic('White Scum')}) + 2NaCl
              </div>
            )}
          </div>
        );
      })()}

      {/* Conductometric Titration Live Conductance HUD & Incremental NaOH Controls */}
      {config.id === 'conductometric-titration' && (() => {
        const stepId = currentStep?.id;
        if (stepId !== 'initial-conductance' && stepId !== 'titrate-naoh') return null;
        if (!state.flags['condWaterAdded'] || !state.flags['cellImmersed']) return null;

        const curCond = Number(state.variables['conductance'] ?? 8.52);
        const curVol = Number(state.variables['naohVolume'] ?? state.variables['volumeAdded'] ?? 0);
        const initialRecorded = Boolean(state.flags['initialCondRecorded']);
        const vCurveDone = Boolean(state.flags['vCurveDone']);
        const bridgeProps = state.apparatusProps['conductivity-bridge'] ?? {};
        const readings = (bridgeProps.readings as Array<{ v: number; g: number }>) ?? [];
        const phaseLabel =
          vCurveDone
            ? tDynamic('✓ V-Curve Complete')
            : curVol >= 10.2
              ? tDynamic('OH⁻ Excess (Rising)')
              : curVol >= 9.6
                ? tDynamic('Equivalence Minimum')
                : tDynamic('H⁺ Neutralizing (Falling)');

        const isNarrow = windowWidth < 640;

        return (
          <div
            id="conductometric-hud"
            style={{
              position: 'absolute',
              top: isNarrow ? 48 : 52,
              ...(isNarrow
                ? { left: '50%', transform: 'translateX(-50%)', maxWidth: '94%', alignItems: 'center' }
                : { right: 14, maxWidth: 'min(330px, 46%)', alignItems: 'flex-end' }),
              zIndex: 28,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: isNarrow ? 'center' : 'flex-end',
                gap: 7,
                padding: '7px 12px',
                borderRadius: 12,
                background: 'rgba(15, 23, 42, 0.92)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(56, 189, 248, 0.35)',
                boxShadow: '0 8px 20px rgba(0,0,0,0.22)',
                color: '#f8fafc',
                fontSize: '0.73rem',
              }}
            >
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#60a5fa', fontVariantNumeric: 'tabular-nums' }}>
                G: {curCond.toFixed(2)} mS/cm
              </span>
              <span style={{ color: '#64748b' }}>|</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#e2e8f0', fontVariantNumeric: 'tabular-nums' }}>
                V: {curVol.toFixed(1)} mL
              </span>
              <span style={{ color: '#64748b' }}>|</span>
              <span style={{ color: vCurveDone ? '#6ee7b7' : '#fcd34d', fontWeight: 700 }}>
                {phaseLabel} ({readings.length})
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: isNarrow ? 'center' : 'flex-end',
                gap: 6,
                padding: '5px 10px',
                borderRadius: 999,
                background: 'rgba(15, 23, 42, 0.90)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(59, 130, 246, 0.38)',
                boxShadow: '0 6px 16px rgba(0,0,0,0.20)',
              }}
            >
              {stepId === 'initial-conductance' && !initialRecorded && (
                <button
                  type="button"
                  id="btn-cond-record-initial"
                  onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'record-cond-reading' } })}
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    border: '1px solid #10b981',
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: '#ffffff',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {tDynamic('Record Initial Conductance (0.0 mL)')}
                </button>
              )}

              {stepId === 'titrate-naoh' && (
                <>
                  <button
                    type="button"
                    id="btn-cond-add-05"
                    disabled={!isBuretteFilled || curVol >= 30}
                    onClick={() => {
                      if (!isBuretteFilled) {
                        window.dispatchEvent(new CustomEvent('burette_empty_click'));
                        return;
                      }
                      dispatch({ type: 'ADD_SINGLE_DROP', payload: { dropVolumeMl: 0.5 } });
                    }}
                    style={{
                      padding: '5px 11px',
                      borderRadius: 999,
                      border: '1px solid #38bdf8',
                      background: 'linear-gradient(135deg, #0284c7, #0369a1)',
                      color: '#ffffff',
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      cursor: !isBuretteFilled || curVol >= 30 ? 'not-allowed' : 'pointer',
                      opacity: !isBuretteFilled || curVol >= 30 ? 0.55 : 1,
                    }}
                  >
                    +0.5 mL NaOH
                  </button>
                  <button
                    type="button"
                    id="btn-cond-add-10"
                    disabled={!isBuretteFilled || curVol >= 30}
                    onClick={() => {
                      if (!isBuretteFilled) {
                        window.dispatchEvent(new CustomEvent('burette_empty_click'));
                        return;
                      }
                      dispatch({ type: 'ADD_SINGLE_DROP', payload: { dropVolumeMl: 1.0 } });
                    }}
                    style={{
                      padding: '5px 11px',
                      borderRadius: 999,
                      border: '1px solid #818cf8',
                      background: 'linear-gradient(135deg, #4f46e5, #4338ca)',
                      color: '#ffffff',
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      cursor: !isBuretteFilled || curVol >= 30 ? 'not-allowed' : 'pointer',
                      opacity: !isBuretteFilled || curVol >= 30 ? 0.55 : 1,
                    }}
                  >
                    +1.0 mL NaOH
                  </button>
                  <button
                    type="button"
                    id="btn-cond-record-pt"
                    onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'record-cond-reading' } })}
                    style={{
                      padding: '5px 11px',
                      borderRadius: 999,
                      border: '1px solid #10b981',
                      background: 'linear-gradient(135deg, #059669, #047857)',
                      color: '#ffffff',
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                    }}
                  >
                    {tDynamic('Record Point')}
                  </button>
                </>
              )}
            </div>
          </div>
        );
      })()}

      {/* Single-Click Rinse-All Button (reactivity-of-metals between metal rounds) */}
      {config.id === 'reactivity-of-metals' && (() => {
        const stepId = currentStep?.id;
        const needsRinse =
          (stepId === 'test-zinc' && !state.flags['round2Rinsed']) ||
          (stepId === 'test-iron' && !state.flags['round3Rinsed']) ||
          (stepId === 'test-copper' && !state.flags['round4Rinsed']);
        if (!needsRinse) return null;
        const isAnimatingNow = Object.values(state.animations).some(Boolean);
        return (
          <div
            style={{
              position: 'absolute',
              top: '7%',
              left: '64%',
              transform: 'translate(-50%, 0)',
              zIndex: 28,
            }}
          >
            <button
              type="button"
              id="btn-rinse-all-tubes"
              disabled={isAnimatingNow}
              onClick={() => {
                if (isAnimatingNow) return;
                dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'rinse-all-tubes' } });
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 18px',
                borderRadius: 999,
                border: '1.5px solid #0284c7',
                background: isAnimatingNow
                  ? 'linear-gradient(135deg, #0369a1, #075985)'
                  : 'linear-gradient(135deg, #0284c7, #0369a1)',
                color: '#ffffff',
                fontSize: '0.82rem',
                fontWeight: 700,
                cursor: isAnimatingNow ? 'not-allowed' : 'pointer',
                opacity: isAnimatingNow ? 0.78 : 1,
                boxShadow: '0 6px 18px rgba(2, 132, 199, 0.38)',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease',
              }}
            >
              <span>🚿</span>
              <span>{tDynamic(isAnimatingNow ? 'Rinsing All Four Test Tubes...' : 'Rinse All Four Test Tubes')}</span>
            </button>
          </div>
        );
      })()}

      {/* Glass Rod Status & Selection HUD for pH of Common Samples */}
      {config.id === 'ph-common-samples' && currentStep?.id === 'test-samples-ph' && (() => {
        const activeSampleLetter = (['A', 'B', 'C', 'D', 'E', 'F'] as const).find(
          (l) => state.flags[`rodHas${l}`]
        );
        const needsRinse = Boolean(state.flags['rodNeedsRinse']);
        const sampleNames: Record<string, string> = {
          A: 'dil. HCl',
          B: 'Lemon Juice',
          C: 'CH₃COOH',
          D: 'Dist. Water',
          E: 'dil. NaHCO₃',
          F: 'dil. NaOH',
        };
        const isRodSelected = selectedToolId === 'glass-rod';
        const testedCount = (['A', 'B', 'C', 'D', 'E', 'F'] as const).filter(
          (l) => Boolean(state.flags[`tested${l}`])
        ).length;

        const statusText = needsRinse
          ? 'Used — Rinse in Rinse Water Beaker'
          : activeSampleLetter
          ? `Carrying Sample ${activeSampleLetter} (${sampleNames[activeSampleLetter]}) → Drop on White Tile`
          : testedCount === 6
          ? 'All 6 samples tested! Compare with pH Chart'
          : 'Clean & Ready — Dip in a filled tube (A–F)';

        return (
          <div
            id="ph-glass-rod-hud"
            style={{
              position: 'absolute',
              top: 12,
              left: 12,
              zIndex: 25,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
              maxWidth: '46%',
              padding: '6px 10px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-card)',
              border: `1.5px solid ${needsRinse ? '#f59e0b' : activeSampleLetter ? '#0284c7' : isRodSelected ? 'var(--accent)' : 'var(--border)'}`,
              boxShadow: 'var(--shadow-sm)',
              fontSize: '0.72rem',
            }}
          >
            <button
              type="button"
              id="btn-select-glass-rod"
              onClick={() => onSelectTool?.('glass-rod')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '3px 8px',
                borderRadius: 6,
                border: `1px solid ${isRodSelected ? 'var(--accent)' : 'var(--border)'}`,
                background: isRodSelected ? 'var(--accent)' : 'var(--bg-secondary)',
                color: isRodSelected ? '#ffffff' : 'var(--text-primary)',
                fontWeight: 700,
                fontSize: '0.7rem',
                cursor: 'pointer',
              }}
            >
              <span>🥢</span>
              <span>{isRodSelected ? 'Glass Rod Selected' : 'Select Glass Rod'}</span>
            </button>
            <span
              style={{
                fontWeight: 600,
                color: needsRinse ? '#d97706' : activeSampleLetter ? '#0284c7' : testedCount === 6 ? '#059669' : 'var(--text-secondary)',
              }}
            >
              {statusText}
            </span>
          </div>
        );
      })()}

      {/* Quick Workbench Table Surface Corner Toggle */}
      <button
        type="button"
        id="btn-bench-table-corner-toggle"
        onClick={handleToggleTable}
        title={showTableSurface ? t('bench.hideTable', 'Hide Table') : t('bench.showTable', 'Show Table')}
        style={{
          position: 'absolute',
          top: 12,
          right: hasBurette && (isBuretteFilled || (state.variables['volumeAdded'] ?? 0) > 0) ? 140 : 12,
          zIndex: 25,
          display: 'flex',
          alignItems: 'center',
          gap: 5,
          padding: '5px 10px',
          borderRadius: 'var(--radius-md)',
          background: showTableSurface ? 'var(--bg-card)' : 'rgba(59, 130, 246, 0.15)',
          border: showTableSurface ? '1px solid var(--border)' : '1px solid #3b82f6',
          fontSize: '0.72rem',
          fontWeight: 600,
          color: showTableSurface ? 'var(--text-secondary)' : '#2563eb',
          cursor: 'pointer',
          boxShadow: 'var(--shadow-xs)',
          transition: 'all 0.15s ease',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-1px)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
        }}
      >
        <span style={{ fontSize: '0.85rem' }}>{showTableSurface ? '🪵' : '✨'}</span>
        <span>{showTableSurface ? t('bench.hideTable', 'Hide Table') : t('bench.showTable', 'Show Table')}</span>
      </button>

      {/* Live volume reading indicator (Positioned in top-right empty space) */}
      {hasBurette && (isBuretteFilled || (state.variables['volumeAdded'] ?? 0) > 0) && (
        <div style={{
          position: 'absolute',
          top: 12,
          right: 12,
          padding: '6px 12px',
          borderRadius: 'var(--radius-md)',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          fontSize: '0.75rem',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-secondary)',
          boxShadow: 'var(--shadow-card)',
          zIndex: 20,
        }}>
          {t('common.volume', 'Vol')}: {(state.variables['volumeAdded'] ?? 0).toFixed(1)} mL
        </div>
      )}

      {/* Stopcock control (docked cleanly in bottom-right empty space to avoid colliding with glassware) */}
      {hasBurette && config.interactions.some(i => i.trigger.type === 'stopcock') && state.flags['stopcockEnabled'] && (
        <StopcockUI
          state={state}
          dispatch={dispatch}
          config={config}
        />
      )}

      {/* Mark Endpoint button (Docked cleanly above the action bar during titration step) */}
      {config.steps[state.currentStepIndex]?.id === 'titrating' && (
        <button
          id="btn-mark-endpoint"
          className="btn-primary"
          onClick={() => dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'mark-endpoint' } })}
          style={{
            position: 'absolute',
            bottom: 58,
            left: 12,
            zIndex: 36,
            fontSize: '0.8rem',
            padding: '7px 14px',
            background: 'linear-gradient(135deg, #059669, #047857)',
            boxShadow: '0 4px 14px rgba(5, 150, 105, 0.4)',
          }}
        >
          ✓ {t('lab.markEndpoint')}
        </button>
      )}

      {/* ── Real-Time Reaction & Stoichiometry Inspector Modal ── */}
      {state.activeVesselInspectionId && (() => {
        const vesselId = state.activeVesselInspectionId;
        const appConfig = config.apparatus.find(a => a.id === vesselId);
        const mixture = state.vesselMixtures?.[vesselId] ?? (appConfig ? createInitialVesselMixture(appConfig, config, state.variables) : createEmptyMixture(vesselId, 0));
        const vesselLabel = appConfig?.label ?? 'Reaction Vessel';

        return (
          <ChemicalInspectorModal
            mixture={mixture}
            vesselLabel={vesselLabel}
            vessels={vesselsList}
            initialVesselId={vesselId}
            onClose={() => dispatch({ type: 'INSPECT_VESSEL', payload: { vesselId: null } })}
            onAddChemical={(addition, targetVesselId) => {
              dispatch({ type: 'MIX_CHEMICAL', payload: { vesselId: targetVesselId || vesselId, addition } });
            }}
          />
        );
      })()}
    </div>
  );
};


// ── Drop Zone Component ──────────────────────────────────────────

type DropZoneProps = {
  zone: DropZoneConfig;
  isActive: boolean;
  isDragCompatible?: boolean;
  activeDragId?: string | null;
  state: ExperimentState;
  config: ExperimentConfig;
  solutionColor: string;
  benchScale?: number;
  onZoneClick?: () => void;
};

const DropZone: React.FC<DropZoneProps> = ({
  zone,
  isActive,
  isDragCompatible = false,
  activeDragId = null,
  state,
  config,
  onZoneClick,
}) => {
  const { tDynamic } = useLanguage();

  // Helper to determine if an apparatus is a reagent, tool, or consumable rather than stationary bench equipment
  const isReagentOrConsumable = (app: ApparatusConfig) => {
    const comp = app.component;
    if (['TestTube', 'Beaker'].includes(comp)) {
      return false;
    }
    if (
      [
        'ReagentBottle',
        'Dropper',
        'Matchstick',
        'GlassRod',
        'RubberCork',
        'Spatula',
        'WashBottle',
        'ConductivityCell',
        'GlassElectrode',
        'TestPaper',
        'LitmusPaper',
        'UniversalIndicatorPaper',
        'WatchGlassTool',
        'FilterPaper',
      ].includes(comp)
    ) {
      return true;
    }
    const id = app.id.toLowerCase();
    const lbl = (app.label || '').toLowerCase();
    return (
      id.includes('bottle') ||
      id.includes('titrant') ||
      id.includes('sample') ||
      id.includes('indicator') ||
      id.includes('buffer') ||
      id.includes('acid') ||
      id.includes('base') ||
      id.includes('water') ||
      id.includes('granules') ||
      id.includes('powder') ||
      id.includes('solution') ||
      lbl.includes('titrant') ||
      lbl.includes('solution') ||
      lbl.includes('indicator') ||
      lbl.includes('buffer') ||
      lbl.includes('sample')
    );
  };

  // Look up accepted apparatus details from config
  const acceptedApparatuses = (zone.accepts ?? [])
    .map(id => config?.apparatus?.find(a => a.id === id))
    .filter(Boolean) as ApparatusConfig[];

  const placeableApparatuses = acceptedApparatuses.filter(app => !isReagentOrConsumable(app));
  const primaryApparatus = placeableApparatuses[0] ?? acceptedApparatuses[0];

  // 1. Direct placement match: an apparatus is placed directly in this specific zone
  const hasDirectPlacedApparatus = Object.values(state.placedApparatus).includes(zone.id);

  // 2. Check if all equipment that this zone is meant to receive have already been placed on the bench
  const allAcceptedApparatusPlaced =
    placeableApparatuses.length > 0 &&
    placeableApparatuses.every(
      app =>
        app.id in state.placedApparatus ||
        Boolean(state.flags[`${app.id}Placed`]) ||
        Boolean(state.flags[`${app.id.replace(/-/g, '')}Placed`])
    );

  const hasApparatusPlaced = hasDirectPlacedApparatus || allAcceptedApparatusPlaced;

  // 3. Chemical / Reagent placed check:
  // Once a chemical is placed / poured / added, or action is completed, it should be marked as placed!
  const isChemicalPlaced = (() => {
    // Burette filling zones (e.g. 'burette-top-zone'):
    if (zone.id.includes('burette') && (zone.id.includes('top') || zone.id.includes('fill'))) {
      const buretteFilled =
        Boolean(state.flags['buretteFilled']) ||
        Boolean(state.flags['burette-filled']) ||
        (Number(state.apparatusProps['burette']?.liquidLevel) >= 0.9);
      // In EDTA titration there is a refill step when v1 is complete and v2 is starting
      const isRefillStep = Boolean(state.flags['v1EndpointBlue'] && !state.flags['v2EndpointBlue'] && !zone.id.includes('top'));
      if (buretteFilled && !isRefillStep) {
        return true;
      }
    }

    // Check completed actions and flags for chemical drop interactions on this zone:
    const interactionsForZone = config?.interactions?.filter(
      i =>
        i.trigger.type === 'drop' &&
        i.trigger.target === zone.id &&
        !i.effects?.some(e => e.type === 'placeApparatus')
    ) ?? [];

    if (interactionsForZone.length > 0) {
      const actionsForZone = interactionsForZone
        .map(i => i.completesAction)
        .filter(Boolean) as string[];

      if (actionsForZone.length > 0 && actionsForZone.every(act => state.completedActions.includes(act))) {
        return true;
      }

      const flagsSet = interactionsForZone.flatMap(i =>
        (i.effects ?? []).filter(e => e.type === 'setFlag' && e.value === true).map(e => (e as any).key)
      );
      if (flagsSet.length > 0 && flagsSet.every(f => state.flags[f] === true)) {
        return true;
      }
    }

    return false;
  })();

  const hasItem = hasApparatusPlaced || isChemicalPlaced;

  const isMouthOrOpening =
    zone.id.includes('mouth') ||
    zone.id.includes('opening') ||
    zone.id.includes('neck') ||
    zone.id.includes('top') ||
    zone.id.includes('beaker-zone') ||
    zone.id.includes('tube-zone') ||
    zone.id.includes('flask-zone');

  // A zone is an apparatus placement zone ONLY if:
  // 1. It is not an opening/mouth for adding reagents
  // 2. It accepts at least one real piece of stationary apparatus
  // 3. And it is designated for equipment placement on stand/bench
  const isBenchPlacementZone =
    !isMouthOrOpening &&
    placeableApparatuses.length > 0 &&
    (
      zone.id.startsWith('bench-') ||
      zone.id.includes('stand') ||
      zone.id.includes('clamp') ||
      zone.id.includes('plate') ||
      zone.id.includes('slot') ||
      zone.id.includes('rack') ||
      (config?.interactions?.some(i => i.trigger.type === 'drop' && i.trigger.target === zone.id && i.effects?.some(e => e.type === 'placeApparatus')) ?? false)
    );

  const acceptsAnyReagents = acceptedApparatuses.some(app => isReagentOrConsumable(app));

  const [isHovered, setIsHovered] = React.useState(false);

  const { setNodeRef, isOver } = useDroppable({
    id: zone.id,
    disabled: Boolean(hasItem && isBenchPlacementZone && !acceptsAnyReagents),
  });

  const isDraggingAcceptedTool = Boolean(
    activeDragId &&
    zone.accepts?.includes(activeDragId) &&
    acceptedApparatuses.some(app => app.id === activeDragId && isReagentOrConsumable(app))
  );

  const isTargetOfCurrentDrag = Boolean(
    activeDragId &&
    (config?.id === 'properties-acids-bases' || config?.id === 'properties-acetic-acid' || config?.id === 'soap-cleaning-action' || config?.id === 'conductometric-titration' || config?.id === 'chloride-mohr-method' || config?.id === 'dissolved-oxygen-winkler' ? isDragCompatible : zone.accepts?.includes(activeDragId)) &&
    (!hasItem || isDraggingAcceptedTool)
  );

  // When an apparatus or chemical has already been placed in its place, the indication border is hidden!
  // When idle (not dragging), chemical zones never show indication borders; only unplaced bench equipment zones show faint placement guides.
  const isZoneVisible =
    (!hasItem || isDraggingAcceptedTool) &&
    (
      isOver ||
      isActive ||
      Boolean(activeDragId && (isDragCompatible || isTargetOfCurrentDrag)) ||
      (!activeDragId && isBenchPlacementZone)
    );

  return (
    <div
      ref={setNodeRef}
      id={`dropzone-${zone.id}`}
      onClick={onZoneClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        cursor: onZoneClick ? 'pointer' : undefined,
        position: 'absolute',
        left: `${zone.position.x - zone.size.width / 2}%`,
        top: `${zone.position.y - zone.size.height / 2}%`,
        width: `${zone.size.width}%`,
        height: `${zone.size.height}%`,
        borderRadius: zone.shape === 'circle' ? '50%' : 'var(--radius-lg, 12px)',
        border: `2px dashed ${
          !isZoneVisible
            ? 'transparent'
            : isOver
              ? '#2563eb'
              : isActive || (activeDragId && (isDragCompatible || isTargetOfCurrentDrag))
                ? '#3b82f6'
                : !activeDragId && isBenchPlacementZone && !hasItem
                  ? isHovered ? 'rgba(59, 130, 246, 0.45)' : 'rgba(59, 130, 246, 0.18)'
                  : 'transparent'
        }`,
        background: !isZoneVisible
          ? 'transparent'
          : isOver
            ? 'rgba(37, 99, 235, 0.18)'
            : isActive || (activeDragId && (isDragCompatible || isTargetOfCurrentDrag))
              ? 'rgba(59, 130, 246, 0.12)'
              : !activeDragId && isBenchPlacementZone && !hasItem && isHovered
                ? 'rgba(59, 130, 246, 0.03)'
                : 'transparent',
        boxShadow: !isZoneVisible
          ? 'none'
          : isOver
            ? '0 0 20px rgba(37, 99, 235, 0.45)'
            : isActive || (activeDragId && (isDragCompatible || isTargetOfCurrentDrag))
              ? '0 0 16px rgba(59, 130, 246, 0.35)'
              : !activeDragId && isBenchPlacementZone && !hasItem && isHovered
                ? '0 2px 10px rgba(59, 130, 246, 0.08)'
                : 'none',
        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: isOver || isActive || isTargetOfCurrentDrag ? 24 : isBenchPlacementZone && !hasItem ? 12 : 5,
        pointerEvents: hasItem && !isActive && !isTargetOfCurrentDrag ? 'none' : 'auto',
      }}
    >
      {/* Drop Zone Label: Dedicated opaque pill pinned above the zone, visible ONLY on hover or when dragging over */}
      {(!hasItem || isDraggingAcceptedTool) && isZoneVisible && (isHovered || isOver || isActive) && (
        <div
          style={{
            position: 'absolute',
            top: zone.position.y < 25 ? '105%' : '-15px',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            zIndex: 14,
            whiteSpace: 'nowrap',
            animation: 'fadeIn 0.15s ease-out',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.68rem',
              fontWeight: 700,
              color: isOver ? '#1e3a8a' : isActive || isDragCompatible || isTargetOfCurrentDrag ? '#1d4ed8' : '#2563eb',
              background: 'rgba(255, 255, 255, 0.96)',
              padding: '3px 10px',
              borderRadius: 12,
              border: `1.5px solid ${
                isOver ? '#2563eb' : isActive || isDragCompatible || isTargetOfCurrentDrag ? '#60a5fa' : 'rgba(59, 130, 246, 0.45)'
              }`,
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
              letterSpacing: '0.02em',
              transition: 'all 0.2s ease',
            }}
          >
            <span style={{ fontSize: '0.75rem' }}>📍</span>
            <span>{tDynamic(zone.label)}</span>
          </span>
        </div>
      )}

      {/* Central placement watermark & apparatus silhouette, visible ONLY on hover or when dragging */}
      {!hasItem && isBenchPlacementZone && isZoneVisible && (isHovered || isOver || Boolean(activeDragId)) && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
            pointerEvents: 'none',
            userSelect: 'none',
            opacity: isOver ? 0.95 : isActive || isDragCompatible || isTargetOfCurrentDrag ? 0.9 : 0.7,
            transition: 'all 0.2s ease',
            textAlign: 'center',
            padding: '6px',
            maxWidth: '100%',
          }}
        >
          <span
            style={{
              fontSize: '1.9rem',
              lineHeight: 1,
              filter: 'drop-shadow(0 2px 4px rgba(0, 0, 0, 0.12))',
              transform: isOver ? 'scale(1.15)' : isDragCompatible || isTargetOfCurrentDrag ? 'scale(1.08)' : 'scale(1)',
              transition: 'transform 0.2s ease',
            }}
          >
            {primaryApparatus?.icon ?? '🥛'}
          </span>
          <span
            style={{
              fontSize: '0.64rem',
              fontWeight: 700,
              color: '#1d4ed8',
              background: 'rgba(239, 246, 255, 0.92)',
              padding: '2px 8px',
              borderRadius: 8,
              border: '1px solid rgba(191, 219, 254, 0.9)',
              whiteSpace: 'nowrap',
              maxWidth: '96%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {primaryApparatus ? tDynamic(primaryApparatus.label) : tDynamic(zone.label)}
          </span>
          <span
            style={{
              fontSize: '0.55rem',
              fontWeight: 600,
              color: isOver ? '#1e40af' : isActive || isDragCompatible || isTargetOfCurrentDrag ? '#2563eb' : '#64748b',
              letterSpacing: '0.01em',
            }}
          >
            {isOver
              ? tDynamic('Drop to place')
              : isDragCompatible || isTargetOfCurrentDrag
                ? tDynamic('Place here')
                : tDynamic('Drag here')}
          </span>
        </div>
      )}
    </div>
  );
};


// ── Stopcock UI (Docked in empty space) ──────────────────────────

type StopcockUIProps = {
  state: ExperimentState;
  dispatch: React.Dispatch<ExperimentAction>;
  config: ExperimentConfig;
};

const StopcockUI: React.FC<StopcockUIProps> = ({ state, dispatch }) => {
  const { t } = useLanguage();
  const stopcockOpen = state.variables['stopcockOpen'] ?? 0;
  const rotation = stopcockOpen * 90;

  const handlePointerDown = () => {
    dispatch({ type: 'SET_STOPCOCK', payload: { apparatusId: 'burette', openAmount: 0.3 } });
  };

  const handlePointerUp = () => {
    dispatch({ type: 'SET_STOPCOCK', payload: { apparatusId: 'burette', openAmount: 0 } });
  };

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        right: 16,
        zIndex: 25,
        cursor: 'pointer',
        userSelect: 'none',
        touchAction: 'none',
        background: 'var(--bg-card, rgba(255,255,255,0.95))',
        padding: '6px 12px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-card)',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      <span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
        {t('lab.stopcock')}
      </span>
      <svg width="24" height="24" viewBox="0 0 30 30">
        <g transform={`rotate(${rotation}, 15, 15)`}>
          <rect x="6" y="13" width="18" height="4" rx="2"
            fill={stopcockOpen > 0 ? '#2563eb' : '#94a3b8'}
            stroke={stopcockOpen > 0 ? '#1d4ed8' : '#64748b'}
            strokeWidth="1" />
        </g>
        <circle cx="15" cy="15" r="3" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1" />
      </svg>
    </div>
  );
};


export default GenericBench;
