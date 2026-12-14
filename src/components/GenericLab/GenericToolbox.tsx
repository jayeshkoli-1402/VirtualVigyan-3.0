/**
 * ═══════════════════════════════════════════════════════════════════
 *  GenericToolbox — Config-driven draggable apparatus panel
 * ═══════════════════════════════════════════════════════════════════
 */

import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { ExperimentConfig, ExperimentState } from '../../engine/experimentConfig';
import { getApparatusComponent } from '../../apparatus';
import { useLanguage } from '../../i18n/LanguageContext';

type GenericToolboxProps = {
  config: ExperimentConfig;
  state: ExperimentState;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  selectedToolId?: string | null;
  onSelectTool?: (id: string) => void;
};

const GenericToolbox: React.FC<GenericToolboxProps> = ({
  config,
  state,
  isCollapsed,
  onToggleCollapse,
  selectedToolId = null,
  onSelectTool,
}) => {
  const { t, tDynamic } = useLanguage();
  const currentStep = config.steps[state.currentStepIndex];

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        minHeight: 0,
        overflow: 'hidden',
      }}
    >
      {/* Sticky Top Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: isCollapsed ? '8px 4px' : '12px 12px 10px 12px',
        borderBottom: '1px solid var(--border)',
        flexShrink: 0,
      }}>
        {!isCollapsed && (
          <h2 style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)',
            textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {t('apparatus.title', 'Apparatus')}
          </h2>
        )}
        <button
          onClick={onToggleCollapse}
          style={{
            all: 'unset', cursor: 'pointer', fontSize: '0.625rem',
            color: 'var(--text-muted)', padding: '3px 6px',
            borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)',
            background: 'var(--bg-secondary)',
            transition: 'all 0.15s ease',
          }}
        >
          {isCollapsed ? '→' : '←'}
        </button>
      </div>

      {/* Scrollable Apparatus List */}
      <div
        className="vv-apparatus-scroll"
        style={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          overflowX: 'hidden',
          padding: isCollapsed ? '8px 4px' : '10px 12px 14px 12px',
          WebkitOverflowScrolling: 'touch',
        }}
      >
        {/* Apparatus cards */}
        {!isCollapsed && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {config.apparatus
              .filter(a => !a.prePlaced)
              .filter(a => !(a.hideWhenInactive && a.activeInSteps && currentStep && !a.activeInSteps.includes(currentStep.id)))
              .map(apparatus => {
                const isPlaced = apparatus.id in state.placedApparatus;
                const isActiveStep = !apparatus.activeInSteps ||
                  (currentStep && apparatus.activeInSteps.includes(currentStep.id));

                const isSelectableTool = config.id === 'ph-common-samples' && apparatus.id === 'glass-rod' && !isPlaced && Boolean(onSelectTool);
                const solidVariant = apparatus.initialProps?.solidVariant as 'granules' | 'powder' | undefined;
                const useCustomSvgPreview = ['MetalStrip', 'Sandpaper', 'WashBottle'].includes(apparatus.component);
                const PreviewComponent = useCustomSvgPreview ? getApparatusComponent(apparatus.component) : undefined;
                const previewNode = PreviewComponent ? (
                  <PreviewComponent
                    id={`tb-${apparatus.id}`}
                    {...(apparatus.initialProps ?? {})}
                    {...(state.apparatusProps[apparatus.id] ?? {})}
                    flags={state.flags}
                    width={apparatus.component === 'Sandpaper' ? 28 : 22}
                    height={apparatus.component === 'Sandpaper' ? 22 : 30}
                    label=""
                  />
                ) : undefined;

                return (
                  <DraggableCard
                    key={apparatus.id}
                    id={apparatus.id}
                    icon={apparatus.icon}
                    solidVariant={solidVariant}
                    previewNode={previewNode}
                    label={tDynamic(apparatus.label)}
                    disabled={isPlaced}
                    dimmed={!isActiveStep}
                    selected={selectedToolId === apparatus.id}
                    onSelect={isSelectableTool ? () => onSelectTool?.(apparatus.id) : undefined}
                  />
                );
              })}
          </div>
        )}

        {/* Collapsed: icons only */}
        {isCollapsed && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
            {config.apparatus
              .filter(a => !a.prePlaced)
              .filter(a => !(a.hideWhenInactive && a.activeInSteps && currentStep && !a.activeInSteps.includes(currentStep.id)))
              .map(apparatus => {
                const isPlaced = apparatus.id in state.placedApparatus;
                return (
                  <DraggableCard
                    key={apparatus.id}
                    id={apparatus.id}
                    icon={apparatus.icon}
                    label=""
                    disabled={isPlaced}
                    dimmed={false}
                    compact
                  />
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
};


// ── Draggable Card ───────────────────────────────────────────────

type DraggableCardProps = {
  id: string;
  icon: string;
  solidVariant?: 'granules' | 'powder';
  previewNode?: React.ReactNode;
  label: string;
  disabled: boolean;
  dimmed: boolean;
  compact?: boolean;
  selected?: boolean;
  onSelect?: () => void;
};

const DraggableCard: React.FC<DraggableCardProps> = ({
  id, icon, solidVariant, previewNode, label, disabled, dimmed, compact = false, selected = false, onSelect,
}) => {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id,
    disabled,
  });

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      onClick={onSelect}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: compact ? 0 : 8,
        padding: compact ? '6px' : '8px 10px',
        borderRadius: 'var(--radius-md)',
        border: `1.5px solid ${isDragging || selected ? 'var(--accent)' : 'var(--border)'}`,
        background: disabled ? 'var(--bg-secondary)' : isDragging ? 'rgba(37, 99, 235, 0.1)' : selected ? 'rgba(8, 145, 178, 0.12)' : 'var(--bg-card)',
        opacity: disabled ? 0.45 : isDragging ? 0.85 : dimmed ? 0.55 : 1,
        transform: isDragging ? 'scale(1.03)' : undefined,
        boxShadow: isDragging ? '0 4px 12px rgba(37, 99, 235, 0.22)' : undefined,
        cursor: disabled ? 'not-allowed' : 'grab',
        transition: 'all 0.15s ease',
        fontSize: compact ? '1rem' : '0.8125rem',
        fontWeight: selected ? 700 : 500,
        color: disabled ? 'var(--text-muted)' : selected ? 'var(--accent)' : 'var(--text-primary)',
        justifyContent: compact ? 'center' : 'flex-start',
        userSelect: 'none',
        touchAction: 'none',
      }}
    >
      {previewNode ? (
        <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }} aria-hidden="true">
          {previewNode}
        </span>
      ) : solidVariant ? (
        <SolidReagentBadge variant={solidVariant} size={28} />
      ) : id === 'delivery-tube' ? (
        <svg width="24" height="22" viewBox="0 0 28 24" fill="none" style={{ flexShrink: 0 }} aria-hidden="true">
          <path d="M 6 20 L 6 8 Q 6 5 9 5 L 19 5 Q 22 5 22 8 L 22 20" stroke="#475569" strokeWidth="3.2" strokeLinecap="round" fill="none" />
          <path d="M 6 20 L 6 8 Q 6 5 9 5 L 19 5 Q 22 5 22 8 L 22 20" stroke="#e0f2fe" strokeWidth="1.6" strokeLinecap="round" fill="none" />
          <rect x="3.5" y="16" width="5" height="4" rx="1" fill="#334155" />
        </svg>
      ) : (
        <span style={{ fontSize: compact ? '1rem' : '1rem' }}>{icon}</span>
      )}
      {!compact && label && <span>{label}</span>}
      {selected && !compact && !disabled && (
        <span style={{ marginLeft: 'auto', fontSize: '0.65rem', fontWeight: 700, color: 'var(--accent)' }}>Active</span>
      )}
      {disabled && !compact && (
        <span style={{ marginLeft: 'auto', fontSize: '0.6875rem', color: 'var(--accent-green)' }}>✓</span>
      )}
    </div>
  );
};

