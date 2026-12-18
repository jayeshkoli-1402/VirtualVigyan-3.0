/**
 * ═══════════════════════════════════════════════════════════════════
 *  GenericInstructions — Config-driven instructions panel
 * ═══════════════════════════════════════════════════════════════════
 */

import React, { useState } from 'react';
import type { ExperimentConfig, ExperimentState, ExperimentAction } from '../../engine/experimentConfig';
import { evaluateCondition } from '../../engine/experimentRunner';
import { useLanguage } from '../../i18n/LanguageContext';
import { EXPERIMENT_TRANSLATIONS } from '../../i18n/experimentTranslations';
import { getStepWhyExplanation } from '../../data/experimentWhyData';
import ContextualWhyModal from '../common/ContextualWhyModal';
import LabCompletionConfirmModal from '../common/LabCompletionConfirmModal';

type GenericInstructionsProps = {
  config: ExperimentConfig;
  state: ExperimentState;
  dispatch: React.Dispatch<ExperimentAction>;
  mistakeMessage: string | null;
  statusMessage?: string | null;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  hideProcedure?: boolean;
};

const GenericInstructions: React.FC<GenericInstructionsProps> = ({
  config,
  state,
  dispatch,
  mistakeMessage,
  statusMessage = null,
  isCollapsed,
  onToggleCollapse,
  hideProcedure = false,
}) => {
  const { t, language, tDynamic } = useLanguage();
  const [whyModalOpen, setWhyModalOpen] = useState<boolean>(false);
  const [completionModalOpen, setCompletionModalOpen] = useState<boolean>(false);
  const currentStep = config.steps[state.currentStepIndex];

  // Get dynamic instruction text
  const getInstruction = (): string => {
    if (!currentStep) return '';
    if (currentStep.dynamicInstructions) {
      for (const di of currentStep.dynamicInstructions) {
        if (evaluateCondition(di.condition, state)) {
          return di.instruction;
        }
      }
    }
    return currentStep.instruction;
  };

  // Check if button advance is allowed for current step
  const hasActions = (currentStep?.requiredActions.length ?? 0) > 0;
  const stepActionsCompleted = currentStep?.requiredActions.every(
    a => state.completedActions.includes(a)
  ) ?? true;

  const isPropertiesActionStep =
    (config.id === 'properties-acids-bases' || config.id === 'properties-acetic-acid' || config.id === 'soap-cleaning-action') &&
    currentStep?.advanceMode === 'button' &&
    hasActions;

  const propertiesStepVerified = (() => {
    if (!isPropertiesActionStep) return true;
    if (!stepActionsCompleted) return false;
    if (Object.values(state.animations).some(Boolean)) return false;
    if (config.id === 'soap-cleaning-action') {
      if (currentStep.id === 'fill-water') {
        return Boolean(state.flags['softWaterFilled']) && Boolean(state.flags['hardWaterFilled']);
      }
      if (currentStep.id === 'test-soft-water') {
        return Boolean(state.flags['softLatherComplete']) && !state.flags['softCorked'];
      }
      if (currentStep.id === 'test-hard-water') {
        return (
          Boolean(state.flags['scumObserved']) &&
          Boolean(state.flags['hardLatherComplete']) &&
          !state.flags['hardCorked']
        );
      }
      return true;
    }
    if (config.id === 'properties-acetic-acid') {
      if (currentStep.id === 'test-odour') {
        return Boolean(state.flags['odourNoted']) && !state.animations['isWaftingOdour'];
      }
      if (currentStep.id === 'test-miscibility') {
        return (
          Boolean(state.flags['waterAddedTube2']) &&
          Boolean(state.flags['aceticAddedTube2']) &&
          Boolean(state.flags['solubilityConfirmed'])
        );
      }
      if (currentStep.id === 'test-litmus') {
        return Boolean(state.flags['rodHasAcetic']) && Boolean(state.flags['litmusTurnedRed']);
      }
      if (currentStep.id === 'test-nahco3') {
        return (
          Boolean(state.flags['nahco3Added']) &&
          Boolean(state.flags['nahco3Reacted']) &&
          Boolean(state.flags['co2PassedToLimewater']) &&
          Boolean(state.flags['limewaterMilky'])
        );
      }
      return true;
    }
    if (currentStep.id === 'test-litmus') {
      return (
        Boolean(state.flags['litmusTestedHCl']) &&
        Boolean(state.flags['litmusTestedNaOH']) &&
        !state.animations['isLitmusHCl'] &&
        !state.animations['isLitmusNaOH']
      );
    }
    if (currentStep.id === 'test-zinc') {
      return (
        Boolean(state.flags['zincInHCl']) &&
        Boolean(state.flags['splinterTestedHCl']) &&
        Boolean(state.flags['zincInNaOH']) &&
        Boolean(state.flags['naohWarmed']) &&
        Boolean(state.flags['splinterTestedNaOH']) &&
        !state.animations['isWarmingNaOH']
      );
    }
    if (currentStep.id === 'test-carbonate') {
      return (
        Boolean(state.flags['na2co3InHCl']) &&
        Boolean(state.flags['co2PassedToLimewater']) &&
        Boolean(state.flags['limewaterMilky']) &&
        Boolean(state.flags['na2co3InNaOH'])
      );
    }
    return true;
  })();

  // Button is shown only if step is button-advance and all required actions are done
  // (for properties-acids-bases lab steps, keep the button visibly disabled until all required tests complete)
  const showAdvanceButton =
    isPropertiesActionStep ||
    (currentStep?.advanceMode === 'button' && (!hasActions || stepActionsCompleted));
  const isAdvanceDisabled = isPropertiesActionStep && !propertiesStepVerified;


  const confirmAndAdvance = () => {
    setCompletionModalOpen(false);
    // Notify element click for any registered interaction triggers
    dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'advance-step' } });
    // Advance to next experiment step
    dispatch({ type: 'ADVANCE_STEP' });
  };

  const handleAdvance = () => {
    const nextStep = config.steps[state.currentStepIndex + 1];
    if ((config.id === 'properties-acids-bases' || config.id === 'properties-acetic-acid' || config.id === 'soap-cleaning-action') && nextStep?.type === 'calculation') {
      if (isAdvanceDisabled || !stepActionsCompleted || !propertiesStepVerified) {
        return;
      }
      setCompletionModalOpen(true);
      return;
    }
    confirmAndAdvance();
  };

  if (isCollapsed) {
    return (
      <div style={{ padding: '8px 4px', height: '100%' }}>
        <button
          onClick={onToggleCollapse}
          style={{
            all: 'unset', cursor: 'pointer', fontSize: '0.7rem',
            color: 'var(--text-muted)', padding: '2px 4px',
            borderRadius: 4, border: '1px solid var(--border)',
          }}
        >
          ←
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: '12px 14px 76px 14px', height: '100%', overflow: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{
          fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)',
          textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0,
        }}>
          {t('lab.instructions', 'Instructions')}
        </h2>
        <button
          onClick={onToggleCollapse}
          title={t('lab.collapseInstructions', 'Collapse Instructions')}
          style={{
            all: 'unset', cursor: 'pointer', fontSize: '0.7rem',
            color: 'var(--text-muted)', padding: '2px 4px',
            borderRadius: 4, border: '1px solid var(--border)',
          }}
        >
          →
        </button>
      </div>

      {/* Current instruction */}
      {(() => {
        const localized = EXPERIMENT_TRANSLATIONS[config.id]?.[language]?.steps[currentStep?.id];
        const stepTitle = localized?.title || (currentStep?.label ? tDynamic(currentStep.label) : t('common.step', 'Step'));
        const dynamicMatch = currentStep?.dynamicInstructions?.find((di) => evaluateCondition(di.condition, state));
        const stepInstruction =
          ((config.id === 'types-of-reactions' || config.id === 'reactivity-of-metals' || config.id === 'ph-metric-titration' || config.id === 'conductometric-titration' || config.id === 'soap-cleaning-action' || config.id === 'water-acidity' || config.id === 'acid-value-oil' || config.id === 'dissolved-oxygen-winkler' || config.id === 'mixture-compound-iron-sulphur' || config.id === 'true-solution-colloid-suspension') && dynamicMatch)
            ? tDynamic(dynamicMatch.instruction)
            : (localized?.instruction || tDynamic(getInstruction()));
        const whyExplanation = currentStep ? getStepWhyExplanation(config.id, currentStep.id, language) : null;

        return (
          <div style={{
            padding: '12px 14px',
            borderRadius: 'var(--radius-md)',
            background: hideProcedure
              ? 'linear-gradient(135deg, rgba(239, 68, 68, 0.08), rgba(220, 38, 38, 0.05))'
              : 'linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(13, 148, 136, 0.06))',
            border: hideProcedure
              ? '1.5px solid rgba(239, 68, 68, 0.3)'
              : '1.5px solid rgba(37, 99, 235, 0.22)',
            boxShadow: hideProcedure
              ? '0 2px 8px rgba(239, 68, 68, 0.08)'
              : '0 2px 8px rgba(37, 99, 235, 0.06)',
          }}>
            <div style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              color: hideProcedure ? '#dc2626' : '#1d4ed8',
              letterSpacing: '0.02em',
              marginBottom: 6,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 6,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {hideProcedure && <span>🔒</span>}
                <span>{hideProcedure ? t('lab.assessmentMode', 'Assessment Mode') : stepTitle}</span>
              </div>

              {/* Contextual Why Button */}
              {whyExplanation && !hideProcedure && (
                <button
                  id="btn-step-why"
                  type="button"
                  onClick={() => setWhyModalOpen(true)}
                  aria-label={t('why.buttonAria', 'Learn the scientific reason behind this step')}
                  title={t('why.buttonAria', 'Learn the scientific reason behind this step')}
                  style={{
                    all: 'unset',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                    padding: '2px 8px',
                    borderRadius: '6px',
                    background: 'rgba(37, 99, 235, 0.15)',
                    border: '1px solid rgba(37, 99, 235, 0.35)',
                    color: '#1d4ed8',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    transition: 'all 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(37, 99, 235, 0.25)';
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(37, 99, 235, 0.15)';
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <span style={{ fontWeight: 800 }}>?</span>
                  <span>{t('why.buttonLabel', 'Why?')}</span>
                </button>
              )}
            </div>

            {hideProcedure ? (
              <div style={{
                fontSize: '0.8rem',
                lineHeight: 1.5,
                color: 'var(--text-secondary)',
              }}>
                {t('lab.procedureHidden', 'Detailed step instructions are concealed by your instructor for this evaluation. Proceed with the reaction using standard laboratory protocols.')}
              </div>
            ) : (
              <div style={{
                fontSize: '0.8125rem',
                lineHeight: 1.5,
                color: 'var(--text-primary)',
                fontWeight: 450,
              }}>
                {stepInstruction}
              </div>
            )}
          </div>
        );
      })()}

      {/* Metal-Specific Observation / What to Observe Callout (shown only after testing actions complete) */}
      {config.id === 'reactivity-of-metals' && !hideProcedure && !Object.values(state.animations).some(Boolean) && (() => {
        type ObsGuide = { lead: string; items: Array<{ tube: string; detail: string }>; note?: string };
        const guideMap: Record<string, { ready: boolean; guide: ObsGuide }> = {
          'test-aluminium': {
            ready: Boolean(state.flags.alInZnSO4 && state.flags.alInFeSO4 && state.flags.alInCuSO4 && state.flags.alInAlSO4),
            guide: {
              lead: 'Inspect Tubes A–D carefully for solution colour changes and any metallic deposit formed on the aluminium strip:',
              items: [
                { tube: 'Tube A (Al + ZnSO₄)', detail: 'Look for a dark-grey zinc deposit on the strip while the solution stays colourless.' },
                { tube: 'Tube B (Al + FeSO₄)', detail: 'Observe the pale-green solution fading toward colourless with a dark-grey iron deposit.' },
                { tube: 'Tube C (Al + CuSO₄)', detail: 'Observe the fading blue colour and reddish-brown copper deposit on the strip.' },
                { tube: 'Tube D (Al + Al₂(SO₄)₃)', detail: 'Same-metal control — observe that there is no significant visible change in the solution or strip.' },
              ],
              note: 'Idealized expected observations: Aluminium’s protective Al₂O₃ oxide film can reform in water and delay or hinder visible reactions in ordinary aqueous conditions.',
            },
          },
          'test-zinc': {
            ready: Boolean(state.flags.znInZnSO4 && state.flags.znInFeSO4 && state.flags.znInCuSO4 && state.flags.znInAlSO4),
            guide: {
              lead: 'Compare all four tubes (A–D) to see where displacement took place:',
              items: [
                { tube: 'Tube A (Zn + ZnSO₄)', detail: 'Same-metal control — observe that there is no significant visible change in the solution or zinc strip.' },
                { tube: 'Tube B (Zn + FeSO₄)', detail: 'Observe the pale-green solution fading toward colourless and dark-grey iron deposition on zinc.' },
                { tube: 'Tube C (Zn + CuSO₄)', detail: 'Observe the fading blue colour and reddish-brown copper deposit on the zinc strip.' },
                { tube: 'Tube D (Zn + Al₂(SO₄)₃)', detail: 'Observe no significant visible change in the colourless solution or zinc strip.' },
              ],
            },
          },
          'test-iron': {
            ready: Boolean(state.flags.feInZnSO4 && state.flags.feInFeSO4 && state.flags.feInCuSO4 && state.flags.feInAlSO4),
            guide: {
              lead: 'Examine Tubes A–D carefully for solution colour shifts or surface deposits on iron:',
              items: [
                { tube: 'Tube A (Fe + ZnSO₄)', detail: 'Observe that there is no significant visible change in the colourless solution or iron strip.' },
                { tube: 'Tube B (Fe + FeSO₄)', detail: 'Same-metal control — observe that the pale-green solution and iron surface remain unchanged.' },
                { tube: 'Tube C (Fe + CuSO₄)', detail: 'Observe the blue solution changing towards pale green and the reddish-brown copper deposit on iron.' },
                { tube: 'Tube D (Fe + Al₂(SO₄)₃)', detail: 'Observe no significant visible change in the colourless solution or iron strip.' },
              ],
            },
          },
          'test-copper': {
            ready: Boolean(state.flags.cuInZnSO4 && state.flags.cuInFeSO4 && state.flags.cuInCuSO4 && state.flags.cuInAlSO4),
            guide: {
              lead: 'Inspect all four tubes (A–D) carefully and check whether any displacement occurred:',
              items: [
                { tube: 'Tube A (Cu + ZnSO₄)', detail: 'Observe no significant visible change in the colourless solution or copper strip.' },
                { tube: 'Tube B (Cu + FeSO₄)', detail: 'Observe that the pale-green solution and copper surface remain unchanged.' },
                { tube: 'Tube C (Cu + CuSO₄)', detail: 'Same-metal control — observe that the blue solution and copper strip remain unchanged.' },
                { tube: 'Tube D (Cu + Al₂(SO₄)₃)', detail: 'Observe no significant visible change in the colourless solution or copper strip.' },
              ],
            },
          },
        };

        const entry = currentStep ? guideMap[currentStep.id] : undefined;
        if (!entry || !entry.ready) return null;

        return (
          <div
            id={`observation-guide-${currentStep.id}`}
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--radius-md)',
              background: 'rgba(245, 158, 11, 0.08)',
              border: '1.5px solid rgba(217, 119, 6, 0.35)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#b45309', letterSpacing: '0.02em' }}>
              👁️ {tDynamic('Observation / What to Observe')}
            </div>
            <div style={{ fontSize: '0.77rem', lineHeight: 1.45, color: 'var(--text-primary)', fontWeight: 500 }}>
              {tDynamic(entry.guide.lead)}
            </div>
            <ul style={{ margin: '2px 0 0 0', paddingLeft: 16, display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.74rem', lineHeight: 1.4, color: 'var(--text-secondary)' }}>
              {entry.guide.items.map((item) => (
                <li key={item.tube}>
                  <strong style={{ color: 'var(--text-primary)' }}>{tDynamic(item.tube)}:</strong> {tDynamic(item.detail)}
                </li>
              ))}
            </ul>
            {entry.guide.note && (
              <div style={{ fontSize: '0.71rem', lineHeight: 1.4, color: '#92400e', background: 'rgba(254, 243, 199, 0.65)', padding: '6px 8px', borderRadius: 6, marginTop: 2 }}>
                {tDynamic(entry.guide.note)}
              </div>
            )}
          </div>
        );
      })()}

      {/* Interactive Settling Action for Mixture Stability step */}
      {currentStep?.id === 'observe-stability' && !state.flags['stabilityObserved'] && (
        <button
          id="btn-instructions-settle"
          className="btn-primary animate-fade-in"
          onClick={() => {
            dispatch({ type: 'CLICK_ELEMENT', payload: { elementId: 'observe-settling' } });
          }}
          style={{
            fontSize: '0.85rem',
            fontWeight: 700,
            width: '100%',
            padding: '10px 16px',
            background: 'linear-gradient(135deg, #d97706, #b45309)',
            boxShadow: '0 4px 14px rgba(217, 119, 6, 0.35)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <span>⏳ {tDynamic('Leave Undisturbed (Wait 5 Mins)')}</span>
        </button>
      )}

      {/* Advance button */}
      {(showAdvanceButton || (currentStep?.id === 'observe-stability' && Boolean(state.flags['stabilityObserved']))) && (
        <button
          id="btn-instructions-advance"
          className="btn-primary animate-fade-in"
          disabled={isAdvanceDisabled}
          title={
            isAdvanceDisabled
              ? tDynamic('Complete all required practical tests in this step to continue.')
              : undefined
          }
          onClick={handleAdvance}
          style={{
            fontSize: '0.85rem',
            fontWeight: 700,
            width: '100%',
            padding: '10px 16px',
            background: isAdvanceDisabled
              ? 'var(--bg-secondary)'
              : 'linear-gradient(135deg, #2563eb, #1d4ed8)',
            color: isAdvanceDisabled ? 'var(--text-muted)' : '#ffffff',
            border: isAdvanceDisabled ? '1px solid var(--border)' : undefined,
            boxShadow: isAdvanceDisabled ? 'none' : '0 4px 14px rgba(37, 99, 235, 0.35)',
            opacity: isAdvanceDisabled ? 0.65 : 1,
            cursor: isAdvanceDisabled ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          <span>
            {(() => {
              const nextStep = config.steps[state.currentStepIndex + 1];
              if (nextStep?.type === 'calculation') {
                return t('lab.proceedCalculation', 'Proceed to Calculation →');
              }
              return t('lab.advanceStep', 'Continue to Next Step →');
            })()}
          </span>
        </button>
      )}


      {/* Step checklist */}
      <div style={{ flex: 1 }}>
        <div style={{
          fontSize: '0.65rem', fontWeight: 600, color: 'var(--text-muted)',
          textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8,
        }}>
          {t('nav.progress', 'Progress')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {config.steps
            .filter(s => s.type !== 'results')
            .map((step, i) => {
              const isCompleted = i < state.currentStepIndex;
              const isCurrent = i === state.currentStepIndex;

              return (
                <div
                  key={step.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '5px 8px',
                    borderRadius: 'var(--radius-sm)',
                    background: isCurrent ? 'rgba(37, 99, 235, 0.06)' : 'transparent',
                    fontSize: '0.72rem',
                    color: isCompleted ? 'var(--accent-teal)' :
                           isCurrent ? 'var(--text-primary)' :
                           'var(--text-muted)',
                    fontWeight: isCurrent ? 600 : 400,
                  }}
                >
                  <span style={{ fontSize: '0.65rem', width: 14, textAlign: 'center' }}>
                    {isCompleted ? '✓' : isCurrent ? '●' : '○'}
                  </span>
                  {EXPERIMENT_TRANSLATIONS[config.id]?.[language]?.steps[step.id]?.title || tDynamic(step.label)}
                </div>
              );
            })}
        </div>
      </div>

      {/* Success / status message toast */}
      {statusMessage && (
        <div
          id="generic-status-toast"
          style={{
            padding: '8px 12px',
            borderRadius: 'var(--radius-md)',
            background: '#ecfdf5',
            border: '1px solid #a7f3d0',
            color: '#047857',
            fontSize: '0.75rem',
            lineHeight: 1.4,
            fontWeight: 600,
            animation: 'slideInUp 0.2s ease-out',
          }}
        >
          ✓ {tDynamic(statusMessage)}
        </div>
      )}

      {/* Mistake message toast */}
      {mistakeMessage && (
        <div style={{
          padding: '8px 12px',
          borderRadius: 'var(--radius-md)',
          background: '#fffbeb',
          border: '1px solid #fde68a',
          color: '#b45309',
          fontSize: '0.75rem',
          lineHeight: 1.4,
          animation: 'slideInUp 0.2s ease-out',
        }}>
          ⚠️ {tDynamic(mistakeMessage)}
        </div>
      )}

      {/* Chemistry / Governing Principle info card */}
      {config.chemistry.reaction && (
        <div style={{
          marginTop: 'auto',
          marginBottom: 6,
          padding: '12px 14px',
          borderRadius: 'var(--radius-md)',
          background: 'linear-gradient(135deg, rgba(99, 102, 241, 0.08), rgba(139, 92, 246, 0.05))',
          border: '1.5px solid rgba(99, 102, 241, 0.25)',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.04)',
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.72rem',
            fontWeight: 700,
            color: '#6366f1',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: 6,
          }}>
            <span>⚖️</span>
            <span>{tDynamic(config.chemistry.reactionType || 'Governing Principle')}</span>
          </div>
          <div style={{
            fontSize: '0.75rem',
            lineHeight: 1.55,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-sans)',
            whiteSpace: 'normal',
            overflowWrap: 'anywhere',
          }}>
            {config.chemistry.reaction}
          </div>
        </div>
      )}

      {/* Contextual Why Explanation Modal */}
      {(() => {
        const whyExplanation = currentStep ? getStepWhyExplanation(config.id, currentStep.id, language) : null;
        const localized = EXPERIMENT_TRANSLATIONS[config.id]?.[language]?.steps[currentStep?.id];
        const stepTitle = localized?.title || (currentStep?.label ? tDynamic(currentStep.label) : t('common.step', 'Step'));

        return (
          <>
            <ContextualWhyModal
              isOpen={whyModalOpen}
              onClose={() => setWhyModalOpen(false)}
              stepTitle={stepTitle}
              conceptTitle={whyExplanation?.conceptTitle}
              explanation={whyExplanation?.explanation || ''}
            />
            <LabCompletionConfirmModal
              isOpen={completionModalOpen}
              onContinue={confirmAndAdvance}
              onStayInLab={() => setCompletionModalOpen(false)}
            />
          </>
        );
      })()}
    </div>
  );
};

export default GenericInstructions;

