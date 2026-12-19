import React, { useEffect, useRef, useCallback, useState, useMemo } from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { TitrationState, TitrationAction } from '../engine/titrationState';
import { Step, DROP_ZONES } from '../engine/titrationState';
import { getFlaskColor, getColorDescription, getEquivalenceVolumeMl } from '../engine/chemistryRules';
import { canOperateStopcock } from '../engine/validation';
import { useLanguage } from '../i18n/LanguageContext';
import { APPARATUS_REGISTRY } from '../apparatus';

interface LabBenchProps {
  state: TitrationState;
  dispatch: React.Dispatch<TitrationAction>;
  activeDropZone: string | null;
  onMarkEndpoint?: () => void;
}

const RetortStand = APPARATUS_REGISTRY['RetortStand'];
const BuretteSVG = APPARATUS_REGISTRY['Burette'];
const ConicalFlask = APPARATUS_REGISTRY['ConicalFlask'];
const PipetteSVG = APPARATUS_REGISTRY['Pipette'];
const ReagentBottle = APPARATUS_REGISTRY['ReagentBottle'];
const DropperBottle = APPARATUS_REGISTRY['Dropper'];
const BeakerSVG = APPARATUS_REGISTRY['Beaker'];
const WashBottleSVG = APPARATUS_REGISTRY['WashBottle'];
const WhiteTileSVG = APPARATUS_REGISTRY['WhiteTile'];

/** Smoothly animates a 0 -> 1 progress value using requestAnimationFrame whenever `active` becomes true. */
function useAnimProgress(active: boolean, durationMs: number): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!active) {
      setProgress(0);
      return;
    }
    let rafId = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / Math.max(100, durationMs));
      // Smooth ease-out cubic curve
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    setProgress(0.02);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [active, durationMs]);

  return progress;
}

