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

  it('redirects the portal root to the first allowed workspace', () => {
    const res = portalGuard(makeRequest('/en/portal'), 'en');
    expect(res?.status).toBe(307);
    expect(res?.headers.get('location')).toBe('http://localhost:3000/en/portal/patient');
  });

  it('routes by the personas claim in a gateway session', () => {
    const claims = Buffer.from(JSON.stringify({ sub: 'u1', personas: ['doctor'], exp: Date.now() / 1000 + 60 }))
      .toString('base64url');
    const session = `header.${claims}.signature`;
    const root = portalGuard(makeRequest('/en/portal', { session }), 'en');
    expect(root?.headers.get('location')).toBe('http://localhost:3000/en/portal/doctor');
    const blocked = portalGuard(makeRequest('/en/portal/patient', { session }), 'en');
    expect(blocked?.headers.get('location')).toBe('http://localhost:3000/en/portal/doctor');
    expect(portalGuard(makeRequest('/en/portal/doctor', { session }), 'en')).toBeNull();
  });

  it('ignores an expired personas claim', () => {
    const claims = Buffer.from(JSON.stringify({ personas: ['doctor'], exp: 1 })).toString('base64url');
    expect(portalGuard(makeRequest('/en/portal/patient', { session: `h.${claims}.s` }), 'en')).toBeNull();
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
