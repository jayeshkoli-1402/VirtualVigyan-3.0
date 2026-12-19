import {
  HCL_MOLARITY,
  NAOH_MOLARITY,
  pickUnknownHclMolarity,
  getEquivalenceVolumeMl,
} from './chemistryRules';

// ── Step definitions (erasableSyntaxOnly compliant) ──
export const Step = {
  SELECT: 'SELECT',
  SETUP_STAND: 'SETUP_STAND',
  MEASURE_ACID: 'MEASURE_ACID',
  FILL_BURETTE: 'FILL_BURETTE',
  ADD_INDICATOR: 'ADD_INDICATOR',
  TITRATING: 'TITRATING',
  ENDPOINT_MARKED: 'ENDPOINT_MARKED',
  CALCULATION: 'CALCULATION',
  RESULTS: 'RESULTS',
} as const;

export type Step = (typeof Step)[keyof typeof Step];

export const STEP_LABELS: Record<Step, string> = {
  [Step.SELECT]: 'Select Experiment',
  [Step.SETUP_STAND]: 'Set Up Apparatus',
  [Step.MEASURE_ACID]: 'Measure 25 mL HCl',
  [Step.FILL_BURETTE]: 'Fill Burette with Standardized NaOH',
  [Step.ADD_INDICATOR]: 'Add Indicator',
  [Step.TITRATING]: 'Titrate & Swirl',
  [Step.ENDPOINT_MARKED]: 'Endpoint Detected',
  [Step.CALCULATION]: 'Calculate [HCl]',
  [Step.RESULTS]: 'Results',
};

export const STEP_INSTRUCTIONS: Record<Step, string> = {
  [Step.SELECT]: 'Determine the unknown molarity of hydrochloric acid using standardized 0.100 M NaOH solution.',
  [Step.SETUP_STAND]: 'Place the retort stand, place the white porcelain tile on its base, mount the 50 mL burette vertically, and place the 250 mL conical flask on the tile.',
  [Step.MEASURE_ACID]: 'Rinse the conical flask with distilled water, place the small beaker and pour unknown HCl, measure 25.0 mL HCl from the beaker using the volumetric pipette, and transfer it into the conical flask.',
  [Step.FILL_BURETTE]: 'Drag the 0.100 M NaOH reagent bottle onto the top opening of the burette and fill it to the 0.00 mL initial reading.',
  [Step.ADD_INDICATOR]: 'Add 2–3 drops of phenolphthalein indicator into the conical flask containing 25.0 mL HCl. Notice the solution remains completely colourless.',
  [Step.TITRATING]: 'Open the burette stopcock, swirl continuously while adding 0.100 M NaOH, slow to dropwise near the endpoint, confirm a 30s persistent faint pink colour, close the stopcock, and click "Mark Endpoint".',
  [Step.ENDPOINT_MARKED]: 'Endpoint verified (faint pink persisted for 30 s)! Final burette reading and titre volume are recorded. Click "Proceed to Calculation".',
  [Step.CALCULATION]: 'Apply M₁V₁ = M₂V₂ using your recorded titre volume (Final − Initial reading) to calculate the unknown HCl concentration.',
  [Step.RESULTS]: 'Review your score, experimental accuracy, and neutralization stoichiometry summary.',
};

/**
 * Returns dynamic instruction text depending on sub-steps and equivalence point.
 */
