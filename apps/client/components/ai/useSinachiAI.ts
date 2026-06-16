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
  loginToAi,
  streamAiMessage,
  storeAiToken,
} from '@/lib/ai/client';
import type {
  AiCapabilities,
  AiConversation,
  AiLiveKitSession,
  AiLoginResponse,
  AiMessage,
  AiPatientContext,
  AiUser,
} from '@/lib/ai/types';

const DEFAULT_MESSAGES: AiMessage[] = [
  {
    id: 'welcome',
    role: 'assistant',
    content:
      'Hi, I am Sinachi AI. I can summarize appointments, diagnostic notes, and health insights from the local dummy database.',
    createdAt: new Date().toISOString(),
  },
];

const STREAMING_ASSISTANT_ID = 'streaming-assistant';

export function useSinachiAI() {
  const [token, setToken] = React.useState<string | null>(null);
  const [user, setUser] = React.useState<AiUser | null>(null);
  const [context, setContext] = React.useState<AiPatientContext | null>(null);
  const [conversations, setConversations] = React.useState<AiConversation[]>([]);
  const [capabilities, setCapabilities] = React.useState<AiCapabilities | null>(null);
  const [liveKitSession, setLiveKitSession] = React.useState<AiLiveKitSession | null>(null);
  const [conversationId, setConversationId] = React.useState<string | undefined>();
  const [messages, setMessages] = React.useState<AiMessage[]>(DEFAULT_MESSAGES);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const portalSessionLoginAttempted = React.useRef(false);

  const hydrate = React.useCallback(async (nextToken: string) => {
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
      const latestConversation = nextConversations[0];
      setConversationId(latestConversation?.id);
      setMessages(latestConversation?.messages.length ? latestConversation.messages : DEFAULT_MESSAGES);
    } catch (err) {
      clearAiToken();
      setToken(null);
      setError(err instanceof Error ? err.message : 'Unable to connect to Sinachi AI');
    } finally {
      setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    void fetchAiCapabilities()
      .then(setCapabilities)
      .catch(() => undefined);

    const storedToken = getStoredAiToken();
    if (storedToken) {
      void hydrate(storedToken);
      return;
    }

    if (!portalSessionLoginAttempted.current) {
      portalSessionLoginAttempted.current = true;
      setIsLoading(true);
      void loginToAiWithPortalSession()
        .then(async (response) => {
          storeAiToken(response.token);
          await hydrate(response.token);
        })
        .catch(() => undefined)
        .finally(() => setIsLoading(false));
    }
  }, [hydrate]);

  const login = React.useCallback(
    async (email: string, password: string): Promise<AiLoginResponse> => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await loginToAi(email, password);
        storeAiToken(response.token);
        await hydrate(response.token);
        return response;
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to sign in');
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [hydrate],
  );

  const sendMessage = React.useCallback(
    async (message: string) => {
      if (!token) {
        setError('Sign in to use Sinachi AI');
        return;
      }

      setError(null);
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
        setConversationId(response.conversationId);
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
        setConversations(nextConversations);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to send message');
      } finally {
        setIsLoading(false);
        setIsStreaming(false);
      }
    },
    [conversationId, token],
  );

  const newChat = React.useCallback(() => {
    setConversationId(undefined);
    setLiveKitSession(null);
    setMessages(DEFAULT_MESSAGES);
    setError(null);
  }, []);

  const selectConversation = React.useCallback(
    (nextConversationId: string) => {
      const conversation = conversations.find((item) => item.id === nextConversationId);
      if (!conversation) return;
      setConversationId(conversation.id);
      setMessages(conversation.messages.length ? conversation.messages : DEFAULT_MESSAGES);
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
        const nextConversations = await fetchAiConversations(token);
        setConversations(nextConversations);
        if (conversationId === nextConversationId) {
          const latestConversation = nextConversations[0];
          setConversationId(latestConversation?.id);
          setMessages(latestConversation?.messages.length ? latestConversation.messages : DEFAULT_MESSAGES);
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unable to delete chat');
      } finally {
        setIsLoading(false);
      }
    },
    [conversationId, token],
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

  const logout = React.useCallback(() => {
    clearAiToken();
    setToken(null);
    setUser(null);
    setContext(null);
    setConversations([]);
    setLiveKitSession(null);
    setConversationId(undefined);
    setMessages(DEFAULT_MESSAGES);
    setIsStreaming(false);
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
    isAuthenticated: Boolean(token && user),
    isLoading,
    isStreaming,
    error,
    login,
    logout,
    sendMessage,
    newChat,
    selectConversation,
    deleteConversation,
    startLiveSession,
  };
}
