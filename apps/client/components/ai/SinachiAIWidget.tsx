"use client";

import * as React from 'react';
import {
  ChatTeardropText,
  CircleNotch,
  DotsThree,
  Lightning,
  MagnifyingGlass,
  Microphone,
  PaperPlaneRight,
  Plus,
  Pulse,
  Sparkle,
  Trash,
  TrendUp,
  User,
  VideoCamera,
  X,
} from '@phosphor-icons/react';
import type { IconProps } from '@phosphor-icons/react';
import { Heading, Text, cn } from '@sinachi/ui';
import { useSinachiAI } from './useSinachiAI';
import { AiProductCards } from './AiProductCards';
import type { AiMessage } from '@/lib/ai/types';

function SinachiAILogo({
  className,
  variant = 'gradient',
}: {
  className?: string;
  variant?: 'gradient' | 'white';
}) {
  return (
    <div className={cn('relative flex items-center justify-center translate-y-[-1px]', className)}>
      {variant === 'gradient' && (
        <div className="absolute inset-0 bg-brand-primary/20 blur-[12px] rounded-full animate-pulse" />
      )}

      <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full relative z-10 drop-shadow-sm">
        <path
          d="M12 3C12 7.97056 16.0294 12 21 12C16.0294 12 12 16.0294 12 21C12 16.0294 7.97056 12 3 12C7.97056 12 12 7.97056 12 3Z"
          fill={variant === 'white' ? 'white' : 'url(#ai-gradient)'}
        />
        <defs>
          <linearGradient id="ai-gradient" x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
            <stop stopColor="#006D77" />
            <stop offset="0.5" stopColor="#83C5BE" />
            <stop offset="1" stopColor="#FF6B6B" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}

export function SinachiAIWidget() {
  const ai = useSinachiAI();
  const [isOpen, setIsOpen] = React.useState(false);
  const [showPreview, setShowPreview] = React.useState(false);
  const [email, setEmail] = React.useState('ashley@sinachi.com');
  const [password, setPassword] = React.useState('demo1234');
  const [draft, setDraft] = React.useState('');
  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [ai.messages, ai.isStreaming, isOpen]);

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

  const insights = ai.context?.insights ?? [
    { id: 'risk', label: 'Risk assessment', value: 'Sign in', tone: 'info' as const },
    { id: 'records', label: 'Care record', value: 'Ready', tone: 'success' as const },
    { id: 'support', label: 'Care guidance', value: 'Available', tone: 'warning' as const },
  ];
  const liveKitAvailable = ai.capabilities?.livekit.available ?? false;

  return (
    <div className="fixed inset-0 z-[100] pointer-events-none">
      {isOpen && (
        <button
          type="button"
          aria-label="Close Sinachi AI overlay"
          onClick={() => setIsOpen(false)}
          className="pointer-events-auto fixed inset-0 bg-background/45 backdrop-blur-[2px] transition-opacity"
        />
      )}

      <div className="absolute bottom-8 right-8 flex flex-col items-end gap-5">
        {!isOpen && showPreview && (
        <div className="pointer-events-auto transform animate-in fade-in zoom-in-95 slide-in-from-bottom-6 duration-500 ease-out-quint origin-bottom-right">
          <div className="w-[340px] bg-zinc-900 border border-white/10 rounded-[32px] p-7 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/10 to-transparent opacity-50 transition-opacity group-hover:opacity-100" />
            <div className="flex items-center gap-3 mb-5 relative z-10">
              <div className="w-9 h-9 rounded-xl bg-brand-primary/20 flex items-center justify-center text-brand-primary shadow-glow-primary animate-pulse">
                <Sparkle size={20} weight="fill" />
              </div>
              <div>
                <Heading size="6" className="text-white text-sm font-black tracking-tight">Sinachi AI Advisor</Heading>
                <Text variant="micro" className="text-white/30">
                  {ai.isAuthenticated ? 'Care record connected' : 'Account sign-in ready'}
                </Text>
              </div>
            </div>

            <Text className="text-white/70 text-xs leading-relaxed mb-6 font-medium">
              {ai.isAuthenticated
                ? 'Ask about appointments, diagnoses, fatigue, and care preparation.'
                : 'Sign in to connect your Sinachi care record.'}
            </Text>

            <div className="flex flex-col gap-2.5 mb-7 relative z-10">
              {insights.slice(0, 3).map((insight, index) => (
                <QuickInsight
                  key={insight.id}
                  icon={index === 0 ? TrendUp : index === 1 ? Pulse : Lightning}
                  label={insight.label}
                  value={insight.value}
                  color={toneToColor(insight.tone)}
                />
              ))}
            </div>

            <div className="absolute bottom-[-6px] right-8 w-3 h-3 bg-zinc-900 rotate-45 border-r border-b border-white/10" />
          </div>
        </div>
        )}

        {isOpen && (
        <div className="pointer-events-auto w-[440px] max-w-[95vw] h-[680px] max-h-[85vh] bg-surface border border-border/80 rounded-[40px] shadow-premium flex flex-col overflow-hidden animate-in fade-in zoom-in-95 slide-in-from-bottom-12 duration-700 ease-out-quint ring-1 ring-black/5">
          <div className="p-7 border-b border-border/60 flex items-center justify-between bg-surface-muted/30 backdrop-blur-md">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-brand-primary/10 flex items-center justify-center shadow-inner overflow-hidden">
                <SinachiAILogo className="w-9 h-9" />
              </div>
              <div>
                <Heading size="6" className="text-base font-black text-foreground tracking-tight">Sinachi AI</Heading>
                <div className="flex items-center gap-2">
                  <div className={cn('w-2 h-2 rounded-full', ai.isAuthenticated ? 'bg-success animate-pulse' : 'bg-text-muted/30')} />
                  <Text variant="xs" weight="black" className="opacity-40 uppercase tracking-widest">
                    {ai.isAuthenticated ? 'Records Connected' : 'Sign in required'}
                  </Text>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" title="Search" className="p-2.5 hover:bg-surface rounded-xl text-text-muted/40 transition-all">
                <MagnifyingGlass size={20} />
              </button>
              {ai.isAuthenticated && (
                <button type="button" title="New chat" onClick={ai.newChat} className="p-2.5 hover:bg-surface rounded-xl text-text-muted/40 transition-all">
                  <Plus size={20} weight="bold" />
                </button>
              )}
              <button type="button" title="More" className="p-2.5 hover:bg-surface rounded-xl text-text-muted/40 transition-all">
                <DotsThree size={20} weight="bold" />
              </button>
              <button
                type="button"
                title="Close"
                onClick={() => setIsOpen(false)}
                className="p-2.5 hover:bg-surface rounded-xl text-text-muted/40 transition-all hover:text-error ml-2"
              >
                <X size={22} weight="bold" />
              </button>
            </div>
          </div>

          {ai.isAuthenticated ? (
            <>
              <div className="px-6 py-4 border-b border-border/50 bg-surface/70">
                <Text variant="xs" weight="bold" className="text-text-muted/60 uppercase tracking-widest">
                  {ai.user?.name} · {ai.context?.patient.bloodType} · {ai.conversations.length} saved chat{ai.conversations.length === 1 ? '' : 's'}
                </Text>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => startLiveSession('voice')}
                    disabled={ai.isLoading || !liveKitAvailable}
                    title={liveKitAvailable ? 'Start voice session' : 'Voice service is not connected yet'}
                    className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-black transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:opacity-50"
                  >
                    <Microphone size={15} weight="bold" />
                    Voice
                  </button>
                  <button
                    type="button"
                    onClick={() => startLiveSession('video')}
                    disabled={ai.isLoading || !liveKitAvailable}
                    title={liveKitAvailable ? 'Start video session' : 'Video service is not connected yet'}
                    className="flex items-center justify-center gap-2 rounded-xl border border-border bg-surface px-3 py-2 text-xs font-black transition-colors hover:border-brand-primary/50 hover:text-brand-primary disabled:opacity-50"
                  >
                    <VideoCamera size={15} weight="bold" />
                    Video
                  </button>
                </div>
                {!liveKitAvailable && (
                  <Text variant="micro" className="mt-2 block text-text-muted/45">
                    Voice and video appear when the LiveKit service is connected.
                  </Text>
                )}
                <div className="mt-4 flex items-center justify-between gap-3">
                  <Text variant="xs" weight="bold" className="text-text-muted/50 uppercase tracking-widest">
                    Chat history
                  </Text>
                  <button
                    type="button"
                    onClick={ai.newChat}
                    className="flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[11px] font-black text-text-muted/70 transition-colors hover:border-brand-primary/50 hover:text-brand-primary"
                  >
                    <Plus size={13} weight="bold" />
                    New
                  </button>
                </div>
                <div className="mt-2 max-h-28 overflow-y-auto pr-1 custom-scrollbar">
                  {ai.conversations.length ? (
                    <div className="flex flex-col gap-1.5">
                      {ai.conversations.map((conversation) => (
                        <div
                          key={conversation.id}
                          className={cn(
                            'group flex items-center gap-2 rounded-xl border px-2 py-2 transition-colors',
                            ai.activeConversationId === conversation.id
                              ? 'border-brand-primary/30 bg-brand-primary/5'
                              : 'border-transparent hover:border-border hover:bg-surface',
                          )}
                        >
                          <button
                            type="button"
                            onClick={() => ai.selectConversation(conversation.id)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            <ChatTeardropText size={15} weight="bold" className="shrink-0 text-text-muted/45" />
                            <span className="truncate text-xs font-black text-foreground/75">
                              {conversation.title || 'Untitled chat'}
                            </span>
                          </button>
                          <button
                            type="button"
                            title="Delete chat"
                            disabled={ai.isLoading}
                            onClick={() => ai.deleteConversation(conversation.id)}
                            className="shrink-0 rounded-lg p-1.5 text-text-muted/35 opacity-0 transition-all hover:bg-error/10 hover:text-error group-hover:opacity-100 disabled:opacity-30"
                          >
                            <Trash size={14} weight="bold" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <Text variant="xs" className="text-text-muted/45">
                      No saved chats yet.
                    </Text>
                  )}
                </div>
              </div>

              <div className="flex-1 p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar bg-surface/50">
                {ai.messages.map((message) => (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    customer={{ name: ai.user?.name, email: ai.user?.email }}
                  />
                ))}
                {ai.isLoading && !ai.isStreaming && (
                  <div className="flex gap-3 items-center text-text-muted/50">
                    <CircleNotch className="animate-spin" size={18} weight="bold" />
                    <Text variant="sm" weight="semibold">Reviewing your care record...</Text>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form onSubmit={submitMessage} className="p-7 pt-4 bg-surface/50 backdrop-blur-sm">
                {ai.error && <Text variant="xs" className="text-error mb-3">{ai.error}</Text>}
                <div className="flex items-center bg-surface border border-border-60 overflow-hidden rounded-[2rem] pl-6 pr-3 py-3 group focus-within:border-brand-primary/50 focus-within:ring-4 focus-within:ring-brand-primary/5 transition-all shadow-premium">
                  <input
                    type="text"
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    disabled={ai.isLoading}
                    placeholder={ai.isStreaming ? 'Sinachi AI is replying...' : 'Ask about your care record...'}
                    className="bg-transparent border-none outline-none text-sm text-foreground placeholder:text-text-muted/30 w-full font-bold disabled:opacity-60"
                  />
                  <button type="submit" disabled={ai.isLoading || !draft.trim()} className="bg-brand-primary p-4 rounded-[1.25rem] text-white shadow-glow-primary hover:scale-[1.05] active:scale-95 transition-all disabled:opacity-50">
                    {ai.isStreaming ? <CircleNotch className="animate-spin" size={22} weight="bold" /> : <PaperPlaneRight size={22} weight="fill" />}
                  </button>
                </div>
              </form>
            </>
          ) : (
            <form onSubmit={submitLogin} className="flex-1 p-7 flex flex-col justify-center gap-4 bg-surface/50">
              <div className="mb-2">
                <Heading size="5" className="font-black tracking-tight">Connect account</Heading>
                <Text variant="sm" className="text-text-muted/70 mt-2">
                  Sign in to load your patient context.
                </Text>
              </div>
              <label className="flex flex-col gap-2">
                <Text variant="xs" weight="bold" className="uppercase tracking-widest text-text-muted/50">Email</Text>
                <input value={email} onChange={(event) => setEmail(event.target.value)} className="rounded-2xl border border-border bg-surface px-4 py-3 text-sm font-semibold outline-none focus:border-brand-primary/60" />
              </label>
              <label className="flex flex-col gap-2">
                <Text variant="xs" weight="bold" className="uppercase tracking-widest text-text-muted/50">Password</Text>
                <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} className="rounded-2xl border border-border bg-surface px-4 py-3 text-sm font-semibold outline-none focus:border-brand-primary/60" />
              </label>
              {ai.error && <Text variant="xs" className="text-error">{ai.error}</Text>}
              <button type="submit" disabled={ai.isLoading} className="mt-2 rounded-2xl bg-brand-primary px-5 py-3 text-sm font-black text-white shadow-glow-primary transition-all hover:scale-[1.01] disabled:opacity-50">
                {ai.isLoading ? 'Connecting...' : 'Sign in to Sinachi AI'}
              </button>
            </form>
          )}
        </div>
        )}

        <button
        type="button"
        className="pointer-events-auto"
        onMouseEnter={() => !isOpen && setShowPreview(true)}
        onMouseLeave={() => setShowPreview(false)}
        onClick={() => setIsOpen(!isOpen)}
        title="Open Sinachi AI"
      >
        <div className={cn(
          'w-16 h-16 rounded-[24px] flex items-center justify-center relative transition-all duration-700 hover:scale-110 active:scale-90 overflow-hidden group',
          isOpen ? 'bg-surface shadow-premium rotate-90' : 'bg-gradient-to-br from-[#006D77] via-[#83C5BE] to-[#FF6B6B] shadow-glow-primary animate-gradient',
        )}>
          {isOpen ? (
            <X size={26} weight="bold" className="text-brand-primary" />
          ) : (
            <>
              <SinachiAILogo variant="white" className="w-10 h-10 relative z-10 transition-transform duration-500 group-hover:scale-125" />
              <div className="absolute inset-0 bg-white/30 blur-[20px] animate-pulse rounded-[24px] transition-opacity group-hover:opacity-0" />
            </>
          )}
        </div>
        </button>
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  customer,
}: {
  message: AiMessage;
  customer?: { name?: string; email?: string };
}) {
  const isUser = message.role === 'user';
  const isPending = message.metadata?.mode === 'streaming' && !message.content;
  return (
    <div className={cn('flex gap-4 items-start max-w-[92%]', isUser ? '' : 'ml-auto flex-row-reverse')}>
      <div className={cn('w-8 h-8 rounded-lg border border-border flex items-center justify-center shrink-0', isUser ? 'bg-surface-muted' : 'bg-brand-primary/10')}>
        {isUser ? <User size={16} weight="bold" className="text-text-muted/40" /> : <SinachiAILogo className="w-6 h-6" />}
      </div>
      <div className={cn('flex flex-col gap-2', isUser ? '' : 'items-end text-right')}>
        <Text variant="xs" weight="bold" className={isUser ? 'text-foreground' : 'text-brand-primary'}>
          {isUser ? 'You' : 'Sinachi AI'}
        </Text>
        <div className={cn('p-4 rounded-2xl border text-sm font-semibold leading-relaxed', isUser ? 'bg-surface-muted/50 border-border/40 rounded-tl-none' : 'bg-brand-primary/5 border-brand-primary/10 rounded-tr-none')}>
          {isPending ? <TypingDots /> : message.content}
        </div>
        {!isUser && (
          <AiProductCards products={message.metadata?.productSuggestions} compact align="right" customer={customer} />
        )}
      </div>
    </div>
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

function QuickInsight({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ComponentType<IconProps>;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between p-3.5 rounded-2xl bg-white/5 border border-white/5 group hover:bg-white/10 transition-all">
      <div className="flex items-center gap-3">
        <div className={cn('p-1.5 rounded-lg bg-white/5', color)}>
          <Icon size={14} weight="bold" />
        </div>
        <Text variant="micro" className="text-white/40">{label}</Text>
      </div>
      <Text variant="micro" className={cn('tracking-widest', color)}>{value}</Text>
    </div>
  );
}

function toneToColor(tone: 'success' | 'warning' | 'info') {
  if (tone === 'success') return 'text-success';
  if (tone === 'warning') return 'text-brand-accent';
  return 'text-brand-primary';
}
