import { EQUIVALENCE_VOLUME_ML, HCL_VOLUME_ML, NAOH_MOLARITY, calculateExpectedConcentration } from './chemistryRules';
import { VALID_DROPS } from './titrationState';
import type { TitrationState } from './titrationState';

/**
 * Deterministic, rule-based mistake detection.
 * These are NOT AI/ML — they are explicit threshold checks.
 */

export type ValidationResult = {
  allowed: boolean;
  message: string | null;
};

/**
 * Rule: Validate whether a dragged item can be dropped on a specific zone.
 */
export function canDropOnZone(itemId: string, zoneId: string): ValidationResult {
  const validItems = VALID_DROPS[zoneId];
  if (!validItems || !validItems.includes(itemId)) {
    // Generate a helpful rejection message based on the zone
    const zoneMessages: Record<string, string> = {
      'stand-zone': 'Place the retort stand here on the lab bench.',
      'stand-clamp-zone': 'Mount the 50 mL burette onto the retort stand clamp.',
      'stand-base-zone': 'Place the white porcelain tile first, then the conical flask on the retort stand base.',
      'beaker-bench-zone': 'Place the small beaker here to hold the unknown HCl sample.',
      'beaker-mouth-zone': 'Pour unknown HCl into the small beaker, or drag the 25 mL volumetric pipette here to measure 25.0 mL HCl.',
      'hcl-bench-zone': 'Place the Unknown HCl bottle here on the bench first.',
      'flask-zone': 'Use the distilled water wash bottle, filled 25 mL pipette, or phenolphthalein dropper on the flask.',
      'burette-top-zone': 'Drag the 0.100 M NaOH reagent bottle onto the top opening of the burette to fill it to the 0.00 mL mark.',
      'hcl-bottle-zone': 'Use the small beaker to sample HCl before pipetting.',
    };
    return {
      allowed: false,
      message: zoneMessages[zoneId] || "That item doesn't belong there.",
    };
  }
  return { allowed: true, message: null };
}

/**
 * Rule: HCl bottle must be placed on the bench before pipette can draw acid from it.
 */
export function canDrawPipette(hclReady: boolean): ValidationResult {
  if (!hclReady) {
    return {
      allowed: false,
      message: 'Pour the unknown HCl sample into the small beaker first before drawing with the pipette.',
    };
  }
  return { allowed: true, message: null };
}

/**
 * Rule: Check if the stopcock can be operated.
 * All pre-conditions must be met: burette mounted+filled, flask placed+measured, indicator added.
 */
export function canOperateStopcock(state: TitrationState): ValidationResult {
  const missing: string[] = [];
  if (!state.buretteMounted) missing.push('mount the burette');
  if (!state.buretteFilled) missing.push('fill the burette with NaOH');
  if (!state.flaskPlaced) missing.push('place the flask');
  if (!state.acidMeasured) missing.push('measure 25.0 mL HCl into the flask');
  if (!state.hasIndicator) missing.push('add phenolphthalein indicator to the flask');

  if (missing.length > 0) {
    return {
      allowed: false,
      message: `Cannot open the stopcock yet — you still need to: ${missing.join(', ')}.`,
    };
  }
  return { allowed: true, message: null };
}

/**
 * Rule: Pipette must be filled before dispensing.
 */
export function canDispensePipette(pipetteFilled: boolean): ValidationResult {
  if (!pipetteFilled) {
    return {
      allowed: false,
      message: 'First drag the 25 mL volumetric pipette onto the HCl sample beaker to measure 25.0 mL HCl.',
    };
  }
  return { allowed: true, message: null };
}

/**
 * Rule: Block "Mark Endpoint" if no visible color change has occurred yet
 * or if faint pink persistence hasn't been verified when required.
 * Rule: Warn if volume is clearly past the correct endpoint (deep magenta).
 */
export function canMarkEndpoint(
  volumeAdded: number,
  equivalenceMl: number = EQUIVALENCE_VOLUME_ML,
  pinkPersisted30s?: boolean
): ValidationResult {
  const visibleChangeStart = equivalenceMl * 0.9;
  const clearOvershootAt = equivalenceMl + 1.5;

  if (volumeAdded < visibleChangeStart) {
    return {
      allowed: false,
      message:
        'No colour change has been observed yet — keep titrating until you see a colour shift.',
    };
  }

  if (pinkPersisted30s === false && volumeAdded <= clearOvershootAt) {
    return {
      allowed: false,
      message:
        'Stop the stopcock, swirl the flask, and verify that the faint pink colour persists for 30 seconds before marking the endpoint.',
    };
  }

  if (volumeAdded > clearOvershootAt) {
    return {
      allowed: true,
      message:
        "You've overshot the endpoint — try again and stop at the first persistent pale pink.",
    };
  }

  return { allowed: true, message: null };
}

