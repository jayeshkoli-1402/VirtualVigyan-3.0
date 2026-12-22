import React, { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useAuth } from '../../auth/AuthContext';
import {
  getStudentHistory,
  getStudentOverallStats,
  type StudentPerformanceRecord,
} from '../../services/studentHistoryService';
import {
  computeStudentAnalytics,
  type BadgeCategory,
  type BadgeTier,
  type CompetencyPillar,
  type SkillBranch,
  type SkillTreeNode,
  type TrendPoint,
} from '../../services/studentAnalyticsService';

interface ProgressViewProps {
  onBackToHome: () => void;
  onLaunchExperiment: (id: string) => void;
  onNavigateToAuth?: () => void;
}

type ProgressTab = 'overview' | 'skill-tree' | 'badges' | 'history';

function getScoreColor(score: number): string {
  if (score >= 90) return '#10b981';
  if (score >= 80) return '#0284c7';
  if (score >= 70) return '#f59e0b';
  return '#ef4444';
}

function getGradeLabel(score: number): string {
  if (score >= 90) return 'Outstanding';
  if (score >= 80) return 'Very Good';
  if (score >= 70) return 'Satisfactory';
  return 'Needs Review';
}

function formatSeconds(sec: number): string {
  const mins = Math.floor(sec / 60);
  const s = sec % 60;
  if (mins === 0) return `${s}s`;
  return `${mins}m ${s.toString().padStart(2, '0')}s`;
}

const TIER_STYLES: Record<BadgeTier, { bg: string; border: string; text: string }> = {
  Bronze: { bg: 'rgba(217, 119, 6, 0.14)', border: 'rgba(217, 119, 6, 0.4)', text: '#d97706' },
  Silver: { bg: 'rgba(100, 116, 139, 0.16)', border: 'rgba(148, 163, 184, 0.45)', text: '#64748b' },
  Gold: { bg: 'rgba(234, 179, 8, 0.16)', border: 'rgba(234, 179, 8, 0.5)', text: '#ca8a04' },
  Platinum: { bg: 'rgba(139, 92, 246, 0.16)', border: 'rgba(139, 92, 246, 0.5)', text: '#7c3aed' },
};

const NODE_STATUS_META: Record<
  SkillTreeNode['status'],
  { label: string; color: string; bg: string; border: string; badge: string }
> = {
  mastered: {
    label: 'Mastered',
    color: '#10b981',
    bg: 'rgba(16, 185, 129, 0.12)',
    border: 'rgba(16, 185, 129, 0.55)',
    badge: '★',
  },
  proficient: {
    label: 'Proficient',
    color: '#0284c7',
    bg: 'rgba(2, 132, 199, 0.11)',
    border: 'rgba(2, 132, 199, 0.5)',
    badge: '✓',
  },
  practiced: {
    label: 'Practiced',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.11)',
    border: 'rgba(245, 158, 11, 0.5)',
    badge: '●',
  },
  available: {
    label: 'Ready',
    color: '#64748b',
    bg: 'var(--bg-secondary)',
    border: 'var(--border)',
    badge: '○',
  },
};

/* ═══════════════════════════════════════════════════════════════════
 *  SVG Competency Radar Chart (4 Lab Pillars)
 * ═══════════════════════════════════════════════════════════════════ */
