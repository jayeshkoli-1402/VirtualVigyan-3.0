/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — 3D Sandbox Interactive Periodic Table Dataset
 *  All 118 elements with atomic data, physical state, 3D specimen
 *  colors, GHS hazards, flame test colors, gas test notes & reactions.
 * ═══════════════════════════════════════════════════════════════════
 */

export type ElementCategory =
  | 'alkali'
  | 'alkaline'
  | 'transition'
  | 'post-transition'
  | 'metalloid'
  | 'nonmetal'
  | 'halogen'
  | 'noble-gas'
  | 'lanthanide'
  | 'actinide';

export type ElementPhase = 'Solid' | 'Liquid' | 'Gas';

export type GhsHazardId =
  | 'flammable'
  | 'corrosive'
  | 'toxic'
  | 'oxidizer'
  | 'explosive'
  | 'compressed-gas'
  | 'irritant'
  | 'health-hazard'
  | 'radioactive';

export interface FlameTestInfo {
  label: string;
  hex: string;
  wavelengthNm?: string;
  note: string;
}

export interface GasSpecimenInfo {
  tubeGlowHex: string;
  colorDesc: string;
  odor: string;
  densityVsAir: string;
  labTest: string;
}

export interface PeriodicElementDef {
  number: number;
  symbol: string;
  name: string;
  atomicMass: string;
  category: ElementCategory;
  period: number;
  group: number;
  row: number; // 1..9 (8 = lanthanides, 9 = actinides)
  col: number; // 1..18
  phase: ElementPhase;
  meltingPointC: number | null;
  boilingPointC: number | null;
  density: string;
  electronegativity: number | null;
  electronConfig: string;
  color: string;
  appearance: string;
  hazards: GhsHazardId[];
  hazardSummary: string;
  flameTest: FlameTestInfo | null;
  gasInfo: GasSpecimenInfo | null;
  keyReactions: string[];
  sandboxChemicalId?: string;
  labNote: string;
}

export const CATEGORY_META: Record<
  ElementCategory,
  { label: string; color: string; bg: string }
> = {
  alkali: { label: 'Alkali Metal', color: '#f97316', bg: '#7c2d12' },
  alkaline: { label: 'Alkaline Earth Metal', color: '#eab308', bg: '#713f12' },
  transition: { label: 'Transition Metal', color: '#38bdf8', bg: '#0c4a6e' },
  'post-transition': { label: 'Post-Transition Metal', color: '#14b8a6', bg: '#134e4a' },
  metalloid: { label: 'Metalloid', color: '#84cc16', bg: '#365314' },
  nonmetal: { label: 'Reactive Nonmetal', color: '#22c55e', bg: '#14532d' },
  halogen: { label: 'Halogen', color: '#a855f7', bg: '#581c87' },
  'noble-gas': { label: 'Noble Gas', color: '#ec4899', bg: '#831843' },
  lanthanide: { label: 'Lanthanide', color: '#6366f1', bg: '#312e81' },
  actinide: { label: 'Actinide', color: '#ef4444', bg: '#7f1d1d' },
};

export const GHS_HAZARD_META: Record<
  GhsHazardId,
  { label: string; code: string; desc: string }
> = {
  flammable: {
    label: 'Flammable',
    code: 'GHS02',
    desc: 'Ignites easily in air, moisture, or with heat/sparks.',
  },
  oxidizer: {
    label: 'Oxidizing',
    code: 'GHS03',
    desc: 'Intensifies combustion and feeds fires even without air.',
  },
  'compressed-gas': {
    label: 'Gas Under Pressure',
    code: 'GHS04',
    desc: 'Stored as compressed/liquefied gas in sealed ampoules or cylinders.',
  },
  corrosive: {
    label: 'Corrosive',
    code: 'GHS05',
    desc: 'Causes severe skin burns, eye damage, or reacts destructively with water/tissue.',
  },
  toxic: {
    label: 'Acute Toxicity',
    code: 'GHS06',
    desc: 'Poisonous if inhaled, swallowed, or absorbed through skin.',
  },
  irritant: {
    label: 'Irritant / Harmful',
    code: 'GHS07',
    desc: 'May cause skin, eye, or respiratory irritation.',
  },
  'health-hazard': {
    label: 'Health Hazard',
    code: 'GHS08',
    desc: 'Long-term organ, heavy-metal, or respiratory toxicity risk.',
  },
  explosive: {
    label: 'Explosive Reactivity',
    code: 'GHS01',
    desc: 'Reacts violently or explosively on contact with water or acids.',
  },
  radioactive: {
    label: 'Radioactive',
    code: 'RAD',
    desc: 'Unstable nucleus emitting ionizing radiation; synthetic/heavy isotope.',
  },
};

type CompactElement = [
  number: number,
  symbol: string,
  name: string,
  atomicMass: string,
  category: ElementCategory,
  row: number,
  col: number,
  phase: ElementPhase,
  meltingPointC: number | null,
  boilingPointC: number | null,
  density: string,
  electronegativity: number | null,
  electronConfig: string,
  color: string,
  appearance: string
];

