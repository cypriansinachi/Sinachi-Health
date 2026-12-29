'use client';

/**
 * Portal Kit — the shared building blocks every workspace page is composed from.
 *
 * Everything here is built on the `@sinachi/ui` layout primitives:
 *  - `VStack` for vertical flow, `HStack` for horizontal rows (already `align="center"`),
 *  - `Grid` for multi-column layouts, `Box` for plain padded surfaces,
 *  - spacing always via `gap` / `p*` props, never `gap-*` / `p-*` classNames.
 *
 * Keep pages thin: a page is a `PortalPage` with a `PageHeader` followed by
 * `SectionCard`s, `StatGrid`s and `ListRow`s.
 */

import * as React from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { ArrowRight, TrendDown, TrendUp } from '@phosphor-icons/react';
import { Badge, Box, Flex, Grid, Heading, HStack, Text, VStack, cn } from '@sinachi/ui';

// ─── Page scaffolding ────────────────────────────────────────────────────────

export function PortalPage({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <VStack gap={{ initial: 6, lg: 8 }} pb={20} className={className}>
      {children}
    </VStack>
  );
}

interface PageHeaderProps {
  title: string;
  description?: string;
  eyebrow?: string;
  icon?: PhosphorIcon;
  actions?: React.ReactNode;
}

export function PageHeader({ title, description, eyebrow, icon: Icon, actions }: PageHeaderProps) {
  return (
    <HStack
      direction={{ initial: 'col', md: 'row' }}
      align={{ initial: 'start', md: 'center' }}
      justify="between"
      gap={4}
    >
      <HStack gap={4} align="start">
        {Icon && (
          <Flex
            align="center"
            justify="center"
            className="mt-0.5 size-10 shrink-0 rounded-lg border border-border/70 bg-surface text-text-medium"
          >
            <Icon size={20} />
          </Flex>
        )}
        <VStack gap={1}>
          {eyebrow && (
            <Text variant="xs" className="text-text-muted">
              {eyebrow}
            </Text>
          )}
          <Heading as="h1" size="3">
            {title}
          </Heading>
          {description && (
            <Text variant="sm" className="max-w-2xl text-text-muted">
              {description}
            </Text>
          )}
        </VStack>
      </HStack>
      {actions && (
        <HStack gap={2} wrap="wrap" className="shrink-0">
          {actions}
        </HStack>
      )}
    </HStack>
  );
}

// ─── Surfaces ────────────────────────────────────────────────────────────────

export const surfaceClass = 'rounded-xl border border-border/80 bg-surface';

interface SectionCardProps {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  /** Remove body padding (for edge-to-edge tables / lists). */
  flush?: boolean;
}

export function SectionCard({ title, description, action, children, className, flush }: SectionCardProps) {
  const hasHeader = Boolean(title || action);
  return (
    <VStack as="section" gap={0} className={cn(surfaceClass, 'overflow-hidden', className)}>
      {hasHeader && (
        <HStack justify="between" gap={4} px={{ initial: 5, lg: 6 }} pt={{ initial: 5, lg: 6 }} pb={flush ? { initial: 4, lg: 5 } : 0}>
          <VStack gap={1} className="min-w-0">
            {title && (
              <Heading as="h2" size="6" className="text-[15px]">
                {title}
              </Heading>
            )}
            {description && (
              <Text variant="caption" className="text-text-muted">
                {description}
              </Text>
            )}
          </VStack>
          {action && <Box className="shrink-0">{action}</Box>}
        </HStack>
      )}
      <Box p={flush ? 0 : { initial: 5, lg: 6 }} className={cn(flush && hasHeader && 'border-t border-border/70')}>
        {children}
      </Box>
    </VStack>
  );
}

// ─── Stats ───────────────────────────────────────────────────────────────────

export type Tone = 'brand' | 'secondary' | 'accent' | 'success' | 'warning' | 'error' | 'info' | 'neutral';


export interface StatItem {
  icon: PhosphorIcon;
  label: string;
  value: string;
  /** Kept for API compatibility; stat cards are intentionally neutral. */
  tone?: Tone;
  /** e.g. "+12%" — sign decides arrow direction */
  delta?: string;
  hint?: string;
  /** Whether an upward delta is good (default true). */
  upIsGood?: boolean;
}

export function StatCard({ icon: Icon, label, value, delta, hint, upIsGood = true }: StatItem) {
  const isUp = delta?.trim().startsWith('+');
  const good = delta ? (isUp ? upIsGood : !upIsGood) : true;
  return (
    <VStack gap={3} p={{ initial: 4, lg: 5 }} className={cn(surfaceClass, 'h-full')}>
      <HStack gap={2} className="min-w-0 text-text-muted">
        <Icon size={16} aria-hidden className="shrink-0" />
        <Text as="span" variant="sm" className="min-w-0 truncate text-text-muted" title={typeof label === 'string' ? label : undefined}>
          {label}
        </Text>
      </HStack>
      <HStack gap={2} align="baseline" wrap="wrap">
        <Text as="span" className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">
          {value}
        </Text>
        {delta && (
          <HStack as="span" gap={0.5} className={cn('text-xs font-medium', good ? 'text-success' : 'text-error')}>
            {isUp ? <TrendUp size={12} /> : <TrendDown size={12} />}
            {delta}
          </HStack>
        )}
      </HStack>
      {hint && (
        <Text variant="xs" className="-mt-1 text-text-muted">
          {hint}
        </Text>
      )}
    </VStack>
  );
}

