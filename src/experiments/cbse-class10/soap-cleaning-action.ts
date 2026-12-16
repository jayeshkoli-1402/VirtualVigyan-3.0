/**
 * ═══════════════════════════════════════════════════════════════════
 *  Cleaning Action of Soap in Soft and Hard Water
 *  CBSE Class 10 — Carbon and its Compounds
 *
 *  Complete Config-Driven Interactive Laboratory Experiment:
 *   1. Setup 4-slot stand and labeled Test Tubes A (Soft) & B (Hard)
 *   2. Add equal 10 mL volumes of Soft Water and Hard Water (CaCl₂)
 *   3. Add 1% soap solution dropwise to Soft Water, cork & shake → stable lather
 *   4. Add 1% soap solution dropwise to Hard Water, observe white curdy
 *      calcium stearate scum (2C₁₇H₃₅COONa + CaCl₂ → Ca(C₁₇H₃₅COO)₂↓ + 2NaCl),
 *      continue adding excess soap, cork & shake → persistent lather
 *   5. Compare soap drops consumed, difference, and % increase in Calculation view
 *   6. Review 100-point scoring, comparative conclusion & Viva Voce
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

export const soapCleaningAction: ExperimentConfig = {
  id: 'soap-cleaning-action',
  title: 'Cleaning Action of Soap in Soft and Hard Water',
  subtitle: 'Compare lather formation, dropwise soap consumption, and curdy scum precipitation in soft vs hard water',
  description:
    'Investigate the cleaning efficiency of 1% soap solution in equal volumes (10 mL) of soft water versus hard water containing Ca²⁺ ions, observing curdy calcium stearate scum and stable lather formation.',
  class: 10,
  subject: 'Chemistry',
  chapter: 'Carbon and its Compounds',
  difficulty: 'medium',
  themeColor: '#0284c7',
  icon: '🫧',
  estimatedMinutes: 20,
  underDevelopment: false,
  adminOnly: false,

  // ── 1. Apparatus & Reagents ────────────────────────────────────
  apparatus: [
    {
      id: 'test-tube-stand',
      component: 'TestTubeStand',
      label: 'Test Tube Stand',
      icon: '🧪',
      activeInSteps: ['setup-tubes'],
      initialProps: {
        slots: 4,
        width: 240,
        height: 140,
        label: 'Test Tube Stand',
      },
    },
    {
      id: 'tube-soft',
      component: 'TestTube',
      label: 'Test Tube A (Soft Water)',
      icon: '🧫',
      activeInSteps: ['setup-tubes', 'fill-water', 'test-soft-water'],
      initialProps: {
        label: 'Tube A (Soft)',
        width: 44,
        height: 135,
        capacityMl: 25,
        liquidLevel: 0,
        foamLevel: 0,
        scumLevel: 0,
        showTicks: true,
      },
    },
    {
      id: 'tube-hard',
      component: 'TestTube',
      label: 'Test Tube B (Hard Water)',
      icon: '🧫',
      activeInSteps: ['setup-tubes', 'fill-water', 'test-hard-water'],
      initialProps: {
        label: 'Tube B (Hard)',
        width: 44,
        height: 135,
        capacityMl: 25,
        liquidLevel: 0,
        foamLevel: 0,
        scumLevel: 0,
        showTicks: true,
      },
    },
    {
      id: 'soft-water-bottle',
      component: 'ReagentBottle',
      label: 'Soft Water (Distilled)',
      icon: '💧',
      activeInSteps: ['fill-water'],
      initialProps: {
        label: 'Soft Water (H₂O)',
        chemicalFormula: 'H₂O (0 ppm Ca²⁺)',
        reagentColor: '#e0f2fe',
        liquidColor: '#bae6fd',
        liquidLevel: 0.78,
      },
    },
    {
      id: 'hard-water-bottle',
      component: 'ReagentBottle',
      label: 'Hard Water (CaCl₂ Solution)',
      icon: '💧',
      activeInSteps: ['fill-water'],
      initialProps: {
        label: 'Hard Water (CaCl₂)',
        chemicalFormula: 'CaCl₂(aq)',
        reagentColor: '#fef3c7',
        liquidColor: '#fde68a',
        liquidLevel: 0.78,
      },
    },
    {
      id: 'soap-dropper',
      component: 'Dropper',
      label: '1% Soap Solution Dropper',
      icon: '🫧',
      activeInSteps: ['test-soft-water', 'test-hard-water'],
      initialProps: {
        label: '1% Soap Solution',
        chemicalFormula: 'C₁₇H₃₅COONa',
        liquidColor: '#e0f2fe',
        liquidLevel: 0.85,
        maxDropCount: 40,
      },
    },
    {
      id: 'rubber-cork',
      component: 'RubberCork',
      label: 'Rubber Cork',
      icon: '🔌',
      activeInSteps: ['test-soft-water', 'test-hard-water'],
      initialProps: {
        label: 'Rubber Cork',
        width: 36,
        height: 28,
      },
    },
  ],

  // ── 2. Lab Bench Drop Zones ────────────────────────────────────
  dropZones: [
    {
      id: 'stand-zone',
      label: 'Test Tube Stand Area',
      accepts: ['test-tube-stand'],
      position: { x: 46, y: 66 },
      size: { width: 40, height: 32 },
      rejectMessage: 'Place the 4-slot Test Tube Stand in the center area first.',
    },
    {
      id: 'stand-slot-soft',
      label: 'Stand Slot A (Soft Water Tube)',
      accepts: ['tube-soft'],
      position: { x: 36.625, y: 62.5 },
      size: { width: 10, height: 32 },
      rejectMessage: 'Mount Test Tube A (Soft Water) in Stand Slot A.',
      visibleWhen: { type: 'flag', key: 'standPlaced', equals: true },
    },
    {
      id: 'stand-slot-hard',
      label: 'Stand Slot B (Hard Water Tube)',
      accepts: ['tube-hard'],
      position: { x: 55.375, y: 62.5 },
      size: { width: 10, height: 32 },
      rejectMessage: 'Mount Test Tube B (Hard Water) in Stand Slot B.',
      visibleWhen: { type: 'flag', key: 'standPlaced', equals: true },
    },
    {
      id: 'tube-soft-mouth',
      label: 'Tube A Mouth (Soft Water / Soap / Cork)',
      accepts: ['soft-water-bottle', 'soap-dropper', 'rubber-cork'],
      position: { x: 36.625, y: 44 },
      size: { width: 13, height: 22 },
      rejectMessage: 'Tube A only accepts Soft Water, 1% Soap Solution Dropper, or Rubber Cork.',
      visibleWhen: { type: 'flag', key: 'tubeSoftPlaced', equals: true },
    },
    {
      id: 'tube-hard-mouth',
      label: 'Tube B Mouth (Hard Water / Soap / Cork)',
      accepts: ['hard-water-bottle', 'soap-dropper', 'rubber-cork'],
      position: { x: 55.375, y: 44 },
      size: { width: 13, height: 22 },
      rejectMessage: 'Tube B only accepts Hard Water (CaCl₂), 1% Soap Solution Dropper, or Rubber Cork.',
      visibleWhen: { type: 'flag', key: 'tubeHardPlaced', equals: true },
    },
  ],

  bench: {
    aspectRatio: 16 / 10,
  },

  // ── 3. Initial State ───────────────────────────────────────────
  initialVariables: {
    dropsSoft: 0,
    dropsHard: 0,
    waterVolume: 10,
    soapConc: 1,
  },

  initialFlags: {
    standPlaced: false,
    tubeSoftPlaced: false,
    tubeHardPlaced: false,
    softWaterFilled: false,
    hardWaterFilled: false,
    soapAddedSoft: false,
    softSoapReady: false,
    softCorked: false,
    shakenSoft: false,
    softLatherComplete: false,
    scumObserved: false,
    hardSoapReady: false,
    hardCorked: false,
    shakenHard: false,
    scumShakenObserved: false,
    stableLatherHard: false,
    hardLatherComplete: false,
  },

  // ── 4. Sequential Procedure Steps ──────────────────────────────
  steps: [
    {
      id: 'setup-tubes',
      type: 'lab',
      label: '1. Setup Test Tubes on Stand',
      instruction:
        'Drag the Test Tube Stand onto the bench, then place Test Tube A (Soft Water) into Slot A and Test Tube B (Hard Water) into Slot B.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'standPlaced', equals: false },
          instruction: 'Drag the Test Tube Stand onto the highlighted center area of the laboratory bench.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'standPlaced', equals: true },
              { type: 'flag', key: 'tubeSoftPlaced', equals: false },
            ],
          },
          instruction: 'Place Test Tube A (Soft Water) into Stand Slot A (left slot).',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'tubeSoftPlaced', equals: true },
              { type: 'flag', key: 'tubeHardPlaced', equals: false },
            ],
          },
          instruction: 'Place Test Tube B (Hard Water) into Stand Slot B (right slot).',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'tubeSoftPlaced', equals: true },
              { type: 'flag', key: 'tubeHardPlaced', equals: true },
            ],
          },
          instruction: 'Both test tubes are mounted upright on the stand. Click "Next Step" to measure equal water samples.',
        },
      ],
      requiredActions: ['place-stand', 'place-tube-soft', 'place-tube-hard'],
      advanceMode: 'button',
    },
    {
      id: 'fill-water',
      type: 'lab',
      label: '2. Measure Soft & Hard Water (10 mL Each)',
      instruction:
        'Pour 10 mL of Soft Water (distilled) into Tube A, and pour an equal 10 mL volume of Hard Water (CaCl₂) into Tube B.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'softWaterFilled', equals: false },
          instruction: 'Drag the Soft Water (Distilled) bottle onto Tube A Mouth to pour 10 mL of soft water.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'softWaterFilled', equals: true },
              { type: 'flag', key: 'hardWaterFilled', equals: false },
            ],
          },
          instruction: 'Now drag the Hard Water (CaCl₂) bottle onto Tube B Mouth to pour an equal 10 mL volume.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'softWaterFilled', equals: true },
              { type: 'flag', key: 'hardWaterFilled', equals: true },
            ],
          },
          instruction: 'Both Tube A and Tube B hold exactly 10 mL of water. Click "Next Step" to test Soft Water with soap.',
        },
      ],
      requiredActions: ['add-soft-water', 'add-hard-water'],
      advanceMode: 'button',
    },
    {
      id: 'test-soft-water',
      type: 'lab',
      label: '3. Test Soap in Soft Water (Tube A)',
      instruction:
        'Add 1% soap solution dropwise into Tube A (use the dropper or +1 / +5 Drops controls), fit the Rubber Cork, and shake Tube A to obtain thick stable lather.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'softLatherComplete', equals: true },
          instruction:
            'Stable, persistent soap lather formed cleanly in Tube A (Soft Water) with zero scum! Click "Next Step" to test Hard Water.',
        },
        {
          condition: { type: 'flag', key: 'softCorked', equals: true },
          instruction: 'Tube A is sealed with the Rubber Cork! Click "Shake Tube A" (or click Tube A directly) to test lather stability.',
        },
        {
          condition: { type: 'flag', key: 'softSoapReady', equals: true },
          instruction:
            'Enough soap has been added to Tube A (4+ drops). Drag the Rubber Cork onto Tube A Mouth (or click "Cork Tube") and shake it!',
        },
        {
          condition: { type: 'flag', key: 'softSoapReady', equals: false },
          instruction:
            'Add 1% soap solution dropwise into Tube A using the Soap Dropper or the "+1 Drop Soap" / "+5 Drops Soap" buttons (at least 4 drops), then cork & shake.',
        },
      ],
      requiredActions: ['add-soap-soft', 'cork-tube-soft', 'shake-tube-soft'],
      advanceMode: 'button',
    },
    {
      id: 'test-hard-water',
      type: 'lab',
      label: '4. Test Soap in Hard Water (Tube B)',
      instruction:
        'Add 1% soap solution dropwise into Tube B (Hard Water). Observe white curdy calcium stearate scum forming first, keep adding soap (16+ drops) to consume all Ca²⁺ ions, then cork and shake for stable lather.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'hardLatherComplete', equals: true },
          instruction:
            'Persistent lather finally formed above the white curdy calcium stearate scum in Tube B! Click "Next Step" to open the Calculation & Comparison page.',
        },
        {
          condition: { type: 'flag', key: 'hardCorked', equals: true },
          instruction:
            'Tube B is sealed with the Rubber Cork! Click "Shake Tube B" (or click Tube B directly) to check whether Ca²⁺ has been completely precipitated and lather persists.',
        },
        {
          condition: { type: 'flag', key: 'hardSoapReady', equals: true },
          instruction:
            'Sufficient excess soap (16+ drops) has been added to precipitate Ca²⁺ as white curdy scum! Seal Tube B with the Rubber Cork and shake to verify persistent lather.',
        },
        {
          condition: { type: 'flag', key: 'scumObserved', equals: true },
          instruction:
            'White curdy calcium stearate scum is forming as soap reacts with Ca²⁺ ions. Keep adding soap drops (+5 Drops or +1 Drop) until enough excess soap is present (16+ drops), then cork & shake.',
        },
        {
          condition: { type: 'flag', key: 'scumObserved', equals: false },
          instruction:
            'Add 1% soap solution dropwise into Tube B (Hard Water) using the Soap Dropper or "+1 Drop" / "+5 Drops" controls and observe white curdy scum formation.',
        },
      ],
      requiredActions: ['add-soap-hard', 'titrate-soap-hard', 'cork-tube-hard', 'shake-tube-hard'],
      advanceMode: 'button',
    },
    {
      id: 'calculation',
      type: 'calculation',
      label: '5. Calculation & Comparative Analysis',
      instruction:
        'Compare the soap drops consumed in Soft Water vs Hard Water, calculate the difference and percentage increase, and explain calcium stearate scum formation.',
      requiredActions: [],
      advanceMode: 'button',
    },
    {
      id: 'results',
      type: 'results',
      label: '6. Results & Viva Voce',
      instruction: 'Review your laboratory performance score, observations, and complete the conceptual evaluation.',
      requiredActions: [],
      advanceMode: 'button',
    },
  ],

  // ── 5. Interactions ────────────────────────────────────────────
  interactions: [
    // Step 1: Setup Stand & Two Labeled Tubes
    {
      id: 'act-place-stand',
      trigger: { type: 'drop', source: 'test-tube-stand', target: 'stand-zone' },
      guard: {
        condition: { type: 'flag', key: 'standPlaced', equals: true },
        message: 'The Test Tube Stand is already placed on the bench.',
      },
      completesAction: 'place-stand',
      effects: [
        { type: 'placeApparatus', apparatusId: 'test-tube-stand', zoneId: 'stand-zone' },
        { type: 'setFlag', key: 'standPlaced', value: true },
      ],
    },
    {
      id: 'act-place-tube-soft',
      trigger: { type: 'drop', source: 'tube-soft', target: 'stand-slot-soft' },
      conditions: [{ type: 'flag', key: 'standPlaced', equals: true }],
      blockMessage: 'Place the Test Tube Stand on the bench before mounting Test Tube A.',
      guard: {
        condition: { type: 'flag', key: 'tubeSoftPlaced', equals: true },
        message: 'Test Tube A (Soft Water) is already in Stand Slot A.',
      },
      completesAction: 'place-tube-soft',
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-soft', zoneId: 'stand-slot-soft' },
        { type: 'setFlag', key: 'tubeSoftPlaced', value: true },
      ],
    },
    {
      id: 'act-place-tube-hard',
      trigger: { type: 'drop', source: 'tube-hard', target: 'stand-slot-hard' },
      conditions: [{ type: 'flag', key: 'standPlaced', equals: true }],
      blockMessage: 'Place the Test Tube Stand on the bench before mounting Test Tube B.',
      guard: {
        condition: { type: 'flag', key: 'tubeHardPlaced', equals: true },
        message: 'Test Tube B (Hard Water) is already in Stand Slot B.',
      },
      completesAction: 'place-tube-hard',
      effects: [
        { type: 'placeApparatus', apparatusId: 'tube-hard', zoneId: 'stand-slot-hard' },
        { type: 'setFlag', key: 'tubeHardPlaced', value: true },
      ],
    },

    // Step 2: Equal 10 mL Water Volumes
    {
      id: 'act-add-soft-water',
      trigger: { type: 'drop', source: 'soft-water-bottle', target: 'tube-soft-mouth' },
      conditions: [
        { type: 'flag', key: 'tubeSoftPlaced', equals: true },
        { type: 'flag', key: 'tubeHardPlaced', equals: true },
      ],
      blockMessage: 'Mount both Test Tube A and Test Tube B on the stand first.',
      guard: {
        condition: { type: 'flag', key: 'softWaterFilled', equals: true },
        message: 'Test Tube A already contains the measured 10 mL Soft Water sample.',
      },
      completesAction: 'add-soft-water',
      animation: {
        type: 'pour',
        durationMs: 1200,
        animatingFlag: 'isPouringSoftWater',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'setApparatusProp', apparatusId: 'tube-soft', prop: 'liquidLevel', value: 0.42 },
        { type: 'setApparatusProp', apparatusId: 'tube-soft', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.72)' },
        { type: 'setApparatusProp', apparatusId: 'tube-soft', prop: 'label', value: 'Tube A: 10 mL Soft Water' },
        { type: 'setFlag', key: 'softWaterFilled', value: true },
      ],
    },
    {
      id: 'act-add-hard-water',
      trigger: { type: 'drop', source: 'hard-water-bottle', target: 'tube-hard-mouth' },
      conditions: [
        { type: 'flag', key: 'tubeSoftPlaced', equals: true },
        { type: 'flag', key: 'tubeHardPlaced', equals: true },
      ],
      blockMessage: 'Mount both Test Tube A and Test Tube B on the stand first.',
      guard: {
        condition: { type: 'flag', key: 'hardWaterFilled', equals: true },
        message: 'Test Tube B already contains the measured 10 mL Hard Water sample.',
      },
      completesAction: 'add-hard-water',
      animation: {
        type: 'pour',
        durationMs: 1200,
        animatingFlag: 'isPouringHardWater',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'setApparatusProp', apparatusId: 'tube-hard', prop: 'liquidLevel', value: 0.42 },
        { type: 'setApparatusProp', apparatusId: 'tube-hard', prop: 'liquidColor', value: 'rgba(241, 245, 249, 0.76)' },
        { type: 'setApparatusProp', apparatusId: 'tube-hard', prop: 'label', value: 'Tube B: 10 mL Hard Water (CaCl₂)' },
        { type: 'setFlag', key: 'hardWaterFilled', value: true },
      ],
    },

    // Step 3: Soft Water Dropwise Soap Addition, Cork & Shake
    {
      id: 'act-add-soap-soft-1',
      trigger: { type: 'drop', source: 'soap-dropper', target: 'tube-soft-mouth' },
      conditions: [
        { type: 'flag', key: 'softWaterFilled', equals: true },
        { type: 'flag', key: 'hardWaterFilled', equals: true },
      ],
      blockMessage: 'Pour 10 mL water into both Test Tube A and Test Tube B first.',
      guard: {
        condition: {
          type: 'or',
          conditions: [
            { type: 'flag', key: 'softCorked', equals: true },
            { type: 'flag', key: 'softLatherComplete', equals: true },
            { type: 'variable', key: 'dropsSoft', op: '>=', value: 10 },
          ],
        },
        message: 'Cannot add more soap drops to Tube A while corked or after stable lather is already recorded.',
      },
      animation: {
        type: 'drip',
        durationMs: 650,
        animatingFlag: 'isDrippingSoftSoap',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'incrementVariable', key: 'dropsSoft', amount: 1 },
      ],
    },
    {
      id: 'act-add-soap-soft-5',
      trigger: { type: 'click', elementId: 'add-soap-5-soft' },
      conditions: [
        { type: 'flag', key: 'softWaterFilled', equals: true },
        { type: 'flag', key: 'hardWaterFilled', equals: true },
      ],
      guard: {
        condition: {
          type: 'or',
          conditions: [
            { type: 'flag', key: 'softCorked', equals: true },
            { type: 'flag', key: 'softLatherComplete', equals: true },
            { type: 'variable', key: 'dropsSoft', op: '>', value: 5 },
          ],
        },
        message: 'Tube A is corked, completed, or adding 5 drops would exceed the 10-drop limit (use +1 Drop).',
      },
      animation: {
        type: 'drip',
        durationMs: 1100,
        animatingFlag: 'isDrippingSoftSoap',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'incrementVariable', key: 'dropsSoft', amount: 5 },
      ],
    },
    {
      id: 'act-cork-soft',
      trigger: { type: 'drop', source: 'rubber-cork', target: 'tube-soft-mouth' },
      conditions: [
        { type: 'flag', key: 'softWaterFilled', equals: true },
        { type: 'flag', key: 'soapAddedSoft', equals: true },
      ],
      blockMessage: 'Add 1% soap solution drops to Tube A before corking it.',
      guard: {
        condition: {
          type: 'or',
          conditions: [
            { type: 'flag', key: 'softCorked', equals: true },
            { type: 'flag', key: 'softLatherComplete', equals: true },
          ],
        },
        message: 'Tube A is already corked or has already completed stable lather formation.',
      },
      completesAction: 'cork-tube-soft',
      effects: [
        { type: 'setFlag', key: 'softCorked', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-soft', prop: 'hasCork', value: true },
      ],
    },
    {
      id: 'act-shake-soft',
      trigger: { type: 'click', elementId: 'shake-soft-tube' },
      conditions: [{ type: 'flag', key: 'softCorked', equals: true }],
      guard: {
        condition: { type: 'flag', key: 'softLatherComplete', equals: true },
        message: 'Stable lather in Tube A (Soft Water) has already been observed and recorded.',
      },
      animation: {
        type: 'mix',
        durationMs: 2200,
        animatingFlag: 'isShakingSoft',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'setFlag', key: 'softCorked', value: false },
        { type: 'setApparatusProp', apparatusId: 'tube-soft', prop: 'hasCork', value: false },
      ],
    },

    // Step 4: Hard Water Dropwise Soap Addition, Scum Formation, Cork & Shake
    {
      id: 'act-add-soap-hard-1',
      trigger: { type: 'drop', source: 'soap-dropper', target: 'tube-hard-mouth' },
      conditions: [{ type: 'flag', key: 'softLatherComplete', equals: true }],
      blockMessage: 'Complete the Soft Water lather test in Tube A first.',
      guard: {
        condition: {
          type: 'or',
          conditions: [
            { type: 'flag', key: 'hardCorked', equals: true },
            { type: 'flag', key: 'hardLatherComplete', equals: true },
            { type: 'variable', key: 'dropsHard', op: '>=', value: 30 },
          ],
        },
        message: 'Cannot add more soap drops to Tube B while corked or after persistent lather is already recorded.',
      },
      animation: {
        type: 'drip',
        durationMs: 650,
        animatingFlag: 'isDrippingHardSoap',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'incrementVariable', key: 'dropsHard', amount: 1 },
      ],
    },
    {
      id: 'act-add-soap-hard-5',
      trigger: { type: 'click', elementId: 'add-soap-5-hard' },
      conditions: [{ type: 'flag', key: 'softLatherComplete', equals: true }],
      guard: {
        condition: {
          type: 'or',
          conditions: [
            { type: 'flag', key: 'hardCorked', equals: true },
            { type: 'flag', key: 'hardLatherComplete', equals: true },
            { type: 'variable', key: 'dropsHard', op: '>', value: 25 },
          ],
        },
        message: 'Tube B is corked, completed, or adding 5 drops would exceed the 30-drop capacity (use +1 Drop).',
      },
      animation: {
        type: 'drip',
        durationMs: 1100,
        animatingFlag: 'isDrippingHardSoap',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'incrementVariable', key: 'dropsHard', amount: 5 },
      ],
    },
    {
      id: 'act-cork-hard',
      trigger: { type: 'drop', source: 'rubber-cork', target: 'tube-hard-mouth' },
      conditions: [
        { type: 'flag', key: 'softLatherComplete', equals: true },
        { type: 'flag', key: 'scumObserved', equals: true },
      ],
      blockMessage: 'Add 1% soap solution drops to Tube B first to observe scum formation.',
      guard: {
        condition: {
          type: 'or',
          conditions: [
            { type: 'flag', key: 'hardCorked', equals: true },
            { type: 'flag', key: 'hardLatherComplete', equals: true },
          ],
        },
        message: 'Tube B is already corked or has already completed persistent lather formation.',
      },
      completesAction: 'cork-tube-hard',
      effects: [
        { type: 'setFlag', key: 'hardCorked', value: true },
        { type: 'setApparatusProp', apparatusId: 'tube-hard', prop: 'hasCork', value: true },
      ],
    },
    {
      id: 'act-shake-hard',
      trigger: { type: 'click', elementId: 'shake-hard-tube' },
      conditions: [{ type: 'flag', key: 'hardCorked', equals: true }],
      guard: {
        condition: { type: 'flag', key: 'hardLatherComplete', equals: true },
        message: 'Persistent lather in Tube B (Hard Water) has already been observed and recorded.',
      },
      animation: {
        type: 'mix',
        durationMs: 2200,
        animatingFlag: 'isShakingHard',
        effectsAfterAnimation: true,
      },
      effects: [
        { type: 'setFlag', key: 'hardCorked', value: false },
        { type: 'setApparatusProp', apparatusId: 'tube-hard', prop: 'hasCork', value: false },
      ],
    },
  ],

  // ── 6. Sequence & Anti-Skip Validation Rules ───────────────────
  // Note: `condition` evaluates TRUE when the mistake occurs!
  validation: [
    {
      id: 'val-stand-first-soft',
      trigger: 'drop:tube-soft→stand-slot-soft',
      condition: { type: 'flag', key: 'standPlaced', equals: false },
      message: 'Place the Test Tube Stand on the bench before inserting Test Tube A.',
      blocking: true,
    },
    {
      id: 'val-stand-first-hard',
      trigger: 'drop:tube-hard→stand-slot-hard',
      condition: { type: 'flag', key: 'standPlaced', equals: false },
      message: 'Place the Test Tube Stand on the bench before inserting Test Tube B.',
      blocking: true,
    },
    {
      id: 'val-wrong-water-hard-in-soft',
      trigger: 'drop:hard-water-bottle→tube-soft-mouth',
      condition: { type: 'flag', key: 'tubeSoftPlaced', equals: true },
      message: 'Do not pour Hard Water into Tube A! Tube A is reserved for Soft Water (distilled).',
      blocking: true,
    },
    {
      id: 'val-wrong-water-soft-in-hard',
      trigger: 'drop:soft-water-bottle→tube-hard-mouth',
      condition: { type: 'flag', key: 'tubeHardPlaced', equals: true },
      message: 'Do not pour Soft Water into Tube B! Tube B is reserved for Hard Water (CaCl₂).',
      blocking: true,
    },
    {
      id: 'val-fill-before-soap-soft',
      trigger: 'drop:soap-dropper→tube-soft-mouth',
      condition: {
        type: 'or',
        conditions: [
          { type: 'flag', key: 'softWaterFilled', equals: false },
          { type: 'flag', key: 'hardWaterFilled', equals: false },
        ],
      },
      message: 'Pour 10 mL of both Soft Water (Tube A) and Hard Water (Tube B) before adding soap solution.',
      blocking: true,
    },
    {
      id: 'val-finish-soft-before-hard',
      trigger: 'drop:soap-dropper→tube-hard-mouth',
      condition: { type: 'flag', key: 'softLatherComplete', equals: false },
      message: 'Complete the Soft Water lather test in Tube A first so you can compare results systematically.',
      blocking: true,
    },
    {
      id: 'val-soap-before-cork-soft',
      trigger: 'drop:rubber-cork→tube-soft-mouth',
      condition: { type: 'flag', key: 'soapAddedSoft', equals: false },
      message: 'Add soap solution drops into Tube A before sealing it with the Rubber Cork.',
      blocking: true,
    },
    {
      id: 'val-soap-before-cork-hard',
      trigger: 'drop:rubber-cork→tube-hard-mouth',
      condition: { type: 'flag', key: 'scumObserved', equals: false },
      message: 'Add soap solution drops into Tube B before sealing it with the Rubber Cork.',
      blocking: true,
    },
  ],

  // ── 7. Chemistry Model & Formulas ──────────────────────────────
  chemistry: {
    reaction: '2C₁₇H₃₅COONa(aq) + CaCl₂(aq) → Ca(C₁₇H₃₅COO)₂(s)↓ + 2NaCl(aq)',
    reactionType: 'Double Displacement & Curdy Scum Precipitation',
    constants: {
      waterVolume: 10,
      soapConc: 1,
    },
    formulas: {
      soapDropsSoft: {
        label: 'Soap Drops in Soft Water (n_soft)',
        displayFormula: 'n_soft = Drops added to Tube A',
        computeFn: 'soapDropsSoft',
        inputs: ['dropsSoft'],
        unit: 'drops',
      },
      soapDropsHard: {
        label: 'Soap Drops in Hard Water (n_hard)',
        displayFormula: 'n_hard = Drops added to Tube B',
        computeFn: 'soapDropsHard',
        inputs: ['dropsHard'],
        unit: 'drops',
      },
      soapConsumptionDifference: {
        label: 'Extra Soap Drops Consumed (Δn)',
        displayFormula: 'Δn = n_hard − n_soft',
        computeFn: 'soapConsumptionDifference',
        inputs: ['dropsHard', 'dropsSoft'],
        unit: 'drops',
      },
      soapPercentIncrease: {
        label: 'Percentage Increase in Soap Consumption',
        displayFormula: '% Increase = ((n_hard − n_soft) / n_soft) × 100',
        computeFn: 'soapPercentIncrease',
        inputs: ['dropsHard', 'dropsSoft'],
        unit: '%',
      },
    },
  },

  // ── 8. Calculation Page Configuration ──────────────────────────
  calculation: {
    title: 'Comparative Soap Consumption & Scum Analysis',
    sectionTitle: 'Dropwise Calculations & Calcium Stearate Scum Analysis',
    recordedValuesTitle: 'Recorded Lab Measurements',
    instruction:
      'Use your recorded dropwise soap counts from Tube A (Soft Water) and Tube B (Hard Water) to compute the extra soap consumption and percentage increase caused by Ca²⁺ hardness ions.',
    formulas: [
      {
        label: 'Difference in Soap Consumption',
        symbol: 'Δn',
        numerator: 'n_hard − n_soft',
        denominator: '1',
        unit: 'drops',
        notes: 'n_soft = soap drops in 10 mL Soft Water; n_hard = soap drops in 10 mL Hard Water.',
      },
      {
        label: 'Percentage Increase in Soap Consumption',
        symbol: '% Inc',
        numerator: 'n_hard − n_soft',
        denominator: 'n_soft',
        multiplier: '× 100',
        bracketed: true,
        unit: '%',
        notes: 'Measures extra percentage of 1% soap consumed due to Ca²⁺ scum precipitation.',
      },
    ],
    recordedValues: [
      {
        key: 'waterVolume',
        label: 'Water Sample Volume (Tube A & Tube B)',
        unit: 'mL',
        decimals: 0,
      },
      {
        key: 'dropsSoft',
        label: '1% Soap Drops Consumed in Soft Water (n_soft)',
        unit: 'drops',
        decimals: 0,
      },
      {
        key: 'dropsHard',
        label: '1% Soap Drops Consumed in Hard Water (n_hard)',
        unit: 'drops',
        decimals: 0,
      },
    ],
    fields: [
      {
        id: 'calc_drops_soft',
        label: '1. Soap drops consumed for stable lather in Soft Water (n_soft)',
        unit: 'drops',
        expectedFormulaName: 'soapDropsSoft',
        tolerance: 0.5,
        toleranceType: 'absolute',
        placeholder: 'Enter recorded Soft Water drops',
        section: 'A. Recorded Dropwise Readings',
        explanation:
          'In soft water (distilled H₂O), there are no dissolved Ca²⁺ or Mg²⁺ ions, so sodium stearate reacts cleanly at the air-water interface to form persistent lather after only a few drops (4–10 drops).',
        incorrectExplanation:
          'Check the recorded 1% soap drop count for Tube A (Soft Water) in Recorded Lab Measurements above.',
      },
      {
        id: 'calc_drops_hard',
        label: '2. Total soap drops consumed for stable lather in Hard Water (n_hard)',
        unit: 'drops',
        expectedFormulaName: 'soapDropsHard',
        tolerance: 0.5,
        toleranceType: 'absolute',
        placeholder: 'Enter recorded Hard Water drops',
        section: 'A. Recorded Dropwise Readings',
        explanation:
          'Hard water contains Ca²⁺ ions that first precipitate soap as insoluble white curdy calcium stearate scum. Stable lather appears only after all Ca²⁺ ions are removed (16–30 drops).',
        incorrectExplanation:
          'Check the total recorded 1% soap drop count for Tube B (Hard Water) in Recorded Lab Measurements above.',
      },
      {
        id: 'calc_diff_drops',
        label: '3. Difference in soap consumption (Δn = n_hard − n_soft)',
        unit: 'drops',
        expectedFormulaName: 'soapConsumptionDifference',
        tolerance: 0.5,
        toleranceType: 'absolute',
        placeholder: 'Calculate (Hard drops − Soft drops)',
        helperText: 'Subtract your Soft Water drop count from your Hard Water drop count.',
        section: 'B. Quantitative Comparison',
        explanation:
          'The difference Δn = n_hard − n_soft represents the extra soap wasted solely in precipitating dissolved Ca²⁺ ions as insoluble calcium stearate scum before cleaning lather can form.',
        incorrectExplanation:
          'Use Δn = n_hard − n_soft with your exact recorded Tube B and Tube A drop counts.',
      },
      {
        id: 'calc_pct_increase',
        label: '4. Percentage increase in soap consumption: ((Hard − Soft) / Soft) × 100',
        unit: '%',
        expectedFormulaName: 'soapPercentIncrease',
        tolerance: 2.0,
        toleranceType: 'absolute',
        placeholder: 'Calculate % increase (e.g. 300)',
        helperText: 'Divide (Hard − Soft) by Soft Water drops, then multiply by 100.',
        section: 'B. Quantitative Comparison',
        explanation:
          'Percentage increase = ((n_hard − n_soft) / n_soft) × 100%. Hard water dramatically increases soap wastage—typically by 200% to 500% compared to soft water.',
        incorrectExplanation:
          'Recompute ((n_hard − n_soft) / n_soft) × 100 using your recorded Tube A and Tube B drop counts.',
      },
      {
        id: 'calc_scum_reason',
        label: '5. Why did hard water consume more soap drops and produce a white curdy precipitate?',
        unit: '',
        expectedValue: 2,
        tolerance: 0.1,
        toleranceType: 'absolute',
        section: 'C. Observation-Based Chemical Reasoning',
        options: [
          'Distilled water evaporated faster than calcium chloride solution',
          'Ca²⁺ ions reacted with sodium stearate soap to form insoluble calcium stearate scum [Ca(C₁₇H₃₅COO)₂↓] before stable lather could form',
          'Sodium chloride in soap solution turned liquid blue without forming bubbles',
          'Soap molecules reacted only with oxygen gas dissolved in soft water',
        ],
        explanation:
          'Correct! Calcium ions (Ca²⁺) in hard water react with sodium stearate (2C₁₇H₃₅COONa + CaCl₂ → Ca(C₁₇H₃₅COO)₂↓ + 2NaCl) to precipitate insoluble white curdy calcium stearate scum until excess soap produces lather.',
        incorrectExplanation:
          'Recall that dissolved Ca²⁺ ions precipitate sodium stearate anions as insoluble calcium stearate scum before any free soap molecules remain to form lather.',
      },
    ],
  },

  // ── 9. Viva Voce Quiz ──────────────────────────────────────────
  viva: {
    title: 'Viva Voce — Cleaning Action of Soap',
    questions: [
      {
        id: 'viva-1',
        question: 'Which chemical equation correctly represents the formation of white curdy scum when soap is added to hard water containing CaCl₂?',
        options: [
          'C₁₇H₃₅COONa + NaCl → C₁₇H₃₅COONa₂ + Cl₂',
          '2C₁₇H₃₅COONa + CaCl₂ → Ca(C₁₇H₃₅COO)₂↓ + 2NaCl',
          'CH₃COOH + CaCl₂ → Ca(CH₃COO)₂ + HCl',
          '2NaOH + CaCl₂ → CaO + 2NaCl + H₂',
        ],
        correctIndex: 1,
        explanation:
          'Two moles of sodium stearate soap react with one mole of CaCl₂ to precipitate insoluble white curdy calcium stearate [Ca(C₁₇H₃₅COO)₂↓] along with aqueous NaCl.',
      },
      {
        id: 'viva-2',
        question: 'Why are equal volumes (10 mL) of water used in both Test Tube A and Test Tube B?',
        options: [
          'To change the concentration of the 1% soap solution halfway through',
          'To ensure a fair comparison where soap drop count depends only on water hardness',
          'To make soft water boil faster than hard water',
          'So that the rubber cork fits only on Tube A',
        ],
        correctIndex: 1,
        explanation:
          'Keeping water volume (10 mL) and soap concentration (1%) constant isolates water hardness (presence vs absence of Ca²⁺ ions) as the sole independent variable.',
      },
      {
        id: 'viva-3',
        question: 'What happens in Test Tube B (Hard Water) when only a few drops (e.g., 5 drops) of soap solution are added and shaken?',
        options: [
          'Dense permanent lather lasts indefinitely',
          'White curdy calcium stearate scum forms and faint bubbles collapse quickly',
          'The solution turns bright pink',
          'Pure hydrogen gas is evolved with a pop sound',
        ],
        correctIndex: 1,
        explanation:
          'While unprecipitated Ca²⁺ ions remain in solution, all added soap molecules are consumed to form insoluble curdy scum, so stable lather cannot persist.',
      },
      {
        id: 'viva-4',
        question: 'Which water sample shows better cleaning action of soap and why?',
        options: [
          'Hard water, because curdy scum helps trap grease mechanically',
          'Soft water, because soap forms abundant lather cleanly with minimal wastage and no insoluble scum',
          'Both behave identically because NaCl is present',
          'Hard water, because CaCl₂ increases soap micelle stability',
        ],
        correctIndex: 1,
        explanation:
          'Soft water lacks Ca²⁺/Mg²⁺ hardness ions, allowing soap micelles to clean oil/dirt and produce stable lather immediately without wasting soap as curdy scum.',
      },
    ],
  },

  // ── 10. Conclusion ─────────────────────────────────────────────
  conclusion:
    'In equal 10 mL volumes tested with uniform 1% soap solution, Soft Water (Tube A) produces thick, persistent lather cleanly with very few drops and no precipitate. In contrast, Hard Water (Tube B, containing CaCl₂) precipitates initial soap as insoluble white curdy calcium stearate scum (2C₁₇H₃₅COONa + CaCl₂ → Ca(C₁₇H₃₅COO)₂↓ + 2NaCl) and requires significantly more soap drops before persistent lather forms. Therefore, soap cleans effectively in soft water, whereas hard water wastes soap as scum.',

  // ── 11. 100-Point Scoring Rubric ───────────────────────────────
  // Breakdown: 15 (Setup & Water Fill) + 40 (Soft & Hard Soap Tests) + 30 (Calculations & Scum Reasoning) + 15 (Viva) = 100
  scoring: [
    {
      name: 'Stand & Labeled Tubes Mounted',
      maxPoints: 7,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Stand Placed', points: 2, action: 'place-stand' },
          { label: 'Tube A Placed', points: 2.5, action: 'place-tube-soft' },
          { label: 'Tube B Placed', points: 2.5, action: 'place-tube-hard' },
        ],
      },
    },
    {
      name: 'Equal 10 mL Soft & Hard Water Measured',
      maxPoints: 8,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: '10 mL Soft Water Added', points: 4, action: 'add-soft-water' },
          { label: '10 mL Hard Water Added', points: 4, action: 'add-hard-water' },
        ],
      },
    },
    {
      name: 'Soft Water Dropwise Soap & Stable Lather Observed',
      maxPoints: 18,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Soap Added Dropwise (Soft)', points: 6, action: 'add-soap-soft' },
          { label: 'Tube A Corked', points: 4, action: 'cork-tube-soft' },
          { label: 'Tube A Shaken & Stable Lather', points: 8, action: 'shake-tube-soft' },
        ],
      },
    },
    {
      name: 'Hard Water Scum Precipitation & Excess Soap Lather Observed',
      maxPoints: 22,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Curdy Scum Observed', points: 5, action: 'add-soap-hard' },
          { label: 'Excess Soap Added (16+ drops)', points: 6, action: 'titrate-soap-hard' },
          { label: 'Tube B Corked', points: 4, action: 'cork-tube-hard' },
          { label: 'Persistent Lather Above Scum', points: 7, action: 'shake-tube-hard' },
        ],
      },
    },
    {
      name: 'Recorded Soft Water Soap Drops',
      maxPoints: 5,
      evaluator: { type: 'calculationCorrect', fieldId: 'calc_drops_soft', correctPoints: 5 },
    },
    {
      name: 'Recorded Hard Water Soap Drops',
      maxPoints: 5,
      evaluator: { type: 'calculationCorrect', fieldId: 'calc_drops_hard', correctPoints: 5 },
    },
    {
      name: 'Soap Consumption Difference Calculation',
      maxPoints: 7,
      evaluator: { type: 'calculationCorrect', fieldId: 'calc_diff_drops', correctPoints: 7 },
    },
    {
      name: 'Percentage Increase Calculation',
      maxPoints: 8,
      evaluator: { type: 'calculationCorrect', fieldId: 'calc_pct_increase', correctPoints: 8 },
    },
    {
      name: 'Calcium Stearate Scum Mechanism Deduction',
      maxPoints: 5,
      evaluator: { type: 'calculationCorrect', fieldId: 'calc_scum_reason', correctPoints: 5 },
    },
    {
      name: 'Viva Voce Assessment',
      maxPoints: 15,
      evaluator: { type: 'vivaQuiz', pointsPerQuestion: 3.75 },
    },
  ],
};