// prettier-ignore
const BASE_ELEMENTS: CompactElement[] = [
  [1,'H','Hydrogen','1.008','nonmetal',1,1,'Gas',-259,-253,'0.0899 g/L',2.20,'1s¹','#bfe9ff','Colourless, odourless gas (glowing cyan-pink in discharge tube)'],
  [2,'He','Helium','4.0026','noble-gas',1,18,'Gas',-272,-269,'0.1785 g/L',null,'1s²','#ffd6a5','Colourless noble gas (peach-orange discharge glow)'],
  [3,'Li','Lithium','6.94','alkali',2,1,'Solid',180.5,1330,'0.534 g/cm³',0.98,'[He] 2s¹','#d4d8dd','Soft silvery-white alkali metal'],
  [4,'Be','Beryllium','9.0122','alkaline',2,2,'Solid',1287,2469,'1.85 g/cm³',1.57,'[He] 2s²','#adb5bd','Hard steel-grey alkaline earth metal'],
  [5,'B','Boron','10.81','metalloid',2,13,'Solid',2076,3927,'2.34 g/cm³',2.04,'[He] 2s² 2p¹','#495057','Dark lustrous metalloid crystals'],
  [6,'C','Carbon','12.011','nonmetal',2,14,'Solid',3550,4027,'2.26 g/cm³',2.55,'[He] 2s² 2p²','#26292e','Black graphite powder / transparent diamond crystal'],
  [7,'N','Nitrogen','14.007','nonmetal',2,15,'Gas',-210,-196,'1.251 g/L',3.04,'[He] 2s² 2p³','#b8c0ff','Colourless diatomic gas (violet-blue discharge glow)'],
  [8,'O','Oxygen','15.999','nonmetal',2,16,'Gas',-219,-183,'1.429 g/L',3.44,'[He] 2s² 2p⁴','#a8dadc','Colourless gas, pale blue when liquefied'],
  [9,'F','Fluorine','18.998','halogen',2,17,'Gas',-220,-188,'1.696 g/L',3.98,'[He] 2s² 2p⁵','#eef59b','Very pale yellow corrosive halogen gas'],
  [10,'Ne','Neon','20.180','noble-gas',2,18,'Gas',-249,-246,'0.900 g/L',null,'[He] 2s² 2p⁶','#ff6b4a','Colourless noble gas (bright orange-red discharge glow)'],

  [11,'Na','Sodium','22.990','alkali',3,1,'Solid',97.8,883,'0.968 g/cm³',0.93,'[Ne] 3s¹','#e2e5e9','Soft silvery metal stored under paraffin oil'],
  [12,'Mg','Magnesium','24.305','alkaline',3,2,'Solid',650,1091,'1.738 g/cm³',1.31,'[Ne] 3s²','#dce1e7','Lightweight bright silvery-white ribbon/metal'],
  [13,'Al','Aluminium','26.982','post-transition',3,13,'Solid',660.3,2470,'2.70 g/cm³',1.61,'[Ne] 3s² 3p¹','#c9cfd6','Silvery, ductile, corrosion-resistant metal'],
  [14,'Si','Silicon','28.085','metalloid',3,14,'Solid',1414,3265,'2.33 g/cm³',1.90,'[Ne] 3s² 3p²','#6c757d','Hard bluish-grey crystalline metalloid'],
  [15,'P','Phosphorus','30.974','nonmetal',3,15,'Solid',44.2,280.5,'1.82 g/cm³',2.19,'[Ne] 3s² 3p³','#b3261e','Waxy white or dark red powder solid'],
  [16,'S','Sulphur','32.06','nonmetal',3,16,'Solid',115.2,444.6,'2.07 g/cm³',2.58,'[Ne] 3s² 3p⁴','#f2d12b','Bright lemon-yellow orthorhombic crystals / powder'],
  [17,'Cl','Chlorine','35.45','halogen',3,17,'Gas',-101.5,-34.0,'3.214 g/L',3.16,'[Ne] 3s² 3p⁵','#c9e265','Pale yellow-green pungent halogen gas'],
  [18,'Ar','Argon','39.948','noble-gas',3,18,'Gas',-189.4,-185.8,'1.784 g/L',null,'[Ne] 3s² 3p⁶','#b388eb','Colourless inert gas (lavender-violet discharge glow)'],

  [19,'K','Potassium','39.098','alkali',4,1,'Solid',63.5,759,'0.862 g/cm³',0.82,'[Ar] 4s¹','#d8dce2','Very soft waxy silvery metal, tarnishes rapidly'],
  [20,'Ca','Calcium','40.078','alkaline',4,2,'Solid',842,1484,'1.55 g/cm³',1.00,'[Ar] 4s²','#cfd4da','Dull grey-silver alkaline earth granules'],
  [21,'Sc','Scandium','44.956','transition',4,3,'Solid',1541,2836,'2.985 g/cm³',1.36,'[Ar] 3d¹ 4s²','#c2c7ce','Silvery-white lightweight transition metal'],
  [22,'Ti','Titanium','47.867','transition',4,4,'Solid',1668,3287,'4.506 g/cm³',1.54,'[Ar] 3d² 4s²','#aeb5be','Lustrous dark-silver high-strength metal'],
  [23,'V','Vanadium','50.942','transition',4,5,'Solid',1910,3407,'6.11 g/cm³',1.63,'[Ar] 3d³ 4s²','#9ea5ae','Hard steel-grey silvery transition metal'],
  [24,'Cr','Chromium','51.996','transition',4,6,'Solid',1907,2671,'7.19 g/cm³',1.66,'[Ar] 3d⁵ 4s¹','#ced4da','Mirror-bright steely silvery metal'],
  [25,'Mn','Manganese','54.938','transition',4,7,'Solid',1246,2061,'7.21 g/cm³',1.55,'[Ar] 3d⁵ 4s²','#8d959e','Hard brittle silvery-grey metal'],
  [26,'Fe','Iron','55.845','transition',4,8,'Solid',1538,2862,'7.87 g/cm³',1.83,'[Ar] 3d⁶ 4s²','#70757c','Lustrous grey ferromagnetic filings / metal'],
  [27,'Co','Cobalt','58.933','transition',4,9,'Solid',1495,2927,'8.90 g/cm³',1.88,'[Ar] 3d⁷ 4s²','#7f8fa6','Hard bluish-grey lustrous metal'],
  [28,'Ni','Nickel','58.693','transition',4,10,'Solid',1455,2913,'8.91 g/cm³',1.91,'[Ar] 3d⁸ 4s²','#c5c8bd','Silvery-white metal with faint golden cast'],
  [29,'Cu','Copper','63.546','transition',4,11,'Solid',1085,2562,'8.96 g/cm³',1.90,'[Ar] 3d¹⁰ 4s¹','#c87533','Reddish-orange ductile metallic turnings'],
  [30,'Zn','Zinc','65.38','transition',4,12,'Solid',419.5,907,'7.14 g/cm³',1.65,'[Ar] 3d¹⁰ 4s²','#b4bcc4','Bluish-silver brittle metallic granules'],
  [31,'Ga','Gallium','69.723','post-transition',4,13,'Solid',29.8,2400,'5.91 g/cm³',1.81,'[Ar] 3d¹⁰ 4s² 4p¹','#c7d0d8','Soft silvery metal (melts in your hand at 29.8 °C)'],
  [32,'Ge','Germanium','72.630','metalloid',4,14,'Solid',938.3,2833,'5.32 g/cm³',2.01,'[Ar] 3d¹⁰ 4s² 4p²','#8b929a','Lustrous greyish-white brittle metalloid'],
  [33,'As','Arsenic','74.922','metalloid',4,15,'Solid',817,614,'5.73 g/cm³',2.18,'[Ar] 3d¹⁰ 4s² 4p³','#5f666d','Metallic grey crystalline solid'],
  [34,'Se','Selenium','78.971','nonmetal',4,16,'Solid',221,685,'4.81 g/cm³',2.55,'[Ar] 3d¹⁰ 4s² 4p⁴','#5c4d52','Grey metallic / red amorphous solid'],
  [35,'Br','Bromine','79.904','halogen',4,17,'Liquid',-7.2,58.8,'3.10 g/cm³',2.96,'[Ar] 3d¹⁰ 4s² 4p⁵','#8f2414','Fuming dark reddish-brown volatile liquid'],
  [36,'Kr','Krypton','83.798','noble-gas',4,18,'Gas',-157.4,-153.4,'3.749 g/L',3.00,'[Ar] 3d¹⁰ 4s² 4p⁶','#e2e8f0','Colourless gas (bright whitish-violet discharge glow)'],

  [37,'Rb','Rubidium','85.468','alkali',5,1,'Solid',39.3,688,'1.53 g/cm³',0.82,'[Kr] 5s¹','#d2d6dc','Very soft silvery-white alkali metal'],
  [38,'Sr','Strontium','87.62','alkaline',5,2,'Solid',777,1377,'2.64 g/cm³',0.95,'[Kr] 5s²','#cfd3d8','Soft yellowish-silver alkaline earth metal'],
  [39,'Y','Yttrium','88.906','transition',5,3,'Solid',1526,2930,'4.47 g/cm³',1.22,'[Kr] 4d¹ 5s²','#bfc5cc','Silvery-metallic transition element'],
  [40,'Zr','Zirconium','91.224','transition',5,4,'Solid',1855,4409,'6.52 g/cm³',1.33,'[Kr] 4d² 5s²','#b3bac2','Lustrous greyish-white corrosion-resistant metal'],
  [41,'Nb','Niobium','92.906','transition',5,5,'Solid',2477,4744,'8.57 g/cm³',1.60,'[Kr] 4d⁴ 5s¹','#a8b0b8','Ductile light-grey refractory metal'],
  [42,'Mo','Molybdenum','95.95','transition',5,6,'Solid',2623,4639,'10.28 g/cm³',2.16,'[Kr] 4d⁵ 5s¹','#9ea6b0','Silvery-grey high-melting transition metal'],
  [43,'Tc','Technetium','(98)','transition',5,7,'Solid',2157,4265,'11.5 g/cm³',1.90,'[Kr] 4d⁵ 5s²','#a6aeb6','Silvery radioactive transition metal'],
  [44,'Ru','Ruthenium','101.07','transition',5,8,'Solid',2334,4150,'12.45 g/cm³',2.20,'[Kr] 4d⁷ 5s¹','#b8bfc6','Hard silvery-white platinum-group metal'],
  [45,'Rh','Rhodium','102.91','transition',5,9,'Solid',1964,3695,'12.41 g/cm³',2.28,'[Kr] 4d⁸ 5s¹','#dee2e6','Highly reflective silvery-white noble metal'],
  [46,'Pd','Palladium','106.42','transition',5,10,'Solid',1555,2963,'12.02 g/cm³',2.20,'[Kr] 4d¹⁰','#d5dade','Lustrous silvery-white hydrogen-absorbing metal'],
  [47,'Ag','Silver','107.87','transition',5,11,'Solid',961.8,2162,'10.49 g/cm³',1.93,'[Kr] 4d¹⁰ 5s¹','#e9ecef','Brilliant white mirror-lustrous precious metal'],
  [48,'Cd','Cadmium','112.41','transition',5,12,'Solid',321.1,767,'8.65 g/cm³',1.69,'[Kr] 4d¹⁰ 5s²','#b7bec6','Soft bluish-white malleable metal'],
  [49,'In','Indium','114.82','post-transition',5,13,'Solid',156.6,2072,'7.31 g/cm³',1.78,'[Kr] 4d¹⁰ 5s² 5p¹','#cbd2d9','Very soft silvery metal that "cries" when bent'],
  [50,'Sn','Tin','118.71','post-transition',5,14,'Solid',231.9,2602,'7.31 g/cm³',1.96,'[Kr] 4d¹⁰ 5s² 5p²','#c6cacd','Bright silvery-white malleable granules'],
  [51,'Sb','Antimony','121.76','metalloid',5,15,'Solid',630.6,1587,'6.69 g/cm³',2.05,'[Kr] 4d¹⁰ 5s² 5p³','#9da4ac','Lustrous silvery-blue brittle metalloid'],
  [52,'Te','Tellurium','127.60','metalloid',5,16,'Solid',449.5,988,'6.24 g/cm³',2.10,'[Kr] 4d¹⁰ 5s² 5p⁴','#8a9198','Silvery-white brittle crystalline metalloid'],
  [53,'I','Iodine','126.90','halogen',5,17,'Solid',113.7,184.3,'4.93 g/cm³',2.66,'[Kr] 4d¹⁰ 5s² 5p⁵','#4b2e83','Dark violet-black shiny crystals; sublimes to purple vapour'],
  [54,'Xe','Xenon','131.29','noble-gas',5,18,'Gas',-111.8,-108.1,'5.894 g/L',2.60,'[Kr] 4d¹⁰ 5s² 5p⁶','#8ecae6','Heavy colourless gas (bright electric-blue discharge glow)'],

  [55,'Cs','Caesium','132.91','alkali',6,1,'Solid',28.5,671,'1.93 g/cm³',0.79,'[Xe] 6s¹','#e5d283','Pale golden alkali metal (explodes on contact with water)'],
  [56,'Ba','Barium','137.33','alkaline',6,2,'Solid',727,1845,'3.51 g/cm³',0.89,'[Xe] 6s²','#c2c6ca','Soft silvery-grey reactive alkaline earth metal'],
  [57,'La','Lanthanum','138.91','lanthanide',8,3,'Solid',920,3464,'6.16 g/cm³',1.10,'[Xe] 5d¹ 6s²','#c6ccd2','Soft silvery-white ductile rare-earth metal'],
  [58,'Ce','Cerium','140.12','lanthanide',8,4,'Solid',795,3443,'6.77 g/cm³',1.12,'[Xe] 4f¹ 5d¹ 6s²','#bec4cb','Iron-grey metal (sparks brightly when struck)'],
  [59,'Pr','Praseodymium','140.91','lanthanide',8,5,'Solid',935,3520,'6.77 g/cm³',1.13,'[Xe] 4f³ 6s²','#c7cdd4','Soft silvery metal (forms green salts)'],
  [60,'Nd','Neodymium','144.24','lanthanide',8,6,'Solid',1024,3074,'7.01 g/cm³',1.14,'[Xe] 4f⁴ 6s²','#c9cfd6','Silvery metal used in super-strong NdFeB magnets'],
  [61,'Pm','Promethium','(145)','lanthanide',8,7,'Solid',1042,3000,'7.26 g/cm³',1.13,'[Xe] 4f⁵ 6s²','#b4bcc4','Radioactive metallic lanthanide'],
  [62,'Sm','Samarium','150.36','lanthanide',8,8,'Solid',1072,1900,'7.52 g/cm³',1.17,'[Xe] 4f⁶ 6s²','#bfc6ce','Silvery rare-earth metal used in SmCo magnets'],
  [63,'Eu','Europium','151.96','lanthanide',8,9,'Solid',826,1529,'5.26 g/cm³',1.20,'[Xe] 4f⁷ 6s²','#d4dae0','Most reactive lanthanide (phosphor red/blue emitter)'],
  [64,'Gd','Gadolinium','157.25','lanthanide',8,10,'Solid',1312,3273,'7.90 g/cm³',1.20,'[Xe] 4f⁷ 5d¹ 6s²','#cbd2d9','Silvery ferromagnetic rare-earth metal'],
  [65,'Tb','Terbium','158.93','lanthanide',8,11,'Solid',1356,3230,'8.23 g/cm³',1.20,'[Xe] 4f⁹ 6s²','#c2c9d0','Silvery-grey lanthanide (green phosphor emitter)'],
  [66,'Dy','Dysprosium','162.50','lanthanide',8,12,'Solid',1407,2567,'8.54 g/cm³',1.22,'[Xe] 4f¹⁰ 6s²','#bdc4cc','Bright silver metallic rare earth'],
  [67,'Ho','Holmium','164.93','lanthanide',8,13,'Solid',1461,2600,'8.79 g/cm³',1.23,'[Xe] 4f¹¹ 6s²','#c4cbd2','Bright silvery metal with high magnetic moment'],
  [68,'Er','Erbium','167.26','lanthanide',8,14,'Solid',1529,2868,'9.07 g/cm³',1.24,'[Xe] 4f¹² 6s²','#cdd3da','Silvery-white metal (forms pink Er³⁺ salts)'],
  [69,'Tm','Thulium','168.93','lanthanide',8,15,'Solid',1545,1950,'9.32 g/cm³',1.25,'[Xe] 4f¹³ 6s²','#c0c7ce','Bright silvery-grey lanthanide'],
  [70,'Yb','Ytterbium','173.05','lanthanide',8,16,'Solid',824,1196,'6.90 g/cm³',1.10,'[Xe] 4f¹⁴ 6s²','#c9cfd6','Soft malleable silvery metal'],
  [71,'Lu','Lutetium','174.97','lanthanide',8,17,'Solid',1652,3402,'9.84 g/cm³',1.27,'[Xe] 4f¹⁴ 5d¹ 6s²','#cfd5dc','Dense, hard silvery-white rare-earth metal'],

  [72,'Hf','Hafnium','178.49','transition',6,4,'Solid',2233,4603,'13.31 g/cm³',1.30,'[Xe] 4f¹⁴ 5d² 6s²','#aeb5be','Lustrous silvery-grey high-temperature metal'],
  [73,'Ta','Tantalum','180.95','transition',6,5,'Solid',3017,5458,'16.69 g/cm³',1.50,'[Xe] 4f¹⁴ 5d³ 6s²','#9aa2ac','Blue-grey very hard corrosion-proof metal'],
  [74,'W','Tungsten','183.84','transition',6,6,'Solid',3422,5555,'19.25 g/cm³',2.36,'[Xe] 4f¹⁴ 5d⁴ 6s²','#8f97a0','Highest melting-point metal (steel-grey)'],
  [75,'Re','Rhenium','186.21','transition',6,7,'Solid',3186,5596,'21.02 g/cm³',1.90,'[Xe] 4f¹⁴ 5d⁵ 6s²','#b3bac2','Silvery-white ultra-dense refractory metal'],
  [76,'Os','Osmium','190.23','transition',6,8,'Solid',3033,5012,'22.59 g/cm³',2.20,'[Xe] 4f¹⁴ 5d⁶ 6s²','#8093ad','Bluish-silver densest stable element'],
  [77,'Ir','Iridium','192.22','transition',6,9,'Solid',2446,4428,'22.56 g/cm³',2.20,'[Xe] 4f¹⁴ 5d⁷ 6s²','#d6dce2','Brittle silvery-white corrosion-proof metal'],
  [78,'Pt','Platinum','195.08','transition',6,10,'Solid',1768,3825,'21.45 g/cm³',2.28,'[Xe] 4f¹⁴ 5d⁹ 6s¹','#e2e6eb','Dense malleable silvery-white noble catalyst metal'],
  [79,'Au','Gold','196.97','transition',6,11,'Solid',1064,2970,'19.30 g/cm³',2.54,'[Xe] 4f¹⁴ 5d¹⁰ 6s¹','#f5c542','Bright lustrous golden-yellow noble metal'],
  [80,'Hg','Mercury','200.59','transition',6,12,'Liquid',-38.8,356.7,'13.53 g/cm³',2.00,'[Xe] 4f¹⁴ 5d¹⁰ 6s²','#d8dde4','Heavy mirror-bright silvery liquid metal'],
  [81,'Tl','Thallium','204.38','post-transition',6,13,'Solid',304,1473,'11.85 g/cm³',1.62,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p¹','#a8b0b9','Soft grey heavy metal (green flame emission)'],
  [82,'Pb','Lead','207.2','post-transition',6,14,'Solid',327.5,1749,'11.34 g/cm³',2.33,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p²','#6c7076','Dense soft dull bluish-grey metal granules'],
  [83,'Bi','Bismuth','208.98','post-transition',6,15,'Solid',271.4,1564,'9.78 g/cm³',2.02,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p³','#d8b4a6','Iridescent silvery-pink hopper crystals'],
  [84,'Po','Polonium','(209)','post-transition',6,16,'Solid',254,962,'9.20 g/cm³',2.00,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁴','#b5bec6','Silvery strongly radioactive metalloid-like metal'],
  [85,'At','Astatine','(210)','halogen',6,17,'Solid',302,337,'~6.4 g/cm³',2.20,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁵','#6d597a','Rare dark radioactive halogen'],
  [86,'Rn','Radon','(222)','noble-gas',6,18,'Gas',-71,-61.7,'9.73 g/L',2.20,'[Xe] 4f¹⁴ 5d¹⁰ 6s² 6p⁶','#f4a261','Dense radioactive colourless noble gas'],

  [87,'Fr','Francium','(223)','alkali',7,1,'Solid',27,677,'~2.4 g/cm³',0.70,'[Rn] 7s¹','#d9c48c','Extremely rare radioactive alkali metal'],
  [88,'Ra','Radium','(226)','alkaline',7,2,'Solid',700,1737,'5.5 g/cm³',0.90,'[Rn] 7s²','#cbd5e1','Silvery-white luminescent radioactive alkaline earth metal'],
  [89,'Ac','Actinium','(227)','actinide',9,3,'Solid',1050,3198,'10.07 g/cm³',1.10,'[Rn] 6d¹ 7s²','#a8c0d4','Silvery radioactive actinide glowing faintly blue'],
  [90,'Th','Thorium','232.04','actinide',9,4,'Solid',1750,4788,'11.72 g/cm³',1.30,'[Rn] 6d² 7s²','#adb5bd','Silvery heavy actinide metal'],
  [91,'Pa','Protactinium','231.04','actinide',9,5,'Solid',1568,4027,'15.37 g/cm³',1.50,'[Rn] 5f² 6d¹ 7s²','#bcc3ca','Dense bright silvery radioactive metal'],
  [92,'U','Uranium','238.03','actinide',9,6,'Solid',1132,4131,'19.1 g/cm³',1.38,'[Rn] 5f³ 6d¹ 7s²','#8a939c','Dense silvery-grey radioactive actinide'],
  [93,'Np','Neptunium','(237)','actinide',9,7,'Solid',644,3902,'20.45 g/cm³',1.36,'[Rn] 5f⁴ 6d¹ 7s²','#9ea6ae','Silvery radioactive synthetic actinide'],
  [94,'Pu','Plutonium','(244)','actinide',9,8,'Solid',639.4,3228,'19.86 g/cm³',1.28,'[Rn] 5f⁶ 7s²','#969ea6','Dense silvery-grey nuclear actinide'],
  [95,'Am','Americium','(243)','actinide',9,9,'Solid',1176,2607,'12.0 g/cm³',1.13,'[Rn] 5f⁷ 7s²','#c2c8ce','Silvery radioactive metal (smoke detector source)'],
  [96,'Cm','Curium','(247)','actinide',9,10,'Solid',1340,3110,'13.51 g/cm³',1.28,'[Rn] 5f⁷ 6d¹ 7s²','#b4bcc4','Hard dense radioactive metal'],
  [97,'Bk','Berkelium','(247)','actinide',9,11,'Solid',986,2627,'14.78 g/cm³',1.30,'[Rn] 5f⁹ 7s²','#aeb6be','Synthetic silvery radioactive actinide'],
  [98,'Cf','Californium','(251)','actinide',9,12,'Solid',900,1470,'15.1 g/cm³',1.30,'[Rn] 5f¹⁰ 7s²','#b8c0c8','Neutron-emitting silvery actinide'],
  [99,'Es','Einsteinium','(252)','actinide',9,13,'Solid',860,996,'8.84 g/cm³',1.30,'[Rn] 5f¹¹ 7s²','#c2c9d0','Synthetic glowing radioactive actinide'],
  [100,'Fm','Fermium','(257)','actinide',9,14,'Solid',1527,null,'~9.7 g/cm³',1.30,'[Rn] 5f¹² 7s²','#adb5bd','Synthetic heavy actinide'],
  [101,'Md','Mendelevium','(258)','actinide',9,15,'Solid',827,null,'~10.3 g/cm³',1.30,'[Rn] 5f¹³ 7s²','#a6aeb6','Synthetic radioactive actinide'],
  [102,'No','Nobelium','(259)','actinide',9,16,'Solid',827,null,'~9.9 g/cm³',1.30,'[Rn] 5f¹⁴ 7s²','#9ea6ae','Synthetic radioactive actinide'],
  [103,'Lr','Lawrencium','(266)','actinide',9,17,'Solid',1627,null,'~14.4 g/cm³',1.30,'[Rn] 5f¹⁴ 7s² 7p¹','#b2bac2','Synthetic final actinide'],

  [104,'Rf','Rutherfordium','(267)','transition',7,4,'Solid',2100,5500,'~23 g/cm³',null,'[Rn] 5f¹⁴ 6d² 7s²','#9aa2aa','Superheavy synthetic transactinide'],
  [105,'Db','Dubnium','(268)','transition',7,5,'Solid',null,null,'~29 g/cm³',null,'[Rn] 5f¹⁴ 6d³ 7s²','#9aa2aa','Superheavy synthetic element'],
  [106,'Sg','Seaborgium','(269)','transition',7,6,'Solid',null,null,'~35 g/cm³',null,'[Rn] 5f¹⁴ 6d⁴ 7s²','#9aa2aa','Superheavy synthetic element'],
  [107,'Bh','Bohrium','(270)','transition',7,7,'Solid',null,null,'~37 g/cm³',null,'[Rn] 5f¹⁴ 6d⁵ 7s²','#9aa2aa','Superheavy synthetic element'],
  [108,'Hs','Hassium','(277)','transition',7,8,'Solid',null,null,'~41 g/cm³',null,'[Rn] 5f¹⁴ 6d⁶ 7s²','#9aa2aa','Superheavy synthetic element'],
  [109,'Mt','Meitnerium','(278)','transition',7,9,'Solid',null,null,'~37 g/cm³',null,'[Rn] 5f¹⁴ 6d⁷ 7s²','#9aa2aa','Superheavy synthetic element'],
  [110,'Ds','Darmstadtium','(281)','transition',7,10,'Solid',null,null,'~34 g/cm³',null,'[Rn] 5f¹⁴ 6d⁸ 7s²','#9aa2aa','Superheavy synthetic element'],
  [111,'Rg','Roentgenium','(282)','transition',7,11,'Solid',null,null,'~28 g/cm³',null,'[Rn] 5f¹⁴ 6d⁹ 7s²','#c4a484','Superheavy group-11 synthetic metal'],
  [112,'Cn','Copernicium','(285)','transition',7,12,'Solid',null,null,'~14 g/cm³',null,'[Rn] 5f¹⁴ 6d¹⁰ 7s²','#b4bcc4','Volatile superheavy group-12 element'],
  [113,'Nh','Nihonium','(286)','post-transition',7,13,'Solid',null,null,'~16 g/cm³',null,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p¹','#b4bcc4','Superheavy group-13 element'],
  [114,'Fl','Flerovium','(289)','post-transition',7,14,'Solid',null,null,'~14 g/cm³',null,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p²','#b4bcc4','Superheavy group-14 element'],
  [115,'Mc','Moscovium','(290)','post-transition',7,15,'Solid',null,null,'~13.5 g/cm³',null,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p³','#b4bcc4','Superheavy group-15 element'],
  [116,'Lv','Livermorium','(293)','post-transition',7,16,'Solid',null,null,'~12.9 g/cm³',null,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁴','#b4bcc4','Superheavy group-16 element'],
  [117,'Ts','Tennessine','(294)','halogen',7,17,'Solid',null,null,'~7.2 g/cm³',null,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁵','#7b6d8d','Superheavy group-17 synthetic halogen'],
  [118,'Og','Oganesson','(294)','noble-gas',7,18,'Solid',null,null,'~7.0 g/cm³',null,'[Rn] 5f¹⁴ 6d¹⁰ 7s² 7p⁶','#a882a6','Heaviest known group-18 synthetic element'],
];

interface ElementLabDetail {
  hazards?: GhsHazardId[];
  hazardSummary?: string;
  flameTest?: FlameTestInfo;
  gasInfo?: GasSpecimenInfo;
  keyReactions?: string[];
  sandboxChemicalId?: string;
  labNote?: string;
}

const LAB_DETAILS: Record<number, ElementLabDetail> = {
  1: {
    hazards: ['flammable', 'compressed-gas', 'explosive'],
    hazardSummary: 'Extremely flammable gas; forms explosive mixtures with air/oxygen.',
    flameTest: { label: 'Pale Blue / Pop Flash', hex: '#7dd3fc', note: 'Burns with a squeaky "pop" when ignited with oxygen: 2H₂ + O₂ → 2H₂O.' },
    gasInfo: {
      tubeGlowHex: '#80e5ff',
      colorDesc: 'Colourless gas (pink-cyan Balmer glow in high-voltage discharge tube)',
      odor: 'Odourless',
      densityVsAir: '0.07× air (lightest gas — rises rapidly)',
      labTest: 'Burning splint test: ignites with a characteristic squeaky "pop" sound.',
    },
    keyReactions: ['2H₂ + O₂ → 2H₂O (explosive ignition)', 'Zn + 2HCl → ZnCl₂ + H₂↑'],
    labNote: 'Lightest element in the universe; commonly generated in the lab by reacting active metals with dilute acids.',
  },
  2: {
    hazards: ['compressed-gas'],
    hazardSummary: 'Inert, non-flammable gas stored under high pressure; asphyxiation risk if concentrated.',
    gasInfo: {
      tubeGlowHex: '#ffb076',
      colorDesc: 'Colourless inert gas (warm peach-orange glow in discharge tube)',
      odor: 'Odourless',
      densityVsAir: '0.14× air (buoyant)',
      labTest: 'Chemically unreactive; full 1s² valence shell makes it completely non-combustible.',
    },
    keyReactions: ['Inert under ordinary laboratory conditions (1s² closed shell)'],
    labNote: 'Second lightest element; boils at −269 °C, making liquid helium essential for superconducting magnets.',
  },
  3: {
    hazards: ['flammable', 'corrosive', 'explosive'],
    hazardSummary: 'Water-reactive alkali metal; forms corrosive LiOH and flammable H₂ gas.',
    flameTest: { label: 'Crimson Red', hex: '#ef233c', wavelengthNm: '670.8 nm', note: 'Distinct deep carmine/crimson flame test used to identify Li⁺ ions.' },
    keyReactions: ['2Li + 2H₂O → 2LiOH + H₂↑', '4Li + O₂ → 2Li₂O'],
    labNote: 'Least dense solid element (floats on water while fizzing steadily).',
  },
  5: {
    hazards: ['irritant'],
    flameTest: { label: 'Bright Apple-Green', hex: '#4ade80', wavelengthNm: '546 nm', note: 'Borate/boron esters burn with an emerald-green flame.' },
    keyReactions: ['4B + 3O₂ → 2B₂O₃ (on strong heating)'],
    labNote: 'Borosilicate laboratory glassware (Pyrex) relies on boron trioxide to resist thermal shock.',
  },
  6: {
    hazards: ['flammable'],
    hazardSummary: 'Finely divided charcoal burns when heated; forms toxic CO in oxygen-starved combustion.',
    flameTest: { label: 'Orange Ember Glow', hex: '#ff7a1a', note: 'Red-hot charcoal glows bright orange in oxygen and produces CO₂↑.' },
    keyReactions: ['C + O₂ → CO₂↑', '2CuO + C → 2Cu + CO₂↑'],
    sandboxChemicalId: 'c',
    labNote: 'Forms millions of organic compounds; charcoal powder acts as a strong high-temperature reducing agent.',
  },
  7: {
    hazards: ['compressed-gas'],
    hazardSummary: 'Non-flammable compressed gas; displaces oxygen in enclosed spaces.',
    gasInfo: {
      tubeGlowHex: '#9d8cff',
      colorDesc: 'Colourless gas (indigo-violet glow in discharge tube)',
      odor: 'Odourless',
      densityVsAir: '0.97× air',
      labTest: 'Extinguishes a burning splint quietly without turning limewater milky.',
    },
    keyReactions: ['N₂ + 3H₂ ⇌ 2NH₃ (Haber process)', '3Mg + N₂ → Mg₃N₂'],
    labNote: 'Makes up 78% of Earth’s atmosphere; very strong triple bond (N≡N) resists low-temperature reaction.',
  },
  8: {
    hazards: ['oxidizer', 'compressed-gas'],
    hazardSummary: 'Strong oxidizer; accelerates burning vigorously in the presence of fuels.',
    gasInfo: {
      tubeGlowHex: '#7de2d1',
      colorDesc: 'Colourless gas, pale sky-blue as a cold liquid',
      odor: 'Odourless',
      densityVsAir: '1.11× air',
      labTest: 'Glowing splint test: relights a glowing wooden splint into bright flame.',
    },
    keyReactions: ['2H₂O₂ —(MnO₂)→ 2H₂O + O₂↑', '2Mg + O₂ → 2MgO'],
    labNote: 'Essential oxidizer supporting combustion and cellular respiration; 21% of air.',
  },
  9: {
    hazards: ['oxidizer', 'toxic', 'corrosive', 'compressed-gas'],
    hazardSummary: 'Most reactive and corrosive nonmetal; reacts explosively with hydrogen and water.',
    gasInfo: {
      tubeGlowHex: '#e6f571',
      colorDesc: 'Pale yellow-green irritating halogen gas',
      odor: 'Sharp pungent bleach-like smell',
      densityVsAir: '1.31× air',
      labTest: 'Reacts immediately with water releasing O₂ and corrosive HF.',
    },
    keyReactions: ['H₂ + F₂ → 2HF (explosive even in dark)', '2Na + F₂ → 2NaF'],
    labNote: 'Highest Pauling electronegativity (3.98) of all elements.',
  },
  10: {
    hazards: ['compressed-gas'],
    hazardSummary: 'Inert noble gas stored under pressure.',
    gasInfo: {
      tubeGlowHex: '#ff5232',
      colorDesc: 'Colourless inert gas (vivid reddish-orange neon sign discharge)',
      odor: 'Odourless',
      densityVsAir: '0.70× air',
      labTest: 'Excited in a discharge tube, produces unmistakable bright red-orange spectral lines.',
    },
    keyReactions: ['No known stable compounds under normal conditions'],
    labNote: 'Classic lighting discharge gas famous for bright red-orange neon signs.',
  },
  11: {
    hazards: ['flammable', 'corrosive', 'explosive'],
    hazardSummary: 'Reacts violently/explosively with water and acids, releasing H₂ gas and caustic NaOH.',
    flameTest: { label: 'Golden-Yellow', hex: '#ffc93c', wavelengthNm: '589 nm (Na D-line)', note: 'Intense golden-yellow D-doublet emission even in trace amounts.' },
    keyReactions: ['2Na + 2H₂O → 2NaOH + H₂↑ (explosive)', '2Na + Cl₂ → 2NaCl'],
    sandboxChemicalId: 'na',
    labNote: 'Try dropping Sodium into Water or HCl inside the 3D Sandbox to witness the exothermic explosion!',
  },
  12: {
    hazards: ['flammable'],
    hazardSummary: 'Burns with a blinding white flame; cannot be extinguished with CO₂ or water once burning.',
    flameTest: { label: 'Dazzling White', hex: '#ffffff', note: 'Burns fiercely in air giving intense UV/white light and white MgO ash.' },
    keyReactions: ['2Mg + O₂ → 2MgO', 'Mg + 2HCl → MgCl₂ + H₂↑'],
    sandboxChemicalId: 'mg',
    labNote: 'Magnesium ribbon is available on the right-hand Metals Table in the 3D Sandbox.',
  },
  13: {
    hazards: ['flammable', 'irritant'],
    hazardSummary: 'Fine aluminium powder can react exothermically with strong alkalis, acids, or iodine.',
    keyReactions: ['2Al + 2NaOH + 2H₂O → 2NaAlO₂ + 3H₂↑', '2Al + 3I₂ —(H₂O)→ 2AlI₃'],
    sandboxChemicalId: 'al',
    labNote: 'Amphoteric metal: reacts with both HCl and NaOH! Try Aluminium + Iodine + a drop of water in the Sandbox.',
  },
  15: {
    hazards: ['flammable', 'toxic'],
    hazardSummary: 'Red phosphorus ignites on heating to produce dense irritating P₄O₁₀ fumes; white P is pyrophoric.',
    flameTest: { label: 'Bright Yellow-White', hex: '#ffd166', note: 'Burns fiercely producing thick white clouds of phosphorus(V) oxide.' },
    keyReactions: ['4P + 5O₂ → P₄O₁₀ (thick white smoke)'],
    sandboxChemicalId: 'p_red',
    labNote: 'Used on matchbox striking strips and available on the Solid Reagents table in the Sandbox.',
  },
  16: {
    hazards: ['flammable', 'irritant'],
    hazardSummary: 'Combustible yellow solid; burning produces choking acidic SO₂ gas.',
    flameTest: { label: 'Azure Blue Flame', hex: '#4f7dff', note: 'Melts to an amber liquid and burns with a eerie blue flame releasing SO₂↑.' },
    keyReactions: ['S + O₂ → SO₂↑', 'Fe + S —(heat)→ FeS'],
    sandboxChemicalId: 's',
    labNote: 'Heat Sulphur powder on the Bunsen burner in the Sandbox to see its characteristic blue flame!',
  },
  17: {
    hazards: ['toxic', 'oxidizer', 'corrosive', 'compressed-gas'],
    hazardSummary: 'Poisonous greenish-yellow gas; corrosive to lungs and strong oxidizer.',
    gasInfo: {
      tubeGlowHex: '#d4f25c',
      colorDesc: 'Greenish-yellow dense gas',
      odor: 'Sharp choking swimming-pool bleach odour',
      densityVsAir: '2.48× air (sinks in air)',
      labTest: 'Moist litmus test: turns damp blue litmus red then rapidly bleaches it white.',
    },
    keyReactions: ['2Na + Cl₂ → 2NaCl', 'Cl₂ + 2KI → 2KCl + I₂'],
    labNote: 'Generated in small amounts in the lab from NaOCl (bleach) + HCl.',
  },
  18: {
    hazards: ['compressed-gas'],
    hazardSummary: 'Inert noble gas stored under pressure; asphyxiant in unventilated spaces.',
    gasInfo: {
      tubeGlowHex: '#c792ea',
      colorDesc: 'Colourless inert gas (lavender-blue discharge glow)',
      odor: 'Odourless',
      densityVsAir: '1.38× air',
      labTest: 'Completely inert; used as protective blanket atmosphere in air-sensitive reactions.',
    },
    keyReactions: ['Inert — third most abundant atmospheric gas (~0.93%)'],
    labNote: 'Used inside incandescent bulbs and gloveboxes to prevent oxidation.',
  },
  19: {
    hazards: ['flammable', 'corrosive', 'explosive'],
    hazardSummary: 'Extremely water-reactive; ignites spontaneously in water with a lilac flame.',
    flameTest: { label: 'Lilac / Violet', hex: '#c77dff', wavelengthNm: '766.5 nm / 404 nm', note: 'Potassium compounds give a pale lilac-violet flame colour.' },
    keyReactions: ['2K + 2H₂O → 2KOH + H₂↑ (lilac flame!)', '2K + I₂ → 2KI'],
    sandboxChemicalId: 'k',
    labNote: 'More reactive than Sodium! Add Potassium Metal from the Sandbox Chemicals panel to see the lilac flame.',
  },
  20: {
    hazards: ['flammable', 'corrosive'],
    hazardSummary: 'Reacts briskly with water and violently with acids, liberating hydrogen gas.',
    flameTest: { label: 'Brick-Red', hex: '#ff6b3d', wavelengthNm: '622 nm', note: 'Ca²⁺ salts impart an unmistakable brick-red/orange-red flame.' },
    keyReactions: ['Ca + 2H₂O → Ca(OH)₂ + H₂↑', 'CaO + H₂O → Ca(OH)₂'],
    sandboxChemicalId: 'ca',
    labNote: 'Essential alkaline earth metal; forms chalk, marble (CaCO₃), and lime water.',
  },
  26: {
    hazards: ['irritant'],
    hazardSummary: 'Fine iron dust can spark when heated strongly or react with acids to evolve H₂.',
    flameTest: { label: 'Golden Sparks', hex: '#fbbf24', note: 'Iron filings sprinkled into a flame emit bright branching golden sparks.' },
    keyReactions: ['Fe + CuSO₄ → FeSO₄ + Cu↓', 'Fe + 2HCl → FeCl₂ + H₂↑'],
    sandboxChemicalId: 'fe',
    labNote: 'Try Iron Filings + CuSO₄ in the Sandbox to watch the blue solution turn pale green with copper plating!',
  },
  29: {
    hazards: ['irritant'],
    hazardSummary: 'Generally low hazard as solid turnings; soluble Cu(II) salts are environmental irritants.',
    flameTest: { label: 'Emerald Blue-Green', hex: '#2fe0a8', wavelengthNm: '510–522 nm', note: 'Copper ions colour the Bunsen flame vivid emerald blue-green.' },
    keyReactions: ['Cu + 4HNO₃ → Cu(NO₃)₂ + 2NO₂↑ + 2H₂O', 'CuO + H₂SO₄ → CuSO₄ + H₂O'],
    sandboxChemicalId: 'cu',
    labNote: 'Does not react with dilute HCl, but reacts dramatically with Nitric Acid releasing brown NO₂ fumes!',
  },
  30: {
    hazards: ['irritant'],
    hazardSummary: 'Zinc dust is flammable; reacts readily with both acids and hot alkalis releasing H₂.',
    flameTest: { label: 'Bluish-Green', hex: '#5eead4', note: 'Burns on intense heating with a bluish-green tint and white ZnO smoke.' },
    keyReactions: ['Zn + H₂SO₄ → ZnSO₄ + H₂↑', 'Zn + CuSO₄ → ZnSO₄ + Cu↓'],
    sandboxChemicalId: 'zn',
    labNote: 'Classic lab source of Hydrogen gas when added to HCl or H₂SO₄.',
  },
  35: {
    hazards: ['corrosive', 'toxic', 'oxidizer'],
    hazardSummary: 'Highly toxic fuming liquid; causes severe chemical burns and toxic vapour inhalation.',
    keyReactions: ['Br₂ + 2KI → 2KBr + I₂', 'CH₂=CH₂ + Br₂ → CH₂BrCH₂Br (decolourises bromine water)'],
    labNote: 'One of only two elements (with Mercury) that are liquid at room temperature (25 °C).',
  },
  36: {
    hazards: ['compressed-gas'],
    gasInfo: {
      tubeGlowHex: '#d8b4fe',
      colorDesc: 'Colourless heavy noble gas (pale lavender-white discharge)',
      odor: 'Odourless',
      densityVsAir: '2.89× air',
      labTest: 'Produces sharp green and orange spectral emission lines used in high-speed flashes.',
    },
    keyReactions: ['Kr + F₂ —(UV/discharge)→ KrF₂'],
    labNote: 'Used in high-intensity photography flash lamps and laser physics.',
  },
  38: {
    hazards: ['flammable'],
    flameTest: { label: 'Bright Scarlet Red', hex: '#dc2626', wavelengthNm: '606–688 nm', note: 'Deep crimson-scarlet flame used in red fireworks and flares.' },
    keyReactions: ['Sr + 2H₂O → Sr(OH)₂ + H₂↑'],
    labNote: 'Famous for producing bright red pyrotechnic flares.',
  },
  47: {
    hazards: ['irritant'],
    keyReactions: ['Ag⁺ + Cl⁻ → AgCl↓ (curdy white precipitate)', '3Ag + 4HNO₃ → 3AgNO₃ + NO↑ + 2H₂O'],
    labNote: 'Highest electrical and thermal conductivity of any element; AgNO₃ is a staple halide test reagent.',
  },
  50: {
    hazards: ['irritant'],
    keyReactions: ['Sn + 2HCl → SnCl₂ + H₂↑'],
    sandboxChemicalId: 'sn',
    labNote: 'Corrosion-resistant post-transition metal used in solder and tinplate.',
  },
  53: {
    hazards: ['toxic', 'irritant'],
    hazardSummary: 'Sublimes into toxic purple-violet vapour irritating to eyes and lungs; stains skin brown.',
    keyReactions: ['2Al + 3I₂ —(H₂O)→ 2AlI₃', 'I₂ + Starch → Deep Blue-Black complex'],
    sandboxChemicalId: 'i2',
    labNote: 'Dissolve Iodine crystals in Ethanol in the Sandbox, then test with Starch Solution!',
  },
  54: {
    hazards: ['compressed-gas'],
    gasInfo: {
      tubeGlowHex: '#60a5fa',
      colorDesc: 'Colourless heavy gas (intense blue-violet xenon arc/tube glow)',
      odor: 'Odourless',
      densityVsAir: '4.53× air',
      labTest: 'Can form real chemical fluorides such as XeF₂ and XeF₄ under strong fluorination.',
    },
    keyReactions: ['Xe + 2F₂ → XeF₄'],
    labNote: 'First noble gas shown to form true covalent compounds (Neil Bartlett, 1962).',
  },
  56: {
    hazards: ['toxic', 'flammable'],
    hazardSummary: 'Soluble Ba²⁺ compounds (like BaCl₂) are acutely toxic; flame emits apple green.',
    flameTest: { label: 'Apple-Green', hex: '#a4e05a', wavelengthNm: '524 nm', note: 'Ba²⁺ salts yield a distinctive pale apple-green flame.' },
    keyReactions: ['BaCl₂ + Na₂SO₄ → BaSO₄↓ (insoluble white) + 2NaCl'],
    labNote: 'Insoluble BaSO₄ is safe enough for medical X-rays, whereas soluble BaCl₂ tests for sulphate ions!',
  },
  79: {
    hazards: [],
    hazardSummary: 'Chemically unreactive noble metal; only dissolves in aqua regia (3 HCl : 1 HNO₃).',
    keyReactions: ['Au + HNO₃ + 4HCl → HAuCl₄ + NO↑ + 2H₂O (aqua regia)'],
    labNote: 'Unreactive in ordinary acids and air, retaining its golden lustre indefinitely.',
  },
  80: {
    hazards: ['toxic', 'health-hazard'],
    hazardSummary: 'Toxic cumulative heavy-metal liquid and vapour; avoid skin contact or heating.',
    keyReactions: ['2Hg + O₂ —(350 °C)→ 2HgO (red solid)'],
    labNote: 'Only metal that is liquid at standard room temperature (melting point −38.8 °C).',
  },
  82: {
    hazards: ['toxic', 'health-hazard'],
    hazardSummary: 'Cumulative heavy-metal neurotoxin; wash hands after handling granules or Pb(NO₃)₂.',
    flameTest: { label: 'Pale Blue-Grey', hex: '#93c5fd', note: 'Colours flame faint bluish-white.' },
    keyReactions: ['Pb(NO₃)₂ + 2KI → PbI₂↓ (golden-yellow!) + 2KNO₃'],
    sandboxChemicalId: 'pb',
    labNote: 'Try Pb(NO₃)₂ + KI in the 3D Sandbox to witness the iconic golden-yellow PbI₂ precipitate!',
  },
  86: {
    hazards: ['radioactive', 'compressed-gas', 'toxic'],
    hazardSummary: 'Dense radioactive noble gas; decay daughters pose lung radiation hazard.',
    gasInfo: {
      tubeGlowHex: '#fb923c',
      colorDesc: 'Colourless dense radioactive gas (amber-red phosphorescence when cooled)',
      odor: 'Odourless',
      densityVsAir: '7.5× air',
      labTest: 'Detected via alpha-particle scintillation or Geiger counting.',
    },
    keyReactions: ['²²⁶Ra → ²²²Rn + α (radioactive decay)'],
    labNote: 'Heaviest natural noble gas produced by underground radium decay.',
  },
  92: {
    hazards: ['radioactive', 'toxic', 'health-hazard'],
    hazardSummary: 'Radioactive alpha emitter and toxic heavy actinide.',
    keyReactions: ['²³⁵U + ¹n → fission products + energy', 'UO₂ + 4HF → UF₄ + 2H₂O'],
    labNote: 'Naturally occurring fissile nuclear fuel isotope (²³⁵U / ²³⁸U).',
  },
};

function defaultHazardsFor(el: CompactElement): { hazards: GhsHazardId[]; summary: string } {
  const [num, , , , cat, , , phase] = el;
  if (cat === 'actinide' || num === 43 || num === 61 || num === 84 || num === 85 || num === 87 || num === 88 || num >= 104) {
    return {
      hazards: ['radioactive', 'health-hazard'],
      summary: 'Radioactive element; requires radiation shielding and strict containment.',
    };
  }
  if (cat === 'alkali') {
    return {
      hazards: ['flammable', 'corrosive', 'explosive'],
      summary: 'Water-reactive alkali metal; reacts vigorously with moisture to release H₂ gas.',
    };
  }
  if (cat === 'alkaline') {
    return {
      hazards: ['flammable', 'irritant'],
      summary: 'Reactive alkaline earth metal; powdered form burns brightly in air.',
    };
  }
  if (cat === 'noble-gas') {
    return {
      hazards: ['compressed-gas'],
      summary: 'Inert compressed noble gas; non-flammable but displaces oxygen in closed spaces.',
    };
  }
  if (cat === 'halogen') {
    return {
      hazards: ['toxic', 'corrosive', 'oxidizer'],
      summary: 'Strong oxidizing halogen; irritating and corrosive to tissue.',
    };
  }
  if (phase === 'Gas') {
    return { hazards: ['compressed-gas'], summary: 'Stored as gas under pressure.' };
  }
  return {
    hazards: [],
    summary: 'Standard solid laboratory specimen; follow normal eye protection and bench hygiene.',
  };
}

function defaultGasInfo(el: CompactElement): GasSpecimenInfo | null {
  if (el[7] !== 'Gas') return null;
  return {
    tubeGlowHex: el[13],
    colorDesc: el[14],
    odor: 'Odourless',
    densityVsAir: 'See atomic mass vs air (~29 g/mol)',
    labTest: 'Gas-discharge tube spectroscopy reveals element-specific emission lines.',
  };
}

export const PERIODIC_ELEMENTS: PeriodicElementDef[] = BASE_ELEMENTS.map((row) => {
  const [
    number,
    symbol,
    name,
    atomicMass,
    category,
    gridRow,
    col,
    phase,
    meltingPointC,
    boilingPointC,
    density,
    electronegativity,
    electronConfig,
    color,
    appearance,
  ] = row;

  const detail = LAB_DETAILS[number] || {};
  const fallbackHaz = defaultHazardsFor(row);

  return {
    number,
    symbol,
    name,
    atomicMass,
    category,
    period: gridRow === 8 ? 6 : gridRow === 9 ? 7 : gridRow,
    group: gridRow >= 8 ? 3 : col,
    row: gridRow,
    col,
    phase,
    meltingPointC,
    boilingPointC,
    density,
    electronegativity,
    electronConfig,
    color,
    appearance,
    hazards: detail.hazards ?? fallbackHaz.hazards,
    hazardSummary: detail.hazardSummary ?? fallbackHaz.summary,
    flameTest: detail.flameTest ?? null,
    gasInfo: detail.gasInfo ?? defaultGasInfo(row),
    keyReactions: detail.keyReactions ?? [`Combines with halogens or oxygen under elevated temperature.`],
    sandboxChemicalId: detail.sandboxChemicalId,
    labNote: detail.labNote ?? `${name} (${symbol}, Z=${number}) belongs to the ${CATEGORY_META[category].label} family.`,
  };
});

export const PERIODIC_ELEMENT_MAP: Record<number, PeriodicElementDef> = Object.fromEntries(
  PERIODIC_ELEMENTS.map((el) => [el.number, el])
);
