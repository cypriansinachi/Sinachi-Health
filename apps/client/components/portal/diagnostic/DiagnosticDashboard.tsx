'use client';

import * as React from 'react';
import { ClipboardText, Gauge, Hourglass, Phone, TestTube, Timer } from '@phosphor-icons/react';
import { Box, Button, Grid, HStack, Text, VStack, cn } from '@sinachi/ui';
import {
  EmptyHint,
  ListGroup,
  ListRow,
  PageHeader,
  PortalPage,
  SectionCard,
  StatGrid,
  StatusBadge,
  type StatItem,
} from '@/components/portal/shared/PortalKit';
import { ActionLink, ButtonLabel, PipelineStrip, formatMinutes, rowActionClass } from '@/components/portal/hospital/OperationsKit';
import {
  DIAGNOSTIC_FACILITY,
  criticalResults,
  diagnosticSnapshot,
  equipment,
  orderStages,
  testOrders,
  type EquipmentStatus,
} from '@/lib/mocks/diagnostic';
import { equipmentTone } from './diagnostic-utils';

const equipmentStatuses: EquipmentStatus[] = ['Operational', 'Calibration due', 'Maintenance', 'Down'];

export function DiagnosticDashboard() {
  const [calledBack, setCalledBack] = React.useState<Set<string>>(() => new Set());

  const markCalled = (id: string) =>
    setCalledBack((current) => {
      const next = new Set(current);
      next.add(id);
      return next;
    });

  const stageCount = (stage: (typeof orderStages)[number]) => testOrders.filter((o) => o.stage === stage).length;
  const inProgress = stageCount('Sample collected') + stageCount('Processing');
  const awaitingReview = stageCount('Review');
  const pendingCallbacks = criticalResults.filter((r) => !calledBack.has(r.id)).length;

  const stats: StatItem[] = [
    { icon: ClipboardText, label: 'Orders today', value: `${diagnosticSnapshot.ordersToday}`, hint: `${testOrders.filter((o) => o.priority === 'STAT').length} STAT in queue`, delta: diagnosticSnapshot.ordersDelta },
    { icon: TestTube, label: 'In progress', value: `${inProgress}`, hint: 'Collected or processing' },
    { icon: Hourglass, label: 'Awaiting review', value: `${awaitingReview}`, hint: 'Needs pathologist or radiologist' },
    { icon: Timer, label: 'Avg turnaround', value: formatMinutes(diagnosticSnapshot.avgTatMins), hint: 'Routine chemistry target 4h', delta: diagnosticSnapshot.avgTatDelta, upIsGood: false },
  ];

  const attention = equipment.filter((eq) => eq.status !== 'Operational');

  return (
    <PortalPage>
      <PageHeader
        eyebrow={DIAGNOSTIC_FACILITY}
        title="Diagnostics overview"
        description="Today's order pipeline, critical values to call back and the state of every analyzer."
        actions={
          <>
            <ActionLink href="/portal/diagnostic/equipment" icon={Gauge}>
              Equipment
            </ActionLink>
            <ActionLink href="/portal/diagnostic/orders" icon={ClipboardText} variant="primary">
              Test orders
            </ActionLink>
          </>
        }
      />

      <StatGrid items={stats} />

      <SectionCard
        title="Order pipeline"
        description="Open orders by stage"
        action={<ActionLink href="/portal/diagnostic/orders" variant="ghost">Open orders</ActionLink>}
      >
        <PipelineStrip label="Order pipeline" stages={orderStages.map((s) => ({ label: s, count: stageCount(s) }))} />
      </SectionCard>

      <Grid cols={{ initial: 1, xl: 12 }} gap={{ initial: 6, lg: 8 }}>
        <SectionCard
          flush
          title="Critical results"
          description="Call the referring clinician and document the read-back"
          className="min-w-0 xl:col-span-7"
          action={<StatusBadge tone={pendingCallbacks ? 'error' : 'success'}>{pendingCallbacks} pending</StatusBadge>}
        >
          {criticalResults.length === 0 ? (
            <EmptyHint>No critical values today.</EmptyHint>
          ) : (
            <ListGroup>
              {criticalResults.map((result) => {
                const done = calledBack.has(result.id);
                return (
                  <ListRow
                    key={result.id}
                    title={
                      <>
                        {result.patient} · <span className="text-error">{result.test} {result.value}</span>
                      </>
                    }
                    subtitle={
                      <VStack as="span" gap={0.5} className="min-w-0">
                        <span className="truncate">
                          {result.referrer} · {result.phone}
                        </span>
                        <span className="truncate tabular-nums">
                          {result.orderId} · critical {result.threshold} · {result.minutesAgo}m ago
                        </span>
                      </VStack>
                    }
                    trailing={
                      done ? (
                        <StatusBadge tone="success">Called back</StatusBadge>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          className={rowActionClass}
                          onClick={() => markCalled(result.id)}
                          aria-label={`Mark ${result.referrer} called for ${result.patient}`}
                        >
                          <ButtonLabel icon={Phone}>Mark called</ButtonLabel>
                        </Button>
                      )
                    }
                  />
                );
              })}
            </ListGroup>
          )}
        </SectionCard>

        <SectionCard
          flush
          title="Equipment status"
          description={`${equipment.length} devices`}
          className="min-w-0 xl:col-span-5"
          action={<ActionLink href="/portal/diagnostic/equipment" variant="ghost">Details</ActionLink>}
        >
          <Grid cols={2} gap={3} px={{ initial: 5, lg: 6 }} py={4} className="border-b border-border/70">
            {equipmentStatuses.map((status) => {
              const tone = equipmentTone[status];
              return (
                <HStack key={status} justify="between" gap={2} px={3} py={2.5} className="min-w-0 rounded-lg border border-border/70">
                  <HStack gap={2} className="min-w-0">
                    <Box
                      as="span"
                      aria-hidden
                      className={cn(
                        'size-1.5 shrink-0 rounded-full',
                        tone === 'success' && 'bg-success',
                        tone === 'warning' && 'bg-warning',
                        tone === 'error' && 'bg-error',
                        tone === 'info' && 'bg-info',
                      )}
                    />
                    <Text as="span" variant="xs" className="truncate text-text-medium">
                      {status}
                    </Text>
                  </HStack>
                  <Text as="span" variant="sm" className="font-medium tabular-nums text-foreground">
                    {equipment.filter((eq) => eq.status === status).length}
                  </Text>
                </HStack>
              );
            })}
          </Grid>
          {attention.length === 0 ? (
            <EmptyHint>All equipment operational.</EmptyHint>
          ) : (
            <ListGroup>
              {attention.map((eq) => (
                <ListRow
                  key={eq.id}
                  title={eq.name}
                  subtitle={eq.note ?? eq.location}
                  trailing={<StatusBadge tone={equipmentTone[eq.status]}>{eq.status}</StatusBadge>}
                />
              ))}
            </ListGroup>
          )}
        </SectionCard>
      </Grid>
    </PortalPage>
  );
}
