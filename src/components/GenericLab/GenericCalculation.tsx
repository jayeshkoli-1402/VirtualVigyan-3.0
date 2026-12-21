/**
 * ═══════════════════════════════════════════════════════════════════
 *  GenericCalculation — Config-driven calculation form
 * ═══════════════════════════════════════════════════════════════════
 */

import React, { useState } from 'react';
import type { ExperimentConfig, ExperimentState, ExperimentAction } from '../../engine/experimentConfig';
import { validateCalculation } from '../../engine/scoringEngine';
import { useLanguage } from '../../i18n/LanguageContext';
import { TitrationGraph } from '../common/TitrationGraph';

type GenericCalculationProps = {
  config: ExperimentConfig;
  state: ExperimentState;
  dispatch: React.Dispatch<ExperimentAction>;
  hideFormulas?: boolean;
  onBackToLab?: () => void;
  persistedAnswers?: Record<string, string>;
  onPersistedAnswersChange?: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  persistedVivaAnswers?: Record<string, number>;
  onPersistedVivaAnswersChange?: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  persistedResults?: ReturnType<typeof validateCalculation> | null;
  onPersistedResultsChange?: React.Dispatch<React.SetStateAction<ReturnType<typeof validateCalculation> | null>>;
  persistedSubmitted?: boolean;
  onPersistedSubmittedChange?: React.Dispatch<React.SetStateAction<boolean>>;
};

