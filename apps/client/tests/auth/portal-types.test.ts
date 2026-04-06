import { describe, it, expect, vi } from 'vitest';

vi.mock('@/i18n/routing', () => ({
  routing: {
    locales: ['en', 'de', 'fr'],
    defaultLocale: 'en',
  },
}));

import {
  isPersona,
  isSharedPortalSegment,
  getPersonaFromPathname,
  isPortalPathname,
  isSharedPortalPathname,
  isPortalRootPathname,
  isUnknownPortalPersonaPathname,
  getPortalContextLabel,
  PERSONAS,
  SHARED_PORTAL_SEGMENTS,
} from '@/types/portal';

describe('isPersona', () => {
  it.each(PERSONAS)('returns true for "%s"', (p) => {
    expect(isPersona(p)).toBe(true);
  });

  it('returns false for unknown strings', () => {
    expect(isPersona('admin')).toBe(false);
    expect(isPersona('')).toBe(false);
    expect(isPersona('settings')).toBe(false);
  });
});

describe('isSharedPortalSegment', () => {
  it.each([...SHARED_PORTAL_SEGMENTS])('returns true for "%s"', (s) => {
    expect(isSharedPortalSegment(s)).toBe(true);
  });

  it('returns false for persona segments', () => {
    expect(isSharedPortalSegment('patient')).toBe(false);
    expect(isSharedPortalSegment('doctor')).toBe(false);
  });
});

describe('getPersonaFromPathname', () => {
  it('extracts persona from /en/portal/patient', () => {
    expect(getPersonaFromPathname('/en/portal/patient')).toBe('patient');
  });

  it('extracts persona from nested paths like /en/portal/doctor/schedule', () => {
    expect(getPersonaFromPathname('/en/portal/doctor/schedule')).toBe('doctor');
  });

  it('returns null for shared paths', () => {
    expect(getPersonaFromPathname('/en/portal/settings')).toBeNull();
  });

  it('returns null for portal root', () => {
    expect(getPersonaFromPathname('/en/portal')).toBeNull();
  });

  it('returns null for non-portal paths', () => {
    expect(getPersonaFromPathname('/en/about')).toBeNull();
  });

  it('handles locales correctly', () => {
    expect(getPersonaFromPathname('/de/portal/pharmacy')).toBe('pharmacy');
    expect(getPersonaFromPathname('/fr/portal/diagnostic')).toBe('diagnostic');
  });
});

describe('isPortalPathname', () => {
  it('returns true for any portal path', () => {
    expect(isPortalPathname('/en/portal')).toBe(true);
    expect(isPortalPathname('/en/portal/patient')).toBe(true);
    expect(isPortalPathname('/en/portal/settings')).toBe(true);
  });

  it('returns false for non-portal paths', () => {
    expect(isPortalPathname('/en/about')).toBe(false);
    expect(isPortalPathname('/en/')).toBe(false);
  });
});

describe('isSharedPortalPathname', () => {
  it('returns true for shared segments', () => {
    expect(isSharedPortalPathname('/en/portal/settings')).toBe(true);
    expect(isSharedPortalPathname('/en/portal/help')).toBe(true);
    expect(isSharedPortalPathname('/en/portal/profile')).toBe(true);
  });

  it('returns false for persona segments', () => {
    expect(isSharedPortalPathname('/en/portal/patient')).toBe(false);
  });
});

describe('isPortalRootPathname', () => {
  it('returns true for portal root only', () => {
    expect(isPortalRootPathname('/en/portal')).toBe(true);
  });

  it('returns false when there is a child segment', () => {
    expect(isPortalRootPathname('/en/portal/patient')).toBe(false);
    expect(isPortalRootPathname('/en/portal/settings')).toBe(false);
  });
});

describe('isUnknownPortalPersonaPathname', () => {
  it('returns true for unknown segments', () => {
    expect(isUnknownPortalPersonaPathname('/en/portal/typo')).toBe(true);
    expect(isUnknownPortalPersonaPathname('/en/portal/admin')).toBe(true);
  });

  it('returns false for known segments', () => {
    expect(isUnknownPortalPersonaPathname('/en/portal/patient')).toBe(false);
    expect(isUnknownPortalPersonaPathname('/en/portal/settings')).toBe(false);
  });
});

describe('getPortalContextLabel', () => {
  it('returns persona label for persona paths', () => {
    expect(getPortalContextLabel('/en/portal/patient')).toBe('Patient');
    expect(getPortalContextLabel('/en/portal/doctor')).toBe('Doctor');
    expect(getPortalContextLabel('/en/portal/hospital')).toBe('Hospital');
    expect(getPortalContextLabel('/en/portal/pharmacy')).toBe('Pharmacy');
    expect(getPortalContextLabel('/en/portal/diagnostic')).toBe('Diagnostic');
  });

  it('returns "Portal" for non-persona paths', () => {
    expect(getPortalContextLabel('/en/portal/settings')).toBe('Portal');
    expect(getPortalContextLabel('/en/portal')).toBe('Portal');
  });
});