/**
 * Evaluate how close the student's marked endpoint is to the true equivalence point (30 marks).
 * Tolerant, student-friendly calibration against the actual session's equivalence volume.
 */
export type EndpointAccuracy = 'excellent' | 'good' | 'needs_practice';

export interface EndpointEvaluation {
  accuracy: EndpointAccuracy;
  deviation: number;
  score: number;
  maxScore: 30;
  label: string;
  explanation: string;
}

export function evaluateEndpoint(
  markedVolume: number,
  equivalenceMl: number = EQUIVALENCE_VOLUME_ML
): EndpointEvaluation {
  const deviation = Math.abs(markedVolume - equivalenceMl);

  let score: number;
  let accuracy: EndpointAccuracy;
  let label: string;
  let explanation: string;

  if (deviation <= 0.5) {
    score = 30;
    accuracy = 'excellent';
    label = 'Excellent Precision';
    explanation = `Your endpoint (${markedVolume.toFixed(2)} mL) is within ±0.50 mL of the equivalence point (${equivalenceMl.toFixed(2)} mL). Outstanding titration technique!`;
  } else if (deviation <= 1.0) {
    score = 27;
    accuracy = 'excellent';
    label = 'Very Good Precision';
    explanation = `Your endpoint (${markedVolume.toFixed(2)} mL) is within ±1.00 mL of the equivalence point (${equivalenceMl.toFixed(2)} mL). Very accurate dropwise control.`;
  } else if (deviation <= 1.5) {
    score = 24;
    accuracy = 'good';
    label = 'Good Precision';
    explanation = `Your endpoint (${markedVolume.toFixed(2)} mL) is within ±1.50 mL of the equivalence point (${equivalenceMl.toFixed(2)} mL). Good work spotting the persistent pale-pink transition.`;
  } else if (deviation <= 2.0) {
    score = 21;
    accuracy = 'good';
    label = 'Satisfactory Precision';
    explanation = `Your endpoint (${markedVolume.toFixed(2)} mL) is within ±2.00 mL of the equivalence point (${equivalenceMl.toFixed(2)} mL). Slowing down to single drops slightly earlier will sharpen precision.`;
  } else if (deviation <= 3.0) {
    score = 18;
    accuracy = 'good';
    label = 'Fair Attempt';
    explanation = `Your endpoint (${markedVolume.toFixed(2)} mL) deviated by ${deviation.toFixed(2)} mL from ${equivalenceMl.toFixed(2)} mL. Switching to slow dropwise addition near the first fleeting pink flush helps catch the endpoint sooner.`;
  } else if (deviation <= 4.0) {
    score = 14;
    accuracy = 'needs_practice';
    label = 'Moderate Deviation';
    explanation = `Your endpoint (${markedVolume.toFixed(2)} mL) deviated by ${deviation.toFixed(2)} mL from ${equivalenceMl.toFixed(2)} mL. Pause to swirl after each drop once faint pink flashes linger.`;
  } else {
    // Proportionate partial credit for larger deviations without harsh zeroing
    score = Math.max(5, Math.min(13, Math.round(14 - (deviation - 4.0) * 1.5)));
    accuracy = 'needs_practice';
    label = 'Needs Practice';
    explanation = `Your endpoint (${markedVolume.toFixed(2)} mL) was ${deviation.toFixed(2)} mL away from ${equivalenceMl.toFixed(2)} mL. Aim for the first faint pink colour that persists for 30 seconds after swirling.`;
  }

  return {
    accuracy,
    deviation,
    score,
    maxScore: 30,
    label,
    explanation,
  };
}

export interface IndicatorControlEvaluation {
  score: number;
  maxScore: 10;
  indicatorMarks: number;
  swirlingMarks: number;
  recognitionMarks: number;
  dropControlMarks: number;
  summary: string;
}

/**
 * Evaluate Indicator & Endpoint Control (10 marks):
 * Rewards phenolphthalein addition, swirling, persistent faint pink recognition,
 * and near-endpoint dropwise control without punishing minor overshoot harshly.
 */
