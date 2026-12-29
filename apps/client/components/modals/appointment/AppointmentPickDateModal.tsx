'use client';

import { useState } from 'react';
import { CalendarBlank } from '@phosphor-icons/react';
import { HStack, SinachiCalendar, Text, VStack, cn, type DateRange } from '@sinachi/ui';
import { useModalStore } from '@/store/modalStore';
import { formatDay, toDateString } from '@/components/portal/appointments/format';
import { ModalAction, ModalShell } from '../ModalShell';

export interface AppointmentPickDateModalProps {
  instanceId: string;
}

type CalendarMode = 'single' | 'range';

export function AppointmentPickDateModal({ instanceId }: AppointmentPickDateModalProps) {
  const closeModal = useModalStore((s) => s.closeModal);
  const [calendarMode, setCalendarMode] = useState<CalendarMode>('single');
  const [singleDate, setSingleDate] = useState<Date | undefined>();
  const [range, setRange] = useState<DateRange | undefined>();

  const resetMode = (mode: CalendarMode) => {
    setCalendarMode(mode);
    setSingleDate(undefined);
    setRange(undefined);
  };

  const canDone = calendarMode === 'single' ? Boolean(singleDate) : Boolean(range?.from && range?.to);
  const summary =
    calendarMode === 'single'
      ? singleDate && formatDay(toDateString(singleDate))
      : range?.from && range.to && `${formatDay(toDateString(range.from), { year: false })} – ${formatDay(toDateString(range.to))}`;

  return (
    <ModalShell
      title="Choose a date"
      description="Pick a single day or a range of days."
      icon={CalendarBlank}
      size="sm"
      footer={
        <>
          <ModalAction tone="secondary" onClick={() => closeModal(instanceId)}>
            Cancel
          </ModalAction>
          <ModalAction disabled={!canDone} onClick={() => closeModal(instanceId)}>
            Use {calendarMode === 'single' ? 'this date' : 'these dates'}
          </ModalAction>
        </>
      }
    >
      <VStack gap={4}>
        <HStack gap={0.5} p={0.5} role="radiogroup" aria-label="Selection mode" className="h-9 rounded-lg border border-border/80 bg-surface-muted/60">
          {(['single', 'range'] as const).map((mode) => (
            <HStack
              asChild
              key={mode}
              justify="center"
              className={cn(
                'h-full flex-1 rounded-md text-sm transition-colors',
                calendarMode === mode ? 'bg-surface font-medium text-foreground shadow-card' : 'text-text-muted hover:text-foreground',
              )}
            >
              <button type="button" role="radio" aria-checked={calendarMode === mode} onClick={() => resetMode(mode)}>
                {mode === 'single' ? 'Single day' : 'Date range'}
              </button>
            </HStack>
          ))}
        </HStack>
        {calendarMode === 'single' ? (
          <SinachiCalendar key="single" mode="single" selected={singleDate} onSelect={setSingleDate} className="relative border-border/70 bg-surface" />
        ) : (
          <SinachiCalendar key="range" mode="range" selected={range} onSelect={setRange} className="relative border-border/70 bg-surface" />
        )}
        <Text variant="caption" className="text-text-muted" aria-live="polite">
          {summary ? `Selected: ${summary}` : 'Nothing selected yet.'}
        </Text>
      </VStack>
    </ModalShell>
  );
}
