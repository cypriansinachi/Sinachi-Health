import type { ReactNode } from 'react';
import { Box, Heading, HStack, Text, VStack, cn } from '@sinachi/ui';

export const surfaceClass = 'rounded-xl border border-border/80 bg-surface';

/** Vertical rhythm for a section page. */
export function Page({ children }: { children: ReactNode }) {
  return (
    <VStack gap={{ initial: 6, lg: 8 }} pb={16} className="mx-auto w-full max-w-[1200px]">
      {children}
    </VStack>
  );
}

interface PageHeaderProps {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export function PageHeader({ title, description, actions }: PageHeaderProps) {
  return (
    <HStack
      direction={{ initial: 'col', md: 'row' }}
      align={{ initial: 'start', md: 'end' }}
      justify="between"
      gap={4}
    >
      <VStack gap={1}>
        <Heading as="h1" size="4" className="font-semibold">
          {title}
        </Heading>
        {description && (
          <Text variant="sm" className="max-w-2xl text-text-muted">
            {description}
          </Text>
        )}
      </VStack>
      {actions && (
        <HStack gap={2} wrap="wrap" className="shrink-0">
          {actions}
        </HStack>
      )}
    </HStack>
  );
}

interface SectionCardProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Edge-to-edge body for tables and lists. */
  flush?: boolean;
  /** Let the body grow to the card's height (for charts in a stretched grid row). */
  fill?: boolean;
}

export function SectionCard({ title, description, action, children, className, flush, fill }: SectionCardProps) {
  const hasHeader = Boolean(title || action);
  return (
    <VStack as="section" gap={0} className={cn(surfaceClass, 'min-w-0 overflow-hidden', className)}>
      {hasHeader && (
        <HStack
          justify="between"
          align="start"
          gap={4}
          px={{ initial: 4, lg: 5 }}
          pt={4}
          pb={flush ? 4 : 0}
        >
          <VStack gap={0.5} className="min-w-0">
            {title && (
              <Box as="h2" className="text-sm font-medium text-foreground">
                {title}
              </Box>
            )}
            {description && (
              <Text variant="xs" className="text-text-muted">
                {description}
              </Text>
            )}
          </VStack>
          {action && <Box className="shrink-0">{action}</Box>}
        </HStack>
      )}
      <VStack
        gap={0}
        p={flush ? 0 : { initial: 4, lg: 5 }}
        className={cn('min-w-0', fill && 'flex-1', flush && hasHeader && 'border-t border-border/60')}
      >
        {children}
      </VStack>
    </VStack>
  );
}

/** Filter/search row that sits at the top of a flush SectionCard. */
export function Toolbar({ children }: { children: ReactNode }) {
  return (
    <HStack
      direction={{ initial: 'col', md: 'row' }}
      align={{ initial: 'stretch', md: 'center' }}
      justify="between"
      gap={3}
      px={{ initial: 4, lg: 5 }}
      py={3}
      className="border-b border-border/60"
    >
      {children}
    </HStack>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <VStack gap={1} align="center" px={6} py={12} className="text-center">
      <Text variant="sm" className="font-medium text-foreground">
        {title}
      </Text>
      {hint && (
        <Text variant="xs" className="text-text-muted">
          {hint}
        </Text>
      )}
    </VStack>
  );
}
