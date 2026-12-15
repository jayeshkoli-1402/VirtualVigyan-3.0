/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: Study of the Properties of Acetic Acid
 *  CBSE Class 10 Science — Carbon and its Compounds (Exp 10.5)
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Investigate the physical and chemical properties of ethanoic acid (CH₃COOH):
 *  1. Odour (sharp, pungent vinegar-like smell via safe hand-wafting)
 *  2. Miscibility in water (completely miscible forming a clear homogeneous solution)
 *  3. Action on blue litmus paper (turns blue litmus red — acidic nature)
 *  4. Reaction with solid NaHCO₃ (brisk CO₂ effervescence; gas turns lime water milky)
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

export const propertiesAceticAcid: ExperimentConfig = {
  id: 'properties-acetic-acid',
  title: 'Study of the Properties of Acetic Acid',
  subtitle: 'Odour, Miscibility in Water, Blue Litmus & Reaction with NaHCO₃',
  description:
    'Investigate ethanoic acid (acetic acid) by examining its characteristic vinegar odour via safe wafting, complete miscibility in water, acidic action on blue litmus paper, and brisk CO₂ effervescence with solid sodium hydrogen carbonate confirmed with lime water.',
  class: 10,
  subject: 'Chemistry',
  chapter: 'Carbon and its Compounds',
  difficulty: 'easy',
  themeColor: '#10b981',
  icon: '🌿',
  estimatedMinutes: 20,
  underDevelopment: false,
  adminOnly: false,

  // ── Apparatus ──
  apparatus: [
    {
      id: 'tube-acetic',
      component: 'TestTube',
      label: 'Tube 1: Acetic Acid (CH₃COOH)',
      icon: '🧪',
      initialProps: {
        width: 48,
        height: 152,
        liquidLevel: 0.44,
        liquidColor: 'rgba(241, 245, 249, 0.72)',
        label: 'Tube 1: CH₃COOH',
        shortLabel: '1',
      },
    },
    {
      id: 'tube-2-miscibility',
      component: 'TestTube',
      label: 'Tube 2: Clean Test Tube (Miscibility)',
      icon: '🧪',
      initialProps: {
        width: 48,
        height: 152,
        liquidLevel: 0,
        liquidColor: 'rgba(224, 242, 254, 0.72)',
        label: 'Tube 2: Miscibility',
        shortLabel: '2',
      },
    },
    {
      id: 'tube-3-nahco3',
      component: 'TestTube',
      label: 'Tube 3: Clean Test Tube (NaHCO₃ Test)',
      icon: '🧪',
      initialProps: {
        width: 48,
        height: 152,
        liquidLevel: 0,
        liquidColor: 'rgba(241, 245, 249, 0.72)',
        label: 'Tube 3: NaHCO₃ Test',
        shortLabel: '3',
      },
    },
    {
      id: 'blue-litmus',
      component: 'WatchGlass',
      label: 'Watch Glass with Blue Litmus Strip',
      icon: '🟦',
      initialProps: {
        width: 126,
        height: 52,
        litmusMode: true,
        label: 'Blue Litmus Strip',
      },
    },
    {
      id: 'tube-limewater',
      component: 'Beaker',
      label: 'Fresh Lime Water Beaker Ca(OH)₂',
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
      id: 'water-bottle',
      component: 'ReagentBottle',
      label: 'Distilled Water (H₂O)',
      icon: '💧',
      activeInSteps: ['test-miscibility'],
      initialProps: {
        liquidColor: 'rgba(224, 242, 254, 0.8)',
        label: 'Distilled H₂O',
      },
    },
    {
      id: 'acetic-bottle',
      component: 'ReagentBottle',
      label: 'Dilute Acetic Acid (CH₃COOH)',
      icon: '🧴',
      activeInSteps: ['test-miscibility', 'test-nahco3'],
      initialProps: {
        liquidColor: 'rgba(241, 245, 249, 0.78)',
        label: 'CH₃COOH',
      },
    },
    {
      id: 'glass-rod',
      component: 'GlassRod',
      label: 'Clean Glass Rod',
      icon: '🥢',
      activeInSteps: ['test-miscibility', 'test-litmus'],
      initialProps: { width: 14, height: 160, label: 'Glass Rod' },
    },
    {
      id: 'nahco3-bottle',
      component: 'ReagentBottle',
      label: 'Solid Sodium Hydrogen Carbonate (NaHCO₃)',
      icon: '🧂',
      activeInSteps: ['test-nahco3'],
      initialProps: {
        solidVariant: 'powder',
        solidColor: '#f8fafc',
        label: 'Solid NaHCO₃',
      },
    },
    {
      id: 'delivery-tube',
      component: 'GlassRod',
      label: 'Gas Delivery Tube (CO₂ Test)',
      icon: '🫧',
      activeInSteps: ['test-nahco3'],
      initialProps: { label: 'Gas Delivery Tube' },
    },
  ],

  // ── Drop Zones (strictly separated: equipment placement vs. reagent additions) ──
  dropZones: [
    // Equipment placement zones
    {
      id: 'stand-slot-1',
      label: 'Slot 1: Tube 1 (Acetic Acid)',
      accepts: ['tube-acetic'],
      position: { x: 18.625, y: 62.5 },
      size: { width: 5.8, height: 28 },
      rejectMessage: 'Place Tube 1 (Acetic Acid) into Stand Slot 1.',
    },
    {
      id: 'stand-slot-2',
      label: 'Slot 2: Tube 2 (Miscibility)',
      accepts: ['tube-2-miscibility'],
      position: { x: 24.875, y: 62.5 },
      size: { width: 5.8, height: 28 },
      rejectMessage: 'Place Tube 2 (Miscibility) into Stand Slot 2.',
    },
    {
      id: 'stand-slot-3',
      label: 'Slot 3: Tube 3 (NaHCO₃ Test)',
      accepts: ['tube-3-nahco3'],
      position: { x: 31.125, y: 62.5 },
      size: { width: 5.8, height: 28 },
      rejectMessage: 'Place Tube 3 (NaHCO₃ Test) into Stand Slot 3.',
    },
    {
      id: 'bench-litmus-zone',
      label: 'Watch Glass Position (Blue Litmus)',
      accepts: ['blue-litmus'],
      position: { x: 60, y: 74 },
      size: { width: 18, height: 18 },
      rejectMessage: 'Place the Watch Glass with Blue Litmus Strip on the bench area.',
    },
    {
      id: 'stand-limewater-zone',
      label: 'Fresh Lime Water Beaker',
      accepts: ['tube-limewater'],
      position: { x: 82, y: 69 },
      size: { width: 13, height: 24 },
      rejectMessage: 'Place the Fresh Lime Water beaker on the right side of the bench.',
    },

    // Separate reagent / tool target zones (visible only after equipment is placed)
    {
      id: 'tube-1-mouth',
      label: 'Into Tube 1 (CH₃COOH)',
      accepts: ['glass-rod'],
      position: { x: 18.625, y: 44 },
      size: { width: 5.8, height: 20 },
      rejectMessage: 'Dip the Clean Glass Rod into Tube 1 (Acetic Acid) for the litmus test.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-acetic' },
    },
    {
      id: 'tube-2-mouth',
      label: 'Into Tube 2 (Miscibility)',
      accepts: ['water-bottle', 'acetic-bottle', 'glass-rod'],
      position: { x: 24.875, y: 44 },
      size: { width: 5.8, height: 20 },
      rejectMessage: 'Add Distilled Water, Acetic Acid, and stir with the Glass Rod inside Tube 2.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-2-miscibility' },
    },
    {
      id: 'tube-3-mouth',
      label: 'Into Tube 3 (NaHCO₃ Test)',
      accepts: ['nahco3-bottle', 'acetic-bottle'],
      position: { x: 31.125, y: 44 },
      size: { width: 5.8, height: 20 },
      rejectMessage: 'Add solid NaHCO₃ and Acetic Acid into Tube 3.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-3-nahco3' },
    },
    {
      id: 'litmus-drop-zone',
      label: 'Touch Blue Litmus Strip',
      accepts: ['glass-rod'],
      position: { x: 60, y: 72 },
      size: { width: 16, height: 16 },
      rejectMessage: 'Use the Glass Rod dipped in Acetic Acid to touch the Blue Litmus Strip.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'blue-litmus' },
    },
    {
      id: 'limewater-mouth',
      label: 'Pass CO₂ into Lime Water',
      accepts: ['delivery-tube'],
      position: { x: 82, y: 58 },
      size: { width: 13, height: 14 },
      rejectMessage: 'Use the Gas Delivery Tube here to pass CO₂ gas from Tube 3 into Lime Water.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'tube-limewater' },
    },
  ],

  bench: {
    backgroundElements: [
      {
        component: 'TestTubeStand',
        position: { x: 28, y: 66 },
        scale: 1,
        props: {
          width: 240,
          height: 140,
          slots: 4,
        },
      },
    ],
  },

  // ── Steps ──
  steps: [
    {
      id: 'setup-workstation',
      label: '1. Setup Workstation',
      instruction:
        'Place Tube 1 (Acetic Acid), Tube 2 (Miscibility), and Tube 3 (NaHCO₃ Test) into Stand Slots 1–3, then place the Blue Litmus Watch Glass and Fresh Lime Water Beaker on the bench.',
      requiredActions: [
        'place-tube-1',
        'place-tube-2',
        'place-tube-3',
        'place-litmus',
        'place-limewater',
      ],
      type: 'lab',
    },
    {
      id: 'test-odour',
      label: '2. Activity 1: Odour of Acetic Acid',
      instruction:
        'Click "Waft Vapour Safely" (or click Tube 1) to gently waft the vapours of acetic acid toward your nose. Never inhale concentrated acid directly.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'odourNoted', equals: true },
          instruction:
            '✓ Characteristic sharp, pungent vinegar-like odour recorded! Click "Continue to Next Step →" to test water miscibility.',
        },
      ],
      requiredActions: ['waft-odour'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-miscibility',
      label: '3. Activity 2: Miscibility in Water',
      instruction:
        'Pour Distilled Water into Tube 2, then pour Dilute Acetic Acid into Tube 2, and stir with the Clean Glass Rod to observe miscibility.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'solubilityConfirmed', equals: true },
          instruction:
            '✓ Complete miscibility confirmed: acetic acid and water form a single clear, homogeneous solution with no separate layers. Click "Continue to Next Step →".',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'waterAddedTube2', equals: true },
              { type: 'flag', key: 'aceticAddedTube2', equals: true },
            ],
          },
          instruction:
            'Distilled water and acetic acid are in Tube 2. Drag the Clean Glass Rod into Tube 2 mouth to mix thoroughly.',
        },
        {
          condition: { type: 'flag', key: 'waterAddedTube2', equals: true },
          instruction:
            'Distilled water added to Tube 2! Next, drag Dilute Acetic Acid (CH₃COOH) onto Tube 2 mouth.',
        },
      ],
      requiredActions: ['add-water-tube2', 'add-acetic-tube2', 'mix-tube2'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-litmus',
      label: '4. Activity 3: Action on Blue Litmus',
      instruction:
        'Dip the Clean Glass Rod into Tube 1 (Acetic Acid) to collect a drop, then touch the Glass Rod onto the Blue Litmus Strip on the Watch Glass.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'litmusTurnedRed', equals: true },
          instruction:
            '✓ Blue litmus strip turned RED at the point of contact, confirming the acidic nature of ethanoic acid! Click "Continue to Next Step →".',
        },
        {
          condition: { type: 'flag', key: 'rodHasAcetic', equals: true },
          instruction:
            'Acetic acid drop collected on the Glass Rod! Now drag the Glass Rod onto the Blue Litmus Strip on the Watch Glass.',
        },
      ],
      requiredActions: ['dip-rod-acetic', 'touch-blue-litmus'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'test-nahco3',
      label: '5. Activity 4: Reaction with NaHCO₃ & Lime Water',
      instruction:
        'Add solid NaHCO₃ powder to Tube 3, then pour Dilute Acetic Acid into Tube 3 to observe brisk CO₂ effervescence. Finally, drag the Gas Delivery Tube onto the Lime Water beaker.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'limewaterMilky', equals: true },
          instruction:
            '✓ CO₂ gas from CH₃COOH + NaHCO₃ turned Fresh Lime Water MILKY white (CaCO₃↓)! Click "Proceed to Calculation →" to record observations.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'nahco3Reacted', equals: true },
              { type: 'flag', key: 'limewaterMilky', equals: false },
            ],
          },
          instruction:
            'Brisk CO₂ effervescence observed in Tube 3! Drag the Gas Delivery Tube onto the Fresh Lime Water beaker to confirm CO₂ gas.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'nahco3Added', equals: true },
              { type: 'flag', key: 'nahco3Reacted', equals: false },
            ],
          },
          instruction:
            'Solid NaHCO₃ powder added to Tube 3! Now pour Dilute Acetic Acid (CH₃COOH) into Tube 3.',
        },
      ],
      requiredActions: ['add-nahco3-tube3', 'add-acetic-tube3', 'pass-co2-limewater'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: '6. Observation Matrix & Deductions',
      instruction:
        'Review your recorded laboratory observations and answer the multiple-choice inference questions for each property of acetic acid.',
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
    // Step 1: Setup Workstation
    {
      id: 'act-place-tube-1',
      trigger: { type: 'drop', source: 'tube-acetic', target: 'stand-slot-1' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-acetic', zoneId: 'stand-slot-1' },
        { type: 'setFlag', key: 'tube1Placed', value: true },
      ],
      completesAction: 'place-tube-1',
    },
    {
      id: 'act-place-tube-2',
      trigger: { type: 'drop', source: 'tube-2-miscibility', target: 'stand-slot-2' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-2-miscibility', zoneId: 'stand-slot-2' },
        { type: 'setFlag', key: 'tube2Placed', value: true },
      ],
      completesAction: 'place-tube-2',
    },
    {
      id: 'act-place-tube-3',
      trigger: { type: 'drop', source: 'tube-3-nahco3', target: 'stand-slot-3' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-3-nahco3', zoneId: 'stand-slot-3' },
        { type: 'setFlag', key: 'tube3Placed', value: true },
      ],
      completesAction: 'place-tube-3',
    },
    {
      id: 'act-place-litmus',
      trigger: { type: 'drop', source: 'blue-litmus', target: 'bench-litmus-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'blue-litmus', zoneId: 'bench-litmus-zone' },
        { type: 'setFlag', key: 'litmusPaperPlaced', value: true },
      ],
      completesAction: 'place-litmus',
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

    // Step 2: Activity 1 — Odour (Waft Vapour Safely)
    {
      id: 'act-waft-odour',
      trigger: { type: 'click', elementId: 'waft-odour' },
      conditions: [{ type: 'stepReached', stepId: 'test-odour' }],
      blockMessage: 'Complete Step 1 (place all apparatus on the bench) before testing odour.',
      guard: {
        condition: { type: 'flag', key: 'odourNoted', equals: true },
        message: 'Acetic acid odour has already been tested: sharp pungent vinegar-like smell.',
      },
      effects: [
        { type: 'setFlag', key: 'odourNoted', value: true },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-acetic',
          prop: 'label',
          value: '👃 Sharp pungent vinegar-like odour',
        },
      ],
      completesAction: 'waft-odour',
      animation: {
        type: 'mix',
        durationMs: 2600,
        animatingFlag: 'isWaftingOdour',
        effectsAfterAnimation: true,
      },
    },

    // Step 3: Activity 2 — Miscibility in Water
    {
      id: 'act-add-water-tube2',
      trigger: { type: 'drop', source: 'water-bottle', target: 'tube-2-mouth' },
      conditions: [{ type: 'stepReached', stepId: 'test-miscibility' }],
      blockMessage: 'Complete Step 2 (Odour Test) before starting the Water Miscibility test.',
      guard: {
        condition: { type: 'flag', key: 'waterAddedTube2', equals: true },
        message: 'Distilled water has already been added to Tube 2.',
      },
      effects: [
        { type: 'setFlag', key: 'waterAddedTube2', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-2-miscibility', prop: 'liquidLevel', value: 0.35 },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-2-miscibility',
          prop: 'liquidColor',
          value: 'rgba(224, 242, 254, 0.72)',
        },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-2-miscibility',
          prop: 'label',
          value: 'Distilled Water (H₂O)',
        },
      ],
      completesAction: 'add-water-tube2',
      animation: {
        type: 'pour',
        durationMs: 1800,
        animatingFlag: 'isPouringWater2',
        effectsAfterAnimation: true,
      },
    },
    {
      id: 'act-add-acetic-tube2',
      trigger: { type: 'drop', source: 'acetic-bottle', target: 'tube-2-mouth' },
      conditions: [
        { type: 'stepReached', stepId: 'test-miscibility' },
        { type: 'flag', key: 'waterAddedTube2', equals: true },
      ],
      blockMessage: 'Pour Distilled Water into Tube 2 first before adding Acetic Acid.',
      guard: {
        condition: { type: 'flag', key: 'aceticAddedTube2', equals: true },
        message: 'Acetic acid has already been added to Tube 2. Stir with the Glass Rod to mix.',
      },
      effects: [
        { type: 'setFlag', key: 'aceticAddedTube2', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-2-miscibility', prop: 'liquidLevel', value: 0.66 },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-2-miscibility',
          prop: 'liquidColor',
          value: 'rgba(226, 238, 252, 0.68)',
        },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-2-miscibility',
          prop: 'label',
          value: 'H₂O + CH₃COOH (Stir to mix)',
        },
      ],
      completesAction: 'add-acetic-tube2',
      animation: {
        type: 'pour',
        durationMs: 1800,
        animatingFlag: 'isPouringAcetic2',
        effectsAfterAnimation: true,
      },
    },
    {
      id: 'act-mix-tube2',
      trigger: { type: 'drop', source: 'glass-rod', target: 'tube-2-mouth' },
      conditions: [
        { type: 'stepReached', stepId: 'test-miscibility' },
        { type: 'flag', key: 'waterAddedTube2', equals: true },
        { type: 'flag', key: 'aceticAddedTube2', equals: true },
      ],
      blockMessage: 'Add both Distilled Water and Acetic Acid to Tube 2 before stirring.',
      guard: {
        condition: { type: 'flag', key: 'solubilityConfirmed', equals: true },
        message: 'Tube 2 has already been mixed into a clear homogeneous solution.',
      },
      effects: [
        { type: 'setFlag', key: 'solubilityConfirmed', value: true },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-2-miscibility',
          prop: 'liquidColor',
          value: 'rgba(224, 242, 254, 0.62)',
        },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-2-miscibility',
          prop: 'label',
          value: 'Clear Homogeneous Solution (Miscible)',
        },
      ],
      completesAction: 'mix-tube2',
      animation: {
        type: 'stir',
        durationMs: 2200,
        animatingFlag: 'isMixingTube2',
        effectsAfterAnimation: true,
      },
    },

    // Step 4: Activity 3 — Blue Litmus Test
    {
      id: 'act-dip-rod-acetic',
      trigger: { type: 'drop', source: 'glass-rod', target: 'tube-1-mouth' },
      conditions: [{ type: 'stepReached', stepId: 'test-litmus' }],
      blockMessage: 'Complete Step 3 (Miscibility in Water) before starting the Blue Litmus test.',
      guard: {
        condition: { type: 'flag', key: 'rodHasAcetic', equals: true },
        message: 'The Glass Rod already has acetic acid on its tip. Touch it onto the Blue Litmus Strip.',
      },
      effects: [{ type: 'setFlag', key: 'rodHasAcetic', value: true }],
      completesAction: 'dip-rod-acetic',
      animation: {
        type: 'collect',
        durationMs: 950,
        animatingFlag: 'isCollectingAcetic',
        effectsAfterAnimation: true,
      },
    },
    {
      id: 'act-touch-blue-litmus',
      trigger: { type: 'drop', source: 'glass-rod', target: 'litmus-drop-zone' },
      conditions: [
        { type: 'stepReached', stepId: 'test-litmus' },
        { type: 'flag', key: 'rodHasAcetic', equals: true },
      ],
      blockMessage: 'Dip the Clean Glass Rod into Tube 1 (Acetic Acid) first to pick up a drop.',
      guard: {
        condition: { type: 'flag', key: 'litmusTurnedRed', equals: true },
        message: 'Blue litmus paper has already been tested and turned RED.',
      },
      effects: [
        { type: 'setFlag', key: 'litmusTurnedRed', value: true },
        {
          type: 'setApparatusProp',
          apparatusId: 'blue-litmus',
          prop: 'label',
          value: '🟥 Blue litmus turned RED (Acidic)',
        },
      ],
      completesAction: 'touch-blue-litmus',
      animation: {
        type: 'color-change',
        durationMs: 1800,
        animatingFlag: 'isTurningLitmusRed',
        effectsAfterAnimation: true,
      },
    },

    // Step 5: Activity 4 — Reaction with Solid NaHCO₃ & Lime Water
    {
      id: 'act-add-nahco3-tube3',
      trigger: { type: 'drop', source: 'nahco3-bottle', target: 'tube-3-mouth' },
      conditions: [{ type: 'stepReached', stepId: 'test-nahco3' }],
      blockMessage: 'Complete Step 4 (Blue Litmus Test) before testing with NaHCO₃.',
      guard: {
        condition: { type: 'flag', key: 'nahco3Added', equals: true },
        message: 'Solid NaHCO₃ has already been added to Tube 3. Pour Acetic Acid into Tube 3 next.',
      },
      effects: [
        { type: 'setFlag', key: 'nahco3Added', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-3-nahco3', prop: 'hasPowder', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-3-nahco3', prop: 'powderColor', value: '#f8fafc' },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-3-nahco3',
          prop: 'label',
          value: 'Solid NaHCO₃ Powder Added',
        },
      ],
      completesAction: 'add-nahco3-tube3',
      animation: {
        type: 'settle',
        durationMs: 1500,
        animatingFlag: 'isAddingNaHCO3',
        effectsAfterAnimation: true,
      },
    },
    {
      id: 'act-add-acetic-tube3',
      trigger: { type: 'drop', source: 'acetic-bottle', target: 'tube-3-mouth' },
      conditions: [
        { type: 'stepReached', stepId: 'test-nahco3' },
        { type: 'flag', key: 'nahco3Added', equals: true },
      ],
      blockMessage: 'Add solid NaHCO₃ powder to Tube 3 first before pouring Acetic Acid.',
      guard: {
        condition: { type: 'flag', key: 'nahco3Reacted', equals: true },
        message: 'Acetic acid has already reacted with NaHCO₃ in Tube 3. Pass CO₂ through Lime Water.',
      },
      effects: [
        { type: 'setFlag', key: 'nahco3Reacted', value: true },
        { type: 'setFlag', key: 'gasEvolving', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-3-nahco3', prop: 'hasPowder', value: false },
        { type: 'setApparatusProp', apparatusId: 'tube-3-nahco3', prop: 'liquidLevel', value: 0.48 },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-3-nahco3',
          prop: 'liquidColor',
          value: 'rgba(241, 245, 249, 0.78)',
        },
        { type: 'setApparatusProp', apparatusId: 'tube-3-nahco3', prop: 'effervescenceRate', value: 0.9 },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-3-nahco3',
          prop: 'label',
          value: 'Brisk CO₂ Effervescence!',
        },
      ],
      completesAction: 'add-acetic-tube3',
      animation: {
        type: 'pour',
        durationMs: 2000,
        animatingFlag: 'isEffervescingCO2',
        effectsAfterAnimation: true,
      },
    },
    {
      id: 'act-pass-co2-limewater',
      trigger: { type: 'drop', source: 'delivery-tube', target: 'limewater-mouth' },
      conditions: [
        { type: 'stepReached', stepId: 'test-nahco3' },
        { type: 'flag', key: 'nahco3Reacted', equals: true },
      ],
      blockMessage: 'Add NaHCO₃ and Acetic Acid to Tube 3 first so CO₂ gas is generated.',
      guard: {
        condition: { type: 'flag', key: 'limewaterMilky', equals: true },
        message: 'CO₂ gas has already been passed into the Lime Water beaker and turned it milky.',
      },
      effects: [
        { type: 'setFlag', key: 'co2PassedToLimewater', value: true },
        { type: 'setFlag', key: 'limewaterMilky', value: true },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-limewater',
          prop: 'liquidColor',
          value: 'rgba(255, 255, 255, 0.94)',
        },
        {
          type: 'setApparatusProp',
          apparatusId: 'tube-limewater',
          prop: 'label',
          value: 'Lime Water Turned MILKY (CaCO₃↓)',
        },
      ],
      completesAction: 'pass-co2-limewater',
      animation: {
        type: 'bubble',
        durationMs: 2600,
        animatingFlag: 'isPassingCO2',
        effectsAfterAnimation: true,
      },
    },
  ],

  // ── Chemistry ──
  chemistry: {
    reaction: 'CH₃COOH(aq) + NaHCO₃(s) → CH₃COONa(aq) + H₂O(l) + CO₂(g)↑ ; Ca(OH)₂(aq) + CO₂(g) → CaCO₃(s)↓ + H₂O(l)',
    reactionType: 'Carboxylic Acid Properties, Acid-Bicarbonate Neutralization & Carbonate Precipitation',
    constants: {
      waterVolume: 5,
    },
  },

  // ── Calculation / Recorded Observations & MCQs ──
  calculation: {
    title: 'Acetic Acid Properties — Observations & Assessment',
    sectionTitle: 'Observation-Based Deductions (Select the Best Answer)',
    recordedValuesTitle: 'VERIFIED EXPERIMENTAL OBSERVATIONS',
    instruction:
      'Review the recorded observations from your four practical activities and select the correct scientific inference for each question.',
    recordedValues: [
      {
        label: 'Activity 1 — Odour (Wafted Safely)',
        value: 'Sharp, pungent vinegar-like smell',
      },
      {
        label: 'Activity 2 — Miscibility in Water',
        value: 'Completely miscible (single clear layer)',
      },
      {
        label: 'Activity 3 — Action on Blue Litmus',
        value: 'Blue litmus turned RED',
      },
      {
        label: 'Activity 4 — With Solid NaHCO₃ & Lime Water',
        value: 'Brisk CO₂ effervescence; lime water turned milky',
      },
    ],
    fields: [
      {
        id: 'prop_odour',
        section: 'Activity 1: Physical Property — Odour',
        label: '1. What characteristic odour is observed when acetic acid vapours are wafted safely?',
        unit: '',
        expectedValue: 1,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Sharp, pungent vinegar-like odour',
          'Sweet fruity ester-like smell',
          'Foul smell of rotten eggs',
        ],
        explanation:
          'Acetic acid (ethanoic acid) is the active acid in household vinegar (5–8% solution), giving it a sharp, pungent vinegar-like smell.',
        incorrectExplanation:
          'Recall Activity 1: wafting Tube 1 revealed a sharp vinegar aroma (not fruity like an ester or rotten-egg like H₂S).',
      },
      {
        id: 'prop_solubility',
        section: 'Activity 2: Solubility / Miscibility in Water',
        label: '2. What happens when acetic acid is added to distilled water and mixed?',
        unit: '',
        expectedValue: 1,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'It is completely miscible and forms a clear homogeneous solution',
          'It floats on water as a separate oily upper layer',
          'It forms an insoluble white suspension',
        ],
        explanation:
          'The polar −COOH carboxyl group forms strong intermolecular hydrogen bonds with water molecules, making acetic acid miscible with water in all proportions.',
        incorrectExplanation:
          'In Tube 2, mixing water and acetic acid produced a single clear liquid phase with no two layers.',
      },
      {
        id: 'prop_litmus',
        section: 'Activity 3: Action on Litmus Indicator',
        label: '3. What colour change occurs when a drop of acetic acid touches blue litmus paper?',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Blue litmus remains blue (neutral)',
          'Blue litmus turns red (acidic)',
          'Blue litmus becomes colourless (bleached)',
        ],
        explanation:
          'Acetic acid ionises partially in aqueous solution to furnish H⁺(aq) / H₃O⁺ ions, turning blue litmus paper red.',
        incorrectExplanation:
          'Check the Watch Glass from Activity 3: the blue litmus paper turned red at the contact spot, proving acidic behavior.',
      },
      {
        id: 'prop_gas',
        section: 'Activity 4: Reaction with Sodium Hydrogen Carbonate',
        label: '4. Which gas is liberated with brisk effervescence when CH₃COOH reacts with solid NaHCO₃?',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Hydrogen gas (H₂) — burns with a squeaky pop sound',
          'Carbon dioxide gas (CO₂) — turns freshly prepared lime water milky',
          'Oxygen gas (O₂) — relights a glowing splinter',
        ],
        explanation:
          'CH₃COOH(aq) + NaHCO₃(s) → CH₃COONa(aq) + H₂O(l) + CO₂(g)↑. Passing CO₂ into lime water precipitates insoluble white CaCO₃↓, turning it milky.',
        incorrectExplanation:
          'In Activity 4, the evolved gas passed into the Lime Water beaker formed white CaCO₃↓ precipitate, which confirms CO₂.',
      },
      {
        id: 'prop_equation',
        section: 'Activity 4: Chemical Equation & Products',
        label: '5. Besides H₂O and CO₂, which salt is formed when acetic acid reacts with NaHCO₃?',
        unit: '',
        expectedValue: 3,
        tolerance: 0.1,
        toleranceType: 'absolute',
        options: [
          'Sodium carbonate (Na₂CO₃)',
          'Calcium carbonate (CaCO₃)',
          'Sodium ethanoate / sodium acetate (CH₃COONa)',
        ],
        explanation:
          'Neutralization of ethanoic acid with sodium hydrogen carbonate yields aqueous sodium ethanoate (CH₃COONa), liquid water, and carbon dioxide gas.',
        incorrectExplanation:
          'Write the balanced equation: CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑. The soluble salt formed is sodium ethanoate (CH₃COONa).',
      },
    ],
  },

  conclusion:
    'Ethanoic acid (acetic acid, CH₃COOH) is a colourless organic acid with a sharp, pungent vinegar-like odour. It is completely miscible with water in all proportions to form a clear homogeneous solution, turns blue litmus paper red due to the release of H⁺(aq) ions, and reacts briskly with solid sodium hydrogen carbonate (NaHCO₃) to form sodium ethanoate, water, and carbon dioxide gas (CO₂↑), which turns freshly prepared lime water milky white due to insoluble CaCO₃ formation.',

  // ── Viva Voce ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: 'What is the characteristic odour of acetic acid similar to?',
        options: ['Rotten eggs', 'Vinegar', 'Ammonia', 'Camphor'],
        correctIndex: 1,
        explanation:
          'Household vinegar is a 5–8% dilute aqueous solution of acetic (ethanoic) acid, giving it its familiar sharp, sour smell.',
      },
      {
        id: 'q2',
        question: 'Why is acetic acid completely miscible with water?',
        options: [
          'It is a non-polar hydrocarbon',
          'Its −COOH group forms hydrogen bonds with water molecules',
          'It has a higher density than mercury',
          'It decomposes water into H₂ and O₂',
        ],
        correctIndex: 1,
        explanation:
          'The polar carboxyl (−COOH) group forms strong hydrogen bonds with water molecules, making acetic acid soluble in all proportions.',
      },
      {
        id: 'q3',
        question: 'Which gas is released when acetic acid reacts with solid NaHCO₃?',
        options: ['Hydrogen gas', 'Oxygen gas', 'Carbon dioxide gas', 'Nitrogen dioxide'],
        correctIndex: 2,
        explanation:
          'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑. The liberated carbon dioxide gas turns lime water milky white.',
      },
      {
        id: 'q4',
        question: 'Why does lime water turn milky when CO₂ from the NaHCO₃ reaction is bubbled into it?',
        options: [
          'Formation of insoluble white calcium carbonate (CaCO₃) precipitate',
          'Dissolution of sodium chloride',
          'Condensation of water vapour',
          'Formation of blue copper sulphate',
        ],
        correctIndex: 0,
        explanation:
          'Ca(OH)₂(aq) + CO₂(g) → CaCO₃(s)↓ + H₂O(l). Suspended white CaCO₃ particles make the lime water appear milky.',
      },
    ],
  },

  // ── Scoring (Strictly 100 Points Total) ──
  scoring: [
    {
      name: 'Apparatus & Workstation Setup',
      maxPoints: 15,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Tube 1 (Acetic acid) placed in Stand Slot 1', points: 3, flag: 'tube1Placed' },
          { label: 'Tube 2 (Miscibility) placed in Stand Slot 2', points: 3, flag: 'tube2Placed' },
          { label: 'Tube 3 (NaHCO₃ test) placed in Stand Slot 3', points: 3, flag: 'tube3Placed' },
          { label: 'Watch Glass with Blue Litmus placed on bench', points: 3, flag: 'litmusPaperPlaced' },
          { label: 'Fresh Lime Water beaker placed on bench', points: 3, flag: 'limewaterPlaced' },
        ],
      },
    },
    {
      name: 'Experimental Activities & Observations',
      maxPoints: 45,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Activity 1: Acetic acid odour wafted safely', points: 10, flag: 'odourNoted' },
          { label: 'Activity 2: Water + acetic acid mixed (homogeneous)', points: 12, flag: 'solubilityConfirmed' },
          { label: 'Activity 3: Blue litmus tested & turned red', points: 11, flag: 'litmusTurnedRed' },
          { label: 'Activity 4: NaHCO₃ reacted & lime water turned milky', points: 12, flag: 'limewaterMilky' },
        ],
      },
    },
    {
      name: 'Observation Analysis & Deductions',
      maxPoints: 25,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Vinegar-like odour identified', points: 5, calcFieldId: 'prop_odour', expectedValue: 1, tolerance: 0.1 },
          { label: 'Complete miscibility in water identified', points: 5, calcFieldId: 'prop_solubility', expectedValue: 1, tolerance: 0.1 },
          { label: 'Blue litmus turning red identified', points: 5, calcFieldId: 'prop_litmus', expectedValue: 2, tolerance: 0.1 },
          { label: 'CO₂ gas confirmed via lime water test', points: 5, calcFieldId: 'prop_gas', expectedValue: 2, tolerance: 0.1 },
          { label: 'Sodium ethanoate product identified', points: 5, calcFieldId: 'prop_equation', expectedValue: 3, tolerance: 0.1 },
        ],
      },
    },
    {
      name: 'Viva Voce Examination',
      maxPoints: 15,
      evaluator: { type: 'vivaQuiz' },
    },
  ],

  // ── Validation Rules (Step Gating & Duplicate Guards) ──
  validation: [
    // Activity 2 (Miscibility) rules
    {
      id: 'water-tube2-early',
      trigger: 'drop:water-bottle→tube-2-mouth',
      condition: { type: 'not', condition: { type: 'stepReached', stepId: 'test-miscibility' } },
      message: 'Complete Activity 1 (Odour Test) before starting Activity 2 (Miscibility in Water).',
      blocking: true,
    },
    {
      id: 'water-tube2-duplicate',
      trigger: 'drop:water-bottle→tube-2-mouth',
      condition: { type: 'flag', key: 'waterAddedTube2', equals: true },
      message: 'Distilled water has already been added to Tube 2.',
      blocking: true,
    },
    {
      id: 'acetic-tube2-early',
      trigger: 'drop:acetic-bottle→tube-2-mouth',
      condition: { type: 'not', condition: { type: 'stepReached', stepId: 'test-miscibility' } },
      message: 'Complete Activity 1 (Odour Test) before starting Activity 2 (Miscibility in Water).',
      blocking: true,
    },
    {
      id: 'acetic-tube2-no-water',
      trigger: 'drop:acetic-bottle→tube-2-mouth',
      condition: { type: 'flag', key: 'waterAddedTube2', equals: false },
      message: 'Pour Distilled Water into Tube 2 first before adding Dilute Acetic Acid.',
      blocking: true,
    },
    {
      id: 'acetic-tube2-duplicate',
      trigger: 'drop:acetic-bottle→tube-2-mouth',
      condition: { type: 'flag', key: 'aceticAddedTube2', equals: true },
      message: 'Dilute Acetic Acid has already been added to Tube 2. Stir with the Glass Rod next.',
      blocking: true,
    },
    {
      id: 'mix-tube2-incomplete',
      trigger: 'drop:glass-rod→tube-2-mouth',
      condition: {
        type: 'or',
        conditions: [
          { type: 'flag', key: 'waterAddedTube2', equals: false },
          { type: 'flag', key: 'aceticAddedTube2', equals: false },
        ],
      },
      message: 'Add both Distilled Water and Acetic Acid into Tube 2 before stirring.',
      blocking: true,
    },
    {
      id: 'mix-tube2-duplicate',
      trigger: 'drop:glass-rod→tube-2-mouth',
      condition: { type: 'flag', key: 'solubilityConfirmed', equals: true },
      message: 'Tube 2 has already been stirred into a homogeneous solution.',
      blocking: true,
    },

    // Activity 3 (Blue Litmus) rules
    {
      id: 'dip-rod-early',
      trigger: 'drop:glass-rod→tube-1-mouth',
      condition: { type: 'not', condition: { type: 'stepReached', stepId: 'test-litmus' } },
      message: 'Complete Activity 2 (Miscibility in Water) before testing Blue Litmus in Activity 3.',
      blocking: true,
    },
    {
      id: 'dip-rod-duplicate',
      trigger: 'drop:glass-rod→tube-1-mouth',
      condition: { type: 'flag', key: 'rodHasAcetic', equals: true },
      message: 'The Glass Rod already carries acetic acid. Touch it onto the Blue Litmus Strip.',
      blocking: true,
    },
    {
      id: 'touch-litmus-early',
      trigger: 'drop:glass-rod→litmus-drop-zone',
      condition: { type: 'not', condition: { type: 'stepReached', stepId: 'test-litmus' } },
      message: 'Complete Activity 2 (Miscibility in Water) before testing Blue Litmus in Activity 3.',
      blocking: true,
    },
    {
      id: 'touch-litmus-dry-rod',
      trigger: 'drop:glass-rod→litmus-drop-zone',
      condition: { type: 'flag', key: 'rodHasAcetic', equals: false },
      message: 'Dip the Clean Glass Rod into Tube 1 (Acetic Acid) first before touching the Blue Litmus Strip.',
      blocking: true,
    },
    {
      id: 'touch-litmus-duplicate',
      trigger: 'drop:glass-rod→litmus-drop-zone',
      condition: { type: 'flag', key: 'litmusTurnedRed', equals: true },
      message: 'Blue litmus paper has already been tested and turned RED.',
      blocking: true,
    },

    // Activity 4 (NaHCO₃ + Lime Water) rules
    {
      id: 'nahco3-early',
      trigger: 'drop:nahco3-bottle→tube-3-mouth',
      condition: { type: 'not', condition: { type: 'stepReached', stepId: 'test-nahco3' } },
      message: 'Complete Activity 3 (Blue Litmus Test) before starting Activity 4 (NaHCO₃ Reaction).',
      blocking: true,
    },
    {
      id: 'nahco3-duplicate',
      trigger: 'drop:nahco3-bottle→tube-3-mouth',
      condition: { type: 'flag', key: 'nahco3Added', equals: true },
      message: 'Solid NaHCO₃ has already been added to Tube 3. Pour Acetic Acid into Tube 3 next.',
      blocking: true,
    },
    {
      id: 'acetic-tube3-early',
      trigger: 'drop:acetic-bottle→tube-3-mouth',
      condition: { type: 'not', condition: { type: 'stepReached', stepId: 'test-nahco3' } },
      message: 'Complete Activity 3 (Blue Litmus Test) before starting Activity 4 (NaHCO₃ Reaction).',
      blocking: true,
    },
    {
      id: 'acetic-tube3-no-nahco3',
      trigger: 'drop:acetic-bottle→tube-3-mouth',
      condition: { type: 'flag', key: 'nahco3Added', equals: false },
      message: 'Add solid NaHCO₃ powder into Tube 3 first before pouring Acetic Acid.',
      blocking: true,
    },
    {
      id: 'acetic-tube3-duplicate',
      trigger: 'drop:acetic-bottle→tube-3-mouth',
      condition: { type: 'flag', key: 'nahco3Reacted', equals: true },
      message: 'Acetic acid has already reacted with NaHCO₃ in Tube 3. Use the Gas Delivery Tube on Lime Water.',
      blocking: true,
    },
    {
      id: 'delivery-tube-no-co2',
      trigger: 'drop:delivery-tube→limewater-mouth',
      condition: { type: 'flag', key: 'nahco3Reacted', equals: false },
      message: 'Add solid NaHCO₃ and Acetic Acid to Tube 3 first to evolve CO₂ gas.',
      blocking: true,
    },
    {
      id: 'delivery-tube-duplicate',
      trigger: 'drop:delivery-tube→limewater-mouth',
      condition: { type: 'flag', key: 'limewaterMilky', equals: true },
      message: 'CO₂ gas has already been delivered to Lime Water and turned it milky.',
      blocking: true,
    },
  ],
};
