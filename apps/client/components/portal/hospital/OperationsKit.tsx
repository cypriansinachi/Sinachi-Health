'use client';

/**
 * Operations Kit — table, toolbar and pipeline pieces shared by the facility
 * workspaces (hospital, pharmacy, diagnostic). Complements `PortalKit`:
 * everything here is composed from the `@sinachi/ui` layout primitives and
 * theme tokens only, so it renders correctly in light and dark mode.
 *
 * Tables switch to stacked rows below `md`, so nothing scrolls sideways on phones.
 */

import * as React from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { MagnifyingGlass } from '@phosphor-icons/react';
import { Box, Flex, Grid, HStack, Input, Text, VStack, cn } from '@sinachi/ui';
import { Link } from '@/i18n/routing';
import { EmptyHint, type Tone } from '@/components/portal/shared/PortalKit';

// ─── Formatting ──────────────────────────────────────────────────────────────

/**
 * Formatting is done by hand rather than with `Intl` / `toLocaleString`:
 * Node and browsers ship different ICU data (e.g. "₦12M" vs "₦12.0M"), which
 * causes hydration mismatches on server-rendered client components.
 */
export function groupThousands(value: number): string {
  const sign = value < 0 ? '-' : '';
  return sign + Math.round(Math.abs(value)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function compactNumber(value: number): string {
  const units: [number, string][] = [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
  for (const [size, suffix] of units) {
    if (Math.abs(value) >= size) {
      const scaled = Math.round((value / size) * 10) / 10;
      return `${Number.isInteger(scaled) ? scaled.toFixed(0) : scaled.toFixed(1)}${suffix}`;
    }
  }
  return groupThousands(value);
}

export function formatNaira(amount: number, { compact = false }: { compact?: boolean } = {}) {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  return `${sign}₦${compact ? compactNumber(abs) : groupThousands(abs)}`;
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

/** "2 Dec 2026" — deterministic on server and client. Accepts a Date or an ISO date string. */
export function formatDate(date: Date | string) {
  if (typeof date === 'string') {
    const [y, m, d] = date.slice(0, 10).split('-').map(Number);
    return `${d} ${MONTHS[m - 1]} ${y}`;
  }
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatMinutes(totalMinutes: number) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  return minutes === 0 ? `${hours}h` : `${hours}h ${minutes}m`;
}

// ─── Toolbar ─────────────────────────────────────────────────────────────────

/** Filter/search row that sits at the top of a flush `SectionCard`. Every control in it is h-9. */
export function Toolbar({ children }: { children: React.ReactNode }) {
  return (
    <HStack
      direction={{ initial: 'col', lg: 'row' }}
      align={{ initial: 'stretch', lg: 'center' }}
      justify="between"
      gap={3}
      px={{ initial: 5, lg: 6 }}
      py={3}
      // Let filter pills shrink and scroll instead of pushing the search field out.
      className="border-b border-border/70 [&>[role=tablist]]:min-w-0 [&>[role=tablist]]:shrink"
    >
      {children}
    </HStack>
  );
}

interface SearchFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchField({ id, label, value, onChange, placeholder, className }: SearchFieldProps) {
  return (
    <Box className={cn('relative w-full lg:w-64 lg:shrink-0', className)}>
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
        className="h-9 pl-9 text-sm"
      />
    </Box>
  );
}

/**
 * A router link styled like a `Button` (h-9, rounded-lg, medium weight).
 * `ghost` renders as a plain text link for card-header actions.
 */
export function ActionLink({
  href,
  children,
  icon: Icon,
  variant = 'outline',
}: {
  href: string;
  children: React.ReactNode;
  icon?: PhosphorIcon;
  variant?: 'outline' | 'primary' | 'ghost';
}) {
  if (variant === 'ghost') {
    return (
      <Link
        href={href}
        className="rounded-sm text-sm font-medium text-brand-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30"
      >
        {children}
      </Link>
    );
  }
  return (
    <HStack
      asChild
      gap={2}
      px={3}
      className={cn(
        'h-9 whitespace-nowrap rounded-lg text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30',
        variant === 'primary' && 'bg-brand-primary text-text-light hover:bg-brand-primary-hover',
        variant === 'outline' && 'border border-border bg-surface text-foreground hover:bg-surface-muted',
      )}
    >
      <Link href={href}>
        {Icon && <Icon size={16} aria-hidden />}
        {children}
      </Link>
    </HStack>
  );
}

/** Inline label + icon for use inside a `Button`. */
export function ButtonLabel({ icon: Icon, children }: { icon?: PhosphorIcon; children: React.ReactNode }) {
  return (
    <>
      {Icon && <Icon size={16} aria-hidden className="shrink-0" />}
      {children}
    </>
  );
}

/** Class for compact row-level buttons (`<Button size="sm" variant="outline" className={rowActionClass}>`). */
export const rowActionClass = 'h-8 whitespace-nowrap px-2.5';

/** Quiet "done" marker used in place of a row action once it has been completed. */
export function DoneMark({ children, tone = 'success' }: { children: React.ReactNode; tone?: 'success' | 'info' }) {
  return (
    <HStack as="span" gap={1.5} justify="end" className="h-8 min-w-0 whitespace-nowrap">
      <Box as="span" aria-hidden className={cn('size-1.5 shrink-0 rounded-full', tone === 'success' ? 'bg-success' : 'bg-info')} />
      <Text as="span" variant="xs" className="truncate text-text-medium">
        {children}
      </Text>
    </HStack>
  );
}

/**
 * Inline value that can carry a warning or error state. Amber text is too low
 * contrast on light surfaces, so warnings get a dot and keep neutral text.
 */
export function FlagText({
  tone = 'neutral',
  size = 'sm',
  children,
}: {
  tone?: 'neutral' | 'warning' | 'error';
  size?: 'sm' | 'xs';
  children: React.ReactNode;
}) {
  return (
    <HStack as="span" gap={1.5} className="whitespace-nowrap">
      {tone === 'warning' && <Box as="span" aria-hidden className="size-1.5 shrink-0 rounded-full bg-warning" />}
      <Text
        as="span"
        variant={size}
        className={cn('tabular-nums', tone === 'error' ? 'font-medium text-error' : tone === 'warning' ? 'font-medium text-foreground' : 'text-text-medium')}
      >
        {children}
      </Text>
    </HStack>
  );
}

// ─── Data table ──────────────────────────────────────────────────────────────

export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => React.ReactNode;
  align?: 'left' | 'right' | 'center';
  /** Visually hide the header text (still read by screen readers), e.g. for action columns. */
  srOnlyHeader?: boolean;
  className?: string;
  /**
   * Role in the stacked layout used below `md`:
   * - `primary`: top-left (defaults to the first column)
   * - `trailing`: top-right, e.g. a status badge
   * - `action`: full-width footer (defaults to `srOnlyHeader` columns)
   * - `hidden`: omitted on small screens
   * Anything else is shown as a label/value line.
   */
  mobile?: 'primary' | 'trailing' | 'action' | 'hidden';
}

interface DataTableProps<T> {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  getRowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
  minWidth?: string;
  highlightRow?: (row: T) => boolean;
}

const alignClass = { left: 'text-left', right: 'text-right', center: 'text-center' } as const;

/** Opaque row tints (mixed into the surface) so the pinned first column stays solid. */
const rowTint = {
  highlight: 'bg-[color-mix(in_srgb,var(--color-error)_5%,var(--color-surface))]',
  hover: 'group-hover:bg-[color-mix(in_srgb,var(--color-surface-muted)_60%,var(--color-surface))]',
} as const;

function mobileRole<T>(column: Column<T>, index: number, hasExplicitPrimary: boolean) {
  if (column.mobile) return column.mobile;
  if (column.srOnlyHeader) return 'action';
  return index === 0 && !hasExplicitPrimary ? 'primary' : 'detail';
}

/**
 * Semantic table from `md` up; a stacked list of rows below `md` so nothing
 * scrolls sideways on phones. Use inside a `SectionCard flush`.
 */
export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowKey,
  onRowClick,
  emptyMessage = 'Nothing matches the current filters.',
  minWidth = 'min-w-[720px]',
  highlightRow,
}: DataTableProps<T>) {
  if (rows.length === 0) return <EmptyHint>{emptyMessage}</EmptyHint>;

  const hasExplicitPrimary = columns.some((column) => column.mobile === 'primary');
  const roles = columns.map((column, index) => mobileRole(column, index, hasExplicitPrimary));
  const primary = columns.filter((_, i) => roles[i] === 'primary');
  const trailing = columns.filter((_, i) => roles[i] === 'trailing');
  const details = columns.filter((_, i) => roles[i] === 'detail');
  const actions = columns.filter((_, i) => roles[i] === 'action');

  return (
    <>
      {/*
        md and up: real table. When the card is narrower than the table (tablets,
        small laptops) it scrolls sideways with the first column pinned. Cells carry
        their own opaque background so the pinned column never shows content behind it.
      */}
      <Box className="hidden w-full overflow-x-auto md:block">
        <table className={cn('w-full border-collapse text-sm', minWidth)}>
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-border/70">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    'h-10 whitespace-nowrap bg-surface px-4 text-xs font-medium text-text-muted first:sticky first:left-0 first:z-[1] first:pl-6 last:pr-6',
                    alignClass[column.align ?? 'left'],
                  )}
                >
                  {column.srOnlyHeader ? <span className="sr-only">{column.header}</span> : column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70">
            {rows.map((row) => (
              <tr
                key={getRowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn('group align-middle', onRowClick && 'cursor-pointer')}
              >
                {columns.map((column) => (
                  <td
                    key={column.key}
                    className={cn(
                      'px-4 py-3 text-text-medium transition-colors first:sticky first:left-0 first:z-[1] first:pl-6 last:pr-6',
                      highlightRow?.(row) ? rowTint.highlight : 'bg-surface',
                      onRowClick && rowTint.hover,
                      alignClass[column.align ?? 'left'],
                      column.align === 'right' && 'tabular-nums',
                      column.className,
                    )}
                  >
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </Box>

      {/* Below md: stacked rows */}
      <VStack as="ul" gap={0} aria-label={caption} className="divide-y divide-border/70 md:hidden">
        {rows.map((row) => (
          <VStack
            as="li"
            key={getRowKey(row)}
            gap={3}
            px={5}
            py={4}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={cn(
              'text-sm text-text-medium',
              onRowClick && 'cursor-pointer active:bg-surface-muted/60',
              highlightRow?.(row) && 'bg-error/[0.04]',
            )}
          >
            <HStack justify="between" align="start" gap={3}>
              <VStack gap={2} className="min-w-0 flex-1">
                {primary.map((column) => (
                  <React.Fragment key={column.key}>{column.render(row)}</React.Fragment>
                ))}
              </VStack>
              {trailing.length > 0 && (
                <HStack gap={2} className="shrink-0">
                  {trailing.map((column) => (
                    <React.Fragment key={column.key}>{column.render(row)}</React.Fragment>
                  ))}
                </HStack>
              )}
            </HStack>
            {details.length > 0 && (
              <VStack as="dl" gap={2}>
                {details.map((column) => (
                  <HStack key={column.key} justify="between" align="baseline" gap={4}>
                    <Box as="dt" className="shrink-0 text-xs text-text-muted">
                      {column.header}
                    </Box>
                    <Flex as="dd" justify="end" className="min-w-0 text-right">
                      {column.render(row)}
                    </Flex>
                  </HStack>
                ))}
              </VStack>
            )}
            {actions.length > 0 && (
              <HStack justify="end" gap={2}>
                {actions.map((column) => (
                  <React.Fragment key={column.key}>{column.render(row)}</React.Fragment>
                ))}
              </HStack>
            )}
          </VStack>
        ))}
      </VStack>
    </>
  );
}

/** Two-line cell: primary text over a muted caption. */
export function CellStack({
  primary,
  secondary,
  mono,
  wrap,
}: {
  primary: React.ReactNode;
  secondary?: React.ReactNode;
  mono?: boolean;
  /** Allow long values to wrap instead of staying on one line. */
  wrap?: boolean;
}) {
  return (
    <VStack gap={0.5} className={cn('min-w-0', !wrap && 'md:whitespace-nowrap')}>
      <Text as="span" variant="sm" className={cn('font-medium text-foreground', mono && 'font-mono text-xs text-text-medium')}>
        {primary}
      </Text>
      {secondary && (
        <Text as="span" variant="xs" className="text-text-muted">
          {secondary}
        </Text>
      )}
    </VStack>
  );
}

// ─── Pipeline ────────────────────────────────────────────────────────────────

export interface PipelineStage {
  label: string;
  count: number;
  hint?: string;
  /** Only `error` / `warning` are surfaced (as a small dot); other tones stay neutral. */
  tone?: Tone;
}

const pipelineCols = { 3: 3, 4: 4, 5: 5, 6: 6 } as const;

/** Horizontal stage-by-stage counts (claims, Rx flow, lab orders…). */
export function PipelineStrip({ stages, label }: { stages: PipelineStage[]; label: string }) {
  const lgCols = pipelineCols[Math.min(6, Math.max(3, stages.length)) as keyof typeof pipelineCols];
  const mobileCols = stages.length % 3 === 0 ? 3 : 2;
  const oddOnMobile = mobileCols === 2 && stages.length % 2 === 1;
  return (
    <Grid as="ol" aria-label={label} cols={{ initial: mobileCols, md: stages.length <= 5 ? lgCols : 3, lg: lgCols }} gap={3}>
      {stages.map((stage, index) => {
        const flagged = stage.tone === 'error' || stage.tone === 'warning';
        return (
          <VStack
            as="li"
            key={stage.label}
            gap={1}
            p={{ initial: 3, md: 4 }}
            className={cn(
              'min-w-0 rounded-lg border border-border/70',
              oddOnMobile && index === stages.length - 1 && 'col-span-2 md:col-span-1',
            )}
          >
            <HStack gap={1.5} className="min-w-0">
              {flagged && (
                <Box
                  as="span"
                  aria-hidden
                  className={cn('size-1.5 shrink-0 rounded-full', stage.tone === 'error' ? 'bg-error' : 'bg-warning')}
                />
              )}
              <Text as="span" variant="xs" className="truncate text-text-muted">
                {stage.label}
              </Text>
            </HStack>
            <Text as="span" className="text-2xl font-semibold tabular-nums text-foreground">
              {stage.count}
            </Text>
            {stage.hint && (
              <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                {stage.hint}
              </Text>
            )}
          </VStack>
        );
      })}
    </Grid>
  );
}

/** Small key/value pair for detail panels and dialogs. */
export function DetailItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <VStack gap={1} className="min-w-0">
      <Text as="span" variant="xs" className="text-text-muted">
        {label}
      </Text>
      <Box className="text-sm font-medium text-foreground">{children}</Box>
    </VStack>
  );
}
