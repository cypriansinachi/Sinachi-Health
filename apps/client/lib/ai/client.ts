import type {
  AiCapabilities,
  AiConversation,
  AiLiveKitSession,
  AiLoginResponse,
  AiMessageResponse,
  AiMessageStreamEvent,
  AiPatientContext,
  AiUser,
} from './types';

const TOKEN_KEY = 'sinachi.ai.token';

export function getStoredAiToken(): string | null {
  if (typeof window === 'undefined') return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function storeAiToken(token: string) {
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearAiToken() {
  window.localStorage.removeItem(TOKEN_KEY);
}

export async function loginToAi(email: string, password: string): Promise<AiLoginResponse> {
  return request('/api/ai/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function loginToAiWithPortalSession(): Promise<AiLoginResponse> {
  return request('/api/ai/auth/session', {
    method: 'POST',
  });
}

export async function fetchAiUser(token: string): Promise<AiUser> {
  return request('/api/ai/auth/me', { token });
}

export async function fetchAiContext(token: string): Promise<AiPatientContext> {
  return request('/api/ai/context', { token });
}

export async function fetchAiConversations(token: string): Promise<AiConversation[]> {
  return request('/api/ai/conversations', { token });
}

export async function fetchAiCapabilities(): Promise<AiCapabilities> {
  return request('/api/ai/capabilities');
}

export async function sendAiMessage(params: {
  token: string;
  message: string;
  conversationId?: string;
}): Promise<AiMessageResponse> {
  return request('/api/ai/message', {
    method: 'POST',
    token: params.token,
    body: JSON.stringify({
      message: params.message,
      conversationId: params.conversationId,
    }),
  });
}

export async function streamAiMessage(
  params: {
    token: string;
    message: string;
    conversationId?: string;
  },
  handlers: {
    onStart?: (event: Extract<AiMessageStreamEvent, { type: 'start' }>) => void;
    onDelta?: (event: Extract<AiMessageStreamEvent, { type: 'delta' }>) => void;
    onDone?: (event: Extract<AiMessageStreamEvent, { type: 'done' }>) => void;
  } = {},
): Promise<AiMessageResponse> {
  const response = await fetch('/api/ai/message/stream', {
    method: 'POST',
    headers: {
      authorization: `Bearer ${params.token}`,
      'content-type': 'application/json',
      accept: 'application/x-ndjson',
    },
    body: JSON.stringify({
      message: params.message,
      conversationId: params.conversationId,
    }),
  });

  if (!response.ok || !response.body) {
    const body = (await response.json().catch(() => null)) as {
      message?: string;
      error?: string;
      detail?: string;
    } | null;
    throw new Error(body?.message ?? body?.error ?? body?.detail ?? `AI stream failed with ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let doneEvent: Extract<AiMessageStreamEvent, { type: 'done' }> | null = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const event = parseStreamEvent(line);
      if (!event) continue;
      if (event.type === 'start') handlers.onStart?.(event);
      if (event.type === 'delta') handlers.onDelta?.(event);
      if (event.type === 'done') {
        doneEvent = event;
        handlers.onDone?.(event);
      }
    }
  }

  buffer += decoder.decode();
  const finalEvent = parseStreamEvent(buffer);
  if (finalEvent?.type === 'done') {
    doneEvent = finalEvent;
    handlers.onDone?.(finalEvent);
  }

  if (!doneEvent) {
    throw new Error('AI stream ended before the assistant response was saved');
  }

  return {
    conversationId: doneEvent.conversationId,
    userMessage: doneEvent.userMessage,
    assistantMessage: doneEvent.assistantMessage,
    suggestions: doneEvent.suggestions,
    toolResults: doneEvent.toolResults,
    diagnostics: doneEvent.diagnostics,
    contextSummary: doneEvent.contextSummary,
  };
}

export async function deleteAiConversation(params: {
  token: string;
  conversationId: string;
}): Promise<{ deleted: boolean; conversationId: string }> {
  return request(`/api/ai/conversations/${params.conversationId}`, {
    method: 'DELETE',
    token: params.token,
  });
}

export async function createAiLiveKitSession(params: {
  token: string;
  conversationId?: string;
  mode: 'voice' | 'video';
}): Promise<AiLiveKitSession> {
  return request('/api/ai/livekit/token', {
    method: 'POST',
    token: params.token,
    body: JSON.stringify({
      conversationId: params.conversationId,
      mode: params.mode,
    }),
  });
}

async function request<T>(
  path: string,
  init: RequestInit & { token?: string } = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('content-type', 'application/json');
  if (init.token) headers.set('authorization', `Bearer ${init.token}`);

  const response = await fetch(path, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      message?: string;
      error?: string;
      detail?: string;
    } | null;
    throw new Error(body?.message ?? body?.error ?? body?.detail ?? `AI request failed with ${response.status}`);
  }

  return (await response.json()) as T;
}

function parseStreamEvent(line: string): AiMessageStreamEvent | null {
  const trimmed = line.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed) as AiMessageStreamEvent;
  } catch {
    return null;
  }
}
