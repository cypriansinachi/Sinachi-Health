'use client';

import * as React from 'react';
import { CheckCircle, ClipboardText, Gauge, SealCheck, Wrench } from '@phosphor-icons/react';
import { Button, Grid, HStack, Text, VStack } from '@sinachi/ui';
import {
  FilterPills,
  ListGroup,
  ListRow,
  PageHeader,
  PortalPage,
  ProgressBar,
  SectionCard,
  StatGrid,
  StatusBadge,
  loadTone,
  type StatItem,
} from '@/components/portal/shared/PortalKit';
import {
  ActionLink,
  ButtonLabel,
  CellStack,
  DataTable,
  FlagText,
  Toolbar,
  rowActionClass,
  type Column,
} from '@/components/portal/hospital/OperationsKit';
import { DIAGNOSTIC_FACILITY, equipment as initialEquipment, qcLog, type Equipment, type EquipmentStatus } from '@/lib/mocks/diagnostic';
import { equipmentTone, qcTone } from './diagnostic-utils';

const statusFilters = ['All', 'Operational', 'Calibration due', 'Maintenance', 'Down'] as const;
type StatusFilter = (typeof statusFilters)[number];

function lastQcLabel(days: number) {
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

function nextServiceLabel(days: number) {
  if (days < 0) return `Overdue ${Math.abs(days)}d`;
  if (days === 0) return 'Today';
  return `In ${days} days`;
}

export function DiagnosticEquipment() {
  const [items, setItems] = React.useState(initialEquipment);
  const [status, setStatus] = React.useState<StatusFilter>('All');

  const runQc = (id: string) =>
    setItems((current) =>
      current.map((eq) =>
        eq.id === id
          ? {
              ...eq,
              lastQcDaysAgo: 0,
              status: eq.status === 'Calibration due' ? 'Operational' : eq.status,
              note: eq.status === 'Calibration due' ? 'Calibrated & QC passed just now' : eq.note,
            }
          : eq,
      ),
    );

  const countOf = (s: EquipmentStatus) => items.filter((eq) => eq.status === s).length;
  const counts = statusFilters.reduce(
    (acc, option) => {
      acc[option] = option === 'All' ? items.length : countOf(option);
      return acc;
    },
    {} as Record<StatusFilter, number>,
  );

  const rows = items.filter((eq) => status === 'All' || eq.status === status);
  const qcPass = qcLog.filter((r) => r.outcome === 'Pass').length;
  const qcPassRate = Math.round((qcPass / qcLog.length) * 100);
  const running = items.filter((eq) => eq.utilisation > 0);
  const avgUtil = Math.round(running.reduce((sum, eq) => sum + eq.utilisation, 0) / Math.max(1, running.length));

  const stats: StatItem[] = [
    { icon: CheckCircle, label: 'Operational', value: `${countOf('Operational')}/${items.length}`, hint: `Avg utilisation ${avgUtil}%` },
    { icon: Gauge, label: 'Calibration due', value: `${countOf('Calibration due')}`, hint: 'Run QC to clear' },
    { icon: Wrench, label: 'Out of service', value: `${countOf('Maintenance') + countOf('Down')}`, hint: 'Engineer notified', delta: '+1', upIsGood: false },
    { icon: SealCheck, label: 'QC pass rate', value: `${qcPassRate}%`, hint: `${qcPass} of ${qcLog.length} runs, last 7 days`, delta: '-4%' },
  ];

  const columns: Column<Equipment>[] = [
    { key: 'name', header: 'Equipment', render: (eq) => <CellStack primary={eq.name} secondary={`${eq.type} · ${eq.model}`} /> },
    {
      key: 'location',
      header: 'Location',
      render: (eq) => (
        <VStack gap={0.5} align={{ initial: 'end', md: 'start' }} className="min-w-0">
          <span>{eq.location}</span>
          {eq.note && (
            <Text as="span" variant="xs" className="max-w-48 truncate text-text-muted">
              {eq.note}
            </Text>
          )}
        </VStack>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      mobile: 'trailing',
      render: (eq) => <StatusBadge tone={equipmentTone[eq.status]}>{eq.status}</StatusBadge>,
    },
    {
      key: 'qc',
      header: 'Last QC',
      render: (eq) => (
        <FlagText tone={eq.lastQcDaysAgo > 2 ? 'warning' : 'neutral'}>{lastQcLabel(eq.lastQcDaysAgo)}</FlagText>
      ),
    },
    {
      key: 'util',
      header: 'Utilisation',
      align: 'right',
      className: 'min-w-36',
      render: (eq) => (
        <HStack gap={3} justify="end">
          <ProgressBar
            value={eq.utilisation}
            tone={eq.utilisation === 0 ? 'neutral' : loadTone(eq.utilisation)}
            className="hidden h-1.5 w-20 md:block"
          />
          <Text as="span" variant="sm" className="w-10 shrink-0 text-right tabular-nums text-foreground">
            {eq.utilisation}%
          </Text>
        </HStack>
      ),
    },
    {
      key: 'service',
      header: 'Next service',
      render: (eq) => (
        <FlagText tone={eq.nextServiceInDays < 0 ? 'error' : eq.nextServiceInDays <= 7 ? 'warning' : 'neutral'}>
          {nextServiceLabel(eq.nextServiceInDays)}
        </FlagText>
      ),
    },
    {
      key: 'action',
      header: 'Actions',
      srOnlyHeader: true,
      align: 'right',
      render: (eq) => (
        <Button
          size="sm"
          variant="outline"
          disabled={eq.status === 'Down' || eq.status === 'Maintenance'}
          onClick={() => runQc(eq.id)}
          aria-label={`Run QC on ${eq.name}`}
          className={rowActionClass}
        >
          <ButtonLabel icon={SealCheck}>{eq.status === 'Calibration due' ? 'Calibrate' : 'Run QC'}</ButtonLabel>
        </Button>
      ),
    },
  ];

  const byOutcome = (['Pass', 'Warning', 'Fail'] as const).map((outcome) => ({
    outcome,
    count: qcLog.filter((r) => r.outcome === outcome).length,
  }));

  return (
    <PortalPage>
      <PageHeader
        eyebrow={DIAGNOSTIC_FACILITY}
        title="Equipment and QC"
        description="Analyzer and imaging status, utilisation, service schedule and quality-control history."
        actions={
          <ActionLink href="/portal/diagnostic/orders" icon={ClipboardText}>
            Test orders
          </ActionLink>
        }
      />

      <StatGrid items={stats} />

      <SectionCard flush title="Equipment" description={`${items.length} devices across lab and imaging`}>
        <Toolbar>
          <FilterPills label="Filter equipment by status" options={statusFilters} value={status} onChange={setStatus} counts={counts} />
        </Toolbar>
        <DataTable
          caption="Diagnostic equipment"
          columns={columns}
          rows={rows}
          getRowKey={(eq) => eq.id}
          minWidth="min-w-[1000px]"
          highlightRow={(eq) => eq.status === 'Down'}
          emptyMessage="No equipment in this status."
        />
      </SectionCard>

      <Grid cols={{ initial: 1, xl: 12 }} gap={{ initial: 6, lg: 8 }}>
        <SectionCard flush title="QC log" description="Most recent control runs" className="min-w-0 xl:col-span-8">
          <ListGroup>
            {qcLog.map((run) => (
              <ListRow
                key={run.id}
                title={`${run.equipment} · ${run.control}`}
                subtitle={`${run.time} · ${run.by}${run.note ? ` · ${run.note}` : ''}`}
                trailing={<StatusBadge tone={qcTone[run.outcome]}>{run.outcome}</StatusBadge>}
              />
            ))}
          </ListGroup>
        </SectionCard>

        <SectionCard title="QC summary" description="Last 7 days" className="min-w-0 xl:col-span-4">
          <VStack gap={5}>
            <VStack gap={1}>
              <Text as="span" className="text-3xl font-semibold tabular-nums text-foreground">
                {qcPassRate}%
              </Text>
              <Text as="span" variant="xs" className="text-text-muted">
                First-run pass rate · target 95%
              </Text>
            </VStack>
            {byOutcome.map(({ outcome, count }) => (
              <VStack key={outcome} gap={2}>
                <HStack justify="between">
                  <Text as="span" variant="sm" className="text-foreground">
                    {outcome}
                  </Text>
                  <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                    {count} {count === 1 ? 'run' : 'runs'}
                  </Text>
                </HStack>
                <ProgressBar value={(count / qcLog.length) * 100} tone={qcTone[outcome]} />
              </VStack>
            ))}
          </VStack>
        </SectionCard>
      </Grid>
    </PortalPage>
  );
}
