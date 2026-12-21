/**
 * ═══════════════════════════════════════════════════════════════════
 *  FluidDynamicsLayer — High-Fidelity Physics & Pouring Simulation
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Renders rich visual fluid mechanics during lab interactions:
 *  - Tilted source container pouring animation
 *  - Laminar liquid stream with gravity arc & velocity streaks
 *  - Accelerated falling fluid droplets
 *  - Surface ripple impact waves on receiving vessels
 *  - Rising micro-bubbles and effervescence
 *  - Thermal convection steam wisps during heating
 * ═══════════════════════════════════════════════════════════════════
 */

import React from 'react';
import type { ExperimentConfig, ExperimentState } from '../../engine/experimentConfig';
import { getApparatusComponent } from '../../apparatus';
import { findTargetVesselId } from '../../engine/experimentRunner';

type VesselOpeningAnchor = {
  anchorX: number;
  anchorY: number;
  mouthOffX: number;
  mouthOffY: number;
  dropDepth: number;
  isBeaker: boolean;
  bottomOffY: number;
};

/**
 * Resolve the exact center and top-opening offset of a placed target vessel
 * when the interaction targets the vessel's own placement zone.
 */
function getVesselOpeningAnchor(
  config: ExperimentConfig,
  state: ExperimentState,
  targetZoneId: string | null,
): VesselOpeningAnchor | null {
  if (!targetZoneId) return null;
  let targetVesselId = findTargetVesselId(targetZoneId, config, state);
  if (config.id === 'ph-metric-titration' || config.id === 'conductometric-titration' || config.id === 'chloride-mohr-method') {
    if (targetZoneId === 'burette-top-zone' || targetZoneId === 'clamp-zone') {
      targetVesselId = state.placedApparatus['burette'] ? 'burette' : targetVesselId;
    } else if (targetZoneId === 'beaker-zone' || targetZoneId === 'stirrer-plate-zone' || targetZoneId === 'bath-zone') {
      targetVesselId = state.placedApparatus['beaker'] ? 'beaker' : targetVesselId;
    } else if (targetZoneId === 'flask-mouth-zone' || targetZoneId === 'flask-bench-zone') {
      targetVesselId = state.placedApparatus['conical-flask'] ? 'conical-flask' : targetVesselId;
    }
  } else if (config.id === 'water-acidity' || config.id === 'acid-value-oil') {
    if (targetZoneId === 'burette-top-zone' || targetZoneId === 'clamp-zone') {
      targetVesselId = state.placedApparatus['burette'] ? 'burette' : targetVesselId;
    } else if (targetZoneId === 'flask-mouth-zone' || targetZoneId === 'flask-sample-zone' || targetZoneId === 'flask-bench-zone' || targetZoneId === 'bench-flask-zone') {
      targetVesselId = state.placedApparatus['conical-flask'] ? 'conical-flask' : targetVesselId;
    }
  } else if (config.id === 'dissolved-oxygen-winkler') {
    if (targetZoneId === 'burette-top-zone' || targetZoneId === 'clamp-zone') {
      targetVesselId = state.placedApparatus['burette'] ? 'burette' : targetVesselId;
    } else if (targetZoneId === 'bod-mouth-zone' || targetZoneId === 'bod-bench-zone') {
      targetVesselId = state.placedApparatus['bod-bottle'] ? 'bod-bottle' : targetVesselId;
    } else if (targetZoneId === 'flask-mouth-zone' || targetZoneId === 'flask-bench-zone') {
      targetVesselId = state.placedApparatus['conical-flask'] ? 'conical-flask' : targetVesselId;
    } else if (targetZoneId === 'cylinder-bench-zone') {
      targetVesselId = state.placedApparatus['measuring-cylinder'] ? 'measuring-cylinder' : targetVesselId;
    }
  }
  if (config.id === 'soap-cleaning-action') {
    if (targetZoneId === 'tube-soft-mouth' || targetZoneId === 'stand-slot-soft') {
      targetVesselId = state.placedApparatus['tube-soft'] ? 'tube-soft' : targetVesselId;
    } else if (targetZoneId === 'tube-hard-mouth' || targetZoneId === 'stand-slot-hard') {
      targetVesselId = state.placedApparatus['tube-hard'] ? 'tube-hard' : targetVesselId;
    }
  } else if (config.id === 'mixture-compound-iron-sulphur') {
    if (targetZoneId === 'watch-glass-mouth' || targetZoneId === 'watch-glass-zone') {
      targetVesselId = state.placedApparatus['watch-glass'] ? 'watch-glass' : targetVesselId;
    } else if (targetZoneId === 'cs2-tube-mouth' || targetZoneId === 'cs2-tube-zone') {
      targetVesselId = state.placedApparatus['cs2-test-tube'] ? 'cs2-test-tube' : targetVesselId;
    } else if (targetZoneId === 'tube-mouth' || targetZoneId === 'boiling-tube-zone') {
      targetVesselId = state.placedApparatus['boiling-tube'] ? 'boiling-tube' : targetVesselId;
    } else if (targetZoneId === 'mortar-mouth' || targetZoneId === 'mortar-zone') {
      targetVesselId = state.placedApparatus['mortar'] ? 'mortar' : targetVesselId;
    }
  }
  if (!targetVesselId) return null;

  const placedZoneId = state.placedApparatus[targetVesselId];
  const allowAliasZone =
    (config.id === 'mixture-compound-iron-sulphur' &&
      ((targetVesselId === 'watch-glass' && (targetZoneId === 'watch-glass-mouth' || targetZoneId === 'watch-glass-zone')) ||
        (targetVesselId === 'cs2-test-tube' && (targetZoneId === 'cs2-tube-mouth' || targetZoneId === 'cs2-tube-zone')) ||
        (targetVesselId === 'boiling-tube' && (targetZoneId === 'tube-mouth' || targetZoneId === 'boiling-tube-zone')) ||
        (targetVesselId === 'mortar' && (targetZoneId === 'mortar-mouth' || targetZoneId === 'mortar-zone')))) ||
    ((config.id === 'ph-metric-titration' || config.id === 'conductometric-titration' || config.id === 'chloride-mohr-method') &&
      ((targetVesselId === 'burette' && (targetZoneId === 'burette-top-zone' || targetZoneId === 'clamp-zone')) ||
        (targetVesselId === 'beaker' && (targetZoneId === 'beaker-zone' || targetZoneId === 'stirrer-plate-zone' || targetZoneId === 'bath-zone')) ||
        (targetVesselId === 'conical-flask' && (targetZoneId === 'flask-mouth-zone' || targetZoneId === 'flask-bench-zone')))) ||
    (config.id === 'soap-cleaning-action' &&
      ((targetVesselId === 'tube-soft' && targetZoneId === 'tube-soft-mouth') ||
        (targetVesselId === 'tube-hard' && targetZoneId === 'tube-hard-mouth'))) ||
    ((config.id === 'water-acidity' || config.id === 'acid-value-oil') &&
      ((targetVesselId === 'burette' && (targetZoneId === 'burette-top-zone' || targetZoneId === 'clamp-zone')) ||
        (targetVesselId === 'conical-flask' && (targetZoneId === 'flask-mouth-zone' || targetZoneId === 'flask-sample-zone' || targetZoneId === 'flask-bench-zone' || targetZoneId === 'bench-flask-zone')))) ||
    (config.id === 'dissolved-oxygen-winkler' &&
      ((targetVesselId === 'burette' && (targetZoneId === 'burette-top-zone' || targetZoneId === 'clamp-zone')) ||
        (targetVesselId === 'bod-bottle' && (targetZoneId === 'bod-mouth-zone' || targetZoneId === 'bod-bench-zone')) ||
        (targetVesselId === 'conical-flask' && (targetZoneId === 'flask-mouth-zone' || targetZoneId === 'flask-bench-zone'))));
  if (!placedZoneId || (placedZoneId !== targetZoneId && !allowAliasZone)) return null;

  const placedZone = config.dropZones.find((z) => z.id === placedZoneId);
  const vesselApp = config.apparatus.find((a) => a.id === targetVesselId);
  if (!placedZone || !vesselApp) return null;

  const mergedProps = {
    ...(vesselApp.initialProps ?? {}),
    ...(state.apparatusProps[vesselApp.id] ?? {}),
  };

  if ((config.id === 'ph-metric-titration' || config.id === 'conductometric-titration' || config.id === 'water-acidity' || config.id === 'acid-value-oil' || config.id === 'chloride-mohr-method' || config.id === 'dissolved-oxygen-winkler') && vesselApp.component === 'Burette') {
    const w = Number(mergedProps.width ?? 90);
    const h = Number(mergedProps.height ?? 280);
    const zeroMarkOffset = Number(mergedProps.zeroMarkOffset ?? 0);
    const topExtension = Math.max(0, Number(mergedProps.topExtension ?? 0));
    const tubeTop = Math.max(2, 20 - topExtension);
    return {
      anchorX: placedZone.position.x,
      anchorY: placedZone.position.y,
      mouthOffX: ((40 / 90) - 0.5) * w,
      mouthOffY: ((tubeTop / 280) - 0.5) * h,
      dropDepth: Math.round(((26 + zeroMarkOffset) / 280) * h),
      isBeaker: false,
      bottomOffY: ((236 / 280) - 0.5) * h,
    };
  }

  if (vesselApp.component === 'TestTube') {
    const isClamped = Boolean(mergedProps.clampSupport);
    if (isClamped) {
      const w = Number(mergedProps.width ?? 180);
      const h = Number(mergedProps.height ?? 280);
      return {
        anchorX: placedZone.position.x,
        anchorY: placedZone.position.y,
        mouthOffX: ((88.35 / 200) - 0.5) * w,
        mouthOffY: ((54.7 / 320) - 0.5) * h,
        dropDepth: Math.round((42 / 320) * h),
        isBeaker: false,
        bottomOffY: ((220 / 320) - 0.5) * h,
      };
    }
    const h = Number(mergedProps.height ?? 230);
    return {
      anchorX: placedZone.position.x,
      anchorY: placedZone.position.y,
      mouthOffX: 0,
      mouthOffY: ((18 / 230) - 0.5) * h,
      dropDepth: Math.round((34 / 230) * h),
      isBeaker: false,
      bottomOffY: ((206 / 230) - 0.5) * h,
    };
  }

  if (vesselApp.component === 'Beaker') {
    const h = Number(mergedProps.height ?? 120);
    return {
      anchorX: placedZone.position.x,
      anchorY: placedZone.position.y,
      mouthOffX: 0,
      mouthOffY: ((16 / 120) - 0.5) * h,
      dropDepth: Math.round((34 / 120) * h),
      isBeaker: true,
      bottomOffY: ((106 / 120) - 0.5) * h,
    };
  }

  if (vesselApp.component === 'ConicalFlask') {
    const h = Number(mergedProps.height ?? 140);
    return {
      anchorX: placedZone.position.x,
      anchorY: placedZone.position.y,
      mouthOffX: 0,
      mouthOffY: ((14 / 140) - 0.5) * h,
      dropDepth: Math.round((32 / 140) * h),
      isBeaker: false,
      bottomOffY: ((118 / 140) - 0.5) * h,
    };
  }

  if (vesselApp.component === 'BODBottle') {
    const h = Number(mergedProps.height ?? 175);
    return {
      anchorX: placedZone.position.x,
      anchorY: placedZone.position.y,
      mouthOffX: 0,
      mouthOffY: ((24 / 170) - 0.5) * h,
      dropDepth: Math.round((26 / 170) * h),
      isBeaker: false,
      bottomOffY: ((146 / 170) - 0.5) * h,
    };
  }

  if (vesselApp.component === 'MeasuringCylinder') {
    const h = Number(mergedProps.height ?? 185);
    return {
      anchorX: placedZone.position.x,
      anchorY: placedZone.position.y,
      mouthOffX: 0,
      mouthOffY: ((35 / 220) - 0.5) * h,
      dropDepth: Math.round((32 / 220) * h),
      isBeaker: false,
      bottomOffY: ((190 / 220) - 0.5) * h,
    };
  }

  if (vesselApp.component === 'WatchGlass') {
    const h = Number(mergedProps.height ?? 44);
    return {
      anchorX: placedZone.position.x,
      anchorY: placedZone.position.y,
      mouthOffX: 0,
      mouthOffY: ((14 / 35) - 0.5) * h,
      dropDepth: Math.round((8 / 35) * h),
      isBeaker: false,
      bottomOffY: ((24 / 35) - 0.5) * h,
    };
  }

  if (vesselApp.component === 'Mortar') {
    const h = Number(mergedProps.height ?? 55);
    return {
      anchorX: placedZone.position.x,
      anchorY: placedZone.position.y,
      mouthOffX: 0,
      mouthOffY: ((21 / 55) - 0.5) * h,
      dropDepth: Math.round((6 / 55) * h),
      isBeaker: false,
      bottomOffY: ((26 / 55) - 0.5) * h,
    };
  }

  return null;
}

type FluidDynamicsLayerProps = {
  config: ExperimentConfig;
  state: ExperimentState;
  solutionColor: string;
  benchScale: number;
};