const GenericCalculation: React.FC<GenericCalculationProps> = ({
  config,
  state,
  dispatch,
  hideFormulas = false,
  onBackToLab,
  persistedAnswers,
  onPersistedAnswersChange,
  persistedVivaAnswers,
  onPersistedVivaAnswersChange,
  persistedResults,
  onPersistedResultsChange,
  persistedSubmitted,
  onPersistedSubmittedChange,
}) => {
  const { t, tDynamic } = useLanguage();
  const [localAnswers, setLocalAnswers] = useState<Record<string, string>>({});
  const [localVivaAnswers, setLocalVivaAnswers] = useState<Record<string, number>>({});
  const [localResults, setLocalResults] = useState<ReturnType<typeof validateCalculation> | null>(null);
  const [localSubmitted, setLocalSubmitted] = useState(false);

  const answers = persistedAnswers ?? localAnswers;
  const setAnswers = onPersistedAnswersChange ?? setLocalAnswers;
  const vivaAnswers = persistedVivaAnswers ?? localVivaAnswers;
  const setVivaAnswers = onPersistedVivaAnswersChange ?? setLocalVivaAnswers;
  const results = persistedResults !== undefined ? persistedResults : localResults;
  const setResults = onPersistedResultsChange ?? setLocalResults;
  const submitted = persistedSubmitted ?? localSubmitted;
  const setSubmitted = onPersistedSubmittedChange ?? setLocalSubmitted;

  const [validationError, setValidationError] = useState<string | null>(null);

  const calcConfig = config.calculation;
  if (!calcConfig) return null;

  const handleSubmit = () => {
    // Validate that all calculation fields are answered
    for (const field of calcConfig.fields) {
      if (answers[field.id] === undefined || answers[field.id].trim() === '') {
        setValidationError(`Please answer all questions before submitting (${field.label}).`);
        return;
      }
    }

    // Validate that all viva questions (if present) are answered
    if (config.viva?.questions && config.viva.questions.length > 0) {
      for (let i = 0; i < config.viva.questions.length; i++) {
        const q = config.viva.questions[i];
        if (vivaAnswers[q.id] === undefined) {
          setValidationError(`Please answer all viva voce questions before submitting (Q${i + 1} unanswered).`);
          return;
        }
      }
    }

    setValidationError(null);

    const numericAnswers: Record<string, number> = {};
    for (const field of calcConfig.fields) {
      numericAnswers[field.id] = parseFloat(answers[field.id] ?? '0') || 0;
    }
    for (const [qId, optIdx] of Object.entries(vivaAnswers)) {
      numericAnswers[`viva_${qId}`] = optIdx;
    }

    const validationResults = validateCalculation(config, state, numericAnswers);
    setResults(validationResults);
    setSubmitted(true);

    // Dispatch to state
    dispatch({
      type: 'SUBMIT_CALCULATION',
      payload: { answers: numericAnswers },
    });
  };

  return (
    <div style={{
      maxWidth: config.id === 'conductometric-titration' ? 880 : 560,
      width: '100%',
      margin: '0 auto',
      padding: '16px 12px 100px 12px',
      animation: 'fadeIn 0.3s ease-out',
    }}>
      {onBackToLab && (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <button
            type="button"
            id="btn-back-to-lab"
            onClick={onBackToLab}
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
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent)';
              e.currentTarget.style.color = 'var(--accent)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border)';
              e.currentTarget.style.color = 'var(--text-primary)';
            }}
          >
            <span>←</span>
            <span>{t('lab.backToLab', 'Back to Lab')}</span>
          </button>
          <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 500 }}>
            {t('lab.progressPreservedHint', 'Your lab observations & progress are preserved')}
          </span>
        </div>
      )}

      {/* Title */}
      <div className="glass-card" style={{ padding: '20px 24px', marginBottom: 16 }}>
        <h2 style={{
          fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)',
          marginBottom: 6,
        }}>
          {tDynamic(calcConfig.title)}
        </h2>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          {tDynamic(calcConfig.instruction)}
        </p>

        {/* Real Mathematical Fraction Typography for Formulas (or Concealed Notice) */}
        {hideFormulas ? (
          <div style={{
            marginTop: 14,
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(220, 38, 38, 0.04))',
            border: '1.5px solid rgba(239, 68, 68, 0.25)',
          }}>
            <div style={{
              fontSize: '0.82rem',
              fontWeight: 700,
              color: '#dc2626',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              marginBottom: 4,
            }}>
              <span>🔒</span>
              <span>Formula Guide Concealed (Assessment Mode)</span>
            </div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Your instructor has withheld worked formula aids for this assessment. Calculate the results using standard stoichiometry principles.
            </div>
          </div>
        ) : calcConfig.formulas && calcConfig.formulas.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 14 }}>
            {calcConfig.formulas.map((form, idx) => (
              <div
                key={idx}
                style={{
                  background: 'var(--bg-inset, #f8fafc)',
                  padding: '16px 18px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border, #cbd5e1)',
                  boxShadow: 'var(--shadow-xs)',
                }}
              >
                {form.label && (
                  <div style={{
                    fontSize: '0.86rem',
                    fontWeight: 700,
                    color: 'var(--accent-blue, #2563eb)',
                    marginBottom: 10,
                  }}>
                    {tDynamic(form.label)}
                  </div>
                )}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  fontFamily: 'var(--font-mono, ui-monospace, monospace)',
                  fontSize: '0.98rem',
                  color: 'var(--text-primary)',
                  overflowX: 'auto',
                  padding: '4px 0',
                }}>
                  <span style={{ fontWeight: 800, fontSize: '1.15rem', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                    {form.symbol} =
                  </span>
                  {form.bracketed && (
                    <span style={{ fontSize: '1.6rem', fontWeight: 300, color: 'var(--text-secondary)', lineHeight: 1 }}>
                      [
                    </span>
                  )}
                  <div style={{
                    display: 'inline-flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    verticalAlign: 'middle',
                  }}>
                    <div style={{
                      padding: '0 12px 4px 12px',
                      borderBottom: '2px solid currentColor',
                      textAlign: 'center',
                      whiteSpace: 'nowrap',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                    }}>
                      {form.numerator}
                    </div>
                    <div style={{
                      padding: '4px 12px 0 12px',
                      textAlign: 'center',
                      whiteSpace: 'nowrap',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                    }}>
                      {form.denominator}
                    </div>
                  </div>
                  {form.bracketed && (
                    <span style={{ fontSize: '1.6rem', fontWeight: 300, color: 'var(--text-secondary)', lineHeight: 1 }}>
                      ]
                    </span>
                  )}
                  {form.multiplier && (
                    <span style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)', whiteSpace: 'nowrap' }}>
                      {form.multiplier}
                    </span>
                  )}
                  {form.unit && (
                    <span style={{
                      fontSize: '0.85rem',
                      fontWeight: 600,
                      color: 'var(--text-secondary)',
                      whiteSpace: 'nowrap',
                    }}>
                      {renderChemicalSubscripts(form.unit)}
                    </span>
                  )}
                </div>
                {form.notes && (
                  <div style={{
                    fontSize: '0.80rem',
                    fontWeight: 500,
                    color: 'var(--text-secondary)',
                    lineHeight: 1.5,
                    marginTop: 10,
                    borderTop: '1px solid var(--border, rgba(148, 163, 184, 0.3))',
                    paddingTop: 8,
                    whiteSpace: 'pre-line',
                  }}>
                    {renderChemicalSubscripts(form.notes)}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : null}

        {!hideFormulas && config.id === 'dissolved-oxygen-winkler' && (
          <div style={{
            marginTop: 12,
            padding: '12px 14px',
            borderRadius: 'var(--radius-md)',
            background: 'rgba(2, 132, 199, 0.06)',
            border: '1px solid rgba(2, 132, 199, 0.25)',
            fontSize: '0.77rem',
            color: 'var(--text-secondary)',
            lineHeight: 1.55,
          }}>
            <div style={{ fontWeight: 700, color: '#0369a1', marginBottom: 6 }}>
              {tDynamic('Burette Readings & Step-by-Step Substitution')}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.74rem', color: 'var(--text-primary)', display: 'flex', flexDirection: 'column', gap: 3 }}>
              <div>• {tDynamic('Initial Burette Reading = V₁, Final Burette Reading = V₂ reading')}</div>
              <div>• <strong>{tDynamic('Titre Volume (V₂) = Final reading − Initial reading')}</strong> {tDynamic('(equals Final reading when V₁ = 0.00 mL)')}</div>
              <div>• {tDynamic('Given: N = 0.02 N Na₂S₂O₃, V_sample = 200 mL, V₂ = actual titre volume (mL)')}</div>
              <div>• <strong>{tDynamic('Simplified Formula: DO = 0.8 × V₂ mg/L')}</strong></div>
              <div style={{ marginTop: 4, paddingTop: 4, borderTop: '1px dashed rgba(2, 132, 199, 0.25)', color: '#0369a1' }}>
                {tDynamic('Demonstration Example (V₂ = 7.8 mL): DO = (7.8 × 0.02 × 8 × 1000) / 200 = 0.8 × 7.8 = 6.24 mg/L (ppm)')}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Recorded values */}
      <div className="glass-card" style={{ padding: '16px 20px', marginBottom: 16 }}>
        <div style={{
          fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)',
          textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8,
        }}>
          {calcConfig.recordedValuesTitle ? tDynamic(calcConfig.recordedValuesTitle) : t('calc.recordedValues', 'Recorded Values')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {calcConfig.recordedValues ? (
            calcConfig.recordedValues.map((item, idx) => {
              const isWinkler = config.id === 'dissolved-oxygen-winkler';
              const isMasked = item.key
                ? isWinkler
                  ? (!submitted && Boolean(calcConfig.hideRecordedValueKeys?.includes(item.key)))
                  : (calcConfig.hideRecordedValueKeys?.includes(item.key) || ['volumeA', 'volumeB', 'volumeY', 'volumeZ', 'volumeAdded'].includes(item.key))
                : false;
              const rawVal = item.key
                ? (isWinkler && item.key === 'dissolvedOxygen' && submitted
                    ? (state.variables['dissolvedOxygen'] ?? (parseFloat(answers['dissolvedOxygen'] ?? '') || item.value))
                    : (state.variables[item.key] ?? item.value))
                : item.value;
              let formattedVal: string;
              if (typeof rawVal === 'number') {
                formattedVal = item.decimals !== undefined ? rawVal.toFixed(item.decimals) : rawVal.toString();
              } else if (rawVal !== undefined && rawVal !== null) {
                formattedVal = tDynamic(String(rawVal));
              } else {
                formattedVal = '—';
              }
              const displayVal = item.unit ? `${formattedVal} ${item.unit}` : formattedVal;

              return (
                <div key={idx} style={{
                  display: 'flex', justifyContent: 'space-between',
                  fontSize: '0.8rem', padding: '4px 0',
                  borderBottom: '1px solid var(--border)',
                }}>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {tDynamic(item.label)}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: isMasked ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                    {isMasked ? t('calc.recordedByStudent', '— (Recorded by student)') : displayVal}
                  </span>
                </div>
              );
            })
          ) : (
            Object.entries(state.variables)
              .filter(([key]) => !key.startsWith('_') && !['stopcockOpen', 'maxFlowRate', 'pAlkalinity', 'mAlkalinity', 'mineralAcidity', 'totalAcidity', 'unswirledVolume', 'titrationOvershootMl'].includes(key))
              .map(([key, value]) => {
                const isMasked = calcConfig.hideRecordedValueKeys?.includes(key) || ['volumeA', 'volumeB', 'volumeY', 'volumeZ', 'volumeAdded'].includes(key);
                return (
                  <div key={key} style={{
                    display: 'flex', justifyContent: 'space-between',
                    fontSize: '0.8rem', padding: '4px 0',
                    borderBottom: '1px solid var(--border)',
                  }}>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      {formatVariableName(key)}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600, color: isMasked ? 'var(--text-muted)' : 'inherit' }}>
                      {isMasked ? '— (Recorded by student)' : typeof value === 'number' ? value.toFixed(2) : value}
                    </span>
                  </div>
                );
              })
          )}
        </div>
      </div>

      {/* Comparative Observation Table, Calcium Stearate Scum Explanation & Conclusion (soap-cleaning-action) */}
      {config.id === 'soap-cleaning-action' && (() => {
        const dropsSoft = Math.round(state.variables['dropsSoft'] ?? 0);
        const dropsHard = Math.round(state.variables['dropsHard'] ?? 0);
        const diffDrops = Math.max(0, dropsHard - dropsSoft);
        const pctIncrease = dropsSoft > 0 ? ((diffDrops / dropsSoft) * 100).toFixed(1) : '0.0';
        const waterVol = state.variables['waterVolume'] ?? 10;

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 16 }}>
            <div className="glass-card" style={{ padding: '16px 20px' }}>
              <div style={{
                fontSize: '0.7rem',
                fontWeight: 700,
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 10,
              }}>
                {tDynamic('Comparative Observation Table (Soft Water vs Hard Water)')}
              </div>
              <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.76rem', textAlign: 'left', minWidth: 560 }}>
                  <thead>
                    <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                      <th style={{ padding: '8px 10px', fontWeight: 700 }}>{tDynamic('Test Tube')}</th>
                      <th style={{ padding: '8px 10px', fontWeight: 700 }}>{tDynamic('Water Sample')}</th>
                      <th style={{ padding: '8px 10px', fontWeight: 700 }}>{tDynamic('Volume')}</th>
                      <th style={{ padding: '8px 10px', fontWeight: 700 }}>{tDynamic('Soap Drops Added')}</th>
                      <th style={{ padding: '8px 10px', fontWeight: 700 }}>{tDynamic('Scum / Precipitate')}</th>
                      <th style={{ padding: '8px 10px', fontWeight: 700 }}>{tDynamic('Lather & Inference')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '8px 10px', fontWeight: 700, color: '#0284c7' }}>Tube A</td>
                      <td style={{ padding: '8px 10px' }}>{tDynamic('Soft Water (Distilled Water)')}</td>
                      <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)' }}>{waterVol} mL</td>
                      <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{dropsSoft} {tDynamic('drops')}</td>
                      <td style={{ padding: '8px 10px', color: '#10b981', fontWeight: 600 }}>{tDynamic('None (clear solution)')}</td>
                      <td style={{ padding: '8px 10px' }}>{tDynamic('Thick, persistent lather formed with very little soap; soap cleans effectively.')}</td>
                    </tr>
                    <tr>
                      <td style={{ padding: '8px 10px', fontWeight: 700, color: '#d97706' }}>Tube B</td>
                      <td style={{ padding: '8px 10px' }}>{tDynamic('Hard Water (CaCl₂ Solution)')}</td>
                      <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)' }}>{waterVol} mL</td>
                      <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{dropsHard} {tDynamic('drops')}</td>
                      <td style={{ padding: '8px 10px', color: '#d97706', fontWeight: 600 }}>{tDynamic('White curdy precipitate (Ca-stearate)')}</td>
                      <td style={{ padding: '8px 10px' }}>{tDynamic('Initial soap wasted as insoluble scum; persistent lather appears only after Ca²⁺ ions are precipitated.')}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="glass-card" style={{ padding: '16px 20px', borderLeft: '4px solid #f59e0b' }}>
              <div style={{
                fontSize: '0.72rem',
                fontWeight: 700,
                color: '#d97706',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: 6,
              }}>
                {tDynamic('Why Scum Forms in Hard Water (Chemical Mechanism)')}
              </div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: '0 0 8px' }}>
                {tDynamic('Soaps are sodium or potassium salts of long-chain fatty acids (such as sodium stearate, C₁₇H₃₅COONa). In hard water containing dissolved Ca²⁺ (or Mg²⁺) ions, soap ions react with Ca²⁺ to form insoluble calcium stearate, which separates out as white curdy scum instead of forming lather:')}
              </p>
              <div style={{
                padding: '8px 12px',
                borderRadius: 8,
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                marginBottom: 8,
              }}>
                2C₁₇H₃₅COONa(aq) + CaCl₂(aq) → Ca(C₁₇H₃₅COO)₂(s)↓ + 2NaCl(aq)
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                <strong style={{ color: 'var(--text-primary)' }}>{tDynamic('Experimental Conclusion')}:</strong>{' '}
                {dropsSoft > 0 && dropsHard > 0
                  ? tDynamic(
                      `In this experiment, Hard Water required ${dropsHard} drops of 1% soap solution compared to ${dropsSoft} drops for Soft Water — an extra consumption of ${diffDrops} drops (${pctIncrease}% increase) before forming stable lather. Thus, soft water gives persistent lather easily and supports better cleaning, whereas hard water wastes soap as insoluble calcium stearate scum.`
                    )
                  : tDynamic('Soft water forms stable lather with far fewer soap drops and zero scum, whereas hard water consumes extra soap to precipitate Ca²⁺ ions as insoluble calcium stearate before lather forms.')}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Conductometric Titration Observation Table, Live V-Curve Graph & Summary */}
      {config.id === 'conductometric-titration' && (() => {
        const readings = ((state.apparatusProps['conductivity-bridge']?.readings as Array<{ v: number; g: number }>) ?? [])
          .slice()
          .sort((a, b) => a.v - b.v);
        const minPt = readings.length > 0
          ? readings.reduce((best, cur) => (cur.g < best.g ? cur : best), readings[0])
          : null;

        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 16 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
                gap: 14,
                alignItems: 'start',
              }}
            >
              <div className="glass-card" style={{ padding: '16px 18px' }}>
                <div style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  marginBottom: 10,
                }}>
                  {tDynamic('Observation Table: Conductance vs Volume of 0.1 N NaOH Added')}
                </div>

                {readings.length === 0 ? (
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', padding: '8px 0' }}>
                    {tDynamic('No conductance readings recorded yet. Return to the lab to record initial and incremental titration readings.')}
                  </div>
                ) : (
                  <div style={{ overflowX: 'auto', maxHeight: 280, overflowY: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.75rem', textAlign: 'left', minWidth: 320 }}>
                      <thead style={{ position: 'sticky', top: 0, zIndex: 2 }}>
                        <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                          <th style={{ padding: '7px 8px', fontWeight: 700 }}>#</th>
                          <th style={{ padding: '7px 8px', fontWeight: 700 }}>{tDynamic('Volume (mL)')}</th>
                          <th style={{ padding: '7px 8px', fontWeight: 700 }}>{tDynamic('G (mS/cm)')}</th>
                          <th style={{ padding: '7px 8px', fontWeight: 700 }}>{tDynamic('Trend')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {readings.map((pt, idx) => {
                          const isMin = minPt !== null && pt.v === minPt.v && pt.g === minPt.g;
                          const ionicNote = isMin
                            ? tDynamic('Equivalence Minimum')
                            : minPt && pt.v < minPt.v
                              ? tDynamic('H⁺ → Na⁺ (Falling)')
                              : tDynamic('Excess OH⁻ (Rising)');
                          return (
                            <tr
                              key={idx}
                              style={{
                                borderBottom: '1px solid var(--border)',
                                background: isMin ? 'rgba(16, 185, 129, 0.10)' : undefined,
                              }}
                            >
                              <td style={{ padding: '6px 8px', fontFamily: 'var(--font-mono)' }}>{idx + 1}</td>
                              <td style={{ padding: '6px 8px', fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{pt.v.toFixed(1)}</td>
                              <td style={{ padding: '6px 8px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: isMin ? '#059669' : '#2563eb' }}>
                                {pt.g.toFixed(2)}
                              </td>
                              <td style={{ padding: '6px 8px', color: isMin ? '#059669' : 'var(--text-secondary)', fontWeight: isMin ? 700 : 500 }}>
                                {ionicNote}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {readings.length >= 2 && (
                <TitrationGraph type="conductometric" dataPoints={readings} width={440} height={260} />
              )}
            </div>

            {minPt && (
              <div className="glass-card" style={{ padding: '14px 18px', borderLeft: '4px solid #3b82f6' }}>
                <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  <strong style={{ color: 'var(--text-primary)' }}>{tDynamic('Equivalence Summary')}:</strong>{' '}
                  {tDynamic(
                    `Recorded minimum conductance is ${minPt.g.toFixed(2)} mS/cm near V_NaOH = ${minPt.v.toFixed(1)} mL, dividing the fast-H⁺ falling arm from the excess-OH⁻ rising arm.`
                  )}
                </div>
              </div>
            )}
          </div>
        );
      })()}

      {/* Observation & Inference Matrix (when configured on the experiment; omitted on reactivity-of-metals Calculation page) */}
      {config.id !== 'reactivity-of-metals' && calcConfig.observationMatrix && calcConfig.observationMatrix.length > 0 && (
        <div className="glass-card" style={{ padding: '16px 20px', marginBottom: 16 }}>
          <div style={{
            fontSize: '0.7rem',
            fontWeight: 600,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: 10,
          }}>
            {t('calc.observationMatrixTitle', 'Observation & Inference Matrix')}
          </div>
          <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 8 }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.73rem', textAlign: 'left', minWidth: 780 }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>{tDynamic('Reaction #')}</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--text-secondary)' }}>{tDynamic('Chemicals Used')}</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--text-secondary)' }}>{tDynamic('Initial Appearance')}</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--text-secondary)' }}>{tDynamic('Experimental Observation')}</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--text-secondary)' }}>{tDynamic('Final Appearance')}</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--text-secondary)' }}>{tDynamic('Chemical Equation')}</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--text-secondary)' }}>{tDynamic('Inference')}</th>
                  <th style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--text-secondary)' }}>{tDynamic('Reaction Classification')}</th>
                </tr>
              </thead>
              <tbody>
                {calcConfig.observationMatrix.map((row, idx) => {
                  const linkedResult = submitted && row.relatedFieldId
                    ? results?.find((r) => r.fieldId === row.relatedFieldId)
                    : undefined;
                  return (
                    <tr
                      key={row.reactionNo || idx}
                      style={{
                        borderBottom: idx < (calcConfig.observationMatrix?.length ?? 0) - 1 ? '1px solid var(--border)' : 'none',
                        verticalAlign: 'top',
                      }}
                    >
                      <td style={{ padding: '8px 10px', fontWeight: 700, color: 'var(--accent-blue, #2563eb)', whiteSpace: 'nowrap' }}>
                        {tDynamic(row.reactionNo)}
                      </td>
                      <td style={{ padding: '8px 10px', fontWeight: 600, color: 'var(--text-primary)' }}>
                        {tDynamic(row.chemicalsUsed)}
                      </td>
                      <td style={{ padding: '8px 10px', color: 'var(--text-secondary)' }}>
                        {tDynamic(row.initialAppearance)}
                      </td>
                      <td style={{ padding: '8px 10px', color: 'var(--text-primary)' }}>
                        {tDynamic(row.experimentalObservation)}
                      </td>
                      <td style={{ padding: '8px 10px', color: 'var(--text-secondary)' }}>
                        {tDynamic(row.finalAppearance)}
                      </td>
                      <td style={{ padding: '8px 10px', fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: '#0369a1' }}>
                        {row.equation}
                      </td>
                      <td style={{ padding: '8px 10px', color: 'var(--text-secondary)' }}>
                        {tDynamic(row.inference)}
                      </td>
                      <td style={{ padding: '8px 10px', fontWeight: 600 }}>
                        {submitted ? (
                          <span style={{ color: linkedResult?.correct ? '#059669' : '#0284c7' }}>
                            {tDynamic(row.classification)}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontStyle: 'italic', fontWeight: 400 }}>
                            {tDynamic('Identify below first')}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Input fields */}
      <div className="glass-card" style={{ padding: '16px 20px', marginBottom: 16 }}>
        <div style={{
          fontSize: '0.7rem', fontWeight: 600, color: 'var(--text-muted)',
          textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 12,
        }}>
          {calcConfig.sectionTitle ? tDynamic(calcConfig.sectionTitle) : t('calc.yourCalculation', 'Your Calculation')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {calcConfig.fields.map((field, fIdx) => {
            const result = results?.find(r => r.fieldId === field.id);
            const isFirstInSection = field.section && (fIdx === 0 || calcConfig.fields[fIdx - 1]?.section !== field.section);
            const fieldMaxMarks = (() => {
              for (const cat of config.scoring) {
                if (cat.evaluator.type === 'calculationCorrect' && cat.evaluator.fieldId === field.id) {
                  return cat.maxPoints;
                }
                if (cat.evaluator.type === 'multiCheck') {
                  const hit = cat.evaluator.checks.find(c => c.calcFieldId === field.id);
                  if (hit) return hit.points;
                }
              }
              return 5;
            })();

            return (
              <div key={field.id}>
                {isFirstInSection && (
                  <div style={{
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    color: '#2563eb',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    marginTop: fIdx > 0 ? 16 : 4,
                    marginBottom: 10,
                    paddingBottom: 4,
                    borderBottom: '1.5px solid rgba(37, 99, 235, 0.25)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}>
                    <span>📝</span>
                    <span>{tDynamic(field.section!)}</span>
                  </div>
                )}

                <label style={{
                  display: 'block', fontSize: '0.78rem', fontWeight: 600,
                  color: 'var(--text-primary)', marginBottom: 6,
                }}>
                  {tDynamic(field.label)}
                </label>

                {field.options && field.options.length > 0 ? (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: field.options.length === 2 ? '1fr 1fr' : '1fr',
                    gap: 8,
                    marginTop: 4,
                  }}>
                    {field.options.map((opt, optIdx) => {
                      const optVal = (optIdx + 1).toString();
                      const isSelected = answers[field.id] === optVal;
                      const isLeftAlignedOptions = config.id === 'properties-acids-bases' || config.id === 'properties-acetic-acid' || config.id === 'soap-cleaning-action' || config.id === 'types-of-reactions' || config.id === 'reactivity-of-metals' || config.id === 'mixture-compound-iron-sulphur' || config.id === 'true-solution-colloid-suspension';
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => {
                            setAnswers({ ...answers, [field.id]: optVal });
                            if (validationError) setValidationError(null);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: isLeftAlignedOptions ? 'flex-start' : 'center',
                            gap: isLeftAlignedOptions ? 10 : 8,
                            padding: '10px 14px',
                            borderRadius: 'var(--radius-md)',
                            border: `1.5px solid ${
                              isSelected ? '#2563eb' : 'var(--border, #cbd5e1)'
                            }`,
                            background: isSelected ? 'rgba(37, 99, 235, 0.12)' : 'var(--bg-card)',
                            color: isSelected ? '#1d4ed8' : 'var(--text-primary)',
                            textAlign: isLeftAlignedOptions ? 'left' : 'center',
                            fontSize: '0.8rem',
                            fontWeight: isSelected ? 700 : 500,
                            cursor: submitted ? 'default' : 'pointer',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            background: isSelected ? '#2563eb' : 'var(--bg-secondary)',
                            color: isSelected ? '#ffffff' : 'var(--text-secondary)',
                            flexShrink: 0,
                          }}>
                            {optIdx + 1}
                          </span>
                          <span style={{ lineHeight: 1.3 }}>{tDynamic(opt)}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <input
                      type="number"
                      step="any"
                      placeholder={field.placeholder ? tDynamic(field.placeholder) : t('calc.enterValue', 'Enter value...')}
                      value={answers[field.id] ?? ''}
                      onChange={e => {
                        setAnswers({ ...answers, [field.id]: e.target.value });
                        if (validationError) setValidationError(null);
                      }}
                      disabled={submitted}
                      style={{
                        flex: 1,
                        padding: '8px 12px',
                        borderRadius: 'var(--radius-md)',
                        border: `1.5px solid ${
                          result ? (result.correct ? '#059669' : '#dc2626') : 'var(--border)'
                        }`,
                        fontSize: '0.85rem',
                        fontFamily: 'var(--font-mono)',
                        background: submitted ? 'var(--bg-secondary)' : 'var(--bg-card)',
                        color: 'var(--text-primary)',
                        outline: 'none',
                      }}
                    />
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', minWidth: 30 }}>
                      {field.unit}
                    </span>
                  </div>
                )}

                {/* Optional helper text & example explaining how to find this value */}
                {field.helperText && (
                  <div style={{
                    fontSize: '0.74rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.45,
                    marginTop: 6,
                    padding: '6px 10px',
                    borderRadius: 'var(--radius-sm)',
                    background: 'var(--bg-inset, rgba(148, 163, 184, 0.08))',
                    border: '1px solid var(--border, rgba(148, 163, 184, 0.25))',
                  }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                      {tDynamic(field.helperText)}
                    </div>
                    {field.helperExample && (
                      <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 2 }}>
                        {tDynamic(field.helperExample)}
                      </div>
                    )}
                  </div>
                )}

                {/* Result feedback */}
                {result && (
                  <div style={{
                    marginTop: 8,
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    background: result.correct ? 'rgba(5, 150, 105, 0.08)' : 'rgba(220, 38, 38, 0.08)',
                    border: `1.5px solid ${result.correct ? '#059669' : '#dc2626'}`,
                    fontSize: '0.78rem',
                    color: result.correct ? '#065f46' : '#991b1b',
                    lineHeight: 1.5,
                  }}>
                    {result.correct ? (
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700, marginBottom: 4 }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span>✓</span>
                            <span>
                              {field.options && field.options.length > 0
                                ? `${t('common.correct', 'Correct!')} (${tDynamic(field.options[Math.round(result.expectedValue) - 1] || `Option ${result.expectedValue}`)})`
                                : field.expectedRangeLabel
                                ? t('calc.correctRange', 'Correct — within acceptable experimental range')
                                : `${t('common.correct', 'Correct!')} (${result.expectedValue.toFixed(2)} ${field.unit})`}
                            </span>
                          </span>
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            color: '#059669',
                            background: 'rgba(5, 150, 105, 0.15)',
                            padding: '2px 6px',
                            borderRadius: 4,
                          }}>
                            +{fieldMaxMarks} / {fieldMaxMarks} {tDynamic('Marks')}
                          </span>
                        </div>
                        {result.explanation && (
                          <div style={{ fontSize: '0.75rem', marginTop: 4, color: '#065f46', lineHeight: 1.4 }}>
                            {tDynamic(result.explanation)}
                          </div>
                        )}
                        {field.expectedRangeLabel && (
                          <div style={{ fontSize: '0.74rem', marginTop: 3, color: '#047857' }}>
                            {t('calc.expectedRange', 'Expected range')}: <strong>{field.expectedRangeLabel}</strong>
                          </div>
                        )}
                      </div>
                    ) : (
                      <>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700, color: '#dc2626', marginBottom: 4 }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span>✗</span>
                            <span>
                              {field.options && field.options.length > 0
                                ? `${t('common.incorrect', 'Incorrect')} (${answers[field.id] ? `${tDynamic(field.options[parseInt(answers[field.id], 10) - 1] || `Option ${answers[field.id]}`)}` : tDynamic('No answer')} — ${tDynamic('Expected')}: ${tDynamic(field.options[Math.round(result.expectedValue) - 1] || `Option ${result.expectedValue}`)})`
                                : field.expectedRangeLabel
                                ? t('calc.outsideRange', 'Outside acceptable experimental range')
                                : `${t('common.incorrect', 'Incorrect')} (${answers[field.id] || '0'} ${field.unit} — ${t('calc.expectedRange', 'Expected')}: ${result.expectedValue.toFixed(2)} ${field.unit})`}
                            </span>
                          </span>
                          <span style={{
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            color: '#dc2626',
                            background: 'rgba(220, 38, 38, 0.15)',
                            padding: '2px 6px',
                            borderRadius: 4,
                          }}>
                            0 / {fieldMaxMarks} {tDynamic('Marks')}
                          </span>
                        </div>
                        {(result.incorrectExplanation || result.explanation) ? (
                          <div style={{ fontSize: '0.75rem', marginTop: 4, color: '#991b1b', lineHeight: 1.4 }}>
                            {tDynamic(result.incorrectExplanation || result.explanation)}
                          </div>
                        ) : (
                          <div style={{
                            padding: '8px 10px',
                            background: 'var(--bg-card)',
                            borderRadius: 6,
                            border: '1px solid rgba(220, 38, 38, 0.2)',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.72rem',
                            color: 'var(--text-secondary)',
                            whiteSpace: 'pre-line',
                          }}>
                            <div style={{ fontSize: '0.65rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 2 }}>
                              {t('calc.workedSolution', 'Worked Solution')}:
                            </div>
                            {result.workedFormula}
                          </div>
                        )}
                        {field.expectedRangeLabel && (
                          <div style={{ fontSize: '0.74rem', color: '#b91c1c', marginTop: 4 }}>
                            {t('calc.yourCalculation', 'You entered')}: <strong>{answers[field.id] || '0'} {field.unit}</strong> — {t('calc.expectedRange', 'Expected range')}: <strong>{field.expectedRangeLabel}</strong>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Viva Voce Conceptual Examination Section ── */}
      {config.viva?.questions && config.viva.questions.length > 0 && (
        <div className="glass-card" style={{ padding: '20px 24px', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 style={{
              fontSize: '0.95rem',
              fontWeight: 700,
              color: 'var(--text-primary)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              margin: 0,
            }}>
              <span>🎓</span>
              <span>{config.viva.title ? tDynamic(config.viva.title) : 'Viva Voce — Conceptual Examination'}</span>
            </h3>
            <span style={{
              fontSize: '0.68rem',
              fontWeight: 700,
              color: 'var(--accent-blue, #2563eb)',
              background: 'rgba(37, 99, 235, 0.1)',
              padding: '3px 8px',
              borderRadius: 6,
            }}>
              {config.viva.questions.length} Questions ({(() => {
                const vivaRubric = config.scoring.find(c => c.evaluator.type === 'vivaQuiz');
                return vivaRubric ? `${vivaRubric.maxPoints} Marks` : 'Conceptual Practice';
              })()})
            </span>
          </div>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.5, marginBottom: 16 }}>
            Select the most accurate scientific answer for each question based on your laboratory observations.
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {config.viva.questions.map((q, qIdx) => {
              const selectedIdx = vivaAnswers[q.id];
              const isSubmitted = submitted;
              const isCorrect = isSubmitted && selectedIdx === q.correctIndex;
              const isWrong = isSubmitted && selectedIdx !== undefined && selectedIdx !== q.correctIndex;
              const isUnanswered = isSubmitted && selectedIdx === undefined;

              return (
                <div
                  key={q.id}
                  style={{
                    padding: 14,
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-inset, #f8fafc)',
                    border: isSubmitted
                      ? isCorrect
                        ? '1.5px solid #059669'
                        : isWrong || isUnanswered
                        ? '1.5px solid #dc2626'
                        : '1px solid var(--border)'
                      : '1px solid var(--border)',
                  }}
                >
                  <div style={{
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    color: 'var(--text-primary)',
                    marginBottom: 10,
                    lineHeight: 1.4,
                  }}>
                    <span style={{ color: 'var(--accent-blue, #2563eb)', fontWeight: 700, marginRight: 6 }}>
                      Q{qIdx + 1}.
                    </span>
                    {tDynamic(q.question)}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                    {q.options.map((opt, optIdx) => {
                      const isChosen = selectedIdx === optIdx;
                      const isOptionCorrect = isSubmitted && optIdx === q.correctIndex;

                      let optBg = 'var(--bg-card, #ffffff)';
                      let optBorder = '1px solid var(--border, #cbd5e1)';
                      let optColor = 'var(--text-primary)';

                      if (!isSubmitted) {
                        if (isChosen) {
                          optBg = 'rgba(37, 99, 235, 0.1)';
                          optBorder = '1.5px solid #2563eb';
                          optColor = '#1d4ed8';
                        }
                      } else {
                        if (isOptionCorrect) {
                          optBg = 'rgba(5, 150, 105, 0.12)';
                          optBorder = '1.5px solid #059669';
                          optColor = '#065f46';
                        } else if (isChosen && !isOptionCorrect) {
                          optBg = 'rgba(239, 68, 68, 0.12)';
                          optBorder = '1.5px solid #dc2626';
                          optColor = '#991b1b';
                        }
                      }

                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={submitted}
                          onClick={() => setVivaAnswers(prev => ({ ...prev, [q.id]: optIdx }))}
                          style={{
                            all: 'unset',
                            cursor: submitted ? 'default' : 'pointer',
                            padding: '8px 12px',
                            borderRadius: 6,
                            background: optBg,
                            border: optBorder,
                            color: optColor,
                            fontSize: '0.78rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'flex-start',
                            textAlign: 'left',
                            gap: 8,
                            boxSizing: 'border-box',
                            width: '100%',
                            transition: 'all 0.15s ease',
                          }}
                        >
                          <span style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 20,
                            height: 20,
                            borderRadius: '50%',
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            background: isChosen ? '#2563eb' : 'var(--bg-inset, #e2e8f0)',
                            color: isChosen ? '#fff' : 'var(--text-secondary)',
                            flexShrink: 0,
                          }}>
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span style={{ flex: 1 }}>{tDynamic(opt)}</span>
                          {isSubmitted && isOptionCorrect && <span style={{ color: '#059669', fontWeight: 700 }}>✓</span>}
                          {isSubmitted && isChosen && !isOptionCorrect && <span style={{ color: '#dc2626', fontWeight: 700 }}>✗</span>}
                        </button>
                      );
                    })}
                  </div>

                  {isSubmitted && q.explanation && (
                    <div style={{
                      marginTop: 10,
                      padding: '8px 10px',
                      borderRadius: 6,
                      fontSize: '0.74rem',
                      color: isCorrect ? '#065f46' : '#991b1b',
                      background: isCorrect ? 'rgba(5, 150, 105, 0.08)' : 'rgba(239, 68, 68, 0.08)',
                      border: `1px solid ${isCorrect ? 'rgba(5, 150, 105, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`,
                      lineHeight: 1.4,
                    }}>
                      <strong>
                        {isCorrect
                          ? `✓ ${t('common.correct', 'Correct!')} `
                          : isUnanswered
                          ? `⚠️ ${tDynamic('Unanswered!')} `
                          : `✗ ${t('common.incorrect', 'Incorrect')}. `}
                      </strong>
                      {tDynamic(q.explanation)}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Dissolved Oxygen Step-by-Step Result Card (after submission) */}
      {submitted && config.id === 'dissolved-oxygen-winkler' && (() => {
        const v1 = state.variables['initialBuretteReading'] ?? 0;
        const v2Read = state.variables['finalBuretteReading'] ?? 0;
        const actualTitre = v2Read > 0
          ? Math.max(0, v2Read - v1)
          : (state.variables['titreVolume'] ?? state.variables['thiosulphateVolume'] ?? 0);
        const normality = state.variables['thiosulphateNormality'] ?? 0.02;
        const aliquot = state.variables['sampleAliquot'] ?? 200;
        const actualDO = aliquot > 0 ? Math.round(((actualTitre * normality * 8 * 1000) / aliquot) * 100) / 100 : 0;
        const enteredDO = parseFloat(answers['dissolvedOxygen'] ?? '');
        const doMatches = results?.find(r => r.fieldId === 'dissolvedOxygen')?.correct ?? false;

        return (
          <div className="glass-card" style={{ padding: '16px 20px', marginBottom: 16, borderLeft: '4px solid #0284c7' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#0369a1', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  {tDynamic('Experimental Dissolved Oxygen Result')}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                  {tDynamic('Calculated from your actual titre volume (Final reading − Initial reading)')}
                </div>
              </div>
              <div style={{
                padding: '6px 14px',
                borderRadius: 10,
                background: doMatches ? 'rgba(5, 150, 105, 0.12)' : 'rgba(2, 132, 199, 0.12)',
                border: `1.5px solid ${doMatches ? '#059669' : '#0284c7'}`,
                fontFamily: 'var(--font-mono)',
                fontSize: '1.15rem',
                fontWeight: 800,
                color: doMatches ? '#059669' : '#0369a1',
              }}>
                DO = {actualDO.toFixed(2)} mg/L
              </div>
            </div>
            <div style={{
              background: 'var(--bg-inset, #f8fafc)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: '10px 12px',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.74rem',
              color: 'var(--text-primary)',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
            }}>
              <div>1. Initial Burette Reading (V₁) = {v1.toFixed(2)} mL | Final Burette Reading = {v2Read.toFixed(2)} mL</div>
              <div>2. Actual Titre Volume = {v2Read.toFixed(2)} − {v1.toFixed(2)} = <strong>{actualTitre.toFixed(2)} mL</strong></div>
              <div>3. DO = ({actualTitre.toFixed(2)} × {normality.toFixed(2)} × 8 × 1000) / {aliquot.toFixed(0)}</div>
              <div>4. DO = 0.8 × {actualTitre.toFixed(2)} = <strong>{actualDO.toFixed(2)} mg/L (ppm)</strong></div>
              {!Number.isNaN(enteredDO) && !doMatches && (
                <div style={{ color: '#dc2626', marginTop: 2 }}>
                  Your entered DO: {enteredDO.toFixed(2)} mg/L (incorrect — expected {actualDO.toFixed(2)} mg/L)
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {/* Summary status after submission */}
      {submitted && results && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-md)',
            marginBottom: 16,
            background: results.every(r => r.correct) ? 'rgba(5, 150, 105, 0.1)' : 'rgba(239, 68, 68, 0.1)',
            border: `1.5px solid ${results.every(r => r.correct) ? '#059669' : '#ef4444'}`,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <div style={{ fontSize: 22 }}>
            {results.every(r => r.correct) ? '🎉' : '⚠️'}
          </div>
          <div>
            <div style={{
              fontSize: '0.82rem',
              fontWeight: 700,
              color: results.every(r => r.correct) ? '#065f46' : '#991b1b',
            }}>
              {results.every(r => r.correct) ? t('calc.verifiedCorrect', 'Calculations Verified Correct!') : t('calc.checkCompleted', 'Calculation Check Completed')}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
              {results.every(r => r.correct)
                ? t('calc.greatJob', 'Great job! Full marks awarded for the calculation section.')
                : t('calc.reviewSolutions', 'Review the correct solutions above before viewing your final score.')}
            </div>
          </div>
        </div>
      )}

      {/* Validation error message */}
      {!submitted && validationError && (
        <div style={{
          padding: '10px 14px',
          borderRadius: 'var(--radius-md)',
          marginBottom: 12,
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1.5px solid #dc2626',
          color: '#b91c1c',
          fontSize: '0.78rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <span>⚠️</span>
          <span>{validationError}</span>
        </div>
      )}

      {/* Submit / Continue buttons */}
      {!submitted ? (
        <button
          id="btn-submit-calculation"
          className="btn-primary"
          onClick={handleSubmit}
          style={{ width: '100%', padding: '12px 20px', fontSize: '0.85rem' }}
        >
          {t('calc.submitAnswers', 'Check Answers & Verify Steps')}
        </button>
      ) : (
        <button
          id="btn-view-results"
          className="btn-primary"
          onClick={() => dispatch({ type: 'ADVANCE_STEP' })}
          style={{
            width: '100%',
            padding: '12px 20px',
            fontSize: '0.85rem',
            fontWeight: 700,
            background: 'linear-gradient(135deg, #059669, #0d9488)',
            boxShadow: '0 4px 14px rgba(5, 150, 105, 0.35)',
          }}
        >
          {t('calc.viewFinalScore', 'View Final Score & Results')} →
        </button>
      )}

    </div>
  );
};


// ── Helpers ──────────────────────────────────────────────────────

function formatVariableName(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, s => s.toUpperCase())
    .replace(/([a-z])(\d)/g, '$1 $2');
}

function renderChemicalSubscripts(text: string): React.ReactNode {
  const parts = text.split(/(CaCO[3₃]|H[2₂]SO[4₄])/g);
  return parts.map((part, i) => {
    if (part === 'CaCO3' || part === 'CaCO₃') {
      return <span key={i}>CaCO<sub>3</sub></span>;
    }
    if (part === 'H2SO4' || part === 'H₂SO₄') {
      return <span key={i}>H<sub>2</sub>SO<sub>4</sub></span>;
    }
    return part;
  });
}


export default GenericCalculation;
