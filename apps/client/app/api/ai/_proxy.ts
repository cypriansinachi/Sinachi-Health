import { NextResponse, type NextRequest } from 'next/server';
import { isGatewayToken, SESSION_COOKIE } from '@/lib/gateway/server';

const DEFAULT_AI_AGENT_URL = 'http://localhost:8010/api';

/** Lets the AI service read and book appointments as the signed-in portal user. */
function forwardSession(request: NextRequest, headers: Headers) {
  const session = request.cookies.get(SESSION_COOKIE)?.value;
  if (isGatewayToken(session)) headers.set('x-sinachi-session', session);
}

export function getAiAgentBaseUrl() {
  return (
    process.env.AI_AGENT_URL ??
    process.env.NEXT_PUBLIC_AI_AGENT_URL ??
    DEFAULT_AI_AGENT_URL
  );
}

export async function proxyAiRequest(
  request: NextRequest,
  path: string,
  init?: RequestInit,
) {
  const baseUrl = getAiAgentBaseUrl();
  const headers = new Headers(init?.headers);
  headers.set('content-type', 'application/json');

  const authorization = request.headers.get('authorization');
  if (authorization) headers.set('authorization', authorization);
  forwardSession(request, headers);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers,
      cache: 'no-store',
    });
    const data = await response.json().catch(() => null);
    return NextResponse.json(data ?? {}, { status: response.status });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'AI agent unavailable',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to reach the Sinachi AI agent service',
      },
      { status: 503 },
    );
  }
}

export async function proxyAiStream(
  request: NextRequest,
  path: string,
  init?: RequestInit,
) {
  const baseUrl = getAiAgentBaseUrl();
  const headers = new Headers(init?.headers);
  headers.set('content-type', 'application/json');
  headers.set('accept', 'application/x-ndjson');

  const authorization = request.headers.get('authorization');
  if (authorization) headers.set('authorization', authorization);
  forwardSession(request, headers);

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers,
      cache: 'no-store',
    });

    if (!response.ok) {
      const data = await response.json().catch(() => null);
      return NextResponse.json(data ?? {}, { status: response.status });
    }

    return new Response(response.body, {
      status: response.status,
      headers: {
        'content-type': response.headers.get('content-type') ?? 'application/x-ndjson',
        'cache-control': 'no-store',
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: 'AI agent unavailable',
        message:
          error instanceof Error
            ? error.message
            : 'Unable to reach the Sinachi AI agent service',
      },
      { status: 503 },
    );
  }
}
