import type { NextRequest } from 'next/server';
import { proxyAiRequest } from '../_proxy';

export async function GET(request: NextRequest) {
  return proxyAiRequest(request, '/agent/context', {
    method: 'GET',
  });
}
