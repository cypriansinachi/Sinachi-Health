'use client';

import { useId, useState } from 'react';
import { CalendarX, CheckCircle } from '@phosphor-icons/react';
import { HStack, Text, VStack } from '@sinachi/ui';
import { useModalStore } from '@/store/modalStore';
import { cancelReasons } from '@/lib/mocks/appointments-board';
import { findAppointment, modeForAppointment, useAppointmentsStore } from '@/components/portal/appointments/appointments-store';
import { ModalAction, ModalResult, ModalShell } from '../ModalShell';
import { AppointmentSummary, ChoicePill, FieldGroup, FieldLabel, NotFoundBody, textareaClass } from './parts';

export interface CancelAppointmentModalProps {
  instanceId: string;
  appointmentId?: string;
  providerName?: string;
}

export function CancelAppointmentModal({ instanceId, appointmentId }: CancelAppointmentModalProps) {
  const closeModal = useModalStore((s) => s.closeModal);
  const appointment = useAppointmentsStore((s) => (appointmentId ? findAppointment(s, appointmentId) : null));
  const cancel = useAppointmentsStore((s) => s.cancel);
  const [reason, setReason] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [done, setDone] = useState(false);
  const noteId = useId();
  const reasonsId = useId();
  const close = () => closeModal(instanceId);

  if (!appointment) {
    return (
      <ModalShell title="Appointment not found" icon={CalendarX} iconTone="neutral" size="sm" sheet="auto" footer={<ModalAction onClick={close}>Close</ModalAction>}>
        <NotFoundBody />
      </ModalShell>
    );
  }

  const isDoctor = modeForAppointment(appointment.id) === 'doctor';

  if (done) {
    return (
      <ModalShell title="Appointment cancelled" size="sm" sheet="auto" footer={<ModalAction onClick={close}>Done</ModalAction>}>
        <ModalResult icon={CheckCircle} title={`${appointment.title} is cancelled`}>
          {isDoctor
            ? `${appointment.counterpart.name} has been notified and the slot is free again.`
            : `We have let ${appointment.counterpart.name} know. You can book a new visit any time.`}
        </ModalResult>
      </ModalShell>
    );
  }

  const confirm = () => {
    if (!reason) return;
    cancel(appointment.id, reason === 'Something else' && note.trim() ? note.trim() : reason);
    setDone(true);
  };

  return (
    <ModalShell
      title="Cancel this appointment?"
      description={
        isDoctor
          ? 'The patient is notified straight away and the slot is released.'
          : 'Cancelling more than 24 hours before the visit is free. Your provider is notified straight away.'
      }
      icon={CalendarX}
      iconTone="error"
      size="md"
      footer={
        <>
          <ModalAction tone="secondary" onClick={close}>
            Keep appointment
          </ModalAction>
          <ModalAction tone="danger" disabled={!reason} onClick={confirm}>
            Cancel appointment
          </ModalAction>
        </>
      }
    >
      <VStack gap={6}>
        <AppointmentSummary appointment={appointment} />

        <FieldGroup id={reasonsId} label="Reason for cancelling" hint="Required">
          <HStack gap={2} wrap="wrap" role="radiogroup" aria-labelledby={reasonsId}>
            {cancelReasons.map((option) => (
              <ChoicePill key={option} selected={reason === option} onSelect={() => setReason(option)}>
                {option}
              </ChoicePill>
            ))}
          </HStack>
        </FieldGroup>

        <VStack gap={2}>
          <FieldLabel htmlFor={noteId} hint="Optional">
            Note for {isDoctor ? 'the patient' : 'your provider'}
          </FieldLabel>
          <textarea
            id={noteId}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={isDoctor ? 'e.g. I am away at a conference — please rebook for next week.' : 'e.g. I will rebook once I am back in Lagos.'}
            className={textareaClass}
          />
          {!reason && (
            <Text variant="caption" className="text-text-muted">
              Choose a reason to continue.
            </Text>
          )}
        </VStack>
      </VStack>
    </ModalShell>
  );
}
