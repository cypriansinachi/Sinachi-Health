'use client';

import * as React from 'react';
import {
  ChatTeardropText,
  CircleNotch,
  Microphone,
  PaperPlaneRight,
  Plus,
  SidebarSimple,
  Sparkle,
  Trash,
  VideoCamera,
  X,
} from '@phosphor-icons/react';
import { Box, Heading, Text, cn } from '@sinachi/ui';
import { useSinachiAI } from '@/components/ai/useSinachiAI';
import { AiProductCards } from '@/components/ai/AiProductCards';
import type { AiMessage } from '@/lib/ai/types';

export function SinachiAILanding() {
  const ai = useSinachiAI();
  const [email, setEmail] = React.useState('ashley@sinachi.com');
  const [password, setPassword] = React.useState('demo1234');
  const [draft, setDraft] = React.useState('');
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [ai.messages, ai.isStreaming]);

  React.useEffect(() => {
    if (!sidebarOpen) return;
    function handleResize() {
      if (window.innerWidth >= 1024) setSidebarOpen(false);
    }
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [sidebarOpen]);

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

  const liveKitAvailable = ai.capabilities?.livekit.available ?? false;
  const renderSidebar = () => (
    <AiSidebar
      ai={ai}
      liveKitAvailable={liveKitAvailable}
      onStartLiveSession={startLiveSession}
      onCloseMobile={() => setSidebarOpen(false)}
    />
  );

  return (
    <div className="relative h-[calc(100dvh-7.5rem)] min-h-[560px] overflow-hidden rounded-2xl border border-border/60 bg-surface">
      <div className="grid h-full min-h-0 lg:grid-cols-[320px_minmax(0,1fr)] xl:grid-cols-[360px_minmax(0,1fr)]">
        <aside className="hidden min-h-0 border-r border-border/60 bg-surface-muted/20 lg:block">
          {renderSidebar()}
        </aside>

        <section className="flex min-h-0 min-w-0 flex-col bg-surface">
          <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-border/60 px-4 py-3 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-text-muted/70 transition-colors hover:border-brand-primary/50 hover:text-brand-primary lg:hidden"
                title="Open Sinachi AI sidebar"
              >
                <SidebarSimple size={20} weight="bold" />
              </button>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
                <Sparkle size={22} weight="fill" />
              </div>
              <div className="min-w-0">
                <Heading size="5" as="h1" className="truncate text-base font-black tracking-tight sm:text-lg">
                  Sinachi AI
                </Heading>
                <Text variant="xs" className="truncate text-text-muted/60">
                  {ai.isAuthenticated ? ai.user?.name : 'Connect your account'}
                </Text>
              </div>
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
          </header>

          {ai.isAuthenticated ? (
            <>
              <div className="min-h-0 flex-1 overflow-y-auto px-4 py-5 custom-scrollbar sm:px-5 lg:px-8">
                <div className="mx-auto flex w-full max-w-4xl flex-col gap-4">
                  {ai.messages.map((message) => (
                    <MessageRow
                      key={message.id}
                      message={message}
                      customer={{ name: ai.user?.name, email: ai.user?.email }}
                    />
                  ))}
                  {ai.isLoading && !ai.isStreaming && (
                    <div className="flex items-center gap-3 rounded-xl border border-border/50 bg-surface-muted/30 px-4 py-3 text-text-muted/65">
                      <CircleNotch className="animate-spin" size={18} weight="bold" />
                      <Text variant="sm" weight="semibold">Reviewing your care record...</Text>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              <form onSubmit={submitMessage} className="shrink-0 border-t border-border/60 bg-surface px-4 py-3 sm:px-5 lg:px-8">
                <div className="mx-auto w-full max-w-4xl">
                  {ai.error && <Text variant="xs" className="mb-2 text-error">{ai.error}</Text>}
                  <div className="flex min-h-14 items-center gap-2 rounded-2xl border border-border bg-surface-muted/20 px-3 py-2 shadow-sm transition-colors focus-within:border-brand-primary/60 focus-within:bg-surface">
                    <input
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      disabled={ai.isLoading}
                      placeholder={ai.isStreaming ? 'Sinachi AI is replying...' : 'Message Sinachi AI'}
                      className="min-w-0 flex-1 bg-transparent px-1 text-sm font-semibold text-foreground outline-none placeholder:text-text-muted/40 disabled:opacity-60"
                    />
                    <button
                      type="submit"
                      disabled={ai.isLoading || !draft.trim()}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-primary text-white shadow-glow-primary transition-transform active:scale-95 disabled:opacity-50"
                      title="Send message"
                    >
                      {ai.isStreaming ? (
                        <CircleNotch className="animate-spin" size={20} weight="bold" />
                      ) : (
                        <PaperPlaneRight size={20} weight="fill" />
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </>
          ) : (
            <div className="flex min-h-0 flex-1 items-center justify-center overflow-y-auto px-4 py-8">
              <LoginPanel
                email={email}
                password={password}
                error={ai.error}
                isLoading={ai.isLoading}
                onEmailChange={setEmail}
                onPasswordChange={setPassword}
                onSubmit={submitLogin}
              />
            </div>
          )}
        </section>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-[120] lg:hidden">
          <button
            type="button"
            aria-label="Close Sinachi AI sidebar"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-background/45 backdrop-blur-sm"
          />
          <aside className="absolute inset-y-0 left-0 flex w-[min(22rem,88vw)] min-w-0 flex-col border-r border-border/70 bg-surface shadow-premium">
            {renderSidebar()}
          </aside>
        </div>
      )}
    </div>
  );
}

type AiController = ReturnType<typeof useSinachiAI>;

function AiSidebar({
  ai,
  liveKitAvailable,
  onStartLiveSession,
  onCloseMobile,
}: {
  ai: AiController;
  liveKitAvailable: boolean;
  onStartLiveSession: (mode: 'voice' | 'video') => void;
  onCloseMobile: () => void;
}) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-border/60 px-4 py-4">
        <div className="min-w-0">
          <Text variant="xs" weight="bold" className="uppercase tracking-widest text-text-muted/50">
            Workspace
          </Text>
          <Heading size="6" className="mt-1 truncate font-black">
            {ai.context?.patient.name || ai.user?.name || 'Sinachi AI'}
          </Heading>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border text-text-muted/70 lg:hidden"
          title="Close sidebar"
        >
          <X size={18} weight="bold" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 custom-scrollbar">
        {ai.isAuthenticated ? (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onStartLiveSession('voice')}
                disabled={ai.isLoading || !liveKitAvailable}
                title={liveKitAvailable ? 'Start voice session' : 'Voice service is not connected yet'}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 text-xs font-black transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:opacity-50"
              >
                <Microphone size={16} weight="bold" />
                Voice
              </button>
              <button
                type="button"
                onClick={() => onStartLiveSession('video')}
                disabled={ai.isLoading || !liveKitAvailable}
                title={liveKitAvailable ? 'Start video session' : 'Video service is not connected yet'}
                className="flex h-11 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 text-xs font-black transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:opacity-50"
              >
                <VideoCamera size={16} weight="bold" />
                Video
              </button>
            </div>

            {ai.liveKitSession && (
              <div className="rounded-xl border border-brand-primary/20 bg-brand-primary/5 px-3 py-2">
                <Text variant="xs" weight="bold" className="truncate text-brand-primary">
                  {ai.liveKitSession.roomName}
                </Text>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                ai.newChat();
                onCloseMobile();
              }}
              disabled={ai.isLoading}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary px-4 text-sm font-black text-white shadow-glow-primary disabled:opacity-50"
            >
              <Plus size={17} weight="bold" />
              New chat
            </button>

            <section>
              <div className="mb-2 flex items-center justify-between gap-3">
                <Text variant="xs" weight="bold" className="uppercase tracking-widest text-text-muted/50">
                  Chats
                </Text>
                <Text variant="micro" className="text-text-muted/45">
                  {ai.conversations.length}
                </Text>
              </div>
              <div className="space-y-2">
                {ai.conversations.length ? (
                  ai.conversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={cn(
                        'group flex items-center gap-2 rounded-xl border px-3 py-2 transition-colors',
                        ai.activeConversationId === conversation.id
                          ? 'border-brand-primary/30 bg-brand-primary/5'
                          : 'border-transparent bg-surface/70 hover:border-border hover:bg-surface',
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          ai.selectConversation(conversation.id);
                          onCloseMobile();
                        }}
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
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-text-muted/35 opacity-100 transition-all hover:bg-error/10 hover:text-error disabled:opacity-30 lg:opacity-0 lg:group-hover:opacity-100"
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
            </section>

            {ai.context?.insights?.length ? (
              <section>
                <Text variant="xs" weight="bold" className="mb-2 uppercase tracking-widest text-text-muted/50">
                  Signals
                </Text>
                <div className="space-y-2">
                  {ai.context.insights.slice(0, 4).map((insight) => (
                    <div key={insight.id} className="flex items-center justify-between gap-3 rounded-xl bg-surface-muted/30 px-3 py-2">
                      <Text variant="xs" weight="bold" className="min-w-0 truncate">
                        {insight.label}
                      </Text>
                      <Text variant="xs" className="shrink-0 text-brand-primary" weight="black">
                        {insight.value}
                      </Text>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border/70 px-4 py-5">
            <Text variant="sm" weight="bold">Account not connected</Text>
            <Text variant="xs" className="mt-1 text-text-muted/60">
              Sign in from the chat pane.
            </Text>
          </div>
        )}
      </div>
    </div>
  );
}

function MessageRow({
  message,
  customer,
}: {
  message: AiMessage;
  customer?: { name?: string; email?: string };
}) {
  const isUser = message.role === 'user';
  const isPending = message.metadata?.mode === 'streaming' && !message.content;

  return (
    <div className={cn('flex w-full', isUser ? 'justify-end' : 'justify-start')}>
      <div className={cn('max-w-[88%] sm:max-w-[78%]', isUser ? 'text-right' : 'text-left')}>
        <div
          className={cn(
            'rounded-2xl px-4 py-3 text-sm font-semibold leading-relaxed',
            isUser
              ? 'rounded-br-md bg-brand-primary text-white'
              : 'rounded-bl-md border border-border/60 bg-surface-muted/35 text-foreground',
          )}
        >
          {isPending ? <TypingDots /> : message.content}
        </div>
        {!isUser && (
          <AiProductCards
            products={message.metadata?.productSuggestions}
            compact
            customer={customer}
          />
        )}
      </div>
    </div>
  );
}

function LoginPanel({
  email,
  password,
  error,
  isLoading,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: {
  email: string;
  password: string;
  error: string | null;
  isLoading: boolean;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <Box className="w-full max-w-md rounded-2xl border border-border/60 bg-surface p-5 shadow-sm">
      <div className="mb-5 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
          <Sparkle size={23} weight="fill" />
        </div>
        <div>
          <Heading size="5" className="font-black tracking-tight">Sinachi AI</Heading>
          <Text variant="sm" className="text-text-muted/65">Sign in</Text>
        </div>
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block">
          <Text variant="xs" weight="bold" className="mb-2 uppercase tracking-widest text-text-muted/50">Email</Text>
          <input
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold outline-none focus:border-brand-primary/60"
          />
        </label>
        <label className="block">
          <Text variant="xs" weight="bold" className="mb-2 uppercase tracking-widest text-text-muted/50">Password</Text>
          <input
            type="password"
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
            className="w-full rounded-xl border border-border bg-surface px-4 py-3 text-sm font-semibold outline-none focus:border-brand-primary/60"
          />
        </label>
        {error && <Text variant="xs" className="text-error">{error}</Text>}
        <button
          type="submit"
          disabled={isLoading}
          className="flex h-11 w-full items-center justify-center rounded-xl bg-brand-primary px-4 text-sm font-black text-white shadow-glow-primary disabled:opacity-50"
        >
          {isLoading ? 'Connecting...' : 'Continue'}
        </button>
      </form>
    </Box>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-1">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-primary/60 [animation-delay:-0.2s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-primary/60 [animation-delay:-0.1s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-primary/60" />
    </span>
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
