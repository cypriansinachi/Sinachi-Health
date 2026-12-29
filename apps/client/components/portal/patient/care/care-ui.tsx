'use client';

/**
 * Small, page-agnostic pieces shared by the patient care pages and the Care
 * Market. Everything composes the `@sinachi/ui` primitives and `PortalKit`.
 */

import * as React from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { CheckCircle, Info, MagnifyingGlass, WarningCircle } from '@phosphor-icons/react';
import { Box, HStack, Input, Text, VStack, cn } from '@sinachi/ui';

// ─── Deterministic formatting (identical on server and client) ──────────────

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** "2026-12-12" → "12 Dec 2026" */
export function formatDay(iso: string, { year = true }: { year?: boolean } = {}) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}${year ? ` ${y}` : ''}`;
}

/** "2026-12-12" → "December 2026" */
export function formatMonth(iso: string) {
  const [y, m] = iso.split('-').map(Number);
  return `${MONTHS_LONG[m - 1]} ${y}`;
}

/** Group thousands without `Intl` (ICU data differs between Node and browsers). */
export function formatCount(value: number) {
  return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// ─── Inline bits ─────────────────────────────────────────────────────────────

/** Quiet neutral tag. Use sparingly — two per card at most. */
export function Chip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <Text
      as="span"
      variant="caption"
      className={cn('inline-block rounded-lg border border-border/70 px-2 py-0.5 text-text-medium', className)}
    >
      {children}
    </Text>
  );
}

/** Label/value pair for dialogs: muted caption over regular text. */
export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <VStack gap={0.5} className="min-w-0">
      <Text as="span" variant="caption" className="text-text-muted">
        {label}
      </Text>
      <Box className="text-sm text-foreground">{children}</Box>
    </VStack>
  );
}

/** Small muted section label (sentence case, no letter-spacing). */
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <Text as="span" variant="caption" className="font-medium text-text-muted">
      {children}
    </Text>
  );
}

/** Toolbar search: h-9 so it lines up with FilterPills, selects and sm buttons in the same row. */
export function SearchInput({
  id,
  label,
  value,
  onChange,
  placeholder,
  className,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  return (
    <Box className={cn('relative w-full', className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <MagnifyingGlass
        size={16}
        aria-hidden
        className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-text-muted"
      />
      <Input
        id={id}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="h-9 pl-9"
      />
    </Box>
  );
}

export const fieldLabelClass = 'text-sm font-medium text-text-medium';
export const textareaClass =
  'block w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted hover:border-text-muted/40 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/15';

// ─── Flash notices (lightweight toast) ───────────────────────────────────────

export type FlashTone = 'success' | 'info' | 'error';
interface Flash {
  id: number;
  message: string;
  tone: FlashTone;
}

/** Returns the current flash and a `notify` function; render it with `<FlashNotice />`. */
export function useFlash(duration = 3200) {
  const [flash, setFlash] = React.useState<Flash | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const notify = React.useCallback(
    (message: string, tone: FlashTone = 'success') => {
      if (timer.current) clearTimeout(timer.current);
      setFlash({ id: Date.now(), message, tone });
      timer.current = setTimeout(() => setFlash(null), duration);
    },
    [duration],
  );

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return { flash, notify };
}

const flashIcon: Record<FlashTone, PhosphorIcon> = { success: CheckCircle, info: Info, error: WarningCircle };
const flashIconClass: Record<FlashTone, string> = { success: 'text-success', info: 'text-text-muted', error: 'text-error' };

export function FlashNotice({ flash, className }: { flash: Flash | null; className?: string }) {
  // The live region stays mounted so screen readers announce each new message.
  return (
    <HStack
      role="status"
      aria-live="polite"
      justify="center"
      className={cn('pointer-events-none fixed inset-x-0 bottom-6 z-[60] px-4', className)}
    >
      {flash && (
        <HStack
          key={flash.id}
          gap={2.5}
          px={4}
          py={2.5}
          className="pointer-events-auto max-w-md animate-in fade-in-0 slide-in-from-bottom-2 rounded-lg border border-border bg-surface text-foreground shadow-premium"
        >
          {React.createElement(flashIcon[flash.tone], {
            size: 16,
            weight: 'fill',
            className: cn('shrink-0', flashIconClass[flash.tone]),
            'aria-hidden': true,
          })}
          <Text as="span" variant="sm" className="text-foreground">
            {flash.message}
          </Text>
        </HStack>
      )}
    </HStack>
  );
}
