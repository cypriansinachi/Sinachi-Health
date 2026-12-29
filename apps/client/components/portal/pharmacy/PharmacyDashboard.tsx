'use client';

import { Bag, ListChecks, Package, Prescription, Truck, Warning } from '@phosphor-icons/react';
import { Box, Grid, HStack, Text, VStack } from '@sinachi/ui';
import {
  Avatar,
  EmptyHint,
  ListGroup,
  ListRow,
  PageHeader,
  PortalPage,
  ProgressBar,
  SectionCard,
  StatGrid,
  StatusBadge,
  type StatItem,
  type Tone,
} from '@/components/portal/shared/PortalKit';
import { ActionLink } from '@/components/portal/hospital/OperationsKit';
import {
  PHARMACY_FACILITY,
  deliveries,
  inventory,
  pharmacySnapshot,
  prescriptions,
  type DeliveryStatus,
} from '@/lib/mocks/pharmacy';
import { InteractionWarning } from './PharmacyQueue';
import { compareRx, isLowStock, isRxDone, rxPriorityTone, rxStatusTone, stockPercent, stockTone } from './pharmacy-utils';

const deliveryTone: Record<DeliveryStatus, Tone> = {
  Scheduled: 'neutral',
  'Out for delivery': 'info',
  Delivered: 'success',
  'Failed attempt': 'error',
};

