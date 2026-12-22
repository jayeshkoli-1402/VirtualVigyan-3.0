/**
 * ═══════════════════════════════════════════════════════════════════
 *  GenericResults — Config-driven results/scoring screen
 * ═══════════════════════════════════════════════════════════════════
 */

import React, { useState, useEffect, useMemo, useRef } from 'react';
import type { ExperimentConfig, ExperimentState, ExperimentAction } from '../../engine/experimentConfig';
import { computeScore, validateCalculation } from '../../engine/scoringEngine';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../auth/AuthContext';
import { recordPrivateLabSubmission } from '../../services/privateLabService';
import { recordStudentPerformance } from '../../services/studentHistoryService';
import type { PrivateLabContext } from '../../types/privateLab';
import { buildReportData } from '../../services/reportService';
import { LabReportModal } from '../report/LabReportModal';
import { LabResultsLeaderboardCard } from '../leaderboard/LabResultsLeaderboardCard';
import { PhCommonSamplesResults } from './PhCommonSamplesResults';
import { TitrationGraph } from '../common/TitrationGraph';

type GenericResultsProps = {
  config: ExperimentConfig;
  state: ExperimentState;
  dispatch: React.Dispatch<ExperimentAction>;
  onBackToSelector: () => void;
  onBackToLab?: () => void;
  privateLabContext?: PrivateLabContext;
};

