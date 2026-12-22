/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — 3D Chemistry Sandbox: Chemicals, Apparatus, Rules
 * ═══════════════════════════════════════════════════════════════════
 *  A small but broad reaction engine. Every chemical has a state,
 *  colour, density and acid/base strength. Rules consume reactants in
 *  stoichiometric proportions and produce colour changes, precipitates,
 *  gases, heat, flames and explosions.
 * ═══════════════════════════════════════════════════════════════════
 */

export type ChemicalState = 'liquid' | 'solid';
export type ChemicalCategory = 'Acid' | 'Base' | 'Salt' | 'Metal' | 'Oxidizer' | 'Indicator' | 'Solvent';
export type IndicatorKind = 'phenolphthalein' | 'litmus' | 'methylorange' | 'universal' | 'starch';

export interface ChemicalDef {
  id: string;
  name: string;
  formula: string;
  state: ChemicalState;
  color: string;
  density: number;
  category: ChemicalCategory;
  acid?: number;
  base?: number;
  indicator?: IndicatorKind;
  flammable?: boolean;
  hazard?: string;
  /** Short description of how the chemical looks (for the palette and the info panel). */
  appearance?: string;
  /** Melting point in °C. */
  meltingPoint?: number;
  /** Boiling point in °C (approximate for solutions). */
  boilingPoint?: number;
  /** Evaporation speed compared with water (water = 1). */
  volatility?: number;
  /** Hidden solid left behind when this liquid evaporates completely. */
  residueId?: string;
  /** Product-only chemicals are not shown in the palette. */
  hidden?: boolean;
}

export const CHEMICAL_CATEGORIES: ChemicalCategory[] = [
  'Acid',
  'Base',
  'Salt',
  'Metal',
  'Oxidizer',
  'Indicator',
  'Solvent',
];

