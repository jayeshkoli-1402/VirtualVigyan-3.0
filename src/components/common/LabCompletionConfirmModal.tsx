import React, { useEffect, useRef } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';

export interface LabCompletionConfirmModalProps {
  isOpen: boolean;
  onContinue: () => void;
  onStayInLab: () => void;
}

export const LabCompletionConfirmModal: React.FC<LabCompletionConfirmModalProps> = ({
  isOpen,
  onContinue,
  onStayInLab,
}) => {
  const { t } = useLanguage();
  const continueBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onStayInLab();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    const timer = setTimeout(() => {
      continueBtnRef.current?.focus();
    }, 50);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      clearTimeout(timer);
    };
  }, [isOpen, onStayInLab]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lab-completion-modal-title"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.72)',
        backdropFilter: 'blur(6px)',
        WebkitBackdropFilter: 'blur(6px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn 0.2s ease-out',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onStayInLab();
      }}
    >
      <div
        className="glass-card"
        style={{
          maxWidth: '460px',
          width: '100%',
          background: 'var(--bg-card)',
          borderRadius: '16px',
          border: '1.5px solid rgba(16, 185, 129, 0.4)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.08)',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
          color: 'var(--text-primary)',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: '12px',
              background: 'rgba(16, 185, 129, 0.14)',
              border: '1px solid rgba(16, 185, 129, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '1.4rem',
              flexShrink: 0,
            }}
          >
            ✅
          </div>

          <div style={{ flex: 1 }}>
            <h3
              id="lab-completion-modal-title"
              style={{
                margin: 0,
                fontSize: '1.1rem',
                fontWeight: 700,
                fontFamily: 'var(--font-heading)',
                color: 'var(--text-primary)',
                lineHeight: 1.3,
              }}
            >
              {t('lab.completionTitle', 'Laboratory Experiment Completed!')}
            </h3>
            <p
              style={{
                margin: '8px 0 0',
                fontSize: '0.86rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.5,
              }}
            >
              {t(
                'lab.completionMessage',
                'You have successfully completed all the laboratory procedures. Would you like to proceed to the calculation and observation section or stay in the laboratory to review your experiment?'
              )}
            </p>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'flex-end',
            gap: 10,
            marginTop: 4,
          }}
        >
          <button
            type="button"
            id="btn-stay-in-lab"
            onClick={onStayInLab}
            style={{
              padding: '9px 16px',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--border)',
              background: 'var(--bg-secondary)',
              color: 'var(--text-primary)',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'var(--bg-inset)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'var(--bg-secondary)';
            }}
          >
            {t('lab.stayInLab', 'Stay in Lab')}
          </button>

          <button
            ref={continueBtnRef}
            type="button"
            id="btn-continue-to-calculation"
            onClick={onContinue}
            style={{
              padding: '9px 18px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: 'linear-gradient(135deg, #059669, #0d9488)',
              color: '#ffffff',
              fontSize: '0.85rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(5, 150, 105, 0.35)',
              transition: 'all 0.15s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(5, 150, 105, 0.45)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(5, 150, 105, 0.35)';
            }}
          >
            {t('lab.continueToCalculation', 'Continue to Calculation')} →
          </button>
        </div>
      </div>
    </div>
  );
};

export default LabCompletionConfirmModal;
