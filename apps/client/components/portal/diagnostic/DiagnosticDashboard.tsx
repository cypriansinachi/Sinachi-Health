'use client';

import { Flask, TestTube, ChartLineUp, Timer, ArrowRight } from '@phosphor-icons/react';
import {
  Heading, Text, VStack, HStack, Grid, Box, Flex, Button,
} from '@sinachi/ui';

const sectionClass = 'bg-surface/40 border border-border/60 rounded-sm relative overflow-hidden';

const pendingSamples = [
  { id: 'LAB-9012', patient: 'Monica Geller', test: 'Complete Blood Count', priority: 'Urgent', time: '30 min ago' },
  { id: 'LAB-9011', patient: 'Ross Geller', test: 'Lipid Panel', priority: 'Routine', time: '1 hr ago' },
  { id: 'LAB-9010', patient: 'Chandler Bing', test: 'MRI Brain', priority: 'Stat', time: '2 hr ago' },
  { id: 'LAB-9009', patient: 'Rachel Green', test: 'Thyroid Panel', priority: 'Routine', time: '3 hr ago' },
];

export function DiagnosticDashboard() {
  return (
    <VStack gap={{ initial: 8, lg: 10 }} pb={20}>
      <HStack align="center" gap={3}>
        <Heading size="3" as="h1" className="font-extrabold tracking-tight text-foreground">
          Diagnostic Center
        </Heading>
      </HStack>

      <Grid cols={{ initial: 1, md: 2, lg: 4 }} gap={{ initial: 4, lg: 5 }}>
        {[
          { icon: TestTube, label: 'Pending Samples', value: '34', color: 'text-brand-primary', bg: 'bg-brand-primary/5' },
          { icon: Flask, label: 'Completed Today', value: '67', color: 'text-brand-secondary', bg: 'bg-brand-secondary/5' },
          { icon: Timer, label: 'Avg. Turnaround', value: '4.2h', color: 'text-brand-accent', bg: 'bg-brand-accent/5' },
          { icon: ChartLineUp, label: 'Weekly Volume', value: '312', color: 'text-brand-primary', bg: 'bg-brand-primary/5' },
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

      <Box p={{ initial: 4, lg: 6 }} className={sectionClass}>
        <VStack gap={5}>
          <HStack align="center" justify="between">
            <VStack gap={1.5}>
              <Text variant="label" className="leading-none">Sample Pipeline</Text>
              <Text variant="caption" className="text-text-muted/60 leading-none">Tests awaiting processing and review</Text>
            </VStack>
            <Button variant="link" size="xs">View All Samples</Button>
          </HStack>
          <VStack gap={3}>
            {pendingSamples.map((sample) => (
              <HStack
                key={sample.id}
                align="center"
                justify="between"
                p={4}
                className="rounded-xl bg-surface border border-border/30 hover:border-brand-primary/20 transition-all cursor-pointer group"
              >
                <HStack align="center" gap={4}>
                  <Text variant="xs" className="font-black text-brand-primary/60 tracking-wider">{sample.id}</Text>
                  <VStack gap={0}>
                    <Text variant="sm" className="font-bold">{sample.patient}</Text>
                    <Text variant="xs" className="text-text-muted/50">{sample.test}</Text>
                  </VStack>
                </HStack>
                <HStack align="center" gap={4}>
                  <Text variant="xs" className="text-text-muted/40">{sample.time}</Text>
                  <Box className={`px-2 py-0.5 rounded-full text-micro font-black uppercase tracking-wider ${
                    sample.priority === 'Stat' ? 'bg-red-500/10 text-red-600' :
                    sample.priority === 'Urgent' ? 'bg-amber-500/10 text-amber-600' :
                    'bg-blue-500/10 text-blue-600'
                  }`}>
                    {sample.priority}
                  </Box>
                  <ArrowRight size={14} className="text-text-muted/20 group-hover:text-brand-primary transition-colors" />
                </HStack>
              </HStack>
            ))}
          </VStack>
        </VStack>
      </Box>

      {/* TODO: Expand with result entry, quality control, equipment tracking, report generation */}
    </VStack>
  );
}
