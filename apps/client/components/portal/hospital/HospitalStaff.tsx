'use client';

import * as React from 'react';
import { IdentificationBadge, SquaresFour, Moon, Phone, Stethoscope, Sun, UserCircle, Warning } from '@phosphor-icons/react';
import { Box, Grid, HStack, Text, VStack } from '@sinachi/ui';
import {
  Avatar,
  EmptyHint,
  FilterPills,
  ListGroup,
  PageHeader,
  PortalPage,
  ProgressBar,
  SectionCard,
  StatGrid,
  StatusBadge,
  type StatItem,
} from '@/components/portal/shared/PortalKit';
import {
  HOSPITAL_FACILITY,
  shiftCoverage,
  staffRoster,
  type ShiftCoverage,
  type StaffMember,
  type StaffRole,
} from '@/lib/mocks/hospital';
import { ActionLink, CellStack, DataTable, SearchField, Toolbar, type Column } from './OperationsKit';

const roleFilters = ['All', 'Doctors', 'Nurses', 'Lab', 'Admin'] as const;
type RoleFilter = (typeof roleFilters)[number];

const roleForFilter: Record<Exclude<RoleFilter, 'All'>, StaffRole> = {
  Doctors: 'Doctor',
  Nurses: 'Nurse',
  Lab: 'Lab',
  Admin: 'Admin',
};

const shiftIcon = { Day: Sun, Night: Moon, 'On-call': Phone } as const;

const staffColumns: Column<StaffMember>[] = [
  {
    key: 'name',
    header: 'Staff member',
    render: (row) => (
      <HStack gap={3}>
        <Avatar name={row.name} />
        <CellStack primary={row.name} secondary={row.title} />
      </HStack>
    ),
  },
  { key: 'role', header: 'Role', render: (row) => row.role },
  { key: 'department', header: 'Department', render: (row) => row.department },
  {
    key: 'shift',
    header: 'Shift',
    render: (row) => {
      const Icon = shiftIcon[row.shift];
      return (
        <HStack as="span" gap={1.5} className="whitespace-nowrap">
          <Icon size={14} aria-hidden className="shrink-0 text-text-muted" />
          {row.shift}
        </HStack>
      );
    },
  },
  {
    key: 'status',
    header: 'Status',
    mobile: 'trailing',
    render: (row) => (
      <HStack as="span" gap={1.5} className="whitespace-nowrap">
        <Box as="span" aria-hidden className={row.onDuty ? 'size-1.5 rounded-full bg-success' : 'size-1.5 rounded-full bg-text-muted/50'} />
        <Text as="span" variant="sm" className={row.onDuty ? 'text-foreground' : 'text-text-muted'}>
          {row.onDuty ? 'On duty' : 'Off duty'}
        </Text>
      </HStack>
    ),
  },
  {
    key: 'ext',
    header: 'Ext.',
    align: 'right',
    render: (row) => (
      <Text as="span" variant="sm" className="tabular-nums text-text-muted">
        {row.ext}
      </Text>
    ),
  },
];

function coverageGap(c: ShiftCoverage) {
  return Math.max(0, c.day.required - c.day.scheduled) + Math.max(0, c.night.required - c.night.scheduled);
}

function ShiftLine({ label, icon: Icon, scheduled, required }: { label: string; icon: typeof Sun; scheduled: number; required: number }) {
  const percent = Math.round((scheduled / required) * 100);
  const short = required - scheduled;
  return (
    <VStack gap={1.5}>
      <HStack justify="between" gap={2}>
        <HStack gap={1.5}>
          <Icon size={14} className="text-text-muted" aria-hidden />
          <Text as="span" variant="xs" className="text-text-medium">
            {label}
          </Text>
        </HStack>
        <Text as="span" variant="xs" className={short > 0 ? 'tabular-nums text-error' : 'tabular-nums text-text-muted'}>
          {scheduled}/{required}
          {short > 0 ? ` · ${short} short` : ''}
        </Text>
      </HStack>
      <ProgressBar value={percent} tone={short > 1 ? 'error' : short === 1 ? 'warning' : 'success'} />
    </VStack>
  );
}

