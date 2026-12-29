'use client';

/**
 * Shared Sinachi AI chat pieces used by the full page and the floating widget:
 * message bubbles, composer, suggested prompts, and the connecting / offline states.
 */

import * as React from 'react';
import {
  ArrowClockwise,
  ArrowUp,
  CircleNotch,
  CloudSlash,
  Sparkle,
} from '@phosphor-icons/react';
import { Box, Button, Flex, Grid, HStack, Heading, Text, VStack, cn } from '@sinachi/ui';
import { Link } from '@/i18n/routing';
import { AiProductCards } from '@/components/ai/AiProductCards';
import type { AiMessage } from '@/lib/ai/types';

export const SUGGESTED_PROMPTS = [
  { title: 'Explain my latest lab results', detail: 'In plain language, with what to ask my doctor' },
  { title: 'Prepare me for my next visit', detail: 'Questions to ask and what to bring' },
  { title: 'Can I take ibuprofen with my BP medicine?', detail: 'Check a medication interaction' },
  { title: 'Plan a low-salt week of meals', detail: 'Nigerian dishes, simple to cook' },
] as const;

// ─── Messages ────────────────────────────────────────────────────────────────

export function AiAvatar({ className }: { className?: string }) {
  return (
    <Flex
      align="center"
      justify="center"
      aria-hidden
      className={cn('size-6 shrink-0 rounded-full bg-brand-primary/10 text-brand-primary', className)}
    >
      <Sparkle size={13} weight="fill" />
    </Flex>
  );
}

/** Inline **bold** and *italic* only — replies are plain text with light emphasis. */
function renderInline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-semibold text-foreground">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.length > 2 && part.startsWith('*') && part.endsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>;
    return part;
  });
}

type Block = { kind: 'p'; lines: string[] } | { kind: 'ul'; items: string[] };

/** Paragraphs, "- " bullet lists and inline emphasis. Anything else renders as text. */
export function RichText({ content }: { content: string }) {
  const blocks: Block[] = [];
  for (const raw of content.split('\n')) {
    const line = raw.trimEnd();
    const last = blocks[blocks.length - 1];
    if (!line.trim()) {
      blocks.push({ kind: 'p', lines: [] });
      continue;
    }
    const bullet = /^\s*[-•]\s+(.*)$/.exec(line);
    if (bullet) {
      if (last?.kind === 'ul') last.items.push(bullet[1]);
      else blocks.push({ kind: 'ul', items: [bullet[1]] });
    } else if (last?.kind === 'p') {
      last.lines.push(line);
    } else {
      blocks.push({ kind: 'p', lines: [line] });
    }
  }

  return (
    <VStack gap={3} className="text-sm leading-6 text-text-medium">
      {blocks.map((block, index) =>
        block.kind === 'ul' ? (
          <VStack as="ul" key={index} gap={1} className="list-disc pl-5 marker:text-text-muted">
            {block.items.map((item, itemIndex) => (
              <Box as="li" key={itemIndex} className="pl-0.5">
                {renderInline(item)}
              </Box>
            ))}
          </VStack>
        ) : block.lines.length ? (
          <Text as="p" key={index} variant="sm" className="leading-6 text-inherit">
            {block.lines.map((line, lineIndex) => (
              <React.Fragment key={lineIndex}>
                {lineIndex > 0 && <br />}
                {renderInline(line)}
              </React.Fragment>
            ))}
          </Text>
        ) : null,
      )}
    </VStack>
  );
}

export function MessageBubble({
  message,
  customer,
}: {
  message: AiMessage;
  customer?: { name?: string; email?: string };
}) {
  const isUser = message.role === 'user';
  const isPending = message.metadata?.mode === 'streaming' && !message.content;

  if (isUser) {
    return (
      <Flex justify="end" className="w-full">
        <Box px={4} py={2} className="max-w-[80%] whitespace-pre-wrap rounded-2xl bg-surface-muted text-sm leading-6 text-foreground">
          {message.content}
        </Box>
      </Flex>
    );
  }

  return (
    <HStack gap={3} align="start" className="w-full">
      <AiAvatar />
      <VStack gap={3} className="min-w-0 flex-1">
        {isPending ? <TypingDots /> : <RichText content={message.content} />}
        <AiProductCards products={message.metadata?.productSuggestions} compact customer={customer} />
      </VStack>
    </HStack>
  );
}

