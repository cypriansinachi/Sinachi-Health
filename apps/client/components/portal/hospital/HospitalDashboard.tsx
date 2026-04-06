'use client';

import { Bed, Users, ChartLineUp, FirstAid, ArrowRight } from '@phosphor-icons/react';
import {
  Heading, Text, VStack, HStack, Grid, Box, Flex, Button,
} from '@sinachi/ui';

const sectionClass = 'bg-surface/40 border border-border/60 rounded-sm relative overflow-hidden';

const recentAdmissions = [
  { name: 'Ward A - ICU', beds: '8/12', occupancy: 67 },
  { name: 'Ward B - General', beds: '22/30', occupancy: 73 },
  { name: 'Ward C - Pediatrics', beds: '10/15', occupancy: 67 },
  { name: 'Ward D - Maternity', beds: '6/10', occupancy: 60 },
];

export function HospitalDashboard() {
  return (
    <VStack gap={{ initial: 8, lg: 10 }} pb={20}>
      <HStack align="center" gap={3}>
        <Heading size="3" as="h1" className="font-extrabold tracking-tight text-foreground">
          Hospital Admin
        </Heading>
      </HStack>

      <Grid cols={{ initial: 1, md: 2, lg: 4 }} gap={{ initial: 4, lg: 5 }}>
        {[
          { icon: Bed, label: 'Available Beds', value: '47', color: 'text-brand-primary', bg: 'bg-brand-primary/5' },
          { icon: Users, label: 'Active Patients', value: '156', color: 'text-brand-secondary', bg: 'bg-brand-secondary/5' },
          { icon: FirstAid, label: 'ER Queue', value: '12', color: 'text-brand-accent', bg: 'bg-brand-accent/5' },
          { icon: ChartLineUp, label: 'Discharge Today', value: '8', color: 'text-brand-primary', bg: 'bg-brand-primary/5' },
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
              <Text variant="label" className="leading-none">Ward Occupancy</Text>
              <Text variant="caption" className="text-text-muted/60 leading-none">Real-time bed status</Text>
            </VStack>
            <Button variant="link" size="xs">Manage Wards</Button>
          </HStack>
          <Grid cols={{ initial: 1, md: 2 }} gap={4}>
            {recentAdmissions.map((ward) => (
              <HStack
                key={ward.name}
                align="center"
                justify="between"
                p={4}
                className="rounded-xl bg-surface border border-border/30 hover:border-brand-primary/20 transition-all cursor-pointer group"
              >
                <VStack gap={1}>
                  <Text variant="sm" className="font-bold">{ward.name}</Text>
                  <Text variant="xs" className="text-text-muted/50">Beds: {ward.beds}</Text>
                </VStack>
                <HStack align="center" gap={3}>
                  <Box className="w-24 h-2 rounded-full bg-surface-muted overflow-hidden">
                    <Box
                      className={`h-full rounded-full transition-all ${ward.occupancy > 80 ? 'bg-error' : ward.occupancy > 60 ? 'bg-amber-500' : 'bg-green-500'}`}
                      style={{ width: `${ward.occupancy}%` }}
                    />
                  </Box>
                  <Text variant="xs" className="font-bold text-text-muted/60 w-8">{ward.occupancy}%</Text>
                  <ArrowRight size={14} className="text-text-muted/20 group-hover:text-brand-primary transition-colors" />
                </HStack>
              </HStack>
            ))}
          </Grid>
        </VStack>
      </Box>

      {/* TODO: Expand with staff scheduling, billing, department analytics */}
    </VStack>
  );
}
