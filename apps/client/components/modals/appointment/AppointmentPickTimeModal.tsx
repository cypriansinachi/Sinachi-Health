'use client';

import { useState } from 'react';
import { Clock } from '@phosphor-icons/react';
import { useModalStore } from '@/store/modalStore';
import { ModalAction, ModalShell } from '../ModalShell';
import { TimeSlotGrid } from './parts';

export interface AppointmentPickTimeModalProps {
  instanceId: string;
  providerName?: string;
}

export function AppointmentPickTimeModal({ instanceId, providerName }: AppointmentPickTimeModalProps) {
  const closeModal = useModalStore((s) => s.closeModal);
  const [slot, setSlot] = useState<string | null>(null);

  return (
    <ModalShell
      title="Choose a time"
      description={providerName ? `Open slots with ${providerName}. Greyed-out times are already booked.` : 'Greyed-out times are already booked.'}
      icon={Clock}
      size="sm"
      footer={
        <>
          <ModalAction tone="secondary" onClick={() => closeModal(instanceId)}>
            Cancel
          </ModalAction>
          <ModalAction disabled={!slot} onClick={() => closeModal(instanceId)}>
            Request this time
          </ModalAction>
        </>
      }
    >
      <TimeSlotGrid value={slot} onChange={setSlot} />
    </ModalShell>
  );
}