/** Follow-up questions the assistant suggests after its latest reply. */
export function FollowUps({ items, onPick, disabled }: { items: string[]; onPick: (prompt: string) => void; disabled?: boolean }) {
  if (!items.length) return null;
  return (
    <HStack gap={2} wrap="wrap" className="pl-9">
      {items.map((item) => (
        <HStack
          asChild
          key={item}
          className="h-8 rounded-full border border-border bg-surface px-3 text-[13px] text-text-medium transition-colors hover:border-brand-primary/40 hover:text-foreground disabled:opacity-50"
        >
          <button type="button" disabled={disabled} onClick={() => onPick(item)}>
            {item}
          </button>
        </HStack>
      ))}
    </HStack>
  );
}

export function TypingDots() {
  return (
    <HStack as="span" inline gap={1} className="h-6" aria-label="Sinachi AI is typing">
      <span className="size-1.5 animate-bounce rounded-full bg-text-muted [animation-delay:-0.2s]" />
      <span className="size-1.5 animate-bounce rounded-full bg-text-muted [animation-delay:-0.1s]" />
      <span className="size-1.5 animate-bounce rounded-full bg-text-muted" />
    </HStack>
  );
}

// ─── Composer ────────────────────────────────────────────────────────────────

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled?: boolean;
  busy?: boolean;
  placeholder?: string;
  error?: string | null;
  id: string;
}

export function Composer({ value, onChange, onSubmit, disabled, busy, placeholder = 'Ask about your health, records or appointments', error, id }: ComposerProps) {
  const ref = React.useRef<HTMLTextAreaElement | null>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [value]);

  const canSend = !disabled && !busy && value.trim().length > 0;

  return (
    <VStack asChild gap={2}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (canSend) onSubmit();
        }}
      >
        {error && (
          <Text variant="caption" role="alert" className="text-error">
            {error}
          </Text>
        )}
        <HStack
          gap={2}
          align="end"
          p={2}
          className={cn(
            'rounded-xl border border-border bg-surface transition-colors focus-within:border-brand-primary/60',
            disabled && 'bg-surface-muted/60',
          )}
        >
          <label htmlFor={id} className="sr-only">
            Message Sinachi AI
          </label>
          <textarea
            ref={ref}
            id={id}
            rows={1}
            value={value}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                if (canSend) onSubmit();
              }
            }}
            placeholder={busy ? 'Sinachi AI is replying…' : placeholder}
            className="max-h-40 min-h-9 flex-1 resize-none bg-transparent px-2 py-2 text-sm text-foreground outline-none placeholder:text-text-muted disabled:cursor-not-allowed"
          />
          <Flex
            asChild
            align="center"
            justify="center"
            className="size-9 shrink-0 rounded-lg bg-brand-primary text-white transition-opacity hover:bg-brand-primary-hover disabled:opacity-40"
          >
            <button type="submit" disabled={!canSend} aria-label="Send message">
              {busy ? <CircleNotch size={16} weight="bold" className="animate-spin" /> : <ArrowUp size={16} weight="bold" />}
            </button>
          </Flex>
        </HStack>
        <Text variant="caption" className="text-center font-normal text-text-muted">
          Sinachi AI can make mistakes and is not for emergencies.
        </Text>
      </form>
    </VStack>
  );
}

// ─── Suggested prompts ───────────────────────────────────────────────────────

