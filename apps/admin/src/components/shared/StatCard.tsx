import type { Icon } from '@phosphor-icons/react';
import { Grid, HStack, Text, VStack, cn } from '@sinachi/ui';
import { surfaceClass } from './Page';

export interface StatItem {
  icon: Icon;
  label: string;
  value: string;
  /** e.g. "+12.4%" or "3 overdue". */
  delta?: string;
  deltaTone?: 'positive' | 'negative' | 'neutral';
  hint?: string;
}

const deltaClass = {
  positive: 'text-success',
  negative: 'text-error',
  neutral: 'text-text-muted',
} as const;

export function StatCard({ icon: IconComponent, label, value, delta, deltaTone = 'neutral', hint }: StatItem) {
  return (
    <VStack gap={2} p={{ initial: 4, lg: 5 }} className={cn(surfaceClass, 'min-w-0')}>
      <HStack gap={2} align="start" className="min-w-0 text-text-muted">
        <IconComponent size={16} aria-hidden className="mt-0.5 shrink-0" />
        <Text as="span" variant="sm" className="text-text-muted">
          {label}
        </Text>
      </HStack>
      <Text as="span" className="text-2xl font-semibold tabular-nums tracking-tight text-foreground">
        {value}
      </Text>
      <HStack gap={1.5} wrap="wrap" className="min-h-5">
        {delta && (
          <Text as="span" variant="xs" className={cn('font-medium tabular-nums', deltaClass[deltaTone])}>
            {delta}
          </Text>
        )}
        {hint && (
          <Text as="span" variant="xs" className="text-text-muted">
            {hint}
          </Text>
        )}
      </HStack>
    </VStack>
  );
}

export function StatGrid({ items }: { items: StatItem[] }) {
  return (
    <Grid cols={{ initial: 2, lg: 4 }} gap={{ initial: 3, md: 4 }}>
      {items.slice(0, 4).map((item) => (
        <StatCard key={item.label} {...item} />
      ))}
    </Grid>
  );
}
