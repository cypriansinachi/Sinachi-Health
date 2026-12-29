import type { Tone } from '@/components/portal/shared/PortalKit';
import type { InventoryItem, Prescription, RxPriority, RxStatus } from '@/lib/mocks/pharmacy';

export const rxStatusTone: Record<RxStatus, Tone> = {
  New: 'info',
  Verifying: 'warning',
  Filling: 'brand',
  Ready: 'success',
  'Picked up': 'neutral',
  Delivered: 'neutral',
};

export const rxPriorityTone: Record<RxPriority, Tone> = {
  Routine: 'neutral',
  Urgent: 'warning',
  STAT: 'error',
};

const priorityRank: Record<RxPriority, number> = { STAT: 0, Urgent: 1, Routine: 2 };

export function isRxDone(rx: Prescription) {
  return rx.status === 'Picked up' || rx.status === 'Delivered';
}

/** The status an Rx moves to when advanced, or `null` once it has left the pharmacy. */
export function nextRxStatus(rx: Prescription): RxStatus | null {
  switch (rx.status) {
    case 'New':
      return 'Verifying';
    case 'Verifying':
      return 'Filling';
    case 'Filling':
      return 'Ready';
    case 'Ready':
      return rx.fulfilment === 'Delivery' ? 'Delivered' : 'Picked up';
    default:
      return null;
  }
}

export const advanceLabel: Record<RxStatus, string> = {
  New: 'Start verifying',
  Verifying: 'Start filling',
  Filling: 'Mark ready',
  Ready: 'Hand over',
  'Picked up': 'Completed',
  Delivered: 'Completed',
};

/** Active work first, then by priority, then oldest first. */
export function compareRx(a: Prescription, b: Prescription) {
  return (
    Number(isRxDone(a)) - Number(isRxDone(b)) ||
    priorityRank[a.priority] - priorityRank[b.priority] ||
    a.receivedAt.localeCompare(b.receivedAt)
  );
}

export function stockTone(item: InventoryItem): Tone {
  if (item.stock <= item.reorderLevel) return 'error';
  if (item.stock <= item.reorderLevel * 1.5) return 'warning';
  return 'success';
}

/** Bar fill: the reorder level sits at one third of the bar. */
export function stockPercent(item: InventoryItem) {
  return Math.round((item.stock / (item.reorderLevel * 3)) * 100);
}

export function isLowStock(item: InventoryItem) {
  return item.stock <= item.reorderLevel;
}