export function getStepInstruction(state: TitrationState): string {
  const eqMl = getEquivalenceVolumeMl(state.unknownHclMolarity, state.naohMolarity);

  if (state.step === Step.SETUP_STAND) {
    if (!state.standPlaced) {
      return 'Drag the Retort Stand & Clamp from the toolbox onto the laboratory bench.';
    }
    if (!state.tilePlaced) {
      return 'Drag the White Porcelain Tile onto the retort stand base for clear faint-pink endpoint contrast.';
    }
    if (!state.flaskPlaced) {
      return 'Place the 250 mL Conical Flask on the white tile beneath the burette clamp.';
    }
    if (!state.buretteMounted) {
      return 'Mount the 50 mL Calibrated Burette vertically onto the retort stand clamp.';
    }
  }
  if (state.step === Step.MEASURE_ACID) {
    if (!state.flaskRinsed) {
      return 'Drag the Distilled Water Wash Bottle onto the conical flask to rinse it cleanly before use.';
    }
    if (!state.beakerPlaced) {
      return 'Drag the Small Beaker onto the bench to hold your unknown HCl sample.';
    }
    if (!state.beakerHasHcl) {
      return 'Drag the Unknown HCl Solution bottle onto the small beaker to pour ~50 mL HCl sample.';
    }
    if (!state.pipetteFilled) {
      return 'Step 1 — Measure HCl: Drag the 25 mL Volumetric Pipette from the toolbox onto the HCl sample beaker to draw 25.0 mL up to the calibration mark.';
    }
    if (!state.acidMeasured) {
      return 'Step 2 — Transfer HCl: Drag the 25 mL Volumetric Pipette from the toolbox onto the conical flask to transfer 25.0 mL HCl.';
    }
  }
  if (state.step === Step.FILL_BURETTE) {
    if (!state.buretteFilled) {
      return 'Drag the 0.100 M NaOH reagent bottle onto the top opening of the burette and fill it to the 0.00 mL initial reading.';
    }
    if (!state.bubbleRemoved) {
      return 'Click "Clear Air & Set 0.00" (or click the burette tip) to remove trapped air and set the initial reading V₁ = 0.00 mL.';
    }
  }
  if (state.step === Step.ADD_INDICATOR) {
    return 'Drag the Phenolphthalein Dropper onto the conical flask to add 2–3 drops. The acidic solution remains colourless.';
  }
  if (state.step === Step.TITRATING) {
    if (state.pinkPersisted30s) {
      if (state.stopcockOpen > 0) {
        return 'Step 4 — Stop Titration: When a faint pink colour persists for 30 seconds, immediately close the burette stopcock. Do not add more NaOH.';
      }
      return 'Step 5 — Mark Endpoint: Endpoint confirmed! After closing the stopcock, click the "Mark Endpoint" button to record the final burette reading.';
    }
    if (state.isTestingPersistence) {
      return `Step 3 — Observe Endpoint: Swirling & checking faint pink persistence (${Math.min(30, Math.round(state.persistenceSeconds))}s / 30s)...`;
    }
    if (state.volumeAdded > eqMl + 0.35) {
      if (state.stopcockOpen > 0) {
        return 'Overshot Endpoint: Deep magenta indicates excess NaOH. Immediately close the burette stopcock — the true endpoint is the first persistent faint pink colour.';
      }
      return 'Overshot Endpoint (Stopcock Closed): Deep magenta indicates excess NaOH. Click "Mark Endpoint" to record the final reading (true endpoint is first persistent faint pink).';
    }
    if (state.volumeAdded >= eqMl * 0.9) {
      return 'Step 3 — Observe Endpoint: Watch carefully for the first very faint pink colour. Close the stopcock, swirl thoroughly, and click "Verify 30s Pink Persistence". If pink disappears on swirling, add NaOH carefully drop by drop.';
    }
    if (state.volumeAdded >= eqMl * 0.8) {
      return 'Step 2 — Approaching Endpoint: As the solution approaches the endpoint, reduce the dispensing speed. Switch to slow dropwise addition (+1 Drop). Swirl the flask after every drop.';
    }
    return 'Step 1 — Initial Titration: Open the burette stopcock and add standardized 0.100 M NaOH to the conical flask containing 25.0 mL unknown HCl and phenolphthalein. Swirl the flask continuously. The solution should remain colourless while HCl is in excess.';
  }
  return STEP_INSTRUCTIONS[state.step];
}

