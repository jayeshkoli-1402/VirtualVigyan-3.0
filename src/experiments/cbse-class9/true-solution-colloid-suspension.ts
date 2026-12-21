/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: True Solution, Suspension and Colloid
 *  CBSE Class 9 Science — Is Matter Around Us Pure?
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Classification of mixtures by:
 *  1. Transparency (Clear vs Translucent vs Opaque)
 *  2. Filtration (Passes through vs Leaves residue)
 *  3. Stability (No settling vs Settles under gravity)
 *  4. Tyndall Effect (Light beam path scattering in colloids)
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

export const trueSolutionColloidSuspension: ExperimentConfig = {
  id: 'true-solution-colloid-suspension',
  title: 'True Solution, Suspension and Colloid',
  subtitle: 'Classification by Transparency, Filtration & Tyndall Effect',
  description:
    'Prepare mixtures of common salt, soil, and starch in water. Observe transparency, stability on standing, filtration residue, and the Tyndall effect to classify them into true solution, suspension, and colloidal solution.',
  class: 9,
  subject: 'Chemistry',
  chapter: 'Matter: Is Matter Around Us Pure?',
  difficulty: 'easy',
  themeColor: '#0284c7',
  icon: '🧪',
  estimatedMinutes: 25,
  underDevelopment: false,
  adminOnly: false,

  // ── Apparatus ──
  apparatus: [
    {
      id: 'beaker-solution',
      component: 'Beaker',
      label: 'Beaker A (True Solution Test)',
      icon: '🥛',
      initialProps: { width: 110, height: 135, liquidLevel: 0, label: 'Beaker A' },
    },
    {
      id: 'beaker-suspension',
      component: 'Beaker',
      label: 'Beaker B (Suspension Test)',
      icon: '🥛',
      initialProps: { width: 110, height: 135, liquidLevel: 0, label: 'Beaker B' },
    },
    {
      id: 'beaker-colloid',
      component: 'Beaker',
      label: 'Beaker C (Colloid Test)',
      icon: '🥛',
      initialProps: { width: 110, height: 135, liquidLevel: 0, label: 'Beaker C' },
    },
    {
      id: 'water-bottle',
      component: 'ReagentBottle',
      label: 'Distilled Water (Wash Bottle)',
      icon: '🧴',
      initialProps: { liquidColor: 'rgba(224, 242, 254, 0.75)', label: 'Distilled H₂O' },
    },
    {
      id: 'salt-bottle',
      component: 'ReagentBottle',
      label: 'Common Salt (NaCl, 1 g)',
      icon: '🧂',
      initialProps: { liquidColor: '#f8fafc', label: 'NaCl Salt' },
    },
    {
      id: 'soil-bottle',
      component: 'ReagentBottle',
      label: 'Garden Soil Powder (1 g)',
      icon: '🪨',
      initialProps: { liquidColor: '#78350f', label: 'Soil Powder' },
    },
    {
      id: 'starch-bottle',
      component: 'ReagentBottle',
      label: 'Starch Solution / Paste (1 g)',
      icon: '🥣',
      initialProps: { liquidColor: 'rgba(241, 245, 249, 0.85)', label: 'Starch Paste' },
    },
    {
      id: 'glass-rod',
      component: 'GlassRod',
      label: 'Glass Stirring Rod',
      icon: '🥢',
      initialProps: { width: 14, height: 160 },
    },
    {
      id: 'torch-light',
      component: 'LaserPointer',
      label: 'Laser Pointer (650 nm Red Diode)',
      icon: '🔦',
      hideWhenInactive: true,
      activeInSteps: ['test-tyndall'],
      initialProps: { isLit: true, isOn: true, label: '650 nm Red Laser' },
    },
    {
      id: 'filter-funnel',
      component: 'FilterFunnel',
      label: 'Filter Funnel & Filter Paper',
      icon: '🧪',
      hideWhenInactive: true,
      activeInSteps: ['test-filtration'],
      initialProps: { width: 58, height: 78, label: 'Filter Funnel' },
    },
  ],

  // ── Drop Zones ──
  dropZones: [
    {
      id: 'bench-zone-a',
      label: 'Beaker A (True Solution)',
      accepts: ['beaker-solution'],
      position: { x: 25, y: 65 },
      size: { width: 18, height: 26 },
      rejectMessage: 'Place Beaker A on the left position first.',
      visibleWhen: { type: 'not', condition: { type: 'apparatusPlaced', apparatusId: 'beaker-solution' } },
    },
    {
      id: 'bench-zone-b',
      label: 'Beaker B (Suspension)',
      accepts: ['beaker-suspension'],
      position: { x: 50, y: 65 },
      size: { width: 18, height: 26 },
      rejectMessage: 'Place Beaker B on the center position first.',
      visibleWhen: { type: 'not', condition: { type: 'apparatusPlaced', apparatusId: 'beaker-suspension' } },
    },
    {
      id: 'bench-zone-c',
      label: 'Beaker C (Colloid)',
      accepts: ['beaker-colloid'],
      position: { x: 75, y: 65 },
      size: { width: 18, height: 26 },
      rejectMessage: 'Place Beaker C on the right position first.',
      visibleWhen: { type: 'not', condition: { type: 'apparatusPlaced', apparatusId: 'beaker-colloid' } },
    },
    {
      id: 'beaker-a-mouth',
      label: 'Beaker A (True Solution)',
      accepts: ['water-bottle', 'salt-bottle', 'glass-rod', 'filter-funnel', 'torch-light'],
      position: { x: 25, y: 62 },
      size: { width: 18, height: 28 },
      rejectMessage: 'Add Distilled Water, Common Salt (NaCl), Stirring Rod, Filter Funnel, or Laser Pointer to Beaker A.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'beaker-solution' },
    },
    {
      id: 'beaker-b-mouth',
      label: 'Beaker B (Suspension)',
      accepts: ['water-bottle', 'soil-bottle', 'glass-rod', 'filter-funnel', 'torch-light'],
      position: { x: 50, y: 62 },
      size: { width: 18, height: 28 },
      rejectMessage: 'Add Distilled Water, Garden Soil, Stirring Rod, Filter Funnel, or Laser Pointer to Beaker B.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'beaker-suspension' },
    },
    {
      id: 'beaker-c-mouth',
      label: 'Beaker C (Colloid)',
      accepts: ['water-bottle', 'starch-bottle', 'glass-rod', 'filter-funnel', 'torch-light'],
      position: { x: 75, y: 62 },
      size: { width: 18, height: 28 },
      rejectMessage: 'Add Distilled Water, Starch Paste, Stirring Rod, Filter Funnel, or Laser Pointer to Beaker C.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'beaker-colloid' },
    },
  ],

  // ── Bench Layout ──
  bench: {
    backgroundElements: [],
  },

  // ── Steps ──
  steps: [
    {
      id: 'setup-beakers',
      label: 'Place Beakers',
      instruction: 'Drag Beakers A, B, and C onto their designated positions on the lab bench: Beaker A (left), Beaker B (center), and Beaker C (right).',
      dynamicInstructions: [
        {
          condition: { type: 'not', condition: { type: 'apparatusPlaced', apparatusId: 'beaker-solution' } },
          instruction: 'Step 1: Drag Beaker A (True Solution Test) onto the left bench zone.',
        },
        {
          condition: { type: 'not', condition: { type: 'apparatusPlaced', apparatusId: 'beaker-suspension' } },
          instruction: 'Step 2: Drag Beaker B (Suspension Test) onto the center bench zone.',
        },
        {
          condition: { type: 'not', condition: { type: 'apparatusPlaced', apparatusId: 'beaker-colloid' } },
          instruction: 'Step 3: Drag Beaker C (Colloid Test) onto the right bench zone.',
        },
      ],
      requiredActions: ['place-beaker-a', 'place-beaker-b', 'place-beaker-c'],
      type: 'lab',
    },
    {
      id: 'add-water',
      label: 'Add Distilled Water',
      instruction: 'Pour 50 mL distilled water into each of Beakers A, B, and C.',
      dynamicInstructions: [
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'hasWaterA', equals: true } },
          instruction: 'Step 1: Drag the Distilled Water bottle over Beaker A to pour 50 mL water.',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'hasWaterB', equals: true } },
          instruction: 'Step 2: Drag the Distilled Water bottle over Beaker B to pour 50 mL water.',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'hasWaterC', equals: true } },
          instruction: 'Step 3: Drag the Distilled Water bottle over Beaker C to pour 50 mL water.',
        },
      ],
      requiredActions: ['water-added-a', 'water-added-b', 'water-added-c'],
      type: 'lab',
    },
    {
      id: 'add-solutes',
      label: 'Add Solutes & Stir',
      instruction: 'Add Salt to Beaker A, Soil to Beaker B, and Starch to Beaker C. Then stir each beaker with the glass rod.',
      dynamicInstructions: [
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'hasSalt', equals: true } },
          instruction: 'Step 1: Drag Common Salt (NaCl, 1 g) into Beaker A (left).',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'hasSoil', equals: true } },
          instruction: 'Step 2: Drag Garden Soil Powder (1 g) into Beaker B (center).',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'hasStarch', equals: true } },
          instruction: 'Step 3: Drag Starch Solution / Paste (1 g) into Beaker C (right).',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'stirredA', equals: true } },
          instruction: 'Step 4: Drag the Glass Stirring Rod onto Beaker A to dissolve salt completely.',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'stirredB', equals: true } },
          instruction: 'Step 5: Drag the Glass Stirring Rod onto Beaker B to disperse soil particles.',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'stirredC', equals: true } },
          instruction: 'Step 6: Drag the Glass Stirring Rod onto Beaker C to form the milky starch colloid.',
        },
      ],
      requiredActions: ['solute-added-a', 'solute-added-b', 'solute-added-c', 'stirred-a', 'stirred-b', 'stirred-c'],
      type: 'lab',
    },
    {
      id: 'observe-stability',
      label: 'Observe Stability & Settling',
      instruction: 'Observe the three mixtures left undisturbed. Click "Wait 5 Mins (Let Settle)" to see Beaker B settle at the bottom while A and C remain uniform and stable.',
      dynamicInstructions: [
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'stabilityObserved', equals: true } },
          instruction: 'Step 1: Click "⏳ Wait 5 Mins (Let Settle)" on the bench (or in instructions) to test gravitational settling.',
        },
        {
          condition: { type: 'flag', key: 'stabilityObserved', equals: true },
          instruction: '✓ Settling Observed: Coarse soil in Beaker B settled to the bottom (Unstable). Beakers A & C stay uniform (Stable). Click "Filtration Test →" to continue.',
        },
      ],
      requiredActions: ['observed-stability'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-filtration',
      label: 'Filtration Test',
      instruction: 'Filter Beakers A, B, and C through filter paper (drag Filter Funnel onto each beaker or use the Filtration Panel buttons) to check whether residue stays on the filter paper.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'filteredA', equals: true },
              { type: 'flag', key: 'filteredB', equals: true },
              { type: 'flag', key: 'filteredC', equals: true },
            ],
          },
          instruction: '✓ Filtration Complete: Soil (Beaker B) leaves mud residue on the filter paper; Salt (A) and Starch Colloid (C) pass completely through with no residue. Click "Proceed to Tyndall Test ➔"!',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'filteredA', equals: true } },
          instruction: 'Step 1: Drag the Filter Funnel & Paper onto Beaker A (or click Filter Beaker A) to test salt filtration.',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'filteredB', equals: true } },
          instruction: 'Step 2: Drag the Filter Funnel & Paper onto Beaker B (or click Filter Beaker B) to check soil residue.',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'filteredC', equals: true } },
          instruction: 'Step 3: Drag the Filter Funnel & Paper onto Beaker C (or click Filter Beaker C) to check colloid filtration.',
        },
      ],
      requiredActions: ['filtered-a', 'filtered-b', 'filtered-c'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-tyndall',
      label: 'Tyndall Effect Test',
      instruction: 'Aim the 650 nm laser beam at Beakers A, B, and C (or click the optical buttons) to observe light scattering across True Solution (<1 nm), Suspension (>1000 nm), and Colloid (1–1000 nm).',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'tyndallTestedA', equals: true },
              { type: 'flag', key: 'tyndallTestedB', equals: true },
              { type: 'flag', key: 'tyndallTestedC', equals: true },
            ],
          },
          instruction: '✓ Optical Test Complete: Only Colloid (Beaker C) shows a bright Tyndall beam cone; True Solution (A) lets light pass unseen, and Suspension (B) blocks the beam. Click "Proceed to Analysis ➔"!',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'tyndallTestedA', equals: true } },
          instruction: 'Step 1: Drag the 650 nm Laser Pointer onto Beaker A (or click Beaker A button) to observe True Solution.',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'tyndallTestedB', equals: true } },
          instruction: 'Step 2: Drag the 650 nm Laser Pointer onto Beaker B (or click Beaker B button) to observe Suspension.',
        },
        {
          condition: { type: 'not', condition: { type: 'flag', key: 'tyndallTestedC', equals: true } },
          instruction: 'Step 3: Drag the 650 nm Laser Pointer onto Beaker C (or click Beaker C button) to observe the Tyndall Effect.',
        },
      ],
      requiredActions: ['tested-tyndall-a', 'tested-tyndall-b', 'tested-tyndall-c'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: 'Classification & Analysis',
      instruction: 'Classify the mixtures based on transparency, stability, filtration, and Tyndall effect observations.',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: 'Results & Marks',
      instruction: 'Review your laboratory performance and viva evaluation.',
      requiredActions: [],
      type: 'results',
    },
  ],

  // ── Interactions ──
  interactions: [
    // Placement
    {
      id: 'place-a',
      trigger: { type: 'drop', source: 'beaker-solution', target: 'bench-zone-a' },
      effects: [{ type: 'placeApparatus', apparatusId: 'beaker-solution', zoneId: 'bench-zone-a' }],
      completesAction: 'place-beaker-a',
    },
    {
      id: 'place-b',
      trigger: { type: 'drop', source: 'beaker-suspension', target: 'bench-zone-b' },
      effects: [{ type: 'placeApparatus', apparatusId: 'beaker-suspension', zoneId: 'bench-zone-b' }],
      completesAction: 'place-beaker-b',
    },
    {
      id: 'place-c',
      trigger: { type: 'drop', source: 'beaker-colloid', target: 'bench-zone-c' },
      effects: [{ type: 'placeApparatus', apparatusId: 'beaker-colloid', zoneId: 'bench-zone-c' }],
      completesAction: 'place-beaker-c',
    },

    // Water additions
    {
      id: 'water-to-a',
      trigger: { type: 'drop', source: 'water-bottle', target: 'beaker-a-mouth' },
      guard: {
        condition: { type: 'flag', key: 'hasWaterA', equals: true },
        message: 'Beaker A already has water.',
      },
      effects: [
        { type: 'setFlag', key: 'hasWaterA', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'liquidLevel', value: 0.5 },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.45)' },
      ],
      completesAction: 'water-added-a',
    },
    {
      id: 'water-to-b',
      trigger: { type: 'drop', source: 'water-bottle', target: 'beaker-b-mouth' },
      guard: {
        condition: { type: 'flag', key: 'hasWaterB', equals: true },
        message: 'Beaker B already has water.',
      },
      effects: [
        { type: 'setFlag', key: 'hasWaterB', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'liquidLevel', value: 0.5 },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.45)' },
      ],
      completesAction: 'water-added-b',
    },
    {
      id: 'water-to-c',
      trigger: { type: 'drop', source: 'water-bottle', target: 'beaker-c-mouth' },
      guard: {
        condition: { type: 'flag', key: 'hasWaterC', equals: true },
        message: 'Beaker C already has water.',
      },
      effects: [
        { type: 'setFlag', key: 'hasWaterC', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'liquidLevel', value: 0.5 },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.45)' },
      ],
      completesAction: 'water-added-c',
    },

    // Solute additions (with duplicate guards)
    {
      id: 'add-salt',
      trigger: { type: 'drop', source: 'salt-bottle', target: 'beaker-a-mouth' },
      conditions: [{ type: 'flag', key: 'hasWaterA', equals: true }],
      blockMessage: 'Add water to Beaker A first.',
      guard: {
        condition: { type: 'flag', key: 'hasSalt', equals: true },
        message: 'Common Salt (NaCl) has already been added to Beaker A.',
      },
      effects: [
        { type: 'setFlag', key: 'hasSalt', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'hasSaltCrystals', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'label', value: 'Beaker A: Salt Added (Undissolved)' },
      ],
      completesAction: 'solute-added-a',
    },
    {
      id: 'add-soil',
      trigger: { type: 'drop', source: 'soil-bottle', target: 'beaker-b-mouth' },
      conditions: [{ type: 'flag', key: 'hasWaterB', equals: true }],
      blockMessage: 'Add water to Beaker B first.',
      guard: {
        condition: { type: 'flag', key: 'hasSoil', equals: true },
        message: 'Garden Soil Powder has already been added to Beaker B.',
      },
      effects: [
        { type: 'setFlag', key: 'hasSoil', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'hasSoilGrains', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'hasSuspension', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'liquidColor', value: 'rgba(215, 230, 245, 0.55)' },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'label', value: 'Beaker B: Soil Added (Soil at Bottom, Unstirred)' },
      ],
      completesAction: 'solute-added-b',
    },
    {
      id: 'add-starch',
      trigger: { type: 'drop', source: 'starch-bottle', target: 'beaker-c-mouth' },
      conditions: [{ type: 'flag', key: 'hasWaterC', equals: true }],
      blockMessage: 'Add water to Beaker C first.',
      guard: {
        condition: { type: 'flag', key: 'hasStarch', equals: true },
        message: 'Starch Paste has already been added to Beaker C.',
      },
      effects: [
        { type: 'setFlag', key: 'hasStarch', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'hasStarchPaste', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'isColloid', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.45)' },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'label', value: 'Beaker C: Starch Added (Paste at Bottom, Unstirred)' },
      ],
      completesAction: 'solute-added-c',
    },

    // Stirring (can stir Beaker A, B, or C with the glass rod; guarded against redundant post-settling re-stirring)
    {
      id: 'stir-beaker-a',
      trigger: { type: 'drop', source: 'glass-rod', target: 'beaker-a-mouth' },
      conditions: [{ type: 'flag', key: 'hasSalt', equals: true }],
      blockMessage: 'Add salt to Beaker A before stirring.',
      guard: {
        condition: { type: 'flag', key: 'stirredA', equals: true },
        message: 'Beaker A is already stirred into a clear homogeneous solution.',
      },
      animation: {
        type: 'stir',
        durationMs: 2200,
        animatingFlag: 'isStirring',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'setFlag', key: 'stirredA', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'hasSaltCrystals', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'liquidColor', value: 'rgba(230, 244, 255, 0.28)' },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'label', value: 'Beaker A: True Solution (Clear & Transparent)' },
      ],
      completesAction: 'stirred-a',
    },
    {
      id: 'stir-beaker-b',
      trigger: { type: 'drop', source: 'glass-rod', target: 'beaker-b-mouth' },
      conditions: [{ type: 'flag', key: 'hasSoil', equals: true }],
      blockMessage: 'Add soil to Beaker B before stirring.',
      guard: {
        condition: { type: 'flag', key: 'stirredB', equals: true },
        message: 'Beaker B has already been stirred into a turbid suspension.',
      },
      animation: {
        type: 'stir',
        durationMs: 2200,
        animatingFlag: 'isStirring',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'setFlag', key: 'stirredB', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'hasSoilGrains', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'hasSuspension', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'liquidColor', value: 'rgba(105, 55, 15, 0.90)' },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'label', value: 'Beaker B: Soil Suspension (Cloudy & Opaque)' },
      ],
      completesAction: 'stirred-b',
    },
    {
      id: 'stir-beaker-c',
      trigger: { type: 'drop', source: 'glass-rod', target: 'beaker-c-mouth' },
      conditions: [{ type: 'flag', key: 'hasStarch', equals: true }],
      blockMessage: 'Add starch to Beaker C before stirring.',
      guard: {
        condition: { type: 'flag', key: 'stirredC', equals: true },
        message: 'Beaker C has already been stirred into a uniform starch colloid.',
      },
      animation: {
        type: 'stir',
        durationMs: 2200,
        animatingFlag: 'isStirring',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'setFlag', key: 'stirredC', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'hasStarchPaste', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'isColloid', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'liquidColor', value: 'rgba(240, 246, 255, 0.82)' },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'label', value: 'Beaker C: Starch Colloid (Translucent & Milky)' },
      ],
      completesAction: 'stirred-c',
    },

    // Stability observation: Let stand undisturbed (5 mins) to observe settling
    {
      id: 'observe-stability-settling',
      trigger: { type: 'click', elementId: 'observe-settling' },
      conditions: [
        { type: 'flag', key: 'stirredA', equals: true },
        { type: 'flag', key: 'stirredB', equals: true },
        { type: 'flag', key: 'stirredC', equals: true },
      ],
      blockMessage: 'Add solutes and stir Beakers A, B, and C first before testing stability on standing.',
      effects: [
        { type: 'setFlag', key: 'stabilityObserved', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'hasSediment', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'hasSuspension', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'liquidColor', value: 'rgba(180, 145, 80, 0.48)' },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'label', value: 'Beaker B: Mud Settled at Bottom (Unstable)' },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'label', value: 'Beaker A: Uniformly Clear (Stable)' },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'label', value: 'Beaker C: Uniformly Milky (Stable)' },
      ],
      completesAction: 'observed-stability',
    },
    {
      id: 'observe-stability-btn',
      trigger: { type: 'click', elementId: 'advance-step' },
      conditions: [
        { type: 'flag', key: 'stirredA', equals: true },
        { type: 'flag', key: 'stirredB', equals: true },
        { type: 'flag', key: 'stirredC', equals: true },
        { type: 'flag', key: 'stabilityObserved', equals: true },
      ],
      blockMessage: 'Click "Wait 5 Mins (Let Settle)" to observe mixture stability first.',
      effects: [],
      completesAction: 'observed-stability',
    },

    // Filtration tests (Filter Funnel & Filter Paper: drag onto beaker OR click banner buttons)
    {
      id: 'filter-a',
      trigger: { type: 'drop', source: 'filter-funnel', target: 'beaker-a-mouth' },
      conditions: [{ type: 'flag', key: 'stabilityObserved', equals: true }],
      blockMessage: 'Observe stability and settling first before starting the filtration test.',
      effects: [
        { type: 'setFlag', key: 'filteredA', value: true },
        { type: 'setFlag', key: 'filterTargetA', value: true },
        { type: 'setFlag', key: 'filterTargetB', value: false },
        { type: 'setFlag', key: 'filterTargetC', value: false },
        { type: 'setFlag', key: 'filterTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'label', value: 'Beaker A Filtered: Clear Filtrate, No Residue' },
      ],
      completesAction: 'filtered-a',
    },
    {
      id: 'filter-b',
      trigger: { type: 'drop', source: 'filter-funnel', target: 'beaker-b-mouth' },
      conditions: [{ type: 'flag', key: 'stabilityObserved', equals: true }],
      blockMessage: 'Observe stability and settling first before starting the filtration test.',
      effects: [
        { type: 'setFlag', key: 'filteredB', value: true },
        { type: 'setFlag', key: 'filterTargetA', value: false },
        { type: 'setFlag', key: 'filterTargetB', value: true },
        { type: 'setFlag', key: 'filterTargetC', value: false },
        { type: 'setFlag', key: 'filterTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'label', value: 'Beaker B Filtered: Mud Residue Left on Filter Paper' },
      ],
      completesAction: 'filtered-b',
    },
    {
      id: 'filter-c',
      trigger: { type: 'drop', source: 'filter-funnel', target: 'beaker-c-mouth' },
      conditions: [{ type: 'flag', key: 'stabilityObserved', equals: true }],
      blockMessage: 'Observe stability and settling first before starting the filtration test.',
      effects: [
        { type: 'setFlag', key: 'filteredC', value: true },
        { type: 'setFlag', key: 'filterTargetA', value: false },
        { type: 'setFlag', key: 'filterTargetB', value: false },
        { type: 'setFlag', key: 'filterTargetC', value: true },
        { type: 'setFlag', key: 'filterTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'label', value: 'Beaker C Filtered: Translucent Filtrate, No Residue' },
      ],
      completesAction: 'filtered-c',
    },
    {
      id: 'click-filter-btn-a',
      trigger: { type: 'click', elementId: 'btn-filter-a' },
      conditions: [{ type: 'flag', key: 'stabilityObserved', equals: true }],
      blockMessage: 'Observe stability and settling first before starting filtration.',
      effects: [
        { type: 'setFlag', key: 'filteredA', value: true },
        { type: 'setFlag', key: 'filterTargetA', value: true },
        { type: 'setFlag', key: 'filterTargetB', value: false },
        { type: 'setFlag', key: 'filterTargetC', value: false },
        { type: 'setFlag', key: 'filterTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'label', value: 'Beaker A Filtered: Clear Filtrate, No Residue' },
      ],
      completesAction: 'filtered-a',
    },
    {
      id: 'click-filter-btn-b',
      trigger: { type: 'click', elementId: 'btn-filter-b' },
      conditions: [{ type: 'flag', key: 'stabilityObserved', equals: true }],
      blockMessage: 'Observe stability and settling first before starting filtration.',
      effects: [
        { type: 'setFlag', key: 'filteredB', value: true },
        { type: 'setFlag', key: 'filterTargetA', value: false },
        { type: 'setFlag', key: 'filterTargetB', value: true },
        { type: 'setFlag', key: 'filterTargetC', value: false },
        { type: 'setFlag', key: 'filterTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'label', value: 'Beaker B Filtered: Mud Residue Left on Filter Paper' },
      ],
      completesAction: 'filtered-b',
    },
    {
      id: 'click-filter-btn-c',
      trigger: { type: 'click', elementId: 'btn-filter-c' },
      conditions: [{ type: 'flag', key: 'stabilityObserved', equals: true }],
      blockMessage: 'Observe stability and settling first before starting filtration.',
      effects: [
        { type: 'setFlag', key: 'filteredC', value: true },
        { type: 'setFlag', key: 'filterTargetA', value: false },
        { type: 'setFlag', key: 'filterTargetB', value: false },
        { type: 'setFlag', key: 'filterTargetC', value: true },
        { type: 'setFlag', key: 'filterTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'label', value: 'Beaker C Filtered: Translucent Filtrate, No Residue' },
      ],
      completesAction: 'filtered-c',
    },
    {
      id: 'click-filter-btn-all',
      trigger: { type: 'click', elementId: 'btn-filter-all' },
      conditions: [{ type: 'flag', key: 'stabilityObserved', equals: true }],
      blockMessage: 'Observe stability and settling first before comparing filtration results.',
      effects: [
        { type: 'setFlag', key: 'filteredA', value: true },
        { type: 'setFlag', key: 'filteredB', value: true },
        { type: 'setFlag', key: 'filteredC', value: true },
        { type: 'setFlag', key: 'filterTargetA', value: false },
        { type: 'setFlag', key: 'filterTargetB', value: false },
        { type: 'setFlag', key: 'filterTargetC', value: false },
        { type: 'setFlag', key: 'filterTargetAll', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'label', value: 'Beaker A Filtered: Clear Filtrate, No Residue' },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'label', value: 'Beaker B Filtered: Mud Residue Left on Filter Paper' },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'label', value: 'Beaker C Filtered: Translucent Filtrate, No Residue' },
      ],
      completesActions: ['filtered-a', 'filtered-b', 'filtered-c'],
    },

    // Tyndall Effect tests (requires mixtures prepared, stability observed & filtration completed)
    {
      id: 'tyndall-a',
      trigger: { type: 'drop', source: 'torch-light', target: 'beaker-a-mouth' },
      conditions: [
        { type: 'flag', key: 'stirredA', equals: true },
        { type: 'flag', key: 'filteredA', equals: true },
        { type: 'flag', key: 'filteredB', equals: true },
        { type: 'flag', key: 'filteredC', equals: true },
      ],
      blockMessage: 'Complete mixture preparation, settling, and filtration tests first before testing the Tyndall Effect.',
      effects: [
        { type: 'setFlag', key: 'tyndallTestedA', value: true },
        { type: 'setFlag', key: 'tyndallTargetA', value: true },
        { type: 'setFlag', key: 'tyndallTargetB', value: false },
        { type: 'setFlag', key: 'tyndallTargetC', value: false },
        { type: 'setFlag', key: 'tyndallTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'tyndallBeam', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'tyndallPassed', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'label', value: 'Beaker A: Path Invisible (True Solution)' },
      ],
      completesAction: 'tested-tyndall-a',
    },
    {
      id: 'tyndall-b',
      trigger: { type: 'drop', source: 'torch-light', target: 'beaker-b-mouth' },
      conditions: [
        { type: 'flag', key: 'stirredB', equals: true },
        { type: 'flag', key: 'filteredA', equals: true },
        { type: 'flag', key: 'filteredB', equals: true },
        { type: 'flag', key: 'filteredC', equals: true },
      ],
      blockMessage: 'Complete mixture preparation, settling, and filtration tests first before testing the Tyndall Effect.',
      effects: [
        { type: 'setFlag', key: 'tyndallTestedB', value: true },
        { type: 'setFlag', key: 'tyndallTargetA', value: false },
        { type: 'setFlag', key: 'tyndallTargetB', value: true },
        { type: 'setFlag', key: 'tyndallTargetC', value: false },
        { type: 'setFlag', key: 'tyndallTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'tyndallBlocked', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'label', value: 'Beaker B: Beam Blocked by Coarse Mud (Suspension)' },
      ],
      completesAction: 'tested-tyndall-b',
    },
    {
      id: 'tyndall-c',
      trigger: { type: 'drop', source: 'torch-light', target: 'beaker-c-mouth' },
      conditions: [
        { type: 'flag', key: 'stirredC', equals: true },
        { type: 'flag', key: 'filteredA', equals: true },
        { type: 'flag', key: 'filteredB', equals: true },
        { type: 'flag', key: 'filteredC', equals: true },
      ],
      blockMessage: 'Complete mixture preparation, settling, and filtration tests first before testing the Tyndall Effect.',
      effects: [
        { type: 'setFlag', key: 'tyndallTestedC', value: true },
        { type: 'setFlag', key: 'tyndallTargetA', value: false },
        { type: 'setFlag', key: 'tyndallTargetB', value: false },
        { type: 'setFlag', key: 'tyndallTargetC', value: true },
        { type: 'setFlag', key: 'tyndallTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'tyndallBeam', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'label', value: 'Beaker C: ✨ Brilliant Tyndall Beam Scattered (Colloid)' },
      ],
      completesAction: 'tested-tyndall-c',
    },

    // Interactive Button Triggers for Precision Observation
    {
      id: 'click-tyndall-btn-a',
      trigger: { type: 'click', elementId: 'btn-tyndall-a' },
      conditions: [
        { type: 'flag', key: 'filteredA', equals: true },
        { type: 'flag', key: 'filteredB', equals: true },
        { type: 'flag', key: 'filteredC', equals: true },
      ],
      blockMessage: 'Complete the filtration test first before observing the Tyndall Effect.',
      effects: [
        { type: 'setFlag', key: 'tyndallTestedA', value: true },
        { type: 'setFlag', key: 'tyndallTargetA', value: true },
        { type: 'setFlag', key: 'tyndallTargetB', value: false },
        { type: 'setFlag', key: 'tyndallTargetC', value: false },
        { type: 'setFlag', key: 'tyndallTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'tyndallBeam', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'tyndallPassed', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'label', value: 'Beaker A: Path Invisible (True Solution)' },
      ],
      completesAction: 'tested-tyndall-a',
    },
    {
      id: 'click-tyndall-btn-b',
      trigger: { type: 'click', elementId: 'btn-tyndall-b' },
      conditions: [
        { type: 'flag', key: 'filteredA', equals: true },
        { type: 'flag', key: 'filteredB', equals: true },
        { type: 'flag', key: 'filteredC', equals: true },
      ],
      blockMessage: 'Complete the filtration test first before observing the Tyndall Effect.',
      effects: [
        { type: 'setFlag', key: 'tyndallTestedB', value: true },
        { type: 'setFlag', key: 'tyndallTargetA', value: false },
        { type: 'setFlag', key: 'tyndallTargetB', value: true },
        { type: 'setFlag', key: 'tyndallTargetC', value: false },
        { type: 'setFlag', key: 'tyndallTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'tyndallBlocked', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'label', value: 'Beaker B: Beam Blocked by Coarse Mud (Suspension)' },
      ],
      completesAction: 'tested-tyndall-b',
    },
    {
      id: 'click-tyndall-btn-c',
      trigger: { type: 'click', elementId: 'btn-tyndall-c' },
      conditions: [
        { type: 'flag', key: 'filteredA', equals: true },
        { type: 'flag', key: 'filteredB', equals: true },
        { type: 'flag', key: 'filteredC', equals: true },
      ],
      blockMessage: 'Complete the filtration test first before observing the Tyndall Effect.',
      effects: [
        { type: 'setFlag', key: 'tyndallTestedC', value: true },
        { type: 'setFlag', key: 'tyndallTargetA', value: false },
        { type: 'setFlag', key: 'tyndallTargetB', value: false },
        { type: 'setFlag', key: 'tyndallTargetC', value: true },
        { type: 'setFlag', key: 'tyndallTargetAll', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'tyndallBeam', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'label', value: 'Beaker C: ✨ Brilliant Tyndall Beam Scattered (Colloid)' },
      ],
      completesAction: 'tested-tyndall-c',
    },
    {
      id: 'click-tyndall-btn-all',
      trigger: { type: 'click', elementId: 'btn-tyndall-all' },
      conditions: [
        { type: 'flag', key: 'filteredA', equals: true },
        { type: 'flag', key: 'filteredB', equals: true },
        { type: 'flag', key: 'filteredC', equals: true },
      ],
      blockMessage: 'Complete the filtration test first before comparing all three beams.',
      effects: [
        { type: 'setFlag', key: 'tyndallTestedA', value: true },
        { type: 'setFlag', key: 'tyndallTestedB', value: true },
        { type: 'setFlag', key: 'tyndallTestedC', value: true },
        { type: 'setFlag', key: 'tyndallTargetA', value: false },
        { type: 'setFlag', key: 'tyndallTargetB', value: false },
        { type: 'setFlag', key: 'tyndallTargetC', value: false },
        { type: 'setFlag', key: 'tyndallTargetAll', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'tyndallBeam', value: false },
        { type: 'setApparatusProp', apparatusId: 'beaker-solution', prop: 'tyndallPassed', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-suspension', prop: 'tyndallBlocked', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-colloid', prop: 'tyndallBeam', value: true },
      ],
      completesActions: ['tested-tyndall-a', 'tested-tyndall-b', 'tested-tyndall-c'],
    },
  ],

  // ── Chemistry ──
  chemistry: {
    reaction: 'Physical Dispersion: True Solution (<1 nm), Colloid (1-1000 nm), Suspension (>1000 nm)',
    reactionType: 'Physical Dispersion',
    constants: {
      waterVolume: 50,
    },
  },

  // ── Calculation / Observation Form ──
  calculation: {
    title: 'Mixture Classification & Observations',
    instruction:
      'Classify each prepared mixture based on your observed transparency, stability on standing, filter paper residue, and Tyndall scattering behavior.',
    recordedValuesTitle: 'Experimental Setup & Observed Mixture Properties',
    recordedValues: [
      { label: 'Distilled Water Volume per Beaker (A, B, C)', value: 50, unit: 'mL' },
      { label: 'Solute Added per Beaker (Salt / Soil / Starch)', value: 1, unit: 'g' },
      { label: 'Beaker A (Common Salt in Water)', value: 'Clear, stable, no filter residue, invisible laser path' },
      { label: 'Beaker B (Garden Soil in Water)', value: 'Turbid, settles on standing, mud residue on filter, blocks laser' },
      { label: 'Beaker C (Starch Paste in Water)', value: 'Translucent milky, stable, no filter residue, bright Tyndall cone' },
    ],
    fields: [
      {
        id: 'sampleA',
        label: 'Beaker A (Common Salt in Water): Classify the mixture type',
        unit: '',
        expectedValue: 1,
        tolerance: 0,
        options: [
          '1. True Solution (< 1 nm, Transparent, Stable, No Residue, No Tyndall)',
          '2. Colloid (1–1000 nm, Translucent, Stable, No Residue, Tyndall Cone)',
          '3. Suspension (> 1000 nm, Opaque, Settles, Leaves Residue, Blocks Beam)',
        ],
      },
      {
        id: 'sampleB',
        label: 'Beaker B (Soil in Water): Classify the mixture type',
        unit: '',
        expectedValue: 3,
        tolerance: 0,
        options: [
          '1. True Solution (< 1 nm, Transparent, Stable, No Residue, No Tyndall)',
          '2. Colloid (1–1000 nm, Translucent, Stable, No Residue, Tyndall Cone)',
          '3. Suspension (> 1000 nm, Opaque, Settles, Leaves Residue, Blocks Beam)',
        ],
      },
      {
        id: 'sampleC',
        label: 'Beaker C (Starch in Water): Classify the mixture type',
        unit: '',
        expectedValue: 2,
        tolerance: 0,
        options: [
          '1. True Solution (< 1 nm, Transparent, Stable, No Residue, No Tyndall)',
          '2. Colloid (1–1000 nm, Translucent, Stable, No Residue, Tyndall Cone)',
          '3. Suspension (> 1000 nm, Opaque, Settles, Leaves Residue, Blocks Beam)',
        ],
      },
    ],
  },

  conclusion:
    'Common salt in water (< 1 nm) forms a homogeneous, transparent, stable true solution that leaves no residue on filter paper and does not show the Tyndall effect. Garden soil in water (> 1000 nm) forms a heterogeneous, unstable suspension whose particles settle under gravity and leave mud residue on filter paper. Starch in water (1–1000 nm) forms a stable colloid that passes through ordinary filter paper without residue while visibly scattering light (Tyndall effect).',

  // ── Viva ──
  viva: {
    questions: [
      {
        id: 'viva-q1',
        question: 'Which mixture clearly exhibits the Tyndall effect?',
        options: ['Salt in water', 'Starch in water', 'Sugar in water', 'Alum in water'],
        correctIndex: 1,
        explanation: 'Colloid particles (1 to 1000 nm) are sufficiently large to scatter a beam of light, illuminating its path.',
      },
      {
        id: 'viva-q2',
        question: 'What happens when chalk powder or soil in water is left undisturbed for 5 minutes?',
        options: ['Stays uniformly dispersed', 'Forms a true solution', 'Particles settle at the bottom under gravity', 'Turns clear transparent'],
        correctIndex: 2,
        explanation: 'Suspension particles are larger than 1000 nm and gradually settle at the bottom under gravity due to density difference.',
      },
      {
        id: 'viva-q3',
        question: 'Which of these passes completely through filter paper but still scatters a beam of light?',
        options: ['Suspension', 'Colloid', 'True solution', 'Fine sand in water'],
        correctIndex: 1,
        explanation: 'Colloidal particles pass through conventional laboratory filter paper pores but are large enough to scatter visible light.',
      },
      {
        id: 'viva-q4',
        question: 'A true solution is characterized as:',
        options: ['Heterogeneous and opaque', 'Homogeneous and transparent', 'Heterogeneous and translucent', 'Unstable on standing'],
        correctIndex: 1,
        explanation: 'Solute particles in a true solution are below 1 nm, forming a single homogeneous, clear transparent, and stable phase.',
      },
    ],
  },

  // ── Scoring ──
  scoring: [
    {
      name: 'Glassware & Water Preparation',
      maxPoints: 15,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Beaker A: 50 mL water added', points: 5, flag: 'hasWaterA' },
          { label: 'Beaker B: 50 mL water added', points: 5, flag: 'hasWaterB' },
          { label: 'Beaker C: 50 mL water added', points: 5, flag: 'hasWaterC' },
        ],
      },
    },
    {
      name: 'Mixture Preparation & Proper Stirring Technique',
      maxPoints: 25,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Salt added to Beaker A', points: 2, flag: 'hasSalt' },
          { label: 'Beaker A stirred with glass rod', points: 4, flag: 'stirredA' },
          { label: 'Soil added to Beaker B', points: 2, flag: 'hasSoil' },
          { label: 'Beaker B stirred with glass rod', points: 4, flag: 'stirredB' },
          { label: 'Starch paste added to Beaker C', points: 2, flag: 'hasStarch' },
          { label: 'Beaker C stirred with glass rod', points: 4, flag: 'stirredC' },
          { label: 'Stability & sedimentation observed after rest', points: 7, flag: 'stabilityObserved' },
        ],
      },
    },
    {
      name: 'Filtration Test (Residue vs Filtrate Across All 3 Beakers)',
      maxPoints: 15,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Beaker A filtered (Clear filtrate, no residue)', points: 5, flag: 'filteredA' },
          { label: 'Beaker B filtered (Mud residue retained on filter paper)', points: 5, flag: 'filteredB' },
          { label: 'Beaker C filtered (Translucent filtrate passes through pores)', points: 5, flag: 'filteredC' },
        ],
      },
    },
    {
      name: 'Tyndall Scattering Optical Examination (All 3 Beakers)',
      maxPoints: 15,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Beaker A optical test (Invisible path / true solution)', points: 5, flag: 'tyndallTestedA' },
          { label: 'Beaker B optical test (Total beam extinction / coarse suspension)', points: 5, flag: 'tyndallTestedB' },
          { label: 'Beaker C optical test (Tyndall scattering cone / colloid)', points: 5, flag: 'tyndallTestedC' },
        ],
      },
    },
    {
      name: 'Mixture Classification & Observation Table',
      maxPoints: 15,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Sample A classified as True Solution (1)', points: 5, calcFieldId: 'sampleA', expectedValue: 1, tolerance: 0.1 },
          { label: 'Sample B classified as Suspension (3)', points: 5, calcFieldId: 'sampleB', expectedValue: 3, tolerance: 0.1 },
          { label: 'Sample C classified as Colloid (2)', points: 5, calcFieldId: 'sampleC', expectedValue: 2, tolerance: 0.1 },
        ],
      },
    },
    {
      name: 'Viva Voce Conceptual Examination',
      maxPoints: 15,
      evaluator: {
        type: 'vivaQuiz',
      },
    },
  ],
  validation: [],
};
