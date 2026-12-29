'use client';

import * as React from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { CalendarBlank, Check, MapPin, VideoCamera } from '@phosphor-icons/react';
import { Box, Flex, Grid, HStack, Text, VStack, cn } from '@sinachi/ui';
import { Avatar, StatusBadge } from '@/components/portal/shared/PortalKit';
import { bookedSlots, type Appointment } from '@/lib/mocks/appointments-board';
import { formatTime, formatWhen, modeLabel, statusTone } from '@/components/portal/appointments/format';

// ─── Form bits ───────────────────────────────────────────────────────────────

export function FieldLabel({ htmlFor, children, hint }: { htmlFor?: string; children: React.ReactNode; hint?: string }) {
  return (
    <HStack justify="between" gap={3}>
      <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
        {children}
      </label>
      {hint && (
        <Text as="span" variant="caption" className="text-text-muted">
          {hint}
        </Text>
      )}
    </HStack>
  );
}

/** Section heading inside a modal body. */
export function FieldGroup({ label, hint, children, id }: { label: string; hint?: string; children: React.ReactNode; id?: string }) {
  return (
    <VStack gap={2.5} role="group" aria-labelledby={id}>
      <HStack justify="between" gap={3}>
        <Text as="span" id={id} variant="sm" className="font-medium text-foreground">
          {label}
        </Text>
        {hint && (
          <Text as="span" variant="caption" className="text-text-muted">
            {hint}
          </Text>
        )}
      </HStack>
      {children}
    </VStack>
  );
}

export const textareaClass =
  'min-h-24 w-full resize-y rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-text-muted hover:border-brand-primary/40 focus:border-brand-primary focus:ring-4 focus:ring-brand-primary/10';

// ─── Selectable cards ────────────────────────────────────────────────────────

interface ChoiceCardProps {
  selected: boolean;
  onSelect: () => void;
  title: React.ReactNode;
  description?: React.ReactNode;
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  disabled?: boolean;
  /** Use "radio" inside a role="radiogroup". */
  role?: 'radio' | 'button';
}

export function ChoiceCard({ selected, onSelect, title, description, leading, trailing, disabled, role = 'radio' }: ChoiceCardProps) {
  return (
    <HStack
      asChild
      gap={3}
      px={3.5}
      py={3}
      className={cn(
        'w-full rounded-lg border text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40',
        selected ? 'border-brand-primary bg-brand-primary/5' : 'border-border bg-surface hover:border-brand-primary/40',
        disabled && 'cursor-not-allowed opacity-50 hover:border-border',
      )}
    >
      <button type="button" role={role} aria-checked={role === 'radio' ? selected : undefined} aria-pressed={role === 'button' ? selected : undefined} disabled={disabled} onClick={onSelect}>
        {leading}
        <VStack gap={0.5} className="min-w-0 flex-1">
          <Text as="span" variant="sm" className="truncate font-medium text-foreground">
            {title}
          </Text>
          {description && (
            <Text as="span" variant="caption" className="text-text-muted">
              {description}
            </Text>
          )}
        </VStack>
        {trailing}
        <Flex
          as="span"
          align="center"
          justify="center"
          aria-hidden
          className={cn(
            'size-5 shrink-0 rounded-full border transition-colors',
            selected ? 'border-brand-primary bg-brand-primary text-text-light' : 'border-border bg-surface',
          )}
        >
          {selected && <Check size={12} />}
        </Flex>
      </button>
    </HStack>
  );
}

/** Compact pill choice (visit reasons, cancel reasons…). */
export function ChoicePill({ selected, onSelect, children }: { selected: boolean; onSelect: () => void; children: React.ReactNode }) {
  return (
    <HStack
      asChild
      gap={1.5}
      px={3}
      className={cn(
        'h-9 rounded-lg border text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40',
        selected ? 'border-brand-primary bg-brand-primary/5 text-foreground' : 'border-border bg-surface text-text-medium hover:border-brand-primary/40',
      )}
    >
      <button type="button" role="radio" aria-checked={selected} onClick={onSelect}>
        {selected && <Check size={14} className="text-brand-primary" aria-hidden />}
        {children}
      </button>
    </HStack>
  );
}

export function ModeIcon({ mode, size = 16 }: { mode: Appointment['mode']; size?: number }) {
  const Icon: PhosphorIcon = mode === 'video' ? VideoCamera : MapPin;
  return <Icon size={size} aria-hidden />;
}