export const STEP_ORDER: Step[] = [
  Step.SELECT,
  Step.SETUP_STAND,
  Step.MEASURE_ACID,
  Step.FILL_BURETTE,
  Step.ADD_INDICATOR,
  Step.TITRATING,
  Step.ENDPOINT_MARKED,
  Step.CALCULATION,
  Step.RESULTS,
];

// ── State shape ──
export interface CalculationStepDetail {
  stepNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  studentAnswerDisplay: string;
  workingInput?: string;
  expectedRangeDisplay: string;
  formulaLabel: string;
  score: number;
  maxScore: 7;
  formulaMarks: number;
  substitutionMarks: number;
  methodMarks: number;
  valueMarks: number;
  ecfApplied: boolean;
  feedback: string;
}

export interface CalculationStepsData {
  titreVolumeInput: number | null;
  naohMolesInput: number | null;
  hclMolesInput: number | null;
  hclMolarityInput: number | null;
  hclStrengthInput: number | null;
  workingInputs?: {
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
  };
  formulaSelections?: {
    step1: string;
    step2: string;
    step3: string;
    step4: string;
    step5: string;
  };
  unitSelections?: {
    step1: 'mL' | 'L';
    step2: 'mol' | 'mmol';
    step3: 'mol' | 'mmol';
    step4: 'M' | 'N';
    step5: 'g/L' | 'mg/mL';
  };
  stepScores?: {
    step1: number;
    step2: number;
    step3: number;
    step4: number;
    step5: number;
  };
  stepDetails?: {
    step1: CalculationStepDetail;
    step2: CalculationStepDetail;
    step3: CalculationStepDetail;
    step4: CalculationStepDetail;
    step5: CalculationStepDetail;
  };
  stepCorrectMap: {
    titreVolume: boolean;
    naohMoles: boolean;
    hclMoles: boolean;
    hclMolarity: boolean;
    hclStrength: boolean;
  };
  correctStepsCount: number;
  totalSteps: number;
  calculationMarks: number;
  maxCalculationMarks: number;
}

export interface VivaSummaryData {
  answers: Record<number, number>;
  correctCount: number;
  totalQuestions: number;
  marks: number;
  maxMarks: number;
  submitted: boolean;
}

export type TitrationState = {
  step: Step;
  // Concentrations (HCl remains hidden from student until calculated)
  unknownHclMolarity: number;
  naohMolarity: number;
  // Apparatus placement & preparation
  standPlaced: boolean;
  tilePlaced: boolean;
  buretteMounted: boolean;
  flaskPlaced: boolean;
  flaskRinsed: boolean;
  beakerPlaced: boolean;
  hclPlaced: boolean;
  beakerHasHcl: boolean;
  naohPlaced: boolean;
  indicatorPlaced: boolean;
  // Pipette & filler
  pipetteWaterRinsed: boolean;
  pipetteRinsed: boolean;
  pipetteFillerAttached: boolean;
  pipetteOverfilled: boolean;
  pipetteFilled: boolean;
  acidMeasured: boolean;
  // Burette rinsing, funnel, filling & initial reading
  buretteRinsed: boolean;
  funnelPlaced: boolean;
  buretteFilled: boolean;
  bubbleRemoved: boolean;
  initialReadingRecorded: boolean;
  initialBuretteReading: number;
  finalBuretteReading: number | null;
  titreVolume: number | null;
  // Titration & endpoint persistence
  hasIndicator: boolean;
  volumeAdded: number;
  stopcockOpen: number; // 0–1 (closed to fully open)
  swirling: boolean;
  unswirledVolume: number;
  pinkPersisted30s: boolean;
  persistenceSeconds: number;
  isTestingPersistence: boolean;
  endpointMarkedAt: number | null;
  // Results
  studentConcentration: number | null;
  calculationCorrect: boolean | null;
  calculationSteps: CalculationStepsData | null;
  vivaSummary: VivaSummaryData | null;
  score: number | null;
  // Animation
  isDropAnimating: boolean;
  isPipetteWaterRinsing: boolean;
  isPipetteRinsing: boolean;
  isPipetteFilling: boolean;
  isAdjustingMeniscus: boolean;
  isPipetteDispensing: boolean;
  isRinsingFlask: boolean;
  isPouringHclBeaker: boolean;
  isRinsingBurette: boolean;
  isPouring: boolean;
  isRemovingBubble: boolean;
  isAddingIndicator: boolean;
  // Mistakes
  mistakes: string[];
};

