'use client';

import * as React from 'react';
import { useQueryState } from 'nuqs';
import {
  ArrowLeft,
  ArrowsClockwise,
  CalendarBlank,
  CalendarCheck,
  CalendarPlus,
  CalendarX,
  CheckCircle,
  Clock,
  FileText,
  Info,
  MapPin,
  Paperclip,
  Trash,
  VideoCamera,
} from '@phosphor-icons/react';
import { Box, Grid, HStack, SinachiCalendar, Text, VStack, cn } from '@sinachi/ui';
import { Link, usePathname, useRouter } from '@/i18n/routing';
import { Avatar, StatusBadge } from '@/components/portal/shared/PortalKit';
import {
  bookablePatients,
  bookableProviders,
  visitReasons,
  type Appointment,
  type BoardMode,
  type BookableOption,
  type VisitMode,
} from '@/lib/mocks/appointments-board';
import { gateway } from '@/lib/gateway/client';
import { findAppointment, modeForAppointment, useAppointmentsStore } from '@/components/portal/appointments/appointments-store';
import {
  buildIcs,
  canJoin,
  formatDay,
  formatDuration,
  formatNaira,
  formatTime,
  isActive,
  modeLabel,
  statusTone,
  toDateString,
} from '@/components/portal/appointments/format';
import { useAppointmentActions } from './useAppointmentActions';
import { modalParsers } from './config';
import { ModalAction, ModalResult, ModalShell } from './ModalShell';
import { ChoiceCard, ChoicePill, FieldGroup, FieldLabel, ModeIcon, NotFoundBody, SummaryRow, TimeSlotGrid, textareaClass } from './appointment/parts';

// ─── 1. Booking flow (?appointment=new) ──────────────────────────────────────

const STEPS = {
  patient: [{ label: 'Provider' }, { label: 'Date & time' }, { label: 'Details' }, { label: 'Review' }],
  doctor: [{ label: 'Patient' }, { label: 'Date & time' }, { label: 'Details' }, { label: 'Review' }],
};