export function HospitalStaff() {
  const [role, setRole] = React.useState<RoleFilter>('All');
  const [query, setQuery] = React.useState('');

  const counts = roleFilters.reduce(
    (acc, option) => {
      acc[option] = option === 'All' ? staffRoster.length : staffRoster.filter((s) => s.role === roleForFilter[option]).length;
      return acc;
    },
    {} as Record<RoleFilter, number>,
  );

  const q = query.trim().toLowerCase();
  const rows = staffRoster.filter((member) => {
    const roleMatch = role === 'All' || member.role === roleForFilter[role];
    const text = `${member.name} ${member.title} ${member.department}`.toLowerCase();
    return roleMatch && (!q || text.includes(q));
  });

  const onDuty = staffRoster.filter((s) => s.onDuty);
  const totalGaps = shiftCoverage.reduce((sum, c) => sum + coverageGap(c), 0);
  const departmentsShort = shiftCoverage.filter((c) => coverageGap(c) > 0);

  const stats: StatItem[] = [
    { icon: UserCircle, label: 'On duty now', value: `${onDuty.length}`, hint: `of ${staffRoster.length} rostered staff` },
    { icon: Stethoscope, label: 'Doctors on duty', value: `${onDuty.filter((s) => s.role === 'Doctor').length}`, hint: '2 consultants on call' },
    { icon: IdentificationBadge, label: 'Nurse ratio', value: '1:5.8', hint: 'Target 1:6 on general wards', delta: '-4%', upIsGood: false },
    { icon: Warning, label: 'Open shift gaps', value: `${totalGaps}`, hint: `${departmentsShort.length} departments short`, delta: '+2', upIsGood: false },
  ];

  return (
    <PortalPage>
      <PageHeader
        eyebrow={HOSPITAL_FACILITY}
        title="Staff & shifts"
        description="Who's on the floor right now, what each shift looks like, and where cover is missing."
        actions={
          <ActionLink href="/portal/hospital" variant="outline" icon={SquaresFour}>
            Hospital overview
          </ActionLink>
        }
      />

      <StatGrid items={stats} />

      <Grid cols={{ initial: 1, xl: 12 }} gap={{ initial: 6, lg: 8 }}>
        <SectionCard flush title="Staff roster" description="Today's rota across all departments" className="min-w-0 xl:col-span-8">
          <Toolbar>
            <FilterPills label="Filter by role" options={roleFilters} value={role} onChange={setRole} counts={counts} />
            <SearchField
              id="staff-search"
              label="Search staff"
              value={query}
              onChange={setQuery}
              placeholder="Search staff"
            />
          </Toolbar>
          <DataTable
            caption="Staff roster"
            columns={staffColumns}
            rows={rows}
            getRowKey={(row) => row.id}
            emptyMessage="No staff match this role and search."
          />
        </SectionCard>

        <SectionCard
          flush
          title="Shift coverage"
          description="Scheduled vs required headcount"
          className="min-w-0 xl:col-span-4"
          action={<StatusBadge tone={totalGaps > 0 ? 'error' : 'success'}>{totalGaps} gaps</StatusBadge>}
        >
          {shiftCoverage.length === 0 ? (
            <EmptyHint>No coverage plan published.</EmptyHint>
          ) : (
            <ListGroup>
              {shiftCoverage.map((c) => {
                const gap = coverageGap(c);
                return (
                  <VStack key={c.department} gap={3} px={{ initial: 5, lg: 6 }} py={4}>
                    <HStack justify="between" gap={2}>
                      <Text as="span" variant="sm" className="font-medium text-foreground">
                        {c.department}
                      </Text>
                      <StatusBadge tone={gap === 0 ? 'success' : gap > 1 ? 'error' : 'warning'}>
                        {gap === 0 ? 'Covered' : `${gap} open`}
                      </StatusBadge>
                    </HStack>
                    <ShiftLine label="Day" icon={Sun} scheduled={c.day.scheduled} required={c.day.required} />
                    <ShiftLine label="Night" icon={Moon} scheduled={c.night.scheduled} required={c.night.required} />
                    <Text as="span" variant="xs" className="text-text-muted">
                      {c.onCall} on call
                    </Text>
                  </VStack>
                );
              })}
            </ListGroup>
          )}
        </SectionCard>
      </Grid>
    </PortalPage>
  );
}
