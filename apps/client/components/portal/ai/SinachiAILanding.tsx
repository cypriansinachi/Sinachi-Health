'use client';

import * as React from 'react';
import {
  ChatTeardropText,
  Microphone,
  PaperPlaneRight,
  Plus,
  Sparkle,
  Trash,
  VideoCamera,
} from '@phosphor-icons/react';
import { Badge, Box, Heading, Text, cn } from '@sinachi/ui';
import { useSinachiAI } from '@/components/ai/useSinachiAI';
import { AiProductCards } from '@/components/ai/AiProductCards';

export function SinachiAILanding() {
  const ai = useSinachiAI();
  const [email, setEmail] = React.useState('ashley@sinachi.com');
  const [password, setPassword] = React.useState('demo1234');
  const [draft, setDraft] = React.useState('');
  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [ai.messages, ai.isStreaming]);

  async function submitLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await ai.login(email, password).catch(() => undefined);
  }

  async function submitMessage(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = draft.trim();
    if (!message) return;
    setDraft('');
    await ai.sendMessage(message);
  }

  async function startLiveSession(mode: 'voice' | 'video') {
    const session = await ai.startLiveSession(mode);
    if (session?.joinUrl && typeof window !== 'undefined') {
      window.open(session.joinUrl, '_blank', 'noopener,noreferrer');
    }
  }

  const llmConfigured = ai.capabilities?.llm.configured ?? false;
  const liveKitAvailable = ai.capabilities?.livekit.available ?? false;

  return (
    <div className="grid h-[calc(100vh-7.5rem)] min-h-0 gap-5 overflow-hidden lg:grid-cols-[360px_minmax(0,1fr)]">
      <Box className="h-full overflow-y-auto rounded-2xl border border-border/60 bg-surface/80 p-5 custom-scrollbar">
        <div className="flex items-center gap-3">
          <Box className="w-12 h-12 rounded-2xl bg-brand-primary/10 flex items-center justify-center text-brand-primary">
            <Sparkle size={28} weight="fill" />
          </Box>
          <div>
            <div className="flex items-center gap-2">
              <Heading size="4" as="h1" className="font-bold tracking-tight">
                Sinachi AI
              </Heading>
              <Badge variant="accent" className="py-0.5 px-2">
                {llmConfigured ? 'AI' : 'Guided'}
              </Badge>
            </div>
            <Text variant="sm" className="text-text-muted/70">
              {ai.isAuthenticated ? ai.user?.name : 'Account required'}
            </Text>
          </div>
        </div>

        {ai.isAuthenticated ? (
          <div className="mt-6 space-y-4">
            <div className="rounded-2xl border border-border/50 bg-surface-muted/30 p-4">
              <Text variant="xs" weight="bold" className="uppercase tracking-widest text-text-muted/50">Patient context</Text>
              <Heading size="6" className="mt-2 font-black">{ai.context?.patient.name}</Heading>
              <Text variant="sm" className="mt-1 text-text-muted/70">
                {ai.context?.patient.age} years · {ai.context?.patient.bloodType} · {ai.context?.appointments.length ?? 0} appointment(s)
              </Text>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => startLiveSession('voice')}
                disabled={ai.isLoading || !liveKitAvailable}
                title={liveKitAvailable ? 'Start voice session' : 'Voice service is not connected yet'}
                className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-3 text-sm font-black transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:opacity-50"
              >
                <Microphone size={17} weight="bold" />
                Voice
              </button>
              <button
                type="button"
                onClick={() => startLiveSession('video')}
                disabled={ai.isLoading || !liveKitAvailable}
                title={liveKitAvailable ? 'Start video session' : 'Video service is not connected yet'}
                className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-3 text-sm font-black transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:opacity-50"
              >
                <VideoCamera size={17} weight="bold" />
                Video
              </button>
            </div>
            {!liveKitAvailable && (
              <Text variant="xs" className="text-text-muted/55">
                Voice and video will appear here once the LiveKit service is connected.
              </Text>
            )}
            {ai.liveKitSession && (
              <div className="rounded-xl border border-brand-primary/20 bg-brand-primary/5 px-4 py-3">
                <Text variant="xs" weight="bold" className="text-brand-primary">
                  Live room ready: {ai.liveKitSession.roomName}
                </Text>
              </div>
            )}
            <div className="rounded-2xl border border-border/50 bg-surface-muted/20 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <Text variant="xs" weight="bold" className="uppercase tracking-widest text-text-muted/50">Chat history</Text>
                  <Text variant="xs" className="mt-1 text-text-muted/60">
                    {ai.conversations.length} saved chat{ai.conversations.length === 1 ? '' : 's'}
                  </Text>
                </div>
                <button
                  type="button"
                  onClick={ai.newChat}
                  disabled={ai.isLoading}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-text-muted/70 transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:opacity-50"
                  title="New chat"
                >
                  <Plus size={16} weight="bold" />
                </button>
              </div>

              <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pr-1 custom-scrollbar">
                {ai.conversations.length ? (
                  ai.conversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={cn(
                        'group flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors',
                        ai.activeConversationId === conversation.id
                          ? 'border-brand-primary/30 bg-brand-primary/5'
                          : 'border-transparent bg-surface/60 hover:border-border hover:bg-surface',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => ai.selectConversation(conversation.id)}
                        className="flex min-w-0 flex-1 items-center gap-2 text-left"
                      >
                        <ChatTeardropText size={16} weight="bold" className="shrink-0 text-text-muted/45" />
                        <span className="min-w-0">
                          <span className="block truncate text-xs font-black text-foreground/80">
                            {conversation.title || 'Untitled chat'}
                          </span>
                          <span className="block truncate text-[11px] font-bold text-text-muted/45">
                            {formatChatDate(conversation.updatedAt)}
                          </span>
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => ai.deleteConversation(conversation.id)}
                        disabled={ai.isLoading}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted/35 opacity-0 transition-all hover:bg-error/10 hover:text-error group-hover:opacity-100 disabled:opacity-30"
                        title="Delete chat"
                      >
                        <Trash size={15} weight="bold" />
                      </button>
                    </div>
                  ))
                ) : (
                  <Text variant="xs" className="rounded-xl border border-dashed border-border/70 px-3 py-4 text-center text-text-muted/50">
                    No saved chats yet.
                  </Text>
                )}
              </div>
            </div>
            <div className="space-y-2">
              {ai.context?.insights.map((insight) => (
                <div key={insight.id} className="flex items-center justify-between rounded-xl bg-surface-muted/30 px-4 py-3">
                  <Text variant="sm" weight="bold">{insight.label}</Text>
                  <Text variant="sm" className="text-brand-primary" weight="black">{insight.value}</Text>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <form onSubmit={submitLogin} className="mt-6 space-y-4">
            <label className="block">
              <Text variant="xs" weight="bold" className="mb-2 uppercase tracking-widest text-text-muted/50">Email</Text>
              <input value={email} onChange={(event) => setEmail(event.target.value)} className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold outline-none focus:border-brand-primary/60" />
            </label>
            <label className="block">
              <Text variant="xs" weight="bold" className="mb-2 uppercase tracking-widest text-text-muted/50">Password</Text>
              <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold outline-none focus:border-brand-primary/60" />
            </label>
            {ai.error && <Text variant="xs" className="text-error">{ai.error}</Text>}
            <button type="submit" disabled={ai.isLoading} className="w-full rounded-xl bg-brand-primary px-4 py-3 text-sm font-black text-white shadow-glow-primary disabled:opacity-50">
              {ai.isLoading ? 'Connecting...' : 'Sign in'}
            </button>
          </form>
        )}
      </Box>

      <Box className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-border/60 bg-surface/80">
        <div className="shrink-0 border-b border-border/60 px-5 py-4">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <Heading size="5" className="font-black tracking-tight">Care assistant</Heading>
              <Text variant="sm" className="text-text-muted/70">
                Ask about appointments, meetings, conditions, food, medications, symptoms, and visit preparation.
              </Text>
            </div>
            {ai.isAuthenticated && (
              <button
                type="button"
                onClick={ai.newChat}
                disabled={ai.isLoading}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-muted/70 transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:opacity-50"
                title="New chat"
              >
                <Plus size={18} weight="bold" />
              </button>
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-5 custom-scrollbar">
          {ai.messages.map((message) => {
            const isUser = message.role === 'user';
            return (
              <div key={message.id} className={isUser ? 'flex justify-end' : 'flex justify-start'}>
                <div className={cn('max-w-[82%]', isUser ? 'items-end' : 'items-start')}>
                  <div className={isUser ? 'rounded-2xl bg-brand-primary px-4 py-3 text-sm font-semibold leading-relaxed text-white' : 'rounded-2xl border border-border/50 bg-surface-muted/40 px-4 py-3 text-sm font-semibold leading-relaxed text-foreground'}>
                    {message.content}
                  </div>
                  {!isUser && (
                    <AiProductCards
                      products={message.metadata?.productSuggestions}
                      customer={{ name: ai.user?.name, email: ai.user?.email }}
                    />
                  )}
                </div>
              </div>
            );
          })}
          {ai.isLoading && <Text variant="sm" className="text-text-muted/60">Sinachi AI is reviewing your care record...</Text>}
          <div ref={messagesEndRef} />
        </div>

        <form onSubmit={submitMessage} className="shrink-0 border-t border-border/60 p-5">
          {ai.error && ai.isAuthenticated && <Text variant="xs" className="mb-3 text-error">{ai.error}</Text>}
          <div className="flex gap-3">
            <input
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              disabled={!ai.isAuthenticated}
              placeholder={ai.isAuthenticated ? 'Ask Sinachi AI...' : 'Sign in to start a conversation'}
              className="min-w-0 flex-1 rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold outline-none focus:border-brand-primary/60 disabled:opacity-50"
            />
            <button type="submit" disabled={!ai.isAuthenticated || ai.isLoading} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white shadow-glow-primary disabled:opacity-50">
              <PaperPlaneRight size={20} weight="fill" />
            </button>
          </div>
        </form>
      </Box>
    </div>
  );
}

function formatChatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently updated';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
