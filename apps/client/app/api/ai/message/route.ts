import { NextResponse, type NextRequest } from 'next/server';
import { proxyAiRequest } from '../_proxy';

export async function POST(request: NextRequest) {
  const body = await request.text();
  if (!body) {
    return NextResponse.json({ message: 'Message payload required' }, { status: 400 });
  }

  return proxyAiRequest(request, '/agent/message', {
    method: 'POST',
    body,
  });
}
