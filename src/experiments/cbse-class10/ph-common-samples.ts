/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: Finding the pH of Common Samples
 *  CBSE Class 10 Science — Acids, Bases and Salts (Exp 10.1)
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Determine the approximate pH of:
 *  1. Dilute HCl (Sample A: pH ≈ 1-2, Red)
 *  2. Lemon Juice (Sample B: pH ≈ 2-3, Red-Orange)
 *  3. Dilute Ethanoic Acid / CH₃COOH (Sample C: pH ≈ 3-4, Orange)
 *  4. Distilled Water (Sample D: pH ≈ 7, Green)
 *  5. Dilute Sodium Hydrogen Carbonate / NaHCO₃ (Sample E: pH ≈ 8-9, Blue-Green)
 *  6. Dilute NaOH (Sample F: pH ≈ 13-14, Dark Violet)
 *
 *  Classify each as acidic (pH < 7), neutral (pH = 7) or basic (pH > 7).
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

export const phCommonSamples: ExperimentConfig = {
  id: 'ph-common-samples',
  title: 'Finding the pH of Common Samples',
  subtitle: 'pH Scale: Acids, Bases and Neutral Samples',
  description:
    'Determine the approximate pH of dilute HCl, lemon juice, dilute ethanoic acid, distilled water, dilute NaHCO₃ and dilute NaOH using pH paper on a white glazed tile, and classify each sample as acidic, neutral, or basic.',
  class: 10,
  subject: 'Chemistry',
  chapter: 'Acids, Bases and Salts',
  difficulty: 'easy',
  themeColor: '#0284c7',
  icon: '🧪',
  estimatedMinutes: 20,
  underDevelopment: false,
  adminOnly: false,

  // ── Apparatus ──
  apparatus: [
    {
      id: 'test-tube-stand',
      component: 'TestTubeStand',
      label: 'Test Tube Stand',
      icon: '🧪',
      initialProps: { width: 195, height: 100, slots: 6 },
    },
    {
      id: 'tube-a',
      component: 'TestTube',
      label: 'Clean Test Tube A',
      icon: '🧪',
      showPlacedLabel: false,
      initialProps: { width: 58, height: 170, liquidLevel: 0, label: 'A' },
    },
    {
      id: 'tube-b',
      component: 'TestTube',
      label: 'Clean Test Tube B',
      icon: '🧪',
      showPlacedLabel: false,
      initialProps: { width: 58, height: 170, liquidLevel: 0, label: 'B' },
    },
    {
      id: 'tube-c',
      component: 'TestTube',
      label: 'Clean Test Tube C',
      icon: '🧪',
      showPlacedLabel: false,
      initialProps: { width: 58, height: 170, liquidLevel: 0, label: 'C' },
    },
    {
      id: 'tube-d',
      component: 'TestTube',
      label: 'Clean Test Tube D',
      icon: '🧪',
      showPlacedLabel: false,
      initialProps: { width: 58, height: 170, liquidLevel: 0, label: 'D' },
    },
    {
      id: 'tube-e',
      component: 'TestTube',
      label: 'Clean Test Tube E',
      icon: '🧪',
      showPlacedLabel: false,
      initialProps: { width: 58, height: 170, liquidLevel: 0, label: 'E' },
    },
    {
      id: 'tube-f',
      component: 'TestTube',
      label: 'Clean Test Tube F',
      icon: '🧪',
      showPlacedLabel: false,
      initialProps: { width: 58, height: 170, liquidLevel: 0, label: 'F' },
    },
    {
      id: 'bottle-hcl',
      component: 'ReagentBottle',
      label: 'Sample A: Dilute HCl',
      icon: '🧴',
      initialProps: { width: 46, height: 80, liquidLevel: 0.8, liquidColor: 'rgba(219, 234, 254, 0.85)', label: 'dil. HCl' },
    },
    {
      id: 'bottle-lemon',
      component: 'ReagentBottle',
      label: 'Sample B: Lemon Juice',
      icon: '🍋',
      initialProps: { width: 46, height: 80, liquidLevel: 0.8, liquidColor: 'rgba(254, 240, 138, 0.9)', label: 'Lemon' },
    },
    {
      id: 'bottle-ch3cooh',
      component: 'ReagentBottle',
      label: 'Sample C: Dil. Ethanoic Acid',
      icon: '🧴',
      initialProps: { width: 46, height: 80, liquidLevel: 0.8, liquidColor: 'rgba(226, 232, 240, 0.85)', label: 'CH₃COOH' },
    },
    {
      id: 'bottle-water',
      component: 'ReagentBottle',
      label: 'Sample D: Distilled Water',
      icon: '💧',
      initialProps: { width: 46, height: 80, liquidLevel: 0.8, liquidColor: 'rgba(186, 230, 253, 0.85)', label: 'Dist. H₂O' },
    },
    {
      id: 'bottle-nahco3',
      component: 'ReagentBottle',
      label: 'Sample E: Dil. NaHCO₃ Soln',
      icon: '🧴',
      initialProps: { width: 46, height: 80, liquidLevel: 0.8, liquidColor: 'rgba(204, 251, 241, 0.85)', label: 'NaHCO₃' },
    },
    {
      id: 'bottle-naoh',
      component: 'ReagentBottle',
      label: 'Sample F: Dilute NaOH',
      icon: '🧴',
      initialProps: { width: 46, height: 80, liquidLevel: 0.8, liquidColor: 'rgba(237, 233, 254, 0.85)', label: 'dil. NaOH' },
    },
    {
      id: 'white-tile',
      component: 'WhiteTile',
      label: 'White Tile with pH Paper Strips',
      icon: '📄',
      initialProps: { width: 215, height: 110, label: 'pH Paper Tile (Strips A–F)' },
    },
    {
      id: 'glass-rod',
      component: 'GlassRod',
      label: 'Clean Glass Stirring Rod',
      icon: '🥢',
      initialProps: { width: 14, height: 160 },
    },
  ],

  // ── Drop Zones ──
  dropZones: [
    // 1. Stand Placement Zone on Bench
    {
      id: 'stand-zone',
      label: 'Place Stand on Bench',
      accepts: ['test-tube-stand'],
      position: { x: 21.0, y: 73 },
      size: { width: 34, height: 24 },
      rejectMessage: 'Place the test tube stand on the left bench area.',
    },

    // 2. Test Tube Placement Slots on Stand
    {
      id: 'stand-slot-a',
      label: 'Stand Position A (HCl)',
      accepts: ['tube-a', 'bottle-hcl', 'glass-rod'],
      position: { x: 7.0, y: 63.5 },
      size: { width: 5.2, height: 28 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'test-tube-stand' },
      rejectMessage: 'Place Tube A into Stand Slot A.',
    },
    {
      id: 'stand-slot-b',
      label: 'Stand Position B (Lemon)',
      accepts: ['tube-b', 'bottle-lemon', 'glass-rod'],
      position: { x: 12.5, y: 63.5 },
      size: { width: 5.2, height: 28 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'test-tube-stand' },
      rejectMessage: 'Place Tube B into Stand Slot B.',
    },
    {
      id: 'stand-slot-c',
      label: 'Stand Position C (CH₃COOH)',
      accepts: ['tube-c', 'bottle-ch3cooh', 'glass-rod'],
      position: { x: 18.1, y: 63.5 },
      size: { width: 5.2, height: 28 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'test-tube-stand' },
      rejectMessage: 'Place Tube C into Stand Slot C.',
    },
    {
      id: 'stand-slot-d',
      label: 'Stand Position D (Water)',
      accepts: ['tube-d', 'bottle-water', 'glass-rod'],
      position: { x: 23.9, y: 63.5 },
      size: { width: 5.2, height: 28 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'test-tube-stand' },
      rejectMessage: 'Place Tube D into Stand Slot D.',
    },
    {
      id: 'stand-slot-e',
      label: 'Stand Position E (NaHCO₃)',
      accepts: ['tube-e', 'bottle-nahco3', 'glass-rod'],
      position: { x: 29.5, y: 63.5 },
      size: { width: 5.2, height: 28 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'test-tube-stand' },
      rejectMessage: 'Place Tube E into Stand Slot E.',
    },
    {
      id: 'stand-slot-f',
      label: 'Stand Position F (NaOH)',
      accepts: ['tube-f', 'bottle-naoh', 'glass-rod'],
      position: { x: 35.0, y: 63.5 },
      size: { width: 5.2, height: 28 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'test-tube-stand' },
      rejectMessage: 'Place Tube F into Stand Slot F.',
    },

    // 3. Dedicated Mouth/Filling Drop Zones (Activated once tubes are in place)
    {
      id: 'tube-a-mouth',
      label: 'Into Tube A (Dil. HCl)',
      accepts: ['bottle-hcl', 'glass-rod', 'tube-a'],
      position: { x: 7.0, y: 47.0 },
      size: { width: 5.2, height: 20 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-a' },
      rejectMessage: 'Pour Dilute HCl into Test Tube A.',
    },
    {
      id: 'tube-b-mouth',
      label: 'Into Tube B (Lemon Juice)',
      accepts: ['bottle-lemon', 'glass-rod', 'tube-b'],
      position: { x: 12.5, y: 47.0 },
      size: { width: 5.2, height: 20 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-b' },
      rejectMessage: 'Pour Lemon Juice into Test Tube B.',
    },
    {
      id: 'tube-c-mouth',
      label: 'Into Tube C (CH₃COOH)',
      accepts: ['bottle-ch3cooh', 'glass-rod', 'tube-c'],
      position: { x: 18.1, y: 47.0 },
      size: { width: 5.2, height: 20 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-c' },
      rejectMessage: 'Pour Dilute Ethanoic Acid into Test Tube C.',
    },
    {
      id: 'tube-d-mouth',
      label: 'Into Tube D (Dist. Water)',
      accepts: ['bottle-water', 'glass-rod', 'tube-d'],
      position: { x: 23.9, y: 47.0 },
      size: { width: 5.2, height: 20 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-d' },
      rejectMessage: 'Pour Distilled Water into Test Tube D.',
    },
    {
      id: 'tube-e-mouth',
      label: 'Into Tube E (NaHCO₃)',
      accepts: ['bottle-nahco3', 'glass-rod', 'tube-e'],
      position: { x: 29.5, y: 47.0 },
      size: { width: 5.2, height: 20 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-e' },
      rejectMessage: 'Pour Dilute NaHCO₃ Solution into Test Tube E.',
    },
    {
      id: 'tube-f-mouth',
      label: 'Into Tube F (Dil. NaOH)',
      accepts: ['bottle-naoh', 'glass-rod', 'tube-f'],
      position: { x: 35.0, y: 47.0 },
      size: { width: 5.2, height: 20 },
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-f' },
      rejectMessage: 'Pour Dilute NaOH into Test Tube F.',
    },

    // 4. White Glazed Porcelain Tile Drop Zone on Bench
    {
      id: 'tile-zone',
      label: 'Place White Tile on Bench',
      accepts: ['white-tile', 'glass-rod'],
      position: { x: 78.0, y: 72 },
      size: { width: 26, height: 24 },
      rejectMessage: 'Place the white glazed tile on the right bench area, then use the Glass Rod to transfer sample drops.',
    },

    // 5. Glass Rod Rinse Station (Clean Distilled Water Beaker)
    {
      id: 'rinse-station-zone',
      label: 'Rinse Glass Rod in Clean Water',
      accepts: ['glass-rod'],
      position: { x: 49.0, y: 74 },
      size: { width: 11, height: 22 },
      rejectMessage: 'Use the Rinse Water beaker to clean the glass rod between samples.',
    },
  ],

  bench: {
    backgroundElements: [
      {
        component: 'PHColorChart',
        position: { x: 77, y: 22 },
        scale: 0.85,
      },
      {
        component: 'Beaker',
        position: { x: 49.0, y: 74 },
        scale: 0.72,
        props: {
          width: 68,
          height: 84,
          liquidLevel: 0.65,
          liquidColor: 'rgba(186, 230, 253, 0.6)',
          label: 'Rinse Water',
        },
      },
    ],
  },

  // ── Steps ──
  steps: [
    {
      id: 'setup-stand-tubes',
      label: '1. Arrange Stand & Place Test Tubes A–F',
      instruction:
        'Place the test tube stand on the bench, then place all 6 clean test tubes into their corresponding positions labelled A, B, C, D, E, and F.',
      requiredActions: [
        'place-stand',
        'place-tube-a',
        'place-tube-b',
        'place-tube-c',
        'place-tube-d',
        'place-tube-e',
        'place-tube-f',
      ],
      type: 'lab',
    },
    {
      id: 'add-samples',
      label: '2. Add 2 mL Sample Solutions into Tubes A–F',
      instruction:
        'Add ~2 mL of each sample solution from its reagent bottle into its correctly labelled test tube (A: Dil. HCl, B: Lemon Juice, C: Dil. Ethanoic Acid, D: Distilled Water, E: Dil. NaHCO₃, F: Dil. NaOH).',
      requiredActions: [
        'fill-tube-a',
        'fill-tube-b',
        'fill-tube-c',
        'fill-tube-d',
        'fill-tube-e',
        'fill-tube-f',
      ],
      type: 'lab',
    },
    {
      id: 'prepare-tile',
      label: '3. Prepare White Glazed Tile with pH Paper',
      instruction:
        'Place the clean white glazed porcelain tile with 6 dry pH paper strips (strips A, B, C, D, E, and F) on the right bench area.',
      requiredActions: ['place-tile'],
      type: 'lab',
    },
    {
      id: 'test-samples-ph',
      label: '4. Transfer Samples to pH Paper Strips A–F',
      instruction:
        'Select or drag the Clean Glass Stirring Rod to collect a drop from a filled test tube (A–F), transfer it onto the White Glazed Tile to wet its corresponding strip, and rinse the glass rod in the Rinse Water beaker before testing the next sample.',
      requiredActions: [
        'test-a',
        'test-b',
        'test-c',
        'test-d',
        'test-e',
        'test-f',
      ],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: '5. Observe, Compare with Chart & Classify',
      instruction:
        'Compare the developed color on each pH strip with the Standard pH Color Reference Chart. Record the approximate pH and classify each solution as Acidic (1), Neutral (2), or Basic (3).',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: '6. Lab Evaluation & Viva Voce Quiz',
      instruction: 'Review your laboratory accuracy, scoring breakdown, and viva voce quiz performance.',
      requiredActions: [],
      type: 'results',
    },
  ],

  // ── Interactions ──
  interactions: [
    // Step 1: Placing stand and tubes
    {
      id: 'act-place-stand',
      trigger: { type: 'drop', source: 'test-tube-stand', target: 'stand-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'test-tube-stand', zoneId: 'stand-zone' },
        { type: 'setFlag', key: 'standPlaced', value: true },
      ],
      completesAction: 'place-stand',
    },
    {
      id: 'act-place-tube-a',
      trigger: { type: 'drop', source: 'tube-a', target: 'stand-slot-a' },
      conditions: [{ type: 'flag', key: 'standPlaced', equals: true }],
      blockMessage: 'Place the test tube stand on the bench first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-a', zoneId: 'stand-slot-a' },
        { type: 'setFlag', key: 'tubeAPlaced', value: true },
      ],
      completesAction: 'place-tube-a',
    },
    {
      id: 'act-place-tube-b',
      trigger: { type: 'drop', source: 'tube-b', target: 'stand-slot-b' },
      conditions: [{ type: 'flag', key: 'standPlaced', equals: true }],
      blockMessage: 'Place the test tube stand on the bench first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-b', zoneId: 'stand-slot-b' },
        { type: 'setFlag', key: 'tubeBPlaced', value: true },
      ],
      completesAction: 'place-tube-b',
    },
    {
      id: 'act-place-tube-c',
      trigger: { type: 'drop', source: 'tube-c', target: 'stand-slot-c' },
      conditions: [{ type: 'flag', key: 'standPlaced', equals: true }],
      blockMessage: 'Place the test tube stand on the bench first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-c', zoneId: 'stand-slot-c' },
        { type: 'setFlag', key: 'tubeCPlaced', value: true },
      ],
      completesAction: 'place-tube-c',
    },
    {
      id: 'act-place-tube-d',
      trigger: { type: 'drop', source: 'tube-d', target: 'stand-slot-d' },
      conditions: [{ type: 'flag', key: 'standPlaced', equals: true }],
      blockMessage: 'Place the test tube stand on the bench first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-d', zoneId: 'stand-slot-d' },
        { type: 'setFlag', key: 'tubeDPlaced', value: true },
      ],
      completesAction: 'place-tube-d',
    },
    {
      id: 'act-place-tube-e',
      trigger: { type: 'drop', source: 'tube-e', target: 'stand-slot-e' },
      conditions: [{ type: 'flag', key: 'standPlaced', equals: true }],
      blockMessage: 'Place the test tube stand on the bench first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-e', zoneId: 'stand-slot-e' },
        { type: 'setFlag', key: 'tubeEPlaced', value: true },
      ],
      completesAction: 'place-tube-e',
    },
    {
      id: 'act-place-tube-f',
      trigger: { type: 'drop', source: 'tube-f', target: 'stand-slot-f' },
      conditions: [{ type: 'flag', key: 'standPlaced', equals: true }],
      blockMessage: 'Place the test tube stand on the bench first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-f', zoneId: 'stand-slot-f' },
        { type: 'setFlag', key: 'tubeFPlaced', value: true },
      ],
      completesAction: 'place-tube-f',
    },

    // Step 2: Adding ~2 mL of each sample solution into Tubes A-F (Mouth & Slot triggers)
    {
      id: 'act-fill-a-mouth',
      trigger: { type: 'drop', source: 'bottle-hcl', target: 'tube-a-mouth' },
      conditions: [{ type: 'flag', key: 'tubeAPlaced', equals: true }],
      blockMessage: 'Position Test Tube A in the stand before adding Dilute HCl.',
      effects: [
        { type: 'setFlag', key: 'filledA', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'liquidColor', value: 'rgba(219, 234, 254, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-hcl', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-a',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringHcl' },
    },
    {
      id: 'act-fill-a-slot',
      trigger: { type: 'drop', source: 'bottle-hcl', target: 'stand-slot-a' },
      conditions: [{ type: 'flag', key: 'tubeAPlaced', equals: true }],
      blockMessage: 'Position Test Tube A in the stand before adding Dilute HCl.',
      effects: [
        { type: 'setFlag', key: 'filledA', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-a', prop: 'liquidColor', value: 'rgba(219, 234, 254, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-hcl', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-a',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringHcl' },
    },

    {
      id: 'act-fill-b-mouth',
      trigger: { type: 'drop', source: 'bottle-lemon', target: 'tube-b-mouth' },
      conditions: [{ type: 'flag', key: 'tubeBPlaced', equals: true }],
      blockMessage: 'Position Test Tube B in the stand before adding Lemon Juice.',
      effects: [
        { type: 'setFlag', key: 'filledB', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'liquidColor', value: 'rgba(254, 240, 138, 0.9)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-lemon', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-b',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringLemon' },
    },
    {
      id: 'act-fill-b-slot',
      trigger: { type: 'drop', source: 'bottle-lemon', target: 'stand-slot-b' },
      conditions: [{ type: 'flag', key: 'tubeBPlaced', equals: true }],
      blockMessage: 'Position Test Tube B in the stand before adding Lemon Juice.',
      effects: [
        { type: 'setFlag', key: 'filledB', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-b', prop: 'liquidColor', value: 'rgba(254, 240, 138, 0.9)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-lemon', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-b',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringLemon' },
    },

    {
      id: 'act-fill-c-mouth',
      trigger: { type: 'drop', source: 'bottle-ch3cooh', target: 'tube-c-mouth' },
      conditions: [{ type: 'flag', key: 'tubeCPlaced', equals: true }],
      blockMessage: 'Position Test Tube C in the stand before adding Dilute Ethanoic Acid.',
      effects: [
        { type: 'setFlag', key: 'filledC', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-ch3cooh', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-c',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringCH3COOH' },
    },
    {
      id: 'act-fill-c-slot',
      trigger: { type: 'drop', source: 'bottle-ch3cooh', target: 'stand-slot-c' },
      conditions: [{ type: 'flag', key: 'tubeCPlaced', equals: true }],
      blockMessage: 'Position Test Tube C in the stand before adding Dilute Ethanoic Acid.',
      effects: [
        { type: 'setFlag', key: 'filledC', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-c', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-ch3cooh', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-c',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringCH3COOH' },
    },

    {
      id: 'act-fill-d-mouth',
      trigger: { type: 'drop', source: 'bottle-water', target: 'tube-d-mouth' },
      conditions: [{ type: 'flag', key: 'tubeDPlaced', equals: true }],
      blockMessage: 'Position Test Tube D in the stand before adding Distilled Water.',
      effects: [
        { type: 'setFlag', key: 'filledD', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'liquidColor', value: 'rgba(186, 230, 253, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-water', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-d',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringWater' },
    },
    {
      id: 'act-fill-d-slot',
      trigger: { type: 'drop', source: 'bottle-water', target: 'stand-slot-d' },
      conditions: [{ type: 'flag', key: 'tubeDPlaced', equals: true }],
      blockMessage: 'Position Test Tube D in the stand before adding Distilled Water.',
      effects: [
        { type: 'setFlag', key: 'filledD', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-d', prop: 'liquidColor', value: 'rgba(186, 230, 253, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-water', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-d',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringWater' },
    },

    {
      id: 'act-fill-e-mouth',
      trigger: { type: 'drop', source: 'bottle-nahco3', target: 'tube-e-mouth' },
      conditions: [{ type: 'flag', key: 'tubeEPlaced', equals: true }],
      blockMessage: 'Position Test Tube E in the stand before adding Dilute NaHCO₃ Solution.',
      effects: [
        { type: 'setFlag', key: 'filledE', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-e', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-e', prop: 'liquidColor', value: 'rgba(204, 251, 241, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-nahco3', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-e',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringNaHCO3' },
    },
    {
      id: 'act-fill-e-slot',
      trigger: { type: 'drop', source: 'bottle-nahco3', target: 'stand-slot-e' },
      conditions: [{ type: 'flag', key: 'tubeEPlaced', equals: true }],
      blockMessage: 'Position Test Tube E in the stand before adding Dilute NaHCO₃ Solution.',
      effects: [
        { type: 'setFlag', key: 'filledE', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-e', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-e', prop: 'liquidColor', value: 'rgba(204, 251, 241, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-nahco3', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-e',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringNaHCO3' },
    },

    {
      id: 'act-fill-f-mouth',
      trigger: { type: 'drop', source: 'bottle-naoh', target: 'tube-f-mouth' },
      conditions: [{ type: 'flag', key: 'tubeFPlaced', equals: true }],
      blockMessage: 'Position Test Tube F in the stand before adding Dilute NaOH.',
      effects: [
        { type: 'setFlag', key: 'filledF', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-f', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-f', prop: 'liquidColor', value: 'rgba(237, 233, 254, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-naoh', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-f',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringNaOH' },
    },
    {
      id: 'act-fill-f-slot',
      trigger: { type: 'drop', source: 'bottle-naoh', target: 'stand-slot-f' },
      conditions: [{ type: 'flag', key: 'tubeFPlaced', equals: true }],
      blockMessage: 'Position Test Tube F in the stand before adding Dilute NaOH.',
      effects: [
        { type: 'setFlag', key: 'filledF', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-f', prop: 'liquidLevel', value: 0.55 },
        { type: 'setApparatusProp', apparatusId: 'tube-f', prop: 'liquidColor', value: 'rgba(237, 233, 254, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'bottle-naoh', prop: 'liquidLevel', value: 0.5 },
      ],
      completesAction: 'fill-tube-f',
      animation: { type: 'pour', durationMs: 1200, animatingFlag: 'isPouringNaOH' },
    },

    // Step 3: Preparing white tile with pH paper strips
    {
      id: 'act-place-tile',
      trigger: { type: 'drop', source: 'white-tile', target: 'tile-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'white-tile', zoneId: 'tile-zone' },
        { type: 'setFlag', key: 'tilePlaced', value: true },
      ],
      completesAction: 'place-tile',
    },

    // Step 4: Glass rod collection, sample transfer onto pH paper strips, and rinsing
    // 4A. Collect 1 drop from a filled Test Tube mouth (or stand slot) onto the clean glass rod
    ...(['a', 'b', 'c', 'd', 'e', 'f'] as const).flatMap((letter) => {
      const upper = letter.toUpperCase();
      const tubeFlag = `tube${upper}Placed`;
      const filledFlag = `filled${upper}`;
      const testedFlag = `tested${upper}`;
      const rodFlag = `rodHas${upper}`;
      const sampleNames: Record<typeof letter, string> = {
        a: 'Dilute HCl',
        b: 'Lemon Juice',
        c: 'Dilute Ethanoic Acid',
        d: 'Distilled Water',
        e: 'Dilute NaHCO₃ Solution',
        f: 'Dilute NaOH',
      };
      const otherRodFlags = (['A', 'B', 'C', 'D', 'E', 'F'] as const)
        .filter((l) => l !== upper)
        .map((l) => ({ type: 'flag' as const, key: `rodHas${l}`, equals: false }));

      const makeCollect = (target: string, suffix: string) => ({
        id: `act-collect-${letter}-${suffix}`,
        trigger: { type: 'drop' as const, source: 'glass-rod', target },
        conditions: [
          { type: 'flag' as const, key: 'tilePlaced', equals: true },
          { type: 'flag' as const, key: tubeFlag, equals: true },
          { type: 'flag' as const, key: filledFlag, equals: true },
          { type: 'flag' as const, key: testedFlag, equals: false },
          { type: 'flag' as const, key: 'rodNeedsRinse', equals: false },
          { type: 'flag' as const, key: rodFlag, equals: false },
          ...otherRodFlags,
        ],
        blockMessage: `Ensure Tube ${upper} contains ${sampleNames[letter]}, the White Tile is placed, and the Glass Rod is clean and rinsed.`,
        effects: [
          { type: 'setFlag' as const, key: rodFlag, value: true },
          { type: 'setFlag' as const, key: 'rodClean', value: false },
        ],
        animation: { type: 'collect' as const, durationMs: 950, animatingFlag: `isCollecting${upper}` },
      });

      return [
        makeCollect(`tube-${letter}-mouth`, 'mouth'),
        makeCollect(`stand-slot-${letter}`, 'slot'),
      ];
    }),

    // 4B. Transfer collected drop from glass rod onto the corresponding pH strip on the White Glazed Tile
    {
      id: 'act-test-a',
      trigger: { type: 'drop', source: 'glass-rod', target: 'tile-zone' },
      conditions: [
        { type: 'flag', key: 'tilePlaced', equals: true },
        { type: 'flag', key: 'rodHasA', equals: true },
        { type: 'flag', key: 'rodNeedsRinse', equals: false },
        { type: 'flag', key: 'testedA', equals: false },
      ],
      blockMessage: 'Dip the clean glass rod into a filled test tube (A–F) first to collect a drop of sample.',
      effects: [
        { type: 'setFlag', key: 'testedA', value: true },
        { type: 'setFlag', key: 'testedHCl', value: true },
        { type: 'setFlag', key: 'rodHasA', value: false },
        { type: 'setFlag', key: 'rodNeedsRinse', value: true },
      ],
      completesAction: 'test-a',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingA' },
    },
    {
      id: 'act-test-b',
      trigger: { type: 'drop', source: 'glass-rod', target: 'tile-zone' },
      conditions: [
        { type: 'flag', key: 'tilePlaced', equals: true },
        { type: 'flag', key: 'rodHasB', equals: true },
        { type: 'flag', key: 'rodNeedsRinse', equals: false },
        { type: 'flag', key: 'testedB', equals: false },
      ],
      blockMessage: 'Dip the clean glass rod into a filled test tube (A–F) first to collect a drop of sample.',
      effects: [
        { type: 'setFlag', key: 'testedB', value: true },
        { type: 'setFlag', key: 'testedLemon', value: true },
        { type: 'setFlag', key: 'rodHasB', value: false },
        { type: 'setFlag', key: 'rodNeedsRinse', value: true },
      ],
      completesAction: 'test-b',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingB' },
    },
    {
      id: 'act-test-c',
      trigger: { type: 'drop', source: 'glass-rod', target: 'tile-zone' },
      conditions: [
        { type: 'flag', key: 'tilePlaced', equals: true },
        { type: 'flag', key: 'rodHasC', equals: true },
        { type: 'flag', key: 'rodNeedsRinse', equals: false },
        { type: 'flag', key: 'testedC', equals: false },
      ],
      blockMessage: 'Dip the clean glass rod into a filled test tube (A–F) first to collect a drop of sample.',
      effects: [
        { type: 'setFlag', key: 'testedC', value: true },
        { type: 'setFlag', key: 'testedCH3COOH', value: true },
        { type: 'setFlag', key: 'rodHasC', value: false },
        { type: 'setFlag', key: 'rodNeedsRinse', value: true },
      ],
      completesAction: 'test-c',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingC' },
    },
    {
      id: 'act-test-d',
      trigger: { type: 'drop', source: 'glass-rod', target: 'tile-zone' },
      conditions: [
        { type: 'flag', key: 'tilePlaced', equals: true },
        { type: 'flag', key: 'rodHasD', equals: true },
        { type: 'flag', key: 'rodNeedsRinse', equals: false },
        { type: 'flag', key: 'testedD', equals: false },
      ],
      blockMessage: 'Dip the clean glass rod into a filled test tube (A–F) first to collect a drop of sample.',
      effects: [
        { type: 'setFlag', key: 'testedD', value: true },
        { type: 'setFlag', key: 'testedWater', value: true },
        { type: 'setFlag', key: 'rodHasD', value: false },
        { type: 'setFlag', key: 'rodNeedsRinse', value: true },
      ],
      completesAction: 'test-d',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingD' },
    },
    {
      id: 'act-test-e',
      trigger: { type: 'drop', source: 'glass-rod', target: 'tile-zone' },
      conditions: [
        { type: 'flag', key: 'tilePlaced', equals: true },
        { type: 'flag', key: 'rodHasE', equals: true },
        { type: 'flag', key: 'rodNeedsRinse', equals: false },
        { type: 'flag', key: 'testedE', equals: false },
      ],
      blockMessage: 'Dip the clean glass rod into a filled test tube (A–F) first to collect a drop of sample.',
      effects: [
        { type: 'setFlag', key: 'testedE', value: true },
        { type: 'setFlag', key: 'testedNaHCO3', value: true },
        { type: 'setFlag', key: 'rodHasE', value: false },
        { type: 'setFlag', key: 'rodNeedsRinse', value: true },
      ],
      completesAction: 'test-e',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingE' },
    },
    {
      id: 'act-test-f',
      trigger: { type: 'drop', source: 'glass-rod', target: 'tile-zone' },
      conditions: [
        { type: 'flag', key: 'tilePlaced', equals: true },
        { type: 'flag', key: 'rodHasF', equals: true },
        { type: 'flag', key: 'rodNeedsRinse', equals: false },
        { type: 'flag', key: 'testedF', equals: false },
      ],
      blockMessage: 'Dip the clean glass rod into a filled test tube (A–F) first to collect a drop of sample.',
      effects: [
        { type: 'setFlag', key: 'testedF', value: true },
        { type: 'setFlag', key: 'testedNaOH', value: true },
        { type: 'setFlag', key: 'rodHasF', value: false },
        { type: 'setFlag', key: 'rodNeedsRinse', value: true },
      ],
      completesAction: 'test-f',
      animation: { type: 'color-change', durationMs: 1100, animatingFlag: 'isTestingF' },
    },

    // 4C. Clean / rinse the glass rod in the Rinse Water beaker
    {
      id: 'act-rinse-rod',
      trigger: { type: 'drop', source: 'glass-rod', target: 'rinse-station-zone' },
      effects: [
        { type: 'setFlag', key: 'rodHasA', value: false },
        { type: 'setFlag', key: 'rodHasB', value: false },
        { type: 'setFlag', key: 'rodHasC', value: false },
        { type: 'setFlag', key: 'rodHasD', value: false },
        { type: 'setFlag', key: 'rodHasE', value: false },
        { type: 'setFlag', key: 'rodHasF', value: false },
        { type: 'setFlag', key: 'rodNeedsRinse', value: false },
        { type: 'setFlag', key: 'rodClean', value: true },
      ],
      animation: { type: 'rinse', durationMs: 900, animatingFlag: 'isRinsingRod' },
    },
  ],

  // ── Chemistry ──
  chemistry: {
    reaction: 'pH = -log₁₀[H⁺]',
    reactionType: 'pH Measurement & Classification',
    constants: {
      pH_HCl: 1.0,
      pH_Lemon: 2.5,
      pH_CH3COOH: 3.5,
      pH_Water: 7.0,
      pH_NaHCO3: 8.5,
      pH_NaOH: 13.0,
    },
  },

  // ── Calculation / Observation Form ──
  calculation: {
    title: 'pH Readings and Acid-Base Classification',
    instruction:
      'Enter the observed pH value from the color chart for each sample, and classify its Nature: 1 = Acidic (pH < 7), 2 = Neutral (pH = 7), 3 = Basic (pH > 7).',
    fields: [
      {
        id: 'ph_hcl',
        label: 'Approximate pH of Dilute HCl (Sample A)',
        unit: 'pH',
        expectedValue: 1.0,
        tolerance: 1.0,
        toleranceType: 'absolute',
        helperText: 'Strong mineral acid; turns pH paper red (pH ≈ 1)',
      },
      {
        id: 'nature_hcl',
        label: 'Nature of Dilute HCl (1 = Acidic, 2 = Neutral, 3 = Basic)',
        unit: '',
        expectedValue: 1,
        tolerance: 0.1,
        toleranceType: 'absolute',
      },
      {
        id: 'ph_lemon',
        label: 'Approximate pH of Lemon Juice (Sample B)',
        unit: 'pH',
        expectedValue: 2.5,
        tolerance: 1.0,
        toleranceType: 'absolute',
        helperText: 'Contains citric acid; turns pH paper red-orange (pH ≈ 2 to 3)',
      },
      {
        id: 'nature_lemon',
        label: 'Nature of Lemon Juice (1 = Acidic, 2 = Neutral, 3 = Basic)',
        unit: '',
        expectedValue: 1,
        tolerance: 0.1,
        toleranceType: 'absolute',
      },
      {
        id: 'ph_ch3cooh',
        label: 'Approximate pH of Dilute Ethanoic Acid (Sample C)',
        unit: 'pH',
        expectedValue: 3.5,
        tolerance: 1.0,
        toleranceType: 'absolute',
        helperText: 'Weak organic acid; turns pH paper orange (pH ≈ 3 to 4)',
      },
      {
        id: 'nature_ch3cooh',
        label: 'Nature of Ethanoic Acid (1 = Acidic, 2 = Neutral, 3 = Basic)',
        unit: '',
        expectedValue: 1,
        tolerance: 0.1,
        toleranceType: 'absolute',
      },
      {
        id: 'ph_water',
        label: 'Approximate pH of Distilled Water (Sample D)',
        unit: 'pH',
        expectedValue: 7.0,
        tolerance: 1.0,
        toleranceType: 'absolute',
        helperText: 'Pure neutral liquid; turns pH paper green (pH ≈ 7)',
      },
      {
        id: 'nature_water',
        label: 'Nature of Distilled Water (1 = Acidic, 2 = Neutral, 3 = Basic)',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
      },
      {
        id: 'ph_nahco3',
        label: 'Approximate pH of Dilute NaHCO₃ Solution (Sample E)',
        unit: 'pH',
        expectedValue: 8.5,
        tolerance: 1.0,
        toleranceType: 'absolute',
        helperText: 'Mild basic salt solution; turns pH paper blue-green (pH ≈ 8 to 9)',
      },
      {
        id: 'nature_nahco3',
        label: 'Nature of NaHCO₃ Solution (1 = Acidic, 2 = Neutral, 3 = Basic)',
        unit: '',
        expectedValue: 3,
        tolerance: 0.1,
        toleranceType: 'absolute',
      },
      {
        id: 'ph_naoh',
        label: 'Approximate pH of Dilute NaOH (Sample F)',
        unit: 'pH',
        expectedValue: 13.0,
        tolerance: 1.0,
        toleranceType: 'absolute',
        helperText: 'Strong alkali; turns pH paper dark violet (pH ≈ 13 to 14)',
      },
      {
        id: 'nature_naoh',
        label: 'Nature of Dilute NaOH (1 = Acidic, 2 = Neutral, 3 = Basic)',
        unit: '',
        expectedValue: 3,
        tolerance: 0.1,
        toleranceType: 'absolute',
      },
    ],
  },

  // ── Viva Voce ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: 'What does pH value primarily represent in an aqueous solution?',
        options: [
          'Concentration of hydroxide ions only',
          'Negative logarithm of hydrogen ion concentration [-log₁₀[H⁺]]',
          'Boiling point elevation of the solution',
          'Molar mass of the solute',
        ],
        correctIndex: 1,
        explanation: 'pH is defined as pH = −log₁₀[H⁺]. A lower numerical pH indicates a higher concentration of hydronium [H⁺/H₃O⁺] ions.',
      },
      {
        id: 'q2',
        question: 'Which of the six tested samples exhibits the lowest pH value (strongest acid)?',
        options: [
          'Distilled water',
          'Lemon juice',
          'Dilute hydrochloric acid (HCl)',
          'Dilute ethanoic acid (CH₃COOH)',
        ],
        correctIndex: 2,
        explanation: 'Dilute HCl is a strong mineral acid that completely dissociates in water, giving a pH around 1.0.',
      },
      {
        id: 'q3',
        question: 'Why does dilute ethanoic acid (CH₃COOH) have a higher pH than dilute HCl of equal molarity?',
        options: [
          'Ethanoic acid is a weak acid that ionises only partially in aqueous solution',
          'Ethanoic acid produces more H⁺ ions per litre than HCl',
          'Ethanoic acid is an inorganic salt',
          'Ethanoic acid is completely neutral',
        ],
        correctIndex: 0,
        explanation: 'Ethanoic acid is a weak organic acid with incomplete dissociation, producing fewer H⁺ ions and hence a higher pH (≈ 3.5) compared to HCl (≈ 1.0).',
      },
      {
        id: 'q4',
        question: 'What is the nature of an aqueous solution of sodium hydrogen carbonate (NaHCO₃)?',
        options: [
          'Strongly acidic (pH ≈ 1)',
          'Weakly acidic (pH ≈ 4)',
          'Neutral (pH = 7)',
          'Weakly basic (pH ≈ 8.5)',
        ],
        correctIndex: 3,
        explanation: 'NaHCO₃ is a salt formed from a strong base (NaOH) and a weak acid (H₂CO₃). Anionic hydrolysis produces excess OH⁻ ions, rendering it weakly basic.',
      },
    ],
  },

  // ── Scoring ──
  scoring: [
    {
      name: 'Apparatus Setup & Test Tube Placement',
      maxPoints: 20,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Test tube stand placed on bench', points: 4, flag: 'standPlaced' },
          { label: 'Tubes A, B, C placed in stand', points: 8, action: 'place-tube-c' },
          { label: 'Tubes D, E, F placed in stand', points: 8, action: 'place-tube-f' },
        ],
      },
    },
    {
      name: 'Sample Preparation & White Tile Setup',
      maxPoints: 20,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Sample solutions added to Tubes A–C', points: 7, action: 'fill-tube-c' },
          { label: 'Sample solutions added to Tubes D–F', points: 7, action: 'fill-tube-f' },
          { label: 'White glazed tile with pH strips positioned', points: 6, flag: 'tilePlaced' },
        ],
      },
    },
    {
      name: 'pH Paper Testing & Color Development',
      maxPoints: 30,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Sample A (HCl) tested on Strip A (Red)', points: 5, flag: 'testedA' },
          { label: 'Sample B (Lemon) tested on Strip B (Orange-Red)', points: 5, flag: 'testedB' },
          { label: 'Sample C (CH₃COOH) tested on Strip C (Orange)', points: 5, flag: 'testedC' },
          { label: 'Sample D (Water) tested on Strip D (Green)', points: 5, flag: 'testedD' },
          { label: 'Sample E (NaHCO₃) tested on Strip E (Blue-Green)', points: 5, flag: 'testedE' },
          { label: 'Sample F (NaOH) tested on Strip F (Dark Violet)', points: 5, flag: 'testedF' },
        ],
      },
    },
    {
      name: 'Observations & Classification Accuracy',
      maxPoints: 20,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Dilute HCl pH ≈ 1 ± 1 & classified Acidic', points: 4, calcFieldId: 'nature_hcl', expectedValue: 1, tolerance: 0.1 },
          { label: 'Lemon juice pH ≈ 2.5 ± 1 & classified Acidic', points: 3, calcFieldId: 'nature_lemon', expectedValue: 1, tolerance: 0.1 },
          { label: 'Ethanoic acid pH ≈ 3.5 ± 1 & classified Acidic', points: 3, calcFieldId: 'nature_ch3cooh', expectedValue: 1, tolerance: 0.1 },
          { label: 'Distilled water pH ≈ 7 ± 1 & classified Neutral', points: 3, calcFieldId: 'nature_water', expectedValue: 2, tolerance: 0.1 },
          { label: 'Dilute NaHCO₃ pH ≈ 8.5 ± 1 & classified Basic', points: 3, calcFieldId: 'nature_nahco3', expectedValue: 3, tolerance: 0.1 },
          { label: 'Dilute NaOH pH ≈ 13 ± 1 & classified Basic', points: 4, calcFieldId: 'nature_naoh', expectedValue: 3, tolerance: 0.1 },
        ],
      },
    },
    {
      name: 'Viva Voce Examination',
      maxPoints: 10,
      evaluator: { type: 'vivaQuiz' },
    },
  ],

  // ── Validation Rules ──
  validation: [
    // Step 1: Cannot place test tubes before stand is placed
    ...(['a', 'b', 'c', 'd', 'e', 'f'] as const).map((letter) => ({
      id: `place-tube-without-stand-${letter}`,
      trigger: `drop:tube-${letter}→stand-slot-${letter}`,
      condition: { type: 'flag' as const, key: 'standPlaced', equals: false },
      message: 'Place the test tube stand on the bench first before placing test tubes.',
      blocking: true,
    })),

    // Step 2: Cannot add sample before tube is placed (both mouth & stand-slot)
    {
      id: 'add-sample-without-tube-a',
      trigger: 'drop:bottle-hcl→tube-a-mouth',
      condition: { type: 'flag', key: 'tubeAPlaced', equals: false },
      message: 'Place Test Tube A in the stand before adding Dilute HCl.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-a-slot',
      trigger: 'drop:bottle-hcl→stand-slot-a',
      condition: { type: 'flag', key: 'tubeAPlaced', equals: false },
      message: 'Place Test Tube A in the stand before adding Dilute HCl.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-b',
      trigger: 'drop:bottle-lemon→tube-b-mouth',
      condition: { type: 'flag', key: 'tubeBPlaced', equals: false },
      message: 'Place Test Tube B in the stand before adding Lemon Juice.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-b-slot',
      trigger: 'drop:bottle-lemon→stand-slot-b',
      condition: { type: 'flag', key: 'tubeBPlaced', equals: false },
      message: 'Place Test Tube B in the stand before adding Lemon Juice.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-c',
      trigger: 'drop:bottle-ch3cooh→tube-c-mouth',
      condition: { type: 'flag', key: 'tubeCPlaced', equals: false },
      message: 'Place Test Tube C in the stand before adding Dilute Ethanoic Acid.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-c-slot',
      trigger: 'drop:bottle-ch3cooh→stand-slot-c',
      condition: { type: 'flag', key: 'tubeCPlaced', equals: false },
      message: 'Place Test Tube C in the stand before adding Dilute Ethanoic Acid.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-d',
      trigger: 'drop:bottle-water→tube-d-mouth',
      condition: { type: 'flag', key: 'tubeDPlaced', equals: false },
      message: 'Place Test Tube D in the stand before adding Distilled Water.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-d-slot',
      trigger: 'drop:bottle-water→stand-slot-d',
      condition: { type: 'flag', key: 'tubeDPlaced', equals: false },
      message: 'Place Test Tube D in the stand before adding Distilled Water.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-e',
      trigger: 'drop:bottle-nahco3→tube-e-mouth',
      condition: { type: 'flag', key: 'tubeEPlaced', equals: false },
      message: 'Place Test Tube E in the stand before adding Dilute NaHCO₃.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-e-slot',
      trigger: 'drop:bottle-nahco3→stand-slot-e',
      condition: { type: 'flag', key: 'tubeEPlaced', equals: false },
      message: 'Place Test Tube E in the stand before adding Dilute NaHCO₃.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-f',
      trigger: 'drop:bottle-naoh→tube-f-mouth',
      condition: { type: 'flag', key: 'tubeFPlaced', equals: false },
      message: 'Place Test Tube F in the stand before adding Dilute NaOH.',
      blocking: true,
    },
    {
      id: 'add-sample-without-tube-f-slot',
      trigger: 'drop:bottle-naoh→stand-slot-f',
      condition: { type: 'flag', key: 'tubeFPlaced', equals: false },
      message: 'Place Test Tube F in the stand before adding Dilute NaOH.',
      blocking: true,
    },

    // Step 4: Glass rod transfer & cross-contamination guards
    {
      id: 'test-tile-without-tile',
      trigger: 'drop:glass-rod→tile-zone',
      condition: { type: 'flag', key: 'tilePlaced', equals: false },
      message: 'Place the White Glazed Tile with pH paper strips on the bench first (Step 3).',
      blocking: true,
    },
    {
      id: 'test-tile-rod-needs-rinse',
      trigger: 'drop:glass-rod→tile-zone',
      condition: { type: 'flag', key: 'rodNeedsRinse', equals: true },
      message: 'Rinse the glass rod in the Rinse Water beaker before testing another sample.',
      blocking: true,
    },
    {
      id: 'test-tile-without-sample',
      trigger: 'drop:glass-rod→tile-zone',
      condition: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'rodHasA', equals: false },
          { type: 'flag', key: 'rodHasB', equals: false },
          { type: 'flag', key: 'rodHasC', equals: false },
          { type: 'flag', key: 'rodHasD', equals: false },
          { type: 'flag', key: 'rodHasE', equals: false },
          { type: 'flag', key: 'rodHasF', equals: false },
        ],
      },
      message: 'Dip the clean glass rod into a filled test tube (A–F) first to collect a drop of sample.',
      blocking: true,
    },

    ...(['a', 'b', 'c', 'd', 'e', 'f'] as const).flatMap((letter) => {
      const upper = letter.toUpperCase();
      const sampleNames: Record<typeof letter, string> = {
        a: 'Dilute HCl',
        b: 'Lemon Juice',
        c: 'Dilute Ethanoic Acid',
        d: 'Distilled Water',
        e: 'Dilute NaHCO₃ Solution',
        f: 'Dilute NaOH',
      };
      const anyRodSample = {
        type: 'or' as const,
        conditions: (['A', 'B', 'C', 'D', 'E', 'F'] as const).map((l) => ({
          type: 'flag' as const,
          key: `rodHas${l}`,
          equals: true,
        })),
      };

      const rulesForTarget = (target: string, suffix: string) => [
        {
          id: `collect-empty-tube-${letter}-${suffix}`,
          trigger: `drop:glass-rod→${target}`,
          condition: { type: 'flag' as const, key: `filled${upper}`, equals: false },
          message: `Test Tube ${upper} is empty. Add ${sampleNames[letter]} (Sample ${upper}) into Tube ${upper} first.`,
          blocking: true,
        },
        {
          id: `collect-before-tile-${letter}-${suffix}`,
          trigger: `drop:glass-rod→${target}`,
          condition: { type: 'flag' as const, key: 'tilePlaced', equals: false },
          message: 'Prepare the White Glazed Tile with pH paper strips on the bench first (Step 3) before testing samples.',
          blocking: true,
        },
        {
          id: `collect-needs-rinse-${letter}-${suffix}`,
          trigger: `drop:glass-rod→${target}`,
          condition: { type: 'flag' as const, key: 'rodNeedsRinse', equals: true },
          message: 'Cross-contamination risk! Rinse the glass rod in the Rinse Water beaker before collecting another sample.',
          blocking: true,
        },
        {
          id: `collect-already-carrying-${letter}-${suffix}`,
          trigger: `drop:glass-rod→${target}`,
          condition: anyRodSample,
          message: 'Glass rod is already carrying a sample drop! Transfer it to the White Glazed Tile (or rinse the rod) first.',
          blocking: true,
        },
        {
          id: `collect-already-tested-${letter}-${suffix}`,
          trigger: `drop:glass-rod→${target}`,
          condition: { type: 'flag' as const, key: `tested${upper}`, equals: true },
          message: `Sample ${upper} (${sampleNames[letter]}) has already been tested on Strip ${upper}. Choose another untested tube.`,
          blocking: true,
        },
      ];

      return [
        ...rulesForTarget(`tube-${letter}-mouth`, 'mouth'),
        ...rulesForTarget(`stand-slot-${letter}`, 'slot'),
      ];
    }),
  ],
};
