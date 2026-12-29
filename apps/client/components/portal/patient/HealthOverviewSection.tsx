'use client';

import { useState } from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { Drop, Gauge, Heartbeat, Minus, Scales, TrendDown, TrendUp, Wind } from '@phosphor-icons/react';
import { Grid, HStack, Text, VStack, cn } from '@sinachi/ui';
import type { HealthMetric, TrendPeriod } from '@/lib/portal/types';
import { FilterPills, SectionCard, StatusBadge } from '../shared/PortalKit';
import { Sparkline } from './dashboard/Sparkline';
import { PERIOD_LABEL, TREND_MIN_SPAN, buildVitalView, type VitalView } from './dashboard/vitals';

const iconFor: Record<HealthMetric['iconKey'], PhosphorIcon> = {
  pressure: Gauge,
  heart: Heartbeat,
  drop: Drop,
  lungs: Wind,
  scale: Scales,
  lightning: Heartbeat,
  eye: Heartbeat,
};

const PERIOD_OPTIONS = ['7 days', '30 days', '90 days'] as const;
type PeriodOption = (typeof PERIOD_OPTIONS)[number];
const periodFromLabel: Record<PeriodOption, TrendPeriod> = { '7 days': '7d', '30 days': '30d', '90 days': '90d' };

function VitalTile({ view, period }: { view: VitalView; period: TrendPeriod }) {
  const { metric, assessment } = view;
  const Icon = iconFor[metric.iconKey];
  const ChangeIcon = view.change === 0 ? Minus : view.change > 0 ? TrendUp : TrendDown;
  const first = view.series[0];

  return (
    // Phones: reading on the left, trend on the right. Wider screens: one stacked column.
    <Grid
      cols={{ initial: 2, sm: 1 }}
      gap={{ initial: 4, sm: 3 }}
      p={4}
      className="min-w-0 rounded-lg border border-border/70"
    >
      <VStack gap={3} className="min-w-0">
      <HStack gap={2} className="min-w-0 text-text-muted">
        <Icon size={14} className="shrink-0" aria-hidden />
        <Text as="span" variant="caption" className="truncate">
          {metric.label}
        </Text>
      </HStack>

      <VStack gap={2} align="start">
        <HStack gap={1} align="baseline" wrap="wrap">
          <Text as="span" className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
            {view.display}
          </Text>
          <Text as="span" variant="caption">
            {metric.unit}
          </Text>
        </HStack>
        <StatusBadge tone={assessment.tone}>{assessment.label}</StatusBadge>
      </VStack>
      </VStack>

      <VStack gap={3} justify="end" className="min-w-0">
      <Sparkline
        values={view.series}
        secondary={view.secondary}
        minSpan={TREND_MIN_SPAN[view.kind]}
        className="text-brand-primary"
        label={`${metric.label} over ${PERIOD_LABEL[period]}: from ${first} to ${view.latest} ${metric.unit}`}
      />

      <VStack gap={0.5}>
        <HStack gap={1.5} wrap="wrap">
          <Text as="span" variant="caption" className="text-text-medium tabular-nums">
            {view.averageLabel}
          </Text>
          <HStack
            as="span"
            gap={0.5}
            className={cn('text-xs font-medium tabular-nums', view.changeIsGood ? 'text-success' : 'text-warning')}
            title={`Change over ${PERIOD_LABEL[period]}`}
          >
            <ChangeIcon size={12} aria-hidden />
            {view.changeLabel}
          </HStack>
        </HStack>
        <Text variant="caption" className="font-normal text-text-muted">
          {[view.extra, metric.measuredAt].filter(Boolean).join(' · ')}
        </Text>
      </VStack>
      </VStack>
    </Grid>
  );
}

interface HealthOverviewSectionProps {
  metrics: HealthMetric[];
  heightCm?: number;
}

/** Vitals with clinically sensible status, a sparkline per reading and a working period toggle. */
export function HealthOverviewSection({ metrics, heightCm }: HealthOverviewSectionProps) {
  const [periodLabel, setPeriodLabel] = useState<PeriodOption>('30 days');
  const period = periodFromLabel[periodLabel];
  const views = metrics
    .map((metric) => buildVitalView(metric, period, heightCm))
    .filter((view): view is VitalView => view !== null);

  return (
    <SectionCard
      title="Vitals"
      description="Latest readings from your devices and clinic visits"
      action={
        <HStack className="hidden sm:flex">
          <FilterPills label="Trend period" options={PERIOD_OPTIONS} value={periodLabel} onChange={setPeriodLabel} />
        </HStack>
      }
    >
      <VStack gap={4}>
        <HStack className="sm:hidden">
          <FilterPills label="Trend period" options={PERIOD_OPTIONS} value={periodLabel} onChange={setPeriodLabel} />
        </HStack>
        <Grid cols={{ initial: 1, sm: 2, lg: 3, xl: 5 }} gap={{ initial: 3, lg: 4 }}>
          {views.map((view) => (
            <VitalTile key={view.metric.id} view={view} period={period} />
          ))}
        </Grid>
        <Text variant="caption" className="font-normal text-text-muted">
          Trends show the change over the last {PERIOD_LABEL[period]}. Ranges are general adult guidance — your care team may set
          personal targets.
        </Text>
      </VStack>
    </SectionCard>
  );
}