// ─── Time slots ──────────────────────────────────────────────────────────────

const WINDOWS = [
  { label: 'Morning', start: 9 * 60, end: 12 * 60 },
  { label: 'Afternoon', start: 14 * 60, end: 17 * 60 },
];

function slotsFor(start: number, end: number) {
  const out: string[] = [];
  for (let t = start; t < end; t += 30) {
    out.push(`${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`);
  }
  return out;
}

export function TimeSlotGrid({
  value,
  onChange,
  disabled,
  emptyHint = 'Pick a date to see available times.',
}: {
  value: string | null;
  onChange: (slot: string) => void;
  disabled?: boolean;
  emptyHint?: string;
}) {
  if (disabled) {
    return (
      <Flex align="center" justify="center" px={4} py={10} className="h-full min-h-40 rounded-lg border border-dashed border-border text-center">
        <VStack gap={2} align="center">
          <CalendarBlank size={22} className="text-text-muted" aria-hidden />
          <Text variant="sm" className="text-text-muted">
            {emptyHint}
          </Text>
        </VStack>
      </Flex>
    );
  }
  return (
    <VStack gap={4} role="radiogroup" aria-label="Available times">
      {WINDOWS.map((window) => (
        <VStack key={window.label} gap={2}>
          <Text as="span" variant="caption" className="font-medium text-text-muted">
            {window.label}
          </Text>
          <Grid cols={3} gap={2}>
            {slotsFor(window.start, window.end).map((slot) => {
              const taken = bookedSlots.includes(slot);
              const active = value === slot;
              return (
                <Flex
                  asChild
                  key={slot}
                  align="center"
                  justify="center"
                  className={cn(
                    'h-9 rounded-lg border text-sm font-medium tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40',
                    active && 'border-brand-primary bg-brand-primary text-text-light',
                    !active && !taken && 'border-border bg-surface text-foreground hover:border-brand-primary/50 hover:text-brand-primary',
                    taken && 'cursor-not-allowed border-transparent bg-surface-muted text-text-muted line-through',
                  )}
                >
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={`${formatTime(slot)}${taken ? ', unavailable' : ''}`}
                    disabled={taken}
                    onClick={() => onChange(slot)}
                  >
                    {formatTime(slot)}
                  </button>
                </Flex>
              );
            })}
          </Grid>
        </VStack>
      ))}
    </VStack>
  );
}

// ─── Summaries ───────────────────────────────────────────────────────────────

/** Compact appointment card used at the top of cancel / reschedule / join modals. */
export function AppointmentSummary({ appointment, showStatus = true }: { appointment: Appointment; showStatus?: boolean }) {
  return (
    <HStack gap={3} p={4} align="start" className="rounded-lg border border-border/70">
      <Avatar name={appointment.counterpart.name} className="size-10" />
      <VStack gap={1} className="min-w-0 flex-1">
        <HStack justify="between" gap={2} align="start">
          <Text as="span" variant="sm" className="min-w-0 truncate font-medium text-foreground">
            {appointment.title}
          </Text>
          {showStatus && <StatusBadge tone={statusTone[appointment.status]}>{appointment.statusNote}</StatusBadge>}
        </HStack>
        <Text as="span" variant="caption" className="text-text-muted">
          {appointment.counterpart.name} · {appointment.counterpart.subtitle}
        </Text>
        <HStack gap={1.5} wrap="wrap" className="text-text-medium">
          <ModeIcon mode={appointment.mode} size={14} />
          <Text as="span" variant="caption" className="text-text-medium">
            {modeLabel[appointment.mode]} · {formatWhen(appointment, { year: true })}
          </Text>
        </HStack>
      </VStack>
    </HStack>
  );
}

/** Key/value row for review screens. */
export function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <HStack justify="between" align="start" gap={4} py={3} className="border-b border-border/70 last:border-0">
      <Text as="span" variant="sm" className="shrink-0 text-text-muted">
        {label}
      </Text>
      <Box className="min-w-0 text-right text-sm font-medium text-foreground">{children}</Box>
    </HStack>
  );
}

export function NotFoundBody() {
  return (
    <VStack gap={2} align="center" py={8} className="text-center">
      <CalendarBlank size={28} className="text-text-muted" aria-hidden />
      <Text variant="sm" className="max-w-sm text-text-muted">
        This appointment may have been removed or the link is out of date. Open your appointments to see what is scheduled.
      </Text>
    </VStack>
  );
}
