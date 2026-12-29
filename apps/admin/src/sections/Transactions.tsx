import { useState } from 'react';
import { Box, Button, HStack, Text, VStack } from '@sinachi/ui';
import { Page, PageHeader, SectionCard, Toolbar } from '../components/shared/Page';
import { SearchField } from '../components/shared/SearchField';
import { SegmentedControl, type SegmentOption } from '../components/shared/SegmentedControl';
import { Cell, DataTable, type Column } from '../components/shared/DataTable';
import { StatusBadge } from '../components/shared/StatusBadge';
import { needsReview, useAdminStore } from '../store/adminStore';
import { TRANSACTION_KIND_LABEL, type Transaction, type TransactionStatus } from '../data/types';
import { transactionStatus } from '../lib/status';
import { formatNaira, formatShortDateTime } from '../lib/format';
import { useSectionQuery } from '../lib/params';

type StatusFilter = TransactionStatus | 'all';

function ReviewAction({ transaction }: { transaction: Transaction }) {
  const markReviewed = useAdminStore((s) => s.markTransactionReviewed);
  if (!needsReview(transaction)) return null;
  return (
    <Button variant="outline" size="sm" className="-my-1 h-8 px-3 text-xs" onClick={() => markReviewed(transaction.id)}>
      Mark reviewed
    </Button>
  );
}

const columns: Column<Transaction>[] = [
  {
    key: 'ref',
    header: 'Reference',
    render: (t) => (
      <Cell
        primary={t.id}
        secondary={
          needsReview(t) ? (
            <Text as="span" variant="xs" className="block max-w-[240px] truncate text-error" title={t.flagReason}>
              {t.flagReason}
            </Text>
          ) : (
            TRANSACTION_KIND_LABEL[t.kind]
          )
        }
      />
    ),
  },
  { key: 'patient', header: 'Patient', render: (t) => t.patient },
  {
    key: 'provider',
    header: 'Provider',
    render: (t) => (
      <Text as="span" variant="sm" className="block max-w-[220px] truncate text-text-medium" title={t.provider}>
        {t.provider}
      </Text>
    ),
  },
  {
    key: 'date',
    header: 'Date',
    render: (t) => <Cell primary={<Box as="span" className="font-normal tabular-nums text-text-medium">{formatShortDateTime(t.createdAt)}</Box>} secondary={t.method} />,
  },
  {
    key: 'amount',
    header: 'Amount',
    align: 'right',
    className: 'tabular-nums font-medium text-foreground',
    render: (t) => formatNaira(t.amount),
  },
  { key: 'status', header: 'Status', render: (t) => <StatusBadge {...transactionStatus(t)} /> },
  { key: 'action', header: 'Review', srOnlyHeader: true, align: 'right', render: (t) => <ReviewAction transaction={t} /> },
];

function sum(list: Transaction[]) {
  return list.reduce((total, t) => total + t.amount, 0);
}

export function TransactionsSection() {
  const transactions = useAdminStore((s) => s.transactions);
  const [query, setQuery] = useSectionQuery();
  const [status, setStatus] = useState<StatusFilter>('all');

  const q = query.trim().toLowerCase();
  const searched = transactions.filter(
    (t) => !q || [t.id, t.patient, t.provider].some((field) => field.toLowerCase().includes(q)),
  );
  const rows = searched.filter((t) => status === 'all' || t.status === status);

  const settled = transactions.filter((t) => t.status === 'settled');
  const pending = transactions.filter((t) => t.status === 'pending');
  const openFlags = transactions.filter(needsReview).length;

  const count = (s: TransactionStatus) => searched.filter((t) => t.status === s).length;
  const options: SegmentOption<StatusFilter>[] = [
    { value: 'all', label: 'All', count: searched.length },
    { value: 'settled', label: 'Settled', count: count('settled') },
    { value: 'pending', label: 'Pending', count: count('pending') },
    { value: 'refunded', label: 'Refunded', count: count('refunded') },
    { value: 'flagged', label: 'Flagged', count: count('flagged') },
  ];

  return (
    <Page>
      <PageHeader
        title="Transactions"
        description="Consultation, pharmacy and lab payments from the last 7 days."
      />

      <HStack gap={{ initial: 6, md: 10 }} wrap="wrap">
        <Summary label="Settled" value={formatNaira(sum(settled))} hint={`${settled.length} payments`} />
        <Summary label="Pending settlement" value={formatNaira(sum(pending))} hint={`${pending.length} payments`} />
        <Summary
          label="Flagged for review"
          value={String(openFlags)}
          hint={openFlags ? 'Hold settlement until reviewed' : 'All reviewed'}
          tone={openFlags ? 'error' : 'muted'}
        />
      </HStack>

      <SectionCard flush>
        <Toolbar>
          <SearchField
            id="transaction-search"
            label="Search transactions"
            value={query}
            onChange={(value) => setQuery(value || null)}
            placeholder="Search reference or name"
          />
          <SegmentedControl label="Filter by status" options={options} value={status} onChange={setStatus} />
        </Toolbar>
        <DataTable
          caption="Transactions"
          columns={columns}
          rows={rows}
          getRowKey={(t) => t.id}
          minWidth="min-w-[940px]"
        />
      </SectionCard>
    </Page>
  );
}

function Summary({ label, value, hint, tone = 'muted' }: { label: string; value: string; hint: string; tone?: 'muted' | 'error' }) {
  return (
    <VStack gap={0.5}>
      <Text as="span" variant="sm" className="text-text-muted">
        {label}
      </Text>
      <Text as="span" className="text-xl font-semibold tabular-nums tracking-tight text-foreground">
        {value}
      </Text>
      <Text as="span" variant="xs" className={tone === 'error' ? 'text-error' : 'text-text-muted'}>
        {hint}
      </Text>
    </VStack>
  );
}
