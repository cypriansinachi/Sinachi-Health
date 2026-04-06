'use client';

import { Pill, Sun, CloudSun, Moon, DotsThree, Check, ArrowRight } from '@phosphor-icons/react';
import { Button, Text, VStack, HStack, Flex, Grid, Box, cn } from '@sinachi/ui';

const sectionsClass = 'bg-surface/40 border border-border/60 rounded-2xl relative overflow-hidden';

interface MedicationSchedule {
  morning: boolean;
  afternoon: boolean;
  evening: boolean;
}

interface Medication {
  id: string;
  name: string;
  dosage: string;
  instruction: string;
  schedule: MedicationSchedule;
  daysLeft: number;
  totalDays: number;
  color: string;
}

const MEDICATIONS: Medication[] = [
  {
    id: 'rx-1',
    name: 'Paracetamol',
    dosage: '500mg',
    instruction: '1 tablet every day for 2 weeks',
    schedule: { morning: true, afternoon: true, evening: true },
    daysLeft: 10,
    totalDays: 14,
    color: 'brand-primary',
  },
  {
    id: 'rx-2',
    name: 'Liquifying',
    dosage: '450ml',
    instruction: '1 teaspoon every day for 2 weeks',
    schedule: { morning: true, afternoon: false, evening: true },
    daysLeft: 12,
    totalDays: 14,
    color: 'brand-secondary',
  },
  {
    id: 'rx-3',
    name: 'Amoxicillin',
    dosage: '250mg',
    instruction: '1 capsule twice daily for 7 days',
    schedule: { morning: true, afternoon: false, evening: true },
    daysLeft: 5,
    totalDays: 7,
    color: 'brand-accent',
  },
];

const SCHEDULE_ITEMS: { key: keyof MedicationSchedule; label: string; icon: typeof Sun }[] = [
  { key: 'morning', label: 'Morning', icon: Sun },
  { key: 'afternoon', label: 'Afternoon', icon: CloudSun },
  { key: 'evening', label: 'Evening', icon: Moon },
];

export function PrescriptionsSection() {
  return (
    <Box p={{ initial: 4, lg: 6 }} className={sectionsClass}>
      <VStack gap={6}>
        <HStack
          direction={{ initial: 'col', sm: 'row' }}
          align={{ initial: 'start', sm: 'center' }}
          justify="between"
          gap={4}
        >
          <VStack gap={1.5}>
            <Text variant="label" className="leading-none">
              Your Prescriptions
            </Text>
            <Text variant="caption" className="text-text-muted/60 leading-none">
              Active medications and dosage schedule
            </Text>
          </VStack>
          <Button variant="link" size="xs" className="gap-1.5">
            View Full List
            <ArrowRight size={12} />
          </Button>
        </HStack>

        <Grid cols={{ initial: 1, md: 3 }} gap={{ initial: 4, lg: 5 }}>
          {MEDICATIONS.map((med) => {
            const progress = ((med.totalDays - med.daysLeft) / med.totalDays) * 100;
            return (
              <VStack
                key={med.id}
                gap={0}
                className="bg-surface border border-border/40 rounded-xl overflow-hidden shadow-sm hover:shadow-md hover:border-border/60 transition-all duration-300 group"
              >
                {/* Header with color accent */}
                <Box className={`h-1 w-full bg-${med.color}`} />

                <VStack gap={4} p={5}>
                  {/* Title row */}
                  <HStack align="start" justify="between">
                    <HStack align="center" gap={3}>
                      <Flex
                        align="center"
                        justify="center"
                        className={`w-10 h-10 rounded-lg bg-${med.color}/10 text-${med.color} shrink-0`}
                      >
                        <Pill size={20} weight="duotone" />
                      </Flex>
                      <VStack gap={0.5}>
                        <Text variant="sm" className="font-bold text-foreground tracking-tight">
                          {med.name}
                        </Text>
                        <Text variant="xs" className="text-text-muted/50 font-bold">
                          {med.dosage}
                        </Text>
                      </VStack>
                    </HStack>
                    <button type="button" className="p-1 rounded-lg hover:bg-surface-muted transition-colors opacity-0 group-hover:opacity-100">
                      <DotsThree size={18} weight="bold" className="text-text-muted/40" />
                    </button>
                  </HStack>

                  {/* Instruction */}
                  <Text variant="xs" className="text-text-muted/50 leading-relaxed italic">
                    &quot;{med.instruction}&quot;
                  </Text>

                  {/* Schedule pills */}
                  <HStack gap={2} className="flex-wrap">
                    {SCHEDULE_ITEMS.map(({ key, label, icon: Icon }) => {
                      const isActive = med.schedule[key];
                      return (
                        <HStack
                          key={key}
                          align="center"
                          gap={1.5}
                          px={2.5}
                          py={1.5}
                          className={cn(
                            'rounded-lg border transition-all text-2xs font-bold',
                            isActive
                              ? 'bg-brand-primary/5 border-brand-primary/15 text-brand-primary'
                              : 'bg-surface-muted/30 border-border/20 text-text-muted/25'
                          )}
                        >
                          <Icon size={12} weight={isActive ? 'fill' : 'regular'} />
                          {label}
                          {isActive && <Check size={10} weight="bold" />}
                        </HStack>
                      );
                    })}
                  </HStack>

                  {/* Progress bar */}
                  <VStack gap={2}>
                    <HStack align="center" justify="between">
                      <Text variant="xs" className="text-text-muted/40 font-bold">
                        Progress
                      </Text>
                      <Text variant="xs" className="text-text-muted/50 font-bold">
                        {med.daysLeft} days left
                      </Text>
                    </HStack>
                    <Box className="w-full h-1.5 rounded-full bg-surface-muted overflow-hidden">
                      <Box
                        className={`h-full rounded-full bg-${med.color} transition-all duration-500`}
                        style={{ width: `${progress}%` }}
                      />
                    </Box>
                  </VStack>
                </VStack>
              </VStack>
            );
          })}
        </Grid>
      </VStack>
    </Box>
  );
}
