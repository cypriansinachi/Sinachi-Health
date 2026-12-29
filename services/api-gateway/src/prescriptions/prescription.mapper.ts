import { parseJson } from '../common/json';
import type {
  Prescription as PrescriptionRow,
  RefillRequest,
} from '../generated/prisma/client';
import type { MedicationDose, Prescription } from '../patients/dashboard.types';

export const OPEN_REFILL_STATUSES = ['requested', 'approved'];

export function toPrescription(
  rx: PrescriptionRow,
  openRefill?: RefillRequest | null,
): Prescription {
  return {
    id: rx.id,
    name: rx.name,
    instruction: rx.instruction,
    schedule: parseJson(rx.schedule, {
      morning: false,
      afternoon: false,
      evening: false,
    }),
    doses: parseJson<MedicationDose[]>(rx.doses, []),
    purpose: rx.purpose ?? undefined,
    supplyDays: rx.supplyDays ?? undefined,
    refill: openRefill
      ? {
          id: openRefill.id,
          status: openRefill.status,
          requestedAt: openRefill.createdAt.toISOString(),
        }
      : undefined,
  };
}
