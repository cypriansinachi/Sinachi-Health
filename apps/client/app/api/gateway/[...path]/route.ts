import { NextResponse, type NextRequest } from 'next/server';
import { GATEWAY_URL, getSessionToken } from '@/lib/gateway/server';

/**
 * Same-origin proxy to the API gateway. The browser never sees the JWT: it stays in the
 * httpOnly session cookie and is attached here as a bearer token.
 */
async function forward(request: NextRequest, ctx: RouteContext<'/api/gateway/[...path]'>) {
  const { path } = await ctx.params;
  if (path.some((part) => part === '..' || part.includes('/'))) {
    return NextResponse.json({ message: 'Not found' }, { status: 404 });
  }

  // Public routes (the provider directory) need no session; the gateway enforces auth itself.
  const token = await getSessionToken();
  const url = `${GATEWAY_URL}/${path.map(encodeURIComponent).join('/')}${request.nextUrl.search}`;
  const headers = new Headers();
  if (token) headers.set('authorization', `Bearer ${token}`);
  const body = request.method === 'GET' ? undefined : await request.text();
  if (body) headers.set('content-type', 'application/json');

  try {
    const res = await fetch(url, { method: request.method, headers, body: body || undefined, cache: 'no-store' });
    const text = await res.text();
    return new NextResponse(text || null, {
      status: res.status,
      headers: { 'content-type': res.headers.get('content-type') ?? 'application/json' },
    });
  } catch {
    return NextResponse.json({ message: 'The Sinachi server is not reachable right now.' }, { status: 503 });
  }
}

export { forward as GET, forward as POST, forward as PATCH };
