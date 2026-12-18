/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — Generic Experiment State Machine
 * ═══════════════════════════════════════════════════════════════════
 *
 *  Factory function that takes an ExperimentConfig and produces a
 *  React-compatible reducer + initial state. The engine interprets
 *  the config at runtime — no per-experiment code generation needed.
 * ═══════════════════════════════════════════════════════════════════
 */

import type {
  ExperimentConfig,
  ExperimentState,
  ExperimentAction,
  InteractionConfig,
  InteractionEffect,
  ConditionConfig,
  ApparatusConfig,
} from './experimentConfig';
import { computeFormula } from './chemistryLib';
import {
  mixChemicals,
  createEmptyMixture,
  computeMixturePH,
  computeMixtureAppearance,
  type VesselMixture,
  type ChemicalAddition,
} from './stoichiometrySolver';
import { CHEMICAL_DATABASE, getChemicalSpecies } from './chemicalDatabase';

// ── Chemical Reagent Detection Helpers ───────────────────────────

/** Helper to detect if a dropped item or ID represents a chemical reagent addition */
export function detectChemicalAddition(
  itemId: string,
  config?: ExperimentConfig,
  state?: ExperimentState,
): ChemicalAddition | null {
  const norm = itemId.toLowerCase();

  // Glassware, hardware and measurement apparatus are NOT chemical additions
  if (
    norm === 'viscometer' ||
    norm === 'pycnometer' ||
    norm === 'burette' ||
    norm === 'conical-flask' ||
    norm === 'flask' ||
    norm === 'beaker' ||
    norm === 'test-tube' ||
    norm === 'bod-bottle' ||
    norm === 'measuring-cylinder' ||
    norm.includes('stand') ||
    norm.includes('clamp') ||
    norm.includes('balance') ||
    norm.includes('thermometer') ||
    norm.includes('stopwatch') ||
    norm.includes('bath') ||
    norm.includes('burner') ||
    norm.includes('suction') ||
    norm.includes('bulb') ||
    norm.includes('matchstick')
  ) {
    return null;
  }

  // Mineral & Organic Acids
  if (norm.includes('hcl')) {
    const molarity = (config?.chemistry?.constants?.acidMolarity as number | undefined) ?? (state?.variables['molarityHCl'] as number | undefined) ?? 0.1;
    const volumeMl = (config?.chemistry?.constants?.acidVolume as number | undefined) ?? 10;
    return { substanceId: 'hcl', volumeMl, molarity };
  }
  if (norm.includes('h2so4') || norm.includes('sulfuric')) {
    const molarity = (config?.chemistry?.constants?.acidMolarity as number | undefined) ?? (state?.variables['molarityH2SO4'] as number | undefined) ?? 0.1;
    const volumeMl = (config?.chemistry?.constants?.acidVolume as number | undefined) ?? 10;
    return { substanceId: 'h2so4', volumeMl, molarity };
  }
  if (norm.includes('hno3') || norm.includes('nitric')) {
    return { substanceId: 'hno3', volumeMl: 10, molarity: 0.1 };
  }
  if (norm.includes('acetic') || norm.includes('ch3cooh') || norm.includes('vinegar')) {
    return { substanceId: 'ch3cooh', volumeMl: 10, molarity: 0.1 };
  }
  if (norm.includes('oxalic')) {
    return { substanceId: 'oxalic_acid', volumeMl: 10, molarity: 0.05 };
  }
  if (norm.includes('lemon') || norm.includes('citric')) {
    return { substanceId: 'citric_acid', volumeMl: 10, molarity: 0.3 };
  }

  // Bases & Alkalis
  if (norm.includes('naoh') || norm.includes('caustic')) {
    return { substanceId: 'naoh', volumeMl: 10, molarity: state?.variables['molarityNaOH'] ?? 0.1 };
  }
  if (norm.includes('koh')) {
    return { substanceId: 'koh', volumeMl: 10, molarity: 0.1 };
  }
  if (norm.includes('limewater') || norm.includes('ca(oh)2') || norm.includes('ca_oh2')) {
    return { substanceId: 'ca_oh2', volumeMl: 20, molarity: 0.02 };
  }

  // Carbonates & Bicarbonates
  if (norm.includes('na2co3') || (norm.includes('sodium') && norm.includes('carbonate')) || norm.includes('washing-soda')) {
    if (config?.id === 'properties-acids-bases' || norm.includes('powder') || config?.chemistry?.constants?.carbonateMass !== undefined) {
      const massGrams = (config?.chemistry?.constants?.carbonateMass as number | undefined) ?? 0.5;
      return { substanceId: 'na2co3', massGrams };
    }
    return { substanceId: 'na2co3', volumeMl: 10, molarity: 0.05 };
  }
  if (norm.includes('nahco3') || norm.includes('bicarbonate') || norm.includes('baking-soda')) {
    if (norm.includes('powder') || config?.id === 'properties-acetic-acid') {
      return { substanceId: 'nahco3', massGrams: 0.5 };
    }
    return { substanceId: 'nahco3', volumeMl: 10, molarity: 0.1 };
  }
  if (norm.includes('caco3') || norm.includes('marble') || (norm.includes('calcium') && norm.includes('carbonate'))) {
    return { substanceId: 'caco3', massGrams: 2.0 };
  }

  // Salts & Analytical Reagents
  if (norm.includes('bacl2') || norm.includes('barium')) {
    return { substanceId: 'bacl2', volumeMl: 10, molarity: state?.variables['m1'] ?? 0.1 };
  }
  if (norm.includes('na2so4') || (norm.includes('sodium') && norm.includes('sulfate'))) {
    return { substanceId: 'na2so4', volumeMl: 10, molarity: state?.variables['m2'] ?? 0.1 };
  }
  if (norm.includes('cuso4') || norm.includes('copper-sulfate') || norm.includes('blue-vitriol')) {
    return { substanceId: 'cuso4', volumeMl: 25, molarity: 0.1 };
  }
  if (norm.includes('feso4-crystals') || (config?.id === 'types-of-reactions' && norm.includes('feso4'))) {
    return { substanceId: 'feso4_7h2o', massGrams: 2.0 };
  }
  if (norm.includes('feso4') || norm.includes('iron-sulfate')) {
    return { substanceId: 'feso4', volumeMl: 25, molarity: 0.1 };
  }
  if (norm.includes('znso4') || norm.includes('zinc-sulfate') || norm.includes('zinc-sulphate')) {
    return { substanceId: 'znso4', volumeMl: 15, molarity: 0.1 };
  }
  if (norm.includes('also4') || norm.includes('al2so43') || norm.includes('aluminium-sulfate') || norm.includes('aluminium-sulphate')) {
    return { substanceId: 'al2so43', volumeMl: 15, molarity: 0.05 };
  }
  if (norm.includes('fecl3') || norm.includes('ferric')) {
    return { substanceId: 'fecl3', volumeMl: 15, molarity: 0.1 };
  }
  if (norm.includes('kmno4') || norm.includes('permanganate')) {
    return { substanceId: 'kmno4', volumeMl: 10, molarity: 0.02 };
  }
  if (norm.includes('agno3') || norm.includes('silver-nitrate')) {
    return { substanceId: 'agno3', volumeMl: 10, molarity: 0.1 };
  }
  if (norm.includes('nacl') || (norm.includes('salt') && !norm.includes('stand'))) {
    return { substanceId: 'nacl', volumeMl: 10, molarity: 0.1 };
  }
  if (norm.includes('ki') || norm.includes('iodide')) {
    return { substanceId: 'ki', volumeMl: 10, molarity: 0.1 };
  }
  if (norm.includes('lead') || norm.includes('pb_no3_2')) {
    return { substanceId: 'pb_no3_2', volumeMl: 10, molarity: 0.1 };
  }
  if (norm.includes('thiosulfate') || norm.includes('thiosulphate') || norm.includes('na2s2o3')) {
    if (config?.id === 'water-acidity') {
      return { substanceId: 'na2s2o3', volumeMl: 0.05, molarity: 0.1 };
    }
    return { substanceId: 'na2s2o3', volumeMl: 15, molarity: 0.1 };
  }

  // Metals
  if (norm.includes('zinc') || norm === 'zn' || norm === 'reagent-zn') {
    const massGrams = (config?.chemistry?.constants?.zincMass as number | undefined) ?? 2.0;
    return { substanceId: 'zn', massGrams };
  }
  if (norm.includes('copper-turnings') || norm === 'cu' || norm === 'reagent-cu' || norm.includes('copper-metal')) {
    return { substanceId: 'cu', massGrams: 2.0 };
  }
  if (norm.includes('iron-nail') || norm.includes('iron-filings') || norm === 'fe' || norm === 'reagent-fe') {
    return { substanceId: 'fe', massGrams: 2.5 };
  }
  if (norm.includes('magnesium') || norm === 'mg') {
    return { substanceId: 'mg', massGrams: 0.5 };
  }
  if (norm.includes('aluminium') || norm.includes('aluminum') || norm === 'al' || norm === 'reagent-al') {
    return { substanceId: 'al', massGrams: 1.0 };
  }

  if (config?.id === 'chloride-mohr-method') {
    if (norm.includes('water') || norm.includes('sample')) {
      const sampleVol = (config?.chemistry?.constants?.sampleVolume as number | undefined) ?? 10;
      return { substanceId: 'nacl', volumeMl: sampleVol, molarity: 0.0164 };
    }
    if (norm.includes('k2cro4') || norm.includes('chromate')) {
      // 3-4 drops of 5% K2CrO4 (~0.05 mL per drop = 0.20 mL)
      return { substanceId: 'k2cro4', volumeMl: 0.2, molarity: 0.05 };
    }
  }

  if (config?.id === 'dissolved-oxygen-winkler') {
    if (norm.includes('water') || norm.includes('sample')) {
      return { substanceId: 'h2o', volumeMl: 300 };
    }
    if (norm.includes('mnso4')) {
      return { substanceId: 'mnso4', volumeMl: 2, molarity: 2.15 };
    }
    if (norm.includes('alkaline-ki') || norm.includes('ki')) {
      return { substanceId: 'ki', volumeMl: 2, molarity: 0.9 };
    }
    if (norm.includes('h2so4')) {
      return { substanceId: 'h2so4', volumeMl: 2, molarity: 18.0 };
    }
    if (norm.includes('starch')) {
      return { substanceId: 'starch', volumeMl: 1.5, molarity: 0.01 };
    }
  }

  // Indicators & Complexation
  if (norm.includes('phenolphthalein') || (norm.includes('indicator') && !norm.includes('methyl') && !norm.includes('ebt') && !norm.includes('starch') && !norm.includes('k2cro4'))) {
    return { substanceId: 'phenolphthalein', volumeMl: 0.1, molarity: 0.005 };
  }
  if (norm.includes('methyl') || norm.includes('methyl-orange')) {
    return { substanceId: 'methyl_orange', volumeMl: 0.1, molarity: 0.005 };
  }
  if (norm.includes('ebt') || norm.includes('eriochrome')) {
    return { substanceId: 'eriochrome_black_t', volumeMl: 0.1, molarity: 0.002 };
  }
  if (norm.includes('starch')) {
    return { substanceId: 'starch', volumeMl: 1.0, molarity: 0.01 };
  }
  if (norm.includes('k2cro4') || norm.includes('chromate')) {
    return { substanceId: 'k2cro4', volumeMl: 1.0, molarity: 0.05 };
  }
  if (norm.includes('buffer-4') || norm.includes('buffer_4')) {
    return { substanceId: 'buffer_4', volumeMl: 2.0, molarity: 0.05 };
  }
  if (norm.includes('buffer-9') || norm.includes('buffer_9')) {
    return { substanceId: 'buffer_9', volumeMl: 2.0, molarity: 0.01 };
  }
  if (norm.includes('buffer') || norm.includes('nh4cl')) {
    return { substanceId: 'buffer_ph10', volumeMl: 2.0, molarity: 1.0 };
  }
  if (norm.includes('soap')) {
    if (config?.id === 'soap-cleaning-action') {
      return { substanceId: 'soap', volumeMl: 0.05, molarity: 0.05 };
    }
    return { substanceId: 'soap', volumeMl: 2.0, molarity: 0.05 };
  }
  if (norm.includes('cs2') || norm.includes('disulphide') || norm.includes('disulfide')) {
    return { substanceId: 'cs2', volumeMl: 10 };
  }
  if (norm.includes('cao') || norm.includes('quicklime')) {
    return { substanceId: 'cao', massGrams: 5.0 };
  }
  if (norm.includes('edta')) {
    return { substanceId: 'edta', volumeMl: 5.0, molarity: 0.01 };
  }

  // Solvents & Real Lab Samples
  if (norm.includes('oil')) {
    if (config?.id === 'acid-value-oil') {
      return { substanceId: 'oil_sample', volumeMl: 5.4, massGrams: 5.0 };
    }
    return { substanceId: 'oil_sample', volumeMl: 10 };
  }
  if (norm.includes('alcohol') || norm.includes('ethanol')) {
    if (config?.id === 'acid-value-oil') {
      return { substanceId: 'neutral_alcohol', volumeMl: 50 };
    }
    return { substanceId: 'neutral_alcohol', volumeMl: 25 };
  }
  if (norm.includes('acetone') || norm.includes('rinse')) {
    return { substanceId: 'acetone', volumeMl: 15 };
  }
  if (norm.includes('chromic')) {
    return { substanceId: 'chromic_acid', volumeMl: 15, molarity: 0.5 };
  }
  if (norm.includes('mnso4') || norm.includes('manganous')) {
    return { substanceId: 'mnso4', volumeMl: 2, molarity: 0.2 };
  }
  if (norm.includes('alkali-iodide') || norm.includes('azide')) {
    return { substanceId: 'ki', volumeMl: 2, molarity: 0.2 };
  }
  if (norm.includes('liquid-sample') || (norm.includes('sample') && norm.includes('visco'))) {
    return { substanceId: 'liquid_sample_a', volumeMl: 15 };
  }
  if (norm.includes('cacl2') || norm.includes('hard-water') || norm.includes('std-cacl2')) {
    const hardVol = (config?.chemistry?.constants?.waterVolume as number | undefined) ?? 25;
    return { substanceId: 'cacl2', volumeMl: config?.id === 'soap-cleaning-action' ? hardVol : 25, molarity: 0.01 };
  }
  if (norm.includes('water') || norm.includes('distilled') || norm === 'h2o' || norm.includes('cond-water')) {
    const waterVol =
      (config?.chemistry?.constants?.waterVolume as number | undefined) ??
      (config?.id === 'water-acidity' ? (config?.chemistry?.constants?.sampleVolume as number | undefined) : undefined) ??
      50;
    return { substanceId: 'h2o', volumeMl: waterVol };
  }
  if (norm.includes('sample')) {
    return { substanceId: 'h2o', volumeMl: 25 };
  }

  return null;
}

/** Canonical list of chemical reaction and measurement vessels */
export const REACTION_VESSEL_COMPONENTS = [
  'ConicalFlask',
  'Beaker',
  'BODBottle',
  'TestTube',
  'VolumetricFlask',
  'MeasuringCylinder',
  'OstwaldViscometer',
  'Viscometer',
  'SpecificGravityBottle',
  'SeparatingFunnel',
  'Calorimeter',
];

/** Helper to identify the active chemical titrant being dispensed from the burette */
export function detectBuretteTitrant(
  config: ExperimentConfig,
  state?: ExperimentState,
): { substanceId: string; molarity: number } {
  const expId = config.id.toLowerCase();
  if (expId.includes('edta') || expId.includes('hardness')) {
    return { substanceId: 'edta', molarity: (state?.variables['edtaMolarity'] as number) ?? 0.01 };
  }
  if (expId.includes('alkalinity')) {
    const norm = state?.variables['normalityAcid'] ? (state.variables['normalityAcid'] as number) / 2 : 0.01;
    return { substanceId: 'h2so4', molarity: norm };
  }
  if (expId.includes('acidity')) {
    return {
      substanceId: 'naoh',
      molarity: (state?.variables['normalityNaOH'] as number) ?? (state?.variables['normalityBase'] as number) ?? 0.02,
    };
  }
  if (expId.includes('chloride') || expId.includes('mohr')) {
    return { substanceId: 'agno3', molarity: (state?.variables['normalityAgNO3'] as number) ?? 0.02 };
  }
  if (expId.includes('winkler') || expId.includes('oxygen') || expId.includes('dissolved')) {
    return { substanceId: 'na2s2o3', molarity: (state?.variables['thiosulphateNormality'] as number) ?? 0.02 };
  }
  if (expId.includes('acid-value') || expId.includes('oil')) {
    return {
      substanceId: 'koh',
      molarity: (state?.variables['kohNormality'] as number) ?? (state?.variables['normalityKOH'] as number) ?? 0.1,
    };
  }
  if (expId.includes('ph-metric') || expId.includes('conductometric')) {
    return { substanceId: 'naoh', molarity: (state?.variables['molarityNaOH'] as number) ?? 0.1 };
  }
  return { substanceId: 'naoh', molarity: 0.1 };
}

