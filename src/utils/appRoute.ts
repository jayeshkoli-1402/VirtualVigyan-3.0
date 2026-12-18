import type { NavItem } from '../components/layout/AppSidebar';
import { getExperimentById } from '../experiments';

export type AppRouteState = {
  showLanding: boolean;
  activeExperiment: string;
  activeTab: NavItem;
  isValid: boolean;
};

const DASHBOARD_TABS: Record<string, NavItem> = {
  '/experiments': 'experiments',
  '/classes': 'classes',
  '/theory-notes': 'theory-notes',
  '/theory': 'theory-notes',
  '/progress': 'progress',
};

export function normalizeExperimentId(id: string): string {
  if (id === 'conservation') return 'conservation-of-mass';
  return id;
}

export function isKnownExperimentId(id: string): boolean {
  if (!id) return false;
  if (
    id === 'titration' ||
    id === 'conservation' ||
    id === 'conservation-of-mass' ||
    id === 'conservation-vr' ||
    id === 'sandbox-vr'
  ) {
    return true;
  }
  return Boolean(getExperimentById(id));
}

/**
 * Resolve browser URL (pathname + search) into the active App screen state.
 * Preserves query parameters and hashes by treating URL pathname as source of truth.
 */
export function parseAppRoute(
  pathname: string,
  search = '',
  isDevMode = false,
): AppRouteState {
  const params = new URLSearchParams(search);
  if (isDevMode && params.has('sandbox')) {
    return { showLanding: false, activeExperiment: 'sandbox-vr', activeTab: 'experiments', isValid: true };
  }
  if (isDevMode && params.has('vr')) {
    return { showLanding: false, activeExperiment: 'conservation-vr', activeTab: 'experiments', isValid: true };
  }

  const normalized = (pathname || '/').replace(/\/+$/, '') || '/';

  if (normalized === '/' || normalized === '/home' || normalized === '/landing') {
    return { showLanding: true, activeExperiment: 'select', activeTab: 'experiments', isValid: true };
  }

  if (normalized in DASHBOARD_TABS) {
    return {
      showLanding: false,
      activeExperiment: 'select',
      activeTab: DASHBOARD_TABS[normalized],
      isValid: true,
    };
  }

  if (normalized === '/auth' || normalized === '/login' || normalized === '/register') {
    return { showLanding: false, activeExperiment: 'auth', activeTab: 'experiments', isValid: true };
  }

  if (normalized === '/teacher') {
    return { showLanding: false, activeExperiment: 'teacher', activeTab: 'teacher', isValid: true };
  }

  if (normalized === '/admin') {
    return { showLanding: false, activeExperiment: 'admin', activeTab: 'admin', isValid: true };
  }

  if (normalized === '/conservation-vr') {
    return { showLanding: false, activeExperiment: 'conservation-vr', activeTab: 'experiments', isValid: true };
  }

  if (normalized === '/sandbox-vr' || normalized === '/sandbox') {
    return { showLanding: false, activeExperiment: 'sandbox-vr', activeTab: 'experiments', isValid: true };
  }

  // Nested experiment routes: /experiment/<slug>, /experiments/<slug>, or /lab/<slug>
  const nestedMatch = normalized.match(/^\/(?:experiment|experiments|lab)\/([^/]+)$/);
  if (nestedMatch) {
    let slug = nestedMatch[1];
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // Keep raw segment if malformed percent encoding
    }
    if (isKnownExperimentId(slug)) {
      return {
        showLanding: false,
        activeExperiment: normalizeExperimentId(slug),
        activeTab: 'experiments',
        isValid: true,
      };
    }
    return { showLanding: true, activeExperiment: 'select', activeTab: 'experiments', isValid: false };
  }

  // Convenience single-segment experiment slug routes: /<slug>
  if (!normalized.slice(1).includes('/')) {
    let slug = normalized.slice(1);
    try {
      slug = decodeURIComponent(slug);
    } catch {
      // Keep raw segment if malformed percent encoding
    }
    if (isKnownExperimentId(slug)) {
      return {
        showLanding: false,
        activeExperiment: normalizeExperimentId(slug),
        activeTab: 'experiments',
        isValid: true,
      };
    }
  }

  // Unknown routes fall back safely to the platform landing screen
  return { showLanding: true, activeExperiment: 'select', activeTab: 'experiments', isValid: false };
}

export function buildPathForRoute(
  showLanding: boolean,
  activeExperiment: string,
  activeTab: NavItem,
): string {
  if (showLanding) return '/';
  if (activeExperiment === 'auth') return '/auth';
  if (activeExperiment === 'teacher') return '/teacher';
  if (activeExperiment === 'admin') return '/admin';
  if (activeExperiment === 'conservation-vr') return '/conservation-vr';
  if (activeExperiment === 'sandbox-vr') return '/sandbox-vr';
  if (activeExperiment === 'select') {
    if (activeTab === 'classes') return '/classes';
    if (activeTab === 'theory-notes') return '/theory-notes';
    if (activeTab === 'progress') return '/progress';
    return '/experiments';
  }
  const canonicalId = normalizeExperimentId(activeExperiment);
  return `/experiment/${encodeURIComponent(canonicalId)}`;
}
