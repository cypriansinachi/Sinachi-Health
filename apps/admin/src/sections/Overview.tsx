import { ArrowRight, Buildings, CurrencyNgn, SealCheck, Users, WarningOctagon, Pulse } from '@phosphor-icons/react';
import { Box, Button, Grid, Text, VStack } from '@sinachi/ui';
import { Page, PageHeader, SectionCard } from '../components/shared/Page';
import { StatGrid, type StatItem } from '../components/shared/StatCard';
import { BarChart, type BarDatum } from '../components/shared/BarChart';
import { ListGroup, ListRow } from '../components/shared/ListRow';
import { ActorAvatar } from '../components/shared/Avatar';
import { isOpenApplication, needsReview, useAdminStore } from '../store/adminStore';
import { VERIFICATION_SLA_DAYS } from '../data/applications';
import type { WeeklyPoint } from '../data/overview';
import { services } from '../data/system';
import { daysSince, formatNaira, formatRelative, formatShortDate, groupThousands } from '../lib/format';
import { useNavigate } from '../lib/params';

function chartFrom(weeks: WeeklyPoint[]): BarDatum[] {
  return weeks.map((w, index) => ({
    key: w.weekOf,
    label: formatShortDate(w.weekOf),
    fullLabel: `Week of ${formatShortDate(w.weekOf)}${index === weeks.length - 1 ? ' (in progress)' : ''}`,
    value: w.consultations,
    partial: index === weeks.length - 1,
  }));
}

export function OverviewSection() {
  const applications = useAdminStore((s) => s.applications);
  const providers = useAdminStore((s) => s.providers);
  const transactions = useAdminStore((s) => s.transactions);
  const audit = useAdminStore((s) => s.audit);
  const overview = useAdminStore((s) => s.overview);
  const navigate = useNavigate();

  const weeks = overview?.weeklyConsultations ?? [];
  const chartData = chartFrom(weeks);
  const lastFull = weeks.at(-2)?.consultations ?? 0;
  const priorFull = weeks.at(-3)?.consultations ?? 0;
  const weekChange = priorFull ? ((lastFull - priorFull) / priorFull) * 100 : null;
  const peak = Math.max(1000, ...weeks.map((w) => w.consultations));
  const chartMax = Math.ceil(peak / 1000) * 1000;
  const ticks = Array.from({ length: chartMax / 1000 + 1 }, (_, i) => i * 1000);
  const kpi = overview?.stats;

  const openApplications = applications.filter(isOpenApplication);
  const overdue = openApplications.filter(
    (a) => a.status === 'pending' && daysSince(a.submittedAt) > VERIFICATION_SLA_DAYS,
  );
  const facilities = providers.filter((p) => p.type !== 'doctor');
  const activeFacilities = facilities.filter((p) => p.status === 'active').length;
  const flagged = transactions.filter(needsReview);
  const degraded = services.filter((s) => s.status !== 'operational');

  const stats: StatItem[] = [
    {
      icon: CurrencyNgn,
      label: 'GMV this month',
      value: formatNaira(kpi?.gmvThisMonth ?? 0, true),
      delta: kpi?.gmvDelta ?? 'First month',
      deltaTone: kpi?.gmvDelta?.startsWith('-') ? 'negative' : kpi?.gmvDelta ? 'positive' : 'neutral',
      hint: kpi?.gmvDelta ? 'vs last month' : undefined,
    },
    { icon: Buildings, label: 'Active facilities', value: groupThousands(activeFacilities), delta: `${facilities.length - activeFacilities} suspended`, deltaTone: facilities.length - activeFacilities ? 'negative' : 'neutral' },
    {
      icon: Users,
      label: 'Registered patients',
      value: groupThousands(kpi?.registeredPatients ?? 0),
      delta: `+${groupThousands(kpi?.newPatientsThisMonth ?? 0)}`,
      deltaTone: kpi?.newPatientsThisMonth ? 'positive' : 'neutral',
      hint: 'this month',
    },
    { icon: SealCheck, label: 'Pending verifications', value: groupThousands(openApplications.length), delta: overdue.length ? `${overdue.length} overdue` : 'On track', deltaTone: overdue.length ? 'negative' : 'positive', hint: `${VERIFICATION_SLA_DAYS}-day SLA` },
  ];

  const attention = [
    ...overdue.map((a) => ({
      id: a.id,
      icon: SealCheck,
      title: a.name,
      subtitle: `Verification overdue · waiting ${daysSince(a.submittedAt)} days`,
      go: () => navigate('verifications', { application: a.id }),
    })),
    ...flagged.map((t) => ({
      id: t.id,
      icon: WarningOctagon,
      title: `${t.id} · ${formatNaira(t.amount)}`,
      subtitle: `Flagged · ${t.flagReason ?? 'held by risk rules'}`,
      go: () => navigate('transactions', { q: t.id }),
    })),
    ...degraded.map((s) => ({
      id: s.id,
      icon: Pulse,
      title: `${s.name.charAt(0).toUpperCase()}${s.name.slice(1)} service ${s.status === 'outage' ? 'is down' : 'degraded'}`,
      subtitle: `p95 latency ${groupThousands(s.p95Ms)} ms · ${s.uptime.toFixed(2)}% uptime`,
      go: () => navigate('system'),
    })),
  ];

  return (
    <Page>
      <PageHeader title="Overview" description="How the platform is doing this month, and what needs a decision today." />

      <StatGrid items={stats} />

      <Grid cols={{ initial: 1, lg: 3 }} gap={4}>
        <SectionCard
          className="lg:col-span-2"
          fill
          title="Weekly consultations"
          description="Completed video and in-person consultations, last 12 weeks"
          action={
            <VStack gap={0} align="end">
              <Text as="span" variant="sm" className="font-semibold tabular-nums text-foreground">
                {groupThousands(lastFull)}
              </Text>
              {weekChange !== null && (
                <Text as="span" variant="xs" className={weekChange >= 0 ? 'tabular-nums text-success' : 'tabular-nums text-error'}>
                  {weekChange >= 0 ? '+' : '−'}
                  {Math.abs(weekChange).toFixed(1)}% last week
                </Text>
              )}
            </VStack>
          }
        >
          <BarChart
            data={chartData}
            max={chartMax}
            ticks={ticks}
            caption="Weekly consultations, last 12 weeks"
            unit="consultations"
          />
        </SectionCard>

        <SectionCard flush title="Needs attention" description={`${attention.length} items`}>
          {attention.length === 0 ? (
            <Box px={5} py={10} className="text-center">
              <Text variant="sm" className="text-text-muted">
                Nothing needs attention right now.
              </Text>
            </Box>
          ) : (
            <ListGroup>
              {attention.map((item) => {
                const Icon = item.icon;
                return (
                  <ListRow
                    key={item.id}
                    onClick={item.go}
                    leading={<Icon size={16} aria-hidden className="shrink-0 text-text-muted" />}
                    title={item.title}
                    subtitle={item.subtitle}
                  />
                );
              })}
            </ListGroup>
          )}
        </SectionCard>
      </Grid>

      <SectionCard
        flush
        title="Recent activity"
        description="Latest admin and system actions"
        action={
          <Button variant="ghost" size="sm" onClick={() => navigate('system')}>
            View audit log
            <ArrowRight size={14} aria-hidden />
          </Button>
        }
      >
        <ListGroup>
          {audit.slice(0, 5).map((entry) => (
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
                <Text as="span" variant="xs" className="tabular-nums text-text-muted">
                  {formatRelative(entry.at)}
                </Text>
              }
            />
          ))}
        </ListGroup>
      </SectionCard>
    </Page>
  );
}
