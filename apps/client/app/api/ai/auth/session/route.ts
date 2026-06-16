import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getAiAgentBaseUrl } from '../../_proxy';

const DEFAULT_DEMO_EMAIL = 'ashley@sinachi.com';
const DEFAULT_DEMO_PASSWORD = 'demo1234';

export async function POST() {
  const cookieStore = await cookies();
  const portalSession = cookieStore.get('session')?.value;

  if (!portalSession) {
    return NextResponse.json(
      { message: 'Portal session required' },
      { status: 401 },
    );
  }

  const email = process.env.AI_AGENT_DEMO_EMAIL ?? DEFAULT_DEMO_EMAIL;
  const password = process.env.AI_AGENT_DEMO_PASSWORD ?? DEFAULT_DEMO_PASSWORD;

  try {
    const response = await fetch(`${getAiAgentBaseUrl()}/auth/login`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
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
