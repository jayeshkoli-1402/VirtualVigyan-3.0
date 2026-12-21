/**
 * ═══════════════════════════════════════════════════════════════════
 *  GenericLab — Main experiment renderer
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Takes an ExperimentConfig and renders the complete experiment:
 *  three-panel lab layout, calculation form, results screen.
 *  All driven by the config — zero experiment-specific code.
 * ═══════════════════════════════════════════════════════════════════
 */

import React, { useReducer, useState, useCallback, useEffect, useRef, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragStartEvent, DragEndEvent, DragOverEvent } from '@dnd-kit/core';
import type { ExperimentConfig } from '../../engine/experimentConfig';
import { createExperiment } from '../../engine/experimentRunner';
import { validateDrop } from '../../engine/validationEngine';
import type { validateCalculation } from '../../engine/scoringEngine';
import { getApparatusComponent } from '../../apparatus';
import GenericToolbox, { SolidReagentBadge } from './GenericToolbox';
import GenericBench from './GenericBench';
import GenericInstructions from './GenericInstructions';
import GenericCalculation from './GenericCalculation';
import GenericResults from './GenericResults';
import { useLanguage } from '../../i18n/LanguageContext';
import type { PrivateLabContext } from '../../types/privateLab';

type GenericLabProps = {
  config: ExperimentConfig;
  onBackToSelector: () => void;
  privateLabContext?: PrivateLabContext;
};