export const FluidDynamicsLayer: React.FC<FluidDynamicsLayerProps> = ({
  config,
  state,
  solutionColor,
  benchScale,
}) => {
  // Find currently active animation
  const activeAnimationEntries = Object.entries(state.animations).filter(([, isActive]) => isActive);
  if (activeAnimationEntries.length === 0 && !state.activeAnimation) return null;

  const [activeFlag] = activeAnimationEntries.length > 0 ? activeAnimationEntries[0] : ['isPouring'];

  const directAnim = state.activeAnimation;
  const directInteraction = state.activeAnimationInteractionId
    ? config.interactions.find(i => i.id === state.activeAnimationInteractionId)
    : null;

  // Find the interaction corresponding to this animation
  const interaction = directInteraction ?? config.interactions.find(
    (i) => i.animation?.animatingFlag === activeFlag
  );

  const animType = directAnim?.type ?? interaction?.animation?.type ?? 'pour';

  let sourceApparatusId = directAnim?.sourceApparatusId ?? (interaction?.trigger.type === 'drop' ? interaction.trigger.source : null);
  let targetZoneId = directAnim?.targetZoneId ?? (interaction?.trigger.type === 'drop' ? interaction.trigger.target : null);

  const sourceApparatus = sourceApparatusId
    ? config.apparatus.find((a) => a.id === sourceApparatusId || sourceApparatusId?.includes(a.id) || a.id.includes(sourceApparatusId!))
    : null;

  let targetZone = targetZoneId
    ? config.dropZones.find((z) => z.id === targetZoneId)
    : null;

  const triggerTarget = interaction?.trigger.type === 'drop' ? interaction.trigger.target : null;
  if (!targetZone && (targetZoneId || triggerTarget)) {
    const rawTarget = targetZoneId ?? triggerTarget ?? '';
    targetZone = config.dropZones.find(z => z.id === rawTarget) ??
      config.dropZones.find(z => z.id.includes(rawTarget) || rawTarget.includes(z.id)) ??
      null;
  }

  // Resolve Source Component (Reagent bottle or Dropper if not explicitly in config apparatus)
  const SourceComponent = sourceApparatus
    ? getApparatusComponent(sourceApparatus.component)
    : (sourceApparatusId?.includes('dropper') || sourceApparatusId?.includes('indicator'))
      ? getApparatusComponent('Dropper')
      : getApparatusComponent('ReagentBottle');

  const sourceProps = (sourceApparatus ? state.apparatusProps[sourceApparatus.id] : {}) ?? {};
  const fluidColor =
    directAnim?.color ??
    (sourceProps.liquidColor as string | undefined) ??
    (sourceApparatus?.initialProps?.liquidColor as string | undefined) ??
    solutionColor ??
    'rgba(56, 189, 248, 0.8)';

  // Target position on bench
  const vesselAnchor = getVesselOpeningAnchor(config, state, targetZoneId);
  const targetX = vesselAnchor ? vesselAnchor.anchorX : (targetZone ? targetZone.position.x : 50);
  const targetY = vesselAnchor ? vesselAnchor.anchorY : (targetZone ? targetZone.position.y : 65);
  const animDurationMs = interaction?.animation?.durationMs ?? 2200;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 25,
        overflow: 'visible',
      }}
    >
      {/* ── 1A. EXACT DROPPER ANIMATION (Indicator Dropper / Soap Dropper) ── */}
      {animType === 'drip' && (() => {
        const isSoapDrip = config.id === 'soap-cleaning-action';
        const isWinklerDrip = config.id === 'dissolved-oxygen-winkler';
        const isAnchoredDrip = isSoapDrip || config.id === 'chloride-mohr-method' || isWinklerDrip;
        const isWaterAcidityDrip = config.id === 'water-acidity' || config.id === 'acid-value-oil';
        const dripDurSec = (isSoapDrip || isWinklerDrip) ? (animDurationMs / 1000).toFixed(2) : '2.2';
        const isWinklerSubsurface =
          isWinklerDrip &&
          (sourceApparatusId === 'mnso4-reagent' ||
            sourceApparatusId === 'alkaline-ki' ||
            sourceApparatusId === 'conc-h2so4');
        const isWinklerMnso4 = isWinklerDrip && sourceApparatusId === 'mnso4-reagent';
        const isWinklerKiOxidation = isWinklerDrip && sourceApparatusId === 'alkaline-ki';
        const isWinklerAcidDissolve = isWinklerDrip && sourceApparatusId === 'conc-h2so4';
        const svgOpenX = vesselAnchor ? 120 + vesselAnchor.mouthOffX : 120;
        const svgOpenY = vesselAnchor ? 130 + vesselAnchor.mouthOffY : 50;
        const svgLandY = isWinklerSubsurface
          ? svgOpenY + 34
          : vesselAnchor
            ? svgOpenY + vesselAnchor.dropDepth + (isWaterAcidityDrip ? 24 : 18)
            : 190;
        const dropperLeft = ((svgOpenX - 120) - 20) * benchScale;
        const dropperTop = isAnchoredDrip
          ? ((svgOpenY - 130) - (isWinklerSubsurface ? 86 : 82)) * benchScale
          : (isWaterAcidityDrip && vesselAnchor ? (vesselAnchor.mouthOffY - 62) : -110) * benchScale;
        const dropOriginY = isWinklerSubsurface
          ? svgOpenY + 20
          : isAnchoredDrip
            ? svgOpenY - 8
            : (isWaterAcidityDrip && vesselAnchor ? Math.round(svgOpenY - 22) : 50);
        const isMultiDrop = isSoapDrip && animDurationMs >= 850;
        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: 'translate(-50%, -100%)',
              width: 0,
              height: 0,
              overflow: 'visible',
            }}
          >
            {/* Vertical Dropper Dispenser hovering above target */}
            {SourceComponent && (
              <div
                style={{
                  position: 'absolute',
                  left: dropperLeft,
                  top: dropperTop,
                  animation: `dropperHover ${dripDurSec}s cubic-bezier(0.25, 1, 0.5, 1) forwards`,
                  filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.35))',
                }}
              >
                <div style={{ transform: `scale(${benchScale * 0.95})`, transformOrigin: '0 0' }}>
                  <SourceComponent
                    id={`dripping-${sourceApparatusId ?? 'dropper'}`}
                    label={(sourceProps.label as string | undefined) ?? (sourceApparatus?.initialProps?.label as string | undefined) ?? sourceApparatus?.label ?? sourceApparatusId?.replace(/-/g, ' ').toUpperCase()}
                    liquidColor={fluidColor}
                    liquidLevel={0.75}
                    flags={state.flags}
                    variables={state.variables}
                    {...sourceProps}
                  />
                </div>
              </div>
            )}

            {/* SVG for Discrete Liquid Drops and Ripples */}
            <svg
              width={240 * benchScale}
              height={260 * benchScale}
              viewBox="0 0 240 260"
              style={{
                position: 'absolute',
                left: -120 * benchScale,
                top: -130 * benchScale,
                overflow: 'visible',
              }}
            >
              <defs>
                <radialGradient id="dropShimmer" cx="35%" cy="35%" r="65%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
                  <stop offset="40%" stopColor={fluidColor} stopOpacity="0.95" />
                  <stop offset="100%" stopColor={fluidColor} stopOpacity="1" />
                </radialGradient>
              </defs>

              {/* Subsurface delivery pipette stem entering BOD bottle neck below water surface */}
              {isWinklerSubsurface && (
                <g opacity="0">
                  <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.1;0.9;1" dur={`${dripDurSec}s`} fill="freeze" />
                  <rect
                    x={svgOpenX - 1.6}
                    y={svgOpenY - 10}
                    width="3.2"
                    height="32"
                    rx="1.2"
                    fill="rgba(224, 242, 254, 0.72)"
                    stroke="#64748b"
                    strokeWidth="0.9"
                  />
                  <rect
                    x={svgOpenX - 0.8}
                    y={svgOpenY - 8}
                    width="1.6"
                    height="29"
                    fill={fluidColor}
                    opacity="0.85"
                  />
                  {/* Slight 2 mL sample displacement droplet at flared water-seal lip */}
                  {!isWinklerAcidDissolve && (
                    <circle cx={svgOpenX - 11} cy={svgOpenY + 2} r="1.5" fill="rgba(125, 211, 252, 0.95)">
                      <animate attributeName="cy" values={`${svgOpenY + 1};${svgOpenY + 12}`} begin="0.45s" dur="0.9s" repeatCount="2" />
                      <animate attributeName="opacity" values="0;0.95;0" begin="0.45s" dur="0.9s" repeatCount="2" />
                    </circle>
                  )}
                  <g transform={`translate(${svgOpenX + 24}, ${svgOpenY - 24})`}>
                    <rect x="0" y="0" width="96" height="18" rx="5" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1" />
                    <text x="48" y="12" textAnchor="middle" fontSize="8" fontWeight="700" fill="#0369a1" fontFamily="var(--font-sans)">
                      {isWinklerMnso4 ? '2 mL MnSO₄ (Subsurface)' : isWinklerKiOxidation ? '2 mL Alk. KI (Subsurface)' : '2 mL Conc. H₂SO₄'}
                    </text>
                  </g>
                </g>
              )}

              {/* DROP 1 */}
              <ellipse cx={svgOpenX} cy={dropOriginY} rx="2.6" ry="3.8" fill="url(#dropShimmer)">
                <animate attributeName="cy" values={`${dropOriginY};${dropOriginY};${svgLandY}`} keyTimes="0;0.14;0.55" dur={`${dripDurSec}s`} fill="freeze" />
                <animate attributeName="ry" values="1.8;3.5;5.0" keyTimes="0;0.14;0.55" dur={`${dripDurSec}s`} fill="freeze" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.53;0.57" dur={`${dripDurSec}s`} fill="freeze" />
              </ellipse>
              {/* Surface Ripple 1 */}
              <ellipse cx={svgOpenX} cy={svgLandY} rx="0" ry="0" fill="none" stroke={fluidColor} strokeWidth="1.5">
                <animate attributeName="rx" values="0;0;12;16" keyTimes="0;0.54;0.74;0.88" dur={`${dripDurSec}s`} fill="freeze" />
                <animate attributeName="ry" values="0;0;3.5;4.5" keyTimes="0;0.54;0.74;0.88" dur={`${dripDurSec}s`} fill="freeze" />
                <animate attributeName="opacity" values="0;0;0.9;0" keyTimes="0;0.52;0.56;0.88" dur={`${dripDurSec}s`} fill="freeze" />
              </ellipse>

              {/* DROP 2 (shown for indicators and +5 drops bursts) */}
              {(!isSoapDrip || isMultiDrop) && (
                <>
                  <ellipse cx={svgOpenX} cy={dropOriginY} rx="2.6" ry="3.8" fill="url(#dropShimmer)">
                    <animate attributeName="cy" values={`${dropOriginY};${dropOriginY};${svgLandY}`} keyTimes="0;0.48;0.84" dur={`${dripDurSec}s`} fill="freeze" />
                    <animate attributeName="ry" values="1.8;3.5;5.0" keyTimes="0;0.48;0.84" dur={`${dripDurSec}s`} fill="freeze" />
                    <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.44;0.48;0.82;0.86" dur={`${dripDurSec}s`} fill="freeze" />
                  </ellipse>
                  <ellipse cx={svgOpenX} cy={svgLandY} rx="0" ry="0" fill="none" stroke={fluidColor} strokeWidth="1.5">
                    <animate attributeName="rx" values="0;0;12;16" keyTimes="0;0.82;0.94;1.0" dur={`${dripDurSec}s`} fill="freeze" />
                    <animate attributeName="ry" values="0;0;3.5;4.5" keyTimes="0;0.82;0.94;1.0" dur={`${dripDurSec}s`} fill="freeze" />
                    <animate attributeName="opacity" values="0;0;0.9;0" keyTimes="0;0.81;0.83;1.0" dur={`${dripDurSec}s`} fill="freeze" />
                  </ellipse>
                </>
              )}

              {/* Faint surface diffusion bloom */}
              <ellipse cx={svgOpenX} cy={svgLandY} rx="0" ry="0" fill={fluidColor} opacity="0">
                <animate attributeName="rx" values="0;0;8;14" keyTimes="0;0.52;0.78;1.0" dur={`${dripDurSec}s`} fill="freeze" />
                <animate attributeName="ry" values="0;0;3;5" keyTimes="0;0.52;0.78;1.0" dur={`${dripDurSec}s`} fill="freeze" />
                <animate attributeName="opacity" values="0;0;0.45;0.1" keyTimes="0;0.52;0.78;1.0" dur={`${dripDurSec}s`} fill="freeze" />
              </ellipse>

              {/* Winkler Alkaline KI: Initial White Mn(OH)₂ cloud oxidizing to Brown MnO(OH)₂ */}
              {isWinklerKiOxidation && (
                <g>
                  <ellipse cx={svgOpenX} cy={svgLandY + 28} rx="16" ry="18" fill="#f8fafc" opacity="0">
                    <animate attributeName="opacity" values="0;0;0.88;0.82;0" keyTimes="0;0.28;0.48;0.66;0.84" dur={`${dripDurSec}s`} fill="freeze" />
                  </ellipse>
                  <ellipse cx={svgOpenX} cy={svgLandY + 30} rx="18" ry="22" fill="#b45309" opacity="0">
                    <animate attributeName="opacity" values="0;0;0.75;0.9" keyTimes="0;0.62;0.82;1" dur={`${dripDurSec}s`} fill="freeze" />
                  </ellipse>
                  <g transform={`translate(${svgOpenX + 26}, ${svgOpenY - 6})`} opacity="0">
                    <animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;0.28;0.36;0.64;0.7" dur={`${dripDurSec}s`} fill="freeze" />
                    <rect x="0" y="0" width="94" height="20" rx="5" fill="#f8fafc" stroke="#64748b" strokeWidth="1" />
                    <text x="47" y="13" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#0f172a" fontFamily="var(--font-sans)">
                      White Mn(OH)₂↓
                    </text>
                  </g>
                  <g transform={`translate(${svgOpenX + 26}, ${svgOpenY - 6})`} opacity="0">
                    <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.68;0.76;1" dur={`${dripDurSec}s`} fill="freeze" />
                    <rect x="0" y="0" width="102" height="20" rx="5" fill="#fffbeb" stroke="#b45309" strokeWidth="1" />
                    <text x="51" y="13" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#92400e" fontFamily="var(--font-sans)">
                      → Brown MnO(OH)₂↓
                    </text>
                  </g>
                </g>
              )}

              {/* Winkler Conc. H₂SO₄: Dissolving brown precipitate & liberating golden-brown I₂ */}
              {isWinklerAcidDissolve && (
                <g>
                  <ellipse cx={svgOpenX} cy={svgLandY + 34} rx="18" ry="24" fill="rgba(217, 119, 6, 0.72)" opacity="0">
                    <animate attributeName="opacity" values="0;0;0.78;0.9" keyTimes="0;0.35;0.7;1" dur={`${dripDurSec}s`} fill="freeze" />
                  </ellipse>
                  <g transform={`translate(${svgOpenX + 26}, ${svgOpenY - 6})`} opacity="0">
                    <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.35;0.48;1" dur={`${dripDurSec}s`} fill="freeze" />
                    <rect x="0" y="0" width="104" height="20" rx="5" fill="#fef3c7" stroke="#d97706" strokeWidth="1" />
                    <text x="52" y="13" textAnchor="middle" fontSize="8.5" fontWeight="700" fill="#92400e" fontFamily="var(--font-sans)">
                      Liberating Free I₂
                    </text>
                  </g>
                </g>
              )}
            </svg>
          </div>
        );
      })()}

      {/* ── 1C. EXOTHERMIC BUBBLE & HISSING ANIMATION (e.g., CaO + H₂O) ── */}
      {animType === 'bubble' && config.id !== 'properties-acids-bases' && config.id !== 'properties-acetic-acid' && (() => {
        const mouthPixelX = 23;
        const mouthPixelY = 18.4;
        const svgOpeningX = vesselAnchor ? 120 + vesselAnchor.mouthOffX : 120;
        const svgOpeningY = vesselAnchor ? 130 + vesselAnchor.mouthOffY : 130;
        const streamStartX = vesselAnchor ? svgOpeningX - 18 : 104;
        const streamStartY = vesselAnchor ? svgOpeningY - 26 : 80;
        const streamEndY = vesselAnchor ? svgOpeningY + vesselAnchor.dropDepth : 155;
        const bottleLeft = ((streamStartX - 120) - mouthPixelX) * benchScale;
        const bottleTop = ((streamStartY - 130) - mouthPixelY) * benchScale;
        const pourDurationSec = (Math.min(animDurationMs, 2000) / 1000).toFixed(2);
        const totalDurationSec = (animDurationMs / 1000).toFixed(2);

        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: 'translate(-50%, -100%)',
              width: 0,
              height: 0,
              overflow: 'visible',
            }}
          >
            {SourceComponent && (
              <div
                style={{
                  position: 'absolute',
                  left: bottleLeft,
                  top: bottleTop,
                  transformOrigin: `${mouthPixelX * benchScale}px ${mouthPixelY * benchScale}px`,
                  animation: `${vesselAnchor ? 'pourTiltVessel' : 'pourTilt'} ${pourDurationSec}s cubic-bezier(0.25, 1, 0.5, 1) forwards`,
                  filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.32))',
                }}
              >
                <div style={{ transform: `scale(${benchScale})`, transformOrigin: '0 0' }}>
                  <SourceComponent
                    id={`pouring-${sourceApparatusId ?? 'water'}`}
                    label={(sourceProps.label as string | undefined) ?? sourceApparatus?.label ?? 'Water'}
                    liquidColor={fluidColor}
                    liquidLevel={0.75}
                    flags={state.flags}
                    variables={state.variables}
                    {...sourceProps}
                  />
                </div>
              </div>
            )}

            <svg
              width={240 * benchScale}
              height={260 * benchScale}
              viewBox="0 0 240 260"
              style={{
                position: 'absolute',
                left: -120 * benchScale,
                top: -130 * benchScale,
                overflow: 'visible',
              }}
            >
              {/* Pouring water stream into beaker */}
              <path
                d={`M ${streamStartX} ${streamStartY} Q ${svgOpeningX - 4} ${streamStartY + 12} ${svgOpeningX} ${streamEndY}`}
                fill="none"
                stroke={fluidColor}
                strokeWidth="5"
                strokeLinecap="round"
                style={{ animation: `streamFade ${pourDurationSec}s ease-in-out forwards` }}
              />
              {/* Exothermic warm amber thermal halo around beaker */}
              <ellipse cx={svgOpeningX} cy={streamEndY + 26} rx="34" ry="18" fill="rgba(249, 115, 22, 0.25)">
                <animate attributeName="opacity" values="0;0;0.7;0.85;0.45" keyTimes="0;0.25;0.5;0.8;1" dur={`${totalDurationSec}s`} fill="freeze" />
              </ellipse>
              {/* Hissing bubbles at liquid surface */}
              {[svgOpeningX - 14, svgOpeningX - 6, svgOpeningX, svgOpeningX + 7, svgOpeningX + 14].map((bx, i) => (
                <circle key={i} cx={bx} cy={streamEndY + 8} r="2.2" fill="rgba(255,255,255,0.9)" stroke="#38bdf8" strokeWidth="0.6">
                  <animate attributeName="cy" values={`${streamEndY + 14};${svgOpeningY + 6};${svgOpeningY - 8}`} begin={`${0.4 + i * 0.14}s`} dur="0.9s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0;0.95;0" begin={`${0.4 + i * 0.14}s`} dur="0.9s" repeatCount="indefinite" />
                </circle>
              ))}
              {/* Rising steam wisps */}
              <path d={`M ${svgOpeningX - 12} ${svgOpeningY - 2} Q ${svgOpeningX - 20} ${svgOpeningY - 26} ${svgOpeningX - 8} ${svgOpeningY - 48} T ${svgOpeningX - 14} ${svgOpeningY - 72}`} stroke="rgba(255,255,255,0.75)" strokeWidth="2.4" strokeDasharray="4 4" fill="none">
                <animate attributeName="stroke-dashoffset" values="16;0" dur="0.9s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0.85;0.15" begin="0.6s" dur="1.4s" repeatCount="indefinite" />
              </path>
              <path d={`M ${svgOpeningX + 10} ${svgOpeningY - 2} Q ${svgOpeningX + 18} ${svgOpeningY - 28} ${svgOpeningX + 6} ${svgOpeningY - 50} T ${svgOpeningX + 12} ${svgOpeningY - 74}`} stroke="rgba(255,255,255,0.8)" strokeWidth="2.6" strokeDasharray="4 4" fill="none">
                <animate attributeName="stroke-dashoffset" values="16;0" dur="1.0s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0;0.9;0.2" begin="0.75s" dur="1.3s" repeatCount="indefinite" />
              </path>
              {/* Exothermic callout badge */}
              <g transform={`translate(${svgOpeningX + 26}, ${svgOpeningY - 12})`} opacity="0">
                <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.35;0.5;1" dur={`${totalDurationSec}s`} fill="freeze" />
                <rect x="0" y="0" width="84" height="22" rx="6" fill="#fff7ed" stroke="#ea580c" strokeWidth="1.2" />
                <text x="42" y="14.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#c2410c" fontFamily="var(--font-sans)">
                  🔥 Hissing + Heat
                </text>
              </g>
            </svg>
          </div>
        );
      })()}

      {/* ── 1D. PRECIPITATION & SETTLING PARTICLES ANIMATION (e.g., Na₂SO₄ + BaCl₂) ── */}
      {animType === 'precipitate' && (() => {
        const mouthPixelX = 23;
        const mouthPixelY = 18.4;
        const svgOpeningX = vesselAnchor ? 120 + vesselAnchor.mouthOffX : 120;
        const svgOpeningY = vesselAnchor ? 130 + vesselAnchor.mouthOffY : 130;
        const streamStartX = vesselAnchor ? svgOpeningX - 14 : 110;
        const streamStartY = vesselAnchor ? svgOpeningY - 24 : 88;
        const streamEndY = vesselAnchor ? svgOpeningY + vesselAnchor.dropDepth + 12 : 142;
        const settleStartY = vesselAnchor ? svgOpeningY + vesselAnchor.dropDepth + 10 : 148;
        const settleEndY = vesselAnchor ? 130 + vesselAnchor.bottomOffY - 4 : 204;
        const bottleLeft = ((streamStartX - 120) - mouthPixelX) * benchScale;
        const bottleTop = ((streamStartY - 130) - mouthPixelY) * benchScale;
        const pourDurationSec = (Math.min(animDurationMs, 1900) / 1000).toFixed(2);
        const totalDurationSec = (animDurationMs / 1000).toFixed(2);

        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: 'translate(-50%, -100%)',
              width: 0,
              height: 0,
              overflow: 'visible',
            }}
          >
            {SourceComponent && (
              <div
                style={{
                  position: 'absolute',
                  left: bottleLeft,
                  top: bottleTop,
                  transformOrigin: `${mouthPixelX * benchScale}px ${mouthPixelY * benchScale}px`,
                  animation: `${vesselAnchor ? 'pourTiltVessel' : 'pourTilt'} ${pourDurationSec}s cubic-bezier(0.25, 1, 0.5, 1) forwards`,
                  filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.32))',
                }}
              >
                <div style={{ transform: `scale(${benchScale})`, transformOrigin: '0 0' }}>
                  <SourceComponent
                    id={`pouring-${sourceApparatusId ?? 'reagent'}`}
                    label={(sourceProps.label as string | undefined) ?? sourceApparatus?.label ?? 'BaCl₂'}
                    liquidColor={fluidColor}
                    liquidLevel={0.75}
                    flags={state.flags}
                    variables={state.variables}
                    {...sourceProps}
                  />
                </div>
              </div>
            )}

            <svg
              width={240 * benchScale}
              height={260 * benchScale}
              viewBox="0 0 240 260"
              style={{
                position: 'absolute',
                left: -120 * benchScale,
                top: -130 * benchScale,
                overflow: 'visible',
              }}
            >
              {/* Pouring clear BaCl₂ stream into tube opening */}
              <path
                d={`M ${streamStartX} ${streamStartY} Q ${svgOpeningX - 3} ${streamStartY + 10} ${svgOpeningX} ${streamEndY}`}
                fill="none"
                stroke="rgba(224, 242, 254, 0.92)"
                strokeWidth="4"
                strokeLinecap="round"
                style={{ animation: `streamFade ${pourDurationSec}s ease-in-out forwards` }}
              />
              {/* Dense white BaSO₄ precipitate cloud forming and settling down inside the tube */}
              {[
                { cx: svgOpeningX - 5, begin: '0.55s', r: 2.3 },
                { cx: svgOpeningX, begin: '0.62s', r: 2.8 },
                { cx: svgOpeningX + 4, begin: '0.70s', r: 2.2 },
                { cx: svgOpeningX - 3, begin: '0.82s', r: 2.6 },
                { cx: svgOpeningX + 2, begin: '0.92s', r: 2.4 },
                { cx: svgOpeningX - 1, begin: '1.05s', r: 2.9 },
                { cx: svgOpeningX - 4, begin: '1.18s', r: 2.1 },
                { cx: svgOpeningX + 3, begin: '1.28s', r: 2.3 },
              ].map((pt, idx) => (
                <circle key={idx} cx={pt.cx} cy={settleStartY} r={pt.r} fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.6" opacity="0">
                  <animate attributeName="cy" values={`${settleStartY};${Math.round((settleStartY + settleEndY) / 2)};${settleEndY}`} begin={pt.begin} dur="1.15s" fill="freeze" />
                  <animate attributeName="opacity" values="0;0.98;0.95;0.85" keyTimes="0;0.15;0.7;1" begin={pt.begin} dur="1.15s" fill="freeze" />
                </circle>
              ))}
              <g transform={`translate(${svgOpeningX - 45}, ${svgOpeningY - 58})`} opacity="0">
                <animate attributeName="opacity" values="0;0;1;1" keyTimes="0;0.3;0.48;1" dur={`${totalDurationSec}s`} fill="freeze" />
                <rect x="0" y="0" width="90" height="22" rx="6" fill="#f8fafc" stroke="#64748b" strokeWidth="1.2" />
                <text x="45" y="14.5" textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#0f172a" fontFamily="var(--font-sans)">
                  BaSO₄↓ White Ppt
                </text>
              </g>
            </svg>
          </div>
        );
      })()}

      {/* ── 1B. POURING / DISPENSING ANIMATION (Tilted Source + Laminar Stream + Droplets + Ripples) ── */}
      {(animType === 'pour' || animType === 'dispense') && (() => {
        const isBurette = targetZoneId?.includes('burette');
        const isBeaker = targetZoneId?.includes('beaker');
        const isPropertiesTubeMouth = (config.id === 'properties-acids-bases' || config.id === 'properties-acetic-acid' || config.id === 'soap-cleaning-action') && Boolean(targetZoneId?.endsWith('-mouth'));
        const isTubeOpening = targetZoneId?.includes('visco') || targetZoneId?.includes('limb') || targetZoneId?.includes('tube');

        const isLargeVesselSource =
          sourceApparatus?.component === 'BODBottle' || sourceApparatus?.component === 'MeasuringCylinder';
        const sourceScaleFactor = isLargeVesselSource ? 0.62 : 0.92;
        const mouthPixelX =
          sourceApparatus?.component === 'BODBottle'
            ? 50 * sourceScaleFactor
            : sourceApparatus?.component === 'MeasuringCylinder'
              ? 12 * sourceScaleFactor
              : 23;
        const mouthPixelY =
          sourceApparatus?.component === 'BODBottle'
            ? 20 * sourceScaleFactor
            : sourceApparatus?.component === 'MeasuringCylinder'
              ? 30 * sourceScaleFactor
              : 18.4;

        const svgOpeningX = vesselAnchor ? 120 + vesselAnchor.mouthOffX : 120;
        const svgOpeningY = vesselAnchor ? 130 + vesselAnchor.mouthOffY : 130;

        const streamStartX = vesselAnchor
          ? svgOpeningX - (vesselAnchor.isBeaker ? 18 : 14)
          : (isTubeOpening ? 110 : 104);
        const streamStartY = vesselAnchor
          ? svgOpeningY - (vesselAnchor.isBeaker ? 26 : (config.id === 'ph-metric-titration' || config.id === 'conductometric-titration' || config.id === 'water-acidity' || config.id === 'acid-value-oil' || config.id === 'chloride-mohr-method' || config.id === 'dissolved-oxygen-winkler') && isBurette ? 16 : 24)
          : (isTubeOpening ? 88 : 80);
        const streamEndY = vesselAnchor
          ? svgOpeningY + vesselAnchor.dropDepth
          : (isBurette ? 115 : isPropertiesTubeMouth ? 148 : isTubeOpening ? 130 : isBeaker ? 155 : 180);
        const streamControlX = vesselAnchor
          ? svgOpeningX - 3
          : (isTubeOpening ? 114 : 110);
        const streamControlY = vesselAnchor
          ? streamStartY + 12
          : (isTubeOpening ? 108 : isBeaker ? 120 : 130);

        const bottleLeft = ((streamStartX - 120) - mouthPixelX) * benchScale;
        const bottleTop = ((streamStartY - 130) - mouthPixelY) * benchScale;
        const pourDurationSec = (animDurationMs / 1000).toFixed(2);

        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: 'translate(-50%, -100%)',
              width: 0,
              height: 0,
              overflow: 'visible',
            }}
          >
            {/* Tilted Source Reagent Dispenser - pivots precisely around its mouth */}
            {SourceComponent && (
              <div
                style={{
                  position: 'absolute',
                  left: bottleLeft,
                  top: bottleTop,
                  transformOrigin: `${mouthPixelX * benchScale}px ${mouthPixelY * benchScale}px`,
                  animation: `${vesselAnchor ? 'pourTiltVessel' : 'pourTilt'} ${pourDurationSec}s cubic-bezier(0.25, 1, 0.5, 1) forwards`,
                  filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.32))',
                }}
              >
                <div style={{ transform: `scale(${benchScale * sourceScaleFactor})`, transformOrigin: '0 0' }}>
                  <SourceComponent
                    id={`pouring-${sourceApparatusId ?? 'reagent'}`}
                    label={(sourceProps.label as string | undefined) ?? (sourceApparatus?.initialProps?.label as string | undefined) ?? sourceApparatus?.label ?? sourceApparatusId?.replace(/-/g, ' ').toUpperCase()}
                    liquidColor={fluidColor}
                    liquidLevel={0.75}
                    flags={state.flags}
                    variables={state.variables}
                    {...sourceProps}
                  />
                </div>
              </div>
            )}

            {/* SVG Laminar Stream & Droplets & Ripples */}
            <svg
              width={240 * benchScale}
              height={260 * benchScale}
              viewBox="0 0 240 260"
              style={{
                position: 'absolute',
                left: -120 * benchScale,
                top: -130 * benchScale,
                overflow: 'visible',
                animation: `streamFade ${pourDurationSec}s ease-in-out forwards`,
              }}
            >
              <defs>
                {/* Fluid stream depth gradient */}
                <linearGradient id="fluidStreamGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={fluidColor} stopOpacity="0.95" />
                  <stop offset="70%" stopColor={fluidColor} stopOpacity="0.9" />
                  <stop offset="100%" stopColor={fluidColor} stopOpacity="0.98" />
                </linearGradient>

                {/* Shimmer light streak */}
                <linearGradient id="streamShimmer" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="rgba(255,255,255,0.8)" />
                  <stop offset="50%" stopColor="rgba(255,255,255,0.2)" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>

                {/* Filter for glowing liquid stream */}
                <filter id="liquidGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="1.5" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>

              {/* Continuous Curved Laminar Fluid Stream originating from exact bottle mouth */}
              <g filter="url(#liquidGlow)">
                {/* Main liquid stream from mouth to receiving opening */}
                <path
                  d={`M ${streamStartX} ${streamStartY} Q ${streamControlX} ${streamControlY} ${svgOpeningX} ${streamEndY}`}
                  stroke="url(#fluidStreamGrad)"
                  strokeWidth={6}
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Internal specular highlight streak */}
                <path
                  d={`M ${streamStartX + 0.5} ${streamStartY + 1} Q ${streamControlX + 0.5} ${streamControlY} ${svgOpeningX + 0.5} ${streamEndY}`}
                  stroke="url(#streamShimmer)"
                  strokeWidth={2}
                  strokeLinecap="round"
                  fill="none"
                />
              </g>

              {/* Liquid bead at bottle mouth forming the stream origin */}
              <ellipse
                cx={streamStartX}
                cy={streamStartY}
                rx={4}
                ry={2.2}
                fill={fluidColor}
                opacity={0.92}
              />

              {/* Gravity-Accelerated Liquid Droplets along the stream */}
              <circle cx={streamStartX + 3} cy={streamStartY + 15} r={2.8} fill={fluidColor}>
                <animate attributeName="cy" values={`${streamStartY + 10};${streamEndY}`} dur="0.42s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.8;1;0.9" dur="0.42s" repeatCount="indefinite" />
              </circle>

              <circle cx={svgOpeningX} cy={streamStartY + 25} r={2.2} fill={fluidColor}>
                <animate attributeName="cy" values={`${streamStartY + 20};${streamEndY + 2}`} dur="0.36s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.7;1;0.9" dur="0.36s" repeatCount="indefinite" />
              </circle>

              {/* Surface Impact Ripple Waves in receiving opening */}
              <g transform={`translate(${svgOpeningX}, ${streamEndY + 2})`}>
                {/* Ripple 1 */}
                <ellipse cx="0" cy="0" rx="12" ry="3.5" fill="none" stroke={fluidColor} strokeWidth="1.5" opacity="0.8">
                  <animate attributeName="rx" values="3;20" dur="0.8s" repeatCount="indefinite" />
                  <animate attributeName="ry" values="1;5" dur="0.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0" dur="0.8s" repeatCount="indefinite" />
                  <animate attributeName="stroke-width" values="2;0.5" dur="0.8s" repeatCount="indefinite" />
                </ellipse>

                {/* Ripple 2 */}
                <ellipse cx="0" cy="0" rx="7" ry="2" fill="none" stroke="rgba(255,255,255,0.9)" strokeWidth="1.2" opacity="0.6">
                  <animate attributeName="rx" values="2;14" dur="0.8s" begin="0.3s" repeatCount="indefinite" />
                  <animate attributeName="ry" values="1;3.5" dur="0.8s" begin="0.3s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.8;0" dur="0.8s" begin="0.3s" repeatCount="indefinite" />
                </ellipse>

                {/* Impact splash beads */}
                <circle cx="-4" cy="-2" r="1.4" fill={fluidColor}>
                  <animate attributeName="cy" values="0;-8;0" dur="0.55s" repeatCount="indefinite" />
                  <animate attributeName="cx" values="0;-8;-12" dur="0.55s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="1;0.8;0" dur="0.55s" repeatCount="indefinite" />
                </circle>
                <circle cx="4" cy="-2" r="1.4" fill={fluidColor}>
                  <animate attributeName="cy" values="0;-8;0" dur="0.5s" begin="0.15s" repeatCount="indefinite" />
                  <animate attributeName="cx" values="0;8;12" dur="0.5s" begin="0.15s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="1;0.8;0" dur="0.5s" begin="0.15s" repeatCount="indefinite" />
                </circle>
              </g>
            </svg>
          </div>
        );
      })()}

      {/* ── 2. TITRATION JET STREAM & DROPLET ACCELERATION ANIMATION (Titrant from Burette) ── */}
      {(animType === 'titrate' || (animType === 'color-change' && activeFlag === 'isTitrating')) && (
        <div
          style={{
            position: 'absolute',
            left: `${targetX}%`,
            top: `${targetY}%`,
            transform: 'translate(-50%, -100%)',
            width: 0,
            height: 0,
            overflow: 'visible',
          }}
        >
          {/* Tilted Source Reagent Dispenser if dragging a titrant container */}
          {SourceComponent && sourceApparatus && sourceApparatus.component !== 'Burette' && sourceApparatus.component !== 'BuretteStand' && (
            <div
              style={{
                position: 'absolute',
                left: -70 * benchScale,
                top: -120 * benchScale,
                transformOrigin: 'bottom right',
                animation: 'pourTilt 2.2s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.35))',
              }}
            >
              <div style={{ transform: `scale(${benchScale * 0.92})` }}>
                <SourceComponent
                  id={`titrating-${sourceApparatus.id}`}
                  liquidColor={fluidColor}
                  liquidLevel={0.75}
                  flags={state.flags}
                  variables={state.variables}
                  {...sourceProps}
                />
              </div>
            </div>
          )}

          {/* SVG Vertical Burette Jet Stream & Rapid Droplets & Meniscus Ripples */}
          <svg
            width={240 * benchScale}
            height={260 * benchScale}
            viewBox="0 0 240 260"
            style={{
              position: 'absolute',
              left: -120 * benchScale,
              top: -130 * benchScale,
              overflow: 'visible',
              animation: 'streamFade 2.2s ease-in-out forwards',
            }}
          >
            <defs>
              <linearGradient id="titrantStreamGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={fluidColor} stopOpacity="0.95" />
                <stop offset="60%" stopColor={fluidColor} stopOpacity="0.9" />
                <stop offset="100%" stopColor={fluidColor} stopOpacity="0.98" />
              </linearGradient>

              <filter id="titrantGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Vertical Laminar Titrant Jet Stream flowing from burette tip (y=40) down to liquid surface (y=190) */}
            <g filter="url(#titrantGlow)">
              <line
                x1="120"
                y1="35"
                x2="120"
                y2="190"
                stroke="url(#titrantStreamGrad)"
                strokeWidth={3.5}
                strokeLinecap="round"
              />
              <line
                x1="120"
                y1="35"
                x2="120"
                y2="190"
                stroke="rgba(255,255,255,0.7)"
                strokeWidth={1.2}
                strokeLinecap="round"
              />
            </g>

            {/* Rapid Discrete Accelerated Droplets */}
            <circle cx="120" cy="70" r={2.8} fill={fluidColor}>
              <animate attributeName="cy" values="35;190" dur="0.28s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;1;0.8" dur="0.28s" repeatCount="indefinite" />
            </circle>
            <circle cx="120" cy="115" r={2.5} fill={fluidColor}>
              <animate attributeName="cy" values="35;190" dur="0.32s" begin="0.12s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;1;0.8" dur="0.32s" begin="0.12s" repeatCount="indefinite" />
            </circle>
            <circle cx="120" cy="155" r={2.6} fill={fluidColor}>
              <animate attributeName="cy" values="35;190" dur="0.29s" begin="0.2s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.9;1;0.8" dur="0.29s" begin="0.2s" repeatCount="indefinite" />
            </circle>

            {/* Surface Impact Ripple Waves on receiving flask liquid */}
            <g transform="translate(120, 190)">
              {/* Ripple 1 */}
              <ellipse cx="0" cy="0" rx="16" ry="4.5" fill="none" stroke={fluidColor} strokeWidth="1.6" opacity="0.9">
                <animate attributeName="rx" values="3;28" dur="0.6s" repeatCount="indefinite" />
                <animate attributeName="ry" values="1;7" dur="0.6s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0" dur="0.6s" repeatCount="indefinite" />
                <animate attributeName="stroke-width" values="1.8;0.4" dur="0.6s" repeatCount="indefinite" />
              </ellipse>

              {/* Ripple 2 */}
              <ellipse cx="0" cy="0" rx="10" ry="3" fill="none" stroke="rgba(255,255,255,0.95)" strokeWidth="1.2" opacity="0.7">
                <animate attributeName="rx" values="2;20" dur="0.6s" begin="0.25s" repeatCount="indefinite" />
                <animate attributeName="ry" values="0.8;5" dur="0.6s" begin="0.25s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="0.6s" begin="0.25s" repeatCount="indefinite" />
              </ellipse>

              {/* Splash droplets */}
              <circle cx="-5" cy="-3" r="1.5" fill={fluidColor}>
                <animate attributeName="cy" values="0;-10;0" dur="0.45s" repeatCount="indefinite" />
                <animate attributeName="cx" values="0;-12;-14" dur="0.45s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0.7;0" dur="0.45s" repeatCount="indefinite" />
              </circle>
              <circle cx="5" cy="-3" r="1.5" fill={fluidColor}>
                <animate attributeName="cy" values="0;-11;0" dur="0.42s" begin="0.1s" repeatCount="indefinite" />
                <animate attributeName="cx" values="0;12;15" dur="0.42s" begin="0.1s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0.7;0" dur="0.42s" begin="0.1s" repeatCount="indefinite" />
              </circle>
            </g>
          </svg>
        </div>
      )}

      {/* ── 3. SUCTION / MENISCUS DRAWING ANIMATION (Viscometer / Pipette Bulb) ── */}
      {animType === 'suction' && (() => {
        const bulbScale = Math.min(benchScale * 0.68, 1.05);
        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              width: 0,
              height: 0,
              overflow: 'visible',
              zIndex: 30,
            }}
          >
            {/* Dedicated Laboratory Suction Bulb & Flexible Tubing Assembly */}
            <div
              style={{
                position: 'absolute',
                left: -55 * bulbScale,
                top: -104 * bulbScale,
                transformOrigin: `${55 * bulbScale}px ${104 * bulbScale}px`,
                animation: 'suctionPulse 2.0s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.28))',
                overflow: 'visible',
              }}
            >
              <svg
                width={170 * bulbScale}
                height={115 * bulbScale}
                viewBox="0 0 170 115"
                fill="none"
                style={{ overflow: 'visible' }}
              >
                <defs>
                  {/* Rubber bulb 3D shading */}
                  <radialGradient id="suctionRubberGrad" cx="36%" cy="28%" r="65%">
                    <stop offset="0%" stopColor="#fca5a5" />
                    <stop offset="25%" stopColor="#ef4444" />
                    <stop offset="60%" stopColor="#dc2626" />
                    <stop offset="90%" stopColor="#991b1b" />
                    <stop offset="100%" stopColor="#7f1d1d" />
                  </radialGradient>
                  {/* Silicone rubber tube gradient */}
                  <linearGradient id="suctionTubeGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgba(251, 146, 60, 0.95)" />
                    <stop offset="40%" stopColor="rgba(254, 215, 170, 0.9)" />
                    <stop offset="100%" stopColor="rgba(234, 88, 12, 0.95)" />
                  </linearGradient>
                </defs>

                {/* ── Top Pinch Valve (narrow cylindrical tip at very top) ── */}
                <rect x="51.5" y="6" width="7" height="10" rx="2.5" fill="#991b1b" stroke="#7f1d1d" strokeWidth="1" />
                <line x1="50.5" y1="11" x2="59.5" y2="11" stroke="#fca5a5" strokeWidth="1" />
                <line x1="50.5" y1="12" x2="59.5" y2="12" stroke="#500724" strokeWidth="1" />

                {/* ── Main Rubber Suction Bulb (large, recognizable pear/egg shape) ── */}
                <ellipse cx="55" cy="38" rx="24" ry="25" fill="url(#suctionRubberGrad)" stroke="#7f1d1d" strokeWidth="1.8" />
                {/* Surface specular highlight arc */}
                <path d="M 40 22 C 34 29 34 46 41 55" stroke="rgba(255,255,255,0.6)" strokeWidth="2.6" strokeLinecap="round" fill="none" />
                {/* Secondary highlight */}
                <path d="M 44 24 C 39 31 39 44 43 51" stroke="rgba(255,255,255,0.3)" strokeWidth="1.4" strokeLinecap="round" fill="none" />
                {/* Shadow depth arc */}
                <path d="M 68 28 C 74 36 74 48 67 56" stroke="rgba(0,0,0,0.22)" strokeWidth="1.8" strokeLinecap="round" fill="none" />

                {/* ── Lower Collar / Ferrule (metal connector between bulb and tube) ── */}
                <rect x="49" y="60" width="12" height="8" rx="2" fill="#7f1d1d" stroke="#500724" strokeWidth="1.2" />
                <line x1="48" y1="63" x2="62" y2="63" stroke="#991b1b" strokeWidth="1.2" />
                <line x1="48" y1="65.5" x2="62" y2="65.5" stroke="#fca5a5" strokeWidth="0.8" opacity="0.7" />

                {/* ── Flexible Silicone Rubber Suction Tube ── */}
                <path
                  d="M 55 67 L 55 98"
                  stroke="url(#suctionTubeGrad)"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                />
                {/* Tube specular center highlight */}
                <path
                  d="M 54.5 68 L 54.5 97"
                  stroke="rgba(255,255,255,0.65)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />

                {/* ── Upward suction flow dashes inside tube ── */}
                <line x1="55" y1="98" x2="55" y2="68" stroke="rgba(255,255,255,0.95)" strokeWidth="2.4" strokeDasharray="4 5">
                  <animate attributeName="stroke-dashoffset" values="18;0" dur="0.32s" repeatCount="indefinite" />
                </line>

                {/* ── Glass Adapter Sleeve (insertion into capillary limb mouth) ── */}
                <rect x="49" y="96" width="12" height="9" rx="2.5" fill="rgba(226, 232, 240, 0.92)" stroke="#475569" strokeWidth="1.3" />
                <line x1="47.5" y1="99" x2="62.5" y2="99" stroke="#64748b" strokeWidth="1.4" />
                <rect x="50" y="102" width="10" height="4" rx="1.5" fill="#334155" stroke="#1e293b" strokeWidth="1" />

                {/* ── Prominent Label near the Red Bulb ── */}
                <g transform="translate(86, 28)">
                  <line x1="-8" y1="10" x2="0" y2="10" stroke="#ef4444" strokeWidth="1.2" strokeDasharray="2 1.5" />
                  <rect x="0" y="0" width="76" height="20" rx="5" fill="rgba(255, 255, 255, 0.96)" stroke="#ef4444" strokeWidth="1.2" filter="drop-shadow(0 2px 6px rgba(0,0,0,0.12))" />
                  <circle cx="9" cy="10" r="3.5" fill="#ef4444" />
                  <text x="17" y="13.5" fontSize="8.5" fontWeight="800" fill="#dc2626" fontFamily="var(--font-sans)" letterSpacing="0.02em">Suction Bulb</text>
                </g>
              </svg>
            </div>
          </div>
        );
      })()}

      {/* ── 4. HEATING & BURNING SPLINTER APPROACH / POP ANIMATION ── */}
      {animType === 'heat' && sourceApparatusId === 'burning-splinter' && (
        <div
          style={{
            position: 'absolute',
            left: `${targetX}%`,
            top: `${targetY}%`,
            transform: 'translate(-50%, -100%)',
            width: 0,
            height: 0,
            overflow: 'visible',
          }}
        >
          {/* Burning splinter approaching and dipping to test tube mouth */}
          {SourceComponent && (
            <div
              style={{
                position: 'absolute',
                left: 16 * benchScale,
                top: -86 * benchScale,
                transformOrigin: '10% 18%',
                animation: 'splinterApproach 1.4s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                filter: 'drop-shadow(0 8px 12px rgba(0,0,0,0.28))',
              }}
            >
              <div style={{ transform: `scale(${benchScale * 0.85})`, transformOrigin: '0 0' }}>
                <SourceComponent
                  id={`splinter-${activeFlag}`}
                  isLit
                  width={24}
                  height={96}
                />
              </div>
            </div>
          )}

          {/* Brief POP! flame burst visual effect at the mouth of the tube */}
          <svg
            width={160 * benchScale}
            height={140 * benchScale}
            viewBox="0 0 160 140"
            style={{
              position: 'absolute',
              left: -80 * benchScale,
              top: -72 * benchScale,
              overflow: 'visible',
            }}
          >
            <g transform="translate(80, 68)" opacity="0">
              <animate
                attributeName="opacity"
                values="0;0;1;1;0"
                keyTimes="0;0.34;0.42;0.82;1"
                dur="1.4s"
                fill="freeze"
              />
              <polygon
                points="0,-24 7,-11 21,-15 13,-3 24,6 10,8 5,20 -4,11 -18,16 -11,4 -23,-4 -9,-9"
                fill="#fbbf24"
                stroke="#f59e0b"
                strokeWidth="1.5"
              >
                <animateTransform
                  attributeName="transform"
                  type="scale"
                  values="0.4;1.25;0.95"
                  begin="0.48s"
                  dur="0.55s"
                  fill="freeze"
                />
              </polygon>
              <polygon
                points="0,-15 5,-7 13,-9 8,-2 15,4 6,5 3,12 -2,7 -11,10 -7,2 -14,-2 -6,-5"
                fill="#ef4444"
              />
              <g transform="translate(20, -28)">
                <rect x="0" y="0" width="46" height="22" rx="6" fill="#ffffff" stroke="#ef4444" strokeWidth="1.5" />
                <text x="23" y="15" textAnchor="middle" fontSize="11" fontWeight="800" fill="#dc2626" fontFamily="var(--font-sans)">
                  POP!
                </text>
              </g>
            </g>
          </svg>
        </div>
      )}

      {animType === 'heat' && sourceApparatusId === 'bunsen-burner' && (
        <div
          style={{
            position: 'absolute',
            left: `${targetX}%`,
            top: `${targetY + 22}%`,
            transform: 'translate(-50%, -50%)',
            width: 0,
            height: 0,
            overflow: 'visible',
          }}
        >
          {/* Approaching lit Bunsen Burner warming the lower half of Tube D */}
          {SourceComponent && (
            <div
              style={{
                position: 'absolute',
                left: 14 * benchScale,
                top: -26 * benchScale,
                animation: 'burnerApproach 2.2s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                filter: 'drop-shadow(0 10px 16px rgba(234, 88, 12, 0.25))',
              }}
            >
              <div style={{ transform: `scale(${benchScale * 0.78})`, transformOrigin: '50% 0%' }}>
                <SourceComponent
                  id={`heating-burner-${activeFlag}`}
                  isLit
                  flags={{ ...state.flags, isLit: true, burnerLit: true }}
                  extraProps={{ isLit: true, burnerLit: true }}
                  width={75}
                  height={125}
                />
              </div>
            </div>
          )}

          {/* Warm amber glow & convection wisps around Tube D */}
          <svg
            width={110 * benchScale}
            height={140 * benchScale}
            viewBox="0 0 110 140"
            style={{
              position: 'absolute',
              left: -55 * benchScale,
              top: -95 * benchScale,
              overflow: 'visible',
            }}
          >
            <ellipse cx="55" cy="96" rx="22" ry="12" fill="rgba(251, 146, 60, 0.35)">
              <animate attributeName="opacity" values="0;0.85;0.55;0" keyTimes="0;0.35;0.78;1" dur="2.2s" fill="freeze" />
            </ellipse>
            <path d="M 42 75 Q 32 45 47 22 Q 55 8 44 -4" stroke="rgba(255,255,255,0.65)" strokeWidth="2.4" strokeDasharray="4 4" fill="none">
              <animate attributeName="stroke-dashoffset" values="16;0" dur="0.9s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.15;0.85;0" dur="1.2s" repeatCount="indefinite" />
            </path>
            <path d="M 66 75 Q 76 45 62 22 Q 54 8 66 -4" stroke="rgba(255,255,255,0.65)" strokeWidth="2.4" strokeDasharray="4 4" fill="none">
              <animate attributeName="stroke-dashoffset" values="16;0" dur="0.8s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.2;0.85;0" dur="1.1s" repeatCount="indefinite" />
            </path>
          </svg>
        </div>
      )}

      {animType === 'heat' && sourceApparatusId !== 'burning-splinter' && sourceApparatusId !== 'bunsen-burner' && (
        <div
          style={{
            position: 'absolute',
            left: `${targetX}%`,
            top: `${targetY - 15}%`,
            transform: 'translate(-50%, -100%)',
            width: 100 * benchScale,
            height: 120 * benchScale,
            pointerEvents: 'none',
          }}
        >
          <svg width="100%" height="100%" viewBox="0 0 100 120">
            {/* Steam plume 1 */}
            <path d="M 40 110 Q 30 70 45 40 Q 55 20 42 0" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5" strokeDasharray="4 4" fill="none">
              <animate attributeName="stroke-dashoffset" values="16;0" dur="1s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.2;0.8;0" dur="1.4s" repeatCount="indefinite" />
            </path>
            {/* Steam plume 2 */}
            <path d="M 60 110 Q 72 70 58 40 Q 48 20 62 0" stroke="rgba(255,255,255,0.6)" strokeWidth="2.5" strokeDasharray="4 4" fill="none">
              <animate attributeName="stroke-dashoffset" values="16;0" dur="0.9s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.3;0.9;0" dur="1.2s" repeatCount="indefinite" />
            </path>
          </svg>
        </div>
      )}

      {/* ── 4B. SOLID REAGENT ADDITION (Zinc Granules / Solid Powder Settling into Tube) ── */}
      {animType === 'settle' && (() => {
        const solidVariant =
          (sourceProps.solidVariant as 'granules' | 'powder' | undefined) ??
          (sourceApparatusId?.includes('zinc') ? 'granules' : 'powder');
        const isGranules = solidVariant === 'granules';
        const mouthPixelX = 23;
        const mouthPixelY = 18.4;
        const svgOpeningX = vesselAnchor ? 120 + vesselAnchor.mouthOffX : 120;
        const svgOpeningY = vesselAnchor ? 130 + vesselAnchor.mouthOffY : 130;
        const startX = vesselAnchor ? svgOpeningX - 14 : 110;
        const startY = vesselAnchor ? svgOpeningY - 24 : 86;
        const dropTargetY = vesselAnchor ? 130 + vesselAnchor.bottomOffY - 8 : 176;
        const dropDeltaY = Math.max(40, dropTargetY - startY);
        const rippleY = vesselAnchor ? svgOpeningY + Math.round(vesselAnchor.dropDepth * 0.7) : 152;
        const jarLeft = ((startX - 120) - mouthPixelX) * benchScale;
        const jarTop = ((startY - 130) - mouthPixelY) * benchScale;
        const settlePourSec = (Math.min(animDurationMs, 1150) / 1000).toFixed(2);

        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: 'translate(-50%, -100%)',
              width: 0,
              height: 0,
              overflow: 'visible',
            }}
          >
            {SourceComponent && (
              <div
                style={{
                  position: 'absolute',
                  left: jarLeft,
                  top: jarTop,
                  transformOrigin: `${mouthPixelX * benchScale}px ${mouthPixelY * benchScale}px`,
                  animation: `${vesselAnchor ? 'pourTiltVessel' : 'pourTilt'} ${settlePourSec}s cubic-bezier(0.25, 1, 0.5, 1) forwards`,
                  filter: 'drop-shadow(0 12px 16px rgba(0,0,0,0.3))',
                }}
              >
                <div style={{ transform: `scale(${benchScale * 0.9})`, transformOrigin: '0 0' }}>
                  <SourceComponent
                    id={`solid-pour-${sourceApparatusId ?? 'solid'}`}
                    label={(sourceProps.label as string | undefined) ?? sourceApparatus?.label}
                    solidVariant={solidVariant}
                    {...sourceProps}
                    clampSupport={sourceApparatus?.component === 'TestTube' ? false : sourceProps.clampSupport}
                  />
                </div>
              </div>
            )}

            <svg
              width={240 * benchScale}
              height={260 * benchScale}
              viewBox="0 0 240 260"
              style={{
                position: 'absolute',
                left: -120 * benchScale,
                top: -130 * benchScale,
                overflow: 'visible',
              }}
            >
              {isGranules ? (
                <g>
                  {[
                    { cx: svgOpeningX - 3, begin: '0.15s', dur: '0.68s', fill: (sourceProps.solidColor as string | undefined) ?? '#94a3b8' },
                    { cx: svgOpeningX + 1, begin: '0.3s', dur: '0.66s', fill: (sourceProps.solidColor as string | undefined) ?? '#cbd5e1' },
                    { cx: svgOpeningX - 1, begin: '0.45s', dur: '0.65s', fill: (sourceProps.solidColor as string | undefined) ?? '#64748b' },
                    { cx: svgOpeningX + 2, begin: '0.6s', dur: '0.62s', fill: (sourceProps.solidColor as string | undefined) ?? '#94a3b8' },
                  ].map((g, idx) => (
                    <polygon
                      key={idx}
                      points={`${g.cx - 3},${startY} ${g.cx + 1},${startY - 3} ${g.cx + 4},${startY + 1} ${g.cx + 1},${startY + 5} ${g.cx - 3},${startY + 4}`}
                      fill={g.fill}
                      stroke="#1e293b"
                      strokeWidth="0.9"
                    >
                      <animateTransform
                        attributeName="transform"
                        type="translate"
                        values={`0,0; ${(svgOpeningX - startX) * 0.45},${dropDeltaY}`}
                        begin={g.begin}
                        dur={g.dur}
                        fill="freeze"
                      />
                      <animate
                        attributeName="opacity"
                        values="0;1;1;0.4"
                        keyTimes="0;0.15;0.85;1"
                        begin={g.begin}
                        dur={g.dur}
                        fill="freeze"
                      />
                    </polygon>
                  ))}
                </g>
              ) : (
                <g>
                  {(() => {
                    const powderColor =
                      (sourceProps.solidColor as string | undefined) ??
                      (sourceApparatusId === 'iron-bottle'
                        ? '#334155'
                        : sourceApparatusId === 'sulphur-bottle'
                          ? '#facc15'
                          : sourceApparatusId === 'boiling-tube'
                            ? '#18181b'
                            : sourceApparatusId === 'spatula' && config.id === 'mixture-compound-iron-sulphur'
                              ? (state.flags?.spatulaHasFeSSample || activeFlag === 'isTransferringFeSSample' ? '#18181b' : '#ca8a04')
                              : '#f8fafc');
                    const powderStroke =
                      powderColor === '#f8fafc' ? '#cbd5e1' : 'rgba(15, 23, 42, 0.45)';
                    return [
                      { cx: svgOpeningX - 2, begin: '0.12s', r: 2.2 },
                      { cx: svgOpeningX + 1, begin: '0.22s', r: 2.5 },
                      { cx: svgOpeningX - 4, begin: '0.32s', r: 1.9 },
                      { cx: svgOpeningX + 2, begin: '0.42s', r: 2.3 },
                      { cx: svgOpeningX - 1, begin: '0.52s', r: 2.1 },
                      { cx: svgOpeningX, begin: '0.62s', r: 2.4 },
                    ].map((p, idx) => (
                      <circle key={idx} cx={p.cx} cy={startY} r={p.r} fill={powderColor} stroke={powderStroke} strokeWidth="0.6">
                        <animate attributeName="cy" values={`${startY};${dropTargetY}`} begin={p.begin} dur="0.58s" fill="freeze" />
                        <animate attributeName="opacity" values="0;0.98;0.95;0.2" keyTimes="0;0.15;0.85;1" begin={p.begin} dur="0.58s" fill="freeze" />
                      </circle>
                    ));
                  })()}
                </g>
              )}

              {/* Meniscus ripple where solid enters vessel opening */}
              <ellipse cx={svgOpeningX} cy={rippleY} rx="4" ry="1.5" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2">
                <animate attributeName="rx" values="4;15;18" begin="0.45s" dur="0.65s" fill="freeze" />
                <animate attributeName="opacity" values="0;0.9;0" begin="0.45s" dur="0.65s" fill="freeze" />
              </ellipse>
            </svg>
          </div>
        );
      })()}

      {/* ── 5. GLASS STIRRING ROD DYNAMIC STIRRING ANIMATION ── */}
      {animType === 'stir' && (() => {
        const rodScale = benchScale * 0.95;
        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: 'translate(-50%, -65%)',
              width: 0,
              height: 0,
              overflow: 'visible',
              zIndex: 35,
              pointerEvents: 'none',
            }}
          >
            {/* Swirling Glass Stirring Rod */}
            <div
              style={{
                position: 'absolute',
                left: -18 * rodScale,
                top: -125 * rodScale,
                transformOrigin: '50% 120px',
                animation: 'stirDipOrbit 2.4s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.25))',
              }}
            >
              <svg width={36 * rodScale} height={140 * rodScale} viewBox="0 0 36 140" fill="none" style={{ overflow: 'visible' }}>
                <defs>
                  <linearGradient id="glassRodGleam" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.7)" />
                    <stop offset="30%" stopColor="rgba(224,242,254,0.3)" />
                    <stop offset="70%" stopColor="rgba(148,163,184,0.3)" />
                    <stop offset="100%" stopColor="rgba(255,255,255,0.8)" />
                  </linearGradient>
                </defs>
                {/* Slanted Glass Stirring Rod Body */}
                <rect
                  x="15"
                  y="6"
                  width="6"
                  height="124"
                  rx="3"
                  fill="url(#glassRodGleam)"
                  stroke="#94a3b8"
                  strokeWidth="1.2"
                />
                {/* Internal reflection core line */}
                <line x1="17" y1="10" x2="17" y2="126" stroke="rgba(255,255,255,0.9)" strokeWidth="1" strokeLinecap="round" />
                {/* Rounded glass tips */}
                <circle cx="18" cy="8" r="2.8" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.8" />
                <circle cx="18" cy="128" r="3.2" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
              </svg>
            </div>

            {/* Dynamic Swirl Vortex Ring & Ripples at liquid surface */}
            <svg
              width={160 * benchScale}
              height={100 * benchScale}
              viewBox="0 0 160 100"
              style={{
                position: 'absolute',
                left: -80 * benchScale,
                top: -15 * benchScale,
                overflow: 'visible',
              }}
            >
              {/* Elliptical liquid vortex lines */}
              <ellipse cx="80" cy="50" rx="22" ry="7" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5">
                <animateTransform attributeName="transform" type="rotate" from="0 80 50" to="360 80 50" dur="0.55s" repeatCount="indefinite" />
              </ellipse>
              <ellipse cx="80" cy="50" rx="14" ry="4.5" fill="none" stroke={fluidColor} strokeWidth="1.4" opacity="0.85">
                <animateTransform attributeName="transform" type="rotate" from="360 80 50" to="0 80 50" dur="0.45s" repeatCount="indefinite" />
              </ellipse>
              {/* Expanding swirl ripples */}
              <ellipse cx="80" cy="50" rx="6" ry="2" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2">
                <animate attributeName="rx" values="6;28" dur="0.8s" repeatCount="indefinite" />
                <animate attributeName="ry" values="2;9" dur="0.8s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.9;0" dur="0.8s" repeatCount="indefinite" />
              </ellipse>
            </svg>
          </div>
        );
      })()}

      {/* ── 6. GLASS ROD SAMPLE COLLECTION (Dip into Tube Mouth + Pick Up Droplet) ── */}
      {animType === 'collect' && (() => {
        const rodScale = benchScale * 0.95;
        const letterMatch = activeFlag.match(/isCollecting([A-F])$/)?.[1]
          ?? targetZoneId?.match(/-(a|b|c|d|e|f)(?:-|$)/)?.[1]?.toUpperCase()
          ?? 'A';
        const tubeId = config.id === 'properties-acetic-acid'
          ? 'tube-acetic'
          : `tube-${letterMatch.toLowerCase()}`;
        const sampleColor = (state.apparatusProps[tubeId]?.liquidColor as string | undefined)
          || 'rgba(56, 189, 248, 0.85)';
        const dipY = targetZoneId?.includes('stand-slot') ? targetY - 9 : targetY - 2;

        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${dipY}%`,
              transform: 'translate(-50%, -50%)',
              width: 0,
              height: 0,
              overflow: 'visible',
              zIndex: 36,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -18 * rodScale,
                top: -128 * rodScale,
                transformOrigin: '50% 120px',
                animation: 'rodCollectDip 0.95s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.25))',
              }}
            >
              <svg width={36 * rodScale} height={144 * rodScale} viewBox="0 0 36 144" fill="none" style={{ overflow: 'visible' }}>
                <rect x="15" y="6" width="6" height="124" rx="3" fill="rgba(224,242,254,0.45)" stroke="#94a3b8" strokeWidth="1.2" />
                <line x1="17" y1="10" x2="17" y2="126" stroke="rgba(255,255,255,0.9)" strokeWidth="1" strokeLinecap="round" />
                <circle cx="18" cy="8" r="2.8" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.8" />
                <circle cx="18" cy="128" r="3.2" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
                {/* Clinging sample droplet on glass rod tip */}
                <ellipse cx="18" cy="133" rx="3.4" ry="4.4" fill={sampleColor} stroke="rgba(255,255,255,0.7)" strokeWidth="0.7">
                  <animate attributeName="opacity" values="0;0;0.95;1" keyTimes="0;0.42;0.6;1" dur="0.95s" fill="freeze" />
                  <animate attributeName="ry" values="1;1;4.4;4.2" keyTimes="0;0.42;0.65;1" dur="0.95s" fill="freeze" />
                </ellipse>
              </svg>
            </div>

            {/* Subtle liquid meniscus ripple at tube surface */}
            <svg
              width={80 * benchScale}
              height={40 * benchScale}
              viewBox="0 0 80 40"
              style={{
                position: 'absolute',
                left: -40 * benchScale,
                top: 10 * benchScale,
                overflow: 'visible',
              }}
            >
              <ellipse cx="40" cy="20" rx="5" ry="2" fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2">
                <animate attributeName="rx" values="3;14;18" keyTimes="0;0.5;1" dur="0.95s" fill="freeze" />
                <animate attributeName="opacity" values="0;0.9;0" keyTimes="0;0.45;1" dur="0.95s" fill="freeze" />
              </ellipse>
            </svg>
          </div>
        );
      })()}

      {/* ── 7. GLASS ROD DROP TRANSFER & pH STRIP COLOR DEVELOPMENT (pH Common Samples only) ── */}
      {config.id === 'ph-common-samples' && animType === 'color-change' && activeFlag !== 'isTitrating' && (() => {
        const rodScale = benchScale * 0.92;
        const letter = activeFlag.match(/isTesting([A-F])$/)?.[1] ?? 'A';
        const stripIndex = Math.max(0, Math.min(5, letter.charCodeAt(0) - 65));
        const stripColors = ['#dc2626', '#ea580c', '#f97316', '#22c55e', '#06b6d4', '#7c3aed'];
        const developedColor = stripColors[stripIndex] ?? '#22c55e';
        const sampleColor = (state.apparatusProps[`tube-${letter.toLowerCase()}`]?.liquidColor as string | undefined)
          || 'rgba(56, 189, 248, 0.85)';

        // Align directly over Strip A–F inside WhiteTile using configured tile dimensions
        const tileApp = config.apparatus.find((a) => a.id === 'white-tile');
        const tileWidth = (tileApp?.initialProps?.width as number | undefined) ?? 280;
        const tileHeight = (tileApp?.initialProps?.height as number | undefined) ?? 130;
        const stripSvgCenterX = 39 + stripIndex * 44;
        const offsetX = (stripSvgCenterX - 150) * (tileWidth / 300) * benchScale;
        const offsetY = (68 - 70) * (tileHeight / 140) * benchScale;

        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: `translate(${offsetX}px, ${offsetY}px)`,
              width: 0,
              height: 0,
              overflow: 'visible',
              zIndex: 36,
              pointerEvents: 'none',
            }}
          >
            {/* Slanted Glass Rod releasing a drop onto Strip X */}
            <div
              style={{
                position: 'absolute',
                left: -18 * rodScale,
                top: -135 * rodScale,
                transformOrigin: '50% 125px',
                animation: 'rodTransferDrop 1.1s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.25))',
              }}
            >
              <svg width={36 * rodScale} height={140 * rodScale} viewBox="0 0 36 140" fill="none" style={{ overflow: 'visible' }}>
                <rect x="15" y="6" width="6" height="122" rx="3" fill="rgba(224,242,254,0.45)" stroke="#94a3b8" strokeWidth="1.2" />
                <line x1="17" y1="10" x2="17" y2="124" stroke="rgba(255,255,255,0.9)" strokeWidth="1" strokeLinecap="round" />
                <circle cx="18" cy="8" r="2.8" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.8" />
                <circle cx="18" cy="128" r="3.2" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
              </svg>
            </div>

            {/* Falling sample droplet + wetting color bloom on strip */}
            <svg
              width={90 * benchScale}
              height={110 * benchScale}
              viewBox="0 0 90 110"
              style={{
                position: 'absolute',
                left: -45 * benchScale,
                top: -75 * benchScale,
                overflow: 'visible',
              }}
            >
              {/* Falling drop from rod tip (y=36) to strip surface (y=75) */}
              <ellipse cx="45" cy="38" rx="3.2" ry="4.5" fill={sampleColor} stroke="rgba(255,255,255,0.8)" strokeWidth="0.6">
                <animate attributeName="cy" values="38;38;75" keyTimes="0;0.2;0.58" dur="1.1s" fill="freeze" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.56;0.6" dur="1.1s" fill="freeze" />
              </ellipse>

              {/* Wetting splash & instant indicator color bloom on strip */}
              <circle cx="45" cy="75" r="2" fill={developedColor} opacity="0">
                <animate attributeName="r" values="2;12;16" keyTimes="0.56;0.82;1" dur="1.1s" fill="freeze" />
                <animate attributeName="opacity" values="0;0;0.75;0" keyTimes="0;0.55;0.65;1" dur="1.1s" fill="freeze" />
              </circle>
              <circle cx="45" cy="75" r="2" fill="none" stroke={developedColor} strokeWidth="1.6" opacity="0">
                <animate attributeName="r" values="2;15;21" keyTimes="0.56;0.85;1" dur="1.1s" fill="freeze" />
                <animate attributeName="opacity" values="0;0;0.95;0" keyTimes="0;0.55;0.65;1" dur="1.1s" fill="freeze" />
              </circle>
            </svg>
          </div>
        );
      })()}

      {/* ── 7B. TYPES OF REACTIONS: THERMAL DECOMPOSITION & DISPLACEMENT TRANSITIONS ── */}
      {config.id === 'types-of-reactions' && animType === 'color-change' && activeFlag !== 'isTitrating' && (
        <div
          style={{
            position: 'absolute',
            left: `${targetX}%`,
            top: `${targetY}%`,
            transform: 'translate(-50%, -100%)',
            width: 0,
            height: 0,
            overflow: 'visible',
            zIndex: 34,
            pointerEvents: 'none',
          }}
        >
          {(activeFlag === 'isDehydratingFeSO4' || activeFlag === 'isDecomposingFeSO4') && (() => {
            const mouthX = 120 + (vesselAnchor?.mouthOffX ?? -10);
            const mouthY = 130 + (vesselAnchor?.mouthOffY ?? -89);
            const tubeBaseX = mouthX + 14;
            const tubeBaseY = 130 + (vesselAnchor?.bottomOffY ?? 45) - 18;
            return (
              <svg
                width={240 * benchScale}
                height={260 * benchScale}
                viewBox="0 0 240 260"
                style={{
                  position: 'absolute',
                  left: -120 * benchScale,
                  top: -130 * benchScale,
                  overflow: 'visible',
                }}
              >
                {/* Heat convection shimmer around boiling tube bottom */}
                <ellipse cx={tubeBaseX} cy={tubeBaseY} rx="22" ry="11" fill={activeFlag === 'isDecomposingFeSO4' ? 'rgba(239, 68, 68, 0.35)' : 'rgba(251, 146, 60, 0.28)'}>
                  <animate attributeName="opacity" values="0.25;0.85;0.35" dur="0.9s" repeatCount="indefinite" />
                </ellipse>
                {/* Water vapour (dehydration) or SO₂/SO₃ gas wisps (decomposition) exiting tube mouth */}
                <path
                  d={`M ${mouthX - 4} ${mouthY} Q ${mouthX - 14} ${mouthY - 20} ${mouthX} ${mouthY - 38}`}
                  stroke={activeFlag === 'isDecomposingFeSO4' ? 'rgba(226, 232, 240, 0.9)' : 'rgba(255, 255, 255, 0.8)'}
                  strokeWidth="2.4"
                  strokeDasharray="4 4"
                  fill="none"
                >
                  <animate attributeName="stroke-dashoffset" values="16;0" dur="0.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.2;0.9;0" dur="1.1s" repeatCount="indefinite" />
                </path>
                <path
                  d={`M ${mouthX + 6} ${mouthY - 2} Q ${mouthX + 16} ${mouthY - 22} ${mouthX + 2} ${mouthY - 42}`}
                  stroke={activeFlag === 'isDecomposingFeSO4' ? 'rgba(203, 213, 225, 0.85)' : 'rgba(224, 242, 254, 0.8)'}
                  strokeWidth="2.2"
                  strokeDasharray="4 4"
                  fill="none"
                >
                  <animate attributeName="stroke-dashoffset" values="16;0" dur="0.95s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.25;0.85;0" dur="1.2s" repeatCount="indefinite" />
                </path>
                <g transform={`translate(${mouthX + 18}, ${mouthY - 26})`}>
                  <rect x="0" y="0" width="112" height="22" rx="6" fill={activeFlag === 'isDecomposingFeSO4' ? '#fef2f2' : '#f0f9ff'} stroke={activeFlag === 'isDecomposingFeSO4' ? '#dc2626' : '#0284c7'} strokeWidth="1.1" />
                  <text x="56" y="14.5" textAnchor="middle" fontSize="9" fontWeight="800" fill={activeFlag === 'isDecomposingFeSO4' ? '#991b1b' : '#0369a1'} fontFamily="var(--font-sans)">
                    {activeFlag === 'isDecomposingFeSO4' ? 'SO₂ + SO₃ Gas ↑' : 'H₂O Vapour Condensing'}
                  </text>
                </g>
              </svg>
            );
          })()}
        </div>
      )}

      {/* ── 7D. PROPERTIES OF ACETIC ACID: SAFE WAFTING & BLUE LITMUS DROP TRANSFER ── */}
      {config.id === 'properties-acetic-acid' && animType === 'mix' && activeFlag === 'isWaftingOdour' && (
        <div
          style={{
            position: 'absolute',
            left: `${targetX}%`,
            top: `${targetY}%`,
            transform: 'translate(-50%, -100%)',
            width: 0,
            height: 0,
            overflow: 'visible',
            zIndex: 36,
            pointerEvents: 'none',
          }}
        >
          <svg
            width={220 * benchScale}
            height={180 * benchScale}
            viewBox="0 0 220 180"
            style={{
              position: 'absolute',
              left: -110 * benchScale,
              top: -120 * benchScale,
              overflow: 'visible',
            }}
          >
            {/* Rising volatile acetic acid vapour wisps from Tube 1 mouth (x=110, y=118) */}
            <path d="M 105 116 Q 98 92 108 72 T 118 42" stroke="rgba(16, 185, 129, 0.75)" strokeWidth="2.4" strokeDasharray="5 4" fill="none">
              <animate attributeName="stroke-dashoffset" values="18;0" dur="0.9s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.2;0.9;0.2" dur="1.3s" repeatCount="indefinite" />
            </path>
            <path d="M 114 116 Q 122 90 112 68 T 126 38" stroke="rgba(148, 163, 184, 0.85)" strokeWidth="2.2" strokeDasharray="4 4" fill="none">
              <animate attributeName="stroke-dashoffset" values="18;0" dur="1.05s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.25;0.85;0.2" dur="1.4s" repeatCount="indefinite" />
            </path>
            {/* Safe hand-wafting motion sweeping vapours sideways toward observer */}
            <g>
              <animateTransform
                attributeName="transform"
                type="translate"
                values="-6,0; 18,-6; -4,2; 18,-6; -6,0"
                dur="1.4s"
                repeatCount="indefinite"
              />
              <text x="86" y="72" fontSize="22" style={{ userSelect: 'none' }}>👋</text>
            </g>
            {/* Nose / safe smell indicator on the right (never directly over mouth) */}
            <g transform="translate(132, 32)">
              <rect x="0" y="0" width="96" height="32" rx="8" fill="#ecfdf5" stroke="#10b981" strokeWidth="1.4" />
              <text x="14" y="20" fontSize="14">👃</text>
              <text x="32" y="14" fontSize="8.5" fontWeight="800" fill="#065f46" fontFamily="var(--font-sans)">
                Vinegar Odour
              </text>
              <text x="32" y="25" fontSize="7.5" fontWeight="600" fill="#047857" fontFamily="var(--font-sans)">
                Pungent &amp; sharp
              </text>
            </g>
          </svg>
        </div>
      )}

      {config.id === 'properties-acetic-acid' && animType === 'color-change' && activeFlag === 'isTurningLitmusRed' && (() => {
        const rodScale = benchScale * 0.92;
        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: 'translate(0px, 0px)',
              width: 0,
              height: 0,
              overflow: 'visible',
              zIndex: 36,
              pointerEvents: 'none',
            }}
          >
            {/* Slanted Glass Rod transferring acetic acid droplet onto Blue Litmus Strip */}
            <div
              style={{
                position: 'absolute',
                left: -18 * rodScale,
                top: -130 * rodScale,
                transformOrigin: '50% 120px',
                animation: 'rodTransferDrop 1.6s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.25))',
              }}
            >
              <svg width={36 * rodScale} height={140 * rodScale} viewBox="0 0 36 140" fill="none" style={{ overflow: 'visible' }}>
                <rect x="15" y="6" width="6" height="122" rx="3" fill="rgba(224,242,254,0.55)" stroke="#94a3b8" strokeWidth="1.2" />
                <line x1="17" y1="10" x2="17" y2="124" stroke="rgba(255,255,255,0.9)" strokeWidth="1" strokeLinecap="round" />
                <circle cx="18" cy="8" r="2.8" fill="#e2e8f0" stroke="#cbd5e1" strokeWidth="0.8" />
                <circle cx="18" cy="128" r="3.2" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1" />
              </svg>
            </div>

            <svg
              width={90 * benchScale}
              height={110 * benchScale}
              viewBox="0 0 90 110"
              style={{
                position: 'absolute',
                left: -45 * benchScale,
                top: -75 * benchScale,
                overflow: 'visible',
              }}
            >
              {/* Falling acetic acid droplet from rod tip to litmus strip */}
              <ellipse cx="45" cy="38" rx="3.2" ry="4.5" fill="rgba(224, 242, 254, 0.92)" stroke="#38bdf8" strokeWidth="0.7">
                <animate attributeName="cy" values="38;38;75" keyTimes="0;0.18;0.52" dur="1.6s" fill="freeze" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.50;0.55" dur="1.6s" fill="freeze" />
              </ellipse>
              {/* Red colour bloom spreading across blue litmus strip */}
              <circle cx="45" cy="75" r="2" fill="#dc2626" opacity="0">
                <animate attributeName="r" values="2;14;19" keyTimes="0.5;0.82;1" dur="1.6s" fill="freeze" />
                <animate attributeName="opacity" values="0;0;0.85;0.15" keyTimes="0;0.48;0.65;1" dur="1.6s" fill="freeze" />
              </circle>
              <circle cx="45" cy="75" r="2" fill="none" stroke="#dc2626" strokeWidth="1.6" opacity="0">
                <animate attributeName="r" values="2;18;24" keyTimes="0.5;0.85;1" dur="1.6s" fill="freeze" />
                <animate attributeName="opacity" values="0;0;0.95;0" keyTimes="0;0.48;0.65;1" dur="1.6s" fill="freeze" />
              </circle>
            </svg>
          </div>
        );
      })()}

      {/* ── 7C. REACTIVITY OF METALS: SANDPAPER CLEANING & METAL IMMERSION / DISPLACEMENT ANIMATIONS ── */}
      {config.id === 'reactivity-of-metals' && animType === 'mix' && (() => {
        const SandpaperComp = getApparatusComponent('Sandpaper');
        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: 'translate(-50%, -40%)',
              width: 0,
              height: 0,
              overflow: 'visible',
              zIndex: 36,
              pointerEvents: 'none',
            }}
          >
            {SandpaperComp && (
              <div
                style={{
                  position: 'absolute',
                  left: -36 * benchScale,
                  top: -28 * benchScale,
                  animation: 'sandpaperScrub 1.4s ease-in-out forwards',
                  filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.28))',
                }}
              >
                <SandpaperComp id="anim-sandpaper" width={74 * benchScale} height={56 * benchScale} label="" />
              </div>
            )}
            <svg
              width={130 * benchScale}
              height={46 * benchScale}
              viewBox="0 0 130 46"
              style={{
                position: 'absolute',
                left: -65 * benchScale,
                top: -46 * benchScale,
                overflow: 'visible',
              }}
            >
              {/* Metallic polish gleams (no bubbles) */}
              <path d="M 42 32 L 44 26 L 46 32 L 51 34 L 46 36 L 44 42 L 42 36 L 37 34 Z" fill="#fef08a">
                <animate attributeName="opacity" values="0;1;0.3;1;0" dur="1.4s" fill="freeze" />
              </path>
              <path d="M 84 30 L 86 25 L 88 30 L 92 32 L 88 34 L 86 39 L 84 34 L 80 32 Z" fill="#ffffff">
                <animate attributeName="opacity" values="0;0.9;0.2;1;0" dur="1.4s" begin="0.2s" fill="freeze" />
              </path>
              <g transform="translate(8, 2)">
                <rect x="0" y="0" width="114" height="19" rx="6" fill="#fffbeb" stroke="#d97706" strokeWidth="1" />
                <text x="57" y="12.5" textAnchor="middle" fontSize="8.2" fontWeight="800" fill="#92400e" fontFamily="var(--font-sans)">
                  Polishing Oxide Film (Al₂O₃)...
                </text>
              </g>
            </svg>
          </div>
        );
      })()}

      {config.id === 'reactivity-of-metals' && animType === 'color-change' && (() => {
        const metalKind: 'al' | 'zn' | 'fe' | 'cu' =
          sourceApparatusId?.includes('zn') ? 'zn' :
          sourceApparatusId?.includes('fe') ? 'fe' :
          sourceApparatusId?.includes('cu') ? 'cu' : 'al';
        const tubeKey = targetZoneId?.replace('tube-', '').replace('-mouth', '') ?? 'a';

        const metaMap: Record<string, { displaced: boolean; label: string; colorEnd: string }> = {
          'al:a': { displaced: true, label: 'Al + ZnSO₄ (Idealized: Zn deposit)', colorEnd: 'rgba(226, 232, 240, 0.72)' },
          'al:b': { displaced: true, label: '2Al + 3FeSO₄ → Al₂(SO₄)₃ + 3Fe', colorEnd: 'rgba(226, 232, 240, 0.65)' },
          'al:c': { displaced: true, label: '2Al + 3CuSO₄ → Al₂(SO₄)₃ + 3Cu', colorEnd: 'rgba(226, 232, 240, 0.65)' },
          'zn:b': { displaced: true, label: 'Zn + FeSO₄ → ZnSO₄ + Fe', colorEnd: 'rgba(226, 232, 240, 0.65)' },
          'zn:c': { displaced: true, label: 'Zn + CuSO₄ → ZnSO₄ + Cu', colorEnd: 'rgba(226, 232, 240, 0.65)' },
          'fe:c': { displaced: true, label: 'Fe + CuSO₄ → FeSO₄ + Cu', colorEnd: 'rgba(134, 239, 172, 0.78)' },
        };
        const info = metaMap[`${metalKind}:${tubeKey}`] ?? {
          displaced: false,
          label: 'No Displacement Reaction',
          colorEnd: 'transparent',
        };
        const StripComp = getApparatusComponent('MetalStrip');
        const durationSec = (animDurationMs / 1000).toFixed(2);

        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: 'translate(-50%, -20%)',
              width: 0,
              height: 0,
              overflow: 'visible',
              zIndex: 35,
              pointerEvents: 'none',
            }}
          >
            {StripComp && (
              <div
                style={{
                  position: 'absolute',
                  left: -17 * benchScale,
                  top: -26 * benchScale,
                  animation: `metalImmerseDip ${durationSec}s cubic-bezier(0.25, 1, 0.5, 1) forwards`,
                  filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.22))',
                }}
              >
                <StripComp
                  id={`immersing-${metalKind}-${tubeKey}`}
                  metal={metalKind}
                  oxidized={false}
                  flags={state.flags}
                  width={34 * benchScale}
                  height={66 * benchScale}
                  label=""
                />
              </div>
            )}
            <svg
              width={168 * benchScale}
              height={46 * benchScale}
              viewBox="0 0 168 46"
              style={{
                position: 'absolute',
                left: -84 * benchScale,
                top: -54 * benchScale,
                overflow: 'visible',
              }}
            >
              {info.displaced && (
                <ellipse cx="84" cy="42" rx="14" ry="5" fill={info.colorEnd} stroke="#f59e0b" strokeWidth="1" opacity="0">
                  <animate attributeName="opacity" values="0;0.7;0.15" dur={`${durationSec}s`} fill="freeze" />
                </ellipse>
              )}
              <g transform="translate(4, 2)">
                <rect
                  x="0"
                  y="0"
                  width="160"
                  height="20"
                  rx="6"
                  fill={info.displaced ? '#ecfdf5' : '#f8fafc'}
                  stroke={info.displaced ? '#059669' : '#64748b'}
                  strokeWidth="1.1"
                />
                <text
                  x="80"
                  y="13"
                  textAnchor="middle"
                  fontSize="7.6"
                  fontWeight="800"
                  fill={info.displaced ? '#065f46' : '#334155'}
                  fontFamily="var(--font-sans)"
                >
                  {info.label}
                </text>
              </g>
            </svg>
          </div>
        );
      })()}

      {/* ── 8. RINSE ANIMATIONS (COORDINATED 4-TUBE RINSE FOR REACTIVITY OF METALS, GLASS ROD OTHERWISE) ── */}
      {animType === 'rinse' && config.id === 'reactivity-of-metals' && (() => {
        const WashComp = getApparatusComponent('WashBottle');
        const rinseSec = (animDurationMs / 1000).toFixed(2);
        const tubeMouthZones = ['tube-a-mouth', 'tube-b-mouth', 'tube-c-mouth', 'tube-d-mouth']
          .map((id) => config.dropZones.find((z) => z.id === id))
          .filter((z): z is NonNullable<typeof z> => Boolean(z));

        const fallbackPositions = [
          { x: 51.5, y: 23 },
          { x: 59.8, y: 23 },
          { x: 68.2, y: 23 },
          { x: 76.5, y: 23 },
        ];
        const targets = tubeMouthZones.length === 4
          ? tubeMouthZones.map((z) => z.position)
          : fallbackPositions;
        const centerX = targets.reduce((s, p) => s + p.x, 0) / targets.length;
        const topY = targets[0]?.y ?? 23;

        return (
          <>
            {/* Coordinated water jet + swirl flush for each of the 4 tubes */}
            {targets.map((pos, idx) => {
              const delaySec = (idx * 0.14).toFixed(2);
              return (
                <div
                  key={`rinse-tube-${idx}`}
                  style={{
                    position: 'absolute',
                    left: `${pos.x}%`,
                    top: `${pos.y}%`,
                    transform: 'translate(-50%, -20%)',
                    width: 0,
                    height: 0,
                    overflow: 'visible',
                    zIndex: 36,
                    pointerEvents: 'none',
                  }}
                >
                  <svg
                    width={90 * benchScale}
                    height={145 * benchScale}
                    viewBox="0 0 90 145"
                    style={{
                      position: 'absolute',
                      left: -45 * benchScale,
                      top: -22 * benchScale,
                      overflow: 'visible',
                    }}
                  >
                    {/* Entering distilled water stream */}
                    <path
                      d="M 42 4 Q 45 26 45 88"
                      stroke="rgba(56, 189, 248, 0.9)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      fill="none"
                    >
                      <animate
                        attributeName="opacity"
                        values="0;0.95;0.95;0"
                        keyTimes="0;0.15;0.72;1"
                        begin={`${delaySec}s`}
                        dur="1.15s"
                        fill="freeze"
                      />
                    </path>
                    {/* Rinse water droplets inside tube */}
                    <circle cx="45" cy="24" r="2.2" fill="#7dd3fc" opacity="0">
                      <animate attributeName="cy" values="18;76;98" begin={`${delaySec}s`} dur="0.65s" repeatCount="2" />
                      <animate attributeName="opacity" values="0;0.95;0" begin={`${delaySec}s`} dur="0.65s" repeatCount="2" />
                    </circle>
                    {/* Swirling rinse ring */}
                    <ellipse cx="45" cy="96" rx="6" ry="2.4" fill="none" stroke="#0284c7" strokeWidth="1.4" opacity="0">
                      <animate attributeName="rx" values="5;16" begin={`${delaySec}s`} dur="0.55s" repeatCount="2" />
                      <animate attributeName="opacity" values="0;0.9;0" begin={`${delaySec}s`} dur="0.55s" repeatCount="2" />
                    </ellipse>
                    {/* Draining clear rinse cascade downward */}
                    <path d="M 38 112 Q 45 124 52 112" stroke="rgba(186, 230, 253, 0.85)" strokeWidth="2.5" fill="none" opacity="0">
                      <animate attributeName="opacity" values="0;0.85;0" begin={`${(idx * 0.14 + 0.35).toFixed(2)}s`} dur="0.9s" fill="freeze" />
                    </path>
                  </svg>
                </div>
              );
            })}

            {/* Sweeping Wash Bottle & status pill centered above all 4 tubes */}
            <div
              style={{
                position: 'absolute',
                left: `${centerX}%`,
                top: `${topY}%`,
                transform: 'translate(-50%, -65%)',
                width: 0,
                height: 0,
                overflow: 'visible',
                zIndex: 37,
                pointerEvents: 'none',
              }}
            >
              {WashComp && (
                <div
                  style={{
                    position: 'absolute',
                    left: -26 * benchScale,
                    top: -66 * benchScale,
                    transformOrigin: '60% 35%',
                    animation: `washSweepAll ${rinseSec}s ease-in-out forwards`,
                    filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.25))',
                  }}
                >
                  <WashComp id="anim-wash-bottle-all" width={48 * benchScale} height={84 * benchScale} label="" />
                </div>
              )}
              <svg
                width={190 * benchScale}
                height={30 * benchScale}
                viewBox="0 0 190 30"
                style={{
                  position: 'absolute',
                  left: -95 * benchScale,
                  top: -92 * benchScale,
                  overflow: 'visible',
                }}
              >
                <rect x="4" y="2" width="182" height="22" rx="7" fill="#f0f9ff" stroke="#0284c7" strokeWidth="1.2" />
                <text x="95" y="16" textAnchor="middle" fontSize="8.5" fontWeight="800" fill="#0369a1" fontFamily="var(--font-sans)">
                  Rinsing &amp; Emptying All 4 Tubes...
                </text>
              </svg>
            </div>
          </>
        );
      })()}

      {animType === 'rinse' && config.id !== 'reactivity-of-metals' && (() => {
        const rodScale = benchScale * 0.9;
        return (
          <div
            style={{
              position: 'absolute',
              left: `${targetX}%`,
              top: `${targetY}%`,
              transform: 'translate(-50%, -60%)',
              width: 0,
              height: 0,
              overflow: 'visible',
              zIndex: 36,
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: -18 * rodScale,
                top: -120 * rodScale,
                transformOrigin: '50% 115px',
                animation: 'stirDipOrbit 0.9s cubic-bezier(0.25, 1, 0.5, 1) forwards',
                filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.22))',
              }}
            >
              <svg width={36 * rodScale} height={135 * rodScale} viewBox="0 0 36 135" fill="none" style={{ overflow: 'visible' }}>
                <rect x="15" y="6" width="6" height="120" rx="3" fill="rgba(224,242,254,0.5)" stroke="#38bdf8" strokeWidth="1.2" />
                <line x1="17" y1="10" x2="17" y2="122" stroke="rgba(255,255,255,0.95)" strokeWidth="1" strokeLinecap="round" />
                <circle cx="18" cy="8" r="2.8" fill="#e0f2fe" stroke="#7dd3fc" strokeWidth="0.8" />
                <circle cx="18" cy="124" r="3.2" fill="#bae6fd" stroke="#38bdf8" strokeWidth="1" />
              </svg>
            </div>
            <svg
              width={100 * benchScale}
              height={60 * benchScale}
              viewBox="0 0 100 60"
              style={{
                position: 'absolute',
                left: -50 * benchScale,
                top: -5 * benchScale,
                overflow: 'visible',
              }}
            >
              <ellipse cx="50" cy="30" rx="6" ry="2.2" fill="none" stroke="rgba(56, 189, 248, 0.9)" strokeWidth="1.4">
                <animate attributeName="rx" values="5;20" dur="0.45s" repeatCount="2" />
                <animate attributeName="ry" values="2;7" dur="0.45s" repeatCount="2" />
                <animate attributeName="opacity" values="0.95;0" dur="0.45s" repeatCount="2" />
              </ellipse>
            </svg>
          </div>
        );
      })()}

      {/* Embedded keyframe styles for smooth physics */}
      <style>{`
        @keyframes rodCollectDip {
          0% {
            transform: translate(0px, -45px) rotate(12deg);
            opacity: 0;
          }
          25% {
            transform: translate(0px, 16px) rotate(8deg);
            opacity: 1;
          }
          55% {
            transform: translate(0px, 22px) rotate(6deg);
            opacity: 1;
          }
          85% {
            transform: translate(0px, -22px) rotate(10deg);
            opacity: 1;
          }
          100% {
            transform: translate(0px, -45px) rotate(10deg);
            opacity: 0;
          }
        }

        @keyframes rodTransferDrop {
          0% {
            transform: translate(12px, -30px) rotate(22deg);
            opacity: 0;
          }
          20% {
            transform: translate(6px, -6px) rotate(18deg);
            opacity: 1;
          }
          65% {
            transform: translate(4px, 0px) rotate(16deg);
            opacity: 1;
          }
          100% {
            transform: translate(14px, -32px) rotate(22deg);
            opacity: 0;
          }
        }

        @keyframes stirDipOrbit {
          0% {
            transform: translate(-10px, -70px) rotate(22deg);
            opacity: 0;
          }
          15% {
            transform: translate(-5px, 0px) rotate(16deg);
            opacity: 1;
          }
          25% {
            transform: translate(-12px, 8px) rotate(20deg);
            opacity: 1;
          }
          40% {
            transform: translate(10px, 12px) rotate(10deg);
            opacity: 1;
          }
          55% {
            transform: translate(-10px, 10px) rotate(18deg);
            opacity: 1;
          }
          70% {
            transform: translate(8px, 12px) rotate(12deg);
            opacity: 1;
          }
          85% {
            transform: translate(-4px, 4px) rotate(15deg);
            opacity: 0.9;
          }
          100% {
            transform: translate(0px, -50px) rotate(5deg);
            opacity: 0;
          }
        }

        @keyframes pourTilt {
          0% {
            transform: rotate(0deg);
            opacity: 0;
          }
          15% {
            transform: rotate(38deg);
            opacity: 1;
          }
          80% {
            transform: rotate(44deg);
            opacity: 1;
          }
          92% {
            transform: rotate(15deg);
            opacity: 0.9;
          }
          100% {
            transform: rotate(0deg);
            opacity: 0;
          }
        }

        @keyframes pourTiltVessel {
          0% {
            transform: rotate(0deg);
            opacity: 0;
          }
          14% {
            transform: rotate(82deg);
            opacity: 1;
          }
          24% {
            transform: rotate(98deg);
            opacity: 1;
          }
          78% {
            transform: rotate(98deg);
            opacity: 1;
          }
          92% {
            transform: rotate(28deg);
            opacity: 0.9;
          }
          100% {
            transform: rotate(0deg);
            opacity: 0;
          }
        }

        [id^="pouring-"] #reagent-liquid rect {
          animation: bottleDrain 2.2s ease-in-out forwards;
          transform-origin: bottom;
        }

        @keyframes bottleDrain {
          0% {
            transform: scaleY(1);
          }
          20% {
            transform: scaleY(0.95);
          }
          75% {
            transform: scaleY(0.2);
          }
          100% {
            transform: scaleY(0.2);
          }
        }

        @keyframes viscoFillIn {
          0% {
            opacity: 0.2;
            transform: scaleY(0.15);
            transform-origin: bottom;
          }
          40% {
            opacity: 0.6;
            transform: scaleY(0.5);
            transform-origin: bottom;
          }
          100% {
            opacity: 0.92;
            transform: scaleY(1);
            transform-origin: bottom;
          }
        }

        @keyframes streamFade {
          0% {
            opacity: 0;
          }
          15% {
            opacity: 1;
          }
          82% {
            opacity: 1;
          }
          95% {
            opacity: 0;
          }
          100% {
            opacity: 0;
          }
        }

        @keyframes suctionPulse {
          0% {
            transform: scale(0.98);
            opacity: 0;
          }
          15% {
            transform: scale(1);
            opacity: 1;
          }
          35% {
            transform: scale(0.94);
            opacity: 1;
          }
          75% {
            transform: scale(0.94);
            opacity: 1;
          }
          90% {
            transform: scale(1);
            opacity: 0.9;
          }
          100% {
            transform: scale(1);
            opacity: 0;
          }
        }

        @keyframes splinterApproach {
          0% {
            transform: translate(34px, -24px) rotate(12deg);
            opacity: 0;
          }
          28% {
            transform: translate(-12px, 14px) rotate(-32deg);
            opacity: 1;
          }
          75% {
            transform: translate(-14px, 16px) rotate(-34deg);
            opacity: 1;
          }
          100% {
            transform: translate(28px, -18px) rotate(10deg);
            opacity: 0;
          }
        }

        @keyframes burnerApproach {
          0% {
            transform: translate(42px, 28px);
            opacity: 0;
          }
          22% {
            transform: translate(-26px, 0px);
            opacity: 1;
          }
          80% {
            transform: translate(-26px, 0px);
            opacity: 1;
          }
          100% {
            transform: translate(36px, 24px);
            opacity: 0;
          }
        }

        @keyframes sandpaperScrub {
          0% {
            transform: translate(-18px, -16px) rotate(-8deg);
            opacity: 0;
          }
          15% {
            transform: translate(0px, 0px) rotate(4deg);
            opacity: 1;
          }
          32% {
            transform: translate(16px, -2px) rotate(-6deg);
            opacity: 1;
          }
          50% {
            transform: translate(-14px, 2px) rotate(6deg);
            opacity: 1;
          }
          68% {
            transform: translate(16px, -2px) rotate(-6deg);
            opacity: 1;
          }
          84% {
            transform: translate(-8px, 0px) rotate(3deg);
            opacity: 1;
          }
          100% {
            transform: translate(14px, -18px) rotate(8deg);
            opacity: 0;
          }
        }

        @keyframes metalImmerseDip {
          0% {
            transform: translateY(-28px) scale(0.95);
            opacity: 0;
          }
          20% {
            transform: translateY(-8px) scale(1);
            opacity: 1;
          }
          62% {
            transform: translateY(34px) scale(0.96);
            opacity: 1;
          }
          88% {
            transform: translateY(38px) scale(0.94);
            opacity: 0.75;
          }
          100% {
            transform: translateY(40px) scale(0.92);
            opacity: 0;
          }
        }

        @keyframes washSweepAll {
          0% {
            transform: translateX(-68px) rotate(12deg);
            opacity: 0;
          }
          15% {
            transform: translateX(-62px) rotate(32deg);
            opacity: 1;
          }
          42% {
            transform: translateX(-18px) rotate(36deg);
            opacity: 1;
          }
          68% {
            transform: translateX(26px) rotate(36deg);
            opacity: 1;
          }
          88% {
            transform: translateX(64px) rotate(28deg);
            opacity: 0.95;
          }
          100% {
            transform: translateX(74px) rotate(10deg);
            opacity: 0;
          }
        }
      `}</style>
    </div>
  );
};

export default FluidDynamicsLayer;
