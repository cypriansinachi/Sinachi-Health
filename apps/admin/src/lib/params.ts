import { useCallback } from 'react';
import { useLocation, useNavigate as useRouterNavigate } from 'react-router';
import { parseAsString, useQueryState } from 'nuqs';

export const SECTION_IDS = [
  'overview',
  'verifications',
  'providers',
  'patients',
  'transactions',
  'system',
  'settings',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

/** Every page is a real path. Only search text and filters live in the query string. */
export const SECTION_PATHS: Record<SectionId, string> = {
  overview: '/',
  verifications: '/verifications',
  providers: '/providers',
  patients: '/patients',
  transactions: '/transactions',
  system: '/system',
  settings: '/settings',
};

export type DetailSection = 'verifications' | 'providers';

export function sectionFromPath(pathname: string): SectionId {
  const first = pathname.split('/').filter(Boolean)[0] ?? '';
  return (SECTION_IDS as readonly string[]).includes(first) ? (first as SectionId) : 'overview';
}

export function useSection(): SectionId {
  return sectionFromPath(useLocation().pathname);
}

const queryParser = parseAsString.withDefault('').withOptions({ history: 'replace' });

/** The search box of the current section (`?q=`), replacing history as you type. */
export function useSectionQuery() {
  return useQueryState('q', queryParser);
}

/** Go to a section, optionally straight into a detail view or with a search filled in. */
export function useNavigate() {
  const navigate = useRouterNavigate();
  return useCallback(
    (section: SectionId, extra: { q?: string; provider?: string; application?: string } = {}) => {
      let pathname = SECTION_PATHS[section];
      if (section === 'verifications' && extra.application) pathname += `/${encodeURIComponent(extra.application)}`;
      if (section === 'providers' && extra.provider) pathname += `/${encodeURIComponent(extra.provider)}`;
      navigate({ pathname, search: extra.q ? `?q=${encodeURIComponent(extra.q)}` : '' });
    },
    [navigate],
  );
}

interface DetailState {
  fromList?: boolean;
}

/** Open a detail dialog over its list, keeping the list's search and filters. */
export function useOpenDetail() {
  const navigate = useRouterNavigate();
  const { search } = useLocation();
  return useCallback(
    (section: DetailSection, id: string) =>
      navigate(
        { pathname: `${SECTION_PATHS[section]}/${encodeURIComponent(id)}`, search },
        { state: { fromList: true } satisfies DetailState },
      ),
    [navigate, search],
  );
}

/**
 * Close a detail dialog. Opened from its list, this steps back so history stays clean;
 * opened from a shared link, it replaces the entry with the list.
 */
export function useCloseDetail() {
  const navigate = useRouterNavigate();
  const location = useLocation();
  return useCallback(
    (section: DetailSection) => {
      if ((location.state as DetailState | null)?.fromList) navigate(-1);
      else navigate({ pathname: SECTION_PATHS[section], search: location.search }, { replace: true });
    },
    [navigate, location],
  );
}
