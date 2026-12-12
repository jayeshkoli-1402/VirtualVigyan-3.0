/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: Properties of Acids and Bases (HCl and NaOH)
 *  CBSE Class 10 Science — Acids, Bases and Salts (Exp 10.2)
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Compare dilute HCl and dilute NaOH by their action on:
 *  1. Litmus (Blue & Red)
 *  2. Zinc metal (H₂ evolution: Pop sound with burning splinter)
 *  3. Solid sodium carbonate (CO₂ evolution with HCl: Lime water milky; No reaction with NaOH)
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

export const propertiesAcidsBases: ExperimentConfig = {
  id: 'properties-acids-bases',
  title: 'Properties of Acids and Bases (HCl and NaOH)',
  subtitle: 'Reaction with Litmus, Zinc Metal and Sodium Carbonate',
  description:
    'Compare dilute HCl and dilute NaOH by observing their action on litmus indicators, zinc metal (hydrogen pop test), and solid sodium carbonate (carbon dioxide lime water test).',
  class: 10,
  subject: 'Chemistry',
  chapter: 'Acids, Bases and Salts',
  difficulty: 'easy',
  themeColor: '#ea580c',
  icon: '⚗️',
  estimatedMinutes: 25,
  underDevelopment: false,
  adminOnly: false,

  // ── Apparatus ──
  apparatus: [
    {
      id: 'tube-a-hcl',
      component: 'TestTube',
      label: 'Tube A: Dilute HCl (Litmus Test)',
      icon: '🧪',
      initialProps: {
        width: 48,
        height: 152,
        liquidLevel: 0.42,
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        label: 'Tube A: Dilute HCl (Litmus)',
        shortLabel: 'A',
      },
    },
    {
      id: 'tube-b-naoh',
      component: 'TestTube',
      label: 'Tube B: Dilute NaOH (Litmus Test)',
      icon: '🧪',
      initialProps: {
        width: 48,
        height: 152,
        liquidLevel: 0.42,
        liquidColor: 'rgba(241, 245, 249, 0.76)',
        label: 'Tube B: Dilute NaOH (Litmus)',
        shortLabel: 'B',
      },
    },
    {
      id: 'tube-c-hcl',
      component: 'TestTube',
      label: 'Tube C: Dilute HCl (Zinc Test)',
      icon: '🧪',
      initialProps: {
        width: 48,
        height: 152,
        liquidLevel: 0.42,
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        label: 'Tube C: Dilute HCl (Zinc)',
        shortLabel: 'C',
      },
    },
    {
      id: 'tube-d-naoh',
      component: 'TestTube',
      label: 'Tube D: Dilute NaOH (Zinc Test)',
      icon: '🧪',
      initialProps: {
        width: 48,
        height: 152,
        liquidLevel: 0.42,
        liquidColor: 'rgba(241, 245, 249, 0.76)',
        label: 'Tube D: Dilute NaOH (Zinc)',
        shortLabel: 'D',
      },
    },
    {
      id: 'tube-e-hcl',
      component: 'TestTube',
      label: 'Tube E: Dilute HCl (Na₂CO₃ Test)',
      icon: '🧪',
      initialProps: {
        width: 48,
        height: 152,
        liquidLevel: 0.42,
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        label: 'Tube E: Dilute HCl (Na₂CO₃)',
        shortLabel: 'E',
      },
    },
    {
      id: 'tube-f-naoh',
      component: 'TestTube',
      label: 'Tube F: Dilute NaOH (Na₂CO₃ Test)',
      icon: '🧪',
      initialProps: {
        width: 48,
        height: 152,
        liquidLevel: 0.42,
        liquidColor: 'rgba(241, 245, 249, 0.76)',
        label: 'Tube F: Dilute NaOH (Na₂CO₃)',
        shortLabel: 'F',
      },
    },
    {
      id: 'tube-limewater',
      component: 'Beaker',
      label: 'Fresh Lime Water Beaker',
      icon: '🥛',
      initialProps: {
        width: 82,
        height: 98,
        liquidLevel: 0.52,
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        label: 'Fresh Lime Water Ca(OH)₂',
        shortLabel: 'Lime Water',
      },
    },
    {
      id: 'blue-litmus',
      component: 'ReagentBottle',
      label: 'Blue Litmus Solution',
      icon: '💧',
      initialProps: { liquidColor: '#2563eb', label: 'Blue Litmus' },
    },
    {
      id: 'red-litmus',
      component: 'ReagentBottle',
      label: 'Red Litmus Solution',
      icon: '💧',
      initialProps: { liquidColor: '#dc2626', label: 'Red Litmus' },
    },
    {
      id: 'zinc-granules',
      component: 'ReagentBottle',
      label: 'Zinc Granules (Solid Metal)',
      icon: '🪨',
      initialProps: { solidVariant: 'granules', label: 'Zn Granules' },
    },
    {
      id: 'na2co3-powder',
      component: 'ReagentBottle',
      label: 'Solid Sodium Carbonate (Na₂CO₃)',
      icon: '🧂',
      initialProps: { solidVariant: 'powder', label: 'Solid Na₂CO₃' },
    },
    {
      id: 'burning-splinter',
      component: 'Matchstick',
      label: 'Burning Splinter',
      icon: '🔥',
      initialProps: { isLit: true, label: 'Burning Splinter' },
    },
    {
      id: 'bunsen-burner',
      component: 'BunsenBurner',
      label: 'Bunsen Burner (Gentle Warming)',
      icon: '🔥',
      initialProps: { width: 80, height: 125, isLit: true },
    },
    {
      id: 'delivery-tube',
      component: 'GlassRod',
      label: 'Gas Delivery Tube (CO₂ Test)',
      icon: '🫧',
      activeInSteps: ['test-carbonate'],
      initialProps: { label: 'Gas Delivery Tube' },
    },
  ],

  // ── Drop Zones ──
  dropZones: [
    {
      id: 'stand-a-zone',
      label: 'Slot A: Dilute HCl (Litmus)',
      accepts: ['tube-a-hcl'],
      position: { x: 24.25, y: 62.5 },
      size: { width: 5.8, height: 28 },
      rejectMessage: 'Place Tube A (Dilute HCl) into Stand Slot A.',
    },
    {
      id: 'stand-b-zone',
      label: 'Slot B: Dilute NaOH (Litmus)',
      accepts: ['tube-b-naoh'],
      position: { x: 30.52, y: 62.5 },
      size: { width: 5.8, height: 28 },
      rejectMessage: 'Place Tube B (Dilute NaOH) into Stand Slot B.',
    },
    {
      id: 'stand-c-zone',
      label: 'Slot C: Dilute HCl (Zinc Test)',
      accepts: ['tube-c-hcl'],
      position: { x: 36.79, y: 62.5 },
      size: { width: 5.8, height: 28 },
      rejectMessage: 'Place Tube C (Dilute HCl) into Stand Slot C.',
    },
    {
      id: 'stand-d-zone',
      label: 'Slot D: Dilute NaOH (Zinc Test)',
      accepts: ['tube-d-naoh'],
      position: { x: 43.21, y: 62.5 },
      size: { width: 5.8, height: 28 },
      rejectMessage: 'Place Tube D (Dilute NaOH) into Stand Slot D.',
    },
    {
      id: 'stand-e-zone',
      label: 'Slot E: Dilute HCl (Na₂CO₃ Test)',
      accepts: ['tube-e-hcl'],
      position: { x: 49.48, y: 62.5 },
      size: { width: 5.8, height: 28 },
      rejectMessage: 'Place Tube E (Dilute HCl) into Stand Slot E.',
    },
    {
      id: 'stand-f-zone',
      label: 'Slot F: Dilute NaOH (Na₂CO₃ Test)',
      accepts: ['tube-f-naoh'],
      position: { x: 55.75, y: 62.5 },
      size: { width: 5.8, height: 28 },
      rejectMessage: 'Place Tube F (Dilute NaOH) into Stand Slot F.',
    },
    {
      id: 'stand-limewater-zone',
      label: 'Fresh Lime Water Beaker',
      accepts: ['tube-limewater'],
      position: { x: 76, y: 69 },
      size: { width: 13, height: 24 },
      rejectMessage: 'Place the Fresh Lime Water beaker at the dedicated Lime Water position on the right.',
    },
    // Mouth Drop Zones for Tubes A–F
    {
      id: 'tube-a-hcl-mouth',
      label: 'Into Tube A (HCl — Litmus)',
      accepts: ['blue-litmus', 'red-litmus'],
      position: { x: 24.25, y: 44 },
      size: { width: 5.8, height: 20 },
      rejectMessage: 'Use Tube A (HCl) for the Litmus Indicator test.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-a-hcl' },
    },
    {
      id: 'tube-b-naoh-mouth',
      label: 'Into Tube B (NaOH — Litmus)',
      accepts: ['blue-litmus', 'red-litmus'],
      position: { x: 30.52, y: 44 },
      size: { width: 5.8, height: 20 },
      rejectMessage: 'Use Tube B (NaOH) for the Litmus Indicator test.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-b-naoh' },
    },
    {
      id: 'tube-c-hcl-mouth',
      label: 'Into Tube C (HCl — Zinc Test)',
      accepts: ['zinc-granules', 'burning-splinter'],
      position: { x: 36.79, y: 44 },
      size: { width: 5.8, height: 20 },
      rejectMessage: 'Tube C (HCl) is for Zinc granules and Burning Splinter (no heating required).',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-c-hcl' },
    },
    {
      id: 'tube-d-naoh-mouth',
      label: 'Into Tube D (NaOH — Zinc Test)',
      accepts: ['zinc-granules', 'burning-splinter', 'bunsen-burner'],
      position: { x: 43.21, y: 44 },
      size: { width: 5.8, height: 20 },
      rejectMessage: 'Tube D (NaOH) is for Zinc granules, Bunsen Burner (gentle warming), and Burning Splinter.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-d-naoh' },
    },
    {
      id: 'tube-e-hcl-mouth',
      label: 'Into Tube E (HCl — Na₂CO₃ Test)',
      accepts: ['na2co3-powder'],
      position: { x: 49.48, y: 44 },
      size: { width: 5.8, height: 20 },
      rejectMessage: 'Tube E (HCl) is for Solid Sodium Carbonate (Na₂CO₃) only.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-e-hcl' },
    },
    {
      id: 'tube-f-naoh-mouth',
      label: 'Into Tube F (NaOH — Na₂CO₃ Test)',
      accepts: ['na2co3-powder'],
      position: { x: 55.75, y: 44 },
      size: { width: 5.8, height: 20 },
      rejectMessage: 'Tube F (NaOH) is for Solid Sodium Carbonate (Na₂CO₃) only.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-f-naoh' },
    },
    {
      id: 'limewater-mouth',
      label: 'Pass CO₂ Gas into Lime Water Beaker',
      accepts: ['delivery-tube'],
      position: { x: 76, y: 58 },
      size: { width: 13, height: 14 },
      rejectMessage: 'Use the Gas Delivery Tube here to bubble CO₂ from Tube E into the Fresh Lime Water beaker.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-limewater' },
    },
  ],

  bench: {
    backgroundElements: [
      {
        component: 'TestTubeStand',
        position: { x: 40, y: 66 },
        scale: 1,
        props: {
          width: 280,
          height: 140,
          slots: 6,
        },
      },
    ],
  },

  // ── Steps ──
  steps: [
    {
      id: 'setup-tubes',
      label: '1. Setup Test Tubes in Stand',
      instruction:
        'Place Test Tubes A–F (fresh HCl in A, C, E and fresh NaOH in B, D, F) into their matching stand slots A–F, and place the Fresh Lime Water beaker on the right.',
      requiredActions: [
        'place-tube-a',
        'place-tube-b',
        'place-tube-c',
        'place-tube-d',
        'place-tube-e',
        'place-tube-f',
        'place-limewater',
      ],
      type: 'lab',
    },
    {
      id: 'test-litmus',
      label: '2. Litmus Indicator Action',
      instruction:
        'Test Tube A (HCl) with Blue Litmus: observe turning Red. Test Tube B (NaOH) with Red Litmus: observe turning Blue.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'litmusTestedHCl', equals: true },
              { type: 'flag', key: 'litmusTestedNaOH', equals: true },
            ],
          },
          instruction:
            '✓ Both litmus tests completed: Tube A (HCl) turned Blue Litmus RED, and Tube B (NaOH) turned Red Litmus BLUE. Click "Continue to Next Step →" to proceed.',
        },
        {
          condition: { type: 'flag', key: 'litmusTestedHCl', equals: true },
          instruction:
            '✓ Tube A (HCl) turned Blue Litmus RED! Next, drag Red Litmus Solution into Tube B (NaOH).',
        },
        {
          condition: { type: 'flag', key: 'litmusTestedNaOH', equals: true },
          instruction:
            '✓ Tube B (NaOH) turned Red Litmus BLUE! Next, drag Blue Litmus Solution into Tube A (HCl).',
        },
      ],
      requiredActions: ['test-litmus-hcl', 'test-litmus-naoh'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-zinc',
      label: '3. Reaction with Zinc Metal & Pop Sound Test',
      instruction:
        'Add Zinc granules to Tube C (HCl) and confirm H₂ gas with the Burning Splinter. Then add Zinc granules to Tube D (NaOH), warm gently with the Bunsen Burner, and confirm H₂ gas with the Burning Splinter.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'splinterTestedHCl', equals: true },
              { type: 'flag', key: 'splinterTestedNaOH', equals: true },
            ],
          },
          instruction:
            '✓ Both Zinc reactions and H₂ pop tests complete! Click "Continue to Next Step →" to proceed to Sodium Carbonate tests.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'zincInNaOH', equals: true },
              { type: 'flag', key: 'naohWarmed', equals: true },
              { type: 'flag', key: 'splinterTestedNaOH', equals: false },
            ],
          },
          instruction:
            'Tube D (Zn + NaOH) is warmed and evolving H₂ bubbles! Bring the Burning Splinter to Tube D mouth to confirm H₂.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'zincInNaOH', equals: true },
              { type: 'flag', key: 'naohWarmed', equals: false },
            ],
          },
          instruction:
            'Zinc added to Tube D (NaOH). Drag the Bunsen Burner to Tube D mouth to gently warm and start H₂ evolution.',
        },
      ],
      requiredActions: [
        'zinc-added-hcl',
        'splinter-tested-hcl',
        'zinc-added-naoh',
        'warm-zinc-naoh',
        'splinter-tested-naoh',
      ],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-carbonate',
      label: '4. Action on Solid Sodium Carbonate',
      instruction:
        'Add solid Na₂CO₃ to Tube E (HCl) to evolve CO₂, then use the Gas Delivery Tube on the Lime Water Beaker to turn lime water milky. Also add solid Na₂CO₃ to Tube F (NaOH) and observe no reaction.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'limewaterMilky', equals: true },
              { type: 'flag', key: 'na2co3InNaOH', equals: true },
            ],
          },
          instruction:
            '✓ Carbonate tests complete: CO₂ from Tube E turned Lime Water milky (CaCO₃↓), and Tube F (NaOH) showed no reaction. Click "Proceed to Calculation →" to record observations.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'na2co3InHCl', equals: true },
              { type: 'flag', key: 'limewaterMilky', equals: false },
            ],
          },
          instruction:
            'CO₂ gas is bubbling in Tube E (HCl)! Drag the Gas Delivery Tube to the Lime Water Beaker to pass CO₂ and confirm milkiness.',
        },
      ],
      requiredActions: ['na2co3-added-hcl', 'pass-co2-limewater', 'na2co3-added-naoh'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: '5. Observation Table & Conclusions',
      instruction:
        'Record the observed outcomes for Litmus, Zinc metal, and Sodium Carbonate for both acids and bases.',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: '6. Lab Evaluation & Score',
      instruction: 'Review your laboratory scores, reactions, and viva voce quiz performance.',
      requiredActions: [],
      type: 'results',
    },
  ],

  // ── Interactions ──
  interactions: [
    {
      id: 'act-place-tube-a',
      trigger: { type: 'drop', source: 'tube-a-hcl', target: 'stand-a-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-a-hcl', zoneId: 'stand-a-zone' },
        { type: 'setFlag', key: 'tubeAPlaced', value: true },
        { type: 'setFlag', key: 'hclPlaced', value: true },
      ],
      completesAction: 'place-tube-a',
    },
    {
      id: 'act-place-tube-b',
      trigger: { type: 'drop', source: 'tube-b-naoh', target: 'stand-b-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-b-naoh', zoneId: 'stand-b-zone' },
        { type: 'setFlag', key: 'tubeBPlaced', value: true },
        { type: 'setFlag', key: 'naohPlaced', value: true },
      ],
      completesAction: 'place-tube-b',
    },
    {
      id: 'act-place-tube-c',
      trigger: { type: 'drop', source: 'tube-c-hcl', target: 'stand-c-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-c-hcl', zoneId: 'stand-c-zone' },
        { type: 'setFlag', key: 'tubeCPlaced', value: true },
      ],
      completesAction: 'place-tube-c',
    },
    {
      id: 'act-place-tube-d',
      trigger: { type: 'drop', source: 'tube-d-naoh', target: 'stand-d-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-d-naoh', zoneId: 'stand-d-zone' },
        { type: 'setFlag', key: 'tubeDPlaced', value: true },
      ],
      completesAction: 'place-tube-d',
    },
    {
      id: 'act-place-tube-e',
      trigger: { type: 'drop', source: 'tube-e-hcl', target: 'stand-e-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-e-hcl', zoneId: 'stand-e-zone' },
        { type: 'setFlag', key: 'tubeEPlaced', value: true },
      ],
      completesAction: 'place-tube-e',
    },
    {
      id: 'act-place-tube-f',
      trigger: { type: 'drop', source: 'tube-f-naoh', target: 'stand-f-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-f-naoh', zoneId: 'stand-f-zone' },
        { type: 'setFlag', key: 'tubeFPlaced', value: true },
      ],
      completesAction: 'place-tube-f',
    },
    {
      id: 'act-place-limewater',
      trigger: { type: 'drop', source: 'tube-limewater', target: 'stand-limewater-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-limewater', zoneId: 'stand-limewater-zone' },
        { type: 'setFlag', key: 'limewaterPlaced', value: true },
      ],
      completesAction: 'place-limewater',
    },
    // Litmus Tests (Tubes A & B)
    {
      id: 'act-test-litmus-hcl',
      trigger: { type: 'drop', source: 'blue-litmus', target: 'tube-a-hcl-mouth' },
      conditions: [{ type: 'stepReached', stepId: 'test-litmus' }],
      blockMessage: 'Complete Step 1 (place all test tubes A–F and the lime water beaker) before testing with litmus.',
      guard: {
        condition: { type: 'flag', key: 'litmusTestedHCl', equals: true },
        message: 'Tube A (HCl) has already been tested with Blue Litmus — it turned Red.',
      },
      effects: [
        { type: 'setFlag', key: 'litmusTestedHCl', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-a-hcl', prop: 'liquidColor', value: 'rgba(239, 68, 68, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'tube-a-hcl', prop: 'liquidLevel', value: 0.48 },
        { type: 'setApparatusProp', apparatusId: 'tube-a-hcl', prop: 'label', value: 'Tube A (HCl): Blue Litmus turned RED' },
      ],
      completesAction: 'test-litmus-hcl',
      animation: { type: 'pour', durationMs: 2200, animatingFlag: 'isLitmusHCl', effectsAfterAnimation: true },
    },
    {
      id: 'act-test-litmus-naoh',
      trigger: { type: 'drop', source: 'red-litmus', target: 'tube-b-naoh-mouth' },
      conditions: [{ type: 'stepReached', stepId: 'test-litmus' }],
      blockMessage: 'Complete Step 1 (place all test tubes A–F and the lime water beaker) before testing with litmus.',
      guard: {
        condition: { type: 'flag', key: 'litmusTestedNaOH', equals: true },
        message: 'Tube B (NaOH) has already been tested with Red Litmus — it turned Blue.',
      },
      effects: [
        { type: 'setFlag', key: 'litmusTestedNaOH', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-b-naoh', prop: 'liquidColor', value: 'rgba(37, 99, 235, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'tube-b-naoh', prop: 'liquidLevel', value: 0.48 },
        { type: 'setApparatusProp', apparatusId: 'tube-b-naoh', prop: 'label', value: 'Tube B (NaOH): Red Litmus turned BLUE' },
      ],
      completesAction: 'test-litmus-naoh',
      animation: { type: 'pour', durationMs: 2200, animatingFlag: 'isLitmusNaOH', effectsAfterAnimation: true },
    },
    // Optional Control Litmus Observations (non-completing, preserve positive test colors)
    {
      id: 'act-control-red-litmus-hcl',
      trigger: { type: 'drop', source: 'red-litmus', target: 'tube-a-hcl-mouth' },
      conditions: [
        { type: 'stepReached', stepId: 'test-litmus' },
        { type: 'flag', key: 'litmusTestedHCl', equals: true },
      ],
      blockMessage: 'First test Tube A (HCl) with Blue Litmus Solution (turns red). Red Litmus shows no color change in acid.',
      guard: {
        condition: { type: 'flag', key: 'redLitmusHClObserved', equals: true },
        message: 'Control observation already recorded: Red Litmus remains RED (no change) in acidic HCl.',
      },
      effects: [
        { type: 'setFlag', key: 'redLitmusHClObserved', value: true },
      ],
      animation: { type: 'pour', durationMs: 1400, animatingFlag: 'isControlRedLitmus', effectsAfterAnimation: true },
    },
    {
      id: 'act-control-blue-litmus-naoh',
      trigger: { type: 'drop', source: 'blue-litmus', target: 'tube-b-naoh-mouth' },
      conditions: [
        { type: 'stepReached', stepId: 'test-litmus' },
        { type: 'flag', key: 'litmusTestedNaOH', equals: true },
      ],
      blockMessage: 'First test Tube B (NaOH) with Red Litmus Solution (turns blue). Blue Litmus shows no color change in base.',
      guard: {
        condition: { type: 'flag', key: 'blueLitmusNaOHObserved', equals: true },
        message: 'Control observation already recorded: Blue Litmus remains BLUE (no change) in basic NaOH.',
      },
      effects: [
        { type: 'setFlag', key: 'blueLitmusNaOHObserved', value: true },
      ],
      animation: { type: 'pour', durationMs: 1400, animatingFlag: 'isControlBlueLitmus', effectsAfterAnimation: true },
    },
    // Zinc Tests (Tubes C & D)
    {
      id: 'act-zinc-hcl',
      trigger: { type: 'drop', source: 'zinc-granules', target: 'tube-c-hcl-mouth' },
      conditions: [{ type: 'stepReached', stepId: 'test-zinc' }],
      blockMessage: 'Complete Step 2 (both Litmus indicator tests) before starting the Zinc reaction tests.',
      guard: {
        condition: { type: 'flag', key: 'zincInHCl', equals: true },
        message: 'Zinc granules have already been added to Tube C (HCl).',
      },
      effects: [
        { type: 'setFlag', key: 'zincInHCl', value: true },
        { type: 'setFlag', key: 'h2GeneratedHCl', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c-hcl', prop: 'hasZinc', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c-hcl', prop: 'isReacting', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c-hcl', prop: 'label', value: 'Tube C: Zn + 2HCl → ZnCl₂ + H₂↑ (Brisk Bubbles)' },
      ],
      completesAction: 'zinc-added-hcl',
      animation: { type: 'settle', durationMs: 1300, animatingFlag: 'isAddingZincHCl', effectsAfterAnimation: true },
    },
    {
      id: 'act-splinter-hcl',
      trigger: { type: 'drop', source: 'burning-splinter', target: 'tube-c-hcl-mouth' },
      conditions: [
        { type: 'stepReached', stepId: 'test-zinc' },
        { type: 'flag', key: 'zincInHCl', equals: true },
      ],
      blockMessage: 'Add Zinc granules to Tube C (HCl) first to generate hydrogen gas before testing with a burning splinter.',
      guard: {
        condition: { type: 'flag', key: 'splinterTestedHCl', equals: true },
        message: 'Hydrogen gas in Tube C (HCl) has already been confirmed with the burning splinter.',
      },
      effects: [
        { type: 'setFlag', key: 'splinterTestedHCl', value: true },
        { type: 'setFlag', key: 'h2ConfirmedHCl', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c-hcl', prop: 'label', value: 'Tube C: H₂ Confirmed (Burns with Pop Sound)' },
      ],
      completesAction: 'splinter-tested-hcl',
      animation: { type: 'heat', durationMs: 1400, animatingFlag: 'isSplinterHCl', effectsAfterAnimation: true },
    },
    {
      id: 'act-zinc-naoh',
      trigger: { type: 'drop', source: 'zinc-granules', target: 'tube-d-naoh-mouth' },
      conditions: [{ type: 'stepReached', stepId: 'test-zinc' }],
      blockMessage: 'Complete Step 2 (both Litmus indicator tests) before starting the Zinc reaction tests.',
      guard: {
        condition: { type: 'flag', key: 'zincInNaOH', equals: true },
        message: 'Zinc granules have already been added to Tube D (NaOH). Warm gently with the Bunsen burner.',
      },
      effects: [
        { type: 'setFlag', key: 'zincInNaOH', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d-naoh', prop: 'hasZinc', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d-naoh', prop: 'label', value: 'Tube D: Zn + dil. NaOH (Warm gently with Bunsen Burner)' },
      ],
      completesAction: 'zinc-added-naoh',
      animation: { type: 'settle', durationMs: 1300, animatingFlag: 'isAddingZincNaOH', effectsAfterAnimation: true },
    },
    {
      id: 'act-warm-zinc-naoh',
      trigger: { type: 'drop', source: 'bunsen-burner', target: 'tube-d-naoh-mouth' },
      conditions: [
        { type: 'stepReached', stepId: 'test-zinc' },
        { type: 'flag', key: 'zincInNaOH', equals: true },
      ],
      blockMessage: 'Add Zinc granules to Tube D (NaOH) first before gently warming with the Bunsen burner.',
      guard: {
        condition: { type: 'flag', key: 'naohWarmed', equals: true },
        message: 'Tube D (Zn + NaOH) has already been warmed and is evolving hydrogen gas.',
      },
      effects: [
        { type: 'setFlag', key: 'naohWarmed', value: true },
        { type: 'setFlag', key: 'h2GeneratedNaOH', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d-naoh', prop: 'isReacting', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d-naoh', prop: 'effervescenceRate', value: 0.7 },
        { type: 'setApparatusProp', apparatusId: 'tube-d-naoh', prop: 'temperature', value: 65 },
        { type: 'setApparatusProp', apparatusId: 'tube-d-naoh', prop: 'label', value: 'Tube D (Warmed): Zn + 2NaOH → Na₂ZnO₂ + H₂↑' },
      ],
      completesAction: 'warm-zinc-naoh',
      animation: { type: 'heat', durationMs: 2200, animatingFlag: 'isWarmingNaOH', effectsAfterAnimation: true },
    },
    {
      id: 'act-splinter-naoh',
      trigger: { type: 'drop', source: 'burning-splinter', target: 'tube-d-naoh-mouth' },
      conditions: [
        { type: 'stepReached', stepId: 'test-zinc' },
        { type: 'flag', key: 'zincInNaOH', equals: true },
        { type: 'flag', key: 'naohWarmed', equals: true },
      ],
      blockMessage: 'Add Zinc granules to Tube D (NaOH) and warm gently with the Bunsen burner first so H₂ gas evolves.',
      guard: {
        condition: { type: 'flag', key: 'splinterTestedNaOH', equals: true },
        message: 'Hydrogen gas in Tube D (NaOH) has already been confirmed with the burning splinter.',
      },
      effects: [
        { type: 'setFlag', key: 'splinterTestedNaOH', value: true },
        { type: 'setFlag', key: 'h2ConfirmedNaOH', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d-naoh', prop: 'label', value: 'Tube D: H₂ Confirmed (Burns with Pop Sound)' },
      ],
      completesAction: 'splinter-tested-naoh',
      animation: { type: 'heat', durationMs: 1400, animatingFlag: 'isSplinterNaOH', effectsAfterAnimation: true },
    },
    // Na2CO3 Tests (Tubes E, F & Limewater Beaker)
    {
      id: 'act-na2co3-hcl',
      trigger: { type: 'drop', source: 'na2co3-powder', target: 'tube-e-hcl-mouth' },
      conditions: [{ type: 'stepReached', stepId: 'test-carbonate' }],
      blockMessage: 'Complete Step 3 (Zinc reactions and H₂ splinter tests) before starting the Sodium Carbonate tests.',
      guard: {
        condition: { type: 'flag', key: 'na2co3InHCl', equals: true },
        message: 'Solid Na₂CO₃ has already been added to Tube E (HCl). Pass the CO₂ gas into the Lime Water beaker.',
      },
      effects: [
        { type: 'setFlag', key: 'na2co3InHCl', value: true },
        { type: 'setFlag', key: 'co2GeneratedHCl', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-e-hcl', prop: 'hasPowder', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-e-hcl', prop: 'powderColor', value: '#f8fafc' },
        { type: 'setApparatusProp', apparatusId: 'tube-e-hcl', prop: 'isReacting', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-e-hcl', prop: 'label', value: 'Tube E: Na₂CO₃ + 2HCl → CO₂↑ (Brisk Effervescence)' },
      ],
      completesAction: 'na2co3-added-hcl',
      animation: { type: 'settle', durationMs: 1300, animatingFlag: 'isAddingNa2CO3HCl', effectsAfterAnimation: true },
    },
    {
      id: 'act-pass-co2-limewater',
      trigger: { type: 'drop', source: 'delivery-tube', target: 'limewater-mouth' },
      conditions: [
        { type: 'stepReached', stepId: 'test-carbonate' },
        { type: 'flag', key: 'na2co3InHCl', equals: true },
      ],
      blockMessage: 'Add solid Na₂CO₃ to Tube E (HCl) first to generate CO₂ gas before passing gas into lime water.',
      guard: {
        condition: { type: 'flag', key: 'limewaterMilky', equals: true },
        message: 'CO₂ gas has already been passed into the Lime Water beaker (turned milky).',
      },
      effects: [
        { type: 'setFlag', key: 'co2PassedToLimewater', value: true },
        { type: 'setFlag', key: 'limewaterMilky', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-limewater', prop: 'liquidLevel', value: 0.52 },
        { type: 'setApparatusProp', apparatusId: 'tube-limewater', prop: 'liquidColor', value: 'rgba(248, 250, 252, 0.96)' },
        { type: 'setApparatusProp', apparatusId: 'tube-limewater', prop: 'isReacting', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-limewater', prop: 'label', value: 'Lime Water: Turned MILKY (Ca(OH)₂ + CO₂ → CaCO₃↓)' },
      ],
      completesAction: 'pass-co2-limewater',
      animation: { type: 'bubble', durationMs: 2400, animatingFlag: 'isPassingCO2', effectsAfterAnimation: true },
    },
    {
      id: 'act-na2co3-naoh',
      trigger: { type: 'drop', source: 'na2co3-powder', target: 'tube-f-naoh-mouth' },
      conditions: [{ type: 'stepReached', stepId: 'test-carbonate' }],
      blockMessage: 'Complete Step 3 (Zinc reactions and H₂ splinter tests) before starting the Sodium Carbonate tests.',
      guard: {
        condition: { type: 'flag', key: 'na2co3InNaOH', equals: true },
        message: 'Solid Na₂CO₃ has already been added to Tube F (NaOH) — no reaction occurs.',
      },
      effects: [
        { type: 'setFlag', key: 'na2co3InNaOH', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-f-naoh', prop: 'hasPowder', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-f-naoh', prop: 'powderColor', value: '#f8fafc' },
        { type: 'setApparatusProp', apparatusId: 'tube-f-naoh', prop: 'label', value: 'Tube F: Na₂CO₃ + NaOH — No Reaction (No Gas)' },
      ],
      completesAction: 'na2co3-added-naoh',
      animation: { type: 'settle', durationMs: 1300, animatingFlag: 'isAddingNa2CO3NaOH', effectsAfterAnimation: true },
    },
  ],

  // ── Chemistry ──
  chemistry: {
    reaction: 'Zn + 2HCl → ZnCl₂ + H₂↑; Zn + 2NaOH → Na₂ZnO₂ + H₂↑; Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑; Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O',
    reactionType: 'Acid and Base Characteristic Reactions',
    constants: {
      acidMolarity: 1.0,
      acidVolume: 10,
      zincMass: 0.5,
      carbonateMass: 0.5,
    },
  },

  // ── Calculation / Qualitative Observation & Inference Analysis ──
  calculation: {
    title: 'Observations, Balanced Equations & Qualitative Analysis',
    sectionTitle: 'Observation & Inference Analysis',
    instruction:
      'Based on your virtual laboratory observations in Tubes A–F and the Lime Water beaker, select the accurate observation and chemical inference for each test.',
    fields: [
      {
        id: 'litmus_hcl_blue',
        section: 'Litmus Indicator Action (Tubes A & B)',
        label: '1. Dilute HCl + Blue Litmus Solution (Tube A)',
        unit: '',
        expectedValue: 1,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Turns red (acidic solution)',
          'Turns blue (basic solution)',
          'Remains colorless (neutral)',
        ],
        explanation:
          'Acids such as dilute hydrochloric acid (HCl) produce H⁺(aq) ions in water and turn blue litmus red.',
      },
      {
        id: 'litmus_hcl_red',
        section: 'Litmus Indicator Action (Tubes A & B)',
        label: '2. Dilute HCl + Red Litmus Solution (Control Check)',
        unit: '',
        expectedValue: 1,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Remains red (no color change)',
          'Turns blue',
          'Turns green',
        ],
        explanation:
          'Acidic solutions do not alter the color of red litmus indicator; it remains red.',
      },
      {
        id: 'litmus_naoh_red',
        section: 'Litmus Indicator Action (Tubes A & B)',
        label: '3. Dilute NaOH + Red Litmus Solution (Tube B)',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Remains red (no color change)',
          'Turns blue (basic solution)',
          'Turns colorless',
        ],
        explanation:
          'Bases such as dilute sodium hydroxide (NaOH) release OH⁻(aq) ions in solution and turn red litmus blue.',
      },
      {
        id: 'litmus_naoh_blue',
        section: 'Litmus Indicator Action (Tubes A & B)',
        label: '4. Dilute NaOH + Blue Litmus Solution (Control Check)',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Turns red',
          'Remains blue (no color change)',
          'Turns yellow-orange',
        ],
        explanation:
          'Alkaline (basic) solutions do not change the color of blue litmus indicator; it remains blue.',
      },
      {
        id: 'gas_zn_hcl',
        section: 'Reaction with Zinc Metal (Tubes C & D)',
        label: '5. Dilute HCl + Zinc Granules (Tube C)',
        unit: '',
        expectedValue: 1,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Hydrogen gas (H₂) evolves rapidly and burns with a pop sound',
          'Carbon dioxide (CO₂) evolves and turns lime water milky',
          'No gas is evolved',
        ],
        explanation:
          'Zn(s) + 2HCl(aq) → ZnCl₂(aq) + H₂(g)↑. Hydrogen gas burns with a characteristic squeaky pop sound when ignited with a burning splinter.',
      },
      {
        id: 'gas_zn_naoh',
        section: 'Reaction with Zinc Metal (Tubes C & D)',
        label: '6. Dilute NaOH + Zinc Granules (Tube D)',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Reacts immediately at room temperature without heating',
          'Hydrogen gas (H₂) evolves after gentle warming and burns with a pop sound',
          'No gas evolves even upon warming',
        ],
        explanation:
          'Upon gentle warming, amphoteric zinc reacts with aqueous NaOH: Zn(s) + 2NaOH(aq) → Na₂ZnO₂(aq) + H₂(g)↑, confirmed by the pop sound.',
      },
      {
        id: 'reaction_carbonate_hcl',
        section: 'Action on Solid Sodium Carbonate (Tubes E & F)',
        label: '7. Dilute HCl + Solid Sodium Carbonate Na₂CO₃ (Tube E)',
        unit: '',
        expectedValue: 1,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'CO₂ gas evolves with brisk effervescence and turns lime water milky',
          'H₂ gas evolves and burns with a pop sound',
          'No reaction or gas evolution occurs',
        ],
        explanation:
          'Na₂CO₃(s) + 2HCl(aq) → 2NaCl(aq) + H₂O(l) + CO₂(g)↑. Passing CO₂ into lime water precipitates white CaCO₃↓, turning it milky.',
      },
      {
        id: 'reaction_carbonate_naoh',
        section: 'Action on Solid Sodium Carbonate (Tubes E & F)',
        label: '8. Dilute NaOH + Solid Sodium Carbonate Na₂CO₃ (Tube F)',
        unit: '',
        expectedValue: 3,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'CO₂ gas evolves and turns lime water milky',
          'H₂ gas evolves and burns with a pop sound',
          'No characteristic reaction or gas evolution occurs',
        ],
        explanation:
          'Both NaOH and Na₂CO₃ are basic, so no acid–carbonate reaction occurs under the simulated conditions.',
      },
    ],
  },

  conclusion:
    'Dilute hydrochloric acid (HCl) turns blue litmus red (while red litmus remains unchanged), reacts with zinc granules to liberate hydrogen gas that burns with a squeaky pop sound, and reacts with solid sodium carbonate to evolve carbon dioxide gas that turns freshly prepared lime water milky. In contrast, dilute sodium hydroxide (NaOH) turns red litmus blue (while blue litmus remains unchanged), reacts with zinc granules on gentle warming to form sodium zincate and hydrogen gas, and shows no characteristic reaction with solid sodium carbonate because both are basic.',

  // ── Viva Voce ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: 'Which gas is responsible for turning freshly prepared lime water milky?',
        options: ['Hydrogen gas', 'Carbon dioxide gas', 'Oxygen gas', 'Nitrogen gas'],
        correctIndex: 1,
        explanation: 'CO₂ reacts with aqueous Ca(OH)₂ (lime water) to form an insoluble white precipitate of calcium carbonate: Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O.',
      },
      {
        id: 'q2',
        question: 'What color change occurs when blue litmus solution is added to dilute hydrochloric acid?',
        options: ['Stays blue', 'Turns red', 'Turns colorless', 'Turns yellow-green'],
        correctIndex: 1,
        explanation: 'Acids have excess H⁺ ions and turn blue litmus red.',
      },
      {
        id: 'q3',
        question: 'How is hydrogen gas confirmatively tested in the laboratory?',
        options: [
          'It relights a glowing wooden splinter',
          'It burns with a squeaky pop sound near a burning splinter',
          'It turns lime water milky white',
          'It bleaches moist litmus paper',
        ],
        correctIndex: 1,
        explanation: 'Hydrogen is a highly combustible gas that burns with a characteristic squeaky "pop" sound when ignited in air.',
      },
      {
        id: 'q4',
        question: 'Which of the following substances does sodium hydroxide (NaOH) NOT react with under normal conditions?',
        options: ['Red litmus paper', 'Solid sodium carbonate (Na₂CO₃)', 'Zinc granules on warming', 'Phenolphthalein indicator'],
        correctIndex: 1,
        explanation: 'Sodium hydroxide is a base and does not react with metal carbonates like Na₂CO₃ because carbonates only decompose/react with acids to liberate CO₂.',
      },
    ],
  },

  // ── Scoring ──
  scoring: [
    {
      name: 'Apparatus & Test Tube Setup',
      maxPoints: 14,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Tube A (HCl — Litmus test) placed in stand', points: 2, flag: 'tubeAPlaced' },
          { label: 'Tube B (NaOH — Litmus test) placed in stand', points: 2, flag: 'tubeBPlaced' },
          { label: 'Tube C (HCl — Zinc test) placed in stand', points: 2, flag: 'tubeCPlaced' },
          { label: 'Tube D (NaOH — Zinc test) placed in stand', points: 2, flag: 'tubeDPlaced' },
          { label: 'Tube E (HCl — Na₂CO₃ test) placed in stand', points: 2, flag: 'tubeEPlaced' },
          { label: 'Tube F (NaOH — Na₂CO₃ test) placed in stand', points: 2, flag: 'tubeFPlaced' },
          { label: 'Fresh Lime Water beaker placed on bench', points: 2, flag: 'limewaterPlaced' },
        ],
      },
    },
    {
      name: 'Practical Tests & Reaction Confirmations',
      maxPoints: 46,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Tube A (HCl): Blue litmus turned red', points: 5, flag: 'litmusTestedHCl' },
          { label: 'Tube B (NaOH): Red litmus turned blue', points: 5, flag: 'litmusTestedNaOH' },
          { label: 'Tube C (HCl): Zinc granules added & H₂ evolved', points: 4, flag: 'zincInHCl' },
          { label: 'Tube C (HCl): H₂ pop sound confirmed with splinter', points: 5, flag: 'splinterTestedHCl' },
          { label: 'Tube D (NaOH): Zinc granules added', points: 3, flag: 'zincInNaOH' },
          { label: 'Tube D (NaOH): Gently warmed to evolve H₂', points: 5, flag: 'naohWarmed' },
          { label: 'Tube D (NaOH): H₂ pop sound confirmed after warming', points: 5, flag: 'splinterTestedNaOH' },
          { label: 'Tube E (HCl): Solid Na₂CO₃ added & CO₂ evolved', points: 4, flag: 'na2co3InHCl' },
          { label: 'Lime Water: CO₂ passed & turned milky (CaCO₃↓)', points: 6, flag: 'limewaterMilky' },
          { label: 'Tube F (NaOH): Solid Na₂CO₃ added (no reaction)', points: 4, flag: 'na2co3InNaOH' },
        ],
      },
    },
    {
      name: 'Qualitative Observations & Inferences',
      maxPoints: 24,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'HCl + blue litmus turns red', points: 3, calcFieldId: 'litmus_hcl_blue', expectedValue: 1, tolerance: 0.1 },
          { label: 'HCl + red litmus remains red', points: 3, calcFieldId: 'litmus_hcl_red', expectedValue: 1, tolerance: 0.1 },
          { label: 'NaOH + red litmus turns blue', points: 3, calcFieldId: 'litmus_naoh_red', expectedValue: 2, tolerance: 0.1 },
          { label: 'NaOH + blue litmus remains blue', points: 3, calcFieldId: 'litmus_naoh_blue', expectedValue: 2, tolerance: 0.1 },
          { label: 'HCl + zinc evolves H₂ (pop sound)', points: 3, calcFieldId: 'gas_zn_hcl', expectedValue: 1, tolerance: 0.1 },
          { label: 'NaOH + zinc evolves H₂ on warming', points: 3, calcFieldId: 'gas_zn_naoh', expectedValue: 2, tolerance: 0.1 },
          { label: 'HCl + Na₂CO₃ turns limewater milky', points: 3, calcFieldId: 'reaction_carbonate_hcl', expectedValue: 1, tolerance: 0.1 },
          { label: 'NaOH + Na₂CO₃ shows no reaction', points: 3, calcFieldId: 'reaction_carbonate_naoh', expectedValue: 3, tolerance: 0.1 },
        ],
      },
    },
    {
      name: 'Viva Voce Examination',
      maxPoints: 16,
      evaluator: { type: 'vivaQuiz' },
    },
  ],

  // ── Validation Rules ──
  validation: [
    {
      id: 'litmus-hcl-already-tested',
      trigger: 'drop:blue-litmus→tube-a-hcl-mouth',
      condition: { type: 'flag', key: 'litmusTestedHCl', equals: true },
      message: 'Tube A (HCl) has already been tested with Blue Litmus and turned Red.',
      blocking: true,
    },
    {
      id: 'litmus-naoh-already-tested',
      trigger: 'drop:red-litmus→tube-b-naoh-mouth',
      condition: { type: 'flag', key: 'litmusTestedNaOH', equals: true },
      message: 'Tube B (NaOH) has already been tested with Red Litmus and turned Blue.',
      blocking: true,
    },
    {
      id: 'red-litmus-in-hcl-noop',
      trigger: 'drop:red-litmus→tube-a-hcl-mouth',
      condition: {
        type: 'and',
        conditions: [
          { type: 'apparatusPlaced', apparatusId: 'tube-a-hcl' },
          { type: 'flag', key: 'litmusTestedHCl', equals: false },
        ],
      },
      message: 'Test Tube A (HCl) with Blue Litmus Solution first (blue turns red); Red Litmus remains red (no change) in acidic HCl.',
      blocking: true,
    },
    {
      id: 'red-litmus-in-hcl-control-info',
      trigger: 'drop:red-litmus→tube-a-hcl-mouth',
      condition: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'litmusTestedHCl', equals: true },
          { type: 'flag', key: 'redLitmusHClObserved', equals: false },
        ],
      },
      message: 'Control observation: Red Litmus remains RED (no color change) in acidic HCl.',
      blocking: false,
    },
    {
      id: 'blue-litmus-in-naoh-noop',
      trigger: 'drop:blue-litmus→tube-b-naoh-mouth',
      condition: {
        type: 'and',
        conditions: [
          { type: 'apparatusPlaced', apparatusId: 'tube-b-naoh' },
          { type: 'flag', key: 'litmusTestedNaOH', equals: false },
        ],
      },
      message: 'Test Tube B (NaOH) with Red Litmus Solution first (red turns blue); Blue Litmus remains blue (no change) in basic NaOH.',
      blocking: true,
    },
    {
      id: 'blue-litmus-in-naoh-control-info',
      trigger: 'drop:blue-litmus→tube-b-naoh-mouth',
      condition: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'litmusTestedNaOH', equals: true },
          { type: 'flag', key: 'blueLitmusNaOHObserved', equals: false },
        ],
      },
      message: 'Control observation: Blue Litmus remains BLUE (no color change) in basic NaOH.',
      blocking: false,
    },
    {
      id: 'zinc-hcl-early',
      trigger: 'drop:zinc-granules→tube-c-hcl-mouth',
      condition: { type: 'not', condition: { type: 'stepReached', stepId: 'test-zinc' } },
      message: 'Complete Step 2 (both Litmus indicator tests) before starting the Zinc reactions in Step 3.',
      blocking: true,
    },
    {
      id: 'zinc-naoh-early',
      trigger: 'drop:zinc-granules→tube-d-naoh-mouth',
      condition: { type: 'not', condition: { type: 'stepReached', stepId: 'test-zinc' } },
      message: 'Complete Step 2 (both Litmus indicator tests) before starting the Zinc reactions in Step 3.',
      blocking: true,
    },
    {
      id: 'zinc-hcl-already-added',
      trigger: 'drop:zinc-granules→tube-c-hcl-mouth',
      condition: { type: 'flag', key: 'zincInHCl', equals: true },
      message: 'Zinc granules have already been added to Tube C (HCl).',
      blocking: true,
    },
    {
      id: 'zinc-naoh-already-added',
      trigger: 'drop:zinc-granules→tube-d-naoh-mouth',
      condition: { type: 'flag', key: 'zincInNaOH', equals: true },
      message: 'Zinc granules have already been added to Tube D (NaOH). Warm gently with the Bunsen burner.',
      blocking: true,
    },
    {
      id: 'warm-naoh-without-zinc',
      trigger: 'drop:bunsen-burner→tube-d-naoh-mouth',
      condition: { type: 'flag', key: 'zincInNaOH', equals: false },
      message: 'Add zinc granules into Tube D (NaOH) first before gently warming with the Bunsen burner.',
      blocking: true,
    },
    {
      id: 'warm-naoh-already-done',
      trigger: 'drop:bunsen-burner→tube-d-naoh-mouth',
      condition: { type: 'flag', key: 'naohWarmed', equals: true },
      message: 'Tube D (Zn + NaOH) has already been warmed and is evolving hydrogen gas.',
      blocking: true,
    },
    {
      id: 'splinter-without-zinc',
      trigger: 'drop:burning-splinter→tube-c-hcl-mouth',
      condition: { type: 'flag', key: 'zincInHCl', equals: false },
      message: 'Add zinc granules into Tube C (HCl) first to evolve hydrogen gas before testing with a burning splinter.',
      blocking: true,
    },
    {
      id: 'splinter-hcl-already-tested',
      trigger: 'drop:burning-splinter→tube-c-hcl-mouth',
      condition: { type: 'flag', key: 'splinterTestedHCl', equals: true },
      message: 'Hydrogen gas in Tube C (HCl) has already been confirmed with the burning splinter.',
      blocking: true,
    },
    {
      id: 'splinter-naoh-without-warming',
      trigger: 'drop:burning-splinter→tube-d-naoh-mouth',
      condition: {
        type: 'or',
        conditions: [
          { type: 'flag', key: 'zincInNaOH', equals: false },
          { type: 'flag', key: 'naohWarmed', equals: false },
        ],
      },
      message: 'Add zinc granules to Tube D (NaOH) and warm gently with the Bunsen burner first so hydrogen gas evolves.',
      blocking: true,
    },
    {
      id: 'splinter-naoh-already-tested',
      trigger: 'drop:burning-splinter→tube-d-naoh-mouth',
      condition: { type: 'flag', key: 'splinterTestedNaOH', equals: true },
      message: 'Hydrogen gas in Tube D (NaOH) has already been confirmed with the burning splinter.',
      blocking: true,
    },
    {
      id: 'na2co3-hcl-early',
      trigger: 'drop:na2co3-powder→tube-e-hcl-mouth',
      condition: { type: 'not', condition: { type: 'stepReached', stepId: 'test-carbonate' } },
      message: 'Complete Step 3 (Zinc reactions and H₂ confirmation tests) before starting Step 4.',
      blocking: true,
    },
    {
      id: 'na2co3-naoh-early',
      trigger: 'drop:na2co3-powder→tube-f-naoh-mouth',
      condition: { type: 'not', condition: { type: 'stepReached', stepId: 'test-carbonate' } },
      message: 'Complete Step 3 (Zinc reactions and H₂ confirmation tests) before starting Step 4.',
      blocking: true,
    },
    {
      id: 'na2co3-hcl-already-added',
      trigger: 'drop:na2co3-powder→tube-e-hcl-mouth',
      condition: { type: 'flag', key: 'na2co3InHCl', equals: true },
      message: 'Solid Na₂CO₃ has already been added to Tube E (HCl). Use the Gas Delivery Tube on the Lime Water beaker.',
      blocking: true,
    },
    {
      id: 'na2co3-naoh-already-added',
      trigger: 'drop:na2co3-powder→tube-f-naoh-mouth',
      condition: { type: 'flag', key: 'na2co3InNaOH', equals: true },
      message: 'Solid Na₂CO₃ has already been added to Tube F (NaOH) — no reaction occurs.',
      blocking: true,
    },
    {
      id: 'delivery-tube-without-co2',
      trigger: 'drop:delivery-tube→limewater-mouth',
      condition: { type: 'flag', key: 'na2co3InHCl', equals: false },
      message: 'Add solid Na₂CO₃ to Tube E (HCl) first to generate CO₂ gas. (Na₂CO₃ + NaOH in Tube F produces no CO₂.)',
      blocking: true,
    },
    {
      id: 'delivery-tube-already-used',
      trigger: 'drop:delivery-tube→limewater-mouth',
      condition: { type: 'flag', key: 'limewaterMilky', equals: true },
      message: 'CO₂ gas has already been delivered to the Lime Water beaker and turned it milky.',
      blocking: true,
    },
  ],
};