const GenericResults: React.FC<GenericResultsProps> = ({
  config,
  state,
  dispatch,
  onBackToSelector,
  onBackToLab,
  privateLabContext,
}) => {
  const { t, language, tDynamic } = useLanguage();
  const { user } = useAuth();
  const recordedRef = useRef(false);
  const scoreResult = useMemo(() => computeScore(config, state), [config, state]);
  const [animatedScore, setAnimatedScore] = useState(0);
  const [showReportModal, setShowReportModal] = useState(false);

  const reportData = useMemo(() => {
    if (!scoreResult) return null;
    return buildReportData(config, state, scoreResult, user, language, t, tDynamic);
  }, [config, state, scoreResult, user, language, t, tDynamic]);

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
      const startTime = (window as any)._vv_lab_start_time || Date.now() - 120000;
      const elapsedSeconds = Math.max(15, Math.round((Date.now() - startTime) / 1000));

      if (privateLabContext) {
        recordPrivateLabSubmission({
          labId: privateLabContext.lab.id,
          studentId: effectiveUser.id,
          studentName: effectiveUser.name || 'Student',
          studentEmail: effectiveUser.email,
          avatar: effectiveUser.avatar || '🎓',
          experimentId: config.id,
          experimentTitle: config.title,
          score: scoreResult.totalScore,
          maxScore: scoreResult.maxScore || 100,
          attemptNumber: privateLabContext.attemptNumber || 1,
          timeSpentSeconds: elapsedSeconds,
          mistakes: state.mistakes,
          calculationAnswers: state.studentAnswers,
        });
      } else {
        recordStudentPerformance({
          studentId: effectiveUser.id,
          studentName: effectiveUser.name || 'Student',
          studentEmail: effectiveUser.email,
          avatar: effectiveUser.avatar || '🎓',
          experimentId: config.id,
          experimentTitle: config.title,
          type: 'practice',
          score: scoreResult.totalScore,
          maxScore: scoreResult.maxScore || 100,
          attemptNumber: 1,
          timeSpentSeconds: elapsedSeconds,
          mistakes: state.mistakes,
          calculationAnswers: state.studentAnswers,
          categoryScores: scoreResult.breakdown.map((b) => ({
            name: b.name,
            points: b.points,
            maxPoints: b.maxPoints,
          })),
        });
      }
    }
  }, [privateLabContext, user, config, scoreResult, state.mistakes, state.studentAnswers]);

  useEffect(() => {
    // Animate score count-up
    const target = scoreResult.totalScore;
    const duration = 1200;
    const start = performance.now();

    const animate = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setAnimatedScore(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(animate);
    };

    const animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [scoreResult.totalScore]);

  if (!scoreResult) return null;

  if (config.id === 'ph-common-samples') {
    return (
      <>
        <PhCommonSamplesResults
          config={config}
          state={state}
          scoreResult={scoreResult}
          animatedScore={animatedScore}
          hasReport={Boolean(reportData)}
          onOpenReport={() => setShowReportModal(true)}
          onRepeat={() => dispatch({ type: 'RESET' })}
          onBackToSelector={onBackToSelector}
          privateLabContext={privateLabContext}
          userEmail={user?.email}
          userRole={user?.role}
        />
        {reportData && (
          <LabReportModal
            isOpen={showReportModal}
            onClose={() => setShowReportModal(false)}
            reportData={reportData}
          />
        )}
      </>
    );
  }

  const gradeColors: Record<string, string> = {
    'Excellent': '#059669',
    'Very Good': '#10b981',
    'Good': '#2563eb',
    'Satisfactory': '#d97706',
    'Needs Improvement': '#ea580c',
    'Needs Practice': '#dc2626',
    'Requires Practice': '#dc2626',
  };

  const gradeNames: Record<string, string> = {
    'Excellent': t('results.gradeExcellent', 'Excellent'),
    'Very Good': t('results.gradeVeryGood', 'Very Good'),
    'Good': t('results.gradeGood', 'Good'),
    'Satisfactory': t('results.gradeSatisfactory', 'Satisfactory'),
    'Needs Improvement': t('results.gradeNeedsImprovement', 'Needs Improvement'),
    'Needs Practice': t('results.gradeNeedsPractice', 'Needs Practice'),
    'Requires Practice': t('results.gradeRequiresPractice', 'Requires Practice'),
  };
  const displayGrade = gradeNames[scoreResult.grade] ?? scoreResult.grade;
  const gradeColor = gradeColors[scoreResult.grade] ?? '#059669';

  return (
    <div style={{
      maxWidth: config.id === 'conductometric-titration' ? 740 : 600,
      width: '100%',
      margin: '0 auto',
      padding: 24,
      animation: 'fadeIn 0.4s ease-out',
    }}>
      {/* Classroom Lab Evaluation Banner */}
      {privateLabContext && (
        <div style={{
          padding: '14px 18px',
          borderRadius: 14,
          background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.12), rgba(5, 150, 105, 0.12))',
          border: '1.5px solid rgba(2, 132, 199, 0.35)',
          marginBottom: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}>
          <div>
            <div style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: '#0284c7', display: 'flex', alignItems: 'center', gap: 6 }}>
              <span>🏫</span>
              <span>Classroom Lab Evaluation</span>
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>
              {privateLabContext.lab.title}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              Instructor: {privateLabContext.lab.teacherName} • Attempt #{privateLabContext.attemptNumber}
            </div>
          </div>
          <span style={{
            fontSize: '0.74rem',
            fontWeight: 800,
            color: '#059669',
            background: 'rgba(5, 150, 105, 0.15)',
            border: '1px solid rgba(5, 150, 105, 0.3)',
            padding: '5px 12px',
            borderRadius: 8,
          }}>
            ✓ Recorded to Gradebook
          </span>
        </div>
      )}

      {/* Score circle */}
      <div className="glass-card" style={{
        padding: '32px 24px',
        textAlign: 'center',
        marginBottom: 20,
      }}>
        <div style={{
          width: 100,
          height: 100,
          borderRadius: '50%',
          border: `4px solid ${gradeColor}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
          background: `${gradeColor}10`,
        }}>
          <span style={{
            fontSize: scoreResult.maxScore <= 20 ? '1.6rem' : '2rem',
            fontWeight: 800,
            color: gradeColor,
            fontFamily: 'var(--font-mono)',
          }}>
            {animatedScore}{scoreResult.maxScore !== 100 ? ` / ${scoreResult.maxScore}` : ''}
          </span>
        </div>
        <div style={{
          fontSize: '1.2rem',
          fontWeight: 700,
          color: gradeColor,
          marginBottom: 4,
        }}>
          {displayGrade}
        </div>
        <p style={{
          fontSize: '0.8rem',
          color: 'var(--text-muted)',
          lineHeight: 1.5,
          maxWidth: 400,
          margin: '0 auto',
        }}>
          {tDynamic(scoreResult.feedback)}
        </p>
      </div>

      {/* Assessment Section Summary Cards */}
      {scoreResult.maxScore === 9 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 10,
          marginBottom: 16,
        }}>
          <div style={{
            background: 'var(--bg-inset, rgba(148, 163, 184, 0.08))',
            padding: '10px 12px',
            borderRadius: 10,
            border: '1px solid var(--border)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Observation MCQs
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#2563eb', marginTop: 2 }}>
              {scoreResult.breakdown.filter(c => c.name.startsWith('MCQ')).reduce((sum, c) => sum + c.points, 0)} / 5
            </div>
          </div>
          <div style={{
            background: 'var(--bg-inset, rgba(148, 163, 184, 0.08))',
            padding: '10px 12px',
            borderRadius: 10,
            border: '1px solid var(--border)',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
              Calculation
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#059669', marginTop: 2 }}>
              {scoreResult.breakdown.filter(c => c.name.startsWith('Section')).reduce((sum, c) => sum + c.points, 0)} / 4
            </div>
          </div>
          <div style={{
            background: 'var(--bg-inset, rgba(148, 163, 184, 0.08))',
            padding: '10px 12px',
            borderRadius: 10,
            border: '1.5px solid #2563eb',
            textAlign: 'center',
          }}>
            <div style={{ fontSize: '0.68rem', fontWeight: 700, color: '#2563eb', textTransform: 'uppercase' }}>
              Total
            </div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: gradeColor, marginTop: 2 }}>
              {scoreResult.totalScore} / 9
            </div>
          </div>
        </div>
      )}

      {/* Concise Conductometric V-Curve & Experimental Result Summary */}
      {config.id === 'conductometric-titration' && (() => {
        const readings = ((state.apparatusProps['conductivity-bridge']?.readings as Array<{ v: number; g: number }>) ?? [])
          .slice()
          .sort((a, b) => a.v - b.v);
        const minPt = readings.length > 0
          ? readings.reduce((best, cur) => (cur.g < best.g ? cur : best), readings[0])
          : null;
        const eqVol = state.studentAnswers['naohVolume'] ?? minPt?.v ?? 0;
        const calcN = state.studentAnswers['hclNormality'] ?? 0;
        const calcStr = state.studentAnswers['hclStrength'] ?? 0;

        return (
          <div className="glass-card" style={{ padding: '18px 20px', marginBottom: 20 }}>
            <h3 style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: 'var(--text-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              marginBottom: 12,
            }}>
              {tDynamic('Conductometric Result & V-Curve Graph')}
            </h3>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
              gap: 10,
              marginBottom: 14,
            }}>
              <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700 }}>{tDynamic('Equivalence Vol')}</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#2563eb' }}>
                  {eqVol > 0 ? `${eqVol.toFixed(1)} mL` : '—'}
                </div>
              </div>
              <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700 }}>{tDynamic('Min Conductance')}</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#059669' }}>
                  {minPt ? `${minPt.g.toFixed(2)} mS/cm` : '—'}
                </div>
              </div>
              <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700 }}>{tDynamic('Normality (HCl)')}</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                  {calcN > 0 ? `${calcN.toFixed(3)} N` : '—'}
                </div>
              </div>
              <div style={{ padding: '10px 12px', borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700 }}>{tDynamic('Strength (HCl)')}</div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                  {calcStr > 0 ? `${calcStr.toFixed(3)} g/L` : '—'}
                </div>
              </div>
            </div>

            {readings.length >= 2 && (
              <TitrationGraph type="conductometric" dataPoints={readings} width={540} height={220} />
            )}

            {config.conclusion && (
              <p style={{ margin: '10px 0 0', fontSize: '0.76rem', lineHeight: 1.5, color: 'var(--text-secondary)' }}>
                <strong style={{ color: 'var(--text-primary)' }}>{tDynamic('Conclusion')}:</strong>{' '}
                {tDynamic(config.conclusion)}
              </p>
            )}
          </div>
        );
      })()}

      {/* Dissolved Oxygen (Winkler's Method) Result & Calculation Summary */}
      {config.id === 'dissolved-oxygen-winkler' && (() => {
        const v1 = state.variables['initialBuretteReading'] ?? 0;
        const v2Read = state.variables['finalBuretteReading'] ?? 0;
        const actualTitre = v2Read > 0
          ? Math.max(0, v2Read - v1)
          : (state.variables['titreVolume'] ?? state.variables['thiosulphateVolume'] ?? 0);
        const normality = state.variables['thiosulphateNormality'] ?? 0.02;
        const aliquot = state.variables['sampleAliquot'] ?? 200;
        const actualDO = aliquot > 0 ? Math.round(((actualTitre * normality * 8 * 1000) / aliquot) * 100) / 100 : 0;
        const studentDO = state.studentAnswers['dissolvedOxygen'];
        const hasStudentDO = studentDO !== undefined && !Number.isNaN(studentDO);
        const calcCorrect = hasStudentDO && Math.abs(studentDO - actualDO) <= 0.2;

        return (
          <div className="glass-card" style={{ padding: '18px 20px', marginBottom: 20 }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
              marginBottom: 14,
            }}>
              <div>
                <h3 style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--text-secondary)',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  margin: 0,
                }}>
                  {tDynamic("Dissolved Oxygen Result (Winkler's Method)")}
                </h3>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>
                  {tDynamic('Based on your actual experimental readings and titre volume')}
                </div>
              </div>
              <div style={{
                padding: '8px 16px',
                borderRadius: 12,
                background: 'linear-gradient(135deg, rgba(2, 132, 199, 0.14), rgba(5, 150, 105, 0.12))',
                border: '1.5px solid #0284c7',
                textAlign: 'right',
              }}>
                <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#0369a1', textTransform: 'uppercase' }}>
                  {tDynamic('Dissolved Oxygen (DO)')}
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#0369a1' }}>
                  {actualDO.toFixed(2)} mg/L
                </div>
              </div>
            </div>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
              gap: 8,
              marginBottom: 14,
            }}>
              <div style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', fontWeight: 700 }}>{tDynamic('I₂ Aliquot Taken')}</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{aliquot.toFixed(0)} mL</div>
              </div>
              <div style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', fontWeight: 700 }}>{tDynamic('Na₂S₂O₃ Normality')}</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{normality.toFixed(2)} N</div>
              </div>
              <div style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', fontWeight: 700 }}>{tDynamic('Initial Burette Reading (V₁)')}</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{v1.toFixed(2)} mL</div>
              </div>
              <div style={{ padding: '8px 10px', borderRadius: 8, background: 'var(--bg-inset)', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)', fontWeight: 700 }}>{tDynamic('Final Burette Reading')}</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, fontFamily: 'var(--font-mono)' }}>{v2Read.toFixed(2)} mL</div>
              </div>
              <div style={{ padding: '8px 10px', borderRadius: 8, background: 'rgba(2, 132, 199, 0.08)', border: '1px solid rgba(2, 132, 199, 0.3)' }}>
                <div style={{ fontSize: '0.66rem', color: '#0369a1', fontWeight: 700 }}>{tDynamic('Actual Titre (Final − Initial)')}</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: '#0369a1' }}>{actualTitre.toFixed(2)} mL</div>
              </div>
              <div style={{ padding: '8px 10px', borderRadius: 8, background: calcCorrect ? 'rgba(5, 150, 105, 0.08)' : 'var(--bg-inset)', border: `1px solid ${calcCorrect ? 'rgba(5, 150, 105, 0.3)' : 'var(--border)'}` }}>
                <div style={{ fontSize: '0.66rem', color: calcCorrect ? '#059669' : 'var(--text-muted)', fontWeight: 700 }}>{tDynamic('Your Calculated DO')}</div>
                <div style={{ fontSize: '0.92rem', fontWeight: 800, fontFamily: 'var(--font-mono)', color: calcCorrect ? '#059669' : 'var(--text-primary)' }}>
                  {hasStudentDO ? `${studentDO.toFixed(2)} mg/L` : '—'}
                </div>
              </div>
            </div>

            <div style={{
              padding: '10px 12px',
              borderRadius: 8,
              background: 'var(--bg-inset)',
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.73rem',
              color: 'var(--text-secondary)',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
            }}>
              <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{tDynamic('Calculation Steps')}:</div>
              <div>Titre Volume = {v2Read.toFixed(2)} − {v1.toFixed(2)} = {actualTitre.toFixed(2)} mL</div>
              <div>DO (mg/L) = (V_titre × N × 8 × 1000) / V_sample = ({actualTitre.toFixed(2)} × {normality.toFixed(2)} × 8 × 1000) / {aliquot.toFixed(0)}</div>
              <div style={{ color: '#0369a1', fontWeight: 700 }}>
                DO = 0.8 × {actualTitre.toFixed(2)} = {actualDO.toFixed(2)} mg/L (ppm)
              </div>
            </div>
          </div>
        );
      })()}

      {/* Score breakdown */}
      <div className="glass-card" style={{ padding: '20px 24px', marginBottom: 20 }}>
        <h3 style={{
          fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)',
          textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 14,
        }}>
          {config.id === 'reactivity-of-metals'
            ? t('results.pedagogicalBreakdown', 'Pedagogical Rubric Breakdown')
            : t('results.rubricBreakdown', 'Score Breakdown')}
        </h3>

        {config.id === 'reactivity-of-metals' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {scoreResult.breakdown.map((cat, i) => {
              const pct = cat.maxPoints > 0 ? Math.round((cat.points / cat.maxPoints) * 100) : 0;
              const barColor = cat.points >= cat.maxPoints * 0.7 ? '#059669' :
                               cat.points >= cat.maxPoints * 0.4 ? '#d97706' : '#dc2626';
              const aDone = (id: string) => state.completedActions.includes(id);

              let summaryText = '';
              const highlights: Array<{ ok: boolean; text: string }> = [];

              if (i === 0) {
                const setupOk = ['place-prep-dish', 'place-tube-a', 'place-tube-b', 'place-tube-c', 'place-tube-d'].every(aDone);
                const initFillOk = ['fill-a-r1', 'fill-b-r1', 'fill-c-r1', 'fill-d-r1'].every(aDone);
                const cleanedOk = Boolean(state.flags.metalsCleaned && state.flags.alCleaned);
                if (cat.points === cat.maxPoints) {
                  summaryText = 'All four test tubes were prepared correctly. Metal strips were cleaned and the initial salt solutions were added successfully.';
                } else {
                  const missingParts: string[] = [];
                  if (!setupOk) missingParts.push('test tube stand arrangement');
                  if (!initFillOk) missingParts.push('initial salt solutions');
                  if (!cleanedOk) missingParts.push('sandpaper surface cleaning');
                  summaryText = `Partially completed setup (${cat.points}/${cat.maxPoints} marks). Missing or incomplete: ${missingParts.join(', ')}.`;
                }
                highlights.push(
                  { ok: setupOk, text: setupOk ? 'Test tubes A–D and preparation dish arranged correctly' : 'Complete arranging Tubes A–D and Preparation Dish' },
                  { ok: initFillOk, text: initFillOk ? 'All four initial salt solutions prepared (ZnSO₄, FeSO₄, CuSO₄, Al₂(SO₄)₃)' : 'Ensure all four initial salt solutions are poured' },
                  { ok: cleanedOk, text: cleanedOk ? 'Metal strips cleaned (Al₂O₃ oxide passivation removed)' : 'Clean all four metal strips with sandpaper' }
                );
              } else if (i === 1) {
                const alCount = ['alInZnSO4', 'alInFeSO4', 'alInCuSO4', 'alInAlSO4'].filter((f) => Boolean(state.flags[f])).length;
                const znCount = ['znInZnSO4', 'znInFeSO4', 'znInCuSO4', 'znInAlSO4'].filter((f) => Boolean(state.flags[f])).length;
                const feCount = ['feInZnSO4', 'feInFeSO4', 'feInCuSO4', 'feInAlSO4'].filter((f) => Boolean(state.flags[f])).length;
                const cuCount = ['cuInZnSO4', 'cuInFeSO4', 'cuInCuSO4', 'cuInAlSO4'].filter((f) => Boolean(state.flags[f])).length;
                const rinsesDone = ['rinse-all-r2', 'rinse-all-r3', 'rinse-all-r4'].filter(aDone).length;
                const refillsDone = [
                  'refill-a-r2', 'refill-b-r2', 'refill-c-r2', 'refill-d-r2',
                  'refill-a-r3', 'refill-b-r3', 'refill-c-r3', 'refill-d-r3',
                  'refill-a-r4', 'refill-b-r4', 'refill-c-r4', 'refill-d-r4',
                ].filter(aDone).length;

                if (cat.points === cat.maxPoints) {
                  summaryText = 'All four metals were tested sequentially (Al → Zn → Fe → Cu). Tubes were rinsed and refilled with fresh solutions between testing rounds.';
                } else {
                  const totalTested = alCount + znCount + feCount + cuCount;
                  summaryText = `Completed ${totalTested} of 16 metal–solution tests (${rinsesDone}/3 round rinses and ${refillsDone}/12 fresh refills completed).`;
                }
                highlights.push(
                  { ok: alCount === 4, text: alCount === 4 ? 'Aluminium tested in all four salt solutions' : `Aluminium tested in ${alCount}/4 solutions` },
                  { ok: znCount === 4, text: znCount === 4 ? 'Zinc tested in all four fresh salt solutions' : `Zinc tested in ${znCount}/4 solutions` },
                  { ok: feCount === 4, text: feCount === 4 ? 'Iron tested in all four fresh salt solutions' : `Iron tested in ${feCount}/4 solutions` },
                  { ok: cuCount === 4, text: cuCount === 4 ? 'Copper tested in all four fresh salt solutions' : `Copper tested in ${cuCount}/4 solutions` },
                  {
                    ok: rinsesDone === 3 && refillsDone === 12,
                    text: rinsesDone === 3 && refillsDone === 12
                      ? 'All four tubes rinsed and refilled cleanly between rounds'
                      : `Rinsed ${rinsesDone}/3 rounds and refilled ${refillsDone}/12 fresh solutions`,
                  }
                );
              } else if (i === 2) {
                const calcResults = validateCalculation(config, state, state.studentAnswers);
                const correctCalc = calcResults.filter((r) => r.correct).length;
                const totalCalc = calcResults.length;
                const topicMap: Record<string, string> = {
                  calc_displace_copper: 'Metals displacing copper from CuSO₄',
                  calc_zn_feso4: 'Zinc reaction with FeSO₄',
                  calc_fe_znso4: 'Iron non-reaction with ZnSO₄',
                  calc_passivation_controls: 'Aluminium oxide passivation & rinsing',
                  calc_reactivity_order: 'Final reactivity order (Al > Zn > Fe > Cu)',
                };
                const missedTopics = calcResults.filter((r) => !r.correct).map((r) => topicMap[r.fieldId] || r.fieldId);
                if (correctCalc === totalCalc && totalCalc > 0) {
                  summaryText = 'All displacement, non-displacement, and reactivity-series questions were answered accurately.';
                } else if (correctCalc > 0) {
                  summaryText = `${correctCalc} out of ${totalCalc} observation analysis questions answered correctly. Review the remaining concepts below.`;
                } else {
                  summaryText = 'Observation analysis questions were not answered correctly. Review what displacement vs no-displacement shows in each salt solution.';
                }
                if (missedTopics.length > 0) {
                  highlights.push(...missedTopics.map((topic) => ({ ok: false, text: `Review: ${topic}` })));
                } else {
                  highlights.push({ ok: true, text: `All ${totalCalc}/${totalCalc} conceptual analysis items verified` });
                }
              } else if (i === 3) {
                const qs = config.viva?.questions ?? [];
                const correctViva = qs.filter((q) => state.studentAnswers[`viva_${q.id}`] === q.correctIndex).length;
                const missedQs = qs
                  .map((q, idx) => (state.studentAnswers[`viva_${q.id}`] === q.correctIndex ? null : `Q${idx + 1}`))
                  .filter(Boolean) as string[];
                if (correctViva === qs.length && qs.length > 0) {
                  summaryText = `All ${qs.length} out of ${qs.length} viva voce questions answered correctly.`;
                  highlights.push({ ok: true, text: 'Strong conceptual grasp of displacement reactions and reactivity order' });
                } else {
                  summaryText = `${correctViva} out of ${qs.length} viva voce questions answered correctly.`;
                  if (missedQs.length > 0) {
                    highlights.push({ ok: false, text: `Questions needing review: ${missedQs.join(', ')}` });
                  }
                }
              } else {
                summaryText = cat.explanation;
              }

              return (
                <div
                  key={i}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-inset, rgba(148, 163, 184, 0.06))',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {tDynamic(cat.name)}
                    </span>
                    <span style={{
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      fontFamily: 'var(--font-mono)',
                      color: barColor,
                    }}>
                      {cat.points}/{cat.maxPoints}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div style={{
                    height: 6,
                    borderRadius: 999,
                    background: 'rgba(148, 163, 184, 0.18)',
                    overflow: 'hidden',
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${pct}%`,
                      borderRadius: 999,
                      background: barColor,
                      transition: 'width 0.8s ease-out',
                    }} />
                  </div>

                  <p style={{ margin: 0, fontSize: '0.78rem', lineHeight: 1.5, color: 'var(--text-secondary)' }}>
                    {tDynamic(summaryText)}
                  </p>

                  {highlights.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 2 }}>
                      {highlights.map((item, idx) => (
                        <div
                          key={idx}
                          style={{
                            fontSize: '0.74rem',
                            fontWeight: 500,
                            lineHeight: 1.4,
                            color: item.ok ? '#047857' : '#b45309',
                            display: 'flex',
                            alignItems: 'flex-start',
                            gap: 6,
                          }}
                        >
                          <span style={{ fontWeight: 700 }}>{item.ok ? '✓' : '•'}</span>
                          <span>{tDynamic(item.text)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {scoreResult.breakdown.map((cat, i) => (
              <div key={i}>
                <div style={{
                  display: 'flex', justifyContent: 'space-between',
                  alignItems: 'center', marginBottom: 4,
                }}>
                  <span style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-primary)' }}>
                    {tDynamic(cat.name)}
                  </span>
                  <span style={{
                    fontSize: '0.78rem', fontWeight: 600,
                    fontFamily: 'var(--font-mono)',
                    color: cat.points >= cat.maxPoints * 0.7 ? '#059669' :
                           cat.points >= cat.maxPoints * 0.4 ? '#d97706' : '#dc2626',
                  }}>
                    {cat.points}/{cat.maxPoints}
                  </span>
                </div>
                {/* Progress bar */}
                <div style={{
                  height: 4,
                  borderRadius: 2,
                  background: 'rgba(148, 163, 184, 0.15)',
                  overflow: 'hidden',
                }}>
                  <div style={{
                    height: '100%',
                    width: `${cat.maxPoints > 0 ? Math.min(100, Math.max(0, (cat.points / cat.maxPoints) * 100)) : 0}%`,
                    borderRadius: 2,
                    background: cat.maxPoints > 0 && cat.points >= cat.maxPoints * 0.7 ? '#059669' :
                                cat.maxPoints > 0 && cat.points >= cat.maxPoints * 0.4 ? '#d97706' : '#dc2626',
                    transition: 'width 0.8s ease-out',
                  }} />
                </div>
                <div style={{
                  fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 2,
                }}>
                  {tDynamic(cat.explanation)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mistakes summary */}
      {state.mistakes.length > 0 && (
        <div className="glass-card" style={{ padding: '16px 20px', marginBottom: 20 }}>
          <h3 style={{
            fontSize: '0.75rem', fontWeight: 700, color: '#d97706',
            textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8,
          }}>
            {t('results.mistakesMade', 'Mistakes Made')} ({state.mistakes.length})
          </h3>
          <ul style={{ paddingLeft: 16, margin: 0 }}>
            {[...new Set(state.mistakes)].map((m, i) => (
              <li key={i} style={{
                fontSize: '0.75rem', color: 'var(--text-secondary)',
                marginBottom: 4, lineHeight: 1.4,
              }}>
                {tDynamic(m)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Lab Leaderboard & Class Standing Card */}
      {privateLabContext && (
        <LabResultsLeaderboardCard
          lab={privateLabContext.lab}
          currentUserEmail={user?.email}
          currentUserRole={user?.role}
          currentScore={scoreResult.totalScore}
          onLaunchExperiment={onBackToSelector}
        />
      )}

      {/* Report Button */}
      {reportData && (
        <div style={{ marginBottom: 14 }}>
          <button
            type="button"
            onClick={() => setShowReportModal(true)}
            style={{
              width: '100%',
              padding: '12px 18px',
              borderRadius: 10,
              background: 'linear-gradient(135deg, #0284c7, #0f766e)',
              border: 'none',
              color: '#ffffff',
              fontSize: '0.88rem',
              fontWeight: 800,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              boxShadow: '0 4px 14px rgba(2, 132, 199, 0.35)',
              transition: 'all 0.15s ease',
            }}
          >
            <span>📄</span>
            <span>{t('report.generateReport', 'Generate Lab Report')}</span>
          </button>
        </div>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
        {onBackToLab && (
          <button
            type="button"
            className="btn-secondary"
            onClick={onBackToLab}
            style={{ flex: 1, minWidth: 140 }}
          >
            ← {t('lab.backToLab', 'Back to Lab')}
          </button>
        )}
        <button
          className="btn-secondary"
          onClick={() => dispatch({ type: 'RESET' })}
          style={{ flex: 1, minWidth: 140 }}
        >
          {t('results.tryAgain', 'Try Again')}
        </button>
        <button
          className="btn-primary"
          onClick={onBackToSelector}
          style={{ flex: 1, minWidth: 150 }}
        >
          {t('results.backToExperiments', 'Back to Experiments')}
        </button>
      </div>

      {/* Lab Report Modal */}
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

export default GenericResults;

