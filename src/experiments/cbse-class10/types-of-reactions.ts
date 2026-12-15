/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: Types of Chemical Reactions
 *  CBSE Class 10 Science — Chemical Reactions and Equations (Exp 10.3)
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Carry out four fundamental reactions:
 *  (a) CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat (Combination, Exothermic)
 *  (b) 2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑ (Thermal Decomposition)
 *  (c) Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓ (Displacement)
 *  (d) Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq) (Double Displacement / Precipitation)
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

const CLASSIFICATION_OPTIONS = [
  'Combination & Exothermic Reaction',
  'Thermal Decomposition Reaction',
  'Displacement Reaction',
  'Double Displacement & Precipitation Reaction',
];

export const typesOfReactions: ExperimentConfig = {
  id: 'types-of-reactions',
  title: 'Types of Chemical Reactions',
  subtitle: 'Combination, Decomposition, Displacement & Double Displacement',
  description:
    'Perform four classic chemical transformations: slaking of quicklime, thermal breakdown of ferrous sulphate, displacement of copper by iron, and precipitation of barium sulphate. Classify each reaction type.',
  class: 10,
  subject: 'Chemistry',
  chapter: 'Chemical Reactions and Equations',
  difficulty: 'medium',
  themeColor: '#059669',
  icon: '🔥',
  estimatedMinutes: 35,
  underDevelopment: false,
  adminOnly: false,

  // ── Initial State ──
  initialVariables: {
    tempBeaker: 25,
    tempBoilingTube: 25,
  },
  initialFlags: {
    beakerPlaced: false,
    burnerPlaced: false,
    burnerLit: false,
    boilingTubePlaced: false,
    tubeDispPlaced: false,
    tubeDoubleDispPlaced: false,
    hasCaO: false,
    slakedLimeFormed: false,
    hasFeSO4Crystals: false,
    feso4Dehydrated: false,
    feso4Decomposed: false,
    hasCuSO4: false,
    hasIronNail: false,
    nailDipped: false,
    nailCoated: false,
    ironDisplacedCu: false,
    hasNa2SO4: false,
    baSO4Precipitated: false,
  },

  // ── Apparatus ──
  apparatus: [
    {
      id: 'beaker-cao',
      component: 'Beaker',
      label: 'Reaction Beaker (Combination)',
      icon: '🥛',
      activeInSteps: ['setup-apparatus', 'reaction-combination'],
      initialProps: { width: 95, height: 120, liquidLevel: 0, label: 'Beaker (CaO)' },
    },
    {
      id: 'bunsen-burner',
      component: 'BunsenBurner',
      label: 'Bunsen Burner',
      icon: '🔥',
      activeInSteps: ['setup-apparatus', 'reaction-decomposition'],
      initialProps: { width: 75, height: 125, isLit: false, label: 'Bunsen Burner' },
    },
    {
      id: 'tube-displacement',
      component: 'TestTube',
      label: 'Test Tube (Displacement)',
      icon: '🧪',
      activeInSteps: ['setup-apparatus', 'reaction-displacement'],
      initialProps: { width: 42, height: 150, liquidLevel: 0, label: 'Tube (Fe+CuSO₄)', shortLabel: 'C' },
    },
    {
      id: 'tube-double-disp',
      component: 'TestTube',
      label: 'Test Tube (Double Displacement)',
      icon: '🧪',
      activeInSteps: ['setup-apparatus', 'reaction-doubledisplacement'],
      initialProps: { width: 42, height: 150, liquidLevel: 0, label: 'Tube (BaSO₄↓)', shortLabel: 'D' },
    },
    {
      id: 'boiling-tube',
      component: 'TestTube',
      label: 'Hard Glass Boiling Tube (with Clamp)',
      icon: '🧪',
      activeInSteps: ['reaction-decomposition'],
      initialProps: { width: 170, height: 270, liquidLevel: 0, clampSupport: true, label: 'Hard Glass Boiling Tube' },
    },
    {
      id: 'cao-bottle',
      component: 'ReagentBottle',
      label: 'Quicklime Lumps (CaO)',
      icon: '🪨',
      activeInSteps: ['reaction-combination'],
      initialProps: {
        solidVariant: 'powder',
        solidColor: '#f8fafc',
        liquidColor: '#f1f5f9',
        label: 'CaO (Quicklime)',
      },
    },
    {
      id: 'water-bottle',
      component: 'ReagentBottle',
      label: 'Distilled Water (H₂O)',
      icon: '🧴',
      activeInSteps: ['reaction-combination'],
      initialProps: { liquidColor: 'rgba(224, 242, 254, 0.75)', label: 'Distilled H₂O' },
    },
    {
      id: 'feso4-crystals',
      component: 'ReagentBottle',
      label: 'Ferrous Sulphate (FeSO₄·7H₂O Crystals)',
      icon: '🟢',
      activeInSteps: ['reaction-decomposition'],
      initialProps: {
        solidVariant: 'granules',
        solidColor: '#4ade80',
        liquidColor: '#86efac',
        label: 'FeSO₄·7H₂O Crystals (Green)',
      },
    },
    {
      id: 'cuso4-bottle',
      component: 'ReagentBottle',
      label: '5% Copper Sulphate Solution (CuSO₄)',
      icon: '🧴',
      activeInSteps: ['reaction-displacement'],
      initialProps: { liquidColor: 'rgba(37, 99, 235, 0.85)', label: 'CuSO₄ Sol (Blue)' },
    },
    {
      id: 'iron-nail',
      component: 'IronNail',
      label: 'Clean Iron Nail (Fe)',
      icon: '📌',
      activeInSteps: ['reaction-displacement'],
      initialProps: { width: 28, height: 110, label: 'Clean Fe Nail' },
    },
    {
      id: 'na2so4-bottle',
      component: 'ReagentBottle',
      label: 'Sodium Sulphate Sol. (Na₂SO₄)',
      icon: '🧴',
      activeInSteps: ['reaction-doubledisplacement'],
      initialProps: { liquidColor: 'rgba(241, 245, 249, 0.7)', label: 'Na₂SO₄ Sol' },
    },
    {
      id: 'bacl2-bottle',
      component: 'ReagentBottle',
      label: 'Barium Chloride Sol. (BaCl₂)',
      icon: '🧴',
      activeInSteps: ['reaction-doubledisplacement'],
      initialProps: { liquidColor: 'rgba(241, 245, 249, 0.7)', label: 'BaCl₂ Sol' },
    },
  ],

  // ── Drop Zones ──
  dropZones: [
    {
      id: 'beaker-zone',
      label: 'Beaker Station (Combination)',
      accepts: ['beaker-cao', 'cao-bottle', 'water-bottle'],
      position: { x: 17, y: 64 },
      size: { width: 17, height: 26 },
      rejectMessage: 'Place the reaction beaker or Combination reactants (CaO, H₂O) at the left bench station.',
    },
    {
      id: 'burner-zone',
      label: 'Bunsen Burner Heating Station',
      accepts: ['bunsen-burner'],
      position: { x: 44, y: 65 },
      size: { width: 16, height: 25 },
      rejectMessage: 'Place the Bunsen burner at the center heating station.',
    },
    {
      id: 'boiling-tube-zone',
      label: 'Clamp Boiling Tube over Burner',
      accepts: ['boiling-tube', 'feso4-crystals'],
      position: { x: 40, y: 52 },
      size: { width: 20, height: 34 },
      rejectMessage: 'Clamp the hard glass boiling tube or add FeSO₄·7H₂O crystals here.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'bunsen-burner' },
    },
    {
      id: 'displacement-tube-zone',
      label: 'Displacement Tube (Rack Slot 1)',
      accepts: ['tube-displacement', 'cuso4-bottle', 'iron-nail'],
      position: { x: 70, y: 59 },
      size: { width: 13, height: 28 },
      rejectMessage: 'Place the displacement tube, CuSO₄ solution, or iron nail in Rack Slot 1.',
    },
    {
      id: 'doubledisp-tube-zone',
      label: 'Precipitation Tube (Rack Slot 4)',
      accepts: ['tube-double-disp', 'na2so4-bottle', 'bacl2-bottle'],
      position: { x: 85, y: 59 },
      size: { width: 13, height: 28 },
      rejectMessage: 'Place the precipitation tube, Na₂SO₄, or BaCl₂ in Rack Slot 4.',
    },
  ],

  bench: {
    backgroundElements: [
      {
        component: 'TestTubeStand',
        position: { x: 77.5, y: 68 },
        scale: 1.0,
        props: { slots: 4, width: 210, height: 140 },
      },
    ],
  },

  // ── Steps ──
  steps: [
    {
      id: 'setup-apparatus',
      label: '1. Setup Workstation',
      instruction:
        'Place the Reaction Beaker on the left, the Bunsen Burner in the center, and the two test tubes into the stand on the right.',
      requiredActions: ['place-beaker', 'place-burner', 'place-tube-disp', 'place-tube-doubledisp'],
      type: 'lab',
    },
    {
      id: 'reaction-combination',
      label: '2. Reaction 1: Combination (CaO + H₂O)',
      instruction:
        'Add solid quicklime lumps (CaO) to the beaker, then pour distilled water. Observe vigorous hissing, exothermic heat release, and formation of slaked lime Ca(OH)₂.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'slakedLimeFormed', equals: true },
          instruction:
            '✓ Combination complete: CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat. The beaker warmed noticeably (~52 °C). Click Continue to proceed to Reaction 2.',
        },
        {
          condition: { type: 'flag', key: 'hasCaO', equals: true },
          instruction:
            'Quicklime lumps (CaO) are in the beaker. Now pour Distilled Water onto CaO and observe the exothermic reaction.',
        },
      ],
      requiredActions: ['add-cao', 'add-water-cao'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'reaction-decomposition',
      label: '3. Reaction 2: Thermal Decomposition (FeSO₄)',
      instruction:
        'Clamp the Hard Glass Boiling Tube above the Bunsen burner, add green FeSO₄·7H₂O crystals, ignite the burner, and heat in two stages (dehydration → thermal decomposition).',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'feso4Decomposed', equals: true },
              { type: 'flag', key: 'burnerLit', equals: false },
            ],
          },
          instruction:
            '✓ Thermal decomposition complete & burner turned off: 2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑. Click Continue for Reaction 3.',
        },
        {
          condition: { type: 'flag', key: 'feso4Decomposed', equals: true },
          instruction:
            'Reddish-brown ferric oxide (Fe₂O₃) residue formed with SO₂/SO₃ gas wisps escaping visually. Click "Stop Burner" (or the burner) to turn off the flame safely.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'feso4Dehydrated', equals: true },
              { type: 'flag', key: 'burnerLit', equals: true },
            ],
          },
          instruction:
            'Green crystals dehydrated to white anhydrous FeSO₄(s) with water droplets condensed on the cooler upper walls. Click "🔥 Heat Strongly (Decompose)" to decompose into Fe₂O₃.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'hasFeSO4Crystals', equals: true },
              { type: 'flag', key: 'burnerLit', equals: true },
            ],
          },
          instruction:
            'Burner is lit! Click "🌡️ Heat Gently (Dehydrate)" below the boiling tube to drive off water of crystallization first.',
        },
        {
          condition: { type: 'flag', key: 'hasFeSO4Crystals', equals: true },
          instruction:
            'Green FeSO₄·7H₂O crystals are inside the clamped tube. Click the Bunsen Burner (or "🔥 Ignite Burner") to start heating.',
        },
        {
          condition: { type: 'flag', key: 'boilingTubePlaced', equals: true },
          instruction:
            'Boiling tube securely clamped over the burner. Now drag Ferrous Sulphate (FeSO₄·7H₂O Crystals) into the boiling tube.',
        },
      ],
      requiredActions: ['place-boiling-tube', 'add-feso4', 'dehydrate-feso4', 'decompose-feso4', 'stop-burner'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'reaction-displacement',
      label: '4. Reaction 3: Displacement (Fe + CuSO₄)',
      instruction:
        'Add blue CuSO₄(aq) solution to the displacement tube, then immerse the clean iron nail. Observe the solution turn pale green (FeSO₄) and reddish-brown copper coat the nail.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'ironDisplacedCu', equals: true },
          instruction:
            '✓ Displacement complete: Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓. Copper deposited on the nail and the solution turned pale green. Click Continue for Reaction 4.',
        },
        {
          condition: { type: 'flag', key: 'hasCuSO4', equals: true },
          instruction:
            'Blue CuSO₄ solution is ready in the test tube. Now drag the Clean Iron Nail into the displacement tube.',
        },
      ],
      requiredActions: ['add-cuso4', 'add-iron-nail'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'reaction-doubledisplacement',
      label: '5. Reaction 4: Double Displacement (Na₂SO₄ + BaCl₂)',
      instruction:
        'Add Na₂SO₄(aq) solution to the precipitation tube, then pour BaCl₂(aq) solution. Observe rapid formation of white BaSO₄(s)↓ precipitate settling beneath clearer NaCl(aq) supernatant.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'baSO4Precipitated', equals: true },
          instruction:
            '✓ Double displacement complete: Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq). White BaSO₄ settled at the bottom. Proceed to Classification.',
        },
        {
          condition: { type: 'flag', key: 'hasNa2SO4', equals: true },
          instruction:
            'Clear Na₂SO₄ solution is in the precipitation tube. Now pour Barium Chloride (BaCl₂) solution into it.',
        },
      ],
      requiredActions: ['add-na2so4', 'add-bacl2'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: '6. Classification & Observation Matrix',
      instruction:
        'Review your recorded observations and classify each of the four reactions into its correct chemical reaction category.',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: '7. Lab Evaluation & Score',
      instruction: 'Review your laboratory scores, observations, and viva voce quiz performance.',
      requiredActions: [],
      type: 'results',
    },
  ],

  // ── Interactions ──
  interactions: [
    // Stage 1: Workstation Setup
    {
      id: 'act-place-beaker',
      trigger: { type: 'drop', source: 'beaker-cao', target: 'beaker-zone' },
      guard: {
        condition: { type: 'flag', key: 'beakerPlaced', equals: true },
        message: 'Reaction beaker is already placed on the bench.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'beaker-cao', zoneId: 'beaker-zone' },
        { type: 'setFlag', key: 'beakerPlaced', value: true },
      ],
      completesAction: 'place-beaker',
    },
    {
      id: 'act-place-burner',
      trigger: { type: 'drop', source: 'bunsen-burner', target: 'burner-zone' },
      guard: {
        condition: { type: 'flag', key: 'burnerPlaced', equals: true },
        message: 'Bunsen burner is already placed at the heating station.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'bunsen-burner', zoneId: 'burner-zone' },
        { type: 'setFlag', key: 'burnerPlaced', value: true },
      ],
      completesAction: 'place-burner',
    },
    {
      id: 'act-place-tube-disp',
      trigger: { type: 'drop', source: 'tube-displacement', target: 'displacement-tube-zone' },
      guard: {
        condition: { type: 'flag', key: 'tubeDispPlaced', equals: true },
        message: 'Displacement test tube is already placed in the rack.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-displacement', zoneId: 'displacement-tube-zone' },
        { type: 'setFlag', key: 'tubeDispPlaced', value: true },
      ],
      completesAction: 'place-tube-disp',
    },
    {
      id: 'act-place-tube-doubledisp',
      trigger: { type: 'drop', source: 'tube-double-disp', target: 'doubledisp-tube-zone' },
      guard: {
        condition: { type: 'flag', key: 'tubeDoubleDispPlaced', equals: true },
        message: 'Precipitation test tube is already placed in the rack.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-double-disp', zoneId: 'doubledisp-tube-zone' },
        { type: 'setFlag', key: 'tubeDoubleDispPlaced', value: true },
      ],
      completesAction: 'place-tube-doubledisp',
    },

    // Stage 2: Reaction 1 — Combination (CaO + H2O)
    {
      id: 'act-add-cao',
      trigger: { type: 'drop', source: 'cao-bottle', target: 'beaker-zone' },
      conditions: [
        { type: 'stepReached', stepId: 'reaction-combination' },
        { type: 'flag', key: 'beakerPlaced', equals: true },
      ],
      blockMessage: 'Place the Reaction Beaker on the left bench station and advance to Reaction 1 first.',
      guard: {
        condition: { type: 'flag', key: 'hasCaO', equals: true },
        message: 'Quicklime (CaO) lumps have already been added to the beaker.',
      },
      effects: [
        { type: 'setFlag', key: 'hasCaO', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-cao', prop: 'liquidLevel', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'beaker-cao', prop: 'label', value: 'Quicklime (CaO) Lumps' },
      ],
      completesAction: 'add-cao',
      animation: {
        type: 'settle',
        durationMs: 1200,
        animatingFlag: 'isAddingCaO',
        effectsAfterAnimation: true,
      },
    },
    {
      id: 'act-add-water-cao',
      trigger: { type: 'drop', source: 'water-bottle', target: 'beaker-zone' },
      conditions: [
        { type: 'stepReached', stepId: 'reaction-combination' },
        { type: 'flag', key: 'beakerPlaced', equals: true },
        { type: 'flag', key: 'hasCaO', equals: true },
      ],
      blockMessage: 'Add quicklime lumps (CaO) into the beaker first before pouring water.',
      guard: {
        condition: { type: 'flag', key: 'slakedLimeFormed', equals: true },
        message: 'Slaked lime Ca(OH)₂ has already formed in the beaker.',
      },
      effects: [
        { type: 'setFlag', key: 'slakedLimeFormed', value: true },
        { type: 'setVariable', key: 'tempBeaker', value: 52 },
        { type: 'setApparatusProp', apparatusId: 'beaker-cao', prop: 'liquidLevel', value: 0.6 },
        { type: 'setApparatusProp', apparatusId: 'beaker-cao', prop: 'liquidColor', value: 'rgba(241, 245, 249, 0.85)' },
        { type: 'setApparatusProp', apparatusId: 'beaker-cao', prop: 'label', value: 'Ca(OH)₂ Slaked Lime + Heat' },
      ],
      completesAction: 'add-water-cao',
      animation: {
        type: 'bubble',
        durationMs: 3000,
        animatingFlag: 'isHissingCaO',
        effectsAfterAnimation: true,
      },
    },

    // Stage 3: Reaction 2 — Thermal Decomposition (FeSO4·7H2O)
    {
      id: 'act-place-boiling-tube',
      trigger: { type: 'drop', source: 'boiling-tube', target: 'boiling-tube-zone' },
      conditions: [
        { type: 'stepReached', stepId: 'reaction-decomposition' },
        { type: 'apparatusPlaced', apparatusId: 'bunsen-burner' },
      ],
      blockMessage: 'Complete Reaction 1 and place the Bunsen burner before clamping the boiling tube.',
      guard: {
        condition: { type: 'flag', key: 'boilingTubePlaced', equals: true },
        message: 'The hard glass boiling tube is already clamped over the burner.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'boiling-tube', zoneId: 'boiling-tube-zone' },
        { type: 'setFlag', key: 'boilingTubePlaced', value: true },
      ],
      completesAction: 'place-boiling-tube',
    },
    {
      id: 'act-add-feso4',
      trigger: { type: 'drop', source: 'feso4-crystals', target: 'boiling-tube-zone' },
      conditions: [
        { type: 'stepReached', stepId: 'reaction-decomposition' },
        { type: 'flag', key: 'boilingTubePlaced', equals: true },
      ],
      blockMessage: 'Clamp the Hard Glass Boiling Tube above the burner first before adding FeSO₄·7H₂O crystals.',
      guard: {
        condition: { type: 'flag', key: 'hasFeSO4Crystals', equals: true },
        message: 'FeSO₄·7H₂O crystals have already been placed inside the boiling tube.',
      },
      effects: [
        { type: 'setFlag', key: 'hasFeSO4Crystals', value: true },
        { type: 'setApparatusProp', apparatusId: 'boiling-tube', prop: 'liquidLevel', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'boiling-tube', prop: 'label', value: 'FeSO₄·7H₂O(s) Green Crystals' },
      ],
      completesAction: 'add-feso4',
      animation: {
        type: 'settle',
        durationMs: 1200,
        animatingFlag: 'isAddingFeSO4',
        effectsAfterAnimation: true,
      },
    },
    {
      id: 'act-ignite-burner',
      trigger: { type: 'click', elementId: 'ignite-burner' },
      conditions: [{ type: 'flag', key: 'burnerPlaced', equals: true }],
      effects: [
        { type: 'setFlag', key: 'burnerLit', value: true },
        { type: 'setApparatusProp', apparatusId: 'bunsen-burner', prop: 'isLit', value: true },
      ],
    },
    {
      id: 'act-stop-burner',
      trigger: { type: 'click', elementId: 'stop-burner' },
      conditions: [{ type: 'flag', key: 'feso4Decomposed', equals: true }],
      blockMessage: 'Wait until thermal decomposition completes before turning off the burner.',
      effects: [
        { type: 'setFlag', key: 'burnerLit', value: false },
        { type: 'setApparatusProp', apparatusId: 'bunsen-burner', prop: 'isLit', value: false },
      ],
      completesAction: 'stop-burner',
    },
    {
      id: 'act-heat-dehydrate-feso4',
      trigger: { type: 'click', elementId: 'heat-dehydrate-feso4-btn' },
      conditions: [
        { type: 'stepReached', stepId: 'reaction-decomposition' },
        { type: 'flag', key: 'hasFeSO4Crystals', equals: true },
        { type: 'flag', key: 'burnerLit', equals: true },
      ],
      blockMessage: 'Add FeSO₄·7H₂O crystals and ignite the Bunsen burner first.',
      guard: {
        condition: { type: 'flag', key: 'feso4Dehydrated', equals: true },
        message: 'Crystals are already dehydrated to white anhydrous FeSO₄.',
      },
      effects: [
        { type: 'setFlag', key: 'feso4Dehydrated', value: true },
        { type: 'setVariable', key: 'tempBoilingTube', value: 110 },
        { type: 'setApparatusProp', apparatusId: 'boiling-tube', prop: 'liquidLevel', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'boiling-tube', prop: 'label', value: 'White Anhydrous FeSO₄(s) + H₂O Condensation' },
      ],
      completesAction: 'dehydrate-feso4',
      animation: {
        type: 'color-change',
        durationMs: 2800,
        animatingFlag: 'isDehydratingFeSO4',
        effectsAfterAnimation: true,
      },
    },
    {
      id: 'act-heat-decompose-feso4',
      trigger: { type: 'click', elementId: 'heat-decompose-feso4-btn' },
      conditions: [
        { type: 'stepReached', stepId: 'reaction-decomposition' },
        { type: 'flag', key: 'feso4Dehydrated', equals: true },
        { type: 'flag', key: 'burnerLit', equals: true },
      ],
      blockMessage: 'Dehydrate the crystals gently with the burner lit before strong thermal decomposition.',
      guard: {
        condition: { type: 'flag', key: 'feso4Decomposed', equals: true },
        message: 'Thermal decomposition of FeSO₄ is already complete.',
      },
      effects: [
        { type: 'setFlag', key: 'feso4Decomposed', value: true },
        { type: 'setVariable', key: 'tempBoilingTube', value: 320 },
        { type: 'setApparatusProp', apparatusId: 'boiling-tube', prop: 'liquidLevel', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'boiling-tube', prop: 'label', value: 'Fe₂O₃(s) Red-Brown Residue + SO₂/SO₃ Wisps' },
      ],
      completesAction: 'decompose-feso4',
      animation: {
        type: 'color-change',
        durationMs: 3400,
        animatingFlag: 'isDecomposingFeSO4',
        effectsAfterAnimation: true,
      },
    },

    // Stage 4: Reaction 3 — Displacement (Fe + CuSO4)
    {
      id: 'act-add-cuso4',
      trigger: { type: 'drop', source: 'cuso4-bottle', target: 'displacement-tube-zone' },
      conditions: [
        { type: 'stepReached', stepId: 'reaction-displacement' },
        { type: 'flag', key: 'tubeDispPlaced', equals: true },
      ],
      blockMessage: 'Advance to Reaction 3 and ensure the displacement test tube is in Rack Slot 1.',
      guard: {
        condition: { type: 'flag', key: 'hasCuSO4', equals: true },
        message: 'CuSO₄ solution has already been added to the displacement tube.',
      },
      effects: [
        { type: 'setFlag', key: 'hasCuSO4', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-displacement', prop: 'liquidLevel', value: 0.52 },
        { type: 'setApparatusProp', apparatusId: 'tube-displacement', prop: 'liquidColor', value: 'rgba(30, 64, 175, 0.88)' },
        { type: 'setApparatusProp', apparatusId: 'tube-displacement', prop: 'label', value: 'CuSO₄ Solution (Blue)' },
      ],
      completesAction: 'add-cuso4',
      animation: {
        type: 'pour',
        durationMs: 2000,
        animatingFlag: 'isPouringCuSO4',
        effectsAfterAnimation: true,
      },
    },
    {
      id: 'act-add-iron-nail',
      trigger: { type: 'drop', source: 'iron-nail', target: 'displacement-tube-zone' },
      conditions: [
        { type: 'stepReached', stepId: 'reaction-displacement' },
        { type: 'flag', key: 'tubeDispPlaced', equals: true },
        { type: 'flag', key: 'hasCuSO4', equals: true },
      ],
      blockMessage: 'Add CuSO₄ solution into the displacement test tube first.',
      guard: {
        condition: { type: 'flag', key: 'nailDipped', equals: true },
        message: 'The clean iron nail is already immersed in the CuSO₄ solution.',
      },
      effects: [
        { type: 'setFlag', key: 'hasIronNail', value: true },
        { type: 'setFlag', key: 'nailDipped', value: true },
        { type: 'setFlag', key: 'nailCoated', value: true },
        { type: 'setFlag', key: 'ironDisplacedCu', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-displacement', prop: 'hasIronNail', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-displacement', prop: 'nailCoated', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-displacement', prop: 'liquidLevel', value: 0.54 },
        { type: 'setApparatusProp', apparatusId: 'tube-displacement', prop: 'liquidColor', value: 'rgba(134, 239, 172, 0.78)' },
        { type: 'setApparatusProp', apparatusId: 'tube-displacement', prop: 'label', value: 'FeSO₄ (Pale Green) + Reddish-Brown Cu on Nail' },
      ],
      completesAction: 'add-iron-nail',
      animation: {
        type: 'color-change',
        durationMs: 3600,
        animatingFlag: 'isDisplacing',
        effectsAfterAnimation: true,
      },
    },

    // Stage 5: Reaction 4 — Double Displacement (Na2SO4 + BaCl2)
    {
      id: 'act-add-na2so4',
      trigger: { type: 'drop', source: 'na2so4-bottle', target: 'doubledisp-tube-zone' },
      conditions: [
        { type: 'stepReached', stepId: 'reaction-doubledisplacement' },
        { type: 'flag', key: 'tubeDoubleDispPlaced', equals: true },
      ],
      blockMessage: 'Advance to Reaction 4 and ensure the precipitation test tube is in Rack Slot 4.',
      guard: {
        condition: { type: 'flag', key: 'hasNa2SO4', equals: true },
        message: 'Na₂SO₄ solution has already been added to the precipitation tube.',
      },
      effects: [
        { type: 'setFlag', key: 'hasNa2SO4', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-double-disp', prop: 'liquidLevel', value: 0.35 },
        { type: 'setApparatusProp', apparatusId: 'tube-double-disp', prop: 'liquidColor', value: 'rgba(241, 245, 249, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'tube-double-disp', prop: 'label', value: 'Na₂SO₄(aq) Solution (Clear)' },
      ],
      completesAction: 'add-na2so4',
      animation: {
        type: 'pour',
        durationMs: 1800,
        animatingFlag: 'isPouringNa2SO4',
        effectsAfterAnimation: true,
      },
    },
    {
      id: 'act-add-bacl2',
      trigger: { type: 'drop', source: 'bacl2-bottle', target: 'doubledisp-tube-zone' },
      conditions: [
        { type: 'stepReached', stepId: 'reaction-doubledisplacement' },
        { type: 'flag', key: 'tubeDoubleDispPlaced', equals: true },
        { type: 'flag', key: 'hasNa2SO4', equals: true },
      ],
      blockMessage: 'Add Na₂SO₄ solution into the precipitation tube first.',
      guard: {
        condition: { type: 'flag', key: 'baSO4Precipitated', equals: true },
        message: 'BaCl₂ has already been added and BaSO₄ white precipitate has settled.',
      },
      effects: [
        { type: 'setFlag', key: 'baSO4Precipitated', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-double-disp', prop: 'hasWhitePrecipitate', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-double-disp', prop: 'liquidLevel', value: 0.58 },
        { type: 'setApparatusProp', apparatusId: 'tube-double-disp', prop: 'liquidColor', value: 'rgba(226, 232, 240, 0.45)' },
        { type: 'setApparatusProp', apparatusId: 'tube-double-disp', prop: 'label', value: 'BaSO₄(s)↓ White Ppt + Clearer NaCl(aq) Supernatant' },
      ],
      completesAction: 'add-bacl2',
      animation: {
        type: 'precipitate',
        durationMs: 2500,
        animatingFlag: 'isPrecipitatingBaSO4',
        effectsAfterAnimation: true,
      },
    },
  ],

  // ── Chemistry ──
  chemistry: {
    reaction:
      'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat; 2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑; Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓; Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq)',
    reactionType: 'Combination, Thermal Decomposition, Displacement & Double Displacement',
    constants: {},
  },

  // ── Calculation / Observation Form ──
  calculation: {
    title: 'Reaction Classification & Observation Matrix',
    recordedValuesTitle: 'OBSERVATIONS RECORDED',
    sectionTitle: 'CLASSIFY EACH REACTION',
    instruction:
      'Review your four bench observations below and select the correct chemical reaction type for each reaction.',
    recordedValues: [
      {
        label: 'Reaction 1: CaO(s) + H₂O(l)',
        value: 'Vigorous hissing, heat released (~52 °C), milky slaked lime Ca(OH)₂ formed',
      },
      {
        label: 'Reaction 2: Heating FeSO₄·7H₂O(s)',
        value: 'Green → white anhydrous + H₂O droplets → reddish-brown Fe₂O₃ + SO₂/SO₃ wisps',
      },
      {
        label: 'Reaction 3: Fe(s) + CuSO₄(aq)',
        value: 'Blue CuSO₄ turned pale green (FeSO₄); reddish-brown Cu coated iron nail',
      },
      {
        label: 'Reaction 4: Na₂SO₄(aq) + BaCl₂(aq)',
        value: 'White BaSO₄(s)↓ precipitate settled beneath clearer NaCl(aq) supernatant',
      },
    ],
    observationMatrix: [
      {
        reactionNo: 'Reaction 1',
        chemicalsUsed: 'Quicklime CaO(s) + Distilled H₂O(l)',
        initialAppearance: 'White solid quicklime lumps in a dry beaker',
        experimentalObservation: 'Vigorous hissing, steam evolution, and exothermic temperature rise (~52 °C)',
        finalAppearance: 'Milky white suspension of slaked lime Ca(OH)₂',
        equation: 'CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat',
        inference: 'Two reactants combine directly into one compound while releasing heat energy',
        classification: 'Combination & Exothermic Reaction',
        relatedFieldId: 'class_cao',
      },
      {
        reactionNo: 'Reaction 2',
        chemicalsUsed: 'Ferrous sulphate crystals FeSO₄·7H₂O(s) + Heat',
        initialAppearance: 'Pale-green crystalline solid in a dry clamped boiling tube',
        experimentalObservation: 'Green crystals dehydrate to white anhydrous FeSO₄ with upper-wall water droplets, then release pungent SO₂ & SO₃ gas wisps',
        finalAppearance: 'Reddish-brown ferric oxide (Fe₂O₃) solid residue',
        equation: '2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑',
        inference: 'A single reactant breaks down under strong heating into a simpler solid oxide and gases',
        classification: 'Thermal Decomposition Reaction',
        relatedFieldId: 'class_feso4',
      },
      {
        reactionNo: 'Reaction 3',
        chemicalsUsed: 'Clean iron nail Fe(s) + Copper sulphate CuSO₄(aq)',
        initialAppearance: 'Bright blue CuSO₄ solution with a clean grey iron nail',
        experimentalObservation: 'Reddish-brown copper gradually coats the nail while the blue solution turns pale green',
        finalAppearance: 'Pale-green FeSO₄(aq) solution and copper-coated nail',
        equation: 'Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓',
        inference: 'More reactive iron displaces less reactive copper from copper sulphate solution',
        classification: 'Displacement Reaction',
        relatedFieldId: 'class_fe_cuso4',
      },
      {
        reactionNo: 'Reaction 4',
        chemicalsUsed: 'Sodium sulphate Na₂SO₄(aq) + Barium chloride BaCl₂(aq)',
        initialAppearance: 'Two clear, colourless aqueous solutions',
        experimentalObservation: 'Dense white insoluble particles form immediately and settle to the bottom',
        finalAppearance: 'Settled white BaSO₄(s)↓ precipitate beneath clearer NaCl(aq) supernatant',
        equation: 'Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq)',
        inference: 'Exchange of Ba²⁺ and SO₄²⁻ ions forms an insoluble white barium sulphate precipitate',
        classification: 'Double Displacement & Precipitation Reaction',
        relatedFieldId: 'class_precipitate',
      },
    ],
    fields: [
      {
        id: 'class_cao',
        label: 'Reaction (a) CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat',
        unit: '',
        expectedValue: 1,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: CLASSIFICATION_OPTIONS,
        explanation:
          'Calcium oxide and water combine directly to form a single product, slaked lime Ca(OH)₂, while liberating heat (~52 °C), making this a combination and exothermic reaction.',
        incorrectExplanation:
          'Look closely at the reactants and energy change: two substances (CaO + H₂O) unite into one single product Ca(OH)₂ while warming the beaker (~52 °C). That makes it a Combination & Exothermic Reaction, not breakdown or ion exchange.',
      },
      {
        id: 'class_feso4',
        label: 'Reaction (b) 2FeSO₄·7H₂O(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑ + 14H₂O(g)↑',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: CLASSIFICATION_OPTIONS,
        explanation:
          'One reactant (FeSO₄·7H₂O) absorbs heat from the Bunsen flame to break down via white anhydrous FeSO₄ into simpler products: reddish-brown Fe₂O₃ residue, H₂O vapour, SO₂, and SO₃ gases.',
        incorrectExplanation:
          'Notice there is only a single starting substance (FeSO₄·7H₂O) being broken apart by heat from the Bunsen burner into Fe₂O₃, SO₂, SO₃, and H₂O — a hallmark of Thermal Decomposition.',
      },
      {
        id: 'class_fe_cuso4',
        label: 'Reaction (c) Fe(s) + CuSO₄(aq) → FeSO₄(aq) + Cu(s)↓',
        unit: '',
        expectedValue: 3,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: CLASSIFICATION_OPTIONS,
        explanation:
          'Because iron is higher than copper in the reactivity series, Fe displaces Cu²⁺ from blue CuSO₄(aq), forming pale-green FeSO₄(aq) and depositing reddish-brown copper on the nail.',
        incorrectExplanation:
          'Observe that a single element (iron nail) replaces copper inside the CuSO₄ compound, turning the solution pale green (FeSO₄) and plating reddish-brown Cu on the nail — this is single Displacement, not double ion exchange.',
      },
      {
        id: 'class_precipitate',
        label: 'Reaction (d) Na₂SO₄(aq) + BaCl₂(aq) → BaSO₄(s)↓ + 2NaCl(aq)',
        unit: '',
        expectedValue: 4,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: CLASSIFICATION_OPTIONS,
        explanation:
          'Aqueous Na₂SO₄ and BaCl₂ exchange Ba²⁺ and SO₄²⁻ ions upon mixing to form an insoluble white precipitate of BaSO₄(s)↓ settling under clearer NaCl(aq) supernatant.',
        incorrectExplanation:
          'Two ionic compounds in solution (Na₂SO₄ and BaCl₂) swap ions mutually to produce an insoluble white solid (BaSO₄↓) + NaCl(aq). This mutual ion-exchange with solid formation is Double Displacement & Precipitation.',
      },
    ],
  },

  conclusion:
    'Four core reaction classes were verified experimentally: CaO + H₂O is an exothermic combination reaction forming Ca(OH)₂; strong heating of FeSO₄·7H₂O causes thermal decomposition to Fe₂O₃, SO₂, SO₃, and H₂O vapour; iron displaces copper from CuSO₄(aq) to form pale-green FeSO₄(aq) and reddish-brown Cu(s); and Na₂SO₄(aq) + BaCl₂(aq) undergoes double displacement to precipitate insoluble white BaSO₄(s)↓.',

  // ── Viva Voce ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: 'What fundamental type of chemical reaction is represented by CaO(s) + H₂O(l) → Ca(OH)₂(aq) + Heat?',
        options: ['Decomposition reaction', 'Combination and exothermic reaction', 'Displacement reaction', 'Double displacement reaction'],
        correctIndex: 1,
        explanation: 'Two reactants (quicklime CaO and water H₂O) combine to form a single product (slaked lime Ca(OH)₂), releasing significant thermal energy (exothermic).',
      },
      {
        id: 'q2',
        question: 'What is the characteristic color of the solid ferric oxide (Fe₂O₃) residue left after strong heating of ferrous sulphate crystals?',
        options: ['Pure snow white', 'Deep Prussian blue', 'Reddish-brown', 'Jet black'],
        correctIndex: 2,
        explanation: 'Heating pale-green FeSO₄·7H₂O first yields white anhydrous FeSO₄ and water droplets; further strong heating decomposes it into reddish-brown Fe₂O₃ residue with SO₂ and SO₃ gases.',
      },
      {
        id: 'q3',
        question: 'Why does the characteristic blue color of CuSO₄ solution fade to pale green when an iron nail is immersed in it?',
        options: [
          'Iron reacts chemically with water solvent',
          'Iron displaces Cu²⁺ ions to form pale-green Fe²⁺ (FeSO₄) while copper deposits on the nail',
          'Copper metal evaporates into the surrounding air',
          'The solution becomes physically diluted',
        ],
        correctIndex: 1,
        explanation: 'Iron is more reactive than copper in the reactivity series, so it displaces Cu²⁺ to deposit reddish-brown Cu on the nail and form pale-green FeSO₄(aq).',
      },
      {
        id: 'q4',
        question: 'The instantaneous reaction between aqueous sodium sulphate and barium chloride is classified as:',
        options: [
          'Thermal decomposition reaction',
          'Double displacement and precipitation reaction',
          'Exothermic combination reaction',
          'Single metal displacement reaction',
        ],
        correctIndex: 1,
        explanation: 'Ba²⁺ and SO₄²⁻ ions exchange partners to precipitate insoluble white barium sulphate (BaSO₄↓), leaving aqueous sodium chloride (NaCl) in the supernatant.',
      },
    ],
  },

  // ── Scoring ──
  scoring: [
    {
      name: 'Apparatus & Workstation Setup',
      maxPoints: 20,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Beaker positioned on left bench', points: 5, flag: 'beakerPlaced' },
          { label: 'Bunsen burner placed at heating station', points: 5, flag: 'burnerPlaced' },
          { label: 'Displacement test tube placed in stand', points: 5, flag: 'tubeDispPlaced' },
          { label: 'Precipitation test tube placed in stand', points: 5, flag: 'tubeDoubleDispPlaced' },
        ],
      },
    },
    {
      name: 'Performing All Four Reactions Safely',
      maxPoints: 40,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Slaking of quicklime (CaO + H₂O) observed', points: 10, flag: 'slakedLimeFormed' },
          { label: 'Thermal decomposition of FeSO₄ observed', points: 10, flag: 'feso4Decomposed' },
          { label: 'Displacement of copper by iron nail observed', points: 10, flag: 'ironDisplacedCu' },
          { label: 'Precipitation of BaSO₄ observed', points: 10, flag: 'baSO4Precipitated' },
        ],
      },
    },
    {
      name: 'Observation & Reaction Classification Accuracy',
      maxPoints: 25,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'CaO + H₂O classified as Combination & Exothermic', points: 6, calcFieldId: 'class_cao', expectedValue: 1, tolerance: 0.1 },
          { label: 'FeSO₄ heating classified as Thermal Decomposition', points: 6, calcFieldId: 'class_feso4', expectedValue: 2, tolerance: 0.1 },
          { label: 'Fe + CuSO₄ classified as Displacement', points: 6, calcFieldId: 'class_fe_cuso4', expectedValue: 3, tolerance: 0.1 },
          { label: 'Na₂SO₄ + BaCl₂ classified as Double Displacement', points: 7, calcFieldId: 'class_precipitate', expectedValue: 4, tolerance: 0.1 },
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
    {
      id: 'water-before-cao',
      trigger: 'drop:water-bottle→beaker-zone',
      condition: { type: 'flag', key: 'hasCaO', equals: false },
      message: 'Place quicklime (CaO) lumps into the beaker first before adding water.',
      blocking: true,
    },
    {
      id: 'feso4-before-tube',
      trigger: 'drop:feso4-crystals→boiling-tube-zone',
      condition: { type: 'flag', key: 'boilingTubePlaced', equals: false },
      message: 'Clamp the Hard Glass Boiling Tube above the burner before adding FeSO₄·7H₂O crystals.',
      blocking: true,
    },
    {
      id: 'nail-before-cuso4',
      trigger: 'drop:iron-nail→displacement-tube-zone',
      condition: { type: 'flag', key: 'hasCuSO4', equals: false },
      message: 'Pour CuSO₄(aq) solution into the displacement test tube before immersing the iron nail.',
      blocking: true,
    },
    {
      id: 'bacl2-before-na2so4',
      trigger: 'drop:bacl2-bottle→doubledisp-tube-zone',
      condition: { type: 'flag', key: 'hasNa2SO4', equals: false },
      message: 'Pour Na₂SO₄(aq) solution into the precipitation test tube first before adding BaCl₂(aq).',
      blocking: true,
    },
  ],
};
