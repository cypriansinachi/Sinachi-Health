import { useState } from 'react';
import { HStack, Text } from '@sinachi/ui';
import { Page, PageHeader, SectionCard, Toolbar } from '../components/shared/Page';
import { SegmentedControl, type SegmentOption } from '../components/shared/SegmentedControl';
import { Cell, DataTable, type Column } from '../components/shared/DataTable';
import { StatusBadge } from '../components/shared/StatusBadge';
import { isOpenApplication, useAdminStore } from '../store/adminStore';
import { VERIFICATION_SLA_DAYS } from '../data/applications';
import { PROVIDER_TYPE_LABEL, type Application, type ProviderType } from '../data/types';
import { APPLICATION_STATUS } from '../lib/status';
import { daysSince, formatDate } from '../lib/format';
import { useOpenDetail } from '../lib/params';

type StatusFilter = 'open' | 'approved' | 'rejected' | 'all';
type TypeFilter = ProviderType | 'all';

const statusMatches: Record<StatusFilter, (a: Application) => boolean> = {
  open: isOpenApplication,
  approved: (a) => a.status === 'approved',
  rejected: (a) => a.status === 'rejected',
  all: () => true,
};

const TYPE_OPTIONS: SegmentOption<TypeFilter>[] = [
  { value: 'all', label: 'All types' },
  { value: 'doctor', label: 'Doctors' },
  { value: 'hospital', label: 'Hospitals' },
  { value: 'pharmacy', label: 'Pharmacies' },
  { value: 'diagnostic', label: 'Diagnostics' },
];

const columns: Column<Application>[] = [
  { key: 'applicant', header: 'Applicant', render: (a) => <Cell primary={a.name} secondary={a.detail} /> },
  { key: 'type', header: 'Type', render: (a) => PROVIDER_TYPE_LABEL[a.type] },
  { key: 'city', header: 'City', render: (a) => a.city },
  {
    key: 'submitted',
    header: 'Submitted',
    render: (a) => {
      const waited = daysSince(a.submittedAt);
      const overdue = a.status === 'pending' && waited > VERIFICATION_SLA_DAYS;
      return (
        <HStack gap={2}>
          <Text as="span" variant="sm" className="tabular-nums text-text-medium">
            {formatDate(a.submittedAt)}
          </Text>
          {overdue && (
            <Text as="span" variant="xs" className="font-medium text-error">
              {waited}d overdue
            </Text>
          )}
        </HStack>
      );
    },
  },
  {
    key: 'documents',
    header: 'Registry checks',
    render: (a) => {
      const matched = a.documents.filter((d) => d.verified).length;
      return (
        <Text as="span" variant="sm" className={matched === a.documents.length ? 'tabular-nums text-text-medium' : 'tabular-nums text-text-muted'}>
          {matched} of {a.documents.length} matched
        </Text>
      );
    },
  },
  {
    key: 'status',
    header: 'Status',
    align: 'right',
    render: (a) => <StatusBadge {...APPLICATION_STATUS[a.status]} />,
  },
];

export function VerificationsSection() {
  const applications = useAdminStore((s) => s.applications);
  const openDetail = useOpenDetail();
  const [status, setStatus] = useState<StatusFilter>('open');
  const [type, setType] = useState<TypeFilter>('all');

  const byType = applications.filter((a) => type === 'all' || a.type === type);
  const rows = byType
    .filter(statusMatches[status])
    .sort((a, b) => Date.parse(a.submittedAt) - Date.parse(b.submittedAt));

  const statusOptions: SegmentOption<StatusFilter>[] = [
    { value: 'open', label: 'Open', count: byType.filter(statusMatches.open).length },
    { value: 'approved', label: 'Approved', count: byType.filter(statusMatches.approved).length },
    { value: 'rejected', label: 'Rejected', count: byType.filter(statusMatches.rejected).length },
    { value: 'all', label: 'All', count: byType.length },
  ];

  return (
    <Page>
      <PageHeader
        title="Verifications"
        description={`Review licences and registrations before a provider can take bookings. Aim to decide within ${VERIFICATION_SLA_DAYS} days.`}
      />
      <SectionCard flush>
        <Toolbar>
          <SegmentedControl label="Filter by status" options={statusOptions} value={status} onChange={setStatus} />
          <SegmentedControl label="Filter by provider type" options={TYPE_OPTIONS} value={type} onChange={setType} />
        </Toolbar>
        <DataTable
          caption="Provider applications"
          columns={columns}
          rows={rows}
          getRowKey={(a) => a.id}
          onRowClick={(a) => openDetail('verifications', a.id)}
          emptyTitle={status === 'open' ? 'The queue is clear' : 'No applications'}
          emptyHint={status === 'open' ? 'Every application of this type has a decision.' : 'Try another status or type.'}
        />
      </SectionCard>
    </Page>
  );
}
