import { HStack } from '@sinachi/ui';
import { Page, PageHeader, SectionCard, Toolbar } from '../components/shared/Page';
import { SearchField } from '../components/shared/SearchField';
import { Cell, DataTable, type Column } from '../components/shared/DataTable';
import { StatusBadge } from '../components/shared/StatusBadge';
import { Avatar } from '../components/shared/Avatar';
import { useAdminStore } from '../store/adminStore';
import type { Patient } from '../data/types';
import { PATIENT_STATUS } from '../lib/status';
import { formatDate, groupThousands, maskPhone } from '../lib/format';
import { useSectionQuery } from '../lib/params';

const columns: Column<Patient>[] = [
  {
    key: 'name',
    header: 'Patient',
    render: (p) => (
      <HStack gap={3}>
        <Avatar name={p.name} size="sm" />
        <Cell primary={p.name} secondary={maskPhone(p.phone)} />
      </HStack>
    ),
  },
  { key: 'id', header: 'Patient ID', className: 'tabular-nums', render: (p) => p.id },
  { key: 'city', header: 'City', render: (p) => p.city },
  { key: 'plan', header: 'Plan', render: (p) => p.plan },
  { key: 'visit', header: 'Last visit', className: 'tabular-nums', render: (p) => formatDate(p.lastVisit) },
  { key: 'status', header: 'Status', align: 'right', render: (p) => <StatusBadge {...PATIENT_STATUS[p.status]} /> },
];

export function PatientsSection() {
  const [query, setQuery] = useSectionQuery();
  const q = query.trim().toLowerCase();
  const patients = useAdminStore((s) => s.patients);
  const registered = useAdminStore((s) => s.overview?.stats.registeredPatients ?? s.patients.length);
  const rows = patients.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) || p.city.toLowerCase().includes(q),
  );

  return (
    <Page>
      <PageHeader
        title="Patients"
        description={`${groupThousands(registered)} registered patients. Showing the most recently active; phone numbers are masked.`}
      />
      <SectionCard flush>
        <Toolbar>
          <SearchField
            id="patient-search"
            label="Search patients"
            value={query}
            onChange={(value) => setQuery(value || null)}
            placeholder="Search by name, ID or city"
          />
        </Toolbar>
        <DataTable caption="Patients" columns={columns} rows={rows} getRowKey={(p) => p.id} />
      </SectionCard>
    </Page>
  );
}
