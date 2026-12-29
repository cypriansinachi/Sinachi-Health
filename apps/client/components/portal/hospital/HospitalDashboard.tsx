'use client';

import * as React from 'react';
import { Ambulance, Bed, IdentificationBadge, Receipt, SignOut, UserPlus, Users } from '@phosphor-icons/react';
import {
  Box,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Flex,
  Grid,
  HStack,
  Text,
  VStack,
  cn,
} from '@sinachi/ui';
import {
  Avatar,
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
  type Tone,
} from '@/components/portal/shared/PortalKit';
import {
  HOSPITAL_FACILITY,
  departmentPerformance,
  erDoctorsOnDuty,
  erQueue as initialErQueue,
  hospitalSnapshot,
  patientMovements,
  wards,
  type DepartmentPerformance,
  type TriageLevel,
} from '@/lib/mocks/hospital';
import {
  ActionLink,
  ButtonLabel,
  DataTable,
  DoneMark,
  Toolbar,
  formatMinutes,
  groupThousands,
  rowActionClass,
  type Column,
} from './OperationsKit';

export const triageMeta: Record<TriageLevel, { label: string; tone: Tone }> = {
  1: { label: 'Resuscitation', tone: 'error' },
  2: { label: 'Emergent', tone: 'error' },
  3: { label: 'Urgent', tone: 'warning' },
  4: { label: 'Less urgent', tone: 'neutral' },
  5: { label: 'Non-urgent', tone: 'neutral' },
};

/** Neutral level marker; only levels 1–2 pick up the error colour. */
function TriageChip({ level }: { level: TriageLevel }) {
  const meta = triageMeta[level];
  return (
    <Flex
      as="span"
      align="center"
      justify="center"
      role="img"
      aria-label={`Triage level ${level}: ${meta.label}`}
      className={cn(
        'size-8 shrink-0 rounded-lg border text-sm font-medium tabular-nums',
        level <= 2 ? 'border-error/30 text-error' : 'border-border/80 text-text-medium',
      )}
    >
      {level}
    </Flex>
  );
}

const movementFilters = ['Admissions', 'Discharges'] as const;
type MovementFilter = (typeof movementFilters)[number];

const departmentColumns: Column<DepartmentPerformance>[] = [
  {
    key: 'department',
    header: 'Department',
    render: (row) => (
      <Text as="span" variant="sm" className="font-medium text-foreground">
        {row.department}
      </Text>
    ),
  },
  { key: 'patients', header: 'Patients (MTD)', align: 'right', render: (row) => groupThousands(row.patients) },
  { key: 'los', header: 'Avg stay', align: 'right', render: (row) => `${row.avgLosDays.toFixed(1)} days` },
  {
    key: 'satisfaction',
    header: 'Satisfaction',
    render: (row) => (
      <HStack gap={3} justify={{ initial: 'end', md: 'start' }}>
        <ProgressBar value={row.satisfaction} tone={row.satisfaction >= 85 ? 'brand' : 'warning'} className="hidden h-1.5 w-24 md:block" />
        <Text as="span" variant="xs" className="w-9 shrink-0 text-right tabular-nums text-foreground">
          {row.satisfaction}%
        </Text>
      </HStack>
    ),
  },
  {
    key: 'trend',
    header: 'Trend',
    align: 'right',
    render: (row) => (
      <Text as="span" variant="xs" className={cn('tabular-nums', row.trend.startsWith('+') ? 'text-success' : 'text-error')}>
        {row.trend}
      </Text>
    ),
  },
];

