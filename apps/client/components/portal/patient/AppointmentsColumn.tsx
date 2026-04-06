'use client';

import { Calendar, Clock, VideoCamera, ArrowRight, MapPin } from '@phosphor-icons/react';
import { Text, VStack, HStack, Flex, Box, Button, cn } from '@sinachi/ui';

const sectionsClass = 'bg-surface/40 border border-border/60 rounded-2xl relative overflow-hidden';

const DAYS = [
  { day: 'Sun', date: 8 },
  { day: 'Mon', date: 9 },
  { day: 'Tue', date: 10 },
  { day: 'Wed', date: 11 },
  { day: 'Thu', date: 12 },
  { day: 'Fri', date: 13 },
  { day: 'Sat', date: 14 },
];

const APPOINTMENTS = [
  {
    id: 'apt-1',
    title: 'MRI - Right thing',
    doctor: 'Dr. Damian Lewis',
    specialty: 'Cardiologist',
    time: '06:00 PM',
    type: 'in-person' as const,
    avatar: 'https://i.pravatar.cc/150?u=damian',
    active: true,
  },
  {
    id: 'apt-2',
    title: 'Surgery Preparation',
    doctor: 'Dr. Dianne Russell',
    specialty: 'Cardiologist',
    time: '08:00 PM',
    type: 'video' as const,
    avatar: 'https://i.pravatar.cc/150?u=dianne',
    active: false,
  },
  {
    id: 'apt-3',
    title: 'Metabolic Follow-up',
    doctor: 'Dr. Michael Chen',
    specialty: 'Internal Medicine',
    time: '10:00 AM',
    type: 'in-person' as const,
    avatar: 'https://i.pravatar.cc/150?u=michael',
    active: false,
  },
];

const TODAY = 10;

export function AppointmentsColumn() {
  return (
    <VStack gap={{ initial: 6, md: 8 }}>
      {/* Calendar + Appointments Card */}
      <Box p={{ initial: 4, lg: 6 }} className={sectionsClass}>
        <VStack gap={6}>
          <HStack align="center" justify="between">
            <VStack gap={1.5}>
              <Text variant="label" className="leading-none">
                Upcoming Appointments
              </Text>
              <Text variant="caption" className="text-text-muted/60 leading-none">
                Scheduled visits and procedures
              </Text>
            </VStack>
            <HStack align="center" gap={1.5} px={2.5} py={1.5} className="rounded-full bg-surface border border-border/40">
              <Calendar size={13} weight="bold" className="text-brand-primary" />
              <Text variant="xs" className="font-black text-text-muted/60 uppercase tracking-wider">
                Today
              </Text>
            </HStack>
          </HStack>

          {/* Week strip */}
          <HStack justify="between" align="center" p={1.5} className="bg-surface/60 rounded-xl border border-border/20">
            {DAYS.map(({ day, date }) => {
              const isToday = date === TODAY;
              return (
                <VStack
                  key={date}
                  align="center"
                  gap={1}
                  py={2.5}
                  px={1}
                  className={cn(
                    'flex-1 rounded-lg transition-all cursor-pointer',
                    isToday
                      ? 'bg-brand-primary shadow-glow-primary'
                      : 'hover:bg-surface'
                  )}
                >
                  <Text variant="xs" className={cn(
                    'font-bold',
                    isToday ? 'text-white/70' : 'text-text-muted/40'
                  )}>
                    {day}
                  </Text>
                  <Text variant="sm" className={cn(
                    'font-black',
                    isToday ? 'text-white' : 'text-foreground/70'
                  )}>
                    {date}
                  </Text>
                  {isToday && (
                    <Box className="w-1 h-1 rounded-full bg-white/80" />
                  )}
                </VStack>
              );
            })}
          </HStack>

          {/* Appointment cards */}
          <VStack gap={3}>
            {APPOINTMENTS.map((apt) => (
              <VStack
                key={apt.id}
                p={4}
                gap={4}
                className={cn(
                  'rounded-xl border transition-all duration-300 group cursor-pointer relative overflow-hidden',
                  apt.active
                    ? 'bg-brand-primary/[0.03] border-brand-primary/25 shadow-sm'
                    : 'bg-surface border-border/30 hover:border-border/50 hover:shadow-sm'
                )}
              >
                {apt.active && (
                  <Box className="absolute left-0 top-0 bottom-0 w-[3px] bg-brand-primary rounded-r-full" />
                )}

                {/* Header row: title + badge */}
                <HStack align="center" justify="between">
                  <Text variant="sm" className="font-bold text-foreground tracking-tight line-clamp-1">
                    {apt.title}
                  </Text>
                  <HStack align="center" gap={1} px={2} py={1} className={cn(
                    'rounded-full shrink-0',
                    apt.type === 'video'
                      ? 'bg-blue-500/10 text-blue-600'
                      : 'bg-green-500/10 text-green-600'
                  )}>
                    {apt.type === 'video' ? <VideoCamera size={10} weight="bold" /> : <MapPin size={10} weight="bold" />}
                   <Text variant="micro" className="font-black uppercase tracking-wider">{apt.type === 'video' ? 'Video' : 'In-Person'}</Text>
                  </HStack>
                </HStack>

                {/* Doctor row */}
                <HStack align="center" justify="between">
                  <HStack align="center" gap={2.5}>
                    <Box className="w-8 h-8 rounded-full overflow-hidden border border-border/30 shrink-0">
                      <img src={apt.avatar} alt={apt.doctor} className="w-full h-full object-cover" />
                    </Box>
                    <VStack gap={0}>
                      <Text variant="xs" className="font-bold text-foreground">{apt.doctor}</Text>
                      <Text variant="xs" className="text-text-muted/40">{apt.specialty}</Text>
                    </VStack>
                  </HStack>
                  <HStack align="center" gap={1.5} px={2} py={1} className="rounded-lg bg-surface border border-border/30">
                    <Clock size={11} className="text-brand-primary/60" />
                    <Text variant="xs" className="font-bold text-foreground/70">{apt.time}</Text>
                  </HStack>
                </HStack>

                {/* Action row for active appointment */}
                {apt.active && (
                  <HStack align="center" gap={2} className="pt-1">
                    <Button
                      size="sm"
                      className="flex-1 h-8 rounded-lg text-2xs font-black uppercase tracking-wider bg-brand-primary text-white hover:bg-brand-primary/90 border-none"
                    >
                      Join Now
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 w-8 rounded-lg p-0 border-border/40"
                    >
                      <ArrowRight size={14} />
                    </Button>
                  </HStack>
                )}
              </VStack>
            ))}
          </VStack>
        </VStack>
      </Box>

      {/* Reminder Card */}
      <Box p={4} className="bg-brand-primary/[0.04] border border-brand-primary/10 rounded-2xl">
        <VStack gap={2.5}>
          <HStack align="center" gap={2}>
            <Flex align="center" justify="center" className="w-6 h-6 rounded-md bg-brand-primary/10">
              <Calendar size={13} weight="fill" className="text-brand-primary" />
            </Flex>
            <Text variant="xs" className="font-black text-brand-primary uppercase tracking-[0.15em]">
              Reminder
            </Text>
          </HStack>
          <Text variant="sm" className="text-foreground/50 leading-relaxed">
            Bring your latest EEG reports for the MRI preparation tomorrow. Avoid eating 8 hours before the procedure.
          </Text>
        </VStack>
      </Box>
    </VStack>
  );
}
