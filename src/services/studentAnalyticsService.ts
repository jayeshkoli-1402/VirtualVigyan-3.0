/**
 * ═══════════════════════════════════════════════════════════════════
 *  VirtualVigyan — Student Progression, Skill Tree & Analytics Service
 *  Computes XP levels, 4-pillar lab competencies, curriculum skill
 *  tree mastery, recurring mistake insights, and achievement badges
 *  strictly from a student's verified performance history.
 * ═══════════════════════════════════════════════════════════════════
 */

import { ALL_EXPERIMENTS, type ExperimentItem } from '../components/ExperimentSelector';
import type { StudentPerformanceRecord } from './studentHistoryService';

export type CompetencyKey = 'technique' | 'precision' | 'calculation' | 'viva';

export interface CompetencyPillar {
  key: CompetencyKey;
  label: string;
  shortLabel: string;
  score: number; // 0..100
  sampleCount: number;
  summary: string;
  color: string;
}

export type SkillNodeStatus = 'mastered' | 'proficient' | 'practiced' | 'available';

export interface SkillTreeNode {
  experimentId: string;
  title: string;
  classLevel: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  tier: 1 | 2 | 3;
  prereqIds: string[];
  prereqsMet: boolean;
  status: SkillNodeStatus;
  attempts: number;
  bestScore: number;
  latestScore: number;
  avgTimeSeconds: number;
  lastMistakes: string[];
  lastCompletedAt?: string;
}

export interface SkillBranch {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  accentColor: string;
  nodes: SkillTreeNode[];
  masteredCount: number;
  completedCount: number;
  totalCount: number;
  avgScore: number;
  completionPct: number;
}

export type BadgeTier = 'Bronze' | 'Silver' | 'Gold' | 'Platinum';
export type BadgeCategory = 'Technique' | 'Mastery' | 'Coverage' | 'Assessment';

export interface StudentBadge {
  id: string;
  icon: string;
  title: string;
  description: string;
  tier: BadgeTier;
  category: BadgeCategory;
  unlocked: boolean;
  progress: number;
  target: number;
  hint: string;
}

export interface MistakeTheme {
  theme: string;
  count: number;
  advice: string;
  examples: string[];
}

export interface StudentInsight {
  id: string;
  kind: 'strength' | 'focus' | 'progress' | 'recommendation';
  icon: string;
  title: string;
  detail: string;
  actionExperimentId?: string;
  actionLabel?: string;
}

export interface TrendPoint {
  id: string;
  index: number;
  label: string;
  experimentTitle: string;
  score: number;
  type: 'private_lab' | 'practice';
  dateLabel: string;
  mistakesCount: number;
}

export interface StudentLevelInfo {
  level: number;
  title: string;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
  cleanRunCount: number;
  masteredExperimentsCount: number;
  activeDaysCount: number;
  retakeImprovementCount: number;
}

export interface StudentAnalyticsReport {
  levelInfo: StudentLevelInfo;
  competencies: CompetencyPillar[];
  strongestPillar: CompetencyPillar;
  focusPillar: CompetencyPillar;
  skillBranches: SkillBranch[];
  badges: StudentBadge[];
  insights: StudentInsight[];
  mistakeThemes: MistakeTheme[];
  trendPoints: TrendPoint[];
  trendDelta: number;
  bestExperiment: { experimentId: string; title: string; score: number } | null;
  recommendedNext: { experimentId: string; title: string; reason: string; branchTitle: string } | null;
  totalCatalogCount: number;
}

interface BranchBlueprint {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  accentColor: string;
  nodes: Array<{ id: string; tier: 1 | 2 | 3; prereqIds: string[] }>;
}

