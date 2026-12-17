import type { ExperimentConfig } from '../../engine/experimentConfig';

export const acidValueOil: ExperimentConfig = {
  id: 'acid-value-oil',
  title: 'Acid Value of Vegetable Oil',
  subtitle: 'RCOOH + KOH → RCOOK + H₂O',
  description:
    'Determine the acid value and percentage of free fatty acids (FFA) in a commercial vegetable oil sample by direct alkali titration with standard 0.1 N KOH solution using phenolphthalein indicator.',
  class: 'F.Y. B.Tech',
  subject: 'Chemistry',
  chapter: 'Engineering Chemistry Practical',
  difficulty: 'medium',
  themeColor: '#eab308',
  icon: '🫒',
  estimatedMinutes: 20,

  // ── Apparatus ──
  apparatus: [
    {
      id: 'burette',
      component: 'Burette',
      label: '50 mL Calibrated Burette',
      icon: '🧪',
      activeInSteps: ['setup-stand'],
      initialProps: { liquidLevel: 0, width: 90, height: 260, label: '50 mL Burette' },
    },
    {
      id: 'koh-titrant',
      component: 'ReagentBottle',
      label: '0.1 N Standard KOH Titrant',
      icon: '🧴',
      activeInSteps: ['fill-burette', 'titrate-koh'],
      initialProps: { liquidColor: 'rgba(235, 243, 252, 0.42)', label: '0.1 N KOH' },
    },
    {
      id: 'conical-flask',
      component: 'ConicalFlask',
      label: '250 mL Conical Flask',
      icon: '⚗️',
      activeInSteps: ['place-flask'],
      initialProps: { liquidLevel: 0, width: 120, height: 140 },
    },
    {
      id: 'oil-sample',
      component: 'ReagentBottle',
      label: '5.0 g Vegetable Oil Sample',
      icon: '🫒',
      activeInSteps: ['weigh-oil'],
      initialProps: { liquidColor: 'rgba(234, 179, 8, 0.78)', label: 'Oil Sample' },
    },
    {
      id: 'neutral-alcohol',
      component: 'ReagentBottle',
      label: 'Neutral Ethanol (50 mL)',
      icon: '🧴',
      activeInSteps: ['add-alcohol'],
      initialProps: { liquidColor: 'rgba(241, 245, 249, 0.36)', label: 'Neutral EtOH' },
    },
    {
      id: 'water-bath',
      component: 'WaterBath',
      label: 'Water Bath (Warm Reflux)',
      icon: '♨️',
      activeInSteps: ['warm-and-cool'],
      initialProps: { width: 130, height: 90, tempLabel: '25°C', label: 'Water Bath' },
    },
    {
      id: 'phenolphthalein',
      component: 'Dropper',
      label: 'Phenolphthalein Indicator',
      icon: '🧪',
      activeInSteps: ['titrate-koh'],
      initialProps: { liquidColor: 'rgba(248, 250, 252, 0.30)', label: 'Phenol' },
    },
  ],

  // ── Drop Zones ──
  dropZones: [
    {
      id: 'clamp-zone',
      label: 'Clamp Burette on Retort Stand',
      accepts: ['burette'],
      position: { x: 51, y: 29 },
      size: { width: 20, height: 42 },
      rejectMessage: 'Mount the 50 mL burette onto the retort stand clamp.',
      visibleWhen: { type: 'flag', key: 'burettePlaced', equals: false },
    },
    {
      id: 'burette-top-zone',
      label: 'Fill Burette with 0.1 N KOH',
      accepts: ['koh-titrant'],
      position: { x: 51, y: 10 },
      size: { width: 14, height: 12 },
      rejectMessage: 'Pour 0.1 N KOH titrant into the top opening of the burette.',
      visibleWhen: {
        type: 'and',
        conditions: [
          { type: 'apparatusPlaced', apparatusId: 'burette' },
          { type: 'flag', key: 'buretteFilled', equals: false },
        ],
      },
    },
    {
      id: 'bench-flask-zone',
      label: 'Place Flask on Stand Base',
      accepts: ['conical-flask'],
      position: { x: 50, y: 62 },
      size: { width: 24, height: 28 },
      rejectMessage: 'Place the conical flask squarely on the retort stand base beneath the burette tip.',
      visibleWhen: { type: 'flag', key: 'flaskPlaced', equals: false },
    },
    {
      id: 'flask-mouth-zone',
      label: 'Into Conical Flask',
      accepts: ['oil-sample', 'neutral-alcohol', 'phenolphthalein', 'burette'],
      position: { x: 50, y: 55 },
      size: { width: 20, height: 24 },
      rejectMessage: 'Add weighed oil sample, neutral ethanol, or phenolphthalein into the conical flask.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'conical-flask' },
    },
    {
      id: 'water-bath-zone',
      label: 'Place Water Bath on Left Bench',
      accepts: ['water-bath'],
      position: { x: 18, y: 67 },
      size: { width: 24, height: 24 },
      rejectMessage: 'Place the constant-temperature Water Bath on the left side of the bench.',
      visibleWhen: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'alcoholAdded', equals: true },
          { type: 'flag', key: 'waterBathPlaced', equals: false },
        ],
      },
    },
  ],

  // ── Bench ──
  bench: {
    backgroundElements: [
      {
        component: 'RetortStand',
        position: { x: 50, y: 47 },
        scale: 1.05,
        props: { label: 'Retort Stand', hideLowerClamp: true },
      },
      {
        component: 'DigitalBalance',
        position: { x: 82, y: 67 },
        scale: 0.90,
        props: { label: 'Analytical Balance', massGrams: 0.00 },
      },
    ],
  },

  // ── Steps ──
  steps: [
    {
      id: 'setup-stand',
      label: '1. Mount Burette',
      instruction: 'Drag the 50 mL Burette from the toolbox and clamp it onto the retort stand.',
      requiredActions: ['place-burette'],
      type: 'lab',
    },
    {
      id: 'fill-burette',
      label: '2. Fill Burette with 0.1 N KOH',
      instruction: 'Drag the 0.1 N Standard KOH bottle to the top of the burette to fill it up to the 0.00 mL mark.',
      requiredActions: ['fill-burette'],
      type: 'lab',
    },
    {
      id: 'place-flask',
      label: '3. Place Flask',
      instruction: 'Place the clean 250 mL conical flask on the retort stand base directly beneath the burette tip.',
      requiredActions: ['place-flask'],
      type: 'lab',
    },
    {
      id: 'weigh-oil',
      label: '4. Add 5.0 g Oil Sample',
      instruction: 'Transfer the weighed 5.00 g vegetable oil sample into the clean conical flask.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'oilWeighed', equals: true },
          instruction: '✓ 5.00 g vegetable oil sample added (~5.4 mL). Proceed to dissolve it in 50 mL Neutral Ethanol.',
        },
      ],
      requiredActions: ['add-oil'],
      type: 'lab',
    },
    {
      id: 'add-alcohol',
      label: '5. Add 50 mL Neutral Alcohol',
      instruction: 'Pour 50 mL pre-neutralized ethyl alcohol (neutral ethanol) into the conical flask to extract free fatty acids.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'alcoholAdded', equals: true },
          instruction: '✓ 50 mL neutral ethanol added! Next, warm gently on the water bath to solubilize all fatty acids.',
        },
      ],
      requiredActions: ['add-alcohol'],
      type: 'lab',
    },
    {
      id: 'warm-and-cool',
      label: '6. Warm on Water Bath & Cool',
      instruction: 'Drag the Water Bath onto the left bench, then click it (or click "Warm (60 °C) & Cool") to dissolve all free fatty acids before cooling to room temperature and clicking Continue.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'sampleWarmed', equals: true },
          instruction: '✓ Oil–ethanol mixture warmed to 60 °C and cooled to 25 °C cleanly! Click Continue to add indicator and titrate.',
        },
        {
          condition: { type: 'flag', key: 'waterBathPlaced', equals: true },
          instruction: '✓ Water Bath placed! Click the Water Bath (or click "Warm (60 °C) & Cool") to dissolve the free fatty acids and cool.',
        },
      ],
      requiredActions: ['place-water-bath', 'warm-sample'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'titrate-koh',
      label: '7. Titrate with 0.1 N KOH',
      instruction: 'Add 2–3 drops phenolphthalein into the cooled oil–ethanol flask. Enable "Shake / Swirling", then open the burette cork (or click +1 Drop near V = 3.5 mL) until a faint permanent pink persists for 15–30 s. Close the stopcock and click Continue.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'endpointPink', equals: true },
          instruction: '✓ Endpoint reached! Faint permanent pink persists (V ≈ 3.5 mL KOH). Close the burette stopcock manually, record V, and click Continue.',
        },
        {
          condition: { type: 'flag', key: 'indicatorAdded', equals: true },
          instruction: '✓ Phenolphthalein added! Enable "Shake / Swirling", then open the burette cork slowly with 0.1 N KOH until faint permanent pink persists near V ≈ 3.5 mL.',
        },
      ],
      requiredActions: ['add-indicator', 'titrate-koh'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: '8. Calculations & Viva',
      instruction: 'Calculate the Acid Value (mg KOH/g) and % Free Fatty Acids (as Oleic Acid) from your recorded burette volume.',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: '9. Score Breakdown',
      instruction: 'Review your laboratory precision, calculations, and Viva evaluation.',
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
      trigger: { type: 'drop', source: 'koh-titrant', target: 'burette-top-zone' },
      conditions: [{ type: 'flag', key: 'burettePlaced', equals: true }],
      blockMessage: 'Clamp the burette on the retort stand before filling it with KOH.',
      effects: [
        { type: 'setFlag', key: 'buretteFilled', value: true },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'liquidLevel', value: 1.0 },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'liquidColor', value: 'rgba(235, 243, 252, 0.42)' },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'label', value: '0.1 N KOH Burette' },
      ],
      completesAction: 'fill-burette',
      animation: { type: 'pour', durationMs: 2000, animatingFlag: 'isPouring' },
    },
    {
      id: 'inter-place-flask',
      trigger: { type: 'drop', source: 'conical-flask', target: 'bench-flask-zone' },
      effects: [
        { type: 'placeApparatus', apparatusId: 'conical-flask', zoneId: 'bench-flask-zone' },
        { type: 'setFlag', key: 'flaskPlaced', value: true },
      ],
      completesAction: 'place-flask',
    },
    {
      id: 'inter-add-oil',
      trigger: { type: 'drop', source: 'oil-sample', target: 'flask-mouth-zone' },
      conditions: [{ type: 'flag', key: 'flaskPlaced', equals: true }],
      blockMessage: 'Place the 250 mL conical flask on the stand base first.',
      guard: {
        condition: { type: 'flag', key: 'oilWeighed', equals: true },
        message: '5.00 g vegetable oil sample has already been added to the flask.',
      },
      effects: [
        { type: 'setFlag', key: 'oilAdded', value: true },
        { type: 'setFlag', key: 'oilWeighed', value: true },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidLevel', value: 0.05 },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'rgba(234, 179, 8, 0.82)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: '5.00 g Vegetable Oil (~5.4 mL)' },
      ],
      completesAction: 'add-oil',
      animation: { type: 'pour', durationMs: 1800, animatingFlag: 'isPouring' },
    },
    {
      id: 'inter-add-alcohol',
      trigger: { type: 'drop', source: 'neutral-alcohol', target: 'flask-mouth-zone' },
      conditions: [{ type: 'flag', key: 'oilWeighed', equals: true }],
      blockMessage: 'Transfer the 5.00 g vegetable oil sample into the flask first.',
      guard: {
        condition: { type: 'flag', key: 'alcoholAdded', equals: true },
        message: '50 mL neutral ethanol has already been added.',
      },
      effects: [
        { type: 'setFlag', key: 'alcoholAdded', value: true },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidLevel', value: 0.277 },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'rgba(250, 204, 21, 0.56)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: 'Oil + 50 mL Neutral Ethanol' },
      ],
      completesAction: 'add-alcohol',
      animation: { type: 'pour', durationMs: 2000, animatingFlag: 'isPouring' },
    },
    {
      id: 'inter-place-water-bath',
      trigger: { type: 'drop', source: 'water-bath', target: 'water-bath-zone' },
      conditions: [{ type: 'flag', key: 'alcoholAdded', equals: true }],
      blockMessage: 'Add 5.00 g oil and 50 mL neutral ethanol before setting up the Water Bath.',
      guard: {
        condition: { type: 'flag', key: 'waterBathPlaced', equals: true },
        message: 'Water Bath is already placed on the bench.',
      },
      effects: [
        { type: 'placeApparatus', apparatusId: 'water-bath', zoneId: 'water-bath-zone' },
        { type: 'setFlag', key: 'waterBathPlaced', value: true },
        { type: 'setApparatusProp', apparatusId: 'water-bath', prop: 'tempLabel', value: '25°C' },
      ],
      completesAction: 'place-water-bath',
    },
    {
      id: 'act-warm-sample',
      trigger: { type: 'click', elementId: 'warm-sample' },
      conditions: [{ type: 'flag', key: 'waterBathPlaced', equals: true }],
      blockMessage: 'Place the Water Bath onto the left bench first before warming the sample.',
      guard: {
        condition: { type: 'flag', key: 'sampleWarmed', equals: true },
        message: 'The oil–ethanol mixture has already been warmed on the water bath and cooled to 25 °C.',
      },
      effects: [
        { type: 'setFlag', key: 'sampleWarmed', value: true },
        { type: 'setApparatusProp', apparatusId: 'water-bath', prop: 'tempLabel', value: '25°C' },
        { type: 'setApparatusProp', apparatusId: 'water-bath', prop: 'label', value: 'Warmed 60°C → 25°C' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: 'Homogeneous Oil–Ethanol (Cooled 25 °C)' },
      ],
      completesAction: 'warm-sample',
    },
    {
      id: 'inter-add-indicator',
      trigger: { type: 'drop', source: 'phenolphthalein', target: 'flask-mouth-zone' },
      conditions: [
        { type: 'flag', key: 'alcoholAdded', equals: true },
        { type: 'flag', key: 'sampleWarmed', equals: true },
      ],
      blockMessage: 'Dissolve oil in neutral ethanol and warm & cool on the water bath (Step 6) before adding phenolphthalein.',
      guard: {
        condition: { type: 'flag', key: 'indicatorAdded', equals: true },
        message: 'Phenolphthalein indicator has already been added.',
      },
      effects: [
        { type: 'setFlag', key: 'indicatorAdded', value: true },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidLevel', value: 0.278 },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'rgba(250, 204, 21, 0.56)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: 'Oil–Ethanol + Phenolphthalein' },
      ],
      completesAction: 'add-indicator',
      animation: { type: 'drip', durationMs: 2000, animatingFlag: 'isAddingIndicator' },
    },
    {
      id: 'inter-titrate-koh',
      trigger: { type: 'drop', source: 'burette', target: 'flask-mouth-zone' },
      conditions: [
        { type: 'flag', key: 'indicatorAdded', equals: true },
        { type: 'variable', key: 'kohVolume', op: '>=', value: 3.5 },
      ],
      blockMessage: 'Add phenolphthalein and titrate slowly with 0.1 N KOH until faint permanent pink persists (V ≈ 3.5 mL).',
      guard: {
        condition: { type: 'flag', key: 'endpointPink', equals: true },
        message: 'Titration endpoint has already been reached (faint permanent pink).',
      },
      effects: [
        { type: 'setFlag', key: 'endpointPink', value: true },
        { type: 'setFlag', key: 'titrationDone', value: true },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidLevel', value: 0.295 },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'liquidColor', value: 'rgba(244, 114, 182, 0.70)' },
        { type: 'setApparatusProp', apparatusId: 'conical-flask', prop: 'label', value: 'Faint Pink Endpoint (V ≈ 3.5 mL KOH)' },
      ],
      completesAction: 'titrate-koh',
      animation: { type: 'titrate', durationMs: 2200, animatingFlag: 'isTitrating' },
    },
  ],

  // ── Chemistry Model ──
  chemistry: {
    reaction: 'RCOOH + KOH → RCOOK + H₂O',
    reactionType: 'Acid–Base Neutralization (Free Fatty Acids)',
    constants: {
      molecularWeightKOH: 56.1,
      oilWeight: 5.0,
      kohNormality: 0.1,
      blankVolume: 0.0,
    },
    formulas: {
      acidValueOfOil: {
        label: 'Acid Value of Oil Sample',
        displayFormula: 'Acid Value = ((V - V₀) × N × 56.1) / W',
        computeFn: 'acidValueOfOil',
        inputs: ['kohVolume', 'blankVolume', 'kohNormality', 'oilWeight'],
        unit: 'mg KOH/g',
      },
      freeFattyAcidOfOil: {
        label: 'Percentage Free Fatty Acids (% FFA as Oleic Acid)',
        displayFormula: '% FFA = ((V - V₀) × N × 28.2) / W',
        computeFn: 'freeFattyAcidOfOil',
        inputs: ['kohVolume', 'blankVolume', 'kohNormality', 'oilWeight'],
        unit: '%',
      },
    },
    colorModel: 'oilAcidValue',
    colorModelArgs: {
      default: 'transparent',
    },
  },

  // ── Scoring ──
  scoring: [
    {
      name: 'Burette Setup & Filling',
      maxPoints: 15,
      evaluator: { type: 'booleanCheck', flag: 'buretteFilled', truePoints: 15 },
    },
    {
      name: 'Sample & Neutral Alcohol Prep',
      maxPoints: 15,
      evaluator: { type: 'booleanCheck', flag: 'indicatorAdded', truePoints: 15 },
    },
    {
      name: 'Water Bath Dissolution',
      maxPoints: 10,
      evaluator: { type: 'booleanCheck', flag: 'sampleWarmed', truePoints: 10 },
    },
    {
      name: 'Titration Endpoint Accuracy',
      maxPoints: 20,
      evaluator: { type: 'booleanCheck', flag: 'endpointPink', truePoints: 20 },
    },
    {
      name: 'KOH Titre Volume (V)',
      maxPoints: 5,
      evaluator: {
        type: 'calculationCorrect',
        fieldId: 'kohVolume',
        correctPoints: 5,
        incorrectPoints: 0,
      },
    },
    {
      name: 'Acid Value Calculation',
      maxPoints: 15,
      evaluator: {
        type: 'calculationCorrect',
        fieldId: 'acidValue',
        correctPoints: 15,
        incorrectPoints: 0,
      },
    },
    {
      name: '% FFA Calculation',
      maxPoints: 5,
      evaluator: {
        type: 'calculationCorrect',
        fieldId: 'freeFattyAcid',
        correctPoints: 5,
        incorrectPoints: 0,
      },
    },
    {
      name: 'Viva Voce (Conceptual Quiz)',
      maxPoints: 15,
      evaluator: { type: 'vivaQuiz' },
    },
  ],

  // ── Validation ──
  validation: [
    {
      id: 'fill-before-clamp',
      trigger: 'drop:koh-titrant→burette-top-zone',
      condition: { type: 'flag', key: 'burettePlaced', equals: false },
      message: 'Clamp the burette on the retort stand before filling it with KOH.',
      blocking: true,
    },
  ],

  // ── Initial State ──
  initialVariables: {
    oilWeight: 5.0,
    kohNormality: 0.1,
    kohVolume: 0,
    volumeAdded: 0,
    acidValue: 0,
    freeFattyAcid: 0,
    stopcockOpen: 0,
    maxFlowRate: 0.25,
  },
  initialFlags: {
    burettePlaced: false,
    buretteFilled: false,
    flaskPlaced: false,
    oilAdded: false,
    oilWeighed: false,
    alcoholAdded: false,
    waterBathPlaced: false,
    sampleWarmed: false,
    indicatorAdded: false,
    endpointPink: false,
    titrationDone: false,
  },

  // ── Calculation ──
  calculation: {
    title: 'Acid Value & Free Fatty Acids Calculation',
    instruction: 'Use your burette reading (V), KOH normality (N = 0.1 N), and oil mass (W = 5.0 g) to compute the Acid Value and % FFA.',
    hideRecordedValueKeys: ['kohVolume', 'volumeAdded'],
    recordedValues: [
      { key: 'oilWeight', label: 'Mass of Vegetable Oil Sample (W)', unit: 'g', decimals: 2 },
      { key: 'kohNormality', label: 'Normality of Standard KOH (N)', unit: 'N', decimals: 2 },
      { key: 'kohVolume', label: 'Volume of 0.1 N KOH Consumed (V)', unit: 'mL', decimals: 2 },
      { label: 'Neutralized Ethanol Blank (V₀)', value: '0.00 (Pre-neutralized)', unit: 'mL' },
    ],
    formulas: [
      {
        label: '1. Acid Value (mg KOH / g oil)',
        symbol: 'Acid Value',
        numerator: '(V - V₀) × N × 56.1',
        denominator: 'W',
        unit: 'mg KOH/g',
        notes: 'where V = sample KOH titre (mL), V₀ = blank titre (0.00 mL because 95% ethanol is pre-neutralized with KOH to phenolphthalein faint pink before adding oil), N = 0.1 N, W = 5.0 g oil, 56.1 = equivalent weight of KOH (mg/meq).',
      },
      {
        label: '2. Percentage Free Fatty Acids (% FFA as Oleic Acid)',
        symbol: '% FFA',
        numerator: '(V - V₀) × N × 28.2',
        denominator: 'W',
        unit: '%',
        notes: 'Equivalent weight of oleic acid (M = 282.46 g/mol) with pre-neutralized ethanol (V₀ = 0.00 mL) gives ((V - V₀) × N × 28.2) / W (% FFA ≈ Acid Value / 1.99).',
      },
    ],
    fields: [
      {
        id: 'kohVolume',
        label: 'Burette Reading of 0.1 N KOH (V in mL)',
        placeholder: 'Enter titre volume V (3.3–3.7 mL)',
        helperText: 'Volume of 0.1 N KOH needed for persistent faint pink endpoint.',
        unit: 'mL',
        expectedValue: 3.5,
        tolerance: 0.2,
        toleranceType: 'absolute',
        minAccepted: 3.3,
        maxAccepted: 3.7,
        expectedRangeLabel: '3.3–3.7 mL',
      },
      {
        id: 'acidValue',
        label: 'Calculated Acid Value (mg KOH / g oil)',
        placeholder: 'Compute ((V - 0) × 0.1 × 56.1) / 5.0',
        helperText: 'Acid Value = ((V - V₀) × 0.1 × 56.1) / 5.0 = V × 1.122 mg KOH/g (V₀ = 0.00 mL for pre-neutralized ethanol)',
        helperExample: 'Example: if V = 3.5 mL and V₀ = 0.00 mL, Acid Value = ((3.5 - 0) × 0.1 × 56.1) / 5.0 = 3.927 mg KOH/g.',
        unit: 'mg KOH/g',
        expectedFormulaName: 'acidValueOfOil',
        expectedValue: 3.927,
        tolerance: 0.05,
        toleranceType: 'absolute',
        minAccepted: 3.70,
        maxAccepted: 4.15,
        expectedRangeLabel: '3.70–4.15 mg KOH/g',
      },
      {
        id: 'freeFattyAcid',
        label: '% Free Fatty Acids (% FFA as Oleic Acid)',
        placeholder: 'Compute ((V - 0) × 0.1 × 28.2) / 5.0',
        helperText: '% FFA = ((V - V₀) × 0.1 × 28.2) / 5.0 = V × 0.564 % (V₀ = 0.00 mL)',
        helperExample: 'Example: if V = 3.5 mL and V₀ = 0.00 mL, % FFA = ((3.5 - 0) × 0.1 × 28.2) / 5.0 = 1.974 %.',
        unit: '%',
        expectedFormulaName: 'freeFattyAcidOfOil',
        expectedValue: 1.974,
        tolerance: 0.05,
        toleranceType: 'absolute',
        minAccepted: 1.85,
        maxAccepted: 2.10,
        expectedRangeLabel: '1.85–2.10%',
      },
    ],
  },

  conclusion:
    'The Acid Value of the vegetable oil sample (5.00 g in 50 mL pre-neutralized 95% ethanol, blank V₀ = 0.00 mL) was determined using ((V - V₀) × N × 56.1) / W with standard 0.1 N KOH as ~3.93 mg KOH/g (3.927 mg KOH/g, corresponding to ~1.97% free fatty acids expressed as oleic acid). Fresh refined edible oils typically exhibit Acid Value < 1 mg KOH/g, whereas this sample shows moderate hydrolytic free fatty acid formation.',

  // ── Viva Questions ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: 'What is the definition of Acid Value of an oil or fat?',
        options: [
          'Milligrams of KOH required to neutralize free fatty acids in 1.0 g of oil/fat.',
          'Grams of iodine absorbed by 100 g of oil.',
          'Milligrams of KOH required to saponify 1.0 g of fat.',
          'Volume of alkali required to neutralize volatile fatty acids.',
        ],
        correctIndex: 0,
        explanation:
          'Acid value is defined as the number of milligrams of potassium hydroxide (KOH) required to neutralize the free fatty acids present in 1 gram of oil or fat.',
      },
      {
        id: 'q2',
        question: 'Why is neutral alcohol added to the oil sample before titration?',
        options: [
          'To dissolve the oil and free fatty acids in a non-interfering, neutral solvent medium.',
          'To increase the saponification rate of triglycerides.',
          'To bleach the natural yellow color of vegetable oil.',
          'To act as an internal chemical indicator.',
        ],
        correctIndex: 0,
        explanation:
          'Oils are insoluble in pure water. Neutral ethanol dissolves the oil and extracts the free fatty acids for clean, rapid neutralization with KOH without altering pH or contributing blank acidity.',
      },
      {
        id: 'q3',
        question: 'What is the indicator used in the acid value determination and what is the endpoint color?',
        options: [
          'Phenolphthalein indicator; Faint permanent pink (persisting for 15–30 seconds).',
          'Methyl Orange; Red to golden yellow.',
          'Starch indicator; Deep blue to colorless.',
          'Eriochrome Black T; Wine red to steel blue.',
        ],
        correctIndex: 0,
        explanation:
          'Phenolphthalein is used as the indicator. Below pH 8.2 it remains colorless in the golden oil–alcohol mixture, and at the endpoint trace excess KOH produces a faint permanent rose-pink.',
      },
      {
        id: 'q4',
        question: 'What does a high acid value in commercial edible vegetable oil indicate?',
        options: [
          'High rancidity and extensive hydrolytic deterioration into free fatty acids during storage.',
          'High purity and premium quality of the fresh oil.',
          'Low degree of unsaturation and high stability.',
          'High vitamin E content.',
        ],
        correctIndex: 0,
        explanation:
          'A high acid value indicates that the oil has undergone significant hydrolytic breakdown of triglycerides by moisture and lipases into free fatty acids, indicating rancidity and poor freshness.',
      },
    ],
  },
};
