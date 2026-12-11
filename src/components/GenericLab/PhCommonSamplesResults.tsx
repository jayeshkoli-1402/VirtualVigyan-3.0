import React from 'react';
import type { ExperimentConfig, ExperimentState } from '../../engine/experimentConfig';
import type { ScoreResult } from '../../engine/scoringEngine';
import type { PrivateLabContext } from '../../types/privateLab';
import { LabResultsLeaderboardCard } from '../leaderboard/LabResultsLeaderboardCard';

type PhCommonSamplesResultsProps = {
  config: ExperimentConfig;
  state: ExperimentState;
  scoreResult: ScoreResult;
  animatedScore: number;
  hasReport: boolean;
  onOpenReport: () => void;
  onRepeat: () => void;
  onBackToSelector: () => void;
  privateLabContext?: PrivateLabContext;
  userEmail?: string;
  userRole?: string;
};

type SampleSpec = {
  code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
  name: string;
  phFieldId: string;
  natureFieldId: string;
  expectedPh: number;
  expectedRangeLabel: string;
  expectedNature: 1 | 2 | 3;
  explanation: string;
};

const SAMPLES: SampleSpec[] = [
  {
    code: 'A',
    name: 'Dilute HCl',
    phFieldId: 'ph_hcl',
    natureFieldId: 'nature_hcl',
    expectedPh: 1.0,
    expectedRangeLabel: '0–2 (≈ 1)',
    expectedNature: 1,
    explanation: 'Dilute HCl is a strong mineral acid that turns pH paper red (pH ≈ 1).',
  },
  {
    code: 'B',
    name: 'Lemon Juice',
    phFieldId: 'ph_lemon',
    natureFieldId: 'nature_lemon',
    expectedPh: 2.5,
    expectedRangeLabel: '1.5–3.5 (≈ 2.5)',
    expectedNature: 1,
    explanation: 'Lemon juice contains citric acid and turns pH paper orange-red (pH ≈ 2–3).',
  },
  {
    code: 'C',
    name: 'Dilute Ethanoic Acid',
    phFieldId: 'ph_ch3cooh',
    natureFieldId: 'nature_ch3cooh',
    expectedPh: 3.5,
    expectedRangeLabel: '2.5–4.5 (≈ 3.5)',
    expectedNature: 1,
    explanation: 'Ethanoic acid is a weak organic acid that turns pH paper orange (pH ≈ 3–4).',
  },
  {
    code: 'D',
    name: 'Distilled Water',
    phFieldId: 'ph_water',
    natureFieldId: 'nature_water',
    expectedPh: 7.0,
    expectedRangeLabel: '6–8 (7)',
    expectedNature: 2,
    explanation: 'Pure distilled water is neutral and turns pH paper green (pH = 7).',
  },
  {
    code: 'E',
    name: 'Dilute NaHCO₃',
    phFieldId: 'ph_nahco3',
    natureFieldId: 'nature_nahco3',
    expectedPh: 8.5,
    expectedRangeLabel: '7.5–9.5 (≈ 8.5)',
    expectedNature: 3,
    explanation: 'Dilute NaHCO₃ is a weakly basic salt solution turning pH paper blue-green (pH ≈ 8–9).',
  },
  {
    code: 'F',
    name: 'Dilute NaOH',
    phFieldId: 'ph_naoh',
    natureFieldId: 'nature_naoh',
    expectedPh: 13.0,
    expectedRangeLabel: '12–14 (≈ 13)',
    expectedNature: 3,
    explanation: 'Dilute NaOH is a strong base that turns pH paper dark violet (pH ≈ 13–14).',
  },
];

const NATURE_META: Record<number, { label: string; bg: string; color: string; border: string }> = {
  1: {
    label: 'Acidic',
    bg: 'rgba(220, 38, 38, 0.12)',
    color: '#dc2626',
    border: 'rgba(220, 38, 38, 0.3)',
  },
  2: {
    label: 'Neutral',
    bg: 'rgba(5, 150, 105, 0.12)',
    color: '#059669',
    border: 'rgba(5, 150, 105, 0.3)',
  },
  3: {
    label: 'Basic',
    bg: 'rgba(37, 99, 235, 0.12)',
    color: '#2563eb',
    border: 'rgba(37, 99, 235, 0.3)',
  },
};

