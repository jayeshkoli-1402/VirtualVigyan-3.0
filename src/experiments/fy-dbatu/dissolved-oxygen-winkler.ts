/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: Determination of Dissolved Oxygen (Winkler's Method)
 *  F.Y. B.Tech — Engineering Chemistry Practical
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Iodometric fixation:
 *  Mn²⁺ + 2OH⁻ → Mn(OH)₂
 *  2Mn(OH)₂ + O₂ → 2MnO(OH)₂↓ (brown precipitate)
 *  MnO(OH)₂ + 2I⁻ + 4H⁺ → Mn²⁺ + I₂ + 3H₂O
 *  I₂ + 2S₂O₃²⁻ → S₄O₆²⁻ + 2I⁻ (Starch: Deep Blue → Colorless)
 *
 *  DO = 0.8 · V₂ ppm
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

export const dissolvedOxygenWinkler: ExperimentConfig = {
  id: 'dissolved-oxygen-winkler',
  title: "Dissolved Oxygen by Winkler's Method",
  subtitle: 'DO = 0.8 · V₂ ppm (Iodometric Titration)',
  description:
    'Determine the concentration of dissolved oxygen (DO) in a water sample by chemical fixation with MnSO₄/alkaline KI and iodometric starch titration.',
  class: 'F.Y. B.Tech',
  subject: 'Chemistry',
  chapter: 'Engineering Chemistry Practical',
  difficulty: 'hard',
  themeColor: '#0284c7',
  icon: '🌊',
  estimatedMinutes: 24,

  // ── Apparatus ──
  apparatus: [
    {
      id: 'burette',
      component: 'Burette',
      label: '50 mL Calibrated Burette',
      icon: '🧪',
      activeInSteps: ['setup-stand'],
      initialProps: { liquidLevel: 0, width: 90, height: 280, topExtension: 16, label: '50 mL Burette' },
    },
    {
      id: 'thiosulphate-titrant',
      component: 'ReagentBottle',
      label: '0.02 N (N/50) Na₂S₂O₃ Titrant',
      icon: '🧴',
      activeInSteps: ['fill-burette', 'titrate-do'],
      initialProps: { liquidColor: 'rgba(224, 242, 254, 0.7)', label: '0.02 N Na₂S₂O₃' },
    },
    {
      id: 'bod-bottle',
      component: 'BODBottle',
      label: '300 mL BOD Bottle',
      icon: '🍾',
      activeInSteps: ['prepare-sample'],
      initialProps: { liquidLevel: 0, width: 110, height: 175, stoppered: false, label: '300 mL BOD Bottle' },
    },
    {
      id: 'water-sample',
      component: 'ReagentBottle',
      label: 'Water Sample (300 mL)',
      icon: '💧',
      activeInSteps: ['prepare-sample'],
      initialProps: { liquidColor: 'rgba(56, 189, 248, 0.45)', label: 'Water Sample' },
    },
    {
      id: 'mnso4-reagent',
      component: 'Dropper',
      label: '2 mL MnSO₄ Solution',
      icon: '🧴',
      activeInSteps: ['add-mnso4'],
      initialProps: { liquidColor: 'rgba(253, 224, 232, 0.75)', label: 'MnSO₄ (2 mL)' },
    },
    {
      id: 'alkaline-ki',
      component: 'Dropper',
      label: '2 mL Alkaline KI',
      icon: '🧴',
      activeInSteps: ['add-alkaline-ki'],
      initialProps: { liquidColor: 'rgba(254, 249, 195, 0.85)', label: 'Alk. KI (2 mL)' },
    },
    {
      id: 'conc-h2so4',
      component: 'Dropper',
      label: '2 mL Conc. H₂SO₄',
      icon: '🧴',
      activeInSteps: ['acidification'],
      initialProps: { liquidColor: 'rgba(224, 242, 254, 0.82)', label: 'Conc. H₂SO₄' },
    },
    {
      id: 'measuring-cylinder',
      component: 'MeasuringCylinder',
      label: '250 mL Measuring Cylinder',
      icon: '📏',
      activeInSteps: ['aliquot-transfer'],
      initialProps: { width: 68, height: 185, maxVolume: 250, liquidLevel: 0, label: 'Empty 250 mL Cylinder' },
    },
    {
      id: 'conical-flask',
      component: 'ConicalFlask',
      label: '250 mL Conical Flask',
      icon: '⚗️',
      activeInSteps: ['aliquot-transfer'],
      initialProps: { liquidLevel: 0, width: 120, height: 140, maxScaleMl: 250, label: 'Empty 250 mL Conical Flask' },
    },
    {
      id: 'starch-indicator',
      component: 'Dropper',
      label: 'Starch Indicator (1–2 mL)',
      icon: '💧',
      activeInSteps: ['titrate-do'],
      initialProps: { liquidColor: 'rgba(30, 58, 138, 0.9)', label: 'Starch (1–2 mL)' },
    },
  ],

  // ── Drop Zones ──
  dropZones: [
    {
      id: 'clamp-zone',
      label: 'Clamp Burette on Retort Stand',
      accepts: ['burette'],
      position: { x: 68, y: 32 },
      size: { width: 22, height: 44 },
      rejectMessage: 'Mount the 50 mL burette onto the retort stand clamp.',
      visibleWhen: { type: 'flag', key: 'burettePlaced', equals: false },
    },
    {
      id: 'burette-top-zone',
      label: 'Fill Burette with 0.02 N Na₂S₂O₃',
      accepts: ['thiosulphate-titrant'],
      position: { x: 68, y: 5 },
      size: { width: 10, height: 8 },
      rejectMessage: 'Pour 0.02 N Na₂S₂O₃ titrant into the top opening of the burette.',
      visibleWhen: {
        type: 'and',
        conditions: [
          { type: 'apparatusPlaced', apparatusId: 'burette' },
          { type: 'flag', key: 'buretteFilled', equals: false },
        ],
      },
    },
    {
      id: 'bod-bench-zone',
      label: 'Place 300 mL BOD Bottle',
      accepts: ['bod-bottle'],
      position: { x: 36, y: 58 },
      size: { width: 20, height: 36 },
      rejectMessage: 'Place the 300 mL BOD bottle on the bench for oxygen fixation.',
      visibleWhen: { type: 'flag', key: 'bodPlaced', equals: false },
    },
    {
      id: 'bod-mouth-zone',
      label: 'Into 300 mL BOD Bottle',
      accepts: ['water-sample', 'mnso4-reagent', 'alkaline-ki', 'conc-h2so4'],
      position: { x: 36, y: 44 },
      size: { width: 16, height: 26 },
      rejectMessage: 'Add the water sample or Winkler reagent into the 300 mL BOD bottle.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'bod-bottle' },
    },
    {
      id: 'cylinder-bench-zone',
      label: 'Place 250 mL Measuring Cylinder',
      accepts: ['measuring-cylinder'],
      position: { x: 52, y: 61 },
      size: { width: 15, height: 34 },
      rejectMessage: 'Place the 250 mL measuring cylinder on the bench to measure the aliquot.',
      visibleWhen: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'iodineLiberated', equals: true },
          { type: 'flag', key: 'cylinderPlaced', equals: false },
        ],
      },
    },
    {
      id: 'flask-bench-zone',
      label: 'Place Clean 250 mL Conical Flask',
      accepts: ['conical-flask'],
      position: { x: 68, y: 64 },
      size: { width: 22, height: 34 },
      rejectMessage: 'Place the clean, empty 250 mL conical flask under the burette stand.',
      visibleWhen: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'aliquotMeasured', equals: true },
          { type: 'flag', key: 'flaskPlaced', equals: false },
        ],
      },
    },
    {
      id: 'flask-mouth-zone',
      label: 'Into Conical Flask',
      accepts: ['starch-indicator'],
      position: { x: 68, y: 50 },
      size: { width: 18, height: 26 },
      rejectMessage: 'Add 1–2 mL starch indicator into the conical flask at pale straw yellow.',
      visibleWhen: { type: 'flag', key: 'aliquotTransferred', equals: true },
    },
  ],

  // ── Bench ──
  bench: {
    backgroundElements: [
      {
        component: 'RetortStand',
        position: { x: 68, y: 38 },
        scale: 1.15,
        props: { label: 'Retort Stand' },
      },
      {
        component: 'Stopwatch',
        position: { x: 14, y: 70 },
        scale: 0.85,
        props: { label: '5-Min Settling Timer' },
      },
    ],
  },

  // ── Steps ──
  steps: [
    {
      id: 'setup-stand',
      label: '1. Mount Burette',
      instruction: 'Drag the 50 mL calibrated burette from the toolbox and clamp it onto the retort stand.',
      requiredActions: ['place-burette'],
      type: 'lab',
    },
    {
      id: 'fill-burette',
      label: '2. Fill Burette with 0.02 N Na₂S₂O₃',
      instruction: 'Drag the 0.02 N (N/50) Na₂S₂O₃ bottle to the top of the burette to fill it to the 0.0 mL mark.',
      requiredActions: ['fill-burette'],
      type: 'lab',
    },
    {
      id: 'prepare-sample',
      label: '3. Prepare Water Sample',
      instruction: 'Place the 300 mL BOD bottle on the bench, then add the water sample until the bottle is completely filled and overflows slightly without trapping air bubbles.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'bodPlaced', equals: true },
          instruction: 'BOD bottle placed. Now pour the Water Sample into the BOD bottle until it is completely filled (300 mL) and overflows slightly with zero trapped air bubbles.',
        },
      ],
      requiredActions: ['place-bod', 'fill-sample'],
      type: 'lab',
    },
    {
      id: 'add-mnso4',
      label: '4. Add Manganese Sulphate',
      instruction: 'Add exactly 2 mL MnSO₄ solution below the water surface in the BOD bottle. The solution remains clear.',
      requiredActions: ['add-mnso4'],
      type: 'lab',
    },
    {
      id: 'add-alkaline-ki',
      label: '5. Add Alkaline KI',
      instruction: 'Add exactly 2 mL Alkaline KI solution below the water surface. White Mn(OH)₂ forms first and oxidizes with dissolved O₂ into brown MnO(OH)₂ precipitate.',
      requiredActions: ['add-alkaline-ki'],
      type: 'lab',
    },
    {
      id: 'stopper-mix-settle',
      label: '6. Stopper, Mix and Settle',
      instruction: 'Tightly stopper the BOD bottle, invert/shake it thoroughly to mix the reagents, then start the 5-minute settling timer so the brown MnO(OH)₂ precipitate settles to the bottom.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'precipitateSettled', equals: true },
          instruction: '✓ 5:00 settling complete! Brown MnO(OH)₂ precipitate has settled cleanly to the lower portion of the BOD bottle. Click Continue to acidify.',
        },
        {
          condition: { type: 'flag', key: 'timerRunning', equals: true },
          instruction: '⏱️ Settling timer running (5:00)... Observe the brown MnO(OH)₂ floc settling toward the bottom of the BOD bottle.',
        },
        {
          condition: { type: 'flag', key: 'bodShaken', equals: true },
          instruction: '✓ Bottle inverted and mixed thoroughly! Now click "Start 5-Min Timer" (or click the Stopwatch on the bench) to allow the brown precipitate to settle.',
        },
        {
          condition: { type: 'flag', key: 'bodStoppered', equals: true },
          instruction: '✓ Ground-glass stopper seated tightly (air-free)! Now click "Invert & Shake" (or click the BOD bottle) to mix MnSO₄ and Alkaline KI.',
        },
      ],
      requiredActions: ['stopper-bod', 'shake-bod', 'settle-bod'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'acidification',
      label: '7. Acidification & Liberation of I₂',
      instruction: 'Remove the BOD bottle stopper first, add exactly 2 mL concentrated H₂SO₄ down the neck, replace the stopper, and gently mix until the brown precipitate dissolves completely and golden-brown iodine (I₂) appears.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'iodineLiberated', equals: true },
          instruction: '✓ Brown precipitate dissolved completely! Clear golden-brown free I₂ is liberated. Click Continue to measure a 200 mL aliquot.',
        },
        {
          condition: { type: 'flag', key: 'bodRestoppered', equals: true },
          instruction: '✓ Stopper replaced tightly! Click "Gently Mix" (or click the BOD bottle) to dissolve all brown MnO(OH)₂ and liberate golden-brown I₂.',
        },
        {
          condition: { type: 'flag', key: 'acidified', equals: true },
          instruction: '✓ 2 mL Conc. H₂SO₄ added! Now click "Replace Stopper" (or click the BOD bottle) before gentle mixing.',
        },
        {
          condition: { type: 'flag', key: 'bodUnstoppered', equals: true },
          instruction: '✓ Stopper removed! Now drag 2 mL Conc. H₂SO₄ dropper down the neck of the open BOD bottle.',
        },
      ],
      requiredActions: ['unstopper-bod', 'acidify', 'restopper-bod', 'mix-acidified'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'aliquot-transfer',
      label: '8. Measure & Transfer 200 mL Aliquot',
      instruction: 'Place the 250 mL measuring cylinder on the bench, pour 200 mL of the liberated I₂ solution from the BOD bottle into the cylinder, place the clean empty 250 mL conical flask under the burette, and pour the measured 200 mL aliquot from the cylinder into the conical flask.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'aliquotTransferred', equals: true },
          instruction: '✓ 200 mL golden-brown I₂ solution transferred into the conical flask (~100 mL remains in the BOD bottle). Click Continue to begin titration.',
        },
        {
          condition: { type: 'flag', key: 'flaskPlaced', equals: true },
          instruction: '✓ Clean empty 250 mL conical flask placed under the burette. Click "Pour 200 mL into Flask" (or click the measuring cylinder) to transfer the aliquot.',
        },
        {
          condition: { type: 'flag', key: 'aliquotMeasured', equals: true },
          instruction: '✓ Exactly 200 mL liberated I₂ measured at the 200 mL mark! Now drag the empty 250 mL Conical Flask onto the bench zone under the burette.',
        },
        {
          condition: { type: 'flag', key: 'cylinderPlaced', equals: true },
          instruction: '✓ 250 mL Measuring Cylinder placed. Click "Pour 200 mL into Cylinder" (or click the BOD bottle) to measure 200 mL of liberated I₂ solution.',
        },
      ],
      requiredActions: ['place-cylinder', 'pour-bod-to-cylinder', 'place-flask', 'pour-cylinder-to-flask'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'titrate-do',
      label: '9. Titrate with 0.02 N Na₂S₂O₃',
      instruction: 'Stage A: Open the burette stopcock and swirl continuously while adding 0.02 N Na₂S₂O₃ until golden-brown I₂ fades to pale straw yellow (~5.5 mL). Stage B: Add 1–2 mL Starch Indicator (turns deep blue). Stage C: Titrate dropwise until deep blue disappears completely (expected V₂ = 7.8 mL).',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'endpointColorless', equals: true },
          instruction: '✓ Colorless endpoint reached! Close the burette stopcock immediately, note the final reading V₂ in mL, and click Continue for calculations.',
        },
        {
          condition: { type: 'flag', key: 'starchAdded', equals: true },
          instruction: 'Stage C (Final Titration): Deep blue [I₂–starch] complex formed! Swirl and add 0.02 N Na₂S₂O₃ dropwise until the blue colour disappears completely (colorless endpoint around V₂ = 7.8 mL).',
        },
        {
          condition: { type: 'flag', key: 'paleYellowReached', equals: true },
          instruction: 'Stage B (Add Starch Indicator): Pale straw-yellow colour reached! Now drag 1–2 mL Starch Indicator into the conical flask (turns deep blue) before resuming titration.',
        },
      ],
      requiredActions: ['add-starch', 'titrate-iodine'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: '10. Calculations & Viva',
      instruction: 'Calculate the dissolved oxygen (DO) concentration in mg/L (ppm) from your burette reading V₂.',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: '11. Score Breakdown',
      instruction: 'Review your laboratory precision and scoring evaluation.',
      requiredActions: [],
      type: 'results',
    },
  ],

  // ── Interactions ──
  interactions: [
    {
      id: 'inter-place-burette',
      trigger: { type: 'drop', source: 'burette', target: 'clamp-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'burette', zoneId: 'clamp-zone' },
        { type: 'setFlag', key: 'burettePlaced', value: true },
      ],
      completesAction: 'place-burette',
    },
    {
      id: 'inter-fill-burette',
      trigger: { type: 'drop', source: 'thiosulphate-titrant', target: 'burette-top-zone' },
      conditions: [{ type: 'flag', key: 'burettePlaced', equals: true }],
      blockMessage: 'Clamp the 50 mL burette onto the retort stand before filling it.',
      guard: {
        condition: { type: 'flag', key: 'buretteFilled', equals: true },
        message: 'The burette is already filled to the 0.0 mL mark with 0.02 N Na₂S₂O₃.',
      },
      effects: [
        { type: 'setFlag', key: 'buretteFilled', value: true },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'liquidLevel', value: 1.0 },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.7)' },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'label', value: '0.02 N Na₂S₂O₃ Burette' },
      ],
      completesAction: 'fill-burette',
      animation: { type: 'pour', durationMs: 2000, animatingFlag: 'isPouring', effectsAfterAnimation: true },
    },
    {
      id: 'inter-place-bod',
      trigger: { type: 'drop', source: 'bod-bottle', target: 'bod-bench-zone' },
      guard: {
        condition: { type: 'flag', key: 'bodPlaced', equals: true },
        message: 'The 300 mL BOD bottle is already placed on the bench.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'bod-bottle', zoneId: 'bod-bench-zone' },
        { type: 'setFlag', key: 'bodPlaced', value: true },
      ],
      completesAction: 'place-bod',
    },
    {
      id: 'inter-fill-sample',
      trigger: { type: 'drop', source: 'water-sample', target: 'bod-mouth-zone' },
      conditions: [{ type: 'flag', key: 'bodPlaced', equals: true }],
      blockMessage: 'Place the 300 mL BOD bottle on the workbench first.',
      guard: {
        condition: { type: 'flag', key: 'sampleFilled', equals: true },
        message: 'The 300 mL BOD bottle is already completely filled with water sample (bubble-free).',
      },
      effects: [
        { type: 'setFlag', key: 'sampleFilled', value: true },
        { type: 'setFlag', key: 'sampleOverflow', value: true },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidLevel', value: 1.0 },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidColor', value: 'rgba(186, 230, 253, 0.52)' },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: '300 mL Sample (Overflow, Bubble-Free)' },
      ],
      completesAction: 'fill-sample',
      animation: { type: 'pour', durationMs: 2200, animatingFlag: 'isPouring', effectsAfterAnimation: true },
    },
    {
      id: 'inter-add-mnso4',
      trigger: { type: 'drop', source: 'mnso4-reagent', target: 'bod-mouth-zone' },
      conditions: [{ type: 'flag', key: 'sampleFilled', equals: true }],
      blockMessage: 'Place and completely fill the 300 mL BOD bottle with water sample first.',
      guard: {
        condition: { type: 'flag', key: 'mnso4Added', equals: true },
        message: '2 mL MnSO₄ solution has already been added to the BOD bottle.',
      },
      effects: [
        { type: 'setFlag', key: 'mnso4Added', value: true },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidLevel', value: 1.0 },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.58)' },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: 'Sample + 2 mL MnSO₄ (Clear)' },
      ],
      completesAction: 'add-mnso4',
      animation: { type: 'drip', durationMs: 2000, animatingFlag: 'isAddingMnso4', effectsAfterAnimation: true },
    },
    {
      id: 'inter-add-alkaline-ki',
      trigger: { type: 'drop', source: 'alkaline-ki', target: 'bod-mouth-zone' },
      conditions: [
        { type: 'flag', key: 'sampleFilled', equals: true },
        { type: 'flag', key: 'mnso4Added', equals: true },
      ],
      blockMessage: 'Add 2 mL MnSO₄ solution below the surface before adding Alkaline KI.',
      guard: {
        condition: { type: 'flag', key: 'alkalineKiAdded', equals: true },
        message: '2 mL Alkaline KI has already been added to the BOD bottle.',
      },
      effects: [
        { type: 'setFlag', key: 'alkalineKiAdded', value: true },
        { type: 'setFlag', key: 'whitePrecipitate', value: true },
        { type: 'setFlag', key: 'oxygenFixed', value: true },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidLevel', value: 1.0 },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidColor', value: 'rgba(180, 83, 9, 0.88)' },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: 'Mn(OH)₂ → Brown MnO(OH)₂↓' },
      ],
      completesAction: 'add-alkaline-ki',
      animation: { type: 'drip', durationMs: 2600, animatingFlag: 'isFixingOxygen', effectsAfterAnimation: true },
    },
    {
      id: 'inter-stopper-bod',
      trigger: { type: 'click', elementId: 'stopper-bod' },
      conditions: [
        { type: 'flag', key: 'mnso4Added', equals: true },
        { type: 'flag', key: 'alkalineKiAdded', equals: true },
        { type: 'flag', key: 'oxygenFixed', equals: true },
      ],
      blockMessage: 'Add both 2 mL MnSO₄ and 2 mL Alkaline KI before stoppering the BOD bottle.',
      guard: {
        condition: { type: 'flag', key: 'bodStoppered', equals: true },
        message: 'The BOD bottle is already tightly stoppered.',
      },
      effects: [
        { type: 'setFlag', key: 'bodStoppered', value: true },
        { type: 'setFlag', key: 'sampleOverflow', value: false },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'stoppered', value: true },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: 'Stoppered BOD Bottle (Air-Free)' },
      ],
      completesAction: 'stopper-bod',
    },
    {
      id: 'inter-shake-bod',
      trigger: { type: 'click', elementId: 'shake-bod' },
      conditions: [
        { type: 'flag', key: 'mnso4Added', equals: true },
        { type: 'flag', key: 'alkalineKiAdded', equals: true },
        { type: 'flag', key: 'bodStoppered', equals: true },
      ],
      blockMessage: 'Add both reagents and tightly stopper the BOD bottle before inverting and shaking.',
      guard: {
        condition: { type: 'flag', key: 'bodShaken', equals: true },
        message: 'The BOD bottle has already been inverted and mixed thoroughly.',
      },
      effects: [
        { type: 'setFlag', key: 'bodShaken', value: true },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: 'Mixed Brown MnO(OH)₂ Suspension' },
      ],
      completesAction: 'shake-bod',
      animation: { type: 'mix', durationMs: 2200, animatingFlag: 'isShakingBOD', effectsAfterAnimation: true },
    },
    {
      id: 'inter-start-settling',
      trigger: { type: 'click', elementId: 'start-settling-timer' },
      conditions: [
        { type: 'flag', key: 'oxygenFixed', equals: true },
        { type: 'flag', key: 'bodStoppered', equals: true },
        { type: 'flag', key: 'bodShaken', equals: true },
      ],
      blockMessage: 'Stopper and invert/shake the BOD bottle before starting the 5-minute settling timer.',
      guard: {
        condition: {
          type: 'or',
          conditions: [
            { type: 'flag', key: 'timerRunning', equals: true },
            { type: 'flag', key: 'precipitateSettled', equals: true },
          ],
        },
        message: 'The 5-minute settling timer is already running or complete.',
      },
      effects: [
        { type: 'setVariable', key: '_timerSeconds', value: 0 },
        { type: 'setFlag', key: 'timerRunning', value: true },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: 'Settling Brown Precipitate...' },
      ],
    },
    {
      id: 'inter-unstopper-bod',
      trigger: { type: 'click', elementId: 'unstopper-bod' },
      conditions: [
        { type: 'flag', key: 'oxygenFixed', equals: true },
        { type: 'flag', key: 'bodShaken', equals: true },
        { type: 'flag', key: 'precipitateSettled', equals: true },
      ],
      blockMessage: 'Complete oxygen fixation, shaking, and the 5-minute settling period before removing the BOD bottle stopper.',
      guard: {
        condition: { type: 'flag', key: 'bodUnstoppered', equals: true },
        message: 'The BOD bottle stopper is already removed for acid addition.',
      },
      effects: [
        { type: 'setFlag', key: 'bodStoppered', value: false },
        { type: 'setFlag', key: 'bodUnstoppered', value: true },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'stoppered', value: false },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: 'Open BOD Bottle — Ready for Conc. H₂SO₄' },
      ],
      completesAction: 'unstopper-bod',
    },
    {
      id: 'inter-acidify',
      trigger: { type: 'drop', source: 'conc-h2so4', target: 'bod-mouth-zone' },
      conditions: [
        { type: 'flag', key: 'oxygenFixed', equals: true },
        { type: 'flag', key: 'bodShaken', equals: true },
        { type: 'flag', key: 'precipitateSettled', equals: true },
        { type: 'flag', key: 'bodUnstoppered', equals: true },
        { type: 'flag', key: 'bodStoppered', equals: false },
      ],
      blockMessage: 'Remove the BOD bottle stopper first before adding 2 mL concentrated H₂SO₄ (only after fixation and settling).',
      guard: {
        condition: { type: 'flag', key: 'acidified', equals: true },
        message: '2 mL concentrated H₂SO₄ has already been added.',
      },
      effects: [
        { type: 'setFlag', key: 'acidified', value: true },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidLevel', value: 1.0 },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidColor', value: 'rgba(217, 119, 6, 0.80)' },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: '2 mL Conc. H₂SO₄ Added — Replace Stopper' },
      ],
      completesAction: 'acidify',
      animation: { type: 'drip', durationMs: 2200, animatingFlag: 'isAcidifying', effectsAfterAnimation: true },
    },
    {
      id: 'inter-restopper-bod',
      trigger: { type: 'click', elementId: 'restopper-bod' },
      conditions: [{ type: 'flag', key: 'acidified', equals: true }],
      blockMessage: 'Add 2 mL concentrated H₂SO₄ into the open BOD bottle before replacing the stopper.',
      guard: {
        condition: { type: 'flag', key: 'bodRestoppered', equals: true },
        message: 'The BOD bottle stopper is already replaced.',
      },
      effects: [
        { type: 'setFlag', key: 'bodStoppered', value: true },
        { type: 'setFlag', key: 'bodRestoppered', value: true },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'stoppered', value: true },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: 'Stoppered — Gently Mix Acidified Sample' },
      ],
      completesAction: 'restopper-bod',
    },
    {
      id: 'inter-mix-acidified',
      trigger: { type: 'click', elementId: 'mix-acidified' },
      conditions: [
        { type: 'flag', key: 'acidified', equals: true },
        { type: 'flag', key: 'bodRestoppered', equals: true },
        { type: 'flag', key: 'bodStoppered', equals: true },
      ],
      blockMessage: 'Add 2 mL concentrated H₂SO₄ and replace the BOD bottle stopper before gentle mixing.',
      guard: {
        condition: { type: 'flag', key: 'iodineLiberated', equals: true },
        message: 'The precipitate is already dissolved and iodine (I₂) is liberated.',
      },
      effects: [
        { type: 'setFlag', key: 'iodineLiberated', value: true },
        { type: 'setFlag', key: 'whitePrecipitate', value: false },
        { type: 'setFlag', key: 'precipitateSettled', value: false },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidColor', value: 'rgba(217, 119, 6, 0.90)' },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: 'Clear Golden-Brown (Liberated I₂)' },
      ],
      completesAction: 'mix-acidified',
      animation: { type: 'mix', durationMs: 1800, animatingFlag: 'isMixingAcidified', effectsAfterAnimation: true },
    },
    {
      id: 'inter-place-cylinder',
      trigger: { type: 'drop', source: 'measuring-cylinder', target: 'cylinder-bench-zone' },
      conditions: [{ type: 'flag', key: 'iodineLiberated', equals: true }],
      blockMessage: 'Complete oxygen fixation, settling, and acidification before measuring the aliquot.',
      guard: {
        condition: { type: 'flag', key: 'cylinderPlaced', equals: true },
        message: 'The 250 mL measuring cylinder is already placed on the bench.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'measuring-cylinder', zoneId: 'cylinder-bench-zone' },
        { type: 'setFlag', key: 'cylinderPlaced', value: true },
        { type: 'setApparatusProp', apparatusId: 'measuring-cylinder', prop: 'liquidLevel', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'measuring-cylinder', prop: 'label', value: 'Empty 250 mL Cylinder' },
      ],
      completesAction: 'place-cylinder',
    },
    {
      id: 'inter-pour-bod-to-cylinder',
      trigger: { type: 'click', elementId: 'pour-bod-to-cylinder' },
      conditions: [
        { type: 'flag', key: 'iodineLiberated', equals: true },
        { type: 'flag', key: 'cylinderPlaced', equals: true },
      ],
      blockMessage: 'Place the 250 mL measuring cylinder on the bench before pouring 200 mL of the liberated I₂ solution.',
      guard: {
        condition: { type: 'flag', key: 'aliquotMeasured', equals: true },
        message: '200 mL of the liberated I₂ solution has already been measured into the cylinder.',
      },
      effects: [
        { type: 'setFlag', key: 'aliquotMeasured', value: true },
        { type: 'setFlag', key: 'bodStoppered', value: false },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'stoppered', value: false },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidLevel', value: 0.34 },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'liquidColor', value: 'rgba(217, 119, 6, 0.90)' },
        { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: 'Remaining ~100 mL I₂ Solution' },
        { type: 'setApparatusProp', apparatusId: 'measuring-cylinder', prop: 'liquidLevel', value: 0.8 },
        { type: 'setApparatusProp', apparatusId: 'measuring-cylinder', prop: 'liquidColor', value: 'rgba(217, 119, 6, 0.90)' },
        { type: 'setApparatusProp', apparatusId: 'measuring-cylinder', prop: 'label', value: '200 mL Liberated I₂ Aliquot' },
      ],
      completesAction: 'pour-bod-to-cylinder',
      animation: { type: 'pour', durationMs: 2000, animatingFlag: 'isPouring', effectsAfterAnimation: true },
    },
    {
      id: 'inter-place-flask',
      trigger: { type: 'drop', source: 'conical-flask', target: 'flask-bench-zone' },
      conditions: [{ type: 'flag', key: 'aliquotMeasured', equals: true }],
      blockMessage: 'First measure 200 mL of the liberated I₂ solution in the 250 mL measuring cylinder.',
      guard: {
        condition: { type: 'flag', key: 'flaskPlaced', equals: true },
        message: 'The clean 250 mL conical flask is already placed beneath the burette.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'conical-flask', zoneId: 'flask-bench-zone' },
        { type: 'setFlag', key: 'flaskPlaced', value: true },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidLevel', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'transparent' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: 'Empty 250 mL Conical Flask' },
      ],
      completesAction: 'place-flask',
    },
    {
      id: 'inter-pour-cylinder-to-flask',
      trigger: { type: 'click', elementId: 'pour-cylinder-to-flask' },
      conditions: [
        { type: 'flag', key: 'aliquotMeasured', equals: true },
        { type: 'flag', key: 'flaskPlaced', equals: true },
      ],
      blockMessage: 'Place the clean empty 250 mL conical flask beneath the burette before transferring the 200 mL aliquot.',
      guard: {
        condition: { type: 'flag', key: 'aliquotTransferred', equals: true },
        message: 'The measured 200 mL aliquot has already been transferred to the conical flask.',
      },
      effects: [
        { type: 'setFlag', key: 'aliquotTransferred', value: true },
        { type: 'setApparatusProp', apparatusId: 'measuring-cylinder', prop: 'liquidLevel', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'measuring-cylinder', prop: 'liquidColor', value: 'transparent' },
        { type: 'setApparatusProp', apparatusId: 'measuring-cylinder', prop: 'label', value: '250 mL Cylinder (Emptied)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidLevel', value: 0.8 },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'rgba(217, 119, 6, 0.88)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: '200 mL Liberated I₂ Solution (Golden-Brown)' },
      ],
      completesAction: 'pour-cylinder-to-flask',
      animation: { type: 'pour', durationMs: 2000, animatingFlag: 'isPouring', effectsAfterAnimation: true },
    },
    {
      id: 'inter-add-starch',
      trigger: { type: 'drop', source: 'starch-indicator', target: 'flask-mouth-zone' },
      conditions: [
        { type: 'flag', key: 'aliquotTransferred', equals: true },
        { type: 'flag', key: 'paleYellowReached', equals: true },
      ],
      blockMessage: 'First titrate the 200 mL golden-brown I₂ solution with 0.02 N Na₂S₂O₃ until it fades to pale straw yellow (~5.5 mL), then add 1–2 mL Starch Indicator.',
      guard: {
        condition: { type: 'flag', key: 'starchAdded', equals: true },
        message: '1–2 mL Starch Indicator has already been added to the conical flask.',
      },
      effects: [
        { type: 'setFlag', key: 'starchAdded', value: true },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidLevel', value: 0.83 },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'rgba(30, 58, 138, 0.95)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: 'Deep Blue [I₂–Starch Complex]' },
      ],
      completesAction: 'add-starch',
      animation: { type: 'drip', durationMs: 1800, animatingFlag: 'isAddingIndicator', effectsAfterAnimation: true },
    },
    {
      id: 'inter-titrate-do',
      trigger: { type: 'drop', source: 'burette', target: 'flask-mouth-zone' },
      conditions: [
        { type: 'flag', key: 'aliquotTransferred', equals: true },
        { type: 'flag', key: 'paleYellowReached', equals: true },
        { type: 'flag', key: 'starchAdded', equals: true },
        { type: 'variable', key: 'thiosulphateVolume', op: '>=', value: 7.8 },
      ],
      blockMessage: 'Swirl and titrate with 0.02 N Na₂S₂O₃ through pale straw yellow (add starch) until the deep blue colour disappears completely at V₂ = 7.8 mL.',
      guard: {
        condition: { type: 'flag', key: 'endpointColorless', equals: true },
        message: 'Titration is already complete and the colorless endpoint has been reached.',
      },
      effects: [
        { type: 'setFlag', key: 'endpointColorless', value: true },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidLevel', value: 0.84 },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.45)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: 'Colorless Endpoint Reached' },
      ],
      completesAction: 'titrate-iodine',
      animation: { type: 'titrate', durationMs: 1200, animatingFlag: 'isTitrating' },
    },
  ],

  // ── Chemistry Model ──
  chemistry: {
    reaction: '2Mn(OH)₂ + O₂ → 2MnO(OH)₂ | I₂ + 2S₂O₃²⁻ → S₄O₆²⁻ + 2I⁻',
    constants: {
      thiosulphateNormality: 0.02,
      sampleAliquot: 200.0,
    },
    formulas: {
      winklerTitreVolume: {
        label: 'Actual Titre Volume Consumed',
        displayFormula: 'Titre Volume = Final Burette Reading (V₂ reading) − Initial Burette Reading (V₁)',
        computeFn: 'winklerTitreVolume',
        inputs: ['finalBuretteReading', 'initialBuretteReading'],
        unit: 'mL',
      },
      dissolvedOxygenWinkler: {
        label: 'Dissolved Oxygen (DO)',
        displayFormula: 'DO (mg/L) = (V₂ × 0.02 × 8 × 1000) / 200 = 0.8 × V₂',
        computeFn: 'dissolvedOxygenWinkler',
        inputs: ['titreVolume', 'finalBuretteReading', 'initialBuretteReading', 'thiosulphateNormality', 'sampleAliquot'],
        unit: 'mg/L',
      },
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
      name: 'Oxygen Fixation & Acidification',
      maxPoints: 25,
      evaluator: { type: 'booleanCheck', flag: 'acidified', truePoints: 25 },
    },
    {
      name: 'Iodometric Endpoint (Colorless)',
      maxPoints: 25,
      evaluator: { type: 'booleanCheck', flag: 'endpointColorless', truePoints: 25 },
    },
    {
      name: 'Dissolved Oxygen Calculation',
      maxPoints: 30,
      evaluator: {
        type: 'calculationCorrect',
        fieldId: 'dissolvedOxygen',
        correctPoints: 30,
        incorrectPoints: 0,
      },
    },
  ],

  // ── Continuous Updates (5-min Floc Settling Timer) ──
  continuousUpdates: [
    {
      condition: { type: 'flag', key: 'timerRunning', equals: true },
      increments: {
        _timerSeconds: 75,
      },
      onConditionMet: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'timerRunning', equals: true },
              { type: 'variable', key: '_timerSeconds', op: '>=', value: 300 },
            ],
          },
          effects: [
            { type: 'setVariable', key: '_timerSeconds', value: 300 },
            { type: 'setFlag', key: 'timerRunning', value: false },
            { type: 'setFlag', key: 'precipitateSettled', value: true },
            { type: 'setApparatusProp', apparatusId: 'bod-bottle', prop: 'label', value: 'Brown MnO(OH)₂ Settled (5:00 Complete)' },
          ],
          completesAction: 'settle-bod',
        },
      ],
    },
  ],

  // ── Validation ──
  validation: [
    {
      id: 'fill-before-clamp',
      trigger: 'drop:thiosulphate-titrant→burette-top-zone',
      condition: { type: 'flag', key: 'burettePlaced', equals: false },
      message: 'Clamp the burette on the retort stand before filling it with Na₂S₂O₃.',
      blocking: true,
    },
    {
      id: 'sample-before-bod',
      trigger: 'drop:water-sample→bod-mouth-zone',
      condition: { type: 'flag', key: 'bodPlaced', equals: false },
      message: 'Place the 300 mL BOD bottle on the bench before adding the water sample.',
      blocking: true,
    },
    {
      id: 'mnso4-before-sample',
      trigger: 'drop:mnso4-reagent→bod-mouth-zone',
      condition: { type: 'flag', key: 'sampleFilled', equals: false },
      message: 'Fill the 300 mL BOD bottle completely with the water sample before adding MnSO₄.',
      blocking: true,
    },
    {
      id: 'alkaline-ki-before-mnso4',
      trigger: 'drop:alkaline-ki→bod-mouth-zone',
      condition: { type: 'flag', key: 'mnso4Added', equals: false },
      message: 'Add 2 mL MnSO₄ solution first! Alkaline KI cannot be added before MnSO₄.',
      blocking: true,
    },
    {
      id: 'acid-before-settle',
      trigger: 'drop:conc-h2so4→bod-mouth-zone',
      condition: { type: 'flag', key: 'precipitateSettled', equals: false },
      message: 'Complete oxygen fixation (MnSO₄ + Alkaline KI), stopper/shake, and allow the 5-minute settling period before adding concentrated H₂SO₄.',
      blocking: true,
    },
    {
      id: 'acid-while-stoppered',
      trigger: 'drop:conc-h2so4→bod-mouth-zone',
      condition: { type: 'flag', key: 'bodStoppered', equals: true },
      message: 'Remove the BOD bottle stopper first before adding 2 mL concentrated H₂SO₄.',
      blocking: true,
    },
    {
      id: 'cylinder-before-acid',
      trigger: 'drop:measuring-cylinder→cylinder-bench-zone',
      condition: { type: 'flag', key: 'iodineLiberated', equals: false },
      message: 'Complete acidification, replace the stopper, and gently mix until golden-brown I₂ is liberated before measuring the aliquot.',
      blocking: true,
    },
    {
      id: 'flask-before-measure',
      trigger: 'drop:conical-flask→flask-bench-zone',
      condition: { type: 'flag', key: 'aliquotMeasured', equals: false },
      message: 'Place the 250 mL measuring cylinder and measure 200 mL of the liberated I₂ solution from the BOD bottle first.',
      blocking: true,
    },
    {
      id: 'starch-before-transfer',
      trigger: 'drop:starch-indicator→flask-mouth-zone',
      condition: { type: 'flag', key: 'aliquotTransferred', equals: false },
      message: 'Pour the measured 200 mL liberated I₂ aliquot into the conical flask before titration or starch addition.',
      blocking: true,
    },
    {
      id: 'starch-before-pale-yellow',
      trigger: 'drop:starch-indicator→flask-mouth-zone',
      condition: { type: 'flag', key: 'paleYellowReached', equals: false },
      message: 'Do not add starch yet! First titrate with 0.02 N Na₂S₂O₃ until golden-brown iodine fades to pale straw yellow (~5.5 mL).',
      blocking: true,
    },
  ],

  // ── Initial State ──
  initialVariables: {
    thiosulphateNormality: 0.02,
    initialBuretteReading: 0,
    finalBuretteReading: 0,
    titreVolume: 0,
    thiosulphateVolume: 0,
    volumeAdded: 0,
    sampleAliquot: 200,
    dissolvedOxygen: 0,
    stopcockOpen: 0,
    maxFlowRate: 0.45,
    _timerSeconds: 0,
  },
  initialFlags: {
    burettePlaced: false,
    buretteFilled: false,
    bodPlaced: false,
    sampleFilled: false,
    sampleOverflow: false,
    mnso4Added: false,
    alkalineKiAdded: false,
    whitePrecipitate: false,
    oxygenFixed: false,
    bodStoppered: false,
    bodShaken: false,
    timerRunning: false,
    precipitateSettled: false,
    bodUnstoppered: false,
    acidified: false,
    bodRestoppered: false,
    iodineLiberated: false,
    cylinderPlaced: false,
    aliquotMeasured: false,
    flaskPlaced: false,
    aliquotTransferred: false,
    paleYellowReached: false,
    starchAdded: false,
    endpointColorless: false,
  },

  // ── Calculation ──
  calculation: {
    title: 'Dissolved Oxygen Calculation',
    instruction: 'Determine the actual titre volume (Final burette reading − Initial burette reading V₁) and calculate Dissolved Oxygen (DO) in mg/L (ppm).',
    formulas: [
      {
        label: 'Dissolved Oxygen Concentration',
        symbol: 'DO',
        numerator: 'V₂ × N × 8 × 1000',
        denominator: 'V_sample',
        multiplier: '= 0.8 × V₂',
        unit: 'mg/L (ppm)',
        notes: 'Given: N = 0.02 N Na₂S₂O₃, V_sample = 200 mL aliquot, and V₂ = actual titre volume consumed (Final burette reading − Initial burette reading V₁).',
      },
    ],
    recordedValues: [
      { key: 'sampleAliquot', label: 'Liberated iodine aliquot (V_sample)', unit: 'mL', decimals: 0 },
      { key: 'thiosulphateNormality', label: 'Sodium thiosulphate normality (N)', unit: 'N', decimals: 2 },
      { key: 'initialBuretteReading', label: 'Initial burette reading (V₁)', unit: 'mL', decimals: 2 },
      { key: 'finalBuretteReading', label: 'Final burette reading (V₂ reading)', unit: 'mL', decimals: 2 },
      { key: 'titreVolume', label: 'Actual titre volume (Final − Initial)', unit: 'mL', decimals: 2 },
      { key: 'dissolvedOxygen', label: 'Calculated dissolved oxygen (DO)', unit: 'mg/L', decimals: 2 },
    ],
    hideRecordedValueKeys: ['titreVolume', 'dissolvedOxygen', 'thiosulphateVolume', 'volumeAdded'],
    fields: [
      {
        id: 'titreVolume',
        label: 'Actual Titre Volume of 0.02 N Na₂S₂O₃ Consumed (Final reading − Initial reading in mL)',
        placeholder: 'Enter titre volume (Final reading − Initial reading)',
        helperText: 'Titre volume = Final burette reading − Initial burette reading (V₁). When Initial reading = 0.00 mL, Titre volume equals the Final burette reading.',
        unit: 'mL',
        expectedFormulaName: 'winklerTitreVolume',
        tolerance: 0.2,
        toleranceType: 'absolute',
      },
      {
        id: 'dissolvedOxygen',
        label: 'Dissolved Oxygen Concentration (DO in mg/L)',
        placeholder: 'Calculate DO = 0.8 × Titre Volume',
        helperText: 'DO = (V₂ × 0.02 × 8 × 1000) / 200 = 0.8 × V₂, where V₂ is the actual titre volume in mL.',
        unit: 'mg/L',
        expectedFormulaName: 'dissolvedOxygenWinkler',
        tolerance: 0.2,
        toleranceType: 'absolute',
      },
    ],
  },

  // ── Viva Questions ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: "What is the primary role of MnSO₄ in Winkler's DO determination method?",
        options: [
          'Mn(II) hydroxide is oxidized by dissolved oxygen in alkaline medium to a hydrated Mn(IV) oxide/hydroxide precipitate, chemically fixing dissolved oxygen.',
          'It acts as a primary standard reducing agent.',
          'It changes colour from red to blue at the endpoint.',
          'It prevents all iron and chloride interference.',
        ],
        correctIndex: 0,
        explanation:
          'Under alkaline conditions, Mn(OH)₂ reacts with dissolved oxygen to form brown hydrated Mn(IV) oxide/hydroxide precipitate [MnO(OH)₂], chemically fixing dissolved oxygen for iodometric titration.',
      },
      {
        id: 'q2',
        question: 'Why is starch indicator added only near the endpoint of iodometric titration?',
        options: [
          'At high iodine concentration, the starch-iodine complex can release iodine slowly, causing endpoint errors.',
          'Starch decomposes immediately in acidic solution.',
          'Starch precipitates out of solution in water.',
          'Starch reacts directly with sodium thiosulphate.',
        ],
        correctIndex: 0,
        explanation:
          'Adding starch when iodine concentration is still high creates a sluggish starch–iodine complex that releases I₂ slowly near the endpoint. Adding it at the pale straw-yellow stage gives a sharp, accurate endpoint.',
      },
      {
        id: 'q3',
        question: 'Which statement best describes dissolved oxygen requirements for healthy freshwater aquatic life?',
        options: [
          'DO above approximately 5 mg/L generally supports many freshwater fish, although requirements vary by species and life stage.',
          'DO between 0.5 and 1.5 mg/L is ideal.',
          'DO above 20 mg/L is essential for all aquatic organisms.',
          'DO is not important for aquatic organisms.',
        ],
        correctIndex: 0,
        explanation:
          'Healthy freshwater habitats generally maintain DO levels above ~5 mg/L to sustain fish and aerobic aquatic organisms, though exact thresholds depend on species, temperature, and life stage.',
      },
    ],
  },
};
