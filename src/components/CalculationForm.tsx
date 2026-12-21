import React, { useState, useMemo } from 'react';
import type {
  TitrationAction,
  CalculationStepsData,
  VivaSummaryData,
} from '../engine/titrationState';
import {
  evaluateEndpoint,
  evaluateIndicatorControl,
  evaluateFiveStepCalculations,
} from '../engine/validation';
import {
  NAOH_MOLARITY,
  HCL_MOLARITY,
  HCL_VOLUME_ML,
  getEquivalenceVolumeMl,
} from '../engine/chemistryRules';
import { useLanguage } from '../i18n/LanguageContext';

const HCL_MOLAR_MASS = 36.46; // g/mol

interface VivaQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

const VIVA_QUESTIONS: VivaQuestion[] = [
  {
    id: 1,
    question: 'What is the purpose of phenolphthalein in this titration?',
    options: [
      'It acts as an acid-base indicator to detect the endpoint.',
      'It increases the concentration of HCl.',
      'It acts as the primary standard solution.',
      'It prevents neutralization.',
    ],
    correctIndex: 0,
    explanation:
      'Phenolphthalein is an acid-base indicator that stays colourless in acidic HCl and turns faint pink just past neutralization (pH ~8.2), signalling the endpoint.',
  },
  {
    id: 2,
    question: 'Why is NaOH used as the titrant in this experiment?',
    options: [
      'Its concentration is unknown.',
      'It is a standardized solution of known concentration.',
      'It acts as an indicator.',
      'It produces a precipitate with HCl.',
    ],
    correctIndex: 1,
    explanation:
      'Volumetric titration requires a standardized titrant of accurately known molarity (0.100 M NaOH) so the unknown concentration of HCl can be determined quantitatively.',
  },
  {
    id: 3,
    question:
      'What colour change indicates the endpoint when titrating HCl with NaOH using phenolphthalein?',
    options: [
      'Blue to red.',
      'Red to yellow.',
      'Colourless to a faint pink that persists after swirling.',
      'Yellow to green.',
    ],
    correctIndex: 2,
    explanation:
      'Phenolphthalein is colourless in the acidic HCl flask; at the endpoint, a slight excess of NaOH produces a faint pink colour that persists after swirling for ~30 seconds.',
  },
  {
    id: 4,
    question: 'What is the mole ratio of HCl to NaOH in the neutralization reaction?',
    options: ['1:2.', '2:1.', '1:1.', '2:3.'],
    correctIndex: 2,
    explanation:
      'HCl is monoprotic and NaOH is monobasic, reacting according to HCl + NaOH → NaCl + H₂O in a 1:1 stoichiometric mole ratio.',
  },
  {
    id: 5,
    question: 'Why should the conical flask be continuously swirled during titration?',
    options: [
      'To increase the concentration of NaOH.',
      'To ensure uniform mixing and complete reaction of the added titrant.',
      'To change the indicator colour permanently.',
      'To increase the temperature of the solution.',
    ],
    correctIndex: 1,
    explanation:
      'Swirling distributes each added drop of NaOH uniformly throughout the HCl solution so neutralization occurs completely and localized pink flashes vanish before the true endpoint.',
  },
];

interface CalculationFormProps {
  markedVolume: number;
  initialReading?: number;
  finalReading?: number;
  naohMolarity?: number;
  unknownHclMolarity?: number;
  pinkPersisted30s?: boolean;
  hasIndicator?: boolean;
  endpointMarked?: boolean;
  unswirledMistakeCount?: number;
  savedCalculationSteps?: CalculationStepsData | null;
  savedVivaSummary?: VivaSummaryData | null;
  dispatch: React.Dispatch<TitrationAction>;
}

