'use client';

import { useState } from 'react';
import { CalendarCheck, CalendarX, CheckCircle } from '@phosphor-icons/react';
import { Box, Grid, SinachiCalendar, Text, VStack } from '@sinachi/ui';
import { useModalStore } from '@/store/modalStore';
import { findAppointment, modeForAppointment, useAppointmentsStore } from '@/components/portal/appointments/appointments-store';
import { formatDay, formatTime, toDateString } from '@/components/portal/appointments/format';
import { ModalAction, ModalResult, ModalShell } from '../ModalShell';
import { AppointmentSummary, NotFoundBody, TimeSlotGrid } from './parts';

export interface AppointmentScheduleModalProps {
  instanceId: string;
  appointmentId?: string;
  providerName?: string;
}

/** Reschedule an existing appointment: pick a new day and slot side by side. */
export function AppointmentScheduleModal({ instanceId, appointmentId }: AppointmentScheduleModalProps) {
  const closeModal = useModalStore((s) => s.closeModal);
  const appointment = useAppointmentsStore((s) => (appointmentId ? findAppointment(s, appointmentId) : null));
  const reschedule = useAppointmentsStore((s) => s.reschedule);
  const [date, setDate] = useState<Date | undefined>();
  const [slot, setSlot] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const close = () => closeModal(instanceId);

  if (!appointment) {
    return (
      <ModalShell title="Appointment not found" icon={CalendarX} iconTone="neutral" size="sm" sheet="auto" footer={<ModalAction onClick={close}>Close</ModalAction>}>
        <NotFoundBody />
      </ModalShell>
    );
  }

  const isDoctor = modeForAppointment(appointment.id) === 'doctor';
  const newDate = date ? toDateString(date) : null;

  if (done && newDate && slot) {
    return (
      <ModalShell title={isDoctor ? 'Appointment moved' : 'New time requested'} size="sm" sheet="auto" footer={<ModalAction onClick={close}>Done</ModalAction>}>
        <ModalResult icon={CheckCircle} title={`${formatDay(newDate)} at ${formatTime(slot)}`}>
          {isDoctor
            ? `${appointment.counterpart.name} has been sent the new time.`
            : `${appointment.counterpart.name} will confirm the new time. We will notify you as soon as they do.`}
        </ModalResult>
      </ModalShell>
    );
  }

  const confirm = () => {
    if (!newDate || !slot) return;
    reschedule(appointment.id, newDate, slot);
    setDone(true);
  };

  return (
    <ModalShell
      title="Reschedule appointment"
      description={isDoctor ? 'Pick a new day and time. The patient is notified automatically.' : `Pick a new day and time. ${appointment.counterpart.name} needs to confirm the change.`}
      icon={CalendarCheck}
      size="lg"
      footer={
        <>
          <ModalAction tone="secondary" onClick={close}>
            Keep current time
          </ModalAction>
          <ModalAction disabled={!newDate || !slot} onClick={confirm}>
            {isDoctor ? 'Save new time' : 'Request new time'}
          </ModalAction>
        </>
      }
    >
      <VStack gap={5}>
        <AppointmentSummary appointment={appointment} />
        <Grid cols={{ initial: 1, sm: 2 }} gap={5}>
          <VStack gap={2.5}>
            <Text as="span" variant="sm" className="font-medium text-foreground">
              New date
            </Text>
            <SinachiCalendar
              // Remount when the selected month changes so picking a spill-over day jumps to that month.
              key={date ? `${date.getFullYear()}-${date.getMonth()}` : 'none'}
              mode="single"
              selected={date}
              onSelect={(next) => {
                setDate(next);
                setSlot(null);
              }}
              className="relative w-fit border-border/70 bg-surface"
            />
          </VStack>
          <VStack gap={2.5}>
            <Text as="span" variant="sm" className="font-medium text-foreground">
              {newDate ? `Times on ${formatDay(newDate, { year: false })}` : 'Available times'}
            </Text>
            <Box className="flex-1">
              <TimeSlotGrid value={slot} onChange={setSlot} disabled={!newDate} />
            </Box>
          </VStack>
        </Grid>
      </VStack>
    </ModalShell>
  );
}
