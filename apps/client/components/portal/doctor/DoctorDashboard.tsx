'use client';

import * as React from 'react';
import { CalendarCheck, ClipboardText, Users, VideoCamera } from '@phosphor-icons/react';
import { Box, Button, Grid, HStack, Text, VStack, cn } from '@sinachi/ui';
import { useRouter } from '@/i18n/routing';
import {
  doctorPatients,
  getDoctorPatient,
  pendingTasks,
  todaySchedule,
  weeklyLoad,
  type VisitStatus,
} from '@/lib/mocks/doctor';
import {
  Avatar,
  ListGroup,
  ListRow,
  PageHeader,
  PortalPage,
  SectionCard,
  StatGrid,
  StatusBadge,
  type Tone,
} from '../shared/PortalKit';
import { useDisplayName } from '@/lib/allowed-personas';

export const visitStatusTone: Record<VisitStatus, Tone> = {
  'Checked in': 'brand',
  Confirmed: 'info',
  Pending: 'warning',
  Completed: 'success',
  'No-show': 'error',
};

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'] as const;
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

const subscribeNever = () => () => {};

function greetingFor(hour: number): string {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * The greeting and date depend on the viewer's clock, so they're read on the
 * client only. The server renders a neutral fallback, which avoids hydration
 * mismatches across time zones.
 */
function useClientGreeting() {
  const greeting = React.useSyncExternalStore(
    subscribeNever,
    () => greetingFor(new Date().getHours()),
    () => 'Welcome back',
  );
  const today = React.useSyncExternalStore(
    subscribeNever,
    () => {
      const d = new Date();
      return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
    },
    () => 'Today',
  );
  return { greeting, today };
}

export function DoctorDashboard() {
  const router = useRouter();
  const { greeting, today } = useClientGreeting();
  const openPatient = (id: string) => router.push(`/portal/doctor/patients?patient=${id}`);

  const doctorName = useDisplayName('doctor');
  const surname = doctorName.split(' ').at(-1);
  const remaining = todaySchedule.filter((v) => v.status !== 'Completed' && v.status !== 'No-show');
  const teleconsults = todaySchedule.filter((v) => v.type === 'Teleconsult').length;
  const weekTotal = weeklyLoad.reduce((sum, d) => sum + d.visits, 0);
  const peak = Math.max(...weeklyLoad.map((d) => d.visits));
  const highRisk = doctorPatients.filter((p) => p.risk === 'High');
  const urgentCount = pendingTasks.filter((t) => t.urgent).length;

  return (
    <PortalPage>
      <PageHeader
        eyebrow={today}
        title={`${greeting}, Dr. ${surname}`}
        description={`${remaining.length} consultations left today · ${urgentCount} urgent ${urgentCount === 1 ? 'result' : 'results'} to review`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => router.push('/portal/doctor/appointments')}>
              <CalendarCheck size={16} /> Full schedule
            </Button>
            <Button size="sm" onClick={() => router.push('/portal/doctor/patients')}>
              <Users size={16} /> Open patient panel
            </Button>
          </>
        }
      />

      <StatGrid
        items={[
          { icon: Users, label: 'Patients today', value: String(todaySchedule.length), hint: `${remaining.length} remaining` },
          { icon: VideoCamera, label: 'Teleconsults', value: String(teleconsults), hint: 'Video links sent' },
          { icon: ClipboardText, label: 'Inbox items', value: String(pendingTasks.length), hint: 'Results, refills, referrals' },
          { icon: CalendarCheck, label: 'Weekly visits', value: String(weekTotal), delta: '+8%', hint: 'Compared with last week' },
        ]}
      />

      <Grid cols={{ initial: 1, lg: 12 }} gap={{ initial: 6, lg: 8 }}>
        <VStack gap={{ initial: 6, lg: 8 }} className="min-w-0 lg:col-span-8">
          <SectionCard
            title="Today's schedule"
            description="Select a patient to open their chart"
            flush
            action={
              <Button variant="link" size="xs" onClick={() => router.push('/portal/doctor/appointments')}>
                View board
              </Button>
            }
          >
            <ListGroup>
              {todaySchedule.map((visit) => {
                const patient = getDoctorPatient(visit.patientId);
                if (!patient) return null;
                return (
                  <ListRow
                    key={visit.id}
                    onClick={() => openPatient(patient.id)}
                    showChevron={false}
                    leading={
                      <HStack gap={3} className="shrink-0">
                        <Text as="span" variant="sm" className="w-11 tabular-nums text-text-muted">
                          {visit.time}
                        </Text>
                        <Avatar name={patient.name} />
                      </HStack>
                    }
                    title={patient.name}
                    subtitle={`${visit.type} · ${visit.reason}`}
                    trailing={<StatusBadge tone={visitStatusTone[visit.status]}>{visit.status}</StatusBadge>}
                  />
                );
              })}
            </ListGroup>
          </SectionCard>

          <SectionCard title="High-risk patients" description="Flagged by recent vitals or labs" flush>
            <ListGroup>
              {highRisk.map((patient) => {
                const flagged = patient.vitals.filter((v) => v.flag);
                return (
                  <ListRow
                    key={patient.id}
                    onClick={() => openPatient(patient.id)}
                    showChevron={false}
                    leading={<Avatar name={patient.name} />}
                    title={patient.name}
                    subtitle={patient.conditions.join(' · ')}
                    trailing={
                      <HStack gap={2} justify="end" className="hidden sm:flex">
                        {flagged.slice(0, 2).map((v) => (
                          <StatusBadge key={v.label} tone={v.flag === 'high' ? 'error' : 'warning'}>
                            {v.label} {v.value}
                          </StatusBadge>
                        ))}
                      </HStack>
                    }
                  />
                );
              })}
            </ListGroup>
          </SectionCard>
        </VStack>

        <VStack gap={{ initial: 6, lg: 8 }} className="min-w-0 lg:col-span-4">
          <SectionCard title="Inbox" description="Needs your sign-off" flush>
            <ListGroup>
              {pendingTasks.map((task) => {
                const patient = getDoctorPatient(task.patientId);
                return (
                  <ListRow
                    key={task.id}
                    onClick={() => openPatient(task.patientId)}
                    showChevron={false}
                    title={`${task.kind} · ${patient?.name ?? ''}`}
                    subtitle={task.summary}
                    trailing={
                      <HStack gap={2}>
                        {task.urgent && <StatusBadge tone="error">Urgent</StatusBadge>}
                        <Text as="span" variant="xs" className="whitespace-nowrap tabular-nums text-text-muted">
                          {task.receivedAt}
                        </Text>
                      </HStack>
                    }
                  />
                );
              })}
            </ListGroup>
          </SectionCard>

          <SectionCard title="This week" description={`${weekTotal} consultations`}>
            <HStack align="end" justify="between" gap={3} className="h-36" aria-label="Consultations per day this week">
              {weeklyLoad.map((d) => (
                <VStack key={d.day} align="center" justify="end" gap={2} className="h-full flex-1">
                  <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                    {d.visits}
                  </Text>
                  <VStack justify="end" align="center" className="w-full flex-1">
                    <Box
                      className={cn('w-full max-w-8 rounded-t', d.visits === peak ? 'bg-brand-primary' : 'bg-brand-primary/20')}
                      style={{ height: `${(d.visits / peak) * 100}%` }}
                    />
                  </VStack>
                  <Text as="span" variant="xs" className="text-text-muted">
                    {d.day}
                  </Text>
                </VStack>
              ))}
            </HStack>
          </SectionCard>
        </VStack>
      </Grid>
    </PortalPage>
  );
}
