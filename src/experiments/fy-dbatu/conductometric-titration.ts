/**
 * ═══════════════════════════════════════════════════════════════════
 *  Experiment Config: Conductometric Titration of Strong Acid & Strong Base
 *  F.Y. B.Tech — Engineering Chemistry Practical
 * ═══════════════════════════════════════════════════════════════════
 *
 *  H⁺ + Cl⁻ + Na⁺ + OH⁻ → H₂O + Na⁺ + Cl⁻
 *  V-shaped conductance curve: high-mobility H⁺ replaced by slower Na⁺
 *  up to equivalence (V_eq = 10.0 mL, G_min ≈ 2.11 mS/cm), followed by
 *  steep post-equivalence rise due to excess mobile OH⁻ ions.
 * ═══════════════════════════════════════════════════════════════════
 */

import type { ExperimentConfig } from '../../engine/experimentConfig';

export const conductometricTitration: ExperimentConfig = {
  id: 'conductometric-titration',
  title: 'Conductometric Titration (HCl vs NaOH)',
  subtitle: 'H⁺ + Cl⁻ + Na⁺ + OH⁻ → H₂O + Na⁺ + Cl⁻',
  description:
    'Monitor electrical conductance changes during neutralization of a strong acid with a strong base to construct a conductometric V-curve and determine the equivalence point.',
  class: 'F.Y. B.Tech',
  subject: 'Chemistry',
  chapter: 'Engineering Chemistry Practical',
  difficulty: 'medium',
  themeColor: '#3b82f6',
  icon: '📉',
  estimatedMinutes: 22,
  underDevelopment: false,
  adminOnly: false,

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
      label: '0.1 N NaOH Titrant',
      icon: '🧴',
      activeInSteps: ['fill-burette', 'titrate-naoh'],
      initialProps: { liquidColor: 'rgba(224, 242, 254, 0.7)', label: '0.1 N NaOH' },
    },
    {
      id: 'stirrer',
      component: 'MagneticStirrer',
      label: 'Magnetic Stirrer',
      icon: '🔄',
      activeInSteps: ['setup-vessel'],
      initialProps: { width: 134, height: 82, label: 'Magnetic Stirrer' },
    },
    {
      id: 'water-bath',
      component: 'WaterBath',
      label: '25°C Water Bath',
      icon: '♨️',
      activeInSteps: ['setup-vessel'],
      initialProps: { width: 122, height: 68, label: '25°C Water Bath', tempLabel: '25°C' },
    },
    {
      id: 'beaker',
      component: 'Beaker',
      label: '100 mL Conductivity Vessel',
      icon: '🥛',
      activeInSteps: ['setup-vessel'],
      initialProps: { liquidLevel: 0, width: 92, height: 102, label: 'Conductivity Vessel' },
    },
    {
      id: 'conductivity-bridge',
      component: 'ConductivityBridge',
      label: 'Digital Conductometer',
      icon: '⚡',
      activeInSteps: ['setup-vessel'],
      initialProps: { width: 174, height: 142, label: 'Digital Conductometer' },
    },
    {
      id: 'conductivity-cell',
      component: 'ConductivityCell',
      label: 'Platinum Conductivity Cell',
      icon: '🔌',
      activeInSteps: ['setup-vessel'],
      initialProps: { width: 48, height: 130, label: 'Pt Cell (K=1.0)' },
    },
    {
      id: 'hcl-sample',
      component: 'ReagentBottle',
      label: '10 mL Unknown HCl',
      icon: '🧪',
      activeInSteps: ['add-acid-water'],
      initialProps: { liquidColor: 'rgba(56, 189, 248, 0.55)', label: '10 mL HCl' },
    },
    {
      id: 'cond-water',
      component: 'ReagentBottle',
      label: 'Conductivity Water (40 mL)',
      icon: '💧',
      activeInSteps: ['add-acid-water'],
      initialProps: { liquidColor: 'rgba(186, 230, 253, 0.45)', label: '40 mL Pure H₂O' },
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
      label: 'Fill Burette with 0.1 N NaOH',
      accepts: ['naoh-titrant'],
      position: { x: 34.4, y: 13.0 },
      size: { width: 16, height: 14 },
      rejectMessage: 'Pour 0.1 N NaOH titrant into the top opening of the burette.',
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
      position: { x: 34.5, y: 83.0 },
      size: { width: 22, height: 17 },
      rejectMessage: 'Place the Magnetic Stirrer beneath the burette first.',
      visibleWhen: { type: 'flag', key: 'stirrerPlaced', equals: false },
    },
    {
      id: 'bath-zone',
      label: 'Place 25°C Water Bath on Stirrer',
      accepts: ['water-bath'],
      position: { x: 34.5, y: 71.0 },
      size: { width: 21, height: 16 },
      rejectMessage: 'Place the 25°C Water Bath onto the magnetic stirrer plate.',
      visibleWhen: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'stirrerPlaced', equals: true },
          { type: 'flag', key: 'bathPlaced', equals: false },
        ],
      },
    },
    {
      id: 'stirrer-plate-zone',
      label: 'Place Conductivity Vessel in Water Bath',
      accepts: ['beaker'],
      position: { x: 34.5, y: 65.0 },
      size: { width: 19, height: 23 },
      rejectMessage: 'Place the 100 mL Conductivity Vessel inside the 25°C Water Bath beneath the burette.',
      visibleWhen: {
        type: 'and',
        conditions: [
          { type: 'flag', key: 'bathPlaced', equals: true },
          { type: 'flag', key: 'vesselPlaced', equals: false },
        ],
      },
    },
    {
      id: 'bridge-zone',
      label: 'Place Digital Conductometer Console',
      accepts: ['conductivity-bridge'],
      position: { x: 68.5, y: 72.5 },
      size: { width: 26, height: 27 },
      rejectMessage: 'Place the Digital Conductometer console on the right side of the bench.',
      visibleWhen: { type: 'flag', key: 'bridgePlaced', equals: false },
    },
    {
      id: 'beaker-zone',
      label: 'Into Conductivity Vessel',
      accepts: ['conductivity-cell', 'hcl-sample', 'cond-water', 'conductivity-bridge'],
      position: { x: 34.5, y: 64.0 },
      size: { width: 21, height: 26 },
      rejectMessage: 'Immerse the Conductivity Cell or add HCl / Conductivity Water into the vessel.',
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
        'Drag the 0.1 N NaOH Titrant bottle to the top of the burette to fill it up to the 0.0 mL mark.',
      requiredActions: ['fill-burette'],
      type: 'lab',
    },
    {
      id: 'setup-vessel',
      label: '3. Setup Bath, Vessel & Conductometer',
      instruction:
        'Place the Magnetic Stirrer, 25°C Water Bath, 100 mL Conductivity Vessel, and Digital Conductometer on the bench, then immerse the Platinum Conductivity Cell inside the vessel.',
      dynamicInstructions: [
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'stirrerPlaced', equals: false },
              { type: 'flag', key: 'bridgePlaced', equals: false },
            ],
          },
          instruction:
            'Drag the Magnetic Stirrer onto the bench beneath the burette, and place the Digital Conductometer on the right console area.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'stirrerPlaced', equals: true },
              { type: 'flag', key: 'bathPlaced', equals: false },
            ],
          },
          instruction:
            '✓ Magnetic Stirrer placed! Next, place the 25°C Water Bath on the stirrer plate for constant-temperature equilibration.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'bathPlaced', equals: true },
              { type: 'flag', key: 'vesselPlaced', equals: false },
            ],
          },
          instruction:
            '✓ 25°C Water Bath placed! Place the 100 mL Conductivity Vessel inside the water bath beneath the burette tip.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'vesselPlaced', equals: true },
              { type: 'flag', key: 'bridgePlaced', equals: false },
            ],
          },
          instruction:
            '✓ Conductivity Vessel equilibrated! Place the Digital Conductometer on the right side of the bench next.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'vesselPlaced', equals: true },
              { type: 'flag', key: 'bridgePlaced', equals: true },
              { type: 'flag', key: 'cellImmersed', equals: false },
            ],
          },
          instruction:
            '✓ Conductometer & Vessel ready! Drag the Platinum Conductivity Cell into the 100 mL Conductivity Vessel.',
        },
      ],
      requiredActions: ['place-stirrer', 'place-bath', 'place-vessel', 'place-bridge', 'immerse-cell'],
      type: 'lab',
    },
    {
      id: 'add-acid-water',
      label: '4. Add HCl & Conductivity Water',
      instruction:
        'Pour 10 mL of Unknown HCl into the Conductivity Vessel, followed by 40 mL of Conductivity Water so the Platinum Cell electrodes are completely submerged.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'hclAdded', equals: false },
          instruction:
            'Drag the 10 mL Unknown HCl bottle onto the Conductivity Vessel to add the acid analyte.',
        },
        {
          condition: {
            type: 'and',
            conditions: [
              { type: 'flag', key: 'hclAdded', equals: true },
              { type: 'flag', key: 'condWaterAdded', equals: false },
            ],
          },
          instruction:
            '✓ 10 mL HCl added! Now drag Conductivity Water (40 mL) onto the vessel to dilute and submerge the Platinum Cell completely.',
        },
      ],
      requiredActions: ['add-hcl', 'add-cond-water'],
      type: 'lab',
    },
    {
      id: 'initial-conductance',
      label: '5. Record Initial Conductance',
      instruction:
        'Turn ON the Magnetic Stirrer at the bottom, verify the stabilized 25°C conductance (~8.52 mS/cm), and click "Record Initial Conductance (0.0 mL)".',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'initialCondRecorded', equals: true },
          instruction:
            '✓ Initial conductance (0.0 mL → 8.52 mS/cm) recorded! Click "Next Step" to begin incremental 0.1 N NaOH additions.',
        },
        {
          condition: { type: 'flag', key: 'stirring', equals: false },
          instruction:
            'Click Magnetic Stirrer at the bottom to mix thoroughly at 25°C, then click "Record Initial Conductance (0.0 mL)" above.',
        },
        {
          condition: { type: 'flag', key: 'stirring', equals: true },
          instruction:
            '✓ Solution stirring uniformly! Click "Record Initial Conductance (0.0 mL)" in the top Conductometer panel.',
        },
      ],
      requiredActions: ['record-initial-cond'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'titrate-naoh',
      label: '6. Add NaOH & Record V-Curve',
      instruction:
        'Add 0.1 N NaOH incrementally (+1.0 mL / +0.5 mL buttons or burette stopcock) while stirring. Observe conductance fall to a minimum at 10.0 mL, then continue up to 16–20 mL to capture the rising post-equivalence arm.',
      dynamicInstructions: [
        {
          condition: { type: 'flag', key: 'vCurveDone', equals: true },
          instruction:
            '✓ Conductometric V-curve captured across both falling (H⁺) and rising (OH⁻) branches! Close the stopcock and click "Next Step" to view Calculations & Graph.',
        },
        {
          condition: { type: 'variable', key: 'naohVolume', op: '>=', value: 10.0 },
          instruction:
            '📈 Equivalence minimum passed near 10.0 mL! Conductance is now rising steeply due to excess OH⁻ ions — continue adding NaOH past 16.0 mL to complete the V-curve.',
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
            '💡 Keep the Magnetic Stirrer ON while adding 0.1 N NaOH so conductance stabilizes instantaneously after each addition.',
        },
        {
          condition: { type: 'variable', key: 'naohVolume', op: '>', value: 0.1 },
          instruction:
            '📉 Neutralizing H⁺ with NaOH: Conductance drops steadily as fast H⁺ ions are replaced by slower Na⁺ ions. Continue adding NaOH toward 10.0 mL and beyond.',
        },
      ],
      requiredActions: ['titrate-alkali'],
      advanceMode: 'button',
      type: 'lab',
    },
    {
      id: 'calculation',
      label: '7. Calculations & V-Curve Graph',
      instruction:
        'Inspect your recorded conductance table and V-curve intersection minimum, then calculate the normality and strength (g/L) of the unknown HCl solution.',
      requiredActions: ['calculation-submitted'],
      advanceMode: 'button',
      type: 'calculation',
    },
    {
      id: 'results',
      label: '8. Results & Viva Voce',
      instruction: 'Review your conductometric titration graph, rubric breakdown, and conceptual answers.',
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
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'label', value: '0.1 N NaOH Burette' },
      ],
      completesAction: 'fill-burette',
      animation: { type: 'pour', durationMs: 1800, animatingFlag: 'isPouringNaOH', effectsAfterAnimation: true },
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
        { type: 'setApparatusProp', apparatusId: 'burette', prop: 'label', value: '0.1 N NaOH Burette' },
      ],
      completesAction: 'fill-burette',
      animation: { type: 'pour', durationMs: 1800, animatingFlag: 'isPouringNaOHClamp', effectsAfterAnimation: true },
    },
    {
      id: 'inter-place-stirrer',
      trigger: { type: 'drop', source: 'stirrer', target: 'stirrer-zone' },
      conditions: [{ type: 'flag', key: 'buretteFilled', equals: true }],
      blockMessage: 'Mount and fill the burette with 0.1 N NaOH first (Steps 1–2).',
      effects: [
        { type: 'placeApparatus', apparatusId: 'stirrer', zoneId: 'stirrer-zone' },
        { type: 'setFlag', key: 'stirrerPlaced', value: true },
        { type: 'setFlag', key: 'hasMagneticStirrer', value: true },
      ],
      completesAction: 'place-stirrer',
    },
    {
      id: 'inter-place-bath',
      trigger: { type: 'drop', source: 'water-bath', target: 'bath-zone' },
      conditions: [{ type: 'flag', key: 'stirrerPlaced', equals: true }],
      blockMessage: 'Place the Magnetic Stirrer beneath the burette first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'water-bath', zoneId: 'bath-zone' },
        { type: 'setFlag', key: 'bathPlaced', value: true },
      ],
      completesAction: 'place-bath',
    },
    {
      id: 'inter-place-vessel',
      trigger: { type: 'drop', source: 'beaker', target: 'stirrer-plate-zone' },
      conditions: [{ type: 'flag', key: 'bathPlaced', equals: true }],
      blockMessage: 'Place the 25°C Water Bath onto the Magnetic Stirrer first.',
      effects: [
        { type: 'placeApparatus', apparatusId: 'beaker', zoneId: 'stirrer-plate-zone' },
        { type: 'setFlag', key: 'vesselPlaced', value: true },
      ],
      completesAction: 'place-vessel',
    },
    {
      id: 'inter-place-bridge',
      trigger: { type: 'drop', source: 'conductivity-bridge', target: 'bridge-zone' },
      conditions: [{ type: 'flag', key: 'buretteFilled', equals: true }],
      blockMessage: 'Mount and fill the burette with 0.1 N NaOH first (Steps 1–2).',
      effects: [
        { type: 'placeApparatus', apparatusId: 'conductivity-bridge', zoneId: 'bridge-zone' },
        { type: 'setFlag', key: 'bridgePlaced', value: true },
      ],
      completesAction: 'place-bridge',
    },
    {
      id: 'inter-place-bridge-alt',
      trigger: { type: 'drop', source: 'conductivity-bridge', target: 'beaker-zone' },
      conditions: [{ type: 'flag', key: 'buretteFilled', equals: true }],
      blockMessage: 'Mount and fill the burette with 0.1 N NaOH first (Steps 1–2).',
      effects: [
        { type: 'placeApparatus', apparatusId: 'conductivity-bridge', zoneId: 'bridge-zone' },
        { type: 'setFlag', key: 'bridgePlaced', value: true },
      ],
      completesAction: 'place-bridge',
    },
    {
      id: 'inter-immerse-cell',
      trigger: { type: 'drop', source: 'conductivity-cell', target: 'beaker-zone' },
      conditions: [
        { type: 'flag', key: 'vesselPlaced', equals: true },
        { type: 'flag', key: 'bridgePlaced', equals: true },
      ],
      blockMessage: 'Place the Conductivity Vessel in the 25°C Water Bath and the Digital Conductometer on the bench first.',
      effects: [
        { type: 'setFlag', key: 'cellImmersed', value: true },
        { type: 'setFlag', key: 'hasConductivityCell', value: true },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'hasConductivityCell', value: true },
      ],
      completesAction: 'immerse-cell',
    },
    {
      id: 'inter-add-hcl',
      trigger: { type: 'drop', source: 'hcl-sample', target: 'beaker-zone' },
      conditions: [{ type: 'flag', key: 'cellImmersed', equals: true }],
      blockMessage: 'Immerse the Platinum Conductivity Cell inside the vessel before adding HCl.',
      effects: [
        { type: 'setFlag', key: 'hclAdded', value: true },
        { type: 'setFlag', key: 'acidAdded', value: true },
        { type: 'setVariable', key: 'waterVolume', value: 0 },
        { type: 'setVariable', key: 'conductance', value: 42.61 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidLevel', value: 0.22 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidColor', value: 'rgba(56, 189, 248, 0.55)' },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'label', value: '10 mL HCl (Add 40 mL H₂O)' },
      ],
      completesAction: 'add-hcl',
      animation: { type: 'pour', durationMs: 1600, animatingFlag: 'isPouringHCl', effectsAfterAnimation: true },
    },
    {
      id: 'inter-add-cond-water',
      trigger: { type: 'drop', source: 'cond-water', target: 'beaker-zone' },
      conditions: [{ type: 'flag', key: 'hclAdded', equals: true }],
      blockMessage: 'Add 10 mL of Unknown HCl into the Conductivity Vessel first.',
      effects: [
        { type: 'setFlag', key: 'condWaterAdded', value: true },
        { type: 'setVariable', key: 'waterVolume', value: 40 },
        { type: 'setVariable', key: 'conductance', value: 8.52 },
        { type: 'setVariable', key: 'minConductance', value: 8.52 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidLevel', value: 0.45 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidColor', value: 'rgba(186, 230, 253, 0.48)' },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'label', value: '10 mL HCl + 40 mL H₂O (25°C)' },
        {
          type: 'setApparatusProp',
          apparatusId: 'conductivity-bridge',
          prop: 'variables',
          value: { conductance: 8.52 },
        },
      ],
      completesAction: 'add-cond-water',
      animation: { type: 'pour', durationMs: 1600, animatingFlag: 'isPouringWater', effectsAfterAnimation: true },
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
      id: 'inter-record-initial-cond',
      trigger: { type: 'click', elementId: 'record-cond-reading' },
      conditions: [
        { type: 'flag', key: 'condWaterAdded', equals: true },
        { type: 'flag', key: 'cellImmersed', equals: true },
        { type: 'flag', key: 'initialCondRecorded', equals: false },
      ],
      blockMessage: 'Add 10 mL HCl and 40 mL Conductivity Water with the Platinum Cell immersed first.',
      effects: [
        { type: 'setFlag', key: 'initialCondRecorded', value: true },
        { type: 'setFlag', key: 'stirring', value: true },
      ],
      completesAction: 'record-initial-cond',
    },
    {
      id: 'inter-record-cond-point',
      trigger: { type: 'click', elementId: 'record-cond-reading' },
      conditions: [{ type: 'flag', key: 'initialCondRecorded', equals: true }],
      effects: [],
    },
    {
      id: 'inter-titrate-cond',
      trigger: { type: 'drop', source: 'burette', target: 'beaker-zone' },
      conditions: [
        { type: 'flag', key: 'condWaterAdded', equals: true },
        { type: 'flag', key: 'initialCondRecorded', equals: true },
        { type: 'variable', key: 'naohVolume', op: '>=', value: 16.0 },
      ],
      blockMessage:
        'Add 0.1 N NaOH beyond the equivalence minimum (at least 16.0 mL) so both arms of the V-curve are recorded.',
      guard: {
        condition: { type: 'flag', key: 'vCurveDone', equals: true },
        message: 'Conductometric V-curve is already recorded across both branches.',
      },
      effects: [
        { type: 'setFlag', key: 'vCurveDone', value: true },
        { type: 'setVariable', key: 'stopcockOpen', value: 0 },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'liquidColor', value: 'rgba(186, 230, 253, 0.42)' },
        { type: 'setApparatusProp', apparatusId: 'beaker', prop: 'label', value: 'V-Curve Complete (V_eq = 10.0 mL)' },
      ],
      completesAction: 'titrate-alkali',
      animation: { type: 'titrate', durationMs: 1200, animatingFlag: 'isTitrating' },
    },
  ],

  // ── Continuous Dynamics Updates ──
  continuousUpdates: [
    {
      condition: { type: 'flag', key: 'condWaterAdded', equals: true },
      customFn: 'conductometricCurve',
    },
  ],

  // ── Chemistry Model ──
  chemistry: {
    reaction: 'H⁺ + Cl⁻ + Na⁺ + OH⁻ → H₂O + Na⁺ + Cl⁻',
    reactionType: 'Conductometric Strong Acid – Strong Base Neutralization',
    constants: {
      naohNormality: 0.1,
      hclVolume: 10.0,
      waterVolume: 40.0,
    },
    colorModel: 'custom',
    colorModelArgs: {
      default: 'transparent',
    },
  },

  // ── Scoring (100 Points Total) ──
  scoring: [
    {
      name: 'Burette Setup & NaOH Filling',
      maxPoints: 15,
      evaluator: { type: 'booleanCheck', flag: 'buretteFilled', truePoints: 15 },
    },
    {
      name: '25°C Equilibration, Cell & Sample Prep',
      maxPoints: 20,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Bath & Vessel Setup', points: 6, action: 'place-vessel' },
          { label: 'Platinum Cell Immersed', points: 6, action: 'immerse-cell' },
          { label: 'HCl + Conductivity Water Added', points: 8, action: 'add-cond-water' },
        ],
      },
    },
    {
      name: 'Conductometric V-Curve Detection',
      maxPoints: 30,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Initial Conductance Recorded', points: 8, action: 'record-initial-cond' },
          { label: 'V-Curve Both Arms Captured', points: 22, action: 'titrate-alkali' },
        ],
      },
    },
    {
      name: 'Equivalence Volume & HCl Concentration',
      maxPoints: 25,
      evaluator: {
        type: 'multiCheck',
        checks: [
          { label: 'Equivalence Volume V₂', points: 7, calcFieldId: 'naohVolume', expectedValue: 10.0, tolerance: 0.25 },
          { label: 'Normality of HCl (N₁)', points: 10, calcFieldId: 'hclNormality', expectedValue: 0.1, tolerance: 0.01 },
          { label: 'Strength of HCl (g/L)', points: 8, calcFieldId: 'hclStrength', expectedValue: 3.646, tolerance: 0.12 },
        ],
      },
    },
    {
      name: 'Viva Voce Assessment',
      maxPoints: 10,
      evaluator: { type: 'vivaQuiz', pointsPerQuestion: 5 },
    },
  ],

  // ── Validation ──
  validation: [
    {
      id: 'fill-before-clamp',
      trigger: 'drop:naoh-titrant→burette-top-zone',
      condition: { type: 'flag', key: 'burettePlaced', equals: false },
      message: 'Clamp the 50 mL burette onto the retort stand before filling it with NaOH.',
      blocking: true,
    },
    {
      id: 'fill-clamp-before-mount',
      trigger: 'drop:naoh-titrant→clamp-zone',
      condition: { type: 'flag', key: 'burettePlaced', equals: false },
      message: 'Clamp the 50 mL burette onto the retort stand before filling it with NaOH.',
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
      message: 'The burette is already filled to the 0.0 mL mark with 0.1 N NaOH.',
      blocking: true,
    },
    {
      id: 'stirrer-before-burette',
      trigger: 'drop:stirrer→stirrer-zone',
      condition: { type: 'flag', key: 'buretteFilled', equals: false },
      message: 'Mount and fill the burette with 0.1 N NaOH (Steps 1–2) first.',
      blocking: true,
    },
    {
      id: 'bath-before-stirrer',
      trigger: 'drop:water-bath→bath-zone',
      condition: { type: 'flag', key: 'stirrerPlaced', equals: false },
      message: 'Place the Magnetic Stirrer beneath the burette before mounting the 25°C Water Bath.',
      blocking: true,
    },
    {
      id: 'vessel-before-bath',
      trigger: 'drop:beaker→stirrer-plate-zone',
      condition: { type: 'flag', key: 'bathPlaced', equals: false },
      message: 'Place the 25°C Water Bath on the stirrer plate first.',
      blocking: true,
    },
    {
      id: 'bridge-before-burette',
      trigger: 'drop:conductivity-bridge→bridge-zone',
      condition: { type: 'flag', key: 'buretteFilled', equals: false },
      message: 'Mount and fill the burette with 0.1 N NaOH (Steps 1–2) first.',
      blocking: true,
    },
    {
      id: 'cell-before-vessel-bridge',
      trigger: 'drop:conductivity-cell→beaker-zone',
      condition: {
        type: 'not',
        condition: {
          type: 'and',
          conditions: [
            { type: 'flag', key: 'vesselPlaced', equals: true },
            { type: 'flag', key: 'bridgePlaced', equals: true },
          ],
        },
      },
      message: 'Place both the Conductivity Vessel and Digital Conductometer first before immersing the Platinum Cell.',
      blocking: true,
    },
    {
      id: 'duplicate-cell',
      trigger: 'drop:conductivity-cell→beaker-zone',
      condition: { type: 'flag', key: 'cellImmersed', equals: true },
      message: 'The Platinum Conductivity Cell is already immersed in the vessel.',
      blocking: true,
    },
    {
      id: 'hcl-before-cell',
      trigger: 'drop:hcl-sample→beaker-zone',
      condition: { type: 'flag', key: 'cellImmersed', equals: false },
      message: 'Immerse the Platinum Conductivity Cell into the vessel first (Step 3).',
      blocking: true,
    },
    {
      id: 'duplicate-hcl',
      trigger: 'drop:hcl-sample→beaker-zone',
      condition: { type: 'flag', key: 'hclAdded', equals: true },
      message: '10 mL of Unknown HCl is already added. Add 40 mL Conductivity Water next.',
      blocking: true,
    },
    {
      id: 'water-before-hcl',
      trigger: 'drop:cond-water→beaker-zone',
      condition: { type: 'flag', key: 'hclAdded', equals: false },
      message: 'Add the 10 mL Unknown HCl sample into the Conductivity Vessel first.',
      blocking: true,
    },
    {
      id: 'duplicate-cond-water',
      trigger: 'drop:cond-water→beaker-zone',
      condition: { type: 'flag', key: 'condWaterAdded', equals: true },
      message: '40 mL Conductivity Water has already been added.',
      blocking: true,
    },
  ],

  // ── Initial State ──
  initialVariables: {
    conductance: 0,
    minConductance: 0,
    naohVolume: 0,
    volumeAdded: 0,
    hclVolume: 10,
    analyteVolume: 10,
    waterVolume: 0,
    naohNormality: 0.1,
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
    bathPlaced: false,
    vesselPlaced: false,
    bridgePlaced: false,
    cellImmersed: false,
    hasConductivityCell: false,
    hclAdded: false,
    acidAdded: false,
    condWaterAdded: false,
    initialCondRecorded: false,
    stirring: false,
    swirling: false,
    vCurveDone: false,
  },

  // ── Calculation ──
  calculation: {
    title: 'Conductometric Titration Calculation',
    sectionTitle: 'Equivalence Point, Normality & Strength of Unknown HCl',
    recordedValuesTitle: 'Recorded Conductometric Data',
    instruction:
      'Use the equivalence volume (V₂) from the V-curve minimum intersection to calculate the normality and g/L strength of HCl.',
    formulas: [
      {
        label: 'Normality of Unknown HCl (Titration Law)',
        symbol: 'N_HCl',
        numerator: 'N_NaOH × V_eq',
        denominator: 'V_HCl',
        unit: 'N',
        notes: 'N_NaOH = 0.1 N, V_HCl = 10.0 mL, and V_eq is the V-curve minimum volume.',
      },
      {
        label: 'Strength of HCl Solution',
        symbol: 'Strength',
        numerator: 'N_HCl × 36.46',
        denominator: '1',
        unit: 'g/L',
        notes: 'Equivalent weight of HCl = 36.46 g/equiv.',
      },
    ],
    recordedValues: [
      { key: 'hclVolume', label: 'Volume of HCl Pipetted (V₁)', unit: 'mL', decimals: 1 },
      { key: 'waterVolume', label: 'Conductivity Water Added', unit: 'mL', decimals: 0 },
      { key: 'naohNormality', label: 'Standard NaOH Normality (N₂)', unit: 'N', decimals: 2 },
      { key: 'minConductance', label: 'Lowest Recorded Conductance (V-Minimum)', unit: 'mS/cm', decimals: 2 },
    ],
    fields: [
      {
        id: 'hclVolume',
        label: '1. Volume of HCl Pipetted (V₁ in mL)',
        unit: 'mL',
        expectedValue: 10.0,
        tolerance: 0.1,
        explanation: 'Exactly 10.0 mL of unknown HCl was pipetted before dilution with 40 mL conductivity water.',
        incorrectExplanation: 'Check the measured HCl sample volume (10.0 mL) in Recorded Conductometric Data.',
      },
      {
        id: 'naohNormality',
        label: '2. Normality of Standard NaOH Titrant (N₂)',
        unit: 'N',
        expectedValue: 0.1,
        tolerance: 0.01,
        explanation: 'Standard titrant normality used in the burette is 0.10 N NaOH.',
        incorrectExplanation: 'Check the standard NaOH concentration (0.10 N).',
      },
      {
        id: 'naohVolume',
        label: '3. Equivalence Volume at V-Curve Intersection (V_eq in mL)',
        unit: 'mL',
        expectedValue: 10.0,
        tolerance: 0.25,
        explanation: 'The falling H⁺ line and rising OH⁻ line intersect cleanly at V_eq = 10.0 mL (minimum conductance ~2.11 mS/cm).',
        incorrectExplanation: 'Inspect the V-curve minimum in the graph and observation table above (10.0 mL).',
      },
      {
        id: 'hclNormality',
        label: '4. Calculated Normality of Unknown HCl (N_HCl = N₂V_eq / V₁)',
        unit: 'N',
        expectedValue: 0.1,
        tolerance: 0.01,
        explanation: 'N_HCl = (0.10 N × 10.0 mL) / 10.0 mL = 0.10 N.',
        incorrectExplanation: 'Apply N₁V₁ = N₂V₂ → N_HCl = (0.1 × V_eq) / 10.0.',
      },
      {
        id: 'hclStrength',
        label: '5. Strength of HCl (N_HCl × 36.46 g/L)',
        unit: 'g/L',
        expectedValue: 3.646,
        tolerance: 0.12,
        explanation: 'Strength = 0.10 × 36.46 = 3.646 g/L (3.65 g/L).',
        incorrectExplanation: 'Multiply your calculated HCl normality by the equivalent mass 36.46 g/equiv.',
      },
    ],
  },

  // ── Conclusion ──
  conclusion:
    'During conductometric titration of 10.0 mL HCl with 0.1 N NaOH at 25°C, conductance initially drops linearly from ~8.52 mS/cm as fast H⁺ ions are replaced by slower Na⁺ ions, reaches a sharp V-curve minimum (~2.11 mS/cm) at the equivalence point V_eq = 10.0 mL, and rises steeply thereafter due to excess OH⁻ ions. Hence, N_HCl = 0.10 N and Strength = 3.65 g/L.',

  // ── Viva Questions ──
  viva: {
    questions: [
      {
        id: 'q1',
        question: 'Why does electrical conductance initially decrease during titration of strong HCl with strong NaOH?',
        options: [
          'Highly mobile H⁺ ions (λ° = 350 S·cm²/mol) are progressively replaced by slower Na⁺ ions (λ° = 50 S·cm²/mol).',
          'Water becomes non-conductive when salt forms.',
          'The solution becomes colder due to an endothermic reaction.',
          'Hydroxide ions destroy conductivity electrodes.',
        ],
        correctIndex: 0,
        explanation:
          'Protons (H⁺) have exceptionally high Grotthuss mobility. As NaOH neutralizes H⁺ into unionized H₂O, conductance falls linearly until equivalence.',
      },
      {
        id: 'q2',
        question: 'Why does conductance increase steeply after the equivalence point is reached?',
        options: [
          'Excess added OH⁻ ions (λ° = 198 S·cm²/mol) accumulate unneutralized in the solution.',
          'The NaCl salt crystallizes out.',
          'The temperature rises above 100°C.',
          'Conductivity cells generate voltage.',
        ],
        correctIndex: 0,
        explanation:
          'Past equivalence, every increment of NaOH adds free Na⁺ and fast-moving OH⁻ ions, producing a steep upward conductance branch.',
      },
    ],
  },
};
