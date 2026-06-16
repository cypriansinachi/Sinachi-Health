import type { NextRequest } from 'next/server';
import { proxyAiRequest } from '../../_proxy';

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ conversationId: string }> },
) {
  const { conversationId } = await params;
  return proxyAiRequest(request, `/agent/conversations/${conversationId}`, {
    method: 'DELETE',
  });
}
