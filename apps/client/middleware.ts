import createMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';
import { routing } from './i18n/routing';
import { portalGuard } from './lib/auth/portal-guard';

const intlMiddleware = createMiddleware(routing);

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split('/').filter(Boolean);
  const locales = routing.locales as readonly string[];
  const locale = locales.includes(segments[0] ?? '') ? segments[0]! : routing.defaultLocale;

  const guardResponse = portalGuard(request, locale);
  if (guardResponse) return guardResponse;

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/', '/(en|de|fr)/:path*'],
};
