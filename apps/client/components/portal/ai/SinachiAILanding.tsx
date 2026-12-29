'use client';

import * as React from 'react';
import { Microphone, NotePencil, SidebarSimple, Trash, VideoCamera, X } from '@phosphor-icons/react';
import { Box, Button, Flex, Grid, HStack, Heading, Text, VStack, cn } from '@sinachi/ui';
import { usePathname } from '@/i18n/routing';
import { useSinachiAI } from '@/components/ai/useSinachiAI';
import {
  Composer,
  ConnectingState,
  FollowUps,
  MessageBubble,
  OfflineNotice,
  SuggestedPrompts,
  formatChatDate,
} from './AiChatParts';

type AiController = ReturnType<typeof useSinachiAI>;

export function SinachiAILanding() {
  const ai = useSinachiAI();
  const pathname = usePathname();
  const role = pathname.includes('/portal/doctor') ? 'doctor' : 'patient';
  const [draft, setDraft] = React.useState('');
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [ai.messages, ai.suggestions, ai.isStreaming]);

  React.useEffect(() => {
    if (!sidebarOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setSidebarOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [sidebarOpen]);

  async function send(message: string) {
    const text = message.trim();
    if (!text) return;
    setDraft('');
    await ai.sendMessage(text);
  }

  async function startLiveSession(mode: 'voice' | 'video') {
    const session = await ai.startLiveSession(mode);
    if (session?.joinUrl) window.open(session.joinUrl, '_blank', 'noopener,noreferrer');
  }

  const offline = ai.serviceStatus === 'offline';
  // The AI signs in with the portal session; until that finishes we are simply connecting.
  const connecting = !offline && !ai.isAuthenticated;
  const isEmptyChat = ai.messages.every((m) => m.id === 'welcome');
  const firstName = ai.user?.name?.split(' ')[0];

  const status = offline
    ? { label: 'Unavailable', dot: 'bg-text-muted' }
    : connecting
      ? { label: 'Connecting…', dot: 'bg-warning' }
      : { label: 'Connected to your care record', dot: 'bg-success' };

  const sidebar = (
    <ChatSidebar
      ai={ai}
      onStartLiveSession={startLiveSession}
      onClose={() => setSidebarOpen(false)}
    />
  );

  return (
    <Box className="relative h-[calc(100dvh-6rem)] min-h-[560px] overflow-hidden rounded-xl border border-border/70 bg-surface">
      <Grid className="h-full min-h-0 lg:grid-cols-[280px_minmax(0,1fr)]">
        <Box as="aside" aria-label="Conversations" className="hidden min-h-0 border-r border-border/70 lg:block">
          {sidebar}
        </Box>

        <VStack as="section" gap={0} className="min-h-0 min-w-0">
          <HStack as="header" justify="between" gap={3} px={{ initial: 4, sm: 6 }} className="h-16 shrink-0 border-b border-border/70">
            <HStack gap={3} className="min-w-0">
              <Flex
                asChild
                align="center"
                justify="center"
                className="size-9 shrink-0 rounded-lg border border-border text-text-muted transition-colors hover:text-foreground lg:hidden"
              >
                <button type="button" onClick={() => setSidebarOpen(true)} aria-label="Show conversations">
                  <SidebarSimple size={18} />
                </button>
              </Flex>
              <VStack gap={0} className="min-w-0">
                <Heading as="h1" size="6" className="truncate font-semibold">
                  Sinachi AI
                </Heading>
                <HStack gap={1.5}>
                  <span className={cn('size-1.5 shrink-0 rounded-full', status.dot)} aria-hidden />
                  <Text as="span" variant="caption" className="truncate font-normal text-text-muted">
                    {status.label}
                  </Text>
                </HStack>
              </VStack>
            </HStack>
            {ai.isAuthenticated && (
              <Button variant="outline" size="sm" onClick={ai.newChat} disabled={ai.isLoading}>
                <NotePencil size={16} aria-hidden /> New chat
              </Button>
            )}
          </HStack>

          {connecting ? (
            <Box className="min-h-0 flex-1">
              <ConnectingState />
            </Box>
          ) : offline ? (
            <>
              <Box px={{ initial: 4, sm: 6 }} py={{ initial: 8, lg: 12 }} className="min-h-0 flex-1 overflow-y-auto">
                <VStack gap={12} align="center" className="mx-auto w-full max-w-2xl">
                  <OfflineNotice onRetry={ai.retryConnection} checking={false} appointmentsHref={`/portal/${role}/appointments`} />
                  <SuggestedPrompts onPick={() => undefined} disabled hint="Available when Sinachi AI is back" />
                </VStack>
              </Box>
              <Box px={{ initial: 4, sm: 6 }} py={4} className="shrink-0 border-t border-border/70">
                <Box className="mx-auto w-full max-w-3xl">
                  <Composer id="ai-page-composer" value="" onChange={() => undefined} onSubmit={() => undefined} disabled placeholder="Sinachi AI is unavailable right now" />
                </Box>
              </Box>
            </>
          ) : (
            <>
              <Box px={{ initial: 4, sm: 6 }} py={8} className="min-h-0 flex-1 overflow-y-auto">
                <VStack gap={6} className="mx-auto w-full max-w-3xl">
                  {isEmptyChat ? (
                    <VStack gap={8} pt={{ initial: 4, lg: 12 }}>
                      <VStack gap={2}>
                        <Heading as="h2" size="4" className="font-semibold">
                          {firstName ? `How can I help, ${firstName}?` : 'How can I help today?'}
                        </Heading>
                        <Text variant="sm" className="text-text-muted">
                          Ask about results, medicines, appointments or day-to-day health. Answers use your care record.
                        </Text>
                      </VStack>
                      <SuggestedPrompts onPick={send} disabled={ai.isLoading} />
                    </VStack>
                  ) : (
                    <>
                      {ai.messages.map((message) => (
                        <MessageBubble key={message.id} message={message} customer={{ name: ai.user?.name, email: ai.user?.email }} />
                      ))}
                      {!ai.isStreaming && <FollowUps items={ai.suggestions} onPick={send} disabled={ai.isLoading} />}
                    </>
                  )}
                  <div ref={messagesEndRef} />
                </VStack>
              </Box>
              <Box px={{ initial: 4, sm: 6 }} py={4} className="shrink-0 border-t border-border/70">
                <Box className="mx-auto w-full max-w-3xl">
                  <Composer
                    id="ai-page-composer"
                    value={draft}
                    onChange={setDraft}
                    onSubmit={() => void send(draft)}
                    busy={ai.isStreaming}
                    disabled={ai.isLoading && !ai.isStreaming}
                    error={ai.error}
                  />
                </Box>
              </Box>
            </>
          )}
        </VStack>
      </Grid>

      {sidebarOpen && (
        <Box className="absolute inset-0 z-20 lg:hidden">
          <button
            type="button"
            aria-label="Close conversations"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-background/60 backdrop-blur-sm"
          />
          <Box as="aside" aria-label="Conversations" className="absolute inset-y-0 left-0 w-[min(20rem,85%)] border-r border-border bg-surface">
            {sidebar}
          </Box>
        </Box>
      )}
    </Box>
  );
}

function ChatSidebar({
  ai,
  onStartLiveSession,
  onClose,
}: {
  ai: AiController;
  onStartLiveSession: (mode: 'voice' | 'video') => void;
  onClose: () => void;
}) {
  const liveKitAvailable = ai.capabilities?.livekit.available ?? false;
  return (
    <VStack gap={0} className="h-full min-h-0">
      <HStack justify="between" gap={3} px={4} className="h-16 shrink-0 border-b border-border/70">
        <Text as="span" variant="sm" className="font-semibold text-foreground">
          Conversations
        </Text>
        <Flex
          asChild
          align="center"
          justify="center"
          className="size-8 rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-foreground lg:hidden"
        >
          <button type="button" onClick={onClose} aria-label="Close conversations">
            <X size={16} />
          </button>
        </Flex>
      </HStack>

      <Box p={2} className="min-h-0 flex-1 overflow-y-auto">
        {ai.isAuthenticated ? (
          ai.conversations.length ? (
            <VStack as="ul" gap={0.5}>
              {ai.conversations.map((conversation) => {
                const active = ai.activeConversationId === conversation.id;
                return (
                  <HStack
                    as="li"
                    key={conversation.id}
                    gap={1}
                    className={cn('group rounded-lg transition-colors', active ? 'bg-surface-muted' : 'hover:bg-surface-muted/60')}
                  >
                    <VStack
                      asChild
                      gap={0}
                      px={3}
                      py={2}
                      className="min-w-0 flex-1 text-left"
                    >
                      <button
                        type="button"
                        aria-current={active ? 'true' : undefined}
                        onClick={() => {
                          ai.selectConversation(conversation.id);
                          onClose();
                        }}
                      >
                        <Text as="span" variant="sm" className={cn('truncate', active ? 'font-medium text-foreground' : 'text-text-medium')}>
                          {conversation.title || 'Untitled chat'}
                        </Text>
                        <Text as="span" variant="caption" className="font-normal text-text-muted">
                          {formatChatDate(conversation.updatedAt)}
                        </Text>
                      </button>
                    </VStack>
                    <Flex
                      asChild
                      align="center"
                      justify="center"
                      className="mr-1 size-8 shrink-0 rounded-md text-text-muted transition-colors hover:bg-error/10 hover:text-error focus-visible:opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
                    >
                      <button
                        type="button"
                        onClick={() => ai.deleteConversation(conversation.id)}
                        disabled={ai.isLoading}
                        aria-label={`Delete “${conversation.title || 'Untitled chat'}”`}
                      >
                        <Trash size={14} />
                      </button>
                    </Flex>
                  </HStack>
                );
              })}
            </VStack>
          ) : (
            <Text variant="sm" className="px-3 py-4 text-text-muted">
              No saved chats yet. Your conversations will appear here.
            </Text>
          )
        ) : (
          <Text variant="sm" className="px-3 py-4 text-text-muted">
            {ai.serviceStatus === 'offline'
              ? 'Past conversations will be back when Sinachi AI reconnects.'
              : 'Loading your conversations…'}
          </Text>
        )}
      </Box>

      {liveKitAvailable && (
        <Grid cols={2} gap={2} p={3} className="shrink-0 border-t border-border/70">
          <Button variant="outline" size="sm" onClick={() => onStartLiveSession('voice')} disabled={ai.isLoading}>
            <Microphone size={16} aria-hidden /> Voice
          </Button>
          <Button variant="outline" size="sm" onClick={() => onStartLiveSession('video')} disabled={ai.isLoading}>
            <VideoCamera size={16} aria-hidden /> Video
          </Button>
        </Grid>
      )}
    </VStack>
  );
}
