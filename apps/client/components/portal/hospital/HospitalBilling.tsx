'use client';

import * as React from 'react';
import { Bank, CurrencyNgn, HandCoins, ShieldCheck, SquaresFour, Wallet } from '@phosphor-icons/react';
import { Button, HStack, Text } from '@sinachi/ui';
import {
  Avatar,
  FilterPills,
  ListGroup,
  ListRow,
  PageHeader,
  PortalPage,
  SectionCard,
  StatGrid,
  StatusBadge,
  type StatItem,
  type Tone,
} from '@/components/portal/shared/PortalKit';
import {
  HOSPITAL_FACILITY,
  billingSnapshot,
  claimsPipeline,
  invoices as initialInvoices,
  outstandingBalances,
  type Invoice,
  type InvoiceStatus,
} from '@/lib/mocks/hospital';
import {
  ActionLink,
  ButtonLabel,
  CellStack,
  DataTable,
  DoneMark,
  PipelineStrip,
  SearchField,
  Toolbar,
  formatNaira,
  rowActionClass,
  type Column,
} from './OperationsKit';

const statusFilters = ['All', 'Paid', 'Pending', 'Overdue', 'Claim submitted'] as const;
type StatusFilter = (typeof statusFilters)[number];

const invoiceTone: Record<InvoiceStatus, Tone> = {
  Paid: 'success',
  Pending: 'warning',
  Overdue: 'error',
  'Claim submitted': 'info',
};


export function HospitalBilling() {
  const [invoices, setInvoices] = React.useState(initialInvoices);
  const [status, setStatus] = React.useState<StatusFilter>('All');
  const [query, setQuery] = React.useState('');

  const recordPayment = (id: string) =>
    setInvoices((current) => current.map((inv) => (inv.id === id ? { ...inv, status: 'Paid' } : inv)));

  const counts = statusFilters.reduce(
    (acc, option) => {
      acc[option] = option === 'All' ? invoices.length : invoices.filter((inv) => inv.status === option).length;
      return acc;
    },
    {} as Record<StatusFilter, number>,
  );

  const q = query.trim().toLowerCase();
  const rows = invoices.filter((inv) => {
    const statusMatch = status === 'All' || inv.status === status;
    const text = `${inv.id} ${inv.patient} ${inv.payer} ${inv.service}`.toLowerCase();
    return statusMatch && (!q || text.includes(q));
  });

  const b = billingSnapshot;
  const stats: StatItem[] = [
    { icon: CurrencyNgn, label: 'Revenue (MTD)', value: formatNaira(b.revenueMtd, { compact: true }), hint: 'Billed this month', delta: b.revenueDelta },
    { icon: Wallet, label: 'Collected (MTD)', value: formatNaira(b.collectedMtd, { compact: true }), hint: `${Math.round((b.collectedMtd / b.revenueMtd) * 100)}% of billed`, delta: b.collectedDelta },
    { icon: HandCoins, label: 'Outstanding', value: formatNaira(b.outstanding, { compact: true }), hint: 'Patients, HMOs and corporates', delta: b.outstandingDelta, upIsGood: false },
    { icon: ShieldCheck, label: 'Claim approval', value: `${b.claimApprovalRate}%`, hint: 'Last 90 days', delta: b.claimApprovalDelta },
  ];

  const invoiceColumns: Column<Invoice>[] = [
    { key: 'id', header: 'Invoice', render: (row) => <CellStack mono primary={row.id} secondary={`Issued ${row.issued}`} /> },
    { key: 'patient', header: 'Patient', mobile: 'primary', render: (row) => <CellStack primary={row.patient} secondary={row.service} /> },
    { key: 'payer', header: 'Payer', render: (row) => <span className="whitespace-nowrap">{row.payer}</span> },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      render: (row) => (
        <Text as="span" variant="sm" className="whitespace-nowrap font-medium tabular-nums text-foreground">
          {formatNaira(row.amount)}
        </Text>
      ),
    },
    { key: 'due', header: 'Due', render: (row) => <span className="whitespace-nowrap">{row.due}</span> },
    {
      key: 'status',
      header: 'Status',
      mobile: 'trailing',
      render: (row) => <StatusBadge tone={invoiceTone[row.status]}>{row.status}</StatusBadge>,
    },
    {
      key: 'action',
      header: 'Actions',
      srOnlyHeader: true,
      align: 'right',
      render: (row) =>
        row.status === 'Paid' ? (
          <DoneMark>Settled</DoneMark>
        ) : (
          <Button
            size="sm"
            variant="outline"
            className={rowActionClass}
            onClick={() => recordPayment(row.id)}
            aria-label={`Record payment for ${row.id}`}
          >
            <ButtonLabel icon={Bank}>Record payment</ButtonLabel>
          </Button>
        ),
    },
  ];

  const totalOutstanding = outstandingBalances.reduce((sum, ob) => sum + ob.amount, 0);

  return (
    <PortalPage>
      <PageHeader
        eyebrow={HOSPITAL_FACILITY}
        title="Billing & claims"
        description="Invoices, HMO and insurance claims, and who still owes what."
        actions={
          <ActionLink href="/portal/hospital" icon={SquaresFour}>
            Hospital overview
          </ActionLink>
        }
      />

      <StatGrid items={stats} />

      <SectionCard
        title="HMO and insurance claims"
        description="Claims moving through the payer pipeline this quarter"
        action={
          <Text as="span" variant="xs" className="tabular-nums text-text-muted">
            {claimsPipeline.reduce((sum, c) => sum + c.count, 0)} claims
          </Text>
        }
      >
        <PipelineStrip
          label="Claims pipeline"
          stages={claimsPipeline.map((stage) => ({
            label: stage.stage,
            count: stage.count,
            hint: formatNaira(stage.value, { compact: true }),
          }))}
        />
      </SectionCard>

      <SectionCard flush title="Invoices" description="December billing cycle">
        <Toolbar>
          <FilterPills label="Filter invoices by status" options={statusFilters} value={status} onChange={setStatus} counts={counts} />
          <SearchField id="invoice-search" label="Search invoices" value={query} onChange={setQuery} placeholder="Search invoices" />
        </Toolbar>
        <DataTable
          caption="Invoices"
          columns={invoiceColumns}
          rows={rows}
          getRowKey={(row) => row.id}
          minWidth="min-w-[960px]"
          emptyMessage="No invoices match this status and search."
        />
      </SectionCard>

      <SectionCard
        flush
        title="Outstanding balances"
        description={`${formatNaira(totalOutstanding)} across ${outstandingBalances.length} accounts`}
      >
        <ListGroup>
          {outstandingBalances.map((ob) => {
            const ageTone: Tone = ob.daysOutstanding > 60 ? 'error' : ob.daysOutstanding > 30 ? 'warning' : 'neutral';
            return (
              <ListRow
                key={ob.id}
                leading={<Avatar name={ob.account.replace('Corporate · ', '')} />}
                title={ob.account}
                subtitle={ob.kind}
                trailing={
                  <HStack direction={{ initial: 'col-reverse', sm: 'row' }} align={{ initial: 'end', sm: 'center' }} gap={{ initial: 1, sm: 6 }}>
                    <StatusBadge tone={ageTone}>{ob.daysOutstanding} days</StatusBadge>
                    <Text as="span" variant="sm" className="whitespace-nowrap text-right font-medium tabular-nums text-foreground sm:w-28">
                      {formatNaira(ob.amount)}
                    </Text>
                  </HStack>
                }
              />
            );
          })}
        </ListGroup>
      </SectionCard>
    </PortalPage>
  );
}
