// ── Chemistry Constants ──
export const HCL_VOLUME_ML = 25;
export const HCL_MOLARITY = 0.1;
export const NAOH_MOLARITY = 0.1;
export const EQUIVALENCE_VOLUME_ML = 25; // Default (HCL_VOLUME_ML * HCL_MOLARITY) / NAOH_MOLARITY
export const DROP_SIZE_ML = 0.05;
export const BURETTE_MAX_ML = 50;

/** Realistic unknown HCl sample molarities yielding crisp 21.0–29.0 mL endpoints with 0.100 M NaOH */
export const UNKNOWN_HCL_CANDIDATES = [0.084, 0.092, 0.096, 0.100, 0.104, 0.112, 0.116] as const;

export function pickUnknownHclMolarity(): number {
  const idx = Math.floor(Math.random() * UNKNOWN_HCL_CANDIDATES.length);
  return UNKNOWN_HCL_CANDIDATES[idx] ?? HCL_MOLARITY;
}

export function getEquivalenceVolumeMl(
  hclMolarity: number = HCL_MOLARITY,
  naohMolarity: number = NAOH_MOLARITY,
  hclVolumeMl: number = HCL_VOLUME_ML
): number {
  if (naohMolarity <= 0) return EQUIVALENCE_VOLUME_ML;
  return Math.round(((hclVolumeMl * hclMolarity) / naohMolarity) * 100) / 100;
}

// ── Color thresholds (default 25.0 mL) ──
export const COLOR_CHANGE_START_ML = 22.5;   // 90% of equivalence
export const ENDPOINT_ML = 25;                // exact equivalence
export const OVERSHOOT_ML = 26;               // deep magenta beyond this

/**
 * Returns the CSS color string for the flask liquid based on how much
 * NaOH has been added relative to the true equivalence volume and whether
 * the indicator is present.
 *
 * Phenolphthalein behavior (pH 8.2–10.0):
 * - Acidic (pH < 8.2): Colourless aqueous solution (never pink before endpoint)
 * - Near endpoint (90% to eq - 0.2 mL): Transient local pink only if NOT swirled; fades colourless on swirling
 * - Endpoint (eq - 0.2 mL to eq + 0.15 mL): Persistent faint pale pink
 * - Overshot (> eq + 0.15 mL): Pink deepening to intense fuchsia/magenta
 */
export function getFlaskColor(
  volumeAdded: number,
  hasIndicator: boolean,
  isSwirling?: boolean,
  equivalenceMl: number = EQUIVALENCE_VOLUME_ML
): string {
  const changeStart = equivalenceMl * 0.9;
  const faintStart = equivalenceMl - 0.2;
  const overshootStart = equivalenceMl + 0.15;
  const deepMagentaAt = equivalenceMl + 1.0;

  // No indicator or strongly acidic solution → crystal clear colourless aqueous solution
  if (!hasIndicator || volumeAdded < changeStart) {
    return 'rgba(224, 242, 254, 0.35)';
  }

  // Near endpoint: transient pink dissolves/mixes away back to colourless when swirled
  if (volumeAdded < faintStart && isSwirling) {
    return 'rgba(224, 242, 254, 0.35)';
  }

  // Gradual pre-endpoint flash (only visible momentarily if unswirled) → persistent pale pink at endpoint
  if (volumeAdded <= equivalenceMl) {
    const t = Math.max(0, Math.min(1, (volumeAdded - changeStart) / Math.max(0.1, equivalenceMl - changeStart)));
    const r = Math.round(253 - t * 9);
    const g = Math.round(232 - t * 118);
    const b = Math.round(241 - t * 59);
    const opacity = 0.40 + t * 0.35;
    return `rgba(${r}, ${g}, ${b}, ${opacity.toFixed(2)})`;
  }

  // Slightly past equivalence up to overshootStart: persistent pale pink
  if (volumeAdded <= overshootStart) {
    return 'rgba(244, 114, 182, 0.75)';
  }

  // Persistent pink deepening to magenta
  if (volumeAdded <= deepMagentaAt) {
    const t = (volumeAdded - overshootStart) / Math.max(0.1, deepMagentaAt - overshootStart);
    const r = Math.round(244 - t * 25);
    const g = Math.round(114 - t * 75);
    const b = Math.round(182 - t * 63);
    const opacity = 0.75 + t * 0.20;
    return `rgba(${r}, ${g}, ${b}, ${opacity.toFixed(2)})`;
  }

  // Beyond deepMagentaAt: deep intense over-titrated magenta
  return 'rgba(219, 39, 119, 0.95)';
}

/**
 * Returns a human-readable description of the current color state.
 */
export function getColorDescription(
  volumeAdded: number,
  hasIndicator: boolean,
  equivalenceMl: number = EQUIVALENCE_VOLUME_ML
): string {
  const changeStart = equivalenceMl * 0.9;
  const faintStart = equivalenceMl - 0.2;
  const overshootEnd = equivalenceMl + 1.0;

  if (!hasIndicator) return 'Colorless solution (no indicator)';
  if (volumeAdded < changeStart) return 'Colorless acidic solution';
  if (volumeAdded < faintStart) return 'Faint transient pink appearing';
  if (volumeAdded <= equivalenceMl + 0.15) return 'Pale persistent pink (Endpoint)';
  if (volumeAdded <= overshootEnd) return 'Pink deepening to magenta (Overshot)';
  return 'Deep magenta (Overshot)';
}

/**
 * Calculate expected HCl molarity from a given NaOH titre volume.
 * Formula: M(HCl) = [M(NaOH) × V(NaOH)] / V(HCl)
 */
export function calculateExpectedConcentration(
  volumeNaOH: number,
  naohMolarity: number = NAOH_MOLARITY,
  hclVolumeMl: number = HCL_VOLUME_ML
): number {
  if (hclVolumeMl <= 0) return 0;
  return (volumeNaOH * naohMolarity) / hclVolumeMl;
}
