'use client';

import * as React from 'react';
import { ArrowsOutSimple, ClockCounterClockwise, NotePencil, Sparkle, X } from '@phosphor-icons/react';
import {
  Box,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Flex,
  HStack,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import { Link, usePathname } from '@/i18n/routing';
import { useSinachiAI } from './useSinachiAI';
import {
  Composer,
  ConnectingState,
  FollowUps,
  MessageBubble,
  OfflineNotice,
  SuggestedPrompts,
  formatChatDate,
} from '@/components/portal/ai/AiChatParts';

/**
 * Floating Sinachi AI assistant: a small round launcher and a compact chat panel.
 * Shares its chat pieces (and states) with the full Sinachi AI page.
 */
export function SinachiAIWidget() {
  const ai = useSinachiAI();
  const pathname = usePathname();
  const role = pathname.includes('/portal/doctor') ? 'doctor' : 'patient';
  const [isOpen, setIsOpen] = React.useState(false);
  const [draft, setDraft] = React.useState('');
  const messagesEndRef = React.useRef<HTMLDivElement | null>(null);
  const launcherRef = React.useRef<HTMLButtonElement | null>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [ai.messages, ai.suggestions, ai.isStreaming, isOpen]);

  React.useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        launcherRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  async function send(message: string) {
    const text = message.trim();
    if (!text) return;
    setDraft('');
    await ai.sendMessage(text);
  }

  const offline = ai.serviceStatus === 'offline';
  // The AI signs in with the portal session; until that finishes we are simply connecting.
  const connecting = !offline && !ai.isAuthenticated;
  const isEmptyChat = ai.messages.every((m) => m.id === 'welcome');
  const statusLabel = offline ? 'Unavailable' : connecting ? 'Connecting…' : 'Connected';
  const statusDot = offline ? 'bg-text-muted' : connecting ? 'bg-warning' : 'bg-success';

  return (
    <>
      {isOpen && (
        <VStack
          role="dialog"
          aria-label="Sinachi AI assistant"
          gap={0}
          className="fixed inset-0 z-[100] bg-surface sm:inset-auto sm:bottom-20 sm:right-6 sm:h-[min(600px,calc(100dvh-8rem))] sm:w-[400px] sm:overflow-hidden sm:rounded-xl sm:border sm:border-border/80 sm:shadow-[0_12px_40px_-12px_rgba(15,23,42,0.25)]"
        >
          <HStack justify="between" gap={2} pl={4} pr={2} className="h-14 shrink-0 border-b border-border/70">
            <VStack gap={0} className="min-w-0">
              <Text as="span" variant="sm" className="font-semibold text-foreground">
                Sinachi AI
              </Text>
              <HStack gap={1.5}>
                <span className={cn('size-1.5 rounded-full', statusDot)} aria-hidden />
                <Text as="span" variant="caption" className="font-normal text-text-muted">
                  {statusLabel}
                </Text>
              </HStack>
            </VStack>
            <HStack gap={0.5}>
              {ai.isAuthenticated && ai.conversations.length > 0 && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <IconButton label="Chat history">
                      <ClockCounterClockwise size={18} />
                    </IconButton>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="z-[110] w-64">
                    <Text as="div" variant="caption" className="px-2 py-1.5 font-medium text-text-muted">
                      Recent chats
                    </Text>
                    {ai.conversations.slice(0, 8).map((conversation) => (
                      <DropdownMenuItem key={conversation.id} onSelect={() => ai.selectConversation(conversation.id)} className="justify-between gap-3">
                        <span className="truncate">{conversation.title || 'Untitled chat'}</span>
                        <span className="shrink-0 text-xs text-text-muted">{formatChatDate(conversation.updatedAt)}</span>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
              {ai.isAuthenticated && (
                <IconButton label="New chat" onClick={ai.newChat}>
                  <NotePencil size={18} />
                </IconButton>
              )}
              <Flex
                asChild
                align="center"
                justify="center"
                className="size-9 rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                <Link href={`/portal/${role}/ai`} aria-label="Open Sinachi AI full page" onClick={() => setIsOpen(false)}>
                  <ArrowsOutSimple size={18} />
                </Link>
              </Flex>
              <IconButton
                label="Close Sinachi AI"
                onClick={() => {
                  setIsOpen(false);
                  launcherRef.current?.focus();
                }}
              >
                <X size={18} />
              </IconButton>
            </HStack>
          </HStack>

          {connecting ? (
            <Box className="min-h-0 flex-1">
              <ConnectingState />
            </Box>
          ) : offline ? (
            <VStack gap={6} align="center" justify="center" px={5} py={8} className="min-h-0 flex-1 overflow-y-auto">
              <OfflineNotice compact onRetry={ai.retryConnection} checking={false} appointmentsHref={`/portal/${role}/appointments`} />
            </VStack>
          ) : (
            <>
              <Box px={4} py={5} className="min-h-0 flex-1 overflow-y-auto">
                <VStack gap={5}>
                  {isEmptyChat ? (
                    <VStack gap={5}>
                      <VStack gap={1}>
                        <Text variant="sm" className="font-medium text-foreground">
                          Hi{ai.user?.name ? ` ${ai.user.name.split(' ')[0]}` : ''}, how can I help?
                        </Text>
                        <Text variant="sm" className="text-text-muted">
                          Ask about your results, medicines or appointments.
                        </Text>
                      </VStack>
                      <SuggestedPrompts columns={1} onPick={send} disabled={ai.isLoading} />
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
              <Box px={3} pt={2} pb={3} className="shrink-0 border-t border-border/70">
                <Composer
                  id="ai-widget-composer"
                  value={draft}
                  onChange={setDraft}
                  onSubmit={() => void send(draft)}
                  busy={ai.isStreaming}
                  disabled={ai.isLoading && !ai.isStreaming}
                  error={ai.error}
                  placeholder="Ask Sinachi AI"
                />
              </Box>
            </>
          )}
        </VStack>
      )}

      <Flex
        asChild
        align="center"
        justify="center"
        className={cn(
          'fixed bottom-6 right-6 z-[100] size-12 rounded-full bg-brand-primary text-white transition-colors hover:bg-brand-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          isOpen && 'max-sm:hidden',
        )}
      >
        <button
          ref={launcherRef}
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-expanded={isOpen}
          aria-label={isOpen ? 'Close Sinachi AI' : 'Open Sinachi AI'}
        >
          {isOpen ? <X size={20} weight="bold" /> : <Sparkle size={20} weight="fill" />}
        </button>
      </Flex>
    </>
  );
}

const IconButton = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement> & { label: string }>(
  ({ label, className, children, ...props }, ref) => (
    <Flex
      asChild
      align="center"
      justify="center"
      className={cn('size-9 rounded-lg text-text-muted transition-colors hover:bg-surface-muted hover:text-foreground', className)}
    >
      <button ref={ref} type="button" aria-label={label} title={label} {...props}>
        {children}
      </button>
    </Flex>
  ),
);
IconButton.displayName = 'IconButton';
