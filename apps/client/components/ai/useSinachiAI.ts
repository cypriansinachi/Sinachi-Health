"use client";

import * as React from 'react';
import {
  clearAiToken,
  createAiLiveKitSession,
  deleteAiConversation,
  fetchAiCapabilities,
  fetchAiContext,
  fetchAiConversations,
  fetchAiUser,
  getStoredAiToken,
  loginToAiWithPortalSession,
  streamAiMessage,
  storeAiToken,
} from '@/lib/ai/client';
import type {
  AiCapabilities,
  AiConversation,
  AiLiveKitSession,
  AiMessage,
  AiPatientContext,
  AiUser,
} from '@/lib/ai/types';

const DEFAULT_MESSAGES: AiMessage[] = [
  {
    id: 'welcome',
    role: 'assistant',
    content:
      'Hi, I am Sinachi AI. I can help with appointments, records, providers, medication safety, nutrition, NCD programs, and Care Market products.',
    createdAt: new Date().toISOString(),
  },
];

const STREAMING_ASSISTANT_ID = 'streaming-assistant';
const AI_SYNC_EVENT = 'sinachi-ai:sync';

type AiSyncEventDetail = {
  sourceId: string;
  type: 'auth-changed' | 'conversation-deleted' | 'conversations-updated' | 'logout';
  conversationId?: string;
};

function createInstanceId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sinachi-ai-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function emitAiSync(detail: AiSyncEventDetail) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(AI_SYNC_EVENT, { detail }));
}

/** Whether the Sinachi AI backend answered its capabilities check. */
export type AiServiceStatus = 'checking' | 'online' | 'offline';

