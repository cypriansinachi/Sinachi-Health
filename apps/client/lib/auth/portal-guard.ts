import { NextResponse, type NextRequest } from 'next/server';
import { routing } from '@/i18n/routing';
import {
  isPersona,
  isSharedPortalSegment,
  type Persona,
  PERSONAS,
} from '@/types/portal';

/**
 * Enforce portal access rules in middleware.
 *
 * - Anonymous users → redirect to login.
 * - Authenticated users hitting an unauthorized workspace → redirect to first allowed workspace.
 * - Shared portal routes (settings, help, profile) → authenticated only.
 * - Unknown persona segments → 404 (let Next.js handle via not-found).
 *
 * UI route guards improve UX; API-level RBAC/ABAC remains the final source of truth.
 */
export function portalGuard(
  request: NextRequest,
  locale: string,
): NextResponse | null {
  const { pathname } = request.nextUrl;
  const segments = pathname.split('/').filter(Boolean);

  const locales = routing.locales as readonly string[];
  const rest = locales.includes(segments[0] ?? '') ? segments.slice(1) : segments;

  if (rest[0] !== 'portal') return null;

  const isAuthenticated = checkAuthenticated(request);
  if (!isAuthenticated) {
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set('callbackUrl', pathname);
    return NextResponse.redirect(loginUrl);
  }

  const secondSegment = rest[1];
  if (!secondSegment) {
    // /portal → the first workspace this user can open.
    const first = getAllowedPersonasFromRequest(request)[0] ?? 'patient';
    return NextResponse.redirect(new URL(`/${locale}/portal/${first}`, request.url));
  }

  if (isSharedPortalSegment(secondSegment)) return null;

  if (isPersona(secondSegment)) {
    const allowed = getAllowedPersonasFromRequest(request);
    if (!allowed.includes(secondSegment)) {
      const fallback = allowed[0] ?? 'patient';
      return NextResponse.redirect(
        new URL(`/${locale}/portal/${fallback}`, request.url),
      );
    }
    return null;
  }

  return null;
}

/**
 * Check whether the request carries a valid session.
 *
 * In development without an auth backend, always returns true.
 * In production, verify the session cookie / token.
 */
function checkAuthenticated(request: NextRequest): boolean {
  if (process.env.NODE_ENV === 'development') return true;

  const token = request.cookies.get('session')?.value;
  return !!token;
}

/**
 * Allowed personas for routing. With a gateway session, they come from the JWT's
 * `personas` claim. The claim is only decoded here, not verified: it steers navigation,
 * and the gateway verifies the token on every API call. Without a session (local
 * development), the dev env var decides.
 */
function getAllowedPersonasFromRequest(request: NextRequest): Persona[] {
  const claimed = personasFromToken(request.cookies.get('session')?.value);
  if (claimed) return claimed;

  const raw = process.env.NEXT_PUBLIC_DEV_PERSONAS;
  if (!raw?.trim()) return [...PERSONAS];
  const parsed = raw
    .split(',')
    .map((s) => s.trim())
    .filter((s): s is Persona => (PERSONAS as readonly string[]).includes(s));
  return parsed.length ? parsed : [...PERSONAS];
}

function personasFromToken(token: string | undefined): Persona[] | null {
  const part = token?.split('.')[1];
  if (!part) return null;
  try {
    const json = atob(part.replace(/-/g, '+').replace(/_/g, '/'));
    const claims = JSON.parse(json) as { personas?: unknown; exp?: number };
    if (claims.exp && claims.exp * 1000 < Date.now()) return null;
    if (!Array.isArray(claims.personas)) return null;
    const personas = claims.personas.filter((p): p is Persona => typeof p === 'string' && isPersona(p));
    return personas.length ? personas : null;
  } catch {
    return null;
  }
}
