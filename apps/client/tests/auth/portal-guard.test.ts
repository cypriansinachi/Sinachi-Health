import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/i18n/routing', () => ({
  routing: {
    locales: ['en', 'de', 'fr'],
    defaultLocale: 'en',
  },
}));

import { portalGuard } from '@/lib/auth/portal-guard';
import type { NextRequest } from 'next/server';

function makeRequest(pathname: string, cookies: Record<string, string> = {}): NextRequest {
  const url = new URL(pathname, 'http://localhost:3000');
  return {
    nextUrl: url,
    url: url.toString(),
    cookies: {
      get(name: string) {
        return cookies[name] ? { value: cookies[name] } : undefined;
      },
    },
  } as unknown as NextRequest;
}

describe('portalGuard', () => {
  beforeEach(() => {
    vi.stubEnv('NODE_ENV', 'development');
    vi.stubEnv('NEXT_PUBLIC_DEV_PERSONAS', '');
  });

  it('returns null for non-portal paths', () => {
    const req = makeRequest('/en/about');
    expect(portalGuard(req, 'en')).toBeNull();
  });

  it('returns null for portal root (redirect handled elsewhere)', () => {
    const req = makeRequest('/en/portal');
    expect(portalGuard(req, 'en')).toBeNull();
  });

  it('returns null for allowed persona in dev mode', () => {
    const req = makeRequest('/en/portal/patient');
    expect(portalGuard(req, 'en')).toBeNull();
  });

  it('returns null for shared routes', () => {
    const req = makeRequest('/en/portal/settings');
    expect(portalGuard(req, 'en')).toBeNull();
  });

  it('redirects to first allowed persona when workspace is unauthorized', () => {
    vi.stubEnv('NEXT_PUBLIC_DEV_PERSONAS', 'doctor,pharmacy');
    const req = makeRequest('/en/portal/patient');
    const result = portalGuard(req, 'en');
    expect(result).not.toBeNull();
    const location = new URL(result!.headers.get('location')!);
    expect(location.pathname).toBe('/en/portal/doctor');
  });

  it('redirects to login when unauthenticated in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const req = makeRequest('/en/portal/patient');
    const result = portalGuard(req, 'en');
    expect(result).not.toBeNull();
    const location = new URL(result!.headers.get('location')!);
    expect(location.pathname).toBe('/en/login');
    expect(location.searchParams.get('callbackUrl')).toBe('/en/portal/patient');
  });

  it('allows authenticated requests in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    const req = makeRequest('/en/portal/patient', { session: 'valid-token' });
    expect(portalGuard(req, 'en')).toBeNull();
  });
});
