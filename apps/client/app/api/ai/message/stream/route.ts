import { NextResponse, type NextRequest } from 'next/server';
import { proxyAiStream } from '../../_proxy';

export async function POST(request: NextRequest) {
  const body = await request.text();
  if (!body) {
    return NextResponse.json({ message: 'Message payload required' }, { status: 400 });
  }

  return proxyAiStream(request, '/agent/message/stream', {
    method: 'POST',
    body,
  });
}