const CompetencyRadarChart: React.FC<{ pillars: CompetencyPillar[] }> = ({ pillars }) => {
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const cx = 135;
  const cy = 122;
  const radius = 82;
  const angles = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

  const pointAt = (idx: number, pct: number) => {
    const r = (Math.max(0, Math.min(100, pct)) / 100) * radius;
    return {
      x: cx + Math.cos(angles[idx]) * r,
      y: cy + Math.sin(angles[idx]) * r,
    };
  };

  const polygonPoints = pillars
    .map((p, idx) => {
      const pt = pointAt(idx, p.score);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <svg viewBox="0 0 270 246" style={{ width: '100%', maxWidth: 270, height: 'auto', overflow: 'visible' }}>
        {/* Concentric grid rings */}
        {[25, 50, 75, 100].map((ring) => {
          const pts = pillars
            .map((_, idx) => {
              const pt = pointAt(idx, ring);
              return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
            })
            .join(' ');
          return (
            <polygon
              key={ring}
              points={pts}
              fill="none"
              stroke="var(--border)"
              strokeDasharray={ring === 100 ? undefined : '3 3'}
              strokeWidth={1}
            />
          );
        })}

        {/* Axis lines */}
        {pillars.map((_, idx) => {
          const outer = pointAt(idx, 100);
          return (
            <line
              key={idx}
              x1={cx}
              y1={cy}
              x2={outer.x}
              y2={outer.y}
              stroke="var(--border)"
              strokeWidth={1}
            />
          );
        })}

        {/* Filled competency polygon */}
        <polygon
          points={polygonPoints}
          fill="rgba(2, 132, 199, 0.22)"
          stroke="#0284c7"
          strokeWidth={2.2}
          strokeLinejoin="round"
        />

        {/* Vertices + labels */}
        {pillars.map((p, idx) => {
          const pt = pointAt(idx, p.score);
          const labelPt = pointAt(idx, 122);
          const isHovered = hoveredKey === p.key;
          const anchor = idx === 1 ? 'start' : idx === 3 ? 'end' : 'middle';
          const dy = idx === 0 ? -4 : idx === 2 ? 12 : 4;
          return (
            <g
              key={p.key}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHoveredKey(p.key)}
              onMouseLeave={() => setHoveredKey(null)}
            >
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isHovered ? 6.5 : 4.8}
                fill={p.color}
                stroke="var(--bg-card)"
                strokeWidth={2}
              />
              <text
                x={labelPt.x}
                y={labelPt.y + dy}
                textAnchor={anchor}
                fontSize="10.5"
                fontWeight="700"
                fill="var(--text-primary)"
              >
                {p.shortLabel}
              </text>
              <text
                x={labelPt.x}
                y={labelPt.y + dy + 12}
                textAnchor={anchor}
                fontSize="10"
                fontWeight="800"
                fill={p.color}
              >
                {p.score}%
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════
 *  SVG Score Progression Line Chart
 * ═══════════════════════════════════════════════════════════════════ */
const ScoreTrendChart: React.FC<{ points: TrendPoint[] }> = ({ points }) => {
  const [hovered, setHovered] = useState<TrendPoint | null>(null);

  if (points.length === 0) {
    return (
      <div style={{ padding: '32px 12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
        Complete at least 1 experiment to plot your progressive score trajectory.
      </div>
    );
  }

  const W = 480;
  const H = 180;
  const padL = 34;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const xFor = (idx: number) =>
    points.length === 1 ? padL + innerW / 2 : padL + (idx / (points.length - 1)) * innerW;
  const yFor = (score: number) => padT + ((100 - Math.max(0, Math.min(100, score))) / 100) * innerH;

  const linePath = points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${xFor(idx).toFixed(1)} ${yFor(pt.score).toFixed(1)}`)
    .join(' ');
  const areaPath = `${linePath} L ${xFor(points.length - 1).toFixed(1)} ${(padT + innerH).toFixed(1)} L ${xFor(0).toFixed(1)} ${(padT + innerH).toFixed(1)} Z`;
  const targetY = yFor(85);

  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        {/* Horizontal Y gridlines */}
        {[50, 75, 100].map((val) => {
          const y = yFor(val);
          return (
            <g key={val}>
              <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="var(--border)" strokeWidth={1} />
              <text x={padL - 6} y={y + 3} textAnchor="end" fontSize="9.5" fill="var(--text-muted)">
                {val}%
              </text>
            </g>
          );
        })}

        {/* Honors 85% reference line */}
        <line
          x1={padL}
          y1={targetY}
          x2={W - padR}
          y2={targetY}
          stroke="#10b981"
          strokeDasharray="4 4"
          strokeWidth={1.2}
          opacity={0.75}
        />
        <text x={W - padR} y={targetY - 4} textAnchor="end" fontSize="8.8" fontWeight="700" fill="#10b981">
          85% Target
        </text>

        {points.length > 1 && <path d={areaPath} fill="rgba(37, 99, 235, 0.1)" />}
        {points.length > 1 && (
          <path d={linePath} fill="none" stroke="#2563eb" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
        )}

        {points.map((pt, idx) => {
          const x = xFor(idx);
          const y = yFor(pt.score);
          const isPriv = pt.type === 'private_lab';
          const isActive = hovered?.id === pt.id;
          return (
            <g
              key={pt.id}
              style={{ cursor: 'pointer' }}
              onMouseEnter={() => setHovered(pt)}
              onMouseLeave={() => setHovered(null)}
            >
              <circle
                cx={x}
                cy={y}
                r={isActive ? 6.5 : 4.5}
                fill={isPriv ? '#0284c7' : '#10b981'}
                stroke="var(--bg-card)"
                strokeWidth={2}
              />
              <text x={x} y={H - 8} textAnchor="middle" fontSize="9" fill="var(--text-muted)">
                {pt.dateLabel || pt.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div
        style={{
          marginTop: 6,
          minHeight: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          fontSize: '0.72rem',
          color: 'var(--text-secondary)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#0284c7' }} />
            Private Lab
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#10b981' }} />
            Practice
          </span>
        </div>
        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
          {hovered
            ? `${hovered.experimentTitle} — ${hovered.score}% (${hovered.mistakesCount} mistake${hovered.mistakesCount === 1 ? '' : 's'})`
            : 'Hover a point to inspect session details'}
        </div>
      </div>
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════════
 *  Main ProgressView Component (Student-Only)
 * ═══════════════════════════════════════════════════════════════════ */
export const ProgressView: React.FC<ProgressViewProps> = ({
  onBackToHome,
  onLaunchExperiment,
  onNavigateToAuth,
}) => {
  const { t, tDynamic } = useLanguage();
  const { user } = useAuth();
  const [history, setHistory] = useState<StudentPerformanceRecord[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<ProgressTab>('overview');
  const [filter, setFilter] = useState<'all' | 'private_lab' | 'practice'>('all');
  const [historyQuery, setHistoryQuery] = useState('');
  const [historySort, setHistorySort] = useState<'newest' | 'highest' | 'lowest'>('newest');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [selectedNode, setSelectedNode] = useState<SkillTreeNode | null>(null);
  const [badgeFilter, setBadgeFilter] = useState<'all' | 'unlocked' | 'locked'>('all');
  const [badgeCategory, setBadgeCategory] = useState<BadgeCategory | 'All'>('All');
  const [isCompact, setIsCompact] = useState(() => (typeof window !== 'undefined' ? window.innerWidth < 960 : false));

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth < 960);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isStudent = user?.role === 'student';
  const studentEmail = isStudent ? user.email : undefined;

  useEffect(() => {
    if (!isStudent || !studentEmail) {
      setHistory([]);
      return;
    }

    const loadData = () => {
      setHistory(getStudentHistory(studentEmail));
    };

    loadData();
    import('../../services/privateLabService').then(({ syncPrivateLabsWithCloud }) => {
      syncPrivateLabsWithCloud().then(loadData).catch(() => {});
    });

    window.addEventListener('vv_student_history_updated', loadData);
    window.addEventListener('vv_privatelabs_updated', loadData);
    window.addEventListener('storage', loadData);
    return () => {
      window.removeEventListener('vv_student_history_updated', loadData);
      window.removeEventListener('vv_privatelabs_updated', loadData);
      window.removeEventListener('storage', loadData);
    };
  }, [isStudent, studentEmail]);

  const stats = useMemo(
    () => (isStudent && studentEmail ? getStudentOverallStats(studentEmail) : null),
    [isStudent, studentEmail, history]
  );

  const analytics = useMemo(
    () => (isStudent ? computeStudentAnalytics(history) : null),
    [isStudent, history]
  );

  const filteredHistory = useMemo(() => {
    const q = historyQuery.trim().toLowerCase();
    const list = history.filter((h) => {
      if (filter !== 'all' && h.type !== filter) return false;
      if (!q) return true;
      return (
        h.experimentTitle.toLowerCase().includes(q) ||
        (h.labTitle || '').toLowerCase().includes(q) ||
        (h.labCode || '').toLowerCase().includes(q)
      );
    });
    if (historySort === 'highest') return [...list].sort((a, b) => b.score - a.score);
    if (historySort === 'lowest') return [...list].sort((a, b) => a.score - b.score);
    return list;
  }, [history, filter, historyQuery, historySort]);

  const filteredBadges = useMemo(() => {
    if (!analytics) return [];
    return analytics.badges.filter((b) => {
      if (badgeFilter === 'unlocked' && !b.unlocked) return false;
      if (badgeFilter === 'locked' && b.unlocked) return false;
      if (badgeCategory !== 'All' && b.category !== badgeCategory) return false;
      return true;
    });
  }, [analytics, badgeFilter, badgeCategory]);

  // ── Defense-in-depth gate: strictly student accounts only ──
  if (!isStudent || !stats || !analytics) {
    return (
      <div
        className="animate-fade-in"
        style={{
          maxWidth: 540,
          margin: '48px auto',
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 18,
          padding: 32,
          textAlign: 'center',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <div style={{ fontSize: '2.4rem', marginBottom: 10 }}>🎓</div>
        <h2 style={{ margin: '0 0 8px', fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          Student Account Required
        </h2>
        <p style={{ margin: '0 0 20px', fontSize: '0.86rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>
          The Chemistry Skill Tree, Mastery Badges, and Personalized Analytics Dashboard are exclusively available on signed-in student accounts.
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap' }}>
          {!user && onNavigateToAuth && (
            <button
              onClick={onNavigateToAuth}
              style={{
                all: 'unset',
                cursor: 'pointer',
                padding: '9px 18px',
                borderRadius: 10,
                background: '#2563eb',
                color: '#ffffff',
                fontSize: '0.82rem',
                fontWeight: 700,
              }}
            >
              Sign In as Student
            </button>
          )}
          <button
            onClick={onBackToHome}
            style={{
              all: 'unset',
              cursor: 'pointer',
              padding: '9px 18px',
              borderRadius: 10,
              background: 'var(--bg-secondary)',
              border: '1px solid var(--border)',
              color: 'var(--text-primary)',
              fontSize: '0.82rem',
              fontWeight: 700,
            }}
          >
            Browse Experiments →
          </button>
        </div>
      </div>
    );
  }

  const { levelInfo, competencies, strongestPillar, focusPillar, skillBranches, badges, insights, mistakeThemes } =
    analytics;
  const unlockedBadgeCount = badges.filter((b) => b.unlocked).length;
  const visibleBranches: SkillBranch[] =
    selectedBranchId === 'all' ? skillBranches : skillBranches.filter((b) => b.id === selectedBranchId);

  return (
    <div className="animate-fade-in" style={{ padding: '4px 0 48px' }}>
      {/* Top Navigation */}
      <div style={{ marginBottom: 18 }}>
        <button
          onClick={onBackToHome}
          style={{
            all: 'unset',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            fontSize: '0.8125rem',
            color: '#2563eb',
            fontWeight: 600,
            marginBottom: 8,
          }}
        >
          ← {t('common.backToDashboard', undefined, 'Back to Dashboard')}
        </button>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2
              style={{
                fontSize: '1.6rem',
                fontWeight: 800,
                fontFamily: 'var(--font-heading)',
                color: 'var(--text-primary)',
                margin: 0,
              }}
            >
              {t('views.progress.title', 'Student Skill Tree, Badges & Progressive Insights')}
            </h2>
            <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
              {t(
                'views.progress.subtitle',
                'Track mastery across curriculum branches, discover your strongest chemistry skills, and review complete lab history.'
              )}
            </p>
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 9999,
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              fontSize: '0.78rem',
              fontWeight: 600,
              color: 'var(--text-secondary)',
            }}
          >
            <span>{user.avatar || '🎓'}</span>
            <span>{user.name}</span>
            <span style={{ color: 'var(--text-muted)' }}>•</span>
            <span style={{ color: '#0284c7', fontWeight: 700 }}>Level {levelInfo.level} Student</span>
          </div>
        </div>
      </div>

      {/* Hero XP & Mastery Progression Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.12), rgba(16, 185, 129, 0.1))',
          border: '1px solid rgba(37, 99, 235, 0.28)',
          borderRadius: 16,
          padding: isCompact ? '18px' : '22px 26px',
          marginBottom: 20,
          display: 'grid',
          gridTemplateColumns: isCompact ? '1fr' : '1.5fr 1fr',
          gap: 20,
          alignItems: 'center',
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 8 }}>
            <span
              style={{
                padding: '4px 11px',
                borderRadius: 999,
                background: '#2563eb',
                color: '#ffffff',
                fontSize: '0.74rem',
                fontWeight: 800,
              }}
            >
              LV. {levelInfo.level} • {levelInfo.title}
            </span>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
              {levelInfo.totalXp} XP Total
            </span>
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              • ★ {levelInfo.masteredExperimentsCount} Mastered • 🥽 {levelInfo.cleanRunCount} Clean Runs • 📅{' '}
              {levelInfo.activeDaysCount} Active Day{levelInfo.activeDaysCount === 1 ? '' : 's'}
            </span>
          </div>

          <div
            style={{
              height: 10,
              borderRadius: 999,
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              overflow: 'hidden',
              marginBottom: 6,
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${levelInfo.progressPct}%`,
                background: 'linear-gradient(90deg, #2563eb, #10b981)',
                borderRadius: 999,
                transition: 'width 0.35s ease',
              }}
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)' }}>
            <span>Level Progress: {levelInfo.progressPct}%</span>
            <span>
              {levelInfo.nextLevelXp - levelInfo.totalXp > 0
                ? `${levelInfo.nextLevelXp - levelInfo.totalXp} XP to Level ${levelInfo.level + 1}`
                : 'Maximum Rank Reached'}
            </span>
          </div>
        </div>

        {analytics.recommendedNext && (
          <div
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border)',
              borderRadius: 12,
              padding: '14px 16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.66rem', fontWeight: 800, color: '#0284c7', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Recommended Next Step
              </div>
              <div style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: 2 }}>
                {analytics.recommendedNext.title}
              </div>
              <div style={{ fontSize: '0.71rem', color: 'var(--text-muted)', marginTop: 2 }}>
                {analytics.recommendedNext.reason}
              </div>
            </div>
            <button
              onClick={() => onLaunchExperiment(analytics.recommendedNext!.experimentId)}
              style={{
                all: 'unset',
                cursor: 'pointer',
                padding: '8px 14px',
                borderRadius: 9,
                background: 'linear-gradient(135deg, #2563eb, #0ea5e9)',
                color: '#ffffff',
                fontSize: '0.76rem',
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              Launch →
            </button>
          </div>
        )}
      </div>

      {/* Sub-Navigation Tabs */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 22, flexWrap: 'wrap' }}>
        {[
          { id: 'overview', icon: '📊', label: 'Overview & Insights' },
          { id: 'skill-tree', icon: '🌳', label: `Chemistry Skill Tree (${stats.distinctExperimentsCount}/${analytics.totalCatalogCount})` },
          { id: 'badges', icon: '🏅', label: `Badges & Milestones (${unlockedBadgeCount}/${badges.length})` },
          { id: 'history', icon: '📜', label: `Full History (${history.length})` },
        ].map((tabItem) => {
          const active = activeSubTab === tabItem.id;
          return (
            <button
              key={tabItem.id}
              onClick={() => setActiveSubTab(tabItem.id as ProgressTab)}
              style={{
                all: 'unset',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 7,
                padding: '8px 16px',
                borderRadius: 10,
                fontSize: '0.82rem',
                fontWeight: active ? 800 : 600,
                background: active ? '#2563eb' : 'var(--bg-card)',
                border: active ? '1px solid #2563eb' : '1px solid var(--border)',
                color: active ? '#ffffff' : 'var(--text-secondary)',
                boxShadow: active ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.15s ease',
              }}
            >
              <span>{tabItem.icon}</span>
              <span>{tabItem.label}</span>
            </button>
          );
        })}
      </div>

      {/* ══════════════════════════════════════════════════════════════
          TAB 1: OVERVIEW & PROGRESSIVE INSIGHTS
          ══════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* 4 Aggregate KPIs */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isCompact ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)',
              gap: 14,
            }}
          >
            {[
              {
                label: t('progress.totalSessions', 'Total Sessions Run'),
                value: stats.totalCompleted,
                sub: `${stats.privateLabCount} Assessments • ${stats.practiceCount} Practice`,
                color: '#2563eb',
              },
              {
                label: t('progress.avgScore', 'Average Mastery'),
                value: `${stats.avgScore}%`,
                sub:
                  analytics.trendDelta !== 0
                    ? `${analytics.trendDelta > 0 ? '+' : ''}${analytics.trendDelta}% recent progression`
                    : stats.avgScore >= 80
                      ? t('progress.classHonors', 'Class Honors Tier')
                      : t('progress.activeProgress', 'Active Progress'),
                color: getScoreColor(stats.avgScore),
              },
              {
                label: t('progress.distinctPracticals', 'Curriculum Coverage'),
                value: `${stats.distinctExperimentsCount} / ${analytics.totalCatalogCount}`,
                sub: `${Math.round((stats.distinctExperimentsCount / Math.max(1, analytics.totalCatalogCount)) * 100)}% of platform syllabus explored`,
                color: '#10b981',
              },
              {
                label: 'What You Are Best In',
                value: stats.totalCompleted > 0 ? strongestPillar.shortLabel : '—',
                sub: stats.totalCompleted > 0 ? `${strongestPillar.score}% competency score` : 'Run a practical to unlock',
                color: strongestPillar.color,
              },
            ].map((m, i) => (
              <div
                key={i}
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '16px 18px',
                  boxShadow: 'var(--shadow-xs)',
                }}
              >
                <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  {m.label}
                </div>
                <div style={{ fontSize: '1.48rem', fontWeight: 800, color: m.color, margin: '6px 0 3px' }}>{m.value}</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{m.sub}</div>
              </div>
            ))}
          </div>

          {/* Radar Profile + Trend Chart */}
          <div style={{ display: 'grid', gridTemplateColumns: isCompact ? '1fr' : '1.05fr 1.35fr', gap: 20 }}>
            {/* Competency Radar Card */}
            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: '20px 22px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    Skill Strength Profile
                  </h3>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    Where you excel across core lab abilities
                  </div>
                </div>
                {history.length > 0 && (
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '3px 9px',
                      borderRadius: 999,
                      background: 'rgba(16, 185, 129, 0.14)',
                      color: '#10b981',
                    }}
                  >
                    Best: {strongestPillar.shortLabel}
                  </span>
                )}
              </div>

              <CompetencyRadarChart pillars={competencies} />

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 10 }}>
                {competencies.map((p) => {
                  const isBest = history.length > 0 && p.key === strongestPillar.key;
                  const isFocus = history.length > 0 && p.key === focusPillar.key && p.key !== strongestPillar.key;
                  return (
                    <div key={p.key}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', marginBottom: 3 }}>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                          {p.label}{' '}
                          {isBest && <span style={{ color: '#10b981', fontSize: '0.68rem' }}>• Top Strength</span>}
                          {isFocus && <span style={{ color: '#f59e0b', fontSize: '0.68rem' }}>• Growth Focus</span>}
                        </span>
                        <span style={{ fontWeight: 800, color: p.color }}>{p.score}%</span>
                      </div>
                      <div style={{ height: 7, borderRadius: 999, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${p.score}%`, background: p.color, borderRadius: 999 }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Score Trajectory + Coaching Insights */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '20px 22px',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      Progressive Score Trajectory
                    </h3>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      Chronological trend across practice & classroom assessments
                    </div>
                  </div>
                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)' }}>
                    {stats.totalTimeMinutes} mins total lab time
                  </span>
                </div>
                <ScoreTrendChart points={analytics.trendPoints} />
              </div>

              {/* Personalized Insights */}
              <div
                style={{
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: 14,
                  padding: '18px 22px',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <h3 style={{ margin: '0 0 12px', fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Personalized Insights & Coaching
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: isCompact ? '1fr' : 'repeat(2, 1fr)', gap: 10 }}>
                  {insights.map((ins) => (
                    <div
                      key={ins.id}
                      style={{
                        padding: '12px 14px',
                        borderRadius: 11,
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                        gap: 6,
                      }}
                    >
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          <span>{ins.icon}</span>
                          <span>{ins.title}</span>
                        </div>
                        <p style={{ margin: '5px 0 0', fontSize: '0.73rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                          {ins.detail}
                        </p>
                      </div>
                      {ins.actionExperimentId && (
                        <button
                          onClick={() => onLaunchExperiment(ins.actionExperimentId!)}
                          style={{
                            all: 'unset',
                            cursor: 'pointer',
                            alignSelf: 'flex-start',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            color: '#2563eb',
                            marginTop: 2,
                          }}
                        >
                          {ins.actionLabel || 'Launch →'}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Mistake Pattern Breakdown + Branch Quick Summary */}
          <div style={{ display: 'grid', gridTemplateColumns: isCompact ? '1fr' : '1fr 1fr', gap: 20 }}>
            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: '20px 22px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <h3 style={{ margin: '0 0 12px', fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                Recurring Mistake Patterns
              </h3>
              {mistakeThemes.length === 0 ? (
                <div style={{ padding: '18px 0', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  No technique or calculation mistakes flagged yet—great precision!
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {mistakeThemes.slice(0, 4).map((mt) => (
                    <div
                      key={mt.theme}
                      style={{
                        padding: '10px 12px',
                        borderRadius: 10,
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>{mt.theme}</span>
                        <span
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            padding: '2px 8px',
                            borderRadius: 999,
                            background: 'rgba(239, 68, 68, 0.14)',
                            color: '#ef4444',
                          }}
                        >
                          {mt.count}x logged
                        </span>
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>{mt.advice}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 14,
                padding: '20px 22px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ margin: 0, fontSize: '1.02rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  Mastery by Chemistry Branch
                </h3>
                <button
                  onClick={() => setActiveSubTab('skill-tree')}
                  style={{ all: 'unset', cursor: 'pointer', fontSize: '0.74rem', fontWeight: 700, color: '#2563eb' }}
                >
                  Open Skill Tree →
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
                {skillBranches.map((br) => (
                  <div key={br.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                        {br.icon} {br.title}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontWeight: 700 }}>
                        {br.completedCount}/{br.totalCount} done
                        {br.avgScore > 0 ? ` • ${br.avgScore}% avg` : ''}
                      </span>
                    </div>
                    <div style={{ height: 8, borderRadius: 999, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${br.completionPct}%`, background: br.accentColor, borderRadius: 999 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TAB 2: CHEMISTRY SKILL TREE
          ══════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'skill-tree' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Branch selector pills */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
            <button
              onClick={() => setSelectedBranchId('all')}
              style={{
                all: 'unset',
                cursor: 'pointer',
                padding: '6px 13px',
                borderRadius: 999,
                fontSize: '0.76rem',
                fontWeight: selectedBranchId === 'all' ? 700 : 500,
                background: selectedBranchId === 'all' ? 'rgba(37, 99, 235, 0.14)' : 'var(--bg-card)',
                border: selectedBranchId === 'all' ? '1px solid #2563eb' : '1px solid var(--border)',
                color: selectedBranchId === 'all' ? '#2563eb' : 'var(--text-secondary)',
              }}
            >
              All Branches ({skillBranches.length})
            </button>
            {skillBranches.map((br) => {
              const sel = selectedBranchId === br.id;
              return (
                <button
                  key={br.id}
                  onClick={() => setSelectedBranchId(br.id)}
                  style={{
                    all: 'unset',
                    cursor: 'pointer',
                    padding: '6px 13px',
                    borderRadius: 999,
                    fontSize: '0.76rem',
                    fontWeight: sel ? 700 : 500,
                    background: sel ? 'rgba(37, 99, 235, 0.14)' : 'var(--bg-card)',
                    border: sel ? '1px solid #2563eb' : '1px solid var(--border)',
                    color: sel ? '#2563eb' : 'var(--text-secondary)',
                  }}
                >
                  {br.icon} {br.title} ({br.completedCount}/{br.totalCount})
                </button>
              );
            })}
          </div>

          {/* Selected Node Detail Card */}
          {selectedNode && (
            <div
              style={{
                background: 'var(--bg-card)',
                border: `1.5px solid ${NODE_STATUS_META[selectedNode.status].border}`,
                borderRadius: 14,
                padding: '18px 22px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 14,
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ flex: 1, minWidth: 260 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
                  <span
                    style={{
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      padding: '2px 8px',
                      borderRadius: 6,
                      background: NODE_STATUS_META[selectedNode.status].bg,
                      color: NODE_STATUS_META[selectedNode.status].color,
                    }}
                  >
                    {NODE_STATUS_META[selectedNode.status].badge} {NODE_STATUS_META[selectedNode.status].label}
                  </span>
                  <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                    {selectedNode.classLevel} • Tier {selectedNode.tier} • {selectedNode.difficulty}
                  </span>
                </div>
                <div style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {tDynamic(selectedNode.title)}
                </div>
                <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                  {selectedNode.attempts > 0
                    ? `Best Score: ${selectedNode.bestScore}% • Latest: ${selectedNode.latestScore}% • Attempts: ${selectedNode.attempts} • Avg Time: ${formatSeconds(selectedNode.avgTimeSeconds)}`
                    : selectedNode.prereqsMet
                      ? 'All prerequisites satisfied. Complete this practical to advance the branch!'
                      : 'Recommended prerequisite practicals earlier in this branch are untried, though you may launch anytime.'}
                </div>
                {selectedNode.lastMistakes.length > 0 && (
                  <div style={{ fontSize: '0.73rem', color: '#ef4444', marginTop: 5 }}>
                    Last flagged observation: {tDynamic(selectedNode.lastMistakes[0])}
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  onClick={() => onLaunchExperiment(selectedNode.experimentId)}
                  style={{
                    all: 'unset',
                    cursor: 'pointer',
                    padding: '9px 16px',
                    borderRadius: 9,
                    background: '#2563eb',
                    color: '#ffffff',
                    fontSize: '0.78rem',
                    fontWeight: 700,
                  }}
                >
                  {selectedNode.attempts > 0 ? 'Practice / Retake ↗' : 'Start Practical →'}
                </button>
                <button
                  onClick={() => setSelectedNode(null)}
                  style={{
                    all: 'unset',
                    cursor: 'pointer',
                    padding: '9px 12px',
                    borderRadius: 9,
                    background: 'var(--bg-secondary)',
                    border: '1px solid var(--border)',
                    fontSize: '0.76rem',
                    fontWeight: 600,
                    color: 'var(--text-muted)',
                  }}
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Branch Trees */}
          {visibleBranches.map((br) => (
            <div
              key={br.id}
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border)',
                borderRadius: 16,
                padding: '20px 22px',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '1.25rem' }}>{br.icon}</span>
                    <h3 style={{ margin: 0, fontSize: '1.06rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                      {br.title}
                    </h3>
                  </div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 2 }}>{br.subtitle}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: br.accentColor }}>
                    ★ {br.masteredCount} Mastered • {br.completedCount}/{br.totalCount} Completed
                  </span>
                </div>
              </div>

              {/* 3 Tiers Flow Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: isCompact ? '1fr' : 'repeat(3, 1fr)',
                  gap: 14,
                }}
              >
                {([1, 2, 3] as const).map((tierNum) => {
                  const tierNodes = br.nodes.filter((nd) => nd.tier === tierNum);
                  if (tierNodes.length === 0) return null;
                  const tierTitle =
                    tierNum === 1 ? 'Tier 1 • Foundations' : tierNum === 2 ? 'Tier 2 • Core Application' : 'Tier 3 • Mastery Capstone';
                  return (
                    <div
                      key={tierNum}
                      style={{
                        background: 'var(--bg-secondary)',
                        border: '1px solid var(--border)',
                        borderRadius: 12,
                        padding: '12px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {tierTitle}
                      </div>
                      {tierNodes.map((nd) => {
                        const meta = NODE_STATUS_META[nd.status];
                        const isSelected = selectedNode?.experimentId === nd.experimentId;
                        return (
                          <button
                            key={nd.experimentId}
                            onClick={() => setSelectedNode(nd)}
                            style={{
                              all: 'unset',
                              cursor: 'pointer',
                              display: 'block',
                              textAlign: 'left',
                              padding: '11px 12px',
                              borderRadius: 10,
                              background: 'var(--bg-card)',
                              border: `1.5px solid ${isSelected ? '#2563eb' : meta.border}`,
                              boxShadow: isSelected ? '0 0 0 3px rgba(37, 99, 235, 0.16)' : 'var(--shadow-xs)',
                              transition: 'all 0.15s ease',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                              <span
                                style={{
                                  fontSize: '0.66rem',
                                  fontWeight: 800,
                                  padding: '2px 7px',
                                  borderRadius: 999,
                                  background: meta.bg,
                                  color: meta.color,
                                }}
                              >
                                {meta.badge} {meta.label}
                              </span>
                              <span style={{ fontSize: '0.7rem', fontWeight: 800, color: nd.attempts > 0 ? meta.color : 'var(--text-muted)' }}>
                                {nd.attempts > 0 ? `${nd.bestScore}%` : nd.difficulty}
                              </span>
                            </div>
                            <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.35 }}>
                              {tDynamic(nd.title)}
                            </div>
                            <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 4 }}>
                              {nd.attempts > 0
                                ? `${nd.attempts} attempt${nd.attempts === 1 ? '' : 's'} • Avg ${formatSeconds(nd.avgTimeSeconds)}`
                                : nd.prereqIds.length > 0 && !nd.prereqsMet
                                  ? 'Builds on earlier Tier nodes'
                                  : 'Click to inspect & launch'}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TAB 3: BADGES & MILESTONES
          ══════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'badges' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `All (${badges.length})` },
                { id: 'unlocked', label: `Unlocked (${unlockedBadgeCount})` },
                { id: 'locked', label: `In Progress (${badges.length - unlockedBadgeCount})` },
              ].map((f) => {
                const active = badgeFilter === f.id;
                return (
                  <button
                    key={f.id}
                    onClick={() => setBadgeFilter(f.id as 'all' | 'unlocked' | 'locked')}
                    style={{
                      all: 'unset',
                      cursor: 'pointer',
                      padding: '6px 13px',
                      borderRadius: 999,
                      fontSize: '0.76rem',
                      fontWeight: active ? 700 : 500,
                      background: active ? 'rgba(37, 99, 235, 0.14)' : 'var(--bg-card)',
                      border: active ? '1px solid #2563eb' : '1px solid var(--border)',
                      color: active ? '#2563eb' : 'var(--text-secondary)',
                    }}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {(['All', 'Technique', 'Mastery', 'Coverage', 'Assessment'] as const).map((cat) => {
                const active = badgeCategory === cat;
                return (
                  <button
                    key={cat}
                    onClick={() => setBadgeCategory(cat)}
                    style={{
                      all: 'unset',
                      cursor: 'pointer',
                      padding: '5px 11px',
                      borderRadius: 8,
                      fontSize: '0.72rem',
                      fontWeight: active ? 700 : 500,
                      background: active ? 'var(--bg-secondary)' : 'transparent',
                      border: active ? '1px solid var(--border)' : '1px solid transparent',
                      color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isCompact ? '1fr' : 'repeat(3, 1fr)',
              gap: 14,
            }}
          >
            {filteredBadges.map((b) => {
              const tierStyle = TIER_STYLES[b.tier];
              const pct = Math.min(100, Math.round((b.progress / Math.max(1, b.target)) * 100));
              return (
                <div
                  key={b.id}
                  style={{
                    background: 'var(--bg-card)',
                    border: b.unlocked ? `1.5px solid ${tierStyle.border}` : '1px dashed var(--border)',
                    borderRadius: 14,
                    padding: '18px',
                    opacity: b.unlocked ? 1 : 0.82,
                    boxShadow: b.unlocked ? 'var(--shadow-sm)' : 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 12,
                        background: b.unlocked ? tierStyle.bg : 'var(--bg-secondary)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.5rem',
                        flexShrink: 0,
                      }}
                    >
                      {b.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: '0.88rem', fontWeight: 800, color: 'var(--text-primary)' }}>{b.title}</span>
                        <span
                          style={{
                            fontSize: '0.64rem',
                            fontWeight: 800,
                            padding: '2px 7px',
                            borderRadius: 999,
                            background: tierStyle.bg,
                            color: tierStyle.text,
                          }}
                        >
                          {b.tier}
                        </span>
                      </div>
                      <p style={{ margin: '4px 0 0', fontSize: '0.74rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                        {b.description}
                      </p>
                    </div>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', marginBottom: 4 }}>
                      <span style={{ fontWeight: 700, color: b.unlocked ? '#10b981' : 'var(--text-muted)' }}>
                        {b.unlocked ? '✓ Unlocked' : b.hint}
                      </span>
                      <span style={{ fontWeight: 800, color: 'var(--text-primary)' }}>
                        {b.progress}/{b.target}
                      </span>
                    </div>
                    <div style={{ height: 6, borderRadius: 999, background: 'var(--bg-secondary)', overflow: 'hidden' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          background: b.unlocked ? '#10b981' : tierStyle.text,
                          borderRadius: 999,
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════════
          TAB 4: FULL LABORATORY HISTORY LOG
          ══════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'history' && (
        <div
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 14,
            padding: '20px 22px',
            boxShadow: 'var(--shadow-sm)',
          }}
        >
          {/* Controls bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[
                { id: 'all', label: `All (${history.length})` },
                { id: 'private_lab', label: `🏫 Private Labs (${stats.privateLabCount})` },
                { id: 'practice', label: `🧪 Practice (${stats.practiceCount})` },
              ].map((tb) => {
                const isSel = filter === tb.id;
                return (
                  <button
                    key={tb.id}
                    onClick={() => setFilter(tb.id as 'all' | 'private_lab' | 'practice')}
                    style={{
                      all: 'unset',
                      cursor: 'pointer',
                      padding: '6px 13px',
                      borderRadius: 999,
                      fontSize: '0.76rem',
                      fontWeight: isSel ? 700 : 500,
                      background: isSel ? 'rgba(2, 132, 199, 0.14)' : 'var(--bg-secondary)',
                      border: isSel ? '1px solid #0284c7' : '1px solid var(--border)',
                      color: isSel ? '#0284c7' : 'var(--text-secondary)',
                    }}
                  >
                    {tb.label}
                  </button>
                );
              })}
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <input
                type="search"
                value={historyQuery}
                onChange={(e) => setHistoryQuery(e.target.value)}
                placeholder="Search experiment or lab code…"
                aria-label="Search history"
                style={{
                  padding: '6px 11px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  fontSize: '0.76rem',
                  outline: 'none',
                  minWidth: 190,
                }}
              />
              <select
                value={historySort}
                onChange={(e) => setHistorySort(e.target.value as 'newest' | 'highest' | 'lowest')}
                aria-label="Sort history"
                style={{
                  padding: '6px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--border)',
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  fontSize: '0.76rem',
                }}
              >
                <option value="newest">Most Recent</option>
                <option value="highest">Highest Score</option>
                <option value="lowest">Needs Review First</option>
              </select>
            </div>
          </div>

          {filteredHistory.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: 'var(--text-muted)' }}>
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>🧪</div>
              <p style={{ margin: 0, fontSize: '0.88rem' }}>
                {t('progress.noRecords', 'No experiment records match your current filter.')}
              </p>
              <button
                onClick={onBackToHome}
                style={{
                  all: 'unset',
                  cursor: 'pointer',
                  marginTop: 12,
                  padding: '8px 16px',
                  borderRadius: 8,
                  background: '#0284c7',
                  color: '#ffffff',
                  fontSize: '0.8rem',
                  fontWeight: 700,
                }}
              >
                {t('progress.browseExperiments', 'Browse Experiments →')}
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {filteredHistory.map((item) => {
                const isExpanded = expandedId === item.id;
                const scoreColor = getScoreColor(item.score);
                const gradeText = getGradeLabel(item.score);

                return (
                  <div
                    key={item.id}
                    style={{
                      padding: '16px',
                      borderRadius: 12,
                      background: 'var(--bg-secondary)',
                      border: '1px solid var(--border)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 250 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                          {item.type === 'private_lab' ? (
                            <span
                              style={{
                                fontSize: '0.68rem',
                                fontWeight: 800,
                                padding: '2px 8px',
                                borderRadius: 6,
                                background: 'rgba(2, 132, 199, 0.15)',
                                color: '#0284c7',
                              }}
                            >
                              🏫 {t('progress.privateLab', 'Private Lab')}: {item.labCode || 'Exam'}
                            </span>
                          ) : (
                            <span
                              style={{
                                fontSize: '0.68rem',
                                fontWeight: 800,
                                padding: '2px 8px',
                                borderRadius: 6,
                                background: 'rgba(16, 185, 129, 0.15)',
                                color: '#10b981',
                              }}
                            >
                              🧪 {t('progress.practiceSession', 'Practice Session')}
                            </span>
                          )}
                          {item.labTitle && (
                            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>• {item.labTitle}</span>
                          )}
                        </div>

                        <div style={{ fontSize: '0.92rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                          {tDynamic(item.experimentTitle)}
                        </div>

                        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                          {new Date(item.completedAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}{' '}
                          • Time: <strong>{formatSeconds(item.timeSpentSeconds)}</strong> • Attempt #{item.attemptNumber}
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontSize: '1.25rem', fontWeight: 800, color: scoreColor }}>{item.score}%</div>
                          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: scoreColor }}>{gradeText}</div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <button
                            onClick={() => onLaunchExperiment(item.experimentId)}
                            style={{
                              all: 'unset',
                              cursor: 'pointer',
                              fontSize: '0.75rem',
                              color: '#ffffff',
                              fontWeight: 700,
                              padding: '5px 12px',
                              borderRadius: 6,
                              background: '#0284c7',
                              textAlign: 'center',
                            }}
                          >
                            {t('progress.retake', 'Retake ↗')}
                          </button>

                          <button
                            onClick={() => setExpandedId(isExpanded ? null : item.id)}
                            style={{
                              all: 'unset',
                              cursor: 'pointer',
                              fontSize: '0.7rem',
                              color: 'var(--text-muted)',
                              fontWeight: 600,
                              textAlign: 'center',
                              textDecoration: 'underline',
                            }}
                          >
                            {isExpanded ? 'Hide Details ▲' : 'Inspect Details ▼'}
                          </button>
                        </div>
                      </div>
                    </div>

                    {isExpanded && (
                      <div
                        style={{
                          marginTop: 14,
                          paddingTop: 12,
                          borderTop: '1px solid var(--border)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10,
                          fontSize: '0.78rem',
                        }}
                      >
                        {item.categoryScores && item.categoryScores.length > 0 && (
                          <div>
                            <span style={{ fontWeight: 800, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>
                              Rubric Breakdown:
                            </span>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              {item.categoryScores.map((cs, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    padding: '4px 10px',
                                    borderRadius: 8,
                                    background: 'var(--bg-card)',
                                    border: '1px solid var(--border)',
                                    fontSize: '0.72rem',
                                  }}
                                >
                                  {cs.name}:{' '}
                                  <strong style={{ color: '#0284c7' }}>
                                    {cs.points}/{cs.maxPoints}
                                  </strong>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        <div>
                          <span style={{ fontWeight: 800, color: 'var(--text-primary)', display: 'block', marginBottom: 4 }}>
                            {t('progress.safetyObservations', 'Logged Safety & Technique Observations:')}
                          </span>
                          {item.mistakes && item.mistakes.length > 0 ? (
                            <ul style={{ margin: '4px 0 0 18px', padding: 0, color: '#ef4444' }}>
                              {item.mistakes.map((m, idx) => (
                                <li key={idx} style={{ marginBottom: 3 }}>
                                  {tDynamic(m)}
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <span style={{ color: '#10b981', fontWeight: 600 }}>
                              {t('progress.cleanRun', '✅ Clean run! Zero procedural or calculation mistakes flagged by engine.')}
                            </span>
                          )}
                        </div>

                        {item.calculationAnswers && Object.keys(item.calculationAnswers).length > 0 && (
                          <div>
                            <span style={{ fontWeight: 800, color: 'var(--text-primary)', display: 'block', marginBottom: 4 }}>
                              {t('progress.calculationValues', 'Submitted Calculation Values:')}
                            </span>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              {Object.entries(item.calculationAnswers).map(([k, v]) => (
                                <span
                                  key={k}
                                  style={{
                                    padding: '2px 8px',
                                    borderRadius: 6,
                                    background: 'var(--bg-card)',
                                    border: '1px solid var(--border)',
                                    fontFamily: 'var(--font-mono)',
                                    fontSize: '0.74rem',
                                  }}
                                >
                                  {k}: <strong>{v}</strong>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
