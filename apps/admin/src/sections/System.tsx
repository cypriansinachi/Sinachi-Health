import { Box, HStack, Text } from '@sinachi/ui';
import { Page, PageHeader, SectionCard } from '../components/shared/Page';
import { Cell, DataTable, type Column } from '../components/shared/DataTable';
import { ListGroup, ListRow } from '../components/shared/ListRow';
import { StatusBadge } from '../components/shared/StatusBadge';
import { ActorAvatar } from '../components/shared/Avatar';
import { useAdminStore } from '../store/adminStore';
import { services, type Service } from '../data/system';
import { SERVICE_STATUS } from '../lib/status';
import { formatDateTime, groupThousands } from '../lib/format';

const LATENCY_BUDGET_MS = 500;

const columns: Column<Service>[] = [
  {
    key: 'service',
    header: 'Service',
    render: (s) => <Cell primary={<Box as="span" className="font-mono text-[13px]">{s.name}</Box>} secondary={s.description} />,
  },
  { key: 'region', header: 'Region', render: (s) => s.region },
  { key: 'uptime', header: 'Uptime (30 days)', align: 'right', className: 'tabular-nums', render: (s) => `${s.uptime.toFixed(2)}%` },
  {
    key: 'p95',
    header: 'p95 latency',
    align: 'right',
    render: (s) => (
      <Text as="span" variant="sm" className={s.p95Ms > LATENCY_BUDGET_MS ? 'tabular-nums font-medium text-error' : 'tabular-nums text-text-medium'}>
        {groupThousands(s.p95Ms)} ms
      </Text>
    ),
  },
  { key: 'status', header: 'Status', align: 'right', render: (s) => <StatusBadge {...SERVICE_STATUS[s.status]} /> },
];

export function SystemSection() {
  const audit = useAdminStore((s) => s.audit);
  const operational = services.filter((s) => s.status === 'operational').length;

  return (
    <Page>
      <PageHeader
        title="System"
        description={`${operational} of ${services.length} services operational. Latency budget is ${LATENCY_BUDGET_MS} ms at p95.`}
      />

      <SectionCard flush title="Service health" description="Rolling 30-day uptime, latency over the last hour">
        <DataTable caption="Service health" columns={columns} rows={services} getRowKey={(s) => s.id} minWidth="min-w-[720px]" />
      </SectionCard>

      <SectionCard flush title="Audit log" description="Every admin decision and automated risk action">
        <ListGroup>
          {audit.map((entry) => (
            <ListRow
              key={entry.id}
              leading={<ActorAvatar actor={entry.actor} />}
              title={
                <>
                  <Text as="span" variant="sm" className="font-medium text-foreground">
                    {entry.actor}
                  </Text>{' '}
                  <Text as="span" variant="sm" className="text-text-muted">
                    {entry.action}
                  </Text>{' '}
                  <Text as="span" variant="sm" className="text-foreground">
                    {entry.target}
                  </Text>
                </>
              }
              trailing={
                <HStack gap={3}>
                  <Text as="span" variant="xs" className="hidden font-mono text-text-muted sm:inline">
                    {entry.id}
                  </Text>
                  <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                    {formatDateTime(entry.at)}
                  </Text>
                </HStack>
              }
            />
          ))}
        </ListGroup>
      </SectionCard>
    </Page>
  );
}