const SKILL_BRANCH_BLUEPRINTS: BranchBlueprint[] = [
  {
    id: 'matter-foundations',
    title: 'Matter & Physical Foundations',
    subtitle: 'CBSE Class 9 • Phase change, mixtures & mass invariance',
    icon: '🧊',
    accentColor: '#0ea5e9',
    nodes: [
      { id: 'melting-ice-boiling-water', tier: 1, prereqIds: [] },
      { id: 'true-solution-colloid-suspension', tier: 1, prereqIds: [] },
      { id: 'physical-chemical-changes', tier: 2, prereqIds: ['melting-ice-boiling-water'] },
      { id: 'mixture-compound-iron-sulphur', tier: 2, prereqIds: ['true-solution-colloid-suspension'] },
      { id: 'conservation-of-mass', tier: 3, prereqIds: ['physical-chemical-changes', 'mixture-compound-iron-sulphur'] },
    ],
  },
  {
    id: 'reactions-acids',
    title: 'Reactions, Acids & Reactivity',
    subtitle: 'CBSE Class 10 • Indicators, gas tests & displacement series',
    icon: '⚗️',
    accentColor: '#10b981',
    nodes: [
      { id: 'ph-common-samples', tier: 1, prereqIds: [] },
      { id: 'properties-acids-bases', tier: 1, prereqIds: ['ph-common-samples'] },
      { id: 'zinc-acid-reaction', tier: 2, prereqIds: ['properties-acids-bases'] },
      { id: 'types-of-reactions', tier: 2, prereqIds: ['properties-acids-bases'] },
      { id: 'reactivity-of-metals', tier: 2, prereqIds: ['zinc-acid-reaction'] },
      { id: 'properties-acetic-acid', tier: 3, prereqIds: ['types-of-reactions'] },
      { id: 'soap-cleaning-action', tier: 3, prereqIds: ['properties-acetic-acid'] },
    ],
  },
  {
    id: 'volumetric-titration',
    title: 'Volumetric & Classical Titration',
    subtitle: 'Class 11 & DBATU • Burette precision & neutralization endpoints',
    icon: '🧪',
    accentColor: '#6366f1',
    nodes: [
      { id: 'titration', tier: 1, prereqIds: [] },
      { id: 'water-acidity', tier: 2, prereqIds: ['titration'] },
      { id: 'water-alkalinity', tier: 2, prereqIds: ['titration'] },
      { id: 'chloride-mohr-method', tier: 3, prereqIds: ['water-acidity', 'water-alkalinity'] },
    ],
  },
  {
    id: 'applied-redox-edta',
    title: 'Complexometric, Redox & Oil Analysis',
    subtitle: 'DBATU Applied Chemistry • EDTA chelates, DO & saponification',
    icon: '💧',
    accentColor: '#f59e0b',
    nodes: [
      { id: 'water-hardness-edta', tier: 1, prereqIds: [] },
      { id: 'acid-value-oil', tier: 2, prereqIds: ['water-hardness-edta'] },
      { id: 'dissolved-oxygen-winkler', tier: 3, prereqIds: ['water-hardness-edta', 'acid-value-oil'] },
    ],
  },
  {
    id: 'instrumental-physical',
    title: 'Instrumental & Physical Chemistry',
    subtitle: 'DBATU Instrumental • pH-meter, conductometry & viscometry',
    icon: '⚡',
    accentColor: '#ec4899',
    nodes: [
      { id: 'viscosity-ostwald', tier: 1, prereqIds: [] },
      { id: 'ph-metric-titration', tier: 2, prereqIds: ['viscosity-ostwald'] },
      { id: 'conductometric-titration', tier: 3, prereqIds: ['ph-metric-titration'] },
    ],
  },
];

const LEVEL_THRESHOLDS: Array<{ level: number; xp: number; title: string }> = [
  { level: 1, xp: 0, title: 'Lab Apprentice' },
  { level: 2, xp: 150, title: 'Apparatus Explorer' },
  { level: 3, xp: 350, title: 'Bench Analyst' },
  { level: 4, xp: 620, title: 'Volumetric Specialist' },
  { level: 5, xp: 950, title: 'Analytical Researcher' },
  { level: 6, xp: 1350, title: 'Senior Chemist' },
  { level: 7, xp: 1850, title: 'Curriculum Scholar' },
  { level: 8, xp: 2450, title: 'Vigyan Laureate' },
];

function clampPct(n: number): number {
  return Math.max(0, Math.min(100, Math.round(n)));
}