function getPerformanceSummary(score: number): {
  remark: string;
  sentence: string;
  color: string;
} {
  if (score >= 90) {
    return {
      remark: 'Excellent',
      sentence: 'Great job accurately testing every sample and classifying its pH nature.',
      color: '#059669',
    };
  }
  if (score >= 75) {
    return {
      remark: 'Very Good',
      sentence: 'Solid practical work! Review any minor observation differences below.',
      color: '#0284c7',
    };
  }
  if (score >= 60) {
    return {
      remark: 'Good',
      sentence: 'Good effort—compare each strip color closely with the pH chart to sharpen accuracy.',
      color: '#d97706',
    };
  }
  return {
    remark: 'Needs Improvement',
    sentence: 'Keep practicing! Carefully match each pH strip against the 1–14 color chart.',
    color: '#dc2626',
  };
}

export const PhCommonSamplesResults: React.FC<PhCommonSamplesResultsProps> = ({
  config,
  state,
  scoreResult,
  animatedScore,
  hasReport,
  onOpenReport,
  onRepeat,
  onBackToSelector,
  privateLabContext,
  userEmail,
  userRole,
}) => {
  const safeTotalScore =
    typeof scoreResult?.totalScore === 'number' && Number.isFinite(scoreResult.totalScore)
      ? Math.max(0, Math.min(100, scoreResult.totalScore))
      : 0;
  const displayAnimatedScore =
    typeof animatedScore === 'number' && Number.isFinite(animatedScore)
      ? Math.max(0, Math.min(100, animatedScore))
      : safeTotalScore;

  const perf = getPerformanceSummary(safeTotalScore);
  const answers: Record<string, unknown> = state?.studentAnswers ?? {};

  const parseFiniteNumber = (val: unknown): number | undefined => {
    if (typeof val === 'number' && Number.isFinite(val)) return val;
    if (typeof val === 'string' && val.trim() !== '') {
      const n = Number(val);
      if (Number.isFinite(n)) return n;
    }
    return undefined;
  };

  // Build observation rows
  const observationRows = SAMPLES.map((sample) => {
    const studentPh = parseFiniteNumber(answers[sample.phFieldId]);
    const rawNature = parseFiniteNumber(answers[sample.natureFieldId]);
    const phOk = studentPh !== undefined && Math.abs(studentPh - sample.expectedPh) <= 1.0;
    const natureRounded = rawNature !== undefined ? Math.round(rawNature) : undefined;
    const natureOk = natureRounded !== undefined && Math.abs(natureRounded - sample.expectedNature) <= 0.1;

    return {
      sample,
      studentPh,
      studentNature: natureRounded,
      phOk,
      natureOk,
      allOk: phOk && natureOk,
    };
  });

  // Collect incorrect answers (observations + viva + procedure mistakes)
  const feedbackItems: Array<{
    title: string;
    correctLabel: string;
    explanation: string;
  }> = [];

  for (const row of observationRows) {
    if (!row.allOk) {
      const studentNatureText =
        row.studentNature !== undefined && NATURE_META[row.studentNature]
          ? NATURE_META[row.studentNature].label
          : 'Not recorded';
      const studentPhText = row.studentPh !== undefined ? `pH ${row.studentPh}` : 'No pH entered';
      const correctNatureText = NATURE_META[row.sample.expectedNature]?.label ?? 'Unknown';

      feedbackItems.push({
        title: `Sample ${row.sample.code} (${row.sample.name}) — Recorded: ${studentPhText}, ${studentNatureText}`,
        correctLabel: `${correctNatureText} (${row.sample.expectedRangeLabel})`,
        explanation: row.sample.explanation,
      });
    }
  }

  for (const [idx, q] of (config?.viva?.questions ?? []).entries()) {
    const picked = parseFiniteNumber(answers[`viva_${q.id}`]);
    if (picked !== q.correctIndex) {
      feedbackItems.push({
        title: `Viva Q${idx + 1}: ${q.question ?? 'Conceptual question'}`,
        correctLabel: q.options?.[q.correctIndex] ?? 'Correct option',
        explanation: q.explanation ?? '',
      });
    }
  }

  const rawMistakes = Array.isArray(state?.mistakes) ? state.mistakes : [];
  const uniqueMistakes = [...new Set(rawMistakes.filter((m): m is string => typeof m === 'string' && m.trim().length > 0))];
  for (const m of uniqueMistakes) {
    feedbackItems.push({
      title: 'Laboratory Procedure Note',
      correctLabel: 'Follow step-by-step protocol',
      explanation: m,
    });
  }

  return (
    <div
      style={{
        maxWidth: 720,
        width: '100%',
        margin: '0 auto',
        padding: '12px 12px 48px',
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
      }}
    >
      {/* Classroom Lab Banner (if applicable) */}
      {privateLabContext && (
        <div
          style={{
            padding: '12px 16px',
            borderRadius: 'var(--radius-lg)',
            background: 'rgba(2, 132, 199, 0.08)',
            border: '1px solid rgba(2, 132, 199, 0.3)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', color: '#0284c7' }}>
              Classroom Lab Evaluation
            </div>
            <div style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {privateLabContext.lab.title}
            </div>
          </div>
          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 700,
              color: '#059669',
              background: 'rgba(5, 150, 105, 0.12)',
              border: '1px solid rgba(5, 150, 105, 0.3)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            ✓ Recorded to Gradebook
          </span>
        </div>
      )}

      {/* SECTION 1: FINAL SCORE */}
      <section
        className="card"
        style={{
          padding: '24px 20px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <div
          style={{
            fontSize: '0.72rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            color: 'var(--text-muted)',
          }}
        >
          Finding the pH of Common Samples • Final Score
        </div>
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'baseline',
            gap: 6,
            padding: '10px 24px',
            borderRadius: 'var(--radius-xl)',
            background: `${perf.color}12`,
            border: `2px solid ${perf.color}`,
          }}
        >
          <span
            style={{
              fontSize: '2.25rem',
              fontWeight: 800,
              fontFamily: 'var(--font-mono)',
              color: perf.color,
              lineHeight: 1,
            }}
          >
            {displayAnimatedScore}
          </span>
          <span style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-muted)' }}>
            / 100
          </span>
        </div>
        <div style={{ fontSize: '1.15rem', fontWeight: 800, color: perf.color }}>
          {perf.remark}
        </div>
        <p style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', margin: 0, maxWidth: 460 }}>
          {perf.sentence}
        </p>
      </section>

      {/* SECTION 2: SCORE BREAKDOWN */}
      <section className="card" style={{ padding: '18px 20px' }}>
        <h3
          style={{
            fontSize: '0.76rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--text-secondary)',
            margin: '0 0 12px',
          }}
        >
          Score Breakdown
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(scoreResult?.breakdown ?? [])
            .filter((cat) => (cat?.maxPoints ?? 0) > 0)
            .map((cat, idx) => {
              const safePoints = typeof cat.points === 'number' && Number.isFinite(cat.points) ? cat.points : 0;
              const safeMax = typeof cat.maxPoints === 'number' && Number.isFinite(cat.maxPoints) && cat.maxPoints > 0 ? cat.maxPoints : 1;
              const pct = Math.min(100, Math.max(0, Math.round((safePoints / safeMax) * 100)));
              const barColor =
                pct >= 75 ? '#059669' : pct >= 45 ? '#d97706' : '#dc2626';
              return (
                <div
                  key={idx}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--bg-inset)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {cat.name}
                    </span>
                    <span
                      style={{
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        fontFamily: 'var(--font-mono)',
                        color: barColor,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {safePoints} / {cat.maxPoints}
                    </span>
                  </div>
                  <div
                    style={{
                      height: 6,
                      borderRadius: 9999,
                      background: 'var(--border)',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: '100%',
                        width: `${pct}%`,
                        borderRadius: 9999,
                        background: barColor,
                        transition: 'width 0.5s ease-out',
                      }}
                    />
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {/* SECTION 3: OBSERVATION SUMMARY */}
      <section className="card" style={{ padding: '18px 20px' }}>
        <h3
          style={{
            fontSize: '0.76rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--text-secondary)',
            margin: '0 0 12px',
          }}
        >
          Observation Summary
        </h3>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
            <thead>
              <tr style={{ borderBottom: '1.5px solid var(--border)', textAlign: 'left', color: 'var(--text-muted)' }}>
                <th style={{ padding: '8px 10px', fontWeight: 700 }}>Sample</th>
                <th style={{ padding: '8px 10px', fontWeight: 700 }}>Approximate pH</th>
                <th style={{ padding: '8px 10px', fontWeight: 700 }}>Nature</th>
                <th style={{ padding: '8px 10px', fontWeight: 700, textAlign: 'right' }}>Result</th>
              </tr>
            </thead>
            <tbody>
              {observationRows.map(({ sample, studentPh, studentNature, allOk }) => {
                const displayNatureKey = studentNature && NATURE_META[studentNature] ? studentNature : sample.expectedNature;
                const badge = NATURE_META[displayNatureKey];
                const phText = studentPh !== undefined ? studentPh.toFixed(1) : '—';

                return (
                  <tr key={sample.code} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '9px 10px', fontWeight: 600, color: 'var(--text-primary)' }}>
                      <span style={{ color: 'var(--text-muted)', marginRight: 6 }}>{sample.code}.</span>
                      {sample.name}
                    </td>
                    <td style={{ padding: '9px 10px', fontFamily: 'var(--font-mono)', fontWeight: 600, color: 'var(--text-primary)' }}>
                      {phText}
                    </td>
                    <td style={{ padding: '9px 10px' }}>
                      {studentNature && NATURE_META[studentNature] ? (
                        <span
                          style={{
                            display: 'inline-block',
                            padding: '2px 9px',
                            borderRadius: 9999,
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            background: badge.bg,
                            color: badge.color,
                            border: `1px solid ${badge.border}`,
                          }}
                        >
                          {badge.label}
                        </span>
                      ) : (
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>—</span>
                      )}
                    </td>
                    <td style={{ padding: '9px 10px', textAlign: 'right' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: '0.74rem',
                          fontWeight: 700,
                          color: allOk ? '#059669' : '#dc2626',
                        }}
                      >
                        {allOk ? '✓ Correct' : '✗ Review'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 4: INCORRECT ANSWERS AND FEEDBACK */}
      <section className="card" style={{ padding: '18px 20px' }}>
        <h3
          style={{
            fontSize: '0.76rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: feedbackItems.length > 0 ? '#d97706' : '#059669',
            margin: '0 0 12px',
          }}
        >
          {feedbackItems.length > 0 ? 'Incorrect Answers & Feedback' : 'Answer Verification'}
        </h3>

        {feedbackItems.length === 0 ? (
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(5, 150, 105, 0.1)',
              border: '1px solid rgba(5, 150, 105, 0.3)',
              color: '#059669',
              fontSize: '0.82rem',
              fontWeight: 600,
            }}
          >
            ✓ All pH observations, classifications, and viva answers are correct!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {feedbackItems.map((item, idx) => (
              <div
                key={idx}
                style={{
                  padding: '10px 12px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(220, 38, 38, 0.06)',
                  border: '1px solid rgba(220, 38, 38, 0.25)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                }}
              >
                <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                  {item.title}
                </div>
                <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#059669' }}>
                  Correct: {item.correctLabel}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  {item.explanation}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SECTION 5: CONCLUSION */}
      <section
        className="card"
        style={{
          padding: '16px 20px',
          background: 'rgba(8, 145, 178, 0.06)',
          border: '1px solid rgba(8, 145, 178, 0.25)',
        }}
      >
        <h3
          style={{
            fontSize: '0.76rem',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            color: 'var(--accent)',
            margin: '0 0 6px',
          }}
        >
          Conclusion
        </h3>
        <p style={{ fontSize: '0.82rem', color: 'var(--text-primary)', lineHeight: 1.55, margin: 0 }}>
          Universal indicator / pH paper produces distinct color changes across the pH scale (1–14), allowing us to identify solutions as <strong>acidic</strong> (pH &lt; 7: dilute HCl, lemon juice, dilute ethanoic acid), <strong>neutral</strong> (pH = 7: distilled water), or <strong>basic</strong> (pH &gt; 7: dilute NaHCO₃, dilute NaOH).
        </p>
      </section>

      {/* Classroom Leaderboard (if applicable) */}
      {privateLabContext?.lab && (
        <LabResultsLeaderboardCard
          lab={privateLabContext.lab}
          currentUserEmail={userEmail}
          currentUserRole={userRole}
          currentScore={safeTotalScore}
          onLaunchExperiment={onBackToSelector}
        />
      )}

      {/* SECTION 6: ACTION BUTTONS */}
      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 10,
        }}
      >
        {hasReport && (
          <button
            type="button"
            onClick={onOpenReport}
            className="btn btn-primary"
            style={{
              padding: '11px 16px',
              background: 'linear-gradient(135deg, #0284c7, #0f766e)',
              borderColor: 'transparent',
            }}
          >
            <span>📄</span>
            <span>Generate Lab Report</span>
          </button>
        )}
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onRepeat}
          style={{ padding: '11px 16px' }}
        >
          <span>🔄</span>
          <span>Repeat Experiment</span>
        </button>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onBackToSelector}
          style={{ padding: '11px 16px' }}
        >
          <span>←</span>
          <span>Return to Experiment List</span>
        </button>
      </section>
    </div>
  );
};
