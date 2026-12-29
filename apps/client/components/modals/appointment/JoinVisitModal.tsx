'use client';

import { useState } from 'react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import {
  CalendarX,
  Microphone,
  MicrophoneSlash,
  ShieldCheck,
  VideoCamera,
  VideoCameraSlash,
} from '@phosphor-icons/react';
import { Flex, HStack, Text, VStack, cn } from '@sinachi/ui';
import { Avatar } from '@/components/portal/shared/PortalKit';
import { useModalStore } from '@/store/modalStore';
import { findAppointment, modeForAppointment, useAppointmentsStore } from '@/components/portal/appointments/appointments-store';
import { canJoin, formatWhen } from '@/components/portal/appointments/format';
import { ModalAction, ModalShell } from '../ModalShell';
import { NotFoundBody } from './parts';
import { useDisplayName } from '@/lib/allowed-personas';

/** Pre-join check before a video visit: preview, camera / mic toggles, then join. */
export function JoinVisitModal({ instanceId, appointmentId }: { instanceId: string; appointmentId?: string }) {
  const closeModal = useModalStore((s) => s.closeModal);
  const appointment = useAppointmentsStore((s) => (appointmentId ? findAppointment(s, appointmentId) : null));
  const [camera, setCamera] = useState(true);
  const [mic, setMic] = useState(true);
  const doctorName = useDisplayName('doctor');
  const patientName = useDisplayName('patient');
  const close = () => closeModal(instanceId);

  if (!appointment) {
    return (
      <ModalShell title="Appointment not found" icon={CalendarX} iconTone="neutral" size="sm" sheet="auto" footer={<ModalAction onClick={close}>Close</ModalAction>}>
        <NotFoundBody />
      </ModalShell>
    );
  }

  const isDoctor = modeForAppointment(appointment.id) === 'doctor';
  const selfName = isDoctor ? doctorName : patientName;
  const joinable = canJoin(appointment);

  const join = () => {
    if (appointment.meetingUrl) window.open(appointment.meetingUrl, '_blank', 'noopener,noreferrer');
    close();
  };

  return (
    <ModalShell
      title={isDoctor ? 'Start video visit' : 'Join video visit'}
      description={`${appointment.counterpart.name} · ${formatWhen(appointment)}`}
      icon={VideoCamera}
      size="md"
      footer={
        <>
          <ModalAction tone="secondary" onClick={close}>
            Not now
          </ModalAction>
          <ModalAction disabled={!joinable} onClick={join}>
            <VideoCamera size={16} aria-hidden />
            {isDoctor ? 'Start visit' : 'Join now'}
          </ModalAction>
        </>
      }
    >
      <VStack gap={5}>
        <Flex
          align="center"
          justify="center"
          className="relative aspect-video w-full overflow-hidden rounded-lg border border-border/70 bg-surface-muted"
          aria-label={camera ? 'Camera preview' : 'Camera is off'}
          role="img"
        >
          <VStack gap={3} align="center">
            <Avatar name={selfName} className="size-16 text-lg" />
            <Text as="span" variant="caption" className="text-text-muted">
              {camera ? 'Your camera is ready' : 'Camera is off'}
            </Text>
          </VStack>
          <HStack gap={2} className="absolute bottom-3 left-1/2 -translate-x-1/2">
            <DeviceToggle on={mic} onToggle={() => setMic((v) => !v)} onIcon={Microphone} offIcon={MicrophoneSlash} label="microphone" />
            <DeviceToggle on={camera} onToggle={() => setCamera((v) => !v)} onIcon={VideoCamera} offIcon={VideoCameraSlash} label="camera" />
          </HStack>
        </Flex>

        <HStack gap={3} align="start" p={4} className="rounded-lg border border-border/70">
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
          <Text variant="sm" className="text-text-medium">
            {isDoctor
              ? `${appointment.counterpart.name} is admitted as soon as you start. The visit is encrypted end to end and is not recorded.`
              : `${appointment.counterpart.name} will admit you from the waiting room. The visit is encrypted end to end and is not recorded.`}
          </Text>
        </HStack>

        {!joinable && (
          <Text variant="caption" className="text-warning">
            This visit can no longer be joined.
          </Text>
        )}
      </VStack>
    </ModalShell>
  );
}

function DeviceToggle({
  on,
  onToggle,
  onIcon: OnIcon,
  offIcon: OffIcon,
  label,
}: {
  on: boolean;
  onToggle: () => void;
  onIcon: PhosphorIcon;
  offIcon: PhosphorIcon;
  label: string;
}) {
  const Icon = on ? OnIcon : OffIcon;
  return (
    <Flex
      asChild
      align="center"
      justify="center"
      className={cn(
        'size-10 rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40',
        on ? 'border-border bg-surface text-foreground hover:bg-surface-muted' : 'border-error bg-error text-text-light',
      )}
    >
      <button type="button" aria-pressed={!on} aria-label={on ? `Turn ${label} off` : `Turn ${label} on`} onClick={onToggle}>
        <Icon size={18} aria-hidden />
      </button>
    </Flex>
  );
}