/** Helper to locate which vessel an item is dropped into */
export function findTargetVesselId(
  zoneId: string,
  config: ExperimentConfig,
  state: ExperimentState,
): string | null {
  const zLower = zoneId.toLowerCase();

  // If the zone is explicitly for mounting hardware, clamps, balance, heating, or filling a burette, it is NOT a vessel addition zone
  if (
    zLower.includes('clamp') ||
    zLower.includes('stand') ||
    zLower.includes('balance') ||
    zLower.includes('bath') ||
    zLower.includes('burner') ||
    zLower.includes('burette') ||
    zLower.includes('top-zone') ||
    zLower.includes('refill')
  ) {
    return null;
  }

  // 1. Check if the dropZone explicitly specifies which reaction vessel apparatus it belongs to via visibleWhen
  const targetDropZone = config.dropZones.find(z => z.id === zoneId);
  if (targetDropZone?.visibleWhen?.type === 'apparatusPlaced' && targetDropZone.visibleWhen.apparatusId) {
    const visApparatusId = targetDropZone.visibleWhen.apparatusId;
    const visApp = config.apparatus.find(a => a.id === visApparatusId);
    if (visApp && REACTION_VESSEL_COMPONENTS.includes(visApp.component)) {
      return visApp.id;
    }
  }

  // 2. Spatial matching: if a reaction vessel is placed directly beneath/at this drop zone (same x coordinate)
  if (targetDropZone) {
    for (const [placedAppId, benchZoneId] of Object.entries(state.placedApparatus)) {
      const benchZone = config.dropZones.find(z => z.id === benchZoneId);
      if (benchZone && Math.abs(benchZone.position.x - targetDropZone.position.x) < 5) {
        const app = config.apparatus.find(a => a.id === placedAppId);
        if (app && REACTION_VESSEL_COMPONENTS.includes(app.component)) {
          return placedAppId;
        }
      }
    }
  }

  // 3. Exact ID substring match (e.g. zoneId contains the full apparatus ID)
  for (const app of config.apparatus) {
    if (!REACTION_VESSEL_COMPONENTS.includes(app.component)) continue;
    const appId = app.id.toLowerCase();
    if (zLower.includes(appId)) {
      return app.id;
    }
  }

  // 4. Letter suffix matching (e.g. 'beaker-a-mouth' -> 'Beaker A' or 'beaker-solution', 'beaker-b' -> 'Beaker B', 'beaker-c' -> 'Beaker C')
  for (const letter of ['a', 'b', 'c', 'd', '1', '2', '3']) {
    if (zLower.includes(`-${letter}-`) || zLower.endsWith(`-${letter}`) || zLower.includes(`_${letter}_`) || zLower.endsWith(`_${letter}`)) {
      for (const app of config.apparatus) {
        if (!REACTION_VESSEL_COMPONENTS.includes(app.component)) continue;
        const appLabel = (app.label || '').toLowerCase();
        const appId = app.id.toLowerCase();
        const initLabel = String(app.initialProps?.label || '').toLowerCase();
        if (
          appLabel.includes(`beaker ${letter}`) ||
          appLabel.includes(`flask ${letter}`) ||
          appLabel.includes(`tube ${letter}`) ||
          initLabel.includes(`beaker ${letter}`) ||
          initLabel.includes(`flask ${letter}`) ||
          initLabel.includes(`tube ${letter}`) ||
          appId.includes(`-${letter}`) ||
          appId.includes(`_${letter}`)
        ) {
          return app.id;
        }
      }
    }
  }

  // 5. Check if zoneId directly matches a placed vessel
  for (const [appId, placedZone] of Object.entries(state.placedApparatus)) {
    if (placedZone === zoneId) {
      const app = config.apparatus.find(a => a.id === appId);
      if (app && REACTION_VESSEL_COMPONENTS.includes(app.component)) {
        return appId;
      }
    }
  }

  // 6. Generic vessel component match if there's a placed vessel of that type
  for (const app of config.apparatus) {
    if (!REACTION_VESSEL_COMPONENTS.includes(app.component)) continue;
    const appComp = app.component.toLowerCase();
    if (zLower.includes(appComp)) {
      const placedMatch = Object.keys(state.placedApparatus).find(id => {
        const a = config.apparatus.find(x => x.id === id);
        return a?.component === app.component;
      });
      if (placedMatch) return placedMatch;
      return app.id;
    }
  }

  return null;
}

/** Extract optional calibrated volume scale from an apparatus's initialProps */
function getVesselMaxScaleMl(config: ExperimentConfig, vesselId: string): number | undefined {
  const raw = config.apparatus.find(a => a.id === vesselId)?.initialProps?.maxScaleMl;
  return typeof raw === 'number' && raw > 0 ? raw : undefined;
}

/** Calculate visual liquid level (0.0 to 0.95) based on physical volume and vessel type */
export function calculateVesselLevel(volumeMl: number, component?: string, maxCapOverride?: number): number {
  if (volumeMl <= 0) return 0;
  let maxCap = maxCapOverride && maxCapOverride > 0 ? maxCapOverride : 100;
  if (!maxCapOverride || maxCapOverride <= 0) {
    if (component === 'TestTube') maxCap = 25;
    else if (component === 'Beaker') maxCap = 100;
    else if (component === 'ConicalFlask') maxCap = 200;
    else if (component === 'MeasuringCylinder') maxCap = 100;
    else if (component === 'BODBottle') maxCap = 300;
    else if (component === 'VolumetricFlask') maxCap = 100;
    else if (component === 'Viscometer' || component === 'OstwaldViscometer') maxCap = 25;
  }
  const rawLevel = Math.round((volumeMl / maxCap) * 1000) / 1000;
  if (maxCapOverride && maxCapOverride > 0) {
    return Math.min(0.95, Math.max(0.03, rawLevel));
  }
  return Math.min(0.95, Math.max(0.18, Math.round((volumeMl / maxCap) * 100) / 100));
}


// ── Condition Evaluation ─────────────────────────────────────────

/**
 * Evaluate a condition against the current experiment state.
 * Conditions are declarative (from config) — this function interprets them.
 */
export function evaluateCondition(
  condition: ConditionConfig,
  state: ExperimentState,
): boolean {
  switch (condition.type) {
    case 'flag':
      return (state.flags[condition.key] ?? false) === condition.equals;

    case 'variable': {
      let val: number;
      if (condition.key.includes('+')) {
        const parts = condition.key.split('+').map(p => p.trim());
        const sum = parts.reduce((acc, p) => acc + (Number(state.variables[p]) || 0), 0);
        val = Math.round(sum * 1000) / 1000;
      } else {
        val = state.variables[condition.key] ?? 0;
      }
      switch (condition.op) {
        case '==': return val === condition.value;
        case '!=': return val !== condition.value;
        case '<':  return val < condition.value;
        case '>':  return val > condition.value;
        case '<=': return val <= condition.value;
        case '>=': return val >= condition.value;
        default:   return false;
      }
    }

    case 'apparatusPlaced':
      return condition.apparatusId in state.placedApparatus;

    case 'actionCompleted':
      return state.completedActions.includes(condition.actionId);

    case 'stepReached': {
      // Compare by step index — stepReached means current step >= target step
      // We don't have access to config here, so we check by ID in completedActions
      // Actually, let's use stepId matching against currentStepId
      return state.currentStepId === condition.stepId ||
        state.completedActions.includes(`_step_${condition.stepId}`);
    }

    case 'and':
      return condition.conditions.every(c => evaluateCondition(c, state));

    case 'or':
      return condition.conditions.some(c => evaluateCondition(c, state));

    case 'not':
      return !evaluateCondition(condition.condition, state);

    default:
      return false;
  }
}


// ── Effect Application ───────────────────────────────────────────

/**
 * Apply a list of interaction effects to the state, returning a new state.
 * Pure function — no mutations.
 */
function applyEffects(
  state: ExperimentState,
  effects: InteractionEffect[],
): ExperimentState {
  let newState = { ...state };

  for (const effect of effects) {
    switch (effect.type) {
      case 'setFlag':
        newState = {
          ...newState,
          flags: {
            ...newState.flags,
            [effect.key]: effect.value,
            ...(effect.key === 'buretteFilled' && effect.value === true
              ? { buretteEmpty: false, 'burette-filled': true }
              : effect.key === 'buretteFilled' && effect.value === false
              ? { buretteEmpty: true, 'burette-filled': false }
              : {}),
          },
          variables: {
            ...newState.variables,
            ...(effect.key === 'buretteFilled' && effect.value === true ? { volumeAdded: 0, stopcockOpen: 0 } : {}),
          },
        };
        break;

      case 'setVariable': {
        const existingVal = newState.variables[effect.key];
        const isTitrationVol = typeof existingVal === 'number' && typeof effect.value === 'number' && [
          'stdEdtaVolume', 'sampleEdtaVolume', 'kohVolume', 'thiosulphateVolume',
          'volumeA', 'volumeB', 'volumeY', 'volumeZ', 'naohVolume', 'buretteReading', 'volumeAdded'
        ].includes(effect.key);

        if (isTitrationVol && existingVal > (effect.value as number) + 0.05) {
          // Preserve the student's actual overshot reading!
          break;
        }

        newState = {
          ...newState,
          variables: { ...newState.variables, [effect.key]: effect.value },
        };
        break;
      }

      case 'incrementVariable': {
        const currentVal = newState.variables[effect.key] ?? 0;
        const newVal = Math.round((currentVal + effect.amount) * 1000) / 1000;
        newState = {
          ...newState,
          variables: { ...newState.variables, [effect.key]: newVal },
        };
        break;
      }

      case 'placeApparatus':
        newState = {
          ...newState,
          placedApparatus: { ...newState.placedApparatus, [effect.apparatusId]: effect.zoneId },
        };
        break;

      case 'setApparatusProp':
        newState = {
          ...newState,
          apparatusProps: {
            ...newState.apparatusProps,
            [effect.apparatusId]: {
              ...(newState.apparatusProps[effect.apparatusId] ?? {}),
              [effect.prop]: effect.value,
            },
          },
        };

        // If liquidLevel is reset to 0 (vessel cleaned, drained, or emptied), reset its mixture volume to 0 mL
        if (effect.prop === 'liquidLevel' && effect.value === 0) {
          if (newState.vesselMixtures?.[effect.apparatusId]) {
            newState = {
              ...newState,
              vesselMixtures: {
                ...newState.vesselMixtures,
                [effect.apparatusId]: createEmptyMixture(effect.apparatusId, 0),
              },
            };
          }
        }
        break;

      case 'addMistake':
        newState = {
          ...newState,
          mistakes: [...newState.mistakes, effect.message],
        };
        break;

      case 'advanceStep':
        // Handled separately after effects are applied
        break;

      case 'custom':
        // Custom functions are handled by the config's own logic
        // The engine provides a hook for these — see createExperimentReducer
        break;
    }
  }

  return newState;
}


// ── Interaction Matching ─────────────────────────────────────────

function appendCompletedActions(completed: string[], interaction: InteractionConfig): string[] {
  const toAdd: string[] = [];
  if (interaction.completesAction) toAdd.push(interaction.completesAction);
  if (interaction.completesActions && interaction.completesActions.length > 0) {
    toAdd.push(...interaction.completesActions);
  }
  if (toAdd.length === 0) return completed;
  const next = [...completed];
  for (const act of toAdd) {
    if (!next.includes(act)) next.push(act);
  }
  return next;
}

/**
 * Find all interactions that match a given trigger.
 */
function findMatchingInteractions(
  config: ExperimentConfig,
  triggerType: string,
  source?: string,
  target?: string,
  elementId?: string,
): InteractionConfig[] {
  return config.interactions.filter(interaction => {
    const t = interaction.trigger;
    switch (t.type) {
      case 'drop':
        return triggerType === 'drop' && t.source === source && t.target === target;
      case 'click':
        return triggerType === 'click' && t.elementId === elementId;
      case 'stopcock':
        return triggerType === 'stopcock' && t.apparatusId === source;
      default:
        return false;
    }
  });
}


// ── Step Advancement ─────────────────────────────────────────────

/**
 * Check if the current step's required actions are all completed,
 * and if so, advance to the next step.
 */
function checkStepAdvancement(
  config: ExperimentConfig,
  state: ExperimentState,
): ExperimentState {
  const currentStep = config.steps[state.currentStepIndex];
  if (!currentStep) return state;

  // Check if all required actions for this step are completed
  const allCompleted = currentStep.requiredActions.every(
    actionId => state.completedActions.includes(actionId)
  );

  if (!allCompleted) return state;

  // Step is complete — advance based on advanceMode
  if (currentStep.advanceMode === 'button') {
    // Don't auto-advance; wait for explicit ADVANCE_STEP action
    return state;
  }

  // Auto-advance to next step
  return advanceToNextStep(config, state);
}

function advanceToNextStep(
  config: ExperimentConfig,
  state: ExperimentState,
): ExperimentState {
  const nextIndex = state.currentStepIndex + 1;

  if (nextIndex >= config.steps.length) {
    // Experiment complete
    return { ...state, finished: true };
  }

  const nextStep = config.steps[nextIndex];
  const prevStepId = config.steps[state.currentStepIndex].id;
  const stepAction = `_step_${prevStepId}`;
  return {
    ...state,
    currentStepIndex: nextIndex,
    currentStepId: nextStep.id,
    variables: { ...state.variables, stopcockOpen: 0 },
    completedActions: state.completedActions.includes(stepAction)
      ? state.completedActions
      : [...state.completedActions, stepAction],
  };
}


/**
 * Build an accurate acidic water sample VesselMixture for water-acidity
 * (0.48 mM strong mineral acid H⁺ + 0.60 mM carbonic acid H₂CO₃).
 */
function mixWaterAciditySample(
  currentMix: VesselMixture,
  sampleVolumeMl: number,
): VesselMixture {
  const updatedMoles = { ...currentMix.moles };
  updatedMoles['h2o'] = (updatedMoles['h2o'] ?? 0) + (sampleVolumeMl * 1.0) / 18.015;
  updatedMoles['mineral_acid'] = (updatedMoles['mineral_acid'] ?? 0) + (sampleVolumeMl / 1000) * 0.00048;
  updatedMoles['h2co3'] = (updatedMoles['h2co3'] ?? 0) + (sampleVolumeMl / 1000) * 0.00060;

  const totalVolumeMl = currentMix.volumeMl + sampleVolumeMl;
  const pH = computeMixturePH(updatedMoles, totalVolumeMl);
  const appearance = computeMixtureAppearance(updatedMoles, currentMix.precipitateGrams, pH, totalVolumeMl);

  return {
    ...currentMix,
    volumeMl: totalVolumeMl,
    pH,
    moles: updatedMoles,
    dominantColor: appearance.color,
    opacity: appearance.opacity > 0 ? appearance.opacity : 0.45,
  };
}

/**
 * Guard helper for water-acidity titration: prevents dispensing before sample/indicator setup
 * and between Part A endpoint and Part B indicator addition.
 */
function getWaterAcidityTitrationBlockMessage(state: ExperimentState): string | null {
  if (
    !state.flags['flaskPlaced'] ||
    !state.flags['waterAdded'] ||
    !state.flags['sampleDechlorinated'] ||
    !state.flags['methylOrangeAdded']
  ) {
    return 'Complete setup first: place the flask, add 100 mL water sample, dechlorinate with Na₂S₂O₃, and add Methyl Orange before opening the burette.';
  }
  if (state.flags['moEndpointReached'] && !state.flags['phenolphthaleinAdded']) {
    return 'Part A endpoint reached! Click Continue to advance to Step 6 and add Phenolphthalein indicator before titrating Part B.';
  }
  return null;
}

/**
 * Compute smooth pre-endpoint visual color transitions for water-acidity.
 */
function getWaterAcidityFlaskVisual(
  flags: Record<string, boolean>,
  variables: Record<string, number>,
): { color?: string; label?: string } {
  const volY = variables['volumeY'] ?? 0;
  const volZ = variables['volumeZ'] ?? 0;

  if (flags['methylOrangeAdded'] && !flags['moEndpointReached']) {
    if (volY >= 2.1) {
      return { color: 'rgba(249, 115, 22, 0.68)', label: 'Acidic Water + MO (Orange Transition)' };
    }
    if (volY >= 1.5) {
      return { color: 'rgba(244, 92, 34, 0.68)', label: 'Acidic Water + MO (Red-Orange)' };
    }
    return { color: 'rgba(220, 38, 38, 0.68)' };
  }

  if (flags['phenolphthaleinAdded'] && !flags['phenolEndpointReached']) {
    if (volZ >= 4.9) {
      return { color: 'rgba(245, 165, 95, 0.66)', label: 'Water + Phenolphthalein (Approaching Endpoint)' };
    }
    return { color: 'rgba(250, 204, 21, 0.65)' };
  }

  return {};
}

