'use client';

import * as React from 'react';
import { ArrowRight, Package, Truck, Warning } from '@phosphor-icons/react';
import { Button, HStack, Text, VStack, cn } from '@sinachi/ui';
import {
  FilterPills,
  PageHeader,
  PortalPage,
  SectionCard,
  StatusBadge,
} from '@/components/portal/shared/PortalKit';
import {
  ActionLink,
  ButtonLabel,
  CellStack,
  DataTable,
  DoneMark,
  PipelineStrip,
  SearchField,
  Toolbar,
  rowActionClass,
  type Column,
} from '@/components/portal/hospital/OperationsKit';
import { PHARMACY_FACILITY, prescriptions as initialPrescriptions, rxStatuses, type Prescription } from '@/lib/mocks/pharmacy';
import { advanceLabel, compareRx, nextRxStatus, rxPriorityTone, rxStatusTone } from './pharmacy-utils';

const statusFilters = ['All', ...rxStatuses] as const;
type StatusFilter = (typeof statusFilters)[number];

export function InteractionWarning({ rx, compact }: { rx: Prescription; compact?: boolean }) {
  if (!rx.interaction) return null;
  const major = rx.interaction.severity === 'Major';
  return (
    <HStack as="span" gap={1.5} align="start" className={cn(major ? 'text-error' : 'text-warning')}>
      <Warning size={14} aria-hidden className="mt-0.5 shrink-0" />
      <Text as="span" variant="xs" className={cn('text-left', major ? 'text-error' : 'text-text-medium', compact && 'line-clamp-1')}>
        <span className="font-medium">{rx.interaction.severity} interaction:</span> {rx.interaction.reason}
      </Text>
    </HStack>
  );
}

export function PharmacyQueue() {
  const [queue, setQueue] = React.useState(initialPrescriptions);
  const [status, setStatus] = React.useState<StatusFilter>('All');
  const [query, setQuery] = React.useState('');

  const advance = (id: string) =>
    setQueue((current) =>
      current.map((rx) => {
        if (rx.id !== id) return rx;
        const next = nextRxStatus(rx);
        return next ? { ...rx, status: next } : rx;
      }),
    );

  const counts = statusFilters.reduce(
    (acc, option) => {
      acc[option] = option === 'All' ? queue.length : queue.filter((rx) => rx.status === option).length;
      return acc;
    },
    {} as Record<StatusFilter, number>,
  );

  const q = query.trim().toLowerCase();
  const rows = queue
    .filter((rx) => {
      const statusMatch = status === 'All' || rx.status === status;
      const text = `${rx.id} ${rx.patient} ${rx.prescriber} ${rx.drug}`.toLowerCase();
      return statusMatch && (!q || text.includes(q));
    })
    .sort(compareRx);

  const flagged = queue.filter((rx) => rx.interaction && nextRxStatus(rx)).length;

  const columns: Column<Prescription>[] = [
    { key: 'id', header: 'Rx', render: (rx) => <CellStack mono primary={rx.id} secondary={`Received ${rx.receivedAt}`} /> },
    { key: 'patient', header: 'Patient', mobile: 'primary', render: (rx) => <CellStack primary={rx.patient} secondary={rx.prescriber} /> },
    {
      key: 'drug',
      header: 'Drug and dose',
      className: 'min-w-64',
      mobile: 'primary',
      render: (rx) => (
        <VStack gap={1.5} className="min-w-0">
          <CellStack primary={rx.drug} secondary={`${rx.dose} · ${rx.quantity}`} />
          <InteractionWarning rx={rx} />
        </VStack>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (rx) => <StatusBadge tone={rxPriorityTone[rx.priority]}>{rx.priority}</StatusBadge>,
    },
    {
      key: 'fulfilment',
      header: 'Fulfilment',
      render: (rx) => (
        <HStack as="span" gap={1.5} className="whitespace-nowrap">
          {rx.fulfilment === 'Delivery' ? (
            <Truck size={14} aria-hidden className="shrink-0 text-text-muted" />
          ) : (
            <Package size={14} aria-hidden className="shrink-0 text-text-muted" />
          )}
          {rx.fulfilment}
        </HStack>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      mobile: 'trailing',
      render: (rx) => <StatusBadge tone={rxStatusTone[rx.status]}>{rx.status}</StatusBadge>,
    },
    {
      key: 'action',
      header: 'Actions',
      srOnlyHeader: true,
      align: 'right',
      render: (rx) => {
        const next = nextRxStatus(rx);
        if (!next) return <DoneMark>Done</DoneMark>;
        const label = rx.status === 'Ready' ? (rx.fulfilment === 'Delivery' ? 'Mark delivered' : 'Mark picked up') : advanceLabel[rx.status];
        return (
          <Button
            size="sm"
            variant="outline"
            onClick={() => advance(rx.id)}
            aria-label={`${label} for ${rx.id} (moves to ${next})`}
            className={rowActionClass}
          >
            <ButtonLabel icon={ArrowRight}>{label}</ButtonLabel>
          </Button>
        );
      },
    },
  ];

  return (
    <PortalPage>
      <PageHeader
        eyebrow={PHARMACY_FACILITY}
        title="Prescription queue"
        description="Verify, fill and hand over every prescription. Interactions are flagged before release."
        actions={
          <ActionLink href="/portal/pharmacy/inventory" icon={Package}>
            Inventory
          </ActionLink>
        }
      />

      <SectionCard
        title="Today's flow"
        description="New, verifying, filling, ready, then picked up or delivered"
        action={flagged > 0 ? <StatusBadge tone="error">{flagged} interaction flags</StatusBadge> : undefined}
      >
        <PipelineStrip
          label="Prescription flow"
          stages={rxStatuses.map((s) => ({ label: s, count: counts[s] }))}
        />
      </SectionCard>

      <SectionCard flush title="Queue" description="Active work first, then by priority and time received">
        <Toolbar>
          <FilterPills label="Filter prescriptions by status" options={statusFilters} value={status} onChange={setStatus} counts={counts} />
          <SearchField id="rx-search" label="Search prescriptions" value={query} onChange={setQuery} placeholder="Search prescriptions" />
        </Toolbar>
        <DataTable
          caption="Prescription queue"
          columns={columns}
          rows={rows}
          getRowKey={(rx) => rx.id}
          minWidth="min-w-[960px]"
          highlightRow={(rx) => rx.interaction?.severity === 'Major' && nextRxStatus(rx) !== null}
          emptyMessage="No prescriptions in this status."
        />
      </SectionCard>
    </PortalPage>
  );
}