export function StatGrid({ items }: { items: StatItem[] }) {
  return (
    <Grid cols={{ initial: 2, lg: 4 }} gap={{ initial: 3, sm: 4, lg: 5 }}>
      {items.map((item) => (
        <StatCard key={item.label} {...item} />
      ))}
    </Grid>
  );
}

// ─── Status & progress ───────────────────────────────────────────────────────

const toneBadgeVariant: Record<Tone, React.ComponentProps<typeof Badge>['variant']> = {
  brand: 'brand',
  secondary: 'secondary',
  accent: 'accent',
  success: 'success',
  warning: 'warning',
  error: 'error',
  info: 'info',
  neutral: 'outline',
};

export function StatusBadge({ tone = 'neutral', children }: { tone?: Tone; children: React.ReactNode }) {
  return (
    <Badge variant={toneBadgeVariant[tone]} className="whitespace-nowrap">
      {children}
    </Badge>
  );
}

const toneBarClass: Record<Tone, string> = {
  brand: 'bg-brand-primary',
  secondary: 'bg-brand-secondary',
  accent: 'bg-brand-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
  info: 'bg-info',
  neutral: 'bg-text-muted',
};

export function ProgressBar({ value, tone = 'brand', className }: { value: number; tone?: Tone; className?: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <Box
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-surface-muted', className)}
    >
      <Box className={cn('h-full rounded-full transition-all', toneBarClass[tone])} style={{ width: `${clamped}%` }} />
    </Box>
  );
}

/** Pick a tone from a utilisation percentage: low = good, high = warning/error. */
export function loadTone(percent: number): Tone {
  if (percent >= 90) return 'error';
  if (percent >= 75) return 'warning';
  return 'success';
}

// ─── Lists ───────────────────────────────────────────────────────────────────

export function Avatar({ name, className }: { name: string; className?: string }) {
  const initials = name
    .replace(/^(Dr\.|Prof\.)\s*/i, '')
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <Flex
      align="center"
      justify="center"
      aria-hidden
      className={cn('size-9 shrink-0 rounded-full bg-surface-muted text-xs font-semibold text-text-medium', className)}
    >
      {initials}
    </Flex>
  );
}

interface ListRowProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  onClick?: () => void;
  showChevron?: boolean;
}

/** A single row inside a `ListGroup`. Becomes a button when `onClick` is set. */
export function ListRow({ title, subtitle, leading, trailing, onClick, showChevron }: ListRowProps) {
  const interactive = Boolean(onClick);
  const content = (
    <>
      {leading}
      <VStack gap={0.5} className="min-w-0 flex-1">
        <Text as="span" variant="sm" className="truncate font-medium text-foreground">
          {title}
        </Text>
        {subtitle && (
          <Text as="span" variant="caption" className="line-clamp-2 text-text-muted">
            {subtitle}
          </Text>
        )}
      </VStack>
      {trailing && (
        <HStack gap={3} className="shrink-0">
          {trailing}
        </HStack>
      )}
      {(showChevron ?? interactive) && (
        <ArrowRight size={14} className="shrink-0 text-text-muted/40 transition-colors group-hover:text-brand-primary" />
      )}
    </>
  );
  const rowClass = cn(
    'group w-full text-left transition-colors',
    interactive && 'cursor-pointer hover:bg-surface-muted/60 focus-visible:bg-surface-muted/60',
  );
  // `asChild` lets the HStack lay out a real <button> without losing native semantics.
  return interactive ? (
    <HStack asChild gap={3} px={{ initial: 5, lg: 6 }} py={4} className={rowClass}>
      <button type="button" onClick={onClick}>
        {content}
      </button>
    </HStack>
  ) : (
    <HStack gap={3} px={{ initial: 5, lg: 6 }} py={4} className={rowClass}>
      {content}
    </HStack>
  );
}

/** Divided list container; use inside a `SectionCard flush`. */
export function ListGroup({ children }: { children: React.ReactNode }) {
  return <VStack gap={0} className="divide-y divide-border/70">{children}</VStack>;
}

// ─── Tabs-as-filters ─────────────────────────────────────────────────────────

interface FilterPillsProps<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  counts?: Partial<Record<T, number>>;
}

export function FilterPills<T extends string>({ options, value, onChange, label, counts }: FilterPillsProps<T>) {
  return (
    <HStack
      role="tablist"
      aria-label={label}
      gap={0.5}
      p={0.5}
      wrap="nowrap"
      className="h-9 w-fit max-w-full shrink-0 overflow-x-auto rounded-lg border border-border/80 bg-surface-muted/60 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {options.map((option) => {
        const active = option === value;
        return (
          <HStack
            asChild
            key={option}
            gap={1.5}
            px={3}
            className={cn(
              'h-full shrink-0 whitespace-nowrap rounded-md text-sm transition-colors',
              active
                ? 'bg-surface font-medium text-foreground shadow-card'
                : 'text-text-muted hover:text-foreground',
            )}
          >
            <button type="button" role="tab" aria-selected={active} onClick={() => onChange(option)}>
              {option}
              {counts?.[option] !== undefined && (
                <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                  {counts[option]}
                </Text>
              )}
            </button>
          </HStack>
        );
      })}
    </HStack>
  );
}

/** Inline empty hint for lists/tables that filter down to nothing. */
export function EmptyHint({ children }: { children: React.ReactNode }) {
  return (
    <Box px={6} py={10} className="text-center">
      <Text variant="sm" className="text-text-muted">
        {children}
      </Text>
    </Box>
  );
}
