/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: Determination of Chloride by Mohr's Method
 *  F.Y. B.Tech — Engineering Chemistry Practical
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Precipitation titration:
 *  Ag⁺ + Cl⁻ → AgCl↓ (white precipitate)
 *  2Ag⁺ + CrO₄²⁻ → Ag₂CrO₄↓ (brick-red precipitate at endpoint)
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

export const chlorideMohrMethod: ExperimentConfig = {
  id: 'chloride-mohr-method',
  title: "Chloride Content by Mohr's Method",
  subtitle: 'Ag⁺ + Cl⁻ → AgCl↓ (white) → Ag₂CrO₄↓ (brick-red)',
  description:
    'Estimate chloride ion concentration in a water sample by argentometric precipitation titration using potassium chromate indicator.',
  class: 'F.Y. B.Tech',
  subject: 'Chemistry',
  chapter: 'Engineering Chemistry Practical',
  difficulty: 'medium',
  themeColor: '#e11d48',
  icon: '🧂',
  estimatedMinutes: 20,

  // ── Apparatus ──
  apparatus: [
    {
      id: 'burette',
      component: 'Burette',
      label: '50 mL Calibrated Burette',
      icon: '🧪',
      activeInSteps: ['setup-stand'],
      initialProps: {
        liquidLevel: 0,
        width: 132,
        height: 336,
        tubeWidth: 24,
        zeroMarkOffset: 14,
        label: '50 mL Burette',
      },
    },
    {
      id: 'agno3-titrant',
      component: 'ReagentBottle',
      label: '0.02 N AgNO₃ Titrant',
      icon: '🧴',
      activeInSteps: ['fill-burette', 'titrate-ag'],
      initialProps: { liquidColor: 'rgba(224, 242, 254, 0.7)', label: '0.02 N AgNO₃' },
    },
    {
      id: 'conical-flask',
      component: 'ConicalFlask',
      label: '250 mL Conical Flask',
      icon: '⚗️',
      activeInSteps: ['setup-flask'],
      initialProps: { liquidLevel: 0, width: 174, height: 194, maxScaleMl: 50 },
    },
    {
      id: 'water-sample',
      component: 'ReagentBottle',
      label: 'Water Sample (Chloride)',
      icon: '🧪',
      activeInSteps: ['pipette-sample'],
      initialProps: { liquidColor: 'rgba(56, 189, 248, 0.5)', label: 'Sample' },
    },
    {
      id: 'k2cro4-indicator',
      component: 'Dropper',
      label: '5% K₂CrO₄ Indicator',
      icon: '💧',
      activeInSteps: ['add-chromate'],
      initialProps: { liquidColor: 'rgba(250, 204, 21, 0.95)', label: 'K₂CrO₄' },
    },
  ],

  // ── Drop Zones ──
  dropZones: [
    {
      id: 'clamp-zone',
      label: 'Clamp Burette on Retort Stand',
      accepts: ['burette'],
      position: { x: 52.1, y: 36.5 },
      size: { width: 20, height: 50 },
      rejectMessage: 'Mount the 50 mL burette onto the retort stand clamp.',
      visibleWhen: { type: 'flag', key: 'burettePlaced', equals: false },
    },
    {
      id: 'burette-top-zone',
      label: 'Fill Burette with 0.02 N AgNO₃',
      accepts: ['agno3-titrant'],
      position: { x: 51.0, y: 12.0 },
      size: { width: 16, height: 14 },
      rejectMessage: 'Pour 0.02 N AgNO₃ titrant into the top opening of the burette.',
      visibleWhen: {
        type: 'and',
        conditions: [
          { type: 'apparatusPlaced', apparatusId: 'burette' },
          { type: 'flag', key: 'buretteFilled', equals: false },
        ],
      },
    },
    {
      id: 'flask-bench-zone',
      label: 'Place Flask under Burette',
      accepts: ['conical-flask'],
      position: { x: 51.0, y: 75.8 },
      size: { width: 26, height: 34 },
      rejectMessage: 'Place the conical flask under the burette tip.',
      visibleWhen: { type: 'flag', key: 'flaskPlaced', equals: false },
    },
    {
      id: 'flask-mouth-zone',
      label: 'Into Conical Flask',
      accepts: ['water-sample', 'k2cro4-indicator'],
      position: { x: 51.0, y: 69.5 },
      size: { width: 24, height: 30 },
      rejectMessage: 'Add reagent into the titration flask.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'conical-flask' },
    },
  ],

  // ── Bench ──
  bench: {
    backgroundElements: [
      {
        component: 'RetortStand',
        position: { x: 48.0, y: 53.5 },
        scale: 1.0,
        props: { width: 224, height: 425, label: 'Retort Stand', hideLowerClamp: true },
      },
    ],
  },

  // ── Steps ──
  steps: [
    {
      id: 'setup-stand',
      label: '1. Mount Burette',
      instruction: 'Drag the 50 mL Burette from the toolbox and clamp it onto the retort stand.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'burettePlaced', equals: true },
          instruction: '✓ Burette mounted on retort stand! Proceed to fill it with AgNO₃ titrant.',
        },
      ],
      requiredActions: ['place-burette'],
      type: 'lab',
    },
    {
      id: 'fill-burette',
      label: '2. Fill Burette with AgNO₃',
      instruction: 'Drag the 0.02 N AgNO₃ bottle to the top of the burette to fill it up to the 0.0 mL mark.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'buretteFilled', equals: true },
          instruction: '✓ Burette filled with 0.02 N AgNO₃ to 0.0 mL! Next, place the conical flask.',
        },
      ],
      requiredActions: ['fill-burette'],
      type: 'lab',
    },
    {
      id: 'setup-flask',
      label: '3. Place Flask',
      instruction: 'Place the clean 250 mL conical flask beneath the clamped burette.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'flaskPlaced', equals: true },
          instruction: '✓ Conical flask positioned under burette! Next, add the water sample.',
        },
      ],
      requiredActions: ['place-flask'],
      type: 'lab',
    },
    {
      id: 'pipette-sample',
      label: '4. Add 10 mL Water Sample',
      instruction: 'Pipette exactly 10 mL of the water sample into the conical flask.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'sampleAdded', equals: true },
          instruction: '✓ 10 mL water sample added to the flask! Next, add the potassium chromate indicator.',
        },
      ],
      requiredActions: ['add-sample'],
      type: 'lab',
    },
    {
      id: 'add-chromate',
      label: '5. Add K₂CrO₄ Indicator',
      instruction: 'Add 3–4 drops of 5% potassium chromate indicator to the flask. Note the bright yellow color.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'indicatorAdded', equals: true },
          instruction: '✓ K₂CrO₄ indicator added! The solution is bright yellow. Now titrate with AgNO₃ titrant.',
        },
      ],
      requiredActions: ['add-indicator'],
      type: 'lab',
    },
    {
      id: 'titrate-ag',
      label: '6. Titrate with AgNO₃',
      instruction: 'Open the burette stopcock to titrate drop-by-drop with 0.02 N AgNO₃ while swirling the flask. Stop when a permanent brick-red Ag₂CrO₄ precipitate appears, then note your burette reading.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'endpointBrickRed', equals: true },
              { type: 'variable', key: 'stopcockOpen', op: '<=', value: 0 },
            ],
          },
          instruction: '✓ Titration complete! Stopcock closed. Note your final burette reading and click Continue to proceed to calculations.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'endpointBrickRed', equals: true },
              { type: 'variable', key: 'stopcockOpen', op: '>', value: 0 },
            ],
          },
          instruction: 'Endpoint reached. Close the stopcock manually to record your final burette reading.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'endpointBrickRed', equals: false },
              { type: 'variable', key: 'stopcockOpen', op: '<=', value: 0 },
              { type: 'variable', key: 'buretteReading', op: '>', value: 0 },
            ],
          },
          instruction: 'Endpoint not reached yet (solution is still yellow). Reopen the stopcock to continue titrating with AgNO₃.',
        },
      ],
      requiredActions: ['titrate-ag'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: '7. Calculations & Viva',
      instruction: 'Calculate the chloride content in mg/L (ppm) using your recorded titre volume from the titration.',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: '8. Score & Evaluation',
      instruction: 'Review your precipitation titration accuracy and answers.',
      requiredActions: [],
      type: 'results',
    },
  ],

  // ── Interactions ──
  interactions: [
    {
      id: 'inter-place-burette',
      trigger: { type: 'drop', source: 'burette', target: 'clamp-zone' },
      guard: {
        condition: { type: 'flag', key: 'burettePlaced', equals: true },
        message: 'The burette is already mounted on the retort stand.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'burette', zoneId: 'clamp-zone' },
        { type: 'setFlag', key: 'burettePlaced', value: true },
      ],
      completesAction: 'place-burette',
    },
    {
      id: 'inter-fill-burette',
      trigger: { type: 'drop', source: 'agno3-titrant', target: 'burette-top-zone' },
      conditions: [{ type: 'flag', key: 'burettePlaced', equals: true }],
      blockMessage: 'Clamp the burette on the retort stand before filling it with AgNO₃.',
      guard: {
        condition: { type: 'flag', key: 'buretteFilled', equals: true },
        message: 'The burette is already filled with 0.02 N AgNO₃ to the 0.0 mL mark.',
      },
      effects: [
        { type: 'setFlag', key: 'buretteFilled', value: true },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'liquidLevel', value: 1.0 },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.7)' },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'label', value: '0.02 N AgNO₃ Burette' },
      ],
      completesAction: 'fill-burette',
      animation: { type: 'pour', durationMs: 2000, animatingFlag: 'isPouring', effectsAfterAnimation: true },
    },
    {
      id: 'inter-place-flask',
      trigger: { type: 'drop', source: 'conical-flask', target: 'flask-bench-zone' },
      conditions: [{ type: 'flag', key: 'buretteFilled', equals: true }],
      blockMessage: 'Fill the burette with 0.02 N AgNO₃ before positioning the conical flask.',
      guard: {
        condition: { type: 'flag', key: 'flaskPlaced', equals: true },
        message: 'The conical flask is already placed on the bench beneath the burette.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'conical-flask', zoneId: 'flask-bench-zone' },
        { type: 'setFlag', key: 'flaskPlaced', value: true },
      ],
      completesAction: 'place-flask',
    },
    {
      id: 'inter-add-sample',
      trigger: { type: 'drop', source: 'water-sample', target: 'flask-mouth-zone' },
      conditions: [{ type: 'flag', key: 'flaskPlaced', equals: true }],
      blockMessage: 'Place the conical flask on the bench first.',
      guard: {
        condition: { type: 'flag', key: 'sampleAdded', equals: true },
        message: 'The 10 mL water sample has already been added to the flask.',
      },
      effects: [
        { type: 'setFlag', key: 'sampleAdded', value: true },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'rgba(56, 189, 248, 0.45)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: '10 mL Water Sample' },
      ],
      completesAction: 'add-sample',
      animation: { type: 'pour', durationMs: 1800, animatingFlag: 'isPouring', effectsAfterAnimation: true },
    },
    {
      id: 'inter-add-chromate',
      trigger: { type: 'drop', source: 'k2cro4-indicator', target: 'flask-mouth-zone' },
      conditions: [{ type: 'flag', key: 'sampleAdded', equals: true }],
      blockMessage: 'Add the 10 mL water sample into the flask before adding the indicator.',
      guard: {
        condition: { type: 'flag', key: 'indicatorAdded', equals: true },
        message: 'K₂CrO₄ indicator has already been added to the flask.',
      },
      effects: [
        { type: 'setFlag', key: 'indicatorAdded', value: true },
        { type: 'setVariable', key: 'maxFlowRate', value: 1.0 },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'rgba(250, 204, 21, 0.95)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: 'Sample + K₂CrO₄ (Bright Yellow)' },
      ],
      completesAction: 'add-indicator',
      animation: { type: 'drip', durationMs: 2000, animatingFlag: 'isAddingIndicator', effectsAfterAnimation: true },
    },
    {
      id: 'inter-titrate-ag',
      trigger: { type: 'drop', source: 'burette', target: 'flask-mouth-zone' },
      conditions: [
        { type: 'flag', key: 'indicatorAdded', equals: true },
        { type: 'variable', key: 'buretteReading', op: '>=', value: 8.2 },
      ],
      blockMessage: 'Open the burette stopcock to titrate with 0.02 N AgNO₃ until a permanent brick-red precipitate forms.',
      guard: {
        condition: { type: 'flag', key: 'endpointBrickRed', equals: true },
        message: 'Titration is already complete and the brick-red endpoint has been reached.',
      },
      effects: [
        { type: 'setFlag', key: 'endpointBrickRed', value: true },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'rgba(185, 28, 28, 0.92)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: 'Brick Red Ag₂CrO₄ Precipitate' },
      ],
      completesAction: 'titrate-ag',
      animation: { type: 'titrate', durationMs: 2400, animatingFlag: 'isTitrating' },
    },
  ],

  // ── Chemistry Model ──
  chemistry: {
    reaction: 'Ag⁺ + Cl⁻ → AgCl↓ | 2Ag⁺ + CrO₄²⁻ → Ag₂CrO₄↓',
    constants: {
      sampleVolume: 10.0,
      normalityAgNO3: 0.02,
    },
    colorModel: 'custom',
    colorModelArgs: {
      default: 'transparent',
    },
  },

  // ── Scoring ──
  scoring: [
    {
      name: 'Burette Setup & Filling',
      maxPoints: 20,
      evaluator: { type: 'booleanCheck', flag: 'buretteFilled', truePoints: 20 },
    },
    {
      name: 'Sample & Indicator Addition',
      maxPoints: 20,
      evaluator: { type: 'booleanCheck', flag: 'indicatorAdded', truePoints: 20 },
    },
    {
      name: 'Brick-Red Endpoint Detection',
      maxPoints: 30,
      evaluator: { type: 'booleanCheck', flag: 'endpointBrickRed', truePoints: 30 },
    },
    {
      name: 'Chloride Concentration Calculation',
      maxPoints: 30,
      evaluator: {
        type: 'calculationCorrect',
        fieldId: 'chlorideContent',
        correctPoints: 30,
        incorrectPoints: 0,
      },
    },
  ],

  // ── Validation ──
  validation: [
    {
      id: 'already-mounted-burette',
      trigger: 'drop:burette→clamp-zone',
      condition: { type: 'flag', key: 'burettePlaced', equals: true },
      message: 'The burette is already mounted on the retort stand.',
      blocking: true,
    },
    {
      id: 'fill-before-clamp',
      trigger: 'drop:agno3-titrant→burette-top-zone',
      condition: { type: 'flag', key: 'burettePlaced', equals: false },
      message: 'Clamp the burette on the retort stand before filling it with AgNO₃.',
      blocking: true,
    },
    {
      id: 'already-filled-burette',
      trigger: 'drop:agno3-titrant→burette-top-zone',
      condition: { type: 'flag', key: 'buretteFilled', equals: true },
      message: 'The burette is already filled with 0.02 N AgNO₃ to the 0.0 mL mark.',
      blocking: true,
    },
    {
      id: 'flask-before-burette-fill',
      trigger: 'drop:conical-flask→flask-bench-zone',
      condition: { type: 'flag', key: 'buretteFilled', equals: false },
      message: 'Fill the burette with 0.02 N AgNO₃ before positioning the conical flask.',
      blocking: true,
    },
    {
      id: 'already-placed-flask',
      trigger: 'drop:conical-flask→flask-bench-zone',
      condition: { type: 'flag', key: 'flaskPlaced', equals: true },
      message: 'The conical flask is already placed on the bench beneath the burette.',
      blocking: true,
    },
    {
      id: 'sample-before-flask',
      trigger: 'drop:water-sample→flask-mouth-zone',
      condition: { type: 'flag', key: 'flaskPlaced', equals: false },
      message: 'Place the conical flask on the bench first.',
      blocking: true,
    },
    {
      id: 'already-added-sample',
      trigger: 'drop:water-sample→flask-mouth-zone',
      condition: { type: 'flag', key: 'sampleAdded', equals: true },
      message: 'The 10 mL water sample has already been added to the flask.',
      blocking: true,
    },
    {
      id: 'indicator-before-sample',
      trigger: 'drop:k2cro4-indicator→flask-mouth-zone',
      condition: { type: 'flag', key: 'sampleAdded', equals: false },
      message: 'Add the 10 mL water sample into the flask before adding the indicator.',
      blocking: true,
    },
    {
      id: 'already-added-indicator',
      trigger: 'drop:k2cro4-indicator→flask-mouth-zone',
      condition: { type: 'flag', key: 'indicatorAdded', equals: true },
      message: 'K₂CrO₄ indicator has already been added to the flask.',
      blocking: true,
    },
    {
      id: 'titrate-before-indicator',
      trigger: 'drop:burette→flask-mouth-zone',
      condition: { type: 'flag', key: 'indicatorAdded', equals: false },
      message: 'Add K₂CrO₄ indicator before starting titration.',
      blocking: true,
    },
    {
      id: 'titrate-endpoint-not-reached',
      trigger: 'drop:burette→flask-mouth-zone',
      condition: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'indicatorAdded', equals: true },
          { type: 'variable', key: 'buretteReading', op: '<', value: 8.2 },
        ],
      },
      message: 'Open the burette stopcock to titrate drop-by-drop until the brick-red endpoint appears.',
      blocking: true,
    },
    {
      id: 'already-titrated',
      trigger: 'drop:burette→flask-mouth-zone',
      condition: { type: 'flag', key: 'endpointBrickRed', equals: true },
      message: 'Titration is already complete and the brick-red endpoint has been reached.',
      blocking: true,
    },
  ],

  // ── Initial State ──
  initialVariables: {
    sampleVolume: 10,
    normalityAgNO3: 0.02,
    buretteReading: 0,
    volumeAdded: 0,
    maxFlowRate: 0,
    chlorideContent: 0,
    stopcockOpen: 0,
  },
  initialFlags: {
    burettePlaced: false,
    buretteFilled: false,
    flaskPlaced: false,
    sampleAdded: false,
    indicatorAdded: false,
    endpointBrickRed: false,
  },

  // ── Calculation ──
  calculation: {
    title: 'Chloride Content Calculation',
    instruction: 'Chloride (mg/L) = (V × N × 35.45 × 1000) / V_sample',
    formulas: [
      {
        label: 'Chloride Ion Concentration (Mohr Argentometric Titration)',
        symbol: 'Cl⁻',
        numerator: 'V_AgNO₃ × N_AgNO₃ × 35.45 × 1000',
        denominator: 'V_sample',
        unit: 'mg/L (ppm)',
        notes: 'Equivalent weight of Cl⁻ = 35.45 g/equiv; V_sample = 10.0 mL; N_AgNO₃ = 0.02 N.',
      },
    ],
    recordedValues: [
      { key: 'sampleVolume', label: 'Volume of Water Sample (V_sample)', unit: 'mL', decimals: 1 },
      { key: 'normalityAgNO3', label: 'Normality of AgNO₃ Titrant (N)', unit: 'N', decimals: 2 },
    ],
    fields: [
      {
        id: 'sampleVolume',
        label: 'Volume of Water Sample (V_sample in mL)',
        unit: 'mL',
        expectedValue: 10.0,
        tolerance: 0.1,
      },
      {
        id: 'normalityAgNO3',
        label: 'Normality of AgNO₃ (N)',
        unit: 'N',
        expectedValue: 0.02,
        tolerance: 0.01,
      },
      {
        id: 'buretteReading',
        label: 'Titre of 0.02 N AgNO₃ (V in mL)',
        unit: 'mL',
        expectedValue: 8.2,
        tolerance: 0.2,
      },
      {
        id: 'chlorideContent',
        label: 'Chloride Ion Concentration (mg/L or ppm)',
        unit: 'mg/L',
        expectedValue: 581.38,
        tolerance: 15.0,
      },
    ],
  },

  // ── Viva Questions ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: "Why must Mohr's argentometric titration be carried out strictly in the neutral pH range (6.5–8.5)?",
        options: [
          'In acidic medium, CrO₄²⁻ converts to Cr₂O₇²⁻ which fails to form Ag₂CrO₄; In alkaline medium, Ag⁺ precipitates as AgOH/Ag₂O.',
          'Silver chloride dissolves in neutral pH.',
          'Potassium chromate decomposes in air.',
          'To prevent hydrogen gas bubbles from escaping.',
        ],
        correctIndex: 0,
        explanation:
          'At pH < 6.5, chromate forms dichromate (Cr₂O₇²⁻), which does not precipitate silver at low concentrations. At pH > 8.5, silver precipitates as brown silver hydroxide/oxide (Ag₂O).',
      },
      {
        id: 'q2',
        question: 'Why does white AgCl precipitate before brick-red Ag₂CrO₄ even though Ag₂CrO₄ has a lower Ksp?',
        options: [
          'AgCl has a lower molar solubility (1.33 × 10⁻⁵ M) than Ag₂CrO₄ (6.5 × 10⁻⁵ M).',
          'Chloride ions are smaller in size than silver ions.',
          'Chromate ions carry a 2- charge.',
          'AgCl is a colored complex.',
        ],
        correctIndex: 0,
        explanation:
          'Precipitation order is dictated by molar solubility. Because AgCl has lower molar solubility than Ag₂CrO₄, AgCl precipitates first until virtually all Cl⁻ is consumed.',
      },
    ],
  },
};
