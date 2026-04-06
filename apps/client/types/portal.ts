import { routing } from '../i18n/routing';

export type Persona = 'patient' | 'doctor' | 'hospital' | 'pharmacy' | 'diagnostic';

export const PERSONAS: readonly Persona[] = [
  'patient',
  'doctor',
  'hospital',
  'pharmacy',
  'diagnostic',
] as const;

export function isPersona(value: string): value is Persona {
  return (PERSONAS as readonly string[]).includes(value);
}

export interface PersonaMeta {
  label: string;
  defaultPath: string;
}

/**
 * A profile is a concrete identity tied to a user's account for a specific persona.
 * One account can have at most one profile per persona type.
 *
 * Unlike bare `Persona` strings, profiles carry rich display info:
 * name, avatar, and a type label — just like the login profile picker.
 */
export interface Profile {
  id: string;
  persona: Persona;
  /** Display name of this profile (e.g. "Dr. Ashley Curtin", "Sinachi Clinic") */
  displayName: string;
  /** Type label shown under the name (e.g. "Doctor", "Hospital") */
  typeLabel: string;
  /** Avatar URL or null for initials fallback */
  avatarUrl: string | null;
  /** Two-letter initials for avatar fallback */
  initials: string;
  /** Whether this is the primary/main profile */
  isPrimary?: boolean;
}

export const PERSONA_CONFIG: Record<Persona, PersonaMeta> = {
  patient: { label: 'Patient', defaultPath: '/portal/patient' },
  doctor: { label: 'Doctor', defaultPath: '/portal/doctor' },
  hospital: { label: 'Hospital', defaultPath: '/portal/hospital' },
  pharmacy: { label: 'Pharmacy', defaultPath: '/portal/pharmacy' },
  diagnostic: { label: 'Diagnostic', defaultPath: '/portal/diagnostic' },
};

/** Shared routes under `/portal/*` (no persona segment). */
export const SHARED_PORTAL_SEGMENTS = ['settings', 'help', 'profile'] as const;
export type SharedPortalSegment = (typeof SHARED_PORTAL_SEGMENTS)[number];

export function isSharedPortalSegment(segment: string): segment is SharedPortalSegment {
  return (SHARED_PORTAL_SEGMENTS as readonly string[]).includes(segment);
}

function pathnameSegments(pathname: string): string[] {
  return pathname.split('/').filter(Boolean);
}

function stripLocalePrefix(segments: string[]): string[] {
  const locales = routing.locales as readonly string[];
  if (segments[0] && locales.includes(segments[0])) {
    return segments.slice(1);
  }
  return segments;
}

/**
 * Returns the active workspace persona from a pathname like `/en/portal/patient` or `/en/portal/patient/wallet`.
 */
export function getPersonaFromPathname(pathname: string): Persona | null {
  const rest = stripLocalePrefix(pathnameSegments(pathname));
  if (rest[0] !== 'portal' || !rest[1]) return null;
  if (isPersona(rest[1])) return rest[1];
  return null;
}

export function isPortalPathname(pathname: string): boolean {
  const rest = stripLocalePrefix(pathnameSegments(pathname));
  return rest[0] === 'portal';
}

export function isSharedPortalPathname(pathname: string): boolean {
  const rest = stripLocalePrefix(pathnameSegments(pathname));
  if (rest[0] !== 'portal' || !rest[1]) return false;
  return isSharedPortalSegment(rest[1]);
}

/** `/[locale]/portal` (redirect target before navigation completes). */
export function isPortalRootPathname(pathname: string): boolean {
  const rest = stripLocalePrefix(pathnameSegments(pathname));
  return rest[0] === 'portal' && !rest[1];
}

/** e.g. `/portal/typo` — not a persona or shared segment. */
export function isUnknownPortalPersonaPathname(pathname: string): boolean {
  const rest = stripLocalePrefix(pathnameSegments(pathname));
  if (rest[0] !== 'portal' || !rest[1]) return false;
  return !isPersona(rest[1]) && !isSharedPortalSegment(rest[1]);
}

/** Sidebar / shell context label. */
export function getPortalContextLabel(pathname: string): string {
  const persona = getPersonaFromPathname(pathname);
  if (persona) return PERSONA_CONFIG[persona].label;
  return 'Portal';
}
