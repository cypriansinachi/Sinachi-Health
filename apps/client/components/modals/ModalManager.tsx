'use client';

import { useSyncExternalStore } from 'react';
import { useQueryState } from 'nuqs';
import { UserCircle, Warning, WarningCircle } from '@phosphor-icons/react';
import { Dialog, Text } from '@sinachi/ui';
import { Link } from '@/i18n/routing';
import { useModalStore, type ModalInstance } from '../../store/modalStore';
import * as AppointmentModals from './AppointmentModals';
import * as AppointmentPortalModals from './appointment';
import { modalParsers } from './config';
import { ModalAction, ModalShell } from './ModalShell';

/**
 * Modal orchestrator.
 * 1. URL-driven modals (deep-linkable): `?appointment=new|<id>`, `?profile=<id>`.
 * 2. A transient stack (zustand) for one-off dialogs: confirmations, errors,
 *    cancel / reschedule / join flows.
 */
const subscribeNoop = () => () => {};

export function ModalManager() {
  // Render only on the client: modal state lives in the URL and in a client store.
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);

  const [appointmentId, setAppointment] = useQueryState('appointment', modalParsers.appointment);
  const [patientId] = useQueryState('patient', modalParsers.patient);
  const [profileId, setProfile] = useQueryState('profile', modalParsers.profile);
  const { stack, closeModal } = useModalStore();

  if (!mounted) return null;

  return (
    <>
      {appointmentId && (
        <Dialog open onOpenChange={(open) => !open && setAppointment(null)}>
          {appointmentId === 'new' ? (
            <AppointmentModals.BookAppointmentModal />
          ) : (
            <AppointmentModals.ViewAppointmentModal appointmentId={appointmentId} patientId={patientId} />
          )}
        </Dialog>
      )}

      {profileId && (
        <Dialog open onOpenChange={(open) => !open && setProfile(null)}>
          <ModalShell
            title={profileId === 'me' ? 'Your profile' : 'Profile'}
            description="Personal details, emergency contacts and connected providers."
            icon={UserCircle}
            size="sm"
            sheet="auto"
            footer={
              <>
                <ModalAction tone="secondary" onClick={() => setProfile(null)}>
                  Close
                </ModalAction>
                <Link
                  href="/portal/profile"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-brand-primary px-4 text-sm font-medium text-text-light transition-colors hover:bg-brand-primary-hover"
                >
                  Open profile
                </Link>
              </>
            }
          >
            <Text variant="sm" className="text-text-medium">
              Profile details are managed on the profile page, where you can update your information and privacy choices.
            </Text>
          </ModalShell>
        </Dialog>
      )}

      {stack.map((instance) => (
        <Dialog key={instance.id} open onOpenChange={(open) => !open && closeModal(instance.id)}>
          <StackResolver instance={instance} onClose={() => closeModal(instance.id)} />
        </Dialog>
      ))}
    </>
  );
}

/** Maps transient store actions to dialog components. */
function StackResolver({ instance, onClose }: { instance: ModalInstance; onClose: () => void }) {
  const { type, props, id } = instance;
  const appointmentId = props.appointmentId as string | undefined;

  switch (type) {
    case 'CONFIRM_ACTION':
      return (
        <ModalShell
          title={String(props.title ?? 'Are you sure?')}
          description={props.message ? String(props.message) : undefined}
          icon={Warning}
          iconTone="warning"
          size="sm"
          sheet="auto"
          footer={
            <>
              <ModalAction tone="secondary" onClick={onClose}>
                Cancel
              </ModalAction>
              <ModalAction
                onClick={() => {
                  (props.onConfirm as (() => void) | undefined)?.();
                  onClose();
                }}
              >
                {String(props.confirmLabel ?? 'Confirm')}
              </ModalAction>
            </>
          }
        />
      );

    case 'ERROR_MESSAGE':
      return (
        <ModalShell
          title={String(props.title ?? 'Something went wrong')}
          description={String(props.message ?? 'Please try again in a moment.')}
          icon={WarningCircle}
          iconTone="error"
          size="sm"
          sheet="auto"
          footer={<ModalAction onClick={onClose}>OK</ModalAction>}
        />
      );

    case 'APPOINTMENT_CANCEL_CONFIRM':
      return <AppointmentPortalModals.CancelAppointmentModal instanceId={id} appointmentId={appointmentId} />;

    case 'APPOINTMENT_SCHEDULE':
      return <AppointmentPortalModals.AppointmentScheduleModal instanceId={id} appointmentId={appointmentId} />;

    case 'APPOINTMENT_JOIN':
      return <AppointmentPortalModals.JoinVisitModal instanceId={id} appointmentId={appointmentId} />;

    case 'APPOINTMENT_PICK_DATE':
      return <AppointmentPortalModals.AppointmentPickDateModal instanceId={id} />;

    case 'APPOINTMENT_PICK_TIME':
      return <AppointmentPortalModals.AppointmentPickTimeModal instanceId={id} providerName={props.providerName as string | undefined} />;

    default:
      return null;
  }
}