export function SuggestedPrompts({
  onPick,
  disabled,
  hint,
  columns = 2,
}: {
  onPick: (prompt: string) => void;
  disabled?: boolean;
  hint?: string;
  columns?: 1 | 2;
}) {
  return (
    <VStack gap={2.5} className="w-full">
      <HStack justify="between" gap={3}>
        <Text as="span" variant="sm" className="font-medium text-text-muted">
          Try asking
        </Text>
        {disabled && hint && (
          <Text as="span" variant="caption" className="text-text-muted">
            {hint}
          </Text>
        )}
      </HStack>
      <Grid cols={columns === 2 ? { initial: 1, sm: 2 } : 1} gap={2}>
        {SUGGESTED_PROMPTS.map((prompt) => (
          <VStack
            asChild
            key={prompt.title}
            gap={0.5}
            px={3.5}
            py={3}
            className={cn(
              'rounded-xl border border-border/70 bg-surface text-left transition-colors',
              disabled ? 'cursor-not-allowed opacity-60' : 'hover:border-brand-primary/40 hover:bg-surface-muted/50',
            )}
          >
            <button
              type="button"
              disabled={disabled}
              title={disabled ? hint : undefined}
              onClick={() => onPick(prompt.title)}
            >
              <Text as="span" variant="sm" className="font-medium text-foreground">
                {prompt.title}
              </Text>
              <Text as="span" variant="caption" className="font-normal text-text-muted">
                {prompt.detail}
              </Text>
            </button>
          </VStack>
        ))}
      </Grid>
    </VStack>
  );
}

// ─── States ──────────────────────────────────────────────────────────────────

export function ConnectingState({ label = 'Connecting to Sinachi AI…' }: { label?: string }) {
  return (
    <VStack gap={3} align="center" justify="center" py={16} className="h-full text-center" role="status">
      <CircleNotch size={22} className="animate-spin text-text-muted" aria-hidden />
      <Text variant="sm" className="text-text-muted">
        {label}
      </Text>
    </VStack>
  );
}

export function OfflineNotice({
  onRetry,
  checking,
  compact,
  appointmentsHref,
}: {
  onRetry: () => void;
  checking: boolean;
  compact?: boolean;
  appointmentsHref: string;
}) {
  const links = [
    { href: `${appointmentsHref}?appointment=new`, label: 'Book an appointment' },
    { href: '/portal/patient/records', label: 'View records' },
    { href: '/portal/help', label: 'Help centre' },
  ];
  return (
    <VStack gap={compact ? 4 : 6} align="center" className="w-full max-w-md text-center">
      <Flex align="center" justify="center" className="size-12 rounded-full bg-surface-muted text-text-muted">
        <CloudSlash size={22} aria-hidden />
      </Flex>
      <VStack gap={2} align="center">
        <Heading as="h2" size={compact ? '6' : '5'} className="font-semibold">
          Sinachi AI is unavailable right now
        </Heading>
        <Text variant="sm" className="text-pretty text-text-muted">
          We can’t reach the assistant service at the moment. Your records, appointments and messages are not affected — try
          again in a minute.
        </Text>
      </VStack>
      <Button variant="outline" size="sm" onClick={onRetry} disabled={checking} aria-live="polite">
        {checking ? <CircleNotch size={16} className="animate-spin" aria-hidden /> : <ArrowClockwise size={16} aria-hidden />}
        {checking ? 'Checking…' : 'Try again'}
      </Button>
      {!compact && (
        <HStack gap={2} justify="center" wrap="wrap">
          <Text as="span" variant="sm" className="text-text-muted">
            Meanwhile:
          </Text>
          {links.map(({ href, label }, index) => (
            <React.Fragment key={label}>
              {index > 0 && (
                <span className="text-text-muted" aria-hidden>
                  ·
                </span>
              )}
              <Link href={href} className="text-sm font-medium text-brand-primary hover:underline">
                {label}
              </Link>
            </React.Fragment>
          ))}
        </HStack>
      )}
    </VStack>
  );
}

/** Short relative-ish label for a conversation timestamp (client-only data). */
export function formatChatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${date.getDate()} ${months[date.getMonth()]}`;
}
