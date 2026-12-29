import type { BoardMode } from '../common/workspace';
import type { AppointmentStatus } from './appointment.types';

/**
 * Status transitions, mirroring apps/client/components/portal/appointments/appointments-store.ts.
 */
export interface StatusChange {
  status: AppointmentStatus;
  statusNote: string;
}

/** A patient asks for a new time (the provider still has to confirm); a doctor's change is final. */
export function rescheduleOutcome(mode: BoardMode): StatusChange {
  return mode === 'patient'
    ? { status: 'requested', statusNote: 'New time requested' }
    : { status: 'upcoming', statusNote: 'Rescheduled' };
}

/** Patients request visits; doctors schedule them directly (BookAppointmentModal). */
export function bookingOutcome(mode: BoardMode): StatusChange {
  return mode === 'patient'
    ? { status: 'requested', statusNote: 'Awaiting confirmation' }
    : { status: 'upcoming', statusNote: 'Confirmed' };
}

export const CANCELLED: StatusChange = {
  status: 'cancelled',
  statusNote: 'Cancelled',
};

/** Visits that can no longer be cancelled or moved. */
export function isClosed(status: string): boolean {
  return status === 'cancelled' || status === 'completed';
}