const GenericLab: React.FC<GenericLabProps> = ({ config, onBackToSelector, privateLabContext }) => {
  const { tDynamic } = useLanguage();
  const [reducer, initialState] = useMemo(() => createExperiment(config), [config]);
  const [state, dispatch] = useReducer(reducer, initialState);

  const [mistakeMessage, setMistakeMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [selectedToolId, setSelectedToolId] = useState<string | null>(null);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);
  const [activeDropZone, setActiveDropZone] = useState<string | null>(null);

  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  // Lifted calculation form draft state so returning from Calculation to Lab and back preserves student entries
  const [calcAnswers, setCalcAnswers] = useState<Record<string, string>>({});
  const [vivaAnswers, setVivaAnswers] = useState<Record<string, number>>({});
  const [calcResults, setCalcResults] = useState<ReturnType<typeof validateCalculation> | null>(null);
  const [calcSubmitted, setCalcSubmitted] = useState(false);

  // Clear calculation/Viva/UI state when the experiment engine resets (e.g. clicking Try Again or Header Reset)
  useEffect(() => {
    if (
      state.currentStepIndex === 0 &&
      !state.finished &&
      state.completedActions.length === 0 &&
      Object.keys(state.studentAnswers).length === 0 &&
      state.mistakes.length === 0
    ) {
      setCalcAnswers({});
      setVivaAnswers({});
      setCalcResults(null);
      setCalcSubmitted(false);
      setMistakeMessage(null);
      setStatusMessage(null);
      setSelectedToolId(null);
    }
  }, [state.currentStepIndex, state.finished, state.completedActions.length, state.studentAnswers, state.mistakes.length]);

  // DnD sensors
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: { distance: 5 },
  });
  const touchSensor = useSensor(TouchSensor, {
    activationConstraint: { delay: 100, tolerance: 5 },
  });
  const sensors = useSensors(pointerSensor, touchSensor);

  // Responsive
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  // Assessment Timer support
  const timeLimitMinutes = privateLabContext?.lab.restrictions.timeLimitMinutes || 0;
  const [remainingSeconds, setRemainingSeconds] = useState(timeLimitMinutes * 60);

  useEffect(() => {
    (window as any)._vv_lab_start_time = Date.now();
  }, []);

  useEffect(() => {
    if (timeLimitMinutes <= 0) return;
    const interval = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setMistakeMessage('Time limit reached for this assessment evaluation!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timeLimitMinutes]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Start experiment on mount
  useEffect(() => {
    dispatch({ type: 'START_EXPERIMENT' });
  }, []);

  // Continuous TICK for timers and flow animations
  useEffect(() => {
    if (!config.continuousUpdates && !config.id.includes('titration')) return;

    const tickRate = 100; // ms
    const interval = setInterval(() => {
      dispatch({ type: 'TICK', payload: { deltaMs: tickRate } });
      // Legacy titration flow support
      dispatch({ type: 'TICK_FLOW', payload: { deltaMs: tickRate } });
    }, tickRate);

    return () => clearInterval(interval);
  }, [config.continuousUpdates, config.id]);

  // Clear mistake and status messages after delay
  useEffect(() => {
    if (mistakeMessage) {
      const timer = setTimeout(() => setMistakeMessage(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [mistakeMessage]);

  useEffect(() => {
    if (statusMessage) {
      const timer = setTimeout(() => setStatusMessage(null), 4500);
      return () => clearTimeout(timer);
    }
  }, [statusMessage]);

  // Emit clear observation messages when properties-acids-bases deferred animations complete
  const prevFlagsRef = useRef<Record<string, boolean>>({});
  useEffect(() => {
    if (config.id !== 'properties-acids-bases') return;
    const prev = prevFlagsRef.current;
    const f = state.flags;

    const flagMessages: Array<[string, string]> = [
      ['litmusTestedHCl', 'Tube A (HCl): Blue litmus turns red in acidic solution.'],
      ['litmusTestedNaOH', 'Tube B (NaOH): Red litmus turns blue in basic solution.'],
      ['zincInHCl', 'Tube C (HCl): Zinc granules settled and brisk H₂ gas bubbles are evolving! Test with the Burning Splinter.'],
      ['splinterTestedHCl', 'Tube C (HCl): Hydrogen gas confirmed! Burns with a squeaky pop sound.'],
      ['zincInNaOH', 'Tube D (NaOH): Zinc granules added. Gently warm Tube D using the Bunsen Burner to start H₂ evolution.'],
      ['naohWarmed', 'Tube D (Zn + NaOH): Gently warmed — H₂ gas bubbles are now evolving! Test with the Burning Splinter.'],
      ['splinterTestedNaOH', 'Tube D (NaOH): Hydrogen gas confirmed after gentle warming — burns with a squeaky pop sound!'],
      ['na2co3InHCl', 'Tube E (HCl): White Na₂CO₃ added — brisk CO₂ effervescence! Drag the Gas Delivery Tube onto the Lime Water beaker.'],
      ['limewaterMilky', 'Lime Water Beaker: CO₂ gas bubbled in — lime water turned MILKY (CaCO₃↓)!'],
      ['na2co3InNaOH', 'Tube F (Na₂CO₃ + NaOH): Solid settled with NO gas bubbles — both are basic, so no characteristic reaction occurs.'],
    ];

    for (const [key, msg] of flagMessages) {
      if (f[key] && !prev[key]) {
        setStatusMessage(msg);
      }
    }
    prevFlagsRef.current = { ...f };
  }, [config.id, state.flags]);

  // Emit clear observation messages when properties-acetic-acid deferred animations complete
  const prevAceticFlagsRef = useRef<Record<string, boolean>>({});
  useEffect(() => {
    if (config.id !== 'properties-acetic-acid') return;
    const prev = prevAceticFlagsRef.current;
    const f = state.flags;

    const flagMessages: Array<[string, string]> = [
      ['odourNoted', 'Activity 1 (Odour): Sharp, pungent vinegar-like smell observed safely by wafting!'],
      ['waterAddedTube2', 'Tube 2: Distilled water added. Next, drag Acetic Acid (CH₃COOH) into Tube 2.'],
      ['aceticAddedTube2', 'Tube 2: Acetic acid added. Next, drag the Glass Rod into Tube 2 to stir and mix.'],
      ['solubilityConfirmed', 'Activity 2 (Miscibility): Acetic acid dissolved completely in water to form a clear, homogeneous solution!'],
      ['rodHasAcetic', 'Glass Rod dipped in Tube 1 (CH₃COOH). Now touch the Glass Rod onto the Blue Litmus Strip.'],
      ['litmusTurnedRed', 'Activity 3 (Litmus Test): Blue litmus paper turned RED immediately — confirming acidic nature!'],
      ['nahco3Added', 'Tube 3: White solid NaHCO₃ placed in tube. Next, add Acetic Acid (CH₃COOH) into Tube 3.'],
      ['nahco3Reacted', 'Tube 3: Brisk effervescence of CO₂ gas! Drag the Gas Delivery Tube onto the Fresh Lime Water beaker.'],
      ['limewaterMilky', 'Activity 4 (Lime Water Test): CO₂ gas turned fresh lime water MILKY white (CaCO₃↓)!'],
    ];

    for (const [key, msg] of flagMessages) {
      if (f[key] && !prev[key]) {
        setStatusMessage(msg);
      }
    }
    prevAceticFlagsRef.current = { ...f };
  }, [config.id, state.flags]);

  // Emit clear observation messages when soap-cleaning-action deferred animations complete
  const prevSoapFlagsRef = useRef<Record<string, boolean>>({});
  const prevSoapMistakeLenRef = useRef<number>(0);
  useEffect(() => {
    if (config.id !== 'soap-cleaning-action') return;
    const prev = prevSoapFlagsRef.current;
    const f = state.flags;

    const flagMessages: Array<[string, string]> = [
      ['softWaterFilled', 'Tube A: 10 mL Soft Water added. Add 10 mL Hard Water to Tube B next.'],
      ['hardWaterFilled', 'Tube B: 10 mL Hard Water (Ca²⁺) added! Proceed to test Tube A (Soft Water) with soap solution.'],
      ['softLatherComplete', 'Tube A (Soft Water): Thick, persistent soap lather formed cleanly without any scum!'],
      ['scumObserved', 'Tube B (Hard Water): White curdy calcium stearate scum formed (Ca²⁺ precipitated soap). Keep adding soap!'],
      ['hardLatherComplete', 'Tube B (Hard Water): Persistent lather formed above white curdy scum after excess soap consumed!'],
    ];

    for (const [key, msg] of flagMessages) {
      if (f[key] && !prev[key]) {
        setStatusMessage(msg);
      }
    }
    if (state.mistakes.length > prevSoapMistakeLenRef.current) {
      const latestMistake = state.mistakes[state.mistakes.length - 1];
      if (latestMistake) setMistakeMessage(latestMistake);
    }
    prevSoapMistakeLenRef.current = state.mistakes.length;
    prevSoapFlagsRef.current = { ...f };
  }, [config.id, state.flags, state.mistakes]);

  // Emit clear observation messages for types-of-reactions
  const prevReactionFlagsRef = useRef<Record<string, boolean>>({});
  useEffect(() => {
    if (config.id !== 'types-of-reactions') return;
    const prev = prevReactionFlagsRef.current;
    const f = state.flags;

    const flagMessages: Array<[string, string]> = [
      ['hasCaO', 'Quicklime (CaO) lumps placed in the beaker. Pour Distilled Water onto CaO to observe the combination reaction.'],
      ['slakedLimeFormed', 'Reaction 1 (Combination, Exothermic): Vigorous hissing and heat released! Slaked lime Ca(OH)₂ formed.'],
      ['boilingTubePlaced', 'Hard glass boiling tube clamped securely above the Bunsen burner. Now add FeSO₄·7H₂O crystals.'],
      ['hasFeSO4Crystals', 'Pale-green FeSO₄·7H₂O crystals added. Ignite the Bunsen burner to begin heating.'],
      ['feso4Dehydrated', 'Gentle heating complete: Green crystals turned white (anhydrous FeSO₄) with water droplets condensed on the cooler upper walls.'],
      ['feso4Decomposed', 'Thermal decomposition complete: Reddish-brown Fe₂O₃ residue formed with visual SO₂/SO₃ gas wisps. Turn off the Bunsen burner.'],
      ['hasCuSO4', 'Blue CuSO₄(aq) solution added. Immerse the Clean Iron Nail into the test tube.'],
      ['ironDisplacedCu', 'Reaction 3 (Displacement): Blue CuSO₄ shifted to pale green FeSO₄ and reddish-brown Cu deposited on the iron nail.'],
      ['hasNa2SO4', 'Clear Na₂SO₄(aq) solution added. Pour BaCl₂(aq) solution into the precipitation tube.'],
      ['baSO4Precipitated', 'Reaction 4 (Double Displacement): Dense white BaSO₄(s)↓ precipitate settled beneath clearer NaCl(aq) supernatant.'],
    ];

    for (const [key, msg] of flagMessages) {
      if (f[key] && !prev[key]) {
        setStatusMessage(msg);
      }
    }
    prevReactionFlagsRef.current = { ...f };
  }, [config.id, state.flags]);

  // Emit completion feedback for reactivity-of-metals round rinses
  const prevMetalsRinseRef = useRef<Record<string, boolean>>({});
  useEffect(() => {
    if (config.id !== 'reactivity-of-metals') return;
    const prev = prevMetalsRinseRef.current;
    const f = state.flags;
    for (const key of ['round2Rinsed', 'round3Rinsed', 'round4Rinsed']) {
      if (f[key] && !prev[key]) {
        setStatusMessage('All four test tubes (A–D) rinsed and emptied cleanly! Pour fresh salt solutions before testing the next metal.');
      }
    }
    prevMetalsRinseRef.current = { ...f };
  }, [config.id, state.flags]);

  // Emit clear completion feedback for ph-metric-titration steps & surface reducer mistakes
  const prevPhMetricFlagsRef = useRef<Record<string, boolean>>({});
  const prevPhMetricMistakesLenRef = useRef<number>(0);
  useEffect(() => {
    if (config.id !== 'ph-metric-titration') return;
    const prev = prevPhMetricFlagsRef.current;
    const f = state.flags;

    const msgs: Array<[string, string]> = [
      ['burettePlaced', '50 mL Burette clamped securely on the Retort Stand. Next, fill it to the 0.0 mL mark with 0.1 M NaOH.'],
      ['buretteFilled', 'Burette filled with 0.1 M NaOH to the 0.0 mL mark. Place the Magnetic Stirrer, Beaker, and Digital pH Meter next.'],
      ['electrodeImmersed', 'Combined Glass Electrode immersed in the reaction beaker. Now pour pH 4.00 Buffer to standardize the acidic point.'],
      ['calibrated4', 'pH 4.00 calibration recorded! Next, rinse the electrode with the Wash Bottle (Distilled H₂O) before pH 9.20 calibration.'],
      ['electrodeRinsed', 'Electrode rinsed with Distilled Water and previous buffer cleared. Now pour pH 9.20 Buffer into the beaker.'],
      ['calibrated9', 'Two-point pH calibration complete (pH 4.00 & 9.20)! Now add 20.0 mL of the Unknown HCl Sample into the beaker.'],
      ['hclAdded', '20.0 mL Unknown HCl added (initial reading pH 1.85). Turn ON the Magnetic Stirrer and titrate slowly with 0.1 M NaOH.'],
      ['titrationComplete', 'Equivalence point reached near 20.0 mL NaOH! Close the burette tap and click Continue to enter your calculations.'],
    ];
    for (const [key, msg] of msgs) {
      if (f[key] && !prev[key]) {
        setStatusMessage(msg);
      }
    }
    prevPhMetricFlagsRef.current = { ...f };

    if (state.mistakes.length > prevPhMetricMistakesLenRef.current) {
      const latest = state.mistakes[state.mistakes.length - 1];
      if (latest) setMistakeMessage(latest);
    }
    prevPhMetricMistakesLenRef.current = state.mistakes.length;
  }, [config.id, state.flags, state.mistakes]);

  // Emit clear completion feedback for conductometric-titration steps & surface reducer mistakes
  const prevCondFlagsRef = useRef<Record<string, boolean>>({});
  const prevCondMistakesLenRef = useRef<number>(0);
  useEffect(() => {
    if (config.id !== 'conductometric-titration') return;
    const prev = prevCondFlagsRef.current;
    const f = state.flags;

    const msgs: Array<[string, string]> = [
      ['burettePlaced', '50 mL Burette clamped securely on the Retort Stand. Fill it to the 0.0 mL mark with 0.1 N NaOH next.'],
      ['buretteFilled', 'Burette filled with 0.1 N NaOH to the 0.0 mL mark. Place the Magnetic Stirrer and Digital Conductometer next.'],
      ['bathPlaced', '25°C Water Bath positioned on the stirrer plate. Place the 100 mL Conductivity Vessel inside the water bath.'],
      ['cellImmersed', 'Platinum Conductivity Cell immersed in the vessel. Pour 10 mL Unknown HCl followed by 40 mL Conductivity Water.'],
      ['hclAdded', '10 mL Unknown HCl added. Now pour 40 mL Conductivity Water to submerge the Platinum Cell plates completely.'],
      ['condWaterAdded', '40 mL Conductivity Water added (8.52 mS/cm at 25°C). Turn ON the Magnetic Stirrer and record the initial conductance!'],
      ['initialCondRecorded', 'Initial conductance (0.0 mL → 8.52 mS/cm) recorded! Click Next Step to begin incremental 0.1 N NaOH additions.'],
      ['vCurveDone', 'V-Curve complete across both H⁺ falling and OH⁻ rising branches! Click Next Step for Calculations & Graph.'],
    ];
    for (const [key, msg] of msgs) {
      if (f[key] && !prev[key]) {
        setStatusMessage(msg);
      }
    }
    prevCondFlagsRef.current = { ...f };

    if (state.mistakes.length > prevCondMistakesLenRef.current) {
      const latest = state.mistakes[state.mistakes.length - 1];
      if (latest) setMistakeMessage(latest);
    }
    prevCondMistakesLenRef.current = state.mistakes.length;
  }, [config.id, state.flags, state.mistakes]);

  // Emit clear observation feedback & block alerts for melting-ice-boiling-water
  const prevMeltingFlagsRef = useRef<Record<string, boolean>>({});
  const prevMeltingMistakesLenRef = useRef<number>(0);
  useEffect(() => {
    if (config.id !== 'melting-ice-boiling-water') return;
    const prev = prevMeltingFlagsRef.current;
    const f = state.flags;

    const msgs: Array<[string, string]> = [
      ['thermometerInserted', 'Thermometer clamped inside the beaker (reading ~25 °C). Next, add Crushed Ice (100 g) into the beaker.'],
      ['iceAdded', 'Crushed ice added — thermometer cooled to 0.0 °C (273 K). Click the green START button on the Bunsen burner to begin heating.'],
      ['burnerLit', 'Bunsen burner lit! Observe phase transition carefully while heat is supplied.'],
      ['iceMelted', 'Melting complete at constant 0.0 °C (latent heat of fusion)! Click "Continue" to heat the liquid water toward its boiling point.'],
      ['waterBoiled', 'Boiling plateau reached at 100.0 °C (373 K) with vigorous steam! Click "Continue" to enter your observations and Kelvin conversions.'],
    ];
    for (const [key, msg] of msgs) {
      if (f[key] && !prev[key]) {
        setStatusMessage(msg);
      }
    }
    prevMeltingFlagsRef.current = { ...f };

    if (state.mistakes.length > prevMeltingMistakesLenRef.current) {
      const latest = state.mistakes[state.mistakes.length - 1];
      if (latest) setMistakeMessage(latest);
    }
    prevMeltingMistakesLenRef.current = state.mistakes.length;
  }, [config.id, state.flags, state.mistakes]);

  // Emit clear observation feedback & block alerts for water-acidity
  const prevWaterAcidityFlagsRef = useRef<Record<string, boolean>>({});
  const prevWaterAcidityMistakesLenRef = useRef<number>(0);
  useEffect(() => {
    if (config.id !== 'water-acidity') return;
    const prev = prevWaterAcidityFlagsRef.current;
    const f = state.flags;

    if (
      state.currentStepIndex === 0 &&
      !state.finished &&
      state.completedActions.length === 0 &&
      state.mistakes.length === 0
    ) {
      prevWaterAcidityFlagsRef.current = {};
      prevWaterAcidityMistakesLenRef.current = 0;
      return;
    }

    const msgs: Array<[string, string]> = [
      ['burettePlaced', '50 mL Burette clamped on the Retort Stand. Next, pour 0.02 N NaOH into the top of the burette to the 0.0 mL mark.'],
      ['buretteFilled', 'Burette filled with 0.02 N NaOH to the 0.00 mL mark. Next, place the 250 mL Conical Flask under the burette.'],
      ['flaskPlaced', '250 mL Conical Flask placed beneath the burette tip. Now add 100 mL of Water Sample into the flask.'],
      ['waterAdded', '100 mL water sample added (acidic, pH ~3.32). Add 1 drop of N/10 Na₂S₂O₃ to remove residual chlorine.'],
      ['sampleDechlorinated', 'Sample dechlorinated cleanly! Now add 2–3 drops of Methyl Orange indicator for Part A.'],
      ['methylOrangeAdded', 'Methyl Orange added — solution turns red (pH < 3.1). Enable "Shake / Swirling" and titrate slowly with N/50 NaOH until canary yellow near Y ≈ 2.4 mL.'],
      ['moEndpointReached', 'Part A Methyl Orange endpoint reached (canary yellow, pH ~4.5)! Close the burette stopcock manually, record reading Y, and click Continue for Part B.'],
      ['phenolphthaleinAdded', 'Phenolphthalein added (flask remains yellow). Enable "Shake / Swirling" and titrate carefully until faint rose-pink persists at Z ≈ 5.4 mL.'],
      ['phenolEndpointReached', 'Part B Total Acidity endpoint reached (faint rose-pink, pH ~8.3)! Close the burette stopcock, record total volume Z, and click Continue for Calculations.'],
      ['buretteRefilled', 'Burette refilled with fresh 0.02 N NaOH to 0.00 mL. Completed Part A reading (Y) is preserved; continue titration.'],
    ];
    for (const [key, msg] of msgs) {
      if (f[key] && !prev[key]) {
        setStatusMessage(msg);
      }
    }
    prevWaterAcidityFlagsRef.current = { ...f };

    if (state.mistakes.length > prevWaterAcidityMistakesLenRef.current) {
      const latest = state.mistakes[state.mistakes.length - 1];
      if (latest) {
        if (latest.startsWith('✓')) {
          setStatusMessage(latest);
        } else {
          setMistakeMessage(latest);
        }
      }
    }
    prevWaterAcidityMistakesLenRef.current = state.mistakes.length;
  }, [config.id, state.flags, state.mistakes, state.currentStepIndex, state.finished, state.completedActions.length]);

  // Emit clear observation feedback & block alerts for acid-value-oil
  const prevAcidValueFlagsRef = useRef<Record<string, boolean>>({});
  const prevAcidValueMistakesLenRef = useRef<number>(0);
  useEffect(() => {
    if (config.id !== 'acid-value-oil') return;
    const prev = prevAcidValueFlagsRef.current;
    const f = state.flags;

    if (
      state.currentStepIndex === 0 &&
      !state.finished &&
      state.completedActions.length === 0 &&
      state.mistakes.length === 0
    ) {
      prevAcidValueFlagsRef.current = {};
      prevAcidValueMistakesLenRef.current = 0;
      return;
    }

    const msgs: Array<[string, string]> = [
      ['burettePlaced', '50 mL Burette clamped on the Retort Stand. Pour 0.1 N Standard KOH into the top of the burette next.'],
      ['buretteFilled', 'Burette filled with 0.1 N KOH to the 0.00 mL mark. Place the 250 mL Conical Flask on the stand base.'],
      ['flaskPlaced', 'Conical Flask positioned on the stand base beneath the burette tip. Add 5.00 g vegetable oil sample into the flask.'],
      ['oilWeighed', '5.00 g vegetable oil (~5.4 mL) added. Now add 50 mL pre-neutralized ethanol to extract the free fatty acids.'],
      ['alcoholAdded', '50 mL neutral ethanol added (55.4 mL total). Drag the Water Bath onto the left bench for gentle warming.'],
      ['waterBathPlaced', 'Water Bath placed on the bench. Click the Water Bath (or click "Warm (60 °C) & Cool") to dissolve all fatty acids and cool.'],
      ['sampleWarmed', 'Oil–ethanol mixture warmed to 60 °C and cooled to 25 °C! Click Continue to add Phenolphthalein and titrate.'],
      ['indicatorAdded', 'Phenolphthalein added cleanly! Enable "Shake / Swirling" and titrate slowly with 0.1 N KOH until faint permanent pink persists at V ≈ 3.5 mL.'],
      ['endpointPink', 'Endpoint reached — faint permanent rose-pink persists (V ≈ 3.5 mL KOH)! Close the stopcock manually, record V, and click Continue.'],
      ['buretteRefilled', 'Burette refilled with fresh 0.1 N KOH to 0.00 mL. Previous preparation state is preserved; continue titration.'],
    ];
    for (const [key, msg] of msgs) {
      if (f[key] && !prev[key]) {
        setStatusMessage(msg);
      }
    }
    prevAcidValueFlagsRef.current = { ...f };

    if (state.mistakes.length > prevAcidValueMistakesLenRef.current) {
      const latest = state.mistakes[state.mistakes.length - 1];
      if (latest) {
        if (latest.startsWith('✓')) {
          setStatusMessage(latest);
        } else {
          setMistakeMessage(latest);
        }
      }
    }
    prevAcidValueMistakesLenRef.current = state.mistakes.length;
  }, [config.id, state.flags, state.mistakes, state.currentStepIndex, state.finished, state.completedActions.length]);

  // Emit clear observation feedback & block alerts for dissolved-oxygen-winkler
  const prevWinklerFlagsRef = useRef<Record<string, boolean>>({});
  const prevWinklerMistakesLenRef = useRef<number>(0);
  useEffect(() => {
    if (config.id !== 'dissolved-oxygen-winkler') return;
    const prev = prevWinklerFlagsRef.current;
    const f = state.flags;

    if (
      state.currentStepIndex === 0 &&
      !state.finished &&
      state.completedActions.length === 0 &&
      state.mistakes.length === 0
    ) {
      prevWinklerFlagsRef.current = {};
      prevWinklerMistakesLenRef.current = 0;
      return;
    }

    const msgs: Array<[string, string]> = [
      ['burettePlaced', '50 mL Burette clamped on the Retort Stand. Fill it with 0.02 N (N/50) Na₂S₂O₃ to the 0.0 mL mark.'],
      ['buretteFilled', 'Burette filled with 0.02 N Na₂S₂O₃ to 0.0 mL. Now place the 300 mL BOD Bottle on the bench.'],
      ['bodPlaced', '300 mL BOD Bottle placed. Fill it completely with the water sample to slight overflow (no trapped air bubbles).'],
      ['sampleFilled', 'BOD Bottle completely filled (300 mL, bubble-free). Add 2 mL MnSO₄ solution below the surface.'],
      ['mnso4Added', '2 mL MnSO₄ added (solution clear). Now add 2 mL Alkaline KI below the surface.'],
      ['oxygenFixed', '2 mL Alkaline KI added: white Mn(OH)₂ formed and oxidized by dissolved O₂ into brown MnO(OH)₂↓ precipitate!'],
      ['bodStoppered', 'BOD Bottle tightly stoppered (air-free). Invert and shake the bottle to mix reagents thoroughly.'],
      ['bodShaken', 'Bottle mixed thoroughly — brown MnO(OH)₂ floc dispersed. Start the 5-minute settling timer!'],
      ['precipitateSettled', '5:00 settling complete — brown MnO(OH)₂ precipitate settled to the lower portion. Click Continue to acidify.'],
      ['bodUnstoppered', 'BOD bottle stopper removed. Drag 2 mL Conc. H₂SO₄ dropper down the open neck.'],
      ['acidified', '2 mL Conc. H₂SO₄ added. Replace the BOD bottle stopper before gentle mixing.'],
      ['bodRestoppered', 'BOD bottle stopper replaced. Gently mix to dissolve all brown precipitate and liberate golden-brown I₂.'],
      ['iodineLiberated', 'Brown precipitate dissolved completely — clear golden-brown free I₂ liberated!'],
      ['cylinderPlaced', '250 mL Measuring Cylinder placed. Pour 200 mL liberated I₂ solution from the BOD bottle into the cylinder.'],
      ['aliquotMeasured', '200 mL liberated I₂ measured accurately (~100 mL remains in BOD bottle). Place the empty 250 mL Conical Flask under the burette.'],
      ['flaskPlaced', 'Clean empty 250 mL Conical Flask placed. Pour the measured 200 mL I₂ aliquot from the cylinder into the flask.'],
      ['aliquotTransferred', '200 mL golden-brown I₂ aliquot transferred into the conical flask. Click Continue to start titration.'],
      ['paleYellowReached', 'Pale straw-yellow stage reached! Add 1–2 mL Starch Indicator into the conical flask before continuing titration.'],
      ['starchAdded', '1–2 mL Starch Indicator added: deep blue [I₂–starch] complex formed! Continue dropwise titration while swirling.'],
      ['endpointColorless', 'Deep blue colour disappeared completely — colorless endpoint reached! Close the stopcock and note final reading V₂.'],
    ];
    for (const [key, msg] of msgs) {
      if (f[key] && !prev[key]) {
        setStatusMessage(msg);
      }
    }
    prevWinklerFlagsRef.current = { ...f };

    if (state.mistakes.length > prevWinklerMistakesLenRef.current) {
      const latest = state.mistakes[state.mistakes.length - 1];
      if (latest) {
        if (latest.startsWith('✓')) {
          setStatusMessage(latest);
        } else {
          setMistakeMessage(latest);
        }
      }
    }
    prevWinklerMistakesLenRef.current = state.mistakes.length;
  }, [config.id, state.flags, state.mistakes, state.currentStepIndex, state.finished, state.completedActions.length]);

  // Surface guard/safety alerts for mixture-compound-iron-sulphur and true-solution-colloid-suspension
  const prevMixCompoundMistakesLenRef = useRef<number>(0);
  useEffect(() => {
    if (config.id !== 'mixture-compound-iron-sulphur' && config.id !== 'true-solution-colloid-suspension') return;
    if (
      state.currentStepIndex === 0 &&
      !state.finished &&
      state.completedActions.length === 0 &&
      state.mistakes.length === 0
    ) {
      prevMixCompoundMistakesLenRef.current = 0;
      return;
    }
    if (state.mistakes.length > prevMixCompoundMistakesLenRef.current) {
      const latest = state.mistakes[state.mistakes.length - 1];
      if (latest) {
        if (latest.startsWith('✓')) {
          setStatusMessage(latest);
        } else {
          setMistakeMessage(latest);
        }
      }
    }
    prevMixCompoundMistakesLenRef.current = state.mistakes.length;
  }, [config.id, state.mistakes, state.currentStepIndex, state.finished, state.completedActions.length]);

  // Animation timers: when an animation starts, schedule completion for all active flags
  useEffect(() => {
    const activeAnims = Object.entries(state.animations).filter(([, v]) => v);
    if (activeAnims.length === 0) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (const [flag] of activeAnims) {
      // Prefer the exact interaction ID that started the animation before falling back to animatingFlag
      const interaction =
        (state.activeAnimationInteractionId
          ? config.interactions.find(i => i.id === state.activeAnimationInteractionId)
          : undefined) ??
        config.interactions.find(i => i.animation?.animatingFlag === flag);

      const duration = interaction?.animation?.durationMs ?? 2000;
      const interId = interaction?.id ?? state.activeAnimationInteractionId ?? 'anim';

      const timer = setTimeout(() => {
        dispatch({
          type: 'ANIMATION_COMPLETE',
          payload: { animationFlag: flag, interactionId: interId },
        });
      }, duration);
      timers.push(timer);
    }
    return () => {
      timers.forEach(clearTimeout);
    };
  }, [state.animations, state.activeAnimationInteractionId, config.interactions, dispatch]);

  // Clear transient single-drop animation flag so repeated drops animate cleanly
  useEffect(() => {
    if (!state.flags.isDropAnimating) return;
    const timer = setTimeout(() => {
      dispatch({ type: 'SET_FLAG', payload: { flag: 'isDropAnimating', value: false } });
    }, 350);
    return () => clearTimeout(timer);
  }, [state.flags.isDropAnimating, state.variables.volumeAdded, dispatch]);

  const handleSelectTool = useCallback((toolId: string) => {
    setSelectedToolId((prev) => (prev === toolId ? null : toolId));
    setMistakeMessage(null);
  }, []);

  const attemptDrop = useCallback(
    (itemId: string, zoneId: string) => {
      setMistakeMessage(null);

      // Validate the drop
      const validation = validateDrop(config, state, itemId, zoneId);
      if (validation && !validation.allowed) {
        setStatusMessage(null);
        setMistakeMessage(validation.message);
        return;
      }
      if (validation?.message) {
        setMistakeMessage(validation.message);
      }

      // Block concurrent animations and emit action feedback for ph-metric-titration
      if (config.id === 'ph-metric-titration') {
        if (Object.values(state.animations).some(Boolean)) {
          setMistakeMessage('Please wait for the current pouring/rinsing animation to finish.');
          return;
        }
        if (itemId === 'naoh-titrant' && (zoneId === 'burette-top-zone' || zoneId === 'clamp-zone')) {
          setStatusMessage('Pouring 0.1 M NaOH Titrant into the burette up to the 0.0 mL mark...');
        } else if (itemId === 'buffer-4' && zoneId === 'beaker-zone') {
          setStatusMessage('Adding pH 4.00 Buffer to standardize the Glass Electrode...');
        } else if (itemId === 'wash-bottle' && zoneId === 'beaker-zone') {
          setStatusMessage('Rinsing the Glass Electrode with Distilled Water...');
        } else if (itemId === 'buffer-9' && zoneId === 'beaker-zone') {
          setStatusMessage('Adding pH 9.20 Buffer to complete two-point pH calibration...');
        } else if (itemId === 'hcl-sample' && zoneId === 'beaker-zone') {
          setStatusMessage('Adding 20.0 mL Unknown HCl Sample into the reaction beaker...');
        }
      }

      // Block concurrent animations and emit action feedback for conductometric-titration
      if (config.id === 'conductometric-titration') {
        if (Object.values(state.animations).some(Boolean)) {
          setMistakeMessage('Please wait for the current pouring/titration animation to finish.');
          return;
        }
        if (itemId === 'naoh-titrant' && (zoneId === 'burette-top-zone' || zoneId === 'clamp-zone')) {
          setStatusMessage('Pouring 0.1 N NaOH Titrant into the burette up to the 0.0 mL mark...');
        } else if (itemId === 'hcl-sample' && zoneId === 'beaker-zone') {
          setStatusMessage('Adding 10.0 mL Unknown HCl Sample into the conductivity vessel...');
        } else if (itemId === 'cond-water' && zoneId === 'beaker-zone') {
          setStatusMessage('Adding 40 mL Conductivity Water (25°C) to submerge the Platinum Cell...');
        }
      }

      // Block concurrent animations and emit clear step/action feedback for reactivity-of-metals
      if (config.id === 'reactivity-of-metals') {
        if (Object.values(state.animations).some(Boolean)) {
          setMistakeMessage('Please wait for the current laboratory action animation to complete.');
          return;
        }
        if (itemId === 'sandpaper' && zoneId === 'prep-surface-mouth') {
          setStatusMessage('Rubbing metal strips with Abrasive Sandpaper to remove surface Al₂O₃ oxide...');
        } else if (itemId === 'wash-bottle') {
          setStatusMessage('Rinsing and emptying spent mixture with Distilled Water to prevent cross-contamination...');
        } else if (itemId.startsWith('bottle-')) {
          setStatusMessage(`Pouring fresh ${itemId.replace('bottle-', '').toUpperCase()} solution into ${zoneId.replace('-mouth', '').toUpperCase()}...`);
        } else if (itemId.startsWith('reagent-') && zoneId.endsWith('-mouth') && zoneId !== 'prep-surface-mouth') {
          const metalUpper = itemId.replace('reagent-', '').toUpperCase();
          setStatusMessage(`Immersing cleaned ${metalUpper} strip into ${zoneId.replace('-mouth', '').toUpperCase()}...`);
        }
      }

      // Block concurrent animations and emit clear step/action feedback for soap-cleaning-action
      if (config.id === 'soap-cleaning-action') {
        if (Object.values(state.animations).some(Boolean)) {
          setMistakeMessage('Please wait for the current laboratory action animation to complete.');
          return;
        }
        if (itemId === 'soft-water-bottle' && zoneId === 'tube-soft-mouth') {
          setStatusMessage('Pouring 10 mL Soft Water into Test Tube A...');
        } else if (itemId === 'hard-water-bottle' && zoneId === 'tube-hard-mouth') {
          setStatusMessage('Pouring 10 mL Hard Water (containing CaCl₂) into Test Tube B...');
        } else if (itemId === 'soap-dropper' && zoneId === 'tube-soft-mouth') {
          setStatusMessage('Adding 1 drop of 1% soap solution to Soft Water (Tube A)...');
        } else if (itemId === 'soap-dropper' && zoneId === 'tube-hard-mouth') {
          setStatusMessage('Adding 1 drop of 1% soap solution to Hard Water (Tube B)...');
        } else if (itemId === 'rubber-cork' && zoneId === 'tube-soft-mouth') {
          setStatusMessage('Rubber cork fitted onto Tube A! Click Shake Tube A (or click the tube) to shake vigorously.');
        } else if (itemId === 'rubber-cork' && zoneId === 'tube-hard-mouth') {
          setStatusMessage('Rubber cork fitted onto Tube B! Click Shake Tube B (or click the tube) to shake vigorously.');
        }
      }

      // Block concurrent animations and emit clear step/action feedback for properties-acetic-acid
      if (config.id === 'properties-acetic-acid') {
        if (Object.values(state.animations).some(Boolean)) {
          setMistakeMessage('Please wait for the current laboratory action animation to complete.');
          return;
        }
        if (itemId === 'water-bottle' && zoneId === 'tube-2-mouth') {
          setStatusMessage('Pouring Distilled Water into Tube 2...');
        } else if (itemId === 'acetic-bottle' && zoneId === 'tube-2-mouth') {
          setStatusMessage('Pouring Acetic Acid (CH₃COOH) into Tube 2...');
        } else if (itemId === 'glass-rod' && zoneId === 'tube-2-mouth') {
          setStatusMessage('Stirring Tube 2 to verify miscibility of acetic acid in water...');
        } else if (itemId === 'glass-rod' && zoneId === 'tube-1-mouth') {
          setStatusMessage('Dipping Glass Rod into Tube 1 (Acetic Acid)...');
        } else if (itemId === 'glass-rod' && zoneId === 'litmus-drop-zone') {
          setStatusMessage('Touching acetic acid drop onto the Blue Litmus Strip...');
        } else if (itemId === 'nahco3-bottle' && zoneId === 'tube-3-mouth') {
          setStatusMessage('Adding solid Sodium Hydrogen Carbonate (NaHCO₃) to Tube 3...');
        } else if (itemId === 'acetic-bottle' && zoneId === 'tube-3-mouth') {
          setStatusMessage('Adding Acetic Acid (CH₃COOH) to solid NaHCO₃...');
        } else if (itemId === 'delivery-tube' && zoneId === 'limewater-mouth') {
          setStatusMessage('Passing evolved CO₂ gas into Fresh Lime Water...');
        }
      }

      // Compute clear step/action success feedback for properties-acids-bases
      if (config.id === 'properties-acids-bases') {
        if (Object.values(state.animations).some(Boolean)) {
          setMistakeMessage('Please wait for the current laboratory action animation to complete.');
          return;
        }
        if (itemId === 'blue-litmus' && zoneId === 'tube-a-hcl-mouth') {
          setStatusMessage('Pouring Blue Litmus Solution into Tube A (HCl)...');
        } else if (itemId === 'red-litmus' && zoneId === 'tube-b-naoh-mouth') {
          setStatusMessage('Pouring Red Litmus Solution into Tube B (NaOH)...');
        } else if (itemId === 'zinc-granules' && zoneId === 'tube-c-hcl-mouth') {
          setStatusMessage('Adding metallic Zinc granules to Tube C (HCl)...');
        } else if (itemId === 'burning-splinter' && zoneId === 'tube-c-hcl-mouth') {
          setStatusMessage('Testing evolved gas at Tube C mouth with Burning Splinter...');
        } else if (itemId === 'zinc-granules' && zoneId === 'tube-d-naoh-mouth') {
          setStatusMessage('Adding metallic Zinc granules to Tube D (NaOH)...');
        } else if (itemId === 'bunsen-burner' && zoneId === 'tube-d-naoh-mouth') {
          setStatusMessage('Gently warming Tube D (Zn + NaOH) with the Bunsen Burner...');
        } else if (itemId === 'burning-splinter' && zoneId === 'tube-d-naoh-mouth') {
          setStatusMessage('Testing evolved gas at Tube D mouth with Burning Splinter...');
        } else if (itemId === 'na2co3-powder' && zoneId === 'tube-e-hcl-mouth') {
          setStatusMessage('Adding solid Sodium Carbonate (Na₂CO₃) to Tube E (HCl)...');
        } else if (itemId === 'delivery-tube' && zoneId === 'limewater-mouth') {
          setStatusMessage('Passing evolved CO₂ gas through the delivery tube into Lime Water...');
        } else if (itemId === 'na2co3-powder' && zoneId === 'tube-f-naoh-mouth') {
          setStatusMessage('Adding solid Sodium Carbonate (Na₂CO₃) to Tube F (NaOH)...');
        }
      }

      // Compute clear step/action success feedback for ph-common-samples
      if (config.id === 'ph-common-samples') {
        const sampleNames: Record<string, string> = {
          A: 'Dilute HCl',
          B: 'Lemon Juice',
          C: 'Dilute Ethanoic Acid',
          D: 'Distilled Water',
          E: 'Dilute NaHCO₃',
          F: 'Dilute NaOH',
        };
        if (itemId === 'test-tube-stand' && zoneId === 'stand-zone') {
          setStatusMessage('Test Tube Stand placed. Now place Clean Test Tubes A–F into slots A–F.');
        } else if (itemId.startsWith('tube-') && zoneId.startsWith('stand-slot-')) {
          const letter = itemId.slice(-1).toUpperCase();
          const placedCount = (['A', 'B', 'C', 'D', 'E', 'F'] as const).filter(
            (l) => l === letter || Boolean(state.flags[`tube${l}Placed`])
          ).length;
          setStatusMessage(
            placedCount === 6
              ? 'Step 1 complete! All 6 test tubes placed. Now add 2 mL of each sample solution.'
              : `Placed Test Tube ${letter} in slot ${letter} (${placedCount}/6).`
          );
        } else if (itemId.startsWith('bottle-')) {
          const letter = zoneId.match(/-(a|b|c|d|e|f)(?:-|$)/)?.[1]?.toUpperCase();
          if (letter) {
            const filledCount = (['A', 'B', 'C', 'D', 'E', 'F'] as const).filter(
              (l) => l === letter || Boolean(state.flags[`filled${l}`])
            ).length;
            setStatusMessage(
              filledCount === 6
                ? 'Step 2 complete! All 6 samples added. Place the White Glazed Tile on the bench.'
                : `Added ${sampleNames[letter]} to Test Tube ${letter} (${filledCount}/6).`
            );
          }
        } else if (itemId === 'white-tile' && zoneId === 'tile-zone') {
          setStatusMessage('Step 3 complete! White Glazed Tile prepared. Use the Glass Rod to test Samples A–F.');
        } else if (itemId === 'glass-rod' && zoneId === 'rinse-station-zone') {
          setStatusMessage('Glass rod rinsed in clean water and ready for the next sample.');
        } else if (itemId === 'glass-rod' && zoneId === 'tile-zone') {
          const activeLetter = (['A', 'B', 'C', 'D', 'E', 'F'] as const).find(
            (l) => Boolean(state.flags[`rodHas${l}`])
          );
          if (activeLetter) {
            const testedCount = (['A', 'B', 'C', 'D', 'E', 'F'] as const).filter(
              (l) => l === activeLetter || Boolean(state.flags[`tested${l}`])
            ).length;
            setStatusMessage(
              testedCount === 6
                ? 'All 6 pH strips tested! Compare colors with the Standard pH Chart, then click Proceed to Calculation.'
                : `Sample ${activeLetter} (${sampleNames[activeLetter]}) tested on Strip ${activeLetter} (${testedCount}/6). Rinse glass rod before next sample.`
            );
          }
        } else if (itemId === 'glass-rod') {
          const letter = zoneId.match(/-(a|b|c|d|e|f)(?:-|$)/)?.[1]?.toUpperCase();
          if (letter) {
            setStatusMessage(`Collected drop of Sample ${letter} (${sampleNames[letter]}) on glass rod. Transfer it to the White Glazed Tile.`);
          }
        }
      }

      // Dispatch to the generic reducer
      dispatch({
        type: 'DROP_ITEM',
        payload: { itemId, zoneId },
      });
    },
    [config, state],
  );

  // ── Drag handlers ──
  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveDragId(event.active.id as string);
    setMistakeMessage(null);
  }, []);

  const handleDragOver = useCallback((event: DragOverEvent) => {
    setActiveDropZone(event.over ? (event.over.id as string) : null);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      setActiveDragId(null);
      setActiveDropZone(null);

      if (!over) return;

      const itemId = active.id as string;
      const zoneId = over.id as string;
      attemptDrop(itemId, zoneId);
    },
    [attemptDrop],
  );

  const handleDragCancel = useCallback(() => {
    setActiveDragId(null);
    setActiveDropZone(null);
  }, []);

  // Determine current view
  const currentStep = config.steps[state.currentStepIndex];
  const isCalcStep = currentStep?.type === 'calculation';
  const isResultsStep = currentStep?.type === 'results' || state.finished;
  const isLabStep = !isCalcStep && !isResultsStep;

  // Drag overlay label
  const getDragLabel = (id: string) => {
    const apparatus = config.apparatus.find(a => a.id === id);
    return apparatus
      ? {
          icon: apparatus.icon,
          label: tDynamic(apparatus.label),
          solidVariant: apparatus.initialProps?.solidVariant as 'granules' | 'powder' | undefined,
        }
      : { icon: '📦', label: id, solidVariant: undefined };
  };

  const isMixtureCompound = config.id === 'mixture-compound-iron-sulphur';

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div
        className={isMixtureCompound ? 'mixture-compound-iron-sulphur-lab' : undefined}
        style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0, height: '100%', overflow: 'hidden' }}
      >

        {/* Under Development Admin Preview Banner */}
        {config.underDevelopment && (
          <div style={{
            padding: '8px 18px',
            background: 'linear-gradient(90deg, #78350f, #92400e)',
            borderBottom: '1px solid #d97706',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.8rem',
            color: '#fef3c7',
            fontWeight: 600,
            zIndex: 50,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{
                background: '#b45309',
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.68rem',
                textTransform: 'uppercase',
                padding: '2px 8px',
                borderRadius: 4,
                letterSpacing: '0.04em',
              }}>
                🚧 Staging / Admin Preview
              </span>
              <span><strong>Under Development:</strong> This experiment is visible strictly to administrators for testing.</span>
            </div>
            <span style={{ fontSize: '0.72rem', background: 'rgba(0,0,0,0.2)', padding: '2px 8px', borderRadius: 4 }}>
              {typeof config.class === 'number' ? `CBSE Class ${config.class} Beta` : `${config.class} Beta`}
            </span>
          </div>
        )}

        {/* Private Lab Assessment Mode Banner */}
        {privateLabContext && (
          <div style={{
            padding: '10px 18px',
            background: 'linear-gradient(90deg, #0f172a, #1e293b)',
            borderBottom: '1.5px solid rgba(2, 132, 199, 0.4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '0.82rem',
            color: '#ffffff',
            flexWrap: 'wrap',
            gap: 12,
            boxShadow: '0 2px 8px rgba(0,0,0,0.25)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{
                background: '#dc2626',
                color: '#fff',
                fontWeight: 800,
                fontSize: '0.68rem',
                textTransform: 'uppercase',
                padding: '3px 8px',
                borderRadius: 6,
                letterSpacing: '0.04em',
              }}>
                🔒 Assessment Mode
              </span>
              <span style={{ fontWeight: 800, color: '#f8fafc' }}>{privateLabContext.lab.title}</span>
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.74rem' }}>
                ({privateLabContext.lab.code} • Attempt #{privateLabContext.attemptNumber})
              </span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {timeLimitMinutes > 0 && (
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 800,
                  fontSize: '0.86rem',
                  color: remainingSeconds < 180 ? '#ef4444' : '#38bdf8',
                  background: 'rgba(0,0,0,0.4)',
                  padding: '3px 10px',
                  borderRadius: 6,
                  border: remainingSeconds < 180 ? '1px solid #ef4444' : '1px solid rgba(56, 189, 248, 0.35)',
                }}>
                  <span>⏱️</span>
                  <span>{formatTimer(remainingSeconds)}</span>
                </div>
              )}
              {privateLabContext.lab.restrictions.hideProcedure && (
                <span title="Step instructions concealed by instructor" style={{ fontSize: '0.72rem', color: '#f59e0b', background: 'rgba(245, 158, 11, 0.15)', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                  🔒 No Procedure
                </span>
              )}
              {privateLabContext.lab.restrictions.hideFormulas && (
                <span title="Formula guide concealed by instructor" style={{ fontSize: '0.72rem', color: '#a855f7', background: 'rgba(168, 85, 247, 0.15)', padding: '2px 8px', borderRadius: 4, fontWeight: 700 }}>
                  📐 No Formulas
                </span>
              )}
            </div>
          </div>
        )}

        {/* Calculation screen */}
        {isCalcStep && (
          <div style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '24px 16px',
            minHeight: 0,
            height: '100%',
            WebkitOverflowScrolling: 'touch',
          }}>
            <GenericCalculation
              config={config}
              state={state}
              dispatch={dispatch}
              hideFormulas={privateLabContext?.lab.restrictions.hideFormulas}
              onBackToLab={
                config.id === 'properties-acids-bases' ||
                config.id === 'properties-acetic-acid' ||
                config.id === 'soap-cleaning-action' ||
                config.id === 'types-of-reactions' ||
                config.id === 'ph-metric-titration' ||
                config.id === 'conductometric-titration' ||
                config.id === 'chloride-mohr-method' ||
                config.id === 'water-acidity' ||
                config.id === 'water-alkalinity' ||
                config.id === 'acid-value-oil' ||
                config.id === 'dissolved-oxygen-winkler' ||
                config.id === 'mixture-compound-iron-sulphur' ||
                config.id === 'true-solution-colloid-suspension'
                  ? () => dispatch({ type: 'RETURN_TO_LAB' })
                  : undefined
              }
              persistedAnswers={calcAnswers}
              onPersistedAnswersChange={setCalcAnswers}
              persistedVivaAnswers={vivaAnswers}
              onPersistedVivaAnswersChange={setVivaAnswers}
              persistedResults={calcResults}
              onPersistedResultsChange={setCalcResults}
              persistedSubmitted={calcSubmitted}
              onPersistedSubmittedChange={setCalcSubmitted}
            />
          </div>
        )}

        {/* Results screen */}
        {isResultsStep && (
          <div style={{
            flex: 1,
            overflowY: 'auto',
            overflowX: 'hidden',
            padding: '24px 16px',
            minHeight: 0,
            height: '100%',
            WebkitOverflowScrolling: 'touch',
          }}>
            <GenericResults
              config={config}
              state={state}
              dispatch={dispatch}
              onBackToSelector={onBackToSelector}
              onBackToLab={
                config.id === 'conductometric-titration' ||
                config.id === 'ph-metric-titration' ||
                config.id === 'chloride-mohr-method' ||
                config.id === 'water-alkalinity' ||
                config.id === 'dissolved-oxygen-winkler'
                  ? () => dispatch({ type: 'RETURN_TO_LAB' })
                  : undefined
              }
              privateLabContext={privateLabContext}
            />
          </div>
        )}

        {/* Three-panel lab layout */}
        {isLabStep && (
          <div
            className={isMixtureCompound ? 'mixture-compound-grid' : undefined}
            style={{
              flex: 1,
              display: 'grid',
              gridTemplateColumns: isMobile
                ? '1fr'
                : `${leftCollapsed ? '48px' : '210px'} 1fr ${rightCollapsed ? '48px' : '260px'}`,
              gridTemplateRows: isMobile ? undefined : 'minmax(0, 1fr)',
              gap: 0,
              height: '100%',
              minHeight: 0,
              overflow: isMobile ? 'auto' : 'hidden',
              transition: 'grid-template-columns 0.2s ease',
            }}
          >
            {/* Left: Toolbox */}
            <div
              className={isMixtureCompound ? 'mixture-compound-left-panel' : undefined}
              style={{
                borderRight: isMobile ? 'none' : '1px solid var(--border)',
                borderBottom: isMobile ? '1px solid var(--border)' : 'none',
                background: 'var(--bg-card)',
                order: isMobile ? 1 : 0,
                display: 'flex',
                flexDirection: 'column',
                height: isMobile ? 'auto' : '100%',
                maxHeight: isMobile ? '42vh' : '100%',
                minHeight: 0,
                overflow: 'hidden',
              }}
            >
              <GenericToolbox
                config={config}
                state={state}
                isCollapsed={leftCollapsed}
                onToggleCollapse={() => setLeftCollapsed(!leftCollapsed)}
                selectedToolId={selectedToolId}
                onSelectTool={handleSelectTool}
              />
            </div>

            {/* Center: Lab bench */}
            <div
              className={isMixtureCompound ? 'mixture-compound-center-panel' : undefined}
              style={{
                display: 'flex',
                padding: 8,
                order: isMobile ? 0 : 1,
                background: 'var(--bg-secondary)',
              }}
            >
              <GenericBench
                config={config}
                state={state}
                dispatch={dispatch}
                activeDropZone={activeDropZone}
                activeDragId={activeDragId}
                selectedToolId={selectedToolId}
                onSelectTool={handleSelectTool}
                onBenchDropAttempt={attemptDrop}
              />
            </div>

            {/* Right: Instructions */}
            <div
              className={isMixtureCompound ? 'mixture-compound-right-panel' : undefined}
              style={{
                borderLeft: isMobile ? 'none' : '1px solid var(--border)',
                borderTop: isMobile ? '1px solid var(--border)' : 'none',
                background: 'var(--bg-card)',
                order: 2,
              }}
            >
              <GenericInstructions
                config={config}
                state={state}
                dispatch={dispatch}
                mistakeMessage={mistakeMessage}
                statusMessage={statusMessage}
                isCollapsed={rightCollapsed}
                onToggleCollapse={() => setRightCollapsed(!rightCollapsed)}
                hideProcedure={privateLabContext?.lab.restrictions.hideProcedure}
              />
            </div>
          </div>
        )}

        {/* Drag overlay */}
        <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}>
          {activeDragId ? (() => {
            const apparatus = config.apparatus.find(a => a.id === activeDragId);
            const dragInfo = getDragLabel(activeDragId);
            const dynProps = (apparatus ? state.apparatusProps[apparatus.id] : undefined) ?? {};
            const PreviewComponent = apparatus ? getApparatusComponent(apparatus.component) : null;
            const mergedProps = { ...(apparatus?.initialProps ?? {}), ...dynProps };
            const previewSize =
              apparatus?.component === 'TestTube'
                ? { width: 26, height: 56 }
                : apparatus?.component === 'Beaker'
                  ? { width: 42, height: 48 }
                  : apparatus?.component === 'BunsenBurner'
                    ? { width: 34, height: 52 }
                    : apparatus?.component === 'Matchstick'
                      ? { width: 20, height: 52 }
                      : { width: 30, height: 50 };

            return (
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '8px 14px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-card)',
                border: '2px solid var(--accent)',
                opacity: 0.96,
                cursor: 'grabbing',
                transform: 'scale(1.06)',
                boxShadow: '0 14px 30px rgba(15, 23, 42, 0.28), 0 0 0 3px rgba(37, 99, 235, 0.18)',
                pointerEvents: 'none',
              }}>
                {dragInfo.solidVariant && !PreviewComponent ? (
                  <SolidReagentBadge variant={dragInfo.solidVariant} size={28} />
                ) : activeDragId === 'delivery-tube' ? (
                  <svg width="30" height="28" viewBox="0 0 28 24" fill="none" style={{ flexShrink: 0 }} aria-hidden="true">
                    <path d="M 6 20 L 6 8 Q 6 5 9 5 L 19 5 Q 22 5 22 8 L 22 20" stroke="#475569" strokeWidth="3.2" strokeLinecap="round" fill="none" />
                    <path d="M 6 20 L 6 8 Q 6 5 9 5 L 19 5 Q 22 5 22 8 L 22 20" stroke="#e0f2fe" strokeWidth="1.6" strokeLinecap="round" fill="none" />
                    <rect x="3.5" y="16" width="5" height="4" rx="1" fill="#334155" />
                  </svg>
                ) : PreviewComponent && (config.id === 'properties-acids-bases' || (config.id === 'reactivity-of-metals' && ['MetalStrip', 'Sandpaper', 'WashBottle', 'ReagentBottle', 'TestTube', 'WatchGlass'].includes(apparatus?.component ?? ''))) ? (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <PreviewComponent
                      id={`drag-preview-${activeDragId}`}
                      {...mergedProps}
                      flags={state.flags}
                      width={previewSize.width}
                      height={previewSize.height}
                      label={
                        typeof mergedProps.shortLabel === 'string' && mergedProps.shortLabel.length <= 3
                          ? mergedProps.shortLabel
                          : ''
                      }
                      highlighted
                    />
                  </div>
                ) : dragInfo.solidVariant ? (
                  <SolidReagentBadge variant={dragInfo.solidVariant} size={26} />
                ) : (
                  <span style={{ fontSize: 18 }}>{dragInfo.icon}</span>
                )}
                <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--accent)', whiteSpace: 'nowrap' }}>
                  {dragInfo.label}
                </span>
              </div>
            );
          })() : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
};

export default GenericLab;