export function PharmacyDashboard() {
  const active = prescriptions.filter((rx) => !isRxDone(rx));
  const toFill = active.filter((rx) => rx.status !== 'Ready');
  const ready = active.filter((rx) => rx.status === 'Ready');
  const out = deliveries.filter((d) => d.status === 'Out for delivery');
  const lowStock = inventory.filter(isLowStock).sort((a, b) => a.stock / a.reorderLevel - b.stock / b.reorderLevel);
  const preview = [...active].sort(compareRx).slice(0, 5);
  const flagged = active.filter((rx) => rx.interaction);

  const stats: StatItem[] = [
    { icon: Prescription, label: 'Rx to fill', value: `${toFill.length}`, hint: `Avg fill time ${pharmacySnapshot.avgFillMins}m`, delta: pharmacySnapshot.rxToFillDelta, upIsGood: false },
    { icon: Bag, label: 'Awaiting pickup', value: `${ready.filter((rx) => rx.fulfilment === 'Pickup').length}`, hint: 'Patients notified by SMS', delta: pharmacySnapshot.readyDelta },
    { icon: Truck, label: 'Deliveries out', value: `${out.length}`, hint: `${deliveries.length} scheduled today`, delta: pharmacySnapshot.deliveriesDelta },
    { icon: Warning, label: 'Low-stock items', value: `${lowStock.length}`, hint: 'At or below reorder level', delta: pharmacySnapshot.lowStockDelta, upIsGood: false },
  ];

  return (
    <PortalPage>
      <PageHeader
        eyebrow={PHARMACY_FACILITY}
        title="Pharmacy overview"
        description="Prescriptions waiting on you, stock that needs attention and today's home deliveries."
        actions={
          <>
            <ActionLink href="/portal/pharmacy/inventory" icon={Package}>
              Inventory
            </ActionLink>
            <ActionLink href="/portal/pharmacy/queue" icon={ListChecks} variant="primary">
              Open Rx queue
            </ActionLink>
          </>
        }
      />

      <StatGrid items={stats} />

      <Grid cols={{ initial: 1, xl: 12 }} gap={{ initial: 6, lg: 8 }}>
        <SectionCard
          flush
          title="Rx queue"
          description={`Top ${preview.length} of ${active.length} active prescriptions`}
          className="min-w-0 xl:col-span-8"
          action={<ActionLink href="/portal/pharmacy/queue" variant="ghost">View queue</ActionLink>}
        >
          <ListGroup>
            {preview.map((rx) => (
              <ListRow
                key={rx.id}
                leading={<Avatar name={rx.patient} />}
                title={rx.patient}
                subtitle={
                  <VStack as="span" gap={1} className="min-w-0">
                    <span className="truncate">
                      {rx.id} · {rx.drug} · {rx.dose}
                    </span>
                    <InteractionWarning rx={rx} compact />
                  </VStack>
                }
                trailing={
                  <>
                    {rx.priority !== 'Routine' && (
                      <Box className="hidden sm:block">
                        <StatusBadge tone={rxPriorityTone[rx.priority]}>{rx.priority}</StatusBadge>
                      </Box>
                    )}
                    <StatusBadge tone={rxStatusTone[rx.status]}>{rx.status}</StatusBadge>
                  </>
                }
              />
            ))}
          </ListGroup>
        </SectionCard>

        <SectionCard
          title="Low-stock alerts"
          description="Below reorder level"
          className="min-w-0 xl:col-span-4"
          action={<ActionLink href="/portal/pharmacy/inventory" variant="ghost">Reorder</ActionLink>}
        >
          {lowStock.length === 0 ? (
            <EmptyHint>All items are above reorder level.</EmptyHint>
          ) : (
            <VStack gap={5}>
              {lowStock.map((item) => (
                <VStack key={item.id} gap={2}>
                  <HStack justify="between" gap={3}>
                    <VStack gap={0.5} className="min-w-0">
                      <Text as="span" variant="sm" className="truncate font-medium text-foreground">
                        {item.drug}
                      </Text>
                      <Text as="span" variant="xs" className="truncate text-text-muted">
                        {item.form} · {item.supplier}
                      </Text>
                    </VStack>
                    <VStack gap={0} align="end" className="shrink-0">
                      <Text as="span" variant="sm" className="font-medium tabular-nums text-error">
                        {item.stock}
                      </Text>
                      <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                        min {item.reorderLevel}
                      </Text>
                    </VStack>
                  </HStack>
                  <ProgressBar value={stockPercent(item)} tone={stockTone(item)} />
                </VStack>
              ))}
            </VStack>
          )}
        </SectionCard>
      </Grid>

      <Grid cols={{ initial: 1, xl: 12 }} gap={{ initial: 6, lg: 8 }}>
        <SectionCard
          flush
          title="Today's deliveries"
          description="Riders across Lagos"
          className="min-w-0 xl:col-span-7"
          action={<StatusBadge tone="info">{out.length} on the road</StatusBadge>}
        >
          <ListGroup>
            {deliveries.map((d) => (
              <ListRow
                key={d.id}
                leading={<Avatar name={d.patient} />}
                title={`${d.patient} · ${d.area}`}
                subtitle={`${d.rxId} · ${d.window} · Rider: ${d.rider}`}
                trailing={<StatusBadge tone={deliveryTone[d.status]}>{d.status}</StatusBadge>}
              />
            ))}
          </ListGroup>
        </SectionCard>

        <SectionCard
          flush
          title="Interaction checks"
          description="Flagged on active prescriptions"
          className="min-w-0 xl:col-span-5"
          action={<StatusBadge tone={flagged.length ? 'error' : 'success'}>{flagged.length} open</StatusBadge>}
        >
          {flagged.length === 0 ? (
            <EmptyHint>No interaction warnings on the current queue.</EmptyHint>
          ) : (
            <ListGroup>
              {flagged.map((rx) => (
                <VStack key={rx.id} gap={1} px={{ initial: 5, lg: 6 }} py={4}>
                  <HStack justify="between" gap={3}>
                    <Text as="span" variant="sm" className="truncate font-medium text-foreground">
                      {rx.drug}
                    </Text>
                    <StatusBadge tone={rx.interaction?.severity === 'Major' ? 'error' : 'warning'}>
                      {rx.interaction?.severity}
                    </StatusBadge>
                  </HStack>
                  <Text as="span" variant="xs" className="text-text-muted">
                    {rx.patient} · {rx.id} · {rx.prescriber}
                  </Text>
                  <Text as="span" variant="xs" className="text-text-medium">
                    {rx.interaction?.reason}
                  </Text>
                </VStack>
              ))}
            </ListGroup>
          )}
        </SectionCard>
      </Grid>
    </PortalPage>
  );
}