/**
 * Populate acid-value-oil vegetable oil sample with 5.0 g (~5.4 mL) oil carrier and 0.35 mmol free fatty acid (R-COOH),
 * matching 3.50 mL of 0.1 N KOH at equivalence (Acid Value = 3.927 mg KOH/g).
 */
function mixAcidValueSample(
  currentMix: VesselMixture,
  oilVolumeMl: number = 5.4,
): VesselMixture {
  const updatedMoles = { ...currentMix.moles };
  updatedMoles['oil_sample'] = (updatedMoles['oil_sample'] ?? 0) + 5.0 / 282.0;
  updatedMoles['oleic_ffa'] = (updatedMoles['oleic_ffa'] ?? 0) + 0.00035;

  const totalVolumeMl = currentMix.volumeMl + oilVolumeMl;
  const pH = computeMixturePH(updatedMoles, totalVolumeMl);
  const appearance = computeMixtureAppearance(updatedMoles, currentMix.precipitateGrams, pH, totalVolumeMl);

  return {
    ...currentMix,
    volumeMl: totalVolumeMl,
    pH,
    moles: updatedMoles,
    dominantColor: appearance.color,
    opacity: appearance.opacity > 0 ? appearance.opacity : 0.78,
  };
}

/**
 * Enforce sample preparation, water bath warm-and-cool, and phenolphthalein addition before KOH titration.
 */
function getAcidValueTitrationBlockMessage(state: ExperimentState): string | null {
  if (!state.flags['flaskPlaced'] || !state.flags['oilWeighed'] || !state.flags['alcoholAdded']) {
    return 'Place the flask, add 5.0 g vegetable oil, and dissolve it in 50 mL neutral ethanol before titrating.';
  }
  if (!state.flags['sampleWarmed']) {
    return 'Place the Water Bath and warm & cool the oil–ethanol mixture (Step 6) before adding indicator and titrating.';
  }
  if (!state.flags['indicatorAdded']) {
    return 'Add 2–3 drops of Phenolphthalein indicator into the cooled flask before opening the burette stopcock.';
  }
  return null;
}

/**
 * Compute smooth pre-endpoint visual color transitions for acid-value-oil.
 */
function getAcidValueFlaskVisual(
  flags: Record<string, boolean>,
  variables: Record<string, number>,
): { color?: string; label?: string } {
  const vol = variables['kohVolume'] ?? 0;

  if (flags['indicatorAdded'] && !flags['endpointPink']) {
    if (vol >= 3.05) {
      return { color: 'rgba(249, 168, 175, 0.62)', label: 'Oil + Ethanol + Phenol (Pink Flash Near Endpoint)' };
    }
    return { color: 'rgba(250, 204, 21, 0.56)' };
  }

  return {};
}

/**
 * Enforce aliquot transfer and pale-straw-yellow starch gating for Winkler DO titration.
 */
function getWinklerTitrationBlockMessage(state: ExperimentState): string | null {
  if (!state.flags['aliquotTransferred']) {
    return 'Measure 200 mL liberated I₂ in the 250 mL measuring cylinder and pour it into the conical flask before titrating.';
  }
  if (state.flags['paleYellowReached'] && !state.flags['starchAdded']) {
    return 'Pale straw-yellow stage reached! Add 1–2 mL Starch Indicator into the conical flask before continuing the final titration.';
  }
  return null;
}

/**
 * Compute continuous visual color & label transitions across Stage A, Stage B, and Stage C of Winkler DO titration.
 */
function getWinklerFlaskVisual(
  flags: Record<string, boolean>,
  variables: Record<string, number>,
): { color?: string; label?: string } {
  const vol = variables['thiosulphateVolume'] ?? 0;

  if (!flags['aliquotTransferred']) {
    return {};
  }

  // Stage C: after starch addition (deep blue -> fading blue -> colorless at 7.8 mL)
  if (flags['starchAdded']) {
    if (flags['endpointColorless'] || vol >= 7.8) {
      return {
        color: 'rgba(224, 242, 254, 0.45)',
        label: `Colorless Endpoint (V₂ = ${vol.toFixed(2)} mL)`,
      };
    }
    if (vol >= 7.45) {
      return {
        color: 'rgba(96, 165, 250, 0.62)',
        label: 'Faint Blue — Add 0.02 N Na₂S₂O₃ Dropwise',
      };
    }
    if (vol >= 6.6) {
      return {
        color: 'rgba(37, 99, 235, 0.80)',
        label: 'Blue [I₂–Starch] — Swirling & Titrating',
      };
    }
    return {
      color: 'rgba(30, 58, 138, 0.95)',
      label: 'Deep Blue [I₂–Starch Complex]',
    };
  }

  // Stage A: golden-brown I₂ -> amber -> pale straw yellow (~5.5 mL)
  if (flags['paleYellowReached'] || vol >= 5.5) {
    return {
      color: 'rgba(253, 224, 71, 0.50)',
      label: 'Pale Straw Yellow — Add 1–2 mL Starch',
    };
  }
  if (vol >= 3.8) {
    return {
      color: 'rgba(250, 204, 21, 0.64)',
      label: 'Light Amber I₂ — Approaching Pale Yellow',
    };
  }
  if (vol >= 1.8) {
    return {
      color: 'rgba(234, 179, 8, 0.78)',
      label: 'Fading Amber I₂ — Keep Swirling',
    };
  }
  return {
    color: 'rgba(217, 119, 6, 0.88)',
    label: '200 mL Liberated I₂ Solution (Golden-Brown)',
  };
}

// ── Initial Mixture & State Factory ─────────────────────────────

/**
 * Create an accurate initial VesselMixture for an apparatus based on its config,
 * component type, and initial chemical contents.
 */
export function createInitialVesselMixture(
  app: ApparatusConfig,
  config?: ExperimentConfig,
  stateVariables?: Record<string, unknown>,
): VesselMixture {
  if (config?.id === 'water-acidity' && app.id === 'water-sample') {
    const sampleVol = (config.chemistry?.constants?.sampleVolume as number | undefined) ?? 100;
    const baseMix = mixWaterAciditySample(createEmptyMixture(app.id, 0), sampleVol);
    return {
      ...baseMix,
      dominantColor: (app.initialProps?.liquidColor as string) || baseMix.dominantColor,
    };
  }
  if (config?.id === 'acid-value-oil' && app.id === 'oil-sample') {
    const baseMix = mixAcidValueSample(createEmptyMixture(app.id, 0), 5.4);
    return {
      ...baseMix,
      dominantColor: (app.initialProps?.liquidColor as string) || baseMix.dominantColor,
    };
  }
  const isReactionVessel = REACTION_VESSEL_COMPONENTS.includes(app.component);
  const initLevel = (app.initialProps?.liquidLevel as number) ?? 0;
  const explicitVol = (app.initialProps?.liquidVolume as number) ?? (app.initialProps?.volume as number);

  // If it's a reaction vessel with 0 level and no explicit volume, start empty (unless it's a pre-filled tube like lime water or metal sulfate)
  const isPrefilledVessel =
    app.id.includes('limewater') ||
    app.id.includes('also4') ||
    app.id.includes('znso4') ||
    app.id.includes('feso4') ||
    app.id.includes('cuso4') ||
    app.id.includes('beaker-cao') ||
    app.id.includes('tube-acetic') ||
    app.id.includes('tube-hcl') ||
    app.id.includes('tube-naoh');

  if (isReactionVessel && initLevel === 0 && !explicitVol && !isPrefilledVessel) {
    return createEmptyMixture(app.id, 0);
  }

  // Detect chemical species
  const addition = detectChemicalAddition(
    app.id,
    config,
    stateVariables ? ({ variables: stateVariables } as unknown as ExperimentState) : undefined,
  );
  const detectedSubstanceId =
    addition?.substanceId ??
    getChemicalSpecies(app.id)?.id ??
    getChemicalSpecies(app.label)?.id ??
    (app.initialProps?.label ? getChemicalSpecies(String(app.initialProps.label))?.id : undefined);

  if (!detectedSubstanceId) {
    const initVol = explicitVol ?? (initLevel > 0 ? Math.round(initLevel * 100) : 0);
    return createEmptyMixture(app.id, initVol);
  }

  const species = getChemicalSpecies(detectedSubstanceId);
  if (!species) {
    const initVol = explicitVol ?? (initLevel > 0 ? Math.round(initLevel * 100) : 0);
    return createEmptyMixture(app.id, initVol);
  }

  // Determine volume
  let volumeMl = explicitVol ?? addition?.volumeMl;
  if (!volumeMl || volumeMl <= 0) {
    if (app.component === 'ReagentBottle') {
      volumeMl = 100;
    } else if (app.component === 'WashBottle') {
      volumeMl = 250;
    } else if (app.component === 'Dropper') {
      volumeMl = 25;
    } else if (app.component === 'WatchGlass' || app.component === 'EvaporatingDish') {
      volumeMl = 10;
    } else if (isReactionVessel) {
      volumeMl = initLevel > 0 ? Math.round(initLevel * (app.component === 'TestTube' ? 25 : 100)) : 10;
    } else {
      volumeMl = 50;
    }
  }

  // Determine concentration
  const conc = addition?.molarity ?? species.commonConcentrationM ?? 0.1;

  // Build moles
  const moles: Record<string, number> = {};
  if (species.type === 'water') {
    moles['h2o'] = (volumeMl * 1.0) / 18.015;
  } else if (species.stateAtRoomTemp === 'liquid' && species.type === 'organic') {
    // Pure liquid (acetone, neutral_alcohol, cs2, liquid_sample_a)
    moles[species.id] = (volumeMl * species.density) / species.molarMass;
  } else if (species.stateAtRoomTemp === 'solid' && (addition?.massGrams || (!app.initialProps?.liquidColor && !app.initialProps?.liquidLevel))) {
    // Solid reagent (e.g. Zinc granules, Iron filings, CaCO3)
    const mass = addition?.massGrams ?? 5.0;
    moles[species.id] = mass / species.molarMass;
  } else {
    // Aqueous solution
    const soluteMoles = (volumeMl / 1000) * conc;
    moles[species.id] = soluteMoles;
    moles['h2o'] = (volumeMl * 1.0) / 18.015;
  }

  const pH = computeMixturePH(moles, volumeMl);
  const appearance = computeMixtureAppearance(moles, {}, pH, volumeMl);

  return {
    vesselId: app.id,
    volumeMl,
    temperatureC: 25.0,
    pH,
    moles,
    precipitateGrams: {},
    recentEvents: [],
    dominantColor: (app.initialProps?.liquidColor as string) || appearance.color || species.baseColor,
    opacity: appearance.opacity > 0 ? appearance.opacity : 0.75,
    effervescenceRate: 0,
    activeHazards: [...species.hazards],
  };
}

/**
 * Create the initial state for an experiment from its config.
 */
export function createInitialState(config: ExperimentConfig): ExperimentState {
  const generatedValues = config.generateInitialValues?.() ?? {};
  const initialVariables = { ...config.initialVariables, ...generatedValues };

  const initialApparatusProps: Record<string, Record<string, unknown>> = {};
  const initialVesselMixtures: Record<string, VesselMixture> = {};
  for (const app of config.apparatus) {
    if (app.initialProps) {
      initialApparatusProps[app.id] = { ...app.initialProps };
    }
    const canHoldMixture =
      REACTION_VESSEL_COMPONENTS.includes(app.component) ||
      ['ReagentBottle', 'WashBottle', 'Dropper'].includes(app.component) ||
      Boolean(detectChemicalAddition(app.id, config)) ||
      Boolean(getChemicalSpecies(app.id));

    if (canHoldMixture) {
      initialVesselMixtures[app.id] = createInitialVesselMixture(app, config, initialVariables);
    }
  }

  return {
    currentStepIndex: 0,
    currentStepId: config.steps[0]?.id ?? '',
    placedApparatus: {},
    completedActions: [],
    variables: initialVariables,
    flags: { ...config.initialFlags },
    animations: {},
    apparatusProps: initialApparatusProps,
    mistakes: [],
    studentAnswers: {},
    score: null,
    scoreBreakdown: null,
    finished: false,
    vesselMixtures: initialVesselMixtures,
    activeVesselInspectionId: null,
    activeAnimationInteractionId: null,
    activeAnimation: null,
  };
}


// ── Reducer Factory ──────────────────────────────────────────────

/**
 * Create a reducer function for a given experiment config.
 * Returns a standard React-compatible (state, action) => state function.
 */