const CalculationForm: React.FC<CalculationFormProps> = ({
  markedVolume,
  initialReading = 0,
  finalReading,
  naohMolarity = NAOH_MOLARITY,
  unknownHclMolarity = HCL_MOLARITY,
  pinkPersisted30s = true,
  hasIndicator = true,
  endpointMarked = true,
  unswirledMistakeCount = 0,
  savedCalculationSteps = null,
  savedVivaSummary = null,
  dispatch,
}) => {
  const { t, tDynamic } = useLanguage();

  const resolvedFinal =
    finalReading !== undefined ? finalReading : initialReading + markedVolume;
  const actualTitre = Math.max(
    0,
    Math.round((resolvedFinal - initialReading) * 100) / 100 || markedVolume
  );

  const expected = useMemo(() => {
    const titre = actualTitre;
    const molesNaOH = naohMolarity * (titre / 1000);
    const molesHCl = molesNaOH;
    const molarityHCl = titre > 0 ? (naohMolarity * titre) / HCL_VOLUME_ML : 0;
    const strengthGPerL = molarityHCl * HCL_MOLAR_MASS;
    return { titre, molesNaOH, molesHCl, molarityHCl, strengthGPerL };
  }, [actualTitre, naohMolarity]);

  const [titreInput, setTitreInput] = useState<string>(() =>
    savedCalculationSteps?.titreVolumeInput !== null &&
    savedCalculationSteps?.titreVolumeInput !== undefined
      ? String(savedCalculationSteps.titreVolumeInput)
      : ''
  );
  const [naohMolesInput, setNaohMolesInput] = useState<string>(() =>
    savedCalculationSteps?.naohMolesInput !== null &&
    savedCalculationSteps?.naohMolesInput !== undefined
      ? String(savedCalculationSteps.naohMolesInput)
      : ''
  );
  const [hclMolesInput, setHclMolesInput] = useState<string>(() =>
    savedCalculationSteps?.hclMolesInput !== null &&
    savedCalculationSteps?.hclMolesInput !== undefined
      ? String(savedCalculationSteps.hclMolesInput)
      : ''
  );
  const [hclMolarityInput, setHclMolarityInput] = useState<string>(() =>
    savedCalculationSteps?.hclMolarityInput !== null &&
    savedCalculationSteps?.hclMolarityInput !== undefined
      ? String(savedCalculationSteps.hclMolarityInput)
      : ''
  );
  const [hclStrengthInput, setHclStrengthInput] = useState<string>(() =>
    savedCalculationSteps?.hclStrengthInput !== null &&
    savedCalculationSteps?.hclStrengthInput !== undefined
      ? String(savedCalculationSteps.hclStrengthInput)
      : ''
  );

  const [units, setUnits] = useState<{
    step1: 'mL' | 'L';
    step2: 'mol' | 'mmol';
    step3: 'mol' | 'mmol';
    step4: 'M' | 'N';
    step5: 'g/L' | 'mg/mL';
  }>(() =>
    savedCalculationSteps?.unitSelections ?? {
      step1: 'mL',
      step2: 'mol',
      step3: 'mol',
      step4: 'M',
      step5: 'g/L',
    }
  );

  const [vivaAnswers, setVivaAnswers] = useState<Record<number, number>>(
    () => savedVivaSummary?.answers ?? {}
  );
  const [submitted, setSubmitted] = useState<boolean>(
    () => Boolean(savedCalculationSteps && savedVivaSummary?.submitted)
  );
  const [validationError, setValidationError] = useState<string | null>(null);
  const [calcSummary, setCalcSummary] = useState<CalculationStepsData | null>(
    () => savedCalculationSteps
  );
  const [vivaSummary, setVivaSummary] = useState<VivaSummaryData | null>(
    () => savedVivaSummary
  );

  const eqMl = getEquivalenceVolumeMl(unknownHclMolarity, naohMolarity, HCL_VOLUME_ML);
  const endpointEval = evaluateEndpoint(actualTitre, eqMl);
  const indicatorEval = evaluateIndicatorControl({
    hasIndicator,
    unswirledMistakeCount,
    pinkPersisted30s,
    endpointMarked,
    titreVolume: actualTitre,
    equivalenceMl: eqMl,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitted) return;

    const parsedTitre = parseFloat(titreInput.trim());
    const parsedNaohMoles = parseFloat(naohMolesInput.trim());
    const parsedHclMoles = parseFloat(hclMolesInput.trim());
    const parsedMolarity = parseFloat(hclMolarityInput.trim());
    const parsedStrength = parseFloat(hclStrengthInput.trim());

    if (
      isNaN(parsedTitre) ||
      parsedTitre < 0 ||
      isNaN(parsedNaohMoles) ||
      parsedNaohMoles < 0 ||
      isNaN(parsedHclMoles) ||
      parsedHclMoles < 0 ||
      isNaN(parsedMolarity) ||
      parsedMolarity < 0 ||
      isNaN(parsedStrength) ||
      parsedStrength < 0
    ) {
      setValidationError(
        tDynamic(
          'Please enter valid non-negative numeric values for all 5 calculation fields before submitting.'
        )
      );
      return;
    }

    const unansweredQ = VIVA_QUESTIONS.find((q) => vivaAnswers[q.id] === undefined);
    if (unansweredQ) {
      setValidationError(
        tDynamic(
          `Please answer all 5 Viva Voce questions before submitting (Question ${unansweredQ.id} is unanswered).`
        )
      );
      return;
    }

    setValidationError(null);

    const fiveStepEval = evaluateFiveStepCalculations(
      {
        step1Value: parsedTitre,
        step1Unit: units.step1,
        step1Formula: 'final_minus_initial',
        step1FormulaLabel: 'Titre volume = V₂ − V₁',
        step2Value: parsedNaohMoles,
        step2Unit: units.step2,
        step2Formula: units.step2 === 'mmol' ? 'molarity_times_volume_ml' : 'molarity_times_volume_l',
        step2FormulaLabel: 'n(NaOH) = M(NaOH) × V(NaOH in L)',
        step3Value: parsedHclMoles,
        step3Unit: units.step3,
        step3Formula: 'one_to_one',
        step3FormulaLabel: 'n(HCl) = n(NaOH) (1:1 mole ratio)',
        step4Value: parsedMolarity,
        step4Unit: units.step4,
        step4Formula: 'm1v1_m2v2',
        step4FormulaLabel: 'M(HCl) = [M(NaOH) × V(NaOH)] / V(HCl)',
        step5Value: parsedStrength,
        step5Unit: units.step5,
        step5Formula: 'molarity_times_3646',
        step5FormulaLabel: 'Strength (g/L) = M(HCl) × 36.46',
      },
      {
        initialReading,
        finalReading: resolvedFinal,
        actualTitre,
        naohMolarity,
        hclVolumeMl: HCL_VOLUME_ML,
        hclMolarMass: HCL_MOLAR_MASS,
      }
    );

    const { step1, step2, step3, step4, step5 } = fiveStepEval.steps;

    const vivaCorrectCount = VIVA_QUESTIONS.filter(
      (q) => vivaAnswers[q.id] === q.correctIndex
    ).length;
    const vivaMarks = vivaCorrectCount * 5;

    const toStepDetail = (s: typeof step1) => ({
      stepNumber: s.stepNumber,
      title: s.title,
      studentAnswerDisplay: s.studentAnswerDisplay,
      expectedRangeDisplay: s.expectedRangeDisplay,
      formulaLabel: s.formulaLabel,
      score: s.score,
      maxScore: 7 as const,
      formulaMarks: s.formulaMarks,
      substitutionMarks: s.substitutionMarks,
      methodMarks: s.methodMarks,
      valueMarks: s.valueMarks,
      ecfApplied: s.ecfApplied,
      feedback: s.feedback,
    });

    const nextCalcData: CalculationStepsData = {
      titreVolumeInput: parsedTitre,
      naohMolesInput: parsedNaohMoles,
      hclMolesInput: parsedHclMoles,
      hclMolarityInput: parsedMolarity,
      hclStrengthInput: parsedStrength,
      unitSelections: { ...units },
      stepScores: {
        step1: step1.score,
        step2: step2.score,
        step3: step3.score,
        step4: step4.score,
        step5: step5.score,
      },
      stepDetails: {
        step1: toStepDetail(step1),
        step2: toStepDetail(step2),
        step3: toStepDetail(step3),
        step4: toStepDetail(step4),
        step5: toStepDetail(step5),
      },
      stepCorrectMap: {
        titreVolume: step1.score === 7,
        naohMoles: step2.score === 7,
        hclMoles: step3.score === 7,
        hclMolarity: step4.score === 7,
        hclStrength: step5.score === 7,
      },
      correctStepsCount: fiveStepEval.fullCreditCount,
      totalSteps: 5,
      calculationMarks: fiveStepEval.totalMarks,
      maxCalculationMarks: 35,
    };

    const nextVivaData: VivaSummaryData = {
      answers: { ...vivaAnswers },
      correctCount: vivaCorrectCount,
      totalQuestions: VIVA_QUESTIONS.length,
      marks: vivaMarks,
      maxMarks: 25,
      submitted: true,
    };

    const totalScore =
      endpointEval.score +
      indicatorEval.score +
      fiveStepEval.totalMarks +
      vivaMarks;

    setCalcSummary(nextCalcData);
    setVivaSummary(nextVivaData);
    setSubmitted(true);

    dispatch({
      type: 'SAVE_CALCULATION_VIVA',
      payload: {
        concentration: parsedMolarity,
        correct: fiveStepEval.overallCorrect,
        calculationSteps: nextCalcData,
        vivaSummary: nextVivaData,
      },
    });
    dispatch({ type: 'COMPUTE_SCORE', payload: { score: totalScore } });
  };

  const handleContinue = () => {
    const parsedMolarity = parseFloat(hclMolarityInput.trim());
    const molarityVal = !isNaN(parsedMolarity) ? parsedMolarity : 0;
    dispatch({
      type: 'SUBMIT_CALCULATION',
      payload: {
        concentration: molarityVal,
        correct: Boolean(calcSummary && calcSummary.correctStepsCount === 5),
        calculationSteps: calcSummary ?? undefined,
        vivaSummary: vivaSummary ?? undefined,
      },
    });
  };

  const formulaCardStyle: React.CSSProperties = {
    background: 'var(--bg-inset, #f8fafc)',
    padding: '14px 16px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border, #cbd5e1)',
    boxShadow: 'var(--shadow-xs)',
  };

  const formulaLabelStyle: React.CSSProperties = {
    fontSize: '0.84rem',
    fontWeight: 700,
    color: 'var(--accent-blue, #2563eb)',
    marginBottom: 8,
  };

  const formulaNoteStyle: React.CSSProperties = {
    fontSize: '0.78rem',
    fontWeight: 500,
    color: 'var(--text-secondary)',
    lineHeight: 1.5,
    marginTop: 8,
    borderTop: '1px solid var(--border, rgba(148, 163, 184, 0.3))',
    paddingTop: 7,
  };

  const helperCardStyle: React.CSSProperties = {
    fontSize: '0.74rem',
    color: 'var(--text-secondary)',
    lineHeight: 1.45,
    marginTop: 6,
    padding: '7px 10px',
    borderRadius: 'var(--radius-sm)',
    background: 'var(--bg-inset, rgba(148, 163, 184, 0.08))',
    border: '1px solid var(--border, rgba(148, 163, 184, 0.25))',
  };

  const renderFieldResult = (
    stepKey: 'step1' | 'step2' | 'step3' | 'step4' | 'step5',
    expectedText: string
  ) => {
    const detail = calcSummary?.stepDetails?.[stepKey];
    if (!submitted || !detail) return null;
    const isCorrect = detail.score === 7;
    const borderCol = isCorrect ? '#059669' : '#dc2626';
    const bgCol = isCorrect ? 'rgba(5, 150, 105, 0.08)' : 'rgba(220, 38, 38, 0.08)';
    const textCol = isCorrect ? '#065f46' : '#991b1b';

    return (
      <div
        style={{
          marginTop: 8,
          padding: '9px 12px',
          borderRadius: 'var(--radius-md)',
          background: bgCol,
          border: `1.5px solid ${borderCol}`,
          fontSize: '0.76rem',
          color: textCol,
          lineHeight: 1.5,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 700,
            marginBottom: 3,
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          <span>
            {isCorrect
              ? `✓ ${t('common.correct', 'Correct!')} (${expectedText})`
              : `✗ ${t('common.incorrect', 'Incorrect')} — ${tDynamic('Correct answer')}: ${expectedText}`}
          </span>
          <span
            style={{
              fontSize: '0.72rem',
              fontWeight: 700,
              color: borderCol,
              background: isCorrect ? 'rgba(5, 150, 105, 0.14)' : 'rgba(220, 38, 38, 0.14)',
              padding: '2px 7px',
              borderRadius: 4,
            }}
          >
            {isCorrect ? '+7 / 7' : '0 / 7'} {tDynamic('Marks')}
          </span>
        </div>
        <div>{detail.feedback}</div>
      </div>
    );
  };

  return (
    <div style={{ width: '100%', paddingBottom: 40, animation: 'fadeIn 0.3s ease-out' }}>
      {/* Top Bar matching Water Acidity */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 12,
          gap: 10,
          flexWrap: 'wrap',
        }}
      >
        <button
          type="button"
          id="btn-back-to-lab"
          onClick={() => dispatch({ type: 'RETURN_TO_LAB' })}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 14px',
            borderRadius: 'var(--radius-md)',
            border: '1.5px solid var(--border)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            fontSize: '0.82rem',
            fontWeight: 700,
            cursor: 'pointer',
            boxShadow: 'var(--shadow-xs)',
          }}
        >
          <span>←</span>
          <span>{t('lab.backToLab', 'Back to Lab')}</span>
        </button>
        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>
          {t('lab.progressPreservedHint', 'Your lab observations & progress are preserved')}
        </span>
      </div>

      {/* SECTION A: Chemical Formulas and Calculation Guide */}
      <div className="glass-card" style={{ padding: '20px 24px', marginBottom: 16 }}>
        <h2
          style={{
            fontSize: '1.1rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            margin: '0 0 6px',
          }}
        >
          {tDynamic('Acid-Base Titration Calculation')}
        </h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: 0 }}>
          {tDynamic(
            'Calculate the titre volume, reacted moles, unknown HCl molarity, and HCl strength (g/L) from your titration readings.'
          )}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
          {/* 1. Neutralization Reaction */}
          <div style={formulaCardStyle}>
            <div style={formulaLabelStyle}>1. Neutralization Reaction</div>
            <div style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.6 }}>
              <div>HCl + NaOH → NaCl + H₂O</div>
              <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)', marginTop: 2 }}>
                Net ionic equation: H⁺ + OH⁻ → H₂O
              </div>
            </div>
            <div style={formulaNoteStyle}>
              <strong>Mole ratio = 1:1.</strong> One mole of hydrochloric acid reacts completely with one mole of sodium hydroxide.
            </div>
          </div>

          {/* 2. Titre Volume Calculation */}
          <div style={formulaCardStyle}>
            <div style={formulaLabelStyle}>2. Titre Volume Calculation</div>
            <div style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Titre volume = V₂ − V₁ <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>(mL)</span>
            </div>
            <div style={formulaNoteStyle}>
              Where: <strong>V₁</strong> = Initial burette reading (mL), <strong>V₂</strong> = Final burette reading (mL).
            </div>
          </div>

          {/* 3. Molarity of Unknown HCl */}
          <div style={formulaCardStyle}>
            <div style={formulaLabelStyle}>3. Molarity of Unknown HCl</div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
              M₁V₁ = M₂V₂
            </div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                fontSize: '0.95rem',
                color: 'var(--text-primary)',
                overflowX: 'auto',
                padding: '2px 0',
              }}
            >
              <span style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>M(HCl) =</span>
              <div style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center' }}>
                <div
                  style={{
                    padding: '0 10px 4px',
                    borderBottom: '2px solid currentColor',
                    fontWeight: 700,
                    whiteSpace: 'nowrap',
                  }}
                >
                  M(NaOH) × V(NaOH)
                </div>
                <div style={{ padding: '4px 10px 0', fontWeight: 700, whiteSpace: 'nowrap' }}>
                  V(HCl)
                </div>
              </div>
              <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                mol/L (M)
              </span>
            </div>
            <div style={formulaNoteStyle}>
              Where: <strong>M(NaOH)</strong> = 0.100 M, <strong>V(NaOH)</strong> = Actual titre volume (mL), <strong>V(HCl)</strong> = 25.0 mL.
            </div>
          </div>

          {/* 4. Number of Moles */}
          <div style={formulaCardStyle}>
            <div style={formulaLabelStyle}>4. Number of Moles</div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.65 }}>
              <div>Moles = Molarity × Volume (in litres)</div>
              <div>n(NaOH) = M(NaOH) × V(NaOH in L)</div>
              <div>n(HCl) = n(NaOH)</div>
            </div>
            <div style={formulaNoteStyle}>
              Where: <strong>V(NaOH in L)</strong> = Actual titre volume (mL) ÷ 1000, and <strong>n(HCl) = n(NaOH)</strong> using the 1:1 mole ratio (unit: mol).
            </div>
          </div>

          {/* 5. Strength of HCl */}
          <div style={formulaCardStyle}>
            <div style={formulaLabelStyle}>5. Strength of HCl</div>
            <div style={{ fontSize: '0.96rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Strength (g/L) = M(HCl) × 36.46
            </div>
            <div style={formulaNoteStyle}>
              Where: <strong>M(HCl)</strong> = Unknown HCl molarity (mol/L) and <strong>36.46 g/mol</strong> = Molar mass of HCl.
            </div>
          </div>
        </div>
      </div>

      {/* SECTION B: Recorded Experimental Values */}
      <div className="glass-card" style={{ padding: '16px 20px', marginBottom: 16 }}>
        <div
          style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: 8,
          }}
        >
          {t('calc.recordedValues', 'Recorded Values')}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Volume of HCl aliquot</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-primary)' }}>
              {HCL_VOLUME_ML.toFixed(1)} mL
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Standard NaOH concentration</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-primary)' }}>
              {naohMolarity.toFixed(3)} M
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Initial burette reading (V₁)</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-primary)' }}>
              {initialReading.toFixed(2)} mL
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '4px 0', borderBottom: '1px solid var(--border)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Final burette reading (V₂)</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-primary)' }}>
              {resolvedFinal.toFixed(2)} mL
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', padding: '4px 0' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Actual titre volume (V₂ − V₁)</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#0284c7' }}>
              {actualTitre.toFixed(2)} mL
            </span>
          </div>
        </div>
      </div>

      {/* SECTION C: Your Calculation + Viva Voce Form */}
      <form onSubmit={handleSubmit}>
        <div className="glass-card" style={{ padding: '16px 20px', marginBottom: 16 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
              gap: 8,
            }}
          >
            <div
              style={{
                fontSize: '0.7rem',
                fontWeight: 600,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {tDynamic('Your Calculation')}
            </div>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#0369a1',
                background: 'rgba(2, 132, 199, 0.1)',
                padding: '3px 8px',
                borderRadius: 6,
              }}
            >
              {submitted && calcSummary
                ? `${calcSummary.correctStepsCount}/5 correct — ${calcSummary.calculationMarks}/35 ${tDynamic('Marks')}`
                : `5 ${tDynamic('Steps')} (35 ${tDynamic('Marks')})`}
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* 1. Titre Volume */}
            <div>
              <label
                htmlFor="input-step1-titre"
                style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}
              >
                1. Titre Volume (mL)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  id="input-step1-titre"
                  type="number"
                  step="any"
                  disabled={submitted}
                  value={titreInput}
                  onChange={(e) => {
                    setTitreInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Enter V₂ − V₁ (e.g. 20.00)"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    fontSize: '0.85rem',
                    fontFamily: 'var(--font-mono)',
                    background: submitted ? 'var(--bg-secondary)' : 'var(--bg-card)',
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                  required
                />
                <select
                  aria-label="Step 1 unit"
                  disabled={submitted}
                  value={units.step1}
                  onChange={(e) => setUnits((p) => ({ ...p, step1: e.target.value as 'mL' | 'L' }))}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    background: 'var(--bg-card)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    minWidth: 68,
                  }}
                >
                  <option value="mL">mL</option>
                  <option value="L">L</option>
                </select>
              </div>
              <div style={helperCardStyle}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  Titre volume = V₂ − V₁ = {resolvedFinal.toFixed(2)} mL − {initialReading.toFixed(2)} mL
                </div>
              </div>
              {renderFieldResult('step1', `${expected.titre.toFixed(2)} mL`)}
            </div>

            {/* 2. Moles of NaOH */}
            <div>
              <label
                htmlFor="input-step2-naoh-moles"
                style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}
              >
                2. Moles of NaOH (mol)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  id="input-step2-naoh-moles"
                  type="number"
                  step="any"
                  disabled={submitted}
                  value={naohMolesInput}
                  onChange={(e) => {
                    setNaohMolesInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Enter moles of NaOH (e.g. 0.0020)"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    fontSize: '0.85rem',
                    fontFamily: 'var(--font-mono)',
                    background: submitted ? 'var(--bg-secondary)' : 'var(--bg-card)',
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                  required
                />
                <select
                  aria-label="Step 2 unit"
                  disabled={submitted}
                  value={units.step2}
                  onChange={(e) => setUnits((p) => ({ ...p, step2: e.target.value as 'mol' | 'mmol' }))}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    background: 'var(--bg-card)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    minWidth: 68,
                  }}
                >
                  <option value="mol">mol</option>
                  <option value="mmol">mmol</option>
                </select>
              </div>
              <div style={helperCardStyle}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  n(NaOH) = M(NaOH) × V(NaOH in L) = {naohMolarity.toFixed(3)} × ({actualTitre.toFixed(2)} ÷ 1000)
                </div>
              </div>
              {renderFieldResult(
                'step2',
                `${expected.molesNaOH.toFixed(5)} mol (${(expected.molesNaOH * 1000).toFixed(2)} mmol)`
              )}
            </div>

            {/* 3. Moles of HCl */}
            <div>
              <label
                htmlFor="input-step3-hcl-moles"
                style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}
              >
                3. Moles of HCl (mol)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  id="input-step3-hcl-moles"
                  type="number"
                  step="any"
                  disabled={submitted}
                  value={hclMolesInput}
                  onChange={(e) => {
                    setHclMolesInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Enter moles of HCl (e.g. 0.0020)"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    fontSize: '0.85rem',
                    fontFamily: 'var(--font-mono)',
                    background: submitted ? 'var(--bg-secondary)' : 'var(--bg-card)',
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                  required
                />
                <select
                  aria-label="Step 3 unit"
                  disabled={submitted}
                  value={units.step3}
                  onChange={(e) => setUnits((p) => ({ ...p, step3: e.target.value as 'mol' | 'mmol' }))}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    background: 'var(--bg-card)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    minWidth: 68,
                  }}
                >
                  <option value="mol">mol</option>
                  <option value="mmol">mmol</option>
                </select>
              </div>
              <div style={helperCardStyle}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  n(HCl) = n(NaOH) using the 1:1 mole ratio in HCl + NaOH → NaCl + H₂O
                </div>
              </div>
              {renderFieldResult(
                'step3',
                `${expected.molesHCl.toFixed(5)} mol (${(expected.molesHCl * 1000).toFixed(2)} mmol)`
              )}
            </div>

            {/* 4. Unknown HCl Molarity */}
            <div>
              <label
                htmlFor="input-concentration"
                style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}
              >
                4. Unknown HCl Molarity (M)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  id="input-concentration"
                  type="number"
                  step="any"
                  disabled={submitted}
                  value={hclMolarityInput}
                  onChange={(e) => {
                    setHclMolarityInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Enter HCl molarity (e.g. 0.080)"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    fontSize: '0.85rem',
                    fontFamily: 'var(--font-mono)',
                    background: submitted ? 'var(--bg-secondary)' : 'var(--bg-card)',
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                  required
                />
                <select
                  aria-label="Step 4 unit"
                  disabled={submitted}
                  value={units.step4}
                  onChange={(e) => setUnits((p) => ({ ...p, step4: e.target.value as 'M' | 'N' }))}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    background: 'var(--bg-card)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    minWidth: 68,
                  }}
                >
                  <option value="M">M</option>
                  <option value="N">N</option>
                </select>
              </div>
              <div style={helperCardStyle}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  M(HCl) = [M(NaOH) × V(NaOH)] ÷ V(HCl) = n(HCl) ÷ 0.025 L
                </div>
              </div>
              {renderFieldResult('step4', `${expected.molarityHCl.toFixed(4)} M`)}
            </div>

            {/* 5. HCl Strength */}
            <div>
              <label
                htmlFor="input-step5-strength"
                style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 6 }}
              >
                5. HCl Strength (g/L)
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <input
                  id="input-step5-strength"
                  type="number"
                  step="any"
                  disabled={submitted}
                  value={hclStrengthInput}
                  onChange={(e) => {
                    setHclStrengthInput(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Enter strength in g/L (e.g. 2.92)"
                  style={{
                    flex: 1,
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    fontSize: '0.85rem',
                    fontFamily: 'var(--font-mono)',
                    background: submitted ? 'var(--bg-secondary)' : 'var(--bg-card)',
                    color: 'var(--text-primary)',
                    outline: 'none',
                  }}
                  required
                />
                <select
                  aria-label="Step 5 unit"
                  disabled={submitted}
                  value={units.step5}
                  onChange={(e) => setUnits((p) => ({ ...p, step5: e.target.value as 'g/L' | 'mg/mL' }))}
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--radius-md)',
                    border: '1.5px solid var(--border)',
                    background: 'var(--bg-card)',
                    color: 'var(--text-secondary)',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    minWidth: 68,
                  }}
                >
                  <option value="g/L">g/L</option>
                  <option value="mg/mL">mg/mL</option>
                </select>
              </div>
              <div style={helperCardStyle}>
                <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  Strength (g/L) = M(HCl) × 36.46 g/mol
                </div>
              </div>
              {renderFieldResult('step5', `${expected.strengthGPerL.toFixed(2)} g/L`)}
            </div>
          </div>
        </div>

        {/* Viva Voce — Conceptual Examination (5 Questions) */}
        <div className="glass-card" style={{ padding: '18px 20px', marginBottom: 16 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 10,
              gap: 8,
            }}
          >
            <h3
              style={{
                fontSize: '0.92rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                margin: 0,
              }}
            >
              <span>🎓</span>
              <span>{tDynamic('Viva Voce — Conceptual Examination')}</span>
            </h3>
            <span
              style={{
                fontSize: '0.68rem',
                fontWeight: 700,
                color: 'var(--accent-blue, #2563eb)',
                background: 'rgba(37, 99, 235, 0.1)',
                padding: '3px 8px',
                borderRadius: 6,
              }}
            >
              {submitted && vivaSummary
                ? `${vivaSummary.correctCount}/${vivaSummary.totalQuestions} (${vivaSummary.marks}/25)`
                : '5 Questions (25 Marks)'}
            </span>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.5, margin: '0 0 14px' }}>
            {tDynamic('Select the most accurate scientific answer for each question based on your laboratory observations.')}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {VIVA_QUESTIONS.map((q) => {
              const selectedIdx = vivaAnswers[q.id];
              const isCorrect = submitted && selectedIdx === q.correctIndex;
              const isWrong = submitted && selectedIdx !== undefined && selectedIdx !== q.correctIndex;

              return (
                <div
                  key={q.id}
                  style={{
                    padding: 12,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-inset, #f8fafc)',
                    border: submitted
                      ? isCorrect
                        ? '1.5px solid #059669'
                        : isWrong
                        ? '1.5px solid #dc2626'
                        : '1px solid var(--border)'
                      : '1px solid var(--border)',
                  }}
                >
                  <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8, lineHeight: 1.4 }}>
                    <span style={{ color: '#2563eb', fontWeight: 700, marginRight: 6 }}>
                      Q{q.id}.
                    </span>
                    {tDynamic(q.question)}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {q.options.map((opt, optIdx) => {
                      const isChosen = selectedIdx === optIdx;
                      const isOptionCorrect = submitted && optIdx === q.correctIndex;

                      let optBg = 'var(--bg-card, #ffffff)';
                      let optBorder = '1px solid var(--border, #cbd5e1)';
                      let optColor = 'var(--text-primary)';
                      let badgeBg = 'var(--bg-inset, #e2e8f0)';
                      let badgeColor = 'var(--text-secondary)';

                      if (!submitted) {
                        if (isChosen) {
                          optBg = 'rgba(37, 99, 235, 0.1)';
                          optBorder = '1.5px solid #2563eb';
                          optColor = '#1d4ed8';
                          badgeBg = '#2563eb';
                          badgeColor = '#ffffff';
                        }
                      } else {
                        if (isOptionCorrect) {
                          optBg = 'rgba(5, 150, 105, 0.12)';
                          optBorder = '1.5px solid #059669';
                          optColor = '#065f46';
                          badgeBg = '#059669';
                          badgeColor = '#ffffff';
                        } else if (isChosen && !isOptionCorrect) {
                          optBg = 'rgba(239, 68, 68, 0.12)';
                          optBorder = '1.5px solid #dc2626';
                          optColor = '#991b1b';
                          badgeBg = '#dc2626';
                          badgeColor = '#ffffff';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setVivaAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                          style={{
                            all: 'unset',
                            boxSizing: 'border-box',
                            width: '100%',
                            padding: '8px 11px',
                            borderRadius: 6,
                            background: optBg,
                            border: optBorder,
                            color: optColor,
                            fontSize: '0.78rem',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            cursor: submitted ? 'default' : 'pointer',
                          }}
                        >
                          <span
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: '50%',
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '0.68rem',
                              fontWeight: 700,
                              background: badgeBg,
                              color: badgeColor,
                              flexShrink: 0,
                            }}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span style={{ flex: 1 }}>{tDynamic(opt)}</span>
                          {submitted && isOptionCorrect && <span style={{ color: '#059669', fontWeight: 700 }}>✓</span>}
                          {submitted && isChosen && !isOptionCorrect && <span style={{ color: '#dc2626', fontWeight: 700 }}>✗</span>}
                        </button>
                      );
                    })}
                  </div>

                  {submitted && (
                    <div
                      style={{
                        marginTop: 8,
                        padding: '7px 10px',
                        borderRadius: 6,
                        fontSize: '0.74rem',
                        lineHeight: 1.4,
                        color: isCorrect ? '#065f46' : '#991b1b',
                        background: isCorrect ? 'rgba(5, 150, 105, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                        border: `1px solid ${isCorrect ? 'rgba(5, 150, 105, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                      }}
                    >
                      <strong>{isCorrect ? '✓ Correct (+5): ' : '✗ Incorrect (+0): '}</strong>
                      {tDynamic(q.explanation)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {validationError && (
          <div
            style={{
              marginBottom: 12,
              padding: '10px 14px',
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(220, 38, 38, 0.08)',
              border: '1px solid rgba(220, 38, 38, 0.28)',
              color: '#991b1b',
              fontSize: '0.78rem',
              fontWeight: 600,
            }}
          >
            {validationError}
          </div>
        )}

        {!submitted ? (
          <button
            id="btn-check-answer"
            type="submit"
            className="btn-primary"
            style={{ width: '100%', padding: '12px', fontSize: '0.88rem', fontWeight: 700 }}
          >
            {tDynamic('Check Calculations & Submit')}
          </button>
        ) : (
          <div className="glass-card" style={{ padding: '16px 20px', borderLeft: '4px solid #0284c7' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
              <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {tDynamic('Submission Graded')}
              </span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: 6, background: 'rgba(2, 132, 199, 0.1)', color: '#0369a1' }}>
                  Calculations: {calcSummary?.calculationMarks ?? 0}/35
                </span>
                <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: 6, background: 'rgba(37, 99, 235, 0.1)', color: '#1d4ed8' }}>
                  Viva Voce: {vivaSummary?.marks ?? 0}/25
                </span>
              </div>
            </div>
            <button
              id="btn-continue-results"
              type="button"
              className="btn-primary"
              onClick={handleContinue}
              style={{ width: '100%', padding: '12px', fontSize: '0.88rem', fontWeight: 700 }}
            >
              {tDynamic('View Results & Generate Report')} →
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default CalculationForm;
