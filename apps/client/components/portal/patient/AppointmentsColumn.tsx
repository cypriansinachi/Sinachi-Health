'use client';

import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { CalendarBlank, Clock, Info, MapPin, NavigationArrow, VideoCamera } from '@phosphor-icons/react';
import { Button, Grid, Heading, HStack, Text, VStack, cn } from '@sinachi/ui';
import type { Appointment } from '@/lib/portal/types';
import { Avatar, EmptyHint, ListGroup, ListRow, SectionCard, StatusBadge, surfaceClass } from '../shared/PortalKit';
import { dayOfMonth, relativeDay, relativeDistance, weekday } from './dashboard/format';

function ModeBadge({ mode }: { mode: Appointment['mode'] }) {
  return <StatusBadge tone="neutral">{mode === 'video' ? 'Video' : 'In person'}</StatusBadge>;
}

function DetailTile({ icon: Icon, label, value, hint }: { icon: PhosphorIcon; label: string; value: string; hint?: string }) {
  return (
    <VStack gap={1} p={3} className="min-w-0 rounded-lg border border-border/70">
      <HStack gap={1.5} className="text-text-muted">
        <Icon size={14} className="shrink-0" aria-hidden />
        <Text as="span" variant="caption" className="font-normal text-text-muted">
          {label}
        </Text>
      </HStack>
      <VStack gap={0.5} className="min-w-0">
        <Text as="span" variant="sm" className="font-medium text-foreground">
          {value}
        </Text>
        {hint && (
          <Text as="span" variant="caption" className="font-normal">
            {hint}
          </Text>
        )}
      </VStack>
    </VStack>
  );
}

interface NextAppointmentCardProps {
  appointment: Appointment | undefined;
  now: Date;
  onViewDetails: (id: string) => void;
  onReschedule: (appointment: Appointment) => void;
  onBook: () => void;
}

/** Hero card for the patient's next visit with the actions they actually need. */
export function NextAppointmentCard({ appointment, now, onViewDetails, onReschedule, onBook }: NextAppointmentCardProps) {
  if (!appointment) {
    return (
      <VStack gap={4} p={{ initial: 5, lg: 6 }} justify="center" align="start" className={cn(surfaceClass, 'h-full')}>
        <Text variant="caption" className="font-medium text-text-muted">
          Next appointment
        </Text>
        <Heading as="h2" size="5">
          Nothing booked yet
        </Heading>
        <Text variant="sm" className="text-text-muted">
          Book a consultation with a doctor, specialist or lab near you.
        </Text>
        <Button size="sm" variant="outline" onClick={onBook}>
          <CalendarBlank size={16} aria-hidden /> Book appointment
        </Button>
      </VStack>
    );
  }

  const isVideo = appointment.mode === 'video';
  const directionsUrl = appointment.address
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${appointment.location ?? ''} ${appointment.address}`)}`
    : undefined;
  const when = `${relativeDay(appointment.date, now)} · ${appointment.time}`;

  return (
    <VStack
      as="section"
      aria-labelledby="next-appointment-title"
      gap={5}
      p={{ initial: 5, lg: 6 }}
      className={cn(surfaceClass, 'h-full')}
    >
      <HStack justify="between" gap={3}>
        <Text as="span" variant="caption" className="font-medium text-text-muted">
          Next appointment
        </Text>
        <HStack gap={2}>
          <StatusBadge tone="brand">{relativeDistance(appointment.date, now)}</StatusBadge>
          <ModeBadge mode={appointment.mode} />
        </HStack>
      </HStack>

      <HStack gap={3}>
        <Avatar name={appointment.doctorName} className="size-10" />
        <VStack gap={0.5} className="min-w-0">
          <Heading as="h2" size="5" id="next-appointment-title" className="truncate font-semibold">
            {appointment.title}
          </Heading>
          <Text variant="sm" className="truncate text-text-muted">
            {appointment.doctorName} · {appointment.specialty}
          </Text>
        </VStack>
      </HStack>

      <Grid cols={{ initial: 1, sm: 3 }} gap={3}>
        <DetailTile icon={CalendarBlank} label="When" value={when} />
        <DetailTile
          icon={Clock}
          label="Duration"
          value={appointment.durationMins ? `${appointment.durationMins} minutes` : '—'}
          hint="Arrive 10 min early"
        />
        {isVideo ? (
          <DetailTile icon={VideoCamera} label="Where" value="Video consultation" hint="Link opens in the app" />
        ) : (
          <DetailTile icon={MapPin} label="Where" value={appointment.location ?? 'Clinic'} hint={appointment.address} />
        )}
      </Grid>

      {appointment.prep && (
        <HStack gap={3} align="start" px={4} py={3} className="rounded-lg bg-surface-muted/60">
          <Info size={16} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
          <VStack gap={0.5}>
            <Text as="span" variant="sm" className="font-medium text-foreground">
              Before your visit
            </Text>
            <Text as="span" variant="sm" className="text-text-medium">
              {appointment.prep}
            </Text>
          </VStack>
        </HStack>
      )}

      <HStack gap={2} wrap="wrap" className="mt-auto">
        {isVideo ? (
          <Button size="sm" variant="outline" onClick={() => onViewDetails(appointment.id)}>
            <VideoCamera size={16} aria-hidden /> Join video call
          </Button>
        ) : (
          directionsUrl && (
            <HStack
              asChild
              gap={2}
              px={3}
              className="h-9 rounded-lg border border-border bg-surface text-sm font-medium text-foreground transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary/40 focus-visible:ring-offset-2"
            >
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
                <NavigationArrow size={16} aria-hidden /> Directions
                <span className="sr-only">(opens Google Maps in a new tab)</span>
              </a>
            </HStack>
          )
        )}
        <Button size="sm" variant="outline" onClick={() => onReschedule(appointment)}>
          Reschedule
        </Button>
        <Button size="sm" variant="ghost" className="hover:bg-surface-muted" onClick={() => onViewDetails(appointment.id)}>
          Details
        </Button>
      </HStack>
    </VStack>
  );
}

interface UpcomingAppointmentsCardProps {
  appointments: Appointment[];
  onOpen: (id: string) => void;
  onViewAll: () => void;
}

export function UpcomingAppointmentsCard({ appointments, onOpen, onViewAll }: UpcomingAppointmentsCardProps) {
  return (
    <SectionCard
      title="Coming up"
      description="Your next visits and tests"
      flush
      className="h-full"
      action={
        <Button variant="link" size="xs" onClick={onViewAll}>
          View all
        </Button>
      }
    >
      {appointments.length === 0 ? (
        <EmptyHint>No other appointments booked.</EmptyHint>
      ) : (
        <ListGroup>
          {appointments.map((apt) => (
            <ListRow
              key={apt.id}
              onClick={() => onOpen(apt.id)}
              leading={
                <VStack
                  align="center"
                  justify="center"
                  gap={0}
                  className="size-10 shrink-0 rounded-lg border border-border/70"
                >
                  <Text as="span" variant="micro" className="font-medium leading-tight text-text-muted">
                    {weekday(apt.date)}
                  </Text>
                  <Text as="span" variant="sm" className="font-semibold leading-none text-foreground tabular-nums">
                    {dayOfMonth(apt.date)}
                  </Text>
                </VStack>
              }
              title={apt.title}
              subtitle={`${apt.time} · ${apt.doctorName}`}
              trailing={<ModeBadge mode={apt.mode} />}
            />
          ))}
        </ListGroup>
      )}
    </SectionCard>
  );
}