export function evaluateIndicatorControl(params: {
  hasIndicator: boolean;
  unswirledMistakeCount: number;
  pinkPersisted30s: boolean;
  endpointMarked: boolean;
  titreVolume: number;
  equivalenceMl: number;
}): IndicatorControlEvaluation {
  const {
    hasIndicator,
    unswirledMistakeCount,
    pinkPersisted30s,
    endpointMarked,
    titreVolume,
    equivalenceMl,
  } = params;

  // 1. Phenolphthalein indicator used (3 marks)
  const indicatorMarks = hasIndicator ? 3 : 0;

  // 2. Continuous swirling (2 marks; gentle 1-mark deduction only if unswirled warning occurred)
  const swirlingMarks = !hasIndicator ? 0 : unswirledMistakeCount === 0 ? 2 : 1;

  // 3. Recognizing first persistent faint pink / endpoint confirmation (3 marks)
  const recognitionMarks = pinkPersisted30s ? 3 : endpointMarked ? 2 : 0;

  // 4. Careful dropwise control near endpoint (2 marks; proportionate for minor overshoot)
  const overshoot = titreVolume - equivalenceMl;
  let dropControlMarks = 0;
  if (endpointMarked || pinkPersisted30s) {
    if (overshoot <= 1.25 && titreVolume >= equivalenceMl - 1.5) {
      dropControlMarks = 2;
    } else if (overshoot <= 2.75 && titreVolume >= equivalenceMl - 3.0) {
      dropControlMarks = 1;
    } else {
      dropControlMarks = 0;
    }
  }

  const score = indicatorMarks + swirlingMarks + recognitionMarks + dropControlMarks;

  const summaryParts: string[] = [];
  if (hasIndicator) summaryParts.push('phenolphthalein used properly');
  if (swirlingMarks === 2) summaryParts.push('consistent swirling');
  else if (swirlingMarks === 1) summaryParts.push('occasional unswirled addition');
  if (pinkPersisted30s) summaryParts.push('30s persistent faint pink confirmed');
  if (dropControlMarks === 2) summaryParts.push('careful near-endpoint control');
  else if (dropControlMarks === 1) summaryParts.push('minor overshoot (-1 mark)');
  else summaryParts.push('large overshoot near endpoint (-2 marks)');

  return {
    score,
    maxScore: 10,
    indicatorMarks,
    swirlingMarks,
    recognitionMarks,
    dropControlMarks,
    summary:
      summaryParts.length > 0
        ? summaryParts.join(', ').replace(/^./, (c) => c.toUpperCase())
        : 'Indicator and endpoint control evaluated',
  };
}

export interface StepRubricResult {
  stepNumber: 1 | 2 | 3 | 4 | 5;
  title: string;
  studentValue: number;
  unit: string;
  studentAnswerDisplay: string;
  workingInput: string;
  formulaKey: string;
  formulaLabel: string;
  score: number;
  maxScore: 7;
  formulaMarks: number;
  substitutionMarks: number;
  methodMarks: number;
  valueMarks: number;
  ecfApplied: boolean;
  isExactOrEcfFull: boolean;
  expectedDisplay: string;
  expectedRangeDisplay: string;
  feedback: string;
}

export interface FiveStepCalculationEvaluation {
  steps: {
    step1: StepRubricResult;
    step2: StepRubricResult;
    step3: StepRubricResult;
    step4: StepRubricResult;
    step5: StepRubricResult;
  };
  totalMarks: number;
  maxMarks: 35;
  fullCreditCount: number;
  overallCorrect: boolean;
}

export interface FiveStepCalculationInput {
  step1Value: number;
  step1Unit: 'mL' | 'L';
  step1Formula: string;
  step1FormulaLabel?: string;
  step1Working?: string;
  step2Value: number;
  step2Unit: 'mol' | 'mmol';
  step2Formula: string;
  step2FormulaLabel?: string;
  step2Working?: string;
  step3Value: number;
  step3Unit: 'mol' | 'mmol';
  step3Formula: string;
  step3FormulaLabel?: string;
  step3Working?: string;
  step4Value: number;
  step4Unit: 'M' | 'N';
  step4Formula: string;
  step4FormulaLabel?: string;
  step4Working?: string;
  step5Value: number;
  step5Unit: 'g/L' | 'mg/mL';
  step5Formula: string;
  step5FormulaLabel?: string;
  step5Working?: string;
}

