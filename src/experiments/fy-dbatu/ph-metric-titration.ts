/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: pH-Metric Titration (Acid-Base Neutralization)
 *  F.Y. B.Tech — Engineering Chemistry Practical
 * ═══════════════════════════════════════════════════════════════════
 *
 *  HCl + NaOH → NaCl + H₂O
 *  Determines endpoint from the sharp inflection of the pH vs Volume curve.
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

export const phMetricTitration: ExperimentConfig = {
  id: 'ph-metric-titration',
  title: 'pH-Metric Titration (Acid-Base)',
  subtitle: 'HCl + NaOH → NaCl + H₂O',
  description:
    'Standardize a digital pH meter with standard buffers and determine the normality and strength of an HCl solution from the sharp potentiometric inflection point.',
  class: 'F.Y. B.Tech',
  subject: 'Chemistry',
  chapter: 'Engineering Chemistry Practical',
  difficulty: 'medium',
  themeColor: '#10b981',
  icon: '⚡',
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
        width: 116,
        height: 314,
        tubeWidth: 22,
        zeroMarkOffset: 14,
        label: '50 mL Burette',
      },
    },
    {
      id: 'naoh-titrant',
      component: 'ReagentBottle',
      label: '0.1 M NaOH Titrant',
      icon: '🧴',
      activeInSteps: ['fill-burette', 'titrate-naoh'],
      initialProps: { liquidColor: 'rgba(224, 242, 254, 0.7)', label: '0.1 M NaOH' },
    },
    {
      id: 'stirrer',
      component: 'MagneticStirrer',
      label: 'Magnetic Stirrer',
      icon: '🔄',
      activeInSteps: ['setup-beaker'],
      initialProps: { width: 128, height: 86, label: 'Magnetic Stirrer' },
    },
    {
      id: 'beaker',
      component: 'Beaker',
      label: '100 mL Reaction Beaker',
      icon: '🥛',
      activeInSteps: ['setup-beaker'],
      initialProps: { liquidLevel: 0, width: 104, height: 112 },
    },
    {
      id: 'ph-meter',
      component: 'PHMeter',
      label: 'Digital pH Meter',
      icon: '📟',
      activeInSteps: ['setup-beaker'],
      initialProps: { width: 155, height: 128 },
    },
    {
      id: 'glass-electrode',
      component: 'GlassElectrode',
      label: 'Combined Glass Electrode',
      icon: '🦯',
      activeInSteps: ['calibrate-4'],
      initialProps: { width: 48, height: 130, label: 'Glass Electrode' },
    },
    {
      id: 'buffer-4',
      component: 'ReagentBottle',
      label: 'pH 4.00 Buffer',
      icon: '🧴',
      activeInSteps: ['calibrate-4'],
      initialProps: { liquidColor: 'rgba(244, 63, 94, 0.65)', label: 'pH 4.0' },
    },
    {
      id: 'buffer-9',
      component: 'ReagentBottle',
      label: 'pH 9.20 Buffer',
      icon: '🧴',
      activeInSteps: ['calibrate-9'],
      initialProps: { liquidColor: 'rgba(59, 130, 246, 0.65)', label: 'pH 9.2' },
    },
    {
      id: 'hcl-sample',
      component: 'ReagentBottle',
      label: 'Unknown HCl Sample',
      icon: '🧪',
      activeInSteps: ['add-hcl'],
      initialProps: { liquidColor: 'rgba(56, 189, 248, 0.55)', label: 'HCl Sample' },
    },
    {
      id: 'wash-bottle',
      component: 'Dropper',
      label: 'Wash Bottle (Distilled H₂O)',
      icon: '💧',
      activeInSteps: ['calibrate-9', 'add-hcl'],
    },
  ],

  // ── Drop Zones ──
  dropZones: [
    {
      id: 'clamp-zone',
      label: 'Clamp Burette on Retort Stand',
      accepts: ['burette', 'naoh-titrant'],
      position: { x: 35.4, y: 37.0 },
      size: { width: 18, height: 48 },
      rejectMessage: 'Mount the 50 mL burette onto the retort stand clamp.',
      visibleWhen: { type: 'flag', key: 'burettePlaced', equals: false },
    },
    {
      id: 'burette-top-zone',
      label: 'Fill Burette with 0.1 M NaOH',
      accepts: ['naoh-titrant'],
      position: { x: 34.4, y: 13.0 },
      size: { width: 16, height: 14 },
      rejectMessage: 'Pour 0.1 M NaOH titrant into the top opening of the burette.',
      visibleWhen: {
        type: 'and',
        conditions: [
          { type: 'apparatusPlaced', apparatusId: 'burette' },
          { type: 'flag', key: 'buretteFilled', equals: false },
        ],
      },
    },
    {
      id: 'stirrer-zone',
      label: 'Place Magnetic Stirrer Plate',
      accepts: ['stirrer'],
      position: { x: 34.5, y: 79.5 },
      size: { width: 22, height: 20 },
      rejectMessage: 'Place the magnetic stirrer plate on the bench beneath the burette.',
      visibleWhen: { type: 'flag', key: 'stirrerPlaced', equals: false },
    },
    {
      id: 'stirrer-plate-zone',
      label: 'Place Beaker on Stirrer',
      accepts: ['beaker'],
      position: { x: 34.5, y: 66.5 },
      size: { width: 22, height: 28 },
      rejectMessage: 'Place the reaction beaker onto the magnetic stirrer plate beneath the burette.',
      visibleWhen: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'stirrerPlaced', equals: true },
          { type: 'flag', key: 'beakerPlaced', equals: false },
        ],
      },
    },
    {
      id: 'ph-meter-zone',
      label: 'Place Digital pH Meter Console',
      accepts: ['ph-meter'],
      position: { x: 67, y: 71 },
      size: { width: 24, height: 26 },
      rejectMessage: 'Place the digital pH meter console on the bench beside the titration assembly.',
      visibleWhen: { type: 'flag', key: 'phMeterPlaced', equals: false },
    },
    {
      id: 'beaker-zone',
      label: 'Into Reaction Beaker',
      accepts: ['hcl-sample', 'buffer-4', 'buffer-9', 'wash-bottle', 'glass-electrode', 'ph-meter'],
      position: { x: 34.5, y: 64 },
      size: { width: 22, height: 28 },
      rejectMessage: 'Add reagent or immerse electrode into the reaction beaker.',
      visibleWhen: { type: 'apparatusPlaced', apparatusId: 'beaker' },
    },
  ],

  // ── Bench ──
  bench: {
    backgroundElements: [
      {
        component: 'RetortStand',
        position: { x: 33, y: 51.5 },
        scale: 1.0,
        props: { width: 170, height: 370, label: 'Retort Stand', hideLowerClamp: true },
      },
    ],
  },

  // ── Steps ──
  steps: [
    {
      id: 'setup-stand',
      label: '1. Mount Burette',
      instruction:
        'Drag the 50 mL Calibrated Burette from the left toolbox onto the highlighted clamp zone on the Retort Stand.',
      requiredActions: ['place-burette'],
      type: 'lab',
    },
    {
      id: 'fill-burette',
      label: '2. Fill Burette with NaOH',
      instruction:
        'Drag the 0.1 M NaOH Titrant bottle to the highlighted top opening of the burette to fill it up to the 0.0 mL mark.',
      requiredActions: ['fill-burette'],
      type: 'lab',
    },
    {
      id: 'setup-beaker',
      label: '3. Setup Stirrer, Beaker & pH Meter',
      instruction:
        'Place the Magnetic Stirrer beneath the burette, place the 100 mL Reaction Beaker on the stirrer plate, and place the Digital pH Meter on the right side of the bench.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'stirrerPlaced', equals: true },
              { type: 'flag', key: 'beakerPlaced', equals: true },
              { type: 'flag', key: 'phMeterPlaced', equals: false },
            ],
          },
          instruction:
            '✓ Magnetic Stirrer and Reaction Beaker are in position! Now drag the Digital pH Meter onto the highlighted zone on the right side of the bench.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'stirrerPlaced', equals: true },
              { type: 'flag', key: 'beakerPlaced', equals: false },
              { type: 'flag', key: 'phMeterPlaced', equals: true },
            ],
          },
          instruction:
            '✓ Magnetic Stirrer and Digital pH Meter placed! Now drag the 100 mL Reaction Beaker onto the stirrer plate beneath the burette.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'stirrerPlaced', equals: true },
              { type: 'flag', key: 'beakerPlaced', equals: false },
              { type: 'flag', key: 'phMeterPlaced', equals: false },
            ],
          },
          instruction:
            '✓ Magnetic Stirrer placed! Next, drag the 100 mL Reaction Beaker onto the stirrer plate and the Digital pH Meter onto the right console zone.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'stirrerPlaced', equals: false },
              { type: 'flag', key: 'phMeterPlaced', equals: true },
            ],
          },
          instruction:
            '✓ Digital pH Meter placed! Next, drag the Magnetic Stirrer beneath the burette, then place the 100 mL Reaction Beaker onto it.',
        },
      ],
      requiredActions: ['place-stirrer', 'place-beaker', 'place-ph-meter'],
      type: 'lab',
    },
    {
      id: 'calibrate-4',
      label: '4. Calibrate pH 4 Buffer',
      instruction:
        'Drag the Combined Glass Electrode into the reaction beaker, then pour pH 4.00 Buffer into the beaker. Confirm that the Digital pH Meter reads 4.00.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'electrodeImmersed', equals: true },
              { type: 'flag', key: 'calibrated4', equals: false },
            ],
          },
          instruction:
            '✓ Combined Glass Electrode immersed in the beaker. Now drag pH 4.00 Buffer into the reaction beaker to standardize the acidic point (pH 4.00).',
        },
      ],
      requiredActions: ['immerse-electrode', 'cal-4'],
      type: 'lab',
    },
    {
      id: 'calibrate-9',
      label: '5. Calibrate pH 9.2 Buffer',
      instruction:
        'Drag the Wash Bottle (Distilled H₂O) onto the beaker to rinse away the pH 4.00 buffer first, then pour pH 9.20 Buffer into the beaker and verify the meter reads 9.20.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'electrodeRinsed', equals: true },
              { type: 'flag', key: 'calibrated9', equals: false },
            ],
          },
          instruction:
            '✓ Electrode rinsed with distilled water and pH 4.00 buffer cleared. Now drag pH 9.20 Buffer into the beaker to complete two-point calibration (pH 9.20).',
        },
      ],
      requiredActions: ['rinse-electrode', 'cal-9'],
      type: 'lab',
    },
    {
      id: 'add-hcl',
      label: '6. Add 20 mL HCl Sample',
      instruction:
        'Drag the Unknown HCl Sample bottle into the reaction beaker to add 20.0 mL of HCl. Check that the Digital pH Meter drops to pH 1.85.',
      requiredActions: ['add-hcl'],
      type: 'lab',
    },
    {
      id: 'titrate-naoh',
      label: '7. Titrate with 0.1 M NaOH',
      instruction:
        'Click Magnetic Stirrer at the bottom to start mixing, then open the burette tap (right wing or Tap button) to titrate 0.1 M NaOH slowly. Use +1 Drop (0.05 mL) near 18–20 mL to capture the sharp pH jump at 20.0 mL.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'titrationComplete', equals: true },
          instruction:
            '✓ Equivalence point reached at V = 20.0 mL NaOH (sharp pH inflection observed)! Close the burette stopcock and click Continue to proceed to calculations.',
        },
        {
          condition: { type: 'variable', key: 'naohVolume', op: '>=', value: 18.0 },
          instruction:
            '⚠️ Approaching equivalence point (pH rising sharply)! Switch to Slow Drop or click +1 Drop (0.05 mL) to capture the exact inflection at 20.0 mL.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'variable', key: 'naohVolume', op: '>', value: 0.1 },
              { type: 'flag', key: 'stirring', equals: false },
              { type: 'flag', key: 'swirling', equals: false },
            ],
          },
          instruction:
            '💡 Click Magnetic Stirrer (or Swirl Flask) at the bottom while titrating so the acid and base mix uniformly!',
        },
        {
          condition: { type: 'variable', key: 'naohVolume', op: '>', value: 0.1 },
          instruction:
            '💧 Titrating: Adding 0.1 M NaOH slowly while stirring. Watch the Digital pH Meter and volume indicator rise as HCl is neutralized.',
        },
      ],
      requiredActions: ['titrate-naoh'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: '8. Calculations & Viva',
      instruction:
        'Use N₁V₁ = N₂V₂ with V_HCl = 20.0 mL, V_NaOH = 20.0 mL, and N_NaOH = 0.1 N to calculate the normality and concentration strength (g/L) of HCl, then answer the Viva questions.',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: '9. Score Breakdown',
      instruction: 'Review your potentiometric titration precision and answers.',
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
      trigger: { type: 'drop', source: 'naoh-titrant', target: 'burette-top-zone' },
      conditions: [{ type: 'flag', key: 'burettePlaced', equals: true }],
      blockMessage: 'Clamp the burette on the retort stand before filling it.',
      effects: [
        { type: 'setFlag', key: 'buretteFilled', value: true },
        { type: 'setFlag', key: 'burette-filled', value: true },
        { type: 'setFlag', key: 'buretteEmpty', value: false },
        { type: 'setVariable', key: 'naohVolume', value: 0 },
        { type: 'setVariable', key: 'volumeAdded', value: 0 },
        { type: 'setVariable', key: 'stopcockOpen', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'liquidLevel', value: 1.0 },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.7)' },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'label', value: '0.1 M NaOH Burette' },
      ],
      completesAction: 'fill-burette',
      animation: { type: 'pour', durationMs: 2000, animatingFlag: 'isPouringNaOH', effectsAfterAnimation: true },
    },
    {
      id: 'inter-fill-burette-clamp',
      trigger: { type: 'drop', source: 'naoh-titrant', target: 'clamp-zone' },
      conditions: [{ type: 'flag', key: 'burettePlaced', equals: true }],
      blockMessage: 'Clamp the burette on the retort stand before filling it.',
      effects: [
        { type: 'setFlag', key: 'buretteFilled', value: true },
        { type: 'setFlag', key: 'burette-filled', value: true },
        { type: 'setFlag', key: 'buretteEmpty', value: false },
        { type: 'setVariable', key: 'naohVolume', value: 0 },
        { type: 'setVariable', key: 'volumeAdded', value: 0 },
        { type: 'setVariable', key: 'stopcockOpen', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'liquidLevel', value: 1.0 },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.7)' },
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'label', value: '0.1 M NaOH Burette' },
      ],
      completesAction: 'fill-burette',
      animation: { type: 'pour', durationMs: 2000, animatingFlag: 'isPouringNaOHClamp', effectsAfterAnimation: true },
    },
    {
      id: 'inter-place-stirrer',
      trigger: { type: 'drop', source: 'stirrer', target: 'stirrer-zone' },
      conditions: [{ type: 'flag', key: 'buretteFilled', equals: true }],
      blockMessage: 'Mount and fill the burette with 0.1 M NaOH first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'stirrer', zoneId: 'stirrer-zone' },
        { type: 'setFlag', key: 'stirrerPlaced', value: true },
        { type: 'setFlag', key: 'hasMagneticStirrer', value: true },
      ],
      completesAction: 'place-stirrer',
    },
    {
      id: 'inter-place-stirrer-alt',
      trigger: { type: 'drop', source: 'stirrer', target: 'stirrer-plate-zone' },
      conditions: [{ type: 'flag', key: 'buretteFilled', equals: true }],
      blockMessage: 'Mount and fill the burette with 0.1 M NaOH first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'stirrer', zoneId: 'stirrer-zone' },
        { type: 'setFlag', key: 'stirrerPlaced', value: true },
        { type: 'setFlag', key: 'hasMagneticStirrer', value: true },
      ],
      completesAction: 'place-stirrer',
    },
    {
      id: 'inter-place-beaker',
      trigger: { type: 'drop', source: 'beaker', target: 'stirrer-plate-zone' },
      conditions: [{ type: 'flag', key: 'stirrerPlaced', equals: true }],
      blockMessage: 'Place the Magnetic Stirrer beneath the burette first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'beaker', zoneId: 'stirrer-plate-zone' },
        { type: 'setFlag', key: 'beakerPlaced', value: true },
      ],
      completesAction: 'place-beaker',
    },
    {
      id: 'inter-place-ph-meter',
      trigger: { type: 'drop', source: 'ph-meter', target: 'ph-meter-zone' },
      conditions: [{ type: 'flag', key: 'buretteFilled', equals: true }],
      blockMessage: 'Mount and fill the burette with 0.1 M NaOH first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'ph-meter', zoneId: 'ph-meter-zone' },
        { type: 'setFlag', key: 'phMeterPlaced', value: true },
      ],
      completesAction: 'place-ph-meter',
    },
    {
      id: 'inter-place-meter-on-beaker',
      trigger: { type: 'drop', source: 'ph-meter', target: 'beaker-zone' },
      conditions: [{ type: 'flag', key: 'buretteFilled', equals: true }],
      blockMessage: 'Mount and fill the burette with 0.1 M NaOH first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'ph-meter', zoneId: 'ph-meter-zone' },
        { type: 'setFlag', key: 'phMeterPlaced', value: true },
      ],
      completesAction: 'place-ph-meter',
    },
    {
      id: 'inter-place-electrode',
      trigger: { type: 'drop', source: 'glass-electrode', target: 'beaker-zone' },
      conditions: [
        { type: 'flag', key: 'beakerPlaced', equals: true },
        { type: 'flag', key: 'phMeterPlaced', equals: true },
      ],
      blockMessage: 'Place the Magnetic Stirrer, Reaction Beaker, and Digital pH Meter first before immersing the electrode.',
      effects: [
        { type: 'setFlag', key: 'electrodeImmersed', value: true },
        { type: 'setFlag', key: 'hasGlassElectrode', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'hasGlassElectrode', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'electrodeImmersed', value: true },
      ],
      completesAction: 'immerse-electrode',
    },
    {
      id: 'inter-cal-4',
      trigger: { type: 'drop', source: 'buffer-4', target: 'beaker-zone' },
      conditions: [
        { type: 'flag', key: 'beakerPlaced', equals: true },
        { type: 'flag', key: 'phMeterPlaced', equals: true },
        { type: 'flag', key: 'electrodeImmersed', equals: true },
      ],
      blockMessage: 'Immerse the Combined Glass Electrode into the beaker first before adding pH 4.00 buffer.',
      effects: [
        { type: 'setFlag', key: 'calibrated4', value: true },
        { type: 'setVariable', key: 'phReading', value: 4.0 },
        { type: 'setVariable', key: 'pH', value: 4.0 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidLevel', value: 0.35 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidColor', value: 'rgba(244, 63, 94, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'label', value: 'pH 4.00 Buffer' },
      ],
      completesAction: 'cal-4',
      animation: { type: 'pour', durationMs: 1800, animatingFlag: 'isPouringCal4', effectsAfterAnimation: true },
    },
    {
      id: 'inter-rinse-electrode',
      trigger: { type: 'drop', source: 'wash-bottle', target: 'beaker-zone' },
      conditions: [
        { type: 'flag', key: 'calibrated4', equals: true },
        { type: 'flag', key: 'calibrated9', equals: false },
      ],
      blockMessage: 'Calibrate at pH 4.00 first before rinsing the electrode.',
      effects: [
        { type: 'setFlag', key: 'electrodeRinsed', value: true },
        { type: 'setVariable', key: 'phReading', value: 7.0 },
        { type: 'setVariable', key: 'pH', value: 7.0 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidLevel', value: 0.2 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.35)' },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'label', value: 'Beaker (Electrode Rinsed with H₂O)' },
      ],
      completesAction: 'rinse-electrode',
      animation: { type: 'drip', durationMs: 1200, animatingFlag: 'isRinsingElectrode', effectsAfterAnimation: true },
    },
    {
      id: 'inter-rinse-electrode-pre-hcl',
      trigger: { type: 'drop', source: 'wash-bottle', target: 'beaker-zone' },
      conditions: [
        { type: 'flag', key: 'calibrated9', equals: true },
        { type: 'flag', key: 'hclAdded', equals: false },
      ],
      blockMessage: 'Complete pH 9.20 buffer calibration first.',
      effects: [
        { type: 'setVariable', key: 'phReading', value: 7.0 },
        { type: 'setVariable', key: 'pH', value: 7.0 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidLevel', value: 0.2 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidColor', value: 'rgba(224, 242, 254, 0.35)' },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'label', value: 'Clean Beaker (Electrode Rinsed)' },
      ],
      animation: { type: 'drip', durationMs: 1200, animatingFlag: 'isRinsingPreHCl', effectsAfterAnimation: true },
    },
    {
      id: 'inter-cal-9',
      trigger: { type: 'drop', source: 'buffer-9', target: 'beaker-zone' },
      conditions: [
        { type: 'flag', key: 'calibrated4', equals: true },
        { type: 'flag', key: 'electrodeRinsed', equals: true },
      ],
      blockMessage: 'Rinse the glass electrode with Distilled Water first before adding pH 9.20 buffer.',
      effects: [
        { type: 'setFlag', key: 'calibrated9', value: true },
        { type: 'setVariable', key: 'phReading', value: 9.2 },
        { type: 'setVariable', key: 'pH', value: 9.2 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidLevel', value: 0.35 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidColor', value: 'rgba(59, 130, 246, 0.65)' },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'label', value: 'pH 9.20 Buffer' },
      ],
      completesAction: 'cal-9',
      animation: { type: 'pour', durationMs: 1800, animatingFlag: 'isPouringCal9', effectsAfterAnimation: true },
    },
    {
      id: 'inter-add-hcl',
      trigger: { type: 'drop', source: 'hcl-sample', target: 'beaker-zone' },
      conditions: [
        { type: 'flag', key: 'calibrated9', equals: true },
        { type: 'flag', key: 'electrodeImmersed', equals: true },
      ],
      blockMessage: 'Complete two-point pH calibration (4.00 and 9.20) with the glass electrode immersed first.',
      effects: [
        { type: 'setFlag', key: 'hclAdded', value: true },
        { type: 'setVariable', key: 'phReading', value: 1.85 },
        { type: 'setVariable', key: 'pH', value: 1.85 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidLevel', value: 0.45 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidColor', value: 'rgba(56, 189, 248, 0.55)' },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'label', value: '20 mL Unknown HCl (pH 1.85)' },
      ],
      completesAction: 'add-hcl',
      animation: { type: 'pour', durationMs: 2000, animatingFlag: 'isPouringHCl', effectsAfterAnimation: true },
    },
    {
      id: 'inter-stirrer-on',
      trigger: { type: 'click', elementId: 'magnetic-stirrer' },
      conditions: [
        { type: 'flag', key: 'stirrerPlaced', equals: true },
        { type: 'flag', key: 'stirring', equals: false },
      ],
      blockMessage: 'Place the Magnetic Stirrer beneath the burette first.',
      effects: [{ type: 'setFlag', key: 'stirring', value: true }],
    },
    {
      id: 'inter-stirrer-off',
      trigger: { type: 'click', elementId: 'magnetic-stirrer' },
      conditions: [
        { type: 'flag', key: 'stirrerPlaced', equals: true },
        { type: 'flag', key: 'stirring', equals: true },
      ],
      effects: [{ type: 'setFlag', key: 'stirring', value: false }],
    },
    {
      id: 'inter-titrate-ph',
      trigger: { type: 'drop', source: 'burette', target: 'beaker-zone' },
      conditions: [
        { type: 'flag', key: 'hclAdded', equals: true },
        { type: 'variable', key: 'naohVolume', op: '>=', value: 20.0 },
      ],
      blockMessage: 'Open the burette stopcock (or use +1 Drop) to titrate 0.1 M NaOH until the equivalence jump around V = 20.0 mL.',
      guard: {
        condition: { type: 'flag', key: 'titrationComplete', equals: true },
        message: 'Titration is already complete and the equivalence point has been reached.',
      },
      effects: [
        { type: 'setFlag', key: 'titrationComplete', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidLevel', value: 0.70 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidColor', value: 'rgba(56, 189, 248, 0.35)' },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'label', value: 'Titrated HCl + NaOH (Equivalence Reached)' },
      ],
      completesAction: 'titrate-naoh',
      animation: { type: 'titrate', durationMs: 2400, animatingFlag: 'isTitrating' },
    },
  ],

  // ── Continuous Dynamics Updates ──
  continuousUpdates: [
    {
      condition: { type: 'flag', key: 'hclAdded', equals: true },
      customFn: 'phTitrationCurve',
    },
  ],

  // ── Chemistry Model ──
  chemistry: {
    reaction: 'HCl + NaOH → NaCl + H₂O',
    constants: {
      naohMolarity: 0.1,
      hclVolume: 20.0,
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
      name: 'pH Meter Calibration',
      maxPoints: 25,
      evaluator: { type: 'booleanCheck', flag: 'calibrated9', truePoints: 25 },
    },
    {
      name: 'Inflection Endpoint Detection',
      maxPoints: 25,
      evaluator: { type: 'booleanCheck', flag: 'titrationComplete', truePoints: 25 },
    },
    {
      name: 'Normality & Strength Calculation',
      maxPoints: 30,
      evaluator: {
        type: 'calculationCorrect',
        fieldId: 'hclNormality',
        correctPoints: 30,
        incorrectPoints: 0,
      },
    },
  ],

  // ── Validation ──
  validation: [
    {
      id: 'fill-before-clamp',
      trigger: 'drop:naoh-titrant→burette-top-zone',
      condition: { type: 'flag', key: 'burettePlaced', equals: false },
      message: 'Clamp the 50 mL burette onto the retort stand first before filling it with NaOH.',
      blocking: true,
    },
    {
      id: 'fill-clamp-before-mount',
      trigger: 'drop:naoh-titrant→clamp-zone',
      condition: { type: 'flag', key: 'burettePlaced', equals: false },
      message: 'Clamp the 50 mL burette onto the retort stand first before filling it with NaOH.',
      blocking: true,
    },
    {
      id: 'duplicate-fill-burette',
      trigger: 'drop:naoh-titrant→burette-top-zone',
      condition: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'buretteFilled', equals: true },
          { type: 'flag', key: 'buretteEmpty', equals: false },
        ],
      },
      message: 'The burette is already filled to the 0.0 mL mark with 0.1 M NaOH.',
      blocking: true,
    },
    {
      id: 'stirrer-before-burette',
      trigger: 'drop:stirrer→stirrer-zone',
      condition: { type: 'flag', key: 'buretteFilled', equals: false },
      message: 'Mount the burette and fill it with 0.1 M NaOH (Steps 1–2) before setting up the bench.',
      blocking: true,
    },
    {
      id: 'stirrer-plate-before-burette',
      trigger: 'drop:stirrer→stirrer-plate-zone',
      condition: { type: 'flag', key: 'buretteFilled', equals: false },
      message: 'Mount the burette and fill it with 0.1 M NaOH (Steps 1–2) before setting up the bench.',
      blocking: true,
    },
    {
      id: 'beaker-before-stirrer',
      trigger: 'drop:beaker→stirrer-plate-zone',
      condition: { type: 'flag', key: 'stirrerPlaced', equals: false },
      message: 'Place the Magnetic Stirrer beneath the burette first before placing the 100 mL Reaction Beaker on it.',
      blocking: true,
    },
    {
      id: 'ph-meter-before-burette',
      trigger: 'drop:ph-meter→ph-meter-zone',
      condition: { type: 'flag', key: 'buretteFilled', equals: false },
      message: 'Mount the burette and fill it with 0.1 M NaOH (Steps 1–2) before placing the Digital pH Meter.',
      blocking: true,
    },
    {
      id: 'ph-meter-beaker-before-burette',
      trigger: 'drop:ph-meter→beaker-zone',
      condition: { type: 'flag', key: 'buretteFilled', equals: false },
      message: 'Mount the burette and fill it with 0.1 M NaOH (Steps 1–2) before placing the Digital pH Meter.',
      blocking: true,
    },
    {
      id: 'electrode-before-setup',
      trigger: 'drop:glass-electrode→beaker-zone',
      condition: {
        type: 'not',
        condition: {
          type: 'and',
          conditions: [
            { type: 'flag', key: 'beakerPlaced', equals: true },
            { type: 'flag', key: 'phMeterPlaced', equals: true },
          ],
        },
      },
      message: 'Place the Magnetic Stirrer, Reaction Beaker, and Digital pH Meter first (Step 3) before immersing the Glass Electrode.',
      blocking: true,
    },
    {
      id: 'duplicate-electrode',
      trigger: 'drop:glass-electrode→beaker-zone',
      condition: { type: 'flag', key: 'electrodeImmersed', equals: true },
      message: 'The Combined Glass Electrode is already immersed in the beaker.',
      blocking: true,
    },
    {
      id: 'buffer4-before-electrode',
      trigger: 'drop:buffer-4→beaker-zone',
      condition: {
        type: 'not',
        condition: {
          type: 'and',
          conditions: [
            { type: 'flag', key: 'phMeterPlaced', equals: true },
            { type: 'flag', key: 'electrodeImmersed', equals: true },
          ],
        },
      },
      message: 'Place the Digital pH Meter and immerse the Combined Glass Electrode into the beaker first before adding pH 4.00 Buffer.',
      blocking: true,
    },
    {
      id: 'duplicate-cal4',
      trigger: 'drop:buffer-4→beaker-zone',
      condition: { type: 'flag', key: 'calibrated4', equals: true },
      message: 'pH 4.00 calibration is already complete. Rinse the electrode with Distilled Water and proceed to pH 9.20 calibration.',
      blocking: true,
    },
    {
      id: 'rinse-before-cal4',
      trigger: 'drop:wash-bottle→beaker-zone',
      condition: { type: 'flag', key: 'calibrated4', equals: false },
      message: 'First immerse the electrode and calibrate with pH 4.00 Buffer before rinsing.',
      blocking: true,
    },
    {
      id: 'buffer9-before-cal4',
      trigger: 'drop:buffer-9→beaker-zone',
      condition: { type: 'flag', key: 'calibrated4', equals: false },
      message: 'Complete pH 4.00 buffer calibration first (Step 4).',
      blocking: true,
    },
    {
      id: 'buffer9-before-rinse',
      trigger: 'drop:buffer-9→beaker-zone',
      condition: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'calibrated4', equals: true },
          { type: 'flag', key: 'electrodeRinsed', equals: false },
        ],
      },
      message: 'Rinse the glass electrode with the Wash Bottle (Distilled H₂O) first to avoid buffer cross-contamination.',
      blocking: true,
    },
    {
      id: 'duplicate-cal9',
      trigger: 'drop:buffer-9→beaker-zone',
      condition: { type: 'flag', key: 'calibrated9', equals: true },
      message: 'Two-point calibration (pH 4.00 & pH 9.20) is already complete. Add the 20 mL Unknown HCl Sample next.',
      blocking: true,
    },
    {
      id: 'hcl-before-cal9',
      trigger: 'drop:hcl-sample→beaker-zone',
      condition: {
        type: 'not',
        condition: {
          type: 'and',
          conditions: [
            { type: 'flag', key: 'calibrated9', equals: true },
            { type: 'flag', key: 'electrodeImmersed', equals: true },
          ],
        },
      },
      message: 'Complete both pH 4.00 and pH 9.20 buffer calibrations before adding the 20 mL HCl sample.',
      blocking: true,
    },
    {
      id: 'duplicate-hcl',
      trigger: 'drop:hcl-sample→beaker-zone',
      condition: { type: 'flag', key: 'hclAdded', equals: true },
      message: '20.0 mL Unknown HCl sample is already in the beaker (pH 1.85). Begin titrating with 0.1 M NaOH.',
      blocking: true,
    },
  ],

  // ── Initial State ──
  initialVariables: {
    pH: 7.0,
    phReading: 7.0,
    naohVolume: 0,
    volumeAdded: 0,
    hclVolume: 20,
    analyteVolume: 20,
    naohMolarity: 0.1,
    titrantMolarity: 0.1,
    analyteMolarity: 0.1,
    hclNormality: 0,
    hclStrength: 0,
    stopcockOpen: 0,
    maxFlowRate: 1.0,
  },
  initialFlags: {
    burettePlaced: false,
    buretteFilled: false,
    buretteEmpty: false,
    stirrerPlaced: false,
    beakerPlaced: false,
    phMeterPlaced: false,
    electrodeImmersed: false,
    hasGlassElectrode: false,
    electrodeRinsed: false,
    calibrated4: false,
    calibrated9: false,
    hclAdded: false,
    stirring: false,
    swirling: false,
    titrationComplete: false,
  },

  // ── Calculation ──
  calculation: {
    title: 'pH-Metric Titration Calculation',
    instruction: 'N₁V₁ = N₂V₂ → N_HCl = (V_NaOH × N_NaOH) / V_HCl | Strength = N × 36.46 g/L',
    fields: [
      {
        id: 'hclVolume',
        label: 'Volume of Unknown HCl Pipetted (V₁ in mL)',
        unit: 'mL',
        expectedValue: 20.0,
        tolerance: 0.1,
      },
      {
        id: 'naohVolume',
        label: 'Equivalence Volume from Inflection (V₂ in mL)',
        unit: 'mL',
        expectedValue: 20.0,
        tolerance: 0.2,
      },
      {
        id: 'hclNormality',
        label: 'Calculated Normality of HCl (N)',
        unit: 'N',
        expectedValue: 0.1,
        tolerance: 0.01,
      },
      {
        id: 'hclStrength',
        label: 'Strength of HCl (g/L)',
        unit: 'g/L',
        expectedValue: 3.646,
        tolerance: 0.1,
      },
    ],
  },

  // ── Viva Questions ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: 'Why does the glass electrode produce a potential proportional to pH?',
        options: [
          'An ion-exchange equilibrium develops across the thin hydrated glass membrane between internal and external H⁺ ions, governed by the Nernst equation.',
          'Electrons pass directly through the glass membrane.',
          'The glass dissolves in acid.',
          'Hydrogen gas is generated inside the bulb.',
        ],
        correctIndex: 0,
        explanation:
          'A hydrated gel layer on the glass membrane exchanges sodium ions for H⁺ ions. The resulting phase boundary potential follows Nernst behavior: E = E° - 0.0591 pH at 25°C.',
      },
      {
        id: 'q2',
        question: 'Why is potentiometric/pH-metric titration preferred over indicator titration for turbid or colored solutions?',
        options: [
          'It relies on electrochemical potential measurement rather than human optical perception of color changes.',
          'It requires no standardization.',
          'It works without electricity.',
          'It is faster than regular titration.',
        ],
        correctIndex: 0,
        explanation:
          'In colored, turbid, or opaque solutions, visual indicator transitions cannot be seen clearly. Potentiometric electrodes measure voltage changes accurately regardless of optical clarity.',
      },
    ],
  },
};
