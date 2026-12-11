/**
 * ═══════════════════════════════════════════════════════════════════
 *  GenericToolbox — Config-driven draggable apparatus panel
 * ═══════════════════════════════════════════════════════════════════
 */

import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { ExperimentConfig, ExperimentState } from '../../engine/experimentConfig';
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

                return (
                  <DraggableCard
                    key={apparatus.id}
                    id={apparatus.id}
                    icon={apparatus.icon}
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
  label: string;
  disabled: boolean;
  dimmed: boolean;
  compact?: boolean;
  selected?: boolean;
  onSelect?: () => void;
};

const DraggableCard: React.FC<DraggableCardProps> = ({
  id, icon, label, disabled, dimmed, compact = false, selected = false, onSelect,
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
        background: disabled ? 'var(--bg-secondary)' : selected ? 'rgba(8, 145, 178, 0.12)' : 'var(--bg-card)',
        opacity: disabled ? 0.45 : dimmed ? 0.55 : 1,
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
      <span style={{ fontSize: compact ? '1rem' : '1rem' }}>{icon}</span>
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


export default GenericToolbox;
