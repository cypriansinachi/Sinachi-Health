'use client';

import { usePathname } from 'next/navigation';
import {
  getPersonaFromPathname,
  getPortalContextLabel,
  isPortalRootPathname,
  isSharedPortalPathname,
  isUnknownPortalPersonaPathname,
  type Persona,
} from '@/types/portal';
import { getAllowedPersonas } from '@/lib/allowed-personas';
import { NAV_BY_PERSONA, commonPortalGroups, type SidebarGroupConfig } from './sidebar-config';

export interface PortalNavigationResult {
  contextLabel: string;
  navGroups: SidebarGroupConfig[];
  activePersona: Persona | null;
  allowedPersonas: Persona[];
}

export function usePortalNavigation(): PortalNavigationResult {
  const pathname = usePathname();
  const persona = getPersonaFromPathname(pathname);
  const contextLabel = getPortalContextLabel(pathname);
  const allowed = getAllowedPersonas();

  if (persona && allowed.includes(persona)) {
    return {
      contextLabel,
      navGroups: [...NAV_BY_PERSONA[persona], ...commonPortalGroups],
      activePersona: persona,
      allowedPersonas: allowed,
    };
  }

  if (persona && !allowed.includes(persona)) {
    return {
      contextLabel: 'Portal',
      navGroups: commonPortalGroups,
      activePersona: null,
      allowedPersonas: allowed,
    };
  }

  if (isSharedPortalPathname(pathname)) {
    return {
      contextLabel,
      navGroups: commonPortalGroups,
      activePersona: null,
      allowedPersonas: allowed,
    };
  }

  if (isUnknownPortalPersonaPathname(pathname)) {
    return {
      contextLabel: 'Portal',
      navGroups: commonPortalGroups,
      activePersona: null,
      allowedPersonas: allowed,
    };
  }

  if (isPortalRootPathname(pathname)) {
    const defaultPersona = allowed[0] ?? 'patient';
    return {
      contextLabel: 'Portal',
      navGroups: [...NAV_BY_PERSONA[defaultPersona], ...commonPortalGroups],
      activePersona: defaultPersona,
      allowedPersonas: allowed,
    };
  }

  return {
    contextLabel,
    navGroups: commonPortalGroups,
    activePersona: null,
    allowedPersonas: allowed,
  };
}
