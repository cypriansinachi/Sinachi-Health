import type { Tone } from '@/components/portal/shared/PortalKit';
import {
  orderStages,
  type Analyte,
  type EquipmentStatus,
  type OrderPriority,
  type OrderStage,
  type QcOutcome,
  type TestOrder,
} from '@/lib/mocks/diagnostic';

export const stageTone: Record<OrderStage, Tone> = {
  Ordered: 'neutral',
  'Sample collected': 'info',
  Processing: 'brand',
  Review: 'warning',
  Released: 'success',
};

export const priorityTone: Record<OrderPriority, Tone> = {
  Routine: 'neutral',
  Urgent: 'warning',
  STAT: 'error',
};

export const equipmentTone: Record<EquipmentStatus, Tone> = {
  Operational: 'success',
  'Calibration due': 'warning',
  Maintenance: 'info',
  Down: 'error',
};

export const qcTone: Record<QcOutcome, Tone> = { Pass: 'success', Warning: 'warning', Fail: 'error' };

const priorityRank: Record<OrderPriority, number> = { STAT: 0, Urgent: 1, Routine: 2 };

export function nextStage(stage: OrderStage): OrderStage | null {
  const index = orderStages.indexOf(stage);
  return index < orderStages.length - 1 ? orderStages[index + 1] : null;
}

/** Open work first, then by priority, then by how much of the TAT budget is used. */
export function compareOrders(a: TestOrder, b: TestOrder) {
  return (
    Number(a.stage === 'Released') - Number(b.stage === 'Released') ||
    priorityRank[a.priority] - priorityRank[b.priority] ||
    b.elapsedMins / b.targetMins - a.elapsedMins / a.targetMins
  );
}

export function tatTone(order: TestOrder): Tone {
  const ratio = order.elapsedMins / order.targetMins;
  if (ratio >= 1) return 'error';
  if (ratio >= 0.8) return 'warning';
  return 'success';
}

export type ResultFlag = 'High' | 'Low' | 'Normal';

export function flagFor(analyte: Analyte, value: number | undefined): ResultFlag | null {
  if (value === undefined || Number.isNaN(value)) return null;
  if (value > analyte.high) return 'High';
  if (value < analyte.low) return 'Low';
  return 'Normal';
}

export const flagTone: Record<ResultFlag, Tone> = { High: 'error', Low: 'info', Normal: 'success' };

export function formatRange(analyte: Analyte) {
  const unit = analyte.unit ? ` ${analyte.unit}` : '';
  return analyte.low === 0 ? `< ${analyte.high}${unit}` : `${analyte.low} – ${analyte.high}${unit}`;
}