export function BookAppointmentModal() {
  const pathname = usePathname();
  const router = useRouter();
  const mode: BoardMode = pathname.includes('/portal/doctor') ? 'doctor' : 'patient';
  const isDoctor = mode === 'doctor';
  // The bundled list renders first; the gateway's list (who this account can really book) replaces it.
  const [options, setOptions] = React.useState<BookableOption[]>(isDoctor ? bookablePatients : bookableProviders);
  React.useEffect(() => {
    let cancelled = false;
    gateway<BookableOption[]>(`/appointments/bookable?mode=${mode}`)
      .then((rows) => {
        if (!cancelled && rows.length) setOptions(rows);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [mode]);

  const [, setAppointment] = useQueryState('appointment', modalParsers.appointment);
  const book = useAppointmentsStore((s) => s.book);

  const [step, setStep] = React.useState(0);
  const [optionId, setOptionId] = React.useState<string | null>(null);
  const [visitMode, setVisitMode] = React.useState<VisitMode | null>(null);
  const [date, setDate] = React.useState<Date | undefined>();
  const [slot, setSlot] = React.useState<string | null>(null);
  const [reason, setReason] = React.useState<string | null>(null);
  const [notes, setNotes] = React.useState('');
  const [shareRecords, setShareRecords] = React.useState(true);
  const [booked, setBooked] = React.useState(false);
  const notesId = React.useId();
  const providerGroupId = React.useId();
  const modeGroupId = React.useId();
  const reasonGroupId = React.useId();

  const option = options.find((o) => o.id === optionId) ?? null;
  const dateString = date ? toDateString(date) : null;
  const close = () => void setAppointment(null);

  const canContinue = [Boolean(option && visitMode), Boolean(dateString && slot), Boolean(reason), true][step];

  const selectOption = (id: string) => {
    const next = options.find((o) => o.id === id);
    setOptionId(id);
    if (next && (!visitMode || !next.modes.includes(visitMode))) setVisitMode(next.modes[0]);
  };

  const confirm = () => {
    if (!option || !visitMode || !dateString || !slot || !reason) return;
    book(mode, {
      optionId: option.id,
      title: reason,
      description: notes.trim() || `${reason} ${isDoctor ? 'for' : 'with'} ${option.name}.`,
      status: isDoctor ? 'upcoming' : 'requested',
      statusNote: isDoctor ? 'Confirmed' : 'Awaiting confirmation',
      mode: visitMode,
      date: dateString,
      time: slot,
      durationMinutes: 30,
      counterpart: { name: option.name, subtitle: option.subtitle },
      careSetting: visitMode === 'video' ? 'Telehealth' : option.careSetting,
      location: visitMode === 'in_person' ? option.location : undefined,
      meetingUrl: visitMode === 'video' ? `https://sinachi.health/meet/${option.id}-${dateString}` : undefined,
      prepNote: visitMode === 'video' ? 'Join from a quiet, well-lit room a few minutes early.' : undefined,
      attachments: [],
    });
    setBooked(true);
  };

  if (booked && option && dateString && slot) {
    const appointmentsHref = `/portal/${mode}/appointments`;
    const onAppointmentsPage = pathname.endsWith(appointmentsHref);
    return (
      <ModalShell
        title={isDoctor ? 'Appointment scheduled' : 'Request sent'}
        size="md"
        footer={
          <>
            {!onAppointmentsPage && (
              <ModalAction tone="secondary" onClick={() => router.push(appointmentsHref)}>
                View appointments
              </ModalAction>
            )}
            <ModalAction onClick={close}>Done</ModalAction>
          </>
        }
      >
        <ModalResult icon={CheckCircle} title={`${formatDay(dateString)} at ${formatTime(slot)}`}>
          {isDoctor
            ? `${option.name} has been booked and will get a confirmation by SMS and email.`
            : `${option.name} usually confirms within a few hours. We will notify you as soon as they do — you will not be charged until then.`}
        </ModalResult>
      </ModalShell>
    );
  }

  return (
    <ModalShell
      title={isDoctor ? 'Schedule an appointment' : 'Book an appointment'}
      description={
        isDoctor ? 'Book a visit for one of your patients.' : 'Choose a provider and a time that suits you. Most requests are confirmed the same day.'
      }
      icon={CalendarPlus}
      size="lg"
      steps={STEPS[mode]}
      currentStep={step}
      footerStart={
        step > 0 ? (
          <ModalAction tone="ghost" className="sm:-ml-3 sm:px-3" onClick={() => setStep((s) => s - 1)}>
            <ArrowLeft size={16} aria-hidden /> Back
          </ModalAction>
        ) : undefined
      }
      footer={
        <>
          <ModalAction tone="secondary" onClick={close}>
            Cancel
          </ModalAction>
          {step < 3 ? (
            <ModalAction disabled={!canContinue} onClick={() => setStep((s) => s + 1)}>
              Continue
            </ModalAction>
          ) : (
            <ModalAction onClick={confirm}>{isDoctor ? 'Schedule appointment' : 'Send request'}</ModalAction>
          )}
        </>
      }
    >
      {step === 0 && (
        <VStack gap={6}>
          <FieldGroup id={providerGroupId} label={isDoctor ? 'Patient' : 'Provider'}>
            <VStack gap={2} role="radiogroup" aria-labelledby={providerGroupId}>
              {options.map((o) => (
                <ChoiceCard
                  key={o.id}
                  selected={optionId === o.id}
                  onSelect={() => selectOption(o.id)}
                  leading={<Avatar name={o.name} />}
                  title={o.name}
                  description={`${o.subtitle} · ${o.nextAvailable}`}
                  trailing={
                    !isDoctor && (
                      <Text as="span" variant="sm" className="shrink-0 font-medium tabular-nums text-foreground">
                        {formatNaira(o.fee)}
                      </Text>
                    )
                  }
                />
              ))}
            </VStack>
          </FieldGroup>
          <FieldGroup id={modeGroupId} label="Visit type" hint={option ? undefined : 'Choose who to see first'}>
            <Grid cols={{ initial: 1, sm: 2 }} gap={2} role="radiogroup" aria-labelledby={modeGroupId}>
              {(['in_person', 'video'] as const).map((m) => {
                const supported = option ? option.modes.includes(m) : false;
                return (
                  <ChoiceCard
                    key={m}
                    selected={visitMode === m}
                    onSelect={() => setVisitMode(m)}
                    disabled={!supported}
                    leading={
                      <Box className="shrink-0 text-text-muted">
                        <ModeIcon mode={m} size={20} />
                      </Box>
                    }
                    title={modeLabel[m]}
                    description={
                      m === 'video'
                        ? 'From your phone or laptop'
                        : option && !option.modes.includes('in_person')
                          ? 'Not offered by this provider'
                          : 'At the clinic'
                    }
                  />
                );
              })}
            </Grid>
          </FieldGroup>
        </VStack>
      )}

      {step === 1 && (
        <Grid cols={{ initial: 1, sm: 2 }} gap={5}>
          <VStack gap={2.5}>
            <Text as="span" variant="sm" className="font-medium text-foreground">
              Date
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
              {dateString ? `Times on ${formatDay(dateString, { year: false })}` : 'Time'}
            </Text>
            <TimeSlotGrid value={slot} onChange={setSlot} disabled={!dateString} />
          </VStack>
        </Grid>
      )}

      {step === 2 && (
        <VStack gap={6}>
          <FieldGroup id={reasonGroupId} label="Reason for visit" hint="Required">
            <HStack gap={2} wrap="wrap" role="radiogroup" aria-labelledby={reasonGroupId}>
              {visitReasons.map((r) => (
                <ChoicePill key={r} selected={reason === r} onSelect={() => setReason(r)}>
                  {r}
                </ChoicePill>
              ))}
            </HStack>
          </FieldGroup>
          <VStack gap={2}>
            <FieldLabel htmlFor={notesId} hint="Optional">
              {isDoctor ? 'Notes for the patient' : 'Anything your provider should know?'}
            </FieldLabel>
            <textarea
              id={notesId}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder={isDoctor ? 'e.g. Please bring your glucose diary.' : 'e.g. Headaches started two weeks ago and are worse in the morning.'}
              className={textareaClass}
            />
          </VStack>
          {!isDoctor && (
            <HStack asChild gap={3} align="start" p={4} className="cursor-pointer rounded-lg border border-border/70 transition-colors hover:border-brand-primary/40">
              <label>
                <input
                  type="checkbox"
                  checked={shareRecords}
                  onChange={(event) => setShareRecords(event.target.checked)}
                  className="mt-0.5 size-4 shrink-0 accent-brand-primary"
                />
                <VStack gap={0.5}>
                  <Text as="span" variant="sm" className="font-medium text-foreground">
                    Share my medical records with this provider
                  </Text>
                  <Text as="span" variant="caption" className="text-text-muted">
                    Lab results, prescriptions and visit summaries. You can revoke access at any time in Settings.
                  </Text>
                </VStack>
              </label>
            </HStack>
          )}
        </VStack>
      )}

      {step === 3 && option && visitMode && dateString && slot && (
        <VStack gap={4}>
          <Box px={4} className="rounded-lg border border-border/70">
            <SummaryRow label={isDoctor ? 'Patient' : 'Provider'}>{option.name}</SummaryRow>
            <SummaryRow label="Visit type">{modeLabel[visitMode]}</SummaryRow>
            <SummaryRow label="When">
              {formatDay(dateString)} · {formatTime(slot)}
            </SummaryRow>
            <SummaryRow label={visitMode === 'video' ? 'Where' : 'Location'}>
              {visitMode === 'video' ? 'Video link sent after confirmation' : option.location}
            </SummaryRow>
            <SummaryRow label="Reason">{reason}</SummaryRow>
            {!isDoctor && <SummaryRow label="Records shared">{shareRecords ? 'Yes' : 'No'}</SummaryRow>}
            {!isDoctor && <SummaryRow label="Consultation fee">{formatNaira(option.fee)}</SummaryRow>}
          </Box>
          <HStack gap={3} align="start" px={4} py={3} className="rounded-lg bg-surface-muted/70">
            <Info size={16} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
            <Text variant="caption" className="font-normal leading-relaxed text-text-medium">
              {isDoctor
                ? 'The patient receives a confirmation and a reminder 24 hours before the visit.'
                : 'You won’t be charged until the provider confirms. Free cancellation up to 24 hours before.'}
            </Text>
          </HStack>
        </VStack>
      )}
    </ModalShell>
  );
}

// ─── 2. Appointment details (?appointment=<id>) ──────────────────────────────

export function ViewAppointmentModal({ appointmentId }: { appointmentId: string; patientId?: string | null }) {
  const appointment = useAppointmentsStore((s) => findAppointment(s, appointmentId));
  const actions = useAppointmentActions();

  if (!appointment) {
    return (
      <ModalShell
        title="Appointment not found"
        icon={CalendarX}
        iconTone="neutral"
        size="sm"
        sheet="auto"
        footer={<ModalAction onClick={actions.closeDetails}>Close</ModalAction>}
      >
        <NotFoundBody />
      </ModalShell>
    );
  }

  const isDoctor = modeForAppointment(appointment.id) === 'doctor';
  const active = isActive(appointment);
  const joinable = canJoin(appointment);

  // Close the details first so the follow-up dialog is the only one open.
  const then = (fn: (id: string) => void) => () => {
    actions.closeDetails();
    fn(appointment.id);
  };

  return (
    <ModalShell
      title={appointment.title}
      description={`${appointment.careSetting} · ${appointment.counterpart.name}`}
      icon={CalendarCheck}
      size="lg"
      headerExtra={
        <HStack gap={3} wrap="wrap">
          <StatusBadge tone={statusTone[appointment.status]}>{appointment.statusNote}</StatusBadge>
          <HStack as="span" gap={1} className="text-sm text-text-muted">
            <ModeIcon mode={appointment.mode} size={14} />
            {modeLabel[appointment.mode]}
          </HStack>
        </HStack>
      }
      footerStart={
        active ? (
          <ModalAction tone="ghost-danger" onClick={then(actions.cancel)}>
            <Trash size={16} aria-hidden /> Cancel appointment
          </ModalAction>
        ) : undefined
      }
      footer={
        <>
          {active && (
            <ModalAction tone="secondary" onClick={then(actions.reschedule)}>
              <ArrowsClockwise size={16} aria-hidden /> Reschedule
            </ModalAction>
          )}
          {joinable ? (
            <ModalAction onClick={then(actions.join)}>
              <VideoCamera size={16} aria-hidden /> {isDoctor ? 'Start video visit' : 'Join video visit'}
            </ModalAction>
          ) : (
            <ModalAction tone={active ? 'primary' : 'secondary'} onClick={actions.closeDetails}>
              Done
            </ModalAction>
          )}
        </>
      }
    >
      <VStack gap={6}>
        <Grid cols={{ initial: 1, sm: 2 }} gap={3}>
          <DetailTile icon={CalendarBlank} label="When">
            <Text as="span" variant="sm" className="font-medium text-foreground">
              {formatDay(appointment.date)}
            </Text>
            <Text as="span" variant="caption" className="text-text-muted">
              {appointment.time ? `${formatTime(appointment.time)} · ${formatDuration(appointment.durationMinutes)}` : 'Time to be confirmed'}
            </Text>
            {active && appointment.time && <AddToCalendar appointment={appointment} />}
          </DetailTile>
          <DetailTile icon={appointment.mode === 'video' ? VideoCamera : MapPin} label={appointment.mode === 'video' ? 'Video visit' : 'Location'}>
            <Text as="span" variant="sm" className="font-medium text-foreground">
              {appointment.mode === 'video' ? 'Sinachi secure video' : appointment.location}
            </Text>
            <Text as="span" variant="caption" className="text-text-muted">
              {appointment.mode === 'video'
                ? joinable
                  ? 'The join button opens a few minutes before the start.'
                  : 'A join link is shared once the visit is confirmed.'
                : 'Arrive 10 minutes early to check in.'}
            </Text>
          </DetailTile>
        </Grid>

        <Section title={isDoctor ? 'Patient' : 'Provider'}>
          <HStack gap={3} p={4} className="rounded-lg border border-border/70">
            <Avatar name={appointment.counterpart.name} className="size-10" />
            <VStack gap={0.5} className="min-w-0 flex-1">
              <Text as="span" variant="sm" className="font-medium text-foreground">
                {appointment.counterpart.name}
              </Text>
              <Text as="span" variant="caption" className="text-text-muted">
                {appointment.counterpart.subtitle}
              </Text>
            </VStack>
            {isDoctor && (
              <Link href="/portal/doctor/patients" className="shrink-0 text-sm font-medium text-brand-primary hover:underline">
                Open chart
              </Link>
            )}
          </HStack>
        </Section>

        <Section title="Reason for visit">
          <Text variant="sm" className="leading-relaxed text-text-medium">
            {appointment.description}
          </Text>
        </Section>

        {appointment.status === 'cancelled' && appointment.cancelReason && (
          <Section title="Cancellation reason">
            <Text variant="sm" className="text-text-medium">
              {appointment.cancelReason}
            </Text>
          </Section>
        )}

        {appointment.prepNote && active && (
          <HStack gap={3} align="start" px={4} py={3} className="rounded-lg bg-surface-muted/70">
            <Info size={16} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
            <VStack gap={0.5}>
              <Text as="span" variant="sm" className="font-medium text-foreground">
                Before the visit
              </Text>
              <Text as="span" variant="caption" className="font-normal leading-relaxed text-text-medium">
                {appointment.prepNote}
              </Text>
            </VStack>
          </HStack>
        )}

        <Section
          title={`Files (${appointment.attachments.length})`}
          action={
            !isDoctor ? (
              <Link href="/portal/patient/records" className="text-sm font-medium text-brand-primary hover:underline">
                Open records
              </Link>
            ) : undefined
          }
        >
          {appointment.attachments.length ? (
            <VStack gap={0} className="divide-y divide-border/70 rounded-lg border border-border/70">
              {appointment.attachments.map((file) => (
                <HStack key={file} gap={3} px={3.5} py={2.5}>
                  <FileText size={16} className="shrink-0 text-text-muted" aria-hidden />
                  <Text as="span" variant="sm" className="truncate text-foreground">
                    {file}
                  </Text>
                </HStack>
              ))}
            </VStack>
          ) : (
            <HStack gap={2} px={4} py={3} className="rounded-lg border border-dashed border-border text-text-muted">
              <Paperclip size={16} aria-hidden />
              <Text as="span" variant="sm" className="text-text-muted">
                No files attached yet.
              </Text>
            </HStack>
          )}
        </Section>
      </VStack>
    </ModalShell>
  );
}

function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <VStack gap={2.5}>
      <HStack justify="between" gap={3}>
        <Text as="span" variant="sm" className="font-medium text-text-muted">
          {title}
        </Text>
        {action}
      </HStack>
      {children}
    </VStack>
  );
}

function DetailTile({ icon: Icon, label, children }: { icon: typeof Clock; label: string; children: React.ReactNode }) {
  return (
    <HStack gap={3} align="start" p={4} className="rounded-lg border border-border/70">
      <Icon size={18} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
      <VStack gap={0.5} className="min-w-0">
        <Text as="span" variant="caption" className="font-medium text-text-muted">
          {label}
        </Text>
        {children}
      </VStack>
    </HStack>
  );
}

function AddToCalendar({ appointment }: { appointment: Appointment }) {
  const download = () => {
    const url = URL.createObjectURL(new Blob([buildIcs(appointment)], { type: 'text/calendar' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${appointment.title.replace(/\s+/g, '-').toLowerCase()}.ics`;
    anchor.click();
    URL.revokeObjectURL(url);
  };
  return (
    <HStack asChild gap={1.5} mt={1.5} className={cn('w-fit text-sm font-medium text-brand-primary hover:underline')}>
      <button type="button" onClick={download}>
        <CalendarPlus size={14} aria-hidden /> Add to calendar
      </button>
    </HStack>
  );
}