export function HospitalDashboard() {
  const [queue, setQueue] = React.useState(initialErQueue);
  const [movementFilter, setMovementFilter] = React.useState<MovementFilter>('Admissions');

  const s = hospitalSnapshot;
  const stats: StatItem[] = [
    { icon: Bed, label: 'Beds available', value: `${s.bedsAvailable}`, hint: `of ${s.bedsTotal} staffed beds`, delta: s.bedsDelta },
    { icon: Users, label: 'Inpatients', value: `${s.inpatients}`, hint: 'Across 6 wards', delta: s.inpatientsDelta },
    { icon: Ambulance, label: 'ER queue', value: `${queue.filter((p) => !p.assignedTo).length}`, hint: `${queue.length} in department`, delta: s.erQueueDelta, upIsGood: false },
    { icon: SignOut, label: 'Discharges', value: `${s.dischargesToday}`, hint: '6 awaiting pharmacy', delta: s.dischargesDelta },
  ];

  const sortedQueue = [...queue].sort((a, b) => a.triage - b.triage || b.waitMins - a.waitMins);
  const assign = (id: string, doctor: string) =>
    setQueue((current) => current.map((p) => (p.id === id ? { ...p, assignedTo: doctor } : p)));

  const movements = patientMovements.filter((m) =>
    movementFilter === 'Admissions' ? m.type === 'Admission' : m.type === 'Discharge',
  );
  const movementCounts: Record<MovementFilter, number> = {
    Admissions: patientMovements.filter((m) => m.type === 'Admission').length,
    Discharges: patientMovements.filter((m) => m.type === 'Discharge').length,
  };

  const totalOccupied = wards.reduce((sum, w) => sum + w.occupied, 0);
  const totalBeds = wards.reduce((sum, w) => sum + w.total, 0);

  return (
    <PortalPage>
      <PageHeader
        eyebrow={HOSPITAL_FACILITY}
        title="Hospital operations"
        description="Live bed state, emergency triage and today's patient flow across every ward."
        actions={
          <>
            <ActionLink href="/portal/hospital/staff" icon={IdentificationBadge}>
              Staff roster
            </ActionLink>
            <ActionLink href="/portal/hospital/billing" icon={Receipt} variant="primary">
              Billing
            </ActionLink>
          </>
        }
      />

      <StatGrid items={stats} />

      <Grid cols={{ initial: 1, xl: 12 }} gap={{ initial: 6, lg: 8 }}>
        <SectionCard
          flush
          title="ER triage queue"
          description={`Sorted by triage level · avg wait ${formatMinutes(s.avgErWaitMins)}, target under 30m`}
          className="min-w-0 xl:col-span-8"
          action={<StatusBadge tone="error">{queue.filter((p) => p.triage <= 2).length} critical</StatusBadge>}
        >
          <ListGroup>
            {sortedQueue.map((patient) => {
              const meta = triageMeta[patient.triage];
              const waitTone: Tone = patient.waitMins > 45 ? 'error' : patient.waitMins > 20 ? 'warning' : 'neutral';
              return (
                <ListRow
                  key={patient.id}
                  leading={<TriageChip level={patient.triage} />}
                  title={patient.patient}
                  subtitle={`${patient.age}${patient.sex} · ${meta.label} · ${patient.complaint}`}
                  trailing={
                    <>
                      <Box className="hidden sm:block">
                        <StatusBadge tone={waitTone}>{formatMinutes(patient.waitMins)} wait</StatusBadge>
                      </Box>
                      {patient.assignedTo ? (
                        <Box className="min-w-0 max-w-32 sm:max-w-40">
                          <DoneMark>{patient.assignedTo}</DoneMark>
                        </Box>
                      ) : (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="sm" variant="outline" className={rowActionClass} aria-label={`Assign a doctor to ${patient.patient}`}>
                              <ButtonLabel icon={UserPlus}>Assign</ButtonLabel>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {erDoctorsOnDuty.map((doctor) => (
                              <DropdownMenuItem key={doctor} onSelect={() => assign(patient.id, doctor)}>
                                {doctor}
                              </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </>
                  }
                />
              );
            })}
          </ListGroup>
        </SectionCard>

        <SectionCard
          title="Ward occupancy"
          description={`${totalOccupied} of ${totalBeds} beds occupied`}
          className="min-w-0 xl:col-span-4"
        >
          <VStack gap={5}>
            {wards.map((ward) => {
              const percent = Math.round((ward.occupied / ward.total) * 100);
              return (
                <VStack key={ward.id} gap={2}>
                  <HStack justify="between" gap={3}>
                    <VStack gap={0.5} className="min-w-0">
                      <Text as="span" variant="sm" className="truncate font-medium text-foreground">
                        {ward.name}
                      </Text>
                      <Text as="span" variant="xs" className="truncate text-text-muted">
                        {ward.floor} · Charge: {ward.chargeNurse}
                      </Text>
                    </VStack>
                    <VStack gap={0} align="end" className="shrink-0">
                      <Text as="span" variant="sm" className="font-medium tabular-nums text-foreground">
                        {percent}%
                      </Text>
                      <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                        {ward.total - ward.occupied} free
                      </Text>
                    </VStack>
                  </HStack>
                  <ProgressBar value={percent} tone={loadTone(percent)} />
                </VStack>
              );
            })}
          </VStack>
        </SectionCard>
      </Grid>

      <Grid cols={{ initial: 1, xl: 12 }} gap={{ initial: 6, lg: 8 }}>
        <SectionCard
          flush
          title="Today's patient flow"
          description="Admissions and discharges since 07:00"
          className="min-w-0 xl:col-span-5"
        >
          <Toolbar>
            <FilterPills
              label="Patient flow"
              options={movementFilters}
              value={movementFilter}
              onChange={setMovementFilter}
              counts={movementCounts}
            />
          </Toolbar>
          <ListGroup>
            {movements.map((movement) => (
              <ListRow
                key={movement.id}
                leading={<Avatar name={movement.patient} />}
                title={movement.patient}
                subtitle={`${movement.ward} · ${movement.note}`}
                trailing={
                  <VStack gap={0.5} align="end">
                    <Text as="span" variant="sm" className="tabular-nums text-foreground">
                      {movement.time}
                    </Text>
                    <Text as="span" variant="xs" className="hidden max-w-32 truncate text-text-muted sm:block">
                      {movement.clinician}
                    </Text>
                  </VStack>
                }
              />
            ))}
          </ListGroup>
        </SectionCard>

        <SectionCard
          flush
          title="Department performance"
          description="Month to date · length of stay and patient satisfaction"
          className="min-w-0 xl:col-span-7"
        >
          <DataTable
            caption="Department performance, month to date"
            columns={departmentColumns}
            rows={departmentPerformance}
            getRowKey={(row) => row.department}
            minWidth="min-w-[600px]"
          />
        </SectionCard>
      </Grid>
    </PortalPage>
  );
}