export function useSinachiAI() {
  const instanceId = React.useRef(createInstanceId());
  const [token, setToken] = React.useState<string | null>(null);
  const [user, setUser] = React.useState<AiUser | null>(null);
  const [context, setContext] = React.useState<AiPatientContext | null>(null);
  const [conversations, setConversations] = React.useState<AiConversation[]>([]);
  const [capabilities, setCapabilities] = React.useState<AiCapabilities | null>(null);
  const [liveKitSession, setLiveKitSession] = React.useState<AiLiveKitSession | null>(null);
  const [conversationId, setConversationId] = React.useState<string | undefined>();
  const [messages, setMessages] = React.useState<AiMessage[]>(DEFAULT_MESSAGES);
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [serviceStatus, setServiceStatus] = React.useState<AiServiceStatus>('checking');
  const portalSessionLoginAttempted = React.useRef(false);
  const tokenRef = React.useRef<string | null>(null);
  const conversationIdRef = React.useRef<string | undefined>(undefined);

  React.useEffect(() => {
    tokenRef.current = token;
  }, [token]);

  React.useEffect(() => {
    conversationIdRef.current = conversationId;
  }, [conversationId]);

  const applyConversationSnapshot = React.useCallback(
    (
      nextConversations: AiConversation[],
      options: {
        deletedConversationId?: string;
        updatedConversationId?: string;
        selectLatest?: boolean;
      } = {},
    ) => {
      setConversations(nextConversations);

      const currentConversationId = conversationIdRef.current;
      const activeConversation = currentConversationId
        ? nextConversations.find((item) => item.id === currentConversationId)
        : undefined;
      const activeWasDeleted =
        options.deletedConversationId !== undefined &&
        currentConversationId === options.deletedConversationId;

      if (activeWasDeleted || (currentConversationId && !activeConversation)) {
        const latestConversation = nextConversations[0];
        conversationIdRef.current = latestConversation?.id;
        setConversationId(latestConversation?.id);
        setMessages(latestConversation?.messages.length ? latestConversation.messages : DEFAULT_MESSAGES);
        setLiveKitSession(null);
        return;
      }

      if (options.updatedConversationId && currentConversationId === options.updatedConversationId) {
        const updatedConversation = nextConversations.find((item) => item.id === options.updatedConversationId);
        setMessages(updatedConversation?.messages.length ? updatedConversation.messages : DEFAULT_MESSAGES);
        return;
      }

      if (options.selectLatest && !currentConversationId) {
        const latestConversation = nextConversations[0];
        conversationIdRef.current = latestConversation?.id;
        setConversationId(latestConversation?.id);
        setMessages(latestConversation?.messages.length ? latestConversation.messages : DEFAULT_MESSAGES);
      }
    },
    [],
  );

  const refreshConversations = React.useCallback(
    async (
      nextToken: string,
      options: {
        deletedConversationId?: string;
        updatedConversationId?: string;
        selectLatest?: boolean;
      } = {},
    ) => {
      const nextConversations = await fetchAiConversations(nextToken);
      applyConversationSnapshot(nextConversations, options);
      return nextConversations;
    },
    [applyConversationSnapshot],
  );

  const hydrate = React.useCallback(async (nextToken: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);
    try {
      const [nextUser, nextContext, nextConversations] = await Promise.all([
        fetchAiUser(nextToken),
        fetchAiContext(nextToken),
        fetchAiConversations(nextToken),
      ]);
      setToken(nextToken);
      setUser(nextUser);
      setContext(nextContext);
      setConversations(nextConversations);
      return true;
    } catch {
      clearAiToken();
      setToken(null);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchAiCapabilities()
      .then((next) => {
        setCapabilities(next);
        setServiceStatus('online');
      })
      .catch(() => setServiceStatus('offline'));

    if (!portalSessionLoginAttempted.current) {
      portalSessionLoginAttempted.current = true;
      void connectWithPortalSession(hydrate).then((ok) => {
        if (!ok) setServiceStatus((status) => (status === 'online' || status === 'checking' ? 'offline' : status));
      });
    }
  }, [hydrate]);

  React.useEffect(() => {
    function handleAiSync(event: Event) {
      const detail = (event as CustomEvent<AiSyncEventDetail>).detail;
      if (!detail || detail.sourceId === instanceId.current) return;

      if (detail.type === 'logout') {
        setToken(null);
        setUser(null);
        setContext(null);
        setConversations([]);
        setLiveKitSession(null);
        conversationIdRef.current = undefined;
        setConversationId(undefined);
        setMessages(DEFAULT_MESSAGES);
        setIsStreaming(false);
        return;
      }

      const activeToken = tokenRef.current ?? getStoredAiToken();
      if (!activeToken) return;

      if (detail.type === 'auth-changed') {
        void hydrate(activeToken);
        return;
      }

      void refreshConversations(activeToken, {
        deletedConversationId: detail.type === 'conversation-deleted' ? detail.conversationId : undefined,
        updatedConversationId: detail.type === 'conversations-updated' ? detail.conversationId : undefined,
      }).catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to refresh chat history');
      });
    }

    window.addEventListener(AI_SYNC_EVENT, handleAiSync);
    return () => window.removeEventListener(AI_SYNC_EVENT, handleAiSync);
  }, [hydrate, refreshConversations]);

  const sendMessage = React.useCallback(
    async (message: string) => {
      if (!token) {
        setError('Sign in to use Sinachi AI');
        return;
      }

      setError(null);
      setSuggestions([]);
      setIsLoading(true);
      setIsStreaming(true);
      try {
        const response = await streamAiMessage(
          {
            token,
            message,
            conversationId,
          },
          {
            onStart: (event) => {
              setMessages((current) => [
                ...current.filter((item) => item.id !== 'welcome'),
                event.userMessage,
                {
                  id: STREAMING_ASSISTANT_ID,
                  role: 'assistant',
                  content: '',
                  createdAt: new Date().toISOString(),
                  metadata: { mode: 'streaming' },
                },
              ]);
            },
            onDelta: (event) => {
              setMessages((current) =>
                current.map((item) =>
                  item.id === STREAMING_ASSISTANT_ID
                    ? { ...item, content: item.content + event.content }
                    : item,
                ),
              );
            },
          },
        );
        conversationIdRef.current = response.conversationId;
        setConversationId(response.conversationId);
        setSuggestions((response.suggestions ?? []).slice(0, 3));
        setMessages((current) =>
          current.map((item) =>
            item.id === STREAMING_ASSISTANT_ID ? response.assistantMessage : item,
          ),
        );
        const [nextContext, nextConversations] = await Promise.all([
          fetchAiContext(token),
          fetchAiConversations(token),
        ]);
        setContext(nextContext);
        applyConversationSnapshot(nextConversations, {
          updatedConversationId: response.conversationId,
        });
        emitAiSync({
          sourceId: instanceId.current,
          type: 'conversations-updated',
          conversationId: response.conversationId,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to send message');
      } finally {
        setIsLoading(false);
        setIsStreaming(false);
      }
    },
    [applyConversationSnapshot, conversationId, token],
  );

  const newChat = React.useCallback(() => {
    conversationIdRef.current = undefined;
    setConversationId(undefined);
    setLiveKitSession(null);
    setMessages(DEFAULT_MESSAGES);
    setSuggestions([]);
    setError(null);
  }, []);

  const selectConversation = React.useCallback(
    (nextConversationId: string) => {
      const conversation = conversations.find((item) => item.id === nextConversationId);
      if (!conversation) return;
      conversationIdRef.current = conversation.id;
      setConversationId(conversation.id);
      setMessages(conversation.messages.length ? conversation.messages : DEFAULT_MESSAGES);
      setSuggestions([]);
      setError(null);
    },
    [conversations],
  );

  const deleteConversation = React.useCallback(
    async (nextConversationId: string) => {
      if (!token) {
        setError('Sign in to manage chat history');
        return;
      }

      setError(null);
      setIsLoading(true);
      try {
        await deleteAiConversation({ token, conversationId: nextConversationId });
        await refreshConversations(token, { deletedConversationId: nextConversationId });
        emitAiSync({
          sourceId: instanceId.current,
          type: 'conversation-deleted',
          conversationId: nextConversationId,
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to delete chat');
      } finally {
        setIsLoading(false);
      }
    },
    [refreshConversations, token],
  );

  const startLiveSession = React.useCallback(
    async (mode: 'voice' | 'video') => {
      if (!token) {
        setError('Sign in to start a live Sinachi session');
        return null;
      }

      setError(null);
      setIsLoading(true);
      try {
        const session = await createAiLiveKitSession({
          token,
          conversationId,
          mode,
        });
        conversationIdRef.current = session.conversationId;
        setConversationId(session.conversationId);
        setLiveKitSession(session);
        return session;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to start LiveKit session');
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [conversationId, token],
  );

  /** Re-check the AI service and, if it is back, reconnect with the portal session. */
  const retryConnection = React.useCallback(async () => {
    setServiceStatus('checking');
    setError(null);
    try {
      const next = await fetchAiCapabilities();
      setCapabilities(next);
      setServiceStatus('online');
    } catch {
      setServiceStatus('offline');
      return;
    }
    if (!(await connectWithPortalSession(hydrate))) setServiceStatus('offline');
  }, [hydrate]);

  const logout = React.useCallback(() => {
    clearAiToken();
    setToken(null);
    setUser(null);
    setContext(null);
    setConversations([]);
    setLiveKitSession(null);
    conversationIdRef.current = undefined;
    setConversationId(undefined);
    setMessages(DEFAULT_MESSAGES);
    setIsStreaming(false);
    emitAiSync({ sourceId: instanceId.current, type: 'logout' });
  }, []);

  return {
    token,
    user,
    context,
    conversations,
    capabilities,
    liveKitSession,
    activeConversationId: conversationId,
    messages,
    suggestions,
    isAuthenticated: Boolean(token && user),
    serviceStatus,
    retryConnection,
    isLoading,
    isStreaming,
    error,
    logout,
    sendMessage,
    newChat,
    selectConversation,
    deleteConversation,
    startLiveSession,
  };
}

/**
 * Sinachi AI rides on the portal session: reuse a stored AI token if it is still
 * valid, otherwise exchange the portal session for a fresh one. Never asks the
 * user for separate credentials.
 */
async function connectWithPortalSession(hydrate: (token: string) => Promise<boolean>): Promise<boolean> {
  const storedToken = getStoredAiToken();
  if (storedToken && (await hydrate(storedToken))) return true;
  try {
    const response = await loginToAiWithPortalSession();
    storeAiToken(response.token);
    return await hydrate(response.token);
  } catch {
    return false;
  }
}
