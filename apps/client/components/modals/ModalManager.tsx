"use client";

import { useEffect, useState } from 'react';
import { useQueryState } from 'nuqs';
import { useModalStore } from '../../store/modalStore';
import { Dialog, Heading, Text } from '@sinachi/ui';

// Feature Modules (Standardized Domain Pattern)
import * as AppointmentModals from './AppointmentModals';
import * as AppointmentPortalModals from './appointment';
import { modalParsers } from './config';
import type { ModalInstance } from '../../store/modalStore';

/**
 * 🏛️ Professional Modal Orchestrator
 * --------------------------------
 * A high-performance, URL-driven modal system that supports:
 * 1. Semantic Search Params (Deep-linking by domain, e.g., ?appointment=123)
 * 2. Transitive UI Stack (Global state for transient popups like errors)
 */
export function ModalManager() {
  const [mounted, setMounted] = useState(false);

  // 1. Semantic URL States (Deep-linking)
  const [appointmentId, setAppointment] = useQueryState('appointment', modalParsers.appointment);
  const [patientId] = useQueryState('patient', modalParsers.patient);
  const [profileId, setProfile] = useQueryState('profile', modalParsers.profile);
  const [view, setView] = useQueryState('view', modalParsers.view);

  // 2. Global UI Stack (Transitive actions like confirmations/errors)
  const { stack, closeModal } = useModalStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <>
      {/* 🚀 Feature: Appointments */}
      {appointmentId && (
        <Dialog open={true} onOpenChange={() => setAppointment(null)}>
          {appointmentId === 'new' ? (
            <AppointmentModals.BookAppointmentModal />
          ) : (
            <AppointmentModals.ViewAppointmentModal appointmentId={appointmentId} patientId={patientId} />
          )}
        </Dialog>
      )}

      {/* 🚀 Feature: Profiles */}
      {profileId && (
        <Dialog open={true} onOpenChange={() => setProfile(null)}>
          <div className="p-20 border-2 rounded-[2.5rem] bg-zinc-50 dark:bg-zinc-900 shadow-premium text-center font-bold">
            Viewing Profile: {profileId === 'me' ? 'Administrator' : profileId}
          </div>
        </Dialog>
      )}

      {/* 🚀 Feature: Diagnostic/Multi-Purpose Views */}
      {view && (
        <Dialog open={true} onOpenChange={() => setView(null)}>
          <div className="p-10 border border-border rounded-[20px] bg-surface shadow-premium">
            <Heading as="h5" className="font-bold mb-4">Diagnostic Review</Heading>
            <Text className="text-foreground/60 italic">Lab records for 'View: {view}' are being retrieved from the Sinachi EHR Cloud...</Text>
          </div>
        </Dialog>
      )}

      {/* 🚀 Transitive Stack (One-off UI interactions) */}
      {stack.map((instance) => (
        <Dialog
          key={instance.id}
          open={true}
          onOpenChange={() => closeModal(instance.id)}
        >
          <StackResolver instance={instance} />
        </Dialog>
      ))}
    </>
  );
}

/**
 * Maps transitive store actions to UI components.
 */
function StackResolver({ instance }: { instance: ModalInstance }) {
  const { type, props, id } = instance;

  switch (type) {
    case 'CONFIRM_ACTION':
      return <div className="p-10 border border-zinc-200 rounded-3xl bg-white dark:bg-zinc-900 shadow-premium">{props.title || 'Confirm Action?'}</div>;

    case 'ERROR_MESSAGE':
      return <div className="p-10 border-red-500/50 border rounded-3xl bg-red-50/50 dark:bg-red-950/20 text-red-600 font-bold">{props.message || 'Unknown Error'}</div>;

    case 'APPOINTMENT_CANCEL_CONFIRM':
      return (
        <AppointmentPortalModals.CancelAppointmentModal
          instanceId={id}
          appointmentId={props.appointmentId as string | undefined}
          providerName={props.providerName as string | undefined}
        />
      );

    case 'APPOINTMENT_SCHEDULE':
      return (
        <AppointmentPortalModals.AppointmentScheduleModal
          instanceId={id}
          appointmentId={props.appointmentId as string | undefined}
          providerName={props.providerName as string | undefined}
        />
      );

    case 'APPOINTMENT_PICK_DATE':
      return (
        <AppointmentPortalModals.AppointmentPickDateModal instanceId={id} />
      );

    case 'APPOINTMENT_PICK_TIME':
      return (
        <AppointmentPortalModals.AppointmentPickTimeModal
          instanceId={id}
          providerName={props.providerName as string | undefined}
        />
      );

    default:
      console.warn(`[StackResolver] Unknown modal type: ${type}`);
      return null;
  }
}
