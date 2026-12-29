'use client';

import { useQueryState } from 'nuqs';
import { useModalStore } from '@/store/modalStore';
import { modalParsers } from './config';

/**
 * One place that knows how to open each appointment modal:
 * details and booking are URL-driven (`?appointment=…`), the rest live on the
 * transient modal stack.
 */
export function useAppointmentActions() {
  const openModal = useModalStore((s) => s.openModal);
  const [, setAppointment] = useQueryState('appointment', modalParsers.appointment);

  return {
    book: () => void setAppointment('new'),
    details: (id: string) => void setAppointment(id),
    closeDetails: () => void setAppointment(null),
    reschedule: (id: string) => openModal('APPOINTMENT_SCHEDULE', { appointmentId: id }),
    cancel: (id: string) => openModal('APPOINTMENT_CANCEL_CONFIRM', { appointmentId: id }),
    join: (id: string) => openModal('APPOINTMENT_JOIN', { appointmentId: id }),
  };
}
