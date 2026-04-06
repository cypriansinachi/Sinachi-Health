'use client';

import { Heart, Drop, Lightning, Eye } from '@phosphor-icons/react';
import {
  Text,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  DateSelect,
  VStack,
  HStack,
  Grid,
  MetricCard as UICard,
  Box,
  Show,
} from '@sinachi/ui';

const sectionsClass = 'bg-surface/40 border border-border/60 rounded-2xl relative overflow-hidden';

interface HealthOverviewSectionProps {
  category: string | null;
  onCategoryChange: (value: string | null) => void;
}

export function HealthOverviewSection({ category, onCategoryChange }: HealthOverviewSectionProps) {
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
              Health Overview
            </Text>
            <Text variant="caption" className="text-text-muted/60 leading-none">
              Your daily physiological metrics
            </Text>
          </VStack>
          <HStack align="center" gap={4} className="w-full sm:w-auto">
            <Select value={category || 'Heart'} onValueChange={onCategoryChange}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {['Heart', 'Lungs', 'Stomach', 'Body', 'Eye'].map((tab) => (
                  <SelectItem key={tab} value={tab}>
                    {tab}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Show when={true} className="hidden sm:flex">
              <DateSelect />
            </Show>
          </HStack>
        </HStack>

        <Grid cols={{ initial: 1, md: 2, lg: 4 }} gap={{ initial: 4, lg: 5 }}>
          <UICard
            icon={Heart}
            label="Heart Rate"
            value="120"
            unit="bpm"
            status="Normal"
            color="text-brand-accent"
            bg="bg-brand-accent/5"
          />
          <UICard
            icon={Drop}
            label="Blood Count"
            value="80-90"
            unit="ml"
            status="Good"
            color="text-brand-primary"
            bg="bg-brand-primary/5"
          />
          <UICard
            icon={Lightning}
            label="Glucose"
            value="230"
            unit="/ml"
            status="Normal"
            color="text-brand-secondary"
            bg="bg-brand-secondary/5"
          />
          <UICard
            icon={Eye}
            label="Hemoglobin"
            value="56"
            unit="/ml"
            status="Low"
            color="text-brand-primary"
            bg="bg-brand-primary/5"
          />
        </Grid>
      </VStack>
    </Box>
  );
}