export const CHEMICALS: ChemicalDef[] = [
  // ── Solvents ──────────────────────────────────────────────────────
  { id: 'water', name: 'Water', formula: 'H₂O', state: 'liquid', color: '#c9e8f7', density: 1.0, category: 'Solvent' },
  { id: 'ethanol', name: 'Ethanol', formula: 'C₂H₅OH', state: 'liquid', color: '#eef6ff', density: 0.79, category: 'Solvent', flammable: true, hazard: 'Flammable liquid' },
  { id: 'glycerol', name: 'Glycerol', formula: 'C₃H₈O₃', state: 'liquid', color: '#f4f0e6', density: 1.26, category: 'Solvent' },
  { id: 'acetone', name: 'Propanone (Acetone)', formula: 'C₃H₆O', state: 'liquid', color: '#eef4ff', density: 0.79, category: 'Solvent', flammable: true, hazard: 'Flammable liquid' },

  // ── Acids ─────────────────────────────────────────────────────────
  { id: 'hcl', name: 'Hydrochloric Acid', formula: 'HCl', state: 'liquid', color: '#eef6ff', density: 1.05, category: 'Acid', acid: 1, hazard: 'Corrosive' },
  { id: 'h2so4', name: 'Sulphuric Acid', formula: 'H₂SO₄', state: 'liquid', color: '#f2f7ff', density: 1.10, category: 'Acid', acid: 2, hazard: 'Corrosive' },
  { id: 'hno3', name: 'Nitric Acid', formula: 'HNO₃', state: 'liquid', color: '#f5f9ff', density: 1.05, category: 'Acid', acid: 1, hazard: 'Corrosive' },
  { id: 'acetic', name: 'Acetic Acid', formula: 'CH₃COOH', state: 'liquid', color: '#f4f9ff', density: 1.05, category: 'Acid', acid: 1, hazard: 'Corrosive' },
  { id: 'h3po4', name: 'Phosphoric Acid', formula: 'H₃PO₄', state: 'liquid', color: '#f4f9ff', density: 1.05, category: 'Acid', acid: 1, hazard: 'Corrosive' },
  { id: 'oxalic', name: 'Oxalic Acid', formula: 'H₂C₂O₄', state: 'solid', color: '#f2f2f2', density: 1.90, category: 'Acid', acid: 1, hazard: 'Harmful' },

  // ── Bases ─────────────────────────────────────────────────────────
  { id: 'naoh', name: 'Sodium Hydroxide', formula: 'NaOH', state: 'liquid', color: '#eef7ff', density: 1.05, category: 'Base', base: 1, hazard: 'Caustic' },
  { id: 'koh', name: 'Potassium Hydroxide', formula: 'KOH', state: 'liquid', color: '#eef7ff', density: 1.05, category: 'Base', base: 1, hazard: 'Caustic' },
  { id: 'caoh2', name: 'Lime Water', formula: 'Ca(OH)₂', state: 'liquid', color: '#f2f8f8', density: 1.0, category: 'Base', base: 2 },
  { id: 'ammonia', name: 'Ammonia Solution', formula: 'NH₃(aq)', state: 'liquid', color: '#eef7ff', density: 0.96, category: 'Base', base: 1, hazard: 'Pungent vapour' },
  { id: 'naoh_s', name: 'Sodium Hydroxide Pellets', formula: 'NaOH', state: 'solid', color: '#f4f4f4', density: 2.13, category: 'Base', base: 1, hazard: 'Caustic' },
  { id: 'cao', name: 'Calcium Oxide (Quicklime)', formula: 'CaO', state: 'solid', color: '#f0ede4', density: 3.34, category: 'Base', hazard: 'Reacts with water' },
  { id: 'mgo', name: 'Magnesium Oxide', formula: 'MgO', state: 'solid', color: '#f2f2f2', density: 3.58, category: 'Base' },

  // ── Salt solutions ────────────────────────────────────────────────
  { id: 'cuso4', name: 'Copper(II) Sulphate', formula: 'CuSO₄', state: 'liquid', color: '#1e90ff', density: 1.10, category: 'Salt' },
  { id: 'feso4', name: 'Iron(II) Sulphate', formula: 'FeSO₄', state: 'liquid', color: '#9fd6b0', density: 1.10, category: 'Salt' },
  { id: 'fecl2', name: 'Iron(II) Chloride', formula: 'FeCl₂', state: 'liquid', color: '#b7dcc4', density: 1.10, category: 'Salt' },
  { id: 'fecl3', name: 'Iron(III) Chloride', formula: 'FeCl₃', state: 'liquid', color: '#c98a2e', density: 1.10, category: 'Salt', acid: 0.5 },
  { id: 'znso4', name: 'Zinc Sulphate', formula: 'ZnSO₄', state: 'liquid', color: '#eaf4f8', density: 1.10, category: 'Salt' },
  { id: 'agno3', name: 'Silver Nitrate', formula: 'AgNO₃', state: 'liquid', color: '#f0f4f8', density: 1.10, category: 'Salt' },
  { id: 'nacl', name: 'Sodium Chloride', formula: 'NaCl', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt' },
  { id: 'na2so4', name: 'Sodium Sulphate', formula: 'Na₂SO₄', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt' },
  { id: 'bacl2', name: 'Barium Chloride', formula: 'BaCl₂', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt' },
  { id: 'ki', name: 'Potassium Iodide', formula: 'KI', state: 'liquid', color: '#f2f4f0', density: 1.05, category: 'Salt' },
  { id: 'pbno3', name: 'Lead(II) Nitrate', formula: 'Pb(NO₃)₂', state: 'liquid', color: '#f2f4f8', density: 1.10, category: 'Salt' },
  { id: 'na2co3', name: 'Sodium Carbonate', formula: 'Na₂CO₃', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt', base: 1 },
  { id: 'nahco3', name: 'Sodium Bicarbonate', formula: 'NaHCO₃', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt', base: 0.5 },
  { id: 'nh4cl', name: 'Ammonium Chloride', formula: 'NH₄Cl', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt', acid: 0.3 },
  { id: 'kscn', name: 'Potassium Thiocyanate', formula: 'KSCN', state: 'liquid', color: '#f2f4f8', density: 1.05, category: 'Salt' },
  { id: 'cu_no3', name: 'Copper(II) Nitrate', formula: 'Cu(NO₃)₂', state: 'liquid', color: '#1e90ff', density: 1.10, category: 'Salt', hidden: true },
  { id: 'fescn', name: 'Iron(III) Thiocyanate', formula: 'Fe(SCN)₃', state: 'liquid', color: '#8b0000', density: 1.05, category: 'Salt', hidden: true },
  { id: 'mgso4', name: 'Magnesium Sulphate', formula: 'MgSO₄', state: 'liquid', color: '#eaf4f8', density: 1.10, category: 'Salt', hidden: true },
  { id: 'feno3', name: 'Iron(III) Nitrate', formula: 'Fe(NO₃)₃', state: 'liquid', color: '#c98a2e', density: 1.10, category: 'Salt', hidden: true },
  { id: 'iodine_sol', name: 'Aqueous Iodine', formula: 'I₂(aq)', state: 'liquid', color: '#8b4513', density: 1.05, category: 'Oxidizer', hidden: true },
  { id: 'aq', name: 'Aqueous Solution', formula: '(aq)', state: 'liquid', color: '#d4e9f5', density: 1.0, category: 'Salt', hidden: true },
  { id: 'starch_iodine', name: 'Starch–Iodine Complex', formula: 'I₂·starch', state: 'liquid', color: '#1a1a5e', density: 1.0, category: 'Indicator', hidden: true },

  // ── More salt solutions ───────────────────────────────────────────
  { id: 'cacl2', name: 'Calcium Chloride', formula: 'CaCl₂', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt' },
  { id: 'mgcl2', name: 'Magnesium Chloride', formula: 'MgCl₂', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt' },
  { id: 'alcl3', name: 'Aluminium Chloride', formula: 'AlCl₃', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt', acid: 0.4 },
  { id: 'kcl', name: 'Potassium Chloride', formula: 'KCl', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt' },
  { id: 'k2co3', name: 'Potassium Carbonate', formula: 'K₂CO₃', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt', base: 1 },
  { id: 'nano3', name: 'Sodium Nitrate', formula: 'NaNO₃', state: 'liquid', color: '#eef4f8', density: 1.05, category: 'Salt' },
  { id: 'cucl2', name: 'Copper(II) Chloride', formula: 'CuCl₂', state: 'liquid', color: '#2f9e8f', density: 1.10, category: 'Salt' },

  // ── Oxidisers ─────────────────────────────────────────────────────
  { id: 'kmno4', name: 'Potassium Permanganate', formula: 'KMnO₄', state: 'liquid', color: '#7b1fa2', density: 1.05, category: 'Oxidizer' },
  { id: 'h2o2', name: 'Hydrogen Peroxide', formula: 'H₂O₂', state: 'liquid', color: '#eaf6ff', density: 1.05, category: 'Oxidizer' },
  { id: 'bleach', name: 'Sodium Hypochlorite', formula: 'NaOCl', state: 'liquid', color: '#f0f8f0', density: 1.10, category: 'Oxidizer', base: 0.5 },

  // ── Indicators ────────────────────────────────────────────────────
  { id: 'phenolphthalein', name: 'Phenolphthalein', formula: 'C₂₀H₁₄O₄', state: 'liquid', color: '#f2f2f2', density: 1.0, category: 'Indicator', indicator: 'phenolphthalein' },
  { id: 'litmus', name: 'Litmus Solution', formula: 'Litmus', state: 'liquid', color: '#7e57c2', density: 1.0, category: 'Indicator', indicator: 'litmus' },
  { id: 'methylorange', name: 'Methyl Orange', formula: 'C₁₄H₁₄N₃NaO₃S', state: 'liquid', color: '#fb8c00', density: 1.0, category: 'Indicator', indicator: 'methylorange' },
  { id: 'universal', name: 'Universal Indicator', formula: 'pH indicator', state: 'liquid', color: '#43a047', density: 1.0, category: 'Indicator', indicator: 'universal' },
  { id: 'starch', name: 'Starch Solution', formula: '(C₆H₁₀O₅)ₙ', state: 'liquid', color: '#f4f4f4', density: 1.0, category: 'Indicator', indicator: 'starch' },

  // ── Metals (solids) ───────────────────────────────────────────────
  { id: 'mg', name: 'Magnesium Ribbon', formula: 'Mg', state: 'solid', color: '#d8dce0', density: 1.74, category: 'Metal', flammable: true },
  { id: 'al', name: 'Aluminium Powder', formula: 'Al', state: 'solid', color: '#c0c4c8', density: 2.70, category: 'Metal' },
  { id: 'zn', name: 'Zinc Granules', formula: 'Zn', state: 'solid', color: '#b8bcc2', density: 7.14, category: 'Metal' },
  { id: 'fe', name: 'Iron Filings', formula: 'Fe', state: 'solid', color: '#6b6e73', density: 7.87, category: 'Metal' },
  { id: 'cu', name: 'Copper Turnings', formula: 'Cu', state: 'solid', color: '#c87533', density: 8.96, category: 'Metal' },
  { id: 'na', name: 'Sodium Metal', formula: 'Na', state: 'solid', color: '#d9d9d9', density: 0.97, category: 'Metal', hazard: 'Reacts violently with water' },
  { id: 'k', name: 'Potassium Metal', formula: 'K', state: 'solid', color: '#d6d6d6', density: 0.86, category: 'Metal', hazard: 'Reacts violently with water' },
  { id: 'ca', name: 'Calcium Metal', formula: 'Ca', state: 'solid', color: '#cfd3d6', density: 1.55, category: 'Metal', hazard: 'Reacts with water' },
  { id: 'pb', name: 'Lead Granules', formula: 'Pb', state: 'solid', color: '#6c7076', density: 11.34, category: 'Metal', hazard: 'Toxic' },
  { id: 'sn', name: 'Tin Granules', formula: 'Sn', state: 'solid', color: '#c6cacd', density: 7.31, category: 'Metal' },

  // ── Other solids ──────────────────────────────────────────────────
  { id: 'caco3', name: 'Calcium Carbonate', formula: 'CaCO₃', state: 'solid', color: '#e8e4d8', density: 2.70, category: 'Salt' },
  { id: 'fe2o3', name: 'Iron(III) Oxide', formula: 'Fe₂O₃', state: 'solid', color: '#8b3a1a', density: 5.24, category: 'Salt' },
  { id: 'i2', name: 'Iodine Crystals', formula: 'I₂', state: 'solid', color: '#4b2e83', density: 4.93, category: 'Salt' },
  { id: 'cuso4_s', name: 'Copper(II) Sulphate Crystals', formula: 'CuSO₄·5H₂O', state: 'solid', color: '#2a7fff', density: 2.28, category: 'Salt' },
  { id: 'kno3', name: 'Potassium Nitrate', formula: 'KNO₃', state: 'solid', color: '#f4f4f4', density: 2.11, category: 'Oxidizer', hazard: 'Strong oxidiser' },
  { id: 'kclo3', name: 'Potassium Chlorate', formula: 'KClO₃', state: 'solid', color: '#f5f5f5', density: 2.34, category: 'Oxidizer', hazard: 'Strong oxidiser' },
  { id: 'nh4no3', name: 'Ammonium Nitrate', formula: 'NH₄NO₃', state: 'solid', color: '#f6f6f6', density: 1.72, category: 'Salt' },
  { id: 'mno2', name: 'Manganese(IV) Oxide', formula: 'MnO₂', state: 'solid', color: '#232323', density: 5.03, category: 'Salt', hazard: 'Harmful dust' },
  { id: 'cuo', name: 'Copper(II) Oxide', formula: 'CuO', state: 'solid', color: '#1c1c1c', density: 6.31, category: 'Salt', hazard: 'Harmful' },
  { id: 's', name: 'Sulphur Powder', formula: 'S', state: 'solid', color: '#f2d12b', density: 2.07, category: 'Salt', flammable: true },
  { id: 'c', name: 'Charcoal', formula: 'C', state: 'solid', color: '#222222', density: 1.8, category: 'Salt', flammable: true },
  { id: 'p_red', name: 'Red Phosphorus', formula: 'P', state: 'solid', color: '#b3261e', density: 2.34, category: 'Salt', flammable: true, hazard: 'Flammable solid' },
  { id: 'sucrose', name: 'Sugar (Sucrose)', formula: 'C₁₂H₂₂O₁₁', state: 'solid', color: '#faf8f2', density: 1.59, category: 'Salt' },
  { id: 'caoh2_s', name: 'Calcium Hydroxide', formula: 'Ca(OH)₂', state: 'solid', color: '#f4f4f0', density: 2.21, category: 'Base', base: 1 },
];

// Physical constants and accurate colours. The sandbox uses approximate school-lab values.
const PHYSICAL: Record<string, Partial<ChemicalDef>> = {
  water: { meltingPoint: 0, boilingPoint: 100, volatility: 1, appearance: 'clear, colourless liquid' },
  ethanol: { meltingPoint: -114, boilingPoint: 78, volatility: 2.5, color: '#f2f9ff', appearance: 'clear, colourless liquid with a wine smell' },
  glycerol: { meltingPoint: 18, boilingPoint: 290, volatility: 0.01, color: '#f5f8fa', appearance: 'clear, colourless, thick syrupy liquid' },
  acetone: { meltingPoint: -95, boilingPoint: 56, volatility: 5, color: '#f2f7ff', appearance: 'clear, colourless liquid with a sweet smell' },
  hcl: { boilingPoint: 110, volatility: 0.8, appearance: 'clear, colourless, fuming acidic liquid' },
  h2so4: { meltingPoint: 10, boilingPoint: 337, volatility: 0.02, appearance: 'clear, colourless, oily liquid' },
  hno3: { meltingPoint: -42, boilingPoint: 121, volatility: 1.5, appearance: 'clear, colourless liquid' },
  acetic: { meltingPoint: 17, boilingPoint: 118, volatility: 0.6, appearance: 'clear, colourless liquid with a vinegar smell' },
  h3po4: { meltingPoint: 42, boilingPoint: 158, volatility: 0.005, appearance: 'clear, colourless, syrupy liquid' },
  oxalic: { meltingPoint: 190, appearance: 'white crystals' },
  naoh: { boilingPoint: 110, volatility: 1, appearance: 'clear, colourless, soapy alkaline solution' },
  koh: { boilingPoint: 110, volatility: 1, appearance: 'clear, colourless, soapy alkaline solution' },
  caoh2: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless alkaline liquid' },
  ammonia: { boilingPoint: 38, volatility: 4, appearance: 'clear, colourless liquid with a strong pungent smell' },
  naoh_s: { meltingPoint: 318, appearance: 'white, waxy pellets' },
  cao: { meltingPoint: 2572, appearance: 'white, hard lumps' },
  mgo: { meltingPoint: 2852, appearance: 'white, fine powder' },
  cuso4: { boilingPoint: 100, volatility: 1, color: '#1a7fe0', appearance: 'clear bright blue solution' },
  feso4: { boilingPoint: 100, volatility: 1, color: '#8fd2a8', appearance: 'pale green solution' },
  fecl2: { boilingPoint: 100, volatility: 1, color: '#a9d6bd', appearance: 'pale green solution' },
  fecl3: { boilingPoint: 100, volatility: 1, color: '#b5762a', appearance: 'yellow-brown solution' },
  znso4: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  agno3: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  nacl: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  na2so4: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  bacl2: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  ki: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  pbno3: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  na2co3: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  nahco3: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  nh4cl: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  kscn: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  cuso4_s: { meltingPoint: 110, appearance: 'bright blue crystals' },
  cu_no3: { boilingPoint: 100, volatility: 1, color: '#1a7fe0', appearance: 'clear blue solution' },
  fescn: { boilingPoint: 100, volatility: 1, appearance: 'blood-red solution' },
  mgso4: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  aq: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  starch_iodine: { boilingPoint: 100, volatility: 1, appearance: 'deep blue-black solution' },
  cacl2: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  mgcl2: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  alcl3: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  kcl: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  k2co3: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  nano3: { boilingPoint: 100, volatility: 1, appearance: 'clear, colourless solution' },
  cucl2: { boilingPoint: 100, volatility: 1, color: '#1f9a8c', appearance: 'green-blue solution' },
  kmno4: { boilingPoint: 100, volatility: 1, color: '#5c1a8c', appearance: 'deep purple solution' },
  h2o2: { boilingPoint: 150, volatility: 0.9, appearance: 'clear, colourless liquid' },
  bleach: { boilingPoint: 102, volatility: 1, color: '#e6f0cf', appearance: 'pale yellow-green solution with a chlorine smell' },
  phenolphthalein: { boilingPoint: 95, volatility: 1.2, color: '#f4f4f4', appearance: 'clear, colourless liquid' },
  litmus: { boilingPoint: 100, volatility: 1, color: '#6a52b8', appearance: 'purple-blue solution' },
  methylorange: { boilingPoint: 100, volatility: 1, color: '#f57c00', appearance: 'orange solution' },
  universal: { boilingPoint: 95, volatility: 1.2, color: '#43a047', appearance: 'green solution' },
  starch: { boilingPoint: 100, volatility: 1, color: '#f2f4f4', appearance: 'cloudy, colourless liquid' },
  mg: { meltingPoint: 650, color: '#c9cdd1', appearance: 'silvery-grey metal ribbon' },
  al: { meltingPoint: 660, appearance: 'light silvery-grey powder' },
  zn: { meltingPoint: 420, color: '#a9aeb5', appearance: 'bluish-grey metal granules' },
  fe: { meltingPoint: 1538, color: '#4d5156', appearance: 'dark grey metal filings' },
  cu: { meltingPoint: 1085, color: '#b87333', appearance: 'reddish-brown metal turnings' },
  na: { meltingPoint: 98, appearance: 'soft silvery metal, stored under oil' },
  k: { meltingPoint: 63, appearance: 'soft silvery metal, stored under oil' },
  ca: { meltingPoint: 842, appearance: 'silvery-grey metal granules' },
  pb: { meltingPoint: 327, appearance: 'dull bluish-grey metal granules' },
  sn: { meltingPoint: 232, appearance: 'silvery-white metal granules' },
  caco3: { color: '#f0ede4', appearance: 'white powder or small marble chips' },
  fe2o3: { appearance: 'reddish-brown powder' },
  i2: { meltingPoint: 114, color: '#3a2b5c', appearance: 'dark violet-black shiny crystals' },
  kno3: { meltingPoint: 334, appearance: 'white crystals' },
  kclo3: { meltingPoint: 356, appearance: 'white crystals' },
  nh4no3: { meltingPoint: 170, appearance: 'white crystalline solid' },
  mno2: { color: '#2a2522', appearance: 'black-brown powder' },
  cuo: { meltingPoint: 1326, color: '#171717', appearance: 'black powder' },
  s: { meltingPoint: 115, boilingPoint: 445, color: '#f5d12b', appearance: 'bright yellow powder' },
  c: { appearance: 'black porous pieces' },
  p_red: { meltingPoint: 590, appearance: 'red-brown powder' },
  sucrose: { meltingPoint: 186, appearance: 'white sugar crystals' },
  caoh2_s: { meltingPoint: 580, appearance: 'white powder' },
};

// Dry residue colours for salt and hydroxide solutions. Anhydrous salts are mostly white.
const RESIDUE_COLORS: Record<string, string> = {
  cuso4: '#2a7fff',
  cu_no3: '#2a7fff',
  feso4: '#cfe3d4',
  fecl2: '#cfe3d4',
  fecl3: '#8a5a1f',
  cucl2: '#2f9e8f',
  kmno4: '#2f2140',
  fescn: '#6b1a16',
  starch_iodine: '#e8e4dc',
};

for (const c of CHEMICALS) {
  const p = PHYSICAL[c.id];
  if (p) Object.assign(c, p);
  if (c.state === 'liquid' && c.boilingPoint === undefined) c.boilingPoint = 100;
  if (c.state === 'liquid' && c.volatility === undefined) c.volatility = 1;
  if (!c.appearance) c.appearance = c.state === 'liquid' ? 'clear, colourless solution' : 'solid reagent';
}

// Every salt or hydroxide solution leaves its dissolved solid behind when the water boils away.
for (const c of [...CHEMICALS]) {
  if (c.state !== 'liquid' || c.hidden || c.residueId) continue;
  const isSalt = c.category === 'Salt';
  const isAlkali = (c.id === 'naoh' || c.id === 'koh') && c.category === 'Base';
  const isSpecial = c.id === 'kmno4' || c.id === 'bleach';
  if (!isSalt && !isAlkali && !isSpecial) continue;
  const resId = `${c.id}_residue`;
  const [r, g, b] = hexToRgb(c.color);
  const saturated = Math.max(r, g, b) - Math.min(r, g, b) > 0.12;
  CHEMICALS.push({
    id: resId,
    name: `${c.name} dry residue`,
    formula: c.formula,
    state: 'solid',
    color: RESIDUE_COLORS[c.id] ?? (saturated ? c.color : '#f2f2f0'),
    density: 2.2,
    category: 'Salt',
    appearance: 'solid residue left after evaporation',
    hidden: true,
  });
  c.residueId = resId;
}

export const CHEMICAL_MAP: Record<string, ChemicalDef> = Object.fromEntries(
  CHEMICALS.map((c) => [c.id, c]),
);

export const PALETTE_CHEMICALS: ChemicalDef[] = CHEMICALS.filter((c) => !c.hidden);

// ═══════════════════════════════════════════════════════════════════
//  APPARATUS
// ═══════════════════════════════════════════════════════════════════

export type VesselKind = 'beaker' | 'flask' | 'round' | 'cylinder' | 'dish' | 'watch' | 'tube' | 'funnel' | 'volumetric' | 'crucible' | 'gasjar';

export interface VesselTemplate {
  kind: VesselKind;
  name: string;
  capacityMl: number;
  /** Approximate footprint radius on the bench (m). */
  footprint: number;
  /** Height of the vessel (m). */
  height: number;
  /** Radius of the mouth opening (m). */
  mouthRadius: number;
  description: string;
}

export const VESSEL_TEMPLATES: Record<VesselKind, VesselTemplate> = {
  flask: { kind: 'flask', name: 'Conical Flask', capacityMl: 100, footprint: 0.085, height: 0.19, mouthRadius: 0.024, description: '100 mL · mixing and swirling' },
  beaker: { kind: 'beaker', name: 'Beaker', capacityMl: 100, footprint: 0.075, height: 0.105, mouthRadius: 0.045, description: '100 mL · general reactions' },
  tube: { kind: 'tube', name: 'Test Tube', capacityMl: 20, footprint: 0.03, height: 0.13, mouthRadius: 0.013, description: '20 mL · small-scale tests' },
  cylinder: { kind: 'cylinder', name: 'Measuring Cylinder', capacityMl: 50, footprint: 0.06, height: 0.25, mouthRadius: 0.019, description: '50 mL · measure volumes' },
  dish: { kind: 'dish', name: 'Evaporating Dish', capacityMl: 40, footprint: 0.085, height: 0.045, mouthRadius: 0.07, description: '40 mL · heating and evaporation' },
  watch: { kind: 'watch', name: 'Watch Glass', capacityMl: 20, footprint: 0.075, height: 0.02, mouthRadius: 0.06, description: '20 mL · small samples' },
  round: { kind: 'round', name: 'Round Flask', capacityMl: 100, footprint: 0.08, height: 0.17, mouthRadius: 0.018, description: '100 mL · boiling and heating' },
  funnel: { kind: 'funnel', name: 'Funnel', capacityMl: 50, footprint: 0.05, height: 0.146, mouthRadius: 0.046, description: '50 mL · filter and pour liquids' },
  volumetric: { kind: 'volumetric', name: 'Volumetric Flask', capacityMl: 100, footprint: 0.07, height: 0.196, mouthRadius: 0.012, description: '100 mL · exact volume preparation' },
  crucible: { kind: 'crucible', name: 'Crucible', capacityMl: 20, footprint: 0.04, height: 0.055, mouthRadius: 0.03, description: '20 mL · strong heating of solids' },
  gasjar: { kind: 'gasjar', name: 'Gas Jar', capacityMl: 250, footprint: 0.06, height: 0.16, mouthRadius: 0.047, description: '250 mL · collect and test gases' },
};

export const APPARATUS_ORDER: VesselKind[] = [
  'flask',
  'beaker',
  'tube',
  'cylinder',
  'round',
  'volumetric',
  'funnel',
  'dish',
  'crucible',
  'watch',
  'gasjar',
];

// ═══════════════════════════════════════════════════════════════════
//  VESSEL STATE
// ═══════════════════════════════════════════════════════════════════

export type FlameKind = 'none' | 'fire' | 'white' | 'explosion';

export interface PrecipitateState {
  color: string;
  label: string;
}

export interface GasState {
  id: string;
  label: string;
  color: string;
  timer: number;
}

export interface VesselState {
  id: string;
  kind: VesselKind;
  name: string;
  capacityMl: number;
  contents: Record<string, number>;
  temperature: number;
  color: string;
  pH: number;
  colorOverride: string | null;
  precipitate: PrecipitateState | null;
  gas: GasState | null;
  flame: FlameKind;
  /** Colour of the vessel flame (chemical flame test or burning reaction). */
  flameColor: string | null;
  flameTimer: number;
  smoke: number;
  boiling: boolean;
  heatOn: boolean;
  /** Heat multiplier from the flame control (1 = normal burner). */
  heatPower: number;
  /** Liquid that is boiling or evaporating strongly (for steam and the UI). */
  boilingLiquid: string | null;
  /** Millilitres of each liquid that have evaporated, used to weigh the dry residue. */
  evaporated: Record<string, number>;
  explosionSeq: number;
  reactionSeq: number;
  ruleCooldowns: Record<string, number>;
}

export type SandboxEventKind =
  | 'message'
  | 'reaction'
  | 'fire'
  | 'explosion'
  | 'gas'
  | 'precipitate'
  | 'boil'
  | 'extinguish'
  | 'pour'
  | 'clear';

export interface SandboxEvent {
  kind: SandboxEventKind;
  vesselId: string;
  text?: string;
  intensity?: number;
  color?: string;
}

export function createVesselState(id: string, kind: VesselKind = 'beaker', name?: string): VesselState {
  const tpl = VESSEL_TEMPLATES[kind];
  return {
    id,
    kind,
    name: name ?? tpl.name,
    capacityMl: tpl.capacityMl,
    contents: {},
    temperature: 25,
    color: '#dff2ff',
    pH: 7,
    colorOverride: null,
    precipitate: null,
    gas: null,
    flame: 'none',
    flameColor: null,
    flameTimer: 0,
    smoke: 0,
    boiling: false,
    heatOn: false,
    heatPower: 1,
    boilingLiquid: null,
    evaporated: {},
    explosionSeq: 0,
    reactionSeq: 0,
    ruleCooldowns: {},
  };
}

export function totalLiquid(vessel: VesselState): number {
  let total = 0;
  for (const [id, amount] of Object.entries(vessel.contents)) {
    if (CHEMICAL_MAP[id]?.state === 'liquid') total += amount;
  }
  return total;
}

export function totalSolids(vessel: VesselState): number {
  let total = 0;
  for (const [id, amount] of Object.entries(vessel.contents)) {
    if (CHEMICAL_MAP[id]?.state === 'solid') total += amount;
  }
  return total;
}

export function totalMass(vessel: VesselState): number {
  let mass = 0;
  for (const [id, amount] of Object.entries(vessel.contents)) {
    const def = CHEMICAL_MAP[id];
    if (def) mass += amount * def.density;
  }
  if (vessel.precipitate) mass += 1.5;
  return mass;
}

export function fillFraction(vessel: VesselState): number {
  const cap = vessel.capacityMl;
  return cap > 0 ? Math.min(1, totalLiquid(vessel) / cap) : 0;
}

export function isEmpty(vessel: VesselState): boolean {
  return Object.keys(vessel.contents).length === 0 && !vessel.precipitate;
}

// ═══════════════════════════════════════════════════════════════════
//  COLOUR / pH HELPERS
// ═══════════════════════════════════════════════════════════════════

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const to = (v: number) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0');
  return `#${to(r)}${to(g)}${to(b)}`;
}

function isColorless(def: ChemicalDef): boolean {
  if (def.id === 'water' || def.indicator) return true;
  const [r, g, b] = hexToRgb(def.color);
  return Math.max(r, g, b) - Math.min(r, g, b) < 0.14;
}

function universalColor(pH: number): string {
  if (pH < 3) return '#e53935';
  if (pH < 5) return '#fb8c00';
  if (pH < 6.5) return '#fdd835';
  if (pH <= 7.5) return '#43a047';
  if (pH <= 9) return '#1e88e5';
  if (pH <= 11) return '#3949ab';
  return '#8e24aa';
}

function activeIndicator(vessel: VesselState): IndicatorKind | null {
  const order: IndicatorKind[] = ['universal', 'phenolphthalein', 'litmus', 'methylorange', 'starch'];
  for (const kind of order) {
    for (const [id, amount] of Object.entries(vessel.contents)) {
      const def = CHEMICAL_MAP[id];
      if (def?.indicator === kind && amount >= 0.2) return kind;
    }
  }
  return null;
}

export function computePH(vessel: VesselState): number {
  let acid = 0;
  let base = 0;
  for (const [id, amount] of Object.entries(vessel.contents)) {
    const def = CHEMICAL_MAP[id];
    if (!def) continue;
    if (def.acid) acid += amount * def.acid;
    if (def.base) base += amount * def.base;
  }
  const net = base - acid;
  const pH = 7 + Math.max(-6, Math.min(6, net / 1.5));
  return Math.round(pH * 10) / 10;
}

export function computeColor(vessel: VesselState): string {
  if (vessel.colorOverride) return vessel.colorOverride;

  const indicator = activeIndicator(vessel);
  if (indicator) {
    const pH = computePH(vessel);
    if (indicator === 'phenolphthalein') return pH > 8.2 ? '#e91e63' : '#eef6ff';
    if (indicator === 'litmus') return pH < 5 ? '#e53935' : pH > 8 ? '#1e88e5' : '#7e57c2';
    if (indicator === 'methylorange') return pH < 4.5 ? '#e53935' : pH > 8 ? '#fdd835' : '#fb8c00';
    if (indicator === 'universal') return universalColor(pH);
    // Starch stays pale unless the blue-black starch–iodine complex is present.
  }

  let r = 0;
  let g = 0;
  let b = 0;
  let weight = 0;
  for (const [id, amount] of Object.entries(vessel.contents)) {
    const def = CHEMICAL_MAP[id];
    if (!def || def.state !== 'liquid' || isColorless(def)) continue;
    const [cr, cg, cb] = hexToRgb(def.color);
    const w = Math.max(0.1, amount);
    r += cr * w;
    g += cg * w;
    b += cb * w;
    weight += w;
  }

  if (weight === 0) {
    return vessel.precipitate ? vessel.precipitate.color : '#dff2ff';
  }

  r /= weight;
  g /= weight;
  b /= weight;

  if (vessel.precipitate) {
    const [pr, pg, pb] = hexToRgb(vessel.precipitate.color);
    r = r * 0.62 + pr * 0.38;
    g = g * 0.62 + pg * 0.38;
    b = b * 0.62 + pb * 0.38;
  }

  return rgbToHex(r, g, b);
}

// ═══════════════════════════════════════════════════════════════════
//  REACTION RULES
// ═══════════════════════════════════════════════════════════════════

interface RuleReactant {
  id: string;
  coeff: number;
  min?: number;
}

interface RuleProduct {
  id: string;
  coeff: number;
}

interface ReactionRule {
  id: string;
  reactants: RuleReactant[];
  products?: RuleProduct[];
  minTemp?: number;
  /** Rule fires only while the vessel sits on a flame. */
  requiresHeat?: boolean;
  requiresGas?: string;
  requiresPrecipitate?: string;
  /** Rule needs this chemical in the vessel but does not consume it (catalyst / test reagent). */
  requiresPresence?: string;
  maxExtent?: number;
  cooldown?: number;
  /** Message-only rule: do not consume anything. */
  noReaction?: boolean;
  /** Heat/colour rule that must not consume reactants. */
  noConsume?: boolean;
  effects: {
    color?: string;
    precipitate?: PrecipitateState;
    gas?: { id: string; label: string; color: string; duration?: number };
    heat?: number;
    flame?: FlameKind;
    /** Accurate flame colour for this reaction (for example blue for ethanol). */
    flameColor?: string;
    flameDuration?: number;
    smoke?: number;
    clearPrecipitate?: boolean;
    clearGas?: boolean;
    message: string;
    kind?: SandboxEventKind;
    intensity?: number;
  };
}

const RULES: ReactionRule[] = [
  // ── Violent reactions ─────────────────────────────────────────────
  {
    id: 'na-water-explosion',
    reactants: [{ id: 'na', coeff: 1, min: 2 }, { id: 'water', coeff: 1, min: 1 }],
    products: [{ id: 'naoh', coeff: 1 }],
    maxExtent: 100,
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 90,
      flame: 'explosion',
      flameColor: '#ffb347',
      flameDuration: 1.4,
      smoke: 0.9,
      color: '#3a3a3a',
      message: 'Sodium metal reacts violently with water: 2Na + 2H₂O → 2NaOH + H₂↑. The hydrogen ignites with a blast!',
      intensity: 1.2,
    },
  },
  {
    id: 'na-water-small',
    reactants: [{ id: 'na', coeff: 1, min: 0.4 }, { id: 'water', coeff: 1, min: 1 }],
    products: [{ id: 'naoh', coeff: 1 }],
    maxExtent: 100,
    cooldown: 1.2,
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 55,
      flame: 'fire',
      flameColor: '#ffb347',
      flameDuration: 4,
      smoke: 0.5,
      message: 'Sodium fizzes and burns on the water: 2Na + 2H₂O → 2NaOH + H₂↑.',
    },
  },
  {
    id: 'kmno4-glycerol',
    reactants: [{ id: 'kmno4', coeff: 1, min: 0.5 }, { id: 'glycerol', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    maxExtent: 5,
    cooldown: 0.6,
    effects: {
      flame: 'fire',
      flameColor: '#d05cff',
      flameDuration: 4.5,
      heat: 60,
      smoke: 0.7,
      color: '#3a2a1a',
      message: 'Potassium permanganate oxidises glycerol. The mixture bursts into flame!',
    },
  },

  // ── Oxygen generation ─────────────────────────────────────────────
  {
    id: 'h2o2-ki',
    reactants: [{ id: 'h2o2', coeff: 1, min: 0.5 }, { id: 'ki', coeff: 0.1, min: 0.2 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 0.1 }],
    maxExtent: 20,
    effects: {
      gas: { id: 'O2', label: 'O₂', color: '#e8f4ff', duration: 7 },
      heat: 12,
      message: 'Catalytic decomposition: 2H₂O₂ → 2H₂O + O₂↑. Oxygen bubbles rapidly.',
    },
  },
  {
    id: 'h2o2-kmno4',
    reactants: [{ id: 'h2o2', coeff: 1, min: 0.5 }, { id: 'kmno4', coeff: 0.1, min: 0.2 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 0.1 }],
    maxExtent: 20,
    effects: {
      gas: { id: 'O2', label: 'O₂', color: '#e8f4ff', duration: 7 },
      heat: 15,
      message: 'Potassium permanganate speeds up the breakdown of hydrogen peroxide: 2H₂O₂ → 2H₂O + O₂↑.',
    },
  },
  {
    id: 'bleach-h2o2',
    reactants: [{ id: 'bleach', coeff: 1, min: 0.5 }, { id: 'h2o2', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 1 }],
    maxExtent: 10,
    effects: {
      gas: { id: 'O2', label: 'O₂', color: '#e8f4ff', duration: 7 },
      heat: 10,
      message: 'Oxygen gas is released: NaOCl + H₂O₂ → NaCl + H₂O + O₂↑.',
    },
  },

  // ── Neutralisation ────────────────────────────────────────────────
  {
    id: 'hcl-naoh',
    reactants: [{ id: 'hcl', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 2 }],
    effects: { heat: 15, message: 'Neutralisation: HCl + NaOH → NaCl + H₂O. The mixture warms up.' },
  },
  {
    id: 'h2so4-naoh',
    reactants: [{ id: 'h2so4', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 2, min: 0.5 }],
    products: [{ id: 'water', coeff: 3 }],
    effects: { heat: 20, message: 'Neutralisation: H₂SO₄ + 2NaOH → Na₂SO₄ + 2H₂O. The mixture warms up.' },
  },
  {
    id: 'hno3-naoh',
    reactants: [{ id: 'hno3', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 2 }],
    effects: { heat: 15, message: 'Neutralisation: HNO₃ + NaOH → NaNO₃ + H₂O. The mixture warms up.' },
  },
  {
    id: 'hcl-koh',
    reactants: [{ id: 'hcl', coeff: 1, min: 0.5 }, { id: 'koh', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 2 }],
    effects: { heat: 15, message: 'Neutralisation: HCl + KOH → KCl + H₂O. The mixture warms up.' },
  },
  {
    id: 'h2so4-koh',
    reactants: [{ id: 'h2so4', coeff: 1, min: 0.5 }, { id: 'koh', coeff: 2, min: 0.5 }],
    products: [{ id: 'water', coeff: 3 }],
    effects: { heat: 20, message: 'Neutralisation: H₂SO₄ + 2KOH → K₂SO₄ + 2H₂O. The mixture warms up.' },
  },
  {
    id: 'hcl-caoh2',
    reactants: [{ id: 'hcl', coeff: 2, min: 0.5 }, { id: 'caoh2', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 3 }],
    effects: { heat: 15, message: 'Neutralisation: 2HCl + Ca(OH)₂ → CaCl₂ + 2H₂O. The mixture warms up.' },
  },
  {
    id: 'h2so4-dilution',
    reactants: [{ id: 'h2so4', coeff: 1, min: 0.5 }, { id: 'water', coeff: 1, min: 0.5 }],
    noConsume: true,
    cooldown: 2,
    effects: { heat: 18, message: 'Heat is released when sulphuric acid mixes with water. The mixture warms up.' },
  },

  // ── Carbonates + acid ─────────────────────────────────────────────
  {
    id: 'hcl-na2co3',
    reactants: [{ id: 'hcl', coeff: 2, min: 0.5 }, { id: 'na2co3', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 5,
      message: 'Effervescence: Na₂CO₃ + 2HCl → 2NaCl + H₂O + CO₂↑. Carbon dioxide bubbles form.',
    },
  },
  {
    id: 'hcl-nahco3',
    reactants: [{ id: 'hcl', coeff: 1, min: 0.5 }, { id: 'nahco3', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 1 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 5,
      message: 'Effervescence: NaHCO₃ + HCl → NaCl + H₂O + CO₂↑.',
    },
  },
  {
    id: 'h2so4-na2co3',
    reactants: [{ id: 'h2so4', coeff: 1, min: 0.5 }, { id: 'na2co3', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 1 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 5,
      message: 'Effervescence: Na₂CO₃ + H₂SO₄ → Na₂SO₄ + H₂O + CO₂↑.',
    },
  },
  {
    id: 'hcl-caco3',
    reactants: [{ id: 'hcl', coeff: 2, min: 0.5 }, { id: 'caco3', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 1 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 5,
      message: 'Marble chips dissolve with fizzing: CaCO₃ + 2HCl → CaCl₂ + H₂O + CO₂↑.',
    },
  },
  {
    id: 'hno3-caco3',
    reactants: [{ id: 'hno3', coeff: 2, min: 0.5 }, { id: 'caco3', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 1 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 5,
      message: 'Marble chips dissolve in nitric acid: CaCO₃ + 2HNO₃ → Ca(NO₃)₂ + H₂O + CO₂↑.',
    },
  },

  // ── Metals + acids ────────────────────────────────────────────────
  {
    id: 'hcl-mg',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }, { id: 'hcl', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 30,
      message: 'Magnesium reacts vigorously: Mg + 2HCl → MgCl₂ + H₂↑. Hydrogen gas and heat are produced.',
    },
  },
  {
    id: 'h2so4-mg',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }, { id: 'h2so4', coeff: 1, min: 0.5 }],
    products: [{ id: 'mgso4', coeff: 1 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 30,
      message: 'Magnesium reacts vigorously: Mg + H₂SO₄ → MgSO₄ + H₂↑.',
    },
  },
  {
    id: 'hcl-zn',
    reactants: [{ id: 'zn', coeff: 1, min: 0.4 }, { id: 'hcl', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 12,
      message: 'Zinc dissolves: Zn + 2HCl → ZnCl₂ + H₂↑.',
    },
  },
  {
    id: 'h2so4-zn',
    reactants: [{ id: 'zn', coeff: 1, min: 0.4 }, { id: 'h2so4', coeff: 1, min: 0.5 }],
    products: [{ id: 'znso4', coeff: 1 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 12,
      message: 'Zinc dissolves: Zn + H₂SO₄ → ZnSO₄ + H₂↑.',
    },
  },
  {
    id: 'hcl-fe',
    reactants: [{ id: 'fe', coeff: 1, min: 0.4 }, { id: 'hcl', coeff: 2, min: 0.5 }],
    products: [{ id: 'fecl2', coeff: 1 }, { id: 'aq', coeff: 1 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 6,
      message: 'Iron dissolves slowly: Fe + 2HCl → FeCl₂ + H₂↑. The solution turns pale green.',
    },
  },
  {
    id: 'h2so4-fe',
    reactants: [{ id: 'fe', coeff: 1, min: 0.4 }, { id: 'h2so4', coeff: 1, min: 0.5 }],
    products: [{ id: 'feso4', coeff: 1 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 6,
      message: 'Iron dissolves slowly: Fe + H₂SO₄ → FeSO₄ + H₂↑. The solution turns pale green.',
    },
  },
  {
    id: 'hcl-cu',
    reactants: [{ id: 'cu', coeff: 1, min: 0.4 }, { id: 'hcl', coeff: 1, min: 0.5 }],
    noReaction: true,
    cooldown: 2,
    effects: { message: 'Copper is less reactive than hydrogen. No reaction with dilute HCl.' },
  },
  {
    id: 'h2so4-cu',
    reactants: [{ id: 'cu', coeff: 1, min: 0.4 }, { id: 'h2so4', coeff: 1, min: 0.5 }],
    noReaction: true,
    cooldown: 2,
    effects: { message: 'Copper does not react with dilute sulphuric acid. No reaction.' },
  },
  {
    id: 'hno3-cu',
    reactants: [{ id: 'cu', coeff: 1, min: 0.4 }, { id: 'hno3', coeff: 4, min: 0.5 }],
    products: [{ id: 'cu_no3', coeff: 1 }, { id: 'water', coeff: 3 }],
    effects: {
      gas: { id: 'NO2', label: 'NO₂', color: '#b5651d', duration: 7 },
      heat: 15,
      message: 'Copper reacts with nitric acid: Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O. Brown NO₂ gas and a blue solution form.',
    },
  },

  // ── Displacement ──────────────────────────────────────────────────
  {
    id: 'fe-cuso4',
    reactants: [{ id: 'fe', coeff: 1, min: 0.4 }, { id: 'cuso4', coeff: 1, min: 0.5 }],
    products: [{ id: 'feso4', coeff: 1 }],
    effects: {
      precipitate: { color: '#b87333', label: 'Copper metal' },
      heat: 5,
      message: 'Iron displaces copper: Fe + CuSO₄ → FeSO₄ + Cu. The blue colour fades to pale green and copper deposits.',
    },
  },
  {
    id: 'zn-cuso4',
    reactants: [{ id: 'zn', coeff: 1, min: 0.4 }, { id: 'cuso4', coeff: 1, min: 0.5 }],
    products: [{ id: 'znso4', coeff: 1 }],
    effects: {
      precipitate: { color: '#b87333', label: 'Copper metal' },
      heat: 5,
      message: 'Zinc displaces copper: Zn + CuSO₄ → ZnSO₄ + Cu. The blue colour disappears and copper deposits.',
    },
  },
  {
    id: 'mg-cuso4',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }, { id: 'cuso4', coeff: 1, min: 0.5 }],
    products: [{ id: 'mgso4', coeff: 1 }],
    effects: {
      precipitate: { color: '#b87333', label: 'Copper metal' },
      heat: 10,
      message: 'Magnesium displaces copper: Mg + CuSO₄ → MgSO₄ + Cu. The blue colour disappears.',
    },
  },
  {
    id: 'cu-agno3',
    reactants: [{ id: 'cu', coeff: 1, min: 0.4 }, { id: 'agno3', coeff: 2, min: 0.5 }],
    products: [{ id: 'cu_no3', coeff: 1 }, { id: 'aq', coeff: 1 }],
    effects: {
      precipitate: { color: '#c0c0c0', label: 'Silver metal' },
      heat: 5,
      message: 'Copper displaces silver: Cu + 2AgNO₃ → Cu(NO₃)₂ + 2Ag. The solution turns blue and silver crystals form.',
    },
  },
  {
    id: 'fe-agno3',
    reactants: [{ id: 'fe', coeff: 1, min: 0.4 }, { id: 'agno3', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#c0c0c0', label: 'Silver metal' },
      heat: 5,
      message: 'Iron displaces silver: Fe + 2AgNO₃ → Fe(NO₃)₂ + 2Ag. Silver crystals form.',
    },
  },

  // ── Precipitation ─────────────────────────────────────────────────
  {
    id: 'agno3-nacl',
    reactants: [{ id: 'agno3', coeff: 1, min: 0.5 }, { id: 'nacl', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'AgCl' },
      message: 'White precipitate of AgCl forms: AgNO₃ + NaCl → AgCl↓ + NaNO₃.',
    },
  },
  {
    id: 'agno3-hcl',
    reactants: [{ id: 'agno3', coeff: 1, min: 0.5 }, { id: 'hcl', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'AgCl' },
      message: 'White precipitate of AgCl forms: AgNO₃ + HCl → AgCl↓ + HNO₃.',
    },
  },
  {
    id: 'agno3-ki',
    reactants: [{ id: 'agno3', coeff: 1, min: 0.5 }, { id: 'ki', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#fdd835', label: 'AgI' },
      message: 'Yellow precipitate of AgI forms: AgNO₃ + KI → AgI↓ + KNO₃.',
    },
  },
  {
    id: 'bacl2-na2so4',
    reactants: [{ id: 'bacl2', coeff: 1, min: 0.5 }, { id: 'na2so4', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'BaSO₄' },
      message: 'White precipitate of BaSO₄ forms: BaCl₂ + Na₂SO₄ → BaSO₄↓ + 2NaCl.',
    },
  },
  {
    id: 'bacl2-cuso4',
    reactants: [{ id: 'bacl2', coeff: 1, min: 0.5 }, { id: 'cuso4', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'BaSO₄' },
      message: 'White BaSO₄ precipitate forms: BaCl₂ + CuSO₄ → BaSO₄↓ + CuCl₂. The blue colour stays in solution.',
    },
  },
  {
    id: 'cuso4-naoh',
    reactants: [{ id: 'cuso4', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#2196f3', label: 'Cu(OH)₂' },
      message: 'Blue gelatinous precipitate of Cu(OH)₂ forms: CuSO₄ + 2NaOH → Cu(OH)₂↓ + Na₂SO₄.',
    },
  },
  {
    id: 'fecl3-naoh',
    reactants: [{ id: 'fecl3', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 3, min: 0.5 }],
    products: [{ id: 'aq', coeff: 4 }],
    effects: {
      precipitate: { color: '#8b4513', label: 'Fe(OH)₃' },
      message: 'Brown precipitate of Fe(OH)₃ forms: FeCl₃ + 3NaOH → Fe(OH)₃↓ + 3NaCl.',
    },
  },
  {
    id: 'fecl2-naoh',
    reactants: [{ id: 'fecl2', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#7cb342', label: 'Fe(OH)₂' },
      message: 'Dirty green precipitate of Fe(OH)₂ forms: FeCl₂ + 2NaOH → Fe(OH)₂↓ + 2NaCl.',
    },
  },
  {
    id: 'pbno3-ki',
    reactants: [{ id: 'pbno3', coeff: 1, min: 0.5 }, { id: 'ki', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#fdd835', label: 'PbI₂' },
      message: 'Yellow precipitate of PbI₂ forms: Pb(NO₃)₂ + 2KI → PbI₂↓ + 2KNO₃.',
    },
  },
  {
    id: 'pbno3-nacl',
    reactants: [{ id: 'pbno3', coeff: 1, min: 0.5 }, { id: 'nacl', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'PbCl₂' },
      message: 'White precipitate of PbCl₂ forms: Pb(NO₃)₂ + 2NaCl → PbCl₂↓ + 2NaNO₃.',
    },
  },
  {
    id: 'cuso4-na2co3',
    reactants: [{ id: 'cuso4', coeff: 1, min: 0.5 }, { id: 'na2co3', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#2e8b8b', label: 'CuCO₃' },
      message: 'Blue-green precipitate of CuCO₃ forms: CuSO₄ + Na₂CO₃ → CuCO₃↓ + Na₂SO₄.',
    },
  },
  {
    id: 'fecl3-na2co3',
    reactants: [{ id: 'fecl3', coeff: 2, min: 0.5 }, { id: 'na2co3', coeff: 3, min: 0.5 }],
    products: [{ id: 'aq', coeff: 5 }],
    effects: {
      precipitate: { color: '#8b4513', label: 'Fe(OH)₃' },
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      message: 'Brown Fe(OH)₃ precipitate and CO₂ gas form: 2FeCl₃ + 3Na₂CO₃ + 3H₂O → 2Fe(OH)₃↓ + 3CO₂↑ + 6NaCl.',
    },
  },

  // ── Precipitates that dissolve in acid ────────────────────────────
  {
    id: 'cuoh2-hcl',
    reactants: [{ id: 'hcl', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    requiresPrecipitate: 'Cu(OH)₂',
    effects: {
      clearPrecipitate: true,
      color: '#2aa198',
      message: 'The blue Cu(OH)₂ precipitate dissolves in HCl: Cu(OH)₂ + 2HCl → CuCl₂ + 2H₂O.',
    },
  },
  {
    id: 'feoh3-hcl',
    reactants: [{ id: 'hcl', coeff: 3, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    requiresPrecipitate: 'Fe(OH)₃',
    effects: {
      clearPrecipitate: true,
      color: '#c98a2e',
      message: 'The brown Fe(OH)₃ precipitate dissolves in HCl: Fe(OH)₃ + 3HCl → FeCl₃ + 3H₂O.',
    },
  },

  // ── Colour tests ──────────────────────────────────────────────────
  {
    id: 'fecl3-kscn',
    reactants: [{ id: 'fecl3', coeff: 1, min: 0.3 }, { id: 'kscn', coeff: 3, min: 0.5 }],
    products: [{ id: 'fescn', coeff: 1 }, { id: 'aq', coeff: 3 }],
    effects: { message: 'Blood-red colour appears: Fe³⁺ + 3SCN⁻ → Fe(SCN)₃.' },
  },
  {
    id: 'i2-starch',
    reactants: [{ id: 'i2', coeff: 1, min: 0.3 }, { id: 'starch', coeff: 0.2, min: 0.5 }],
    products: [{ id: 'starch_iodine', coeff: 0.2 }],
    effects: { message: 'Iodine turns starch solution blue-black.' },
  },
  {
    id: 'iodine_sol-starch',
    reactants: [{ id: 'iodine_sol', coeff: 0.5, min: 0.3 }, { id: 'starch', coeff: 0.5, min: 0.4 }],
    products: [{ id: 'starch_iodine', coeff: 0.5 }],
    effects: { message: 'Aqueous iodine reacts with starch to form a deep blue-black complex!' },
  },

  // ── Gas evolution ─────────────────────────────────────────────────
  {
    id: 'nh4cl-naoh',
    reactants: [{ id: 'nh4cl', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 1 }],
    effects: {
      gas: { id: 'NH3', label: 'NH₃', color: '#e8f4ff', duration: 7 },
      heat: 8,
      message: 'Ammonia gas is released: NH₄Cl + NaOH → NaCl + NH₃↑ + H₂O. It has a pungent smell.',
    },
  },
  {
    id: 'hcl-kmno4',
    reactants: [{ id: 'kmno4', coeff: 1, min: 0.4 }, { id: 'hcl', coeff: 4, min: 0.5 }],
    products: [{ id: 'water', coeff: 4 }, { id: 'aq', coeff: 1 }],
    effects: {
      gas: { id: 'Cl2', label: 'Cl₂', color: '#c5e86c', duration: 7 },
      heat: 10,
      message: 'Chlorine gas is evolved: 2KMnO₄ + 16HCl → 2KCl + 2MnCl₂ + 5Cl₂↑ + 8H₂O. Yellow-green fumes form.',
    },
  },
  {
    id: 'bleach-hcl',
    reactants: [{ id: 'bleach', coeff: 1, min: 0.5 }, { id: 'hcl', coeff: 2, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'Cl2', label: 'Cl₂', color: '#c5e86c', duration: 7 },
      heat: 8,
      message: 'Chlorine gas forms from bleach and acid: NaOCl + 2HCl → NaCl + Cl₂↑ + H₂O.',
    },
  },

  // ── Heat-triggered reactions ──────────────────────────────────────
  {
    id: 'ethanol-fire',
    reactants: [{ id: 'ethanol', coeff: 1, min: 1 }],
    minTemp: 55,
    maxExtent: 1,
    cooldown: 1.5,
    effects: {
      flame: 'fire',
      flameColor: '#4d8cff',
      flameDuration: 4.5,
      heat: 15,
      message: 'Ethanol vapour ignites with a pale blue flame! C₂H₅OH + 3O₂ → 2CO₂ + 3H₂O.',
    },
  },
  {
    id: 'mg-burn',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }],
    minTemp: 80,
    maxExtent: 1,
    cooldown: 1.6,
    effects: {
      flame: 'white',
      flameColor: '#ffffff',
      flameDuration: 2.6,
      heat: 120,
      smoke: 0.4,
      message: 'Magnesium burns with a dazzling white flame: 2Mg + O₂ → 2MgO.',
    },
  },
  {
    id: 'h2-explode',
    reactants: [],
    requiresGas: 'H2',
    minTemp: 55,
    maxExtent: 1,
    cooldown: 1.5,
    effects: {
      clearGas: true,
      flame: 'explosion',
      flameColor: '#9cd4ff',
      flameDuration: 1.3,
      smoke: 0.25,
      heat: 40,
      message: 'Hydrogen gas ignites with a pop! 2H₂ + O₂ → 2H₂O.',
      intensity: 0.9,
    },
  },
  {
    id: 'thermite',
    reactants: [{ id: 'fe2o3', coeff: 1, min: 0.5 }, { id: 'al', coeff: 2, min: 0.5 }],
    minTemp: 120,
    maxExtent: 2,
    cooldown: 2,
    effects: {
      flame: 'explosion',
      flameColor: '#ffcf66',
      flameDuration: 1.5,
      heat: 250,
      smoke: 0.9,
      color: '#3a2a1a',
      message: 'Thermite reaction: Fe₂O₃ + 2Al → 2Fe + Al₂O₃. Intense heat, sparks and molten iron!',
      intensity: 1.1,
    },
  },
  {
    id: 'nahco3-decompose',
    reactants: [{ id: 'nahco3', coeff: 1, min: 0.5 }],
    minTemp: 80,
    maxExtent: 2,
    cooldown: 1.5,
    products: [{ id: 'na2co3', coeff: 0.5 }, { id: 'water', coeff: 0.5 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 5,
      message: 'Sodium bicarbonate decomposes on heating: 2NaHCO₃ → Na₂CO₃ + H₂O + CO₂↑.',
    },
  },
  {
    id: 'h2o2-decompose',
    reactants: [{ id: 'h2o2', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }],
    minTemp: 80,
    maxExtent: 2,
    cooldown: 1.5,
    effects: {
      gas: { id: 'O2', label: 'O₂', color: '#e8f4ff', duration: 6 },
      heat: 5,
      message: 'Hydrogen peroxide decomposes on heating: 2H₂O₂ → 2H₂O + O₂↑.',
    },
  },
  {
    id: 'caco3-decompose',
    reactants: [{ id: 'caco3', coeff: 1, min: 0.5 }],
    minTemp: 200,
    maxExtent: 2,
    cooldown: 2,
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      message: 'Calcium carbonate decomposes at high temperature: CaCO₃ → CaO + CO₂↑.',
    },
  },
  {
    id: 'kmno4-decompose',
    reactants: [{ id: 'kmno4', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 1 }],
    minTemp: 200,
    maxExtent: 1,
    cooldown: 2,
    effects: {
      gas: { id: 'O2', label: 'O₂', color: '#e8f4ff', duration: 6 },
      message: 'Potassium permanganate decomposes on strong heating: 2KMnO₄ → K₂MnO₄ + MnO₂ + O₂↑.',
    },
  },

  // ── Additional Violent & Element-Element Combinations ─────────────
  {
    id: 'na-hcl',
    reactants: [{ id: 'na', coeff: 1, min: 0.4 }, { id: 'hcl', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 1 }],
    maxExtent: 100,
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 110,
      flame: 'explosion',
      flameDuration: 1.4,
      smoke: 0.9,
      message: 'Sodium reacts explosively with HCl: 2Na + 2HCl → 2NaCl + H₂↑!',
      intensity: 1.25,
    },
  },
  {
    id: 'na-h2so4',
    reactants: [{ id: 'na', coeff: 1, min: 0.4 }, { id: 'h2so4', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 1 }],
    maxExtent: 100,
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 120,
      flame: 'explosion',
      flameDuration: 1.4,
      smoke: 0.9,
      message: 'Sodium reacts explosively with sulphuric acid: 2Na + H₂SO₄ → Na₂SO₄ + H₂↑!',
      intensity: 1.3,
    },
  },
  {
    id: 'na-hno3',
    reactants: [{ id: 'na', coeff: 1, min: 0.4 }, { id: 'hno3', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 1 }],
    maxExtent: 100,
    effects: {
      gas: { id: 'NO2', label: 'NO₂', color: '#b5651d', duration: 7 },
      heat: 115,
      flame: 'explosion',
      flameDuration: 1.4,
      smoke: 0.9,
      message: 'Sodium reacts violently with nitric acid, releasing brown NO₂ fumes and fire!',
      intensity: 1.25,
    },
  },
  {
    id: 'na-ethanol',
    reactants: [{ id: 'na', coeff: 1, min: 0.4 }, { id: 'ethanol', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 1 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 7 },
      heat: 22,
      message: 'Sodium fizzes steadily in ethanol: 2Na + 2C₂H₅OH → 2C₂H₅ONa + H₂↑.',
    },
  },
  {
    id: 'na-i2',
    reactants: [{ id: 'na', coeff: 2, min: 0.4 }, { id: 'i2', coeff: 1, min: 0.3 }],
    products: [{ id: 'aq', coeff: 1 }],
    maxExtent: 2,
    effects: {
      flame: 'fire',
      flameDuration: 2.5,
      heat: 75,
      smoke: 0.65,
      precipitate: { color: '#f5f5f5', label: 'NaI' },
      message: 'Sodium and iodine combine vigorously: 2Na + I₂ → 2NaI (white sodium iodide salt).',
    },
  },
  {
    id: 'al-i2-water',
    reactants: [{ id: 'al', coeff: 2, min: 0.4 }, { id: 'i2', coeff: 3, min: 0.3 }, { id: 'water', coeff: 0.2, min: 0.2 }],
    products: [{ id: 'aq', coeff: 1 }],
    maxExtent: 2,
    effects: {
      flame: 'fire',
      flameDuration: 3.5,
      heat: 95,
      smoke: 0.85,
      gas: { id: 'I2', label: 'I₂ vapour', color: '#9c27b0', duration: 7 },
      message: 'Water catalyses Aluminium + Iodine: 2Al + 3I₂ → 2AlI₃! Purple iodine vapour and flames erupt!',
    },
  },
  {
    id: 'al-i2-heat',
    reactants: [{ id: 'al', coeff: 2, min: 0.4 }, { id: 'i2', coeff: 3, min: 0.3 }],
    products: [{ id: 'aq', coeff: 1 }],
    minTemp: 65,
    maxExtent: 2,
    effects: {
      flame: 'fire',
      flameDuration: 3.5,
      heat: 95,
      smoke: 0.85,
      gas: { id: 'I2', label: 'I₂ vapour', color: '#9c27b0', duration: 7 },
      message: 'Aluminium and iodine react exothermically on warming: 2Al + 3I₂ → 2AlI₃ with purple I₂ vapour!',
    },
  },
  {
    id: 'zn-i2-water',
    reactants: [{ id: 'zn', coeff: 1, min: 0.4 }, { id: 'i2', coeff: 1, min: 0.3 }, { id: 'water', coeff: 0.2, min: 0.2 }],
    products: [{ id: 'aq', coeff: 1 }],
    effects: {
      heat: 45,
      smoke: 0.55,
      gas: { id: 'I2', label: 'I₂ vapour', color: '#9c27b0', duration: 6 },
      precipitate: { color: '#f3f4f6', label: 'ZnI₂' },
      message: 'Zinc combines with iodine: Zn + I₂ → ZnI₂, releasing purple iodine vapour and heat.',
    },
  },
  {
    id: 'mg-i2-heat',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }, { id: 'i2', coeff: 1, min: 0.3 }],
    products: [{ id: 'aq', coeff: 1 }],
    minTemp: 75,
    effects: {
      flame: 'white',
      flameDuration: 2.2,
      heat: 85,
      smoke: 0.65,
      gas: { id: 'I2', label: 'I₂ vapour', color: '#9c27b0', duration: 6 },
      message: 'Magnesium combines with iodine on heating: Mg + I₂ → MgI₂ with a bright flash!',
    },
  },
  {
    id: 'fe-i2-heat',
    reactants: [{ id: 'fe', coeff: 1, min: 0.4 }, { id: 'i2', coeff: 1, min: 0.3 }],
    products: [{ id: 'aq', coeff: 1 }],
    minTemp: 90,
    effects: {
      heat: 30,
      smoke: 0.45,
      precipitate: { color: '#5c4033', label: 'FeI₂' },
      message: 'Iron filings combine with iodine on heating: Fe + I₂ → FeI₂.',
    },
  },
  {
    id: 'cu-i2-heat',
    reactants: [{ id: 'cu', coeff: 2, min: 0.4 }, { id: 'i2', coeff: 1, min: 0.3 }],
    products: [{ id: 'aq', coeff: 1 }],
    minTemp: 90,
    effects: {
      heat: 20,
      precipitate: { color: '#d6d3c9', label: 'CuI' },
      message: 'Copper combines with iodine on heating: 2Cu + I₂ → 2CuI.',
    },
  },
  {
    id: 'mg-fe2o3-thermite',
    reactants: [{ id: 'fe2o3', coeff: 1, min: 0.4 }, { id: 'mg', coeff: 3, min: 0.4 }],
    minTemp: 120,
    maxExtent: 2,
    cooldown: 2,
    effects: {
      flame: 'white',
      flameDuration: 2.6,
      heat: 220,
      smoke: 0.85,
      color: '#3a2a1a',
      message: 'Magnesium reduces iron(III) oxide: 3Mg + Fe₂O₃ → 3MgO + 2Fe with brilliant white sparks!',
    },
  },

  // ── Additional Neutralisations & Carbonate Reactions ──────────────
  {
    id: 'hno3-koh',
    reactants: [{ id: 'hno3', coeff: 1, min: 0.5 }, { id: 'koh', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 2 }],
    effects: { heat: 15, message: 'Neutralisation: HNO₃ + KOH → KNO₃ + H₂O. The mixture warms up.' },
  },
  {
    id: 'h2so4-caoh2',
    reactants: [{ id: 'h2so4', coeff: 1, min: 0.5 }, { id: 'caoh2', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 2 }],
    effects: {
      heat: 16,
      precipitate: { color: '#f5f5f5', label: 'CaSO₄' },
      message: 'Neutralisation & white precipitate: H₂SO₄ + Ca(OH)₂ → CaSO₄↓ + 2H₂O.',
    },
  },
  {
    id: 'hno3-caoh2',
    reactants: [{ id: 'hno3', coeff: 2, min: 0.5 }, { id: 'caoh2', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 3 }],
    effects: { heat: 15, message: 'Neutralisation: 2HNO₃ + Ca(OH)₂ → Ca(NO₃)₂ + 2H₂O.' },
  },
  {
    id: 'h2so4-nahco3',
    reactants: [{ id: 'h2so4', coeff: 1, min: 0.5 }, { id: 'nahco3', coeff: 2, min: 0.5 }],
    products: [{ id: 'water', coeff: 2 }, { id: 'aq', coeff: 1 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 6,
      message: 'Effervescence: 2NaHCO₃ + H₂SO₄ → Na₂SO₄ + 2H₂O + 2CO₂↑.',
    },
  },
  {
    id: 'hno3-na2co3',
    reactants: [{ id: 'hno3', coeff: 2, min: 0.5 }, { id: 'na2co3', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 6,
      message: 'Effervescence: Na₂CO₃ + 2HNO₃ → 2NaNO₃ + H₂O + CO₂↑.',
    },
  },
  {
    id: 'hno3-nahco3',
    reactants: [{ id: 'hno3', coeff: 1, min: 0.5 }, { id: 'nahco3', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 1 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 5,
      message: 'Effervescence: NaHCO₃ + HNO₃ → NaNO₃ + H₂O + CO₂↑.',
    },
  },
  {
    id: 'h2so4-caco3',
    reactants: [{ id: 'h2so4', coeff: 1, min: 0.5 }, { id: 'caco3', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      precipitate: { color: '#f5f5f5', label: 'CaSO₄' },
      heat: 6,
      message: 'Marble reacts with H₂SO₄: CaCO₃ + H₂SO₄ → CaSO₄↓ + H₂O + CO₂↑.',
    },
  },
  {
    id: 'caoh2-co2-milkiness',
    reactants: [{ id: 'caoh2', coeff: 1, min: 0.5 }],
    requiresGas: 'CO2',
    products: [{ id: 'water', coeff: 1 }],
    effects: {
      clearGas: true,
      precipitate: { color: '#f8fafc', label: 'CaCO₃' },
      message: 'Lime water turns milky! Ca(OH)₂ + CO₂ → CaCO₃↓ + H₂O.',
    },
  },
  {
    id: 'caoh2-na2co3',
    reactants: [{ id: 'caoh2', coeff: 1, min: 0.5 }, { id: 'na2co3', coeff: 1, min: 0.5 }],
    products: [{ id: 'naoh', coeff: 2 }],
    effects: {
      precipitate: { color: '#f8fafc', label: 'CaCO₃' },
      message: 'Milky white CaCO₃ precipitate forms: Ca(OH)₂ + Na₂CO₃ → CaCO₃↓ + 2NaOH.',
    },
  },

  // ── Additional Metals + Acids / Alkalis / Hot Water ───────────────
  {
    id: 'hcl-al',
    reactants: [{ id: 'al', coeff: 2, min: 0.4 }, { id: 'hcl', coeff: 6, min: 0.5 }],
    products: [{ id: 'aq', coeff: 4 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 35,
      message: 'Aluminium dissolves vigorously in HCl: 2Al + 6HCl → 2AlCl₃ + 3H₂↑.',
    },
  },
  {
    id: 'h2so4-al',
    reactants: [{ id: 'al', coeff: 2, min: 0.4 }, { id: 'h2so4', coeff: 3, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 30,
      message: 'Aluminium reacts with sulphuric acid: 2Al + 3H₂SO₄ → Al₂(SO₄)₃ + 3H₂↑.',
    },
  },
  {
    id: 'al-naoh',
    reactants: [{ id: 'al', coeff: 2, min: 0.4 }, { id: 'naoh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 25,
      message: 'Amphoteric aluminium reacts with NaOH: 2Al + 2NaOH + 2H₂O → 2NaAlO₂ + 3H₂↑.',
    },
  },
  {
    id: 'al-koh',
    reactants: [{ id: 'al', coeff: 2, min: 0.4 }, { id: 'koh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 25,
      message: 'Amphoteric aluminium reacts with KOH: 2Al + 2KOH + 2H₂O → 2KAlO₂ + 3H₂↑.',
    },
  },
  {
    id: 'zn-naoh',
    reactants: [{ id: 'zn', coeff: 1, min: 0.4 }, { id: 'naoh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 7 },
      heat: 14,
      message: 'Amphoteric zinc reacts with hot NaOH: Zn + 2NaOH → Na₂ZnO₂ + H₂↑.',
    },
  },
  {
    id: 'hno3-mg',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }, { id: 'hno3', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 28,
      message: 'Magnesium reacts with dilute nitric acid: Mg + 2HNO₃ → Mg(NO₃)₂ + H₂↑.',
    },
  },
  {
    id: 'hno3-zn',
    reactants: [{ id: 'zn', coeff: 3, min: 0.4 }, { id: 'hno3', coeff: 8, min: 0.5 }],
    products: [{ id: 'water', coeff: 4 }, { id: 'aq', coeff: 3 }],
    effects: {
      gas: { id: 'NO2', label: 'NO₂', color: '#b5651d', duration: 7 },
      heat: 20,
      message: 'Zinc reacts with nitric acid, evolving reddish-brown NO₂ fumes!',
    },
  },
  {
    id: 'hno3-fe',
    reactants: [{ id: 'fe', coeff: 1, min: 0.4 }, { id: 'hno3', coeff: 4, min: 0.5 }],
    products: [{ id: 'feno3', coeff: 1 }, { id: 'water', coeff: 2 }],
    effects: {
      gas: { id: 'NO2', label: 'NO₂', color: '#b5651d', duration: 7 },
      heat: 20,
      message: 'Iron reacts with nitric acid to form amber-brown Fe(NO₃)₃ and NO₂↑ gas.',
    },
  },
  {
    id: 'mg-hot-water',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }, { id: 'water', coeff: 2, min: 1 }],
    products: [{ id: 'aq', coeff: 1 }],
    minTemp: 70,
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 7 },
      precipitate: { color: '#f5f5f5', label: 'Mg(OH)₂' },
      message: 'Magnesium reacts with hot water: Mg + 2H₂O → Mg(OH)₂↓ + H₂↑.',
    },
  },

  // ── Additional Displacements ──────────────────────────────────────
  {
    id: 'al-cuso4',
    reactants: [{ id: 'al', coeff: 2, min: 0.4 }, { id: 'cuso4', coeff: 3, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#b87333', label: 'Copper metal' },
      heat: 12,
      message: 'Aluminium displaces copper: 2Al + 3CuSO₄ → Al₂(SO₄)₃ + 3Cu↓.',
    },
  },
  {
    id: 'mg-agno3',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }, { id: 'agno3', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#d1d5db', label: 'Silver metal' },
      heat: 12,
      message: 'Magnesium displaces silver: Mg + 2AgNO₃ → Mg(NO₃)₂ + 2Ag↓.',
    },
  },
  {
    id: 'zn-agno3',
    reactants: [{ id: 'zn', coeff: 1, min: 0.4 }, { id: 'agno3', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#d1d5db', label: 'Silver metal' },
      heat: 8,
      message: 'Zinc displaces silver: Zn + 2AgNO₃ → Zn(NO₃)₂ + 2Ag↓.',
    },
  },
  {
    id: 'al-agno3',
    reactants: [{ id: 'al', coeff: 1, min: 0.4 }, { id: 'agno3', coeff: 3, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#d1d5db', label: 'Silver metal' },
      heat: 10,
      message: 'Aluminium displaces silver: Al + 3AgNO₃ → Al(NO₃)₃ + 3Ag↓.',
    },
  },
  {
    id: 'zn-pbno3',
    reactants: [{ id: 'zn', coeff: 1, min: 0.4 }, { id: 'pbno3', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 1 }],
    effects: {
      precipitate: { color: '#6b7280', label: 'Lead tree (Pb)' },
      heat: 6,
      message: 'Zinc displaces lead: Zn + Pb(NO₃)₂ → Zn(NO₃)₂ + Pb↓ (metallic lead crystals form!).',
    },
  },
  {
    id: 'mg-pbno3',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }, { id: 'pbno3', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 1 }],
    effects: {
      precipitate: { color: '#6b7280', label: 'Lead metal (Pb)' },
      heat: 10,
      message: 'Magnesium displaces lead: Mg + Pb(NO₃)₂ → Mg(NO₃)₂ + Pb↓.',
    },
  },
  {
    id: 'fe-pbno3',
    reactants: [{ id: 'fe', coeff: 1, min: 0.4 }, { id: 'pbno3', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 1 }],
    effects: {
      precipitate: { color: '#6b7280', label: 'Lead metal (Pb)' },
      heat: 5,
      message: 'Iron displaces lead: Fe + Pb(NO₃)₂ → Fe(NO₃)₂ + Pb↓.',
    },
  },
  {
    id: 'mg-znso4',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }, { id: 'znso4', coeff: 1, min: 0.5 }],
    products: [{ id: 'mgso4', coeff: 1 }],
    effects: {
      precipitate: { color: '#9ca3af', label: 'Zinc metal' },
      heat: 8,
      message: 'Magnesium displaces zinc: Mg + ZnSO₄ → MgSO₄ + Zn↓.',
    },
  },
  {
    id: 'zn-feso4',
    reactants: [{ id: 'zn', coeff: 1, min: 0.4 }, { id: 'feso4', coeff: 1, min: 0.5 }],
    products: [{ id: 'znso4', coeff: 1 }],
    effects: {
      precipitate: { color: '#4b5563', label: 'Iron metal' },
      heat: 6,
      message: 'Zinc displaces iron: Zn + FeSO₄ → ZnSO₄ + Fe↓. The pale green colour fades.',
    },
  },
  {
    id: 'mg-feso4',
    reactants: [{ id: 'mg', coeff: 1, min: 0.4 }, { id: 'feso4', coeff: 1, min: 0.5 }],
    products: [{ id: 'mgso4', coeff: 1 }],
    effects: {
      precipitate: { color: '#4b5563', label: 'Iron metal' },
      heat: 10,
      message: 'Magnesium displaces iron: Mg + FeSO₄ → MgSO₄ + Fe↓.',
    },
  },
  {
    id: 'cu-fecl3',
    reactants: [{ id: 'cu', coeff: 1, min: 0.4 }, { id: 'fecl3', coeff: 2, min: 0.5 }],
    products: [{ id: 'fecl2', coeff: 2 }, { id: 'cucl2', coeff: 1 }],
    effects: {
      heat: 8,
      message: 'Copper etching reaction: Cu + 2FeCl₃ → CuCl₂ + 2FeCl₂. The amber solution turns green-teal.',
    },
  },

  // ── Additional Precipitations & Redox / Dissolution ───────────────
  {
    id: 'bacl2-h2so4',
    reactants: [{ id: 'bacl2', coeff: 1, min: 0.5 }, { id: 'h2so4', coeff: 1, min: 0.5 }],
    products: [{ id: 'hcl', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'BaSO₄' },
      message: 'White precipitate of BaSO₄ forms: BaCl₂ + H₂SO₄ → BaSO₄↓ + 2HCl.',
    },
  },
  {
    id: 'bacl2-znso4',
    reactants: [{ id: 'bacl2', coeff: 1, min: 0.5 }, { id: 'znso4', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'BaSO₄' },
      message: 'White precipitate of BaSO₄ forms: BaCl₂ + ZnSO₄ → BaSO₄↓ + ZnCl₂.',
    },
  },
  {
    id: 'bacl2-feso4',
    reactants: [{ id: 'bacl2', coeff: 1, min: 0.5 }, { id: 'feso4', coeff: 1, min: 0.5 }],
    products: [{ id: 'fecl2', coeff: 1 }, { id: 'aq', coeff: 1 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'BaSO₄' },
      message: 'White precipitate of BaSO₄ forms: BaCl₂ + FeSO₄ → BaSO₄↓ + FeCl₂.',
    },
  },

  // ── Catalysts and oxygen preparation ─────────────────────────────
  {
    id: 'h2o2-mno2',
    reactants: [{ id: 'h2o2', coeff: 1, min: 0.5 }],
    requiresPresence: 'mno2',
    products: [{ id: 'water', coeff: 1 }],
    maxExtent: 20,
    effects: {
      gas: { id: 'O2', label: 'O₂', color: '#e8f4ff', duration: 7 },
      heat: 18,
      message: 'Manganese dioxide catalyses the breakdown of hydrogen peroxide: 2H₂O₂ → 2H₂O + O₂↑. Oxygen bubbles out rapidly.',
    },
  },
  {
    id: 'kclo3-mno2',
    reactants: [{ id: 'kclo3', coeff: 1, min: 0.5 }],
    requiresPresence: 'mno2',
    minTemp: 130,
    maxExtent: 1.5,
    cooldown: 0.9,
    effects: {
      gas: { id: 'O2', label: 'O₂', color: '#e8f4ff', duration: 8 },
      message: 'Manganese dioxide speeds up oxygen release from potassium chlorate: 2KClO₃ → 2KCl + 3O₂↑.',
    },
  },
  {
    id: 'kclo3-decompose',
    reactants: [{ id: 'kclo3', coeff: 1, min: 0.5 }],
    minTemp: 220,
    maxExtent: 1.5,
    cooldown: 1.6,
    effects: {
      gas: { id: 'O2', label: 'O₂', color: '#e8f4ff', duration: 8 },
      message: 'Potassium chlorate decomposes on strong heating: 2KClO₃ → 2KCl + 3O₂↑.',
    },
  },

  // ── Burning non-metals ───────────────────────────────────────────
  {
    id: 's-burn',
    reactants: [{ id: 's', coeff: 1, min: 0.4 }],
    minTemp: 120,
    maxExtent: 1,
    cooldown: 1.5,
    effects: {
      flame: 'fire',
      flameColor: '#4f7dff',
      flameDuration: 3,
      heat: 25,
      smoke: 0.5,
      gas: { id: 'SO2', label: 'SO₂', color: '#eef4ff', duration: 6 },
      message: 'Sulphur melts and burns with a blue flame: S + O₂ → SO₂↑. The gas smells choking.',
    },
  },
  {
    id: 'c-burn',
    reactants: [{ id: 'c', coeff: 1, min: 0.4 }],
    minTemp: 200,
    maxExtent: 1,
    cooldown: 1.6,
    effects: {
      flame: 'fire',
      flameColor: '#ff7a1a',
      flameDuration: 3.2,
      heat: 30,
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      message: 'Charcoal glows red and burns: C + O₂ → CO₂↑.',
    },
  },
  {
    id: 'p-red-burn',
    reactants: [{ id: 'p_red', coeff: 1, min: 0.4 }],
    minTemp: 150,
    maxExtent: 1,
    cooldown: 1.6,
    effects: {
      flame: 'fire',
      flameColor: '#ffd166',
      flameDuration: 2.6,
      heat: 25,
      smoke: 1.0,
      message: 'Red phosphorus burns with a bright flame and thick white fumes of P₄O₁₀: 4P + 5O₂ → P₄O₁₀.',
    },
  },

  // ── Reactive metals + water ───────────────────────────────────────
  {
    id: 'k-water',
    reactants: [{ id: 'k', coeff: 1, min: 0.3 }, { id: 'water', coeff: 1, min: 1 }],
    products: [{ id: 'koh', coeff: 1 }, { id: 'aq', coeff: 1 }],
    cooldown: 1.2,
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 70,
      flame: 'fire',
      flameColor: '#c77dff',
      flameDuration: 3.2,
      smoke: 0.6,
      message: 'Potassium reacts very violently with water: 2K + 2H₂O → 2KOH + H₂↑. The hydrogen burns with a lilac flame.',
    },
  },
  {
    id: 'ca-water',
    reactants: [{ id: 'ca', coeff: 1, min: 0.4 }, { id: 'water', coeff: 1, min: 1 }],
    products: [{ id: 'caoh2', coeff: 1 }],
    cooldown: 1.2,
    effects: {
      gas: { id: 'H2', label: 'H₂', color: '#e8f4ff', duration: 8 },
      heat: 35,
      message: 'Calcium fizzes in water: Ca + 2H₂O → Ca(OH)₂ + H₂↑. The water turns milky as lime water forms.',
    },
  },
  {
    id: 'cao-water',
    reactants: [{ id: 'cao', coeff: 1, min: 0.5 }, { id: 'water', coeff: 1, min: 1 }],
    products: [{ id: 'caoh2', coeff: 1 }],
    cooldown: 1.5,
    effects: {
      heat: 35,
      smoke: 0.25,
      message: 'Quicklime slakes with a hiss and gives out much heat: CaO + H₂O → Ca(OH)₂.',
    },
  },
  {
    id: 'naoh-s-dissolve',
    reactants: [{ id: 'naoh_s', coeff: 1, min: 0.5 }, { id: 'water', coeff: 1, min: 1 }],
    products: [{ id: 'naoh', coeff: 1 }],
    cooldown: 1.5,
    effects: { heat: 22, message: 'Sodium hydroxide pellets dissolve in water and give out heat. The solution becomes strongly alkaline.' },
  },

  // ── Sugar charring ────────────────────────────────────────────────
  {
    id: 'sucrose-decompose',
    reactants: [{ id: 'sucrose', coeff: 1, min: 0.5 }],
    products: [{ id: 'c', coeff: 0.5 }, { id: 'water', coeff: 0.3 }],
    minTemp: 150,
    maxExtent: 1,
    cooldown: 1.5,
    effects: {
      smoke: 0.8,
      color: '#2a1a10',
      heat: 8,
      message: 'Sugar melts, turns brown and chars to black carbon: C₁₂H₂₂O₁₁ → 12C + 11H₂O. It smells of burnt toffee.',
    },
  },

  // ── New acid / base / salt reactions ─────────────────────────────
  {
    id: 'acetic-naoh',
    reactants: [{ id: 'acetic', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 2 }],
    effects: { heat: 15, message: 'Neutralisation: CH₃COOH + NaOH → CH₃COONa + H₂O. The mixture warms up.' },
  },
  {
    id: 'acetic-nahco3',
    reactants: [{ id: 'acetic', coeff: 1, min: 0.5 }, { id: 'nahco3', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 5,
      message: 'Brisk fizzing: CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑.',
    },
  },
  {
    id: 'acetic-caco3',
    reactants: [{ id: 'acetic', coeff: 2, min: 0.5 }, { id: 'caco3', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 2 }],
    effects: {
      gas: { id: 'CO2', label: 'CO₂', color: '#f0f4f8', duration: 6 },
      heat: 5,
      message: 'Marble chips fizz in acetic acid: CaCO₃ + 2CH₃COOH → (CH₃COO)₂Ca + H₂O + CO₂↑.',
    },
  },
  {
    id: 'ammonia-hcl',
    reactants: [{ id: 'ammonia', coeff: 1, min: 0.5 }, { id: 'hcl', coeff: 1, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 1 }],
    effects: {
      heat: 12,
      smoke: 0.7,
      message: 'Dense white fumes of ammonium chloride form: NH₃ + HCl → NH₄Cl. This is the classic white smoke test.',
    },
  },
  {
    id: 'ammonia-cuso4',
    reactants: [{ id: 'cuso4', coeff: 1, min: 0.5 }, { id: 'ammonia', coeff: 4, min: 1 }],
    products: [{ id: 'aq', coeff: 5 }],
    effects: {
      color: '#1a4fe0',
      message: 'Ammonia first gives a pale blue precipitate, then dissolves it to a deep royal-blue complex: Cu²⁺ + 4NH₃ → [Cu(NH₃)₄]²⁺.',
    },
  },

  // ── More precipitates ─────────────────────────────────────────────
  {
    id: 'agno3-kcl',
    reactants: [{ id: 'agno3', coeff: 1, min: 0.5 }, { id: 'kcl', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'AgCl' },
      message: 'White precipitate of AgCl forms: AgNO₃ + KCl → AgCl↓ + KNO₃.',
    },
  },
  {
    id: 'agno3-na2co3',
    reactants: [{ id: 'agno3', coeff: 2, min: 0.5 }, { id: 'na2co3', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#f3e5c0', label: 'Ag₂CO₃' },
      message: 'Cream precipitate of silver carbonate forms: 2AgNO₃ + Na₂CO₃ → Ag₂CO₃↓ + 2NaNO₃.',
    },
  },
  {
    id: 'pbno3-na2so4',
    reactants: [{ id: 'pbno3', coeff: 1, min: 0.5 }, { id: 'na2so4', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'PbSO₄' },
      message: 'White precipitate of PbSO₄ forms: Pb(NO₃)₂ + Na₂SO₄ → PbSO₄↓ + 2NaNO₃.',
    },
  },
  {
    id: 'pbno3-h2so4',
    reactants: [{ id: 'pbno3', coeff: 1, min: 0.5 }, { id: 'h2so4', coeff: 1, min: 0.5 }],
    products: [{ id: 'hno3', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'PbSO₄' },
      message: 'White precipitate of PbSO₄ forms: Pb(NO₃)₂ + H₂SO₄ → PbSO₄↓ + 2HNO₃.',
    },
  },
  {
    id: 'pbno3-hcl',
    reactants: [{ id: 'pbno3', coeff: 1, min: 0.5 }, { id: 'hcl', coeff: 2, min: 0.5 }],
    products: [{ id: 'hno3', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'PbCl₂' },
      message: 'White precipitate of PbCl₂ forms: Pb(NO₃)₂ + 2HCl → PbCl₂↓ + 2HNO₃.',
    },
  },
  {
    id: 'pbno3-naoh',
    reactants: [{ id: 'pbno3', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'Pb(OH)₂' },
      message: 'White precipitate of Pb(OH)₂ forms: Pb(NO₃)₂ + 2NaOH → Pb(OH)₂↓ + 2NaNO₃.',
    },
  },
  {
    id: 'znso4-naoh',
    reactants: [{ id: 'znso4', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#f1f5f9', label: 'Zn(OH)₂' },
      message: 'White gelatinous precipitate of Zn(OH)₂ forms: ZnSO₄ + 2NaOH → Zn(OH)₂↓ + Na₂SO₄.',
    },
  },
  {
    id: 'znso4-koh',
    reactants: [{ id: 'znso4', coeff: 1, min: 0.5 }, { id: 'koh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#f1f5f9', label: 'Zn(OH)₂' },
      message: 'White gelatinous precipitate of Zn(OH)₂ forms: ZnSO₄ + 2KOH → Zn(OH)₂↓ + K₂SO₄.',
    },
  },
  {
    id: 'cuso4-koh',
    reactants: [{ id: 'cuso4', coeff: 1, min: 0.5 }, { id: 'koh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#2196f3', label: 'Cu(OH)₂' },
      message: 'Blue precipitate of Cu(OH)₂ forms: CuSO₄ + 2KOH → Cu(OH)₂↓ + K₂SO₄.',
    },
  },
  {
    id: 'cuso4-ki',
    reactants: [{ id: 'cuso4', coeff: 2, min: 0.5 }, { id: 'ki', coeff: 4, min: 0.5 }],
    products: [{ id: 'iodine_sol', coeff: 2 }, { id: 'aq', coeff: 4 }],
    effects: {
      precipitate: { color: '#e7e5e4', label: 'CuI' },
      message: 'Redox precipitation: 2CuSO₄ + 4KI → 2CuI↓ + I₂ + 2K₂SO₄. Brown iodine and white CuI form!',
    },
  },
  {
    id: 'fecl3-koh',
    reactants: [{ id: 'fecl3', coeff: 1, min: 0.5 }, { id: 'koh', coeff: 3, min: 0.5 }],
    products: [{ id: 'aq', coeff: 4 }],
    effects: {
      precipitate: { color: '#8b4513', label: 'Fe(OH)₃' },
      message: 'Rust-brown precipitate of Fe(OH)₃ forms: FeCl₃ + 3KOH → Fe(OH)₃↓ + 3KCl.',
    },
  },
  {
    id: 'fecl3-ki',
    reactants: [{ id: 'fecl3', coeff: 2, min: 0.5 }, { id: 'ki', coeff: 2, min: 0.5 }],
    products: [{ id: 'fecl2', coeff: 2 }, { id: 'iodine_sol', coeff: 1 }],
    effects: {
      message: 'Redox reaction: 2FeCl₃ + 2KI → 2FeCl₂ + 2KCl + I₂. Dark brown iodine forms in solution.',
    },
  },
  {
    id: 'fecl3-agno3',
    reactants: [{ id: 'fecl3', coeff: 1, min: 0.5 }, { id: 'agno3', coeff: 3, min: 0.5 }],
    products: [{ id: 'feno3', coeff: 1 }, { id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'AgCl' },
      message: 'White precipitate of AgCl forms: FeCl₃ + 3AgNO₃ → 3AgCl↓ + Fe(NO₃)₃.',
    },
  },
  {
    id: 'feso4-naoh',
    reactants: [{ id: 'feso4', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#7cb342', label: 'Fe(OH)₂' },
      message: 'Dirty green precipitate of Fe(OH)₂ forms: FeSO₄ + 2NaOH → Fe(OH)₂↓ + Na₂SO₄.',
    },
  },
  {
    id: 'feso4-koh',
    reactants: [{ id: 'feso4', coeff: 1, min: 0.5 }, { id: 'koh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#7cb342', label: 'Fe(OH)₂' },
      message: 'Dirty green precipitate of Fe(OH)₂ forms: FeSO₄ + 2KOH → Fe(OH)₂↓ + K₂SO₄.',
    },
  },
  {
    id: 'agno3-naoh',
    reactants: [{ id: 'agno3', coeff: 2, min: 0.5 }, { id: 'naoh', coeff: 2, min: 0.5 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#6d4c41', label: 'Ag₂O' },
      message: 'Brown precipitate of silver(I) oxide forms: 2AgNO₃ + 2NaOH → Ag₂O↓ + 2NaNO₃ + H₂O.',
    },
  },
  {
    id: 'bleach-ki',
    reactants: [{ id: 'bleach', coeff: 1, min: 0.5 }, { id: 'ki', coeff: 2, min: 0.5 }],
    products: [{ id: 'iodine_sol', coeff: 1 }, { id: 'aq', coeff: 2 }],
    effects: {
      message: 'Bleach oxidises iodide to brown iodine: NaOCl + 2KI + H₂O → I₂ + NaCl + 2KOH.',
    },
  },
  {
    id: 'h2o2-fecl3',
    reactants: [{ id: 'h2o2', coeff: 1, min: 0.5 }, { id: 'fecl3', coeff: 0.2, min: 0.2 }],
    products: [{ id: 'water', coeff: 1 }, { id: 'fecl3', coeff: 0.2 }],
    maxExtent: 15,
    effects: {
      gas: { id: 'O2', label: 'O₂', color: '#e8f4ff', duration: 6 },
      heat: 10,
      message: 'FeCl₃ catalyses hydrogen peroxide breakdown: 2H₂O₂ → 2H₂O + O₂↑.',
    },
  },
  {
    id: 'kmno4-feso4',
    reactants: [{ id: 'kmno4', coeff: 1, min: 0.4 }, { id: 'feso4', coeff: 5, min: 0.5 }],
    products: [{ id: 'feno3', coeff: 2 }, { id: 'aq', coeff: 4 }],
    effects: {
      heat: 8,
      message: 'Redox titration: Purple KMnO₄ oxidises Fe²⁺ to yellow-brown Fe³⁺ and decolourises.',
    },
  },
  {
    id: 'i2-ethanol',
    reactants: [{ id: 'i2', coeff: 1, min: 0.3 }, { id: 'ethanol', coeff: 2, min: 1 }],
    products: [{ id: 'iodine_sol', coeff: 2 }],
    effects: {
      message: 'Iodine crystals dissolve in ethanol, forming dark amber tincture of iodine.',
    },
  },
  {
    id: 'i2-water',
    reactants: [{ id: 'i2', coeff: 1, min: 0.3 }, { id: 'water', coeff: 2, min: 1 }],
    products: [{ id: 'iodine_sol', coeff: 2 }],
    effects: {
      message: 'Iodine dissolves slightly in water to give a pale brown iodine solution.',
    },
  },
  {
    id: 'nh4cl-sublimate',
    reactants: [{ id: 'nh4cl', coeff: 1, min: 0.5 }],
    minTemp: 140,
    maxExtent: 1,
    cooldown: 2,
    effects: {
      smoke: 0.8,
      gas: { id: 'NH3', label: 'NH₃ + HCl', color: '#f8fafc', duration: 6 },
      message: 'Ammonium chloride sublimes on heating: NH₄Cl ⇌ NH₃↑ + HCl↑ (dense white fumes!).',
    },
  },
  {
    id: 'pbno3-decompose',
    reactants: [{ id: 'pbno3', coeff: 2, min: 0.5 }],
    minTemp: 160,
    maxExtent: 1,
    cooldown: 2,
    effects: {
      gas: { id: 'NO2', label: 'NO₂', color: '#b5651d', duration: 6 },
      precipitate: { color: '#eab308', label: 'PbO' },
      smoke: 0.5,
      message: 'Lead(II) nitrate decomposes on heating: 2Pb(NO₃)₂ → 2PbO↓ (yellow) + 4NO₂↑ (brown) + O₂↑.',
    },
  },
  {
    id: 'cacl2-na2co3',
    reactants: [{ id: 'cacl2', coeff: 1, min: 0.5 }, { id: 'na2co3', coeff: 1, min: 0.5 }],
    products: [{ id: 'aq', coeff: 2 }],
    effects: {
      precipitate: { color: '#f5f5f5', label: 'CaCO₃' },
      message: 'White precipitate of CaCO₃ forms: CaCl₂ + Na₂CO₃ → CaCO₃↓ + 2NaCl.',
    },
  },
  {
    id: 'mgcl2-naoh',
    reactants: [{ id: 'mgcl2', coeff: 1, min: 0.5 }, { id: 'naoh', coeff: 2, min: 0.5 }],
    products: [{ id: 'aq', coeff: 3 }],
    effects: {
      precipitate: { color: '#f2f2f2', label: 'Mg(OH)₂' },
      message: 'White gelatinous precipitate of Mg(OH)₂ forms: MgCl₂ + 2NaOH → Mg(OH)₂↓ + 2NaCl.',
    },
  },
  {
    id: 'cuso4_s-dissolve',
    reactants: [{ id: 'cuso4_s', coeff: 1, min: 0.3 }, { id: 'water', coeff: 1, min: 1 }],
    products: [{ id: 'cuso4', coeff: 1 }],
    cooldown: 1.5,
    effects: { message: 'Blue copper sulphate crystals dissolve in water to give a blue solution. Heat the dry crystals first and they turn white as the water of crystallisation is lost.' },
  },

  // ── Metal oxides + acids ──────────────────────────────────────────
  {
    id: 'cuo-h2so4',
    reactants: [{ id: 'cuo', coeff: 1, min: 0.5 }, { id: 'h2so4', coeff: 1, min: 0.5 }],
    products: [{ id: 'cuso4', coeff: 1 }, { id: 'water', coeff: 1 }],
    effects: { heat: 14, message: 'Black copper oxide dissolves in hot dilute acid to give a blue solution: CuO + H₂SO₄ → CuSO₄ + H₂O.' },
  },
  {
    id: 'cuo-hcl',
    reactants: [{ id: 'cuo', coeff: 1, min: 0.5 }, { id: 'hcl', coeff: 2, min: 0.5 }],
    products: [{ id: 'cucl2', coeff: 1 }, { id: 'water', coeff: 1 }],
    effects: { heat: 14, message: 'Black copper oxide dissolves to give a blue-green solution: CuO + 2HCl → CuCl₂ + H₂O.' },
  },
  {
    id: 'mgo-hcl',
    reactants: [{ id: 'mgo', coeff: 1, min: 0.5 }, { id: 'hcl', coeff: 2, min: 0.5 }],
    products: [{ id: 'mgcl2', coeff: 1 }, { id: 'water', coeff: 1 }],
    effects: { heat: 16, message: 'White magnesium oxide dissolves: MgO + 2HCl → MgCl₂ + H₂O. The mixture warms up.' },
  },
  {
    id: 'cao-hcl',
    reactants: [{ id: 'cao', coeff: 1, min: 0.5 }, { id: 'hcl', coeff: 2, min: 0.5 }],
    products: [{ id: 'cacl2', coeff: 1 }, { id: 'water', coeff: 1 }],
    effects: { heat: 18, message: 'Calcium oxide reacts with hydrochloric acid: CaO + 2HCl → CaCl₂ + H₂O.' },
  },
  {
    id: 'acetone-fire',
    reactants: [{ id: 'acetone', coeff: 1, min: 1 }],
    minTemp: 56,
    maxExtent: 1,
    cooldown: 1.5,
    effects: {
      flame: 'fire',
      flameColor: '#ff9f43',
      flameDuration: 3.6,
      heat: 15,
      message: 'Propanone vapour ignites with an orange flame: C₃H₆O + 4O₂ → 3CO₂ + 3H₂O.',
    },
  },
];

// Flame tests: heating a metal compound gives its characteristic flame colour.
const FLAME_TESTS: Array<{ id: string; chemicals: string[]; minTemp: number; color: string; label: string }> = [
  { id: 'flame-cu', chemicals: ['cuso4', 'cu', 'cucl2', 'cuso4_s'], minTemp: 140, color: '#2fe0a8', label: 'blue-green copper flame' },
  { id: 'flame-na', chemicals: ['nacl', 'na2co3', 'nahco3', 'naoh', 'na2so4', 'nano3', 'naoh_s'], minTemp: 150, color: '#ffc93c', label: 'golden-yellow sodium flame' },
  { id: 'flame-k', chemicals: ['ki', 'koh', 'kscn', 'kmno4', 'kcl', 'k2co3', 'kno3', 'k'], minTemp: 160, color: '#c77dff', label: 'lilac potassium flame' },
  { id: 'flame-ca', chemicals: ['caco3', 'caoh2', 'cacl2', 'cao', 'ca'], minTemp: 170, color: '#ff6b3d', label: 'brick-red calcium flame' },
  { id: 'flame-ba', chemicals: ['bacl2'], minTemp: 150, color: '#a4e05a', label: 'apple-green barium flame' },
];
for (const test of FLAME_TESTS) {
  for (const chem of test.chemicals) {
    RULES.push({
      id: `${test.id}-${chem}`,
      reactants: [{ id: chem, coeff: 1, min: 0.4 }],
      minTemp: test.minTemp,
      requiresHeat: true,
      noConsume: true,
      cooldown: 0.9,
      effects: {
        flame: 'fire',
        flameColor: test.color,
        flameDuration: 1.2,
        message: `Flame test: ${test.label}.`,
      },
    });
  }
}

/** Equilibrium temperature of the burner flame at a flame control setting (0.1 to 1). */
export function maxHeatTemp(power: number): number {
  const p = Math.max(0.1, Math.min(1, power));
  return 35 + 365 * p;
}

// ═══════════════════════════════════════════════════════════════════
//  RULE ENGINE
// ═══════════════════════════════════════════════════════════════════

function ruleMatches(vessel: VesselState, rule: ReactionRule): boolean {
  if (rule.minTemp !== undefined && vessel.temperature < rule.minTemp) return false;
  if (rule.requiresHeat && !vessel.heatOn) return false;
  if (rule.requiresGas && vessel.gas?.id !== rule.requiresGas) return false;
  if (rule.requiresPrecipitate && vessel.precipitate?.label !== rule.requiresPrecipitate) return false;
  if (rule.requiresPresence && (vessel.contents[rule.requiresPresence] ?? 0) < 0.1) return false;
  for (const r of rule.reactants) {
    const have = vessel.contents[r.id] ?? 0;
    if (have < (r.min ?? 0.5)) return false;
  }
  return true;
}

function applyRule(vessel: VesselState, rule: ReactionRule, events: SandboxEvent[]): boolean {
  if ((vessel.ruleCooldowns[rule.id] ?? 0) > 0) return false;
  if (!ruleMatches(vessel, rule)) return false;

  if (rule.noReaction) {
    events.push({ kind: 'message', vesselId: vessel.id, text: rule.effects.message });
    return true;
  }

  let extent = Infinity;
  for (const r of rule.reactants) {
    extent = Math.min(extent, (vessel.contents[r.id] ?? 0) / r.coeff);
  }
  if (!Number.isFinite(extent)) extent = 1;
  if (rule.maxExtent !== undefined) extent = Math.min(extent, rule.maxExtent);
  if (extent < 0.05) return false;

  if (!rule.noConsume) {
    for (const r of rule.reactants) {
      const left = (vessel.contents[r.id] ?? 0) - extent * r.coeff;
      if (left <= 0.001) delete vessel.contents[r.id];
      else vessel.contents[r.id] = left;
    }
    for (const p of rule.products ?? []) {
      vessel.contents[p.id] = (vessel.contents[p.id] ?? 0) + extent * p.coeff;
    }
  }

  const fx = rule.effects;
  if (fx.clearPrecipitate) vessel.precipitate = null;
  if (fx.precipitate) vessel.precipitate = { ...fx.precipitate };
  if (fx.gas) vessel.gas = { ...fx.gas, timer: fx.gas.duration ?? 6 };
  if (fx.clearGas) vessel.gas = null;
  if (fx.heat) {
    // Scale heat for slow, continuous pouring so a small pour warms gently.
    const heatScale = rule.maxExtent !== undefined ? 1 : Math.min(1, extent / 10);
    vessel.temperature = Math.min(400, vessel.temperature + fx.heat * heatScale);
  }
  const alreadyBurning = fx.flame !== undefined && fx.flame !== 'explosion' && vessel.flame === fx.flame && vessel.flameTimer > 0;
  if (fx.flame) {
    const fallbackColor = fx.flame === 'white' ? '#ffffff' : fx.flame === 'explosion' ? '#ffb347' : '#ff8a00';
    vessel.flame = fx.flame;
    vessel.flameColor = fx.flameColor ?? fallbackColor;
    vessel.flameTimer = fx.flameDuration ?? (fx.flame === 'explosion' ? 1.3 : fx.flame === 'white' ? 2.6 : 4.5);
    if (fx.flame === 'explosion') vessel.explosionSeq += 1;
  }
  if (fx.smoke) vessel.smoke = Math.max(vessel.smoke, fx.smoke);
  if (fx.color) vessel.colorOverride = fx.color;
  if (rule.cooldown) {
    // Heat reactions run faster at higher temperature. A hotter flame gives more reaction.
    let cooldown = rule.cooldown;
    if (rule.minTemp !== undefined) {
      const over = Math.max(0, vessel.temperature - rule.minTemp);
      cooldown *= 1.4 - 0.75 * Math.min(1, over / 140);
    }
    vessel.ruleCooldowns[rule.id] = cooldown;
  }
  vessel.reactionSeq += 1;

  if (!alreadyBurning) {
    events.push({
      kind: fx.kind ?? 'reaction',
      vesselId: vessel.id,
      text: fx.message,
      intensity: fx.intensity,
      color: fx.color,
    });
  }
  if (fx.flame === 'explosion') {
    events.push({ kind: 'explosion', vesselId: vessel.id, intensity: fx.intensity ?? 1, color: vessel.flameColor ?? '#ffb347' });
  } else if (fx.flame && !alreadyBurning) {
    events.push({ kind: 'fire', vesselId: vessel.id, color: vessel.flameColor ?? '#ff8a00' });
  }
  if (fx.gas) events.push({ kind: 'gas', vesselId: vessel.id });
  if (fx.precipitate) events.push({ kind: 'precipitate', vesselId: vessel.id, color: fx.precipitate.color });
  return true;
}

function runRules(vessel: VesselState, events: SandboxEvent[], includeHeatRules: boolean): void {
  for (const rule of RULES) {
    const isHeatRule = rule.minTemp !== undefined || rule.requiresGas !== undefined;
    if (isHeatRule && !includeHeatRules) continue;
    applyRule(vessel, rule, events);
  }
}

function refreshVessel(vessel: VesselState): void {
  vessel.pH = computePH(vessel);
  vessel.color = computeColor(vessel);
}

// ═══════════════════════════════════════════════════════════════════
//  PUBLIC OPERATIONS
// ═══════════════════════════════════════════════════════════════════

export function addChemical(vessel: VesselState, chemicalId: string, amount: number, options?: { silent?: boolean }): SandboxEvent[] {
  const events: SandboxEvent[] = [];
  const def = CHEMICAL_MAP[chemicalId];
  if (!def || amount <= 0) return events;

  let add = amount;
  if (def.state === 'liquid') {
    const room = Math.max(0, vessel.capacityMl - totalLiquid(vessel));
    if (room <= 0.05) {
      if (!options?.silent) {
        events.push({
          kind: 'message',
          vesselId: vessel.id,
          text: `The ${vessel.name} is full. No more liquid fits.`,
        });
      }
      return events;
    }
    if (add > room) {
      add = room;
      if (!options?.silent) {
        events.push({
          kind: 'message',
          vesselId: vessel.id,
          text: `Only ${room.toFixed(1)} mL fits in the ${vessel.name}. The rest overflows.`,
        });
      }
    }
  }

  // Water cools and puts out a flame before it mixes.
  if (vessel.flame !== 'none' && chemicalId === 'water') {
    vessel.flame = 'none';
    vessel.flameColor = null;
    vessel.flameTimer = 0;
    vessel.smoke = Math.max(vessel.smoke, 0.8);
    events.push({
      kind: 'extinguish',
      vesselId: vessel.id,
      text: 'Water cools and extinguishes the flame. Steam rises.',
    });
  }

  vessel.contents[chemicalId] = (vessel.contents[chemicalId] ?? 0) + add;
  if (!options?.silent) {
    events.push({
      kind: 'pour',
      vesselId: vessel.id,
      text: `Poured ${add.toFixed(1)} ${def.state === 'liquid' ? 'mL' : 'g'} of ${def.name} into the ${vessel.name}.`,
      color: def.color,
    });
  }

  runRules(vessel, events, true);
  refreshVessel(vessel);
  return events;
}

/**
 * Pour liquid and/or solid from one vessel into another.
 * The source keeps any precipitate until it is completely empty.
 */
export function transferContents(source: VesselState, target: VesselState, amount: number, options?: { silent?: boolean }): SandboxEvent[] {
  const events: SandboxEvent[] = [];
  if (amount <= 0) return events;
  const srcLiquid = totalLiquid(source);
  const srcSolid = totalSolids(source);
  const srcTotal = srcLiquid + srcSolid;
  if (srcTotal <= 0.01) return events;

  const move = Math.min(amount, srcTotal);
  const targetRoom = Math.max(0, target.capacityMl - totalLiquid(target));
  const liquidMove = Math.min(move, srcLiquid, targetRoom);
  const solidMove = Math.min(move - liquidMove, srcSolid);
  if (liquidMove <= 0.001 && solidMove <= 0.001) {
    if (!options?.silent) {
      events.push({ kind: 'message', vesselId: target.id, text: `The ${target.name} is full.` });
    }
    return events;
  }

  if (srcLiquid > 0.001 && liquidMove > 0.001) {
    const f = liquidMove / srcLiquid;
    for (const [id, amt] of Object.entries(source.contents)) {
      if (CHEMICAL_MAP[id]?.state !== 'liquid') continue;
      const take = amt * f;
      const left = amt - take;
      if (left <= 0.001) delete source.contents[id];
      else source.contents[id] = left;
      target.contents[id] = (target.contents[id] ?? 0) + take;
    }
  }
  if (srcSolid > 0.001 && solidMove > 0.001) {
    const f = solidMove / srcSolid;
    for (const [id, amt] of Object.entries(source.contents)) {
      if (CHEMICAL_MAP[id]?.state !== 'solid') continue;
      const take = amt * f;
      const left = amt - take;
      if (left <= 0.001) delete source.contents[id];
      else source.contents[id] = left;
      target.contents[id] = (target.contents[id] ?? 0) + take;
    }
  }

  if (isEmpty(source) && source.precipitate) {
    target.precipitate = source.precipitate;
    source.precipitate = null;
  }
  if (isEmpty(source)) source.colorOverride = null;

  runRules(target, events, true);
  refreshVessel(target);
  refreshVessel(source);
  return events;
}

/**
 * Evaporates liquids in a vessel. Each liquid boils at its own boiling point and evaporates
 * faster when it is more volatile. A low flame cannot boil a liquid whose boiling point is
 * above the flame temperature. Salt solutions leave a solid residue when they boil dry.
 */
function evaporateLiquids(vessel: VesselState, dt: number, events: SandboxEvent[]): void {
  const power = vessel.heatOn ? Math.max(0.1, Math.min(1, vessel.heatPower ?? 1)) : 0;
  let boilingId: string | null = null;
  for (const id of Object.keys(vessel.contents)) {
    const def = CHEMICAL_MAP[id];
    if (!def || def.state !== 'liquid') continue;
    let amount = vessel.contents[id];
    if (amount <= 0.001) continue;
    const before = amount;
    const bp = def.boilingPoint ?? 100;
    const vol = Math.min(8, Math.max(0.06, def.volatility ?? 1));
    const T = vessel.temperature;
    let removed = 0;
    if (T >= bp - 0.5 && (vessel.heatOn || T > bp + 2)) {
      // Boiling: steady loss in mL per second, scaled by the flame and by volatility.
      const speed = 1.35 * vol * (vessel.heatOn ? 0.4 + 0.6 * power : 0.25);
      removed = Math.min(amount, speed * dt);
      if (boilingId === null) boilingId = id;
    } else if (T > 29) {
      // Below the boiling point: slow surface evaporation that speeds up as it gets hotter.
      const span = Math.max(8, bp - 25);
      const drive = Math.max(0, (T - 25) / span);
      if (drive > 0.03) {
        const rate = 0.006 * vol * Math.pow(drive, 2.2);
        removed = Math.min(amount, amount * rate * dt);
      }
    }
    if (removed <= 0) continue;
    amount -= removed;
    const totalGone = (vessel.evaporated[id] ?? 0) + removed;
    vessel.evaporated[id] = totalGone;
    if (amount <= 0.002) {
      delete vessel.contents[id];
      events.push({
        kind: 'boil',
        vesselId: vessel.id,
        text: `${def.name} has completely evaporated.`,
      });
      const resId = def.residueId;
      if (resId) {
        const resDef = CHEMICAL_MAP[resId];
        const grams = Math.max(0.1, Math.round((totalGone || before) * 0.12 * 10) / 10);
        delete vessel.evaporated[id];
        vessel.contents[resId] = (vessel.contents[resId] ?? 0) + grams;
        events.push({
          kind: 'message',
          vesselId: vessel.id,
          text: `A dry residue of ${grams.toFixed(1)} g of ${resDef?.name ?? 'solid'} is left in the ${vessel.name}.`,
        });
      }
    } else {
      vessel.contents[id] = amount;
    }
  }

  if (boilingId) {
    const def = CHEMICAL_MAP[boilingId];
    if (!vessel.boiling || vessel.boilingLiquid !== boilingId) {
      vessel.boiling = true;
      vessel.boilingLiquid = boilingId;
      vessel.smoke = Math.max(vessel.smoke, 0.7);
      events.push({
        kind: 'boil',
        vesselId: vessel.id,
        text: `${def.name} boils at ${def.boilingPoint ?? 100} °C. Steam rises from the vessel.`,
      });
    } else {
      vessel.boiling = true;
      vessel.smoke = Math.max(vessel.smoke, 0.45);
    }
  } else {
    vessel.boiling = false;
    vessel.boilingLiquid = null;
  }
}

export function tickVessel(vessel: VesselState, dt: number): SandboxEvent[] {
  const events: SandboxEvent[] = [];

  for (const id of Object.keys(vessel.ruleCooldowns)) {
    const next = vessel.ruleCooldowns[id] - dt;
    if (next <= 0) delete vessel.ruleCooldowns[id];
    else vessel.ruleCooldowns[id] = next;
  }

  if (vessel.heatOn) {
    // A low flame heats slowly and stops at a low temperature. A high flame heats fast and hot.
    const power = Math.max(0.1, Math.min(1, vessel.heatPower ?? 1));
    // While a liquid boils, the temperature stays at its boiling point until the liquid is gone.
    let boilCap = Infinity;
    for (const [id, amount] of Object.entries(vessel.contents)) {
      const def = CHEMICAL_MAP[id];
      if (def?.state === 'liquid' && amount > 0.004) {
        boilCap = Math.min(boilCap, def.boilingPoint ?? 100);
      }
    }
    const limit = Math.min(maxHeatTemp(power), boilCap);
    if (vessel.temperature < limit) {
      vessel.temperature = Math.min(limit, vessel.temperature + 55 * power * dt);
    } else if (vessel.temperature > limit + 0.5) {
      vessel.temperature = limit;
    }
  } else {
    vessel.temperature += (25 - vessel.temperature) * Math.min(1, 0.35 * dt);
    if (vessel.temperature < 26) vessel.temperature = 25;
  }

  if (vessel.flame !== 'none') {
    vessel.flameTimer -= dt;
    if (vessel.flameTimer <= 0) {
      vessel.flame = 'none';
      vessel.flameColor = null;
      vessel.flameTimer = 0;
      events.push({ kind: 'extinguish', vesselId: vessel.id, text: 'The flame dies down.' });
    }
  }

  if (vessel.gas) {
    vessel.gas.timer -= dt;
    if (vessel.gas.timer <= 0) vessel.gas = null;
  }

  if (vessel.smoke > 0) vessel.smoke = Math.max(0, vessel.smoke - dt * 0.22);

  evaporateLiquids(vessel, dt, events);

  if (vessel.heatOn || vessel.temperature >= 55) {
    runRules(vessel, events, true);
  }

  refreshVessel(vessel);
  return events;
}

export function setHeat(vessel: VesselState, on: boolean): void {
  vessel.heatOn = on;
}

export function stirVessel(vessel: VesselState): SandboxEvent[] {
  const events: SandboxEvent[] = [];
  runRules(vessel, events, false);
  refreshVessel(vessel);
  if (events.length === 0) {
    events.push({
      kind: 'message',
      vesselId: vessel.id,
      text: `Stirred the ${vessel.name}. Nothing new reacts.`,
    });
  }
  return events;
}

export function clearVessel(vessel: VesselState): void {
  vessel.contents = {};
  vessel.temperature = 25;
  vessel.color = '#dff2ff';
  vessel.pH = 7;
  vessel.colorOverride = null;
  vessel.precipitate = null;
  vessel.gas = null;
  vessel.flame = 'none';
  vessel.flameColor = null;
  vessel.flameTimer = 0;
  vessel.smoke = 0;
  vessel.boiling = false;
  vessel.boilingLiquid = null;
  vessel.evaporated = {};
  vessel.heatOn = false;
  vessel.ruleCooldowns = {};
}

export function describeContents(vessel: VesselState): Array<{
  id: string;
  name: string;
  formula: string;
  amount: number;
  unit: 'mL' | 'g';
  state: ChemicalState;
  color: string;
}> {
  return Object.entries(vessel.contents)
    .filter(([, amount]) => amount > 0.01)
    .map(([id, amount]) => {
      const def = CHEMICAL_MAP[id];
      return {
        id,
        name: def?.name ?? id,
        formula: def?.formula ?? '',
        amount: Math.round(amount * 10) / 10,
        unit: def?.state === 'solid' ? ('g' as const) : ('mL' as const),
        state: def?.state ?? 'liquid',
        color: def?.color ?? '#dff2ff',
      };
    })
    .sort((a, b) => b.amount - a.amount);
}

const WEAK_ELECTROLYTE_IDS = new Set(['acetic', 'oxalic', 'ammonia', 'h3po4', 'nahco3', 'caoh2']);

/** Estimates electrical conductivity (mS/cm) of a vessel's solution from dissolved ions and H+/OH- mobility. */
export function computeConductivity(vessel: VesselState): { valueMs: number; label: string } {
  const waterVol = totalLiquid(vessel);
  if (waterVol <= 0.05) {
    return { valueMs: 0, label: totalSolids(vessel) > 0.05 ? 'Dry Solid' : 'Air / Empty' };
  }

  let aqueousFraction = 0;
  let ionicScore = 0;
  for (const [id, amt] of Object.entries(vessel.contents)) {
    if (amt <= 0.01) continue;
    const def = CHEMICAL_MAP[id];
    if (!def) continue;
    if (def.state === 'liquid' && id !== 'ethanol' && id !== 'acetone' && id !== 'glycerol') {
      aqueousFraction += amt;
    }
    if (id === 'hcl' || id === 'h2so4' || id === 'hno3' || id === 'naoh' || id === 'koh') {
      ionicScore += amt * 2.2;
    } else if (WEAK_ELECTROLYTE_IDS.has(id)) {
      ionicScore += amt * 0.28;
    } else if (def.category === 'Salt' || def.category === 'Oxidizer' || id === 'naoh_s') {
      ionicScore += amt * (def.state === 'solid' ? 1.65 : 1.15);
    }
  }

  if (aqueousFraction <= 0.05) {
    return { valueMs: 0.01, label: 'Non-Electrolyte' };
  }

  const concRatio = ionicScore / Math.max(waterVol, 1);
  const tempBoost = 1 + Math.max(0, vessel.temperature - 25) * 0.008;
  const raw = Math.min(85, Math.max(0.05, (0.05 + concRatio * 24) * tempBoost));
  const valueMs = Math.round(raw * 100) / 100;

  if (valueMs >= 15) return { valueMs, label: 'Strong Electrolyte' };
  if (valueMs >= 2.5) return { valueMs, label: 'Ionic Solution' };
  if (valueMs >= 0.35) return { valueMs, label: 'Weak Electrolyte' };
  return { valueMs, label: 'Pure / Low Ions' };
}
