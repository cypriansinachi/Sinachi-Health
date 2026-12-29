'use client';

import { useState } from 'react';
import { useQueryState } from 'nuqs';
import { CalendarPlus, Sparkle } from '@phosphor-icons/react';
import { Button, Grid, VStack } from '@sinachi/ui';
import { useRouter } from '@/i18n/routing';
import { modalParsers } from '@/components/modals/config';
import { useModalStore } from '@/store/modalStore';
import { useAsyncData } from '@/lib/portal/use-async-data';
import { loadPatientDashboard } from '@/lib/portal/patient-loader';
import type { Appointment, PatientDashboardData } from '@/lib/portal/types';
import { PortalLoading, PortalEmpty, PortalError, PortalDenied } from '../PortalStateViews';
import { PageHeader, PortalPage } from '../shared/PortalKit';
import { HealthOverviewSection } from './HealthOverviewSection';
import { PrescriptionsSection, todaysDoses } from './PrescriptionsSection';
import { NextAppointmentCard, UpcomingAppointmentsCard } from './AppointmentsColumn';
import { RecentResultsCard } from './dashboard/HealthRecordCards';
import { clockTime, greeting, longToday, plural, toIsoDate } from './dashboard/format';

export function PatientHomeDashboard() {
  const result = useAsyncData(loadPatientDashboard);

  if (result.status === 'loading') return <PortalLoading />;
  if (result.status === 'error') return <PortalError error={result.error} onRetry={result.retry} />;
  if (result.status === 'empty')
    return <PortalEmpty message="No health data available yet. Schedule your first appointment to get started." />;
  if (result.status === 'denied') return <PortalDenied reason={result.reason} />;

  return <PatientHome data={result.data} />;
}

/** Rendered only after data has loaded on the client, so `now` is stable and hydration-safe. */
function PatientHome({ data }: { data: PatientDashboardData }) {
  const router = useRouter();
  const [, setAppointment] = useQueryState('appointment', modalParsers.appointment);
  const openModal = useModalStore((s) => s.openModal);
  const [now] = useState(() => new Date());

  const doses = todaysDoses(data.prescriptions);
  const [taken, setTaken] = useState<Record<string, string | undefined>>(() =>
    Object.fromEntries(data.prescriptions.flatMap((rx) => (rx.doses ?? []).map((d) => [d.id, d.takenAt]))),
  );
  const toggleDose = (doseId: string) =>
    setTaken((prev) => ({ ...prev, [doseId]: prev[doseId] ? undefined : clockTime(new Date()) }));

  const todayIso = toIsoDate(now);
  const upcoming = [...data.appointments]
    .filter((apt) => apt.date >= todayIso)
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  const [next, ...later] = upcoming;
  const todayCount = upcoming.filter((apt) => apt.date === todayIso).length;
  const dosesDue = doses.filter((d) => !taken[d.id]).length;

  const firstName = data.profile.fullName.split(' ')[0];
  const summary = [
    todayCount > 0 ? `${plural(todayCount, 'appointment')} today` : 'No appointments today',
    dosesDue > 0 ? `${plural(dosesDue, 'medication')} due` : 'All medications taken',
  ].join(' · ');

  const openAppointment = (id: string) => setAppointment(id);
  const reschedule = (apt: Appointment) =>
    openModal('APPOINTMENT_SCHEDULE', { appointmentId: apt.id, providerName: apt.doctorName });
  const book = () => setAppointment('new');
  const goRecords = () => router.push('/portal/patient/records');

  return (
    <PortalPage>
      <PageHeader
        eyebrow={longToday(now)}
        title={`${greeting(now)}, ${firstName}`}
        description={summary}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => router.push('/portal/patient/ai')}>
              <Sparkle size={16} aria-hidden /> Ask Sinachi AI
            </Button>
            <Button size="sm" onClick={book}>
              <CalendarPlus size={16} aria-hidden /> Book appointment
            </Button>
          </>
        }
      />

      {/* Mobile order follows importance: next visit → medications → vitals → records. */}
      <Grid cols={{ initial: 1, lg: 12 }} gap={{ initial: 6, lg: 8 }}>
        <VStack className="lg:col-span-7">
          <NextAppointmentCard
            appointment={next}
            now={now}
            onViewDetails={openAppointment}
            onReschedule={reschedule}
            onBook={book}
          />
        </VStack>
        <VStack className="lg:col-span-5">
          <PrescriptionsSection
            doses={doses}
            taken={taken}
            onToggle={toggleDose}
            prescriptions={data.prescriptions}
          />
        </VStack>
      </Grid>

      <HealthOverviewSection metrics={data.healthMetrics} heightCm={data.profile.heightCm} />

      <Grid cols={{ initial: 1, lg: 12 }} gap={{ initial: 6, lg: 8 }}>
        <VStack className="lg:col-span-7">
          <RecentResultsCard results={(data.labResults ?? []).slice(0, 3)} onOpen={goRecords} />
        </VStack>
        <VStack className="lg:col-span-5">
          <UpcomingAppointmentsCard
            appointments={later.slice(0, 3)}
            onOpen={openAppointment}
            onViewAll={() => router.push('/portal/patient/appointments')}
          />
        </VStack>
      </Grid>
    </PortalPage>
  );
}