export const SolidReagentBadge: React.FC<{ variant: 'granules' | 'powder'; size?: number }> = ({
  variant,
  size = 28,
}) => {
  if (variant === 'granules') {
    return (
      <svg
        width={size}
        height={Math.round(size * 0.86)}
        viewBox="0 0 36 30"
        fill="none"
        style={{ flexShrink: 0 }}
        aria-hidden="true"
      >
        {/* Shallow glass watch glass dish */}
        <path
          d="M 2 20 Q 18 28 34 20"
          fill="rgba(224, 242, 254, 0.32)"
          stroke="#64748b"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <ellipse cx="18" cy="20" rx="16" ry="3.2" fill="rgba(241, 245, 249, 0.25)" stroke="#94a3b8" strokeWidth="0.9" />
        {/* Distinct, visibly separated irregular metallic-grey zinc granules */}
        <polygon points="6.5,20 8.5,14.5 13,15.5 12,20.5 7.5,21" fill="#94a3b8" stroke="#1e293b" strokeWidth="0.9" />
        <line x1="9" y1="16" x2="11.5" y2="16.5" stroke="#f8fafc" strokeWidth="0.85" strokeLinecap="round" />

        <polygon points="15,21 16.5,14 21.5,15.5 20.5,21.5" fill="#cbd5e1" stroke="#1e293b" strokeWidth="0.9" />
        <line x1="17" y1="15.5" x2="20" y2="16.2" stroke="#ffffff" strokeWidth="0.95" strokeLinecap="round" />

        <polygon points="23.5,20.5 25,14.5 29.8,16 28.5,21" fill="#64748b" stroke="#1e293b" strokeWidth="0.9" />
        <line x1="25.5" y1="16" x2="28" y2="16.8" stroke="#e2e8f0" strokeWidth="0.85" strokeLinecap="round" />

        <polygon points="10.5,13 13.5,8.5 17.5,10 15.8,13.8 11.5,14" fill="#cbd5e1" stroke="#334155" strokeWidth="0.85" />
        <circle cx="13.8" cy="10.5" r="0.85" fill="#ffffff" />

        <polygon points="19.8,12.8 22.5,8 26.8,10 25,13.5 20.8,13.5" fill="#94a3b8" stroke="#1e293b" strokeWidth="0.85" />
        <line x1="22.5" y1="9.5" x2="25.2" y2="10.5" stroke="#f8fafc" strokeWidth="0.85" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={Math.round(size * 0.86)}
      viewBox="0 0 36 30"
      fill="none"
      style={{ flexShrink: 0 }}
      aria-hidden="true"
    >
      {/* Shallow glass watch glass dish */}
      <path
        d="M 2 20 Q 18 28 34 20"
        fill="rgba(224, 242, 254, 0.32)"
        stroke="#64748b"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <ellipse cx="18" cy="20" rx="16" ry="3.2" fill="rgba(241, 245, 249, 0.25)" stroke="#94a3b8" strokeWidth="0.9" />
      {/* Heaped white crystalline powder mound */}
      <path
        d="M 7 20.5 Q 13 13 18 8.5 Q 23 13 29 20.5 Q 18 23 7 20.5 Z"
        fill="#f8fafc"
        stroke="#cbd5e1"
        strokeWidth="1"
      />
      <path d="M 11 17.5 Q 18 12.5 25 17.5" stroke="#ffffff" strokeWidth="1" fill="none" />
      <circle cx="18" cy="11.5" r="0.8" fill="#cbd5e1" />
      <circle cx="14" cy="16.5" r="0.8" fill="#cbd5e1" />
      <circle cx="22" cy="17" r="0.8" fill="#cbd5e1" />
    </svg>
  );
};


export default GenericToolbox;
