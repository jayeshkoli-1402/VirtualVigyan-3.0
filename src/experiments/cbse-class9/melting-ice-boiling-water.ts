/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: Melting Point of Ice and Boiling Point of Water
 *  CBSE Class 9 Science — Matter in Our Surroundings
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Phase Transitions:
 *  1. H₂O(s) ⇌ H₂O(l) at 0 °C (273 K) — Latent heat of fusion
 *  2. H₂O(l) ⇌ H₂O(g) at 100 °C (373 K) — Latent heat of vaporization
 *  Temperature remains constant during phase change.
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

export const meltingIceBoilingWater: ExperimentConfig = {
  id: 'melting-ice-boiling-water',
  title: 'Melting Point of Ice & Boiling Point of Water',
  subtitle: 'Temperature vs Time Phase Transition & Latent Heat Plateaus',
  description:
    'Measure the temperature at which ice melts and water boils. Observe the constant temperature plateaus during phase changes caused by latent heat of fusion (0 °C) and latent heat of vaporization (100 °C).',
  class: 9,
  subject: 'Chemistry',
  chapter: 'Matter in Our Surroundings',
  difficulty: 'easy',
  themeColor: '#0ea5e9',
  icon: '🧊',
  estimatedMinutes: 30,
  underDevelopment: false,
  adminOnly: false,

  // ── Apparatus ──
  apparatus: [
    {
      id: 'beaker-water',
      component: 'Beaker',
      label: '250 mL Pyrex Beaker',
      icon: '🥛',
      initialProps: { width: 120, height: 145, liquidLevel: 0, label: '250 mL Beaker' },
    },
    {
      id: 'thermometer',
      component: 'Thermometer',
      label: 'Lab Thermometer (-10 to 110 °C)',
      icon: '🌡️',
      initialProps: { width: 45, height: 175, temperature: 25 },
    },
    {
      id: 'crushed-ice-bottle',
      component: 'ReagentBottle',
      label: 'Crushed Ice (100 g)',
      icon: '🧊',
      initialProps: { liquidColor: 'rgba(224, 242, 254, 0.95)', label: 'Crushed Ice' },
    },
    {
      id: 'glass-rod',
      component: 'GlassRod',
      label: 'Glass Stirrer',
      icon: '🥢',
      initialProps: { width: 14, height: 160 },
    },
    {
      id: 'bunsen-burner',
      component: 'BunsenBurner',
      label: 'Bunsen Burner Flame',
      icon: '🔥',
      prePlaced: true,
      initialProps: { width: 85, height: 125, isLit: false },
    },
  ],

  // ── Drop Zones ──
  dropZones: [
    {
      id: 'burner-top-zone',
      label: 'Over Burner on Tripod Stand',
      accepts: ['beaker-water', 'thermometer', 'crushed-ice-bottle', 'glass-rod'],
      position: { x: 50, y: 47.5 },
      size: { width: 22, height: 28 },
      rejectMessage: 'Place the beaker over the tripod stand above the burner.',
    },
    {
      id: 'thermometer-clamp-zone',
      label: 'Clamp Thermometer into Beaker',
      accepts: ['thermometer', 'crushed-ice-bottle', 'glass-rod'],
      position: { x: 50, y: 35.5 },
      size: { width: 22, height: 26 },
      rejectMessage: 'Clamp the thermometer inside the beaker from the stand.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'beaker-water' },
    },
    {
      id: 'beaker-mouth-zone',
      label: 'Into Beaker',
      accepts: ['crushed-ice-bottle', 'thermometer', 'glass-rod'],
      position: { x: 50, y: 39.5 },
      size: { width: 20, height: 24 },
      rejectMessage: 'Add ice or stir with glass rod.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'beaker-water' },
    },
  ],

  bench: {
    backgroundElements: [
      {
        component: 'RetortStand',
        position: { x: 36, y: 49 },
        scale: 1.15,
        props: { label: 'Retort Stand & Clamp', hideLowerClamp: true, hideUpperClamp: true, opacity: 0.85 },
      },
      {
        component: 'BunsenBurner',
        position: { x: 50, y: 76 },
        scale: 0.95,
        props: { label: 'Bunsen Burner Flame', isLit: false },
      },
      {
        component: 'Tripod',
        position: { x: 50, y: 68 },
        scale: 1.05,
        props: { label: 'Tripod Stand & Wire Gauze', opacity: 0.8 },
      },
    ],
  },

  // ── Steps ──
  steps: [
    {
      id: 'setup-apparatus',
      label: 'Setup Beaker & Thermometer',
      instruction: 'Drag the 250 mL Pyrex Beaker onto the tripod stand above the Bunsen burner, then clamp the Lab Thermometer inside the beaker without touching the bottom or walls.',
      dynamicInstructions: [
        {
          condition: { type: 'not', condition: { type: 'apparatusPlaced', apparatusId: 'beaker-water' } },
          instruction: 'Drag the 250 mL Pyrex Beaker from the toolbox onto the Tripod Stand above the Bunsen burner.',
        },
        {
          condition: { type: 'flag', key: 'thermometerInserted', equals: false },
          instruction: 'Now drag the Lab Thermometer into the beaker clamp zone so its bulb stays suspended in the centre without touching the glass bottom or sides.',
        },
      ],
      requiredActions: ['place-beaker', 'insert-thermometer'],
      type: 'lab',
    },
    {
      id: 'add-ice',
      label: 'Add Crushed Ice',
      instruction: 'Drag Crushed Ice (100 g) into the beaker. Do not light the burner yet — observe the thermometer cool from room temperature (25 °C) and stabilize at 0 °C (273 K).',
      requiredActions: ['added-ice'],
      type: 'lab',
    },
    {
      id: 'melt-ice',
      label: 'Observe Melting Plateau (0 °C)',
      instruction: 'Click the green START button on the Bunsen burner to begin gentle heating. Observe that the temperature remains constant at 0 °C (latent heat of fusion) until all ice melts, then click "Continue".',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'iceMelted', equals: true },
          instruction: 'All ice has melted at a constant 0.0 °C (273 K)! The heat supplied was absorbed as latent heat of fusion to overcome intermolecular forces without raising temperature. Click "Continue" to heat the liquid water.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'burnerLit', equals: true },
              { type: 'flag', key: 'glassRodUsed', equals: true },
            ],
          },
          instruction: 'Heating and stirring in progress — watch the crushed ice melt while the thermometer holds steady at 0.0 °C (latent heat of fusion plateau).',
        },
        {
          condition: { type: 'flag', key: 'burnerLit', equals: true },
          instruction: 'Burner is lit! Crushed ice is absorbing heat and melting at a constant 0.0 °C (latent heat of fusion). Tip: drag the Glass Stirrer into the beaker for uniform heat distribution.',
        },
        {
          condition: { type: 'flag', key: 'burnerLit', equals: false },
          instruction: 'Crushed ice is resting at 0.0 °C and will not melt until heating begins. Click the green START button on the Bunsen burner below the tripod stand to begin melting.',
        },
      ],
      requiredActions: ['ice-melted'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'heat-to-boil',
      label: 'Boil & Observe Plateau (100 °C)',
      instruction: 'Keep the Bunsen burner lit to heat liquid water toward 100 °C. Observe vigorous boiling and steam at 100 °C (373 K), where temperature remains constant (latent heat of vaporization), then click "Continue".',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'waterBoiled', equals: true },
          instruction: 'Boiling plateau reached at 100.0 °C (373 K)! Vigorous bubbles and steam appear as supplied heat acts as latent heat of vaporization at constant temperature. Click "Continue" to enter your readings and Kelvin conversions.',
        },
        {
          condition: { type: 'flag', key: 'burnerLit', equals: false },
          instruction: 'The Bunsen burner is OFF, so heating has paused. Click the green START button on the Bunsen burner to continue heating the liquid water toward 100 °C.',
        },
        {
          condition: { type: 'flag', key: 'burnerLit', equals: true },
          instruction: 'Heating liquid water toward boiling — watch the thermometer climb smoothly toward 100 °C under standard atmospheric pressure.',
        },
      ],
      requiredActions: ['water-boiled'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: 'Report Transitions & Kelvin Conversion',
      instruction: 'Enter observed melting and boiling points in Celsius and convert to Kelvin: T(K) = T(°C) + 273.',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: 'Evaluation & Score',
      instruction: 'Review your laboratory accuracy score and viva assessment.',
      requiredActions: [],
      type: 'results',
    },
  ],

  // ── Interactions ──
  interactions: [
    {
      id: 'place-beaker-act',
      trigger: { type: 'drop', source: 'beaker-water', target: 'burner-top-zone' },
      guard: {
        condition: { type: 'apparatusPlaced', apparatusId: 'beaker-water' },
        message: 'The 250 mL Pyrex Beaker is already placed on the tripod stand.',
      },
      effects: [{ type: 'placeApparatus', apparatusId: 'beaker-water', zoneId: 'burner-top-zone' }],
      completesAction: 'place-beaker',
    },
    {
      id: 'clamp-thermometer-tripod-act',
      trigger: { type: 'drop', source: 'thermometer', target: 'burner-top-zone' },
      conditions: [{ type: 'apparatusPlaced', apparatusId: 'beaker-water' }],
      blockMessage: 'Place the 250 mL Pyrex Beaker over the tripod stand first before clamping the thermometer.',
      guard: {
        condition: { type: 'flag', key: 'thermometerInserted', equals: true },
        message: 'The thermometer is already clamped inside the beaker.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'thermometer', zoneId: 'thermometer-clamp-zone' },
        { type: 'setFlag', key: 'thermometerInserted', value: true },
        { type: 'setApparatusProp', apparatusId: 'thermometer', prop: 'isClamped', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'label', value: 'Beaker with Clamped Thermometer' },
      ],
      completesAction: 'insert-thermometer',
    },
    {
      id: 'clamp-thermometer-direct-act',
      trigger: { type: 'drop', source: 'thermometer', target: 'thermometer-clamp-zone' },
      conditions: [{ type: 'apparatusPlaced', apparatusId: 'beaker-water' }],
      blockMessage: 'Place the 250 mL Pyrex Beaker over the tripod stand first before clamping the thermometer.',
      guard: {
        condition: { type: 'flag', key: 'thermometerInserted', equals: true },
        message: 'The thermometer is already clamped inside the beaker.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'thermometer', zoneId: 'thermometer-clamp-zone' },
        { type: 'setFlag', key: 'thermometerInserted', value: true },
        { type: 'setApparatusProp', apparatusId: 'thermometer', prop: 'isClamped', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'label', value: 'Beaker with Clamped Thermometer' },
      ],
      completesAction: 'insert-thermometer',
    },
    {
      id: 'insert-thermometer-mouth-act',
      trigger: { type: 'drop', source: 'thermometer', target: 'beaker-mouth-zone' },
      conditions: [{ type: 'apparatusPlaced', apparatusId: 'beaker-water' }],
      blockMessage: 'Place the 250 mL Pyrex Beaker over the tripod stand first before clamping the thermometer.',
      guard: {
        condition: { type: 'flag', key: 'thermometerInserted', equals: true },
        message: 'The thermometer is already clamped inside the beaker.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'thermometer', zoneId: 'thermometer-clamp-zone' },
        { type: 'setFlag', key: 'thermometerInserted', value: true },
        { type: 'setApparatusProp', apparatusId: 'thermometer', prop: 'isClamped', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'label', value: 'Beaker with Clamped Thermometer' },
      ],
      completesAction: 'insert-thermometer',
    },
    {
      id: 'add-ice-act',
      trigger: { type: 'drop', source: 'crushed-ice-bottle', target: 'beaker-mouth-zone' },
      conditions: [{ type: 'flag', key: 'thermometerInserted', equals: true }],
      blockMessage: 'Clamp the thermometer inside the beaker first before adding ice.',
      guard: {
        condition: { type: 'flag', key: 'iceAdded', equals: true },
        message: 'Crushed ice is already in the beaker. Light the Bunsen burner to begin heating.',
      },
      effects: [
        { type: 'setFlag', key: 'iceAdded', value: true },
        { type: 'setVariable', key: 'iceMeltProgress', value: 0 },
        { type: 'setVariable', key: 'temperature', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'liquidLevel', value: 0.50 },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.88)' },
        { type: 'setApparatusProp', apparatusId: 'thermometer', prop: 'temperature', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'label', value: 'Crushed Ice (T = 0.0 °C)' },
      ],
      completesAction: 'added-ice',
    },
    {
      id: 'add-ice-clamp-zone-act',
      trigger: { type: 'drop', source: 'crushed-ice-bottle', target: 'thermometer-clamp-zone' },
      conditions: [{ type: 'flag', key: 'thermometerInserted', equals: true }],
      blockMessage: 'Clamp the thermometer inside the beaker first before adding ice.',
      guard: {
        condition: { type: 'flag', key: 'iceAdded', equals: true },
        message: 'Crushed ice is already in the beaker. Light the Bunsen burner to begin heating.',
      },
      effects: [
        { type: 'setFlag', key: 'iceAdded', value: true },
        { type: 'setVariable', key: 'iceMeltProgress', value: 0 },
        { type: 'setVariable', key: 'temperature', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'liquidLevel', value: 0.50 },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.88)' },
        { type: 'setApparatusProp', apparatusId: 'thermometer', prop: 'temperature', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'label', value: 'Crushed Ice (T = 0.0 °C)' },
      ],
      completesAction: 'added-ice',
    },
    {
      id: 'add-ice-tripod-act',
      trigger: { type: 'drop', source: 'crushed-ice-bottle', target: 'burner-top-zone' },
      conditions: [{ type: 'flag', key: 'thermometerInserted', equals: true }],
      blockMessage: 'Clamp the thermometer inside the beaker first before adding ice.',
      guard: {
        condition: { type: 'flag', key: 'iceAdded', equals: true },
        message: 'Crushed ice is already in the beaker. Light the Bunsen burner to begin heating.',
      },
      effects: [
        { type: 'setFlag', key: 'iceAdded', value: true },
        { type: 'setVariable', key: 'iceMeltProgress', value: 0 },
        { type: 'setVariable', key: 'temperature', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'liquidLevel', value: 0.50 },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.88)' },
        { type: 'setApparatusProp', apparatusId: 'thermometer', prop: 'temperature', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'label', value: 'Crushed Ice (T = 0.0 °C)' },
      ],
      completesAction: 'added-ice',
    },
    {
      id: 'stir-ice-mouth-act',
      trigger: { type: 'drop', source: 'glass-rod', target: 'beaker-mouth-zone' },
      conditions: [{ type: 'flag', key: 'iceAdded', equals: true }],
      blockMessage: 'Add crushed ice into the beaker first before stirring.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'glass-rod', zoneId: 'beaker-mouth-zone' },
        { type: 'setFlag', key: 'glassRodUsed', value: true },
        { type: 'setFlag', key: 'stirring', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'isStirring', value: true },
      ],
    },
    {
      id: 'stir-ice-clamp-act',
      trigger: { type: 'drop', source: 'glass-rod', target: 'thermometer-clamp-zone' },
      conditions: [{ type: 'flag', key: 'iceAdded', equals: true }],
      blockMessage: 'Add crushed ice into the beaker first before stirring.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'glass-rod', zoneId: 'beaker-mouth-zone' },
        { type: 'setFlag', key: 'glassRodUsed', value: true },
        { type: 'setFlag', key: 'stirring', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'isStirring', value: true },
      ],
    },
    {
      id: 'stir-ice-tripod-act',
      trigger: { type: 'drop', source: 'glass-rod', target: 'burner-top-zone' },
      conditions: [
        { type: 'apparatusPlaced', apparatusId: 'beaker-water' },
        { type: 'flag', key: 'iceAdded', equals: true },
      ],
      blockMessage: 'Add crushed ice into the beaker first before stirring.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'glass-rod', zoneId: 'beaker-mouth-zone' },
        { type: 'setFlag', key: 'glassRodUsed', value: true },
        { type: 'setFlag', key: 'stirring', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'isStirring', value: true },
      ],
    },
    {
      id: 'ignite-burner-act',
      trigger: { type: 'click', elementId: 'ignite-burner' },
      conditions: [
        { type: 'flag', key: 'thermometerInserted', equals: true },
        { type: 'flag', key: 'iceAdded', equals: true },
      ],
      blockMessage: 'Place the beaker, clamp the thermometer, and add crushed ice before lighting the Bunsen burner.',
      effects: [
        { type: 'setFlag', key: 'burnerLit', value: true },
        { type: 'setApparatusProp', apparatusId: 'bunsen-burner', prop: 'isLit', value: true },
      ],
    },
    {
      id: 'stop-burner-act',
      trigger: { type: 'click', elementId: 'stop-burner' },
      effects: [
        { type: 'setFlag', key: 'burnerLit', value: false },
        { type: 'setApparatusProp', apparatusId: 'bunsen-burner', prop: 'isLit', value: false },
      ],
    },
  ],

  // ── Chemistry ──
  chemistry: {
    reaction: 'H2O(s) <=> H2O(l) at 0 C (273 K); H2O(l) -> H2O(g) at 100 C (373 K)',
    reactionType: 'Phase Transition / Latent Heat',
    constants: {
      meltingPointC: 0.0,
      boilingPointC: 100.0,
      meltingPointK: 273.15,
      boilingPointK: 373.15,
    },
  },

  // ── Calculation ──
  calculation: {
    title: 'Phase Change Temperatures & Kelvin Scale',
    instruction:
      'Enter the measured melting point of ice and boiling point of water in Celsius, and convert to Kelvin: T(K) = T(°C) + 273.',
    fields: [
      {
        id: 'meltingC',
        label: 'Melting Point of Ice (°C)',
        unit: '°C',
        expectedValue: 0,
        tolerance: 1.0,
        toleranceType: 'absolute',
      },
      {
        id: 'boilingC',
        label: 'Boiling Point of Water (°C)',
        unit: '°C',
        expectedValue: 100,
        tolerance: 1.0,
        toleranceType: 'absolute',
      },
      {
        id: 'meltingK',
        label: 'Melting Point of Ice (K)',
        unit: 'K',
        expectedValue: 273,
        tolerance: 1.0,
        toleranceType: 'absolute',
      },
      {
        id: 'boilingK',
        label: 'Boiling Point of Water (K)',
        unit: 'K',
        expectedValue: 373,
        tolerance: 1.0,
        toleranceType: 'absolute',
      },
    ],
  },

  // ── Viva ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: 'Why does the temperature of ice remain constant at 0 °C while it is melting?',
        options: [
          'The thermometer ceases to function during phase transition',
          'Supplied heat is absorbed as latent heat of fusion to break intermolecular hydrogen bonds',
          'Ice stops absorbing heat energy from the flame',
          'The burner flame is too weak to heat ice',
        ],
        correctIndex: 1,
        explanation: 'During melting, heat energy is utilized as latent heat of fusion to overcome crystal lattice forces without increasing the kinetic energy (temperature) of the molecules.',
      },
      {
        id: 'q2',
        question: 'What is the standard boiling point of pure water in the absolute Kelvin temperature scale?',
        options: ['273 K', '100 K', '373 K', '173 K'],
        correctIndex: 2,
        explanation: 'T(K) = T(°C) + 273. For boiling water at 100 °C: 100 + 273 = 373 K.',
      },
      {
        id: 'q3',
        question: 'During temperature measurement, why should the thermometer bulb NOT touch the bottom or walls of the beaker?',
        options: [
          'The liquid will freeze onto the thermometer',
          'The beaker bottom receives direct heat from the flame and would give an erroneously high temperature',
          'The glass rod needs space to stir',
          'Mercury expands too fast in contact with Pyrex glass',
        ],
        correctIndex: 1,
        explanation: 'The glass bottom of the beaker is in direct contact with the flame/wire gauze and is hotter than the bulk liquid, causing a false high temperature reading.',
      },
    ],
  },

  // ── Scoring ──
  scoring: [
    {
      name: 'Apparatus Setup & Thermometer Placement',
      maxPoints: 20,
      evaluator: { type: 'booleanCheck', flag: 'thermometerInserted', truePoints: 20 },
    },
    {
      name: 'Melting Plateau Observation (0 °C)',
      maxPoints: 40,
      evaluator: { type: 'booleanCheck', flag: 'iceMelted', truePoints: 40 },
    },
    {
      name: 'Boiling Plateau Observation (100 °C)',
      maxPoints: 25,
      evaluator: { type: 'booleanCheck', flag: 'waterBoiled', truePoints: 25 },
    },
    {
      name: 'Viva Voce Evaluation',
      maxPoints: 15,
      evaluator: { type: 'vivaQuiz' },
    },
  ],
  validation: [
    {
      id: 'require-beaker-before-thermometer',
      trigger: 'drop:thermometer→burner-top-zone',
      condition: { type: 'not', condition: { type: 'apparatusPlaced', apparatusId: 'beaker-water' } },
      message: 'Place the 250 mL Pyrex Beaker over the tripod stand first before clamping the thermometer.',
      blocking: true,
    },
    {
      id: 'require-thermometer-before-ice',
      trigger: 'drop:crushed-ice-bottle→burner-top-zone',
      condition: { type: 'flag', key: 'thermometerInserted', equals: false },
      message: 'Clamp the thermometer inside the beaker first before adding crushed ice.',
      blocking: true,
    },
    {
      id: 'require-ice-before-stirring',
      trigger: 'drop:glass-rod→burner-top-zone',
      condition: { type: 'flag', key: 'iceAdded', equals: false },
      message: 'Add crushed ice into the beaker first before using the glass stirrer.',
      blocking: true,
    },
  ],

  // ── Continuous Updates (100ms TICK engine loop) ──
  continuousUpdates: [
    {
      // Melting ice plateau: melts ONLY while burner is lit, at constant 0.0 °C (latent heat of fusion)
      condition: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'iceAdded', equals: true },
          { type: 'flag', key: 'burnerLit', equals: true },
          { type: 'flag', key: 'iceMelted', equals: false },
          { type: 'variable', key: 'iceMeltProgress', op: '<', value: 1.0 },
        ],
      },
      increments: {
        iceMeltProgress: 0.12, // Melts in ~8 seconds while heated
      },
      onConditionMet: [
        {
          condition: {
            type: 'variable',
            key: 'iceMeltProgress',
            op: '>=',
            value: 1.0,
          },
          effects: [
            { type: 'setFlag', key: 'iceMelted', value: true },
            { type: 'setVariable', key: 'iceMeltProgress', value: 1.0 },
            { type: 'setVariable', key: 'temperature', value: 0 },
            { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'liquidColor', value: 'rgba(56, 189, 248, 0.45)' },
            { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'label', value: 'Melted Liquid Water (0.0 °C Latent Heat Plateau)' },
            { type: 'setApparatusProp', apparatusId: 'thermometer', prop: 'temperature', value: 0 },
          ],
          completesAction: 'ice-melted',
        },
      ],
    },
    {
      // Active stirring with glass rod accelerates ice melting rate (only while burner is lit)
      condition: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'iceAdded', equals: true },
          { type: 'flag', key: 'burnerLit', equals: true },
          { type: 'flag', key: 'iceMelted', equals: false },
          { type: 'flag', key: 'glassRodUsed', equals: true },
          { type: 'variable', key: 'iceMeltProgress', op: '<', value: 1.0 },
        ],
      },
      increments: {
        iceMeltProgress: 0.15,
      },
    },
    {
      // Heating liquid water towards 100 °C boiling point ONLY in the boiling stage and while burner is lit
      condition: {
        type: 'and',
        conditions: [
          { type: 'stepReached', stepId: 'heat-to-boil' },
          { type: 'flag', key: 'iceMelted', equals: true },
          { type: 'flag', key: 'burnerLit', equals: true },
          { type: 'flag', key: 'waterBoiled', equals: false },
          { type: 'variable', key: 'temperature', op: '<', value: 100.0 },
        ],
      },
      increments: {
        temperature: 9.5, // Climbs smoothly to 100 °C in ~10 seconds while heated
      },
      onConditionMet: [
        {
          condition: {
            type: 'variable',
            key: 'temperature',
            op: '>=',
            value: 100.0,
          },
          effects: [
            { type: 'setFlag', key: 'waterBoiled', value: true },
            { type: 'setVariable', key: 'temperature', value: 100.0 },
            { type: 'setApparatusProp', apparatusId: 'thermometer', prop: 'temperature', value: 100 },
            { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'isReacting', value: true },
            { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'gasEvolving', value: true },
            { type: 'setApparatusProp', apparatusId: 'beaker-water', prop: 'label', value: 'Vigorous Boiling at 100.0 °C (Steam bubbles, Latent Heat)' },
          ],
          completesAction: 'water-boiled',
        },
      ],
    },
  ],

  // ── Initial State ──
  initialVariables: {
    iceMeltProgress: 0,
    temperature: 25,
  },
  initialFlags: {
    burnerLit: false,
    thermometerInserted: false,
    iceAdded: false,
    glassRodUsed: false,
    stirring: false,
    iceMelted: false,
    waterBoiled: false,
  },
};