export const initialState: TitrationState = {
  step: Step.SELECT,
  unknownHclMolarity: HCL_MOLARITY,
  naohMolarity: NAOH_MOLARITY,
  standPlaced: false,
  tilePlaced: false,
  buretteMounted: false,
  flaskPlaced: false,
  flaskRinsed: false,
  beakerPlaced: false,
  hclPlaced: false,
  beakerHasHcl: false,
  naohPlaced: false,
  indicatorPlaced: false,
  pipetteWaterRinsed: false,
  pipetteRinsed: false,
  pipetteFillerAttached: false,
  pipetteOverfilled: false,
  pipetteFilled: false,
  acidMeasured: false,
  buretteRinsed: false,
  funnelPlaced: false,
  buretteFilled: false,
  bubbleRemoved: false,
  initialReadingRecorded: false,
  initialBuretteReading: 0,
  finalBuretteReading: null,
  titreVolume: null,
  hasIndicator: false,
  volumeAdded: 0,
  stopcockOpen: 0,
  swirling: false,
  unswirledVolume: 0,
  pinkPersisted30s: false,
  persistenceSeconds: 0,
  isTestingPersistence: false,
  endpointMarkedAt: null,
  studentConcentration: null,
  calculationCorrect: null,
  calculationSteps: null,
  vivaSummary: null,
  score: null,
  isDropAnimating: false,
  isPipetteWaterRinsing: false,
  isPipetteRinsing: false,
  isPipetteFilling: false,
  isAdjustingMeniscus: false,
  isPipetteDispensing: false,
  isRinsingFlask: false,
  isPouringHclBeaker: false,
  isRinsingBurette: false,
  isPouring: false,
  isRemovingBubble: false,
  isAddingIndicator: false,
  mistakes: [],
};

// ── Draggable item IDs ──
export const DRAG_ITEMS = {
  RETORT_STAND: 'retort-stand',
  WHITE_TILE: 'white-tile',
  BURETTE: 'burette',
  FLASK: 'flask',
  WASH_BOTTLE: 'wash-bottle',
  BEAKER: 'beaker',
  HCL_BOTTLE: 'hcl-bottle',
  PIPETTE: 'pipette',
  PIPETTE_FILLER: 'pipette-filler',
  FUNNEL: 'funnel',
  NAOH_BOTTLE: 'naoh-bottle',
  INDICATOR: 'indicator',
} as const;

// ── Drop zone IDs ──
export const DROP_ZONES = {
  STAND: 'stand-zone',
  CLAMP: 'stand-clamp-zone',
  BASE: 'stand-base-zone',
  BEAKER_BENCH_ZONE: 'beaker-bench-zone',
  BEAKER_MOUTH_ZONE: 'beaker-mouth-zone',
  PIPETTE_ZONE: 'pipette-zone',
  HCL_BENCH_ZONE: 'hcl-bench-zone',
  FLASK_ZONE: 'flask-zone',
  BURETTE_TOP: 'burette-top-zone',
  HCL_BOTTLE_ZONE: 'hcl-bottle-zone',
} as const;

