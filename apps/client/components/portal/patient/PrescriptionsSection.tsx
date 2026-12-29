'use client';

import { useState } from 'react';
import { Check, CheckCircle, Pill, Warning } from '@phosphor-icons/react';
import { Box, Button, Flex, HStack, Text, VStack, cn } from '@sinachi/ui';
import type { Prescription } from '@/lib/portal/types';
import { ListGroup, ListRow, SectionCard } from '../shared/PortalKit';
import { plural } from './dashboard/format';
import { gateway, GatewayError } from '@/lib/gateway/client';

export interface DoseItem {
  id: string;
  time: string;
  amount: string;
  note?: string;
  medication: Prescription;
}

/** Flatten prescriptions into today's doses, ordered by time. */
export function todaysDoses(prescriptions: Prescription[]): DoseItem[] {
  return prescriptions
    .flatMap((rx) => (rx.doses ?? []).map((dose) => ({ ...dose, medication: rx })))
    .sort((a, b) => a.time.localeCompare(b.time));
}

export const REFILL_THRESHOLD_DAYS = 7;

interface PrescriptionsSectionProps {
  doses: DoseItem[];
  /** Dose id → time taken (HH:MM). Missing means not yet taken. */
  taken: Record<string, string | undefined>;
  onToggle: (doseId: string) => void;
  prescriptions: Prescription[];
}

/** Today's medication checklist with a "mark taken" toggle and refill-soon warnings. */
export function PrescriptionsSection({ doses, taken, onToggle, prescriptions }: PrescriptionsSectionProps) {
  const [refillRequested, setRefillRequested] = useState<Record<string, boolean>>({});
  const [refillError, setRefillError] = useState<string | null>(null);
  const requestRefill = (id: string) => {
    setRefillError(null);
    setRefillRequested((prev) => ({ ...prev, [id]: true }));
    gateway(`/prescriptions/${encodeURIComponent(id)}/refill`, { method: 'POST' }).catch((err: unknown) => {
      // Without a session (development fixtures) the request stays local.
      if (err instanceof GatewayError && [0, 401, 503].includes(err.status)) return;
      setRefillRequested((prev) => ({ ...prev, [id]: false }));
      setRefillError(err instanceof Error ? err.message : 'The refill request couldn’t be sent.');
    });
  };
  const remaining = doses.filter((d) => !taken[d.id]).length;
  const lowSupply = prescriptions.filter((rx) => rx.supplyDays !== undefined && rx.supplyDays <= REFILL_THRESHOLD_DAYS);

  return (
    <SectionCard
      title="Today's medications"
      description={remaining === 0 ? 'All doses taken — nice work' : `${plural(remaining, 'dose')} left today`}
      flush
      className="h-full"
    >
      <ListGroup>
        {doses.map((dose) => {
          const takenAt = taken[dose.id];
          const isTaken = Boolean(takenAt);
          return (
            <ListRow
              key={dose.id}
              leading={
                <Flex
                  align="center"
                  justify="center"
                  className="size-9 shrink-0 rounded-lg border border-border/70 text-text-muted"
                >
                  <Pill size={18} aria-hidden />
                </Flex>
              }
              title={<span className={cn(isTaken && 'text-text-muted line-through decoration-text-muted/40')}>{dose.medication.name}</span>}
              subtitle={
                <>
                  <span className={cn('font-medium tabular-nums', isTaken ? 'text-success' : 'text-text-medium')}>
                    {isTaken ? `Taken ${takenAt}` : dose.time}
                  </span>
                  {' · '}
                  {[dose.amount, dose.note].filter(Boolean).join(' · ')}
                </>
              }
              trailing={
                <Flex
                  asChild
                  align="center"
                  justify="center"
                  className={cn(
                    'size-8 shrink-0 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40 focus-visible:ring-offset-2',
                    isTaken
                      ? 'border-success/40 bg-success/10 text-success hover:bg-success/15'
                      : 'border-border text-text-muted/40 hover:border-brand-primary hover:text-brand-primary',
                  )}
                >
                  <button
                    type="button"
                    aria-pressed={isTaken}
                    title={isTaken ? 'Undo — mark as not taken' : 'Mark as taken'}
                    aria-label={isTaken ? `${dose.medication.name} taken at ${takenAt}. Undo` : `Mark ${dose.medication.name} as taken`}
                    onClick={() => onToggle(dose.id)}
                  >
                    <Check size={16} aria-hidden />
                  </button>
                </Flex>
              }
            />
          );
        })}
      </ListGroup>

      {lowSupply.length > 0 && (
        <VStack gap={3} px={{ initial: 5, lg: 6 }} py={4} className="border-t border-border/70">
          {lowSupply.map((rx) => {
            const requested = refillRequested[rx.id];
            return (
              <HStack
                key={rx.id}
                gap={3}
                p={3}
                align="start"
                className={cn('rounded-lg', requested ? 'bg-success/10' : 'bg-warning/10')}
                role="status"
              >
                <Box className={cn('mt-0.5 shrink-0', requested ? 'text-success' : 'text-warning')}>
                  {requested ? <CheckCircle size={16} weight="fill" aria-hidden /> : <Warning size={16} weight="fill" aria-hidden />}
                </Box>
                <VStack gap={2} className="min-w-0 flex-1">
                  <VStack gap={0.5}>
                    <Text variant="sm" className="font-medium text-foreground">
                      {requested ? 'Refill requested' : `${rx.name} runs out in ${plural(rx.supplyDays ?? 0, 'day')}`}
                    </Text>
                    <Text variant="caption" className="font-normal">
                      {requested
                        ? 'Sinachi Pharmacy will confirm by SMS once it is ready for pickup or delivery.'
                        : 'Request a refill now so you don’t miss a dose.'}
                    </Text>
                  </VStack>
                  {!requested && (
                    <Box>
                      <Button
                        size="sm"
                        variant="outline"
                        className="bg-surface"
                        onClick={() => requestRefill(rx.id)}
                      >
                        Request refill
                      </Button>
                    </Box>
                  )}
                </VStack>
              </HStack>
            );
          })}
          {refillError && (
            <Text role="alert" variant="xs" className="text-error">
              {refillError}
            </Text>
          )}
        </VStack>
      )}
    </SectionCard>
  );
}