const LabBench: React.FC<LabBenchProps> = ({ state, dispatch, activeDropZone, onMarkEndpoint }) => {
  const { t, tDynamic } = useLanguage();
  const benchRef = useRef<HTMLDivElement>(null);
  const [dims, setDims] = useState({ w: 880, h: 600 });
  const [isStirring, setIsStirring] = useState(false);
  const [singleDropPulse, setSingleDropPulse] = useState(0);

  // Persisted state to show/hide the physical dark workbench table surface (matches GenericBench)
  const [showTableSurface, setShowTableSurface] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const stored = window.localStorage.getItem('vv_show_bench_table');
      return stored !== null ? stored === 'true' : true;
    }
    return true;
  });

  const handleToggleTable = useCallback(() => {
    setShowTableSurface((prev) => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('vv_show_bench_table', String(next));
      }
      return next;
    });
  }, []);

  // Independent observation table state (not affected by Show/Hide Table)
  const [showObservationTable, setShowObservationTable] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.localStorage.getItem('vv_show_titration_table') === 'true';
    }
    return false;
  });

  const handleToggleObservationTable = useCallback(() => {
    setShowObservationTable(prev => {
      const next = !prev;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem('vv_show_titration_table', String(next));
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const el = benchRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setDims({ w: rect.width, h: rect.height });
      }
    };
    update();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Continuous 60fps progress drivers for authentic physical liquid transfers
  const pourBuretteProgress = useAnimProgress(state.isPouring, 1300);
  const rinseBuretteProgress = useAnimProgress(state.isRinsingBurette, 1100);
  const beakerPourProgress = useAnimProgress(state.isPouringHclBeaker, 1150);
  const pipetteFillProgress = useAnimProgress(state.isPipetteFilling, 1450);
  const pipetteDispenseProgress = useAnimProgress(state.isPipetteDispensing, 1600);
  const flaskRinseProgress = useAnimProgress(state.isRinsingFlask, 1100);
  const indicatorProgress = useAnimProgress(state.isAddingIndicator, 1900);

  // Clear single-drop pulse animation after 420ms
  useEffect(() => {
    if (singleDropPulse === 0) return;
    const timer = setTimeout(() => setSingleDropPulse(0), 420);
    return () => clearTimeout(timer);
  }, [singleDropPulse]);

  // Platform benchScale matching GenericBench water-alkalinity / dissolved-oxygen-winkler
  // (1.15 / 1.45 / 1.7 target scale, safely clamped so the full stand rod and base never clip)
  const targetBenchScale = dims.w < 680 ? 1.15 : dims.w < 1050 ? 1.45 : 1.7;
  const maxHeightFitScale = Math.max(0.88, (dims.h - 46) / 322);
  const benchScale = Math.min(targetBenchScale, maxHeightFitScale);
  // Prep glassware & shelf reagent bottles scaled ~1.35-1.45x so they look proportionate beside the titration column
  const prepScale = Math.max(1.0, Math.min(1.42, benchScale * 0.88));

  // Exact GenericBench waterAlkalinityStageOffsetY calculation so RetortStand (38%),
  // Burette (32% with topExtension: 16), and ConicalFlask (64%) align identically to the reference
  const stageOffsetY = useMemo(() => {
    const standHalfSpan = 140 * 1.15 * benchScale;
    const buretteTopEdge = 0.32 * dims.h - 140 * benchScale;
    const standTopEdge = 0.38 * dims.h - standHalfSpan;
    const assemblyTop = Math.min(buretteTopEdge, standTopEdge);

    const standBottomEdge = 0.38 * dims.h + standHalfSpan;
    const flaskBottomEdge = 0.64 * dims.h + 68 * benchScale;
    const assemblyBottom = Math.max(standBottomEdge, flaskBottomEdge);

    const desiredTopMargin = 26;
    const minBottomMargin = 18;
    const minShiftToClearTop = Math.max(0, desiredTopMargin - assemblyTop);
    const comfortableShift = dims.h * 0.09;
    const maxSafeShift = Math.max(0, dims.h - minBottomMargin - assemblyBottom);

    return Math.round(Math.min(Math.max(minShiftToClearTop, comfortableShift), maxSafeShift));
  }, [dims.h, benchScale]);

  const eqMl = getEquivalenceVolumeMl(state.unknownHclMolarity, state.naohMolarity);
  const flaskColor = getFlaskColor(state.volumeAdded, state.hasIndicator, state.swirling || isStirring, eqMl);
  const flaskColorDesc = getColorDescription(state.volumeAdded, state.hasIndicator, eqMl);

  const stopcockEnabled =
    canOperateStopcock(state).allowed &&
    state.step === Step.TITRATING &&
    state.bubbleRemoved &&
    !state.pinkPersisted30s;

  // Continuous flow animation loop when stopcock is open (> 0)
  const lastFrameRef = useRef(0);
  const animFrameRef = useRef<number>(0);

  useEffect(() => {
    if (state.stopcockOpen <= 0) {
      lastFrameRef.current = 0;
      return;
    }

    const tick = (timestamp: number) => {
      if (lastFrameRef.current === 0) {
        lastFrameRef.current = timestamp;
      }
      const deltaMs = Math.min(timestamp - lastFrameRef.current, 100);
      lastFrameRef.current = timestamp;

      if (deltaMs > 0) {
        dispatch({ type: 'TICK_FLOW', payload: { deltaMs } });
      }
      animFrameRef.current = requestAnimationFrame(tick);
    };

    animFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [state.stopcockOpen, dispatch]);

  // 30-second persistence verification loop
  const persistLastRef = useRef(0);
  const persistFrameRef = useRef<number>(0);

  useEffect(() => {
    if (!state.isTestingPersistence) {
      persistLastRef.current = 0;
      return;
    }

    const tickPersist = (timestamp: number) => {
      if (persistLastRef.current === 0) {
        persistLastRef.current = timestamp;
      }
      const deltaMs = Math.min(timestamp - persistLastRef.current, 100);
      persistLastRef.current = timestamp;
      if (deltaMs > 0) {
        dispatch({ type: 'TICK_PERSISTENCE', payload: { deltaMs } });
      }
      persistFrameRef.current = requestAnimationFrame(tickPersist);
    };

    persistFrameRef.current = requestAnimationFrame(tickPersist);
    return () => cancelAnimationFrame(persistFrameRef.current);
  }, [state.isTestingPersistence, dispatch]);

  const handleSetStopcock = useCallback((openVal: number) => {
    if (!stopcockEnabled) return;
    dispatch({ type: 'SET_STOPCOCK', payload: { open: openVal } });
  }, [stopcockEnabled, dispatch]);

  const handleRemoveBubble = useCallback(() => {
    if (state.isRemovingBubble || state.bubbleRemoved) return;
    dispatch({ type: 'REMOVE_BUBBLE_START' });
    setTimeout(() => dispatch({ type: 'REMOVE_BUBBLE_END' }), 1100);
  }, [state.isRemovingBubble, state.bubbleRemoved, dispatch]);

  const approachingEndpoint = state.step === Step.TITRATING && state.volumeAdded >= eqMl * 0.8 && state.volumeAdded < eqMl * 0.9;
  const nearEndpoint = state.step === Step.TITRATING && state.volumeAdded >= eqMl * 0.8;
  const endpointColorVisible = state.step === Step.TITRATING && state.volumeAdded >= eqMl * 0.9;
  const isOvershot = state.step === Step.TITRATING && state.volumeAdded > eqMl + 0.35;
  const endpointConfirmedReady =
    state.step === Step.TITRATING &&
    (state.pinkPersisted30s || state.volumeAdded > eqMl + 1.5) &&
    state.stopcockOpen === 0;

  // Synchronized liquid levels across all vessels (never teleporting)
  const buretteLiquidLevel = state.buretteFilled
    ? Math.max(0, (50 - state.volumeAdded) / 50)
    : state.isPouring
      ? pourBuretteProgress
      : state.isRinsingBurette
        ? Math.sin(rinseBuretteProgress * Math.PI) * 0.14
        : 0;

  const beakerLiquidLevel = state.isPouringHclBeaker
    ? 0.66 * beakerPourProgress
    : state.isPipetteFilling
      ? Math.max(0.40, 0.66 - 0.26 * pipetteFillProgress)
      : state.beakerHasHcl
        ? state.acidMeasured || state.pipetteFilled
          ? 0.40
          : 0.66
        : 0;

  const flaskTotalMl = state.acidMeasured
    ? 25 + state.volumeAdded
    : state.isPipetteDispensing
      ? 25 * pipetteDispenseProgress
      : 0;

  const flaskLiquidLevel = state.acidMeasured
    ? Math.min(0.86, (25 + state.volumeAdded) / 250)
    : state.isPipetteDispensing
      ? 0.10 * pipetteDispenseProgress
      : state.isRinsingFlask
        ? 0.08 * Math.sin(flaskRinseProgress * Math.PI)
        : 0;

  const pipetteAnimLevel = state.isPipetteFilling
    ? pipetteFillProgress
    : state.isPipetteDispensing
      ? Math.max(0, 1 - pipetteDispenseProgress)
      : state.pipetteFilled
        ? 1.0
        : 0;

  // Titration stand & burette X position (matches Winkler's Method x: 68 on right-hand side of central workspace)
  const titrationX = 68;

  // Live Observation Table row values
  const currentBuretteDisplay = state.buretteFilled
    ? (state.initialBuretteReading + state.volumeAdded).toFixed(2)
    : '—';
  const finalReadingDisplay = state.finalBuretteReading !== null
    ? state.finalBuretteReading.toFixed(2)
    : currentBuretteDisplay;
  const titreVolumeDisplay = state.titreVolume !== null
    ? state.titreVolume.toFixed(2)
    : state.volumeAdded > 0
      ? state.volumeAdded.toFixed(2)
      : '—';
  const tableObservationText = isOvershot
    ? 'Deep magenta (overshot)'
    : state.pinkPersisted30s
      ? 'Faint pink persisted 30s ✓'
      : state.hasIndicator && state.volumeAdded > 0
        ? flaskColorDesc
        : state.hasIndicator
          ? '25.0 mL HCl + Indicator (Colourless)'
          : state.acidMeasured
            ? '25.0 mL Unknown HCl transferred'
            : state.bubbleRemoved
              ? 'Burette zeroed (V₁ = 0.00 mL)'
              : state.buretteFilled
                ? 'Remove tip air bubble'
                : 'Awaiting setup';

  const titrationActiveStream = ((state.stopcockOpen > 0 && state.buretteFilled) || state.isRemovingBubble || singleDropPulse > 0) && state.flaskPlaced;

  return (
    <div
      ref={benchRef}
      id="lab-bench"
      style={{
        flex: 1,
        position: 'relative',
        borderRadius: 'var(--radius-lg)',
        background: 'radial-gradient(circle at 50% 35%, var(--bg-card) 0%, var(--bg-inset) 65%, var(--bg-secondary) 100%)',
        border: '1px solid var(--border)',
        overflow: 'hidden',
        height: '100%',
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Platform animation keyframes (mirrors FluidDynamicsLayer.tsx & GenericBench.tsx) */}
      <style>{`
        @keyframes pourTilt {
          0% { transform: rotate(0deg); opacity: 0; }
          15% { transform: rotate(38deg); opacity: 1; }
          80% { transform: rotate(44deg); opacity: 1; }
          92% { transform: rotate(15deg); opacity: 0.9; }
          100% { transform: rotate(0deg); opacity: 0; }
        }
        @keyframes streamFade {
          0% { opacity: 0; }
          15% { opacity: 1; }
          82% { opacity: 1; }
          95% { opacity: 0; }
          100% { opacity: 0; }
        }
        @keyframes suctionPulse {
          0%, 100% { transform: scale(1); }
          35% { transform: scale(0.95); }
          70% { transform: scale(1.02); }
        }
        @keyframes singleDropFall {
          0% { transform: translateY(0) scaleY(0.85); opacity: 0.95; }
          85% { opacity: 1; }
          100% { transform: translateY(var(--drop-travel, 90px)) scaleY(1.1); opacity: 0; }
        }
        @keyframes buretteDropFall {
          0% { transform: translateY(0) scale(0.75, 0.85); opacity: 0; }
          10% { transform: translateY(3px) scale(1, 1.05); opacity: 0.98; }
          88% { transform: translateY(calc(var(--drop-travel, 90px) - 3px)) scale(0.96, 1.16); opacity: 0.98; }
          100% { transform: translateY(var(--drop-travel, 90px)) scale(1.1, 0.65); opacity: 0; }
        }
        @keyframes buretteRippleExpand {
          0% { transform: scale(0.25); opacity: 0.9; }
          100% { transform: scale(1.5); opacity: 0; }
        }
      `}</style>

      {/* ── Realistic Dark Slate Laboratory Workbench Table Surface (matches GenericBench) ── */}
      {showTableSurface && (
        <div
          id="bench-table-surface"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '28%',
            background: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
            borderTop: '2px solid rgba(255, 255, 255, 0.2)',
            boxShadow: 'inset 0 8px 16px rgba(0, 0, 0, 0.4)',
            zIndex: 1,
            animation: 'fadeIn 0.25s ease-out',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '20px',
              background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, rgba(255, 255, 255, 0.02) 100%)',
              borderBottom: '1px solid rgba(0, 0, 0, 0.4)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'linear-gradient(90deg, transparent 5%, rgba(255, 255, 255, 0.3) 25%, rgba(255, 255, 255, 0.6) 50%, rgba(255, 255, 255, 0.3) 75%, transparent 95%)',
            }}
          />
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-around',
              alignItems: 'center',
              height: '100%',
              paddingTop: '20px',
              opacity: 0.15,
              pointerEvents: 'none',
            }}
          >
            {[0, 1, 2].map(idx => (
              <div key={idx} style={{ width: '28%', height: '55%', border: '1px solid #94a3b8', borderRadius: 4, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <div style={{ width: '30%', height: 4, background: '#94a3b8', borderRadius: 2 }} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Upper-Right Controls: Show/Hide Table (Physical Bench) + Independent Observations Toggle + Live Reading Pill ── */}
      <div
        style={{
          position: 'absolute',
          top: 12,
          right: 12,
          zIndex: 35,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <button
          type="button"
          id="btn-bench-table-corner-toggle"
          onClick={handleToggleTable}
          title={showTableSurface ? t('bench.hideTable', 'Hide Table') : t('bench.showTable', 'Show Table')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '5px 10px',
            borderRadius: 'var(--radius-md)',
            background: showTableSurface ? 'var(--bg-card)' : 'rgba(59, 130, 246, 0.15)',
            border: showTableSurface ? '1px solid var(--border)' : '1px solid #3b82f6',
            fontSize: '0.72rem',
            fontWeight: 600,
            color: showTableSurface ? 'var(--text-secondary)' : '#2563eb',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-xs)',
            transition: 'all 0.15s ease',
          }}
        >
          <span style={{ fontSize: '0.85rem' }}>{showTableSurface ? '🪵' : '✨'}</span>
          <span>{showTableSurface ? t('bench.hideTable', 'Hide Table') : t('bench.showTable', 'Show Table')}</span>
        </button>

        <button
          type="button"
          id="btn-observation-table-toggle"
          onClick={handleToggleObservationTable}
          title={showObservationTable ? tDynamic('Hide Observation Table') : tDynamic('Show Observation Table')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 5,
            padding: '5px 10px',
            borderRadius: 'var(--radius-md)',
            background: showObservationTable ? 'rgba(37, 99, 235, 0.12)' : 'var(--bg-card)',
            border: showObservationTable ? '1px solid #3b82f6' : '1px solid var(--border)',
            fontSize: '0.72rem',
            fontWeight: 600,
            color: showObservationTable ? '#2563eb' : 'var(--text-secondary)',
            cursor: 'pointer',
            boxShadow: 'var(--shadow-xs)',
            transition: 'all 0.15s ease',
          }}
        >
          <span style={{ fontSize: '0.85rem' }}>📋</span>
          <span>{tDynamic('Observations')}</span>
        </button>

        {state.buretteMounted && (
          <div
            id="titration-live-volume-badge"
            style={{
              padding: '5px 11px',
              borderRadius: 'var(--radius-md)',
              background: 'var(--bg-card)',
              border: `1px solid ${isOvershot ? '#dc2626' : state.pinkPersisted30s ? '#059669' : 'var(--border)'}`,
              fontSize: '0.75rem',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              color: isOvershot ? '#dc2626' : state.pinkPersisted30s ? '#059669' : 'var(--text-secondary)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {t('common.volume', 'Vol')}: {(state.initialBuretteReading + state.volumeAdded).toFixed(2)} mL
          </div>
        )}
      </div>

      {/* ── Live Observation Table Panel (toggled by Show Table / Hide Table) ── */}
      {showObservationTable && (
        <div
          id="titration-observation-table-drawer"
          style={{
            position: 'absolute',
            top: 48,
            right: 12,
            zIndex: 36,
            width: Math.min(430, Math.max(300, dims.w - 28)),
            background: 'var(--bg-card)',
            border: '1.5px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: '0 14px 32px rgba(0, 0, 0, 0.28)',
            padding: '10px 12px',
            animation: 'fadeIn 0.18s ease-out',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div>
              <div style={{ fontSize: '0.76rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {tDynamic('Observation Table (HCl vs 0.100 M NaOH)')}
              </div>
              <div style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                {tDynamic('Analyte: 25.0 mL Unknown HCl • Indicator: Phenolphthalein')}
              </div>
            </div>
            <button
              type="button"
              onClick={handleToggleObservationTable}
              aria-label={t('bench.hideTable', 'Hide Table')}
              style={{
                border: '1px solid var(--border)',
                background: 'var(--bg-secondary)',
                color: 'var(--text-secondary)',
                borderRadius: 6,
                padding: '2px 7px',
                fontSize: '0.7rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.71rem' }}>
              <thead>
                <tr style={{ background: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '5px 6px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Initial V₁ (mL)</th>
                  <th style={{ padding: '5px 6px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Final V₂ (mL)</th>
                  <th style={{ padding: '5px 6px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Titre (mL)</th>
                  <th style={{ padding: '5px 6px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Observation</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ color: 'var(--text-primary)' }}>
                  <td style={{ padding: '6px', fontFamily: 'var(--font-mono)', fontWeight: 700, borderBottom: '1px solid var(--border)' }}>
                    {state.bubbleRemoved ? state.initialBuretteReading.toFixed(2) : '—'}
                  </td>
                  <td style={{ padding: '6px', fontFamily: 'var(--font-mono)', fontWeight: 700, borderBottom: '1px solid var(--border)' }}>
                    {finalReadingDisplay}
                  </td>
                  <td style={{ padding: '6px', fontFamily: 'var(--font-mono)', fontWeight: 800, color: '#2563eb', borderBottom: '1px solid var(--border)' }}>
                    {titreVolumeDisplay}
                  </td>
                  <td style={{ padding: '6px', fontSize: '0.67rem', color: isOvershot ? '#dc2626' : state.pinkPersisted30s ? '#059669' : 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>
                    {tableObservationText}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div style={{ marginTop: 6, display: 'flex', justifyContent: 'space-between', fontSize: '0.65rem', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            <span>V₁ = {state.bubbleRemoved ? `${state.initialBuretteReading.toFixed(2)} mL` : 'Pending'}</span>
            <span>Titre = V₂ − V₁ = {titreVolumeDisplay === '—' ? '—' : `${titreVolumeDisplay} mL`}</span>
          </div>
        </div>
      )}

      {/* ── Top-Left Contextual Step Prompt Banners ── */}
      {state.step === Step.FILL_BURETTE && state.buretteFilled && !state.bubbleRemoved && (
        <div
          id="burette-bubble-banner"
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 32,
            background: 'var(--bg-card)',
            border: '1.5px solid #0284c7',
            borderRadius: 'var(--radius-lg)',
            padding: '9px 12px',
            boxShadow: '0 10px 25px rgba(2, 132, 199, 0.22)',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            maxWidth: 370,
          }}
        >
          <span style={{ fontSize: 18 }}>🫧</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#0369a1', textTransform: 'uppercase' }}>
              {tDynamic('Air Bubble in Burette Tip')}
            </div>
            <div style={{ fontSize: '0.71rem', color: 'var(--text-secondary)' }}>
              {tDynamic('Expel trapped air from the tip and set Initial Reading V₁ = 0.00 mL.')}
            </div>
          </div>
          <button
            type="button"
            id="btn-remove-burette-bubble"
            className="btn-primary"
            disabled={state.isRemovingBubble}
            onClick={handleRemoveBubble}
            style={{ fontSize: '0.72rem', padding: '6px 11px', whiteSpace: 'nowrap' }}
          >
            {state.isRemovingBubble ? tDynamic('Flushing Tip...') : tDynamic('Clear Air & Set 0.00')}
          </button>
        </div>
      )}

      {/* Pipette step banner removed — student drags 25 mL pipette directly from toolbox onto beaker, then onto flask */}

      {state.step === Step.TITRATING && (
        <div
          id="titration-status-banner"
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 32,
            background: 'var(--bg-card)',
            border: `1.5px solid ${isOvershot ? '#dc2626' : state.pinkPersisted30s ? '#059669' : endpointColorVisible ? '#db2777' : approachingEndpoint ? '#d97706' : '#2563eb'}`,
            borderRadius: 'var(--radius-lg)',
            padding: '9px 12px',
            boxShadow: 'var(--shadow-md)',
            maxWidth: 365,
            fontSize: '0.74rem',
          }}
        >
          <div style={{ fontWeight: 800, color: isOvershot ? '#dc2626' : state.pinkPersisted30s ? '#059669' : endpointColorVisible ? '#be185d' : approachingEndpoint ? '#b45309' : '#1d4ed8', marginBottom: 3 }}>
            {isOvershot
              ? `⚠️ ${tDynamic('Deep Magenta — Endpoint Overshot')}`
              : state.pinkPersisted30s
                ? state.stopcockOpen > 0
                  ? `🛑 ${tDynamic('Persistent Faint Pink — Close Stopcock Now!')}`
                  : `✓ ${tDynamic('Endpoint Confirmed — Persistent Faint Pink')}`
                : state.isTestingPersistence
                  ? `⏱️ ${tDynamic(`Verifying 30s Persistence: ${Math.min(30, Math.round(state.persistenceSeconds))}s / 30s`)}`
                  : endpointColorVisible
                    ? `🌸 ${tDynamic('Faint Pink Observed — Swirl & Verify 30s')}`
                    : approachingEndpoint
                      ? `💧 ${tDynamic('Approaching Endpoint — Slow to Dropwise!')}`
                      : !state.swirling && state.stopcockOpen > 0
                        ? `🔄 ${tDynamic('Swirl Flask While Adding NaOH!')}`
                        : `⚗️ ${tDynamic(`Colourless Solution (${flaskColorDesc})`)}`}
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.7rem', lineHeight: 1.38 }}>
            {isOvershot
              ? state.stopcockOpen > 0
                ? tDynamic('Close the burette stopcock immediately! True endpoint is the first persistent faint pink.')
                : tDynamic('Stopcock closed. Click "Mark Endpoint" below (true endpoint is first persistent faint pink).')
              : state.pinkPersisted30s
                ? state.stopcockOpen > 0
                  ? tDynamic('Immediately close the burette stopcock and do not add more NaOH.')
                  : tDynamic('Stopcock closed and locked. Click the enabled "Mark Endpoint" button below to record V₂.')
                : endpointColorVisible
                  ? tDynamic('Swirl the flask! If faint pink fades, continue dropwise. When it persists, close stopcock & click "Verify 30s Pink Persistence".')
                  : approachingEndpoint
                    ? tDynamic('Reduce dispensing speed and switch to +1 Drop (0.05 mL). Swirl after every drop.')
                    : tDynamic('Solution is colourless while HCl is in excess. Continue adding NaOH while swirling continuously.')}
          </div>
          {state.isTestingPersistence && (
            <div style={{ marginTop: 6, height: 5, borderRadius: 4, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${Math.min(100, (state.persistenceSeconds / 30) * 100)}%`,
                  background: 'linear-gradient(90deg, #ec4899, #059669)',
                  transition: 'width 0.1s linear',
                }}
              />
            </div>
          )}
        </div>
      )}

      {state.step === Step.ENDPOINT_MARKED && (
        <div
          id="endpoint-marked-banner"
          style={{
            position: 'absolute',
            top: 12,
            left: 12,
            zIndex: 32,
            background: '#f0fdf4',
            border: '1.5px solid #16a34a',
            borderRadius: 'var(--radius-lg)',
            padding: '10px 14px',
            boxShadow: '0 8px 20px rgba(22, 163, 74, 0.18)',
            maxWidth: 380,
            fontSize: '0.74rem',
          }}
        >
          <div style={{ fontWeight: 800, color: '#15803d', marginBottom: 3 }}>
            ✓ {tDynamic('Endpoint Marked Successfully!')}
          </div>
          <div style={{ color: '#166534', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', lineHeight: 1.4 }}>
            Initial V₁: {state.initialBuretteReading.toFixed(2)} mL • Final V₂: {(state.finalBuretteReading ?? state.volumeAdded).toFixed(2)} mL • Titre: {(state.titreVolume ?? state.volumeAdded).toFixed(2)} mL
          </div>
        </div>
      )}

      {/* ── Initial Retort Stand Drop Zone (outside transformed stage for exact dnd-kit measurement) ── */}
      {!state.standPlaced && (
        <DropZoneOverlay
          zoneId={DROP_ZONES.STAND}
          left="64%"
          top="48%"
          width={Math.max(240, Math.round(dims.w * 0.44))}
          height={Math.max(240, Math.round(dims.h * 0.72))}
          label={t('apparatus.retortStand', 'Retort Stand & Clamp')}
          isActive={activeDropZone === DROP_ZONES.STAND}
          step={state.step}
          targetStep={Step.SETUP_STAND}
        />
      )}

      {/* ═══════════════════════════════════════════════════════════════════════
          UNIFIED WORKSPACE STAGE (Exact Winkler / GenericBench Proportions)
      ═══════════════════════════════════════════════════════════════════════ */}
      <div
        id="titration-unified-stage"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 10,
          transform: stageOffsetY ? `translateY(${stageOffsetY}px)` : undefined,
        }}
      >
        {/* ── 1. Retort Stand & Clamp (Native 140x300 @ scale 1.15 * benchScale, opacity 0.55) ── */}
        {state.standPlaced && RetortStand && (
          <div
            id="placed-retort-stand"
            style={{
              position: 'absolute',
              left: `${titrationX}%`,
              top: '38%',
              transform: `translate(-50%, -50%) scale(${1.15 * benchScale})`,
              zIndex: 2,
              opacity: 0.55,
              filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.18))',
              pointerEvents: 'none',
            }}
          >
            <RetortStand id="stand" />
          </div>
        )}

        {/* ── 2. 50 mL Calibrated Burette (Native 90x280, topExtension: 16) ── */}
        {state.standPlaced && !state.buretteMounted && (
          <DropZoneOverlay
            zoneId={DROP_ZONES.CLAMP}
            left={`${titrationX}%`}
            top="28%"
            width={110 * benchScale}
            height={170 * benchScale}
            label={t('apparatus.burette', '50 mL Calibrated Burette')}
            isActive={activeDropZone === DROP_ZONES.CLAMP}
            step={state.step}
            targetStep={Step.SETUP_STAND}
          />
        )}

        {state.buretteMounted && BuretteSVG && (
          <div
            id="placed-burette"
            style={{
              position: 'absolute',
              left: `${titrationX}%`,
              top: '32%',
              transform: `translate(-50%, -50%) scale(${benchScale})`,
              zIndex: 20,
              filter: 'drop-shadow(0 14px 14px rgba(0,0,0,0.25))',
            }}
          >
            <BuretteSVG
              id="burette"
              liquidLevel={buretteLiquidLevel}
              liquidColor="rgba(37, 99, 235, 0.50)"
              width={90}
              height={280}
              flags={{
                buretteFilled: state.isPouring || state.buretteFilled,
                'burette-filled': state.isPouring || state.buretteFilled,
                isTitrating: state.stopcockOpen > 0 || state.isRemovingBubble || state.isRinsingBurette || singleDropPulse > 0,
                airBubble: state.buretteFilled && !state.bubbleRemoved,
              }}
              variables={{
                volumeAdded: Math.min(50, Math.max(0, state.initialBuretteReading + state.volumeAdded)),
                stopcockOpen: state.isRemovingBubble ? 0.65 : state.stopcockOpen,
              }}
              extraProps={{
                topExtension: 16,
                instantLevel: true,
                buretteFilled: state.isPouring || state.buretteFilled,
                isFilled: state.isPouring || state.buretteFilled,
                fillProgress: state.isPouring ? pourBuretteProgress : state.buretteFilled ? 1 : 0,
                stopcockOpen: state.isRemovingBubble ? 0.65 : state.stopcockOpen,
                airBubble: state.buretteFilled && !state.bubbleRemoved,
                onClearAirBubble: handleRemoveBubble,
                onSetStopcock: handleSetStopcock,
              }}
            />

            {/* Burette Top Drop Zone (Direct 0.100 M NaOH Fill) */}
            {!state.buretteFilled && (
              <DropZoneOverlay
                zoneId={DROP_ZONES.BURETTE_TOP}
                left="40px"
                top="10px"
                width={94}
                height={82}
                label={t('apparatus.naohBottle', 'Fill Burette (0.100 M NaOH)')}
                isActive={activeDropZone === DROP_ZONES.BURETTE_TOP}
                step={state.step}
                targetStep={Step.FILL_BURETTE}
              />
            )}
          </div>
        )}

        {/* ── 3. White Porcelain Tile & 250 mL Conical Flask directly below Burette Tip ── */}
        {state.standPlaced && (!state.tilePlaced || !state.flaskPlaced) && (
          <DropZoneOverlay
            zoneId={DROP_ZONES.BASE}
            left={`${titrationX}%`}
            top="67%"
            width={140 * benchScale}
            height={130 * benchScale}
            label={!state.tilePlaced ? t('apparatus.whiteTile', 'White Porcelain Tile') : t('apparatus.flask', '250 mL Conical Flask')}
            isActive={activeDropZone === DROP_ZONES.BASE}
            step={state.step}
            targetStep={Step.SETUP_STAND}
          />
        )}

        {state.tilePlaced && WhiteTileSVG && (
          <div
            id="placed-white-tile"
            style={{
              position: 'absolute',
              left: `${titrationX}%`,
              top: `calc(64% + ${64 * benchScale}px)`,
              transform: `translate(-50%, -50%) scale(${benchScale})`,
              zIndex: 4,
              pointerEvents: 'none',
            }}
          >
            <WhiteTileSVG
              id="titration-white-tile"
              width={136}
              height={34}
              flags={{ titrationTile: true }}
            />
          </div>
        )}

        {state.flaskPlaced && ConicalFlask && (
          <div
            id="placed-flask"
            style={{
              position: 'absolute',
              left: `${titrationX}%`,
              top: '64%',
              transform: `translate(-50%, -50%) scale(${benchScale})`,
              zIndex: 18,
              filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.30)) drop-shadow(0 2px 8px rgba(59,130,246,0.18))',
            }}
          >
            <div
              id="flask-swirl-wrapper"
              style={{
                width: '100%',
                height: '100%',
                transformOrigin: '50% 88%',
                animation: state.swirling || isStirring ? 'innerApparatusSwirl 0.8s ease-in-out infinite' : undefined,
                display: 'inline-block',
              }}
            >
              <ConicalFlask
                id="conical-flask"
                liquidLevel={flaskLiquidLevel}
                liquidColor={state.isRinsingFlask ? 'rgba(186, 230, 253, 0.55)' : flaskColor}
                flags={{
                  swirling: state.swirling || isStirring,
                  shaking: state.swirling,
                  show25MlMark: true,
                }}
                extraProps={{ maxScaleMl: 250, show25MlMark: true }}
                width={130}
                height={150}
              />
            </div>

            {/* Clean Flask Status Badge */}
            <div
              style={{
                position: 'absolute',
                bottom: -18,
                left: '50%',
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
                padding: '2px 8px',
                borderRadius: 10,
                background: 'rgba(15, 23, 42, 0.88)',
                color: '#f8fafc',
                border: '1px solid rgba(148, 163, 184, 0.35)',
                fontSize: '0.6rem',
                fontWeight: 700,
                pointerEvents: 'none',
              }}
            >
              {state.acidMeasured
                ? state.hasIndicator
                  ? `${flaskTotalMl.toFixed(1)} mL • ${state.volumeAdded >= eqMl - 0.2 ? 'Pink' : 'Colourless'}`
                  : '25.0 mL Colourless HCl'
                : state.flaskRinsed
                  ? 'Rinsed 250 mL Flask'
                  : 'Empty 250 mL Flask'}
            </div>

            {/* Flask Drop Zone (Wash Bottle -> Filled 25 mL Pipette -> Phenolphthalein Dropper) */}
            {(!state.flaskRinsed || !state.acidMeasured || !state.hasIndicator) && (
              <DropZoneOverlay
                zoneId={DROP_ZONES.FLASK_ZONE}
                left="50%"
                top="45%"
                width={108}
                height={120}
                label={
                  !state.flaskRinsed
                    ? tDynamic('Rinse Flask (Distilled H₂O)')
                    : !state.acidMeasured
                      ? t('apparatus.pipette', 'Transfer 25.0 mL HCl')
                      : t('apparatus.indicator', 'Add 2–3 Drops Indicator')
                }
                isActive={activeDropZone === DROP_ZONES.FLASK_ZONE}
                step={state.step}
                targetStep={
                  !state.flaskRinsed || !state.acidMeasured
                    ? Step.MEASURE_ACID
                    : Step.ADD_INDICATOR
                }
              />
            )}
          </div>
        )}

        {/* ── 4. Burette Titrant Jet Stream / Discrete Drops + Flask Meniscus Impact Ripples ── */}
        {titrationActiveStream && (() => {
          // Burette glass tip bottom sits at y=236 in 280-tall SVG (+96*benchScale below 32%)
          const tipScreenY = 0.32 * dims.h + 96 * benchScale;
          const flaskMeniscusOffsetY = ((121 - 65 * Math.max(0.05, flaskLiquidLevel) - 70) * (150 / 140)) * benchScale;
          const meniscusScreenY = 0.64 * dims.h + flaskMeniscusOffsetY;
          const fallDist = Math.max(44, meniscusScreenY - tipScreenY);
          const isSingleDropOnly = singleDropPulse > 0 && state.stopcockOpen <= 0 && !state.isRemovingBubble;
          const localFall = fallDist / benchScale;
          const isSlowDrop = state.stopcockOpen <= 0.35;
          const isRapidStream = state.stopcockOpen > 0.65;
          const dropDurSec = isSlowDrop ? 0.56 : isRapidStream ? 0.28 : 0.38;
          const dropStagger = isSlowDrop ? [0, 0.28] : [0, 0.13, 0.26];

          return (
            <div
              style={{
                position: 'absolute',
                left: `calc(${titrationX}% - ${5 * benchScale}px)`,
                top: tipScreenY,
                width: 0,
                height: 0,
                zIndex: 22,
                pointerEvents: 'none',
                overflow: 'visible',
              }}
            >
              <svg
                width={80 * benchScale}
                height={fallDist + 28 * benchScale}
                viewBox={`0 0 80 ${localFall + 28}`}
                style={{
                  position: 'absolute',
                  left: -40 * benchScale,
                  top: 0,
                  overflow: 'visible',
                }}
              >
                <defs>
                  <radialGradient id="naohDropGrad" cx="35%" cy="30%" r="65%">
                    <stop offset="0%" stopColor="rgba(255, 255, 255, 0.95)" />
                    <stop offset="45%" stopColor="rgba(59, 130, 246, 0.85)" />
                    <stop offset="100%" stopColor="rgba(29, 78, 216, 0.95)" />
                  </radialGradient>
                </defs>

                {/* Continuous Laminar Stream when in fast stream mode (> 65%) */}
                {!isSingleDropOnly && isRapidStream && (
                  <g>
                    <line
                      x1="40"
                      y1="0"
                      x2="40"
                      y2={localFall}
                      stroke="rgba(37, 99, 235, 0.72)"
                      strokeWidth={Math.max(1.8, state.stopcockOpen * 3.0)}
                      strokeLinecap="round"
                    />
                    <line
                      x1="40"
                      y1="0"
                      x2="40"
                      y2={localFall}
                      stroke="rgba(255, 255, 255, 0.68)"
                      strokeWidth="0.9"
                      strokeLinecap="round"
                    />
                  </g>
                )}

                {/* Hanging liquid bead forming at burette nozzle tip */}
                {!isSingleDropOnly && (
                  <ellipse cx="40" cy="1.2" rx="1.8" ry="2.2" fill="url(#naohDropGrad)" />
                )}

                {/* Single Drop Pulse (+0.05 mL button) */}
                {isSingleDropOnly && (
                  <g
                    key={singleDropPulse}
                    style={{
                      ['--drop-travel' as string]: `${localFall}px`,
                      animation: 'buretteDropFall 0.4s cubic-bezier(0.35, 0, 0.9, 1) forwards',
                    }}
                  >
                    <path
                      d="M 40 -2 C 41.6 1 42.6 2.8 42.6 4.4 A 2.6 2.6 0 1 1 37.4 4.4 C 37.4 2.8 38.4 1 40 -2 Z"
                      fill="url(#naohDropGrad)"
                      stroke="rgba(29, 78, 216, 0.65)"
                      strokeWidth="0.5"
                    />
                  </g>
                )}

                {/* Individual CSS-animated falling NaOH drops (never stalled by 60fps flow updates) */}
                {!isSingleDropOnly &&
                  dropStagger.map((delay, idx) => (
                    <g
                      key={idx}
                      style={{
                        ['--drop-travel' as string]: `${localFall}px`,
                        animation: `buretteDropFall ${dropDurSec}s cubic-bezier(0.35, 0, 0.9, 1) ${delay}s infinite`,
                      }}
                    >
                      <path
                        d="M 40 -2 C 41.5 0.8 42.4 2.5 42.4 4.0 A 2.4 2.4 0 1 1 37.6 4.0 C 37.6 2.5 38.5 0.8 40 -2 Z"
                        fill="url(#naohDropGrad)"
                        stroke="rgba(29, 78, 216, 0.6)"
                        strokeWidth="0.45"
                      />
                    </g>
                  ))}

                {/* Meniscus Impact Ripples inside Conical Flask */}
                <g transform={`translate(40, ${localFall})`}>
                  <ellipse
                    cx="0"
                    cy="0"
                    rx="12"
                    ry="3.2"
                    fill="none"
                    stroke="rgba(37, 99, 235, 0.82)"
                    strokeWidth="1.2"
                    style={{
                      transformOrigin: '0px 0px',
                      animation: `buretteRippleExpand ${isSingleDropOnly ? '0.4s' : `${dropDurSec}s`} ease-out infinite`,
                    }}
                  />
                </g>
              </svg>
            </div>
          );
        })()}

        {/* ── 5. Sample Preparation Area (Left Bench — reagents live in Toolbox until used) ── */}

        {/* Small Beaker Drop Zone & Placed Small Beaker (x: 25%, y: 63%) */}
        {!state.beakerPlaced && state.flaskRinsed && state.step === Step.MEASURE_ACID && (
          <DropZoneOverlay
            zoneId={DROP_ZONES.BEAKER_BENCH_ZONE}
            left="25%"
            top="63%"
            width={118 * prepScale}
            height={142 * prepScale}
            label={t('apparatus.smallBeaker', 'Small Beaker (HCl Sample)')}
            isActive={activeDropZone === DROP_ZONES.BEAKER_BENCH_ZONE}
            step={state.step}
            targetStep={Step.MEASURE_ACID}
          />
        )}

        {state.beakerPlaced && BeakerSVG && (
          <div
            id="placed-hcl-beaker"
            style={{
              position: 'absolute',
              left: '25%',
              top: '63%',
              transform: `translate(-50%, -50%) scale(${prepScale})`,
              zIndex: 18,
              filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.32)) drop-shadow(0 2px 8px rgba(59,130,246,0.18))',
            }}
          >
            <BeakerSVG
              id="hcl-sample-beaker"
              liquidLevel={beakerLiquidLevel}
              liquidColor="rgba(186, 230, 253, 0.68)"
              width={106}
              height={134}
            />
            <div
              style={{
                position: 'absolute',
                bottom: -18,
                left: '50%',
                transform: 'translateX(-50%)',
                whiteSpace: 'nowrap',
                padding: '2px 8px',
                borderRadius: 10,
                background: 'rgba(15, 23, 42, 0.88)',
                color: '#f8fafc',
                border: '1px solid rgba(148, 163, 184, 0.35)',
                fontSize: '0.62rem',
                fontWeight: 700,
                pointerEvents: 'none',
              }}
            >
              {state.beakerHasHcl ? 'Unknown HCl Sample' : 'Empty Beaker'}
            </div>
            {!state.acidMeasured && (
              <DropZoneOverlay
                zoneId={DROP_ZONES.BEAKER_MOUTH_ZONE}
                left="50%"
                top="44%"
                width={108}
                height={136}
                label={
                  !state.beakerHasHcl
                    ? t('apparatus.unknownHclBottle', 'Pour Unknown HCl')
                    : tDynamic('Measure 25.0 mL HCl (Pipette)')
                }
                isActive={activeDropZone === DROP_ZONES.BEAKER_MOUTH_ZONE}
                step={state.step}
                targetStep={Step.MEASURE_ACID}
              />
            )}
          </div>
        )}

        {/* ── 6. High-Fidelity Fluid Transfer & Chemical Animations (FluidDynamicsLayer Patterns) ── */}

        {/* A. Wash Bottle rinsing Conical Flask with Distilled H₂O squirt stream */}
        {state.isRinsingFlask && WashBottleSVG && (
          <div
            id="anim-wash-flask"
            style={{
              position: 'absolute',
              left: `calc(${titrationX}% - ${52 * benchScale}px)`,
              top: `calc(64% - ${96 * benchScale}px)`,
              transform: `translate(-50%, -50%) scale(${benchScale})`,
              zIndex: 30,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.25))',
            }}
          >
            <div style={{ transform: 'rotate(24deg)', transformOrigin: '80% 20%' }}>
              <WashBottleSVG id="rinsing-wash-bottle" width={62} height={106} />
            </div>
            <svg width="80" height="80" viewBox="0 0 80 80" style={{ position: 'absolute', left: 32, top: 8, overflow: 'visible' }}>
              <path d="M 6 6 Q 34 14 48 64" stroke="rgba(56, 189, 248, 0.88)" strokeWidth="3" strokeDasharray="5 3" fill="none">
                <animate attributeName="stroke-dashoffset" values="16;0" dur="0.32s" repeatCount="indefinite" />
              </path>
              <ellipse cx="48" cy="68" rx="10" ry="3" fill="none" stroke="rgba(56, 189, 248, 0.8)" strokeWidth="1.4">
                <animate attributeName="rx" values="3;14" dur="0.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="0.6s" repeatCount="indefinite" />
              </ellipse>
            </svg>
          </div>
        )}

        {/* B. Unknown HCl pouring into Small Beaker (tilted bottle + curved laminar stream + ripples) */}
        {state.isPouringHclBeaker && ReagentBottle && (
          <div
            id="anim-pour-hcl-beaker"
            style={{
              position: 'absolute',
              left: '25%',
              top: '63%',
              width: 0,
              height: 0,
              zIndex: 30,
              pointerEvents: 'none',
              overflow: 'visible',
            }}
          >
            {/* Tilted source bottle pivoting around mouth (matches FluidDynamicsLayer) */}
            <div
              style={{
                position: 'absolute',
                left: -44 * prepScale,
                top: -118 * prepScale,
                transformOrigin: `${27 * prepScale}px ${22 * prepScale}px`,
                animation: 'pourTilt 1.3s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.32))',
              }}
            >
              <div style={{ transform: `scale(${prepScale})`, transformOrigin: '0 0' }}>
                <ReagentBottle
                  id="pouring-unknown-hcl"
                  liquidLevel={Math.max(0.45, 0.74 - 0.24 * beakerPourProgress)}
                  liquidColor="rgba(186, 230, 253, 0.7)"
                  label="Unknown HCl"
                  width={76}
                  height={124}
                />
              </div>
            </div>

            <svg
              width={180 * prepScale}
              height={180 * prepScale}
              viewBox="0 0 180 180"
              style={{
                position: 'absolute',
                left: -90 * prepScale,
                top: -90 * prepScale,
                overflow: 'visible',
                animation: 'streamFade 1.3s ease-in-out forwards',
              }}
            >
              <path
                d="M 75 6 Q 89 16 90 98"
                stroke="rgba(125, 211, 252, 0.88)"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 75.5 7 Q 89.5 16 90.5 98"
                stroke="rgba(255, 255, 255, 0.7)"
                strokeWidth="1.6"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="90" cy="30" r="2.5" fill="rgba(125, 211, 252, 0.95)">
                <animate attributeName="cy" values="18;102" dur="0.38s" repeatCount="indefinite" />
              </circle>
              <ellipse cx="90" cy="100" rx="10" ry="3" fill="none" stroke="rgba(125, 211, 252, 0.9)" strokeWidth="1.4">
                <animate attributeName="rx" values="3;16" dur="0.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="0.6s" repeatCount="indefinite" />
              </ellipse>
            </svg>
          </div>
        )}

        {/* C. Volumetric Pipette Entering HCl Beaker & Drawing Exact 25.0 mL to Calibration Mark */}
        {state.isPipetteFilling && !state.isPipetteDispensing && PipetteSVG && (
          <div
            id="anim-pipette-fill"
            style={{
              position: 'absolute',
              left: '25%',
              top: `calc(63% - ${58 * prepScale}px)`,
              transform: `translate(-50%, -50%) scale(${prepScale})`,
              zIndex: 30,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.32))',
            }}
          >
            <div style={{ animation: 'suctionPulse 0.65s ease-in-out infinite', transformOrigin: '50% 10%' }}>
              <PipetteSVG
                id="pipette-filling"
                liquidLevel={pipetteAnimLevel}
                liquidColor="rgba(125, 211, 252, 0.86)"
                flags={{
                  fillerAttached: false,
                  instantProgress: true,
                }}
                width={56}
                height={198}
              />
            </div>
            <div
              style={{
                position: 'absolute',
                top: 42,
                left: 62,
                whiteSpace: 'nowrap',
                padding: '2px 8px',
                borderRadius: 6,
                background: '#f0f9ff',
                border: '1px solid #0284c7',
                color: '#0369a1',
                fontSize: '0.6rem',
                fontWeight: 800,
              }}
            >
              ↑ {Math.round(pipetteAnimLevel * 25)} / 25 mL
            </div>
          </div>
        )}

        {/* D. Volumetric Pipette Transferring Exact 25.0 mL HCl into Conical Flask */}
        {state.isPipetteDispensing && !state.isPipetteFilling && PipetteSVG && (
          <div
            id="anim-pipette-dispense"
            style={{
              position: 'absolute',
              left: `${titrationX}%`,
              top: `calc(64% - ${56 * benchScale + 78 * prepScale}px)`,
              transform: `translate(-50%, -50%) scale(${prepScale})`,
              zIndex: 30,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 12px 20px rgba(0,0,0,0.32))',
            }}
          >
            <PipetteSVG
              id="pipette-dispensing"
              liquidLevel={pipetteAnimLevel}
              liquidColor="rgba(125, 211, 252, 0.86)"
              flags={{
                fillerAttached: false,
                instantProgress: true,
              }}
              width={56}
              height={198}
            />
            <svg width="40" height="85" viewBox="0 0 40 85" style={{ position: 'absolute', left: 8, top: 176, overflow: 'visible' }}>
              <line x1="20" y1="0" x2="20" y2="76" stroke="rgba(125, 211, 252, 0.88)" strokeWidth="2.8" strokeLinecap="round" />
              <line x1="20" y1="0" x2="20" y2="76" stroke="rgba(255, 255, 255, 0.65)" strokeWidth="1" strokeLinecap="round" />
              <circle cx="20" cy="18" r="2.4" fill="rgba(56, 189, 248, 0.95)">
                <animate attributeName="cy" values="4;76" dur="0.34s" repeatCount="indefinite" />
              </circle>
              <ellipse cx="20" cy="78" rx="9" ry="2.8" fill="none" stroke="rgba(56, 189, 248, 0.85)" strokeWidth="1.4">
                <animate attributeName="rx" values="2;16" dur="0.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="0.6s" repeatCount="indefinite" />
              </ellipse>
            </svg>
          </div>
        )}

        {/* E. 0.100 M NaOH Pouring directly into Burette Top Opening (meniscus progressively rising to 0.00 mL) */}
        {(state.isRinsingBurette || state.isPouring) && ReagentBottle && (
          <div
            id="anim-naoh-pouring"
            style={{
              position: 'absolute',
              left: `calc(${titrationX}% - ${5 * benchScale}px)`,
              top: `calc(32% - ${136 * benchScale}px)`,
              width: 0,
              height: 0,
              zIndex: 32,
              pointerEvents: 'none',
              overflow: 'visible',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -42 * prepScale,
                top: -112 * prepScale,
                transformOrigin: `${27 * prepScale}px ${22 * prepScale}px`,
                animation: `pourTilt ${state.isPouring ? '1.5s' : '1.2s'} cubic-bezier(0.25, 1, 0.5, 1) forwards`,
                filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.34))',
              }}
            >
              <div style={{ transform: `scale(${prepScale})`, transformOrigin: '0 0' }}>
                <ReagentBottle
                  id="pouring-naoh"
                  liquidLevel={state.isPouring ? Math.max(0.4, 0.82 - 0.38 * pourBuretteProgress) : 0.68}
                  liquidColor="rgba(37, 99, 235, 0.54)"
                  label={state.isRinsingBurette ? 'Rinsing...' : '0.100 M NaOH'}
                  width={78}
                  height={126}
                />
              </div>
            </div>

            <svg
              width={180 * benchScale}
              height={180 * benchScale}
              viewBox="0 0 180 180"
              style={{
                position: 'absolute',
                left: -90 * benchScale,
                top: -90 * benchScale,
                overflow: 'visible',
                animation: `streamFade ${state.isPouring ? '1.5s' : '1.2s'} ease-in-out forwards`,
              }}
            >
              <path
                d="M 73 -2 Q 88 14 90 94"
                stroke="rgba(37, 99, 235, 0.85)"
                strokeWidth="4.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M 73.5 -1 Q 88.5 14 90.5 94"
                stroke="rgba(255, 255, 255, 0.72)"
                strokeWidth="1.5"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="90" cy="24" r="2.4" fill="rgba(59, 130, 246, 0.96)">
                <animate attributeName="cy" values="8;94" dur="0.34s" repeatCount="indefinite" />
              </circle>
              <ellipse cx="90" cy="90" rx="7" ry="2.2" fill="none" stroke="rgba(37, 99, 235, 0.9)" strokeWidth="1.3">
                <animate attributeName="rx" values="2;10" dur="0.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="0.5s" repeatCount="indefinite" />
              </ellipse>
            </svg>
          </div>
        )}

        {/* F. Phenolphthalein Dropper drawing indicator & dispensing 2–3 drops into Conical Flask */}
        {state.isAddingIndicator && DropperBottle && (() => {
          const isDrawingPhase = indicatorProgress < 0.28;
          const dropperBarrelLevel = isDrawingPhase
            ? Math.min(0.92, 0.12 + (indicatorProgress / 0.28) * 0.8)
            : Math.max(0.32, 0.92 - ((indicatorProgress - 0.28) / 0.72) * 0.6);
          return (
            <div
              id="anim-indicator-dropping"
              style={{
                position: 'absolute',
                left: `${titrationX}%`,
                top: `calc(64% - ${60 * benchScale + 48 * prepScale}px)`,
                transform: `translate(-50%, -50%) scale(${prepScale})`,
                zIndex: 32,
                pointerEvents: 'none',
                filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.32))',
              }}
            >
              <div style={{ animation: 'suctionPulse 0.65s ease-in-out infinite', transformOrigin: '50% 15%' }}>
                <DropperBottle
                  id="dropping-indicator"
                  liquidLevel={dropperBarrelLevel}
                  liquidColor="rgba(186, 230, 253, 0.9)"
                  flags={{ standaloneDropper: true }}
                  width={60}
                  height={114}
                />
              </div>
              {isDrawingPhase && (
                <div
                  style={{
                    position: 'absolute',
                    top: 26,
                    left: 64,
                    whiteSpace: 'nowrap',
                    padding: '2px 7px',
                    borderRadius: 6,
                    background: '#f0f9ff',
                    border: '1px solid #0284c7',
                    color: '#0369a1',
                    fontSize: '0.58rem',
                    fontWeight: 800,
                  }}
                >
                  ↑ Drawing Indicator
                </div>
              )}
              <svg width="60" height="140" viewBox="0 0 60 140" style={{ position: 'absolute', left: 0, top: 96, overflow: 'visible' }}>
                {[0.52, 0.98, 1.42].map((delay, idx) => (
                  <g key={idx}>
                    <ellipse cx="30" cy="0" rx="2.8" ry="4.2" fill="rgba(186, 230, 253, 0.95)" stroke="#38bdf8" strokeWidth="0.7">
                      <animate attributeName="cy" values="0;0;112" keyTimes="0;0.1;1" begin={`${delay}s`} dur="0.48s" fill="freeze" />
                      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.9;1" begin={`${delay}s`} dur="0.48s" fill="freeze" />
                    </ellipse>
                    <ellipse cx="30" cy="114" rx="0" ry="0" fill="none" stroke="rgba(56, 189, 248, 0.95)" strokeWidth="1.5">
                      <animate attributeName="rx" values="0;16" begin={`${delay + 0.42}s`} dur="0.45s" fill="freeze" />
                      <animate attributeName="ry" values="0;4.5" begin={`${delay + 0.42}s`} dur="0.45s" fill="freeze" />
                      <animate attributeName="opacity" values="0.95;0" begin={`${delay + 0.42}s`} dur="0.45s" fill="freeze" />
                    </ellipse>
                  </g>
                ))}
              </svg>
            </div>
          );
        })()}
      </div>

      {/* ── 7. Interactive Workbench Action Toolbar (Bottom-Left, matches GenericBench) ── */}
      <div
        id="generic-bench-action-toolbar"
        style={{
          position: 'absolute',
          bottom: 12,
          left: 14,
          zIndex: 35,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          background: 'var(--bg-card)',
          backdropFilter: 'blur(12px)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '6px 10px',
          boxShadow: 'var(--shadow-lg)',
        }}
      >
        <button
          type="button"
          id="btn-generic-shake-flask"
          onClick={() => dispatch({ type: 'TOGGLE_SWIRL' })}
          title="Continuously swirl the conical flask during titration"
          style={{
            all: 'unset',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.76rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: state.swirling ? '1px solid #2563eb' : '1px solid var(--border)',
            background: state.swirling ? '#2563eb' : 'var(--bg-secondary)',
            color: state.swirling ? '#ffffff' : 'var(--text-secondary)',
            boxShadow: state.swirling ? '0 2px 8px rgba(37, 99, 235, 0.35)' : 'none',
            transition: 'all 0.15s ease',
          }}
        >
          <span style={{ fontSize: '0.9rem', display: 'inline-block', animation: state.swirling ? 'spinBarRapid 1s linear infinite' : 'none' }}>🔄</span>
          <span>{state.swirling ? t('lab.swirling', 'Swirling') : t('lab.shake', 'Swirl Flask')}</span>
        </button>

        <button
          type="button"
          id="btn-generic-stir-solution"
          onClick={() => setIsStirring(prev => !prev)}
          title="Toggle gentle swirling agitation"
          style={{
            all: 'unset',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 12px',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.76rem',
            fontWeight: 700,
            cursor: 'pointer',
            border: isStirring ? '1px solid #10b981' : '1px solid var(--border)',
            background: isStirring ? '#10b981' : 'var(--bg-secondary)',
            color: isStirring ? '#ffffff' : 'var(--text-secondary)',
            boxShadow: isStirring ? '0 2px 8px rgba(16, 185, 129, 0.35)' : 'none',
            transition: 'all 0.15s ease',
          }}
        >
          <span style={{ fontSize: '0.9rem', display: 'inline-block', animation: isStirring ? 'spinBarRapid 0.4s linear infinite' : 'none' }}>🌀</span>
          <span>{isStirring ? t('lab.stirring', 'Stirring') : t('lab.stir', 'Stir')}</span>
        </button>

        {state.buretteMounted && state.buretteFilled && (
          <>
            <button
              type="button"
              id="btn-generic-tap-cork"
              onClick={() => {
                if (!stopcockEnabled) return;
                let nextOpen = 0;
                if (state.stopcockOpen === 0) nextOpen = 0.25;
                else if (state.stopcockOpen < 0.45) nextOpen = 0.50;
                else if (state.stopcockOpen < 0.70) nextOpen = 0.75;
                else nextOpen = 0;
                handleSetStopcock(nextOpen);
              }}
              title="Step burette flow: Closed → Slow Drop → Fast Drop → Stream → Closed"
              style={{
                all: 'unset',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: stopcockEnabled ? 'pointer' : 'not-allowed',
                opacity: stopcockEnabled ? 1 : 0.5,
                border: state.stopcockOpen > 0 ? '1px solid #2563eb' : '1px solid var(--border)',
                background: state.stopcockOpen > 0 ? '#2563eb' : 'var(--bg-secondary)',
                color: state.stopcockOpen > 0 ? '#ffffff' : 'var(--text-secondary)',
                transition: 'all 0.15s ease',
              }}
            >
              <span>🚰</span>
              <span>
                {state.stopcockOpen === 0
                  ? t('lab.tapClosed', 'Tap Closed')
                  : state.stopcockOpen <= 0.30
                    ? `${t('lab.slowDrop', 'Slow Drop')} (25%)`
                    : state.stopcockOpen <= 0.60
                      ? `${t('lab.fastDrop', 'Fast Drop')} (50%)`
                      : `${t('lab.rapidFlow', 'Stream')} (${Math.round(state.stopcockOpen * 100)}%)`}
              </span>
            </button>

            <button
              type="button"
              id="btn-single-drop-titration"
              disabled={!stopcockEnabled}
              onClick={() => {
                setSingleDropPulse(Date.now());
                dispatch({ type: 'ADD_SINGLE_DROP', payload: { volumeMl: 0.05 } });
              }}
              title="Dispense 1 precise drop (+0.05 mL)"
              style={{
                all: 'unset',
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '6px 10px',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.76rem',
                fontWeight: 700,
                cursor: stopcockEnabled ? 'pointer' : 'not-allowed',
                opacity: stopcockEnabled ? 1 : 0.5,
                border: nearEndpoint && stopcockEnabled ? '1.5px solid #db2777' : '1px solid var(--border)',
                background: nearEndpoint && stopcockEnabled ? 'rgba(219, 39, 119, 0.12)' : 'var(--bg-secondary)',
                color: nearEndpoint && stopcockEnabled ? '#be185d' : 'var(--text-secondary)',
              }}
            >
              <span>💧</span>
              <span>{tDynamic('+1 Drop (0.05 mL)')}</span>
            </button>
          </>
        )}
      </div>

      {/* Endpoint Verification & Mark Endpoint Buttons */}
      {state.step === Step.TITRATING && (
        <div
          style={{
            position: 'absolute',
            bottom: 64,
            left: 14,
            zIndex: 36,
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
          }}
        >
          {endpointColorVisible && !state.pinkPersisted30s && (
            <button
              type="button"
              id="btn-verify-persistence"
              className="btn-primary"
              disabled={state.isTestingPersistence}
              onClick={() => dispatch({ type: 'START_PERSISTENCE_TEST' })}
              style={{
                fontSize: '0.78rem',
                fontWeight: 700,
                padding: '8px 14px',
                background: 'linear-gradient(135deg, #db2777, #be185d)',
                boxShadow: '0 4px 12px rgba(219, 39, 119, 0.35)',
              }}
            >
              ⏱️ {state.isTestingPersistence
                ? tDynamic(`Swirling (${Math.min(30, Math.round(state.persistenceSeconds))}s / 30s)...`)
                : tDynamic('Verify 30s Pink Persistence')}
            </button>
          )}
          <button
            id="btn-mark-endpoint"
            type="button"
            disabled={!endpointConfirmedReady}
            className="btn-primary"
            onClick={() => {
              if (!endpointConfirmedReady) return;
              if (onMarkEndpoint) onMarkEndpoint();
              else dispatch({ type: 'MARK_ENDPOINT' });
            }}
            title={
              endpointConfirmedReady
                ? 'Record final burette reading V₂ and titre volume'
                : 'Verify 30s persistent faint pink and close the stopcock first'
            }
            style={{
              fontSize: endpointConfirmedReady ? '0.84rem' : '0.78rem',
              fontWeight: 800,
              padding: endpointConfirmedReady ? '9px 18px' : '8px 15px',
              cursor: endpointConfirmedReady ? 'pointer' : 'not-allowed',
              opacity: endpointConfirmedReady ? 1 : 0.48,
              background: endpointConfirmedReady
                ? 'linear-gradient(135deg, #059669, #047857)'
                : 'rgba(100, 116, 139, 0.72)',
              boxShadow: endpointConfirmedReady
                ? '0 0 0 3px rgba(16, 185, 129, 0.28), 0 6px 18px rgba(5, 150, 105, 0.45)'
                : 'none',
              transform: endpointConfirmedReady ? 'translateY(-1px)' : 'none',
              transition: 'all 0.2s ease',
            }}
          >
            ✓ {t('lab.markEndpoint', 'Mark Endpoint')}
          </button>
        </div>
      )}

      {/* Proceed to Calculation button */}
      {state.step === Step.ENDPOINT_MARKED && (
        <button
          id="btn-proceed-calculation-bench"
          className="btn-primary"
          onClick={() => dispatch({ type: 'PROCEED_TO_CALCULATION' })}
          style={{
            position: 'absolute',
            bottom: 64,
            left: 14,
            zIndex: 36,
            fontSize: '0.82rem',
            fontWeight: 700,
            padding: '8px 18px',
            background: 'linear-gradient(135deg, #2563eb, #1d4ed8)',
            boxShadow: '0 4px 14px rgba(37, 99, 235, 0.4)',
          }}
        >
          {t('lab.proceedCalculation', 'Proceed to Calculation →')}
        </button>
      )}
    </div>
  );
};

// ── Drop Zone Overlay (matches GenericBench DropZone styling) ──
const DropZoneOverlay: React.FC<{
  zoneId: string;
  left?: string;
  top?: string;
  bottom?: string;
  right?: string;
  transform?: string;
  width: number;
  height: number;
  label: string;
  isActive: boolean;
  step: Step;
  targetStep: Step;
  hidden?: boolean;
}> = ({
  zoneId,
  left,
  top,
  bottom,
  right,
  transform = 'translate(-50%, -50%)',
  width,
  height,
  label,
  isActive,
  step,
  targetStep,
  hidden,
}) => {
  const isRelevant = step === targetStep;
  const { setNodeRef, isOver } = useDroppable({
    id: zoneId,
    disabled: !isRelevant || Boolean(hidden),
  });

  if (hidden) return null;

  // Only show blue dashed box & instruction pill when actively hovered during drag
  const isHoveredOnDrag = isRelevant && (isOver || isActive);

  return (
    <div
      ref={setNodeRef}
      id={`dropzone-${zoneId}`}
      style={{
        position: 'absolute',
        left,
        top,
        bottom,
        right,
        width,
        height,
        transform,
        borderRadius: 'var(--radius-lg, 12px)',
        border: `2px dashed ${
          isHoveredOnDrag
            ? isOver
              ? '#2563eb'
              : '#3b82f6'
            : 'transparent'
        }`,
        background: isHoveredOnDrag
          ? isOver
            ? 'rgba(37, 99, 235, 0.2)'
            : 'rgba(59, 130, 246, 0.14)'
          : 'transparent',
        boxShadow: isHoveredOnDrag
          ? isOver
            ? '0 0 22px rgba(37, 99, 235, 0.48)'
            : '0 0 16px rgba(59, 130, 246, 0.35)'
          : 'none',
        transition: 'all 0.15s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: isHoveredOnDrag ? 24 : isRelevant ? 14 : 5,
        pointerEvents: isRelevant ? 'auto' : 'none',
      }}
    >
      {isHoveredOnDrag && label && (
        <div
          style={{
            position: 'absolute',
            top: '-14px',
            left: '50%',
            transform: 'translateX(-50%)',
            pointerEvents: 'none',
            zIndex: 14,
            whiteSpace: 'nowrap',
            animation: 'fadeIn 0.15s ease-out',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.68rem',
              fontWeight: 700,
              color: '#1e40af',
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              background: '#ffffff',
              padding: '3px 9px',
              borderRadius: 12,
              border: '1.5px solid #2563eb',
              boxShadow: '0 2px 6px rgba(0, 0, 0, 0.14)',
            }}
          >
            {label}
          </span>
        </div>
      )}
    </div>
  );
};

export default LabBench;
