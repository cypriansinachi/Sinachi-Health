import type { HealthMetric, TrendPeriod, VitalKind } from '@/lib/portal/types';
import type { Tone } from '../../shared/PortalKit';

/**
 * Clinical interpretation for adult vitals.
 *
 * Thresholds follow common adult reference ranges (ACC/AHA blood pressure
 * categories, WHO BMI bands, fasting plasma glucose in mmol/L). This is
 * patient-facing guidance, not a diagnosis — copy stays plain-language.
 */

export interface VitalAssessment {
  label: string;
  tone: Tone;
  /** Plain-language reference range for the tooltip/footnote. */
  reference: string;
}

export const PERIOD_LABEL: Record<TrendPeriod, string> = {
  '7d': '7 days',
  '30d': '30 days',
  '90d': '90 days',
};

export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  return Math.round((weightKg / (m * m)) * 10) / 10;
}

export function assessVital(
  kind: VitalKind,
  value: number,
  options: { diastolic?: number; heightCm?: number } = {},
): VitalAssessment {
  switch (kind) {
    case 'bloodPressure': {
      const dia = options.diastolic ?? 0;
      const reference = 'Healthy: below 120/80 mmHg';
      if (value >= 180 || dia >= 120) return { label: 'Very high', tone: 'error', reference };
      if (value >= 140 || dia >= 90) return { label: 'High', tone: 'error', reference };
      if (value >= 120 || dia >= 80) return { label: 'Slightly high', tone: 'warning', reference };
      if (value < 90 || dia < 60) return { label: 'Low', tone: 'info', reference };
      return { label: 'Normal', tone: 'success', reference };
    }
    case 'heartRate': {
      const reference = 'Resting: 60–100 bpm';
      if (value > 100) return { label: 'High', tone: 'error', reference };
      if (value < 50) return { label: 'Low', tone: 'warning', reference };
      if (value < 60) return { label: 'Below average', tone: 'info', reference };
      return { label: 'Normal', tone: 'success', reference };
    }
    case 'glucose': {
      const reference = 'Fasting: 3.9–5.5 mmol/L';
      if (value < 3.9) return { label: 'Low', tone: 'error', reference };
      if (value >= 7) return { label: 'High', tone: 'error', reference };
      if (value >= 5.6) return { label: 'Borderline', tone: 'warning', reference };
      return { label: 'Normal', tone: 'success', reference };
    }
    case 'spo2': {
      const reference = 'Healthy: 95–100 %';
      if (value < 92) return { label: 'Low — seek care', tone: 'error', reference };
      if (value < 95) return { label: 'Below normal', tone: 'warning', reference };
      return { label: 'Normal', tone: 'success', reference };
    }
    case 'weight': {
      const reference = 'Healthy BMI: 18.5–24.9';
      if (!options.heightCm) return { label: 'Recorded', tone: 'neutral', reference };
      const index = bmi(value, options.heightCm);
      if (index >= 30) return { label: 'Obese range', tone: 'error', reference };
      if (index >= 25) return { label: 'Above range', tone: 'warning', reference };
      if (index < 18.5) return { label: 'Underweight', tone: 'warning', reference };
      return { label: 'Healthy range', tone: 'success', reference };
    }
  }
}

/** Is a falling value good news for this vital? (Used to colour the change.) */
export function downIsGood(kind: VitalKind): boolean {
  return kind === 'bloodPressure' || kind === 'glucose' || kind === 'weight' || kind === 'heartRate';
}

const decimalsFor: Record<VitalKind, number> = {
  bloodPressure: 0,
  heartRate: 0,
  glucose: 1,
  spo2: 0,
  weight: 1,
};

/** Minimum chart span per vital so normal day-to-day noise reads as flat. */
export const TREND_MIN_SPAN: Record<VitalKind, number> = {
  bloodPressure: 24,
  heartRate: 16,
  glucose: 1.2,
  spo2: 6,
  weight: 3,
};

export function formatReading(kind: VitalKind, value: number): string {
  return value.toFixed(decimalsFor[kind]);
}

export function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export interface VitalView {
  metric: HealthMetric;
  kind: VitalKind;
  series: number[];
  secondary?: number[];
  latest: number;
  latestSecondary?: number;
  display: string;
  assessment: VitalAssessment;
  /** e.g. "Avg 130/84" */
  averageLabel: string;
  /** Signed change over the period for the primary series, rounded for display. */
  change: number;
  changeLabel: string;
  /** Whether the change is clinically in the right direction (or flat). */
  changeIsGood: boolean;
  extra?: string;
}

/** Turn a metric + selected period into everything a vital tile needs to render. */
export function buildVitalView(metric: HealthMetric, period: TrendPeriod, heightCm?: number): VitalView | null {
  const kind = metric.kind;
  const series = metric.series?.[period];
  if (!kind || !series || series.length === 0) return null;
  const secondary = metric.secondarySeries?.[period];
  const latest = series[series.length - 1]!;
  const latestSecondary = secondary?.[secondary.length - 1];
  const assessment = assessVital(kind, latest, { diastolic: latestSecondary, heightCm });

  const display =
    kind === 'bloodPressure' && latestSecondary !== undefined
      ? `${formatReading(kind, latest)}/${formatReading(kind, latestSecondary)}`
      : formatReading(kind, latest);

  const avg = average(series);
  const averageLabel =
    kind === 'bloodPressure' && secondary
      ? `Avg ${Math.round(avg)}/${Math.round(average(secondary))}`
      : `Avg ${formatReading(kind, avg)}`;

  const factor = 10 ** decimalsFor[kind];
  const change = Math.round((latest - series[0]!) * factor) / factor;
  const flat = change === 0;
  const changeIsGood = flat || kind === 'spo2' ? change >= 0 : downIsGood(kind) ? change < 0 : change > 0;
  const changeLabel = flat ? 'No change' : `${change > 0 ? '+' : '−'}${formatReading(kind, Math.abs(change))}`;

  const extra = kind === 'weight' && heightCm ? `BMI ${bmi(latest, heightCm).toFixed(1)}` : undefined;

  return {
    metric,
    kind,
    series,
    secondary,
    latest,
    latestSecondary,
    display,
    assessment,
    averageLabel,
    change,
    changeLabel,
    changeIsGood,
    extra,
  };
}