function classifyMistakeTheme(mistake: string): { theme: string; advice: string; pillar: CompetencyKey } {
  const m = mistake.toLowerCase();
  if (m.includes('overshot') || m.includes('endpoint') || m.includes('equivalence') || m.includes('drop') || m.includes('indicator') || m.includes('fast')) {
    return {
      theme: 'Endpoint & Dropwise Control',
      advice: 'Slow the burette stopcock to drop-by-drop when within 1–2 mL of the expected colour change.',
      pillar: 'precision',
    };
  }
  if (m.includes('parallax') || m.includes('meniscus') || m.includes('fiducial') || m.includes('reading') || m.includes('weigh') || m.includes('mass') || m.includes('balance')) {
    return {
      theme: 'Meniscus & Measurement Reading',
      advice: 'Read the lower meniscus at eye level and wait for digital readings to stabilise before recording.',
      pillar: 'precision',
    };
  }
  if (m.includes('swirl') || m.includes('rinse') || m.includes('late') || m.includes('buffer') || m.includes('sequence') || m.includes('order') || m.includes('seal')) {
    return {
      theme: 'Procedural Sequence & Mixing',
      advice: 'Swirl thoroughly after each reagent addition and double-check buffer/indicator timing in the procedure.',
      pillar: 'technique',
    };
  }
  if (m.includes('calculat') || m.includes('formula') || m.includes('discrepancy') || m.includes('error') || m.includes('molarity') || m.includes('normality')) {
    return {
      theme: 'Stoichiometry & Calculations',
      advice: 'Verify unit conversions (mL to L) and stoichiometric equivalence factors before submitting values.',
      pillar: 'calculation',
    };
  }
  if (m.includes('viva') || m.includes('concept')) {
    return {
      theme: 'Conceptual & Viva Reasoning',
      advice: 'Review the Reaction Theory & Viva cards before finishing an assessment to strengthen conceptual recall.',
      pillar: 'viva',
    };
  }
  return {
    theme: 'Lab Safety & Handling',
    advice: 'Inspect safety notes first and handle reactive solids, acids, and burners step by step.',
    pillar: 'technique',
  };
}

function extractRecordPillars(rec: StudentPerformanceRecord): Record<CompetencyKey, number> {
  const base = clampPct(rec.percentage ?? rec.score ?? 0);
  const byCategory: Partial<Record<CompetencyKey, number[]>> = {};

  if (Array.isArray(rec.categoryScores) && rec.categoryScores.length > 0) {
    for (const cat of rec.categoryScores) {
      if (!cat || !cat.maxPoints) continue;
      const ratio = clampPct((cat.points / cat.maxPoints) * 100);
      const name = cat.name.toLowerCase();
      if (name.includes('calculat') || name.includes('stoich') || name.includes('formula')) {
        (byCategory.calculation ??= []).push(ratio);
      } else if (name.includes('viva') || name.includes('concept') || name.includes('quiz')) {
        (byCategory.viva ??= []).push(ratio);
      } else if (name.includes('observ') || name.includes('accura') || name.includes('reading') || name.includes('titrat') || name.includes('measure')) {
        (byCategory.precision ??= []).push(ratio);
      } else {
        (byCategory.technique ??= []).push(ratio);
      }
    }
  }

  let techPenalty = 0;
  let precPenalty = 0;
  let calcPenalty = 0;
  let vivaPenalty = 0;
  for (const m of rec.mistakes || []) {
    const { pillar } = classifyMistakeTheme(m);
    if (pillar === 'technique') techPenalty += 9;
    else if (pillar === 'precision') precPenalty += 8;
    else if (pillar === 'calculation') calcPenalty += 12;
    else if (pillar === 'viva') vivaPenalty += 12;
  }

  const avg = (arr?: number[], fallback?: number) =>
    arr && arr.length > 0 ? clampPct(arr.reduce((a, b) => a + b, 0) / arr.length) : clampPct(fallback ?? base);

  const hasCalcAnswers = rec.calculationAnswers && Object.keys(rec.calculationAnswers).length > 0;
  return {
    technique: avg(byCategory.technique, Math.min(100, base + (rec.mistakes.length === 0 ? 5 : 0)) - techPenalty),
    precision: avg(byCategory.precision, base - precPenalty),
    calculation: avg(byCategory.calculation, (hasCalcAnswers ? Math.min(100, base + 2) : base) - calcPenalty),
    viva: avg(byCategory.viva, base - vivaPenalty),
  };
}

/**
 * Compute full student progression, skill tree, badges, and insights from history records.
 */
