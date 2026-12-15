/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: Action of Metals on Salt Solutions & Reactivity
 *  CBSE Class 10 Science — Metals and Non-metals
 * ═══════════════════════════════════════════════════════════════════
 *
 *  CBSE Class 10 Sequential Four-Tube Practical Arrangement:
 *  - Four test tubes (A, B, C, D) held in one four-slot stand:
 *    - Tube A: Zinc sulphate [ZnSO₄(aq)]        (Colourless)
 *    - Tube B: Iron(II) sulphate [FeSO₄(aq)]    (Pale green)
 *    - Tube C: Copper(II) sulphate [CuSO₄(aq)]  (Blue)
 *    - Tube D: Aluminium sulphate [Al₂(SO₄)₃(aq)] (Colourless)
 *  - Four cleaned metal strips tested sequentially:
 *    Aluminium (Al) → Zinc (Zn) → Iron (Fe) → Copper (Cu)
 *    with mandatory rinse and fresh-solution refill between metals
 *    to prevent cross-contamination.
 *
 *  Covers all 16 combinations (4 same-metal controls + 6 displacement
 *  reactions + 6 different-metal non-reactions) establishing:
 *  Al > Zn > Fe > Cu
 * ═══════════════════════════════════════════════════════════════════
 */

import type {
  ConditionConfig,
  ExperimentConfig,
  InteractionConfig,
  ValidationRuleConfig,
} from '../../engine/experimentConfig';

// Helper for exact step gating so reusable bottle/rinse triggers remain unambiguous
const isStepActive = (stepId: string, nextStepId: string): ConditionConfig => ({
  type: 'and',
  conditions: [
    { type: 'stepReached', stepId },
    { type: 'not', condition: { type: 'stepReached', stepId: nextStepId } },
  ],
});

type TubeKey = 'a' | 'b' | 'c' | 'd';
type RoundNum = 2 | 3 | 4;

const TUBE_META: Record<
  TubeKey,
  {
    tubeId: string;
    mouthId: string;
    labelLetter: 'A' | 'B' | 'C' | 'D';
    bottleId: string;
    saltFormula: string;
    colorName: string;
    liquidColor: string;
    placedFlag: string;
    hasSolFlag: string;
    usedFlag: string;
  }
> = {
  a: {
    tubeId: 'tube-a',
    mouthId: 'tube-a-mouth',
    labelLetter: 'A',
    bottleId: 'bottle-znso4',
    saltFormula: 'ZnSO₄(aq)',
    colorName: 'Colourless',
    liquidColor: 'rgba(226, 232, 240, 0.65)',
    placedFlag: 'tubeAPlaced',
    hasSolFlag: 'tubeAHasSolution',
    usedFlag: 'tubeAUsed',
  },
  b: {
    tubeId: 'tube-b',
    mouthId: 'tube-b-mouth',
    labelLetter: 'B',
    bottleId: 'bottle-feso4',
    saltFormula: 'FeSO₄(aq)',
    colorName: 'Pale Green',
    liquidColor: 'rgba(134, 239, 172, 0.78)',
    placedFlag: 'tubeBPlaced',
    hasSolFlag: 'tubeBHasSolution',
    usedFlag: 'tubeBUsed',
  },
  c: {
    tubeId: 'tube-c',
    mouthId: 'tube-c-mouth',
    labelLetter: 'C',
    bottleId: 'bottle-cuso4',
    saltFormula: 'CuSO₄(aq)',
    colorName: 'Blue',
    liquidColor: 'rgba(37, 99, 235, 0.85)',
    placedFlag: 'tubeCPlaced',
    hasSolFlag: 'tubeCHasSolution',
    usedFlag: 'tubeCUsed',
  },
  d: {
    tubeId: 'tube-d',
    mouthId: 'tube-d-mouth',
    labelLetter: 'D',
    bottleId: 'bottle-also4',
    saltFormula: 'Al₂(SO₄)₃(aq)',
    colorName: 'Colourless',
    liquidColor: 'rgba(226, 232, 240, 0.65)',
    placedFlag: 'tubeDPlaced',
    hasSolFlag: 'tubeDHasSolution',
    usedFlag: 'tubeDUsed',
  },
};

function buildRinseAllInteraction(
  round: RoundNum,
  stepId: string,
  nextStepId: string
): InteractionConfig {
  const rinseAction = `rinse-all-r${round}`;
  const roundFlag = `round${round}Rinsed`;
  const tubeKeys: TubeKey[] = ['a', 'b', 'c', 'd'];

  return {
    id: `act-${rinseAction}`,
    trigger: { type: 'click', elementId: 'rinse-all-tubes' },
    conditions: [
      isStepActive(stepId, nextStepId),
      { type: 'flag', key: roundFlag, equals: false },
      { type: 'flag', key: 'tubeAUsed', equals: true },
      { type: 'flag', key: 'tubeBUsed', equals: true },
      { type: 'flag', key: 'tubeCUsed', equals: true },
      { type: 'flag', key: 'tubeDUsed', equals: true },
    ],
    blockMessage: 'Complete all four tests in the previous round before rinsing the test tubes.',
    guard: {
      condition: { type: 'flag', key: roundFlag, equals: true },
      message: 'All four test tubes have already been rinsed cleanly for this round.',
    },
    effects: [
      { type: 'setFlag', key: roundFlag, value: true },
      ...tubeKeys.flatMap((k) => {
        const m = TUBE_META[k];
        return [
          { type: 'setFlag' as const, key: m.usedFlag, value: false },
          { type: 'setFlag' as const, key: m.hasSolFlag, value: false },
          { type: 'setApparatusProp' as const, apparatusId: m.tubeId, prop: 'liquidLevel', value: 0 },
          { type: 'setApparatusProp' as const, apparatusId: m.tubeId, prop: 'liquidColor', value: 'transparent' },
          { type: 'setApparatusProp' as const, apparatusId: m.tubeId, prop: 'immersedMetal', value: null },
          { type: 'setApparatusProp' as const, apparatusId: m.tubeId, prop: 'depositMetal', value: null },
          { type: 'setApparatusProp' as const, apparatusId: m.tubeId, prop: 'label', value: `Tube ${m.labelLetter}: Rinsed & Clean` },
        ];
      }),
    ],
    completesAction: rinseAction,
    animation: {
      type: 'rinse',
      durationMs: 1600,
      animatingFlag: `isRinsingAllR${round}`,
      effectsAfterAnimation: true,
    },
  };
}

function buildRefillInteraction(
  tubeKey: TubeKey,
  round: RoundNum,
  stepId: string,
  nextStepId: string
): InteractionConfig {
  const m = TUBE_META[tubeKey];
  const rinseAction = `rinse-all-r${round}`;
  const roundFlag = `round${round}Rinsed`;
  const refillAction = `refill-${tubeKey}-r${round}`;
  return {
    id: `act-${refillAction}`,
    trigger: { type: 'drop', source: m.bottleId, target: m.mouthId },
    conditions: [
      isStepActive(stepId, nextStepId),
      { type: 'actionCompleted', actionId: rinseAction },
      { type: 'flag', key: roundFlag, equals: true },
      { type: 'flag', key: m.usedFlag, equals: false },
      { type: 'flag', key: m.hasSolFlag, equals: false },
    ],
    blockMessage: `Click "Rinse All Four Test Tubes" first before pouring fresh ${m.saltFormula} into Tube ${m.labelLetter}.`,
    guard: {
      condition: { type: 'flag', key: m.hasSolFlag, equals: true },
      message: `Test Tube ${m.labelLetter} already holds fresh ${m.saltFormula}.`,
    },
    effects: [
      { type: 'setFlag', key: m.hasSolFlag, value: true },
      { type: 'setApparatusProp', apparatusId: m.tubeId, prop: 'liquidLevel', value: 0.55 },
      { type: 'setApparatusProp', apparatusId: m.tubeId, prop: 'liquidColor', value: m.liquidColor },
      {
        type: 'setApparatusProp',
        apparatusId: m.tubeId,
        prop: 'label',
        value: `Tube ${m.labelLetter}: Fresh ${m.saltFormula} (${m.colorName})`,
      },
    ],
    completesAction: refillAction,
    animation: {
      type: 'pour',
      durationMs: 1200,
      animatingFlag: `isRefilling${m.labelLetter}R${round}`,
    },
  };
}

function buildRoundRefreshInteractions(
  round: RoundNum,
  stepId: string,
  nextStepId: string
): InteractionConfig[] {
  const keys: TubeKey[] = ['a', 'b', 'c', 'd'];
  return [
    buildRinseAllInteraction(round, stepId, nextStepId),
    ...keys.map((k) => buildRefillInteraction(k, round, stepId, nextStepId)),
  ];
}

// Per-metal wrong-step validation rules to enforce Al → Zn → Fe → Cu order
function buildRoundOrderValidation(): ValidationRuleConfig[] {
  const rules: Array<{ metalId: string; metalName: string; stepId: string; nextStepId: string; orderHint: string }> = [
    { metalId: 'reagent-al', metalName: 'Aluminium (Al)', stepId: 'test-aluminium', nextStepId: 'test-zinc', orderHint: 'Step 3' },
    { metalId: 'reagent-zn', metalName: 'Zinc (Zn)', stepId: 'test-zinc', nextStepId: 'test-iron', orderHint: 'Step 4' },
    { metalId: 'reagent-fe', metalName: 'Iron (Fe)', stepId: 'test-iron', nextStepId: 'test-copper', orderHint: 'Step 5' },
    { metalId: 'reagent-cu', metalName: 'Copper (Cu)', stepId: 'test-copper', nextStepId: 'calculation', orderHint: 'Step 6' },
  ];

  const tubeMouths = ['tube-a-mouth', 'tube-b-mouth', 'tube-c-mouth', 'tube-d-mouth'];
  const out: ValidationRuleConfig[] = [];

  for (const r of rules) {
    for (const mouth of tubeMouths) {
      out.push({
        id: `wrong-step-${r.metalId}-${mouth}`,
        trigger: `drop:${r.metalId}→${mouth}`,
        condition: { type: 'not', condition: isStepActive(r.stepId, r.nextStepId) },
        message: `Test metal strips sequentially: clean all strips first, then test Aluminium (Step 3), Zinc (Step 4), Iron (Step 5), and Copper (Step 6). Use ${r.metalName} in ${r.orderHint}.`,
        blocking: true,
      });
    }
  }
  return out;
}

