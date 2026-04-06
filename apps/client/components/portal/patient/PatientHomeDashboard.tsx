'use client';

import { useState } from 'react';
import { useQueryState } from 'nuqs';
import { CalendarDots } from '@phosphor-icons/react';
import { Heading, Text, VStack, HStack, Grid } from '@sinachi/ui';
import { modalParsers } from '@/components/modals/config';
import { useAsyncData } from '@/lib/portal/use-async-data';
import { loadPatientDashboard } from '@/lib/portal/patient-loader';
import { PortalLoading, PortalEmpty, PortalError, PortalDenied } from '../PortalStateViews';
import { HealthOverviewSection } from './HealthOverviewSection';
import { DiagnosisHistorySection } from './DiagnosisHistorySection';
import { PrescriptionsSection } from './PrescriptionsSection';
import { AppointmentsColumn } from './AppointmentsColumn';
import { patientDiagnosesMock } from '@/lib/mocks/patient-dashboard';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

function getTodayString(): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());
}

export function PatientHomeDashboard() {
  const result = useAsyncData(loadPatientDashboard);
  const [, setView] = useQueryState('view', modalParsers.view);
  const [category, setCategory] = useQueryState('category', modalParsers.category);
  const [activeDiagnosis, setActiveDiagnosis] = useState('Heart Rhythm');
  const [viewedDiagnosis, setViewedDiagnosis] = useState('Heart Rhythm');

  const handleHotspotSelect = (diag: string) => {
    setActiveDiagnosis(diag);
    setViewedDiagnosis(diag);
  };

  if (result.status === 'loading') return <PortalLoading />;
  if (result.status === 'error') return <PortalError error={result.error} onRetry={result.retry} />;
  if (result.status === 'empty') return <PortalEmpty message="No health data available yet. Schedule your first appointment to get started." />;
  if (result.status === 'denied') return <PortalDenied reason={result.reason} />;

  const { data } = result;
  const firstName = data.profile.fullName.split(' ')[0];

  return (
    <VStack gap={{ initial: 6, lg: 8 }} pb={20}>
      {/* Greeting */}
      <VStack gap={0.5}>
        <Heading size="4" as="h1" className="font-bold tracking-tight text-foreground">
          {getGreeting()}, {firstName}
        </Heading>
        <HStack align="center" gap={1.5}>
          <CalendarDots size={13} className="text-text-muted/30" />
          <Text variant="xs" className="text-text-muted/40 font-medium">
            {getTodayString()}
          </Text>
        </HStack>
      </VStack>

      {/* Health Overview — always full width on top */}
      <HealthOverviewSection category={category} onCategoryChange={setCategory} />

      {/* Two-column layout: Diagnosis + Prescriptions (left) | Appointments (right) */}
      {/* Mobile: Appointments first → Diagnosis → Prescriptions */}
      <Grid cols={{ initial: 1, md: 12 }} gap={{ initial: 6, md: 8 }}>
        <VStack className="md:col-span-8 order-2 md:order-1" gap={{ initial: 6, md: 8 }}>
          <DiagnosisHistorySection
            diagnoses={patientDiagnosesMock}
            activeDiagnosis={activeDiagnosis}
            viewedDiagnosis={viewedDiagnosis}
            onHotspotSelect={handleHotspotSelect}
            onHotspotClose={() => setActiveDiagnosis('')}
            onReviewLabs={() => setView('diagnostic')}
          />
          <PrescriptionsSection />
        </VStack>

        <VStack className="md:col-span-4 order-1 md:order-2" gap={{ initial: 6, md: 8 }}>
          <AppointmentsColumn />
        </VStack>
      </Grid>
    </VStack>
  );
}