// ── Valid drop mappings ──
export const VALID_DROPS: Record<string, string[]> = {
  [DROP_ZONES.STAND]: [DRAG_ITEMS.RETORT_STAND],
  [DROP_ZONES.CLAMP]: [DRAG_ITEMS.BURETTE],
  [DROP_ZONES.BASE]: [DRAG_ITEMS.WHITE_TILE, DRAG_ITEMS.FLASK],
  [DROP_ZONES.BEAKER_BENCH_ZONE]: [DRAG_ITEMS.BEAKER],
  [DROP_ZONES.BEAKER_MOUTH_ZONE]: [DRAG_ITEMS.HCL_BOTTLE, DRAG_ITEMS.PIPETTE, DRAG_ITEMS.PIPETTE_FILLER],
  [DROP_ZONES.PIPETTE_ZONE]: [DRAG_ITEMS.WASH_BOTTLE, DRAG_ITEMS.PIPETTE_FILLER],
  [DROP_ZONES.HCL_BENCH_ZONE]: [DRAG_ITEMS.HCL_BOTTLE],
  [DROP_ZONES.HCL_BOTTLE_ZONE]: [DRAG_ITEMS.PIPETTE, DRAG_ITEMS.PIPETTE_FILLER],
  [DROP_ZONES.FLASK_ZONE]: [DRAG_ITEMS.WASH_BOTTLE, DRAG_ITEMS.PIPETTE, DRAG_ITEMS.INDICATOR],
  [DROP_ZONES.BURETTE_TOP]: [DRAG_ITEMS.NAOH_BOTTLE],
};

// ── Actions ──
export type TitrationAction =
  | { type: 'START_EXPERIMENT' }
  | { type: 'PLACE_STAND' }
  | { type: 'PLACE_TILE' }
  | { type: 'MOUNT_BURETTE' }
  | { type: 'PLACE_FLASK' }
  | { type: 'RINSE_FLASK_START' }
  | { type: 'RINSE_FLASK_END' }
  | { type: 'PLACE_BEAKER' }
  | { type: 'PLACE_HCL' }
  | { type: 'POUR_HCL_BEAKER_START' }
  | { type: 'POUR_HCL_BEAKER_END' }
  | { type: 'PLACE_NAOH' }
  | { type: 'PLACE_INDICATOR' }
  | { type: 'RINSE_PIPETTE_WATER_START' }
  | { type: 'RINSE_PIPETTE_WATER_END' }
  | { type: 'RINSE_PIPETTE_START' }
  | { type: 'RINSE_PIPETTE_END' }
  | { type: 'ATTACH_PIPETTE_FILLER' }
  | { type: 'FILL_PIPETTE_START' }
  | { type: 'FILL_PIPETTE_END' }
  | { type: 'ADJUST_MENISCUS_START' }
  | { type: 'ADJUST_MENISCUS_END' }
  | { type: 'DISPENSE_PIPETTE_START' }
  | { type: 'DISPENSE_PIPETTE_END' }
  | { type: 'RINSE_BURETTE_START' }
  | { type: 'RINSE_BURETTE_END' }
  | { type: 'PLACE_FUNNEL' }
  | { type: 'FILL_BURETTE_START' }
  | { type: 'FILL_BURETTE_END' }
  | { type: 'REMOVE_BUBBLE_START' }
  | { type: 'REMOVE_BUBBLE_END' }
  | { type: 'ADD_INDICATOR_START' }
  | { type: 'ADD_INDICATOR_END' }
  | { type: 'ADD_INDICATOR' }
  | { type: 'SET_STOPCOCK'; payload: { open: number } }
  | { type: 'TOGGLE_SWIRL'; payload?: { swirling?: boolean } }
  | { type: 'TICK_FLOW'; payload: { deltaMs: number } }
  | { type: 'ADD_SINGLE_DROP'; payload?: { volumeMl?: number } }
  | { type: 'START_PERSISTENCE_TEST' }
  | { type: 'TICK_PERSISTENCE'; payload: { deltaMs: number } }
  | { type: 'MARK_ENDPOINT' }
  | { type: 'PROCEED_TO_CALCULATION' }
  | { type: 'RETURN_TO_LAB' }
  | {
      type: 'SAVE_CALCULATION_VIVA';
      payload: {
        concentration: number;
        correct: boolean;
        calculationSteps: CalculationStepsData;
        vivaSummary: VivaSummaryData;
      };
    }
  | {
      type: 'SUBMIT_CALCULATION';
      payload: {
        concentration: number;
        correct: boolean;
        calculationSteps?: CalculationStepsData;
        vivaSummary?: VivaSummaryData;
      };
    }
  | { type: 'COMPUTE_SCORE'; payload: { score: number } }
  | { type: 'ADD_MISTAKE'; payload: { message: string } }
  | { type: 'RESET' };