/**
 * Evaluate the 5-step HCl vs NaOH volumetric calculations (7 marks per step = 35 marks).
 * Strict all-or-nothing marking per step:
 *   - Scientifically correct within reasonable decimal rounding & valid equivalent units -> 7/7
 *   - Incorrect answer -> 0/7 (no partial marks, method marks, or ECF)
 */
export function evaluateFiveStepCalculations(
  input: FiveStepCalculationInput,
  context: {
    initialReading: number;
    finalReading: number;
    actualTitre: number;
    naohMolarity: number;
    hclVolumeMl?: number;
    hclMolarMass?: number;
  }
): FiveStepCalculationEvaluation {
  const hclVolMl = context.hclVolumeMl ?? HCL_VOLUME_ML;
  const hclMolarMass = context.hclMolarMass ?? 36.46;
  const expectedTitre =
    context.actualTitre > 0
      ? context.actualTitre
      : Math.max(0, context.finalReading - context.initialReading);
  const expectedMolesNaOH = context.naohMolarity * (expectedTitre / 1000);
  const expectedMolesHCl = expectedMolesNaOH;
  const expectedMolarityHCl =
    expectedTitre > 0 ? (context.naohMolarity * expectedTitre) / hclVolMl : 0;
  const expectedStrength = expectedMolarityHCl * hclMolarMass;

  const withinRelOrAbs = (val: number, target: number, rel: number, minAbs: number) =>
    Number.isFinite(val) &&
    Math.abs(val - target) <= Math.max(minAbs, Math.abs(target) * rel);

  // 1. Titre Volume Calculation: V₂ − V₁ (7 or 0)
  const s1InMl = input.step1Unit === 'L' ? input.step1Value * 1000 : input.step1Value;
  const s1Tol = Math.max(0.05, expectedTitre * 0.02);
  const s1Correct =
    input.step1Value > 0 &&
    (input.step1Unit === 'mL' || input.step1Unit === 'L') &&
    withinRelOrAbs(s1InMl, expectedTitre, 0.02, 0.05);
  const s1Score = s1Correct ? 7 : 0;

  const step1: StepRubricResult = {
    stepNumber: 1,
    title: 'Step 1: Titre Volume (V₂ − V₁)',
    studentValue: input.step1Value,
    unit: input.step1Unit,
    studentAnswerDisplay: `${input.step1Value} ${input.step1Unit}`,
    workingInput: '',
    formulaKey: input.step1Formula,
    formulaLabel: input.step1FormulaLabel ?? 'Titre volume = V₂ − V₁',
    score: s1Score,
    maxScore: 7,
    formulaMarks: s1Correct ? 2 : 0,
    substitutionMarks: s1Correct ? 2 : 0,
    methodMarks: s1Correct ? 2 : 0,
    valueMarks: s1Correct ? 1 : 0,
    ecfApplied: false,
    isExactOrEcfFull: s1Correct,
    expectedDisplay: `${expectedTitre.toFixed(2)} mL`,
    expectedRangeDisplay: `${Math.max(0, expectedTitre - s1Tol).toFixed(2)}–${(expectedTitre + s1Tol).toFixed(2)} mL`,
    feedback: s1Correct
      ? `Correct: V₂ − V₁ = ${context.finalReading.toFixed(2)} − ${context.initialReading.toFixed(2)} = ${expectedTitre.toFixed(2)} mL.`
      : `Incorrect: expected ${expectedTitre.toFixed(2)} mL (${context.finalReading.toFixed(2)} − ${context.initialReading.toFixed(2)} mL).`,
  };

  // 2. Moles of NaOH = M(NaOH) × V(NaOH in L) (7 or 0; NO ECF)
  const s2InMol = input.step2Unit === 'mmol' ? input.step2Value / 1000 : input.step2Value;
  const s2Tol = Math.max(0.0001, expectedMolesNaOH * 0.03);
  const s2Correct =
    input.step2Value > 0 &&
    (input.step2Unit === 'mol' || input.step2Unit === 'mmol') &&
    withinRelOrAbs(s2InMol, expectedMolesNaOH, 0.03, 0.0001);
  const s2Score = s2Correct ? 7 : 0;

  const step2: StepRubricResult = {
    stepNumber: 2,
    title: 'Step 2: Moles of NaOH Used',
    studentValue: input.step2Value,
    unit: input.step2Unit,
    studentAnswerDisplay: `${input.step2Value} ${input.step2Unit}`,
    workingInput: '',
    formulaKey: input.step2Formula,
    formulaLabel: input.step2FormulaLabel ?? 'n(NaOH) = M(NaOH) × V(NaOH in L)',
    score: s2Score,
    maxScore: 7,
    formulaMarks: s2Correct ? 2 : 0,
    substitutionMarks: s2Correct ? 2 : 0,
    methodMarks: s2Correct ? 2 : 0,
    valueMarks: s2Correct ? 1 : 0,
    ecfApplied: false,
    isExactOrEcfFull: s2Correct,
    expectedDisplay: `${expectedMolesNaOH.toFixed(5)} mol (${(expectedMolesNaOH * 1000).toFixed(2)} mmol)`,
    expectedRangeDisplay: `${Math.max(0, expectedMolesNaOH - s2Tol).toFixed(5)}–${(expectedMolesNaOH + s2Tol).toFixed(5)} mol`,
    feedback: s2Correct
      ? `Correct: ${context.naohMolarity.toFixed(3)} M × (${expectedTitre.toFixed(2)} / 1000) L = ${expectedMolesNaOH.toFixed(5)} mol.`
      : `Incorrect: expected ${expectedMolesNaOH.toFixed(5)} mol (${(expectedMolesNaOH * 1000).toFixed(2)} mmol).`,
  };

  // 3. Moles of HCl via 1:1 Mole Ratio (7 or 0; NO ECF)
  const s3InMol = input.step3Unit === 'mmol' ? input.step3Value / 1000 : input.step3Value;
  const s3Tol = Math.max(0.0001, expectedMolesHCl * 0.03);
  const s3Correct =
    input.step3Value > 0 &&
    (input.step3Unit === 'mol' || input.step3Unit === 'mmol') &&
    withinRelOrAbs(s3InMol, expectedMolesHCl, 0.03, 0.0001);
  const s3Score = s3Correct ? 7 : 0;

  const step3: StepRubricResult = {
    stepNumber: 3,
    title: 'Step 3: Moles of HCl (1:1 Ratio)',
    studentValue: input.step3Value,
    unit: input.step3Unit,
    studentAnswerDisplay: `${input.step3Value} ${input.step3Unit}`,
    workingInput: '',
    formulaKey: input.step3Formula,
    formulaLabel: input.step3FormulaLabel ?? 'n(HCl) = n(NaOH) (1:1 mole ratio)',
    score: s3Score,
    maxScore: 7,
    formulaMarks: s3Correct ? 2 : 0,
    substitutionMarks: s3Correct ? 2 : 0,
    methodMarks: s3Correct ? 2 : 0,
    valueMarks: s3Correct ? 1 : 0,
    ecfApplied: false,
    isExactOrEcfFull: s3Correct,
    expectedDisplay: `${expectedMolesHCl.toFixed(5)} mol (${(expectedMolesHCl * 1000).toFixed(2)} mmol)`,
    expectedRangeDisplay: `${Math.max(0, expectedMolesHCl - s3Tol).toFixed(5)}–${(expectedMolesHCl + s3Tol).toFixed(5)} mol`,
    feedback: s3Correct
      ? `Correct: 1:1 stoichiometry gives ${expectedMolesHCl.toFixed(5)} mol HCl.`
      : `Incorrect: expected ${expectedMolesHCl.toFixed(5)} mol (${(expectedMolesHCl * 1000).toFixed(2)} mmol).`,
  };

  // 4. Unknown HCl Molarity using M₁V₁ = M₂V₂ (7 or 0; NO ECF)
  const s4Tol = Math.max(0.003, expectedMolarityHCl * 0.03);
  const s4Correct =
    input.step4Value > 0 &&
    (input.step4Unit === 'M' || input.step4Unit === 'N') &&
    withinRelOrAbs(input.step4Value, expectedMolarityHCl, 0.03, 0.003);
  const s4Score = s4Correct ? 7 : 0;

  const step4: StepRubricResult = {
    stepNumber: 4,
    title: 'Step 4: Unknown HCl Molarity (M₁V₁ = M₂V₂)',
    studentValue: input.step4Value,
    unit: input.step4Unit,
    studentAnswerDisplay: `${input.step4Value} ${input.step4Unit}`,
    workingInput: '',
    formulaKey: input.step4Formula,
    formulaLabel: input.step4FormulaLabel ?? 'M(HCl) = [M(NaOH) × V(NaOH)] / V(HCl)',
    score: s4Score,
    maxScore: 7,
    formulaMarks: s4Correct ? 2 : 0,
    substitutionMarks: s4Correct ? 2 : 0,
    methodMarks: s4Correct ? 2 : 0,
    valueMarks: s4Correct ? 1 : 0,
    ecfApplied: false,
    isExactOrEcfFull: s4Correct,
    expectedDisplay: `${expectedMolarityHCl.toFixed(4)} M`,
    expectedRangeDisplay: `${Math.max(0, expectedMolarityHCl - s4Tol).toFixed(4)}–${(expectedMolarityHCl + s4Tol).toFixed(4)} M`,
    feedback: s4Correct
      ? `Correct: (${context.naohMolarity.toFixed(3)} × ${expectedTitre.toFixed(2)}) / ${hclVolMl.toFixed(1)} = ${expectedMolarityHCl.toFixed(4)} M.`
      : `Incorrect: expected ${expectedMolarityHCl.toFixed(4)} M.`,
  };

  // 5. HCl Strength in g/L = M(HCl) × 36.46 (7 or 0; NO ECF)
  const s5Tol = Math.max(0.1, expectedStrength * 0.03);
  const s5Correct =
    input.step5Value > 0 &&
    (input.step5Unit === 'g/L' || input.step5Unit === 'mg/mL') &&
    withinRelOrAbs(input.step5Value, expectedStrength, 0.03, 0.1);
  const s5Score = s5Correct ? 7 : 0;

  const step5: StepRubricResult = {
    stepNumber: 5,
    title: 'Step 5: HCl Strength (g/L)',
    studentValue: input.step5Value,
    unit: input.step5Unit,
    studentAnswerDisplay: `${input.step5Value} ${input.step5Unit}`,
    workingInput: '',
    formulaKey: input.step5Formula,
    formulaLabel: input.step5FormulaLabel ?? 'Strength (g/L) = M(HCl) × 36.46',
    score: s5Score,
    maxScore: 7,
    formulaMarks: s5Correct ? 2 : 0,
    substitutionMarks: s5Correct ? 2 : 0,
    methodMarks: s5Correct ? 2 : 0,
    valueMarks: s5Correct ? 1 : 0,
    ecfApplied: false,
    isExactOrEcfFull: s5Correct,
    expectedDisplay: `${expectedStrength.toFixed(2)} g/L`,
    expectedRangeDisplay: `${Math.max(0, expectedStrength - s5Tol).toFixed(2)}–${(expectedStrength + s5Tol).toFixed(2)} g/L`,
    feedback: s5Correct
      ? `Correct: ${expectedMolarityHCl.toFixed(4)} M × 36.46 = ${expectedStrength.toFixed(2)} g/L.`
      : `Incorrect: expected ${expectedStrength.toFixed(2)} g/L.`,
  };

  const totalMarks = step1.score + step2.score + step3.score + step4.score + step5.score;
  const fullCreditCount = [step1, step2, step3, step4, step5].filter(
    (s) => s.score === 7
  ).length;

  return {
    steps: { step1, step2, step3, step4, step5 },
    totalMarks,
    maxMarks: 35,
    fullCreditCount,
    overallCorrect: fullCreditCount === 5,
  };
}

/**
 * Validate the student's calculated HCl concentration against the value
 * implied by THEIR OWN recorded titre volume.
 */
export function validateConcentration(
  studentAnswer: number,
  titreVolume: number,
  naohMolarity: number = NAOH_MOLARITY,
  hclVolumeMl: number = HCL_VOLUME_ML
): {
  correct: boolean;
  expected: number;
  tolerance: number;
  workedFormula: string;
} {
  const expected = calculateExpectedConcentration(titreVolume, naohMolarity, hclVolumeMl);
  const tolerance = Math.max(0.005, expected * 0.05); // ±5% analytical calculation tolerance

  const correct = Math.abs(studentAnswer - expected) <= tolerance;

  const workedFormula = `M₁V₁ = M₂V₂  →  M(HCl) = [M(NaOH) × V(NaOH)] / V(HCl)\n= (${naohMolarity.toFixed(3)} M × ${titreVolume.toFixed(2)} mL) / ${hclVolumeMl.toFixed(1)} mL\n= ${expected.toFixed(4)} M (${expected.toFixed(4)} N)`;

  return { correct, expected, tolerance, workedFormula };
}
