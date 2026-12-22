import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { TitrationState, TitrationAction } from '../engine/titrationState';
import { evaluateEndpoint, evaluateIndicatorControl } from '../engine/validation';
import { HCL_VOLUME_ML, getEquivalenceVolumeMl } from '../engine/chemistryRules';
import { useLanguage } from '../i18n/LanguageContext';
import { useAuth } from '../auth/AuthContext';
import { recordPrivateLabSubmission } from '../services/privateLabService';
import { recordStudentPerformance } from '../services/studentHistoryService';
import type { PrivateLabContext } from '../types/privateLab';
import { LabResultsLeaderboardCard } from './leaderboard/LabResultsLeaderboardCard';
import { buildTitrationReportData } from '../services/reportService';
import { LabReportModal } from './report/LabReportModal';

interface ResultsScreenProps {
  state: TitrationState;
  dispatch: React.Dispatch<TitrationAction>;
  privateLabContext?: PrivateLabContext;
}

const ResultsScreen: React.FC<ResultsScreenProps> = ({ state, dispatch, privateLabContext }) => {
  const { t, tDynamic, language } = useLanguage();
  const { user } = useAuth();
  const recordedRef = useRef(false);
  const [showReportModal, setShowReportModal] = useState(false);

  const reportData = useMemo(
    () => buildTitrationReportData(state, user, language, t, tDynamic),
    [state, user, language, t, tDynamic]
  );
  const titreVol = state.titreVolume ?? state.endpointMarkedAt ?? 0;
  const initRead = state.initialBuretteReading ?? 0;
  const finalRead = state.finalBuretteReading ?? (initRead + titreVol);
  const eqMl = getEquivalenceVolumeMl(state.unknownHclMolarity, state.naohMolarity, HCL_VOLUME_ML);
  const endpointEval = evaluateEndpoint(titreVol, eqMl);
  const unswirledMistakeCount = state.mistakes.filter((m) => m.toLowerCase().includes('swirl')).length;
  const indicatorEval = evaluateIndicatorControl({
    hasIndicator: state.hasIndicator,
    unswirledMistakeCount,
    pinkPersisted30s: state.pinkPersisted30s,
    endpointMarked: state.endpointMarkedAt !== null,
    titreVolume: titreVol,
    equivalenceMl: eqMl,
  });

  const HCL_MOLAR_MASS = 36.46;
  const derivedMolarity = titreVol > 0 ? (state.naohMolarity * titreVol) / HCL_VOLUME_ML : 0;
  const studentMolarity = state.calculationSteps?.hclMolarityInput ?? state.studentConcentration ?? derivedMolarity;
  const studentStrengthGPerL = state.calculationSteps?.hclStrengthInput ?? (studentMolarity * HCL_MOLAR_MASS);
  const expectedStrengthGPerL = derivedMolarity * HCL_MOLAR_MASS;
  const actualSampleStrengthGPerL = state.unknownHclMolarity * HCL_MOLAR_MASS;

  // Unified 100-point rubric: Endpoint (30) + Indicator & Control (10) + 5-Step Calculations (35) + Viva Voce (25)
  const stepDetailsList = state.calculationSteps?.stepDetails
    ? [
        state.calculationSteps.stepDetails.step1,
        state.calculationSteps.stepDetails.step2,
        state.calculationSteps.stepDetails.step3,
        state.calculationSteps.stepDetails.step4,
        state.calculationSteps.stepDetails.step5,
      ]
    : null;
  const endpointScore = endpointEval.score;
  const techniqueScore = indicatorEval.score;
  const calculationScore = stepDetailsList
    ? stepDetailsList.reduce((sum, s) => sum + s.score, 0)
    : state.calculationSteps
    ? state.calculationSteps.calculationMarks
    : state.calculationCorrect
    ? 35
    : 0;
  const vivaScore = state.vivaSummary ? state.vivaSummary.marks : 0;
  const totalScore = endpointScore + techniqueScore + calculationScore + vivaScore;

  const getScoreColor = (score: number) => {
    if (score >= 90) return '#16a34a';
    if (score >= 75) return '#0284c7';
    if (score >= 60) return '#0d9488';
    if (score >= 45) return '#d97706';
    return '#dc2626';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 90) return tDynamic('Outstanding Mastery!');
    if (score >= 75) return tDynamic('Excellent Work!');
    if (score >= 60) return tDynamic('Good Understanding!');
    if (score >= 45) return tDynamic('Fair Progress — Keep Refining');
    return t('results.gradeNeedsPractice', undefined, 'Keep Practicing — Review Feedback');
  };

  const scoreColor = getScoreColor(totalScore);

  useEffect(() => {
    const effectiveUser = user || (() => {
      try {
        const raw = localStorage.getItem('vv_active_user') || localStorage.getItem('vv_user');
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    })();

    if (effectiveUser && !recordedRef.current) {
      recordedRef.current = true;
      const mistakes: string[] = [];
      if (titreVol > eqMl + 1.5) {
        mistakes.push('Overshot equivalence endpoint');
      }
      if (!state.calculationCorrect) {
        mistakes.push('Calculation step discrepancy');
      }
      if (state.vivaSummary && state.vivaSummary.correctCount < state.vivaSummary.totalQuestions) {
        mistakes.push('Viva Voce conceptual review needed');
      }

      if (privateLabContext) {
        recordPrivateLabSubmission({
          labId: privateLabContext.lab.id,
          studentId: effectiveUser.id,
          studentName: effectiveUser.name || 'Student',
          studentEmail: effectiveUser.email,
          avatar: effectiveUser.avatar || '🎓',
          experimentId: 'titration',
          experimentTitle: 'Acid-Base Titration',
          score: totalScore,
          maxScore: 100,
          attemptNumber: privateLabContext.attemptNumber || 1,
          timeSpentSeconds: 150,
          mistakes,
          calculationAnswers: state.studentConcentration
            ? { studentConcentration: state.studentConcentration }
            : undefined,
        });
      } else {
        recordStudentPerformance({
          studentId: effectiveUser.id,
          studentName: effectiveUser.name || 'Student',
          studentEmail: effectiveUser.email,
          avatar: effectiveUser.avatar || '🎓',
          experimentId: 'titration',
          experimentTitle: 'Acid-Base Titration',
          type: 'practice',
          score: totalScore,
          maxScore: 100,
          attemptNumber: 1,
          timeSpentSeconds: 150,
          mistakes,
          calculationAnswers: state.studentConcentration
            ? { studentConcentration: state.studentConcentration }
            : undefined,
          categoryScores: [
            { name: 'Endpoint Accuracy', points: endpointScore, maxPoints: 30 },
            { name: 'Technique & Indicator Control', points: techniqueScore, maxPoints: 10 },
            { name: 'Stoichiometric Calculation', points: calculationScore, maxPoints: 35 },
            { name: 'Viva Voce', points: vivaScore, maxPoints: 25 },
          ],
        });
      }
    }
  }, [user, privateLabContext, totalScore, endpointScore, techniqueScore, calculationScore, vivaScore, state, eqMl, titreVol]);

  return (
    <div className="animate-slide-in-up" style={{ maxWidth: 640, margin: '0 auto', paddingBottom: 32 }}>
      {/* Score header */}
      <div
        className="glass-card"
        style={{
          padding: '32px 24px',
          textAlign: 'center',
          marginBottom: 16,
        }}
      >
        <div
          style={{
            width: 96,
            height: 96,
            borderRadius: '50%',
            margin: '0 auto 16px',
            background: `conic-gradient(${scoreColor} ${totalScore * 3.6}deg, var(--border) 0deg)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
          }}
        >
          <div
            style={{
              width: 78,
              height: 78,
              borderRadius: '50%',
              background: 'var(--bg-card)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
            }}
          >
            <span
              style={{
                fontSize: '1.8rem',
                fontWeight: 800,
                fontFamily: 'var(--font-mono)',
                color: scoreColor,
                lineHeight: 1,
              }}
            >
              {totalScore}
            </span>
            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 2 }}>/ 100</span>
          </div>
        </div>
        <h2
          style={{
            fontSize: '1.3rem',
            fontWeight: 800,
            marginBottom: 4,
            color: scoreColor,
          }}
        >
          {getScoreLabel(totalScore)}
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
          {tDynamic('Acid-Base Titration Performance Evaluation')}
        </p>
      </div>

      {/* Score breakdown */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: 16 }}>
        <h3 style={{ fontSize: '0.85rem', fontWeight: 700, marginBottom: 14, color: 'var(--text-secondary)' }}>
          {t('results.rubricBreakdown', undefined, 'Score Breakdown')}
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <ScoreRow
            label={tDynamic('Endpoint Precision')}
            sublabel={`${tDynamic(endpointEval.label)} (±${endpointEval.deviation.toFixed(2)} mL)`}
            score={endpointScore}
            maxScore={30}
            color={endpointScore >= 24 ? '#16a34a' : endpointScore >= 18 ? '#0284c7' : '#d97706'}
          />

          <ScoreRow
            label={tDynamic('Indicator & Endpoint Control')}
            sublabel={tDynamic(indicatorEval.summary)}
            score={techniqueScore}
            maxScore={10}
            color={techniqueScore >= 8 ? '#16a34a' : techniqueScore >= 6 ? '#0284c7' : '#d97706'}
          />

          <ScoreRow
            label={tDynamic('Five-Step Calculations')}
            sublabel={
              state.calculationSteps
                ? tDynamic(
                    `${state.calculationSteps.correctStepsCount}/5 correct — ${calculationScore}/35 marks`
                  )
                : state.calculationCorrect
                ? tDynamic('5/5 correct — 35/35 marks')
                : tDynamic('0/5 correct — 0/35 marks')
            }
            score={calculationScore}
            maxScore={35}
            color={calculationScore === 35 ? '#16a34a' : calculationScore > 0 ? '#0284c7' : '#dc2626'}
          />

          <ScoreRow
            label={tDynamic('Viva Voce (5 Questions)')}
            sublabel={
              state.vivaSummary
                ? tDynamic(`${state.vivaSummary.correctCount}/${state.vivaSummary.totalQuestions} questions correct (${vivaScore}/${state.vivaSummary.maxMarks} marks)`)
                : tDynamic('Not completed')
            }
            score={vivaScore}
            maxScore={25}
            color={vivaScore >= 20 ? '#16a34a' : vivaScore >= 10 ? '#0284c7' : '#dc2626'}
          />
        </div>
      </div>

      {/* Experimental & Analytical Summary */}
      <div className="glass-card" style={{ padding: '18px 20px', marginBottom: 16 }}>
        <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 12, color: 'var(--text-primary)' }}>
          {tDynamic('Experimental & Analytical Summary')}
        </h3>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 12px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{tDynamic('Actual Titre Volume')}</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#0369a1', marginTop: 2 }}>{titreVol.toFixed(2)} mL</div>
          </div>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 12px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{tDynamic('HCl Molarity (Yours)')}</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: state.calculationSteps?.stepCorrectMap.hclMolarity ? '#16a34a' : 'var(--text-primary)', marginTop: 2 }}>
              {studentMolarity.toFixed(4)} M
            </div>
          </div>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 12px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{tDynamic('HCl Strength (Yours)')}</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: state.calculationSteps?.stepCorrectMap.hclStrength ? '#16a34a' : 'var(--text-primary)', marginTop: 2 }}>
              {studentStrengthGPerL.toFixed(2)} g/L
            </div>
          </div>
          <div style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '10px 12px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{tDynamic('Viva Voce Score')}</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#2563eb', marginTop: 2 }}>
              {state.vivaSummary ? `${state.vivaSummary.correctCount}/${state.vivaSummary.totalQuestions}` : '0/5'} ({vivaScore}/25)
            </div>
          </div>
        </div>

        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: 13,
            marginBottom: 12,
          }}
        >
          <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.55, margin: 0 }}>
            {endpointEval.explanation}
          </p>
        </div>

        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
          <p style={{ marginBottom: 4 }}>
            <strong style={{ color: 'var(--text-primary)' }}>Initial Burette Reading (V₁):</strong>{' '}
            {initRead.toFixed(2)} mL
          </p>
          <p style={{ marginBottom: 4 }}>
            <strong style={{ color: 'var(--text-primary)' }}>Final Burette Reading (V₂):</strong>{' '}
            {finalRead.toFixed(2)} mL
          </p>
          <p style={{ marginBottom: 4 }}>
            <strong style={{ color: 'var(--text-primary)' }}>Actual Titre Volume (V₂ − V₁):</strong>{' '}
            {titreVol.toFixed(2)} mL (True equivalence: {eqMl.toFixed(2)} mL)
          </p>
          <p style={{ marginBottom: 4 }}>
            <strong style={{ color: 'var(--text-primary)' }}>Molarity from your titre:</strong>{' '}
            {derivedMolarity.toFixed(4)} M • <strong style={{ color: 'var(--text-primary)' }}>Strength:</strong> {expectedStrengthGPerL.toFixed(2)} g/L
          </p>
          <p style={{ marginBottom: 0 }}>
            <strong style={{ color: 'var(--text-primary)' }}>Actual sample HCl concentration:</strong>{' '}
            {state.unknownHclMolarity.toFixed(4)} M ({actualSampleStrengthGPerL.toFixed(2)} g/L)
          </p>
        </div>
      </div>

      {/* Detailed Five-Step Calculation Marking Breakdown */}
      {stepDetailsList && (
        <div className="glass-card" style={{ padding: '18px 20px', marginBottom: 16 }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 8,
              flexWrap: 'wrap',
              marginBottom: 12,
            }}
          >
            <h3 style={{ fontSize: '0.88rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>
              {tDynamic('Five-Step Calculation Marking Breakdown')}
            </h3>
            <span
              style={{
                fontSize: '0.76rem',
                fontWeight: 700,
                padding: '3px 9px',
                borderRadius: 6,
                background: calculationScore === 35 ? 'rgba(22, 163, 74, 0.1)' : 'rgba(2, 132, 199, 0.1)',
                color: calculationScore === 35 ? '#15803d' : '#0369a1',
              }}
            >
              {stepDetailsList.filter((s) => s.score === 7).length}/5 correct — {calculationScore}/35 marks
            </span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {stepDetailsList.map((s) => {
              const isCorrect = s.score === 7;
              const stepColor = isCorrect ? '#16a34a' : '#dc2626';
              return (
                <div
                  key={s.stepNumber}
                  style={{
                    background: 'var(--bg-secondary)',
                    border: `1px solid ${isCorrect ? 'rgba(22, 163, 74, 0.35)' : 'rgba(220, 38, 38, 0.3)'}`,
                    borderRadius: 'var(--radius-sm)',
                    padding: '11px 13px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      flexWrap: 'wrap',
                      marginBottom: 6,
                    }}
                  >
                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {s.title}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span
                        style={{
                          fontSize: '0.7rem',
                          fontWeight: 700,
                          padding: '2px 7px',
                          borderRadius: 4,
                          background: isCorrect ? 'rgba(22, 163, 74, 0.12)' : 'rgba(220, 38, 38, 0.12)',
                          color: stepColor,
                        }}
                      >
                        {isCorrect ? '✓ Correct' : '✗ Incorrect'}
                      </span>
                      <span style={{ fontSize: '0.8rem', fontWeight: 700, color: stepColor }}>
                        {s.score}/{s.maxScore}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
                      gap: '4px 12px',
                      fontSize: '0.75rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Your answer: </span>
                      <strong>{s.studentAnswerDisplay}</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--text-muted)' }}>Correct answer: </span>
                      <strong>{s.expectedRangeDisplay}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Educational Summary: "What Did We Find?" ── */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          <span style={{ fontSize: '1rem' }}>🎓</span>
          <h3 style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-secondary)', margin: 0 }}>
            What Did We Find? • Scientific Conclusion
          </h3>
        </div>

        <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', lineHeight: 1.6, marginBottom: 14 }}>
          The unknown hydrochloric acid solution (<strong>25.0 mL pipette aliquot</strong>) was titrated against standardized <strong>{state.naohMolarity.toFixed(3)} M NaOH</strong> titrant. Phenolphthalein indicated the endpoint by changing from colourless in acidic medium to a <strong>persistent pale-pink colour lasting 30 seconds</strong>. Using your titre volume of <strong>{titreVol.toFixed(2)} mL NaOH</strong> ({finalRead.toFixed(2)} − {initRead.toFixed(2)} mL), the determined concentration of HCl is <strong>{studentMolarity.toFixed(4)} M</strong> with a strength of <strong>{studentStrengthGPerL.toFixed(2)} g/L</strong> (actual sample: {state.unknownHclMolarity.toFixed(4)} M, {actualSampleStrengthGPerL.toFixed(2)} g/L).
        </p>

        <div
          style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: 12,
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 8,
            fontSize: '0.75rem',
          }}
        >
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Titrated Solution (Analyte):</span>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>25.0 mL Unknown HCl</div>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Titrant Delivered:</span>
            <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{state.naohMolarity.toFixed(3)} M NaOH ({titreVol.toFixed(2)} mL)</div>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Neutralization Reaction (1:1):</span>
            <div style={{ fontWeight: 600, color: '#2563eb' }}>HCl + NaOH → NaCl + H₂O</div>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)' }}>Net Ionic Reaction:</span>
            <div style={{ fontWeight: 600, color: '#0369a1' }}>H⁺ + OH⁻ → H₂O</div>
          </div>
        </div>
      </div>

      {/* Lab Leaderboard & Class Standing Card */}
      {privateLabContext && (
        <div style={{ marginBottom: 16 }}>
          <LabResultsLeaderboardCard
            lab={privateLabContext.lab}
            currentUserEmail={user?.email}
            currentUserRole={user?.role}
            currentScore={totalScore}
            onLaunchExperiment={() => dispatch({ type: 'RESET' })}
          />
        </div>
      )}

      {/* Generate Lab Report Button */}
      {reportData && (
        <div style={{ marginBottom: 12 }}>
          <button
            id="btn-generate-report"
            type="button"
            onClick={() => setShowReportModal(true)}
            style={{
              width: '100%',
              padding: '13px 18px',
              borderRadius: 10,
              background: 'linear-gradient(135deg, #0d9488, #059669)',
              border: 'none',
              color: '#ffffff',
              fontSize: '0.9rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: '0 4px 14px rgba(13, 148, 136, 0.35)',
              transition: 'all 0.15s ease',
            }}
          >
            <span>📄</span>
            <span>{t('report.generateReport', 'Generate Lab Report')}</span>
          </button>
        </div>
      )}

      {/* Navigation & Retry Actions */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        <button
          id="btn-results-back-to-lab"
          type="button"
          className="btn-secondary"
          onClick={() => dispatch({ type: 'RETURN_TO_LAB' })}
          style={{ flex: 1, minWidth: 140, padding: '11px' }}
        >
          ← {tDynamic('Back to Lab')}
        </button>
        <button
          id="btn-try-again"
          type="button"
          className="btn-primary"
          onClick={() => dispatch({ type: 'RESET' })}
          style={{ flex: 1, minWidth: 180, padding: '11px' }}
        >
          🔄 {t('results.tryAgain', undefined, 'Perform Experiment Again')}
        </button>
      </div>

      {/* Printable / PDF Laboratory Report Modal */}
      {reportData && (
        <LabReportModal
          isOpen={showReportModal}
          onClose={() => setShowReportModal(false)}
          reportData={reportData}
        />
      )}
    </div>
  );
};

// ── Score Row sub-component ──
const ScoreRow: React.FC<{
  label: string;
  sublabel: string;
  score: number;
  maxScore: number;
  color: string;
}> = ({ label, sublabel, score, maxScore, color }) => {
  const pct = (score / maxScore) * 100;
  return (
    <div
      style={{
        background: 'var(--bg-secondary)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-sm)',
        padding: '10px 12px',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 }}>
        <div>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)' }}>{label}</span>
          <span style={{ fontSize: '0.7rem', color, marginLeft: 8, fontWeight: 600 }}>{sublabel}</span>
        </div>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 700, color }}>
          {score}/{maxScore}
        </span>
      </div>
      <div
        style={{
          height: 5,
          background: 'var(--border)',
          borderRadius: 3,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${pct}%`,
            background: color,
            borderRadius: 3,
            transition: 'width 0.5s ease',
          }}
        />
      </div>
    </div>
  );
};

export default ResultsScreen;