export function createExperimentReducer(
  config: ExperimentConfig,
): (state: ExperimentState, action: ExperimentAction) => ExperimentState {

  return function experimentReducer(
    state: ExperimentState,
    action: ExperimentAction,
  ): ExperimentState {

    switch (action.type) {

      // ── Start / Reset ──
      case 'START_EXPERIMENT': {
        const initial = createInitialState(config);
        // Skip step 0 if it's a "select" type — jump to step 1
        if (config.steps[0]?.type === 'results' || config.steps.length === 0) {
          return initial;
        }
        return initial;
      }

      case 'RESET':
        return createInitialState(config);

      case 'SET_FLAG':
        return {
          ...state,
          flags: {
            ...state.flags,
            [action.payload.flag]: action.payload.value,
          },
        };

      case 'SET_VARIABLE':
        return {
          ...state,
          variables: {
            ...state.variables,
            [action.payload.key]: action.payload.value,
          },
        };

      // ── Drag & Drop ──
      case 'DROP_ITEM': {
        const { itemId, zoneId } = action.payload;

        // Find matching interactions
        const interactions = findMatchingInteractions(config, 'drop', itemId, zoneId);

        const isBuretteTarget = zoneId === 'burette-top-zone' || zoneId === 'burette-refill-zone' || zoneId === 'burette' || zoneId.includes('burette');
        const isTitrantItem = itemId.includes('titrant') || itemId.includes('edta') || itemId.includes('naoh') || itemId.includes('h2so4') || itemId.includes('koh') || itemId.includes('thiosulphate') || itemId.includes('agno3');
        const buretteNeedsRefill = state.flags.buretteEmpty === true || ((state.flags.buretteFilled === false || ((state.apparatusProps['burette']?.liquidLevel as number ?? 0) <= 0.05)) && (state.variables['volumeAdded'] ?? 0) > 0);
        const hasDedicatedRefillInteraction = interactions.some(i => i.id.includes('refill'));

        if ((interactions.length === 0 && (state.flags.buretteEmpty === true || state.flags.buretteFilled === false || ((state.apparatusProps['burette']?.liquidLevel as number ?? 0) <= 0.05))) || (state.flags.buretteEmpty === true && !hasDedicatedRefillInteraction && buretteNeedsRefill)) {
          // Universal burette refill check: If student dropped titrant to refill an empty or depleted burette
          if (isBuretteTarget && isTitrantItem) {
            const titrant = detectBuretteTitrant(config, state);
            const titrantColor = CHEMICAL_DATABASE[titrant.substanceId]?.baseColor || 'rgba(56, 189, 248, 0.45)';
            const refillAppProps = { ...state.apparatusProps };
            refillAppProps['burette'] = {
              ...(refillAppProps['burette'] ?? {}),
              liquidLevel: 1.0,
              liquidColor: titrantColor,
              label: `${titrant.substanceId ? titrant.substanceId.toUpperCase() : 'Titrant'} (0.00 mL)`,
            };

            const refilledVars: Record<string, number> = {
              ...state.variables,
              volumeAdded: 0,
              stopcockOpen: 0,
            };

            const titrationKeys = ['stdEdtaVolume', 'sampleEdtaVolume', 'kohVolume', 'thiosulphateVolume', 'volumeA', 'volumeB', 'volumeY', 'volumeZ', 'naohVolume', 'buretteReading'];
            for (const tk of titrationKeys) {
              if (refilledVars[tk] !== undefined && !state.flags['titrationDone'] && !state.flags['v1EndpointBlue'] && !state.flags['moEndpointReached'] && !state.flags['phenolEndpointReached']) {
                refilledVars[tk] = 0;
              }
            }

            return {
              ...state,
              variables: refilledVars,
              flags: {
                ...state.flags,
                buretteFilled: true,
                'burette-filled': true,
                buretteEmpty: false,
                buretteRefilled: true,
                isDropAnimating: false,
              },
              apparatusProps: refillAppProps,
              completedActions: [...new Set([...state.completedActions, 'fill-burette', 'refill-burette'])],
              animations: { ...state.animations, isPouring: true },
              activeAnimationInteractionId: null,
              activeAnimation: {
                type: 'pour',
                sourceApparatusId: itemId,
                targetZoneId: zoneId,
                color: titrantColor,
              },
              mistakes: [
                ...state.mistakes,
                '✓ Burette refilled with fresh titrant solution to 0.00 mL mark. Ready for accurate titration.',
              ],
            };
          }
        }

        if (interactions.length === 0) {
          // Check if student dropped a chemical reagent into a reaction vessel (unscripted experimentation)
          const chemAddition = detectChemicalAddition(itemId, config, state);
          const targetVessel = findTargetVesselId(zoneId, config, state);

          if (chemAddition && targetVessel) {
            const mixtures = { ...(state.vesselMixtures ?? {}) };
            const currentMix = mixtures[targetVessel] ?? createEmptyMixture(targetVessel);
            const updatedMix = mixChemicals(currentMix, chemAddition);
            mixtures[targetVessel] = updatedMix;

            const appSpec = config.apparatus.find(a => a.id === targetVessel);
            const newLevel = calculateVesselLevel(updatedMix.volumeMl, appSpec?.component);

            const latestEvent = updatedMix.recentEvents[0];
            const reactionMsg = latestEvent
              ? `🧪 Reaction: ${latestEvent.equation} (ΔT: +${latestEvent.deltaT.toFixed(1)}°C)`
              : `Added ${chemAddition.substanceId.toUpperCase()} to ${targetVessel}.`;

            const isDropper = itemId.includes('dropper') || itemId.includes('indicator');

            return {
              ...state,
              vesselMixtures: mixtures,
              animations: { ...state.animations, isPouring: true },
              activeAnimationInteractionId: null,
              activeAnimation: {
                type: isDropper ? 'drip' : 'pour',
                sourceApparatusId: itemId,
                targetZoneId: zoneId,
                color: updatedMix.dominantColor,
              },
              apparatusProps: {
                ...state.apparatusProps,
                [targetVessel]: {
                  ...(state.apparatusProps[targetVessel] ?? {}),
                  liquidColor: updatedMix.dominantColor,
                  liquidLevel: newLevel,
                  temperature: updatedMix.temperatureC,
                  pH: updatedMix.pH,
                  effervescenceRate: updatedMix.effervescenceRate,
                },
              },
              mistakes: [...state.mistakes, reactionMsg],
            };
          }

          // No interaction defined for this drop — check if zone accepts this item
          const zone = config.dropZones.find(z => z.id === zoneId);
          if (zone && !zone.accepts.includes(itemId)) {
            // Rejected drop — add mistake message
            const message = zone.rejectMessage ?? "That item doesn't belong there.";
            return { ...state, mistakes: [...state.mistakes, message] };
          }
          return state;
        }

        // Process matching interaction whose conditions are satisfied, or fallback to first
        const interaction =
          interactions.find(i => {
            if (i.guard && evaluateCondition(i.guard.condition, state)) return false;
            if (!i.conditions) return true;
            return i.conditions.every(c => evaluateCondition(c, state));
          }) ?? interactions[0];

        // Check conditions
        if (interaction.conditions) {
          const allConditionsMet = interaction.conditions.every(
            c => evaluateCondition(c, state)
          );
          if (!allConditionsMet) {
            if (interaction.blockMessage) {
              return {
                ...state,
                mistakes: [...state.mistakes, interaction.blockMessage],
              };
            }
            return state;
          }
        }

        // Check guard (reject if guard condition is TRUE)
        if (interaction.guard) {
          if (evaluateCondition(interaction.guard.condition, state)) {
            return {
              ...state,
              mistakes: [...state.mistakes, interaction.guard.message],
            };
          }
        }

        // Determine exact animation type and targets for FluidDynamicsLayer
        const animType = interaction.animation?.type ?? (itemId.includes('dropper') || itemId.includes('indicator') ? 'drip' : 'pour');
        const activeAnimObj = {
          type: animType,
          sourceApparatusId: interaction.trigger.type === 'drop' ? interaction.trigger.source : itemId,
          targetZoneId: interaction.trigger.type === 'drop' ? interaction.trigger.target : zoneId,
        };

        // Apply effects
        let newState: ExperimentState;

        if (interaction.animation?.effectsAfterAnimation) {
          // Start animation only — effects applied on ANIMATION_COMPLETE
          const animFlag = interaction.animation.animatingFlag ?? `_anim_${interaction.id}`;
          newState = {
            ...state,
            animations: { ...state.animations, [animFlag]: true },
            activeAnimationInteractionId: interaction.id,
            activeAnimation: activeAnimObj,
          };
        } else {
          // Apply effects immediately
          newState = applyEffects(state, interaction.effects);

          // Start animation if defined (but effects already applied)
          const animFlag = interaction.animation?.animatingFlag ?? (interaction.animation ? `_anim_${interaction.id}` : null);
          if (animFlag) {
            newState = {
              ...newState,
              animations: { ...newState.animations, [animFlag]: true },
              activeAnimationInteractionId: interaction.id,
              activeAnimation: activeAnimObj,
            };
          }
        }

        // Apply stoichiometry reaction solver and ensure liquid level is visibly updated for all experiments
        const chemAddition = detectChemicalAddition(itemId, config, state);
        const targetVessel = findTargetVesselId(zoneId, config, state);

        const emptiesVessel = interaction.effects?.some(
          e => e.type === 'setApparatusProp' && e.apparatusId === targetVessel && e.prop === 'liquidLevel' && e.value === 0
        );
        const deferChemForProperties =
          (config.id === 'properties-acids-bases' || config.id === 'types-of-reactions' || config.id === 'reactivity-of-metals' || config.id === 'properties-acetic-acid' || config.id === 'soap-cleaning-action' || config.id === 'chloride-mohr-method' || config.id === 'dissolved-oxygen-winkler') &&
          Boolean(interaction.animation?.effectsAfterAnimation);

        const skipSolidAdditionVolume =
          config.id === 'true-solution-colloid-suspension' && itemId !== 'water-bottle';

        if (!deferChemForProperties && !emptiesVessel && !skipSolidAdditionVolume && chemAddition && targetVessel && itemId !== targetVessel) {
          const mixtures = { ...(newState.vesselMixtures ?? {}) };
          const currentMix = mixtures[targetVessel] ?? createEmptyMixture(targetVessel, 0);
          const updatedMix =
            config.id === 'water-acidity' && itemId === 'water-sample'
              ? mixWaterAciditySample(currentMix, chemAddition.volumeMl ?? 100)
              : config.id === 'acid-value-oil' && itemId === 'oil-sample'
                ? mixAcidValueSample(currentMix, chemAddition.volumeMl ?? 5.4)
                : mixChemicals(currentMix, chemAddition);
          mixtures[targetVessel] = updatedMix;

          const appSpec = config.apparatus.find(a => a.id === targetVessel);
          const newLevel = calculateVesselLevel(
            updatedMix.volumeMl,
            appSpec?.component,
            getVesselMaxScaleMl(config, targetVessel)
          );

          // Check if interaction effects explicitly specify liquidLevel or liquidColor
          const explicitLevel = interaction.effects?.find(
            (e): e is Extract<InteractionEffect, { type: 'setApparatusProp' }> =>
              e.type === 'setApparatusProp' && e.apparatusId === targetVessel && e.prop === 'liquidLevel'
          );
          const explicitColor = interaction.effects?.find(
            (e): e is Extract<InteractionEffect, { type: 'setApparatusProp' }> =>
              e.type === 'setApparatusProp' && e.apparatusId === targetVessel && e.prop === 'liquidColor'
          );

          const finalLevel = explicitLevel ? (explicitLevel.value as number) : newLevel;
          const finalColor = explicitColor ? (explicitColor.value as string) : updatedMix.dominantColor;

          newState = {
            ...newState,
            vesselMixtures: mixtures,
            apparatusProps: {
              ...newState.apparatusProps,
              [targetVessel]: {
                ...(newState.apparatusProps[targetVessel] ?? {}),
                liquidColor: finalColor,
                liquidLevel: finalLevel,
                temperature: updatedMix.temperatureC,
                pH: updatedMix.pH,
                effervescenceRate: updatedMix.effervescenceRate,
              },
            },
          };
        } else if (!deferChemForProperties && config.id === 'properties-acids-bases' && interaction.id === 'act-pass-co2-limewater') {
          const mixtures = { ...(newState.vesselMixtures ?? {}) };
          const currentLime = mixtures['tube-limewater'] ?? createEmptyMixture('tube-limewater', 20);
          const updatedLime = mixChemicals(currentLime, { substanceId: 'co2', volumeMl: 10, molarity: 0.05 });
          mixtures['tube-limewater'] = updatedLime;
          newState = {
            ...newState,
            vesselMixtures: mixtures,
          };
        }

        // Mark action(s) as completed (deferred to ANIMATION_COMPLETE if effects are deferred)
        if ((interaction.completesAction || interaction.completesActions?.length) && !interaction.animation?.effectsAfterAnimation) {
          newState = {
            ...newState,
            completedActions: appendCompletedActions(newState.completedActions, interaction),
          };
        }

        // Check step advancement
        newState = checkStepAdvancement(config, newState);

        return newState;
      }

      // ── Click Interaction ──
      case 'CLICK_ELEMENT': {
        const { elementId } = action.payload;
        const interactions = findMatchingInteractions(config, 'click', undefined, undefined, elementId);

        if (interactions.length === 0) return state;

        // Process matching interaction whose conditions are satisfied, or fallback to first
        const interaction =
          interactions.find(i => {
            if (i.guard && evaluateCondition(i.guard.condition, state)) return false;
            if (!i.conditions) return true;
            return i.conditions.every(c => evaluateCondition(c, state));
          }) ?? interactions[0];

        // Check conditions
        if (interaction.conditions) {
          const allMet = interaction.conditions.every(c => evaluateCondition(c, state));
          if (!allMet) {
            if (interaction.blockMessage) {
              return { ...state, mistakes: [...state.mistakes, interaction.blockMessage] };
            }
            return state;
          }
        }

        // Check guard
        if (interaction.guard && evaluateCondition(interaction.guard.condition, state)) {
          return { ...state, mistakes: [...state.mistakes, interaction.guard.message] };
        }

        let newState: ExperimentState;

        const resolvedClickSource =
          config.id === 'soap-cleaning-action'
            ? (elementId.includes('shake') ? 'rubber-cork' : 'soap-dropper')
            : config.id === 'dissolved-oxygen-winkler' && elementId === 'pour-bod-to-cylinder'
              ? 'bod-bottle'
              : config.id === 'dissolved-oxygen-winkler' && elementId === 'pour-cylinder-to-flask'
                ? 'measuring-cylinder'
                : elementId;
        const resolvedClickTarget =
          config.id === 'soap-cleaning-action'
            ? (elementId.includes('soft') ? 'stand-slot-soft' : elementId.includes('hard') ? 'stand-slot-hard' : 'boiling-tube-zone')
            : config.id === 'dissolved-oxygen-winkler'
              ? (elementId === 'pour-bod-to-cylinder'
                  ? 'cylinder-bench-zone'
                  : elementId === 'pour-cylinder-to-flask'
                    ? 'flask-bench-zone'
                    : 'bod-bench-zone')
              : (config.id === 'properties-acetic-acid' && elementId === 'waft-odour' ? 'stand-slot-1' : 'boiling-tube-zone');

        if (interaction.animation?.effectsAfterAnimation) {
          const animFlag = interaction.animation.animatingFlag ?? `_anim_${interaction.id}`;
          newState = {
            ...state,
            animations: { ...state.animations, [animFlag]: true },
            activeAnimationInteractionId: interaction.id,
            activeAnimation: {
              type: interaction.animation.type,
              sourceApparatusId: resolvedClickSource,
              targetZoneId: resolvedClickTarget,
            },
          };
        } else {
          newState = applyEffects(state, interaction.effects);
          if (interaction.animation?.animatingFlag) {
            newState = {
              ...newState,
              animations: { ...newState.animations, [interaction.animation.animatingFlag]: true },
              activeAnimationInteractionId: interaction.id,
              activeAnimation: {
                type: interaction.animation.type,
                sourceApparatusId: resolvedClickSource,
                targetZoneId: resolvedClickTarget,
              },
            };
          }
        }

        if ((interaction.completesAction || interaction.completesActions?.length) && !interaction.animation?.effectsAfterAnimation) {
          newState = {
            ...newState,
            completedActions: appendCompletedActions(newState.completedActions, interaction),
          };
        }

        if (config.id === 'conductometric-titration' && action.payload.elementId === 'record-cond-reading') {
          const curVol = Math.round(((newState.variables['naohVolume'] as number) ?? 0) * 100) / 100;
          const curG = computeFormula('conductometricCurve', newState.variables);
          const curBridge = newState.apparatusProps['conductivity-bridge'] ?? {};
          const prevReadings = (curBridge.readings as Array<{ v: number; g: number }>) ?? [];
          const nextReadings = recordCondPointList(prevReadings, curVol, curG);
          const minG = Math.min(...nextReadings.map((p) => p.g));
          newState = {
            ...newState,
            variables: { ...newState.variables, conductance: curG, minConductance: minG },
            apparatusProps: {
              ...newState.apparatusProps,
              'conductivity-bridge': {
                ...curBridge,
                variables: { conductance: curG },
                readings: nextReadings,
              },
            },
          };
        }

        newState = checkStepAdvancement(config, newState);
        return newState;
      }

      // ── Stopcock (Continuous Flow) ──
      case 'SET_STOPCOCK': {
        const hasBurette = Boolean(
          config.apparatus.some(a => a.component === 'Burette') ||
          config.bench.backgroundElements?.some(b => b.component === 'Burette' || b.component === 'BuretteStand') ||
          Object.keys(state.placedApparatus).some(id => id.includes('burette')) ||
          config.steps.some(s => s.id === 'titrating' || s.id.includes('titrat'))
        );
        if (!hasBurette) return state;

        const currentBuretteLevel = (state.apparatusProps['burette']?.liquidLevel as number) ?? (state.flags.buretteFilled ? 1.0 : 0);
        const currentVolAdded = (state.variables['volumeAdded'] as number) ?? 0;
        const isBuretteFilled = Boolean(
          hasBurette &&
          currentBuretteLevel > 0.02 &&
          currentVolAdded < 49.9 &&
          state.flags.buretteEmpty !== true &&
          state.flags.buretteFilled !== false &&
          state.flags['burette-filled'] !== false &&
          (state.flags.buretteFilled === true || state.flags['burette-filled'] === true)
        );

        if (!isBuretteFilled && action.payload.openAmount > 0) {
          return {
            ...state,
            variables: { ...state.variables, stopcockOpen: 0 },
            mistakes: [
              ...state.mistakes,
              'Burette is empty! You have drained all titrant solution. Refill the burette to 0.00 mL with titrant before opening the stopcock.',
            ],
          };
        }

        if (config.id === 'ph-metric-titration' && action.payload.openAmount > 0 && (!state.flags['hclAdded'] || state.currentStepId !== 'titrate-naoh')) {
          return {
            ...state,
            variables: { ...state.variables, stopcockOpen: 0 },
            mistakes: [
              ...state.mistakes,
              'Complete setup, two-point calibration (pH 4.00 & 9.20), and add the 20 mL HCl sample (Step 6) before opening the burette stopcock.',
            ],
          };
        }

        if (config.id === 'conductometric-titration' && action.payload.openAmount > 0 && (!state.flags['condWaterAdded'] || !state.flags['cellImmersed'] || state.currentStepId !== 'titrate-naoh')) {
          return {
            ...state,
            variables: { ...state.variables, stopcockOpen: 0 },
            mistakes: [
              ...state.mistakes,
              'Complete apparatus setup, add 10 mL HCl + 40 mL conductivity water, and record initial conductance (Step 5) before titrating with NaOH.',
            ],
          };
        }

        if (config.id === 'water-acidity' && action.payload.openAmount > 0) {
          const blockMsg = getWaterAcidityTitrationBlockMessage(state);
          if (blockMsg) {
            return {
              ...state,
              variables: { ...state.variables, stopcockOpen: 0 },
              mistakes: [...state.mistakes, blockMsg],
            };
          }
        }

        if (config.id === 'acid-value-oil' && action.payload.openAmount > 0) {
          const blockMsg = getAcidValueTitrationBlockMessage(state);
          if (blockMsg) {
            return {
              ...state,
              variables: { ...state.variables, stopcockOpen: 0 },
              mistakes: [...state.mistakes, blockMsg],
            };
          }
        }

        if (config.id === 'dissolved-oxygen-winkler' && action.payload.openAmount > 0) {
          const blockMsg = getWinklerTitrationBlockMessage(state);
          if (blockMsg) {
            return {
              ...state,
              variables: { ...state.variables, stopcockOpen: 0 },
              mistakes: [...state.mistakes, blockMsg],
            };
          }
        }

        const openAmount = isBuretteFilled ? Math.max(0, Math.min(1, action.payload.openAmount)) : 0;
        return {
          ...state,
          variables: { ...state.variables, stopcockOpen: openAmount },
        };
      }

      case 'TICK_FLOW': {
        const hasBurette = Boolean(
          config.apparatus.some(a => a.component === 'Burette') ||
          config.bench.backgroundElements?.some(b => b.component === 'Burette' || b.component === 'BuretteStand') ||
          Object.keys(state.placedApparatus).some(id => id.includes('burette')) ||
          config.steps.some(s => s.id === 'titrating' || s.id.includes('titrat'))
        );
        if (!hasBurette) return state;

        const stopcockOpen = state.variables['stopcockOpen'] ?? 0;
        if (stopcockOpen <= 0) return state;

        if (config.id === 'ph-metric-titration' && (!state.flags['hclAdded'] || state.currentStepId !== 'titrate-naoh')) {
          return {
            ...state,
            variables: { ...state.variables, stopcockOpen: 0 },
            flags: { ...state.flags, isDropAnimating: false },
          };
        }

        if (config.id === 'conductometric-titration' && (!state.flags['condWaterAdded'] || state.currentStepId !== 'titrate-naoh')) {
          return {
            ...state,
            variables: { ...state.variables, stopcockOpen: 0 },
            flags: { ...state.flags, isDropAnimating: false },
          };
        }

        if (config.id === 'water-acidity') {
          const blockMsg = getWaterAcidityTitrationBlockMessage(state);
          if (blockMsg) {
            return {
              ...state,
              variables: { ...state.variables, stopcockOpen: 0 },
              flags: { ...state.flags, isDropAnimating: false },
            };
          }
        }

        if (config.id === 'acid-value-oil') {
          const blockMsg = getAcidValueTitrationBlockMessage(state);
          if (blockMsg) {
            return {
              ...state,
              variables: { ...state.variables, stopcockOpen: 0 },
              flags: { ...state.flags, isDropAnimating: false },
            };
          }
        }

        if (config.id === 'dissolved-oxygen-winkler') {
          const blockMsg = getWinklerTitrationBlockMessage(state);
          if (blockMsg) {
            return {
              ...state,
              variables: { ...state.variables, stopcockOpen: 0 },
              flags: { ...state.flags, isDropAnimating: false },
            };
          }
        }

        const currentBuretteLevel = (state.apparatusProps['burette']?.liquidLevel as number) ?? (state.flags.buretteFilled ? 1.0 : 0);
        const currentVolAdded = (state.variables['volumeAdded'] as number) ?? 0;
        const isBuretteFilled = Boolean(
          hasBurette &&
          currentBuretteLevel > 0.02 &&
          currentVolAdded < 49.9 &&
          state.flags.buretteEmpty !== true &&
          state.flags.buretteFilled !== false &&
          state.flags['burette-filled'] !== false &&
          (state.flags.buretteFilled === true || state.flags['burette-filled'] === true)
        );

        if (!isBuretteFilled) {
          return {
            ...state,
            variables: { ...state.variables, stopcockOpen: 0 },
            flags: { ...state.flags, isDropAnimating: false, buretteFilled: false, 'burette-filled': false, buretteEmpty: true },
          };
        }

        const maxFlowRate = state.variables['maxFlowRate'] ?? 0.08; // mL/s default (calibrated for slow, focused, high-precision titration)
        const deltaSeconds = action.payload.deltaMs / 1000;
        const rawFlowAmount = stopcockOpen * maxFlowRate * deltaSeconds;
        // For water-acidity and acid-value-oil, round tick flow to 4 decimals once so burette readings and stoichiometry match identically
        const useHighPrecision = config.id === 'water-acidity' || config.id === 'acid-value-oil';
        const flowAmount = useHighPrecision
          ? Math.round(rawFlowAmount * 10000) / 10000
          : rawFlowAmount;
        const volPrecision = useHighPrecision ? 10000 : 1000;
        const newVariables = { ...state.variables };
        const currentVolume = newVariables['volumeAdded'] ?? 0;

        const newVolume = Math.round((currentVolume + flowAmount) * volPrecision) / volPrecision;
        newVariables['volumeAdded'] = newVolume;

        // Dynamically update receiving vessel's liquid level & burette's level!
        const buretteLevel = Math.max(0, Math.min(1.0, (50 - newVolume) / 50));

        // If burette runs dry (50 mL capacity reached or liquid depleted), stop flowing immediately and require refill!
        if (newVolume >= 50 || buretteLevel <= 0.01) {
          const emptyProps = { ...state.apparatusProps };
          emptyProps['burette'] = {
            ...(emptyProps['burette'] ?? {}),
            liquidLevel: 0,
            label: 'Burette (EMPTY - Refill to 0.00 mL Required)',
          };

          const drainMistakeMsg = 'Burette is completely empty! All titrant solution has been drained. You must refill the burette with titrant to 0.00 mL to take accurate titration readings.';
          const updatedMistakes = state.mistakes.includes(drainMistakeMsg)
            ? state.mistakes
            : [...state.mistakes, drainMistakeMsg];

          // Unset 'fill-burette' from completed actions so student must refill before completing step
          const updatedCompletedActions = state.completedActions.filter(a => a !== 'fill-burette');

          return {
            ...state,
            variables: {
              ...newVariables,
              stopcockOpen: 0,
              volumeAdded: 50,
            },
            flags: {
              ...state.flags,
              buretteFilled: false,
              'burette-filled': false,
              buretteEmpty: true,
              isDropAnimating: false,
            },
            apparatusProps: emptyProps,
            completedActions: updatedCompletedActions,
            mistakes: updatedMistakes,
          };
        }

        // Automatically increment specific experiment titration volume variables if they exist in variables
        const titrationKeys = [
          'kohVolume',
          'stdEdtaVolume',
          'sampleEdtaVolume',
          'volumeA',
          'volumeB',
          'volumeY',
          'volumeZ',
          'thiosulphateVolume',
          'naohVolume',
          'buretteReading',
        ];
        for (const key of titrationKeys) {
          if (newVariables[key] !== undefined) {
            // Guard against advancing subsequent titration variables before their step
            if (key === 'stdEdtaVolume' && state.flags['flaskCleared']) continue;
            if (key === 'sampleEdtaVolume' && (!state.flags['v1EndpointBlue'] || !state.flags['buretteRefilled'])) continue;
            if (key === 'volumeA' && state.flags['methylOrangeAdded']) continue;
            if (key === 'volumeB' && (!state.flags['pEndpointReached'] || !state.flags['methylOrangeAdded'])) continue;
            if (key === 'volumeY' && (!state.flags['methylOrangeAdded'] || state.flags['moEndpointReached'] || state.flags['phenolphthaleinAdded'])) continue;
            if (key === 'volumeZ') {
              if (!state.flags['moEndpointReached'] || !state.flags['phenolphthaleinAdded']) continue;
              if ((newVariables['volumeZ'] as number) === 0) {
                newVariables['volumeZ'] = newVariables['volumeY'] ?? newVariables['volumeAdded'] ?? 0;
              }
            }

            newVariables[key] = Math.round(((newVariables[key] as number) + flowAmount) * volPrecision) / volPrecision;
          }
        }

        // Live potentiometric pH curve and conductometric titration updates as titrant drops
        if (state.flags['hclAdded'] && (config.id.includes('ph-metric') || config.continuousUpdates?.some(u => u.customFn === 'phTitrationCurve'))) {
          const currentPH = computeFormula('phTitrationCurve', newVariables);
          newVariables['pH'] = currentPH;
          newVariables['phReading'] = currentPH;
        } else if (state.flags['acidAdded'] && (config.id.includes('conductometric') || config.continuousUpdates?.some(u => u.customFn === 'conductometricCurve'))) {
          const currentCond = computeFormula('conductometricCurve', newVariables);
          newVariables['conductance'] = currentCond;
        }

        const apparatusProps = { ...state.apparatusProps };
        apparatusProps['burette'] = {
          ...(apparatusProps['burette'] ?? {}),
          liquidLevel: buretteLevel,
        };

        const receivingVesselId =
          findTargetVesselId('flask-mouth-zone', config, state) ??
          findTargetVesselId('flask-sample-zone', config, state) ??
          findTargetVesselId('beaker-mouth-zone', config, state) ??
          findTargetVesselId('stirrer-plate-zone', config, state) ??
          findTargetVesselId('beaker-zone', config, state) ??
          config.apparatus.find(a => ['ConicalFlask', 'Beaker'].includes(a.component))?.id ??
          'flask';

        if (receivingVesselId === 'beaker' && apparatusProps['beaker'] && (state.flags['hclAdded'] || state.flags['condWaterAdded'])) {
          const currentNaOH = (newVariables['naohVolume'] as number) ?? (newVariables['volumeAdded'] as number) ?? 0;
          apparatusProps['beaker'] = {
            ...apparatusProps['beaker'],
            liquidLevel: Math.min(0.75, 0.45 + (currentNaOH / 40) * 0.28),
          };
        }

        if (config.id === 'conductometric-titration' && state.flags['condWaterAdded'] && newVariables['conductance'] !== undefined) {
          const curVol = Math.round(((newVariables['naohVolume'] as number) ?? newVolume) * 100) / 100;
          const prevVol = Math.round(((state.variables['naohVolume'] as number) ?? currentVolume) * 100) / 100;
          const curG = newVariables['conductance'] as number;
          const curBridge = apparatusProps['conductivity-bridge'] ?? {};
          const existingReadings = ((curBridge.readings as Array<{ v: number; g: number }>) ?? []);
          let nextReadings = existingReadings;
          // Auto-record every 2.0 mL milestone cleanly during continuous burette flow
          if (Math.floor(curVol / 2) > Math.floor(prevVol / 2) || (prevVol < 10.0 && curVol >= 10.0)) {
            const milestoneV = prevVol < 10.0 && curVol >= 10.0 ? 10.0 : Math.floor(curVol / 2) * 2;
            const milestoneG = computeFormula('conductometricCurve', { ...newVariables, naohVolume: milestoneV });
            nextReadings = recordCondPointList(existingReadings, milestoneV, milestoneG);
          }
          const minG = nextReadings.length > 0 ? Math.min(...nextReadings.map((p) => p.g)) : curG;
          newVariables['minConductance'] = minG;
          apparatusProps['conductivity-bridge'] = {
            ...curBridge,
            variables: { conductance: curG },
            readings: nextReadings,
          };
        }

        if (config.id === 'water-acidity' && receivingVesselId === 'conical-flask' && apparatusProps['conical-flask']) {
          const visual = getWaterAcidityFlaskVisual(state.flags, newVariables);
          const totalFlaskVol = (newVariables['sampleVolume'] ?? 100) + (newVariables['volumeZ'] || newVariables['volumeY'] || newVolume);
          const nextFlaskProps: Record<string, unknown> = {
            ...apparatusProps['conical-flask'],
            liquidLevel: Math.min(0.95, Math.round((totalFlaskVol / 200) * 1000) / 1000),
          };
          if (visual.color) nextFlaskProps.liquidColor = visual.color;
          if (visual.label) nextFlaskProps.label = visual.label;
          apparatusProps['conical-flask'] = nextFlaskProps;
        }

        if (config.id === 'acid-value-oil' && receivingVesselId === 'conical-flask' && apparatusProps['conical-flask']) {
          const visual = getAcidValueFlaskVisual(state.flags, newVariables);
          const totalFlaskVol = 55.4 + (newVariables['kohVolume'] ?? newVolume);
          const nextFlaskProps: Record<string, unknown> = {
            ...apparatusProps['conical-flask'],
            liquidLevel: Math.min(0.95, Math.round((totalFlaskVol / 200) * 1000) / 1000),
          };
          if (visual.color) nextFlaskProps.liquidColor = visual.color;
          if (visual.label) nextFlaskProps.label = visual.label;
          apparatusProps['conical-flask'] = nextFlaskProps;
        }

        let winklerStopcockOverride: number | null = null;
        let winklerPaleReachedNow = false;
        if (config.id === 'dissolved-oxygen-winkler' && receivingVesselId === 'conical-flask' && apparatusProps['conical-flask']) {
          const v1 = newVariables['initialBuretteReading'] ?? 0;
          const v2Reading = Math.round((v1 + newVolume) * 1000) / 1000;
          const actualTitre = Math.round(Math.max(0, v2Reading - v1) * 1000) / 1000;
          newVariables['finalBuretteReading'] = v2Reading;
          newVariables['titreVolume'] = actualTitre;
          newVariables['thiosulphateVolume'] = actualTitre;
          const vThio = actualTitre;
          newVariables['dissolvedOxygen'] = computeFormula('dissolvedOxygenWinkler', newVariables);
          if (!state.flags['paleYellowReached'] && vThio >= 5.5) {
            winklerPaleReachedNow = true;
            winklerStopcockOverride = 0;
            newVariables['stopcockOpen'] = 0;
          }
          const nextFlagsForVisual = winklerPaleReachedNow
            ? { ...state.flags, paleYellowReached: true }
            : state.flags;
          const visual = getWinklerFlaskVisual(nextFlagsForVisual, newVariables);
          const starchVol = state.flags['starchAdded'] ? 1.5 : 0;
          const totalFlaskVol = 200 + starchVol + vThio;
          const nextFlaskProps: Record<string, unknown> = {
            ...apparatusProps['conical-flask'],
            liquidLevel: Math.min(0.95, Math.round((totalFlaskVol / 250) * 1000) / 1000),
          };
          if (visual.color) nextFlaskProps.liquidColor = visual.color;
          if (visual.label) nextFlaskProps.label = visual.label;
          apparatusProps['conical-flask'] = nextFlaskProps;
        }

        const mixtures = { ...(state.vesselMixtures ?? {}) };
        if (receivingVesselId) {
          const titrant = detectBuretteTitrant(config, state);
          const currentMix = mixtures[receivingVesselId] ?? createEmptyMixture(receivingVesselId, 0);
          const updatedMix = mixChemicals(currentMix, {
            substanceId: titrant.substanceId,
            volumeMl: flowAmount,
            molarity: titrant.molarity,
          });
          mixtures[receivingVesselId] = updatedMix;

          const maxScaleMl = getVesselMaxScaleMl(config, receivingVesselId);
          if (maxScaleMl && apparatusProps[receivingVesselId]) {
            const appSpec = config.apparatus.find(a => a.id === receivingVesselId);
            apparatusProps[receivingVesselId] = {
              ...apparatusProps[receivingVesselId],
              liquidLevel: calculateVesselLevel(updatedMix.volumeMl, appSpec?.component, maxScaleMl),
            };
          }
        }

        let newStateResult: ExperimentState = {
          ...state,
          variables: newVariables,
          apparatusProps,
          vesselMixtures: mixtures,
          flags: {
            ...state.flags,
            ...(winklerPaleReachedNow ? { paleYellowReached: true } : {}),
            isDropAnimating: (winklerStopcockOverride ?? stopcockOpen) > 0,
          },
        };

        // Track unswirled titrant addition during flow
        const isCurrentlySwirling = Boolean(newStateResult.flags['swirling'] || newStateResult.flags['stirring']);
        if (stopcockOpen > 0 && !isCurrentlySwirling) {
          const prevUnswirled = (newStateResult.variables['unswirledVolume'] as number) ?? 0;
          const newUnswirled = prevUnswirled + flowAmount;
          newVariables['unswirledVolume'] = newUnswirled;
          if (newUnswirled > 1.2 && !newStateResult.flags['titratedWithoutSwirling']) {
            newStateResult.flags['titratedWithoutSwirling'] = true;
            const swirlPenaltyMsg = 'Titration performed without continuous swirling: Flask was not agitated while dispensing titrant, leading to localized concentration errors.';
            if (!newStateResult.mistakes.includes(swirlPenaltyMsg)) {
              newStateResult.mistakes = [...newStateResult.mistakes, swirlPenaltyMsg];
            }
          }
        }

        // Check if any burette-driven titration interactions (e.g. endpoint color transitions) have their conditions met
        for (const inter of config.interactions) {
          if (
            inter.trigger.type === 'drop' &&
            (inter.trigger.source === 'burette' || inter.trigger.source === 'micro-burette') &&
            inter.completesAction &&
            !newStateResult.completedActions.includes(inter.completesAction)
          ) {
            // Guard: Cannot trigger a titration endpoint if the burette ran out of solution or is empty!
            const buretteHasSolution = (newStateResult.apparatusProps['burette']?.liquidLevel as number ?? 0) > 0.02 &&
              newStateResult.flags.buretteFilled !== false &&
              newStateResult.flags.buretteEmpty !== true;

            if (!buretteHasSolution) {
              continue;
            }

            const conditionsMet = !inter.conditions || inter.conditions.every(c => evaluateCondition(c, newStateResult));
            const guardTriggered = inter.guard && evaluateCondition(inter.guard.condition, newStateResult);
            if (conditionsMet && !guardTriggered) {
              const isFastFlow = stopcockOpen >= 0.75;
              const notSwirled = !newStateResult.flags['swirling'] && !newStateResult.flags['stirring'];

              // Detect overshoot against condition target
              const varCondition = inter.conditions?.find(c => c.type === 'variable' && (c.op === '>=' || c.op === '>'));
              let overshootMl = 0;
              if (varCondition && varCondition.type === 'variable') {
                const actualVal = (newStateResult.variables[varCondition.key] as number) ?? 0;
                const idealVal = varCondition.value;
                if (actualVal > idealVal + 0.08 || isFastFlow) {
                  overshootMl = Math.max(0.15, Math.round((actualVal - idealVal) * 100) / 100);
                }
              }

              newStateResult = applyEffects(newStateResult, inter.effects);
              let updatedMistakes = [...newStateResult.mistakes];
              let updatedFlags = { ...newStateResult.flags };
              let updatedVars = { ...newStateResult.variables };

              if (config.id !== 'conductometric-titration' && (overshootMl > 0 || isFastFlow)) {
                const finalOvershoot = overshootMl || 0.25;
                updatedFlags['titrationOvershot'] = true;
                updatedVars['titrationOvershootMl'] = finalOvershoot;
                const overshootMsg = `Rapid titrant addition (overshot by +${finalOvershoot.toFixed(2)} mL): Burette stopcock was open at high flow without dropwise control, missing the perfect endpoint.`;
                if (!updatedMistakes.includes(overshootMsg)) {
                  updatedMistakes.push(overshootMsg);
                }

                // Visual consequence: solution color shifts to intense over-titrated shade
                if (receivingVesselId && newStateResult.apparatusProps[receivingVesselId]?.liquidColor) {
                  const currCol = String(newStateResult.apparatusProps[receivingVesselId].liquidColor);
                  const isPinkish = currCol.includes('244, 114, 182') || currCol.includes('244, 114, 160') || currCol.includes('pink') || currCol.includes('245, 158, 11');
                  const isBluish = currCol.includes('14, 165, 233') || currCol.includes('56, 189, 248') || currCol.includes('blue');

                  const overColor = isPinkish
                    ? 'rgba(190, 24, 93, 0.96)' // Deep over-titrated magenta
                    : isBluish
                      ? 'rgba(91, 33, 182, 0.95)' // Deep over-titrated purple-indigo
                      : currCol;

                  const existingLabel = newStateResult.apparatusProps[receivingVesselId].label || 'Endpoint';
                  newStateResult.apparatusProps[receivingVesselId] = {
                    ...newStateResult.apparatusProps[receivingVesselId],
                    liquidColor: overColor,
                    label: `${existingLabel} (Overshot +${finalOvershoot.toFixed(2)} mL)`,
                  };
                }
              }

              if (notSwirled && !updatedFlags['titratedWithoutSwirling']) {
                updatedFlags['titratedWithoutSwirling'] = true;
                const swirlPenaltyMsg = 'Titration performed without continuous swirling: Flask was not agitated while dispensing titrant, leading to localized concentration errors.';
                if (!updatedMistakes.includes(swirlPenaltyMsg)) {
                  updatedMistakes.push(swirlPenaltyMsg);
                }
              }

              newStateResult = {
                ...newStateResult,
                variables: updatedVars,
                flags: updatedFlags,
                mistakes: updatedMistakes,
                completedActions: [...newStateResult.completedActions, inter.completesAction],
              };
            }
          }
        }

        // Post-endpoint overshoot detection for water-acidity when titrant continues past Z = 5.4 mL
        if (config.id === 'water-acidity' && newStateResult.flags['phenolEndpointReached']) {
          const volZ = newStateResult.variables['volumeZ'] ?? 0;
          if (volZ > 5.65 && !newStateResult.flags['titrationOvershot']) {
            const overshoot = Math.round((volZ - 5.4) * 100) / 100;
            newStateResult = {
              ...newStateResult,
              flags: { ...newStateResult.flags, titrationOvershot: true },
              variables: { ...newStateResult.variables, titrationOvershootMl: overshoot },
              mistakes: [
                ...newStateResult.mistakes,
                `Rapid titrant addition (overshot by +${overshoot.toFixed(2)} mL): Close the stopcock as soon as faint pink persists.`,
              ],
              apparatusProps: {
                ...newStateResult.apparatusProps,
                'conical-flask': {
                  ...(newStateResult.apparatusProps['conical-flask'] ?? {}),
                  liquidColor: 'rgba(190, 24, 93, 0.88)',
                  label: `Total Acidity Endpoint Overshot (+${overshoot.toFixed(2)} mL)`,
                },
              },
            };
          }
        }

        // Post-endpoint overshoot detection for acid-value-oil when titrant continues past V = 3.5 mL
        if (config.id === 'acid-value-oil' && newStateResult.flags['endpointPink']) {
          const kohV = newStateResult.variables['kohVolume'] ?? 0;
          if (kohV > 3.75 && !newStateResult.flags['titrationOvershot']) {
            const overshoot = Math.round((kohV - 3.5) * 100) / 100;
            newStateResult = {
              ...newStateResult,
              flags: { ...newStateResult.flags, titrationOvershot: true },
              variables: { ...newStateResult.variables, titrationOvershootMl: overshoot },
              mistakes: [
                ...newStateResult.mistakes,
                `Rapid KOH addition (overshot by +${overshoot.toFixed(2)} mL): Close the stopcock as soon as faint permanent pink persists.`,
              ],
              apparatusProps: {
                ...newStateResult.apparatusProps,
                'conical-flask': {
                  ...(newStateResult.apparatusProps['conical-flask'] ?? {}),
                  liquidColor: 'rgba(190, 24, 93, 0.88)',
                  label: `Endpoint Overshot (+${overshoot.toFixed(2)} mL KOH)`,
                },
              },
            };
          }
        }

        // Post-endpoint overshoot detection for dissolved-oxygen-winkler when titrant continues past V₂ = 7.8 mL
        if (config.id === 'dissolved-oxygen-winkler' && newStateResult.flags['endpointColorless']) {
          const vThio = newStateResult.variables['thiosulphateVolume'] ?? 0;
          if (vThio > 8.1 && !newStateResult.flags['titrationOvershot']) {
            const overshoot = Math.round((vThio - 7.8) * 100) / 100;
            newStateResult = {
              ...newStateResult,
              flags: { ...newStateResult.flags, titrationOvershot: true },
              variables: { ...newStateResult.variables, titrationOvershootMl: overshoot },
              mistakes: [
                ...newStateResult.mistakes,
                `Excess Na₂S₂O₃ added past endpoint (overshot by +${overshoot.toFixed(2)} mL): Close the stopcock immediately as soon as the deep blue colour disappears.`,
              ],
              apparatusProps: {
                ...newStateResult.apparatusProps,
                'conical-flask': {
                  ...(newStateResult.apparatusProps['conical-flask'] ?? {}),
                  label: `Endpoint Overshot (V₂ = ${vThio.toFixed(2)} mL, +${overshoot.toFixed(2)} mL)`,
                },
              },
            };
          }
        }

        return newStateResult;
      }

      // ── Single Discrete Drop Addition (+0.05 mL) ──
      case 'ADD_SINGLE_DROP': {
        const hasBurette = Boolean(
          config.apparatus.some(a => a.component === 'Burette') ||
          config.bench.backgroundElements?.some(b => b.component === 'Burette' || b.component === 'BuretteStand') ||
          Object.keys(state.placedApparatus).some(id => id.includes('burette')) ||
          config.steps.some(s => s.id === 'titrating' || s.id.includes('titrat'))
        );
        if (!hasBurette) return state;

        const currentBuretteLevel = (state.apparatusProps['burette']?.liquidLevel as number) ?? (state.flags.buretteFilled ? 1.0 : 0);
        const currentVolAdded = (state.variables['volumeAdded'] as number) ?? 0;
        const isBuretteFilled = Boolean(
          hasBurette &&
          currentBuretteLevel > 0.02 &&
          currentVolAdded < 49.9 &&
          state.flags.buretteEmpty !== true &&
          state.flags.buretteFilled !== false &&
          state.flags['burette-filled'] !== false &&
          (state.flags.buretteFilled === true || state.flags['burette-filled'] === true)
        );

        if (!isBuretteFilled) {
          return {
            ...state,
            mistakes: [...state.mistakes, 'Burette is empty! You have drained all titrant solution. Refill the burette to 0.00 mL with titrant before dispensing drops.'],
          };
        }

        if (config.id === 'ph-metric-titration' && (!state.flags['hclAdded'] || state.currentStepId !== 'titrate-naoh')) {
          return {
            ...state,
            mistakes: [
              ...state.mistakes,
              'Complete setup, two-point calibration (pH 4.00 & 9.20), and add the 20 mL HCl sample (Step 6) before dispensing NaOH drops.',
            ],
          };
        }

        if (config.id === 'conductometric-titration' && (!state.flags['condWaterAdded'] || !state.flags['cellImmersed'] || state.currentStepId !== 'titrate-naoh')) {
          return {
            ...state,
            mistakes: [
              ...state.mistakes,
              'Complete apparatus setup, add 10 mL HCl + 40 mL conductivity water, and record initial conductance (Step 5) before dispensing NaOH.',
            ],
          };
        }

        if (config.id === 'water-acidity') {
          const blockMsg = getWaterAcidityTitrationBlockMessage(state);
          if (blockMsg) {
            return {
              ...state,
              mistakes: [...state.mistakes, blockMsg],
            };
          }
        }

        if (config.id === 'acid-value-oil') {
          const blockMsg = getAcidValueTitrationBlockMessage(state);
          if (blockMsg) {
            return {
              ...state,
              mistakes: [...state.mistakes, blockMsg],
            };
          }
        }

        if (config.id === 'dissolved-oxygen-winkler') {
          const blockMsg = getWinklerTitrationBlockMessage(state);
          if (blockMsg) {
            return {
              ...state,
              mistakes: [...state.mistakes, blockMsg],
            };
          }
        }

        const dropVol = action.payload?.dropVolumeMl ?? 0.05; // 0.05 mL standard analytical drop
        const newVariables = { ...state.variables };
        const currentVolume = newVariables['volumeAdded'] ?? 0;
        if (currentVolume >= 50) return state;

        const newVolume = Math.round((currentVolume + dropVol) * 1000) / 1000;
        newVariables['volumeAdded'] = newVolume;

        const titrationKeys = [
          'kohVolume',
          'stdEdtaVolume',
          'sampleEdtaVolume',
          'volumeA',
          'volumeB',
          'volumeY',
          'volumeZ',
          'thiosulphateVolume',
          'naohVolume',
          'buretteReading',
        ];
        for (const key of titrationKeys) {
          if (newVariables[key] !== undefined) {
            if (key === 'stdEdtaVolume' && state.flags['flaskCleared']) continue;
            if (key === 'sampleEdtaVolume' && (!state.flags['v1EndpointBlue'] || !state.flags['buretteRefilled'])) continue;
            if (key === 'volumeA' && state.flags['methylOrangeAdded']) continue;
            if (key === 'volumeB' && (!state.flags['pEndpointReached'] || !state.flags['methylOrangeAdded'])) continue;
            if (key === 'volumeY' && (!state.flags['methylOrangeAdded'] || state.flags['moEndpointReached'] || state.flags['phenolphthaleinAdded'])) continue;
            if (key === 'volumeZ') {
              if (!state.flags['moEndpointReached'] || !state.flags['phenolphthaleinAdded']) continue;
              if ((newVariables['volumeZ'] as number) === 0) {
                newVariables['volumeZ'] = newVariables['volumeY'] ?? newVariables['volumeAdded'] ?? 0;
              }
            }

            newVariables[key] = Math.round(((newVariables[key] as number) + dropVol) * 1000) / 1000;
          }
        }

        // Live potentiometric pH curve and conductometric titration updates on discrete drop addition
        if (state.flags['hclAdded'] && (config.id.includes('ph-metric') || config.continuousUpdates?.some(u => u.customFn === 'phTitrationCurve'))) {
          const currentPH = computeFormula('phTitrationCurve', newVariables);
          newVariables['pH'] = currentPH;
          newVariables['phReading'] = currentPH;
        } else if (state.flags['acidAdded'] && (config.id.includes('conductometric') || config.continuousUpdates?.some(u => u.customFn === 'conductometricCurve'))) {
          const currentCond = computeFormula('conductometricCurve', newVariables);
          newVariables['conductance'] = currentCond;
        }

        const buretteLevel = Math.max(0, Math.min(1.0, (50 - newVolume) / 50));

        // If burette runs dry on drop addition, stop and require refill!
        if (newVolume >= 50 || buretteLevel <= 0.01) {
          const emptyProps = { ...state.apparatusProps };
          emptyProps['burette'] = {
            ...(emptyProps['burette'] ?? {}),
            liquidLevel: 0,
            label: 'Burette (EMPTY - Refill to 0.00 mL Required)',
          };

          const drainMistakeMsg = 'Burette is completely empty! All titrant solution has been drained. You must refill the burette with titrant to 0.00 mL to take accurate titration readings.';
          const updatedMistakes = state.mistakes.includes(drainMistakeMsg)
            ? state.mistakes
            : [...state.mistakes, drainMistakeMsg];

          const updatedCompletedActions = state.completedActions.filter(a => a !== 'fill-burette');

          return {
            ...state,
            variables: {
              ...newVariables,
              stopcockOpen: 0,
              volumeAdded: 50,
            },
            flags: {
              ...state.flags,
              buretteFilled: false,
              'burette-filled': false,
              buretteEmpty: true,
              isDropAnimating: false,
            },
            apparatusProps: emptyProps,
            completedActions: updatedCompletedActions,
            mistakes: updatedMistakes,
          };
        }

        const apparatusProps = { ...state.apparatusProps };
        apparatusProps['burette'] = {
          ...(apparatusProps['burette'] ?? {}),
          liquidLevel: buretteLevel,
        };

        const receivingVesselId =
          findTargetVesselId('flask-mouth-zone', config, state) ??
          findTargetVesselId('flask-sample-zone', config, state) ??
          findTargetVesselId('beaker-mouth-zone', config, state) ??
          findTargetVesselId('stirrer-plate-zone', config, state) ??
          findTargetVesselId('beaker-zone', config, state) ??
          config.apparatus.find(a => ['ConicalFlask', 'Beaker'].includes(a.component))?.id ??
          'flask';

        const mixtures = { ...(state.vesselMixtures ?? {}) };
        const maxScaleMl = receivingVesselId ? getVesselMaxScaleMl(config, receivingVesselId) : undefined;
        let updatedDropMix: VesselMixture | undefined;
        if (receivingVesselId) {
          const titrant = detectBuretteTitrant(config, state);
          const currentMix = mixtures[receivingVesselId] ?? createEmptyMixture(receivingVesselId, 0);
          updatedDropMix = mixChemicals(currentMix, {
            substanceId: titrant.substanceId,
            volumeMl: dropVol,
            molarity: titrant.molarity,
          });
          mixtures[receivingVesselId] = updatedDropMix;
        }

        if (receivingVesselId && apparatusProps[receivingVesselId]) {
          if (maxScaleMl && updatedDropMix) {
            const appSpec = config.apparatus.find(a => a.id === receivingVesselId);
            apparatusProps[receivingVesselId] = {
              ...apparatusProps[receivingVesselId],
              liquidLevel: calculateVesselLevel(updatedDropMix.volumeMl, appSpec?.component, maxScaleMl),
            };
          } else if (config.id === 'water-acidity' && receivingVesselId === 'conical-flask') {
            const visual = getWaterAcidityFlaskVisual(state.flags, newVariables);
            const totalFlaskVol = (newVariables['sampleVolume'] ?? 100) + (newVariables['volumeZ'] || newVariables['volumeY'] || newVolume);
            apparatusProps[receivingVesselId] = {
              ...apparatusProps[receivingVesselId],
              liquidLevel: Math.min(0.95, Math.round((totalFlaskVol / 200) * 1000) / 1000),
              ...(visual.color ? { liquidColor: visual.color } : {}),
              ...(visual.label ? { label: visual.label } : {}),
            };
          } else if (config.id === 'acid-value-oil' && receivingVesselId === 'conical-flask') {
            const visual = getAcidValueFlaskVisual(state.flags, newVariables);
            const totalFlaskVol = 55.4 + (newVariables['kohVolume'] ?? newVolume);
            apparatusProps[receivingVesselId] = {
              ...apparatusProps[receivingVesselId],
              liquidLevel: Math.min(0.95, Math.round((totalFlaskVol / 200) * 1000) / 1000),
              ...(visual.color ? { liquidColor: visual.color } : {}),
              ...(visual.label ? { label: visual.label } : {}),
            };
          } else if (config.id === 'dissolved-oxygen-winkler' && receivingVesselId === 'conical-flask') {
            const v1 = newVariables['initialBuretteReading'] ?? 0;
            const v2Reading = Math.round((v1 + newVolume) * 1000) / 1000;
            const actualTitre = Math.round(Math.max(0, v2Reading - v1) * 1000) / 1000;
            newVariables['finalBuretteReading'] = v2Reading;
            newVariables['titreVolume'] = actualTitre;
            newVariables['thiosulphateVolume'] = actualTitre;
            const vThio = actualTitre;
            newVariables['dissolvedOxygen'] = computeFormula('dissolvedOxygenWinkler', newVariables);
            const paleReached = state.flags['paleYellowReached'] || vThio >= 5.5;
            const visual = getWinklerFlaskVisual({ ...state.flags, paleYellowReached: paleReached }, newVariables);
            const starchVol = state.flags['starchAdded'] ? 1.5 : 0;
            const totalFlaskVol = 200 + starchVol + vThio;
            apparatusProps[receivingVesselId] = {
              ...apparatusProps[receivingVesselId],
              liquidLevel: Math.min(0.95, Math.round((totalFlaskVol / 250) * 1000) / 1000),
              ...(visual.color ? { liquidColor: visual.color } : {}),
              ...(visual.label ? { label: visual.label } : {}),
            };
          } else {
            const currentVesselLevel = (apparatusProps[receivingVesselId].liquidLevel as number) ?? 0.35;
            apparatusProps[receivingVesselId] = {
              ...apparatusProps[receivingVesselId],
              liquidLevel: Math.min(0.82, Math.round((currentVesselLevel + (dropVol / 80)) * 1000) / 1000),
            };
          }
        }

        if (config.id === 'conductometric-titration' && state.flags['condWaterAdded'] && newVariables['conductance'] !== undefined) {
          const curVol = Math.round(((newVariables['naohVolume'] as number) ?? newVolume) * 100) / 100;
          const prevVol = Math.round(((state.variables['naohVolume'] as number) ?? currentVolume) * 100) / 100;
          const curG = newVariables['conductance'] as number;
          const curBridge = apparatusProps['conductivity-bridge'] ?? {};
          const existingReadings = ((curBridge.readings as Array<{ v: number; g: number }>) ?? []);
          let nextReadings = existingReadings;
          if (dropVol >= 0.49 || Math.floor(curVol / 2) > Math.floor(prevVol / 2)) {
            nextReadings = recordCondPointList(existingReadings, curVol, curG);
          }
          const minG = nextReadings.length > 0 ? Math.min(...nextReadings.map((p) => p.g)) : curG;
          newVariables['minConductance'] = minG;
          apparatusProps['conductivity-bridge'] = {
            ...curBridge,
            variables: { conductance: curG },
            readings: nextReadings,
          };
        }

        const winklerDropPaleReachedNow =
          config.id === 'dissolved-oxygen-winkler' &&
          !state.flags['paleYellowReached'] &&
          (newVariables['thiosulphateVolume'] ?? 0) >= 5.5;

        let newDropStateResult: ExperimentState = {
          ...state,
          variables: newVariables,
          apparatusProps,
          vesselMixtures: mixtures,
          flags: {
            ...state.flags,
            ...(winklerDropPaleReachedNow ? { paleYellowReached: true } : {}),
            isDropAnimating: true,
          },
        };

        // Check if any burette-driven titration interactions (e.g. endpoint color transitions) have their conditions met
        for (const inter of config.interactions) {
          if (
            inter.trigger.type === 'drop' &&
            (inter.trigger.source === 'burette' || inter.trigger.source === 'micro-burette') &&
            inter.completesAction &&
            !newDropStateResult.completedActions.includes(inter.completesAction)
          ) {
            // Guard: Cannot trigger a titration endpoint if the burette ran out of solution or is empty!
            const buretteHasSolution = (newDropStateResult.apparatusProps['burette']?.liquidLevel as number ?? 0) > 0.02 &&
              newDropStateResult.flags.buretteFilled !== false &&
              newDropStateResult.flags.buretteEmpty !== true;

            if (!buretteHasSolution) {
              continue;
            }

            const conditionsMet = !inter.conditions || inter.conditions.every(c => evaluateCondition(c, newDropStateResult));
            const guardTriggered = inter.guard && evaluateCondition(inter.guard.condition, newDropStateResult);
            if (conditionsMet && !guardTriggered) {
              newDropStateResult = applyEffects(newDropStateResult, inter.effects);
              newDropStateResult = {
                ...newDropStateResult,
                completedActions: [...newDropStateResult.completedActions, inter.completesAction],
              };
            }
          }
        }

        if (config.id === 'water-acidity' && newDropStateResult.flags['phenolEndpointReached']) {
          const volZ = newDropStateResult.variables['volumeZ'] ?? 0;
          if (volZ > 5.65 && !newDropStateResult.flags['titrationOvershot']) {
            const overshoot = Math.round((volZ - 5.4) * 100) / 100;
            newDropStateResult = {
              ...newDropStateResult,
              flags: { ...newDropStateResult.flags, titrationOvershot: true },
              variables: { ...newDropStateResult.variables, titrationOvershootMl: overshoot },
              mistakes: [
                ...newDropStateResult.mistakes,
                `Rapid titrant addition (overshot by +${overshoot.toFixed(2)} mL): Close the stopcock as soon as faint pink persists.`,
              ],
              apparatusProps: {
                ...newDropStateResult.apparatusProps,
                'conical-flask': {
                  ...(newDropStateResult.apparatusProps['conical-flask'] ?? {}),
                  liquidColor: 'rgba(190, 24, 93, 0.88)',
                  label: `Total Acidity Endpoint Overshot (+${overshoot.toFixed(2)} mL)`,
                },
              },
            };
          }
        }

        if (config.id === 'acid-value-oil' && newDropStateResult.flags['endpointPink']) {
          const kohV = newDropStateResult.variables['kohVolume'] ?? 0;
          if (kohV > 3.75 && !newDropStateResult.flags['titrationOvershot']) {
            const overshoot = Math.round((kohV - 3.5) * 100) / 100;
            newDropStateResult = {
              ...newDropStateResult,
              flags: { ...newDropStateResult.flags, titrationOvershot: true },
              variables: { ...newDropStateResult.variables, titrationOvershootMl: overshoot },
              mistakes: [
                ...newDropStateResult.mistakes,
                `Excess KOH added (overshot by +${overshoot.toFixed(2)} mL): Close stopcock immediately when faint permanent pink persists.`,
              ],
              apparatusProps: {
                ...newDropStateResult.apparatusProps,
                'conical-flask': {
                  ...(newDropStateResult.apparatusProps['conical-flask'] ?? {}),
                  liquidColor: 'rgba(190, 24, 93, 0.88)',
                  label: `Endpoint Overshot (+${overshoot.toFixed(2)} mL KOH)`,
                },
              },
            };
          }
        }

        if (config.id === 'dissolved-oxygen-winkler' && newDropStateResult.flags['endpointColorless']) {
          const vThio = newDropStateResult.variables['thiosulphateVolume'] ?? 0;
          if (vThio > 8.1 && !newDropStateResult.flags['titrationOvershot']) {
            const overshoot = Math.round((vThio - 7.8) * 100) / 100;
            newDropStateResult = {
              ...newDropStateResult,
              flags: { ...newDropStateResult.flags, titrationOvershot: true },
              variables: { ...newDropStateResult.variables, titrationOvershootMl: overshoot },
              mistakes: [
                ...newDropStateResult.mistakes,
                `Excess Na₂S₂O₃ added past endpoint (overshot by +${overshoot.toFixed(2)} mL): Close stopcock immediately when the deep blue colour disappears.`,
              ],
              apparatusProps: {
                ...newDropStateResult.apparatusProps,
                'conical-flask': {
                  ...(newDropStateResult.apparatusProps['conical-flask'] ?? {}),
                  label: `Endpoint Overshot (V₂ = ${vThio.toFixed(2)} mL, +${overshoot.toFixed(2)} mL)`,
                },
              },
            };
          }
        }

        return newDropStateResult;
      }

      case 'TICK': {
        const { deltaMs } = action.payload;
        const deltaSeconds = deltaMs / 1000;
        let newState = { ...state };
        let changed = false;

        if (config.continuousUpdates) {
          for (const update of config.continuousUpdates) {
            if (evaluateCondition(update.condition, state)) {
              // Apply increments
              if (update.increments) {
                const newVariables = { ...newState.variables };
                for (const [key, amountPerSec] of Object.entries(update.increments)) {
                  const current = newVariables[key] ?? 0;
                  // Don't increment if already at bounds (optional, but good for progress bars)
                  newVariables[key] = Math.round((current + amountPerSec * deltaSeconds) * 10000) / 10000;
                }
                newState = { ...newState, variables: newVariables };
                changed = true;
              }

              // Check condition met events
              if (update.onConditionMet) {
                for (const event of update.onConditionMet) {
                  if (evaluateCondition(event.condition, newState)) {
                    newState = applyEffects(newState, event.effects);
                    if (event.completesAction && !newState.completedActions.includes(event.completesAction)) {
                      newState = {
                        ...newState,
                        completedActions: [...newState.completedActions, event.completesAction],
                      };
                    }
                    changed = true;
                  }
                }
              }

              // Apply custom function update
              if (update.customFn) {
                const newVal = computeFormula(update.customFn, newState.variables);
                // Map custom function results to specific state variables
                let targetVar: string | null = null;
                if (update.customFn === 'phTitrationCurve') targetVar = 'pH';
                if (update.customFn === 'conductometricCurve') targetVar = 'conductance';

                if (targetVar) {
                  newState = {
                    ...newState,
                    variables: {
                      ...newState.variables,
                      [targetVar]: newVal,
                      ...(targetVar === 'pH' ? { phReading: newVal } : {}),
                    }
                  };
                  changed = true;

                  // Sync to apparatus props if needed (e.g., pH meter display)
                  if (targetVar === 'pH' && newState.placedApparatus['ph-meter']) {
                    newState = applyEffects(newState, [{
                      type: 'setApparatusProp', apparatusId: 'ph-meter', prop: 'variables', value: { pH: newVal }
                    }]);
                  }
                  if (targetVar === 'conductance' && newState.placedApparatus['conductivity-bridge']) {
                    newState = applyEffects(newState, [{
                      type: 'setApparatusProp', apparatusId: 'conductivity-bridge', prop: 'variables', value: { conductance: newVal }
                    }]);
                  }
                }
              }
            }
          }
        }

        if (changed) {
          newState = checkStepAdvancement(config, newState);
          return newState;
        }
        return state;
      }

      // ── Animation Complete ──
      case 'ANIMATION_COMPLETE': {
        const { animationFlag, interactionId } = action.payload;

        // Clear animation flag and active animation metadata
        let newState: ExperimentState = {
          ...state,
          animations: { ...state.animations, [animationFlag]: false },
          activeAnimationInteractionId:
            state.activeAnimationInteractionId === interactionId ? null : state.activeAnimationInteractionId,
          activeAnimation: null,
        };

        // Find the interaction and apply deferred effects only if they were deferred
        const interaction = config.interactions.find(i => i.id === interactionId);
        if (interaction) {
          if (interaction.animation?.effectsAfterAnimation) {
            newState = applyEffects(newState, interaction.effects);

            if (interaction.trigger.type === 'drop') {
              const chemAddition = detectChemicalAddition(interaction.trigger.source, config, newState);
              const targetVessel = findTargetVesselId(interaction.trigger.target, config, newState);
              if (config.id === 'properties-acids-bases' && interaction.id === 'act-warm-zinc-naoh') {
                const mixtures = { ...(newState.vesselMixtures ?? {}) };
                const curTubeD = mixtures['tube-d-naoh'] ?? createEmptyMixture('tube-d-naoh', 10);
                const naohRem = Math.max(0, (curTubeD.moles['naoh'] ?? 0.01) - 0.005);
                const znRem = Math.max(0, (curTubeD.moles['zn'] ?? 0.0076) - 0.0025);
                mixtures['tube-d-naoh'] = {
                  ...curTubeD,
                  temperatureC: 65,
                  effervescenceRate: 0.7,
                  effervescenceGas: 'Hydrogen Gas',
                  moles: {
                    ...curTubeD.moles,
                    naoh: naohRem,
                    zn: znRem,
                    na2zno2: (curTubeD.moles['na2zno2'] ?? 0) + 0.0025,
                  },
                  recentEvents: [
                    {
                      id: `zn-naoh-warm-${Date.now()}`,
                      timestamp: Date.now(),
                      reactionName: 'Zinc with Warm Sodium Hydroxide',
                      equation: 'Zn(s) + 2NaOH(aq) → Na₂ZnO₂(aq) + H₂(g)↑',
                      limitingReagent: 'Sodium Hydroxide',
                      limitingMoles: 0.0025,
                      excessReagents: znRem > 1e-6 ? [{ name: 'Zinc Granules', remainingMoles: znRem }] : [],
                      productsFormed: [
                        { name: 'Sodium Zincate (Na₂ZnO₂)', moles: 0.0025 },
                        { name: 'Hydrogen Gas (H₂)', moles: 0.0025 },
                      ],
                      deltaT: 40,
                      gasEvolvedMl: 0.0025 * 24450,
                      gasName: 'Hydrogen Gas',
                      explanation: 'On gentle warming, amphoteric zinc dissolves in aqueous NaOH to form sodium zincate and hydrogen gas bubbles.',
                    },
                    ...curTubeD.recentEvents,
                  ].slice(0, 10),
                };
                newState = { ...newState, vesselMixtures: mixtures };
              } else if ((config.id === 'properties-acids-bases' || config.id === 'properties-acetic-acid') && interaction.id === 'act-pass-co2-limewater') {
                const mixtures = { ...(newState.vesselMixtures ?? {}) };
                const currentLime = mixtures['tube-limewater'] ?? createEmptyMixture('tube-limewater', 20);
                const updatedLime = mixChemicals(currentLime, { substanceId: 'co2', volumeMl: 10, molarity: 0.05 });
                mixtures['tube-limewater'] = updatedLime;
                newState = { ...newState, vesselMixtures: mixtures };
              } else if (chemAddition && targetVessel) {
                const mixtures = { ...(newState.vesselMixtures ?? {}) };
                const currentMix = mixtures[targetVessel] ?? createEmptyMixture(targetVessel, 0);
                const updatedMix = mixChemicals(currentMix, chemAddition);
                mixtures[targetVessel] = updatedMix;

                const appSpec = config.apparatus.find(a => a.id === targetVessel);
                const newLevel = calculateVesselLevel(
                  updatedMix.volumeMl,
                  appSpec?.component,
                  getVesselMaxScaleMl(config, targetVessel)
                );

                const explicitLevel = interaction.effects?.find(
                  (e): e is Extract<InteractionEffect, { type: 'setApparatusProp' }> =>
                    e.type === 'setApparatusProp' && e.apparatusId === targetVessel && e.prop === 'liquidLevel'
                );
                const explicitColor = interaction.effects?.find(
                  (e): e is Extract<InteractionEffect, { type: 'setApparatusProp' }> =>
                    e.type === 'setApparatusProp' && e.apparatusId === targetVessel && e.prop === 'liquidColor'
                );

                const finalLevel = explicitLevel ? (explicitLevel.value as number) : newLevel;
                const finalColor = explicitColor ? (explicitColor.value as string) : updatedMix.dominantColor;

                newState = {
                  ...newState,
                  vesselMixtures: mixtures,
                  apparatusProps: {
                    ...newState.apparatusProps,
                    [targetVessel]: {
                      ...(newState.apparatusProps[targetVessel] ?? {}),
                      liquidColor: finalColor,
                      liquidLevel: finalLevel,
                      temperature: updatedMix.temperatureC,
                      pH: updatedMix.pH,
                      effervescenceRate: updatedMix.effervescenceRate,
                    },
                  },
                };
              }
            }

            if (config.id === 'types-of-reactions' && interaction.id === 'act-heat-dehydrate-feso4') {
              const mixtures = { ...(newState.vesselMixtures ?? {}) };
              const curTube = mixtures['boiling-tube'] ?? createEmptyMixture('boiling-tube', 0);
              const hydratedMoles = curTube.moles['feso4_7h2o'] ?? (2.0 / 278.01);
              mixtures['boiling-tube'] = {
                ...curTube,
                temperatureC: 110,
                effervescenceRate: 0,
                moles: {
                  ...curTube.moles,
                  feso4_7h2o: 0,
                  feso4_anhydrous: (curTube.moles['feso4_anhydrous'] ?? 0) + hydratedMoles,
                },
                recentEvents: [
                  {
                    id: `feso4-dehydrate-${Date.now()}`,
                    timestamp: Date.now(),
                    reactionName: 'Dehydration of Ferrous Sulphate Crystals',
                    equation: 'FeSO₄·7H₂O(s) → FeSO₄(s) + 7H₂O(g)↑',
                    limitingReagent: 'Ferrous Sulphate Heptahydrate',
                    limitingMoles: hydratedMoles,
                    excessReagents: [],
                    productsFormed: [
                      { name: 'Anhydrous Ferrous Sulphate (FeSO₄)', moles: hydratedMoles },
                      { name: 'Water Vapour (H₂O)', moles: hydratedMoles * 7 },
                    ],
                    deltaT: 85,
                    gasName: 'Water Vapour',
                    explanation: 'On gentle heating, pale green FeSO₄·7H₂O crystals lost their water of crystallization, turning white (anhydrous FeSO₄) with water droplets condensing on the cooler upper walls of the boiling tube.',
                  },
                  ...curTube.recentEvents,
                ].slice(0, 10),
              };
              newState = { ...newState, vesselMixtures: mixtures };
            } else if (config.id === 'types-of-reactions' && interaction.id === 'act-heat-decompose-feso4') {
              const mixtures = { ...(newState.vesselMixtures ?? {}) };
              const curTube = mixtures['boiling-tube'] ?? createEmptyMixture('boiling-tube', 0);
              const anhMoles = curTube.moles['feso4_anhydrous'] ?? (2.0 / 278.01);
              const fe2o3Moles = anhMoles / 2;
              const fe2o3Grams = fe2o3Moles * 159.69;
              mixtures['boiling-tube'] = {
                ...curTube,
                temperatureC: 320,
                effervescenceRate: 0,
                moles: {
                  ...curTube.moles,
                  feso4_anhydrous: 0,
                  fe2o3: (curTube.moles['fe2o3'] ?? 0) + fe2o3Moles,
                  so2: (curTube.moles['so2'] ?? 0) + fe2o3Moles,
                  so3: (curTube.moles['so3'] ?? 0) + fe2o3Moles,
                },
                precipitateGrams: {
                  ...curTube.precipitateGrams,
                  fe2o3: (curTube.precipitateGrams['fe2o3'] ?? 0) + fe2o3Grams,
                },
                recentEvents: [
                  {
                    id: `feso4-decompose-${Date.now()}`,
                    timestamp: Date.now(),
                    reactionName: 'Thermal Decomposition of Ferrous Sulphate',
                    equation: '2FeSO₄(s) → Fe₂O₃(s) + SO₂(g)↑ + SO₃(g)↑',
                    limitingReagent: 'Anhydrous Ferrous Sulphate',
                    limitingMoles: anhMoles,
                    excessReagents: [],
                    productsFormed: [
                      { name: 'Ferric Oxide Residue (Fe₂O₃)', moles: fe2o3Moles, grams: fe2o3Grams },
                      { name: 'Sulfur Dioxide Gas (SO₂)', moles: fe2o3Moles },
                      { name: 'Sulfur Trioxide Gas (SO₃)', moles: fe2o3Moles },
                    ],
                    deltaT: 210,
                    gasEvolvedMl: fe2o3Moles * 2 * 24450,
                    gasName: 'SO₂ and SO₃ Gases',
                    explanation: 'Upon strong heating, white anhydrous FeSO₄ decomposed into reddish-brown solid ferric oxide (Fe₂O₃) residue while releasing SO₂ and SO₃ gas wisps.',
                  },
                  ...curTube.recentEvents,
                ].slice(0, 10),
              };
              newState = { ...newState, vesselMixtures: mixtures };
            }
          }

          if (interaction.completesAction || interaction.completesActions?.length) {
            newState = {
              ...newState,
              completedActions: appendCompletedActions(newState.completedActions, interaction),
            };
          }

          if (config.id === 'soap-cleaning-action') {
            newState = syncSoapCleaningState(newState, interaction.id);
          }

          if (config.id === 'dissolved-oxygen-winkler') {
            if (interaction.id === 'inter-pour-bod-to-cylinder') {
              const mixtures = { ...(newState.vesselMixtures ?? {}) };
              const iodineCol = 'rgba(217, 119, 6, 0.90)';
              mixtures['bod-bottle'] = {
                ...(mixtures['bod-bottle'] ?? createEmptyMixture('bod-bottle', 300)),
                volumeMl: 100,
                dominantColor: iodineCol,
                opacity: 0.9,
              };
              mixtures['measuring-cylinder'] = {
                ...createEmptyMixture('measuring-cylinder', 200),
                moles: { i2: 0.00078, h2o: 11.1 },
                volumeMl: 200,
                dominantColor: iodineCol,
                opacity: 0.9,
              };
              newState = { ...newState, vesselMixtures: mixtures };
            } else if (interaction.id === 'inter-pour-cylinder-to-flask') {
              const mixtures = { ...(newState.vesselMixtures ?? {}) };
              const iodineCol = 'rgba(217, 119, 6, 0.88)';
              mixtures['measuring-cylinder'] = {
                ...createEmptyMixture('measuring-cylinder', 0),
                moles: {},
                volumeMl: 0,
              };
              mixtures['conical-flask'] = {
                ...createEmptyMixture('conical-flask', 200),
                moles: { i2: 0.00078, h2o: 11.1 },
                volumeMl: 200,
                dominantColor: iodineCol,
                opacity: 0.88,
              };
              newState = { ...newState, vesselMixtures: mixtures };
            }
          }

          newState = checkStepAdvancement(config, newState);
        }

        return newState;
      }

      // ── Manual Step Advance & Return to Lab ──
      case 'ADVANCE_STEP': {
        const currentStep = config.steps[state.currentStepIndex];
        if (currentStep && currentStep.requiredActions.length > 0) {
          const allCompleted = currentStep.requiredActions.every(
            actionId => state.completedActions.includes(actionId)
          );
          if (!allCompleted) {
            return {
              ...state,
              mistakes: [
                ...state.mistakes,
                `Please complete all step actions before continuing: ${currentStep.instruction}`,
              ],
            };
          }
        }
        const advancedState = advanceToNextStep(config, state);
        if (
          config.id === 'ph-metric-titration' ||
          config.id === 'conductometric-titration' ||
          config.id === 'water-acidity' ||
          config.id === 'acid-value-oil' ||
          config.id === 'dissolved-oxygen-winkler'
        ) {
          return {
            ...advancedState,
            variables: { ...advancedState.variables, stopcockOpen: 0 },
            flags: { ...advancedState.flags, isDropAnimating: false },
          };
        }
        return advancedState;
      }

      case 'RETURN_TO_LAB': {
        const lastLabIndex = [...config.steps]
          .reverse()
          .findIndex(s => s.type !== 'calculation' && s.type !== 'results');
        if (lastLabIndex === -1) return state;
        const targetIndex = config.steps.length - 1 - lastLabIndex;
        const targetStep = config.steps[targetIndex];
        if (!targetStep) return state;
        return {
          ...state,
          currentStepIndex: targetIndex,
          currentStepId: targetStep.id,
          finished: false,
          activeVesselInspectionId: null,
        };
      }

      // ── Calculation Submission ──
      case 'SUBMIT_CALCULATION': {
        const nextCompleted = state.completedActions.includes('calculation-submitted')
          ? state.completedActions
          : [...state.completedActions, 'calculation-submitted'];
        return {
          ...state,
          studentAnswers: { ...state.studentAnswers, ...action.payload.answers },
          completedActions: nextCompleted,
        };
      }


      // ── Mistakes ──
      case 'ADD_MISTAKE':
        return {
          ...state,
          mistakes: [...state.mistakes, action.payload.message],
        };

      // ── Chemical Stoichiometry & Inspection ──
      case 'INSPECT_VESSEL':
        return {
          ...state,
          activeVesselInspectionId: action.payload.vesselId,
        };

      case 'MIX_CHEMICAL': {
        const { vesselId, addition } = action.payload;
        const mixtures = { ...(state.vesselMixtures ?? {}) };
        const currentMix = mixtures[vesselId] ?? createEmptyMixture(vesselId);
        const updatedMix = mixChemicals(currentMix, addition);
        mixtures[vesselId] = updatedMix;

        const appSpec = config.apparatus.find(a => a.id === vesselId);
        const newLevel = calculateVesselLevel(updatedMix.volumeMl, appSpec?.component);

        const latestEvent = updatedMix.recentEvents[0];
        const reactionMsg = latestEvent
          ? `🧪 Reaction: ${latestEvent.equation} (ΔT: +${latestEvent.deltaT.toFixed(1)}°C)`
          : `Added ${addition.substanceId.toUpperCase()} to ${vesselId}.`;

        return {
          ...state,
          vesselMixtures: mixtures,
          apparatusProps: {
            ...state.apparatusProps,
            [vesselId]: {
              ...(state.apparatusProps[vesselId] ?? {}),
              liquidColor: updatedMix.dominantColor,
              liquidLevel: newLevel,
              temperature: updatedMix.temperatureC,
              pH: updatedMix.pH,
              effervescenceRate: updatedMix.effervescenceRate,
            },
          },
          mistakes: latestEvent ? [...state.mistakes, reactionMsg] : state.mistakes,
        };
      }

      default:
        return state;
    }
  };
}


