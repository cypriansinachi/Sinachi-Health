'use client';

import * as React from 'react';
import { ArrowRight, Gauge, PencilSimpleLine } from '@phosphor-icons/react';
import { Button, Text, VStack } from '@sinachi/ui';
import { FilterPills, PageHeader, PortalPage, SectionCard, StatusBadge } from '@/components/portal/shared/PortalKit';
import {
  ActionLink,
  ButtonLabel,
  CellStack,
  DataTable,
  DoneMark,
  FlagText,
  PipelineStrip,
  SearchField,
  Toolbar,
  formatMinutes,
  rowActionClass,
  type Column,
} from '@/components/portal/hospital/OperationsKit';
import { DIAGNOSTIC_FACILITY, orderStages, testOrders, type TestOrder } from '@/lib/mocks/diagnostic';
import { compareOrders, nextStage, priorityTone, stageTone, tatTone } from './diagnostic-utils';
import { OrderDetailDialog, type ReleasePayload } from './OrderDetailDialog';

const stageFilters = ['All', ...orderStages] as const;
type StageFilter = (typeof stageFilters)[number];

export function DiagnosticOrders() {
  const [orders, setOrders] = React.useState(testOrders);
  const [stage, setStage] = React.useState<StageFilter>('All');
  const [query, setQuery] = React.useState('');
  const [selectedId, setSelectedId] = React.useState<string | null>(null);

  const selected = orders.find((o) => o.id === selectedId) ?? null;

  const advance = (id: string) =>
    setOrders((current) =>
      current.map((o) => {
        if (o.id !== id) return o;
        const next = nextStage(o.stage);
        return next ? { ...o, stage: next } : o;
      }),
    );

  const release = (id: string, { values, findings }: ReleasePayload) =>
    setOrders((current) =>
      current.map((o) =>
        o.id === id
          ? {
              ...o,
              stage: 'Released',
              findings: findings ?? o.findings,
              analytes: o.analytes?.map((a) => ({ ...a, value: values[a.id] ?? a.value })),
            }
          : o,
      ),
    );

  const counts = stageFilters.reduce(
    (acc, option) => {
      acc[option] = option === 'All' ? orders.length : orders.filter((o) => o.stage === option).length;
      return acc;
    },
    {} as Record<StageFilter, number>,
  );

  const q = query.trim().toLowerCase();
  const rows = orders
    .filter((o) => {
      const stageMatch = stage === 'All' || o.stage === stage;
      const text = `${o.id} ${o.patient} ${o.test} ${o.referrer}`.toLowerCase();
      return stageMatch && (!q || text.includes(q));
    })
    .sort(compareOrders);

  const columns: Column<TestOrder>[] = [
    {
      key: 'id',
      header: 'Order',
      render: (o) => (
        <VStack gap={0.5} align={{ initial: 'end', md: 'start' }}>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              setSelectedId(o.id);
            }}
            className="whitespace-nowrap rounded-sm font-mono text-xs font-medium text-brand-primary underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/30"
            aria-label={`Open order ${o.id} for ${o.patient}`}
          >
            {o.id}
          </button>
          <Text as="span" variant="xs" className="tabular-nums text-text-muted">
            {o.orderedAt}
          </Text>
        </VStack>
      ),
    },
    {
      key: 'patient',
      header: 'Patient',
      mobile: 'primary',
      render: (o) => <CellStack primary={o.patient} secondary={`${o.age}${o.sex} · ${o.specimen}`} />,
    },
    { key: 'test', header: 'Test', className: 'min-w-44 max-w-56', mobile: 'primary', render: (o) => <CellStack wrap primary={o.test} secondary={o.department} /> },
    { key: 'referrer', header: 'Referring doctor', render: (o) => <span className="whitespace-nowrap">{o.referrer}</span> },
    { key: 'priority', header: 'Priority', render: (o) => <StatusBadge tone={priorityTone[o.priority]}>{o.priority}</StatusBadge> },
    {
      key: 'stage',
      header: 'Stage',
      mobile: 'trailing',
      render: (o) => <StatusBadge tone={stageTone[o.stage]}>{o.stage}</StatusBadge>,
    },
    {
      key: 'tat',
      header: 'TAT',
      align: 'right',
      render: (o) => {
        const tone = o.stage === 'Released' ? 'neutral' : tatTone(o);
        return (
          <VStack gap={0.5} align="end">
            <FlagText tone={tone === 'error' ? 'error' : tone === 'warning' ? 'warning' : 'neutral'}>
              {formatMinutes(o.elapsedMins)}
            </FlagText>
            <Text as="span" variant="xs" className="whitespace-nowrap tabular-nums text-text-muted">
              of {formatMinutes(o.targetMins)}
            </Text>
          </VStack>
        );
      },
    },
    {
      key: 'action',
      header: 'Actions',
      srOnlyHeader: true,
      align: 'right',
      render: (o) => {
        if (o.stage === 'Released') return <DoneMark>Released</DoneMark>;
        const isReview = o.stage === 'Review';
        const next = nextStage(o.stage);
        return (
          <Button
            size="sm"
            variant="outline"
            className={rowActionClass}
            onClick={(event) => {
              event.stopPropagation();
              if (isReview) setSelectedId(o.id);
              else advance(o.id);
            }}
            aria-label={isReview ? `Enter results for ${o.id}` : `Advance ${o.id} to ${next}`}
          >
            {isReview ? (
              <ButtonLabel icon={PencilSimpleLine}>Enter results</ButtonLabel>
            ) : (
              <ButtonLabel icon={ArrowRight}>Advance stage</ButtonLabel>
            )}
          </Button>
        );
      },
    },
  ];

  return (
    <PortalPage>
      <PageHeader
        eyebrow={DIAGNOSTIC_FACILITY}
        title="Test orders"
        description="Every lab and imaging order from request to report. Open an order to enter results."
        actions={
          <ActionLink href="/portal/diagnostic/equipment" icon={Gauge}>
            Equipment
          </ActionLink>
        }
      />

      <SectionCard title="Order pipeline" description="From request to released report">
        <PipelineStrip label="Order pipeline" stages={orderStages.map((s) => ({ label: s, count: counts[s] }))} />
      </SectionCard>

      <SectionCard flush title="Orders" description="Open work first, sorted by priority and turnaround risk">
        <Toolbar>
          <FilterPills label="Filter orders by stage" options={stageFilters} value={stage} onChange={setStage} counts={counts} />
          <SearchField id="order-search" label="Search orders" value={query} onChange={setQuery} placeholder="Search orders" />
        </Toolbar>
        <DataTable
          caption="Diagnostic test orders"
          columns={columns}
          rows={rows}
          getRowKey={(o) => o.id}
          onRowClick={(o) => setSelectedId(o.id)}
          minWidth="min-w-[1000px]"
          emptyMessage="No orders in this stage."
        />
      </SectionCard>

      <OrderDetailDialog
        order={selected}
        onOpenChange={(open) => !open && setSelectedId(null)}
        onAdvance={advance}
        onRelease={(id, payload) => {
          release(id, payload);
        }}
      />
    </PortalPage>
  );
}