export function computeStudentAnalytics(
  records: StudentPerformanceRecord[],
  catalog: ExperimentItem[] = ALL_EXPERIMENTS
): StudentAnalyticsReport {
  const sortedNewest = [...records].sort(
    (a, b) => new Date(b.completedAt || 0).getTime() - new Date(a.completedAt || 0).getTime()
  );
  const sortedChrono = [...sortedNewest].reverse();
  const expLookup = new Map(catalog.map((e) => [e.id, e]));

  // ── Aggregate per-experiment stats ──
  const byExp = new Map<string, StudentPerformanceRecord[]>();
  for (const r of sortedChrono) {
    const list = byExp.get(r.experimentId) || [];
    list.push(r);
    byExp.set(r.experimentId, list);
  }

  let cleanRunCount = 0;
  let retakeImprovementCount = 0;
  const activeDayKeys = new Set<string>();
  for (const r of sortedChrono) {
    if (!r.mistakes || r.mistakes.length === 0) cleanRunCount += 1;
    if (r.completedAt) activeDayKeys.add(r.completedAt.slice(0, 10));
  }
  for (const [, list] of byExp.entries()) {
    if (list.length >= 2) {
      const firstScore = list[0].percentage ?? list[0].score;
      const bestLater = Math.max(...list.slice(1).map((x) => x.percentage ?? x.score));
      if (bestLater > firstScore) retakeImprovementCount += 1;
    }
  }

  // ── XP & Level ──
  let totalXp = 0;
  const seenFirstExp = new Set<string>();
  const masteredExpIds = new Set<string>();
  for (const r of sortedChrono) {
    const pct = clampPct(r.percentage ?? r.score ?? 0);
    totalXp += 50 + Math.round(pct * 0.8);
    if (r.type === 'private_lab') totalXp += 30;
    if (!r.mistakes || r.mistakes.length === 0) totalXp += 25;
    if (!seenFirstExp.has(r.experimentId)) {
      seenFirstExp.add(r.experimentId);
      totalXp += 40;
    }
    if (pct >= 90 && !masteredExpIds.has(r.experimentId)) {
      masteredExpIds.add(r.experimentId);
      totalXp += 35;
    }
  }

  let currentTier = LEVEL_THRESHOLDS[0];
  let nextTier: (typeof LEVEL_THRESHOLDS)[number] | null = LEVEL_THRESHOLDS[1];
  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (totalXp >= LEVEL_THRESHOLDS[i].xp) {
      currentTier = LEVEL_THRESHOLDS[i];
      nextTier = LEVEL_THRESHOLDS[i + 1] ?? null;
    }
  }
  const nextXp = nextTier ? nextTier.xp : currentTier.xp + 500;
  const span = Math.max(1, nextXp - currentTier.xp);
  const progressPct = nextTier ? clampPct(((totalXp - currentTier.xp) / span) * 100) : 100;

  const levelInfo: StudentLevelInfo = {
    level: currentTier.level,
    title: currentTier.title,
    totalXp,
    currentLevelXp: currentTier.xp,
    nextLevelXp: nextXp,
    progressPct,
    cleanRunCount,
    masteredExperimentsCount: masteredExpIds.size,
    activeDaysCount: activeDayKeys.size,
    retakeImprovementCount,
  };

  // ── 4 Competency Pillars ──
  const sums: Record<CompetencyKey, number> = { technique: 0, precision: 0, calculation: 0, viva: 0 };
  const n = sortedChrono.length;
  for (const r of sortedChrono) {
    const p = extractRecordPillars(r);
    sums.technique += p.technique;
    sums.precision += p.precision;
    sums.calculation += p.calculation;
    sums.viva += p.viva;
  }
  const avgPillar = (k: CompetencyKey) => (n > 0 ? clampPct(sums[k] / n) : 0);

  const competencies: CompetencyPillar[] = [
    {
      key: 'technique',
      label: 'Technique & Lab Safety',
      shortLabel: 'Technique',
      score: avgPillar('technique'),
      sampleCount: n,
      summary: 'Apparatus setup, swirling discipline, reagent ordering, and zero-hazard execution.',
      color: '#10b981',
    },
    {
      key: 'precision',
      label: 'Analytical Precision',
      shortLabel: 'Precision',
      score: avgPillar('precision'),
      sampleCount: n,
      summary: 'Titration endpoint control, meniscus reading accuracy, and mass balance fidelity.',
      color: '#0ea5e9',
    },
    {
      key: 'calculation',
      label: 'Calculations & Stoichiometry',
      shortLabel: 'Calculations',
      score: avgPillar('calculation'),
      sampleCount: n,
      summary: 'Formula application, normality/molarity computation, and percentage yield accuracy.',
      color: '#8b5cf6',
    },
    {
      key: 'viva',
      label: 'Conceptual & Viva Mastery',
      shortLabel: 'Viva & Theory',
      score: avgPillar('viva'),
      sampleCount: n,
      summary: 'Understanding reaction mechanisms, indicator selection, and practical Viva questions.',
      color: '#f59e0b',
    },
  ];

  const rankedPillars = [...competencies].sort((a, b) => b.score - a.score);
  const strongestPillar = rankedPillars[0];
  const focusPillar = rankedPillars[rankedPillars.length - 1];

  // ── Skill Tree Branches ──
  const assignedIds = new Set<string>();
  const buildNode = (bpNode: { id: string; tier: 1 | 2 | 3; prereqIds: string[] }): SkillTreeNode => {
    assignedIds.add(bpNode.id);
    const meta = expLookup.get(bpNode.id);
    const runs = byExp.get(bpNode.id) || [];
    const bestScore = runs.length > 0 ? Math.max(...runs.map((r) => r.percentage ?? r.score)) : 0;
    const latestRun = runs[runs.length - 1];
    const avgTimeSeconds =
      runs.length > 0
        ? Math.round(runs.reduce((acc, r) => acc + (r.timeSpentSeconds || 0), 0) / runs.length)
        : 0;
    const prereqsMet =
      bpNode.prereqIds.length === 0 ||
      bpNode.prereqIds.every((pid) => {
        const pRuns = byExp.get(pid);
        return Boolean(pRuns && pRuns.length > 0);
      });

    let status: SkillNodeStatus = 'available';
    if (bestScore >= 90) status = 'mastered';
    else if (bestScore >= 80) status = 'proficient';
    else if (runs.length > 0) status = 'practiced';

    return {
      experimentId: bpNode.id,
      title: meta?.title || latestRun?.experimentTitle || bpNode.id,
      classLevel: meta?.classLevel || 'Practical',
      difficulty: meta?.difficulty || 'Medium',
      tier: bpNode.tier,
      prereqIds: bpNode.prereqIds,
      prereqsMet,
      status,
      attempts: runs.length,
      bestScore,
      latestScore: latestRun ? latestRun.percentage ?? latestRun.score : 0,
      avgTimeSeconds,
      lastMistakes: latestRun?.mistakes || [],
      lastCompletedAt: latestRun?.completedAt,
    };
  };

  const skillBranches: SkillBranch[] = SKILL_BRANCH_BLUEPRINTS.map((bp) => {
    const nodes = bp.nodes.map(buildNode);
    const completedCount = nodes.filter((nd) => nd.attempts > 0).length;
    const masteredCount = nodes.filter((nd) => nd.status === 'mastered').length;
    const attemptedNodes = nodes.filter((nd) => nd.attempts > 0);
    const avgScore =
      attemptedNodes.length > 0
        ? Math.round(attemptedNodes.reduce((acc, nd) => acc + nd.bestScore, 0) / attemptedNodes.length)
        : 0;
    return {
      id: bp.id,
      title: bp.title,
      subtitle: bp.subtitle,
      icon: bp.icon,
      accentColor: bp.accentColor,
      nodes,
      masteredCount,
      completedCount,
      totalCount: nodes.length,
      avgScore,
      completionPct: nodes.length > 0 ? Math.round((completedCount / nodes.length) * 100) : 0,
    };
  });

  // Catch any newly registered experiments so nothing is omitted from the Skill Tree
  const extras = catalog.filter((e) => !assignedIds.has(e.id));
  if (extras.length > 0) {
    const extraNodes = extras.map((e) => buildNode({ id: e.id, tier: 1, prereqIds: [] }));
    const completedCount = extraNodes.filter((nd) => nd.attempts > 0).length;
    skillBranches.push({
      id: 'additional-practicals',
      title: 'Additional Curriculum Practicals',
      subtitle: 'Newly added experiments across classes',
      icon: '🔬',
      accentColor: '#14b8a6',
      nodes: extraNodes,
      masteredCount: extraNodes.filter((nd) => nd.status === 'mastered').length,
      completedCount,
      totalCount: extraNodes.length,
      avgScore: 0,
      completionPct: Math.round((completedCount / extraNodes.length) * 100),
    });
  }

  // ── Mistake Theme Clustering ──
  const themeMap = new Map<string, { count: number; advice: string; examples: Set<string> }>();
  for (const r of sortedChrono) {
    for (const m of r.mistakes || []) {
      const info = classifyMistakeTheme(m);
      const existing = themeMap.get(info.theme) || { count: 0, advice: info.advice, examples: new Set<string>() };
      existing.count += 1;
      existing.examples.add(m);
      themeMap.set(info.theme, existing);
    }
  }
  const mistakeThemes: MistakeTheme[] = Array.from(themeMap.entries())
    .map(([theme, data]) => ({
      theme,
      count: data.count,
      advice: data.advice,
      examples: Array.from(data.examples).slice(0, 3),
    }))
    .sort((a, b) => b.count - a.count);

  // ── Trend Series & Delta ──
  const recentChrono = sortedChrono.slice(-14);
  const trendPoints: TrendPoint[] = recentChrono.map((r, i) => ({
    id: r.id,
    index: i,
    label: `#${i + 1}`,
    experimentTitle: r.experimentTitle,
    score: clampPct(r.percentage ?? r.score ?? 0),
    type: r.type,
    dateLabel: r.completedAt
      ? new Date(r.completedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
      : '',
    mistakesCount: (r.mistakes || []).length,
  }));

  let trendDelta = 0;
  if (sortedChrono.length >= 2) {
    const mid = Math.floor(sortedChrono.length / 2);
    const earlyAvg =
      sortedChrono.slice(0, mid).reduce((acc, r) => acc + (r.percentage ?? r.score ?? 0), 0) / mid;
    const lateSlice = sortedChrono.slice(mid);
    const lateAvg =
      lateSlice.reduce((acc, r) => acc + (r.percentage ?? r.score ?? 0), 0) / lateSlice.length;
    trendDelta = Math.round(lateAvg - earlyAvg);
  }

  // ── Best Experiment & Next Recommended Node ──
  let bestExperiment: StudentAnalyticsReport['bestExperiment'] = null;
  for (const [expId, runs] of byExp.entries()) {
    const topScore = Math.max(...runs.map((r) => r.percentage ?? r.score ?? 0));
    const title = expLookup.get(expId)?.title || runs[0].experimentTitle;
    if (!bestExperiment || topScore > bestExperiment.score) {
      bestExperiment = { experimentId: expId, title, score: topScore };
    }
  }

  let recommendedNext: StudentAnalyticsReport['recommendedNext'] = null;
  for (const br of skillBranches) {
    const nextReady = br.nodes.find((nd) => nd.attempts === 0 && nd.prereqsMet);
    if (nextReady) {
      recommendedNext = {
        experimentId: nextReady.experimentId,
        title: nextReady.title,
        reason:
          nextReady.prereqIds.length > 0
            ? 'Prerequisites completed — ready to advance in this branch.'
            : `Start your "${br.title}" skill track.`,
        branchTitle: br.title,
      };
      break;
    }
  }
  if (!recommendedNext) {
    // Fallback to lowest-scoring practiced experiment to push it to Mastered (90%+)
    const improvable = skillBranches
      .flatMap((b) => b.nodes.map((nd) => ({ ...nd, branchTitle: b.title })))
      .filter((nd) => nd.attempts > 0 && nd.bestScore < 90)
      .sort((a, b) => a.bestScore - b.bestScore)[0];
    if (improvable) {
      recommendedNext = {
        experimentId: improvable.experimentId,
        title: improvable.title,
        reason: `Currently at ${improvable.bestScore}% — retake to cross 90% and earn Mastery.`,
        branchTitle: improvable.branchTitle,
      };
    }
  }

  // ── Badges (12 Milestones) ──
  const privateLabHighScores = sortedChrono.filter((r) => r.type === 'private_lab' && (r.percentage ?? r.score) >= 85).length;
  const distinctCount = byExp.size;
  const class9Completed = skillBranches.find((b) => b.id === 'matter-foundations')?.completedCount ?? 0;
  const class10Completed = skillBranches.find((b) => b.id === 'reactions-acids')?.completedCount ?? 0;
  const volumetricCompleted = skillBranches.find((b) => b.id === 'volumetric-titration')?.completedCount ?? 0;
  const instrumentalCompleted = skillBranches.find((b) => b.id === 'instrumental-physical')?.completedCount ?? 0;
  const massRun = byExp.get('conservation-of-mass');
  const massBest = massRun ? Math.max(...massRun.map((r) => r.percentage ?? r.score)) : 0;

  const badges: StudentBadge[] = [
    {
      id: 'first-spark',
      icon: '🔥',
      title: 'First Spark',
      description: 'Complete your first virtual laboratory experiment.',
      tier: 'Bronze',
      category: 'Coverage',
      unlocked: n >= 1,
      progress: Math.min(1, n),
      target: 1,
      hint: 'Complete any practical in practice or assessment mode.',
    },
    {
      id: 'clean-bench',
      icon: '🥽',
      title: 'Safety & Clean Bench',
      description: 'Finish any experiment with zero procedural or safety mistakes.',
      tier: 'Silver',
      category: 'Technique',
      unlocked: cleanRunCount >= 1,
      progress: Math.min(1, cleanRunCount),
      target: 1,
      hint: 'Follow all steps cleanly to record 0 flagged mistakes.',
    },
    {
      id: 'endpoint-sniper',
      icon: '🎯',
      title: 'Endpoint Precision',
      description: 'Score 90%+ in any volumetric or titration practical.',
      tier: 'Gold',
      category: 'Mastery',
      unlocked: sortedChrono.some(
        (r) =>
          ['titration', 'water-acidity', 'water-alkalinity', 'chloride-mohr-method', 'water-hardness-edta', 'acid-value-oil', 'dissolved-oxygen-winkler'].includes(r.experimentId) &&
          (r.percentage ?? r.score) >= 90
      ),
      progress: Math.min(
        90,
        Math.max(
          0,
          ...sortedChrono
            .filter((r) => ['titration', 'water-acidity', 'water-alkalinity', 'chloride-mohr-method', 'water-hardness-edta', 'acid-value-oil', 'dissolved-oxygen-winkler'].includes(r.experimentId))
            .map((r) => r.percentage ?? r.score)
        )
      ),
      target: 90,
      hint: 'Achieve at least 90% in a titration experiment.',
    },
    {
      id: 'mass-guardian',
      icon: '⚖️',
      title: 'Mass Conservator',
      description: 'Score 85%+ verifying the Law of Conservation of Mass.',
      tier: 'Silver',
      category: 'Mastery',
      unlocked: massBest >= 85,
      progress: Math.min(85, massBest),
      target: 85,
      hint: 'Complete Conservation of Mass with at least 85%.',
    },
    {
      id: 'class9-explorer',
      icon: '🧊',
      title: 'Class 9 Foundations',
      description: 'Complete 3 practicals in Matter & Physical Foundations.',
      tier: 'Bronze',
      category: 'Coverage',
      unlocked: class9Completed >= 3,
      progress: Math.min(3, class9Completed),
      target: 3,
      hint: 'Explore Class 9 practicals in the Skill Tree.',
    },
    {
      id: 'class10-alchemist',
      icon: '⚗️',
      title: 'Reactions Alchemist',
      description: 'Complete 4 practicals in Reactions, Acids & Reactivity.',
      tier: 'Silver',
      category: 'Coverage',
      unlocked: class10Completed >= 4,
      progress: Math.min(4, class10Completed),
      target: 4,
      hint: 'Complete 4 Class 10 reaction & acid-base experiments.',
    },
    {
      id: 'titration-veteran',
      icon: '🧪',
      title: 'Volumetric Veteran',
      description: 'Complete 3 titration branch practicals.',
      tier: 'Gold',
      category: 'Coverage',
      unlocked: volumetricCompleted >= 3,
      progress: Math.min(3, volumetricCompleted),
      target: 3,
      hint: 'Complete 3 experiments in Volumetric & Classical Titration.',
    },
    {
      id: 'instrumental-analyst',
      icon: '⚡',
      title: 'Instrumental Analyst',
      description: 'Complete 2 instrumental & physical chemistry practicals.',
      tier: 'Silver',
      category: 'Technique',
      unlocked: instrumentalCompleted >= 2,
      progress: Math.min(2, instrumentalCompleted),
      target: 2,
      hint: 'Run Ostwald Viscometer, pH-Metric, or Conductometric Titration.',
    },
    {
      id: 'assessment-ace',
      icon: '🏫',
      title: 'Assessment Ace',
      description: 'Score 85%+ in a teacher-assigned Private Lab exam.',
      tier: 'Gold',
      category: 'Assessment',
      unlocked: privateLabHighScores >= 1,
      progress: Math.min(1, privateLabHighScores),
      target: 1,
      hint: 'Join a class Private Lab and score 85% or higher.',
    },
    {
      id: 'persistence-pays',
      icon: '📈',
      title: 'Iterative Learner',
      description: 'Improve your previous score by retaking an experiment.',
      tier: 'Bronze',
      category: 'Mastery',
      unlocked: retakeImprovementCount >= 1,
      progress: Math.min(1, retakeImprovementCount),
      target: 1,
      hint: 'Retake a practical and beat your initial attempt score.',
    },
    {
      id: 'half-syllabus',
      icon: '🧭',
      title: 'Lab Explorer',
      description: 'Complete 10 distinct experiments across VirtualVigyan.',
      tier: 'Gold',
      category: 'Coverage',
      unlocked: distinctCount >= 10,
      progress: Math.min(10, distinctCount),
      target: 10,
      hint: 'Try practicals across multiple classes and branches.',
    },
    {
      id: 'vigyan-polymath',
      icon: '👑',
      title: 'Vigyan Polymath',
      description: 'Master 6+ experiments (90%+) across the curriculum.',
      tier: 'Platinum',
      category: 'Mastery',
      unlocked: masteredExpIds.size >= 6,
      progress: Math.min(6, masteredExpIds.size),
      target: 6,
      hint: 'Earn 90%+ mastery stars in at least 6 different experiments.',
    },
  ];

  // ── Personalized Coaching Insights ──
  const insights: StudentInsight[] = [];
  if (n === 0) {
    insights.push({
      id: 'empty-start',
      kind: 'recommendation',
      icon: '🚀',
      title: 'Start Your First Lab Session',
      detail: 'Complete any experiment in Practice or a Private Class Lab to unlock your Skill Tree, Competency Radar, and personalized insights.',
      actionExperimentId: recommendedNext?.experimentId || 'titration',
      actionLabel: 'Launch Starter Lab →',
    });
  } else {
    insights.push({
      id: 'top-strength',
      kind: 'strength',
      icon: '💪',
      title: `Strongest Area: ${strongestPillar.label} (${strongestPillar.score}%)`,
      detail: bestExperiment
        ? `Your highest practical mastery is "${bestExperiment.title}" (${bestExperiment.score}%). Keep applying this discipline across harder Tier 2 & Tier 3 practicals.`
        : strongestPillar.summary,
    });

    if (mistakeThemes.length > 0) {
      const topMistake = mistakeThemes[0];
      insights.push({
        id: 'focus-mistake',
        kind: 'focus',
        icon: '🎯',
        title: `Focus Area: ${topMistake.theme} (${topMistake.count}x)`,
        detail: topMistake.advice,
      });
    } else {
      insights.push({
        id: 'focus-clean',
        kind: 'strength',
        icon: '✨',
        title: 'Flawless Lab Discipline',
        detail: 'Zero recurring mistakes detected across your recorded sessions. Challenge yourself with Hard-difficulty instrumental or redox practicals.',
      });
    }

    if (sortedChrono.length >= 2) {
      insights.push({
        id: 'trend-insight',
        kind: 'progress',
        icon: trendDelta >= 0 ? '📈' : '🧭',
        title:
          trendDelta > 0
            ? `Upward Trajectory (+${trendDelta}% Recent Gain)`
            : trendDelta === 0
              ? 'Steady Performance Across Sessions'
              : `Recent Dip (${trendDelta}% vs Early Runs)`,
        detail:
          trendDelta >= 0
            ? `You improved across ${retakeImprovementCount} retaken practical${retakeImprovementCount === 1 ? '' : 's'} with ${masteredExpIds.size} experiment${masteredExpIds.size === 1 ? '' : 's'} mastered at 90%+.`
            : `Your focus pillar is ${focusPillar.label} (${focusPillar.score}%). Retaking one recent practical can quickly boost your average.`,
      });
    }

    if (recommendedNext) {
      insights.push({
        id: 'next-rec',
        kind: 'recommendation',
        icon: '🔬',
        title: `Next Milestone: ${recommendedNext.title}`,
        detail: recommendedNext.reason,
        actionExperimentId: recommendedNext.experimentId,
        actionLabel: 'Open Practical →',
      });
    }
  }

  return {
    levelInfo,
    competencies,
    strongestPillar,
    focusPillar,
    skillBranches,
    badges,
    insights,
    mistakeThemes,
    trendPoints,
    trendDelta,
    bestExperiment,
    recommendedNext,
    totalCatalogCount: catalog.length,
  };
}