export function isTitrationAnimating(state: TitrationState): boolean {
  return (
    state.isPipetteWaterRinsing ||
    state.isPipetteRinsing ||
    state.isPipetteFilling ||
    state.isAdjustingMeniscus ||
    state.isPipetteDispensing ||
    state.isRinsingFlask ||
    state.isPouringHclBeaker ||
    state.isRinsingBurette ||
    state.isPouring ||
    state.isRemovingBubble ||
    state.isAddingIndicator
  );
}

// Flow rate: mL per second at 100% open
const MAX_FLOW_RATE = 1.1;

// ── Reducer ──
export function titrationReducer(
  state: TitrationState,
  action: TitrationAction
): TitrationState {
  switch (action.type) {
    case 'START_EXPERIMENT':
      return {
        ...initialState,
        step: Step.SETUP_STAND,
        unknownHclMolarity: pickUnknownHclMolarity(),
      };

    case 'PLACE_STAND': {
      const newState = { ...state, standPlaced: true };
      if (newState.standPlaced && newState.buretteMounted && newState.flaskPlaced) {
        return { ...newState, step: Step.MEASURE_ACID };
      }
      return newState;
    }

    case 'PLACE_TILE':
      return { ...state, tilePlaced: true };

    case 'MOUNT_BURETTE': {
      const newState = { ...state, buretteMounted: true, standPlaced: true };
      if (newState.standPlaced && newState.buretteMounted && newState.flaskPlaced) {
        return { ...newState, step: Step.MEASURE_ACID };
      }
      return newState;
    }

    case 'PLACE_FLASK': {
      const newState = { ...state, flaskPlaced: true };
      if (newState.standPlaced && newState.buretteMounted && newState.flaskPlaced) {
        return { ...newState, step: Step.MEASURE_ACID };
      }
      return newState;
    }

    case 'RINSE_FLASK_START':
      return { ...state, isRinsingFlask: true };

    case 'RINSE_FLASK_END':
      return { ...state, isRinsingFlask: false, flaskRinsed: true };

    case 'PLACE_BEAKER':
      return { ...state, beakerPlaced: true };

    case 'PLACE_HCL':
      return { ...state, hclPlaced: true };

    case 'POUR_HCL_BEAKER_START':
      return { ...state, isPouringHclBeaker: true };

    case 'POUR_HCL_BEAKER_END':
      return {
        ...state,
        isPouringHclBeaker: false,
        hclPlaced: true,
        beakerHasHcl: true,
      };

    case 'PLACE_NAOH':
      return { ...state, naohPlaced: true };

    case 'PLACE_INDICATOR':
      return { ...state, indicatorPlaced: true };

    case 'RINSE_PIPETTE_WATER_START':
      return { ...state, isPipetteWaterRinsing: true };

    case 'RINSE_PIPETTE_WATER_END':
      return { ...state, isPipetteWaterRinsing: false, pipetteWaterRinsed: true };

    case 'RINSE_PIPETTE_START':
      return { ...state, isPipetteRinsing: true };

    case 'RINSE_PIPETTE_END':
      return { ...state, isPipetteRinsing: false, pipetteRinsed: true };

    case 'ATTACH_PIPETTE_FILLER':
      return { ...state, pipetteFillerAttached: true };

    case 'FILL_PIPETTE_START':
      return { ...state, isPipetteFilling: true };

    case 'FILL_PIPETTE_END':
      return { ...state, isPipetteFilling: false, pipetteOverfilled: false, pipetteFilled: true };

    case 'ADJUST_MENISCUS_START':
      return { ...state, isAdjustingMeniscus: true, pipetteFillerAttached: false };

    case 'ADJUST_MENISCUS_END':
      return { ...state, isAdjustingMeniscus: false, pipetteOverfilled: false, pipetteFilled: true };

    case 'DISPENSE_PIPETTE_START':
      return { ...state, isPipetteDispensing: true };

    case 'DISPENSE_PIPETTE_END':
      return {
        ...state,
        isPipetteDispensing: false,
        pipetteFilled: false,
        acidMeasured: true,
        step: Step.FILL_BURETTE,
      };

    case 'RINSE_BURETTE_START':
      return { ...state, isRinsingBurette: true };

    case 'RINSE_BURETTE_END':
      return { ...state, isRinsingBurette: false, buretteRinsed: true };

    case 'PLACE_FUNNEL':
      return { ...state, funnelPlaced: true };

    case 'FILL_BURETTE_START':
      return { ...state, isPouring: true };

    case 'FILL_BURETTE_END':
      return {
        ...state,
        isPouring: false,
        buretteRinsed: true,
        buretteFilled: true,
      };

    case 'REMOVE_BUBBLE_START':
      return { ...state, isRemovingBubble: true };

    case 'REMOVE_BUBBLE_END':
      return {
        ...state,
        isRemovingBubble: false,
        bubbleRemoved: true,
        funnelPlaced: false,
        initialReadingRecorded: true,
        initialBuretteReading: 0,
        step: Step.ADD_INDICATOR,
      };

    case 'ADD_INDICATOR_START':
      return { ...state, isAddingIndicator: true };

    case 'ADD_INDICATOR_END':
      return {
        ...state,
        isAddingIndicator: false,
        hasIndicator: true,
        step: Step.TITRATING,
      };

    case 'ADD_INDICATOR':
      return {
        ...state,
        hasIndicator: true,
        step: Step.TITRATING,
      };

    case 'SET_STOPCOCK': {
      if (state.pinkPersisted30s && action.payload.open > 0) {
        return { ...state, stopcockOpen: 0 };
      }
      return { ...state, stopcockOpen: Math.max(0, Math.min(1, action.payload.open)) };
    }

    case 'TOGGLE_SWIRL': {
      const next = action.payload?.swirling !== undefined ? action.payload.swirling : !state.swirling;
      return { ...state, swirling: next };
    }

    case 'TICK_FLOW': {
      if (state.stopcockOpen <= 0 || state.pinkPersisted30s) return state;
      const eqMl = getEquivalenceVolumeMl(state.unknownHclMolarity, state.naohMolarity);
      const deltaSeconds = action.payload.deltaMs / 1000;
      const effectiveRate = state.volumeAdded >= eqMl - 2.0 ? Math.min(state.stopcockOpen, 0.45) : state.stopcockOpen;
      const flowAmount = effectiveRate * MAX_FLOW_RATE * deltaSeconds;
      const calculatedVolume = Math.round((state.volumeAdded + flowAmount) * 1000) / 1000;
      const newVolume = Math.min(50, calculatedVolume);
      const isFull = newVolume >= 50;

      const unswirled = state.swirling ? 0 : Math.round((state.unswirledVolume + flowAmount) * 1000) / 1000;
      let mistakes = state.mistakes;
      if (!state.swirling && unswirled >= 2.0 && state.unswirledVolume < 2.0) {
        const msg = 'Keep swirling the conical flask continuously while adding NaOH for uniform neutralization.';
        if (!mistakes.includes(msg)) mistakes = [...mistakes, msg];
      }

      return {
        ...state,
        volumeAdded: newVolume,
        unswirledVolume: unswirled,
        pinkPersisted30s: false,
        persistenceSeconds: 0,
        isTestingPersistence: false,
        stopcockOpen: isFull ? 0 : state.stopcockOpen,
        isDropAnimating: isFull ? false : state.stopcockOpen > 0,
        mistakes,
      };
    }

    case 'ADD_SINGLE_DROP': {
      if (state.pinkPersisted30s || !state.buretteFilled || !state.hasIndicator || !state.flaskPlaced) {
        return state;
      }
      const dropVol = action.payload?.volumeMl ?? 0.05;
      const newVolume = Math.min(50, Math.round((state.volumeAdded + dropVol) * 1000) / 1000);
      return {
        ...state,
        volumeAdded: newVolume,
        stopcockOpen: 0,
        pinkPersisted30s: false,
        persistenceSeconds: 0,
        isTestingPersistence: false,
        isDropAnimating: false,
      };
    }

    case 'START_PERSISTENCE_TEST': {
      const eqMl = getEquivalenceVolumeMl(state.unknownHclMolarity, state.naohMolarity);
      if (state.volumeAdded < eqMl - 0.25) {
        return {
          ...state,
          stopcockOpen: 0,
          swirling: true,
          isTestingPersistence: false,
          persistenceSeconds: 0,
          pinkPersisted30s: false,
          mistakes: [
            ...state.mistakes,
            'Pink faded immediately upon swirling — endpoint has not been reached yet. Continue adding NaOH dropwise.',
          ],
        };
      }
      return {
        ...state,
        stopcockOpen: 0,
        swirling: true,
        isTestingPersistence: true,
        persistenceSeconds: 0,
      };
    }

    case 'TICK_PERSISTENCE': {
      if (!state.isTestingPersistence || state.pinkPersisted30s) return state;
      const eqMl = getEquivalenceVolumeMl(state.unknownHclMolarity, state.naohMolarity);
      if (state.volumeAdded < eqMl - 0.25) {
        return {
          ...state,
          isTestingPersistence: false,
          persistenceSeconds: 0,
          pinkPersisted30s: false,
        };
      }
      // Run 30s laboratory persistence check across ~3.0 seconds real-time (10s/s)
      const nextSecs = Math.min(30, state.persistenceSeconds + (action.payload.deltaMs / 1000) * 10);
      const reached30 = nextSecs >= 30;
      return {
        ...state,
        persistenceSeconds: nextSecs,
        pinkPersisted30s: reached30,
        isTestingPersistence: !reached30,
        stopcockOpen: 0,
        swirling: reached30 ? false : state.swirling,
      };
    }

    case 'MARK_ENDPOINT': {
      const finalReading = Math.round((state.initialBuretteReading + state.volumeAdded) * 100) / 100;
      const titre = Math.round((finalReading - state.initialBuretteReading) * 100) / 100;
      return {
        ...state,
        endpointMarkedAt: titre,
        finalBuretteReading: finalReading,
        titreVolume: titre,
        stopcockOpen: 0,
        swirling: false,
        isDropAnimating: false,
        step: Step.ENDPOINT_MARKED,
      };
    }

    case 'PROCEED_TO_CALCULATION':
      return { ...state, step: Step.CALCULATION };

    case 'RETURN_TO_LAB':
      return {
        ...state,
        step: state.endpointMarkedAt !== null ? Step.ENDPOINT_MARKED : Step.TITRATING,
      };

    case 'SAVE_CALCULATION_VIVA':
      return {
        ...state,
        studentConcentration: action.payload.concentration,
        calculationCorrect: action.payload.correct,
        calculationSteps: action.payload.calculationSteps,
        vivaSummary: action.payload.vivaSummary,
      };

    case 'SUBMIT_CALCULATION':
      return {
        ...state,
        studentConcentration: action.payload.concentration,
        calculationCorrect: action.payload.correct,
        calculationSteps: action.payload.calculationSteps ?? state.calculationSteps,
        vivaSummary: action.payload.vivaSummary ?? state.vivaSummary,
        step: Step.RESULTS,
      };

    case 'COMPUTE_SCORE':
      return { ...state, score: action.payload.score };

    case 'ADD_MISTAKE':
      return {
        ...state,
        mistakes: [...state.mistakes, action.payload.message],
      };

    case 'RESET':
      return {
        ...initialState,
        unknownHclMolarity: pickUnknownHclMolarity(),
      };

    default:
      return state;
  }
}