export const reactivityOfMetals: ExperimentConfig = {
  id: 'reactivity-of-metals',
  title: 'Action of Metals on Salt Solutions and the Reactivity Series',
  subtitle: 'Sequential 4-Tube Investigation: Al, Zn, Fe, and Cu in ZnSO₄, FeSO₄, CuSO₄, and Al₂(SO₄)₃',
  description:
    'Prepare four labelled test tubes (A: ZnSO₄, B: FeSO₄, C: CuSO₄, D: Al₂(SO₄)₃), clean all four metal strips with sandpaper, and test Al, Zn, Fe, and Cu sequentially using rinsed tubes and fresh solutions to establish Al > Zn > Fe > Cu.',
  class: 10,
  subject: 'Chemistry',
  chapter: 'Metals and Non-metals',
  difficulty: 'medium',
  themeColor: '#d97706',
  icon: '⛓️',
  estimatedMinutes: 35,
  underDevelopment: false,
  adminOnly: false,

  // ── Initial State ──
  initialVariables: {},
  initialFlags: {
    prepDishPlaced: false,
    tubeAPlaced: false,
    tubeBPlaced: false,
    tubeCPlaced: false,
    tubeDPlaced: false,
    tubeAHasSolution: false,
    tubeBHasSolution: false,
    tubeCHasSolution: false,
    tubeDHasSolution: false,
    tubeAUsed: false,
    tubeBUsed: false,
    tubeCUsed: false,
    tubeDUsed: false,
    round2Rinsed: false,
    round3Rinsed: false,
    round4Rinsed: false,
    alInspected: false,
    znInspected: false,
    feInspected: false,
    cuInspected: false,
    alCleaned: false,
    metalsCleaned: false,
    // 16 recorded observation flags (4 metals × 4 salt solutions)
    alInZnSO4: false,
    alInFeSO4: false,
    alInCuSO4: false,
    alInAlSO4: false,
    znInZnSO4: false,
    znInFeSO4: false,
    znInCuSO4: false,
    znInAlSO4: false,
    feInZnSO4: false,
    feInFeSO4: false,
    feInCuSO4: false,
    feInAlSO4: false,
    cuInZnSO4: false,
    cuInFeSO4: false,
    cuInCuSO4: false,
    cuInAlSO4: false,
  },

  // ── Apparatus & Reagents ──
  apparatus: [
    // Metal preparation station & abrasive sandpaper
    {
      id: 'prep-dish',
      component: 'WatchGlass',
      label: 'Metal Preparation Dish',
      icon: '🥣',
      activeInSteps: ['prepare-tubes', 'clean-metals'],
      initialProps: { width: 184, height: 68, label: 'Metal Prep Dish' },
    },
    {
      id: 'sandpaper',
      component: 'Sandpaper',
      label: 'Abrasive Sandpaper (Emery Paper)',
      icon: '📄',
      activeInSteps: ['clean-metals'],
      hideWhenInactive: true,
      initialProps: { width: 82, height: 62, label: 'Sandpaper' },
    },

    // Four clean test tubes placed into the single 4-slot stand (enlarged for crisp visibility)
    {
      id: 'tube-a',
      component: 'TestTube',
      label: 'Test Tube A — ZnSO₄(aq)',
      icon: '🧪',
      activeInSteps: ['prepare-tubes'],
      hideWhenInactive: true,
      initialProps: { width: 50, height: 158, liquidLevel: 0, label: 'Tube A: Empty', shortLabel: 'A' },
    },
    {
      id: 'tube-b',
      component: 'TestTube',
      label: 'Test Tube B — FeSO₄(aq)',
      icon: '🧪',
      activeInSteps: ['prepare-tubes'],
      hideWhenInactive: true,
      initialProps: { width: 50, height: 158, liquidLevel: 0, label: 'Tube B: Empty', shortLabel: 'B' },
    },
    {
      id: 'tube-c',
      component: 'TestTube',
      label: 'Test Tube C — CuSO₄(aq)',
      icon: '🧪',
      activeInSteps: ['prepare-tubes'],
      hideWhenInactive: true,
      initialProps: { width: 50, height: 158, liquidLevel: 0, label: 'Tube C: Empty', shortLabel: 'C' },
    },
    {
      id: 'tube-d',
      component: 'TestTube',
      label: 'Test Tube D — Al₂(SO₄)₃(aq)',
      icon: '🧪',
      activeInSteps: ['prepare-tubes'],
      hideWhenInactive: true,
      initialProps: { width: 50, height: 158, liquidLevel: 0, label: 'Tube D: Empty', shortLabel: 'D' },
    },

    // Four stock salt solution reagent bottles
    {
      id: 'bottle-znso4',
      component: 'ReagentBottle',
      label: 'Zinc Sulphate Solution (ZnSO₄, Colourless)',
      icon: '🧴',
      activeInSteps: ['prepare-tubes', 'test-zinc', 'test-iron', 'test-copper'],
      hideWhenInactive: true,
      initialProps: { liquidColor: 'rgba(226, 232, 240, 0.65)', label: 'ZnSO₄ (aq)' },
    },
    {
      id: 'bottle-feso4',
      component: 'ReagentBottle',
      label: 'Iron(II) Sulphate Solution (FeSO₄, Pale Green)',
      icon: '🧴',
      activeInSteps: ['prepare-tubes', 'test-zinc', 'test-iron', 'test-copper'],
      hideWhenInactive: true,
      initialProps: { liquidColor: 'rgba(134, 239, 172, 0.78)', label: 'FeSO₄ (aq)' },
    },
    {
      id: 'bottle-cuso4',
      component: 'ReagentBottle',
      label: 'Copper(II) Sulphate Solution (CuSO₄, Blue)',
      icon: '🧴',
      activeInSteps: ['prepare-tubes', 'test-zinc', 'test-iron', 'test-copper'],
      hideWhenInactive: true,
      initialProps: { liquidColor: 'rgba(37, 99, 235, 0.85)', label: 'CuSO₄ (aq)' },
    },
    {
      id: 'bottle-also4',
      component: 'ReagentBottle',
      label: 'Aluminium Sulphate Solution (Al₂(SO₄)₃, Colourless)',
      icon: '🧴',
      activeInSteps: ['prepare-tubes', 'test-zinc', 'test-iron', 'test-copper'],
      hideWhenInactive: true,
      initialProps: { liquidColor: 'rgba(226, 232, 240, 0.65)', label: 'Al₂(SO₄)₃ (aq)' },
    },

    // Four metal strips (dedicated MetalStrip components with distinct metallic appearances)
    {
      id: 'reagent-al',
      component: 'MetalStrip',
      label: 'Aluminium Strip (Al)',
      icon: '⚪',
      activeInSteps: ['clean-metals', 'test-aluminium'],
      hideWhenInactive: true,
      initialProps: { metal: 'al', oxidized: true, width: 46, height: 100, label: 'Al Strip' },
    },
    {
      id: 'reagent-zn',
      component: 'MetalStrip',
      label: 'Zinc Strip (Zn)',
      icon: '🔘',
      activeInSteps: ['clean-metals', 'test-zinc'],
      hideWhenInactive: true,
      initialProps: { metal: 'zn', width: 46, height: 100, label: 'Zn Strip' },
    },
    {
      id: 'reagent-fe',
      component: 'MetalStrip',
      label: 'Iron Strip (Fe)',
      icon: '🔩',
      activeInSteps: ['clean-metals', 'test-iron'],
      hideWhenInactive: true,
      initialProps: { metal: 'fe', width: 46, height: 100, label: 'Fe Strip' },
    },
    {
      id: 'reagent-cu',
      component: 'MetalStrip',
      label: 'Copper Strip (Cu)',
      icon: '🟠',
      activeInSteps: ['clean-metals', 'test-copper'],
      hideWhenInactive: true,
      initialProps: { metal: 'cu', width: 46, height: 100, label: 'Cu Strip' },
    },
  ],

  // ── Drop Zones ──
  dropZones: [
    // Preparation Station (centered left, enlarged for strip readability)
    {
      id: 'prep-tray-zone',
      label: 'Metal Preparation Station',
      accepts: ['prep-dish'],
      position: { x: 22, y: 65 },
      size: { width: 28, height: 24 },
      rejectMessage: 'Place the Metal Preparation Dish on the left bench station.',
    },
    {
      id: 'prep-surface-mouth',
      label: 'Inspect & Clean Metal Strips',
      accepts: ['reagent-al', 'reagent-zn', 'reagent-fe', 'reagent-cu', 'sandpaper'],
      position: { x: 22, y: 55 },
      size: { width: 28, height: 26 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'prep-dish' },
      rejectMessage: 'Place the metal strips onto the Preparation Dish and rub with Abrasive Sandpaper.',
    },

    // Single Four-Slot Stand Positions (Enlarged & centered at x=64, 8.33% spacing)
    {
      id: 'stand-slot-1',
      label: 'Slot 1 — Tube A (ZnSO₄)',
      accepts: ['tube-a'],
      position: { x: 51.5, y: 44.0 },
      size: { width: 7.5, height: 30 },
      rejectMessage: 'Place Test Tube A (for ZnSO₄) into Slot 1 of the four-slot stand.',
    },
    {
      id: 'stand-slot-2',
      label: 'Slot 2 — Tube B (FeSO₄)',
      accepts: ['tube-b'],
      position: { x: 59.8, y: 44.0 },
      size: { width: 7.5, height: 30 },
      rejectMessage: 'Place Test Tube B (for FeSO₄) into Slot 2 of the four-slot stand.',
    },
    {
      id: 'stand-slot-3',
      label: 'Slot 3 — Tube C (CuSO₄)',
      accepts: ['tube-c'],
      position: { x: 68.2, y: 44.0 },
      size: { width: 7.5, height: 30 },
      rejectMessage: 'Place Test Tube C (for CuSO₄) into Slot 3 of the four-slot stand.',
    },
    {
      id: 'stand-slot-4',
      label: 'Slot 4 — Tube D (Al₂(SO₄)₃)',
      accepts: ['tube-d'],
      position: { x: 76.5, y: 44.0 },
      size: { width: 7.5, height: 30 },
      rejectMessage: 'Place Test Tube D (for Al₂(SO₄)₃) into Slot 4 of the four-slot stand.',
    },

    // Mouth Drop Zones for Tubes A–D (aligned directly above each enlarged tube rim)
    {
      id: 'tube-a-mouth',
      label: 'Tube A: ZnSO₄(aq)',
      accepts: ['bottle-znso4', 'reagent-al', 'reagent-zn', 'reagent-fe', 'reagent-cu'],
      position: { x: 51.5, y: 23.0 },
      size: { width: 7.5, height: 22 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-a' },
      rejectMessage: 'Tube A is dedicated to ZnSO₄(aq). Rinse all tubes if spent, then add fresh ZnSO₄ or test a metal strip.',
    },
    {
      id: 'tube-b-mouth',
      label: 'Tube B: FeSO₄(aq)',
      accepts: ['bottle-feso4', 'reagent-al', 'reagent-zn', 'reagent-fe', 'reagent-cu'],
      position: { x: 59.8, y: 23.0 },
      size: { width: 7.5, height: 22 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-b' },
      rejectMessage: 'Tube B is dedicated to FeSO₄(aq). Rinse all tubes if spent, then add fresh FeSO₄ or test a metal strip.',
    },
    {
      id: 'tube-c-mouth',
      label: 'Tube C: CuSO₄(aq)',
      accepts: ['bottle-cuso4', 'reagent-al', 'reagent-zn', 'reagent-fe', 'reagent-cu'],
      position: { x: 68.2, y: 23.0 },
      size: { width: 7.5, height: 22 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-c' },
      rejectMessage: 'Tube C is dedicated to CuSO₄(aq). Rinse all tubes if spent, then add fresh CuSO₄ or test a metal strip.',
    },
    {
      id: 'tube-d-mouth',
      label: 'Tube D: Al₂(SO₄)₃(aq)',
      accepts: ['bottle-also4', 'reagent-al', 'reagent-zn', 'reagent-fe', 'reagent-cu'],
      position: { x: 76.5, y: 23.0 },
      size: { width: 7.5, height: 22 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-d' },
      rejectMessage: 'Tube D is dedicated to Al₂(SO₄)₃(aq). Rinse all tubes if spent, then add fresh Al₂(SO₄)₃ or test a metal strip.',
    },
  ],

  bench: {
    backgroundElements: [
      {
        component: 'TestTubeStand',
        position: { x: 64, y: 56 },
        scale: 1.25,
        props: { slots: 4, width: 256, height: 160 },
      },
    ],
  },

  // ── Steps ──
  steps: [
    {
      id: 'prepare-tubes',
      label: '1. Prepare Four Test Tubes (A–D)',
      instruction:
        'Place the Metal Preparation Dish on the left, arrange four clean test tubes (A–D) in the four-slot stand, and add ZnSO₄ (colourless) to A, FeSO₄ (pale green) to B, CuSO₄ (blue) to C, and Al₂(SO₄)₃ (colourless) to D.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'prepDishPlaced', equals: true },
              { type: 'flag', key: 'tubeAHasSolution', equals: true },
              { type: 'flag', key: 'tubeBHasSolution', equals: true },
              { type: 'flag', key: 'tubeCHasSolution', equals: true },
              { type: 'flag', key: 'tubeDHasSolution', equals: true },
            ],
          },
          instruction:
            '✓ Tubes A–D hold their initial salt solutions (A: colourless ZnSO₄, B: pale-green FeSO₄, C: blue CuSO₄, D: colourless Al₂(SO₄)₃). Click Continue to clean the metal strips.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'tubeAPlaced', equals: true },
              { type: 'flag', key: 'tubeBPlaced', equals: true },
              { type: 'flag', key: 'tubeCPlaced', equals: true },
              { type: 'flag', key: 'tubeDPlaced', equals: true },
            ],
          },
          instruction:
            'Four clean tubes (A–D) are mounted. Note initial solution colours as you pour ZnSO₄→A, FeSO₄→B, CuSO₄→C, and Al₂(SO₄)₃→D.',
        },
      ],
      requiredActions: [
        'place-prep-dish',
        'place-tube-a',
        'place-tube-b',
        'place-tube-c',
        'place-tube-d',
        'fill-a-r1',
        'fill-b-r1',
        'fill-c-r1',
        'fill-d-r1',
      ],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'clean-metals',
      label: '2. Clean All Four Metal Strips',
      instruction:
        'Place Aluminium (Al), Zinc (Zn), Iron (Fe), and Copper (Cu) onto the Preparation Dish, then rub thoroughly with Abrasive Sandpaper. Note: Aluminium forms a protective Al₂O₃ oxide passivation film that can hinder aqueous reactions.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'metalsCleaned', equals: true },
          instruction:
            '✓ Surface tarnish and Al₂O₃ passivation layer removed! Precaution: thin Al₂O₃ can gradually reform in aqueous solution and slow down visible reaction. Click Continue to test Aluminium.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'alInspected', equals: true },
              { type: 'flag', key: 'znInspected', equals: true },
              { type: 'flag', key: 'feInspected', equals: true },
              { type: 'flag', key: 'cuInspected', equals: true },
            ],
          },
          instruction:
            'All four metal strips (Al, Zn, Fe, Cu) are on the dish. Drag Abrasive Sandpaper onto the Preparation Dish to polish their surfaces.',
        },
      ],
      requiredActions: [
        'inspect-al-strip',
        'inspect-zn-strip',
        'inspect-fe-strip',
        'inspect-cu-strip',
        'clean-metals-sandpaper',
      ],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-aluminium',
      label: '3. Test Aluminium (Al) Sequentially',
      instruction:
        'Drop cleaned Aluminium (Al) into Tubes A (ZnSO₄), B (FeSO₄), C (CuSO₄), and D (Al₂(SO₄)₃) sequentially and observe expected displacement vs same-metal control.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'alInZnSO4', equals: true },
              { type: 'flag', key: 'alInFeSO4', equals: true },
              { type: 'flag', key: 'alInCuSO4', equals: true },
              { type: 'flag', key: 'alInAlSO4', equals: true },
            ],
          },
          instruction:
            '✓ All four tubes (A–D) have been tested with cleaned Aluminium. Review the Observation / What to Observe guide below, then click Continue to prepare fresh solutions for Zinc.',
        },
      ],
      requiredActions: ['test-al-znso4', 'test-al-feso4', 'test-al-cuso4', 'test-al-also4'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-zinc',
      label: '4. Refresh Solutions & Test Zinc (Zn)',
      instruction:
        'Prevent cross-contamination: click "Rinse All Four Test Tubes" above the stand to empty and rinse A–D, pour fresh ZnSO₄→A, FeSO₄→B, CuSO₄→C, Al₂(SO₄)₃→D, then test Zinc (Zn) in all four tubes.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'znInZnSO4', equals: true },
              { type: 'flag', key: 'znInFeSO4', equals: true },
              { type: 'flag', key: 'znInCuSO4', equals: true },
              { type: 'flag', key: 'znInAlSO4', equals: true },
            ],
          },
          instruction:
            '✓ All four tubes (A–D) have been tested with Zinc. Review the Observation / What to Observe guide below carefully, then click Continue to prepare fresh solutions for Iron.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'actionCompleted', actionId: 'refill-a-r2' },
              { type: 'actionCompleted', actionId: 'refill-b-r2' },
              { type: 'actionCompleted', actionId: 'refill-c-r2' },
              { type: 'actionCompleted', actionId: 'refill-d-r2' },
            ],
          },
          instruction:
            'Fresh salt solutions are ready in A–D. Drop the Zinc strip (Zn) into Tubes A, B, C, and D sequentially.',
        },
        {
          condition: { type: 'flag', key: 'round2Rinsed', equals: true },
          instruction:
            'All four tubes are rinsed and clean! Pour fresh ZnSO₄→A, FeSO₄→B, CuSO₄→C, and Al₂(SO₄)₃→D before testing Zinc.',
        },
      ],
      requiredActions: [
        'rinse-all-r2',
        'refill-a-r2',
        'refill-b-r2',
        'refill-c-r2',
        'refill-d-r2',
        'test-zn-znso4',
        'test-zn-feso4',
        'test-zn-cuso4',
        'test-zn-also4',
      ],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-iron',
      label: '5. Refresh Solutions & Test Iron (Fe)',
      instruction:
        'Click "Rinse All Four Test Tubes" above the stand to flush out previous residues, pour fresh ZnSO₄→A, FeSO₄→B, CuSO₄→C, Al₂(SO₄)₃→D, then test Iron (Fe) in all four tubes.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'feInZnSO4', equals: true },
              { type: 'flag', key: 'feInFeSO4', equals: true },
              { type: 'flag', key: 'feInCuSO4', equals: true },
              { type: 'flag', key: 'feInAlSO4', equals: true },
            ],
          },
          instruction:
            '✓ All four tubes (A–D) have been tested with Iron. Review the Observation / What to Observe guide below carefully, then click Continue to prepare fresh solutions for Copper.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'actionCompleted', actionId: 'refill-a-r3' },
              { type: 'actionCompleted', actionId: 'refill-b-r3' },
              { type: 'actionCompleted', actionId: 'refill-c-r3' },
              { type: 'actionCompleted', actionId: 'refill-d-r3' },
            ],
          },
          instruction:
            'Fresh salt solutions are ready in A–D. Drop the Iron strip (Fe) into Tubes A, B, C, and D sequentially.',
        },
        {
          condition: { type: 'flag', key: 'round3Rinsed', equals: true },
          instruction:
            'All four tubes are rinsed and clean! Pour fresh ZnSO₄→A, FeSO₄→B, CuSO₄→C, and Al₂(SO₄)₃→D before testing Iron.',
        },
      ],
      requiredActions: [
        'rinse-all-r3',
        'refill-a-r3',
        'refill-b-r3',
        'refill-c-r3',
        'refill-d-r3',
        'test-fe-znso4',
        'test-fe-feso4',
        'test-fe-cuso4',
        'test-fe-also4',
      ],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-copper',
      label: '6. Refresh Solutions & Test Copper (Cu)',
      instruction:
        'Click "Rinse All Four Test Tubes" above the stand to clear Tubes A–D, pour fresh ZnSO₄→A, FeSO₄→B, CuSO₄→C, Al₂(SO₄)₃→D, then test Copper (Cu) in all four tubes sequentially.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'cuInZnSO4', equals: true },
              { type: 'flag', key: 'cuInFeSO4', equals: true },
              { type: 'flag', key: 'cuInCuSO4', equals: true },
              { type: 'flag', key: 'cuInAlSO4', equals: true },
            ],
          },
          instruction:
            '✓ All four tubes (A–D) have been tested with Copper. Review the Observation / What to Observe guide below, then click Proceed to Calculation to deduce the reactivity series.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'actionCompleted', actionId: 'refill-a-r4' },
              { type: 'actionCompleted', actionId: 'refill-b-r4' },
              { type: 'actionCompleted', actionId: 'refill-c-r4' },
              { type: 'actionCompleted', actionId: 'refill-d-r4' },
            ],
          },
          instruction:
            'Fresh salt solutions are ready in A–D. Drop Copper (Cu) into Tubes A, B, C, and D sequentially.',
        },
        {
          condition: { type: 'flag', key: 'round4Rinsed', equals: true },
          instruction:
            'All four tubes are rinsed and clean! Pour fresh ZnSO₄→A, FeSO₄→B, CuSO₄→C, and Al₂(SO₄)₃→D before testing Copper.',
        },
      ],
      requiredActions: [
        'rinse-all-r4',
        'refill-a-r4',
        'refill-b-r4',
        'refill-c-r4',
        'refill-d-r4',
        'test-cu-znso4',
        'test-cu-feso4',
        'test-cu-cuso4',
        'test-cu-also4',
      ],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: '7. Observation Analysis & Assessment',
      instruction:
        'Review your recorded observations, then answer the assessment and viva voce questions to determine the decreasing order of metal reactivity (Al > Zn > Fe > Cu).',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: '8. Lab Evaluation & Score',
      instruction: 'Review your laboratory score, reactivity conclusion, and generated practical report.',
      requiredActions: [],
      type: 'results',
    },
  ],

  // ── Interactions ──
  interactions: [
    // Step 1: Place Preparation Dish & Four Clean Tubes into Single Stand
    {
      id: 'act-place-prep-dish',
      trigger: { type: 'drop', source: 'prep-dish', target: 'prep-tray-zone' },
      guard: { condition: { type: 'flag', key: 'prepDishPlaced', equals: true }, message: 'Metal Preparation Dish is already placed.' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'prep-dish', zoneId: 'prep-tray-zone' },
        { type: 'setFlag', key: 'prepDishPlaced', value: true },
      ],
      completesAction: 'place-prep-dish',
    },
    {
      id: 'act-place-tube-a',
      trigger: { type: 'drop', source: 'tube-a', target: 'stand-slot-1' },
      guard: { condition: { type: 'flag', key: 'tubeAPlaced', equals: true }, message: 'Test Tube A is already placed in Slot 1.' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-a', zoneId: 'stand-slot-1' },
        { type: 'setFlag', key: 'tubeAPlaced', value: true },
      ],
      completesAction: 'place-tube-a',
    },
    {
      id: 'act-place-tube-b',
      trigger: { type: 'drop', source: 'tube-b', target: 'stand-slot-2' },
      guard: { condition: { type: 'flag', key: 'tubeBPlaced', equals: true }, message: 'Test Tube B is already placed in Slot 2.' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-b', zoneId: 'stand-slot-2' },
        { type: 'setFlag', key: 'tubeBPlaced', value: true },
      ],
      completesAction: 'place-tube-b',
    },
    {
      id: 'act-place-tube-c',
      trigger: { type: 'drop', source: 'tube-c', target: 'stand-slot-3' },
      guard: { condition: { type: 'flag', key: 'tubeCPlaced', equals: true }, message: 'Test Tube C is already placed in Slot 3.' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-c', zoneId: 'stand-slot-3' },
        { type: 'setFlag', key: 'tubeCPlaced', value: true },
      ],
      completesAction: 'place-tube-c',
    },
    {
      id: 'act-place-tube-d',
      trigger: { type: 'drop', source: 'tube-d', target: 'stand-slot-4' },
      guard: { condition: { type: 'flag', key: 'tubeDPlaced', equals: true }, message: 'Test Tube D is already placed in Slot 4.' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-d', zoneId: 'stand-slot-4' },
        { type: 'setFlag', key: 'tubeDPlaced', value: true },
      ],
      completesAction: 'place-tube-d',
    },

    // Step 1: Initial Fill of Tubes A–D (for Round 1: Aluminium)
    {
      id: 'act-fill-a-r1',
      trigger: { type: 'drop', source: 'bottle-znso4', target: 'tube-a-mouth' },
      conditions: [
        isStepActive('prepare-tubes', 'clean-metals'),
        { type: 'flag', key: 'tubeAPlaced', equals: true },
      ],
      blockMessage: 'Place Test Tube A in Slot 1 before adding ZnSO₄(aq).',
      guard: { condition: { type: 'flag', key: 'tubeAHasSolution', equals: true }, message: 'Tube A already contains ZnSO₄(aq).' },
      effects: [
        { type: 'setFlag', key: 'tubeAHasSolution', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'label', value: 'Tube A: ZnSO₄(aq) (Colourless)' },
      ],
      completesAction: 'fill-a-r1',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringAR1' },
    },
    {
      id: 'act-fill-b-r1',
      trigger: { type: 'drop', source: 'bottle-feso4', target: 'tube-b-mouth' },
      conditions: [
        isStepActive('prepare-tubes', 'clean-metals'),
        { type: 'flag', key: 'tubeBPlaced', equals: true },
      ],
      blockMessage: 'Place Test Tube B in Slot 2 before adding FeSO₄(aq).',
      guard: { condition: { type: 'flag', key: 'tubeBHasSolution', equals: true }, message: 'Tube B already contains FeSO₄(aq).' },
      effects: [
        { type: 'setFlag', key: 'tubeBHasSolution', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'liquidColor', value: 'rgba(134, 239, 172, 0.78)' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'label', value: 'Tube B: FeSO₄(aq) (Pale Green)' },
      ],
      completesAction: 'fill-b-r1',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringBR1' },
    },
    {
      id: 'act-fill-c-r1',
      trigger: { type: 'drop', source: 'bottle-cuso4', target: 'tube-c-mouth' },
      conditions: [
        isStepActive('prepare-tubes', 'clean-metals'),
        { type: 'flag', key: 'tubeCPlaced', equals: true },
      ],
      blockMessage: 'Place Test Tube C in Slot 3 before adding CuSO₄(aq).',
      guard: { condition: { type: 'flag', key: 'tubeCHasSolution', equals: true }, message: 'Tube C already contains CuSO₄(aq).' },
      effects: [
        { type: 'setFlag', key: 'tubeCHasSolution', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'liquidColor', value: 'rgba(37, 99, 235, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'label', value: 'Tube C: CuSO₄(aq) (Blue)' },
      ],
      completesAction: 'fill-c-r1',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringCR1' },
    },
    {
      id: 'act-fill-d-r1',
      trigger: { type: 'drop', source: 'bottle-also4', target: 'tube-d-mouth' },
      conditions: [
        isStepActive('prepare-tubes', 'clean-metals'),
        { type: 'flag', key: 'tubeDPlaced', equals: true },
      ],
      blockMessage: 'Place Test Tube D in Slot 4 before adding Al₂(SO₄)₃(aq).',
      guard: { condition: { type: 'flag', key: 'tubeDHasSolution', equals: true }, message: 'Tube D already contains Al₂(SO₄)₃(aq).' },
      effects: [
        { type: 'setFlag', key: 'tubeDHasSolution', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'label', value: 'Tube D: Al₂(SO₄)₃(aq) (Colourless)' },
      ],
      completesAction: 'fill-d-r1',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringDR1' },
    },

    // Step 2: Inspect & Sand Clean All Four Metal Strips
    {
      id: 'act-inspect-al-strip',
      trigger: { type: 'drop', source: 'reagent-al', target: 'prep-surface-mouth' },
      conditions: [isStepActive('clean-metals', 'test-aluminium')],
      blockMessage: 'Advance to Step 2 after preparing Tubes A–D before cleaning metal strips.',
      guard: { condition: { type: 'flag', key: 'alInspected', equals: true }, message: 'Aluminium strip is already inspected on the Preparation Dish.' },
      effects: [
        { type: 'setFlag', key: 'alInspected', value: true },
        {
          type: 'setApparatusProp',
          apparatusId: 'prep-dish',
          prop: 'label',
          value: 'Al shows dull Al₂O₃ passivation film — sand all 4 strips',
        },
      ],
      completesAction: 'inspect-al-strip',
    },
    {
      id: 'act-inspect-zn-strip',
      trigger: { type: 'drop', source: 'reagent-zn', target: 'prep-surface-mouth' },
      conditions: [isStepActive('clean-metals', 'test-aluminium')],
      blockMessage: 'Advance to Step 2 after preparing Tubes A–D before cleaning metal strips.',
      guard: { condition: { type: 'flag', key: 'znInspected', equals: true }, message: 'Zinc strip is already inspected on the Preparation Dish.' },
      effects: [
        { type: 'setFlag', key: 'znInspected', value: true },
        { type: 'setApparatusProp', apparatusId: 'prep-dish', prop: 'label', value: 'Zinc strip inspected on Preparation Dish' },
      ],
      completesAction: 'inspect-zn-strip',
    },
    {
      id: 'act-inspect-fe-strip',
      trigger: { type: 'drop', source: 'reagent-fe', target: 'prep-surface-mouth' },
      conditions: [isStepActive('clean-metals', 'test-aluminium')],
      blockMessage: 'Advance to Step 2 after preparing Tubes A–D before cleaning metal strips.',
      guard: { condition: { type: 'flag', key: 'feInspected', equals: true }, message: 'Iron strip is already inspected on the Preparation Dish.' },
      effects: [
        { type: 'setFlag', key: 'feInspected', value: true },
        { type: 'setApparatusProp', apparatusId: 'prep-dish', prop: 'label', value: 'Iron strip inspected on Preparation Dish' },
      ],
      completesAction: 'inspect-fe-strip',
    },
    {
      id: 'act-inspect-cu-strip',
      trigger: { type: 'drop', source: 'reagent-cu', target: 'prep-surface-mouth' },
      conditions: [isStepActive('clean-metals', 'test-aluminium')],
      blockMessage: 'Advance to Step 2 after preparing Tubes A–D before cleaning metal strips.',
      guard: { condition: { type: 'flag', key: 'cuInspected', equals: true }, message: 'Copper strip is already inspected on the Preparation Dish.' },
      effects: [
        { type: 'setFlag', key: 'cuInspected', value: true },
        { type: 'setApparatusProp', apparatusId: 'prep-dish', prop: 'label', value: 'Copper strip inspected on Preparation Dish' },
      ],
      completesAction: 'inspect-cu-strip',
    },
    {
      id: 'act-clean-metals-sandpaper',
      trigger: { type: 'drop', source: 'sandpaper', target: 'prep-surface-mouth' },
      conditions: [
        isStepActive('clean-metals', 'test-aluminium'),
        { type: 'flag', key: 'alInspected', equals: true },
        { type: 'flag', key: 'znInspected', equals: true },
        { type: 'flag', key: 'feInspected', equals: true },
        { type: 'flag', key: 'cuInspected', equals: true },
      ],
      blockMessage: 'Place all four metal strips (Al, Zn, Fe, Cu) onto the Preparation Dish before rubbing with Abrasive Sandpaper.',
      guard: { condition: { type: 'flag', key: 'metalsCleaned', equals: true }, message: 'All four metal strips are already cleaned with sandpaper.' },
      effects: [
        { type: 'setFlag', key: 'alCleaned', value: true },
        { type: 'setFlag', key: 'metalsCleaned', value: true },
        {
          type: 'setApparatusProp',
          apparatusId: 'prep-dish',
          prop: 'label',
          value: 'Al, Zn, Fe, Cu Polished (Al₂O₃ Film Removed)',
        },
        { type: 'setApparatusProp', apparatusId: 'reagent-al', prop: 'oxidized', value: false },
        { type: 'setApparatusProp', apparatusId: 'reagent-al', prop: 'label', value: 'Al Strip (Cleaned)' },
        { type: 'setApparatusProp', apparatusId: 'reagent-zn', prop: 'label', value: 'Zn Strip (Cleaned)' },
        { type: 'setApparatusProp', apparatusId: 'reagent-fe', prop: 'label', value: 'Fe Strip (Cleaned)' },
        { type: 'setApparatusProp', apparatusId: 'reagent-cu', prop: 'label', value: 'Cu Strip (Cleaned)' },
      ],
      completesAction: 'clean-metals-sandpaper',
      animation: { type: 'mix', durationMs: 1400, animatingFlag: 'isCleaningMetals', effectsAfterAnimation: true },
    },

    // ────────────────────────────────────────────────────────────────
    // Step 3: Test Cleaned Aluminium (Al) in Tubes A–D Sequentially
    // ────────────────────────────────────────────────────────────────
    {
      id: 'act-al-znso4',
      trigger: { type: 'drop', source: 'reagent-al', target: 'tube-a-mouth' },
      conditions: [
        isStepActive('test-aluminium', 'test-zinc'),
        { type: 'flag', key: 'alCleaned', equals: true },
        { type: 'flag', key: 'tubeAHasSolution', equals: true },
        { type: 'flag', key: 'tubeAUsed', equals: false },
      ],
      blockMessage: 'Clean all metal strips first, then ensure fresh ZnSO₄(aq) is in Tube A.',
      guard: { condition: { type: 'flag', key: 'alInZnSO4', equals: true }, message: 'Aluminium has already been tested in Tube A (ZnSO₄).' },
      effects: [
        { type: 'setFlag', key: 'alInZnSO4', value: true },
        { type: 'setFlag', key: 'tubeAUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.72)' },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'immersedMetal', value: 'al' },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'depositMetal', value: 'zn' },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-a',
          prop: 'label',
          value: 'Al + ZnSO₄(aq): Expected Displacement (Slow if Al₂O₃ reforms)',
        },
      ],
      completesAction: 'test-al-znso4',
      animation: { type: 'color-change', durationMs: 1400, animatingFlag: 'isTestingAlA', effectsAfterAnimation: true },
    },
    {
      id: 'act-al-feso4',
      trigger: { type: 'drop', source: 'reagent-al', target: 'tube-b-mouth' },
      conditions: [
        isStepActive('test-aluminium', 'test-zinc'),
        { type: 'flag', key: 'alCleaned', equals: true },
        { type: 'flag', key: 'tubeBHasSolution', equals: true },
        { type: 'flag', key: 'tubeBUsed', equals: false },
      ],
      blockMessage: 'Clean all metal strips first, then ensure fresh FeSO₄(aq) is in Tube B.',
      guard: { condition: { type: 'flag', key: 'alInFeSO4', equals: true }, message: 'Aluminium has already been tested in Tube B (FeSO₄).' },
      effects: [
        { type: 'setFlag', key: 'alInFeSO4', value: true },
        { type: 'setFlag', key: 'tubeBUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'immersedMetal', value: 'al' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'depositMetal', value: 'fe' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'label', value: 'Al + FeSO₄(aq): Displacement (Pale Green → Colourless + Fe)' },
      ],
      completesAction: 'test-al-feso4',
      animation: { type: 'color-change', durationMs: 1400, animatingFlag: 'isTestingAlB', effectsAfterAnimation: true },
    },
    {
      id: 'act-al-cuso4',
      trigger: { type: 'drop', source: 'reagent-al', target: 'tube-c-mouth' },
      conditions: [
        isStepActive('test-aluminium', 'test-zinc'),
        { type: 'flag', key: 'alCleaned', equals: true },
        { type: 'flag', key: 'tubeCHasSolution', equals: true },
        { type: 'flag', key: 'tubeCUsed', equals: false },
      ],
      blockMessage: 'Clean all metal strips first, then ensure fresh CuSO₄(aq) is in Tube C.',
      guard: { condition: { type: 'flag', key: 'alInCuSO4', equals: true }, message: 'Aluminium has already been tested in Tube C (CuSO₄).' },
      effects: [
        { type: 'setFlag', key: 'alInCuSO4', value: true },
        { type: 'setFlag', key: 'tubeCUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'immersedMetal', value: 'al' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'depositMetal', value: 'cu' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'label', value: 'Al + CuSO₄(aq): Displacement (Blue → Colourless + Cu)' },
      ],
      completesAction: 'test-al-cuso4',
      animation: { type: 'color-change', durationMs: 1400, animatingFlag: 'isTestingAlC', effectsAfterAnimation: true },
    },
    {
      id: 'act-al-also4',
      trigger: { type: 'drop', source: 'reagent-al', target: 'tube-d-mouth' },
      conditions: [
        isStepActive('test-aluminium', 'test-zinc'),
        { type: 'flag', key: 'alCleaned', equals: true },
        { type: 'flag', key: 'tubeDHasSolution', equals: true },
        { type: 'flag', key: 'tubeDUsed', equals: false },
      ],
      blockMessage: 'Clean all metal strips first, then ensure fresh Al₂(SO₄)₃(aq) is in Tube D.',
      guard: { condition: { type: 'flag', key: 'alInAlSO4', equals: true }, message: 'Aluminium has already been tested in Tube D (Al₂(SO₄)₃).' },
      effects: [
        { type: 'setFlag', key: 'alInAlSO4', value: true },
        { type: 'setFlag', key: 'tubeDUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'immersedMetal', value: 'al' },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'depositMetal', value: null },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'label', value: 'Al + Al₂(SO₄)₃(aq): No Displacement (Same-Metal Control)' },
      ],
      completesAction: 'test-al-also4',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingAlD', effectsAfterAnimation: true },
    },

    // ────────────────────────────────────────────────────────────────
    // Step 4: Rinse, Refill Fresh Solutions, & Test Zinc (Zn) in A–D
    // ────────────────────────────────────────────────────────────────
    ...buildRoundRefreshInteractions(2, 'test-zinc', 'test-iron'),
    {
      id: 'act-zn-znso4',
      trigger: { type: 'drop', source: 'reagent-zn', target: 'tube-a-mouth' },
      conditions: [
        isStepActive('test-zinc', 'test-iron'),
        { type: 'actionCompleted', actionId: 'refill-a-r2' },
        { type: 'flag', key: 'tubeAHasSolution', equals: true },
        { type: 'flag', key: 'tubeAUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube A and pour fresh ZnSO₄(aq) before testing Zinc.',
      guard: { condition: { type: 'flag', key: 'znInZnSO4', equals: true }, message: 'Zinc has already been tested in Tube A (ZnSO₄).' },
      effects: [
        { type: 'setFlag', key: 'znInZnSO4', value: true },
        { type: 'setFlag', key: 'tubeAUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'immersedMetal', value: 'zn' },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'depositMetal', value: null },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'label', value: 'Zn + ZnSO₄(aq): No Displacement (Same-Metal Control)' },
      ],
      completesAction: 'test-zn-znso4',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingZnA', effectsAfterAnimation: true },
    },
    {
      id: 'act-zn-feso4',
      trigger: { type: 'drop', source: 'reagent-zn', target: 'tube-b-mouth' },
      conditions: [
        isStepActive('test-zinc', 'test-iron'),
        { type: 'actionCompleted', actionId: 'refill-b-r2' },
        { type: 'flag', key: 'tubeBHasSolution', equals: true },
        { type: 'flag', key: 'tubeBUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube B and pour fresh FeSO₄(aq) before testing Zinc.',
      guard: { condition: { type: 'flag', key: 'znInFeSO4', equals: true }, message: 'Zinc has already been tested in Tube B (FeSO₄).' },
      effects: [
        { type: 'setFlag', key: 'znInFeSO4', value: true },
        { type: 'setFlag', key: 'tubeBUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'immersedMetal', value: 'zn' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'depositMetal', value: 'fe' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'label', value: 'Zn + FeSO₄(aq): Displacement (Pale Green → Colourless + Fe)' },
      ],
      completesAction: 'test-zn-feso4',
      animation: { type: 'color-change', durationMs: 1400, animatingFlag: 'isTestingZnB', effectsAfterAnimation: true },
    },
    {
      id: 'act-zn-cuso4',
      trigger: { type: 'drop', source: 'reagent-zn', target: 'tube-c-mouth' },
      conditions: [
        isStepActive('test-zinc', 'test-iron'),
        { type: 'actionCompleted', actionId: 'refill-c-r2' },
        { type: 'flag', key: 'tubeCHasSolution', equals: true },
        { type: 'flag', key: 'tubeCUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube C and pour fresh CuSO₄(aq) before testing Zinc.',
      guard: { condition: { type: 'flag', key: 'znInCuSO4', equals: true }, message: 'Zinc has already been tested in Tube C (CuSO₄).' },
      effects: [
        { type: 'setFlag', key: 'znInCuSO4', value: true },
        { type: 'setFlag', key: 'tubeCUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'immersedMetal', value: 'zn' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'depositMetal', value: 'cu' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'label', value: 'Zn + CuSO₄(aq): Displacement (Blue → Colourless + Cu)' },
      ],
      completesAction: 'test-zn-cuso4',
      animation: { type: 'color-change', durationMs: 1400, animatingFlag: 'isTestingZnC', effectsAfterAnimation: true },
    },
    {
      id: 'act-zn-also4',
      trigger: { type: 'drop', source: 'reagent-zn', target: 'tube-d-mouth' },
      conditions: [
        isStepActive('test-zinc', 'test-iron'),
        { type: 'actionCompleted', actionId: 'refill-d-r2' },
        { type: 'flag', key: 'tubeDHasSolution', equals: true },
        { type: 'flag', key: 'tubeDUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube D and pour fresh Al₂(SO₄)₃(aq) before testing Zinc.',
      guard: { condition: { type: 'flag', key: 'znInAlSO4', equals: true }, message: 'Zinc has already been tested in Tube D (Al₂(SO₄)₃).' },
      effects: [
        { type: 'setFlag', key: 'znInAlSO4', value: true },
        { type: 'setFlag', key: 'tubeDUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'immersedMetal', value: 'zn' },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'depositMetal', value: null },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'label', value: 'Zn + Al₂(SO₄)₃(aq): No Displacement (Zn < Al)' },
      ],
      completesAction: 'test-zn-also4',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingZnD', effectsAfterAnimation: true },
    },

    // ────────────────────────────────────────────────────────────────
    // Step 5: Rinse, Refill Fresh Solutions, & Test Iron (Fe) in A–D
    // ────────────────────────────────────────────────────────────────
    ...buildRoundRefreshInteractions(3, 'test-iron', 'test-copper'),
    {
      id: 'act-fe-znso4',
      trigger: { type: 'drop', source: 'reagent-fe', target: 'tube-a-mouth' },
      conditions: [
        isStepActive('test-iron', 'test-copper'),
        { type: 'actionCompleted', actionId: 'refill-a-r3' },
        { type: 'flag', key: 'tubeAHasSolution', equals: true },
        { type: 'flag', key: 'tubeAUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube A and pour fresh ZnSO₄(aq) before testing Iron.',
      guard: { condition: { type: 'flag', key: 'feInZnSO4', equals: true }, message: 'Iron has already been tested in Tube A (ZnSO₄).' },
      effects: [
        { type: 'setFlag', key: 'feInZnSO4', value: true },
        { type: 'setFlag', key: 'tubeAUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'immersedMetal', value: 'fe' },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'depositMetal', value: null },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'label', value: 'Fe + ZnSO₄(aq): No Displacement (Fe < Zn)' },
      ],
      completesAction: 'test-fe-znso4',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingFeA', effectsAfterAnimation: true },
    },
    {
      id: 'act-fe-feso4',
      trigger: { type: 'drop', source: 'reagent-fe', target: 'tube-b-mouth' },
      conditions: [
        isStepActive('test-iron', 'test-copper'),
        { type: 'actionCompleted', actionId: 'refill-b-r3' },
        { type: 'flag', key: 'tubeBHasSolution', equals: true },
        { type: 'flag', key: 'tubeBUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube B and pour fresh FeSO₄(aq) before testing Iron.',
      guard: { condition: { type: 'flag', key: 'feInFeSO4', equals: true }, message: 'Iron has already been tested in Tube B (FeSO₄).' },
      effects: [
        { type: 'setFlag', key: 'feInFeSO4', value: true },
        { type: 'setFlag', key: 'tubeBUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'liquidColor', value: 'rgba(134, 239, 172, 0.78)' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'immersedMetal', value: 'fe' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'depositMetal', value: null },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'label', value: 'Fe + FeSO₄(aq): No Displacement (Same-Metal Control)' },
      ],
      completesAction: 'test-fe-feso4',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingFeB', effectsAfterAnimation: true },
    },
    {
      id: 'act-fe-cuso4',
      trigger: { type: 'drop', source: 'reagent-fe', target: 'tube-c-mouth' },
      conditions: [
        isStepActive('test-iron', 'test-copper'),
        { type: 'actionCompleted', actionId: 'refill-c-r3' },
        { type: 'flag', key: 'tubeCHasSolution', equals: true },
        { type: 'flag', key: 'tubeCUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube C and pour fresh CuSO₄(aq) before testing Iron.',
      guard: { condition: { type: 'flag', key: 'feInCuSO4', equals: true }, message: 'Iron has already been tested in Tube C (CuSO₄).' },
      effects: [
        { type: 'setFlag', key: 'feInCuSO4', value: true },
        { type: 'setFlag', key: 'tubeCUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'liquidColor', value: 'rgba(134, 239, 172, 0.78)' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'immersedMetal', value: 'fe' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'depositMetal', value: 'cu' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'label', value: 'Fe + CuSO₄(aq): Displacement (Blue → Pale Green + Cu Coat)' },
      ],
      completesAction: 'test-fe-cuso4',
      animation: { type: 'color-change', durationMs: 1400, animatingFlag: 'isTestingFeC', effectsAfterAnimation: true },
    },
    {
      id: 'act-fe-also4',
      trigger: { type: 'drop', source: 'reagent-fe', target: 'tube-d-mouth' },
      conditions: [
        isStepActive('test-iron', 'test-copper'),
        { type: 'actionCompleted', actionId: 'refill-d-r3' },
        { type: 'flag', key: 'tubeDHasSolution', equals: true },
        { type: 'flag', key: 'tubeDUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube D and pour fresh Al₂(SO₄)₃(aq) before testing Iron.',
      guard: { condition: { type: 'flag', key: 'feInAlSO4', equals: true }, message: 'Iron has already been tested in Tube D (Al₂(SO₄)₃).' },
      effects: [
        { type: 'setFlag', key: 'feInAlSO4', value: true },
        { type: 'setFlag', key: 'tubeDUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'immersedMetal', value: 'fe' },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'depositMetal', value: null },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'label', value: 'Fe + Al₂(SO₄)₃(aq): No Displacement (Fe < Al)' },
      ],
      completesAction: 'test-fe-also4',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingFeD', effectsAfterAnimation: true },
    },

    // ────────────────────────────────────────────────────────────────
    // Step 6: Rinse, Refill Fresh Solutions, & Test Copper (Cu) in A–D
    // ────────────────────────────────────────────────────────────────
    ...buildRoundRefreshInteractions(4, 'test-copper', 'calculation'),
    {
      id: 'act-cu-znso4',
      trigger: { type: 'drop', source: 'reagent-cu', target: 'tube-a-mouth' },
      conditions: [
        isStepActive('test-copper', 'calculation'),
        { type: 'actionCompleted', actionId: 'refill-a-r4' },
        { type: 'flag', key: 'tubeAHasSolution', equals: true },
        { type: 'flag', key: 'tubeAUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube A and pour fresh ZnSO₄(aq) before testing Copper.',
      guard: { condition: { type: 'flag', key: 'cuInZnSO4', equals: true }, message: 'Copper has already been tested in Tube A (ZnSO₄).' },
      effects: [
        { type: 'setFlag', key: 'cuInZnSO4', value: true },
        { type: 'setFlag', key: 'tubeAUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'immersedMetal', value: 'cu' },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'depositMetal', value: null },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'label', value: 'Cu + ZnSO₄(aq): No Displacement (Cu < Zn)' },
      ],
      completesAction: 'test-cu-znso4',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingCuA', effectsAfterAnimation: true },
    },
    {
      id: 'act-cu-feso4',
      trigger: { type: 'drop', source: 'reagent-cu', target: 'tube-b-mouth' },
      conditions: [
        isStepActive('test-copper', 'calculation'),
        { type: 'actionCompleted', actionId: 'refill-b-r4' },
        { type: 'flag', key: 'tubeBHasSolution', equals: true },
        { type: 'flag', key: 'tubeBUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube B and pour fresh FeSO₄(aq) before testing Copper.',
      guard: { condition: { type: 'flag', key: 'cuInFeSO4', equals: true }, message: 'Copper has already been tested in Tube B (FeSO₄).' },
      effects: [
        { type: 'setFlag', key: 'cuInFeSO4', value: true },
        { type: 'setFlag', key: 'tubeBUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'liquidColor', value: 'rgba(134, 239, 172, 0.78)' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'immersedMetal', value: 'cu' },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'depositMetal', value: null },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'label', value: 'Cu + FeSO₄(aq): No Displacement (Cu < Fe)' },
      ],
      completesAction: 'test-cu-feso4',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingCuB', effectsAfterAnimation: true },
    },
    {
      id: 'act-cu-cuso4',
      trigger: { type: 'drop', source: 'reagent-cu', target: 'tube-c-mouth' },
      conditions: [
        isStepActive('test-copper', 'calculation'),
        { type: 'actionCompleted', actionId: 'refill-c-r4' },
        { type: 'flag', key: 'tubeCHasSolution', equals: true },
        { type: 'flag', key: 'tubeCUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube C and pour fresh CuSO₄(aq) before testing Copper.',
      guard: { condition: { type: 'flag', key: 'cuInCuSO4', equals: true }, message: 'Copper has already been tested in Tube C (CuSO₄).' },
      effects: [
        { type: 'setFlag', key: 'cuInCuSO4', value: true },
        { type: 'setFlag', key: 'tubeCUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'liquidColor', value: 'rgba(37, 99, 235, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'immersedMetal', value: 'cu' },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'depositMetal', value: null },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'label', value: 'Cu + CuSO₄(aq): No Displacement (Same-Metal Control)' },
      ],
      completesAction: 'test-cu-cuso4',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingCuC', effectsAfterAnimation: true },
    },
    {
      id: 'act-cu-also4',
      trigger: { type: 'drop', source: 'reagent-cu', target: 'tube-d-mouth' },
      conditions: [
        isStepActive('test-copper', 'calculation'),
        { type: 'actionCompleted', actionId: 'refill-d-r4' },
        { type: 'flag', key: 'tubeDHasSolution', equals: true },
        { type: 'flag', key: 'tubeDUsed', equals: false },
      ],
      blockMessage: 'Rinse Tube D and pour fresh Al₂(SO₄)₃(aq) before testing Copper.',
      guard: { condition: { type: 'flag', key: 'cuInAlSO4', equals: true }, message: 'Copper has already been tested in Tube D (Al₂(SO₄)₃).' },
      effects: [
        { type: 'setFlag', key: 'cuInAlSO4', value: true },
        { type: 'setFlag', key: 'tubeDUsed', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'immersedMetal', value: 'cu' },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'depositMetal', value: null },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'label', value: 'Cu + Al₂(SO₄)₃(aq): No Displacement (Cu < Al)' },
      ],
      completesAction: 'test-cu-also4',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingCuD', effectsAfterAnimation: true },
    },
  ],

  // ── Chemistry ──
  chemistry: {
    reaction:
      '2Al(s) + 3ZnSO₄(aq) → Al₂(SO₄)₃(aq) + 3Zn(s)↓; Zn(s) + FeSO₄(aq) → ZnSO₄(aq) + Fe(s)↓; Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓; Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)↓',
    reactionType: 'Single Metal Displacement & Sequential 4-Tube Comparison (Al > Zn > Fe > Cu)',
    constants: {},
  },

  // ── Calculation / 4×4 Observation Matrix & Assessment ──
  calculation: {
    title: 'Reactivity Analysis & Conceptual Assessment',
    recordedValuesTitle: 'SUMMARY OF BENCH OBSERVATIONS',
    sectionTitle: 'DEDUCTION & CONCEPTUAL ASSESSMENT',
    instruction:
      'Review the summary of bench observations below, then answer all assessment and viva voce questions to determine the decreasing order of metal reactivity (Al > Zn > Fe > Cu).',
    recordedValues: [
      {
        label: 'Aluminium (Al, Sanded) | [ZnSO₄ | FeSO₄ | CuSO₄ | Al₂(SO₄)₃]',
        value: 'Displacement (slow if oxide reforms) | Displacement | Displacement | No displacement',
      },
      {
        label: 'Zinc (Zn) | [ZnSO₄ | FeSO₄ | CuSO₄ | Al₂(SO₄)₃]',
        value: 'No displacement | Displacement | Displacement | No displacement',
      },
      {
        label: 'Iron (Fe) | [ZnSO₄ | FeSO₄ | CuSO₄ | Al₂(SO₄)₃]',
        value: 'No displacement | No displacement | Displacement | No displacement',
      },
      {
        label: 'Copper (Cu) | [ZnSO₄ | FeSO₄ | CuSO₄ | Al₂(SO₄)₃]',
        value: 'No displacement | No displacement | No displacement | No displacement',
      },
      {
        label: 'Control & Passivation Precaution',
        value: '4 same-metal pairs = No displacement; Al₂O₃ cleaning aids reactivity but oxide can reform',
      },
    ],
    observationMatrix: [
      // Row 1: Aluminium (Al)
      {
        reactionNo: 'Al-A',
        chemicalsUsed: 'Aluminium (Al) + ZnSO₄(aq) [Tube A]',
        initialAppearance: 'Colourless ZnSO₄ solution + sanded Al strip',
        experimentalObservation:
          'Idealized displacement: dark-grey Zn deposits on Al (note: rapid Al₂O₃ oxide reformation can slow or hinder visible change in real aqueous labs)',
        finalAppearance: 'Colourless Al₂(SO₄)₃(aq) + dark-grey Zn(s) (when unpassivated)',
        equation: '2Al(s) + 3ZnSO₄(aq) → Al₂(SO₄)₃(aq) + 3Zn(s)↓',
        inference: 'Al is more reactive than Zn; thermodynamically displaces Zn²⁺',
        classification: 'Displacement (Expected: Al > Zn)',
      },
      {
        reactionNo: 'Al-B',
        chemicalsUsed: 'Aluminium (Al) + FeSO₄(aq) [Tube B]',
        initialAppearance: 'Pale-green FeSO₄ solution + sanded Al strip',
        experimentalObservation: 'Pale green fades toward colourless; dark-grey Fe deposits on Al (no gas evolved)',
        finalAppearance: 'Colourless Al₂(SO₄)₃(aq) + grey Fe(s) deposit',
        equation: '2Al(s) + 3FeSO₄(aq) → Al₂(SO₄)₃(aq) + 3Fe(s)↓',
        inference: 'Al is more reactive than Fe and displaces Fe²⁺',
        classification: 'Displacement (Al > Fe)',
      },
      {
        reactionNo: 'Al-C',
        chemicalsUsed: 'Aluminium (Al) + CuSO₄(aq) [Tube C]',
        initialAppearance: 'Blue CuSO₄ solution + sanded Al strip',
        experimentalObservation: 'Blue colour fades to colourless; reddish-brown Cu deposits on Al strip',
        finalAppearance: 'Colourless Al₂(SO₄)₃(aq) + reddish-brown Cu(s)',
        equation: '2Al(s) + 3CuSO₄(aq) → Al₂(SO₄)₃(aq) + 3Cu(s)↓',
        inference: 'Al is more reactive than Cu and displaces Cu²⁺',
        classification: 'Displacement (Al > Cu)',
      },
      {
        reactionNo: 'Al-D',
        chemicalsUsed: 'Aluminium (Al) + Al₂(SO₄)₃(aq) [Tube D]',
        initialAppearance: 'Colourless Al₂(SO₄)₃ solution + sanded Al strip',
        experimentalObservation: 'No colour change and no metallic deposit (same-metal ion)',
        finalAppearance: 'Colourless Al₂(SO₄)₃(aq) + unchanged Al strip',
        equation: 'No reaction',
        inference: 'Control test: a metal cannot displace itself from its own salt',
        classification: 'No Displacement (Same-Metal Control)',
      },

      // Row 2: Zinc (Zn)
      {
        reactionNo: 'Zn-A',
        chemicalsUsed: 'Zinc (Zn) + ZnSO₄(aq) [Tube A]',
        initialAppearance: 'Colourless ZnSO₄ solution + cleaned Zn strip',
        experimentalObservation: 'No visible change or deposit (same-metal ion)',
        finalAppearance: 'Colourless ZnSO₄(aq) + unchanged Zn strip',
        equation: 'No reaction',
        inference: 'Control test: Zn cannot displace Zn²⁺ from its own salt',
        classification: 'No Displacement (Same-Metal Control)',
      },
      {
        reactionNo: 'Zn-B',
        chemicalsUsed: 'Zinc (Zn) + FeSO₄(aq) [Tube B]',
        initialAppearance: 'Pale-green FeSO₄ solution + cleaned Zn strip',
        experimentalObservation: 'Pale green fades to colourless; dark-grey iron deposits on Zn (no bubbles)',
        finalAppearance: 'Colourless ZnSO₄(aq) + grey Fe(s) deposit',
        equation: 'Zn(s) + FeSO₄(aq) → ZnSO₄(aq) + Fe(s)↓',
        inference: 'Zn is more reactive than Fe and displaces Fe²⁺',
        classification: 'Displacement (Zn > Fe)',
      },
      {
        reactionNo: 'Zn-C',
        chemicalsUsed: 'Zinc (Zn) + CuSO₄(aq) [Tube C]',
        initialAppearance: 'Blue CuSO₄ solution + cleaned Zn strip',
        experimentalObservation: 'Blue colour fades completely; reddish-brown Cu deposits on Zn',
        finalAppearance: 'Colourless ZnSO₄(aq) + reddish-brown Cu(s)',
        equation: 'Zn(s) + CuSO₄(aq) → ZnSO₄(aq) + Cu(s)↓',
        inference: 'Zn is more reactive than Cu and displaces Cu²⁺',
        classification: 'Displacement (Zn > Cu)',
      },
      {
        reactionNo: 'Zn-D',
        chemicalsUsed: 'Zinc (Zn) + Al₂(SO₄)₃(aq) [Tube D]',
        initialAppearance: 'Colourless Al₂(SO₄)₃ solution + cleaned Zn strip',
        experimentalObservation: 'No visible reaction or metallic deposit',
        finalAppearance: 'Colourless Al₂(SO₄)₃(aq) + unchanged Zn strip',
        equation: 'No reaction',
        inference: 'Zn is less reactive than Al and cannot displace Al³⁺',
        classification: 'No Displacement (Zn < Al)',
      },

      // Row 3: Iron (Fe)
      {
        reactionNo: 'Fe-A',
        chemicalsUsed: 'Iron (Fe) + ZnSO₄(aq) [Tube A]',
        initialAppearance: 'Colourless ZnSO₄ solution + clean grey Fe strip/nail',
        experimentalObservation: 'No deposit on iron nail; solution stays colourless',
        finalAppearance: 'Colourless ZnSO₄(aq) + unchanged Fe strip/nail',
        equation: 'No reaction',
        inference: 'Fe is less reactive than Zn and cannot displace Zn²⁺',
        classification: 'No Displacement (Fe < Zn)',
      },
      {
        reactionNo: 'Fe-B',
        chemicalsUsed: 'Iron (Fe) + FeSO₄(aq) [Tube B]',
        initialAppearance: 'Pale-green FeSO₄ solution + clean Fe strip/nail',
        experimentalObservation: 'No colour change or surface deposit (same-metal ion)',
        finalAppearance: 'Pale-green FeSO₄(aq) + unchanged Fe strip/nail',
        equation: 'No reaction',
        inference: 'Control test: Fe cannot displace Fe²⁺ from its own salt',
        classification: 'No Displacement (Same-Metal Control)',
      },
      {
        reactionNo: 'Fe-C',
        chemicalsUsed: 'Iron (Fe) + CuSO₄(aq) [Tube C]',
        initialAppearance: 'Blue CuSO₄ solution + clean grey Fe nail',
        experimentalObservation: 'Blue solution turns pale green; reddish-brown Cu coats the iron nail',
        finalAppearance: 'Pale-green FeSO₄(aq) + copper-coated nail',
        equation: 'Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓',
        inference: 'Fe is more reactive than Cu and displaces Cu²⁺',
        classification: 'Displacement (Fe > Cu)',
      },
      {
        reactionNo: 'Fe-D',
        chemicalsUsed: 'Iron (Fe) + Al₂(SO₄)₃(aq) [Tube D]',
        initialAppearance: 'Colourless Al₂(SO₄)₃ solution + clean Fe nail',
        experimentalObservation: 'No deposit on iron nail; solution remains colourless',
        finalAppearance: 'Colourless Al₂(SO₄)₃(aq) + unchanged Fe nail',
        equation: 'No reaction',
        inference: 'Fe is less reactive than Al and cannot displace Al³⁺',
        classification: 'No Displacement (Fe < Al)',
      },

      // Row 4: Copper (Cu)
      {
        reactionNo: 'Cu-A',
        chemicalsUsed: 'Copper (Cu) + ZnSO₄(aq) [Tube A]',
        initialAppearance: 'Colourless ZnSO₄ solution + reddish-brown Cu',
        experimentalObservation: 'No visible deposit or solution change',
        finalAppearance: 'Colourless ZnSO₄(aq) + unchanged Cu',
        equation: 'No reaction',
        inference: 'Cu is less reactive than Zn and cannot displace Zn²⁺',
        classification: 'No Displacement (Cu < Zn)',
      },
      {
        reactionNo: 'Cu-B',
        chemicalsUsed: 'Copper (Cu) + FeSO₄(aq) [Tube B]',
        initialAppearance: 'Pale-green FeSO₄ solution + reddish-brown Cu',
        experimentalObservation: 'Pale-green colour remains unchanged; Cu stays bright',
        finalAppearance: 'Pale-green FeSO₄(aq) + unchanged Cu',
        equation: 'No reaction',
        inference: 'Cu is less reactive than Fe and cannot displace Fe²⁺',
        classification: 'No Displacement (Cu < Fe)',
      },
      {
        reactionNo: 'Cu-C',
        chemicalsUsed: 'Copper (Cu) + CuSO₄(aq) [Tube C]',
        initialAppearance: 'Blue CuSO₄ solution + reddish-brown Cu',
        experimentalObservation: 'No colour change or new deposit (same-metal ion)',
        finalAppearance: 'Blue CuSO₄(aq) + unchanged Cu',
        equation: 'No reaction',
        inference: 'Control test: Cu cannot displace Cu²⁺ from its own salt',
        classification: 'No Displacement (Same-Metal Control)',
      },
      {
        reactionNo: 'Cu-D',
        chemicalsUsed: 'Copper (Cu) + Al₂(SO₄)₃(aq) [Tube D]',
        initialAppearance: 'Colourless Al₂(SO₄)₃ solution + reddish-brown Cu',
        experimentalObservation: 'Solution stays colourless; no reaction observed',
        finalAppearance: 'Colourless Al₂(SO₄)₃(aq) + unchanged Cu',
        equation: 'No reaction',
        inference: 'Cu is less reactive than Al and cannot displace Al³⁺',
        classification: 'No Displacement (Cu < Al)',
      },
    ],
    fields: [
      {
        id: 'calc_displace_copper',
        label: '1. In Tube C (blue CuSO₄(aq)), which metals displaced Copper across the four sequential tests?',
        unit: '',
        expectedValue: 3,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Only Iron (Fe)',
          'Zinc (Zn) and Iron (Fe) only',
          'Aluminium (Al), Zinc (Zn), and Iron (Fe)',
          'All four metals including Copper (Cu)',
        ],
        explanation:
          'Al, Zn, and Fe all displaced Cu²⁺ from CuSO₄(aq) in Tube C (Cu + CuSO₄ was the same-metal control showing No displacement).',
        incorrectExplanation:
          'Check Column C across all four rows: Al, Zn, and Fe caused displacement, whereas Cu in CuSO₄ showed No displacement.',
      },
      {
        id: 'calc_zn_feso4',
        label: '2. What observation was recorded when Zinc (Zn) was placed in pale-green FeSO₄(aq) (Tube B)?',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'No displacement — solution stayed pale green',
          'Displacement — pale-green colour faded to colourless (ZnSO₄) with grey Fe deposit',
          'Blue colour appeared with reddish-brown Cu deposit',
          'Brisk gas evolution immediately emptied the tube',
        ],
        explanation:
          'Zn(s) + FeSO₄(aq) → ZnSO₄(aq) + Fe(s)↓: Zinc displaced Iron from pale-green FeSO₄, leaving colourless ZnSO₄(aq) and grey Fe(s).',
        incorrectExplanation:
          'Review Tube B for Zinc: Zn is above Fe in the reactivity series, so pale-green FeSO₄ fades as ZnSO₄(aq) and grey Fe(s) form.',
      },
      {
        id: 'calc_fe_znso4',
        label: '3. What occurred when Iron (Fe) was placed in freshly prepared ZnSO₄(aq) (Tube A)?',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Displacement — iron deposited zinc onto the strip',
          'No displacement — iron is less reactive than zinc and cannot displace Zn²⁺',
          'Solution turned pale blue immediately',
          'A white precipitate of FeSO₄ formed',
        ],
        explanation:
          'Because Fe < Zn, Iron cannot reduce Zn²⁺ ions; Tube A remains colourless with an unchanged iron nail.',
        incorrectExplanation:
          'Compare Zn + FeSO₄ (displacement) with Fe + ZnSO₄ (Tube A): reverse displacement never occurs, so No displacement is observed.',
      },
      {
        id: 'calc_passivation_controls',
        label: '4. Which statement accurately describes Aluminium oxide passivation and fresh-solution rinsing?',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Sanding removes Al₂O₃ once forever, and spent salt solutions can be reused indefinitely',
          'Sanding removes Al₂O₃ so Al can react, though oxide can reform slowly; tubes must be rinsed and refilled with fresh solutions before the next metal',
          'Same-metal combinations always produce rapid displacement reactions',
          'Copper displaces iron slowly if solutions are reused',
        ],
        explanation:
          'Sanding cleans away surface Al₂O₃ (though partial oxide reformation in water can hinder fast visible reaction), and rinsing + refilling Tubes A–D prevents cross-contamination between metals.',
        incorrectExplanation:
          'Both surface preparation (with realistic oxide reformation limits) and fresh-solution replacement between metals are required for valid displacement tests.',
      },
      {
        id: 'calc_reactivity_order',
        label: '5. Deduce the correct decreasing reactivity order from all 16 observations (4×4 matrix):',
        unit: '',
        expectedValue: 3,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Cu > Fe > Zn > Al',
          'Zn > Al > Fe > Cu',
          'Al > Zn > Fe > Cu',
          'Al > Fe > Zn > Cu',
        ],
        explanation:
          'Across the 12 different-metal tests, idealized displacement count decreases as Al (3: Zn, Fe, Cu) > Zn (2: Fe, Cu) > Fe (1: Cu) > Cu (0), with all 4 same-metal controls showing No displacement.',
        incorrectExplanation:
          'Count expected displacements per metal in the 4×4 table: Al (3) > Zn (2) > Fe (1) > Cu (0).',
      },
    ],
  },

  conclusion:
    'Sequential four-tube testing across ZnSO₄ (Tube A, colourless), FeSO₄ (Tube B, pale green), CuSO₄ (Tube C, blue), and Al₂(SO₄)₃ (Tube D, colourless) using fresh solutions for each metal confirms 6 expected displacement reactions, 6 different-metal no-displacement observations, and 4 same-metal no-displacement controls. Accounting for Aluminium surface passivation by Al₂O₃, the decreasing order of reactivity is established as: Al > Zn > Fe > Cu.',

  // ── Viva Voce ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: 'Why must all four test tubes (A–D) be rinsed and refilled with fresh salt solutions before testing the next metal?',
        options: [
          'To dilute the salt solutions tenfold each round',
          'To prevent cross-contamination from metal ions and displaced deposits left by the previous reaction',
          'To turn colourless ZnSO₄ into pale-green FeSO₄',
          'So that same-metal controls become displacement reactions',
        ],
        correctIndex: 1,
        explanation:
          'Once a metal reacts in a tube, dissolved ions change (e.g., CuSO₄ turns into FeSO₄ or ZnSO₄); fresh solutions are mandatory for a valid subsequent test.',
      },
      {
        id: 'q2',
        question: 'Why do we polish an Aluminium strip with sandpaper, yet caution that aqueous reactions may still appear slow?',
        options: [
          'Sandpaper makes aluminium less reactive than copper',
          'Sanding removes the inert Al₂O₃ oxide layer, though thin oxide can reform in aqueous solution and hinder rapid visible change',
          'Aluminium produces hydrogen bubbles in CuSO₄ only when dusty',
          'Sandpaper coats aluminium with copper oxide',
        ],
        correctIndex: 1,
        explanation:
          'Aluminium rapidly forms a protective Al₂O₃ layer in air and water; sanding exposes fresh Al, though partial repassivation can make idealized displacement slow in practice.',
      },
      {
        id: 'q3',
        question: 'In Tube C (blue CuSO₄(aq)), what colour change occurs when an Iron nail (Fe) displaces Copper?',
        options: [
          'Blue stays unchanged',
          'Blue solution turns pale green (FeSO₄ formed) and reddish-brown copper coats the nail',
          'Blue turns colourless and vigorous effervescence starts',
          'Blue turns deep red',
        ],
        correctIndex: 1,
        explanation:
          'Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓ forms pale-green ferrous sulphate solution and reddish-brown copper.',
      },
      {
        id: 'q4',
        question: 'How many total combinations are recorded in the 4×4 matrix, and how are they classified?',
        options: [
          '12 combinations, all showing displacement',
          '16 combinations: 4 same-metal controls (No displacement), 6 expected displacements, and 6 different-metal non-displacements',
          '8 combinations with bubbles in every tube',
          '16 combinations where only Copper shows displacement',
        ],
        correctIndex: 1,
        explanation:
          'Testing 4 metals in 4 salt solutions yields 4×4 = 16 combinations: 4 same-metal controls + 6 displacements + 6 different-metal no-displacement pairs.',
      },
      {
        id: 'q5',
        question: 'Which metal showed No displacement in all four salt solutions (ZnSO₄, FeSO₄, CuSO₄, Al₂(SO₄)₃)?',
        options: ['Aluminium (Al)', 'Zinc (Zn)', 'Iron (Fe)', 'Copper (Cu)'],
        correctIndex: 3,
        explanation:
          'Copper is the least reactive of Al, Zn, Fe, and Cu and cannot displace Zn²⁺, Fe²⁺, or Al³⁺ (and Cu + CuSO₄ is a same-metal control).',
      },
    ],
  },

  // ── Scoring (Total = 100 Marks: 20 + 40 + 25 + 15) ──
  scoring: [
    {
      name: 'Four-Tube Setup, Cleaning & Initial Solutions',
      maxPoints: 20,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Metal Preparation Dish placed', points: 2, action: 'place-prep-dish' },
          { label: 'Tube A (ZnSO₄) mounted in Slot 1', points: 2, action: 'place-tube-a' },
          { label: 'Tube B (FeSO₄) mounted in Slot 2', points: 2, action: 'place-tube-b' },
          { label: 'Tube C (CuSO₄) mounted in Slot 3', points: 2, action: 'place-tube-c' },
          { label: 'Tube D (Al₂(SO₄)₃) mounted in Slot 4', points: 2, action: 'place-tube-d' },
          { label: 'Tube A filled with ZnSO₄(aq)', points: 1, action: 'fill-a-r1' },
          { label: 'Tube B filled with FeSO₄(aq)', points: 1, action: 'fill-b-r1' },
          { label: 'Tube C filled with CuSO₄(aq)', points: 1, action: 'fill-c-r1' },
          { label: 'Tube D filled with Al₂(SO₄)₃(aq)', points: 1, action: 'fill-d-r1' },
          { label: 'All four metal strips cleaned with sandpaper', points: 6, action: 'clean-metals-sandpaper' },
        ],
      },
    },
    {
      name: 'Sequential Testing & Fresh-Solution Rinsing (16 Combinations)',
      maxPoints: 40,
      evaluator: {
        type: 'multiCheck',
        checks: [
          // Round 1: Al
          { label: 'Al tested in Tube A (ZnSO₄)', points: 1, flag: 'alInZnSO4' },
          { label: 'Al tested in Tube B (FeSO₄)', points: 1, flag: 'alInFeSO4' },
          { label: 'Al tested in Tube C (CuSO₄)', points: 1, flag: 'alInCuSO4' },
          { label: 'Al tested in Tube D (Al₂(SO₄)₃ control)', points: 1, flag: 'alInAlSO4' },
          // Round 2 rinse + refill + Zn
          { label: 'All four tubes rinsed before Zinc round', points: 4, action: 'rinse-all-r2' },
          { label: 'Fresh ZnSO₄ refilled in Tube A (R2)', points: 1, action: 'refill-a-r2' },
          { label: 'Fresh FeSO₄ refilled in Tube B (R2)', points: 1, action: 'refill-b-r2' },
          { label: 'Fresh CuSO₄ refilled in Tube C (R2)', points: 1, action: 'refill-c-r2' },
          { label: 'Fresh Al₂(SO₄)₃ refilled in Tube D (R2)', points: 1, action: 'refill-d-r2' },
          { label: 'Zn tested in Tube A (ZnSO₄ control)', points: 1, flag: 'znInZnSO4' },
          { label: 'Zn tested in Tube B (FeSO₄)', points: 1, flag: 'znInFeSO4' },
          { label: 'Zn tested in Tube C (CuSO₄)', points: 1, flag: 'znInCuSO4' },
          { label: 'Zn tested in Tube D (Al₂(SO₄)₃)', points: 1, flag: 'znInAlSO4' },
          // Round 3 rinse + refill + Fe
          { label: 'All four tubes rinsed before Iron round', points: 4, action: 'rinse-all-r3' },
          { label: 'Fresh ZnSO₄ refilled in Tube A (R3)', points: 1, action: 'refill-a-r3' },
          { label: 'Fresh FeSO₄ refilled in Tube B (R3)', points: 1, action: 'refill-b-r3' },
          { label: 'Fresh CuSO₄ refilled in Tube C (R3)', points: 1, action: 'refill-c-r3' },
          { label: 'Fresh Al₂(SO₄)₃ refilled in Tube D (R3)', points: 1, action: 'refill-d-r3' },
          { label: 'Fe tested in Tube A (ZnSO₄)', points: 1, flag: 'feInZnSO4' },
          { label: 'Fe tested in Tube B (FeSO₄ control)', points: 1, flag: 'feInFeSO4' },
          { label: 'Fe tested in Tube C (CuSO₄)', points: 1, flag: 'feInCuSO4' },
          { label: 'Fe tested in Tube D (Al₂(SO₄)₃)', points: 1, flag: 'feInAlSO4' },
          // Round 4 rinse + refill + Cu
          { label: 'All four tubes rinsed before Copper round', points: 4, action: 'rinse-all-r4' },
          { label: 'Fresh ZnSO₄ refilled in Tube A (R4)', points: 1, action: 'refill-a-r4' },
          { label: 'Fresh FeSO₄ refilled in Tube B (R4)', points: 1, action: 'refill-b-r4' },
          { label: 'Fresh CuSO₄ refilled in Tube C (R4)', points: 1, action: 'refill-c-r4' },
          { label: 'Fresh Al₂(SO₄)₃ refilled in Tube D (R4)', points: 1, action: 'refill-d-r4' },
          { label: 'Cu tested in Tube A (ZnSO₄)', points: 1, flag: 'cuInZnSO4' },
          { label: 'Cu tested in Tube B (FeSO₄)', points: 1, flag: 'cuInFeSO4' },
          { label: 'Cu tested in Tube C (CuSO₄ control)', points: 1, flag: 'cuInCuSO4' },
          { label: 'Cu tested in Tube D (Al₂(SO₄)₃)', points: 1, flag: 'cuInAlSO4' },
        ],
      },
    },
    {
      name: 'Observation Matrix Analysis & Reactivity Series',
      maxPoints: 25,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Metals displacing Copper identified', points: 5, calcFieldId: 'calc_displace_copper', expectedValue: 3, tolerance: 0.1 },
          { label: 'Zn + FeSO₄ displacement identified', points: 5, calcFieldId: 'calc_zn_feso4', expectedValue: 2, tolerance: 0.1 },
          { label: 'Fe + ZnSO₄ non-displacement identified', points: 5, calcFieldId: 'calc_fe_znso4', expectedValue: 2, tolerance: 0.1 },
          { label: 'Oxide passivation & rinsing rationale verified', points: 5, calcFieldId: 'calc_passivation_controls', expectedValue: 2, tolerance: 0.1 },
          { label: 'Reactivity series deduced as Al > Zn > Fe > Cu', points: 5, calcFieldId: 'calc_reactivity_order', expectedValue: 3, tolerance: 0.1 },
        ],
      },
    },
    {
      name: 'Viva Voce Examination',
      maxPoints: 15,
      evaluator: { type: 'vivaQuiz' },
    },
  ],

  // ── Validation Rules ──
  validation: [
    // Sandpaper cleaning sequence
    {
      id: 'sandpaper-before-inspect-metals',
      trigger: 'drop:sandpaper→prep-surface-mouth',
      condition: {
        type: 'not',
        condition: {
          type: 'and',
          conditions: [
            { type: 'flag', key: 'alInspected', equals: true },
            { type: 'flag', key: 'znInspected', equals: true },
            { type: 'flag', key: 'feInspected', equals: true },
            { type: 'flag', key: 'cuInspected', equals: true },
          ],
        },
      },
      message: 'Place all four metal strips (Al, Zn, Fe, Cu) onto the Metal Preparation Dish first so their oxide/tarnish coatings can be examined before sanding.',
      blocking: true,
    },
    {
      id: 'duplicate-sandpaper',
      trigger: 'drop:sandpaper→prep-surface-mouth',
      condition: { type: 'flag', key: 'metalsCleaned', equals: true },
      message: 'All four metal strips are already polished with sandpaper (Al₂O₃ oxide film removed). Proceed to testing Aluminium.',
      blocking: true,
    },

    // Sequential step order enforcement for testing metals
    ...buildRoundOrderValidation(),

    // Prevent uncleaned Aluminium from being tested
    ...(['tube-a-mouth', 'tube-b-mouth', 'tube-c-mouth', 'tube-d-mouth'] as const).map(
      (mouth): ValidationRuleConfig => ({
        id: `al-uncleaned-${mouth}`,
        trigger: `drop:reagent-al→${mouth}`,
        condition: { type: 'flag', key: 'alCleaned', equals: false },
        message: 'Aluminium has a protective Al₂O₃ oxide layer. Clean all four metal strips on the Preparation Dish with Abrasive Sandpaper in Step 2 first!',
        blocking: true,
      })
    ),

    // Prevent dropping ANY metal into a spent/contaminated tube before rinsing & refilling
    ...(['reagent-al', 'reagent-zn', 'reagent-fe', 'reagent-cu'] as const).flatMap((metalId) =>
      (['a', 'b', 'c', 'd'] as const).map((k): ValidationRuleConfig => {
        const m = TUBE_META[k];
        return {
          id: `metal-on-used-${metalId}-${m.tubeId}`,
          trigger: `drop:${metalId}→${m.mouthId}`,
          condition: { type: 'flag', key: m.usedFlag, equals: true },
          message: `Test Tube ${m.labelLetter} still contains a spent mixture from the previous metal! Click "Rinse All Four Test Tubes" and pour fresh ${m.saltFormula} first to avoid cross-contamination.`,
          blocking: true,
        };
      })
    ),

    // Prevent dropping ANY metal into an empty tube before solution is poured
    ...(['reagent-al', 'reagent-zn', 'reagent-fe', 'reagent-cu'] as const).flatMap((metalId) =>
      (['a', 'b', 'c', 'd'] as const).map((k): ValidationRuleConfig => {
        const m = TUBE_META[k];
        return {
          id: `metal-before-sol-${metalId}-${m.tubeId}`,
          trigger: `drop:${metalId}→${m.mouthId}`,
          condition: { type: 'flag', key: m.hasSolFlag, equals: false },
          message: `Test Tube ${m.labelLetter} is empty! Pour fresh ${m.saltFormula} into Tube ${m.labelLetter} before inserting the metal strip.`,
          blocking: true,
        };
      })
    ),

    // Prevent adding fresh salt solution into a tube that still contains liquid or spent residue
    ...(['a', 'b', 'c', 'd'] as const).map((k): ValidationRuleConfig => {
      const m = TUBE_META[k];
      return {
        id: `refill-before-rinse-${m.tubeId}`,
        trigger: `drop:${m.bottleId}→${m.mouthId}`,
        condition: {
          type: 'or',
          conditions: [
            { type: 'flag', key: m.usedFlag, equals: true },
            { type: 'flag', key: m.hasSolFlag, equals: true },
          ],
        },
        message: `Test Tube ${m.labelLetter} already contains a solution or spent test mixture! Click "Rinse All Four Test Tubes" first before pouring fresh ${m.saltFormula}.`,
        blocking: true,
      };
    }),
  ],
};