function recordCondPointList(
  existing: Array<{ v: number; g: number }>,
  vRaw: number,
  gRaw: number,
): Array<{ v: number; g: number }> {
  const v = Math.round(vRaw * 100) / 100;
  const g = Math.round(gRaw * 100) / 100;
  const bucket = Math.round(v * 10);
  const filtered = existing.filter((p) => Math.round(p.v * 10) !== bucket);
  return [...filtered, { v, g }].sort((a, b) => a.v - b.v);
}

function syncSoapCleaningState(
  state: ExperimentState,
  interactionId: string,
): ExperimentState {
  const isSoapDropOrShake = interactionId.includes('add-soap') || interactionId.includes('shake-');
  if (!isSoapDropOrShake) return state;

  const variables = { ...state.variables };
  const flags = { ...state.flags };
  const apparatusProps = { ...state.apparatusProps };
  const completedActions = [...state.completedActions];
  const mistakes = [...state.mistakes];
  const mixtures = { ...(state.vesselMixtures ?? {}) };

  const addAction = (act: string) => {
    if (!completedActions.includes(act)) completedActions.push(act);
  };
  const removeAction = (act: string) => {
    const idx = completedActions.indexOf(act);
    if (idx !== -1) completedActions.splice(idx, 1);
  };

  if (interactionId.includes('soft')) {
    const dropsSoft = Math.min(10, Math.max(0, Math.round(variables['dropsSoft'] ?? 0)));
    variables['dropsSoft'] = dropsSoft;
    flags['soapAddedSoft'] = dropsSoft >= 1;
    flags['softSoapReady'] = dropsSoft >= 4;

    if (dropsSoft >= 4) {
      addAction('add-soap-soft');
    }

    if (interactionId === 'act-add-soap-soft-1' || interactionId === 'act-add-soap-soft-5') {
      const dropQty = interactionId.endsWith('-5') ? 5 : 1;
      const curMix = mixtures['tube-soft'] ?? createEmptyMixture('tube-soft', 10);
      mixtures['tube-soft'] = mixChemicals(curMix, {
        substanceId: 'soap',
        volumeMl: dropQty * 0.05,
        molarity: 0.05,
      });
    }

    const curSoftProps = apparatusProps['tube-soft'] ?? {};
    const nextLevel = Math.min(0.62, Math.round((0.42 + dropsSoft * 0.015) * 1000) / 1000);

    if (interactionId === 'act-shake-soft') {
      if (dropsSoft >= 4) {
        flags['shakenSoft'] = true;
        flags['softLatherComplete'] = true;
        addAction('shake-tube-soft');
        apparatusProps['tube-soft'] = {
          ...curSoftProps,
          liquidLevel: nextLevel,
          liquidColor: 'rgba(224, 242, 254, 0.78)',
          foamLevel: 1.0,
          scumLevel: 0,
          label: '🫧 Thick, Stable Lather (No Scum)',
        };
      } else {
        flags['softCorked'] = false;
        flags['shakenSoft'] = false;
        removeAction('cork-tube-soft');
        apparatusProps['tube-soft'] = {
          ...curSoftProps,
          hasCork: false,
          liquidLevel: nextLevel,
          foamLevel: 0.22,
          scumLevel: 0,
          label: `${dropsSoft} drop(s): Thin unstable foam`,
        };
        mistakes.push(
          `Only faint, thin foam formed with ${dropsSoft} drop(s). Tube A uncorked — add at least 4 drops of soap solution and shake again for thick stable lather.`,
        );
      }
    } else {
      const preShakeFoam = dropsSoft >= 4 ? 0.16 : Math.round((dropsSoft / 4) * 0.1 * 100) / 100;
      apparatusProps['tube-soft'] = {
        ...curSoftProps,
        liquidLevel: nextLevel,
        liquidColor: 'rgba(224, 242, 254, 0.75)',
        foamLevel: flags['softLatherComplete'] ? 1.0 : preShakeFoam,
        scumLevel: 0,
        label:
          dropsSoft >= 4
            ? `Tube A: ${dropsSoft} drops added (Ready to cork & shake)`
            : `Tube A: ${dropsSoft} drop(s) soap added`,
      };
    }
  }

  if (interactionId.includes('hard')) {
    const dropsHard = Math.min(30, Math.max(0, Math.round(variables['dropsHard'] ?? 0)));
    variables['dropsHard'] = dropsHard;
    flags['scumObserved'] = dropsHard >= 1;
    flags['hardSoapReady'] = dropsHard >= 16;

    if (dropsHard >= 1) {
      addAction('add-soap-hard');
    }
    if (dropsHard >= 16) {
      addAction('titrate-soap-hard');
    }

    if (interactionId === 'act-add-soap-hard-1' || interactionId === 'act-add-soap-hard-5') {
      const dropQty = interactionId.endsWith('-5') ? 5 : 1;
      const curMix = mixtures['tube-hard'] ?? createEmptyMixture('tube-hard', 10);
      mixtures['tube-hard'] = mixChemicals(curMix, {
        substanceId: 'soap',
        volumeMl: dropQty * 0.05,
        molarity: 0.05,
      });
    }

    const curHardProps = apparatusProps['tube-hard'] ?? {};
    const scumLevel = Math.min(1, Math.round((dropsHard / 14) * 100) / 100);
    const nextLevel = Math.min(0.66, Math.round((0.42 + dropsHard * 0.008) * 1000) / 1000);
    const turbidityAlpha = Math.min(0.95, 0.76 + scumLevel * 0.19);
    const turbidColor = `rgba(248, 250, 252, ${turbidityAlpha.toFixed(2)})`;

    if (interactionId === 'act-shake-hard') {
      if (dropsHard >= 16) {
        flags['shakenHard'] = true;
        flags['stableLatherHard'] = true;
        flags['hardLatherComplete'] = true;
        addAction('shake-tube-hard');
        apparatusProps['tube-hard'] = {
          ...curHardProps,
          liquidLevel: nextLevel,
          liquidColor: turbidColor,
          foamLevel: 0.88,
          scumLevel: 1.0,
          label: `🫧 Persistent Lather + White Curdy Scum (${dropsHard} drops)`,
        };
      } else {
        flags['hardCorked'] = false;
        flags['shakenHard'] = false;
        flags['scumShakenObserved'] = true;
        removeAction('cork-tube-hard');
        apparatusProps['tube-hard'] = {
          ...curHardProps,
          hasCork: false,
          liquidLevel: nextLevel,
          liquidColor: turbidColor,
          foamLevel: 0.05,
          scumLevel: Math.max(0.25, scumLevel),
          label: `Curdy Scum Only — No Lather (${dropsHard} drops)`,
        };
        mistakes.push(
          `Curdy white calcium stearate scum formed with ${dropsHard} drop(s), but lather collapsed immediately! Ca²⁺ ions are still consuming soap — add more drops (16+ drops total) and shake again.`,
        );
      }
    } else {
      const preShakeFoam = dropsHard >= 16 ? 0.14 : 0;
      apparatusProps['tube-hard'] = {
        ...curHardProps,
        liquidLevel: nextLevel,
        liquidColor: turbidColor,
        foamLevel: flags['hardLatherComplete'] ? 0.88 : preShakeFoam,
        scumLevel,
        label:
          dropsHard >= 16
            ? `Tube B: ${dropsHard} drops + Curdy Scum (Ready to cork & shake)`
            : `Tube B: ${dropsHard} drop(s) — White Curdy Scum Forming`,
      };
    }
  }

  return {
    ...state,
    variables,
    flags,
    apparatusProps,
    completedActions,
    mistakes,
    vesselMixtures: mixtures,
  };
}

// ── Hook: useExperiment ──────────────────────────────────────────

/**
 * Convenience wrapper for creating an experiment reducer + initial state.
 * Usage in React:
 *
 *   const [state, dispatch] = useReducer(
 *     ...createExperiment(myConfig)
 *   );
 *
 * Returns [reducer, initialState] tuple compatible with useReducer.
 */
export function createExperiment(
  config: ExperimentConfig,
): [
  (state: ExperimentState, action: ExperimentAction) => ExperimentState,
  ExperimentState,
] {
  return [
    createExperimentReducer(config),
    createInitialState(config),
  ];
}
