'use client';

import { Calendar, Users, VideoCamera, ClipboardText, Clock, ArrowRight } from '@phosphor-icons/react';
import {
  Heading, Text, VStack, HStack, Grid, Box, Flex, Button,
} from '@sinachi/ui';

const sectionClass = 'bg-surface/40 border border-border/60 rounded-sm relative overflow-hidden';

const todayPatients = [
  { name: 'Monica Geller', time: '09:00 AM', type: 'Follow-up', status: 'Confirmed' },
  { name: 'Ross Geller', time: '10:30 AM', type: 'New Visit', status: 'Confirmed' },
  { name: 'Chandler Bing', time: '11:15 AM', type: 'Teleconsult', status: 'Pending' },
  { name: 'Rachel Green', time: '02:00 PM', type: 'Lab Review', status: 'Confirmed' },
];

export function DoctorDashboard() {
  return (
    <VStack gap={{ initial: 8, lg: 10 }} pb={20}>
      <HStack align="center" gap={3}>
        <Heading size="3" as="h1" className="font-extrabold tracking-tight text-foreground">
          Doctor Workspace
        </Heading>
      </HStack>

      <Grid cols={{ initial: 1, md: 2, lg: 4 }} gap={{ initial: 4, lg: 5 }}>
        {[
          { icon: Users, label: "Today's Patients", value: '12', color: 'text-brand-primary', bg: 'bg-brand-primary/5' },
          { icon: VideoCamera, label: 'Teleconsults', value: '4', color: 'text-brand-secondary', bg: 'bg-brand-secondary/5' },
          { icon: ClipboardText, label: 'Pending Reports', value: '7', color: 'text-brand-accent', bg: 'bg-brand-accent/5' },
          { icon: Calendar, label: 'This Week', value: '48', color: 'text-brand-primary', bg: 'bg-brand-primary/5' },
        ].map((stat) => (
          <Box key={stat.label} p={{ initial: 4, lg: 5 }} className={sectionClass}>
            <VStack gap={3}>
              <Flex align="center" justify="center" className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={22} weight="duotone" />
              </Flex>
              <VStack gap={1}>
                <Text variant="xs" className="text-text-muted/60 font-bold uppercase tracking-wider">{stat.label}</Text>
                <Heading size="4" className="font-black">{stat.value}</Heading>
              </VStack>
            </VStack>
          </Box>
        ))}
      </Grid>

      <Grid cols={{ initial: 1, lg: 12 }} gap={{ initial: 6, md: 8 }}>
        <Box p={{ initial: 4, lg: 6 }} className={`lg:col-span-8 ${sectionClass}`}>
          <VStack gap={5}>
            <HStack align="center" justify="between">
              <VStack gap={1.5}>
                <Text variant="label" className="leading-none">Today&apos;s Schedule</Text>
                <Text variant="caption" className="text-text-muted/60 leading-none">Upcoming appointments</Text>
              </VStack>
              <Button variant="link" size="xs">View Full Schedule</Button>
            </HStack>
            <VStack gap={3}>
              {todayPatients.map((p) => (
                <HStack
                  key={p.name}
                  align="center"
                  justify="between"
                  p={4}
                  className="rounded-xl bg-surface border border-border/30 hover:border-brand-primary/20 transition-all group cursor-pointer"
                >
                  <HStack align="center" gap={3}>
                    <Flex align="center" justify="center" className="w-9 h-9 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-black">
                      {p.name.split(' ').map(n => n[0]).join('')}
                    </Flex>
                    <VStack gap={0}>
                      <Text variant="sm" className="font-bold">{p.name}</Text>
                      <Text variant="xs" className="text-text-muted/50">{p.type}</Text>
                    </VStack>
                  </HStack>
                  <HStack align="center" gap={4}>
                    <HStack align="center" gap={1.5}>
                      <Clock size={13} className="text-text-muted/40" />
                      <Text variant="xs" className="font-bold text-text-muted/60">{p.time}</Text>
                    </HStack>
                    <Box className={`px-2 py-0.5 rounded-full text-micro font-black uppercase tracking-wider ${p.status === 'Confirmed' ? 'bg-green-500/10 text-green-600' : 'bg-amber-500/10 text-amber-600'}`}>
                      {p.status}
                    </Box>
                    <ArrowRight size={14} className="text-text-muted/20 group-hover:text-brand-primary transition-colors" />
                  </HStack>
                </HStack>
              ))}
            </VStack>
          </VStack>
        </Box>

        <Box p={{ initial: 4, lg: 6 }} className={`lg:col-span-4 ${sectionClass}`}>
          <VStack gap={5}>
            <VStack gap={1.5}>
              <Text variant="label" className="leading-none">Quick Actions</Text>
              <Text variant="caption" className="text-text-muted/60 leading-none">Common tasks</Text>
            </VStack>
            <VStack gap={2}>
              {[
                { label: 'Start Teleconsult', desc: 'Begin a video session', icon: VideoCamera },
                { label: 'Write Prescription', desc: 'Create a new prescription', icon: ClipboardText },
                { label: 'Review Lab Results', desc: 'Pending diagnostic reports', icon: ClipboardText },
              ].map((action) => (
                <HStack
                  key={action.label}
                  align="center"
                  gap={3}
                  p={3}
                  className="rounded-xl bg-surface border border-border/30 hover:border-brand-primary/20 transition-all cursor-pointer group"
                >
                  <Flex align="center" justify="center" className="w-8 h-8 rounded-lg bg-brand-primary/5 text-brand-primary shrink-0">
                    <action.icon size={16} />
                  </Flex>
                  <VStack gap={0} className="flex-1">
                    <Text variant="sm" className="font-bold">{action.label}</Text>
                    <Text variant="xs" className="text-text-muted/40">{action.desc}</Text>
                  </VStack>
                  <ArrowRight size={12} className="text-text-muted/20 group-hover:text-brand-primary transition-colors" />
                </HStack>
              ))}
            </VStack>
          </VStack>
        </Box>
      </Grid>

      {/* TODO: Expand with patient records viewer, EHR integration, clinical notes */}
    </VStack>
  );
}
